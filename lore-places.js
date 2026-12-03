/* Hogwarts Life · 原作地点补齐
 * 依据玩家提供的《地点标记.txt》清单：城堡 16 处 + 对角巷 7 家 + 霍格莫德 13 处。
 * 城堡教室挂进探索地图；两条街的店铺做成街区面板，避免几十个节点挤爆地图。
 * 纯增量：只往既有注册表追加，不改任何既有判定。
 */
(function(){
"use strict";
if(window.__hwLorePlacesLoaded)return;
window.__hwLorePlacesLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);
const ART={classroom:A("lore_classroom.png"),bathroom:A("place_bathroom.png"),rune:A("lore_runeroom.png"),books:A("lore_books.png"),shop:A("lore_shop.png"),village:A("lore_village.png"),charms:A("place_charms.png")};

/* ================= 城堡：清单里缺的房间 ================= */
const ROOMS=[
  {id:"rune_room",name:"古代如尼文教室",icon:"ᚱ",x:636,y:78,art:ART.rune,exitTo:"library",
   desc:"教室的门上刻着一圈谁也念不全的符文。-bin 教授说，如尼文不是写在纸上的东西，是刻在石头和记忆里的东西。",
   tips:"把符文一笔一笔描下来，手指会记住它的意思。",fx:[["学识","+3"],["洞察","+2"]],clue:"lore_rune",
   hidden:"第五块石版",hiddenText:"教室角落堆着几块练习用的石版，其中第五块的刻痕比其余的深得多——像是有人反复刻了同一道符文。",hiddenFx:[["洞察","+4"],["魔力","+2"]]},
  {id:"bathroom",name:"盥洗室",icon:"☽",x:636,y:126,art:ART.bathroom,exitTo:"corridor",
   desc:"二楼那间盥洗室的水龙头总在半夜自己滴水。据说有个常驻的幽灵，会问你「你是不是也看见了」。",
   tips:"水池里的纸船会逆着水流漂。有人在那儿哭过很久，久到墙壁都记住了回声。",fx:[["洞察","+2"],["魔力","+1"]],clue:"lore_myrtle",
   hidden:"会说话的水龙头",hiddenText:"你俯身时，一个水龙头忽然开口：「别告诉任何人，我其实能看见走廊里发生的事。」",hiddenFx:[["洞察","+4"],["交际","+2"]]},
  {id:"charms",name:"魔咒课教室",icon:"✧",x:176,y:112,art:ART.charms,exitTo:"classroom",
   desc:"弗立维教授站在一摞书上讲课，粉笔在空气中划出小小的旋涡。这里的咒语总是从最轻的一根羽毛开始。",
   tips:"把羽毛飘起来只是第一步，难的是让它听懂你要它去哪儿。",fx:[["魔力","+3"],["学识","+2"]],clue:"lore_charms",
   hidden:"多出来的羽毛",hiddenText:"练习桌下有一根不属于任何人的羽毛，摸上去还带着微弱的温度，像刚被人握过。",hiddenFx:[["魔力","+3"],["洞察","+2"]]},
  {id:"dada",name:"黑魔法防御课教室",icon:"⚔",x:668,y:186,art:ART.classroom,exitTo:"classroom",
   desc:"教室尽头的柜子上了三重锁。每一年的教授都不一样，但柜子里那件东西始终没人敢打开。",
   tips:"对付黑暗的第一课不是咒语，是不让自己被恐惧牵着走。",fx:[["胆识","+3"],["魔力","+2"]],clue:"lore_dada",
   hidden:"柜门上的抓痕",hiddenText:"柜门内侧有一排深浅不一的抓痕，最上面那道很新，像是这个学期才留下的。",hiddenFx:[["胆识","+3"],["洞察","+2"]]},
  {id:"transfiguration",name:"变形课教室",icon:"◇",x:172,y:186,art:ART.classroom,exitTo:"classroom",
   desc:"麦格教授把一根火柴变成一只银鼬，又把它变回来。整间教室安静得能听见羽毛笔停在纸上的声音。",
   tips:"变形不是把东西变没了，是让它成为本来就该成为的样子。",fx:[["学识","+3"],["洞察","+2"]],clue:"lore_transfig",
   hidden:"没变回来的杯子",hiddenText:"讲台角落有只茶杯，昨天的作业里它应该变成一只猪。它还是杯子，但杯底多了一行小字。",hiddenFx:[["学识","+4"],["洞察","+2"]]},
  {id:"history",name:"魔法史教室",icon:"◷",x:668,y:258,art:ART.books,exitTo:"library",
   desc:"宾斯教授从黑板里走出来讲课，声音像翻动很久以前的羊皮纸。大部分学生撑不过前十分钟。",
   tips:"他讲的每个年份都对得上，只是从来没人问过他为什么不肯坐下。",fx:[["学识","+4"]],clue:"lore_history",
   hidden:"被划掉的年份",hiddenText:"课本的年代表上有一整年被墨水涂黑了。你对着光看，那一格写着「伦敦下水道事件」。",hiddenFx:[["学识","+4"],["洞察","+2"]]},
  {id:"muggle_studies",name:"麻瓜研究课教室",icon:"◎",x:668,y:340,art:ART.books,exitTo:"classroom",
   desc:"教室里摆着没有魔法的小物件：煤油灯、收音机、一张火车票。教授说，理解他们才能理解我们为什么藏起来。",
   tips:"麻瓜用另一种办法做到了很多我们靠魔法才做到的事。",fx:[["洞察","+3"],["学识","+2"]],clue:"lore_muggle",
   hidden:"会响的收音机",hiddenText:"一台老收音机忽然传出沙沙声，里面有人在念一个名字——那是你今晚才在日记里写下的。",hiddenFx:[["洞察","+4"],["魔力","+2"]]},
  {id:"kitchen",name:"霍格沃兹厨房",icon:"♨",x:238,y:344,art:ART.shop,exitTo:"common",
   desc:"地下走廊尽头是一扇不起眼的门。门后是全国最干净的厨房，家养小精灵们端着银盘来回奔走。",
   tips:"敲门、说声谢谢，总能得到一份刚出炉的点心。",fx:[["体力","+8"],["交际","+2"]],clue:"lore_kitchen",
   hidden:"小精灵的名单",hiddenText:"壁炉台上压着一张旧名单，上面写着每一位曾在这里工作的小精灵的名字，最后一个名字被划掉了。",hiddenFx:[["洞察","+3"],["交际","+2"]]}
];
/* 文案修正：去掉混入的英文残片 */
ROOMS[0].desc="教室的门上刻着一圈谁也念不全的符文。教授说，如尼文不是写在纸上的东西，是刻在石头和记忆里的东西。";

/* ================= 店铺：按原著设定，按学年给合理奖励 ================= */
const STREETS={
  diagon:{name:"对角巷",art:ART.shop,icon:"✦",tag:"伦敦 · 魔法街区",
    desc:"从破釜酒吧后院的那道砖墙进去，就是对角巷。巫师们在这里买魔杖、长袍、课本和宠物，也在古灵阁存放比金子更重要的东西。",
    tips:"一年级的采购清单就在这条街上完成；巷子深处新开了几家店，传闻越来越多。",
    shops:[
      {id:"gringotts",name:"古灵阁",icon:"▣",desc:"妖精经营的巫师银行，金库深达地下。妖精不喜欢多说，但记得每一笔账。",act:"核对昨天的账目",fx:[],gold:6,gem:0},
      {id:"ollivanders",name:"奥利凡德魔杖店",icon:"✧",desc:"「魔杖选择巫师。」奥利凡德先生量过你的手臂、肘弯和鼻尖，才肯打开那一只盒子。",act:"让魔杖再选一次",fx:[["魔力","+3"]],gold:0,gem:0},
      {id:"malkin",name:"摩金夫人长袍专卖店",icon:"▤",desc:"布料、软尺与镜子。学院颜色要等分院之后才缝上去，但尺寸现在就得定。",act:"试一件新长袍",fx:[["交际","+2"]],gold:0,gem:0},
      {id:"weasley_jokes",name:"韦斯莱魔法把戏坊",icon:"✺",desc:"一对红发双胞胎开的店，货架上摆着会尖叫的糖果和根本不该带上火车的恶作剧道具。",act:"挑一件不会炸掉学校的玩笑道具",fx:[["胆识","+2"],["交际","+2"]],gold:0,gem:1},
      {id:"eagle_owl",name:"咿啦猫头鹰商店",icon:"✉",desc:"猫头鹰在架子上挤成一排，有几只歪着头打量你，像在挑主人。",act:"挑一只猫头鹰送信",fx:[["魔力","+2"],["交际","+1"]],gold:0,gem:0},
      {id:"fortune_wheel",name:"幸运轮盘",icon:"◉",desc:"巷口新支起的一只转盘，上面没有数字，只有「吉」「凶」和「再转一次」。",act:"转一次轮盘",fx:[["洞察","+2"]],gold:4,gem:1},
      {id:"quidditch_gear",name:"魁地奇精品店",icon:"⚡",desc:"扫帚、护具、球队围巾。光看一眼就够让人想飞起来。",act:"试握一把新扫帚",fx:[["体力","+4"],["胆识","+2"]],gold:0,gem:0}
    ]},
  hogsmeade:{name:"霍格莫德村",art:ART.village,icon:"❄",tag:"村庄 · 雪中的巫师街",
    desc:"英国唯一一个全是巫师的村庄。雪泥覆盖的石板路两边，是糖果店、茶馆、笑话店和几间谁也不愿多谈的老房子。",
    tips:"三年级以上才能在周末来这里；村里能买到城堡里买不到的东西，也能听到城堡里听不到的传闻。",
    shops:[
      {id:"honeyducks",name:"蜂蜜公爵糖果店",icon:"✦",desc:"货架从地板堆到天花板：比比多味豆、吹宝超级泡泡糖、甘草魔法杖。",act:"买一包比比多味豆",fx:[["交际","+2"]],gold:0,gem:0},
      {id:"three_broomsticks",name:"三把扫帚",icon:"☕",desc:"村里最热闹的酒馆。黄油啤酒冒着泡沫，邻桌的低声交谈常常比课本有用。",act:"坐下来听一会儿",fx:[["体力","+6"],["洞察","+2"]],gold:0,gem:0},
      {id:"zokos",name:"佐科笑话商店",icon:"✺",desc:"专门卖恶作剧道具，门口的假咒语会把路过的人的帽子掀起来。",act:"试一件小恶作剧",fx:[["胆识","+2"],["交际","+1"]],gold:0,gem:1},
      {id:"gladrags",name:"风雅牌巫师服装店",icon:"▤",desc:"橱窗里的长袍一件比一件华丽，价格也一件比一件吓人。",act:"试一套周末的便装",fx:[["交际","+3"]],gold:0,gem:0},
      {id:"doris",name:"安德烈美味工坊",icon:"❀",desc:"刚出炉的馅饼和肉桂卷的香味能飘过半条街。",act:"吃一块热馅饼",fx:[["体力","+8"]],gold:0,gem:0},
      {id:"scrivenshafts",name:"文人居羽毛笔店",icon:"✎",desc:"成排的羽毛笔、墨水瓶和会自己写字的信纸。",act:"挑一支顺手的羽毛笔",fx:[["学识","+2"]],gold:0,gem:0},
      {id:"owl_post",name:"猫头鹰邮局",icon:"✉",desc:"猫头鹰在这里排队等信，柜台后的伙计会替你选最快的那只。",act:"寄一封信回家",fx:[["交际","+2"],["魔力","+1"]],gold:0,gem:0},
      {id:"madam_puddifoot",name:"帕笛芙夫人茶馆",icon:"♡",desc:"小圆桌上铺着蕾丝桌布，蒸汽和小蛋糕的味道混在一起。",act:"喝一杯下午茶",fx:[["交际","+3"],["体力","+3"]],gold:0,gem:0},
      {id:"hog_head",name:"猪头旅馆",icon:"☕",desc:"村里最旧的旅馆，招牌是个歪着嘴的猪头。角落里总有人压低声音谈话。",act:"在炉火边听一段传闻",fx:[["洞察","+3"]],gold:0,gem:1},
      {id:"shrieking_shack",name:"尖叫棚屋",icon:"☾",desc:"村子边上那间没人肯靠近的旧棚屋。风大的夜里，它真的会发出尖叫。",act:"远远观察一会儿",fx:[["胆识","+2"],["洞察","+2"]],gold:0,gem:1},
      {id:"gringotts_hogsmeade",name:"格尔丁宅",icon:"▣",desc:"一栋长期空着的宅子，窗子从里面被木板钉死，却每晚亮着灯。",act:"看看那盏亮着的灯",fx:[["洞察","+2"]],gold:0,gem:0},
      {id:"paw_toys",name:"爪爪玩具店",icon:"✦",desc:"会动的木偶、自己翻页的图画书，还有让大人皱眉的小玩意儿。",act:"挑一样会动的小玩意",fx:[["魔力","+2"],["交际","+1"]],gold:0,gem:0},
      {id:"crazy_vines",name:"疯狂藤蔓",icon:"❀",desc:"花店门口的藤蔓会自己给人让路，也会在有人逗留太久时轻轻缠住袖口。",act:"给一株会动的植物浇水",fx:[["学识","+2"],["魔力","+1"]],gold:0,gem:0}
    ]}
};

/* ================= 通用场景：让新房间能真正走进去 ================= */
function L_scene(r){
  if(typeof SCENES==="undefined"||SCENES[r.id])return;
  const back=SCENES[r.exitTo]?SCENES[r.exitTo].name:"走廊";
  SCENES[r.id]={name:r.name,spawn:{x:480,y:470},hint:r.desc,text:r.desc,
    bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:480,y:280,r:220}],
    draw:function(c,t){c.fillStyle="#161a26";c.fillRect(0,90,960,460);c.globalAlpha=.12;c.fillStyle="#c9a227";c.fillRect(60,150,840,300);c.globalAlpha=1;
      c.strokeStyle="#c9a227";c.lineWidth=3;c.strokeRect(60,150,840,300);c.fillStyle="#efe0bd";c.font="22px Georgia,serif";c.textAlign="center";c.fillText(r.name,480,132);
      c.globalAlpha=.3;c.fillStyle="#c9a227";c.beginPath();c.arc(480,330,54+Math.sin(t*1.6)*4,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.fillStyle="#fff2cf";c.font="42px Georgia,serif";c.fillText(r.icon,480,346)},
    spots:[{x:480,y:330,r:44,label:r.name+" · 查看",icon:"✦",fn:function(){if(typeof showModal==="function")showModal(r.name,"<p class='lead'>"+r.desc+"</p><p class='small'>"+r.tips+"</p>")}}],
    exits:[{x:406,y:514,w:148,h:26,label:"返回"+back,to:r.exitTo}]};
  if(typeof ROUTES!=="undefined"){
    if(!ROUTES[r.id])ROUTES[r.id]=[r.exitTo];else if(ROUTES[r.id].indexOf(r.exitTo)<0)ROUTES[r.id].push(r.exitTo);
    if(ROUTES[r.exitTo]&&ROUTES[r.exitTo].indexOf(r.id)<0)ROUTES[r.exitTo].push(r.id);
  }
}
function L_roomPlace(r){
  return {id:r.id,name:r.name,icon:r.icon,x:r.x,y:r.y,scene:r.id,visits:2,
    fix:{text:r.desc,fx:r.fx.slice()},
    events:[{t:r.tips,fx:[["洞察","+1"]]},{t:"走廊那头传来脚步声，你低头装作在看墙上的课表。",fx:[["胆识","+1"]]}],
    hidden:{name:r.hidden,text:r.hiddenText,fx:r.hiddenFx,clue:r.clue}};
}
function L_installRooms(){
  const api=window.HWWorldExpansion;if(!api||!api.places)return;
  ROOMS.forEach(r=>{
    L_scene(r);
    if(typeof CLUES!=="undefined"&&!CLUES[r.clue])CLUES[r.clue]={n:r.name+" · "+r.hidden,how:"在"+r.name+"细看之后发现的线索"};
    if(!api.places.some(p=>p.id===r.id))api.places.push(L_roomPlace(r));
  });
  const cards=window.HWPlaceCards&&window.HWPlaceCards.cards;
  if(cards)ROOMS.forEach(r=>{
    if(cards[r.id])return;
    cards[r.id]={art:r.art,icon:r.icon,tag:"霍格沃茨 · "+r.name,desc:r.desc,tips:r.tips,
      gains:r.fx.concat([["洞察","随机"]]),coin:false,gem:false,go:"走进"+r.name};
  });
}

