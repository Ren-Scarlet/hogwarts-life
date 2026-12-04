/* Hogwarts Life · 选择回响与节庆对话（纯增量）
 * 1) 人物志高光选项会被记住：当时替她保守的秘密、做出的选择，之后闲谈、档案与对话里会回响。
 * 2) 每个角色有生日，学年里有节日；当天有专属对话与一次赠礼提示。
 * 只写入自己的 flag 命名空间，不改任何既有数值、文本与检定。
 */
(function(){
"use strict";
if(window.__hwEchoLoaded)return;
window.__hwEchoLoaded=true;

function st(){return typeof S!=="undefined"&&S?S:(window.S||null)}
function ensure(){
  const s=st();if(!s)return null;
  if(!s.flags||typeof s.flags!=="object"||Array.isArray(s.flags))s.flags={};
  if(!s.flags.echoChoices||typeof s.flags.echoChoices!=="object"||Array.isArray(s.flags.echoChoices))s.flags.echoChoices={};
  return s;
}
function yDay(){try{return typeof window.yearDay==="function"?window.yearDay():((st()||{}).day||1)}catch(e){return (st()||{}).day||1}}
function cname(id){return window.HWCharacterLore&&window.HWCharacterLore.charName?window.HWCharacterLore.charName(id):id}

/* 高光两条分支各自留下的回响。secret=true 表示「替她守住秘密」那一支。 */
const ECHO={
 evelyn:[
  {secret:true,text:"那场暴雨之后，她再没在任何人面前逞过强说“棚子臭”。后来只要晚上走廊暗下来或外面起雷，她总会神不知鬼不觉地挪到离你手肘半步远的地方，嘴上照旧大声聊着明天球场训练的事。"},
  {text:"那晚你用飞来咒替她抓回了护腕。往后每次练球刮风下雨，她总先把那只磨损的旧护腕往你手腕上比一比，嘀咕一句「比你袖口结实多了，拿着垫手」。"}
 ],
 erin:[
  {text:"从那晚打满十回合起，决斗室练习时只要对上难缠的对手，她发招前总会先用余光扫一眼你的站位——不再像开学那会儿一样只知道闷头硬撞。"},
  {secret:true,text:"你拿走她魔杖让她回去睡觉那晚的事，她一个字没对外提。只是几天后你借她笔记本对笔记时，发现正反两面写得密密麻麻的页边上，专门给你留出了两行空白注解。"}
 ],
 selena:[
  {secret:true,text:"找回银线手稿后，堂姐的事你们谁都没再翻出来提。隔三岔五的周五晚上，你的课桌左上角就会“恰好”压着一份改完批注的提纲，上面用极细的红墨水标着几处重音记号。"},
  {text:"你差点冲回公共休息室替她掀桌子的事，赛琳娜嘴上整整念叨了你三天太莽撞，可下回图书馆有人故意占着你要的书不让时，她第一个合上笔帽站起来帮腔。"}
 ],
 phoebe:[
  {secret:true,text:"那个被你拧直的铜花洒头，她再也没拿去乱改装了，直接当宝贝摆在工作台最中间，谁问起来就嘿嘿一笑说「这是防炸纪念碑」。"},
  {text:"靠在你肩上喘过那口气之后，每回她又从锅炉或温室里摸出什么冒烟的新玩意，第一个塞进你怀里的永远是她自己刚擦过灰的初号机。"}
 ],
 vera:[
  {secret:true,text:"图书馆隔间那五分钟的失控，外头一个人也没听说。一周后你翻开自己的古代魔文课本，书签的位置夹进了一片干得平整的银杏叶，叶柄剪得齐齐整整。"},
  {text:"自打那杯热茶喝完，维拉虽然还是不爱凑进吵闹的礼堂，却隔三岔五会端着笔记坐到你身旁晒太阳，冷不丁丢过来一句她自己没想通的疑问。"}
 ],
 hannah:[
  {secret:true,text:"灶台边哭完那一场之后，她烤焦边角时再也不会慌里慌张满屋子鞠躬说对不起——她会先扭头看一眼你的嘴角，再小声问一句「是不是又放多盐了」。"},
  {text:"那盘只够你们俩吃的曲奇彻底打开了开关。后来她那本沾满黄油印子的手写食谱最后一页，专门画了个歪歪扭扭的小五角星写着你的名字，说好绝不给外人试吃。"}
 ],
 nora:[
  {text:"那排靠【修复如初】保下来的幼苗后来长成了整座温室最壮实的一排，诺拉每次经过温室走廊都忍不住摸摸叶子，顺手把兜里最甜的一颗薄荷糖剥开塞给你。"},
  {secret:true,text:"陪她在寒夜守着热水壶的经历她记了很久。后来但凡遇到难办的魔药考核或者禁林异变，她嘴上不说，脚步总是下意识先往你站着的那一侧靠。"}
 ],
 violet:[
  {secret:true,text:"那本套着变形术假封皮的杂志传了一整学期也没穿帮。每回卡文迪许庄园又寄来令人头疼的长信后，她就会冷着脸把刚搞到的新一期往你桌肚里一塞，扭头走掉。"},
  {secret:true,text:"你反锁上门陪她分零食那天的事，被她死死藏进了书袋最深处。只是后来翻开她借给你的漫画扉页时，角落里用极淡的银墨水添了一行小字：「全校只有一个笨蛋见过我不体面的样子，……还好是她。」"}
 ],
 serina:[
  {text:"霍格莫德那顿预支的下午茶，她记到了三年级开学第一周。自此每次两学院之间刚冒出点风吹草动，她端起红茶前总会先偏头问你一句：「你觉得这次谁先沉不住气？」"},
  {secret:true,text:"那晚说破的那些家族心思，你守口如瓶。后来斯莱特林那帮长辈的流言还没传出地牢，瑟琳娜的纸条就已经提前半天压进了你的书里。"}
 ],
 chloe:[
  {secret:true,text:"猪头酒吧后巷替她圆的那场谎，你一句也没追问报告里写了什么。可后来她寄回巴黎的信被她随手念给你听了一句——里面写着：「苏格兰的雪冷极了，幸好有个小女巫连理由都不问就敢替我挡在前面。」"},
  {text:"自打那天你在巷口举着魔杖守着之后，每逢周末大雪天色擦黑，三把扫帚门口的路灯下总能看见她拢着淡蓝色斗篷在等你顺路。"}
 ],
 gwen:[
  {secret:true,text:"那杯凉透的黑咖啡后来再没出现在楼梯台阶上。倒是你熬夜背咒语背到打瞌睡的时候，桌上总会多出几颗包在纸巾里的柠檬硬糖，糖纸上压着她一贯工整的字条。"},
  {text:"帮她填完巡逻表那晚之后，她虽然嘴上依然拿校规卡人卡得死紧，可奇怪的是，晚上十一点以后她巡查楼梯的脚步声，总会在经过你所在的那层走廊时放慢半分钟。"}
 ],
 ophelia:[
  {text:"补刻回画框名字以后，她经常赤着脚蹲在走廊尽头跟那幅恢复清晰的画像小声说话；有天她塞给你一张撕下来的笔记本边角，上面画着两只一蓝一黄的歪袜子，旁边写着「记住不许忘」。"},
  {secret:true,text:"那天陪她在冷地板上吃糊吐司的荒唐事谁也不知道。只是在后面无数个被模糊预兆吵得睡不着的夜里，她总爱跑到走廊尽头找你问一个再寻常不过的问题——比如明天早饭想喝南瓜汁还是热牛奶。"}
 ]
};
const KIND={};Object.keys(ECHO).forEach(id=>{ECHO[id].forEach((e,i)=>{KIND[id+":"+i]=!!e.secret})});

/* ---------- 真实日历 ----------
   学年从 9 月 1 日开始，一个学年日约合五个自然日；55 天覆盖 9 月到次年 5 月底。
   生日与节庆都用真实月日，不再出现「第 4 天」这种假日期。 */
const MONTH_LEN=[31,28,31,30,31,30,31,31,30,31,30,31];
function dayToReal(day){
  let n=(Math.max(1,Number(day)||1)-1)*5,m=9,d=1;
  while(n>0){const left=MONTH_LEN[m-1]-d+1;if(n<left){d+=n;break}n-=left;d=1;m=m%12+1}
  return {m:m,d:d,text:m+"月"+d+"日"};
}
function realToDay(m,d){
  let n=0,mm=9,dd=1;
  while(!(mm===m&&dd===d)&&n<400){n++;dd++;if(dd>MONTH_LEN[mm-1]){dd=1;mm=mm%12+1}}
  return Math.floor(n/5)+1;
}
function realLabel(v){return typeof v==="string"?v:(v.m+"月"+v.d+"日")}

/* 真实生日（月/日），避开万圣与圣诞 */
const BIRTH_REAL={hannah:"9月6日",evelyn:"10月12日",nora:"11月3日",erin:"12月9日",violet:"1月18日",
  selena:"2月7日",serina:"3月2日",phoebe:"3月26日",chloe:"4月14日",vera:"5月8日",gwen:"5月22日",ophelia:"6月1日"};
/* 兼容旧接口：HWEcho.birth 保留 id→学年日，实时由真实日期反算 */
const BIRTH={};Object.keys(BIRTH_REAL).forEach(id=>{const p=BIRTH_REAL[id].match(/(\d+)月(\d+)日/);BIRTH[id]=realToDay(Number(p[1]),Number(p[2]))});
/* 当天来找她时说的专属生日短对话（不带角色名前缀，由 installChatterEcho 统一加） */
const BIRTHLINE={
 hannah:"（一大早端着个歪歪扭扭但这次彻底烤熟了的小纸杯蛋糕站在礼堂门口，脸颊红扑扑的）「今天……其实是我生日！我偷偷用了厨房最大的模具，第一块留给你——快咬一口看看有没有夹生！」",
 evelyn:"（把一袋快化掉的滋滋蜜蜂糖拍进你手里，咧嘴大笑）「今天我生日！哥哥居然破天荒寄了双新飞行手套过来！待会儿下课别走啊，陪我去球场溜两圈，请你吃糖！」",
 nora:"（在温室墙角递给你一小束包着湿苔藓、散发清香的淡蓝小花）「今天家里寄了草药茶包过来……顺便祝我生日快乐？别送什么贵东西了，晚上跟我去温室把那几株夜光花换个盆就当送礼啦。」",
 erin:"（把手里切得极其工整的两块烤面包推到你面前，语气平静却嘴角微扬）「今天我生日。我妈从伦敦寄了手工果酱过来，涂上去尝尝——吃完跟我去决斗室再练十组步法，就当庆祝了。」",
 violet:"（在走廊没人处冷着脸塞给你一张折叠四次的精致糖果包装纸）「别张扬。家里办那种无聊茶会办得我脑仁疼，这是我从庄园礼物堆里挑出来最不甜腻的一块太妃糖——拿去，算本小姐赏你的。」",
 selena:"（抱着书冷不丁把一盒新削好的羽毛笔往你桌上一放，眼神盯着墙角）「今天生日家里送了太多用不完的文具。拿一支去用，省得你天天拿那个劈叉的破笔尖在我面前写出像毛毛虫一样的字。」",
 serina:"（在庭院石桌旁优雅地替你倒了一杯刚沏好的伯爵红茶）「今天是我生日，刚好收到了两罐不错的新茶。难得下午没课，坐下来陪我浪费半小时吧——这次不谈情报。」",
 phoebe:"（头顶插着两根五颜六色的羽毛笑嘻嘻冲过来）「猜猜今天什么日子？！我生日！我刚试着用糖霜和爆竹粉做了个不会炸的生日小礼花——喂别跑啊，这次真不会把头发烧焦的！」",
 chloe:"（从袖子里摸出两块包装精美的巴黎杏仁马卡龙，自然地把草莓味那颗递到你嘴边）「Joyeux anniversaire……嗯，今天算我的生日哦，小女巫？在英国没法回巴黎切大蛋糕，陪我去三把扫帚喝两杯热的，就算你的生日礼物啦。」",
 vera:"（在图书馆阳光落下的窗口抬头看你一眼，难得合上书页递过来一颗薄荷硬糖）「今天刚好满岁数，家里姑妈寄了一大罐这种糖。我吃不完，也懒得应付其他人……分你一半。」",
 gwen:"（揉着发酸的肩膀坐在楼梯侧廊，接过你递的糖时愣了半秒才轻轻笑出声）「连我自己都差点忘了今天是生日……名册写得太满了。谢了，等今晚最后一遍查完寝，咱们去厨房顺两块苹果派吧。」",
 ophelia:"（赤着脚站在夕阳落下的走廊边，把一枚用干草编的小戒指套在你小指上）「今天风吹起来特别暖和，好像是我出生的日子呢。……其实不用祝我什么大愿望，能像今天这样一起晒着太阳发一会儿呆就挺好啦。」"
};
const FEST={
 8:{n:"万圣节晚宴",i:"🎃",text:[
   "旁白｜礼堂头顶盘旋着上千只振翅的黑蝙蝠，数百个裂开大嘴哈哈大笑的巨型南瓜灯在餐桌上空缓缓打转，面包篮里还偷偷掺了几颗一咬就咯咯乱跳的魔药糖。",
   "伊芙琳｜（手里抓着一根烤鸡腿朝黑湖窗外抬了抬下巴，笑得一脸挑衅）「看见外头那片黑水没？今晚谁要是敢一个人走到黑湖边上数完十秒再回来，我包她明天一整天的早饭！」",
   "皮皮鬼｜（倒挂在蜡烛吊灯上突然甩下一团湿哒哒的南瓜泥砸进盘子，尖着嗓子狂笑）「吃吧吃吧！小心把自己的门牙粘在糖浆里哟——！」",
   "伊芙琳｜（差点被溅了一脸汤，猛地抓起勺子气急败坏）「皮皮鬼你别跑！老娘非拿扫帚把你从吊灯上捅下来！」"
  ],ids:["evelyn","pipsqueak"]},
 11:{n:"圣诞夜",i:"🎄",text:[
   "旁白｜礼堂角落十二棵挂满冰晶和金色小铃铛的枞树高得快要挨着施了魔法的天花板，大雪簌簌敲打着彩绘高窗。",
   "维奥莱特｜（把一只墨绿色丝绒方盒轻轻推过桌面，眼神固执地盯着桌上的银烛台，耳朵尖却有点发红）「看什么。庄园那边每年年底都要采买一堆过剩的节日礼盒，堆在家里占地方，顺手拿一只出来免得碍眼。……护手霜冬天记得涂，别让风把手指吹得像枯树枝一样难看。」",
   "汉娜｜（从旁边探出头来，双手捧着一个系着红丝带的布包笑得眼睛弯弯的）「那我也凑个热闹！这次的姜饼人我真的只按厨房奶奶说的加了一点点肉桂粉，趁热咬一口试试嘛——还有，圣诞快乐！」"
  ],ids:["violet","hannah"]},
 20:{n:"春日游园会",i:"🌸",text:[
   "旁白｜难得放晴的草坪上支起了五颜六色的摊位和彩旗，菲比拼装的“自动奶油喷泉”正在草地中央“噗噜噗噜”往外狂吐甜泡沫。",
   "菲比｜（举着一把糊满白奶油的木勺，头发上还顶着一朵草莓沫，朝你拼命挥手）「快接住快接住！这玩意儿的阀门比我想象中松了那么一丁点——不过味道绝对超棒，我保证今天肯定不会喷到高年级学姐脸上！……大概吧！」",
   "诺拉｜（笑着蹲在摊位边，手里拿着两块干净湿毛巾和一瓶止痒草药水随时待命）「话别说太满啊菲比，上回也是这么讲的，结果奶油糊住了半个草药盆……给，先把这块没沾草屑的毛巾拿着擦手，小心别踩进泥坑。」"
  ],ids:["phoebe","nora"]},
 33:{n:"情谊赠礼日",i:"💌",text:[
   "旁白｜猫头鹰棚屋今天从一早就扑棱棱闹个不停，整条走廊里到处都是抱着用麻绳歪歪扭扭捆着的小纸盒的学生。",
   "赛琳娜｜（飞快把一卷用蓝丝带捆紧的羊皮纸星图塞进你书包夹层，语速比平时快了一倍，眼神根本没敢往你脸上停）「拿好，手别松。上周看你画星座连猎户座腰带的角度都歪了三度，拿这张标准的回去对照着改。……看什么？收进去！别让墨水蹭花了。」",
   "艾琳｜（走过来把一小包牛皮纸裹得方方正正的东西直接拍进你另一只手心，言简意赅）「自家晒的干苹果片，不甜腻，练完魔咒垫肚子正好。别弄丢了。」"
  ],ids:["selena","erin"]},
 50:{n:"学年尾声",i:"🕯️",text:[
   "旁白｜大礼堂长桌上的烛火比平时显得柔和许多，高年级学生已经开始拖着刻满碰撞痕迹的旧皮箱走下楼梯，空气里混着淡淡的夏草味和离别的喧闹。",
   "格温｜（合上那本磨旧了边角的巡夜名册，难得没有急着转身离开，倚在石柱边冲你微不可察地抬了抬下巴）「这学期总算没闹出更大的乱子，辛苦了。……趁天还没彻底黑透再去礼堂吃点热的吧，剩下的走廊这几天我来兜底。」",
   "奥菲莉娅｜（光着脚丫拎着一只鞋子从窗台边慢悠悠走过来，把一片夹在书里的四叶草放进你掌心）「楼梯今天安静了不少呢。……收拾箱子的时候别忘了把发带和旧笔记都检查一遍哦，九月回来时，钟楼的风还会吹过来的。」"
  ],ids:["gwen","ophelia"]}
};
/* 节庆按真实日期。FEST 的键是真实日期反算的学年日，仍可按 yDay() 直接取。 */
function festDay(m,d){return realToDay(m,d)}
const FEST_KEYS=[
  {m:10,d:31,key:festDay(10,31)},
  {m:12,d:25,key:festDay(12,25)},
  {m:4,d:1,key:festDay(4,1)},
  {m:2,d:14,key:festDay(2,14)},
  {m:5,d:29,key:festDay(5,29)}
];
/* 把旧键上的节庆文本迁移到真实日期对应的学年日，保证 FEST 与 FEST_KEYS 同源 */
(function migrateFestivalKeys(){
  const oldKeys=Object.keys(FEST).map(Number).sort((a,b)=>a-b);
  FEST_KEYS.forEach((f,i)=>{
    const src=FEST[oldKeys[i]];
    if(src&&FEST[f.key]===undefined)FEST[f.key]=src;
    if(src&&f.key!==oldKeys[i])delete FEST[oldKeys[i]];
  });
})();
function todayFestival(){const d=yDay();return FEST[d]||null}
function birthdayToday(){const d=yDay();return Object.keys(BIRTH).filter(id=>BIRTH[id]===d)}

/* 记录选择：包住人物志的高光选择，不改它的检定、奖励与文本 */
function installEchoChoice(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.chooseHighlight!=="function"||api.chooseHighlight.__echoWrapped)return;
  const old=api.chooseHighlight;
  function wrapped(id,index){
    const s=ensure();
    if(s&&!s.flags["lore_hl_"+id]&&ECHO[id]&&ECHO[id][index]){
      s.flags.echoChoices[id]={index:index,day:s.day||1,year:s.year||1,secret:!!ECHO[id][index].secret};
      if(typeof saveGame==="function")saveGame();
    }
    return old.apply(this,arguments);
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("character-echoes",e)}});
  wrapped.__echoWrapped=true;
  api.chooseHighlight=wrapped;
}

