/* 霍格沃茨生活 · 第一学年完整日程与节庆系统
 * 只扩展一年级；保留原五时段、自由活动、课程小游戏与战斗系统。
 */
(function(){
"use strict";
if(window.__hwYearOneCalendarLoaded)return;
window.__hwYearOneCalendarLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;
const day=()=>typeof yearDay==="function"?yearDay():1;
const isFirst=()=>!!state()&&(typeof yearNumber==="function"?yearNumber()===1:Number(state().year||1)===1);
const save=()=>{if(window.saveGame)window.saveGame();if(window.renderHUD)window.renderHUD()};
const journal=(tag,text)=>{if(window.addJournal)window.addJournal(tag,text)};
const toast=text=>{if(window.toast)window.toast(text)};
const modal=(title,html)=>{if(window.showModal)window.showModal(title,html)};
const originalToday=window.todaySchedule;
const originalClass=window.todayClass;
const skipOptions=(arr)=>(arr||[]).filter(a=>a&&a.skip);
function classAction(subject,id,name,desc,icon){
 return {id:id,n:name+" · 必修",i:icon||"✦",place:"classroom",required:true,subject:subject,d:desc||"一年级必修课堂实践",fx:[]};
}
function eventAction(id,name,place,desc){
 return {id:"year1_"+id,n:name,i:"✧",place:place||"hall",d:desc||"第一学年特别事件 · 占用一个时段",fx:[],yearOneEvent:id};
}
function battleAction(id,name,place,enemy,desc){
 return {id:id,n:name,i:"⚔",place:place||"duelroom",d:desc||"课堂实战 · 胜利可获得学院分",fx:[],battle:true,enemyKind:enemy};
}
window.todaySchedule=function(){
 const base=originalToday.apply(this,arguments);
 const s=state();if(!s||!isFirst())return base;
 /* 第一天/分院当夜：还没正式开学，此刻只该回宿舍安顿、睡下，不该出现上课选项。
    章节 4 = 跟级长回到塔楼、尚未睡第一夜；课程从第二天（chapter>=5）才开始。 */
 if((Number(s.chapter)||0)<=4){
   const settle={id:"settle_in",n:"回宿舍安顿",i:"☾",place:"dorm",d:"把箱子搬进四柱床的房间，整理好魔杖与课本",fx:[]};
   const sleepA={id:"sleep",n:"直接睡下",i:"☾",place:"dorm",d:"结束第一天，睡下后迎接真正的开学",fx:[]};
   for(let p=0;p<5;p++)base[p]=[Object.assign({},settle),Object.assign({},sleepA)];
   return base;
 }
 const d=day();
 if(d===4&&typeof WEEKEND_SCHEDULE!=="undefined"){for(let p=0;p<5;p++)base[p]=(WEEKEND_SCHEDULE[p]||[]).slice();}
 const replaceClass=(period,a)=>{const old=base[period]||[];base[period]=[a].concat(skipOptions(old));};
 if(d===1){
  replaceClass(1,classAction("transfiguration","class_trans","变形术","麦格教授指导你把火柴变成银针，注意控制形态与长度","✧"));
  replaceClass(2,classAction("charms","class_charms","魔咒基础理论","学习魔杖握法、发音与荧光闪烁的基础控制","✦"));
  base[3]=base[3]||[];base[3].push(battleAction("year1_tutorial_duel","新生决斗实战教学","duelroom","newbie","在安全训练场与同级新生进行第一场咒语实战"));
 }
 if(d===2){
  replaceClass(1,classAction("potions","class_potions","魔药学","豪猪刺加入过早导致坩埚炸锅，学习控制火候与投料顺序","⚗"));
  base[2]=base[2]||[];base[2].unshift({id:"train",n:"第一次飞行课",i:"⚡",place:"quidditch",d:"霍琦夫人带领新生完成起飞、转向与低空绕桩训练",fx:[]});
 }
 if(d===3){
  replaceClass(1,classAction("defense","class_defense","黑魔法防御术","学习识别基础攻击咒与防御姿态","⚔"));
  if(!s.flags.year1PurpleWormDefeated)base[2]=[battleAction("year1_purple_worm","紫尾虫课堂实战","classroom","purple_worm","紫尾虫从防护笼中逃出。先观察它的蓄力，再用控制咒限制它")].concat((base[2]||[]).filter(a=>a.id!=="year1_purple_worm"));
 }
 if(d>3&&!s.flags.year1PurpleWormDefeated)base[3]=(base[3]||[]).concat([battleAction("year1_purple_worm_retry","紫尾虫补充实战","classroom","purple_worm","紫尾虫仍未被制服，可以在自由时段再次挑战")]);
 if(d===4&&!s.flags.year1GobstonesDone)base[2]=(base[2]||[]).concat([eventAction("gobstones","高布石俱乐部","courtyard","和同学进行一局高布石，比较精准度、胆识与策略")]);
 if(d>=4&&s.flags.year1BrushFound&&!s.flags.year1BrushAnalyzed)base[3]=(base[3]||[]).concat([eventAction("analyze_brush","分析古代画笔残段","library","检查木柄上的L.A.缩写，寻找画像学徒的身份线索")]);
 if(d===5&&!s.flags.year1HerbologyLessonDone){
  replaceClass(1,classAction("history","class_history","魔法史","阅读纸条与四百年前的校史档案，辨认建筑学徒的失踪记录","◈"));
  replaceClass(2,classAction("herbology","class_herbology","草药学","照料跳跳球茎，观察根系与湿度变化","❀"));
 }
 if(d>=8&&!s.flags.year1HalloweenDone)base[3]=(base[3]||[]).concat([eventAction("halloween","万圣节晚宴与皮皮鬼事件","hall","参加万圣节晚宴，处理皮皮鬼的臭墨水弹")]);
 if(d>=6&&!s.flags.year1LeoRecordFound)base[3]=(base[3]||[]).concat([eventAction("archive","图书馆 · 四百年前的失踪记录","library","查阅钟楼建筑档案，寻找失踪学徒莱奥·阿什福德")]);
 if(d>=9&&!s.flags.year1CopperBirdVisited)base[3]=(base[3]||[]).concat([eventAction("copper_bird","寻找铜鸟零件","clocktower","前往钟楼塔梯间调查铜鸟零件与狮子纹章")]);
 if(d>=10&&!s.flags.roomOfRequirementUnlocked)base[3]=(base[3]||[]).concat([eventAction("room_discovery","八楼挂毯 · 寻找有求必应屋","corridor","在八楼挂毯对面的空墙前来回走动三次")]);
 if(d>=11&&!s.flags.year1ChristmasGatheringDone)base[3]=(base[3]||[]).concat([eventAction("christmas","圣诞礼物与雪夜聚会","common","拆开家人与亲近伙伴的礼物，在雪夜里度过节日")]);
 if(d>=12&&!s.flags.year1MinistryPreparationDone)base[3]=(base[3]||[]).concat([eventAction("ministry_prep","钟楼危机 · 周五夜行动筹备","library","在考试前整理线索、分配同伴任务并制定潜入计划")]);
 if(d>=14&&!s.flags.year1RevisionDone)base[3]=(base[3]||[]).concat([eventAction("revision","期末复习小组","library","和同伴制定复习计划，补齐薄弱科目")]);
 if(yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS-1:54)&&!s.flags.year1ExamDone){
  base[3]=(base[3]||[]).filter(a=>a.kind!=="exam"&&a.id!=="exp_exam");
  base[3].push(eventAction("exams","第一学年期末考试","classroom","完成魔咒、变形、魔药与魔法史综合考试"));
 }
 if(yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS:55)&&!s.flags.year1HouseCupCeremonyDone)base[3]=(base[3]||[]).concat([eventAction("house_cup","学院杯揭晓与学年告别","hall","参加学年末宴会，查看学院杯、成绩与同伴告别")]);
 return base;
};
window.todayClass=function(period){
 if(isFirst()){
  const d=day();
  if(d===1&&period===1)return "transfiguration";
  if(d===1&&period===2)return "charms";
  if(d===2&&period===1)return "potions";
  if(d===3&&period===1)return "defense";
  if(d===5&&period===2)return "herbology";
 }
 return originalClass.apply(this,arguments);
};

