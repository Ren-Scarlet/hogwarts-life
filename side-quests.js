/* Hogwarts Life · 支线故事（漫长羁绊 / 校园奇闻）
 * 独立于轻量委托 quest-system.js：10 条 2~4 步的跨季长线，带属性检定分支、奖励与永久解锁。
 * 世界观以现有游戏为准：一年级可去霍格莫德/魁地奇/决斗，但每条支线自带「为什么一年级能参与」的合理门槛。
 * 剧情为原创概述，不照搬原作原文。纯增量：只加状态、入口、事件钩子，不改既有数值与主线。
 */
(function(){
"use strict";
if(window.__hwSideQuestsLoaded)return;
window.__hwSideQuestsLoaded=true;

/* 检定 stat 使用 S.traits 五项：physique/magic/intellect/charm/courage */
const SN={physique:"体魄",magic:"魔力",intellect:"智识",charm:"魅力",courage:"勇气"};
/* 步骤 kind: go(前往地点) / talk(找角色) / check(属性检定) / battle(战斗) / brew(魔药) */
/* season: autumn/winter/spring/any —— 季节提示，只作叙事，不硬性锁死（避免卡关） */

const QUESTS=[
 /* ===== 校园奇闻（短/中篇） ===== */
 {id:"silver_fork",name:"失声的男高音与银音叉",tag:"校园奇闻",year:1,season:"autumn",npc:"portrait",
  lead:"三楼挂画里的胖骑士忽然捂住耳朵不肯开口。他用来定调的银音叉不见了——皮皮鬼把它丢进了废弃的奖杯陈列室。",
  gate:"画像骑士认识你，愿意把这条近道的口令交给你。",
  steps:[
   {kind:"go",place:"trophy",text:"循着淡绿粉尘走到奖杯陈列室，找到那只旧柜。"},
   {kind:"check",stat:"intellect",dc:10,q:"柜门上了锁，锁孔里塞着煤灰。怎么打开？",
     opts:[{label:"用阿拉霍洞开开锁",unlock:"alohomora",ok:"锁扣轻轻弹开。你在门后摸到冰凉的银音叉——还有一只啃得正欢的紫尾虫。",bad:"咒语还欠火候，锁纹丝不动。你改用一根细枝条慢慢拨，也撬开了。"}],
     battle:{enemy:"purple_worm",win:"紫尾虫被收进空奖杯里。银音叉完好无损。",lose:"紫尾虫钻进柜子深处。你先记下位置，改日再来。"}},
   {kind:"check",stat:"charm",dc:11,q:"把音叉还给骑士，怎么让他重新开口？",
     opts:[{label:"按他哼过的调子敲响音叉",ok:"骑士先是愣住，随即放声高歌，整条走廊都在颤。他感激地教你一条免去绕路的口令。",bad:"节拍敲错了，骑士气得把帽子扣在脸上。你只好再听他把那支曲子哼一遍。"}]}
  ],
  reward:{gold:8,gem:1,stats:{charm:2},perk:"secret_passage",perkText:"永久密道：探索城堡时额外获得 胆识 +1",clue:"sq_fork",card:"alohomora"}},

 {id:"owlery_parcel",name:"猫头鹰棚屋的狂躁包裹",tag:"校园奇闻",year:1,season:"autumn",npc:"finn",
  lead:"傍晚经过庭院，猫头鹰棚屋传来一阵惊慌的咕咕声。一个捆红丝带的包裹挂在最高的避雷针上，摇摇欲坠。",
  gate:"奥利弗借你一把备用扫帚——他说这只是在棚屋边练低空悬停，不算上场。",
  steps:[
   {kind:"go",place:"owlery",text:"爬上棚屋横梁，抬头看那根避雷针。"},
   {kind:"check",stat:"courage",dc:11,q:"侧风把扫帚吹得直晃，怎么接近塔尖？",
     opts:[{label:"压低身子迎风稳住，慢慢靠近",ok:"你稳稳停在避雷针旁，伸手够到了包裹。两只小精灵尖叫着扑过来。",bad:"一阵侧风把你吹偏，你抓着横梁稳住，换了个更慢的角度。"}],
     battle:{enemy:"cornish_pixies",win:"两只康沃尔郡小精灵被赶跑，包裹安然无恙。",lose:"小精灵扯断了半截丝带。你抓住包裹，赶紧落到地面。"}},
   {kind:"check",stat:"intellect",dc:10,q:"包裹里传出闷响——是恶作剧响炮。怎么处理？",
     opts:[{label:"用飞来咒隔空接住，别让它落地",ok:"包裹稳稳落进你手里，引信被你一把掐灭。棚屋的猫头鹰松了口气。",bad:"你接得太急，包裹摔在地上冒了一串烟。你用袍子盖住它才压住。"}]}
  ],
  reward:{gold:10,gem:1,stats:{courage:2},item:"防失误羽毛笔",perk:"study_bonus",perkText:"防失误羽毛笔：笔试检定 DC -1（更容易通过）",clue:"sq_parcel",card:"depulso"}},

 {id:"gingerbread",name:"叛逃的姜饼士兵",tag:"校园奇闻",year:1,season:"winter",npc:"hannah",
  lead:"夜里溜进厨房想蹭点夜宵，却看见家养小精灵们举着木勺满屋乱追——一整盘姜饼人活了过来，占领了面粉袋。",
  gate:"汉娜偷偷借了厨房角落烤饼干，她需要一个帮手把这场面收拾干净。",
  steps:[
   {kind:"go",place:"kitchen",text:"潜进厨房，和举着木勺的汉娜碰头。"},
   {kind:"check",stat:"intellect",dc:10,q:"姜饼人越烤越硬，普通火焰咒只会让它更强。怎么办？",
     opts:[{label:"用清水如泉泡软，再统统石化",unlock:"petrificus",ok:"水流把饼干泡软，石化咒一落，姜饼士兵齐刷刷定在原地。",bad:"水浇偏了，几只姜饼人反而跑得更快。你们改用面粉袋围堵。"}],
     battle:{enemy:"gingerbread",win:"最后一只姜饼兵被丢进面粉缸。汉娜笑得直不起腰。",lose:"姜饼兵钻进储物柜。你们关上柜门，约定明晚再来。"}},
   {kind:"check",stat:"charm",dc:9,q:"怎么安抚吓坏的小精灵和汉娜？",
     opts:[{label:"承认这盘饼干其实很成功，只是太有活力",ok:"汉娜红了脸，小精灵们也笑了。她塞给你一盒热蜂蜜馅饼。",bad:"你说错了话，汉娜低头不语。你把面粉扫干净，默默陪她收拾。"}]}
  ],
  reward:{gold:9,gem:1,stats:{charm:2},item:"热蜂蜜馅饼",perk:"kitchen_snack",perkText:"热蜂蜜馅饼：使用后体力 +15",clue:"sq_ginger",card:"petrificus"}},

 {id:"bludger_strike",name:"游走球罢工事件：风中的试飞员",tag:"校园奇闻",year:1,season:"autumn",npc:"evelyn",
  lead:"飞行课后，伊芙琳把你拉到球场器材棚。两颗备用的老游走球在箱子里剧烈震动，铁锁都被撞裂了。",
  gate:"一年级不能进校队——但伊芙琳说这只是放学后的低空试飞，队长默许你们帮忙清场。",
  steps:[
   {kind:"go",place:"quidditch",text:"来到魁地奇球场的器材棚。"},
   {kind:"check",stat:"intellect",dc:11,q:"球面上有一层黏糊糊的东西。怎么判断？",
     opts:[{label:"戴手套闻一闻、看纹路，推断是磁力引诱膏",ok:"你认出那层膏会吸引木头和巫师——得用干草药粉加清水洗掉。",bad:"你凑得太近，被撞了一下。伊芙琳笑着递来手套：仔细点。"}]},
   {kind:"check",stat:"courage",dc:12,q:"要打开箱子当诱饵，把游走球引进铁网阵。你——",
     opts:[{label:"升空吸引它们，用飞来咒配合铁网收网",unlock:"impedimenta",ok:"两颗游走球撞进网里。伊芙琳挥着击球棒欢呼，队长在远处鼓掌。",bad:"你躲闪不及被撞下扫帚。伊芙琳接住你，你们换了个更稳的方案。"}],
     battle:{enemy:"bludger",win:"游走球被制服，涂装也擦干净了。",lose:"球撞散了网。你们先把它们锁回箱子，改日再试。"}},
   {kind:"brew",place:"greenhouse",text:"在草药工作台配好中和溶液，把残留涂层擦净。"}
  ],
  reward:{gold:12,gem:2,stats:{courage:2},points:10,item:"训练扫帚借用券",perk:"flight_training",perkText:"训练扫帚借用券：魁地奇训练时额外获得 胆识 +1",clue:"sq_bludger",card:"impedimenta"}},

 {id:"nameless_reagent",name:"地窖松动砖块后的无名试剂",tag:"校园奇闻",year:1,season:"winter",npc:"violet",
  lead:"魔药课外墙的阴影里，一块松动的石砖后面藏着三瓶泛紫光的无标签药水，和半张印着「蛇与天平」暗记的账单。",
  gate:"维奥莱特路过时眼神一凝：有些不属于一年级生的小东西，最好别声张。",
  steps:[
   {kind:"go",place:"potions",text:"回到魔药教室外的地窖角落。"},
   {kind:"check",stat:"intellect",dc:11,q:"三瓶药水该先鉴定什么？",
     opts:[{label:"看冒泡频率和气味，判断是违规兴奋剂",ok:"你认出这是能熬夜却会反噬的廉价兴奋魔药。瓶塞上的紫光正在往外泄。",bad:"你闻得太猛，头晕了一下。你合上瓶盖，决定查书再确认。"}]},
   {kind:"check",stat:"courage",dc:11,q:"深夜蹲守时，两只斑地芒和一只偷药的红帽子出现了。怎么应对？",
     opts:[{label:"先用障碍重重挡住去路，再逐个处置",ok:"你挡住它们的去路，把它们逼回地窖深处。药水没被打翻。",bad:"红帽子抢走一瓶就跑。你记下它的去向，决定明天再追。"}],
     battle:{enemy:"redcap",win:"闯入者被赶跑，剩下的药水安然无恙。",lose:"药水撒了一地，紫光散尽。你灰溜溜地回去。"}},
   {kind:"check",stat:"charm",dc:10,q:"这批违禁药怎么处置？",
     opts:[{label:"交给教授，按规矩办",points:15,ok:"魔药教授赞许地点头，学院分 +15。但高年级看你的眼神冷了几分。",bad:"你犹豫太久，维奥莱特伸手接过箱子：交给我处理。"},
           {label:"私下交给维奥莱特，用学院内部手段销毁",ok:"她把箱子收走，一枚「蛇与天平」暗记塞进你手里：以后也许用得上。",bad:"她皱眉收下箱子，什么也没说。你隐约觉得欠了她一个人情。"}]}
  ],
  reward:{gem:2,stats:{insight:2},item:"蛇与天平暗记",clue:"sq_reagent",note:"暗记是三年级霍格莫德黑市线的伏笔道具"}},

 {id:"ghost_ruff",name:"幽灵爵士的十五世纪褶皱领",tag:"校园奇闻",year:1,season:"autumn",npc:"portrait",
  lead:"学院幽灵懊恼地抱怨：皮皮鬼顺走了他生前最珍爱的一条银丝褶皱领，锁进了东翼盔甲长廊的生锈铁箱。",
  gate:"幽灵飘到你面前，请你帮他在宵禁后取回纪念物——他会在巡夜来前给你报信。",
  steps:[
   {kind:"go",place:"armory",text:"宵禁后溜进东翼盔甲长廊，找到那只生锈铁箱。"},
   {kind:"check",stat:"intellect",dc:12,q:"铁箱有三道密码，幽灵给了年代提示。怎么排？",
     opts:[{label:"按魔法史年表转动三尊骑士的长剑",ok:"三道暗锁依次弹开。银丝褶皱领静静躺在箱底，闪着旧银的光。",bad:"顺序错了一道，警报轻响。你赶紧重新对照年表。"}],
     battle:{enemy:"armor_patrol",win:"两具白银盔甲重新沉睡。你抱着铁箱撤离。",lose:"盔甲挡在面前，你只好空手退回。"}},
   {kind:"check",stat:"courage",dc:10,q:"巡夜的脚步声越来越近，怎么脱身？",
     opts:[{label:"相信幽灵的报信，趁空档溜回走廊",ok:"一只幽灵飘过来挡住巡夜灯的视线，你顺利脱身。",bad:"你撞见级长，被罚站了一晚。但铁箱还在你手里。"}]}
  ],
  reward:{gold:8,gem:1,stats:{intellect:1},perk:"ghost_warning",perkText:"幽灵的报信：夜游时每晚首次可化解一次被抓风险",clue:"sq_ruff"}},

 {id:"runaway_quills",name:"菲比的自动羽毛笔大暴走",tag:"校园奇闻",year:1,season:"spring",npc:"phoebe",
  lead:"拉文克劳的发明狂人菲比把魔纹刻反了一个字母，十二支自动羽毛笔长出翅膀，追着人的头发戳，把论文改成打油诗。",
  gate:"菲比请你帮忙——她保证这次的发明「只是小问题」，并给了你一对手套。",
  steps:[
   {kind:"go",place:"library",text:"跟着地上的墨水点，找到空教室里的羽毛笔窝。"},
   {kind:"check",stat:"intellect",dc:11,q:"不能用破坏咒，否则论文会被撕烂。怎么抓？",
     opts:[{label:"统统石化加飞来咒，无伤捕捉",ok:"羽毛笔一支支定在半空，被你收进盒子。那本咬人字典也合上了嘴。",bad:"一支笔戳中你的头发，你追着它满教室跑，最后用书压住。"}],
     battle:{enemy:"en_charmed_quills",win:"十二支羽毛笔全部收拢，论文保住了。",lose:"羽毛笔散得到处都是。你先关上门，叫菲比来帮忙。"}},
   {kind:"check",stat:"magic",dc:11,q:"帮菲比重绘正确的古魔文回路。",
     opts:[{label:"对照课本，把刻反的字母改正",ok:"回路亮起柔和的光。菲比欢呼着把一支合格版羽毛笔塞给你。",bad:"你改错了一笔，回路冒出黑烟。菲比笑着重来一遍。"}]}
  ],
  reward:{gold:10,gem:1,stats:{knowledge:2},item:"速记羽毛笔",perk:"study_knowledge",perkText:"速记羽毛笔：图书馆自习学识 +1",clue:"sq_quills"}},

 /* ===== 漫长羁绊（跨季长线） ===== */
 {id:"star_scroll",name:"校史馆的拼图：四季星穹残卷",tag:"漫长羁绊",year:1,season:"spring",npc:"selena",
  lead:"图书馆底层夹缝里的一张空白羊皮纸，只在特定季节的星光下显影。赛琳娜看出这是一份古老的天象暗室图。",
  gate:"赛琳娜愿意和你一起解——她嘴上刻薄，却把星图推到了你面前。",
  steps:[
   {kind:"go",place:"archive",text:"秋分：在校史馆查古代天文对照表，避开平斯夫人的视线。"},
   {kind:"check",stat:"intellect",dc:12,q:"对照表指向黑湖岸边的石碑。秋夜去对齐星图时，沼泽里冒出幻象。",
     opts:[{label:"用强光（荧光闪烁）打破欣克庞克的幻象",ok:"幻象散去，你在石碑上找到第二段密码。",bad:"你被幻象困了一会儿，第二天才摸到石碑。"}],
     battle:{enemy:"ink_spirits",win:"黑影散去，石碑完整显现。",lose:"你退回城堡，记下位置再试。"}},
   {kind:"go",place:"astronomy",text:"冬至雪夜：爬上天文塔，转动三具黄铜浑天仪对齐冬至星位。"},
   {kind:"check",stat:"courage",dc:13,q:"满月夜，星图指向塔底一间伪装成砖墙的密室，门前是古老石像鬼守卫。",
     opts:[{label:"迎战石像鬼，推开密室门",ok:"石像鬼化为粉末。密室里，一瓶古代星露和一枚星象护符静静发光。",bad:"石像鬼把你挡在门外。你记下它的破绽，下次再来。"}],
     battle:{enemy:"year1_silver_sentinel",win:"守卫倒下，星象密室向你敞开。",lose:"你败下阵来，密室仍关着。"}}
  ],
  reward:{gold:20,gem:3,stats:{magic:3,intellect:2},item:"古代星象护符",perk:"star_amulet",perkText:"古代星象护符：魔力上限 +15，智识 +2",clue:"sq_star"}},

 {id:"duel_circle",name:"地下决斗圈的敲门砖",tag:"漫长羁绊",year:1,season:"spring",npc:"erin",
  lead:"黑魔法防御术课全是念书理论。麻瓜出身的艾琳打听到，高年级晚上在废弃地下教室办只拼真本事的切磋圈。",
  gate:"一年级不能正式入圈——但连过三关考验，就能获得旁听和用淘汰扫帚练习的资格。",
  steps:[
   {kind:"go",place:"duelroom",text:"地下教室门口，艾琳替你递上挑战书。"},
   {kind:"check",stat:"courage",dc:11,q:"第一关：对手擅长毒咒消耗。怎么打？",
     opts:[{label:"用白鲜香精回血，抓破绽反击",ok:"你稳住血量，抓住空隙一击制胜。围观的高年级点了点头。",bad:"你被消耗得没脾气，认输退场。艾琳拍拍你的肩。"}],
     battle:{enemy:"club",win:"第一关通过。",lose:"第一关失利，改日再挑战。"}},
   {kind:"check",stat:"charm",dc:12,q:"第二关：你和艾琳要配合打断两位拉文克劳的控场。",
     opts:[{label:"和艾琳打配合，用连携一击",ok:"你们的配合让对手措手不及。地下教室里响起掌声。",bad:"配合乱了套，你们狼狈退下，但学到了配合的重要。"}],
     battle:{enemy:"club2",win:"第二关通过，你们成了默契的搭档。",lose:"第二关失利，你们互相安慰。"}},
   {kind:"check",stat:"courage",dc:13,q:"第三关：守关的级长格温亲自下场，用盔甲护身和除你武器检验你们。",
     opts:[{label:"正大光明地接下她的考验",ok:"格温收起魔杖，微微颔首：你们有资格旁听了。",bad:"你被缴了武器，格温提醒你先把基本功练扎实。"}],
     battle:{enemy:"club2",win:"格温认可了你的成长。",lose:"你输得心服口服，约定明年再来。"}}
  ],
  reward:{gold:16,gem:3,stats:{courage:3},perk:"duel_star",perkText:"声望「决斗新星」：决斗胜利后额外获得 名气 +2",clue:"sq_duel",card:"protego"}},

 {id:"mooncalf",name:"禁林边缘的月光约定",tag:"漫长羁绊",year:1,season:"spring",npc:"nora",
  lead:"草药课后，诺拉在禁林边缘发现一只右后腿被铁夹刮伤的银毛幼年月痴兽。它只在满月夜敢探头。",
  gate:"校规严禁私自靠近禁林——诺拉说只要不惊动教授，你们可以偷偷治好它再送它回家。",
  steps:[
   {kind:"go",place:"greenhouse",text:"九月：潜进一号温室采摘白鲜草，避开巡夜。"},
   {kind:"check",stat:"intellect",dc:10,q:"现场给幼兽止血包扎，怎么处置伤口？",
     opts:[{label:"用白鲜草捣碎外敷，再用缠绕咒固定",ok:"血止住了。小家伙哆哆嗦嗦地蹭了蹭你的手。",bad:"你手忙脚乱，包扎歪了。诺拉接过手，重新来过。"}]},
   {kind:"check",stat:"courage",dc:12,q:"十月：两只闻到血腥味的红帽子摸出禁林，扑向树洞。",
     opts:[{label:"挡在树洞前，用强光和嘲讽引开它们",ok:"你护住了幼兽，把它藏进灌木深处。",bad:"幼兽吓得一缩，你侧身挡住，被抓了一道。"}],
     battle:{enemy:"redcap",win:"红帽子被赶回林子，幼兽安然无恙。",lose:"你护住了幼兽，自己狼狈撤退。"}},
   {kind:"brew",place:"roomreq",text:"十二月：攒够 15 加隆，在有求必应屋亲手熬一瓶温和的动物退热剂。"},
   {kind:"check",stat:"insight",dc:12,q:"次年五月满月，康复的月痴兽跳起月光之舞，然后随族群离去。",
     opts:[{label:"安静看着它回家，收好它留下的银毛",ok:"你静静看着那支极难一见的舞蹈，掌心留下一撮闪光的银毛。",bad:"你忍不住伸手，它受惊跑开。你只捡到几根银丝。"}]}
  ],
  reward:{gold:14,gem:3,stats:{insight:2},item:"月痴兽银毛",perk:"animal_calm",perkText:"月痴兽银毛：禁林远征遇敌时有 25% 几率直接安抚免战",clue:"sq_mooncalf"}},
];

/* ============ 状态与引擎 ============ */
function QE_ensure(){
  if(!S)return null;
  if(!S.sideQuests||typeof S.sideQuests!=="object")S.sideQuests={};
  const st=S.sideQuests;
  if(!st.active||typeof st.active!=="object")st.active={};
  if(!st.done||typeof st.done!=="object")st.done={};
  if(!st.step||typeof st.step!=="object")st.step={};
  if(!st.seen||typeof st.seen!=="object")st.seen={};
  return st;
}
function QE_byId(id){return QUESTS.find(q=>q.id===id)}
function QE_year(){return S?(Number(S.year)||1):1}
function QE_unlocked(q){return QE_year()>=(q.year||1)}
function QE_done(id){const st=QE_ensure();return !!(st&&st.done[id])}
function QE_active(id){const st=QE_ensure();return st&&st.active[id]?QE_byId(st.active[id]):null}
function QE_step(id){const st=QE_ensure();return st&&st.step[id]?Number(st.step[id])||0:0}

function QE_grantCard(id){
  if(!id||typeof CARDS==="undefined"||!CARDS[id])return false;
  if(!S.cards)S.cards=[];
  if(S.cards.indexOf(id)>=0)return false;
  S.cards.push(id);
  return true;
}
function QE_applyPerk(q){
  const r=q.reward||{},st=QE_ensure();if(!st)return;
  if(!st.perks)st.perks={};
  if(r.perk){st.perks[r.perk]=true}
  /* perk 的立即结算部分（如古代星象护符的智识 +2）交给实现层统一发放 */
  if(r.perk&&window.HWQuestPerks&&typeof window.HWQuestPerks.grant==="function"){
    const got=window.HWQuestPerks.grant(r.perk)||[];
    got.forEach(g=>{if(typeof addJournal==="function")addJournal("支线 · 永久加成","「"+q.name+"」的永久效果生效：智识 +"+g[1])});
  }
  if(r.card&&QE_grantCard(r.card)){
    if(typeof addJournal==="function")addJournal("支线 · 学会咒语","通过「"+q.name+"」学会了新咒语："+CARDS[r.card].n+"。它已加入决斗卡牌。");
  }
  if(r.item&&Array.isArray(S.items)&&S.items.indexOf(r.item)<0){S.items.push(r.item)}
  if(r.clue&&typeof CLUES!=="undefined"&&!CLUES[r.clue])CLUES[r.clue]={n:q.name,how:"完成支线「"+q.name+"」"};
  if(r.clue&&typeof addClue==="function")addClue(r.clue,true);
}

function QE_accept(id){
  const st=QE_ensure();if(!st){showModal("支线故事","先开始学年，故事才会展开。");return false}
  const q=QE_byId(id);if(!q)return false;
  const found=QE_foundMark();
  if(!(found&&found[id])){showModal("还没听说这件事","<p class='lead'>你还没有在任何地方听说过「"+q.name+"」。先去校园里走走，线索会在现场等你。</p>");return false}
  if(!QE_unlocked(q)){showModal("尚未解锁","<p class='lead'>这条故事要等到第 "+q.year+" 学年才会向你展开。</p>");return false}
  if(QE_done(id)){showModal("已经读完","<p class='lead'>「"+q.name+"」已经完成了。它成了你这一年里的一段回忆。</p>");return false}
  if(st.active[id]){QE_detail(id);return false}
  st.active[id]=id;st.step[id]=0;
  if(typeof addJournal==="function")addJournal("支线 · "+q.tag,"开始了「"+q.name+"」。");
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  QE_detail(id);
  return true;
}

/* 现场调查点：go 步骤必须走到目标场景、走近标记按 E 才能推进。
   「去哪里跑一趟就自动完成」是旧实现的假完成，已移除。坐标相对场景出生点计算，
   避免写死坐标撞进墙里；同一个场景有多个支线时按 seed 错开。 */
const SQ_SITE_SEED={silver_fork:0,owlery_parcel:1,gingerbread:2,bludger_strike:3,nameless_reagent:4,
  ghost_ruff:5,runaway_quills:0,star_scroll:1,duel_circle:2,mooncalf:3};
const SQ_SITE_OFF=[[0,-40],[-150,20],[150,20],[0,-100],[-90,-90],[90,-90]];
function SQ_sitePos(place,seed){
  const sc=(typeof SCENES!=="undefined"&&SCENES[place])||null,sp=(sc&&sc.spawn)||{x:480,y:300};
  const o=SQ_SITE_OFF[seed%SQ_SITE_OFF.length];
  return {x:Math.max(80,Math.min(880,sp.x+o[0])),y:Math.max(150,Math.min(500,sp.y+o[1]))};
}
function SQ_siteLabel(step){return "调查 · "+String(step.text||step.q||"现场").slice(0,14).replace(/[，。：；]/g,"")}
/* 当前分镜发生在哪：往前找最近一个写明地点的步骤。
   玩家必须先走到那里，才允许做这一步，避免坐在宿舍里把「奖杯陈列室开锁」点掉。 */
function QE_stepPlace(q,i){
  for(let k=i;k>=0;k--){const s=q.steps[k];if(s&&s.place&&typeof SCENES!=="undefined"&&SCENES[s.place])return s.place}
  return null;
}
function QE_atScene(q,i){
  const place=QE_stepPlace(q,i);
  return !place||!!(S&&S.scene===place);
}
function QE_needScene(id,q,i){
  const place=QE_stepPlace(q,i),pn=(typeof SCENES!=="undefined"&&SCENES[place]&&SCENES[place].name)||place;
  showModal(q.name,"<p class='lead'>这件事得在"+pn+"办。你站在原地，手里的东西还用不上。</p>"+
    "<button class='btn' onclick='HWSideQuests.goto(\""+id+"\",\""+place+"\")'>去"+pn+"</button>");
}

/* 事件钩子：go 步骤不再吃 travel 事件，只认现场调查；talk 留给真实的 NPC 对话。 */
function QE_matches(step,ev){
  if(!step||!ev)return false;
  if(step.kind==="go")return ev.type==="site"&&ev.place===step.place;
  if(step.kind==="talk")return ev.type==="talk"&&ev.who===step.npc;
  return false;
}
function QE_onEvent(ev){
  const st=QE_ensure();if(!st||!ev||!Object.keys(st.active).length)return;
  Object.keys(st.active).forEach(id=>{
    if(st.done[id])return;
    const q=QE_byId(st.active[id]);if(!q)return;
    const i=QE_step(id),step=q.steps[i];if(!QE_matches(step,ev))return;
    const key=(S.day||0)+"|"+id+"|"+i+"|"+(ev.place||ev.who||"");
    if(st.seen[key])return;
    st.seen[key]=1;
    st.step[id]=i+1;
    if(typeof addJournal==="function")addJournal("支线 · "+q.name,"进度 "+(i+1)+"/"+q.steps.length+"："+step.text);
    if(typeof toast==="function")toast("支线推进 · "+q.name+" "+(i+1)+"/"+q.steps.length);
  });
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
}

/* 检定：按当前属性判断这一手能不能成 */
function QE_roll(stat,dc){
  if(typeof syncTraits==="function")syncTraits();
  const key=stat==="insight"?"intellect":stat;
  const trait=Math.floor((S.traits&&Number(S.traits[key]))||0);
  const luck=(window.HWLuck&&window.HWLuck.take()?window.HWLuck.CHECK_BONUS:0);
  const roll=Math.floor(Math.random()*20)+1,bonus=Math.floor(trait/3)+luck,total=roll+bonus;
  return {ok:total>=dc,roll:roll,bonus:bonus,total:total,dc:dc,luck:luck};
}
function QE_choose(id,i,oi){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q)return;
  const step=q.steps[i],opt=step&&step.opts&&step.opts[oi];if(!opt)return;
  if(!QE_atScene(q,i)){QE_needScene(id,q,i);return}
  /* 防失误羽毛笔：笔试（智识）检定 DC -1，与 perkText 口径一致 */
  let dc=step.dc;
  if((st.perks&&st.perks.study_bonus)||(Array.isArray(S.items)&&S.items.indexOf("防失误羽毛笔")>=0)){
    if(step.stat==="intellect")dc=Math.max(1,dc-1);
  }
  const r=QE_roll(step.stat,dc);
  const resultText=r.ok?opt.ok:opt.bad;
  if(opt.unlock&&r.ok)QE_grantCard(opt.unlock);
  /* 文本承诺的即时奖励必须同步发放：只有检定成功才给，失败不补发。 */
  const earned=[];
  if(r.ok&&opt.points&&typeof mod==="function"){mod("points",opt.points);earned.push("学院分 +"+opt.points)}
  const h="<div class='sq-result "+(r.ok?"ok":"bad")+"'><p class='sq-scene'>"+resultText+"</p>"+
    (earned.length?"<p class='small'>"+earned.join(" · ")+"</p>":"")+"</div>";
  if(step.battle){
    /* 带战斗的步骤：检定只决定叙事，推进统一交给战斗结束回调，避免步数被吃掉两步。 */
    st.pendingBattle=st.pendingBattle||{};
    st.pendingBattle[id]={win:step.battle.win,lose:step.battle.lose,step:i};
    if(typeof startBattle==="function"){
      showModal(q.name+" · 交手",h+"<button class='btn' onclick='HWSideQuests.beginBattle(\""+id+"\",\""+step.battle.enemy+"\")'>⚔ 迎上去</button>");
    }else{
      /* 无战斗能力的环境（自检）直接结算，仍然只推进一步 */
      st.step[id]=i+1;
      showModal(q.name,h+"<p class='lead'>"+(r.ok?step.battle.win:step.battle.lose)+"</p><button class='btn' onclick='HWSideQuests.advance(\""+id+"\")'>往下走</button>");
    }
  }else{
    st.step[id]=i+1;
    showModal(q.name,h+"<button class='btn' onclick='HWSideQuests.advance(\""+id+"\")'>往下走</button>");
  }
  if(typeof saveGame==="function")saveGame();
}

/* 熬制步骤的现场地点：优先读步骤自带 place，否则按支线固定归属。 */
function QE_brewPlace(q,i){
  const step=q.steps[i];
  if(step&&step.place)return step.place;
  return ({bludger_strike:"quidditch",mooncalf:"roomreq"})[q.id]||null;
}
function QE_brew(id,i){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q)return;
  const step=q.steps[i];if(!step||step.kind!=="brew")return;
  /* 熬制也不能脱离现场白做：必须真正走到这一步说明的地点 */
  const need=QE_brewPlace(q,i);
  if(need&&S&&S.scene!==need){
    const pn=(typeof SCENES!=="undefined"&&SCENES[need]&&SCENES[need].name)||need;
    showModal("先到现场","<p class='lead'>熬制要在"+pn+"进行。先走过去，再回来熬药。</p>");return
  }
  /* 复用魔药小游戏；无法直接判定成功时，给一次温和的属性检定占位 */
  const r=QE_roll("magic",10);
  st.step[id]=i+1;
  const txt=r.ok?"火候拿捏得刚好，药剂泛起温和的光。":"坩埚冒了一阵烟，你重来一遍，终于熬成了。";
  showModal(q.name,"<p class='lead'>"+step.text+"</p><p class='sq-scene'>"+txt+"</p><button class='btn' onclick='HWSideQuests.advance(\""+id+"\")'>往下走</button>");
  if(typeof saveGame==="function")saveGame();
}

