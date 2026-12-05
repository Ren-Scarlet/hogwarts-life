/* 霍格沃茨生活 · 叙事型事件库（第一学年：对角巷至学年末）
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
{ id:"diagon_wand_wrong_fit",core:true,place:"wand",when:{yearMax:1,after:"core_03_gringotts_queue"},title:"奥利凡德魔杖店的意外试手",text:"一根试用魔杖在你手里发出刺耳的爆响，几只空盒子从架上掉了下来。奥利凡德先生没有责怪你，只是默默记下了反应。",opts:[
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
{label:"尝试询问学生折扣",when:{gold:20},stat:"charm",dc:14,ok:"店员同意给你折扣，你用较少的钱买下了它。",bad:"店员摇头，价格没有变化。",fx:{gold:-20,item:"《魔法理论选读》"},fail:{}},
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
]},

{ id:"train_eli_return",place:"train",title:"星图上的第二个标记",when:{flag:"met_eli_winter"},text:"伊莱又把那本旧星图摊在座位上。上次你们发现的钟楼标记旁，多出了一枚用淡墨画出的黑湖小岛。",opts:[
{label:"和伊莱一起核对地图",stat:"intellect",dc:12,ok:"你们发现这张图记录的是霍格沃茨周边一条旧巡游路线。伊莱把拓印页送给你。",bad:"你们争论了半天，也没能确定标记的位置。",fx:{item:"星图拓印",relation:{id:"eli_winter",delta:8}}},
{label:"问他为什么如此在意这张图",stat:"charm",dc:11,ok:"伊莱说那是姐姐失踪前留下的最后一件东西。他第一次愿意把这件事告诉别人。",bad:"他轻轻合上本子，说以后再聊。",fx:{relation:{id:"eli_winter",delta:5}}},
{label:"建议先把地图收好，免得弄丢",stat:null,dc:0,ok:"伊莱点头，把地图仔细夹回素描簿。",fx:{relation:{id:"eli_winter",delta:2}}}
]},
{ id:"train_maeve_secret",place:"train",title:"梅芙的魔法课本",when:{flag:"met_maeve_clarke"},text:"梅芙把一本麻瓜世界的数学练习册塞进书包，下面压着一本崭新的《标准咒语》。她小声问你，是否也觉得魔法课本像是用另一种逻辑写成的。",opts:[
{label:"陪她把两个世界的知识对照起来",stat:"intellect",dc:12,ok:"你们发现一些咒语的结构和数学规律很相似。梅芙兴奋地记下了几页笔记。",bad:"你们越讨论越糊涂，最后决定等上课再问教授。",fx:{knowledge:2,relation:{id:"maeve_clarke",delta:8}}},
{label:"告诉她不懂很正常，慢慢来",stat:"charm",dc:10,ok:"她明显放松下来，答应以后一起复习。",bad:"她笑着说自己没那么紧张，只是随口问问。",fx:{relation:{id:"maeve_clarke",delta:5}}},
{label:"借她一本自己的入学读物",when:{books:true},stat:null,dc:0,ok:"梅芙接过书，答应下车前还给你。",bad:"",fx:{relation:{id:"maeve_clarke",delta:7}}}
]},
{ id:"train_rowan_owl",place:"train",title:"罗温不肯说的事",when:{flag:"met_rowan_pike"},text:"罗温一直在检查猫头鹰笼子的门闩。你注意到他手腕上有一道新鲜的抓痕，他却说只是被羽毛刮到了。",opts:[
{label:"拿出干净布条帮他包扎",stat:"charm",dc:10,ok:"罗温终于承认猫头鹰是他偷偷带上车的受伤野鸟。他拜托你别告诉列车员。",bad:"他谢绝了你的帮助，但把笼子挪到了更稳的位置。",fx:{relation:{id:"rowan_pike",delta:7},item:"干净布条"}},
{label:"提醒他不要隐瞒动物受伤的情况",stat:"courage",dc:12,ok:"他沉默片刻，最终决定到站后找学校的管理员求助。",bad:"他觉得你在指责自己，暂时不愿继续谈。",fx:{relation:{id:"rowan_pike",delta:4}}},
{label:"转移话题，聊聊猫头鹰的名字",stat:"charm",dc:9,ok:"罗温告诉你它叫雾点，声音一下子柔和了许多。",bad:"他只简短地回答了名字。",fx:{relation:{id:"rowan_pike",delta:3}}}
]},
{ id:"sorting_quiet_student",place:"hall",when:{yearMax:1,chapterMin:2,chapterMax:3,notFlag:"metVioletAtMalkin"},title:"分院前的深呼吸",text:"新生队伍里，一个戴着圆框眼镜的女孩反复数着自己的手指。她每数到十就重新开始，像是这样就能让紧张消失。",opts:[
{label:"陪她数到队伍移动",stat:"charm",dc:10,ok:"她终于笑了，说自己叫维奥莱特·卡文迪许。你们约好分院后再见。",bad:"她仍然紧张，但记住了你的善意。",fx:{relation:{id:"violet",delta:10}}},
{label:"讲一个自己也紧张的小糗事",stat:"courage",dc:11,ok:"她笑出声，肩膀放松了不少。",bad:"你的故事没能逗笑她，但她向你道了谢。",fx:{relation:{id:"violet",delta:7}}},
{label:"给她留一点独处的空间",stat:null,dc:0,ok:"你没有追问。她在队伍向前时朝你点了点头。",fx:{relation:{id:"violet",delta:3}}}
]},
{ id:"sorting_hat_whisper",core:true,place:"hall",when:{yearMax:1,chapterMin:3,after:"core_11_black_lake_ferry"},title:"分院帽的密谈",text:"轮到你之前，分院帽忽然轻轻动了一下。它的帽檐朝你偏过来，像是想说些什么，却又被礼堂的掌声打断。",opts:[
{label:"集中精神，试着听清它的声音",stat:"courage",dc:13,ok:"你听见一句模糊的话：「选择不是终点。」那声音很快消失。",bad:"掌声盖过了低语，你什么也没听清。",fx:{clue:"sorting_whisper"}},
{label:"把注意力放回眼前的分院仪式",stat:"intellect",dc:10,ok:"你提醒自己先完成眼前的事，心情逐渐平静。",bad:"你仍有些心神不宁。",fx:{knowledge:1}},
{label:"不去猜测帽子想说什么",stat:null,dc:0,ok:"你安静等待自己的名字被叫到。",fx:{}}
]},
{ id:"hall_spilled_pumpkin",place:"hall",when:{yearMax:1,chapterMin:2,chapterMax:4,notFlag:"metVioletAtMalkin"},title:"南瓜汁泼洒事件",text:"晚餐刚开始，一只高脚杯被碰倒，南瓜汁沿着长桌流向一摞羊皮纸。坐在旁边的学生急得站了起来。",opts:[
{label:"用餐巾及时挡住纸张",stat:"physique",dc:10,ok:"你挡住了大部分液体，纸张只湿了边角。",bad:"墨迹晕开了一小片，学生仍向你道谢。",fx:{relation:{id:"violet",delta:4}}},
{label:"施展清理咒",stat:"magic",dc:13,ok:"桌面和羊皮纸都恢复干净，周围响起几声赞叹。",bad:"咒语把杯子也弄得一尘不染，却没清理干净汁液。",fx:{magic:1},fail:{mana:-2}},
{label:"帮忙把其他书本移开",stat:"charm",dc:9,ok:"大家很快清出一块干燥的地方。",bad:"你来不及搬完，纸张还是沾湿了。",fx:{charm:1}}
]},
{ id:"library_ivy_catalogue",place:"library",title:"艾薇的索书卡",when:{flag:"met_ivia"},text:"艾薇在目录柜前翻找一张早已泛黄的索书卡。她说这本书不在公开书架上，但旧目录里留下过记录。",opts:[
{label:"帮她按编号查找旧目录",stat:"intellect",dc:13,ok:"你们找到一本被移入档案室的校史补遗。艾薇把抄录的编号交给你。",bad:"编号似乎被改过，你们暂时无从查起。",fx:{clue:"archive_catalogue",relation:{id:"ivia",delta:8}}},
{label:"问她为什么对这本书这么执着",stat:"charm",dc:11,ok:"艾薇说她哥哥曾提到过这本书，之后却再也不肯谈起。",bad:"她把索书卡收起来，说现在还不是时候。",fx:{relation:{id:"ivia",delta:5}}},
{label:"建议先完成当天的阅读任务",stat:null,dc:0,ok:"艾薇叹了口气，把卡片夹进课本。",fx:{relation:{id:"ivia",delta:2}}}
]},
{ id:"library_book_falls",place:"library",title:"高处落下的书",text:"书架顶层传来一声闷响，一本厚重的魔法生物图鉴正摇摇欲坠。下面坐着一个专心抄笔记的一年级学生。",opts:[
{label:"冲过去接住书",stat:"physique",dc:12,ok:"你稳稳接住了书，学生连忙向你道谢。",bad:"书砸在桌边，幸好没有碰到人。",fx:{courage:1},fail:{energy:-2}},
{label:"提醒学生躲开，再用魔法托住书",stat:"magic",dc:13,ok:"书在半空停住，平稳地落到桌面。",bad:"咒语只减缓了下落速度，书角还是磕出了凹痕。",fx:{magic:1},fail:{mana:-2}},
{label:"请格雷女士处理",stat:null,dc:0,ok:"格雷女士用魔杖把书取下来，并警告所有人不要在书架间奔跑。",fx:{knowledge:1}}
]},
{ id:"library_margin_argument",place:"library",title:"两种互相矛盾的批注",text:"你发现一本旧教材的页边写着两种完全相反的咒语解释。两种笔迹似乎来自不同年代，最后一行都写着同一个名字缩写。",opts:[
{label:"逐句比较两种解释",stat:"intellect",dc:14,ok:"你发现其中一种批注是后来补上的纠错说明。",bad:"两种说法都像是有道理，你决定先不下结论。",fx:{clue:"contradictory_notes",knowledge:1}},
{label:"把书借给艾薇一起研究",when:{flag:"met_ivia"},stat:"charm",dc:10,ok:"艾薇认出其中一个缩写，答应与你继续调查。",bad:"她认为需要更多资料才能判断。",fx:{relation:{id:"ivia",delta:7}}},
{label:"抄下页码后归还原位",stat:null,dc:0,ok:"你留下记录，没有擅自带走这本旧书。",fx:{}}
]},
{ id:"classroom_wrong_cauldron",place:"classroom",title:"冒泡的坩埚",text:"魔药课上，隔壁桌的坩埚开始冒出不寻常的紫色泡沫。气味像烧焦的薄荷，桌边的学生已经慌了。",opts:[
{label:"按课本步骤降低火焰",stat:"intellect",dc:13,ok:"泡沫慢慢消退，坩埚没有炸开。教授记下了你的冷静。",bad:"火焰降得太晚，泡沫溅到桌面。",fx:{knowledge:1},fail:{energy:-2}},
{label:"提醒同学后退并叫教授",stat:"courage",dc:10,ok:"你及时清出空间，教授赶来处理了坩埚。",bad:"你喊得太迟，几个人还是被熏得咳嗽。",fx:{courage:1}},
{label:"尝试用魔杖压住泡沫",stat:"magic",dc:15,ok:"泡沫被一层薄薄的魔力压回坩埚。",bad:"魔力让泡沫变得更大，教授立刻接手。",fx:{magic:1},fail:{mana:-3}}
]},
{ id:"classroom_partner",place:"classroom",title:"没人愿意搭档",text:"教授要求两人一组练习基础咒语。教室里很快配好了搭档，只剩一个新生独自站在桌边，假装自己并不在意。",opts:[
{label:"主动邀请他与你一组",stat:"charm",dc:10,ok:"他叫西奥·贝内特，练习结束后主动提出下次继续搭档。",bad:"他紧张得几乎说不出话，但仍认真完成了练习。",fx:{relation:{id:"theo_bennett",delta:10}}},
{label:"先观察他的练习，再给出建议",stat:"intellect",dc:12,ok:"你指出了他挥杖时的一个小问题，他很快改正。",bad:"你的建议不太准确，他还是决定自己多练几次。",fx:{knowledge:1,relation:{id:"theo_bennett",delta:5}}},
{label:"等教授重新安排搭档",stat:null,dc:0,ok:"教授把你们分到一组，练习平稳结束。",fx:{relation:{id:"theo_bennett",delta:3}}}
]},
{ id:"classroom_spell_sparks",place:"classroom",title:"失控的火花",text:"一名学生念错了咒语，魔杖尖迸出一串蓝白色火花，点燃了桌上的羊皮纸边缘。",opts:[
{label:"用清水咒扑灭火苗",stat:"magic",dc:12,ok:"火苗很快熄灭，纸张只留下焦黄的边缘。",bad:"水流偏到一旁，教授及时赶来。",fx:{magic:1},fail:{mana:-2}},
{label:"把羊皮纸拖到空地",stat:"physique",dc:11,ok:"你把燃烧的纸张移到石地上踩灭。",bad:"纸张碎成灰烬，你的手指被烫了一下。",fx:{courage:1},fail:{energy:-2}},
{label:"提醒全班后退",stat:"charm",dc:9,ok:"大家迅速让开，教授轻松处理了火苗。",bad:"没人听清你的提醒，教授只好大声指挥。",fx:{charm:1}}
]},
{ id:"courtyard_violet",place:"courtyard",title:"维奥莱特的纸风车",when:{flag:"metVioletAtMalkin"},text:"维奥莱特坐在庭院台阶上，膝头放着一只用羊皮纸折成的风车。她说只要风吹过，它就会转，但今天怎么也不肯动。",opts:[
{label:"检查折痕和轴心",stat:"intellect",dc:11,ok:"你发现纸轴卡住了。修好后，风车在微风里转了起来。",bad:"你把折痕弄得更乱，只好让她重新折一只。",fx:{relation:{id:"violet",delta:8},item:"羊皮纸风车"}},
{label:"用轻柔的魔力制造一阵风",stat:"magic",dc:13,ok:"风车转得飞快，维奥莱特笑得停不下来。",bad:"风太大，风车飞到了草地另一边。",fx:{relation:{id:"violet",delta:6}},fail:{mana:-2}},
{label:"坐下来陪她休息",stat:null,dc:0,ok:"你们聊起各自的家乡，时间悄悄过去了。",fx:{relation:{id:"violet",delta:4}}}
]},
{ id:"courtyard_luca_chess",place:"courtyard",title:"卢卡的棋局",when:{flag:"met_luca"},text:"卢卡在石桌上摆了一盘巫师棋，棋子却全都背对着棋盘中央。他说这盘棋只接受不按常理出牌的人。",opts:[
{label:"观察棋子移动的规律",stat:"intellect",dc:13,ok:"你发现棋子在故意保护一个空位。卢卡满意地把棋盘让给你。",bad:"你被棋子绕得眼花，卢卡笑着收起棋盘。",fx:{relation:{id:"luca",delta:8},clue:"luca_chess"}},
{label:"用大胆的牺牲打破僵局",stat:"courage",dc:14,ok:"你牺牲一枚棋子，反而打开了整条路线。",bad:"棋子们一致抗议你的走法，棋盘拒绝继续。",fx:{relation:{id:"luca",delta:6}}},
{label:"问他为什么总把棋局弄得这么复杂",stat:"charm",dc:10,ok:"卢卡说，简单的棋局只会让人太早露出目的。",bad:"他耸耸肩，没有解释。",fx:{relation:{id:"luca",delta:3}}}
]},
{ id:"courtyard_broom",place:"courtyard",title:"扫帚上的裂纹",text:"一把旧扫帚靠在庭院墙边，木柄上有一道细小裂纹。一个学生正准备骑上去试飞。",opts:[
{label:"劝他先检查扫帚",stat:"charm",dc:10,ok:"他停了下来。你们找来管理员，避免了一次危险的试飞。",bad:"他觉得你太谨慎，还是决定先试一下。",fx:{courage:1}},
{label:"仔细检查裂纹是否伤到核心",stat:"intellect",dc:13,ok:"你判断出裂纹已经深入木芯，管理员随后收走了扫帚。",bad:"你无法确定裂纹深度，决定不冒险。",fx:{knowledge:1}},
{label:"陪他去找一把安全的练习扫帚",stat:null,dc:0,ok:"你们在器材棚找到一把备用扫帚。",fx:{relation:{id:"finn",delta:4}}}
]},
{ id:"common_nina_tea",place:"common",title:"妮娜的草药茶",when:{flag:"met_nina"},text:"妮娜在壁炉边摆出几片晒干的叶子。她说这是她家乡常用的安神草药，但不确定能不能和巫师茶混在一起。",opts:[
{label:"先查阅草药课笔记",stat:"intellect",dc:12,ok:"你确认这种叶片可以少量泡饮。茶香让整个角落都安静下来。",bad:"笔记没有提到这种植物，妮娜决定不冒险。",fx:{knowledge:1,relation:{id:"nina",delta:7}}},
{label:"请妮娜讲讲她家乡的植物",stat:"charm",dc:10,ok:"她讲了很久，还送你一小包干叶。",bad:"她今天有些疲倦，只说改天再聊。",fx:{item:"安神草叶",relation:{id:"nina",delta:5}}},
{label:"建议先不要尝试未知配方",stat:"courage",dc:9,ok:"妮娜赞同谨慎一点，把叶片收进纸袋。",bad:"她觉得你太紧张，但还是没有泡茶。",fx:{relation:{id:"nina",delta:3}}}
]},
{ id:"common_missing_scarf",place:"common",title:"壁炉边的围巾",text:"壁炉旁有一条学院围巾，边角沾着灰。公共休息室里没人承认是自己的，只有一名低年级学生一直往那边看。",opts:[
{label:"把围巾递给那个学生",stat:"charm",dc:10,ok:"他松了口气，说那是姐姐送的礼物。",bad:"他摇头否认，等你离开后才悄悄拿走。",fx:{charm:1}},
{label:"先把围巾放到失物招领处",stat:null,dc:0,ok:"你把围巾交给级长，避免它继续沾灰。",fx:{points:1}},
{label:"检查围巾上的姓名标签",stat:"intellect",dc:11,ok:"你在内侧发现了一个缝得很小的名字缩写。",bad:"标签已经磨损，看不清字迹。",fx:{clue:"lost_scarf"}}
]},
{ id:"staircase_wrong_turn",place:"staircase",title:"突然改变方向的楼梯",text:"你刚踏上楼梯，整段台阶便缓缓转向。身后传来一声惊呼，另一个学生被困在两段楼梯之间的平台上。",opts:[
{label:"抓住扶手，伸手拉他过来",stat:"courage",dc:13,ok:"你们在楼梯完全转动前回到平台。",bad:"你没能抓牢，只好等楼梯停稳再过去。",fx:{courage:1},fail:{energy:-3}},
{label:"观察楼梯转动的节奏",stat:"intellect",dc:14,ok:"你找到转动间隙，带他从另一侧安全下来。",bad:"楼梯转得比你预想更快，你们只能等它停下。",fx:{knowledge:1}},
{label:"大声呼叫附近的画像",stat:"charm",dc:10,ok:"画像骑士指引你们抓住栏杆，顺利脱困。",bad:"画像们互相争吵，没能给出一致建议。",fx:{charm:1}}
]},
{ id:"staircase_portrait_riddle",place:"staircase",title:"画像骑士的谜语",when:{flag:"met_portrait"},text:"画像骑士今天没有抱怨画框歪斜。他清了清嗓子，说有一道谜语只告诉真正听过他故事的人。",opts:[
{label:"猜测答案与城堡的移动楼梯有关",stat:"intellect",dc:13,ok:"骑士满意地点头，告诉你一条通往旧走廊的近路。",bad:"他大笑三声，说你还没听懂谜面。",fx:{clue:"portrait_route"}},
{label:"用礼貌换取一点提示",stat:"charm",dc:11,ok:"他透露答案与「被遗忘的门」有关。",bad:"他坚持要你自己猜。",fx:{clue:"portrait_route"}},
{label:"承认自己暂时想不到",stat:null,dc:0,ok:"骑士说至少你比那些乱猜的人诚实。",fx:{courage:1}}
]},
{ id:"dorm_midnight_noise",place:"dorm",title:"熄灯后的窸窣声",text:"熄灯后，床帷外传来窸窣声。有人似乎在翻找什么，随后一声轻轻的抽泣被枕头闷住。",opts:[
{label:"轻声询问是否需要帮忙",stat:"charm",dc:11,ok:"室友说自己弄丢了家里的信。你陪他找到了夹在床脚的信封。",bad:"他不愿说话，但声音很快停了。",fx:{charm:1,clue:"roommate_letter"}},
{label:"打开床头灯，查看地面",stat:"courage",dc:10,ok:"你发现一只打翻的墨水瓶和被染黑的信纸。",bad:"灯光惊醒了其他人，级长提醒大家安静。",fx:{knowledge:1}},
{label:"不打扰别人，继续休息",stat:null,dc:0,ok:"你把帷帐拉好。过了一会儿，窸窣声也停了。",fx:{}}
]},
{ id:"dorm_letter_home",place:"dorm",title:"一封没有寄出的家书",text:"你的书桌上多了一张折好的羊皮纸，显然有人误把它放在了这里。信上写着「我在这里过得很好」，但后面一句被墨水涂掉了。",opts:[
{label:"把信交给级长",stat:"charm",dc:9,ok:"级长找到了失主，并提醒大家保管好私人信件。",bad:"级长暂时没查到是谁的信。",fx:{points:1}},
{label:"不读内容，放到公共失物处",stat:null,dc:0,ok:"你没有窥探别人的隐私，把信放进了失物盒。",fx:{courage:1}},
{label:"观察被涂掉的墨迹",stat:"intellect",dc:14,ok:"你看出那不是普通墨水，而是会遮蔽情绪文字的魔法墨水。",bad:"墨迹已经干透，无法辨认。",fx:{clue:"hidden_letter"}}
]},
{ id:"forest_nina_tracks",place:"forest",title:"月光草旁的脚印",when:{flag:"met_nina"},text:"禁林边缘的月光草被踩倒了一片。妮娜蹲在旁边，神情少见地严肃。她说有人在夜里采走了整株植物。",opts:[
{label:"沿着脚印寻找采摘者",stat:"courage",dc:14,ok:"你们找到一只遗落的手套，线索指向城堡温室。",bad:"脚印在湿土里消失，你们没有继续深入。",fx:{clue:"moonwort_tracks",relation:{id:"nina",delta:7}}},
{label:"检查草茎判断采摘时间",stat:"intellect",dc:12,ok:"你判断出植物是在昨晚被采走的，伤口还很新鲜。",bad:"你没能判断出具体时间。",fx:{knowledge:1}},
{label:"劝妮娜不要再往林子里走",stat:"charm",dc:10,ok:"她同意先告诉温室教授，不再独自调查。",bad:"她觉得你不相信她，独自回了城堡。",fx:{relation:{id:"nina",delta:2}}}
]},
{ id:"forest_injured_creature",place:"forest",title:"灌木里的小生物",text:"一丛冬青灌木里传来细弱的叫声。一只像刺猬般蜷缩的小生物被藤蔓缠住，身上有几处擦伤。",opts:[
{label:"用剪刀慢慢剪开藤蔓",stat:"physique",dc:11,ok:"小生物挣脱后没有逃跑，反而在你鞋边停留片刻。",bad:"它受惊缩得更紧，你只好去找海格求助。",fx:{item:"银色绒刺"}},
{label:"用温和的治疗咒",stat:"magic",dc:14,ok:"伤口渐渐愈合，小生物钻进落叶前留下了一根银色绒刺。",bad:"魔力没有稳定下来，你及时停手。",fx:{magic:1},fail:{mana:-2}},
{label:"记下位置，去找教授",stat:"charm",dc:9,ok:"教授赶来后确认它是受保护的林地生物。",bad:"你回来时它已经不见了。",fx:{courage:1}}
]},
{ id:"hogsmeade_snow",place:"hogsmeade",title:"蜂蜜公爵门前的雪团",text:"蜂蜜公爵门口，一群学生正用魔法把雪团堆成会动的小动物。一个雪兔突然失控，朝街边的玻璃橱窗冲去。",opts:[
{label:"追上雪兔，把它按进雪堆",stat:"physique",dc:12,ok:"雪兔停在橱窗前，变回一团普通的雪。",bad:"你扑空了，店员及时施咒拦住它。",fx:{courage:1}},
{label:"用咒语改变它的方向",stat:"magic",dc:13,ok:"雪兔转向空地，学生们爆发出掌声。",bad:"咒语让它分裂成两只更小的雪兔。",fx:{magic:1},fail:{mana:-2}},
{label:"叫大家一起清出安全空地",stat:"charm",dc:10,ok:"大家配合把雪兔引到空地，橱窗安然无恙。",bad:"人群一时混乱，店主自己解决了问题。",fx:{charm:1}}
]},
{ id:"hogsmeade_three_broom",place:"hogsmeade",title:"三把扫帚的空座位",text:"三把扫帚里只剩一张空桌。桌边坐着一个独自写信的女巫，她把羽毛笔停在半空，似乎不知道该如何继续。",opts:[
{label:"礼貌询问是否介意拼桌",stat:"charm",dc:10,ok:"她告诉你自己曾在霍格沃茨教过短暂的代课课，给你讲了一段旧校园往事。",bad:"她想独处，微笑着婉拒了你。",fx:{clue:"former_teacher"}},
{label:"留意她信纸上的校徽",stat:"intellect",dc:13,ok:"你认出那是几十年前的学院徽记，信件似乎寄给一位旧同学。",bad:"徽记已经褪色，你没能认出来。",fx:{knowledge:1}},
{label:"买一杯热饮后坐到别处",stat:null,dc:0,ok:"你没有打扰她，热饮让寒冷的周末舒服了些。",fx:{item:"热蜂蜜饮"}}
]},
{ id:"hogsmeade_post",place:"hogsmeade",title:"寄不出去的包裹",text:"猫头鹰邮局里，一只灰色猫头鹰拒绝叼起包裹。店员说收件地址写得太含糊，可能是某个早已改名的街区。",opts:[
{label:"帮忙查找旧地图上的街区名称",stat:"intellect",dc:13,ok:"你找到街区的新旧名称对照，包裹终于可以寄出。",bad:"地图版本太旧，仍然找不到地址。",fx:{knowledge:1,item:"旧街区地址抄本"}},
{label:"试着安抚猫头鹰",stat:"charm",dc:11,ok:"猫头鹰愿意叼起包裹，店员向你道谢。",bad:"它仍旧不肯动，店员决定换一只邮差鸟。",fx:{courage:1}},
{label:"建议先联系收件人确认地址",stat:null,dc:0,ok:"店员把包裹暂时收好，等地址核实后再寄。",fx:{}}
]},
{ id:"quidditch_oliver_practice",place:"quidditch",title:"奥利弗的临时训练",when:{flag:"met_finn"},text:"奥利弗在球场边抛起一只旧鬼飞球。今天队伍缺人，他问你愿不愿意试着跑一遍传球路线。",opts:[
{label:"大胆冲向空档接球",stat:"courage",dc:13,ok:"你接住了球，奥利弗兴奋地喊了一声。他说你有比赛意识。",bad:"你和另一名学生撞在一起，球滚出了边线。",fx:{relation:{id:"finn",delta:8},courage:1},fail:{energy:-3}},
{label:"观察队友站位后再移动",stat:"intellect",dc:12,ok:"你准确填补了防守空档，奥利弗认可你的判断。",bad:"你犹豫太久，传球路线已经改变。",fx:{relation:{id:"finn",delta:6},knowledge:1}},
{label:"先帮忙整理球具",stat:"physique",dc:9,ok:"训练结束后奥利弗送你一副旧护腕。",bad:"你把球具搬得有些乱，但还是帮上了忙。",fx:{item:"旧护腕",relation:{id:"finn",delta:4}}}
]},
{ id:"quidditch_snitch_glint",place:"quidditch",title:"草地上的金色闪光",text:"训练结束后，草地边缘闪过一道金色亮光。它不像飞贼那样灵活，却在你靠近时钻进了草根间。",opts:[
{label:"屏住呼吸，慢慢靠近",stat:"courage",dc:12,ok:"你发现那只是一枚遗失的金色袖扣，背面刻着学院旧徽记。",bad:"亮光消失了，你没有找到东西。",fx:{item:"金色旧袖扣",clue:"old_house_badge"}},
{label:"从不同角度观察反光",stat:"intellect",dc:11,ok:"你看出它来自草丛下的金属物件。",bad:"太阳被云遮住，线索断了。",fx:{knowledge:1}},
{label:"叫奥利弗一起来找",when:{flag:"met_finn"},stat:"charm",dc:10,ok:"两人很快找到袖扣，奥利弗认出那是旧队服上的配件。",bad:"奥利弗没找到东西，约你下次再来。",fx:{relation:{id:"finn",delta:4}}}
]},
{ id:"classroom_theo_followup",place:"classroom",title:"西奥的补习请求",when:{flag:"met_theo_bennett"},text:"西奥在课后等着你。他把练习纸递过来，上面同一个咒语被擦掉又重写了十几遍。",opts:[
{label:"陪他从最基础的手势练起",stat:"charm",dc:11,ok:"西奥终于成功施咒。他把写满笔记的练习纸分给你一份。",bad:"今天仍没有成功，但他决定继续练习。",fx:{item:"咒语练习笔记",relation:{id:"theo_bennett",delta:8}}},
{label:"分析每次失败时魔力的变化",stat:"intellect",dc:14,ok:"你发现他总在最后一个音节过早收杖。",bad:"你们暂时找不到稳定的原因。",fx:{knowledge:2,relation:{id:"theo_bennett",delta:5}}},
{label:"告诉他失败不代表没有天赋",stat:"charm",dc:10,ok:"西奥把练习纸收好，终于不再把它揉成一团。",bad:"他低声说自己知道，但还是有些沮丧。",fx:{relation:{id:"theo_bennett",delta:4}}}
]},
{ id:"library_eli_letter",place:"library",title:"没有寄出的地图信",when:{flag:"met_eli_winter"},text:"图书馆窗边，一封没有封口的信压在伊莱的星图下面。信的开头写着「姐姐，如果你真的去过那里……」，后面的字被墨水洇开。",opts:[
{label:"不偷看，提醒伊莱信露在外面",stat:"charm",dc:9,ok:"伊莱把信收好，感谢你尊重他的隐私。他说愿意把地图的事继续告诉你。",bad:"他匆忙收起信，只说自己没事。",fx:{relation:{id:"eli_winter",delta:7}}},
{label:"询问他是否需要帮忙寻找姐姐",stat:"courage",dc:12,ok:"他承认姐姐曾在学校附近调查一处旧遗迹，并给你看了一枚徽章。",bad:"他摇头，说这件事还不想让别人介入。",fx:{clue:"eli_sister_search",relation:{id:"eli_winter",delta:5}}},
{label:"把注意力放回自己的课本",stat:null,dc:0,ok:"你没有追问。伊莱把信夹进星图，继续抄写。",fx:{}}
]},
{ id:"common_violet_music",place:"common",title:"壁炉旁的旧旋律",when:{flag:"metVioletAtMalkin"},text:"维奥莱特坐在壁炉边轻轻哼着一段旋律。她说这首曲子是祖母教的，但每次唱到最后四个音，总会忘记接下来是什么。",opts:[
{label:"陪她慢慢回忆旋律",stat:"charm",dc:11,ok:"你们试了几种节奏，终于把曲子接完整。她把旋律写在羊皮纸上送给你。",bad:"你们没能想起最后一段，但她心情好了许多。",fx:{item:"旧旋律乐谱",relation:{id:"violet",delta:7}}},
{label:"从节拍和重复音推测后半段",stat:"intellect",dc:13,ok:"你找到重复的节奏规律，维奥莱特惊喜地跟着哼了出来。",bad:"推测的旋律并不对。",fx:{knowledge:1,relation:{id:"violet",delta:4}}},
{label:"安静听她唱完",stat:null,dc:0,ok:"你没有打断她。她说有人愿意听就已经很好了。",fx:{relation:{id:"violet",delta:4}}}
]},
{ id:"forest_creature_rescue",place:"forest",title:"第二次出现的银绒",when:{item:"银色绒刺"},text:"你再次经过禁林边缘时，灌木间出现一串细小脚印。那只受伤的小生物似乎记得你，远远停在树根旁。",opts:[
{label:"把银色绒刺放在地上",stat:"charm",dc:10,ok:"它叼起绒刺，留下一颗温热的小种子。",bad:"它没有靠近，很快钻进灌木。",fx:{item:"林地种子"}},
{label:"保持距离，观察它是否恢复",stat:"intellect",dc:12,ok:"你确认它已经能够正常行走，脚印通向更深的林地。",bad:"它很快消失在树影中。",fx:{clue:"forest_creature_return"}},
{label:"去找海格报告它的位置",stat:null,dc:0,ok:"海格答应留意那片灌木，避免其他学生打扰它。",fx:{courage:1}}
]},
{ id:"year_exam_notes",place:"library",title:"考试前的复习桌",text:"考试周前，图书馆几乎找不到空位。桌上摊着一份整理得极好的复习提纲，旁边却没有署名。",opts:[
{label:"借阅提纲并补上自己发现的错误",stat:"intellect",dc:13,ok:"你发现一处小错误并修正了它。第二天，提纲主人留下纸条向你道谢。",bad:"你没能确认内容是否准确，决定只把它当作参考。",fx:{knowledge:2,item:"一年级复习提纲"}},
{label:"把提纲交给格雷女士确认",stat:"charm",dc:10,ok:"她确认这不是禁借资料，并允许学生轮流抄录。",bad:"她暂时收走提纲，准备查明来源。",fx:{points:1}},
{label:"按自己的笔记复习",stat:null,dc:0,ok:"你把桌面整理干净，开始复习自己的课程笔记。",fx:{knowledge:1}}
]},
{ id:"year_feast_seat",place:"hall",title:"学年末宴会的空位",text:"学年末宴会开始前，长桌边还空着一个位置。你看到一位平日不太说话的同学站在门边，似乎不知道该坐到哪里。",opts:[
{label:"招手邀请他坐到你旁边",stat:"charm",dc:10,ok:"他坐下后终于放松下来。你们聊起这一年最难忘的课程。",bad:"他谢过你，还是选择回到自己的朋友身边。",fx:{charm:1}},
{label:"把空位留给晚到的同学",stat:null,dc:0,ok:"你把书包挪开，确保没人会因为找不到位置而尴尬。",fx:{points:1}},
{label:"去找今年帮助过你的朋友",stat:null,dc:0,ok:"你在人群中找到了熟悉的面孔。这个学年发生的事忽然都涌上心头。",fx:{relation:{id:"eli_winter",delta:2},relation2:{id:"maeve_clarke",delta:2}}}
]},
{ id:"year_halloween_pumpkin",place:"hall",title:"南瓜灯里的回声",when:{yearMax:1,dayMin:8},text:"万圣节的夜幕降临时，大礼堂彻底变了模样。上千只黑蝙蝠在施了魔法的天花板下盘旋振翅，半空飘浮着几百只咧嘴大笑的发光南瓜灯。金盘里堆着烤得油亮的野鸡、脆皮土豆和洋葱汤，空气里飘着肉桂与焦糖的暖甜味。托比正往盘子里堆第四块南瓜馅饼，伊芙琳在跟人比谁能一口吞下掉下来的蝙蝠糖，就连平时端着架子的维奥莱特也偷偷多拿了一块烤蜜苹果。你经过一盏裂开的南瓜时，听见里面传来很轻的敲击声，像有人从另一侧敲门。",opts:[
{label:"凑近观察南瓜内部",stat:"intellect",dc:12,ok:"你发现里面藏着一只会模仿声音的小精灵玩偶。它发出一声怪笑后滚到桌下。",bad:"南瓜突然喷出一团彩纸，周围学生笑成一片。",fx:{knowledge:1,item:"南瓜灯彩纸"}},
{label:"用魔杖轻敲南瓜外壳",stat:"magic",dc:13,ok:"南瓜灯亮起一圈蓝色火焰，随后恢复正常。",bad:"火焰闪了一下，差点把你的袖口烤焦。",fx:{magic:1},fail:{energy:-1}},
{label:"叫附近的同学一起来看",stat:"charm",dc:10,ok:"几个人围过来，大家猜测里面是不是藏着皮皮鬼的把戏。",bad:"大家以为你在开玩笑，很快散开。",fx:{charm:1}}
]},
{ id:"year_halloween_costume",place:"common",title:"谁的幽灵床单",when:{yearMax:1,dayMin:8},text:"公共休息室里，一个临时做成幽灵的床单在走廊里飘来飘去。里面的人似乎看不见路，撞得盔甲叮当作响。",opts:[
{label:"拉住床单边缘帮他脱困",stat:"courage",dc:10,ok:"床单被掀开，里面是一个笑得直不起腰的同学院学生。",bad:"你也被床单缠住，两个人一起撞上软椅。",fx:{relation:{id:"violet",delta:3}},fail:{energy:-2}},
{label:"用荧光闪烁照亮前方",stat:"magic",dc:11,ok:"床单下的人终于看清方向，顺利停了下来。",bad:"光芒照得他眼前一花，场面更乱了。",fx:{magic:1},fail:{mana:-1}},
{label:"提醒他别撞到画像和盔甲",stat:"charm",dc:9,ok:"他停下来道歉，还邀请你参加晚上的小型庆祝。",bad:"他没听见，继续在走廊里打转。",fx:{charm:1}}
]},
{ id:"year_first_snow",place:"courtyard",title:"今年的第一场雪",when:{yearMax:1,dayMin:5},text:"清晨，庭院石阶上落了一层薄雪。贾斯珀正用树枝在雪地里画星图，旁边已经有人开始滚雪球。",opts:[
{label:"帮贾斯珀把星图画完整",when:{flag:"met_jasper_finch"},stat:"intellect",dc:12,ok:"你们把几颗冬季星的位置标了出来。贾斯珀答应晚上带你去看真正的星空。",bad:"雪很快被脚印踩乱，星图只剩下一半。",fx:{relation:{id:"jasper_finch",delta:7}}},
{label:"加入雪球大战",stat:"physique",dc:11,ok:"你躲过几枚雪球，还成功命中对方的围巾。",bad:"雪球正中肩膀，你的长袍湿了一大片。",fx:{courage:1},fail:{energy:-2}},
{label:"替大家堆一只雪猫头鹰",stat:"charm",dc:10,ok:"雪猫头鹰很快成了庭院里的焦点，连路过的教授都停下来多看了一眼。",bad:"雪团散了架，但大家还是笑得很开心。",fx:{charm:1}}
]},
{ id:"year_christmas_parcel",place:"dorm",title:"圣诞节前的包裹",when:{yearMax:1,dayMin:11},text:"宿舍床脚多了一个包裹，麻绳上系着一张家里的便条。包裹不大，却传来轻轻的咔哒声，像有什么东西在里面碰撞。",opts:[
{label:"先读完便条，再拆开包裹",stat:null,dc:0,ok:"家人寄来一件实用的小物件，还叮嘱你别把自己累坏。你把便条收进日记。",fx:{item:"家书",charm:1}},
{label:"检查包裹是否有魔法封印",stat:"intellect",dc:12,ok:"你发现封口用了防潮咒。拆开后是一副温暖的羊毛手套。",bad:"封印只是普通的防拆结，你花了些时间才解开。",fx:{item:"羊毛手套",knowledge:1}},
{label:"邀请室友一起拆包裹",stat:"charm",dc:10,ok:"你们分享了包裹里的糖果，宿舍里难得热闹起来。",bad:"室友正忙着写信，只向你道了声圣诞快乐。",fx:{item:"家乡糖果"}}
]},
{ id:"year_christmas_carol",place:"common",title:"壁炉边的圣诞歌",when:{yearMax:1,dayMin:11},text:"壁炉边有人轻声唱起一首古老的圣诞歌。唱到副歌时，几名学生不约而同地加入，连平日最安静的人也跟着打拍子。",opts:[
{label:"跟着旋律一起唱",stat:"charm",dc:10,ok:"歌声渐渐合在一起。你发现自己已经记住了最后一段旋律。",bad:"你唱错了几个音，旁边的人笑着帮你接上。",fx:{relation:{id:"violet",delta:5}}},
{label:"用魔法让壁炉火星随着节拍跳动",stat:"magic",dc:13,ok:"火星变成一串金色光点，在壁炉上方轻轻旋转。",bad:"火星只跳了两下便散开，管理员提醒你注意安全。",fx:{magic:1},fail:{mana:-2}},
{label:"坐在一旁，听大家唱完",stat:null,dc:0,ok:"你把这段旋律记在心里。这个夜晚比平时安静得多。",fx:{charm:1}}
]},
{ id:"year_greenhouse_seedling",place:"classroom",title:"温室借来的幼苗",when:{yearMax:1,dayMin:4},text:"草药学课后，一株幼苗被遗忘在教室门边。叶片边缘泛着银色，标签上只写着「不要让它听见钟声」。",opts:[
{label:"把幼苗带去找斯普劳特教授",stat:"charm",dc:10,ok:"教授认出它是对声波敏感的夜间植物，感谢你没有擅自处理。",bad:"教授已经离开温室，你把幼苗放进安全的阴凉处。",fx:{points:2,item:"植物观察记录"}},
{label:"观察叶片在走廊钟声中的变化",stat:"intellect",dc:14,ok:"钟声响起时，叶片立刻合拢。你记下了它的反应。",bad:"你没等到钟声，幼苗仍旧安静地垂着叶子。",fx:{knowledge:2}},
{label:"用柔和魔力保护幼苗",stat:"magic",dc:13,ok:"一层薄薄的光膜罩住花盆，叶片重新舒展。",bad:"光膜不够稳定，你及时收回魔力。",fx:{magic:1},fail:{mana:-2}}
]},
{ id:"year_astronomy_rooftop",place:"staircase",title:"天文塔的迟到者",when:{yearMax:1,dayMin:6},text:"夜间天文观测快开始了，一个抱着星盘的一年级学生在楼梯平台急得团团转。他把观测时间记错了，眼看就要迟到。",opts:[
{label:"带他走最近的楼梯路线",stat:"courage",dc:11,ok:"你们赶在点名之前抵达天文塔。学生喘着气向你道谢。",bad:"楼梯改变方向，你们还是迟到了几分钟。",fx:{relation:{id:"jasper_finch",delta:6}},fail:{energy:-2}},
{label:"检查星盘，帮他确认观测时间",stat:"intellect",dc:12,ok:"你发现他看错了月相表，其实还有充足时间。",bad:"星盘刻度太复杂，你们只好加快脚步。",fx:{knowledge:1}},
{label:"陪他一起向教授解释",stat:"charm",dc:10,ok:"教授允许你们补上记录，还提醒你们下次提前准备。",bad:"教授要求你们课后补交观测报告。",fx:{points:1}}
]},
{ id:"year_flying_lesson",place:"quidditch",title:"第一次飞行课",when:{yearMax:1,dayMin:2},text:"清晨的风吹得草坪上的青草沙沙作响，二十把老旧的学校扫帚整齐地摆在草地上。鹰眼黄瞳的霍琦夫人叼着银哨，厉声喊出：「伸出右手，喊'起来'！」旁边的伊芙琳只喊了一声，扫帚啪地一下跃进了掌心，她得意地冲你挑了挑眉；而你手底下那把尾枝有点松散的老扫帚，却在草地上倔强地打了个滚，才慢吞吞跳进你手里。",opts:[
{label:"集中精神，清楚地下达指令",stat:"courage",dc:11,ok:"扫帚稳稳跳进你的掌心。你听见旁边有人小声说了句不错。",bad:"扫帚只滚了半圈，你需要再试一次。",fx:{courage:1}},
{label:"观察其他学生的手势和节奏",stat:"intellect",dc:12,ok:"你发现关键不在喊得多大声，而在动作是否坚定。",bad:"你看得太久，霍琦夫人提醒你专心自己的扫帚。",fx:{knowledge:1}},
{label:"先安抚旁边明显害怕的同学",stat:"charm",dc:10,ok:"你们互相鼓励，最后都成功让扫帚飞到手里。",bad:"你们聊得太投入，差点错过练习开始。",fx:{relation:{id:"theo_bennett",delta:4}}}
]},
{ id:"year_broom_fall",place:"quidditch",title:"失控的练习扫帚",when:{yearMax:1,dayMin:2},text:"飞行练习中，一把扫帚突然向上窜去，骑在上面的学生抓不稳把手，整个人歪向一侧。",opts:[
{label:"骑上自己的扫帚追过去",stat:"courage",dc:14,ok:"你赶在他坠落前抓住了他的手臂。霍琦夫人立刻接住你们。",bad:"你没能追上，霍琦夫人及时施咒让他缓缓落地。",fx:{courage:2},fail:{energy:-3}},
{label:"大声提醒他抓紧扫帚",stat:"charm",dc:11,ok:"他听见你的声音，重新抓稳把手。",bad:"风声盖过了你的喊声。",fx:{charm:1}},
{label:"观察扫帚尾部是否有故障",stat:"intellect",dc:13,ok:"你发现扫帚尾枝松脱，及时提醒教授收走它。",bad:"你没看出故障原因，教授检查后才发现问题。",fx:{knowledge:1}}
]},
{ id:"year_spring_revision",place:"library",title:"春季复习小组",when:{yearMax:1,dayMin:14},text:"春天的阳光落在图书馆长桌上。几名一年级学生围着一份复习计划争论不休：有人想先背咒语，有人坚持从魔法史开始。",opts:[
{label:"帮大家排出合理的复习顺序",stat:"intellect",dc:13,ok:"你们按课程难度和考试日期排好了计划，艾薇把它抄进自己的笔记。",bad:"每个人的进度不同，计划很快又被改了几次。",fx:{knowledge:2,relation:{id:"ivia",delta:5}}},
{label:"负责整理每个人的笔记",stat:"charm",dc:11,ok:"你把零散笔记整理成清晰的目录，大家答应共享资料。",bad:"资料太多，你只整理完一部分。",fx:{item:"复习资料夹"}},
{label:"建议大家轮流讲解最难的知识点",stat:"courage",dc:10,ok:"你们轮流站起来讲解，原本最沉默的同学也参与进来。",bad:"一开始没人愿意发言，最后还是各自复习。",fx:{courage:1}}
]},
{ id:"year_exam_practical",place:"classroom",title:"实践考试前的最后练习",when:{yearMax:1,dayMin:15},text:"实践考试前，教室里只剩下几名学生。你反复练习一个基础咒语，忽然发现魔杖尖端的光比平时更稳定。",opts:[
{label:"继续练习，直到动作完全连贯",stat:"magic",dc:14,ok:"咒语一次比一次稳定。你对考试多了几分把握。",bad:"练习太久让你有些疲惫，教授提醒你休息。",fx:{magic:2},fail:{energy:-2}},
{label:"请同学观察自己的动作",stat:"charm",dc:10,ok:"对方指出你总在最后一刻改变手腕角度。",bad:"同学也不确定问题在哪里。",fx:{knowledge:1}},
{label:"收起魔杖，保持状态",stat:null,dc:0,ok:"你决定相信平时的练习，不再临时给自己增加压力。",fx:{courage:1}}
]},
{ id:"year_end_house_points",place:"hall",title:"学院杯揭晓前",when:{yearMax:1,dayMin:16},text:"学年末宴会即将开始，沙漏里的宝石正在缓缓落下。四张长桌上的学生都在猜测学院杯最终会属于谁。",opts:[
{label:"回想这一年自己做过的事",stat:"intellect",dc:10,ok:"你意识到最值得记住的并不是分数，而是一路上帮助过你的人。",bad:"你想起几次不太愉快的失误，决定明年做得更好。",fx:{knowledge:1}},
{label:"和朋友一起等待结果",stat:"charm",dc:10,ok:"你们互相打趣，紧张的气氛轻松了不少。",bad:"大家都太紧张，谁也没说几句话。",fx:{charm:1}},
{label:"为其他学院的努力鼓掌",stat:"courage",dc:9,ok:"你真诚地为获胜者鼓掌，身边的人也跟着站了起来。",bad:"掌声很快被欢呼声淹没，但你仍觉得这是应该做的。",fx:{courage:1}}
]},
{ id:"year_end_departure",place:"hall",title:"返程前的约定",when:{yearMax:1,dayMin:16},text:"学年末宴会渐渐散场，远处传来返程列车的汽笛声。你回头望向城堡的方向，忽然意识到自己已经不再是那个刚穿过砖墙的新生。",opts:[
{label:"和一路同行的朋友约定暑假通信",stat:"charm",dc:10,ok:"你们交换了地址，约定假期也要保持联系。",bad:"大家被家长和行李分散，只来得及匆匆挥手。",fx:{relation:{id:"eli_winter",delta:3}}},
{label:"把这一年的经历写进日记",stat:"intellect",dc:11,ok:"你写下第一学年最难忘的三件事，把日记仔细收好。",bad:"你写了很久，最后只留下几行简短的文字。",fx:{item:"第一学年回忆页"}},
{label:"最后看一眼霍格沃茨特快",stat:null,dc:0,ok:"汽笛声响起。你知道自己还会回到这里。",fx:{courage:1}}
]}

,
{id:"core_01_owl_window",core:true,place:"street",title:"猫头鹰的敲窗方式",when:{yearMax:1},text:"你刚走进对角巷，一只灰白色猫头鹰便落在橱窗外。它没有立刻递信，而是先用喙轻敲玻璃：两短、一长、再一短。店员说，这像是某个巫师家庭约定的暗号。",opts:[
{label:"按相同节奏轻敲玻璃回应",stat:"insight",dc:12,ok:"猫头鹰把一张折好的便笺递给你。上面写着：‘欢迎来到魔法世界，别忘了抬头看路。’",bad:"猫头鹰歪头看了你一会儿，最后还是把信交给店员。",fx:{knowledge:1,clue:"owl_knock"}},
{label:"请店员检查猫头鹰脚环",stat:"charm",dc:10,ok:"脚环里藏着一张入学清单的补充页，你提前知道了几件容易忘记的物品。",bad:"店员没找到额外信息，只提醒你不要惊扰送信的猫头鹰。",fx:{charm:1}},
{label:"安静等待它自己决定",stat:null,dc:0,ok:"猫头鹰确认你没有恶意，轻轻把信封放在窗台。",fx:{item:"猫头鹰便笺"}}
]},
{id:"core_02_fireplace_ash",core:true,place:"pub",title:"破釜酒吧的壁炉灰",when:{yearMax:1,after:"core_01_owl_window"},text:"破釜酒吧的壁炉刚熄过一场火。你发现灰烬里有一道没有被烧尽的圆形印记，像是有人用火焰把某个符号留在了砖面上。酒吧老板提醒你别把手伸进热灰里。",opts:[
{label:"等壁炉冷却后仔细辨认印记",stat:"intellect",dc:12,ok:"你辨认出那是旧式飞路网的标记，老板告诉你如何安全使用壁炉。",bad:"灰烬散开了，印记无法复原。",fx:{knowledge:1,clue:"leaky_fireplace_mark"}},
{label:"帮忙清理壁炉周围的灰",stat:"physique",dc:10,ok:"老板送你一杯热饮，并告诉你一段关于酒吧老客人的传闻。",bad:"灰尘呛得你连打几个喷嚏。",fx:{energy:2}},
{label:"询问老板是否有人刚刚匆忙离开",stat:"charm",dc:11,ok:"老板提到一位披斗篷的陌生人，曾在离开前朝翻倒巷方向看了一眼。",bad:"老板不愿谈论客人的行踪。",fx:{clue:"leaky_stranger"}}
]},
{id:"core_03_gringotts_queue",core:true,place:"bank",title:"古灵阁的“排队插曲”",when:{yearMax:1,after:"core_02_fireplace_ash"},text:"古灵阁大厅里排着长队。一位年长女巫的号码牌被风吹到了柜台底下，后面的人开始抱怨队伍停住了。妖精柜员冷冷地敲了敲桌面，要求所有人按顺序等待。",opts:[
{label:"帮女巫捡回号码牌，并请大家稍等",stat:"charm",dc:12,ok:"队伍恢复秩序，女巫向你道谢，还告诉你金库矿车的安全规矩。",bad:"有人误以为你插队，队伍里响起几句抱怨。",fx:{charm:1,clue:"gringotts_queue"}},
{label:"观察柜台编号，提醒柜员漏叫了一个号码",stat:"insight",dc:13,ok:"你发现叫号牌被夹在账簿里。柜员虽然不情愿，还是承认了疏漏。",bad:"你看错了号码，反而耽误了几分钟。",fx:{knowledge:1}},
{label:"安静排队，不参与争执",stat:null,dc:0,ok:"你耐心等到自己的号码，手续顺利完成。",fx:{courage:1}}
]},
{id:"core_05_malkin_bench",core:true,place:"robe",title:"摩金夫人长袍店的并排木凳",when:{yearMax:1,after:"diagon_wand_wrong_fit"},text:"量身结束后，你和另一名新生被安排坐在同一条长凳上等候。她正反复整理袖口，担心新校袍会不会让自己看起来格格不入。",opts:[
{label:"主动介绍自己，聊聊即将入学的事",stat:"charm",dc:11,ok:"你们交换了名字和学院猜测。她记住了你的名字，日后遇见时会主动打招呼。",bad:"你们只聊了几句天气，随后各自离开。",fx:{charm:1,clue:"malkin_new_friend"}},
{label:"帮她检查长袍尺寸是否合身",stat:"insight",dc:10,ok:"你发现肩线需要微调。摩金夫人夸你观察仔细。",bad:"你没看出问题，店员最后还是重新量了一次。",fx:{knowledge:1}},
{label:"把自己的紧张也说出来",stat:"courage",dc:10,ok:"她笑了起来：“原来不止我一个人紧张。”你们都放松了不少。",bad:"你说得有些结巴，但她仍然认真听完。",fx:{energy:2}}
]},
{id:"core_06_knockturn_owl",core:true,place:"pet",title:"翻倒巷路口的阴影与咿啦猫头鹰商店",when:{yearMax:1,after:"core_05_malkin_bench"},text:"前往咿啦猫头鹰商店时，你在翻倒巷路口看见一团不自然的阴影。它没有跟着路灯移动，反而像在观察来往的学生。商店里的猫头鹰突然同时转头，盯住了那条巷子。",opts:[
{label:"留在明亮的街道，观察阴影的动向",stat:"insight",dc:13,ok:"你发现那只是被旧招牌扭曲的影子，但招牌背后夹着一张陌生的路线图。",bad:"阴影很快消失，你没有看清它的来源。",fx:{clue:"knockturn_shadow"}},
{label:"进入猫头鹰商店，请店员帮忙辨认",stat:"charm",dc:11,ok:"店员认出那是某种遮光咒留下的残痕，并提醒你不要独自靠近翻倒巷。",bad:"店员只让你先挑选宠物，不愿谈论巷子。",fx:{knowledge:1}},
{label:"追向巷口一探究竟",stat:"courage",dc:15,ok:"你在巷口找到一枚黑羽，随后及时退回人多的街道。",bad:"巷内传来脚步声，你立刻退了回来，体力消耗不少。",fx:{item:"黑色猫头鹰羽毛",clue:"knockturn_shadow"},fail:{energy:-4}}
]},
{id:"core_07_platform_wall",core:true,place:"street",title:"隔墙之前的最后一刻",when:{yearMax:1,after:"core_06_knockturn_owl"},text:"九又四分之三站台的入口就在眼前。身后的家人还在叮嘱你，行李车上的猫头鹰也开始不安地拍翅。你只剩下最后一点时间决定如何穿过那面看似普通的砖墙。",opts:[
{label:"深吸一口气，坚定地推车冲向隔墙",stat:"courage",dc:5,ok:"你穿过砖墙时耳边响起列车汽笛。你第一次真正相信自己属于这个世界。",bad:"行李车撞在墙边，你踉跄着退了回来，列车员赶来帮忙。",fx:{courage:1},fail:{energy:-3}},
{label:"先安抚担心的家人，再寻找入口",stat:"charm",dc:12,ok:"你让家人放心后顺利穿过屏障，口袋里多了一块麻瓜巧克力。",bad:"告别拖得太久，最后由站台工作人员带你穿过入口。",fx:{item:"麻瓜巧克力"}},
{label:"帮助一位迷路的家长找到正确入口",stat:"insight",dc:11,ok:"你发现对方一直盯着错误的砖墙，带他找到入口，也听到一则学院传闻。",bad:"你们一起绕了一圈，最终还是列车员指出了正确位置。",fx:{clue:"platform_rumor"}}
]},
{id:"core_08_train_luggage",core:true,place:"train",title:"列车走廊的行李箱事故",when:{yearMax:1,chapterMin:1,after:"core_07_platform_wall"},text:"列车转弯时，一个沉重的行李箱从架子上滑落，正朝赛琳娜·弗利砸去。她手里的星图散了一地，另一只手还抓着快要掉下来的猫头鹰笼。",opts:[
{label:"冲过去护住赛琳娜并接住行李箱",stat:"physique",dc:7,ok:"你稳稳接住箱子。赛琳娜接过行李时，看你的眼神明显柔和了。",bad:"箱子擦过你的肩膀，但赛琳娜及时躲开。她仍低声道了谢。",fx:{relation:{id:"selena",delta:12},courage:1},fail:{relation:{id:"selena",delta:3},energy:-3}},
{label:"施展漂浮咒托住行李箱",stat:"magic",dc:10,ok:"箱子在半空停住，星图完好无损。赛琳娜难得露出一点笑意。",bad:"咒语偏了一点，笔记边缘被烧黑。赛琳娜皱着眉把笔记收了起来。",fx:{relation:{id:"selena",delta:15},magic:1},fail:{relation:{id:"selena",delta:-2},mana:-3}},
{label:"提醒她躲开，自己不冒险接箱",stat:"charm",dc:9,ok:"赛琳娜及时闪开，行李箱砸在空座位上。",bad:"你喊得太晚，箱子撞在座椅边缘。",fx:{charm:1}}
]},
{id:"core_09_every_flavor_beans",core:true,place:"train",title:"餐车与比比多味豆的陷阱",when:{yearMax:1,chapterMin:1,after:"core_08_train_luggage"},text:"餐车推过车厢。汉娜·米勒把一盒比比多味豆递给你，笑着说里面有草莓、柠檬，也可能有耳垢、泥土和臭袜子味。",opts:[
{label:"闭上眼睛，勇敢地直接吃一颗",stat:null,dc:0,ok:"你咬到一颗意外好吃的水果味豆子。汉娜笑得眼睛都弯了。",bad:"一股臭袜子味直冲鼻腔，你差点把豆子吐出来。",fx:{relation:{id:"hannah",delta:12},courage:1},fail:{energy:-2}},
{label:"先观察颜色与气味，挑一颗草莓味",stat:"insight",dc:9,ok:"你挑中了草莓味。汉娜·米勒惊喜地拍了拍你的胳膊。",bad:"你判断失误，咬到一颗辣椒味豆子。",fx:{relation:{id:"hannah",delta:8},insight:1},fail:{energy:-2}},
{label:"拿出自己准备的三明治分享",stat:null,dc:0,ok:"你们交换了食物，汉娜称赞你的准备很周到。",fx:{relation:{id:"nora",delta:6},energy:3}}
]},
{id:"core_10_frost_potion",core:true,place:"train",title:"车厢冷气与意外泄露的冰霜药剂",when:{yearMax:1,chapterMin:1,after:"core_09_every_flavor_beans"},text:"隔壁车厢突然冷得像冬夜。一个药剂瓶从行李袋里滚出，瓶口裂开，蓝白色冰霜沿着地板蔓延。格温和艾琳·韦斯特正试图让其他新生远离。",opts:[
{label:"用温和的火焰咒烘暖瓶口",stat:"magic",dc:13,ok:"冰霜停止蔓延，瓶子被安全封住。格温认可你的冷静。",bad:"火焰太强，瓶口发出一声脆响，你立刻停手。",fx:{magic:1,relation:{id:"gwen",delta:5}},fail:{mana:-3}},
{label:"提醒大家不要直接倒热水，先辨认药剂",stat:"intellect",dc:12,ok:"你判断出药剂受热会爆裂，诺拉赶来用正确方法处理。",bad:"你没能辨认成分，只好退到安全距离等待教授。",fx:{knowledge:1,relation:{id:"nora",delta:6}}},
{label:"关上车厢门，组织大家暂时等待",stat:"charm",dc:10,ok:"冷气没有扩散到其他车厢，艾琳向你点头致谢。",bad:"大家仍然冻得发抖，但没有人受伤。",fx:{relation:{id:"erin",delta:5},charm:1}}
]},
{id:"core_11_black_lake_ferry",core:true,place:"hall",title:"暴风雨中的黑湖渡船",when:{yearMax:1,chapterMin:2,after:"core_10_frost_potion"},text:"抵达霍格沃茨前，暴风雨突然压向黑湖。渡船剧烈摇晃，一只蟾蜍从船沿滑落，诺拉伸手去抓，却差点失去平衡。湖面下有巨大的影子一闪而过。",opts:[
{label:"冒险伸手捞回蟾蜍",stat:"courage",dc:14,ok:"你抓住蟾蜍，也被一股从水下托起的力量推回船内。",bad:"你没抓住蟾蜍，自己也被淋得透湿。",fx:{courage:1,relation:{id:"nora",delta:8}},fail:{energy:-4}},
{label:"用动物亲和安抚蟾蜍并召回它",stat:"insight",dc:13,ok:"蟾蜍顺着你的声音跳回船上。水下的巨影短暂托住船身，像是在回应你。",bad:"蟾蜍被浪花卷走，诺拉仍向你道谢。",fx:{relation:{id:"nora",delta:10},clue:"black_lake_shadow"}},
{label:"抓紧船帮，提醒所有人降低重心",stat:"physique",dc:11,ok:"渡船平稳度过风浪，大家都没有落水。",bad:"你被浪花打湿，但成功稳住身体。",fx:{energy:2}}
]},
{id:"core_13_house_welcome",core:true,place:"common",title:"第一夜的公共休息室迎新",when:{yearMax:1,chapterMin:4,after:"sorting_hat_whisper"},text:"回到公共休息室后，高年级学生为新生准备了小小的迎新仪式。每个学院的传统都不一样，大家都在等你参与。",opts:[
{label:"格兰芬多：接过学长递来的棉花糖，讲一个勇敢的小故事",stat:"courage",dc:10,when:{house:"gryffindor"},ok:"你的故事引来一阵欢呼。你得到一枚红金色小徽章。",bad:"故事讲得有些磕绊，但大家仍然为你鼓掌。",fx:{courage:1,item:"格兰芬多迎新徽章"}},
{label:"拉文克劳：解开鹰环谜题，打开迎新礼盒",stat:"intellect",dc:13,when:{house:"ravenclaw"},ok:"鹰环发出清脆声响，礼盒开启。赛琳娜对你的推理表示认可。",bad:"你没解开谜题，学长给了你一条提示。",fx:{knowledge:1,relation:{id:"selena",delta:5}}},
{label:"赫奇帕奇：按正确顺序敲击木桶，避免醋喷出来",stat:"insight",dc:12,when:{house:"hufflepuff"},ok:"木桶盖弹开，里面是蜂蜜蛋糕和温热饮料。",bad:"木桶喷出一点醋，大家笑着帮你擦干净。",fx:{item:"蜂蜜蛋糕",relation:{id:"nora",delta:5}}},
{label:"斯莱特林：听取地牢休息室的规矩，记住秘密通道",stat:"insight",dc:11,when:{house:"slytherin"},ok:"你记住了几条只有新生才会忽略的规矩，也知道一处隐蔽通道。",bad:"学长只告诉你最基本的规则，剩下的要靠自己观察。",fx:{clue:"slytherin_passage",knowledge:1}}
]},
{id:"core_14_midnight_sigh",core:true,place:"corridor",title:"午夜走廊里的第一声叹息",when:{yearMax:1,chapterMin:5,period:4,after:"core_13_house_welcome"},text:"女生宿舍的帷幔外，雨点顺着高窗玻璃往下滑。同寝室友发出匀称的呼吸声，你披上长袍，轻手轻脚溜下楼。经过公共休息室时，借着壁炉将熄的余烬，你看见托比抱着巫师棋盘在扶手椅上睡得像头小猪，鼻尖旁还摊着半块干乳酪。你没有叫醒他，悄悄走进宵禁后的走廊。白天暖意全散了，冷风从盔甲面罩缝隙里钻出来，发出极轻的呜咽。刚拐过东翼楼梯口，前方十步远的墙脚石板上突然浮现一串湿漉漉的脚印，泛着像融化水银一样的微光。空气里飘来松节油和潮湿画布的味道。走廊壁画里的牧羊女警觉地睁开一只眼，压低声音冲你摆手：「嘘——小姑娘，别再往前踩了，那边半小时前刚走过‘不应该会走的东西’。」",opts:[
{label:"握紧魔杖，蹲下用羊皮纸拓下银墨印痕",stat:"courage",dc:8,ok:"指尖传来刺骨的寒意，仿佛摸到冬天的黑湖水。你飞快拓下印痕——那不是普通颜料，是混了旧魔法的银墨。你记住了它的样子。",bad:"刚蹲下身，一团冰冷的银白雾气穿墙而过——差点没头的尼克哼着跑调小曲飘过，吓得你跌坐在冷地板上，等爬起来时水渍已经彻底蒸发。",fx:{knowledge:2,flag:"saw_silver_ink_day0"},fail:{courage:-1,energy:-5}},
{label:"退到暗处追问壁画：它往哪个方向去了？",stat:"charm",dc:7,ok:"牧羊女撇撇嘴，拿牧羊杖往天花板一指：「往东边废弃走廊去了，走得跟上发条的木偶一样僵硬！」",bad:"牧羊女翻了个白眼，拉上画框里的窗帘装睡：「三更半夜连礼貌都不懂，没看见！」",fx:{knowledge:1,flag:"heard_rumor_day0"}},
{label:"记住学姐的警告，原路退回休息室睡个安稳觉",stat:null,dc:0,ok:"你拍醒睡迷糊的托比让他回男生寝室，自己上楼把异状记在羊皮纸边角。托比临走前含糊咕哝：「明天……早饭帮我留根香肠……」你重新躺下，精神稍微缓了过来。",fx:{energy:5}}
]},
{id:"core_15_potions_quills",core:true,place:"classroom",title:"魔药课：豪猪刺炸锅",when:{yearMax:1,chapterMin:5},text:"坩埚里的药液突然冒出紫色泡沫。有人把豪猪刺放得太早，锅盖开始震动，几滴滚烫药液飞向旁边的学生。",opts:[
{label:"迅速盖住坩埚并按步骤逆向搅拌",stat:"intellect",dc:13,ok:"药液恢复稳定，教授让你记录正确顺序。",bad:"泡沫溅出，你的袖口被染成紫色。",fx:{knowledge:2},fail:{energy:-2,flag:"potions_exploded"}},
{label:"施展冷却咒，先阻止药液继续沸腾",stat:"magic",dc:12,ok:"坩埚温度降下来，避免了更大的爆炸。",bad:"咒语太弱，教授亲自接手。",fx:{magic:1},fail:{mana:-2,flag:"potions_exploded"}},
{label:"提醒同桌后退，自己去叫教授",stat:"charm",dc:10,ok:"大家及时避开，教授赶来处理。",bad:"你喊得太晚，仍有少量药液溅到地上。",fx:{courage:1}}
]},
{id:"core_16_transfiguration_matches",core:true,place:"classroom",title:"变形术课：活体火柴",when:{yearMax:1,chapterMin:5},text:"你们练习把火柴变成针。一根火柴却长出了细小的脚，开始在桌面上逃跑，另一根甚至试图钻进墨水瓶。",opts:[
{label:"稳住魔杖，重新念准变形咒",stat:"magic",dc:12,ok:"火柴恢复成一根银亮的针，教授点头称赞。",bad:"火柴长出更多脚，教授只好把它收进盒子。",fx:{magic:1,knowledge:1}},
{label:"观察火柴的变化，找出咒语偏差",stat:"intellect",dc:13,ok:"你发现自己漏掉了咒尾，修正后成功。",bad:"你没找到偏差，但记住了这次失误。",fx:{knowledge:1}},
{label:"先保护墨水瓶和同桌的课本",stat:"physique",dc:10,ok:"你及时拦住火柴，避免课堂变成灾难。",bad:"墨水洒了一点，不过课本保住了。",fx:{charm:1}}
]},
{id:"core_17_flying_comet",core:true,place:"courtyard",title:"飞行课：老化的横扫星",when:{yearMax:1,chapterMin:5},text:"飞行课上，一把老旧的横扫星突然抖动，扫帚尾枝散开，骑在上面的新生失去平衡。",opts:[
{label:"骑上自己的扫帚追过去，尝试扶稳对方",stat:"physique",dc:13,ok:"你在低空接住对方的手臂，两人平安落地。",bad:"你没能靠近，只能引导对方向草地缓降。",fx:{courage:1},fail:{energy:-3}},
{label:"用咒语减缓扫帚速度",stat:"magic",dc:14,ok:"扫帚速度下降，对方安全落地。",bad:"咒语擦过扫帚尾端，没有造成额外伤害。",fx:{magic:1}},
{label:"大声提醒教授并清空降落区域",stat:"charm",dc:10,ok:"教授及时接手，其他学生也让开了空地。",bad:"场面一度混乱，但没人受伤。",fx:{charm:1}}
]},
{id:"core_18_history_paper",core:true,place:"classroom",title:"魔法史课：纸条外交",when:{yearMax:1,chapterMin:5},text:"莫斯教授讲到一半，前排两名学生开始传纸条争论某位历史人物的学院归属。纸条越传越远，最后落到你的课本上。",opts:[
{label:"写下一条有出处的史料回应",stat:"intellect",dc:12,ok:"两人停止争吵，教授竟然补充了一段课本外的历史。",bad:"你的资料不够完整，争论暂时没有结果。",fx:{knowledge:2}},
{label:"把纸条交给教授，请他裁定",stat:"charm",dc:10,ok:"教授用平淡的语气纠正了双方，课堂恢复秩序。",bad:"教授没收纸条，要求全班课后复习。",fx:{charm:1}},
{label:"画一张两院共同参与事件的示意图",stat:"insight",dc:11,ok:"你发现双方引用的是不同年代的记录，误会终于解开。",bad:"图画得太复杂，旁边同学没看懂。",fx:{knowledge:1}}
]},
{id:"core_19_bouncing_bulbs",core:true,place:"greenhouse",title:"草药课：跳跳球茎大逃亡",when:{yearMax:1,chapterMin:5},text:"一盆跳跳球茎突然从土里弹出，接连撞翻几只花盆。诺拉和菲比正试图拦住它，温室里的其他植物也开始跟着摇晃。",opts:[
{label:"用软布包住球茎，顺着它弹跳的节奏接住",stat:"physique",dc:12,ok:"球茎安静下来。诺拉如释重负地笑了。",bad:"球茎弹到你的肩膀上，最后被教授收进箱子。",fx:{relation:{id:"nora",delta:8},item:"跳跳球茎种子"},fail:{energy:-2}},
{label:"请菲比调整附近的固定装置",stat:"intellect",dc:12,ok:"装置成功限制了球茎的弹跳范围，菲比得意地冲你比了个手势。",bad:"装置反而喷出一串水花，菲比赶紧关掉它。",fx:{relation:{id:"phoebe",delta:8},knowledge:1}},
{label:"保护周围脆弱的幼苗",stat:"charm",dc:10,ok:"你先保住了幼苗，教授称赞你有责任心。",bad:"几片叶子被撞落，但大部分植物安然无恙。",fx:{courage:1}}
]},
{id:"core_20_moving_stairs",core:true,place:"staircase",title:"移动楼梯的恶作剧",when:{yearMax:1,chapterMin:5},text:"你走上熟悉的楼梯，平台却在脚下缓缓转向。原本通往图书馆的路变成一面墙，另一侧出现一段从未见过的台阶。",opts:[
{label:"观察楼梯移动的周期，等它停稳",stat:"insight",dc:12,ok:"你记住了楼梯的节奏，找到一条更快的路线。",bad:"楼梯停在陌生平台，你只好原路返回。",fx:{clue:"moving_stair_timing",knowledge:1}},
{label:"跟随墙上的画像骑士寻找出口",stat:"charm",dc:11,ok:"画像骑士指给你一条安全路线。",bad:"骑士故意指错方向，你绕了远路。",fx:{relation:{id:"eli_winter",delta:3}}},
{label:"快速跨过即将合拢的台阶",stat:"physique",dc:14,ok:"你及时跳到另一侧，安全抵达。",bad:"你差点滑倒，被路过的级长扶住。",fx:{courage:1},fail:{energy:-3}}
]},
{id:"core_21_screaming_book",core:true,place:"library",title:"图书馆：尖叫的旧书",when:{yearMax:1,chapterMin:5},text:"一本旧书在书架深处发出尖锐叫声，书页像翅膀一样疯狂拍打。图书管理员格雷女士警告你不要粗暴地拉扯书脊。",opts:[
{label:"按书脊上的编号找到对应目录",stat:"intellect",dc:13,ok:"你发现它被放错了书架，归位后尖叫停止。",bad:"目录页被书页夹住，你只好请管理员帮忙。",fx:{knowledge:2}},
{label:"用安抚咒让书页慢慢合拢",stat:"magic",dc:12,ok:"旧书安静下来，里面夹着一张古老借阅卡。",bad:"咒语让它叫得更响，格雷女士立刻赶来。",fx:{clue:"screaming_book_card"},fail:{mana:-2}},
{label:"先把附近学生带离书架",stat:"charm",dc:10,ok:"没有人被书页划伤，管理员对你的冷静表示认可。",bad:"大家撤离时撞倒了一摞书。",fx:{charm:1}}
]},
{id:"core_22_howler_letter",core:true,place:"hall",title:"猫头鹰邮递：吼叫信",when:{yearMax:1,chapterMin:5},text:"一只猫头鹰把红色信封投到长桌上。信封突然膨胀，里面传出家长的吼声，整座礼堂都安静下来。收信的新生脸色发白。",opts:[
{label:"陪在对方身边，等信件读完",stat:"charm",dc:11,ok:"你没有嘲笑对方。对方向你道谢，之后更愿意与你交谈。",bad:"你不知道该说什么，但至少没有离开。",fx:{charm:1,relation:{id:"maeve_clarke",delta:6}}},
{label:"找教授询问如何安全收起吼叫信",stat:"intellect",dc:12,ok:"教授教你折起封口，声音逐渐变小。",bad:"信件自行读完，最后化成一缕红烟。",fx:{knowledge:1}},
{label:"假装没听见，给对方留出空间",stat:null,dc:0,ok:"你尊重对方的隐私，没有让事情变得更难堪。",fx:{courage:1}}
]},
{id:"core_23_peeves_ink",core:true,place:"corridor",title:"皮皮鬼的臭墨水弹",when:{yearMax:1,chapterMin:5},text:"皮皮鬼从天花板倒挂下来，朝走廊里扔出一串臭墨水弹。墨水溅到墙上后变成会嘲笑人的字句，几个新生被困在角落。",opts:[
{label:"用清洁咒保护墙面和同学",stat:"magic",dc:13,ok:"墨水被收进瓶子，皮皮鬼不满地飞走。",bad:"咒语只清掉一半墨迹，你的袖子也沾上了臭味。",fx:{magic:1},fail:{energy:-2}},
{label:"设法引开皮皮鬼，让同学先离开",stat:"charm",dc:12,ok:"你把它引向空走廊，大家顺利脱身。",bad:"皮皮鬼识破了你的计划，笑着从另一边逃走。",fx:{courage:1}},
{label:"记录它出现的时间与路线",stat:"insight",dc:11,ok:"你发现它总在换课铃后出现，之后可以提前避开。",bad:"你只记住了它的笑声。",fx:{clue:"peeves_route"}}
]},
{id:"core_24_kitchen_fruit_portrait",core:true,place:"hall",title:"厨房果盘画框",when:{yearMax:1,chapterMin:5},text:"大礼堂侧门附近的一幅果盘画像里，梨子突然眨了眨眼。画像后方传来锅碗瓢盆的声音，像是有人在里面忙着准备夜宵。",opts:[
{label:"轻轻挠画像里的梨子",stat:"insight",dc:10,ok:"画像发出咯咯笑声，隐藏入口显现。你记住了厨房的入口方式。",bad:"梨子只是滚了一圈，没有打开入口。",fx:{clue:"kitchen_entrance"}},
{label:"先询问画像里的水果是否愿意帮忙",stat:"charm",dc:11,ok:"梨子主动告诉你厨房的规矩，并送你一块点心。",bad:"画像里的水果假装睡着了。",fx:{item:"厨房点心"}},
{label:"把发现告诉同伴，约好下次一起探索",stat:null,dc:0,ok:"你没有擅自闯入，和伙伴约好以后再来。",fx:{relation:{id:"rowan_pike",delta:4}}}
]},
{id:"core_25_duelling_practice",core:true,place:"duelroom",title:"决斗练习：第一次正面对招",when:{yearMax:1,chapterMin:5},text:"决斗练习开始前，艾琳·韦斯特提醒你不要只顾着攻击。对手已经举起魔杖，场边的学生屏住呼吸。",opts:[
{label:"先用盔甲护身，再寻找反击时机",stat:"magic",dc:12,ok:"你稳稳挡住第一道咒语，并完成一次干净的反击。艾琳朝你点头致意。",bad:"护盾出现裂纹，你及时认输，没有受伤。",fx:{relation:{id:"erin",delta:8},magic:1},fail:{energy:-2}},
{label:"快速施展缴械咒",stat:"courage",dc:14,ok:"对手的魔杖飞出手中，练习赛以漂亮的一击结束。",bad:"咒语擦过对手肩侧，教授叫停比赛。",fx:{courage:1}},
{label:"观察对手的站姿与握杖习惯",stat:"insight",dc:12,ok:"你找到了对方的破绽，下一轮更容易应对。",bad:"你观察得太久，错过了出手时机。",fx:{knowledge:1}}
]},
{id:"core_26_gobstones",core:true,place:"courtyard",title:"高布石赌局",when:{yearMax:1,chapterMin:5},text:"几名学生围着高布石棋盘下注。石子一旦落败就会喷出臭液，罗温提醒你这场赌局的规则似乎被人偷偷改过。",opts:[
{label:"检查石子的排列与规则说明",stat:"intellect",dc:12,ok:"你发现对方把一条规则故意倒过来写，比赛重新开始。",bad:"你没发现问题，第一轮就被臭液喷了一身。",fx:{knowledge:1},fail:{energy:-2}},
{label:"凭手感稳稳推出第一颗石子",stat:"physique",dc:13,ok:"石子沿着边缘停在最佳位置，你赢得一枚小奖章。",bad:"石子偏离棋盘，臭液溅到鞋面。",fx:{item:"高布石奖章"},fail:{charm:-1}},
{label:"邀请罗温一起制定公平规则",stat:"charm",dc:11,ok:"大家同意重赛，罗温笑着把球棒递还给你。",bad:"赌局散了，但罗温仍感谢你出面。",fx:{relation:{id:"rowan_pike",delta:8}}}
]},
{id:"core_27_astronomy_prophecy",core:true,place:"astronomy",title:"天文塔的奇怪预言",when:{yearMax:1,chapterMin:5},text:"你在天文塔的旧星图抄本里看到一段被涂黑的预言：“当钟声少了一次，银色的墨便会寻找回家的路。”页边还画着一只铜鸟。",opts:[
{label:"对照星图，推算预言提到的日期",stat:"intellect",dc:13,ok:"你发现预言对应一次罕见的星象排列，记下了日期。",bad:"星图缺页太多，暂时无法推算。",fx:{knowledge:2,clue:"astronomy_clock_prophecy"}},
{label:"把铜鸟图案抄下来交给赛琳娜",stat:"charm",dc:10,ok:"赛琳娜认出它与古代钟表有关，眼睛一下子亮了。",bad:"她暂时没看出含义，但答应继续研究。",fx:{relation:{id:"selena",delta:8}}},
{label:"保存抄本，留待夜间调查",stat:null,dc:0,ok:"你把预言抄进日记，决定不在课堂上声张。",fx:{clue:"astronomy_clock_prophecy"}}
]},
{id:"core_28_dada_cage",core:true,place:"classroom",title:"黑魔法防御术：笼子的漏洞",when:{yearMax:1,chapterMin:5},text:"课堂展示用的防护笼突然松开一道缝，里面的练习生物撞得铁栏嗡嗡作响。教授正在另一侧处理魔杖故障。",opts:[
{label:"用咒语加固笼门",stat:"magic",dc:13,ok:"笼门重新闭合，练习生物安静下来。",bad:"咒语只固定住一侧，教授赶来完成修复。",fx:{magic:1}},
{label:"找到卡住门闩的金属片",stat:"insight",dc:12,ok:"你取出金属片，笼门恢复正常。",bad:"门闩突然弹开，你及时后退。",fx:{knowledge:1},fail:{energy:-2}},
{label:"疏散同学并提醒教授",stat:"charm",dc:10,ok:"没有学生靠近危险区域，教授称赞你的判断。",bad:"大家退得有些混乱，但无人受伤。",fx:{courage:1}}
]},
{id:"core_29_red_lantern",core:true,place:"staircase",title:"转角处的红灯笼与绿眼睛",when:{yearMax:1,chapterMin:5,period:4,after:"core_14_midnight_sigh"},text:"夜游时，拐角处忽然亮起一盏红色巡夜灯。盔甲缝隙里映出两点绿色反光——洛丽丝夫人正从另一侧走来。",opts:[
{label:"胆识过关后躲进空盔甲",stat:"courage",dc:8,ok:"你屏住呼吸躲过巡查，整条走廊又安静下来。",bad:"盔甲发出刺耳声响，巡夜的脚步停在你身后。这一晚的调查到此为止。",fx:{clue:"night_patrol_evaded"},fail:{points:-10,flag:"night_patrol_caught",scene:"dorm"}},
{label:"拿出蜂蜜馅饼或安抚小动物的办法引开猫",stat:"insight",dc:12,ok:"洛丽丝夫人被香味引向另一条走廊，尾巴轻轻一甩。",bad:"猫没有上当，你只好退回阴影。",fx:{insight:1}},
{label:"不动声色地退回公共休息室",stat:null,dc:0,ok:"你安全回到休息室，没有冒险。",fx:{energy:2}}
]},
{id:"core_30_gwen_patrol",core:true,place:"corridor",title:"撞上巡夜的高冷学姐",when:{yearMax:1,chapterMin:5,period:4,after:"core_29_red_lantern"},text:"四楼走廊尽头，格温·马科托举着巡夜灯拦住你。她注意到你鞋边沾着一点银色墨迹，语气严厉地问你为什么违反宵禁。",opts:[
{label:"用银墨脚印解释自己正在调查异常",stat:"charm",dc:10,ok:"格温相信你不是在恶作剧，愿意听你把话说完。",bad:"她认为你在编故事，冷着脸让你回寝室。",fx:{relation:{id:"gwen",delta:10},flag:"gwen_knows_silver_ink"},fail:{points:-5,flag:"night_patrol_caught",scene:"dorm"}},
{label:"趁她转身时快速躲开",stat:"courage",dc:9,ok:"你成功脱身，但格温对你的印象变差。",bad:"你被当场拦住，只能回寝室。",fx:{relation:{id:"gwen",delta:-2},clue:"gwen_patrol_route"},fail:{points:-5,scene:"dorm"}},
{label:"坦白夜游并请求她给一次机会",stat:"charm",dc:11,ok:"她警告你下不为例，允许你把线索记下来。",bad:"她坚持按校规处理，你被送回休息室。",fx:{relation:{id:"gwen",delta:4}},fail:{points:-5,scene:"dorm"}}
]},
{id:"core_31_silver_footprints",core:true,place:"corridor",title:"墙角渗出的银墨脚印",when:{yearMax:1,chapterMin:5,period:4,after:"core_30_gwen_patrol"},text:"东翼废弃教室外，墙角渗出一串冰冷的银色脚印。它们不是留在地板上，而是沿着墙面向上延伸，像有人从画里走了出来。",opts:[
{label:"施展荧光咒照出银墨画中灵",stat:"magic",dc:8,ok:"银墨轮廓显形，你驱散了画中灵，从墙缝边捡起半截染墨画笔。",bad:"光芒惊动了画中灵，它退回墙内，只留下冷意。",fx:{item:"半截染墨画笔",knowledge:2,clue:"silver_ink_spirit"},fail:{energy:-3}},
{label:"用羊皮纸拓印脚印方向",stat:"insight",dc:12,ok:"拓印显示脚印指向西北方的钟楼。",bad:"墨迹在纸上迅速消失，只留下模糊轮廓。",fx:{clue:"silver_footprints_to_clocktower"}},
{label:"沿着脚印追踪，不触碰墨迹",stat:"courage",dc:13,ok:"你找到一处被封住的旧门，记下了位置。",bad:"脚印突然消失，你只好先撤退。",fx:{clue:"silver_footprints_to_clocktower"},fail:{points:-2}}
]},
{id:"core_32_armor_queue",core:true,place:"staircase",title:"午夜自发的盔甲队列",when:{yearMax:1,chapterMin:5,period:4,after:"core_31_silver_footprints"},text:"午夜钟声倒退的一瞬，四副古老盔甲同时转身，排成整齐队列向东翼移动。它们的脚步声没有回响，像在执行几百年前未完成的命令。",opts:[
{label:"用魔咒正面击退活化白银盔甲",stat:"magic",dc:15,ok:"盔甲被击退，地上留下一块旧骑士护手碎片。",bad:"盔甲太坚固，你被迫撤退。",fx:{item:"旧骑士护手碎片",courage:2},fail:{energy:-5}},
{label:"分析它们的巡逻节拍，引开队列",stat:"intellect",dc:13,ok:"你让盔甲偏离原路线，无伤通过。",bad:"队列没有改变方向，你只好躲到墙后。",fx:{knowledge:1}},
{label:"躲进侧廊，记下它们经过的时间",stat:"insight",dc:11,ok:"你记录下盔甲转向与钟声倒转完全同步。",bad:"你只记住了最后一副盔甲的编号。",fx:{clue:"armor_patrol_timing"}}
]},
{id:"core_33_delayed_mirror",core:true,place:"corridor",title:"会延迟三秒的古怪老镜子",when:{yearMax:1,chapterMin:5,period:4,after:"core_32_armor_queue"},text:"走廊尽头挂着一面裂纹镀金镜。你抬手时，镜中的倒影迟了整整三秒才跟着动作，仿佛镜子里的时间走得更慢。",opts:[
{label:"仔细观察镜面，找出延迟原因",stat:"insight",dc:13,ok:"你确认这是一面时间延迟恶作剧镜，并在镜框背面找到3枚加隆。",bad:"镜面突然恢复正常，你没能找到暗格。",fx:{gold:3,clue:"delayed_mirror"}},
{label:"对镜子做个鬼脸，然后离开",stat:null,dc:0,ok:"镜中倒影迟了三秒才做出鬼脸。你忍不住笑出了声。",fx:{energy:5}},
{label:"用魔咒检查镜框是否有时间咒痕",stat:"magic",dc:14,ok:"你发现一处微弱的时间咒痕，抄下了符号。",bad:"咒光被镜面反射，你只好停手。",fx:{clue:"delayed_mirror_rune"},fail:{mana:-2}}
]},
{id:"core_34_clock_bird",core:true,place:"clocktower",title:"钟楼塔梯间的铜鸟零件",when:{yearMax:1,chapterMin:5,dayMin:9},text:"钟楼塔梯间的石缝里卡着一只古老铜鸟的翅膀零件。它的齿轮与钟楼主轴同样刻着狮子纹章，羽片上还有未干的银色痕迹。",opts:[
{label:"尝试修复铜鸟，让它飞向表盘",stat:"magic",dc:9,ok:"铜鸟重新振翅，飞向表盘暗格。魔咒+1，钟楼机关的后续校准更容易。",bad:"铜鸟只抖动了一下，齿轮仍然卡住。",fx:{magic:1,flag:"clock_bird_repaired",clue:"clock_bird_to_dial"},fail:{mana:-2}},
{label:"拆下零件，收好完整的铜鸟",stat:"insight",dc:11,ok:"你取下古代钟表铜鸟，决定以后送给懂机械的人研究。",bad:"你只取下了一枚铜羽，主体仍卡在石缝里。",fx:{item:"古代钟表铜鸟",clue:"clock_bird"},fail:{item:"铜鸟羽片"}},
{label:"记下图案，去找赛琳娜或菲比讨论",stat:"charm",dc:10,ok:"赛琳娜认出齿轮结构，菲比也提出改良方案。你获得钟楼机械弱点情报。",bad:"她们暂时没看出全部含义，但愿意继续研究。",fx:{relation2:[{id:"selena",delta:5},{id:"phoebe",delta:5}],clue:"clockwork_weakness"}}
]},
{id:"core_35_midnight_companion",core:true,place:"corridor",title:"与某位女生的深夜“同伙偶遇”",when:{yearMax:1,chapterMin:5,period:4,after:"core_34_clock_bird"},text:"四楼拐角处，你撞见一位同级女生也在夜游。她先是一愣，随后把手指放在唇边，示意你别出声。巡夜灯正从楼梯另一端靠近。",opts:[
{label:"和她一起躲进窗帘后，交换夜游情报",stat:"insight",dc:12,ok:"你们成功避开巡逻。她凑近向你透露一条自己的夜游秘密。",bad:"你们躲得有些狼狈，但仍互相替对方打了掩护。",fx:{bestRelation:12,item:"她的夜游秘密线索",flag:"midnight_accomplice"},fail:{bestRelation:4}},
{label:"主动站出来望风，让她先离开",stat:"courage",dc:11,ok:"她安全离开后向你道谢，声音比平时轻了许多。",bad:"巡夜者发现了你，你只能独自接受训诫。",fx:{bestRelation:8,charm:1},fail:{points:-3}},
{label:"告诉她你正在调查银墨脚印",stat:"charm",dc:13,ok:"她愿意分享自己看到的异常，线索拼图更完整。",bad:"她暂时不愿透露身份，只提醒你小心盔甲。",fx:{bestRelation:6,clue:"midnight_partner_tip"}}
]},
{id:"core_36_library_last_book",core:true,place:"library",title:"期末前图书馆的最后一本参考书",when:{yearMax:1,chapterMin:4,dayMin:14},text:"期末前三天，书架上只剩一本《初级变形术常见误区解析》。你和另一名学生同时伸手拿书，对方也急着准备考试。",opts:[
{label:"提出两人合看并轮流做笔记",stat:"charm",dc:8,ok:"你们共享了参考书，笔记上多出两种笔迹。",bad:"对方坚持先看，你们约好稍后交换笔记。",fx:{knowledge:2,relation:{id:"maeve_clarke",delta:8}}},
{label:"用胆识或手速抢下参考书",stat:"physique",dc:9,ok:"你抢先拿到书，却看见对方把笔帽扣得轻轻一响。",bad:"你伸手慢了一步，只能等下一轮借阅。",fx:{knowledge:3,relation:{id:"maeve_clarke",delta:-1}}},
{label:"请管理员安排公平借阅顺序",stat:"charm",dc:11,ok:"管理员登记了借阅时间，你们都能在考试前用到书。",bad:"管理员要求你们按原队列等待。",fx:{charm:1}}
]},
{id:"core_37_fake_awake_potion",core:true,place:"dungeon",title:"考前地窖传出的“醒脑剂风波”",when:{yearMax:1,chapterMin:4,dayMin:14},text:"考试前夕，地窖里有高年级学生兜售每瓶5银西可的“巴费醒脑剂”。瓶身标签看起来正规，但药液颜色和气味都有些不对。",opts:[
{label:"用魔药嗅觉和学识检查药液",stat:"intellect",dc:7,ok:"你识破了假冒醒脑剂，提醒同伴不要购买。对方信任地点了点头。",bad:"你没能确定成分，决定不冒险饮用。",fx:{relation:{id:"nora",delta:8},insight:1,clue:"fake_awake_potion"}},
{label:"询问卖家药剂来源和制作批次",stat:"charm",dc:12,ok:"对方说漏了配方来源，你确认这是劣质仿制品。",bad:"卖家避而不答，趁乱离开。",fx:{clue:"fake_awake_potion"}},
{label:"花5银西可买下并饮用",stat:null,dc:0,ok:"药剂入口有刺鼻甜味。你很快开始腹痛，半夜都在地窖附近找盥洗室。",fx:{sickles:-5,energy:-20,flag:"awake_potion_sick"},fail:{sickles:-5,energy:-20,flag:"awake_potion_sick"}}
]},
{id:"corridor_callback_potions",core:false,place:"dungeon",title:"烧焦的袍角与级长的名册",when:{yearMax:1,dayMin:2,dayMax:7,flag:"potions_exploded"},text:"刚从魔药教室出来，地下走廊的石墙还凝着水珠。迎面走来三年级级长格温·马科托，怀里的巡夜名册被魔法丝带绑得整整齐齐；跟在她身后半步的，是正低头拍打袍角灰尘的维奥莱特·卡文迪许。维奥莱特用帕子掩住鼻尖：「离我三步远。你袖口那股烧焦的豪猪刺味道，隔着半条走廊都能把人熏昏过去。」格温瞥了你一眼：「虽然炸锅扣了分，但听说你当时至少护住了旁边的坩埚。把袍子洗干净，别垂头丧气。」",opts:[
{label:"立正站好：学姐，我们正准备回礼堂吃午饭。",stat:null,dc:0,ok:"格温微微颔首，眼神缓和了半分：「记住校规，最近东翼三楼别去。」",fx:{relation:{id:"gwen",delta:3}}},
{label:"趁格温低头翻名册，压低声音问：你的名册角上是不是蹭到了银墨？",when:{flag:"saw_silver_ink_day0"},stat:"intellect",dc:7,ok:"格温手指猛地一紧，眼神瞬间锐利：「……你从哪儿见过这种颜色？」维奥莱特也安静下来，饶有兴致地看着你。",bad:"格温立刻把名册往怀里一收：「一年级生少管不该管的闲事，去吃饭。」",fx:{relation2:[{id:"gwen",delta:6},{id:"violet",delta:4}],flag:"gwen_knows_you_saw"},fail:{relation:{id:"gwen",delta:-2}}},
{label:"回头顶维奥莱特一句：比你藏在袍子里的东西味道好闻多了。",when:{relation:{id:"violet",min:10}},stat:null,dc:0,ok:"维奥莱特耳尖微微一红，咬着牙低声道：「闭嘴！……下午自习室别让我看见你。」格温疑惑地看了你们一眼，摇摇头先走了。",fx:{relation:{id:"violet",delta:6}}}
]},
{id:"corridor_callback_quiet",core:false,place:"dungeon",title:"午休尽头的两人",when:{yearMax:1,dayMin:2,dayMax:7,notFlag:"potions_exploded",relation:{id:"violet",min:10}},text:"地下走廊的火把噼啪作响。维奥莱特·卡文迪许跟在三年级级长格温·马科托身后半步走上楼梯，两人似乎刚核对完什么名单。维奥莱特目光在你身上停了一秒，声音压得很低：「……你昨晚没去东翼瞎晃吧？我听高年级的说管理员昨晚情绪很差。」格温合上名册，目光犀利地扫过你们俩：「一年级生，午休快结束了，站在楼梯口交头接耳可不是什么好习惯。」",opts:[
{label:"礼貌向格温问好后迅速离开。",stat:null,dc:0,ok:"维奥莱特轻轻哼了一声，转身跟上大部队，却暗中往你手里塞了颗薄荷糖。",fx:{relation2:[{id:"gwen",delta:2},{id:"violet",delta:4}]}},
{label:"小声提起第一夜见过的银墨痕迹。",when:{flag:"saw_silver_ink_day0"},stat:"intellect",dc:7,ok:"格温神色一凝，压低声音叮嘱你别在走廊公开讨论这种事，随后记下了你的观察。",bad:"格温板着脸警告了一句「少听风就是雨」，转身下楼去了。",fx:{relation:{id:"gwen",delta:6},flag:"gwen_knows_you_saw"},fail:{relation:{id:"gwen",delta:-1}}}
]},
{id:"requirement_bird_tune",core:false,place:"requirement",title:"有求必应屋 · 铜鸟的最后校准",when:{yearMax:1,dayMin:10,flag:"year1CopperBirdVisited",notFlag:"requirementBirdTuned"},text:"有求必应屋仿佛听懂了你们昨晚的心愿，在房间中央摆出一张宽大胡桃木工作台，上面放着黄铜小镊子、放大镜，还有一壶刚好够四个人分的热苹果汁。那只从钟楼带回的铜鸟安静躺在桌面上，翅膀的接缝还留着修复后的细痕。托比一头栽进天鹅绒扶手椅：「天啊，哪怕明天魔药课挂科，我也想一直待在这张沙发上。」维奥莱特端起热苹果汁，目光落在铜鸟上：「一个在所有公开地图上都不存在的房间……这里的事谁也不能漏给第五个人。」伊芙琳小心翼翼扶住铜鸟：「快做完最后检查吧，明天就不知道钟楼还会不会继续发疯。」",opts:[
{label:"用修复如初给发条接缝做最后校准。",stat:"magic",dc:7,ok:"微弱的金光闪过，发条走动得比先前稳得多。铜鸟发出清脆的「叮铃」，振翅绕壁炉转了一圈，安静落在图纸旁。",bad:"接缝勉强稳住了，飞得还有些歪。维奥莱特接过细铜镊子，费了半晌工夫总算把发条调顺。",fx:{magic:2,relation:{id:"evelyn",delta:5},flag:"requirementBirdTuned",clue:"clock_bird_final_tune"},fail:{energy:-3,relation:{id:"violet",delta:5},flag:"requirementBirdTuned",clue:"clock_bird_final_tune"}},
{label:"先对照钟楼图纸的齿轮尺寸，再动手校准。",stat:"intellect",dc:6,ok:"你发现铜鸟腹腔里还卡着一小撮四百年前的灰尘。清理干净后再上发条，它走得格外平稳。",bad:"灰尘迷了眼睛，你打了个大喷嚏，大家七手八脚摁住铜鸟才把接缝校准完。",fx:{knowledge:2,flag:"requirementBirdTuned",clue:"clock_bird_final_tune"},fail:{energy:-3,flag:"requirementBirdTuned",clue:"clock_bird_final_tune"}}
]},
{id:"dorm_talk_gryffindor",core:false,place:"dorm",title:"熄灯后的塔楼夜话",when:{yearMax:1,dayMin:2,dayMax:45,house:"gryffindor",period:4},text:"熄灯后的塔楼寝室被晚风吹得窗框微微作响。壁炉里最后一点红炭还没冷透，莉亚穿着厚绒睡衣从四柱床帷幔里探出半颗脑袋，手里挥着一根借来的羽毛笔：「嘿，别睡那么快——魔法史那段『1612年妖精叛乱』我全记混了！还有，你今天上飞行课差点撞上旗杆的样子，差点把伊芙琳笑岔气……给，分你半块我偷藏的太妃糖。」",opts:[
{label:"盘腿坐在地毯上，和她小声对半天要交的笔记。",stat:null,dc:0,ok:"两个人对着烛光把年份一条条核对清楚，心里踏实了不少。（学识 +1 · 体力 +5）",fx:{knowledge:1,energy:5}},
{label:"接过太妃糖，把今天走廊里的趣事小声讲给她听。",stat:null,dc:0,ok:"莉亚笑得用被子捂住脸，生怕被隔壁听见。（交际 +1 · 体力 +10）",fx:{charm:1,energy:10}}
]},
{id:"dorm_talk_ravenclaw",core:false,place:"dorm",title:"鹰塔的午夜谜题",when:{yearMax:1,dayMin:2,dayMax:45,house:"ravenclaw",period:4},text:"蓝铜色帷幔外，高耸的塔楼窗户正对着一片澄澈星夜。奥莉薇娅·奎因借着一点微弱的魔法烛光，苦恼地盯着桌上一道铜鹰环新出的怪谜题：「天啊……明早进门要是再被鹰环考住可太丢人了。'什么东西越分享反而变得越多？'你觉得答案是'秘密'还是'知识'？算了，先别管了——你的黑色发带能借我明天用一下吗？我那根昨天被猫头鹰叼去筑巢了。」",opts:[
{label:"把备用发带递给她，自信地告诉她答案肯定是「知识」。",stat:null,dc:0,ok:"奥莉薇娅眼睛一亮，抓着发带比划了半天。（学识 +1 · 交际 +1）",fx:{knowledge:1,charm:1}},
{label:"笑着用修复如初，试着帮她把撕坏一半的旧发带接起来。",stat:null,dc:0,ok:"断口严丝合缝地接上了，她惊喜地翻来覆去看了好几遍。（魔咒 +1）",fx:{magic:1}}
]},
{id:"dorm_talk_hufflepuff",core:false,place:"dorm",title:"地下室的热牛奶",when:{yearMax:1,dayMin:2,dayMax:45,house:"hufflepuff",period:4},text:"圆形木窗外是泥土与夜草安静的剪影。地下一层温暖得像一只大烤炉，走廊对面隐约飘来厨房夜班小精灵烤最后一批燕麦饼干的黄油香。艾米抱着暖水袋趴在床边，小声说起今天照料草药的趣事：「刚才我溜去厨房门口挠了挠梨子画框，小精灵塞给我一小壶热牛奶！快趁热喝一口——汉娜今天烤糊了一整盘饼干差点急哭，明天上午咱们去温室多帮她搭把手好不好？」",opts:[
{label:"端起温热的牛奶喝一口，心里暖烘烘地答应下来。",stat:null,dc:0,ok:"牛奶的暖意一直淌到心里。你记下了明天要帮汉娜的忙。（体力 +15 · 汉娜好感 +3）",fx:{energy:15,relation:{id:"hannah",delta:3}}},
{label:"一边喝牛奶，一边跟她认真讨论明天温室课的草药辨识重点。",stat:null,dc:0,ok:"两个人就着烛光把草药图谱翻了半本。（学识 +1 · 体力 +10）",fx:{knowledge:1,energy:10}}
]},
{id:"dorm_talk_slytherin",core:false,place:"dorm",title:"黑湖窗外的暗影",when:{yearMax:1,dayMin:2,dayMax:45,house:"slytherin",period:4},text:"黑湖水底幽绿的光线穿过高大的弧形石窗，把宿舍石壁照得如梦似幻。一条巨型乌贼的褐色触手慢吞吞贴着窗外游了过去。塞拉正优雅地用银梳子理顺长发，瞥见窗外后淡淡开口：「习惯就好，它们晚上偶尔会过来蹭窗户。对了——维奥莱特刚才在休息室冷着脸没说话，其实明天高年级要抽查魔药笔记，你今晚记得把材料比例再背一遍，别给咱们院丢分。」",opts:[
{label:"谢过塞拉的提醒，借着幽绿水光把魔药比例多看两遍。",stat:null,dc:0,ok:"绿光下背配方别有一番安静的滋味，笔记记得格外牢。（学识 +1）",fx:{knowledge:1}},
{label:"凑到玻璃窗边贴住冰冷的窗面，看着水波外的奇幻景象出神。",stat:null,dc:0,ok:"触手缓缓滑过，你在那片幽绿里站了很久。（胆识 +1 · 体力 +5）",fx:{courage:1,energy:5}}
]},

];
const CLUE_TITLE={};
EVENTS.forEach(e=>{const add=f=>{if(f&&f.clue&&!CLUE_TITLE[f.clue])CLUE_TITLE[f.clue]=e.title};(e.opts||[]).forEach(o=>{add(o.fx);add(o.fail);add(o.success)})});
window.CLUE_TITLE=CLUE_TITLE;
function rand(n){return Math.floor(Math.random()*n)}
function state(){return S||null}
function ensure(){const s=state();if(!s)return null;s.storylets=s.storylets||{seen:{},cooldowns:{},flags:{}};s.storylets.seen=s.storylets.seen||{};s.storylets.flags=s.storylets.flags||{};s.storylets.encounters=s.storylets.encounters||{day:0,places:{},count:0};return s.storylets}
function hasItem(s,name){return Array.isArray(s.items)&&s.items.includes(name)}
function eligible(e,s){if(s.storylets.seen[e.id])return false;if(e.id&&e.id.indexOf('matrix_')===0){var md=e.id.split('_');if(Number(md[2])!==(s.day||1))return false}if(e.when){if(e.when.origin&&e.when.origin.indexOf(s.origin)<0)return false;if(e.when.gold!==undefined&&(s.gold||0)<e.when.gold)return false;if(e.when.item&&!hasItem(s,e.when.item))return false;if(e.when.flag&&!s.flags[e.when.flag])return false;if(e.when.notFlag&&s.flags[e.when.notFlag])return false;if(e.when.after&&!s.storylets.seen[e.when.after])return false;if(e.when.period!==undefined&&s.period!==e.when.period)return false;if(e.when.house&&s.house!==e.when.house)return false;if(e.when.yearMax&&(s.year||1)>e.when.yearMax)return false;if(e.when.dayMin!==undefined&&(s.day||1)<e.when.dayMin)return false;if(e.when.dayMax!==undefined&&(s.day||1)>e.when.dayMax)return false;if(e.when.chapter!==undefined&&(s.chapter||0)!==e.when.chapter)return false;if(e.when.chapterMin!==undefined&&(s.chapter||0)<e.when.chapterMin)return false;if(e.when.chapterMax!==undefined&&(s.chapter||0)>e.when.chapterMax)return false;if(e.when.periodMin!==undefined&&(s.period||0)<e.when.periodMin)return false;if(e.when.periodMax!==undefined&&(s.period||0)>e.when.periodMax)return false;if(e.when.books&&!s.books&&!hasItem(s,'《标准咒语，一级》'))return false;if(e.when.trait&&((s.traits||{})[e.when.trait.stat]||0)<e.when.trait.min)return false;if(e.when.relation&&((s.relations||{})[e.when.relation.id]||0)<e.when.relation.min)return false}return true}
function candidates(place){const s=state();if(!s)return[];ensure();if(typeof syncTraits==="function")syncTraits();return EVENTS.filter(e=>e.place===place&&eligible(e,s))}
/* 洞察没有独立检定属性，按角色档案「检定对照」归入智识（此前 22 个洞察检定拿不到任何属性加成） */
function traitKey(stat){return stat==="insight"?"intellect":stat}
function modifier(s,stat){if(!stat)return 0;const v=(s.traits&&s.traits[traitKey(stat)])||10;return Math.floor((v-10)/2)}
function roll(stat,dc){if(typeof syncTraits==="function")syncTraits();const s=state(),raw=rand(20)+1,d=(window.spellRoll?window.spellRoll(stat,raw):raw),luck=(stat&&window.HWLuck&&window.HWLuck.take()?window.HWLuck.CHECK_BONUS:0),m=modifier(s,stat)+(window.potionBonus&&stat==="knowledge"?window.potionBonus():0)+luck,total=d+m;return{d,m,total,dc,luck,ok:!stat||d===20||(d!==1&&total>=dc),crit:d===20||d===1}}
/* 选项按钮上显示属性、调整值、DC 与成功率：让玩家在选择之前就知道这一手靠什么，而不是开盲盒 */
const STAT_NAME={physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气",insight:"洞察"};
function checkTag(stat,dc){
  if(!stat||!state())return"";
  if(typeof syncTraits==="function")syncTraits();
  const s=state(),m=modifier(s,stat)+(window.potionBonus&&stat==="knowledge"?window.potionBonus():0);
  let ok=0;
  for(let d=1;d<=20;d++){const dd=window.spellRoll?window.spellRoll(stat,d):d;if(dd===20||(dd!==1&&dd+m>=dc))ok++;}
  return"<span class='small' style='opacity:.72'>〔"+STAT_NAME[stat]+" 检定 · 调整 "+(m>=0?"+":"")+m+" · DC "+dc+" · 成功率 "+Math.round(ok/20*100)+"%〕</span>";
}
function effect(fx){const s=state();if(!s||!fx)return;s.flags=s.flags||{};s.relations=s.relations||{};/* 事件奖励写入核心五维：文本写「交际 +1」时 HUD 的交际就真的 +1，检定属性由 syncTraits 随之提升。
   体魄/智识没有对应五维，仍记为检定加成。 */
if(typeof ensureTraitBonus==="function")ensureTraitBonus();
["charm","courage","magic"].forEach(function(k){if(fx[k]&&typeof mod==="function")mod(k,fx[k])});
["physique","intellect"].forEach(function(k){if(fx[k]){s.traitBonus=s.traitBonus||{};s.traitBonus[k]=(s.traitBonus[k]||0)+fx[k]}});
if(typeof syncTraits==="function")syncTraits();for(const k of ["energy","mana","knowledge"]){if(fx[k]&&s.stats)s.stats[k]=Math.max(0,Math.min(100,(s.stats[k]||0)+fx[k]))}for(const k of ["points","insight"]){if(fx[k]&&s.stats){if(typeof mod==="function")mod(k,fx[k]);else{const lo=k==="points"?-30:0,hi=k==="points"?999:100;s.stats[k]=Math.max(lo,Math.min(hi,(s.stats[k]||0)+fx[k]))}}}if(typeof syncTraits==="function")syncTraits();if(fx.gold)s.gold=Math.max(0,(s.gold||0)+fx.gold);if(fx.sickles)s.sickles=Math.max(0,(s.sickles||0)+fx.sickles);if(fx.scene&&window.changeScene)window.changeScene(fx.scene);if(fx.item){s.items=s.items||[];if(!s.items.includes(fx.item))s.items.push(fx.item)}if(fx.consumeItem&&Array.isArray(s.items)){const ci=s.items.indexOf(fx.consumeItem);if(ci>=0)s.items.splice(ci,1)}if(fx.clue){s.clues=s.clues||[];if(!s.clues.includes(fx.clue))s.clues.push(fx.clue)}if(fx.wand&&typeof window.HWGrantWand==="function")window.HWGrantWand();if(fx.flag)s.flags[fx.flag]=true;if(fx.relation){s.relations=s.relations||{};const q=fx.relation;s.relations[q.id]=Math.max(0,Math.min(100,(s.relations[q.id]||0)+q.delta));s.flags["met_"+q.id]=true}if(fx.relation2){s.relations=s.relations||{};for(const q of (Array.isArray(fx.relation2)?fx.relation2:[fx.relation2]))s.relations[q.id]=Math.max(0,Math.min(100,(s.relations[q.id]||0)+q.delta))}if(fx.bestRelation){const api=window.__hwSocialSagaTestAPI,chars=api&&api.characters?api.characters:[];const yr=typeof yearNumber==="function"?yearNumber():(s.year||1);let pool=chars.filter(x=>x.unlock<=yr&&(!x.house||x.house===s.house));if(!pool.length)pool=chars.filter(x=>x.unlock<=yr);if(pool.length){const top=Math.max(...pool.map(x=>s.relations&&s.relations[x.id]||0));const choices=pool.filter(x=>(s.relations&&s.relations[x.id]||0)===top);const who=choices[rand(choices.length)];s.relations=s.relations||{};s.relations[who.id]=Math.min(100,(s.relations[who.id]||0)+fx.bestRelation);s.flags["met_"+who.id]=true;s.flags.lastNightCompanion=who.id;s.flags.lastNightCompanionName=who.name;}}}
function relName(id){
 const inList=function(list){return list&&list.find?list.find(n=>n.id===id):null};
 const who=inList(YEAR_ONE_NPCS)||(typeof FRIENDS!=="undefined"?inList(FRIENDS):null)||(typeof NPCS!=="undefined"?inList(NPCS):null)||(function(){const a=window.__hwSocialSagaTestAPI;return a&&a.characters?inList(a.characters):null})();
 return who?who.name:id;
}
function effectSummary(fx,s,before){
 if(!fx)return "<p class='small'>本次没有额外属性奖励；事件结果已写入日记。</p>";
 const labels={physique:"体魄",magic:"魔咒",intellect:"智识",charm:"交际",courage:"胆识",energy:"体力",mana:"魔力",knowledge:"学识",insight:"洞察",points:"学院分",gold:"加隆",sickles:"银西可"};
 const rows=[];
 const current=k=>(k==="gold"||k==="sickles")?Number(s[k]||0):Number((s.stats||{})[k]||0);
 const baseline=k=>!before?undefined:(k==="gold"||k==="sickles")?before[k]:before.stats&&before.stats[k];
 const delta=k=>{const base=baseline(k);if(base!==undefined&&base!==null&&Number.isFinite(Number(base)))return current(k)-Number(base);return typeof fx[k]==="number"?fx[k]:0};
 Object.keys(labels).forEach(k=>{const v=delta(k);if(v)rows.push(labels[k]+" "+(v>0?"+":"")+v)});
 if(fx.item)rows.push("获得物品："+fx.item);
 if(fx.wand&&s.flags&&s.flags.lastWandName)rows.push("获得魔杖："+s.flags.lastWandName);
 if(fx.clue){rows.push("获得线索："+(typeof window.clueName==="function"?window.clueName(fx.clue):fx.clue))}
 if(fx.relation){const q=fx.relation;rows.push(relName(q.id)+" 好感 "+(q.delta>0?"+":"")+q.delta)}
 if(fx.relation2){(Array.isArray(fx.relation2)?fx.relation2:[fx.relation2]).forEach(q=>{rows.push(relName(q.id)+" 好感 "+(q.delta>0?"+":"")+q.delta)})}
 if(fx.bestRelation&&s.flags.lastNightCompanionName)rows.push("同伙羁绊："+s.flags.lastNightCompanionName+" 好感 +"+fx.bestRelation);
 if(fx.flag)rows.push("剧情进度已更新");
 if(fx.scene)rows.push("前往地点："+((typeof SCENES!=="undefined"&&SCENES[fx.scene]&&SCENES[fx.scene].name)||fx.scene));
 return rows.length?"<div class='rule'></div><p><b>事情带来的改变</b></p>"+rows.map(x=>"<p>· "+x+"</p>").join(""):"";
}
/* 条件不满足时不再把选项悄悄藏掉：灰显并写明原因，
   玩家才知道"原来还有这条路，只是现在做不到/已经做过"。 */
function lockReason(o,s){
 if(!o||!o.when||!s)return null;
 const w=o.when;
 if(w.notFlag&&s.flags&&s.flags[w.notFlag])return"这件事已经发生过了";
 if(w.relation){const q=w.relation,id=q.id||(typeof q==="string"?q:null),min=Number(q.min)||0;
  if(id&&((s.relations||{})[id]||0)<min)return"需要更熟悉"+(typeof relName==="function"?relName(id):"这位伙伴")+"（好感 "+min+"）";}
 if(w.gold!==undefined&&(s.gold||0)<w.gold)return"需要 "+w.gold+" 加隆";
 if(w.origin){const og=s.origin||{};const tags=[og.bloodlineId,og.wealthId,og.bloodline,og.family].filter(Boolean);
  const legacy={old:"pure",comfortable:"half",ordinary:"half",poor:"poor",merchant:"welloff",muggle:"muggle"};
  let hit=false;w.origin.forEach(function(x){const m=legacy[x]||x;if(tags.indexOf(x)>=0||tags.indexOf(m)>=0)hit=true});
  if(!hit)return"与你的出身不符";}
 if(w.item&&!hasItem(s,w.item))return"需要物品："+w.item;
 if(w.flag&&!s.flags[w.flag])return"还没遇到引发这件事的人或线索";
 if(w.perk&&!(s.sideQuests&&s.sideQuests.perks&&s.sideQuests.perks[w.perk]))return"还没有学会相应的本领";
 if(w.dayFlag&&s.flags&&s.flags[w.dayFlag]===s.day)return"今天已经做过这件事了";
 if(w.period!==undefined&&s.period!==w.period)return"只在特定时段才有机会";
 if(w.house&&s.house!==w.house)return"只对本学院开放";
 if(w.trait){const v=(s.traits||{})[w.trait.stat]||0;if(v<(w.trait.min||0))return"需要"+(STAT_NAME[w.trait.stat]||"特质")+" "+(w.trait.min||0)+"（当前 "+v+"）";}
 return null;
}
function allowed(o,s){return !lockReason(o,s)}
function safeTag(x){return window.escHtml?window.escHtml(x):String(x==null?"":x).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
/* 剧情文本可以写成函数，按当前存档替换〔学院〕/〔你的名字〕；日记也用同一份结果，避免两处不一致。 */
function fillNames(v,s){
 const h=(typeof HOUSES!=="undefined"&&s&&HOUSES[s.house]&&HOUSES[s.house].name)||"学院";
 const n=(s&&s.name)||"你";
 return String(v==null?"":v).replace(/〔学院〕/g,h).replace(/〔你的名字〕/g,n);
}
function resolveText(e,s){return fillNames(typeof e.text==="function"?e.text(s):e.text,s)}
function resolveOpt(o,s){return fillNames(typeof o==="function"?o(s):o,s)}
function showEvent(e){
 const s=state();if(!s)return;ensure();if(typeof syncTraits==="function")syncTraits();
 let opts="";
 (e.opts||[]).forEach((o,i)=>{
  const why=lockReason(o,s),tag=o.stat&&o.dc?checkTag(o.stat,o.dc):"";
  if(why){opts+="<button class='choice' disabled style='opacity:.55;cursor:not-allowed'>"+o.label+"<br><span class='small' style='color:#8a6a44'>（"+safeTag(why)+"）"+(tag?" · "+tag:"")+"</span></button>";return}
  opts+="<button class='choice' onclick='window.HWStorylets.choose(\""+e.id+"\","+i+")'>"+o.label+(tag?"<br>"+tag:"")+"</button>";
 });
 const body=resolveText(e,s);
 /* 剧情卡统一走对话框式逐段播放：正文每次只显示一段，选项压到最后一段底部。
    没有分段模块时退回原来的单页弹窗，保证旧环境仍能完成选择。 */
 if(window.HWPages&&typeof window.HWPages.show==="function"){
  window.HWPages.show(e.title,body,opts||undefined);
  return;
 }
 window.showModal(e.title,"<p class='lead'>"+body+"</p>"+opts);
}
function reopen(id){const e=EVENTS.find(x=>x.id===id);if(e)showEvent(e);else window.showModal("回忆暂时模糊","<p class='lead'>这件事的细节一时想不起来了。先去别处走走吧。</p>")}
function choose(id,index){
 const s=state();
 if(!s){window.showModal("还没准备好","<p class='lead'>现在不是说话的时候。</p>");return}
 const e=EVENTS.find(x=>x.id===id);
 if(!e){window.showModal("旧事不再","<p class='lead'>这件事已经和当初不一样了。继续往前走吧。</p>");return}
 const st=ensure();
 if(st.seen[id]){window.showModal("已经说过了","<p class='lead'>这件事你已经表过态，不必再说第二遍。</p>");return}
 const o=e.opts[index];
 if(!o){window.showModal("话到嘴边","<p class='lead'>现在再提这件事，已经没有合适的说法了。</p><button class='choice' onclick='window.HWStorylets.reopen(\""+id+"\")'>回到刚才</button>");return}
 if(!allowed(o,s)){window.showModal("情况变了","<p class='lead'>话到嘴边，情形已经和刚才不同。你停下来，重新想了想。</p><button class='choice' onclick='window.HWStorylets.reopen(\""+id+"\")'>再想一想</button>");return}
 st.processing=st.processing||{};
 if(st.processing[id]){window.showModal("稍等","<p class='lead'>你还在琢磨刚才那句话。</p>");return}
 st.processing[id]=true;
 try{
  const r=roll(o.stat,o.dc),fx=r.ok?o.fx:o.fail;
  const fxBefore=fx?{stats:Object.assign({},s.stats||{}),gold:s.gold,sickles:s.sickles}:null;
  s.flags=s.flags||{};s.relations=s.relations||{};
  effect(fx);
  if(o.useFlag)s.flags[o.useFlag]=s.day;
  if(r.crit&&r.ok&&o.stat){const key=traitKey(o.stat);s.traitBonus=s.traitBonus||{};s.traitBonus[key]=(s.traitBonus[key]||0)+1;if(typeof syncTraits==="function")syncTraits()}
  const result=resolveOpt(r.ok?o.ok:o.bad,s)||"你处理了眼前的事情，并记下了这次经历。";
  const outcomeText=(r.ok?(r.crit?"事情比预想中顺利得多。":"这次尝试奏效了。"):(r.crit?"这一下完全没按预想走。":"这次没能如愿。"))+(r.luck?"（福灵剂生效：判定 +"+r.luck+"）":"");
  /* 铜鸟零件是关键调查链：检定失败只扣代价，不消耗事件本身 */
  if(!(id==="core_34_clock_bird"&&!r.ok))st.seen[id]=true;
  /* 日记留完整分镜：开场、玩家的选择、结果，之后可以在「我的魔法日记」里重温 */
  if(window.addJournal)window.addJournal("往事 · "+e.title,
    resolveText(e,s)+"<br><br>你说道："+String(o.label||"")+"<br><br>"+String(result||""));
  if(window.saveGame)window.saveGame();
  if(window.renderHUD)window.renderHUD();
  let html="<p class='lead'>"+result+"</p>"+(!r.ok&&window.HWCampusFlavor?"<p class='fl-fail'>"+window.HWCampusFlavor.failFlavor(result,e.title)+"</p>":"")+"<div class='rule'></div><p style='color:"+(r.ok?"#39734a":"#9b3b31")+"'>"+outcomeText+"</p>"+effectSummary(fx,s,fxBefore);
  if(id==="core_34_clock_bird"&&!r.ok)html+="<p class='small'>铜鸟仍未修复，这条关键调查不会因失败而关闭。你可以稍后重新尝试。</p><button class='choice' onclick='window.HWStorylets.reopen(\"core_34_clock_bird\")'>重新检查铜鸟零件</button>";
  st.processing[id]=false;
  window.showModal(e.title+" · 结果",html);
 }catch(err){
  st.processing[id]=false;
  if(window.addJournal)window.addJournal("事件处理异常",e.title+"：本次选择未能正常结算");
  if(window.saveGame)window.saveGame();
  window.showModal("话没说完","<p class='lead'>刚才那句话卡在喉咙里。你站在原地，打算从头再说一遍。</p><button class='choice' onclick='window.HWStorylets.reopen(\""+id+"\")'>从头说起</button>");
 }
}
const MATRIX_PLACES={
 staircase:['主楼梯转角','楼梯悄悄换了方向，墙边有一块松动的石砖。','courage','physique'],
 library:['图书馆普通书架','一本旧书从高处滑落，夹页里露出一张便条。','intellect','charm'],
 common:['公共休息室壁炉旁','棋子突然自己移动起来，几名室友争论着谁动了手脚。','charm','intellect'],
 hall:['大礼堂长桌旁','猫头鹰送信时掉下一件小东西，落在长桌与长凳之间。','insight','physique'],
 courtyard:['庭院喷泉旁','一只小型魔法生物叼走了学生的随身物品，正往花坛里钻。','insight','charm'],
 greenhouse:['温室走廊','一盆植物突然伸长藤蔓，缠住了旁边的工具篮。','intellect','courage'],
 classroom:['教室门口','教授临时留下了一道课后问题，几个学生正为答案争论。','intellect','charm'],
 corridor:['画像走廊','一幅画像里的骑士把纸条塞出画框，随即装作什么也没发生。','insight','charm'],
 train:['列车车厢连接处','行李架上的箱子开始轻轻震动，里面传来几声抓挠声。','physique','magic'],
 forest:['禁林边缘小路','落叶下传来细碎声响，一串脚印绕过树根。','insight','courage'],
 dorm:['宿舍门外','门缝里塞进一张没有署名的便条，墨迹似乎还没干。','insight','charm'],
 hogsmeade:['村庄主街','店铺门口发生了一点小混乱，几名路人同时伸手帮忙。','charm','physique'],
 quidditch:['魁地奇球场边线','一把训练扫帚的尾枝松脱，木屑里夹着一枚旧铜扣。','physique','insight']
};
const MATRIX_ROLES=[
 {kind:"friend",places:["train","hall","library","classroom","courtyard","common","staircase","dorm","forest","hogsmeade","quidditch","corridor","greenhouse"],line:"一位熟悉的同学也在现场。对方看见你，明显松了口气。"},
 {kind:"roommate",places:["hall","library","classroom","courtyard","common","staircase","dorm","corridor"],line:"一名同学院的室友正试图处理眼前的麻烦。"},
 {kind:"rival",places:["hall","library","classroom","courtyard","common","quidditch","corridor"],line:"一名敌学院学生抱着手臂旁观，似乎等着看你出丑。"},
 {kind:"ghost",places:["hall","library","staircase","corridor","common"],line:"附近的幽灵对这件事表现出出乎意料的兴趣。"},
 {kind:"prefect",places:["hall","library","staircase","corridor","common","courtyard"],line:"一名高年级学生正在维持秩序，目光很快落到你身上。"},
 {kind:"professor",places:["classroom","library","greenhouse","corridor"],line:"授课教授恰好经过，显然已经注意到这里的动静。"}
];
const MATRIX_INCIDENTS=[
 ['遗失物','一件物品落在显眼处，失主却已经走远。你可以先确认失主，再查看物品上的特殊标记。'],
 ['失控的小道具','一个日常魔法小道具突然失控，周围的人还没弄清楚该不该碰它。'],
 ['一场小争执','两名学生各执一词，围观者都在等谁先开口。'],
 ['不起眼的线索','墙角或家具背后留下了一个容易被忽略的符号，像是某人刻意留下的记号。'],
 ['受惊的小动物','一只小型魔法生物被突如其来的动静吓坏，正躲在附近不肯出来。'],
 ['临时提问','有人抛出一个与课堂内容有关的问题，答错的人可能要替全组整理器材。'],
 ['新鲜传闻','传闻里混杂着真实细节和明显夸大的部分，几个人正争论它究竟从何而来。'],
 ['恶作剧陷阱','一个机关设计得并不高明，但贸然碰它仍可能弄得一身狼狈。'],
 ['迟到的信件','一封信被送错了地方，封口处的蜡印已经裂开，却没有被拆阅。'],
 ['突然的停电','附近的灯光同时暗了一瞬，恢复时有一样东西换了位置。'],
 ['借来的课本','有人急着找回借出的课本，书页里夹着不属于他的课堂笔记。'],
 ['不听话的画像','画像人物坚持自己看见了某件事，但每次讲述都遗漏一个关键细节。'],
 ['走失的宠物','一只猫头鹰、猫或蟾蜍跑到了不该出现的地方，主人正在四处寻找。'],
 ['被调换的标签','两件外观相似的物品被贴错标签，继续放任可能造成误会。'],
 ['古怪的回声','某句话在走廊里重复了两次，第二次却多出一个陌生名字。'],
 ['临时帮工','一位店员、管理员或教授需要人手处理一件不复杂却很费时间的杂事。'],
 ['意外的邀约','一名同学邀请你加入临时活动，但没有说清楚其他参与者是谁。'],
 ['被遮住的告示','公告板上的旧通知被新纸张盖住，边缘露出一行被划掉的日期。'],
 ['失灵的钟表','一只小钟快了或慢了几分钟，附近的人对正确时间各执一词。'],
 ['不合时宜的掌声','空无一人的角落传来掌声，像有人在为一场看不见的表演喝彩。'],
 ['洒落的材料','药材、羽毛或墨水散落一地，几个人正争论应该由谁负责清理。'],
 ['被遗忘的约定','有人在约定地点等了很久，怀疑朋友忘记了今天的安排。'],
 ['奇怪的天气','一小片区域出现与周围不同的雾、风或细雨，持续时间却很短。'],
 ['陌生的签名','一张便条上出现了从未见过的签名，字迹看起来像是故意模仿别人。'],
 ['纸鹤传话','一只折成纸鹤的便条在半空盘旋，似乎只愿意落到某个特定的人手里。'],
 ['会变色的挂毯','墙上的挂毯不断改变图案，每次变化都会多出一个不属于原画的人影。'],
 ['倒放的脚步声','你听见一串脚步声从前方传来，却像是有人正在倒着走回几分钟前。'],
 ['浮空的茶杯','几只茶杯突然离开托盘，在半空排成一列，里面的茶水却没有洒出一滴。'],
 ['迟到的回礼','一份没有署名的小礼物被送到你面前，附带的纸条却写着明天的日期。'],
 ['罢工的羽毛笔','一支羽毛笔拒绝继续写字，还在羊皮纸上留下了一句抱怨。'],
 ['不完整的地图','一张旧地图只显示城堡的一部分，空白处似乎被某种魔法刻意遮住。'],
 ['走错门的幽灵','一位幽灵从墙里穿出来，发现自己来错了楼层，正尴尬地向周围人道歉。']
];
function makeMatrixEvent(place,s){
 const p=MATRIX_PLACES[place];if(!p)return null;
 const inc=MATRIX_INCIDENTS[rand(MATRIX_INCIDENTS.length)];
 const rolePool=MATRIX_ROLES.filter(r=>r.places.indexOf(place)>=0);
 const role=rolePool.length?rolePool[rand(rolePool.length)]:MATRIX_ROLES[0];
 let npc=null;
 if(role.kind==='friend'&&typeof YEAR_ONE_NPCS!=='undefined'){const ns=YEAR_ONE_NPCS.filter(n=>n.scene===place);if(ns.length)npc=ns[rand(ns.length)];}
 const intro=npc?(npc.name+'也在现场。'+(npc.lines&&npc.lines[0]?npc.lines[0]:'')):role.line;
 const relation=npc?{id:npc.id,delta:3}:null;
 return {id:'matrix_'+(s.year||1)+'_'+(s.day||1)+'_'+place,place:place,title:inc[0]+' · '+p[0],text:p[1]+'\n\n'+inc[1]+'\n\n'+intro,opts:[
  {label:'仔细观察细节，尝试找出问题所在',stat:p[2],dc:13,ok:'你没有急着插手，而是先找到了关键细节。事情顺利解决，你也记住了这次经验。',bad:'你花了些时间观察，却没能及时抓住关键。事情最终由旁人收尾。',fx:relation?{relation:relation}:{knowledge:1},fail:{energy:-1}},
  {label:'主动上前帮忙，让现场先恢复平静',stat:p[3],dc:12,ok:'你先把人和物品安顿好，再和当事人一起处理剩下的问题。对方向你道谢。',bad:'你的好意没有完全奏效，现场一度更加混乱，不过问题最终没有扩大。',fx:relation?{relation:{id:npc.id,delta:2}}:{charm:1},fail:{charm:-1}}
 ]};
}
/* 只有「留意校园里的插曲」这种随机事件才让位给主线；
   厨房果盘、天文塔星图等具体剧情点仍走 open()，不能一起被挡掉。 */
function openIncident(place){
 const s=state();
 if(s&&mainStoryReady(s)&&place!=="street"&&place!=="train"){
  window.showModal("先把手头的事做完","<p class='lead'>眼前有更要紧的事要做。画像、盔甲和钟楼都在等你，闲下来的插曲以后再说。</p>");return;
 }
 return open(place);
}
function open(place){
 const s=state();if(!s)return;
 const st=ensure(),day=s.day||1,gate=st.encounters;
 if(gate.day!==day){gate.day=day;gate.places={};gate.count=0;}
 const pool=candidates(place),corePool=pool.filter(e=>e.core);
 const campusPlace=["train","hall","library","classroom","courtyard","common","staircase","dorm","forest","hogsmeade","quidditch","corridor","greenhouse"].indexOf(place)>=0;
 if(gate.places[place]&&!corePool.length){window.showModal(campusPlace?'今天已经留意过这里了':'这里暂时没有新动静','<p class="lead">'+(campusPlace?'你今天已经在这里处理过一件插曲。':'你又仔细看了一圈，暂时没有发现新的线索。')+'周围恢复了平静，明天可以再来看看。</p>');return;}
 if(campusPlace&&gate.count>=3&&!corePool.length){window.showModal('今天的插曲已经够多了','<p class="lead">今天你已经处理了三件校园随机插曲。重要的年度事件不会被这个次数限制挡住。</p>');return;}
 let e=null;
 if(corePool.length)e=corePool[rand(corePool.length)];
 else if(pool.length&&Math.random()<.78)e=pool[rand(pool.length)];
 else e=makeMatrixEvent(place,s);
 if(!e&&pool.length)e=pool[rand(pool.length)];
 if(!e){window.showModal('暂时没有新的插曲','<p class="lead">你留意了一会儿，街上和店里都很平静。也许改天再来会有新的事情发生。</p>');return;}
 if(!e.core){gate.places[place]=true;gate.count++;if(e.id.indexOf("matrix_")===0&&!EVENTS.some(x=>x.id===e.id))EVENTS.push(e);}
 saveGame();showEvent(e);
}

const YEAR_ONE_NPCS=[{"id":"eli_winter","name":"伊莱·温特","scene":"train","x":460,"y":330,"color":"#52627a","hair":"#33261e","hairStyle":"short","friend":true,"lines":["伊莱把素描簿往你这边推了推：“你觉得这座钟楼真的存在吗？”","“我姐姐总说地图不是用来找路的，是用来记住走过的地方。”"],"close":["“我把星图留了一份给你。下次我们一起去确认那些标记。”","伊莱终于笑了：“有你一起查，我觉得这件事没那么遥远了。”"]},{"id":"maeve_clarke","name":"梅芙·克拉克","scene":"train","x":730,"y":330,"color":"#8b654d","hair":"#6b3927","hairStyle":"long","friend":true,"lines":["梅芙把零钱收进小袋：“我还是不太习惯加隆和西可的换算。”","“我在麻瓜学校数学成绩很好，希望魔法课也能跟上。”"],"close":["“我给你留了复习笔记。我们可不能在第一场考试前掉队。”"]},{"id":"rowan_pike","name":"罗温·派克","scene":"train","x":230,"y":390,"color":"#526b61","hair":"#554638","hairStyle":"curly","friend":true,"lines":["罗温轻轻敲了敲猫头鹰笼：“它不喜欢陌生人，但它记得你。”","“我不太擅长和人说话，和动物待在一起反而容易些。”"],"close":["“雾点今天愿意让你摸摸它了。它可不是对谁都这样。”"]},{"id":"violet","name":"维奥莱特·卡文迪许","scene":"hall","x":430,"y":410,"color":"#315c4b","hair":"#6b4c35","hairStyle":"long","friend":true,"lines":["维奥莱特把纸风车夹进课本：“我总觉得城堡的风会把秘密带到该去的地方。”","“我不太喜欢人多的地方，不过礼堂的星空很漂亮。”"],"close":["“我在宴会上给你留了位置。希望我们明年还能坐在一起。”"]},{"id":"theo_bennett","name":"西奥·贝内特","scene":"classroom","x":710,"y":410,"color":"#7b5948","hair":"#3c3028","hairStyle":"short","friend":true,"lines":["西奥反复练习同一个手势：“我知道咒语怎么念，可魔杖就是不听话。”","“你上次说的那个方法，我回去试过了。”"],"close":["“我把练习笔记整理好了。你要是愿意，我们可以一起准备考试。”"]},{"id":"mara_quill","name":"玛拉·奎尔","scene":"library","x":690,"y":400,"color":"#4d6078","hair":"#302b38","hairStyle":"curly","friend":true,"lines":["玛拉用羽毛笔敲了敲桌面：“图书馆最有趣的不是书，是谁把书藏起来了。”","“我在旧目录里发现了一本不存在的书。听起来像是恶作剧，对吧？”"],"close":["“我给你留了那本旧目录的抄本。别弄丢，它比看起来重要。”"]},{"id":"jasper_finch","name":"贾斯珀·芬奇","scene":"courtyard","x":450,"y":430,"color":"#8b6a3b","hair":"#5a3b25","hairStyle":"short","friend":true,"lines":["贾斯珀正在修一只坏掉的望远镜：“我想看清天文塔顶上的东西。”","“我不怕高，我只是讨厌别人催我快一点。”"],"close":["“我把望远镜调好了。今晚如果天气晴朗，我们可以一起看星星。”"]},{"id":"celia_moss","name":"西莉亚·莫斯","scene":"common","x":390,"y":390,"color":"#55765c","hair":"#8b694b","hairStyle":"long","friend":true,"lines":["西莉亚把一小盆植物放在窗台：“它只在有人唱歌时才会开花。”","“我想以后研究神奇植物。最好能在温室里待一整天。”"],"close":["“那盆小植物开花了。我想第一个告诉你。”"]}];
YEAR_ONE_NPCS.push({id:"hannah",name:"汉娜·米勒",scene:"train",x:560,y:380,color:"#8aaf65",hair:"#d6b77d",hairStyle:"long",friend:true,lines:["汉娜把比比多味豆盒子递给你：“别担心，最坏也就是吃到耳垢味。”","“我想加入赫奇帕奇，因为我希望大家都能有地方安心坐下来。”"],close:["“我给你留了一盒没有开封的糖豆。我们下次一起试口味。”"]});
/* 陌生人不再凭空满地图站着，也不会开局就带着 8 点好感。
   只有剧情真正安排了相遇（met_xxx / trainMet_xxx），或六年级以后大家才算熟面孔，才出现在地图上。
   维奥莱特已并入统一身份，她的相遇标记是长袍店的 metVioletAtMalkin。 */
function yearOneNpcMet(n,s){
 if(!s)return false;
 if((Number(s.chapter)||0)>=6)return true;
 if(s.flags){
  if(n.id==="violet"&&s.flags.metVioletAtMalkin)return true;
  if(s.flags["met_"+n.id]||s.flags["trainMet_"+n.id])return true;
 }
 return (Number(s.relations&&s.relations[n.id])||0)>8;
}
function addYearOneNpcs(){
 if(typeof NPCS!=="undefined")YEAR_ONE_NPCS.forEach(n=>{
  n.show=function(){return yearOneNpcMet(n,state())};
  if(!NPCS.some(x=>x.id===n.id))NPCS.push(n);
 });
 if(typeof FRIENDS!=="undefined")YEAR_ONE_NPCS.forEach(n=>{if(!FRIENDS.some(x=>x.id===n.id))FRIENDS.push({id:n.id,name:n.name,init:n.name.slice(0,1),desc:"第一学年结识的同学"})});
 const s=state();if(s){s.relations=s.relations||{};YEAR_ONE_NPCS.forEach(n=>{if(s.relations[n.id]===undefined)s.relations[n.id]=0})}
}
const oldFresh=window.freshState;if(typeof oldFresh==="function")window.freshState=function(name){const s=oldFresh(name);s.relations=s.relations||{};YEAR_ONE_NPCS.forEach(n=>s.relations[n.id]=0);return s};
const oldLoad=window.loadGame;if(typeof oldLoad==="function")window.loadGame=function(){const s=oldLoad();if(s){s.relations=s.relations||{};YEAR_ONE_NPCS.forEach(n=>{if(s.relations[n.id]===undefined)s.relations[n.id]=0})}return s};

const oldNpcTalk=window.npcTalk;if(typeof oldNpcTalk==="function")HWHooks.chain("npcTalk",function(id){const out=oldNpcTalk.apply(this,arguments);const s=state();if(s){s.flags=s.flags||{};s.flags["met_"+id]=true;if(window.saveGame)window.saveGame()}return out},"storyTalk");
/* 主线已经可以推进时，让"留意校园里的插曲"暂时退场。
   否则玩家跟着引导走到目标地点，却被随机事件抢走注意力，主线像断了线。 */
function mainStoryReady(z){
 if(!z)return false;
 if(Number(z.chapter)<5)return true;
 const q=(window.HWYearOne&&typeof window.HWYearOne.progress==="function")?window.HWYearOne.progress():null;
 if(!q||q.done||q.stage<0||q.stage>5)return false;
 let target=q.stage===0||q.stage===5?"corridor":q.stage===1?"staircase":(q.stage===2&&!z.flags.year1LeoRecordFound?"library":"clocktower");
 if(z.scene!==target)return false;
 return target==="library"||Number(z.period)===4;
}
function addYearOneSpots(){
 if(!SCENES)return;
 const map={train:"train",hall:"hall",library:"library",classroom:"classroom",courtyard:"courtyard",common:"common",staircase:"staircase",dorm:"dorm",forest:"forest",hogsmeade:"hogsmeade",quidditch:"quidditch",corridor:"corridor",greenhouse:"greenhouse"};
 const coords={train:[470,300],hall:[470,500],library:[820,500],classroom:[820,490],courtyard:[510,500],common:[820,470],staircase:[850,480],dorm:[800,470],forest:[820,480],hogsmeade:[830,470],quidditch:[850,480],corridor:[820,470],greenhouse:[820,470]};
 Object.keys(map).forEach(place=>{
  const sc=SCENES[map[place]];if(!sc||!Array.isArray(sc.spots))return;
  const label=place==="train"?"留意车厢里的动静":"留意校园里的插曲";
  if(sc.spots.some(x=>x.label===label))return;
  sc.spots.push({x:coords[place][0],y:coords[place][1],r:34,label:label,icon:"✦",
   show:()=>{
    const z=state();if(!z||z.year!==1||(z.chapter<2&&place!=="train"))return false;
    if(mainStoryReady(z))return false;
    const st=ensure(),g=st.encounters,core=candidates(place).some(e=>e.core);
    if(g.day===(z.day||1)&&!core&&(g.places[place]||g.count>=3))return false;
    return candidates(place).length>0||!!MATRIX_PLACES[place];
   },
   fn:()=>openIncident(place)});
 });
}
function addStreetSpot(){const sc=SCENES&&SCENES.diagon;if(!sc||!Array.isArray(sc.spots)||sc.spots.some(x=>x.label==="留意街上的动静"))return;sc.spots.push({x:430,y:365,r:32,label:"留意街上的动静",icon:"✦",fn:()=>open("street")})}
addYearOneNpcs();addStreetSpot();addYearOneSpots();
/* 数据注册入口：新剧情只往表里加事件，不包装任何全局函数。 */
function addEvents(list){
  if(!Array.isArray(list))return 0;
  let n=0;
  list.forEach(e=>{
    if(!e||!e.id||!Array.isArray(e.opts)||e.opts.length<2)return;
    if(EVENTS.some(x=>x.id===e.id))return;
    EVENTS.push(e);n++;
    e.opts.forEach(o=>{const f=o.fx||o.fail||o.success;if(f&&f.clue&&!CLUE_TITLE[f.clue])CLUE_TITLE[f.clue]=e.title});
  });
  return n;
}
function openById(id){const e=EVENTS.find(x=>x.id===id);if(e){ensure();showEvent(e);return true}return false}
/* 数据补丁入口：给已有事件追加选项，不包装 showEvent/choose 等全局函数。 */
function getEvent(id){return EVENTS.find(x=>x.id===id)||null}
function patchEvent(id,patch){
  const e=getEvent(id);if(!e||!patch)return false;
  if(typeof patch.text==="string")e.text=patch.text;
  if(Array.isArray(patch.addOpts))patch.addOpts.forEach(function(o){
    if(o&&o.label&&!e.opts.some(function(x){return x.label===o.label}))e.opts.push(o);
  });
  return true;
}
window.HWStorylets={open,choose,reopen,addEvents,openById,getEvent,patchEvent,effectSummary,
 removeEvents(list){(Array.isArray(list)?list:[]).forEach(id=>{const i=EVENTS.findIndex(e=>e.id===id);if(i>=0)EVENTS.splice(i,1)});return EVENTS.length},
 allEvents(){return EVENTS},events(){return EVENTS.length},npcs(){return YEAR_ONE_NPCS.length},coreEvents(){return EVENTS.filter(e=>e.core).length},remaining(){const s=state();ensure();return EVENTS.filter(e=>!s.storylets.seen[e.id]).length},matrixStats(){const pairs=MATRIX_ROLES.reduce((n,r)=>n+r.places.length,0);return{places:Object.keys(MATRIX_PLACES).length,incidents:MATRIX_INCIDENTS.length,roles:MATRIX_ROLES.length,validRolePlacePairs:pairs,validCombinations:pairs*MATRIX_INCIDENTS.length,rawCombinations:Object.keys(MATRIX_PLACES).length*MATRIX_INCIDENTS.length*MATRIX_ROLES.length}},test(){return EVENTS.every(e=>e.id&&e.opts&&e.opts.length>=2)&&MATRIX_INCIDENTS.length>=20}};
})();
