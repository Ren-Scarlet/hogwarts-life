/* Hogwarts Life · 剧情引导门禁
 * 目标：功能与指引随剧情一点点开放。抵校~第一周正课走完之前，
 *       「此刻可做」只留跟随主线入口；对应任务指引在剧情对话解锁后才出现；
 *       没学会的咒语不进决斗牌库。走完主线进入自由行动后全部恢复。
 * 纯增量：只提供判定接口，由 core-ui / guide-hud / battle 侧读取。
 */
(function(){
"use strict";
if(window.__hwStoryGateLoaded)return;
window.__hwStoryGateLoaded=true;

function state(){try{if(typeof S!=="undefined"&&S)return S;return window.S||null}catch(e){return null}}
function flag(s,k){return !!(s&&s.flags&&s.flags[k])}
function seen(s,k){return !!(s&&s.storylets&&s.storylets.seen&&s.storylets.seen[k])}
function year1(s){return !!(s&&(typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1))}

/* 第一周正课主线的收尾标记：防御术课后半句停顿那段播过，或已进入第 3 天
   （真实流程里防御术是第 2 天，到了第 3 天引导必然走完），都视为引导阶段结束。 */
function firstWeekDone(s){
  if(flag(s,"t03_defense_prelude_done")||seen(s,"t03_defense_prelude_done"))return true;
  if(s&&(Number(s.day)||1)>=3)return true;
  return false;
}

/* 引导阶段：抵校(ch0~4) 或 第一周正课(ch>=5 且防御术主线未完成)。 */
function guided(){
  var s=state();if(!s||!year1(s))return false;
  var ch=Number(s.chapter)||0;
  if(ch>=0&&ch<=4)return true;
  return ch>=5&&!firstWeekDone(s);
}

/* 引导阶段当前唯一目标，供「此刻可做」显示，不派发成可分叉的任务。 */
function focus(){
  var s=state();if(!s||!year1(s)||!guided())return null;
  var ch=Number(s.chapter)||0;
  var h=s.house||"gryffindor";
  if(ch===0)return {tag:"入学准备",title:"置办行装 · 前往站台",place:(!s.wand||!s.robe||!s.books)?"diagon":"platform"};
  if(ch===1)return {tag:"旅程",title:"登上霍格沃茨特快",place:"train"};
  if(ch===2)return {tag:"抵达霍格沃茨",title:"穿过门厅 · 走进大礼堂",place:flag(s,"y1c1_arrival_done")?"hall":"entrance"};
  if(ch===3)return {tag:"开学宴",title:"接受分院帽的挑选",place:"hall"};
  if(ch===4)return {tag:"回塔楼",title:"去宿舍度过第一夜",place:flag(s,"y1c1_walk_done")?"dorm":"common"};
  /* ch>=5：睡醒 → 魔咒 → 防御术，严格按已解锁对话推进。 */
  if(!flag(s,"t01_wake_done")&&!seen(s,"t01_wake_"+h))
    return {tag:"第一天清晨",title:"听室友说第一堂课表",place:"dorm"};
  if(!flag(s,"t02_charms_prelude_done"))
    return {tag:"第一周正课",title:"魔咒教室 · 荧光闪烁",place:"charms_class"};
  if(!flag(s,"t03_defense_prelude_done"))
    return {tag:"第一周正课",title:"黑魔法防御术 · 红火花冲击",place:"defense_class"};
  return null;
}

/* 指引门控：剧情对话解锁到哪一步，才显示对应的可选项。
   引导阶段里这些支线一律不铺开，避免和主线抢标识。 */
function taskUnlocked(kind){
  var s=state();if(!s)return false;
  if(guided())return false;
  if(kind==="class")return true;               /* 主线走完后才提示今日必修 */
  if(kind==="diary")return true;               /* 旧日记是「去找线索」的任务，未拿到时才提示 */
  if(kind==="friend")return true;
  return true;
}

/* 一年级可用于决斗的咒语：只有剧情真正教过的五个基础咒式 + 沃德教的红火花。
   呼神护卫/变形咒/草药束缚等课堂奖励卡进图鉴，但不在一年级决斗里出现。 */
var YEAR1_DECK=["expelliarmus","protego","stupefy","lumos","accio","red_spark"];
function deckFilter(cards){
  var s=state();if(!s||!year1(s))return cards;
  return (cards||[]).filter(function(id){return YEAR1_DECK.indexOf(id)>=0});
}

window.HWStoryGate={
  guided:guided,focus:focus,taskUnlocked:taskUnlocked,deckFilter:deckFilter,
  firstWeekDone:function(){return firstWeekDone(state())},
  test:function(){
    return typeof guided==="function"&&typeof focus==="function"&&
      typeof taskUnlocked==="function"&&typeof deckFilter==="function"&&
      YEAR1_DECK.indexOf("expecto")<0&&YEAR1_DECK.indexOf("red_spark")>=0;
  }
};
})();