let pending=null;
function finish(a,text,fx){
 const s=state();if(!s)return;
 a.fx=fx||[];
 if(typeof completeAction==="function")completeAction(a,{text:text,fx:[],silent:true});
 else{
  if(window.applyFx)window.applyFx(a.fx);
  journal("特别事件",a.n+"："+text);
  if(!s.done)s.done=[];s.done.push(s.day+"-"+s.period);
  if(window.spendTime)window.spendTime(1);
  save();
 }
 pending=null;
}
function openChoices(a,title,intro,choices){
 pending=a;
 const html="<p class='lead'>"+intro+"</p><div class='rule'></div>"+choices.map((c,i)=>"<button class='choice' onclick='HWYearOneCalendar.choose("+i+")'>"+c.label+"<span class='small'>"+c.hint+"</span></button>").join("");
 modal(title,html);
}
function choose(choice){
 const a=pending,s=state();if(!a||!s)return;
 const id=a.yearOneEvent;
 if(id==="halloween"){
  s.flags.year1HalloweenDone=true;
  const options=[
   ["你和同学一起清理臭墨水弹，保护了低年级学生。皮皮鬼被迫撤退。", [["学院分","+10"],["胆识","+3"],["交际","+2"]]],
   ["你假装加入皮皮鬼的恶作剧，趁他大笑时用咒语把墨水弹反弹回去。", [["学院分","+6"],["魔咒","+3"],["胆识","+2"]]],
   ["你先安抚被吓到的新生，再和伙伴一起收拾礼堂。", [["学院分","+8"],["交际","+4"],["体力","+5"]]]
  ];
  const v=options[choice]||options[0];journal("万圣节",v[0]);finish(a,v[0],v[1]);return;
 }
 if(id==="analyze_brush"){
  s.flags.year1BrushAnalyzed=true;
  const options=[
   "你用放大镜检查木纹，确认“L.A.”是工匠刻下的姓名缩写，而不是店铺编号。",
   "你把画笔与校史档案对照，发现它属于四百年前失踪的建筑学徒莱奥·阿什福德。",
   "菲比帮你清理笔杆上的银墨，露出一行极浅的旧字：Leo Ashford。"
  ];
  const text=options[choice]||options[1];
  s.flags.year1LeoInitialsKnown=true;
  journal("古代画笔",text+" 你终于知道，画中少年很可能就是莱奥·阿什福德。");
  finish(a,text,[["洞察","+4"],["学识","+3"]]);return;
 }
 if(id==="gobstones"){
  s.flags.year1GobstonesDone=true;
  const stats=[Number(s.stats.insight)||0,Number(s.stats.courage)||0,Number(s.stats.charm)||0];
  const labels=["精准投掷","强力击球","心理战术"];
  const skill=stats[choice]||0;
  const roll=Math.floor(Math.random()*8)+1;
  const won=skill+roll>=13;
  const text=won?"你判断好石子的旋转与落点，最后一击把对手的石子撞出得分区。围观同学为你鼓掌。":"你的石子停在边缘，差一点就能得分。对手赢下这一局，但愿意下次再和你比试。";
  const fx=won?[["洞察","+3"],["胆识","+2"],["加隆","+4"]]:[["洞察","+1"],["体力","+3"]];
  if(won)s.flags.gobstonesWins=(Number(s.flags.gobstonesWins)||0)+1;
  journal("高布石",labels[choice]+"： "+text);
  finish(a,text,fx);return;
 }
 if(id==="christmas"){
  s.flags.year1ChristmasGatheringDone=true;
  const people=window.__hwSocialSagaTestAPI&&window.__hwSocialSagaTestAPI.characters||[];
  const best=people.map(c=>({id:c.id,name:c.name,value:Number(s.relations&&s.relations[c.id]||0)})).sort((x,y)=>y.value-x.value)[0];
  const options=[
   ["你和伙伴们在庭院打雪仗，最后连平日最严肃的人也笑了起来。", [["胆识","+3"],["体力","+6"]]],
   ["你留在壁炉边交换礼物，听同伴讲起各自的家庭传统。", [["交际","+4"],["学识","+2"],["体力","+8"]]],
   ["你邀请最亲近的伙伴一起散步。"+(best?" "+best.name+"把一份小礼物塞进你的手里。":""), [["洞察","+3"],["交际","+3"]]]
  ];
  const v=options[choice]||options[1];
  if(choice===2&&best){s.relations=s.relations||{};s.relations[best.id]=Math.min(100,(s.relations[best.id]||0)+5);const gift=best.name+"的圣诞礼物";s.items=s.items||[];if(!s.items.includes(gift))s.items.push(gift);}
  journal("圣诞节",v[0]);finish(a,v[0],v[1]);return;
 }
 if(id==="ministry_prep"){
  s.flags.year1MinistryPreparationDone=true;
  const options=[
   ["你负责规划潜入路线，记下每一处可以躲避巡逻的阴影。", [["洞察","+5"],["胆识","+2"]]],
   ["你重新研究齿轮图纸，标出机械偶核心与薄弱护板，并凑近看清通知签署旁的批注：工程队也怀疑钟楼表盘后压着一件早年丢失的校史遗物。", [["学识","+4"],["魔咒","+3"]]],
   ["你把任务拆分给伙伴，确保每个人都知道自己的位置；伊芙琳、维奥莱特和托比齐声应下，只等第13天夜里动手。", [["交际","+4"],["胆识","+3"]]]
  ];
  const v=options[choice]||options[0];journal("钟楼筹备",v[0]);finish(a,v[0],v[1]);return;
 }
 if(id==="archive"){
  s.flags.year1LeoRecordFound=true;
  const text="图书馆的旧校史记载：四百年前，首席石匠重病，由其年仅十三岁的学徒莱奥·阿什福德代为收尾钟楼大修。完工前夜，学徒连同最后一份校准图纸一并失踪，东翼画室只留下一幅未署名的油画残稿。档案最后一页写着，他负责校准发条铜鸟与主齿轮。";
  modal("图书馆 · 四百年前的失踪记录",`<p class='lead'>午休的图书馆静得能听见平斯夫人翻书页的沙沙声。你们挤在最角落的橡木桌旁，把那截刻着 L.A. 的画笔压在厚得像砖头的《霍格沃茨百年修缮志》上。</p><p>托比翻得满手是灰，打了个闷声喷嚏：「几百年来缩写叫 L.A. 的巫师，能装满半个礼堂！」维奥莱特的指尖忽然停在一行褪色的花体字上：「等等，别吵。看这一页——莱奥·阿什福德，四百年前的钟楼大修学徒。」</p><p>赛琳娜·弗利抱着几本星象书从书架走过，瞥见你们桌上的纸页，冷不丁停步：「如果你们在找钟楼修缮案，三排底下那本蓝皮《塔楼与齿轮备忘录》才画着真正的结构图。拿去看吧，别把书页折坏了。」</p><p class='small'>${text}（学识 +4 · 洞察 +3）</p><button class='choice' onclick='closeModal()'>抄下记录，合上档案</button>`);
  journal("图书馆档案",text);finish(a,text,[["学识","+4"],["洞察","+3"]]);return;
 }
 if(id==="revision"){
  s.flags.year1RevisionDone=true;
  const options=[
   ["你集中复习咒语理论与发音。", [["魔咒","+5"],["学识","+2"]]],
   ["你和同伴练习变形结构与控制。", [["洞察","+4"],["魔咒","+3"]]],
   ["你整理魔药配比和魔法史年代。", [["学识","+5"],["洞察","+2"]]]
  ];
  const v=options[choice]||options[0];journal("期末复习",v[0]);finish(a,v[0],v[1]);return;
 }
 if(id==="exams"){
  s.flags.year1ExamDone=true;
  const grades={};
  const subjects=[
   ["魔咒学",(s.stats.magic||0)+(s.stats.knowledge||0)],
   ["变形术",(s.stats.magic||0)+(s.stats.insight||0)],
   ["魔药学",(s.stats.knowledge||0)+(s.stats.insight||0)],
   ["魔法史",(s.stats.knowledge||0)+(s.stats.insight||0)]
  ];
  let points=0;
  subjects.forEach(([name,score])=>{const grade=score>=125?"O":score>=85?"E":"A";grades[name]=grade;points+=grade==="O"?8:grade==="E"?5:3;});
  s.flags.year1ExamGrades=grades;
  s.flags.year1ExamPoints=points;
  const summary=subjects.map(([name])=>name+"：<b>"+grades[name]+"</b>").join("　｜　");
  const report="考试成绩公布： "+subjects.map(([name])=>name+" "+grades[name]).join("、")+"。";
  journal("期末考试",report);
  finish(a,report,[["学院分","+"+points],["学识","+3"]]);
  modal("第一学年 · 期末成绩","<p class='lead'>"+summary+"</p><p>成绩等级：O（优秀）／E（超出预期）／A（合格）。成绩已写入学年记录。</p>");
  return;
 }
 if(id==="house_cup"){
  s.flags.year1HouseCupCeremonyDone=true;
  const house=s.house||"gryffindor";
  const rivals=["gryffindor","slytherin","ravenclaw","hufflepuff"].filter(x=>x!==house);
  const scores={};scores[house]=Number(s.stats.points)||0;
  rivals.forEach((h,i)=>scores[h]=58+i*6);
  const sorted=Object.entries(scores).sort((x,y)=>y[1]-x[1]);
  const winner=sorted[0][0];
  const names={gryffindor:"格兰芬多",slytherin:"斯莱特林",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇"};
  s.flags.year1HouseCupWinner=winner;
  const won=winner===house;
  if(won){
   s.flags.year1ChampionBadge=true;s.flags.year2FameBonus=5;
   s.items=s.items||[];if(!s.items.includes("一年级学院杯冠军徽章"))s.items.push("一年级学院杯冠军徽章");
  }
  const table=sorted.map(([h,v],i)=>"<div style='display:flex;justify-content:space-between;padding:6px;border-bottom:1px solid #b8892b44'><span>"+(i+1)+". "+names[h]+"</span><b>"+v+" 分</b></div>").join("");
  const result=won?"恭喜！你的学院赢得学院杯。冠军徽章已加入物品栏，二年级名气加成 +5。":"今年的学院杯由"+names[winner]+"获得。你们没有捧杯，但这一年的经历已经改变了你。";
  journal("学院杯",result);
  finish(a,result,won?[["学院分","+5"]]:[]);
  const crest={gryffindor:"🦁",slytherin:"🐍",ravenclaw:"🦅",hufflepuff:"🦡"};
  const color={gryffindor:"#8b2e24",slytherin:"#24513e",ravenclaw:"#274b78",hufflepuff:"#b18a2d"};
  const ceremony=won?"<div style='text-align:center;padding:22px 12px;margin-bottom:14px;border:2px solid #b8892b;background:radial-gradient(circle at 50% 0%,#fff4cf,#dfc58d);color:#4b321b'><div style='font-size:54px'>🏆</div><div style='font-size:12px;letter-spacing:4px'>HOUSE CUP CHAMPIONS</div><div style='font-size:28px;margin:8px 0;color:"+color[house]+"'>"+crest[house]+" "+names[house]+"</div><div style='font-size:13px'>一年级 · 学院杯冠军</div><div style='display:inline-block;margin-top:12px;padding:6px 14px;border:1px solid #9b7428;background:#f8edcf'>✦ 冠军徽章已收入物品栏 ✦</div></div>":"<div style='text-align:center;padding:18px 12px;margin-bottom:14px;border:1px solid #b8892b;background:linear-gradient(135deg,#eee2c5,#d6c39b);color:#4b321b'><div style='font-size:42px'>✨</div><div style='font-size:22px'>属于你们的第一个学年</div><p>无论奖杯属于哪一学院，这一年结识的人与经历都将留在你的故事里。</p></div>";
  const farewell="<div class='rule'></div><p class='lead'>次日清晨，你们拖着行李箱登上深红色的霍格沃茨特快。奥利弗·雷德夹着战术手册走过包厢外：「听说下学年你们就能报名校队选拔了？暑假别把扫帚扔在壁橱里生灰啊！」伊芙琳用力挥手，转头冲你挤眼：「开学第一周我们就去球场占位置！」维奥莱特抬起下巴，语气比开学第一天柔和了许多：「暑假别把魔咒全忘了。要是九月连漂浮咒都念不准，我可不承认跟你们一起钻过钟楼。」汉娜抱着点心篮子笑道：「别忘了写信呀，我的猫头鹰很认路的！」赛琳娜合上书签冲你点点头：「下学年的图书馆二楼见。」托比早把鼻子贴在了车窗上：「真不想回去啊……」</p><p class='small'>汽笛长鸣，深红色的列车驶出群山。第一年的门扉刚刚合上，属于你的魔法世界才真正拉开序幕。</p>";
  modal("第一学年 · 学院杯",ceremony+table+"<p class='lead'>"+result+"</p>"+farewell);
  return;
 }
}

function roomStep(){
 const s=state(),a=pending;if(!s||!a)return;
 s.flags=s.flags||{};
 s.flags.roomDiscoverySteps=Math.min(3,(Number(s.flags.roomDiscoverySteps)||0)+1);
 const n=s.flags.roomDiscoverySteps;
 if(n<3){
  save();
  modal("八楼挂毯对面 · "+n+"/3","<p class='lead'>你沿着挂毯对面的空墙来回走动。脚步声在石廊里回荡，墙面似乎短暂地浮现出门框的轮廓。</p><button class='choice' onclick='HWYearOneCalendar.roomStep()'>继续来回走动（"+(3-n)+ " 次）</button>");
  return;
 }
 s.flags.roomOfRequirementUnlocked=true;
 s.flags.roomOfRequirement=true;
 journal("有求必应屋","第三次走过挂毯时，一扇门终于从空墙上浮现。门后是一间回应你需求的秘密基地：钟表工具台、魔药架和决斗人偶都已准备好。");
 toast("✦ 有求必应屋正式解锁");
 finish(a,"你在八楼挂毯对面往返三次，终于发现有求必应屋。",[]);
}

function run(a){
 const s=state();if(!s||!a)return;
 if(s.done&&s.done.includes(s.day+"-"+s.period)){modal("时段已安排","<p class='lead'>这个时段已经被其他活动占用。</p>");return;}
 if(a.place&&s.scene!==a.place&&window.changeScene)window.changeScene(a.place,true);
 pending=a;
 const id=a.yearOneEvent;
 if(id==="halloween")openChoices(a,"万圣节晚宴","礼堂里漂浮着南瓜灯。皮皮鬼突然从天花板倒挂下来，朝新生扔出臭墨水弹。你要怎么应对？",[
  {label:"保护新生并清理墨水弹",hint:"胆识、学院分与同伴认可"},
  {label:"用咒语把墨水弹反弹回去",hint:"练习魔咒，也让皮皮鬼吃一惊"},
  {label:"先安抚受惊学生，再收拾礼堂",hint:"交际与体力收益"}
 ]);
 else if(id==="room_discovery"){
  s.flags.roomDiscoverySteps=Number(s.flags.roomDiscoverySteps)||0;
  modal("八楼挂毯对面","<p class='lead'>你在挂毯前停下脚步。传闻中的房间也许并不在墙后，而是只会回应真正的需要。来回走过这面墙三次，看看会发生什么。</p><button class='choice' onclick='HWYearOneCalendar.roomStep()'>开始第一次往返</button>");
 }
 else if(id==="copper_bird"){
  if(window.HWStorylets&&typeof window.HWStorylets.open==="function"){
   window.HWStorylets.open("clocktower");
   const seen=!!(s.storylets&&s.storylets.seen&&s.storylets.seen.core_34_clock_bird);
   if(seen){s.flags.year1CopperBirdVisited=true;save();}
  }else modal("铜鸟零件","<p class='lead'>钟楼塔梯间的石缝里露出一片刻有狮子纹章的铜羽。你把位置记进日记。</p>");
 }
 else if(id==="christmas"){
  const gift=(who,min,txt)=>(Number(s.relations&&s.relations[who]||0)>=min?txt:"");
  const intro="圣诞节清晨，女生宿舍四柱床的床尾堆满猫头鹰送来的包裹。你踩着厚毛袜拆完，抱着盒子下楼，刚到公共休息室门口就看见托比捂着屁股从女生宿舍楼梯底部狼狈爬起来：「梅林的胡子！我只是想把烤羊腿放楼梯口叫你一声，才踩上第三级台阶，它就变成滑梯把我甩下来了！对了，你楼上那些包装讲究的盒子是谁寄的？」"+gift("evelyn",10,"伊芙琳寄来一副擦得锃亮的魁地奇护腕贴纸和两根同款发带，纸条字迹龙飞凤舞：「别光顾着在地下室吃灰，下学期跟我去球场吹风！发带系上试试！」")+gift("violet",10,"维奥莱特寄来一只墨绿色绒布盒，里面是一支纯银笔帽的羽毛笔和一瓶昂贵雪花护手霜，卡片只有干巴巴一句：「作为盟友的基本体面，别让冬天的风把写笔记的手吹皲了。」")+gift("hannah",10,"汉娜寄来碎花布包裹：一罐略微烤焦却香气扑鼻的姜饼人，还有一条织得有点歪却无比厚实的毛线围巾。");
  openChoices(a,"圣诞节 · 雪夜聚会",intro,[
  {label:"到庭院打雪仗",hint:"体力与胆识"},
  {label:"留在壁炉边交换礼物",hint:"交际与休息"},
  {label:"邀请最亲近的伙伴散步",hint:"提升羁绊并可能收到额外礼物"}
 ]);
 }
 else if(id==="ministry_prep")openChoices(a,"钟楼危机 · 行动筹备","第12天上午，门厅方向的骚动一路传到图书馆：钟楼铜钟正逆时针疯狂飞转，壁画渗出银墨，魔法部工程队准备进校爆破重铸。格温把你拉到石柱阴影里：「工程队很快进校，一旦爆破，莱奥的残痕会一起被碾碎。」伊芙琳攥紧拳头：「他们怎么能直接炸掉？！铜鸟都快准备好了！」托比咽了口唾沫：「那……只剩第13天这最后一次机会了？」维奥莱特深吸一口气：「回有求必应屋检查药剂和铜鸟。既然大人只想一炸了之，那就由我们先把钟停稳。」",[
  {label:"规划潜入路线",hint:"洞察与胆识"},
  {label:"研究齿轮图纸与机械弱点",hint:"学识与魔咒"},
  {label:"分配伙伴任务",hint:"交际与团队配合"}
 ]);
 else if(id==="analyze_brush")openChoices(a,"古代画笔 · L.A.","你把半截画笔放在图书馆的桌面上。木柄上的字母被银墨遮住了一半，似乎可以通过不同方式辨认。",[
  {label:"用放大镜检查木纹",hint:"观察刻痕与工匠标记"},
  {label:"对照旧校史档案",hint:"查找四百年前的失踪记录"},
  {label:"请菲比帮忙清理银墨",hint:"与同伴合作，确认姓名"}
 ]);
 else if(id==="gobstones")openChoices(a,"高布石俱乐部","石子在石盘上滑过，发出清脆的碰撞声。对手把最后一枚石子放在掌心：“你来决定，怎么赢下这一局？”",[
  {label:"精准投掷",hint:"依靠洞察判断角度与距离"},
  {label:"强力击球",hint:"依靠胆识与稳定的手法"},
  {label:"心理战术",hint:"用交际扰乱对手节奏"}
 ]);
 else if(id==="archive"){
  pending=a;modal("图书馆 · 四百年前的失踪记录","<p class=\"lead\">你翻开校史档案，发现一位名叫莱奥·阿什福德的建筑学徒在四百年前的钟楼事故后失踪。</p><button class=\"choice\" onclick=\"HWYearOneCalendar.choose(0)\">抄下记录并记住发条铜鸟的线索</button>");
 }
 else if(id==="revision")openChoices(a,"期末复习小组","图书馆里，伙伴们把复习提纲摊在桌上。你决定把有限的时间投入哪一部分？",[
  {label:"咒语理论与发音",hint:"魔咒与学识"},
  {label:"变形结构与控制",hint:"洞察与魔咒"},
  {label:"魔药配比与魔法史",hint:"学识与洞察"}
 ]);
 else if(id==="exams"){
  pending=a;
  modal("第一学年 · 期末考试","<p class='lead'>考试分为魔咒、变形、魔药与魔法史四项。系统会根据这一年的学习成果，分别给出 O、E、A 等级。</p><button class='choice' onclick='HWYearOneCalendar.choose(0)'>开始综合考试</button>");
 }
 else if(id==="house_cup"){
  modal("第一学年 · 学院杯","<p class='lead'>礼堂的天花板映出夏夜星空。四院沙漏里的宝石即将停止流动，学院杯马上揭晓。</p><button class='choice' onclick='HWYearOneCalendar.choose(0)'>见证学院杯揭晓</button>");
 }
}

const oldDoAction=window.doAction;
window.doAction=function(index){
 const s=state();
 if(s&&isFirst()){
  const a=(window.todaySchedule()[s.period]||[])[index];
  if(a&&a.yearOneEvent){run(a);return;}
 }
 return oldDoAction.apply(this,arguments);
};

const TRAIN_ENCOUNTERS=[
 {id:"selena",name:"赛琳娜·弗利",x:160,y:250,color:"#5b627d",hair:"#c7c7d2",hairStyle:"long",stat:"洞察",text:`车厢门刚拉开半条缝，一只抓着羽毛笔的苍白手指就顺着晃动的车厢停在了半空——墨水差点滴在膝盖摊开的一张羊皮纸星图上。银灰长发的女生推了推滑到鼻尖的细框眼镜，抬头时眼神里还带着没被打断完的焦躁。<br><br>「能不能顺手把门带上？外面的风把星图角全吹卷起来了。」<br><br>她的目光落在你无意间停在纸面东北角的手指上，嘴角极其轻微地撇了一下：「……那是天鹅座的尾巴，不是仙后座。连冬季和秋季的赤纬线都没分清，就别盯着看了，容易把我也带偏。」<br><br>你刚想退后，她却盯着手边歪歪扭扭被列车颠出一道划痕的草图沉默了两秒，自己用羽毛笔尾端在桌面轻轻敲了敲，然后极其别扭地把羊皮纸往小桌正中央推过去半寸。<br><br>「行了，进来坐吧，站着挡光。刚好前面这一段英国铁路晃得厉害，你帮我按住羊皮纸左下角——既然眼神看着还算集中，那我也顺便告诉你，真正的天狼星轨迹该从哪颗星往下引。我是赛琳娜·弗利，别拿沾了零食碎屑的手碰墨水瓶。」`},
 {id:"hannah",name:"汉娜·米勒",x:410,y:455,color:"#8aaf65",hair:"#c89b62",hairStyle:"curly",stat:"交际",text:`隔间的绿色绒布座椅上散落着十几个彩色小纸包，一个褐发小卷的女孩正手忙脚乱地往一只铁皮盒子里塞东西，偏偏盒子盖怎么都扣不上。听见动静，她吓得一抖，两颗紫不拉几、长得像干瘪葡萄干的软糖顺着椅垫滚到了你的鞋尖边。<br><br>「啊——！对不起对不起！差点滚到你鞋底下了！」<br><br>她涨红着脸赶紧把软糖捡起来包进手帕，抱紧怀里那只还会发出轻微“咔哒”声的铁盒子，眼神小心翼翼地抬起来看你，嘴角扯出一个有点发紧的笑：<br><br>「那个……这绝对不是什么坏掉的东西，只是我照着厨房食谱试着做的薄荷夹心糖……就是好像多放了半勺跳跳糖粉，颜色变得怪怪的。你要不要……尝一颗？不吃也没关系的！真的，我自己刚才吃了一颗，舌头也只麻了两分钟而已……」<br><br>说完她自己都噗嗤笑了一下，随即悄悄往车窗外疾驰而过的陌生田野瞥了一眼，声音忽然低下去大半截，手指无意识地抠着铁盒边缘：<br><br>「……其实是我妈怕我路上闷，非让我多带点零食分给同学的。我叫汉娜·米勒。我家那几个哥哥姐姐早就去过学校了，都不肯跟我坐一节车厢……这是我长这么大第一次自己一个人坐这么久的火车，总觉得心跳得跟车轮子一样快。」`},
 {id:"erin",name:"艾琳·韦斯特",x:620,y:455,color:"#7f2f28",hair:"#2c211b",hairStyle:"short",stat:"胆识",text:`这节车厢里安静得有点过分，只有窗框被风吹得轻轻作响。靠窗的黑发女孩正盯着自己手里一根磨得微亮的老魔杖发呆，注意到你走过来时下意识攥紧手里那根新魔杖的指节，她的视线在你右手手腕上停了两秒，直接开口。<br><br>「你这么捏着魔杖，不出十分钟小指就要开始发酸了。」<br><br>见你低头看自己的手，她往旁边挪了半个座位，干脆利落地抬起自己的右手示范了一下——大拇指虚贴在杖身一侧，食指微微弯曲搭在重心靠前的位置，手腕松弛得像随时能抽动。<br><br>「别拿它当菜刀或者烧火棍死攥着。在家里没人教过我这些，去年我拿根木棍在屋后练了一个月才摸出点门道——魔杖得顺着腕骨走，太僵的话念咒肯定慢半拍。我叫艾琳，艾琳·韦斯特。」<br><br>她收起魔杖，从牛仔外套（或是洗得发白的旧外袍）口袋里摸出一块干净擦布擦了擦指节，语气平静得近乎冷硬，却毫无炫耀的意思：<br><br>「刚才听隔壁几个穿得像孔雀似的少爷吹牛，说他们三岁就会骑飞天扫帚了。别听他们唬人，真到了决斗场上，谁平时练得多、手腕稳，谁就占便宜——有空的话，去学校找间空教室多甩几遍比什么都强。」`},
 {id:"nora",name:"诺拉·芬奇",x:170,y:420,color:"#6f8a6a",hair:"#e3d3a4",hairStyle:"long",stat:"学识",text:`隔间门外围着两个手足无措的一年级男生，一只雪白的仓鸮正因为火车颠簸受了惊，在窄小的铜笼里疯狂扑棱翅膀，羽毛顺着门缝雪片似的往外飘。一个梳着淡金色长辫的女孩半跪在行李箱上，手里正稳稳抓着一条厚羊毛围巾，动作轻柔得不可思议。<br><br>「嘘——别伸手进去抓它的爪子，越抓它啄得越狠……」<br><br>她极其有耐心地先把围巾慢慢盖住笼子朝亮光的那一侧。果然不到十秒钟，笼子里的扑腾声渐渐停了下来，只剩几声委屈的“咕咕”低鸣。旁边的男生如释重负地长出一口气，她却回过头，顺手把粘在你肩头的一根白羽毛轻轻拈下来，声音又轻又稳：<br><br>「小动物和人一样，突然换了吵闹的地方都会吓着。记住啦，以后要检查猫头鹰腿上的邮递脚环或者喂水，一定要先拿布把笼子遮暗半边，等它喘匀气了再慢慢打开闩子——不然指不定谁的手指要先遭殃。」<br><br>她冲那两个男生温和地笑了笑，顺便向你偏了偏头：<br><br>「我叫诺拉·芬奇。要是下车后你的宠物也晕车或者闹脾气，随时来找我，我书包里带了点晒干的安神草屑。」`},
 {id:"gwen",name:"格温学姐",x:840,y:250,color:"#9c3030",hair:"#1f1b1a",hairStyle:"short",stat:"胆识",text:`连接两节车厢的铁门“哐当”一响被推开，一个把黑发一丝不苟别在耳后、胸口别着醒目红金学院徽章的三年级女生抱着厚厚的夹板走了进来。她走过每一扇包厢门都要顺手敲两下门框，目光扫过晃动的高架行李时，眉头立刻拧了起来。<br><br>「里面那只铁皮箱，谁的？用皮带扣紧一点！再往上堆两个猫头鹰笼，待会儿火车进山洞一拐弯，砸下来可不是擦破点皮的事。」<br><br>等看着里面几个吓得缩脖子的新生手忙脚乱把箱子拖下来放稳，她才转身看向站在走廊里的你，语气稍微缓和了一点，却依然带着高年级级长特有的利落劲儿：<br><br>「你是今年的新生吧？我是格兰芬多的格温·马科托。再过一个多小时就要到站了，别光顾着吃糖果，赶紧趁现在把校服长袍换上。下车后大个子看守会带你们乘船穿过黑湖——水面上晚上风大，自己把围巾系紧。」<br><br>她合上夹板准备去下一节车厢，刚迈出一步又停下来回过头，极其认真地盯了你两秒：<br><br>「还有一句提前记死在脑子里：霍格沃茨不是普通的寄宿学校，到了城堡以后，熄灯时间之后绝对别一个人往走廊外头乱跑。去年第一周就有两个迷路的新生被锁在四楼旋转楼梯外头哭到天亮——我可不想第一晚值班就抓到你的名字。」`}
];
const TRAIN_CONTINUE_TEXT=`车轮“咯噔、咯噔”地碾过铁轨接缝，外头的风声渐渐带上了苏格兰高地的湿意。你合拢手里被风吹乱的袍角，顺着摇晃的走廊继续往车尾摸过去——前面几扇磨砂玻璃门里正透出隐约的笑闹声和烤南瓜派的甜香，天还没黑透，这段漫长的铁轨上说不定还有谁在等你推开门。`;
const TRAIN_ARRIVAL_TEXT=`最后一节车厢的玻璃门外，铅灰色的云层低低地压了下来，铁轨发出一阵绵长的金属刹车嘶鸣。原本吵闹的走廊一下子安静了大半，到处都是匆忙往头上套黑袍子的窸窣声。你扒开窗帘往外看去——深黑如墨的湖水另一头，几座尖耸的石砌高塔正亮着星点温暖的橘色灯火，稳稳伫立在暮色群山之间。要到了。`;
const SHOP_ENCOUNTERS={
 enc_evelyn:{flag:"metEvelynAtGringotts",name:"伊芙琳·雷德",tag:"古灵阁",relation:"evelyn",delta:4,title:"古灵阁 · 伊芙琳·雷德",journal:"你在古灵阁台阶前帮伊芙琳·雷德接住滚落的擦光剂铁盒与银西可。她提到明年院队选拔的旧扫帚，听见路人议论“格兰芬多的雷德”后神色一沉，临走塞给你两颗薄荷硬糖。",text:`正午的太阳晒得白色石阶直反光，铜门前排着长队。最前面一个戴紫色尖顶帽的老巫师正拿着几枚铜纳特和窗口妖精核对汇率，队伍足足一刻钟没挪动半步。<br><br>排在你前头的红棕色短发女孩鼻梁上有几颗浅雀斑，左膝盖和右手肘各贴着块边角起毛的布面创可贴。她每隔几秒就把左袖口扯下来遮住胳膊，过一会儿又嫌热卷上去，怀里抱着用廉价牛皮纸袋兜着的东西。<br><br>伊芙琳：（小声嘀咕）那老先生到底要数多少铜纳特啊……站得脚后跟都酸了。<br><br>斜刺里两个抱大黄铜坩埚的大人急匆匆挤过长队，胳膊肘重重撞到她肩头。本就被手汗浸软的纸袋底“刺啦”撕开——一串亮晶晶的银西可连同一只扁圆铁盒稀里哗啦朝台阶底下滚去！<br><br>你弯腰跨步捞住那只印着《弗利特伍德高级扫帚柄擦光剂》的铁盒，又顺手把卡进砖缝的三枚银西可捡回她掌心。女孩蹲下来反复按了按铁盒盖才松出一口气站起来，顺手把袖口扯下遮住创可贴。<br><br>伊芙琳：多亏你手快！刚才这三枚西可连同这罐擦光剂，我替隔壁老太太清理了一整礼拜的花园地精才攒够，要是全滚进下水道真没地儿哭去。我叫伊芙琳·雷德，你也今年入学？我看你兜边露着新生书单——学校不是不准带扫帚去吗？放心，我擦好了搁在家里储藏室那把旧横扫六星上，不带去学校，等明年二年级报院队选拔正好用得上！<br><br>正说着，旁边走过两个背大包裹的巫师，兴致勃勃议论着：“去年十月那场暴雨赛真悬啊，格兰芬多那个雷德贴着泥地硬把比分咬住，连查德利火炮队的球探都在看台上鼓掌呢！”<br><br>“雷德”两个字顺风飘过来。伊芙琳正折纸袋边缘的手指猛地停住，嘴角的笑意一下子收干净了。她把破纸袋边沿死死折进盒底，声音平淡下来：<br><br>伊芙琳：前面窗口空了，进去吧。等换完钱出来，她在廊柱下把钱袋塞好，从裤兜摸出两颗包装纸被体温捂黏的薄荷硬糖递过来——“诺，谢礼，在兜里化了一点，不嫌粘纸就拿着吧。九月一号霍格沃茨见，不管分去哪个学院，记得找我玩啊！”`},
 enc_violet:{flag:"metVioletAtMalkin",name:"维奥莱特·卡文迪许",tag:"摩金夫人长袍店",relation:"violet",delta:4,title:"摩金夫人长袍店 · 维奥莱特·卡文迪许",journal:"你在摩金夫人长袍店遇见维奥莱特·卡文迪许。木脚凳滑轮松动害她当众出丑，藏在《初级变形术》下的麻瓜漫画露出一角，她却面不改色地遮了回去，临走提醒你把暗扣扣齐。",text:`店堂里飘着滑石粉和薰衣草驱虫草的干燥气味，几卷软尺和镀银剪刀自己在半空咔嚓打转。摩金夫人替你别住肩膀布料后钻进里屋：“站脚凳上别动哦，亲爱的，我去拿新送来的暗扣。”<br><br>旁边另一面落地镀银镜前已经站着个黑发女生。她长直发梳得一丝不苟，脚下两只黑色小皮鞋并得笔直。哪怕店角有两个孩子追着线轴嬉闹，她周身三尺以内也透着一股冷淡的规矩感。她没转头，只从镜面反光里扫过你的领口，眉梢微微拢了拢。<br><br>维奥莱特：站直。左肩塌了半寸，这样别出来的袖笼抬胳膊会卡脖子。……还有，左袖口沾了块灰。破釜酒吧壁炉边蹭的？进裁缝店前好歹抖一抖。<br><br>话音刚落，角落滚飞过来一只大木线轴，“咚”地正正砸在她那张木脚凳底座上。凳脚底下松动的黄铜滑轮往外“滋溜”滑出大半尺！<br><br>她毫无防备往侧边一栽，左手飞快抓住黄铜立式衣架站稳——只是方才端庄齐整的墨绿边袍摆彻底拧成一团，连带她搁在凳角《初级变形术》书底下压着的半本花花绿绿的彩色小册子“啪”地滑出来露出一角，隐约可见麻瓜漫画里色彩艳丽的图标。<br><br>店里静了一瞬，她的耳尖瞬间红透了。可她偏偏一声没吭，面向落地镜极慢、极稳地把滑落的黑发重新别回耳后，提着裙摆踩回地板，顺脚极其自然地用长袍遮住那本彩漫压回书盒底下，下巴微微抬高了一寸：<br><br>维奥莱特：滑轮坏了半年也不找人上油，难怪每年裁缝学徒留不住。<br><br>等摩金夫人出来替她装好系着墨绿丝带的方盒子，她拎起盒子走到门口铜铃下停步，侧过半张脸：“维奥莱特·卡文迪许。……暗扣扣到倒数第二颗。苏格兰九月风硬，别第一天到校就在礼堂打喷嚏，看着碍眼。”`}
};
const encounterNpcs=[
 {id:"enc_evelyn",name:"伊芙琳·雷德",scene:"gringotts_interior",x:700,y:330,color:"#9a493c",hair:"#7b4b2d",hairStyle:"long",profileId:"evelyn",show:()=>isFirst(),lines:["「球场见！别忘了你说过会来。」"]},
 {id:"enc_violet",name:"维奥莱特·卡文迪许",scene:"malkin_interior",x:250,y:330,color:"#315c4b",hair:"#6b4c35",hairStyle:"long",profileId:"violet",show:()=>isFirst(),lines:["「你什么也没看见。……记得管住舌头。」"]},
 ...TRAIN_ENCOUNTERS.map(c=>({id:"enc_"+c.id,name:c.name,scene:"train",x:c.x,y:c.y,color:c.color,hair:c.hair,hairStyle:c.hairStyle,profileId:c.id,show:()=>trainNpcVisible(c.id),lines:["……"]}))
];
if(typeof NPCS!=="undefined")encounterNpcs.forEach(n=>{if(!NPCS.some(x=>x.id===n.id))NPCS.push(n)});
function trainNpcVisible(id){const s=state();return !!(s&&isFirst()&&Array.isArray(s.flags.trainActiveIds)&&s.flags.trainActiveIds.indexOf(id)>=0)}
function ensureTrainEncounterOrder(){
 const s=state();if(!s||!isFirst())return null;
 s.flags=s.flags||{};
 if(!Array.isArray(s.flags.trainEncounterOrder)||s.flags.trainEncounterOrder.length!==5||!Array.isArray(s.flags.trainActiveIds)||s.flags.trainActiveIds.length!==3){
  const order=TRAIN_ENCOUNTERS.map(x=>x.id);
  for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
  s.flags.trainEncounterOrder=order;s.flags.trainActiveIds=order.slice(0,3);s.flags.trainEncounterIndex=0;save();
 }
 return s;
}
let pendingTrainEncounter=null;
/* 长对话统一交给分段阅读器；没有阅读器时退回原来的整段弹窗，功能完全一致。
   第三个参数是最后一段底部要保留的按钮（例如「继续交谈」），不会被分页拆散。 */
function pagedTalk(title,html,foot){
 if(window.HWPages&&typeof window.HWPages.show==="function"){window.HWPages.show(title,html,foot);return}
 modal(title,html+(foot||""));
}
function finishTrainEncounter(id){
 const s=state(),c=TRAIN_ENCOUNTERS.find(x=>x.id===(id||(pendingTrainEncounter&&pendingTrainEncounter.id)));if(!s||!c||s.flags["trainMet_"+c.id])return;
 s.flags["trainMet_"+c.id]=true;s.flags["met_"+c.id]=true;
 s.flags.trainEncounterIndex=(Number(s.flags.trainEncounterIndex)||0)+1;
 if(c.id!=="gwen"){s.relations=s.relations||{};s.relations[c.id]=Math.min(100,(Number(s.relations[c.id])||0)+3);}
 else s.flags.gwenTrust=(Number(s.flags.gwenTrust)||0)+2;
 const statMap={"洞察":"洞察","交际":"魅力","胆识":"胆识","学识":"学识"};
 if(c.stat&&window.applyFx)window.applyFx([[statMap[c.stat]||"学识","+2"]]);
 const brief=String(c.text).replace(/<br\s*\/?>/g,"").replace(/[「」“”]/g,"");
 journal("霍格沃茨特快",c.name+"："+brief);
 pendingTrainEncounter=null;save();
 if(s.flags.trainEncounterIndex>=3)pagedTalk("列车上的三段相遇",`<p class='lead'>${TRAIN_ARRIVAL_TEXT}</p>`);
 else pagedTalk("下一节车厢",`<p class='lead'>${TRAIN_CONTINUE_TEXT}</p>`);
}
function openTrainEncounter(id){
 const s=ensureTrainEncounterOrder();if(!s||s.flags["trainMet_"+id]||!trainNpcVisible(id))return false;
 const c=TRAIN_ENCOUNTERS.find(x=>x.id===id);if(!c)return false;
 pendingTrainEncounter=c;
 pagedTalk("列车偶遇 · "+c.name,`<p class='lead'>${c.text}</p>`,`<button class='choice' onclick='HWYearOneCalendar.finishTrainEncounter("${id}")'>继续交谈</button>`);
 return true;
}
function trainEncounter(){
 const s=ensureTrainEncounterOrder();if(!s)return;
 const next=(s.flags.trainActiveIds||[]).find(id=>!s.flags["trainMet_"+id]);
 if(next){openTrainEncounter(next);return;}
 pagedTalk("霍格沃茨特快",`<p class='lead'>你已经完成了三段车厢相遇。可以继续看窗外风景，或到车尾等待抵达。${TRAIN_ARRIVAL_TEXT}</p>`);
}
const oldEncounterTalk=window.npcTalk;
HWHooks.chain("npcTalk",function(id){
 const s=state(),shop=SHOP_ENCOUNTERS[id];
 if(shop&&s&&isFirst()&&!s.flags[shop.flag]){
  s.flags[shop.flag]=true;s.flags["met_"+id]=true;
  s.relations=s.relations||{};s.relations[shop.relation]=Math.min(100,(Number(s.relations[shop.relation])||0)+shop.delta);
  journal(shop.tag,shop.journal);pagedTalk(shop.title,`<p class='lead'>${shop.text}</p>`);save();return;
 }
 const train=TRAIN_ENCOUNTERS.find(c=>"enc_"+c.id===id);
 if(train&&s&&isFirst()&&ensureTrainEncounterOrder()&&trainNpcVisible(train.id)&&!s.flags["trainMet_"+train.id])return openTrainEncounter(train.id);
 return oldEncounterTalk.apply(this,arguments);
},"year1Talk");
const oldChangeScene=window.changeScene;
if(typeof oldChangeScene==="function")HWHooks.chain("changeScene",function(id){
 const result=oldChangeScene.apply(this,arguments);
 const s=state();
 if(s&&id==="train")ensureTrainEncounterOrder();
 return result;
},"year1Scene");
function forceExam(){
 const s=state();if(!s)return;
 s.done=(s.done||[]).filter(k=>k!==s.day+'-'+s.period);
 run(eventAction('exams','第一学年期末考试','classroom','补做魔咒、变形、魔药与魔法史综合考试'));
}
function forceHouseCup(){
 const s=state();if(!s)return;
 s.done=(s.done||[]).filter(k=>k!==s.day+'-'+s.period);
 run(eventAction('house_cup','学院杯揭晓与学年告别','hall','参加学年末宴会，查看学院杯、成绩与同伴告别'));
}
const oldCheckEnding=window.checkEnding;
if(typeof oldCheckEnding==='function')window.checkEnding=function(next){
 const s=state();
 if(s&&isFirst()&&yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS-1:54)&&!s.flags.year1ExamDone){
  modal('期末考试尚未完成',"<p class='lead'>今天的魔咒、变形、魔药与魔法史考试尚未完成。先补考，才能结束第一学年。</p><button class='choice' onclick='HWYearOneCalendar.forceExam()'>现在补做期末考试</button>");return;
 }
 if(s&&isFirst()&&yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS:55)&&!s.flags.year1HouseCupCeremonyDone){
  modal('学院杯仪式尚未参加',"<p class='lead'>学年末宴会即将结束。先回到大礼堂见证学院杯揭晓，再乘坐返程列车。</p><button class='choice' onclick='HWYearOneCalendar.forceHouseCup()'>前往大礼堂参加学院杯</button>");return;
 }
 return oldCheckEnding.apply(this,arguments);
};
const oldStoryletChoose=window.HWStorylets&&window.HWStorylets.choose;
if(typeof oldStoryletChoose==="function")window.HWStorylets.choose=function(id,choice){const result=oldStoryletChoose.apply(this,arguments);if(id==="core_34_clock_bird"){const s=state();if(s){s.flags.year1CopperBirdVisited=true;save();}}return result;};
const oldBattleFinish=window.battleFinish;
if(typeof oldBattleFinish==="function")window.battleFinish=function(){
 const kind=typeof battle!=="undefined"&&battle?battle.kind:"";
 const won=!!(typeof battle!=="undefined"&&battle&&battle.win);
 const result=oldBattleFinish.apply(this,arguments);
 const s=state();
 if(s&&kind==="purple_worm"&&won){
  s.flags.year1PurpleWormDefeated=true;
  journal("黑魔法防御术","紫尾虫被成功制服。教授认可了你对蓄力动作的判断，东翼封锁的消息也在课后传开。");
  toast("紫尾虫课堂实战完成");
  save();
 }
 return result;
};

