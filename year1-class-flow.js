/* 霍格沃茨生活 · 第一学年前期主线流程控制
 * 目标：让「睡醒 → 去教室 → 上课剧情 → 课堂练习 → 下课后续」连成一条自动主线，
 *       期间引导只指向唯一目标，下方「此刻可做」不上来抢线，避免误点行动卡瞬移到别处。
 * 纯增量：场景用 HWShared 风格补进 SCENES/ROUTES；用 HWHooks.chain 挂 startSchoolGame 与
 *         finishSchoolGame，不覆盖全局、不改任何数值判定。注释与分镜不入可见文本。
 */
(function(){
"use strict";
if(window.__hwClassFlowLoaded)return;
window.__hwClassFlowLoaded=true;

var state=function(){return (typeof S!=="undefined")?S:null};
function firstYear(){var s=state();return !!(s&&(typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1))}
function dayNum(){var s=state();return s?Number(s.day)||1:1}
function periodNum(){var s=state();return s?Number(s.period)||0:0}
function chapterNum(){var s=state();return s?Number(s.chapter)||0:0}
function hasFlag(f){var s=state();return !!(s&&s.flags&&s.flags[f])}
function setFlag(f,v){var s=state();if(!s)return;s.flags=s.flags||{};s.flags[f]=(v===undefined?true:v);if(window.saveGame)window.saveGame()}
function modalShowing(){try{var b=document.getElementById("modalBg");return !!b&&b.classList.contains("on")}catch(e){return false}}
function miniShowing(){try{var m=document.getElementById("miniWrap");return !!m&&m.classList.contains("on")}catch(e){return false}}

/* ---------- 1) 独立教室场景：魔咒教室 / 防御术教室 ---------- */
function makeClassRoom(id,name,tip,label){
 if(typeof SCENES==="undefined"||SCENES[id])return;
 SCENES[id]={
  name:name,spawn:{x:480,y:520},hint:tip,text:tip,
  bounds:{x0:60,y0:110,x1:900,y1:540},walls:[],lights:[{x:480,y:180,r:170}],
  draw:function(ctx,t){
   ctx.fillStyle="#2b2620";ctx.fillRect(0,0,960,600);
   if(typeof stone==="function")stone(0,110,960,430);
   if(typeof rr==="function"){rr(300,120,360,70,3,"#26352c","#121a15",3);rr(300,120,360,70,3,null,"rgba(201,162,39,.55)",2)}
   if(typeof txt==="function")txt(label,480,152,20,"#e8d8ac");
   /* 阶梯课桌 */
   for(var r=0;r<3;r++)for(var c=0;c<5;c++){
    var x=170+c*155,y=270+r*88;
    if(typeof rr==="function"){rr(x-50,y-24,100,48,3,"#6b4a2c","#382518",2);rr(x-44,y-20,34,10,1,"rgba(240,230,200,.35)")}
   }
   /* 讲台道具：魔杖盒 / 铁皮木偶 */
   if(id==="charms_class"){
    if(typeof rr==="function")rr(452,218,56,26,3,"#3a2a1a","#8d6b1d",2);
    if(typeof txt==="function")txt("✦",480,232,18,"#ffe09a");
   }else{
    if(typeof rr==="function")rr(456,206,48,40,3,"#5a5a52","#2e2e2a",2);
    if(typeof txt==="function")txt("⚔",480,228,20,"#e0b0a0");
   }
   if(typeof candle==="function"){candle(330,196,t,.8);candle(630,196,t,.8)}
   ctx.fillStyle="rgba(255,210,140,.05)";ctx.fillRect(0,110,960,430);
  },
  spots:[{x:480,y:250,r:42,label:"今日课程",icon:"✦",fn:function(){if(typeof attendClass==="function")attendClass()}}],
  exits:[{x:406,y:514,w:148,h:26,label:"主楼梯 · 上层",to:"staircase_upper"}]
 };
}
makeClassRoom("charms_class","三楼魔咒教室","皮克林教授的魔咒课堂 · 银蓝光印与荧光闪烁","✦ 魔咒教室 ✦");
makeClassRoom("defense_class","二楼防御术教室","沃德教授的实战课堂 · 铁皮训练木偶","✦ 黑魔法防御术 ✦");
if(typeof ROUTES!=="undefined"){
 ["charms_class","defense_class"].forEach(function(id){
  if(!ROUTES[id])ROUTES[id]=["staircase_upper"];
  else if(ROUTES[id].indexOf("staircase_upper")<0)ROUTES[id].push("staircase_upper");
 });
}

/* ---------- 2) 主线流程判定：当前是否处在「必须走主线」的窗口 ----------
 * 抵校/分院/回塔楼（chapter 0~4）与第二周第一天（day2）的
 * 睡醒→魔咒→防御术→睡前。窗口内引导单指主线、此刻可做收起。
 * 决斗教室的艾琳是第二章支线：靠剧情文本里的眼神与未说完的话自然引出，
 * 不列为指引目标，也不在课后直接写出「去四楼触发」。
 */
/* 注：睡醒（day2/period0）由 year1-extra-cards 的 wakeCard 独立负责，已有正确指引，这里不接管。 */
var CLASS_STEPS=[
 {id:"class_charms",flag:"t02_charms_prelude_done",place:"charms_class",title:"魔咒教室 · 荧光闪烁",match:function(d,p){return d===2&&p===1}},
 {id:"class_defense",flag:"t03_defense_prelude_done",place:"defense_class",title:"黑魔法防御术 · 红火花冲击",match:function(d,p){return d===2&&p===2}}
];
/* 第二章支线：仍由场景里的剧情卡自动展开，但不占指引，不在课后报地点。 */
var SIDE_DUEL={id:"y1c2_duel_erin",flag:"y1c2_duel_done",place:"duelroom",title:"决斗教室 · 艾琳"};
function currentStep(){
 var s=state();if(!s||!firstYear())return null;
 var d=dayNum(),p=periodNum();
 /* 先按当前时段精确匹配：保证该上课时指向对应教室。 */
 for(var i=0;i<CLASS_STEPS.length;i++){
  var st=CLASS_STEPS[i];
  if(st.match(d,p)&&!hasFlag(st.flag)&&!(s.storylets&&s.storylets.seen&&s.storylets.seen[st.id]))return st;
 }
 if(d!==2)return null;
 /* 睡醒对话还没看完时，不接管：交给 story-gate 指回宿舍床边。 */
 var h=s.house||"gryffindor";
 if(!hasFlag("t01_wake_done")&&!(s.storylets&&s.storylets.seen&&s.storylets.seen["t01_wake_"+h]))return null;
 /* 时段被跳过、或睡醒/下课把 period 推走后，仍按剧情顺序兜底：
    第一周正课没走完就一直是主线窗口，不能中途放开自由行动让玩家瞬移去别的课。 */
 for(var j=0;j<CLASS_STEPS.length;j++){
  var nx=CLASS_STEPS[j];
  if(!hasFlag(nx.flag)&&!(s.storylets&&s.storylets.seen&&s.storylets.seen[nx.id]))return nx;
 }
 return null;
}
/* 主线进行中 = 抵校/分院窗口，或第一周上课窗口还有未完成步骤。*/
function active(){
 var s=state();if(!s||!firstYear())return false;
 var ch=chapterNum();
 if(ch>=0&&ch<=4)return true;
 return !!currentStep();
}
function focus(){
 var s=state();if(!s||!firstYear())return null;
 var ch=chapterNum();
 if(ch===0)return {tag:"入学准备",title:"置办行装 · 前往站台",place:!s.wand||!s.robe||!s.books?"diagon":"platform"};
 if(ch===1)return {tag:"旅程",title:"登上霍格沃茨特快 · 到站",place:"train"};
 if(ch===2)return {tag:"抵达霍格沃茨",title:"穿过门厅 · 走进大礼堂",place:hasFlag("y1c1_arrival_done")?"hall":"entrance"};
 if(ch===3)return {tag:"开学宴",title:"跟随级长前往公共休息室",place:"hall"};
 if(ch===4)return {tag:"回塔楼",title:"去宿舍度过第一夜",place:hasFlag("y1c1_walk_done")?"dorm":"common"};
 var st=currentStep();
 if(st)return {tag:"第一周正课",title:st.title,place:st.place};
 return null;
}

/* ---------- 3) 进教室自动播上课剧情 + 下课续接 ---------- */
/* 用 class-prelude 已落地的原稿文本；这里只负责在正确场景自动开场与续场。 */
function preludeText(kind){
 var P=window.HWClassPrelude&&window.HWClassPrelude.raw?window.HWClassPrelude.raw():null;
 return P&&P[kind]?P[kind]:null;
}
function openStory(title,html,foot){
 if(typeof window.showModal!=="function")return;
 if(typeof window.HWPages==="object"&&typeof window.HWPages.show==="function"&&foot){
  window.HWPages.show(title,html,foot);return;
 }
 var btn="<button class='choice' onclick='HWClassFlow.close()'>继续 →</button>";
 window.showModal(title,html+btn);
}
function close(){if(typeof window.closeModal==="function")window.closeModal()}

function playCharms(){
 var s=state();if(!s||!firstYear()||hasFlag("t02_charms_prelude_done"))return false;
 if(modalShowing()||miniShowing())return false;
 var p=preludeText("charms");if(!p)return false;
 var html="<p class='lead'>"+p.text+"</p>";
 var foot=p.opts.map(function(o,i){return "<button class='choice' onclick='HWClassFlow.pick(\"charms\","+i+")'>"+o.label+"</button>"}).join("");
 openStory("魔咒教室 · 荧光闪烁",html,foot);
 return true;
}
function playDefense(){
 var s=state();if(!s||!firstYear()||hasFlag("t03_defense_prelude_done"))return false;
 if(modalShowing()||miniShowing())return false;
 var p=preludeText("defense");if(!p)return false;
 var html="<p class='lead'>"+p.text+"</p>";
 var foot=p.opts.map(function(o,i){return "<button class='choice' onclick='HWClassFlow.pick(\"defense\","+i+")'>"+o.label+"</button>"}).join("");
 openStory("黑魔法防御术 · 红火花冲击",html,foot);
 return true;
}
/* 进店即播：与对角巷一致，只看真实场景 + 无其它弹窗。 */
function tryAuto(place){
 if(!firstYear())return false;
 if(place==="charms_class")return playCharms();
 if(place==="defense_class")return playDefense();
 return false;
}

function startClass(kind){
 if(typeof window.startSchoolGame!=="function")return;
 var a={id:kind==="charms"?"class_charms":"class_defense",subject:kind,
  n:kind==="charms"?"魔咒基础 · 荧光闪烁":"黑魔法防御术",place:kind==="charms"?"charms_class":"defense_class",
  d:"",fx:[],required:true};
 /* 前奏已经由本模块播过，避免 class-prelude 再弹一次 */
 if(window.HWClassPrelude)window.HWClassPrelude.__suppress=true;
 lastClass=kind;
 window.startSchoolGame(a);
}

var AFTER={
 charms:"下课铃刚响，旁边的托比一边把羽毛笔乱塞进包里，一边拿胳膊肘碰了碰你：“走，先下楼啃两块馅饼！坐前排的艾薇刚说下午的黑魔法防御术在二楼尽头那间大空屋上——听说那位沃德教授性子直得很，第一堂课就直接搬了一屋子套铁皮的假人让人真动手打！午饭多塞两块烤土豆啊，别下午举不起魔杖！”",
 defense:"沃德教授把那张「红火花冲击」手写卡片拍进你手里，转身去收训练木偶。托比在旁边揉着胳膊直吸气，前排那个黑发高马尾的女生却把袖扣又扣紧了一格，翻开密密麻麻的羊皮纸笔记。收本子时她抬头看了你一眼，像是还有半句话没说完。"
};

function afterClass(kind){
 var s=state();if(!s||!firstYear())return;
 var flag=kind==="charms"?"t02_charms_prelude_done":"t03_defense_prelude_done";
 if(hasFlag(flag))return;
 setFlag(flag,true);
 if(kind==="defense"){
  s.cards=Array.isArray(s.cards)?s.cards:[];
  if(s.cards.indexOf("red_spark")<0)s.cards.push("red_spark");
 }
 var txt2=AFTER[kind]||"";
 var nextHtml="<div class='rule'></div><p class='lead'>"+txt2+"</p>";
 if(kind==="charms"){
  /* 下午的防御术是必修主线，可以明说下一站；支线只留在人物台词里，不当任务派发。 */
  var nextPlace="defense_class";
  nextHtml+="<p class='small'>下一段会在<b class='kw'>"+(typeof SCENES!=="undefined"&&SCENES[nextPlace]?SCENES[nextPlace].name:nextPlace)+"</b>自动展开。</p>";
 }else{
  nextHtml+="<p class='small'>她合上笔记时那一下停顿，你记在了心里。</p>";
 }
 nextHtml+="<button class='choice' onclick='HWClassFlow.close()'>知道了</button>";
 if(typeof window.showModal==="function")window.showModal((kind==="charms"?"魔咒课":"防御术课")+" · 课后",nextHtml);
 if(window.saveGame)window.saveGame();
 if(typeof window.renderHUD==="function")window.renderHUD();
}

/* ---------- 4) 挂接 ---------- */
if(window.HWScene&&typeof window.HWScene.on==="function"){
 window.HWScene.on("entered",function(ctx){
  if(!ctx||ctx.silent)return;
  setTimeout(function(){tryAuto(ctx.id)},260);
 });
}
/* 下课续接：课堂小游戏结算会关掉 #miniWrap 并调用 renderHUD。
   在 renderHUD 钩子里检测「刚上完的课 + miniWrap 已关闭」，播课后文本。 */
var lastClass=null;
if(window.HWHooks&&typeof window.HWHooks.chain==="function"&&typeof window.renderHUD==="function"){
 var oldRender=window.renderHUD;
 window.HWHooks.chain("renderHUD",function(){
  var r=oldRender.apply(this,arguments);
  var s=state();
  if(s&&s.scene)setTimeout(function(){tryAuto(s.scene)},90);
  if(lastClass&&!miniShowing()&&firstYear()&&s&&s.day===2){
   var sub=lastClass;lastClass=null;
   setTimeout(function(){afterClass(sub)},140);
  }
  return r;
 },"classFlowAuto");
}

/* 给指引/清单用的窄接口：只在「第一周正课」窗口收起自由行动。
   抵校、采购、站台、寝室的原有指引已各自正确，不被这里覆盖。 */
function classWindow(){return !!currentStep()}
function classFocus(){
 var st=currentStep();if(!st)return null;
 return {tag:"第一周正课",title:st.title,place:st.place};
}

window.HWClassFlow={
 active:active,focus:focus,currentStep:currentStep,tryAuto:tryAuto,
 classWindow:classWindow,classFocus:classFocus,
 pick:function(kind,i){
  var p=preludeText(kind);
  if(!p||!p.opts||!p.opts[i])return;
  var s=state();if(!s)return;
  if(typeof window.closeModal==="function")window.closeModal();
  startClass(kind);
 },
 afterClass:afterClass,
 suppressClassPrelude:function(){if(window.HWClassPrelude)window.HWClassPrelude.__suppress=true},
 close:close,
 test:function(){
  return !!(typeof SCENES!=="undefined"&&SCENES.charms_class&&SCENES.defense_class&&
   ROUTES.staircase_upper.indexOf("charms_class")>=0&&ROUTES.staircase_upper.indexOf("defense_class")>=0&&
   typeof active==="function"&&CLASS_STEPS.length===2&&SIDE_DUEL.place==="duelroom"&&
   AFTER.charms&&AFTER.defense&&!/前往|触发|按指引/.test(AFTER.defense));
 }
};
})();