function QE_advance(id){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q)return;
  if(st.step[id]>=q.steps.length){QE_finish(id);return}
  QE_detail(id);
}

function QE_beginBattle(id,enemy){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q)return;
  const i=QE_step(id);if(!QE_atScene(q,i)){QE_needScene(id,q,i);return}
  st.battleQuest=id;
  if(typeof closeModal==="function")closeModal();
  if(typeof startBattle==="function")startBattle(enemy);
}

/* 战斗胜利回调：由包装 battleFinish 调用 */
function QE_onBattleFinish(win){
  const st=QE_ensure();if(!st||!st.battleQuest)return;
  const id=st.battleQuest;st.battleQuest=null;
  const q=QE_byId(id);if(!q||st.done[id])return;
  const pb=st.pendingBattle&&st.pendingBattle[id];
  /* 只推进战斗所属的那一步一次，不再按当前步数二次 +1；没有记录时退回当前步。 */
  const i=pb&&Number.isInteger(pb.step)?pb.step:QE_step(id);
  const step=q.steps[i];
  if(!win){
    /* 战斗失利不推进：lose 文案写的是「改日再来」，就必须真的能再来。
       旧逻辑无论胜负都 +1，战斗是最后一步的支线（ghost_ruff / runaway_quills / star_scroll / duel_circle）
       会在战败后直接判定完成并发放全部奖励。 */
    if(typeof addJournal==="function")addJournal("支线 · "+q.name,"战斗失利，暂未推进："+(step&&step.battle&&step.battle.lose||q.name));
    if(typeof toast==="function")toast("战斗失利 · 支线未推进，可以改日再战");
    if(st.pendingBattle)delete st.pendingBattle[id];
    if(typeof saveGame==="function")saveGame();
    if(typeof renderHUD==="function")renderHUD();
    return;
  }
  st.step[id]=Math.min(q.steps.length,i+1);
  if(typeof addJournal==="function")addJournal("支线 · "+q.name,(win?"战斗胜利。":"战斗结束。")+"："+(step&&(step.text||step.q)||q.name));
  if(st.pendingBattle)delete st.pendingBattle[id];
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
}

