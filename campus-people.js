/* Hogwarts Life · 校园群像（纯增量）
 * 1) 三位校园死党：托比 / 巴纳比 / 加文（不可攻略）
 * 2) 四位原创教授：弗莱明 / 布莱克伍德 / 马奇班 / 温克
 *    按用户选择「并存新增」：原著教授继续上课，原创教授担任校长、副院长与客座导师，
 *    同时作为禁闭剧场监工出现，避免与既有课堂文案冲突。
 * 3) 加文黑市：原文价格「银西可」按 1 银西可 = 2 加隆折算，不新增货币。
 * 4) 统一「校园」入口面板。
 */
(function(){
"use strict";
if(window.__hwCampusPeopleLoaded)return;
window.__hwCampusPeopleLoaded=true;

const SICKLE=2;                       /* 1 银西可 = 2 加隆 */
const price=s=>s*SICKLE;

function ensure(){
 if(!S)return false;
 S.flags=S.flags||{};S.items=S.items||[];S.relations=S.relations||{};
 if(typeof S.gold!=="number"||!isFinite(S.gold))S.gold=0;
 if(!S.campusShop)S.campusShop={};
 return true;
}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function A(n){return "assets/ui/"+encodeURIComponent(n)}
function addItem(n){if(S.items.indexOf(n)<0)S.items.push(n)}
function hasItem(n){return S.items.indexOf(n)>=0}
function journal(t,x){if(typeof addJournal==="function")addJournal(t,x)}
function save(){if(typeof saveGame==="function")saveGame()}

/* ---------- 新 NPC ---------- */
const NEW_NPCS=[
 {id:"toby",name:"托比·莫里斯",scene:"common",x:330,y:385,color:"#8a6a4a",hair:"#5a3a22",hairStyle:"short",
  lines:[
   "托比瘫在公共休息室的扶手椅上，把一只袜子甩在巫师棋盘上：“喂，宾斯教授今天说的《妖精叛乱》到底是1612年还是1621年？借我抄两行呗，明天我请你吃一包吹宝超级泡泡糖。”",
   "“顺便问一句，你今晚真不打算偷偷溜出去吗？你要去的话，记得帮我从厨房顺两块肉馅饼。”托比挤了挤眼睛。",
   "托比把棋盘往小桌上一摊：“来两盘？我承认魔法史作业永远写不完，但巫师棋我可没输过几次。”",
   "“你翻课本了？”托比挠挠头，“原来那场叛乱是一四七三年……我把三个世纪都记串了。”"
  ],
  close:[
   "托比从口袋里摸出两包吹宝泡泡糖塞给你：“昨天你借我笔记，说好请你的——别告诉级长我藏了甜食。”",
   "半夜走廊尽头传来脚步声，托比举着扫帚从公共休息室椅子上跳起来：“谁欺负你了？我这就来！”"
  ]},
 {id:"barnaby",name:"巴纳比·派克",scene:"courtyard",x:585,y:415,color:"#b58a3c",hair:"#8a623c",hairStyle:"short",
  lines:[
   "“别怕！”巴纳比拍了拍胸脯，“虽然我【除你武器】老是把自己的魔杖甩出去，但我胳膊长啊，谁欺负你我挡在前面！”",
   "巴纳比举着一张巧克力蛙画片：“这张我重复了！你有没有会动的那种？我用两张跟你换。”",
   "他把羽毛从地上捡起来，愁眉苦脸：“又被我吹飞了……教授说魔杖要轻一点，可我手劲就这么大啊。”"
  ],
  close:[
   "巴纳比把一张闪卡的复制品塞给你：“多的是！收藏嘛，重要的是一起看。”"
  ]},
 {id:"gavin",name:"加文·贝恩",scene:"staircase",x:430,y:335,color:"#4c5a6b",hair:"#33251c",hairStyle:"short",
  lines:[
   "三楼楼梯的阴影里，一个穿着大一号旧长袍的高年级探出头：“新生？要情报还是要货？银西可结账，加隆也收。”",
   "“别问我东西哪来的。”加文把一枚铜扣在指间转了一圈，“问就是捡的。教授明天要提问什么，我可知道。”",
   "加文压低声音：“东翼那片密道，我画过残图。被巡夜堵住的时候，这玩意儿比什么咒语都好使。”"
  ],
  close:[
   "加文从长袍内袋摸出一小包东西：“老主顾了，给你算便宜点。”"
  ]},
 {id:"fleming",name:"阿尔伯特·弗莱明教授",scene:"hall",x:505,y:245,color:"#6b5a3a",hair:"#d8d4c8",hairStyle:"long",
  lines:[
   "老校长把一尺半长的银白胡子塞进腰带，从口袋里摸出一颗柠檬雪宝：“好奇心有时候会让一年级生在宵禁后迷路……不过，连城堡里的老钟表都开始偏心某些诚实的孩子了，不是吗？”",
   "他在大礼堂的椅子上打盹，眼睛却始终没完全闭上：“钟楼那边最近动静不小。你们年轻人，总以为 observable 的东西才叫线索。”",
   "“薄荷糖？”弗莱明教授把一小把糖推过来，“别声张，我请客。”"
  ],
  close:[
   "老校长眨了眨眼：“我记得你。城堡记得每一个愿意在夜里抬头看的人。”"
  ]},
 {id:"blackwood",name:"卡修斯·布莱克伍德教授",scene:"classroom",x:705,y:295,color:"#1a4738",hair:"#2a2420",hairStyle:"short",
  lines:[
   "布莱克伍德教授的声音像大提琴低音一样阴冷缓慢：“坩埚炸穿的扣分记录，我保存得很完整。”",
   "他冷着脸把一只小瓶推到你桌角：“……东翼那东西的残留。别死在我的走廊里，那会弄脏地板。”",
   "“护短不等于放松标准。”他面不改色地扣掉一个学生的二十分，转头却把解毒剂的配方留给了你。"
  ],
  close:[
   "他抬了抬下巴：“出了事，先来找我。别让皮皮鬼替你收尸。”"
  ]},
 {id:"marchbanks",name:"埃莉诺·马奇班教授",scene:"corridor",x:305,y:285,color:"#3a3a48",hair:"#2c2525",hairStyle:"long",
  lines:[
   "副校长把头发盘成一丝不苟的发髻，半月形眼镜后是一双毫不留情的眼睛：“宵禁之后还在这里？跟我走。”",
   "连皮皮鬼听到她的脚步声都会瞬间遁墙逃走。她只说一句：“我记下了。理由？我希望你有个像样的理由。”",
   "“规矩存在的意义，是让勇敢的人不必害怕被误解。”她合上名册，看了你一眼。"
  ],
  close:[
   "她冷冷地收起名册：“这次的担当我记下了。别以为这能成为下次违纪的借口。”"
  ]},
 {id:"wink",name:"菲利普·温克教授",scene:"duelroom",x:610,y:290,color:"#8b6a3b",hair:"#5a3b25",hairStyle:"short",
  lines:[
   "温克教授站在一摞百科全书上挥舞魔杖：“魔咒不是死背音节！要带着你的决心甩出去，像甩出一根鞭子！”",
   "“我年轻时拿过欧洲决斗赛亚军——当然，是亚军。”他从书堆上跳下来，拍拍手上的灰。",
   "“别怕打歪。”他笑眯眯地把训练假人扶正，“打歪的那一下，往往才是你真正学会东西的时候。”"
  ],
  close:[
   "温克教授把一副旧护腕扔给你：“拿着。手腕别那么僵，我看见你甩杖的姿势就头疼。”"
  ]}
];

/* 去重后并入全局 NPCS；core-world.js 的 npcSpots 会自动把它们放进场景 */
if(typeof NPCS!=="undefined"&&Array.isArray(NPCS)){
 NEW_NPCS.forEach(function(n){
  const at=NPCS.findIndex(function(x){return x.id===n.id});
  if(at<0)NPCS.push(n);else NPCS[at]=n;
 });
}
/* 差异化外观与名字颜色：沿用既有 NPC_PERSONA 接口 */
if(typeof NPC_PERSONA!=="undefined"){
 Object.assign(NPC_PERSONA,{
  toby:{role:"百搭死党",tone:"#e8c07a",robe:"#8a6a4a",hair:"#5a3a22",hairStyle:"short"},
  barnaby:{role:"憨厚大力士",tone:"#c8d98a",robe:"#b58a3c",hair:"#8a623c",hairStyle:"short"},
  gavin:{role:"校园百事通",tone:"#9fc6e8",robe:"#4c5a6b",hair:"#33251c",hairStyle:"short"},
  fleming:{role:"老校长",tone:"#f2e4c4",robe:"#6b5a3a",hair:"#d8d4c8",hairStyle:"long"},
  blackwood:{role:"斯莱特林副院长",tone:"#8ad0b4",robe:"#1a4738",hair:"#2a2420",hairStyle:"short"},
  marchbanks:{role:"副校长",tone:"#c4a8e0",robe:"#3a3a48",hair:"#2c2525",hairStyle:"long"},
  wink:{role:"决斗导师",tone:"#e0a98f",robe:"#8b6a3b",hair:"#5a3b25",hairStyle:"short"}
 });
}

/* ---------- 加文黑市 ---------- */
const GOODS=[
 {id:"cheat",name:"教授明天的课堂提问小抄",sickle:5,
  desc:"下次上课问答必对：额外学识 +5、学院分 +5。用完即失效。"},
 {id:"dung",name:"大粪蛋",sickle:8,
  desc:"遭遇巡夜或决斗落败时自动用掉一次，必定脱身并免去惩罚。"},
 {id:"map",name:"东翼密道草图残片",sickle:12,
  desc:"永久记下东翼密道：夜游被抓时有一半机会从密道溜走。"}
];

function goodsHtml(){
 if(!ensure())return "";
 let h="<div class='cp-wallet'>口袋里的加隆 <b>"+S.gold+"</b> <span class='small'>（原文价格按 1 银西可 = 2 加隆折算）</span></div>";
 GOODS.forEach(function(g){
  const cost=price(g.sickle),bought=!!S.campusShop[g.id];
  h+="<div class='cp-good'><div class='cp-good-top'><b>"+esc(g.name)+"</b><span>"+g.sickle+" 银西可 ≈ "+cost+" 加隆</span></div>"+
     "<p class='small'>"+esc(g.desc)+"</p>";
  if(g.id==="dung"&&hasItem("大粪蛋")&&!bought){h+="<div class='cp-owned'>已持有 · 危急时会自动使用</div>"}
  else if(g.id==="map"&&S.flags.eastwing_map){h+="<div class='cp-owned'>已拥有 · 密道永久生效</div>"}
  else{h+="<button class='btn sm' onclick='HWCampusPeople.buy(\""+g.id+"\")' "+(S.gold<cost?"disabled":"")+">购买 · "+cost+" 加隆</button>"}
  h+="</div>";
 });
 return h;
}
function market(){
 if(!ensure())return;
 if(typeof showModal!=="function")return;
 showModal("三楼阴影 · 加文的黑市","<p class='lead'>加文从大一号旧长袍里掏出几样来路不明的货，压低声音：“先说好，概不退货。”</p>"+goodsHtml()+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("cp-modal");
}
function buy(id){
 if(!ensure())return;
 const g=GOODS.find(function(x){return x.id===id});if(!g)return;
 const cost=price(g.sickle);
 if(S.gold<cost){toast("加隆不够 · 需要 "+cost+" 加隆");return}
 S.gold-=cost;
 if(id==="cheat"){
  S.flags.popQuizCheat=true;
 }else if(id==="dung"){
  addItem("大粪蛋");
 }else if(id==="map"){
  S.flags.eastwing_map=true;
 }
 S.campusShop[id]=true;
 journal("加文的黑市","花 "+cost+" 加隆从加文手里买了「"+g.name+"」。");
 save();if(typeof renderHUD==="function")renderHUD();
 toast("买到了 · "+g.name);
 market();
}

/* ---------- 学院生活彩蛋（四院真实差异） ---------- */
function houseLife(){
 if(!ensure())return;
 const h=S.house,hm=typeof HOUSES!=="undefined"?HOUSES[h]:null,name=hm?hm.name:"尚未分院";
 let body="";
 if(h==="ravenclaw"){
  body="<p class='lead'>青铜鹰环在月光下泛着冷光。门边的石座上刻着一行小字：「答得上来，门自己会开。」</p>"+
   "<p class='small'>你已记住 "+((S.flags.riddleDone||[]).length)+" 道谜题的答案。答对一题，学识 +1。</p>"+
   "<div style='margin-top:10px'><button class='btn sm' onclick='HWCampusFlavor.riddle()'>去解一道鹰环谜题 →</button></div>";
 }else if(h==="gryffindor"){
  body="<p class='lead'>壁炉里的火越烧越旺。有人把一袋糖豆扔进锅里，鬼故事讲到最后，整个休息室都在起哄。</p>"+
   "<p class='small'>本院赢下魁地奇后，夜里会自动触发【通宵壁炉派对】；也可以去球场看台凑个热闹。</p>"+
   "<div style='margin-top:10px'><button class='btn sm' onclick='HWCampusFlavor.stand()'>去魁地奇看台 →</button></div>";
 }else if(h==="hufflepuff"){
  body="<p class='lead'>休息室紧挨着地下厨房。深夜闲逛时，小精灵端来的热牛奶和夜宵几乎从不断顿。</p>"+
   "<p class='small'>这是全院公认的默契：这里没有恶意排挤，只有一句「要先垫垫肚子吗？」</p>"+
   "<div style='margin-top:10px'><button class='btn ghost sm' onclick='HWCampusFlavor.gossip()'>看看今天的流言板 →</button></div>";
 }else if(h==="slytherin"){
  body="<p class='lead'>绿色皮沙发上方的巨大玻璃窗外，黑湖深处偶尔缓缓游过一条人鱼，或是巨乌贼的一条触手。</p>"+
   "<p class='small'>在壁炉边交际，还能打听到其他学院不知道的「教授评分偏好」。</p>"+
   "<div style='margin-top:10px'><button class='btn sm' onclick='HWCampusPeople.slytherinScoop()'>在壁炉边打听评分偏好 →</button></div>";
 }else{
  body="<p class='lead'>分院帽还在等你。选定学院后，这里会出现属于你的休息室日常。</p>";
 }
 showModal("学院生活 · "+name,"<p class='small'>四座休息室各有各的活法。以下内容按你当前的学院显示，不消耗时段。</p>"+body+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
}
function slytherinScoop(){
 if(!ensure())return;
 const used=!!S.flags.scoopDone;
 const line=used?"壁炉边的低语今天已经散了。明天再来，也许能听到别的。":
  "你靠在绿色皮沙发上，听起来像无意插话的几句闲谈：「布莱克伍德看配比，不看颜色；马奇班对字迹比对内容还挑剔；温克教授欣赏敢打歪的人。」洞察 +1。";
 if(!used){S.flags.scoopDone=true;if(typeof mod==="function")mod("insight",1)}
 journal("学院生活",line);save();if(typeof renderHUD==="function")renderHUD();
 showModal("壁炉边 · 评分偏好","<p class='lead'>"+line+"</p>"+(used?"":"<p class='small'>洞察 +1</p>")+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.houseLife()'>← 返回学院生活</button></div>");
}

/* 面板只负责指路：把玩家送到对应场景，事件由场景里的互动点按 E 触发，不在面板里远程代做。 */
function goThere(place){
 if(typeof closeModal==="function")closeModal();
 if(typeof changeScene==="function")changeScene(place);
 if(typeof toast==="function"){
  const sc=(typeof SCENES!=="undefined"&&SCENES[place]&&SCENES[place].name)||place;
  toast("到了"+sc+" · 找现场的人或牌子按 E");
 }
}

/* ---------- 统一入口 ---------- */
function open(){
 if(typeof showModal!=="function")return;
 if(!ensure())return;
 const seenDet=(S.flags.campusSeen&&S.flags.campusSeen.detention||[]).length;
 const seenInf=(S.flags.campusSeen&&S.flags.campusSeen.infirmary||[]).length;
 let h="<p class='lead'>城堡里每天都有新动静。下面只记着该去哪儿——到了地方，自己按 E。</p>";
 h+="<div class='cp-grid'>";
 const tile=(place,title,where)=>"<button class='cp-tile' onclick=\"HWCampusPeople.goThere(\'"+place+"\')\"><b>"+title+"</b><span>"+where+"</span></button>";
 h+=tile("hall","早餐流言板","大礼堂 · 长桌");
 h+=tile("common","猫头鹰家书","公共休息室 · 壁炉");
 h+=tile("common","学院生活","公共休息室 · 四院壁炉");
 h+=tile("quidditch","魁地奇看台","魁地奇球场 · 看台");
 h+=tile("corridor","青铜鹰环谜题","画像走廊 · 鹰环");
 h+=tile("diagon","加文的黑市","对角巷 · 拐角铺子");
 h+=tile("dungeon","禁闭与校医院","地窖 · 禁闭室");
 h+="</div>";
 h+="<p class='small' style='margin-top:12px'>这些事不会因为你在这里点一下就发生。走到对应的地方，找那儿的人或牌子按 E。</p>";
 showModal("校园生活",h);
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("cp-modal");
}

function style(){
 if(document.getElementById("cpStyle"))return;
 const s=document.createElement("style");s.id="cpStyle";s.textContent=[
  ".modal.cp-modal{max-width:min(720px,94vw);max-height:82vh}",
  ".cp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px}",
  ".cp-tile{display:block;text-align:left;padding:12px 14px;border:1px solid rgba(109,74,37,.45);border-radius:6px;background:linear-gradient(180deg,rgba(255,250,232,.72),rgba(238,222,186,.62));color:#3b2b1d;cursor:pointer;transition:transform .12s,box-shadow .12s}",
  ".cp-tile:hover{transform:translateY(-2px);box-shadow:0 5px 14px rgba(80,52,18,.22)}",
  ".cp-tile b{display:block;font-size:15px;font-family:Georgia,'Songti SC',serif;color:#5a3a17}",
  ".cp-tile span{display:block;font-size:12px;opacity:.75;margin-top:4px}",
  ".cp-wallet{padding:8px 10px;border:1px solid rgba(109,74,37,.3);border-radius:5px;margin:10px 0;color:#4a3420}",
  ".cp-good{padding:10px 12px;border:1px solid rgba(109,74,37,.3);border-radius:5px;margin:8px 0;background:rgba(255,250,232,.45)}",
  ".cp-good-top{display:flex;justify-content:space-between;gap:10px;font-size:13px;color:#4a3420}",
  ".cp-good-top span{color:#8a5f22;white-space:nowrap}",
  ".cp-good .small{margin:6px 0;line-height:1.6}",
  ".cp-owned{font-size:12px;color:#3a7a4a;margin-top:6px}",
  "@media(max-width:620px){.cp-grid{grid-template-columns:1fr}}"
 ].join("\n");
 document.head.appendChild(s);
}

/* 课堂小抄：下一次上课自动生效（包装 takeClass，避免改核心文件） */
function wrapClass(){
 if(typeof window.takeClass!=="function"||window.takeClass.__cpClass)return;
 const old=window.takeClass;
 const wrapped=function(k){
  if(ensure()&&S.flags.popQuizCheat&&typeof mod==="function"){
   S.flags.popQuizCheat=false;
   mod("knowledge",5);mod("points",5);
   journal("加文的小抄","昨天的课堂提问正好命中了小抄上的题目。你从容答对，学识 +5、学院分 +5。");
   toast("课堂提问命中 · 学识 +5 / 学院分 +5");
   save();
  }
  return old.apply(this,arguments);
 };
 wrapped.__cpClass=true;window.takeClass=wrapped;
}

/* 决斗落败后，大粪蛋自动脱身（包装 battleFinish） */
function wrapBattleFinish(){
 if(typeof window.battleFinish!=="function"||window.battleFinish.__cpBattle)return;
 const old=window.battleFinish;
 const wrapped=function(){
  let lost=false;
  window.__cpDungUsed=false;
  try{lost=!!(window.battle&&window.battle.win===false)}catch(e){HWSoft.warn("campus-people",e)}
  const r=old.apply(this,arguments);
  if(lost&&ensure()&&hasItem("大粪蛋")){
   window.__cpDungUsed=true;
   S.items.splice(S.items.indexOf("大粪蛋"),1);
   if(typeof mod==="function")mod("energy",12);
   journal("大粪蛋","落败的一瞬间你捏碎大粪蛋，刺鼻的烟雾炸开，你趁乱溜出了决斗台。体力恢复 12。");
   toast("大粪蛋生效 · 你脱身了");save();
   if(typeof renderHUD==="function")renderHUD();
  }
  return r;
 };
 wrapped.__cpBattle=true;window.battleFinish=wrapped;
}

style();wrapClass();wrapBattleFinish();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){wrapClass();wrapBattleFinish()});

window.HWCampusPeople={
 open:open,goThere:goThere,market:market,buy:buy,houseLife:houseLife,slytherinScoop:slytherinScoop,
 npcs:NEW_NPCS,goods:GOODS,sickleToGold:SICKLE,
 hasItem:hasItem,addItem:addItem,
 test:function(){
  const hasNpc=NEW_NPCS.every(function(n){return NPCS.some(function(x){return x.id===n.id})});
  const personas=["toby","barnaby","gavin","fleming","blackwood","marchbanks","wink"].every(function(k){return !!(typeof NPC_PERSONA!=="undefined"&&NPC_PERSONA[k])});
  return hasNpc&&personas&&GOODS.length===3&&typeof window.HWCampusPeople.buy==="function"&&
    typeof window.takeClass==="function"&&!!window.takeClass.__cpClass&&!!document.getElementById("cpStyle");
 }
};
})();
