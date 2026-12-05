/* Hogwarts Life · 禁林远征（肉鸽逐层探索）
 * 纯增量模块：复用全局 CARDS / battleDeck / applyFx / collectHogwartsCard / addJournal。
 * 学年决定可进入的深层；每层的敌人、事件、奖励都写死在对应学年主题内，绝不越级。
 */
(function(){
"use strict";
if(window.__hwRogueLoaded)return;
window.__hwRogueLoaded=true;

/* ============ 七层主题：与 seven-year-system.js 的 YEAR_THEMES 一一对应 ============
 * 一年级林缘实习 / 二年级无声雾潮 / 三年级记忆黑市 / 四年级古塔异常 /
 * 五年级地下决斗社 / 六年级黑湖遗迹 / 七年级星穹核心试炼
 */
const STAGES=[
 {year:1,name:"禁林边缘",sub:"海格的新生夜间实习",
  intro:"海格提着风灯站在禁林入口：“新生只准走到铁栅栏这一步。跟紧我，别往雾里看太久。”",
  foes:[
   {n:"禁林里的黑影",hp:34,moves:[{t:"attack",v:8},{t:"attack",v:10},{t:"charge"},{t:"defend",v:6}]},
   {n:"紫尾虫",hp:28,moves:[{t:"attack",v:7},{t:"charge"},{t:"attack",v:9},{t:"defend",v:5}]}
  ],
  boss:{n:"雾里的独角兽幻影",hp:48,moves:[{t:"attack",v:11},{t:"defend",v:8},{t:"attack",v:13},{t:"charge"}]},
  spells:["lumos","accio","leviosa","expelliarmus","protego"],
  items:["月光草标本","银狐的银色绒毛","巧克力蛙","新生夜行提灯"],
  events:[
   {t:"风灯照出一圈苔藓，苔上有一串不是人的蹄印，蹄印尽头却什么都没有。",choices:[
     {label:"蹲下来仔细看",text:"蹄印在灯光下泛着银，你记下了它的形状。",fx:[["洞察","+2"]]},
     {label:"举杖照亮林子",text:"荧光闪烁照出更远的一小片空地，你也消耗了些魔力。",fx:[["魔力","+1"],["胆识","+2"]]}]},
   {t:"一只银色狐狸从灌木后探出头，歪着脑袋看你，像是想让你跟它走。",choices:[
     {label:"跟它走几步",text:"狐狸带你绕开一片沼泽，随即消失。",fx:[["胆识","+2"],["体力","-2"]]},
     {label:"原地喂食",text:"你把面包屑放在手心，它叼走后蹭了蹭你的袖口。",fx:[["交际","+2"]],item:"银狐的银色绒毛"}]}
  ]},
 {year:2,name:"无声雾潮",sub:"吞没禁林边缘的浓雾",
  intro:"二年级的禁林被一层无声的浓雾裹住，连风铃都发不出声音。海格说，雾里有东西在学人说话。",
  foes:[
   {n:"雾潮幻影",hp:42,moves:[{t:"attack",v:10},{t:"attack",v:13},{t:"defend",v:8},{t:"charge"}]},
   {n:"噤声的夜骐幼崽",hp:38,moves:[{t:"attack",v:12},{t:"charge"},{t:"defend",v:7}]}
  ],
  boss:{n:"学舌的浓雾",hp:60,moves:[{t:"attack",v:14},{t:"defend",v:10},{t:"attack",v:16},{t:"charge"}]},
  spells:["mist","bind","smoke","inflatus","aguamenti"],
  items:["无声雾凝珠","雾行披肩","温室静音苔","海格的旧手套"],
  events:[
   {t:"雾里传来你自己的声音，一字一句重复着你昨夜说过的话。",choices:[
     {label:"用咒语散开雾",text:"云雾被你推开一角，露出被踩平的草地。",fx:[["魔力","+2"],["胆识","+2"]]},
     {label:"屏住呼吸绕开",text:"你贴着树干慢慢挪过去，听见雾里失望地叹了口气。",fx:[["洞察","+3"],["体力","-2"]]}]},
   {t:"一株温室里没有的苔藓长在树干上，触碰时把声音全吸走了。",choices:[
     {label:"采一小撮",text:"苔藓在掌心安静得可怕，你把它收进瓶里。",fx:[["学识","+2"]],item:"温室静音苔"},
     {label:"记录位置",text:"你在树干上刻下记号，决定带斯普劳特教授来看。",fx:[["学识","+2"],["洞察","+1"]]}]}
  ]},
 {year:3,name:"记忆黑市外围",sub:"霍格莫德流传的黑市传闻",
  intro:"霍格莫德的传闻越传越真：有人把记忆装进瓶子买卖。你沿着禁林通向村庄的小径，找到了黑市的外围。",
  foes:[
   {n:"记忆贩子的看守",hp:46,moves:[{t:"attack",v:11},{t:"attack",v:14},{t:"defend",v:9},{t:"charge"}]},
   {n:"走失的记忆影",hp:40,moves:[{t:"attack",v:13},{t:"charge"},{t:"attack",v:10},{t:"defend",v:7}]}
  ],
  boss:{n:"黑市的账房",hp:66,moves:[{t:"attack",v:15},{t:"defend",v:12},{t:"attack",v:17},{t:"charge"}]},
  spells:["legilimens","memory","priori","apparition"],
  items:["封蜡记忆瓶","黑市通行印记","褪色的契约","旧羽毛笔"],
  events:[
   {t:"地摊上摆着一排小瓶，瓶里飘着别人的午后。摊主说：只看一眼，不收钱。",choices:[
     {label:"只看一眼",text:"你看见一个陌生人的童年，心里沉了一下，却记住了那间屋子。",fx:[["洞察","+3"],["魔力","+1"]]},
     {label:"转身离开",text:"你不想拿别人的记忆换好奇心，摊主耸了耸肩。",fx:[["胆识","+2"]]}]},
   {t:"一张褪色的契约被风卷到你脚边，上面的签名被人用力涂掉了。",choices:[
     {label:"收起契约",text:"纸角留着黑市的火漆印记，也许以后用得上。",fx:[["洞察","+2"]],item:"褪色的契约"},
     {label:"追问摊主",text:"摊主笑着把话题岔开，你却注意到他袖口的同一枚印记。",fx:[["交际","+2"],["洞察","+1"]]}]}
  ]},
 {year:4,name:"古塔遗迹",sub:"锦标赛期间的异常",
  intro:"学院锦标赛的烟火照亮了古塔，也照出了塔下从未开放过的通道。齿轮转动的声音从墙壁深处传来。",
  foes:[
   {n:"古塔齿轮偶",hp:52,moves:[{t:"attack",v:13},{t:"charge"},{t:"attack",v:16},{t:"defend",v:9}]},
   {n:"活化白银盔甲",hp:48,moves:[{t:"attack",v:12},{t:"attack",v:15},{t:"defend",v:10},{t:"charge"}]}
  ],
  boss:{n:"塔心的守钟人",hp:76,moves:[{t:"attack",v:17},{t:"defend",v:13},{t:"attack",v:19},{t:"charge"}]},
  spells:["incendio","fireguard","confringo","bombarda","fireworks"],
  items:["古塔铜钥残片","松动的地精齿轮","锦标赛纪念徽章","防火手套"],
  events:[
   {t:"通道尽头的齿轮卡住了，缝隙里卡着一枚刻着学院纹样的铜钥残片。",choices:[
     {label:"用霹雳爆炸震开",text:"碎屑飞了一脸，铜钥残片落在你手里。",fx:[["魔力","+2"]],item:"古塔铜钥残片"},
     {label:"研究齿轮结构",text:"你看出齿轮是按钟楼的节拍转动的，记下了规律。",fx:[["学识","+3"],["洞察","+1"]]}]},
   {t:"一面白银盔甲自己举起了长枪，枪尖却对着墙角的什么东西。",choices:[
     {label:"借盔甲掩护",text:"你跟着盔甲的视线，绕开了地上的一片机关。",fx:[["胆识","+2"],["体力","-2"]]},
     {label:"用缴械咒试探",text:"长枪当啷落地，盔甲安静了下来。",fx:[["魔力","+2"],["胆识","+1"]]}]}
  ]},
 {year:5,name:"地下决斗社",sub:"调查官进驻时的暗流",
  intro:"O.W.L.s 的压力和调查官的规矩压得人喘不过气，地下却另有一群人在练习真正的决斗。有人递给你一张没有署名的邀请函。",
  foes:[
   {n:"地下决斗者",hp:56,moves:[{t:"attack",v:14},{t:"attack",v:17},{t:"defend",v:11},{t:"charge"}]},
   {n:"蒙面挑战者",hp:52,moves:[{t:"attack",v:16},{t:"charge"},{t:"defend",v:10},{t:"attack",v:13}]}
  ],
  boss:{n:"决斗社的台柱",hp:84,moves:[{t:"attack",v:18},{t:"defend",v:14},{t:"attack",v:20},{t:"charge"}]},
  spells:["stupefy","depulso","protego_maxima","incarcerous","swelling","priori"],
  items:["地下决斗社邀请函","O.W.L.复习笔记","速效解酒药剂","旧决斗披风"],
  events:[
   {t:"地下房间里有人在高声背诵考题答案，看见你却立刻换了话题。",choices:[
     {label:"加入复习",text:"你和他们一起把变形术的重点过了一遍。",fx:[["学识","+3"],["魔力","+1"]]},
     {label:"记下异常",text:"你把这群人的名字记在心里——调查官会想知道的。",fx:[["洞察","+3"],["交际","-1"]]}]},
   {t:"台柱递给你一瓶药剂：“喝了这个，今晚的决斗你会稳一点。”",choices:[
     {label:"喝下",text:"心跳平稳了些，但你不喜欢这种被安排的感觉。",fx:[["体力","+6"],["魔力","+2"]],item:"速效解酒药剂"},
     {label:"婉拒",text:"你凭自己的咒语赢下了那一轮，台柱多看了你一眼。",fx:[["胆识","+3"]]}]}
  ]},
 {year:6,name:"黑湖遗迹",sub:"地牢密室的水下回响",
  intro:"黑湖的水位这个冬天一直不退。地牢最深处传来敲击声，像有人在用摩斯密码回话。你套上防水斗篷，顺着旧石阶往下走。",
  foes:[
   {n:"湖底回响体",hp:60,moves:[{t:"attack",v:15},{t:"attack",v:18},{t:"defend",v:12},{t:"charge"}]},
   {n:"石门守卫",hp:56,moves:[{t:"attack",v:17},{t:"charge"},{t:"defend",v:11},{t:"attack",v:14}]}
  ],
  boss:{n:"密室的回声",hp:92,moves:[{t:"attack",v:19},{t:"defend",v:15},{t:"attack",v:22},{t:"charge"}]},
  spells:["watercage","freeze","multifreeze","episkey","essence","aguamenti"],
  items:["黑湖珍珠","密室石板拓印","水下呼吸药膏","潮湿的旧日记"],
  events:[
   {t:"水面倒影里，你的身后多了一个人影。你回头，什么都没有。",choices:[
     {label:"对倒影施咒",text:"水牢咒把倒影钉在原地，你看清了它穿着旧式长袍。",fx:[["魔力","+3"],["胆识","+2"]]},
     {label:"继续下潜",text:"你选择不回头，敲击声越来越近。",fx:[["洞察","+3"],["体力","-3"]]}]},
   {t:"石缝里嵌着一枚温润的黑湖珍珠，像被谁遗落了很多年。",choices:[
     {label:"取下珍珠",text:"珍珠在掌心微微发亮，你把它收好。",fx:[["洞察","+2"]],item:"黑湖珍珠"},
     {label:"拓印石壁",text:"你把石壁上的古老刻痕拓了下来，字迹与图书馆那本旧日记很像。",fx:[["学识","+3"],["洞察","+1"]],item:"密室石板拓印"}]}
  ]},
 {year:7,name:"星穹核心",sub:"N.E.W.T.s 前的最终试炼",
  intro:"所有线索都指向同一处：钟楼之下、星图之上的那枚核心。它认得你的魔杖，也认得你走过的每一层禁林。",
  foes:[
   {n:"星穹守卫",hp:66,moves:[{t:"attack",v:17},{t:"attack",v:20},{t:"defend",v:14},{t:"charge"}]},
   {n:"核心幻影",hp:62,moves:[{t:"attack",v:19},{t:"charge"},{t:"defend",v:13},{t:"attack",v:16}]}
  ],
  boss:{n:"星穹核心的试炼体",hp:104,moves:[{t:"attack",v:21},{t:"defend",v:17},{t:"attack",v:24},{t:"charge"}]},
  spells:["thunderstorm","expecto","transfig","depulso","fireworks","protego_maxima"],
  items:["星穹符文拓片","试炼者徽记","核心余辉结晶","完整的星图残页"],
  events:[
   {t:"星图在你脚下缓缓旋转，每一颗星都对应你曾走过的一层秘境。",choices:[
     {label:"踏上去",text:"星图亮起，你感到魔杖与某种古老力量轻轻共鸣。",fx:[["魔力","+3"],["胆识","+3"]]},
     {label:"先记下星位",text:"你把星位抄进笔记，也许这是解开一切的关键。",fx:[["学识","+3"],["洞察","+2"]]}]},
   {t:"试炼体的影子递来一枚徽记：“走过七层的人，才有资格戴上它。”",choices:[
     {label:"接过徽记",text:"金属还带着核心的温度。",fx:[["胆识","+2"]],item:"试炼者徽记"},
     {label:"不接受施舍",text:"你决定亲手通过试炼再取下它。",fx:[["胆识","+3"],["魔力","+1"]]}]}
  ]}
];

const STAT_LABEL={energy:"体力",mana:"魔力",magic:"魔咒",knowledge:"学识",insight:"洞察",charm:"交际",courage:"胆识",fame:"名气",points:"学院分"};
const NODE_TYPES=["event","battle","event","battle","supply","battle","relic","boss"];

function R_year(){return(typeof yearNumber==="function")?yearNumber():((Number(S&&S.day)||1)-1)/55+1|0}
function R_stage(){return STAGES[Math.max(0,Math.min(6,Math.round(R_year())-1))]}
function R_ensure(){
  if(!S)return null;
  if(!S.rogue||typeof S.rogue!=="object")S.rogue={};
  const r=S.rogue;
  if(!Array.isArray(r.clears))r.clears=[];
  if(!r.runs||r.runs.day!==S.day)r.runs={day:S.day,count:0};
  return r;
}
function R_pick(a){return a[Math.floor(Math.random()*a.length)]}
function R_shuffle(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function R_gold(n){S.gold=Math.max(0,(Number(S.gold)||0)+n)}

/* ============ 精简战斗引擎：复用全局 CARDS 与 battleDeck ============ */
let rb=null;
function R_intent(){const m=R_pick(rb.foe.moves);rb.intent={t:m.t,v:m.v||0,boost:rb.boost};rb.boost=1}
function R_draw(n){
  for(let k=0;k<n;k++){
    if(!rb.deck.length){rb.deck=rb.discard.splice(0);if(!rb.deck.length)return;R_shuffle(rb.deck)}
    rb.hand.push(rb.deck.pop());
  }
}
function R_log(s,hl){rb.log.push({s:s,hl:!!hl});if(rb.log.length>40)rb.log.shift()}
function R_renderBattle(){
  if(!rb)return;
  if(rb.over){R_renderResult();return}
  const F=rb.foe,M=rb.me;
  const head="<div class='ov-head'><h2>⚔ 禁林远征 · 遭遇战</h2><span class='sub'>第 "+rb.turn+" 回合 · "+R_stage().name+" 第 "+R_ensure().node+" 层 · 牌库 "+rb.deck.length+" 张</span></div>";
  const top="<div class='bt-top'>"+
   "<div class='bt-unit'><div class='nm'><b>"+F.n+"</b><span class='small'>"+F.hp+" / "+F.maxhp+"</span></div>"+
    "<div class='hpbar'><i style='width:"+Math.max(0,F.hp/F.maxhp*100)+"%'></i></div>"+
    "<div class='bt-stat'><span>护盾 <b>"+F.block+"</b></span></div><div class='bt-intent'>"+R_intentLabel()+"</div></div>"+
   "<div class='bt-unit'><div class='nm'><b>"+escHtml(S.name)+"</b><span class='small'>"+M.hp+" / "+M.maxhp+"</span></div>"+
    "<div class='hpbar me'><i style='width:"+Math.max(0,M.hp/M.maxhp*100)+"%'></i></div>"+
    "<div class='bt-stat'><span>魔力 <b>"+M.mana+" / "+M.maxmana+"</b></span><span>护盾 <b>"+M.block+"</b></span></div>"+
    "<div class='small' style='margin-top:6px;opacity:.7'>战斗中的体力会带入下一层 · 护盾每回合清空</div></div></div>";
  const log="<div class='bt-log' id='rbLog'>"+rb.log.slice(-14).map(l=>"<div class='"+(l.hl?"hl":"")+"'>"+l.s+"</div>").join("")+"</div>";
  const hand="<div class='bt-hand'>"+rb.hand.map((id,i)=>{
    const c=CARDS[id];if(!c)return"";
    const usable=M.mana>=c.cost&&rb.plays<8;
    return "<button class='card "+c.type+(usable?"":" disabled")+"' onclick='HWRogue.play("+i+")'>"+
      "<span class='cost'>"+c.cost+"</span><div class='cn'>"+c.n+"</div><div class='cd'>"+c.d+"</div>"+
      "<span class='ct'>"+({attack:"攻击咒",defend:"防御咒",buff:"辅助咒",control:"控制咒"})[c.type]+"</span></button>";
  }).join("")+"</div>";
  const foot="<div class='bt-foot'><span class='bt-tip'>本回合咒语 "+rb.plays+" / 8 · 点击卡牌打出 · 空格 / 回车结束回合</span>"+
    "<button class='ov-btn' onclick='HWRogue.endTurn()'>结束回合 →</button></div>";
  document.getElementById("btCard").innerHTML=head+top+log+hand+foot;
  const lg=document.getElementById("rbLog");if(lg)lg.scrollTop=lg.scrollHeight;
}
function R_intentLabel(){
  const i=rb.intent;if(!i)return"";
  if(i.t==="attack")return"意图：攻击 "+Math.round(i.v*i.boost)+(i.boost>1?"（蓄力 ×"+i.boost+"）":"");
  if(i.t==="defend")return"意图：架起护盾 +"+i.v;
  return"意图：正在蓄力，下回合攻势更猛";
}
function R_startBattle(kind){
  if(typeof forceCloseModal==="function")forceCloseModal();
  const st=R_ensure(),stage=R_stage();
  const foe=kind==="boss"?stage.boss:R_pick(stage.foes);
  const maxhp=32+Math.round(S.stats.courage/3);
  rb={kind:kind,foe:{n:foe.n,hp:foe.hp,maxhp:foe.hp,block:0,moves:foe.moves},
    me:{hp:Math.max(8,Number(st.hp)||maxhp),maxhp:maxhp,block:0,mana:3,maxmana:3},
    deck:(typeof battleDeck==="function"?battleDeck():["expelliarmus","protego","stupefy","lumos","accio"]),
    hand:[],discard:[],turn:1,boost:1,intent:null,log:[],plays:0,over:false,win:false};
  R_intent();R_draw(5);R_log("遭遇「"+foe.n+"」。这一步不能退，只能向前。",true);
  document.getElementById("battleWrap").classList.add("on");
  R_renderBattle();
}
function R_play(i){
  if(!rb||rb.over)return;
  if(rb.plays>=8){toast("本回合已经打出 8 张咒语");return}
  const id=rb.hand[i],c=CARDS[id];if(!c)return;
  if(rb.me.mana<c.cost){toast("魔力不够，这张咒语需要 "+c.cost+" 点");return}
  rb.me.mana-=c.cost;rb.plays++;
  const F=rb.foe,M=rb.me;
  if(c.dmg){let dmg=c.dmg;if(F.block>0){const ab=Math.min(F.block,dmg);F.block-=ab;dmg-=ab}F.hp-=dmg;R_log("「"+c.n+"」命中，造成 "+dmg+" 点伤害。")}
  if(c.block){M.block+=c.block;R_log("「"+c.n+"」撑起护盾 +"+c.block+"。")}
  if(c.heal){M.hp=Math.min(M.maxhp,M.hp+c.heal);R_log("「"+c.n+"」让你恢复了 "+c.heal+" 点体力。")}
  if(c.weaken&&rb.intent){rb.intent.v=Math.max(0,rb.intent.v-c.weaken);R_log("敌人的攻势被削弱 "+c.weaken+" 点。")}
  if(c.mana){M.mana+=c.mana;R_log("魔力回复 +"+c.mana+"。")}
  rb.hand.splice(i,1);rb.discard.push(id);
  if(c.draw)R_draw(c.draw);
  if(F.hp<=0){F.hp=0;rb.over=true;rb.win=true;R_renderResult();return}
  R_renderBattle();
}
function R_endTurn(){
  if(!rb||rb.over)return;
  const F=rb.foe,M=rb.me,i=rb.intent;
  if(i.t==="attack"){
    const raw=Math.round(i.v*i.boost),dmg=Math.max(0,raw-M.block);
    M.hp-=dmg;R_log("敌人攻击 "+raw+" 点，护盾挡下 "+(raw-dmg)+"，你失去 "+dmg+" 点体力。",true);
  }else if(i.t==="defend"){F.block+=i.v;R_log("敌人架起护盾 +"+i.v+"。")}
  else{rb.boost=1.8;R_log("敌人在蓄力，下回合攻势更猛。",true)}
  M.block=0;
  if(M.hp<=0){
    if(window.HWGems&&window.HWGems.featherGuard&&window.HWGems.featherGuard()){
      M.hp=Math.max(1,Math.round(M.maxhp*0.2));
      R_log("背包里的凤凰尾羽自主护主，把你从致命一击里拉了回来。（消耗一片）",true);R_renderBattle();return;
    }
    if(window.usePhoenixGuard&&window.usePhoenixGuard()){
      M.hp=Math.max(1,Math.round(M.maxhp*0.2));
      R_log("凤凰尾羽自主护主，把你从致命一击里拉了回来。",true);R_renderBattle();return;
    }
    M.hp=0;rb.over=true;rb.win=false;R_renderResult();return;
  }
  rb.discard=rb.discard.concat(rb.hand);rb.hand=[];
  rb.turn++;M.mana=M.maxmana;rb.plays=0;R_intent();R_draw(5);
  R_log("—— 第 "+rb.turn+" 回合 ——",true);R_renderBattle();
}
function R_renderResult(){
  const r=rb.win?{text:"「"+rb.foe.n+"」退回了暗处。你收起魔杖，喘了口气。"}:{text:"魔杖被打飞，你扶着树喘气。这一层走不下去了，但你还记得它出杖的节奏。"};
  const head="<div class='ov-head'><h2>⚔ 禁林远征 · 遭遇战</h2><span class='sub'>"+(rb.win?"胜利":"落败")+" · 共 "+rb.turn+" 回合</span></div>";
  document.getElementById("btCard").innerHTML=head+"<div class='result-box'><div class='big' style='color:"+(rb.win?"#3a7a4a":"#a03228")+"'>"+(rb.win?"✦ 胜 利":"✧ 落 败")+"</div>"+
    "<p class='lead'>"+r.text+"</p><div class='bt-log' style='text-align:left;height:auto;max-height:110px'>"+rb.log.slice(-8).map(l=>"<div>"+l.s+"</div>").join("")+"</div>"+
    "<div style='margin-top:16px'><button class='ov-btn' onclick='HWRogue.battleDone()'>"+(rb.win?"查看收获 →":"结算并返回 →")+"</button></div></div>";
}
function R_battleDone(){
  if(!rb)return;
  const win=rb.win,kind=rb.kind,hp=rb.me.hp;
  document.getElementById("battleWrap").classList.remove("on");
  const st=R_ensure();st.hp=hp;rb=null;
  if(win){
    R_gold(kind==="boss"?8:4);
    if(typeof addJournal==="function")addJournal("禁林远征","在"+R_stage().name+"击败了「"+(kind==="boss"?"守关者":"一头禁林生物")+"」。");
    R_offer(kind==="boss"?2:1,"战斗胜利");
  }else{
    R_end("落败");
  }
  saveGame();renderHUD();
}

/* ============ 节点流程 ============ */
function R_start(){
  if(!S){showModal("禁林远征","<p>先开始学年，才能参加禁林远征。</p>");return}
  const st=R_ensure();
  if(st.active){R_open();return}
  if(st.runs.count>=2){showModal("禁林远征","<p class='lead'>今天已经远征两次了。海格说，禁林不能天天闯——明天再来吧。</p>");return}
  const stage=R_stage();
  st.runs.count++;
  st.active=true;st.stage=stage.year;st.day=S.day;st.node=1;
  st.nodes=R_shuffle(NODE_TYPES.slice());
  st.hp=32+Math.round(S.stats.courage/3);
  st.log=[];
  saveGame();
  showModal("禁林远征 · "+stage.name,
    "<p class='lead'>"+stage.intro+"</p><p class='small'>这次要走 "+st.nodes.length+" 层：随机遭遇、随机事件、随机收获。体力会一路带下去，走完最后一层才算通关。每天最多远征两次。</p>"+
    "<button class='choice' onclick='HWRogue.advance()'>提杖进入第 1 层 →</button>");
}
function R_advance(){
  const st=R_ensure();if(!st||!st.active||!st.nodes)return;
  if(st.node>st.nodes.length){R_end("通关");return}
  const kind=st.nodes[st.node-1],stage=R_stage();
  if(kind==="battle"||kind==="boss"){
    /* 支线永久加成「月痴兽银毛」：普通遭遇有 25% 几率直接安抚免战（首领战不触发） */
    if(kind==="battle"&&window.HWQuestPerks&&window.HWQuestPerks.calmRoll()){
      if(typeof addJournal==="function")addJournal("禁林远征","月痴兽银毛的气息让拦路的生物安静下来，你绕开了这一层的战斗。");
      showModal("禁林远征 · 安抚免战",
        "<p class='lead'>你怀里的月痴兽银毛微微发亮，散发出一股温和的气味。拦路的生物嗅了嗅，安静地退回了树丛深处。</p>"+
        "<p class='small'>月痴兽银毛：遇敌时有 25% 几率直接免战（首领除外）。</p>"+
        "<button class='choice' onclick='HWRogue.skipNode()'>继续前进 →</button>");
      return;
    }
    R_startBattle(kind);return
  }
  if(kind==="supply"){
    const heal=Math.round((32+Math.round(S.stats.courage/3))*0.3);
    st.hp=Math.min(32+Math.round(S.stats.courage/3),(Number(st.hp)||0)+heal);
    if(typeof addJournal==="function")addJournal("禁林远征","在"+stage.name+"找到一处安全的歇脚地，恢复了体力。");
    R_offer(1,"补给 · 恢复体力 +"+heal);
    return;
  }
  if(kind==="relic"){
    const item=R_pick(stage.items);
    if(!Array.isArray(S.items))S.items=[];
    S.items.push(item);
    if(typeof addJournal==="function")addJournal("禁林远征","在"+stage.name+"拾到「"+item+"」。");
    R_offer(1,"拾获 · "+item);
    return;
  }
  R_event(st.node);
}
function R_event(node){
  const stage=R_stage(),ev=R_pick(stage.events);
  const st=R_ensure();
  showModal("禁林远征 · 第 "+node+" 层 · 遭遇",
    "<p class='lead'>"+ev.t+"</p><div style='margin-top:12px'>"+
    ev.choices.map((c,i)=>"<button class='choice' style='display:block;width:100%;margin-bottom:8px' onclick='HWRogue.eventChoice("+i+")'>"+c.label+"</button>").join("")+
    "</div><p class='small' style='margin-top:8px'>当前体力："+(Number(st.hp)||0)+" · 选择会写进这一层的收获。</p>");
  st._event=ev;
}
function R_eventChoice(i){
  const st=R_ensure(),ev=st._event;if(!ev||!ev.choices[i])return;
  const c=ev.choices[i],fx=c.fx||[];
  if(typeof applyFx==="function")applyFx(fx);
  if(c.item){if(!Array.isArray(S.items))S.items=[];S.items.push(c.item)}
  if(typeof addJournal==="function")addJournal("禁林远征","在"+R_stage().name+"："+ev.t.slice(0,20)+"…"+c.text.slice(0,26));
  st._event=null;
  R_offer(1,"事件 · "+c.label);
}

/* ============ 三选一奖励：属性 / 咒语 / 物品，全部来自当前学年池 ============ */
function R_rewardChoices(quality){
  const stage=R_stage(),owned=Array.isArray(S.cards)?S.cards:[];
  const spells=stage.spells.filter(id=>CARDS[id]&&owned.indexOf(id)<0);
  const statKeys=["mana","knowledge","courage","insight","charm","energy"];
  const key=R_pick(statKeys),base=quality>=2?4:2;
  const choices=[
    {kind:"stat",label:"属性 · "+STAT_LABEL[key]+" +"+base,apply:function(){mod(key,base)}},
    {kind:"gold",label:"加隆 +"+(quality>=2?12:6),apply:function(){R_gold(quality>=2?12:6)}}
  ];
  if(spells.length){
    const id=R_pick(spells);
    choices.push({kind:"spell",label:"咒语 · "+CARDS[id].n,apply:function(){
      if(typeof window.collectHogwartsCard==="function"&&!window.collectHogwartsCard(id,"禁林远征·"+stage.name)){
        if(owned.indexOf(id)<0)owned.push(id);
      }else if(owned.indexOf(id)<0)owned.push(id);
    }});
  }else{
    const item=R_pick(stage.items);
    choices.push({kind:"item",label:"物品 · "+item,apply:function(){if(!Array.isArray(S.items))S.items=[];S.items.push(item)}});
  }
  R_shuffle(choices);
  return choices;
}
function R_offer(quality,note){
  const st=R_ensure();st._offer=R_rewardChoices(quality);st._offerNote=note||"这一层的收获";
  const h="<p class='lead'>"+st._offerNote+"。从下面挑一样带走——只能选一个。</p><div style='margin-top:12px'>"+
    st._offer.map((c,i)=>"<button class='choice' style='display:block;width:100%;margin-bottom:8px' onclick='HWRogue.takeReward("+i+")'>"+c.label+"</button>").join("")+
    "</div><p class='small'>奖励只来自当前学年（"+R_stage().name+"）能接触到的东西，不会跳出当前剧情阶段。</p>";
  showModal("禁林远征 · 三选一",h);
}
function R_takeReward(i){
  const st=R_ensure(),c=st&&st._offer&&st._offer[i];if(!c)return;
  c.apply();st._offer=null;
  if(typeof addJournal==="function")addJournal("禁林远征","这一层选择了："+c.label+"。");
  saveGame();renderHUD();R_next();
}
function R_next(){
  const st=R_ensure();if(!st||!st.active)return;
  st.node++;
  if(st.node>st.nodes.length){R_end("通关");return}
  showModal("禁林远征 · "+R_stage().name,
    "<p class='lead'>你走过第 "+(st.node-1)+" 层，前方还有 "+(st.nodes.length-st.node+1)+" 层。</p>"+
    "<p class='small'>当前体力："+(Number(st.hp)||0)+" · 行李与咒语会一路带下去。</p>"+
    "<button class='choice' onclick='HWRogue.advance()'>继续向前 · 第 "+st.node+" 层 →</button>");
}
function R_end(reason){
  const st=R_ensure();if(!st)return;
  const passed=Math.max(0,(Number(st.node)||1)-1);
  if(reason==="通关"){
    const stage=R_stage();
    if(st.clears.indexOf(stage.year)<0)st.clears.push(stage.year);
    const bonus=10+stage.year*2;R_gold(bonus);
    if(typeof addJournal==="function")addJournal("禁林远征","走完了"+stage.name+"的全部 "+st.nodes.length+" 层，拿到通关报酬 "+bonus+" 加隆。");
    st.active=false;
    showModal("禁林远征 · 通关","<p class='lead'>你走出了最后一层。回头看，雾已经散了，手里的东西都是这一路自己挣来的。</p>"+
      "<p class='lead'>通关报酬 <b>加隆 +"+bonus+"</b> · 本层奖励已计入存档。</p><p class='small'>明天还可以再来；新的学年会开放更深的一层。</p>");
  }else{
    st.active=false;
    const consolation=passed;
    if(consolation>0)R_gold(consolation);
    if(typeof addJournal==="function")addJournal("禁林远征","在"+R_stage().name+"走到第 "+(passed+1)+" 层后退出，带回 "+consolation+" 加隆。");
    showModal("禁林远征 · 结束","<p class='lead'>这一次只走到第 "+(passed+1)+" 层。你把能带走的都带回来了：加隆 +"+consolation+"。</p><p class='small'>深入得越多，带回的东西越多。明天再试一次吧。</p>");
  }
  st.nodes=null;st._event=null;st._offer=null;
  saveGame();renderHUD();
}
function R_retreat(){
  const st=R_ensure();if(!st||!st.active){R_open();return}
  showModal("撤退","<p class='lead'>现在退出，只按已经走过的层数结算。要继续向前吗？</p>"+
    "<button class='choice' onclick='HWRogue.advance()'>继续向前</button>"+
    "<button class='btn ghost sm' style='margin-top:8px' onclick='HWRogue.end(\"撤退\")'>收杖撤退</button>");
}

/* ============ 面板 / 入口 ============ */
function R_open(){
  if(!S){showModal("禁林远征","<p>先开始学年，禁林远征才会开放。</p>");return}
  const st=R_ensure(),stage=R_stage();
  let h="<p class='lead'>从禁林边缘一路向前：随机的层、随机的遭遇、随机的收获。走完最后一层才算通关，中途退出只按走过的层数结算。</p>";
  h+="<div style='margin:10px 0;padding:10px 12px;border:1px solid rgba(109,74,37,.3);border-radius:4px;background:rgba(255,255,255,.28)'>"+
    "<div style='font-size:13px;color:#3b2b1d'><b>当前深层 · "+stage.name+"</b> <span class='small'>（"+stage.sub+"）</span></div>"+
    "<div class='small' style='margin-top:5px'>可进入层数随学年解锁：现在是"+R_year()+"年级，开放第 "+stage.year+" 层。越高的层，敌人与收获都更贴近当下的剧情。</div>"+
    "<div class='small' style='margin-top:5px'>今天已远征 "+st.runs.count+" / 2 次 · 累计通关层数："+(st.clears.length?st.clears.join("、"):"无")+"</div></div>";
  if(st.active){
    h+="<button class='choice' onclick='HWRogue.advance()'>继续远征 · 第 "+st.node+" / "+st.nodes.length+" 层 →</button>";
    h+="<button class='btn ghost sm' style='margin-top:8px' onclick='HWRogue.retreat()'>撤退并结算</button>";
  }else{
    h+="<button class='choice' onclick='HWRogue.start()'>进入禁林 · 开始远征 →</button>";
  }
  /* 嗅嗅挖宝：复用现有小游戏外壳，不新建一套探索系统；每天一次，奖励走现有加隆通道。 */
  if(window.HWCampusGames&&window.HWCampusGames.games&&window.HWCampusGames.games.niffler){
    const once=st.sniffleDay===S.day;
    h+="<button class='btn ghost sm' style='margin-top:8px' onclick='HWRogue.sniffle()' "+(once?"disabled":"")+">"+
      (once?"嗅嗅挖宝 · 今天已经玩过":"嗅嗅挖宝 · 浅滩翻土（每日一次）")+"</button>";
  }
  h+="<p class='small' style='margin-top:10px'>越往里走越深。体力与魔力不会在层与层之间补满，进去前先想清楚。</p>";
  showModal("禁林远征 · 逐层深入",h);
}
function R_sniffle(){
  const st=R_ensure();if(!st||!S)return;
  if(st.sniffleDay===S.day){toast("今天已经和嗅嗅玩过挖宝了");return}
  st.sniffleDay=S.day;saveGame();
  window.HWCampusGames.open("niffler",{
    rewardFor:function(score){
      const gold=Math.max(1,Math.round(score/12));
      return {fx:[["加隆","+"+gold]],text:"嗅嗅把翻出的碎金都推到你脚边。"};
    },
    onFinish:function(score,fx,note){
      R_gold(Math.max(1,Math.round(score/12)));
      if(typeof addJournal==="function")addJournal("禁林远征","和嗅嗅在"+R_stage().name+"的浅滩翻土："+note+"（加隆 +"+Math.max(1,Math.round(score/12))+"）");
      saveGame();renderHUD();
    }
  });
}
function R_bindNav(){
  const ref=document.getElementById("questNavButton")||document.getElementById("worldMapNavButton");
  if(!ref||document.getElementById("rogueNavButton"))return;
  const b=document.createElement("button");
  b.id="rogueNavButton";b.className="btn ghost sm";b.textContent="远征";
  b.title="禁林远征 · 逐层探索";b.onclick=R_open;
  ref.insertAdjacentElement("afterend",b);
}

/* 键盘：决斗中空格/回车结束回合 */
document.addEventListener("keydown",function(e){
  if(!rb||rb.over)return;
  if(e.code==="Space"||e.code==="Enter"){
    if(document.getElementById("battleWrap").classList.contains("on")){e.preventDefault();R_endTurn()}
  }
});

R_bindNav();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",R_bindNav);

function R_skipNode(){
  const st=R_ensure();if(!st||!st.active)return;
  if(typeof saveGame==="function")saveGame();
  R_next();
}
window.HWRogue={
  stages:STAGES,open:R_open,start:R_start,advance:R_advance,eventChoice:R_eventChoice,
  takeReward:R_takeReward,battleDone:R_battleDone,end:R_end,retreat:R_retreat,
  play:R_play,endTurn:R_endTurn,ensure:R_ensure,sniffle:R_sniffle,skipNode:R_skipNode,
  test:function(){
    const shaped=STAGES.length===7&&STAGES.every((s,i)=>s.year===i+1&&s.foes.length>=2&&s.boss&&s.events.length>=2&&s.spells.length>=3&&s.items.length>=3);
    return shaped&&typeof R_open==="function"&&!!document.getElementById("rogueNavButton");
  }
};
})();
