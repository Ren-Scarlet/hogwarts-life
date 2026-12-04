/* Hogwarts Life · 成就系统 / 图鉴完成度（纯增量）
 * 1) 基于真实存档状态判定成就：学年、课程、线索、信物、好感、卡牌、决斗、节庆。
 * 2) 徽章墙展示进度与完成度；图鉴完成度按 HWCardLibrary 统计。
 * 只写 S.flags.hwAchievements（自动判定与领取状态），不改任何属性、奖励与既有流程。
 */
(function(){
"use strict";
if(window.__hwAchLoaded)return;
window.__hwAchLoaded=true;

function st(){return typeof S!=="undefined"&&S?S:(window.S||null)}
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function ensure(){
  const s=st();if(!s)return null;
  if(!s.flags||typeof s.flags!=="object"||Array.isArray(s.flags))s.flags={};
  if(!s.flags.hwAchievements||typeof s.flags.hwAchievements!=="object"||Array.isArray(s.flags.hwAchievements))s.flags.hwAchievements={};
  return s;
}
function flag(k){const s=st();return !!(s&&s.flags&&s.flags[k])}
function stat(k){const s=st();return Number(s&&s.stats&&s.stats[k]||0)}
function rel(id){const s=st();return Number(s&&s.relations&&s.relations[id]||0)}
function cards(){const s=st();return Array.isArray(s&&s.cards)?s.cards:[]}
function collection(){const s=st();return (s&&s.flags&&Array.isArray(s.flags.cardCollection))?s.flags.cardCollection:[]}
function relics(){const s=st();return (s&&s.flags&&Array.isArray(s.flags.relics))?s.flags.relics:[]}
function clues(){const s=st();return Array.isArray(s&&s.clues)?s.clues:[]}

/* 成就定义：check() 只读真实状态，不产生副作用 */
const ACHIEVEMENTS=[
 {id:"first_day",n:"第一天",i:"🌅",d:"完成分院，正式开始霍格沃茨生活",check:s=>!!(s&&s.house&&s.chapter>=5)},
 {id:"bookworm",n:"书页常客",i:"◈",d:"学识达到 30",check:()=>stat("knowledge")>=30},
 {id:"spellbook",n:"咒语入门",i:"✦",d:"咒语书里有 5 个咒式",check:()=>cards().length>=5},
 {id:"duelist",n:"决斗台上",i:"⚔",d:"赢下第一场决斗",check:()=>((st()||{}).duels||0)>=1},
 {id:"veteran",n:"身经百战",i:"🛡",d:"赢下 5 场决斗",check:()=>((st()||{}).duels||0)>=5},
 {id:"brewmaster",n:"坩埚稳手",i:"⚗",d:"调制成功 3 种药剂",check:()=>Object.keys((st()||{}).potionBook||{}).filter(k=>Number(((st()||{}).potionBook||{})[k])>0).length>=3},
 {id:"flyer",n:"追风者",i:"⚡",d:"完成一次魁地奇奖励",check:()=>!!((st()||{}).once||{})[((st()||{}).day||1)+"-quidditch-reward"]||Object.keys((st()||{}).once||{}).some(k=>k.indexOf("quidditch")>=0)},
 {id:"collector10",n:"卡片收藏家",i:"🃏",d:"收集 10 张咒语卡",check:()=>collection().length>=10},
 {id:"collector30",n:"图鉴学者",i:"📖",d:"收集 30 张咒语卡",check:()=>collection().length>=30},
 {id:"friend30",n:"知心朋友",i:"❀",d:"任一角色好感达到 30",check:()=>Object.keys((st()||{}).relations||{}).some(id=>rel(id)>=30)},
 {id:"bond10",n:"深情羁绊",i:"♡",d:"与一位角色好感达到 60",check:()=>Object.keys((st()||{}).relations||{}).some(id=>rel(id)>=60)},
 {id:"secretkeeper",n:"守密的人",i:"🤐",d:"替一位伙伴守住秘密",check:()=>window.HWEcho&&window.HWEcho.secretCount()>=1},
 {id:"social",n:"众星捧月",i:"✨",d:"与 4 位角色好感都达到 25",check:()=>Object.keys((st()||{}).relations||{}).filter(id=>rel(id)>=25).length>=4},
 {id:"clue5",n:"蛛丝马迹",i:"🔍",d:"记下 5 条线索",check:()=>clues().length>=5},
 {id:"relic3",n:"信物持有者",i:"🗝",d:"取得 3 枚创始人信物",check:()=>relics().length>=3},
 {id:"relic6",n:"六枚归一",i:"🏛",d:"集齐六枚创始人信物",check:()=>relics().length>=6},
 {id:"explorer",n:"城堡探索者",i:"➤",d:"发现 3 处咒语探索点",check:()=>{const f=(st()||{}).flags||{};return Object.keys(f).filter(k=>k.indexOf("spellSpot")>=0&&f[k]).length>=3}},
 {id:"festival",n:"记得的人",i:"🎂",d:"参与一次节庆或生日对话",check:()=>Object.keys(((st()||{}).flags||{}).echoNoticed||{}).length>=1},
 {id:"weekly",n:"周周有新意",i:"📅",d:"完成一次每周挑战",check:()=>Object.keys(((st()||{}).flags||{}).hwPlan&&((st()||{}).flags.hwPlan.rewarded)||{}).length>=1},
 {id:"house120",n:"学院之光",i:"🏆",d:"学院分达到 120",check:()=>stat("points")>=120},
 {id:"year2",n:"第二年",i:"🗓",d:"升入第二学年",check:()=>Number((st()||{}).year||1)>=2},
 {id:"graduate",n:"毕业",i:"🎓",d:"完成星穹核心终章",check:()=>!!((st()||{}).flags||{}).sagaEnding}
];
function unlocked(id){
  const a=ACHIEVEMENTS.find(x=>x.id===id);if(!a)return false;
  const s=st();if(!s)return false;
  const rec=s.flags.hwAchievements[id];
  if(rec&&rec.unlocked)return true;
  let ok=false;try{ok=!!a.check(s)}catch(e){ok=false}
  if(ok){
    s.flags.hwAchievements[id]={unlocked:true,day:s.day||1,year:s.year||1};
    if(typeof addJournal==="function")addJournal("成就","解锁成就「"+a.n+"」 · "+a.d);
    if(typeof toast==="function")toast("🏅 成就解锁 · "+a.n);
  }
  return ok;
}
function scan(){
  const s=ensure();if(!s||!s.house)return 0;
  let n=0;ACHIEVEMENTS.forEach(a=>{if(unlocked(a.id))n++});
  if(typeof saveGame==="function")saveGame();
  return n;
}
/* 在常见结算节点自动扫描：渲染 HUD 时轻量检查（不递归渲染） */
function installScan(){
  if(typeof window.renderHUD!=="function"||window.renderHUD.__hwAch)return;
  const old=window.renderHUD;
  function wrapped(){
    const r=old.apply(this,arguments);
    if(typeof S!=="undefined"&&S&&S.house&&S.year){try{scan()}catch(e){HWSoft.warn("achievement-system",e)}}
    return r;
  }
  Object.keys(old).forEach(k=>{try{wrapped[k]=old[k]}catch(e){HWSoft.warn("achievement-system",e)}});
  HWHooks.chain("renderHUD",wrapped,"hwAch");
}
function collectionStats(){
  const lib=window.HWCardLibrary&&window.HWCardLibrary.all||[];
  const owned=collection();
  return {total:lib.length,owned:owned.length,pct:lib.length?Math.round(owned.length/lib.length*100):0};
}
function openAchievements(){
  const s=st();if(!s){if(window.showModal)window.showModal("成就","<p class='lead'>先开始游戏吧。</p>");return}
  scan();
  const cs=collectionStats(),done=ACHIEVEMENTS.filter(a=>unlocked(a.id)).length;
  let html="<p class='lead'>成就不是目标，是这一路留下的脚印。你已经收集了 <b>"+done+" / "+ACHIEVEMENTS.length+"</b> 枚徽章。</p>";
  html+="<div class='rule'></div><div style='display:flex;justify-content:space-between;font-size:11px'><b>图鉴完成度</b><span>"+cs.owned+" / "+cs.total+" · "+cs.pct+"%</span></div>"+
    "<div class='mag-bar' style='height:8px;margin:7px 0 4px'><i style='width:"+cs.pct+"%'></i></div>"+
    "<p class='small' style='opacity:.75'>咒语卡图鉴 · 课堂、探索、决斗与活动都能收集</p><div class='rule'></div>";
  html+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(215px,1fr));gap:8px'>";
  ACHIEVEMENTS.forEach(a=>{
    const got=unlocked(a.id),rec=s.flags.hwAchievements[a.id];
    html+="<div style='border:1px solid "+(got?"#c9a227":"var(--line)")+";background:"+(got?"rgba(201,162,39,.10)":"rgba(255,255,255,.16)")+";border-radius:4px;padding:9px;opacity:"+(got?1:.78)+"'>"+
      "<div style='font-size:18px;line-height:1'>"+(got?a.i:"🔒")+"</div>"+
      "<div style='font-size:12px;color:var(--ink);margin:5px 0 2px'><b>"+esc(a.n)+"</b></div>"+
      "<div class='small' style='opacity:.8'>"+esc(a.d)+"</div>"+
      (got&&rec?"<div class='small' style='margin-top:5px;color:#8a5a2b'>第"+rec.year+"学年 · 第"+rec.day+"天达成</div>":"")+"</div>";
  });
  html+="</div><p class='small' style='margin-top:10px;opacity:.7'>成就基于真实存档自动判定，不需要手动领取；时装系统里的「枕头大战」仍按学院分 120 独立解锁。</p>";
  if(window.showModal)window.showModal("成就 · 徽章墙",html);
}

function bindNav(){
  const anchor=document.getElementById("bondNavButton");
  if(!anchor||document.getElementById("achNavButton"))return;
  const b=document.createElement("button");
  b.className="btn ghost sm";b.id="achNavButton";b.textContent="成就";
  b.setAttribute("onclick","openAchievements()");
  anchor.insertAdjacentElement("afterend",b);
}

installScan();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bindNav);else bindNav();

window.HWAchievements={
  definitions:ACHIEVEMENTS,unlocked:unlocked,scan:scan,collectionStats:collectionStats,open:openAchievements,
  test:function(){
    return ACHIEVEMENTS.length===22&&typeof openAchievements==="function"&&
      !!window.renderHUD&&!!window.renderHUD.__hwAch;
  }
};
window.openAchievements=openAchievements;
})();