/* 高光之后，闲谈里会自然回响起那次选择 */
function installChatterEcho(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.chatterFor!=="function"||api.__echoChatter)return;
  const old=api.chatterFor;
  function wrapped(id){
    const list=old.apply(this,arguments).slice();
    const s=st(),pick=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
    if(pick&&ECHO[id]&&ECHO[id][pick.index]){
      list.unshift(cname(id)+"｜"+ECHO[id][pick.index].text);
    }
    const bd=birthdayToday();
    if(bd.indexOf(id)>=0){
      const line=BIRTHLINE[id]||"（接过你递来的小礼物，愣了一下）「今天是……我的生日？你居然记得。谢谢你，我真的，很开心。」";
      list.unshift(cname(id)+"｜"+line);
    }
    return list;
  }
  wrapped.__echoChatter=true;
  api.chatterFor=wrapped;
}

/* 档案里追加「回响」小节与节庆入口 */
function installProfileEcho(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.profileHtml!=="function"||api.__echoProfile)return;
  const old=api.profileHtml;
  function wrapped(id){
    let html=old.apply(this,arguments)||"";
    const s=st(),pick=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
    if(pick&&ECHO[id]&&ECHO[id][pick.index]){
      html+="<div class='rule'></div><p class='small' style='color:var(--gold)'>◇ 你们之间的回响 · 第"+pick.year+"学年第"+pick.day+"天</p>"+
        "<p class='small'>"+ECHO[id][pick.index].text+"</p>";
    }
    if(BIRTH_REAL[id])html+="<p class='small' style='margin-top:6px;opacity:.75'>生日："+BIRTH_REAL[id]+" · 当天来找她会有专属对话。</p>";
    return html;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("character-echoes",e)}});
  wrapped.__echoProfile=true;
  api.profileHtml=wrapped;
}

