/* Hogwarts Life · NPC 身份与档案系统
 * 1) 每个 NPC 在场景里有稳定差异化的外观（见 core-world.js 的 NPC_look）；
 * 2) 剧情重要人物名字标牌用专属颜色，玩家一眼能认出；
 * 3) 和 NPC 说话的弹窗里加「查看档案」按钮，打开身份/关系/台词档案；
 * 4) 预留立绘接口 HWNPCIdentity.setPortrait(id,url) / setPortraits({...})，
 *    用户后续把立绘图片放进 assets/ui 后调用即可，档案里会显示。
 * 纯增量包装，不改动既有对话/好感/剧情逻辑。
 */
(function(){
"use strict";
if(window.__hwNPCIdentityLoaded)return;
window.__hwNPCIdentityLoaded=true;

const A=n=>"assets/ui/"+encodeURIComponent(n);
const ROLE_CN={
 portrait:"画像骑士",pipsqueak:"捣蛋精灵",trolley:"巧克力蛙商贩",finn:"魁地奇队友",
 ivia:"图书馆好友",luca:"神秘同学",nina:"草药同好"
};

function ensureStore(){
 if(!S)return null;
 if(!S.npcPortraits||typeof S.npcPortraits!=="object")S.npcPortraits={};
 return S.npcPortraits;
}
function look(n){
 try{if(typeof NPC_look==="function")return NPC_look(n)}catch(e){}
 return {role:"城堡里的人",tone:"#e6c46a",robe:"#4a5a6b"};
}
function esc(s){return String(s==null?"":s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}

function profileHtml(id){
 const n=(typeof NPCS!=="undefined"?NPCS:[]).find(function(x){return x.id===id});
 if(!n)return "<p class='lead'>找不到这位人物的资料。</p>";
 const lk=look(n);
 const store=ensureStore();
 const portrait=store&&store[id];
 const rel=(S&&S.relations&&S.relations[id]!==undefined)?S.relations[id]:null;
 const met=(S&&S.flags&&S.flags["met_"+id])||rel!==null;
 const sceneName=(SCENES[n.scene]&&SCENES[n.scene].name)||n.scene;
 let h="<div class='nci-card'>";
 h+="<div class='nci-head'>";
 if(portrait){h+="<img class='nci-portrait' src='"+esc(portrait)+"' alt='"+esc(n.name)+"'>"}
 else{h+="<div class='nci-portrait nci-ph' style='background:"+lk.robe+"'>"+esc((n.name||"?").slice(0,1))+"</div>"}
 h+="<div class='nci-id'><div class='nci-role'>"+esc(lk.role||ROLE_CN[id]||"城堡里的人")+"</div>";
 h+="<div class='nci-name' style='color:"+lk.tone+"'>"+esc(n.name)+"</div>";
 h+="<div class='nci-scene'>常出没 · "+esc(sceneName)+"</div></div></div>";
 h+="<p class='lead'>"+(met?"你已经认识"+esc(n.name)+"了。":"你还不认识"+esc(n.name)+"，也许在"+esc(sceneName)+"能遇到。")+"</p>";
 if(rel!==null){
  h+="<div class='nci-rel'><span>好感度</span><div class='nci-bar'><i style='width:"+Math.max(0,Math.min(100,rel))+"%'></i></div><b>"+rel+"</b></div>";
 }
 const lines=(n.lines||[]).slice(0,2);
 if(lines.length){h+="<div class='nci-quote'>"+lines.map(function(x){return "<p>"+esc(x.replace(/[“”]/g,""))+"</p>"}).join("")+"</div>"}
 h+="<p class='small'>立绘接口已经留好：把图片放进 assets/ui，再调用 HWNPCIdentity.setPortrait('"+esc(id)+"', 文件名) 即可在这里显示。</p>";
 h+="</div>";
 return h;
}
function openProfile(id){
 if(typeof showModal!=="function")return;
 const n=(typeof NPCS!=="undefined"?NPCS:[]).find(function(x){return x.id===id});
 showModal("人物档案 · "+((n&&n.name)||"人物"),profileHtml(id));
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("nci-modal");
}

function style(){
 if(document.getElementById("nciStyle"))return;
 const s=document.createElement("style");s.id="nciStyle";s.textContent=[
  ".nci-card{color:#3b2b1d}",
  ".nci-head{display:flex;gap:12px;align-items:center;margin-bottom:10px}",
  ".nci-portrait{width:88px;height:112px;object-fit:cover;border-radius:4px;border:2px solid #b8892b;box-shadow:0 3px 10px rgba(60,40,16,.35);flex:0 0 88px}",
  ".nci-ph{display:flex;align-items:center;justify-content:center;color:#fff0c8;font-size:40px;font-family:Georgia,serif;text-shadow:0 2px 6px rgba(0,0,0,.6)}",
  ".nci-role{font-size:11px;letter-spacing:2px;color:#8a5f22}",
  ".nci-name{font-size:21px;font-weight:bold;font-family:Georgia,'Songti SC',serif;margin:3px 0}",
  ".nci-scene{font-size:12px;color:#6b5334}",
  ".nci-rel{display:flex;align-items:center;gap:8px;margin:9px 0;font-size:12px;color:#5b4326}",
  ".nci-bar{flex:1;height:7px;border-radius:4px;background:rgba(59,43,29,.18);overflow:hidden}",
  ".nci-bar i{display:block;height:100%;background:linear-gradient(90deg,#7f2f28,#c9a227)}",
  ".nci-quote{border-left:3px solid rgba(184,137,43,.6);padding-left:10px;margin:8px 0;color:#4a3420}",
  ".nci-quote p{margin:5px 0;font-size:13px;line-height:1.7}",
  ".nci-btn{margin-top:8px;font-size:12px}",
  ".modal.nci-modal{max-width:min(560px,94vw)}",
  /* 任务面板：用户提供的羊皮纸委托素材做淡底纹 */
  ".modal.quest-paper{background:linear-gradient(rgba(255,250,232,.86),rgba(238,222,186,.9)),url('"+A("quest_paper.jpg")+"') center/cover!important;background-blend-mode:multiply!important}",
  ".modal.quest-paper .lead{color:#4a2f16!important}",
  ".modal.quest-paper .small{color:#5b4326!important;opacity:1!important}",
  ".modal.quest-paper .choice{color:#3b2b1d!important}"
 ].join("\n");
 document.head.appendChild(s);
}

/* 包装 npcTalk：对话弹窗底部加「查看档案」按钮 */
function wrapNpcTalk(){
 if(typeof window.npcTalk!=="function"||window.npcTalk.__nciWrapped)return;
 const old=window.npcTalk;
 const wrapped=function(id){
  const r=old.apply(this,arguments);
  setTimeout(function(){
   const mc=document.getElementById("modalContent");
   if(!mc||!modalOpen||document.getElementById("nciTalkBtn"))return;
   const b=document.createElement("button");
   b.id="nciTalkBtn";b.className="btn ghost sm nci-btn";
   b.textContent="查看人物档案 →";
   b.onclick=function(){openProfile(id)};
   mc.appendChild(b);
  },0);
  return r;
 };
 wrapped.__nciWrapped=true;window.npcTalk=wrapped;
}

/* 给委托面板与支线面板套上任务纸底纹 */
function wrapQuestPanel(){
 ["HWQuests","HWSideQuests"].forEach(function(name){
  const api=window[name];if(!api||typeof api.open!=="function"||api.__nciQ)return;
  const old=api.open;
  const wrapped=function(){
   const r=old.apply(this,arguments);
   setTimeout(function(){
    const box=document.querySelector("#modalBg .modal");
    if(box&&modalOpen)box.classList.add("quest-paper");
   },0);
   return r;
  };
  wrapped.__nciQ=true;api.open=wrapped;
 });
}

style();
wrapNpcTalk();
wrapQuestPanel();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){wrapNpcTalk();wrapQuestPanel()});

window.HWNPCIdentity={
 open:openProfile,
 portraitHtml:profileHtml,
 /* 立绘接口：单张设置。url 可以是 'xxx.png'（自动补 assets/ui/）或完整路径 */
 setPortrait:function(id,url){
  const st=ensureStore();if(!st||!id||!url)return false;
  st[id]=(url.indexOf("/")>=0||url.indexOf("data:")===0)?url:A(url);
  if(typeof saveGame==="function")saveGame();
  return true;
 },
 /* 批量设置：setPortraits({finn:'finn.png', ivia:'ivia.png', ...}) */
 setPortraits:function(map){
  if(!map||typeof map!=="object")return false;
  Object.keys(map).forEach(function(k){window.HWNPCIdentity.setPortrait(k,map[k])});
  return true;
 },
 looks:(typeof NPC_look==="function"?NPC_look:null),
 test:function(){
  const s=document.getElementById("nciStyle");
  const talkOk=typeof window.npcTalk==="function"&&!!window.npcTalk.__nciWrapped;
  return !!s&&s.textContent.indexOf("nci-portrait")>=0&&talkOk&&
    s.textContent.indexOf("quest-paper")>=0&&
    typeof window.HWNPCIdentity.setPortrait==="function"&&!!document.getElementById("worldMapNavButton");
 }
};
})();
