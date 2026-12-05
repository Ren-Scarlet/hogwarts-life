/* Hogwarts Life · 魔药界面皮肤
 * 把现有魔药小游戏重排成参考图布局：左侧竖排材料、中间角色＋发光坩埚、右侧配方说明、底部操作区。
 * 玩法逻辑全部沿用 core-gameplay.js（potionPick / potionHit / potionFinish），本模块只改渲染 HTML + 样式。
 */
(function(){
"use strict";
if(window.__hwPotionSkinLoaded)return;
window.__hwPotionSkinLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

function style(){
  if(document.getElementById("potSkinStyle"))return;
  const s=document.createElement("style");s.id="potSkinStyle";
  s.textContent=
  /* 覆盖层改成暗色工坊氛围 */
  ".overlay.pot-skin{background:radial-gradient(ellipse at 45% 30%,#2a3448 0%,#0d1322 60%,#05070e 100%)}"+
  ".overlay.pot-skin .ov-card{max-width:960px;background:linear-gradient(180deg,#efe3c8,#dcc8a0);padding:16px 18px}"+
  /* 顶部标题条 */
  ".pot-top{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:0 2px 9px;border-bottom:2px solid rgba(124,84,24,.5);margin-bottom:12px}"+
  ".pot-top h2{font-size:18px;letter-spacing:2px;color:#4a2f16;margin:0}"+
  ".pot-top .meta{font-size:11.5px;color:#7a6143}"+
  ".pot-top .score{color:#7c2f20;font-weight:bold}"+
  /* 三栏布局 */
  ".brew-grid{display:grid;grid-template-columns:170px 1fr 220px;gap:14px;align-items:stretch}"+
  "@media(max-width:760px){.brew-grid{grid-template-columns:1fr}}"+
  /* 左侧材料竖排 */
  ".brew-left{display:flex;flex-direction:column;gap:8px;justify-content:center}"+
  ".brew-left .cap{font-size:11px;color:#7c5418;letter-spacing:1px;text-align:center;border-bottom:1px solid rgba(124,84,24,.3);padding-bottom:5px}"+
  ".brew-ing{display:flex;align-items:center;gap:9px;width:100%;text-align:left;padding:9px 10px;border:1px solid rgba(124,84,24,.35);border-radius:4px;background:rgba(255,252,240,.6);cursor:pointer;font-family:inherit;transition:.15s}"+
  ".brew-ing:hover{background:rgba(184,137,43,.22);border-color:#b8892c;transform:translateX(2px)}"+
  ".brew-ing .ic{width:30px;height:30px;flex:none;border-radius:50%;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#c8a24a,#8a6620);color:#fff4d6;font-size:15px;box-shadow:0 1px 4px rgba(0,0,0,.3)}"+
  ".brew-ing .tx b{display:block;font-size:12.5px;color:#4a2f16}"+
  ".brew-ing .tx small{display:block;font-size:10.5px;color:#8a704e;line-height:1.3}"+
  /* 中间主视觉 */
  ".brew-stage{position:relative;min-height:300px;border:2px solid rgba(92,62,28,.5);border-radius:5px;overflow:hidden;background:#1c2430}"+
  ".brew-stage>img{width:100%;height:100%;object-fit:cover;display:block;opacity:.97}"+
  ".brew-stage .glow{position:absolute;inset:auto 0 0 0;height:45%;background:linear-gradient(180deg,transparent,rgba(60,120,70,.28));pointer-events:none;mix-blend-mode:screen}"+
  ".brew-stage .tag{position:absolute;left:10px;bottom:9px;padding:5px 11px;border-radius:12px;background:rgba(12,16,24,.72);color:#ffe9b8;font-size:11.5px;letter-spacing:.5px}"+
  /* 右侧说明 */
  ".brew-right{display:flex;flex-direction:column;gap:9px}"+
  ".brew-right .panel{background:rgba(255,252,240,.45);border:1px solid rgba(124,84,24,.3);border-radius:4px;padding:10px 11px}"+
  ".brew-right .cap{font-size:11px;color:#7c5418;letter-spacing:1px;border-bottom:1px solid rgba(124,84,24,.25);padding-bottom:5px;margin-bottom:7px}"+
  ".brew-right .recipe{font-size:12px;line-height:1.8;color:#5b4326}"+
  ".brew-right .question{font-size:13.5px;line-height:1.7;color:#4a2f16;font-weight:bold}"+
  ".brew-right .hint{font-size:11.5px;line-height:1.7;color:#7a6143}"+
  /* 步骤指示 */
  ".brew-steps{display:flex;gap:5px;justify-content:center;margin-top:10px}"+
  ".brew-steps .s{padding:3px 10px;border-radius:10px;font-size:10.5px;border:1px solid rgba(124,84,24,.35);color:#7a6143;background:rgba(255,255,255,.3)}"+
  ".brew-steps .s.on{background:#8a5a20;color:#fff4d6;border-color:#8a5a20}"+
  ".brew-steps .s.ok{background:rgba(58,122,74,.2);color:#2f6a40;border-color:#3a7a4a}"+
  /* 底部操作区 */
  ".brew-lower{margin-top:12px;padding-top:11px;border-top:1px solid rgba(124,84,24,.35)}"+
  ".brew-lower .act{font-size:13px;line-height:1.7;color:#4a2f16;text-align:center;margin-bottom:9px}"+
  ".brew-lower .timing{position:relative;height:20px;border-radius:10px;background:linear-gradient(90deg,#3a3228,#5a4a30);border:1px solid rgba(92,62,28,.5);overflow:hidden;margin:8px 0}"+
  ".brew-lower .timing .zone{position:absolute;top:0;bottom:0;background:rgba(200,162,39,.35)}"+
  ".brew-lower .timing .perfect{background:rgba(120,200,120,.6)}"+
  ".brew-lower .timing .needle{position:absolute;top:-2px;bottom:-2px;width:3px;background:#fff2d4;box-shadow:0 0 6px #fff}"+
  ".brew-lower .btn-row{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}"+
  ".brew-lower .ov-btn{background:linear-gradient(180deg,#8a5a20,#5e3c12);color:#fff4d6;border-color:#8a5a20;font-size:13px;padding:9px 22px}"+
  ".brew-lower .msg{font-size:11.5px;line-height:1.6;color:#5b4326;text-align:center;margin-top:8px;min-height:18px}"+
  ".brew-lower .keys{font-size:10px;color:#8a704e;text-align:center;margin-top:6px}"+
  /* 结果页 */
  ".brew-result{text-align:center;padding:14px 10px}"+
  ".brew-result .big{font-size:30px;font-weight:bold;color:#7c2f20;letter-spacing:3px;margin:8px 0}"+
  ".brew-result .lead{font-size:13.5px;line-height:1.9;color:#4b3826}"+
  ".brew-result .sc{font-size:12px;color:#7a6143;margin-top:8px}";
  document.head.appendChild(s);
}

/* 材料图标：按名称给一个贴切的符号 */
function ingIcon(name){
  if(/水|露|忘忧/.test(name))return"◉";
  if(/粉|月石|水仙/.test(name))return"✧";
  if(/根|缬草/.test(name))return"❦";
  if(/汁|液/.test(name))return"◍";
  if(/毛|花瓣|籽/.test(name))return"❀";
  return"⚗";
}

/* 生成新的魔药界面 HTML（结构与旧版不同，但 onclick 调用的仍是原函数） */
function renderNew(){
  if(typeof potion==="undefined"||!potion)return false;
  const card=document.getElementById("potCard");if(!card)return false;
  const wrap=document.getElementById("miniWrap");if(wrap)wrap.classList.add("pot-skin");
  const P=potion.p,idx=Math.min(potion.step,2),st=P.steps[idx];
  const liquid=potion.step===0?"#8aa8b0":potion.step===1?(typeof shade==="function"?shade(P.color,-30):P.color):P.color;
  let steps="";
  for(let i=0;i<3;i++)steps+="<span class='s "+(i<potion.step?"ok":i===potion.step?"on":"")+"'>第 "+(i+1)+" 步"+(i<potion.step?" ✓":"")+"</span>";

  if(potion.phase==="result"){
    const sc=potion.score,q=sc>=260?["完美","闪耀的一瓶",3]:sc>=200?["良好","成色不错",2]:sc>=120?["勉强","勉强能用",1]:["失败","一坨冒烟的糊状物",0];
    card.innerHTML=
      "<div class='pot-top'><h2>⚗ 魔药课 · 坩埚台</h2><span class='meta'>"+P.name+" · 调制完成</span></div>"+
      "<div class='brew-grid'>"+
        "<div class='brew-left'></div>"+
        "<div class='brew-stage'><img src='"+A("brew_scene.png")+"' alt=''><div class='glow'></div><div class='tag'>坩埚里的"+P.name+"终于安静下来</div></div>"+
        "<div class='brew-right'><div class='panel'><div class='cap'>成品</div><div class='recipe'>"+q[1]+"<br>得分 <b class='score'>"+sc+"</b> / 300</div></div></div>"+
      "</div>"+
      "<div class='brew-result'><div class='big'>"+q[0]+"</div><p class='lead'>"+(q[0]==="完美"?"克罗夫特教授走过来，破天荒地多看了一眼，什么也没说就走开了。":q[0]==="失败"?"你把坩埚刷干净，决定下次一定先把配方背熟。":"你把成品装进小瓶，塞进长袍口袋。")+"</p><div class='sc'>材料与火候都会影响成色</div>"+
      "<div class='btn-row' style='margin-top:14px'><button class='ov-btn' onclick='potionFinish()'>收好药剂，下课 →</button></div></div>";
    return true;
  }

  /* 材料或火候阶段 */
  let lower="";
  if(potion.phase==="ing"){
    lower="<div class='act'>从左侧材料架挑一样放进坩埚</div>";
  }else{
    const z=potion.zoneZ;
    lower="<div class='act'>"+st.act+" —— <b>指针进入高亮区时按下「动手」</b></div>"+
      "<div class='timing'><div class='zone' style='left:"+z+"%;width:30%'></div><div class='zone perfect' style='left:"+(z+9)+"%;width:12%'></div><div class='needle' id='potNeedle' style='left:'+potion.needle+'%'></div></div>"+
      "<div class='btn-row'><button class='ov-btn' onclick='potionHit()'>✦ 动 手</button></div>";
  }
  const msg=potion.msg||"";
  const left=potion.phase==="ing"
    ?"<div class='cap'>材料架 · 选一样</div>"+st.ings.map((g,i)=>"<button class='brew-ing' onclick='potionPick("+i+")'><span class='ic'>"+ingIcon(g[0])+"</span><span class='tx'><b>"+g[0]+"</b><small>"+g[1]+"</small></span></button>").join("")
    :"<div class='cap'>坩埚 · 控火候</div><div class='brew-ing' style='cursor:default'><span class='ic'>⚗</span><span class='tx'><b>正在熬制</b><small>"+P.name+"</small></span></div>";
  const lowerIng=lower;

  card.innerHTML=
    "<div class='pot-top'><h2>⚗ 魔药课 · 坩埚台</h2><span class='meta'>"+P.name+" · 第 "+(potion.step+1)+" / 3 步 · 得分 <b class='score'>"+potion.score+"</b> / 300</span></div>"+
    "<div class='brew-grid'>"+
      "<div class='brew-left'>"+left+"</div>"+
      "<div class='brew-stage'><img src='"+A("brew_scene.png")+"' alt=''><div class='glow' style='background:linear-gradient(180deg,transparent,"+liquid+"44)'></div><div class='tag'>"+P.name+" · 第 "+(potion.step+1)+" 步</div></div>"+
      "<div class='brew-right'>"+
        "<div class='panel'><div class='cap'>配方提示</div><div class='recipe'>"+st.hint+"</div></div>"+
        "<div class='panel'><div class='cap'>当前步骤</div><div class='question'>"+st.q+"</div></div>"+
      "</div>"+
    "</div>"+
    "<div class='brew-steps'>"+steps+"</div>"+
    "<div class='brew-lower'>"+lowerIng+"<div class='msg'>"+msg+"</div><div class='keys'>键盘：1–4 选材料 · 空格 / 回车 在时机条上动手</div></div>";
  return true;
}

/* 包装 core-gameplay.js 的 renderPotion：先跑原逻辑（计时器/状态），再用新 HTML 覆盖 */
function install(){
  if(typeof window.renderPotion!=="function"||window.renderPotion.__potSkin)return;
  const old=window.renderPotion;
  const wrap=function renderPotion(){
    const r=old.apply(this,arguments);
    try{renderNew()}catch(e){HWSoft.warn("potion-ui-skin",e)}
    return r;
  };
  wrap.__potSkin=true;window.renderPotion=wrap;
  /* 计时器直接改 #potNeedle 的 left，新界面保留同名节点，无需改定时器 */
}
window.HWPotionSkin={
  install:install,
  test:function(){
    return !!document.getElementById("potSkinStyle")&&typeof window.renderPotion==="function"&&!!window.renderPotion.__potSkin;
  }
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();install()});
else{style();install()}
})();
