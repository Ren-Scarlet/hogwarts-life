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
 vera:{name:"维拉·霍尔特",short:"维拉",portrait:"",pixel:false},
 hannah:{name:"汉娜·米勒",short:"汉娜",portrait:"",pixel:false},
 nora:{name:"诺拉·芬奇",short:"诺拉",portrait:"",pixel:false},
 violet:{name:"维奥莱特·卡文迪许",short:"维奥莱特",portrait:"npc_violet_pixel.png",pixel:true},
 serina:{name:"瑟琳娜·沙菲克",short:"瑟琳娜",portrait:"npc_serina.webp",pixel:false},
 chloe:{name:"克洛伊·莫罗",short:"克洛伊",portrait:"",pixel:false},
 gwen:{name:"格温·马科托",short:"格温",portrait:"",pixel:false},
 ophelia:{name:"奥菲莉娅·塞尔温",short:"奥菲莉娅",portrait:"",pixel:false}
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

/* 统一档案入口：可攻略角色一律走羁绊档案（含 Rank/好感/见面 + 完整人物志 + 立绘 + 回响 + 修罗场），
   普通 NPC 走 npc-identity 的普通档案。所有「查看人物档案」按钮都调用它。 */
function openProfile(id){
 const bare=canon(id);
 if(CHARS[bare]&&typeof window.openBondCharacter==="function"){
   try{window.openBondCharacter(bare);return true}catch(e){}
 }
 const api=window.HWNPCIdentity;
 if(api&&typeof api.openRaw==="function"){api.openRaw(bare);return true}
 return false;
}

window.HWIdentity={
 __installed:true,
 canon:canon,isMain:isMain,data:data,name:name,shortName:shortName,
 portrait:portrait,isPixel:isPixel,ids:ids,openProfile:openProfile,chars:CHARS,
 test:function(){
  if(!window.HWIdentity)return false;
  const okAll=ids().length===12&&ids().every(function(k){
    return canon("enc_"+k)===k&&canon("bond_"+k)===k&&canon("enc_bond_"+k)===k&&!!CHARS[k].name;
  });
  return !!okAll&&typeof canon==="function"&&typeof openProfile==="function";
 }
};
})();
