/* Hogwarts Life · core-data.js */
"use strict";
"use strict";
/* 逻辑坐标固定 960×600；物理像素翻倍以保证宽屏放大后依旧清晰。
   所有绘制代码与鼠标换算都用逻辑坐标 W/H，不受物理分辨率影响。 */
const W=960,H=600,cv=document.getElementById("cv"),ctx=cv.getContext("2d");
(function(){const S=2;if(cv.width!==W*S||cv.height!==H*S){cv.width=W*S;cv.height=H*S;ctx.setTransform(S,0,0,S,0,0)}})();
/* seatX：新大礼堂底图里本院长桌的落座位置（画布 960 宽，底图按高度铺满后左右各裁约 53px）。
   分院落座与级长站位都读这里，保证「分到哪院就坐在哪张桌」。 */
const HOUSES={gryffindor:{name:"格兰芬多",color:"#7f2f28",gold:"#c9a227",animal:"狮子",seatX:240,desc:"勇气、胆识与骑士精神。"},slytherin:{name:"斯莱特林",color:"#1a4738",gold:"#b9c2b6",animal:"蛇",seatX:386,desc:"野心、精明与不屈的意志。"},ravenclaw:{name:"拉文克劳",color:"#2b3a67",gold:"#b08d57",animal:"鹰",seatX:576,desc:"智慧、求知与独到的见解。"},hufflepuff:{name:"赫奇帕奇",color:"#b8912b",gold:"#2a2418",animal:"獾",seatX:719,desc:"忠诚、耐心与公平的胸怀。"}};
const QUIZ=[
 {q:"深夜，你独自走在城堡长廊，听见一幅画像在哭泣。你会——",o:[["上前询问，想办法帮忙","gryffindor"],["先观察四周，判断是不是陷阱","slytherin"],["好奇地研究它为什么会哭","ravenclaw"],["安静陪着它，直到它平静","hufflepuff"]]},
 {q:"魔药课上，坩埚突然冒出奇怪的绿色泡泡。你的第一反应是——",o:[["伸手去搅动看看","gryffindor"],["记录现象，也许是个发现","slytherin"],["翻课本查对应的配方","ravenclaw"],["提醒邻座后退，去找教授","hufflepuff"]]},
 {q:"如果只能拥有一件魔法物品，你会选——",o:[["飞得最快的扫帚","gryffindor"],["能看到未来的镜子","slytherin"],["写满未知知识的书","ravenclaw"],["让朋友永远和睦的护身符","hufflepuff"]]},
 {q:"朋友被当众刁难，而你并不确定自己能赢。你会——",o:[["立刻站到他身边","gryffindor"],["找出对方破绽，一击制胜","slytherin"],["用机智的话让对方自讨没趣","ravenclaw"],["拉住朋友的手，一起离开","hufflepuff"]]},
 {q:"学期结束，你最希望别人这样评价你——",o:[["你很勇敢，从不退缩","gryffindor"],["你注定要做大事","slytherin"],["你的学识甚至超过教授","ravenclaw"],["和你在一起，总是安心","hufflepuff"]]}
];
const FRIENDS=[{id:"finn",name:"奥利弗·雷德",init:"奥",desc:"魁地奇追球手"},{id:"ivia",name:"艾薇·索恩",init:"艾",desc:"图书馆的常客"},{id:"luca",name:"卢卡·布雷斯",init:"卢",desc:"言辞锋利的高年级"},{id:"nina",name:"妮娜·奥格登",init:"妮",desc:"总带着草药香"}];
const NPCS=[
 {id:"finn",name:"奥利弗·雷德",scene:"hall",x:680,y:250,color:"#7f2f28",hair:"#4a2c1a",hairStyle:"short",friend:true,
  lines:["“等天气好，我带你去球场转转。扫帚这东西，得亲自骑上才知道。”","奥利弗一边擦扫帚一边说：“格兰芬多今年有戏，真的。”","“你的魔杖是什么芯？龙心弦？那可配得上球场上的风。”"],
  linesByScene:{
   hall:["奥利弗端着南瓜汁从长桌那头挤过来：“开学宴上人真多。等场地开放，我带你去看球门。”","他仰头看了看礼堂的天花板：“几百支蜡烛……球场可比这儿冷多了，不过灯一灭，星星也一样亮。”","“今晚先好好睡，明天才有劲训练。”奥利弗把餐盘往你这边推了推。"],
   quidditch:["“等天气好，我带你去球场转转。扫帚这东西，得亲自骑上才知道。”","奥利弗一边擦扫帚一边说：“格兰芬多今年有戏，真的。”","“你的魔杖是什么芯？龙心弦？那可配得上球场上的风。”"]
  },
  close:["“上次那次配合你记得吧？我早想找个这样的队友。”","奥利弗把一副手套塞给你：“拿着，训练时用。”"]},
 {id:"portrait",name:"画像骑士",scene:"hall",x:250,y:245,color:"#6b5a3a",hair:"#2a2420",hairStyle:"long",
  lines:["画像里的骑士气呼呼地敲着画框：“我的画歪了三英寸！三英寸！谁干的？”","他忽然压低声音：“我在这城堡待了两百年，见过一间只在迷路时出现的教室。”","“别学我，”骑士说，“我连胡子都长霉了。”"],
  linesByScene:{
   hall:["画框里的骑士从开学宴的喧闹里探出头，压低嗓子朝你抱怨：“这厅里太吵了，我的画框被震歪了半寸。”","骑士瞄了一眼教授席：“分院帽又在那儿打瞌睡。它每年都装睡，其实一个字都没漏听。”","“别急着四处跑，”骑士敲敲画框，“开学宴还没散，走廊里全是找路的新生。”"],
   corridor:["画像里的骑士气呼呼地敲着画框：“我的画歪了三英寸！三英寸！谁干的？”","他忽然压低声音：“我在这城堡待了两百年，见过一间只在迷路时出现的教室。”","“别学我，”骑士说，“我连胡子都长霉了。”"]
  }},
 {id:"pipsqueak",name:"皮皮鬼",scene:"hall",x:800,y:430,color:"#7a5a8a",hair:"#3a2a3a",hairStyle:"curly",
  lines:["一个脑袋从吊灯后面探出来，尖叫着把你的帽子抢走扔进花瓶。你决定不追究。","皮皮鬼咯咯笑着把墨水倒进你的书包。至少他没碰你的课本。","“嘘——”他指了指走廊尽头，“教授来了。你可没看见我。”"]},
 {id:"ivia",name:"艾薇·索恩",scene:"library",x:300,y:300,color:"#2b3a67",hair:"#2a1e16",hairStyle:"long",friend:true,
  lines:["艾薇从书里抬起头：“《魔法药剂与药水》第三章，你看了吗？考试会考。”","“我在这本书的夹页里发现过一张旧地图，”她压低声音，“标着一间不存在的教室。”","她把书签递给你：“用这个吧。书读多了，人也会像书页一样安静。”"],
  close:["“你来了。”艾薇把旁边的位置挪出来，“我留了这个位置，不知道为什么。”"]},
 {id:"luca",name:"卢卡·布雷斯",scene:"courtyard",x:700,y:400,color:"#1a4738",hair:"#1a1410",hairStyle:"short",friend:true,
  lines:["卢卡懒洋洋地靠在柱子上：“新生总以为城堡很大。其实它只是喜欢藏东西。”","“别相信会自己换方向的楼梯，”他说，“除非你赶时间——那它反而特别听话。”","他挑了挑眉：“听说你在找一间教室？有趣。大多数人只听说，不去找。”"],
  close:["“你比我想的有意思，”卢卡说，“还有，别把那本旧日记弄丢了。”"]},
 {id:"nina",name:"妮娜·奥格登",scene:"common",x:660,y:360,color:"#b8912b",hair:"#6b3f22",hairStyle:"curly",friend:true,
  lines:["妮娜的口袋里总装着草药：“这个压碎了泡茶，能让人睡个好觉。别问我从哪摘的。”","“禁林边缘有片月光草，”她小声说，“只在满月时发光。不过教授不让去。”","她笑着递给你一小束干花：“给你的。就当认识新朋友的纪念。”"],
  close:["“我就知道你会来这边，”妮娜说，“这座城堡里，愿意停下来闻一闻花的人不多。”"]},
 {id:"trolley",name:"巧克力蛙女巫",scene:"train",x:660,y:350,color:"#5d4056",hair:"#8a8a8a",hairStyle:"curly",
  lines:[`一辆堆满彩色盒子的小推车“咣当咣当”碾过门坎，推车的矮胖女巫系着一条沾满糖霜的围裙，手脚麻利地扶住快滑下来的甘草魔棒罐子，朝车厢里热情地扯开嗓门：<br><br>「巧克力蛙！滋滋蜜蜂糖！还有刚出炉的热腾腾南瓜馅饼——前面那几个小先生别老摇盒子偷听里头动不动，摇散了腿我可不退钱啊！」<br><br>她转过头正看见你站在过道里，立刻笑眯眯地把一只五角形蓝金大盒子往前一递，压低声音神秘兮兮地眨了眨眼：<br><br>「新来的小姑娘？不来一盒巧克力蛙吗？里面可都是货真价实的巫师画片，卡面上的人不仅会冲你打招呼，高兴了还会自己溜出框去串门呢。才两个金加隆一盒——说不定你拆开一看，里头画的老巫师正巧在哪个画像走廊里见过你太爷爷呢！」`,`「巧克力蛙还剩最后几只，小姑娘。再犹豫可就被前头那节车厢抢光啦。」`]},
 {id:"student",name:"同车的新生",scene:"train",x:320,y:330,color:"#4a4a5c",hair:"#3a2a1a",hairStyle:"short",
  lines:[`他对面座位上摆着一只生锈的黄铜笼子，里面蹲着一只胖得像团灰毛球的猫头鹰。这男孩从刚才起已经把同一张列车票折了又展开不下十次，听见脚步声立刻像抓到救命稻草似的抬起头：<br><br>「哎、哎，你是不是听说过那个传言？我二表哥上个月写信唬我说，分院仪式其实要让新生跟一头关在礼堂地下的巨怪摔跤……真的假的啊？！我连家门前的小花园地精都捉不住！」<br><br>没等你摇头，他又急匆匆地往窗外看了一眼，压低声音凑近半寸，眼睛亮晶晶的却又透着一股掩饰不住的发虚：<br><br>「不过说真的……我妈倒说礼堂天花板施了魔法，能直接看见外面的星星和暴雨，听起来简直酷毙了！……对了，你紧张吗？说出来不怕你笑话，从对角巷出来到现在，我连魔杖盒子上的绳子都没敢解开，生怕拿出来万一不小心把车厢天花板炸个窟窿……」`,`「我还是有点紧张……不过听说礼堂的天花板真的能看见星星，对吧？」`]}
];
const SUBJECTS={charms:{name:"魔咒学",icon:"✦",gain:{knowledge:4,mana:6}},potions:{name:"魔药学",icon:"⚗",gain:{knowledge:5,charm:2}},defense:{name:"黑魔法防御术",icon:"⚔",gain:{courage:5,mana:3}},transfiguration:{name:"变形术",icon:"✧",gain:{knowledge:5,mana:4}},herbology:{name:"草药学",icon:"❀",gain:{knowledge:3,energy:2}},history:{name:"魔法史",icon:"◈",gain:{knowledge:5}}};
const PERIODS=[
 {n:"清晨",t:"06:00",i:"☾"},{n:"上午",t:"09:00",i:"☀"},{n:"下午",t:"14:00",i:"◐"},{n:"傍晚",t:"18:00",i:"◕"},{n:"夜晚",t:"21:00",i:"★"}
];
/* 一天的活动菜单（女神异闻录式：每个时段能做的事不同） */
const SCHEDULE=[
 [ /* 清晨 */
  {id:"breakfast",n:"大礼堂早餐",i:"☕",place:"hall",d:"和同学一起吃早餐，恢复体力",fx:[["体力","+18"]]},
  {id:"morningwalk",n:"庭院晨间散步",i:"❀",place:"courtyard",d:"在喷泉边呼吸新鲜空气",fx:[["魅力","+3"]]},
  {id:"earlystudy",n:"图书馆早读",i:"◈",place:"library",d:"趁人少背一会儿咒语",fx:[["学识","+4"],["魔力","+2"]]}
 ],
 [ /* 上午 —— 上课 */
  {id:"class_charms",n:"魔咒学",i:"✦",place:"classroom",d:"弗立维教授的课",fx:[["魔力","+6"],["学识","+4"]]},
  {id:"class_potions",n:"魔药学",i:"⚗",place:"classroom",d:"斯内普教授的课，别出错",fx:[["学识","+5"],["魔力","+2"]]},
  {id:"class_defense",n:"黑魔法防御术",i:"⚔",place:"classroom",d:"练习防御咒",fx:[["勇气","+5"],["魔力","+3"]]},
  {id:"class_trans",n:"变形术",i:"✧",place:"classroom",d:"麦格教授的课",fx:[["学识","+5"],["魔力","+4"]]}
 ],
 [ /* 下午 */
  {id:"study",n:"图书馆自习",i:"◈",place:"library",d:"安静地钻研课本与旧书",fx:[["学识","+7"],["魔力","+3"]]},
  {id:"train",n:"魁地奇训练",i:"⚡",place:"quidditch",d:"和奥利弗一起飞几圈",fx:[]},
  {id:"explore",n:"探索城堡",i:"➤",place:"staircase",d:"穿过会移动的楼梯与画像",fx:[["勇气","+3"]]},
  {id:"forest",n:"禁林边缘",i:"☾",place:"forest",d:"冒险走进幽暗的林子",fx:[["勇气","+5"],["魔力","+3"]]}
 ],
 [ /* 傍晚 */
  {id:"dinner",n:"大礼堂晚餐",i:"☕",place:"hall",d:"四张长桌摆满银盘",fx:[["体力","+16"]]},
  {id:"social",n:"找朋友聊天",i:"❀",place:"common",d:"在休息室和伙伴们说笑",fx:[["魅力","+3"]]},
  {id:"courtyard",n:"庭院小坐",i:"✿",place:"courtyard",d:"夕阳下的彩色玻璃窗",fx:[["魅力","+2"],["魔力","+1"]]}
 ],
 [ /* 夜晚 */
  {id:"nightstudy",n:"深夜自习",i:"◈",place:"library",d:"图书馆快关门了",fx:[["学识","+5"],["体力","-5"]]},
  {id:"fireside",n:"壁炉边休息",i:"✦",place:"common",d:"陷进扶手椅，听木柴噼啪",fx:[["体力","+12"],["魔力","+8"]]},
  {id:"sleep",n:"回宿舍睡觉",i:"☾",place:"dorm",d:"结束今天，迎接新的一天",fx:[]}
 ]
];
/* ===== 每周固定课表：周一~周五，上午/下午各一节必修 ===== */
const TIMETABLE=[
 {1:"charms",2:"herbology"},         /* 星期一 */
 {1:"transfiguration",2:"history"},  /* 星期二 */
 {1:"potions",2:"defense"},          /* 星期三 */
 {1:"charms",2:"herbology"},         /* 星期四 */
 {1:"defense",2:"transfiguration"}   /* 星期五 */
];
const CLASS_ACTION={charms:"class_charms",potions:"class_potions",defense:"class_defense",transfiguration:"class_trans",herbology:"class_herb",history:"class_hist"};
const CLASS_MASTER={charms:"弗立维",potions:"斯内普",defense:"黑魔法防御术",transfiguration:"麦格",herbology:"斯普劳特",history:"宾斯"};
const SKIP_OPTIONS=[
 {id:"skip_study",n:"图书馆自习",i:"◈",place:"library",d:"缺席必修课，独自看书",fx:[["学识","+7"],["魔力","+3"]],skip:true},
 {id:"skip_walk",n:"庭院散心",i:"❀",place:"courtyard",d:"缺席必修课，在喷泉边发呆",fx:[["魅力","+3"],["体力","+4"]],skip:true},
 {id:"skip_train",n:"魁地奇训练",i:"⚡",place:"quidditch",d:"缺席必修课，去球场飞几圈",fx:[["勇气","+6"],["体力","-12"]],skip:true}
];
function subjectFx(k){const s=SUBJECTS[k],m={energy:"体力",mana:"魔力",knowledge:"学识",charm:"魅力",courage:"勇气"};return Object.keys(s.gain).map(x=>[m[x],(s.gain[x]>0?"+":"")+s.gain[x]])}
function todaySchedule(){
  const w=weekIndex();
  if(w>=5)return WEEKEND_SCHEDULE;
  const base=SCHEDULE.map(a=>a.slice());
  [1,2].forEach(p=>{
    const key=TIMETABLE[w][p],s=SUBJECTS[key];
    const req={id:CLASS_ACTION[key],n:s.name+" · 必修",i:s.icon,place:"classroom",required:true,subject:key,
      d:"课表安排 · "+CLASS_MASTER[key]+"教授的课",fx:[]};
    base[p]=[req].concat(SKIP_OPTIONS.map(o=>Object.assign({},o)));
  });
  return base;
}
function todayClass(p){const w=weekIndex();return w>=5?null:(TIMETABLE[w][p]||null)}
/* ===== 周末自由日：没有必修课，能去霍格莫德与决斗俱乐部 ===== */
const WEEKEND_SCHEDULE=[
 [
  {id:"we_liein",n:"睡个懒觉",i:"☾",place:"dorm",d:"难得不用赶早课",fx:[["体力","+22"],["魔力","+6"]]},
  {id:"we_owl",n:"猫头鹰邮差",i:"✉",place:"entrance",d:"在门厅等家里的信",fx:[["魅力","+2"],["加隆","+3"]]},
  {id:"we_market",n:"庭院晨市",i:"❀",place:"courtyard",d:"高年级在摆摊交换卡片",fx:[["魅力","+3"]]}
 ],
 [
  {id:"we_hogsmeade",n:"去霍格莫德村",i:"➤",place:"hogsmeade",d:"周末才开放的村庄 · 逛商店与三把扫帚",fx:[["魅力","+4"],["加隆","-4"]]},
  {id:"we_duel",n:"决斗俱乐部",i:"⚔",place:"duelroom",d:"和高年级来一场咒语对决 · 真正的战斗",fx:[],battle:true},
  {id:"we_quidditch",n:"魁地奇学院杯",i:"⚡",place:"quidditch",d:"代表学院上场 · 追球、守门并追捕金色飞贼",fx:[]},
  {id:"we_study",n:"图书馆自习",i:"◈",place:"library",d:"补上这周的笔记",fx:[["学识","+7"],["魔力","+3"]]}
 ],
 [
  {id:"we_butterbeer",n:"三把扫帚",i:"☕",place:"hogsmeade",d:"一杯黄油啤酒，听邻桌聊城堡的传闻",fx:[["体力","+12"],["魅力","+3"],["加隆","-2"]]},
  {id:"we_duel2",n:"决斗俱乐部 · 再战",i:"⚔",place:"duelroom",d:"再打一场，练练新咒语",fx:[],battle:true},
  {id:"we_forest",n:"禁林深处",i:"☾",place:"forest",d:"周末才有胆量往里走",fx:[["勇气","+6"],["魔力","+4"]]},
  {id:"we_friends",n:"和朋友过周末",i:"❀",place:"common",d:"窝在扶手椅里聊一整个下午",fx:[["魅力","+5"]]}
 ],
 [
  {id:"we_dinner",n:"大礼堂晚餐",i:"☕",place:"hall",d:"周末的餐桌格外热闹",fx:[["体力","+16"]]},
  {id:"we_sunset",n:"黑湖边看日落",i:"✿",place:"courtyard",d:"湖面被染成金色",fx:[["魅力","+2"],["魔力","+2"]]},
  {id:"we_letter",n:"写信回家",i:"✉",place:"dorm",d:"把这一周写进信里",fx:[["魅力","+2"]]}
 ],
 [
  {id:"nightstudy",n:"深夜自习",i:"◈",place:"library",d:"图书馆快关门了",fx:[["学识","+5"],["体力","-5"]]},
  {id:"fireside",n:"壁炉边休息",i:"✦",place:"common",d:"陷进扶手椅，听木柴噼啪",fx:[["体力","+12"],["魔力","+8"]]},
  {id:"sleep",n:"回宿舍睡觉",i:"☾",place:"dorm",d:"结束今天，迎接新的一天",fx:[]}
 ]
];
/* 真实霍格沃茨场景连通图 —— 房间之间必须经由枢纽 */
const ROUTES={
 diagon:["platform"],platform:["diagon","train"],train:["entrance"],
 entrance:["hall","staircase","staircase_upper","courtyard","train"],
 hall:["entrance"],
 staircase:["entrance","staircase_upper","corridor","duelroom"],
 staircase_upper:["staircase","library","classroom","corridor","astronomy","clocktower"],
 corridor:["staircase","staircase_upper","common"],
 common:["corridor","dorm"],
 dorm:["common"],
 library:["staircase_upper"],
 classroom:["staircase_upper"],
 astronomy:["staircase_upper"],
 clocktower:["staircase_upper"],
 duelroom:["staircase"],
 courtyard:["entrance","quidditch","forest","hogsmeade"],
 quidditch:["courtyard"],forest:["courtyard"],hogsmeade:["courtyard"]
};
function route(from,to){if(from===to)return[from];const q=[[from]],seen={};seen[from]=1;while(q.length){const p=q.shift(),last=p[p.length-1];for(const nx of(ROUTES[last]||[])){if(seen[nx])continue;const np=p.concat(nx);if(nx===to)return np;seen[nx]=1;q.push(np)}}return null}
const WEEK=["星期一","星期二","星期三","星期四","星期五","星期六","星期日"];
/* 魔杖数据与匹配已统一由 character-system.js 负责。 */
const PETS=[{id:"owl",name:"雪枭",price:12,desc:"会在黄昏为你送信"},{id:"cat",name:"姜黄猫",price:10,desc:"喜欢蜷在窗台晒太阳"},{id:"toad",name:"蟾蜍",price:6,desc:"安静，但偶尔会逃走"}];

