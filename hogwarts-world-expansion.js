/* Hogwarts Life · 城堡探索与学期节奏扩展
 * 目标：让每一天有想做的事、每个地点去了会发生事、学年有起伏。
 * 本文件在原全部模块之后加载，纯增量；不覆盖任何既有剧情判定。
 */
(function(){
"use strict";
if(window.__hwWorldExpansionLoaded)return;
window.__hwWorldExpansionLoaded=true;

const EXP_CAL=window.HWCalendar||{YEAR_DAYS:55,TERM_A_DAYS:24,WINTER_DAYS:7};
const EXP_TERM_A=EXP_CAL.TERM_A_DAYS,EXP_WINTER=EXP_CAL.WINTER_DAYS,EXP_YEAR=EXP_CAL.YEAR_DAYS;

/* ================= 地点：固定互动 / 当日动静 / 隐藏发现 ================= */
const EXP_PLACES=[
 {id:"hall",name:"大礼堂",icon:"✦",x:352,y:96,scene:"hall",visits:2,
  fix:{text:"长桌上总有多出来的馅饼。你和邻座的同学分掉了一块，听他讲学院杯的旧事。",fx:[["体力","+5"],["交际","+1"]]},
  events:[{t:"天花板忽然下起一场只落在四张长桌之间的小雨，几个学生笑着躲进廊下。",fx:[["魔力","+2"]]},{t:"画像们开始互相抱怨游客太多，声音一直传到高桌。",fx:[["胆识","+1"]]}],
  hidden:{name:"第七张长桌",text:"你数了数长桌——明明只有四张，角落里却多出一张空桌，桌上摆着一只没人认领的银杯。",fx:[["洞察","+3"],["加隆","+5"]],clue:"exp_hall"}},
 {id:"library",name:"图书馆",icon:"◈",x:238,y:150,scene:"library",visits:2,
  fix:{text:"你在书架间找到一本没有书名的薄册，读了两页，字句像水一样在纸上挪动。",fx:[["学识","+3"],["魔力","+2"]]},
  events:[{t:"一本旧书自己翻到了夹着干花的那一页，像是专门等你来看。",fx:[["洞察","+1"]]},{t:"平斯夫人压低声音提醒你：别碰最里排那道墙缝。",fx:[["学识","+1"]]}],
  hidden:{name:"会动的书页",text:"你守着一本书看了整整一刻钟，终于看见有一行字自己改了内容——它写的是一个失踪学徒的名字。",fx:[["洞察","+3"],["学识","+2"]],clue:"exp_library",relation:{id:"ivia",min:12}}},
 {id:"courtyard",name:"庭院",icon:"❀",x:452,y:178,scene:"courtyard",visits:1,
  fix:{text:"喷泉的水面上浮着几枚许愿币。你把自己的那枚放进石阶缝里，风把水珠吹到袖口。",fx:[["交际","+2"],["体力","+3"]]},
  events:[{t:"黑湖方向飞来一只湿透的猫头鹰，落在喷泉边抖了抖羽毛。",fx:[["魔力","+1"]]},{t:"两个一年级正为卡片交换吵得面红耳赤，你路过时他们立刻装作在讨论天气。",fx:[["交际","+1"]]}],
  hidden:{name:"湖边的旧石阶",text:"喷泉后面的灌木被踩出一条小路，尽头是通往黑湖的旧石阶，石缝里嵌着一枚学院徽章。",fx:[["胆识","+2"],["加隆","+4"]],clue:"exp_courtyard"}},
 {id:"staircase",name:"主楼梯 · 下层",icon:"↟",x:352,y:196,scene:"staircase",visits:3,
  fix:{text:"你跟着楼梯转了半圈，它忽然换了方向，把你送到一层没见过的走廊。",fx:[["胆识","+2"]]},
  events:[{t:"楼梯在你脚下轻轻一颤，扶手上的黄铜箭头掉头指回原处。",fx:[["洞察","+2"]]},{t:"一名高年级从楼梯顶端冲下来，提醒你别在第三级台阶上停留。",fx:[["体力","-2"],["洞察","+1"]]}],
  hidden:{name:"多出来的台阶",text:"你反复数了三遍：通向八楼的楼梯总在某些时候多出一级。踏上那一级时，四周的画像全都转过了头。",fx:[["洞察","+3"],["胆识","+2"]],clue:"exp_staircase"}},
 {id:"staircase_upper",name:"主楼梯 · 上层",icon:"↟",x:352,y:210,scene:"staircase_upper",visits:2,
  fix:{text:"更高的平台尽头是图书馆与教室。你扶着栏杆站了一会儿，看楼梯自己转过去。",fx:[["洞察","+2"],["胆识","+1"]]},
  events:[{t:"一幅画像从框里探出头，问你是不是走错了楼层。",fx:[["交际","+1"]]},{t:"两段楼梯同时转向，你只好贴着栏杆等它们停稳。",fx:[["体力","-2"],["洞察","+1"]]}],
  hidden:{name:"栏杆上的旧刻痕",text:"栏杆背面刻着几道浅浅的旧痕，像是有人反复用魔杖尖数过台阶。",fx:[["洞察","+3"],["学识","+1"]],clue:"exp_staircase_upper"}},
 {id:"corridor",name:"画像走廊",icon:"◇",x:520,y:142,scene:"corridor",visits:2,
  fix:{text:"画像骑士又拦住你，坚持要你评评他那顶帽子是不是歪了。你认真看了看，确实歪了。",fx:[["交际","+2"]]},
  events:[{t:"走廊尽头有个黑袍影子一闪而过，等你走近，只剩一幅画像空着画框。",fx:[["洞察","+2"],["胆识","+1"]]},{t:"一位女士画像抱怨她的画框被挪了三英寸，你顺手帮她扶正。",fx:[["交际","+2"]]}],
  hidden:{name:"空画框里的名字",text:"那幅空画框背面刻着一行小字：L.A. 曾在此处等候。字迹与图书馆旧日记里的完全一样。",fx:[["洞察","+4"],["学识","+2"]],clue:"exp_corridor",clueNeed:"diary"}},
 {id:"common",name:"公共休息室",icon:"♨",x:288,y:238,scene:"common",visits:2,
  fix:{text:"壁炉里的木柴噼啪作响，有人把一张写着谜题的纸条压在茶杯底下。",fx:[["体力","+6"],["魔力","+4"]]},
  events:[{t:"妮娜把一小束干花塞进你的书里，说这样复习时不会睡着。",fx:[["交际","+2"]]},{t:"高年级们围在壁炉边争论魁地奇比分，你听了一半就加入了争论。",fx:[["胆识","+1"],["交际","+1"]]}],
  hidden:{name:"旧信",text:"沙发垫下压着一封没寄出的旧信，收信人一栏被反复涂改，最后只剩下「给你」。",fx:[["交际","+3"]],clue:"exp_common",relation:{id:"nina",min:12}}},
 {id:"dorm",name:"宿舍",icon:"☾",x:238,y:282,scene:"dorm",visits:1,
  fix:{text:"你把箱子重新整理了一遍，在课本夹层里找到入学那天塞进去的名单。",fx:[["体力","+5"]]},
  events:[{t:"室友睡前小声说起自己最怕的一门课，你听完反而没那么紧张了。",fx:[["交际","+2"]]},{t:"窗外有猫头鹰停在窗台上，羽毛被月光染成银色。",fx:[["魔力","+2"]]}],
  hidden:{name:"床下的木盒",text:"你的床底下有一只积灰的木盒，里面是一枚旧徽章和一张写着「别相信会换方向的楼梯」的便条。",fx:[["洞察","+3"],["胆识","+2"]],clue:"exp_dorm"}},
 {id:"classroom",name:"教室",icon:"✧",x:410,y:256,scene:"classroom",visits:2,
  fix:{text:"你提前到教室，把昨天没记全的咒语笔记补齐，粉笔灰落了一袖子。",fx:[["学识","+3"],["魔力","+2"]]},
  events:[{t:"黑板上留着一行不属于任何课程的公式，下课后就自己擦掉了。",fx:[["洞察","+2"]]},{t:"前排同学的坩埚模型突然冒烟，教授笑着把它敲回原形。",fx:[["胆识","+1"]]}],
  hidden:{name:"讲台抽屉",text:"讲台最下层抽屉里有一本点名册，某个名字被人用墨水涂掉，但纸背还能看出笔画。",fx:[["洞察","+3"],["学识","+2"]],clue:"exp_classroom"}},
 {id:"greenhouse",name:"温室",icon:"❀",x:150,y:214,scene:"greenhouse",visits:2,
  fix:{text:"你替斯普劳特教授给盆栽浇水，一株跳跳球茎趁你不注意蹦到架子上。",fx:[["学识","+2"],["体力","+3"]]},
  events:[{t:"一株植物在你经过时轻轻哼了半句歌，然后装作什么都没发生。",fx:[["魔力","+2"]]},{t:"温室角落的玻璃上凝出一行水痕，像谁在里面写了个字母。",fx:[["洞察","+2"]]}],
  hidden:{name:"会唱歌的植物",text:"你蹲下来听了很久，终于辨出那株植物反复哼的是同一个名字：莱奥。",fx:[["洞察","+4"],["学识","+2"]],clue:"exp_greenhouse"}},
 {id:"forest",name:"禁林边缘",icon:"☾",x:120,y:300,scene:"forest",visits:1,
  fix:{text:"你在树根旁采到一撮月光草，叶片在掌心里微微发亮。",fx:[["魔力","+3"],["体力","-3"]]},
  events:[{t:"林子深处传来低低的呜咽，你站住听了片刻，声音就停了。",fx:[["胆识","+2"],["体力","-3"]]},{t:"一只银色的狐狸从树后探出头，看了你一眼便消失在灌木里。",fx:[["魔力","+2"]]}],
  hidden:{name:"苔藓下的石阶",text:"你拨开树根旁的苔藓，露出一段向下延伸的旧石阶——它确实通向城堡里面。",fx:[["胆识","+3"],["洞察","+2"]],clue:"exp_forest",clueNeed:"clue1"}},
 {id:"quidditch",name:"魁地奇球场",icon:"⚡",x:592,y:248,scene:"quidditch",visits:1,
  fix:{text:"你绕着球场走了一圈，看台上的风把金色旗帜吹得猎猎作响。",fx:[["体力","+4"],["胆识","+2"]]},
  events:[{t:"一把没人认领的扫帚突然竖起来，像在等你伸手。",fx:[["胆识","+2"]]},{t:"奥利弗在远处冲你喊：想飞就过来，别光站着看。",fx:[["体力","-2"],["胆识","+1"]]}],
  hidden:{name:"看台下的羽毛",text:"看台最底层的缝隙里卡着一根金色羽毛，摸上去还有微弱的心跳般的震动。",fx:[["胆识","+3"],["加隆","+4"]],clue:"exp_quidditch",relation:{id:"finn",min:12}}},
 {id:"duelroom",name:"决斗俱乐部",icon:"⚔",x:520,y:300,scene:"duelroom",visits:2,
  fix:{text:"你对着镜子练了一串缴械咒，手腕酸得抬不起来，但动作终于连贯了。",fx:[["魔力","+3"],["胆识","+2"]]},
  events:[{t:"一位高年级提出切磋，条件是输的人请对方喝黄油啤酒。",fx:[["胆识","+2"],["魔力","+1"]]},{t:"墙上的奖章柜少了一枚，管理员正拿着扫帚四处找。",fx:[["洞察","+2"]]}],
  hidden:{name:"缺角的奖章",text:"你在长凳底下捡到一枚缺角的旧奖章，背面刻着「为第七间教室而战」。",fx:[["胆识","+3"],["洞察","+2"]],clue:"exp_duelroom"}},
 {id:"hogsmeade",name:"霍格莫德村",icon:"☕",x:600,y:356,scene:"hogsmeade",visits:1,
  fix:{text:"你在村口的雪泥里踩了一圈，蜂蜜公爵的香味从街角一直飘过来。",fx:[["交际","+2"],["体力","+3"]]},
  events:[{t:"三把扫帚里有人压低声音谈论城堡里那间消失的教室。",fx:[["洞察","+2"],["交际","+1"]]},{t:"佐科笑话店门口的假咒语把你的帽子掀了起来。",fx:[["交际","+2"]]}],
  hidden:{name:"蜂蜜公爵的后门",text:"糖果店后门有条窄巷，墙上用糖浆写着一枚箭头，指向城堡的方向。",fx:[["洞察","+3"],["加隆","+5"]],clue:"exp_hogsmeade"}},
 {id:"clocktower",name:"钟楼",icon:"◷",x:352,y:338,scene:"clocktower",visits:2,
  fix:{text:"你在钟楼里数了十二下沉重的钟声，齿轮在头顶缓缓转动。",fx:[["洞察","+2"],["魔力","+2"]]},
  events:[{t:"钟摆停在十三的位置，整整一秒没有落下，然后一切照旧。",fx:[["胆识","+2"],["洞察","+1"]]},{t:"齿轮间卡着一张纸条，上面只有一个日期。",fx:[["洞察","+2"]]}],
  hidden:{name:"钟面背后的名字",text:"你绕到钟面背后，看见内侧刻满了名字，最后一个被新刻上去的正是莱奥·阿什福德。",fx:[["洞察","+4"],["胆识","+2"]],clue:"exp_clocktower",clueNeed:"diary"}},
 {id:"portrait_studio",name:"东翼画室",icon:"✎",x:462,y:322,scene:"portrait_studio",visits:1,
  fix:{text:"画室里的颜料味还没散，你帮着把倒下的画架扶回原位。",fx:[["魔力","+2"],["体力","+2"]]},
  events:[{t:"一幅未完成的自画像在你转身时换了个表情。",fx:[["洞察","+2"]]},{t:"窗台上有半截银墨笔迹，像有人刚刚离开。",fx:[["洞察","+2"],["胆识","+1"]]}],
  hidden:{name:"银墨签名",text:"画布角落的签名被刮掉了一层，对着光看，底下仍是那两个字母：L.A.。",fx:[["洞察","+4"],["学识","+2"]],clue:"exp_studio",clueNeed:"diary"}}
];

/* ================= 传闻线索链：一条线索带出下一条 ================= */
const EXP_RUMORS=[
 {id:"exp_r1",name:"会换方向的楼梯",place:"staircase",need:[],text:"你听两个高年级说，主楼梯在某些夜里会带你去不该去的地方。",fx:[["洞察","+2"],["加隆","+4"]],clue:"exp_rumor_stair"},
 {id:"exp_r2",name:"画像骑士的三英寸",place:"corridor",need:["exp_r1"],text:"画像骑士抱怨自己的画歪了三英寸。你仔细看，那面墙后面似乎真的有空隙。",fx:[["洞察","+2"],["加隆","+5"]],clue:"exp_rumor_frame"},
 {id:"exp_r3",name:"温室里的歌声",place:"greenhouse",need:["exp_r2"],text:"妮娜说温室里有株植物会唱一个名字。你循着调子蹲下去，听清了那两个字。",fx:[["洞察","+2"],["学识","+2"]],clue:"exp_rumor_song"},
 {id:"exp_r4",name:"第十三响",place:"clocktower",need:["exp_r3"],text:"钟楼偶尔会敲第十三下。你守在齿轮旁，终于看见指针停在了那个刻度上。",fx:[["胆识","+2"],["洞察","+2"]],clue:"exp_rumor_bell"},
 {id:"exp_r5",name:"第七间教室",place:"library",need:["exp_r4"],text:"把楼梯、画框、歌声和钟声拼在一起，答案指向图书馆最里排那道墙缝。旧日记里说的第七间教室，原来一直都在。",fx:[["洞察","+4"],["学识","+3"],["加隆","+8"]],clue:"exp_rumor_seventh"}
];

/* ================= 每日目标：三选一，一天只能领一次 ================= */
const EXP_GOALS=[
 {id:"g_lib",kind:"visit",place:"library",text:"去图书馆翻一本会动的书"},
 {id:"g_court",kind:"visit",place:"courtyard",text:"在庭院喷泉边坐一会儿"},
 {id:"g_forest",kind:"visit",place:"forest",text:"到禁林边缘找月光草"},
 {id:"g_clock",kind:"visit",place:"clocktower",text:"去钟楼听第十三响"},
 {id:"g_green",kind:"visit",place:"greenhouse",text:"去温室看看会唱歌的植物"},
 {id:"g_finn",kind:"talk",who:"finn",text:"找奥利弗聊聊魁地奇"},
 {id:"g_ivia",kind:"talk",who:"ivia",text:"和艾薇一起看书"},
 {id:"g_luca",kind:"talk",who:"luca",text:"听卢卡讲城堡的秘密"},
 {id:"g_nina",kind:"talk",who:"nina",text:"向妮娜讨一束干花"},
 {id:"g_class",kind:"class",text:"认真上一节课"},
 {id:"g_rumor",kind:"rumor",text:"追查一条城堡传闻"},
 {id:"g_discover",kind:"discover",text:"发现一处别人不知道的角落"}
];

/* ================= NPC 行程：想找人得跑一趟 ================= */
const EXP_NPC_TIME={
 finn:["hall","classroom","quidditch","quidditch","dorm"],
 ivia:["library","library","library","library","dorm"],
 luca:["courtyard","classroom","courtyard","corridor","dorm"],
 nina:["greenhouse","greenhouse","courtyard","common","dorm"],
 portrait:["hall","hall","corridor","corridor","corridor"],
 pipsqueak:["staircase","corridor","hall","staircase","dorm"],
 /* 支线引用的人物也必须有真实落点，否则找人会显示「现在找不到这个人」 */
 hannah:["common","kitchen","common","common","dorm"],
 evelyn:["quidditch","classroom","courtyard","quidditch","dorm"],
 violet:["common","classroom","common","courtyard","dorm"],
 phoebe:["greenhouse","classroom","library","greenhouse","dorm"],
 selena:["library","library","astronomy","library","dorm"],
 erin:["duelroom","classroom","duelroom","courtyard","dorm"],
 nora:["greenhouse","greenhouse","courtyard","greenhouse","dorm"]
};
const EXP_NPC_NAME={finn:"奥利弗·雷德",ivia:"艾薇·索恩",luca:"卢卡·布雷斯",nina:"妮娜·奥格登",portrait:"画像骑士",pipsqueak:"皮皮鬼",
 hannah:"汉娜·米勒",evelyn:"伊芙琳·雷德",violet:"维奥莱特·卡文迪许",phoebe:"菲比·克洛弗",selena:"赛琳娜·弗利",erin:"艾琳·韦斯特",nora:"诺拉·芬奇"};

/* ================= 寒假日程：有节庆但不上课 ================= */
const EXP_WINTER_SCHEDULE=[
 [{id:"winter_liein",n:"雪天的懒觉",i:"☾",place:"dorm",d:"被窝外冷得结霜，多赖了十分钟",fx:[["体力","+20"],["魔力","+6"]]},
  {id:"winter_cocoa",n:"热可可",i:"☕",place:"common",d:"壁炉边刚煮好的热可可",fx:[["体力","+8"],["交际","+2"]]},
  {id:"winter_snow",n:"庭院雪地",i:"❄",place:"courtyard",d:"踩第一串脚印",fx:[["体力","+5"],["胆识","+1"]]}],
 [{id:"winter_skate",n:"黑湖冰面",i:"⛸",place:"courtyard",d:"和在黑湖上滑冰的同学比赛",fx:[["胆识","+3"],["体力","-6"]]},
  {id:"winter_read",n:"图书馆避寒",i:"◈",place:"library",d:"窗外下雪，最适合读旧书",fx:[["学识","+4"],["魔力","+2"]]},
  {id:"winter_letter",n:"写家书",i:"✉",place:"dorm",d:"把这一学期的故事写回家",fx:[["交际","+3"]]}],
 [{id:"winter_snowball",n:"打雪仗",i:"❄",place:"courtyard",d:"皮皮鬼总能找到最准的雪球",fx:[["胆识","+3"],["体力","-8"]]},
  {id:"winter_green",n:"温室帮忙",i:"❀",place:"greenhouse",d:"雪天里温室反而最暖",fx:[["学识","+2"],["体力","+3"]]},
  {id:"winter_diary",n:"整理日记",i:"✎",place:"common",d:"把这学期的事重新读一遍",fx:[["洞察","+3"]]}],
 [{id:"winter_feast",n:"圣诞晚宴",i:"✦",place:"hall",d:"礼堂里摆满松枝与蜡烛",fx:[["体力","+14"],["交际","+3"]]},
  {id:"winter_fire",n:"围炉夜话",i:"♨",place:"common",d:"大家轮流出谜题猜到深夜",fx:[["洞察","+2"],["交际","+2"]]},
  {id:"winter_hogsmeade",n:"雪中的霍格莫德",i:"☕",place:"hogsmeade",d:"街道结了冰，蜂蜜公爵的灯还亮着",fx:[["交际","+3"],["加隆","-2"]]}],
 [{id:"nightstudy",n:"深夜自习",i:"◈",place:"library",d:"图书馆快关门了",fx:[["学识","+5"],["体力","-5"]]},
  {id:"fireside",n:"壁炉边休息",i:"✦",place:"common",d:"陷进扶手椅，听木柴噼啪",fx:[["体力","+12"],["魔力","+8"]]},
  {id:"sleep",n:"回宿舍睡觉",i:"☾",place:"dorm",d:"结束今天，迎接新的一天",fx:[]}]
];

/* ================= 状态与工具 ================= */
function EXP_state(){
  if(!S)return null;
  if(!S.exploration||typeof S.exploration!=="object")S.exploration={};
  const e=S.exploration;
  if(!e.visited||typeof e.visited!=="object")e.visited={};
  if(!Array.isArray(e.discovered))e.discovered=[];
  if(!e.rumors||typeof e.rumors!=="object")e.rumors={};
  if(!e.rumors.solved||typeof e.rumors.solved!=="object")e.rumors.solved={};
  if(e.goal&&e.goal.day===S.day&&Array.isArray(e.goal.choices))return e;
  e.goal={day:S.day,choices:EXP_makeGoals(),picked:-1,done:false};
  return e;
}
function EXP_hash(){return((Number(S.day)||1)*13+(Number(S.year)||1)*7+(S.name||"").length)%EXP_GOALS.length}
function EXP_makeGoals(){
  const out=[],seen={},start=EXP_hash();
  let guard=0;
  while(out.length<3&&guard++<EXP_GOALS.length*2){
    const g=EXP_GOALS[(start+out.length*5+guard)%EXP_GOALS.length];
    if(seen[g.id])continue;seen[g.id]=1;out.push(g);
  }
  return out;
}
function EXP_term(){
  if(!S)return "秋季学期";
  if(S.flags&&S.flags.holiday)return "暑假";
  const d=typeof yearDay==="function"?yearDay():((S.day-1)%EXP_YEAR)+1;
  if(d<=EXP_TERM_A)return "秋季学期";
  if(d<=EXP_TERM_A+EXP_WINTER)return "寒假";
  return "春季学期";
}
function EXP_weather(){
  if(!S)return "晴";
  if(EXP_term()==="寒假")return ["雪","阴雪","晴雪"][((Number(S.day)||1)+3)%3];
  return ["晴","小雨","薄雾","多云","星夜"][((Number(S.day)||1)*3+(Number(S.year)||1))%5];
}
function EXP_place(id){return EXP_PLACES.find(p=>p.id===id)||null}
function EXP_activeRumor(){
  const e=EXP_state();if(!e)return null;
  return EXP_RUMORS.find(r=>!e.rumors.solved[r.id]&&r.need.every(n=>!!e.rumors.solved[n]))||null;
}
function EXP_hiddenReady(p){
  const e=EXP_state();if(!e||!p.hidden)return false;
  if((e.visited[p.id]||0)<(p.visits||1))return false;
  if(p.hidden.clueNeed&&(!Array.isArray(S.clues)||S.clues.indexOf(p.hidden.clueNeed)<0))return false;
  if(p.hidden.relation){const v=Number(S.relations&&S.relations[p.hidden.relation.id]||0);if(v<(p.hidden.relation.min||0))return false}
  return true;
}
function EXP_markVisited(id){
  const e=EXP_state();if(!e||!EXP_place(id))return;
  e.visited[id]=(Number(e.visited[id])||0)+1;
}
/* 真正走到就算到过：原来的 visited 只在「点地图按钮」时写，
   玩家靠场景出口一步步走过去永远点不亮，地图才会玩了几天还全是问号。
   这里只在第一次抵达时记 1，不叠加次数，避免走两趟就提前解锁隐藏发现。 */
function EXP_noteVisit(id){
  const e=EXP_state();if(!e||!EXP_place(id))return false;
  if(e.visited[id])return false;
  e.visited[id]=1;return true;
}
function EXP_goalCheck(ev){
  /* 委托系统共享同一批事件：移动 / 交谈 / 上课 / 传闻 / 发现 */
  try{if(window.HWQuests&&typeof window.HWQuests.onEvent==="function")window.HWQuests.onEvent(ev)}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}
  const e=EXP_state();if(!e||e.goal.picked<0||e.goal.done)return false;
  const g=e.goal.choices[e.goal.picked];if(!g)return false;
  let ok=false;
  if(g.kind==="visit"&&ev.type==="travel"&&ev.place===g.place)ok=true;
  if(g.kind==="talk"&&ev.type==="talk"&&ev.who===g.who)ok=true;
  if(g.kind==="class"&&ev.type==="class")ok=true;
  if(g.kind==="rumor"&&ev.type==="rumor")ok=true;
  if(g.kind==="discover"&&ev.type==="discover")ok=true;
  if(!ok)return false;
  e.goal.done=true;
  if(typeof dailyOnce==="function"&&dailyOnce("exp-goal")){
    S.gold=(Number(S.gold)||0)+3;
    if(typeof mod==="function")mod("energy",4);
    if(typeof addJournal==="function")addJournal("今日目标","完成了："+g.text);
    if(typeof toast==="function")toast("今日目标完成 · +3 加隆");
  }
  EXP_renderStatus();
  return true;
}
function EXP_exploreAction(){
  return {id:"exp_explore",n:"探索城堡",i:"➤",place:S.scene||"hall",d:"打开地图 · 前往地点 / 找人 / 调查传闻",fx:[],explore:true};
}
function EXP_cue(key){
  try{if(window.HWMusic&&typeof window.HWMusic.playCue==="function")window.HWMusic.playCue(key)}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}
}

