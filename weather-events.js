/* Hogwarts Life · 天气事件层
 * 让天气不只是画面：不同天气遇到不同的事，NPC 也因天气改行程、说不同的话。
 * 在原全部模块之后加载，纯包装增量；不覆盖任何既有剧情判定。
 * 所有收益经 dailyOnce 防刷，暑假冻结核心属性成长。
 */
(function(){
"use strict";
if(window.__hwWeatherEventsLoaded)return;
window.__hwWeatherEventsLoaded=true;

const WX=window.HWWorldExpansion;

/* ---------- 天气 → 地点专属事件 ---------- */
/* key 为天气名，值为事件数组；每个事件 place 限定地点（"*" 表示任意地点）。 */
const WX_EVENTS={
  "晴":[
    {place:"courtyard",t:"阳光穿过彩窗落在喷泉边，几名学生摊开书晒着太阳。你也坐下读了会儿，暖意让思路格外清楚。",fx:[["学识","+1"],["体力","+3"]]},
    {place:"quidditch",t:"天朗气清，球场看台上挤满了人。奥利弗把扫帚递给你：趁风好，练两圈。",fx:[["体力","+3"],["胆识","+1"]]},
    {place:"forest",t:"阳光从树冠缝隙漏下来，照亮一小片蕨丛。你在光斑里发现一只罕见的银斑蝶。",fx:[["洞察","+2"],["魔力","+1"]]},
    {place:"hogsmeade",t:"晴日里的霍格莫德格外热闹，蜂蜜公爵门口排着队。你在街角捡到一枚亮晶晶的糖纸。",fx:[["交际","+2"]]},
    {place:"*",t:"难得的好天气，连画像们都把画框挪到有光的地方。你走在路上，心情也跟着亮堂起来。",fx:[["体力","+3"]]}
  ],
  "小雨":[
    {place:"courtyard",t:"雨点打在喷泉的水面上，一只猫头鹰躲在雕像背后，羽毛全湿了。你把它抱到廊下，它抖了抖水，歪头看你。",fx:[["魔力","+2"],["交际","+1"]]},
    {place:"greenhouse",t:"雨声敲着温室玻璃，植物们像是被唤醒，藤蔓轻轻摆动。斯普劳特教授让你帮忙收拢怕水的幼苗。",fx:[["学识","+2"],["体力","-2"]]},
    {place:"corridor",t:"走廊的画像们抱怨潮气弄花了颜料，一位骑士请你把他的画框往里挪两寸，免得雨水飘进来。",fx:[["交际","+2"]]},
    {place:"staircase",t:"雨水顺着高窗流下，楼梯间的台阶有点滑。你扶着栏杆慢慢走，反而注意到墙上一块松动的砖。",fx:[["洞察","+2"],["体力","-1"]]},
    {place:"*",t:"细雨把城堡的石墙洗得发亮。你撑着伞穿过庭院，魔杖尖凝出一颗小水珠，久久不落。",fx:[["魔力","+2"]]}
  ],
  "薄雾":[
    {place:"staircase",t:"浓雾从楼梯口灌进来，台阶在雾里若隐若现。你听见身后有人叫你的名字，回头却空无一人。",fx:[["胆识","+2"],["洞察","+1"]]},
    {place:"courtyard",t:"黑湖方向升起一片白雾，喷泉的轮廓变得模糊。雾里传来一声熟悉的猫头鹰叫，却看不见影子。",fx:[["魔力","+2"],["洞察","+1"]]},
    {place:"corridor",t:"画像走廊被雾气笼罩，画像里的人纷纷探出头张望。有人低声说：雾天，总有人会走错门。",fx:[["洞察","+2"]]},
    {place:"forest",t:"雾里的禁林边缘看不真切，你听见脚步声在树间绕圈。你决定不往深处走，记下这个奇怪的现象。",fx:[["胆识","+2"],["体力","-2"]]},
    {place:"*",t:"雾气钻进城堡的每一道缝隙，词语似乎也变得含糊。你念了个咒，雾散开一小圈，很快又合拢。",fx:[["魔力","+2"],["洞察","+1"]]}
  ],
  "多云":[
    {place:"hall",t:"云影掠过礼堂天花板，阳光忽明忽暗。长桌尽头有人正低声交换卡片，看见你便各自坐直。",fx:[["交际","+1"]]},
    {place:"clocktower",t:"云层压得很低，钟楼的指针在阴影里格外清晰。你数了数，今天只敲了十二下——本该如此，你却莫名松了口气。",fx:[["洞察","+2"]]},
    {place:"hogsmeade",t:"云影掠过村庄，蜂蜜公爵的招牌在风里轻晃。街角有人朝你招手，是同学院的同学。",fx:[["交际","+2"]]},
    {place:"*",t:"天色半明半暗，像有人把光调暗了一格。你趁着这柔和的光线，把一段一直记不牢的咒语背熟了。",fx:[["学识","+1"],["魔力","+1"]]}
  ],
  "星夜":[
    {place:"courtyard",t:"星空倒映在喷泉的水面上，你看见一颗流星划过——也许只是错觉。你许了个愿，没告诉任何人。",fx:[["魔力","+2"],["洞察","+1"]]},
    {place:"clocktower",t:"夜空清澈，钟面上的星图被月光照亮。你忽然发现其中一个星座的位置是空的，像是被谁抹掉了。",fx:[["洞察","+3"]]},
    {place:"dorm",t:"月光洒在窗台，一只银色猫头鹰停在那里，眼睛像两颗小星星。它没有带来信，只是安静地陪你坐了会儿。",fx:[["魔力","+2"],["体力","+3"]]},
    {place:"*",t:"夜里城堡安静下来，只有远处传来更夫的脚步。你借着星光把今天的事在心里过了一遍。",fx:[["洞察","+1"],["魔力","+1"]]}
  ],
  "雪":[
    {place:"courtyard",t:"雪落无声，喷泉结了一层薄冰。你在雪地上发现一串不属于任何人的脚印，绕着花坛走了一圈又消失。",fx:[["洞察","+2"],["胆识","+1"]]},
    {place:"greenhouse",t:"温室玻璃上结着霜花，里面的植物却开得正盛。斯普劳特教授递给你一把小刷子，让你帮忙除霜。",fx:[["学识","+2"],["体力","+2"]]},
    {place:"hall",t:"雪片从礼堂高窗飘进来，落在热汤里就化了。有人打赌谁能接住最多的雪花，你加入后赢了一小把加隆。",fx:[["交际","+2"],["加隆","+3"]]},
    {place:"*",t:"雪把城堡的轮廓勾成一条白线。你在回廊里呵着气搓手，忽然觉得这座城堡冬天也并不冷。",fx:[["体力","+3"],["交际","+1"]]}
  ],
  "阴雪":[
    {place:"corridor",t:"天色阴沉，雪粒打在窗玻璃上。画像们挤在一起取暖，谁也不肯说话，只有一位小声嘀咕：这天气，适合翻旧账。",fx:[["交际","+1"],["洞察","+1"]]},
    {place:"staircase",t:"楼梯上的积雪被人踩出脚印，却只上不下。你顺着脚印走到一半，它们凭空消失了。",fx:[["洞察","+3"],["胆识","+1"]]},
    {place:"common",t:"壁炉烧得比平时旺。有人把一杯热可可塞进你手里：这种天气，谁都不该一个人待着。",fx:[["体力","+6"],["交际","+2"]]},
    {place:"*",t:"阴雪天，城堡像被盖上一层灰白的布。你缩在壁炉边翻开日记，把这一学期的事重新读了一遍。",fx:[["洞察","+2"],["体力","+3"]]}
  ],
  "晴雪":[
    {place:"quidditch",t:"雪后的球场格外明亮。奥利弗在雪地上划出一道弧线：来试试雪地飞行？风比你想的稳。",fx:[["胆识","+2"],["体力","-2"]]},
    {place:"forest",t:"雪光照亮林间小路，一只银狐在树后看你。它没有跑，只是歪了歪头，像在等你跟上去。",fx:[["魔力","+2"],["洞察","+1"]]},
    {place:"courtyard",t:"雪停了，阳光从云缝里照下来。喷泉边的雪堆上，有人用树枝写了一行字，字迹被冻得清清楚楚。",fx:[["洞察","+2"],["魔力","+1"]]},
    {place:"*",t:"雪后在阳光里走，空气冷得发亮。你吸了一口气，觉得整个人都清醒了。",fx:[["体力","+4"],["魔力","+1"]]}
  ]
};

/* ---------- NPC 天气对话：恶劣天气里，人会说不同的话 ---------- */
const WX_NPC={
  "小雨":{
    ivia:"艾薇把书顶在头上挡雨，看见你忍不住笑：图书管理员要是看见我这样，准得罚我抄书名。",
    luca:"卢卡站在廊下看雨，忽然说：你听，雨天的城堡回声不一样，像有人在另一条走廊里念咒。",
    nina:"妮娜披着雨披从温室出来：下雨天植物长得最快，你明天再来看，肯定又高了一截。"
  },
  "薄雾":{
    luca:"卢卡压低声音：雾天别一个人走楼梯，我上次就差点走进一间不该在的教室。",
    ivia:"艾薇望着雾里的黑湖：书上说雾是幻觉的温床，可我总觉得，雾里藏着真东西。"
  },
  "雪":{
    nina:"妮娜堆了个歪歪扭扭的小雪人，非说它长得像皮皮鬼，还等你来评理。",
    finn:"奥利弗拍掉肩上的雪：这种天气飞不了，不过我可以教你辨认风往哪儿吹。",
    luca:"卢卡在雪地里画了个圈：据说霍格沃茨的雪从不落进某几扇窗，我一直在找是哪几扇。"
  },
  "阴雪":{
    nina:"妮娜缩在温室里给植物盖毯子：它们怕冷，我比它们更怕。",
    finn:"奥利弗从球场回来，眉毛上结着霜：今天连扫帚都不肯起飞，我懂它的心情。"
  },
  "晴雪":{
    finn:"奥利弗眼睛一亮：雪停了！你要不要去球场，我教你雪地降落——保证不摔。",
    ivia:"艾薇坐在窗边晒雪光：都说雪后最安静，可我总觉得，安静里藏着最多秘密。"
  },
  "星夜":{
    luca:"卢卡指着夜空：晚上城堡会露出白天的样子，你看见过吗？那些画像，会偷偷换位置。",
    ivia:"艾薇合上书：星星这么亮的时候，最适合想一个还没想明白的问题。"
  }
};

/* 恶劣天气：户外 NPC 改到室内（按原地点映射到就近的室内地点） */
const WX_BAD=["小雨","雪","阴雪","薄雾"];
const WX_INDOOR={courtyard:"common",quidditch:"common",forest:"greenhouse",hall:"common"};

function WX_weather(){
  if(typeof S==="undefined"||!S)return "晴";
  try{if(WX&&typeof WX.weather==="function")return WX.weather()||"晴"}catch(e){HWSoft.warn("weather-events",e)}
  return "晴";
}
function WX_holiday(){
  try{return !!(typeof S!=="undefined"&&S&&S.flags&&S.flags.holiday)}catch(e){return false}
}
function WX_cap(){
  /* 暑假冻结核心五维成长：只保留体力/魔力这类日常恢复 */
  return WX_holiday();
}
function WX_apply(fx){
  if(WX_cap()&&Array.isArray(fx)){
    fx=fx.filter(f=>["体力","魔力"].indexOf(f[0])>=0);
  }
  if(fx&&fx.length&&typeof applyFx==="function")applyFx(fx);
  return fx;
}
/* 天气事件的确定性选择：同一天+同一地点+同一天气，结果稳定，避免反复点刷不同的事 */
function WX_pick(list,salt){
  const d=(typeof S!=="undefined"&&S&&Number(S.day))||1;
  const y=(typeof S!=="undefined"&&S&&Number(S.year))||1;
  return list[(d*7+y*3+salt)%list.length];
}
function WX_poolForPlace(w,place){
  const list=WX_EVENTS[w]||[];
  const at=list.filter(x=>x.place===place),any=list.filter(x=>x.place==="*");
  return at.concat(any);
}
function WX_gain(ev,title){
  const fx=WX_apply(ev.fx);
  if(typeof addJournal==="function")addJournal("天气 · "+WX_weather(),ev.t);
  if(typeof toast==="function")toast(title||"天气遭遇");
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  const body="<p class='lead'>"+ev.t+"</p>"+(fxHtml&&fxHtml(fx)?fxHtml(fx):"")+"<p class='small' style='margin-top:10px;opacity:.65'>这是"+(WX_weather())+"天才有的遭遇，明天换个天气就不一样了。</p>";
  if(typeof showModal==="function")showModal(title||("天气 · "+WX_weather()),body);
}
function WX_tip(){
  const w=WX_weather();
  const map={"晴":"好天气，户外会遇到好事","小雨":"带伞出门，廊下有人躲雨","薄雾":"雾里看不清，留意脚步声","多云":"光影变换，适合温习","星夜":"夜里城堡会露出另一副样子","雪":"雪地里有脚印和雪人","阴雪":"室内最暖，找人去壁炉边","晴雪":"雪后球场和禁林值得一看"};
  return "天气影响 · "+(map[w]||"留意周遭");
}

/* ---------- 包装：地点动静随天气变化 ---------- */
const WX_oldPlaceEvent=WX?WX.placeEvent:null;
function WX_placeEvent(id){
  const w=WX_weather();
  const ok=(typeof dailyOnce==="function")?dailyOnce("wx-place-"+w+"-"+id):true;
  if(ok){
    const pool=WX_poolForPlace(w,id);
    if(pool.length){
      const ev=WX_pick(pool,id.length);
      WX_gain(ev,(SCENES&&SCENES[id]?SCENES[id].name:id)+" · "+w+"里的遭遇");
      return;
    }
  }
  return WX_oldPlaceEvent?WX_oldPlaceEvent.apply(this,arguments):undefined;
}

/* ---------- 包装：NPC 行程与对话随天气变化 ---------- */
function WX_indoorAdjust(place){
  if(WX_holiday())return place;
  if(WX_BAD.indexOf(WX_weather())<0)return place;
  return WX_INDOOR[place]||place;
}
const WX_oldWhereIs=WX?WX.whereIs:null;
function WX_whereIs(id){
  const base=WX_oldWhereIs?WX_oldWhereIs.apply(this,arguments):null;
  if(!base||WX_holiday())return base;/* 暑假保持自由，不改行程 */
  if(WX_BAD.indexOf(WX_weather())<0)return base;
  return WX_INDOOR[base]||base;
}
const WX_oldFind=WX?WX.findPerson:null;
function WX_findPerson(id){
  const r=WX_oldFind?WX_oldFind.apply(this,arguments):undefined;
  const w=WX_weather(),line=WX_NPC[w]&&WX_NPC[w][id];
  /* 代入感修复：找人只是导航，绝不在「点找人」时自动闲谈加属性。
     天气闲谈若保留，也只能在真正走近按 E 交谈时发生；这里不再代玩家决定。 */
  if(false&&line&&typeof dailyOnce==="function"&&dailyOnce("wx-npc-"+w+"-"+id)){
    const name=(WX&&WX.places)?null:null;/* 名称从 NPC 表读取 */
    const label=(typeof NPCS!=="undefined"&&Array.isArray(NPCS))?(NPCS.find(n=>n.id===id)||{}).name:"熟人";
    if(typeof addJournal==="function")addJournal("天气 · 闲谈",(label||id)+"："+line.replace(/[“”]/g,""));
    const fx=[["交际","+1"]],applied=WX_apply(fx);
    if(typeof showModal==="function")showModal(label||"城堡里的人","<p class='lead'>"+line+"</p>"+(fxHtml&&fxHtml(applied)?fxHtml(applied):"")+"<p class='small' style='margin-top:8px;opacity:.65'>"+w+"天的闲谈。</p>");
  }
  return r;
}

/* ---------- 包装：状态条显示天气影响 ---------- */
const WX_oldStatus=WX?WX.renderStatus:null;
function WX_status(){
  const r=WX_oldStatus?WX_oldStatus.apply(this,arguments):undefined;
  try{
    const el=document.getElementById("expStatusBar");
    if(el&&!/天气影响/.test(el.innerHTML)){
      const d=document.createElement("div");d.className="exp-rumor";d.textContent=WX_tip();el.appendChild(d);
    }
  }catch(e){HWSoft.warn("weather-events",e)}
  return r;
}

if(WX){
  WX.placeEvent=WX_placeEvent;
  WX.whereIs=WX_whereIs;
  WX.findPerson=WX_findPerson;
  WX.renderStatus=WX_status;
}

window.HWWeatherEvents={
  events:WX_EVENTS,npcLines:WX_NPC,bad:WX_BAD,indoor:WX_INDOOR,
  weather:WX_weather,tip:WX_tip,poolForPlace:WX_poolForPlace,indoorAdjust:WX_indoorAdjust,
  placeEvent:WX_placeEvent,whereIs:WX_whereIs,findPerson:WX_findPerson,
  test:function(){
    const wOk=["晴","小雨","薄雾","多云","星夜","雪","阴雪","晴雪"].every(w=>Array.isArray(WX_EVENTS[w])&&WX_EVENTS[w].length>=3&&WX_EVENTS[w].some(e=>e.place==="*"));
    const fxOk=Object.keys(WX_EVENTS).every(w=>WX_EVENTS[w].every(e=>Array.isArray(e.fx)&&e.fx.every(f=>f.length===2)));
    const npcOk=Object.keys(WX_NPC).every(w=>Object.keys(WX_NPC[w]).length>=2);
    return !!(WX&&wOk&&fxOk&&npcOk&&WX_BAD.length===4&&WX_INDOOR.courtyard==="common");
  }
};
if(typeof S!=="undefined"&&S){try{if(typeof renderHUD==="function")renderHUD()}catch(e){HWSoft.warn("weather-events",e)}}
})();
