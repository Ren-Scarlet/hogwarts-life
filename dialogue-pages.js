/* dialogue-pages.js —— 分段对话阅读器
 * 把一大段 NPC 台词拆成若干段，玩家点一次看一段，避免一次性刷屏。
 * 只做展示层：不改数值、不改存档、不影响其他 showModal 弹窗。
 * 只有一段时直接走普通 showModal，行为与原来完全一致。
 * 复用 showModal / closeModal 来维护 modalOpen 等状态，不自行改写这些模块级变量。
 */
(function(){
"use strict";
if(window.HWPages&&window.HWPages.__installed)return;

var state={title:"",pages:[],i:0,active:false,foot:""};

/* 把 html 切成段落：优先按 <p>/<div> 块切；再按双 <br> 切；最后按中文句子兜底 */
function split(html){
 var s=String(html==null?"":html).trim();
 if(!s)return [];
 var blocks=[];
 var re=/<(p|div)\b[^>]*>([\s\S]*?)<\/\1>/gi,m;
 while((m=re.exec(s)))blocks.push(m[0]);
 var plainLen=s.replace(/<[^>]+>/g,"").replace(/\s/g,"").length;
 var blockLen=blocks.join("").replace(/<[^>]+>/g,"").replace(/\s/g,"").length;
 if(blocks.length>1&&blockLen>=plainLen*0.7)return blocks;
 var parts=s.split(/<br\s*\/?>\s*<br\s*\/?>/i).map(function(x){return x.trim()}).filter(Boolean);
 if(parts.length>1)return parts;
 var sentences=s.split(/(?<=[。！？])/).map(function(x){return x.trim()}).filter(Boolean);
 if(sentences.length<=1)return [s];
 var out=[],buf="";
 for(var i=0;i<sentences.length;i++){
  buf+=sentences[i];
  if(buf.length>=60||i===sentences.length-1){out.push(buf);buf=""}
 }
 if(buf)out.push(buf);
 return out.length?out:[s];
}

function paint(){
 var content=document.getElementById("modalContent"),foot=document.getElementById("modalFoot");
 if(!content||!foot)return;
 var p=state.pages[state.i]||"";
 var last=state.i>=state.pages.length-1;
 content.innerHTML="<div class='speaker'>"+state.title+"</div>"+
  "<div class='hw-page-body'>"+p+"</div>"+
  "<div class='hw-pager'>"+(state.i+1)+" / "+state.pages.length+"</div>";
 foot.innerHTML=last
  ? (state.foot||'<button class="btn sm" onclick="HWPages.next()">结束对话 →</button>')
  : '<button class="btn sm" onclick="HWPages.next()">继续 ▼</button><div class="small" style="margin-top:6px;opacity:.6">按空格 / Enter 继续 · Esc 可结束</div>';
}

function show(title,html,footHtml){
 var pages=split(html);
 /* 只有一段且没有专属收尾按钮时，行为与原来的普通弹窗完全一致 */
 if(pages.length<=1&&!footHtml){if(typeof window.showModal==="function")window.showModal(title,html);return 1}
 state.title=title||"";state.pages=pages;state.i=0;state.active=true;
 state.foot=footHtml||'<button class="btn sm" onclick="HWPages.next()">结束对话 →</button>';
 /* 先走一次 showModal，让它建立 modalOpen / modalCb / modalBg 的正确状态 */
 window.showModal(title,pages[0]);
 paint();
 return pages.length;
}
function cancel(){
 state.active=false;state.pages=[];state.foot="";state.i=0;
}
function hasNext(){return state.active&&state.i<state.pages.length-1}
function count(){return state.active?state.pages.length:0}
function current(){return state.active?state.i+1:0}
function next(){
 if(!state.active||!state.pages.length)return;
 if(state.i<state.pages.length-1){state.i++;paint();return}
 cancel();
 if(typeof window.closeModal==="function")window.closeModal();
}

window.addEventListener("keydown",function(e){
 if(!state.active)return;
 var bg=document.getElementById("modalBg");
 if(!bg||!bg.classList.contains("on")){cancel();return}
 if(e.key===" "||e.key==="Enter"){e.preventDefault();next()}
});

window.HWPages={__installed:true,show:show,next:next,cancel:cancel,hasNext:hasNext,count:count,current:current,split:split,
 test:function(){var a=split("<p>甲。</p><p>乙。</p><p>丙。</p>");return a.length===3&&typeof show==="function"&&typeof hasNext==="function"}};
})();