/* ================= 顶部状态条 ================= */
function EXP_renderStatus(){
  const el=document.getElementById("expStatusBar");if(!el)return;
  if(!S){el.innerHTML="";return}
  const e=EXP_state(),t=EXP_term(),w=EXP_weather();
  const d=typeof yearDay==="function"?yearDay():((S.day-1)%EXP_YEAR)+1;
  const dayLabel=t==="暑假"?("暑假 · 第 "+(Number(S.flags.holidayDays)||0)+" 天"):(t+" · 第 "+d+"/"+EXP_YEAR+" 天");
  let h="<div class='exp-status'><span class='exp-chip'>"+dayLabel+"</span><span class='exp-chip'>天气 · "+w+"</span>";
  h+="<span class='exp-chip'>白天行动点 "+(S.period<=3?(4-S.period)+"/4":"已用完")+"</span>";
  if(t==="暑假"){
    h+="<div class='exp-goal'>暑假 · 第二学年主线尚未更新，核心能力暂停成长；可以自由走动、找人和翻看传闻。</div>";
  }else if(Number(S.chapter||0)<5){
    h+="<div class='exp-goal'>入学准备中 · 先置办魔杖、长袍与课本，再前往九又四分之三站台。</div>";
  }else{
    const g=e.goal.choices[e.goal.picked];
    if(!g){
      h+="<div class='exp-goals'><b>今天想做什么？</b> "+e.goal.choices.map((x,i)=>"<button onclick='HWWorldExpansion.pickGoal("+i+")'>"+x.text+"</button>").join("")+"</div>";
    }else{
      h+="<div class='exp-goal'>"+(e.goal.done?"✓ 今日目标已完成":"▸ 今日目标 · "+g.text)+"</div>";
    }
  }
  const r=Number(S.chapter||0)<5?null:EXP_activeRumor();
  if(r)h+="<div class='exp-rumor'>传闻 · "+r.name+"（在"+(SCENES[r.place]?SCENES[r.place].name:r.place)+"调查）</div>";
  h+="</div>";
  try{if(window.HWQuests&&typeof window.HWQuests.statusChips==="function")h+=window.HWQuests.statusChips()}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}
  el.innerHTML=h;
}
function EXP_pickGoal(i){
  const e=EXP_state();if(!e||e.goal.done||e.goal.picked>=0)return;
  const g=e.goal.choices[i];if(!g)return;
  e.goal.picked=i;
  showModal("今天的目标","<p class='lead'>"+g.text+"</p><p class='small'>完成它会得到一点小奖励。目标每天只能选一次，也不会因为反复点击而重复领取。</p>");
  EXP_renderStatus();saveGame();
}

