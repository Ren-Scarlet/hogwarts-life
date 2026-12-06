/* Hogwarts Life · core-world.js */
"use strict";
/* 地图人物统一缩放：玩家/NPC 像素小人与手绘回退共用，脚底对齐、名牌随身高下移。
   想整体调大小只改这里；1 为原始尺寸。 */
if (typeof window.HW_CHAR_SCALE !== "number") window.HW_CHAR_SCALE = 0.86;
function rr(x,y,w,h,r,fill,stroke,lw){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();if(fill){ctx.fillStyle=fill;ctx.fill()}if(stroke){ctx.lineWidth=lw||1;ctx.strokeStyle=stroke;ctx.stroke()}}
function txt(s,x,y,size,color,align,weight){ctx.font=(weight||"")+" "+size+"px Georgia,serif";ctx.fillStyle=color;ctx.textAlign=align||"center";ctx.textBaseline="middle";ctx.fillText(s,x,y)}
function hash(x,y){return Math.abs((x*73856093)^(y*19349663))%7}
function cobble(x0,y0,w,h,b){ctx.fillStyle=b||"#33352f";ctx.fillRect(x0,y0,w,h);const s=32;for(let y=y0;y<y0+h;y+=s)for(let x=x0;x<x0+w;x+=s){const c=["#4a4a40","#525247","#45453c","#57564a","#4e4e43"][hash(x,y)];rr(x+1,y+1,s-2,s-2,5,c)}}
function wood(x0,y0,w,h,c1,c2){ctx.fillStyle=c1||"#6b4a2f";ctx.fillRect(x0,y0,w,h);const s=26;for(let y=y0;y<y0+h;y+=s){ctx.fillStyle=c2||"#5c3f28";ctx.fillRect(x0,y+s-3,w,2);for(let x=x0+hash(y,3)*40;x<x0+w;x+=90){ctx.fillStyle="rgba(0,0,0,.12)";ctx.fillRect(x,y+3,1,s-6)}}}
function grass(x0,y0,w,h){ctx.fillStyle="#3c5b34";ctx.fillRect(x0,y0,w,h);for(let i=0;i<230;i++){const x=x0+hash(i,1)*w/7,y=y0+hash(i,2)*h/7;ctx.fillStyle=i%3?"rgba(120,170,80,.35)":"rgba(200,190,100,.18)";ctx.fillRect(x,y,2,4)}}
function stone(x0,y0,w,h){ctx.fillStyle="#4c4b45";ctx.fillRect(x0,y0,w,h);const s=60;for(let y=y0;y<y0+h;y+=s)for(let x=x0;x<x0+w;x+=s){ctx.strokeStyle="rgba(0,0,0,.25)";ctx.lineWidth=2;ctx.strokeRect(x+1,y+1,s-2,s-2);ctx.fillStyle="rgba(255,255,255,.03)";ctx.fillRect(x+3,y+3,s-6,s-6)}}
function wall(x,y,w,h,c){ctx.fillStyle=c||"#403d36";ctx.fillRect(x,y,w,h);ctx.fillStyle="rgba(255,255,255,.10)";ctx.fillRect(x,y,w,7);ctx.fillStyle="rgba(0,0,0,.30)";ctx.fillRect(x,y+h-8,w,8)}
function candle(x,y,t,sc){sc=sc||1;ctx.save();ctx.translate(x,y);ctx.fillStyle="rgba(255,200,110,.13)";ctx.beginPath();ctx.arc(0,0,34*sc,0,7);ctx.fill();ctx.fillStyle="#efe0c0";ctx.fillRect(-2*sc,-2*sc,4*sc,12*sc);const f=Math.sin(t*9+x)*2;ctx.fillStyle="#ffd166";ctx.beginPath();ctx.ellipse(0,-6*sc+f*.4,3*sc,6*sc,0,0,7);ctx.fill();ctx.fillStyle="#fff3c0";ctx.beginPath();ctx.arc(0,-6*sc+f*.4,1.4*sc,0,7);ctx.fill();ctx.restore()}
function fireplace(x,y,t){rr(x-46,y-30,92,62,6,"#2a2723","#1a1815",3);rr(x-34,y-16,68,46,4,"#120f0c");const g=ctx.createRadialGradient(x,y+8,2,x,y+8,40);g.addColorStop(0,"rgba(255,180,70,.75)");g.addColorStop(1,"rgba(255,90,20,0)");ctx.fillStyle=g;ctx.fillRect(x-44,y-24,88,60);for(let i=0;i<3;i++){ctx.fillStyle=["#ff8a3d","#ffb347","#ff6b2c"][i];const fx=Math.sin(t*7+i*2)*5;ctx.beginPath();ctx.moveTo(x-14+i*14,y+24);ctx.quadraticCurveTo(x-20+i*14+fx,y-2,x-10+i*14,y-18+i*4);ctx.quadraticCurveTo(x+i*14-fx,y-2,x-14+i*14,y+24);ctx.fill()}}
function tree(x,y,r){ctx.fillStyle="rgba(0,0,0,.28)";ctx.beginPath();ctx.ellipse(x+6,y+8,r*.9,r*.45,0,0,7);ctx.fill();ctx.fillStyle="#5a3b22";ctx.fillRect(x-5,y-4,10,r*.7);ctx.fillStyle="#2f5a2f";ctx.beginPath();ctx.arc(x,y-r*.35,r,0,7);ctx.fill();ctx.fillStyle="#3c6b36";ctx.beginPath();ctx.arc(x-r*.3,y-r*.55,r*.7,0,7);ctx.arc(x+r*.3,y-r*.5,r*.65,0,7);ctx.fill()}
function bookshelf(x,y,w,h){rr(x,y,w,h,2,"#5a3d24");rr(x+3,y+3,w-6,h-6,1,"#2b1d12");for(let sy=y+6;sy<y+h-6;sy+=16){for(let sx=x+6;sx<x+w-8;sx+=9){const c=["#8c3b34","#3a5f7a","#7a6a2e","#4a6b43","#6b4560","#996b34"][hash(sx,sy)];ctx.fillStyle=c;ctx.fillRect(sx,sy,7,12)}}}
function drawChar(x,y,color,t,moving,label,hat,opts){
 opts=opts||{};
 const skin=opts.skin||"#e9c8a0",hair=opts.hairColor||"#33251c";
 const style=opts.hairStyle||opts.hair||"short",gender=opts.gender||"其他/不透露";
 const scarf=opts.scarf||null,uniform=!!opts.uniform,tie=opts.tie||color;
 const stride=moving?Math.sin(t*11)*1.6:0;
 const bob=moving?Math.abs(Math.sin(t*11))*.8:Math.sin(t*1.8)*.18;
 const cs=window.HW_CHAR_SCALE||1;
 ctx.save();
 ctx.translate(Math.round(x),Math.round(y+bob));
 /* 以脚底(y=14)为轴缩放，脚底仍贴地，头顶和名牌相应下移 */
 if(cs!==1){ctx.translate(0,14);ctx.scale(cs,cs);ctx.translate(0,-14)}

 /* 地面投影：柔和双层，让角色"落"在地上 */
 ctx.fillStyle="rgba(0,0,0,.22)";
 ctx.beginPath();ctx.ellipse(0,14,13,4.4,0,0,7);ctx.fill();
 ctx.fillStyle="rgba(0,0,0,.16)";
 ctx.beginPath();ctx.ellipse(0,13.2,9,2.6,0,0,7);ctx.fill();

 /* 腿与鞋：细微渐变 + 轮廓，走路时交替 */
 const legGrad=ctx.createLinearGradient(0,4,0,13);
 legGrad.addColorStop(0,uniform?"#202632":"#332c26");legGrad.addColorStop(1,uniform?"#0d1016":"#1b1713");
 ctx.fillStyle=legGrad;
 rr(-5+stride*.35,4,4.2,9.5,1.4,legGrad,"rgba(0,0,0,.5)",.6);
 rr(2-stride*.35,4,4.2,9.5,1.4,legGrad,"rgba(0,0,0,.5)",.6);
 rr(-7+stride*.35,11.5,6.4,4.2,1.8,"#141210","rgba(0,0,0,.6)",.6);
 rr(1-stride*.35,11.5,6.4,4.2,1.8,"#141210","rgba(0,0,0,.6)",.6);
 ctx.fillStyle="rgba(255,255,255,.10)";ctx.fillRect(-6+stride*.35,11.5,4,1);

 /* 躯干：圆角 + 上下渐变 + 侧边防光，肩宽于头、腰略收 */
 const bodyTop=uniform?"#12161e":(gender==="女"?"#6e7d76":"#586977");
 const bodyBot=uniform?"#070a0f":(gender==="女"?"#4b5751":"#3d4a54");
 const bodyGrad=ctx.createLinearGradient(0,-15,0,7);
 bodyGrad.addColorStop(0,bodyTop);bodyGrad.addColorStop(1,bodyBot);
 ctx.beginPath();
 if(gender==="女"&&!uniform){ctx.moveTo(-8,-15);ctx.lineTo(8,-15);ctx.lineTo(11,6);ctx.quadraticCurveTo(0,8,-11,6)}
 else if(uniform){ctx.moveTo(-8,-15);ctx.lineTo(-12,-11);ctx.lineTo(-13,-5);ctx.lineTo(-10,6);ctx.quadraticCurveTo(0,8,10,6);ctx.lineTo(13,-5);ctx.lineTo(12,-11);ctx.lineTo(8,-15)}
 else{ctx.moveTo(-9,-15);ctx.lineTo(9,-15);ctx.lineTo(10,7);ctx.lineTo(-10,7)}
 ctx.closePath();ctx.fillStyle=bodyGrad;ctx.fill();
 ctx.strokeStyle="rgba(0,0,0,.5)";ctx.lineWidth=.8;ctx.stroke();
 /* 内侧衣襟高光 */
 ctx.strokeStyle="rgba(255,255,255,.12)";ctx.lineWidth=.9;
 ctx.beginPath();ctx.moveTo(-7,-12);ctx.lineTo(-5,4);ctx.moveTo(7,-12);ctx.lineTo(5,4);ctx.stroke();

 if(uniform){
  /* 长袍 V 领与衬衫 */
  ctx.fillStyle="#eef0ea";ctx.beginPath();ctx.moveTo(-5,-15);ctx.lineTo(0,-8);ctx.lineTo(5,-15);ctx.closePath();ctx.fill();
  ctx.fillStyle="#1c222c";ctx.beginPath();ctx.moveTo(-7,-14);ctx.lineTo(-3,-8);ctx.lineTo(0,-3);ctx.lineTo(3,-8);ctx.lineTo(7,-14);ctx.lineTo(6,5);ctx.lineTo(0,4);ctx.lineTo(-6,5);ctx.closePath();ctx.fill();
  /* 学院领带：带高光的一条 */
  ctx.fillStyle=tie;ctx.beginPath();ctx.moveTo(-2,-13);ctx.lineTo(2,-13);ctx.lineTo(3,-9);ctx.lineTo(0,1);ctx.lineTo(-3,-9);ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.22)";ctx.fillRect(-1.2,-12,1,8);
  /* 袖口金色纽扣 */
  ctx.fillStyle="#d9b45e";ctx.beginPath();ctx.arc(8,-4,1,0,7);ctx.fill();ctx.beginPath();ctx.arc(8,0,1,0,7);ctx.fill();
 }else{
  /* 日常便服的领口与衣袋 */
  ctx.fillStyle="#efe7d6";ctx.beginPath();ctx.moveTo(-4,-15);ctx.lineTo(0,-9);ctx.lineTo(4,-15);ctx.closePath();ctx.fill();
  ctx.fillStyle="rgba(0,0,0,.18)";ctx.fillRect(-6,-2,4,1);ctx.fillRect(2,-2,4,1);
 }

 /* 手臂：圆角，与身体同色系 */
 const armCol=uniform?"#141a24":(gender==="女"?"#75847c":"#5f6f79");
 rr(-12.5+stride*.35,-10,4.4,11.5,1.8,armCol,"rgba(0,0,0,.45)",.6);
 rr(8-stride*.35,-10,4.4,11.5,1.8,armCol,"rgba(0,0,0,.45)",.6);
 /*  hand */
 ctx.fillStyle=skin;
 ctx.beginPath();ctx.arc(-10.3+stride*.35,1.4,2.2,0,7);ctx.fill();
 ctx.beginPath();ctx.arc(10.2-stride*.35,1.4,2.2,0,7);ctx.fill();

 /* 学院围巾：叠在肩颈，带一条高光与垂下的穗 */
 if(scarf){
  ctx.fillStyle=scarf;
  ctx.beginPath();ctx.moveTo(-8,-16);ctx.lineTo(8,-16);ctx.lineTo(7,-12.5);ctx.lineTo(-7,-12.5);ctx.closePath();ctx.fill();
  rr(4.5,-13,3.4,8.5,1.2,scarf,"rgba(0,0,0,.35)",.5);
  ctx.fillStyle="rgba(255,255,255,.22)";ctx.fillRect(-7,-15.6,14,1);
  ctx.fillStyle=shade(scarf,-30);ctx.fillRect(4.8,-5,3,1.6);
 }

 /* 脖子 */
 ctx.fillStyle=shade(skin,-14);ctx.fillRect(-2.2,-18.5,4.4,4.5);
 ctx.fillStyle="rgba(0,0,0,.18)";ctx.fillRect(-2.2,-16.5,4.4,1.2);

 /* 头部：椭圆 + 柔和渐变 + 轮廓 */
 const faceGrad=ctx.createLinearGradient(-6,-30,6,-18);
 faceGrad.addColorStop(0,shade(skin,10));faceGrad.addColorStop(1,shade(skin,-10));
 ctx.beginPath();ctx.ellipse(0,-24,6.2,7,0,0,7);ctx.fillStyle=faceGrad;ctx.fill();
 ctx.strokeStyle="rgba(60,40,25,.35)";ctx.lineWidth=.6;ctx.stroke();
 /* 耳朵 */
 ctx.fillStyle=shade(skin,-6);
 ctx.beginPath();ctx.ellipse(-6.3,-23,1.5,2,0,0,7);ctx.fill();
 ctx.beginPath();ctx.ellipse(6.3,-23,1.5,2,0,0,7);ctx.fill();

 /* 发型：分层的发块 + 高光，轮廓随发型变化 */
 ctx.fillStyle=hair;
 const hairHi="rgba(255,255,255,.14)";
 if(style==="long"){
  rr(-8,-30,3.4,21,1.5,hair,"rgba(0,0,0,.4)",.5);rr(4.6,-30,3.4,21,1.5,hair,"rgba(0,0,0,.4)",.5);
  ctx.beginPath();ctx.moveTo(-7,-29);ctx.quadraticCurveTo(0,-33,7,-29);ctx.lineTo(7,-26);ctx.quadraticCurveTo(0,-30,-7,-26);ctx.closePath();ctx.fill();
  ctx.fillStyle=hairHi;ctx.fillRect(-7.2,-29,1.2,16);
 }else if(style==="bob"){
  rr(-8,-30,3.6,16,1.6,hair,"rgba(0,0,0,.35)",.5);rr(4.4,-30,3.6,16,1.6,hair,"rgba(0,0,0,.35)",.5);
  ctx.beginPath();ctx.moveTo(-8,-29);ctx.quadraticCurveTo(0,-32,8,-29);ctx.lineTo(8,-25);ctx.quadraticCurveTo(0,-28,-8,-25);ctx.closePath();ctx.fill();
  ctx.fillStyle=hairHi;ctx.fillRect(-7.4,-28.5,1.3,12);
 }else if(style==="ponytail"){
  ctx.beginPath();ctx.moveTo(6,-28);ctx.quadraticCurveTo(10,-26,9,-16);ctx.lineTo(6,-16);ctx.closePath();ctx.fill();
  rr(7.4,-18,2.6,3,1.2,shade(hair,-18));
  ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-7,-29);ctx.quadraticCurveTo(0,-32,7,-29);ctx.lineTo(7,-25);ctx.quadraticCurveTo(0,-28,-7,-25);ctx.closePath();ctx.fill();
 }else if(style==="braid"){
  for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(7.2,-27+i*3.2,1.8,0,7);ctx.fill()}
  ctx.fillStyle=shade(hair,-22);ctx.fillRect(6.6,-15,2.4,3.4);
  ctx.fillStyle=hair;ctx.beginPath();ctx.moveTo(-7,-29);ctx.quadraticCurveTo(0,-32,7,-29);ctx.lineTo(7,-25);ctx.quadraticCurveTo(0,-28,-7,-25);ctx.closePath();ctx.fill();
 }else if(style==="curly"){
  for(let i=0;i<7;i++){ctx.beginPath();ctx.arc(-6+i*2,-30+(i%2)*-1.3,2.6,0,7);ctx.fill()}
  ctx.fillStyle=hairHi;for(let i=0;i<4;i++){ctx.beginPath();ctx.arc(-5+i*3,-32,1,0,7);ctx.fill()}
 }else{
  ctx.beginPath();ctx.moveTo(-7,-28);ctx.quadraticCurveTo(-4,-32,0,-31);ctx.quadraticCurveTo(5,-32,7,-28);ctx.lineTo(7,-25);ctx.quadraticCurveTo(0,-28,-7,-25);ctx.closePath();ctx.fill();
  ctx.fillStyle=hairHi;ctx.beginPath();ctx.moveTo(-5,-29);ctx.quadraticCurveTo(0,-31,4,-29);ctx.lineTo(3,-28);ctx.quadraticCurveTo(0,-29.5,-5,-28);ctx.closePath();ctx.fill();
 }

 /* 刘海 */
 ctx.fillStyle=hair;
 if(style==="long"||style==="bob"||style==="braid"){
  ctx.beginPath();ctx.moveTo(-6,-27);ctx.lineTo(0,-24.5);ctx.lineTo(6,-27);ctx.lineTo(6,-24);ctx.quadraticCurveTo(0,-26,-6,-24);ctx.closePath();ctx.fill();
 }else if(style==="curly"){
  ctx.fillRect(-5,-27,5,2);ctx.fillRect(1,-27,5,2);
 }else{
  ctx.beginPath();ctx.moveTo(-6,-27);ctx.lineTo(2,-24);ctx.lineTo(4,-26);ctx.lineTo(4,-23);ctx.quadraticCurveTo(-1,-25,-6,-23);ctx.closePath();ctx.fill();
 }

 /* 五官：只留两颗竖向豆豆眼，不加眉毛、鼻子、嘴巴和腮红 */
 ctx.fillStyle="#241a14";
 ctx.beginPath();ctx.ellipse(-2.6,-23.2,0.95,1.7,0,0,7);ctx.fill();
 ctx.beginPath();ctx.ellipse(2.6,-23.2,0.95,1.7,0,0,7);ctx.fill();

 /* 尖顶巫师帽（可选）：帽檐阴影 + 帽身渐变 + 折痕 */
 if(hat!==false){
  const hatGrad=ctx.createLinearGradient(0,-40,0,-31);
  hatGrad.addColorStop(0,shade(color,-16));hatGrad.addColorStop(1,shade(color,-36));
  ctx.fillStyle=hatGrad;ctx.beginPath();
  ctx.moveTo(-9,-31);ctx.quadraticCurveTo(-6,-38,-3,-41);ctx.lineTo(2,-42);ctx.quadraticCurveTo(6,-38,9,-31);ctx.closePath();ctx.fill();
  ctx.strokeStyle="rgba(0,0,0,.4)";ctx.lineWidth=.7;ctx.stroke();
  ctx.fillStyle=shade(color,-30);ctx.beginPath();ctx.ellipse(0,-31,12,2.6,0,0,7);ctx.fill();
  ctx.fillStyle="rgba(255,255,255,.16)";ctx.fillRect(-2,-39,1.2,6);
  ctx.fillStyle="#d9b45e";ctx.fillRect(-8,-32.5,16,1.2);
 }
 if(label){
  const top=(hat===false?-44:-55)+(opts.labelDy||0);ctx.font="12px Georgia,serif";
  const w=ctx.measureText(label).width;
  rr(-w/2-6,top,w+12,16,8,opts.labelBg||"rgba(10,10,16,.78)");
  txt(label,0,top+8,12,opts.labelColor||"#f2e4c4");
 }
 ctx.restore();
}

