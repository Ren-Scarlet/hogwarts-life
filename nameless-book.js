/* Hogwarts Life · 无名之书
 * 一本会翻页的书：左页目录（按学年解锁），右页插画 + 阅读。
 * 必须先拥有这本书（走进图书馆 discovery.book）才能打开；没书时任何入口都进不去。
 * 内容是哈利波特原作经典片段的概述与阅读理解，玩家是读者而非哈利本人——
 * 不改写原作事实，只问「你从这段里读到什么」。不照搬原文。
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
   lead:"《魔法石》的开篇：一个在楼梯间长大的男孩，第一次知道自己属于另一个世界。以下只是阅读这本书时留下的札记，不会改写哈利经历的任何一件事。",
   scenes:[
     {t:"原作里，哈利在国王十字车站怎么也找不到九又四分之三站台。一位红发母亲看出他的窘迫，告诉他：<b>对着那道砖墙跑过去，别停，就到了。</b>哈利照做，砖面荡开，霍格沃茨特快就在身后。",
      q:"这一幕真正要告诉读者的是什么？",opts:[
        {label:"魔法世界的入口往往就藏在最普通的地方，只肯向敢迈步的人打开",stat:"insight",dc:10,ok:"读对了。站台就在砖墙后面，但只有相信并跑过去的人才能看见——这是全书反复出现的门槛意象。",bad:"再想想：母亲没有给哈利魔杖也没有念咒，只说了一句「跑过去别停」。"},
        {label:"哈利是因为有赫敏帮忙才找到站台的",stat:"intellect",dc:10,ok:"不对。此时哈利还没认识赫敏；指路的是韦斯莱夫人，这是他第一次遇到后来的好朋友一家。",bad:"不对。翻回这一页看看，在站台上给他指路的人穿着红袍子，还带着好几个孩子。"}
      ]},
     {t:"列车穿过英格兰的田野。哈利第一次见到罗恩——一个红发男孩，正愁行李架太高；又在过道上遇见赫敏，她已经读完了整本课本。三个人的友谊从一包巧克力蛙开始。",
      q:"作者把这三个孩子安排在同一节车厢，是为了什么？",opts:[
        {label:"让三种不同的出身与性格在旅程里相遇，为后面的并肩埋线",stat:"insight",dc:10,ok:"读对了。被抚养的孤儿、纯血家庭的孩子、麻瓜出身的优等生，从此成了彼此最可靠的人。",bad:"再读一遍：他们不是因为成绩或学院才坐到一起，而是因为一趟看似平常的车程。"},
        {label:"只是为了让哈利一路上有人分零食吃",stat:"charm",dc:10,ok:"太浅了。巧克力蛙和行李架是细节，真正留下的是三个人此后七年的关系。",bad:"再想想：如果只是分零食，作者不必特意写赫敏已经把课本读完。"}
      ]},
     {t:"夜色里的城堡在大门外亮起成千上万扇窗。分院帽在礼堂穹顶下低语。轮到哈利时，他在心里请求帽子「别把我分去格兰芬多」，但帽子说：如果你真的那么在意，我就把你送去斯莱特林——哈利回答「随便，我不要斯莱特林」，于是帽子喊出了格兰芬多。",
      q:"为什么帽子最后选了格兰芬多？",opts:[
        {label:"因为哈利犹豫的是「去哪里」而不是「要不要勇气」，帽子看穿了他真正的向往",stat:"courage",dc:11,ok:"读对了。分院帽看的是你想要成为谁；哈利嘴上推辞，心里早已向往那张勇敢者的长桌。",bad:"再看看对话：帽子提出斯莱特林时，哈利的反应是明确拒绝，而不是心动。"}
      ]}
   ],
   reward:{gold:12,gem:1,clue:"nb_stone",fx:[["魔力","+3"],["胆识","+2"]]}
  },
  {id:"chamber",no:"Ⅱ",year:2,book:"密室",title:"日记里的记忆",art:A("place_bathroom.png"),
   lead:"《密室》：一本会回话的日记，一段被封存的往事，和城堡深处一扇只认蛇语的门。这里的每句话都是读书笔记，哈利做过的事不会被你重做一遍。",
   scenes:[
     {t:"原作里，哈利在盥洗室捡到一本旧日记。他写下名字，字迹竟自己浮上来回话，自称汤姆·里德尔，还说自己能带他看看过去。哈利起初把它当成有趣的旧物，后来才发现那里面封着一段记忆。",
      q:"日记为什么要先表现得那么体贴？",opts:[
        {label:"它要先取得信任，才能一点点把人拖进它的目的",stat:"insight",dc:11,ok:"读对了。日记里的「他」始终温和周到，因为那正是它引诱哈利的手段——原作里它一步步诱导哈利相信它。",bad:"再想想：一个能自己写字的东西，为什么第一句话不是命令而是关心？"},
        {label:"因为写日记的人本来就是哈利的好朋友",stat:"charm",dc:11,ok:"不对。哈利从未见过汤姆·里德尔；那本日记属于一个几十年前的学生，里面的「他」是被留住的记忆。",bad:"翻回这一页：哈利是在盥洗室地上捡到它的，不是朋友送的。"}
      ]},
     {t:"随着怪事接连发生，哈利听说城堡深处有一间密室，只有斯莱特林的继承人才打得开。日记里的里德尔表示，他知道那间屋子。哈利最终跟着那本日记走进去，看见了蛇怪与那扇刻着蛇纹的门。",
      q:"密室这一章，真正在讲什么？",opts:[
        {label:"身份不是血统决定的：汤姆用蛇语开门，哈利也用蛇语开门，但两人选择了完全不同的路",stat:"courage",dc:12,ok:"读对了。这是全书最锋利的一处对照——同样的能力，被用来伤害与被用来救人，区别只在你选哪一边。",bad:"再想想：作者为什么特意让两个能说蛇语的人走进同一间屋子？"},
        {label:"只是说明斯莱特林的密室比别的学院秘密更多",stat:"intellect",dc:12,ok:"太表面了。密室里那场战斗，真正改变的是哈利对自己出身的看法。",bad:"再读一遍：哈利是被日记骗进去的，而进去之后他救了人。"}
      ]}
   ],
   reward:{gold:14,gem:1,clue:"nb_chamber",fx:[["洞察","+3"],["魔力","+2"]]}
  },
  {id:"azkaban",no:"Ⅲ",year:3,book:"阿兹卡班的囚徒",title:"摄魂怪与守护神",art:A("place_forest.png"),
   lead:"《阿兹卡班的囚徒》：有些恐惧没有脸，却能让整节车厢的人同时发抖。这是阅读札记，不是让你替哈利上场。",
   scenes:[
     {t:"原作里，摄魂怪滑过霍格沃茨特快的过道，所到之处温度骤降，哈利比别人反应更强烈。后来卢平教授教他守护神咒：要想着一件真正快乐的事，把那股力量从杖尖推出去。哈利最终造出了一只银色的牡鹿。",
      q:"为什么守护神要用「快乐的事」来召唤，而不是愤怒或勇气？",opts:[
        {label:"因为摄魂怪吸走的是希望，能挡住它的只能是更坚定的希望",stat:"magic",dc:11,ok:"读对了。这是原作里卢平解释的关键：守护神是一种已知的、关于自己的正面力量，恐惧无法伪装成它。",bad:"再想想：哈利念咒时想到的不是敌人，而是自己最好的那一天。"},
        {label:"因为哈利天生比同学魔力强，所以只有他能学会",stat:"intellect",dc:11,ok:"不对。卢平任教后全班都试着学，哈利练得最久也最痛苦；他赢在坚持，不是天赋。",bad:"翻回这一页：课堂上有人一学就会，也有人始终造不出完整的守护神。"}
      ]},
     {t:"书的后半，传闻越狱的小天狼星布莱克藏在尖叫棚屋。哈利和赫敏拿着活点地图走进去，最后发现真相：真正背叛哈利父母的是彼得·佩蒂格鲁，被关了十二年的小天狼星是清白的教父。",
      q:"这一章为什么把「逃犯」的标签反复颠倒？",opts:[
        {label:"因为所有人都相信了传闻，只有朋友肯走进去听完当事人的话",stat:"courage",dc:12,ok:"读对了。哈利与赫敏没有停在「他是杀人犯」这句话上，而是亲自查证——这本书里最重要的品质就是不肯轻信。",bad:"再想想：活点地图上的那个名字，和报纸上写的名字，指向的是同一个人吗？"},
        {label:"因为尖叫棚屋闹鬼，所以里面的话不能全信",stat:"insight",dc:12,ok:"太简单了。棚屋只是地点；真正被颠倒的是人们对「谁该被关起来」的判断。",bad:"再读一遍：最后揭开真相的不是鬼，而是一个活着的证人。"}
      ]}
   ],
   reward:{gold:16,gem:1,clue:"nb_azkaban",fx:[["胆识","+3"],["魔力","+2"]]}
  },
  {id:"goblet",no:"Ⅳ",year:4,book:"火焰杯",title:"三强争霸赛",art:A("place_duelroom.png"),
   lead:"《火焰杯》：一只古老的杯子吐出火焰，选出了三个名字。第四个名字，本不该在那里。这只是读书札记，哈利经历的三场考验不会被改写。",
   scenes:[
     {t:"原作里，火焰杯依次吐出塞德里克、芙蓉和克鲁姆的名字，最后又吐出哈利——他未满法定年龄，也没报名。全场哗然，连邓布利多都严厉地看了他一眼；哈利只能声明自己没有把名字投进去。",
      q:"为什么作者要让第四个名字「多出来」？",opts:[
        {label:"把一个少年放进他本不该面对的考验里，逼他在无人替他兜底的情况下成长",stat:"courage",dc:12,ok:"读对了。整本书的核心就是：哈利没有选择这场比赛，却要为自己的每一步负责，最后靠自己和同伴撑到最后。",bad:"再想想：如果那只是运气，作者何必写全校的质疑与邓布利多的冷淡？"},
        {label:"因为火焰杯坏了，投错了名字",stat:"intellect",dc:12,ok:"不对。杯子没坏——有人动了手脚，把哈利的名字偷偷投了进去，这是后面揭露的关键。",bad:"翻回这一页：邓布利多事后查过那张羊皮纸，发现名字是被人加进去的。"}
      ]},
     {t:"第一项任务是取回湖底的金蛋。哈利请教了几个同学，最后靠「泡泡头咒」在水下呼吸，摸到金蛋后上岸；第二项是绕过 dragon 取蛋；第三项是迷宫。每一项他都不是最强的一个，却都活着走出来了。",
      q:"哈利凭什么在这些任务里活下来？",opts:[
        {label:"他肯请教别人，也肯在没人看见时把办法练熟",stat:"insight",dc:12,ok:"读对了。泡泡头咒是穆迪教的，金蛋的线索是小天狼星提点的；哈利做对的是「问」和「练」。",bad:"再想想：他不是靠比别人更强，而是靠比别人更肯准备。"},
        {label:"因为对手都在暗中放水，想让他夺冠",stat:"charm",dc:12,ok:"不对。多数对手巴不得他出局；真正帮他的是愿意提醒他的朋友和师长。",bad:"再读一遍：迷宫里克鲁姆被击倒，塞德里克遇险，没有人对他放水。"}
      ]}
   ],
   reward:{gold:20,gem:2,clue:"nb_goblet",fx:[["胆识","+3"],["学识","+2"]]}
  },
  {id:"order",no:"Ⅴ",year:5,book:"凤凰社",title:"邓布利多军",art:A("map_castle_awakened.png"),
   lead:"《凤凰社》：当官方课堂不再教你怎么保护自己，一群学生在一个不需要地图的房间里自己教起了自己。这是阅读札记，不是把你写成那支队伍的领头人。",
   scenes:[
     {t:"原作里，乌姆里奇接管黑魔法防御术课，只让学生抄书，不许实战。赫敏提议成立一个秘密学习小组，哈利来教；几十个学生通过一枚假的金币联络，在有求必应屋里练习缴械、昏迷和防御咒。",
      q:"为什么这群学生非要自己偷偷练？",opts:[
        {label:"因为课本上的咒语在真正的危险面前不够用，而官方课堂不教实战",stat:"magic",dc:11,ok:"读对了。这是原作里哈利对大家说的话：光有理论不够，得会真的把咒语打出来——后来他们在魔法部用上了。",bad:"再想想：乌姆里奇的课上，学生连魔杖都不许拿出来。"},
        {label:"因为他们想胜过别的学生，赢得奖杯",stat:"charm",dc:11,ok:"不对。这个小组没有比赛也没有名次；他们是为了在战争逼近时不被吓倒。",bad:"翻回这一页：第一次聚会讨论的是「我们得学会真的魔法」，不是排名。"}
      ]},
     {t:"书的后半，哈利看到一则关于纳威的祖母被袭击的新闻，误以为伏地魔抓住了纳威，冲动地带着几个同学赶去魔法部营救——那其实是诱饵。D.A. 的成员在神秘事务司真正上场，亲眼看见预言球被夺走。",
      q:"这一场失败要说明什么？",opts:[
        {label:"勇气若没有核实与计划，就会变成让别人受伤的鲁莽",stat:"insight",dc:12,ok:"读对了。哈利的动机是善意，但没核实消息就带人深入，同伴为此付出了代价——这是他成长里最疼的一课。",bad:"再想想：那则消息是谁故意让他看见的？"},
        {label:"因为学生终究打不过成年巫师，所以不该反抗",stat:"courage",dc:12,ok:"不对。D.A. 在魔法部确实挡住了食死徒，救下了同伴；作者要说的是「有准备的反抗」而不是「不要反抗」。",bad:"再读一遍：他们撑到了凤凰社赶来，并不是一败涂地。"}
      ]}
   ],
   reward:{gold:18,gem:2,clue:"nb_order",fx:[["魔力","+3"],["交际","+2"]]}
  },
  {id:"hallows",no:"Ⅵ",year:7,book:"死亡圣器",title:"三件圣器",art:A("place_forest.png"),
   lead:"《死亡圣器》：一个古老的故事在篝火边流传——三件圣器，能让人成为死亡的主宰。但书里每个人真正想要的，从来不是那个。这是读书札记，哈利最后的选择不会被改写。",
   scenes:[
     {t:"原作里，哈利在《唱唱反调》上读到那个符号：一根直杖、一块圆石、一件隐形衣。传说凑齐三者的人能成为死亡的主宰。邓布利多年轻时曾痴迷于此，后来却说：圣器真正的意义不是躲开死亡，而是接受它。",
      q:"为什么邓布利多后来否定了自己年轻时的追求？",opts:[
        {label:"因为他明白了：甘愿为别人去死，比想尽办法不死更强大",stat:"insight",dc:12,ok:"读对了。这是全书最后一块拼图——哈利披上隐形衣走进禁林，主动走向死亡，才让那件复活石与老魔杖失去诱惑力。",bad:"再想想：书里说「死亡是下一场伟大的冒险」，这句话是谁留下的？"},
        {label:"因为那三件东西其实是假的，根本不存在",stat:"intellect",dc:12,ok:"不对。隐形衣是真的，复活石是真的，老魔杖也是真的——假的是「能战胜死亡」这个说法。",bad:"翻回这一页：哈利手里真的握过那三件东西。"}
      ]},
     {t:"书的结尾，哈利用复活石召回了父母的影像，然后独自走进禁林面对伏地魔。他以为自己会死；实际上，因为他身上有母亲留下的保护，而伏地魔取走了他的血，他没有死。最后由他决定留住老魔杖，并把它送回邓布利多的墓。",
      q:"哈利为什么要把老魔杖送回去？",opts:[
        {label:"因为他不想再用一件会让人争夺、伤人的东西，哪怕它最强",stat:"courage",dc:13,ok:"读对了。他本可以留下它，但选择把它归位——这正是他对圣器最后的回答：不追求掌控，只选择归还。",bad:"再想想：如果留下它，他会成为什么样的人？"},
        {label:"因为那根魔杖断了，已经没有用了",stat:"magic",dc:13,ok:"不对。老魔杖完好无损，正是所有人梦寐以求的那根；哈利归还它是主动的放弃。",bad:"再读一遍：他是在战胜之后亲手把它送回墓地的。"}
      ]}
   ],
   reward:{gold:24,gem:3,clue:"nb_hallows",fx:[["洞察","+3"],["胆识","+2"]]}
  }
];

/* ---------- 状态 ---------- */
function NB_ensure(){
  if(!S)return null;
  if(!S.nb||typeof S.nb!=="object")S.nb={done:{},scene:{}};
  if(!S.nb.done||typeof S.nb.done!=="object")S.nb.done={};
  if(!S.nb.scene||typeof S.nb.scene!=="object")S.nb.scene={};
  return S;
}
/* 拥有门禁：必须在图书馆按 E 亲手翻过那本书（S.discoveries.book），不能只靠走进图书馆 */
function NB_has(){return !!(S&&S.discoveries&&S.discoveries.book)}
function NB_unlocked(c){return NB_has()&&((S.year||1)>=c.year)}
function NB_done(id){return !!(S&&S.nb&&S.nb.done&&S.nb.done[id])}
function NB_needBook(){if(typeof showModal==="function")showModal("无名之书","<p class='lead'>你还没有这本书。去图书馆最里排的旧书架上，亲手翻一翻那本没有书名的书。</p>")}

