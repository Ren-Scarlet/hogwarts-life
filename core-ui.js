/* Hogwarts Life · core-ui.js */
"use strict";
/* 返回 true 表示确实换了场景，false 表示被门禁/无效地点拦住。
   外层包装器（音乐、入场门、任务发现）必须先看返回值，否则"进不去"的地方
   仍会播 BGM、弹出入场画面。 */
/* 场景状态只在 scene-bus 里改动；这里保留旧函数名和 boolean 返回值给所有调用方。 */
function changeScene(id,silent,pos){
  const bus=window.HWScene;
  if(!bus||typeof bus.enter!=="function")return false;
  return bus.enter(id,{silent:!!silent,pos:pos}).ok===true;
}
/* 弹窗净化：清除上一个弹窗留在 .modal 容器上的专用 class 与注入节点。
 * 之前地图/无名之书/地点卡会给 .modal 加 rm-modal/nb-modal/pcard-full-modal 并
 * insertAdjacentHTML 塞"三大区域"按钮；showModal 只清 #modalContent，导致这些
 * class 和按钮永久残留，让档案/对话弹窗变成深底深字还顶着两个返回按钮。 */
function resetModalShell(){
  const box=document.querySelector("#modalBg .modal");if(!box)return;
  ["rm-modal","nb-modal","pcard-modal","pcard-full-modal","sq-modal","wd-modal","nci-modal","quest-paper"].forEach(function(c){box.classList.remove(c)});
  // 移除直接挂在 .modal 上、位于 #modalContent/#modalFoot 之外的注入节点（返回按钮等）
  Array.prototype.slice.call(box.children).forEach(function(el){
    if(el.id!=="modalContent"&&el.id!=="modalFoot"&&el.id!=="uiAssetClose")el.parentNode.removeChild(el);
  });
  box.style.maxWidth="";box.style.maxHeight="";box.style.width="";box.style.background="";
}
function showModal(title,html,cb,locked){
  resetModalShell();
  $("modalContent").innerHTML="<div class='speaker'>"+title+"</div><div style='font-size:14px;line-height:1.85'>"+html+"</div>";
  // 每次打开普通弹窗都重置底部按钮，避免捏人等专用界面的按钮残留到剧情/对话弹窗。
  $("modalFoot").innerHTML='<button class="btn sm" onclick="closeModal()">继续 →</button><div class="small" style="margin-top:6px;opacity:.6">按 Esc 也可关闭</div>';
  modalCb=cb||null;modalLocked=!!locked;modalOpen=true;
  $("modalFoot").style.display=locked?"none":"block";
  $("modalBg").classList.add("on");
}
function closeModal(){
  if(modalLocked)return;
  if(window.HWPages&&typeof window.HWPages.cancel==="function")window.HWPages.cancel();
  $("modalBg").classList.remove("on");modalOpen=false;
  const cb=modalCb;modalCb=null;modalLocked=false;
  renderHUD();saveGame();if(cb)cb();
}
/* 兜底：卡住的强制弹窗也能安全退出，绝不让玩家困在某页面 */
function forceCloseModal(){
  if(window.HWPages&&typeof window.HWPages.cancel==="function")window.HWPages.cancel();
  modalLocked=false;modalCb=null;modalOpen=false;
  $("modalBg").classList.remove("on");
  try{renderHUD();saveGame()}catch(e){HWSoft.warn("core-ui",e)}
}
$("modalBg").addEventListener("click",e=>{if(e.target===$("modalBg"))closeModal()});
window.addEventListener("keydown",e=>{
  if(e.key==="Escape"&&modalOpen){
    if(modalLocked){forceCloseModal();return}
    closeModal();
  }
});