/* ===== NPC 差异化外观 + 剧情人物辨识 =====
 * 让每个 NPC 按 id 稳定派生发色/肤色/袍色/发型/配饰，重要剧情人物用专属配色，
 * 名字标牌按身份着色（主线人物金、好友青、一般灰白），不再是清一色黑发灰袍。 */
var NPC_PERSONA={
 portrait:{role:"画像骑士",tone:"#e6c46a",robe:"#6b5a3a",hair:"#2a2420",hairStyle:"long"},
 pipsqueak:{role:"捣蛋精灵",tone:"#c9a3e0",robe:"#7a5a8a",hair:"#3a2a3a",hairStyle:"curly"},
 trolley:{role:"女巫商贩",tone:"#e0a9c8",robe:"#5d4056",hair:"#8a8a8a",hairStyle:"curly"},
 finn:{role:"魁地奇队友",tone:"#e8c07a",robe:"#7f2f28",hair:"#4a2c1a",hairStyle:"short"},
 ivia:{role:"图书馆好友",tone:"#8fb6e8",robe:"#2b3a67",hair:"#2a1e16",hairStyle:"long"},
 luca:{role:"神秘同学",tone:"#8ad0b4",robe:"#1a4738",hair:"#1a1410",hairStyle:"short"},
 nina:{role:"草药同好",tone:"#c8d98a",robe:"#6a7a3a",hair:"#6b3f22",hairStyle:"curly"},
 eli_winter:{role:"星图爱好者",tone:"#9fc6e8",robe:"#52627a",hair:"#33261e",hairStyle:"short"},
 maeve_clarke:{role:"麻瓜出身同学",tone:"#e8a98f",robe:"#8b654d",hair:"#6b3927",hairStyle:"long"},
 rowan_pike:{role:"喜爱动物",tone:"#8ad0b4",robe:"#526b61",hair:"#554638",hairStyle:"curly"},
 violet_green:{role:"安静的同学",tone:"#c4a8e0",robe:"#6d7190",hair:"#a17b52",hairStyle:"long"},
 theo_bennett:{role:"刻苦的练习生",tone:"#e0a98f",robe:"#7b5948",hair:"#3c3028",hairStyle:"short"},
 mara_quill:{role:"爱书人",tone:"#9fc6e8",robe:"#4d6078",hair:"#302b38",hairStyle:"curly"},
 jasper_finch:{role:"天文爱好者",tone:"#e8c07a",robe:"#8b6a3b",hair:"#5a3b25",hairStyle:"short"},
 celia_moss:{role:"草药学徒",tone:"#a8d08a",robe:"#55765c",hair:"#8b694b",hairStyle:"long"},
 hannah:{role:"赫奇帕奇同学",tone:"#d8c05a",robe:"#8aaf65",hair:"#d6b77d",hairStyle:"long"}
};
function hashStr(s){let h=0;for(let i=0;i<(s||"").length;i++)h=(h*31+s.charCodeAt(i))>>>0;return h}
function NPC_look(n){
 const p=NPC_PERSONA[n.id];
 const h=hashStr(n.id||n.name);
 const hairPalette=["#33251c","#4a2c1a","#6b3927","#2a1e16","#a17b52","#8a8a8a","#3c3028","#6b3f22"];
 const skinPalette=["#e9c8a0","#d9b48c","#f0d6b8","#c99b74"];
 const robePalette=["#4a5a6b","#6b5a3a","#7a5a8a","#2b3a67","#1a4738","#8b654d","#5d4056","#55765c"];
 const tonePalette=["#f2e4c4","#9fc6e8","#8ad0b4","#e8c07a","#c4a8e0","#e0a98f"];
 return {
  hairColor:p?p.hair:hairPalette[h%hairPalette.length],
  hairStyle:p?p.hairStyle:(n.hairStyle||["short","long","bob","curly","ponytail","braid"][h%6]),
  skin:skinPalette[(h>>3)%skinPalette.length],
  robe:p?p.robe:robePalette[(h>>5)%robePalette.length],
  tone:p?p.tone:(n.friend?tonePalette[2]:tonePalette[(h>>7)%tonePalette.length]),
  role:p?p.role:(n.friend?"同学":"城堡里的人"),
  hat:(h%9===0)
 };
}
/* ===== 统一标签避让：同一帧所有交互点/NPC 的招牌先算一次布局，重叠的自动上下错开 =====
 * 以后无论新增多少点或人物，都自动受这套约束，不用再逐个挪坐标。
 * 结果缓存到 _labelSlots，绘制时按 key 取 y 偏移；每帧 render 开头重建一次。 */
