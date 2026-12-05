/* Hogwarts Life · 禁闭与校医院剧场（纯增量，防重复三层机制）
 * 1) 13 个禁闭 + 5 个校医院完整剧场，看过即永久剔除；
 * 2) 惯犯阶梯前缀台词：世界记得你被抓/进医院的次数；
 * 3) 完整剧场看光或间隔太近时，改用轻量短日志随机拼装，一笔带过。
 * 挂接：夜游被抓、魔药炸锅、决斗落败。精力→体力，心情→交际/好感。
 */
(function(){
"use strict";
if(window.__hwCampusTheaterLoaded)return;
window.__hwCampusTheaterLoaded=true;

function ensure(){
 if(!S)return false;
 S.flags=S.flags||{};S.items=S.items||[];S.relations=S.relations||{};
 if(!S.flags.campusSeen)S.flags.campusSeen={detention:[],infirmary:[]};
 if(!S.flags.campusSeen.detention)S.flags.campusSeen.detention=[];
 if(!S.flags.campusSeen.infirmary)S.flags.campusSeen.infirmary=[];
 if(!S.flags.campusCount)S.flags.campusCount={detention:0,infirmary:0};
 if(!S.flags.campusLast)S.flags.campusLast={detention:-99,infirmary:-99};
 return true;
}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function save(){if(typeof saveGame==="function")saveGame()}
function journal(t,x){if(typeof addJournal==="function")addJournal(t,x)}
function toastIt(x){if(typeof toast==="function")toast(x)}
function mod(k,v){if(typeof window.mod==="function")window.mod(k,v)}
function addItem(n){if(S.items.indexOf(n)<0)S.items.push(n)}
function clue(n){if(typeof addClue==="function")addClue(n)}
function rel(id,d){
 if(!id)return;
 const cur=(S.relations[id]||0);
 S.relations[id]=Math.max(0,Math.min(100,cur+d));
 S.flags["met_"+id]=true;
}
function fxApply(fx){
 /* 统一交给 core 的 applyFx 结算：此前直接 mod(中文标签) 会往 S.stats 写入 NaN 假属性，
    禁闭的体力惩罚与校医院的恢复全部没有真正生效。 */
 if(typeof window.applyFx==="function"){window.applyFx(fx);return}
 (fx||[]).forEach(function(f){if(f[0]==="加隆")S.gold=Math.max(0,(S.gold||0)+(Number(f[1])||0))});
}
function fxText(fx){return (fx||[]).map(function(f){return f[0]+" "+f[1]}).join(" ｜ ")}
function chance(p){return Math.random()<p}
function pick(a){return a[Math.floor(Math.random()*a.length)]}

/* ---------- 禁闭剧场池：8 个全不重样 ---------- */
const DETENTION=[
 {id:"A",title:"不用魔法的银奖杯长廊",sup:"管理员监工",
  text:"管理员黑着脸把一桶刺鼻的抛光膏和一块抹布塞进你怀里，没收了你的魔杖。“两个小时！把这排一百年前的魁地奇奖杯擦得能照出你的鼻毛！敢用魔杖偷懒就再加三天！”<br><br>你只能老老实实蹲在冰冷的地板上埋头苦擦。擦到第三排角落一座发黑的铜杯时，你无意间抹掉了杯底的陈年积灰，居然看见底座刻着一行字：“致敬建筑学徒 L.A. —— 愿塔楼永不停歇！”",
  opts:[
   {label:"老老实实擦完，把刻字记下来",result:"你用袖口把那行字抄进笔记。体力耗了大半，但一年级那条银墨画像的线索似乎又接上了一环。",
    fx:[["体力","-15"],["魔力","+3"]],clue:"trophy_LA",extra:"伊芙琳今天也在这层受罚时，你们会边擦边斗嘴（伊芙琳好感 +5）。",rel:["evelyn",5]},
   {label:"偷偷用魔杖把奖杯擦亮",result:"银光一闪，管理员的灯笼正好照过来。“我说过什么来着？”他冷笑着把抹布又丢给你。",
    fx:[["体力","-10"],["学院分","-3"]]}
  ]},
 {id:"B",title:"地窖里的带刺青蛙肝",sup:"布莱克伍德教授监工",
  text:"地下室阴冷刺骨。布莱克伍德教授甚至没抬头看你一眼，只用魔杖指了指桌上那盆黏糊糊、还在微微抽搐的蟾蜍内脏：“在午夜前把里面带黑斑的腺体全部剔干净。手抖一下，明天魔药课你就站着听。”",
  opts:[
   {label:"屏住呼吸，一边观察教授熬药的火候一边处理",check:0.65,
    ok:"教授瞥了一眼你切得极整齐的腺体，什么都没说，只冷哼一声提前十分钟放你走了。",
    bad:"你分了神，刀尖一歪，教授的冷哼像刀子一样扎过来。",
    fx:[["学识","+2"]],okFx:[["交际","+2"]],badFx:[["体力","-8"]]},
   {label:"强忍着恶心闭着眼睛瞎切",result:"半盆材料被你切得稀烂。教授终于抬起头，语气平静地让你多干半小时。",
    fx:[["体力","-20"],["胆识","+1"]]}
  ]},
 {id:"C",title:"格雷女士的错乱书架",sup:"图书馆监工",
  text:"你被罚把一车被低年级弄乱的《基础草药图鉴》按作者姓氏重新插回高耸的书架。四周安静得连一只蜘蛛爬过都能听见，书页偶尔在你耳边发出不满的沙沙声。<br><br>整理最顶层时，一张夹在旧书里的皱巴巴纸条滑落进你的袖口。",
  opts:[
   {label:"翻开看看是什么",result:chance(0.5)?"纸上竟写着下周考试的一道选择题原题——你赶紧把它抄进笔记。":"是赛琳娜遗落的书签，边角还沾着星象仪的银粉。还给她时她愣了一下，嘴上说着“我才不在意”，好感却涨了。",
    fx:[["体力","-12"]],randomItem:"exam_answer",randomRel:["selena",8]}
  ]},
 {id:"D",title:"老巴顿小屋旁的火螃蟹清理",sup:"看守老巴顿监工",
  text:"管理员懒得管你，直接把你踢去了禁林边缘的看守小屋。大个子老巴顿挠着乱蓬蓬的胡子，笑着递给你一把比你人还高的木铲和厚龙皮手套：“别拘束孩子，帮我把后院那几只火螃蟹笼子里的灰烬和烂菜叶铲出来，顺便当心它们屁股喷火！”",
  opts:[
   {label:"顺着火螃蟹的呼吸节奏轻手轻脚打扫",check:0.6,
    ok:"你一路没惊动它们。老巴顿高兴地请你喝了一口能崩掉牙的自制岩皮饼配热茶，你还在灰里捡到一片掉落的甲壳。",
    bad:"一只火螃蟹突然朝你喷火，你抱着木铲在泥地里绕了三圈。",
    fx:[],okFx:[["胆识","+1"],["体力","+8"]],okItem:"火螃蟹甲壳碎片",
    badFx:[["体力","-15"]],badFlag:"toby_tease"},
   {label:"抄起木铲赶紧扫完算了",result:"你灰头土脸地扫完了后院。老巴顿递来热茶，什么都没多问。",
    fx:[["体力","-15"]],flag:"toby_tease"}
  ]},
 {id:"E",title:"行为准则与旧名录",sup:"马奇班副校长监工",
  text:"副校长办公室壁炉烧得旺极了，墙上的古老挂钟滴答作响。马奇班教授严厉地把一叠空白羊皮纸拍在你面前：“不用羽毛笔施魔法——给我亲手抄写《霍格沃茨夜间安全条例》五十遍。我去院长室拿份文件，回来前没写完明天继续。”",
  opts:[
   {label:"老老实实埋头狂抄",result:"手腕酸得像断了一样。教授回来检查字迹工整，冷脸点点头没再多扣分。",
    fx:[["学识","+1"],["体力","-15"]]},
   {label:"趁教授出门偷瞄桌上的《历代重点违纪与处分名录》",check:0.7,
    ok:"泛黄的旧纸页上，好几个如雷贯耳的现代大巫师都因“夜游偷馅饼”被罚过；四百年前那一页，写着莱奥·阿什福德的名字。",
    bad:"刚凑过去，门把手“咔哒”响了！你一屁股坐回椅子，打翻了墨水瓶。",
    fx:[],okFx:[["胆识","+1"]],okClue:"ashford_record",badFx:[["体力","-8"],["学院分","-3"]]}
  ]},
 {id:"F",title:"乱糟糟的决斗教室",sup:"温克教授监工",
  text:"温克教授根本没把关禁闭当惩罚，反而在教室里堆了一地打歪了的训练假人和冒烟的魔法护盾模型。“既然晚上精力这么旺盛，就留下来把这些破损的假人拖回墙角摆好，顺便把角落那个被我炸碎的铁皮箱拼起来！”<br><br>干到一半，他见你用魔杖辅助搬运的姿势很别扭，忍不住站在一摞百科全书上示范了一遍“怎么用最小的手腕动作卸力”。",
  opts:[
   {label:"认真跟着示范练一遍",result:"你相当于白蹭了一节一对一决斗私教课。",
    fx:[["魔咒","+2"],["体力","-10"]]}
  ]},
 {id:"G",title:"二号温室的午夜除草",sup:"草药教授监工",
  text:"深夜的温室雾气缭绕，头顶玻璃映着幽蓝月光，空气里全是潮湿泥土和辛辣根茎的味道。草药教授给你套上厚护目镜和隔音耳罩：“这排发育不良的毒触手长出了太多枯枝，用剪刀一根根剪掉。记住，它咬人的时候别慌，往根部撒一点干土就行。”",
  opts:[
   {label:"稳住手腕，一根根剪干净",check:0.65,
    ok:"教授临走前悄悄往你兜里塞了两片刚剪下来的新鲜白鲜草叶。",
    bad:"藤蔓抽肿了你的手腕，你只好抹了点药膏接着干。",
    fx:[],okFx:[["体力","-5"]],okItem:"新鲜白鲜草叶×2",badFx:[["体力","-15"]]},
   {label:"戴厚手套快刀斩乱麻",result:"你剪得很快，但有几根枯枝弹起来抽在手背上。",
    fx:[["体力","-12"],["胆识","+1"]]}
  ]},
 {id:"H",title:"楼梯两头的同犯冤家",sup:"管理员 · 双人受罚",
  text:"管理员把你和另一个倒霉蛋分在四楼空走廊，一人一个水桶和抹布，从两端擦起。“天亮前我看不到地板反光，你们俩就别想吃早饭！”说完他提着灯笼去巡别的楼层。<br><br>二十分钟后，你们在走廊正中央碰了头，两双沾满肥皂泡的手对视了一眼。",
  opts:[
   {label:"用湿抹布互甩，比谁擦得快",result:"没有大人的压抑感，走廊里全是憋着的笑声。",
    fx:[["体力","-12"]],rel:"randomFriend",relDelta:10},
   {label:"坐在刚擦干净的地板上小声聊各自的学院",result:"你们聊到窗外的天开始发白。这段悄悄话比任何惩罚都更像校园生活。",
    fx:[["交际","+2"],["体力","-10"]],rel:"randomFriend",relDelta:10}
  ]}
];

/* ---------- 校医院剧场池：5 个 ---------- */
const INFIRMARY=[
 {id:"A",title:"冒白烟的提神剂清晨",sup:"战败 / 摔伤之后",
  text:"你在一股浓郁的薄荷与苦艾草药味中睁开眼，头顶是校医院高挑的白色拱顶。校医女士端着冒着热气的银杯大步走来，毫不留情地捏住你的鼻子把滚烫的提神剂灌了下去——紧接着，两股白烟“噗”地从你耳朵眼里喷了出来。<br><br>“现在的孩子，魔杖还没握稳就敢往危险地方钻！”几分钟后，床帘被悄悄掀开一条缝。",
  opts:[
   {label:"接过枕头边那块用纸巾包着的烤馅饼",result:"体力回满，还收获了探病馅饼。探望者鬼鬼祟祟地溜走了。",
    fx:[["体力","+100"]],item:"探病馅饼",rel:"randomFriend",relDelta:8}
  ]},
 {id:"B",title:"银墨寒意与治疗师的手",sup:"被画灵 / 黑市诅咒击倒后",
  text:"伤口带着一阵挥之不去的冰冷麻木感。半梦半醒间，有一双手用温热的湿毛巾轻柔地擦拭你渗出银灰痕迹的手腕，空气里是淡淡的甘菊和白鲜草香。睁开眼时，赫奇帕奇的诺拉正坐在旁边小凳上帮校医分拣药草。<br><br>“幸好退烧了……下次再遇到那种古怪的魔法，一定要叫上大家一起，好吗？”",
  opts:[
   {label:"答应她，下次一定叫上伙伴",result:"体力回满，诺拉把一管温和白鲜药膏塞给你。",
    fx:[["体力","+100"]],item:"温和白鲜药膏",rel:["nora",10]}
  ]},
 {id:"C",title:"隔着屏风的倒霉病友",sup:"药草事故之后",
  text:"刚被提神剂呛得眼泪直流，隔壁白色帆布屏风后传来一声憋屈的叹息，紧接着一阵奇怪的“噼啪”静电声。你好奇地探头看去——",
  opts:[
   {label:"探过头去看个究竟",result:"菲比整颗脑袋的头发像巨大的绿色蒲公英一样炸开；或是巴纳比端着南瓜汁，说话被恶作剧咒弄得颠三倒四。你们隔着病床一起笑出声，住院体验瞬间温暖又好笑。",
    fx:[["体力","+100"]],rel:"randomFriend",relDelta:10}
  ]},
 {id:"D",title:"窗影下的深夜悄然探望",sup:"重伤 · 凌晨两点",
  text:"醒来时窗外万籁俱寂，校医女士在里间睡着了。月光照在冷清的地板上，病房大门极其轻缓地“吱呀”开了一条缝。<br><br>来人站在床尾几步远的地方，确认你呼吸平稳后，把一件东西悄悄放在床头柜上，转身消失在阴影里。",
  opts:[
   {label:"装睡，等她离开后再看",result:"床头柜上是一盒高级安神巧克力，或是一瓶贴着校医标签的止痛药膏。",
    fx:[["体力","+100"]],item:"高级安神巧克力",rel:"randomVisitor",relDelta:12}
  ]},
 {id:"E",title:"病床上的被动摸鱼与猫头鹰八卦",sup:"这学期进医院的次数太多了",
  text:"校医女士忍无可忍地用魔咒把你的被角掖得像铁板一样严实：“今天下午所有课都别想去了！老老实实躺到太阳落山！”<br><br>无聊地盯着天花板时，一只邮差猫头鹰扑棱着落在窗台上，嘴里叼着一团揉皱的纸飞机——是托比趁教授转身时偷折给你的课堂涂鸦和笔记。",
  opts:[
   {label:"把笔记认真看完",result:"少了一次下午自由行动，但白赚学识和好友的关心。",
    fx:[["学识","+1"],["体力","+100"]],rel:["toby",5],spend:1}
  ]}
];

const DET_PREFIX={
 2:"管理员冷笑一声：“又是你？看来上次擦奖杯还不够让你长记性。”",
 3:"管理员看都懒得看你名字，直接从柜子里摸出抹布丢过来：“老规矩，别跟我废话，你知道水桶在哪。”",
 5:"你刚推开办公室的门，洛丽丝夫人甚至习惯性地蹭了蹭你的裤脚。管理员气得胡子直抖：“梅林的胡子啊！你干脆把床搬到禁闭室来住算了！本周再扣你学院十分，滚去干活！”"
};
const INF_PREFIX={
 3:"校医女士看一眼你的脸就叹气：“老位置，右边第三张床，提神剂在老地方自己喝。”",
 5:"校医女士干脆没抬头：“又是你。床单都给你换过三回了，躺着别动。”"
};

/* ---------- 动态短日志拼装池 ---------- */
const D_WORK=[
 "在寒冷的地下室帮着剥了一大桶发黏的鼻涕虫外皮",
 "蹲在门厅地板上用刷子一点点刮掉皮皮鬼喷上去的彩虹胶水",
 "帮草药教授把两百个裂了缝的旧陶土花盆搬去院子角落",
 "站在城堡四楼擦拭一排布满灰尘的古代骑士佩剑",
 "在温室里戴着厚手套给一群乱咬人的跳跳球茎剪根须",
 "把礼堂角落那堆被画像骑士踢翻的银餐具一件件摆回原处",
 "替格雷女士把散落一地的《魔法史》按年代重新码好"
];
const D_INTER=[
 "期间一只溜达进来的家养小精灵偷偷塞给了你半块温热的司康饼",
 "你在角落缝隙里意外摸出了一枚别人多年前掉的生锈银西可",
 "墙上的画像一直嫌弃你干活太慢，不停用十六世纪的腔调在旁边指手画脚",
 "旁边另一名被罚抄书的高年级学长趁监工不注意，小声教了你一个省力的手腕诀窍",
 "窗外突然飞过一群猫头鹰，吓得你差点打翻水桶",
 "洛丽丝夫人蹲在门口看了你整整两个小时，始终没叫一声",
 "管理员中途进来检查，破天荒地夸了一句「这次擦得还行」"
];
const I_ILL=[
 "魔力轻微反噬让你看天花板时总觉得吊灯在跳华尔兹",
 "手背上被擦伤的地方抹了冰凉的紫药膏，隐隐散发着苦艾草味",
 "喝完那杯难以下咽的提神剂后，你整整一小时都在打带着薄荷味的嗝",
 "摔疼的膝盖被校医用夹板和绷带缠成了大号火腿",
 "手腕上的银灰痕迹淡下去时，指尖还残留着一点说不出的冷"
];
const I_INTER=[
 "隔壁床一个倒霉的三年级生因为误食了大蒜味的比比多味豆正捂着肚子呻吟",
 "窗外阳光正好，能隐约听见远处魁地奇球场上传来模糊的哨声和欢呼",
 "托比下课后偷偷溜进来看了你一眼，顺手帮你把明天要交的作业放在了床头柜上",
 "校医女士一边摇着头一边递给你两块能提神的黑巧克力",
 "一位画像里的老巫师隔着画框絮絮叨叨地讲他当年受过的伤",
 "窗台上落着一只不肯走的猫头鹰，歪头盯着你看了半天"
];

function shortLog(kind,count){
 const detention=kind==="detention";
 const a=pick(detention?D_WORK:I_ILL),b=pick(detention?D_INTER:I_INTER);
 let fx,result;
 if(detention){
  const r=Math.floor(Math.random()*4);
  if(r===0){fx=[["体力","-10"]];result="体力 -10。"}
  else if(r===1){S.gold+=2;fx=[["加隆","+2"]];result="那枚银西可折成 2 加隆，你悄悄收好。";}
  else if(r===2){fx=[["学识","+1"]];result="学识 +1。"}
  else{fx=[["魔咒","+1"]];result="你顺手练了练手腕，魔咒 +1。";}
 }else{
  fx=[["体力","+100"]];result="体力回满。";
 }
 fxApply(fx);
 const line=a+"，"+b+"。"+result;
 journal(detention?"禁闭":"校医院",line);
 toastIt((detention?"禁闭":"校医院")+" · "+result);
 save();if(typeof renderHUD==="function")renderHUD();
 showModal(detention?"今晚的禁闭":"半小时的校医院",
  "<p class='lead'>"+esc(line)+"</p><p class='small'>"+(detention?"这是第 "+count+" 次被抓。完整剧场已看完，今晚用短日志一笔带过。":"这是第 "+count+" 次进校医院。完整剧场已看完，这次不再重复长剧情。")+"</p>"+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='closeModal()'>合上日记</button></div>");
}

/* ---------- 剧场触发 ---------- */
function trigger(kind,reason){
 if(!ensure())return;
 const isD=kind==="detention",pool=isD?DETENTION:INFIRMARY,seen=S.flags.campusSeen[kind];
 const count=(S.flags.campusCount[kind]||0)+1;
 S.flags.campusCount[kind]=count;
 S.flags.campusLast[kind]=S.day||0;
 /* 第 3 次、第 5 次及以后，或池子已看光 → 轻量短日志 */
 const left=pool.filter(function(x){return seen.indexOf(x.id)<0});
 if(count>=3&&count%2===1||!left.length||count>=5){
  shortLog(kind,count);return;
 }
 const t=left[Math.floor(Math.random()*left.length)];
 seen.push(t.id);
 const prefix=(isD?DET_PREFIX:INF_PREFIX)[count]||"";
 let h="";
 if(prefix)h+="<p class='lead' style='color:#8a3a2a'>"+esc(prefix)+"</p>";
 h+="<p class='lead'>"+t.text+"</p>";
 h+="<p class='small'>"+(reason?esc(reason)+"<br>":"")+"监工 / 场合："+esc(t.sup)+" ｜ 这是第 "+count+" 次"+(isD?"被抓关禁闭":"住进校医院")+"。</p>";
 h+="<div class='th-opts'>";
 t.opts.forEach(function(o,i){
  h+="<button class='choice' onclick='HWCampusTheater.choose(\""+kind+"\",\""+t.id+"\","+i+")'>"+esc(o.label)+"</button>";
 });
 h+="</div>";
 showModal((isD?"禁闭 · ":"校医院 · ")+t.title,h);
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("th-modal");
 save();
}
function choose(kind,id,index){
 if(!ensure())return;
 const pool=kind==="detention"?DETENTION:INFIRMARY;
 const t=pool.find(function(x){return x.id===id}),o=t&&t.opts[index];if(!o)return;
 let ok=true,result=o.result||"",fx=(o.fx||[]).slice();
 let item=o.item,clueName=o.clue,rel=o.rel,relDelta=o.relDelta||0,flag=o.flag;
 if(o.check!==undefined){
  ok=chance(o.check);
  result=ok?(o.ok||""):(o.bad||"");
  fx=fx.concat(ok?(o.okFx||[]):(o.badFx||[]));
  if(ok&&o.okItem)item=o.okItem;
  if(ok&&o.okClue)clueName=o.okClue;
  if(!ok&&o.badFlag)flag=o.badFlag;
 }
 if(o.randomItem&&chance(0.5))item="赛琳娜的书签";
 if(o.randomRel)rel=o.randomRel;
 if(o.rel==="randomFriend"||o.rel==="randomVisitor"){
  const friends=["toby","barnaby","hannah","evelyn","violet","phoebe","nora"];
  rel=pick(friends);
 }
 if(o.relDelta)relDelta=o.relDelta;
 fxApply(fx);
 if(item)addItem(item);
 if(clueName)clue(clueName);
 if(rel)rel_(rel,relDelta);
 if(flag)S.flags[flag]=true;
 if(o.spend&&typeof spendTime==="function")spendTime(o.spend);
 journal(kind==="detention"?"禁闭":"校医院",t.title+"："+result+(fx.length?"（"+fxText(fx)+"）":""));
 save();if(typeof renderHUD==="function")renderHUD();
 showModal((kind==="detention"?"禁闭 · ":"校医院 · ")+t.title+" · 结果",
  "<p class='lead'>"+esc(result)+"</p>"+(fx.length?"<p>"+esc(fxText(fx))+"</p>":"")+
  (item?"<p>获得物品：<b>"+esc(item)+"</b></p>":"")+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='closeModal()'>合上这一页</button></div>");
}
/* 避免与上方 rel() 函数同名冲突：好感操作统一走 rel_ */
function rel_(id,d){
 const cur=(S.relations[id]||0);
 S.relations[id]=Math.max(0,Math.min(100,cur+d));
 S.flags["met_"+id]=true;
}

/* ---------- 剧场图鉴 ---------- */
function codex(){
 if(!ensure())return;
 const sd=S.flags.campusSeen.detention,si=S.flags.campusSeen.infirmary;
 const cd=S.flags.campusCount.detention||0,ci=S.flags.campusCount.infirmary||0;
 let h="<p class='lead'>你已经数不清自己被抓多少次了。城堡记得，管理员也记得。</p>";
 h+="<div class='th-stat'>关禁闭 <b>"+cd+"</b> 次 ｜ 完整剧场 <b>"+sd.length+" / "+DETENTION.length+"</b> ｜ 校医院 <b>"+ci+"</b> 次 ｜ 完整剧场 <b>"+si.length+" / "+INFIRMARY.length+"</b></div>";
 h+="<p class='small'>看过的完整剧场不会重播。第 3 次及以后改用随机短日志；第 5 次起管理员和校医会认出你。</p>";
 h+="<div class='th-list'><b>禁闭</b><br>"+DETENTION.map(function(t){return (sd.indexOf(t.id)>=0?"✓ ":"○ ")+t.title}).join("<br>")+"</div>";
 h+="<div class='th-list'><b>校医院</b><br>"+INFIRMARY.map(function(t){return (si.indexOf(t.id)>=0?"✓ ":"○ ")+t.title}).join("<br>")+"</div>";
 h+="<p class='small' style='margin-top:10px'>想回顾某一段时，可直接点下面按钮重看（不会重复发奖励）。</p>";
 h+="<div style='margin-top:8px'>";
 DETENTION.concat(INFIRMARY).forEach(function(t){
  const k=DETENTION.indexOf(t)>=0?"detention":"infirmary";
  if((k==="detention"?sd:si).indexOf(t.id)>=0)h+="<button class='btn ghost sm' style='margin:3px' onclick='HWCampusTheater.replay(\""+k+"\",\""+t.id+"\")'>"+esc(t.title)+"</button>";
 });
 h+="</div><div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>";
 showModal("禁闭与校医院 · 剧场图鉴",h);
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("th-modal");
}
function replay(kind,id){
 const pool=kind==="detention"?DETENTION:INFIRMARY,t=pool.find(function(x){return x.id===id});if(!t)return;
 showModal((kind==="detention"?"禁闭 · ":"校医院 · ")+t.title+"（回顾）",
  "<p class='small'>这只是回顾，不会再次发放奖励。</p><p class='lead'>"+t.text+"</p>"+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusTheater.codex()'>← 返回图鉴</button></div>");
}

/* ---------- 挂接：魔药炸锅 ---------- */
function wrapPotion(){
 if(typeof window.potionFinish!=="function"||window.potionFinish.__thPotion)return;
 const old=window.potionFinish;
 const wrapped=function(){
  const before=(S&&S.potionBook)?JSON.stringify(S.potionBook):"";
  const r=old.apply(this,arguments);
  try{
   const after=(S&&S.potionBook)?JSON.stringify(S.potionBook):"";
   if(after!==before&&window.HWCampusPeople&&typeof window.HWCampusPeople.open==="function"){
    /* 只在实际结算出「失败」成绩时触发；用 toast 文本无法可靠读取，改用分数快照 */
   }
  }catch(e){HWSoft.warn("campus-theater",e)}
  return r;
 };
 wrapped.__thPotion=true;window.potionFinish=wrapped;
}
/* 更可靠：直接检测魔药弹窗结果里的「失败」字样（核心 potionFinish 不改，包装 showModal 一次性观察） */
function wrapPotionResult(){
 if(typeof window.showModal!=="function"||window.showModal.__thPotionResult)return;
 const old=window.showModal;
 const wrapped=function(title,html){
  const r=old.apply(this,arguments);
  try{
   /* 魔药课做砸只是成绩不好，不该直接关禁闭：禁闭留给夜游违纪，魔药失败已由课程本身结算（体力 -5、成绩差）。
      保留这个观察器但不触发禁闭，避免误伤已有的夜游禁闭链路。 */
   if(false&&String(title||"").indexOf("魔药")>=0&&String(html||"").indexOf("失败")>=0&&window.HWCampusTheater&&!window.__thPotionDirect){
    setTimeout(function(){window.HWCampusTheater.detention("魔药课把坩埚煮炸了，布莱克伍德教授点了你的名字。")},80);
   }
  }catch(e){HWSoft.warn("campus-theater",e)}
  return r;
 };
 wrapped.__thPotionResult=true;window.showModal=wrapped;
}

/* ---------- 挂接：夜游被抓 ---------- */
function wrapNightCatch(){
 if(typeof window.HWStorylets!=="object"||!window.HWStorylets||window.HWStorylets.__thNight)return;
 const api=window.HWStorylets;
 /* 事件结果弹窗出现且本次 fx 带 night_patrol_caught 时，延迟接一段禁闭剧场 */
 const old=window.showModal;
 if(!old||old.__thNightWatcher)return;
 const watcher=function(title,html){
  const r=old.apply(this,arguments);
  try{
   if(String(title||"").indexOf("结果")>=0&&String(html||"").indexOf("被抓")>=0&&window.HWCampusTheater){
    if(!window.__thNightPending){
     window.__thNightPending=true;
     setTimeout(function(){window.__thNightPending=false;window.HWCampusTheater.detention("夜游时被巡夜抓住，记了名字。")},120);
    }
   }
  }catch(e){HWSoft.warn("campus-theater",e)}
  return r;
 };
 watcher.__thNightWatcher=true;window.showModal=watcher;
 api.__thNight=true;
}

/* ---------- 挂接：决斗落败 → 校医院 ---------- */
function wrapBattleInfirmary(){
 if(typeof window.battleFinish!=="function"||window.battleFinish.__thInfirmary)return;
 const old=window.battleFinish;
 const wrapped=function(){
  let lost=false;
  try{lost=!!(window.battle&&window.battle.win===false)}catch(e){HWSoft.warn("campus-theater",e)}
  const r=old.apply(this,arguments);
  /* 大粪蛋已经脱身时不再送医院 */
  if(lost&&!window.__cpDungUsed&&window.HWCampusTheater){
   setTimeout(function(){window.HWCampusTheater.infirmary("决斗落败后，你被送去了校医院。")},220);
  }
  return r;
 };
 wrapped.__thInfirmary=true;window.battleFinish=wrapped;
}

function style(){
 if(document.getElementById("thStyle"))return;
 const s=document.createElement("style");s.id="thStyle";s.textContent=[
  ".modal.th-modal{max-width:min(680px,94vw);max-height:82vh}",
  ".th-opts{margin-top:12px;display:flex;flex-direction:column;gap:7px}",
  ".th-stat{padding:8px 10px;border:1px solid rgba(109,74,37,.3);border-radius:5px;margin:10px 0;color:#4a3420}",
  ".th-list{padding:8px 12px;border:1px solid rgba(109,74,37,.3);border-radius:5px;margin:8px 0;background:rgba(255,250,232,.45);font-size:13px;line-height:1.9;color:#4a3420;max-height:170px;overflow:auto}"
 ].join("\n");
 document.head.appendChild(s);
}

style();wrapPotion();wrapPotionResult();wrapNightCatch();wrapBattleInfirmary();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){wrapPotion();wrapPotionResult();wrapNightCatch();wrapBattleInfirmary()});

window.HWCampusTheater={
 detention:function(reason){trigger("detention",reason)},
 infirmary:function(reason){trigger("infirmary",reason)},
 choose:choose,codex:codex,replay:replay,
 detentionPool:DETENTION,infirmaryPool:INFIRMARY,
 shortPools:{work:D_WORK,inter:D_INTER,ill:I_ILL,care:I_INTER},
 test:function(){
  return DETENTION.length===8&&INFIRMARY.length===5&&
   D_WORK.length>=5&&D_INTER.length>=5&&I_ILL.length>=4&&I_INTER.length>=4&&
   typeof window.HWCampusTheater.detention==="function"&&
   typeof window.HWCampusTheater.infirmary==="function"&&!!document.getElementById("thStyle");
 }
};
})();
