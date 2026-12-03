/* Hogwarts Life · 活的城堡层
 * 1) 会变化的楼梯：主楼梯的提示与观察发现按星期/时段变化（不改实际出口，绝不破坏寻路）。
 * 2) 需要口令的侧门：先向画像打听到口令，再说出口令才能进入的小彩蛋，不阻断主线通道。
 * 纯增量：只追加 spots 与动态 hint，既有出口、坐标、主线判定一律不动。
 */
(function(){
"use strict";
if(window.__hwLivingCastleLoaded)return;
window.__hwLivingCastleLoaded=true;

/* ---------- 会变化的楼梯 ---------- */
const STAIR_MOODS=[
 "楼梯今天懒洋洋地转着，台阶通向图书室的方向似乎更顺一些。",
 "今早的楼梯一刻也停不下来，有人说它把三楼引到了八楼。",
 "雨天的楼梯有点滑，画像们把画框往里挪了半寸。",
 "楼梯正转向教室那边，远远能听见弗立维教授的笑声。",
 "傍晚的楼梯慢了下来，像是在等谁走上来。",
 "周末没有课，楼梯索性换了副模样，连台阶数都不一样了。",
 "夜里的楼梯把通向塔楼的那头转得笔直——像是替你抄了近路。"
];
const STAIR_FINDS=[
 "你顺着转向的台阶走了几级，落脚处的雕花和白天看到的不一样：这是一道从没留意过的箭头，指向墙上一块松动的砖。",
 "楼梯在半途轻轻一震，把你送到了本不该到达的转角。那里挂着一串小铃铛，其中一枚上刻着字母 L。",
 "你数了数台阶——比昨天多了一级。多出来的那级踩上去没有声音，墙上的画像齐刷刷转过头来。",
 "楼梯拐弯时，你瞥见两段台阶之间有一道缝，缝里夹着一张折起来的羊皮纸边角。"
];
function LC_weekday(){return typeof weekIndex==="function"?weekIndex():0}
function LC_stairHint(){
  try{
    const w=LC_weekday(),p=(typeof S!=="undefined"&&S)?S.period:1;
    const mood=STAIR_MOODS[w%STAIR_MOODS.length];
    const tip=p>=4?" · 夜深了，楼梯通往塔楼的方向最稳。":"";
    return "会自己换方向的楼梯 · "+mood+tip;
  }catch(e){return "会自己换方向的楼梯 · 通往图书馆、教室与画像走廊"}
}
function LC_installStairs(){
  const sc=SCENES.staircase;if(!sc)return;
  sc.hint=LC_stairHint;
  if(!Array.isArray(sc.spots))sc.spots=[];
  sc.spots.push({
    x:480,y:300,r:32,icon:"↻",label:"观察旋转的楼梯",
    show:function(){return !!(S&&S.chapter>=5)},
    fn:function(){
      const idx=(LC_weekday()+Math.floor(Date.now()/86400000))%STAIR_FINDS.length;
      const fresh=(typeof dailyOnce==="function")?dailyOnce("lc_stair_observe"):true;
      const text=STAIR_FINDS[idx];
      if(!fresh){
        showModal("楼梯又转了一圈","<p class='lead'>你又看了它一会儿。楼梯不紧不慢地转着，今天没有再给你新的东西。</p>");return;
      }
      if(typeof applyFx==="function")applyFx([["洞察","+2"],["魔力","+1"]]);
      if(typeof addJournal==="function")addJournal("楼梯",text);
      if(typeof saveGame==="function")saveGame();
      if(typeof renderHUD==="function")renderHUD();
      showModal("会转动的楼梯",(fxHtml?fxHtml([["洞察","+2"],["魔力","+1"]]):"")+"<p class='lead'>"+text+"</p><p class='small' style='margin-top:10px;opacity:.65'>这座城堡的楼梯从不在同一个地方停太久。</p>");
    }
  });
}

/* ---------- 需要口令的侧门 ---------- */
const DOOR_WORD="迷路的人";
const DOOR_CHOICES=["迷路的人","钟声","星期六"];
function LC_doorKnown(){return !!(S&&S.flags&&S.flags.lcDoorPasswordKnown)}
function LC_doorOpened(){return !!(S&&S.flags&&S.flags.lcDoorOpened)}
function LC_installDoor(){
  const sc=SCENES.corridor;if(!sc)return;
  if(!Array.isArray(sc.spots))sc.spots=[];
  /* 向画像打听口令 */
  sc.spots.push({
    x:180,y:200,r:32,icon:"❀",label:"向墙上一位画像打听口令",
    show:function(){return !!(S&&S.chapter>=5&&!LC_doorOpened())},
    fn:function(){
      if(typeof CLUES!=="undefined")CLUES.lc_door_hint={n:"侧门的口令",how:"向画像走廊的画像打听来的"};
      if(typeof addClue==="function")addClue("lc_door_hint",true);
      if(LC_doorKnown()){
        showModal("画像的低语","<p class='lead'>画像压低声音：「那扇门的口令是「<b style='color:var(--house2)'>"+DOOR_WORD+"</b>」。记住，别说给不该知道的人。」</p>");return;
      }
      S.flags=S.flags||{};S.flags.lcDoorPasswordKnown=true;
      if(typeof addJournal==="function")addJournal("侧门","走廊画像告诉我，那扇沉默的侧门只认一个口令：「"+DOOR_WORD+"」。"    );
      if(typeof saveGame==="function")saveGame();
      showModal("画像的低语","<p class='lead'>画像把画框挪开了些，压低声音：「那扇沉默的侧门啊……它只认一个口令——「<b style='color:var(--house2)'>"+DOOR_WORD+"</b>」。记住，别说给不该知道的人。」</p><p class='small' style='margin-top:8px'>现在可以回到侧门前，说出口令试试。</p>");
    }
  });
  /* 侧门本身 */
  sc.spots.push({
    x:860,y:200,r:32,icon:"⚿",label:"沉默的侧门",
    show:function(){return !!(S&&S.chapter>=5&&!LC_doorOpened())},
    fn:function(){
      if(!LC_doorKnown()){
        showModal("沉默的侧门","<p class='lead'>门上没有锁孔，只有一行浅浅的刻字：「唯有记住名字的人可以进来。」<br><br><span class='small'>也许该问问附近的画像——它们在这条走廊待得最久。</span></p>");return;
      }
      const html="<p class='lead'>你站在门前。它像是在等你开口说出那个词。</p>"+DOOR_CHOICES.map(w=>"<button class='choice' onclick='HWLivingCastle.tryDoor(this)' data-word=\""+w+"\">「"+w+"」</button>").join("");
      showModal("说出侧门的口令",html);
    }
  });
}
function LC_tryDoor(btn){
  const w=btn&&btn.getAttribute?btn.getAttribute("data-word"):"";
  if(w!==DOOR_WORD){
    showModal("门没有动","<p class='lead'>石门纹丝不动，墙上的画像却轻轻笑出了声。「再想想，」它们说，「什么样的人才会需要这扇门？」</p>");return;
  }
  if(LC_doorOpened()){showModal("侧门","<p class='lead'>门已经开着了。</p>");return}
  S.flags=S.flags||{};S.flags.lcDoorOpened=true;
  if(typeof CLUES!=="undefined")CLUES.lc_door_room={n:"门后的小资料室",how:"说出口令后进入画像走廊的侧门"};
  if(typeof addClue==="function")addClue("lc_door_room",true);
  if(typeof addItem==="function")addItem("刻字铜书签");
  const fx=[["洞察","+3"],["学识","+2"],["魔力","+2"]];
  if(typeof applyFx==="function")applyFx(fx);
  if(window.HWGems&&typeof window.HWGems.gain==="function")window.HWGems.gain(2,"侧门彩蛋");
  const text="门后是一间极小的资料室，架上只摆着几卷旧羊皮纸。你找到一枚刻着校徽的铜书签，和一张写着「有些门，只在你知道该叫它什么的时候才存在」的纸条。你记住了这句话。";
  if(typeof addJournal==="function")addJournal("侧门",text);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal("门后的小资料室",(fxHtml?fxHtml(fx):"")+"<p class='lead'>"+text+"</p>");
}

LC_installStairs();
LC_installDoor();

window.HWLivingCastle={
  word:DOOR_WORD,
  stairHint:LC_stairHint,
  tryDoor:LC_tryDoor,
  test:function(){
    const st=SCENES.staircase,co=SCENES.corridor;
    const stairOk=!!st&&typeof st.hint==="function"&&st.spots.some(s=>s.label==="观察旋转的楼梯");
    const doorOk=!!co&&co.spots.some(s=>s.label==="沉默的侧门")&&co.spots.some(s=>String(s.label).indexOf("画像")>=0);
    return stairOk&&doorOk;
  }
};
})();