/* ================= 地图 ================= */
/* 地图地点入口：优先使用 assets/ui 里自带的地点按钮素材 */
const EXP_MAP_ART={
  hall:"地图中大礼堂.png",
  common:"",
  classroom:"地图中魔药课教师.png",
  potions:"地图中魔药课教师.png",
  divination:"地图中占卜课教室按钮.png",
  headmaster:"地图中校长办公室.png"
};
function EXP_art(id){
  if(id==="common"){
    const m={gryffindor:"格兰芬多休息室入口.png",ravenclaw:"拉文克劳休息室入口.png",slytherin:"斯莱特林休息室入口.png",hufflepuff:"赫奇帕奇休息室入口.png"};
    return m[(S&&S.house)||"gryffindor"]||m.gryffindor;
  }
  return EXP_MAP_ART[id]||"";
}
function EXP_artUrl(id){const f=EXP_art(id);return f?"assets/ui/"+encodeURIComponent(f):""}
function EXP_mapSvg(){
  const e=EXP_state();
  /* 小径：连接各地点 */
  let links="";
  const lines=[[238,150,352,96],[352,96,452,178],[352,96,288,238],[352,196,238,150],[352,196,410,256],[352,196,520,142],[288,238,238,282],[410,256,462,322],[520,142,520,300],[520,300,600,356],[462,322,352,338],[120,300,150,214],[150,214,238,150],[600,356,520,300],
    [410,256,430,122],[352,96,300,52],[410,256,620,186]];
  lines.forEach(l=>{links+="<line x1='"+l[0]+"' y1='"+l[1]+"' x2='"+l[2]+"' y2='"+l[3]+"' stroke='#8a7447' stroke-width='2.5' stroke-dasharray='1 6' stroke-linecap='round' opacity='.75'/>"});
  /* 夜空星点 */
  let stars="";
  for(let i=0;i<34;i++){
    const sx=Math.abs(Math.sin(i*12.9898)*43758.5453)%1*720,sy=Math.abs(Math.sin(i*78.233)*12345.678)%1*225;
    stars+="<circle cx='"+sx.toFixed(0)+"' cy='"+sy.toFixed(0)+"' r='"+(i%4?0.7:1.2)+"' fill='#fff' opacity='"+(0.18+(i%5)*0.12).toFixed(2)+"'/>";
  }
  /* 底图：仓库自带的羊皮纸城堡插画，节点浮在插画之上 */
  const artUrl="assets/ui/"+encodeURIComponent("大地图.jpg");
  const bg=
   "<defs>"+
   "<linearGradient id='exSky' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#141d33'/><stop offset='1' stop-color='#0a1020'/></linearGradient>"+
   "<linearGradient id='exLake' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#2c5a7a'/><stop offset='1' stop-color='#152f47'/></linearGradient>"+
   "<linearGradient id='exStone' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#5b5748'/><stop offset='1' stop-color='#37352c'/></linearGradient>"+
   "<pattern id='exArt' width='720' height='400' patternUnits='userSpaceOnUse'><image href='"+artUrl+"' width='720' height='400' preserveAspectRatio='xMidYMid slice'/></pattern>"+
   "</defs>"+
   "<rect width='720' height='400' fill='url(#exArt)'/>"+
   "<rect width='720' height='400' fill='#0a1020' opacity='.34'/>"+
   stars+
   "<rect width='720' height='400' fill='none' stroke='#b8892b' stroke-width='2'/>";
  /* 地点节点：坐标与点击逻辑保持不变 */
  const r=EXP_activeRumor();
  const nodes=EXP_PLACES.map(p=>{
    const known=!!e.visited[p.id],here=S&&S.scene===p.id,rumor=r&&r.place===p.id;
    const fill=here?"#c9a227":(rumor?"#a0523c":known?"#7f2f28":"#4b4a46");
    /* 地图要能用：就算没去过，也写出地点名，前面加 ? 提示尚未探明；
       悬停提示写清「已到过 / 未探明 · 点击前往」，不再是一串看不懂的问号。 */
    const label=(known||here?p.name:"?"+p.name);
    const tip=p.name+" · "+(known||here?"已到过":"尚未探明，点击前往");
    const art=EXP_artUrl(p.id);
    const rings=(here?"<circle cx='"+p.x+"' cy='"+p.y+"' r='22' fill='none' stroke='#c9a227' stroke-width='1.5' opacity='.85'/>":"")+
      (rumor?"<circle cx='"+p.x+"' cy='"+p.y+"' r='21' fill='none' stroke='#a0523c' stroke-width='1.5'/>":"");
    if(art){
      const w=p.id==="common"?66:72,h=p.id==="common"?42:50;
      return "<g data-p='"+p.id+"' onclick='HWWorldExpansion.travel(this.getAttribute(\"data-p\"))' style='cursor:pointer'>"+
        "<title>"+tip+"</title>"+rings+
        "<image href='"+art+"' x='"+(p.x-w/2)+"' y='"+(p.y-h/2)+"' width='"+w+"' height='"+h+"' preserveAspectRatio='xMidYMid meet' "+
        "opacity='"+(known||here?1:.55)+"' style='filter:drop-shadow(0 2px 4px rgba(0,0,0,.55))"+(known||here?"":";filter:grayscale(.8) drop-shadow(0 2px 4px rgba(0,0,0,.5))")+"'/>"+
        "<text x='"+p.x+"' y='"+(p.y+34)+"' text-anchor='middle' font-size='10' fill='#f0dfb8'>"+label+"</text></g>";
    }
    return "<g data-p='"+p.id+"' onclick='HWWorldExpansion.travel(this.getAttribute(\"data-p\"))' style='cursor:pointer'>"+
      "<title>"+tip+"</title>"+rings+
      "<circle cx='"+p.x+"' cy='"+p.y+"' r='"+(here?16:12)+"' fill='"+fill+"' stroke='#e8d9b1' stroke-width='1.5'/>"+
      "<text x='"+p.x+"' y='"+(p.y+4)+"' text-anchor='middle' font-size='12' fill='#fff4d8'>"+(known||here?p.icon:"?")+"</text>"+
      "<text x='"+p.x+"' y='"+(p.y+30)+"' text-anchor='middle' font-size='11' fill='#f0dfb8'>"+label+"</text></g>";
  }).join("");
  const here=S&&SCENES[S.scene]?SCENES[S.scene].name:"城堡";
  return "<svg viewBox='0 0 720 400' style='width:100%;height:auto;background:#111827;border:1px solid #b8892b;border-radius:6px'>"+
   bg+links+nodes+
   "<text x='360' y='390' text-anchor='middle' font-size='11' fill='#bda97f'>"+EXP_term()+" · "+EXP_weather()+" · 你现在在「"+here+"」</text></svg>";
}
function EXP_openMap(){
  if(!S){showModal("城堡地图","<p>先开始学年，地图才会点亮。</p>");return}
  /* 老存档补记：开局所在的大礼堂没走过 changeScene，不该一直是问号 */
  if(S.scene)EXP_noteVisit(S.scene);
  const e=EXP_state();
  let h="<div class='map-banner'><img src='assets/ui/"+encodeURIComponent("map_title_08ec46e.png")+"' alt='城堡地图'><img src='assets/ui/"+encodeURIComponent("map_tips_28b0f59.png")+"' alt='点击探索魔法世界'></div>";
  h+="<p class='small'>点地图上的地点，或用下方图标前往；路远的要先走到下一站。移动会花掉一个时段。</p>";
  h+=EXP_mapSvg();
  /* 入口按区域分组，去过的显示图标+短名；未探索的收进折叠区，不再堆满整屏 */
  const GROUPS=[
    {t:"城堡核心",ids:["hall","staircase","corridor","common","dorm"]},
    {t:"教学与图书",ids:["library","classroom","potions","divination","greenhouse"]},
    {t:"户外与村庄",ids:["courtyard","quidditch","hogsmeade","clocktower","portrait_studio"]},
    {t:"深处与隐秘",ids:["duelroom","headmaster","forest"]}
  ];
  const chip=p=>{
    if(!p)return"";
    const known=!!e.visited[p.id],art=EXP_artUrl(p.id);
    const mark=art?"<img class='mi-art' src='"+art+"' alt=''>":"<span class='mi'>"+(known?p.icon:"?")+"</span>";
    return "<button class='map-entry mini"+(known?"":" unknown")+"' onclick='HWWorldExpansion.travel(\""+p.id+"\")' title='"+p.name+(known?" · 已到过":" · 尚未探明，点击前往")+"'>"+
      mark+"<span class='mn'>"+(known?p.name:"?"+p.name)+"</span></button>";
  };
  const unknown=[];
  h+="<div class='map-legend'>";
  GROUPS.forEach(g=>{
    const ids=g.ids.filter(id=>!!e.visited[id]&&EXP_place(id));
    g.ids.forEach(id=>{if(!e.visited[id]&&EXP_place(id))unknown.push(id)});
    if(!ids.length)return;
    h+="<div class='map-legend-group'><div class='map-legend-title'>"+g.t+"</div><div class='map-legend-row'>"+
      ids.map(id=>chip(EXP_place(id))).join("")+"</div></div>";
  });
  h+="</div>";
  if(unknown.length){
    h+="<details class='map-unknown'><summary>◇ 未探索的地点（"+unknown.length+"）· 走过就会点亮</summary><div class='map-legend-row'>"+
      unknown.map(id=>chip(EXP_place(id))).join("")+"</div></details>";
  }
  const rooms=[["gryffindor","格兰芬多","map_room1_d47caa0.png"],["ravenclaw","拉文克劳","map_room2_2f8afdf.png"],["hufflepuff","赫奇帕奇","map_room3_6b9b5e3.png"],["slytherin","斯莱特林","map_room4_b4fc393.png"]];
  const mine=(S&&S.house)||"";
  h+="<div class='common-rooms'><div class='common-title'>四大学院休息室 · 只有本学院能进入</div><div class='common-grid'>"+
    rooms.map(r=>{
      const own=mine===r[0];
      const fn=own?'HWWorldExpansion.travel("common")':'HWWorldExpansion.otherRoom("'+r[0]+'")';
      const tip=own?"进入我的公共休息室":r[1]+"休息室不对外开放 · 看看谁能在这里遇到";
      return "<button onclick='"+fn+"' title='"+tip+"'"+(own?"":" style='opacity:.62'")+"><img src='assets/ui/"+encodeURIComponent(r[2])+"' alt='"+r[1]+"'></button>";
    }).join("")+
    "</div><div class='small' style='opacity:.7;margin-top:6px'>异院角色不会出现在你的休息室里，他们会在庭院等全院共用的地方。</div></div>";
  h+="<div style='margin-top:10px'><button class='choice' onclick='HWWorldExpansion.openNpcBook()'>♡ 找人 · 看谁现在在哪儿</button><button class='choice' onclick='HWWorldExpansion.openRumorBook()'>◈ 传闻与调查手记</button></div>";
  showModal("霍格沃茨 · 探索地图",h);
}
function EXP_travel(id){
  if(!S)return;
  const p=EXP_place(id);if(!p)return;
  const rp=(typeof route==="function")?route(S.scene||"hall",p.id):[p.id];
  if(!rp||!rp.length){showModal("走不过去","<p class='lead'>现在没法走到那里。等剧情开放后再来吧。</p>");return}
  if(rp.length>3){
    const next=rp[1],name=SCENES[next]?SCENES[next].name:next;
    showModal("前往"+p.name,"<p class='lead'>从「"+((SCENES[S.scene]||{}).name||S.scene)+"」出发，要经过："+rp.slice(1).map(x=>SCENES[x]?SCENES[x].name:x).join(" → ")+"</p><p class='small'>一次只能走一站，也会花掉一个时段。</p><button class='choice' onclick='HWWorldExpansion.travel(\""+next+"\")'>先去「"+name+"」</button>");
    return;
  }
  closeModal();
  if(p.id!==S.scene)changeScene(p.id,true);
  if(typeof spendTime==="function")spendTime();
  EXP_markVisited(p.id);
  EXP_goalCheck({type:"travel",place:p.id});
  EXP_cue("collection");
  EXP_showPlace(p.id);
}
function EXP_showPlace(id){
  const p=EXP_place(id);if(!p)return;
  const e=EXP_state(),r=EXP_activeRumor();
  let h="<p class='lead'>你来到"+p.name+"。"+(e.visited[id]===1?"这里对你来说还是个陌生地方。":"这条路你已经走过几回了。")+"</p>";
  h+="<button class='choice' onclick='HWWorldExpansion.placeFixed(\""+id+"\")'>✦ 在这里做点事</button>";
  h+="<button class='choice' onclick='HWWorldExpansion.placeEvent(\""+id+"\")'>◈ 留意今天的动静</button>";
  h+="<button class='choice' onclick='HWWorldExpansion.placeHidden(\""+id+"\")'>➤ 仔细看看四周"+(EXP_hiddenReady(p)?"（似乎有新发现）":"")+"</button>";
  if(r&&r.place===id)h+="<button class='choice' onclick='HWWorldExpansion.investigate()'>✧ 调查传闻 · "+r.name+"</button>";
  h+="<div style='margin-top:10px'><button class='choice' onclick='HWWorldExpansion.openMap()'>← 返回地图</button></div>";
  showModal(p.name,h);
}
function EXP_gain(fx,text,title){
  if(fx&&fx.length&&typeof applyFx==="function")applyFx(fx);
  if(typeof addJournal==="function")addJournal("探索",text||title||"探索");
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal(title||"探索",(fxHtml&&fxHtml(fx))?"<p class='lead'>"+(text||"")+"</p>"+fxHtml(fx):"<p class='lead'>"+(text||"")+"</p>");
}
function EXP_placeFixed(id){
  const p=EXP_place(id);if(!p)return;
  if(typeof dailyOnce==="function"&&!dailyOnce("exp-fix-"+id)){
    showModal(p.name,"<p class='lead'>这里今天已经来过了。同样的地方，明天再来会有新的动静。</p>");return;
  }
  EXP_goalCheck({type:"visit",place:id});
  EXP_gain(p.fix.fx,p.fix.text,p.name+" · "+p.icon+" "+p.fix.text.slice(0,12));
}
function EXP_placeEvent(id){
  const p=EXP_place(id);if(!p)return;
  if(typeof dailyOnce==="function"&&!dailyOnce("exp-event-"+id)){
    showModal(p.name,"<p class='lead'>今天这里没什么新鲜事。明天再来看看。</p>");return;
  }
  const idx=((Number(S.day)||1)*3+p.id.length+(Number(S.year)||1))%p.events.length;
  const ev=p.events[idx];
  EXP_gain(ev.fx,ev.text,p.name+" · 今日动静");
}
function EXP_placeHidden(id){
  const p=EXP_place(id);if(!p)return;const e=EXP_state();
  if(e.discovered.indexOf(id)>=0){showModal(p.name,"<p class='lead'>这个秘密你已经记进日记了。</p>");return}
  if(!EXP_hiddenReady(p)){
    let why="再来看看，或者换个时间、带上合适的人。";
    if(p.hidden.clueNeed)why="也许得先找到相关线索，再回到这里。";
    else if(p.hidden.relation)why="和这里的人再熟一点，他才会让你看见。";
    else if((e.visited[id]||0)<(p.visits||1))why="这里还太陌生，多来几趟再说。";
    showModal(p.name,"<p class='lead'>"+p.hidden.name+"?</p><p class='small'>"+why+"</p>");return;
  }
  e.discovered.push(id);
  if(p.hidden.clue&&typeof CLUES!=="undefined")CLUES[p.hidden.clue]={n:p.hidden.name,how:"在"+p.name+"仔细查看时发现的秘密"};
  if(p.hidden.clue&&typeof addClue==="function")addClue(p.hidden.clue);
  EXP_goalCheck({type:"discover"});
  EXP_cue("achievement");
  EXP_gain(p.hidden.fx,p.hidden.text,"发现 · "+p.hidden.name);
}