let S=null,quizStep=0,quizScore={},modalCb=null,keys={},target=null,pending=null,modalOpen=false,modalLocked=false,toastTimer=0,interactCd=0,journeyStep=0,journeyTyping=null,cut=null,cutTimer=null,cutTyping=false;

function $(id){return document.getElementById(id)}
function show(id){document.querySelectorAll(".screen").forEach(s=>s.classList.remove("on"));$(id).classList.add("on");window.scrollTo(0,0)}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function chance(p){return Math.random()<p}
function fmt(n){return Math.round(n)}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=clamp((n>>16)+amt,0,255),g=clamp(((n>>8)&255)+amt,0,255),b=clamp((n&255)+amt,0,255);return "#"+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)}

/* 咒语要上魔咒课才学会：必须已分院且已在课上解锁，才把五个基础咒式记入咒语书 */
const BASIC_SPELLS=["expelliarmus","protego","stupefy","lumos","accio"];
function grantBasicSpells(d){
 if(!d||!d.house)return 0;
 /* 尚未上过魔咒学课：不授予任何咒语 */
 if(!(d.flags&&d.flags.year1BasicSpellsUnlocked))return 0;
 if(!Array.isArray(d.cards))d.cards=[];
 let n=0;BASIC_SPELLS.forEach(id=>{if(d.cards.indexOf(id)<0){d.cards.push(id);n++}});
 return n;
}
function freshState(name){return{name:name,gender:"女",appearance:{hair:"short",hairColor:"#3a2a1c",skin:"#e9c8a0"},house:"",day:1,period:0,scene:"diagon",px:150,py:310,chapter:0,
  stats:{energy:85,mana:70,knowledge:8,charm:8,courage:8,points:30},gold:0,
  /* 开局不预设好感：先真的认识、再一起做事，关系才慢慢涨。 */
  wand:"",robe:false,books:false,pet:"",relations:{finn:0,ivia:0,luca:0,nina:0},
  journal:[],todayLog:[],story:0,flags:{},subjects:{},items:[],done:[],nextGoal:"",
  once:{},socialDay:0,socialCount:0,attendance:{},warnings:0,clues:[],storyChapter:0,storyDone:[],cards:[],deck:[],potionBook:{},duels:0,year:1}}
