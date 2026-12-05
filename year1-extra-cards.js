/* 霍格沃茨生活 · 一年级补充剧情卡（T-01 ～ T-06）
 *
 * 纯数据注册表：只往 HWStorylets 事件表追加条目，并为有固定现场的场景加专属光点。
 * 不包装任何全局函数、不瞬移、不隔空触发。
 *
 * 按真实代码校准过的地方（不照搬原稿）：
 * - 游戏第 1 天清晨醒来时 chapter=5、day=2、period=0、scene=dorm，所以 T-01 用 yearMax/day 窗口而非硬写 day=1。
 * - 游戏课表第 1 天上午是变形术、下午是魔咒基础理论；防御术课在第 3 天上午。T-02/T-03 不写死上午/第1天，
 *   而是随真实课堂入口触发，先进课堂小游戏，由课堂结算发奖励，剧情卡不重复发卡。
 * - 「红火花冲击」在代码里不存在；防御术课真实解锁的是「云雾缥缈/火盾护身」，按真实卡名表述。
 * - 决斗俱乐部不再默认开放：T-06 两个结果都会真实写入 duelClubOpened，
 *   此后决斗台与周末实战才允许开打；未走到这段剧情时只给提示，不弹战斗。
 * - 原稿里的“引导提示/功能解锁提示/进入小游戏”等括号说明是给作者的批注，不写进玩家可见文本。
 * - 选项与结果只给数值和人物关系，道具/咒语/线索都走游戏已有的真实发放路径。
 */
