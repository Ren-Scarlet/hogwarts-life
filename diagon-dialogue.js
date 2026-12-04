/* 霍格沃茨生活 · 对角巷原文补实装（卡 02～04）
 * 来源：用户此前发来的《一年级完整剧情卡（上篇）》原文，不是凭印象改写。
 * 卡 05「奥利凡德唯一的木盒」已在 year1-prologue.js 里，不重复注册。
 * 只往 HWStorylets 事件表注册数据并加现场光点，不包装全局、不瞬移。
 */
(function(){
"use strict";
if(window.__hwDiagonDialogueLoaded)return;
window.__hwDiagonDialogueLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;

/* ---------- 卡 02：砖墙之后・对角巷街口 ---------- */
const STREET={id:"diagon_street_entrance",core:true,place:"street",
 title:"砖墙之后 · 对角巷街口",
 when:{yearMax:1,chapterMax:4,notFlag:"diagon_street_done"},
 text:`你拎着行李箱穿过灯光昏暗、飘着苦艾酒和旧木桌味道的破釜酒吧，推开后门站到冷清的砖墙天井里。按信上写的数着垃圾桶上方三块、往右两块，拿雨伞尖轻轻敲了三下。<br><br>墙面像水面一样泛起涟漪，一条鹅卵石道路在眼前缓缓展开。<br><br>阳光喧哗着洒了下来，两侧招牌依次排开：古灵阁、奥利凡德、摩金夫人、丽痕书店……空气里有旧书、糖果和马粪的味道。几个背着鸟笼的高年级巫师笑着从你面前走过，嘴里正讨论着“最新一批的猫头鹰零食架又补货了”。`,
 opts:[
  {label:"摸摸口袋里的清单和金钥匙：“先去古灵阁换好钱，再一家家照清单买。”",stat:null,dc:0,
   ok:"鹅卵石路上人流不少，你紧了紧手里的箱子把手，顺着最宽的主街朝尽头那座高耸倾斜的雪白大理石建筑走过去。街边糖果店飘出滚烫太妃糖的香气，把原先心底最后一点忐忑吹散了不少。你深吸一口气，拎起箱子正式迈进了人群里。",
   fx:{insight:1,flag:"diagon_street_done"}},
  {label:"站在街口多打量两眼橱窗里自己转动的水晶球和扫帚架。",stat:null,dc:0,
   ok:"你多看了几眼橱窗里慢慢转着的水晶球和扫帚架，才想起口袋里那张写得密密麻麻的购物清单。街边糖果店的香气追着你往前飘，你深吸一口气，拎起箱子正式迈进了人群里。",
   fx:{charm:1,flag:"diagon_street_done"}}
 ]};

/* ---------- 卡 03：古灵阁・擦光剂铁盒与银西可 ---------- */
const BANK={id:"diagon_gringotts_evelyn",core:true,place:"bank",
 title:"古灵阁 · 擦光剂铁盒与银西可",
 when:{yearMax:1,chapterMax:4,notFlag:"evelyn_diagon_met"},
 text:`正午太阳晒得白色石阶直反光，铜门前头排着长队。最前面一个戴紫色尖顶帽的老巫师正拿着几枚铜纳特和窗口妖精核对汇率，队伍足足一刻钟没挪动半步。<br><br>排在你前头的红棕色短发女孩鼻梁上有几颗浅雀斑，左膝盖和右手肘各贴着块边角起毛的布面创可贴。她每隔几秒就把左袖口扯下来遮住胳膊，过一会儿又嫌热卷上去，怀里抱着用廉价牛皮纸袋兜着的东西。<br><br>伊芙琳：（小声嘀咕）那老先生到底要数多少铜纳特啊……站得脚后跟都酸了。<br><br>斜刺里两个抱大黄铜坩埚的大人急匆匆挤过长队，胳膊肘重重撞到她肩头。本就被手汗浸软的纸袋底“刺啦”撕开——一串亮晶晶的银西可连同一只扁圆铁盒稀里哗啦朝台阶底下滚去！<br><br>你弯腰跨步捞住那只印着《弗利特伍德高级扫帚柄擦光剂》的铁盒，又顺手把卡进砖缝的三枚银西可捡回她掌心。女孩蹲下来反复按了按铁盒盖才松出一口气站起来，顺手把袖口扯下遮住创可贴。<br><br>伊芙琳：多亏你手快！刚才这三枚西可连同这罐擦光剂，我替隔壁老太太清理了一整礼拜的花园地精才攒够，要是全滚进下水道真没地儿哭去。我叫伊芙琳·雷德，你也今年入学？我看你兜边露着新生书单——学校不是不准带扫帚去吗？放心，我擦好了搁在家里储藏室那把旧横扫六星上，不带去学校，等明年二年级报院队选拔正好用得上！<br><br>正说着，旁边走过两个背大包裹的巫师，兴致勃勃议论着：“去年十月那场暴雨赛真悬啊，格兰芬多那个雷德贴着泥地硬把比分咬住，连查德利火炮队的球探都在看台上鼓掌呢！”<br><br>“雷德”两个字顺风飘过来。伊芙琳正折纸袋边缘的手指猛地停住，嘴角的笑意一下子收干净了。她把破纸袋边沿死死折进盒底，声音平淡下来：<br><br>伊芙琳：前面窗口空了，进去吧。`,
 opts:[
  {label:"“刚才他们说的格兰芬多那个雷德，是你哥哥？”",stat:null,dc:0,
   ok:"伊芙琳动作停了半秒，语气淡淡地一耸肩，没抬头：嗯，奥利弗·雷德，四年级。……走吧，别耽误后面的人换钱。等取完钱一起走出古灵阁铜门，热浪迎面扑来。她在廊柱下把钱袋塞好，脸色恢复了几分精神，从牛仔裤兜摸出两颗包装纸被体温捂黏的薄荷硬糖，撕开粘住的一角递过来：诺，刚才谢你帮我接住盒子的。在兜里化了一点，不嫌粘纸就拿着吧。九月一日礼堂见——希望分院帽别把咱俩分得太远。",
   fx:{relation:{id:"evelyn",delta:6},clue:"evelyn_brother_oliver",flag:"evelyn_diagon_met"}},
  {label:"不再追问路人说的话，只顺口道：“刚才擦光剂盖子没磕坏，明年选拔肯定派得上用场。”",stat:null,dc:0,
   ok:"伊芙琳紧绷的肩膀松下来一点，朝你摆了摆手：那是当然！等换了金加隆我再去买盒尾枝剪……走吧，窗口轮到咱俩了！等换完钱并肩走出铜门后，她把西可一股脑塞进旧腰包，掏出一颗半化的薄荷硬糖硬塞到你掌心：谢啦！虽然纸粘住了一点但可凉快了，醒脑！九月一号霍格沃茨见，伊芙琳·雷德记住啦！",
   fx:{relation:{id:"evelyn",delta:5},charm:1,flag:"evelyn_diagon_met"}},
  {label:"“你这破纸袋再提就要彻底漏底了，先放进我空书包兜里吧。”",stat:null,dc:0,
   ok:"伊芙琳略微意外地眨眨眼，毫不客气把铁盒放进你拉开半截的包兜里：哎那太好了，省得它再半道跳楼！取完钱走出来站到铜门外廊柱阴凉处，她把擦光剂小心地重新抱回怀里，又从裤兜摸出一颗捂软的薄荷硬糖递过来：喏，谢礼！刚才连那三枚银西可也差点没了——九月一号学校见！不管分去哪个学院，记得找我玩啊！",
   fx:{relation:{id:"evelyn",delta:6},insight:1,flag:"evelyn_diagon_met"}}
 ]};

/* ---------- 卡 04：摩金夫人长袍店・打滑的木脚凳 ---------- */
const ROBE={id:"diagon_malkin_violet",core:true,place:"robe",
 title:"摩金夫人长袍店 · 打滑的木脚凳",
 when:{yearMax:1,chapterMax:4,notFlag:"violet_diagon_met"},
 text:`店堂里飘着滑石粉和薰衣草驱虫草的干燥气味，几卷软尺和镀银剪刀自己在半空咔嚓打转。摩金夫人替你别住肩膀布料后钻进里屋：“站脚凳上别动哦，亲爱的，我去拿新送来的暗扣。”<br><br>旁边另一面落地镀银镜前已经站着个黑发女生。她长直发梳得一丝不苟，脚下两只黑色小皮鞋并得笔直。哪怕店角有两个孩子追着线轴嬉闹，她周身三尺以内也透着一股冷淡的规矩感。她没转头，只从镜面反光里扫过你的领口，眉梢微微拢了拢。<br><br>维奥莱特：站直。左肩塌了半寸，这样别出来的袖笼抬胳膊会卡脖子。……还有，左袖口沾了块灰。破釜酒吧壁炉边蹭的？进裁缝店前好歹抖一抖。<br><br>话音刚落，角落滚飞过来一只大木线轴，“咚”地正正砸在她那张木脚凳底座上。凳脚底下松动的黄铜滑轮往外“滋溜”滑出大半尺！<br><br>她毫无防备往侧边一栽，左手飞快抓住黄铜立式衣架站稳——只是方才端庄齐整的墨绿边袍摆彻底拧成一团，连带她搁在凳角《初级变形术》书底下压着的半本花花绿绿的彩色小册子“啪嗒”滑出来露出一角，隐约可见麻瓜漫画里色彩艳丽的图标。<br><br>店里静了一瞬，她的耳尖瞬间红透了。<br><br>可她偏偏一声没吭，面向落地镜极慢、极稳地把滑落的黑发重新别回耳后，提着裙摆踩回地板，顺脚极其自然地用长袍遮住那本彩漫压回书盒底下，下巴微微抬高了一寸：<br><br>维奥莱特：滑轮坏了半年也不找人上油，难怪每年裁缝学徒留不住。`,
 opts:[
  {label:"一言不发，顺脚把挡路的木线轴踢回墙角，假装什么也没看见。",stat:null,dc:0,
   ok:"她从镜子里余光扫过来，极轻地从鼻子里哼了一声，嘴角绷紧却没再挑刺。等摩金夫人出来替她装好系着墨绿丝带的方盒子，她拎起盒子走到门口铜铃下停步，侧过半张脸：维奥莱特·卡文迪许。……暗扣扣到倒数第二颗。苏格兰九月风硬，别第一天到校就在礼堂打喷嚏，看着碍眼。",
   fx:{relation:{id:"violet",delta:4},flag:"violet_diagon_met"}},
  {label:"低头拍掉自己袖口的灰，顺带礼貌地问一句：“你没崴着脚吧？”",stat:null,dc:0,
   ok:"维奥莱特立刻收回视线，语气比刚才更硬：管好你自己的肩膀，轮不到你操心。等摩金夫人打包好盒子递过来，她拿起纸盒走出几步，在门口铜铃下方停顿了半秒：维奥莱特·卡文迪许。把你袍子暗扣扣齐了再进礼堂，免得丢人。",
   fx:{relation:{id:"violet",delta:6},charm:1,flag:"violet_diagon_met"}},
  {label:"看了一眼那本滑到地上的厚书和露出的一角：“那册子要帮你拾起来吗？”",stat:null,dc:0,
   ok:"维奥莱特手指微不可察地僵了一下，却面不改色地弯腰独自把东西全扫进袍盒里扣严，声音冷得像冰：不用。这是我私人物品。等结完账提着墨绿丝带盒子走到店门边，她侧过半张脸冷冷补上一句：维奥莱特·卡文迪许。另外，九月风大，领扣记得扣到倒数第二颗。——再见。",
   fx:{relation:{id:"violet",delta:5},insight:1,clue:"violet_muggle_comic",flag:"violet_diagon_met"}}
 ]};

const CARDS=[STREET,BANK,ROBE];
const added=window.HWStorylets&&typeof window.HWStorylets.addEvents==="function"
 ?window.HWStorylets.addEvents(CARDS):0;

/* ---------- 让文本描述真的在场景里发生：场景进入自动触发 + NPC 走近 + 商店过场 ----------
 * 街口：进入对角巷即自动播放，不再等玩家点 ✦（光点保留作漏看后的兜底）。
 * 古灵阁：进入店内，伊芙琳从远处走到玩家身边，随后自动播放她的初遇卡。
 * 长袍店：先听摩金夫人量尺寸那句话，关闭后自动接维奥莱特卡；
 *         选项结算完，摩金夫人回来并开放购买。 */
const GUARD={street:"hwDiagonStreetAutoShown",bank:"hwDiagonBankAutoShown",robe:"hwDiagonRobeAutoShown",wand:"hwDiagonWandAutoShown"};
function api(){return window.HWStorylets}
function isDebug(){try{return /debug=1/.test(window.location.search)}catch(e){return false}}
function firstYearDiagon(){
 const s=state();return !!(s&&(Number(s.year)||1)===1&&(Number(s.chapter)||0)<=4);
}
function done(id,flag){
 const s=state();if(!s)return true;
 if(s.flags&&s.flags[flag])return true;
 return !!(s.storylets&&s.storylets.seen&&s.storylets.seen[id]);
}
function markGuard(key){const s=state();if(!s)return;s.flags=s.flags||{};s.flags[GUARD[key]]=true;if(window.saveGame)window.saveGame()}
function openCard(id){const a=api();return !!(a&&typeof a.openById==="function"&&a.openById(id))}

function playStreet(){
 if(!firstYearDiagon()||done(STREET.id,"diagon_street_done"))return false;
 markGuard("street");return openCard(STREET.id);
}
function npcById(id){
 const pool=window.HWRoster&&typeof window.HWRoster.allNpcs==="function"?window.HWRoster.allNpcs():(typeof NPCS!=="undefined"?NPCS:[]);
 return pool.find(n=>n&&n.id===id)||null;
}
/* NPC 走近后不再整张长卡直接砸脸：先给一句短台词，玩家确认后才展开原稿卡。 */
function portraitStrip(file,name){
 return "<div class='hw-portrait-strip'><img class='hw-portrait-thumb px' src='assets/ui/"+file+"' alt='"+name+"' title='点击查看大图' onclick='window.open(this.src,\"_blank\")'><span class='hw-portrait-tag'>"+name+"</span></div>";
}
function leadModal(title,file,name,line,continueFn){
 if(typeof window.showModal!=="function"){continueFn();return}
 const btn="<button class='choice' onclick='window.closeModal();"+continueFn+"'>继续</button>";
 window.showModal(title,portraitStrip(file,name)+"<p class='lead'>"+line+"</p>"+btn,null,true);
}
function continueBank(){return openCard(BANK.id)}
function afterBankWalk(){
 const line="伊芙琳抱着快破底的牛皮纸袋快步走到你身边，压低声音：「那老先生到底要数多少铜纳特啊……站得脚后跟都酸了。」";
 leadModal("古灵阁 · 队伍里的女孩","npc_evelyn_pixel.png","伊芙琳·雷德",line,"window.HWDiagonDialogue.continueBank()");
}
function playBank(){
 const s=state();if(!s||!firstYearDiagon()||done(BANK.id,"evelyn_diagon_met"))return false;
 markGuard("bank");
 s.flags.metEvelynAtGringotts=true;s.flags.met_evelyn=true;
 if(window.saveGame)window.saveGame();
 const npc=npcById("enc_evelyn");
 if(!npc||typeof window.requestAnimationFrame!=="function"){
  npc.x=560;npc.y=405;afterBankWalk();return true;
 }
 const from={x:npc.x,y:npc.y},to={x:560,y:405},t0=Date.now(),dur=650;
 function step(){
  if(!S||S.scene!=="gringotts_interior")return;
  const p=Math.min(1,(Date.now()-t0)/dur);
  npc.x=from.x+(to.x-from.x)*p;npc.y=from.y+(to.y-from.y)*p;
  if(p<1)window.requestAnimationFrame(step);
  else{npc.x=to.x;npc.y=to.y;afterBankWalk()}
 }
 window.requestAnimationFrame(step);
 return true;
}
function playRobe(){
 const s=state();if(!s||!firstYearDiagon()||done(ROBE.id,"violet_diagon_met"))return false;
 markGuard("robe");
 s.flags.metVioletAtMalkin=true;s.flags.met_violet=true;
 if(window.saveGame)window.saveGame();
 return openCard(ROBE.id);
}
/* 奥利凡德：进店后由对话给出唯一木盒，选择即获得魔杖；柜台不再另设购买按钮。 */
const WAND_ID="prologue_ollivanders_box";
function continueWand(){return openCard(WAND_ID)}
function playWand(){
 const s=state();if(!s||!firstYearDiagon()||s.wand)return false;
 if(s.flags&&s.flags[GUARD.wand])return false;
 markGuard("wand");
 leadModal("奥利凡德魔杖店 · 柜台后的眼睛","npc_keeper_ollivanders_pixel.png","奥利凡德先生",
  "奥利凡德先生无声无息出现在柜台后，银白色的眼睛打量着你：“我卖出的每一根魔杖我都记得清清楚楚……让我看看，哪一只盒子一直在等你。”",
  "window.HWDiagonDialogue.continueWand()");
 return true;
}
/* 维奥莱特卡结算后，摩金夫人抱着暗扣回来，玩家此时才真正进入选购。 */
function installRobeFollowUp(){
 const a=api();if(!a||typeof a.choose!=="function"||a.__hwRobeFollowUp)return;
 const old=a.choose;
 const wrapped=function(id,index){
  const shouldFollow=id===ROBE.id&&!done(ROBE.id,"violet_diagon_met");
  if(!shouldFollow)return old.apply(this,arguments);
  const realModal=window.showModal;let captured=null;
  window.showModal=function(title,html,cb,locked){captured={title:title,html:html,cb:cb,locked:locked}};
  try{old.apply(this,arguments)}finally{window.showModal=realModal}
  if(captured&&String(captured.title||"").indexOf(ROBE.title)>=0){
   const extra="<div class='rule'></div><p class='lead'>摩金夫人抱着新送来的暗扣从里屋出来，笑着把量好的长袍递给你：「好了，亲爱的。现在可以挑你喜欢的布料了。」</p><button class='choice' onclick='window.HWWorld.shopAction(\"malkin\",\"buy\")'>向摩金夫人选购长袍</button>";
   realModal(captured.title,String(captured.html||"")+extra,captured.cb,captured.locked);
  }
 };
 wrapped.__hwRobeFollowUp=true;a.choose=wrapped;
}
/* 场景进入自动触发不再挂在 changeScene 上：项目里多个后加载脚本会直接赋值
   window.changeScene，把钩子整条覆盖掉。改为盯真实 S.scene，谁包装都不影响。 */
function installSceneWatch(){
 if(isDebug())return;
 let last=null;
 function tick(){
  try{
   const s=state(),cur=s&&s.scene;
   if(cur&&cur!==last){
    last=cur;
    if(cur==="diagon")playStreet();
    else if(cur==="gringotts_interior")playBank();
    else if(cur==="ollivanders_interior")playWand();
   }
  }catch(e){if(window.HWSoft)HWSoft.warn("diagonWatch",e)}
 }
 if(typeof window.setInterval==="function")window.setInterval(tick,120);
}
installSceneWatch();
installRobeFollowUp();

function visible(e){
 const s=state();if(!s||!e||!e.when)return false;
 const w=e.when;
 if(w.yearMax&&(Number(s.year)||1)>w.yearMax)return false;
 if(w.chapterMax!==undefined&&(Number(s.chapter)||0)>w.chapterMax)return false;
 if(w.notFlag&&s.flags&&s.flags[w.notFlag])return false;
 if(s.storylets&&s.storylets.seen&&s.storylets.seen[e.id])return false;
 return true;
}
function addSpot(place,x,y,label,id){
 const sc=typeof SCENES!=="undefined"&&SCENES[place];
 if(!sc||!Array.isArray(sc.spots)||sc.spots.some(s=>s.__hwDiagonCard===label))return;
 sc.spots.push({x,y,r:38,icon:"✦",label,labelNear:place==="diagon",__hwDiagonCard:label,
  show:()=>{const e=CARDS.find(c=>c.id===id);return visible(e)},
  fn:()=>{if(window.HWStorylets)window.HWStorylets.openById(id)}});
}
function installSpots(){
 if(typeof SCENES==="undefined")return;
 /* 街口是无 NPC 的环境事件，保留现场光点；
    古灵阁伊芙琳、摩金夫人维奥莱特改为走到本人面前按 E 触发（见 year1-schedule.js 的初遇钩子），
    不再各放一个独立 ✦ 光点，避免同一段初遇既能点光点又能跟 NPC 对话、演两遍。 */
 addSpot("diagon",300,300,"街口的清单与金钥匙",STREET.id);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",installSpots);
else installSpots();

window.HWDiagonDialogue={
 cards:()=>CARDS.slice(),
 ids:()=>CARDS.map(c=>c.id),
 added:()=>added,
 playStreet:playStreet,
 playBank:playBank,
 playRobe:playRobe,
 playWand:playWand,
 continueBank:continueBank,
 continueWand:continueWand,
 guards:()=>GUARD,
 test:()=>CARDS.length===3&&CARDS.every(c=>c.id&&c.text&&c.opts.length>=2&&c.opts.every(o=>o.label&&o.ok&&o.fx))&&
   CARDS.every(c=>!/凭印象|作者|玩家能选什么/.test(c.text))
};
})();