var _labelSlots={};
function labelSlotKey(kind,x,y,label){return kind+"|"+Math.round(x)+"|"+Math.round(y)+"|"+String(label).slice(0,8)}
function layoutLabels(spots,npcs){
 const slots={};
 const boxes=[];
 const meas=typeof ctx!=="undefined"&&ctx&&typeof ctx.measureText==="function"
   ?(s)=>{try{ctx.font="12px Georgia,serif";return ctx.measureText(String(s)).width+18}catch(e){return String(s).length*12+18}}
   :(s)=>String(s).length*12+18;
 /* 先收集所有标签的初始框：点招牌在点下方，NPC 名牌在头顶上方 */
 spots.forEach(s=>{
   const label=spotLabel(s);if(!label)return;
   const cy=s.labelNear?s.y+(s.r||30)-10:s.y+(s.r||30)+15;
   boxes.push({key:labelSlotKey("spot",s.x,s.y,label),cx:s.x,cy:cy,w:meas(label),h:20,pri:0});
 });
 npcs.forEach(n=>{
   const look=NPC_look(n),label=n.name;if(!label)return;
   const hat=look.hat;const top=(hat===false?-44:-55)+8;
   const main=(typeof window.HWIdentity==="object"&&window.HWIdentity.isMain&&window.HWIdentity.isMain(n.id));
   boxes.push({key:labelSlotKey("npc",n.x,n.y,label),cx:n.x,cy:n.y+top,w:meas(label)+6,h:18,pri:main?2:1});
 });
 /* 贪心避让：按优先级（主线人物>普通NPC>交互点）再按 y 排序，逐个找不与已放框相交的位置 */
 boxes.sort((a,b)=>(b.pri-a.pri)||(a.cy-b.cy));
 const placed=[];
 boxes.forEach(b=>{
   let dy=0,tryY=b.cy;
   for(let step=0;step<8;step++){
     const conflict=placed.some(p=>Math.abs(p.cx-b.cx)<(p.w+b.w)/2+4&&Math.abs(p.cy-tryY)<(p.h+b.h)/2+3);
     if(!conflict)break;
     /* 依次尝试：上移、下移，步长递增 */
     const mag=18+step*6;
     dy=(step%2===0)?-mag:mag;tryY=b.cy+dy;
   }
   placed.push({cx:b.cx,cy:tryY,w:b.w,h:b.h});
   slots[b.key]=dy;
 });
 _labelSlots=slots;
}
function labelDy(kind,x,y,label){return _labelSlots[labelSlotKey(kind,x,y,label)]||0}
var _npcBubbleImg=null;
function npcBubble(x,y,t){
 if(!_npcBubbleImg){_npcBubbleImg=new Image();_npcBubbleImg.src="assets/ui/npc_bubble.png"}
 const im=_npcBubbleImg;
 ctx.save();
 if(im.complete&&im.naturalWidth){const w=26+Math.sin(t*3)*1.5;ctx.drawImage(im,x-w/2,y-52-w/2,w,w)}
 else{ctx.fillStyle="rgba(255,238,190,.92)";ctx.beginPath();ctx.ellipse(x,y-58,9,6,0,0,7);ctx.fill()}
 ctx.restore();
}
function spotMark(s,t,active){const pulse=1+Math.sin(t*3+s.x)*.07,label=spotLabel(s);ctx.save();ctx.beginPath();ctx.arc(s.x,s.y,(s.r||30)*pulse,0,7);ctx.fillStyle="rgba(220,180,90,.10)";ctx.fill();ctx.setLineDash([5,5]);ctx.lineWidth=1.6;ctx.strokeStyle=active?"rgba(255,225,140,.95)":"rgba(220,180,90,.5)";ctx.stroke();ctx.setLineDash([]);
  txt(s.icon||"✦",s.x,s.y-1,20,"#ffe6a8");
  /* 手绘地图场景可设 labelNear:true，让招牌紧贴标记下沿，不悬在门外的街面上 */
  if(label){ctx.font="12px Georgia,serif";const w=ctx.measureText(label).width+18,ly=(s.labelNear?s.y+(s.r||30)-10:s.y+(s.r||30)+15)+labelDy("spot",s.x,s.y,label);rr(s.x-w/2,ly-10,w,20,10,"rgba(10,12,20,.72)");txt(label,s.x,ly,12,"#f2e2bd")}
  ctx.restore()}
/* 地点入口招牌：场景截图做底 + 烫金英文小标 + 中文招牌字（参考对角巷店铺招牌质感）。 */
var DOOR_SIGN={
 hall:{img:"card_hall.png",en:"GREAT HALL"},library:{img:"card_library.png",en:"LIBRARY"},
 classroom:{img:"card_charms.png",en:"CHARMS CLASS"},potions:{img:"card_dungeon.png",en:"POTIONS"},
 greenhouse:{img:"card_greenhouse.png",en:"GREENHOUSE"},corridor:{img:"card_corridor.png",en:"PORTRAIT GALLERY"},
 common:{img:"card_common_gryffindor.png",en:"COMMON ROOM"},dorm:{img:"card_castle.png",en:"DORMITORY"},
 staircase:{img:"card_castle.png",en:"GRAND STAIRCASE · LOWER"},staircase_upper:{img:"card_castle.png",en:"GRAND STAIRCASE · UPPER"},courtyard:{img:"card_castle.png",en:"COURTYARD"},
 quidditch:{img:"place_quidditch.png",en:"QUIDDITCH"},duelroom:{img:"card_dungeon.png",en:"DUELING CLUB"},
 forest:{img:"card_greenhouse.png",en:"FORBIDDEN FOREST"},hogsmeade:{img:"map_hogsmeade_bg.png",en:"HOGSMEADE"},
 clocktower:{img:"card_castle.png",en:"CLOCK TOWER"},bathroom:{img:"card_bathroom.png",en:"BATHROOM"},
 portrait_studio:{img:"card_corridor.png",en:"EAST WING"},diagon:{img:"map_diagon_bg.png",en:"DIAGON ALLEY"},
 platform:{img:"card_castle.png",en:"PLATFORM 9¾"},train:{img:"card_castle.png",en:"HOGWARTS EXPRESS"}
};
var DOOR_IMG={};
function doorImage(name){if(!DOOR_IMG[name]){const im=new Image();im.src="assets/ui/"+encodeURIComponent(name);DOOR_IMG[name]=im}return DOOR_IMG[name]}
function doorMark(e){
 ctx.save();
 const x=e.x,y=e.y,w=e.w,h=e.h,cx=x+w/2,cy=y+h/2;
 const cfg=DOOR_SIGN[e.to]||{en:""};
 const img=cfg.img?doorImage(cfg.img):null;
 rr(x,y,w,h,4,"rgba(20,16,10,.72)","rgba(226,187,92,.9)",1.6);
 if(img&&img.complete&&img.naturalWidth>0){
  ctx.save();ctx.beginPath();ctx.moveTo(x+4,y);ctx.arcTo(x+w,y,x+w,y+h,4);ctx.arcTo(x+w,y+h,x,y+h,4);ctx.arcTo(x,y+h,x,y,4);ctx.arcTo(x,y,x+w,y,4);ctx.closePath();ctx.clip();
  ctx.globalAlpha=.52;ctx.drawImage(img,x,y,w,h);ctx.restore();
 }
 const g=ctx.createLinearGradient(x,y,x,y+h);g.addColorStop(0,"rgba(16,12,8,.42)");g.addColorStop(1,"rgba(16,12,8,.66)");ctx.fillStyle=g;ctx.fillRect(x,y,w,h);
 rr(x+2,y+2,w-4,h-4,3,null,"rgba(226,187,92,.45)",.8);
 const cn=String(e.label||"").replace(/^(前往|进入|回到|到站\s*·\s*)/,"");
 const tall=h>w;
 if(tall){
  ctx.save();ctx.translate(cx,cy);ctx.rotate(-Math.PI/2);
  if(cfg.en){ctx.font="italic 9px Georgia,serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f0d492";ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=3;ctx.fillText(cfg.en,0,-6);ctx.shadowBlur=0}
  ctx.font="bold 12px Georgia,'Songti SC',serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.75)";ctx.strokeText(cn,0,8);ctx.fillStyle="#ffe9b0";ctx.fillText(cn,0,8);
  ctx.restore();
 }else{
  if(cfg.en){ctx.font="italic 9px Georgia,serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f0d492";ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=3;ctx.fillText(cfg.en,cx,cy-5);ctx.shadowBlur=0}
  ctx.font="bold 12px Georgia,'Songti SC',serif";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=3;ctx.strokeStyle="rgba(0,0,0,.75)";ctx.strokeText(cn,cx,cy+7);ctx.fillStyle="#ffe9b0";ctx.fillText(cn,cx,cy+7);
 }
 txt("➤",x+9,cy,12,"#ffe8b0");
 ctx.restore();
}

/* ===================== 场景 ===================== */
const SCENES={};
SCENES.diagon={name:"对角巷",spawn:{x:150,y:310},hint:"走进店铺按 E 购物 · 备齐魔杖、长袍、课本后从右侧前往车站",
 text:"鹅卵石街道湿漉漉地反着光。三楼高的招牌在风里轻轻摇晃，巫师们抱着猫头鹰和长袍盒来来往往。这是魔法世界离你最近的地方。",
 bounds:{x0:28,y0:78,x1:932,y1:556},walls:[],lights:[{x:250,y:300,r:170},{x:500,y:300,r:170},{x:750,y:300,r:170}],
 draw(ctx,t){
  ctx.fillStyle="#20242c";ctx.fillRect(0,0,W,H);
  for(let i=0;i<40;i++){const x=hash(i,4)*W/6,y=hash(i,5)*80;ctx.fillStyle="rgba(255,255,255,"+(.2+hash(i,6)*.1)+")";ctx.beginPath();ctx.arc(x,y,1,0,7);ctx.fill()}
  cobble(0,180,W,300,"#2c2e2a");
  const shops=[{x:60,y:96,w:180,h:88,name:"古灵阁",c:"#3a4a3e",ico:"◈"},{x:310,y:96,w:180,h:88,name:"奥利凡德",c:"#5b3b2a",ico:"✧"},{x:560,y:96,w:180,h:88,name:"摩金夫人",c:"#4b3a56",ico:"▤"},{x:810,y:96,w:180,h:88,name:"丽痕书店",c:"#33465c",ico:"◧"},{x:60,y:420,w:180,h:88,name:"神奇动物",c:"#4a5230",ico:"❀"},{x:560,y:420,w:180,h:88,name:"破釜酒吧",c:"#4a3a2a",ico:"☕"}];
  shops.forEach(s=>{rr(s.x,s.y,s.w,s.h,4,shade(s.c,-18),s.c,3);rr(s.x+6,s.y+6,s.w-12,s.h-12,2,s.c);
    ctx.fillStyle="rgba(255,220,140,.13)";ctx.fillRect(s.x+14,s.y+16,22,26);ctx.fillRect(s.x+s.w-36,s.y+16,22,26);
    rr(s.x+18,s.y+s.h-30,s.w-36,22,3,"rgba(20,16,12,.75)");txt(s.ico+" "+s.name,s.x+s.w/2,s.y+s.h-19,13,"#f2dfae")});
  for(let i=0;i<3;i++){const x=250+i*250;ctx.fillStyle="#3a3326";ctx.fillRect(x-3,230,6,120);ctx.fillStyle="#ffd489";ctx.beginPath();ctx.arc(x,230,8,0,7);ctx.fill();ctx.fillStyle="rgba(255,190,90,.10)";ctx.beginPath();ctx.arc(x,230,60,0,7);ctx.fill()}
  drawChar(820,470,"#5a4a32",t,false,"路人",true);drawChar(430,230,"#3f5a48",t,false,"",true);
  ctx.fillStyle="rgba(255,235,190,.05)";ctx.fillRect(0,180,W,300);
 },
 spots:[
  {x:150,y:228,r:34,label:"古灵阁",icon:"◈",fn:()=>buyShop("gringotts")},
  {x:400,y:228,r:34,label:"奥利凡德魔杖",icon:"✧",fn:()=>buyShop("ollivander")},
  {x:650,y:228,r:34,label:"摩金夫人长袍",icon:"▤",fn:()=>buyShop("malkin")},
  {x:900,y:228,r:34,label:"丽痕书店",icon:"◧",fn:()=>buyShop("flourish")},
  {x:150,y:400,r:32,label:"神奇动物商店",icon:"❀",fn:()=>buyShop("pet")}
 ],
 exits:[{x:872,y:330,w:60,h:110,label:"前往车站",to:"platform",require:()=>{if(!(S.wand&&S.robe&&S.books)){showModal("还不能去车站",`<p class="lead">奥利凡德先生说过，入学要带魔杖、长袍和课本。<br>你的清单还差：<b>${[!S.wand&&"魔杖",!S.robe&&"长袍",!S.books&&"课本"].filter(Boolean).join("、")}</b>。</p>`);return false}return true}}]
};

