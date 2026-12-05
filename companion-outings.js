/* Hogwarts Life · 同伴同游（地点 × 同伴 × 专属小游戏）
 * 一切都是配置表：地点、场景、互动点、可邀请同伴、差异化反应、奖励分档。
 * 只往已有场景的 spots 里加互动点、往导航条加一个入口；
 * 不包 doAction / todaySchedule / startBattle / npcTalk。
 * 同伴 ID 与姓名一律沿用游戏现有代码，不另造人物。
 */
(function(){
"use strict";
if(window.__hwOutingsLoaded)return;
window.__hwOutingsLoaded=true;
const esc=s=>window.escHtml?window.escHtml(s):String(s==null?"":s);

/* 只列代码里真实存在的角色；名字来自 bonds-and-saga.js / core-data.js / campus-people.js */
const PEOPLE=[
 {id:"evelyn",name:"伊芙琳·雷德"},{id:"erin",name:"艾琳·韦斯特"},{id:"selena",name:"赛琳娜·弗利"},
 {id:"phoebe",name:"菲比·克洛弗"},{id:"vera",name:"维拉·林奇"},{id:"hannah",name:"汉娜·米勒"},
 {id:"nora",name:"诺拉·芬奇"},{id:"violet",name:"维奥莱特·卡文迪许"},{id:"serina",name:"瑟琳娜·沙菲克"},
 {id:"chloe",name:"克洛伊·德拉库尔"},{id:"gwen",name:"格温·马科托"},{id:"ophelia",name:"奥菲莉娅·林奇"},
 {id:"finn",name:"奥利弗·雷德"},{id:"ivia",name:"艾薇·索恩"},{id:"luca",name:"卢卡·布雷斯"},
 {id:"nina",name:"妮娜·奥格登"},{id:"toby",name:"托比·莫里斯"}
];
const NAME=id=>{const p=PEOPLE.find(x=>x.id===id);return p?p.name:id};

const OUTINGS=[
 {id:"blacklake",name:"黑湖岸 · 巨乌贼栈桥",scene:"blacklake",x:300,y:400,r:40,icon:"◈",game:"skip",minYear:1,
  intro:"木栈桥延伸进黑湖，水面偶尔浮起巨大的触须。你蹲下来挑了几枚扁平的石子。",
  lines:{
   evelyn:"伊芙琳非要和你比谁弹得多，输的人请对方吃一块蜂蜜馅饼。她笑得太大声，惊飞了岸边的鹭。",
   nora:"诺拉从浅水里捞起一株水草，说拿回温室能养活。她看石子的眼神比看草药还认真。",
   violet:"维奥莱特提着裙摆站在栈桥尽头，嘴上嫌水花溅脏了长袍，却盯着远处浮起的触须看了很久。",
   selena:"赛琳娜一眼看出你的出手角度不对，当场讲了一遍抛物线，然后亲手把一枚石子丢出五个弹跳。",
   toby:"托比自告奋勇当解说员，把你的每一次弹跳都喊成“精彩扑救”，岸边的人都回头看你们。",
   finn:"奥利弗说打水漂和找球手势一样讲究手腕，演示了一次漂亮的贴水飞行。"
  },
  fallback:"你们并肩坐在栈桥边，一枚枚石子掠过水面，远处黑湖深处有什么巨大的东西慢慢沉了下去。"},
 {id:"stars",name:"天文塔 · 黄铜星盘",scene:"astronomy",x:300,y:360,r:40,icon:"✧",game:"stars",minYear:1,
  intro:"石桌上摊着黄铜星盘，三道刻痕停在乱七八糟的角度。窗外的夜空清晰得不像话。",
  lines:{
   selena:"赛琳娜滔滔不绝地吐槽麻瓜把星座名字全叫错了，见你认真听完，她把星盘往你这边推了推。",
   ophelia:"奥菲莉娅盯着星盘看了很久，说今晚的星位和她梦里那张几乎一样，只是少了最外面那一圈。",
   erin:"艾琳难得把卷子放到一边，靠在栏杆上吹夜风。她说偶尔不背公式，星星反而更好懂。",
   phoebe:"菲比想给星盘装一个自动对焦的发条，结果第一下就把刻痕转过头，你们笑得蹲在桌边。",
   ivia:"艾薇抱着星图册上来，替你翻到对应的一页，两个人把三道刻痕一道道校回基线。"
  },
  fallback:"你转动黄铜星环，同伴在一旁报出角度。窗外星星一颗颗亮起来，塔顶安静得只剩齿轮声。"},
 {id:"rhythm",name:"温室后花园 · 唱歌植物",scene:"greenhouse",x:300,y:400,r:40,icon:"♫",game:"rhythm",minYear:1,
  intro:"紫叶植物在花盆里打着拍子，四株会唱歌的植物围成一圈。节奏一响，整间温室都跟着晃。",
  lines:{
   nora:"诺拉跟着节拍轻轻哼起来，还顺手把一株被震歪的幼苗扶正。她的节奏感好得离谱。",
   phoebe:"菲比给每株植物接了小小的节拍器，结果四个节拍器各走各的，你们笑到蹲在地上。",
   hannah:"汉娜带来一盘刚烤好的小饼干，边分边跟着拍子点头，饼干屑掉了一地。",
   toby:"托比踩错半拍，一株毒触手当场朝他甩了一下，他在棚里绕着桌子跑，把大家笑坏了。",
   nina:"妮娜能听出哪一株跑调，告诉你这是土壤太干。她一边说一边给花盆浇了点水。"
  },
  fallback:"你和同伴跟着紫叶植物打拍子，四株植物轮流亮起。温室里潮湿的空气都跟着抖了起来。"},
 {id:"gobstones",name:"有求必应屋 · 弹射高布石",scene:"requirement",x:300,y:420,r:40,icon:"◉",game:"gobstones",minYear:1,
  intro:"有求必应屋里摆出一张矮桌，三颗红色高布石摆在粉笔圈里。你捡起自己的玻璃珠。",
  lines:{
   erin:"艾琳把每次出手的角度都记在纸上，很快破了她自己的对靶纪录，嘴上却只说“运气不错”。",
   violet:"关上这扇门之后，维奥莱特才敢把麻瓜摇滚唱片摊在桌上。她一边听一边把你的石子撞飞。",
   toby:"托比宣称自己是高布石冠军，第一发就把自己的珠子弹到了地毯底下，爬进去找了半天。",
   selena:"赛琳娜算出最佳入射角，然后坚持亲手指引你的手肘——最后她自己那发撞得最准。"
  },
  fallback:"你们轮流出手，玻璃珠在地板上滚出清脆的响声。这间屋子只装得下两个人和一桌子的胜负。"},
 {id:"snap",name:"公共休息室 · 霹雳爆炸牌",scene:"common",x:420,y:410,r:40,icon:"⚡",game:"snap",minYear:1,
  intro:"壁炉烧得正旺，一沓霹雳爆炸牌摊在桌中间。牌背的魔法生物冲你们眨了眨眼。",
  lines:{
   toby:"托比一边喊“快翻快翻”，一边把快炸的牌往你这边推，最后自己的袖口燎出一小块焦痕。",
   violet:"维奥莱特起初嫌这游戏吵，翻开一对龙牌之后就再也没松开过牌。",
   hannah:"汉娜给每个人倒了热牛奶，每次牌要炸时她都吓得捂住眼睛，却从不肯退出。",
   finn:"奥利弗把牌当成魁地奇战术牌来记，声称每一对都有固定站位。",
   evelyn:"伊芙琳每次爆炸都哈哈大笑，非要再来一局，说输的人才要给大家讲一个笑话。"
  },
  fallback:"牌一张张翻开又炸开，休息室里满是尖叫和大笑。壁炉的火光把桌面照得暖烘烘的。"},
 {id:"dig",name:"禁林边缘 · 嗅嗅浅滩",scene:"forest",x:300,y:420,r:40,icon:"✦",game:"niffler",minYear:1,
  intro:"海格把一只嗅嗅放在浅滩边，它冲你直搓爪子。泥地里闪着零星的亮光。",
  lines:{
   nina:"妮娜认出泥里的月光草碎叶，说挖宝顺便能替她找药材，挖到地精她比你跑得还快。",
   evelyn:"伊芙琳一边挖一边念叨她那只嗅嗅，说这小家伙和她一样爱亮晶晶的东西。",
   phoebe:"菲比给嗅嗅做了个会自动筛土的小发明，第一下就把泥扬了自己一脸。",
   erin:"艾琳负责记每一格的编号，冷静得像在做决斗复盘，挖到地精时也只是挑了挑眉。"
  },
  fallback:"嗅嗅在你脚边跑来跑去，泥格一格格翻开。浅滩边的树影里，有什么东西在悄悄看着你们。"}
];

function stateReady(){
  if(!S)return false;
  if(!S.flags||typeof S.flags!=="object"||Array.isArray(S.flags))S.flags={};
  if(!S.flags.outingDay||typeof S.flags.outingDay!=="object")S.flags.outingDay={};
  if(!S.relations||typeof S.relations!=="object")S.relations={};
  return true;
}
function year(){return typeof yearNumber==="function"?yearNumber():(Number(S&&S.day)||1)}
function met(id){
  if(!S||!S.relations)return false;
  /* 只说过一次话、或剧情里远远见过一面，还不算"认识到能约出去"。
     共同经历（好感 >= 3）或两次以上认真交谈才解锁邀请。 */
  const rel=Number(S.relations[id])||0;
  const talks=Number(S.flags&&S.flags.bondTalkCount&&S.flags.bondTalkCount[id])||0;
  return rel>=3||talks>=2||!!(S.flags.outingMet&&S.flags.outingMet[id]);
}
function availableCompanions(o){
  return PEOPLE.filter(p=>met(p.id)).map(p=>p.id);
}
function lineFor(o,id){
  return (o.lines&&o.lines[id])||o.fallback;
}
function rewardFor(score,o,companion){
  const fx=[];
  if(score>=85)fx.push(["学识","+2"],["胆识","+2"],["加隆","+3"]);
  else if(score>=60)fx.push(["学识","+1"],["加隆","+2"]);
  else if(score>=35)fx.push(["体力","-1"],["加隆","+1"]);
  else fx.push(["体力","-3"]);
  const bond=score>=85?5:score>=60?3:score>=35?1:0;
  return {fx:fx,bond:bond};
}

function openOuting(id){
  if(!stateReady()){showModal("同游","<p class='lead'>先开始学年，才能约同伴出去。</p>");return}
  const o=OUTINGS.find(x=>x.id===id);if(!o)return;
  if(year()<o.minYear){showModal(o.name,"<p class='lead'>这里要等到"+o.minYear+"年级才方便去。</p>");return}
  if(S.flags.outingDay[id]===S.day){
    showModal(o.name,"<p class='lead'>今天已经和同伴来过这里了。明天再来，才有新的故事可写。</p>");return;
  }
  if(S.period>=4||periodDone()){
    showModal(o.name,"<p class='lead'>今天的时间已经排满了。换一个空闲时段再约人吧。</p>");return;
  }
  const ids=availableCompanions(o);
  let h="<p class='lead'>"+esc(o.intro)+"</p><p class='small'>今天想约谁一起去？不同同伴会有不一样的互动和反应；也可以自己去。</p><div style='margin-top:12px'>";
  ids.forEach(cid=>{h+="<button class='choice' style='display:block;width:100%;margin-bottom:6px' onclick='HWOutings.begin(\""+o.id+"\",\""+cid+"\")'>约 "+esc(NAME(cid))+" 一起去</button>"});
  h+="<button class='btn ghost sm' style='margin-top:8px' onclick='HWOutings.begin(\""+o.id+"\",\"\")'>自己去玩一局</button>";
  h+="<button class='btn ghost sm' style='margin-top:8px' onclick='closeModal()'>再想想</button></div>";
  if(!ids.length)h+="<p class='small' style='margin-top:8px;color:#9a7850'>你还没有和这里的同伴真正认识。先去场景里主动搭话，回来再约人。</p>";
  showModal(o.name,h);
}

function begin(id,companion){
  const o=OUTINGS.find(x=>x.id===id);if(!o||!stateReady())return;
  if(S.flags.outingDay[id]===S.day||S.period>=4||periodDone()){toast("今天已经安排过了");return}
  if(companion&&!availableCompanions(o).includes(companion)){toast("还没有和这位同伴认识");return}
  /* 先结算时段，避免刷新页面或关闭小游戏绕过时间成本 */
  S.flags.outingDay[id]=S.day;
  if(companion){S.flags.outingMet=S.flags.outingMet||{};S.flags.outingMet[companion]=true}
  spendTime(1);
  const story=companion?lineFor(o,companion):o.fallback;
  const who=companion?NAME(companion):"";
  const rw=score=>rewardFor(score,o,companion);
  window.HWCampusGames.open(o.game,{
   companion:who,
   rewardFor:function(score,note){
     const r=rw(score);
     /* bond 必须一起交给 onFinish，否则面板写了「好感 +N」却不会真的写进存档 */
     return {fx:r.fx,bond:r.bond,text:(who?who+"陪你玩了一局":"你独自玩了一局")+" · 好感 "+(r.bond>0?"+"+r.bond:"无")};
   },
   onFinish:function(score,fx,note){
     applyFx(fx.fx||[]);
     if(companion&&fx.bond>0)S.relations[companion]=Math.min(100,(Number(S.relations[companion])||0)+fx.bond);
     const gain=[];
     (fx.fx||[]).forEach(f=>gain.push(f[0]+" "+f[1]));
     if(companion&&fx.bond>0)gain.push(who+" 好感 +"+fx.bond);
     addJournal("同伴同游",o.name+" · "+(who?who+"：":"")+story+"（"+note+" · "+gain.join("、")+"）");
     saveGame();renderHUD();
   }
  });
  if(companion)toast("你约上"+who+"去了"+o.name);
}

/* 在场景里加同游点；已有标签则跳过，绝不覆盖别的模块放的互动点 */
function bindSpots(){
  if(typeof SCENES==="undefined")return;
  OUTINGS.forEach(o=>{
    const sc=SCENES[o.scene];if(!sc||!Array.isArray(sc.spots))return;
    if(sc.spots.some(x=>x.__hwOutingKey===o.id||x.label===o.name))return;
    sc.spots.push({x:o.x,y:o.y,r:o.r||40,label:o.name,icon:o.icon,__hwOutingKey:o.id,
      show:()=>!stateReady()?false:(year()>=o.minYear&&S.flags.outingDay[o.id]!==S.day&&S.period<4&&!periodDone()),
      fn:()=>openOuting(o.id)});
  });
}

function openBook(){
  /* 场景可能由后续渲染补齐，打开面板时再幂等补绑一次，避免互动点漏掉 */
  makeBlackLake();bindSpots();bindNav();
  if(!stateReady()){showModal("同游地图","<p class='lead'>先开始学年。</p>");return}
  let h="<p class='lead'>城堡那么大，一个人逛未免太安静。挑一个地方，约上认识的同伴，玩点真正要动手的小游戏。每天每处只算一次，会花掉一个时段。</p><div class='rule'></div>";
  OUTINGS.forEach(o=>{
    const done=S.flags.outingDay[o.id]===S.day,lock=year()<o.minYear;
    h+="<div style='padding:9px 0;border-bottom:1px dashed var(--line)'><div style='font-size:13px;color:var(--ink)'><b>"+o.icon+" "+esc(o.name)+"</b> <span class='small'>"+(lock?"尚未开放":done?"今天已去过":"今天可去")+"</span></div>"+
      "<div class='small' style='margin:4px 0;line-height:1.6'>"+esc(o.intro)+"</div>";
    if(!lock&&!done)h+="<button class='btn sm' onclick='HWOutings.open(\""+o.id+"\")'>看看这里 →</button>";
    h+="</div>";
  });
  h+="<p class='small' style='margin-top:10px'>同游点分布在现有场景里，需要沿路线走过去；这里只告诉你哪里值得去，不会把你直接传送过去。</p>";
  showModal("同伴同游 · 城堡地图",h);
}

function bindNav(){
  const ref=document.getElementById("questNavButton")||document.getElementById("worldMapNavButton")||document.getElementById("bondNavButton");
  if(!ref||document.getElementById("outingNavButton"))return;
  const b=document.createElement("button");
  b.id="outingNavButton";b.className="btn ghost sm";b.textContent="同游";
  b.title="同伴同游 · 地点与专属小游戏";b.onclick=openBook;
  ref.insertAdjacentElement("afterend",b);
}

/* 黑湖岸：借公共场景工厂建房间，再换成湖景绘制 */
function makeBlackLake(){
  if(typeof SCENES==="undefined"||SCENES.blacklake)return;
  if(window.HWShared&&typeof window.HWShared.scene==="function"){
    window.HWShared.scene({id:"blacklake",name:"黑湖岸",exitTo:"courtyard",icon:"◈",
      desc:"木栈桥伸进黑湖，水面下偶尔浮起巨大的触须。湖风带着潮湿的青苔味。",
      tips:"挑一枚扁石子打水漂 · 不同同伴的反应完全不一样"});
  }
  const sc=SCENES.blacklake;if(!sc)return;
  sc.draw=function(c,t){
    c.fillStyle="#13202e";c.fillRect(0,90,960,460);
    const g=c.createLinearGradient(0,110,0,550);
    g.addColorStop(0,"#2b4a5c");g.addColorStop(.45,"#1b3346");g.addColorStop(1,"#0d1a2a");
    c.fillStyle=g;c.fillRect(0,110,960,440);
    c.fillStyle="#0e1a14";c.beginPath();c.moveTo(0,150);
    for(let x=0;x<=960;x+=40)c.lineTo(x,130+Math.sin(x*.02)*22);
    c.lineTo(960,110);c.lineTo(0,110);c.fill();
    for(let i=0;i<7;i++){
      const y=250+i*44+Math.sin(t*.9+i)*3;
      c.strokeStyle="rgba(190,215,230,"+(.10+i*.02)+")";c.lineWidth=2;
      c.beginPath();c.moveTo(0,y);
      for(let x=0;x<=960;x+=30)c.lineTo(x,y+Math.sin(x*.03+t*1.2+i)*4);
      c.stroke();
    }
    const sy=430+Math.sin(t*.55)*12;
    c.strokeStyle="rgba(80,110,120,.7)";c.lineWidth=26;c.lineCap="round";
    c.beginPath();c.moveTo(800,520);c.bezierCurveTo(780,sy+70,850,sy+20,820,sy);c.stroke();
    c.strokeStyle="rgba(120,150,150,.35)";c.lineWidth=2;
    for(let k=0;k<4;k++){c.beginPath();c.arc(820+Math.sin(t+k)*5,sy+k*5,4+k,0,7);c.stroke()}
    c.fillStyle="#6b4a2c";
    for(let i=0;i<9;i++)c.fillRect(120+i*46,392,40,12);
    c.strokeStyle="#4a3220";c.lineWidth=4;
    [[130,404],[560,404]].forEach(x=>{c.beginPath();c.moveTo(x,404);c.lineTo(x,500);c.stroke()});
    c.fillStyle="rgba(240,225,190,.55)";c.font="17px Georgia,serif";c.textAlign="center";
    c.fillText("黑 湖 岸",480,134);
  };
  /* 公共工厂自带一个「查看」点，保留；打水漂点由 bindSpots 追加 */
}

makeBlackLake();
bindSpots();
bindNav();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){makeBlackLake();bindSpots();bindNav()});
/* 部分场景（如天文塔）由剧情模块按需注册，存档载入后再幂等补一次 */
document.addEventListener("DOMContentLoaded",function(){setTimeout(function(){makeBlackLake();bindSpots();bindNav()},0)});
if(S){stateReady();bindSpots()}

window.HWOutings={
  people:PEOPLE,spots:OUTINGS,open:openOuting,begin:begin,book:openBook,bind:bindSpots,
  test:function(){
    return OUTINGS.length>=6&&OUTINGS.every(o=>GAME_OK(o.game)&&!!SCENES[o.scene])&&
      !!document.getElementById("outingNavButton");
  }
};
function GAME_OK(id){return !!(window.HWCampusGames&&window.HWCampusGames.games&&window.HWCampusGames.games[id])}
})();
