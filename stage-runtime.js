/* stage-runtime.js —— 统一的「地图规则层」运行时
 *
 * 概念：一张地图可以同时写好几套版本（规则），每套自己写明
 *   什么时候出现（第几天 / 来过几次 / 有什么标记 / 时段），
 *   这套版本里放哪些 NPC、在哪、说什么，
 *   进地图时弹哪段剧情、显示什么指引。
 * 玩家进地图时，引擎挑「条件成立且优先级最高」的一套来演。
 *
 * 只走既有扩展点，不改核心函数：
 *   - NPC：改 NPCS / HWRoster 里对象的 scene/x/y/lines（npcPool 读活对象）
 *   - 剧情：HWStorylets.openById
 *   - 指引：注入到 hwGuideTasks
 *   访问次数：S.exploration.visited[scene]
 */
(function(){
"use strict";
if(window.HWStage&&window.HWStage.__installed)return;
var LOCAL_KEY="hw_author_v1";
var config=null;         /* {version, maps:{ sceneId: { rules:[...] } }} */
var activeRule={};       /* sceneId -> rule id，当前生效的规则 */
var lastScene=null;

function warn(m,e){try{if(window.HWSoft&&HWSoft.warn)HWSoft.warn("stage "+m,e)}catch(_){}}
function obj(v){return v&&typeof v==="object"&&!Array.isArray(v)?v:{}}
function arr(v){return Array.isArray(v)?v:[]}
function str(v){return v==null?"":String(v)}
function num(v){if(v===""||v==null||v===undefined)return undefined;var n=Number(v);return isFinite(n)?n:undefined}
var testState=null;
function st(){
  if(testState)return testState;
  try{return typeof S!=="undefined"?S:null}catch(e){return null}
}

function sceneConfig(scene){return obj(obj(config&&config.maps)[scene])}
function visits(scene){
  var s=st();if(!s)return 0;
  try{return Number((((s.exploration||{}).visited)||{})[scene]||0)}catch(e){return 0}
}
function hasFlag(name){
  var s=st();if(!s||!name)return false;
  return !!((s.flags||{})[name]||((s.storylets||{}).flags||{})[name]);
}
function condOk(r,scene){
  var s=st();if(!s)return false;
  var day=Number(s.day||1),year=Number(s.year||1),period=Number(s.period||0);
  var dmin=num(r.dayMin),dmax=num(r.dayMax);
  if(dmin!==undefined&&day<dmin)return false;
  if(dmax!==undefined&&day>dmax)return false;
  var ymax=num(r.yearMax);if(ymax!==undefined&&year>ymax)return false;
  var ymin=num(r.yearMin);if(ymin!==undefined&&year<ymin)return false;
  var pmin=num(r.periodMin),pmax=num(r.periodMax),p=num(r.period);
  if(pmax===undefined&&p!==undefined){pmin=p;pmax=p}
  if(pmin!==undefined&&period<pmin)return false;
  if(pmax!==undefined&&period>pmax)return false;
  var vmin=num(r.visitsMin),vmax=num(r.visitsMax),v=visits(scene||s.scene||lastScene);
  if(vmin!==undefined&&v<vmin)return false;
  if(vmax!==undefined&&v>vmax)return false;
  if(str(r.flag)&&!hasFlag(str(r.flag)))return false;
  if(str(r.notFlag)&&hasFlag(str(r.notFlag)))return false;
  if(str(r.after)){
    var seen=obj(obj(s.storylets).seen);
    if(!seen[str(r.after)])return false;
  }
  return true;
}
function ruleOk(r){return condOk(r,st()&&st().scene||lastScene)}
function pickRule(scene){
  var rules=arr(sceneConfig(scene).rules).filter(function(r){return condOk(r,scene)});
  rules.sort(function(a,b){return (num(b.priority)||0)-(num(a.priority)||0)});
  return rules[0]||null;
}

/* ===== NPC：把规则里点名的 NPC 挪到这张地图、改台词；没点名的保持不动 ===== */
function npcBase(id){
  var R=window.HWRoster,p=null;
  try{if(R&&typeof R.profile==="function")p=R.profile(id)}catch(e){}
  if(!p&&typeof NPCS!=="undefined"&&Array.isArray(NPCS)){
    p=NPCS.find(function(x){return x&&x.id===id})||null;
  }
  return p||{};
}
function applyNpcs(scene,rule){
  var list=arr(rule&&rule.npcs);if(!list.length)return 0;
  var R=window.HWRoster,n=0;
  list.forEach(function(rec){
    rec=obj(rec);var id=str(rec.id);if(!id)return;
    /* profile() 里 DEFINED(def.*) 优先级最高：用 define 传完整字段即可覆盖任意来源的 NPC */
    var base=npcBase(id);
    var full={
      id:id,
      name:str(rec.name)||str(base.name)||id,
      scene:scene,
      x:num(rec.x)!==undefined?num(rec.x):(num(base.x)!==undefined?num(base.x):480),
      y:num(rec.y)!==undefined?num(rec.y):(num(base.y)!==undefined?num(base.y):360),
      color:str(base.color),hair:str(base.hair),hairStyle:str(base.hairStyle),friend:!!base.friend
    };
    var ok=false;
    if(R&&typeof R.define==="function"){try{ok=R.define(full)}catch(e){warn("define "+id,e)}}
    /* 台词走 HWContent 覆盖通道：profile() 会把 def.lines 叠加，所以台词不能放 define 里。
       npcOverride() 返回的对象会整体替换显示用 NPC 的台词。 */
    var lines=arr(rec.lines).length?arr(rec.lines).map(str):null;
    /* 官方整段替换通道：HWRoster.replaceLines，避免台词叠加 */
    if(lines&&R&&typeof R.replaceLines==="function"){try{R.replaceLines(id,lines)}catch(e){warn("replaceLines "+id,e)}}
    /* 同时在 NPCS 里改一份，保证 npcPool 直接读老表时也一致 */
    if(typeof NPCS!=="undefined"&&Array.isArray(NPCS)){
      var e=NPCS.find(function(x){return x&&x.id===id});
      if(e){Object.assign(e,{name:full.name,scene:scene,x:full.x,y:full.y});if(lines)e.lines=lines;ok=true}
    }
    if(ok)n++;
  });
  return n;
}
function fireEvent(rule){
  var id=str(rule&&rule.event);if(!id)return false;
  if(!window.HWStorylets||typeof HWStorylets.openById!=="function")return false;
  var s=st();
  try{
    if(s){s.storylets=s.storylets||{};s.storylets.seen=s.storylets.seen||{};
      if(rule.eventOnce!==false&&s.storylets.seen[id])return false;
      s.storylets.seen[id]=true;
      if(typeof saveGame==="function")saveGame();}
  }catch(e){}
  return HWStorylets.openById(id);
}
/* ===== 事件池：一张地图可以同时挂几十个事件，按权重随机抽，条件/冷却/只演一次都在这里 ===== */
function poolLedger(scene){
  var s=st();if(!s)return null;
  s.stagePool=s.stagePool&&typeof s.stagePool==="object"?s.stagePool:{};
  s.stagePool[scene]=obj(s.stagePool[scene]);
  s.stagePool[scene].seen=obj(s.stagePool[scene].seen);
  s.stagePool[scene].last=obj(s.stagePool[scene].last);
  return s.stagePool[scene];
}
function poolOk(e,scene,skipId){
  e=obj(e);var id=str(e.id);if(!id||id===skipId)return false;
  if(e.on===false)return false;
  var mode=str(e.mode)||"random";
  if(mode!=="random"&&mode!=="auto")return false;   /* spot/manual 交给文本运行时装入口 */
  if(!condOk(e,scene))return false;
  var led=poolLedger(scene),s=st();
  if(e.once!==false&&led&&led.seen[id])return false;
  var cd=num(e.cooldown)||0;
  if(cd>0&&led&&s){
    var last=num(led.last[id]);
    if(last!==undefined&&Number(s.day||1)-last<cd)return false;
  }
  return true;
}
function firePool(scene,skipId){
  var list=arr(sceneConfig(scene).pool).filter(function(e){return poolOk(e,scene,skipId)});
  if(!list.length)return null;
  /* 自动剧情优先；其余按权重抽一个 */
  var auto=list.filter(function(e){return str(obj(e).mode)==="auto"});
  var pool=auto.length?auto:list;
  var total=0;
  pool.forEach(function(e){var w=num(obj(e).weight);total+=(w===undefined||w<=0)?1:w});
  var roll=Math.random()*total,pick=null;
  for(var i=0;i<pool.length;i++){
    var w2=num(obj(pool[i]).weight);roll-=((w2===undefined||w2<=0)?1:w2);
    if(roll<=0){pick=pool[i];break}
  }
  pick=pick||pool[pool.length-1];
  var id=str(obj(pick).id),led=poolLedger(scene),s=st();
  try{
    if(led)led.seen[id]=true;
    if(led&&s)led.last[id]=Number(s.day||1);
    if(typeof saveGame==="function")saveGame();
  }catch(e){}
  if(window.HWStorylets&&typeof HWStorylets.openById==="function")HWStorylets.openById(id);
  return id;
}
function injectGuide(scene,rule){
  var text=arr(rule&&rule.guide).map(str).filter(Boolean);
  if(!text.length)return;
  var box=document.getElementById("hwGuideTasks");if(!box)return;
  var id="hwStageTask";var old=document.getElementById(id);if(old)old.remove();
  var btn=document.createElement("button");
  btn.type="button";btn.className="hwg-task";btn.id=id;
  btn.innerHTML="<span class='hwg-tag'>指引</span><span class='hwg-title'>"+
    str(rule.name||"这条地图的剧情")+"</span><span class='hwg-go'>▸</span>";
  btn.onclick=function(){
    if(typeof showModal==="function")showModal(str(rule.name||"剧情指引"),
      "<p class='lead'>"+str(sceneConfig(scene).name||scene)+"</p>"+
      text.map(function(t){return "<p>"+t+"</p>"}).join(""));
  };
  box.insertBefore(btn,box.firstChild);
}

function enter(scene){
  lastScene=scene;
  var rule=pickRule(scene);
  activeRule[scene]=rule?(rule.id||""):null;
  var n=rule?applyNpcs(scene,rule):0;
  var fired=rule?fireEvent(rule):false;
  var skipId=rule?str(rule.event):"";
  var poolId=fired?null:firePool(scene,skipId);
  if(rule)setTimeout(function(){injectGuide(scene,rule)},120);
  return{scene:scene,rule:rule?(rule.id||""):null,npcs:n,event:fired,pool:poolId};
}

function applyConfig(o){
  var c=obj(o&&o.stage?o.stage:(o&&o.game?o.game:null));
  if(c&&c.maps)config=c;
  return{scenes:Object.keys(obj(config&&config.maps)).length};
}
function loadLocal(){
  var o=null;try{o=JSON.parse(localStorage.getItem(LOCAL_KEY)||"null")}catch(e){}
  if(o&&o.stage)return applyConfig(o);
  return null;
}

window.HWStage={
  __installed:true,apply:applyConfig,loadLocal:loadLocal,enter:enter,
  ruleFor:function(scene){return activeRule[scene]||null},
  config:function(){return config},
  setStateForTest:function(s){testState=s},
  test:function(){return true}
};
loadLocal();

/* 场景进入时触发：挂在 HWScene 事件上（既有扩展点，不包装 changeScene） */
function ready(){
  if(ready.__h)return;ready.__h=true;
  if(window.HWScene&&typeof HWScene.on==="function"){
    HWScene.on("entered",function(ctx){if(ctx&&ctx.id)setTimeout(function(){enter(ctx.id)},60)});
  }
}
ready();
})();