SCENES.platform={name:"九又四分之三站台",spawn:{x:130,y:330},hint:"走到蒸汽火车旁按 E 上车，旅程才刚刚开始",
 text:"砖墙里嵌着一道拱门，穿过它就是九又四分之三站台。深红色的蒸汽火车喷着白雾，行李推车和猫头鹰笼挤满了站台。",
 bounds:{x0:30,y0:110,x1:930,y1:540},walls:[],lights:[{x:640,y:300,r:220}],
 draw(ctx,t){
  ctx.fillStyle="#24262d";ctx.fillRect(0,0,W,H);cobble(0,120,W,420,"#33332f");
  rr(70,150,110,300,6,"#5a3c2c","#2a1a12",4);rr(84,166,82,268,90,"#191a1f");txt("9¾",125,300,34,"#e8d6a8");
  for(let i=0;i<5;i++){const x=250+i*130;ctx.fillStyle="#1a1c22";ctx.fillRect(x,470,70,12);ctx.fillStyle="#8a8a8a";ctx.fillRect(x+33,450,4,20)}
  rr(520,190,400,190,14,"#5c1c22","#2a0c10",5);rr(520,190,400,44,10,"#7a2730");
  for(let i=0;i<8;i++){rr(545+i*47,250,32,40,4,"rgba(255,220,150,.35)","#2a0c10",2)}
  txt("霍格沃茨特快",720,214,22,"#f2dcae");
  for(let i=0;i<7;i++){const r=26+i*4;ctx.fillStyle="rgba(230,230,235,"+(.10-i*.01)+")";ctx.beginPath();ctx.arc(560+i*36,180-Math.sin(t+i)*12-(i%3)*14,r,0,7);ctx.fill()}
  drawChar(330,430,"#4a4a5c",t,false,"",true);
  ctx.fillStyle="rgba(255,220,160,.05)";ctx.fillRect(0,120,W,420);
 },
 spots:[{x:520,y:410,r:40,label:"登上火车",icon:"➤",fn:()=>{S.chapter=1;changeScene("train");addJournal("启程","我登上了霍格沃茨特快，把伦敦和麻瓜世界都留在了车窗外。");renderHUD()}}],
 exits:[{x:30,y:250,w:60,h:130,label:"回对角巷",to:"diagon"}]
};

SCENES.train={name:"霍格沃茨特快",spawn:{x:480,y:470},hint:"窗外风景在飞逝 · 找乘客聊聊，或走到车尾准备下车",
 text:"车厢里弥漫着糖果车的甜味和煤烟味。窗外，田野和村庄向后退去。行李架上的猫头鹰笼随着车身轻轻晃动。",
 bounds:{x0:60,y0:120,x1:900,y1:530},walls:[],lights:[{x:480,y:300,r:200}],
 draw(ctx,t){
  ctx.fillStyle="#2a1f18";ctx.fillRect(0,0,W,H);wood(0,120,W,410,"#6b4a2f","#553722");
  for(let i=0;i<4;i++){
   const x=110+i*200;rr(x,150,160,140,6,"#2a1c12","#c9a227",3);
   ctx.save();ctx.beginPath();ctx.rect(x+6,156,148,128);ctx.clip();
   ctx.fillStyle="#7aa6c4";ctx.fillRect(x+6,156,148,128);
   for(let k=0;k<3;k++){const ox=((t*20+k*62)%200)-34;ctx.fillStyle="rgba(255,255,255,.5)";ctx.beginPath();ctx.ellipse(x+ox,186+k*15,26,8,0,0,7);ctx.fill()}
   ctx.fillStyle="#6f8a52";ctx.beginPath();ctx.moveTo(x+6,248);ctx.quadraticCurveTo(x+50,220+Math.sin(t+i)*4,x+100,248);ctx.quadraticCurveTo(x+140,232,x+154,248);ctx.lineTo(x+154,284);ctx.lineTo(x+6,284);ctx.fill();
   ctx.fillStyle="#456035";ctx.fillRect(x+6,270,148,14);ctx.restore();
   ctx.strokeStyle="rgba(255,255,255,.14)";ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x+80,156);ctx.lineTo(x+80,284);ctx.stroke();
  }
  [[180,380],[420,380],[660,380],[300,455],[600,455]].forEach(([x,y])=>{rr(x-55,y-20,110,40,6,"#5a2a2a","#331616",2);rr(x-55,y-26,110,10,4,"#7a3a3a")});
  rr(100,128,760,18,3,"#4a3320");for(let i=0;i<5;i++)rr(150+i*150,104,50,24,3,"#6b4a2c","#3a2818",1);
  candle(480,132,t,.7);rr(880,300,60,180,4,"#3a2618","#20140c",2);txt("车尾",910,390,12,"#e8d4a4");
  ctx.fillStyle="rgba(255,190,90,.05)";ctx.fillRect(0,120,W,410);
  /* 车厢里再保险画一次玩家：过去偶发进车厢后主循环绘制被状态吞掉，玩家看起来凭空消失。
     HWPlayerSprite 内部按帧去重，这里不会和主循环重复画两遍。 */
  if(window.HWPlayerSprite&&typeof window.HWPlayerSprite.draw==="function"){
   try{window.HWPlayerSprite.draw(ctx,S,t)}catch(e){HWSoft.warn("core-world",e)}
  }
 },
 spots:[
  {x:250,y:205,r:34,label:"看窗外的风景",icon:"✧",fn:trainWindow},
  {x:610,y:205,r:34,label:"看窗外的风景",icon:"✧",fn:trainWindow}
 ],
 exits:[{x:406,y:410,w:148,h:26,label:"到站 · 进入城堡",fn:()=>playCut("arrival",()=>{
   S.chapter=2;addJournal("抵达","火车停在霍格沃茨站。我跟着人群上了渡船，黑湖的水黑得看不见底。城堡在山崖上亮着灯——那就是我要生活的地方。");
   changeScene("entrance",true);renderHUD();
 })}]
};

/* 大礼堂的角色层（教授席、分院帽、级长）：矢量背景与新底图都要画，单独抽出来供底图叠加。
   级长站在本学院长桌旁，不再固定 x=700（那是拉文克劳桌）。 */
function hallActors(ctx,t,overlay){
  /* 新底图本身已经画了高桌：再叠一张矢量桌子会像"卡在地图上"的方块，
     所以底图模式只补画分院帽和级长，不重复画桌子和"教授席"字样。 */
  if(!overlay){
    rr(380,140,200,60,4,"#4a3a24","#241a10",3);for(let i=0;i<5;i++)candle(400+i*40,152,t,.8);txt("教授席",480,182,14,"#e8d4a4");
    drawChar(400,225,"#3a2a2a",t,false,"",false);
  }
  ctx.save();ctx.translate(480,overlay?142:172);const hs=overlay?.72:1;ctx.scale(hs,hs);
  ctx.fillStyle="#4a3524";ctx.beginPath();ctx.moveTo(-20,8);ctx.quadraticCurveTo(-26,-6,-12,-18);ctx.quadraticCurveTo(-4,-30,6,-22);ctx.quadraticCurveTo(18,-14,20,8);ctx.closePath();ctx.fill();ctx.fillStyle="#332418";ctx.beginPath();ctx.moveTo(-20,8);ctx.quadraticCurveTo(-10,2,0,8);ctx.quadraticCurveTo(10,2,20,8);ctx.quadraticCurveTo(0,16,-20,8);ctx.fill();ctx.fillStyle="rgba(255,255,255,.10)";ctx.beginPath();ctx.ellipse(-4,-12,5,8,-.4,0,7);ctx.fill();ctx.restore();
  if(S.chapter===3){
    const h=HOUSES[S.house]||{},hc=h.color||"#7f2f28",sx=(h.seatX||610)+90;
    /* 级长点跟随本学院长桌：玩法语义，布局工具里拖到别处也以学院座位为准 */
    (SCENES.hall.spots||[]).forEach(function(s){if(s.__seatFollow)s.x=sx});
    drawChar(sx,455,hc,t,false,"级长",false,{hair:"#4a2c1a",hairStyle:"short",scarf:hc});
  }
}
SCENES.hall={name:"大礼堂",drawActors:hallActors,spawn:{x:480,y:520},hint:()=>S.chapter===2?"走到教授席前的分院帽，按 E 开始开学宴":S.chapter===3?"跟随级长 · 走到他面前按 E":S.chapter===4?"先去宿舍安顿下来":"走到门口按 E 前往其他地方 · 在长桌间自由穿行",
 text:()=>S.chapter===2?"开学宴开始了。四张长桌坐满了学生，数百支蜡烛悬浮在空中。教授席上放着那顶破旧的分院帽——轮到你了。":S.chapter===3?"宴席散去，学生们陆续离开。你学院的级长站在不远处等着你——该回塔楼了。":"天花板高得看不见尽头，白天时它就像一片真正的天空。四张长桌摆满银盘，数百支蜡烛悬浮在空中。",
 bounds:{x0:40,y0:80,x1:920,y1:552},walls:[],lights:[],
 draw(ctx,t){
  ctx.fillStyle="#151d33";ctx.fillRect(0,0,W,H);
  for(let i=0;i<70;i++){const x=hash(i,21)*W/5,y=hash(i,22)*80/5;ctx.fillStyle="rgba(255,255,255,"+(.25+hash(i,23)*.5)+")";ctx.beginPath();ctx.arc(x,y,hash(i,24)?.9:1.4,0,7);ctx.fill()}
  txt("✦ 天花板是一片真正的夜空 ✦",480,42,13,"rgba(220,210,180,.55)");
  stone(0,80,W,472);
  wall(0,80,W,26,"#3b3830");wall(0,526,W,26,"#3b3830");wall(0,80,36,472,"#3b3830");wall(924,80,36,472,"#3b3830");
  for(let i=0;i<11;i++)candle(90+i*80,150+Math.sin(t*1.4+i)*8,t,.9);
  [[180,"#7f2f28"],[400,"#1a4738"],[620,"#2b3a67"],[840,"#b8912b"]].forEach(([x,c])=>{rr(x-70,300,140,150,4,shade(c,-35),c,2);for(let i=0;i<5;i++){rr(x-62,310+i*28,124,7,2,"rgba(255,255,255,.10)");rr(x-58,340+i*28,10,16,2,"#c9b894");rr(x+48,340+i*28,10,16,2,"#c9b894")}candle(x-90,340,t);candle(x+90,340,t);
  for(let j=0;j<4;j++)drawChar(x-48+j*32,278+(j%2)*6,shade(c,14),t,false,"",false,{hair:["#3a2a1c","#6b4a2a","#24201c","#7a5230"][j],hairStyle:j%2?"curly":"short"})});
  hallActors(ctx,t);
  ctx.fillStyle="rgba(255,220,150,.05)";ctx.fillRect(0,80,W,472);
 },
 spots:[
  {x:480,y:490,r:38,label:"吃点东西 · 恢复体力",icon:"☕",show:()=>S.chapter>=2,fn:()=>{const fresh=dailyOnce("hallMeal");if(fresh)mod("energy",26);showModal("大礼堂的晚餐",`<p class="lead">${fresh?"银盘里凭空出现了烤牛肉、约克郡布丁和南瓜汁。你和同桌的同学边吃边聊，体力慢慢恢复了。":"你已经吃得够饱了，只是坐在长桌边听别人聊天。"}</p>`+(fresh?fxHtml([["体力","+26"]]):"<p class='small center' style='margin-top:10px;opacity:.7'>（今天这一餐已经吃过了）</p>"));if(fresh)addJournal("大礼堂","在大礼堂好好吃了一顿。");saveGame()}},
  {x:300,y:250,r:32,label:"城堡闲逛",icon:"➤",show:()=>S.chapter>=5,fn:exploreHall},
  {x:480,y:180,r:36,label:"分院帽 · 开学宴",icon:"✦",show:()=>S.chapter===2,fn:startSorting},
  {x:700,y:455,r:42,label:function(){var h=(S&&HOUSES[S.house])||{};return "跟随级长前往"+(h.name||"本学院")+"塔楼"},icon:"➤",show:()=>S.chapter===3,__seatFollow:true,fn:()=>playCut("tour",()=>{
    S.chapter=4;addJournal("回到塔楼","级长带我穿过画像走廊与旋转楼梯，说出口令后钻进了"+HOUSES[S.house].name+"公共休息室。壁炉里的火烧得很旺。");
    changeScene("common");renderHUD();
  })}
 ],
 exits:[
  {x:40,y:300,w:56,h:80,label:"门厅 · 大理石厅",to:"entrance",require:afterFeastGate}
 ]
};
function afterFeastGate(){
 if(S.chapter<5){
  if(S.chapter===3)showModal("先跟上级长",`<p class="lead">开学宴刚散场，${HOUSES[S.house].name}的级长正在等你。<br>先跟随级长回学院塔楼安顿下来吧。</p>`);
  else if(S.chapter===4)showModal("先安顿下来",`<p class="lead">你还没去宿舍放下行李。先回宿舍看看你的床和室友吧。</p>`);
  else showModal("开学宴还没结束",`<p class="lead">教授席上的分院帽还在等你。先去接受分院吧。</p>`);
  return false}
 return true
}

