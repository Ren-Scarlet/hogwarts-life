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
/* 关系网头像：优先用立绘注册表的像素小人，其余角色放占位（headUrl 返回空） */
function headUrl(id){
  try{
    const p=window.HWPortraits;
    if(p&&typeof p.url==="function")return p.url(id)||"";
  }catch(e){}
  return "";
}
function secretOf(id){
  const s=st(),p=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
  return !!(p&&p.secret);
}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}

/* 互相认识的角色对：依据好感差 / 共同高好感 / 守秘，给出三种不同反应 */
const PAIRS=[
 {a:"evelyn",b:"erin",
  help:"伊芙琳把口袋里捂软的薄荷糖推给艾琳半盒：「她算账的时候别出声吵着了，我太清楚被人站在旁边盯着指指点点有多烦。」艾琳低着头没接话，笔尖没停，只顺手把写满注释的那页纸往你面前推了两寸。",
  jealous:"伊芙琳瞥见你笔记本上记着艾琳的决斗时间，嘴里含糊哼了一声「哦，你最近日程还挺满」，转身就把手里的球场训练表折出了死褶。旁边的艾琳合上本子，声音平淡：「在决斗室里，可不兴球场那套一个人单干的毛病。」",
  stand:"那点差点闹大的麻烦被你死死捂住之后，这两个平时总在走廊互瞪的人难得站到了同一排——一个在楼梯口替你拦住盘问的学姐，一个低头三两笔把你漏抄的笔记补全。谁也没提昨晚的事，可桌上多出来的两颗糖说明了一切。"},
 {a:"selena",b:"phoebe",
  help:"赛琳娜嘴上嫌菲比桌面叮当响得像拆铜锅，却还是把自己的厚推算纸压在零件上防风；菲比嘿嘿笑着往她墨水瓶旁塞了个巴掌大的小亮灯：「拿去照着看星图呗，省得晚上费眼睛。」",
  jealous:"你刚顺口提了一句赛琳娜画的星图准，菲比哗啦一下把一盒黄铜螺丝全倒在桌面上，叮叮当当响得盖过了半间教室。赛琳娜推了推眼镜，淡淡吐出一句：「看来有人急着证明自己桌上的铜片更有用。」",
  stand:"各自那点见不得光的糗事都捏在你手里，这两个平时互嫌对方脑子有毛病的人反倒达成了某种默契——一个替你把实验室的烂摊子收进柜子，一个替你把考勤名单上的空缺糊弄过去。"},
 {a:"violet",b:"serina",
  help:"维奥莱特极不情愿地哼了一声，承认瑟琳娜递来的方案「还算能看」；瑟琳娜端起茶杯微微一笑，顺手替她把家里猫头鹰寄来的催问信压进了文件最底下。两个斯莱特林互相挑剔着彼此的衣领，真到你有麻烦时却同时站在了走廊口。",
  jealous:"维奥莱特看见你和瑟琳娜一起从庭院回廊走回来，搁在瓷碟上的茶杯“叮”地响得比平时重了半截：「沙菲克小姐的茶会，还真是谁都请得动。」瑟琳娜笑得滴水不漏：「比起卡文迪许小姐藏在书皮底下的宝贝，我这点茶会可不算稀罕。」",
  stand:"两个人都清楚你替她们守着什么底牌。真等家里长辈来信施压的时候，一个抬出纯血老派规矩硬顶，一个用滴水不漏的流言把水搅浑——你站在中间，连一句辩解的话都不用自己开口。"},
 {a:"hannah",b:"nora",
  help:"汉娜好不容易烤出一盘没焦成黑炭的小蛋糕，诺拉伸手挑出边角最不腻的那一块放进你盘子里：「这块糖放得最少，吃完不会齁嗓子。」汉娜端着烤盘红着脸小声接话：「下次……下次我单独给你烤一盘微甜的。」",
  jealous:"汉娜低头看见你手里攥着的白鲜香精小瓷瓶，手指绞着围裙带子小声问是不是诺拉给的；诺拉察觉到空气一下安静下来，替她把掉下来的烤饼干渣扫进碟子：「汉娜烤了一早上，先尝尝她的手艺吧。」两人都没再往下说，各自低头忙活起来。",
  stand:"一个总怕你饿着肚子熬夜，一个总盯着你手腕上的新擦伤有没有涂药。她们从不在你面前争谁更好，只是每次你推门回来，桌上总会同时多出一份点心和一小瓶药膏。"},
 {a:"vera",b:"ophelia",
  help:"维拉握着羽毛笔，把奥菲莉娅那些七零八碎的梦话一条条顺着年月核对进档案；奥菲莉娅则把窗户推开一条缝，轻声劝她：「今天别再翻旧纸了，外面风里有草味，去走两步吧。」一个埋头查证，一个抬头看云，谁也不嫌谁古怪。",
  jealous:"奥菲莉娅歪着头嗅了嗅，说你袖口带着好闻的旧羊皮纸味；旁边的维拉书页翻得飞快，头也不抬地补了一句：「那是图书馆三楼的灰尘。」奥菲莉娅抿嘴笑了笑没再接茬，窗外的树影轻轻晃了一下。",
  stand:"有些不该让旁人听见的事，她们比谁都懂得分寸。一个悄悄把带日期的证据锁进铁盒，一个故意把零碎的预兆说得含糊其辞——有这两个人在背后兜着，反倒让人心里莫名踏实。"},
 {a:"chloe",b:"gwen",
  help:"克洛伊替格温把被风吹乱的巡查夹板按字母顺序一页页理齐，格温合上本子，破例装作没看见她晚归了十分钟。一个出身布斯巴顿，一个把霍格沃茨校规背得滚瓜烂熟，在晚风吹过的走廊里倒搭伙得很顺手。",
  jealous:"克洛伊端着杯子打趣你最近跟主楼梯的级长走得实在太近，格温面无表情地翻过一页巡夜记录，淡淡瞥你一眼：「要不是看在她还算听话的份上，名册上早写满她的名字了。」两人嘴角都带着点笑，目光却一齐落在你脸上。",
  stand:"真到走廊里需要有人站出来保你的时候，克洛伊三言两语就能把教授糊弄得点头微笑，格温翻开条文直接堵死挑事者的嘴——完全不搭边的两套路数，偏偏把你护得严严实实。"},
 {a:"evelyn",b:"violet",
  help:"伊芙琳坐在石凳上唾沫横飞地比划球场假动作，维奥莱特嘴上嫌吵得脑仁疼，手却悄悄把塞在《标准咒语》皮底下的新一期漫画往她膝盖边推了半本。谁要敢管这叫交朋友，两个人能同时翻脸不认账。",
  jealous:"伊芙琳发现你盯着维奥莱特看的时间稍微长了半秒，一整晚抓着勺子搅南瓜汤，硬是一句魁地奇的事也没再提。维奥莱特在长桌对面把书页翻得哗哗作响，眼角却藏不住一丝得意。",
  stand:"一个挽起袖子就敢直接往最前头冲，一个抱着胳膊在后面冷笑补刀。这两个人平时连喝茶口味都能吵上三回合，真要护起自己人来，下手比谁都齐整。"},
 {a:"erin",b:"selena",
  help:"艾琳难得耐下性子，一动不动举着照明灯陪赛琳娜核对完两页星象表；赛琳娜合上卷尺，顺手用红笔圈出她决斗手腕发力过猛的毛病。两个人收起东西时都装出一副“只是恰好顺手”的冷淡模样。",
  jealous:"你刚借了赛琳娜的星图去抄，艾琳就把魔杖在桌面“咚”地轻敲了一下：「推算归推算，真动起手来，纸上的线条可挡不住恶咒。」赛琳娜连眼皮都没抬一下，轻飘飘顶回去：「至少我不用对着一只草包假人甩四百遍胳膊。」",
  stand:"走廊里有人质疑你的本事时，一个直接亮出实战成绩单，一个面无表情地摊开条例和考分——一左一右把人堵得半句话都憋不出来。"}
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

/* 人物之间的情绪素材仍保留在内部闲谈源里，但档案不再提供随机碎语入口 */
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
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("character-drama",e)}});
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
    const hc=HOUSE_COLOR[c.house]||"#8a7c5a",px=(x-22).toFixed(1),py=(y-26).toFixed(1);
    dots+="<line x1='"+cx+"' y1='"+cy+"' x2='"+x.toFixed(1)+"' y2='"+y.toFixed(1)+"' stroke='"+hc+"' stroke-width='"+w.toFixed(2)+"' opacity='"+(v>0?.75:.2)+"'/>";
    /* 像素小人 + 全名：有立绘用立绘，没有的放占位（学院底色 + 名字首字） */
    const pic=headUrl(c.id);
    if(pic)dots+="<image href='"+esc(pic)+"' x='"+px+"' y='"+py+"' width='44' height='44' preserveAspectRatio='xMidYMid meet' style='image-rendering:pixelated'/>";
    else{
      dots+="<rect x='"+px+"' y='"+py+"' width='44' height='44' rx='5' fill='"+hc+"' opacity='.32' stroke='"+hc+"' stroke-width='1.4'/>";
      dots+="<text x='"+x.toFixed(1)+"' y='"+(y+6).toFixed(1)+"' text-anchor='middle' font-size='20' fill='#ead9b1'>"+esc(c.name.slice(0,1))+"</text>";
    }
    dots+="<text x='"+x.toFixed(1)+"' y='"+(y+40).toFixed(1)+"' text-anchor='middle' font-size='10.5' fill='#ead9b1'>"+esc(c.name)+"</text>";
  });
  let html="<p class='lead'>线的粗细是亲密，徽章是你们之间的关系。你把她当成什么人，这张网会替你记着。</p>"+
    "<div style='display:flex;gap:14px;align-items:flex-start;flex-wrap:wrap'>"+
    "<svg width='500' height='500' viewBox='0 0 500 500' style='background:radial-gradient(circle at 50% 50%,rgba(201,162,39,.10),rgba(10,15,28,.55));border:1px solid rgba(201,162,39,.28);border-radius:4px;flex:none'>"+dots+
    "<circle cx='"+cx+"' cy='"+cy+"' r='24' fill='rgba(184,137,43,.18)' stroke='#c9a227' stroke-width='2'/>"+
    "<text x='"+cx+"' y='"+(cy+5)+"' text-anchor='middle' font-size='12' fill='#f0dfb8'>你</text></svg>"+
    "<div style='flex:1;min-width:210px'><p class='small' style='color:var(--gold);letter-spacing:1px'>关系徽章</p>";
  chars.forEach(c=>{
    const b=badge(c.id),pic=headUrl(c.id),hc=HOUSE_COLOR[c.house]||"#8a7c5a";
    const face=pic?("<img src='"+esc(pic)+"' alt='' style='width:30px;height:30px;object-fit:contain;image-rendering:pixelated;flex:none;border-radius:4px;background:"+hc+"33'>")
      :("<span style='width:30px;height:30px;border-radius:4px;background:"+hc+"55;color:#ead9b1;display:flex;align-items:center;justify-content:center;font-size:14px;flex:none'>"+esc(c.name.slice(0,1))+"</span>");
    html+="<div style='display:flex;align-items:center;gap:8px;padding:5px 0;border-bottom:1px dashed var(--line)'>"+
      face+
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
