/* Hogwarts Life · 选择回响与节庆对话（纯增量）
 * 1) 人物志高光选项会被记住：当时替她保守的秘密、做出的选择，之后闲谈、档案与对话里会回响。
 * 2) 每个角色有生日，学年里有节日；当天有专属对话与一次赠礼提示。
 * 只写入自己的 flag 命名空间，不改任何既有数值、文本与检定。
 */
(function(){
"use strict";
if(window.__hwEchoLoaded)return;
window.__hwEchoLoaded=true;

function st(){return typeof S!=="undefined"&&S?S:(window.S||null)}
function ensure(){
  const s=st();if(!s)return null;
  if(!s.flags||typeof s.flags!=="object"||Array.isArray(s.flags))s.flags={};
  if(!s.flags.echoChoices||typeof s.flags.echoChoices!=="object"||Array.isArray(s.flags.echoChoices))s.flags.echoChoices={};
  return s;
}
function yDay(){try{return typeof window.yearDay==="function"?window.yearDay():((st()||{}).day||1)}catch(e){return (st()||{}).day||1}}
function cname(id){return window.HWCharacterLore&&window.HWCharacterLore.charName?window.HWCharacterLore.charName(id):id}

/* 高光两条分支各自留下的回响。secret=true 表示「替她守住秘密」那一支。 */
const ECHO={
 evelyn:[
  {secret:true,text:"那场暴雨之后，你始终没把她在器材棚里的发抖说出去。后来每逢雷雨，她会不动声色地往你身边挪半步——她知道，那个秘密在你这里是安全的。"},
  {text:"那晚你用飞来咒取出了护腕，没逼她走进黑屋子。她后来总在雨天把那只旧护腕往你这边推一推，像在提醒你：那次你给了她一个不必逞强的理由。"}
 ],
 erin:[
  {text:"你在粉笔线另一头陪她打满十次，那圈淡银涟漪她一直记得。此后遇到难缠的对手，她会先看你的站位——不再是一个人硬扛。"},
  {secret:true,text:"你收走了她的魔杖，让她回去睡觉，没有当着任何人提她发抖的手。她把这件事写进了那本正反两面都写满的笔记里，从此对你少了许多防备。"}
 ],
 selena:[
  {secret:true,text:"你陪她找回银线手稿，却没有追问堂姐的事。后来她偶尔会把推算草稿「随手」放在你桌角——这是她不说出口的谢礼。"},
  {text:"你愿意在公共休息室替她把话说开，她嘴上嫌你莽撞，却记住了有人肯为她站出来。此后她改论文时，红笔总会多留一页给你。"}
 ],
 phoebe:[
  {secret:true,text:"你接过被踩扁的花洒头，一句话都没笑话她的失败。她把那只修好的铜喷头一直摆在工作台最显眼处，说是「给不会嫌我烦的人看的」。"},
  {text:"那晚她靠在你肩上笑了出来。后来她每做出一件新发明，第一个塞给你的永远是还没通过安全测试的原型。"}
 ],
 vera:[
  {secret:true,text:"石板反噬后，你没有把她的失控告诉任何人。她把那片「气味像热茶」的干银杏叶夹进了你的书里——那是她少见的、不说出口的信任。"},
  {text:"你拉她走出禁区吹风，她第一次承认感情不是研究的干扰项。之后她偶尔会在你身边安静地坐很久，把没写完的疑问念给你听。"}
 ],
 hannah:[
  {secret:true,text:"灶台边那场崩溃，你替她挡住了所有目光。从此她烤坏东西时第一个看你的表情——因为她知道，你不会把她当成只会赔笑的人。"},
  {text:"你们重烤了一盘只够两人吃的曲奇。后来她的食谱最后一页写着你的名字，那页从不给其他人看。"}
 ],
 nora:[
  {text:"寒夜里你用修复咒合上了碎玻璃。那排幼苗活了下来，她每次经过温室都要多看一眼，并且总会分你一颗最甜的薄荷糖。"},
  {secret:true,text:"你陪她守了半夜，天亮前悄悄退回，没让任何人知道。她把那晚记成「有人愿意陪我熬到天亮」，之后遇到难关时总会先望向你。"}
 ],
 violet:[
  {secret:true,text:"那本套着变形术书皮的漫画，你们传了整整一学期。她从没对外承认过，只是每次家族来信之后，她会默默把新一期放到你书桌上。"},
  {secret:true,text:"你替她反锁好门、摆上麻瓜零食，一个字都没往外说。她后来在漫画扉页上写了一行小字：「这世上有一个人知道我不体面的样子，还好是他。」"}
 ],
 serina:[
  {text:"你预支了三年级的霍格莫德下午茶，她记到开学第一周。此后每一次谈判之前，她都会先问你的意见——这是她给出的最高规格的信任。"},
  {secret:true,text:"你说破了她真正的心思，却没有在任何人面前提起。她把消息网分了你一半，也把你划进了那句「不必演戏」的名单里。"}
 ],
 chloe:[
  {secret:true,text:"雪巷里你替她圆了谎，没有追问那份报告。她后来在寄回巴黎的信里写：霍格沃茨有个傻乎乎的姑娘，值得我把退路交给她。"},
  {text:"你守在巷口替她挡住寒风，此后她再没让你一个人走过雪夜的后巷。"}
 ],
 gwen:[
  {secret:true,text:"你端走了那杯凉透的黑咖啡，没在名册上添一笔。她抽屉最深处的柠檬糖从此分了你一半，那是她唯一肯示弱的地方。"},
  {text:"你替她填完巡逻表，她醒来时什么都没说，只把断尖的羽毛笔收进了口袋。后来她的巡查路线，总会绕到你所在的走廊。"}
 ],
 ophelia:[
  {text:"你替无名旧画补刻回名字。她信里说，如果她有一天变得模糊，你会是那个记得她穿哪双不同颜色袜子的人——她把那页预言留给了你。"},
  {secret:true,text:"你赤脚坐在石板上陪她背咒语，没有把她的恐惧说给任何人。她说预言会剧透结局，只有你，是她猜不到下一步的人。"}
 ]
};
const KIND={};Object.keys(ECHO).forEach(id=>{ECHO[id].forEach((e,i)=>{KIND[id+":"+i]=!!e.secret})});

/* 生日放在学年 55 天里，避开万圣(8)/圣诞(11)两个大节 */
const BIRTH={evelyn:6,erin:14,selena:22,phoebe:30,vera:38,hannah:4,nora:12,violet:18,serina:26,chloe:34,gwen:42,ophelia:48};
const FEST={
 8:{n:"万圣节晚宴",i:"🎃",text:["旁白｜礼堂的南瓜灯一起亮起来，面包屑里藏着会咬人的糖果。","伊芙琳｜（把一枚南瓜糖塞到你手里）今晚谁要是敢一个人去黑湖那边，我就请他明天的早饭——当然，我猜没人敢。"],ids:["evelyn","pipsqueak"]},
 11:{n:"圣诞夜",i:"🎄",text:["旁白｜礼堂的枞树高得快要碰到天花板，雪落在彩绘玻璃上。","维奥莱特｜（把一张包得很体面的小盒推过来，眼神却飘向别处）卡文迪许家没有送这种东西的习惯。所以……这不是礼物。只是多出来的。"],ids:["violet","hannah"]},
 20:{n:"春日游园会",i:"🌸",text:["旁白｜草坪上摆满了摊位，菲比的「自动奶油喷泉」正在往外喷泡沫。","菲比｜（举着一把被奶油糊住的勺子）你也来一份！我保证这次它不会喷到学姐身上——大概吧。"],ids:["phoebe","nora"]},
 33:{n:"情谊赠礼日",i:"💌",text:["旁白｜猫头鹰棚屋今天格外忙碌，走廊里到处是包得歪歪扭扭的小盒子。","赛琳娜｜（把一张星图卷塞进你手里，语速飞快）别误会，这只是我算出来今天恰好适合送人东西。仅此而已。"],ids:["selena","erin"]},
 50:{n:"学年尾声",i:"🕯️",text:["旁白｜长桌上的烛火比往常暗一些，七年级学生在收拾行李。","格温｜（把巡夜日志合上，第一次没有立刻走）这一年，辛苦你了。明天开始，走廊我来守就好。"],ids:["gwen","ophelia"]}
};
function todayFestival(){return FEST[yDay()]||null}
function birthdayToday(){const d=yDay();return Object.keys(BIRTH).filter(id=>BIRTH[id]===d)}

/* 记录选择：包住人物志的高光选择，不改它的检定、奖励与文本 */
function installEchoChoice(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.chooseHighlight!=="function"||api.chooseHighlight.__echoWrapped)return;
  const old=api.chooseHighlight;
  function wrapped(id,index){
    const s=ensure();
    if(s&&!s.flags["lore_hl_"+id]&&ECHO[id]&&ECHO[id][index]){
      s.flags.echoChoices[id]={index:index,day:s.day||1,year:s.year||1,secret:!!ECHO[id][index].secret};
      if(typeof saveGame==="function")saveGame();
    }
    return old.apply(this,arguments);
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){}});
  wrapped.__echoWrapped=true;
  api.chooseHighlight=wrapped;
}