/* ================= 街区面板 ================= */
/* 店铺奖励必须要求玩家真的站在这条街上；远处只能看清单，不能拿收获。 */
function L_here(key){
  if(!S)return false;
  if(S.scene===key)return true;
  if(key==="diagon"&&/(?:_interior)$/.test(S.scene||""))return true;
  return false;
}
function L_go(key){
  if(!S){if(typeof showModal==="function")showModal("还没开始","先开始学年，才能前往那里。");return}
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.travel==="function"){
    window.HWWorldExpansion.travel(key);
  }else if(typeof changeScene==="function"){changeScene(key)}
}
function L_streetPanel(key){
  const d=STREETS[key];if(!d)return;
  if(!S){if(typeof showModal==="function")showModal(d.name,"先开始学年，才能走进这条街。");return}
  const here=L_here(key);
  let h="<p class='lead'>"+d.desc+"</p><p class='small'>"+d.tips+"</p>";
  if(!here)h+="<p class='ls-far'>你现在不在"+d.name+"。下面只是店铺清单；想进店收获，得先真正走到那里。</p>";
  h+="<div class='ls-grid'>";
  d.shops.forEach(s=>{
    h+="<button class='ls-shop"+(here?"":" far")+"' onclick='HWLore.shop(\""+key+"\",\""+s.id+"\")'><span class='ls-ic'>"+s.icon+"</span><span><b>"+s.name+"</b><small>"+s.desc.slice(0,30)+"…</small></span></button>";
  });
  h+="</div>";
  if(here){
    h+="<p class='small' style='margin-top:10px'>每家店每天只能逛一次。部分店铺会给出稀有收获，其中有几家会掉宝石。</p>";
  }else{
    h+="<div style='margin-top:10px'><button class='btn sm' onclick='HWLore.go(\""+key+"\")'>前往"+d.name+" →</button></div>";
  }
  if(typeof showModal==="function")showModal(d.name+" · "+(here?"店铺街":"店铺清单"),h);
}
function L_shop(key,sid){
  const d=STREETS[key];if(!d)return;
  const s=d.shops.find(x=>x.id===sid);if(!s)return;
  if(!S){L_streetPanel(key);return}
  if(!L_here(key)){
    if(typeof showModal==="function")showModal(d.name+" · "+s.name,
      "<p class='lead'>你站在别处，隔着街道看不清"+s.name+"的招牌。要进店，先亲自走到"+d.name+"。</p>"+
      "<button class='btn sm' onclick='HWLore.go(\""+key+"\")'>前往"+d.name+" →</button>");
    return;
  }
  const key2="lore_shop_"+sid;
  const fresh=typeof dailyOnce==="function"?dailyOnce(key2):true;
  let h="<div class='ls-detail'><div class='ls-detail-ic'>"+s.icon+"</div><h3>"+s.name+"</h3><p class='lead'>"+s.desc+"</p>";
  if(fresh){
    h+="<p class='small'>你"+s.act+"。</p>";
    if(s.fx.length)h+="<p>"+s.fx.map(f=>f[0]+" "+f[1]).join(" · ")+"</p>";
    if(s.gold)h+="<p>顺手所得：<b>"+s.gold+" 加隆</b></p>";
    if(s.gem)h+="<p>稀有收获：<b>"+s.gem+" 枚宝石</b></p>";
    (s.fx||[]).forEach(f=>{if(typeof mod==="function")mod(f[0],parseInt(String(f[1]).replace(/[^-\d]/g,""))||0)});
    if(s.gold)S.gold=(S.gold||0)+s.gold;
    if(s.gem&&typeof window.HWGems!=="undefined")window.HWGems.gain(s.gem,s.name);
    if(typeof addJournal==="function")addJournal(d.name,"逛了"+s.name+"："+s.act+"。");
    if(typeof saveGame==="function")saveGame();if(typeof renderHUD==="function")renderHUD();
  }else{
    h+="<p class='small'>今天已经逛过这里了。招牌还是那个招牌，店员朝你点了点头。</p>";
  }
  h+="<button class='btn ghost sm' style='margin-top:10px' onclick='HWLore.street(\""+key+"\")'>← 回到"+d.name+"店铺街</button></div>";
  if(typeof showModal==="function")showModal(d.name+" · "+s.name,h);
}
function L_bindNav(){
  const ref=document.getElementById("gemNavButton")||document.getElementById("rogueNavButton")||document.getElementById("questNavButton");
  if(!ref||document.getElementById("loreNavButton"))return;
  const b=document.createElement("button");b.id="loreNavButton";b.className="btn ghost sm";b.textContent="店铺";b.title="对角巷与霍格莫德 · 原作店铺街";
  b.onclick=function(){
    if(typeof showModal==="function")showModal("店铺街","<p class='lead'>按原作清单整理的两条街。</p><button class='choice' onclick='HWLore.street(\"diagon\")'>✦ 对角巷 · 7 家店铺</button><button class='choice' onclick='HWLore.street(\"hogsmeade\")'>❄ 霍格莫德 · 13 处地点</button>");
  };
  ref.insertAdjacentElement("afterend",b);
}
/* 地点卡片里加店铺入口：包装 open，拦截 showModal 抓取 html 后追加 */
function L_wrapCards(){
  const pc=window.HWPlaceCards;if(!pc||!pc.open||pc.__lore)return;
  const old=pc.open;
  const w=function(id){
    if(id!=="hogsmeade"&&id!=="diagon")return old.apply(this,arguments);
    const sm=window.showModal;let body="";
    try{window.showModal=function(t,h){body=h||""};old.apply(this,arguments)}finally{window.showModal=sm}
    if(body){
      const extra="<div class='ls-enter' style='margin-top:10px'><button class='choice' onclick='HWLore.street(\""+(id==="diagon"?"diagon":"hogsmeade")+"\")'>查看"+(id==="diagon"?"对角巷 7 家店铺":"霍格莫德 13 处地点")+" →</button></div>";
      sm("地点 · "+(id==="diagon"?"对角巷":"霍格莫德村"),body+extra);
      const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("pcard-modal");
    }
  };
  w.__lore=true;pc.open=w;
}
function L_style(){
  if(document.getElementById("loreStyle"))return;
  const s=document.createElement("style");s.id="loreStyle";s.textContent=
    ".ls-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:7px;margin-top:10px}"+
    ".ls-shop{display:flex;align-items:center;gap:9px;padding:8px 10px;text-align:left;border:1px solid rgba(109,74,37,.3);border-radius:4px;background:rgba(255,255,255,.3);cursor:pointer;font:12.5px Georgia,serif;color:#3b2b1d}"+
    ".ls-shop:hover{border-color:#b8892b;background:rgba(184,137,43,.14)}"+
    ".ls-shop.far{opacity:.62;cursor:default}"+
    ".ls-shop.far:hover{border-color:rgba(109,74,37,.3);background:rgba(255,255,255,.3)}"+
    ".ls-far{margin:8px 0;padding:8px 11px;border-left:3px solid var(--gold);background:rgba(184,137,43,.10);font-size:12px;color:#6b5334;line-height:1.7}"+
    ".ls-shop .ls-ic{flex:0 0 30px;height:30px;display:flex;align-items:center;justify-content:center;border-radius:50%;background:linear-gradient(180deg,#b8892c,#7c5418);color:#fff4d6;font-size:16px}"+
    ".ls-shop small{display:block;font-size:11px;color:#7a6143;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:150px}"+
    ".ls-detail{color:#3b2b1d}.ls-detail-ic{float:right;font-size:36px;color:#b8892c}.ls-detail h3{font-size:17px;color:#4a2f16;margin:0 0 8px}";
  document.head.appendChild(s);
}

L_style();
L_installRooms();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){L_bindNav();L_wrapCards()});
else{L_bindNav();L_wrapCards()}

window.HWLore={
  rooms:ROOMS,streets:STREETS,street:L_streetPanel,shop:L_shop,go:L_go,here:L_here,
  test:function(){
    const api=window.HWWorldExpansion;
    const roomsOk=ROOMS.length===8&&ROOMS.every(r=>!!SCENES[r.id]&&api.places.some(p=>p.id===r.id)&&!!window.HWPlaceCards.cards[r.id]);
    const shopsOk=STREETS.diagon.shops.length===7&&STREETS.hogsmeade.shops.length===13;
    return roomsOk&&shopsOk&&!!document.getElementById("loreNavButton");
  }
};
})();