function QE_finish(id){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q||st.done[id])return;
  st.done[id]=true;delete st.active[id];delete st.step[id];
  const r=q.reward||{},lines=[];
  if(r.gold){S.gold=(S.gold||0)+r.gold;lines.push("加隆 +"+r.gold)}
  if(r.gem&&typeof window.HWGems!=="undefined"){window.HWGems.gain(r.gem,q.name);lines.push("宝石 +"+r.gem)}
  Object.keys(r.stats||{}).forEach(k=>{
    const lbl={magic:"魔咒",knowledge:"学识",insight:"洞察",charm:"交际",courage:"胆识",energy:"体力",mana:"魔力",intellect:"智识",fame:"名气",points:"学院分"}[k]||k;
    if(k==="intellect"){
      /* 智识是换算属性、不在 S.stats 里：必须写 traitBonus，否则 mod("intellect") 只会造出一个 NaN 假属性 */
      if(typeof ensureTraitBonus==="function")ensureTraitBonus();
      S.traitBonus=S.traitBonus||{};
      S.traitBonus.intellect=(Number(S.traitBonus.intellect)||0)+Number(r.stats[k]||0);
      if(typeof syncTraits==="function")syncTraits();
    }else if(typeof mod==="function")mod(k,r.stats[k]);
    lines.push(lbl+" "+(r.stats[k]>=0?"+":"")+r.stats[k])
  });
  if(r.points&&typeof mod==="function"){mod("points",r.points);lines.push("学院分 +"+r.points)}
  QE_applyPerk(q);
  if(r.perkText)lines.push("解锁 "+r.perkText);
  if(r.item)lines.push("物品 "+r.item);
  if(r.card&&typeof CARDS!=="undefined"&&CARDS[r.card])lines.push("学会 "+CARDS[r.card].n);
  if(r.note)lines.push(r.note);
  if(typeof addJournal==="function")addJournal("支线完成 · "+q.tag,"完成了「"+q.name+"」。");
  if(typeof toast==="function")toast("支线完成 · "+q.name);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  const h="<div class='sq-fin'><h2 class='sq-fin-h'>这一段故事，告一段落</h2><p class='lead'>"+q.lead+"</p>"+
    "<div class='sq-reward'>"+(lines.length?lines.map(x=>"<p>✦ "+x+"</p>").join(""):"<p class='small'>这段经历本身，就是收获。</p>")+"</div>"+
    "<button class='btn' onclick='HWSideQuests.open()'>回到支线故事 →</button></div>";
  showModal("支线完成 · "+q.name,h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("sq-modal");box.scrollTop=0}
}

