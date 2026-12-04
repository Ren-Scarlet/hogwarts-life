/* Hogwarts Life · 魔杖外观收藏
 * 魔杖外观只从「有分量的收获」获得：宝石兑换、支线任务奖励、禁林远征挑战奖励。
 * 每支外观提供适度的战斗相关加成（魔力/护盾/伤害/抽牌），不做数值膨胀。
 * 在玩家档案与背包里查看、切换；纯增量包装，不改既有函数体。
 */
(function(){
"use strict";
if(window.__hwWandLoaded)return;
window.__hwWandLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

/* src: gem=宝石兑换 quest=任务奖励 rogue=禁林远征奖励
 * fx: dmg=每张攻击咒额外伤害 block=每场决斗开场护盾 mana=决斗魔力上限+1 draw=开场多抽1张 */
const WANDS=[
 {id:"time",name:"时间之杖",img:A("wand_time.jpg"),src:"gem",price:12,en:"TIME TURNER",fx:{draw:1},desc:"杖身像一小截倒转的沙漏。握着它时，开场能多看一张牌。"},
 {id:"dragon",name:"龙骑士",img:A("wand_dragon.jpg"),src:"rogue",en:"DRAGON RIDER",fx:{dmg:2},desc:"据说是从龙焰里取出的材料。攻击咒更灼人，每张多 2 点伤害。"},
 {id:"duelmaster",name:"决斗大师",img:A("wand_duelmaster.jpg"),src:"gem",price:15,en:"DUEL MASTER",fx:{dmg:2,block:3},desc:"专为决斗打磨的魔杖。每张攻击咒 +2 伤害，开局自带 3 点护盾。"},
 {id:"auror",name:"傲罗",img:A("wand_auror.jpg"),src:"quest",en:"AUROR",fx:{block:4},desc:"傲罗们偏爱的硬木长杖。开场护盾 +4，先站稳再出招。"},
 {id:"guide",name:"不凡指引者",img:A("wand_guide.jpg"),src:"gem",price:10,en:"THE GUIDE",fx:{draw:1},desc:"杖尖总指向你还没走过的地方。开场多抽 1 张牌。"},
 {id:"thunder",name:"雷羽回环",img:A("wand_thunder.jpg"),src:"rogue",en:"THUNDER FEATHER",fx:{dmg:3},desc:"雷鸟尾羽嵌进杖芯。攻击咒 +3 伤害，代价是护盾薄一些。"},
 {id:"serenity",name:"静谧",img:A("wand_serenity.jpg"),src:"gem",price:8,en:"SERENITY",fx:{block:2},desc:"天鹅绒般安静的短杖。开场护盾 +2，适合稳扎稳打。"},
 {id:"silent",name:"无言",img:A("wand_silent.jpg"),src:"quest",en:"SILENCE",fx:{dmg:1,draw:1},desc:"从不出声的黑檀木杖。攻击咒 +1 伤害，开场多抽 1 张牌。"},
 {id:"wind",name:"语风",img:A("wand_wind.jpg"),src:"gem",price:9,en:"WHISPER WIND",fx:{draw:1},desc:"挥动时有风声低语。开场多抽 1 张牌。"},
 {id:"poet",name:"吟梦诗人",img:A("wand_poet.jpg"),src:"quest",en:"DREAM POET",fx:{block:3},desc:"适合在壁炉边写诗的杖。开场护盾 +3。"},
 {id:"umbrella",name:"粉红雨伞",img:A("wand_umbrella.jpg"),src:"rogue",en:"PINK UMBRELLA",fx:{dmg:1,block:2},desc:"看着不像魔杖，却很好用。攻击咒 +1，开场护盾 +2。"}
];
const BY_ID={};WANDS.forEach(w=>BY_ID[w.id]=w);
/* 任务/远征奖励对应关系：完成指定支线、或远征通关学年时授予 */
const QUEST_REWARD={bludger_strike:"auror",duel_circle:"silent",mooncalf:"poet"};
const ROGUE_REWARD={2:"dragon",4:"thunder",6:"umbrella"};

function ensure(){
 if(!S)return null;
 if(!S.wands||typeof S.wands!=="object")S.wands={owned:[],active:null};
 if(!Array.isArray(S.wands.owned))S.wands.owned=[];
 return S.wands;
}
function owns(id){const w=ensure();return !!w&&w.owned.indexOf(id)>=0}
function grant(id,why){
 const w=BY_ID[id];if(!w)return false;
 const st=ensure();if(!st)return false;
 if(st.owned.indexOf(id)>=0)return false;
 st.owned.push(id);
 if(!st.active)st.active=id;
 if(typeof addJournal==="function")addJournal("魔杖外观","获得「"+w.name+"」外观"+(why?"（"+why+"）":"")+"。可在档案里查看与切换。");
 if(typeof toast==="function")toast("获得魔杖外观 · "+w.name);
 if(typeof saveGame==="function")saveGame();
 if(typeof renderHUD==="function")renderHUD();
 return true;
}
function active(){
 const st=ensure();if(!st)return null;
 return (st.active&&BY_ID[st.active]&&st.owned.indexOf(st.active)>=0)?BY_ID[st.active]:null;
}
function setActive(id){
 const st=ensure();if(!st||!owns(id))return false;
 st.active=id;
 if(typeof addJournal==="function")addJournal("魔杖外观","换上了「"+BY_ID[id].name+"」外观。");
 if(typeof saveGame==="function")saveGame();if(typeof renderHUD==="function")renderHUD();
 return true;
}
function fx(){const w=active();return w?(w.fx||{}):{}}

/* ---------- 战斗加成：包装 startBattle / battlePlay ---------- */
function installBattle(){
 if(typeof window.startBattle!=="function"||window.startBattle.__wandWrapped)return;
 const oldStart=window.startBattle;
 const ws=function startBattle(kind,a){
  const r=oldStart.apply(this,arguments);
  try{
   const f=fx();
   if(typeof battle!=="undefined"&&battle&&battle.me){
    if(f.block)battle.me.block=(battle.me.block||0)+f.block;
    if(f.mana){battle.me.maxmana=(battle.me.maxmana||3)+f.mana;battle.me.mana=battle.me.maxmana}
    if(f.draw&&typeof drawCards==="function")drawCards(f.draw);
    if(f.dmg)battle.__wandDmg=f.dmg;
    blog("魔杖「"+(active()?active().name:"")+"」生效"+(f.dmg?" · 攻击咒 +"+f.dmg+" 伤害":"")+(f.block?" · 护盾 +"+f.block:"")+(f.draw?" · 多抽 "+f.draw+" 张":"")+"。");
    if(typeof renderBattle==="function")renderBattle();
   }
  }catch(e){HWSoft.warn("wand-appearance",e)}
  return r;
 };
 HWHooks.chain("startBattle",ws,"wandWrapped");

 if(typeof window.battlePlay!=="function"||window.battlePlay.__wandWrapped)return;
 const oldPlay=window.battlePlay;
 const wp=function battlePlay(i){
  try{
   if(typeof battle!=="undefined"&&battle&&battle.__wandDmg){
    const id=battle.hand&&battle.hand[i],c=(typeof CARDS!=="undefined"&&id)?CARDS[id]:null;
    if(c&&c.type==="attack"&&c.dmg&&battle.enemy){
     battle.enemy.hp-=battle.__wandDmg;
     blog("「"+active().name+"」的杖锋追加 "+battle.__wandDmg+" 点伤害。",true);
     if(battle.enemy.hp<=0){battle.enemy.hp=0;battle.over=true;battle.win=true;if(typeof renderBattleResult==="function"){renderBattleResult();return}}
    }
   }
  }catch(e){HWSoft.warn("wand-appearance",e)}
  const r=oldPlay.apply(this,arguments);
  if(typeof renderBattle==="function")renderBattle();
  return r;
 };
 HWHooks.chain("battlePlay",wp,"wandWrapped");
}

/* ---------- 奖励钩子：支线完成任务、禁林远征通关 ---------- */
function installRewards(){
 if(window.HWSideQuests&&typeof window.HWSideQuests.finish==="function"&&!window.HWSideQuests.__wandWrapped){
  const old=window.HWSideQuests.finish;
  const w=function(id){const r=old.apply(this,arguments);if(QUEST_REWARD[id])grant(QUEST_REWARD[id],"支线奖励");return r};
  w.__wandWrapped=true;window.HWSideQuests.finish=w;
 }
 if(window.HWRogue&&typeof window.HWRogue.end==="function"&&!window.HWRogue.__wandWrapped){
  const oldE=window.HWRogue.end;
  const we=function(reason){const r=oldE.apply(this,arguments);if(reason==="通关"){const yr=S&&S.year||1;if(ROGUE_REWARD[yr])grant(ROGUE_REWARD[yr],"禁林远征通关")}return r};
  we.__wandWrapped=true;window.HWRogue.end=we;window.HWRogue.__wandWrapped=true;
 }
}

/* ---------- 查看面板 ---------- */
function style(){
 if(document.getElementById("wandStyle"))return;
 const s=document.createElement("style");s.id="wandStyle";s.textContent=[
  ".modal.wd-modal{max-width:min(900px,94vw)!important;width:100%!important;max-height:92vh!important}",
  ".wd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:9px;margin-top:8px}",
  ".wd-card{border:1px solid rgba(109,74,37,.3);border-radius:5px;overflow:hidden;background:rgba(255,250,236,.55);text-align:left;padding:0;cursor:pointer;transition:.15s}",
  ".wd-card:hover{border-color:#b8892b;transform:translateY(-2px)}",
  ".wd-card img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover}",
  ".wd-card .wd-cap{padding:6px 8px;font-size:12px;color:#3b2b1d;line-height:1.5}",
  ".wd-card .wd-cap b{display:block;font-size:13px}",
  ".wd-card .wd-cap small{display:block;color:#6b5334}",
  ".wd-card.wd-on{border:2px solid #b8892b;box-shadow:0 0 0 2px rgba(184,137,43,.2)}",
  ".wd-card.wd-lock{filter:grayscale(1) brightness(.55);cursor:default}",
  ".wd-cur{margin:8px 0;padding:8px 10px;border:1px dashed rgba(109,74,37,.4);border-radius:4px;background:rgba(184,137,43,.1);font-size:13px;color:#4b3520}",
  ".wd-cur img{width:100%;max-height:170px;object-fit:contain;border-radius:4px;display:block;margin-top:6px}",
  ".wd-src{display:inline-block;font-size:10px;padding:1px 6px;border-radius:8px;background:rgba(184,137,43,.18);color:#6b3f16;margin-left:5px}"
 ].join("\n");
 document.head.appendChild(s);
}
function sourceLabel(w){return w.src==="gem"?"宝石兑换":w.src==="quest"?"任务奖励":"禁林远征"}
function panel(){
 style();if(typeof showModal!=="function")return;
 const st=ensure();
 if(!S){showModal("魔杖外观","先开始学年，才能收集魔杖。");return}
 const cur=active();
 let h="<p class='lead'>魔杖外观只从有分量的收获里来：宝石兑换、支线任务、禁林远征。每支都有适度的战斗加成，随时可以切换。</p>";
 h+="<div class='wd-cur'><b>当前："+(cur?cur.name:"初始魔杖（无加成）")+"</b>"+(cur?" · "+fxText(cur):"")+(cur?"<img src='"+cur.img+"' alt='"+cur.name+"'>":"")+"</div>";
 h+="<div class='wd-grid'>";
 WANDS.forEach(w=>{
  const owned=st.owned.indexOf(w.id)>=0,on=st.active===w.id;
  h+="<div class='wd-card"+(on?" wd-on":"")+(owned?"":" wd-lock")+"'>"+
    "<img src='"+w.img+"' alt='"+w.name+"'>"+
    "<div class='wd-cap'><b>"+w.name+"</b><small>"+w.en+"</small>"+
    "<small>"+fxText(w)+"</small><small><span class='wd-src'>"+sourceLabel(w)+"</span>"+(owned?(on?" · 使用中":" · <a href='#' onclick='HWWands.set(\""+w.id+"\");return false'>切换</a>"):(w.src==="gem"?" · "+w.price+" 宝石":" · 尚未获得"))+"</small></div></div>";
 });
 h+="</div><p class='small' style='margin-top:9px'>宝石兑换请到宝石商；完成标记支线或通关对应学年的禁林远征也会直接解锁外观。</p>";
 showModal("魔杖外观 · 收藏",h);
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("wd-modal");box.scrollTop=0}
}
function fxText(w){
 const f=w.fx||{},a=[];
 if(f.dmg)a.push("攻击咒 +"+f.dmg+" 伤害");
 if(f.block)a.push("开场护盾 +"+f.block);
 if(f.draw)a.push("开场多抽 "+f.draw+" 张");
 if(f.mana)a.push("魔力上限 +"+f.mana);
 return a.join(" · ")||"外观收藏";
}
function set(id){if(setActive(id)){panel();if(typeof renderHUD==="function")renderHUD()}}

/* ---------- 宝石商兑换：包装 HWGems.shop ---------- */
function installGemShop(){
 if(!window.HWGems||typeof window.HWGems.shop!=="function"||window.HWGems.__wandWrapped)return;
 const old=window.HWGems.shop;
 const w=function(){
  const r=old.apply(this,arguments);
  try{
   const st=ensure(),box=document.querySelector("#modalBg .modal .gm-grid");
   if(box){
    const gem=WANDS.filter(x=>x.src==="gem"&&st.owned.indexOf(x.id)<0);
    if(gem.length){
     const wrap=document.createElement("div");wrap.className="gm-exchange";wrap.style.marginTop="12px";
     wrap.innerHTML="<b>魔杖外观 · 宝石兑换</b><div class='small'>外观会加成一点点战斗能力，可在档案里查看与切换。</div>"+
      "<div class='gm-exrow'>"+gem.map(x=>"<button class='btn sm "+(S.gems<x.price?"ghost":"")+"' onclick='HWWands.buy(\""+x.id+"\")' "+(S.gems<x.price?"disabled":"")+">"+x.name+" · "+x.price+" 宝石</button>").join("")+"</div>";
     box.parentNode.appendChild(wrap);
    }
   }
  }catch(e){HWSoft.warn("wand-appearance",e)}
  return r;
 };
 w.__wandWrapped=true;window.HWGems.shop=w;window.HWGems.__wandWrapped=true;
}
function buy(id){
 const w=BY_ID[id];if(!w||w.src!=="gem")return;
 if(owns(id)){toast("已经有了这支魔杖");return}
 if(!window.HWGems||typeof window.HWGems.spend!=="function")return;
 if(!window.HWGems.spend(w.price)){toast("宝石不够");return}
 grant(id,"宝石兑换");
 if(typeof window.HWGems.shop==="function")window.HWGems.shop();
}

/* ---------- 档案/背包入口 ---------- */
function bindNav(){
 const ref=document.getElementById("gemNavButton")||document.getElementById("rogueNavButton");
 if(!ref||document.getElementById("wandNavButton"))return;
 const b=document.createElement("button");b.id="wandNavButton";b.className="btn ghost sm";b.textContent="魔杖";b.title="魔杖外观 · 收藏与切换";
 b.onclick=panel;
 ref.parentNode.insertBefore(b,ref);
}

installBattle();
installRewards();
installGemShop();
style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();

window.HWWands={
 wands:WANDS,ensure:ensure,owns:owns,grant:grant,active:active,set:setActive,
 panel:panel,buy:buy,fx:fx,
 test:function(){
  const shaped=WANDS.length===11&&WANDS.every(w=>w.id&&w.name&&w.img&&w.fx&&w.src);
  const srcs={gem:WANDS.filter(w=>w.src==="gem").length,quest:WANDS.filter(w=>w.src==="quest").length,rogue:WANDS.filter(w=>w.src==="rogue").length};
  /* 战斗包装可能被后加载的音乐模块再套一层，标记被遮住；改为验证链里存在外观加成行为 */
  let battleHook=false;
  try{
    const keep=S;S=freshState("魔杖钩子自检");
    /* 本段只测外观加成，按已学会咒语的状态准备，避开咒语门禁 */
    S.flags=S.flags||{};S.flags.year1BasicSpellsUnlocked=true;
    grant("serenity","自检");setActive("serenity");
    if(typeof window.startBattle==="function"){
      const oldSM=window.showModal;window.showModal=function(){};
      window.startBattle("newbie");
      battleHook=!!(typeof battle!=="undefined"&&battle&&battle.me&&battle.me.block>=2);
      if(typeof forceCloseModal==="function")forceCloseModal();
      window.showModal=oldSM;
    }
    S=keep;
  }catch(e){battleHook=false}
  return shaped&&srcs.gem>=4&&srcs.quest>=3&&srcs.rogue>=3&&!!document.getElementById("wandNavButton")&&battleHook;
 }
};
})();
