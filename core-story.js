/* Hogwarts Life · core-story.js */
"use strict";
const JOURNEY=[
 {step:"序章 · 墨迹未干",title:"你的名字落在纸上",btn:"等一封回信",
  art:`<svg width="112" height="92" viewBox="0 0 112 92" fill="none" stroke="#b8892b" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M10 10h60v66H10z" fill="rgba(255,255,255,.28)"/><path d="M18 26h32M18 38h40M18 50h24"/><path d="M62 74 L92 20 Q98 10 91 6 Q84 2 79 12 L56 62 Z" fill="rgba(184,137,43,.14)"/><path d="M56 62 L62 74 M79 12 Q74 34 64 54"/><path d="M10 76h60" stroke-dasharray="3 3"/></svg>`,
  text:n=>`你在信封上一笔一画写下「${n}」。墨迹在烛光下慢慢洇开，羊皮纸微微发烫——像是有什么东西，终于确认了你。`},
 {step:"第一章 · 猫头鹰的回信",title:"三天后，清晨",btn:"收拾行李",
  art:`<svg width="112" height="92" viewBox="0 0 112 92" fill="none" stroke="#b8892b" stroke-width="1.6" stroke-linejoin="round"><path d="M43 18 L33 6 L36 24 Q26 34 28 50 Q30 70 56 74 Q82 70 84 50 Q86 34 76 24 L79 6 L69 18 Q56 10 43 18Z" fill="rgba(184,137,43,.10)"/><circle cx="47" cy="42" r="8"/><circle cx="65" cy="42" r="8"/><circle cx="47" cy="42" r="3" fill="#b8892b" stroke="none"/><circle cx="65" cy="42" r="3" fill="#b8892b" stroke="none"/><path d="M56 51 L51 58 L61 58 Z" fill="#b8892b" stroke="none"/><path d="M28 68 L20 80 M84 68 L92 80"/><rect x="44" y="70" width="24" height="14" rx="2" fill="rgba(255,255,255,.3)"/><path d="M44 74 L56 80 L68 74"/></svg>`,
  text:n=>`那天清晨的空气还带着夏末的微凉，直到一声清脆的"咚"敲在窗玻璃上。一只胸口带斑点的灰林鸮严肃地蹲在窗台外，左腿绑着一卷比普通信纸厚重得多的淡黄色羊皮纸。封口是一枚深红蜡印——盾牌纹章中央环绕着狮、鹰、獾、蛇，正中是小小的"H"。信封上用翡翠绿墨水精准写着「${n}」的名字，连你睡在卧室哪一侧都写得清清楚楚。当你颤抖着掰开火漆，一个隐秘而古老的魔法世界，正式向你推开了门。信纸背面，是一张通往对角巷的手绘图。`},
 {step:"第二章 · 砖墙之后",title:"破釜酒吧的门前",btn:"推开砖墙",
  art:`<svg width="112" height="92" viewBox="0 0 112 92" fill="none" stroke="#b8892b" stroke-width="1.5" stroke-linejoin="round"><path d="M6 86 V40 Q56 -2 106 40 V86" fill="rgba(184,137,43,.08)"/><path d="M20 86 V46 Q56 14 92 46 V86"/><path d="M6 56h100M6 70h100M30 40v16M56 32v24M82 40v16" opacity=".5"/><path d="M48 86V66h16v20" fill="rgba(255,255,255,.2)"/><circle cx="56" cy="52" r="3" fill="#b8892b" stroke="none"/></svg>`,
  text:()=>`你拎着箱子站在破釜酒吧门口。按信上说的数着砖块敲了三下——墙面像水面一样泛起涟漪，一条鹅卵石道路在眼前缓缓展开。`},
 {step:"第三章 · 抵达",title:"对角巷",btn:"开始入学采购",
  art:`<svg width="112" height="92" viewBox="0 0 112 92" fill="none" stroke="#b8892b" stroke-width="1.5" stroke-linejoin="round"><path d="M4 86 V30 h26 v56 M40 86 V16 h34 v70 M82 86 V36 h26 v50" fill="rgba(184,137,43,.07)"/><path d="M10 44h14M10 56h14M46 30h22M46 42h22M88 50h14M88 62h14" opacity=".55"/><path d="M14 86V68h10v18M50 86V62h14v24M90 86V70h10v16"/><path d="M0 86h112"/><circle cx="56" cy="10" r="3" fill="#b8892b" stroke="none"/></svg>`,
  text:()=>`招牌在两侧依次排开：奥利凡德、摩金夫人、丽痕书店……空气里有旧书、糖果和马粪的味道。深吸一口气，你迈出了第一步。`}
];
/* ============ 章节目标：让玩家始终知道"现在该做什么" ============ */
function currentObjective(){
  const ch=S.chapter||0;let name="",text="";
  if(ch===0){name="第一章 · 对角巷";const need=[!S.wand&&"魔杖",!S.robe&&"长袍",!S.books&&"课本"].filter(Boolean);
    text=need.length?("置办入学行装 — 还差 "+need.join("、")):"行装齐了 — 前往九又四分之三站台";}
  else if(ch===1){name="第二章 · 霍格沃茨特快";text="旅程已经开始 — 找乘客聊聊，或走到车尾准备下车";}
  else if(ch===2){name="第三章 · 开学宴";const r=route(S.scene,"hall");text=S.scene==="hall"?"走到教授席前，接受分院帽的挑选":"走进大礼堂（"+r.slice(1).map(id=>SCENES[id].name).join(" → ")+"）· 找分院帽";}
  else if(ch===3){name="第四章 · "+HOUSES[S.house].name;text="宴会散场 — 跟随级长前往"+HOUSES[S.house].name+"公共休息室";}
  else if(ch===4){name="第五章 · 安顿下来";text="去宿舍放下行李 — 今晚是整个学年第一夜";}
  else{name=(HOUSES[S.house]?HOUSES[S.house].name:"霍格沃茨")+" · 第 "+(S.year||1)+" 学年";
    let hint="按课表过完五个时段 — 上课、交友、探索，慢慢攒齐《没有署名的日记》的线索";
    try{
      const A=window.HWYearOneArc36;
      if(A&&typeof A.cards==="function"&&typeof A.visible==="function"){
        const cards=A.cards();
        for(const c of cards){
          if(!A.visible(c.id))continue;
          const place=(typeof SCENES!=="undefined"&&SCENES[c.place]&&SCENES[c.place].name)||c.place;
          hint="学年剧情 · "+c.title+" — 前往"+place+"会自动展开";
          break;
        }
      }
    }catch(e){}
    text=isWeekend()?"周末自由日 — 去霍格莫德、决斗俱乐部，或按下方日程安排这一天":hint;}
  return{name:name,text:text}
}