/* ============ 界面 ============ */
function QE_detail(id){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q)return;
  const i=QE_step(id),done=QE_done(id),step=q.steps[i];
  let h="<div class='sq-detail'><div class='sq-tag'>"+q.tag+" · 第 "+q.year+" 学年 · "+({autumn:"秋",winter:"冬",spring:"春",any:"四季"})[q.season||"any"]+"</div>"+
    "<h2 class='sq-name'>"+q.name+"</h2><p class='lead'>"+q.lead+"</p>";
  if(done){h+="<p class='sq-done'>这一段已经走完。</p>"}
  else if(step){
    h+="<div class='sq-current'>"+(step.text||step.q||"继续走下去")+"</div>";
    const there=QE_atScene(q,i);
    if(step.kind==="go"){
      const place=typeof SCENES!=="undefined"&&SCENES[step.place]?SCENES[step.place].name:step.place;
      h+="<button class='btn' onclick='HWSideQuests.travel(\""+id+"\",\""+step.place+"\")'>去"+place+"</button>";
    }else if(step.kind==="talk"){
      h+="<button class='btn' onclick='HWSideQuests.findNpc(\""+id+"\",\""+step.npc+"\")'>找"+((typeof HWSideQuests.names()[step.npc])||step.npc)+"</button>";
    }else if(step.kind==="check"){
      if(there){
        h+="<p class='lead'>"+step.q+"</p>";
        step.opts.forEach((o,k)=>{h+="<button class='choice sq-opt' onclick='HWSideQuests.choose(\""+id+"\","+i+","+k+")'>"+o.label+"</button>"});
      }else h+="<button class='btn' onclick='HWSideQuests.goto(\""+id+"\",\""+QE_stepPlace(q,i)+"\")'>去现场</button>";
    }else if(step.kind==="battle"){
      h+=there?"<button class='btn' onclick='HWSideQuests.beginBattle(\""+id+"\",\""+step.enemy+"\")'>⚔ 迎上去</button>"
        :"<button class='btn' onclick='HWSideQuests.goto(\""+id+"\",\""+QE_stepPlace(q,i)+"\")'>去现场</button>";
    }else if(step.kind==="brew"){
      h+="<button class='btn' onclick='HWSideQuests.brew(\""+id+"\","+i+")'>⚗ 动手熬制</button>";
    }
  }
  h+="<div class='sq-back'><button class='btn ghost sm' onclick='HWSideQuests.open()'>← 返回支线列表</button></div></div>";
  showModal("支线 · "+q.name,h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("sq-modal")}
}
function QE_goto(id,place){
  if(!place||!SCENES||!SCENES[place])return;
  if(typeof closeModal==="function")closeModal();
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.travel==="function")window.HWWorldExpansion.travel(place);
  else if(typeof changeScene==="function")changeScene(place);
}
function QE_travel(id,place){
  const q=QE_byId(id);if(!q)return;
  const step=q.steps[QE_step(id)];
  if(!step||step.kind!=="go"||step.place!==place){showModal("支线","这一步不是去那里。");return}
  if(typeof closeModal==="function")closeModal();
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.travel==="function"){
    window.HWWorldExpansion.travel(place);
  }else if(typeof changeScene==="function"){changeScene(place)}
  /* 到达后不自动完成：要走近场景里的调查标记按 E。 */
  setTimeout(()=>{
    const pn=(typeof SCENES!=="undefined"&&SCENES[place]&&SCENES[place].name)||place;
    showModal("到达 · "+pn,"<p class='lead'>你来到"+pn+"。"+(step.text||"要找的痕迹就在附近。")+"</p><button class='btn' onclick='HWSideQuests.detail(\""+id+"\")'>看看手上的线索</button>");
  },80);
}
/* 现场互动：由场景里的调查点触发，只有当前步骤确实指向这里才生效。 */
function QE_site(id,place,i){
  const st=QE_ensure(),q=QE_byId(id);if(!st||!q||st.done[id])return false;
  if(QE_step(id)!==i||!q.steps[i]||q.steps[i].kind!=="go"||q.steps[i].place!==place)return false;
  QE_onEvent({type:"site",place:place});
  if(typeof spendTime==="function")spendTime();
  const step=q.steps[i];
  showModal("调查 · "+q.name,"<p class='lead'>"+step.text+"</p><button class='btn' onclick='HWSideQuests.detail(\""+id+"\")'>往下走</button>");
  if(typeof saveGame==="function")saveGame();
  return true;
}
function QE_findNpc(id,who){
  const q=QE_byId(id);if(!q)return;
  const step=q.steps[QE_step(id)];
  if(!step||step.kind!=="talk"||step.npc!==who){showModal("支线","这一步不是去找这个人。");return}
  if(typeof closeModal==="function")closeModal();
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.findPerson==="function")window.HWWorldExpansion.findPerson(who);
  /* 到人不自动算交谈：必须走近按 E 和本人对话，由 npcTalk 钩子推进。 */
  setTimeout(()=>{try{QE_detail(id)}catch(e){HWSoft.warn("side-quests",e)}},80);
}