function periodName(){return PERIODS[S.period].n}

/* ===== 存档：版本号 + 字段体检 + 导入导出 =====
   旧存档（直接存状态对象）会被识别为 v0 并自动补齐，不需要玩家手动迁移。 */
const SAVE_KEY="hw_save",SAVE_VERSION=2;
function hasSave(){try{return!!localStorage.getItem(SAVE_KEY)}catch(e){return false}}
let lastSaveError=0;
function fillDefaults(obj,def){
  for(const k in def){
    const dv=def[k],ov=obj[k];
    const bad=ov===undefined||ov===null||
      (Array.isArray(dv)&&!Array.isArray(ov))||
      (!Array.isArray(dv)&&dv&&typeof dv==="object"&&(typeof ov!=="object"||Array.isArray(ov)));
    if(bad)obj[k]=Array.isArray(dv)?dv.slice():JSON.parse(JSON.stringify(dv));
    else if(dv&&typeof dv==="object"&&!Array.isArray(dv))fillDefaults(ov,dv);
  }
  return obj;
}
function normalizeSave(raw){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
  let version=0,data=raw;
  if(typeof raw._saveVersion==="number"&&raw.data&&typeof raw.data==="object"&&!Array.isArray(raw.data)){
    version=raw._saveVersion;data=raw.data;
  }
  if(!data||typeof data!=="object"||Array.isArray(data))return null;
  const base=freshState(typeof data.name==="string"&&data.name?data.name:"新生");
  data=fillDefaults(data,base);
  if(typeof data.name!=="string"||!data.name)data.name=base.name;
  for(const k in base.stats){if(typeof data.stats[k]!=="number"||!isFinite(data.stats[k]))data.stats[k]=base.stats[k]}
  data.day=Math.max(1,Math.floor(Number(data.day)||1));
  data.period=clamp(Math.floor(Number(data.period)||0),0,PERIODS.length-1);
  data.year=Math.max(1,Math.floor(Number(data.year)||1));
  data.gender="女";
  data._saveVersion=SAVE_VERSION;
  if(version<SAVE_VERSION)window.__hwSaveUpgraded=true;
  /* 旧版本把列车事件的汉娜好感写进了 hannah_abbott，统一并入正式角色 hannah */
  if(data.relations&&typeof data.relations.hannah_abbott==="number"){
    data.relations.hannah=clamp((Number(data.relations.hannah)||0)+data.relations.hannah_abbott,0,100);
    delete data.relations.hannah_abbott;
  }
  /* 咒语要上魔咒课才会：仅当老存档已上过魔咒课（或已持有咒语）才补齐，避免读档后凭空学会 */
  if((data.flags&&data.flags.year1BasicSpellsUnlocked)||(Array.isArray(data.cards)&&data.cards.length))grantBasicSpells(data);
  return data;
}
function saveGame(manual){
  try{
    localStorage.setItem(SAVE_KEY,JSON.stringify({_saveVersion:SAVE_VERSION,_savedAt:new Date().toISOString(),data:S}));
    window.__hwSaveError=false;
    if(manual)toast("进度已记入日记");
    return true;
  }catch(e){
    window.__hwSaveError=true;
    const now=Date.now();
    if(now-lastSaveError>30000){lastSaveError=now;try{toast("存档失败：浏览器存储不可用或已满，请到首页导出存档备份")}catch(_){HWSoft.warn("core-data",_)}}
    return false;
  }
}
function loadGame(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);if(!raw)return null;
    return normalizeSave(JSON.parse(raw));
  }catch(e){window.__hwSaveError=true;return null}
}
window.exportSave=function(){
  try{
    const raw=localStorage.getItem(SAVE_KEY);
    if(!raw){toast("还没有存档可以导出");return}
    const blob=new Blob([raw],{type:"application/json"});
    const url=URL.createObjectURL(blob),a=document.createElement("a");
    a.href=url;a.download="hogwarts-life-"+new Date().toISOString().slice(0,10)+".json";
    document.body.appendChild(a);a.click();a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),1000);toast("存档已导出");
  }catch(e){toast("导出失败，请换一个浏览器试试")}
};
window.importSave=function(file){
  if(!file)return;
  const reader=new FileReader();
  reader.onload=function(){
    try{
      const data=normalizeSave(JSON.parse(String(reader.result)));
      if(!data)throw new Error("bad save");
      localStorage.setItem(SAVE_KEY,JSON.stringify({_saveVersion:SAVE_VERSION,_savedAt:new Date().toISOString(),data:data}));
      toast("存档已导入，正在重新载入");setTimeout(()=>location.reload(),600);
    }catch(e){toast("这个文件不是有效的游戏存档")}
  };
  reader.onerror=function(){toast("读取文件失败")};
  reader.readAsText(file);
};
/* 每日一次：同一天同一个互动只结算一次收益 */
function dailyOnce(key){if(!S.once)S.once={};const k=S.day+"-"+key;if(S.once[k])return false;S.once[k]=1;return true}
/* 每天最多三次「深聊」能带来属性成长，防止跑遍全城堡刷一圈 */
function socialGain(){if(S.socialDay!==S.day){S.socialDay=S.day;S.socialCount=0}if(S.socialCount>=3)return false;S.socialCount++;return true}
/* 当前时段是否已经做过事 */
function periodDone(){return !!(S.done&&S.done.indexOf(S.day+"-"+S.period)>=0)}
function weekIndex(){return(S.day-1)%7}
function isWeekend(){return weekIndex()>=5}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("on");clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove("on"),2200)}
function dateText(){const m=9+Math.floor((S.day-1)/30),d=((S.day-1)%30)+1;return m+"月"+d+"日 · "+WEEK[(S.day-1)%7]}
function addJournal(tag,text){if(!Array.isArray(S.journal))S.journal=[];S.journal.push({tag:tag,text:text,date:dateText(),year:S.year||1,day:S.day||1});if(S.todayLog.length<6)S.todayLog.push(text)}
/* 检定属性（体魄/魔力亲和/智识/魅力/勇气）由核心五维换算而来，事件另有少量独立加成。
   此前只在建档时换算一次，之后五维成长不会带动检定属性，角色档案「检定对照」里
   「检定时看到的属性，其实是核心五维换算出来的另一套名字」这句说明就落空了；
   事件奖励写「交际 +1」时也只会加在玩家看不见的检定属性上。
   统一改为：traits = 换算基准(五维) + 事件加成，任何读 traits 的检定前都应先 syncTraits()。 */
