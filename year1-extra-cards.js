/* 霍格沃茨生活 · 一年级清晨醒来补充卡
 * 只保留四院室友醒来台词；门厅传闻、楼梯警告与战后碰头已由新剧情模块接替，
 * 旧卡定义已从源码删除，不再保留可见旧文本。
 */
(function(){
"use strict";
if(window.__hwYearOneExtraLoaded)return;
window.__hwYearOneExtraLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;
const HOUSE_ROOMMATE={gryffindor:"roommate_gryffindor",slytherin:"roommate_slytherin",ravenclaw:"roommate_ravenclaw",hufflepuff:"roommate_hufflepuff"};

/* ---------- T-01：宿舍醒来，四院室友按分院给对应台词 ---------- */
const WAKE={
 gryffindor:{name:"莉亚",text:`天刚蒙蒙亮，窗户外面飘着一层白雾，床边已经有套长袍、翻找书包的细碎动静了。<br><br>莉亚一条腿正往长袜里钻，顺手拿枕头角拍了拍你的被子：“快起快起！差点睡过点——刚才我下楼在休息室瞄了一眼科表，今天除了斯图尔特教授的变形术，头一堂得先去三楼东头上皮克林教授的魔咒课呢！老头个子矮得还没讲台高，讲激动了老踩不住脚底下那摞厚书，脾气可好，就是手腕抖得准不准他盯得特别紧。钻出胖夫人洞口顺主楼梯下到三楼拐东就是，快点，楼梯一到八点爱瞎转弯！”`,
  a:"抓紧换好长袍抓起魔杖和课本：“谢了，那我先赶去三楼魔咒教室。”",
  b:"揉着眼睛随口问：“皮克林教授第一堂就会让咱们真挥魔杖念咒？”",
  aOk:"莉亚顺手帮你拽平身后压皱的袍领子：“快去吧，课间别忘了问一下下午黑魔法防御课在哪间屋。”你拎起书包跑出休息室。",
  bOk:"莉亚把《标准咒语，一级》塞进你怀里：“当然啦，谁第一天上学光坐着背干巴巴的纸条啊？抓紧出门，三楼东头见！”"},
 slytherin:{name:"塞拉",text:`天刚蒙蒙亮，窗户外面飘着一层白雾，床边已经有套长袍、翻找书包的细碎动静了。<br><br>塞拉已经一丝不苟扣好领扣站在书桌前，冷淡扫过还在揉眼睛的你：“动作快点。休息室刚换出今日课表，上午先去三楼上魔咒课，下午是黑魔法防御术。皮克林虽是个有四分之一妖精血统的小个子老头，手腕控制极严，别连魔杖都拿歪了给斯莱特林丢人。出了石门爬石梯穿过门厅，顺主楼梯直上三楼东侧——照着正课走，头一天迟到扣分可不好看。”`,
  a:"扣好领扣抓起课本：“知道了，我这就去三楼魔咒教室。”",
  b:"揉着眼睛问：“皮克林教授第一堂课就让我们真挥魔杖？”",
  aOk:"塞拉抬手替你理好歪掉的领口：“记住路线，别让高年级看笑话。”你拎起书包出了石门，往主楼梯走去。",
  bOk:"塞拉把《标准咒语，一级》推到你面前：“先把书带上。连咒语都没学会就想上场，那才叫丢人。”"},
 ravenclaw:{name:"奥莉薇娅",text:`天刚蒙蒙亮，窗户外面飘着一层白雾，床边已经有套长袍、翻找书包的细碎动静了。<br><br>奥莉薇娅抱着厚书盘腿坐在床边，嘴里咬着根发夹编辫子：“早。刚才下楼核对过时间表，上午第一堂要去三楼魔咒教室，那是咱们院长皮克林教授的课——他站在一大摞旧书顶上示范挥杖的时候可有趣了，不过要求跟着亮光顺序一步不差。出了塔楼沿主楼梯走到三楼东翼拐角就是，早上楼梯爱往西边乱偏，抓紧出门。”`,
  a:"抓起书和魔杖：“谢了，我先去占个靠窗的位子。”",
  b:"咬着发夹含糊地问：“皮克林教授真的踩在书堆上讲课？”",
  aOk:"奥莉薇娅把一页折角的笔记塞给你：“这是我从旧生那儿抄来的课表，别走错楼层。”你抱着书出了塔楼。",
  bOk:"奥莉薇娅笑出声：“千真万确。所以别迟到，去晚了就看不见他踩书了。”她把《标准咒语，一级》塞进你怀里。"},
 hufflepuff:{name:"艾米",text:`天刚蒙蒙亮，窗户外面飘着一层白雾，床边已经有套长袍、翻找书包的细碎动静了。<br><br>艾米正替你把搭歪的外袍抖顺挂在床尾，笑眯眯往床头柜放了半块温烤吐司：“快醒啦！我刚才去外头看过课表啦，上午要先去三楼上魔咒课，下午还有黑魔法防御术呢！皮克林教授矮矮小小的，声音清亮特别和气，只要按他说的节奏挥魔杖从来不板脸。吃口吐司抓紧出门，钻出木桶沿主楼梯爬上三楼东边就是教室啦。”`,
  a:"抓起吐司咬一口：“谢啦艾米，我先赶去三楼魔咒教室。”",
  b:"睡眼惺忪地问：“皮克林教授真的不会凶人吗？”",
  aOk:"艾米帮你把外袍的带子系正：“路上慢点也别慌，来得及。”你揣着半块吐司出了木桶。",
  bOk:"艾米把《标准咒语，一级》塞进你书包：“他从来不板脸，就是盯手腕盯得紧。照着做就好。”"}
};
const WAKE_CARDS=Object.keys(WAKE).map(h=>{
 const w=WAKE[h],rid=HOUSE_ROOMMATE[h];
 return {id:"t01_wake_"+h,core:true,place:"dorm",
  title:"清晨 · "+w.name+"催你起床",
  when:{yearMax:1,dayMin:2,dayMax:2,period:0,house:h,notFlag:"t01_wake_done"},
  text:w.text,
  opts:[
   {label:w.a,stat:null,dc:0,ok:w.aOk,fx:{insight:1,relation:{id:rid,delta:4},flag:"t01_wake_done"}},
   {label:w.b,stat:null,dc:0,ok:w.bOk,fx:{knowledge:1,relation:{id:rid,delta:4},flag:"t01_wake_done"}}
  ]};
 });
const CARDS=WAKE_CARDS.slice();

/* ---------- 显示条件：睡醒过场后自动打开，不靠地面光点 ---------- */
function visible(e){
 const s=state();if(!s||!e||!e.when)return false;
 const w=e.when;
 if(w.yearMax&&(Number(s.year)||1)>w.yearMax)return false;
 if(w.chapterMin&&(Number(s.chapter)||0)<w.chapterMin)return false;
 if(w.dayMin!==undefined&&(Number(s.day)||1)<w.dayMin)return false;
 if(w.dayMax!==undefined&&(Number(s.day)||1)>w.dayMax)return false;
 if(w.period!==undefined&&Number(s.period)!==w.period)return false;
 if(w.house&&s.house!==w.house)return false;
 if(w.flag&&!(s.flags&&s.flags[w.flag]))return false;
 if(w.notFlag&&s.flags&&s.flags[w.notFlag])return false;
 if(w.notFlag&&s.storylets&&s.storylets.seen&&s.storylets.seen[w.notFlag])return false;
 if(s.storylets&&s.storylets.seen&&s.storylets.seen[e.id])return false;
 return true;
}
/* 睡醒即触发：第一夜结束后 core-ui 的醒来过场走完会调用 onWake()。
   不隔空、不瞬移：此刻玩家已经被过场送回宿舍，剧情卡就在床边现场打开。 */
function wakeCard(){
 const s=state();if(!s)return null;
 return WAKE_CARDS.find(c=>visible(c))||null;
}
function onWake(){
 const c=wakeCard();
 if(!c||!window.HWStorylets||typeof window.HWStorylets.openById!=="function")return null;
 window.HWStorylets.openById(c.id);
 return c.id;
}
function modalShowing(){
 try{const b=document.getElementById("modalBg");return !!b&&b.classList.contains("on")}catch(e){return false}
}
/* 兜底：醒来过场若被存档载入/跳过后，只要仍在第二天清晨宿舍，进场或刷新 HUD 也会补播。 */
function tryAuto(){
 if(modalShowing())return false;
 const c=wakeCard();
 return c?!!onWake():false;
}
if(window.HWScene&&typeof window.HWScene.on==="function")HWScene.on("entered",function(ctx){
 if(ctx&&ctx.id==="dorm")setTimeout(tryAuto,220);
});
if(window.HWHooks&&typeof window.HWHooks.chain==="function"&&typeof window.renderHUD==="function"){
 const oldRender=window.renderHUD;
 HWHooks.chain("renderHUD",function(){
  const r=oldRender.apply(this,arguments);setTimeout(tryAuto,120);return r;
 },"year1WakeAuto");
}

const added=window.HWStorylets&&typeof window.HWStorylets.addEvents==="function"
 ?window.HWStorylets.addEvents(CARDS):0;
window.HWYearOneExtra={
 cards:()=>CARDS.slice(),
 ids:()=>CARDS.map(c=>c.id),
 added:()=>added,
 visible:(id)=>visible(CARDS.find(c=>c.id===id)),
 wakeCard:wakeCard,onWake:onWake,tryAuto:tryAuto,
 test:function(){
  const all=CARDS.map(c=>JSON.stringify(c)).join("");
  const noWakeSpot=typeof SCENES==="undefined"||!(SCENES.dorm&&SCENES.dorm.spots||[]).some(s=>s.__hwExtraCard==="室友的清晨催促");
  return CARDS.length===4&&CARDS.every(c=>c.id&&c.title&&c.place&&c.text&&c.opts.length>=2&&c.opts.every(o=>o.label&&o.ok&&o.fx))&&
   typeof onWake==="function"&&typeof tryAuto==="function"&&WAKE_CARDS.every(c=>c.when.dayMin===2&&c.when.period===0)&&
   noWakeSpot&&WAKE_CARDS.length===4&&
   all.indexOf("奇洛")<0&&all.indexOf("功能解锁")<0&&all.indexOf("进入小游戏")<0&&
   all.indexOf("今天上午")<0&&all.indexOf("皮克林教授")>=0;
 }
};
})();
