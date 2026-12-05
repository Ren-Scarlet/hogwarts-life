/* Hogwarts Life · NPC 委托任务（按剧情分镜推进）
 * 6 位 NPC、12 条委托。每条委托不再是「去某地一次」的改标签，而是：
 *   接取时演开场口信与两种应法 → 按故事到现场做具体的事 → 回去向委托人交付。
 * 现场物件是可点互动点，只有当前分镜指向它时才出现；文本全部来自 commission-textpack。
 */
(function(){
"use strict";
if(window.__hwQuestLoaded)return;
window.__hwQuestLoaded=true;

const Q_NAME={
  finn:"奥利弗·雷德",ivia:"艾薇·索恩",luca:"卢卡·布雷斯",
  nina:"妮娜·奥格登",portrait:"画像骑士",pipsqueak:"皮皮鬼"
};
const STAT_LABEL={energy:"体力",mana:"魔力",knowledge:"学识",insight:"洞察",charm:"魅力",courage:"胆识",fame:"名气",points:"学院分"};

/* 每条委托的现场分镜。travel 走地图或步行进场景都算；interact 必须点现场物件。 */
const QUESTS={
  finn:[
    {id:"f1",name:"球场上的空扫帚",desc:"奥利弗托你顺路去魁地奇球场，把滚出场的鬼飞球捡回来交给他。",
     steps:[
      {type:"travel",place:"quidditch",text:"暮色落到球门柱上，奥利弗还在半空来回折返。你沿着场边走过去，草皮上散着几颗滚出界的鬼飞球。"},
      {type:"interact",place:"quidditch",tag:"bludger",text:"弯腰捡起那颗还在轻轻打转的鬼飞球，把它抛回奥利弗手中。"}
     ],reward:{gold:6,relation:3,stats:{courage:1}}},
    {id:"f2",name:"扫帚的保养日",desc:"再和奥利弗聊一次，听他讲扫帚的故事。",
     steps:[
      {type:"talk",who:"finn",text:"长凳边的木屑还是新的。奥利弗拿着小木锉刀，等有人坐下来听他把话说完。"},
      {type:"interact",place:"quidditch",tag:"broom",text:"接过那块磨砂绒布，顺着尾枝的木纹一寸寸擦过去。"}
     ],reward:{gold:8,relation:4,stats:{energy:6}}}
  ],
  ivia:[
    {id:"i1",name:"会动的书页",desc:"去图书馆一趟，看看那本会动的薄册。",
     steps:[
      {type:"travel",place:"library",text:"第三排最角落，那本没有封皮的灰色薄册正自己翻动纸页。"},
      {type:"interact",place:"library",tag:"book",text:"按住抖动的纸页，把里头的拉丁文批注和路线箭头记住。"}
     ],reward:{gold:5,relation:3,stats:{knowledge:2}}},
    {id:"i2",name:"夹页里的传闻",desc:"在城堡里调查一条传闻，回来和艾薇对笔记。",
     steps:[
      {type:"rumor",text:"夹页上那条『午夜铜镜会哼曲子』的传闻还打着问号。城堡里总有人知道它究竟是什么。"},
      {type:"interact",place:"library",tag:"rumorNote",text:"把查到的情形说给艾薇听，两页笔记终于能对上了。"}
     ],reward:{gold:9,relation:3,stats:{insight:2}}}
  ],
  luca:[
    {id:"l1",name:"画像走廊的口信",desc:"去画像走廊走一趟，替卢卡留意最东边那幅空画框。",
     steps:[
      {type:"travel",place:"corridor",text:"最东边那幅画框空着，木缝里像卡着什么细小的东西。"},
      {type:"interact",place:"corridor",tag:"frame",text:"替卢卡摸一摸画框左下角的木缝，再问问隔壁画像。"}
     ],reward:{gold:6,relation:3,stats:{charm:1}}},
    {id:"l2",name:"走廊里的秘密",desc:"在城堡里发现一处隐藏细节，回来向卢卡交差。",
     steps:[
      {type:"discover",text:"城堡的墙砖与石像底座下，藏着连高年级都没摸透的暗记。"},
      {type:"interact",place:"corridor",tag:"secret",text:"把那处暗记的位置与奇特之处讲给卢卡听。"}
     ],reward:{gold:10,relation:4,stats:{knowledge:2}}}
  ],
  nina:[
    {id:"n1",name:"温室里的新芽",desc:"去温室看看妮娜说的那株会唱歌的植物。",
     steps:[
      {type:"travel",place:"greenhouse",text:"三号温室里，紫叶新芽的顶端花苞正微微发颤。"},
      {type:"interact",place:"greenhouse",tag:"sprout",text:"对着新芽哼一小段调子，再替它喷一层细水雾。"}
     ],reward:{gold:5,relation:3,stats:{knowledge:1}}},
    {id:"n2",name:"给盆栽换盆",desc:"认真上一堂课，再去向妮娜汇报，帮紫叶植物换盆。",
     steps:[
      {type:"class",text:"陶盆已经撑裂了。换盆要用到刚在课上练稳的基础咒与手势。"},
      {type:"interact",place:"greenhouse",tag:"repot",text:"双手托住细根，把新芽稳稳移进大陶盆。"}
     ],reward:{gold:8,relation:4,stats:{mana:4}}}
  ],
  portrait:[
    {id:"p1",name:"三英寸的画框",desc:"画像骑士托你去画像走廊扶正他那幅歪了三英寸的画框。",
     steps:[
      {type:"travel",place:"corridor",text:"镀金画框朝右斜着，胖骑士正死命攥着长矛撑住边框。"},
      {type:"interact",place:"corridor",tag:"crooked",text:"托住沉重画框底部，把它推回墙钉里。"}
     ],reward:{gold:5,relation:2,stats:{charm:2}}},
    {id:"p2",name:"骑士的老朋友",desc:"再和画像骑士聊一次，听他讲老朋友的故事。",
     steps:[
      {type:"talk",who:"portrait",text:"走廊难得安静，骑士靠在画里的石墙边擦一把旧剑。"},
      {type:"interact",place:"corridor",tag:"oldSword",text:"在冰凉的石栏杆边坐下来，听他讲几百年前的老朋友。"}
     ],reward:{gold:8,relation:3,stats:{courage:1}}}
  ],
  pipsqueak:[
    {id:"k1",name:"主楼梯的恶作剧",desc:"去主楼梯看看皮皮鬼又藏了什么。",
     steps:[
      {type:"travel",place:"staircase",text:"主楼梯刚擦亮的扶手在暗处反光，第七级台阶下面不太对劲。"},
      {type:"interact",place:"staircase",tag:"glue",text:"看清藏在阴影里的黏胶袋，赶在别人踩上去前清掉它。"}
     ],reward:{gold:4,relation:2,stats:{courage:1}}},
    {id:"k2",name:"楼梯上的脚印",desc:"顺着皮皮鬼的白粉脚印，在城堡里找到一处隐藏细节。",
     steps:[
      {type:"discover",text:"白粉脚印绕过栏杆，最后停在一处连费尔奇都没注意的角落。"},
      {type:"interact",place:"staircase",tag:"chalk",text:"顺着脚印找出那处暗记，当面说给皮皮鬼听。"}
     ],reward:{gold:9,relation:3,stats:{insight:2}}}
  ]
};

/* 现场点坐标：全部按现有场景画布量取，只有对应分镜才显示。 */
const SITE_POS={
  bludger:[350,470],broom:[600,420],book:[680,255],rumorNote:[300,420],
  frame:[830,240],secret:[300,450],sprout:[470,300],repot:[650,420],
  crooked:[500,250],oldSword:[260,340],glue:[480,380],chalk:[720,470]
};
const SITE_LABEL={
  bludger:"滚出界的鬼飞球",broom:"长凳上的扫帚尾枝",book:"会动的灰色薄册",rumorNote:"摊开的调查笔记",
  frame:"最东边的空画框",secret:"石像底座的暗记",sprout:"紫叶新芽",repot:"换盆的大陶盆",
  crooked:"歪了三英寸的画框",oldSword:"骑士的旧剑",glue:"第七级台阶下",chalk:"栏杆边的白粉脚印"
};

function Q_ensure(){
  if(!S)return null;
  if(!S.quests||typeof S.quests!=="object")S.quests={};
  if(!S.quests.active||typeof S.quests.active!=="object")S.quests.active={};
  if(!Array.isArray(S.quests.done))S.quests.done=[];
  if(!S.quests.seen||typeof S.quests.seen!=="object")S.quests.seen={};
  if(!S.quests.story||typeof S.quests.story!=="object")S.quests.story={};
  return S.quests;
}
function Q_doneKey(npcId,q){return npcId+":"+q.id}
function Q_isDone(npcId,q){const st=Q_ensure();return !!st&&st.done.indexOf(Q_doneKey(npcId,q))>=0}
function Q_pick(npcId){
  const pool=QUESTS[npcId]||[];
  for(let i=0;i<pool.length;i++)if(!Q_isDone(npcId,pool[i]))return pool[i];
  return null;
}
function Q_active(npcId){const st=Q_ensure();if(!st)return null;const a=st.active[npcId];return a&&QUESTS[npcId]?QUESTS[npcId].find(q=>q.id===a.id)||null:null}
function Q_progress(npcId){const st=Q_ensure();return st&&st.active[npcId]?Number(st.active[npcId].progress)||0:0}
function Q_story(npcId){const q=Q_active(npcId),st=Q_ensure();return q&&st?(window.HWCommissionTextPack&&window.HWCommissionTextPack.texts[npcId]||[])[QUESTS[npcId].indexOf(q)]||null:null}
function Q_note(tag,text){if(typeof addJournal==="function")addJournal(tag,text)}

/* 把故事文本里的两种应法摆给玩家，选完只记叙述，不写机制说明 */
function Q_openStory(npcId,q){
  const t=Q_story(npcId),opts=t&&t.opts||[];
  let h="<p class='lead'>"+Q_NAME[npcId]+"："+(t&&t.intro?t.intro:q.desc)+"</p>";
  opts.forEach((o,i)=>{h+="<button class='choice' onclick='HWQuests.chooseStory(\""+npcId+"\","+i+")'>"+o.label+"</button>"});
  if(!opts.length)h+="<button class='choice' onclick='HWQuests.chooseStory(\""+npcId+"\",0)'>点点头，接下这件事</button>";
  showModal("接下委托 · "+q.name,h);
}
function Q_chooseStory(npcId,i){
  const st=Q_ensure(),q=Q_active(npcId);if(!st||!q)return false;
  const t=Q_story(npcId),o=t&&t.opts&&t.opts[i],key=Q_doneKey(npcId,q);
  if(st.story[key]!==undefined)return false;
  st.story[key]=i;
  const reply=o&&o.ok?o.ok:"你把这件事记在了心里。";
  Q_note("委托 · "+q.name,Q_NAME[npcId]+"说："+(t&&t.intro?t.intro.replace(/<[^>]+>/g,""):q.desc)+"<br>你答道："+(o?o.label:"我试试看。")+"<br>"+reply);
  const first=q.steps[0],skill=Object.keys(q.reward.stats||{})[0];
  if(skill&&typeof mod==="function")mod(skill,1);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal("接下委托 · "+q.name,"<p class='lead'>"+reply+"</p><p>"+first.text+"</p>");
  return true;
}

function Q_accept(npcId){
  const st=Q_ensure();if(!st||!QUESTS[npcId])return false;
  if(st.active[npcId]){showModal("委托","<p class='lead'>你手边还有"+Q_NAME[npcId]+"托的事，先把这一件做完吧。</p>");return false}
  const q=Q_pick(npcId);
  if(!q){showModal("委托","<p class='lead'>"+Q_NAME[npcId]+"今天没有新事要拜托你。</p>");return false}
  st.active[npcId]={id:q.id,progress:0,day:S.day||1};
  Q_note("委托","接下"+Q_NAME[npcId]+"的委托：" + q.name);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  Q_openStory(npcId,q);
  return true;
}

function Q_matches(q,step,ev){
  if(!q||!step||!ev||step.type!==ev.type)return false;
  if(step.place&&ev.place!==step.place)return false;
  if(step.who&&ev.who!==step.who)return false;
  if(step.tag&&ev.tag!==step.tag)return false;
  return true;
}
function Q_onEvent(ev){
  const st=Q_ensure();if(!st||!ev)return;
  if(!Object.keys(st.active).length)return;
  Object.keys(QUESTS).forEach(npcId=>{
    const a=st.active[npcId],q=Q_active(npcId);if(!a||!q)return;
    const step=q.steps[Number(a.progress)||0];if(!Q_matches(q,step,ev))return;
    const key=(S.day||0)+"|"+q.id+"|"+a.progress+"|"+step.type+"|"+(ev.place||ev.who||ev.tag||"");
    if(st.seen[key])return;
    st.seen[key]=1;
    a.progress=Math.min(q.steps.length,Number(a.progress||0)+1);
    Q_note("委托 · "+q.name,step.text);
  });
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
}
/* 现场物件：走到对应场景点它，才推进这一格 */
function Q_interact(npId,tag){
  const q=Q_active(npId),st=Q_ensure();if(!q||!st)return false;
  const step=q.steps[Number(st.active[npId].progress)||0];
  if(!step||step.type!=="interact"||step.tag!==tag)return false;
  const t=Q_story(npId),opts=t&&t.opts||[];
  let h="<p class='lead'>"+step.text+"</p>";
  opts.forEach((o,i)=>{h+="<button class='choice' onclick='HWQuests.finishInteract(\""+npId+"\",\""+tag+"\","+i+")'>"+o.label+"</button>"});
  if(!opts.length)h+="<button class='choice' onclick='HWQuests.finishInteract(\""+npId+"\",\""+tag+"\",0)'>继续</button>";
  showModal(Q_NAME[npId]+" · "+SITE_LABEL[tag],h);
  return true;
}
function Q_finishInteract(npId,tag,i){
  const q=Q_active(npId),st=Q_ensure();if(!q||!st)return false;
  const step=q.steps[Number(st.active[npId].progress)||0];
  if(!step||step.type!=="interact"||step.tag!==tag)return false;
  const t=Q_story(npId),o=t&&t.opts&&t.opts[i],reply=o&&o.ok?o.ok:"这件事终于有了着落。";
  const key=(S.day||0)+"|"+q.id+"|"+st.active[npId].progress+"|interact|"+tag;
  if(!st.seen[key]){st.seen[key]=1;st.active[npId].progress=Math.min(q.steps.length,Number(st.active[npId].progress)+1)}
  Q_note("委托 · "+q.name,step.text+"<br>"+reply);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal(q.name,"<p class='lead'>"+reply+"</p><p>回去找"+Q_NAME[npId]+"说一声吧。</p>");
  return true;
}

function Q_turnIn(npcId){
  const st=Q_ensure();if(!st||!QUESTS[npcId])return false;
  const a=st.active[npcId],q=Q_active(npcId);
  if(!a||!q){showModal("委托","<p class='lead'>你还没接下"+Q_NAME[npcId]+"托的事。</p>");return false}
  if(Number(a.progress||0)<q.steps.length){
    const step=q.steps[Number(a.progress)||0];
    showModal("还没办好","<p class='lead'>"+step.text+"</p>");
    return false;
  }
  const t=Q_story(npcId);
  delete st.active[npcId];
  const key=Q_doneKey(npcId,q);
  if(st.done.indexOf(key)<0)st.done.push(key);
  const r=q.reward||{},fx=[];
  if(r.gold)fx.push(["加隆","+"+r.gold]);
  Object.keys(r.stats||{}).forEach(k=>{if(STAT_LABEL[k])fx.push([STAT_LABEL[k],(r.stats[k]>=0?"+":"")+r.stats[k]])});
  if(typeof applyFx==="function")applyFx(fx);
  if(r.relation&&S.relations&&S.relations[npcId]!==undefined){
    const before=S.relations[npcId];
    S.relations[npcId]=Math.max(0,Math.min(100,before+r.relation));
    fx.push([Q_NAME[npcId],"+"+r.relation]);
  }
  if(r.clue&&typeof addClue==="function")addClue(r.clue,true);
  Q_note("委托","完成了"+Q_NAME[npcId]+"的委托「"+q.name+"」。"+(t&&t.finish?t.finish:""));
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  showModal("委托完成 · "+q.name,"<p class='lead'>"+(t&&t.finish?t.finish:"你把事情办妥了。")+"</p>"+
    (fx.length?"<p>"+fx.map(f=>f[0]+f[1]).join(" · ")+"</p>":""));
  return true;
}

function Q_statusChips(){
  const st=Q_ensure();if(!st)return "";
  const a=Object.keys(st.active).length,d=st.done.length;
  return "<span class='exp-chip'>委托 · "+a+" 进行中 / "+d+" 已完成</span>";
}
function Q_open(){
  const st=Q_ensure();if(!st){showModal("委托","<p>先开始学年，委托才会出现。</p>");return}
  let h="<p class='lead'>城堡里的人总有些小事要帮忙。接下委托，照他们说的把事办妥，再回去交代一声。</p>";
  const ids=Object.keys(st.active).filter(id=>QUESTS[id]&&Q_active(id));
  h+="<h3 style='font-size:13px;color:#6b3f16;margin:10px 0 6px'>进行中（"+ids.length+"）</h3>";
  if(!ids.length)h+="<p class='small'>还没有接下委托。到顶部「城堡里的人」找人，或点下面的入口。</p>";
  ids.forEach(id=>{
    const q=Q_active(id),p=Q_progress(id),step=q.steps[p];
    h+="<div style='margin:7px 0;padding:8px 10px;border:1px solid rgba(109,74,37,.25);border-radius:3px;background:rgba(255,255,255,.28)'>"+
      "<div style='font-size:12px;color:#3b2b1d'><b>"+q.name+"</b> · "+Q_NAME[id]+"</div>"+
      "<div class='small' style='margin-top:4px'>"+(step?step.text:"去找"+Q_NAME[id]+"交代一声。")+"</div></div>";
  });
  h+="<h3 style='font-size:13px;color:#6b3f16;margin:12px 0 6px'>可接委托</h3>";
  Object.keys(QUESTS).forEach(id=>{
    const q=Q_pick(id);
    if(!q)return;
    const place=(typeof window.HWWorldExpansion!=="undefined"&&window.HWWorldExpansion.whereIs)?window.HWWorldExpansion.whereIs(id):null;
    const pn=place&&SCENES[place]?SCENES[place].name:"城堡里";
    h+="<button class='choice' onclick='HWQuests.findNpc(\""+id+"\")'>"+Q_NAME[id]+" · "+q.name+" <span class='small'>（现在在"+pn+"）</span></button>";
  });
  h+="<p class='small' style='margin-top:10px'>累计完成 "+st.done.length+" / "+Object.keys(QUESTS).reduce((n,id)=>n+QUESTS[id].length,0)+" 件。走过的每一步都会写进日记。</p>";
  showModal("委托 · 城堡里的小事",h);
}
function Q_findNpc(id){
  if(typeof window.HWWorldExpansion!=="undefined"&&typeof window.HWWorldExpansion.findPerson==="function"){
    window.HWWorldExpansion.findPerson(id);
  }else showModal("找人","<p class='lead'>先打开城堡地图，再去对应的地点找人。</p>");
}
function Q_appendTalk(id){
  if(!QUESTS[id])return;
  const box=document.getElementById("modalContent");if(!box)return;
  const old=document.getElementById("questTalkHook");if(old)old.remove();
  const wrap=document.createElement("div");wrap.id="questTalkHook";wrap.style.marginTop="10px";
  const q=Q_active(id),st=Q_ensure();
  if(q){
    const step=q.steps[Q_progress(id)];
    wrap.innerHTML=Q_progress(id)>=q.steps.length
      ? "<button class='choice' onclick='HWQuests.turnIn(\""+id+"\")'>把事情告诉"+Q_NAME[id]+"</button>"
      : "<div class='small' style='color:#6b5740'>"+(step?step.text:"")+"</div>";
  }else{
    const avail=Q_pick(id);
    if(avail&&st&&st.story[Q_doneKey(id,avail)]===undefined)wrap.innerHTML="<button class='choice' onclick='HWQuests.accept(\""+id+"\")'>✦ 接下委托 · "+avail.name+"</button>";
  }
  if(wrap.innerHTML)box.appendChild(wrap);
}
function Q_bindNav(){
  const ref=document.getElementById("worldMapNavButton");
  if(!ref||document.getElementById("questNavButton"))return;
  const b=document.createElement("button");
  b.id="questNavButton";b.className="btn ghost sm";b.textContent="委托";
  b.onclick=Q_open;
  ref.insertAdjacentElement("afterend",b);
}
function Q_wrapNpcTalk(){
  if(typeof window.npcTalk!=="function"||window.npcTalk.__hwQuest)return;
  const old=window.npcTalk;
  const wrapped=function(){
    const r=old.apply(this,arguments);
    if(arguments[0]&&QUESTS[arguments[0]])Q_onEvent({type:"talk",who:arguments[0]});
    try{Q_appendTalk(arguments[0])}catch(e){HWSoft.warn("quest-system",e)}
    return r;
  };
  HWHooks.chain("npcTalk",wrapped,"hwQuest");
}
/* 走进场景也完成 travel 分镜：地图点与步行出口都不会漏 */
function Q_wrapScene(){
  if(typeof window.changeScene!=="function"||window.changeScene.__hwQuestScene)return;
  const old=window.changeScene;
  const w=function(id){const r=old.apply(this,arguments);if(r===false)return r;try{Q_onEvent({type:"travel",place:id})}catch(e){HWSoft.warn("quest-scene",e)}return r};
  w.__hwQuestScene=true;HWHooks.chain("changeScene",w,"hwQuestScene");
}
function Q_installSites(){
  if(typeof SCENES==="undefined")return;
  Object.keys(QUESTS).forEach(npcId=>QUESTS[npcId].forEach(q=>q.steps.forEach((step,i)=>{
    if(step.type!=="interact"||!SITE_POS[step.tag]||typeof SCENES[step.place]==="undefined")return;
    const sc=SCENES[step.place];const key="quest:"+q.id+":"+step.tag;
    if(sc.spots.some(s=>s.__hwQuestSite===key))return;
    const p=SITE_POS[step.tag];
    sc.spots.push({x:p[0],y:p[1],r:34,icon:"✦",label:SITE_LABEL[step.tag],__hwQuestSite:key,
      show:()=>{const st=Q_ensure(),a=st&&st.active[npcId];return !!(a&&a.id===q.id&&a.progress===i)},
      fn:()=>Q_interact(npcId,step.tag)});
  })));
}
Q_wrapNpcTalk();Q_wrapScene();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){Q_bindNav();Q_installSites()});
else{Q_bindNav();Q_installSites()}

window.HWQuests={
  definitions:QUESTS,names:Q_NAME,sites:SITE_POS,siteLabels:SITE_LABEL,
  ensure:Q_ensure,open:Q_open,accept:Q_accept,turnIn:Q_turnIn,findNpc:Q_findNpc,
  onEvent:Q_onEvent,interact:Q_interact,finishInteract:Q_finishInteract,
  chooseStory:Q_chooseStory,statusChips:Q_statusChips,active:Q_active,progress:Q_progress,pick:Q_pick,
  test:function(){
    const total=Object.keys(QUESTS).length*2;
    const shaped=Object.keys(QUESTS).every(id=>QUESTS[id].length===2&&QUESTS[id].every(q=>
      q.id&&q.name&&q.steps.length>=2&&q.steps.every(s=>s.text&&s.type)&&q.reward&&q.reward.gold>0));
    return total===12&&shaped&&typeof Q_open==="function"&&!!document.getElementById("questNavButton")&&
      Object.keys(SITE_POS).length===12;
  }
};
})();