/* 高光之后，闲谈里会自然回响起那次选择 */
function installChatterEcho(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.chatterFor!=="function"||api.__echoChatter)return;
  const old=api.chatterFor;
  function wrapped(id){
    const list=old.apply(this,arguments).slice();
    const s=st(),pick=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
    if(pick&&ECHO[id]&&ECHO[id][pick.index]){
      list.unshift(cname(id)+"｜"+ECHO[id][pick.index].text);
    }
    const bd=birthdayToday();
    if(bd.indexOf(id)>=0){
      list.unshift(cname(id)+"｜（接过你递来的小礼物，愣了一下）今天是……我的生日？你居然记得。……谢谢你，我真的，很开心。");
    }
    return list;
  }
  wrapped.__echoChatter=true;
  api.chatterFor=wrapped;
}

/* 档案里追加「回响」小节与节庆入口 */
function installProfileEcho(){
  const api=window.HWCharacterLore;
  if(!api||typeof api.profileHtml!=="function"||api.__echoProfile)return;
  const old=api.profileHtml;
  function wrapped(id){
    let html=old.apply(this,arguments)||"";
    const s=st(),pick=s&&s.flags&&s.flags.echoChoices&&s.flags.echoChoices[id];
    if(pick&&ECHO[id]&&ECHO[id][pick.index]){
      html+="<div class='rule'></div><p class='small' style='color:var(--gold)'>◇ 你们之间的回响 · 第"+pick.year+"学年第"+pick.day+"天</p>"+
        "<p class='small'>"+ECHO[id][pick.index].text+"</p>";
    }
    if(BIRTH[id])html+="<p class='small' style='margin-top:6px;opacity:.75'>生日：学年 第"+BIRTH[id]+" 天 · 当天来找她会有专属对话。</p>";
    return html;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){}});
  wrapped.__echoProfile=true;
  api.profileHtml=wrapped;
}

