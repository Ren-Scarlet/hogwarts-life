/* player-sprite.js —— 玩家像素小人地图演出
 * 四个学院各一张透明 PNG（同角色、不同围巾配色），放在 assets/ui/。
 * 这里只替换玩家在地图上的绘制；NPC、碰撞、移动速度、存档、捏脸与时装系统都不动。
 * 整数倍最近邻缩放，不模糊、不裁切，再用单张图做出走路/待机的动态感。
 */
(function () {
  "use strict";
  if (window.HWPlayerSprite && window.HWPlayerSprite.__installed) return;

  /* divisor 都取整数：1254/19=66，1024/16=64，绘制尺寸接近而不模糊 */
  var HOUSE_SRC = {
    gryffindor: { src: "assets/ui/player_pixel.png", source: 1254, divisor: 19 },
    slytherin:  { src: "assets/ui/player_slytherin.png", source: 1024, divisor: 16 },
    ravenclaw:  { src: "assets/ui/player_ravenclaw.png", source: 1024, divisor: 16 },
    hufflepuff: { src: "assets/ui/player_hufflepuff.png", source: 1024, divisor: 16 }
  };
  var SRC = HOUSE_SRC.gryffindor.src;
  var SOURCE = 1254;
  var DIVISOR = 19;
  var cache = {};
  function getImg(house) {
    var cfg = HOUSE_SRC[house] || HOUSE_SRC.gryffindor;
    if (!cache[cfg.src]) {
      var im = null;
      try { im = new Image(); im.src = cfg.src; } catch (e) { im = null; }
      cache[cfg.src] = im;
    }
    return cache[cfg.src];
  }
  var img = getImg("gryffindor");

  var st = { enabled: true, divisor: DIVISOR, facing: 1, lastX: null, house: null, cfg: HOUSE_SRC.gryffindor, lastDrawT: null, lastDrawCtx: null };
  function charScale() { return (typeof window.HW_CHAR_SCALE === "number" && window.HW_CHAR_SCALE > 0) ? window.HW_CHAR_SCALE : 1; }
  function spriteSize() { return st.cfg.source / st.cfg.divisor * charScale(); }

  function fallback(c, S, t) {
    if (typeof drawChar !== "function") return;
    drawChar(S.px, S.py, "#101319", t, !!S.moving, S.name, false, {
      hair: (S.appearance || {}).hair || "short",
      hairColor: (S.appearance || {}).hairColor || "#3a2a1c",
      skin: (S.appearance || {}).skin || "#e9c8a0",
      gender: S.gender || "其他/不透露",
      uniform: !!(S.robe && (S.chapter || 0) >= 2),
      tie: (typeof HOUSES !== "undefined" && (HOUSES[S.house] || {}).color) || "#6b5a3a"
    });
  }

  function draw(c, S, t) {
    if (!c || !S) return;
    /* 同一帧只画一次：场景自身和主循环都会尝试绘制（列车场景有保险调用），
       用时间戳去重，避免重影或地面投影叠加。 */
    if (st.lastDrawT === t && st.lastDrawCtx === c) return true;
    st.lastDrawT = t; st.lastDrawCtx = c;
    /* 按当前学院选图；每帧读一次，分院后立刻切换，不影响 NPC 与存档 */
    var house = S.house || "gryffindor";
    if (!HOUSE_SRC[house]) house = "gryffindor";
    if (st.house !== house) {
      st.house = house;
      st.cfg = HOUSE_SRC[house];
      img = getImg(house);
      SRC = st.cfg.src;
      SOURCE = st.cfg.source;
    }
    if (!st.enabled || !img || !img.complete || !img.naturalWidth) { fallback(c, S, t); return; }

    var x = S.px, y = S.py;
    /* 防御：切到列车等场景时，如果存档/路线把坐标写成 NaN 或跑到地图外，
       小人会因为 drawImage 坐标非法而整个消失。这里回退到当前场景的安全出生点。 */
    var sc = (typeof SCENES !== "undefined" && S.scene) ? SCENES[S.scene] : null;
    var sp = sc && sc.spawn;
    var b = sc && sc.bounds;
    var outside = !!(b && (x < b.x0 || x > b.x1 || y < b.y0 || y > b.y1));
    if (!isFinite(x) || !isFinite(y) || outside) {
      if (sp && isFinite(sp.x) && isFinite(sp.y)) { x = sp.x; y = sp.y; S.px = x; S.py = y; }
      else { fallback(c, S, t); return; }
    }
    /* 由位移判断朝向；切场景时距离突变，直接重置，不会瞬间翻面 */
    if (st.lastX === null || Math.abs(x - st.lastX) > 60) st.lastX = x;
    else if (x > st.lastX + 0.08) st.facing = 1;
    else if (x < st.lastX - 0.08) st.facing = -1;
    st.lastX = x;

    var moving = !!S.moving;
    var phase = t * 11;
    var bob = moving ? Math.abs(Math.sin(phase)) * 2 : Math.sin(t * 1.6) * 0.7;
    var squash = moving ? 1 + Math.sin(phase * 2) * 0.018 : 1 + Math.sin(t * 1.6) * 0.008;
    var lean = moving ? Math.sin(phase) * 0.035 : 0;
    var sz = spriteSize();
    var foot = 14;
    var sx = Math.round(x), sy = Math.round(y + foot);

    c.save();
    c.imageSmoothingEnabled = false;

    /* 地面投影：不随翻转与倾斜，让人物始终“踩在地上”；半径随人物一起缩 */
    var sc = charScale();
    c.fillStyle = "rgba(0,0,0,.22)";
    c.beginPath(); c.ellipse(sx, sy + 2, 13 * sc, 4.4 * sc, 0, 0, 7); c.fill();
    c.fillStyle = "rgba(0,0,0,.16)";
    c.beginPath(); c.ellipse(sx, sy + 1.4, 9 * sc, 2.6 * sc, 0, 0, 7); c.fill();

    /* 行走残影：整数像素偏移，仍是同一张原图，不生成新帧 */
    if (moving) {
      c.globalAlpha = 0.10;
      c.drawImage(img, sx - sz / 2 - st.facing * 4, sy - sz + Math.round(bob), sz, sz);
      c.globalAlpha = 0.06;
      c.drawImage(img, sx - sz / 2 - st.facing * 8, sy - sz + Math.round(bob), sz, sz);
      c.globalAlpha = 1;
    }

    /* 主体：原图整体做呼吸/踏步的轻微形变，内部像素不被重绘 */
    c.translate(sx, Math.round(sy + bob));
    c.rotate(lean * st.facing);
    c.scale(st.facing / squash, squash);
    c.drawImage(img, -sz / 2, -sz, sz, sz);
    c.restore();

    /* 脚步尘点：只在移动时按相位出现，全部落在整数像素上 */
    if (moving) {
      c.save();
      c.fillStyle = "#e8d8ae";
      for (var i = 0; i < 3; i++) {
        var off = (phase * 7 + i * 6) % 18;
        c.globalAlpha = 0.32 * (1 - off / 18);
        c.fillRect(
          Math.round(sx - st.facing * (7 + i * 3) - st.facing * off * 0.25),
          Math.round(sy + 7 - off * 0.12), 2, 2
        );
      }
      c.restore();
    }

    /* 玩家名牌沿用原来的羊皮纸小标 */
    if (S.name) {
      c.save();
      c.font = "12px Georgia,serif";
      var label = String(S.name), w = c.measureText(label).width;
      var top = sy - sz - 16;
      if (typeof rr === "function" && typeof txt === "function") {
        rr(sx - w / 2 - 6, top, w + 12, 16, 8, "rgba(10,10,16,.78)");
        txt(label, sx, top + 8, 12, "#f2e4c4");
      }
      c.restore();
    }
  }

  window.HWPlayerSprite = {
    __installed: true,
    src: SRC,
    draw: draw,
    size: spriteSize,
    setEnabled: function (v) { st.enabled = !!v; return st.enabled; },
    toggle: function () { return this.setEnabled(!st.enabled); },
    setDivisor: function (n) {
      if (n > 0 && SOURCE % n === 0 && SOURCE / n >= 32) st.divisor = n;
      return spriteSize();
    },
    houseSrc: function (house) { return (HOUSE_SRC[house] || HOUSE_SRC.gryffindor).src; },
    test: function () {
      var all = Object.keys(HOUSE_SRC);
      var ok = all.every(function (h) {
        var q = HOUSE_SRC[h];
        return q.source % q.divisor === 0 && q.source / q.divisor >= 32;
      });
      return !!(ok && all.length === 4 && typeof draw === "function" && !!window.HWPlayerSprite);
    }
  };
})();