/* ---------- 检定：d20 + 属性调整 vs DC ---------- */
function NB_roll(ch,opt){
  if(typeof syncTraits==="function")syncTraits();
  const key=opt.stat==="insight"?"intellect":opt.stat;
  const trait=Math.floor((S.traits&&Number(S.traits[key]))||0);
  const roll=Math.floor(Math.random()*20)+1;
  const luck=(window.HWLuck&&window.HWLuck.take()?window.HWLuck.CHECK_BONUS:0);
  const bonus=Math.floor(trait/3)+luck;
  const total=roll+bonus;
  const ok=total>=opt.dc;
  return {ok:ok,roll:roll,bonus:bonus,total:total,dc:opt.dc,stat:opt.stat,luck:luck};
}
function NB_statName(s){return {physique:"体魄",magic:"魔力亲和",intellect:"智识",charm:"魅力",courage:"勇气"}[s]||s}

/* ---------- 界面 ---------- */
function NB_book(){
  NB_ensure();
  if(!S){if(typeof showModal==="function")showModal("无名之书","先开始学年，这本书才会向你翻开。");return}
  if(!NB_has()){NB_needBook();return}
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
  if(NB_unlocked(cur))right+="<button class='btn nb-read' onclick='HWBook.book()'>目录里选一章开始阅读 →</button>";
  else right+="<p class='nb-locknote'>这一章要等到第 "+cur.year+" 学年才会解锁。</p>";
  right+="<p class='nb-foot'>已完成 "+CHAPTERS.filter(c=>NB_done(c.id)).length+" / "+CHAPTERS.length+" 章 · 每个故事完成可获得加隆与宝石</p></div>";
  const h="<div class='nb-book'>"+left+right+"</div>";
  if(typeof showModal==="function")showModal("无名之书 · 目录",h);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("nb-modal");box.scrollTop=0}
  return h;
}
function NB_chapter(id){
  NB_ensure();
  if(!NB_has()){NB_needBook();return}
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
  if(!NB_has()){NB_needBook();return}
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
    if(typeof window.applyFx==="function")window.applyFx(c.reward.fx||[]);(c.reward.fx||[]).forEach(f=>{lines+="<p>"+f[0]+" "+f[1]+"</p>"});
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