/* 新一天：节庆或生日当天给一次提示（不弹窗、不打断流程） */
function installDayNotice(){
  if(typeof window.newDay!=="function"||window.newDay.__echoDay)return;
  const old=window.newDay;
  function wrapped(){
    const r=old.apply(this,arguments);
    try{
      const s=st();if(!s||!s.house)return r;
      const key=(s.year||1)+"-"+yDay();
      s.flags.echoNoticed=s.flags.echoNoticed||{};
      if(s.flags.echoNoticed[key])return r;
      const f=todayFestival(),bd=birthdayToday();
      if(f){
        s.flags.echoNoticed[key]=true;
        if(typeof addJournal==="function")addJournal("节庆",f.i+" "+f.n+"。今天去找伙伴，会听到不一样的对话。");
        if(typeof toast==="function")toast(f.i+" "+f.n+" · 今天有专属对话");
      }else if(bd.length){
        s.flags.echoNoticed[key]=true;
        const nm=bd.map(cname).join("、");
        if(typeof addJournal==="function")addJournal("生日","今天是 "+nm+" 的生日。记得去找她说句话。");
        if(typeof toast==="function")toast("🎂 今天是 "+nm+" 的生日");
      }
      if(typeof saveGame==="function")saveGame();
    }catch(e){}
    return r;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){}});
  wrapped.__echoDay=true;window.newDay=wrapped;
}

