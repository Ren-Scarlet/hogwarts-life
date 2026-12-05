/* 霍格沃茨生活 · 第一学年剧情重做（第一章第 7 节 ～ 第二章第 8 节）
 * 纯数据卡 + 场景订阅式自动触发：不包装 changeScene，不隔空瞬移。
 * 注释与分镜标记不进玩家可见文本；奖励由选项 fx 统一发放。
 */
(function(){
"use strict";
if(window.__hwYear1RewriteLoaded)return;
window.__hwYear1RewriteLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;
const HOUSE_NAME={gryffindor:"格兰芬多",slytherin:"斯莱特林",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇"};
const ROOMMATE={gryffindor:"roommate_gryffindor",slytherin:"roommate_slytherin",ravenclaw:"roommate_ravenclaw",hufflepuff:"roommate_hufflepuff"};
const house=()=>{const s=state();return HOUSE_NAME[(s&&s.house)||"gryffindor"]};

/* ---------- 第一章第 7 节 · 分院、晚宴与第一夜 ---------- */
const ARRIVAL={id:"y1c1_arrival",core:true,place:"entrance",
 title:"抵达霍格沃茨 · 礼堂门前",
 when:{yearMax:1,chapter:2,notFlag:"y1c1_arrival_done"},
 text:`列车在冷风呼啸的站台停稳后，你跟着身形像头棕熊似的猎场看守格鲁布拎着大煤油灯走下泥泞站台。几十只小木船无声划过漆黑平静的黑湖，绕过长满常春藤的悬崖，高大橡木门在眼前轰然敞开——暖烘烘的烛光与四张一眼望不到头的长桌瞬间铺满了视线。`,
 opts:[
  {label:"握紧箱子，跟着新生的人流穿过门厅走进礼堂。",stat:null,dc:0,
   ok:"大理石门厅里挤满了拖着箱子和猫头鹰笼的新生。右侧拱门后传来几百人低语的声音，烛光从门缝里溢出来——开学宴真的就在眼前。",
   fx:{insight:1,flag:"y1c1_arrival_done"}},
  {label:"在台阶上停一秒，回头看一眼黑湖和山崖上的城堡灯光。",stat:null,dc:0,
   ok:"黑湖在夜色里安静得像一块墨。城堡高处的窗户一排排亮着，像有人把星星别在了石墙上。你深吸一口气，跟着人群走了进去。",
   fx:{courage:1,flag:"y1c1_arrival_done"}}
 ]};

const SORTING={id:"y1c1_sorting_hall",core:true,place:"hall",
 title:"礼堂分院 · 你的名字",
 when:{yearMax:1,chapter:2,flag:"y1c1_arrival_done",notFlag:"y1c1_sorting_done"},
 text:s=>{
  const h=HOUSE_NAME[(s&&s.house)||"gryffindor"];
  return `一年级新生全挤成一团，缩着脖子顺着礼堂中央的过道往前挪。头顶的假天花板映着外头深蓝色的夜空，高年级学生正从四张长桌那头伸长脖子打量着你们，维持秩序的三年级级长格温·马科托抱臂站在侧门台阶边，冷着脸盯紧几个交头接耳的新生。<br><br>前头几步远的地方，维奥莱特正低着头把领口的暗扣一颗颗抚平，脊背挺得像根直尺；紧挨在你左手边的托比却把校服袍角绞成了一团麻花，嘴唇直哆嗦。<br><br>托比（拿胳膊肘极轻地碰了碰你，嗓音压得跟蚊子哼似的）：……哎，你仔细往高台屏风后头瞅瞅，我怎么没看见巨怪在哪儿关着？不会真藏在桌子底下吧……<br><br>伊芙琳（站在你后半步，一边踮脚往格兰芬多长桌张望，一边没好气地低声插嘴）：少犯傻了，这大庭广众的哪来的巨怪！真要跳出来，我先拿《标准咒语》糊它鼻梁上！<br><br>副校长斯图尔特教授拎着一只旧四脚凳和一顶满是补丁的破尖帽站到高台前，敲了敲铜盘让喧闹声静下来：叫到名字的新生，站到前面来戴上分院帽。<br><br>礼堂顿时安静得连烛火劈啪声都听得见。伊芙琳·雷德第一个被念到名字，她深吸一口气跑上去，帽子刚挨着她发梢没几秒便高声喊出“格兰芬多”；紧接着维奥莱特踩着稳当的小皮鞋走上台阶，帽檐刚一落下就报出了“斯莱特林”，她不动声色地摘下帽子，径直走向墨绿银边的长桌；轮到托比时，他在凳子上僵坐了足足两分钟，才听见分院帽喊出一声“格兰芬多”，差点连人带袍子一脚踩空滚下台阶。<br><br>“——〔你的名字〕！”<br><br>斯图尔特教授念出你的名字。周围几百双眼睛一齐转了过来。`;
 },
 opts:[
  {label:"深吸一口气稳稳走上高台，在木凳上坐直。",stat:null,dc:0,
   ok:s=>"破旧的帽子往头上一扣，遮住了刺眼的烛火。帽檐里有个细细的声音贴着耳朵嘀咕了两句你的底色与性子，随后放开嗓子对着全礼堂高声喊出：「"+HOUSE_NAME[(s&&s.house)||"gryffindor"]+"！」",
   fx:{courage:1,flag:"y1c1_sorting_done"}},
  {label:"略微紧张地攥紧了袍子下摆，走上去坐下。",stat:null,dc:0,
   ok:s=>"老旧的毡布盖过眼皮，耳朵里听见分院帽轻声笑了一下：“别这么紧绷着……唔，倒是个脑子转得快、也不肯吃亏的脾气——那就去"+HOUSE_NAME[(s&&s.house)||"gryffindor"]+"吧！”",
   fx:{charm:1,flag:"y1c1_sorting_done"}}
 ]};

const FEAST={id:"y1c1_feast",core:true,place:"hall",
 title:"开学宴 · 你所属的长桌",
 when:{yearMax:1,chapter:3,notFlag:"y1c1_feast_done"},
 text:s=>{
  const h=HOUSE_NAME[(s&&s.house)||"gryffindor"];
  return `掌声从${h}的长桌爆发开来。你刚在长桌空位落座，金盘子里便叮当一下冒出了堆成小山的烤牛肉、炸薯条、约克郡布丁和热腾腾的洋葱汤。教工席上，圆胖矮小的魔咒学教授正高兴地冲你们这头举了举高脚杯，而最角落那位脸色青白的黑袍男教授只是皱着眉抿了口清水。`;
 },
 opts:[
  {label:"跟邻座的新生碰了碰杯，听他们讲各自的分院经过。",stat:null,dc:0,
   ok:"长桌上的说话声和盘子碰撞声混成一片。有人压低嗓子问你刚才帽子在你耳朵边说了什么，你笑着把那句含糊的低语含混过去。烛火在银盘上跳跃，你第一次觉得这座城堡没那么陌生了。",
   fx:{charm:1,relation:{id:"toby",delta:3},flag:"y1c1_feast_done"}},
  {label:"埋头把热腾腾的洋葱汤喝完，顺便看清级长站在哪一侧。",stat:null,dc:0,
   ok:"你把碗底的汤喝得干干净净，抬眼时看见一位胸前别着学院徽章的级长正站在侧门边等新生。宴席快散了，回塔楼的队伍就要集合。",
   fx:{insight:1,flag:"y1c1_feast_done"}}
 ]};

const WALK_BACK={id:"y1c1_walk_back",core:true,place:"common",
 title:"回塔楼的路",
 when:{yearMax:1,chapter:4,notFlag:"y1c1_walk_done"},
 text:`一顿吃到撑的晚宴散场时已经快十点了。大家打着哈欠排在级长身后，踩着昏暗晃荡的主楼梯一路摸回各自的学院休息室——`,
 opts:[
  {label:"跟紧级长，记住从公共休息室回到寝室的路。",stat:null,dc:0,
   ok:"楼梯在脚下轻轻转了个方向，画像们从框里探头催促你们快些。级长一边走一边提醒：夜里回去认准画像洞口，别被转迷糊的楼梯送错楼层。",
   fx:{insight:1,flag:"y1c1_walk_done"}},
  {label:"趁这段路问清明天第一堂课该往哪里走。",stat:null,dc:0,
   ok:"级长压低声音把路线说了一遍：先从公共休息室出去，顺着主楼梯上三楼东翼。话音刚落，楼梯就悄无声息地换了方向，像是故意要考你一次。",
   fx:{charm:1,flag:"y1c1_walk_done"}}
 ]};

const DORM_LINES={
 gryffindor:{name:"莉亚",text:"穿过胖夫人唱着跑调高音的肖像洞口，暖烘烘的红金壁炉正劈啪作响。推开塔楼寝室木门，一个短发卷翘的女生正一屁股坐在四柱床上试弹簧，看见你进来立刻乐呵呵朝旁边床铺扬了扬下巴：“嗨！我是莉亚，你睡靠窗那张床，被子刚才我摸过了，厚实着呢！”"},
 slytherin:{name:"塞拉",text:"沿着阴凉潮湿的地下石梯走进墙体滑开的门厅，高窗外头映着黑湖水底淡淡的墨绿波光。推开寝室门时，黑发梳得一丝不苟的女生已经把几只墨水瓶按高矮排在了床头柜上，回头冷淡扫了你一眼：“塞拉。靠里那张空床是你的——行李箱别堵在过道中央，半夜绊着人麻烦。”"},
 ravenclaw:{name:"奥莉薇娅",text:"爬完喘死人的旋转石梯、在门口顺着青铜鹰环答完一道关于“风去哪儿了”的绕口谜题才进门。空旷清凉的寝室里，一位正盘腿坐在窗边整理书摞的女生咬着发夹冲你点点头：“我是奥莉薇娅。晚上塔楼风大，窗栓别忘了扣严实。”"},
 hufflepuff:{name:"艾米",text:"顺着厨房旁边的台阶照节拍敲开那只堆在墙角的木桶，暖乎乎的面包与晒干草木味扑面而来。圆乎乎的房间里，一名笑眯眯的女生已经帮着把你的行李箱推到了床尾，还顺手从盒子里抓了块饼干搁在桌上：“你好呀！我叫艾米，走了一天路累坏了吧？先垫口肚子再收拾！”"}
};
const DORM_CARDS=Object.keys(DORM_LINES).map(h=>{
 const d=DORM_LINES[h];
 return {id:"y1c1_dorm_"+h,core:true,place:"dorm",
  title:"寝室第一夜 · "+d.name,
  when:{yearMax:1,chapter:4,flag:"y1c1_walk_done",house:h,notFlag:"y1c1_dorm_done"},
  text:`${d.text}<br><br>你把带进来的行李箱拖到床边解开皮扣，拿睡衣时手指摸到了那只冰凉坚硬的魔杖木盒，还有伊芙琳塞的那张还留着半点薄荷味的糖纸。`,
  opts:[
   {label:"把魔杖压在枕头底下，顺嘴跟室友聊两句明天的第一堂课。",stat:null,dc:0,
    ok:"室友一边拉上床幔一边打了个长长的哈欠：“明早课表放楼下布告栏了，睡醒我去瞄一眼再来叫你！别睡过头啦。”你闭上眼，听着城堡外头刮过石墙的苏格兰夜风，很快沉沉睡了过去。",
    fx:{relation:{id:ROOMMATE[h],delta:5},flag:"y1c1_dorm_done"}},
   {label:"掀开窗帘往黑漆漆的城堡草坪外头瞄了一眼，才吹灭床头蜡烛躺下。",stat:null,dc:0,
    ok:"远处禁林黑黢黢的轮廓沉在夜色里，湖面偶尔闪过一点幽绿的微光。室友在隔壁床铺翻了个身含糊嘟囔了句“早点睡”，你也钻进散发着阳光和皂角味的厚被子里闭上了眼睛。",
    fx:{insight:1,energy:5,flag:"y1c1_dorm_done"}}
  ]};
});

/* ---------- 第二章 · 第 1 天放学后：决斗教室的艾琳 ---------- */
const DUEL_ERIN={id:"y1c2_duel_erin",core:true,place:"duelroom",
 title:"决斗教室 · 艾琳·韦斯特",
 when:{yearMax:1,dayMin:2,dayMax:2,notFlag:"y1c2_duel_done"},
 text:`放学铃敲过没多久，大部分新生都一窝蜂涌去庭院和礼堂了。你拎着书包逆着人流独自爬上四楼，拐进沃德教授提过的那间空教室。<br><br>屋里长桌全被推到墙边，中间光洁的石地板上用白粉笔规规矩矩画了好几道决斗站位线。沃德教授叼着根没点燃的草茎抱臂靠在讲台旁，见三三两两上来练手的新生站齐了，便挥手让大家两两配对站上粉笔线两端，练习最基础的握杖站姿与平劈手势。<br><br>分到你粉笔线对面的，果然是下午坐在黑魔法防御课前排的黑发高马尾格兰芬多女生。她左手腕套着两根普通黑色麻瓜橡皮筋，洗得发白的校服长袍熨烫得一丝不苟，右手虎口侧面磨出了一小块薄茧。<br><br>艾琳（眼神扫过你的站姿）：还算准时。别盯着鞋尖看，站到粉笔线那边去，先沉住肩膀再念口令——我叫艾琳·韦斯特。<br><br>周围不少新生没练五分钟就开始互相乱放红绿小火花，艾琳却连你手臂压歪半寸都要盯住重来。歇气时，她翻开放在凳角的羊皮纸笔记——整张纸正反两面写满密密麻麻的小字，连页边一毫米的空白都不留。`,
 opts:[
  {label:"“你的笔记正反面都写这么满，复习看着不费眼吗？”",stat:null,dc:0,
   ok:"艾琳头也没抬地把羽毛笔尖沾了点墨水：“一卷正经羊皮纸五个银西可，正反面写满能省半学期。我妈在南伦敦打两份工给我凑齐箱子、长袍和魔杖钱，每枚西可都得算着用。别人来学校骑扫帚吃糖无所谓，我得盯着拿高分进魔法部傲罗司。”散场时她淡淡补了一句：“真撞上穿铁甲会动弹的玩意儿，别拿红火花往胸甲上硬撞，先用除你武器打飞它手里的兵器。”",
   fx:{relation:{id:"erin",delta:7},knowledge:2,clue:"disarm_armor",flag:"y1c2_duel_done"}},
  {label:"“你这手势比大家稳太多了，上霍格沃茨前练过不少吧？”",stat:null,dc:0,
   ok:"艾琳手指顿了一下，把袖口拉严实了些：“我麻瓜出身，来这儿前连真魔杖都没碰过。只不过别人吃点心聊天的时候，我拿截直木棍对着墙角练习挥了几百遍。”她收好笔记，又提醒你：“真撞上会动的铁甲，先用除你武器缴械再瞄缝隙。”",
   fx:{relation:{id:"erin",delta:7},courage:1,clue:"disarm_armor",flag:"y1c2_duel_done"}}
 ]};

/* ---------- 第二章 · 第 1 天深夜：回宿舍的睡前小对话（四院分支） ---------- */
const BEDTIME_NAME={gryffindor:"莉亚",hufflepuff:"艾米",slytherin:"塞拉",ravenclaw:"奥莉薇娅"};
const BEDTIME_LINE={
 gryffindor:"哟，听说下午黑魔法防御课真让人打铁假人啦？明天早课要去地下室上克罗夫特教授的魔药课，听说那老先生眼神跟刀子似的，穿厚实点别冻着！",
 hufflepuff:"哟，听说下午黑魔法防御课真让人打铁假人啦？明天早课要去地下室上克罗夫特教授的魔药课，听说那老先生眼神跟刀子似的，穿厚实点别冻着！",
 slytherin:"练了一下午胳膊还没废？明天上午有克罗夫特教授的魔药课，紧接着还要赶去温室上草药课——今晚趁早把长袍挂整齐睡吧。",
 ravenclaw:"练了一下午胳膊还没废？明天上午有克罗夫特教授的魔药课，紧接着还要赶去温室上草药课——今晚趁早把长袍挂整齐睡吧。"
};
const BEDTIME={id:"y1c2_bedtime",core:true,place:"dorm",
 title:"深夜 · 回宿舍",
 when:{yearMax:1,dayMin:2,dayMax:2,flag:"t03_defense_prelude_done",notFlag:"y1c2_bedtime_done"},
 text:s=>{const h=(s&&s.house)||"gryffindor";
  return `晃晃悠悠爬回宿舍时，你的右胳膊酸得快抬不起来了。室友已经换好了睡衣正坐在床上擦头发（或整理书本），见你揉着胳膊进来，顺口搭了一句：<br><br>${BEDTIME_NAME[h]}：“${BEDTIME_LINE[h]}”`},
 opts:[
  {label:"吹熄床头灯，钻进被窝。",stat:null,dc:0,
   ok:"你吹熄床头灯钻进被窝，开学第一天就这么实在却又匆忙地过去了。",
   fx:{flag:"y1c2_bedtime_done",energy:5}},
  {label:"躺下前把明天要用的课本码齐。",stat:null,dc:0,
   ok:"你把课本码齐放在床尾，吹熄床头灯钻进被窝——开学第一天就这么实在却又匆忙地过去了。",
   fx:{flag:"y1c2_bedtime_done",knowledge:1,energy:5}}
 ]};

/* ---------- 第二章 · 第 2 天：魔药、草药与飞行 ---------- */
const PHOEBE={id:"y1c2_phoebe",core:true,place:"greenhouse",
 title:"魔药课 · 菲比·克洛弗",
 when:{yearMax:1,dayMin:3,dayMax:3,notFlag:"y1c2_phoebe_done"},
 text:`第二天一早，课表把一年级生全赶进了城堡最阴冷潮湿的地下室。石壁上挂满泡在浑浊液体里的蟾蜍和干草标本，脸色青白、高领黑袍扣到喉结的克罗夫特教授抱着臂在讲台前冷冷巡视，教室里静得连火苗舔锅底的噗噗声都听得一清二楚。你刚把干荨麻切齐，旁边空位“吱呀”挤进来一个拉文克劳女孩——乱蓬蓬的褐色短发在脑后炸开几撮，鼻尖蹭着绿荧光苔藓粉，两个袍兜叮铃咣啷塞满了小零件。<br><br>“黄铜小起子呢……哎呀！”她胳膊肘一滑，半碟干豪猪刺直直跌进滚烫的坩埚里！紫色浓烟“噗”地冲向天花板，前排克罗夫特教授的黑袍猛地甩了过来。<br><br>菲比：底座要糊了！快把冷水递给我——<br><br>你抢过桌角备用的凉水泼进锅沿并挑开糊底渣子，浓烟缩回锅里，总算挨过克罗夫特走过来阴冷瞪了三秒的那一记眼神。下课铃响时，你在桌脚捡到她落下的几个小发条，一路追到紧接着要上草药课的温室后门石阶才拦住她。<br><br>菲比（接过发条呼出一口气，拿衣袖蹭了把脸）：救大命！要是真炸锅，克罗夫特能扣光拉文克劳半学期的分！谢啦，我叫菲比·克洛弗。真闷死人了，寝室里那几个只知道拉上帘子背书的家伙根本聊不到一块儿——其实前天傍晚我去二楼东翼拐角那头采夜光苔藓，在封死走廊的门缝外头闻见好怪一股松节油混生锈铁块的冲味儿呢，里头该不会锁了什么坏掉的旧炼金机器吧？`,
 opts:[
  {label:"“松节油、生锈铁味……听着跟古画有关的材料。”",stat:null,dc:0,
   ok:"菲比眼睛一下子亮起来：“是吧！一般人哪想得到那股老画布和秘银颜料混在一起的冲味儿！我拿鼻子贴门缝嗅了半天，里头根本不是墙皮受潮发霉，还有‘沙——沙——’像有人握湿画笔刮墙！”",
   fx:{relation:{id:"phoebe",delta:7},clue:"east_wing_odor",insight:2,flag:"y1c2_phoebe_done"}},
  {label:"“别理那些只知道拉帘子的家伙，你发现这线索挺有用的。”",stat:null,dc:0,
   ok:"菲比咧嘴弯着眼笑起来，拿带灰的手背蹭了一下鼻尖：“嘿，我就知道你不是那种怕沾一身灰的呆子！以后我研究出什么新鲜小玩意，第一个拿来给你当试用员！”",
   fx:{relation:{id:"phoebe",delta:8},charm:1,flag:"y1c2_phoebe_done"}}
 ]};

const NORA={id:"y1c2_nora",core:true,place:"greenhouse",
 title:"温室门前 · 诺拉·芬奇",
 when:{yearMax:1,dayMin:3,dayMax:3,flag:"y1c2_phoebe_done",notFlag:"y1c2_nora_done"},
 text:`跟着戴旧草帽、脾气和气的阿普尔比教授在温室里翻了一上午黑泥土，刚迈出暖烘烘的玻璃门，你抬手揉了揉右手腕，这才发觉刚才在魔药地窖忙活救场时，锅里飞出来的一点热泡沫把右手背烫红了一小块。<br><br>门口正收拾浇水壶的赫奇帕奇队伍里，一位淡金色长辫干净地垂在左肩前的女生停步朝你走了过来，身上飘着淡淡的甘菊和白鲜草清香。<br><br>诺拉：别用粗呢袖子去蹭，越蹭皮越破。你伸手，我给你抹点白鲜膏。<br><br>她动作稳当极了，从左边袍兜小卷纱布旁摸出白色药膏罐，指尖挑出一点清凉透明的药膏细细涂匀，火辣的刺痛感立刻消了一大半。`,
 opts:[
  {label:"“你兜里怎么连纱布和药膏都随身带着？”",stat:null,dc:0,
   ok:"诺拉垂下眼帘轻轻笑了笑，把白药罐稳稳拧好塞回左兜：“我爸妈在圣芒戈魔法伤病医院干了二十年草药和护工，家里到处堆着这些，出门前习惯往左兜塞一卷纱布和止痒膏才觉得踏实。我叫诺拉·芬奇。”",
   fx:{relation:{id:"nora",delta:7},energy:3,flag:"y1c2_nora_done"}},
  {label:"伸出烫红的右手背：“多谢了，刚那口锅差点炸翻。”",stat:null,dc:0,
   ok:"诺拉：“涂完先别碰太烫的水，明早就能退红。魔药教室火气冲，下回搅拌注意隔远半步。”她转身回温室帮阿普尔比教授收浇水壶前，又回头提醒：“这两天风硬，黑湖边尤其冷，记得先披好长袍。”",
   fx:{relation:{id:"nora",delta:7},energy:3,charm:1,flag:"y1c2_nora_done"}}
 ]};

const HANNAH={id:"y1c2_hannah",core:true,place:"courtyard",
 title:"赔罪的甜糖 · 汉娜·米勒",
 when:{yearMax:1,dayMin:3,dayMax:3,notFlag:"y1c2_hannah_done"},
 text:`下午难得放晴，顶着钢刷似的灰短发、披着旧皮夹克的凯斯特教官把两排旧学校扫帚摆在草地上，教一年级新生最基础的召唤和悬停。喊出“起来”的瞬间，旁边伊芙琳面前的那把旧彗星扫帚几乎立刻稳稳跳进她手里，她刚喜滋滋跨上去蹬地离地两尺，教官手里的黄铜哨子就刺耳地吹响，硬生生把这批跃跃欲试的新生按回地面练平衡。<br><br>下课后伊芙琳不甘心地直拿鞋尖踢草皮，你和托比则一路往餐厅溜达。路过通往庭院那段暖洋洋的走廊时，拐角正蹲着个琥珀色大卷发女生跟流浪橘猫分小鱼干。一抬头撞见你们，她猛地站起来，手里沾面粉的碎花手帕差点飘到地上，两只手慌张把衣摆绞成了麻花。<br><br>汉娜：对不起对不起！火车上那批薄荷夹心糖我回去自己咬了一颗，差点没被自己熬的糖芯咸晕过去——我把粗海盐罐当成糖霜罐放进锅里了！我叫汉娜·米勒——这次我求着赫奇帕奇的高年级学姐带我去厨房找小精灵讨教了三次，拿大羽毛笔在盐罐上贴了三层大字标签才进锅熬芯的！还现烤了一小盘糖霜松饼！求你们给个机会再尝一颗行吗？<br><br>旁边的托比闻言脸都绿了一半，下意识抓紧你的袖子往后缩了半步。`,
 opts:[
  {label:"坦坦荡荡从她纸袋里拿出一颗糖放进嘴里咬开：“先试试这颗。”",stat:null,dc:0,
   ok:"脆壳咔嚓裂开的一瞬，里头溢出来的是清清凉凉的甜薄荷浆，再没那股咸死人的怪味！你笑着点头：“嗯，这回绝对没拿错罐子，松饼也香。”汉娜眼眶微红、一下子笑成两道弯月，把剩下大半纸袋全塞进你俩怀里。",
   fx:{relation:{id:"hannah",delta:8},energy:5,flag:"y1c2_hannah_done"}},
  {label:"拍拍旁边托比的背：“火车上就数他夸得最起劲，今天让他先当评委。”",stat:null,dc:0,
   ok:"托比哭丧着脸闭眼咬破糖壳，紧接着眼睛瞪圆：“唔——真甜！一点不咸了！比火车上那颗强一百倍！”他赶紧又抓过一块烤松饼塞进嘴里狂点头。汉娜紧绷的肩膀松下来，羞涩又开心地抹了抹发红的鼻尖。",
   fx:{relation:{id:"hannah",delta:8},relation2:{id:"toby",delta:3},charm:2,flag:"y1c2_hannah_done"}}
 ]};

/* ---------- 第二章 · 第 3 天：图书馆、训练赛与窗台 ---------- */
const SELENA={id:"y1c2_selena",core:true,place:"library",
 title:"阴雨天的图书馆 · 赛琳娜·弗利",
 when:{yearMax:1,dayMin:4,dayMax:4,notFlag:"y1c2_selena_done"},
 text:`外头飘起了苏格兰九月细密的冷雨。你抱着课本想趁午休补全魔药课笔记，刚拉开一把长桌木椅想坐下，“刺啦”一声轻微摩擦音还没落地，斜对角就飘来一声明显克制着火气的“啧”。<br><br>银灰长直发的赛琳娜·弗利戴着细框眼镜，桌上正摊开着一张边角微翘的羊皮纸星图。她手指染着一点洗不掉的快干蓝墨水，正拿着羽毛笔尾端在自己下巴上烦躁地轻叩了两下。窗户缝渗进的潮气让她的银灰发梢微微打起了卷。<br><br>赛琳娜：椅子不能提起来放吗？整张松木桌子都在跟着震……烦死人的潮气，连带屋里走路的人都像塞了铅块。`,
 opts:[
  {label:"一言不发，轻手轻脚把椅子提起来退远两张桌子坐下。",stat:null,dc:0,
   ok:"赛琳娜从细框眼镜上方快速瞄了你一眼，似乎颇意外有人不顶嘴还这么识趣，紧绷的眉梢松开半毫，哼了一声转回视线，直到翻完手里那页才冷冷指了指左边书架：“那边第三格的《标准魔药入门解析》比你怀里那本少印了两个错字，顺手换着看吧。”",
   fx:{relation:{id:"selena",delta:7},knowledge:2,flag:"y1c2_selena_done"}},
  {label:"压低声音顺了一句：“外面下雨空气太潮，星图边确实容易受潮翘起来。”",stat:null,dc:0,
   ok:"赛琳娜羽毛笔顿了一拍，挑眉朝这边看了一眼：“……总算有个长眼睛不瞎搭话的。看在没吵到我的份上，左边第三格那本少印两个错字，拿去看吧，别拿湿手指折页角。”",
   fx:{relation:{id:"selena",delta:7},insight:2,flag:"y1c2_selena_done"}}
 ]};

const EVELYN_BROOM={id:"y1c2_evelyn_broom",core:true,place:"quidditch",
 title:"偷带扫帚被抓包 · 伊芙琳与奥利弗·雷德",
 when:{yearMax:1,dayMin:4,dayMax:4,notFlag:"y1c2_broom_done"},
 text:`秋风吹过看台。格兰芬多秋季热身训练赛散场后，器材棚外蹲着个红棕短发身影——正是古灵阁门口一面之交的伊芙琳·雷德。她这会儿正贼头贼脑地往四周瞅了两眼，飞快揭开地上铺着的旧毛毯——里面居然躺着一整把拆开带进学校、又刚装回原样的旧横扫六星！<br><br>伊芙琳一抬头撞见你，吓得拿手肘压住毯子，认出是你才长吁一口气压低声音：“嘘——小点声！快帮我按住右边铁卡扣，尾翼它老往外弹！”<br><br>两人合力“嘎吱”拧死螺母，她刚掏出那罐弗利特伍德擦光剂准备打磨，器材棚厚木门猛地推开——四年级男生奥利弗·雷德夹着战术手册走了出来，一眼定死在妹妹怀里那把旧扫帚上！<br><br>奥利弗（脸色一下子沉下来）：伊芙琳·雷德。入学通知单白纸黑字写着：一年级新生严禁自带飞天扫帚。龙骨有暗裂，尾枝也松。既然是我家带出来的，这把横扫六星先锁进院队器材柜，等二年级选拔前再还你。少拿家里姓雷德当借口觉得能通融——明日起老老实实只骑凯斯特教官发的学校公用彗星，听明白没有？<br><br>锁链“哗啦”落了锁，奥利弗大步离开。好半天，伊芙琳才抓起地上那只孤零零的擦光剂铁盒重重塞回空护理箱，蹲下来拿根枯枝一言不发地抠着鞋底干泥巴。`,
 opts:[
  {label:"坐到她旁边的草地上，递过一颗汉娜给的薄荷夹心糖：“明年二年级选拔也不算太远。”",stat:null,dc:0,
   ok:"伊芙琳盯着糖看了一会儿，闷声剥开塞进嘴里：“……家里壁炉架正中间摆的全是他的银杯和《预言家日报》剪报。每回亲戚来拍我脑袋就说‘小伊芙琳将来也跟着凑个数进院队’……我还以为到了霍格沃茨，起码没人总替我盯着他看呢。”她吸了一口气抱起空护理箱站起身：“算了，锁就锁吧！以后我总会找着机会证明，我不只会捡他的旧木头。”",
   fx:{relation:{id:"evelyn",delta:8},courage:1,flag:"y1c2_broom_done"}},
  {label:"默默替她把散在地上的擦油绒布叠齐，收进护理箱里。",stat:null,dc:0,
   ok:"伊芙琳盯着空荡荡的毛毯看了一会儿，紧绷的肩膀塌下来一点：“他永远都是那一套……好像全天下姓雷德的只有他一个人会抓扫帚似的。”她伸手扣严空掉的护理箱，仰起头狠狠眨了两下眼睛：“走吧，再不回城堡晚饭的炸薯条要凉了！以后我早晚拿真本事赢过他一次！”",
   fx:{relation:{id:"evelyn",delta:8},charm:2,flag:"y1c2_broom_done"}}
 ]};

const OPHELIA={id:"y1c2_ophelia",core:true,place:"courtyard",
 title:"窗台上的怪姑娘 · 奥菲莉娅·林奇",
 when:{yearMax:1,dayMin:4,dayMax:9,periodMin:3,notFlag:"met_ophelia"},
 text:`天色昏沉，冷风顺着半开的高石窗灌进来。石窗台上光着脚坐着一个披宽大拉文克劳长袍的姑娘——一双旧黑皮鞋拿两根手指随便勾着晃悠，两只长袜一只天蓝、一只鹅黄，手里正捏着半片干银杏叶。<br><br>她的视线轻轻落过来，偏偏像落在你左肩后半寸的空气里。见你停步，女生干净地弯起嘴角笑了一下，如同没有雾的清晨湖面，拿干银杏叶指向东翼漆黑的尽头：<br><br>奥菲莉娅：嘘……不要往那边砖缝积水里踩哦。下面黑漆漆的框子一直在渗亮银色的水，冰凉凉的，还会顺着石头往高处爬呢。……画里头的人，好像一直在哭呀。`,
 opts:[
  {label:"“你知道东翼封起来的走廊里面挂着一幅画？画里是谁在哭？”",stat:null,dc:0,
   ok:"奥菲莉娅歪着头轻轻晃了晃手里的银杏叶，眼神依然像看着远方的尘埃：“不知道他的名字呀。只是画框周围好冷，银色的眼泪一直在往外淌……小心别踩湿了鞋袜哦。”说完她拎着鞋子轻悄跳下窗台，光着脚丫踩在冷青石板上半点声响也没有。",
   fx:{flag:"met_ophelia",clue:"weeping_portrait",relation:{id:"ophelia",delta:7},insight:2}},
  {label:"“晚上窗边这么冷，光着脚坐在石台上不冻吗？”",stat:null,dc:0,
   ok:"奥菲莉娅低头看了眼自己一蓝一黄的脚踝，干净地笑了一声：“穿了长袜不冷的。倒是那边滴出来的水才冷呢，又亮又凉……别往那头踩哦。”说完她轻巧落地，赤脚无声地沿着长廊走远了。",
   fx:{flag:"met_ophelia",relation:{id:"ophelia",delta:7},charm:1}}
 ]};

/* ---------- 第二章 · 第 4 天：银粉汇合与地窖转角的警告 ---------- */
const SILVER_POWDER={id:"y1c2_silver_powder",core:true,place:"entrance",
 title:"抹不掉的银粉",
 when:{yearMax:1,dayMin:5,dayMax:5,notFlag:"y1c2_silver_done"},
 text:`刚上完克罗夫特教授的魔药课从阴冷地窖走出来，嘴里还塞着半块鸡肉馅饼的托比一路小跑窜过来，胳膊肘直捅你袖子，后头跟着挽起袖口正往球场方向望的伊芙琳。<br><br>托比（咽下嘴里最后一口面包，压低嗓子）：喂，卢卡刚从二楼溜达下来跟我说的你信不信？他说早上路过东翼那几块封死走廊的黑木板外头，撞见三年级的格温级长黑着脸蹲在地上，拿块破抹布死命蹭门缝底下呢！<br><br>伊芙琳（抱起胳膊嗤了一声）：蹭得掉才怪！我刚才去魔咒教室路过也瞄了一眼——哪是什么漏雨湿印子啊。石砖缝里沾着一层亮银色干粉，踩上去滑溜溜的。风从木板缝吹过去的时候，里面还“沙、沙”直响，像有人在里头拿湿刷子蹭墙呢。艾薇上午还在那儿瞎猜里头锁着一幅半夜掉眼泪的疯画……<br><br>托比：对对对！她还问我晚上敢不敢过去听听响动——你们俩胆子大不大？就不想知道那几块板子后面到底封着什么鬼东西？`,
 opts:[
  {label:"“连格温级长蹲着擦都擦不干净的银粉？那肯定不是普通恶作剧。”",stat:null,dc:0,
   ok:"伊芙琳点点头：“就是！菲比前两天也在温室后门跟我提过，说她在门外闻见老油画和松节油味呢。先别张扬免得被级长盯死，这两天多留点神！”托比搓着胳膊连声应下。",
   fx:{insight:2,relation:{id:"evelyn",delta:4},flag:"y1c2_silver_done"}},
  {label:"“二楼东翼那块确实阴冷得很，刚才谁说的‘画里头掉银色眼泪’……你们真打算去瞄一眼？”",stat:null,dc:0,
   ok:"托比立刻缩了缩脖子，瞪圆眼朝四周张望：“你、你也听说了？！听说那门缝渗出来的东西还会反着往台阶上爬呢！”伊芙琳眼睛一下子亮起来，压低嗓门一拍巴掌：“我就说绝不是普通木头受潮！这事谁也别到处乱喊，回头找个没人的夜晚咱俩碰头去撬开条缝瞧瞧！”",
   fx:{insight:2,courage:1,flag:"y1c2_silver_done"}},
  {label:"“卢卡和艾薇天天满城堡瞎打听故事，别是编来唬你的吧？”",stat:null,dc:0,
   ok:"托比急得直摆手：“这回他真没瞎编，我亲眼瞧见格温黑着脸拎抹布走下楼梯的！”伊芙琳哼笑一声拍拍你俩肩膀：“信不信的，那几块板子后头早晚得想办法瞄一眼！”",
   fx:{charm:1,flag:"y1c2_silver_done"}}
 ]};

const VIOLET_WARNING={id:"y1c2_violet_warning",core:true,place:"staircase",
 title:"通往地窖的转角",
 when:{yearMax:1,dayMin:5,dayMax:5,periodMin:3,flag:"y1c2_silver_done",notFlag:"y1c2_violet_warn_done"},
 text:`傍晚吃完晚饭穿过门厅往休息室走时，通往地下室阶梯转角的柱影里静静站着个人——维奥莱特·卡文迪许正抱着两本课本站在高一格的台阶上，一动不动盯着墙角缝隙。<br><br>看见你经过，她直接冷声叫住，说话直截了当，半句绕弯子都没有：<br><br>维奥莱特：站住。中午躲在柱子后面跟格兰芬多那两个嗓门震天响的家伙咬耳朵的，就是你吧？东翼那几块封死走廊的烂木板，不管你们闲得发慌想听什么鬼故事，趁早管住那两个笨蛋的手脚，别半夜发疯去撬。这两天斯莱特林地窖往上的石缝一直在往外渗冷潮气——真把上面弄塌了把脏水漏进地窖，我第一个去找格温级长。`,
 opts:[
  {label:"“地窖上面都在渗冷潮气？……渗出来的该不会也是发亮的银色水渍吧？”",stat:null,dc:0,
   ok:s=>((s&&s.house)==="slytherin"
    ?"维奥莱特抱紧课本的手指停了一下，眼里透出几分警觉，立刻又把脸绷冷：“是不是银水跟外人没关系。地窖里头的事，高年级不愿查我自己也会盯着。……明天要是还在往下渗那种冰水，我自有办法抓出源头。”说完不再多停一秒，提着裙摆转下地下石阶去了。"
    :"维奥莱特抱紧课本的手指停了一下，眼里透出几分警觉，立刻又把脸绷冷：“是不是银水跟外院没关系。地窖里头的事，高年级不愿查我自己也会盯着。……明天要是还在往下渗那种冰水，我自有办法抓出源头。”说完不再多停一秒，提着裙摆转下地下石阶去了。"),
   fx:{insight:2,relation:{id:"violet",delta:5},flag:"y1c2_violet_warn_done"}},
  {label:"“你站在冷风口特意等我经过说这句，其实你也在意那块木板后面是什么吧？”",stat:null,dc:0,
   ok:"维奥莱特耳尖紧了一下，冷冰冰别开视线：“谁特意等你了？不过顺路经过，懒得看蠢货闯祸连累我们休息室头顶。”她冷哼一声迅速走下楼梯——可她专门站在这里等这一遭，已经清清楚楚露出了她和你们一样盯上了东翼门缝。",
   fx:{courage:1,relation:{id:"violet",delta:6},flag:"y1c2_violet_warn_done"}}
 ]};

const CARDS=[ARRIVAL,SORTING,FEAST,WALK_BACK].concat(DORM_CARDS,[DUEL_ERIN,BEDTIME,PHOEBE,NORA,HANNAH,SELENA,EVELYN_BROOM,OPHELIA,SILVER_POWDER,VIOLET_WARNING]);

/* 旧稿里与新稿冲突的卡片退休；同一件事只留一套文本。 */
const RETIRED=["prologue_silver_ink_seep","day1_duel_erin","day1_hannah_candy","day2_phoebe_potions","day2_nora_balm","day2_selena_library","day2_evelyn_broom","day2_ophelia_window","day3_teamup_staircase","t04_hall_gossip","t05_violet_stairs"];
if(window.HWStorylets&&typeof window.HWStorylets.removeEvents==="function")window.HWStorylets.removeEvents(RETIRED);
const added=window.HWStorylets&&typeof window.HWStorylets.addEvents==="function"
 ?window.HWStorylets.addEvents(CARDS):0;

/* ---------- 自动触发：进场景即播，不再要求玩家去找地上的 ✦ ---------- */
function visible(e,s){
 if(!e||!s||s.storylets&&s.storylets.seen&&s.storylets.seen[e.id])return false;
 const w=e.when||{};if(!Object.keys(w).length)return false;
 if(w.yearMax&&(Number(s.year)||1)>w.yearMax)return false;
 if(w.chapter!==undefined&&(Number(s.chapter)||0)!==w.chapter)return false;
 if(w.chapterMin!==undefined&&(Number(s.chapter)||0)<w.chapterMin)return false;
 if(w.chapterMax!==undefined&&(Number(s.chapter)||0)>w.chapterMax)return false;
 if(w.dayMin!==undefined&&(Number(s.day)||1)<w.dayMin)return false;
 if(w.dayMax!==undefined&&(Number(s.day)||1)>w.dayMax)return false;
 if(w.periodMin!==undefined&&(Number(s.period)||0)<w.periodMin)return false;
 if(w.periodMax!==undefined&&(Number(s.period)||0)>w.periodMax)return false;
 if(w.house&&s.house!==w.house)return false;
 if(w.flag&&!(s.flags&&s.flags[w.flag]))return false;
 if(w.notFlag&&((s.flags&&s.flags[w.notFlag])||(s.storylets&&s.storylets.seen&&s.storylets.seen[w.notFlag])))return false;
 return true;
}
const AUTO=CARDS.map(c=>c.id).concat(["prologue_toby_chocfrog"]);
const FOLLOW={"y1c2_phoebe":"y1c2_nora"};
function openCard(id){
 const e=CARDS.find(c=>c.id===id)||(window.HWStorylets&&window.HWStorylets.getEvent(id)),s=state();
 if(!e||!s||!window.HWStorylets||typeof window.HWStorylets.openById!=="function")return false;
 if(!visible(e,s))return false;
 window.HWStorylets.openById(id);return true;
}
function modalShowing(){
 try{const b=document.getElementById("modalBg");return !!b&&b.classList.contains("on")}catch(e){return false}
}
/* 同一场景里多张卡同时就绪时（温室叠了菲比/诺拉/跳跳球茎/魔鬼网），
   一次进场景只弹当前最前的一张；关掉弹窗触发的 renderHUD 不得再连锁弹下一张。
   用「本次驻留已弹」集合约束：换场景才重置，玩家主动走动仍能看到下一张。 */
var firedHere={},lastPlace=null;
function tryAuto(place,allowWhenModal){
 const s=state();if(!s||(Number(s.year)||1)!==1)return false;
 if(!allowWhenModal&&modalShowing())return false;
 if(lastPlace!==place){firedHere={};lastPlace=place}
 const id=AUTO.find(cid=>{
  const e=CARDS.find(c=>c.id===cid)||window.HWStorylets.getEvent(cid);
  return e&&e.place===place&&visible(e,s)&&!firedHere[cid];
 });
 if(!id)return false;
 firedHere[id]=true;
 return openCard(id);
}
if(window.HWScene&&typeof window.HWScene.on==="function")HWScene.on("entered",function(ctx){
 if(!ctx||ctx.silent)return;
 setTimeout(()=>tryAuto(ctx.id,false),260);
});
/* 章节推进不换场景：renderHUD 是 finishSorting / sleep 后必然走到的同步点。 */
if(window.HWHooks&&typeof window.HWHooks.chain==="function"&&typeof window.renderHUD==="function"){
 const oldRender=window.renderHUD;
 HWHooks.chain("renderHUD",function(){
  const r=oldRender.apply(this,arguments);
  const s=state();if(s&&s.scene)setTimeout(()=>tryAuto(s.scene,false),80);
  return r;
 },"year1RewriteAuto");
}
/* 睡前对话：日程「回宿舍睡觉」在推进天数之前先弹卡，选完再真正睡觉。
   日程按钮进宿舍是静默切换，场景订阅不会触发；若先 sleep() 把 day 从 2
   推到 3，夜聊卡的 dayMax:2 窗口就永远错过。这里接管这条时序。 */
window.HWBedtimeGate=function(){
 const s=state();
 if(!s||!visible(BEDTIME,s))return false;
 return !!openCard("y1c2_bedtime");
};
/* 选项结算后：分院卡 → 分院帽五问；菲比 → 诺拉；睡前对话 → 睡觉。 */
if(window.HWStorylets&&typeof window.HWStorylets.choose==="function"){
 const oldChoose=window.HWStorylets.choose;
 window.HWStorylets.choose=function(id){
  const r=oldChoose.apply(this,arguments),s=state();
  if(id==="y1c1_sorting_hall"&&s&&s.flags.y1c1_sorting_done){
   setTimeout(()=>{if(typeof window.startSorting==="function")window.startSorting()},180);
  }
  if(id==="y1c2_bedtime"){
   setTimeout(()=>{
    if(typeof window.closeModal==="function")window.closeModal();
    /* 顶层 function sleep() 在经典脚本里即 window.sleep；缺省时退回全局变量名。 */
    if(typeof window.sleep==="function")window.sleep();
    else if(typeof sleep==="function")sleep();
    if(typeof window.renderHUD==="function")window.renderHUD();
    if(typeof window.saveGame==="function")window.saveGame();
   },220);
   return r;
  }
  const next=FOLLOW[id];
  if(next&&s)setTimeout(()=>openCard(next),180);
  return r;
 };
}

window.HWYearOneRewrite={
 cards:()=>CARDS.slice(),ids:()=>CARDS.map(c=>c.id),added:()=>added,retired:()=>RETIRED.slice(),
 tryAuto:tryAuto,visible:(id)=>visible(window.HWStorylets&&window.HWStorylets.getEvent(id),state()),
 test:function(){
  const all=CARDS.map(c=>JSON.stringify({t:typeof c.text==="function"?c.text({house:"gryffindor",name:"测试"}):c.text,o:c.opts.map(o=>o.ok)})).join("");
  return CARDS.length===18&&added===18&&
   !/【|挂载位置|玩家选项|自由移动引导|奖励：/.test(all)&&
   CARDS.every(c=>c.id&&c.title&&c.place&&c.opts.length>=2&&c.opts.every(o=>o.label&&o.ok&&o.fx))&&
   AUTO.indexOf("prologue_toby_chocfrog")>=0&&typeof tryAuto==="function";
 }
};
})();