const oldNewDay=window.newDay;
window.newDay=function(){
 const before=day();
 const result=oldNewDay.apply(this,arguments);
 const s=state();if(!s||!isFirst())return result;
 const d=day();
 if(d===3&&!s.flags.year1EastWingSealed){
  s.flags.year1EastWingSealed=true;
  journal("东翼封锁","紫尾虫事件后，教授宣布暂时封锁东翼走廊。学生被要求远离旧画像与废弃教室；你却注意到封锁线后仍有银色墨迹在墙上移动。");
  toast("东翼暂时封锁 · 夜间仍有异常迹象");
 }
 if(d===6&&!s.flags.year1ClockBell){
  s.flags.year1ClockBell=true;
  journal("钟楼异变","夜里钟楼突然敲响十三下。最后一声落下时，指针竟然向后倒转。你决定去图书馆查阅四百年前的建筑档案。");
  toast("钟楼敲响十三下 · 指针倒转");
 }
 if(d===7&&!s.flags.year1AdvancedSpells){
  s.flags.year1AdvancedSpells=true;
  s.flags.unlockedSpells=Array.isArray(s.flags.unlockedSpells)?s.flags.unlockedSpells:[];
  ["修复如初","高阶照明","霹雳爆炸"].forEach(x=>{if(!s.flags.unlockedSpells.includes(x))s.flags.unlockedSpells.push(x)});
  s.cards=Array.isArray(s.cards)?s.cards:[];
  if(!s.cards.includes("bombarda"))s.cards.push("bombarda");
  journal("魔咒练习","你和伙伴复习了修复如初与高阶照明。菲比根据钟楼图纸改良了一张咒语卡：霹雳爆炸。它能在机械核心暴露时造成重创。");
  toast("解锁：修复如初 · 高阶照明 · 霹雳爆炸");
 }
 if(d===8&&!s.flags.year1HalloweenNotice){
  s.flags.year1HalloweenNotice=true;
  journal("万圣节","万圣节晚宴即将举行。礼堂已经挂满南瓜灯，皮皮鬼似乎正在准备一场恶作剧。");
 }
 if(d===9&&!s.flags.year1CopperBirdNotice){
  s.flags.year1CopperBirdNotice=true;
  journal("钟楼线索","你想起图书馆档案里提到过一只发条铜鸟。它的零件可能藏在钟楼塔梯间。");
 }
 if(d===11&&!s.flags.year1ChristmasDay){
  s.flags.year1ChristmasDay=true;
  journal("圣诞节","圣诞假期的雪落在城堡尖顶。你收到家人与亲近伙伴的礼物，今晚可以和朋友一起度过。");
 }
 if(d===13&&!s.flags.year1MinistryWarning){
  s.flags.year1MinistryWarning=true;
  journal("钟楼危机","钟楼再次卡壳，指针停在十三下的刻度。魔法部要求校方评估拆除钟楼的可能性，你决定在周五夜间行动。");
 }
 if(yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS:55)&&!s.flags.year1ReturnSummaryReady){
  s.flags.year1ReturnSummaryReady=true;
  journal("学年总结","期末考试已经结束，学院杯即将揭晓。你开始整理成绩、学院分与伙伴羁绊，准备乘坐列车返回家中。");
 }
 save();
 return result;
};