function openFestivalBook(){
  const s=st();if(!s){if(window.showModal)window.showModal("节庆","<p class='lead'>先开始游戏吧。</p>");return}
  const d=yDay(),f=FEST[d],bd=birthdayToday();
  let html="<p class='lead'>生日和节日不是任务，只是记得。记得一个人的日子，她会记很久。</p><div class='rule'></div>";
  if(f){
    html+="<p class='lead' style='color:var(--gold)'>"+f.i+" 今天 · "+f.n+"</p>"+
      f.text.map(x=>{const i=x.indexOf("｜");return i<0?"<p>"+x+"</p>":"<p><b style='color:#8a5a2b'>"+x.slice(0,i)+"：</b>"+x.slice(i+1)+"</p>"}).join("")+"<div class='rule'></div>";
  }
  if(bd.length)html+="<p class='lead' style='color:var(--gold)'>🎂 今天生日 · "+bd.map(cname).join("、")+"</p><p class='small'>去找她聊天，会收到一句只对你说的祝福。</p><div class='rule'></div>";
  if(!f&&!bd.length)html+="<p class='small'>今天没有节庆。下面看看接下来谁要过生日——记住日子，比送什么更重要。</p><div class='rule'></div>";
  html+="<p class='small' style='letter-spacing:1px;color:var(--gold)'>学年节庆表</p>";
  Object.keys(FEST).sort((a,b)=>a-b).forEach(k=>{
    const e=FEST[k],done=Number(k)<d,now=Number(k)===d;
    html+="<div style='display:flex;gap:8px;padding:6px 2px;border-bottom:1px dashed var(--line);font-size:11px;opacity:"+(done?.62:1)+"'><span style='width:54px;color:"+(now?"#c9a227":"#9a7850")+"'>第"+k+"天</span><span>"+e.i+" "+e.n+"</span>"+(now?"<span style='margin-left:auto;color:#c9a227'>今天</span>":done?"<span style='margin-left:auto'>已过</span>":"")+"</div>";
  });
  html+="<p class='small' style='margin-top:12px;letter-spacing:1px;color:var(--gold)'>伙伴生日</p><div style='display:flex;flex-wrap:wrap;gap:6px;margin-top:6px'>";
  Object.keys(BIRTH).sort((a,b)=>BIRTH[a]-BIRTH[b]).forEach(id=>{
    const day=BIRTH[id],now=day===d,done=day<d;
    html+="<span style='padding:5px 8px;border:1px solid "+(now?"#c9a227":"var(--line)")+";border-radius:12px;font-size:10px;opacity:"+(done?.6:1)+"'>"+cname(id)+" · 第"+day+"天"+(now?" 🎂":"")+"</span>";
  });
  html+="</div>";
  if(window.showModal)window.showModal("节庆 · 生日与节日",html);
}

let navBound=false;
function bindNav(){
  const anchor=document.getElementById("bondNavButton");
  if(!anchor||document.getElementById("festivalNavButton"))return;
  const b=document.createElement("button");
  b.className="btn ghost sm";b.id="festivalNavButton";b.textContent="节庆";
  b.setAttribute("onclick","openFestivalBook()");
  anchor.insertAdjacentElement("afterend",b);
  navBound=true;
}

function install(){
  installEchoChoice();installChatterEcho();installProfileEcho();installDayNotice();
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();
}
install();

window.HWEcho={
  data:ECHO,kind:KIND,birth:BIRTH,fest:FEST,
  choiceOf:function(id){const s=st();return s&&s.flags&&s.flags.echoChoices?s.flags.echoChoices[id]:null},
  echoFor:function(id){const p=this.choiceOf(id);return p&&ECHO[id]&&ECHO[id][p.index]?ECHO[id][p.index].text:""},
  secretCount:function(){const s=st();if(!s||!s.flags||!s.flags.echoChoices)return 0;
    return Object.keys(s.flags.echoChoices).filter(id=>KIND[id+":"+s.flags.echoChoices[id].index]).length},
  todayFestival:todayFestival,birthdayToday:birthdayToday,open:openFestivalBook,
  test:function(){
    return Object.keys(ECHO).length===12&&Object.keys(BIRTH).length===12&&Object.keys(FEST).length===5&&
      !!window.HWCharacterLore&&!!(window.HWCharacterLore.chooseHighlight&&window.HWCharacterLore.chooseHighlight.__echoWrapped)&&
      typeof openFestivalBook==="function";
  }
};
window.openFestivalBook=openFestivalBook;
})();
