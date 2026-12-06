/* storyline-runtime.js —— 作者工作台「剧情线」的运行时
 * 把 author-content.json 里的 storylines（主线/支线）演成真正的多步骤剧情：
 *   - 每一步可绑到场景里的任务点（光点），走到按 E 演出
 *   - 正文支持多段，选项支持分支 + 奖励 + 跳到任意后续步骤
 *   - 当前步骤自动出现在左侧「指引」面板，点开看提示与路线
 *   - 进度存在存档 S.hwStorylines，换场景/重开都接着走
 * 只走既有扩展点：showModal / HWGuide.teach / HWAuthorContent.applyFx / HWHooks.chain，
 * 不改任何核心文件。重复 apply 幂等。
 */
(function () {
  "use strict";
  if (window.HWStoryline && window.HWStoryline.__installed) return;

  var LOCAL_KEY = "hw_author_v1", REMOTE_URL = "author-content.json";
  var lines = {};
  var installed = false;
  var memProgress = {};   /* 未开局(S 为 null)时的进度兜底，开局后自动并入存档 */

  function warn(m, e) { try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("storyline " + m, e); } catch (_) {} }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function str(v) { return String(v == null ? "" : v); }
  function esc(s) { return str(s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  }); }
  function st() { try { return (typeof state === "function") ? state() : (typeof S !== "undefined" ? S : null); } catch (e) { return null; } }
  function progress() {
    var s = st();
    if (!s) return memProgress;                 /* 主界面/未存档：用内存进度，避免点剧情线无效 */
    s.hwStorylines = s.hwStorylines || {};
    /* 把主界面期间的进度并入存档（存档优先） */
    Object.keys(memProgress).forEach(function (k) {
      if (!s.hwStorylines[k]) s.hwStorylines[k] = memProgress[k];
    });
    memProgress = s.hwStorylines;
    return s.hwStorylines;
  }
  function save() { try { if (typeof saveGame === "function") saveGame(); } catch (e) {} }
  function refresh() {
    /* 只补指引按钮，不调 renderHUD：
       renderHUD 会触发场景重绘/布局套用，在启动期与集成测试的场景快照断言抢时序。
       剧情推进由 pick/playStep 显式调 renderHUD；这里的 apply 阶段保持安静。 */
    try { injectGuide(); } catch (e) {}
  }
  function refreshFull() {
    try { if (typeof renderHUD === "function") renderHUD(); } catch (e) {}
    try { if (window.HWGuide && typeof HWGuide.refresh === "function") HWGuide.refresh(); } catch (e) {}
    setTimeout(injectGuide, 0);
  }
  function fx(list) {
    try { return (window.HWAuthorContent && typeof HWAuthorContent.applyFx === "function") ? HWAuthorContent.applyFx(list) : []; }
    catch (e) { return []; }
  }
  function sceneName(id) {
    try { return (typeof SCENES !== "undefined" && SCENES[id] && SCENES[id].name) || id; } catch (e) { return id; }
  }

  /* ===== 触发条件：地点 / 第几天 / 时段 / 标记 =====
   * 条件留空表示不限制。dayMin/dayMax 用学年内天数（与 yearDay() 一致），
   * period 用游戏的 1~4（4=夜晚）；"night"/"day" 也能在表里直接写。 */
  function num(v, dflt) { var n = Number(v); return isFinite(n) && String(v != null ? v : "").trim() !== "" ? n : dflt; }
  function hasFlag(s, name) {
    if (!s || !name) return false;
    if (s.flags && s.flags[name]) return true;
    if (s.storylets && s.storylets.seen && s.storylets.seen[name]) return true;
    if (s.storylets && s.storylets.flags && s.storylets.flags[name]) return true;
    return false;
  }
  function periodOk(want, s) {
    if (want === "" || want === undefined || want === null || want === 0 || want === "0" || want === "any") return true;
    var p = num(s && s.period, 0);
    if (want === "night") return p === 4;
    if (want === "day") return p >= 1 && p <= 3;
    if (Array.isArray(want)) return want.some(function (x) { return periodOk(x, s); });
    return p === num(want, -1);
  }
  function checkTrigger(w, ctx) {
    if (!w || typeof w !== "object") return true;
    var s = st(), c = ctx || {};
    if (!s) return false;
    var year = num(w.year, 0);
    if (year && (typeof yearNumber === "function" ? yearNumber() : num(s.year, 1)) !== year) return false;
    var day = (typeof yearDay === "function" ? yearDay() : num(s.day, 1));
    if (w.dayMin !== undefined && w.dayMin !== "" && day < num(w.dayMin, -Infinity)) return false;
    if (w.dayMax !== undefined && w.dayMax !== "" && day > num(w.dayMax, Infinity)) return false;
    if (!periodOk(w.period, s)) return false;
    if (w.place && c.place && w.place !== c.place) return false;
    if (w.flag && !hasFlag(s, w.flag)) return false;
    if (w.notFlag && hasFlag(s, w.notFlag)) return false;
    return true;
  }
  function triggerText(w) {
    if (!w) return "";
    var out = [];
    if (w.dayMin || w.dayMax) out.push("第" + (w.dayMin || 1) + (w.dayMax && w.dayMax !== w.dayMin ? "~" + w.dayMax : "") + "天");
    if (w.period === "night" || w.period === 4) out.push("夜晚");
    else if (w.period === "day") out.push("白天");
    else if (w.period && w.period !== "any") out.push("时段" + w.period);
    if (w.place) out.push(sceneName(w.place));
    return out.join(" · ");
  }
  function lineEnabled(id) { var l = obj(lines[id]); return l.enabled !== false; }
  function suppressedArcIds() {
    var out = [];
    Object.keys(lines).forEach(function (id) {
      if (!lineEnabled(id)) return;
      arr(obj(lines[id]).suppressArcIds).forEach(function (x) { if (x && out.indexOf(x) < 0) out.push(x); });
    });
    return out;
  }
  var arcWrapped = false;
  function ensureArcWrappers() {
    var arc = window.HWYearOneArc36;
    if (arcWrapped || !arc || typeof arc.visible !== "function") return;
    var origVisible = arc.visible, origTryAuto = arc.tryAuto;
    arc.visible = function (id) {
      if (suppressedArcIds().indexOf(id) >= 0) return false;
      return origVisible.apply(arc, arguments);
    };
    arc.tryAuto = function (place, allowWhenModal) {
      if (!suppressedArcIds().length) return origTryAuto.apply(arc, arguments);
      try {
        if ((typeof yearNumber === "function" ? yearNumber() : 1) !== 1) return false;
        if (!allowWhenModal) {
          var bg = document.getElementById("modalBg");
          if (bg && bg.classList.contains("on")) return false;
        }
        var cards = (typeof arc.cards === "function") ? arr(arc.cards()) : [];
        for (var i = 0; i < cards.length; i++) {
          var c = cards[i];
          if (c && c.place === place && arc.visible(c.id) && window.HWStorylets && typeof window.HWStorylets.openById === "function") {
            return window.HWStorylets.openById(c.id);
          }
        }
        return false;
      } catch (e) { return origTryAuto.apply(arc, arguments); }
    };
    arcWrapped = true;
  }

  /* ===== 步骤查找 ===== */
  function getLine(id) { return obj(lines[id]); }
  function steps(line) { return arr(obj(line).steps); }
  function stepAt(line, id) {
    var ss = steps(line);
    for (var i = 0; i < ss.length; i++) if (ss[i] && ss[i].id === id) return ss[i];
    return null;
  }
  function stepIndex(line, id) {
    var ss = steps(line);
    for (var i = 0; i < ss.length; i++) if (ss[i] && ss[i].id === id) return i;
    return -1;
  }
  function curStepId(lineId) {
    var p = progress()[lineId];
    if (!p) return null;
    if (p.done) return null;
    return p.step || null;
  }
  function activeLines() {
    return Object.keys(lines).filter(function (id) { return !!curStepId(id); });
  }

  /* ===== 任务点注入：只给「当前步骤」的光点绑演出，避免乱点剧透 ===== */
  function installSpots() {
    if (typeof SCENES === "undefined") return 0;
    var n = 0;
    Object.keys(lines).forEach(function (lid) {
      if (!lineEnabled(lid)) return;
      var line = getLine(lid);
      steps(line).forEach(function (step) {
        if (!step || !step.spot) return;
        var sc = SCENES[step.place]; if (!sc || !Array.isArray(sc.spots)) return;
        var label = str(step.spot), mark = lid + "|" + step.id;
        var at = -1;
        for (var i = 0; i < sc.spots.length; i++) {
          if (sc.spots[i].__hwAuthorStep === mark || (str(sc.spots[i].label) === label && !sc.spots[i].__hwAuthorStep)) { at = i; break; }
        }
        var fn = function () {
          if (curStepId(lid) !== step.id) {
            var p = progress()[lid];
            if (!p && line.trigger && line.trigger.mode === "auto") {
              var pl = st() && st().scene;
              if (maybeAuto(pl)) return;
            }
            if (!p) { try { toast("剧情还没开始，先在「剧情线」面板里接取。"); } catch (e) {} return; }
            if (p.done) { try { toast("这条剧情线已经走完了。"); } catch (e) {} return; }
            try { showModal(label, "<p class='lead'>现在不是查看这里的时候。先完成眼前的事。</p>"); } catch (e) {}
            return;
          }
          playStep(lid, step.id);
        };
        fn.__hwAuthorLine = true;
        if (at >= 0) {
          var old = sc.spots[at].fn;
          if (!old || old.__hwAuthorStep !== mark) {
            sc.spots[at].fn = function () { fn(); };
            sc.spots[at].fn.__hwAuthorStep = mark;
          }
          if (typeof step.x === "number") sc.spots[at].x = step.x;
          if (typeof step.y === "number") sc.spots[at].y = step.y;
          sc.spots[at].__hwAuthorStep = mark;
        } else {
          var sp = { x: +(step.x || 480), y: +(step.y || 390), r: +(step.r || 34),
            label: label, icon: step.icon || "✦", fn: fn };
          sp.__hwAuthorStep = mark; fn.__hwAuthorStep = mark;
          sc.spots.push(sp);
        }
        n++;
      });
    });
    return n;
  }

  /* ===== 演出一步 ===== */
  function playStep(lineId, stepId) {
    var line = getLine(lineId), step = stepAt(line, stepId);
    if (!step || !lineEnabled(lineId)) return false;
    var p = progress();
    p[lineId] = p[lineId] || {};
    p[lineId].line = lineId;
    p[lineId].step = stepId;
    p[lineId].seen = p[lineId].seen || {};
    if (line.mirrorStage) {
      var ss0 = steps(line), at0 = -1;
      ss0.forEach(function (x, i) { if (x && x.id === stepId) at0 = i; });
      var s0 = st();
      if (s0 && at0 >= 0) {
        s0.hwYearOneMain = s0.hwYearOneMain || {};
        s0.hwYearOneMain.stage = Math.min(at0, 5);
        s0.hwYearOneMain.done = false;
      }
    }
    var first = !p[lineId].seen[stepId];
    p[lineId].seen[stepId] = true;
    var earned = first ? fx(step.fx) : [];

    var paras = str(step.text).split(/\n+/).filter(function (x) { return x.trim(); });
    var html = paras.map(function (x) { return "<p>" + esc(x) + "</p>"; }).join("");
    if (earned.length) html += "<p class='small'>获得：" + esc(earned.join(" · ")) + "</p>";
    if (step.journal) { try { addJournal(str(line.name || "剧情"), str(step.journal)); } catch (e) {} }

    var choices = arr(step.choices).filter(function (c) { return c && str(c.label).trim(); });
    var title = str(step.title || line.name || "剧情");
    if (typeof showModal !== "function") return false;
    showModal(title, html || "<p class='lead'>……</p>");
    var foot = document.getElementById("modalFoot");
    if (foot) {
      if (choices.length) {
        foot.innerHTML = choices.map(function (c, i) {
          return '<button class="btn sm" onclick="HWStoryline.pick(\'' + esc(lineId) + '\',\'' + esc(stepId) + '\',' + i + ')">' +
            esc(c.label) + "</button>";
        }).join(" ") + '<div class="small" style="margin-top:6px;opacity:.6">选择会推进剧情</div>';
      } else {
        foot.innerHTML = '<button class="btn sm" onclick="HWStoryline.pick(\'' + esc(lineId) + '\',\'' + esc(stepId) + '\',-1)">继续 →</button>';
      }
    }
    save(); refreshFull();
    return true;
  }

  /* ===== 选分支：发奖 -> 显示回应 -> 推进下一步 ===== */
  function pick(lineId, stepId, idx) {
    var line = getLine(lineId), step = stepAt(line, stepId);
    if (!step) return;
    var choices = arr(step.choices).filter(function (c) { return c && str(c.label).trim(); });
    var c = (idx >= 0 && idx < choices.length) ? choices[idx] : null;
    var battleFx = [];
    arr(c && c.fx).forEach(function (f) { if (f && f[0] === "battle" && f[1]) battleFx.push(f[1]); });
    var earned = c ? fx(c.fx) : [];
    var next = c ? (c.next || step.next || "") : (step.next || "");
    var reply = c ? str(c.reply || "你做出了选择。") : "";
    var p = progress();
    p[lineId] = p[lineId] || {};
    if (!next) {
      p[lineId].done = true;
      p[lineId].step = null;
      var s1 = st();
      if (s1) {
        arr(line.completionFlags).forEach(function (f) { if (f) { s1.flags = s1.flags || {}; s1.flags[f] = true; } });
        if (line.mirrorStage) {
          s1.hwYearOneMain = s1.hwYearOneMain || {};
          s1.hwYearOneMain.stage = 6; s1.hwYearOneMain.done = true;
        }
      }
      try { toast("剧情完成 · " + str(line.name || lineId)); } catch (e) {}
    } else {
      p[lineId].step = next;
    }
    if (battleFx.length) {
      setTimeout(function () {
        try { if (typeof startBattle === "function") startBattle(battleFx[0]); } catch (e) { warn("battle fx", e); }
      }, 650);
    }
    var html = "<p class='lead'>" + esc(reply) + "</p>";
    if (earned.length) html += "<p class='small'>获得：" + esc(earned.join(" · ")) + "</p>";
    if (!next) html += "<p class='small'>这条剧情线已经走完。</p>";
    showModal(str(line.name || "剧情"), html);
    var foot = document.getElementById("modalFoot");
    if (foot && next) foot.innerHTML = '<button class="btn sm" onclick="HWStoryline.playStep(\'' +
      esc(lineId) + '\',\'' + esc(next) + '\')">下一步：' + esc(str((stepAt(line, next) || {}).title || "继续")) + " →</button>";
    save(); refreshFull();
  }

  /* ===== 到地点 / 到天数自动展开 ===== */
  function maybeAuto(place) {
    var s = st(); if (!s) return false;
    var ids = Object.keys(lines).filter(function (id) {
      var l = obj(lines[id]);
      return lineEnabled(id) && l.trigger && (l.trigger.mode === "auto" || l.trigger.auto === true);
    });
    if (!ids.length) return false;
    var opened = false;
    ids.forEach(function (lid) {
      if (opened) return;
      var line = obj(lines[lid]);
      if (!checkTrigger(line.trigger, { place: place })) return;
      var p = progress(), cur = p[lid];
      var ss = steps(line); if (!ss.length) return;
      if (!cur || cur.done || !cur.step) {
        p[lid] = { line: lid, step: str(line.start) || ss[0].id, done: false, seen: (cur && cur.seen) || {} };
        cur = p[lid];
      }
      var step = stepAt(line, cur.step); if (!step) return;
      if (step.place && place && step.place !== place) return;
      if (!checkTrigger(step.when, { place: place })) return;
      if (cur.seen && cur.seen[step.id]) return;   /* 同一步只自动展开一次，想重看用剧情线面板 */
      try {
        var bg = document.getElementById("modalBg");
        if (bg && bg.classList.contains("on")) return;
      } catch (e) {}
      if (playStep(lid, step.id)) opened = true;
    });
    if (opened) save();
    return opened;
  }
  function scheduleAuto(place, delay) {
    var any = Object.keys(lines).some(function (id) {
      var t = obj(lines[id]).trigger;
      return lineEnabled(id) && t && t.mode === "auto";
    });
    if (!any) return;
    setTimeout(function () { try { maybeAuto(place); } catch (e) { warn("auto", e); } }, delay || 420);
  }

  /* ===== 接取 / 进度 ===== */
  function start(lineId) {
    var line = getLine(lineId), ss = steps(line);
    if (!line || !ss.length || !lineEnabled(lineId)) return false;
    var p = progress();
    var cur = p[lineId];
    if (cur && cur.step && !cur.done) { playStep(lineId, cur.step); return true; }
    p[lineId] = { step: (line.start || ss[0].id), done: false, seen: {} };
    save();
    playStep(lineId, p[lineId].step);
    return true;
  }
  function reset(lineId) {
    var p = progress(); delete p[lineId]; save(); refreshFull();
    try { toast("进度已重置"); } catch (e) {}
  }
  /* 启用/暂停写回作者数据，下次刷新仍保持；启用旧主线时自动让出写死的 y1c3 卡片 */
  function toggle(lineId) {
    var line = getLine(lineId); if (!line) return false;
    var on = line.enabled === false;
    line.enabled = on;
    try {
      var raw = localStorage.getItem(LOCAL_KEY), o = raw ? JSON.parse(raw) : null;
      if (o && typeof o === "object" && o.storylines && o.storylines[lineId]) {
        o.storylines[lineId].enabled = on;
        localStorage.setItem(LOCAL_KEY, JSON.stringify(o));
      }
    } catch (e) {}
    applySuppression();
    save(); refreshFull(); openList();
    try { toast((on ? "已启用 · " : "已暂停 · ") + str(line.name || lineId)); } catch (e) {}
    return on;
  }
  function applySuppression() {
    ensureArcWrappers();
    var sup = suppressedArcIds();
    /* 旧卡片有多条自动入口（场景进入、日程、旧剧情重写），统一在 openById 这一层拦，
       不然工作台剧情演一遍、代码卡片又演一遍。 */
    try {
      if (window.HWStorylets && typeof window.HWStorylets.openById === "function" &&
          !window.HWStorylets.openById.__hwStorylineGuard) {
        var oldOpen = window.HWStorylets.openById;
        window.HWStorylets.openById = function (id) {
          if (suppressedArcIds().indexOf(id) >= 0) return false;
          return oldOpen.apply(this, arguments);
        };
        window.HWStorylets.openById.__hwStorylineGuard = true;
      }
    } catch (e) {}
    try {
      if (window.HWYearOne && window.HWYearOne.action && !window.HWYearOne.action.__hwStorylineGuard) {
        var oldAction = window.HWYearOne.action;
        window.HWYearOne.action = function () {
          if (suppressedArcIds().length) {
            try { toast("旧主线已由工作台剧情线接管，请到「剧情线」面板继续。"); } catch (e) {}
            return;
          }
          return oldAction.apply(this, arguments);
        };
        window.HWYearOne.action.__hwStorylineGuard = true;
      }
    } catch (e) {}
    return sup;
  }

  /* ===== 指引面板注入：把当前步骤挂到左侧指引列表 ===== */
  function guideFor(lineId) {
    var line = getLine(lineId), id = curStepId(lineId);
    if (!id) return null;
    var step = stepAt(line, id); if (!step) return null;
    var place = str(step.place || "");
    var pt = null;
    try {
      if (typeof SCENES !== "undefined" && SCENES[place]) {
        pt = { scene: place, x: +(step.x || 480), y: +(step.y || 390), name: sceneName(place) };
      }
    } catch (e) {}
    var gs = arr(step.guide).filter(Boolean);
    if (!gs.length) {
      gs = ["前往 <b class='kw'>" + esc(sceneName(place)) + "</b>。"];
      if (step.spot) gs.push("走到 ✦<b class='kw'>" + esc(step.spot) + "</b> 按 E，剧情会自动展开。");
      else gs.push("抵达后剧情会自动展开。");
    }
    var when = triggerText(step.when || line.trigger);
    if (when) gs.unshift("<b class='kw'>" + esc(when) + "</b>");
    return { id: "authorline:" + lineId, tag: str(line.kind === "side" ? (line.tag || "支线") : (line.tag || "主线")),
      title: str(step.title || line.name || lineId), point: pt, steps: gs, textOnly: !pt };
  }
  function injectGuide() {
    var box = document.getElementById("hwGuideTasks"); if (!box) return;
    if (document.getElementById("hwAuthorLineTask")) return;
    var ids = activeLines(); if (!ids.length) return;
    var g = guideFor(ids[0]); if (!g) return;
    var btn = document.createElement("button");
    btn.type = "button"; btn.className = "hwg-task"; btn.id = "hwAuthorLineTask";
    btn.innerHTML = "<span class='hwg-tag'>" + esc(g.tag) + "</span>" +
      "<span class='hwg-title'>" + esc(g.title) + "</span><span class='hwg-go'>▸</span>";
    btn.onclick = function () { openGuide(); };
    box.insertBefore(btn, box.firstChild);
  }
  function openGuide() {
    var ids = activeLines(); if (!ids.length) {
      showModal("剧情线", "<p class='lead'>当前没有进行中的剧情。到「剧情线」面板接取一条吧。</p>"); return;
    }
    var lid = ids[0], g = guideFor(lid), line = getLine(lid);
    var html = "<p class='lead'>" + esc(str(line.name || lid)) + "</p>" +
      (g ? g.steps.map(function (x) { return "<p>" + x + "</p>"; }).join("") : "");
    var btns = '<button class="btn sm" onclick="HWStoryline.start(\'' + esc(lid) + '\')">继续剧情</button> ';
    if (g && g.point) btns += '<button class="btn sm" onclick="HWGuide.showRoute(\'' + esc(g.point.scene) + '\')">查看路线</button> ';
    showModal(g ? g.title : "剧情指引", html);
    var foot = document.getElementById("modalFoot"); if (foot) foot.innerHTML = btns;
    try { if (window.HWGuide && typeof HWGuide.teach === "function") HWGuide.teach(g.tag, g.title, g.steps); } catch (e) {}
  }

  /* ===== 剧情线面板：列表 + 进度 + 接取/重置 ===== */
  function openList() {
    var ids = Object.keys(lines);
    var html = "<p class='small'>用工作台编的主线/支线都在这里。接取后按步骤走，进度自动存档。</p>";
    if (!ids.length) html += "<p class='lead'>工作台里还没有剧情线。打开工作台的「剧情线」页新建一条。</p>";
    else html += ids.map(function (id) {
      var line = getLine(id), p = progress()[id], ss = steps(line);
      var stateTxt = p && p.done ? "已完成" : (p && p.step ? "进行中：" + str((stepAt(line, p.step) || {}).title || p.step) : "未开始");
      var tag = str(line.kind === "side" ? "支线" : (line.tag || "主线"));
      var trig = str(line.trigger && line.trigger.mode) === "auto" ? "自动" :
        str(line.trigger && line.trigger.mode) === "spot" ? "任务点" : "手动";
      var when = triggerText(line.trigger);
      return '<div style="border-left:2px solid var(--gold);padding:3px 0 9px 13px;margin:8px 0">' +
        "<b>[" + esc(tag) + "] " + esc(str(line.name || id)) + "</b> <span class='small'>" + esc(stateTxt) + "</span>" +
        "<p class='small'>" + esc(str(line.desc || "")) + " · 共 " + ss.length + " 步</p>" +
        "<p class='small'>" + esc(lineEnabled(id) ? "已启用" : "已暂停") + " · " + esc(trig) + (when ? " · " + esc(when) : "") + "</p>" +
        '<button class="btn sm" onclick="HWStoryline.start(\'' + esc(id) + '\')">' + (p && p.step && !p.done ? "继续" : "接取") + "</button> " +
        '<button class="btn ghost sm" onclick="HWStoryline.toggle(\'' + esc(id) + '\')">' + (lineEnabled(id) ? "暂停这条" : "启用这条") + "</button> " +
        (p && (p.step || p.done) ? '<button class="btn ghost sm" onclick="HWStoryline.reset(\'' + esc(id) + '\')">重置进度</button>' : "") +
        "</div>";
    }).join("");
    showModal("剧情线 · 主线与支线", html);
  }

  /* ===== 应用：幂等注册 ===== */
  function apply(o) {
    var src = (o && typeof o === "object") ? obj(o.storylines) : {};
    lines = src;
    var spots = installSpots(), sup = applySuppression();
    refresh();
    scheduleAuto(st() && st().scene, 560);
    return { lines: Object.keys(lines).length, spots: spots, auto: Object.keys(lines).filter(function (id) {
      return lineEnabled(id) && obj(lines[id]).trigger && obj(lines[id]).trigger.mode === "auto";
    }).length, suppressed: sup.length };
  }
  function ensureButton() {
    var host = document.getElementById("hwAuthorButtons");
    if (!host) return;
    if (document.getElementById("hwStorylineBtn")) return;
    var btn = document.createElement("button");
    btn.className = "btn ghost sm"; btn.id = "hwStorylineBtn";
    btn.textContent = "剧情线"; btn.onclick = function () { openList(); };
    host.appendChild(document.createTextNode(" ")); host.appendChild(btn);
  }
  /* 由 content-runtime 在它自己的 apply() 里统一驱动（单一入口、单一时机），
     本文件不再独立 fetch/boot，避免第二个异步 apply 与场景快照断言抢时序。
     'button' 钩子只挂 DOM 按钮，不重绘场景。 */
  function ensureReady() {
    installed = true;
    ensureButton();
    if (!ensureReady.__sceneHook && window.HWScene && typeof window.HWScene.on === "function") {
      ensureReady.__sceneHook = true;
      window.HWScene.on("entered", function (ctx) {
        if (ctx && !ctx.silent) scheduleAuto(ctx.id, 420);
      });
    }
  }
  function onApplied() {
    ensureButton();
    /* 有进行中的剧情线才补指引按钮；无数据时不碰 DOM，保持启动期安静 */
    if (activeLines().length) setTimeout(injectGuide, 0);
  }

  window.HWStoryline = {
    __installed: true, apply: apply, ready: ensureReady, onApplied: onApplied,
    start: start, pick: pick, reset: reset, toggle: toggle, playStep: playStep,
    openList: openList, openGuide: openGuide, injectGuide: injectGuide,
    maybeAuto: maybeAuto, checkTrigger: checkTrigger, triggerText: triggerText,
    suppressedArcIds: suppressedArcIds, applySuppression: applySuppression,
    lines: function () { return lines; }, active: activeLines,
    progress: progress, test: function () { return installed && typeof apply === "function"; }
  };
  ensureReady();
})();
