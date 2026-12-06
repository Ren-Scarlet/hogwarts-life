/* npc-sprite.js —— 12 位角色的地图像素小人
 * 参考 player-sprite.js：角色立绘用透明 PNG，整数倍最近邻缩放，
 * 保持像素锐利；待机轻微浮动、走路摆动；名牌沿用原来的羊皮纸小标。
 * 只替换地图上的绘制，NPC 对话、好感、剧情、碰撞、存档完全不动。
 * 图片缺失或未加载时自动回退到原来的手绘小人（由 core-world.js 负责）。
 */
(function(){
"use strict";
if(window.HWNpcSprite&&window.HWNpcSprite.__installed)return;

/* 统一身份注册表里的 portrait / isPixel 是唯一数据源；这里只放配置的默认值作兜底 */
const FALLBACK={
 evelyn:{src:"assets/ui/npc_evelyn_pixel.png",source:1024,divisor:16},
 erin:{src:"assets/ui/npc_erin_pixel.png",source:1024,divisor:16},
 violet:{src:"assets/ui/npc_violet_pixel.png",source:1024,divisor:16},
 phoebe:{src:"assets/ui/npc_phoebe_pixel.png",source:1024,divisor:16},
 hannah:{src:"assets/ui/npc_hannah_pixel.png",source:1024,divisor:16},
 gwen:{src:"assets/ui/npc_gwen_pixel.png",source:1024,divisor:16},
 ophelia:{src:"assets/ui/npc_ophelia_pixel.png",source:1024,divisor:16}
};
/* 非主角 NPC（对角巷店主）：不在 HWIdentity 的 12 人档案里，
   但有统一档案记录和像素图。查身份表之前先查这里，命中即按像素小人绘制。 */
const KEEPER={
 keeper_gringotts:{src:"assets/ui/npc_keeper_gringotts_pixel.png",source:1024,divisor:16},
 keeper_ollivanders:{src:"assets/ui/npc_keeper_ollivanders_pixel.png",source:1024,divisor:16},
 keeper_malkin:{src:"assets/ui/npc_keeper_malkin_pixel.png",source:1024,divisor:16},
 keeper_flourish:{src:"assets/ui/npc_keeper_flourish_pixel.png",source:1024,divisor:16}
};

const cache={};
function getImg(src){
 if(!src)return null;
 if(!(src in cache)){
  let im=null;
  try{im=new Image();im.decoding="async";im.src=src}catch(e){im=null}
  cache[src]=im;
 }
 return cache[src];
}
/* 提前把所有像素小人放进图片缓存：以前是走到角色面前才第一次 new Image()，
   加载完成前只能画手绘占位，玩家就会看到「先手绘、过一会儿才变像素」的闪烁。 */
function preload(){
 const files=[];
 Object.keys(FALLBACK).forEach(function(id){if(FALLBACK[id]&&FALLBACK[id].src)files.push(FALLBACK[id].src)});
 Object.keys(KEEPER).forEach(function(id){if(KEEPER[id]&&KEEPER[id].src)files.push(KEEPER[id].src)});
 const R=window.HWIdentity;
 if(R&&typeof R.ids==="function")R.ids().forEach(function(id){
  if(!R.isPixel||!R.isPixel(id))return;
  const f=R.portrait&&R.portrait(id);
  if(f)files.push("assets/ui/"+f);
 });
 files.filter(function(f,i){return files.indexOf(f)===i}).forEach(getImg);
 return files.length;
}
function cfgFor(n){
 const R=window.HWIdentity;
 const id=R&&typeof R.canon==="function"?R.canon(n&&n.id):"";
 if(!id)return null;
 /* 店主等非主角 NPC：不在身份表里，但有自己的像素图 */
 const k=KEEPER[id];
 if(k)return {src:k.src,source:k.source||1024,divisor:k.divisor||16,name:n.name,id:id};
 /* 必须是像素小人才替换；webp 半身立绘不适合当地图小人 */
 const pixel=R.isPixel&&R.isPixel(id);
 if(!pixel)return null;
 const file=R.portrait&&R.portrait(id);
 if(!file)return null;
 const f=FALLBACK[id];
 return {src:"assets/ui/"+file,source:(f&&f.source)||1024,divisor:(f&&f.divisor)||16,name:(R.shortName&&R.shortName(id))||n.name,id:id};
}

/* 由 NPC 的 id 算出稳定朝向/动画相位，避免所有角色同步摆动 */
function seedOf(id){let h=0;for(let i=0;i<id.length;i++)h=(h*31+id.charCodeAt(i))|0;return Math.abs(h)%1000/1000}

function draw(c,n,t,near,labelDy){
 if(!c||!n)return false;
 const cfg=cfgFor(n);
 if(!cfg)return false;
 const img=getImg(cfg.src);
 if(!img||!img.complete||!img.naturalWidth)return false; /* 回退给手绘 */

 const x=n.x,y=n.y;
 const cs=(typeof window.HW_CHAR_SCALE==="number"&&window.HW_CHAR_SCALE>0)?window.HW_CHAR_SCALE:1;
 const sz=cfg.source/cfg.divisor*cs;
 const foot=14;
 const sx=Math.round(x),sy=Math.round(y+foot);
 const seed=seedOf(cfg.id);
 const moving=!!n.__spriteMoving;
 const phase=t*9+seed*6.283;
 const bob=Math.sin(phase)*0.9;
 const lean=Math.sin(phase)*0.02;

 c.save();
 c.imageSmoothingEnabled=false;

 /* 地面投影：半径随人物一起缩 */
 c.fillStyle="rgba(0,0,0,.22)";
 c.beginPath();c.ellipse(sx,sy+2,13*cs,4.4*cs,0,0,7);c.fill();
 c.fillStyle="rgba(0,0,0,.16)";
 c.beginPath();c.ellipse(sx,sy+1.4,9*cs,2.6*cs,0,0,7);c.fill();

 /* 主体：整体呼吸/倾斜，内部像素不重绘 */
 c.translate(sx,Math.round(sy+bob));
 c.rotate(lean);
 c.drawImage(img,-sz/2,-sz,sz,sz);
 c.restore();

 /* 名牌：沿用原来的羊皮纸小标 */
 const label=cfg.name||n.name;
 if(label){
  c.save();
  c.font="12px Georgia,serif";
  const w=c.measureText(label).width;
  const top=sy-sz-16+(Number(labelDy)||0);
  if(typeof rr==="function"&&typeof txt==="function"){
   rr(sx-w/2-6,top,w+12,16,8,"rgba(10,10,16,.78)");
   txt(label,sx,top+8,12,"#f2e4c4");
  }
  c.restore();
 }
 return true;
}

window.HWNpcSprite={
 __installed:true,
 draw:draw,
 configFor:cfgFor,
 preload:preload,
 preloaded:preload(),
 test:function(){
  const R=window.HWIdentity;
  if(!R||!R.chars)return false;
  return ["evelyn","erin","violet","phoebe"].every(function(id){
   return R.isPixel(id)&&!!R.portrait(id)&&!!FALLBACK[id];
  })&&typeof draw==="function";
 }
};
})();
