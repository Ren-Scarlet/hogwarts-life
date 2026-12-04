/* Hogwarts Life · 游戏画面里的地点入场
 * 进入场景时，在游戏画面（canvas stage）上短暂呈现一扇“门”与地点名，
 * 参考对角巷门上写着 DIAGON ALLEY / 对角巷的感觉；不弹窗、不拦路、不改剧情。
 */
(function(){
"use strict";
if(window.__hwSceneEntryLoaded)return;
window.__hwSceneEntryLoaded=true;

const EN={
  diagon:"DIAGON ALLEY",platform:"PLATFORM 9¾",train:"HOGWARTS EXPRESS",
  hall:"GREAT HALL",common:"COMMON ROOM",dorm:"DORMITORY",library:"LIBRARY",
  classroom:"CLASSROOM",courtyard:"COURTYARD",quidditch:"QUIDDITCH PITCH",
  forest:"FORBIDDEN FOREST",entrance:"MARBLE ENTRANCE",staircase:"GRAND STAIRCASE",
  corridor:"PORTRAIT CORRIDOR",hogsmeade:"HOGSMEADE",duelroom:"DUELING CLUB",
  potions:"POTIONS CLASSROOM",divination:"DIVINATION TOWER",greenhouse:"GREENHOUSE",
  headmaster:"HEADMASTER'S OFFICE",bathroom:"GIRLS' BATHROOM",charms:"CHARMS CLASS",
  chess:"WIZARD'S CHESS",trophy:"TROPHY ROOM",armory:"ARMORY",archive:"ARCHIVE",
  owlery:"OWLERY",roomreq:"ROOM OF REQUIREMENT"
};
/* 入口门不套地图截图：地图只作场景底图，门牌保持干净的深木+金边，
   否则整张街景被裁成一条横幅盖在门口，和画出来的店门完全对不上。 */
let closeTimer=null;

function SE_style(){
  if(document.getElementById("seStyle"))return;
  const s=document.createElement("style");s.id="seStyle";
  s.textContent=[
    ".stage{position:relative}",
    ".se-intro{position:absolute;inset:0;z-index:4;display:flex;align-items:center;justify-content:center;",
    "  background:radial-gradient(ellipse at 50% 42%,rgba(12,10,8,.42) 0%,rgba(6,7,12,.86) 72%);",
    "  opacity:0;visibility:hidden;transition:opacity .35s ease,visibility .35s;pointer-events:none}",
    ".se-intro.on{opacity:1;visibility:visible}",
    ".se-door{position:relative;width:min(78%,560px);padding:30px 24px 24px;text-align:center;",
    "  background:linear-gradient(180deg,rgba(59,43,29,.92),rgba(23,18,14,.96));",
    "  border:7px solid #6d4c2d;border-radius:3px;",
    "  box-shadow:inset 0 0 0 1px rgba(215,180,105,.55),inset 0 0 70px rgba(0,0,0,.75),0 20px 60px rgba(0,0,0,.7);",
    "  transform:translateY(8px) scale(.98);transition:transform .45s ease}",
    ".se-intro.on .se-door{transform:none}",
    ".se-door:before{content:'';position:absolute;inset:9px;border:1px solid rgba(201,162,39,.42);pointer-events:none}",
    ".se-door:after{content:'';position:absolute;inset:9px;pointer-events:none;background:",
    "  linear-gradient(90deg,transparent 31%,rgba(58,38,22,.62) 32%,rgba(58,38,22,.62) 34%,transparent 35%,",
    "  transparent 65%,rgba(58,38,22,.62) 66%,rgba(58,38,22,.62) 68%,transparent 69%)}",
    ".se-en,.se-cn,.se-sub,.se-go{position:relative;z-index:1}",
    ".se-en{font-size:11px;letter-spacing:.48em;color:#f1dfb4;text-shadow:0 0 16px rgba(255,220,140,.6);white-space:nowrap}",
    ".se-cn{margin:9px 0 4px;font-family:'Songti SC','SimSun',Georgia,serif;font-size:44px;letter-spacing:.16em;",
    "  font-weight:bold;color:#ffd76b;text-shadow:0 2px 0 #6b4610,0 4px 12px rgba(0,0,0,.7),0 0 28px rgba(255,205,90,.5);white-space:nowrap}",
    ".se-sub{font-size:11.5px;letter-spacing:1.5px;color:#d4c19a;line-height:1.7;max-width:440px;margin:0 auto}",
    ".se-go{display:inline-block;margin-top:14px;padding:5px 22px;font-size:12px;letter-spacing:4px;color:#fff0c8;",
    "  border:1px solid rgba(201,162,39,.72);border-radius:2px;background:rgba(24,17,12,.72);pointer-events:auto;cursor:pointer}",
    "@media(max-width:620px){.se-door{width:90%;padding:22px 12px 18px}.se-cn{font-size:30px}.se-en{font-size:9px;letter-spacing:.3em}}"
  ].join("\n");
  document.head.appendChild(s);
}
function SE_hint(sc){
  if(!sc||!sc.hint)return "点击地面走动 · 靠近标记按 E 互动";
  const v=typeof sc.hint==="function"?sc.hint():sc.hint;
  return String(v||"点击地面走动 · 靠近标记按 E 互动");
}
function SE_show(id){
  if(!S||!id)return;
  if(!document.getElementById("s-game")||!document.getElementById("s-game").classList.contains("on"))return;
  const sc=(typeof SCENES!=="undefined")?SCENES[id]:null;
  if(!sc)return;
  SE_style();
  let wrap=document.getElementById("sceneIntro");
  if(!wrap){
    wrap=document.createElement("div");wrap.id="sceneIntro";wrap.className="se-intro";
    const stage=document.querySelector(".stage");
    if(!stage)return;
    stage.appendChild(wrap);
  }
  const name=String(sc.name||"霍格沃茨");
  const en=EN[id]||"HOGWARTS";
  wrap.innerHTML="<div class='se-door'><div class='se-en'>"+en+"</div>"+
    "<div class='se-cn'>"+name+"</div><div class='se-sub'>"+SE_hint(sc)+"</div>"+
    "<button class='se-go' type='button'>进入</button></div>";
  wrap.classList.add("on");
  wrap.onclick=function(){wrap.classList.remove("on")};
  if(closeTimer)clearTimeout(closeTimer);
  closeTimer=setTimeout(function(){wrap.classList.remove("on")},1900);
}
function SE_install(){
  const old=window.changeScene;
  if(typeof old!=="function"||old.__seWrapped)return;
  const w=function changeScene(id,silent){
    const r=old.apply(this,arguments);
    if(!silent)SE_show(id);
    return r;
  };
  w.__seWrapped=true;
  window.changeScene=w;
}
SE_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",SE_install);
else SE_install();

window.HWSceneEntry={
  show:SE_show,words:EN,
  /* 保留接口，恒为 null：入口门不再套任何地图背景图 */
  mapFor:function(id){return null},
  test:function(){
    const s=document.getElementById("seStyle");
    return !!s&&s.textContent.indexOf("se-cn")>=0&&s.textContent.indexOf("se-door")>=0&&
      typeof SE_show==="function"&&EN.diagon==="DIAGON ALLEY"&&
      !!(window.changeScene&&window.changeScene.__seWrapped);
  }
};
})();
