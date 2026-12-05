/* Hogwarts Life · 统一角色身份注册表（single source of truth）
 * 目的：同一个角色在游戏里可能有多种 id 形态——
 *   人物志 / 羁绊 / 好感存档用的裸 id：evelyn
 *   古灵阁初遇 NPC：enc_evelyn
 *   列车初遇 NPC：enc_evelyn
 *   球场羁绊 NPC：bond_evelyn
 * 过去每个模块各自写一套「去前缀」逻辑，漏一处就出现「找不到档案 / 立绘不显示」。
 * 这里把归一化、姓名、立绘、档案入口集中到一处，所有模块统一调用。
 * 纯增量：不改动任何既有剧情、数值、检定与存档结构。
 */
(function(){
"use strict";
if(window.HWIdentity&&window.HWIdentity.__installed)return;

/* 12 位可攻略角色的统一档案：裸 id 为准 */
const CHARS={
 evelyn:{name:"伊芙琳·雷德",short:"伊芙琳",portrait:"npc_evelyn_pixel.png",pixel:true},
 erin:{name:"艾琳·韦斯特",short:"艾琳",portrait:"npc_erin_pixel.png",pixel:true},
 selena:{name:"赛琳娜·弗利",short:"赛琳娜",portrait:"npc_selena.webp",pixel:false},
 phoebe:{name:"菲比·克洛弗",short:"菲比",portrait:"npc_phoebe_pixel.png",pixel:true},
 vera:{name:"维拉·林奇",short:"维拉",portrait:"",pixel:false},
 hannah:{name:"汉娜·米勒",short:"汉娜",portrait:"npc_hannah_pixel.png",pixel:true},
 nora:{name:"诺拉·芬奇",short:"诺拉",portrait:"",pixel:false},
 violet:{name:"维奥莱特·卡文迪许",short:"维奥莱特",portrait:"npc_violet_pixel.png",pixel:true},
 serina:{name:"瑟琳娜·沙菲克",short:"瑟琳娜",portrait:"npc_serina.webp",pixel:false},
 chloe:{name:"克洛伊·德拉库尔",short:"克洛伊",portrait:"",pixel:false},
 gwen:{name:"格温·马科托",short:"格温",portrait:"npc_gwen_pixel.png",pixel:true},
 ophelia:{name:"奥菲莉娅·林奇",short:"奥菲莉娅",portrait:"npc_ophelia_pixel.png",pixel:true}
};

/* 归一化：剥掉一切身份前缀，得到裸 id。这是全游戏唯一的认人规则。 */
function canon(id){
 if(id==null)return "";
 let s=String(id);
 let prev;
 do{prev=s;s=s.replace(/^(enc_|bond_|friend_)/,"")}while(s!==prev);
 return s;
}
function isMain(id){return !!CHARS[canon(id)]}
function data(id){const c=CHARS[canon(id)];return c||null}
function name(id){const c=data(id);return c?c.name:""}
function shortName(id){const c=data(id);return c?c.short:""}
function portrait(id){const c=data(id);return c?c.portrait:""}
function isPixel(id){const c=data(id);return !!(c&&c.pixel)}
function ids(){return Object.keys(CHARS)}

/* ===== 角色「此刻真实所在地」——唯一权威，档案显示与前往都用它 =====
 * 关键教训：绝不能把 CHARACTERS 里的常驻 scene（如伊芙琳=quidditch）当成「当前地点」。
 * 入学前她还在对角巷/列车初遇，城堡球场那时根本不存在这个角色；一键 changeScene 过去
 * 会从对角巷瞬移到未解锁的球场，是严重 bug。这里按剧情阶段算出真正能找到她的地方。 */
/* 初遇地点：一年级分院前，角色出现在哪（与 year1-schedule.js 的 encounterNpcs 对齐） */
const MEET_SCENE={
 evelyn:"gringotts_interior",   /* 古灵阁柜台 */
 violet:"malkin_interior",      /* 摩金夫人长袍店 */
 selena:"train",hannah:"train",erin:"train",nora:"train",gwen:"train" /* 列车初遇（TRAIN_ENCOUNTERS 实际 5 人） */
};
/* 入学后羁绊常驻地点——严格照抄 bonds-and-saga.js 的 CHARACTERS.scene，不可臆造 */
const HOME_SCENE={
 evelyn:"quidditch",erin:"duelroom",selena:"library",phoebe:"greenhouse",
 vera:"library",hannah:"common",nora:"greenhouse",violet:"common",
 serina:"courtyard",chloe:"hogsmeade",gwen:"staircase",ophelia:"corridor"
};
/* 角色学院：公共休息室(common)是按玩家学院渲染的「我的塔楼」，异院学生不该出现在这里 */
const HOUSE_OF={
 evelyn:"格兰芬多",erin:"格兰芬多",gwen:"格兰芬多",
 selena:"拉文克劳",phoebe:"拉文克劳",vera:"拉文克劳",ophelia:"拉文克劳",
 hannah:"赫奇帕奇",nora:"赫奇帕奇",
 violet:"斯莱特林",serina:"斯莱特林",
 chloe:"布斯巴顿"
};
/* 被移出学院休息室的异院角色，在庭院里的固定站位（避开庭院原有 NPC） */
const RELOCATED_POS={hannah:{x:170,y:360},violet:{x:360,y:400}};
/* 唯一的「角色当前常驻地点」规则：地图刷新与档案寻访都调用它，永不分叉。
   common 只给同院角色；异院角色改到全院都会经过的庭院 courtyard。 */
function homeOf(id){
 const bare=canon(id);
 const base=HOME_SCENE[bare];
 if(base==="common"){
   const h=HOUSE_OF[bare];
   const s=(typeof state==="function")?state():((typeof S!=="undefined")?S:null);
   const mine=(s&&s.house&&typeof HOUSES!=="undefined"&&HOUSES[s.house])?HOUSES[s.house].name:"";
   if(h&&mine&&h!==mine)return "courtyard";
 }
 return base;
}
function homePos(id){
 const bare=canon(id);
 return homeOf(bare)==="courtyard"&&RELOCATED_POS[bare]?RELOCATED_POS[bare]:null;
}
/* 行程落点的唯一学院过滤：common/dorm 是「按玩家学院投射」的塔楼，
   异院学生必须改到庭院。绘制、交互、迷你地图、找人面板和委托都调用这里，
   不再出现「档案说在庭院、人却站在我的休息室里」。 */
function filterHousePlace(id,place){
 const bare=canon(id),house=HOUSE_OF[bare];
 if(!house||place!=="common"&&place!=="dorm")return place;
 const s=(typeof state==="function")?state():((typeof S!=="undefined")?S:null);
 const mine=(s&&s.house&&typeof HOUSES!=="undefined"&&HOUSES[s.house])?HOUSES[s.house].name:"";
 if(!mine||house===mine)return place;
 return homePos(bare)?"courtyard":(homeOf(bare)||"courtyard");
}
/* 游戏里还没真正建好 / 剧情未开放的场景，不作为可前往目标 */
function sceneOpen(sc){
 if(!sc)return false;
 if(typeof SCENES!=="undefined"&&!SCENES[sc])return false;
 return true;
}
/* 是否仍处于分院前（对角巷 ch0 / 列车 ch1 / 开学宴未分院 ch2）。
   chapter: 0=对角巷 1=列车 2=开学宴分院中 3+=入学后；S.house 分院后才写入。 */
function beforeSorting(){
 const s=(typeof state==="function")?state():((typeof S!=="undefined")?S:null);
 if(!s)return true;
 if(!s.house)return true;
 const ch=Number(s.chapter)||0;
 const yr=(typeof yearNumber==="function")?yearNumber():Number(s.year||1);
 return yr<=1&&ch<3;
}
/* 店铺室内场景：不在 ROUTES/EXP_PLACES 里，需先到对角巷再点店铺招牌进入 */
const SHOP_HUB={gringotts_interior:"diagon",malkin_interior:"diagon",ollivanders_interior:"diagon",
 flourish_interior:"diagon",petshop_interior:"diagon",leaky_interior:"diagon"};
/* 返回 {scene,name,phase,via,guide}：
   scene=角色真实所在场景；via=可走到的枢纽场景（店铺为 diagon）；guide=给玩家的文字指引 */
function currentPlace(id){
 const bare=canon(id);
 if(!CHARS[bare])return null;
 const s=(typeof state==="function")?state():((typeof S!=="undefined")?S:null);
 const before=beforeSorting();
 let sc,phase;
 if(before){
   const meet=MEET_SCENE[bare];
   sc=meet&&sceneOpen(meet)?meet:null;
   phase="初遇";
 }else{
   const home=homeOf(bare);
   sc=home&&sceneOpen(home)?home:null;
   phase="在校";
 }
 /* 兜底：若目标场景因存档差异不存在，退回当前场景，绝不给一个瞬移目标 */
 if(!sc)sc=(s&&s.scene)||"hall";
 const nm=(typeof SCENES!=="undefined"&&SCENES[sc]&&SCENES[sc].name)?SCENES[sc].name:sc;
 const hub=SHOP_HUB[sc];
 const via=hub||sc;                       /* 能沿路线走到的目标 */
 const guide=hub?("先到对角巷，再点「"+nm+"」的招牌进店找她"):("沿路线前往「"+nm+"」找她");
 return {scene:sc,name:nm,phase:phase,before:before,via:via,isShop:!!hub,guide:guide};
}

/* 统一档案入口：可攻略角色一律走羁绊档案（含 Rank/好感/见面 + 完整人物志 + 立绘 + 回响 + 修罗场），
   普通 NPC 走 npc-identity 的普通档案。所有「查看人物档案」按钮都调用它。 */
function openProfile(id){
 const bare=canon(id);
 if(CHARS[bare]&&typeof window.openBondCharacter==="function"){
   try{window.openBondCharacter(bare);return true}catch(e){HWSoft.warn("npc-identity-registry",e)}
 }
 const api=window.HWNPCIdentity;
 if(api&&typeof api.openRaw==="function"){api.openRaw(bare);return true}
 return false;
}

window.HWIdentity={
 __installed:true,
 canon:canon,isMain:isMain,data:data,name:name,shortName:shortName,
 portrait:portrait,isPixel:isPixel,ids:ids,openProfile:openProfile,chars:CHARS,
 currentPlace:currentPlace,beforeSorting:beforeSorting,MEET_SCENE:MEET_SCENE,HOME_SCENE:HOME_SCENE,
 homeOf:homeOf,homePos:homePos,filterHousePlace:filterHousePlace,
 houseOf:function(id){return HOUSE_OF[canon(id)]||""},
 test:function(){
  if(!window.HWIdentity)return false;
  const okAll=ids().length===12&&ids().every(function(k){
    return canon("enc_"+k)===k&&canon("bond_"+k)===k&&canon("enc_bond_"+k)===k&&!!CHARS[k].name;
  });
  return !!okAll&&typeof canon==="function"&&typeof openProfile==="function";
 }
};
})();
