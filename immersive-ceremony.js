/* Hogwarts Life · 时间压力与仪式感层
 * 1) 时间压力：在读档指引条追加「临近必修/夜深」的软提示，不改变任何时段判定。
 * 2) 仪式感过场：为上课、考试、学院杯注册专用过场脚本，并以不打断的字幕条呈现，
 *    关键节点只在首次触发时播放，可重复调用不叠加。
 * 全部为增量钩子；核心流程未加载或钩子缺失时行为完全不变。
 */
(function(){
"use strict";
if(window.__hwImmersiveCeremonyLoaded)return;
window.__hwImmersiveCeremonyLoaded=true;

/* ---------- 时间压力软提示 ---------- */
function IC_timePressure(){
  if(typeof S==="undefined"||!S||!S.house||S.chapter<5)return "";
  if(typeof isWeekend==="function"&&isWeekend())return "<span class='small' style='color:#8a7c5a'> · 周末没有点名，但夜晚还是会越来越深。</span>";
  const p=Number(S.period)||0;
  if(p>=4)return "<span class='small' style='color:#a98b6a'> · 夜深了，走廊的画像开始互道晚安；再逛下去，清晨会很难熬。</span>";
  if(p===1||p===2){
    const done=typeof periodDone==="function"&&periodDone();
    if(!done)return "<span class='small' style='color:#b08a5a'> · 教授已经开始点名，别让这一时段白白过去。</span>";
  }
  return "";
}
window.HWTimePressure=IC_timePressure;

/* ---------- 仪式过场脚本（注册进 CUTSCENES，供需要时调用） ---------- */
var IC_ART=`<svg width="440" height="120" viewBox="0 0 440 120" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-linejoin="round"><path d="M0 96h440v24H0z" fill="rgba(20,18,26,.55)" stroke="none"/><circle cx="220" cy="52" r="30" fill="rgba(184,137,43,.12)"/><path d="M220 16v72M204 30h32M198 44h44M204 58h32" opacity=".7"/><path d="M60 24l10-8M96 40l12-4M356 26l-10-8M332 42l-12-4" opacity=".5"/></svg>`;
function IC_registerCuts(){
  if(typeof CUTSCENES==="undefined")return;
  if(!CUTSCENES.ic_class)CUTSCENES.ic_class={chapter:"课堂的钟声",scenes:[{art:IC_ART,title:"上课",lines:[
    "走廊尽头的钟敲了三下，喧闹像被谁按了下去。",
    "学生们鱼贯进入教室，羽毛笔与羊皮纸的窸窣声此起彼伏。",
    "教授抬手，教室里安静下来——新的一课开始了。"
  ]}]};
  if(!CUTSCENES.ic_exam)CUTSCENES.ic_exam={chapter:"第一学年 · 期末考试",scenes:[{art:IC_ART,title:"礼堂的试场",lines:[
    "礼堂的长桌被重新排开，中间留出一个个隔间。",
    "羊皮纸发下来时，整个大厅只剩笔尖划过的声音。",
    "这一年学到的东西，都写在今天这几张纸上了。"
  ]}]};
  if(!CUTSCENES.ic_cup)CUTSCENES.ic_cup={chapter:"第一学年 · 学院杯",scenes:[{art:IC_ART,title:"学年末宴会",lines:[
    "礼堂的天花板映着夏夜星空，四张长桌难得坐得满满当当。",
    "四院沙漏里的宝石停止了流动，数字定格在最后的刻度上。",
    "院长站起身，礼堂里的呼吸声都轻了下去——要宣布学院杯了。"
  ]}]};
}
IC_registerCuts();

/* ---------- 不打断的字幕条（仪式感提示，不劫持核心弹窗） ---------- */
function IC_banner(title,text){
  let el=document.getElementById("hwCermBanner");
  if(!el){
    el=document.createElement("div");el.id="hwCermBanner";
    el.style.cssText="position:fixed;left:50%;top:14%;transform:translateX(-50%);z-index:9998;pointer-events:none;padding:10px 18px;border:1px solid #c9a227;border-radius:6px;background:rgba(24,20,14,.92);color:#f2dfae;text-align:center;box-shadow:0 4px 20px rgba(0,0,0,.5);opacity:0;transition:opacity .4s;max-width:80%";
    if(document.body)document.body.appendChild(el);
  }
  if(!el)return;
  el.innerHTML="<div style='font-size:15px;letter-spacing:2px;color:#c9a227'>"+title+"</div><div style='font-size:12px;margin-top:4px;line-height:1.6'>"+text+"</div>";
  el.style.opacity="1";
  clearTimeout(el._t);el._t=setTimeout(()=>{el.style.opacity="0"},3600);
}

/* 首次触发的字幕：用 S.flags 记录，绝不改数值 */
function IC_once(key,title,text){
  if(!S||!S.flags)return false;
  const k="icCeremony_"+key;
  if(S.flags[k])return false;
  S.flags[k]=true;
  if(typeof saveGame==="function")saveGame();
  IC_banner(title,text);
  return true;
}

/* 挂到安全的公开 API：上课小游戏、考试、学院杯 */
const oldStart=(typeof window.startSchoolGame==="function")?window.startSchoolGame:null;
if(oldStart)HWHooks.chain("startSchoolGame",function(a,extra){
  /* 用字幕条而非全屏过场，避免覆盖小游戏弹窗 */
  IC_once("class","第一堂课","钟声落下，教室安静下来。新的一课开始了。");
  return oldStart.apply(this,arguments);
},"immersiveCeremony");
/* 考试与学院杯：挂到公开函数（若存在） */
if(window.HWYearOneCompletion&&typeof window.HWYearOneCompletion.answerExam==="function"){
  const oldAnswer=window.HWYearOneCompletion.answerExam;
  window.HWYearOneCompletion.answerExam=function(){
    IC_once("exam","期末考试","羊皮纸发下来，这一年都写在今天。");
    return oldAnswer.apply(this,arguments);
  };
}
if(window.HWYearOneCalendar&&typeof window.HWYearOneCalendar.choose==="function"){
  const oldChoose=window.HWYearOneCalendar.choose;
  window.HWYearOneCalendar.choose=function(i){
    /* choose(0) 是学院杯揭晓入口 */
    if(i===0)IC_once("cup","学年末宴会","四院沙漏停住了，要宣布学院杯了。");
    return oldChoose.apply(this,arguments);
  };
}

window.HWImmersery={
  registerCuts:IC_registerCuts,
  banner:IC_banner,
  once:IC_once,
  timePressure:IC_timePressure,
  test:function(){
    return typeof window.HWTimePressure==="function"&&typeof CUTSCENES!=="undefined"&&
      !!CUTSCENES.ic_class&&!!CUTSCENES.ic_exam&&!!CUTSCENES.ic_cup;
  }
};
})();
