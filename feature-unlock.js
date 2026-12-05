/* Hogwarts Life · 玩法发现解锁
 * 新增玩法不一开始就全开：走进对应地点探索时才「发现」，随后顶部才出现入口。
 * 统一状态 S.discoveries；纯增量：只包装 changeScene 与按钮可见性，不改任何玩法判定。
 */
(function(){
"use strict";
if(window.__hwFeatureUnlockLoaded)return;
window.__hwFeatureUnlockLoaded=true;

/* btn: 顶部按钮 id；scenes: 走到这些场景即发现；name/desc: 发现提示 */
const FEATURES=[
  {id:"quest",btn:"questNavButton",scenes:["hall","corridor","common"],name:"委托板",desc:"你在公告板前停下，发现上面贴着几张学生写的委托。"},
  {id:"rogue",btn:"rogueNavButton",scenes:["forest"],name:"禁林远征",desc:"林缘的守林人告诉你，禁林深处有一条可以一层层深入的路。"},
  /* manual：不能靠「走进场景」自动发现。无名之书必须在图书馆按 E 亲手翻过才拿到。 */
  {id:"book",btn:"bookNavButton",scenes:["library"],manual:true,name:"无名之书",desc:"你从书架最里排抽出了那本没有书名的旧书——它愿意让你重读那些故事。"},
  {id:"lore",btn:"loreNavButton",scenes:["hogsmeade","ollivanders_interior","malkin_interior","flourish_interior","gringotts_interior"],name:"店铺街",desc:"街边的招牌一块块亮起，你记住了这几条街上的店铺。"},
  {id:"gem",btn:"gemNavButton",scenes:["gringotts_interior","duelroom"],name:"宝石商",desc:"你听说古灵阁另有一处只收稀有宝石的柜台。"}
];

function FU_ensure(){
  if(!S)return null;
  if(!S.discoveries||typeof S.discoveries!=="object"||Array.isArray(S.discoveries))S.discoveries={};
  return S;
}
function FU_has(id){return !!(S&&S.discoveries&&S.discoveries[id])}
function FU_grant(id,why){
  const f=FEATURES.find(x=>x.id===id);FU_ensure();
  if(!S||!f||FU_has(id))return false;
  S.discoveries[id]=true;
  if(typeof addJournal==="function")addJournal("新玩法 · "+f.name,f.desc);
  if(typeof toast==="function")toast("发现新玩法 · "+f.name);
  FU_apply();
  if(typeof saveGame==="function")saveGame();
  return true;
}
function FU_apply(){
  FEATURES.forEach(f=>{
    const b=document.getElementById(f.btn);
    if(!b)return;
    const un=FU_has(f.id);
    b.classList.toggle("fu-locked",!un);
    b.setAttribute("aria-hidden",un?"false":"true");
    b.title=un?(b.dataset.fuTitle||f.name):("在"+f.scenes.map(s=>{const sc=(typeof SCENES!=="undefined")&&SCENES[s];return sc?sc.name:s}).join(" / ")+"探索后解锁 · "+f.name);
  });
}
function FU_checkScene(id){
  if(!S)return;
  FEATURES.forEach(f=>{if(!f.manual&&f.scenes.indexOf(id)>=0&&!FU_has(f.id))FU_grant(f.id,id)});
}
function FU_style(){
  if(document.getElementById("fuStyle"))return;
  const s=document.createElement("style");s.id="fuStyle";
  s.textContent=".btn.fu-locked{display:none!important}";
  document.head.appendChild(s);
}
function FU_install(){
  FU_style();
  FU_apply();
  const old=window.changeScene;
  if(old&&!old.__fu){
    const w=function changeScene(){const r=old.apply(this,arguments);if(r===false)return r;try{const id=arguments[0];FU_checkScene(id);FU_apply()}catch(e){HWSoft.warn("feature-unlock",e)}return r};
    HWHooks.chain("changeScene",w,"fu");
  }
  /* 重新渲染 HUD 时也同步一次可见性（读档、新游戏后） */
  const rh=window.renderHUD;
  if(rh&&!rh.__fu){
    const w=function renderHUD(){const r=rh.apply(this,arguments);try{if(S&&S.scene)FU_checkScene(S.scene);FU_apply()}catch(e){HWSoft.warn("feature-unlock",e)}return r};
    HWHooks.chain("renderHUD",w,"fu");
  }
  /* 玩家可能读档时已在对应场景：进入即补发现 */
  try{if(S&&S.scene)FU_checkScene(S.scene)}catch(e){HWSoft.warn("feature-unlock",e)}
}
FU_install();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){FU_apply();try{if(S&&S.scene)FU_checkScene(S.scene)}catch(e){HWSoft.warn("feature-unlock",e)}});
else{FU_apply();try{if(S&&S.scene)FU_checkScene(S.scene)}catch(e){HWSoft.warn("feature-unlock",e)}}

window.HWFeatureUnlock={
  features:FEATURES,ensure:FU_ensure,has:FU_has,grant:FU_grant,checkScene:FU_checkScene,apply:FU_apply,
  test:function(){
    return FEATURES.length===5&&FEATURES.every(f=>!!f.btn&&f.scenes.length>0)&&typeof FU_grant==="function";
  }
};
})();