/* 新一天：节庆或生日当天给一次提示（不弹窗、不打断流程） */
function installDayNotice(){
  if(typeof window.newDay!=="function"||window.newDay.__echoDay)return;
  const old=window.newDay;
  function wrapped(){
    const r=old.apply(this,arguments);
    try{
      const s=st();if(!s||!s.house)return r;
      const key=(s.year||1)+"-"+yDay();
      s.flags.echoNoticed=s.flags.echoNoticed||{};
      if(s.flags.echoNoticed[key])return r;
      const f=todayFestival(),bd=birthdayToday();
      if(f){
        s.flags.echoNoticed[key]=true;
        if(typeof addJournal==="function")addJournal("节庆",f.i+" "+f.n+"。今天去找伙伴，会听到不一样的对话。");
        if(typeof toast==="function")toast(f.i+" "+f.n+" · 今天有专属对话");
      }else if(bd.length){
        s.flags.echoNoticed[key]=true;
        const nm=bd.map(cname).join("、");
        if(typeof addJournal==="function")addJournal("生日","今天是 "+nm+" 的生日。记得去找她说句话。");
        if(typeof toast==="function")toast("🎂 今天是 "+nm+" 的生日");
      }
      if(typeof saveGame==="function")saveGame();
    }catch(e){HWSoft.warn("character-echoes",e)}
    return r;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("character-echoes",e)}});
  wrapped.__echoDay=true;window.newDay=wrapped;
}

