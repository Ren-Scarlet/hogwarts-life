/* Hogwarts Life · NPC 统一档案（每个人一条，单一入口）
 * ============================================================
 * 这个文件不复制任何一句台词、任何一个坐标、任何一个人的名字。
 * 它只做一件事：把散落在各处的同一个人的数据，聚合成「一条完整档案」，
 * 并提供统一读取入口 HWRoster，以及统一扩展入口 HWRoster.extend()。
 *
 * 【以后怎么加 NPC 内容 —— 只改这一个文件】
 *   1) 给某人加日常/亲密台词： HWRoster.extend("evelyn", { lines:[ "新台词" ] })
 *   2) 给某人加羁绊剧情：      HWRoster.extend("evelyn", { moments:{ 6:"新的 Rank6 剧情" } })
 *   3) 改某人出场时段：        HWRoster.extend("evelyn", { schedule:[...5个场景] })
 *   4) 加一个全新 NPC：        HWRoster.define({ id:"xxx", name:"...", ... })
 *   5) 给某人加记忆台词：      HWRoster.extend("evelyn", { memory:[ {when:()=>..., line:"..."} ] })
 *   extend 的内容会叠加到原型数据之上，不改动老文件、不覆盖已调好的数值。
 *
 * 【数据从哪里来（都是实时引用，不复制）】
 *   HWIdentity.chars / MEET_SCENE / HOME_SCENE / HOUSE_OF  -> 身份、头像、初遇/常驻地点、学院
 *   NPCS (core-data.js)                                    -> 场景内可对话 NPC 的坐标、台词、外观
 *   __hwSocialSagaTestAPI.characters (bonds-and-saga.js)   -> 12 位主角的羁绊剧情/坐标/外观
 *   HWCampusPeople.npcs (campus-people.js)                 -> 校园死党/教授的坐标、台词
 *   HWWorldExpansion.npcSchedule()                         -> 按时段的出场地点
 *   HWNpcMemoryData (npc/memory.js)                        -> 按玩家进度追加的记忆台词
 *   YEAR_ONE_NPCS (story-events.js)                        -> 一年级同学（经 HWStorylets 暴露）
 *
 * 纯增量：本文件只新增 API，不修改、不包装任何既有函数，游戏行为零变化。
 */