(function(){
"use strict";
if(window.__hwYearOneExtraLoaded)return;
window.__hwYearOneExtraLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;
const HOUSE_ROOMMATE={gryffindor:"roommate_gryffindor",slytherin:"roommate_slytherin",ravenclaw:"roommate_ravenclaw",hufflepuff:"roommate_hufflepuff"};

/* ---------- T-01：宿舍醒来，四院室友按分院给对应台词 ---------- */
const WAKE={
 gryffindor:{name:"莉亚",text:`天刚透亮，床边已经有套长袍、翻找书包的动静了。<br><br>莉亚一条腿正往长袜里钻，顺手拿枕头角拍了拍你的被子：“快起快起！差点睡过点——刚才我下楼在休息室瞄了一眼新贴的课表，头几天排着麦格教授的变形术，还有弗立维教授的魔咒基础理论呢！教授个子矮得还没讲台高，讲激动了老踩不住脚底下那摞厚书，脾气可好，就是手腕抖得准不准他盯得特别紧。钻出洞口顺主楼梯下到三楼拐东就是，快点，楼梯一到八点爱瞎转弯！”`,
  a:"抓紧换好长袍抓起魔杖和课本：“谢了，那我先赶去上课。”",
  b:"揉着眼睛随口问：“弗立维教授第一堂就会让咱们真挥魔杖念咒？”",
  aOk:"莉亚顺手帮你拽平身后压皱的袍领子：“快去吧，课间别忘了问清楚下午魔咒课在哪间屋。”你拎起书包走出休息室，顺着主楼梯往教室赶去。",
  bOk:"莉亚顺手把《标准咒语，一级》塞进你怀里：“当然啦，谁第一天上学光坐着背干巴巴的纸条啊？抓紧出门，别迟到！”"},
 slytherin:{name:"塞拉",text:`塞拉已经一丝不苟扣好领扣站在书桌前，冷淡扫过还在揉眼睛的你。<br><br>“动作快点。休息室刚换出新课表，头几天排着麦格教授的变形术，还有弗立维教授的魔咒基础理论。弗立维虽是个半妖精血统的小个子，手腕控制极严，别连魔杖都拿歪了给斯莱特林丢人。出了石门爬石梯穿过门厅，顺主楼梯直上三楼东侧——照着正课走，头一天迟到扣分可不好看。”`,
  a:"扣好领扣抓起课本：“知道了，我这就去教室。”",
  b:"揉着眼睛问：“那位弗立维教授，第一堂课就让我们真挥魔杖？”",
  aOk:"塞拉抬手替你理好歪掉的领口：“记住路线，别让高年级看笑话。”你拎起书包出了石门，往主楼梯走去。",
  bOk:"塞拉把《标准咒语，一级》推到你面前：“先把书带上。连咒语都没学会就想上场，那才叫丢人。”"},
 ravenclaw:{name:"奥莉薇娅",text:`奥莉薇娅抱着厚书盘腿坐在床边，嘴里咬着根发夹编辫子。<br><br>“早。刚才下楼核对过时间表，头几天排着麦格教授的变形术，还有三楼魔咒教室弗立维教授的课——他站在一大摞旧书顶上示范挥杖的时候可有趣了，不过要求跟着亮光顺序一步不差。出了塔楼沿主楼梯走到三楼东翼拐角就是，早上楼梯爱往西边乱偏，抓紧出门。”`,
  a:"抓起书和魔杖：“谢了，我先去占个靠窗的位子。”",
  b:"咬着发夹含糊地问：“弗立维教授真的踩在书堆上讲课？”",
  aOk:"奥莉薇娅把一页折角的笔记塞给你：“这是我从旧生那儿抄来的课表，别走错楼层。”你抱着书出了塔楼。",
  bOk:"奥莉薇娅笑出声：“千真万确。所以别迟到，去晚了就看不见他踩书了。”她把《标准咒语，一级》塞进你怀里。"},
 hufflepuff:{name:"艾米",text:`艾米正替你把搭歪的外袍抖顺挂在床尾，笑眯眯往床头柜放了半块温烤吐司。<br><br>“快醒啦！我刚才去外头看过课表啦，头几天排着麦格教授的变形术和弗立维教授的魔咒基础理论呢！弗立维教授矮矮小小的，声音细细高高特别和气，只要按他说的节奏挥魔杖从来不板脸。吃口吐司抓紧出门，钻出木桶沿主楼梯爬上三楼东边就是教室啦。”`,
  a:"抓起吐司咬一口：“谢啦艾米，我先赶去教室。”",
  b:"睡眼惺忪地问：“弗立维教授真的不会凶人吗？”",
  aOk:"艾米帮你把外袍的带子系正：“路上慢点也别慌，来得及。”你揣着半块吐司出了木桶。",
  bOk:"艾米把《标准咒语，一级》塞进你书包：“他从来不板脸，就是盯手腕盯得紧。照着做就好。”"}
};
const WAKE_CARDS=Object.keys(WAKE).map(h=>{
 const w=WAKE[h],rid=HOUSE_ROOMMATE[h];
 return {id:"t01_wake_"+h,core:true,place:"dorm",
  title:"清晨 · "+w.name+"催你起床",
  when:{yearMax:1,chapterMin:5,dayMin:2,dayMax:3,period:0,house:h,notFlag:"t01_wake_done"},
  text:w.text,
  opts:[
   {label:w.a,stat:null,dc:0,ok:w.aOk,fx:{insight:1,relation:{id:rid,delta:4},flag:"t01_wake_done"}},
   {label:w.b,stat:null,dc:0,ok:w.bOk,fx:{knowledge:1,relation:{id:rid,delta:4},flag:"t01_wake_done"}}
  ]};
});

/* ---------- T-04：第 2 天午间，门厅柱子旁，托比 & 伊芙琳的八卦 ---------- */
const T04={id:"t04_hall_gossip",core:true,place:"entrance",
 title:"门厅柱子旁 · 封死的东翼",
 when:{yearMax:1,chapterMin:5,dayMin:3,dayMax:4,notFlag:"t04_gossip_done"},
 text:`刚从地窖走出来，嘴里还塞着半块鸡肉馅饼的托比一路小跑窜过来，胳膊肘直捅你袖子，后头跟着挽起袖口正往球场方向望的伊芙琳。<br><br>托比：（咽下最后一口面包，压低嗓子）喂，卢卡刚从二楼溜达下来跟我说的你信不信？他说早上路过东翼那几块封死走廊的黑木板外头，撞见格温学姐黑着脸蹲在地上，拿块破抹布死命蹭门缝底下呢！<br><br>伊芙琳：（抱起胳膊嗤了一声）蹭得掉才怪！我刚才去教室路过也瞄了一眼——哪是什么漏雨湿印子啊。石砖缝里沾着一层亮银色干粉，踩上去滑溜溜的。风从木板缝吹过去的时候，里面还“沙、沙”直响，像有人在里头拿湿刷子蹭墙呢。艾薇上午还在那儿瞎猜里头锁着一幅半夜掉眼泪的疯画……<br><br>托比：对对对！她还问我晚上敢不敢过去听听响动——你们俩胆子大不大？就不想知道那几块板子后面到底封着什么鬼东西？`,
 opts:[
  {label:"“连学姐蹲着擦都擦不干净的银粉？那肯定不是普通恶作剧。”",stat:null,dc:0,
   ok:"伊芙琳点点头：“就是！菲比上午也在温室后门跟我提过，说她在门外闻见老油画味呢。先别张扬免得被级长盯死，这两天多留点神！”托比搓着胳膊连声应下。",
   fx:{insight:2,relation:{id:"evelyn",delta:4},flag:"t04_gossip_done"}},
  {label:"“卢卡和艾薇天天满城堡瞎打听故事，别是编来唬你的吧？”",stat:null,dc:0,
   ok:"托比急得直摆手：“这回他真没瞎编，我亲眼瞧见格温黑着脸拎抹布走下楼梯的！”伊芙琳哼笑一声拍拍你俩肩膀：“信不信的，那几块板子后头早晚得想办法瞄一眼！”",
   fx:{charm:1,relation:{id:"toby",delta:3},flag:"t04_gossip_done"}},
  {label:"“我前晚睡不着下去过一趟——门缝里渗出来的银水还会反着往高处台阶爬。”",when:{flag:"saw_silver_ink_day0"},stat:null,dc:0,
   ok:"托比瞪圆眼睛差点咬到舌头：“你……你半夜一个人溜下去了？！还往高处爬？！”伊芙琳眼睛顿时亮起来，拍了一下巴掌压低嗓门：“我就说绝不是普通的木头腐朽！可惜我下午还得抽空去球场弄我的扫帚……这事谁也别到处乱喊，再有风声咱俩碰头！”",
   fx:{insight:2,relation:{id:"evelyn",delta:5},flag:"t04_gossip_done",clue:"silver_ink_reverse"}}
 ]};

/* ---------- T-05：第 2 天晚间，主楼梯拐角，维奥莱特 ---------- */
const T05={id:"t05_violet_stairs",core:true,place:"staircase",
 title:"楼梯拐角 · 维奥莱特的警告",
 when:{yearMax:1,chapterMin:5,dayMin:3,dayMax:4,period:4,flag:"t04_gossip_done",notFlag:"t05_violet_done"},
 text:`晚上穿过门厅往休息室走时，通往地下室阶梯转角的柱影里静静站着个人——维奥莱特·卡文迪许正抱着两本课本站在高一格的台阶上，冷绿眼睛一动不动盯着墙角缝隙。<br><br>看见你经过，她直接冷声叫住，说话直截了当，半句绕弯子都没有：<br><br>维奥莱特：“站住。中午躲在柱子后面跟那两个嗓门震天响的家伙咬耳朵的，就是你吧？”<br><br>“东翼那几块封死走廊的烂木板，不管你们闲得发慌想听什么鬼故事，趁早管住那两个笨蛋的手脚，别半夜发疯去撬。这两天斯莱特林地窖往上的石缝一直在往外渗冷潮气——真把上面弄塌了把脏水漏进地窖，我第一个去找学姐。”`,
 opts:[
  {label:"“地窖上面都在渗冷潮气？……渗出来的该不会也是发亮的银色水渍吧？”",stat:null,dc:0,
   ok:"维奥莱特抱紧课本的手指微不可察地僵了一瞬，冷绿眸子闪过一丝警觉，立刻又把脸绷冷：“是不是银水跟外院没关系。地窖里头的事，高年级不愿查我自己也会盯着。……明天要是还在往下渗那种冰水，我自有办法抓出源头。”说完不再多停一秒，提着裙摆转下地下石阶去了。",
   fx:{insight:2,relation:{id:"violet",delta:5},flag:"t05_violet_done"}},
  {label:"“你站在冷风口特意等我经过说这句，其实你也在意那块木板后面是什么吧？”",stat:null,dc:0,
   ok:"维奥莱特耳尖紧了一下，冷冰冰别开视线：“谁特意等你了？不过顺路经过，懒得看外院蠢货闯祸连累我们休息室头顶。”她冷哼一声迅速走下楼梯——可她专门站在这里等这一遭，已经清清楚楚露出了她和你们一样盯上了东翼门缝。",
   fx:{courage:1,relation:{id:"violet",delta:6},flag:"t05_violet_done"}}
 ]};

/* ---------- T-06：第 4 天早饭后，战后碰头 ---------- */
const T06={id:"t06_after_battle",core:true,place:"entrance",
 title:"战后碰头 · 四楼的切磋通知",
 /* 不设 dayMax：晚找到画笔的玩家回门厅仍能听到开放通知，避免俱乐部永久锁死 */
 when:{yearMax:1,chapterMin:5,dayMin:5,flag:"year1BrushFound"},
 text:`昨晚半夜撬木板跟两只银墨画灵干了一架、折腾到凌晨才逃回各自宿舍，睡了没几个小时。今天早饭后在背阴长廊拐角，昨晚那三个同伙果然凑在了一起。<br><br>托比顶着两个黑眼圈连打大哈欠，差点把手里的叉子掉在地上；伊芙琳却精神头足得很，手指压低了拍拍你兜里塞着东西的地方；维奥莱特靠在冰凉石柱边抿了一口凉茶，虽然眼底下也挂着点青影，看你们几个的神色倒比前两天顺眼多了。<br><br>托比：（抓抓鸡窝头揉眼睛）……别提了，我昨晚一闭眼就梦见那两团亮银水珠顺着我被角往枕头上爬，害我今早戳香肠手都在抖……<br><br>伊芙琳：（撇撇嘴压低声音）抖什么呀，昨晚你甩照明咒晃人眼睛那下倒是没手软，比我想的扛打多了！塞手帕里那半截破画笔收稳了吧？待会儿别真弄丢了。<br><br>维奥莱特：（放下茶杯冷冷扫过这俩吵闹家伙）行了，别站这儿喊得整条走廊都听见。昨晚那两团还只是画框缝外头渗出来的残渣——真要顺着那支 “L.A.” 画笔摸进主人待过的地方，碰上的东西绝不会比昨晚好对付。光靠昨天那样乱甩两发火花，下回不够保命的。<br><br>话音刚落，恰好抱着写满字羊皮纸从四楼楼梯走下来的艾琳·韦斯特停步瞄了你们一眼，顺嘴丢过来一句：<br><br>艾琳：要练手就去四楼那间空教室。今早布告栏刚贴出通知，决斗俱乐部今天起放开给低年级自由对战切磋了。上去真刀真枪磨几把手感，比站这儿干吹管用。`,
 opts:[
  {label:"拍拍兜里裹着布的 “L.A.” 古画笔：“东西在我这儿稳稳放着，今天先去图书馆找菲比看看，再去四楼磨两场手感。”",stat:null,dc:0,
   ok:"伊芙琳立刻攥紧拳头笑出一口白牙：“算我一个！扫帚虽说还在我哥柜子里锁着，魔杖可没锁住——决斗台上碰见了绝不放水啊！”艾琳点点头先步上楼，临走前把那张通知扬了扬：“四楼空教室今天起算决斗俱乐部了，想练手直接上去报名字。”维奥莱特理平衣襟转身往图书馆方向去：“各自抓紧吧。弄清那支笔的主人再来碰头。”",
   fx:{insight:2,relation:{id:"evelyn",delta:4},flag:"duelClubOpened"}},
  {label:"拍拍打哈欠的托比逗他：“昨晚都能打散画灵了，待会儿敢不敢先去四楼跟我练一把？”",stat:null,dc:0,
   ok:"托比吓得一缩脖子连连摆手：“找你练？我才不去给你当靶子！我得先找几个温和点的同院同学攒攒自信！”众人忍不住低笑，一夜没睡的紧绷感散了大半，约好随后去图书馆看画笔线索。艾琳把布告栏通知折好压在你课本下：“等你们壮起胆，四楼那间空教室随时能报名字上场。”",
   fx:{courage:1,relation:{id:"toby",delta:4},flag:"duelClubOpened"}}
 ]};

const CARDS=WAKE_CARDS.concat([T04,T05,T06]);

/* ---------- 现场光点：让玩家亲自到场景触发，不隔空、不瞬移 ---------- */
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
function addSpot(place,r,label,cardIds){
 const sc=typeof SCENES!=="undefined"&&SCENES[place];if(!sc||!Array.isArray(sc.spots))return;
 if(sc.spots.some(x=>x.__hwExtraCard===label))return;
 sc.spots.push({x:r[0],y:r[1],r:36,icon:"✦",label:label,__hwExtraCard:label,
  show:()=>cardIds.some(id=>{const e=CARDS.find(c=>c.id===id);return visible(e)}),
  fn:()=>{
   const s=state();if(!s)return;
   const id=cardIds.find(cid=>{const e=CARDS.find(c=>c.id===cid);return visible(e)});
   if(id&&window.HWStorylets)window.HWStorylets.openById(id);
  }});
}
function installSpots(){
 if(typeof SCENES==="undefined")return;
 /* T-01 醒来即自动播，不留地图光点；播过的内容写进日记可回看。
    其余三段是要亲自走到柱子/楼梯拐角才听见，仍保留现场点。 */
 addSpot("entrance",[250,340],"门厅柱子旁的议论",["t04_hall_gossip"]);
 addSpot("staircase",[720,350],"楼梯拐角的冷脸",["t05_violet_stairs"]);
 addSpot("entrance",[640,470],"战后的清晨碰头",["t06_after_battle"]);
}

const added=window.HWStorylets&&typeof window.HWStorylets.addEvents==="function"
 ?window.HWStorylets.addEvents(CARDS):0;
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installSpots);
else installSpots();

window.HWYearOneExtra={
 cards:()=>CARDS.slice(),
 ids:()=>CARDS.map(c=>c.id),
 added:()=>added,
 visible:(id)=>visible(CARDS.find(c=>c.id===id)),
 wakeCard:wakeCard,onWake:onWake,
 test:function(){
  const all=CARDS.map(c=>JSON.stringify(c)).join("");
  const noWakeSpot=typeof SCENES==="undefined"||!(SCENES.dorm&&SCENES.dorm.spots||[]).some(s=>s.__hwExtraCard==="室友的清晨催促");
  return CARDS.length===7&&CARDS.every(c=>c.id&&c.title&&c.place&&c.text&&c.opts.length>=2&&c.opts.every(o=>o.label&&o.ok&&o.fx))&&
   typeof onWake==="function"&&WAKE_CARDS.every(c=>c.when.dayMin===2&&c.when.chapterMin===5&&c.when.period===0)&&
   noWakeSpot&&WAKE_CARDS.length===4&&T04.opts[2].when.flag==="saw_silver_ink_day0"&&T06.when.flag==="year1BrushFound"&&
   all.indexOf("奇洛")<0&&all.indexOf("功能解锁")<0&&all.indexOf("进入小游戏")<0&&
   !/今天上午|今天除了/.test(all)&&all.indexOf("头几天排着")>=0;
 }
};
})();
