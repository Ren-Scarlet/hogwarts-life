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
const STAGE_EARLIEST=[3,5,6,7,13,13];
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
function stageText(){
 const q=ensure();if(!q)return "先完成分院仪式与宿舍安顿。";
 return [
 "夜深后前往画像走廊，调查那幅不断渗出银色墨迹的古画",
 "深夜前往主楼梯，查明石像与盔甲为何开始列队巡逻",
 "循着倒转的钟声进入钟楼，检查失控的齿轮",
 "在钟楼里拼凑建筑学徒留下的记忆，弄清他为何被封进画像",
 "在钟楼校准齿轮，让时间重新向前流动",
 "回到东翼画像前，听见钟声并解开学徒的执念",
 "第一学年A线已完成；星穹主线B线将独立调查第一枚信物"
 ][q.stage];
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
 if(firstYearDay()<earliest){modal("线索尚未出现","<p class='lead'>这条线索还没有进入调查窗口。最早在第一学年第 "+earliest+" 天后出现。你可以先自由上课、打工、探索城堡或经营关系，不需要每天追着主线跑。</p>");return;}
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
  ["你挡在最前面，伊芙琳立刻松开衣角举起魔杖：「少看不起人！谁要光看着啊！」四人站稳阵脚。画框背后的封印裂纹里，银墨正沿着裂纹向钟楼方向流动。","你发现银墨并非向下滴落，而是在追随钟楼的逆向节拍。","你根据第一夜见过的银墨流向，提前判定了喷溅方向并提醒大家架起魔杖。","画中人没有回答，只抬起手指向城堡东侧。"],
  ["你记下了盔甲转向的间隔，发现每一次转向都发生在钟声倒退的瞬间。","石像底座刻着一行被磨损的建筑工匠铭文。","你们跟着队列穿过楼梯，找到了通往钟楼的旧门。"],
  ["主齿轮的齿槽里卡着一小片银色颜料，和画像上的墨迹完全一致。","齿轮每次逆转都与盔甲列队的脚步重合。","旧记录记载了数百年前一次未完成的钟楼修复。"],
  ["学徒的残影终于停止颤抖。他似乎第一次意识到自己已经不在那个年代。","你们把事故记录读给他听，他慢慢放下了手中的刻刀。"],
  ["你按图纸重新对齐三枚定位销。齿轮发出沉重的咔嗒声，随后开始顺向转动。","你先稳住摆锤，再解除逆向咒式。钟楼的指针终于向前走了一格。","你和伙伴们按照盔甲巡逻的节拍同时推动机关，所有齿轮在同一瞬间归位。","铜鸟飞回表盘暗格，齿轮定位销随之弹回正确位置。你几乎没有费力就完成了校准。"],
  ["熟悉的钟声从塔顶传来。学徒听见后，画布上的银墨开始褪去。","伙伴们围在画像前，学徒向每个人认真地点头致意。"]
 ];
 if(!Number.isInteger(choice)||!outcomes[q.stage]||!outcomes[q.stage][choice]){modal("无法处理这个选择","<p class='lead'>这个选项不属于当前调查阶段。请重新查看当前线索。</p>");action();return;}const text=outcomes[q.stage][choice];
 journal("年度调查",text);
 if(q.stage===0){
  q.choices.imageChoice=choice;s.relations=s.relations||{};
  if(choice===0){s.flags.y1InkBlock=10;s.relations.evelyn=Math.min(100,(s.relations.evelyn||0)+4);s.relations.toby=Math.min(100,(s.relations.toby||0)+4);}
  else if(choice===2){const r=roll('knowledge',6);if(r.ok){s.flags.y1InkBlock=15;s.relations.violet=Math.min(100,(s.relations.violet||0)+6);journal('东翼调查','你准确预判了第一道银墨喷溅的方向，维奥莱特难得认可地点了点头。');}else{s.flags.y1InkBlock=0;notify('预判失败 · 画灵提前扑出');}}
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
  },spots:[],exits:[{x:410,y:514,w:140,h:28,label:"返回主楼梯",to:"staircase"}]};
 }
 if(!SCENES.staircase.exits)SCENES.staircase.exits=[];
 if(!SCENES.staircase.exits.some(e=>e.to==="clocktower"))SCENES.staircase.exits.push({x:830,y:410,w:80,h:90,label:"钟楼旧门",to:"clocktower"});
 if(!ROUTES.staircase)ROUTES.staircase=[];
 if(!ROUTES.staircase.includes("clocktower"))ROUTES.staircase.push("clocktower");
 if(!ROUTES.clocktower)ROUTES.clocktower=["staircase"];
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
 make("astronomy","天文塔","天文塔 · 夜空观测台","星图铺在石桌上，远处的黑湖映着月光。",{x:410,y:514,w:140,h:28,label:"返回主楼梯",to:"staircase"});
 make("dungeon","地窖走廊","地窖 · 魔药储藏区","潮湿石墙上挂着药剂标签，空气里有草药与坩埚的气味。",{x:410,y:514,w:140,h:28,label:"返回主楼梯",to:"staircase"});
 addExit("hall","kitchen",820,430,90,85,"厨房入口");
 addExit("staircase","astronomy",650,410,90,90,"天文塔");
 addExit("staircase","dungeon",155,410,90,90,"地窖");
 const addSpot=(scene,id,label)=>{
  const sc=SCENES[scene];if(!sc||!Array.isArray(sc.spots)||sc.spots.some(x=>x.label===label))return;
  const p=scene==="clocktower"?[730,455]:scene==="duelroom"?[760,455]:[480,330];
  sc.spots.push({x:p[0],y:p[1],r:38,label,icon:"✦",show:()=>{const s=state();return !!s&&!(s.storylets&&s.storylets.seen&&s.storylets.seen[id])},fn:()=>{if(window.HWStorylets)window.HWStorylets.open(scene)}});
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
 const add=(scene,spot)=>{const sc=SCENES[scene];if(sc&&Array.isArray(sc.spots)&&!sc.spots.some(x=>x.label===spot.label))sc.spots.push(spot)};
 add("corridor",{x:480,y:250,r:40,label:"调查银墨画像",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===0&&!q.done},fn:action});
 add("staircase",{x:480,y:300,r:42,label:"观察列队巡逻",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===1&&!q.done},fn:action});
 add("clocktower",{x:480,y:350,r:45,label:"检查钟楼机关",icon:"⚙",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage>=2&&q.stage<=4&&!q.done},fn:action});
 add("corridor",{x:480,y:250,r:40,label:"与画像中的学徒告别",icon:"✦",show:()=>{const q=ensure();return !!q&&firstYear()&&q.stage===5&&!q.done},fn:action});
}
function openBook(){
 const q=ensure();if(!q)return;
 const s=state();
 /* 分阶段揭示：只写已经查到的现象，结局、执念真相、信物归属与画笔来历一律留到调查完成后，避免一进门就剧透。 */
 let html="<p class='lead'><b>第一学年年度事件：画像与钟楼的异变</b></p><p>入夜后，东翼走廊那幅古画总会渗出冰冷的银色墨迹。你隐约听说，深夜的石像与盔甲会自己列队走动，连钟楼的指针都不太对劲。事情的真相，得靠你一步步查出来。</p><div class='rule'></div><p><b>当前进度：</b>"+(q.done?"调查已完成":stageText())+"</p>";
 /* 已查到的线索随阶段推进逐条解锁；未推进前只留悬念 */
 const found=[
   "画像上渗出的银墨不像普通颜料，摸上去凉得像结了霜。",
   "午夜的主楼梯上，石像与盔甲果然在无声列队，像在重复某个很久以前的夜晚。",
   "钟楼的齿轮在倒着转。老校工说，上一次这样还是很多年前的一个雨夜。",
   "画像深处似乎困着一个建筑学徒的残影，他反复比划着一组齿轮的位置；你还找到半截刻着“L.A.”的古代画笔。",
   "齿轮归位后，画像里的残影安静了下来，像是终于等到了什么。"
 ];
 const shown=q.done?found.length:Math.max(0,Math.min(found.length,q.stage));
 if(shown>0){
  html+="<div class='rule'></div><p class='small' style='color:var(--gold)'>已经查到的事</p>";
  for(let i=0;i<shown;i++)html+="<p class='small'>· "+found[i]+"</p>";
 }
 if(q.done){
  html+="<div class='rule'></div><p style='color:#39734a'><b>✓ 调查完成</b></p><p class='small'>钟楼重新走时，画像里那位叫莱奥的学徒终于放下执念。但这件事只是一连串更大谜题的开头——顶部的「星穹主线」里还藏着六枚创始人信物，第一枚与钟楼有关，需要另行调查，不会随这次调查自动到手。</p><button class='btn sm' onclick='openSagaBook()'>查看星穹主线 →</button>";
 }else{
  html+="<p class='small'>调查按阶段逐步开放，不会占满每天的行动。画像与盔甲的夜间异象只在夜晚时段（宵禁后）才能调查；未到线索窗口时，你可以自由安排课程、兼职、社交与探索。当前阶段最早开放：第 "+(STAGE_EARLIEST[q.stage]||1)+" 天。请在校园里亲自寻找线索，不会自动传送到调查现场。</p><button class='btn sm' onclick='HWYearOne.go()'>查看路线提示</button>";
 }
 html+="<div class='rule'></div><button class='btn ghost sm' onclick='HWYearOne.sideStory()'>查看支线：《没有署名的日记》</button>";
 modal("第一学年主线",html);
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
 const originalChange=window.changeScene;if(typeof originalChange==="function")window.changeScene=function(id){if(id==="dorm")ensureRoommate();return originalChange.apply(this,arguments)};
 if(state()&&state().scene==="dorm")ensureRoommate();
 const btn=document.querySelector('button[onclick="openStoryBook()"]');
 if(btn){btn.textContent="调查手记";btn.title="查看年度调查进度与线索提示，不会自动传送"}
 const oldRender=window.renderBulletin;
  if(typeof oldRender==="function")window.renderBulletin=function(){oldRender.apply(this,arguments);const s=state(),q=ensure(),el=document.getElementById("bulletinTip");if(!s||!el||s.chapter<5||!firstYear())return;el.innerHTML="<b>年度主线《哭泣的银墨画像与钟楼异变》：</b>"+stageText()+" · <a href='#' onclick='HWYearOne.open();return false' style='color:#c9a227'>查看</a><br><span class='small'>支线《没有署名的日记》仍保留，可通过图书馆探索与旧日记章节继续。</span>";};
 window.openStoryBook=openBook;
}
window.HWYearOne={open:openBook,go,action,resolve,sideStory,ensureRoommate,bossBattle:startClockworkBattle,bossBattleResult,inkSpiritBattleResult,startInkSpiritBattle,armorBattle:startArmorBattle,armorBattleResult,progress:()=>{const q=ensure();return q?{stage:q.stage,done:q.done,bossDefeated:!!q.bossDefeated,gearAligned:!!q.gearAligned,armorPatrolDefeated:!!q.armorPatrolDefeated,inkSpiritsDefeated:!!q.inkSpiritsDefeated}:null},test:()=>!!(typeof SCENES!=="undefined"&&SCENES.clocktower&&SCENES.corridor&&SCENES.staircase&&SCENES.kitchen&&SCENES.astronomy&&SCENES.dungeon&&SCENES.duelroom&&typeof startBattle==="function"&&typeof ENEMIES!=="undefined"&&!!CARDS.bombarda&&typeof startBattle==="function")};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);else install();
})();