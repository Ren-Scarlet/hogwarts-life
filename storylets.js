/* 霍格沃茨生活 · 叙事型事件库（第一章：对角巷）
 * 事件不是随机弹窗：按地点、家庭背景、属性、金钱、物品和已发生的事筛选。
 */
(function(){
"use strict";
if(window.__hwStoryletsLoaded)return;
window.__hwStoryletsLoaded=true;
const EVENTS=[
{ id:"diagon_owl_letter",place:"street",title:"被风吹走的信",text:"一封奶油色的信从一位女巫的手提袋里滑了出来，贴着湿漉漉的石板路一路往前。信封上有一枚陌生的家族印章。",opts:[
{label:"追上去，把信交还给她",stat:"physique",dc:10,ok:"你在信被马车轮子压住前追上了它。女巫连声道谢，告诉你那是她女儿的入学通知。",bad:"你追得太急，在拐角撞上了货箱。女巫自己捡回了信。",fx:{charm:1},fail:{energy:-3}},
{label:"先确认信封上有没有地址",stat:"intellect",dc:12,ok:"你看见了收件人的姓名，女巫很惊讶你没有拆信。她送给你一枚旧铜纽扣作纪念。",bad:"墨迹被雨水晕开，你没能辨认出地址。",fx:{item:"黄铜纽扣"}},
{label:"大声提醒失主",stat:"charm",dc:10,ok:"女巫及时回头，接住了信。她夸你是个细心的孩子。",bad:"街上太吵，她没有听见，你只好看着她走远。",fx:{charm:1}}
]},
{ id:"diagon_muggle_coins",place:"street",title:"不合时宜的硬币",text:"一家店铺门口，一个年轻巫师正对着几枚麻瓜硬币发愁。他似乎把找零和加隆的换算弄混了。",opts:[
{label:"主动帮他核对英镑与加隆的换算",stat:"intellect",dc:12,ok:"你们一起核对了汇率牌。他感激地把多找出的两西可递给你。",bad:"你也算错了，店主只好重新清点。",fx:{gold:2}},
{label:"告诉店主这里有一笔账不对",stat:"charm",dc:11,ok:"店主重新找零，还送你一颗薄荷糖。",bad:"店主以为你在找麻烦，挥手让你离开。",fx:{item:"薄荷糖"}},
{label:"不插手，继续逛街",stat:null,dc:0,ok:"你把这件事留给他们处理。",bad:"",fx:{}}
]},
{ id:"diagon_broken_cart",place:"street",title:"失控的行李推车",text:"一辆堆满课本和坩埚的推车沿着斜坡滑了下来，车主正拼命追赶，前方还有几个低年级孩子。",opts:[
{label:"冲上去抓住推车把手",stat:"physique",dc:13,ok:"你用肩膀抵住推车，轮子在离孩子几步远的地方停下。",bad:"推车撞上路边的木桶，东西撒了一地。",fx:{courage:1},fail:{energy:-4}},
{label:"用魔杖尝试减缓推车",stat:"magic",dc:14,ok:"推车的速度明显慢了下来，车主及时抓住把手。",bad:"咒语偏了方向，推车撞在店铺门柱上。",fx:{magic:1},fail:{mana:-3}},
{label:"指挥路人清出一条路",stat:"charm",dc:12,ok:"几位路人迅速让开，推车安全滑进空地。",bad:"大家一时没反应过来，最后还是车主自己拦住了推车。",fx:{charm:1}}
]},
{ id:"diagon_floo_powder",place:"street",title:"飞路粉的呛人烟雾",text:"一名穿着旅行斗篷的巫师从壁炉旁走出来，咳得满脸通红。飞路粉撒了一地，绿色火星还在地砖缝里跳动。",opts:[
{label:"扶他到通风处休息",stat:"charm",dc:10,ok:"他缓过气来，告诉你第一次使用飞路粉时也出了不少洋相。",bad:"他挥挥手表示不用帮忙，你的袖口沾上了灰。",fx:{charm:1}},
{label:"观察壁炉边的飞路粉残留",stat:"intellect",dc:13,ok:"你发现粉末受潮了，提醒店主更换存货。",bad:"你吸进一口烟灰，咳了好一阵。",fx:{knowledge:1},fail:{energy:-2}},
{label:"绕开烟雾，避免惹麻烦",stat:null,dc:0,ok:"你绕过了壁炉，继续自己的采购。",fx:{}}
]},
{ id:"diagon_pocket_pick",place:"street",title:"拥挤街道上的小手",text:"人群忽然挤成一团。你感觉有人轻轻碰了一下外套口袋，随后一个瘦小的身影钻进人群。",opts:[
{label:"立刻回头抓住那只手",stat:"physique",dc:14,ok:"你抓住了一个偷窃学徒的手腕。他把偷来的零钱交还后，被店员带走。",bad:"你抓了个空，检查后发现少了几枚西可。",fx:{courage:1},fail:{gold:-3}},
{label:"冷静观察他的逃跑路线",stat:"intellect",dc:13,ok:"你记住了他的去向，并让巡街巫师拦住了他。",bad:"你看错了方向，等你回神时人已经不见了。",fx:{knowledge:1}},
{label:"大声叫来附近的店员",stat:"charm",dc:12,ok:"店员及时拦下了那人，并提醒你把钱袋收好。",bad:"小偷趁混乱溜走了。",fx:{charm:1}}
]},
{ id:"diagon_family_seal",place:"street",title:"认出你家族印记的人",text:"一位戴单片眼镜的年长巫师盯着你的行李牌看了片刻。他似乎认得上面的家族纹章，却没有立刻说出名字。",when:{origin:["old","comfortable","ordinary","poor","merchant"]},opts:[
{label:"询问他是否认识你的家人",stat:"charm",dc:12,ok:"他提起一位多年前在对角巷做生意的亲戚，并留下了会面地址。",bad:"他摇摇头，说自己可能认错了。",fx:{clue:"family_contact"}},
{label:"请他描述纹章的来历",stat:"intellect",dc:14,ok:"他讲出纹章中一处容易被忽略的细节，你第一次知道家族徽记的含义。",bad:"他只记得一个模糊的姓氏。",fx:{knowledge:1}},
{label:"礼貌告辞",stat:null,dc:0,ok:"你不想在陌生人面前谈论家事，便告辞离开。",fx:{}}
]},
{ id:"diagon_muggle_exchange",place:"bank",title:"柜台上的英镑",text:"妖精柜员把一叠麻瓜纸币推到柜台边缘，抬眼看了看你。“第一次来？兑换业务在左边。请把纸币按面额整理好。”",when:{origin:["muggle"]},opts:[
{label:"按面额整理纸币，再兑换成加隆",stat:"intellect",dc:10,ok:"你很快理清了面额。妖精重新核算后给了你合理的兑换金额。",bad:"你漏算了一张纸币，柜员不耐烦地重新点了一遍。",fx:{gold:35}},
{label:"询问兑换手续费与汇率",stat:"charm",dc:12,ok:"你问清了手续费，柜员免去了第一次兑换的服务费。",bad:"柜员只按公示汇率办理，没有额外优惠。",fx:{gold:8}},
{label:"直接把所有纸币交给柜员",stat:null,dc:0,ok:"柜员替你清点并完成兑换。你没有争取到额外优惠，但至少没有出错。",fx:{gold:20}}
]},
{ id:"diagon_goblin_ledger",place:"bank",title:"账簿上的旧记录",text:"柜员翻动厚重账簿时，羽毛笔突然停在一行褪色的名字旁。妖精用指节敲了敲纸面：“这个名字，你认识吗？”",opts:[
{label:"仔细辨认账簿上的日期和印章",stat:"intellect",dc:14,ok:"你发现这笔存款来自一位远亲，账目仍然有效。妖精按规矩为你登记了小额利息。",bad:"墨迹太旧，柜员把账簿合上，表示需要进一步核实。",fx:{gold:12,clue:"old_vault_record"}},
{label:"询问是否能查到家族金库的往来记录",stat:"charm",dc:13,ok:"妖精允许你查看一份简短摘要，但提醒你不要打听别人的金库。",bad:"他冷冷地拒绝了你的请求。",fx:{clue:"vault_rules"}},
{label:"不追问，按原计划取钱",stat:null,dc:0,ok:"你没有继续追问，柜员继续办理手续。",fx:{}}
]},
{ id:"diagon_vault_cart",place:"bank",title:"古灵阁的小矿车",text:"妖精把你领到一辆窄小的矿车前。轨道钻进地底深处，黑暗里传来水滴声和金属链条的回响。",opts:[
{label:"坐上矿车，全程睁着眼观察路线",stat:"courage",dc:13,ok:"矿车俯冲时你紧紧抓住扶手，竟记住了几处岔道和编号。",bad:"急转弯让你胃里翻江倒海。你下车后站了好一会儿。",fx:{courage:1,clue:"vault_route"},fail:{energy:-5}},
{label:"闭上眼，牢牢抓住扶手",stat:"physique",dc:11,ok:"你稳住身体，平安抵达金库。",bad:"你撞到了肩膀，下车时仍有些发晕。",fx:{energy:2},fail:{energy:-3}},
{label:"询问妖精这条轨道通往哪里",stat:"charm",dc:12,ok:"妖精难得多说了几句，告诉你不同轨道通向不同年代的金库区。",bad:"妖精只回答：“与你无关的地方。”",fx:{clue:"goblin_railways"}}
]},
{ id:"diagon_wealthy_vault",place:"bank",title:"家族金库的另一把钥匙",text:"妖精核对了你的家族档案，从抽屉里取出一把封存多年的小钥匙。“你的监护人曾留下备用金库的授权。”",when:{origin:["old","comfortable"]},opts:[
{label:"出示家族印记，申请查看备用金库",stat:"charm",dc:13,ok:"授权仍然有效。妖精允许你取出一小袋备用金。",bad:"授权需要监护人再次确认，你暂时无法动用这笔钱。",fx:{gold:45,clue:"reserve_vault"}},
{label:"询问备用金库是否有使用限制",stat:"intellect",dc:11,ok:"你得知这笔钱原本用于学业和紧急情况，取用会留下记录。",bad:"妖精只让你阅读了简短条款。",fx:{clue:"reserve_vault_rules"}},
{label:"拒绝动用备用金库",stat:null,dc:0,ok:"你决定先使用原本的生活费。",fx:{}}
]},
{ id:"diagon_goblin_rudeness",place:"bank",title:"妖精柜员的坏脾气",text:"你还没开口，柜员就把账簿啪地合上：“如果你只是来问金库有多深，我建议你先学会数钱。”",opts:[
{label:"保持礼貌，清楚说明来意",stat:"charm",dc:11,ok:"妖精重新打开账簿，虽然态度仍冷淡，但办事效率快了不少。",bad:"他仍旧不苟言笑，你只好按流程排队。",fx:{charm:1}},
{label:"指出他刚才算错了一笔手续费",stat:"intellect",dc:14,ok:"他检查后发现确实漏了一项，退还了多收的费用。",bad:"你看错了账目，气氛变得更僵。",fx:{gold:4},fail:{charm:-1}},
{label:"不与他争辩，换一个柜台",stat:null,dc:0,ok:"你换到另一位柜员那里，手续顺利完成。",fx:{}}
]},
{ id:"diagon_wand_box",place:"wand",title:"高处掉下来的魔杖盒",text:"奥利凡德先生转身寻找另一只盒子时，最上层的纸盒轻轻滑动。你听见木头碰撞的细响。",opts:[
{label:"伸手接住盒子",stat:"physique",dc:12,ok:"盒子稳稳落在你手里。奥利凡德先生看了你一眼：“反应不错。”",bad:"盒子擦过你的指尖，落在地毯上。",fx:{courage:1}},
{label:"用魔杖托住盒子",stat:"magic",dc:13,ok:"盒子在半空停住，里面的魔杖发出一声轻响。",bad:"魔力没有对准，盒子仍然掉了下来。",fx:{magic:1},fail:{mana:-2}},
{label:"提醒奥利凡德先生",stat:"charm",dc:9,ok:"他及时转身接住盒子，向你点头致意。",bad:"盒子掉在地毯上，里面的魔杖没有损坏。",fx:{charm:1}}
]},
{ id:"diagon_wand_whisper",place:"wand",title:"盒子里的轻响",text:"一排魔杖盒中传来像指甲轻敲木头的声音。奥利凡德先生停下手里的工作，若有所思地看向你。",opts:[
{label:"静静站在盒子前，等待它回应",stat:"magic",dc:14,ok:"其中一只盒子微微震动，盒盖自行弹开一条缝。奥利凡德先生把它记在你的试配记录上。",bad:"声音很快消失，像是木架热胀冷缩。",fx:{clue:"wand_affinity"}},
{label:"询问那是什么声音",stat:"charm",dc:11,ok:"他告诉你有些魔杖会对附近的魔力产生反应。",bad:"他笑着说：“老木头有时会响。”",fx:{knowledge:1}},
{label:"不去碰任何盒子",stat:null,dc:0,ok:"你尊重店里的规矩，退回柜台旁。",fx:{}}
]},
{ id:"diagon_wandmaker_story",place:"wand",title:"魔杖匠的旧故事",text:"奥利凡德先生从一只积灰的盒子里取出一段木屑，说起一位早已不再制作魔杖的老匠人。",opts:[
{label:"追问木材和杖芯如何影响魔杖",stat:"intellect",dc:13,ok:"他解释了木材性格与杖芯反应的差异，你记下了几个少见的组合。",bad:"他觉得你还太小，只讲了最基础的知识。",fx:{knowledge:2}},
{label:"询问那位老匠人的名字",stat:"charm",dc:12,ok:"他给了你一个名字和一段旧地址。",bad:"他沉默片刻，说这件事以后再谈。",fx:{clue:"wandmaker_name"}},
{label:"认真听完，不打断他",stat:null,dc:0,ok:"故事讲完时，店里安静了下来。奥利凡德先生似乎很满意你的耐心。",fx:{charm:1}}
]},
{ id:"diagon_wand_wrong_fit",place:"wand",title:"不合手的试用魔杖",text:"一根试用魔杖在你手里发出刺耳的爆响，几只空盒子从架上掉了下来。奥利凡德先生没有责怪你，只是默默记下了反应。",opts:[
{label:"道歉并帮忙整理盒子",stat:"charm",dc:10,ok:"你把盒子逐一放回原位，他说这也是认识魔杖的一部分。",bad:"你越整理越乱，只好让店主来处理。",fx:{charm:1}},
{label:"分析刚才魔力失控的原因",stat:"intellect",dc:13,ok:"你意识到自己握杖太紧，调整后下一次反应平稳了许多。",bad:"你没能找出原因，奥利凡德让你先休息。",fx:{knowledge:1}},
{label:"请求换一根不同材质的魔杖",stat:"magic",dc:12,ok:"另一根魔杖发出柔和的暖光，店主将它放到一旁待选。",bad:"新魔杖也没有回应。",fx:{magic:1}}
]},
{ id:"diagon_book_biter",place:"book",title:"会咬人的书",text:"书架上一本《不那么基础的咒语》突然自己翻开，书页边缘像小动物一样咬住了你的拇指。店员头也不抬：“它今天心情不错。”",opts:[
{label:"稳住书脊，慢慢把手指抽出来",stat:"physique",dc:11,ok:"你没有惊动它，书页松开了。店员说这本书通常只咬急躁的人。",bad:"书页又合了一次，你的拇指留下两道浅浅的齿印。",fx:{item:"《不那么基础的咒语》"},fail:{energy:-2}},
{label:"用一句温和的咒语安抚它",stat:"magic",dc:13,ok:"书页慢慢平整下来，甚至主动翻到目录页。",bad:"咒语让它打了个纸屑喷嚏。",fx:{magic:1}},
{label:"请店员帮忙取下这本书",stat:"charm",dc:9,ok:"店员熟练地夹住书脊，把它装进纸袋。",bad:"店员说你得先学会和书相处。",fx:{charm:1}}
]},
{ id:"diagon_book_discount",place:"book",title:"书店角落的旧版课本",text:"最下层的书架上放着几本旧版教材，封面有些磨损，但里面的批注密密麻麻。",opts:[
{label:"检查版本是否符合学校书单",stat:"intellect",dc:12,ok:"版本完全符合要求。店员给你打了折，省下几枚西可。",bad:"你发现其中一本已经过时，没有买下。",fx:{gold:5}},
{label:"询问旧书的前任主人",stat:"charm",dc:11,ok:"店员说书属于一位成绩优秀的毕业生，还送你一张书签。",bad:"店员不知道旧书的来历。",fx:{item:"旧书签"}},
{label:"翻看书页上的批注",stat:"intellect",dc:14,ok:"你找到一段关于基础咒语的实用笔记。",bad:"批注太潦草，暂时看不懂。",fx:{knowledge:1}}
]},
{ id:"diagon_book_wrong_list",place:"book",title:"书单上的一个小错误",text:"店员把你的书单核对了两遍，发现其中一本书的版次与学校要求不一致。",opts:[
{label:"请店员查阅学校的正式目录",stat:"charm",dc:10,ok:"他找到了正确版本，并替你换好。",bad:"正确版本暂时缺货，他答应之后留一本。",fx:{item:"课本预订单"}},
{label:"自己对照目录和出版年份",stat:"intellect",dc:12,ok:"你准确找到了新版书目，避免买错。",bad:"你看错了出版年份，店员重新解释了一遍。",fx:{knowledge:1}},
{label:"先买旧版，等开学再确认",stat:null,dc:0,ok:"你决定先不花更多钱，暂时把这本书放回书架。",fx:{}}
]},
{ id:"diagon_book_margin_note",place:"book",title:"夹在书里的便条",text:"一本二手《标准咒语，一级》里夹着一张窄纸条，上面写着：“不要在楼梯转角练习漂浮咒。”",opts:[
{label:"仔细研究便条上的字迹",stat:"intellect",dc:13,ok:"你发现字迹来自同一位学生，纸条背面还有一串图书馆索书号。",bad:"纸条没有留下更多线索。",fx:{clue:"book_margin_note"}},
{label:"询问店员是否认识这位学生",stat:"charm",dc:12,ok:"店员记得那是几年前的一名拉文克劳学生。",bad:"店员只记得那本书卖出去很久了。",fx:{clue:"old_student_note"}},
{label:"把便条夹回书里",stat:null,dc:0,ok:"你没有擅自拿走别人的东西。",fx:{charm:1}}
]},
{ id:"diagon_book_spill",place:"book",title:"墨水泼洒事故",text:"一瓶自动书写墨水突然在柜台上炸开，黑色墨点飞向一摞新书。店员急得大喊别碰书页。",opts:[
{label:"用吸水纸先隔开墨水",stat:"intellect",dc:11,ok:"你阻止墨水继续扩散，店员感激地送你一支羽毛笔。",bad:"墨水沿着桌缝流进了书页。",fx:{item:"羽毛笔"}},
{label:"用魔法清理咒处理桌面",stat:"magic",dc:14,ok:"墨水迅速消失，书本完好无损。",bad:"咒语把一页纸也变得干干净净。",fx:{magic:1},fail:{item:"污渍课本"}},
{label:"帮店员把没沾墨的书搬开",stat:"physique",dc:10,ok:"你及时搬走了大半书本。",bad:"一本书滑落在地，但没有损坏。",fx:{charm:1}}
]},
{ id:"diagon_book_expensive",place:"book",title:"昂贵的参考书",text:"柜台上摆着一本装帧精美的参考书，价格几乎抵得上你半袋零用钱。店员说它并非必买教材。",opts:[
{label:"买下参考书",when:{gold:35},stat:null,dc:0,ok:"你把书装进行李，沉甸甸的纸张让你对新学年更有期待。",fx:{gold:-35,item:"《魔法理论选读》"}},
{label:"尝试询问学生折扣",stat:"charm",dc:14,ok:"店员同意给你折扣，你用较少的钱买下了它。",bad:"店员摇头，价格没有变化。",fx:{gold:-20,item:"《魔法理论选读》"},fail:{}},
{label:"记下书名，暂时不买",stat:null,dc:0,ok:"你把书名记在日记里，等以后攒够钱再来。",fx:{clue:"expensive_reference"}}
]},
{ id:"diagon_robe_measure",place:"robe",title:"软尺不听话",text:"摩金夫人的软尺绕着你的肩膀转了两圈，突然打了个结，像一条不高兴的小蛇。",opts:[
{label:"站稳不动，让软尺自己测量",stat:"courage",dc:10,ok:"软尺很快恢复正常，摩金夫人夸你有耐心。",bad:"软尺又绕紧了一圈，摩金夫人只好亲自解开。",fx:{courage:1}},
{label:"观察软尺的魔法刻度",stat:"intellect",dc:12,ok:"你发现它被旁边的旧咒语干扰了。",bad:"你看不出问题所在。",fx:{knowledge:1}},
{label:"请摩金夫人换一条软尺",stat:"charm",dc:9,ok:"她笑着换了工具，量体过程顺利完成。",bad:"她告诉你这条软尺已经用了三十年。",fx:{charm:1}}
]},
{ id:"diagon_robe_fabric",place:"robe",title:"一块不肯褪色的布料",text:"店里一块深蓝色布料在灯光下泛出银色纹路。摩金夫人说它很适合做旅行斗篷，但价格不便宜。",opts:[
{label:"询问布料的来源和耐用性",stat:"intellect",dc:12,ok:"你得知它经过防水处理，适合英国多雨的天气。",bad:"她只告诉你这是进口布料。",fx:{knowledge:1}},
{label:"试着与店主商量剩余布料的价格",stat:"charm",dc:14,ok:"她愿意把边角料低价卖给你。",bad:"她表示每一寸布料都有用途。",fx:{gold:-6,item:"蓝银布料"}},
{label:"只订购学校要求的标准长袍",stat:null,dc:0,ok:"你决定先把必需品准备好。",fx:{}}
]},
{ id:"diagon_robe_mirror",place:"robe",title:"镜子里的陌生样子",text:"试衣镜里的你穿上长袍后，肩线和袖口都恰到好处。镜面却短暂映出一个更年长的自己，随后恢复正常。",opts:[
{label:"仔细观察镜面变化",stat:"intellect",dc:15,ok:"你发现镜子映出的不是预言，而是布料上的反光咒。",bad:"镜面恢复正常，什么也没留下。",fx:{clue:"malkin_mirror"}},
{label:"询问摩金夫人是否见过这种情况",stat:"charm",dc:11,ok:"她说老镜子偶尔会记住顾客的旧影像。",bad:"她认为只是光线问题。",fx:{knowledge:1}},
{label:"不再看镜子，继续试衣",stat:null,dc:0,ok:"你把注意力放回长袍上。",fx:{}}
]},
{ id:"diagon_pet_owl",place:"pet",title:"不肯进笼的猫头鹰",text:"一只灰色猫头鹰站在笼门上，店员说它不喜欢被陌生人盯着看。它却一直歪头观察你。",opts:[
{label:"保持距离，轻声和它说话",stat:"charm",dc:12,ok:"猫头鹰主动跳到你的手臂上，店员惊讶地笑了。",bad:"它扑着翅膀飞回高处。",fx:{charm:1}},
{label:"观察它的羽毛和脚环",stat:"intellect",dc:11,ok:"你发现它曾经受过伤，脚环上有旧邮局编号。",bad:"它不喜欢被观察，转身躲进笼后。",fx:{clue:"owl_ring"}},
{label:"询问店员它是否适合新生饲养",stat:"charm",dc:10,ok:"店员认真解释了照顾猫头鹰的责任。",bad:"店员提醒你先考虑自己的时间和预算。",fx:{knowledge:1}}
]},
{ id:"diagon_pet_escape",place:"pet",title:"逃跑的小猫",text:"一只黑白相间的小猫从半开的笼门溜出，钻进柜台下方。店员正忙着照顾一只受惊的蟾蜍。",opts:[
{label:"用食物引它出来",stat:"charm",dc:11,ok:"小猫嗅了嗅，慢慢走到你脚边。",bad:"它叼走食物，又钻回柜台深处。",fx:{charm:1}},
{label:"耐心观察它的藏身位置",stat:"intellect",dc:12,ok:"你发现它只是害怕笼子里的大鸟，帮店员把笼子移开。",bad:"你判断错了方向，弄得一手灰。",fx:{knowledge:1}},
{label:"轻轻把柜台下的杂物移开",stat:"physique",dc:10,ok:"小猫有了出口，自己跑回店员身边。",bad:"你碰倒了一个空罐子，声音吓了它一跳。",fx:{energy:-1}}
]},
{ id:"diagon_pet_crup",place:"pet",title:"总爱追鞋带的小动物",text:"柜台旁一只小动物盯上了你的鞋带，趁你不注意便叼着它往后退。店员说它最近总这样。",opts:[
{label:"蹲下来让它闻闻你的手",stat:"charm",dc:12,ok:"它松开鞋带，转而把鼻子贴在你的掌心。",bad:"它把鞋带扯得更紧，店员赶紧把它抱开。",fx:{charm:1}},
{label:"用玩具把它的注意力引开",stat:"intellect",dc:10,ok:"它立刻追着玩具跑，鞋带终于获救。",bad:"玩具滚进货架底下，事情变得更麻烦。",fx:{item:"磨损的小玩具"}},
{label:"请店员说明它的习性",stat:null,dc:0,ok:"店员告诉你照顾魔法生物不能只凭外表可爱。",fx:{knowledge:1}}
]},
{ id:"diagon_leaky_rumor",place:"pub",title:"炉火旁的低声谈话",text:"破釜酒吧的炉火噼啪作响。两名巫师压低声音谈论一批失踪的旧课本，其中一本似乎被送到了学校附近。",opts:[
{label:"坐在附近，耐心听完谈话",stat:"insight",dc:13,ok:"你听到了一个书名和一处旧仓库地址。",bad:"他们很快注意到你，换了话题。",fx:{clue:"missing_books"}},
{label:"礼貌地询问他们是否需要帮忙",stat:"charm",dc:12,ok:"其中一人告诉你这只是旧书商的纠纷，并给了你线索。",bad:"他们不愿把事情告诉陌生孩子。",fx:{clue:"book_dealer"}},
{label:"不打听成年巫师的私事",stat:null,dc:0,ok:"你安静地喝完饮料，没有卷入麻烦。",fx:{}}
]},
{ id:"diagon_leaky_free_drink",place:"pub",title:"老板娘记错的账",text:"老板娘把一杯南瓜汁放到你面前，随后才发现账单上写的不是你的名字。她看了看你，问你是否愿意帮忙把饮料送给真正的客人。",opts:[
{label:"帮忙把南瓜汁送到靠窗的桌子",stat:"physique",dc:9,ok:"客人向你道谢，并替你付了饮料钱。",bad:"你走得太急，洒了一点在桌布上。",fx:{gold:2},fail:{charm:-1}},
{label:"告诉老板娘账单弄错了",stat:"charm",dc:10,ok:"她笑着说这杯算你的，作为帮忙的谢礼。",bad:"她重新核对账本，没有给你免费饮料。",fx:{item:"南瓜汁"}},
{label:"拒绝免费的东西",stat:null,dc:0,ok:"你礼貌地把饮料推回去。",fx:{courage:1}}
]},
{ id:"diagon_leaky_old_wizard",place:"pub",title:"靠窗的老巫师",text:"一位穿着旧旅行斗篷的老巫师独自坐在靠窗位置。他的茶杯里没有茶叶，只有一枚不断旋转的银币。",opts:[
{label:"询问银币为何一直旋转",stat:"charm",dc:12,ok:"他告诉你那是旧式定向魔法的练习物，并教你一个简单原理。",bad:"他把银币收进袖口，继续看向窗外。",fx:{knowledge:1}},
{label:"观察银币旋转的规律",stat:"intellect",dc:14,ok:"你发现银币每次停顿都指向酒吧后门。",bad:"银币突然停止，你没能看出规律。",fx:{clue:"spinning_coin"}},
{label:"给他留一点安静",stat:null,dc:0,ok:"你没有打扰他，回到了自己的座位。",fx:{}}
]}
];
function rand(n){return Math.floor(Math.random()*n)}
function state(){return window.S||null}
function ensure(){const s=state();if(!s)return null;s.storylets=s.storylets||{seen:{},cooldowns:{},flags:{}};s.storylets.seen=s.storylets.seen||{};s.storylets.flags=s.storylets.flags||{};return s.storylets}
function hasItem(s,name){return Array.isArray(s.items)&&s.items.includes(name)}
function eligible(e,s){if(s.storylets.seen[e.id])return false;if(e.when){if(e.when.origin&&e.when.origin.indexOf(s.origin)<0)return false;if(e.when.gold!==undefined&&(s.gold||0)<e.when.gold)return false;if(e.when.item&&!hasItem(s,e.when.item))return false;if(e.when.flag&&!s.flags[e.when.flag])return false}return true}
function candidates(place){const s=state();if(!s)return[];ensure();return EVENTS.filter(e=>e.place===place&&eligible(e,s))}
function modifier(s,stat){if(!stat)return 0;const v=(s.traits&&s.traits[stat])||10;return Math.floor((v-10)/2)}
function roll(stat,dc){const s=state(),d=rand(20)+1,m=modifier(s,stat),total=d+m;return{d,m,total,dc,ok:!stat||d===20||(d!==1&&total>=dc),crit:d===20||d===1}}
function effect(fx){const s=state();if(!s||!fx)return;for(const k of ["physique","magic","intellect","charm","courage"]){if(fx[k]&&s.traits)s.traits[k]=Math.max(3,Math.min(18,(s.traits[k]||10)+fx[k]))}for(const k of ["energy","mana","knowledge","charm","courage","points"]){if(fx[k]&&s.stats)s.stats[k]=Math.max(0,Math.min(100,(s.stats[k]||0)+fx[k]))}if(fx.gold)s.gold=Math.max(0,(s.gold||0)+fx.gold);if(fx.item){s.items=s.items||[];if(!s.items.includes(fx.item))s.items.push(fx.item)}if(fx.clue){s.clues=s.clues||[];if(!s.clues.includes(fx.clue))s.clues.push(fx.clue)}if(fx.flag)s.flags[fx.flag]=true}
function allowed(o,s){if(!o.when)return true;if(o.when.gold!==undefined&&(s.gold||0)<o.when.gold)return false;if(o.when.origin&&o.when.origin.indexOf(s.origin)<0)return false;if(o.when.item&&!hasItem(s,o.when.item))return false;if(o.when.flag&&!s.flags[o.when.flag])return false;return true}
function showEvent(e){const s=state();if(!s)return;ensure();let html="<p class='lead'>"+e.text+"</p><p class='small' style='opacity:.72'>你可以选择不同的处理方式。需要检定时会掷出 D20，并显示属性调整值与难度。</p>";e.opts.forEach((o,i)=>{if(!allowed(o,s))return;const check=o.stat?" · "+({physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气",insight:"洞察"}[o.stat]||o.stat)+" 检定 DC "+o.dc:" · 无需检定";html+="<button class='choice' onclick='window.HWStorylets.choose(\""+e.id+"\","+i+")'>"+o.label+"<span class='small' style='display:block;opacity:.7'>"+check+"</span></button>"});html+="<p class='small' style='opacity:.6'>部分选项会因出身、财力、属性或此前经历而出现。</p>";window.showModal(e.title,html,null,true)}
function choose(id,index){const s=state();if(!s)return;const e=EVENTS.find(x=>x.id===id),o=e&&e.opts[index];if(!e||!o||!allowed(o,s))return;const r=roll(o.stat,o.dc),fx=r.ok?o.fx:o.fail;effect(fx);if(r.crit&&r.ok&&o.stat){const key=o.stat==="insight"?"intellect":o.stat;if(s.traits)s.traits[key]=Math.min(18,(s.traits[key]||10)+1)}ensure().seen[id]=true;const result=r.ok?o.ok:o.bad;const modText=o.stat?"D20 "+r.d+(r.m>=0?" + ":" - ")+Math.abs(r.m)+" = "+r.total+" / DC "+r.dc:"无需检定";if(window.addJournal)window.addJournal("对角巷遭遇",e.title+"："+result);if(window.saveGame)window.saveGame();if(window.renderHUD)window.renderHUD();let html="<p class='lead'>"+result+"</p><div class='rule'></div><p><b>"+modText+"</b></p><p style='font-weight:bold;color:"+(r.ok?"#39734a":"#9b3b31")+"'>"+(r.ok?(r.crit?"大成功":"成功"):(r.crit?"大失败":"失败"))+"</p>";if(fx){if(fx.gold)html+="<p>加隆 "+(fx.gold>0?"+":"")+fx.gold+"</p>";if(fx.item)html+="<p>获得："+fx.item+"</p>";if(fx.clue)html+="<p>日记中记下了一条线索。</p>"}window.showModal(e.title+" · 结果",html)}
function open(place){const s=state();if(!s)return;ensure();const pool=candidates(place);if(!pool.length){window.showModal("暂时没有新的插曲","<p class='lead'>你留意了一会儿，街上和店里都很平静。也许下次再来会有新的事情发生。</p>");return}const e=pool[rand(pool.length)];showEvent(e)}
function addStreetSpot(){const sc=window.SCENES&&window.SCENES.diagon;if(!sc||!Array.isArray(sc.spots)||sc.spots.some(x=>x.label==="留意街上的动静"))return;sc.spots.push({x:430,y:365,r:32,label:"留意街上的动静",icon:"✦",fn:()=>open("street")})}
function addShopPrompt(kind){const el=document.getElementById("modalContent");if(!el||el.querySelector("#hwStoryletPrompt"))return;const b=document.createElement("button");b.id="hwStoryletPrompt";b.className="choice";b.textContent="留意店内的动静";b.onclick=()=>open(kind);el.appendChild(b)}
const originalShopAction=window.HWWorld&&window.HWWorld.shopAction;
if(typeof originalShopAction==="function"&&window.HWWorld){window.HWWorld.shopAction=function(kind,action){originalShopAction(kind,action);if(action==="talk"){setTimeout(()=>addShopPrompt(kind==="gringotts"?"bank":kind==="ollivanders"?"wand":kind==="malkin"?"robe":kind==="flourish"?"book":kind==="pet"?"pet":"pub"),0)}}}
addStreetSpot();
window.HWStorylets={open,choose,events(){return EVENTS.length},remaining(){const s=state();ensure();return EVENTS.filter(e=>!s.storylets.seen[e.id]).length},test(){return EVENTS.every(e=>e.id&&e.opts&&e.opts.length>=2)}};
})();
