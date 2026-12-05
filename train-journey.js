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
/* 到站门的显隐只切 __hwHidden，不再改写坐标。
   过去这里存一份 __hwJourneyOriginal 再 Object.assign 复位，而 train-journey 比
   scene-art 先加载，存到的是 core-world 的旧坐标 (406,514)；玩家在布局工具里
   把出口拖到新位置后，一到站就被旧坐标覆盖，落回可走范围之外，按钮点不到。
   坐标归布局配置唯一管理，门控只负责显隐标记（doorMark/findSpot/迷你地图都认它）。 */
function setArrivalDoorVisible(visible){
 const sc=typeof SCENES!=="undefined"?SCENES.train:null;if(!sc)return;
 const e=(sc.exits||[]).find(x=>x.__hwJourneyArrival);if(!e)return;
 if(visible)delete e.__hwHidden;
 else e.__hwHidden=true;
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
 baggage:{title:"行李架上的异响",text:`列车不知驶过哪处铁轨岔道，整节车厢猛地往左一歪！头顶高高的行李架上突然传来一阵刺耳的金属刮擦声和“扑棱棱”的尖叫——一只系着红丝带的猫头鹰笼正在吱嘎作响地往铁架边缘死命滑动！笼子底下的座位上，一个瘦小的新生吓得整个人缩成一团，双手死死捂着耳朵愣是没敢站起来去接。`,choices:[
  ["先扶住笼子，再检查门闩",`你一步跨上前踩住脚踏，几乎在笼子翻出铁架前的最后一瞬，双手稳稳托住了冰凉的黄铜底盘！里面那只灰林鸮吓得炸成了一个圆球，尖喙在铁丝网里连啄了两下。你没松手，用拇指顺手把滑开的铜门闩“咔哒”重新扣死。<br><br>笼子里的小家伙歪着头停了下来。底下那个差点哭出来的新生这才回过神，扑过来接过笼子时嗓音都在发颤：「天、天哪……谢谢你！要是笼子砸碎了，米粒肯定会飞出窗外找不回来的……真的太谢谢你了！`,"courage",2],
  ["请乘客让开通道，叫来列车员",`紧接着听见动静的列车员大步推门赶来，一把拽下笼子塞回贴着地板的安全行李格里，顺手敲了敲铁架上的魔咒固定扣：「谁放这么高的？重物统统往下塞！」折腾完这一通，原本互不相识、各自埋头看窗的整节车厢突然热闹了起来——有人主动帮旁边人挪出空位，还有人顺手接过邻座沉重的坩埚箱，一路沉闷的空气一下子松快了不少。`,"charm",2]
 ]},
 corridor:{title:"车厢连接处",text:`推开厚重的连接门，两节车厢之间瞬间涌入一阵轰隆隆的冷风和煤烟味。脚底下那块冰冷的金属踏板随着铁轨节奏疯狂震动，震得鞋底发麻。就在半掩着的侧门铁缝里，一张对折过、印着深红字迹的火车票正被狂风吹得上下翻飞，随时要从门缝里卷飞出去；远处隔间隐约传来推车女巫洪亮的吆喝声。`,choices:[
  ["捡起车票，交给列车员",`你弯腰费了点劲才从震动的铁缝里捏住那张皱巴巴的车票，交给刚查票走过来的列车员。他低头看了一眼票根上的签字，忍不住无奈地摇摇头笑起来：「哦，又是这名字！刚上车就掉了两回东西的小家伙——谢啦小姑娘，我这就顺道拿过去还给他，免得待会儿下车站在站台上干着急。」`,"knowledge",2],
  ["沿着走廊看看还有谁需要帮忙",`刚打算回座位，你突然发现侧边走廊拐角卡着一只鼓鼓囊囊的旧皮箱，把对面两个抱零食回来的女生堵得动弹不得。你过去搭了把手，两人合力把卡住箱角的铁扣拽出来，两个女生连声道谢着挤了过去，走廊终于恢复了通畅。`,"charm",2]
 ]},
 compartment:{title:"陌生包厢里的谈话",text:`经过一间半敞着门的包厢时，里面几个穿着崭新黑色长袍的一年级生正挤在一张小木桌前争得面红耳赤。桌上摊着一张不知从哪个高年级那儿拓印来的粗糙手绘羊皮纸地图，画着几条扭曲的湖岸线和几座塔尖。<br><br>「这绝对是我哥去过的那个麻瓜鹿苑庄园！你看这棵树画得像不像榆树？」<br><br>「放屁！霍格沃茨旁边哪来的麻瓜庄园，这分明就是城堡西北边那座旧钟楼！」<br><br>看见站在门口看热闹的你，靠门边那个雀斑男生一把拽开半扇门，朝你用力招手：「喂！门口那个同学，快进来帮我们评评理，这破图到底画的哪儿啊？」`,choices:[
  ["仔细研究地图上的地形",`你凑到桌边低头打量了五秒，手指落在一道弯曲得极有特征的湖岸线和旁边耸立的高台轮廓上——哪怕线条歪歪扭扭，那片紧挨着深水湾的山脊走势跟刚才车窗外闪过的地形简直如出一辙。<br><br>原本还在嘴硬的雀斑男生一下子噎住了，瞪大眼睛凑近再看一遍：「等等……好像还真像城堡背面的湖湾？！厉害啊，这你都能看出来！」包厢里其他几个人顿时安静下来，看你的眼神满是佩服。`,"knowledge",2],
  ["先介绍自己，听听他们的猜测",`争执声很快被几声大笑冲散了。戴圆眼镜的女生干脆从兜里抓了一把青蛙糖拍在地图四个角压住纸页：「管它是不是真地图呢！反正等咱们进了城堡，明天下午就照着这上面画的歪树去翻一翻，要真是个密道咱们可就发大财了！」几个人闹哄哄地互相报了姓名，约定到学校后再碰头验证。`,"charm",2]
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
/* 列车流程只做两件事：进车前判断能不能上/能不能下，进车后修坐标与写日记。
   不再包装 changeScene，走场景总线的 guard / entered 事件。 */
if(window.HWScene&&typeof HWScene.guard==="function"){
 HWScene.guard(function(id,ctx,s){
  if(!gateMessage(id,s))return {ok:false,reason:"行程尚未允许"};
  if(id==="train"&&!ensureJourney().active&&ctx.from!=="train"){
   if(ctx.from!=="platform"||s.chapter!==0&&s.chapter!==1){
    say("先从站台登车","<p class='lead'>霍格沃茨特快只能从九又四分之三站台登上。先完成对角巷的入学采购，再从站台上车。</p>");
    return {ok:false,reason:"请先从站台登车"};
   }
  }
  if(ctx.from==="train"&&id!=="train"&&s.journeyTrain&&s.journeyTrain.active&&!s.journeyTrain.allowArrival){
   say("不能中途下车","<p class='lead'>列车还没有到达霍格沃茨。车厢门被锁住了，不能在行驶途中离开。</p>");
   return {ok:false,reason:"列车尚未到站"};
  }
  if(id==="train"&&!ensureJourney().active){
   if(ctx.from==="train")s.journeyTrain.active=true;
   else{
    s.journeyTrain={active:true,visited:{},progress:0,arrived:false,allowArrival:false,startedDay:s.day||1};
    s.chapter=1;
    if(typeof window.addJournal==="function")window.addJournal("启程","我登上霍格沃茨特快。列车缓缓驶离站台，接下来要在车厢里度过一段旅程。");
   }
  }
  ctx.entry=reciprocalSpawn(ctx.from,id);
  return true;
 });
 HWScene.on("entered",function(ctx){
  const s=state();if(!s)return;
  if(ctx.id==="train")setArrivalDoorVisible(trainReady());
  if(ctx.entry){s.px=ctx.entry.x;s.py=ctx.entry.y;if(typeof window.renderHUD==="function")window.renderHUD();if(typeof window.saveGame==="function")window.saveGame()}
  /* 上车厢后把玩家稳稳放在车厢过道中间：过去偶发坐标落在出口边缘或 NaN，
     像素小人会整个画不出来，看着像「进入列车后玩家消失」。 */
  if(ctx.id==="train"&&SCENES.train&&SCENES.train.spawn){
   const sp=SCENES.train.spawn;
   s.px=sp.x;s.py=sp.y;s.moving=false;
   if(typeof window.saveGame==="function")window.saveGame();
  }
  if(ctx.from==="train"&&ctx.id==="entrance"&&s.journeyTrain){
   s.journeyTrain.active=false;s.journeyTrain.allowArrival=false;s.journeyTrain.arrived=true;
   if(typeof window.addJournal==="function")window.addJournal("抵达","列车终于停靠在霍格沃茨站。我完成了旅途中的几次探索，跟随新生们下车。");
   if(typeof window.saveGame==="function")window.saveGame();
  }
 });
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
  /* 门未开放时用标记隐藏，不动坐标——坐标由布局工具/线上配置唯一决定 */
  if(!trainReady())exit.__hwHidden=true;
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
