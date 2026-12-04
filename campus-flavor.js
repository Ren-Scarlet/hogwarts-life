/* Hogwarts Life · 校园血肉文案系统（纯增量）
 * 1) 早餐动态流言板；2) 按血统的猫头鹰家书（开学 / 期末两轮）；
 * 3) 拉文克劳青铜鹰环谜题库；4) 魁地奇看台观赛日；
 * 5) 10 条施法大失败感官文案，追加在既有失败文本之后，不覆盖剧情。
 */
(function(){
"use strict";
if(window.__hwCampusFlavorLoaded)return;
window.__hwCampusFlavorLoaded=true;

function ensure(){
 if(!S)return false;
 S.flags=S.flags||{};S.items=S.items||[];S.relations=S.relations||{};
 if(!S.flags.letters)S.flags.letters={};
 if(!S.flags.riddleDone)S.flags.riddleDone=[];
 if(typeof S.gold!=="number"||!isFinite(S.gold))S.gold=0;
 return true;
}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function save(){if(typeof saveGame==="function")saveGame()}
function journal(t,x){if(typeof addJournal==="function")addJournal(t,x)}
function toastIt(x){if(typeof toast==="function")toast(x)}
function mod(k,v){if(typeof window.mod==="function")window.mod(k,v)}
function addItem(n){if(S.items.indexOf(n)<0)S.items.push(n)}
function chance(p){return Math.random()<p}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
function year(){return typeof yearNumber==="function"?yearNumber():(S.year||1)}

/* ---------- 早餐流言板 ---------- */
const GOSSIP_DYNAMIC=[
 {when:function(){return !!(S.flags.campusCount&&S.flags.campusCount.detention>0&&chance(.5))},
  text:"托比同情地往你碗里多舀了一勺香肠：“别难过了，全年级现在都知道你昨晚一个人擦完了三楼的银奖杯。”"},
 {when:function(){return !!(S.flags.campusSeen&&S.flags.campusSeen.detention.indexOf("B")>=0&&chance(.4))},
  text:"邻桌两个女生正捂着嘴偷笑：“听说了吗？昨天魔药课有个新生把豪猪刺倒进滚锅里，绿烟直接把布莱克伍德教授的眉毛熏卷了半边！”"},
 {when:function(){return !!(S.flags.night_patrol_evaded&&chance(.5))},
  text:"格兰芬多长桌那头传来压低的议论：“真的假的？管理员说昨天半夜东翼三楼的盔甲自己换了个方向站着，可巡逻的人一个鬼影都没抓到！”"},
 {when:function(){return ((S.duels||0)>0&&chance(.5))},
  text:"刚走进礼堂，旁边的高年级学长拍了拍你的肩膀：“干得漂亮，昨天那场切磋给咱们院挣了面子！”"},
 {when:function(){return ((S.stats&&S.stats.points||0)>=60&&chance(.3))},
  text:"抬头看去，四座计分沙漏里你们学院那一只的宝石已经堆过了半腰，敌对学院的桌子上飘来几道不甘心的眼神。"}
];
const GOSSIP_STATIC=[
 "一只仓鸮把今天的《预言家日报》丢在黄油碟里，头版写着：《魔法部禁止滥用麻瓜物品司昨日突击查抄了十只会自动咬人的茶壶》。",
 "听说拉文克劳塔楼的青铜鹰环昨天晚上出了道极难的谜题，把三个贪玩晚归的二年级生硬生生关在门外吹了一个小时冷风。",
 "海格哼着跑调的小曲儿去禁林了，据说他新养的几只火螃蟹把他的厚毛毯烧穿了三个洞。",
 "皮皮鬼昨晚把城堡二楼所有的门把手都涂上了隐形胶水，害得今天早上大半个班级差点集体迟到！",
 "《预言家日报》中缝夹着一条不起眼的短讯：《翻倒巷近期出现不明来源的廉价记忆药水，傲罗办公室呼吁家长警惕》。",
 "长桌尽头有人赌十月底那场魁地奇会不会因暴雨暂停，托比已经把巧克力蛙押上了。"
];
function todaysGossip(){
 if(!ensure())return GOSSIP_STATIC[0];
 const key="gossip-"+S.day+"-"+year();
 if(S.flags[key])return S.flags[key];
 let g=null;
 for(const d of GOSSIP_DYNAMIC){if(d.when()){g=d.text;break}}
 if(!g)g=pick(GOSSIP_STATIC);
 S.flags[key]=g;save();
 return g;
}
function gossip(){
 if(!ensure())return;
 const g=todaysGossip();
 showModal("大礼堂 · 早餐流言板",
  "<p class='lead'>银盘里堆着烤牛肉和南瓜汁，长桌上的议论比黄油啤酒的泡沫还满。</p>"+
  "<div class='fl-rumor'>"+esc(g)+"</div>"+
  "<p class='small'>流言每天换一条，也会跟着你前一天做的事变。它只是传闻，不会直接给奖励。</p>"+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("fl-modal");
}
/* 早餐弹窗里原地追加一条流言 */
function wrapBreakfast(){
 if(typeof window.showModal!=="function"||window.showModal.__flBreakfast)return;
 const old=window.showModal;
 const w=function(title,html){
  let h=html;
  try{
   if(String(title||"").indexOf("早餐")>=0&&typeof h==="string"&&h.indexOf("fl-rumor")<0){
    h+="<div class='fl-rumor' style='margin-top:10px'>"+esc(todaysGossip())+"</div>";
   }
  }catch(e){HWSoft.warn("campus-flavor",e)}
  return old.call(this,title,h,arguments[2],arguments[3]);
 };
 w.__flBreakfast=true;window.showModal=w;
}

/* ---------- 猫头鹰家书 ---------- */
const LETTER_FIRST={
 muggle:{title:"麻瓜家里寄来的信",
  text:"亲爱的宝贝：昨晚一只胖乎乎的灰鸟突然站在厨房微波炉顶上吓了你爸爸一跳，它腿上绑着你的信！听说你真的被分进了【{学院}】学院，虽然我们完全搞不懂那是什么，但只要你吃得饱、没被奇怪的魔法楼梯摔着就好。随信寄去一盒你最爱的夹心饼干（爸爸坚持要在盒子上贴邮票，尽管那只鸟似乎并不认识邮票）。妈妈爱你。",
  fx:[],item:"麻瓜夹心饼干 ×2",note:"随信寄来的夹心饼干 ×2 已收进行李箱，留着慢慢吃吧。"},
 pure:{title:"来自庄园的家徽猫头鹰",
  text:"致吾儿／女：家徽猫头鹰已将你的分院消息带回庄园。{branch}记住，一年级切忌与来历不明的人走得太近，期中魔药与变形术成绩务必保持在前列。随信附二十枚金加隆，勿在寒酸之事上丢脸。",
  fx:[["加隆","+20"]],flag:"family_pressure",note:"二十枚加隆已收好，家族的期待也记在心上：你觉得自己必须处处得体。"},
 half:{title:"魔法家庭的家书",
  text:"嗨，小家伙！你妈妈听说你在城堡里表现不错，高兴得差点把飞路粉撒进炖菜锅里。爸爸当年在霍格沃茨上学时，最喜欢偷溜去厨房找小精灵讨热可可——当然，这话别让你妈妈看见，记得别被级长抓去擦奖杯！好好享受你的第一年，圣诞节见！",
  fx:[],item:"二手防风飞行护目镜",note:"随信附一副二手防风飞行护目镜，飞行课上或许用得上。"},
 squib:{title:"等了一辈子的那封信",
  text:"孩子：收到这封由真正猫头鹰送回的信时，我和你父亲的手都在抖。我们等了一辈子没等到的魔法，终于在你身上开花了。我们在魔法世界没什么人脉，帮不上你什么忙，只希望你照顾好自己，千万别逞强去碰危险的东西。这几枚加隆是我们一点点攒下来的，去买点热乎吃的吧。",
  fx:[["加隆","+30"],["胆识","+1"]],flag:"unyielding_belief",note:"三十枚加隆已收好，胆识 +1；你把家人的鼓励记成「不屈的信念」。"}
};
const LETTER_FINAL={
 muggle:"宝贝：放假回家那天，你爸爸非要带着那只灰鸟去邻居家炫耀。我们把你在城堡里的故事念了三遍，还是没弄懂魁地奇，但知道你过得开心就够了。饼干又寄了一盒——这次记得自己留一半。",
 pure:"学期成绩已经送到庄园。{branch}希望你在假期里继续保持应有的体面。家族的名声从不靠喧哗维持，而靠每一次不声张的胜利。下学期的开销照旧，不必节省。",
 half:"你妈妈把你寄回去的照片摆了整整一桌，爸爸则坚持说你飞行的姿势像他。厨房的炖锅里这次没撒飞路粉——进步很大！假期好好休息，开学再见。",
 squib:"看到你平安放假回来，我们终于敢把那封信读给老朋友们听了。孩子，你不必替我们补上那些错过的年头，你只要做你自己。钱不够就写信，我们再攒。"
};

function bloodId(){
 if(!ensure())return "half";
 const b=(S.origin&&S.origin.bloodlineId)||"";
 if(LETTER_FIRST[b])return b;
 const name=(S.origin&&S.origin.bloodline)||"";
 if(name.indexOf("纯血")>=0)return "pure";
 if(name.indexOf("麻瓜")>=0)return "muggle";
 if(name.indexOf("哑炮")>=0)return "squib";
 return "half";
}
function branchText(){
 if(!S.house)return "";
 if(S.house==="slytherin")return "干得不错，这没有辜负家族历代的期许；";
 return "虽然结果令长辈略感意外，但愿你在那里也能保持应有的体面。";
}
function letterHtml(phase){
 const id=bloodId(),L=LETTER_FIRST[id];
 const body=phase==="start"?L.text.replace("{学院}",(typeof HOUSES!=="undefined"&&HOUSES[S.house]?HOUSES[S.house].name:"某所")).replace("{branch}",branchText())
   :LETTER_FINAL[id].replace("{branch}",branchText());
 const tag=phase==="start"?"开学第一封信 · 猫头鹰送达":"期末家书 · 假期前送达";
 return "<p class='lead'>"+esc(tag)+"</p><div class='fl-letter'><p>"+esc(body)+"</p></div>"+
  "<p class='small'>"+(phase==="start"?esc(L.note):"读完信，你把它的边角抚平，收进了行李箱底层。")+"</p>"+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>";
}
function letter(phase){
 if(!ensure())return;
 const want=phase||((S.day<=12)?"start":"final");
 if(!LETTER_FIRST[bloodId()])return;
 if(!phase){
  const k=want+"-"+year();
  if(S.flags.letters[k]){
   showModal("猫头鹰家书 · 重读",letterHtml(want)+"<p class='small'>这封信你已经读过了，奖励不会重复发放。</p>");
  }else{
   S.flags.letters[k]=true;grantLetter(want);
   showModal("猫头鹰家书 · 新的信",letterHtml(want));
  }
 }else{
  showModal("猫头鹰家书",letterHtml(want));
 }
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("fl-modal");
}
function grantLetter(phase){
 const id=bloodId(),L=LETTER_FIRST[id];
 if(phase==="start"){
  (L.fx||[]).forEach(function(f){if(f[0]==="加隆")S.gold+=Number(f[1]);else mod(f[0],Number(f[1]))});
  if(L.item)addItem(L.item);
  if(L.flag)S.flags[L.flag]=true;
  journal("家书",L.title+"：收到了家里的信"+(L.item?"，还有「"+L.item+"」":"")+"。");
 }else{
  if(id==="muggle")addItem("麻瓜夹心饼干 ×2");
  else if(id==="pure"){S.gold+=10;journal("家书","家里的猫头鹰带来了假期的零用钱。")}
 }
 save();if(typeof renderHUD==="function")renderHUD();
}
/* 开学第 3 天 / 第 50 天自动送达 */
function wrapNewDay(){
 if(typeof window.newDay!=="function"||window.newDay.__flDay)return;
 const old=window.newDay;
 const w=function(){
  const r=old.apply(this,arguments);
  try{
   if(!ensure())return r;
   const y=year();
   if((S.day===3||S.day===50)&&!S.flags.letters[S.day===3?"start-"+y:"final-"+y]){
    const phase=S.day===3?"start":"final";
    S.flags.letters[phase+"-"+y]=true;grantLetter(phase);
    setTimeout(function(){letter(phase)},700);
   }
  }catch(e){HWSoft.warn("campus-flavor",e)}
  return r;
 };
 w.__flDay=true;window.newDay=w;
}

/* ---------- 拉文克劳青铜鹰环谜题库 ---------- */
const RIDDLES=[
 {q:"什么东西越洗越脏？",a:["水","答案：水。橡木桶里洗了三遍的抹布，最脏的其实是水。"],opts:["水","抹布","泥浆","肥皂"]},
 {q:"我从不说话，但你问我时我总会回答；我没有实体，却总在光下消失。我是谁？",a:["回声","答案：回声。你没有呼唤它时，它从不主动开口。"],opts:["影子","回声","风","记忆"]},
 {q:"凤凰死后化为灰烬，时间流逝不留痕迹。哪一种东西一旦被分享，反而会变得更多？",a:["知识","答案：知识。或快乐——鹰环更喜欢前一个答案。"],opts:["金币","知识","面包","秘密"]},
 {q:"什么钥匙打不开任何一把锁，却能解开困顿的夜晚？",a:["音乐","答案：音乐。或音符。"],opts:["音乐","铁钥匙","星图","咒语"]},
 {q:"没有翅膀却能飞翔，没有眼睛却能哭泣，它经过的地方树木弯腰。它是什么？",a:["风","答案：风。或云。"],opts:["风","河流","幽灵","扫帚"]},
 {q:"昨日是明日的过去，明日是昨日的未来，那什么永远在眼前却抓不住？",a:["此刻","答案：此刻。鹰环轻轻叹了口气：难得有人答对。"],opts:["此刻","镜子","时间沙漏","预言"]}
];
function riddle(){
 if(!ensure())return;
 const left=RIDDLES.map(function(r,i){return i}).filter(function(i){return S.flags.riddleDone.indexOf(i)<0});
 if(!left.length){
  showModal("青铜鹰环 · 谜题库","<p class='lead'>六道谜题你都答过了。鹰环安静下来，像一位终于被听懂的老学者。</p><div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
  return;
 }
 const i=pick(left),r=RIDDLES[i];
 let h="<p class='lead'>鹰环在月光下缓缓转了一格，刻着一行字：<b>“"+esc(r.q)+"”</b></p><p class='small'>答对：学识 +1。答错不扣奖励，可以改日再来。</p>";
 const opts=r.opts.slice();
 h+="<div class='fl-opts'>";
 opts.forEach(function(o){h+="<button class='choice' onclick='HWCampusFlavor.answer("+i+",\""+esc(o)+"\")'>"+esc(o)+"</button>"});
 h+="</div><div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>";
 showModal("青铜鹰环 · 谜题",h);
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("fl-modal");
 window.__flCurrentRiddle=i;
}
function answer(i,opt){
 if(!ensure())return;
 const r=RIDDLES[i];if(!r)return;
 const ok=opt===r.a[0];
 let extra="";
 if(ok&&S.flags.riddleDone.indexOf(i)<0){
  S.flags.riddleDone.push(i);mod("knowledge",1);extra="<p>学识 +1。鹰环发出清脆的一响，门自己开了一条缝。</p>";
 }else if(ok){extra="<p>你已经答过这一题了，这次没有重复奖励。</p>"}
 else{extra="<p>鹰环轻声叹息：“请再想想吧，小鹰。”路过的赛琳娜无语地看了你一眼，却没说破答案。</p>"}
 journal("青铜鹰环",r.q+" · "+(ok?"答对":"答错")+"（"+opt+"）");
 save();if(typeof renderHUD==="function")renderHUD();
 showModal(ok?"答对了":"再想想",
  "<p class='lead'>"+esc(r.a[1])+"</p>"+extra+
  "<div style='margin-top:12px'><button class='choice' onclick='HWCampusFlavor.riddle()'>再来一题 →</button>"+
  "<button class='btn ghost sm' onclick='HWCampusPeople.open()'>返回校园</button></div>");
}

/* ---------- 魁地奇看台观赛日 ---------- */
function stand(){
 if(!ensure())return;
 const key="stand-"+year();
 const done=!!S.flags[key];
 let h="<p class='lead'>十月底的周六上午，狂风夹着冰雨抽打高耸的看台。一年级不能上场，但全院学生都裹着厚围巾挤在摇晃的木看台上。托比正举着硬纸板画的加油旗喊得嗓子冒烟。</p>";
 if(done){
  h+="<p class='small'>今年的看台日你已经经历过了。风里还留着那场欢呼的回声。</p>";
 }else{
  h+="<div class='fl-opts'>";
  h+="<button class='choice' onclick='HWCampusFlavor.standPick(0)'>小赌怡情 · 押 2 银西可（= 4 加隆）</button>";
  h+="<button class='choice' onclick='HWCampusFlavor.standPick(1)'>魔咒实战应用 · 替冻僵的同学挡风</button>";
  h+="<button class='choice' onclick='HWCampusFlavor.standPick(2)'>专心看球 · 记下那个惊险的假动作</button>";
  h+="</div><p class='small'>每年只触发一次，选择一个即可。</p>";
 }
 h+="<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>";
 showModal("风雨魁地奇 · 看台观赛日",h);
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("fl-modal");
}
function standPick(n){
 if(!ensure())return;
 const key="stand-"+year();if(S.flags[key])return;
 S.flags[key]=true;
 let text="",fx=[],rel=null,delta=0;
 if(n===0){
  if(S.gold<4){S.flags[key]=false;toastIt("加隆不够 · 需要 4 加隆");return}
  S.gold-=4;
  if(chance(.5)){S.gold+=8;fx=[["加隆","+4"]];text="你压的那边先抓到了金色飞贼！托比把赢来的钱拍在你手里，两人在看台上跳得差点撞翻别人的热咖啡。"}
  else{fx=[["加隆","-4"]];text="雨势突然变大，比赛暂停。托比捂着口袋哀嚎：“我的巧克力蛙啊……”"}
 }else if(n===1){
  const who=chance(.5)?"evelyn":"hannah";rel=who;delta=8;
  mod("magic",1);fx=[["魔咒","+1"],["交际","+8"]];
  text="大雨糊住了眼镜，旁边的伊芙琳冻得直发抖。你用刚学的基础挡水手势替大家挡风，又帮一个低年级按住差点被吹走的围巾。她裹紧围巾冲你笑的时候，看台正好爆发出一阵欢呼。";
 }else{
  mod("insight",1);mod("courage",1);fx=[["洞察","+1"],["胆识","+1"]];
  text="一颗游走球失控擦着看台边缘飞过；紧接着本院找球手在百尺高空做出了一个惊险的朗斯基假动作！全看台爆发出震耳欲聋的欢呼——那一刻你真切感受到自己属于这片天空和这座学院。";
 }
 if(rel){S.relations[rel]=Math.max(0,Math.min(100,(S.relations[rel]||0)+delta));S.flags["met_"+rel]=true}
 journal("魁地奇看台",text);save();if(typeof renderHUD==="function")renderHUD();
 showModal("看台上的那一天","<p class='lead'>"+text+"</p>"+(fx.length?"<p>"+fx.map(function(f){return f[0]+" "+f[1]}).join(" ｜ ")+"</p>":"")+
  "<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
}

/* ---------- 施法大失败感官文案库 ---------- */
const FAILS=[
 {k:["漂浮","羽毛","leviosa"],t:"魔杖尖发出一声像踩扁青蛙似的“噗叽”声，羽毛不仅没飞起来，反而猛地炸成一团白绒毛，粘得你前排同学后脑勺像刚下过雪。"},
 {k:["荧光","照明","lumos","亮"],t:"杖尖没有亮起柔和的白光，而是“啪”地喷出一串像过节烟花似的紫色火星，把整张羊皮纸烤得卷起了黑边。"},
 {k:["变形","火柴","银针","transfig"],t:"火柴僵硬地抽搐了两下，没有变成银针，而是长出了两根细小的木头小脚，摇摇晃晃地跳进墨水瓶里洗了个澡。"},
 {k:["修复","愈合","茶杯","repair"],t:"裂成两半的茶杯确实粘在了一起——只不过杯把被焊在了杯子底面，看着像一只四脚朝天的奇怪陶土甲虫。"},
 {k:["坩埚","魔药","药剂","药水","brew"],t:"坩埚里瞬间升起一股像臭鸡蛋混着烂卷心菜的浓紫烟雾，把刚才还好端端的药水煮成了一锅坚硬无比的绿色沥青，勺子直接被粘在了锅底。"},
 {k:["除你武器","缴械","expelliarmus"],t:"你用力一甩魔杖，对手的魔杖纹丝不动，反而是你自己的左脚鞋带自己解开、飞起来抽了你小腿一下。"},
 {k:["石化","统统石化","petrificus"],t:"咒语打偏了三寸，精准命中了墙角的一把老扫帚——扫帚立刻笔直立正，僵硬得像一根随时准备去参加阅兵的铁棍。"},
 {k:["开锁","锁","alohomora"],t:"黄铜锁芯非但没弹开，反而气鼓鼓地喷出一口黑烟，把锁孔彻底缩成了一条紧闭的小铁缝。"},
 {k:["清水","泉","水","aguamenti"],t:"魔杖口没有涌出清泉，而是像漏水的水龙头一样“滴答、滴答”挤出了三滴温吞水，还全顺着你的袖口流进了胳膊肘里。"},
 {k:["火焰","燃","incendio","烧"],t:"一团拳头大的小火苗刚冒出来就因为你心虚晃了一下魔杖，调皮地转了个弯，直接点着了你袍子下摆的一根线头，害得你手忙脚乱地原地跳脚拍火。"}
];
function failFlavor(context,tag){
 const s=String(context||"")+" "+String(tag||"");
 const hit=FAILS.find(function(f){return f.k.some(function(k){return s.indexOf(k)>=0})});
 return (hit||pick(FAILS)).t;
}
function failBook(){
 let h="<p class='lead'>魔法从来不会老老实实按课本上的样子失败。下面是你记住的那些“事故现场”。</p>";
 FAILS.forEach(function(f,i){h+="<div class='fl-fail' style='margin:8px 0'><b>"+(i+1)+".</b> "+esc(f.t)+"</div>"});
 showModal("施法大失败 · 感官文案库",h+"<div style='margin-top:12px'><button class='btn ghost sm' onclick='HWCampusPeople.open()'>← 返回校园</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("fl-modal");
}

function style(){
 if(document.getElementById("flStyle"))return;
 const s=document.createElement("style");s.id="flStyle";s.textContent=[
  ".modal.fl-modal{max-width:min(700px,94vw);max-height:82vh}",
  ".fl-rumor{padding:12px 14px;border-left:3px solid #a8792e;background:rgba(255,248,220,.62);color:#4a3420;font-size:14px;line-height:1.8;border-radius:3px}",
  ".fl-letter{padding:16px 18px;border:1px solid rgba(109,74,37,.35);border-radius:5px;background:rgba(255,252,238,.6);color:#3b2b1d;line-height:2;font-size:14px;box-shadow:inset 0 0 20px rgba(160,120,50,.09)}",
  ".fl-letter p{margin:0;text-indent:2em}",
  ".fl-opts{margin-top:12px;display:flex;flex-direction:column;gap:7px}",
  ".fl-fail{color:#5b4326;line-height:1.8;font-size:13px}"
 ].join("\n");
 document.head.appendChild(s);
}

style();wrapBreakfast();wrapNewDay();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){wrapBreakfast();wrapNewDay()});

window.HWCampusFlavor={
 gossip:gossip,riddle:riddle,answer:answer,stand:stand,standPick:standPick,
 letter:letter,failBook:failBook,failFlavor:failFlavor,
 riddles:RIDDLES,fails:FAILS,gossipStatic:GOSSIP_STATIC,
 test:function(){
  return RIDDLES.length===6&&FAILS.length===10&&GOSSIP_STATIC.length>=5&&
   Object.keys(LETTER_FIRST).length===4&&
   typeof window.HWCampusFlavor.failFlavor==="function"&&
   !!document.getElementById("flStyle")&&!!window.showModal.__flBreakfast;
 }
};
})();