function renderHUD(){
  syncDormGender();
  $("hudName").textContent=S.name;
  $("hudHouse").textContent=S.house?HOUSES[S.house].name:"尚未分院";
  $("hudDate").textContent=dateText();
  $("hudGold").textContent=S.gold+" 加隆";
  const sc=SCENES[S.scene];
  $("narrative").innerHTML=typeof sc.text==="function"?sc.text():sc.text;
  $("stageHint").textContent=typeof sc.hint==="function"?sc.hint():(sc.hint||"WASD / 方向键移动 · 点击地面走动 · 靠近标记按 E 互动");
  renderTimeBar();renderGuide();renderSchedule();renderActions();renderTimetable();renderBulletin();
  if(!S.house){
    const ck=[["魔杖",!!S.wand],["长袍",S.robe],["课本",S.books],["宠物（可选）",!!S.pet]];
    $("sideBox").innerHTML="<h3 style='color:var(--house2)'>入学清单</h3>"+ck.map(c=>"<div style='display:flex;justify-content:space-between;font-size:11px;padding:4px 0;border-bottom:1px dashed rgba(201,162,39,.15)'><span>"+c[0]+"</span><span style='color:"+(c[1]?"#8fc08a":"#c07a6a")+"'>"+(c[1]?"✓ 已备好":"未购买")+"</span></div>").join("")+
      "<div style='height:10px'></div><h3 style='color:var(--house2)'>随身物品</h3><div style='font-size:11px;color:#a89d80'>"+(S.items.length?S.items.join(" · "):"空空如也")+"</div>"+statsHtml();
  }else{
    $("sideBox").innerHTML="<h3 style='color:var(--house2)'>我的状态</h3>"+statsHtml()+
      "<div style='margin:8px 0 2px'><button class='btn ghost sm' style='width:100%' onclick='openProfile()'>完整角色档案 · C 键</button></div>"+
      "<details style='margin-top:8px'><summary style='cursor:pointer;color:var(--house2);font-size:12px;padding:4px 0'>朋友（"+FRIENDS.length+"）· 点击展开</summary>"+
      FRIENDS.map(f=>{const v=S.relations[f.id];return"<div style='display:flex;align-items:center;gap:8px;margin:7px 0;font-size:11px'><div style='width:24px;height:24px;border-radius:50%;background:var(--house);color:#f4e6c8;display:flex;align-items:center;justify-content:center;flex:none'>"+f.init+"</div><div style='flex:1'><div style='color:#e0d3b0'>"+f.name+" <span style='color:#9c9277'>"+fmt(v)+"</span></div><div class='mag-bar'><i style='width:"+v+"%'></i></div></div></div>"}).join("")+"</details>";
  }
}
function periodDoneAt(i){return !!(S.done&&S.done.indexOf(S.day+"-"+i)>=0)}
function renderTimeBar(){
  $("timeBar").innerHTML=PERIODS.map((p,i)=>"<div class='tp "+(i<S.period?"done":i===S.period?"now":"")+"'><span class='ic'>"+p.i+"</span>"+p.n+"<span style='font-size:9px;opacity:.6'>"+p.t+"</span></div>").join("");
  $("dayTag").textContent=(isWeekend()?"周末自由日":WEEK[weekIndex()])+" · 第 "+S.day+" 天";
}
function renderSchedule(){
  const sched=todaySchedule();
  $("schedBox").innerHTML=PERIODS.map((p,i)=>{
    const done=periodDoneAt(i);
    let what="—";
    if(isWeekend()&&(i===1||i===2))what="自由日";
    else if(!isWeekend()&&(i===1||i===2)){const k=todayClass(i);what=k?SUBJECTS[k].name+" · 必修":"—"}
    const rec=S.attendance&&S.attendance[S.day+"-"+i];
    if(rec)what=rec.status==="present"?"已出勤":rec.status==="skip"?"跷课":"—";
    return "<div class='sched-row "+(done?"ok":"")+" "+(i===S.period?"now":"")+"'><span class='tm'>"+p.t+"</span><span class='dot2'>"+(done?"✓":"")+"</span><span>"+p.n+"</span><span class='what' style='margin-left:auto"+(rec&&rec.status==="skip"?";color:#d08a72":"")+"'>"+(done?what:i===S.period?"进行中":what)+"</span></div>"
  }).join("");
}
function renderGuide(){
  const g=$("guideBox");let label,routeTxt="";
  if(!S.house){label=currentObjective().text}
  else{
    const acts=todaySchedule()[S.period],first=acts[0];
    if(isWeekend())label="今天是<b>周末自由日</b> · 没有必修课，选择下方一件日程去做";
    else if(first.required)label="此刻是<b>"+periodName()+"</b> · <b style='color:#ffd98a'>必修："+SUBJECTS[first.subject].name+"</b> · 若选择别的事会被教授记名";
    else label="此刻是<b>"+periodName()+"</b> · 选择下方一件日程去做（每件事都会推进时间）";
    const rp=route(S.scene,first.place);
    if(rp&&rp.length>1)routeTxt=" <span class='route'>· 当前在「"+SCENES[S.scene].name+"」，去「"+SCENES[first.place].name+"」的路线："+rp.map(id=>SCENES[id].name).join(" → ")+"</span>";
  }
  /* 时间压力钩子：增量层可追加「临近上课/夜深」等软提示，不改变任何判定 */
  let pressure="";
  if(typeof window.HWTimePressure==="function"){try{pressure=window.HWTimePressure()||""}catch(e){HWSoft.warn("core-ui",e)}}
  g.innerHTML="<span class='lab'>▸ 指引</span>"+label+routeTxt+(typeof storyHintText==="function"?storyHintText():"")+pressure;
}
function renderActions(){
  const acts=S.house?todaySchedule()[S.period]:[];
  $("actPeriod").textContent=periodName()+(isWeekend()?" · 周末自由日":"");
  /* 剧情引导窗口内：收起自由行动卡。从抵校到第一周正课结束，功能是一点点开放的，
     这期间不让玩家自己挑课、挑地点——只留一个跟随主线的入口，走到目标会自动展开剧情。
     等主线走完、真正进入自由行动，下方日程才恢复可点。 */
  const gate=window.HWStoryGate;
  const y1=(typeof S.chapter!=="number"?0:S.chapter)>=5;
  const guided=y1&&gate&&typeof gate.guided==="function"&&gate.guided();
  const flow=window.HWClassFlow;
  const inClass=flow&&typeof flow.classWindow==="function"&&flow.classWindow();
  if(guided||inClass){
    const f=(inClass&&typeof flow.classFocus==="function")?flow.classFocus():null;
    const gf=(gate&&typeof gate.focus==="function")?gate.focus():null;
    const target=f||gf;
    const got=target&&typeof target.title==="string";
    const tn=(typeof SCENES!=="undefined"&&target&&SCENES[target.place]&&SCENES[target.place].name)||(target?target.place:"当前地点");
    $("actCards").innerHTML="<div class='acard req' style='cursor:default'><div class='an'>✦ 跟随主线</div>"+
      "<div class='ad'>"+(got?escHtml(target.title):"继续当前剧情")+"</div>"+
      "<div class='ad' style='color:#ffd98a'>"+(target&&target.place?"前往「"+escHtml(tn)+"」会自动展开":"顺着提示推进剧情")+"</div></div>";
    return;
  }
  if(!acts.length){$("actCards").innerHTML="<div style='font-size:11px;color:#8f876e;padding:6px'>入学前请先在对角巷购物，完成后前往车站分院。</div>";return}
  const done=periodDone();
  $("actCards").innerHTML=acts.map((a,i)=>{
    const cls=a.required?"req":a.skip?"skip":a.battle?"duel":"";
    const badge=a.required?"<span class='abadge req'>必修</span>":a.skip?"<span class='abadge skip'>跷课</span>":a.battle?"<span class='abadge duel'>战斗</span>":a.id==="class_potions"?"<span class='abadge mini'>小游戏</span>":"";
    return "<button class='acard "+cls+"'"+(done&&a.id!=="sleep"?" disabled":"")+" onclick='doAction("+i+")'>"+badge+"<span class='ai'>"+a.i+"</span><div class='an'>"+a.n+"</div><div class='ad'>"+a.d+" · "+SCENES[a.place].name+"</div>"+(a.fx.length?"<div class='af'>"+a.fx.map(f=>f[0]+f[1]).join(" ")+"</div>":"")+"</button>";
  }).join("");
}
/* 本周课表 */
function renderTimetable(){
  const w=weekIndex();let html="";
  for(let i=0;i<7;i++){
    const today=i===w,weekend=i>=5;
    const cell=weekend?"<span style='color:#9dc79a'>周末 · 自由日</span>":(SUBJECTS[TIMETABLE[i][1]].name+" <span style='opacity:.45'>/</span> "+SUBJECTS[TIMETABLE[i][2]].name);
    html+="<div class='tt-row "+(today?"now":"")+"'><span class='tt-d'>"+WEEK[i].replace("星期","周")+"</span><span class='tt-c'>"+cell+"</span>"+(today?"<span class='tt-mark'>今天</span>":"")+"</div>";
  }
  html+="<div class='tt-note'>记名 "+(S.warnings||0)+" 次 · 学院分 "+fmt(S.stats.points)+"<br>跷课会扣分并被教授记名，累计 3 次院长会找你谈话。</div>";
  $("ttBox").innerHTML=html;
}
function renderBulletin(){
  const b=$("bulletinBox");if(!b||typeof STORY_CHAPTERS==="undefined"||typeof CLUES==="undefined")return;
  const w=weekIndex(),toWe=w>=5?0:5-w;
  const cards=(S.cards||[]).length;
  b.innerHTML="<span>第 "+(S.year||1)+" 学年 · 第 "+S.day+" 天</span>"+
    "<span>学院分 <b>"+fmt(S.stats.points)+"</b></span>"+
    "<span>记名 <b>"+(S.warnings||0)+"</b> 次</span>"+
    "<span>咒语卡 <b>"+cards+"</b> 张</span>"+
    "<span>"+(isWeekend()?"周末自由日":"距周末 <b>"+toWe+"</b> 天")+"</span>";
  const ch=STORY_CHAPTERS[S.storyChapter];
  const clueActions={diary:"去图书馆自习，寻找那本没有署名的旧日记",portrait:"去大礼堂和画像骑士交谈",clue1:"带着旧日记再次去图书馆自习，寻找夹页",passage:"去禁林边缘探索，留意被遮住的旧石阶",butterbeer:"周末前往霍格莫德，在三把扫帚打听传闻",potion:"魔药课上调制出一瓶高品质药剂",duel:"打开主线手记，接受画像走廊里的黑袍人挑战",mirror:"完成上一章后，继续阅读镜中的线索"};
  const missing=ch&&!ch.coming?ch.need.filter(id=>(S.clues||[]).indexOf(id)<0):[];
  const objective=S.chapter<5?"先完成分院与宿舍安顿，主线会在入学生活开始后展开。":!ch?"继续在霍格沃茨生活。":missing.length?missing.map(id=>clueActions[id]||((CLUES[id]||{}).how)||(typeof window.clueName==="function"?window.clueName(id):id)).join("；"): "线索已经齐全，打开顶部「主线」阅读当前章节。";
  $("bulletinTip").innerHTML="主线《没有署名的日记》· "+(ch?ch.label+"「"+ch.title+"」":"长线更新中")+"<br><b>下一步：</b>"+objective+"<br><span class='small'>线索 "+(S.clues||[]).length+"/"+Object.keys(CLUES).length+" · 点击顶部「主线」查看章节。</span>";
}
function openTimetable(){
  const w=weekIndex();let h="<p class='lead'>霍格沃茨第一学年 · 每周固定课表。上午与下午各有一节必修课，周末没有课。</p><div style='margin-top:12px'>";
  for(let i=0;i<7;i++){
    const wk=i>=5,cur=i===w;
    h+="<div style='display:flex;gap:10px;padding:7px 9px;margin-bottom:4px;border-radius:3px;background:"+(cur?"rgba(184,137,43,.18)":"rgba(255,255,255,.28)")+";font-size:12px'><b style='width:52px;color:"+(cur?"#8a5a1a":"#6b5740")+"'>"+WEEK[i]+"</b><span style='flex:1'>"+(wk?"<span style='color:#3a7a4a'>周末自由日 · 无必修课</span>":SUBJECTS[TIMETABLE[i][1]].name+"（上午） · "+SUBJECTS[TIMETABLE[i][2]].name+"（下午）")+"</span>"+(cur?"<span style='color:#8a5a1a'>← 今天</span>":"")+"</div>";
  }
  h+="</div><div class='rule'></div><p class='small'>本周出勤："+(S.warnings?("已被记名 <b>"+S.warnings+"</b> 次"):"全勤，尚未被记名")+" ｜ 学院分 <b>"+fmt(S.stats.points)+"</b></p><p class='small' style='margin-top:6px;opacity:.75'>认真上课会积累学识并为学院加分；缺席必修课也能去做别的事，但要承担后果。</p>";
  showModal("第一学年 · 课程表",h);
}
function statsHtml(){const defs=[["energy","体力","⚡"],["mana","魔力","✦"],["knowledge","学识","◈"],["charm","魅力","❀"],["courage","勇气","⚔"]];return defs.map(d=>"<div class='mag-stat'><div class='lbl'><span>"+d[2]+" "+d[1]+"</span><span>"+fmt(S.stats[d[0]])+"</span></div><div class='mag-bar'><i style='width:"+S.stats[d[0]]+"%'></i></div></div>").join("")}

