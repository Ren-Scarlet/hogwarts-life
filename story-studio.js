/* story-studio.js —— 编辑器写的地图与剧情在游戏里的运行时
 * 只做三件事：
 *   1) 读 story-config.json / 本机 hw_story_v1，把编辑器新建的自定义场景注册成可走进去的房间；
 *   2) 把编辑器给互动点写的对话/选项绑到对应的 spot，按 E 时演出来；
 *   3) 选项真正发奖（走游戏的 mod / S.items / saveGame），不是只写文案。
 * 不碰 core-*.js 本体；包装全局函数一律走 HWHooks.chain。
 */
(function () {
  "use strict";
  if (window.HWStoryStudio && window.HWStoryStudio.__installed) return;

  var LOCAL_KEY = "hw_story_v1", REMOTE_URL = "story-config.json";
  var story = {}, installed = false, warned = false;

  function warn(m, e) { try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("story-studio " + m, e); } catch (_) {} }
  function key(sceneId, label) { return sceneId + "|" + label; }
  function labelOf(s) { try { return typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) { return ""; } }

  /* ===== 奖励：文字里「学院分+5」这种由编辑器 parseFx 存成 [[统计键,数值]] ===== */
  function applyFx(fx) {
    var gained = [];
    (fx || []).forEach(function (f) {
      if (!Array.isArray(f)) return;
      var k = f[0], v = f[1];
      if (k === "item") {
        try { if (S && S.items && S.items.indexOf(v) < 0) { S.items.push(v); gained.push(v); } } catch (e) { warn("item", e); }
        return;
      }
      if (typeof v !== "number" || !isFinite(v)) return;
      try {
        if (k === "gold" && S) { S.gold = Math.max(0, (S.gold || 0) + v); gained.push("加隆 " + v); return; }
        if (typeof window.mod === "function" && S && S.stats && k in S.stats) { window.mod(k, v); gained.push(statName(k) + " " + (v > 0 ? "+" : "") + v); }
      } catch (e) { warn("fx", e); }
    });
    return gained;
  }
  function statName(k) {
    return { points: "学院分", fame: "名望", energy: "体力", mana: "魔力", knowledge: "学识",
      insight: "洞察", charm: "魅力", courage: "胆识" }[k] || k;
  }
  function fxText(fx) {
    if (!fx || !fx.length) return "";
    return "<div style='margin-top:10px'>" + fx.map(function (f) {
      var n = f[0] === "item" ? f[1] : statName(f[0]) + " " + (f[1] > 0 ? "+" : "") + f[1];
      return "<span class='fx " + (typeof f[1] === "number" && f[1] < 0 ? "neg" : "") + "'>" + escHtml(n) + "</span>";
    }).join("") + "</div>";
  }

  /* ===== 对话演出：普通 showModal + 底部选项按钮，选项点下去真发奖 ===== */
  function play(entry) {
    if (!entry) return false;
    var title = entry.title || "", body = entry.body || "";
    var choices = (entry.choices || []).filter(function (c) { return c && c.label; });
    if (!choices.length) {
      if (typeof window.HWPages === "object" && typeof HWPages.show === "function") HWPages.show(title, body);
      else showModal(title, body);
      return true;
    }
    var foot = choices.map(function (c, i) {
      return '<button class="btn sm" onclick="HWStoryStudio.pick(' + i + ')">' + escHtml(c.label) + "</button>";
    }).join(" ");
    /* 用 showModal 建立状态，再覆盖底部按钮为选项；回调把当前条目留着给 pick 用 */
    window.__hwStoryCurrent = entry;
    if (typeof showModal === "function") showModal(title, body);
    var el = document.getElementById("modalFoot");
    if (el) el.innerHTML = foot + '<div class="small" style="margin-top:6px;opacity:.6">选完按 Esc 关闭</div>';
    return true;
  }
  function pick(i) {
    var entry = window.__hwStoryCurrent;
    if (!entry || !entry.choices) return;
    var c = entry.choices[i]; if (!c) return;
    var fx = Array.isArray(c.fxPairs) ? c.fxPairs : [];
    var gained = applyFx(fx);
    var html = "<p class='lead'>" + escHtml(c.reply || "你做出了选择。") + "</p>" + fxText(gained.length ? fx : []);
    window.__hwStoryCurrent = null;
    if (typeof showModal === "function") showModal(entry.title || "结果", html);
    try { if (typeof renderHUD === "function") renderHUD(); if (typeof saveGame === "function") saveGame(); } catch (e) { warn("after pick", e); }
  }

  /* ===== 注册自建场景：有底图就画底图，没有就用原来的 draw ===== */
  function registerScenes() {
    if (!story || typeof SCENES === "undefined") return 0;
    var n = 0;
    Object.keys(story).forEach(function (id) {
      var c = story[id];
      /* 只有标了 custom 的配置才注册新场景；普通剧情键是 "场景|标签" 形式，跳过 */
      if (!c || c.custom !== true || SCENES[id]) return;
      var sc = {
        name: c.name || id,
        spawn: (c.spawn && typeof c.spawn.x === "number") ? c.spawn : { x: 480, y: 500 },
        hint: c.hint || "走到标记旁按 E 互动 · 找出口离开",
        text: c.text || "这是你自己布置的地方。",
        bounds: c.bounds || { x0: 40, y0: 100, x1: 920, y1: 548 },
        walls: (c.walls || []).map(function (w) {
          return w.diag ? { diag: true, x1: +w.x1, y1: +w.y1, x2: +w.x2, y2: +w.y2, t: +w.t || 12 }
            : { x: +w.x, y: +w.y, w: +w.w, h: +w.h };
        }),
        spots: (c.spots || []).filter(function (s) { return !s.hidden; }).map(function (s) {
          return { x: +s.x || 480, y: +s.y || 400, r: +s.r || 34, label: s.label || "仔细看看", icon: s.icon || "✦" };
        }),
        exits: (c.exits || []).filter(function (e) { return !e.hidden; }).map(function (e) {
          return { x: +e.x || 406, y: +e.y || 514, w: +e.w || 148, h: +e.h || 26, label: e.label || "离开", to: e.to || "corridor" };
        })
      };
      SCENES[id] = sc;
      n++;
      /* 底图交给 scene-art 统一画（它按 ART[id].src 取图）；这里只补一个兜底绘制 */
      var src = typeof c.src === "string" ? c.src : "";
      var img = null;
      if (/^assets\//.test(src)) { try { img = new Image(); img.src = src; } catch (e) { img = null; } }
      var base = sc.draw;
      sc.draw = function (g, t) {
        if (img && img.complete && (img.naturalWidth || img.width) > 0) {
          try {
            var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
            var W2 = (typeof W !== "undefined" ? W : 960), H2 = (typeof H !== "undefined" ? H : 600);
            var k = Math.max(W2 / iw, H2 / ih), sw = Math.min(iw, W2 / k), sh = Math.min(ih, H2 / k);
            g.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, W2, H2);
            return;
          } catch (e) { /* 画不出来就退回纯色 */ }
        }
        g.fillStyle = "#241c18"; g.fillRect(0, 0, (typeof W !== "undefined" ? W : 960), (typeof H !== "undefined" ? H : 600));
      };
    });
    return n;
  }

  /* ===== 把编辑器写的对话绑到互动点 ===== */
  function bindSpots() {
    if (!story || typeof SCENES === "undefined") return 0;
    var n = 0;
    Object.keys(story).forEach(function (k) {
      /* custom:true 的键是场景定义本身，不是「场景|标签」的对话绑定 */
      if (story[k] && story[k].custom === true) return;
      var pipe = k.indexOf("|"); if (pipe < 0) return;
      var sceneId = k.slice(0, pipe), label = k.slice(pipe + 1), ent = story[k];
      var sc = SCENES[sceneId]; if (!sc || !ent) return;
      (sc.spots || []).forEach(function (s) {
        if (labelOf(s) !== label) return;
        /* 原 spot 有 fn 就包一层：优先演编辑器的对话；空的留空 */
        var old = s.fn;
        s.fn = function () {
          if (play(ent)) return;
          if (typeof old === "function") old.apply(this, arguments);
        };
        s.fn.__hwStoryStudio = true;
        n++;
      });
    });
    return n;
  }

  function apply(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return false;
    story = o;
    var added = registerScenes(), bound = bindSpots();
    try {
      if (typeof window.HWSceneArt === "object" && typeof HWSceneArt.applyLayout === "function") {
        var layout = {}; Object.keys(story).forEach(function (id) { if (story[id] && story[id].custom === true) layout[id] = story[id]; });
        if (Object.keys(layout).length) HWSceneArt.applyLayout(layout);
      }
    } catch (e) { warn("applyLayout", e); }
    return { scenes: added, spots: bound };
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
        .catch(function (e) { warn("读取剧情配置失败", e); });
    } catch (e) { warn("读取剧情配置失败", e); }
    return true;
  }

  window.HWStoryStudio = {
    __installed: true,
    apply: apply,
    pick: pick,
    play: play,
    reload: function () { var r = loadLocal(); if (!r) loadRemote(); return r; },
    count: function () { return { scenes: Object.keys(story).filter(function (k) { return story[k] && story[k].custom; }).length,
      spots: Object.keys(story).filter(function (k) { return k.indexOf("|") >= 0; }).length }; },
    test: function () { return installed && typeof apply === "function" && typeof pick === "function"; }
  };

  /* 存档就绪后再注册：core-world.js 里 SCENES、core-data.js 里 S 都已存在，脚本顺序保证 */
  function boot() {
    installed = true;
    var r = loadLocal();
    if (!r) loadRemote();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