SCENES.common={name:"公共休息室",spawn:{x:480,y:480},hint:"在壁炉边休息 · 走到门边按 E 去宿舍或大礼堂",
 text:"壁炉里的火噼啪作响，扶手椅陷进去就不想起来。墙上挂着你学院的旗帜——这里像家。",
 bounds:{x0:50,y0:100,x1:910,y1:540},walls:[],lights:[{x:480,y:240,r:210}],
 draw(ctx,t){
  ctx.fillStyle="#2a221c";ctx.fillRect(0,0,W,H);wood(0,100,W,440,"#5a3d28","#4a3120");
  rr(0,100,W,22,0,"#3a2c22");rr(0,518,W,22,0,"#3a2c22");
  const hc=(HOUSES[S.house]||{}).color||"#6b5a3a";
  rr(120,130,720,40,4,shade(hc,-40),hc,2);for(let i=0;i<9;i++){ctx.fillStyle=i%2?hc:shade(hc,40);ctx.fillRect(150+i*72,136,46,28)}
  fireplace(480,260,t);
  [[300,360],[660,360],[300,470],[660,470]].forEach(([x,y])=>{rr(x-42,y-24,84,48,10,shade(hc,-25),hc,2);rr(x-42,y-30,84,12,6,shade(hc,-10));rr(x-36,y+18,10,14,3,"#3a2a1a");rr(x+26,y+18,10,14,3,"#3a2a1a")});
  rr(400,420,160,70,4,"#3d2f22");txt("“"+((HOUSES[S.house]||{}).name||"学院")+"”",480,455,16,"#e8d4a4");
  ctx.fillStyle="rgba(255,170,80,.05)";ctx.fillRect(0,100,W,440);
 },
 spots:[
  {x:480,y:330,r:40,label:"在壁炉边休息",icon:"✦",fn:()=>{mod("energy",16);mod("mana",12);showModal("壁炉边",`<p class="lead">你陷进扶手椅里，火光在长袍上跳动。没有人说话，只有木柴的噼啪声。</p>${fxHtml([["体力","+16"],["魔力","+12"]])}`);saveGame()}}
 ],
 exits:[{x:432,y:100,w:96,h:26,label:"画像洞口 · 去画像走廊",to:"corridor"},{x:406,y:514,w:148,h:26,label:"宿舍 · 睡觉",to:"dorm"}]
};

SCENES.dorm={name:"新生宿舍",spawn:{x:480,y:500},hint:"走到床边按 E 睡觉，直接进入下一天",
 text:"四柱床的帷幔垂下来，把外面的世界隔开。箱子上贴着你的名字，窗外是城堡的尖顶和夜空。",
 bounds:{x0:70,y0:120,x1:890,y1:540},walls:[],lights:[{x:250,y:260,r:150},{x:720,y:260,r:150}],
 draw(ctx,t){
  ctx.fillStyle="#241c18";ctx.fillRect(0,0,W,H);wood(0,120,W,420,"#4a3326","#3d2a1f");
  [[200,280],[760,280]].forEach(([x,y])=>{rr(x-70,y-60,140,120,4,"#3a2a3a","#241a24",3);rr(x-62,y-52,124,104,3,"#6b5a72");rr(x-58,y-48,116,40,3,"#d8cbb0");rr(x-58,y+6,116,10,2,"#8a7a92");candle(x-86,y,t,.8)});
  rr(440,180,80,50,3,"#6b4a2a");txt("行李箱",480,205,12,"#e8d4a4");
  ctx.fillStyle="#101828";ctx.fillRect(380,120,200,80);for(let i=0;i<16;i++){ctx.fillStyle="rgba(255,255,255,.6)";ctx.beginPath();ctx.arc(390+hash(i,9)*180,130+hash(i,8)*58,1,0,7);ctx.fill()}
  ctx.fillStyle="rgba(255,200,120,.04)";ctx.fillRect(0,120,W,420);
 },
 spots:[{x:200,y:320,r:38,label:"床 · 睡觉",icon:"☾",fn:sleep},{x:760,y:320,r:38,label:"床 · 睡觉",icon:"☾",fn:sleep}],
 exits:[{x:406,y:514,w:148,h:26,label:"回公共休息室",to:"common"}]
};

/* 图书馆「翻阅旧书」原本只调用 study()，和无名之书没有任何接线，
   玩家按 E 只会加学识，永远打不开那本没有书名的书。这里补上真正的入口，
   同时保留安静自习作为备选，不抢掉原来的用途。 */
function openOldBook(){
  try{const fu=window.HWFeatureUnlock;if(fu&&typeof fu.grant==="function")fu.grant("book","library")}catch(e){HWSoft.warn("openOldBook",e)}
  if(typeof showModal!=="function"){study();return}
  const book=window.HWBook;
  if(book&&typeof book.open==="function"){
    showModal("书架尽头","<p class='lead'>你从最里排抽出一本没有书名的旧书。封皮上没有题字，翻开时纸页像在等你落下手指。</p>"+
      "<button class='btn' onclick='closeModal();HWBook.open()'>翻开无名之书</button>"+
      "<button class='btn ghost' onclick='closeModal();study()'>先安静自习</button>");
  }else{
    showModal("书架尽头","<p class='lead'>这本旧书暂时没有可翻阅的内容。</p><button class='btn ghost' onclick='closeModal();study()'>先安静自习</button>");
  }
}
SCENES.library={name:"图书馆",spawn:{x:480,y:520},hint:"找到书架按 E 自习 · 旧书里藏着另一本书",
 text:"书架一排排高到天花板，空气中是旧纸和蜡烛的味道。这里是城堡最安静的地方——连皮皮鬼都不敢在这里大声喧哗。",
 bounds:{x0:60,y0:110,x1:900,y1:540},walls:[],lights:[{x:250,y:250,r:150},{x:720,y:250,r:150},{x:480,y:450,r:140}],
 draw(ctx,t){
  ctx.fillStyle="#2a2018";ctx.fillRect(0,0,W,H);wood(0,110,W,430,"#503826","#402c1e");
  for(let i=0;i<4;i++)bookshelf(90+i*200,150,120,150);
  for(let i=0;i<3;i++)bookshelf(190+i*240,390,120,90);
  [[480,340],[480,470]].forEach(([x,y])=>{rr(x-90,y-30,180,60,3,"#6b4a2c","#382518",2);candle(x,y-42,t,.8);rr(x-70,y-24,60,40,2,"rgba(240,230,200,.5)")});
  rr(60,110,120,60,3,"#4a3524");txt("格雷女士",120,140,12,"#e8d4a4");
  ctx.fillStyle="rgba(255,200,120,.04)";ctx.fillRect(0,110,W,430);
 },
 spots:[
  {x:300,y:260,r:32,label:"自习 · 提升学识",icon:"◈",fn:study},
  {x:680,y:260,r:32,label:"翻阅旧书",icon:"✧",fn:openOldBook}
 ],
 exits:[{x:406,y:514,w:148,h:26,label:"主楼梯 · 上层",to:"staircase_upper"}]
};

SCENES.classroom={name:"教室",spawn:{x:480,y:520},hint:"走到讲台前按 E 选择今天要上的课",
 text:"黑板上写满了还没擦掉的公式。课桌排成整齐的几列，前排摆着坩埚和羽毛笔——上课铃随时会响。",
 bounds:{x0:60,y0:110,x1:900,y1:540},walls:[],lights:[{x:480,y:180,r:160}],
 draw(ctx,t){
  ctx.fillStyle="#2b2620";ctx.fillRect(0,0,W,H);stone(0,110,W,430);
  rr(300,120,360,70,3,"#26352c","#121a15",3);txt("✦ 咒语与魔药 ✦",480,150,20,"#d8e8c8");txt("认真听讲，属性会悄悄增长",480,174,12,"#9fbf9a");
  for(let r=0;r<3;r++)for(let c=0;c<5;c++){const x=170+c*155,y=260+r*90;rr(x-50,y-24,100,48,3,"#6b4a2c","#382518",2);rr(x-44,y-20,34,10,1,"rgba(240,230,200,.35)");rr(x-42,y-4,84,3,1,"rgba(0,0,0,.2)")}
  candle(330,196,t,.8);candle(630,196,t,.8);
  ctx.fillStyle="rgba(255,210,140,.05)";ctx.fillRect(0,110,W,430);
 },
 spots:[{x:480,y:230,r:40,label:"今日课程",icon:"✦",fn:attendClass}],
 exits:[{x:406,y:514,w:148,h:26,label:"主楼梯 · 上层",to:"staircase_upper"}]
};

SCENES.courtyard={name:"庭院",spawn:{x:480,y:500},hint:"庭院连着球场与禁林 · 喷泉边适合和朋友聊天",
 text:"阳光从拱廊间洒下来，喷泉的水声盖过了远处的课堂。学生们三三两两坐在草坪上。",
 bounds:{x0:40,y0:110,x1:920,y1:545},walls:[],lights:[],
 draw(ctx,t){
  ctx.fillStyle="#2d3a26";ctx.fillRect(0,0,W,H);grass(0,110,W,435);
  stone(370,110,220,435);
  for(let i=0;i<6;i++){ctx.fillStyle="rgba(255,255,255,.07)";ctx.fillRect(70+i*165,110,12,435)}
  rr(400,290,160,160,80,"#5a5a52","#3a3a34",4);rr(412,302,136,136,68,"#3c6a8a");ctx.fillStyle="rgba(255,255,255,.25)";for(let i=0;i<5;i++)ctx.fillRect(430+i*22,320+Math.sin(t*2+i)*8,10,50);
  ctx.fillStyle="#7fc4e0";ctx.beginPath();ctx.arc(480,260,16,0,7);ctx.fill();
  [[160,200],[800,200],[140,440],[840,440]].forEach(([x,y])=>tree(x,y,46));
  rr(300,400,80,20,3,"#6b4a2c");
  ctx.fillStyle="rgba(255,240,200,.06)";ctx.fillRect(370,110,220,435);
 },
 spots:[
  {x:480,y:240,r:34,label:"在喷泉边坐坐",icon:"✦",fn:()=>{mod("charm",2);showModal("庭院的午后",`<p class="lead">阳光暖洋洋地落在肩上。水珠溅在手背上，凉丝丝的。</p>${fxHtml([["魅力","+2"]])}`);saveGame()}}
 ],
 /* 底图上只画了四道门：上方拱门回门厅，左右两道通禁林与球场，下方拱门周末去霍格莫德 */
 exits:[
  {x:406,y:100,w:148,h:36,label:"门厅 · 大理石厅",to:"entrance",pos:[900,330]},
  {x:40,y:280,w:56,h:80,label:"禁林",to:"forest"},
  {x:864,y:280,w:56,h:80,label:"魁地奇球场",to:"quidditch"},
  {x:406,y:514,w:148,h:30,label:"霍格莫德（周末）",to:"hogsmeade",require:()=>{
    if(!isWeekend()){showModal("周末才开放",`<p class="lead">通往霍格莫德的小路今天关着。<br>霍格莫德村只在<b>星期六、星期日</b>对三四年级以上的学生开放——看看右侧行程表，等到周末再来吧。</p>`);return false}return true}}
 ]
};