function QE_open(){
  if(!S){showModal("支线故事","<p class='lead'>先开始学年，故事才会展开。</p>");return}
  QE_ensure();
  const yr=QE_year();
  /* 没接过、也没完成的故事不在这里列名字：支线要靠在场景里 encountering 线索发现，
     不能隔着面板直接点开。只有已接、已完成、以及已在现场发现过的才显示。 */
  const seen=st.seen||{};
  const visible=q=>QE_done(q.id)||QE_active(q.id)||!!(S.flags&&S.flags.sqFound&&S.flags.sqFound[q.id]);
  let h="<p class='lead'>你在校园里遇到过的事，会记在这里。没遇见过的，还谈不上名字。</p>";
  ["校园奇闻","漫长羁绊"].forEach(tag=>{
    const list=QUESTS.filter(q=>q.tag===tag);
    const shown=list.filter(visible);
    h+="<h3 class='sq-sec'>"+tag+" <small>（"+list.filter(q=>QE_done(q.id)).length+" / "+list.length+" 完成 · 已发现 "+shown.length+"）</small></h3>";
    if(!shown.length){h+="<p class='small' style='opacity:.7'>还没在这片校园里发现这一类的故事。去走廊、礼堂和图书馆走走。</p>";return}
    shown.forEach(q=>{
      const done=QE_done(q.id),act=QE_active(q.id);
      const season=({autumn:"秋",winter:"冬",spring:"春",any:"四季"})[q.season||"any"];
      if(done){
        h+="<button class='sq-card done' onclick='HWSideQuests.detail(\""+q.id+"\")'><b>✓ "+q.name+"</b><span class='small'>已完成 · 点击回顾</span></button>";
      }else if(act){
        h+="<button class='sq-card active' onclick='HWSideQuests.detail(\""+q.id+"\")'><b>"+q.name+"</b><span class='small'>进行中 · "+QE_step(q.id)+" / "+q.steps.length+"</span></button>";
      }else{
        h+="<button class='sq-card' onclick='HWSideQuests.accept(\""+q.id+"\")'><b>✦ "+q.name+"</b><span class='small'>"+season+" · 已发现 · 点击开始</span></button>";
      }
    });
  });
  const perks=Object.keys((S.sideQuests&&S.sideQuests.perks)||{});
  if(perks.length)h+="<div class='sq-perks'>已获得永久收获："+perks.length+" 项</div>";
  showModal("支线故事 · 在霍格沃茨的日子",h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("sq-modal")}
}

