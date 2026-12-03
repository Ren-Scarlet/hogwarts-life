/* 霍格沃茨：旅程状态、入学阶段与双向出入口规则 */
(function(){
"use strict";
if(window.__hwJourneyRulesLoaded)return;
window.__hwJourneyRulesLoaded=true;

function state(){return typeof S!=="undefined"?S:null}
function save(){if(typeof window.saveGame==="function")window.saveGame()}
function say(title,html){if(typeof window.showModal==="function")window.showModal(title,html)}
function toast(msg){if(typeof window.toast==="function")window.toast(msg)}
function ensureJourney(){
 const s=state();if(!s)return null;
 if(!s.journeyTrain||typeof s.journeyTrain!=="object")s.journeyTrain={active:false,visited:{},progress:0,arrived:false};
 if(!s.journeyTrain.visited)s.journeyTrain.visited={};
 return s.journeyTrain;
}
function trainReady(){const j=ensureJourney();return !!(j&&j.progress>=3)}
function setArrivalDoorVisible(visible){
 const sc=typeof SCENES!=="undefined"?SCENES.train:null;if(!sc)return;
 const e=(sc.exits||[]).find(x=>x.__hwJourneyArrival);if(!e)return;
 if(!e.__hwJourneyOriginal)e.__hwJourneyOriginal={x:e.x,y:e.y,w:e.w,h:e.h};
 if(visible)Object.assign(e,e.__hwJourneyOriginal);
 else{e.x=-500;e.y=-500;e.w=1;e.h=1}
}
function addTrainProgress(key){
 const s=state(),j=ensureJourney();if(!s||!j||!j.active||j.visited[key])return false;
 j.visited[key]=true;j.progress=Object.keys(j.visited).filter(k=>j.visited[k]).length;
 save();
 if(j.progress>=3){
  toast("列车广播：霍格沃茨站即将到达。可以前往车尾准备下车了。");
  setArrivalDoorVisible(true);
  const sc=typeof SCENES!=="undefined"?SCENES.train:null;if(sc)sc.hint="列车即将到站 · 已完成 "+j.progress+" 项旅途调查 · 前往车尾下车";
 }else toast("旅途记录 "+j.progress+" / 3 · 继续在车厢里看看");
 return true;
}
const TRAIN_MOMENTS={
 baggage:{title:"行李架上的异响",text:"车厢忽然颠簸了一下。头顶的行李架传来一阵急促的抓挠声，一只猫头鹰笼正在缓慢向边缘滑动。笼子旁的新生紧张得不敢伸手。",choices:[
  ["先扶住笼子，再检查门闩","你稳稳托住笼底，把门闩重新扣紧。猫头鹰安静下来，笼子的主人向你连声道谢。","courage",2],
  ["请乘客让开通道，叫来列车员","列车员很快赶来，把笼子放到安全的位置。你注意到这节车厢里的人开始互相帮忙。","charm",2]
 ]},
 corridor:{title:"车厢连接处",text:"你走到两节车厢之间。脚下的金属连接板随着列车节奏轻轻震动，门边夹着一张被风吹皱的车票，远处传来推车女巫的吆喝。",choices:[
  ["捡起车票，交给列车员","列车员认出车票属于一名低年级学生。他向你道谢，并答应把失物送回去。","knowledge",2],
  ["沿着走廊看看还有谁需要帮忙","你发现一位乘客的行李卡在门边，帮忙挪开后，通道终于恢复畅通。","charm",2]
 ]},
 compartment:{title:"陌生包厢里的谈话",text:"隔壁包厢的几名新生正围着一张手绘地图争论。有人认为地图标记的是霍格沃茨的塔楼，也有人觉得那只是某个麻瓜庄园。看见你经过，他们邀请你一起看看。",choices:[
  ["仔细研究地图上的地形","你从湖岸和山脊的比例看出，这张地图画的确实是学校附近。几名新生对你的观察力印象深刻。","knowledge",2],
  ["先介绍自己，听听他们的猜测","气氛很快轻松起来。你们交换了名字，约好到学校后再一起寻找地图上的地点。","charm",2]
 ]}
};
function trainMoment(key){
 const s=state(),j=ensureJourney(),m=TRAIN_MOMENTS[key];
 if(!s||!j||!j.active||!m||j.visited[key])return;
 addTrainProgress(key);
 const html="<p class='lead'>"+m.text+"</p>"+m.choices.map((c,i)=>"<button class='choice' onclick='window.HWJourney.chooseTrain("+JSON.stringify(key)+","+i+")'>"+c[0]+"</button>").join("");
 say(m.title,html);
}
function chooseTrain(key,index){
 const s=state(),j=ensureJourney(),m=TRAIN_MOMENTS[key],c=m&&m.choices[index];if(!s||!j||!c)return;
 const stat=c[2],value=c[3];
 s.stats=s.stats||{};s.stats[stat]=Math.min(100,(s.stats[stat]||0)+value);
 if(key==="compartment"){s.relations=s.relations||{};s.relations.finn=Math.min(100,(s.relations.finn||0)+2)}
 if(typeof window.addJournal==="function")window.addJournal("霍格沃茨特快",m.title+"："+c[1]);
 save();if(typeof window.renderHUD==="function")window.renderHUD();
 say(m.title,"<p class='lead'>"+c[1]+"</p><p class='small'>"+({courage:"勇气",knowledge:"学识",charm:"魅力"}[stat])+" +"+value+"</p>");
}
function gateMessage(id,s){
 const names={hall:"大礼堂",common:"公共休息室",dorm:"宿舍"};
 if(s.journeyTrain&&s.journeyTrain.active&&id!=="train"&&!s.journeyTrain.allowArrival){
  say("列车尚未到站","<p class='lead'>霍格沃茨特快仍在行驶。车门已经锁好，列车员提醒你先在车厢里活动，等广播通知到站后再下车。</p>");return false;
 }
 if(s.chapter===2&&id!=="hall"&&id!=="entrance"){
  say("先参加开学宴","<p class='lead'>你刚跟随新生队伍进入城堡。教授们正在大礼堂等候，分院仪式还没有开始。现在不能独自去探索城堡。</p>");return false;
 }
 if(s.chapter===3&&id!=="hall"&&!(id==="common"&&s.flags&&s.flags.hwTourComplete)){
  say("先跟上级长","<p class='lead'>分院仪式刚结束，级长正在大礼堂门口等你。跟上队伍回到学院塔楼，熟悉公共休息室和宿舍后再自由活动。</p>");return false;
 }
 if(s.chapter===4&&id!=="common"&&id!=="dorm"){
  say("先安顿好行李","<p class='lead'>这是你在霍格沃茨的第一个晚上。先回公共休息室，再去宿舍放下行李。明天早晨，城堡才会真正向你展开。</p>");return false;
 }
 if(s.chapter<5&&s.chapter>=2&&id==="common"&&s.chapter===3&&!(s.flags&&s.flags.hwTourComplete)){
  say("跟随级长","<p class='lead'>你还没有跟随级长回到学院塔楼。先完成带路的过场。</p>");return false;
 }
 return true;
}
function reciprocalSpawn(from,to){
 const all=typeof SCENES!=="undefined"?SCENES:null;if(!all||!all[to])return null;
 const dest=all[to],exits=dest.exits||[];
 const e=exits.find(x=>x.to===from);
 if(!e)return null;
 const x=e.w!==undefined?e.x+e.w/2:e.x;
 const y=e.h!==undefined?e.y+e.h/2:e.y;
 const b=dest.bounds||{x0:28,y0:78,x1:932,y1:556};
 const cx=(b.x0+b.x1)/2,cy=(b.y0+b.y1)/2,dx=cx-x,dy=cy-y,len=Math.hypot(dx,dy)||1;
 const px=x+dx/len*30,py=y+dy/len*30;
 return {x:Math.max(b.x0+18,Math.min(b.x1-18,px)),y:Math.max(b.y0+18,Math.min(b.y1-18,py))};
}
const oldChange=window.changeScene;
if(typeof oldChange==="function"){
 const wrapped=function(id,silent){
  const s=state();if(!s)return oldChange.apply(this,arguments);
  const from=s.scene;
  if(!gateMessage(id,s))return false;
  if(id==="train"&&!ensureJourney().active){
   if(from==="train"){
    s.journeyTrain.active=true;
   }else{
    if(from!=="platform"||s.chapter!==0&&s.chapter!==1){
     say("先从站台登车","<p class='lead'>霍格沃茨特快只能从九又四分之三站台登上。先完成对角巷的入学采购，再从站台上车。</p>");return false;
    }
    s.journeyTrain={active:true,visited:{},progress:0,arrived:false,allowArrival:false,startedDay:s.day||1};
    s.chapter=1;
    if(typeof window.addJournal==="function")window.addJournal("启程","我登上霍格沃茨特快。列车缓缓驶离站台，接下来要在车厢里度过一段旅程。");
   }
  }
  if(from==="train"&&id!=="train"&&s.journeyTrain&&s.journeyTrain.active&&!s.journeyTrain.allowArrival){
   say("不能中途下车","<p class='lead'>列车还没有到达霍格沃茨。车厢门被锁住了，不能在行驶途中离开。</p>");return false;
  }
  const entry=reciprocalSpawn(from,id);
  const result=oldChange.apply(this,arguments);
  if(result===false)return result;
  if(id==="train")setArrivalDoorVisible(trainReady());
  if(entry){s.px=entry.x;s.py=entry.y;if(typeof window.renderHUD==="function")window.renderHUD();if(typeof window.saveGame==="function")window.saveGame()}
  if(from==="train"&&id==="entrance"&&s.journeyTrain){
   s.journeyTrain.active=false;s.journeyTrain.allowArrival=false;s.journeyTrain.arrived=true;
   if(typeof window.addJournal==="function")window.addJournal("抵达","列车终于停靠在霍格沃茨站。我完成了旅途中的几次探索，跟随新生们下车。");
   if(typeof window.saveGame==="function")window.saveGame();
  }
  return result;
 };
 wrapped.__hwJourneyWrapped=true;window.changeScene=wrapped;
}
const oldCut=window.playCut;
if(typeof oldCut==="function")window.playCut=function(key,onDone){
 if(key!=="tour")return oldCut.apply(this,arguments);
 const s=state();if(s){s.flags=s.flags||{};s.flags.hwTourComplete=false}
 return oldCut.call(this,key,function(){const q=state();if(q){q.flags=q.flags||{};q.flags.hwTourComplete=true}if(onDone)onDone()});
};
const oldDo=window.doAction;
if(typeof oldDo==="function")window.doAction=function(){
 const s=state();if(s&&s.chapter<5){say("先完成入学流程","<p class='lead'>第一晚的安排还没有结束。请先参加分院仪式、跟随级长回塔楼，并在宿舍休息。明天开始，你就可以自由安排课程和探索。</p>");return}
 return oldDo.apply(this,arguments);
};
const oldTrainWindow=window.trainWindow;
if(typeof oldTrainWindow==="function")window.trainWindow=function(){
 const s=state(),j=ensureJourney();
 if(j&&j.active&&!j.visited.window)addTrainProgress("window");
 return oldTrainWindow.apply(this,arguments);
};
function setupTrain(){
 const sc=SCENES&&SCENES.train;if(!sc)return;
 (sc.spots||[]).forEach(p=>{
  if(p.label==="走进相邻包厢")p.show=()=>false;
  if(p.label==="看窗外的风景")p.show=()=>{const j=ensureJourney();return !!(j&&j.active&&!j.visited.window)};
 });
 sc.spots=sc.spots||[];
 if(!sc.spots.some(p=>p.__hwJourneyKey==="baggage"))sc.spots.push({x:820,y:360,r:34,label:"检查晃动的行李架",icon:"✦",__hwJourneyKey:"baggage",show:()=>{const j=ensureJourney();return !!(j&&j.active&&!j.visited.baggage)},fn:()=>trainMoment("baggage")});
 if(!sc.spots.some(p=>p.__hwJourneyKey==="corridor"))sc.spots.push({x:820,y:470,r:34,label:"查看车厢连接处",icon:"➤",__hwJourneyKey:"corridor",show:()=>{const j=ensureJourney();return !!(j&&j.active&&!j.visited.corridor)},fn:()=>trainMoment("corridor")});
 if(!sc.spots.some(p=>p.__hwJourneyKey==="compartment"))sc.spots.push({x:140,y:470,r:34,label:"拜访隔壁包厢",icon:"❀",__hwJourneyKey:"compartment",show:()=>{const j=ensureJourney();return !!(j&&j.active&&!j.visited.compartment)},fn:()=>trainMoment("compartment")});
 const exit=(sc.exits||[]).find(e=>e.label&&e.label.indexOf("到站")>=0);
 if(exit&&!exit.__hwJourneyWrapped){
  exit.__hwJourneyArrival=true;
  exit.__hwJourneyOriginal={x:exit.x,y:exit.y,w:exit.w,h:exit.h};
  if(!trainReady()){exit.x=-500;exit.y=-500;exit.w=1;exit.h=1}
  const original=exit.fn;exit.fn=function(){
   const j=ensureJourney();if(!j||!j.active)return;
   if(!trainReady()){
    say("还没到站","<p class='lead'>列车仍在行驶。你可以再去看看行李架、车厢连接处或隔壁包厢。完成至少三项不同的旅途调查后，广播才会通知你准备下车。</p><p class='small'>当前进度："+(j.progress||0)+" / 3</p>");return;
   }
   j.allowArrival=true;j.active=false;save();
   if(original)original();
  };exit.__hwJourneyWrapped=true;
 }
}
setupTrain();
if(typeof SCENES!=="undefined"&&SCENES.platform){
 const boarding=(SCENES.platform.spots||[]).find(p=>p.label==="登上火车");
 if(boarding&&!boarding.__hwJourneyWrapped){
  const original=boarding.fn;boarding.fn=function(){
   const s=state();if(s){s.chapter=1;s.journeyTrain={active:false,visited:{},progress:0,arrived:false,allowArrival:false,startedDay:s.day||1}}
   if(original)original();
  };boarding.__hwJourneyWrapped=true;
 }
}
window.HWJourney={
 trainProgress:()=>{const j=ensureJourney();return j?{active:j.active,progress:j.progress||0,visited:Object.keys(j.visited||{}),ready:trainReady()}:null},
 chooseTrain,trainMoment,
 test(){
  const scenes=typeof SCENES!=="undefined"?SCENES:{};
  return !!(scenes.train&&scenes.entrance&&scenes.hall&&typeof window.changeScene==="function"&&
    (scenes.train.exits||[]).some(e=>e.label&&e.label.indexOf("到站")>=0));
 }
};
if(state()){
 const s=state();ensureJourney();
 if(s.scene==="train"&&s.chapter===1&&!s.journeyTrain.arrived)s.journeyTrain.active=true;
}
})();
