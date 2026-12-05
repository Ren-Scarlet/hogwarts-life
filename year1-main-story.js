/* 霍格沃茨生活 · 第一学年正式年度主线
 * A线：哭泣的银墨画像与钟楼异变
 * B线：六枚信物长线的第一枚——狮心铜钥
 */
(function(){
"use strict";
if(window.__hwYearOneMainLoaded)return;
window.__hwYearOneMainLoaded=true;
const KEY="hwYearOneMain";
const state=()=>typeof S!=="undefined"?S:null;
function ensure(){
 const s=state();if(!s)return null;
 s.flags=s.flags||{};
 s[KEY]=s[KEY]||{stage:0,done:false,choices:{},houseAwarded:false};
 const q=s[KEY];q.stage=Math.max(0,Math.min(6,Number(q.stage)||0));q.choices=q.choices||{};
 return q;
}
function save(){if(window.saveGame)window.saveGame();if(window.renderHUD)window.renderHUD()}
function journal(tag,text){if(window.addJournal)window.addJournal(tag,text)}
function notify(text){if(window.toast)window.toast(text)}
function modal(title,html){if(window.showModal)window.showModal(title,html)}
function grantBattleBlock(amount){if(typeof battle!=="undefined"&&battle&&battle.me){battle.me.block=(Number(battle.me.block)||0)+amount;if(typeof renderBattle==="function")renderBattle();}}
function roll(stat,dc){const s=state(),raw=1+Math.floor(Math.random()*20),v=Number(s&&s.stats&&s.stats[stat]||0),total=raw+Math.floor(v/8);return{raw:raw,total:total,dc:dc,ok:total>=dc}}
function firstYear(){const s=state();return !!s&&(typeof yearNumber==="function"?yearNumber()===1:Number(s.year||1)===1)}
function firstYearDay(){const s=state();return typeof yearDay==="function"?yearDay():(s?((Number(s.day||1)-1)%16)+1:1)}
const STAGE_EARLIEST=[5,5,6,7,13,13];
function nightOnly(){const s=state();return !!s&&Number(s.period)===4}
function requireScene(id){
 const s=state();if(!s)return false;
 if(s.scene!==id){
  const current=(typeof SCENES!=="undefined"&&SCENES[s.scene]&&SCENES[s.scene].name)||s.scene;
  const target=(typeof SCENES!=="undefined"&&SCENES[id]&&SCENES[id].name)||id;
  modal("前往调查地点","<p class='lead'>当前地点："+current+"。下一步需要前往："+target+"。</p><button class='choice' onclick='HWYearOne.go()'>查看步行路线提示</button>");
  return false;
 }
 return true;
}
function currentArcText(){
 const A=window.HWYearOneArc36;
 if(!A||typeof A.cards!=="function"||typeof A.visible!=="function")return "按课表推进，剧情会在对应地点自动展开。";
 const cards=A.cards(),next=cards.find(c=>A.visible(c.id));
 if(!next)return cards.length&&cards.every(c=>{const s=state();return !!(s&&s.storylets&&s.storylets.seen&&s.storylets.seen[c.id])})?"学年剧情已走完。":"按课表推进，剧情会在对应地点自动展开。";
 const place=(typeof SCENES!=="undefined"&&SCENES[next.place]&&SCENES[next.place].name)||next.place;
 return next.title+" · 前往"+place+"会自动展开";
}
function reward(){
 const s=state(),q=ensure();if(!s||!q||q.done)return;
 q.done=true;q.stage=6;
 s.flags.year1SilverInkDone=true;
 s.flags.year1ClocktowerFixed=true;
 s.flags.sagaStages=(!s.flags.sagaStages||Array.isArray(s.flags.sagaStages))?{}:s.flags.sagaStages;
 s.flags.sagaStages.y1a=true;
 // A线只负责解开莱奥的执念；狮心铜钥属于独立的B线调查，不在这里提前发放。
 s.stats=s.stats||{};
 if(!q.bossDefeated)s.stats.points=Math.max(0,Number(s.stats.points)||0)+30;
 q.houseAwarded=true;
 journal("年度主线A线","哭泣的银墨画像与钟楼异变：钟楼机械齿轮偶被击败，齿轮重新顺向运转，画中建筑学徒终于放下执念。莱奥的执念已经解开，但六枚创始人信物的调查才刚刚开始。");
 notify("年度主线A线完成 · 星穹主线B线已开放");
 save();
}
function startInkSpiritBattle(){
 const s=state(),q=ensure();if(!s||!q||q.inkSpiritsDefeated)return;
 if(typeof startBattle!=='function'){modal('银墨画灵',"<p class='lead'>战斗系统暂时没有响应。请稍后重新调查画像。</p>");return;}
 s.flags.year1InkSpiritBattle=true;
 startBattle('ink_spirits');
 grantBattleBlock(Number(s.flags.y1InkBlock)||0);s.flags.y1InkBlock=0;
}
function inkSpiritBattleResult(won){
 const s=state(),q=ensure();if(!s||!q||!s.flags.year1InkSpiritBattle)return false;
 s.flags.year1InkSpiritBattle=false;
 if(won){
  q.inkSpiritsDefeated=true;q.stage=1;
  s.items=Array.isArray(s.items)?s.items:[];
  if(!s.items.includes('半截古代画笔（L.A.）'))s.items.push('半截古代画笔（L.A.）');
  s.clues=Array.isArray(s.clues)?s.clues:[];
  if(!s.clues.includes('ancient_brush'))s.clues.push('ancient_brush');
  s.flags.year1BrushFound=true;
  journal('东翼调查','托比扶着膝盖大喘气：「那两团玩意差点冻僵我的魔杖！」伊芙琳忽然指着画框背面：「快看，墙缝里卡着半截东西！」你伸手探进裂缝，摸出一支沾着干涸银墨的古老画笔，笔杆上刻着“L.A.”。维奥莱特借着光眯眼端详刻字：「古老的字体。明天去图书馆查校史档案的时候记得叫上我——别误会，我只是不想让这种东西继续留在走廊里。」');
  notify('击退银墨画灵 ×2 · 获得古代画笔残段（L.A.）');
  modal('画框背后',"<p class='lead'>银墨在半空散成细碎的冷光，画像终于不再流泪。托比靠着墙喘气，伊芙琳从画框后摸出一截刻着“L.A.”的古老画笔。</p><p>维奥莱特把画笔举到烛光下：“这不是谁随手丢在这儿的东西。明天去图书馆翻校史，看看莱奥·阿什福德是谁。”</p><p class='small'>下一步：在图书馆查到失踪学徒的记录，再去主楼梯看盔甲为什么在夜里列队。</p><button class='btn' onclick='closeModal()'>收起魔杖 →</button>");
 }else{
  journal('东翼调查','银墨画灵暂时将你逼退。画像仍在渗出冷光，你可以恢复体力后再次调查。');
  notify('银墨画灵尚未击退 · 可以再次挑战');
 }
 save();return true;
}
function startArmorBattle(){
 const s=state(),q=ensure();if(!s||!q||q.armorPatrolDefeated)return;
 if(typeof startBattle!=='function'){modal('活化白银盔甲',"<p class='lead'>战斗系统暂时没有响应。请稍后重新调查巡逻队。</p>");return;}
 s.flags.year1ArmorBattle=true;q.armorWave=0;startBattle('year1_patrol_knight_1');
}
function armorBattleResult(won){
 const s=state(),q=ensure();if(!s||!q||!s.flags.year1ArmorBattle)return false;
 s.flags.year1ArmorBattle=false;
 if(won){
  q.armorPatrolDefeated=true;q.stage=2;
  s.stats.points=Math.max(0,Number(s.stats.points)||0)+8;
  journal('午夜巡逻','四副活化白银盔甲被击退。你先用除你武器缴械，再趁它们失去阵形时击碎护甲上的银墨符文。');
  notify('活化白银盔甲 ×4 已击退 · 学院分 +8');
  modal('盔甲停下了',"<p class='lead'>最后一副盔甲的胸甲裂开，银墨从缝隙里漏干净，四具铁甲重新站回壁龛，像什么都没发生过。</p><p>伊芙琳指着它们行进的方向：“它们一直往钟楼那边走。画笔上的银墨和它们身上的一模一样。”</p><p class='small'>下一步：先去图书馆查四百年前的失踪记录，再循着倒转的钟声进钟楼。</p><button class='btn' onclick='closeModal()'>继续调查 →</button>");
 }else{journal('午夜巡逻','白银盔甲的护板挡住了普通攻击。下次记得先用除你武器缴械，再攻击失去防御的盔甲。');notify('盔甲仍在巡逻 · 记得使用除你武器');}
 save();return true;
}
function startClockworkBattle(){
 const s=state(),q=ensure();if(!s||!q||q.bossDefeated)return;
 if(typeof startBattle!=="function"){modal("钟楼机关战","<p class='lead'>战斗系统暂时没有响应。请离开钟楼再进入一次，齿轮偶仍会停留在这里。</p>");return;}
 s.flags.year1ClockworkBattle=true;
 startBattle("clockwork");
}
function bossBattleResult(won){
 const s=state(),q=ensure();if(!s||!q||!s.flags.year1ClockworkBattle)return false;
 s.flags.year1ClockworkBattle=false;
 if(won){
  q.bossDefeated=true;q.stage=5;
  s.stats.points=Math.max(0,Number(s.stats.points)||0)+10;
  if(window.changeScene)window.changeScene("corridor");
  journal("钟楼战斗","钟楼机械齿轮偶倒在齿轮平台上。你用昏昏倒地打断它的动作，再以连续咒语击中暴露的核心。机械偶停止运转，钟楼终于可以安全校准。");
  notify("钟楼机械齿轮偶已击败 · 年度主线推进");
  modal("齿轮偶停下了","<p class='lead'>机械偶的核心暗下去，齿轮平台上只剩下金属慢慢冷却的轻响。托比瘫坐在台阶上，维奥莱特收起魔杖，第一次没有反驳伊芙琳的欢呼。</p><p>主齿轮就在眼前——只差最后校准。你们约好回到东翼画像前，亲手把这件事了结。</p><p class='small'>下一步：回到画像走廊，与画像中的学徒告别。</p><button class='btn' onclick='closeModal()'>离开钟楼 →</button>");
 }else{
  journal("钟楼战斗","机械齿轮偶的外壳过于坚固，你暂时撤出钟楼。它仍守在主齿轮前，等你准备好后可以再次挑战。");
  notify("战斗失败 · 可以恢复状态后再次挑战");
 }
 save();return true;
}
const oldClockworkBattleFinish=window.battleFinish;
if(typeof oldClockworkBattleFinish==="function")window.battleFinish=function(){
 const kind=typeof battle!=="undefined"&&battle?battle.kind:"";
 const won=!!(typeof battle!=="undefined"&&battle&&battle.win);
 const result=oldClockworkBattleFinish.apply(this,arguments);
 if(kind==="clockwork")bossBattleResult(won);
 else if(kind==="ink_spirits")inkSpiritBattleResult(won);
 else if(kind==="armor_patrol")armorBattleResult(won);
 return result;
};
function action(){
 const s=state(),q=ensure();if(!s||!q)return;
 if(!firstYear()&&!q.done){modal("第一学年年度事件","<p class='lead'>这段调查属于第一学年。你可以在日记中回顾已发生的事件，但不能在后续学年重新开启。</p>");return}
 if(s.chapter<5){modal("还不是时候","<p class='lead'>先完成入学流程：分院、跟随级长回到公共休息室，并在宿舍度过第一晚。之后年度主线才会展开。</p>");return}
 if(q.done){openBook();return}
 const earliest=STAGE_EARLIEST[q.stage]||1;
 if(firstYearDay()<earliest){
  const hints=[
   "画像边缘那点银光在夜色里一闪而过，还没人把它当回事。",
   "楼梯口的盔甲安静得反常，但要确认它们的规律，还缺少一件能照出银墨的东西。",
   "钟楼传来一声闷响，像有人在很远的地方拨动齿轮。现在还找不到入口。",
   "那道残影总在你快要看清时散去。也许该先问问别人见过什么。",
   "齿轮卡住了。你还没找到能让它重新转起来的办法。",
   "钟声恢复之后，画像前似乎还有话没说完。"
  ];
  modal("时候还没到","<p class='lead'>"+(hints[q.stage]||"这件事要等你亲眼见过足够的异象，才会露出下一步。")+"</p><p class='small'>先去上课、探索城堡、和同学聊聊；线索到了，你自然会知道该往哪里走。</p><button class='btn' onclick='closeModal()'>先去别处看看 →</button>");return;
 }
 if(q.stage===0){
  if(!requireScene("corridor"))return;
  if(!nightOnly()){modal("画像暂时沉默","<p class='lead'>白天的画像看起来与平常无异。等到夜晚宵禁后，再带着伙伴来调查。</p>");return}
  const preemptive=s.flags.saw_silver_ink_day0?`<button class='choice' onclick='HWYearOne.resolve(2,0)'>根据第一夜见过的银墨流向，提醒大家防备地面偷袭</button>`:"";
  modal("哭泣的银墨画像",`<p class='lead'>撬开松动的封锁木板时，生锈的铁钉发出刺耳的嘎吱声。东翼走廊尽头，那幅古画的画框边缘正往下滴着幽幽发亮的银墨。站在你身边的，是喘着粗气、死死攥着袖口的伊芙琳，举着魔杖警戒四周的维奥莱特，以及牙齿打颤却硬撑着没退后的同寝好友托比。</p><p>托比压低嗓子：「你们确定里面不是三头犬或者吸血鬼吗？高年级说半夜进封锁区会被扣光学院分的……」伊芙琳嘴上逞强，左手却死死拽住你的后衣角：「我可不是怕黑，我只是怕滑倒！」维奥莱特用魔杖尖点亮微光，嫌弃地瞥了她一眼：「格兰芬多的勇气全长在嘴上了吗？……不过这股银墨味很古怪，我得确认它是不是针对地牢方向的黑魔法渗透。」</p><p>你抬手打断两人，压低声音：「别吵了，仔细听——画框后面有东西在渗出来。」</p><button class='choice' onclick='HWYearOne.resolve(0,0)'>握紧魔杖挡在最前面：维奥莱特照明，伊芙琳和托比看住两侧</button><button class='choice' onclick='HWYearOne.resolve(1,0)'>先观察银墨流动的方向，检查画框背后的封印痕迹</button>${preemptive}<button class='choice' onclick='HWYearOne.resolve(3,0)'>轻声询问画中人</button>`);
  return;
 }
 if(q.stage===1){
  if(!requireScene("staircase"))return;
  if(!nightOnly()){modal("巡逻尚未开始","<p class='lead'>白天的石像静止不动。宵禁后再来，才能看清它们的行动规律。</p>");return}
  modal("无声的列队",`<p class='lead'>画笔显出 Leo Ashford 之后，银墨流向依然死死指往城堡东侧钟楼。宵禁后的大理石楼梯安静得让人发慌。楼下转角传来一阵沉重而有节奏的"哐当、哐当"——不是脚步声，而是几十磅重的铁甲擦过石阶的金属摩擦声。火把昏黄的光影里，四副本该乖乖站在壁龛里的古代骑士盔甲正举着长剑，迈着僵硬整齐的步伐朝东翼行进。它们的关节缝隙里，隐约粘着一层发光的银色干粉。</p><p>托比贴着墙根死死屏住呼吸，差点被突然转动半寸的台阶绊倒：「见鬼……它们昨晚还老老实实站岗呢，今晚怎么连楼梯一起巡逻了？！」伊芙琳横着魔杖压低声音：「别看地面了！它们堵在通往钟楼的必经之路上！」维奥莱特眯眼扫过盔甲胸口的银色痕迹：「不是普通的防盗咒……它们像是顺着某种固定路线在'巡街'，脚步节奏跟钟表节拍完全一致。」</p><button class='choice' onclick='HWYearOne.resolve(0,1)'>记录盔甲转向的时间</button><button class='choice' onclick='HWYearOne.resolve(1,1)'>观察石像底座上的旧刻痕</button><button class='choice' onclick='HWYearOne.resolve(2,1)'>跟随队列前往钟楼</button>`);
  return;
 }
 if(q.stage===2||q.stage===3||q.stage===4||q.stage===5){
  if(q.stage===2){
   if(!s.flags.year1LeoRecordFound){modal("先查阅图书馆档案","<p class=\"lead\">钟楼的倒转与四百年前的建筑事故有关。先去图书馆查阅校史，确认失踪学徒莱奥·阿什福德的记录。</p><button class=\"choice\" onclick=\"changeScene(\'library\',true)\">前往图书馆</button>");return;}
   if(!requireScene("clocktower"))return;
   modal("倒转的钟楼",`<p class='lead'>钟楼内部的齿轮正在逆向转动。摆锤每经过一次最高点，墙上的影子就会短暂倒退。你在主齿轮边缘发现了与画像银墨相同的冷光。</p><button class='choice' onclick='HWYearOne.resolve(0,2)'>检查主齿轮与传动轴</button><button class='choice' onclick='HWYearOne.resolve(1,2)'>对照盔甲巡逻的节拍</button><button class='choice' onclick='HWYearOne.resolve(2,2)'>寻找钟楼里被藏起来的旧记录</button>`);
  }else if(q.stage===3){
   if(!requireScene("clocktower"))return;
   modal("被封进画中的学徒",`<p class='lead'>避开来往高年级学生的视线，你们在钟楼底层的石桌暗格里找到了那卷泛黄脆化的修缮总图。图纸展开时掉下几片细碎的干涸银墨，右下角盖着"L.A."的学徒印章。齿轮后方的那页建筑图纸，终于让真相拼完整了。</p><p>伊芙琳指着图上圈出的齿轮结构，声音低了下来：「所以他根本不是在搞恶作剧……他是在修钟楼时出了意外，执念顺着秘银墨水被封进了那幅没画完的画里。」托比难得收起嬉皮笑脸：「四百年来都在等着钟声继续往前走吗……听着怪让人难受的。」维奥莱特盯着图纸角落的画室标记：「既然东翼画室一直锁着，里面一定还有他留下的东西。」</p><p>图纸边缘写着一句话："请让钟声继续向前。"</p><button class='choice' onclick='HWYearOne.resolve(0,3)'>安慰学徒，告诉他城堡已经改变</button><button class='choice' onclick='HWYearOne.resolve(1,3)'>向他解释钟楼事故的真相</button>`);
  }else if(q.stage===4){
   if(!requireScene("clocktower"))return;
   if(q.gearAligned&&!q.bossDefeated){modal("机械齿轮偶苏醒",`<p class='lead'>主齿轮刚刚对齐，沉睡数百年的机械齿轮偶却从平台下方升起。它用两只齿轮手臂护住核心，必须先打断它的动作，再攻击核心。</p><p>战斗提示：观察敌方意图，使用防御与控制咒争取机会。昏昏倒地可以打断它蓄力，连续攻击暴露的核心。</p><button class='choice' onclick='HWYearOneCompletion.enterFinalDungeon()'>进入钟楼终局副本</button>`);return;}
   const birdHelp=s.flags.clock_bird_repaired?`<button class='choice' onclick='HWYearOne.resolve(3,4)'>借助铜鸟的定位齿轮，直接完成最后校准</button>`:"";
   modal("修复逆转的齿轮",`<p class='lead'>你们已经明白事故的起因。现在必须真正修复钟楼：主齿轮的三枚定位销错开了位置，摆锤也被逆向咒式牵引。伙伴们分头稳住传动轴，你负责完成最后校准。</p>${s.flags.clock_bird_repaired?"<p>你此前修复的铜鸟已经飞回表盘，替你标出了正确的齿位。</p>":""}<button class='choice' onclick='HWYearOne.resolve(0,4)'>按照建筑图纸重新对齐三枚定位销</button><button class='choice' onclick='HWYearOne.resolve(1,4)'>先稳定摆锤，再让主齿轮顺向转动</button><button class='choice' onclick='HWYearOne.resolve(2,4)'>与伙伴配合，按盔甲巡逻节拍同步复位</button>${birdHelp}`);
  }else{
   if(!requireScene("corridor"))return;
   modal("银墨的最后一滴",`<p class='lead'>钟楼终于恢复正常，熟悉的钟声从塔顶传来。你们回到东翼画像前，画中的学徒听见钟声，终于明白城堡已经走过数百年。他不再需要把时间困在事故发生的那一刻。</p><button class='choice' onclick='HWYearOne.resolve(0,5)'>告诉学徒：钟声已经继续向前</button><button class='choice' onclick='HWYearOne.resolve(1,5)'>邀请伙伴们一起向画像中的学徒告别</button>`);
  }
  return;
 }
}
function resolve(choice,expectedStage){
 const s=state(),q=ensure();if(!s||!q||q.done)return;
 if(expectedStage!==undefined&&expectedStage!==q.stage){modal('这项选择已经过期',"<p class='lead'>调查进度已经变化，请根据最新线索重新选择。</p>");action();return;}
 const outcomes=[
  [
   `你毫不犹豫跨前一步将魔杖横在身前，冷冷迎向那幅散发寒气的画框。感受到衣角一松，伊芙琳深吸一口气，仿佛瞬间被你挡在身前的背影稳住了心神，咬着牙也抽出魔杖站定在你右翼：“少看不起人！谁要光站在后面看着啊——维奥莱特，把光举高！”维奥莱特将魔杖尖端的照明微光推得更亮，四人背靠石墙稳稳拉开了阵脚。借着骤然亮起的光线，你终于看清画框背面裂开的封印纹路——粘稠发亮的银墨并没有往地上掉，而是像活蛇一样顺着石头缝隙一路朝东侧钟楼方向急促流去。`,
   `你拉住差点往前迈步的托比，示意所有人先别惊动画框，自己压低身子半蹲下去贴近墙根。借着微弱月光盯了三秒后，你后背忽然微微一凉——那些顺着画框流淌下来的亮银墨汁根本没有在青石砖上积成水洼，而是像被某种看不见的拍子牵着走似的，每一跳、每一缩都在追随着远方钟楼传来的逆向节拍！刚想回头开口提醒，画框背后猛地“咕嘟”鼓胀起两个大包！`,
   `前几天夜里独行时在门缝外看到的那一幕猛地撞进脑海——这种古怪银水根本不按重力落地面，而是最擅长贴着墙脚踢脚线朝活人脚踝窜过来！“全往走廊正中退半步！别贴着墙根站着——它会从地下扑过来！”你压低嗓音猛喝一声。话音还没落地，画框下缘两股尖锐银液果然“唰”地擦着鞋跟横扫而过，重重抽了个空！维奥莱特惊险侧身避开，喘匀一口气望向你时，那双冷绿色眼睛里头一回流露出真真切切的惊异与认可：“眼光够毒的——难怪你会注意到这地方。”`,
   `你收低杖光往前试探着迈出半步，对着画布里那个模模糊糊的黑暗轮廓轻轻开口：“你是被困在里面了吗？有什么想告诉我们的？”画布里的影子骤然静止了一瞬，紧接着缓缓抬起那只涂满银灰油彩的手臂，僵硬却执拗地穿过画布雾气指向城堡东侧高塔的方向——几乎在同一秒，画框背后的保护残留魔力突然尖啸着扑了出来！`
  ],
  [
   `你一把按住手里魔杖几乎要抖飞的托比，示意所有人屏住呼吸退进楼梯扶手旁的阴影里，自己默默在心里一拍一拍地默数着铁甲摩擦石阶的节奏。“五、四、三……转了！”你在心里猛然一沉——那四具沉重盔甲每次举剑齐刷刷九十度转向的瞬间，竟然精准地卡在塔顶大钟发出一声沉闷倒退“咔哒”声的同一秒！维奥莱特听完你的低声发现，脸色一下子冷沉下来：“这不是看守楼梯的防盗魔咒——它们是被钟楼本身的时间节拍拽着走的巡逻木偶！要打通那扇旧门，不硬拆了这几个铁壳子是过不去的。”`,
   `借着维奥莱特刻意压低的魔杖微光，你贴着冰冷的墙壁蹲下身，仔细凑近盔甲刚刚迈步离开的那座石像底座。厚厚积灰底下，石头被凿出了一行极浅、被数百年风化磨损得快看不清的古老工匠铭文——“司时守卫，随塔主轴同行。”底座凹槽里还撒着和东翼画室一模一样的银色干粉。伊芙琳看着那行小字倒吸了口凉气：“意思是它们以前根本不是站在楼梯口摆着看的？是几百年前修钟楼的人留下来护卫工程的……现在主轴疯了，它们才跟着一块半夜爬起来巡街！”`,
   `你打了个手势，带着三个人像影子一样踩着四副白银盔甲迈步的空拍，悄悄缀在队列十步开外紧跟过去。金属踏过石板的“哐当”回响在空旷楼梯间撞来撞去，伊芙琳紧紧咬着牙关克服走廊黑暗的恐惧，跟着你们绕过两道会转弯的石梯——就在转角尽头，队列齐齐停在了一扇几乎被壁画阴影掩盖的厚重旧木门前！托比刚想长吁一口气，领头那副盔甲头盔下的缝隙猛地闪过一抹银光，整排铁甲同时转身举起了重剑！通往钟楼的旧门就在眼前，但想过去必须先闯过这关！`
  ],
  [
   `你顶着头顶几十吨黄铜齿轮逆转带来的巨大压迫感，踩上维修窄台凑近主齿轮边缘，借着荧光照进狭小的齿槽深处——果然在生锈的铁齿咬合缝里，卡着一小片刮痕斑驳、泛着熟悉的冷光的银色干颜料，和东翼画框、白银盔甲关节上的墨迹一模一样！维奥莱特蹲在你身侧拿放大镜片端详片刻，冷声开口：“这就全说得通了。当年莱奥·阿什福德一定就是拿着那批秘银修复墨水在这儿做最后校准时出了事故。明天趁白天人少，我们必须翻找底下那些积灰的旧石桌暗格，把剩下的总图找出来。”`,
   `你没有急着碰触任何机关，而是靠着铜柱仰起头闭上眼睛，静静去数头顶巨大摆锤来回摆动的频率。每当黄铜大齿轮突然猛地顿挫一下往回倒卡一格的瞬间，楼梯底下深处似乎就隐约传来一声遥远而沉重的金属踏地回响——与昨晚主楼梯那四副白银盔甲齐步转弯的节拍分毫不差！伊芙琳听你一比划，立刻明白了过来：“难怪！这整座钟楼就像一只坏掉的发条心脏，只要这主齿轮一日不顺回来，全城堡被它牵连的魔法机关和银墨就全得跟着倒转下去！”`,
   `避开正嗡嗡震动的主传动轴，你们在钟楼木梯夹角的一块松动石砖后摸出了一本虫蛀严重的工匠工作日记。泛黄脆化的纸页间密密麻麻记着四百年前一次仓促中断的钟楼修复——就在当年收尾前最后一晚，辅助定时的发条铜鸟突然遗失散落，紧接着首席石匠病倒，年仅十三岁的学徒独自扛下了最后校准。托比翻过最后残页低声嘀咕：“连日记都在那晚突然断掉……他当时到底把最后的修缮总图藏在钟楼哪儿了呢？”`
  ],
  [
   `看着图纸碎银墨上方浮现出的那道轻轻发抖、仿佛至今还停留在四百年前冰冷夜风里的少年残影，你放轻了声音，几乎像在跟一个真站在面前的十三岁同龄人说话：“已经过去整整四百年了，莱奥。首席石匠老师、还有认识你的人都已经不在那个年代了……但霍格沃茨依然好好地立在这儿，大家还在走廊里读书、吵闹、走来走去。你不用再一个人拼命把时间死死拉住不放了。”空气仿佛静止了几秒。那道一直不安颤抖的半透明少年影子缓缓停住了晃动，他慢慢抬起头，第一次用清澈而惊讶的眼神看了看面前四个活生生站着的一年级新生——随即朝你们极轻地点了下头，化作零星银光指往东翼画室方向消散开去。伊芙琳吸了吸鼻子，眼里亮起一层水光：“走，今晚一定要去东翼画室把剩下的封印解开！”`,
   `你们将图书馆抄来的校史记录和刚拼完整的那张修缮总图一字一句轻声读了出来——告诉他当年为什么会出现传动错位，告诉他所有人以为他失踪了，却不知道他的执念连同秘银修复墨水一起被封进了自己最后那幅没画完的油画里。听到最后一句时，那道一直紧紧攥着虚幻刻刀不肯松手的少年残影，肩膀终于缓缓垂了下来。那把虚幻的刻刀从指尖滑落消散，他低头看着地上那行“请让钟声继续向前”，露出一丝释然而疲惫的淡笑后慢慢隐没在尘埃里。维奥莱特稳稳收起总图，声音虽冷却带着少见的认真：“画室就在东翼最深处。今晚十一点半，我们替他走完最后一步。”`
  ],
  [
   `托比和伊芙琳咬着牙死死抱住沉重震颤的传动铁杆，维奥莱特高举魔杖勉强压住空气里不断往下压的逆转咒风。你借着汗湿手心里摊开的四百年古图纸，深吸一口气，将第一枚、第二枚、第三枚铜定位销狠狠推入图纸圈出的正确齿槽！“咔——哒——！”一声沉闷到仿佛整座城堡石基都在震动的巨响猛然传开！停滞了四个世纪的沉重黄铜主齿轮缓慢停下倒转，在刺耳的金属咬合摩擦声里，一格、一格地重新开始顺向运转！然而就在齿轮恢复顺流的那一刹那，深处的机关仿佛被瞬间触动，一阵低沉咆哮般的老旧机械震动从塔楼内环轰鸣而起——终局守卫已经彻底苏醒！`,
   `“稳住中间！别被气浪掀出去！”你高喊一声，举起魔杖将全部专注灌注进那根来回狂抽的巨大黄铜摆锤支点上，死死扼住它往回扯动的力道！伊芙琳和维奥莱特立刻抓准空档联手打散缠在轴承上的逆向银色咒纹！“砰！”一道清脆的断弦声在塔顶炸开——卡了四百年的巨大钟楼指针，终于向前狠狠迈出了一大格！紧接着整个塔楼内环亮起一片刺眼冷光，沉睡百年的机械守卫被彻底惊醒，几人赶紧记下位置撤出钟楼，准备今晚潜入内环做最后一战！`,
   `“听我口令！三、二、一——推！”你回想起第 5 天夜里在楼梯记下的那套机械节拍，精准抓住了钟声跳动的那半拍空档！伊芙琳、维奥莱特、托比和你四个人在同一毫秒齐声用力推动各自守着的黄铜机关杆！所有错位的齿轮宛如早有默契般在同一瞬间“哗啦”一声全数归位！塔楼轰鸣震颤起来，表盘深处苏醒的守护机械发出了低沉轰响，为你们打开了通往今晚最终决战内环的入口。`,
   `正当三人咬紧牙关苦苦顶住沉重传动轴时，耳畔忽然响起一阵清脆悦耳的“啾——”声！那只由你亲手修好的发条铜鸟拍打着狮子纹章铜羽优雅掠过半空，精准俯冲撞进表盘暗格正中央！随着机关暗扣“叮”地弹开，错位的三枚主齿轮定位销仿佛被一只无形的大手瞬间拨正归位！几乎没费半点蛮力，沉重的钟摆便开始顺滑而从容地向前摆动。紧接着主轴猛然剧震，深处守护机械轰然苏醒——伊芙琳大喊一声：“太漂亮了铜鸟！今晚一口气解决掉内环！”`
  ],
  [
   `“咚——”凌晨厚重而悠扬的整点钟声从高高的钟楼塔顶荡下来，穿过夜风，稳稳敲在霍格沃茨每一块冰冷的石头上——不再倒转，也没有了令人发慌的迟疑。你们四个浑身沾着黑灰、气喘吁吁跑回二楼东翼画像前。画框边缘一直在往下滴的冷银色液体彻底停住了，画布里那个永远背对众人面向远方钟楼轮廓的学徒背影，似乎在这个瞬间微微侧过半张年轻而柔和的脸庞。你轻轻走上前一步，在温暖起来的空气里温柔说道：“听见了吗，莱奥？钟声已经重新往前走了——霍格沃茨进入新的明天了。”话音落下的瞬间，画布里那片缠绕了他整整四百年的冰冷银墨仿佛忽然晒到了清晨微风，化作一缕极轻的淡银色微光，一点一点、极其安详地从画角褪去。`,
   `整点钟声悠悠传遍空旷的走廊时，你们谁都没有急着先走。你侧过身朝身边并肩熬过了整个秋天惊险冒险的三个人看了看，低声道：“一起来跟他说声再见吧。”伊芙琳用力吸了吸鼻子，把手腕上一直紧攥着的袖口放下来，朝画框认真挥了挥手：“走好啊，莱奥！明年春天钟楼的风景肯定特别好看！”托比抹了把满是灰尘的圆脸，笨拙却极其庄重地站直身子鞠了一大躬：“再见啦！以后我们路过钟楼都会听着钟声想起你的！”连向来骄傲冷淡的维奥莱特，此刻都微微垂下绿色眼眸，把背挺得笔直，极其端正地朝那位四百年前死于意外的小学徒行了一个古老纯血家族用来向尊敬工匠致意的礼节。画布里的少年似乎终于彻底放下了四百年不甘的执念。他静静看着画框外头并肩站立的这四个来自不同学院、吵吵闹闹却真挚无比的一年级生，非常认真地点了点头——随后整张画布的冷光完全散去，只留下一幅安宁温暖、彻底不再哭泣的古老风景油画。`
  ]
 ];
 if(!Number.isInteger(choice)||!outcomes[q.stage]||!outcomes[q.stage][choice]){modal("无法处理这个选择","<p class='lead'>这个选项不属于当前调查阶段。请重新查看当前线索。</p>");action();return;}const text=outcomes[q.stage][choice];
 journal("年度调查",text);
 if(q.stage===0){
  /* 调查选择只影响战术与线索，不因为"说了一句话"就送好感。
     伙伴关系留给并肩战斗、共同调查与后续同游结算。 */
  q.choices.imageChoice=choice;s.flags=s.flags||{};
  if(choice===0){s.flags.y1InkBlock=10;s.flags.y1TeamEvelyn=true;s.flags.y1TeamToby=true;}
  else if(choice===2){const r=roll('knowledge',6);if(r.ok){s.flags.y1InkBlock=15;s.flags.y1VioletRespected=true;journal('东翼调查','你准确预判了第一道银墨喷溅的方向，维奥莱特难得认可地点了点头。');}else{s.flags.y1InkBlock=0;notify('预判失败 · 画灵提前扑出');}}
  else s.flags.y1InkBlock=0;
  save();startInkSpiritBattle();return;
 }
 else if(q.stage===1){q.choices.armorChoice=choice;save();startArmorBattle();return;}
 else if(q.stage===2){q.stage=3;notify("找到了建筑学徒留下的旧记录")}
 else if(q.stage===3){q.stage=4;notify("真相已经查明：现在修复钟楼")}
 else if(q.stage===4){
  if(!s.flags.year1ClocktowerPenaltyApplied){s.flags.year1ClocktowerPenaltyApplied=true;s.stats.points=Math.max(0,Number(s.stats.points)||0)-5;}
  q.gearAligned=true;journal("钟楼机关","你完成了齿轮定位，但主轴震动唤醒了守护机械。钟楼终局副本已经开放：必须先潜入内环、清除小精灵与银甲守卫，最后击败核心机械偶。");
  save();modal("钟楼终局行动已开放","<p class='lead'>主齿轮已经定位，机械齿轮偶从平台下方苏醒。请在夜晚时段打开日程，选择「钟楼终局副本」，从外围潜入后再进入核心平台。</p>");return;
 }
 else if(q.stage===5){reward();modal("第一学年 · 年度事件完成","<p class='lead'>钟楼齿轮重新顺向转动。东翼走廊的银墨从画像边缘慢慢退去，石像与盔甲回到原位。被困在画中的建筑学徒终于解脱。</p><p><b>钟楼终局奖励：Boss +10、潜入副本 +20 学院分</b>（夜间行动先扣 5 分，完成后净增 25 分）</p><p><b>星穹线索：</b>钟楼修复后，你发现了通往更深层调查的线索。第一枚信物【狮心铜钥】属于独立的B线，需要另行调查，不会随A线自动获得。</p>");return}
 save();action();
}

const HOUSE_ROOMMATES={
 gryffindor:{id:"roommate_gryffindor",name:"莉亚·贝内特",color:"#8b4b3b",hair:"#4b3028",line:"莉亚把行李往床脚一放，笑着说：“我叫莉亚。要是夜里听见我说梦话，别理我——我可能在和魁地奇对手吵架。”",close:"“我很高兴我们分到同一间寝室。遇到麻烦就叫我，别一个人硬扛。”"},
 slytherin:{id:"roommate_slytherin",name:"塞拉·诺克斯",color:"#345c4b",hair:"#302b28",line:"塞拉正把书按高度排进柜子。她抬眼打量你：“塞拉·诺克斯。我们最好互相照应——尤其是当别人开始打听不该打听的事。”",close:"“我已经把你当成可信的人了。这在斯莱特林可不是随便给出的评价。”"},
 ravenclaw:{id:"roommate_ravenclaw",name:"奥莉薇娅·奎因",color:"#405d83",hair:"#6a523b",line:"奥莉薇娅坐在床沿，膝上摊着一本厚书：“奥莉薇娅·奎因。你觉得移动楼梯是按固定周期换方向，还是会回应人的目的地？”",close:"“我把最近的观察笔记抄了一份给你。我们可以一起弄明白城堡的规律。”"},
 hufflepuff:{id:"roommate_hufflepuff",name:"艾米·霍尔",color:"#a17a35",hair:"#7b5536",line:"艾米正帮忙把散落的衣物叠好。她抬头笑了笑：“艾米·霍尔。靠窗那张床没人选，你想要的话我可以帮你把行李搬过去。”",close:"“你不用总想着自己解决一切。寝室里的人本来就该互相照顾。”"}
};
function ensureRoommate(){
 const s=state();if(!s||!s.house||typeof NPCS==="undefined")return;
 const data=HOUSE_ROOMMATES[s.house];if(!data)return;
 if(!NPCS.some(n=>n.id===data.id))NPCS.push({id:data.id,name:data.name,scene:"dorm",x:690,y:370,color:data.color,hair:data.hair,hairStyle:"short",friend:true,lines:[data.line],close:[data.close]});
 if(typeof FRIENDS!=="undefined"&&!FRIENDS.some(f=>f.id===data.id))FRIENDS.push({id:data.id,name:data.name,init:data.name.slice(0,1),desc:"与你同学院、同寝室的新生伙伴"});
 s.relations=s.relations||{};if(s.relations[data.id]===undefined)s.relations[data.id]=12;
 s.flags=s.flags||{};s.flags.roommateAssigned=true;
}

function addClocktower(){
 if(typeof SCENES==="undefined"||typeof ROUTES==="undefined")return;
 if(!SCENES.clocktower){
  SCENES.clocktower={name:"钟楼内部",spawn:{x:480,y:485},hint:"巨大的齿轮仍在缓缓转动。",text:"钟摆倒转，齿轮发出沉闷的摩擦声。",bounds:{x0:30,y0:90,x1:930,y1:550},walls:[],lights:[{x:480,y:280,r:240}],draw:function(c,t){
   c.fillStyle="#252332";c.fillRect(0,90,960,460);c.fillStyle="#4b3b32";c.fillRect(80,120,800,380);
   c.strokeStyle="rgba(201,162,39,.6)";c.lineWidth=10;
   for(let i=0;i<4;i++){const x=220+i*170;c.beginPath();c.arc(x,285,72,0,Math.PI*2);c.stroke();for(let a=0;a<12;a++){const z=a*Math.PI/6;c.beginPath();c.moveTo(x+Math.cos(z)*70,285+Math.sin(z)*70);c.lineTo(x+Math.cos(z)*88,285+Math.sin(z)*88);c.stroke()}}
   c.strokeStyle="#c9a227";c.lineWidth=5;c.beginPath();c.moveTo(480,180);c.lineTo(480,420+Math.sin(t*2)*10);c.stroke();
   c.fillStyle="#e7d5ad";c.font="22px Georgia";c.textAlign="center";c.fillText("钟楼 · 逆行的时间",480,150);
  },spots:[],exits:[{x:410,y:514,w:140,h:28,label:"返回主楼梯 · 上层",to:"staircase_upper"}]};
 }
 if(!SCENES.staircase.exits)SCENES.staircase.exits=[];
 if(!SCENES.staircase.exits.some(e=>e.to==="clocktower"))SCENES.staircase.exits.push({x:700,y:470,w:100,h:40,label:"钟楼旧门",to:"clocktower"});
 if(!ROUTES.staircase)ROUTES.staircase=[];
 if(!ROUTES.staircase.includes("clocktower"))ROUTES.staircase.push("clocktower");
 ROUTES.clocktower=["staircase_upper","library"];
}
function addSideScenes(){
 const addExit=(from,to,x,y,w,h,label)=>{
  const a=SCENES[from];if(!a)return;a.exits=a.exits||[];
  if(!a.exits.some(e=>e.to===to))a.exits.push({x,y,w,h,label,to});
  ROUTES[from]=ROUTES[from]||[];if(!ROUTES[from].includes(to))ROUTES[from].push(to);
  ROUTES[to]=ROUTES[to]||[];if(!ROUTES[to].includes(from))ROUTES[to].push(from);
 };
 const make=(id,name,heading,body,exit)=>{
  if(!SCENES[id])SCENES[id]={name,spawn:{x:480,y:470},hint:heading,text:body,bounds:{x0:30,y0:90,x1:930,y1:550},walls:[],lights:[{x:480,y:280,r:220}],spots:[],exits:[exit],draw:function(ctx,t){
   ctx.fillStyle="#242634";ctx.fillRect(0,90,960,460);ctx.fillStyle="#51473d";ctx.fillRect(75,130,810,360);
   ctx.fillStyle="rgba(218,198,151,.85)";ctx.font="22px Georgia";ctx.textAlign="center";ctx.fillText(heading,480,175);
   ctx.fillStyle="rgba(226,220,197,.55)";ctx.font="13px Georgia";ctx.fillText(body,480,215);
   for(let i=0;i<6;i++){ctx.fillStyle=i%2?"#705d4a":"#85715a";ctx.fillRect(140+i*125,300,70,120);ctx.fillStyle="rgba(220,198,148,.6)";ctx.fillRect(148+i*125,308,54,8)}
   if(id==="kitchen"){
    ctx.fillStyle="#3d3029";ctx.fillRect(390,245,180,190);ctx.strokeStyle="#c9a66b";ctx.lineWidth=8;ctx.strokeRect(390,245,180,190);
    ctx.fillStyle="#6f9c54";ctx.beginPath();ctx.ellipse(480,338,40,53,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#d6b84e";ctx.beginPath();ctx.arc(480,320,30,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#557b42";ctx.fillRect(475,278,10,22);ctx.fillText("轻挠梨子，画像会笑",480,455);
   }else if(id==="astronomy"){
    ctx.fillStyle="#101a34";ctx.fillRect(335,245,290,190);ctx.strokeStyle="#bda36c";ctx.lineWidth=8;ctx.strokeRect(335,245,290,190);
    for(let i=0;i<24;i++){const x=350+(i*47)%260,y=260+(i*31)%150;ctx.fillStyle="rgba(244,231,190,"+(.45+.45*Math.sin(t+i))+")";ctx.beginPath();ctx.arc(x,y,1.5+(i%3),0,Math.PI*2);ctx.fill()}
    ctx.strokeStyle="#d9c18a";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(390,390);ctx.lineTo(480,300);ctx.lineTo(570,370);ctx.stroke();
    ctx.fillStyle="#d9c18a";ctx.fillText("钟声少了一次，银墨便会寻找回家的路",480,455);
   }else if(id==="dungeon"){
    ctx.fillStyle="#172a25";ctx.fillRect(370,250,220,180);ctx.strokeStyle="#8ba08b";ctx.lineWidth=5;ctx.strokeRect(370,250,220,180);
    ctx.fillStyle="#273b37";ctx.beginPath();ctx.ellipse(480,390,78,32,0,0,Math.PI*2);ctx.fill();ctx.fillRect(402,320,156,70);
    ctx.fillStyle="rgba(102,191,151,.6)";ctx.beginPath();ctx.ellipse(480,322,68,14,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle="#d4c39a";ctx.fillText("醒脑剂 · 请勿随意饮用",480,455);
   }
  }};
 };
 make("kitchen","霍格沃茨厨房","厨房 · 果盘画像","烤箱里传来面包香气，小精灵们忙着准备晚餐。",{x:410,y:514,w:140,h:28,label:"返回大礼堂",to:"hall"});
 make("astronomy","天文塔","天文塔 · 夜空观测台","星图铺在石桌上，远处的黑湖映着月光。",{x:410,y:514,w:140,h:28,label:"返回主楼梯 · 上层",to:"staircase_upper"});
 make("dungeon","地窖走廊","地窖 · 魔药储藏区","潮湿石墙上挂着药剂标签，空气里有草药与坩埚的气味。",{x:410,y:514,w:140,h:28,label:"返回主楼梯",to:"staircase"});
 addExit("hall","kitchen",820,430,90,85,"厨房入口");
 if(SCENES.staircase_upper&&!SCENES.staircase_upper.exits.some(e=>e.to==="astronomy"))
 SCENES.staircase_upper.exits.push({x:80,y:380,w:96,h:70,label:"天文塔",to:"astronomy"});
 addExit("staircase","dungeon",160,410,100,40,"地窖");
 const addSpot=(scene,id,label)=>{
  const sc=SCENES[scene];if(!sc||!Array.isArray(sc.spots)||sc.spots.some(x=>x.label===label))return;
  const p=scene==="clocktower"?[730,455]:scene==="duelroom"?[760,455]:[480,330];
  const storyShow=()=>{const s=state();return !!s&&!(s.storylets&&s.storylets.seen&&s.storylets.seen[id])};
  /* 通用房间自带「XX · 查看」点，和主线调查点几乎同坐标。调查未完成时隐藏通用点，
     完成后自动恢复，避免同一格上叠两个可点标签。 */
  (sc.spots||[]).forEach(old=>{
   if(typeof old.label!=="string"||old.label.indexOf(" · 查看")<0)return;
   if(Math.hypot((old.x||0)-p[0],(old.y||0)-p[1])>=12)return;
   const oldShow=old.show;
   old.show=function(){return (!oldShow||oldShow.call(this))&&!storyShow()};
  });
  sc.spots.push({x:p[0],y:p[1],r:38,label,icon:"✦",show:storyShow,fn:()=>{if(window.HWStorylets)window.HWStorylets.open(scene)}});
 };
 addSpot("kitchen","core_24_kitchen_fruit_portrait","调查厨房果盘画像");
 addSpot("astronomy","core_27_astronomy_prophecy","调查天文塔星图");
 addSpot("dungeon","core_37_fake_awake_potion","调查醒脑剂风波");
 addSpot("duelroom","core_25_duelling_practice","参加决斗练习");
 addSpot("clocktower","core_34_clock_bird","调查铜鸟零件");
 addSpot("requirement","requirement_bird_tune","检查发条铜鸟");
}
function addVisuals(){
 const wrap=(id,paint)=>{
  const sc=SCENES[id];if(!sc||sc.__yearOneVisuals)return;
  const base=sc.draw;sc.draw=function(ctx,t){base.call(this,ctx,t);paint(ctx,t,ensure())};
  sc.__yearOneVisuals=true;
 };
 wrap("corridor",(ctx,t,q)=>{
  if(!q||q.done||(q.stage!==0&&q.stage!==5))return;
  ctx.save();ctx.strokeStyle="rgba(195,218,232,"+(.45+.25*Math.sin(t*2.4))+")";ctx.lineWidth=3;
  ctx.beginPath();ctx.moveTo(510,158);ctx.bezierCurveTo(488,180,526,202,505,222);ctx.bezierCurveTo(492,239,514,248,508,264);ctx.stroke();
  ctx.fillStyle="rgba(190,214,232,.72)";ctx.beginPath();ctx.ellipse(508,268+Math.sin(t*2)*3,5,9,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle="rgba(180,210,232,.10)";ctx.beginPath();ctx.arc(510,210,54,0,Math.PI*2);ctx.fill();ctx.restore();
 });
 wrap("staircase",(ctx,t,q)=>{
  const s=state();if(!q||q.stage!==1||!s||s.period!==4)return;
  ctx.save();[290,410,530,650].forEach((x,i)=>{
   const y=348+Math.sin(t*2+i*.8)*4;
   ctx.fillStyle="rgba(160,166,170,.92)";ctx.beginPath();ctx.arc(x,y-27,13,0,Math.PI*2);ctx.fill();
   ctx.fillStyle="rgba(90,99,108,.96)";ctx.fillRect(x-13,y-15,26,38);
   ctx.fillStyle="rgba(205,194,165,.85)";ctx.fillRect(x-17,y-7,34,5);
   ctx.strokeStyle="rgba(220,215,198,.8)";ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x+12,y-8);ctx.lineTo(x+23,y-34);ctx.stroke();
  });ctx.restore();
 });
 wrap("clocktower",(ctx,t,q)=>{
  if(!q||q.stage<2||q.stage>5)return;
  ctx.save();const dir=q.stage>=5?1:-1;
  [220,390,560,730].forEach((x,i)=>{
   ctx.save();ctx.translate(x,285);ctx.rotate(dir*t*(.22+i*.035));ctx.strokeStyle="rgba(236,204,126,.9)";ctx.lineWidth=3;
   for(let a=0;a<8;a++){ctx.rotate(Math.PI/4);ctx.beginPath();ctx.moveTo(0,-26);ctx.lineTo(0,-65);ctx.stroke()}
   ctx.fillStyle="#d7b56d";ctx.beginPath();ctx.arc(0,0,8,0,Math.PI*2);ctx.fill();ctx.restore();
  });
  ctx.fillStyle="rgba(232,215,177,.72)";ctx.font="13px Georgia";ctx.textAlign="center";
  ctx.fillText(dir<0?"齿轮逆转 · 时间倒流":"齿轮复位 · 时间向前",480,490);ctx.restore();
 });
}
function addSpots(){
 if(typeof SCENES==="undefined")return;
 /* 日记没找到之前，把图书馆的自习点叫作"翻看旧日记"：
    任务说日记、按钮却写自习，玩家会以为指引指错了地方。
    key 保留原名，布局工具拖动出来的坐标仍然生效。 */
 const lib=(SCENES.library&&SCENES.library.spots||[]).find(x=>{
   const l=typeof x.label==="function"?x.label():x.label;return l==="自习 · 提升学识"});
 if(lib&&!lib.__hwDiaryLabel){
   lib.__hwDiaryLabel=true;lib.key="自习 · 提升学识";
   const base=lib.label;
   lib.label=function(){
     const s=state();const got=!!(s&&Array.isArray(s.clues)&&(s.clues.indexOf("diary")>=0||s.clues.indexOf("clue1")>=0));
     return got?(typeof base==="function"?base():"自习 · 提升学识"):"翻看旧日记";};
 }
 const add=(scene,spot)=>{
  /* 新稿已改为按真实场景自动展开；旧 A 线只保留战斗与奖励骨架，不再留可见调查点。 */
  if(firstYear()&&window.HWYearOneArc36)return;
  const sc=SCENES[scene];if(sc&&Array.isArray(sc.spots)&&!sc.spots.some(x=>{const l=typeof x.label==="function"?x.label():x.label;return l===spot.label}))sc.spots.push(spot)};
 add("corridor",{x:480,y:250,r:40,label:"调查银墨画像",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===0&&!q.done},fn:action});
 add("staircase",{x:480,y:300,r:42,label:"观察列队巡逻",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===1&&!q.done},fn:action});
 add("clocktower",{x:480,y:350,r:45,label:"检查钟楼机关",icon:"⚙",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage>=2&&q.stage<=4&&!q.done},fn:action});
 add("corridor",{x:480,y:250,r:40,label:"与画像中的学徒告别",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===5&&!q.done},fn:action});
}
function openBook(){
 const s=state();if(!s)return;
 const q=ensure();
 const A=window.HWYearOneArc36;
 const cards=(A&&typeof A.cards==="function")?A.cards():[];
 const seen=(s.storylets&&s.storylets.seen)||{};
 const esc=x=>window.escHtml?window.escHtml(String(x||"")):String(x||"");
 const done=cards.filter(c=>seen[c.id]);
 const next=cards.find(c=>A&&typeof A.visible==="function"&&A.visible(c.id));
 let html="<p class='lead'><b>第一学年 · 调查手记</b></p><p class='small'>剧情会在对应地点和时段自动展开，不必寻找地上的点；已经历过的内容可以从这里回看。</p><div class='rule'></div>";
 if(next){
  const place=(typeof SCENES!=="undefined"&&SCENES[next.place]&&SCENES[next.place].name)||next.place;
  html+="<p><b>当前剧情：</b>"+esc(next.title)+"</p><p class='small'>下一段会在<b class='kw'>"+esc(place)+"</b>自动展开。</p>";
 }else if(cards.length&&done.length===cards.length){
  html+="<p><b>学年剧情：</b>已经走完。可以继续自由探索、上课、社交与完成支线。</p>";
 }else{
  html+="<p><b>学年剧情：</b>暂时没有新的自动剧情，先照常过完课表与日程。</p>";
 }
 if(done.length){
  html+="<div class='rule'></div><p class='small' style='color:var(--gold)'>已经经历过</p>";
  done.forEach(c=>{html+="<p class='small'>· "+esc(c.title)+"</p>"});
 }
 if(q&&q.done)html+="<div class='rule'></div><p style='color:#39734a'><b>年度调查完成</b></p><p class='small'>星穹主线的第一枚信物需要另行追寻，不会随这段调查自动获得。</p><button class='btn sm' onclick='openSagaBook()'>查看星穹主线 →</button>";
 html+="<div class='rule'></div><button class='btn ghost sm' onclick='HWYearOne.sideStory()'>查看支线：《没有署名的日记》</button>";
 modal("第一学年 · 调查手记",html);
}
function go(){
 const q=ensure(),s=state();if(!q||!s||q.done)return;
 const dest=q.stage===0||q.stage===5?"corridor":q.stage===1?"staircase":(q.stage===2&&!s.flags.year1LeoRecordFound?"library":"clocktower");
 const target=(SCENES[dest]&&SCENES[dest].name)||dest;
 const path=typeof route==="function"?route(s.scene,dest):[dest];
 const routeNames=Array.isArray(path)?path.map(id=>(SCENES[id]&&SCENES[id].name)||id).join(" → "):target;
 const timing=(q.stage===0||q.stage===1)?"这项调查只会在夜晚时段开放。":"这项调查在当前学年阶段开放。";
 modal("调查路线提示","<p class='lead'>当前地点："+((SCENES[s.scene]&&SCENES[s.scene].name)||s.scene)+"</p><p><b>调查目标：</b>"+target+"</p><p><b>建议路线：</b>"+routeNames+"</p><p>"+timing+"</p><p class='small'>请亲自沿城堡通道走到目标地点，再寻找场景中的 ✦ 标记。这里不会替你瞬移或自动开始调查。</p>");
}
const oldBook=window.openStoryBook;
function sideStory(){if(typeof oldBook==="function")oldBook()}
function install(){
 addClocktower();addSideScenes();addVisuals();addSpots();
 if(window.HWScene&&typeof HWScene.guard==="function")HWScene.guard(function(id){if(id==="dorm")ensureRoommate();return true;});
 if(state()&&state().scene==="dorm")ensureRoommate();
 const btn=document.querySelector('button[onclick="openStoryBook()"]');
 if(btn){btn.textContent="调查手记";btn.title="查看年度调查进度与线索提示，不会自动传送"}
 const oldRender=window.renderBulletin;
  if(typeof oldRender==="function")window.renderBulletin=function(){oldRender.apply(this,arguments);const s=state(),el=document.getElementById("bulletinTip");if(!s||!el||s.chapter<5||!firstYear())return;el.innerHTML="<b>学年剧情：</b>"+currentArcText()+" · <a href='#' onclick='HWYearOne.open();return false' style='color:#c9a227'>查看调查手记</a><br><span class='small'>支线《没有署名的日记》仍保留，可通过图书馆探索与旧日记章节继续。</span>";};
 window.openStoryBook=openBook;
}
window.HWYearOne={open:openBook,go,action,resolve,sideStory,ensureRoommate,bossBattle:startClockworkBattle,bossBattleResult,inkSpiritBattleResult,startInkSpiritBattle,armorBattle:startArmorBattle,armorBattleResult,progress:()=>{const q=ensure();return q?{stage:q.stage,done:q.done,bossDefeated:!!q.bossDefeated,gearAligned:!!q.gearAligned,armorPatrolDefeated:!!q.armorPatrolDefeated,inkSpiritsDefeated:!!q.inkSpiritsDefeated}:null},test:()=>!!(typeof SCENES!=="undefined"&&SCENES.clocktower&&SCENES.corridor&&SCENES.staircase&&SCENES.kitchen&&SCENES.astronomy&&SCENES.dungeon&&SCENES.duelroom&&typeof startBattle==="function"&&typeof ENEMIES!=="undefined"&&!!CARDS.bombarda&&typeof startBattle==="function")};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();