/* ================= 传闻 ================= */
function EXP_investigate(){
  const r=EXP_activeRumor();if(!r)return;
  const e=EXP_state();
  if(S.scene!==r.place){showModal("传闻 · "+r.name,"<p class='lead'>要到「"+(SCENES[r.place]?SCENES[r.place].name:r.place)+"」才能调查这条传闻。</p>");return}
  if(e.rumors.solved[r.id]){showModal("传闻","<p class='lead'>这条传闻已经查清了。</p>");return}
  e.rumors.solved[r.id]=true;
  if(typeof CLUES!=="undefined")CLUES[r.clue]={n:r.name,how:"循着传闻在"+(SCENES[r.place]?SCENES[r.place].name:r.place)+"调查所得"};
  if(typeof addClue==="function")addClue(r.clue);
  if(r.id==="exp_r5"&&typeof addJournal==="function")addJournal("长线调查","楼梯、画框、温室的歌声与钟声都指向同一个答案：第七间教室一直藏在这座城堡里。第一学年的调查暂时告一段落，更多线索会在后续剧情中展开。");
  EXP_goalCheck({type:"rumor"});
  EXP_cue("achievement");
  EXP_gain(r.fx,r.text,"调查 · "+r.name);
}
function EXP_openRumorBook(){
  const e=EXP_state();
  let h="<p class='lead'>城堡里的传闻一条扣着一条。查清上一条，才会听到下一条。</p>";
  EXP_RUMORS.forEach((r,i)=>{
    const done=!!e.rumors.solved[r.id],active=EXP_activeRumor()&&EXP_activeRumor().id===r.id;
    h+="<div class='choice' style='"+(done?"opacity:.6":"")+"'><b>"+(i+1)+". "+r.name+"</b><br><span class='small'>"+(done?"已查清":active?"正在调查 · 前往"+(SCENES[r.place]?SCENES[r.place].name:r.place):"尚未听到")+"</span></div>";
  });
  const n=Object.keys(e.rumors.solved).filter(k=>e.rumors.solved[k]).length;
  h+="<p class='small' style='margin-top:8px'>进度 "+n+"/"+EXP_RUMORS.length+" · 全部查清后会拼出一条完整的长线线索。</p>";
  showModal("传闻与调查手记",h);
}