/* ============ 小说式过场：补全没有画面的过程 ============ */
const PASSWORDS={gryffindor:"龙焰",slytherin:"深渊",ravenclaw:"睿智",hufflepuff:"忠诚"};
const ART={
 trainNight:`<svg width="440" height="180" viewBox="0 0 440 180" fill="none" stroke="#c9a227" stroke-width="1.6" stroke-linejoin="round"><path d="M0 152h440v28H0z" fill="rgba(26,31,46,.7)" stroke="none"/><path d="M0 152h440" opacity=".5"/><rect x="26" y="58" width="286" height="94" rx="11" fill="rgba(127,47,40,.38)"/><rect x="26" y="58" width="286" height="22" rx="9" fill="rgba(127,47,40,.55)"/><rect x="48" y="92" width="38" height="36" rx="3" fill="rgba(255,220,150,.32)"/><rect x="102" y="92" width="38" height="36" rx="3" fill="rgba(255,220,150,.32)"/><rect x="156" y="92" width="38" height="36" rx="3" fill="rgba(255,220,150,.32)"/><rect x="210" y="92" width="38" height="36" rx="3" fill="rgba(255,220,150,.32)"/><circle cx="80" cy="152" r="13" fill="#141a28"/><circle cx="140" cy="152" r="13" fill="#141a28"/><circle cx="268" cy="152" r="13" fill="#141a28"/><path d="M312 96q34-18 62-4q-18-24 12-40q-34 6-42-12" opacity=".4"/><path d="M120 58q-12-24 8-40q22-16 0-30" opacity=".28"/><path d="M380 152v-32M380 120l-7-22M380 120l7-22M372 152h16" stroke-width="2"/><circle cx="366" cy="118" r="5" fill="#ffd489" stroke="none"/><path d="M363 112h6v10h-6z" fill="#ffd489" stroke="none"/></svg>`,
 boat:`<svg width="460" height="180" viewBox="0 0 460 180" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-linejoin="round"><path d="M0 148h460v32H0z" fill="rgba(36,66,86,.45)" stroke="none"/><path d="M18 158h56M108 168h74M256 156h64M352 170h80" opacity=".4"/><path d="M246 148l26-26 18 8 16-32 22-12 24-38 24 12 16-30 20 22 16 44 26 14 18 38z" fill="rgba(28,34,54,.85)"/><path d="M334 44l-8-24 8 8 8-8-8 24" fill="rgba(28,34,54,.9)"/><path d="M300 50l-6-18 6 6 6-6-6 18" fill="rgba(28,34,54,.9)"/><rect x="292" y="62" width="8" height="11" fill="#ffd489" stroke="none"/><rect x="316" y="56" width="8" height="11" fill="#ffd489" stroke="none"/><rect x="344" y="66" width="8" height="11" fill="#ffd489" stroke="none"/><rect x="370" y="78" width="8" height="11" fill="#ffd489" stroke="none"/><rect x="396" y="94" width="8" height="11" fill="#ffd489" stroke="none"/><path d="M56 136q36 20 82 0l-10 14H66z" fill="rgba(100,68,38,.65)"/><path d="M92 136v-34M92 102l-10-14" stroke-width="2"/><circle cx="66" cy="132" r="4" fill="#ffd489" stroke="none"/></svg>`,
 hallDoor:`<svg width="440" height="180" viewBox="0 0 440 180" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"><path d="M100 180V72q120-96 240 0v108" fill="rgba(38,34,30,.55)"/><path d="M140 180V92q80-64 160 0v88" fill="rgba(16,18,28,.8)"/><path d="M176 180v-64q44-36 88 0v64" stroke-dasharray="4 5" opacity=".7"/><circle cx="220" cy="96" r="3" fill="#ffd489" stroke="none"/><circle cx="196" cy="110" r="2" fill="#ffd489" stroke="none"/><circle cx="244" cy="110" r="2" fill="#ffd489" stroke="none"/><path d="M154 180v-14a8 8 0 0116 0v14" fill="rgba(184,137,43,.3)"/><path d="M186 180v-18a8 8 0 0116 0v18" fill="rgba(184,137,43,.3)"/><path d="M254 180v-18a8 8 0 0116 0v18" fill="rgba(184,137,43,.3)"/><path d="M282 180v-14a8 8 0 0116 0v14" fill="rgba(184,137,43,.3)"/><circle cx="162" cy="158" r="6" fill="rgba(184,137,43,.45)" stroke="none"/><circle cx="194" cy="156" r="6" fill="rgba(184,137,43,.45)" stroke="none"/><circle cx="262" cy="156" r="6" fill="rgba(184,137,43,.45)" stroke="none"/><circle cx="290" cy="158" r="6" fill="rgba(184,137,43,.45)" stroke="none"/></svg>`,
 corridor:`<svg width="460" height="180" viewBox="0 0 460 180" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-linejoin="round"><path d="M0 180V30h460v150" fill="rgba(46,38,32,.4)"/><rect x="34" y="52" width="66" height="76" rx="3" fill="rgba(184,137,43,.16)"/><circle cx="67" cy="78" r="10"/><path d="M52 104q15-14 30 0" /><rect x="126" y="46" width="66" height="82" rx="3" fill="rgba(184,137,43,.12)"/><circle cx="159" cy="74" r="10"/><path d="M144 102q15-16 30 0"/><rect x="218" y="52" width="66" height="76" rx="3" fill="rgba(184,137,43,.16)"/><circle cx="251" cy="78" r="10"/><path d="M236 104q15-14 30 0"/><path d="M330 180l18-26h44l18-26h-44l18-26h44" stroke-width="2.4" opacity=".8"/><path d="M330 154h80M348 128h44M366 102h44" opacity=".55"/><path d="M406 70v-24" stroke-width="2"/><path d="M400 46q6-14 12 0" fill="rgba(255,190,90,.5)" stroke="none"/><circle cx="406" cy="42" r="7" fill="rgba(255,190,90,.3)" stroke="none"/></svg>`,
 portrait:`<svg width="440" height="180" viewBox="0 0 440 180" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"><rect x="104" y="16" width="232" height="152" rx="5" fill="rgba(184,137,43,.12)"/><ellipse cx="220" cy="92" rx="58" ry="62" fill="rgba(12,14,24,.9)" stroke-dasharray="6 5"/><path d="M162 92a58 62 0 00116 0" opacity=".5"/><ellipse cx="146" cy="94" rx="20" ry="30" fill="rgba(150,70,60,.35)"/><circle cx="142" cy="80" r="5" fill="#c9a227" stroke="none"/><path d="M128 108q14-12 28 0" opacity=".7"/><path d="M294 92q28-14 44 8" opacity=".4"/></svg>`,
 dawn:`<svg width="460" height="180" viewBox="0 0 460 180" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-linejoin="round"><path d="M0 0h460v180H0z" fill="rgba(30,44,72,.5)" stroke="none"/><circle cx="340" cy="120" r="34" fill="rgba(255,200,120,.35)" stroke="none"/><path d="M0 132q60-24 120 0t120 0t120 0t100 0v48H0z" fill="rgba(22,32,50,.85)"/><path d="M120 132V70l24-20 24 20v62M200 132V84l18-14 18 14v48M300 132V60l20-16 20 16v72" fill="rgba(14,20,34,.9)"/><path d="M132 78h24M132 94h24M208 92h20M308 70h24" stroke="rgba(255,205,130,.5)"/><path d="M60 60l14-10M90 44l10-6M420 56l-14-10M44 84l10-4" opacity=".6"/><path d="M0 150h460" opacity=".4"/></svg>`,
 common:`<svg width="460" height="180" viewBox="0 0 460 180" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-linejoin="round"><path d="M0 30h460v150H0z" fill="rgba(58,40,30,.4)"/><rect x="32" y="42" width="34" height="56" fill="rgba(127,47,40,.55)"/><rect x="78" y="42" width="34" height="56" fill="rgba(127,47,40,.4)"/><rect x="124" y="42" width="34" height="56" fill="rgba(127,47,40,.55)"/><rect x="180" y="78" width="104" height="78" rx="4" fill="rgba(20,16,12,.85)"/><path d="M232 152q-26-34 0-64q26 30 0 64z" fill="rgba(255,150,60,.65)" stroke="none"/><circle cx="232" cy="112" r="24" fill="rgba(255,170,80,.2)" stroke="none"/><rect x="56" y="118" width="58" height="48" rx="10" fill="rgba(127,47,40,.5)"/><rect x="346" y="118" width="58" height="48" rx="10" fill="rgba(127,47,40,.5)"/><path d="M310 180v-30q22-20 44 0v30" fill="rgba(184,137,43,.25)"/><path d="M0 168h460" opacity=".5"/></svg>`
};
const CUTSCENES={
 arrival:{chapter:"第三章 · 抵达霍格沃茨",scenes:[
  {art:ART.trainNight,title:"终点站",lines:[
   "车轮在铁轨上发出最后一声长叹，霍格沃茨特快停了下来。窗外是黑沉沉的站台，湿冷的空气从门缝里钻进来。",
   "你拎起箱子跟着人流走下车。远处，一个提着灯笼的高大男人正朝新生招手——「这边！第一次来的，跟我走！」"]},
  {art:ART.boat,title:"黑湖上的渡船",lines:[
   "小船轻轻晃着离开码头。湖水黑得像墨，桨划破水面，发出单调的声响。有人压低声音说，湖里住着巨大的乌贼。",
   "然后城堡出现了——它在山崖上，无数扇窗户亮着灯，像有人把星星别在了石头上。你听见身边有人倒吸了一口气。",
   "石阶一级一级向上延伸。走到顶端时，礼堂的大门正敞开着，里面传来几百人低语的声音。"]},
  {art:ART.hallDoor,title:"新生们",lines:[
   "门厅里挤满了和你一样大的孩子，猫头鹰笼和行李箱堆在脚边。一个瘦小的男孩正在问旁边的人：「他们说不能选错桌子……什么意思？」",
   "你没有回答。你跟着人群穿过拱门——烛光、银盘、四张长长的桌子，还有数百张仰起的面孔。",
   "开学宴，开始了。"]}
 ]},
 tour:{chapter:"第四章 · 回到塔楼",scenes:[
  {art:ART.corridor,title:"穿过长廊",lines:S=>{
   const H=HOUSES[S.house]||HOUSES.gryffindor;return[
   "宴会散去时，一位级长走到你们面前，胸前的"+H.name+"色徽章在火光里发亮。「"+H.name+"的新生，跟我来。」",
   "火把把长廊照得忽明忽暗。墙上的画像纷纷从画框里探出头：一位穿蓬蓬裙的女士嫌弃地挪了挪，好让出路来；几个骑士在小声打赌你们会被分到哪张长桌。",
   "楼梯在你脚下忽然转了个方向。级长头也不回地说：「别紧张，它认识我们。」"]}},
  {art:ART.portrait,title:"口令",lines:S=>{const pw=PASSWORDS[S.house]||"龙焰";return[
   "你们停在一幅画像前。画上的胖夫人抱着双臂，懒洋洋地问：「口令？」",
   "「"+pw+"」，级长答道。画像咯咯笑着旋开，露出一个圆形的洞口。",
   "你弯腰钻过去——然后，暖意扑面而来。"]}},
  {art:ART.common,title:"这里就是你的地方",lines:S=>{const H=HOUSES[S.house]||HOUSES.gryffindor;return[
   "壁炉里的火烧得正旺，扶手椅陷进去就不想起来。墙上挂着"+H.name+"的旗帜，几个高年级学生朝你们点点头。",
   "「从今晚起，这里就是你的地方了。」级长说完，指了指通往宿舍的楼梯。",
   "你终于有了一张属于自己的床。"]}}
 ]},
 wake:{chapter:"新的一天",scenes:[
  {art:ART.dawn,title:S=>dateText(),lines:S=>[
   "天还没全亮，猫头鹰已经在窗外扑棱翅膀。你从四柱床里坐起来，帷幔上还凝着夜里的凉意。",
   (S.todayLog&&S.todayLog[0])||"走廊里传来遥远的脚步声和画像的低语——城堡醒得比你更早。",
   isWeekend()?"今天是周末，没有必修课。霍格莫德村开着，决斗俱乐部也热闹——这一整天都由你安排。":
    (function(){const w=weekIndex();return"今天是"+WEEK[w]+"。上午"+SUBJECTS[TIMETABLE[w][1]].name+"，下午"+SUBJECTS[TIMETABLE[w][2]].name+"——别忘了看右侧的今日行程。"})()] }
 ]}
};
function playCut(key,onDone){cut={key:key,si:0,li:0,timer:null,typing:false,onDone:onDone||null};$("cutWrap").classList.add("on");renderCut()}
function renderCut(){
 const c=CUTSCENES[cut.key],sc=c.scenes[cut.si],lines=typeof sc.lines==="function"?sc.lines(S):sc.lines,full=lines[cut.li];
 $("cutChapter").textContent=c.chapter;$("cutTitle").textContent=typeof sc.title==="function"?sc.title():sc.title;$("cutArt").innerHTML=sc.art;
 $("cutDots").innerHTML=c.scenes.map((_,i)=>"<i class='"+(i===cut.si?"on":"")+"'></i>").join("");
 $("cutTip").style.opacity=".8";$("cutText").textContent="";let i=0;cut.typing=true;
 clearInterval(cutTimer);cutTimer=setInterval(()=>{
  $("cutText").textContent=full.slice(0,++i);
  if(i>=full.length){clearInterval(cutTimer);cutTimer=null;cut.typing=false;$("cutTip").style.opacity="0"}
 },18);
}
function nextCut(){
 if(!cut)return;
 if(cut.typing){clearInterval(cutTimer);cutTimer=null;cut.typing=false;
  const c=CUTSCENES[cut.key],sc=c.scenes[cut.si],lines=typeof sc.lines==="function"?sc.lines(S):sc.lines;
  $("cutText").textContent=lines[cut.li];$("cutTip").style.opacity="0";return}
 const c=CUTSCENES[cut.key],sc=c.scenes[cut.si],lines=typeof sc.lines==="function"?sc.lines(S):sc.lines;
 cut.li++;
 if(cut.li>=lines.length){cut.si++;cut.li=0;
  if(cut.si>=c.scenes.length){const cb=cut.onDone;$("cutWrap").classList.remove("on");cut=null;saveGame();if(cb)cb();return}}
 renderCut();
}
$("cutWrap").addEventListener("click",e=>{if(e.target.tagName!=="BUTTON")nextCut()});

