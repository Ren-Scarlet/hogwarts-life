/* 霍格沃茨：随机人生与跑团检定系统 */
(function(){
"use strict";
if(window.__hwLifeEventsLoaded)return;
window.__hwLifeEventsLoaded=true;
const ATTRS=["energy","mana","knowledge","charm","courage"];
const NAMES={physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气"};
const STAT_TRAIT={energy:"physique",mana:"magic",knowledge:"intellect",charm:"charm",courage:"courage",insight:"intellect"};
const ORIGINS=[
 {id:"old",name:"古老巫师家族",desc:"家族有些积蓄，也有一长串需要遵守的规矩。",gold:190,mods:{intellect:1,charm:1},tags:["纯血家族"]},
 {id:"comfortable",name:"殷实的混血家庭",desc:"家里不算显赫，但父母为你的入学准备了不少。",gold:165,mods:{physique:1,intellect:1},tags:["混血"]},
 {id:"ordinary",name:"普通巫师家庭",desc:"日子平稳，父母把能给你的都攒了下来。",gold:150,mods:{courage:1,charm:1},tags:["普通家庭"]},
 {id:"muggle",name:"麻瓜出身",desc:"你第一次接触魔法世界，家里没有巫师积蓄。",gold:125,mods:{intellect:1},tags:["麻瓜出身"]},
 {id:"poor",name:"拮据的巫师家庭",desc:"家里并不宽裕，但你从小就学会精打细算。",gold:105,mods:{courage:2,physique:1},tags:["拮据"]},
 {id:"merchant",name:"商贩家庭",desc:"父母常与各种人打交道，你从小就懂得讨价还价。",gold:175,mods:{charm:2},tags:["商贩家庭"]}
];
const WAND_POOL=[
 {id:"holly",name:"冬青木 · 凤凰尾羽",trait:"在危急时刻保护他人的意志",stat:"courage"},
 {id:"hawthorn",name:"山楂木 · 龙心弦",trait:"矛盾中仍追求突破的心",stat:"charm"},
 {id:"hazel",name:"榛木 · 独角兽毛",trait:"敏锐、忠诚与稳定",stat:"energy"},
 {id:"vine",name:"葡萄藤木 · 龙心弦",trait:"对知识与未知的渴望",stat:"knowledge"},
 {id:"ash",name:"白蜡木 · 独角兽毛",trait:"坚定而不轻易改变的信念",stat:"courage"},
 {id:"cherry",name:"樱桃木 · 凤凰尾羽",trait:"强烈的魔力与自我要求",stat:"mana"},
 {id:"willow",name:"柳木 · 独角兽毛",trait:"直觉与尚未显露的潜力",stat:"mana"},
 {id:"maple",name:"枫木 · 凤凰尾羽",trait:"好奇心与探索欲",stat:"knowledge"}
];
const STATION_EVENTS=[
 {id:"lost_firstyear",title:"站台边迷路的新生",text:"一个抱着猫头鹰笼子的孩子急得快哭了。他找不到九又四分之三站台的入口，列车员已经开始催促。",opts:[
  {label:"耐心询问细节，帮他找入口",stat:"charm",dc:11,ok:"你注意到他一直盯着那面砖墙。你带他穿过屏障，他感激地塞给你一张巧克力蛙卡。",bad:"你们绕了好几圈，最后还是列车员把你们带了过去。",success:{item:"巧克力蛙卡",relation:2},fail:{energy:-2}},
  {label:"观察人群，寻找大家消失的位置",stat:"knowledge",dc:12,ok:"你很快发现了规律，带着他顺利穿过屏障。",bad:"你判断错了方向，差点撞上行李车。",success:{charm:1},fail:{energy:-3}},
  {label:"直接拉住他的行李冲向墙壁",stat:"courage",dc:13,ok:"你们成功穿过屏障，落地时都有些踉跄。",bad:"你们撞在墙边，引来一阵笑声。",success:{courage:1},fail:{charm:-1}}
 ]},
 {id:"trunk",title:"失控的行李箱",text:"一个旧行李箱突然挣脱主人，沿站台飞快滑行，眼看就要撞上一位推婴儿车的女巫。",opts:[
  {label:"用身体挡住行李箱",stat:"energy",dc:12,ok:"你咬牙顶住箱子，女巫连声道谢。",bad:"箱子把你撞倒了，但女巫及时避开。",success:{courage:2},fail:{energy:-5}},
  {label:"大声提醒并指挥周围人",stat:"charm",dc:11,ok:"几个人同时行动，行李箱被稳稳拦下。",bad:"你的提醒被汽笛声盖过，女巫自己躲开了。",success:{charm:2},fail:{charm:-1}},
  {label:"观察锁扣，用魔力压住箱子",stat:"mana",dc:14,ok:"箱子在半空停住，锁扣啪地合上。",bad:"魔力只让箱子偏了一点，最后还是撞上墙柱。",success:{mana:2},fail:{mana:-3}}
 ]},
 {id:"old_wizard",title:"认错人的老巫师",text:"一位穿着旧式长袍的老巫师把你认成了故友的孙辈，热情地塞给你一枚旧银西可。",opts:[
  {label:"坦白自己并不认识他",stat:"charm",dc:10,ok:"他笑了笑，仍把银西可留给你，还讲了一段有趣的往事。",bad:"他有些尴尬地收回硬币，匆匆离开。",success:{gold:3,charm:1},fail:{}},
  {label:"顺着话题听他讲故事",stat:"knowledge",dc:12,ok:"故事里竟提到一位失踪的魔杖匠。你记下了这个名字。",bad:"故事讲得太久，你差点错过列车。",success:{clue:"wandmaker"},fail:{energy:-2}},
  {label:"礼貌告别，赶去找车厢",stat:"energy",dc:9,ok:"你及时赶上列车。",bad:"你在人群里耽搁了一会儿，费了些力气才找到车厢。",success:{},fail:{energy:-2}}
 ]},
 {id:"frog",title:"逃跑的巧克力蛙",text:"一只巧克力蛙从纸盒里跳出来，蹦进了行李堆。它的主人急得团团转。",opts:[
  {label:"预判它下一次跳跃的位置",stat:"knowledge",dc:12,ok:"你准确抓住了它，孩子高兴地把另一张卡片送给你。",bad:"巧克力蛙从你的指尖溜走了。",success:{item:"巧克力蛙卡"},fail:{}},
  {label:"扑过去抓住它",stat:"energy",dc:13,ok:"你成功抓住了蛙，还收获了一声欢呼。",bad:"你扑了个空，膝盖磕在箱角。",success:{courage:1},fail:{energy:-3}},
  {label:"请主人用包装纸引诱它",stat:"charm",dc:10,ok:"巧克力蛙乖乖跳回盒子。",bad:"主人越着急，巧克力蛙跳得越欢。",success:{charm:1},fail:{}}
 ]},
 {id:"suitcase",title:"陌生人的求助",text:"一名年长女巫提着沉重的箱子，手边还有一只不断打喷嚏的笼子。她问你能否帮忙把箱子送到车厢。",opts:[
  {label:"主动帮她搬箱子",stat:"energy",dc:11,ok:"她送给你一小袋糖果，并祝你有个好学年。",bad:"箱子比想象中重，你累得气喘吁吁。",success:{item:"蜂蜜公爵糖果"},fail:{energy:-3}},
  {label:"先检查笼子是否安全",stat:"knowledge",dc:12,ok:"你发现笼门松了，及时替她扣好。",bad:"你没看出问题，笼子里的生物还是把羽毛弄得到处都是。",success:{knowledge:1},fail:{}}
 ]},
 {id:"ticket",title:"丢失的车票",text:"一个小男孩发现车票不见了，列车员正准备把他带去服务台。",opts:[
  {label:"帮他回忆最后一次拿出票的时间",stat:"insight",dc:12,ok:"你从他外套内袋里找到了车票。",bad:"你们没能找到车票，只好去服务台补办。",success:{charm:1},fail:{energy:-1}},
  {label:"检查座位和行李缝隙",stat:"knowledge",dc:11,ok:"车票果然卡在长椅缝里。",bad:"你翻找半天，列车员已经帮他补好了票。",success:{knowledge:1},fail:{}}
 ]},
 {id:"twins_prank",title:"双胞胎的恶作剧",text:"两个红头发的高年级学生正拿一只会喷泡沫的行李箱做实验。他们看见你，热情地问你愿不愿意帮忙测试。",opts:[
  {label:"帮他们调整魔法机关",stat:"knowledge",dc:13,ok:"机关稳定了，泡沫变成一串彩色小烟花。他们送你一颗恶作剧糖果。",bad:"箱子喷出一团泡沫，把你的头发粘成一缕。",success:{item:"泡泡糖果",knowledge:1},fail:{charm:-1}},
  {label:"提醒他们别伤到旁边的新生",stat:"charm",dc:12,ok:"他们收起了最危险的部分，还夸你有眼光。",bad:"他们笑着说你太谨慎，但还是把箱子移远了。",success:{charm:1},fail:{}}
 ]},
 {id:"famous_boy",title:"隔壁车厢的男孩",text:"你路过一节车厢，看到一个戴圆眼镜、额头有闪电形伤疤的男孩，正和红头发的朋友研究一张会动的地图。",opts:[
  {label:"礼貌地打招呼，询问地图",stat:"charm",dc:12,ok:"他们友好地让你看了一眼地图，你发现地图上有一处奇怪的空白。",bad:"他们显然不想让陌生人看见地图，你识趣地离开。",success:{charm:1,clue:"moving_map"},fail:{}},
  {label:"观察地图上的墨迹变化",stat:"knowledge",dc:15,ok:"你看出墨迹并非普通墨水，而是在回应城堡的名字。",bad:"地图突然合上，男孩警惕地把它收了起来。",success:{knowledge:2},fail:{}}
 ]},
 {id:"hermione_train",title:"寻找蟾蜍的女孩",text:"一个棕色头发的女孩挨个车厢询问有没有见过蟾蜍。她说自己叫赫敏，已经找了快半小时。",opts:[
  {label:"帮她检查行李架和座位底下",stat:"knowledge",dc:11,ok:"你在行李架后面找到了蟾蜍。赫敏松了口气，还和你聊起了变形术。",bad:"没有找到蟾蜍，但她感谢你的帮忙。",success:{knowledge:1,charm:1},fail:{energy:-1}},
  {label:"用声音和食物引它出来",stat:"charm",dc:13,ok:"蟾蜍自己从座位底下爬了出来。",bad:"车厢里的猫头鹰被吓得扑腾起来。",success:{charm:1},fail:{}}
 ]},
 {id:"slytherin_rival",title:"傲慢的新生",text:"一个铂金色头发的男孩打量着你的行李，问你来自哪个家族，还暗示有些家庭不该出现在霍格沃茨。",opts:[
  {label:"冷静地反问他凭什么评判别人",stat:"courage",dc:13,ok:"他哼了一声，没有继续挑衅。旁边的学生向你投来赞许的目光。",bad:"你的话没能压住他，争执引来了列车员。",success:{courage:2},fail:{charm:-1}},
  {label:"用机智的话题转移他的注意",stat:"charm",dc:14,ok:"你把话题引向魁地奇，他意外地认真聊了起来。",bad:"他不吃这一套，转身离开。",success:{charm:2},fail:{}}
 ]},
 {id:"sweet_cart",title:"糖果车经过",text:"推车女巫停在你的车厢门口。南瓜馅饼、巧克力蛙和滋滋蜜蜂糖摆得满满当当。",opts:[
  {label:"花 3 加隆买一份混合糖果",stat:"charm",dc:8,ok:"你和邻座分享了糖果，很快聊了起来。",bad:"你挑到了一颗味道古怪的糖，但大家都笑了。",success:{gold:-3,item:"霍格沃茨列车糖果"},fail:{gold:-3}},
  {label:"询问哪种糖果最受新生欢迎",stat:"knowledge",dc:10,ok:"女巫推荐了巧克力蛙，还多送你一张卡片。",bad:"她推荐的糖果卖完了，你只好作罢。",success:{item:"巧克力蛙卡"},fail:{}}
 ]}

];
const TRAIN_EVENTS=[
 {id:"train_lost_sketchbook",title:"座位底下的星图",text:"列车驶出伦敦后，一个黑发新生正趴在地上，试图从座椅底下够出一本硬皮素描簿。摊开的书页画着湖岸、山脊和一座旧钟楼，旁边写满了奇怪的路线标记。",opts:[
  {label:"俯身帮他把素描簿取出来",stat:"energy",dc:10,ok:"你把素描簿递给他。他叫伊莱·温特，说这是姐姐留下的旅行笔记。他邀请你一起研究那张地图。",bad:"列车恰好晃了一下，素描簿滑到了更深处。伊莱道谢后自己取了出来。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:15},item:"旧旅行星图"},fail:{}},
  {label:"观察地图，指出路线上的疑点",stat:"knowledge",dc:13,ok:"你发现图上的钟楼被标在湖岸另一侧。伊莱惊讶地看着你，随后把地图摊开与你一起研究。",bad:"你没能看出地图的问题，伊莱把本子收好，但仍感谢你愿意帮忙。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:12},clue:"train_old_map"},fail:{}},
  {label:"坐到对面，先聊聊这趟旅程",stat:"charm",dc:11,ok:"伊莱原本有些拘谨，听你聊起入学后的打算后渐渐放松。他把靠窗的位置让给你。",bad:"你们的话题没能接上，便各自望向窗外。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:10}},fail:{}},
  {label:"不打扰他，安静看窗外",stat:null,dc:0,ok:"你没有打断他的专注。过了一会儿，伊莱主动问你是否也是第一次坐这趟列车。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:5}},fail:{}}
 ]},
 {id:"train_muggle_coins",title:"口袋里的麻瓜零钱",text:"隔壁座位的女孩把几枚硬币摊在膝上，眉头越皱越紧。她听说糖果车只收巫师货币，却不知道该怎么处理手里的零钱。",opts:[
  {label:"说明自己也来自麻瓜家庭，和她一起想办法",when:{origin:"muggle"},stat:"charm",dc:10,ok:"你们发现推车女巫愿意接受少量零钱作为找零的一部分。女孩松了口气，主动和你交换了地址。",bad:"你们没能谈妥兑换方式，但她很高兴遇到一个有相似经历的人。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:15}},fail:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:7}}},
  {label:"询问推车女巫是否能帮忙兑换",stat:"charm",dc:12,ok:"推车女巫替她换开零钱，还顺手送了你们一人一块太妃糖。",bad:"推车女巫没有零钱可换，女孩把硬币重新收了起来。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:12},item:"蜂蜜太妃糖"},fail:{}},
  {label:"帮她核对硬币面额和数量",stat:"knowledge",dc:11,ok:"你们把硬币分门别类，发现其中一枚是旧纪念币。她决定把它留下作纪念。",bad:"你们没能分清所有面额，只好等到站再处理。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:10}},fail:{}}
 ]},
 {id:"train_cage_rattle",title:"不断晃动的鸟笼",text:"车厢连接处传来急促的拍翅声。一只灰羽猫头鹰的笼门没有扣紧，笼子随着列车摇晃，眼看就要从行李架边缘滑下来。旁边的新生吓得不敢动。",opts:[
  {label:"站上座椅，稳稳扶住笼子",stat:"courage",dc:13,ok:"你在笼子滑落前抓住提手。猫头鹰安静下来，笼子的主人连声道谢。",bad:"你没能及时抓稳，笼子落在座椅上，所幸没有摔坏。",success:{courage:1,relation:{id:"rowan_pike",name:"罗温·派克",init:"罗",delta:15}},fail:{energy:-2}},
  {label:"先安抚猫头鹰，再重新扣好门闩",stat:"charm",dc:12,ok:"猫头鹰停止扑腾，你趁它安静时扣紧门闩。主人送你一根脱落的灰羽作纪念。",bad:"猫头鹰受惊啄了你一下，主人赶紧把笼子抱下来。",success:{item:"灰色猫头鹰羽毛",relation:{id:"rowan_pike",name:"罗温·派克",init:"罗",delta:12}},fail:{energy:-1}},
  {label:"提醒车厢里的乘客让出通道",stat:"charm",dc:10,ok:"几名学生迅速挪开行李，主人顺利取下笼子。",bad:"大家反应慢了一拍，主人自己把笼子抱了下来。",success:{relation:{id:"rowan_pike",name:"罗温·派克",init:"罗",delta:8}},fail:{}}
 ]}
];
const DAILY_EVENTS=[
 {id:"library_whisper",scene:"library",title:"禁书区的低语",text:"书架深处传来轻微的敲击声，一本没有标题的书从高处滑出，落在你脚边。",opts:[
  {label:"仔细辨认书上的古代文字",stat:"knowledge",dc:14,ok:"你读懂了书页边缘的符号，记下一段被遗忘的校史。",bad:"文字在你眼前扭曲，书页自行合拢。",success:{knowledge:2,clue:"old_school"},fail:{mana:-2}},
  {label:"用魔力稳住不断翻动的书页",stat:"mana",dc:13,ok:"书页停了下来，夹层里掉出一枚银西可。",bad:"书页突然合上，夹住了你的手指。",success:{gold:4},fail:{energy:-2}}
 ]},
 {id:"courtyard_duel",scene:"courtyard",title:"庭院里的小型决斗",text:"两名高年级学生正在争论谁的缴械咒更精准。他们看见你，邀请你做一次友谊练习。",opts:[
  {label:"接受挑战，观察对方的起手动作",stat:"insight",dc:13,ok:"你准确判断了咒语方向，赢得一阵掌声。",bad:"你判断慢了一拍，魔杖飞到了草地上。",success:{courage:2},fail:{mana:-2}},
  {label:"用言语化解争执",stat:"charm",dc:12,ok:"两人笑了起来，邀请你下次一起练习。",bad:"他们觉得你在说教，争论继续了。",success:{charm:1},fail:{}}
 ]},
 {id:"greenhouse",scene:"classroom",title:"温室里的稀有幼苗",text:"一株陌生幼苗正在枯萎，旁边的标签被水浸得模糊。教授暂时不在。",opts:[
  {label:"根据叶脉和土壤判断习性",stat:"knowledge",dc:13,ok:"你判断出它需要阴凉和少量清水，幼苗恢复了生气。",bad:"你判断失误，叶片卷了起来。",success:{knowledge:2,item:"稀有种子"},fail:{}},
  {label:"用温和魔力刺激根系",stat:"mana",dc:14,ok:"幼苗重新挺直，根部结出一颗种子。",bad:"魔力太强，幼苗短暂地发出一阵烟雾。",success:{mana:1},fail:{mana:-2}}
 ]},
 {id:"classroom_accident",scene:"classroom",title:"课堂上的失控咒语",text:"隔壁桌的咒语突然偏转，几本厚重课本朝你飞来。教授还没来得及转身。",opts:[
  {label:"迅速施展盔甲护身",stat:"mana",dc:13,ok:"护盾及时展开，课本弹落在地。教授点头认可你的反应。",bad:"护盾成形太慢，你被课本砸中肩膀。",success:{mana:1,courage:1},fail:{energy:-3}},
  {label:"判断轨迹，拉开旁边同学",stat:"insight",dc:12,ok:"你不仅躲开了课本，还帮同学避开了撞击。",bad:"你拉错了方向，两个人都踉跄了一下。",success:{charm:1},fail:{energy:-2}}
 ]},
 {id:"common_secret",scene:"common",title:"壁炉后的纸条",text:"你在公共休息室壁炉旁发现一张折叠纸条，上面写着一串奇怪的数字和一句话：不要相信会走路的盔甲。",opts:[
  {label:"解读数字与字母的对应关系",stat:"knowledge",dc:14,ok:"你破解了暗号，发现它指向城堡一处废弃楼梯。",bad:"纸条上的墨水突然褪去，只剩下一点灰烬。",success:{knowledge:2,clue:"armor_note"},fail:{}},
  {label:"拿给级长查看",stat:"charm",dc:11,ok:"级长认出这是旧学生留下的恶作剧地图，仍告诉你一条秘密近路。",bad:"级长认为你在浪费时间，把纸条收走了。",success:{charm:1},fail:{}}
 ]},
 {id:"forest_tracks",scene:"forest",title:"禁林边缘的脚印",text:"禁林边缘出现一串巨大的脚印，旁边的灌木被压断。林中传来低沉的鼻息声。",opts:[
  {label:"蹲下观察脚印和折断的树枝",stat:"knowledge",dc:14,ok:"你判断出那是一只受伤的大型生物，沿途留下了血迹。",bad:"你踩断枯枝，林中传来一声警告般的吼叫。",success:{knowledge:2,clue:"forest_beast"},fail:{courage:-1}},
  {label:"保持距离，慢慢后退",stat:"courage",dc:10,ok:"你没有惊动它，安全回到小路。",bad:"你慌乱中踩进泥坑，弄脏了长袍。",success:{courage:1},fail:{energy:-2}}
 ]},
 {id:"hogsmeade_bargain",scene:"hogsmeade",title:"蜂蜜公爵的限量糖果",text:"店员正在清点一批限量糖果。最后一盒被两名学生同时看中，他们请你来评理。",opts:[
  {label:"提出公平的抽签办法",stat:"charm",dc:12,ok:"两人接受了办法，店员送你一小包试吃糖。",bad:"两人都不满意，最后被店员请出了队伍。",success:{item:"限量糖果"},fail:{}},
  {label:"用知识说明糖果的保存期限",stat:"knowledge",dc:11,ok:"你发现其中一盒包装有瑕疵，店员给你折扣。",bad:"你看错了标签，没能帮上忙。",success:{gold:3,knowledge:1},fail:{}}
 ]},
 {id:"courtyard_owl",scene:"courtyard",title:"受伤的猫头鹰",text:"一只猫头鹰落在庭院长椅下，翅膀似乎被什么划伤。它警惕地盯着靠近的人。",opts:[
  {label:"轻声安抚它，再检查伤口",stat:"charm",dc:12,ok:"猫头鹰放松下来，你用简单的包扎处理了伤口。",bad:"它受惊飞走，羽毛落在你的手心。",success:{charm:1,item:"猫头鹰羽毛"},fail:{}},
  {label:"用基础治疗咒处理伤口",stat:"mana",dc:14,ok:"伤口很快愈合，猫头鹰亲昵地蹭了蹭你的手。",bad:"咒语没有稳定下来，你只好停手避免伤到它。",success:{mana:2},fail:{mana:-2}}
 ]}

];
function rnd(n){return Math.floor(Math.random()*n)}
function die(){return rnd(20)+1}
function clamp(v){return Math.max(0,Math.min(100,Math.round(v)))}
function rollStat(){return dieStat()+dieStat()+dieStat()}
function dieStat(){return rnd(6)+1}
function rollMod(v){return Math.floor((Number(v||0)-10)/2)}
function statName(k){return NAMES[STAT_TRAIT[k]||k]||k}
function applyReward(rew){
 if(!rew||!S)return;
 for(const k of ATTRS)if(rew[k])S.stats[k]=clamp((S.stats[k]||0)+rew[k]);
 if(rew.relation){const q=rew.relation;S.relations=S.relations||{};S.relations[q.id]=Math.min(100,(S.relations[q.id]||0)+q.delta);if(typeof FRIENDS!=="undefined"&&!FRIENDS.some(f=>f.id===q.id))FRIENDS.push({id:q.id,name:q.name,init:q.init,desc:"列车上结识的新朋友"});}
 if(rew.gold)S.gold=Math.max(0,(S.gold||0)+rew.gold);
 if(rew.item){S.items=S.items||[];if(!S.items.includes(rew.item))S.items.push(rew.item)}
 if(rew.clue&&typeof window.addClue==="function")window.addClue(rew.clue,true);
}
function rewardSummary(rew){
 if(!rew||!Object.keys(rew).length)return "<p class='small'>本次没有额外数值奖励；这段经历已写入日记。</p>";
 const labels={energy:"体力",mana:"魔力",knowledge:"学识",charm:"魅力",courage:"勇气",gold:"加隆"};
 const rows=[];
 Object.keys(labels).forEach(k=>{if(typeof rew[k]==="number"&&rew[k]!==0)rows.push(labels[k]+" "+(rew[k]>0?"+":"")+rew[k])});
 if(rew.item)rows.push("获得物品："+rew.item);
 if(rew.clue)rows.push("记录线索："+rew.clue);
 if(rew.relation)rows.push("人物关系："+(rew.relation.name||rew.relation.id)+" 好感 "+(rew.relation.delta>0?"+":"")+rew.relation.delta);
 return rows.length?"<div class='rule'></div><p><b>本次实际变化</b></p>"+rows.map(x=>"<p>· "+x+"</p>").join(""):"<p class='small'>本次没有额外数值奖励；这段经历已写入日记。</p>";
}
function rollCheck(stat,dc){
 const trait=STAT_TRAIT[stat]||stat;
 const val=(S.traits&&S.traits[trait])||10;
 const mod=rollMod(val),d=die(),total=d+mod;
 return {d,mod,total,dc,success:d===20|| (d!==1&&total>=dc),critical:d===20||d===1};
}
function renderEvent(ev,source){
 let html="<p class='lead'>"+ev.text+"</p><p class='small'>选择你的应对方式。检定采用 D20 + 属性调整值，对抗难度 DC。自然 20 大成功，自然 1 大失败。</p>";
 ev.opts.forEach((o,i)=>{if(o.when&&o.when.origin&&o.when.origin!==S.origin)return;html+="<button class='choice' onclick='window.HWLife.resolve("+JSON.stringify(source)+","+JSON.stringify(ev.id)+","+i+")'>"+o.label+"<span class='small' style='display:block;opacity:.7'>"+statName(o.stat)+" 检定 · DC "+o.dc+"</span></button>"});
 window.showModal(ev.title,html,null,true);
}
function resolve(source,id,index){
 const list=source==="station"?STATION_EVENTS:source==="train"?TRAIN_EVENTS:DAILY_EVENTS;
 const ev=list.find(x=>x.id===id),o=ev&&ev.opts[index];if(!o||!S)return;
 const r=rollCheck(o.stat,o.dc),rew=r.success?o.success:o.fail;
 applyReward(rew);
 if(r.critical&&r.success){const key=o.stat==="insight"?"knowledge":o.stat;if(ATTRS.includes(key))S.stats[key]=clamp((S.stats[key]||0)+1)}
 const msg=r.success?o.ok:o.bad;
 const details="<p class='lead'>"+msg+"</p><div class='rule'></div><p><b>"+statName(o.stat)+"检定：</b> D20 "+r.d+" "+(r.mod>=0?"+ ":"- ")+Math.abs(r.mod)+" = <b>"+r.total+"</b> / DC "+r.dc+"</p><p style='color:"+(r.success?"#367447":"#9b3a30")+";font-weight:bold'>"+(r.success?(r.critical?"大成功！":"检定成功"):(r.critical?"大失败！":"检定失败"))+"</p>"+rewardSummary(rew);
 if(!S.lifeEvents)S.lifeEvents={};
 S.lifeEvents[id]=true;
 if(source==="station")S.lifeEvents.stationDone=true;
 if(window.addJournal)window.addJournal("随机遭遇",ev.title+"："+msg);
 window.showModal(ev.title+" · 检定结果",details);
 if(window.saveGame)window.saveGame();if(window.renderHUD)window.renderHUD();
}
function randomEvent(list,filter){
 const pool=list.filter(e=>(!filter||filter(e))&&!(S.lifeEvents&&S.lifeEvents[e.id]));
 return pool.length?pool[rnd(pool.length)]:null;
}
function makeLifeProfile(s){
 const origin=ORIGINS[rnd(ORIGINS.length)];
 s.origin=origin.id;s.originName=origin.name;s.originDesc=origin.desc;
 s.stats=s.stats||{};
 s.stats=s.stats||{};
 s.traits={physique:rollStat(),magic:rollStat(),intellect:rollStat(),charm:rollStat(),courage:rollStat()};
 Object.entries(origin.mods).forEach(([k,v])=>{if(s.traits[k]!==undefined)s.traits[k]=Math.max(3,Math.min(18,s.traits[k]+v))});
 s.lifeEvents={};s.lifeEvents.profileRolled=true;
 s.background={origin:origin.id,originName:origin.name,desc:origin.desc};
 s.statsOrigin="随机生成：五项人生属性各掷 3D6，再受家庭背景影响";
 return s;
}
const oldFresh=window.freshState;
if(typeof oldFresh==="function")window.freshState=function(name){return makeLifeProfile(oldFresh(name))};
const oldLoad=window.loadGame;
if(typeof oldLoad==="function")window.loadGame=function(){const s=oldLoad();if(!s)return s;if(!s.lifeEvents)s.lifeEvents={};if(!s.origin){const o=ORIGINS[rnd(ORIGINS.length)];s.origin=o.id;s.originName=o.name;s.originDesc=o.desc;s.background={origin:o.id,originName:o.name,desc:o.desc}}if(!s.traits){s.traits={physique:rollStat(),magic:rollStat(),intellect:rollStat(),charm:rollStat(),courage:rollStat()};const o=ORIGINS.find(x=>x.id===s.origin);if(o)Object.entries(o.mods).forEach(([k,v])=>{if(s.traits[k]!==undefined)s.traits[k]=Math.max(3,Math.min(18,s.traits[k]+v))});s.lifeEvents.profileRolled=true}return s};
const oldBuy=window.buyShop;
if(typeof oldBuy==="function")window.buyShop=function(shop){
 if(shop!=="ollivander")return oldBuy.apply(this,arguments);
 if(S.wand){window.showModal("奥利凡德魔杖店","<p class='lead'>你的魔杖已经认出了你。</p>");return}
 if(!S.flags.bank){window.showModal("奥利凡德魔杖店","<p class='lead'>先去古灵阁办理金库手续吧。</p>");return}
 const weights=WAND_POOL.map(w=>({w,weight:1+Math.max(0,rollMod((S.traits||{})[STAT_TRAIT[w.stat]||w.stat]||10)+2)}));
 let total=weights.reduce((a,x)=>a+x.weight,0),pick=Math.random()*total,chosen=weights[0].w;
 for(const x of weights){pick-=x.weight;if(pick<=0){chosen=x.w;break}}
 const original=(window.WANDS||[]).find(w=>w.id===chosen.id);
 if(S.gold<10){window.showModal("奥利凡德魔杖店","<p class='lead'>你还差一些加隆，奥利凡德先生让你准备好再来。</p>");return}
 S.gold-=10;S.wand=chosen.id;S.wandName=chosen.name;S.items=S.items||[];S.items.push(chosen.name);
 const stat=chosen.stat,trait=STAT_TRAIT[stat]||stat;S.traits[trait]=Math.max(3,Math.min(18,(S.traits[trait]||10)+1));
 const desc=chosen.trait;
 window.showModal("魔杖选择了你","<p class='lead'>奥利凡德先生没有让你挑选。他拿出几只盒子，魔杖在你靠近时同时轻颤，最后其中一根自己滑出盒子，落进你的手里。</p><p><b>"+chosen.name+"</b></p><p>"+desc+"。</p><p>你的"+statName(stat)+"得到 +1。</p><p class='small'>魔杖并非按价格或稀有度选择你，而是受你的五维倾向影响；每次新人生都会重新生成。</p>");
 if(window.addJournal)window.addJournal("对角巷","奥利凡德的魔杖选择了我："+chosen.name+"。");
 if(window.renderHUD)window.renderHUD();if(window.saveGame)window.saveGame();
};
const oldBank=window.buyShop;
if(typeof oldBank==="function")window.buyShop=function(shop){
 if(shop!=="gringotts")return oldBank.apply(this,arguments);
 if(S.flags.bank)return oldBank.apply(this,arguments);
 const origin=ORIGINS.find(x=>x.id===S.origin)||ORIGINS[2];
 let amount=origin.gold+rnd(31)-15;
 let extra="";
 const d=die();
 if(d>=18){amount+=20;extra="妖精核对账簿时发现一笔迟到的家族利息，额外补给了你 20 加隆。"}
 else if(d<=3){amount-=15;extra="金库管理费和一笔旧账被扣除，你实际拿到的钱少了一些。"}
 S.flags.bank=true;S.gold=(S.gold||0)+amount;S.items=S.items||[];S.items.push("家中小金库");
 const html="<p class='lead'>妖精职员核对了你的家族档案。你的家庭背景是：<b>"+origin.name+"</b>。</p><p>"+origin.desc+"</p><p>本次金库取款：<b style='color:var(--gold)'>"+amount+" 加隆</b>。</p><p>"+extra+"</p><p class='small'>不同家庭的存款不同，取款时还可能遇到利息、手续费或旧账。这个结果会保存在本次人生中。</p>";
 window.showModal("古灵阁 · 家族金库",html);
 if(window.addJournal)window.addJournal("对角巷","在古灵阁取出 "+amount+" 加隆（"+origin.name+"）。");
 if(window.renderHUD)window.renderHUD();if(window.saveGame)window.saveGame();
};
const oldChange=window.changeScene;
if(typeof oldChange==="function")window.changeScene=function(id){
 const r=oldChange.apply(this,arguments);
 if(!S||!S.lifeEvents)return r;
 if(id==="train"&&!S.lifeEvents.trainSpotAdded){
  S.lifeEvents.trainSpotAdded=true;
  const sc=typeof SCENES!=="undefined"?SCENES.train:null;
  if(sc&&Array.isArray(sc.spots))sc.spots.push({x:480,y:455,r:34,label:"走进相邻包厢",icon:"✦",fn:()=>{const ev=randomEvent(TRAIN_EVENTS);if(ev)renderEvent(ev,"train");else window.showModal("列车上的片刻安宁","<p class='lead'>你沿着车厢走了一圈，大家都在忙着自己的事。你回到座位，窗外的田野仍在向后退去。</p>")}});
 }
 if((id==="platform"||id==="train")&&!S.lifeEvents.stationDone&&!S.lifeEvents.stationQueued){
  S.lifeEvents.stationQueued=true;
  setTimeout(()=>{if(!S||S.lifeEvents.stationDone)return;const ev=randomEvent(STATION_EVENTS);if(ev)renderEvent(ev,"station");},500);
 }
 return r;
};
const oldSpend=window.spendTime;
if(typeof oldSpend==="function")window.spendTime=function(){
 const r=oldSpend.apply(this,arguments);
 if(!S||!S.lifeEvents||!S.chapter||S.chapter<2)return r;
 const today=S.day||1;
 if(S.lifeEvents.dailyEncounterDay!==today){
  S.lifeEvents.dailyEncounterDay=today;
  S.lifeEvents.dailyEncounterCount=0;
 }
 if((S.lifeEvents.dailyEncounterCount||0)>=1||Math.random()>.16)return r;
 const ev=randomEvent(DAILY_EVENTS,e=>e.scene===S.scene);
 if(ev){
  S.lifeEvents.dailyEncounterCount=1;
  S.lifeEvents.dailyEncounterId=ev.id;
  if(window.saveGame)window.saveGame();
  setTimeout(()=>{if(S&&!modalOpen)renderEvent(ev,"daily")},350);
 }
 return r;
};
const oldStatsHtml=window.statsHtml;
if(typeof oldStatsHtml==="function")window.statsHtml=function(){
 const base=oldStatsHtml.apply(this,arguments);
 if(!S||!S.traits)return base;
 const rows=[["physique","体魄"],["magic","魔力亲和"],["intellect","智识"],["charm","魅力"],["courage","勇气"]];
 return base+"<div class='rule'></div><div class='small' style='letter-spacing:1px;color:var(--gold);margin:7px 0 5px'>天生五维 · D20 检定属性</div><div style='display:grid;grid-template-columns:1fr 1fr;gap:5px'>"+rows.map(([k,n])=>"<div style='display:flex;justify-content:space-between;font-size:11px;padding:4px 6px;background:rgba(201,162,39,.08);border-radius:3px'><span>"+n+"</span><b>"+S.traits[k]+"（"+(rollMod(S.traits[k])>=0?"+":"")+rollMod(S.traits[k])+"）</b></div>").join("")+"</div>";
};
window.HWLife={
 resolve,rollCheck,randomEvent,
 profile(){return S?{origin:S.originName,desc:S.originDesc,traits:Object.fromEntries(Object.keys(NAMES).map(k=>[NAMES[k],S.traits[k]]))}:null},
 events(){return {station:STATION_EVENTS.length,train:TRAIN_EVENTS.length,daily:DAILY_EVENTS.length,origins:ORIGINS.length,wands:WAND_POOL.length}},
 test(){const p=makeLifeProfile({stats:{}});return Object.values(p.traits).every(v=>v>=3&&v<=18)}
};
})();