function openFestivalBook(){
  const s=st();if(!s){if(window.showModal)window.showModal("节庆","<p class='lead'>先开始游戏吧。</p>");return}
  const d=yDay(),f=FEST[d],bd=birthdayToday();
  let html="<p class='lead'>生日和节日不是任务，只是记得。记得一个人的日子，她会记很久。</p><div class='rule'></div>";
  if(f){
    html+="<p class='lead' style='color:var(--gold)'>"+f.i+" 今天 · "+f.n+"</p>"+
      f.text.map(x=>{const i=x.indexOf("｜");return i<0?"<p>"+x+"</p>":"<p><b style='color:#8a5a2b'>"+x.slice(0,i)+"：</b>"+x.slice(i+1)+"</p>"}).join("")+"<div class='rule'></div>";
  }
  if(bd.length)html+="<p class='lead' style='color:var(--gold)'>🎂 今天生日 · "+bd.map(cname).join("、")+"</p><p class='small'>去找她聊天，会收到一句只对你说的祝福。</p><div class='rule'></div>";
  if(!f&&!bd.length)html+="<p class='small'>今天没有节庆。下面看看接下来谁要过生日——记住日子，比送什么更重要。</p><div class='rule'></div>";
  html+="<p class='small' style='letter-spacing:1px;color:var(--gold)'>学年节庆表</p>";
  FEST_KEYS.slice().sort((a,b)=>a.key-b.key).forEach(f=>{
    const e=FEST[f.key],done=f.key<d,now=f.key===d,label=f.m+"月"+f.d+"日";
    html+="<div style='display:flex;gap:8px;padding:6px 2px;border-bottom:1px dashed var(--line);font-size:11px;opacity:"+(done?.62:1)+"'><span style='width:62px;color:"+(now?"#c9a227":"#9a7850")+"'>"+label+"</span><span>"+e.i+" "+e.n+"</span>"+(now?"<span style='margin-left:auto;color:#c9a227'>今天</span>":done?"<span style='margin-left:auto'>已过</span>":"")+"</div>";
  });
  html+="<p class='small' style='margin-top:12px;letter-spacing:1px;color:var(--gold)'>伙伴生日</p><div style='display:flex;flex-wrap:wrap;gap:6px;margin-top:6px'>";
  Object.keys(BIRTH_REAL).sort((a,b)=>BIRTH[a]-BIRTH[b]).forEach(id=>{
    const day=BIRTH[id],now=day===d,done=day<d;
    html+="<span style='padding:5px 8px;border:1px solid "+(now?"#c9a227":"var(--line)")+";border-radius:12px;font-size:10px;opacity:"+(done?.6:1)+"'>"+cname(id)+" · "+BIRTH_REAL[id]+(now?" 🎂":"")+"</span>";
  });
  html+="</div>";
  if(window.showModal)window.showModal("节庆 · 生日与节日",html);
}

