/* Hogwarts Life · 第一学年引导系统
 * 任务内容直接按游戏里已经存在的流程生成：入学采购 → 站台 → 特快 → 分院 →
 * 宿舍第一夜 → 课表 / 图书馆日记线索 / 夜间年度调查。
 * 1) 左上角圆形小地图：当前房间平面图 + 相邻房间
 * 2) 小地图下方任务列表：点一条 → 弹出教学横幅 + 地面光点指路
 * 3) 顶部金色教学横幅：分步骤、带进度条
 * 4) 地面暖黄光点：从玩家脚下通往目标（跨场景时指向出口）
 * 纯增量：不改 core-*.js，只通过 HWHooks.chain 挂接，不触碰任何数值与判定。
 */
(function(){
"use strict";
if(window.__hwGuideHudLoaded)return;
window.__hwGuideHudLoaded=true;

var state={active:null,step:0,open:false,route:null,tasks:[]};

/* ---------- 通用小工具 ---------- */
function cur(){
  try{if(typeof S!=="undefined"&&S)return S}catch(e){}
  try{return window.S||null}catch(e){return null}
}
function stage(){return document.querySelector("#s-game .stage")||document.getElementById("stage")}
function safeHtml(x){return typeof escHtml==="function"?escHtml(x):String(x==null?"":x)}
function getScene(id){try{return (typeof SCENES!=="undefined")?SCENES[id]:null}catch(e){return null}}
function scenePoint(id,x,y){
  var sc=getScene(id);if(!sc)return null;
  var p=(sc.spots&&sc.spots.length)?{x:sc.spots[0].x,y:sc.spots[0].y}:(sc.spawn||{x:480,y:470});
  return {scene:id,x:(x==null?p.x:x),y:(y==null?p.y:y),name:sc.name||id};
}
function routeList(from,to){
  try{return (typeof route==="function"&&from&&to)?route(from,to):null}catch(e){return null}
}

/* ---------- 从游戏现有数据里取互动点，不另造一套坐标 ---------- */
function spotPoint(sceneId,match){
  var sc=getScene(sceneId);if(!sc||!Array.isArray(sc.spots))return null;
  for(var i=0;i<sc.spots.length;i++){
    var sp=sc.spots[i];
    if(sp.show&&!sp.show())continue;
    var label=typeof sp.label==="function"?sp.label():sp.label;
    if(match(String(label||"")))return {scene:sceneId,x:sp.x,y:sp.y,name:String(label||sc.name||sceneId)};
  }
  return null;
}
function exitPoint(sceneId,match){
  var sc=getScene(sceneId);if(!sc||!Array.isArray(sc.exits))return null;
  for(var i=0;i<sc.exits.length;i++){
    var e=sc.exits[i];
    if(match(String(e.label||""))||match(String(e.to||"")))
      return {scene:sceneId,x:e.x+(e.w||0)/2,y:e.y+(e.h||0)/2,name:String(e.label||e.to)};
  }
  return null;
}
function mainProgress(){
  try{if(window.HWYearOne&&typeof window.HWYearOne.progress==="function")return window.HWYearOne.progress()}catch(e){}
  return null;
}
function hasClue(id){
  var s=cur();return !!(s&&Array.isArray(s.clues)&&s.clues.indexOf(id)>=0);
}

/* ---------- 第一学年真实任务：全部对应当前代码里的场景、按钮和解锁条件 ---------- */
function guideTasks(){
  var s=cur();if(!s)return [];
  var list=[],ch=Number(s.chapter)||0,obj={name:"当前目标",text:"继续游戏"};
  try{if(typeof currentObjective==="function")obj=currentObjective()||obj}catch(e){}
  function add(id,tag,title,point,steps,textOnly){if((point||textOnly)&&steps.length)list.push({id:id,tag:tag,title:title,point:point,steps:steps,textOnly:!!textOnly})}

  /* 剧情引导窗口（抵校~第一周正课）：只给唯一一条主线目标，指向真实场景。
     绝不再把必修、日记、找人等并行任务一起列出来抢注意力。 */
  var gate=window.HWStoryGate;
  var hasGate=gate&&typeof gate.guided==="function"&&gate.guided();
  var flow=window.HWClassFlow;
  var inClass=flow&&typeof flow.classWindow==="function"&&flow.classWindow();
  var wakeOpen=hasGate&&!(s.flags&&s.flags.t01_wake_done)&&!(s.storylets&&s.storylets.seen&&s.storylets.seen["t01_wake_"+(s.house||"gryffindor")]);
  /* 抵校/采购/站台(ch0~4)沿用各自已经正确的指引，不被引导门禁接管；
     门禁只统一第一周正课(ch>=5)，那里才需要收成唯一一条。 */
  if(ch>=5&&(hasGate||inClass)){
    var f=wakeOpen&&typeof gate.focus==="function"?gate.focus():null;
    if(!f&&inClass&&typeof flow.classFocus==="function")f=flow.classFocus();
    if(!f&&hasGate&&typeof gate.focus==="function")f=gate.focus();
    if(f&&f.place){
      var sc=getScene(f.place),nm=(sc&&sc.name)||f.place;
      var fp=scenePoint(f.place);
      add("objective",f.tag||"主线",f.title,fp,[
        "接下来只有一件事：<b class='kw'>"+safeHtml(f.title)+"</b>。",
        "沿着指引走到<b class='kw'>"+safeHtml(nm)+"</b>；到了会自动展开剧情，不用找地上的点。",
        "这段剧情走完前，下方自由日程与其余任务都还没开放，不会打断你。"
      ]);
      return list;
    }
  }

  if(ch===0&&s.scene==="platform"){
    var train=spotPoint("platform",function(l){return l.indexOf("登上火车")>=0})||scenePoint("platform");
    add("objective","旅程","穿过砖墙 · 登上霍格沃茨特快",train,[
      "你已经站在九又四分之三站台，深红色的霍格沃茨特快就停在眼前。",
      "走到 ✦<b class='kw'>登上火车</b>按 E，旅程才真正开始。",
      "上车后可以找同学说话，也可以顺着走廊往车尾找空隔间。"
    ]);
  }else if(ch===0){
    var need=[!s.wand&&"魔杖",!s.robe&&"长袍",!s.books&&"课本"].filter(Boolean);
    /* 光点必须跟着真实进度：先古灵阁换钱，再摩金夫人、奥利凡德，最后书店；买齐后指向车站出口 */
    var shop=!s.flags.bank?"gringotts":(!s.robe?"malkin":(!s.wand?"ollivander":"flourish"));
    var label={gringotts:"古灵阁",ollivander:"奥利凡德魔杖",malkin:"摩金夫人长袍",flourish:"丽痕书店"}[shop];
    var shopHint={gringotts:"先去古灵阁把钱换好，再照清单一家家买。",
      malkin:"摩金夫人会替你量尺寸，学院配色要等分院之后再缝。",
      ollivander:"奥利凡德会替你挑一根与出身、天赋相合的魔杖（10 加隆）。",
      flourish:"丽痕书店买齐一年级课本（20 加隆）。"}[shop];
    var sp=need.length?(spotPoint("diagon",function(l){return l===label})||scenePoint("diagon")):(exitPoint("diagon",function(l){return l==="前往车站"})||scenePoint("diagon"));
    add("objective","入学准备",need.length?("置办行装 · 还差"+need.join("、")):"行装齐了 · 前往站台",sp,[
      need.length?("现在去<b class='kw'>"+safeHtml(label)+"</b>的招牌，按 E 进店。"):"三样行装已经齐了，光点指向对角巷右侧的出口。",
      need.length?shopHint:"走到<b class='kw'>前往车站</b>的出口，按 E 去九又四分之三站台。",
      need.length?("当前还差：<b class='kw'>"+safeHtml(need.join("、"))+"</b>。"):"车站出口就在对角巷右侧。"
    ]);
  }else if(ch===1){
    /* 车还没停，别把出口当任务派出去：先指向车厢里真正能做的事，广播响后再指门。 */
    var jr=window.HWJourney&&typeof window.HWJourney.trainProgress==="function"?window.HWJourney.trainProgress():null;
    var plate=(jr&&jr.ready)?(exitPoint("train",function(l){return l.indexOf("到站")>=0})||scenePoint("train"))
      :(spotPoint("train",function(l){return l.indexOf("看窗外的风景")>=0})||scenePoint("train"));
    add("objective","旅程",(jr&&jr.ready)?"听见广播 · 准备下车":"车厢里还有没看完的事",plate,[
      "车窗外的风景、行李架的响动和隔壁包厢的争论，都值得先去看一眼。",
      "等车厢里的几桩小事有了着落，列车广播会通知你准备下车。",
      "下一段是大礼堂的开学宴——分院帽会等你。"
    ]);
  }else if(ch===2){
    if(!(s.flags&&s.flags.y1c1_arrival_done)){
      var gate=exitPoint("entrance",function(l){return l==="大礼堂"})||scenePoint("entrance");
      add("objective","抵达霍格沃茨","穿过门厅 · 走进大礼堂",gate,[
        "渡船靠岸后，你会先出现在大理石门厅；抵校剧情会在这里自动展开。",
        "看完门前的段落，从左侧「大礼堂」出口进入开学宴。",
        "分院剧情会在礼堂里接着播放，不需要提前寻找地上的点。"
      ]);
    }else{
      var hat=spotPoint("hall",function(l){return l.indexOf("分院帽")>=0})||scenePoint("hall");
      add("objective","开学宴","接受分院帽的挑选",hat,[
        "走进大礼堂，教授席前的分院剧情会自动展开。",
        "接下来会进入分院帽问答；回答会决定你的学院。",
        "分院完成后，宴席剧情会接着自动播放。"
      ]);
    }
  }else if(ch===3){
    var pref=spotPoint("hall",function(l){return l.indexOf("跟随级长")>=0})||scenePoint("hall");
    add("objective","回到塔楼","跟随级长前往公共休息室",pref,[
      "走到大礼堂右侧的 ✦「跟随级长前往"+safeHtml((typeof HOUSES!=="undefined"&&HOUSES[s.house]&&HOUSES[s.house].name)||"学院")+"」按 E。",
      "过场会带你穿过会转弯的楼梯与胖夫人画像，口令由级长代答。",
      "进了公共休息室，去下方出口进宿舍，放下行李。"
    ]);
  }else if(ch===4){
    if(!(s.flags&&s.flags.y1c1_walk_done)){
      var rest=scenePoint("common");
      add("objective","回到塔楼","跟着级长回学院休息室",rest,[
        "回到塔楼的路上会先在这里展开；读完后才去宿舍。",
        "公共休息室的壁炉已经点着，级长正指着通往宿舍的楼梯。",
        "回程段落后，从下方「宿舍 · 睡觉」出口进入新生寝室。"
      ]);
    }else{
      var dorm=exitPoint("common",function(l){return l==="宿舍 · 睡觉"})||scenePoint("common");
      add("objective","安顿下来","去宿舍度过第一夜",dorm,[
        "在公共休息室走到下方「宿舍 · 睡觉」出口，进入新生宿舍。",
        "进屋后会直接展开室友与第一夜剧情；床边的 ✦ 只用于睡觉推进到下一天。",
        "从第二天起，课程与第二章剧情会按清晨时段自动展开。"
      ]);
    }
  }else{
    /* 第三～六章增量剧情：按下一张可见卡的真实地点指路；进入场景后会自动播放。 */
    var arcTask=null,arcPlaceName="";
    try{
      var arcFirstYear=(typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1);
      if(arcFirstYear&&window.HWYearOneExtra&&typeof window.HWYearOneExtra.wakeCard==="function"){
        var wakeCardNow=window.HWYearOneExtra.wakeCard();
        if(wakeCardNow){arcTask=wakeCardNow;arcPlaceName="新生宿舍";}
      }
      if(!arcTask&&arcFirstYear&&Number(s.day)===15&&s.flags&&s.flags.y1c4_gear_fix_done&&!s.flags.year1FinalDungeonDone){
        var finalPt=scenePoint("clocktower");
        add("objective","钟楼终局","宵禁后潜入钟楼内环",finalPt,[
          "主齿轮已经复位，沉睡的守护机械也醒了。白天先撤离，夜里从钟楼内部进入终局通道。",
          "终局行动包含三段潜入、小精灵、银甲守卫与核心机械齿轮偶；失败后可以在当前阶段继续。",
          "打赢核心机械齿轮偶后，东翼画像才会出现银墨最后一滴的收尾剧情。"
        ]);
        arcTask={id:"y1c4_final_dungeon",title:"钟楼终局行动",place:"clocktower"};
      }
      if(!arcTask&&arcFirstYear&&window.HWYearOneArc36&&typeof window.HWYearOneArc36.cards==="function"&&typeof window.HWYearOneArc36.visible==="function"){
        var arcCards=window.HWYearOneArc36.cards();
        for(var ai=0;ai<arcCards.length;ai++){
          if(window.HWYearOneArc36.visible(arcCards[ai].id)){arcTask=arcCards[ai];break}
        }
        if(arcTask){
          var arcSc=getScene(arcTask.place);arcPlaceName=(arcSc&&arcSc.name)||arcTask.place;
        }
      }
    }catch(e){arcTask=null}
    if(arcTask){
      var arcPt=scenePoint(arcTask.place);
      add("objective","学年剧情",arcTask.title,arcPt,[
        "下一段剧情会在<b class='kw'>"+safeHtml(arcPlaceName)+"</b>自动展开，不必寻找地上的点。",
        "沿着指引走到对应地点；白天与夜晚的剧情会按当前时段自动判断。",
        "剧情里的选择会影响线索、好感与后续玩法；已发生过的内容可以从日记回看。"
      ]);
    }else if((typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1)&&window.HWYearOneArc36&&typeof window.HWYearOneArc36.cards==="function"){
      add("objective","学年剧情","按课表推进，剧情会自动展开",scenePoint(s.scene||"library"),[
        "下一段学年剧情会在对应地点与时段自动展开，不必寻找地上的调查点。",
        "白天先照常上课、社交和完成日程；夜里或指定日期到新地点继续剧情。",
        "已经历过的内容可以从顶部「调查手记」回看。"
      ]);
    }else{
    var prog=mainProgress(),mst=prog&&!prog.done?Number(prog.stage):-1;
    var firstYear=(typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1);
    /* 线索到位前只说现象：第二章银粉汇合、维奥莱特警告或菲比的松节油气味都会点亮调查点 */
    var sawInk=!!(s.flags&&(s.flags.y1c2_silver_done||s.flags.y1c2_violet_warn_done))||
      hasClue("east_wing_odor")||hasClue("silver_ink_spirit")||!!(s.flags&&s.flags.year1PurpleWormDefeated);
    var known=!!(mst>=0&&firstYear)&&(mst>0||sawInk);
    if(!known){
      add("objective","校园传闻","留意异常的痕迹",null,[
        "最近城堡里有些说不清的怪事：有人说某幅旧画像在夜里渗出银墨，也有人说楼梯上有不属于活人的脚步声。",
        "先照常上课、和同学说话、夜里在走廊里走走。亲眼见过异常后，指引才会标出可以调查的地方。",
        "顶部「调查手记」只记你已经查到的事；没查到的部分不会提前写出答案。"
      ],true);
    }else{
      var dest=mst===0||mst===5?"corridor":mst===1?"staircase":(mst===2&&!s.flags.year1LeoRecordFound?"library":"clocktower");
      var mp=dest?((dest==="clocktower")?spotPoint(dest,function(l){return l==="检查钟楼机关"}):spotPoint(dest,function(l){return mst===5?l==="与画像中的学徒告别":l==="调查银墨画像"||l==="观察列队巡逻"})):null;
      if(dest&&!mp)mp=scenePoint(dest);
      if(!mp)mp=scenePoint("library");
      var msteps=[
        mst===0?"夜里去画像走廊，按 E 点「调查银墨画像」。白天画像不会开口。":
        mst===1?"宵禁后去主楼梯，按 E 点「观察列队巡逻」，盔甲正堵住去钟楼的路。":
        mst===2?(!s.flags.year1LeoRecordFound?"带着画笔去图书馆的傍晚行动里选「图书馆 · 四百年前的失踪记录」，查到档案后再进钟楼。":"进钟楼按 E 点「检查钟楼机关」，对照倒转的齿轮与巡逻节拍。"):
        mst===3?"在钟楼底层找到修缮总图与「L.A.」印章，读完再从对话里选下一步。":
        mst===4?"按建筑图纸复位定位销；若齿轮偶苏醒，先用昏昏倒地打断蓄力，打赢终局副本再校准。":
        mst===5?"回到东翼画像走廊，按 E 点「与画像中的学徒告别」，钟声会告诉他时间已经向前。":
        "年度调查已完成。可以从顶部「调查手记」回看，也可以继续上课、做支线与委托。"
      ];
      var mtag=(prog&&prog.done)?"年度主线":(mst<0?"当前目标":"年度主线");
      var mtitle=(prog&&prog.done)?"调查完成 · 自由安排":(mst>=0?[
        "调查银墨画像","查明盔甲巡逻","查阅档案并进钟楼","拼出学徒的真相","修复逆转的齿轮","向学徒告别"][mst]:obj.text);
      add("objective",mtag,mtitle,mp,[msteps[0],"打开顶部「调查手记」能看到已经查到的线索；下一步只在对应时段与地点开放。","到了地点会自动展开相应剧情，调查点仍可按 E 重复查看。"+safeHtml(obj.text)]);
    }
    }
  }

  if(ch>=5){
    /* 第一夜醒来：剧情自动发生在床边，说完就写进日记，不再留现场光点 */
    var wakeId="t01_wake_"+(s.house||"gryffindor"),wakeSeen=!!(s.storylets&&s.storylets.seen&&s.storylets.seen[wakeId]);
    if(Number(s.day)===2&&Number(s.period)===0&&!wakeSeen&&!(s.flags&&s.flags.t01_wake_done)){
      add("objective","第一天清晨","听室友说今天的课表",scenePoint("dorm"),[
        "醒来时室友已经在床边收拾行李，她会把今天的两门课一一念给你听。",
        "她说过的话会留进日记，想再看一遍就从顶部「我的魔法日记」翻回去。",
        "听完再去上课，魔咒学才会真正教你咒语。"
      ]);
    }
    /* 有必修课时：讲课 / 小测 / 缺席惩罚都按 actual takeClass 与 class-minigames 写 */
    var w=typeof weekIndex==="function"?weekIndex():((Number(s.day||1)-1)%7);
    var tt=(typeof TIMETABLE!=="undefined")?TIMETABLE[w]:null;
    var subject=tt&&tt[Number(s.period)];
    var classOpen=!(gate&&typeof gate.taskUnlocked==="function")||gate.taskUnlocked("class");
    if(classOpen&&w<5&&subject){
      var master="教授";try{if(typeof CLASS_MASTER!=="undefined"&&CLASS_MASTER[subject])master=CLASS_MASTER[subject]}catch(e){}
      var sname=subject;try{if(typeof SUBJECTS!=="undefined"&&SUBJECTS[subject])sname=SUBJECTS[subject].name}catch(e){}
      var teach=spotPoint("classroom",function(l){return l.indexOf("今日课程")>=0})||scenePoint("classroom");
      add("class","今日必修","上"+safeHtml(sname),teach,[
        "按课表，这个时段是<b class='kw'>"+safeHtml(sname)+"</b>。想走完整课堂流程，请在下方日程里选黄色「必修」行动，它会自动带你去教室并记出勤。",
        safeHtml(master)+"教授的必修课会安排当堂练习；缺席会被记名，学院分 -5。",
        "教室里另有 ✦「今日课程」快捷入口，可以挑任意科目随便听一次，按科目给收益并消耗时段，但不记出勤也不做当堂练习。"
      ]);
    }
    var diaryOpen=!(gate&&typeof gate.taskUnlocked==="function")||gate.taskUnlocked("diary");
    if(diaryOpen&&!hasClue("diary")){
      var lib=spotPoint("library",function(l){return l.indexOf("自习")>=0||l.indexOf("旧日记")>=0||l.indexOf("翻阅旧书")>=0})||scenePoint("library");
      add("diary","支线线索","去图书馆翻看旧日记",lib,[
        "傍晚的图书馆最里排书架夹着一本没有署名的旧日记；走近 ✦「翻看旧日记」按 E，会顺手翻开它。",
        "日记第一页写着「他们把我从所有名册上抹掉了」。拿到的线索会记进顶部「调查手记」。",
        "后续章节还要继续翻书、查画像与楼梯线索，不必一天追完。"
      ]);
    }
  }

  /* 找人聊天：只指此刻真的能走到、能说话的人；说过一次就消失，不再永远指球场训练点 */
  var friendDone=!!(s.flags&&s.flags.guideFriendTalked);
  var npc=null,npId=null;
  if(!friendDone){
    var canTalk=function(n){
      if(!n||n.shopKind)return false;
      if(n.show&&!n.show())return false;
      var main=typeof HWIdentity!=="undefined"&&HWIdentity.isMain?HWIdentity.isMain(n.id):false;
      return !!(n.friend||main);
    };
    var prefRank=function(sc){
      if(sc===s.scene)return -1;
      var order=["common","courtyard","hall","classroom","library","dorm","staircase","corridor","greenhouse","hogsmeade","quidditch","duelroom"];
      var i=order.indexOf(sc);return i<0?50:i;
    };
    try{
      var view=window.HWNpcView;
      var pool=(view&&typeof view.visible==="function")?view.visible()
        :(typeof NPCS!=="undefined"?NPCS.filter(function(n){return n.scene===s.scene&&(!n.show||n.show())}):[]);
      var here=pool.filter(canTalk).sort(function(a,b){return prefRank(view&&view.where?view.where(a.id,a.scene):a.scene)-prefRank(view&&view.where?view.where(b.id,b.scene):b.scene)});
      if(here.length){npc=here[0];npId=(view&&view.where?view.where(npc.id,npc.scene):npc.scene)||npc.scene}
      else{
        var all=(view&&typeof view.pool==="function")?view.pool():(typeof NPCS!=="undefined"?NPCS:[]);
        var nearby=all.filter(canTalk).map(function(n){
          return {n:n,sc:(view&&view.where?view.where(n.id,n.scene):n.scene)||n.scene};
        }).filter(function(o){return !!routeList(s.scene,o.sc)})
          .sort(function(a,b){return prefRank(a.sc)-prefRank(b.sc)});
        if(nearby.length){npc=nearby[0].n;npId=nearby[0].sc}
      }
    }catch(e){}
  }
  if(npId){
    var np=scenePoint(npId,npc?npc.x:null,npc?npc.y:null);
    var extra=npId==="quidditch"?["她在球场边看扫帚，<b class='kw'>不要点「开始魁地奇训练」</b>；走近本人按 E 才是找人说话。"]:[];
    add("friend","结识伙伴","找"+(npc?safeHtml(npc.name):"伙伴")+"聊聊",np,
      extra.concat([
        "走到人物身边，画面下方出现 <b class='kw'>E · 说话</b> 时按 E。",
        "说过一次之后，这条指引就会消失；明天再聊会有新的话题。",
        "对话很长时可以按「继续 ▼」分段看，不会一次塞满屏幕。"
      ]));
  }

  /* 主线已经有明确去处时，不再同时挂「结识伙伴」这类可选项抢标识；
     清晨醒来等过渡段仍保留，方便玩家醒来后先找人说两句话。 */
  var wakingUp=list.some(function(t){return t.id==="objective"&&/第一天清晨/.test(String(t.tag||""))});
  var mainObjective=!wakingUp&&list.some(function(t){
    return t.id==="objective"&&/入学准备|旅程|抵达|开学宴|回到塔楼|安顿下来|主线|学年剧情|年度主线/.test(String(t.tag||""));
  });
  return list.filter(function(t){
    if(mainObjective&&t.id==="friend")return false;
    if(t.textOnly)return true;
    if(!t.point)return false;
    var rp=routeList(s.scene,t.point.scene);
    return !!rp; /* 只列出此刻真的走得过去的任务 */
  });
}
/* 真正和某人说完话才结算「结识伙伴」：店主不算朋友，避免指引被柜台对话误判完成。 */
function markGuideTalk(id){
  try{
    if(!cur())return;
    var pool=(window.HWRoster&&typeof HWRoster.allNpcs==="function")?HWRoster.allNpcs()
      :(typeof NPCS!=="undefined"?NPCS:[]);
    var n=pool.filter(function(x){return x&&x.id===id})[0];
    if(n&&n.shopKind)return;
    var s=cur();s.flags=s.flags||{};
    if(s.flags.guideFriendTalked)return;
    s.flags.guideFriendTalked=true;
    if(typeof saveGame==="function")saveGame();
    if(typeof renderHUD==="function")renderHUD();
  }catch(e){HWSoft.warn("guideTalk",e)}
}
if(typeof window.npcTalk==="function"&&!window.npcTalk.__hwGuideTalk){
  var oldGuideTalk=window.npcTalk;
  HWHooks.chain("npcTalk",function(id){
    var r=oldGuideTalk.apply(this,arguments);markGuideTalk(id);return r;
  },"hwGuideTalk");
}
function refreshTasks(){
  state.tasks=guideTasks();
  var box=document.getElementById("hwGuideTasks");if(!box)return;
  box.innerHTML=state.tasks.length?state.tasks.map(function(t){
    return "<button type='button' class='hwg-task' data-id='"+safeHtml(t.id)+"'>"+
      "<span class='hwg-tag'>"+safeHtml(t.tag)+"</span>"+
      "<span class='hwg-title'>"+safeHtml(t.title)+"</span><span class='hwg-go'>▸</span></button>";
  }).join(""):"<div class='hwg-empty'>暂无可接任务</div>";
}

/* ---------- 样式与 DOM ---------- */
function style(){
  if(document.getElementById("hwGuideStyle"))return;
  var s=document.createElement("style");s.id="hwGuideStyle";
  s.textContent=[
    ".hwg-panel{position:absolute;left:10px;top:10px;z-index:7;width:168px;padding:8px;border-radius:12px;",
      "background:linear-gradient(150deg,rgba(18,22,36,.94),rgba(28,31,48,.92));",
      "border:1px solid rgba(201,162,39,.55);box-shadow:0 4px 18px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,235,180,.12);",
      "font-family:Georgia,'Songti SC',serif;color:#e6d8b4}",
    ".hwg-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1px;color:#f0d99e;margin-bottom:6px}",
    ".hwg-head button{border:0;background:transparent;color:#b6a980;cursor:pointer;font-size:11px;padding:0 2px}",
    ".hwg-map{display:block;width:150px;height:150px;margin:0 auto;border-radius:50%;border:1px solid rgba(201,162,39,.6);",
      "background:#0d1220;box-shadow:inset 0 0 20px rgba(0,0,0,.75),0 0 12px rgba(201,162,39,.18)}",
    ".hwg-near{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:6px 0 7px}",
    ".hwg-near button{font:10px Georgia,'Songti SC',serif;color:#d9c9a2;background:rgba(201,162,39,.12);",
      "border:1px solid rgba(201,162,39,.35);border-radius:10px;padding:2px 6px;cursor:pointer}",
    ".hwg-near button:hover{background:rgba(201,162,39,.28);color:#fff0c8}",
    ".hwg-tasks{border-top:1px solid rgba(201,162,39,.28);padding-top:6px;display:flex;flex-direction:column;gap:4px;max-height:190px;overflow:auto}",
    ".hwg-task{display:block;width:100%;text-align:left;cursor:pointer;background:rgba(255,240,200,.04);",
      "border:1px solid rgba(201,162,39,.22);border-radius:7px;padding:5px 6px;color:#f0e3c2;font:11px/1.45 Georgia,'Songti SC',serif}",
    ".hwg-task:hover,.hwg-task.on{background:rgba(201,162,39,.18);border-color:rgba(255,214,120,.65)}",
    ".hwg-tag{display:block;font-size:9px;letter-spacing:1px;color:#c9a227}",
    ".hwg-title{display:block;font-size:11px}",
    ".hwg-go{float:right;color:#f0d878}",
    ".hwg-empty{font-size:10px;color:#9e9379;text-align:center;padding:8px 0}",
    ".hwg-banner{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:9;width:min(560px,88%);",
      "padding:10px 14px 9px;border-radius:9px;display:none;",
      "background:linear-gradient(135deg,rgba(30,24,16,.94),rgba(24,28,46,.94));",
      "border:2px solid rgba(201,162,39,.75);box-shadow:0 6px 24px rgba(0,0,0,.6),inset 0 0 22px rgba(201,162,39,.10)}",
    ".hwg-banner.on{display:block}",
    ".hwg-banner:before,.hwg-banner:after{content:'✦';position:absolute;top:-9px;color:#e7c66a;font-size:14px;text-shadow:0 0 8px rgba(255,210,110,.7)}",
    ".hwg-banner:before{left:9px}.hwg-banner:after{right:9px}",
    ".hwg-bt{font-size:12px;letter-spacing:2px;color:#f4dfa4;text-align:center;margin-bottom:5px}",
    ".hwg-bt small{display:block;font-size:9px;letter-spacing:1px;color:#a99c80;margin-top:2px}",
    ".hwg-body{font:13px/1.75 Georgia,'Songti SC',serif;color:#efe2c3;min-height:46px;text-align:center}",
    ".hwg-body .kw{color:#ffd98a;border-bottom:1px dashed rgba(255,217,138,.55);padding:0 2px}",
    ".hwg-bar{height:5px;border-radius:3px;background:rgba(0,0,0,.5);border:1px solid rgba(201,162,39,.35);overflow:hidden;margin:8px 0 6px}",
    ".hwg-bar i{display:block;height:100%;background:linear-gradient(90deg,#b8862c,#ffe09a);transition:width .25s}",
    ".hwg-foot{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#b1a384}",
    ".hwg-foot button{font:11px Georgia,'Songti SC',serif;color:#3a2a14;background:linear-gradient(#f3d98d,#c9a227);",
      "border:1px solid #8d6b1d;border-radius:5px;padding:3px 12px;cursor:pointer}",
    ".hwg-foot button.ghost{background:transparent;color:#cfbf9c;border-color:rgba(201,162,39,.45)}",
    "@media(max-width:560px){.hwg-panel{left:5px;top:5px;width:132px;padding:5px}.hwg-map{width:116px;height:116px}.hwg-banner{width:94%;top:6px}}"
  ].join("");
  document.head.appendChild(s);
}
function ensureDom(){
  var st=stage();if(!st)return null;
  var box=document.getElementById("hwGuidePanel");
  if(!box){
    box=document.createElement("div");box.id="hwGuidePanel";box.className="hwg-panel";
    box.innerHTML="<div class='hwg-head'><span>✦ 指引 · 小地图</span><button type='button' onclick='HWGuide.toggle()'>−</button></div>"+
      "<canvas class='hwg-map' id='hwGuideMap' width='150' height='150'></canvas>"+
      "<div class='hwg-near' id='hwGuideNear'></div>"+
      "<div class='hwg-tasks' id='hwGuideTasks'></div>";
    st.appendChild(box);
    box.addEventListener("click",function(e){
      var b=e.target&&e.target.closest?e.target.closest("button"):null;if(!b)return;
      if(b.dataset.room){showRoute(b.dataset.room);return}
      if(b.dataset.id){choose(b.dataset.id)}
    });
  }
  var bn=document.getElementById("hwGuideBanner");
  if(!bn){
    bn=document.createElement("div");bn.id="hwGuideBanner";bn.className="hwg-banner";
    st.appendChild(bn);
  }
  return box;
}
function toggle(){
  var box=document.getElementById("hwGuidePanel");if(!box)return;
  var t=document.getElementById("hwGuideTasks"),m=document.getElementById("hwGuideMap"),n=document.getElementById("hwGuideNear");
  var hide=!!box.dataset.min;[t,m,n].forEach(function(el){if(el)el.style.display=hide?"":"none"});
  box.dataset.min=hide?"":"1";box.querySelector(".hwg-head button").textContent=hide?"−":"+";
}

/* ---------- 小地图绘制 ---------- */
function drawMap(){
  var c=document.getElementById("hwGuideMap");if(!c)return;
  var g=c.getContext&&c.getContext("2d");if(!g)return;
  var s=cur(),sc=s&&getScene(s.scene);if(!sc)return;
  var S2=150,k=S2/960,ox=0,oy=(S2-600*k)/2;
  g.clearRect(0,0,S2,S2);g.save();
  g.beginPath();g.arc(75,75,73,0,Math.PI*2);g.clip();
  g.fillStyle="#111726";g.fillRect(0,0,S2,S2);
  var px=function(x){return ox+x*k},py=function(y){return oy+y*k};
  var b=sc.bounds||{x0:30,y0:80,x1:930,y1:560};
  g.fillStyle="rgba(70,62,48,.72)";g.fillRect(px(b.x0),py(b.y0),(b.x1-b.x0)*k,(b.y1-b.y0)*k);
  g.strokeStyle="rgba(201,162,39,.38)";g.lineWidth=1;g.strokeRect(px(b.x0),py(b.y0),(b.x1-b.x0)*k,(b.y1-b.y0)*k);
  (sc.walls||[]).forEach(function(w){
    g.fillStyle="rgba(20,20,28,.95)";
    if(w.diag){g.strokeStyle="rgba(20,20,28,.95)";g.lineWidth=Math.max(1,(w.t||12)*k);g.beginPath();g.moveTo(px(w.x1),py(w.y1));g.lineTo(px(w.x2),py(w.y2));g.stroke()}
    else g.fillRect(px(w.x),py(w.y),w.w*k,w.h*k);
  });
  (sc.exits||[]).forEach(function(e){
    if(e.__hwHidden)return;
    g.fillStyle="rgba(90,200,190,.85)";
    g.fillRect(px(e.x),py(e.y),Math.max(4,e.w*k),Math.max(3,e.h*k));
  });
  (sc.spots||[]).forEach(function(sp){
    if(sp.__hwHidden)return;
    if(sp.show&&!sp.show())return;
    g.fillStyle="#ffd98a";g.beginPath();g.arc(px(sp.x),py(sp.y),2.6,0,Math.PI*2);g.fill();
  });
  try{
    if(window.HWNpcView&&typeof HWNpcView.visible==="function")HWNpcView.visible().forEach(function(n){
      g.fillStyle="#b9d8ff";g.beginPath();g.arc(px(n.x),py(n.y),1.8,0,Math.PI*2);g.fill();
    });
  }catch(e){}
  /* 玩家箭头 + 朝前光锥 */
  var X=px(s.px||480),Y=py(s.py||470);
  g.save();g.translate(X,Y);
  var cone=g.createRadialGradient(0,0,0,0,0,15);cone.addColorStop(0,"rgba(255,222,140,.42)");cone.addColorStop(1,"rgba(255,222,140,0)");
  g.fillStyle=cone;g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.fill();
  g.fillStyle="#ffe6a0";g.beginPath();g.moveTo(0,-6);g.lineTo(4.6,5);g.lineTo(0,2.4);g.lineTo(-4.6,5);g.closePath();g.fill();
  g.restore();g.restore();
  var near=document.getElementById("hwGuideNear");
  if(near){
    var ns=[];try{ns=(ROUTES[s.scene]||[]).slice(0,3)}catch(e){}
    near.innerHTML=ns.map(function(id){var t=getScene(id);return "<button type='button' data-room='"+safeHtml(id)+"' title='显示去"+safeHtml(t?t.name:id)+"的路线'>↑ "+safeHtml(t?t.name:id)+"</button>"}).join("");
  }
}

/* ---------- 任务点击 / 教学横幅 ---------- */
function choose(id){
  var t=state.tasks.filter(function(x){return x.id===id})[0];if(!t)return;
  /* revealStep>0 的任务：先只给线索，翻到指定步骤才点亮地面光点 */
  state.route=(t.revealStep>0)?null:t.point;state.open=true;state.step=0;state.active=t;
  var list=document.getElementById("hwGuideTasks");
  if(list)[].forEach.call(list.querySelectorAll(".hwg-task"),function(b){b.classList.toggle("on",b.dataset.id===id)});
  paintBanner();
}
function paintBanner(){
  var b=document.getElementById("hwGuideBanner");if(!b)return;
  if(!state.open){b.classList.remove("on");b.innerHTML="";return}
  var t=state.active;if(!t){b.classList.remove("on");return}
  var steps=t.steps||["继续探索当前场景。"],i=Math.min(state.step,steps.length-1);
  b.innerHTML="<div class='hwg-bt'>"+safeHtml(t.tag||"指引")+" · "+safeHtml(t.title)+"</div>"+
    "<div class='hwg-body'>"+steps[i]+"</div>"+
    "<div class='hwg-bar'><i style='width:"+Math.round((i+1)/steps.length*100)+"%'></i></div>"+
    "<div class='hwg-foot'><span>"+(i+1)+" / "+steps.length+(state.route?" · 地面光点已指路":(t.revealStep>0?" · 继续查看会显示路线":""))+"</span><span>"+
      (i>0?"<button type='button' class='ghost' onclick='HWGuide.stepAct(-1)'>上一步</button> ":"")+
      "<button type='button' onclick='HWGuide.stepAct(1)'>"+(i<steps.length-1?"继续 ▸":"知道了")+"</button></span></div>";
  b.classList.add("on");
}
function stepAct(d){
  var t=state.active;if(!t)return;
  var n=(t.steps||[]).length;
  state.step+=d;
  if(t.revealStep>0&&state.step>=t.revealStep&&t.point)state.route=t.point;
  if(state.step>=n||state.step<0){closeBanner();return}
  paintBanner();
}
function closeBanner(){state.open=false;paintBanner()}
/* 供其他模块弹出一次性教学横幅，不指路、只讲说明 */
function teach(tag,title,steps){
  state.active={id:"teach_"+tag,tag:tag||"指引",title:title||"",steps:steps||[]};
  state.route=null;state.step=0;state.open=true;paintBanner();
}
function showRoute(sceneId){
  var t=getScene(sceneId);if(!t)return;
  var s=cur();if(!s)return;
  var p=scenePoint(sceneId);if(!p)return;
  state.active={id:"route_"+sceneId,tag:"路线",title:"去「"+t.name+"」",steps:[
    "从当前位置走到<b class='kw'>"+safeHtml(t.name)+"</b>的入口（画面里的出口标记）。",
    "路线："+safeHtml((routeList(s.scene,sceneId)||[s.scene,sceneId]).map(function(id){var x=getScene(id);return x?x.name:id}).join(" → "))
  ]};
  state.route=p;state.step=0;state.open=true;paintBanner();
}
function maybeIntro(){
  var s=cur();if(!s||!s.flags||s.flags.hwgIntroSeen)return;
  s.flags.hwgIntroSeen=true;
  state.active={id:"intro",tag:"新功能",title:"指引面板上线了",steps:[
    "左上角是<b class='kw'>圆形小地图</b>：蓝点是出口、金点是可互动的东西、白点是别人、箭头是你。",
    "下面的任务跟着真实进度生成：入学采购、分院、宿舍第一夜、当天必修课、图书馆日记线索和夜间调查。",
    "点任务会弹出分步骤说明，并用<b class='kw'>地面金色光点</b>指路；但走路、按 E、做选择仍然由你自己完成。"
  ]};
  state.route=null;state.step=0;state.open=true;paintBanner();
}

/* ---------- 地面光点 ---------- */
/* 到达目标、任务条件变化或横幅关闭后就熄掉地面光点，不再永远牵着玩家走 */
function clearRoute(){
  if(!state.route)return false;
  state.route=null;
  paintBanner();
  return true;
}
function routeIsStale(){
  var r=state.route;if(!r)return false;
  if(!state.open)return true;
  var a=state.active;if(!a||!/^objective$|^class$|^diary$|^friend$/.test(a.id||""))return false;
  var t=state.tasks.filter(function(x){return x.id===a.id})[0];
  if(!t||!t.point)return true;
  return t.point.scene!==r.scene||t.point.x!==r.x||t.point.y!==r.y;
}
function trailPoint(){
  var s=cur(),r=state.route;if(!s||!r||!s.scene)return null;
  if(r.scene===s.scene)return r;
  var rp=routeList(s.scene,r.scene);
  if(!rp||rp.length<2)return null;
  var sc=getScene(s.scene);if(!sc)return null;
  var ex=(sc.exits||[]).filter(function(e){return e.to===rp[1]})[0];if(!ex)return null;
  return {x:ex.x+(ex.w||0)/2,y:ex.y+(ex.h||0)/2,name:r.name};
}
function compose(t,g2){
  var s=cur();if(!s)return;
  if(routeIsStale())clearRoute();
  var p=trailPoint();if(!p)return;
  var g=g2;
  if(!g){try{g=(typeof ctx!=="undefined")?ctx:(document.getElementById("cv")||{}).getContext("2d")}catch(e){return}}
  if(!g||!g.save)return;
  try{
    if(typeof modalOpen!=="undefined"&&modalOpen)return;
    var x0=s.px||480,y0=s.py||470,dx=p.x-x0,dy=p.y-y0,d=Math.hypot(dx,dy);
    if(state.route&&state.route.scene===s.scene&&d<30){clearRoute();return}
    if(d<12)return;
    g.save();g.globalCompositeOperation="lighter";
    var n=Math.max(5,Math.min(28,Math.floor(d/26)));
    for(var i=1;i<=n;i++){
      var u=i/(n+1),x=x0+dx*u,y=y0+dy*u;
      var pulse=.62+.38*Math.sin(t*4.2-i*.72);
      var rad=(3.4+1.5*Math.sin(i*.85+t*2.1))*pulse;
      var gr=g.createRadialGradient(x,y,0,x,y,rad*4.2);
      gr.addColorStop(0,"rgba(255,244,190,"+(.95*pulse)+")");
      gr.addColorStop(.28,"rgba(255,216,96,"+(.68*pulse)+")");
      gr.addColorStop(1,"rgba(255,190,50,0)");
      g.fillStyle=gr;g.beginPath();g.arc(x,y,rad*4.2,0,Math.PI*2);g.fill();
      g.fillStyle="rgba(255,252,226,"+(.9*pulse)+")";g.beginPath();g.arc(x,y,Math.max(1,rad*.36),0,Math.PI*2);g.fill();
      /* 细小白色粒子，像参考图里的微光 */
      var sx=x+Math.sin(i*12.9898+t*1.7)*17,sy=y+Math.cos(i*7.233+t*1.3)*13;
      g.fillStyle="rgba(255,255,240,"+(.35+.35*pulse)+")";g.beginPath();g.arc(sx,sy,.9,0,Math.PI*2);g.fill();
    }
    /* 目标点光环 */
    var rr2=13+Math.sin(t*3.4)*3;
    g.strokeStyle="rgba(255,222,120,"+(.45+.25*Math.sin(t*3.4))+")";g.lineWidth=2;
    g.beginPath();g.arc(p.x,p.y,rr2,0,Math.PI*2);g.stroke();
    g.restore();
  }catch(e){HWSoft.warn("guide-hud trail",e);try{g.restore()}catch(_){}}
}

/* ---------- 挂接 ---------- */
function hook(){
  /* 挂在绘制链末尾的视觉合成接口：不改 render 本体，也不影响任何按源码检查的自检 */
  if(window.HWAtmosphere&&typeof window.HWAtmosphere.compose==="function"&&!window.HWAtmosphere.compose.__hwg){
    var oldAtm=window.HWAtmosphere.compose;
    var wrapAtm=function(g,t){var r=oldAtm.apply(this,arguments);try{drawMap();compose(typeof t==="number"?t:Date.now()/1000,g)}catch(e){HWSoft.warn("guide-hud",e)}return r};
    HWHooks.chainOn(window.HWAtmosphere,"compose",wrapAtm,"hwg");
  }
  if(typeof window.renderHUD==="function"&&!window.renderHUD.__hwg){
    var oldHud=window.renderHUD;
    var wrapHud=function(){var r=oldHud.apply(this,arguments);try{refreshTasks();maybeIntro()}catch(e){HWSoft.warn("guide-hud hud",e)}return r};
    HWHooks.chain("renderHUD",wrapHud,"hwg");
  }
}

window.HWGuide={
  choose:choose,stepAct:stepAct,close:closeBanner,showRoute:showRoute,toggle:toggle,teach:teach,clearRoute:clearRoute,
  tasks:function(){refreshTasks();return state.tasks.slice()},
  state:function(){return {open:state.open,step:state.step,active:state.active&&state.active.id,route:state.route&&state.route.scene,target:trailPoint()}},
  compose:compose,drawMap:drawMap,refresh:refreshTasks,
  test:function(){return !!(document.getElementById("hwGuidePanel")&&document.getElementById("hwGuideMap")&&document.getElementById("hwGuideTasks")&&window.HWAtmosphere&&window.HWAtmosphere.compose&&window.HWAtmosphere.compose.__hwg)}
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();ensureDom();hook();refreshTasks()});
else{style();ensureDom();hook();refreshTasks()}
})();