/* 真实初遇文本唯一真源：档案「回看·初识对话」从这里读取，避免另写一套与游戏初遇不符的原创剧情。
   shop 初遇（古灵阁/长袍店）+ train 初遇（赛琳娜/汉娜/艾琳/诺拉/格温）都覆盖。 */
window.HWEncounters={
 firstMeetText:function(id){
  const shop=SHOP_ENCOUNTERS["enc_"+id];
  if(shop)return shop.text;
  const train=TRAIN_ENCOUNTERS.find(c=>c.id===id);
  if(train)return train.text;
  return null;
 },
 hasFirstMeet:function(id){return !!window.HWEncounters.firstMeetText(id)}
};

window.HWYearOneCalendar={
 run,choose,roomStep,forceExam,forceHouseCup,finishTrainEncounter,trainEncounter,openTrainEncounter,
 progress:()=>{const s=state();return s?{day:day(),purpleWormDefeated:!!s.flags.year1PurpleWormDefeated,halloweenDone:!!s.flags.year1HalloweenDone,roomUnlocked:!!s.flags.roomOfRequirementUnlocked,examDone:!!s.flags.year1ExamDone,houseCupDone:!!s.flags.year1HouseCupCeremonyDone}:null;},
 test:()=>!!(window.todaySchedule&&window.todayClass&&window.doAction&&window.HWYearOne&&window.HWYearOne.progress&&typeof forceExam==="function"&&typeof forceHouseCup==="function")
};
document.addEventListener("DOMContentLoaded",function(){if(state())save();});
})();