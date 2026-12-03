/* Hogwarts Life · 按钮美化
 * 不再拉伸「前往」素材图（那张图自带文字与纸飞机，套到所有按钮上很别扭）。
 * 改用学院深红 + 烫金的 CSS 按钮：像羊皮纸文件上的蜡封印章，清晰、克制、统一。
 */
(function(){
"use strict";
if(window.__hwButtonPolishLoaded)return;
window.__hwButtonPolishLoaded=true;
function BP_style(){
 if(document.getElementById("bpStyle"))return;
 const s=document.createElement("style");s.id="bpStyle";
 s.textContent=[
  ".btn{font-family:Georgia,'Songti SC',serif;font-size:13px;letter-spacing:1.2px;",
  "  color:#f7e9c8!important;text-shadow:0 1px 2px rgba(20,8,8,.65)!important;",
  "  background:linear-gradient(180deg,#7d332d 0%,#5a2324 52%,#41191d 100%)!important;",
  "  border:1px solid #c9a227!important;border-width:1px!important;border-image:none!important;border-radius:3px!important;",
  "  padding:8px 16px!important;min-height:30px;",
  "  box-shadow:inset 0 1px 0 rgba(255,226,160,.28),inset 0 -2px 6px rgba(0,0,0,.25),0 2px 6px rgba(0,0,0,.3)!important;",
  "  cursor:pointer;transition:transform .15s,box-shadow .15s,filter .15s}",
  ".btn:hover{transform:translateY(-1px);filter:brightness(1.08);box-shadow:inset 0 1px 0 rgba(255,226,160,.35),0 3px 10px rgba(0,0,0,.38),0 0 12px rgba(201,162,39,.22)!important}",
  ".btn:active{transform:translateY(1px)}",
  ".btn.ghost{background:linear-gradient(180deg,rgba(255,246,220,.10),rgba(255,246,220,.03))!important;",
  "  color:#ead9b2!important;border-color:rgba(201,162,39,.5)!important;border-width:1px!important;border-image:none!important;",
  "  text-shadow:none!important;box-shadow:none!important}",
  ".btn.ghost:hover{background:rgba(201,162,39,.16)!important;color:#fff2cf!important}",
  ".btn.sm{padding:5px 11px!important;min-height:24px;font-size:11.5px!important}",
  ".parchment .btn,.modal .btn,.ov-card .btn{background:linear-gradient(180deg,#7d332d,#41191d)!important;color:#f7e9c8!important}",
  ".parchment .btn.ghost,.modal .btn.ghost,.ov-card .btn.ghost{",
  "  background:linear-gradient(180deg,#f7edd4,#e4d2ac)!important;color:#5a3210!important;",
  "  border-color:rgba(110,78,40,.55)!important;text-shadow:0 1px 0 rgba(255,248,225,.7)!important}",
  ".parchment .btn.ghost:hover,.modal .btn.ghost:hover,.ov-card .btn.ghost:hover{background:linear-gradient(180deg,#fff6e0,#ead8b2)!important;color:#4a2a0d!important}",
  /* 地点卡里的「前往」保持羊皮纸质感，与卡片本身一致 */
  ".pcard-go .btn,.pcard .btn{background:linear-gradient(180deg,#f7edd4,#e0cda5)!important;",
  "  color:#5a3210!important;text-shadow:0 1px 0 rgba(255,248,225,.75)!important;",
  "  border:1px solid rgba(110,78,40,.6)!important;border-radius:2px!important;letter-spacing:2px}",
  /* 返回 / 继续：金色纸飞机只做小图标，不再撑满按钮 */
  ".ui-back::before{content:'← ';display:inline;color:#d9b559}",
  ".ui-next::after{content:' →';display:inline;color:#d9b559}"
 ].join("\n");
 document.head.appendChild(s);
}
function BP_moveLast(){const s=document.getElementById("bpStyle");if(s)document.head.appendChild(s)}
BP_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",BP_moveLast);
else BP_moveLast();
window.HWButtonPolish={
 test:function(){
  const s=document.getElementById("bpStyle");
  return !!s&&s.textContent.indexOf("#7d332d")>=0&&s.textContent.indexOf("#c9a227")>=0&&
    s.textContent.indexOf("btn_go_parchment")<0;
 }
};
})();