const TRAIT_KEYS=["physique","magic","intellect","charm","courage"];
const TRAIT_SOURCE={magic:1,knowledge:1,insight:1,charm:1,courage:1};
function traitBase(){
  const st=(S&&S.stats)||{};
  return{physique:6+(st.courage||0),magic:6+(st.magic||0),intellect:6+Math.round(((st.knowledge||0)+(st.insight||0))/2),charm:6+(st.charm||0),courage:6+(st.courage||0)};
}
function ensureTraitBonus(){
  if(!S)return;
  if(S.traitBonus&&typeof S.traitBonus==="object")return;
  /* 旧存档迁移：把已有的 traits 与换算基准的差额记成事件加成，避免同步后属性回退 */
  const base=traitBase(),t=S.traits||{},b={};
  TRAIT_KEYS.forEach(function(k){
    const old=Number(t[k]);
    b[k]=Number.isFinite(old)?Math.max(-6,Math.min(6,old-base[k])):0;
  });
  S.traitBonus=b;
}
function syncTraits(){
  if(!S||!S.stats)return;
  ensureTraitBonus();
  const base=traitBase(),b=S.traitBonus||{};
  if(!S.traits||typeof S.traits!=="object")S.traits={};
  TRAIT_KEYS.forEach(function(k){
    S.traits[k]=Math.max(3,Math.min(18,Math.round(base[k]+(Number(b[k])||0))));
  });
}
function mod(k,v){
  /* 魔力上限受支线永久加成影响（古代星象护符 +15），其余属性上限固定 */
  const manaHi=100+((window.HWQuestPerks&&typeof window.HWQuestPerks.manaCap==="function")?window.HWQuestPerks.manaCap():0);
  const lo=k==="points"?-30:0,hi=k==="points"?999:(k==="mana"?manaHi:100);
  /* 必须在改动五维之前完成旧存档迁移：否则首次同步会把这次成长误判成「事件加成」而倒扣 */
  if(TRAIT_SOURCE[k])ensureTraitBonus();
  /* 暑假防刷：第二学年剧情尚未实装，假期期间冻结五维/名气的正向成长，
     只保留体力与魔力恢复。上限取进入假期时的快照，绝无可能刷满。 */
  if(S&&S.flags&&S.flags.holiday&&v>0&&["magic","knowledge","insight","charm","courage","fame"].indexOf(k)>=0){
    const caps=(S.flags.holidayStatCaps||{});
    if(typeof caps[k]==="number"){S.stats[k]=Math.min(S.stats[k],caps[k]);if(TRAIT_SOURCE[k])syncTraits();return 0}
  }
  S.stats[k]=clamp(S.stats[k]+v,lo,hi);
  if(TRAIT_SOURCE[k])syncTraits();
  return v
}
function fxHtml(fx){return fx&&fx.length?"<div style='margin-top:12px'>"+fx.map(f=>"<span class='fx "+(String(f[1]).startsWith("-")?"neg":"")+"'>"+f[0]+" "+f[1]+"</span>").join("")+"</div>":""}

function startLetter(){if(window.HWMusic)window.HWMusic.playScene("title");show("s-letter");if(S&&S.name)$("whoName").textContent=S.name}