function openCharacterCreator(){
const HAIRS=[["formal_youth","青春气息","pose_formal_youth.jpg"],["formal_stars","群星絮语","pose_formal_stars.jpg"],["formal_sunshine","洒落阳光","pose_formal_sunshine.jpg"],["formal_breeze","随性如风","pose_formal_breeze.jpg"]];
const picks=HAIRS.map((h,i)=>"<button type='button' class='cc-look"+(i===0?" on":"")+"' data-id='"+h[0]+"' data-src='"+h[2]+"' data-name='"+h[1]+"' onclick='pickCreatorHair(this)'><img src='assets/ui/"+h[2]+"' alt='"+h[1]+"'><span>"+h[1]+"</span></button>").join("");
const html='<div class="creator-layout"><div class="creator-preview"><img id="creatorPortraitBig" src="assets/ui/pose_formal_youth.jpg" alt="盛装 · 青春气息"><canvas id="creatorPreview" width="128" height="70" style="display:none"></canvas><div class="preview-caption" id="creatorLookCaption">盛装 · 青春气息</div></div><div class="creator-controls"><p class="lead">先挑一个发型，默认动作是「盛装」。立绘会贴进你的个人档案，更多动作以后可以通过宝石、委托和成就解锁。</p><p class="small" style="margin:6px 0 2px">发型（当前可捏脸选择）</p><div class="cc-looks">'+picks+'</div><input type="hidden" id="creatorHair" value="formal_youth"><div class="creator-grid"><label>性别表达<select id="creatorGender"><option value="女">女性</option></select></label><label>发色（场景小人）<select id="creatorHairColor"><option value="#3a2a1c">深棕色</option><option value="#171717">黑色</option><option value="#8a623c">浅棕色</option><option value="#b08a45">金棕色</option><option value="#9a493d">红棕色</option><option value="#c7b18a">亚麻色</option></select></label><label>肤色（场景小人）<select id="creatorSkin"><option value="#f0d2b2">象牙白</option><option value="#d9aa83">暖米色</option><option value="#b98260">小麦色</option><option value="#875b45">深棕色</option></select></label></div><p class="small">目前只提供女性立绘，男性选项暂未开放；发色与肤色用于场景里的小人。</p></div></div>';
showModal("新生档案",html,null,true);$("modalFoot").style.display="block";$("modalFoot").innerHTML='<button class="btn" onclick="confirmCharacterCreator()">确认外观，继续</button>';
["creatorGender","creatorHairColor","creatorSkin"].forEach(id=>$(id).addEventListener("change",drawCreatorPreview));drawCreatorPreview();
}
function pickCreatorHair(btn){
 const box=btn.parentNode;Array.prototype.slice.call(box.children).forEach(b=>b.classList.remove("on"));btn.classList.add("on");
 $("creatorHair").value=btn.getAttribute("data-id");
 const img=$("creatorPortraitBig");if(img){img.src="assets/ui/"+btn.getAttribute("data-src");img.alt="盛装 · "+btn.getAttribute("data-name")}
 const cap=$("creatorLookCaption");if(cap)cap.textContent="盛装 · "+btn.getAttribute("data-name");
 drawCreatorPreview();
}
function drawCreatorPreview(){
 const big=$("creatorPortraitBig");if(big&&!big.src){big.src="assets/ui/pose_formal_youth.jpg"}
 const c=$("creatorPreview");if(!c)return;const g=c.getContext("2d");g.clearRect(0,0,128,156);g.imageSmoothingEnabled=false;
 const gender=$("creatorGender").value,hair=$("creatorHair").value,hc=$("creatorHairColor").value,skin=$("creatorSkin").value;
 const px=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 // warm paper backdrop and grounded shadow
 px(8,5,112,145,"#e8dcc0");px(15,12,98,131,"#eee5d1");px(45,136,38,5,"#c3b49a");
 // shoes and legs
 px(48,119,12,18,"#55483e");px(68,119,12,18,"#55483e");px(44,134,18,7,"#292522");px(66,134,18,7,"#292522");
 // everyday pre-school clothes, clearly not the Hogwarts robe
 if(gender==="女"){px(43,72,42,49,"#66716b");px(38,80,52,43,"#718078");px(47,78,34,9,"#e7ddc9");px(54,88,20,26,"#8b7058");px(38,119,52,4,"#4d5149")}
 else if(gender==="男"){px(41,72,46,49,"#64727a");px(37,79,54,43,"#52616b");px(48,78,32,10,"#e7ddc9");px(57,88,13,28,"#8b7058")}
 else{px(40,72,48,49,"#68716d");px(37,79,54,43,"#626e68");px(49,78,30,10,"#e7ddc9");px(55,88,17,28,"#8b7058")}
 // neck, ears, face
 px(59,67,10,5,skin);px(43,37,7,15,skin);px(78,37,7,15,skin);px(46,31,36,36,skin);px(50,22,28,6,skin);
 // hair silhouette and style
 if(hair==="long"||hair==="braid"){px(40,27,8,65,hc);px(80,27,8,65,hc)}
 if(hair==="bob"){px(40,26,8,43,hc);px(80,26,8,43,hc);px(44,61,40,12,hc)}
 if(hair==="ponytail"){px(79,32,13,38,hc);px(86,55,7,24,hc)}
 if(hair==="braid"){px(83,49,7,43,hc);px(84,87,8,6,hc);px(84,99,8,6,hc)}
 if(hair==="curly"){for(let x=42;x<=78;x+=9){px(x,20,10,13,hc);px(x-3,29,8,9,hc)}px(40,31,8,29,hc);px(80,31,8,29,hc)}
 else {px(42,24,44,15,hc);px(45,31,38,9,hc);px(43,36,9,15,hc);px(75,36,9,15,hc)}
 // fringe and face details
 if(hair==="long"||hair==="bob"||hair==="braid"){px(45,37,14,9,hc);px(59,39,15,7,hc)}
 else if(hair==="ponytail"){px(45,36,17,7,hc);px(62,34,15,8,hc)}
 else if(hair==="curly"){px(45,36,12,8,hc);px(59,35,13,8,hc)}
 else{px(45,34,18,8,hc);px(62,34,15,6,hc)}
 px(53,49,3,3,"#352820");px(69,49,3,3,"#352820");px(61,55,3,4,"#b77e65");px(57,64,12,2,"#9e5e57");
 // subtle pixel highlights, cheeks and collar
 px(49,53,5,3,"#d98e86");px(72,53,5,3,"#d98e86");px(54,73,20,5,"#f0e7d7");
 px(43,79,7,38,"rgba(255,255,255,.12)");px(78,79,5,35,"rgba(20,20,20,.12)");
}
function confirmCharacterCreator(){
 S.gender=$("creatorGender").value;
 const look=$("creatorHair").value;
 const hairMap={formal_youth:"curly",formal_stars:"long",formal_sunshine:"braid",formal_breeze:"ponytail"};
 S.appearance={hair:hairMap[look]||"curly",hairColor:$("creatorHairColor").value,skin:$("creatorSkin").value};
 if(window.HWCostume){HWCostume.ensure();S.costume.active=look}
 $("modalBg").classList.remove("on");modalOpen=false;modalLocked=false;modalCb=null;applyTheme();journeyStep=0;show("s-journey");renderJourney();saveGame()
}
function writeName(){const n=$("nameInput").value.trim();if(!n){$("nameInput").focus();return}forceCloseModal();S=freshState(n);openCharacterCreator()}
function renderJourney(){
  const j=JOURNEY[journeyStep],full=j.text(S.name);
  $("journeyArt").innerHTML=j.art;$("journeyStep").textContent=j.step;
  $("journeyTitle").textContent=j.title;$("journeyBtn").textContent=j.btn;
  $("journeyTip").style.opacity=".6";
  const card=$("journeyCard");card.style.animation="none";void card.offsetWidth;card.style.animation="fade .45s ease";
  const el=$("journeyText");el.textContent="";let i=0;clearInterval(journeyTyping);
  journeyTyping=setInterval(()=>{el.textContent=full.slice(0,++i);if(i>=full.length){clearInterval(journeyTyping);journeyTyping=null;$("journeyTip").style.opacity="0"}},20);
}
function nextJourney(){
  if(journeyTyping){clearInterval(journeyTyping);journeyTyping=null;$("journeyText").textContent=JOURNEY[journeyStep].text(S.name);$("journeyTip").style.opacity="0";return}
  journeyStep++;
  if(journeyStep>=JOURNEY.length){
    clearInterval(journeyTyping);journeyTyping=null;
    addJournal("启程","我收到了霍格沃茨的录取信，今天终于站在了对角巷的鹅卵石路上。");
    enterGame();toast("先去古灵阁取出存款吧");return;
  }
  renderJourney();
}
function openSeal(){$("seal").classList.add("open");setTimeout(()=>$("letterBody").classList.add("on"),320)}
function beginShopping(){const n=$("nameInput").value.trim();if(!n){$("nameInput").focus();return}forceCloseModal();S=freshState(n);applyTheme();enterGame();toast("先去古灵阁取出存款吧")}
function continueGame(){const d=loadGame();if(!d){toast("存档读取失败，可以从首页导入之前导出的存档");return}S=d;applyTheme();enterGame();if(window.__hwSaveUpgraded){window.__hwSaveUpgraded=false;toast("旧存档已自动升级并补齐字段")}}
function restartGame(){if(!confirm("重新入学将清除当前进度，并重新随机血统、家境与天赋。确定吗？"))return;forceCloseModal();try{localStorage.removeItem(SAVE_KEY)}catch(e){HWSoft.warn("core-story",e)}S=null;const c=$("continueBtn");if(c)c.style.display="none";startLetter();toast("旧存档已清除，输入新名字即可重抽出身")}
function applyTheme(){const h=HOUSES[S.house]||{color:"#6b5a3a",gold:"#b8892b"};document.documentElement.style.setProperty("--house",h.color);document.documentElement.style.setProperty("--house2",h.gold)}
function enterGame(){forceCloseModal();show("s-game");target=null;pending=null;applyTheme();changeScene(S.scene||"diagon",true);renderHUD();
  if(!S.flags.welcomed&&S.chapter===0&&S.scene==="diagon"){S.flags.welcomed=true;/* 须知同步弹出，剧情等它关闭后再播，避免开局两个弹窗打架 */showModal("新生须知",`<p class="lead">${escHtml(S.name)}，你终于站在了这里。<br><br>这里是魔法世界离你最近的地方。用 <b>WASD / 方向键</b> 或<b>点击地面</b>在场景中走动，靠近发光的标记按 <b>E</b> 互动。<br><br>先去古灵阁取出存款，再置办行装——<b>魔杖、长袍、课本</b>三样缺一不可。<br><br><b>你的出身档案：</b>${S.origin?S.origin.bloodline+" · "+S.origin.family+" · "+(window.HWCharacter&&window.HWCharacter.talentHintHtml?window.HWCharacter.talentHintHtml(S.origin.talent):S.origin.talent):"待补录"}。家庭存款会影响你在对角巷的预算。<span class='small'>（鼠标停在天赋上可看它的实际作用）</span></p>`)}}

function syncDormGender(){const sc=SCENES.dorm;if(!sc)return;sc.name=S.gender==="女"?"女生宿舍":S.gender==="男"?"男生宿舍":"新生宿舍";sc.text=S.gender==="女"?"四柱床的帷幔垂下来，把女生宿舍的夜色隔成安静的小格子。你的行李放在床脚，窗外是城堡的尖顶和夜空。":S.gender==="男"?"四柱床的帷幔垂下来，把男生宿舍的夜色隔成安静的小格子。你的行李放在床脚，窗外是城堡的尖顶和夜空。":"四柱床的帷幔垂下来，把宿舍的夜色隔成安静的小格子。你的行李放在床脚，窗外是城堡的尖顶和夜空。"}