SCENES.quidditch={name:"魁地奇球场",spawn:{x:480,y:520},hint:"走到球场中央按 E 训练 · 勇气会增长，但会很累",
 text:"看台上空无一人，风把旗帜吹得猎猎作响。三根高高的球门环立在场边，扫帚就靠在墙角。",
 bounds:{x0:40,y0:110,x1:920,y1:545},walls:[],lights:[],
 draw(ctx,t){
  ctx.fillStyle="#2b4028";ctx.fillRect(0,0,W,H);grass(0,110,W,435);
  ctx.strokeStyle="rgba(255,255,255,.25)";ctx.lineWidth=2;ctx.setLineDash([12,10]);
  ctx.beginPath();ctx.ellipse(480,330,360,170,0,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(480,170);ctx.lineTo(480,490);ctx.stroke();ctx.setLineDash([]);
  [[180,220],[180,330],[180,440]].forEach(([x,y])=>{ctx.strokeStyle="#e8dcc0";ctx.lineWidth=6;ctx.beginPath();ctx.arc(x,y,32,-Math.PI/2,Math.PI/2);ctx.stroke();ctx.fillStyle="#8a7a5a";ctx.fillRect(x-4,y,8,110)});
  rr(700,180,220,40,3,"#4a3a2a");for(let i=0;i<7;i++)rr(710+i*30,150,20,30,2,i%2?"#7f2f28":"#1a4738");
  for(let i=0;i<4;i++){ctx.strokeStyle="#6b4a2c";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(820+i*22,480);ctx.lineTo(830+i*22,540);ctx.stroke()}
 },
 spots:[{x:480,y:330,r:44,label:"开始训练",icon:"⚡",fn:train}],
 exits:[{x:406,y:514,w:148,h:26,label:"回庭院",to:"courtyard",pos:[840,320]}]
};

SCENES.forest={name:"禁林边缘",spawn:{x:480,y:485},hint:"这里的树后藏着秘密 · 按 E 探索，但当心黑暗里的东西",
 text:"树木密得几乎遮住了天空。地上铺着湿漉漉的落叶，每走一步都会发出轻响。教授说过，不要走进太深的地方。",
 bounds:{x0:44,y0:110,x1:916,y1:545},walls:[],lights:[{x:480,y:340,r:120}],
 draw(ctx,t){
  ctx.fillStyle="#161d16";ctx.fillRect(0,0,W,H);ctx.fillStyle="#22301f";ctx.fillRect(0,110,W,435);
  for(let i=0;i<200;i++){const x=hash(i,11)*W/5,y=110+hash(i,12)*435/5;ctx.fillStyle=i%2?"rgba(120,90,50,.3)":"rgba(60,90,40,.4)";ctx.fillRect(x,y,10,4)}
  stone(430,110,100,435);
  for(let i=0;i<16;i++){const tx=60+i*58+hash(i,3)*20,ty=150+hash(i,7)*380;if(Math.abs(tx-480)<130&&ty>410)continue;tree(tx,ty,42+hash(i,2)*14)}
  for(let i=0;i<8;i++){const x=100+hash(i,13)*760,y=180+hash(i,14)*320;ctx.fillStyle="rgba(200,255,140,"+(.25+Math.sin(t*2+i)*.15)+")";ctx.beginPath();ctx.arc(x,y,2,0,7);ctx.fill()}
  ctx.fillStyle="rgba(8,12,20,.35)";ctx.fillRect(0,110,W,435);
 },
 spots:[{x:480,y:330,r:40,label:"深入探索",icon:"☾",fn:forest}],
 exits:[{x:406,y:514,w:148,h:26,label:"回庭院",to:"courtyard",pos:[120,320]}]
};

/* ===== 枢纽场景：把房间按真实城堡结构连起来 ===== */
function stairsArt(x,y,t,dir){ctx.save();ctx.translate(x,y);for(let i=0;i<6;i++){const yy=i*16,xx=(i%2?80:-80)+(dir||1)*Math.sin(t+i)*4;rr(-95,yy,190,14,3,"#4a3a2a","#2e2418",1);for(let j=0;j<9;j++)rr(-88+j*20,yy+2,14,10,1,"#6b5240")}ctx.restore()}
SCENES.entrance={name:"大理石门厅",spawn:{x:480,y:500},
 hint:"城堡的交通枢纽 · 从这里可去大礼堂、主楼梯与庭院",
 text:"高大的大理石厅，头顶是缓缓旋转的楼梯。左侧通往大礼堂，中央的楼梯通向各层教室与画像走廊，正门通向庭院。",
 bounds:{x0:40,y0:100,x1:920,y1:548},walls:[],lights:[{x:480,y:300,r:200}],
 draw(ctx,t){
  ctx.fillStyle="#241f1a";ctx.fillRect(0,0,W,H);stone(0,100,W,448);
  wall(0,100,W,22,"#3b352c");wall(0,526,W,22,"#3b352c");
  [110,215,745,850].forEach(x=>{rr(x-22,130,44,300,4,"#4a4238","#2e2a24",2);ctx.fillStyle="rgba(255,235,190,.07)";ctx.fillRect(x-16,136,32,288)});
  ctx.save();ctx.translate(480,300);ctx.rotate(Math.sin(t*.35)*.04);ctx.fillStyle="#3a4a58";ctx.beginPath();ctx.ellipse(0,20,150,60,0,0,7);ctx.fill();ctx.fillStyle="#4a5d6e";ctx.beginPath();ctx.ellipse(0,10,150,60,0,0,7);ctx.fill();ctx.strokeStyle="rgba(220,235,255,.25)";ctx.lineWidth=2;for(let i=0;i<12;i++){const a=i*Math.PI/6;ctx.beginPath();ctx.moveTo(0,10);ctx.lineTo(Math.cos(a)*140,10+Math.sin(a)*54);ctx.stroke()}ctx.restore();
  for(const x of [300,660])candle(x,180,t,1);
  drawChar(250,470,"#5a4a32",t,false,"",true);drawChar(720,450,"#3f5a48",t,false,"",true);
  txt("大 理 石 门 厅",480,136,15,"rgba(240,225,190,.55)");
 },
 spots:[],
 exits:[
  {x:40,y:250,w:56,h:80,label:"大礼堂",to:"hall"},
  {x:432,y:118,w:96,h:26,label:"主楼梯 · 上楼",to:"staircase"},
  {x:864,y:300,w:56,h:80,label:"庭院",to:"courtyard",pos:[480,170]},
  /* 返程列车只在学年结束的结算剧情里出现，不做成随时可点的门：
     学期中途不能从学校大门说走就走。 */
 ]
};
SCENES.staircase={name:"主楼梯",spawn:{x:480,y:490},
 hint:"会自己换方向的楼梯 · 通往图书馆、教室与画像走廊",
 text:"巨大的楼梯缓缓转动，偶尔换个方向就把你送到另一层。画像们在墙间互相串门，抱怨着被挪动的位置。",
 bounds:{x0:40,y0:100,x1:920,y1:548},walls:[],lights:[{x:480,y:280,r:190}],
 draw(ctx,t){
  ctx.fillStyle="#2a2520";ctx.fillRect(0,0,W,H);stone(0,100,W,448);
  wall(0,100,W,20,"#3b352c");wall(0,528,W,20,"#3b352c");
  stairsArt(250,190,t,1);stairsArt(710,190,t,-1);
  for(let i=0;i<5;i++){const x=110+i*180;rr(x,120,120,90,3,shade(["#6b4a3a","#4a5a6b","#5a4a6b"][i%3],-20),"#2e2a24",2);rr(x+14,132,92,66,2,"rgba(20,20,28,.6)");ctx.fillStyle=["#c9a227","#8a6a4a","#7a9a8a"][i%3];ctx.beginPath();ctx.ellipse(x+60,160,20,24,0,0,7);ctx.fill()}
  for(const x of [180,780])candle(x,470,t,.9);
  txt("✦ 楼梯正在缓缓转向 ✦",480,155,12,"rgba(235,220,190,.6)");
 },
 spots:[],
 exits:[
  {x:406,y:114,w:148,h:26,label:"门厅 · 下楼",to:"entrance",pos:[480,520]},
  {x:864,y:200,w:96,h:70,label:"上层楼梯",to:"staircase_upper",pos:[480,520]},
  {x:40,y:400,w:56,h:80,label:"决斗俱乐部",to:"duelroom"},
  {x:406,y:514,w:148,h:26,label:"画像走廊",to:"corridor"}
 ]
};
/* 主楼梯上层：和楼下是两张可分别布置的地图，入口按楼层重接 */
SCENES.staircase_upper={name:"主楼梯 · 上层",spawn:{x:480,y:520},
 hint:"高处的回廊连着图书馆、教室与画像塔楼 · 往下能回门厅这一层",
 text:"楼梯在头顶转过半圈，把你送上更高的平台。这一段连着图书馆与几间教室，画像们正隔着栏杆互相抱怨。",
 bounds:{x0:40,y0:100,x1:920,y1:548},walls:[],lights:[{x:480,y:260,r:190}],
 draw(ctx,t){
  ctx.fillStyle="#2b2622";ctx.fillRect(0,0,W,H);stone(0,100,W,448);
  wall(0,100,W,20,"#443b30");wall(0,528,W,20,"#443b30");
  stairsArt(250,220,t,-1);stairsArt(710,220,t,1);
  for(let i=0;i<4;i++){const x=120+i*200;rr(x,120,130,86,3,"#5a4438","#2e2418",2);rr(x+12,132,106,62,2,"rgba(20,20,28,.62)")}
  for(const x of [180,780])candle(x,470,t,.9);
  txt("✦ 上层回廊 ✦",480,150,12,"rgba(235,220,190,.6)");
 },
 spots:[],
 exits:[
  {x:406,y:114,w:148,h:26,label:"下层楼梯",to:"staircase",pos:[480,140]},
  {x:40,y:250,w:56,h:80,label:"图书馆",to:"library"},
  {x:864,y:250,w:56,h:80,label:"教室",to:"classroom"},
  {x:260,y:250,w:96,h:66,label:"三楼魔咒教室",to:"charms_class"},
  {x:604,y:250,w:96,h:66,label:"二楼防御术教室",to:"defense_class"},
  {x:80,y:380,w:96,h:70,label:"天文塔",to:"astronomy"},
  {x:784,y:380,w:96,h:70,label:"钟楼",to:"clocktower"},
  {x:406,y:514,w:148,h:26,label:"画像走廊 · 高层",to:"corridor"}
 ]
};
SCENES.corridor={name:"画像走廊",spawn:{x:480,y:490},
 hint:"通往学院塔楼的走廊 · 胖夫人画像守着入口",
 text:"长长的走廊两侧挂满画像。走到尽头，那位穿粉裙的胖夫人抱着双臂，等着你说出口令。",
 bounds:{x0:40,y0:100,x1:920,y1:548},walls:[],lights:[{x:480,y:260,r:190}],
 draw(ctx,t){
  ctx.fillStyle="#2b2420";ctx.fillRect(0,0,W,H);stone(0,100,W,448);
  wall(0,100,W,20,"#3b352c");wall(0,528,W,20,"#3b352c");
  for(let i=0;i<6;i++){const x=90+i*140;rr(x-52,140,104,130,3,"#5a4432","#2e2418",3);rr(x-44,148,88,114,2,"rgba(30,26,22,.75)");ctx.fillStyle=["#7a5a4a","#4a5a7a","#5a6a4a","#6a4a6a"][i%4];ctx.beginPath();ctx.ellipse(x,182,20,22,0,0,7);ctx.fill();ctx.fillRect(x-16,200,32,44)}
  for(const x of [200,760])candle(x,400,t,.9);
  const hc=(HOUSES[S.house]||{}).color||"#7f2f28";
  rr(380,360,200,64,4,shade(hc,-30),hc,2);
  ctx.fillStyle="#d8b890";ctx.beginPath();ctx.ellipse(480,384,22,26,0,0,7);ctx.fill();
  txt(((HOUSES[S.house]||{}).name||"学院")+"塔楼",480,446,13,"#e8d4a4");
 },
 spots:[{x:480,y:390,r:38,key:"胖夫人画像 · 说口令",label:()=>"胖夫人画像 · 说口令",icon:"✦",fn:()=>{
   if(!S.house){showModal("胖夫人","<p class='lead'>「口令？」她问。可你还没被分院，不知道自己属于哪座塔楼。</p>");return}
   const pw=PASSWORDS[S.house]||"龙焰";
   showModal("胖夫人画像",`<p class='lead'>胖夫人抱着双臂：「口令？」<br><br>你深吸一口气：「<b style='color:var(--house2)'>${pw}</b>」。<br><br>她满意地点点头，画像向前旋开，露出一个圆形的洞口。</p>`,()=>changeScene("common"));
 }}],
 exits:[
  {x:406,y:114,w:148,h:26,label:"主楼梯 · 上层",to:"staircase_upper"},
  {x:406,y:514,w:148,h:26,label:"钻过画像洞口 · 公共休息室",to:"common",require:()=>{if(!S.house){showModal("还不知道口令","<p class='lead'>你还没分院，不知道学院塔楼的口令。先完成分院仪式吧。</p>");return false}return true}}
 ]
};

/* ===== 周末场景：霍格莫德村 ===== */
SCENES.hogsmeade={name:"霍格莫德村",spawn:{x:480,y:500},hint:"周末才开放的巫师村庄 · 走进店铺按 E · 从下方门返回城堡",
 text:"村子只有一条主街，屋顶积着薄雪，烟囱里飘出黄油啤酒的甜味。蜂蜜公爵、三把扫帚、佐科玩笑店的招牌在风里轻轻晃。周末才有学生三三两两走过。",
 bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:250,y:280,r:150},{x:700,y:280,r:150}],
 draw(ctx,t){
  ctx.fillStyle="#1c2430";ctx.fillRect(0,0,W,H);
  for(let i=0;i<46;i++){const x=hash(i,31)*W/6,y=100+hash(i,32)*440/6;ctx.fillStyle="rgba(255,255,255,.55)";ctx.beginPath();ctx.arc(x+(t*6%12),y,1.3,0,7);ctx.fill()}
  cobble(0,300,W,248,"#3a3d42");
  const shops=[{x:60,y:120,w:230,h:175,name:"蜂蜜公爵",c:"#8a5a2a",ico:"✦"},{x:365,y:96,w:230,h:199,name:"三把扫帚",c:"#5a3a2a",ico:"☕"},{x:670,y:120,w:230,h:175,name:"佐科玩笑店",c:"#5a3a6a",ico:"✧"}];
  shops.forEach((s,i)=>{
   rr(s.x,s.y,s.w,s.h,4,shade(s.c,-20),s.c,3);
   ctx.fillStyle="#e8eef5";ctx.beginPath();ctx.moveTo(s.x-14,s.y+2);ctx.lineTo(s.x+s.w/2,s.y-56);ctx.lineTo(s.x+s.w+14,s.y+2);ctx.closePath();ctx.fill();
   rr(s.x+22,s.y+50,52,52,3,"rgba(255,225,160,.55)","#3a2a1a",2);rr(s.x+s.w-74,s.y+50,52,52,3,"rgba(255,225,160,.55)","#3a2a1a",2);
   rr(s.x+30,s.y+s.h-64,s.w-60,44,3,"#2a1e16","#c9a227",2);txt(s.ico+" "+s.name,s.x+s.w/2,s.y+s.h-42,15,"#f2dfae");
   ctx.fillStyle="#8a7c66";ctx.fillRect(s.x+s.w-70,s.y-52,22,54);
   for(let k=0;k<3;k++){const px=s.x+s.w-60+Math.sin(t+i+k)*4,py=s.y-62-k*16;ctx.fillStyle="rgba(230,230,235,.20)";ctx.beginPath();ctx.arc(px,py,7+k*3,0,7);ctx.fill()}
  });
  for(const x of [300,660]){ctx.fillStyle="#3a3328";ctx.fillRect(x-3,330,6,170);ctx.fillStyle="#ffd489";ctx.beginPath();ctx.arc(x,330,9,0,7);ctx.fill();ctx.fillStyle="rgba(255,190,90,.10)";ctx.beginPath();ctx.arc(x,330,66,0,7);ctx.fill()}
  drawChar(240,480,"#5a4a32",t,false,"",true);drawChar(740,470,"#3f5a48",t,false,"",true);
  ctx.fillStyle="rgba(200,220,255,.06)";ctx.fillRect(0,100,W,448);
 },
 spots:[
  {x:175,y:250,r:36,label:"蜂蜜公爵糖果店",icon:"✦",fn:()=>{const fresh=dailyOnce("shop-honey");if(fresh){S.gold=Math.max(0,S.gold-2);S.items.push("比比多味豆");mod("charm",3)}showModal("蜂蜜公爵",`<p class="lead">${fresh?"货架从地板一直堆到天花板。你买了一包比比多味豆——听说有鼻涕味，但你愿意赌一把。":"店里还是那股甜得发腻的味道。今天已经逛过了。"}</p>`+(fresh?fxHtml([["魅力","+3"],["加隆","-2"]]):""));saveGame()}},
  {x:480,y:240,r:36,label:"三把扫帚",icon:"☕",fn:()=>{const fresh=dailyOnce("shop-broom");if(fresh){mod("energy",10);S.gold=Math.max(0,S.gold-2);if(S.clues.indexOf("butterbeer")<0)addClue("butterbeer")}showModal("三把扫帚",`<p class="lead">${fresh?"老板娘端来一杯冒着泡沫的黄油啤酒。邻桌几个高年级正压低声音聊「城堡里一间会消失的教室」——你竖起了耳朵。":"你又坐到老位置。老板娘朝你抬了抬下巴，今天没再聊什么新鲜事。"}</p>`+(fresh?fxHtml([["体力","+10"],["加隆","-2"]]):""));saveGame()}},
  {x:785,y:250,r:36,label:"佐科玩笑店",icon:"✧",fn:()=>{const fresh=dailyOnce("shop-zonko");if(fresh){mod("courage",3);mod("charm",2)}showModal("佐科玩笑店",`<p class="lead">${fresh?"一个会咬人的茶杯差点夹住你的手指。你笑着把它放回去，顺手买了两枚臭气弹。":"店员认出了你：「今天不整点新花样？」你摇摇头。"}</p>`+(fresh?fxHtml([["勇气","+3"],["魅力","+2"]]):""));saveGame()}}
 ],
 exits:[{x:406,y:514,w:148,h:26,label:"沿路回城堡",to:"courtyard",pos:[480,500]}]
};