function spendTime(n){n=n||1;const from=PERIODS[S.period].n,cur=S.day+"-"+S.period;
  if(!S.done)S.done=[];if(S.done.indexOf(cur)<0)S.done.push(cur);
  S.period+=n;
  if(S.period>=PERIODS.length){S.period=PERIODS.length-1;renderHUD();saveGame();return}
  toast("时光流逝 · "+from+" → "+PERIODS[S.period].n);renderHUD();saveGame()}
function newDay(){mod("energy",22);mod("mana",16);S.todayLog=[];
  let ev=pick(["夜里下了一场雨，清晨的石阶还是湿的。","你被窗外猫头鹰的叫声吵醒，干脆早起了一会儿。","昨晚宿舍里有人打呼噜，你几乎没睡好。","醒来时，枕边多了一根金色的羽毛。"]);
  S.todayLog.push(ev);
  if(S.day===7){addClue("diary");addJournal("传闻","开学一周了。你总感觉城堡里藏着什么——那幅会消失的画像，和一本旧日记。")}
  addJournal("新的一天",dateText()+"。"+ev);
  playCut("wake",()=>{
    changeScene("dorm",true);renderHUD();toast("新的一天 · 查看右侧今日行程与下方日程");
    if(S.flags.headTalk&&!S.flags.headTalkDone){
      S.flags.headTalkDone=true;S.warnings=0;mod("points",-5);
      addJournal("院长办公室","因为连续缺席必修课，我被叫去谈了一次话。名册上留着三道红线。");saveGame();
      setTimeout(()=>playCut("headmaster",()=>{changeScene("common",true);renderHUD();saveGame()}),400);
    }
    /* 睡醒剧情在过场结束后按学院现场打开：不再是「醒来只看到光点，剧情 never 触发」。 */
    try{if(window.HWYearOneExtra&&typeof window.HWYearOneExtra.onWake==="function")window.HWYearOneExtra.onWake()}catch(e){HWSoft.warn("wakeStorylet",e)}
  })}
