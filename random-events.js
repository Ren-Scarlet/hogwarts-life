/* 霍格沃茨：随机人生与跑团检定系统 */
(function(){
"use strict";
if(window.__hwLifeEventsLoaded)return;
window.__hwLifeEventsLoaded=true;
const ATTRS=["energy","mana","knowledge","charm","courage"];
const NAMES={physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气"};
const STAT_TRAIT={energy:"physique",mana:"magic",knowledge:"intellect",charm:"charm",courage:"courage",insight:"intellect"};
/* 出身与魔杖数据已迁移至 character-system.js。 */
const STATION_EVENTS=[
 {id:"lost_firstyear",title:"站台边迷路的新生",text:"一个抱着猫头鹰笼子的孩子急得快哭了。他找不到九又四分之三站台的入口，列车员已经开始催促。",opts:[
  {label:"耐心询问细节，帮他找入口",stat:"charm",dc:11,ok:"你注意到他一直盯着那面砖墙。你带他穿过屏障，他感激地塞给你一张巧克力蛙卡。",bad:"你们绕了好几圈，最后还是列车员把你们带了过去。",success:{item:"巧克力蛙卡",charm:2},fail:{energy:-2}},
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
 {id:"train_lost_sketchbook",title:"座位底下的星图",text:`列车驶出伦敦市区后不久，你路过一节光线有些暗的包厢，突然看见一双沾着灰的黑色球鞋正倒竖在过道上——一个黑发新生正整个人趴在绿绒座椅底下，半个脑袋卡在暖气管旁边，一边吭哧吭哧往里够，一边急得小声嘟囔：「别再往里滑了啊……要是丢了回去非被骂死不可……」<br><br>等他总算抓住半边纸角拽出来，那本摔散架的硬皮素描簿直接滑到了你的脚边。摊开的粗糙纸页上，用炭笔画着蜿蜒的湖岸、山脊线，还有一座标注着怪异箭头和齿轮标记的旧钟楼，页边挤满了细小的路线批注。`,opts:[
  {label:"俯身帮他把素描簿取出来",stat:"energy",dc:10,ok:`你弯腰替他合拢散开的书页，连带着滑出来的几张小草稿纸一起递了过去。他拍着膝盖上的灰站起来，头发上还挂着一根蜘蛛丝，不好意思地咧嘴一笑：「谢、谢谢！差点以为要钻进火车底盘去捞了。我叫伊莱·温特——这本子是我毕业的姐姐硬塞给我的，说里面画着当年她们找不到的城堡捷径和老钟楼图纸。……你要是也有兴趣的话，到了学校咱们一块儿顺着这路线找找看？」`,bad:"列车恰好晃了一下，素描簿滑到了更深处。伊莱道谢后自己取了出来。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:15},item:"旧旅行星图"},fail:{}},
  {label:"观察地图，指出路线上的疑点",stat:"knowledge",dc:13,ok:"你发现图上的钟楼被标在湖岸另一侧。伊莱惊讶地看着你，随后把地图摊开与你一起研究。",bad:"你没能看出地图的问题，伊莱把本子收好，但仍感谢你愿意帮忙。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:12},clue:"train_old_map"},fail:{}},
  {label:"坐到对面，先聊聊这趟旅程",stat:"charm",dc:11,ok:"伊莱原本有些拘谨，听你聊起入学后的打算后渐渐放松。他把靠窗的位置让给你。",bad:"你们的话题没能接上，便各自望向窗外。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:10}},fail:{}},
  {label:"不打扰他，安静看窗外",stat:null,dc:0,ok:"你没有打断他的专注。过了一会儿，伊莱主动问你是否也是第一次坐这趟列车。",success:{relation:{id:"eli_winter",name:"伊莱·温特",init:"伊",delta:5}},fail:{}}
 ]},
 {id:"train_muggle_coins",title:"口袋里的麻瓜零钱",text:`靠过道的一张桌子上，一个梳着两条麻花辫的女生正苦大仇深地盯着自己膝盖上摊开的一堆硬币——几个印着女王头像的五十便士和十便士，外加两张皱巴巴的小面额纸币。她小声掰着手指头数了一遍又一遍，听见远处推车女巫的铃铛声越来越近，她的眉头几乎拧成了一个疙瘩，嘴里小声念叨：「糟了糟了……难道真要饿到晚上去礼堂才吃得上饭吗……」`,opts:[
  {label:"说明自己也来自麻瓜家庭，和她一起想办法",when:{origin:"muggle"},stat:"charm",dc:10,ok:`等推车停在门外，她硬着头皮把手里亮晶晶的麻瓜硬币递出去小声询问，没想到那位和气的推车女巫居然笑眯眯地捏起一枚十边形的五十便士对着光看了看：「哟，亮闪闪的真好看！我小孙子正满世界收集这种奇奇怪怪的麻瓜铁片儿呢——行吧小姑娘，就这一次破例，这两块铁片算你半个南瓜馅饼的零钱！」<br><br>梅芙·克拉克长长舒了一大口气，抱着热乎乎的馅饼转过头冲你不好意思地笑出声：「吓死我了，还以为要被当成怪物赶出车厢呢……谢啦刚才替我看着行李，等分完院我写信告诉你我在哪个学院，下回我拿麻瓜糖果换你的！」`,bad:"你们没能谈妥兑换方式，但她很高兴遇到一个有相似经历的人。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:15}},fail:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:7}}},
  {label:"询问推车女巫是否能帮忙兑换",stat:"charm",dc:12,ok:"推车女巫替她换开零钱，还顺手送了你们一人一块太妃糖。",bad:"推车女巫没有零钱可换，女孩把硬币重新收了起来。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:12},item:"蜂蜜太妃糖"},fail:{}},
  {label:"帮她核对硬币面额和数量",stat:"knowledge",dc:11,ok:"你们把硬币分门别类，发现其中一枚是旧纪念币。她决定把它留下作纪念。",bad:"你们没能分清所有面额，只好等到站再处理。",success:{relation:{id:"maeve_clarke",name:"梅芙·克拉克",init:"梅",delta:10}},fail:{}}
 ]},
 {id:"train_cage_rattle",title:"不断晃动的鸟笼",text:`两节车厢连接处外头突然传来一阵刺耳的铁丝刮擦和急促拍翅声。你推开门一看，行李架最高处的一只灰羽猫头鹰笼不知什么时候震开了小铁钩——笼门半敞着，笼子正随着高速行驶的列车一下一下往外侧滑出半个边！站在下面的新生叫罗温·派克，整个人贴在木板墙上脸色发白，显然是被里面焦躁乱啄的猫头鹰吓得不敢伸手去碰。`,opts:[
  {label:"站上座椅，稳稳扶住笼子",stat:"courage",dc:13,ok:`趁列车下一轮晃动把笼子彻底甩翻之前，你垫步上前一把死死扣住了笼顶的黄铜提手，趁那只灰猫头鹰还没来得及扑出来，“啪”地合拢笼门把铁钩重新挂死！<br><br>笼子里的猫头鹰抖了抖毛，不满地咕咕叫了两声总算重新蹲回横木上。旁边的罗温·派克捂着胸口喘了足足三秒才大声吐出一口气：「天哪……你要是晚半秒钟，它就得砸碎在地板上满车厢乱飞了！太险了——我叫罗温·派克，真不敢想刚才没有你在我该怎么办！」`,bad:"你没能及时抓稳，笼子落在座椅上，所幸没有摔坏。",success:{courage:1,relation:{id:"rowan_pike",name:"罗温·派克",init:"罗",delta:15}},fail:{energy:-2}},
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
 const mod=rollMod(val),raw=die(),d=(window.spellRoll?window.spellRoll(stat,raw):raw),total=d+mod;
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
 const details="<p class='lead'>"+msg+"</p>"+(!r.success&&window.HWCampusFlavor?"<p class='fl-fail'>"+window.HWCampusFlavor.failFlavor(msg,o.label)+"</p>":"")+"<div class='rule'></div><p><b>"+statName(o.stat)+"检定：</b> D20 "+r.d+" "+(r.mod>=0?"+ ":"- ")+Math.abs(r.mod)+" = <b>"+r.total+"</b> / DC "+r.dc+"</p><p style='color:"+(r.success?"#367447":"#9b3a30")+";font-weight:bold'>"+(r.success?(r.critical?"大成功！":"检定成功"):(r.critical?"大失败！":"检定失败"))+"</p>"+rewardSummary(rew);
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
/* 出身、天赋与魔杖统一由 character-system.js 负责；本模块只保留随机事件与 D20 检定。 */
window.HWLife={
 resolve,rollCheck,randomEvent,
 profile(){return S?window.HWCharacter?window.HWCharacter.profile():null:null},
 events(){const c=window.HWCharacter;return {station:STATION_EVENTS.length,train:TRAIN_EVENTS.length,daily:DAILY_EVENTS.length,origins:c?c.bloodlines.length:0,wands:c?c.wands.length:0}},
 test(){return !!window.HWCharacter&&window.HWCharacter.test()}
};
})();
