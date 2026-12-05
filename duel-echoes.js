/* Hogwarts Life · 咒语回响（可扩展注册表）
 * 战斗前选一套「打法流派」，整场决斗按它的规则走。
 * 新增回响：只在 ECHOES 里加一条（id / n / tip / unlock / hook），不用改战斗引擎。
 * 全部通过 HWHooks.chain 挂接，不直接覆盖任何全局函数。 */
(function(){
"use strict";
if(window.__hwDuelEchoesLoaded)return;
window.__hwDuelEchoesLoaded=true;

function cur(){try{if(typeof S!=="undefined"&&S)return S}catch(e){}try{return window.S||null}catch(e){return null}}

/* ---------- 回响注册表：以后加回响只在这里加一行 ----------
   hook(battle,ctx) 可选，ctx={when:"start"|"play"|"end"|"incoming"|"poison", card,id,amount,...} */
const ECHOES={
  echo_gryffindor:{n:"狮院 · 勇毅回响",house:"gryffindor",tip:"每回合第一张攻击咒额外 +3 伤害",unlock:"第一次决斗胜利后自动领悟所属学院的回响"},
  echo_slytherin:{n:"蛇院 · 精算回响",house:"slytherin",tip:"每回合第一张咒语魔力消耗 -1（最低 0）",unlock:"第一次决斗胜利后自动领悟所属学院的回响"},
  echo_ravenclaw:{n:"鹰院 · 洞察回响",house:"ravenclaw",tip:"每场决斗起手多抽 1 张牌",unlock:"第一次决斗胜利后自动领悟所属学院的回响"},
  echo_hufflepuff:{n:"獾院 · 坚忍回响",house:"hufflepuff",tip:"每回合结束获得 3 点护盾",unlock:"第一次决斗胜利后自动领悟所属学院的回响"},
  echo_hermione:{n:"赫敏 · 勤学回响",tip:"每打出 3 张咒语，下一张魔力 -2（最低 0）",unlock:"图书馆自习累计 5 次"},
  echo_harry:{n:"哈利 · 福星回响",tip:"打出防御咒后，下一张攻击咒伤害翻倍",unlock:"赢下 3 场决斗"},
  echo_snape:{n:"克罗夫特 · 魔药回响",tip:"中毒伤害翻倍；敌人中毒时每回合回 1 点魔力",unlock:"魔药学课堂累计 3 次"},
  echo_longbottom:{n:"隆巴顿 · 草药回响",tip:"护盾被打碎时反弹 5 点伤害",unlock:"草药学课堂累计 3 次"}
};
const HOUSE_ECHO={gryffindor:"echo_gryffindor",slytherin:"echo_slytherin",ravenclaw:"echo_ravenclaw",hufflepuff:"echo_hufflepuff"};

function bag(s){if(!s.flags)s.flags={};if(!Array.isArray(s.flags.echoes))s.flags.echoes=[];return s.flags.echoes}
function unlockedIds(s){
  const list=bag(s);
  const h=HOUSE_ECHO[(s.house||"").toLowerCase()];
  if(h&&s.flags&&s.flags.echoRevealed&&list.indexOf(h)<0)list.push(h);
  return list.slice();
}
function echoName(id){return ECHOES[id]?ECHOES[id].n:"无"}
function current(){
  const s=cur();if(!s)return"";
  const list=unlockedIds(s),want=s.flags&&s.flags.echoCurrent;
  return (want&&list.indexOf(want)>=0)?want:(list[0]||"");
}
function unlock(id,src){
  const s=cur();if(!s||!ECHOES[id])return false;
  const b=bag(s);if(b.indexOf(id)>=0)return false;
  b.push(id);
  try{addJournal("咒语回响","领悟了「"+ECHOES[id].n+"」："+ECHOES[id].tip+(src?"（"+src+"）":"")+"。")}catch(e){}
  try{toast("✦ 领悟回响 · "+ECHOES[id].n)}catch(e){}
  try{saveGame()}catch(e){}
  return true;
}
function checkUnlocks(){
  const s=cur();if(!s)return;
  const subj=s.subjects||{},cnt=k=>Number(subj[k]||0);
  if(s.flags&&s.flags.echoRevealed&&HOUSE_ECHO[(s.house||"").toLowerCase()])unlock(HOUSE_ECHO[s.house.toLowerCase()],"第一次决斗胜利");
  if((s.duels||0)>=3)unlock("echo_harry","赢下 3 场决斗");
  if(((()=>{try{return Object.values(s.once||{}).filter(x=>/study|library|自习/.test(String(x))).length}catch(e){return 0}})())>=5||Number((s.flags||{}).echoStudy||0)>=5)unlock("echo_hermione","图书馆自习 5 次");
  if(cnt("potions")>=3)unlock("echo_snape","魔药学 3 次");
  if(cnt("herbology")>=3)unlock("echo_longbottom","草药学 3 次");
}
/* 图书馆自习计数：由 unlockCardForSubject 之外单独挂 study() 太重，这里用课堂/自习通用钩子 */
function noteStudy(){
  const s=cur();if(!s)return;
  s.flags=s.flags||{};s.flags.echoStudy=(Number(s.flags.echoStudy)||0)+1;checkUnlocks();
}

/* ----------  effects：按回响 id 分发 ---------- */
function effect(b,when,ctx){
  if(!b||!b.echo)return ctx&&ctx.amount;
  const id=b.echo;
  if(id==="echo_gryffindor"){
    if(when==="start"){b.echoFirstAttack=true}
    if(when==="damage"&&ctx.who==="me"&&ctx.card&&ctx.card.type==="attack"&&b.echoFirstAttack){b.echoFirstAttack=false;ctx.amount+=3;try{blog("勇毅回响：这一击额外 +3 伤害。",true)}catch(e){}}
  }
  if(id==="echo_slytherin"){
    if(when==="start"){b.echoFirstCard=true}
    if(when==="cost"&&b.echoFirstCard){b.echoFirstCard=false;ctx.amount=Math.max(0,ctx.amount-1);try{blog("精算回响：这张咒语少花 1 点魔力。")}catch(e){}}
  }
  if(id==="echo_ravenclaw"){
    if(when==="start"){try{drawCards(1);blog("洞察回响：额外抽了 1 张牌。")}catch(e){}}
  }
  if(id==="echo_hufflepuff"){
    if(when==="end"){b.me.block+=3;try{blog("坚忍回响：获得 3 点护盾。")}catch(e){}}
  }
  if(id==="echo_hermione"){
    if(when==="start"){b.echoPlayCount=0;b.echoDiscount=false}
    if(when==="cost"&&b.echoDiscount){b.echoDiscount=false;ctx.amount=Math.max(0,ctx.amount-2);try{blog("勤学回响：这张咒语少花 2 点魔力。",true)}catch(e){}}
    if(when==="play"){b.echoPlayCount=(b.echoPlayCount||0)+1;if(b.echoPlayCount%3===0){b.echoDiscount=true;try{blog("勤学回响蓄势：下一张咒语魔力 -2。",true)}catch(e){}}}
  }
  if(id==="echo_harry"){
    if(when==="play"&&ctx.card&&ctx.card.type==="defend"){b.echoNextAttack=true;try{blog("福星回响蓄势：下一张攻击咒伤害翻倍。",true)}catch(e){}}
    if(when==="damage"&&ctx.who==="me"&&ctx.card&&ctx.card.type==="attack"&&b.echoNextAttack){b.echoNextAttack=false;ctx.amount*=2;try{blog("福星回响：这一击伤害翻倍！",true)}catch(e){}}
  }
  if(id==="echo_snape"){
    if(when==="poison"&&ctx.who==="enemy"){ctx.amount*=2}
    if(when==="end"&&b.enemy.status&&b.enemy.status.poison>0){const m=b.me;const before=m.mana;m.mana=Math.min(m.maxmana,m.mana+1);if(m.mana>before)try{blog("魔药回响：敌人中毒，你回复 1 点魔力。")}catch(e){}}
  }
  if(id==="echo_longbottom"){
    if(when==="incoming"&&ctx.blockBefore>0&&ctx.blockAfter<=0){try{b.enemy.hp=Math.max(0,b.enemy.hp-5);b.log.push({s:"草药回响：护盾碎裂时反弹 5 点伤害。",hl:true})}catch(e){}}
  }
  return ctx&&ctx.amount;
}

/* 引擎扩展点（由 core-gameplay.js 显式调用，不包装函数） */
function onBattleStart(b){
  const s=cur();checkUnlocks();
  b.echo=current();
  if(b.echo){try{blog("本场咒语回响：「"+echoName(b.echo)+"」。",true)}catch(e){}}
  effect(b,"start",{});
}
function adjustCost(b,id,c,cost){const x={amount:cost};effect(b,"cost",x);return x.amount}
function adjustDamage(b,who,card,dmg){const x={amount:dmg,who:who,card:card};effect(b,"damage",x);return x.amount}
function onPlay(b,id,c){effect(b,"play",{card:c,id:id})}
function adjustPoison(b,unit,amount){const who=(b&&unit===b.enemy)?"enemy":"me";const x={amount:amount,who:who};effect(b,"poison",x);return x.amount}
function onEndTurn(b){effect(b,"end",{});if(b.echo==="echo_gryffindor")b.echoFirstAttack=true}
function onIncoming(b,raw,blockBefore,blockAfter){effect(b,"incoming",{blockBefore:blockBefore,blockAfter:blockAfter})}

/* ---------- 剧情引导：第一次决斗胜利后点破 ---------- */
function maybeReveal(win){
  const s=cur();if(!s||!win||(s.flags&&s.flags.echoRevealed))return false;
  s.flags=s.flags||{};s.flags.echoRevealed=true;
  checkUnlocks();
  const h=HOUSE_ECHO[(s.house||"").toLowerCase()];
  const house=h?ECHOES[h].n:"所属学院的回响";
  try{
    showModal("咒语回响",
      "<p class='lead'>离开决斗台时，看台上一位高年级学生叫住了你。</p>"+
      "<p>「打得不错。不过你有没有发现，同样几张咒语，换个人用味道就完全不同？」他晃了晃魔杖，「那就是<b>咒语回响</b>——你反复练出来的习惯，会让魔杖记住你的打法。选定一种回响，它会在整场决斗里悄悄改变你的咒语：有的让你第一击更狠，有的让你省下魔力。」</p>"+
      "<p>「你已经领悟了「"+escHtml(house)+"」。下次决斗开始前，记得在战斗界面点一下<b>回响</b>按钮选它。以后自习、上课、赢下更多决斗，还会领悟别的回响。」</p>"+
      "<div style='margin-top:12px'><button class='btn' onclick='closeModal()'>知道了</button></div>");
  }catch(e){}
  try{
    if(window.HWGuide&&typeof window.HWGuide.teach==="function"){
      window.HWGuide.teach("咒语回响","第一次领悟回响",[
        "决斗界面的底部有一枚<b class='kw'>回响</b>按钮，点开后能看到已领悟的回响。",
        "回响不是一张牌，而是<b class='kw'>整场决斗的打法</b>：比如狮院让第一击更狠、蛇院省魔力、鹰院多抽牌。",
        "以后多自习、多上课、多赢决斗，会领悟更多回响；在回响面板里随时切换。"
      ]);
    }
  }catch(e){}
  try{saveGame()}catch(e){}
  return true;
}

/* ---------- 回响选择面板 ---------- */
function picker(){
  const s=cur();if(!s||typeof document==="undefined")return;
  const wrap=document.getElementById("battleWrap");if(!wrap)return;
  let p=document.getElementById("hwEchoPicker");
  if(p){p.parentNode.removeChild(p);return}
  p=document.createElement("div");p.id="hwEchoPicker";p.className="hw-ep";
  const list=unlockedIds(s),sel=current();
  let html="<div class='hw-ep-h'>咒语回响 <button type='button' onclick='HWDuelEchoes.picker()'>✕</button></div>";
  html+="<div class='hw-ep-now'>当前："+escHtml(echoName(sel))+"</div>";
  Object.keys(ECHOES).forEach(function(id){
    const e=ECHOES[id],got=list.indexOf(id)>=0;
    html+="<button type='button' class='hw-ep-item"+(got?"":" locked")+(id===sel?" on":"")+"'"+(got?" onclick='HWDuelEchoes.select(\""+id+"\")'":" disabled")+">"+
      "<b>"+escHtml(e.n)+"</b><span>"+escHtml(got?e.tip:("未领悟 · "+e.unlock))+"</span></button>";
  });
  p.innerHTML=html;wrap.appendChild(p);
}
function select(id){
  const s=cur();if(!s||!ECHOES[id]||unlockedIds(s).indexOf(id)<0)return;
  s.flags=s.flags||{};s.flags.echoCurrent=id;
  try{saveGame()}catch(e){}
  const p=document.getElementById("hwEchoPicker");if(p&&p.parentNode)p.parentNode.removeChild(p);
  if(typeof battle!=="undefined"&&battle&&!battle.over)battle.echo=id;
  try{if(typeof renderBattle==="function")renderBattle()}catch(e){}
  try{toast("已切换回响 · "+echoName(id))}catch(e){}
}
function style(){
  if(document.getElementById("hwEchoStyle")||typeof document==="undefined")return;
  const s=document.createElement("style");s.id="hwEchoStyle";
  s.textContent=[
    ".hw-ep{position:absolute;right:16px;bottom:16px;z-index:23;width:min(330px,90vw);max-height:70%;overflow:auto;padding:12px;border-radius:10px;",
      "background:linear-gradient(145deg,rgba(24,20,32,.97),rgba(30,26,42,.96));border:1px solid rgba(201,162,39,.6);",
      "box-shadow:0 8px 28px rgba(0,0,0,.6);color:#f0e3c2;font:12px/1.5 Georgia,'Songti SC',serif}",
    ".hw-ep-h{display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#f0d99e;border-bottom:1px solid rgba(201,162,39,.3);padding-bottom:6px;margin-bottom:8px}",
    ".hw-ep-h button{border:0;background:transparent;color:#c9a227;cursor:pointer;font-size:14px}",
    ".hw-ep-now{font-size:11px;color:#d9c9a2;margin-bottom:8px}",
    ".hw-ep-item{display:block;width:100%;text-align:left;margin-bottom:5px;padding:6px 8px;border-radius:6px;cursor:pointer;",
      "background:rgba(255,240,200,.05);border:1px solid rgba(201,162,39,.25);color:#f0e3c2;font:inherit}",
    ".hw-ep-item b{display:block;font-size:12px}.hw-ep-item span{display:block;font-size:10.5px;color:#bfae89}",
    ".hw-ep-item.on{background:rgba(201,162,39,.2);border-color:#e7c66a}",
    ".hw-ep-item.locked{opacity:.45;cursor:not-allowed}",
    ".bs-echo,.bt-echo{border:1px solid rgba(201,162,39,.5);background:rgba(201,162,39,.12);color:#f0d99e;",
      "border-radius:12px;padding:3px 10px;font:11px Georgia,'Songti SC',serif;cursor:pointer}"
  ].join("");
  document.head.appendChild(s);
}
function hook(){
  if(typeof window.battleFinish==="function"&&!window.battleFinish.__hwEcho){
    const old=window.battleFinish;
    window.battleFinish=HWHooks.chain("battleFinish",function(){
      const won=typeof battle!=="undefined"&&battle&&battle.win;
      const kind=typeof battle!=="undefined"&&battle?battle.kind:"";
      const clubFight=!kind||kind==="duel"||kind==="story";
      const r=old.apply(this,arguments);
      /* 回响教学只在决斗俱乐部触发；剧情遭遇战有自己的收尾对话，不要横插进来。 */
      try{if(clubFight&&won)maybeReveal(true);checkUnlocks()}catch(e){HWSoft.warn("duel-echoes finish",e)}
      return r;
    },"hwEcho");
  }
  if(typeof window.study==="function"){
    const i=window.HWHooks&&HWHooks.indexOf&&HWHooks.indexOf("study");
    /* 用 chain 登记一次，避免重复包装 */
    if(!window.study.__hwEcho){
      const old=window.study;
      window.study=HWHooks.chain("study",function(){noteStudy();return old.apply(this,arguments)},"hwEcho");
    }
  }
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();hook();checkUnlocks()});
else{style();hook();checkUnlocks()}

window.HWDuelEchoes={
  ECHOES:ECHOES,HOUSE_ECHO:HOUSE_ECHO,
  list:function(){return unlockedIds(cur()||{flags:{}})},
  current:current,unlock:unlock,check:checkUnlocks,select:select,picker:picker,
  onBattleStart:onBattleStart,adjustCost:adjustCost,adjustDamage:adjustDamage,
  onPlay:onPlay,adjustPoison:adjustPoison,onEndTurn:onEndTurn,onIncoming:onIncoming,
  reveal:maybeReveal,
  test:function(){return !!(document.getElementById("hwEchoStyle")&&window.battleFinish&&window.battleFinish.__hwEcho&&Object.keys(ECHOES).length>=8)}
};
})();