/* ================= NPC 行程 ================= */
function EXP_whereIs(id){
  const row=EXP_NPC_TIME[id];if(!row)return null;
  let place=row[Math.min(4,Math.max(0,Number(S&&S.period)||0))]||null;
  try{
    if(place&&window.HWWeatherEvents&&typeof window.HWWeatherEvents.indoorAdjust==="function"){
      place=window.HWWeatherEvents.indoorAdjust(place)||place;
    }
    /* 找人面板与实际出场共用学院规则：异院角色从不写进「我的公共休息室/宿舍」 */
    if(window.HWIdentity&&typeof window.HWIdentity.filterHousePlace==="function"){
      place=window.HWIdentity.filterHousePlace(id,place);
    }
  }catch(e){HWSoft.warn("hogwarts-world-expansion",e)}
  return place;
}
function EXP_openNpcBook(){
  let h="<p class='lead'>人不会一直待在同一个地方。想找谁，就照着现在的时间去对应的地点；找到后才能交谈。</p>";
  Object.keys(EXP_NPC_TIME).forEach(id=>{
    const place=EXP_whereIs(id),pn=place&&SCENES[place]?SCENES[place].name:place;
    h+="<button class='choice' onclick='HWWorldExpansion.findPerson(\""+id+"\")'>"+EXP_NPC_NAME[id]+" · 现在在"+(pn||"城堡里")+"</button>";
  });
  showModal("城堡里的人",h);
}
function EXP_findPerson(id){
  /* 代入感修复：找人只提供「导航」，绝不一键瞬移、不自动对话、不自动加属性。
     玩家必须沿着路线一站一站走到对方所在地点，再走近按 E 亲自交谈。 */
  const place=EXP_whereIs(id);if(!place){showModal("找人","<p>现在找不到这个人。</p>");return}
  const pn=SCENES[place]?SCENES[place].name:place;
  if(S.scene===place){
    /* 人就在眼前：只提示走近交谈，不自动触发对话与收益 */
    showModal("去找"+EXP_NPC_NAME[id],"<p class='lead'>"+EXP_NPC_NAME[id]+"此刻就在「"+pn+"」。<br>走到 TA 身边、靠近标记按 <b>E</b> 就能交谈。</p><p class='small' style='margin-top:8px;opacity:.7'>找人不会自动替你说话，也不会凭空增加属性。</p>");return;
  }
  const rp=(typeof route==="function")?route(S.scene||"hall",place):[place];
  if(!rp||rp.length<2){showModal("找人","<p class='lead'>暂时找不到通往「"+pn+"」的路。换个时间或从地图慢慢走过去吧。</p>");return}
  const next=rp[1],nname=SCENES[next]?SCENES[next].name:next;
  const last=rp.length-1;
  showModal("去找"+EXP_NPC_NAME[id],
    "<p class='lead'>"+EXP_NPC_NAME[id]+"此刻在「"+pn+"」。<br>你要亲自走过去：路线 "+rp.map(x=>SCENES[x]?SCENES[x].name:x).join(" → ")+"。</p>"+
    "<p class='small'>一次只走一站、每走一站花一个时段。到了之后走近按 E 交谈，委托与对话收益都由你亲手完成。</p>"+
    "<button class='choice' onclick='HWWorldExpansion.travel(\""+next+"\")'>先去「"+nname+"」（还需走 "+last+" 站）</button>");
}

