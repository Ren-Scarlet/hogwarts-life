/* Hogwarts Life · 支线世界扩展（支线故事的场景/法术底座）
 * 依据支线文案新增缺失地点（猫头鹰棚屋/奖杯陈列室/东翼盔甲长廊/校史馆/有求必应屋）
 * 与法术（阿拉霍洞开/统统石化/障碍重重），并挂好学年解锁门槛：
 * 高阶咒不进一年级课堂/决斗随机池，只能由支线剧情奖励解锁。
 * 纯增量：只往既有注册表追加，不改任何既有数值与判定。
 */
(function(){
"use strict";
if(window.__hwSideQuestWorldLoaded)return;
window.__hwSideQuestWorldLoaded=true;

/* ============ 新增地点：通用场景工厂（与 lore-places.js 同风格） ============ */
const ROOMS=[
  {id:"owlery",name:"猫头鹰棚屋",icon:"✉",x:452,y:70,exitTo:"courtyard",
   desc:"高塔顶层的棚屋里，猫头鹰在横梁上挤成一排。风从四面灌进来，信件与包裹都悬在半空。",
   tips:"傍晚这里最吵——信使们急着出发。有人把不该寄的东西也交给了它们。",
   fx:[["魔力","+2"],["交际","+2"]],clue:"sq_owlery",
   hidden:"最高尖顶的包裹",hiddenText:"避雷针上挂着一个捆红丝带的包裹，还在轻轻晃动。两只康沃尔郡小精灵正围着它打转。",hiddenFx:[["胆识","+3"],["洞察","+2"]]},
  {id:"trophy",name:"奖杯陈列室",icon:"🏆",x:360,y:96,exitTo:"staircase",
   desc:"玻璃柜里排着历代奖杯与奖章，银器映出变形的影子。角落那排旧柜子早没人打开。",
   tips:"灰尘后面有被啃过的光泽——像是有什么小东西在吃银器上的魔光。",
   fx:[["洞察","+3"],["魔力","+2"]],clue:"sq_trophy",
   hidden:"会发光的粉尘",hiddenText:"柜脚散着一串淡绿粉尘，一路延伸到楼梯拐角。有人——或有什么东西——拖走了什么。",hiddenFx:[["洞察","+4"],["胆识","+2"]]},
  {id:"armory",name:"东翼盔甲长廊",icon:"🛡",x:788,y:128,exitTo:"corridor",
   desc:"两排白银盔甲沿墙站立，头盔下面空空如也。夜里经过时，你总觉得它们换了个站姿。",
   tips:"最尽头的那副盔甲戴着一条银丝褶皱领——那不属于任何一套盔甲。",
   fx:[["胆识","+3"],["魔力","+2"]],clue:"sq_armory",
   hidden:"银丝褶皱领",hiddenText:"一只生锈铁箱半掩在盔甲脚边，箱缝里露出一段十五世纪样式的银丝领饰。",hiddenFx:[["胆识","+3"],["学识","+2"]]},
  {id:"archive",name:"校史馆",icon:"◷",x:560,y:88,exitTo:"library",
   desc:"校史馆的档案架一直排到天花板，每一格都写着年份。最古老的那几格积着厚灰。",
   tips:"创始人仪式那几页被反复借阅，边角都卷了起来——但空白处比文字更多。",
   fx:[["学识","+4"],["洞察","+2"]],clue:"sq_archive",
   hidden:"空白的年份",hiddenText:"一整年的记录被人用同色纸重新糊过。你对着光看，隐约透出星图的线条。",hiddenFx:[["洞察","+4"],["学识","+2"]]},
  {id:"roomreq",name:"有求必应屋",icon:"✧",x:812,y:344,exitTo:"corridor",
   desc:"走廊尽头那面空白的墙，只要你想清楚要什么、认真走三遍，就会裂开一扇门。屋里什么都有。",
   tips:"门里的摆设随着你的需要变化——这一次，角落多了一张熬药的工作台。",
   fx:[["魔力","+3"],["洞察","+2"]],clue:"sq_roomreq",
   hidden:"新出现的工作台",hiddenText:"你第二次走进来时，屋里多了一只坩埚和几瓶温和的草药。像是有人知道你会来。",hiddenFx:[["魔力","+3"],["学识","+2"]]}
];
ROOMS[0].desc="高塔顶层的棚屋里，猫头鹰在横梁上挤成一排。风从四面灌进来，信件与包裹都悬在半空。";

function W_scene(r){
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
function W_install(){
  const api=window.HWWorldExpansion;if(!api||!api.places)return;
  ROOMS.forEach(r=>{
    W_scene(r);
    if(typeof CLUES!=="undefined"&&!CLUES[r.clue])CLUES[r.clue]={n:r.name+" · "+r.hidden,how:"在"+r.name+"细看之后发现的线索"};
    if(!api.places.some(p=>p.id===r.id))api.places.push({id:r.id,name:r.name,icon:r.icon,x:r.x,y:r.y,scene:r.id,visits:2,
      fix:{text:r.desc,fx:r.fx.slice()},
      events:[{t:r.tips,fx:[["洞察","+1"]]},{t:"四处静悄悄的，只有远处传来模糊的脚步声。",fx:[["胆识","+1"]]}],
      hidden:{name:r.hidden,text:r.hiddenText,fx:r.hiddenFx,clue:r.clue}});
  });
  const cards=window.HWPlaceCards&&window.HWPlaceCards.cards;
  if(cards)ROOMS.forEach(r=>{
    if(cards[r.id])return;
    cards[r.id]={art:"",icon:r.icon,tag:"霍格沃茨 · "+r.name,desc:r.desc,tips:r.tips,
      gains:r.fx.concat([["洞察","随机"]]),coin:false,gem:false,go:"走进"+r.name};
  });
}

/* ============ 新增法术：高阶咒，仅支线奖励可解锁 ============ */
/* from:"支线解锁" 不影响课堂池；不写进 CARD_UNLOCK 就不会自动进决斗随机池 */
function W_fallbackArt(symbol,title){
  const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190"><defs><radialGradient id="g"><stop stop-color="#d9bd72"/><stop offset="1" stop-color="#172238"/></radialGradient></defs><rect width="320" height="190" fill="url(#g)"/><rect x="8" y="8" width="304" height="174" rx="12" fill="none" stroke="#e4c779" stroke-width="3"/><circle cx="160" cy="78" r="48" fill="#101a2c" stroke="#e4c779" stroke-width="2"/><text x="160" y="96" text-anchor="middle" font-size="54" fill="#f5e7bd">'+symbol+'</text><text x="160" y="158" text-anchor="middle" font-size="17" fill="#fff0c8">'+title+'</text></svg>';
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
function W_spells(){
  if(typeof CARDS==="undefined")return;
  const add=(id,card,symbol)=>{if(!CARDS[id])CARDS[id]=card;if(!CARDS[id].img)CARDS[id].img=W_fallbackArt(symbol,CARDS[id].n)};
  add("alohomora",{n:"阿拉霍洞开",cost:1,type:"control",d:"开锁咒：抽 1 张牌并削弱敌人 3 点攻势",draw:1,weaken:3,from:"支线 · 银音叉"},"钥");
  add("petrificus",{n:"统统石化",cost:2,type:"control",d:"把目标定在原地：造成 7 点伤害并大幅削弱敌人 8 点攻势",dmg:7,weaken:8,from:"支线 · 姜饼士兵"},"石");
  add("impedimenta",{n:"障碍重重",cost:1,type:"defend",d:"设置障碍：获得 9 点护盾并削弱敌人 4 点攻势",block:9,weaken:4,from:"支线 · 游走球"},"障");
  add("depulso",{n:"飞沙走石",cost:2,type:"attack",d:"击退目标：造成 10 点伤害",dmg:10,from:"支线 · 猫头鹰棚屋"},"沙");
}

W_spells();
W_install();

window.HWSideQuestWorld={
  rooms:ROOMS,
  spells:["alohomora","petrificus","impedimenta","depulso"],
  test:function(){
    const api=window.HWWorldExpansion;
    return ROOMS.length===5&&ROOMS.every(r=>!!SCENES[r.id]&&api.places.some(p=>p.id===r.id))&&
      ["alohomora","petrificus","impedimenta"].every(id=>!!CARDS[id]);
  }
};
})();
