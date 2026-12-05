/* Hogwarts Life · 学年日历 / 本周目标 / 每周挑战（纯增量）
 * 1) 日历把课程、委托、支线、比赛、羁绊串成一页，每天上线知道「今天做什么」。
 * 2) 指引栏追加本周目标（包装 HWTimePressure，保留原有时间压力提示）。
 * 3) 每周轮换一项挑战（魁地奇 / 魔药 / 决斗），按真实计数判定，一周只发一次奖励。
 * 只写自己的 flag 命名空间 S.flags.hwPlan，不改核心数值与判定。
 */
(function(){
"use strict";
if(window.__hwPlanLoaded)return;
window.__hwPlanLoaded=true;

function st(){return typeof S!=="undefined"&&S?S:(window.S||null)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function ensure(){
  const s=st();if(!s)return null;
  if(!s.flags||typeof s.flags!=="object"||Array.isArray(s.flags))s.flags={};
  if(!s.flags.hwPlan||typeof s.flags.hwPlan!=="object"||Array.isArray(s.flags.hwPlan))s.flags.hwPlan={};
  const p=s.flags.hwPlan;
  if(!p.baselines||typeof p.baselines!=="object")p.baselines={};
  if(!p.rewarded||typeof p.rewarded!=="object")p.rewarded={};
  return s;
}
function weekNo(){
  const s=st();return Math.floor(((Number(s&&s.day)||1)-1)/7);
}
function yearDay(){try{return window.yearDay?window.yearDay():((st()||{}).day||1)}catch(e){return (st()||{}).day||1}}
function countDuel(){const s=st();return Number(s&&s.duels)||0}
function countPotion(){
  const s=st(),b=s&&s.potionBook;
  if(!b||typeof b!=="object")return 0;
  return Object.keys(b).filter(k=>Number(b[k])>0).length;
}
function countQuidditch(){
  const s=st(),once=s&&s.once;if(!once)return 0;
  const w=weekNo(),lo=w*7+1,hi=(w+1)*7;
  return Object.keys(once).filter(k=>{
    const m=String(k).match(/^(\d+)-quidditch/);
    return m&&Number(m[1])>=lo&&Number(m[1])<=hi;
  }).length;
}
const CHALLENGES=[
 {key:"quidditch",icon:"⚡",name:"金色飞贼追逐",measure:countQuidditch,
  text:"本周参加一次魁地奇（球场训练或学院杯皆可）。",goal:1,
  reward:{gold:8,points:6,card:"飞天扫帚·火弩箭",label:"加隆 +8 · 学院分 +6 · 火弩箭收藏卡"}},
 {key:"potion",icon:"⚗",name:"坩埚稳手周",measure:countPotion,
  text:"本周成功调制一瓶药剂（炸锅不算）。",goal:1,
  reward:{gold:6,points:4,card:"白鲜香精",label:"加隆 +6 · 学院分 +4 · 白鲜香精卡"}},
 {key:"duel",icon:"⚔",name:"决斗练习周",measure:countDuel,
  text:"本周赢下一场决斗。",goal:1,
  reward:{gold:7,points:5,card:"盔甲护身",label:"加隆 +7 · 学院分 +5 · 盔甲护身卡"}}
];
function challengeThisWeek(){return CHALLENGES[((weekNo()%CHALLENGES.length)+CHALLENGES.length)%CHALLENGES.length]}
function baseline(ch){
  const s=ensure(),w=weekNo(),k="w"+w;
  if(!s.flags.hwPlan.baselines[k])s.flags.hwPlan.baselines[k]={quidditch:countQuidditch(),potion:countPotion(),duel:countDuel()};
  return s.flags.hwPlan.baselines[k];
}
function challengeProgress(){
  const ch=challengeThisWeek(),b=baseline(ch);
  return Math.max(0,ch.measure()-(Number(b[ch.key])||0));
}
function challengeDone(){return challengeProgress()>=challengeThisWeek().goal}
function claimChallenge(){
  const s=ensure();if(!s||!s.house){if(window.toast)toast("先开始游戏再来领周挑战奖励");return}
  const w=weekNo(),ch=challengeThisWeek(),k="w"+w;
  if(s.flags.hwPlan.rewarded[k]){if(window.toast)toast("本周挑战奖励已经领过了");return}
  if(!challengeDone()){
    if(window.showModal)window.showModal("本周挑战 · "+ch.name,"<p class='lead'>"+esc(ch.text)+"</p><p class='small'>当前进度 "+challengeProgress()+" / "+ch.goal+"。先完成目标再来领取。</p>");
    return;
  }
  s.flags.hwPlan.rewarded[k]=true;
  s.gold=(s.gold||0)+ch.reward.gold;
  if(typeof mod==="function")mod("points",ch.reward.points);
  /* 奖励文案与实际解锁一致：没上过魔咒学的咒语只能说图鉴，不能说「咒语卡」 */
  var label=ch.reward.label;
  if(ch.reward.card){
    if(typeof window.collectHogwartsCard==="function")window.collectHogwartsCard(ch.reward.card,"每周挑战");
    if(window.HWCardLibrary&&typeof window.HWCardLibrary.rewardText==="function"){
      label=label.split(ch.reward.card).join(window.HWCardLibrary.rewardText(ch.reward.card));
    }
  }
  if(typeof addJournal==="function")addJournal("每周挑战","完成「"+ch.name+"」：获得 "+label+"。");
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  if(window.showModal)window.showModal("本周挑战 · 完成","<p class='lead'>"+ch.icon+" "+ch.name+" 完成！</p><p class='small'>"+esc(label)+"</p><p class='small' style='margin-top:8px;opacity:.7'>下一周会换成另一项挑战。</p>");
}

/* 把「本周目标」追加到指引栏：包装既有钩子，不覆盖 */
function installPressure(){
  if(typeof window.HWTimePressure!=="function"||window.HWTimePressure.__hwPlan)return;
  const old=window.HWTimePressure;
  function wrapped(){
    let text="";
    try{text=old.apply(this,arguments)||""}catch(e){HWSoft.warn("school-planner",e)}
    const s=st();if(!s||!s.house||s.chapter<5)return text;
    const ch=challengeThisWeek(),done=challengeDone();
    return text+" <span class='small' style='color:"+(done?"#3a7a4a":"#a98b6a")+"'> · 本周挑战："+ch.icon+" "+esc(ch.name)+" "+challengeProgress()+"/"+ch.goal+(done?"（可领取）":"")+"</span>";
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("school-planner",e)}});
  wrapped.__hwPlan=true;window.HWTimePressure=wrapped;
}

function calendarHtml(){
  const s=st(),yd=yearDay(),total=window.HWCalendar&&window.HWCalendar.YEAR_DAYS||55;
  let h="<p class='lead'>第 "+(s.year||1)+" 学年 · 第 "+yd+" / "+total+" 天 · 一个学年的日子，都摊开在这里。</p>";
  const ch=challengeThisWeek(),prog=challengeProgress();
  h+="<div style='padding:10px;border:1px solid rgba(201,162,39,.4);background:rgba(201,162,39,.08);border-radius:4px;margin:10px 0'>"+
    "<div class='small' style='color:var(--gold)'>本周挑战 · 第 "+(weekNo()+1)+" 周</div>"+
    "<p class='lead' style='margin:5px 0'>"+ch.icon+" "+esc(ch.name)+"</p>"+
    "<p class='small'>"+esc(ch.text)+"</p>"+
    "<p class='small' style='margin-top:5px'>进度 "+prog+" / "+ch.goal+" · 奖励："+esc(ch.reward.label)+"</p>"+
    "<button class='btn sm' style='margin-top:7px' onclick='claimWeeklyChallenge()'>"+(challengeDone()?"领取本周奖励 →":"继续完成目标")+"</button></div>";
  h+="<div class='rule'></div><p class='small' style='color:var(--gold);letter-spacing:1px'>今日可以串起的事</p>";
  const w=weekIndexSafe();
  h+="<div style='font-size:11px;line-height:2'>"+
    "<div>📖 课程："+(w>=5?"周末自由日，没有必修课":(SUBJECTS[TIMETABLE[w][1]].name+" · "+SUBJECTS[TIMETABLE[w][2]].name))+"</div>"+
    "<div>⚔ 比赛：周末可去球场抓飞贼、决斗俱乐部再战</div>"+
    "<div>📜 支线：可在右侧与「委托」里查看当前进行中的调查</div>"+
    "<div>♡ 羁绊：每天找一位伙伴认真聊天，推进她的高光事件</div></div>";
  h+="<div style='margin-top:10px;display:flex;gap:6px;flex-wrap:wrap'>"+
    "<button class='btn ghost sm' onclick='closeModal();openTimetable()'>看课表</button>"+
    "<button class='btn ghost sm' onclick='closeModal();openBondBook()'>看羁绊</button>"+
    "<button class='btn ghost sm' onclick='closeModal();openFestivalBook()'>看节庆</button></div>";
  h+="<div class='rule'></div><p class='small' style='opacity:.7'>每周挑战轮换：魁地奇 → 魔药 → 决斗 → 循环。进度按本周真实活动计算，奖励每周只发一次。</p>";
  return h;
}
function weekIndexSafe(){try{return typeof weekIndex==="function"?weekIndex():((st()||{}).day-1)%7}catch(e){return 0}}

function openSchoolCalendar(){
  const s=st();if(!s){if(window.showModal)window.showModal("学年日历","<p class='lead'>先开始游戏吧。</p>");return}
  ensure();
  if(window.showModal)window.showModal("学年日历 · 本周目标",calendarHtml());
}

function bindNav(){
  const anchor=document.getElementById("bondNavButton");
  if(!anchor||document.getElementById("calendarNavButton"))return;
  const b=document.createElement("button");
  b.className="btn ghost sm";b.id="calendarNavButton";b.textContent="日历";
  b.setAttribute("onclick","openSchoolCalendar()");
  anchor.insertAdjacentElement("afterend",b);
}

installPressure();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();

window.HWPlan={
  challenges:CHALLENGES,weekNo:weekNo,thisWeek:challengeThisWeek,progress:challengeProgress,done:challengeDone,
  claim:claimChallenge,calendar:calendarHtml,open:openSchoolCalendar,
  test:function(){
    return CHALLENGES.length===3&&typeof openSchoolCalendar==="function"&&
      !!window.HWTimePressure&&!!window.HWTimePressure.__hwPlan;
  }
};
window.openSchoolCalendar=openSchoolCalendar;
window.claimWeeklyChallenge=claimChallenge;
})();
