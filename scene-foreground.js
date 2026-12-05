/* Hogwarts Life · 手绘地图前景遮挡层
 * 车站底部的铁栏杆必须画在玩家之后：玩家从栏杆后面走过时，栏杆要盖住下半身，
 * 否则视觉上像是从栏杆上面穿过去。只在 scene-art.js 声明了 foreground 的场景生效。
 */
(function () {
  "use strict";
  if (window.__sceneFrontLoaded) return;
  window.__sceneFrontLoaded = true;

  var cache = {};

  function image(src) {
    if (Object.prototype.hasOwnProperty.call(cache, src)) return cache[src];
    var im = null;
    try { im = new Image(); im.src = src; } catch (e) { im = null; }
    cache[src] = im;
    return im;
  }

  /* 画布矩形 → 原图采样区，和 scene-art.js 的 cover 铺法保持一致 */
  function coverRect(im, r) {
    var iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    var LW = (typeof W !== "undefined" ? W : 960), LH = (typeof H !== "undefined" ? H : 600);
    var k = Math.max(LW / iw, LH / ih);
    var sw = Math.min(iw, LW / k), sh = Math.min(ih, LH / k);
    var sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    return [sx + r.x / k, sy + r.y / k, r.w / k, r.h / k];
  }

  function drawFront(g) {
    if (!g || typeof S === "undefined" || !S || !window.HWSceneArt) return;
    var cfg = window.HWSceneArt.foreground(S.scene);
    if (!cfg || !Array.isArray(cfg.rects) || !cfg.rects.length) return;
    var im = image(cfg.src);
    if (!im || !im.complete || !(im.naturalWidth || im.width)) return;
    cfg.rects.forEach(function (r) {
      if (!r) return;
      if (!r.diag && (!(r.w > 0) || !(r.h > 0))) return;
      try {
        if (r.diag) {
          /* 工作台折线遮挡：把底图同一段盖回玩家身上，栏杆/横梁就不会被穿过 */
          var dx = r.x2 - r.x1, dy = r.y2 - r.y1, len = Math.hypot(dx, dy), th = +r.t || 12;
          if (len < 2) return;
          var from = coverRect(im, { x: Math.min(r.x1, r.x2), y: Math.min(r.y1, r.y2),
            w: Math.max(Math.abs(dx), th), h: Math.max(Math.abs(dy), th) });
          g.save();
          g.translate((r.x1 + r.x2) / 2, (r.y1 + r.y2) / 2);
          g.rotate(Math.atan2(dy, dx));
          g.beginPath(); g.rect(-len / 2, -th / 2, len, th); g.clip();
          g.drawImage(im, from[0], from[1], from[2], from[3], -len / 2, -th / 2, len, th);
          g.restore();
        } else {
          var fromRect = coverRect(im, r);
          g.drawImage(im, fromRect[0], fromRect[1], fromRect[2], fromRect[3], r.x, r.y, r.w, r.h);
        }
      } catch (e) { try { HWSoft.warn("scene-foreground", e); } catch (_) {} }
    });
  }

  function install() {
    var atm = window.HWAtmosphere;
    if (!atm || typeof atm.compose !== "function" || atm.compose.__sceneFront) return;
    var old = atm.compose;
    var fn = function () {
      var r = old.apply(this, arguments);
      drawFront(arguments[0]);
      return r;
    };
    if (window.HWHooks && typeof window.HWHooks.chainOn === "function") {
      window.HWHooks.chainOn(atm, "compose", fn, "sceneFront");
    } else {
      fn.__sceneFront = true;
      atm.compose = fn;
    }
  }

  window.HWSceneFront = {
    install: install,
    test: function () {
      return !!(window.HWAtmosphere && window.HWAtmosphere.compose &&
        window.HWAtmosphere.compose.__sceneFront && window.HWSceneArt &&
        !!window.HWSceneArt.foreground("platform"));
    }
  };

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", install);
  else install();
})();
