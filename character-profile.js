/* Hogwarts Life · 角色档案增强层
 * 解决三套属性名（创建五维 / 面板 / 检定traits）不一致造成的困惑，
 * 把身份、五维、检定对照、资源、装备、咒语、好友、线索汇于一处。
 * 快捷键 C / P 打开；原顶部「档案」按钮沿用。纯包装增量。
 */
(function(){
"use strict";
if(window.__hwProfileLoaded)return;
window.__hwProfileLoaded=true;

/* 检定属性 → 核心五维的换算关系（与 character-system.js 保持一致） */
const PF_TRAIT_MAP=[
  {trait:"physique",name:"体魄",from:"胆识",key:"courage",note:"奔跑、追抓、力量类检定"},
  {trait:"magic",name:"魔力亲和",from:"魔咒",key:"magic",note:"施咒、魔力控制类检定"},
  {trait:"intellect",name:"智识",from:"学识 + 洞察",key:"knowledge",note:"观察、记忆、推理类检定"},
  {trait:"charm",name:"魅力",from:"交际",key:"charm",note:"说服、交涉、待人接物类检定"},
  {trait:"courage",name:"勇气",from:"胆识",key:"courage",note:"直面恐惧、冒险类检定"}
];
const PF_STATS=[
  ["magic","魔咒","✦","魔力亲和"],["knowledge","学识","◈","智识"],["insight","洞察","◐","智识"],["charm","交际","❀","魅力"],["courage","胆识","⚔","勇气 / 体魄"]
];
const PF_RESOURCE=[["energy","体力","⚡"],["mana","魔力","✧"],["points","学院分","✪"],["fame","名气","★"]];

function PF_num(v){const n=Number(v);return Number.isFinite(n)?n:0}
function PF_esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
/* 天赋悬停说明：名字 + 实际加成的五维 */
function PF_talentHtml(raw){
 const names=String(raw||"").split(/\s*\/\s*/).filter(Boolean);
 if(!names.length)return "无";
 return names.map(function(n){
  const info=window.HWCharacter&&window.HWCharacter.talentInfo?window.HWCharacter.talentInfo(n):null;
  return "<span class='pf-talent'"+(info?" title='"+PF_esc(info.tip)+"'":"")+">"+PF_esc(n)+(info?" <span class='pf-talent-i'>ⓘ</span>":"")+"</span>";
 }).join(" / ");
}
function PF_ensure(){
  if(!S)return;
  if(!S.traits||typeof S.traits!=="object")S.traits={};
  /* 旧存档可能缺 traits：按五维补齐，不覆盖已存在的值 */
  const t=S.traits,m=PF_num(S.stats.magic),k=PF_num(S.stats.knowledge),i=PF_num(S.stats.insight),c=PF_num(S.stats.charm),v=PF_num(S.stats.courage);
  if(t.physique===undefined)t.physique=6+v;
  if(t.magic===undefined)t.magic=6+m;
  if(t.intellect===undefined)t.intellect=6+Math.round((k+i)/2);
  if(t.charm===undefined)t.charm=6+c;
  if(t.courage===undefined)t.courage=6+v;
  /* 老存档缺五维字段时补 0，避免显示 NaN */
  PF_STATS.forEach(d=>{if(S.stats[d[0]]===undefined)S.stats[d[0]]=0});
  ["fame"].forEach(k2=>{if(S.stats[k2]===undefined)S.stats[k2]=0});
}

function PF_bar(label,icon,val,max){
  const pct=Math.max(0,Math.min(100,Math.round(PF_num(val)/(max||100)*100)));
  return "<div style='margin:7px 0'><div style='display:flex;justify-content:space-between;font-size:12px;color:#3b2b1d'><span>"+icon+" "+label+"</span><span style='color:#6b3f16;font-weight:bold'>"+PF_num(val)+"</span></div><div style='height:6px;border-radius:3px;background:rgba(59,43,29,.18);overflow:hidden;margin-top:3px'><i style='display:block;height:100%;width:"+pct+"%;background:linear-gradient(90deg,#7f2f28,#c9a227)'></i></div></div>";
}

const PF_AVATARS=["A","B","C"];
function PF_avatarChoice(){return PF_AVATARS.indexOf(S.avatar)===-1?"A":S.avatar}
function PF_setAvatar(k){
  if(PF_AVATARS.indexOf(k)===-1)return;
  S.avatar=k;
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  if(typeof toast==="function")toast("已切换形象 · "+k);
  if(typeof modalOpen!=="undefined"&&modalOpen&&typeof showModal==="function")PF_open();
}
function PF_portraitHtml(){
  /* 时装系统接入：有立绘时优先用玩家选中的造型图 */
  if(window.HWCostume&&typeof window.HWCostume.portraitHtml==="function")return window.HWCostume.portraitHtml();
  const k=PF_avatarChoice();
  let h="<div class='pf-portrait'>";
  h+="<img src='assets/ui/avatar_"+k+".png' alt='玩家半身立绘 "+k+"' title='点击查看原图' style='cursor:zoom-in' onclick='window.open(this.src,\"_blank\")'>";
  h+="<div class='pf-portrait-pick'>";
  PF_AVATARS.forEach(x=>{h+="<button class='pf-pick"+(x===k?" on":"")+"' onclick='HWCharacterProfile.setAvatar(\""+x+"\")' title='切换形象 "+x+"'>"+x+"</button>"});
  h+="</div></div>";
  return h;
}

function PF_identity(){
  const o=S.origin||{},house=S.house?HOUSES[S.house]:"";
  const wand=(window.HWCharacter&&window.HWCharacter.wands)||(typeof WANDS!=="undefined"?WANDS:[]);
  const wObj=wand.find(x=>x.id===S.wand)||null;
  const wandName=wObj?(wObj.name||wObj.wood+" · "+wObj.core):(S.wandName||"尚未匹配");
  const petMap={owl:"雪枭",cat:"姜黄猫",toad:"蟾蜍"};
  let h="<div class='pf-grid'>";
  h+="<div><span class='pf-k'>学院</span><span class='pf-v'>"+(house?house.name+" · "+house.animal:"尚未分院")+"</span></div>";
  h+="<div><span class='pf-k'>血统</span><span class='pf-v'>"+(o.bloodline||"未记录")+"</span></div>";
  h+="<div><span class='pf-k'>家境</span><span class='pf-v'>"+(o.family||"未记录")+"</span></div>";
  h+="<div><span class='pf-k'>天赋</span><span class='pf-v'>"+PF_talentHtml(o.talent)+"</span></div>";
  h+="<div><span class='pf-k'>魔杖</span><span class='pf-v'>"+wandName+"</span></div>";
  h+="<div><span class='pf-k'>宠物</span><span class='pf-v'>"+(petMap[S.pet]||(S.pet||"无"))+"</span></div>";
  h+="<div><span class='pf-k'>学年 / 天数</span><span class='pf-v'>第 "+(S.year||1)+" 学年 · 第 "+S.day+" 天</span></div>";
  h+="<div><span class='pf-k'>加隆</span><span class='pf-v'>"+PF_num(S.gold)+"</span></div>";
  h+="</div>";
  return h;
}

function PF_stats(){
  let h="<p class='small' style='opacity:.75'>这是捏人时随机生成的<b>核心五维</b>（每项 2–8 起，叠加血统与天赋）。它决定你在各处的成长。</p>";
  h+="<div class='pf-grid'>";
  PF_STATS.forEach(d=>{h+="<div>"+PF_bar(d[1]+"（"+d[0]+"）",d[2],S.stats[d[0]],10)+"</div>"});
  h+="</div>";
  h+="<p class='small' style='margin-top:8px;opacity:.7'>资源条：体力影响行动，魔力用于施法与决斗，学院分与名气随表现积累。</p>";
  h+="<div class='pf-grid'>";
  PF_RESOURCE.forEach(d=>{h+="<div>"+PF_bar(d[1],d[2],S.stats[d[0]],d[0]==="points"?999:100)+"</div>"});
  h+="</div>";
  return h;
}

function PF_traits(){
  let h="<p class='lead'>检定时看到的属性，其实是核心五维换算出来的另一套名字。这里把两套对上号：</p>";
  h+="<div style='overflow:hidden;border:1px solid var(--line);border-radius:4px;margin-top:8px'>";
  h+="<div class='pf-th'><span>检定里的名字</span><span>对应核心五维</span><span>当前值</span><span>用在哪</span></div>";
  PF_TRAIT_MAP.forEach(m=>{
    h+="<div class='pf-tr'><span><b>"+m.name+"</b><br><span class='small opacity'>"+m.trait+"</span></span>"+
       "<span>"+m.from+"</span><span style='color:#7a4a12;font-weight:bold'>"+PF_num(S.traits[m.trait])+"</span><span class='small'>"+m.note+"</span></div>";
  });
  h+="</div>";
  h+="<p class='small' style='margin-top:10px;opacity:.75'>举例：某个选项写着「<b>魅力</b>检定 DC 12」，用的就是这里的<b>魅力值</b>，它来自你的核心五维「<b>交际</b>」。检定采用 D20 + 属性调整值；面板不再把这两套名字混着显示。</p>";
  return h;
}

function PF_gear(){
  const ck=[["魔杖",!!S.wand],["长袍",S.robe],["课本",S.books],["宠物（可选）",!!S.pet]];
  let h="<p class='small' style='opacity:.75'>随身装备：</p><div class='pf-grid'>";
  ck.forEach(c=>{h+="<div><span class='pf-k'>"+c[0]+"</span><span class='pf-v' style='color:"+(c[1]?"#3a7a4a":"#a03b2f")+"'>"+(c[1]?"✓ 已备好":"未购买")+"</span></div>"});
  h+="</div>";
  const items=(Array.isArray(S.items)?S.items:[]).reduce((m,x)=>{m[x]=(m[x]||0)+1;return m},{});
  h+="<p class='small' style='margin-top:10px;color:#7a4a12;font-weight:bold'>随身物品（"+Object.keys(items).length+" 种）</p>";
  h+="<div class='pf-tags'>"+(Object.keys(items).length?Object.keys(items).map(n=>"<span class='pf-tag'>"+n+(items[n]>1?" ×"+items[n]:"")+"</span>").join(""):"<span class='small'>空空如也</span>")+"</div>";
  return h;
}

function PF_spells(){
  const owned=(Array.isArray(S.cards)?S.cards:[]).slice();
  let h="<p class='small' style='opacity:.75'>上课、推进主线、赢下决斗会解锁咒语卡，决斗时可打出。共掌握 <b>"+owned.length+"</b> 个。</p>";
  h+="<div class='pf-tags'>";
  owned.forEach(id=>{const c=CARDS[id];h+=c?"<span class='pf-tag' title='"+String(c.d||"").replace(/'/g,"")+"'>"+c.n+"</span>":""});
  h+="</div>";
  h+="<p class='small' style='margin-top:10px'><button class='btn ghost sm' onclick='closeModal();openSpellbook()'>查看咒语书详情 →</button></p>";
  return h;
}

function PF_relations(){
  const list=(typeof FRIENDS!=="undefined"?FRIENDS:[]).map(f=>({name:f.name,v:PF_num(S.relations[f.id]),init:f.init}));
  list.sort((a,b)=>b.v-a.v);
  let h="<p class='small' style='opacity:.75'>好感度到 25 会出现伙伴卡，部分隐藏发现也需要足够好感。</p>";
  h+="<div style='margin-top:8px'>";
  h+=list.length?list.map(f=>PF_bar(f.name,f.init||"♡",f.v,100)).join(""):"<span class='small'>还没有结识的朋友。</span>";
  h+="</div>";
  h+="<p class='small' style='margin-top:8px'><button class='btn ghost sm' onclick='closeModal();openBondBook&&openBondBook()'>查看羁绊手记 →</button></p>";
  return h;
}

function PF_clues(){
  const got=Array.isArray(S.clues)?S.clues:[],all=(typeof CLUES!=="undefined")?CLUES:{};
  let h="<p class='small' style='opacity:.75'>已找到 "+got.length+" / "+Object.keys(all).length+" 条线索。</p><div class='pf-tags'>";
  got.forEach(id=>{const c=all[id];const nm=(c&&c.n)||(typeof window.clueName==="function"?window.clueName(id):id);h+="<span class='pf-tag'>"+nm+"</span>"});
  if(!got.length)h+="<span class='small'>还没有发现线索，去图书馆和城堡里多看看。</span>";
  h+="</div>";
  return h;
}

function PF_open(){
  PF_ensure();
  const secs=[
    ["身份",PF_identity],["五维与资源",PF_stats],["检定对照",PF_traits],["装备与物品",PF_gear],["学会的咒语",PF_spells],["好友",PF_relations],["线索",PF_clues]
  ];
  let h="<div class='pf-top'>"+PF_portraitHtml()+"<div class='pf-top-info'><p class='lead'>"+escHtml(S.name)+" · "+(S.house?HOUSES[S.house].name+"学院":"尚未分院")+" · 入学第 "+S.day+" 天</p><p class='small' style='opacity:.7'>"+(window.HWCostume?"点立绘下方的「换装」挑选造型，解锁与选择会自动保存。":"点立绘下方的 A / B / C 可随时切换形象，选择会自动保存。")+"</p></div></div>";
  secs.forEach((s,i)=>{
    h+="<details class='pf-sec'"+(i<2?" open":"")+"><summary>"+s[0]+"</summary><div class='pf-body'>"+s[1]()+"</div></details>";
  });
  h+="<div class='rule'></div><div style='display:flex;gap:8px;flex-wrap:wrap'><button class='btn ghost sm' onclick='closeModal();openDiary()'>翻开日记 →</button><button class='btn ghost sm' onclick='closeModal();openInventory()'>打开背包 →</button><button class='btn sm' onclick='closeModal()'>关闭（Esc / C）</button></div>";
  showModal("角色档案 · "+S.name,h);
}

/* 侧栏属性：显示完整核心五维，并加一句对照提示 */
function PF_statsHtml(){
  PF_ensure();
  let h="<div style='font-size:11px;color:#6b5740;margin-bottom:5px'>核心五维 · <span style='opacity:.7'>括号为检定名</span></div>";
  PF_STATS.forEach(d=>{
    /* 核心五维真实上限是 100（与体力/魔力一致），按数值本身作百分比，10 点不再是满条 */
    h+="<div class='mag-stat'><div class='lbl'><span>"+d[2]+" "+d[1]+" <span style='opacity:.5;font-size:10px'>("+d[3]+")</span></span><span>"+PF_num(S.stats[d[0]])+"</span></div><div class='mag-bar'><i style='width:"+Math.min(100,PF_num(S.stats[d[0]]))+"%'></i></div></div>";
  });
  h+="<div style='font-size:11px;color:#6b5740;margin:8px 0 5px'>状态</div>";
  [["energy","体力","⚡"],["mana","魔力","✧"]].forEach(d=>{
    h+="<div class='mag-stat'><div class='lbl'><span>"+d[2]+" "+d[1]+"</span><span>"+PF_num(S.stats[d[0]])+"</span></div><div class='mag-bar'><i style='width:"+Math.min(100,PF_num(S.stats[d[0]]))+"%'></i></div></div>";
  });
  return h;
}

/* 注入样式 */
function PF_style(){
  if(document.getElementById("pfStyle"))return;
  const s=document.createElement("style");s.id="pfStyle";
  s.textContent=
   ".pf-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:4px 14px}"+
   ".pf-top{display:flex;gap:14px;align-items:flex-start;margin-bottom:10px}"+
   ".pf-top-info{flex:1;min-width:0}"+
   ".pf-portrait{flex:0 0 220px;text-align:center}"+
   ".pf-portrait img{width:220px;height:340px;object-fit:cover;object-position:center 10%;border:1px solid rgba(92,62,28,.5);border-radius:6px;box-shadow:0 5px 16px rgba(40,24,10,.38);background:#241812;display:block}"+
   ".pf-portrait-pick{display:flex;gap:5px;justify-content:center;margin-top:6px}"+
   ".pf-pick{width:30px;height:24px;font:bold 12px Georgia,serif;color:#6b3f16;background:rgba(255,255,255,.45);border:1px solid rgba(109,74,37,.4);border-radius:3px;cursor:pointer}"+
   ".pf-pick.on{background:linear-gradient(180deg,#b8892c,#7c5418);color:#fff4d6;border-color:#7c5418}"+
   ".pf-k{display:inline-block;min-width:64px;color:#6b5740;font-size:11px}"+
   ".pf-v{color:#3b2b1d;font-size:12px;font-weight:bold}"+
   ".pf-talent{cursor:help;border-bottom:1px dotted #a47936;padding-bottom:1px}"+
   ".pf-talent:hover{color:#8a4a16;background:rgba(184,137,43,.14)}"+
   ".pf-talent-i{font-size:10px;opacity:.65}"+
   ".pf-sec{border:1px solid var(--line);border-radius:4px;margin:7px 0;background:rgba(255,255,255,.3);overflow:hidden}"+
   ".pf-sec>summary{cursor:pointer;padding:8px 11px;font-size:13px;font-weight:bold;color:#6b3f16;list-style:none;user-select:none}"+
   ".pf-sec>summary::-webkit-details-marker{display:none}"+
   ".pf-sec>summary:before{content:'▸ ';opacity:.7}"+
   ".pf-sec[open]>summary:before{content:'▾ '}"+
   ".pf-sec>summary:hover{background:rgba(184,137,43,.14)}"+
   ".pf-body{padding:2px 12px 12px;font-size:12px;line-height:1.7;color:#3b2b1d}"+
   ".pf-th,.pf-tr{display:grid;grid-template-columns:1.1fr 1fr .5fr 1.5fr;gap:6px;padding:6px 8px;font-size:11.5px}"+
   ".pf-th{background:rgba(184,137,43,.22);color:#5a3a12;font-weight:bold}"+
   ".pf-tr{border-top:1px dashed var(--line);color:#3b2b1d}"+
   ".pf-tags{display:flex;flex-wrap:wrap;gap:5px;margin-top:6px}"+
   ".pf-tag{display:inline-block;padding:3px 8px;border:1px solid var(--line);border-radius:3px;background:rgba(255,255,255,.5);font-size:11.5px;color:#3b2b1d}"+
   ".opacity{opacity:.72}"+
   "@media(max-width:560px){.pf-th,.pf-tr{grid-template-columns:1fr 1fr .5fr}.pf-th span:last-child,.pf-tr span:last-child{display:none}.pf-top{display:block}.pf-portrait{float:left;width:160px;margin:0 12px 8px 0}.pf-portrait img{width:160px;height:250px}}";
  (document.head||document.body).appendChild(s);
}

/* 接线：覆盖原函数 + 快捷键 */
const PF_oldProfile=window.openProfile;
window.openProfile=function(){try{return PF_open()}catch(e){return PF_oldProfile?PF_oldProfile.apply(this,arguments):undefined}};
if(typeof statsHtml==="function")window.statsHtml=PF_statsHtml;
window.addEventListener("keydown",function(e){
  if(e.key==="Escape")return;
  if(e.ctrlKey||e.altKey||e.metaKey)return;
  if(/^[cCpP]$/.test(e.key)){
    const tag=(document.activeElement&&document.activeElement.tagName)||"";
    if(tag==="INPUT"||tag==="TEXTAREA")return;
    e.preventDefault();
    if(typeof modalOpen!=="undefined"&&modalOpen&&typeof closeModal==="function")closeModal();
    try{PF_open()}catch(err){HWSoft.warn("character-profile",err)}
  }
});

try{PF_style()}catch(e){HWSoft.warn("character-profile",e)}

window.HWCharacterProfile={
  traits:PF_TRAIT_MAP,stats:PF_STATS,ensure:PF_ensure,open:PF_open,statsHtml:PF_statsHtml,
  setAvatar:PF_setAvatar,avatarChoice:PF_avatarChoice,portraitHtml:PF_portraitHtml,
  test:function(){
    if(!S)return false;
    PF_ensure();
    return PF_TRAIT_MAP.length===5&&PF_TRAIT_MAP.every(m=>typeof S.traits[m.trait]==="number")&&PF_STATS.every(d=>typeof S.stats[d[0]]==="number")&&typeof window.openProfile==="function";
  }
};
if(typeof S!=="undefined"&&S){try{if(typeof renderHUD==="function")renderHUD()}catch(e){HWSoft.warn("character-profile",e)}}
})();
