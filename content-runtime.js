/* content-runtime.js —— 作者工作台内容的运行时
 * 职责：把 author-content.json（或本机 hw_author_v1）里的「人物 / 场景 / 对话 / 道具 / 委托」
 *       注册进游戏，全部走既有扩展入口，不改任何核心文件。
 *   - 人物  -> HWRoster.define()          （npc/roster.js 已提供）
 *   - 场景  -> 注册 SCENES[id] + HWSceneArt.applyLayout
 *   - 对话  -> 绑到互动点 s.fn，演出复用 HWStoryStudio.play
 *   - 道具  -> 提供图鉴面板 + 可被剧情奖励发放
 *   - 委托  -> 提供可接取/完成的面板，奖励走 mod()/S.items
 * 幂等：所有注册都带 __hwAuthor 标记，重复 reload 不会叠加、不会重复包 fn。
 */
(function () {
  "use strict";
  if (window.HWAuthorContent && window.HWAuthorContent.__installed) return;

  var LOCAL_KEY = "hw_author_v1", REMOTE_URL = "author-content.json";
  var data = { npcs: {}, dialogue: {}, scenes: {}, items: {}, quests: {}, storylines: {}, story: {} };
  var installed = false, applied = false;

  function warn(m, e) { try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("content-runtime " + m, e); } catch (_) {} }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function escHtml(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  }); }
  function labelOf(s) { try { return typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) { return ""; } }
  function st() { try { return (typeof state === "function") ? state() : (typeof S !== "undefined" ? S : null); } catch (e) { return null; } }

  /* ===== 人物：走 HWRoster.define，未装档案层时退回直接并入 NPCS ===== */
  function installNpcs() {
    var n = 0, list = obj(data.npcs);
    Object.keys(list).forEach(function (id) {
      var rec = obj(list[id]); if (!rec.name) return;
      var full = { id: id, name: rec.name, scene: rec.scene || "hall",
        x: +(rec.x || 480), y: +(rec.y || 320),
        color: rec.color || "#6b5a3a", hair: rec.hair || "#2a2420",
        hairStyle: rec.hairStyle || "short", friend: !!rec.friend,
        lines: arr(rec.lines), close: arr(rec.close) };
      var ok = false;
      try {
        if (window.HWRoster && typeof HWRoster.define === "function") { ok = HWRoster.define(full); }
      } catch (e) { warn("define npc " + id, e); }
      if (!ok && typeof NPCS !== "undefined" && Array.isArray(NPCS)) {
        var at = NPCS.findIndex(function (x) { return x && x.id === id; });
        if (at < 0) NPCS.push(full); else NPCS[at] = full;
        ok = true;
      }
      if (ok) n++;
    });
    return n;
  }

  /* ===== 场景：注册逻辑房间，底图交给 scene-art ===== */
  function installScenes() {
    if (typeof SCENES === "undefined") return 0;
    var n = 0, list = obj(data.scenes);
    Object.keys(list).forEach(function (id) {
      var c = obj(list[id]); if (SCENES[id] || c.custom === false) return;
      var sc = {
        name: c.name || id,
        spawn: (c.spawn && typeof c.spawn.x === "number") ? c.spawn : { x: 480, y: 500 },
        hint: c.hint || "走到标记旁按 E 互动 · 找出口离开",
        text: c.text || "这是你自己布置的地方。",
        bounds: obj(c.bounds).x0 !== undefined ? c.bounds : { x0: 40, y0: 100, x1: 920, y1: 548 },
        walls: arr(c.walls).map(function (w) {
          return w && w.diag ? { diag: true, x1: +w.x1, y1: +w.y1, x2: +w.x2, y2: +w.y2, t: +w.t || 12 }
            : { x: +(w && w.x || 0), y: +(w && w.y || 0), w: +(w && w.w || 40), h: +(w && w.h || 40) };
        }),
        spots: arr(c.spots).filter(function (s) { return s && !s.hidden; }).map(function (s) {
          return { x: +(s.x || 480), y: +(s.y || 400), r: +(s.r || 34), label: s.label || "仔细看看", icon: s.icon || "✦" };
        }),
        exits: arr(c.exits).filter(function (e) { return e && !e.hidden; }).map(function (e) {
          return { x: +(e.x || 406), y: +(e.y || 514), w: +(e.w || 148), h: +(e.h || 26),
            label: e.label || "离开", to: e.to || "corridor" };
        }),
        __hwAuthor: true
      };
      SCENES[id] = sc; n++;
    });
    if (n && window.HWSceneArt && typeof HWSceneArt.applyLayout === "function") {
      var lay = {};
      Object.keys(list).forEach(function (id) { if (SCENES[id] && SCENES[id].__hwAuthor) lay[id] = obj(list[id]); });
      try { HWSceneArt.applyLayout(lay); } catch (e) { warn("applyLayout", e); }
    }
    return n;
  }

  /* ===== 对话：绑到互动点，演出复用 story-studio 的 play ===== */
  function installDialogue() {
    if (typeof SCENES === "undefined") return 0;
    var n = 0, map = obj(data.dialogue);
    Object.keys(map).forEach(function (k) {
      var pipe = k.indexOf("|"); if (pipe < 0) return;
      var sid = k.slice(0, pipe), label = k.slice(pipe + 1), ent = obj(map[k]);
      var sc = SCENES[sid]; if (!sc) return;
      arr(sc.spots).forEach(function (s) {
        if (labelOf(s) !== label) return;
        var old = s.fn;
        s.fn = function () {
          if (window.HWStoryStudio && typeof HWStoryStudio.play === "function" && HWStoryStudio.play(ent)) return;
          if (typeof old === "function") old.apply(this, arguments);
        };
        s.fn.__hwAuthor = true; n++;
      });
    });
    return n;
  }

  /* ===== 奖励：文字里「道具名」「委托:编号」由工作台 parseFx 存成数组 ===== */
  function applyFx(fx) {
    var got = [];
    arr(fx).forEach(function (f) {
      if (!Array.isArray(f)) return;
      var s = st(); if (!s) return;
      if (f[0] === "item") {
        s.items = s.items || [];
        if (s.items.indexOf(f[1]) < 0) { s.items.push(f[1]); got.push(f[1]); }
        return;
      }
      if (f[0] === "quest") {
        s.hwAuthorQuests = s.hwAuthorQuests || {};
        if (!s.hwAuthorQuests[f[1]]) { s.hwAuthorQuests[f[1]] = "accepted"; got.push("委托「" + questName(f[1]) + "」"); }
        return;
      }
      if (typeof f[1] === "number" && typeof window.mod === "function" && s.stats && (f[0] in s.stats)) {
        window.mod(f[0], f[1]); got.push(f[0] + (f[1] > 0 ? "+" : "") + f[1]);
      }
    });
    return got;
  }
  function questName(id) { var q = obj(data.quests)[id]; return (q && q.name) || id; }

  /* ===== 道具图鉴 / 委托面板：加两个按钮，不占核心导航 ===== */
  function ensureButtons() {
    var host = document.getElementById("hwAuthorButtons");
    if (host) return host;
    var ref = document.getElementById("bondNavButton") || document.getElementById("questNavButton");
    if (!ref || !ref.parentNode) return null;
    host = document.createElement("span"); host.id = "hwAuthorButtons";
    host.innerHTML =
      '<button class="btn ghost sm" id="hwAuthorItemsBtn" onclick="HWAuthorContent.openItems()">道具图鉴</button> ' +
      '<button class="btn ghost sm" id="hwAuthorQuestsBtn" onclick="HWAuthorContent.openQuests()">委托</button> ';
    ref.parentNode.insertBefore(host, ref);
    return host;
  }
  function show(title, html) {
    /* 图鉴/委托是清单，不分页：HWPages.show 会按段落拆页，导致只看到第一页 */
    if (typeof showModal === "function") { showModal(title, html); return; }
    if (window.HWPages && typeof HWPages.show === "function") { HWPages.show(title, html); return; }
  }
  function openItems() {
    var s = st(), owned = (s && Array.isArray(s.items)) ? s.items : [];
    var all = obj(data.items), keys = Object.keys(all);
    var html = '<p class="small">自己定义 / 已获得 ' + keys.length + ' / ' + owned.filter(function (k) { return all[k]; }).length + ' 件</p>';
    if (!keys.length) html += '<p class="lead">工作台里还没有自定义道具。打开工作台的「道具」页加一个吧。</p>';
    else html += '<div class="rule"></div>' + keys.map(function (k) {
      var it = obj(all[k]), has = owned.indexOf(k) >= 0;
      return '<div class="bag-row"><div><b>' + escHtml(it.name || k) + (has ? " · 已拥有" : "") + '</b><p class="small">' +
        escHtml(it.desc || "一件特别的物品。") + '</p></div></div>';
    }).join("");
    show("道具图鉴", html);
  }
  function openQuests() {
    var s = st();
    var qs = (s && s.hwAuthorQuests) || {};
    var all = obj(data.quests), ids = Object.keys(all);
    var html = '<p class="small">自定义委托 · 接取后按步骤完成并领奖</p>';
    if (!s) html += '<p class="small">（还没开始游戏，接取/领奖要先进游戏）</p>';
    if (!ids.length) html += '<p class="lead">工作台里还没有自定义委托。</p>';
    else html += ids.map(function (id) {
      var q = obj(all[id]), state = qs[id] || "";
      var steps = arr(q.steps);
      var body = '<div style="border-left:2px solid var(--gold);padding:3px 0 9px 13px;margin:8px 0">' +
        '<b>' + escHtml(q.name || id) + '</b><p class="small">' + escHtml(q.desc || "") + '</p>' +
        '<p class="small">' + steps.map(function (x) { return "· " + escHtml(typeof x === "string" ? x : (x && x.text)); }).join("<br>") + '</p>';
      if (!state) body += '<button class="btn sm" onclick="HWAuthorContent.acceptQuest(' + JSON.stringify(id).replace(/"/g, "&quot;") + ')">接受</button>';
      else if (state === "accepted") body += '<button class="btn sm" onclick="HWAuthorContent.turnIn(' + JSON.stringify(id).replace(/"/g, "&quot;") + ')">完成并领奖</button>';
      else body += '<span class="small">已完成</span>';
      return body + '</div>';
    }).join("");
    show("委托 · 自制", html);
  }
  function acceptQuest(id) {
    var s = st(); if (!s) return; s.hwAuthorQuests = s.hwAuthorQuests || {};
    s.hwAuthorQuests[id] = "accepted"; try { saveGame(); } catch (e) {}
    try { if (typeof renderHUD === "function") renderHUD(); } catch (e) {}
    openQuests();
  }
  function turnIn(id) {
    var s = st(); if (!s) return; var q = obj(data.quests)[id]; if (!q) return;
    var got = applyFx(obj(q).reward && q.reward.fx ? q.reward.fx : q.reward);
    s.hwAuthorQuests[id] = "done"; try { saveGame(); } catch (e) {}
    try { toast("委托完成 · " + (got.join(" · ") || questName(id))); } catch (e) {}
    openQuests();
  }

  /* ===== 应用：全部走幂等注册 ===== */
  function apply(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return false;
    data = { npcs: obj(o.npcs), dialogue: obj(o.dialogue), scenes: obj(o.scenes),
      items: obj(o.items), quests: obj(o.quests), storylines: obj(o.storylines), story: obj(o.story) };
    var r = { npcs: installNpcs(), scenes: installScenes(), dialogue: installDialogue() };
    applied = true;
    try { ensureButtons(); } catch (e) { warn("ensureButtons", e); }
    /* 剧情线运行时接同一份数据的 storylines 段——单一入口，与内容同一次 apply */
    try {
      if (window.HWStoryline && typeof HWStoryline.apply === "function") {
        r.storylines = HWStoryline.apply(o);
        if (typeof HWStoryline.onApplied === "function") HWStoryline.onApplied();
      }
    } catch (e) { warn("storyline", e); }
    /* 「写剧情」工作台的文本覆盖：剧情卡 / NPC 台词 / 地点描述 / 通用文本 */
    try {
      if (window.HWText && typeof HWText.apply === "function") r.text = HWText.apply(o);
    } catch (e) { warn("text", e); }
    /* 地图规则层：按地点挑条件成立的规则，换 NPC / 演剧情 */
    try {
      if (window.HWStage && typeof HWStage.apply === "function") r.stage = HWStage.apply(o);
    } catch (e) { warn("stage", e); }
    return r;
  }
  function loadLocal() {
    var o = null;
    try { var raw = localStorage.getItem(LOCAL_KEY); o = raw ? JSON.parse(raw) : null; } catch (e) { return false; }
    return apply(o);
  }
  function loadRemote() {
    try { if (localStorage.getItem(LOCAL_KEY)) return false; } catch (e) { return false; }
    if (typeof fetch !== "function") return false;
    try {
      fetch(REMOTE_URL, { cache: "no-store" }).then(function (r) { return r && r.ok ? r.json() : null; })
        .then(function (o) { if (o && typeof o === "object" && !Array.isArray(o)) apply(o); })
        .catch(function (e) { warn("读取作者内容失败", e); });
    } catch (e) { warn("读取作者内容失败", e); }
    return true;
  }

  window.HWAuthorContent = {
    __installed: true,
    apply: apply,
    reload: function () { var r = loadLocal(); if (!r) loadRemote(); return r; },
    openItems: openItems, openQuests: openQuests,
    acceptQuest: acceptQuest, turnIn: turnIn, applyFx: applyFx,
    data: function () { return data; },
    counts: function () { return { npcs: Object.keys(data.npcs).length, scenes: Object.keys(data.scenes).length,
      dialogue: Object.keys(data.dialogue).length, items: Object.keys(data.items).length,
      quests: Object.keys(data.quests).length, storylines: Object.keys(data.storylines).length }; },
    test: function () { return installed && applied && typeof apply === "function"; }
  };

  function boot() { installed = true; var r = loadLocal(); if (!r) loadRemote(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
