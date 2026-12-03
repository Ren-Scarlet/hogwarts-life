/* Hogwarts Life · 角色互动 / 修罗场 / 关系网（纯增量）
 * 1) 角色会因为你的选择彼此吃醋、帮忙、站队 —— 台词取自真实好感与已守住的秘密。
 * 2) 好感度可视化：关系网徽章 + 连线粗细表示亲近，看得见「我把她当成什么人」。
 * 只读取 S.relations / S.flags.echoChoices，不改任何既有数值与判定。
 */
(function(){
"use strict";
if(window.__hwDramaLoaded)return;
window.__hwDramaLoaded=true;

function st(){return typeof S!=="undefined"&&S?S:(window.S||null)}
function rel(id){const s=st();return (s&&s.relations&&Number(s.relations[id]||0))||0}
function cname(id){return window.HWCharacterLore&&window.HWCharacterLore.charName?window.HWCharacterLore.charName(id):id}
function secretOf(id){
  const s=st(),p=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
  return !!(p&&p.secret);
}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}

/* 互相认识的角色对：依据好感差 / 共同高好感 / 守秘，给出三种不同反应 */
const PAIRS=[
 {a:"evelyn",b:"erin",
  help:"伊芙琳把训练用的薄荷糖推给艾琳：「她算账的时候你别出声，我懂那种 being watched 的感觉。」艾琳没抬头，只把多出来的一页笔记推到你面前。",
  jealous:"伊芙琳瞥见你笔记本上记着艾琳的决斗时间，嘴上说着「哦，你最近挺忙」，转身却把球场的训练表撕掉了一角。艾琳冷冷补了一句：「她不是 team player。」",
  stand:"因为你在她最狼狈时守住了秘密，伊芙琳和艾琳难得站到同一边：一个替你挡住追问，一个替你把笔记补全。她们没说什么，但你看得懂。"},
 {a:"selena",b:"phoebe",
  help:"赛琳娜嘴上嫌菲比的发明「噪音污染」，却把自己的推算纸压在零件上防风；菲比嘿嘿笑着把新做的小灯塞给她，说「给你照着看星星用」。",
  jealous:"你提起赛琳娜的星图时，菲比把黄铜螺丝倒了一桌，声音比平时更大。赛琳娜扶了扶眼镜，淡淡地说：「看来有人怕被比下去。」",
  stand:"你替她们各自守住的那些小秘密，让这两个嘴硬的人有了共同的默契——她们开始替对方打掩护，也顺手替你。"},
 {a:"violet",b:"serina",
  help:"维奥莱特不情愿地承认瑟琳娜的提案「勉强有点道理」，瑟琳娜则替她挡开了家里来电的追问。两个斯莱特林互相嫌弃，却总在你需要时同时出现。",
  jealous:"维奥莱特看见你和瑟琳娜一起从庭院回来，茶杯放得比平时重：「沙菲克小姐的消息网可真够广。」瑟琳娜笑得毫无破绽：「卡文迪许小姐的漫画也传得挺广。」",
  stand:"她们都知道你守住了什么。于是家族 pressure 来的时候，一个用规矩挡，一个用舆论挡——你第一次觉得，被她们同时护着是这种感觉。"},
 {a:"hannah",b:"nora",
  help:"汉娜烤了一盘终于成功的蛋糕，诺拉默默挑出里面最不甜的一块递给你：「这块她失误最少。」汉娜红着脸说，下次给你单独做一份。",
  jealous:"汉娜看见你手里的白鲜香精，小声问是不是诺拉给的；诺拉察觉到气氛，轻声说「她只是想让你多吃点」，两人都没再继续。",
  stand:"她们把你当成需要照顾的人，也把你当成可以依靠的人——那种温柔不是 competition，而是「我们一起看着你」。"},
 {a:"vera",b:"ophelia",
  help:"维拉替奥菲莉亚把梦里的碎片一条条核对成笔记，奥菲莉亚则告诉她「今天别想太多，去吹会儿风」。理性与直觉，罕见地互为拐杖。",
  jealous:"奥菲莉亚说你身上的气味像旧书页，维拉头也不抬：「那是图书馆。」奥菲莉亚笑了笑没接话，气氛轻轻拐了个弯。",
  stand:"她们都知道有些事不能说破。于是一个替你保留证据，一个替你模糊预言——被两个人同时理解，比被一个人喜欢更复杂。"},
 {a:"chloe",b:"gwen",
  help:"克洛伊替格温把乱成一团的巡查表按字母排好，格温则默许她晚归十分钟。一个来自法国，一个守着规矩，却在走廊上相处得很自然。",
  jealous:"克洛伊打趣你最近总在楼梯口遇见级长，格温翻着名册说「她没记你名字，你应该庆幸」。两人笑着，目光都落在你身上。",
  stand:"当你需要有人替你说话时，克洛伊用外交辞令、格温用校规条文——完全不同的方式，站在同一边。"},
 {a:"evelyn",b:"violet",
  help:"伊芙琳把球场上的拼劲讲给维奥莱特听，维奥莱特嫌吵，却悄悄把漫画借给了她。她们谁也不承认这是 friendship。",
  jealous:"伊芙琳发现你看维奥莱特的眼神停留得久了些，一整晚都没再提球场的事。维奥莱特把书皮翻得哗哗响，嘴角却微微翘起。",
  stand:"一个冲在前面，一个站在身后。她们冲突的方式很吵，但护起人来意外地一致。"},
 {a:"erin",b:"selena",
  help:"艾琳用决斗的耐心陪赛琳娜核对观测数据，赛琳娜则用推演替她找出练习里的多余动作。两个人都装作只是顺手。",
  jealous:"你借了赛琳娜的星图，艾琳把魔杖在桌上敲了一下：「她说的每个结论都要有证据。」赛琳娜回敬：「至少我不用打四百遍。」",
  stand:"当有人质疑你时，一个摆事实，一个讲逻辑——你几乎是被她们用两种方式同时说服了自己。"}
];
const HOUSE_COLOR={gryffindor:"#9a493c",slytherin:"#315c4b",ravenclaw:"#344b7d",hufflepuff:"#b58a3c"};

function dramaState(a,b){
  const ra=rel(a),rb=rel(b),gap=Math.abs(ra-rb),both=ra>=28&&rb>=28;
  const s=secretOf(a)||secretOf(b);
  if(s&&Math.max(ra,rb)>=35)return {kind:"stand",text:PAIRS.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a)).stand};
  if(both&&gap<=14)return {kind:"help",text:PAIRS.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a)).help};
  if(gap>=18)return {kind:"jealous",text:PAIRS.find(p=>(p.a===a&&p.b===b)||(p.a===b&&p.b===a)).jealous};
  return null;
}
function dramaLines(){
  const out=[];
  PAIRS.forEach(p=>{const d=dramaState(p.a,p.b);if(d)out.push({a:p.a,b:p.b,kind:d.kind,text:d.text})});
  return out;
}
function forCharacter(id){
  return dramaLines().filter(d=>d.a===id||d.b===id).slice(0,2);
}

