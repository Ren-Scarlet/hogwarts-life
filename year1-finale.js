/* 第一学年补完模块：画室联合遭遇、钟楼终局副本、分科考试与收尾记录 */
(function(){
"use strict";
if(window.__hwYearOneCompletionLoaded)return;
window.__hwYearOneCompletionLoaded=true;
const st=()=>typeof S!=="undefined"?S:null;
const day=()=>typeof yearDay==="function"?yearDay():(st()?((Number(st().day||1)-1)%16)+1:1);
const save=()=>{if(window.saveGame)window.saveGame();if(window.renderHUD)window.renderHUD()};
const journal=(a,b)=>{if(window.addJournal)window.addJournal(a,b)};
const toast=t=>{if(window.toast)window.toast(t)};
const modal=(a,b)=>{if(window.showModal)window.showModal(a,b)};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const roll=(stat,dc)=>{const s=st(),v=Number(s&&s.stats&&s.stats[stat]||0),die=1+Math.floor(Math.random()*20),total=die+Math.floor(v/8);return {die,total,stat:v,ok:total>=dc,dc};};
const names={magic:"魔咒",insight:"洞察",courage:"胆识",knowledge:"学识",charm:"交际"};
function checkHtml(r){return "<p><b>"+names[r.key]+"检定：</b>D20 "+r.die+" + 属性修正 "+Math.floor(r.stat/8)+" = <b>"+r.total+"</b> / DC "+r.dc+" · "+(r.ok?"成功":"失败")+"</p>"}
function complete(a,text,fx){if(typeof completeAction==="function")completeAction(a,{text,fx:fx||[],silent:true});else{journal("第一学年",text);if(window.spendTime)window.spendTime(1);save()}}
function action(id,n,desc){return {id:"y1_extra_"+id,n:n,i:"✦",place:id==="studio"?"portrait_studio":id==="final_dungeon"?"clocktower":"classroom",d:desc,fx:[],yearOneExtra:id};}
function installScenes(){
 if(typeof SCENES==="undefined")return;
 if(!SCENES.portrait_studio)SCENES.portrait_studio={name:"东翼废弃画室",spawn:{x:480,y:470},hint:"画架上残留银墨 · 夜间进入画室调查",text:"画室里堆满蒙尘的画框。墙面上的银墨像活物一样缓缓移动，几幅未完成的肖像都朝着同一个方向。",bounds:{x0:35,y0:90,x1:925,y1:550},walls:[],lights:[{x:480,y:280,r:190}],draw:function(c,t){c.fillStyle="#211f2a";c.fillRect(0,90,960,460);for(let i=0;i<5;i++){const x=110+i*185;c.fillStyle="#604b38";c.fillRect(x,150,115,190);c.strokeStyle="#b8892b";c.lineWidth=5;c.strokeRect(x,150,115,190);c.fillStyle="rgba(180,210,225,.18)";c.fillRect(x+8,158,99,174);c.strokeStyle="rgba(190,220,235,"+(.25+.25*Math.sin(t*2+i))+")";c.lineWidth=2;c.beginPath();c.moveTo(x+24,220);c.bezierCurveTo(x+70,180,x+50,280,x+90,245);c.stroke()}c.fillStyle="#d8c79f";c.font="18px Georgia";c.textAlign="center";c.fillText("东翼 · 旧画室",480,125)},spots:[],exits:[{x:405,y:514,w:150,h:28,label:"返回画像走廊",to:"corridor"}]};
 const corridor=SCENES.corridor;if(corridor){corridor.exits=corridor.exits||[];if(!corridor.exits.some(e=>e.to==="portrait_studio"))corridor.exits.push({x:835,y:190,w:80,h:80,label:"东翼废弃画室",to:"portrait_studio"});}
 if(typeof ROUTES!=="undefined"){ROUTES.portrait_studio=ROUTES.portrait_studio||["corridor"];ROUTES.corridor=ROUTES.corridor||[];if(!ROUTES.corridor.includes("portrait_studio"))ROUTES.corridor.push("portrait_studio");}
}
installScenes();

/* 画室联合遭遇与终局副本使用独立敌人类型，避免污染A线原有Boss结果回调。 */
if(typeof ENEMIES!=="undefined"){
 ENEMIES.year1_patrol_knight_1={n:"第一副活化白银盔甲",hp:25,moves:[{t:"attack",v:6},{t:"defend",v:5},{t:"attack",v:7}]};
 ENEMIES.year1_patrol_knight_2={n:"第二副活化白银盔甲",hp:29,moves:[{t:"attack",v:7},{t:"charge"},{t:"attack",v:8}]};
 ENEMIES.year1_patrol_knight_3={n:"第三副活化白银盔甲",hp:32,moves:[{t:"defend",v:8},{t:"attack",v:9},{t:"charge"}]};
 ENEMIES.year1_patrol_knight_4={n:"队长级白银盔甲",hp:38,moves:[{t:"attack",v:10},{t:"charge"},{t:"attack",v:12}]};
 ENEMIES.year1_ink_aberration={n:"暴走银墨画灵",hp:66,moves:[{t:"attack",v:9},{t:"charge"},{t:"attack",v:13},{t:"defend",v:7}]};
 ENEMIES.year1_silver_sentinel={n:"银甲守卫",hp:78,moves:[{t:"attack",v:10},{t:"defend",v:10},{t:"charge"},{t:"attack",v:14}]};
 ENEMIES.year1_cornish_pixies={n:"康沃尔郡小精灵群",hp:58,moves:[{t:"attack",v:8},{t:"attack",v:11},{t:"charge"},{t:"defend",v:5}]};
 ENEMIES.year1_clock_guard={n:"钟楼齿轮守卫",hp:82,moves:[{t:"attack",v:12},{t:"charge"},{t:"defend",v:12},{t:"attack",v:16}]};
 ENEMIES.year1_final_automaton={n:"钟楼机械齿轮偶 · 核心形态",hp:118,moves:[{t:"attack",v:13},{t:"charge"},{t:"attack",v:17},{t:"defend",v:10}]};
}

/* 追加到原课表末尾，不覆盖原有课程与自由行动。 */
const baseSchedule=window.todaySchedule;
window.todaySchedule=function(){
 const sEarly=st();
 /* 暑假：主线未更新，只给自由活动日程，不重复排第一学年的必修课与剧情事件。
    属性成长由 core-data.js 的 mod() 冻结，睡觉由 checkEnding 走假期循环。 */
 if(sEarly&&sEarly.flags&&sEarly.flags.holiday){
   const free=typeof WEEKEND_SCHEDULE!=="undefined"?WEEKEND_SCHEDULE.map(a=>a.slice()):[[],[],[],[],[]];
   const extra=typeof makeExtraActions==="function"?makeExtraActions:null;
   for(let p=0;p<5;p++){free[p]=free[p]||[];if(extra)free[p]=free[p].concat(extra(p)||[])}
   return free;
 }
 const out=baseSchedule.apply(this,arguments),s=sEarly;if(!s||!out||!Array.isArray(out)||Number(s.year||1)!==1)return out;
 const d=day();out[4]=out[4]||[];out[3]=out[3]||[];
 if(d>=9&&!s.flags.clock_bird_repaired&&!s.flags.year1CopperBirdRepaired&&!out[3].some(x=>x.yearOneEvent==="copper_bird"))out[3].push({id:"y1_copper_bird_repair",n:"发条铜鸟 · 零件搜集与修复",i:"⚙",place:"clocktower",d:"搜集铜羽、发条弹簧与定位销，修复铜鸟",fx:[],yearOneEvent:"copper_bird"});
 if(d>=(window.HWCalendar?window.HWCalendar.YEAR_DAYS-2:53)&&!s.flags.year1ExamInteractiveDone&&!out[3].some(x=>x.yearOneEvent==="exams"))out[3].push({id:"y1_exam_interactive",n:"第一学年期末考试",i:"✎",place:"classroom",d:"完成魔咒、变形、魔药与魔法史四科考试",fx:[],yearOneEvent:"exams"});
 if(d>=2&&!s.flags.year1BasicSpellsUnlocked&&!out[3].some(x=>x.yearOneExtra==="spell_retake"))out[3].push({id:"y1_spell_retake",n:"魔咒基础理论补习",i:"✦",place:"classroom",d:"重新练习羽毛咒，掌握昏昏倒地与荧光闪烁",fx:[],subject:"charms",yearOneExtra:"spell_retake"});
 if(d>=3&&!s.flags.year1FlightLessonDone&&!out[3].some(x=>x.yearOneExtra==="flight_retake"))out[3].push({id:"y1_flight_retake",n:"飞行课补训",i:"⚡",place:"quidditch",d:"重新练习起飞、绕桩与降落",fx:[],yearOneExtra:"flight_retake"});
 if(d>=7&&s.flags.year1BrushAnalyzed&&!s.flags.year1StudioDone&&!out[4].some(x=>x.yearOneExtra==="studio"))
  out[4].push(action("studio","东翼画室 · 暴走画灵与银甲守卫","追查银墨画笔的来源，面对画灵与守卫的联合袭击"));
 if(d>=13&&s.hwYearOneMain&&s.hwYearOneMain.stage>=4&&s.hwYearOneMain.gearAligned&&!s.flags.year1FinalDungeonDone&&!out[4].some(x=>x.yearOneExtra==="final_dungeon"))
  out[4].push(action("final_dungeon",s.flags.year1DungeonStage?"继续钟楼终局行动":"钟楼终局副本 · 夜间潜入","潜行穿过钟楼外围、击退小精灵与银甲守卫，进入核心平台"));
 return out;
};

let currentAction=null,combat=null,exam=null;
function studioStart(a){
 const s=st();if(!s)return;currentAction=a;
 if(s.scene!=="portrait_studio"){const p=typeof route==="function"?route(s.scene,"portrait_studio"):["portrait_studio"];modal("前往东翼画室","<p class='lead'>联合遭遇只能在东翼废弃画室开始。请沿画像走廊东侧的门步行前往，不会自动传送。</p><p class='small'>路线："+p.map(id=>(SCENES[id]&&SCENES[id].name)||id).join(" → ")+"</p>");return}
 if(s.flags.year1StudioDone){modal("东翼画室","<p class='lead'>画室已经恢复平静。联合遭遇记录在你的调查手记中。</p>");return}
 if(!s.flags.year1BrushAnalyzed){modal("线索尚未齐备","<p class='lead'>先在图书馆分析半截古代画笔，确认 L.A. 的身份，再回来调查画室。</p>");return}
 const mq=s.hwYearOneMain;if(!mq||Number(mq.stage)<3){modal("线索尚未齐备","<p class='lead'>先在图书馆记录与钟楼图纸里确认莱奥的执念，再来这间画室。画框上的留言现在还不会回应你。</p>");return}
 s.flags.year1StudioStage=0;combat={type:"studio",stage:0};
 modal("东翼画室 · 银墨暴走","<p class='lead'>借着图书馆记录与钟楼图纸的线索，你们终于找进东翼最深处那间一直上锁的旧画室。正墙挂着一幅半成品油画，画中只勾勒出一个穿学徒袍的背影，静静面向远处的钟楼轮廓。少年不曾转头，也不曾开口；唯有画布下方一圈微弱呼吸般的银墨边缘，浮现出一行转瞬即逝的古老字迹——「请让钟声继续向前」。</p><p>正当你们试图走近，画灵残余的守卫力量骤然暴走；门外也响起急促而沉稳的皮鞋声。三年级级长格温·马科托举着魔杖挡在门口，看清屋里的瞬间脚步顿住了。</p><p>格温压低声音：「伊芙琳、维奥莱特、托比，还有你——东翼入夜后不许逗留，规矩我说过不止一次。可这间屋子里怎么会有……」伊芙琳挡在画框前：「画里的人不是坏人，是当年修钟楼的学徒莱奥！他在等钟声恢复正常！」维奥莱特指着地面：「学姐，看看地上吧。这不是普通的涂鸦颜料。」格温将魔杖光芒压低，看清那摊泛着冷光的银色液体后，眉头猛地锁紧：「……秘银修复墨水。高年级交接的旧笔记里只提过一次，这是四百年前用来修补城堡画框与石壁的禁封媒材，一旦连同执念封进画布，就会像这样往外渗透。退后，画里的保护残影要扑过来了！」</p><button class='choice' onclick='HWYearOneCompletion.studioChoice(0)'>联手压制守卫：请格温守住门口，我们解决残影</button><button class='choice' onclick='HWYearOneCompletion.studioChoice(1)'>先提醒同伴避开画布本体，集中击碎画框外的银墨凝结</button>");
}
function beginBattle(kind){if(typeof startBattle!=="function"){toast("战斗系统暂不可用");return}startBattle(kind)}
function studioChoice(i){
 const s=st();if(!s)return;s.relations=s.relations||{};s.relations.gwen=Math.min(100,(s.relations.gwen||0)+6);
 if(i===1){const r=roll('knowledge',7);if(r.ok){s.flags.y1StudioBlock=15;s.stats.knowledge=clamp(Number(s.stats.knowledge||0)+1,0,100);toast('点明要害 · 同伴获得掩护');}else{s.flags.y1StudioBlock=0;toast('银墨提前化作黑影扑来');}}
 else s.flags.y1StudioBlock=10;
 save();studioBattle();
}
function studioBattle(){beginBattle("year1_ink_aberration");const s=st();if(typeof battle!=="undefined"&&battle&&battle.me){battle.me.block=(Number(battle.me.block)||0)+(Number(s&&s.flags&&s.flags.y1StudioBlock)||0);if(typeof renderBattle==="function")renderBattle();}if(s)s.flags.y1StudioBlock=0;}
function showStealthOptions(){
 const s=st(),p=s&&s.flags.year1Stealth;if(!s||!p)return;
 const opts=stealthOptions[p.step];if(!opts)return;
 const intro=p.step===0?"第13天的夜风刮得窗户格格作响。你和伊芙琳、维奥莱特、托比趁夜色溜到钟楼厚重的橡木门前，利用一路摸清的密道躲开外围封锁。门缝里不断溢出失控的冷风和银白光屑。伊芙琳拔出魔杖深吸一口气：「别让它们吵醒外面的教授和工程队！」维奥莱特压低声音：「跟紧我，注意巡逻盔甲的换岗间隔。」先选择绕开巡逻的方式。":p.step===1?"你们沿窄梯向上，头顶铜钟突然发出一声闷响。维奥莱特贴紧冰冷石壁：「就知道没这么容易上去。托比殿后，用照明咒晃它们的眼睛！」前方的通道出现新的障碍。":"顶层机房像一座活过来的黄铜森林，几十个一人多高的齿轮逆时针疯狂空转。托比紧紧攥着衣袋里备好的魔药，大声压过风声：「小心脚下！掉进齿轮缝里可不是进校医院能解决的！」你们继续深入，前方出现最后的障碍。";
 modal("钟楼外围 · 潜入 "+(p.step+1)+"/3","<p class='lead'>"+intro+"</p><p class='small'>每一步都要屏息拿捏分寸，稍有差错便会惊动巡逻的人，但仍能重整旗鼓再来。</p>"+opts.map((o,i)=>"<button class='choice' onclick='HWYearOneCompletion.stealthChoice("+i+")'>"+o.label+"<span class='small'>"+o.hint+"</span></button>").join(""));
}
function dungeonStart(a){
 const s=st();if(!s)return;currentAction=a;
 if(s.scene!=="clocktower"){const p=typeof route==="function"?route(s.scene,"clocktower"):["clocktower"];modal("前往钟楼内部","<p class='lead'>夜间终局行动必须从钟楼内部开始。请先步行前往钟楼旧门，再进入齿轮平台。</p><p class='small'>路线："+p.map(id=>(SCENES[id]&&SCENES[id].name)||id).join(" → ")+"</p>");return}
 const mainq=s.hwYearOneMain;
 if(!mainq||mainq.stage<4||!mainq.gearAligned){modal("终局行动尚未开放","<p class='lead'>先完成钟楼调查与主齿轮定位，再进入夜间终局副本。</p>");return}
 const stage=Number(s.flags.year1DungeonStage)||0;
 if(s.flags.year1FinalDungeonDone){modal("钟楼终局行动","<p class='lead'>钟楼核心已修复，终局行动完成。</p>");return}
 combat={type:"dungeon",stage:stage};
 if(stage===0){
  if(!s.flags.year1DungeonStarted){s.flags.year1Stealth={step:0,alarm:0,success:0};s.flags.year1DungeonStarted=true;}
  showStealthOptions();
 }
 else if(stage===1){beginBattle("year1_cornish_pixies");applyDungeonTactic();}
 else if(stage===2)beginBattle("year1_clock_guard");
 else if(stage===3){s.flags.year1ClockworkBattle=true;beginBattle("year1_final_automaton");}
 else modal("钟楼终局行动","<p class='lead'>潜入记录异常，请重新开始本阶段。</p><button class='choice' onclick='HWYearOneCompletion.retryDungeon()'>重新尝试</button>");
}
const stealthOptions=[
 [{label:"沿着排水槽攀上外墙",hint:"胆识检定 · DC 14",stat:"courage",dc:14},{label:"观察盔甲巡逻间隔，从换岗空隙通过",hint:"洞察检定 · DC 13",stat:"insight",dc:13},{label:"用荧光闪烁引开远处巡逻者",hint:"魔咒检定 · DC 15",stat:"magic",dc:15}],
 [{label:"用驱逐咒把小精灵引向空齿轮井",hint:"魔咒检定 · DC 15",stat:"magic",dc:15},{label:"压低身形，贴着齿轮阴影移动",hint:"洞察检定 · DC 14",stat:"insight",dc:14},{label:"让伙伴制造声响吸引小精灵",hint:"交际检定 · DC 15",stat:"charm",dc:15}],
 [{label:"按旧图纸依次拨动锁扣",hint:"学识检定 · DC 14",stat:"knowledge",dc:14},{label:"用修复如初校准断裂的定位销",hint:"魔咒检定 · DC 15",stat:"magic",dc:15},{label:"与伙伴同时压住两侧机关",hint:"交际检定 · DC 14",stat:"charm",dc:14}]
];
function stealthChoice(i){
 const s=st(),p=s&&s.flags.year1Stealth;if(!s||!p)return;
 const opts=stealthOptions[p.step];if(!opts||!opts[i])return;
 const o=opts[i],r=roll(o.stat,o.dc);r.key=o.stat;
 if(r.ok){p.success++;toast("潜入成功 · 没有惊动守卫")}else{p.alarm++;s.stats.energy=clamp(Number(s.stats.energy||0)-5,0,100);toast("潜入失误 · 警戒 +1，体力 -5")}
 p.step++;save();
 const result=checkHtml(r)+(r.ok?"<p class='lead'>你们抓住空隙，顺利通过这一段。</p>":"<p class='lead'>金属碰撞声在塔内回荡。巡逻守卫被惊动，但伙伴及时掩护，你们仍然抵达下一处通道。</p>");
 if(p.step<3){modal("潜入进度 · "+p.step+"/3",result+"<div class='rule'></div>"+stealthOptions[p.step].map((x,j)=>"<button class='choice' onclick='HWYearOneCompletion.stealthChoice("+j+")'>"+x.label+"<span class='small'>"+x.hint+"</span></button>").join(""));return}
 s.flags.year1DungeonStage=1;
 const bonus=p.success===3?"完美潜入：下一战开始时获得战术优势。":p.alarm>=2?"警报大作：守卫已做好准备。":"潜入完成：你们抵达钟楼内环。";
 s.flags.year1DungeonBonus=p.success===3;s.flags.year1DungeonAlarm=p.alarm;s.flags.year1DungeonTacticApplied=false;
 journal("钟楼终局潜入","潜入成功 "+p.success+"/3，警戒 "+p.alarm+"。"+bonus);
 save();
 modal("抵达钟楼内环",result+"<p class='lead'>"+bonus+"</p><button class='choice' onclick='HWYearOneCompletion.startNextDungeonBattle()'>进入齿轮廊 · 清除康沃尔郡小精灵</button>");
}
function applyDungeonTactic(){const s=st();if(!s||!battle||s.flags.year1DungeonTacticApplied)return;if(s.flags.year1DungeonBonus){battle.me.block+=10;blog("完美潜入：你们抢占高处，首轮获得 10 点护盾。",true)}else if(Number(s.flags.year1DungeonAlarm)>=2){battle.enemy.block+=8;blog("警报大作：守卫已有准备，敌方获得 8 点护盾。",true)}s.flags.year1DungeonTacticApplied=true;if(typeof renderBattle==="function")renderBattle()}
function startNextDungeonBattle(){const s=st();if(!s)return;combat={type:"dungeon",stage:Number(s.flags.year1DungeonStage)||1};s.flags.year1DungeonTacticApplied=false;beginBattle("year1_cornish_pixies");applyDungeonTactic()}
function onBattleFinished(kind,won){
 const s=st();if(!s)return;
 if(/^year1_patrol_knight_[1-4]$/.test(kind)){
  if(!won){if(window.HWYearOne&&window.HWYearOne.armorBattleResult)window.HWYearOne.armorBattleResult(false);return}
  const q=s.hwYearOneMain||(s.hwYearOneMain={});q.armorWave=(Number(q.armorWave)||0)+1;
  if(q.armorWave<4){toast("第 "+q.armorWave+" 副盔甲已缴械 · 还有 "+(4-q.armorWave)+" 副");beginBattle("year1_patrol_knight_"+(q.armorWave+1));return}
  if(window.HWYearOne&&window.HWYearOne.armorBattleResult)window.HWYearOne.armorBattleResult(true);
  toast("四副活化白银盔甲已逐一击退");return;
 }
 if(!combat)return;
 if(combat.type==="studio"){
  if(!won){toast("画室战斗失败 · 可以恢复后重新调查");combat=null;currentAction=null;return}
  if(combat.stage===0){combat.stage=1;toast("画灵被击退！操纵银甲的墨线暴露了");beginBattle("year1_silver_sentinel");return}
  s.flags.year1StudioDone=true;s.flags.year1StudioStage=2;s.flags.year1StudioReward=true;
  s.stats.points=Number(s.stats.points||0)+12;s.stats.knowledge=clamp(Number(s.stats.knowledge||0)+4,0,100);
  s.items=s.items||[];if(!s.items.includes("银墨画室封印碎片"))s.items.push("银墨画室封印碎片");
  journal("东翼画室联合遭遇","你先击退暴走画灵，再拆除银甲守卫胸口的银墨操纵符文。两者并非独立作乱，而是被同一枚旧封印牵引。画框上那行「请让钟声继续向前」微微亮了一瞬，重归寂静。你取得银墨画室封印碎片。格温收起魔杖，从耳后取下银色金属发夹轻轻揉了揉紧绷发酸的后颈，沉默两秒后把发夹重新一丝不苟卡回耳后，恢复冷硬语气：「既然你们已经查到学徒莱奥的名字，我这次破例不立刻上报副校长。但听清楚——一年级生解决不了几百年前失控的魔法，再敢冒失冲进危险地方，扣分没商量。钟楼机关白天合法去查，我不会给你们任何捷径。」");
  complete(currentAction,"东翼画室联合遭遇完成：暴走画灵与银甲守卫均已击败。获得银墨画室封印碎片、学识 +4、学院分 +12。",[]);
  toast("东翼联合遭遇完成");combat=null;currentAction=null;return;
 }
 if(combat.type==="dungeon"){
  if(!won){toast("终局副本战斗失败 · 可以恢复后继续当前阶段");return}
  if(combat.stage===1){s.flags.year1DungeonStage=2;journal("钟楼终局","康沃尔郡小精灵被驱散，齿轮廊重新畅通。");combat.stage=2;beginBattle("year1_clock_guard");return}
  if(combat.stage===2){s.flags.year1DungeonStage=3;journal("钟楼终局","银甲守卫的武器被缴械，核心平台入口打开。");combat.stage=3;s.flags.year1ClockworkBattle=true;beginBattle("year1_final_automaton");return}
  if(combat.stage===3){
   if(s.hwYearOneMain&&s.hwYearOneMain.bossDefeated)s.flags.year1ClockworkBattle=false;
   else if(window.HWYearOne&&window.HWYearOne.bossBattleResult)window.HWYearOne.bossBattleResult(true);
   s.flags.year1FinalDungeonDone=true;s.flags.year1DungeonStage=4;s.flags.year1ClocktowerFixed=true;
   s.stats.points=Number(s.stats.points||0)+20;s.stats.fame=clamp(Number(s.stats.fame||0)+4,0,100);
   s.items=s.items||[];if(!s.items.includes("钟楼修复者徽记"))s.items.push("钟楼修复者徽记");
   journal("钟楼终局副本","你击败核心形态机械齿轮偶，先用昏昏倒地打断蓄力，再以霹雳爆炸命中暴露核心。钟楼的主轴恢复正常，莱奥留下的最后一段银墨记忆消散。");
   const a=currentAction;complete(a,"钟楼终局副本通关：潜行 3 段、康沃尔郡小精灵、银甲守卫与机械齿轮偶均已完成。学院分 +20，名气 +4，获得钟楼修复者徽记。",[]);
   modal("第一学年 · 钟楼终局","<div style='text-align:center;padding:12px;border:1px solid #b8892b;background:linear-gradient(135deg,#f3e6c8,#d8c59a)'><div style='font-size:42px'>⚙ ✦ ⚙</div><h2 style='color:#6b4a26'>钟声继续向前</h2><p>齿轮停止逆转，铜鸟掠过表盘。画中的少年向你与伙伴们点头，银墨像晨雾一样散去。</p><p style='font-size:12px'>钟楼修复者 · 第一学年终局纪念</p></div><p class='lead'>你完成了第一学年钟楼危机的最终行动。</p>");
   combat=null;currentAction=null;save();return;
  }
 }
}
const oldFinish=window.battleFinish;
if(typeof oldFinish==="function")window.battleFinish=function(){
 const kind=typeof battle!=="undefined"&&battle?battle.kind:"";
 const won=!!(typeof battle!=="undefined"&&battle&&battle.win);
 const ours=["year1_patrol_knight_1","year1_patrol_knight_2","year1_patrol_knight_3","year1_patrol_knight_4","year1_ink_aberration","year1_silver_sentinel","year1_cornish_pixies","year1_clock_guard","year1_final_automaton"].includes(kind);
 const res=oldFinish.apply(this,arguments);
 if(ours)onBattleFinished(kind,won);
 return res;
};



let flight=null;
const flightTasks=[
 {title:"起飞与悬停",q:"霍琦夫人吹响哨子。扫帚开始轻微颤动，你要如何起飞？",opts:["握稳扫帚，明确喊出“上”，再控制重心","立刻猛蹬地面并向前扑","连续挥动手臂保持平衡"],correct:0,stat:"courage",dc:13},
 {title:"低空绕桩",q:"前方三根标杆组成狭窄路线。你要如何通过？",opts:["只顾加速，最后一刻急转","提前观察间距，轻微倾斜扫帚逐个绕过","闭眼直冲，相信扫帚会自己转弯"],correct:1,stat:"insight",dc:14},
 {title:"减速与着陆",q:"终点线前有一名同学横穿场地。你应该？",opts:["继续高速冲线","猛拉扫帚尾端，突然急停","收紧重心，逐渐减速并选择空旷落点"],correct:2,stat:"courage",dc:14}
];
function flightStart(a){
 const s=st();if(!s)return;currentAction=a;
 if(s.scene!=="quidditch"){const p=typeof route==="function"?route(s.scene,"quidditch"):["quidditch"];modal("前往魁地奇球场","<p class='lead'>飞行课必须在球场进行。请沿城堡道路步行前往魁地奇球场，不会自动传送。</p><p class='small'>路线："+p.map(id=>(SCENES[id]&&SCENES[id].name)||id).join(" → ")+"</p>");return}
 flight={step:0,success:0};
 showFlightStep();
}
function showFlightStep(feedback){
 const t=flightTasks[flight.step];
 var flightIntro="";
 if(flight.step===0&&!feedback){try{if(typeof window.HWClassDialogue!=="undefined"&&window.HWClassDialogue.quick){var ft=window.HWClassDialogue.quick("flight");if(ft)flightIntro="<p class='small' style='line-height:1.8'>"+ft+"</p>"}}catch(e){HWSoft.warn("year1-finale",e)}}
 modal("飞行课 · "+t.title,"<p class='lead'>"+t.q+"</p>"+flightIntro+(feedback||"")+"<div class='rule'></div>"+t.opts.map((x,i)=>"<button class='choice' onclick='HWYearOneCompletion.answerFlight("+i+")'>"+x+"</button>").join("")+"<p class='small'>训练 "+(flight.step+1)+"/3 · 成功 "+flight.success+" 次</p>");
}
function answerFlight(i){
 const s=st();if(!s||!flight)return;const t=flightTasks[flight.step],r=roll(t.stat,t.dc);r.key=t.stat;const correct=i===t.correct;
 if(correct&&r.ok)flight.success++;
 else{s.stats.energy=clamp(Number(s.stats.energy||0)-3,0,100)}
 const feedback=checkHtml(r)+(correct&&r.ok?"<p class='lead'>动作正确，扫帚保持稳定。</p>":!correct?"<p class='lead'>动作选择不当，扫帚偏离了飞行路线。</p>":"<p class='lead'>判断方向正确，但控制不够稳定，扫帚擦过标杆。</p>");
 flight.step++;
 if(flight.step<3){showFlightStep(feedback);return}
 const passed=flight.success>=2;
 if(passed){s.flags.year1FlightLessonDone=true;s.flags.year1FlightLicense=true;s.stats.courage=clamp(Number(s.stats.courage||0)+4,0,100);s.stats.insight=clamp(Number(s.stats.insight||0)+2,0,100);s.items=s.items||[];if(!s.items.includes("飞行课合格记录"))s.items.push("飞行课合格记录")}
 journal("飞行课",passed?"你完成了起飞、低空绕桩与安全着陆，霍琦夫人认可了你的控制能力。":"你完成了飞行训练，但仍需要更多练习。");
 complete(currentAction,passed?"飞行课合格：起飞、绕桩与安全着陆均已掌握。勇气 +4，洞察 +2，获得飞行课合格记录。":"飞行课暂未合格：成功 "+flight.success+"/3。体力已因失误消耗，可在后续时段重新补训。",[]);
 flight=null;currentAction=null;modal("飞行课 · 训练结果",passed?"<p class='lead'>霍琦夫人满意地点头：“不错，记住，飞得快不如飞得稳。”你获得了飞行课合格记录。</p>":"<p class='lead'>霍琦夫人让你先休息：“别急着证明自己。等准备好了，再来完成训练。”你可以在后续时段补训。</p>");
}

function copperBirdStart(a){
 const s=st();if(!s)return;currentAction=a;
 if(s.scene!=="clocktower"){const p=typeof route==="function"?route(s.scene,"clocktower"):["clocktower"];modal("寻找发条铜鸟","<p class='lead'>铜鸟零件藏在钟楼塔梯间。请先步行进入钟楼内部，再开始搜索。</p><p class='small'>路线："+p.map(id=>(SCENES[id]&&SCENES[id].name)||id).join(" → ")+"</p>");return}
 if(s.flags.clock_bird_repaired){modal("发条铜鸟","<p class='lead'>铜鸟已经修复。它停在钟楼表盘边缘，翅片指向主齿轮的定位槽。</p>");return}
 s.flags.year1CopperParts=s.flags.year1CopperParts||[];
 const parts=[{id:"wing",name:"铜羽翼片",desc:"表盘边缘卡着一片刻有狮子纹章的铜羽。",opts:[["观察银墨刮痕","insight",13],["徒手取出卡住的铜片","courage",15],["对照工匠图纸","knowledge",14]]},{id:"spring",name:"发条弹簧",desc:"齿轮箱深处传来微弱的弹跳声，弹簧可能卡在夹层。",opts:[["拆开齿轮箱外壳","knowledge",15],["用荧光闪烁定位弹簧","magic",14],["听声音判断弹跳位置","insight",14]]},{id:"pin",name:"定位销",desc:"一枚细小定位销被逆转的齿轮挤进了石缝。",opts:[["用魔杖稳定石缝","magic",14],["按图纸推算齿位","knowledge",13],["快速伸手取出定位销","courage",15]]}];
 const next=parts.find(p=>!s.flags.year1CopperParts.includes(p.id));
 if(!next){modal("发条铜鸟 · 修复","<p class='lead'>三件零件已经集齐。铜鸟的发条、定位销与铜羽都能重新安装。</p><button class='choice' onclick='HWYearOneCompletion.repairCopperBird(0)'>先安装发条，再固定定位销，最后装上铜羽</button><button class='choice' onclick='HWYearOneCompletion.repairCopperBird(1)'>先装铜羽，再强行压入发条</button><button class='choice' onclick='HWYearOneCompletion.repairCopperBird(2)'>先固定定位销，再倒转发条</button>");return}
 modal("寻找发条铜鸟 · "+(s.flags.year1CopperParts.length+1)+"/3","<p class='lead'>"+next.desc+"</p>"+next.opts.map((o,i)=>"<button class='choice' onclick='HWYearOneCompletion.searchCopperBird("+i+")'>"+o[0]+"<span class='small'>"+names[o[1]]+"检定 · DC "+o[2]+"</span></button>").join(""));
}
function searchCopperBird(i){
 const s=st();if(!s)return;const parts=[{id:"wing",name:"铜羽翼片",desc:"表盘边缘卡着一片刻有狮子纹章的铜羽。",opts:[["观察银墨刮痕","insight",13],["徒手取出卡住的铜片","courage",15],["对照工匠图纸","knowledge",14]]},{id:"spring",name:"发条弹簧",desc:"齿轮箱深处传来微弱的弹跳声，弹簧可能卡在夹层。",opts:[["拆开齿轮箱外壳","knowledge",15],["用荧光闪烁定位弹簧","magic",14],["听声音判断弹跳位置","insight",14]]},{id:"pin",name:"定位销",desc:"一枚细小定位销被逆转的齿轮挤进了石缝。",opts:[["用魔杖稳定石缝","magic",14],["按图纸推算齿位","knowledge",13],["快速伸手取出定位销","courage",15]]}];
 const next=parts.find(p=>!s.flags.year1CopperParts.includes(p.id));if(!next||!next.opts[i])return;
 const o=next.opts[i],r=roll(o[1],o[2]);r.key=o[1];
 if(!r.ok){s.stats.energy=clamp(Number(s.stats.energy||0)-4,0,100);save();modal("零件暂时取不出来",checkHtml(r)+"<p class='lead'>齿轮突然逆转，你被迫松手，体力 -4。零件还在原处，可以重新尝试。</p><button class='choice' onclick='HWYearOneCompletion.searchAgainCopperBird()'>重新检查零件</button>");return}
 s.flags.year1CopperParts.push(next.id);s.items=s.items||[];if(!s.items.includes(next.name))s.items.push(next.name);
 journal("发条铜鸟", "找到零件："+next.name+"。");save();
 if(s.flags.year1CopperParts.length===3){modal("三件零件集齐",checkHtml(r)+"<p class='lead'>铜羽、发条弹簧与定位销都已找到。正好在旁研究齿轮的菲比凑过脑袋帮你递工具：「小心点啊，别蛮力压，发条和定位销顺序反了会直接卡死的！」</p><button class='choice' onclick='HWYearOneCompletion.repairCopperBird(0)'>开始修复</button>");return}
 modal("找到零件："+next.name,checkHtml(r)+"<p class='lead'>还需要找到另外两件零件。</p><button class='choice' onclick='HWYearOneCompletion.searchAgainCopperBird()'>继续搜索</button>");
}
function searchAgainCopperBird(){copperBirdStart(currentAction)}
function repairCopperBird(choice){
 const s=st();if(!s||!Array.isArray(s.flags.year1CopperParts)||s.flags.year1CopperParts.length<3)return;
 if(choice!==0){s.stats.energy=clamp(Number(s.stats.energy||0)-3,0,100);save();modal("齿轮卡住了","<p class='lead'>安装顺序不正确，铜鸟的齿轮卡死。你损失了 3 点体力，但零件没有损坏，可以重新调整。</p><button class='choice' onclick='HWYearOneCompletion.repairCopperBird(0)'>按正确顺序重新安装</button>");return}
 s.flags.clock_bird_repaired=true;s.flags.year1CopperBirdVisited=true;s.flags.year1CopperBirdRepaired=true;
 s.items=s.items||[];if(!s.items.includes("修复的发条铜鸟"))s.items.push("修复的发条铜鸟");
 s.clues=Array.isArray(s.clues)?s.clues:[];if(!s.clues.includes("clock_bird"))s.clues.push("clock_bird");
 s.stats.knowledge=clamp(Number(s.stats.knowledge||0)+4,0,100);s.stats.points=Number(s.stats.points||0)+5;
 journal("发条铜鸟","你先安装发条，再固定定位销，最后装上铜羽。铜鸟重新振翅，飞向钟楼表盘并指出主齿轮的正确定位槽。");
 complete(currentAction,"修复发条铜鸟：集齐铜羽、发条弹簧与定位销，解锁钟楼校准提示。学识 +4，学院分 +5。",[]);
 currentAction=null;modal("发条铜鸟修复完成","<div style='text-align:center;font-size:42px'>🕊 ⚙</div><p class='lead'>铜鸟振翅飞上表盘。它的喙轻轻啄向主齿轮旁的定位槽——你终于知道钟楼为何会逆转。</p>");
}

/* 魔法史不再只有一道题：按存档种子稳定抽一题，同一天重考不会被随机刷分。
   题库都围绕宾斯教授讲过的妖精叛乱年代线，答案与选项一一对应。 */
const HISTORY_QUESTIONS=[
 {q:"档案记载妖精叛乱在1612年爆发，之后应先查找哪一年事件？",opts:["1616年叛乱平息","1614年霍格莫德战役","1601年魔杖改革"],ok:1,why:"1614 年霍格莫德战役紧接 1612 年爆发，1616 年才最终平息。"},
 {q:"宾斯教授要求你按年代排序，哪一份档案应该排在最后？",opts:["霍格莫德战役（1614）","巫师议会谈判（1615）","叛乱正式平息（1616）"],ok:2,why:"谈判在 1615 年，新的权利条款到 1616 年才生效，平息档案排最后。"},
 {q:"妖精叛乱期间，古灵阁与巫师议会的关系恶化，直接引发了什么？",opts:["霍格莫德附近的叛乱力量集结","霍格沃茨建校","魔杖芯材质改革"],ok:0,why:"关系恶化后，叛乱力量在霍格莫德附近集结，随后才有谈判与平息。"},
 {q:"叛乱平息后，哪一份档案记录了新条款的生效？",opts:["1612 年叛乱爆发","1616 年叛乱正式平息","1614 年霍格莫德战役"],ok:1,why:"1616 年的档案写明「新的财产与权利条款生效」。 "}
];
function historyQuestion(s){
 /* 系数与题库长度 4 互质：连续几天重考会轮换题目，但同一天同一人永远抽到同一题 */
 const seed=Number((s&&s.day)||1)*7+String((s&&s.name)||"").length*3+Number((s&&s.year)||1)*5;
 return HISTORY_QUESTIONS[seed%HISTORY_QUESTIONS.length];
}
function examStart(a){
 const s=st();if(!s)return;currentAction=a;exam={step:0,scores:{},total:0};
 const subjects=[
 {name:"魔咒学",stat:"magic",dc:13,q:"一道基础咒语在空中偏转，羽毛即将落地。你应该先调整哪一项？",opts:["魔杖角度与发音节奏","提高音量连续挥杖","闭眼集中全部魔力"],ok:0,proctor:"弗立维教授",scene:"矮小的弗立维教授站在一摞高高的书本上，兴冲冲地要求你让木桌上的大凤梨跳一段踢踏舞。",win:"凤梨抖了抖绿叶子，长出两只虚幻小木鞋，在桌面哒哒跳出轻快节拍。弗立维教授拍手大笑：「妙极了！手腕抖动干脆利落——你的修复咒和悬浮手势明显练过不少！」",lose:"凤梨没跳舞，反而猛地膨胀滚下桌子，一头撞翻了教授脚下的书堆。弗立维教授扶着帽子爬起来，苦笑着挥杖定住凤梨：「太用力了孩子，念咒不是在劈柴！去揉揉手腕准备下一场吧。」",fxWin:[["魔咒","+1"]],fxLose:[["体力","-10"],["学识","+1"]]},
 {name:"变形术",stat:"insight",dc:14,q:"火柴变形时针尖总是弯曲。最合理的修正方式是？",opts:["稳定结构，再逐步改变长度","一次性注入更多魔力","不断更换目标物"],ok:0,proctor:"麦格教授",scene:"麦格教授严厉地把一只扭动白胡子的小白鼠放在你面前，要求它变成精致鼻烟盒，盒面绝不能留有鼠须。",win:"银光一闪，桌上出现一只雕着暗花的纯银小鼻烟盒。麦格教授翻来覆去看了三遍，嘴角难得上扬了一毫米：「毫无瑕疵。如果你能把这份专注全放在正课上，前途无量。」",lose:"盒子变出来了，可惜盒盖上毛茸茸的，还留着一条时不时抽搐的粉色老鼠尾巴。麦格教授捏起盒子叹了口气：「半吊子变形术比不会还危险。考完留下来把《基本变形原理》前两章抄完。」",fxWin:[["交际","+1"]],fxLose:[["体力","-10"]]},
 {name:"魔药学",stat:"knowledge",dc:14,q:"坩埚颜色突然变暗并出现沉淀。你应当？",opts:["立刻加入更多材料","检查火候与投料顺序","快速搅拌直到颜色变亮"],ok:1,proctor:"斯内普教授",scene:"阴冷的地窖里只听见坩埚冒泡声。斯内普教授黑袍拂过地面，在你桌边停下，目光盯着你正在熬制的健忘药水。",win:"坩埚冒出均匀的淡蓝色螺旋轻烟。斯内普教授盯着看了一会儿，极其罕见地没有讽刺，只冷冰冰地留下一句：「……勉强凑合。比上次那个只会炸锅的蠢货强了那么一丁点。」",lose:"你早了一秒丢入槲寄生浆果，药水瞬间煮成冒黑烟的焦糊沥青。斯内普教授挥杖清空坩埚：「愚蠢至极。如果这是解毒剂，你现在已经躺在圣芒戈了——滚出去前，把角落那桶渣滓倒了。」",fxWin:[["学识","+1"]],fxLose:[["体力","-15"]]},
 {name:"魔法史",stat:"knowledge",dc:13,...historyQuestion(s),proctor:"宾斯教授",scene:"羊皮纸卷子长达三英尺，窗外一只大黄蜂嗡嗡作响，整个礼堂都快被宾斯教授的催眠气场放倒了。",win:"平时积攒的知识派上了用场，你刷刷写满年份与法案条文，顺利交卷。",lose:"困得上下眼皮打架，你一不留神把《1612年妖精叛乱》的领袖写成了「皮皮鬼」。考后对答案时发现托比写了「海格的奶奶」，两人在走廊笑成一团。",fxWin:[["学识","+1"]],fxLose:[]}
 ];
 exam.subjects=subjects;showExamQuestion();
}
function showExamQuestion(){
 const e=exam;if(!e)return;const q=e.subjects[e.step];
 const pre=e.step===0?"<p class='lead'>钟楼危机刚刚平息的第54天清晨，大礼堂的长桌全被撤走，换上百张摆着防作弊羽毛笔的单人书桌。托比把头埋在《标准咒语》里念念有词，鼻尖沾着熬夜蹭上的墨水：「变形术把老鼠变成鼻烟盒，到底先顺时针画圈还是先点尾巴？我昨晚梦到一只长胡子的鼻烟盒追着我咬！」伊芙琳啪地拍了他背一下，自己手心也在冒汗：「别慌，要是挂了，咱们就一起留下来给草药教授铲大粪！」赛琳娜·弗利抱着书平静走过，丢下一句：「顺时针画半圈，收尾手腕下压——别在考场发出奇怪的叹气声。」</p><p class='small'>弗立维教授、麦格教授、斯内普教授与宾斯教授分别主持今天的四科考试。成绩奖励按原规则结算，本段不额外加分。</p>":"";
 modal("期末考试 · "+q.name,pre+"<p class='lead'><b>"+q.proctor+"：</b>"+q.scene+"</p><p class='lead'>"+q.q+"</p>"+q.opts.map((x,i)=>"<button class='choice' onclick='HWYearOneCompletion.answerExam("+i+")'>"+x+"</button>").join("")+"<p class='small'>第 "+(e.step+1)+" / 4 科 · 每科独立评分</p>");
}
function answerExam(i){
 const s=st(),e=exam;if(!s||!e)return;const q=e.subjects[e.step],r=roll(q.stat,q.dc),correct=i===q.ok;
 /* 计分规则固定且公开：答对 80，答错 40，再按该科属性每 15 点 +1、最多 +10。
    属性检定只影响演出与线索，不再左右分数——同一份答案永远得到同样的成绩。 */
 const statBonus=Math.min(10,Math.floor(Number(s.stats[q.stat]||0)/15));
 const score=(correct?80:40)+statBonus;
 e.scores[q.name]=score;e.total+=score;
 const grade=score>=85?"O":score>=65?"E":"A";
 const perf=r.ok?q.win:q.lose;
 if(typeof applyFx==="function")applyFx(r.ok?q.fxWin:q.fxLose);
 let clueHtml="";
 if(!r.ok&&q.name==="变形术"){
  s.clues=Array.isArray(s.clues)?s.clues:[];if(!s.clues.includes("clue_year2_forest"))s.clues.push("clue_year2_forest");
  clueHtml="<p class='small'>你在教授办公室等批阅抄写时，无意瞥见桌上摊开的一份【禁林边缘异常报告】，悄悄记下了标题。</p>";
 }
 if(!r.ok&&q.name==="魔药学"){
  s.clues=Array.isArray(s.clues)?s.clues:[];if(!s.clues.includes("clue_snake_scale_shard"))s.clues.push("clue_snake_scale_shard");
  clueHtml="<p class='small'>清理锅底残渣时，你从废料桶缝隙里捡到一小片带着「蛇与天平」暗记的碎玻璃，顺手收进了口袋。</p>";
 }
 if(!r.ok&&q.name==="魔法史"){
  s.relations=s.relations||{};s.relations.toby=Math.min(100,(s.relations.toby||0)+5);
  clueHtml="<p class='small'>托比凑过来对答案，两人笑作一团。他记住了这次一起挂科的「光荣」。</p>";
 }
 const html="<p>"+q.name+" · "+(correct?"答案正确":"答案不正确")+"；正确选项："+q.opts[q.ok]+"。</p>"+
  (q.why?"<p class='small'>解析："+q.why+"</p>":"")+
  "<p class='small'>属性检定 "+r.total+"/"+r.dc+" 只影响现场演出与线索，不影响分数。</p>"+
  "<p><b>本科学分表现："+grade+"</b>（"+score+" 分 = "+(correct?"答对 80":"答错 40")+" + 属性加成 "+statBonus+"）</p><p class='lead'>"+perf+"</p>"+clueHtml;
 e.step++;
 if(e.step<4){modal("考试反馈",html+"<button class='choice' onclick='HWYearOneCompletion.nextExam()'>下一科 →</button>");return}
 const grades=e.scores,points=Object.values(grades).reduce((n,v)=>n+(v>=85?8:v>=65?5:3),0);
 s.flags.year1ExamDone=true;s.flags.year1ExamInteractiveDone=true;s.flags.year1ExamGrades=Object.fromEntries(Object.entries(grades).map(([k,v])=>[k,v>=85?"O":v>=65?"E":"A"]));s.flags.year1ExamScores=grades;s.flags.year1ExamPoints=points;
 s.stats.points=Number(s.stats.points||0)+points;s.stats.knowledge=clamp(Number(s.stats.knowledge||0)+3,0,100);
 const report=Object.entries(s.flags.year1ExamGrades).map(([k,v])=>k+"："+v).join(" · ");
 journal("第一学年期末考试","四科独立考试完成。"+report+"。学院分 +"+points+"。");
 complete(currentAction,"四科独立考试完成："+report+"。学院分 +"+points+"。",[]);
 currentAction=null;exam=null;save();
 modal("第一学年 · 成绩单","<p class='lead'>傍晚走出闷热的礼堂，夕阳把草坪染成暖橘色。大家瘫在黑湖边喘气，远处钟楼整点敲响沉稳悠扬的钟声——再也没有乱转，也没有无声渗出的银墨了。明天，第55天，就是决定一年级学院杯归属的最终时刻。</p><div style='text-align:center;padding:12px;border:1px solid #b8892b;background:#f2e4c2'><div style='font-size:32px'>✦</div><h2>一年级成绩单</h2>"+Object.entries(s.flags.year1ExamGrades).map(([k,v])=>"<p style='padding:5px;border-bottom:1px solid #b8892b44'>"+k+" <b>"+v+"</b></p>").join("")+"<p><b>学院分奖励 +"+points+"</b></p></div>");
}
function nextExam(){if(!exam)return;showExamQuestion()}
function runExtra(a){
 if(!a)return;
 if(a.yearOneExtra==="flight_retake"){flightStart(a);return}
 if(a.yearOneExtra==="spell_retake"){if(typeof startSchoolGame==="function")startSchoolGame(a);else modal("魔咒补习","<p class=lead>课堂小游戏尚未加载。</p>");return}
 if(day()===2&&a.id==="train"&&String(a.n||"").includes("飞行课")){flightStart(a);return}
 if(a.yearOneExtra==="studio"){studioStart(a);return}
 if(a.yearOneExtra==="final_dungeon"){dungeonStart(a);return}
 if(a.yearOneEvent==="copper_bird"){copperBirdStart(a);return}
 if(a.yearOneEvent==="exams"){examStart(a);return}
}
const oldDo=window.doAction;
window.doAction=function(index){
 const s=st();if(s&&Number(s.year||1)===1){
  const a=(window.todaySchedule()[s.period]||[])[index];
  if(a&&(a.yearOneExtra||a.yearOneEvent==="exams"||a.yearOneEvent==="copper_bird"||(day()===2&&a.id==="train"&&String(a.n||"").includes("飞行课")))){runExtra(a);return}
 }
 return oldDo.apply(this,arguments);
};
if(window.HWYearOneCalendar)window.HWYearOneCalendar.forceExam=function(){const s=st();if(!s)return;s.done=(s.done||[]).filter(k=>k!==s.day+"-"+s.period);examStart({id:"y1_makeup_exam",n:"第一学年补考",d:"完成四科独立考试",fx:[]});};
const oldCheckEnding=window.checkEnding;
if(typeof oldCheckEnding==="function")window.checkEnding=function(){
 const s=st();
 /* 暑假优先级最高：直接走假期循环，绕开考试/学院杯等学年 gate。 */
 if(s&&s.flags&&s.flags.holiday){if(typeof window.holidaySleep==="function")window.holidaySleep();return}
 if(s&&Number(s.year||1)===1&&yearDay()===(window.HWCalendar?window.HWCalendar.YEAR_DAYS-1:54)&&!s.flags.year1ExamInteractiveDone){modal("期末考试尚未完成","<p class='lead'>四科互动考试尚未完成。完成魔咒、变形、魔药与魔法史逐科考试后，才能进入学年结算。</p><button class='choice' onclick='HWYearOneCalendar.forceExam()'>现在参加期末考试</button>");return}
 return oldCheckEnding.apply(this,arguments);
};
function retryDungeon(){const s=st();if(!s)return;const a=action("final_dungeon","继续钟楼终局行动","继续当前副本阶段");currentAction=a;combat={type:"dungeon",stage:Number(s.flags.year1DungeonStage)||1};if(combat.stage===1){beginBattle("year1_cornish_pixies");applyDungeonTactic()}else if(combat.stage===2)beginBattle("year1_clock_guard");else{s.flags.year1ClockworkBattle=true;beginBattle("year1_final_automaton")}}
window.HWYearOneCompletion={startStudioBattle:studioBattle,studioChoice:studioChoice,enterFinalDungeon:()=>dungeonStart(action("final_dungeon","钟楼终局副本","潜入钟楼内环并修复核心")),stealthChoice,startNextDungeonBattle,retryDungeon,answerExam,nextExam,answerFlight,searchCopperBird,searchAgainCopperBird,repairCopperBird,historyQuestions:HISTORY_QUESTIONS,historyQuestion:historyQuestion,examStart:examStart,examState:function(){return exam},progress:()=>{const s=st();return s?{studioDone:!!s.flags.year1StudioDone,dungeonDone:!!s.flags.year1FinalDungeonDone,dungeonStage:Number(s.flags.year1DungeonStage)||0,examDone:!!s.flags.year1ExamDone,grades:s.flags.year1ExamGrades||{}}:null},test:()=>!!(typeof ENEMIES!=="undefined"&&ENEMIES.year1_patrol_knight_1&&ENEMIES.year1_patrol_knight_2&&ENEMIES.year1_patrol_knight_3&&ENEMIES.year1_patrol_knight_4&&ENEMIES.year1_ink_aberration&&ENEMIES.year1_silver_sentinel&&ENEMIES.year1_cornish_pixies&&ENEMIES.year1_clock_guard&&ENEMIES.year1_final_automaton&&typeof window.todaySchedule==="function"&&typeof window.doAction==="function"&&typeof startBattle==="function"&&typeof answerFlight==="function"&&typeof searchCopperBird==="function"&&typeof repairCopperBird==="function"&&SCENES.portrait_studio&&SCENES.clocktower)};
})();