/* ===== 决斗俱乐部：战斗入口 ===== */
SCENES.duelroom={name:"决斗俱乐部",spawn:{x:480,y:500},hint:"走到决斗台按 E 发起一场咒语对决 · 平时也能来练习",
 text:"长条形的礼堂被清出一块空地，两座石台相对而立。墙上挂着历代决斗冠军的画像，几个高年级正围在边上看热闹。",
 bounds:{x0:40,y0:100,x1:920,y1:548},walls:[],lights:[{x:480,y:270,r:220}],
 draw(ctx,t){
  ctx.fillStyle="#221d28";ctx.fillRect(0,0,W,H);stone(0,100,W,448);
  wall(0,100,W,22,"#3a3038");wall(0,526,W,22,"#3a3038");
  ctx.fillStyle="#3c3040";ctx.beginPath();ctx.ellipse(480,330,340,150,0,0,7);ctx.fill();
  ctx.strokeStyle="rgba(201,162,39,.55)";ctx.lineWidth=3;ctx.beginPath();ctx.ellipse(480,330,340,150,0,0,7);ctx.stroke();
  ctx.strokeStyle="rgba(201,162,39,.22)";ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(480,330,210,92,0,0,7);ctx.stroke();
  for(let i=0;i<6;i++){const a=i*Math.PI/3;ctx.fillStyle="rgba(255,215,130,"+(.35+Math.sin(t*3+i)*.2)+")";ctx.beginPath();ctx.arc(480+Math.cos(a)*330,330+Math.sin(a)*140,4,0,7);ctx.fill()}
  [300,660].forEach(x=>{rr(x-34,270,68,60,4,"#5a4a3a","#2e2418",3);candle(x,255,t,1)});
  for(let i=0;i<5;i++)drawChar(120+i*180,170,shade(["#7f2f28","#1a4738","#2b3a67","#b8912b"][i%4],10),t,false,"",false,{hair:"#3a2a1c",hairStyle:"short"});
  txt("✦ 决 斗 台 ✦",480,140,15,"rgba(240,225,190,.55)");
  ctx.fillStyle="rgba(255,200,140,.05)";ctx.fillRect(0,100,W,448);
 },
 spots:[{x:480,y:440,r:48,key:"发起一场咒语对决",label:()=>{
  if(!(S&&S.flags&&S.flags.year1BasicSpellsUnlocked))return "先去上魔咒学";
  if(window.HWClubGate&&!HWClubGate.allow(S,"club"))return "决斗俱乐部还没开放";
  return "发起一场咒语对决";
 },icon:"⚔",fn:()=>{
  if(window.HWClubGate&&!HWClubGate.allow(S,"club")){HWClubGate.deny();return}
  startBattle("club");
 }}],
 exits:[{x:406,y:514,w:148,h:26,label:"主楼梯",to:"staircase"}]
};

/* ===================== 输入与循环 ===================== */
function canvasPos(e){const r=cv.getBoundingClientRect();return{x:(e.clientX-r.left)*(W/r.width),y:(e.clientY-r.top)*(H/r.height)}}
/* 点到线段距离：斜线碰撞体专用，编辑器里一条线就够，不用拼一排方块 */
function segDist(px,py,x1,y1,x2,y2){const dx=x2-x1,dy=y2-y1,l=dx*dx+dy*dy;let t=l?((px-x1)*dx+(py-y1)*dy)/l:0;t=Math.max(0,Math.min(1,t));return Math.hypot(px-(x1+t*dx),py-(y1+t*dy))}
function blocked(x,y){const sc=SCENES[S.scene],r=12,b=sc.bounds;if(x<b.x0+r||x>b.x1-r||y<b.y0+r||y>b.y1-r)return true;for(const w of sc.walls||[]){if(w.diag){if(segDist(x,y,w.x1,w.y1,w.x2,w.y2)<r+(Number(w.t)||12)/2)return true;continue}if(x+r>w.x&&x-r<w.x+w.w&&y+r>w.y&&y-r<w.y+w.h)return true}return false}
function spotCenter(s){return s.w!==undefined?{x:s.x+s.w/2,y:s.y+s.h/2}:{x:s.x,y:s.y}}
function activeSpots(sc){return(sc.spots||[]).filter(s=>!s.__hwHidden&&(!s.show||s.show()))}
function spotLabel(s){return typeof s.label==="function"?s.label():(s.label||"前往 "+s.name)}
/* NPC 落点以导航用的行程表为准：走到导航指引的地点就该看见人。
   行程表读不到的角色（羁绊人物等）仍用自身 scene，保证无人凭空消失。 */
function npcWhere(id,fallback){
  try{
    const api=window.HWWorldExpansion;
    if(api&&typeof api.whereIs==="function"){
      let place=api.whereIs(id);
      /* 羁绊人物在 NPCS 里登记为 bond_<id>，行程表用短名登记 */
      if(!place&&typeof id==="string"&&id.indexOf("bond_")===0)place=api.whereIs(id.slice(5));
      if(place&&typeof HWIdentity!=="undefined"&&typeof HWIdentity.filterHousePlace==="function"){
        place=HWIdentity.filterHousePlace(id,place);
      }
      if(place&&SCENES[place])return place;
    }
  }catch(e){HWSoft.warn("npcSpots",e)}
  const R=window.HWIdentity;
  return (R&&typeof R.filterHousePlace==="function")?R.filterHousePlace(id,fallback):fallback;
}
/* NPC 来源统一走档案层：老 NPCS + 档案里 define 的新 NPC（未定义时等于 NPCS） */
function npcPool(){
  const R=window.HWRoster,C=window.HWContent;
  const list=(R&&typeof R.allNpcs==="function")?R.allNpcs():NPCS;
  if(!C||typeof C.npcOverride!=="function")return list;
  /* 内容表只覆盖台词等表现字段，不改坐标/场景等玩法字段。 */
  return list.map(function(n){const ov=C.npcOverride(n.id);return ov?Object.assign({},n,ov):n});
}
/* 地图换成手绘底图后，老坐标会落在新画的桌椅/长桌上。
   这里按场景给"不要站人"的区域，把落进去的 NPC 推到最近的空地：
   绘制、点击、指引共用同一份坐标，不会出现"看得见却点不到"。 */
