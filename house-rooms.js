/* house-rooms.js —— 四大学院休息室/宿舍的「按学院投射」层
 *
 * 背景：游戏里几十处剧情、NPC 行程、睡觉、路线都写死用 common / dorm 这两个逻辑房间 id，
 * 直接换成 common_gryffindor 这类新 id 会让整片剧情失效。
 *
 * 做法：编辑器里四院是 8 个可分别编辑的场景（common_ 与 dorm_ 前缀），本模块在玩家进入
 * common / dorm 之前，按 S.house 把对应学院那套底图、互动点、出口、碰撞投射到逻辑房间，
 * 并把写在学院场景上的对话绑到投射后的 spot。逻辑 id 不变，剧情一行都不用改。
 *
 * 本机编辑器保存的 hw_layout_v1 / hw_story_v1 优先；否则读线上 layout-config.json / story-config.json。
 */
(function () {
  "use strict";
  if (window.HWHouseRooms && window.HWHouseRooms.__installed) return;

  var HOUSES = ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"];
  var LAYOUT_LOCAL = "hw_layout_v1", STORY_LOCAL = "hw_story_v1";
  var LAYOUT_REMOTE = "layout-config.json", STORY_REMOTE = "story-config.json";
  var layoutCfg = {}, storyCfg = {}, projectedHouse = null, loaded = false;

  function warn(m, e) { try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("house-rooms " + m, e); } catch (_) {} }
  function houseKey() {
    var h = (typeof S !== "undefined" && S && S.house) ? String(S.house) : "";
    return HOUSES.indexOf(h) >= 0 ? h : "";
  }
  function labelOf(s) { try { return typeof s.label === "function" ? s.label() : (s.label || ""); } catch (e) { return ""; } }
  function readLocal(key) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : null; } catch (e) { return null; }
  }
  /* 编辑器里出口目标填的是 common_slytherin / dorm_ravenclaw 这种，
     投射到逻辑房间时要折算回 common / dorm，否则玩家会走进不存在的场景。 */
  function normTo(to) {
    if (typeof to !== "string") return to;
    if (to.indexOf("dorm_") === 0) return "dorm";
    if (to.indexOf("common_") === 0) return "common";
    return to;
  }
  function normLayout(src) {
    if (!src || typeof src !== "object") return null;
    var out = {};
    ["spots", "exits"].forEach(function (kind) {
      if (!Array.isArray(src[kind])) return;
      out[kind] = src[kind].map(function (o) {
        var c = {};
        Object.keys(o).forEach(function (k) { c[k] = o[k]; });
        if (kind === "exits" && typeof c.to === "string") c.to = normTo(c.to);
        return c;
      });
    });
    ["src", "walls", "bounds", "fronts", "labelNear"].forEach(function (k) {
      if (typeof src[k] !== "undefined") out[k] = src[k];
    });
    return out;
  }

  /* 把某学院的布局投射到逻辑房间；scene-art 的 applyLayout 本就支持换底图/点/出口/墙/可走范围 */
  function projectLayout(h) {
    if (!window.HWSceneArt || typeof HWSceneArt.applyLayout !== "function" || typeof SCENES === "undefined") return false;
    var lay = {};
    var c = normLayout(layoutCfg["common_" + h]), d = normLayout(layoutCfg["dorm_" + h]);
    if (c) lay.common = c;
    if (d) lay.dorm = d;
    if (!Object.keys(lay).length) return false;
    try { HWSceneArt.applyLayout(lay); } catch (e) { warn("applyLayout", e); return false; }
    return true;
  }

  /* 把写在学院场景上的对话（"common_gryffindor|壁炉边"）绑到投射后的逻辑 spot */
  function bindStory(h) {
    if (typeof SCENES === "undefined" || !window.HWStoryStudio || typeof HWStoryStudio.play !== "function") return 0;
    var map = [["common_" + h, "common"], ["dorm_" + h, "dorm"]];
    var n = 0;
    map.forEach(function (pair) {
      var sc = SCENES[pair[1]]; if (!sc) return;
      var prefix = pair[0] + "|";
      Object.keys(storyCfg).forEach(function (k) {
        if (k.indexOf(prefix) !== 0) return;
        var label = k.slice(prefix.length), ent = storyCfg[k];
        if (!ent || !label) return;
        (sc.spots || []).forEach(function (s) {
          if (labelOf(s) !== label) return;
          var old = s.fn;
          s.fn = function () {
            if (HWStoryStudio.play(ent)) return;
            if (typeof old === "function") old.apply(this, arguments);
          };
          s.fn.__hwHouseRooms = true;
          n++;
        });
      });
    });
    return n;
  }

  function project() {
    var h = houseKey();
    if (!h || projectedHouse === h) return false;
    projectedHouse = h;
    var ok = projectLayout(h);
    var bound = bindStory(h);
    return { house: h, layout: ok, story: bound };
  }

  function load() {
    var usedLocal = false;
    var lc = readLocal(LAYOUT_LOCAL), sc = readLocal(STORY_LOCAL);
    if (lc) { layoutCfg = lc; usedLocal = true; }
    if (sc) { storyCfg = sc; usedLocal = true; }
    loaded = true;
    if (!usedLocal && typeof fetch === "function") {
      [LAYOUT_REMOTE, STORY_REMOTE].forEach(function (url, idx) {
        try {
          fetch(url, { cache: "no-store" }).then(function (r) { return r && r.ok ? r.json() : null; })
            .then(function (o) {
              if (!o || typeof o !== "object" || Array.isArray(o)) return;
              if (idx === 0) layoutCfg = o; else storyCfg = o;
              projectedHouse = null; project();
            }).catch(function (e) { warn("fetch " + url, e); });
        } catch (e) { warn("fetch " + url, e); }
      });
    }
    projectedHouse = null;
    project();
    return true;
  }

  /* 进入 common / dorm 之前先投射，保证出口/对话用的是当前学院那套。
     闭包先抓住原函数，再用 chain 包装，保住旧标记的继承。 */
  if (typeof window.HWHooks === "object" && typeof HWHooks.chain === "function" && typeof window.changeScene === "function") {
    var origChange = window.changeScene;
    HWHooks.chain("changeScene", function (id, silent) {
      if (id === "common" || id === "dorm") { if (!loaded) load(); else project(); }
      return origChange.apply(this, arguments);
    }, "houseRooms");
  }

  window.HWHouseRooms = {
    __installed: true,
    load: load,
    project: project,
    reload: function () { projectedHouse = null; loaded = false; return load(); },
    house: houseKey,
    count: function () {
      var h = houseKey();
      return { house: h, common: !!(layoutCfg["common_" + h]) || !!(layoutCfg.common),
        dorm: !!(layoutCfg["dorm_" + h]) || !!(layoutCfg.dorm),
        story: Object.keys(storyCfg).filter(function (k) { return k.indexOf("common_" + h + "|") === 0 || k.indexOf("dorm_" + h + "|") === 0; }).length };
    },
    test: function () { return loaded && typeof project === "function"; }
  };

  function boot() { load(); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
