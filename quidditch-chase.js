/* quidditch-chase.js —— 金色飞贼追逐战
 * 替换正式版魁地奇「三选一」玩法为实时抓飞贼，但保留：
 *  - startQuidditch(action) 入口与球场训练点
 *  - 每日一次、completeAction 结算、收藏卡发放
 *  - 自检锁定的入口文案「开始魁地奇训练」
 * 用捕获阶段拦截方向键，避免游戏时地图角色在背景移动。
 */
(function () {
  "use strict";
  if (window.HWQuidditchChase && window.HWQuidditchChase.__installed) return;

  var TARGET = 6, LIMIT = 60;
  var W = 1000, H = 640;
  var G = null, keys = {}, raf = 0, last = 0;
  var cv = null, ctx = null;
  var floaters = [], particles = [], banner = null;
  /* 追逐战背景改用工作台那张魁地奇球场全景手绘图；加载不出来时仍退回原矢量球场 */
  var fieldImg = null, fieldFailed = false;

  function q(id) { return document.getElementById(id); }
  /* 和地图/工作台共用 WebP 映射；新图还没生成 WebP 时原样按 PNG 加载。 */
  function loadField() {
    if (fieldImg || fieldFailed) return;
    var src = "assets/maps/魁地奇球场全景.png";
    try { if (window.HW_MAP_SRC) src = window.HW_MAP_SRC(src); } catch (_) {}
    try {
      fieldImg = new Image();
      fieldImg.addEventListener("error", function () { fieldFailed = true; fieldImg = null; });
      fieldImg.src = src;
    } catch (e) { fieldFailed = true; fieldImg = null; }
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); }
  function theme() {
    var h = (typeof S !== "undefined" && S.house) || "gryffindor";
    var hs = (typeof HOUSES !== "undefined" && (HOUSES[h] || HOUSES.gryffindor)) || { color: "#c8443c", gold: "#e8b95a" };
    return { main: hs.color, sub: hs.gold, dark: "#17131b" };
  }

  /* 样式只作用于本小游戏，前缀 qc- 避免与既有样式冲突 */
  (function () {
    var s = document.createElement("style");
    s.id = "quidditch-chase-style";
    s.textContent =
      ".qc-stage{position:relative;width:100%;aspect-ratio:1000/640;overflow:hidden;border:1px solid #46596a;border-radius:6px;background:#0b1620}" +
      ".qc-stage canvas{display:block;width:100%;height:100%}" +
      ".qc-tip{font-size:11.5px;color:var(--ink2);margin-top:8px;line-height:1.6}" +
      ".qc-talk{min-height:38px;margin-top:8px;padding:8px 12px;border-left:3px solid #8a6520;border-radius:4px;background:rgba(184,137,43,.14);color:var(--ink);font-size:12.5px;line-height:1.65}" +
      ".qc-talk:empty{display:none}" +
      ".qc-cast{margin:10px 0;padding:10px 12px;border-left:3px solid #8a6520;background:rgba(255,255,255,.42);text-align:left;font-size:12px;line-height:1.75;color:var(--ink)}" +
      ".qc-cast p{margin:0 0 6px}.qc-cast p:last-child{margin:0}";
    document.head.appendChild(s);
  })();

  /* 收藏卡发放规则与课程解锁一致：
     扫帚/球具图鉴要飞行课合格；咒语卡要上过魔咒学，没学会前只进图鉴、绝不写成「获得咒语卡」。 */
  function flagOn(key) { return !!(typeof S !== "undefined" && S && S.flags && S.flags[key]); }
  function collectByName(name, earned) {
    var lib = window.HWCardLibrary, c = lib && lib.byName[name];
    if (!c) return false;
    if (c.kind === "spell" && !flagOn("year1BasicSpellsUnlocked")) return false;
    if (!window.collectHogwartsCard || !window.collectHogwartsCard(c.id, "魁地奇训练挑战")) return false;
    if (earned && earned.indexOf(name) < 0) earned.push(name);
    return true;
  }
  function rewardLine(earned) {
    if (!earned || !earned.length) return "";
    var lib = window.HWCardLibrary;
    return earned.map(function (n) { return lib && lib.rewardText ? lib.rewardText(n) : n; }).join("、");
  }

  function newGame(action) {
    var match = !!(action && action.id === "we_quidditch");
    G = {
      state: "play", action: action || null, match: match,
      opponentScore: 150 + Math.floor(Math.random() * 120),
      time: LIMIT, score: 0, catches: 0, combo: 0, bestCombo: 0, broom: 1, won: false,
      player: { x: 380, y: 320, vx: 0, vy: 0, r: 16, ang: 0, stun: 0, trail: [] },
      snitch: { x: 760, y: 180, vx: 0, vy: 0, r: 11, tx: 760, ty: 180, retarget: 0, wing: 0, grace: .6 },
      bludgers: [
        { x: 300, y: 140, vx: 2.6, vy: 1.9, r: 16 },
        { x: 660, y: 470, vx: -2.2, vy: -2.4, r: 16 }
      ],
      shake: 0, flash: 0, speedLines: [],
      talk: { fired: {}, last: 0, hits: 0, hitAt: 0, troubles: 0 }
    };
    floaters = []; particles = []; banner = null; keys = {};
  }

  function bannerMsg(text) { banner = { text: text, t: 2.2 }; }
  function talkHtml(text) {
    return String(text || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }
  function showTalk(text) {
    if (!G || !text) return;
    var el = q("qcTalk");
    if (el) el.innerHTML = talkHtml(text);
    G.talk.last = G.time;
  }
  /* 场上解说：开局、被游走球撞后、最后冲刺、领先/落后各按状态播报一次 */
  function maybeTalk() {
    if (!G || G.state !== "play") return;
    var t = G.talk, fd = window.HWFlightDialogue;
    if (!fd || G.time - t.last < 4) return;
    if (!t.fired.open && G.time > LIMIT * .86) {
      t.fired.open = 1; showTalk(fd.commentary("open")); return;
    }
    if (t.hitAt && t.troubles < 2 && G.time <= t.hitAt - 2) {
      t.troubles++; t.hitAt = 0; showTalk(fd.commentary("trouble")); return;
    }
    if (!t.fired.sprint && G.time < LIMIT * .2) {
      t.fired.sprint = 1; showTalk(fd.commentary("sprint")); return;
    }
    if (!t.fired.lead && G.catches >= 2 && G.combo >= 3 && G.time < LIMIT * .72) {
      t.fired.lead = 1; showTalk(fd.callout("lead")); return;
    }
    if (!t.fired.behind && t.hits >= 1 && G.time < LIMIT * .62) {
      t.fired.behind = 1; showTalk(fd.callout("behind"));
    }
  }
  function floater(x, y, text, color, size) {
    floaters.push({ x: x, y: y, text: text, color: color || "#ffe9a8", size: size || 20, t: 1.1, vy: -34 });
  }
  function burst(x, y, n, color, spd) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, s = rnd(.4, 1) * (spd || 4.2);
      particles.push({ x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(.35, .9), max: .9, r: rnd(1.5, 3.8), color: color });
    }
  }

  function respawnSnitch() {
    var s = G.snitch, p = G.player;
    for (var i = 0; i < 12; i++) {
      s.x = rnd(90, W - 90); s.y = rnd(80, H - 80);
      if (dist(s.x, s.y, p.x, p.y) > 300) break;
    }
    s.vx = 0; s.vy = 0; s.retarget = 0; s.grace = .45; s.tx = s.x; s.ty = s.y;
  }

  function catchSnitch() {
    var s = G.snitch, p = G.player;
    G.catches++; G.combo++;
    if (G.combo > G.bestCombo) G.bestCombo = G.combo;
    var gain = 100 * G.combo * G.broom;
    G.score += gain;
    floater(s.x, s.y - 26, "抓住！ +" + gain, "#ffe9a8", 26);
    burst(s.x, s.y, 46, "#ffd76a", 5.2);
    burst(s.x, s.y, 18, "#fff6d8", 3.2);
    G.shake = 13; G.flash = .42;
    if (G.catches % 2 === 0 && G.broom < 5) {
      G.broom++;
      bannerMsg("扫帚升级 Lv." + G.broom + "　移速↑　抓捕范围↑　得分↑");
      burst(p.x, p.y, 30, "#bfe8ff", 4.6);
    }
    if (G.catches >= TARGET) { finish(true); return; }
    respawnSnitch();
  }

  function finish(win) {
    if (!G || G.state !== "play") return;
    G.state = "over"; G.won = !!win;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    render();
    if (!win) G.time = Math.max(0, G.time);
    var rank = "C";
    if (win) rank = G.bestCombo >= 6 ? "S" : G.bestCombo >= 4 ? "A" : "B";
    else rank = G.catches >= 4 ? "B" : G.catches >= 2 ? "C" : "D";
    var foot = q("qcFoot");
    if (foot) {
      foot.innerHTML =
        '<div class="q-result" style="padding:8px 0 4px">' +
        '<div style="font-size:30px;color:#b8892b">✦</div>' +
        '<h2>' + (win ? "抓捕成功！" : "时间到了") + '</h2>' +
        '<div class="q-final" style="font-size:34px">' + G.catches + '<small> / ' + TARGET + ' 次</small></div>' +
        '<h3>' + rank + ' · 得分 ' + G.score + ' · 最高连击 ' + G.bestCombo + '</h3>' +
        '<p class="small">' + (win ? "你连抓六次金色飞贼，看台上响起你所在学院的欢呼。" : "飞贼就在前面，再快一点。") + '</p>' +
        (window.HWFlightDialogue ? '<div class="qc-cast">' + window.HWFlightDialogue.result(rank).map(function (line) {
          return '<p>' + talkHtml(line) + '</p>';
        }).join("") + '</div>' : '') +
        '<button class="ov-btn" onclick="qcFinish()">领取训练结果 →</button></div>';
    }
  }

  function settle() {
    if (!G || G.state !== "over") return;
    var g = G, a = g.action, match = g.match, won = g.won;
    var first = dailyOnce(match ? "quidditch-match-reward" : "quidditch-reward");
    var fx = [], text = "", earned = [];
    /* 飞行课没合格就只是自己在练，霍琦夫人不会登记成绩、也不会提前发扫帚与咒语 */
    var flightOk = flagOn("year1FlightLessonDone"), spellOk = flagOn("year1BasicSpellsUnlocked");
    var note = function () {
      var s = "";
      if (!flightOk) s = "飞行课合格后，才能登记成绩并领取扫帚、球具图鉴。";
      else if (!spellOk) s = "韦斯莱烟花只收进图鉴，魔咒课上学会咒语后才能施放。";
      return s;
    };
    var gained = function () {
      var v = rewardLine(earned);
      return v ? "获得" + v + "。" : "";
    };
    if (match) {
      if (first && won) {
        fx = [["学院分", "+40"], ["勇气", "+10"], ["体力", "-12"]];
        if (flightOk) {
          collectByName("飞天扫帚·火弩箭", earned); collectByName("游走球", earned);
          if (spellOk) collectByName("韦斯莱烟花", earned);
        }
        text = "你代表学院上场，连抓六次金色飞贼赢下学院杯！" + gained() + note();
      } else if (first) {
        fx = [["学院分", "+12"], ["勇气", "+4"], ["体力", "-10"]];
        if (flightOk) collectByName("游走球", earned);
        text = "你完成了学院杯并抓到飞贼，队友在场边为你欢呼。" + gained() + note();
      } else text = "你再次参加了学院杯，今天的奖励已经领取过了。";
    } else if (first && g.catches >= 5) {
      fx = [["学院分", "+18"], ["勇气", "+6"], ["体力", "-10"]];
      if (flightOk) {
        collectByName("飞天扫帚·火弩箭", earned); collectByName("游走球", earned);
        if (spellOk) collectByName("韦斯莱烟花", earned);
      }
      text = "你以出色成绩完成金色飞贼追逐战，霍琦夫人记下了这次成绩。" + gained() + note();
    } else if (first && g.catches >= 3) {
      fx = [["学院分", "+10"], ["勇气", "+4"], ["体力", "-8"]];
      if (flightOk) {
        collectByName("飞天扫帚", earned);
        if (spellOk) collectByName("万弹齐发", earned);
      }
      text = "你完成了金色飞贼追逐训练，队友认可了你的进步。" + gained() + note();
    } else if (first) {
      fx = [["学院分", "+4"], ["勇气", "+2"], ["体力", "-6"]];
      text = "你完成了基础飞行训练，队友认可了你的努力。" + note();
    } else text = "你再次完成了训练，今天的学院奖励已经领取过了。";
    q("miniWrap").classList.remove("on");
    G = null; keys = {};
    if (a) completeAction(a, { text: text, fx: fx, silent: true });
    else { saveGame(); renderHUD(); showModal("魁地奇训练", '<p class="lead">' + text + '</p>' + fxHtml(fx)); }
  }

  function quit() {
    if (!G) return;
    var a = G.action;
    if (raf) { cancelAnimationFrame(raf); raf = 0; }
    q("miniWrap").classList.remove("on");
    G = null; keys = {};
    if (a) completeAction(a, { text: "你提前结束了训练，今天没有获得比赛奖励。", fx: [["体力", "-2"]], silent: true });
  }

  function start(action) {
    if (G) return;
    /* 只有真的打开小游戏才拉背景图：启动阶段不抢带宽和解码，主游戏保持秒开 */
    loadField();
    var match = !!(action && action.id === "we_quidditch");
    if (match && !flagOn("year1FlightLessonDone")) {
      showModal("先上飞行课", "<p class='lead'>霍琦夫人还没登记你的飞行课成绩。一年级不能没通过飞行课就代表学院上场——先去上飞行课，合格后再来报名学院杯。</p>");
      return;
    }
    if (!action && !dailyOnce("quidditch-practice")) {
      showModal("今日训练已完成", "<p class='lead'>你今天已经完成过一次魁地奇训练。队友正在整理球具，明天再来吧。</p>");
      return;
    }
    newGame(action);
    q("potCard").innerHTML =
      '<div class="ov-head"><h2>⚡ ' + (match ? "魁地奇 · 金色飞贼学院杯" : "魁地奇 · 飞行训练") + '</h2>' +
      '<span class="sub">连抓 ' + TARGET + ' 次金色飞贼 · ' + LIMIT + ' 秒</span></div>' +
      '<div class="qc-stage"><canvas id="qcCv" width="' + W + '" height="' + H + '"></canvas></div>' +
      '<div class="qc-tip">WASD / 方向键骑扫帚飞行 · 靠近金色飞贼自动抓捕 · 黑色游走球会撞飞你 · 每 2 次抓捕升级扫帚</div>' +
      '<div class="qc-talk" id="qcTalk"></div>' +
      '<div class="q-bottom" id="qcFoot"><button class="ov-btn ghost" onclick="qcQuit()">暂时离开</button></div>';
    cv = q("qcCv"); ctx = cv.getContext("2d");
    if (window.HWFlightDialogue) showTalk(window.HWFlightDialogue.preflight());
    q("miniWrap").classList.add("on");
    last = 0; raf = requestAnimationFrame(loop);
  }

  function update(dt) {
    if (!G || G.state !== "play") return;
    var f = clamp(dt * 60, 0, 2.2);
    var p = G.player, s = G.snitch;
    G.time -= dt;
    if (G.time <= 0) { G.time = 0; finish(false); return; }
    G.shake = Math.max(0, G.shake - dt * 26);
    G.flash = Math.max(0, G.flash - dt * 1.6);
    if (banner) { banner.t -= dt; if (banner.t <= 0) banner = null; }

    p.stun = Math.max(0, p.stun - dt);
    var ax = 0, ay = 0;
    if (keys.left) ax -= 1; if (keys.right) ax += 1;
    if (keys.up) ay -= 1; if (keys.down) ay += 1;
    if (p.stun <= 0 && (ax || ay)) {
      var n = Math.hypot(ax, ay); ax /= n; ay /= n;
      var acc = .52 * (1 + .13 * (G.broom - 1));
      p.vx += ax * acc * f; p.vy += ay * acc * f;
    }
    var damp = p.stun > 0 ? .90 : .945;
    p.vx *= Math.pow(damp, f); p.vy *= Math.pow(damp, f);
    var maxSpd = 6.4 + 1.05 * (G.broom - 1);
    var sp = Math.hypot(p.vx, p.vy);
    if (sp > maxSpd) { p.vx = p.vx / sp * maxSpd; p.vy = p.vy / sp * maxSpd; }
    p.x += p.vx * f; p.y += p.vy * f;
    if (p.x < 46) { p.x = 46; p.vx = Math.abs(p.vx) * .35; }
    if (p.x > W - 46) { p.x = W - 46; p.vx = -Math.abs(p.vx) * .35; }
    if (p.y < 64) { p.y = 64; p.vy = Math.abs(p.vy) * .35; }
    if (p.y > H - 44) { p.y = H - 44; p.vy = -Math.abs(p.vy) * .35; }
    if (sp > 1.2) p.ang = Math.atan2(p.vy, p.vx);
    p.trail.unshift({ x: p.x, y: p.y, ang: p.ang });
    if (p.trail.length > 11) p.trail.pop();

    if (sp > maxSpd * .55) {
      for (var i = 0; i < 2; i++) {
        var bx = p.x - Math.cos(p.ang) * rnd(20, 60) + rnd(-26, 26);
        var by = p.y - Math.sin(p.ang) * rnd(20, 60) + rnd(-26, 26);
        G.speedLines.push({ x: bx, y: by, a: p.ang + Math.PI + rnd(-.4, .4), len: rnd(16, 46), t: .34 });
      }
    }
    G.speedLines = G.speedLines.filter(function (l) { l.t -= dt; return l.t > 0; });

    s.grace = Math.max(0, s.grace - dt);
    s.wing += dt * 17;
    s.retarget -= dt;
    if (s.retarget <= 0 || dist(s.x, s.y, s.tx, s.ty) < 46) {
      s.tx = rnd(80, W - 80); s.ty = rnd(90, H - 78); s.retarget = rnd(.65, 1.4);
    }
    var dx = s.tx - s.x, dy = s.ty - s.y, dd = Math.hypot(dx, dy) || 1;
    var base = 3.6 + G.catches * .32;
    var dp = dist(s.x, s.y, p.x, p.y);
    if (dp < 175) {
      var ex = s.x - p.x, ey = s.y - p.y, ed = Math.hypot(ex, ey) || 1;
      dx = dx * .3 + ex / ed * 220; dy = dy * .3 + ey / ed * 220;
      base *= 1.38;
    }
    var nd = Math.hypot(dx, dy) || 1;
    s.vx += (dx / nd * base - s.vx) * .085 * f;
    s.vy += (dy / nd * base - s.vy) * .085 * f;
    s.x += s.vx * f; s.y += s.vy * f;
    if (s.x < 56) { s.x = 56; s.vx = Math.abs(s.vx); }
    if (s.x > W - 56) { s.x = W - 56; s.vx = -Math.abs(s.vx); }
    if (s.y < 78) { s.y = 78; s.vy = Math.abs(s.vy); }
    if (s.y > H - 54) { s.y = H - 54; s.vy = -Math.abs(s.vy); }

    var range = p.r + s.r + 16 + 4 * (G.broom - 1);
    if (s.grace <= 0 && dist(p.x, p.y, s.x, s.y) < range) catchSnitch();

    G.bludgers.forEach(function (b) {
      b.x += b.vx * f; b.y += b.vy * f;
      if (b.x < 50 || b.x > W - 50) b.vx *= -1;
      if (b.y < 70 || b.y > H - 50) b.vy *= -1;
      b.x = clamp(b.x, 50, W - 50); b.y = clamp(b.y, 70, H - 50);
      if (p.stun <= 0 && dist(p.x, p.y, b.x, b.y) < p.r + b.r) {
        p.stun = .65 * (window.HWBondPerks ? window.HWBondPerks.flightFactor() : 1); p.vx = -b.vx * 1.2; p.vy = -b.vy * 1.2;
        G.talk.hits++; G.talk.hitAt = G.time;
        floater(p.x, p.y - 28, "被撞飞！", "#ff9c8c", 20);
        burst(p.x, p.y, 16, "#c98a5a", 3.4);
        G.shake = 8;
      }
    });

    particles.forEach(function (q) { q.x += q.vx * f; q.y += q.vy * f; q.vx *= .96; q.vy *= .96; q.life -= dt; });
    particles = particles.filter(function (q) { return q.life > 0; });
    floaters.forEach(function (t) { t.y += t.vy * dt; t.t -= dt; });
    floaters = floaters.filter(function (t) { return t.t > 0; });
    maybeTalk();
  }

  function drawField() {
    var img = fieldImg;
    if (img && img.complete && (img.naturalWidth || img.width) > 0) {
      /* 手绘全景球场按 cover 铺满追逐画布，图里自带球门不再重复描线 */
      var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      var k = Math.max(W / iw, H / ih);
      var sw = Math.min(iw, W / k), sh = Math.min(ih, H / k);
      ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, 0, 0, W, H);
      /* 压暗一档：浅色草地上的金色飞贼和扫帚才不会被背景吃掉 */
      ctx.fillStyle = "rgba(8,15,24,.30)"; ctx.fillRect(0, 0, W, H);
      return;
    }
    /* 底图还没下载或加载失败：保留原来的矢量球场，不闪空白 */
    var g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, "#0e1b2c"); g.addColorStop(.55, "#0c1a20"); g.addColorStop(1, "#0a1418");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "rgba(220,230,255,.45)";
    for (var i = 0; i < 46; i++) ctx.fillRect((i * 173 % W), (i * 97 % Math.round(H * .45)), 1.5, 1.5);
    var rg = ctx.createRadialGradient(W / 2, H / 2, 80, W / 2, H / 2, W * .62);
    rg.addColorStop(0, "#1d4a34"); rg.addColorStop(.7, "#17402e"); rg.addColorStop(1, "#0f2b21");
    ctx.fillStyle = rg;
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * .47, H * .44, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(220,232,214,.16)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * .47, H * .44, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(W / 2, H / 2, W * .2, H * .19, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W / 2, 120); ctx.lineTo(W / 2, H - 90); ctx.stroke();
    ctx.strokeStyle = "rgba(232,205,140,.5)"; ctx.lineWidth = 4;
    [170, H / 2, H - 170].forEach(function (y) {
      ctx.beginPath(); ctx.ellipse(96, y, 20, 34, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(W - 96, y, 20, 34, 0, 0, Math.PI * 2); ctx.stroke();
    });
  }

  function drawSnitch() {
    var s = G.snitch;
    var gr = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, 34);
    gr.addColorStop(0, "rgba(255,226,130,.6)"); gr.addColorStop(1, "rgba(255,200,80,0)");
    ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(s.x, s.y, 34, 0, Math.PI * 2); ctx.fill();
    var w = Math.sin(s.wing) * 7;
    ctx.fillStyle = "rgba(235,244,255,.62)";
    ctx.beginPath(); ctx.ellipse(s.x - 10, s.y - w, 9, 4, -.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(s.x + 10, s.y - w, 9, 4, .4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd76a"; ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff4c4"; ctx.beginPath(); ctx.arc(s.x - 3, s.y - 3, 3.4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(120,70,20,.7)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = "rgba(255,215,106,.25)";
    for (var i = 1; i < 4; i++) ctx.fillRect(s.x - s.vx * i * 1.6 - 1, s.y - s.vy * i * 1.6 - 1, 3, 3);
  }

  function drawBroom(x, y, ang, alpha, scale) {
    var th = theme();
    ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(ang); ctx.scale(scale, scale);
    ctx.strokeStyle = "#6b4a2a"; ctx.lineWidth = 5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-24, 0); ctx.lineTo(20, 0); ctx.stroke();
    ctx.strokeStyle = "#b78443"; ctx.lineWidth = 2.2;
    for (var i = -4; i <= 4; i++) { ctx.beginPath(); ctx.moveTo(-22, 0); ctx.lineTo(-34, i * 1.7); ctx.stroke(); }
    ctx.fillStyle = th.dark; ctx.beginPath(); ctx.ellipse(0, -4, 9, 11, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e9c8a0"; ctx.beginPath(); ctx.arc(5, -15, 6.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#d8b45e"; ctx.beginPath(); ctx.arc(3, -17, 6.2, Math.PI, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = th.main; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(1, -9); ctx.lineTo(8, -5); ctx.stroke();
    ctx.strokeStyle = th.sub; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(1, -9); ctx.lineTo(8, -5); ctx.stroke();
    ctx.restore();
  }

  function drawPlayer() {
    var p = G.player;
    for (var i = p.trail.length - 1; i >= 1; i--) {
      var t = p.trail[i];
      drawBroom(t.x, t.y, t.ang, (1 - i / p.trail.length) * .24, 1 - i * .012);
    }
    ctx.fillStyle = "rgba(0,0,0,.28)";
    ctx.beginPath(); ctx.ellipse(p.x + 4, p.y + 14, 17, 7, 0, 0, Math.PI * 2); ctx.fill();
    if (p.stun > 0) ctx.globalAlpha = .65;
    drawBroom(p.x, p.y, p.ang, 1, 1);
    ctx.globalAlpha = 1;
  }

  function drawHUD() {
    var th = theme();
    ctx.fillStyle = "rgba(6,12,18,.72)"; ctx.fillRect(0, 0, W, 52);
    ctx.font = "bold 22px Georgia,serif"; ctx.textAlign = "left";
    ctx.fillStyle = G.time < 10 ? "#ff9c8c" : "#ffe9a8";
    ctx.fillText("时间 " + Math.ceil(G.time), 18, 34);
    ctx.fillStyle = "#cbd6de"; ctx.font = "14px Georgia,serif";
    ctx.fillText("飞贼", 150, 33);
    for (var i = 0; i < TARGET; i++) {
      var x = 196 + i * 26;
      ctx.beginPath(); ctx.arc(x, 27, 8, 0, Math.PI * 2);
      ctx.fillStyle = i < G.catches ? "#ffd76a" : "rgba(255,255,255,.16)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,225,150,.5)"; ctx.lineWidth = 1; ctx.stroke();
    }
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 19px Georgia,serif";
    ctx.fillText("连击 x" + G.combo, 366, 34);
    ctx.fillStyle = "#cbd6de"; ctx.font = "14px Georgia,serif"; ctx.fillText("得分", 494, 33);
    ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 20px Georgia,serif"; ctx.fillText(String(G.score), 536, 34);
    if (G.match) {
      ctx.fillStyle = "#ff9c8c"; ctx.font = "12px Georgia,serif";
      ctx.fillText("对手 " + G.opponentScore, 536, 48);
    }
    ctx.textAlign = "right";
    ctx.fillStyle = th.main; ctx.font = "bold 16px Georgia,serif";
    ctx.fillText("扫帚 Lv." + G.broom + "　移速 " + (6.4 + 1.05 * (G.broom - 1)).toFixed(1), W - 18, 24);
    ctx.fillStyle = "#93a5b5"; ctx.font = "12px Georgia,serif";
    ctx.fillText("抓捕范围 +" + (16 + 4 * (G.broom - 1)) + "　得分倍率 x" + G.broom, W - 18, 42);
    ctx.textAlign = "left";
  }

  function render() {
    if (!ctx || !G) return;
    ctx.save();
    if (G.shake > 0) ctx.translate(rnd(-G.shake, G.shake), rnd(-G.shake, G.shake));
    drawField();
    G.speedLines.forEach(function (l) {
      ctx.strokeStyle = "rgba(200,225,255," + (l.t / .34 * .35) + ")"; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(l.x, l.y);
      ctx.lineTo(l.x + Math.cos(l.a) * l.len, l.y + Math.sin(l.a) * l.len); ctx.stroke();
    });
    G.bludgers.forEach(function (b) {
      ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.arc(b.x + 2, b.y + 3, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#35251f"; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#8b5a3a"; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = "#c98a5a"; ctx.beginPath(); ctx.arc(b.x - 4, b.y - 4, 3, 0, Math.PI * 2); ctx.fill();
    });
    drawSnitch(); drawPlayer();
    particles.forEach(function (q) {
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
      ctx.fillStyle = q.color; ctx.beginPath(); ctx.arc(q.x, q.y, q.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    floaters.forEach(function (t) {
      ctx.globalAlpha = clamp(t.t / .45, 0, 1);
      ctx.font = "bold " + t.size + "px Georgia,serif"; ctx.textAlign = "center";
      ctx.lineWidth = 4; ctx.strokeStyle = "rgba(0,0,0,.7)";
      ctx.strokeText(t.text, t.x, t.y); ctx.fillStyle = t.color; ctx.fillText(t.text, t.x, t.y);
    });
    ctx.globalAlpha = 1; ctx.textAlign = "left";
    if (banner) {
      ctx.globalAlpha = clamp(banner.t, 0, 1);
      ctx.fillStyle = "rgba(8,16,24,.86)"; ctx.fillRect(W / 2 - 250, 58, 500, 44);
      ctx.strokeStyle = "#ffd97a"; ctx.lineWidth = 2; ctx.strokeRect(W / 2 - 250, 58, 500, 44);
      ctx.fillStyle = "#ffe9a8"; ctx.font = "bold 18px Georgia,serif"; ctx.textAlign = "center";
      ctx.fillText(banner.text, W / 2, 86); ctx.textAlign = "left"; ctx.globalAlpha = 1;
    }
    drawHUD();
    if (G.flash > 0) { ctx.fillStyle = "rgba(255,235,170," + (G.flash * .5) + ")"; ctx.fillRect(0, 0, W, H); }
    ctx.restore();
  }

  function loop(ts) {
    if (!G || G.state !== "play") { raf = 0; return; }
    if (!last) last = ts;
    var dt = Math.min(.05, (ts - last) / 1000); last = ts;
    update(dt);
    if (G && G.state === "play") render();
    if (G && G.state === "play") raf = requestAnimationFrame(loop);
  }

  /* 捕获阶段拦截：游戏激活时不让地图角色跟着方向键跑 */
  window.addEventListener("keydown", function (e) {
    if (!G || G.state !== "play") return;
    var k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "w", "a", "s", "d", "e"].indexOf(k) >= 0) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
    if (k === "arrowleft" || k === "a") keys.left = true;
    if (k === "arrowright" || k === "d") keys.right = true;
    if (k === "arrowup" || k === "w") keys.up = true;
    if (k === "arrowdown" || k === "s") keys.down = true;
  }, true);
  window.addEventListener("keyup", function (e) {
    if (!G || G.state !== "play") return;
    var k = e.key.toLowerCase();
    if (["arrowleft", "arrowright", "arrowup", "arrowdown", " ", "w", "a", "s", "d", "e"].indexOf(k) >= 0) {
      e.preventDefault(); e.stopImmediatePropagation();
    }
    if (k === "arrowleft" || k === "a") keys.left = false;
    if (k === "arrowright" || k === "d") keys.right = false;
    if (k === "arrowup" || k === "w") keys.up = false;
    if (k === "arrowdown" || k === "s") keys.down = false;
  }, true);

  /* 接管入口：核心结算仍由本脚本按原规则完成 */
  window.startQuidditch = start;
  window.qcFinish = settle;
  window.qcQuit = quit;
  if (typeof SCENES !== "undefined" && SCENES.quidditch && SCENES.quidditch.spots && SCENES.quidditch.spots[0]) {
    /* 本脚本是魁地奇玩法的唯一实现，入口文案在此自行设定，不依赖旧训练脚本。 */
    SCENES.quidditch.spots[0].label = "开始魁地奇训练";
    SCENES.quidditch.spots[0].fn = function () { start(null); };
    SCENES.quidditch.hint = "骑扫帚追逐金色飞贼，连抓六次即可完成训练；周末可代表学院参加正式比赛。";
  }

  window.HWQuidditchChase = {
    __installed: true,
    start: start,
    target: TARGET,
    limit: LIMIT,
    test: function () {
      var style = document.getElementById("quidditch-chase-style"), css = style ? style.textContent : "";
      return !!(typeof window.startQuidditch === "function" &&
        typeof window.qcFinish === "function" && typeof window.qcQuit === "function" &&
        typeof flagOn === "function" && typeof rewardLine === "function" &&
        TARGET === 6 && LIMIT === 60 &&
        css.indexOf("#e8d7b0") < 0 && css.indexOf("#f0e3c2") < 0 && css.indexOf("color:var(--ink)") >= 0 &&
        typeof SCENES !== "undefined" && SCENES.quidditch && SCENES.quidditch.spots &&
        SCENES.quidditch.spots[0] && SCENES.quidditch.spots[0].label === "开始魁地奇训练");
    }
  };
})();