function QE_statusChips(){
  const st=QE_ensure();if(!st)return "";
  const done=Object.keys(st.done).length;
  return "<span class='exp-chip'>支线 · "+done+" / "+QUESTS.length+" 完成</span>";
}

function QE_style(){
  if(document.getElementById("sqStyle"))return;
  const s=document.createElement("style");s.id="sqStyle";s.textContent=
    ".modal.sq-modal{max-width:660px;max-height:78vh!important;background:linear-gradient(rgba(238,224,196,.96),rgba(230,212,178,.96))!important}"+
    ".sq-modal .lead,.sq-modal .sq-scene,.sq-modal .sq-current{color:#3b2b1d!important;opacity:1!important}"+
    ".sq-modal .sq-step{color:#5b4326!important}"+
    ".sq-modal .sq-name{color:#4a2f16!important}"+
    ".sq-sec{font-size:13px;color:#6b3f16;margin:12px 0 6px;border-bottom:1px solid rgba(109,74,37,.25);padding-bottom:4px}"+
    ".sq-sec small{color:#8a6a3a;font-weight:normal}"+
    ".sq-card{display:block;width:100%;text-align:left;margin:5px 0;padding:8px 11px;border:1px solid rgba(109,74,37,.3);border-radius:4px;background:rgba(255,255,255,.3);cursor:pointer;color:#3b2b1d;font:12.5px Georgia,serif}"+
    ".sq-card:hover{border-color:#b8892b;background:rgba(184,137,43,.12)}"+
    ".sq-card b{display:block;font-size:13px;color:#4a2f16}"+
    ".sq-card .small{display:block;color:#7a6143;margin-top:2px}"+
    ".sq-card.active{border-color:#b8892b;background:rgba(184,137,43,.16)}"+
    ".sq-card.done{opacity:.72}"+
    ".sq-card.locked{opacity:.5;cursor:default;border-style:dashed}"+
    ".sq-perks{margin-top:10px;font-size:11px;color:#6b5740}"+
    ".sq-tag{font-size:11px;letter-spacing:1px;color:#8a6a3a}"+
    ".sq-name{font-size:19px;color:#4a2f16;margin:4px 0 8px}"+
    ".sq-gate{font-size:11.5px;line-height:1.6;color:#5b4326;background:rgba(184,137,43,.1);border-left:3px solid #b8892b;padding:6px 9px;margin:8px 0}"+
    ".sq-progress{font-size:12px;color:#7c5418;margin:8px 0 4px}"+
    ".sq-steps{margin:6px 0 10px}"+
    ".sq-step{display:flex;gap:8px;align-items:flex-start;font-size:11.5px;line-height:1.5;color:#8a7a66;padding:3px 0}"+
    ".sq-step .sq-dot{flex:0 0 20px;height:20px;border-radius:50%;border:1px solid rgba(109,74,37,.35);display:flex;align-items:center;justify-content:center;font-size:10px}"+
    ".sq-step.done{color:#5b7a4a}.sq-step.done .sq-dot{background:#5b7a4a;color:#fff;border-color:#5b7a4a}"+
    ".sq-step.cur{color:#4a2f16;font-weight:bold}.sq-step.cur .sq-dot{background:#b8892b;color:#fff;border-color:#b8892b}"+
    ".sq-current{font-size:12px;color:#3b2b1d;background:rgba(255,255,255,.3);padding:7px 9px;border-radius:3px;margin-bottom:10px}"+
    ".sq-opt{text-align:left;margin:4px 0}"+
    ".sq-dc{float:right;color:#7c5418}"+
    ".sq-result{margin:10px 0;padding:10px;border:1px solid rgba(109,74,37,.25);border-radius:3px;background:rgba(255,255,255,.3)}"+
    ".sq-result.ok{border-left:3px solid #5b7a4a}.sq-result.bad{border-left:3px solid #a35c42}"+
    ".sq-roll{font-size:11px;color:#6b5740;margin-bottom:6px}"+
    ".sq-scene{font-size:12.5px;line-height:1.7;color:#3b2b1d}"+
    ".sq-done{color:#5b7a4a;font-weight:bold;margin-top:10px}"+
    ".sq-back{margin-top:12px}"+
    ".sq-fin-h{font-size:18px;color:#4a2f16;margin:0 0 8px}"+
    ".sq-reward{margin:10px 0;padding:10px;background:rgba(184,137,43,.1);border-radius:3px}"+
    ".sq-reward p{margin:3px 0;font-size:12.5px;color:#5b4326}";
  document.head.appendChild(s);
}

