/* Hogwarts Life · 引导系统功能测试版
 * 只做「功能骨架」，具体引导内容（什么时候教、教什么）留待主线讨论后填入。
 * 1) 左上角圆形小地图：当前房间平面图 + 相邻房间
 * 2) 小地图下方任务列表：点一条 → 弹出教学横幅 + 地面光点指路
 * 3) 顶部金色教学横幅：分步骤、带进度条、每个内容只弹一次
 * 4) 地面暖黄光点：从玩家脚下通往目标（跨场景时指向出口）
 * 纯增量：不改 core-*.js，只通过 HWHooks.chain 挂接，不触碰任何数值与判定。
 */
(function(){
"use strict";
if(window.__hwGuideHudLoaded)return;
window.__hwGuideHudLoaded=true;

var state={active:null,step:0,open:false,route:null,tasks:[]};

/* ---------- 通用小工具 ---------- */
function cur(){
  try{if(typeof S!=="undefined"&&S)return S}catch(e){}
  try{return window.S||null}catch(e){return null}
}
function stage(){return document.querySelector("#s-game .stage")||document.getElementById("stage")}
function safeHtml(x){return typeof escHtml==="function"?escHtml(x):String(x==null?"":x)}
function getScene(id){try{return (typeof SCENES!=="undefined")?SCENES[id]:null}catch(e){return null}}
function scenePoint(id,x,y){
  var sc=getScene(id);if(!sc)return null;
  var p=(sc.spots&&sc.spots.length)?{x:sc.spots[0].x,y:sc.spots[0].y}:(sc.spawn||{x:480,y:470});
  return {scene:id,x:(x==null?p.x:x),y:(y==null?p.y:y),name:sc.name||id};
}
function routeList(from,to){
  try{return (typeof route==="function"&&from&&to)?route(from,to):null}catch(e){return null}
}

/* ---------- 示例任务：内容会在主线讨论后替换 ---------- */
function demoTasks(){
  var s=cur();if(!s)return [];
  var list=[],obj={name:"当前目标",text:"继续游戏"};
  try{if(typeof currentObjective==="function")obj=currentObjective()||obj}catch(e){}
  var ch=s.chapter||0;
  var firstScene=ch===0?"diagon":ch===1?"train":ch===2?"hall":(ch<=4?"common":"library");
  var p=scenePoint(firstScene);
  if(p)list.push({
    id:"objective",demo:true,tag:"示例·主线",title:obj.text,point:p,steps:[
      "<b class='kw'>看画面里的 ✦ 标记</b>：走到它上面按 E 就能互动。",
      "这一步的当前目标是：<b class='kw'>"+safeHtml(obj.text)+"</b>。光点会把你带到下一个该去的地方。",
      "每做完一件事，右上角行动点会减少；五个时段过完就进入第二天。"
    ]
  });
  /* 找朋友：优先当前房间里可见的主要角色，否则用身份注册表给出的常驻地点 */
  var npc=null;
  try{
    if(typeof NPCS!=="undefined"&&typeof HWIdentity!=="undefined"&&HWIdentity.isMain){
      npc=(NPCS||[]).filter(function(n){return n.scene===s.scene&&(!n.show||n.show())&&HWIdentity.isMain(n.id)})[0]||null;
    }
  }catch(e){}
  var npId=npc?npc.scene:null;
  if(!npId){try{if(typeof HWIdentity!=="undefined"&&HWIdentity.homeOf)npId=HWIdentity.homeOf("evelyn")}catch(e){}}
  var np=(npId?scenePoint(npId,npc?npc.x:null,npc?npc.y:null):null);
  if(np)list.push({
    id:"friend",demo:true,tag:"示例·交友",title:"去找一位朋友聊聊",point:np,steps:[
      "走到角色身边，画面下方会出现 <b class='kw'>E · 说话</b>，按 E 打开对话。",
      "对话很长时可以点 <b class='kw'>继续 ▼</b> 一段一段看，不会一次塞满屏幕。",
      "第一次见面和熟悉以后说的话不一样；好感度会影响部分对话。"
    ]
  });
  var lib=scenePoint("library");
  if(lib&&lib.scene!==(firstScene))list.push({
    id:"study",demo:true,tag:"示例·课程",title:"去图书馆自习，攒线索",point:lib,steps:[
      "图书馆里有 <b class='kw'>✦ 书架</b>，靠近按 E 可以自习或翻找《没有署名的日记》的线索。",
      "优先做<b class='kw'>黄色必修课</b>：翘课会被教授记名；自习适合排在没有必修的时段。",
      "线索攒够后，顶部「主线」里会解锁下一段剧情。"
    ]
  });
  return list.filter(function(t){
    if(!t.point)return false;
    var rp=routeList(s.scene,t.point.scene);
    return !!rp; /* 只列出此刻真的走得过去的任务 */
  });
}
function refreshTasks(){
  state.tasks=demoTasks();
  var box=document.getElementById("hwGuideTasks");if(!box)return;
  box.innerHTML=state.tasks.length?state.tasks.map(function(t){
    return "<button type='button' class='hwg-task' data-id='"+safeHtml(t.id)+"'>"+
      "<span class='hwg-tag'>"+safeHtml(t.tag)+"</span>"+
      "<span class='hwg-title'>"+safeHtml(t.title)+"</span><span class='hwg-go'>▸</span></button>";
  }).join(""):"<div class='hwg-empty'>暂无可接任务</div>";
}

/* ---------- 样式与 DOM ---------- */
function style(){
  if(document.getElementById("hwGuideStyle"))return;
  var s=document.createElement("style");s.id="hwGuideStyle";
  s.textContent=[
    ".hwg-panel{position:absolute;left:10px;top:10px;z-index:7;width:168px;padding:8px;border-radius:12px;",
      "background:linear-gradient(150deg,rgba(18,22,36,.94),rgba(28,31,48,.92));",
      "border:1px solid rgba(201,162,39,.55);box-shadow:0 4px 18px rgba(0,0,0,.5),inset 0 1px 0 rgba(255,235,180,.12);",
      "font-family:Georgia,'Songti SC',serif;color:#e6d8b4}",
    ".hwg-head{display:flex;justify-content:space-between;align-items:center;font-size:11px;letter-spacing:1px;color:#f0d99e;margin-bottom:6px}",
    ".hwg-head button{border:0;background:transparent;color:#b6a980;cursor:pointer;font-size:11px;padding:0 2px}",
    ".hwg-map{display:block;width:150px;height:150px;margin:0 auto;border-radius:50%;border:1px solid rgba(201,162,39,.6);",
      "background:#0d1220;box-shadow:inset 0 0 20px rgba(0,0,0,.75),0 0 12px rgba(201,162,39,.18)}",
    ".hwg-near{display:flex;flex-wrap:wrap;gap:4px;justify-content:center;margin:6px 0 7px}",
    ".hwg-near button{font:10px Georgia,'Songti SC',serif;color:#d9c9a2;background:rgba(201,162,39,.12);",
      "border:1px solid rgba(201,162,39,.35);border-radius:10px;padding:2px 6px;cursor:pointer}",
    ".hwg-near button:hover{background:rgba(201,162,39,.28);color:#fff0c8}",
    ".hwg-tasks{border-top:1px solid rgba(201,162,39,.28);padding-top:6px;display:flex;flex-direction:column;gap:4px;max-height:190px;overflow:auto}",
    ".hwg-task{display:block;width:100%;text-align:left;cursor:pointer;background:rgba(255,240,200,.04);",
      "border:1px solid rgba(201,162,39,.22);border-radius:7px;padding:5px 6px;color:#f0e3c2;font:11px/1.45 Georgia,'Songti SC',serif}",
    ".hwg-task:hover,.hwg-task.on{background:rgba(201,162,39,.18);border-color:rgba(255,214,120,.65)}",
    ".hwg-tag{display:block;font-size:9px;letter-spacing:1px;color:#c9a227}",
    ".hwg-title{display:block;font-size:11px}",
    ".hwg-go{float:right;color:#f0d878}",
    ".hwg-empty{font-size:10px;color:#9e9379;text-align:center;padding:8px 0}",
    ".hwg-banner{position:absolute;left:50%;top:12px;transform:translateX(-50%);z-index:9;width:min(560px,88%);",
      "padding:10px 14px 9px;border-radius:9px;display:none;",
      "background:linear-gradient(135deg,rgba(30,24,16,.94),rgba(24,28,46,.94));",
      "border:2px solid rgba(201,162,39,.75);box-shadow:0 6px 24px rgba(0,0,0,.6),inset 0 0 22px rgba(201,162,39,.10)}",
    ".hwg-banner.on{display:block}",
    ".hwg-banner:before,.hwg-banner:after{content:'✦';position:absolute;top:-9px;color:#e7c66a;font-size:14px;text-shadow:0 0 8px rgba(255,210,110,.7)}",
    ".hwg-banner:before{left:9px}.hwg-banner:after{right:9px}",
    ".hwg-bt{font-size:12px;letter-spacing:2px;color:#f4dfa4;text-align:center;margin-bottom:5px}",
    ".hwg-bt small{display:block;font-size:9px;letter-spacing:1px;color:#a99c80;margin-top:2px}",
    ".hwg-body{font:13px/1.75 Georgia,'Songti SC',serif;color:#efe2c3;min-height:46px;text-align:center}",
    ".hwg-body .kw{color:#ffd98a;border-bottom:1px dashed rgba(255,217,138,.55);padding:0 2px}",
    ".hwg-bar{height:5px;border-radius:3px;background:rgba(0,0,0,.5);border:1px solid rgba(201,162,39,.35);overflow:hidden;margin:8px 0 6px}",
    ".hwg-bar i{display:block;height:100%;background:linear-gradient(90deg,#b8862c,#ffe09a);transition:width .25s}",
    ".hwg-foot{display:flex;justify-content:space-between;align-items:center;font-size:10px;color:#b1a384}",
    ".hwg-foot button{font:11px Georgia,'Songti SC',serif;color:#3a2a14;background:linear-gradient(#f3d98d,#c9a227);",
      "border:1px solid #8d6b1d;border-radius:5px;padding:3px 12px;cursor:pointer}",
    ".hwg-foot button.ghost{background:transparent;color:#cfbf9c;border-color:rgba(201,162,39,.45)}",
    "@media(max-width:560px){.hwg-panel{left:5px;top:5px;width:132px;padding:5px}.hwg-map{width:116px;height:116px}.hwg-banner{width:94%;top:6px}}"
  ].join("");
  document.head.appendChild(s);
}
function ensureDom(){
  var st=stage();if(!st)return null;
  var box=document.getElementById("hwGuidePanel");
  if(!box){
    box=document.createElement("div");box.id="hwGuidePanel";box.className="hwg-panel";
    box.innerHTML="<div class='hwg-head'><span>✦ 指引 · 小地图</span><button type='button' onclick='HWGuide.toggle()'>−</button></div>"+
      "<canvas class='hwg-map' id='hwGuideMap' width='150' height='150'></canvas>"+
      "<div class='hwg-near' id='hwGuideNear'></div>"+
      "<div class='hwg-tasks' id='hwGuideTasks'></div>";
    st.appendChild(box);
    box.addEventListener("click",function(e){
      var b=e.target&&e.target.closest?e.target.closest("button"):null;if(!b)return;
      if(b.dataset.room){showRoute(b.dataset.room);return}
      if(b.dataset.id){choose(b.dataset.id)}
    });
  }
  var bn=document.getElementById("hwGuideBanner");
  if(!bn){
    bn=document.createElement("div");bn.id="hwGuideBanner";bn.className="hwg-banner";
    st.appendChild(bn);
  }
  return box;
}
function toggle(){
  var box=document.getElementById("hwGuidePanel");if(!box)return;
  var t=document.getElementById("hwGuideTasks"),m=document.getElementById("hwGuideMap"),n=document.getElementById("hwGuideNear");
  var hide=!!box.dataset.min;[t,m,n].forEach(function(el){if(el)el.style.display=hide?"":"none"});
  box.dataset.min=hide?"":"1";box.querySelector(".hwg-head button").textContent=hide?"−":"+";
}

/* ---------- 小地图绘制 ---------- */
function drawMap(){
  var c=document.getElementById("hwGuideMap");if(!c)return;
  var g=c.getContext&&c.getContext("2d");if(!g)return;
  var s=cur(),sc=s&&getScene(s.scene);if(!sc)return;
  var S2=150,k=S2/960,ox=0,oy=(S2-600*k)/2;
  g.clearRect(0,0,S2,S2);g.save();
  g.beginPath();g.arc(75,75,73,0,Math.PI*2);g.clip();
  g.fillStyle="#111726";g.fillRect(0,0,S2,S2);
  var px=function(x){return ox+x*k},py=function(y){return oy+y*k};
  var b=sc.bounds||{x0:30,y0:80,x1:930,y1:560};
  g.fillStyle="rgba(70,62,48,.72)";g.fillRect(px(b.x0),py(b.y0),(b.x1-b.x0)*k,(b.y1-b.y0)*k);
  g.strokeStyle="rgba(201,162,39,.38)";g.lineWidth=1;g.strokeRect(px(b.x0),py(b.y0),(b.x1-b.x0)*k,(b.y1-b.y0)*k);
  (sc.walls||[]).forEach(function(w){g.fillStyle="rgba(20,20,28,.95)";g.fillRect(px(w.x),py(w.y),w.w*k,w.h*k)});
  (sc.exits||[]).forEach(function(e){
    g.fillStyle="rgba(90,200,190,.85)";
    g.fillRect(px(e.x),py(e.y),Math.max(4,e.w*k),Math.max(3,e.h*k));
  });
  (sc.spots||[]).forEach(function(sp){
    if(sp.show&&!sp.show())return;
    g.fillStyle="#ffd98a";g.beginPath();g.arc(px(sp.x),py(sp.y),2.6,0,Math.PI*2);g.fill();
  });
  try{
    if(typeof NPCS!=="undefined")(NPCS||[]).filter(function(n){return n.scene===s.scene&&(!n.show||n.show())}).forEach(function(n){
      g.fillStyle="#b9d8ff";g.beginPath();g.arc(px(n.x),py(n.y),1.8,0,Math.PI*2);g.fill();
    });
  }catch(e){}
  /* 玩家箭头 + 朝前光锥 */
  var X=px(s.px||480),Y=py(s.py||470);
  g.save();g.translate(X,Y);
  var cone=g.createRadialGradient(0,0,0,0,0,15);cone.addColorStop(0,"rgba(255,222,140,.42)");cone.addColorStop(1,"rgba(255,222,140,0)");
  g.fillStyle=cone;g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.fill();
  g.fillStyle="#ffe6a0";g.beginPath();g.moveTo(0,-6);g.lineTo(4.6,5);g.lineTo(0,2.4);g.lineTo(-4.6,5);g.closePath();g.fill();
  g.restore();g.restore();
  var near=document.getElementById("hwGuideNear");
  if(near){
    var ns=[];try{ns=(ROUTES[s.scene]||[]).slice(0,3)}catch(e){}
    near.innerHTML=ns.map(function(id){var t=getScene(id);return "<button type='button' data-room='"+safeHtml(id)+"' title='显示去"+safeHtml(t?t.name:id)+"的路线'>↑ "+safeHtml(t?t.name:id)+"</button>"}).join("");
  }
}

/* ---------- 任务点击 / 教学横幅 ---------- */
function choose(id){
  var t=state.tasks.filter(function(x){return x.id===id})[0];if(!t)return;
  /* revealStep>0 的任务：先只给线索，翻到指定步骤才点亮地面光点 */
  state.route=(t.revealStep>0)?null:t.point;state.open=true;state.step=0;state.active=t;
  var list=document.getElementById("hwGuideTasks");
  if(list)[].forEach.call(list.querySelectorAll(".hwg-task"),function(b){b.classList.toggle("on",b.dataset.id===id)});
  paintBanner();
}
function paintBanner(){
  var b=document.getElementById("hwGuideBanner");if(!b)return;
  if(!state.open){b.classList.remove("on");b.innerHTML="";return}
  var t=state.active;if(!t){b.classList.remove("on");return}
  var steps=t.steps||["（内容待填写）"],i=Math.min(state.step,steps.length-1);
  var hint=t.demo?"<small>功能演示 · 正式内容待主线润色后填入</small>":"";
  b.innerHTML="<div class='hwg-bt'>"+safeHtml(t.tag||"指引")+" · "+safeHtml(t.title)+hint+"</div>"+
    "<div class='hwg-body'>"+steps[i]+"</div>"+
    "<div class='hwg-bar'><i style='width:"+Math.round((i+1)/steps.length*100)+"%'></i></div>"+
    "<div class='hwg-foot'><span>"+(i+1)+" / "+steps.length+(state.route?" · 地面光点已指路":(t.revealStep>0?" · 继续查看会显示路线":""))+"</span><span>"+
      (i>0?"<button type='button' class='ghost' onclick='HWGuide.stepAct(-1)'>上一步</button> ":"")+
      "<button type='button' onclick='HWGuide.stepAct(1)'>"+(i<steps.length-1?"继续 ▸":"知道了")+"</button></span></div>";
  b.classList.add("on");
}
function stepAct(d){
  var t=state.active;if(!t)return;
  var n=(t.steps||[]).length;
  state.step+=d;
  if(t.revealStep>0&&state.step>=t.revealStep&&t.point)state.route=t.point;
  if(state.step>=n||state.step<0){closeBanner();return}
  paintBanner();
}
function closeBanner(){state.open=false;paintBanner()}
/* 供其他模块弹出一次性教学横幅，不指路、只讲说明 */
function teach(tag,title,steps){
  state.active={id:"teach_"+tag,tag:tag||"指引",title:title||"",steps:steps||[],demo:false};
  state.route=null;state.step=0;state.open=true;paintBanner();
}
function showRoute(sceneId){
  var t=getScene(sceneId);if(!t)return;
  var s=cur();if(!s)return;
  var p=scenePoint(sceneId);if(!p)return;
  state.active={id:"route_"+sceneId,tag:"路线",title:"去「"+t.name+"」",steps:[
    "从当前位置走到<b class='kw'>"+safeHtml(t.name)+"</b>的入口（画面里的出口标记）。",
    "路线："+safeHtml((routeList(s.scene,sceneId)||[s.scene,sceneId]).map(function(id){var x=getScene(id);return x?x.name:id}).join(" → "))
  ]};
  state.route=p;state.step=0;state.open=true;paintBanner();
}
function maybeIntro(){
  var s=cur();if(!s||!s.flags||s.flags.hwgIntroSeen||(s.chapter||0)<3)return;
  s.flags.hwgIntroSeen=true;
  state.active={id:"intro",demo:true,tag:"新功能",title:"指引面板上线了",steps:[
    "左上角多了一个<b class='kw'>圆形小地图</b>：蓝点是出口、金点是可互动的东西、白点是别人、箭头是你。",
    "小地图下面是任务列表：点一条，我会用<b class='kw'>地面金色光点</b>带你走过去，并弹出这一步该做什么。",
    "这些任务文案现在是<b class='kw'>示例</b>，正式引导等我们讨论主线和进度安排后再填。"
  ]};
  state.route=null;state.step=0;state.open=true;paintBanner();
}

/* ---------- 地面光点 ---------- */
function trailPoint(){
  var s=cur(),r=state.route;if(!s||!r||!s.scene)return null;
  if(r.scene===s.scene)return r;
  var rp=routeList(s.scene,r.scene);
  if(!rp||rp.length<2)return null;
  var sc=getScene(s.scene);if(!sc)return null;
  var ex=(sc.exits||[]).filter(function(e){return e.to===rp[1]})[0];if(!ex)return null;
  return {x:ex.x+(ex.w||0)/2,y:ex.y+(ex.h||0)/2,name:r.name};
}
function compose(t,g2){
  var s=cur(),p=trailPoint();if(!s||!p)return;
  var g=g2;
  if(!g){try{g=(typeof ctx!=="undefined")?ctx:(document.getElementById("cv")||{}).getContext("2d")}catch(e){return}}
  if(!g||!g.save)return;
  try{
    if(typeof modalOpen!=="undefined"&&modalOpen)return;
    var x0=s.px||480,y0=s.py||470,dx=p.x-x0,dy=p.y-y0,d=Math.hypot(dx,dy);
    if(d<12)return;
    g.save();g.globalCompositeOperation="lighter";
    var n=Math.max(5,Math.min(28,Math.floor(d/26)));
    for(var i=1;i<=n;i++){
      var u=i/(n+1),x=x0+dx*u,y=y0+dy*u;
      var pulse=.62+.38*Math.sin(t*4.2-i*.72);
      var rad=(3.4+1.5*Math.sin(i*.85+t*2.1))*pulse;
      var gr=g.createRadialGradient(x,y,0,x,y,rad*4.2);
      gr.addColorStop(0,"rgba(255,244,190,"+(.95*pulse)+")");
      gr.addColorStop(.28,"rgba(255,216,96,"+(.68*pulse)+")");
      gr.addColorStop(1,"rgba(255,190,50,0)");
      g.fillStyle=gr;g.beginPath();g.arc(x,y,rad*4.2,0,Math.PI*2);g.fill();
      g.fillStyle="rgba(255,252,226,"+(.9*pulse)+")";g.beginPath();g.arc(x,y,Math.max(1,rad*.36),0,Math.PI*2);g.fill();
      /* 细小白色粒子，像参考图里的微光 */
      var sx=x+Math.sin(i*12.9898+t*1.7)*17,sy=y+Math.cos(i*7.233+t*1.3)*13;
      g.fillStyle="rgba(255,255,240,"+(.35+.35*pulse)+")";g.beginPath();g.arc(sx,sy,.9,0,Math.PI*2);g.fill();
    }
    /* 目标点光环 */
    var rr2=13+Math.sin(t*3.4)*3;
    g.strokeStyle="rgba(255,222,120,"+(.45+.25*Math.sin(t*3.4))+")";g.lineWidth=2;
    g.beginPath();g.arc(p.x,p.y,rr2,0,Math.PI*2);g.stroke();
    g.restore();
  }catch(e){HWSoft.warn("guide-hud trail",e);try{g.restore()}catch(_){}}
}

/* ---------- 挂接 ---------- */
function hook(){
  /* 挂在绘制链末尾的视觉合成接口：不改 render 本体，也不影响任何按源码检查的自检 */
  if(window.HWAtmosphere&&typeof window.HWAtmosphere.compose==="function"&&!window.HWAtmosphere.compose.__hwg){
    var oldAtm=window.HWAtmosphere.compose;
    var wrapAtm=function(g,t){var r=oldAtm.apply(this,arguments);try{drawMap();compose(typeof t==="number"?t:Date.now()/1000,g)}catch(e){HWSoft.warn("guide-hud",e)}return r};
    HWHooks.chainOn(window.HWAtmosphere,"compose",wrapAtm,"hwg");
  }
  if(typeof window.renderHUD==="function"&&!window.renderHUD.__hwg){
    var oldHud=window.renderHUD;
    var wrapHud=function(){var r=oldHud.apply(this,arguments);try{refreshTasks();maybeIntro()}catch(e){HWSoft.warn("guide-hud hud",e)}return r};
    HWHooks.chain("renderHUD",wrapHud,"hwg");
  }
}

window.HWGuide={
  choose:choose,stepAct:stepAct,close:closeBanner,showRoute:showRoute,toggle:toggle,teach:teach,
  tasks:function(){refreshTasks();return state.tasks.slice()},
  state:function(){return {open:state.open,step:state.step,active:state.active&&state.active.id,route:state.route&&state.route.scene,target:trailPoint()}},
  compose:compose,drawMap:drawMap,refresh:refreshTasks,
  test:function(){return !!(document.getElementById("hwGuidePanel")&&document.getElementById("hwGuideMap")&&document.getElementById("hwGuideTasks")&&window.HWAtmosphere&&window.HWAtmosphere.compose&&window.HWAtmosphere.compose.__hwg)}
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();ensureDom();hook();refreshTasks()});
else{style();ensureDom();hook();refreshTasks()}
})();
