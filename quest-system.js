/* Hogwarts Life · NPC 委托任务
 * 6 位 NPC、12 个分阶段委托，接取 → 达成 → 交付都沿用现有地点/传闻/课堂机制。
 * 纯增量模块：只加状态、入口和事件钩子，不改动原有数值与主线。
 */
(function(){
"use strict";
if(window.__hwQuestLoaded)return;
window.__hwQuestLoaded=true;

const Q_NAME={
  finn:"奥利弗·雷德",ivia:"艾薇·索恩",luca:"卢卡·布雷斯",
  nina:"妮娜·奥格登",portrait:"画像骑士",pipsqueak:"皮皮鬼"
};
const STAT_LABEL={energy:"体力",mana:"魔力",knowledge:"学识",insight:"洞察",charm:"魅力",courage:"胆识",fame:"名气",points:"学院分"};

const QUESTS={
  finn:[
    {id:"f1",name:"球场上的空扫帚",desc:"去魁地奇球场找奥利弗，陪他练一轮。",goal:{type:"travel",place:"quidditch",count:1,label:"前往魁地奇球场"},reward:{gold:6,relation:3,stats:{courage:1}}},
    {id:"f2",name:"扫帚的保养日",desc:"再和奥利弗聊一次，听他讲扫帚的故事。",goal:{type:"talk",who:"finn",count:2,label:"和奥利弗交谈（隔天也算）"},reward:{gold:8,relation:4,stats:{energy:6}}}
  ],
  ivia:[
    {id:"i1",name:"会动的书页",desc:"去图书馆一趟，看看那本会动的薄册。",goal:{type:"travel",place:"library",count:1,label:"前往图书馆"},reward:{gold:5,relation:3,stats:{knowledge:2}}},
    {id:"i2",name:"夹页里的传闻",desc:"在城堡里调查一条传闻。",goal:{type:"rumor",count:1,label:"完成一次传闻调查"},reward:{gold:9,relation:3,stats:{insight:2}}}
  ],
  luca:[
    {id:"l1",name:"画像走廊的口信",desc:"去画像走廊走一趟，替卢卡留意那幅空画框。",goal:{type:"travel",place:"corridor",count:1,label:"前往画像走廊"},reward:{gold:6,relation:3,stats:{charm:1}}},
    {id:"l2",name:"走廊里的秘密",desc:"在城堡里发现一处隐藏细节。",goal:{type:"discover",count:1,label:"触发一次隐藏发现"},reward:{gold:10,relation:4,stats:{knowledge:2}}}
  ],
  nina:[
    {id:"n1",name:"温室里的新芽",desc:"去温室看看妮娜说的那株会唱歌的植物。",goal:{type:"travel",place:"greenhouse",count:1,label:"前往温室"},reward:{gold:5,relation:3,stats:{knowledge:1}}},
    {id:"n2",name:"给盆栽换盆",desc:"认真上一堂课，再去向妮娜汇报。",goal:{type:"class",count:1,label:"完成一次课堂行动"},reward:{gold:8,relation:4,stats:{mana:4}}}
  ],
  portrait:[
    {id:"p1",name:"三英寸的画框",desc:"去画像走廊看看骑士的画是不是又歪了。",goal:{type:"travel",place:"corridor",count:1,label:"前往画像走廊"},reward:{gold:5,relation:2,stats:{charm:2}}},
    {id:"p2",name:"骑士的老朋友",desc:"再和画像骑士聊一次（隔天也算）。",goal:{type:"talk",who:"portrait",count:2,label:"和画像骑士交谈"},reward:{gold:8,relation:3,stats:{courage:1}}}
  ],
  pipsqueak:[
    {id:"k1",name:"主楼梯的恶作剧",desc:"去主楼梯看看皮皮鬼又藏了什么。",goal:{type:"travel",place:"staircase",count:1,label:"前往主楼梯"},reward:{gold:4,relation:2,stats:{courage:1}}},
    {id:"k2",name:"楼梯上的脚印",desc:"在城堡里发现一处隐藏细节。",goal:{type:"discover",count:1,label:"触发一次隐藏发现"},reward:{gold:9,relation:3,stats:{insight:2}}}
  ]
};

function Q_ensure(){
  if(!S)return null;
  if(!S.quests||typeof S.quests!=="object")S.quests={};
  if(!S.quests.active||typeof S.quests.active!=="object")S.quests.active={};
  if(!Array.isArray(S.quests.done))S.quests.done=[];
  if(!S.quests.seen||typeof S.quests.seen!=="object")S.quests.seen={};
  return S.quests;
}
function Q_doneKey(npcId,q){return npcId+":"+q.id}
function Q_isDone(npcId,q){const st=Q_ensure();return !!st&&st.done.indexOf(Q_doneKey(npcId,q))>=0}
function Q_pick(npcId){
  const pool=QUESTS[npcId]||[];
  for(let i=0;i<pool.length;i++)if(!Q_isDone(npcId,pool[i]))return pool[i];
  return null;
}
function Q_active(npcId){const st=Q_ensure();if(!st)return null;const a=st.active[npcId];return a&&QUESTS[npcId]?QUESTS[npcId].find(q=>q.id===a.id)||null:null}
function Q_progress(npcId){const st=Q_ensure();return st&&st.active[npcId]?Number(st.active[npcId].progress)||0:0}

function Q_accept(npcId){
  const st=Q_ensure();if(!st||!QUESTS[npcId])return false;
  if(st.active[npcId]){showModal("委托","<p class='lead'>你已经接了"+Q_NAME[npcId]+"的委托，先完成手中的这件事吧。</p>");return false}
  const q=Q_pick(npcId);
  if(!q){showModal("委托","<p class='lead'>"+Q_NAME[npcId]+"暂时没有新的委托了。等以后再来看看。</p>");return false}
  st.active[npcId]={id:q.id,progress:0,day:S.day||1};
  if(typeof addJournal==="function")addJournal("委托","接下"+Q_NAME[npcId]+"的委托：" + q.name);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  /* 剧情文本包提供的现场描写与两种做法（只影响演出，不改变完成条件与奖励） */
  const intro=q.intro?"<p class='lead'>"+q.intro+"</p>":"";
  const opts=(q.opts&&q.opts.length)?"<p class='small'>你可以这么做："+q.opts.map(o=>"「"+o.label+"」→"+o.ok).join("；")+"</p>":"";
  showModal("接下委托 · "+q.name,"<p class='lead'>"+Q_NAME[npcId]+"：『"+q.desc+"』</p>"+intro+opts+"<p class='small'>完成条件："+q.goal.label+"（"+q.goal.count+" 次）· 回到"+Q_NAME[npcId]+"身边交付即可领取报酬。</p>");
  return true;
}

function Q_matches(q,ev){
  if(!q||!ev||ev.type!==q.goal.type)return false;
  if(q.goal.place&&ev.place!==q.goal.place)return false;
  if(q.goal.who&&ev.who!==q.goal.who)return false;
  return true;
}
function Q_onEvent(ev){
  const st=Q_ensure();if(!st||!ev)return;
  if(!Object.keys(st.active).length)return;
  Object.keys(QUESTS).forEach(npcId=>{
    const a=st.active[npcId];if(!a)return;
    const q=QUESTS[npcId].find(x=>x.id===a.id);if(!Q_matches(q,ev))return;
    const key=(S.day||0)+"|"+q.id+"|"+ev.type+"|"+(ev.place||ev.who||"");
    if(st.seen[key])return;
    st.seen[key]=1;
    a.progress=Math.min(q.goal.count,Number(a.progress||0)+1);
    if(typeof addJournal==="function"&&a.progress<q.goal.count)addJournal("委托",q.name+"：进度 "+a.progress+"/"+q.goal.count);
  });
  if(typeof saveGame==="function")saveGame();
}

function Q_turnIn(npcId){
  const st=Q_ensure();if(!st||!QUESTS[npcId])return false;
  const a=st.active[npcId],q=Q_active(npcId);
  if(!a||!q){showModal("委托","<p class='lead'>你还没有接下"+Q_NAME[npcId]+"的委托。</p>");return false}
  if(Number(a.progress||0)<q.goal.count){
    showModal("还没办好","<p class='lead'>『"+q.goal.label+"』还差 "+(q.goal.count-a.progress)+" 次。先去把它做完吧。</p>");
    return false;
  }
  delete st.active[npcId];
  const key=Q_doneKey(npcId,q);
  if(st.done.indexOf(key)<0)st.done.push(key);
  const r=q.reward||{},fx=[];
  if(r.gold)fx.push(["加隆","+"+r.gold]);
  Object.keys(r.stats||{}).forEach(k=>{if(STAT_LABEL[k])fx.push([STAT_LABEL[k],(r.stats[k]>=0?"+":"")+r.stats[k]])});
  if(typeof applyFx==="function")applyFx(fx);
  if(r.relation&&S.relations&&S.relations[npcId]!==undefined){
    const before=S.relations[npcId];
    S.relations[npcId]=Math.max(0,Math.min(100,before+r.relation));
    fx.push([Q_NAME[npcId],"+"+r.relation]);
  }
  if(r.clue&&typeof addClue==="function")addClue(r.clue,true);
  if(typeof addJournal==="function")addJournal("委托","完成"+Q_NAME[npcId]+"的委托「"+q.name+"」，领到报酬。");
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal("委托完成 · "+q.name,"<p class='lead'>"+(q.finish||"你把事情办妥了。")+Q_NAME[npcId]+"点点头，把报酬塞进你手里。</p>"+
    (fx.length?"<p class='lead'>"+fx.map(f=>f[0]+f[1]).join(" · ")+"</p>":"")+
    "<p class='small' style='margin-top:8px'>这个委托已完成。以后再找TA，也许还会有新的事要拜托你。</p>");
  return true;
}

function Q_statusChips(){
  const st=Q_ensure();if(!st)return "";
  const a=Object.keys(st.active).length,d=st.done.length;
  return "<span class='exp-chip'>委托 · "+a+" 进行中 / "+d+" 已完成</span>";
}

function Q_open(){
  const st=Q_ensure();if(!st){showModal("委托","<p>先开始学年，委托才会出现。</p>");return}
  let h="<p class='lead'>城堡里的人总有些小事要帮忙。接下委托，按条件完成，再回到委托人身边交付。</p>";
  const ids=Object.keys(st.active).filter(id=>QUESTS[id]&&Q_active(id));
  h+="<h3 style='font-size:13px;color:#6b3f16;margin:10px 0 6px'>进行中（"+ids.length+"）</h3>";
  if(!ids.length)h+="<p class='small'>还没有接下委托。到顶部「城堡里的人」找人，或点下面的入口。</p>";
  ids.forEach(id=>{
    const q=Q_active(id),p=Q_progress(id),pct=Math.round(p/q.goal.count*100);
    h+="<div style='margin:7px 0;padding:8px 10px;border:1px solid rgba(109,74,37,.25);border-radius:3px;background:rgba(255,255,255,.28)'>"+
      "<div style='font-size:12px;color:#3b2b1d'><b>"+q.name+"</b> · "+Q_NAME[id]+" <span style='color:#7a4a12'>"+p+"/"+q.goal.count+"</span></div>"+
      "<div class='mag-bar' style='height:5px;margin-top:5px'><i style='width:"+pct+"%'></i></div>"+
      "<div class='small' style='margin-top:4px'>"+q.goal.label+(p>=q.goal.count?" · 可以交付了":"")+"</div></div>";
  });
  h+="<h3 style='font-size:13px;color:#6b3f16;margin:12px 0 6px'>可接委托</h3>";
  Object.keys(QUESTS).forEach(id=>{
    const q=Q_pick(id);
    if(!q)return;
    const place=(typeof window.HWWorldExpansion!=="undefined"&&window.HWWorldExpansion.whereIs)?window.HWWorldExpansion.whereIs(id):null;
    const pn=place&&SCENES[place]?SCENES[place].name:"城堡里";
    h+="<button class='choice' onclick='HWQuests.findNpc(\""+id+"\")'>"+Q_NAME[id]+" · "+q.name+" <span class='small'>（现在在"+pn+"）</span></button>";
  });
  h+="<p class='small' style='margin-top:10px'>累计完成 "+st.done.length+" / "+Object.keys(QUESTS).reduce((n,id)=>n+QUESTS[id].length,0)+" 件。同一天同一件事只记一次，跨天再去做才算下一次。</p>";
  showModal("委托 · 城堡里的小事",h);
}

function Q_findNpc(id){
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.findPerson==="function"){
    window.HWWorldExpansion.findPerson(id);
  }else showModal("找人","<p class='lead'>先打开城堡地图，再去对应的地点找人。</p>");
}

function Q_appendTalk(id){
  if(!QUESTS[id])return;
  const box=document.getElementById("modalContent");if(!box)return;
  const old=document.getElementById("questTalkHook");if(old)old.remove();
  const wrap=document.createElement("div");wrap.id="questTalkHook";wrap.style.marginTop="10px";
  const p=Q_progress(id),q=Q_active(id);
  if(q){
    wrap.innerHTML=p>=q.goal.count
      ? "<button class='choice' onclick='HWQuests.turnIn(\""+id+"\")'>✓ 交付委托 · "+q.name+"</button>"
      : "<div class='small' style='color:#6b5740'>委托「"+q.name+"」进度 "+p+"/"+q.goal.count+" · "+q.goal.label+"</div>";
  }else{
    const avail=Q_pick(id);
    if(avail)wrap.innerHTML="<button class='choice' onclick='HWQuests.accept(\""+id+"\")'>✦ 接下委托 · "+avail.name+"</button>";
  }
  if(wrap.innerHTML)box.appendChild(wrap);
}

function Q_bindNav(){
  const ref=document.getElementById("worldMapNavButton");
  if(!ref||document.getElementById("questNavButton"))return;
  const b=document.createElement("button");
  b.id="questNavButton";b.className="btn ghost sm";b.textContent="委托";
  b.onclick=Q_open;
  ref.insertAdjacentElement("afterend",b);
}

function Q_wrapNpcTalk(){
  if(typeof window.npcTalk!=="function"||window.npcTalk.__hwQuest)return;
  const old=window.npcTalk;
  const wrapped=function(){
    const r=old.apply(this,arguments);
    if(arguments[0]&&QUESTS[arguments[0]])Q_onEvent({type:"talk",who:arguments[0]});
    try{Q_appendTalk(arguments[0])}catch(e){HWSoft.warn("quest-system",e)}
    return r;
  };
  HWHooks.chain("npcTalk",wrapped,"hwQuest");
}

Q_wrapNpcTalk();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",Q_bindNav);else Q_bindNav();

window.HWQuests={
  definitions:QUESTS,names:Q_NAME,
  ensure:Q_ensure,open:Q_open,accept:Q_accept,turnIn:Q_turnIn,findNpc:Q_findNpc,
  onEvent:Q_onEvent,statusChips:Q_statusChips,active:Q_active,progress:Q_progress,pick:Q_pick,
  test:function(){
    const total=Object.keys(QUESTS).length*2;
    const shaped=Object.keys(QUESTS).every(id=>QUESTS[id].length===2&&QUESTS[id].every(q=>q.id&&q.name&&q.goal&&q.goal.count>=1&&q.reward&&q.reward.gold>0));
    return total===12&&shaped&&typeof Q_open==="function"&&!!document.getElementById("questNavButton");
  }
};
})();