/* 发现解锁：支线入口在顶部出现，但列表只显示你真的在场景里遇到过的那几条。
   每条支线的发现地点取它第一步的现场（go 用 place，其它用相关 NPC 所在的场景）。 */
const SQ_DISCOVER=["hall","corridor","common"];
function QE_discovered(){return !!(S&&S.discoveries&&S.discoveries.sidequest)}
function QE_foundMark(){if(!S)return null;S.flags=S.flags||{};S.flags.sqFound=S.flags.sqFound||{};return S.flags.sqFound}
function QE_applyNav(){
  const b=document.getElementById("sideQuestNavButton");if(!b)return;
  const un=SQE_discoveredSafe();
  b.classList.toggle("fu-locked",!un);
  b.title=un?"跨季支线 · 在霍格沃茨的日子":"在校园里遇到过线索之后 · 支线故事";
}
function SQE_discoveredSafe(){try{return QE_discovered()}catch(e){return false}}
function QE_placeOf(q){
  const s=q.steps&&q.steps[0];
  if(s&&s.place&&typeof SCENES!=="undefined"&&SCENES[s.place])return s.place;
  if(s&&s.npc&&typeof window.HWWorldExpansion!=="undefined"&&window.HWWorldExpansion.whereIs){
    try{const p=window.HWWorldExpansion.whereIs(s.npc);if(p&&SCENES[p])return p}catch(e){}
  }
  return null;
}
function QE_checkDiscover(id){
  if(!S)return;
  if(SQ_DISCOVER.indexOf(id)>=0&&!QE_discovered()){
    if(!S.discoveries||typeof S.discoveries!=="object")S.discoveries={};
    S.discoveries.sidequest=true;
    if(typeof addJournal==="function")addJournal("新玩法 · 支线故事","你留意到公告板旁贴着几张泛黄的旧纸——有些故事，值得慢慢去经历。");
    if(typeof toast==="function")toast("发现新玩法 · 支线故事");
  }
  /* 逐条发现：只有走到这条支线的现场，它才会出现在列表里 */
  let news=null;
  QUESTS.forEach(q=>{
    if(QE_done(q.id)||QE_active(q.id))return;
    if(QE_placeOf(q)!==id)return;
    const m=QE_foundMark();if(!m||m[q.id])return;
    m[q.id]=true;news=q;
  });
  if(news){if(typeof toast==="function")toast("发现支线线索 · "+news.name);if(typeof saveGame==="function")saveGame()}
  QE_applyNav();
}
/* 把 go 步骤的调查点挂进真实场景：只有在场的、当前正处于该步骤的支线才显示。 */
function QE_bindSites(){
  if(typeof SCENES==="undefined")return;
  QUESTS.forEach(q=>{
    q.steps.forEach((step,i)=>{
      if(step.kind!=="go"||!SCENES[step.place])return;
      const sc=SCENES[step.place];
      if(!Array.isArray(sc.spots))sc.spots=[];
      const key=q.id+":"+i;
      if(sc.spots.some(s=>s.__hwSideSite===key))return;
      const pos=SQ_sitePos(step.place,SQ_siteSeed(q.id,i));
      sc.spots.push({
        x:pos.x,y:pos.y,r:38,icon:"✦",__hwSideSite:key,
        label:()=>{
          const st=QE_ensure();
          return st&&st.active[q.id]&&!st.done[q.id]&&QE_step(q.id)===i?SQ_siteLabel(step):null;
        },
        show:()=>{const st=QE_ensure();return !!(st&&st.active[q.id]&&!st.done[q.id]&&QE_step(q.id)===i)},
        fn:()=>QE_site(q.id,step.place,i)
      });
    });
  });
}
function SQ_siteSeed(id,index){
  const base=SQ_SITE_SEED[id];return (Number.isInteger(base)?base:0)+index;
}

