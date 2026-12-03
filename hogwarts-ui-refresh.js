/* Hogwarts Life · 整体界面氛围重制
 * 深夜色的城堡大厅 + 烫金细线 + 羊皮纸文件感。只做样式增量，不改任何 DOM 逻辑。
 */
(function(){
"use strict";
if(window.__hwUIRefreshLoaded)return;
window.__hwUIRefreshLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);
function H_style(){
 if(document.getElementById("hwUIRefreshStyle"))return;
 const s=document.createElement("style");s.id="hwUIRefreshStyle";
 s.textContent=[
  /* 顶部：夜色城堡的横幅，细金线与旧纸色文字 */
  ".topbar{position:relative;background:linear-gradient(180deg,rgba(13,18,33,.985),rgba(8,12,23,.99)),url('"+A("夜晚背景色.jpg")+"') center/cover;",
  "  border-color:rgba(201,162,39,.55);box-shadow:0 0 0 1px rgba(0,0,0,.5),0 16px 42px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,232,170,.12)}",
  ".topbar:before{content:'';position:absolute;left:22px;right:22px;top:0;height:2px;",
  "  background:linear-gradient(90deg,transparent,rgba(217,181,89,.85),transparent);pointer-events:none}",
  ".topbar .row1>div:last-child{display:flex;flex-wrap:wrap;gap:2px 5px;justify-content:flex-end}",
  ".topbar .row1>div:last-child .btn.ghost.sm{border:0!important;border-width:0 0 1px!important;border-image:none!important;",
  "  border-bottom:1px solid transparent!important;border-radius:0!important;",
  "  background:transparent!important;box-shadow:none!important;color:#d9cba9!important;padding:4px 7px!important;min-height:0!important;",
  "  font-size:11px!important;letter-spacing:.6px;text-shadow:none!important}",
  ".topbar .row1>div:last-child .btn.ghost.sm:hover{color:#ffdf92!important;border-bottom-color:#c9a227!important;background:rgba(201,162,39,.07)!important}",
  ".topbar .row1>div:last-child .btn.sm:not(.ghost){padding:4px 11px!important;min-height:22px!important;font-size:11px!important}",
  ".brand{font-size:13px;letter-spacing:4px;color:#f1e1bc}",
  ".brand b{color:#e2bd63}",
  ".tp{border-radius:3px;background:rgba(255,255,255,.025);border-color:rgba(201,162,39,.16)}",
  ".tp.now{background:linear-gradient(180deg,rgba(201,162,39,.26),rgba(201,162,39,.06));border-color:rgba(225,190,100,.8)}",
  ".guide{background:linear-gradient(90deg,rgba(201,162,39,.13),rgba(201,162,39,.015));border-color:rgba(201,162,39,.28);",
  "  border-left:2px solid #d9b559;color:#ecdcb4;font-size:12px}",
  ".guide .lab{color:#e2bd63}",
  ".guide .route{color:#bcd3ea}",

  /* 中央画面：行动卡像挂在 castle notice board 上的小卡片 */
  ".stage{box-shadow:inset 0 0 0 1px rgba(201,162,39,.18),0 16px 40px rgba(0,0,0,.45)}",
  ".stage-hint{background:linear-gradient(transparent,rgba(6,8,14,.92));color:#e3d2ab;letter-spacing:1.5px}",
  ".actbar{background:radial-gradient(760px 180px at 18% 0%,rgba(125,51,45,.20),transparent 70%),",
  "  linear-gradient(180deg,rgba(15,20,36,.98),rgba(8,11,21,.99));border-color:rgba(201,162,39,.32)}",
  ".actbar .ttl{color:#e2bd63;letter-spacing:3px}",
  ".act-cards{gap:8px}",
  ".acard{min-height:74px;padding:11px 12px 10px 50px;border-radius:3px;",
  "  background:linear-gradient(135deg,rgba(51,45,68,.86),rgba(17,22,37,.94));",
  "  border:1px solid rgba(201,162,39,.28);border-left:3px solid rgba(201,162,39,.7);color:#e9dab8}",
  ".acard:hover{border-color:rgba(225,190,100,.85);border-left-color:#e2bd63;",
  "  box-shadow:0 8px 20px rgba(0,0,0,.45),0 0 18px rgba(201,162,39,.16)}",
  ".acard .ai{left:12px;top:12px;color:#e2bd63;font-size:21px}",
  ".acard .an{font-size:13px;color:#f4e5c3;line-height:1.35;padding-right:60px}",
  ".acard .ad{font-size:10.5px;color:#b7aa8d;line-height:1.55;overflow-wrap:anywhere}",
  ".acard .af{font-size:9.5px;color:#a8d0a0;white-space:nowrap}",
  ".acard.req{border-left-color:#e2bd63;background:linear-gradient(135deg,rgba(88,67,31,.86),rgba(28,25,18,.94))}",
  ".acard.skip{border-left-color:#b06650}",
  ".acard.duel{border-left-color:#a874c9;background:linear-gradient(135deg,rgba(64,38,80,.86),rgba(21,17,36,.94))}",

  /* 侧栏：旧羊皮纸边的行程表 */
  ".side-col{background:linear-gradient(180deg,rgba(17,22,38,.985),rgba(9,12,23,.99)),url('"+A("夜晚背景色.jpg")+"') center/cover;",
  "  border-color:rgba(201,162,39,.38);color:#dccda9}",
  ".side-col h3{font-size:10.5px;letter-spacing:3px;color:#e2bd63;border-bottom:1px solid rgba(201,162,39,.28);padding-bottom:7px}",
  ".side-col h3:before{content:'✦ ';color:#c9a227;font-size:9px}",
  ".sched-row{border-bottom-color:rgba(201,162,39,.12);color:#c9bc9a}",
  ".sched-row.now{color:#fff0c8;background:rgba(201,162,39,.08);border-radius:3px}",
  ".tt-row{border-bottom-color:rgba(201,162,39,.1)}",
  ".mag-stat .lbl{color:#b8ab8d}",
  "#narrative{color:#c7b994!important;line-height:1.85}",

  /* 学院公告 */
  ".bulletin{background:linear-gradient(180deg,rgba(14,19,34,.98),rgba(8,11,21,.99));border-color:rgba(201,162,39,.3)}",
  ".bulletin h3{color:#e2bd63;letter-spacing:3px}",
  ".bulletin .bl span{border-color:rgba(201,162,39,.2);background:rgba(201,162,39,.06)}",
  ".bulletin .bl span b{color:#f0dfb8}",

  /* 弹窗：羊皮信纸质感（米黄纸面 + 淡纹理 + 深墨字 + 蜡封角），参照用户参考图 */
  ".modal-bg{background:rgba(6,8,16,.62);backdrop-filter:blur(2px)}",
  ".modal{position:relative;color:#3b2b1d!important;",
  "  background:linear-gradient(135deg,rgba(255,250,232,.985),rgba(236,220,182,.99)),",
  "    repeating-linear-gradient(0deg,rgba(150,110,55,.035) 0 2px,transparent 2px 5px)!important;",
  "  border:1px solid #b8892b!important;outline:1px solid rgba(120,80,30,.45);outline-offset:3px;",
  "  border-radius:3px;box-shadow:0 26px 70px rgba(0,0,0,.75),inset 0 0 44px rgba(150,110,55,.18)!important}",
  ".modal:before{content:'✦';position:absolute;top:-15px;left:50%;transform:translateX(-50%);width:30px;height:30px;",
  "  line-height:30px;text-align:center;border-radius:50%;background:radial-gradient(circle at 35% 30%,#a13a2e,#5c1a14);",
  "  color:#f3d9a8;font-size:15px;box-shadow:0 3px 8px rgba(0,0,0,.5),inset 0 0 0 2px rgba(255,220,160,.25);pointer-events:none;z-index:2}",
  ".modal .speaker{color:#6d4a25!important;letter-spacing:2px}",
  ".modal h2,.modal h3,.modal b{color:#5a3a1c}",
  ".modal .lead{color:#4a2f16!important}",
  ".modal .small{color:#6b5334!important;opacity:1!important}",
  ".modal p,.modal div{color:#3b2b1d}",
  ".choice{border:1px solid rgba(120,80,30,.45)!important;border-left:3px solid #8a5f22!important;",
  "  border-image:none!important;border-radius:3px;background:rgba(255,250,236,.62)!important;color:#3b2b1d!important}",
  ".choice:hover{border-left-color:#7d332d;background:rgba(184,137,43,.18)!important}"
 ].join("\n");
 document.head.appendChild(s);
}
function H_moveLast(){const s=document.getElementById("hwUIRefreshStyle");if(s)document.head.appendChild(s)}
H_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",H_moveLast);
else H_moveLast();
window.HWUIRefresh={
 test:function(){const s=document.getElementById("hwUIRefreshStyle");return !!s&&s.textContent.indexOf(".topbar")>=0&&s.textContent.indexOf(".acard")>=0&&s.textContent.indexOf(".side-col")>=0}
};
})();