let navBound=false;
function bindNav(){
  const anchor=document.getElementById("bondNavButton");
  if(!anchor||document.getElementById("festivalNavButton"))return;
  const b=document.createElement("button");
  b.className="btn ghost sm";b.id="festivalNavButton";b.textContent="节庆";
  b.setAttribute("onclick","openFestivalBook()");
  anchor.insertAdjacentElement("afterend",b);
  navBound=true;
}

function install(){
  installEchoChoice();installChatterEcho();installProfileEcho();installDayNotice();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();
}
install();

window.HWEcho={
  data:ECHO,kind:KIND,birth:BIRTH,fest:FEST,
  choiceOf:function(id){const s=st();return s&&s.flags&&s.flags.echoChoices?s.flags.echoChoices[id]:null},
  echoFor:function(id){const p=this.choiceOf(id);return p&&ECHO[id]&&ECHO[id][p.index]?ECHO[id][p.index].text:""},
  secretCount:function(){const s=st();if(!s||!s.flags||!s.flags.echoChoices)return 0;
    return Object.keys(s.flags.echoChoices).filter(id=>KIND[id+":"+s.flags.echoChoices[id].index]).length},
  todayFestival:todayFestival,birthdayToday:birthdayToday,open:openFestivalBook,
  test:function(){
    return Object.keys(ECHO).length===12&&Object.keys(BIRTH).length===12&&Object.keys(FEST).length===5&&
      !!window.HWCharacterLore&&!!(window.HWCharacterLore.chooseHighlight&&window.HWCharacterLore.chooseHighlight.__echoWrapped)&&
      typeof openFestivalBook==="function";
  }
};
window.openFestivalBook=openFestivalBook;
})();
