/* Hogwarts Life · 右上角常驻 HUD
 * 把「今日行动点 / 体力 / 魔力」常驻在画面右上角，头像用主角像素图（按学院）。
 * 纯增量：不改任何数值与判定，只在 renderHUD 时刷新显示。
 */
(function(){
"use strict";
if(window.__hwBattleHudLoaded)return;
window.__hwBattleHudLoaded=true;

var AVATAR={
  gryffindor:"assets/ui/player_pixel.png",
  slytherin :"assets/ui/player_slytherin.png",
  ravenclaw :"assets/ui/player_ravenclaw.png",
  hufflepuff:"assets/ui/player_hufflepuff.png"
};

function style(){
  if(document.getElementById("battleHudStyle"))return;
  var s=document.createElement("style");s.id="battleHudStyle";
  s.textContent=
   ".bhud{position:absolute;right:10px;top:10px;z-index:6;display:flex;align-items:center;gap:9px;"+
   " padding:7px 12px 7px 7px;border-radius:9px;pointer-events:none;"+
   " background:linear-gradient(135deg,rgba(14,20,36,.94),rgba(24,30,52,.9));"+
   " border:1px solid rgba(201,162,39,.55);box-shadow:0 4px 16px rgba(0,0,0,.45),inset 0 1px 0 rgba(255,235,180,.12)}"+
   ".bhud-ava{width:46px;height:46px;border-radius:7px;object-fit:contain;image-rendering:pixelated;"+
   " image-rendering:crisp-edges;background:rgba(8,12,22,.7);border:1px solid rgba(201,162,39,.4);flex:none}"+
   ".bhud-body{display:flex;flex-direction:column;gap:4px;min-width:132px}"+
   ".bhud-row{display:flex;align-items:center;gap:6px;font-size:11px;color:#e6d8b4;line-height:1}"+
   ".bhud-row .k{width:34px;color:#c9b98f;letter-spacing:1px;flex:none}"+
   ".bhud-bar{position:relative;flex:1;height:7px;border-radius:4px;background:rgba(0,0,0,.45);"+
   " border:1px solid rgba(201,162,39,.28);overflow:hidden}"+
   ".bhud-bar i{position:absolute;left:0;top:0;bottom:0;border-radius:4px;transition:width .25s}"+
   ".bhud-bar.ep i{background:linear-gradient(90deg,#c9a227,#f0d878)}"+
   ".bhud-bar.en i{background:linear-gradient(90deg,#b4472f,#e08a55)}"+
   ".bhud-bar.ma i{background:linear-gradient(90deg,#3f6fb5,#79b6e8)}"+
   ".bhud-row .v{width:48px;text-align:right;font-variant-numeric:tabular-nums;color:#f2e6c8;flex:none}"+
   ".bhud-foot{display:flex;justify-content:space-between;font-size:10px;color:#a99c80;letter-spacing:.5px;margin-top:1px}"+
   "@media(max-width:560px){.bhud{right:6px;top:6px;padding:5px 8px 5px 5px;gap:6px}.bhud-ava{width:36px;height:36px}.bhud-body{min-width:112px}.bhud-row{font-size:10px}.bhud-row .k{width:28px}.bhud-row .v{width:40px}}";
  document.head.appendChild(s);
}

function ensureDom(){
  var stage=document.querySelector("#s-game .stage")||document.getElementById("stage");
  if(!stage)return null;
  var box=document.getElementById("battleHud");
  if(box)return box;
  box=document.createElement("div");box.id="battleHud";box.className="bhud";
  box.innerHTML=
    "<img class='bhud-ava' id='bhudAva' alt=''>"+
    "<div class='bhud-body'>"+
      "<div class='bhud-row'><span class='k'>行动</span><span class='bhud-bar ep'><i id='bhudApBar'></i></span><span class='v' id='bhudAp'></span></div>"+
      "<div class='bhud-row'><span class='k'>体力</span><span class='bhud-bar en'><i id='bhudEnBar'></i></span><span class='v' id='bhudEn'></span></div>"+
      "<div class='bhud-row'><span class='k'>魔力</span><span class='bhud-bar ma'><i id='bhudMaBar'></i></span><span class='v' id='bhudMa'></span></div>"+
      "<div class='bhud-foot'><span id='bhudName'></span><span id='bhudDay'></span></div>"+
    "</div>";
  stage.appendChild(box);
  return box;
}

function pct(v){v=Number(v)||0;return Math.max(0,Math.min(100,v))}

function update(){
  var box=ensureDom();if(!box)return;
  try{
    /* core-data.js 用 let S / const PERIODS 声明：它们是全局词法绑定，不是 window 的属性。
       以前读 window.S 永远拿不到状态，HUD 建出来了却从不刷新——这是右上角不生效的根因。 */
    var cur=(typeof S!=="undefined")?S:((typeof window.S!=="undefined")?window.S:null);
    if(!cur)return;
    /* 头像：按学院取主角像素图 */
    var ava=box.querySelector("#bhudAva");
    var src=AVATAR[cur.house]||AVATAR.gryffindor;
    if(ava&&ava.getAttribute("src")!==src)ava.setAttribute("src",src);
    /* 行动点：今日剩余时段 = 总时段 - 今日已用 */
    var periods=(typeof PERIODS!=="undefined")?PERIODS:null;
    var total=(periods&&periods.length)?periods.length:5;
    var d=String(cur.day||1)+"-";
    var used=(Array.isArray(cur.done)?cur.done:[]).filter(function(k){return String(k).indexOf(d)===0}).length;
    var left=Math.max(0,total-used);
    var apBar=box.querySelector("#bhudApBar");
    if(apBar)apBar.style.width=(left/total*100)+"%";
    var ap=box.querySelector("#bhudAp");if(ap)ap.textContent=left+" / "+total;
    /* 体力 / 魔力 */
    var en=(cur.stats&&Number(cur.stats.energy))||0,ma=(cur.stats&&Number(cur.stats.mana))||0;
    var enBar=box.querySelector("#bhudEnBar");if(enBar)enBar.style.width=pct(en)+"%";
    var maBar=box.querySelector("#bhudMaBar");if(maBar)maBar.style.width=pct(ma)+"%";
    var enT=box.querySelector("#bhudEn");if(enT)enT.textContent=Math.round(en)+"/100";
    var maT=box.querySelector("#bhudMa");if(maT)maT.textContent=Math.round(ma)+"/100";
    /* 名字 / 天数 */
    var nm=box.querySelector("#bhudName");if(nm)nm.textContent=cur.name||"巫师";
    var dy=box.querySelector("#bhudDay");if(dy)dy.textContent="第 "+(cur.day||1)+" 天";
  }catch(e){HWSoft.warn("battle-hud",e)}
}

window.HWBattleHud={update:update,test:function(){return !!document.getElementById("battleHud")}};

/* 挂在 renderHUD 之后刷新；renderHUD 被多个模块包装，重复包装只做一次 */
function hook(){
  if(typeof window.renderHUD==="function"&&!window.renderHUD.__bhud){
    var old=window.renderHUD;
    var wrap=function(){var r=old.apply(this,arguments);try{update()}catch(e){HWSoft.warn("battle-hud",e)}return r};
    HWHooks.chain("renderHUD",wrap,"bhud");
  }
  update();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();hook()});
else{style();hook()}
})();
