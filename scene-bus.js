/* Hogwarts Life · scene-bus.js
   场景切换的唯一入口。其它模块只注册守卫（能不能进）和订阅者（进来之后做什么），
   不再各自包装 changeScene。新增功能时先看这里有没有对应事件，别再加一层包装。 */
"use strict";
(function () {
  var guards = [], entered = [], rejected = [], entering = false;

  function fire(list, ctx, extra) {
    list.slice().forEach(function (fn) {
      try { fn(ctx, extra); } catch (e) { HWSoft.warn("scene-bus subscriber", e); }
    });
  }

  function enter(id, opts) {
    if (entering) {
      HWSoft.warn("scene-bus", "重入的场景切换已忽略：" + id);
      return { ok: false, reason: "场景切换进行中" };
    }
    var sc = (typeof SCENES !== "undefined") ? SCENES[id] : null;
    if (!sc) return { ok: false, reason: "未知地点" };
    var s = (typeof S !== "undefined") ? S : null;
    if (!s) return { ok: false, reason: "尚未入学" };
    var ctx = { id: id, silent: !!(opts && opts.silent), pos: opts && opts.pos, from: s.scene, scene: sc };

    for (var i = 0; i < guards.length; i++) {
      var res;
      try { res = guards[i].call(null, id, ctx, s); }
      catch (e) { HWSoft.warn("scene-bus guard", e); continue; }
      if (res === false || (res && res.ok === false)) {
        var reason = (res && res.reason) || "此时不能前往";
        fire(rejected, ctx, reason);
        return { ok: false, reason: reason };
      }
    }

    entering = true;
    try {
      if (typeof syncDormGender === "function") syncDormGender();
      S.scene = id;
      try {
        var wx = window.HWWorldExpansion;
        if (wx && typeof wx.noteVisit === "function") wx.noteVisit(id);
      } catch (e) { HWSoft.warn("scene-bus visit", e); }
      var sp = sc.spawn || { x: 480, y: 300 };
      S.px = Array.isArray(ctx.pos) && isFinite(ctx.pos[0]) ? ctx.pos[0] : sp.x;
      S.py = Array.isArray(ctx.pos) && isFinite(ctx.pos[1]) ? ctx.pos[1] : sp.y;
      target = null; pending = null;
      if (typeof renderHUD === "function") renderHUD();
      if (!ctx.silent && typeof toast === "function") toast("到达 · " + sc.name);
      if (typeof saveGame === "function") saveGame();
      fire(entered, ctx);
      return { ok: true, reason: "" };
    } finally {
      entering = false;
    }
  }

  window.HWScene = {
    enter: enter,
    guard: function (fn) { if (typeof fn === "function") guards.push(fn); return fn; },
    on: function (event, fn) {
      var list = event === "entered" ? entered : event === "rejected" ? rejected : null;
      if (list && typeof fn === "function") list.push(fn);
      return fn;
    },
    stats: function () { return { guards: guards.length, entered: entered.length, rejected: rejected.length }; }
  };
})();