function npcFloorPos(scene,x,y){
  const C=window.HWContent,rects=(C&&C.furniture&&C.furniture[scene])||[];
  if(!rects.length||!isFinite(x)||!isFinite(y))return{x:x,y:y};
  const b=(SCENES[scene]&&SCENES[scene].bounds)||{x0:40,y0:90,x1:920,y1:550};
  let px=x,py=y;
  rects.forEach(function(r){
    if(px<=r[0]-16||px>=r[2]+16||py<=r[1]-16||py>=r[3]+16)return;
    const opts=[
      {x:r[0]-18,y:py},{x:r[2]+18,y:py},{x:px,y:r[1]-18},{x:px,y:r[3]+18}
    ].filter(o=>o.x>=b.x0+12&&o.x<=b.x1-12&&o.y>=b.y0+12&&o.y<=b.y1-12);
    if(!opts.length)return;
    opts.sort((a,c)=>Math.hypot(a.x-x,a.y-y)-Math.hypot(c.x-x,c.y-y));
    px=opts[0].x;py=opts[0].y;
  });
  return{x:Math.max(b.x0+12,Math.min(b.x1-12,px)),y:Math.max(b.y0+12,Math.min(b.y1-12,py))};
}
/* 当前场景真正可见的 NPC：绘制和交互共用这一份，避免「画出来的人点不到、点到的人没画出来」。
   同一身份只留一条：优先保留带原稿/行程的正式记录，去掉只用来标记初遇的重复影子。 */
function visibleNpcs(){
  const R=window.HWIdentity;
  const canon=n=>(R&&typeof R.canon==="function"?R.canon(n.id):String(n.id||"").replace(/^(enc_|bond_|friend_)/,""));
  const list=npcPool().map(n=>({n:n,place:npcWhere(n.id,n.scene)}))
    .filter(o=>o.place===S.scene&&(!o.n.show||o.n.show()));
  const best={};
  list.forEach(o=>{
    const n=o.n,k=canon(n),id=String(n.id||"");
    const rank=(n.profileId?3:0)+(id.indexOf("enc_")===0?0:1)+(Array.isArray(n.lines)&&n.lines.length>1?1:0);
    if(!best[k]||rank>best[k].rank)best[k]={n:n,rank:rank};
  });
  /* 被学院规则挪到庭院的人，绘制/交互坐标也一起换过去；不修改原始档案坐标。 */
  return Object.keys(best).map(k=>{
    const n=best[k].n,p=(R&&typeof R.homePos==="function")?R.homePos(n.id):null;
    const moved=(p&&S.scene==="courtyard"&&n.scene!=="courtyard")
      ?Object.assign({},n,{x:p.x,y:p.y,__hwRelocated:true}):n;
    const floor=npcFloorPos(S.scene,moved.x,moved.y);
    return (floor.x===moved.x&&floor.y===moved.y)?moved:Object.assign({},moved,floor,{__hwFloorAdjusted:true});
  });
}
/* 对外唯一 NPC 视图：主画面、迷你地图、指引、底图坐标覆盖都走这里。
   任何模块都不该再自己按 n.scene 过滤 NPCS —— 那正是「画出来的人和点到的人不是同一个」的根因。 */
window.HWNpcView={
  visible:function(){return typeof S!=="undefined"&&S?visibleNpcs():[]},
  pool:function(){return npcPool()},
  where:function(id,fallback){return npcWhere(id,fallback)},
  canon:function(id){var R=window.HWIdentity;return R&&typeof R.canon==="function"?R.canon(id):String(id||"").replace(/^(enc_|bond_|friend_)/,"")}
};
function npcSpots(){return visibleNpcs().map(n=>{
  /* 店主只有一个入口：点本人即打开柜台对话，不再额外生成「和XX说话」与柜台光点重叠。 */
  if(n.shopKind&&window.HWWorld&&typeof window.HWWorld.shopAction==="function"){
    return {x:n.x,y:n.y,r:34,label:"与店主交谈",icon:"✦",npc:n.id,fn:()=>window.HWWorld.shopAction(n.shopKind,"talk")};
  }
  return {x:n.x,y:n.y,r:30,label:"和"+n.name+"说话",icon:"❀",npc:n.id,fn:()=>npcTalk(n.id)};
})}
function findSpot(x,y){const sc=SCENES[S.scene];const near=activeSpots(sc).concat(npcSpots()).map(s=>({s,d:Math.hypot(s.x-x,s.y-y)})).filter(o=>o.d<(o.s.r||30)+12).sort((a,b)=>a.d-b.d);if(near.length)return near[0].s;for(const e of sc.exits||[]){if(e.__hwHidden)continue;if(x>=e.x-10&&x<=e.x+e.w+10&&y>=e.y-10&&y<=e.y+e.h+10)return e}return null}
function interact(s){if(!s||interactCd>0)return;interactCd=.4;if(s.fn){s.fn();renderHUD()}else if(s.to){if(s.require&&!s.require())return;changeScene(s.to,false,s.pos)}}
function update(dt){
  interactCd=Math.max(0,interactCd-dt);
  if(modalOpen||cut||potion||battle)return;
  let dx=0,dy=0;
  if(keys.w||keys.arrowup)dy-=1;if(keys.s||keys.arrowdown)dy+=1;if(keys.a||keys.arrowleft)dx-=1;if(keys.d||keys.arrowright)dx+=1;
  if(dx||dy){target=null;pending=null}
  else if(target){const ddx=target.x-S.px,ddy=target.y-S.py,d=Math.hypot(ddx,ddy);if(d<7){target=null;if(pending){const p=pending;pending=null;interact(p)}}else{dx=ddx/d;dy=ddy/d}}
  if(dx||dy){const len=Math.hypot(dx,dy)||1,sp=205*dt,nx=S.px+dx/len*sp,ny=S.py+dy/len*sp;
    if(!blocked(nx,S.py))S.px=nx;if(!blocked(S.px,ny))S.py=ny;S.moving=true}else S.moving=false;
}
function render(t){
  if(!$("s-game").classList.contains("on"))return;
  const sc=SCENES[S.scene];if(!sc)return;
  /* 防御：某些浏览器从后台恢复/缩放时 canvas 变换会丢失，导致场景以错误比例绘制、看起来像画了两遍。
     每帧重置回既定的 2 倍坐标系，保证 clearRect 与绘制始终对齐，不影响任何坐标与玩法。 */
  if(typeof ctx.setTransform==="function"&&cv.width===W*2&&cv.height===H*2)ctx.setTransform(2,0,0,2,0,0);
  ctx.clearRect(0,0,W,H);sc.draw(ctx,t);
  (sc.exits||[]).filter(e=>!e.__hwHidden).forEach(doorMark);
  const _spots=activeSpots(sc),_npcs=visibleNpcs();
  try{layoutLabels(_spots,_npcs)}catch(e){HWSoft.warn("labelLayout",e)}
  _spots.forEach(s=>spotMark(s,t,Math.hypot(s.x-S.px,s.y-S.py)<(s.r||30)+14));
  _npcs.forEach(n=>{
    const near=Math.hypot(n.x-S.px,n.y-S.py)<44;
    const look=NPC_look(n);
    ctx.save();ctx.strokeStyle=near?"rgba(255,225,140,.95)":"rgba(235,200,120,.32)";ctx.lineWidth=near?2:1;ctx.setLineDash([3,4]);
    ctx.beginPath();ctx.ellipse(n.x,n.y+9,near?23:19,near?8:7,0,0,7);ctx.stroke();ctx.restore();
    /* 像素小人：有可用立绘的角色改用图片绘制，其余仍是原来的手绘小人 */
    let drawnBySprite=false;
    if(window.HWNpcSprite&&typeof window.HWNpcSprite.draw==="function"){
      try{drawnBySprite=window.HWNpcSprite.draw(ctx,n,t,near,labelDy("npc",n.x,n.y,n.name))}catch(e){drawnBySprite=false}
    }
    if(!drawnBySprite)drawChar(n.x,n.y,look.robe,t,false,n.name,look.hat,{
      hairColor:look.hairColor,hairStyle:look.hairStyle,skin:look.skin,gender:n.gender||"其他/不透露",
      uniform:!!n.friend,tie:(HOUSES[S.house]||{}).color,labelDy:labelDy("npc",n.x,n.y,n.name),
      labelColor:look.tone,labelBg:"rgba(10,10,16,.82)"
    });
    if(near)npcBubble(n.x,n.y,t);
  });
  /* 玩家像素小人：图片未加载或关闭时自动回退到原来的手绘小人，NPC 绘制不受影响 */
  if(window.HWPlayerSprite&&typeof window.HWPlayerSprite.draw==="function")window.HWPlayerSprite.draw(ctx,S,t);
  else drawChar(S.px,S.py,"#101319",t,!!S.moving,S.name,false,{hair:(S.appearance||{}).hair||"short",hairColor:(S.appearance||{}).hairColor||"#3a2a1c",skin:(S.appearance||{}).skin||"#e9c8a0",gender:S.gender||"其他/不透露",uniform:!!(S.robe&&(S.chapter||0)>=2),tie:(HOUSES[S.house]||{color:"#6b5a3a"}).color});
  const p=S.period;
  if(p===0){ctx.fillStyle="rgba(255,205,140,.08)";ctx.fillRect(0,0,W,H)}
  else if(p===3){ctx.fillStyle="rgba(8,12,34,.46)";ctx.fillRect(0,0,W,H);ctx.globalCompositeOperation="lighter";(sc.lights||[]).forEach(l=>{const g=ctx.createRadialGradient(l.x,l.y,0,l.x,l.y,l.r);g.addColorStop(0,"rgba(255,180,90,.30)");g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(l.x-l.r,l.y-l.r,l.r*2,l.r*2)});const g=ctx.createRadialGradient(S.px,S.py,0,S.px,S.py,90);g.addColorStop(0,"rgba(255,210,140,.20)");g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(S.px-90,S.py-90,180,180);ctx.globalCompositeOperation="source-over"}
  else if(p===2){ctx.fillStyle="rgba(255,160,90,.06)";ctx.fillRect(0,0,W,H)}
  const near=findSpot(S.px,S.py);if(near&&!modalOpen){const label=spotLabel(near);ctx.font="13px Georgia,serif";const w=ctx.measureText("E · "+label).width+24;rr(W/2-w/2,H-64,w,28,14,"rgba(10,12,20,.85)","rgba(235,200,120,.8)",1);txt("E · "+label,W/2,H-50,13,"#ffe9b8")}
  /* 视觉氛围层：天气、光照、微尘、暗角（在所有场景元素之后叠加，不影响互动） */
  try{if(window.HWAtmosphere&&typeof window.HWAtmosphere.compose==="function")window.HWAtmosphere.compose(ctx,t)}catch(e){HWSoft.warn("core-world",e)}
}
let last=0;function frame(ts){
 try{
  const dt=Math.min((ts-last)/1000,.05);last=ts;
  if(S)update(dt);
  render(ts/1000);
 }catch(e){
  // 单个绘制异常不应冻结整个游戏循环：记录一次并继续下一帧。
  if(!frame.__warned){frame.__warned=true;try{console.warn("render frame error",e)}catch(_){HWSoft.warn("core-world",_)}}
 }
 requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

window.addEventListener("keydown",e=>{const k=e.key.toLowerCase();
 if(potion){
  if(["1","2","3","4"].includes(k)&&potion.phase==="ing"){e.preventDefault();potionPick(parseInt(k)-1)}
  else if([" ","enter"].includes(k)){e.preventDefault();if(potion.phase==="result")potionFinish();else if(potion.phase==="timing")potionHit()}
  return;
 }
 if(battle){if([" ","enter"].includes(k)){e.preventDefault();if(battle.over)battleFinish();else battleEndTurn()}return}
 if(["arrowup","arrowdown","arrowleft","arrowright"," "].includes(k))e.preventDefault();
 if(cut){if(["e"," ","enter"].includes(k)){e.preventDefault();nextCut()}return}
 if(!S||modalOpen)return;if(k==="e")interact(findSpot(S.px,S.py));else keys[k]=true});
window.addEventListener("keyup",e=>{keys[e.key.toLowerCase()]=false});
cv.addEventListener("click",e=>{if(!S||modalOpen||potion||battle)return;const p=canvasPos(e),s=findSpot(p.x,p.y);if(s){const c=spotCenter(s),d=Math.hypot(c.x-S.px,c.y-S.py);if(d<70){interact(s);return}target=c;pending=s;return}if(!blocked(p.x,p.y)){target=p;pending=null}});
window.addEventListener("DOMContentLoaded",()=>{if(hasSave())$("continueBtn").style.display="inline-block"});
