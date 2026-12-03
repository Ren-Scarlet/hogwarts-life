/* Hogwarts Life · 角色立绘接入（纯增量）
 * 把 assets/ui/npc_*.webp 接到人物档案与 NPC 对话弹窗：
 * 1) 档案顶部显示立绘（未自定义时优先用这里的默认图，setPortrait 自定义仍然优先）；
 * 2) 对话弹窗底部显示小立绘，点击看大图；
 * 3) 不改任何剧情、好感、检定与既有测试断言。
 */
(function(){
"use strict";
if(window.__hwPortraitsLoaded)return;
window.__hwPortraitsLoaded=true;

const A=n=>"assets/ui/"+encodeURIComponent(n);
const MAP={
 evelyn:{file:"npc_evelyn.webp",name:"伊芙琳·雷德"},
 serina:{file:"npc_serina.webp",name:"瑟琳娜·沙菲克"},
 violet:{file:"npc_violet.webp",name:"维奥莱特·卡文迪许"},
 erin:{file:"npc_erin.webp",name:"艾琳·韦斯特"},
 selena:{file:"npc_selena.webp",name:"赛琳娜·弗利"}
};

function esc(s){return String(s==null?"":s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function url(id){const m=MAP[id];return m?A(m.file):""}
function name(id){const m=MAP[id];return m?m.name:""}

/* 档案里的立绘卡片 */
function cardHtml(id){
 const u=url(id);if(!u)return"";
 return "<div class='hw-portrait-card'>"+
  "<img class='hw-portrait-img' src='"+esc(u)+"' alt='"+esc(name(id))+"' title='点击查看大图' onclick='window.open(this.src,\"_blank\")'>"+
  "<div class='hw-portrait-cap'>"+esc(name(id))+" · 立绘</div></div>";
}
/* 对话弹窗底部的小立绘 */
function stripHtml(id){
 const u=url(id);if(!u)return"";
 return "<div class='hw-portrait-strip'>"+
  "<img class='hw-portrait-thumb' src='"+esc(u)+"' alt='"+esc(name(id))+"' title='点击查看大图' onclick='window.open(this.src,\"_blank\")'>"+
  "<span class='hw-portrait-tag'>"+esc(name(id))+"</span></div>";
}

function style(){
 if(document.getElementById("hwPortraitStyle"))return;
 const s=document.createElement("style");s.id="hwPortraitStyle";s.textContent=[
  ".hw-portrait-card{text-align:center;margin:2px 0 12px}",
  ".hw-portrait-img{width:220px;height:248px;object-fit:cover;object-position:center 5%;border:2px solid #b8892b;border-radius:6px;box-shadow:0 5px 16px rgba(40,24,10,.35);background:#241812;cursor:zoom-in;display:block;margin:0 auto}",
  ".hw-portrait-cap{font-size:11px;color:#6b3f16;margin-top:5px;letter-spacing:1px}",
  ".hw-portrait-strip{display:flex;align-items:center;gap:10px;margin-top:10px;padding-top:8px;border-top:1px dashed rgba(120,85,35,.35)}",
  ".hw-portrait-thumb{width:64px;height:84px;object-fit:cover;object-position:center 5%;border:2px solid #b8892b;border-radius:4px;box-shadow:0 2px 8px rgba(40,24,10,.3);cursor:zoom-in;flex:0 0 64px;background:#241812}",
  ".hw-portrait-tag{font-size:12px;color:#6b3f16;letter-spacing:1px}",
  "@media(max-width:560px){.hw-portrait-img{width:180px;height:205px}.hw-portrait-thumb{width:52px;height:68px;flex-basis:52px}}"
 ].join("\n");
 document.head.appendChild(s);
}

/* 1) NPC 小档案：没有自定义立绘时用默认图填充占位 */
function wrapNpcProfile(){
 const api=window.HWNPCIdentity;if(!api||typeof api.portraitHtml!=="function"||api.portraitHtml.__hwPortraitWrapped)return;
 const old=api.portraitHtml;
 const wrapped=function(id){
  const html=old.apply(this,arguments);
  if(!MAP[id]||html.indexOf("nci-ph")<0)return html;
  const u=url(id);
  return html.replace(/<div class='nci-portrait nci-ph'[^>]*>[^<]*<\/div>/,
   "<img class='nci-portrait' src='"+esc(u)+"' alt='"+esc(name(id))+"'>");
 };
 wrapped.__hwPortraitWrapped=true;api.portraitHtml=wrapped;
}

/* 2) 12 位可攻略角色档案：顶部插入立绘 */
function wrapLoreProfile(){
 const api=window.HWCharacterLore;if(!api||typeof api.profileHtml!=="function"||api.profileHtml.__hwPortraitWrapped)return;
 const old=api.profileHtml;
 const wrapped=function(id){
  const html=old.apply(this,arguments);
  return html?cardHtml(id)+html:html;
 };
 wrapped.__hwPortraitWrapped=true;api.profileHtml=wrapped;
}

/* 3) NPC 对话弹窗：底部放小立绘 */
function wrapNpcTalk(){
 if(typeof window.npcTalk!=="function"||window.npcTalk.__hwPortraitWrapped)return;
 const old=window.npcTalk;
 const wrapped=function(id){
  const r=old.apply(this,arguments);
  if(MAP[id])setTimeout(function(){
   const mc=document.getElementById("modalContent");
   if(!mc||!modalOpen||document.getElementById("hwPortraitThumb_"+id))return;
   const box=document.createElement("div");
   box.id="hwPortraitThumb_"+id;
   box.innerHTML=stripHtml(id);
   const btn=document.getElementById("nciTalkBtn");
   if(btn)mc.insertBefore(box,btn);else mc.appendChild(box);
  },0);
  return r;
 };
 wrapped.__hwPortraitWrapped=true;window.npcTalk=wrapped;
}

style();
wrapNpcProfile();
wrapLoreProfile();
wrapNpcTalk();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){wrapNpcProfile();wrapLoreProfile();wrapNpcTalk()});

window.HWPortraits={
 map:MAP,
 url:url,
 name:name,
 cardHtml:cardHtml,
 stripHtml:stripHtml,
 test:function(){
  const ids=Object.keys(MAP);
  const imgs=ids.every(function(id){var u=url(id);return u&&u.indexOf("npc_")>=0&&u.indexOf(".webp")>=0});
  const cards=ids.every(function(id){return cardHtml(id).indexOf("<img")>=0});
  return !!document.getElementById("hwPortraitStyle")&&imgs&&cards&&
    typeof window.HWNPCIdentity.portraitHtml==="function"&&!!window.HWNPCIdentity.portraitHtml.__hwPortraitWrapped&&
    typeof window.HWCharacterLore.profileHtml==="function"&&!!window.HWCharacterLore.profileHtml.__hwPortraitWrapped;
 }
};
})();
