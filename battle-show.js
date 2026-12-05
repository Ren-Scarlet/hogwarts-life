/* battle-show.js —— 纯卡牌决斗演出层
 * 只接管画面与特效，不改 CARDS / ENEMIES / 伤害 / 意图 / 奖励 / 存档。
 * 通过包装既有函数挂到正式战斗流程；禁林远征用自己的 R_renderBattle，不受影响。
 */
(function () {
  "use strict";
  var W = window;
  if (W.BattleShow && W.BattleShow.__installed) return;

  var state = { combo: 0, line: "", wrapped: {} };

  var CSS = `
#battleWrap.bs-on{background:radial-gradient(ellipse at 50% 12%,#1b2a4a 0%,#0a0e1c 62%,#05070e 100%)}
#battleWrap.bs-on .ov-card{position:relative;max-width:920px;padding:16px 20px 14px;color:#e9dcc0;background:radial-gradient(600px 220px at 50% 6%,rgba(201,162,39,.14),transparent 70%),radial-gradient(120px 90px at 10% 30%,rgba(210,120,40,.16),transparent 70%),radial-gradient(120px 90px at 90% 30%,rgba(210,120,40,.16),transparent 70%),linear-gradient(180deg,#141b2e,#0b101d);border:2px solid rgba(201,162,39,.55);box-shadow:0 30px 80px rgba(0,0,0,.75),inset 0 0 80px rgba(0,0,0,.55);overflow:hidden}
#battleWrap.bs-on .ov-card:before{content:"";position:absolute;inset:0;pointer-events:none;opacity:.35;background-image:linear-gradient(90deg,transparent 49.6%,rgba(201,162,39,.08) 50%,transparent 50.4%),linear-gradient(0deg,transparent 49.6%,rgba(201,162,39,.05) 50%,transparent 50.4%)}
#battleWrap.bs-on .bs-cinema{position:relative;min-height:48px;border-bottom:1px solid rgba(201,162,39,.25);padding-bottom:8px;margin-bottom:12px}
#battleWrap.bs-on .bs-scene{font-size:10px;letter-spacing:3px;color:#c9a227;display:block;margin-bottom:5px}
#battleWrap.bs-on .bs-line{font-size:14px;line-height:1.6;color:#f0e3c2;text-shadow:0 1px 8px rgba(0,0,0,.8)}
#battleWrap.bs-on .bs-line.flash{animation:bsCinema .5s ease}
@keyframes bsCinema{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
#battleWrap.bs-on .bs-field{position:relative;display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start;margin-bottom:12px}
@media(max-width:680px){#battleWrap.bs-on .bs-field{grid-template-columns:1fr}}
#battleWrap.bs-on .bs-unit{position:relative;padding:10px 12px;border-radius:5px;background:rgba(8,12,22,.7);border:1px solid rgba(201,162,39,.28)}
#battleWrap.bs-on .bs-unit .nm{display:flex;justify-content:space-between;align-items:baseline;font-size:13px;color:#f0e3c2}
#battleWrap.bs-on .bs-unit .nm span{font-size:11px;color:#c9b98f}
#battleWrap.bs-on .bs-unit .hpbar{height:9px;border-radius:5px;background:rgba(255,255,255,.1);margin:6px 0 4px;overflow:hidden}
#battleWrap.bs-on .bs-unit .hpbar i{display:block;height:100%;border-radius:5px;transition:width .4s ease;background:linear-gradient(90deg,#8f2d24,#d9604a)}
#battleWrap.bs-on .bs-unit.me .hpbar i{background:linear-gradient(90deg,#3a7a4a,#79c07f)}
#battleWrap.bs-on .bs-unit .row{display:flex;gap:10px;flex-wrap:wrap;font-size:10.5px;color:#b7a888}
#battleWrap.bs-on .bs-unit .row b{color:#f0dfb8}
#battleWrap.bs-on .bs-intent{display:inline-block;margin-top:6px;font-size:11px;padding:3px 9px;border-radius:11px;background:rgba(160,50,40,.2);border:1px solid #a0453a;color:#ffb9a8}
#battleWrap.bs-on .bs-intent.charge{background:rgba(201,162,39,.18);border-color:#c9a227;color:#ffe09a}
#battleWrap.bs-on .bs-unit.bs-hit{animation:bsHit .45s ease}
@keyframes bsHit{0%{transform:none}20%{transform:translateX(-9px) rotate(-2deg);filter:brightness(2.4) drop-shadow(0 0 22px #ff6b5a)}40%{transform:translateX(8px) rotate(2deg)}60%{transform:translateX(-5px)}80%{transform:translateX(3px)}100%{transform:none}}
#battleWrap.bs-on .bs-unit.bs-cast{animation:bsCastGlow .5s ease}
@keyframes bsCastGlow{0%{filter:brightness(1)}40%{filter:brightness(1.9) drop-shadow(0 0 26px #c9a227)}100%{filter:brightness(1)}}
#battleWrap.bs-on .bs-log{height:82px;overflow:auto;background:rgba(0,0,0,.32);border:1px solid rgba(201,162,39,.2);border-radius:5px;padding:8px 11px;font-size:11.5px;line-height:1.7;color:#bfae8c;margin-bottom:12px}
#battleWrap.bs-on .bs-log div{margin-bottom:2px}
#battleWrap.bs-on .bs-log .hl{color:#ffc98a}
#battleWrap.bs-on .bt-hand .card{position:relative;text-align:left;font-family:inherit;padding:10px;border-radius:6px;border:1.5px solid;cursor:pointer;min-height:112px;transition:transform .16s,box-shadow .16s;color:var(--ink);background:linear-gradient(160deg,rgba(255,255,255,.9),rgba(243,230,200,.9));overflow:hidden}
#battleWrap.bs-on .bt-hand .card:hover:not(.disabled){transform:translateY(-8px);box-shadow:0 12px 26px rgba(0,0,0,.5),0 0 18px rgba(201,162,39,.4)}
#battleWrap.bs-on .bt-hand .card.disabled{opacity:.4;cursor:not-allowed;filter:grayscale(.5)}
#battleWrap.bs-on .bt-hand .card .art{position:relative;left:auto;right:auto;top:auto;width:calc(100% + 20px);height:52px;margin:-10px -10px 8px;border-bottom:1px solid rgba(184,137,43,.35);object-fit:contain;background:#151a27}
#battleWrap.bs-on .bt-hand .card .cost{position:absolute;right:7px;top:7px;width:22px;height:22px;border-radius:50%;background:var(--house);color:#f6e8c8;font-size:12px;display:flex;align-items:center;justify-content:center;border:1px solid var(--gold);z-index:2}
#battleWrap.bs-on .bt-hand .card .cn{font-size:13px;font-weight:bold;margin-bottom:5px;padding-right:24px}
#battleWrap.bs-on .bt-hand .card .cd{font-size:10.5px;line-height:1.45;color:var(--ink2)}
#battleWrap.bs-on .bt-hand .card .ct{display:block;font-size:9.5px;letter-spacing:1px;margin-top:8px;opacity:.72}
#battleWrap.bs-on .bt-hand .card .bs-glyph{position:absolute;left:9px;bottom:7px;font-size:20px;opacity:.28}
#battleWrap.bs-on .bt-hand .card.attack{border-color:#a03228;background:linear-gradient(160deg,rgba(220,150,130,.9),rgba(243,230,200,.95))}
#battleWrap.bs-on .bt-hand .card.defend{border-color:#2b5a8a;background:linear-gradient(160deg,rgba(150,190,225,.9),rgba(243,230,200,.95))}
#battleWrap.bs-on .bt-hand .card.buff{border-color:#b8892b;background:linear-gradient(160deg,rgba(235,210,130,.9),rgba(243,230,200,.95))}
#battleWrap.bs-on .bt-hand .card.control{border-color:#6a4a8a;background:linear-gradient(160deg,rgba(180,150,215,.9),rgba(243,230,200,.95))}
#battleWrap.bs-on .bs-foot{display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:12px;flex-wrap:wrap}
#battleWrap.bs-on .bs-mana{display:flex;align-items:center;gap:6px;font-size:11px;color:#c9b98f}
#battleWrap.bs-on .bs-orb{width:15px;height:15px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#ffe9a8,#c9a227);box-shadow:0 0 10px #c9a227}
#battleWrap.bs-on .bs-orb.off{background:rgba(255,255,255,.12);box-shadow:none}
#battleWrap.bs-on .bs-tip{font-size:10.5px;color:#9a8a68}
#battleWrap.bs-on .ov-btn{font-family:inherit;font-size:13px;letter-spacing:1px;color:#f6e8c8;background:#7f2f28;border:1px solid #c9a227;border-radius:4px;padding:9px 20px;cursor:pointer;transition:.18s}
#battleWrap.bs-on .ov-btn:hover{filter:brightness(1.15);transform:translateY(-1px)}
#battleWrap.bs-on .bs-result{text-align:center;padding:8px 0 4px}
#battleWrap.bs-on .bs-result-big{font-size:30px;letter-spacing:6px;margin:6px 0 10px}
#battleWrap.bs-on .bs-highlight{max-width:620px;margin:12px auto;padding:12px 14px;border-radius:6px;background:linear-gradient(90deg,rgba(201,162,39,.16),transparent);border-left:3px solid #c9a227;text-align:left}
#battleWrap.bs-on .bs-highlight .lab{font-size:10px;letter-spacing:3px;color:#c9a227}
#battleWrap.bs-on .bs-highlight .txt{font-size:13px;color:#f0e3c2;margin-top:5px;line-height:1.7}
#battleWrap.bs-on .ov-card.bs-shake{animation:bsShake .4s ease}
@keyframes bsShake{0%,100%{transform:none}20%{transform:translate(-4px,2px)}40%{transform:translate(4px,-2px)}60%{transform:translate(-3px,-1px)}80%{transform:translate(2px,1px)}}
.bs-global-fx{position:fixed;inset:0;pointer-events:none;z-index:200;overflow:hidden}
.bs-castword{position:fixed;left:0;top:0;transform:translate(-50%,-50%);font-size:42px;letter-spacing:8px;color:#fff2c8;white-space:nowrap;animation:bsCastWord 1s ease forwards}
@keyframes bsCastWord{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}18%{opacity:1;transform:translate(-50%,-50%) scale(1.12)}30%{transform:translate(-50%,-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.05) translateY(-18px)}}
.bs-beam{position:fixed;height:4px;border-radius:4px;transform-origin:left center;background:linear-gradient(90deg,#fff2c8,#ffb347,#c9a227,transparent);box-shadow:0 0 18px #ffb347;animation:bsBeam .5s ease forwards}
@keyframes bsBeam{0%{transform:rotate(var(--bs-rot,0deg)) scaleX(0);opacity:1}70%{opacity:1}100%{transform:rotate(var(--bs-rot,0deg)) scaleX(1);opacity:0}}
.bs-spark{position:fixed;border-radius:50%;width:6px;height:6px;background:#ffd98a;box-shadow:0 0 10px #ffb347;animation:bsSpark .8s ease-out forwards}
@keyframes bsSpark{to{transform:translate(var(--dx),var(--dy)) scale(.2);opacity:0}}
.bs-combo{position:fixed;left:50%;top:14%;transform:translateX(-50%);font-size:16px;letter-spacing:3px;color:#ffdf9a;text-shadow:0 0 16px #ff8a3d;animation:bsCombo .9s ease forwards}
@keyframes bsCombo{0%{opacity:0;transform:translateX(-50%) scale(.6)}25%{opacity:1;transform:translateX(-50%) scale(1.15)}100%{opacity:0;transform:translateX(-50%) translateY(-14px)}}
.bs-rune{position:fixed;border-radius:50%;border:2px solid rgba(201,162,39,.75);box-shadow:0 0 22px rgba(201,162,39,.5),inset 0 0 22px rgba(201,162,39,.3);animation:bsRune 1.1s ease-out forwards}
.bs-rune:before{content:"";position:absolute;inset:8px;border-radius:50%;border:1px dashed rgba(255,220,150,.8)}
@keyframes bsRune{0%{opacity:0;transform:translate(-50%,-50%) scale(.3) rotate(0)}25%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.5) rotate(140deg)}}
.bs-dmgfloat{position:fixed;font-size:26px;font-weight:bold;color:#ff8a6a;text-shadow:0 0 14px #a03228,0 2px 4px #000;animation:bsFloat 1s ease-out forwards}
.bs-dmgfloat.heal{color:#8fe0a0;text-shadow:0 0 14px #3a7a4a,0 2px 4px #000}
.bs-dmgfloat.shield{color:#8ecbff;text-shadow:0 0 14px #2b5a8a,0 2px 4px #000}
@keyframes bsFloat{0%{opacity:0;transform:translate(-50%,0) scale(.6)}25%{opacity:1;transform:translate(-50%,-14px) scale(1.2)}100%{opacity:0;transform:translate(-50%,-58px) scale(1)}}
.bs-ring{position:fixed;border-radius:50%;border:3px solid;animation:bsRing .7s ease-out forwards}
@keyframes bsRing{0%{opacity:.9;transform:translate(-50%,-50%) scale(.2)}100%{opacity:0;transform:translate(-50%,-50%) scale(2.4)}}
.bs-charge-aura{position:fixed;left:50%;top:44%;transform:translate(-50%,-50%);width:200px;height:200px;border-radius:50%;background:radial-gradient(circle,rgba(255,120,60,.28),transparent 70%);animation:bsCharge .8s ease-out forwards}
@keyframes bsCharge{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}50%{opacity:1}100%{opacity:0;transform:translate(-50%,-50%) scale(1.6)}}
.bs-flycard{position:fixed;width:120px;max-width:120px;height:auto;max-height:150px;pointer-events:none;z-index:2;overflow:hidden;animation:bsFly .55s cubic-bezier(.2,.8,.3,1) forwards}
.bs-flycard .art{width:100%!important;height:56px!important;margin:0!important;object-fit:contain}
.bs-flycard .cd,.bs-flycard .ct,.bs-flycard .bs-glyph{display:none!important}
@keyframes bsFly{0%{opacity:0;transform:translate(-50%,-50%) scale(.5)}30%{opacity:.95;transform:translate(-50%,-50%) scale(1)}70%{opacity:.9;transform:translate(-50%,-60%) scale(.9)}100%{opacity:0;transform:translate(-50%,-140%) scale(.6)}}
.bs-dust{position:fixed;width:3px;height:3px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 8px #ffcf6a;animation:bsDust linear infinite;opacity:.5}
@keyframes bsDust{0%{transform:translateY(0) translateX(0);opacity:0}10%{opacity:.6}90%{opacity:.6}100%{transform:translateY(-150px) translateX(18px);opacity:0}}
`;

  var TYPE_NAME = { attack: "攻击咒", defend: "防御咒", buff: "辅助咒", control: "控制咒" };
  var GLYPH = { attack: "✧", defend: "◈", buff: "☀", control: "➤" };
  var TONE = { attack: "#ff9b5a", defend: "#6fb3e8", buff: "#f5d76e", control: "#c79be8" };

  function installCss() {
    if (typeof document === "undefined" || document.getElementById("battle-show-style")) return;
    var s = document.createElement("style");
    s.id = "battle-show-style";
    s.textContent = CSS;
    (document.head || document.documentElement).appendChild(s);
  }
  function ensureFx() {
    if (typeof document === "undefined") return null;
    var wrap = document.getElementById("battleWrap");
    if (!wrap) return null;
    var fx = document.getElementById("bsGlobalFx");
    if (!fx) {
      fx = document.createElement("div");
      fx.id = "bsGlobalFx";
      fx.className = "bs-global-fx";
      (wrap.parentNode || document.body).appendChild(fx);
    }
    return fx;
  }
  function clearFx() {
    if (typeof document === "undefined") return;
    var fx = document.getElementById("bsGlobalFx");
    if (fx) fx.innerHTML = "";
    var wrap = document.getElementById("battleWrap");
    if (wrap) wrap.classList.remove("bs-on");
    state.combo = 0;
  }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  /* 复制既有包装器上的标记（如 __thInfirmary / __wandWrapped），避免自检与二次安装失效 */
  function carry(oldFn, newFn) {
    try {
      Object.keys(oldFn || {}).forEach(function (k) {
        if (k !== "__bsWrapped") newFn[k] = oldFn[k];
      });
    } catch (e) {}
    newFn.__bsWrapped = true;
    return newFn;
  }
  function who() {
    try { return (typeof S !== "undefined" && S && S.name) ? S.name : "你"; } catch (e) { return "你"; }
  }
  function rect() {
    var c = typeof document !== "undefined" ? document.getElementById("btCard") : null;
    if (!c || !c.getBoundingClientRect) return { left: 0, top: 0, width: 960, height: 600 };
    var r = c.getBoundingClientRect();
    return { left: r.left, top: r.top, width: r.width, height: r.height };
  }
  function pos(right) {
    var r = rect();
    return { x: r.left + r.width * (right ? 0.72 : 0.28), y: r.top + r.height * 0.40 };
  }
  function center() {
    var r = rect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.44 };
  }
  function addFx(cls, css, life) {
    var fx = ensureFx();
    if (!fx) return null;
    var el = document.createElement("div");
    el.className = cls;
    for (var k in css) if (Object.prototype.hasOwnProperty.call(css, k)) el.style[k] = css[k];
    fx.appendChild(el);
    if (life) setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, life);
    return el;
  }
  function setText(el, txt) { if (el) el.textContent = txt; }

  function castWord(name, type) {
    var c = center(), tone = TONE[type] || "#c9a227";
    var el = addFx("bs-castword", { left: c.x + "px", top: c.y + "px", textShadow: "0 0 18px " + tone + ",0 0 44px " + tone + ",0 3px 10px #000" }, 1050);
    setText(el, name);
  }
  function beam(fromRight, color) {
    var a = pos(fromRight), b = pos(!fromRight);
    var dx = b.x - a.x, dy = b.y - a.y;
    var deg = Math.atan2(dy, dx) * 180 / Math.PI;
    var el = addFx("bs-beam", {
      left: a.x + "px", top: a.y + "px",
      width: Math.sqrt(dx * dx + dy * dy) + "px",
      background: color ? "linear-gradient(90deg,#fff,#" + color + ",transparent)" : ""
    }, 560);
    if (el) el.style.setProperty("--bs-rot", deg + "deg");
  }
  function sparks(x, y, n) {
    for (var i = 0; i < n; i++) {
      var a = Math.random() * Math.PI * 2, d = 30 + Math.random() * 70;
      var el = addFx("bs-spark", { left: x + "px", top: y + "px" }, 850);
      if (el) {
        el.style.setProperty("--dx", Math.cos(a) * d + "px");
        el.style.setProperty("--dy", Math.sin(a) * d + "px");
      }
    }
  }
  function rune(right, color) {
    var p = pos(right);
    addFx("bs-rune", { left: p.x + "px", top: (p.y + 70) + "px", width: "120px", height: "48px", borderColor: color || "#c9a227" }, 1150);
  }
  function floatNum(txt, kind, right) {
    var p = pos(right);
    var cls = "bs-dmgfloat" + (kind && kind !== "dmg" ? " " + kind : "");
    var el = addFx(cls, { left: p.x + "px", top: (p.y - 30) + "px" }, 1050);
    setText(el, txt);
  }
  function ring(right, color) {
    var p = pos(right);
    addFx("bs-ring", { left: p.x + "px", top: p.y + "px", width: "90px", height: "90px", borderColor: color || "#ffb347" }, 720);
  }
  function chargeAura() { addFx("bs-charge-aura", {}, 820); }
  function combo(txt) {
    var el = addFx("bs-combo", {}, 950);
    setText(el, txt);
  }
  function flyCard(btn, type) {
    if (!btn || !btn.cloneNode) return;
    var c = center(), el = btn.cloneNode(true);
    el.removeAttribute("id");
    el.className = "bs-flycard card " + (type || "");
    el.style.left = c.x + "px";
    el.style.top = c.y + "px";
    var fx = ensureFx();
    if (!fx) return;
    fx.appendChild(el);
    setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 950);
  }
  function shakeUnit(id, cls) {
    var el = typeof document !== "undefined" ? document.getElementById(id) : null;
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;
    el.classList.add(cls);
    setTimeout(function () { el.classList.remove(cls); }, 520);
  }
  function shakeAll() {
    var c = typeof document !== "undefined" ? document.querySelector("#battleWrap .ov-card") : null;
    if (!c) return;
    c.classList.remove("bs-shake");
    void c.offsetWidth;
    c.classList.add("bs-shake");
    setTimeout(function () { c.classList.remove("bs-shake"); }, 420);
  }
  function spawnDust() {
    var fx = ensureFx(), r = rect();
    if (!fx) return;
    for (var i = 0; i < 14; i++) {
      var el = document.createElement("div");
      el.className = "bs-dust";
      el.style.left = (r.left + 10 + Math.random() * (r.width - 20)) + "px";
      el.style.top = (r.top + r.height * (0.25 + Math.random() * 0.6)) + "px";
      el.style.animationDuration = (4 + Math.random() * 4) + "s";
      el.style.animationDelay = (Math.random() * 4) + "s";
      fx.appendChild(el);
      setTimeout(function (d) { return function () { if (d.parentNode) d.parentNode.removeChild(d); }; }(el), 8500);
    }
  }

  function lineFor(card, phase) {
    if (phase === "start") {
      try {
        var d = typeof battle !== "undefined" && battle && battle.dialogue;
        if (d && d.start) return d.start;
      } catch (e) {}
      return pick([
      "魔杖尖亮起的一瞬，整个石厅都安静了。",
      "对面的影子动了。你握紧魔杖。",
      "石台上的烛火同时矮了一截——决斗开始。"
    ]);
    }
    if (phase === "end") return pick([
      "黑影扑上来的一瞬，你只来得及侧身。",
      "一道劲风擦过肩头，石墙震下细灰。",
      "你举杖格挡，虎口一阵发麻。"
    ]);
    var n = card && card.n ? card.n : "咒语";
    return pick([
      "你念出「" + n + "」，杖尖爆开一道光。",
      "「" + n + "！」声音落下，空气像被谁拉开了一道口子。",
      "魔杖微微发烫——" + n + "已经脱手而出。"
    ]);
  }
  function updateLine() {
    var el = typeof document !== "undefined" ? document.getElementById("bsLine") : null;
    if (!el) return;
    el.textContent = state.line || "";
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }
  function findCard(i) {
    var list = typeof document !== "undefined" ? document.querySelectorAll("#btCard .bt-hand .card") : [];
    return list[i] || null;
  }

  function renderUI() {
    if (typeof document === "undefined" || typeof battle === "undefined" || !battle) return;
    var wrap = document.getElementById("battleWrap"), card = document.getElementById("btCard");
    if (!wrap || !card || battle.over) return;
    wrap.classList.add("bs-on");
    ensureFx();
    var E = battle.enemy, M = battle.me;
    var it = battle.intent;
    var intentCls = it && it.t === "charge" ? " charge" : "";
    var head = '<div class="bs-cinema"><span class="bs-scene">第 ' + battle.turn + ' 回合 · 咒语对决</span><div class="bs-line" id="bsLine">' + (state.line || "") + '</div></div>';
    var field = '<div class="bs-field">' +
      '<div class="bs-unit" id="bsEnemy"><div class="nm"><b>' + E.n + '</b><span>' + E.hp + ' / ' + E.maxhp + '</span></div>' +
      '<div class="hpbar"><i style="width:' + Math.max(0, E.hp / E.maxhp * 100) + '%"></i></div>' +
      '<div class="row"><span>护盾 <b>' + E.block + '</b></span></div>' +
      (typeof statusHtml === "function" ? statusHtml(E.status) : '') +
      '<div class="bs-intent' + intentCls + '">' + (typeof intentLabel === "function" ? intentLabel() : "") + '</div></div>' +
      '<div class="bs-unit me" id="bsMe"><div class="nm"><b>' + who() + '</b><span>' + M.hp + ' / ' + M.maxhp + '</span></div>' +
      '<div class="hpbar me"><i style="width:' + Math.max(0, M.hp / M.maxhp * 100) + '%"></i></div>' +
      '<div class="row"><span>魔力 <b>' + M.mana + ' / ' + M.maxmana + '</b></span><span>护盾 <b>' + M.block + '</b></span><span>回合 <b>' + battle.turn + '</b></span></div>' +
      (typeof statusHtml === "function" ? statusHtml(M.status) : '') + '</div>' +
      '</div>';
    var log = '<div class="bs-log" id="btLog">' + battle.log.slice(-14).map(function (l) {
      return "<div class='" + (l.hl ? "hl" : "") + "'>" + l.s + "</div>";
    }).join("") + '</div>';
    var hand = '<div class="bt-hand bs-hand">' + battle.hand.map(function (id, i) {
      var c = (typeof CARDS !== "undefined") ? CARDS[id] : null;
      if (!c) return "";
      var usable = M.mana >= c.cost && battle.plays < 8;
      var art = c.img ? '<img class="art" src="' + c.img + '" alt="">' : "";
      var glyph = c.img ? "" : '<span class="bs-glyph">' + (GLYPH[c.type] || "✦") + '</span>';
      return "<button class='card " + c.type + (usable ? "" : " disabled") + "' onclick='battlePlay(" + i + ",this)'>" + art +
        "<span class='cost'>" + c.cost + "</span><div class='cn'>" + c.n + "</div><div class='cd'>" + c.d + "</div>" +
        "<span class='ct'>" + (TYPE_NAME[c.type] || "咒语") + "</span>" + glyph + "</button>";
    }).join("") + '</div>';
    var orbs = "";
    for (var k = 0; k < M.maxmana; k++) orbs += '<span class="bs-orb' + (k < M.mana ? "" : " off") + '"></span>';
    var echoBtn = window.HWDuelEchoes ? '<button class="bs-echo" onclick="HWDuelEchoes.picker()">回响 · ' + (window.HWDuelEchoes.ECHOES[battle.echo] ? window.HWDuelEchoes.ECHOES[battle.echo].n : '无') + '</button>' : '';
    var foot = '<div class="bs-foot"><div class="bs-mana">魔力 <span>' + orbs + '</span> ' + M.mana + ' / ' + M.maxmana + '</div>' +
      '<div class="bs-tip">本回合 ' + battle.plays + ' / 8 张 · 点击卡牌打出 · 空格 / 回车结束回合</div>' +
      echoBtn + '<button class="ov-btn" onclick="battleEndTurn()">结束回合 →</button></div>';
    card.innerHTML = head + field + log + hand + foot;
    var lg = document.getElementById("btLog");
    if (lg) lg.scrollTop = lg.scrollHeight;
  }

  function snap() {
    if (typeof battle === "undefined" || !battle) return null;
    var i = battle.intent;
    return {
      ehp: battle.enemy.hp, eblock: battle.enemy.block,
      mhp: battle.me.hp, mblock: battle.me.block, mana: battle.me.mana,
      loglen: battle.log.length, turn: battle.turn,
      intent: i ? { t: i.t, v: i.v, boost: i.boost } : null
    };
  }
  function newLogs(before) {
    if (!before || typeof battle === "undefined" || !battle) return [];
    return battle.log.slice(before.loglen).map(function (l) { return l.s; });
  }

  function playFx(card, before, after, btn) {
    var logs = newLogs(before), tone = TONE[card.type] || "#c9a227";
    state.combo = card.type === "attack" ? state.combo + 1 : 0;
    flyCard(btn, card.type);
    castWord(card.n, card.type);
    rune(false, tone);
    if (card.type === "attack") {
      beam(false);
      shakeUnit("bsEnemy", "bs-hit");
      var p = pos(true);
      sparks(p.x, p.y - 40, 14);
      var dmg = before && after ? before.ehp - after.ehp : 0;
      if (dmg > 0) {
        floatNum("-" + dmg, "dmg", true);
        ring(true, "#ff8a5a");
        shakeAll();
      }
      if (state.combo >= 2) combo("连咒 ×" + state.combo + " · 咒力共鸣");
      if (logs.some(function (s) { return s.indexOf("核心") >= 0; })) {
        combo("核心暴击 +18");
        ring(true, "#ffdf9a");
      }
      if (logs.some(function (s) { return s.indexOf("击飞盔甲") >= 0; })) combo("缴械成功");
    } else {
      shakeUnit("bsMe", "bs-cast");
      if (card.block) { floatNum("+" + card.block, "shield", false); ring(false, "#6fb3e8"); }
      if (card.heal) floatNum("+" + card.heal, "heal", false);
      if (card.mana) floatNum("+" + card.mana + " 魔力", "shield", false);
    }
    state.line = lineFor(card);
    updateLine();
  }
  function endFx(before, after) {
    var i = before && before.intent, logs = newLogs(before);
    if (i && i.t === "attack") {
      beam(true, "#d0604a");
      shakeUnit("bsMe", "bs-hit");
      var dmg = before && after ? before.mhp - after.mhp : 0;
      if (dmg > 0) {
        floatNum("-" + dmg, "dmg", false);
        ring(false, "#d0604a");
        shakeAll();
      }
      state.line = lineFor(null, "end");
    } else if (i && i.t === "defend") {
      rune(true, "#6fb3e8");
      floatNum("+" + i.v, "shield", true);
      ring(true, "#6fb3e8");
      state.line = "对面的影子压低身形，一层冷光在它身前合拢。";
    } else {
      chargeAura();
      state.line = "它停住了。空气里的魔力正在往一处汇聚——它在蓄力。";
    }
    if (logs.some(function (s) { return s.indexOf("凤凰") >= 0; })) combo("凤凰护主");
    updateLine();
  }

  function highlight() {
    if (typeof battle === "undefined" || !battle) return "你在决斗中稳住了魔杖，没有后退。";
    var lines = battle.log.map(function (l) { return l.s; });
    var special = lines.filter(function (s) { return /连咒|核心|击飞盔甲|凤凰尾羽/.test(s); });
    if (special.length) return special[special.length - 1];
    var best = 0, bestName = "";
    lines.forEach(function (s) {
      var m = s.match(/「(.+?)」命中，造成 (\d+) 点伤害/);
      if (m && Number(m[2]) > best) { best = Number(m[2]); bestName = m[1]; }
    });
    return best ? "一记「" + bestName + "」打出 " + best + " 点伤害，是这场对决最漂亮的一击。" : "你在决斗中稳住了魔杖，没有后退。";
  }
  function renderResult() {
    if (typeof document === "undefined") return;
    var wrap = document.getElementById("battleWrap"), card = document.getElementById("btCard");
    if (!wrap || !card || typeof battle === "undefined" || !battle) return;
    wrap.classList.add("bs-on");
    var r = battle.reward || {}, fx = (typeof fxHtml === "function") ? fxHtml(r.fx || []) : "";
    var logs = battle.log.slice(-8).map(function (l) {
      return "<div class='" + (l.hl ? "hl" : "") + "'>" + l.s + "</div>";
    }).join("");
    var storyFight = !!(battle.kind && battle.kind !== "duel" && battle.kind !== "story");
    card.innerHTML = '<div class="bs-cinema"><span class="bs-scene">' + (storyFight ? "遭遇战结束" : "决斗结束") + ' · 共 ' + battle.turn + ' 回合</span><div class="bs-line">' +
      (storyFight ? (battle.win ? "敌人退开，现场暂时安静了下来。" : "你收住魔杖，先退开一步重整架势。") :
        (battle.win ? "收杖时，石厅里的烛火重新亮了起来。" : "你扶着石台站直，记住了对方出杖的节奏。")) + '</div></div>' +
      '<div class="bs-result"><div class="bs-result-big" style="color:' + (battle.win ? "#7fc98a" : "#d0604a") + '">' +
      (battle.win ? "✦ 胜 利" : "✧ 落 败") + '</div>' +
      '<div class="lead">' + (r.text || "") + '</div><div style="margin:12px 0">' + fx + '</div>' +
      '<div class="bs-highlight"><div class="lab">本场高光</div><div class="txt">' + highlight() + '</div></div>' +
      '<div class="bs-log" style="height:auto;max-height:110px;text-align:left">' + logs + '</div>' +
      '<div style="margin-top:16px"><button class="ov-btn" onclick="battleFinish()">'+(typeof window.battleExitLabel==="function"?window.battleExitLabel():"离开决斗台 →")+'</button></div></div>';
  }

  function install() {
    installCss();
    if (typeof W.startBattle === "function") {
      var oldStart = W.startBattle;
      var ws = function () {
        state.combo = 0;
        state.line = lineFor(null, "start");
        var r = oldStart.apply(this, arguments);
        try {
          var wrap = document.getElementById("battleWrap");
          if (wrap) wrap.classList.add("bs-on");
          ensureFx();
          spawnDust();
          updateLine();
        } catch (e) {}
        return r;
      };
      W.startBattle = HWHooks.chain("startBattle", carry(oldStart, ws), "bsWrapped");
      state.wrapped.start = true;
    }
    if (typeof W.renderBattle === "function") {
      var oldRender = W.renderBattle;
      var wr = function () {
        var r = oldRender.apply(this, arguments);
        try { renderUI(); } catch (e) {}
        return r;
      };
      W.renderBattle = carry(oldRender, wr);
      state.wrapped.render = true;
    }
    if (typeof W.battlePlay === "function") {
      var oldPlay = W.battlePlay;
      var wp = function (i) {
        if (typeof document === "undefined" || typeof battle === "undefined" || !battle || battle.over) return oldPlay.apply(this, arguments);
        var id = battle.hand && battle.hand[i];
        var c = (typeof CARDS !== "undefined" && id) ? CARDS[id] : null;
        if (!c) return oldPlay.apply(this, arguments);
        var before = snap();
        var btn = arguments[1] || findCard(i);
        var clone = btn && btn.cloneNode ? btn.cloneNode(true) : null;
        var r = oldPlay.apply(this, arguments);
        try { playFx(c, before, snap(), clone); } catch (e) {}
        return r;
      };
      W.battlePlay = HWHooks.chain("battlePlay", carry(oldPlay, wp), "bsWrapped");
      state.wrapped.play = true;
    }
    if (typeof W.battleEndTurn === "function") {
      var oldEnd = W.battleEndTurn;
      var we = function () {
        if (typeof document === "undefined" || typeof battle === "undefined" || !battle || battle.over) return oldEnd.apply(this, arguments);
        var before = snap();
        var r = oldEnd.apply(this, arguments);
        try { endFx(before, snap()); } catch (e) {}
        return r;
      };
      W.battleEndTurn = carry(oldEnd, we);
      state.wrapped.end = true;
    }
    if (typeof W.renderBattleResult === "function") {
      var oldResult = W.renderBattleResult;
      var wres = function () {
        var r = oldResult.apply(this, arguments);
        try { renderResult(); } catch (e) {}
        return r;
      };
      W.renderBattleResult = carry(oldResult, wres);
      state.wrapped.result = true;
    }
    if (typeof W.battleFinish === "function") {
      var oldFinish = W.battleFinish;
      var wf = function () {
        try { clearFx(); } catch (e) {}
        return oldFinish.apply(this, arguments);
      };
      W.battleFinish = carry(oldFinish, wf);
      state.wrapped.finish = true;
    }
    /* 禁林远征复用同一个 overlay，但不走本演出层：切换过去时撤掉标记 */
    if (W.HWRogue) {
      ["open", "start", "advance", "play", "endTurn"].forEach(function (k) {
        var f = W.HWRogue[k];
        if (typeof f !== "function" || f.__bsRogueGuard) return;
        var nf = function () {
          try {
            var wrap = document.getElementById("battleWrap");
            if (wrap) wrap.classList.remove("bs-on");
          } catch (e) {}
          return f.apply(this, arguments);
        };
        nf.__bsRogueGuard = true;
        W.HWRogue[k] = carry(f, nf);
      });
    }
  }

  install();
  W.BattleShow = {
    __installed: true,
    css: CSS,
    state: state,
    test: function () {
      return !!(state.wrapped.start && state.wrapped.render && state.wrapped.play &&
        state.wrapped.end && state.wrapped.result && state.wrapped.finish &&
        typeof document !== "undefined" && document.getElementById("battle-show-style"));
    }
  };
})();
