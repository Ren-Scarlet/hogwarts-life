/* Hogwarts Life · 宝石系统
 * 宝石是与加隆分开的稀有货币：只从「有分量的玩法」产出，能买稀有品，也能按固定汇率兑成加隆。
 * 纯增量：不改任何既有函数，用包装把产出挂到现有玩法结算点。
 */
(function(){
"use strict";
if(window.__hwGemSystemLoaded)return;
window.__hwGemSystemLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

/* ---------- 状态：旧存档自动补 gems 字段 ---------- */
function G_ensure(){
  if(!S)return null;
  if(typeof S.gems!=="number"||!isFinite(S.gems)||S.gems<0)S.gems=0;
  if(!S.gemDaily||typeof S.gemDaily!=="object")S.gemDaily={day:0,earned:0,exchanged:0};
  if(S.gemDaily.day!==S.day){S.gemDaily={day:S.day,earned:0,exchanged:0}}
  return S;
}
function G_gain(n,why){
  G_ensure();if(!S||!n||n<=0)return 0;
  n=Math.floor(n);
  /* 每日产出软上限 12，避免刷玩法把宝石堆爆；超过部分折成加隆 */
  const cap=12,left=Math.max(0,cap-(S.gemDaily.earned||0));
  const got=Math.min(n,left),extra=n-got;
  S.gems=(S.gems||0)+got;S.gemDaily.earned=(S.gemDaily.earned||0)+got;
  if(extra>0)S.gold=(S.gold||0)+extra*3;
  if(typeof addJournal==="function"&&why)addJournal("宝石","获得 "+got+" 枚宝石（"+why+"）"+(extra?"，超出每日上限的 "+extra+" 枚折成 "+(extra*3)+" 加隆":""));
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  return got;
}
function G_spend(n){
  G_ensure();if(!S||S.gems<(n||0))return false;
  S.gems-=n;if(typeof saveGame==="function")saveGame();if(typeof renderHUD==="function")renderHUD();return true;
}

/* ---------- 商品：只收宝石，和加隆商店分开 ---------- */
const GOODS=[
  {id:"phoenix_feather",name:"凤凰尾羽",price:6,icon:"✦",desc:"一小片带着余温的尾羽。决斗或远征濒临失败时，会自动替你挡下一次致命打击。",limit:3},
  {id:"memory_ball",name:"记忆球",price:3,icon:"◉",desc:"把一段记忆封进玻璃球。使用后立刻恢复 24 点魔力。",limit:99},
  {id:"luck_draught",name:"福灵剂",price:8,icon:"☘",desc:"真正的幸运药水。喝下后下一次课堂检定或决斗判定获得明显加成。",limit:5},
  {id:"weekly_planner",name:"活页记事簿",price:4,icon:"▤",desc:"会自动把没做完的委托圈出来。购买后当天所有委托进度额外 +1。",limit:1},
  {id:"owl_express",name:"猫头鹰快递券",price:2,icon:"✉",desc:"一张预付邮资的猫头鹰券。使用后立刻恢复 18 点体力。",limit:99},
  {id:"ancient_rune",name:"古代如尼文拓片",price:10,icon:"ᚱ",desc:"拓自禁书区禁止学生触碰的石碑。永久提升 2 点洞察。",limit:2}
];
function G_bought(id){return ((S&&S.gemBought&&S.gemBought[id])||0)}
function G_shop(){
  G_ensure();if(!S){if(typeof showModal==="function")showModal("宝石商","先开始学年，才能使用宝石。");return}
  let h="<p class='lead'>宝石不比加隆常见。它只从真正有分量的收获里来——远征通关、委托交付、地下决斗和稀有的隐藏发现。</p>";
  h+="<div class='gm-wallet'><img src='"+A("gem.png")+"' alt=''> 持有 <b>"+S.gems+"</b> 枚宝石 <span class='small'>今日已获得 "+(S.gemDaily.earned||0)+"/12</span> <span class='small'>加隆 "+S.gold+"</span></div>";
  h+="<div class='gm-grid'>";
  GOODS.forEach(g=>{
    const n=G_bought(g.id),sold=n>=g.limit,fail=S.gems<g.price;
    h+="<div class='gm-item'><div class='gm-ic'>"+g.icon+"</div><div class='gm-tx'><b>"+g.name+"</b><div class='small'>"+g.desc+"</div><div class='small'>已购 "+n+" / "+g.limit+"</div></div>"+
      "<button class='btn sm "+(fail||sold?"ghost":"")+"' onclick='HWGems.buy(\""+g.id+"\")' "+(sold||fail?"disabled":"")+">"+((sold?"已满":fail?"宝石不足":"<img class='gm-price' src='"+A("gem.png")+"' alt=''> "+g.price))+"</button></div>";
  });
  h+="</div>";
  const used=(S.gemDaily.exchanged||0);
  h+="<div class='gm-exchange'><b>古灵阁 · 宝石兑换</b><div class='small'>宝石换加隆：1 枚 = 12 加隆，每天最多 3 次（今日 "+used+"/3）。加隆换宝石：40 加隆 = 1 枚，每天最多 2 次，防止用加隆刷宝石。</div>"+
    "<div class='gm-exrow'><button class='btn sm ghost' onclick='HWGems.toGold()' "+(S.gems<1||used>=3?"disabled":"")+">1 宝石 → 12 加隆</button>"+
    "<button class='btn sm ghost' onclick='HWGems.toGem()' "+(S.gold<40||used>=4?"disabled":"")+">40 加隆 → 1 宝石</button></div></div>";
  h+="<p class='small' style='margin-top:10px'>买到的东西会进背包；福灵剂、记忆球这类消耗品在背包里使用。</p>";
  if(typeof showModal==="function")showModal("宝石商 · 稀有物交换",h);
}
function G_buy(id){
  G_ensure();if(!S)return;
  const g=GOODS.find(x=>x.id===id);if(!g)return;
  if(G_bought(id)>=g.limit){if(typeof toast==="function")toast("这件东西已经买满或只能买一次");return}
  if(!G_spend(g.price)){if(typeof toast==="function")toast("宝石不够");return}
  if(!S.gemBought||typeof S.gemBought!=="object")S.gemBought={};
  S.gemBought[id]=G_bought(id)+1;
  if(!Array.isArray(S.items))S.items=[];
  S.items.push(g.name);
  if(g.id==="ancient_rune"&&typeof mod==="function")mod("insight",2);
  if(typeof addJournal==="function")addJournal("宝石商","用 "+g.price+" 枚宝石换到了"+g.name+"。");
  if(typeof toast==="function")toast("已获得 "+g.name);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  G_shop();
}
function G_toGold(){
  G_ensure();if(!S||S.gems<1||(S.gemDaily.exchanged||0)>=3)return;
  S.gems--;S.gold=(S.gold||0)+12;S.gemDaily.exchanged=(S.gemDaily.exchanged||0)+1;
  if(typeof addJournal==="function")addJournal("古灵阁","把 1 枚宝石兑成了 12 加隆。");
  if(typeof saveGame==="function")saveGame();if(typeof renderHUD==="function")renderHUD();G_shop();
}
function G_toGem(){
  G_ensure();if(!S||S.gold<40||(S.gemDaily.exchanged||0)>=4)return;
  S.gold-=40;S.gems=(S.gems||0)+1;S.gemDaily.exchanged=(S.gemDaily.exchanged||0)+1;
  if(typeof addJournal==="function")addJournal("古灵阁","用 40 加隆兑了 1 枚宝石。");
  if(typeof saveGame==="function")saveGame();if(typeof renderHUD==="function")renderHUD();G_shop();
}

/* ---------- 背包里使用消耗品 ---------- */
function G_use(name){
  G_ensure();if(!S||!Array.isArray(S.items))return false;
  const i=S.items.indexOf(name);if(i<0)return false;
  if(name==="记忆球"){S.items.splice(i,1);S.stats.mana=Math.min(100,(S.stats.mana||0)+24);if(typeof toast==="function")toast("魔力恢复 24 点");return true}
  if(name==="猫头鹰快递券"){S.items.splice(i,1);S.stats.energy=Math.min(100,(S.stats.energy||0)+18);if(typeof toast==="function")toast("体力恢复 18 点");return true}
  if(name==="福灵剂"){S.items.splice(i,1);S.flags.luck=(S.flags.luck||0)+1;if(typeof toast==="function")toast("福灵剂已生效：下一次判定获得加成");return true}
  return false;
}

/* ---------- HUD：把宝石显示接到金币旁边 ---------- */
function G_bindHud(){
  const gold=document.getElementById("hudGold");if(!gold||document.getElementById("hudGem"))return;
  const s=document.createElement("span");s.id="hudGem";s.className="gm-hud";
  s.style.cssText="margin-left:10px;display:inline-flex;align-items:center;gap:3px";
  gold.parentNode.insertBefore(s,gold.nextSibling);
  G_refreshHud();
  const old=window.renderHUD;
  if(old&&!old.__gem){
    const w=function(){const r=old.apply(this,arguments);G_refreshHud();return r};HWHooks.chain("renderHUD",w,"gem");
  }
}
function G_refreshHud(){
  const el=document.getElementById("hudGem");if(!el)return;
  if(!S){el.innerHTML="";return}
  el.innerHTML="<img src='"+A("gem.png")+"' alt='' style='width:15px;height:15px;object-fit:contain'> "+(S.gems||0)+" 宝石";
}
function G_bindNav(){
  const ref=document.getElementById("rogueNavButton")||document.getElementById("questNavButton");
  if(!ref||document.getElementById("gemNavButton"))return;
  const b=document.createElement("button");b.id="gemNavButton";b.className="btn ghost sm";b.textContent="宝石";b.title="宝石商店 · 稀有物兑换";
  b.onclick=G_shop;ref.insertAdjacentElement("afterend",b);
}

/* ---------- 产出：挂在既有玩法的结算点上 ---------- */
function G_wrapApi(obj,key,fn){
  if(!obj||typeof obj[key]!=="function"||obj[key].__gem)return;
  const old=obj[key];
  const w=function(){const r=old.apply(this,arguments);try{fn(r,arguments)}catch(e){HWSoft.warn("gem-system",e)}return r};
  w.__gem=true;obj[key]=w;
}
function G_installYields(){
  /* 远征：每通过一层给 1 枚，通关整段额外 2 枚 */
  G_wrapApi(window.HWRogue,"advance",function(){G_gain(1,"禁林远征通过一层")});
  G_wrapApi(window.HWRogue,"end",function(r){if(r&&r.win)G_gain(2,"禁林远征通关")});
  /* 委托：交付一件给 1 枚 */
  G_wrapApi(window.HWQuests,"turnIn",function(r){if(r!==false)G_gain(1,"完成 NPC 委托")});
  /* 隐藏发现：首次发现给 1 枚 */
  G_wrapApi(window.HWWorldExpansion,"placeHidden",function(){G_gain(1,"地点隐藏发现")});
  /* 决斗获胜：包装全局战斗结算（若存在） */
  G_wrapApi(window,"battleWin",function(){G_gain(1,"决斗获胜")});
}
function G_style(){
  if(document.getElementById("gemStyle"))return;
  const s=document.createElement("style");s.id="gemStyle";s.textContent=
    ".gm-wallet{display:flex;align-items:center;gap:6px;padding:8px 11px;margin:8px 0;border:1px solid rgba(109,74,37,.3);border-radius:4px;background:rgba(255,255,255,.3);font-size:13px;color:#4b3520}"+
    ".gm-wallet img{width:22px;height:22px;object-fit:contain}.gm-wallet b{color:#7c2f20;font-size:16px}"+
    ".gm-grid{display:grid;gap:6px}"+
    ".gm-item{display:flex;align-items:center;gap:10px;padding:8px 10px;border:1px solid rgba(109,74,37,.22);border-radius:4px;background:rgba(255,255,255,.24)}"+
    ".gm-ic{flex:0 0 34px;height:34px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:linear-gradient(180deg,#c9a227,#7c5418);color:#fff4d6;font-size:18px}"+
    ".gm-tx{flex:1;font-size:12.5px;color:#4b3520;line-height:1.55}.gm-tx b{font-size:13.5px;color:#3b2b1d}"+
    ".gm-price{width:14px;height:14px;object-fit:contain;vertical-align:-2px}"+
    ".gm-exchange{margin-top:12px;padding:10px 12px;border:1px dashed rgba(109,74,37,.35);border-radius:4px;background:rgba(184,137,43,.1);font-size:12.5px;color:#4b3520;line-height:1.7}"+
    ".gm-exrow{display:flex;gap:7px;margin-top:7px;flex-wrap:wrap}";
  document.head.appendChild(s);
}

G_style();
G_bindHud();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){G_bindNav();G_installYields();G_refreshHud()});
else{G_bindNav();G_installYields();G_refreshHud()}

window.HWGems={
  goods:GOODS,ensure:G_ensure,gain:G_gain,spend:G_spend,buy:G_buy,shop:G_shop,use:G_use,
  toGold:G_toGold,toGem:G_toGem,refresh:G_refreshHud,
  test:function(){
    return GOODS.length===6&&GOODS.every(g=>g.price>0&&g.limit>=1)&&typeof G_gain==="function"&&!!document.getElementById("gemNavButton");
  }
};
})();
