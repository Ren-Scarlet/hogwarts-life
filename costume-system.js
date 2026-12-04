/* Hogwarts Life · 时装 / 玩家立绘系统
 * 8 张立绘按「动作（发型）」命名：4 张盛装捏脸可选，其余 4 张用宝石/委托/成就解锁。
 * 玩家把选中的造型贴进档案；纯增量，不改既有玩法数值。
 */
(function(){
"use strict";
if(window.__hwCostumeLoaded)return;
window.__hwCostumeLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

/* pose=动作，hair=发型；unlock: free / gem / quest / achievement */
const LOOKS=[
 {id:"formal_youth",name:"盛装 · 青春气息",pose:"盛装",hair:"青春气息",src:"pose_formal_youth.jpg",unlock:"free",price:0,
  desc:"金色的发梢被礼堂的烛光照亮，第一次穿上长袍的那份郑重。"},
 {id:"formal_stars",name:"盛装 · 群星絮语",pose:"盛装",hair:"群星絮语",src:"pose_formal_stars.jpg",unlock:"free",price:0,
  desc:"银白卷发像月光落下来，安静得能听见星图翻页的声音。"},
 {id:"formal_sunshine",name:"盛装 · 洒落阳光",pose:"盛装",hair:"洒落阳光",src:"pose_formal_sunshine.jpg",unlock:"free",price:0,
  desc:"把午后的阳光别在发间，走路都带着一点暖意。"},
 {id:"formal_breeze",name:"盛装 · 随性如风",pose:"盛装",hair:"随性如风",src:"pose_formal_breeze.jpg",unlock:"free",price:0,
  desc:"不必刻意打理，风会替你决定今天的形状。"},
 {id:"dust_rose",name:"浮尘 · 玫庭余晖",pose:"浮尘",hair:"玫庭余晖",src:"pose_dust_rose.jpg",unlock:"gem",price:8,
  desc:"玫瑰色的卷发在尘埃里扬起，像花园尽头最后一束光。"},
 {id:"astral_ink",name:"星宿在握 · 墨瀑垂翼",pose:"星宿在握",hair:"墨瀑垂翼",src:"pose_astral_ink.jpg",unlock:"gem",price:12,
  desc:"墨蓝长发垂落，掌心仿佛托着一整片夜空。"},
 {id:"motion_veto",name:"动议禁止 · 课堂举手",pose:"动议禁止",hair:"原图造型",src:"pose_motion_veto.jpg",unlock:"quest",price:0,
  desc:"举起手，把不同意见说清楚。完成一次 NPC 委托后解锁。"},
 {id:"pillow_fight",name:"枕头大战 · 宿舍嬉戏",pose:"枕头大战",hair:"原图造型",src:"pose_pillow_fight.jpg",unlock:"achievement",price:0,
  desc:"宿舍里的枕头大战，是友谊最喧闹的证明。学院分达到 120 解锁。"}
];
const DEFAULTS=LOOKS.filter(x=>x.unlock==="free").map(x=>x.id);

function C_ensure(){
  if(!S)return null;
  if(!S.costume||typeof S.costume!=="object")S.costume={owned:[],active:"formal_youth"};
  if(!Array.isArray(S.costume.owned))S.costume.owned=[];
  DEFAULTS.forEach(id=>{if(S.costume.owned.indexOf(id)<0)S.costume.owned.push(id)});
  if(!LOOKS.some(x=>x.id===S.costume.active))S.costume.active="formal_youth";
  if(S.costume.owned.indexOf(S.costume.active)<0)S.costume.active="formal_youth";
  return S;
}
function C_get(id){return LOOKS.find(x=>x.id===id)||null}
function C_defaults(){return LOOKS.filter(x=>x.unlock==="free")}
function C_current(){C_ensure();return C_get(S.costume.active)||LOOKS[0]}
function C_owned(id){C_ensure();return S.costume.owned.indexOf(id)>=0}
function C_grant(id,why){
  C_ensure();const l=C_get(id);
  if(!l||C_owned(id))return false;
  S.costume.owned.push(id);
  if(typeof addJournal==="function")addJournal("时装","解锁了新造型「"+l.name+"」"+(why?"（"+why+"）":""));
  if(typeof toast==="function")toast("解锁新造型 · "+l.name);
  if(typeof saveGame==="function")saveGame();
  return true;
}
function C_set(id){
  C_ensure();if(!C_owned(id))return false;
  S.costume.active=id;
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  if(typeof toast==="function")toast("已换上 · "+C_get(id).name);
  return true;
}
function C_buy(id){
  C_ensure();const l=C_get(id);
  if(!l)return false;
  if(C_owned(id)){if(typeof toast==="function")toast("已经拥有这个造型");return false}
  if(l.unlock!=="gem"){if(typeof toast==="function")toast("这个造型不能用宝石购买");return false}
  if(!(window.HWGems&&typeof HWGems.spend==="function")||!HWGems.spend(l.price)){
    if(typeof toast==="function")toast("宝石不够，去远征或委托里多找找");return false;
  }
  return C_grant(id,"宝石兑换");
}
function C_portraitHtml(){
  C_ensure();const l=C_current();
  return "<div class='cs-portrait'>"+
    "<img src='"+A(l.src)+"' alt='玩家立绘 "+l.name+"' title='点击查看原图 · "+l.name+"' style='cursor:zoom-in' onclick='window.open(this.src,\"_blank\")'>"+
    "<div class='cs-portrait-cap'>"+l.name+"</div>"+
    "<div class='cs-portrait-pick'><button class='btn ghost sm' onclick='HWCostume.panel()'>换装 / 时装收藏 →</button></div>"+
    "</div>";
}
function C_unlockNote(l){
  if(l.unlock==="free")return "默认拥有";
  if(l.unlock==="gem")return "宝石 "+l.price+" 枚";
  if(l.unlock==="quest")return "完成一次 NPC 委托";
  if(l.unlock==="achievement")return "学院分达到 120";
  return "";
}
function C_panel(){
  C_ensure();if(!S){if(typeof showModal==="function")showModal("时装","先开始学年，才能收集造型。");return}
  const pts=S.stats&&S.stats.points||0;
  let h="<p class='lead'>把喜欢的造型贴进档案。捏脸时选的 4 个发型是默认盛装，其他动作需要宝石、委托或成就解锁。</p>";
  h+="<div class='cs-tip'>当前造型：<b>"+C_current().name+"</b> · 已收集 "+S.costume.owned.length+" / "+LOOKS.length+
     " · 学院分 "+pts+"（枕头大战需 120）</div><div class='cs-grid'>";
  LOOKS.forEach(l=>{
    const own=C_owned(l.id),act=S.costume.active===l.id;
    let btn;
    if(act)btn="<button class='btn sm' disabled>使用中</button>";
    else if(own)btn="<button class='btn sm' onclick='HWCostume.set(\""+l.id+"\")'>换上</button>";
    else if(l.unlock==="gem")btn="<button class='btn sm' onclick='HWCostume.buy(\""+l.id+"\")'><img class='gm-price' src='"+A("gem.png")+"' alt=''> "+l.price+"</button>";
    else btn="<button class='btn ghost sm' disabled>"+(l.unlock==="quest"?"委托解锁":"成就解锁")+"</button>";
    h+="<div class='cs-item"+(act?" on":"")+"'><div class='cs-art'><img src='"+A(l.src)+"' alt='"+l.name+"'></div>"+
      "<div class='cs-body'><b>"+l.name+"</b><div class='cs-tag'>动作 · "+l.pose+" ｜ 发型 · "+l.hair+"</div>"+
      "<div class='small'>"+l.desc+"</div><div class='cs-get'>"+(own?"已收集":"获取："+C_unlockNote(l))+"</div></div>"+
      "<div class='cs-btn'>"+btn+"</div></div>";
  });
  h+="</div><p class='small' style='margin-top:10px'>提示：解锁条件在玩法结算时自动完成，不需要额外操作；宝石可以在顶部「宝石」商店兑换。</p>";
  if(typeof showModal==="function")showModal("时装收藏 · 玩家立绘",h);
  const box=document.querySelector("#modalBg .modal");if(box)box.scrollTop=0;
}
function C_checkAchievement(){
  if(!S)return;
  C_ensure();
  if(!C_owned("pillow_fight")&&(S.stats&&S.stats.points||0)>=120)C_grant("pillow_fight","学院分达到 120");
}
function C_bindNav(){
  if(document.getElementById("costumeNavButton"))return;
  const ref=document.getElementById("gemNavButton")||document.getElementById("worldMapNavButton");
  if(!ref)return;
  const b=document.createElement("button");b.id="costumeNavButton";b.className="btn ghost sm";
  b.textContent="时装";b.title="时装收藏 · 玩家立绘";b.onclick=C_panel;
  ref.insertAdjacentElement("afterend",b);
}
function C_wrapApi(obj,key,fn){
  if(!obj||typeof obj[key]!=="function"||obj[key].__costume)return;
  const old=obj[key];
  const w=function(){const r=old.apply(this,arguments);try{fn(r,arguments)}catch(e){HWSoft.warn("costume-system",e)}return r};
  w.__costume=true;if(window.HWHooks&&typeof window.HWHooks.chainOn==="function")HWHooks.chainOn(obj,key,w,"costume");else obj[key]=w;
}
function C_installUnlocks(){
  /* NPC 委托交付 → 解锁「动议禁止」 */
  if(window.HWQuests&&typeof HWQuests.turnIn==="function"){
    C_wrapApi(window.HWQuests,"turnIn",function(r){if(r!==false)C_grant("motion_veto","完成 NPC 委托")});
  }
  /* 学院分达到阈值 → 解锁「枕头大战」；renderHUD 每次刷新顺带检查 */
  if(typeof window.renderHUD==="function")C_wrapApi(window,"renderHUD",function(){C_checkAchievement()});
}
function C_style(){
  if(document.getElementById("costumeStyle"))return;
  const s=document.createElement("style");s.id="costumeStyle";s.textContent=[
   ".cs-portrait{text-align:center;flex:0 0 220px}",
   ".cs-portrait img{width:220px;height:340px;object-fit:cover;object-position:center 8%;border:1px solid rgba(92,62,28,.5);border-radius:6px;box-shadow:0 5px 16px rgba(40,24,10,.38);background:#241812;display:block}",
   ".cs-portrait-cap{font-size:11px;color:#6b3f16;margin-top:5px;line-height:1.4}",
   ".cs-portrait-pick{margin-top:6px}",
   ".cs-tip{padding:7px 11px;margin-bottom:9px;border:1px solid rgba(109,74,37,.25);border-radius:4px;background:rgba(184,137,43,.12);font-size:12px;color:#4b3520}",
   ".cs-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:8px}",
   ".cs-item{display:flex;gap:9px;padding:8px;border:1px solid rgba(109,74,37,.25);border-radius:5px;background:rgba(255,255,255,.26)}",
   ".cs-item.on{border-color:#8a5f22;background:rgba(184,137,43,.18)}",
   ".cs-art{flex:0 0 78px}.cs-art img{width:78px;height:118px;object-fit:cover;object-position:center 10%;border:1px solid rgba(92,62,28,.4);border-radius:3px;display:block}",
   ".cs-body{flex:1;min-width:0;font-size:12px;color:#3b2b1d;line-height:1.55}",
   ".cs-body b{font-size:13px;color:#5a3a12}.cs-tag{font-size:10.5px;color:#7a6143;margin:2px 0 4px}",
   ".cs-get{font-size:11px;color:#7a4a12;margin-top:4px}",
   ".cs-btn{flex:0 0 auto;align-self:center}",
   ".cc-looks{display:flex;gap:7px;flex-wrap:wrap;margin:8px 0 12px}",
   ".cc-look{width:86px;padding:4px;border:2px solid rgba(109,74,37,.35);border-radius:5px;background:rgba(255,255,255,.4);cursor:pointer;transition:.15s}",
   ".cc-look img{display:block;width:100%;height:104px;object-fit:cover;object-position:center 8%;border-radius:3px}",
   ".cc-look span{display:block;font-size:11px;color:#4b3520;margin-top:3px;text-align:center}",
   ".cc-look:hover{transform:translateY(-2px);border-color:#b8892b}",
   ".cc-look.on{border-color:#8a5f22;box-shadow:0 0 0 2px rgba(184,137,43,.3)}",
   "#creatorPortraitBig{display:block;width:100%;height:230px;object-fit:cover;object-position:center 10%;border:1px solid rgba(109,74,37,.4);border-radius:5px}",
   "@media(max-width:620px){.cs-grid{grid-template-columns:1fr}}"
  ].join("\n");
  document.head.appendChild(s);
}

C_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){C_bindNav();C_installUnlocks();C_checkAchievement()});
else{C_bindNav();C_installUnlocks();C_checkAchievement()}

window.HWCostume={
  looks:LOOKS,defaults:C_defaults,ensure:C_ensure,get:C_get,current:C_current,owned:C_owned,
  grant:C_grant,set:C_set,buy:C_buy,portraitHtml:C_portraitHtml,panel:C_panel,
  checkAchievement:C_checkAchievement,
  test:function(){
    const imgs=LOOKS.every(l=>!!l.src&&!!l.name&&!!l.pose&&!!l.hair&&l.price>=0);
    const four=C_defaults().length===4&&C_defaults().every(l=>l.pose==="盛装");
    return imgs&&four&&LOOKS.length===8&&!!document.getElementById("costumeNavButton")&&
      typeof C_portraitHtml==="function"&&C_portraitHtml().indexOf("pose_")>=0;
  }
};
})();