/* ================= 接线：日程、行动、渲染、新的一天 ================= */
const EXP_oldSchedule=window.todaySchedule;
window.todaySchedule=function(){
  if(S&&EXP_term()==="寒假"&&!(S.flags&&S.flags.holiday)){
    const out=EXP_WINTER_SCHEDULE.map(a=>a.slice());
    for(let p=0;p<4;p++)out[p]=out[p].concat([EXP_exploreAction()]);
    return out;
  }
  const out=EXP_oldSchedule?EXP_oldSchedule.apply(this,arguments):[];
  if(S&&S.house&&!(S.flags&&S.flags.holiday)&&Array.isArray(out)){
    for(let p=0;p<4;p++){out[p]=out[p]||[];if(!out[p].some(a=>a.id==="exp_explore"))out[p].push(EXP_exploreAction())}
  }
  return out;
};
const EXP_oldDo=window.doAction;
window.doAction=function(i){
  const a=(window.todaySchedule()[S&&S.period]||[])[i];
  if(a&&a.explore){
    if(typeof periodDone==="function"&&periodDone()){showModal("这个时段已经过去了","<p class='lead'>先做下面另一件事，或回宿舍睡觉迎接明天。</p>");return}
    EXP_openMap();return;
  }
  const r=EXP_oldDo?EXP_oldDo.apply(this,arguments):undefined;
  if(a&&(a.required||a.subject||a.id==="train"||a.id==="year1_purple_worm"))EXP_goalCheck({type:"class"});
  return r;
};
const EXP_oldHUD=window.renderHUD;
HWHooks.chain("renderHUD",function(){const r=EXP_oldHUD?EXP_oldHUD.apply(this,arguments):undefined;try{EXP_renderStatus()}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}return r},"expHUD");
const EXP_oldNewDay=window.newDay;
window.newDay=function(){const r=EXP_oldNewDay?EXP_oldNewDay.apply(this,arguments):undefined;try{EXP_state();EXP_renderStatus()}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}return r};
const EXP_oldDate=window.dateText;
window.dateText=function(){
  if(!S)return EXP_oldDate?EXP_oldDate.apply(this,arguments):"";
  const t=EXP_term();
  const raw=EXP_oldDate?EXP_oldDate.apply(this,arguments):"";
  if(S.flags&&S.flags.holiday)return "暑假 · 第"+(Number(S.flags.holidayDays)||0)+"天 · "+EXP_weather()+" · "+String(raw).replace(/^.*?第\d+天\s*·\s*/,"");
  const trimmed=String(raw).replace(/^.*?第\d+\/\d+天\s*·\s*/,"");
  return t+" · 第"+(((S.day-1)%EXP_YEAR)+1)+"/"+EXP_YEAR+"天 · "+EXP_weather()+" · "+trimmed;
};

