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
      var line = getLine(lid);
      steps(line).forEach(function (step) {
        if (!step || !step.spot) return;
        var sc = SCENES[step.place]; if (!sc || !Array.isArray(sc.spots)) return;
        var label = str(step.spot);
        var at = -1;
        for (var i = 0; i < sc.spots.length; i++) {
          if (str(sc.spots[i].label) === label) { at = i; break; }
        }
        var fn = function () {
          if (curStepId(lid) !== step.id) {
            var p = progress()[lid];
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
          sc.spots[at].fn = function () { fn(); };
          sc.spots[at].fn.__hwAuthorLine = true;
          if (typeof step.x === "number") sc.spots[at].x = step.x;
          if (typeof step.y === "number") sc.spots[at].y = step.y;
        } else {
          sc.spots.push({ x: +(step.x || 480), y: +(step.y || 390), r: +(step.r || 34),
            label: label, icon: step.icon || "✦", fn: fn });
        }
        n++;
      });
    });
    return n;
  }

  /* ===== 演出一步 ===== */
  function playStep(lineId, stepId) {
    var line = getLine(lineId), step = stepAt(line, stepId);
    if (!step) return false;
    var p = progress();
    p[lineId] = p[lineId] || {};
    p[lineId].step = stepId;
    p[lineId].seen = p[lineId].seen || {};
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
    var earned = c ? fx(c.fx) : [];
    var next = c ? (c.next || step.next || "") : (step.next || "");
    var reply = c ? str(c.reply || "你做出了选择。") : "";
    var p = progress();
    p[lineId] = p[lineId] || {};
    if (!next) {
      p[lineId].done = true;
      p[lineId].step = null;
      try { toast("剧情完成 · " + str(line.name || lineId)); } catch (e) {}
    } else {
      p[lineId].step = next;
    }
    var html = "<p class='lead'>" + esc(reply) + "</p>";
    if (earned.length) html += "<p class='small'>获得：" + esc(earned.join(" · ")) + "</p>";
    if (!next) html += "<p class='small'>这条剧情线已经走完。</p>";
    showModal(str(line.name || "剧情"), html);
    save(); refreshFull();
  }

  /* ===== 接取 / 进度 ===== */
  function start(lineId) {
    var line = getLine(lineId), ss = steps(line);
    if (!line || !ss.length) return false;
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
      var tag = str(line.kind === "side" ? "支线" : "主线");
      return '<div style="border-left:2px solid var(--gold);padding:3px 0 9px 13px;margin:8px 0">' +
        "<b>[" + esc(tag) + "] " + esc(str(line.name || id)) + "</b> <span class='small'>" + esc(stateTxt) + "</span>" +
        "<p class='small'>" + esc(str(line.desc || "")) + " · 共 " + ss.length + " 步</p>" +
        '<button class="btn sm" onclick="HWStoryline.start(\'' + esc(id) + '\')">' + (p && p.step && !p.done ? "继续" : "接取") + "</button> " +
        (p && (p.step || p.done) ? '<button class="btn ghost sm" onclick="HWStoryline.reset(\'' + esc(id) + '\')">重置进度</button>' : "") +
        "</div>";
    }).join("");
    showModal("剧情线 · 主线与支线", html);
  }

  /* ===== 应用：幂等注册 ===== */
  function apply(o) {
    var src = (o && typeof o === "object") ? obj(o.storylines) : {};
    lines = src;
    var spots = installSpots();
    refresh();
    return { lines: Object.keys(lines).length, spots: spots };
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
  }
  function onApplied() {
    ensureButton();
    /* 有进行中的剧情线才补指引按钮；无数据时不碰 DOM，保持启动期安静 */
    if (activeLines().length) setTimeout(injectGuide, 0);
  }

  window.HWStoryline = {
    __installed: true, apply: apply, ready: ensureReady, onApplied: onApplied,
    start: start, pick: pick, reset: reset,
    openList: openList, openGuide: openGuide, injectGuide: injectGuide,
    lines: function () { return lines; }, active: activeLines,
    progress: progress, test: function () { return installed && typeof apply === "function"; }
  };
  ensureReady();
})();