/* 让「听听最近的碎语」里出现她提到另一个人的话 */
function installChatter(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.chatterFor!=="function"||api.__dramaChatter)return;
  const old=api.chatterFor;
  function wrapped(id){
    const list=old.apply(this,arguments).slice();
    forCharacter(id).forEach(d=>{
      const other=d.a===id?d.b:d.a;
      list.unshift(cname(id)+"｜（提起"+cname(other)+"时停顿了一下）"+d.text);
    });
    return list;
  }
  wrapped.__dramaChatter=true;api.chatterFor=wrapped;
}
/* 档案里显示她对谁有微词 / 站在哪边 */
function installProfile(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.profileHtml!=="function"||api.__dramaProfile)return;
  const old=api.profileHtml;
  function wrapped(id){
    let html=old.apply(this,arguments)||"";
    const lines=forCharacter(id);
    if(lines.length){
      html+="<div class='rule'></div><p class='small' style='color:var(--gold)'>◇ 她们之间</p>";
      lines.forEach(d=>{html+="<p class='small'>"+esc(d.text)+"</p>"});
    }
    return html;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){}});
  wrapped.__dramaProfile=true;api.profileHtml=wrapped;
}

function badge(id){
  const v=rel(id),rank=Math.min(10,Math.max(1,Math.ceil(v/10)));
  const s=st();
  const final=s&&s.flags&&s.flags.bondFinals&&s.flags.bondFinals[id];
  const bond=final?(s.flags.bondChoices[id]==="romance"?"心意相通":"一生挚友"):
    v>=80?"彼此信赖":v>=55?"重要的人":v>=30?"熟络":"初识";
  return {v:v,rank:final?10:rank,bond:bond,final:!!final};
}
function openRelationshipWeb(){
  const s=st();if(!s){if(window.showModal)window.showModal("关系网","<p class='lead'>先开始游戏吧。</p>");return}
  const chars=window.__hwSocialSagaTestAPI&&window.__hwSocialSagaTestAPI.characters||[];
  const cx=250,cy=250,R=185;
  let dots="";
  chars.forEach((c,i)=>{
    const ang=(Math.PI*2*i/chars.length)-Math.PI/2;
    const x=cx+Math.cos(ang)*R,y=cy+Math.sin(ang)*R;
    const v=rel(c.id),w=Math.max(.6,v/14);
    dots+="<line x1='"+cx+"' y1='"+cy+"' x2='"+x.toFixed(1)+"' y2='"+y.toFixed(1)+"' stroke='"+(HOUSE_COLOR[c.house]||"#8a7c5a")+"' stroke-width='"+w.toFixed(2)+"' opacity='"+(v>0?.75:.2)+"'/>";
    dots+="<circle cx='"+x.toFixed(1)+"' cy='"+y.toFixed(1)+"' r='"+(12+v/9).toFixed(1)+"' fill='rgba(20,18,26,.9)' stroke='"+(HOUSE_COLOR[c.house]||"#8a7c5a")+"' stroke-width='1.6'/>";
    dots+="<text x='"+x.toFixed(1)+"' y='"+(y+4).toFixed(1)+"' text-anchor='middle' font-size='11' fill='#ead9b1'>"+esc(c.name.slice(0,2))+"</text>";
  });
  let html="<p class='lead'>线的粗细是亲密，徽章是你们之间的关系。你把她当成什么人，这张网会替你记着。</p>"+
    "<div style='display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap'>"+
    "<svg width='500' height='500' viewBox='0 0 500 500' style='background:radial-gradient(circle at 50% 50%,rgba(201,162,39,.10),rgba(10,15,28,.55));border:1px solid rgba(201,162,39,.28);border-radius:4px;flex:none'>"+dots+
    "<circle cx='"+cx+"' cy='"+cy+"' r='24' fill='rgba(184,137,43,.18)' stroke='#c9a227' stroke-width='2'/>"+
    "<text x='"+cx+"' y='"+(cy+5)+"' text-anchor='middle' font-size='12' fill='#f0dfb8'>你</text></svg>"+
    "<div style='flex:1;min-width:210px'><p class='small' style='color:var(--gold);letter-spacing:1px'>关系徽章</p>";
  chars.forEach(c=>{
    const b=badge(c.id);
    html+="<div style='display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed var(--line)'>"+
      "<span style='width:8px;height:8px;border-radius:50%;background:"+(HOUSE_COLOR[c.house]||"#8a7c5a")+";flex:none'></span>"+
      "<span style='font-size:11px;flex:1'>"+esc(c.name)+"</span>"+
      "<span style='font-size:10px;color:"+(b.final?"#c9a227":"#b7ab8d")+"'>"+b.bond+"</span>"+
      "<span style='font-size:10px;opacity:.75'>"+b.v+"</span></div>";
  });
  html+="</div></div><div class='rule'></div><p class='small' style='color:var(--gold);letter-spacing:1px'>她们之间 · 修罗场与站队</p>";
  const dl=dramaLines();
  if(dl.length)dl.forEach(d=>{
    html+="<div style='margin:7px 0;padding:8px;border-left:3px solid "+(d.kind==="jealous"?"#9a493c":d.kind==="stand"?"#c9a227":"#315c4b")+";background:rgba(255,255,255,.18)'>"+
      "<div class='small' style='color:#8a5a2b'>"+esc(cname(d.a))+" × "+esc(cname(d.b))+" · "+({jealous:"吃醋",help:"帮忙",stand:"为你站队"})[d.kind]+"</div>"+
      "<p class='small'>"+esc(d.text)+"</p></div>";
  });
  else html+="<p class='small'>关系还浅，她们各说各的。继续相处，选择会慢慢让彼此产生反应。</p>";
  html+="<p class='small' style='margin-top:10px;opacity:.7'>吃醋来自好感差距，帮忙来自彼此熟络，站队来自你替她们守住的秘密。这些反应不会扣好感或改变任何数值。</p>";
  if(window.showModal)window.showModal("关系网 · 她们与你",html);
}

function bindNav(){
  const anchor=document.getElementById("bondNavButton");
  if(!anchor||document.getElementById("webNavButton"))return;
  const b=document.createElement("button");
  b.className="btn ghost sm";b.id="webNavButton";b.textContent="关系网";
  b.setAttribute("onclick","openRelationshipWeb()");
  anchor.insertAdjacentElement("afterend",b);
}

installChatter();installProfile();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();

window.HWDrama={
  pairs:PAIRS,dramaLines:dramaLines,dramaState:dramaState,badge:badge,forCharacter:forCharacter,
  open:openRelationshipWeb,
  test:function(){
    return PAIRS.length===8&&typeof openRelationshipWeb==="function"&&
      !!window.HWCharacterLore&&!!(window.HWCharacterLore.chatterFor&&window.HWCharacterLore.chatterFor.__dramaChatter);
  }
};
window.openRelationshipWeb=openRelationshipWeb;
})();
