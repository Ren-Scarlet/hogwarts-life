/* text-runtime.js —— 「写剧情」工作台的运行时
 * 把 author-content.json 里的 story 段（剧情卡 / NPC 台词 / 地点描述 / 通用文本）
 * 覆盖到现有游戏内容上。所有入口都是既有 API，不改核心代码。
 * 无覆盖时完全零开销、零行为变化。 */
(function () {
  "use strict";
  if (window.HWText && window.HWText.__installed) return;

  var story = { events: {}, npcs: {}, scenes: {}, strings: {}, newEvents: [] };
  var triggers = { map: {}, auto: [], spot: [], manual: [] };
  var installed = false, replacements = [], observer = null, patching = false;

  function warn(m, e) { try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("text-runtime " + m, e); } catch (_) {} }
  function obj(v) { return v && typeof v === "object" && !Array.isArray(v) ? v : {}; }
  function arr(v) { return Array.isArray(v) ? v : []; }
  function str(v) { return v == null ? "" : String(v); }
  function hash(s) {
    s = str(s); var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return "h" + h.toString(36);
  }
  function setState(v, key, val) {
    try { v[key] = val; } catch (e) {}
  }
  function plain(v) {
    try { return typeof v === "function" ? v(typeof S !== "undefined" ? S : null) : v; } catch (e) { return ""; }
  }

  /* ===== 触发方式：作者写了就用作者的方式 ===== */
  function whenOk(w, ev, s) {
    if (!s) return false;
    var q = Object.assign({}, (ev && ev.when) || {}, w || {});
    if (q.dayMin !== undefined && (s.day || 1) < q.dayMin) return false;
    if (q.dayMax !== undefined && (s.day || 1) > q.dayMax) return false;
    if (q.yearMax && (s.year || 1) > q.yearMax) return false;
    if (q.chapterMin !== undefined && (s.chapter || 0) < q.chapterMin) return false;
    if (q.chapterMax !== undefined && (s.chapter || 0) > q.chapterMax) return false;
    if (q.period !== undefined && s.period !== q.period) return false;
    if (q.flag && !(s.flags || {})[q.flag]) return false;
    if (q.notFlag && (s.flags || {})[q.notFlag]) return false;
    if (q.house && s.house !== q.house) return false;
    return true;
  }
  function installTriggers(map, autoIds, spotIds, manualIds) {
    triggers = { map: map, auto: autoIds, spot: spotIds, manual: manualIds };
    if (typeof SCENES !== "undefined") {
      Object.keys(SCENES).forEach(function (sid) {
        var sc = SCENES[sid];
        if (!sc || !Array.isArray(sc.spots)) return;
        sc.spots = sc.spots.filter(function (s) { return !(s && s.__hwTextSpot); });
      });
      var api = window.HWStorylets;
      spotIds.forEach(function (id) {
        var o = obj(map[id]), ev = api && typeof api.getEvent === "function" ? api.getEvent(id) : null;
        var place = (o.place || (ev && ev.place) || "");
        var sc = SCENES[place]; if (!sc || !Array.isArray(sc.spots)) return;
        var label = o.spot || "看看这里";
        if (sc.spots.some(function (s) { return s && s.label === label; })) return;
        sc.spots.push({ x: +(o.x || 480), y: +(o.y || 390), r: 34, label: label, icon: "✦", __hwTextSpot: true,
          fn: function () { try { api.openById(id); } catch (e) { warn("打开互动剧情", e); } } });
      });
    }
    if (window.HWScene && typeof HWScene.enter === "function" && !HWScene.enter.__hwTextGuard) {
      var oldEnter = HWScene.enter;
      var enter = function () {
        var r = oldEnter.apply(this, arguments);
        try {
          if (r && r.ok !== false) {
            var s = typeof S !== "undefined" ? S : null;
            var place = s && s.scene;
            var seen = (s && s.storylets && s.storylets.seen) || {};
            triggers.auto.forEach(function (id) {
              var o = obj(triggers.map[id]), ev = window.HWStorylets.getEvent(id);
              if (seen[id] || !ev) return;
              if ((o.place || ev.place) !== place) return;
              if (!whenOk(o.when, ev, s)) return;
              setTimeout(function () { try { window.HWStorylets.openById(id); } catch (e) {} }, 30);
            });
          }
        } catch (e) { warn("自动触发", e); }
        return r;
      };
      if (window.HWHooks && HWHooks.chainOn) HWHooks.chainOn(window.HWScene, "enter", enter, "hwText");
      else { Object.keys(oldEnter).forEach(function (k) { enter[k] = oldEnter[k]; }); window.HWScene.enter = enter; }
      enter.__hwTextGuard = true;
    }
    if (typeof renderGuide === "function" && !renderGuide.__hwTextGuard) {
      var oldGuide = renderGuide;
      var guide = function () {
        oldGuide.apply(this, arguments);
        try {
          var box = document.getElementById("guideBox");
          if (!box || !triggers.manual.length) return;
          var html = "";
          triggers.manual.forEach(function (id) {
            var ev = window.HWStorylets.getEvent(id);
            if (!ev) return;
            html += '<button class="btn sm" style="margin:4px 6px 0 0" onclick="HWStorylets.openById(\'' + id + '\')">' +
              str(ev.title || "继续剧情") + "</button>";
          });
          box.insertAdjacentHTML("beforeend", html);
        } catch (e) { warn("剧情按钮", e); }
      };
      if (window.HWHooks && HWHooks.chain) HWHooks.chain("renderGuide", guide, "hwText");
      else { Object.keys(oldGuide).forEach(function (k) { guide[k] = oldGuide[k]; }); window.renderGuide = guide; }
      guide.__hwTextGuard = true;
    }
  }

  /* ===== 剧情卡：直接改事件对象（HWStorylets.allEvents 返回的是活引用） ===== */
  function applyEvents() {
    var api = window.HWStorylets;
    if (!api || typeof api.allEvents !== "function") return 0;
    var all = api.allEvents(), n = 0;
    var map = obj(story.events);
    var autoIds = [], spotIds = [], manualIds = [];
    Object.keys(map).forEach(function (id) {
      var e = null;
      for (var i = 0; i < all.length; i++) if (all[i] && all[i].id === id) { e = all[i]; break; }
      if (!e) return;
      var o = obj(map[id]);
      if (o.enabled === false) {
        e.place = "__disabled__";
        e.when = { dayMax: -1 };
        n++; return;
      }
      if (o.mode === "auto") autoIds.push(id);
      else if (o.mode === "spot") spotIds.push(id);
      else if (o.mode === "manual") manualIds.push(id);
      if (typeof o.title === "string" && o.title) e.title = o.title;
      if (typeof o.text === "string") e.text = o.text;
      if (typeof o.place === "string" && o.place) e.place = o.place;
      if (o.core === true) e.core = true;
      if (o.core === false) e.core = false;
      if (o.when && typeof o.when === "object") e.when = Object.assign({}, e.when || {}, o.when);
      if (Array.isArray(o.opts) && o.opts.length) {
        var next = [];
        o.opts.forEach(function (p, i) {
          var base = obj((e.opts || [])[i]), q = obj(p);
          var copy = Object.assign({}, base);
          ["label", "ok", "bad"].forEach(function (k) { if (typeof q[k] === "string") copy[k] = q[k]; });
          if (!copy.label) copy.label = "继续";
          next.push(copy);
        });
        e.opts = next;
      }
      n++;
    });
    /* 全新剧情卡：走事件注册入口，正文/选项/触发条件一次写好 */
    arr(story.newEvents).forEach(function (o) {
      if (!o || !o.id || !Array.isArray(o.opts) || o.opts.length < 2) return;
      if (all.some(function (x) { return x && x.id === o.id; })) return;
      var ev = { id: o.id, title: o.title || "一段新剧情", text: o.text || "",
        place: o.place || "hall", core: !!o.core, when: obj(o.when),
        opts: o.opts.map(function (c) { return { label: c.label || "继续", ok: c.ok || "",
          bad: c.bad || "", stat: c.stat || null, dc: +(c.dc || 0), fx: obj(c.fx), fail: obj(c.fail) }; }) };
      try { api.addEvents([ev]); all.push(ev); n++; } catch (e) { warn("新剧情卡", e); }
      if (o.mode === "auto") autoIds.push(o.id);
      else if (o.mode === "spot") spotIds.push(o.id);
      else if (o.mode === "manual") manualIds.push(o.id);
    });
    installTriggers(map, autoIds, spotIds, manualIds);
    /* 暂停的卡即使被手动 openById 也不弹出 */
    if (!api.openById.__hwTextGuard) {
      var old = api.openById;
      api.openById = function (id) {
        var o = obj(map[id]);
        if (o.enabled === false) { try { toast("这段剧情目前是暂停状态"); } catch (e) {} return false; }
        return old.apply(this, arguments);
      };
      api.openById.__hwTextGuard = true;
    }
    return n;
  }

  /* ===== NPC：把台词数组原地替换，HWRoster 的实时档案会自动读到 ===== */
  function applyNpcs() {
    var map = obj(story.npcs), n = 0;
    var saga = null;
    try { var a = window.__hwSocialSagaTestAPI; saga = a && Array.isArray(a.characters) ? a.characters : null; } catch (e) {}
    var campus = null;
    try { campus = window.HWCampusPeople && Array.isArray(HWCampusPeople.npcs) ? HWCampusPeople.npcs : null; } catch (e) {}
    var base = (typeof NPCS !== "undefined" && Array.isArray(NPCS)) ? NPCS : null;
    function records(id) {
      var out = [];
      [base, campus, saga].forEach(function (list) {
        if (!Array.isArray(list)) return;
        list.forEach(function (x) { if (x && (x.id === id || str(x.id).replace(/^(enc_|bond_|friend_)/, "") === id)) out.push(x); });
      });
      return out;
    }
    Object.keys(map).forEach(function (id) {
      var o = obj(map[id]), list = records(id);
      if (!list.length) return;
      list.forEach(function (r) {
        ["name", "role", "desc", "scene", "final"].forEach(function (k) { if (typeof o[k] === "string" && o[k]) setState(r, k, o[k]); });
        if (typeof o.x === "number") setState(r, "x", o.x);
        if (typeof o.y === "number") setState(r, "y", o.y);
        ["lines", "close"].forEach(function (k) {
          if (!Array.isArray(o[k])) return;
          var vals = o[k].map(str);
          if (Array.isArray(r[k])) Array.prototype.splice.apply(r[k], [0, r[k].length].concat(vals));
          else setState(r, k, vals);
        });
        if (o.moments && typeof o.moments === "object") {
          if (!r.moments || typeof r.moments !== "object") setState(r, "moments", {});
          Object.keys(o.moments).forEach(function (k) { r.moments[k] = str(o.moments[k]); });
        }
      });
      if (Array.isArray(o.schedule) && window.HWRoster && HWRoster.extend) {
        try { HWRoster.extend(id, { schedule: o.schedule }); } catch (e) {}
      }
      n++;
    });
    return n;
  }

  /* ===== 地点描述 ===== */
  function applyScenes() {
    if (typeof SCENES === "undefined") return 0;
    var map = obj(story.scenes), n = 0;
    Object.keys(map).forEach(function (id) {
      var sc = SCENES[id]; if (!sc) return;
      var o = obj(map[id]);
      if (typeof o.name === "string" && o.name) sc.name = o.name;
      if (typeof o.text === "string") sc.text = o.text;
      if (typeof o.hint === "string") sc.hint = o.hint;
      n++;
    });
    return n;
  }

  /* ===== 通用文本：任何书写的原句都能换成新句 ===== */
  function buildReplacements() {
    replacements = [];
    var map = obj(story.strings);
    Object.keys(map).forEach(function (k) {
      var o = map[k];
      if (typeof o === "string") o = { from: "", to: o };
      o = obj(o);
      var from = str(o.from), to = str(o.to);
      if (from && from !== to) replacements.push({ from: from, to: to });
      else if (k.indexOf("h") === 0 && from && to) replacements.push({ from: from, to: to });
    });
    replacements.sort(function (a, b) { return b.from.length - a.from.length; });
    return replacements.length;
  }
  function patchText(value) {
    if (typeof value !== "string" || !replacements.length) return value;
    var out = value;
    for (var i = 0; i < replacements.length; i++) out = out.split(replacements[i].from).join(replacements[i].to);
    return out;
  }
  function wrapGlobal(name, index) {
    var fn = window[name];
    if (typeof fn !== "function" || fn.__hwTextGuard) return;
    var wrapped = function () {
      var args = Array.prototype.slice.call(arguments);
      if (index < args.length) args[index] = patchText(args[index]);
      return fn.apply(this, args);
    };
    if (window.HWHooks && typeof HWHooks.chain === "function") HWHooks.chain(name, wrapped, "hwText");
    else { Object.keys(fn).forEach(function (k) { wrapped[k] = fn[k]; }); window[name] = wrapped; }
    wrapped.__hwTextGuard = true;
  }
  function watchDom() {
    if (observer || !replacements.length || typeof MutationObserver === "undefined") return;
    function walk(node) {
      if (!node || patching) return;
      if (node.nodeType === 3) {
        var v = patchText(node.nodeValue);
        if (v !== node.nodeValue) { patching = true; node.nodeValue = v; patching = false; }
        return;
      }
      if (node.nodeType !== 1) return;
      Array.prototype.slice.call(node.childNodes || []).forEach(walk);
    }
    observer = new MutationObserver(function (list) {
      if (patching) return;
      list.forEach(function (m) {
        if (m.type === "characterData") walk(m.target);
        else Array.prototype.slice.call(m.addedNodes || []).forEach(walk);
      });
    });
    try { observer.observe(document.body, { childList: true, characterData: true, subtree: true }); } catch (e) { observer = null; }
  }
  function installWrappers() {
    ["showModal", "toast", "playCut", "addJournal"].forEach(function (n) { wrapGlobal(n, n === "showModal" ? 1 : 0); });
    try {
      if (window.HWPages && typeof HWPages.show === "function" && !HWPages.show.__hwTextGuard) {
        var old = HWPages.show, wrapped = function (title, html, foot) {
          return old.call(this, patchText(title), patchText(html), patchText(foot));
        };
        wrapped.__hwTextGuard = true;
        Object.keys(old).forEach(function (k) { if (!(k in wrapped)) wrapped[k] = old[k]; });
        HWPages.show = wrapped;
      }
    } catch (e) { warn("HWPages", e); }
    watchDom();
  }

  function apply(o) {
    installed = true;
    var src = o && typeof o === "object" ? obj(o.story) : {};
    story = { events: obj(src.events), npcs: obj(src.npcs), scenes: obj(src.scenes),
      strings: obj(src.strings), newEvents: arr(src.newEvents) };
    var r = { events: applyEvents(), npcs: applyNpcs(), scenes: applyScenes(), strings: buildReplacements() };
    installWrappers();
    try { if (window.renderHUD) renderHUD(); } catch (e) {}
    return r;
  }
  function ready() { installed = true; installWrappers(); }
  function hashOf(s) { return hash(s); }

  window.HWText = {
    __installed: true, apply: apply, ready: ready, hash: hashOf,
    patch: patchText, data: function () { return story; },
    test: function () { return installed && typeof apply === "function"; }
  };
})();