/* ================= 音乐：探索地点补充映射 ================= */
try{
  if(window.HWMusic){
    const base="assets/audio/music/";
    if(!window.HWMusic.tracks.requirement)window.HWMusic.tracks.requirement={file:base+"Yeah-Sir - 场景 - 无名之书.mp3",label:"有求必应屋"};
    if(!window.HWMusic.tracks.potions_office)window.HWMusic.tracks.potions_office={file:base+"Yeah-Sir - 场景 - 魔药界面.mp3",label:"魔药办公室"};
    if(!window.HWMusic.cues.discover)window.HWMusic.cues.discover=window.HWMusic.cues.collection||"Yeah-Sir - 场景 - 收藏室.mp3";
    if(!window.HWMusic.cues.rumor)window.HWMusic.cues.rumor=window.HWMusic.cues.namelessBook||"Yeah-Sir - 场景 - 无名之书.mp3";
  }
}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}

/* 顶部地图入口改为可探索的城堡地图 */
function EXP_bindNav(){
  const b=document.getElementById("worldMapNavButton");
  if(!b)return;
  b.textContent="城堡地图";
  b.onclick=function(){EXP_openMap()};
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",EXP_bindNav);else EXP_bindNav();

/* 异院休息室：不传送、不伪造入口，只解释规则并给出真正能找到人的地点 */
function EXP_otherRoom(houseKey){
 const names={gryffindor:"格兰芬多",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇",slytherin:"斯莱特林"};
 const name=names[houseKey]||houseKey||"其他学院";
 if(S&&S.house===houseKey){EXP_travel("common");return}
 const R=window.HWIdentity;
 let residents=[];
 if(R&&typeof R.ids==="function"&&typeof R.houseOf==="function"){
  residents=R.ids().filter(function(id){return R.houseOf(id)===name}).map(function(id){
   const p=(typeof R.currentPlace==="function")?R.currentPlace(id):null;
   return (R.shortName&&R.shortName(id)||R.name(id)||id)+" · "+((p&&p.name)||"城堡里");
  });
 }
 showModal(name+"公共休息室",
  "<p class='lead'>"+name+"的公共休息室只对本学院学生开放。"+(S&&HOUSES&&S.house?HOUSES[S.house].name:"你")+"的口令打不开那扇门，硬闯只会惹上麻烦。</p>"+
  "<p class='small'>你不会因为这点小事错过任何人："+(residents.length?"这些角色现在可以在全院通行的地方找到——"+residents.join("；")+"。":"这条线路暂时没有需要寻访的角色。")+"</p>"+
  "<button class='choice' onclick='closeModal();HWWorldExpansion.travel(\"courtyard\")'>去庭院看看 →</button>"+
  "<button class='choice' onclick='HWWorldExpansion.openNpcBook()'>打开找人手册</button>");
}

/* ================= 测试 API ================= */
window.HWWorldExpansion={
  places:EXP_PLACES,rumors:EXP_RUMORS,goals:EXP_GOALS,term:EXP_term,weather:EXP_weather,
  whereIs:EXP_whereIs,state:EXP_state,activeRumor:EXP_activeRumor,hiddenReady:EXP_hiddenReady,
  pickGoal:EXP_pickGoal,goalCheck:EXP_goalCheck,openMap:EXP_openMap,travel:EXP_travel,showPlace:EXP_showPlace,
  noteVisit:EXP_noteVisit,markVisited:EXP_markVisited,
  placeFixed:EXP_placeFixed,placeEvent:EXP_placeEvent,placeHidden:EXP_placeHidden,otherRoom:EXP_otherRoom,
  investigate:EXP_investigate,findPerson:EXP_findPerson,openNpcBook:EXP_openNpcBook,
  /* 只读：把 NPC 的五个时段地点暴露给统一档案层 HWRoster（数据仍是本文件的 EXP_NPC_TIME） */
  npcSchedule:function(id){const row=EXP_NPC_TIME[id];return row?row.slice():null},
  npcName:function(id){return EXP_NPC_NAME[id]||""},
  openRumorBook:EXP_openRumorBook,renderStatus:EXP_renderStatus,
  test:function(){
    const placesOk=EXP_PLACES.length>=12&&EXP_PLACES.every(p=>p.id&&p.name&&p.fix&&p.events.length>=2&&p.hidden&&p.hidden.name&&typeof SCENES[p.id]!=="undefined");
    const rumorOk=EXP_RUMORS.length===5&&EXP_RUMORS.every((r,i)=>r.need.every(n=>EXP_RUMORS.findIndex(x=>x.id===n)<i));
    const goalOk=EXP_GOALS.length>=10&&new Set(EXP_GOALS.map(g=>g.id)).size===EXP_GOALS.length;
    const npcOk=Object.keys(EXP_NPC_TIME).length>=6&&Object.keys(EXP_NPC_TIME).every(id=>EXP_NPC_TIME[id].length===5&&!!EXP_NPC_NAME[id]);
    const winterOk=EXP_WINTER_SCHEDULE.length===5&&EXP_WINTER_SCHEDULE.every(row=>Array.isArray(row)&&row.length>=3)&&EXP_WINTER_SCHEDULE[4].some(a=>a.id==="sleep");
    const termOk=EXP_TERM_A===24&&EXP_WINTER===7&&EXP_YEAR===EXP_TERM_A+EXP_WINTER+EXP_TERM_A;
    const musicOk=!!window.HWMusic&&!!window.HWMusic.tracks.requirement&&!!window.HWMusic.cues.discover;
    return placesOk&&rumorOk&&goalOk&&npcOk&&winterOk&&termOk&&musicOk;
  }
};
try{EXP_renderStatus()}catch(e){HWSoft.warn("hogwarts-world-expansion",e)}
})();
