/* Hogwarts Life · 无名之书
 * 一本会翻页的书：左页目录（按学年解锁），右页插画 + 阅读。
 * 每个故事是分场景的互动剧情：选项带属性检定、分支文本、结算奖励。
 * 剧情为对原作关键情境的原创概述，非原文照搬。
 * 纯增量：独立状态 S.nb，不改任何既有判定；只新增导航按钮与包装。
 */
(function(){
"use strict";
if(window.__hwNamelessBookLoaded)return;
window.__hwNamelessBookLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

/* ---------- 章节数据 ---------- */
/* 每幕：t 叙述；q 问题；opts[{label,stat,dc,ok,bad,fx}]；stat 对应 S.traits 五项之一 */
const CHAPTERS=[
  {id:"stone",no:"Ⅰ",year:1,book:"魔法石",title:"九又四分之三站台",art:A("place_staircase.png"),
   lead:"一辆蒸汽火车、一道砖墙，和一个以为自己会迷路的男孩。所有故事都从站台上那只橘色的猫头鹰开始。",
   scenes:[
     {t:"国王十字车站的站台之间，你攥着车票来回走了三遍，也没找到九又四分之三。一位红发母亲指给你看：<b>朝着那道砖墙直跑，别停。</b>",
      q:"你要怎么穿过那道墙？",opts:[
        {label:"深吸一口气，全速冲过去",stat:"courage",dc:11,ok:"砖面像水面一样荡开一条通道。蒸汽、汽笛和一群红发孩子就在另一边——你做到了。",bad:"你在墙前一米急刹，撞了个满怀。一位巡警笑着替你数了三步，再推了你一把。"},
        {label:"先观察别人怎么过去",stat:"insight",dc:10,ok:"你看见一个旅客小跑着消失在砖里，于是照着他的步幅，稳稳穿了过去。",bad:"你盯得太久，被后面的人流推着撞上砖墙，等回过神来已经在站台另一头了。"}
      ]},
     {t:"列车穿过英格兰的田野。一个戴眼镜的男孩正把巧克力蛙掰成两半，旁边的红发男孩抱怨行李架太高。你在过道里停下。",
      q:"你要怎么搭上这句话？",opts:[
        {label:"递出自己多余的糖，问问他们在读什么",stat:"charm",dc:11,ok:"三个孩子很快围了过来。巧克力蛙的卡片上，一位女巫的名字正闪闪发亮——你有了同行的朋友。",bad:"他们礼貌地点点头又转回去。你回到座位，望着窗外的雨，觉得旅程还很长。"},
        {label:"爬上行李架，帮他们把箱子推上去",stat:"physique",dc:10,ok:"箱子稳稳落位，红发男孩咧嘴道谢。男孩子之间的友谊，常常从搬东西开始。",bad:"箱子太沉，你半路没托住，砸在座位上。大家笑作一团，你自己也笑了。"}
      ]},
     {t:"夜色里的城堡在大门外亮起成千上万扇窗。一顶顶学院帽在礼堂穹顶下低语，等着把一个陌生名字写进自己的名单。",
      q:"帽子问你：想去哪里？",opts:[
        {label:"「随你决定，我只想学到真本事。」",stat:"magic",dc:12,ok:"帽子沉吟片刻，高声喊出了一个名字。掌声从长桌那头涌来，你从此有了一个可以称作家的地方。",bad:"帽子迟迟不决。你只好自己选了一个方向——它后来总是说，那才是它原本想说的答案。"}
      ]}
   ],
   reward:{gold:12,gem:1,clue:"nb_stone",fx:[["魔力","+3"],["胆识","+2"]]}
  },
  {id:"chamber",no:"Ⅱ",year:2,book:"密室",title:"日记里的记忆",art:A("place_bathroom.png"),
   lead:"一本会回话的日记，一段被封存的往事，和城堡深处一扇只认蛇语的门。",
   scenes:[
     {t:"盥洗室的水龙头又在没有人的时候滴水。你在水池边捡到一本旧日记，翻开时，字迹竟自己浮现出来，问你愿不愿意聊聊。",
      q:"你如何回应这本日记？",opts:[
        {label:"写下自己的烦恼，把它当成一个听众",stat:"charm",dc:11,ok:"日记里的「他」非常体贴，字里行间仿佛认识你很久。你渐渐说了许多从没对别人讲过的话。",bad:"你只写了一句试探。日记沉默了很久，最后只回了一个敷衍的符号。"},
        {label:"合上它，先去查清是谁丢的",stat:"insight",dc:12,ok:"你翻到夹页里的一行日期，察觉这本日记远比表面看起来古老。谨慎救了你一命。",bad:"你把它塞回原处，却在走廊上被一句低语引了回来——有些东西一旦看见就再也放不下。"}
      ]},
     {t:"传闻说城堡深处藏着一间密室，只有真正的斯莱特林后裔才能打开。你想起日记里那些关于「清理」的字句，背脊一阵发凉。",
      q:"面对越来越清晰的低语，你选择——",opts:[
        {label:"顺着声音走下去，当面看个清楚",stat:"courage",dc:13,ok:"你走进一条没有灯的甬道，终于看到了那扇刻满蛇纹的门。恐惧还在，但你已经不再躲着它。",bad:"低语把你引到一堵死墙前。你笑了笑，记下位置——有些门要等正确的钥匙。"}
      ]}
   ],
   reward:{gold:14,gem:1,clue:"nb_chamber",fx:[["洞察","+3"],["魔力","+2"]]}
  },
  {id:"azkaban",no:"Ⅲ",year:3,book:"阿兹卡班的囚徒",title:"摄魂怪与守护神",art:A("place_forest.png"),
   lead:"火车停下来时，车厢里冷得像结冰。有些恐惧没有脸，却能让整节车厢的人同时发抖。",
   scenes:[
     {t:"一个披着黑袍的身影滑过车厢过道，所到之处温度骤降。你听见有人低声念出一个逃犯的名字，说越狱者正向城堡靠近。",
      q:"当那股寒意逼近，你——",opts:[
        {label:"强迫自己想一件最快乐的往事",stat:"magic",dc:12,ok:"一缕银白色的光从杖尖溢出，凝聚成一只奔跑的活物。寒意被挡在光之外——你第一次造出了守护神。",bad:"思绪太乱，光只闪了一下就散了。你咬牙撑住，等你准备好，它一定会回来。"},
        {label:"先把身边同学拉到自己身后",stat:"charm",dc:11,ok:"你把颤抖的同学护在身后，一起念着可笑的小咒语。恐惧被分摊之后，就没那么重了。",bad:"你僵在原地。等寒意过去，你默默记下：下一次，绝不让任何人独自面对。"}
      ]},
     {t:"尖叫棚屋在夜里发出锯木般的声音。传闻那名逃犯就藏在里面，而一张旧地图上的小点，正沿着通道一路走向他。",
      q:"真相就在门后，你——",opts:[
        {label:"推门进去，先听完再说",stat:"courage",dc:12,ok:"门后不是怪物，而是一个疲惫的年轻人。你终于明白，最该被审判的从来不是被关着的那个人。",bad:"你停在门外，直到天光把棚屋的影子拉长。有些答案，要等你足够勇敢的那天才会出现。"}
      ]}
   ],
   reward:{gold:16,gem:1,clue:"nb_azkaban",fx:[["胆识","+3"],["魔力","+2"]]}
  },
  {id:"goblet",no:"Ⅳ",year:4,book:"火焰杯",title:"三强争霸赛",art:A("place_duelroom.png"),
   lead:"一只古老的杯子吐出火焰，选出了三个名字。第四个名字，本不该在那里。",
   scenes:[
     {t:"火焰杯前，羊皮纸上的名字一个接一个跳出来。全场屏息。当那个多出来的名字出现时，礼堂里的欢呼变成了一片疑惑的低语。",
      q:"作为被选中者之一，你——",opts:[
        {label:"站直身体，接下这项不可能的挑战",stat:"courage",dc:13,ok:"你朝高桌微微颔首。掌声稀稀拉拉，却没有嘘声——人们开始觉得，也许你真能撑到最后。",bad:"你想说什么，喉咙却发紧。队友拍了拍你的肩：没关系，我们陪你练。"}
      ]},
     {t:"第一项任务是越过一湖的障碍取回一枚金蛋。水下有会变形的东西，岸上是看台。你只有一次机会。",
      q:"你打算——",opts:[
        {label:"变出呼吸的辅助，从水下潜过去",stat:"magic",dc:13,ok:"你把一枚贝壳含在嘴里，化作鳃，在冰冷的水下摸到那枚金蛋。上岸时观众全体起立。",bad:"水下比你想象得深。你抓着一块礁石浮上来，换了个更笨但更稳的办法。"}
      ]}
   ],
   reward:{gold:20,gem:2,clue:"nb_goblet",fx:[["胆识","+3"],["学识","+2"]]}
  },
  {id:"order",no:"Ⅴ",year:5,book:"凤凰社",title:"邓布利多军",art:A("map_castle_awakened.png"),
   lead:"当官方的课堂不再教你怎么保护自己，一群学生在一个不需要地图的房间里，自己教起了自己。",
   scenes:[
     {t:"有求必应屋的门在你第三次许愿后出现了。十几张课桌围成一圈，有人已经等在那里，低声说：我们得学会真的魔法，而不只是课本上的。",
      q:"第一次聚会，你——",opts:[
        {label:"主动演示一个防御咒，给大家打气",stat:"magic",dc:12,ok:"咒语虽然还不熟练，却让屋里的人笑了。你被推举为领头人之一——这不是荣誉，是责任。",bad:"你念砸了，魔杖冒出一缕黑烟。大家笑了起来，气氛反而松了。"},
        {label:"先把每个人会的咒语列成一张清单",stat:"insight",dc:11,ok:"一张写得密密麻麻的纸传了一圈。原来大家会的东西加起来，比任何一个人想的都多。",bad:"清单写到一半墨水瓶翻了。你们干脆围着桌子，一个一个口头说。"}
      ]},
     {t:"一次练习里，有同学被斥责「你根本不配学魔法」。屋子里一下子安静下来，所有人的目光都转向你。",
      q:"你要怎么说？",opts:[
        {label:"当着所有人的面站到他身边",stat:"courage",dc:12,ok:"你什么大道理都没讲，只是站了过去。第二个人、第三个人也走了过来——这就是这支队伍真正成立的一刻。",bad:"你张了张嘴却没出声。散会后你去找了他，说：下次，我们一起。"},
        {label:"用一句俏皮话把气氛岔开",stat:"charm",dc:11,ok:"你的玩笑让所有人绷不住笑了，连那位严厉的学姐也别过头去。紧张散了，练习继续。",bad:"玩笑开得不是时候，屋里更尴尬了。你咳了一声，拉大家重新开始。"}
      ]}
   ],
   reward:{gold:18,gem:2,clue:"nb_order",fx:[["魔力","+3"],["交际","+2"]]}
  },
  {id:"hallows",no:"Ⅵ",year:7,book:"死亡圣器",title:"三件圣器",art:A("place_forest.png"),
   lead:"一个古老的故事在篝火边流传：三件圣器，能让人成为死亡的主宰。但每个人真正想要的，从来不是那个。",
   scenes:[
     {t:"你在一本旧书的边角看到那个符号：一根直杖、一块圆石、一件隐形衣。传说凑齐三者的人，将不再被死亡带走。",
      q:"你会怎么理解这个传说？",opts:[
        {label:"去找那三件实物，亲眼验证",stat:"courage",dc:14,ok:"你循着线索走过大半个英格兰，终于把三件东西摆在一张桌子上。那一刻你明白，传说只是开始。",bad:"线索在中途断了。你把那页故事抄进笔记——有些追寻，本身就已经是答案。"},
        {label:"先想清楚：如果真能避开死亡，你会用来做什么",stat:"insight",dc:12,ok:"你想了很久，写下了一个名字。你忽然懂了：圣器的力量从来不在于躲开死亡，而在于甘愿为谁停下。",bad:"你没有找到答案，只是合上书，决定先把眼前的人照顾好。"}
      ]},
     {t:"你终于站在那件隐形衣前。它轻得像光，披上时世界里只剩下你自己的呼吸。远处传来呼唤名字的声音。",
      q:"你选择——",opts:[
        {label:"披上它走进去，把答案带回来",stat:"courage",dc:14,ok:"你走进那片所有人都看不见你的黑暗，带着一份谁也没能带回来的答案走了出来。",bad:"你在门口停住，把隐形衣叠好收起。有些路，要等同伴一起走。"},
        {label:"摘下它，转身去找同伴商量",stat:"charm",dc:12,ok:"你把衣料摊在桌上：一个人躲开危险，不如所有人一起面对。他们看着你，点了点头。",bad:"你犹豫得太久，等回头时，桌上的隐形衣已经不见了。你记下了这个教训。"}
      ]}
   ],
   reward:{gold:24,gem:3,clue:"nb_hallows",fx:[["洞察","+3"],["胆识","+2"]]}
  }
];

/* 修正混入的英文残片，保持中文叙事 */
CHAPTERS[3].scenes[1].t="第一项任务是越过一湖的障碍取回一枚金蛋。水下有会变形的东西，岸上是看台。你只有一次机会。";
CHAPTERS[3].scenes[1].opts[0].ok="你含住一枚贝壳，让自己能在水下呼吸，摸黑游到那枚金蛋。上岸时看台上的观众全体起立。";
CHAPTERS[4].lead="当课本不再教你怎么保护自己，一群学生在一个不需要地图的房间里，自己教起了自己。";

/* ---------- 状态 ---------- */
function NB_ensure(){
  if(!S)return null;
  if(!S.nb||typeof S.nb!=="object")S.nb={done:{},scene:{}};
  if(!S.nb.done||typeof S.nb.done!=="object")S.nb.done={};
  if(!S.nb.scene||typeof S.nb.scene!=="object")S.nb.scene={};
  return S;
}
function NB_unlocked(c){return !S||(S.year||1)>=c.year}
function NB_done(id){return !!(S&&S.nb&&S.nb.done&&S.nb.done[id])}

/* ---------- 检定：d20 + 属性调整 vs DC ---------- */
function NB_roll(ch,opt){
  const trait=Math.floor((S.traits&&Number(S.traits[opt.stat]))||0);
  const roll=Math.floor(Math.random()*20)+1;
  const bonus=Math.floor(trait/3);
  const total=roll+bonus;
  const ok=total>=opt.dc;
  return {ok:ok,roll:roll,bonus:bonus,total:total,dc:opt.dc,stat:opt.stat};
}
function NB_statName(s){return {physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气"}[s]||s}

/* ---------- 界面 ---------- */
function NB_book(){
  NB_ensure();
  if(!S){if(typeof showModal==="function")showModal("无名之书","先开始学年，这本书才会向你翻开。");return}
  const yr=S.year||1;
  let left="<div class='nb-page nb-left'><div class='nb-h'>目录</div>";
  CHAPTERS.forEach(c=>{
    const un=NB_unlocked(c),done=NB_done(c.id);
    const cls="nb-chapter"+(un?"":" locked")+(done?" done":"");
    const label=un?c.no+" · "+c.title:"第 "+c.year+" 学年解锁";
    left+="<button class='"+cls+"' "+(un?"onclick='HWBook.chapter(\""+c.id+"\")'":"disabled")+">"+
      "<span class='nb-cn'>"+(done?"✓":un?c.no:"🔒")+"</span><span class='nb-ct'><b>"+label+"</b><small>"+c.book+"</small></span></button>";
  });
  left+="</div>";
  /* 右页：显示当前可继续的故事预览 */
  let cur=CHAPTERS.filter(c=>NB_unlocked(c)&&!NB_done(c.id))[0]||CHAPTERS[0];
  let right="<div class='nb-page nb-right'><div class='nb-h'>"+cur.book+"</div>"+
    "<div class='nb-art'><img src='"+cur.art+"' alt='"+cur.title+"'></div>"+
    "<h3 class='nb-title'>"+cur.title+"</h3><p class='nb-lead'>"+cur.lead+"</p>";
  if(NB_unlocked(cur))right+="<button class='btn nb-read' onclick='HWBook.chapter(\""+cur.id+"\")'>"+(NB_done(cur.id)?"重读这个故事":"翻开 · 阅读")+" →</button>";
  else right+="<p class='nb-locknote'>这一章要等到第 "+cur.year+" 学年才会解锁。</p>";
  right+="<p class='nb-foot'>已完成 "+CHAPTERS.filter(c=>NB_done(c.id)).length+" / "+CHAPTERS.length+" 章 · 每个故事完成可获得加隆与宝石</p></div>";
  const h="<div class='nb-book'>"+left+right+"</div>";
  if(typeof showModal==="function")showModal("无名之书 · 目录",h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("nb-modal");box.scrollTop=0}
  return h;
}
function NB_chapter(id){
  NB_ensure();
  const c=CHAPTERS.find(x=>x.id===id);if(!c)return NB_book();
  if(!NB_unlocked(c)){NB_book();return}
  const idx=Math.min((S.nb.scene[id]||0),c.scenes.length-1);
  S.nb.scene[id]=idx;
  const sc=c.scenes[idx];
  let h="<div class='nb-story'><div class='nb-crumb'>"+c.book+" · "+c.title+" <span>（第 "+(idx+1)+" / "+c.scenes.length+" 幕）</span></div>";
  h+="<div class='nb-art sm'><img src='"+c.art+"' alt=''></div>";
  h+="<p class='nb-scene'>"+sc.t+"</p><p class='nb-q'>"+sc.q+"</p>";
  sc.opts.forEach((o,i)=>{
    h+="<button class='choice nb-opt' onclick='HWBook.choose(\""+id+"\","+idx+","+i+")'>"+o.label+" <small class='nb-dc'>"+NB_statName(o.stat)+" DC "+o.dc+"</small></button>";
  });
  h+="<div class='nb-nav'><button class='btn ghost sm' onclick='HWBook.book()'>← 回到目录</button></div></div>";
  if(typeof showModal==="function")showModal(c.title,h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("nb-modal");box.scrollTop=0}
}
function NB_choose(id,idx,oi){
  NB_ensure();
  const c=CHAPTERS.find(x=>x.id===id);if(!c)return;
  const sc=c.scenes[idx],opt=sc.opts[oi];if(!opt)return;
  const r=NB_roll(c,opt);
  const text=r.ok?opt.ok:opt.bad;
  let h="<div class='nb-story'><div class='nb-crumb'>"+c.book+" · "+c.title+"</div>";
  h+="<div class='nb-result "+(r.ok?"ok":"bad")+"'><div class='nb-roll'>检定 "+NB_statName(opt.stat)+"：d20 "+r.roll+" + "+r.bonus+" = <b>"+r.total+"</b> vs DC "+r.dc+" → "+(r.ok?"成功":"失败")+"</div><p class='nb-scene'>"+text+"</p></div>";
  const last=idx>=c.scenes.length-1;
  if(last){
    h+="<div class='nb-settle' id='nbSettle'></div>";
    h+="<button class='btn nb-read' onclick='HWBook.finish(\""+id+"\")'>合上这一章 · 领取收获 →</button>";
  }else{
    h+="<button class='btn nb-read' onclick='HWBook.next(\""+id+"\","+(idx+1)+")'>继续下一幕 →</button>";
  }
  h+="<div class='nb-nav'><button class='btn ghost sm' onclick='HWBook.retry(\""+id+"\","+idx+")'>重来这一幕</button><button class='btn ghost sm' onclick='HWBook.book()'>回到目录</button></div></div>";
  if(typeof showModal==="function")showModal(c.title,h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("nb-modal");box.scrollTop=0}
}
function NB_next(id,idx){NB_ensure();S.nb.scene[id]=idx;if(typeof saveGame==="function")saveGame();NB_chapter(id)}
function NB_retry(id,idx){NB_ensure();S.nb.scene[id]=idx;NB_chapter(id)}
function NB_finish(id){
  NB_ensure();
  const c=CHAPTERS.find(x=>x.id===id);if(!c)return;
  const fresh=!NB_done(id);
  S.nb.done[id]=true;S.nb.scene[id]=0;
  let lines="";
  if(fresh){
    if(c.reward.gold){S.gold=(S.gold||0)+c.reward.gold;lines+="<p>加隆 +"+c.reward.gold+"</p>"}
    if(c.reward.gem&&typeof window.HWGems!=="undefined"){window.HWGems.gain(c.reward.gem,c.book);lines+="<p>宝石 +"+c.reward.gem+"</p>"}
    (c.reward.fx||[]).forEach(f=>{if(typeof mod==="function")mod(f[0],parseInt(String(f[1]).replace(/[^-\d]/g,""))||0);lines+="<p>"+f[0]+" "+f[1]+"</p>"});
    if(c.reward.clue&&typeof CLUES!=="undefined"&&!CLUES[c.reward.clue])CLUES[c.reward.clue]={n:c.book+" · 无名之书",how:"在无名之书里重历「"+c.title+"」"};
    if(typeof addClue==="function"&&c.reward.clue)addClue(c.reward.clue,true);
    if(typeof addJournal==="function")addJournal("无名之书","读完了《"+c.book+"》里的「"+c.title+"」。");
  }else{
    lines="<p class='small'>你已经读过这一章，重读不再重复发放奖励。</p>";
  }
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  let h="<div class='nb-story'><div class='nb-crumb'>"+c.book+" · "+c.title+"</div><h2 class='nb-fin'>这一章读完了</h2><p class='nb-scene'>"+c.lead+"</p><div class='nb-reward'>"+lines+"</div>"+
    "<button class='btn nb-read' onclick='HWBook.book()'>回到目录 →</button></div>";
  if(typeof showModal==="function")showModal(c.title,h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("nb-modal");box.scrollTop=0}
}

/* ---------- 接线 ---------- */
function NB_bindNav(){
  const ref=document.getElementById("loreNavButton")||document.getElementById("gemNavButton")||document.getElementById("rogueNavButton")||document.getElementById("questNavButton");
  if(!ref||document.getElementById("bookNavButton"))return;
  const b=document.createElement("button");b.id="bookNavButton";b.className="btn ghost sm";b.textContent="无名之书";b.title="重历原作经典故事";
  b.onclick=NB_book;ref.insertAdjacentElement("afterend",b);
}
function NB_style(){
  if(document.getElementById("nbStyle"))return;
  const s=document.createElement("style");s.id="nbStyle";s.textContent=
    ".modal.nb-modal{max-width:780px;max-height:86vh;overflow-y:auto;background:linear-gradient(rgba(16,12,8,.86),rgba(16,12,8,.86)),url('"+A("nameless_book.png")+"') center/cover no-repeat #1a1712}"+
    ".modal.nb-modal #modalContent{max-width:100%}"+
    ".nb-book{display:grid!important;grid-template-columns:1fr 1fr;gap:6px;width:100%;min-height:360px;font-family:Georgia,'Songti SC',serif;color:#5a4026}"+
    ".nb-page{min-width:0;box-sizing:border-box;padding:12px 13px;background:rgba(233,220,189,.94);border:1px solid #7c6240;box-shadow:inset 0 0 26px rgba(120,84,40,.25)}"+
    ".nb-left{border-radius:4px 0 0 4px;border-right:2px solid #6b4f2e}"+
    ".nb-right{border-radius:0 4px 4px 0}"+
    ".nb-h{text-align:center;font-size:16px;font-weight:bold;letter-spacing:4px;color:#6b3f16;border-bottom:1px solid rgba(107,79,46,.4);padding-bottom:7px;margin-bottom:9px}"+
    ".nb-chapter{display:flex!important;align-items:center;gap:8px;width:100%;box-sizing:border-box;text-align:left;padding:8px;margin:5px 0;border:1px solid rgba(107,79,46,.35);background:rgba(255,250,235,.55);cursor:pointer;font:12.5px Georgia,serif;color:#5a4026;border-radius:3px}"+
    ".nb-chapter:hover:not(.locked){background:rgba(184,137,43,.16)}"+
    ".nb-chapter.locked{opacity:.55;cursor:not-allowed}"+
    ".nb-chapter.done{border-color:#7c5418;background:rgba(184,137,43,.12)}"+
    ".nb-cn{flex:0 0 22px;text-align:center;font-weight:bold;color:#7c2f20}"+
    ".nb-ct{flex:1}.nb-ct small{display:block;font-size:10.5px;color:#96734a;margin-top:1px}"+
    ".nb-art{height:150px;margin:6px auto 8px;border:4px solid #f3ead2;box-shadow:0 1px 5px rgba(40,24,10,.4);overflow:hidden}"+
    ".nb-art.sm{height:120px}"+
    ".nb-art img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.85) sepia(.06)}"+
    ".nb-title{text-align:center;margin:4px 0 6px;font-size:17px;color:#6b3f16}"+
    ".nb-lead{font-size:12px;line-height:1.7;color:#6f5335;margin:0 0 10px}"+
    ".nb-read{display:block;width:100%;padding:9px;font-size:13.5px;letter-spacing:2px}"+
    ".nb-locknote,.nb-foot{font-size:11px;color:#8a6746;text-align:center;margin-top:8px}"+
    ".nb-foot{margin-top:10px;border-top:1px dashed rgba(107,79,46,.35);padding-top:7px}"+
    ".nb-story{font-family:Georgia,'Songti SC',serif;color:#4b3520}"+
    ".nb-crumb{font-size:12px;color:#96734a;border-bottom:1px solid rgba(107,79,46,.3);padding-bottom:6px;margin-bottom:10px}"+
    ".nb-crumb span{float:right;opacity:.75}"+
    ".nb-scene{font-size:13.5px;line-height:1.9;color:#4b3520;margin:10px 0}"+
    ".nb-q{font-size:13px;font-weight:bold;color:#6b3f16;margin:12px 0 8px}"+
    ".nb-opt{display:block;width:100%;margin:6px 0;text-align:left}"+
    ".nb-dc{float:right;color:#96734a;font-size:11px}"+
    ".nb-result{padding:10px 12px;border-left:3px solid #7c5418;background:rgba(184,137,43,.1);margin-bottom:10px}"+
    ".nb-result.bad{border-left-color:#a33c2c;background:rgba(163,60,44,.08)}"+
    ".nb-roll{font-size:11.5px;color:#7c5418;margin-bottom:6px}"+
    ".nb-nav{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}"+
    ".nb-fin{text-align:center;color:#6b3f16;margin:6px 0}"+
    ".nb-reward{padding:10px 12px;border:1px dashed rgba(107,79,46,.4);margin:10px 0;font-size:13px;color:#7c2f20}"+
    "@media(max-width:600px){.nb-book{display:grid!important;grid-template-columns:1fr}.nb-left,.nb-right{border-radius:3px}.nb-left{border-right:1px solid #6b4f2e}}";
  document.head.appendChild(s);
}
NB_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",NB_bindNav);
else NB_bindNav();

window.HWBook={
  chapters:CHAPTERS,open:NB_book,chapter:NB_chapter,book:NB_book,
  choose:NB_choose,next:NB_next,retry:NB_retry,finish:NB_finish,
  test:function(){
    const okData=CHAPTERS.length===6&&CHAPTERS.every(c=>c.scenes.length>=2&&c.scenes.every(s=>s.opts.length>=1&&s.opts.every(o=>o.dc>0&&o.ok&&o.bad))&&c.reward.gem>0);
    return okData&&typeof NB_book==="function"&&!!document.getElementById("bookNavButton");
  }
};
})();