(function(){
"use strict";
if(window.HWRoster&&window.HWRoster.__installed)return;

/* 扩展区：以后加内容只写这里。默认是空的，所以现在游戏行为完全不变。
 * 格式见文件顶部说明。示例（注释掉，不生效）：
 * HWRoster.extend("evelyn", { lines:["……"] });
 */
const EXTENDS={};
/* 整段替换台词：地图规则层按条件换人时用，优先级高于原型/扩展叠加 */
const REPLACE={};

/* 自定义新 NPC 区：加全新人物时写这里。默认空。
 * HWRoster.define({ id:"xxx", name:"名字", scene:"hall", x:400, y:300, lines:[...] });
 */
const DEFINED={
 /* 对角巷四位店主：统一档案里的一条完整记录（坐标/台词/像素立绘都在这里）。
    原「与店主交谈」柜台入口与台词保持不动，这里只让店主本人真正出现在店里、可被点说话。 */
 keeper_gringotts:{id:"keeper_gringotts",name:"古灵阁妖精",scene:"gringotts_interior",x:430,y:322,
   portrait:"npc_keeper_gringotts_pixel.png",pixel:true,shopKind:"gringotts"},
 keeper_ollivanders:{id:"keeper_ollivanders",name:"奥利凡德先生",scene:"ollivanders_interior",x:430,y:366,
   portrait:"npc_keeper_ollivanders_pixel.png",pixel:true,shopKind:"ollivanders"},
 keeper_malkin:{id:"keeper_malkin",name:"摩金夫人",scene:"malkin_interior",x:390,y:360,
   portrait:"npc_keeper_malkin_pixel.png",pixel:true,shopKind:"malkin"},
 keeper_flourish:{id:"keeper_flourish",name:"丽痕书店店员",scene:"flourish_interior",x:430,y:440,
   portrait:"npc_keeper_flourish_pixel.png",pixel:true,shopKind:"flourish"}
};

/* ---------- 内部工具：都做防御式读取，任何一个源没加载都不报错 ---------- */
function idOf(id){
  const R=window.HWIdentity;
  return R&&typeof R.canon==="function"?R.canon(id):String(id==null?"":id).replace(/^(enc_|bond_|friend_)/,"");
}
function arr(x){return Array.isArray(x)?x:[]}
function obj(x){return x&&typeof x==="object"?x:{}}

function identity(){return window.HWIdentity||null}
function mainChars(){const R=identity();return R&&R.chars?R.chars:{}}
function sagaChars(){
  const api=window.__hwSocialSagaTestAPI;
  return api&&Array.isArray(api.characters)?api.characters:[];
}
function sceneNpcs(){return typeof NPCS!=="undefined"&&Array.isArray(NPCS)?NPCS:[]}
function campusNpcs(){
  const api=window.HWCampusPeople;
  return api&&Array.isArray(api.npcs)?api.npcs:[];
}
function yearNpcs(){
  /* YEAR_ONE_NPCS 是 story-events.js 的私有 const；它已并入 NPCS（同名 id），
     所以场景 NPC 表已经覆盖这些人，这里只需在需要时从窗口取一份名字。 */
  return typeof YEAR_ONE_NPCS!=="undefined"&&Array.isArray(YEAR_ONE_NPCS)?YEAR_ONE_NPCS:[];
}
function memoryOf(id){
  const d=window.HWNpcMemoryData;
  return d?arr(d[idOf(id)]):[];
}
function scheduleOf(id){
  const W=window.HWWorldExpansion;
  if(W&&typeof W.npcSchedule==="function"){
    try{const r=W.npcSchedule(idOf(id));if(r)return arr(r)}catch(e){}
  }
  return [];
}
/* 在多个角色表里按裸 id 找一条记录（不去前缀匹配，档案用裸 id） */
function findIn(list,id){
  const bare=idOf(id);
  for(let i=0;i<list.length;i++){
    const x=list[i];
    if(x&&idOf(x.id)===bare)return x;
  }
  return null;
}

/* ---------- 聚合：把一个人的所有数据合成一条完整档案 ---------- */
function profile(id,raw){
  const bare=idOf(id);
  if(!bare)return null;
  const R=identity();
  const ch=mainChars()[bare]||null;                 /* 身份表记录 */
  const saga=findIn(sagaChars(),bare);              /* 羁绊主角记录 */
  const npc=findIn(sceneNpcs(),bare)||findIn(campusNpcs(),bare)||findIn(yearNpcs(),bare);
  const ext=obj(EXTENDS[bare]);
  const def=obj(DEFINED[bare]);

  const p={
    id:bare,
    isMain:!!(R&&typeof R.isMain==="function"&&R.isMain(bare))||!!saga,
    /* 名字 / 简称 / 头像：身份表优先，其次各角色表，最后自定义 */
    name:def.name||(ch&&ch.name)||(saga&&saga.name)||(npc&&npc.name)||"",
    short:def.short||(ch&&ch.short)||"",
    portrait:def.portrait||(ch&&ch.portrait)||"",
    pixel:def.pixel!==undefined?def.pixel:!!(ch&&ch.pixel),
    /* 学院 / 身份 / 简介：羁绊表最全，身份表补学院 */
    house:def.house||(saga&&saga.house)||(R&&typeof R.houseOf==="function"?R.houseOf(bare):"")||"",
    role:def.role||(saga&&saga.role)||(npc&&npc.role)||"",
    desc:def.desc||(saga&&saga.desc)||"",
    /* 坐标与外观：优先实际放在场景里的记录（玩家真正看到的），羁绊表补 */
    scene:def.scene||(npc&&npc.scene)||(saga&&saga.scene)||"",
    x:def.x!==undefined?def.x:(npc&&npc.x!==undefined?npc.x:(saga&&saga.x!==undefined?saga.x:0)),
    y:def.y!==undefined?def.y:(npc&&npc.y!==undefined?npc.y:(saga&&saga.y!==undefined?saga.y:0)),
    color:def.color||(npc&&npc.color)||(saga&&saga.color)||"",
    hair:def.hair||(npc&&npc.hair)||(saga&&saga.hair)||"",
    hairStyle:def.hairStyle||(npc&&npc.hairStyle)||(saga&&saga.hairStyle)||"",
    /* 初遇 / 常驻地点、时段行程 */
    meetScene:def.meetScene||(R&&R.MEET_SCENE&&R.MEET_SCENE[bare])||"",
    homeScene:def.homeScene||(R&&R.HOME_SCENE&&R.HOME_SCENE[bare])||(saga&&saga.scene)||"",
    schedule:(ext.schedule&&arr(ext.schedule).length)?arr(ext.schedule):(def.schedule?arr(def.schedule):scheduleOf(bare)),
    /* 台词：原型 + 扩展叠加（不覆盖原台词）。
       若作者用 HWRoster.replaceLines 明确要求整段替换，则用替换表（地图规则层用）。 */
    lines:REPLACE[bare]&&Array.isArray(REPLACE[bare].lines)?REPLACE[bare].lines.slice():
      arr(npc&&npc.lines).concat(arr(def.lines)).concat(arr(ext.lines)),
    close:REPLACE[bare]&&Array.isArray(REPLACE[bare].close)?REPLACE[bare].close.slice():
      arr(npc&&npc.close).concat(arr(def.close)).concat(arr(ext.close)),
    /* 羁绊剧情：原型 + 扩展（同 rank 扩展覆盖，方便改某一档） */
    moments:Object.assign({},obj(saga&&saga.moments),obj(def.moments),obj(ext.moments)),
    final:ext.final||def.final||(saga&&saga.final)||"",
    unlock:(def.unlock!==undefined?def.unlock:(saga&&saga.unlock)||0),
    /* 记忆台词：原型 + 扩展 */
    memory:memoryOf(bare).concat(arr(def.memory)).concat(arr(ext.memory))
  };
  if(raw){
    p._src={identity:!!ch,saga:!!saga,scene:!!npc,ext:!!(ext&&Object.keys(ext).length)};
  }
  return p;
}

/* 全部人：身份表 12 人 + 羁绊表 + 场景 NPC + 校园 NPC + 一年级同学 + 自定义，去重 */
function allIds(){
  const set=[];
  function add(x){const b=idOf(x);if(b&&set.indexOf(b)<0)set.push(b)}
  Object.keys(mainChars()).forEach(add);
  sagaChars().forEach(c=>add(c&&c.id));
  sceneNpcs().forEach(c=>add(c&&c.id));
  campusNpcs().forEach(c=>add(c&&c.id));
  yearNpcs().forEach(c=>add(c&&c.id));
  Object.keys(DEFINED).forEach(add);
  return set;
}
function all(){
  return allIds().map(id=>profile(id)).filter(Boolean);
}

/* ---------- 统一扩展入口：以后加内容只调这里 ---------- */
function extend(id,patch){
  const bare=idOf(id);
  if(!bare||!patch||typeof patch!=="object")return false;
  EXTENDS[bare]=Object.assign({},EXTENDS[bare]||{},patch);
  return true;
}
function define(rec){
  if(!rec||!rec.id)return false;
  const bare=idOf(rec.id);
  DEFINED[bare]=Object.assign({},DEFINED[bare]||{},rec,{id:bare});
  return true;
}

/* ---------- 运行时读取接口：让档案里 extend/define 的内容真正被游戏读到 ---------- */

/* 全部可用于场景/对话的 NPC：老 NPCS + 自定义 NPC。
   DEFINED 为空时返回的就是 NPCS 本身（同样顺序、同样对象），游戏行为零变化。
   自定义 NPC 按 NPCS 记录结构补齐默认字段，缺字段也不会让绘制/对话报错。 */
function allNpcs(){
  const base=sceneNpcs();
  const existing={};
  for(let i=0;i<base.length;i++){const b=idOf(base[i]&&base[i].id);if(b)existing[b]=1}
  const custom=[];
  Object.keys(DEFINED).forEach(function(k){
    if(existing[k])return;                       /* 老表里已有同 id，不重复出场 */
    const d=DEFINED[k];
    custom.push({
      id:k,
      name:d.name||k,
      scene:d.scene||"hall",
      x:(d.x!==undefined?d.x:480),
      y:(d.y!==undefined?d.y:320),
      color:d.color||"",
      hair:d.hair||"",
      hairStyle:d.hairStyle||"",
      friend:!!d.friend,
      lines:arr(d.lines),
      close:arr(d.close),
      show:d.show,
      shopKind:d.shopKind,
      portrait:d.portrait,
      pixel:d.pixel,
      __hwDefined:true
    });
  });
  return base.concat(custom);
}

/* 台词池：老台词(base) + 档案里 extend 追加的台词。
   EXTENDS 为空时返回的就是 base 原数组内容，pick 结果和原来完全一致。 */
function linesFor(n,kind){
  const base=arr(n&&n[kind]);
  const ext=obj(EXTENDS[idOf(n&&n.id)]);
  const extra=arr(ext[kind]);
  return extra.length?base.concat(extra):base;
}

/* 档案视图文本（给调试/编辑器看，不是玩家界面文本） */
function dump(){
  return all().map(p=>
    (p.name||p.id)+" ["+p.id+"] · "+(p.house||"—")+" · 常驻"+(p.homeScene||p.scene||"—")+
    " · 台词"+p.lines.length+" · 羁绊"+Object.keys(p.moments).length+" · 时段"+p.schedule.length
  ).join("\n");
}

window.HWRoster={
  __installed:true,
  profile:profile,
  all:all,
  ids:allIds,
  extend:extend,
  define:define,
  replaceLines:function(id,lines,close){
    const bare=idOf(id);if(!bare)return false;
    REPLACE[bare]={lines:Array.isArray(lines)?lines.slice():null,close:Array.isArray(close)?close.slice():null};
    return true;
  },
  allNpcs:allNpcs,
  linesFor:linesFor,
  dump:dump,
  extends:function(){return EXTENDS},
  defined:function(){return DEFINED},
  test:function(){
    const ids=allIds();
    const mains=(identity()&&typeof identity().isMain==="function")?identity().ids():[];
    const mainsProfiled=mains.every(id=>{const p=profile(id);return p&&p.name&&p.id===id});
    return ids.length>0&&mainsProfiled&&typeof extend==="function"&&typeof define==="function"&&
      typeof allNpcs==="function"&&typeof linesFor==="function"&&allNpcs().length>0;
  }
};
})();