function QE_bindNav(){
  const ref=document.getElementById("bookNavButton")||document.getElementById("questNavButton")||document.getElementById("worldMapNavButton");
  if(!ref||document.getElementById("sideQuestNavButton"))return;
  const b=document.createElement("button");
  b.id="sideQuestNavButton";b.className="btn ghost sm";b.textContent="支线故事";b.title="校园奇闻与漫长羁绊 · 跨季支线";
  b.onclick=QE_open;
  ref.insertAdjacentElement("afterend",b);
  QE_applyNav();
}

/* 包装 battleFinish：战斗结算后推进当前支线 */
function QE_wrapBattle(){
  if(typeof window.battleFinish!=="function"||window.battleFinish.__sq)return;
  const old=window.battleFinish;
  const w=function battleFinish(){
    const st=QE_ensure();let win=false;
    /* core-gameplay.js 里的战斗状态是顶层 let battle，不是 window.battle；
       真实游戏读词法绑定，自检里用假数据塞 window.battle，两边都要认。 */
    try{win=!!((typeof battle!=="undefined"&&battle&&battle.win)||(window.battle&&window.battle.win))}catch(e){HWSoft.warn("side-quests",e)}
    const r=old.apply(this,arguments);
    try{QE_onBattleFinish(win)}catch(e){HWSoft.warn("side-quests",e)}
    return r;
  };
  w.__sq=true;window.battleFinish=w;
}

/* 包装 changeScene / renderHUD：走到对应场景即发现支线入口 */
function QE_wrapDiscover(){
  const oc=window.changeScene;
  if(oc&&!oc.__sqdisc){
    const w=function changeScene(){const r=oc.apply(this,arguments);if(r===false)return r;try{QE_checkDiscover(arguments[0]);QE_applyNav()}catch(e){HWSoft.warn("side-quests",e)}return r};
    HWHooks.chain("changeScene",w,"sqdisc");
  }
  const rh=window.renderHUD;
  if(rh&&!rh.__sqdisc){
    const w=function renderHUD(){const r=rh.apply(this,arguments);try{if(S&&S.scene)QE_checkDiscover(S.scene);QE_applyNav()}catch(e){HWSoft.warn("side-quests",e)}return r};
    HWHooks.chain("renderHUD",w,"sqdisc");
  }
}

QE_style();
QE_bindSites();
QE_wrapBattle();
QE_wrapDiscover();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){QE_bindNav();try{if(S&&S.scene)QE_checkDiscover(S.scene)}catch(e){HWSoft.warn("side-quests",e)}});
else{QE_bindNav();try{if(S&&S.scene)QE_checkDiscover(S.scene)}catch(e){HWSoft.warn("side-quests",e)}}

window.HWSideQuests={
  definitions:QUESTS,
  ensure:QE_ensure,open:QE_open,detail:QE_detail,accept:QE_accept,advance:QE_advance,
  choose:QE_choose,brew:QE_brew,travel:QE_travel,goto:QE_goto,findNpc:QE_findNpc,site:QE_site,beginBattle:QE_beginBattle,
  onEvent:QE_onEvent,onBattleFinish:QE_onBattleFinish,finish:QE_finish,statusChips:QE_statusChips,
  names:function(){const o={portrait:"画像骑士",finn:"奥利弗",hannah:"汉娜",evelyn:"伊芙琳",violet:"维奥莱特",selena:"赛琳娜",erin:"艾琳",nora:"诺拉",phoebe:"菲比"};return o},
  test:function(){
    const shaped=QUESTS.length===10&&QUESTS.every(q=>q.id&&q.name&&q.tag&&q.lead&&q.gate&&q.year>=1&&q.steps.length>=2&&q.reward);
    const stepsOk=QUESTS.every(q=>q.steps.every(s=>{
      if(s.kind==="check")return s.stat&&s.dc>0&&Array.isArray(s.opts)&&s.opts.length>0&&s.opts.every(o=>o.label&&o.ok&&o.bad);
      if(s.kind==="go")return !!s.place;
      if(s.kind==="battle")return !!s.enemy;
      if(s.kind==="talk")return !!s.npc;
      if(s.kind==="brew")return true;
      return false;
    }));
    return shaped&&stepsOk&&typeof QE_open==="function";
  }
};
})();
