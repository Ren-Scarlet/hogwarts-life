/* Hogwarts Life · 魔法世界沉浸层：店铺室内、对话入口、UI适配与BGM占位 */
(function(){
"use strict";
if(window.__hwWorldImmersionLoaded)return;
window.__hwWorldImmersionLoaded=true;
const asset=p=>"assets/ui/"+p;
const shops={
gringotts:{scene:"gringotts_interior",name:"古灵阁",subtitle:"大理石柱直抵穹顶，柜台后方的妖精正核对着一叠账册。",color:"#35463f",gold:"#c9a45a",type:"bank",shop:"gringotts"},
ollivanders:{scene:"ollivanders_interior",name:"奥利凡德魔杖店",subtitle:"狭长的店铺堆满了细长的魔杖盒，空气里有雪松木和旧纸的气味。",color:"#4b3022",gold:"#d1a35c",type:"wand",shop:"ollivander"},
malkin:{scene:"malkin_interior",name:"摩金夫人长袍店",subtitle:"布料、软尺和半成品长袍整齐陈列，墙边的镜子映出你的身影。",color:"#493b50",gold:"#d7b9a1",type:"robe",shop:"malkin"},
flourish:{scene:"flourish_interior",name:"丽痕书店",subtitle:"高耸书架几乎碰到天花板，翻页声和油墨香充满整个房间。",color:"#344357",gold:"#d6bd7d",type:"book",shop:"flourish"},
pet:{scene:"petshop_interior",name:"神奇动物商店",subtitle:"猫头鹰轻轻扑翅，猫咪蜷在垫子上，角落里传来蟾蜍的叫声。",color:"#40513b",gold:"#c8b56e",type:"pet",shop:"pet"},
leaky:{scene:"leaky_interior",name:"破釜酒吧",subtitle:"炉火映着旧木桌，巫师们压低声音谈论着伦敦和魔法界的消息。",color:"#493326",gold:"#c99b5c",type:"pub",shop:"leaky"}
};
const musicTracks={
title:{file:"assets/audio/music/主菜单主题.ogg",label:"主菜单"},
diagon:{file:"assets/audio/music/对角巷.ogg",label:"对角巷街道"},
gringotts_interior:{file:"assets/audio/music/古灵阁.ogg",label:"古灵阁"},
ollivanders_interior:{file:"assets/audio/music/奥利凡德魔杖店.ogg",label:"魔杖店"},
malkin_interior:{file:"assets/audio/music/摩金夫人长袍店.ogg",label:"长袍店"},
flourish_interior:{file:"assets/audio/music/丽痕书店.ogg",label:"丽痕书店"},
petshop_interior:{file:"assets/audio/music/神奇动物商店.ogg",label:"神奇动物商店"},
leaky_interior:{file:"assets/audio/music/破釜酒吧.ogg",label:"破釜酒吧"},
platform:{file:"assets/audio/music/九又四分之三站台.ogg",label:"九又四分之三站台"},
train:{file:"assets/audio/music/霍格沃茨特快.ogg",label:"霍格沃茨特快"},
entrance:{file:"assets/audio/music/霍格沃茨门厅.ogg",label:"门厅"},
hall:{file:"assets/audio/music/大礼堂.ogg",label:"大礼堂"},
staircase:{file:"assets/audio/music/移动楼梯.ogg",label:"移动楼梯"},
library:{file:"assets/audio/music/图书馆.ogg",label:"图书馆"},
classroom:{file:"assets/audio/music/教室.ogg",label:"教室"},
courtyard:{file:"assets/audio/music/庭院.ogg",label:"庭院"},
common:{file:"assets/audio/music/学院休息室.ogg",label:"学院休息室"},
dorm:{file:"assets/audio/music/宿舍.ogg",label:"宿舍"},
greenhouse:{file:"assets/audio/music/温室.ogg",label:"温室"},
potions_office:{file:"assets/audio/music/魔药办公室.ogg",label:"魔药办公室"},
requirement:{file:"assets/audio/music/有求必应屋.ogg",label:"有求必应屋"},
forest:{file:"assets/audio/music/禁林.ogg",label:"禁林"},
hogsmeade:{file:"assets/audio/music/霍格莫德村.ogg",label:"霍格莫德村"},
duelroom:{file:"assets/audio/music/决斗俱乐部.ogg",label:"决斗俱乐部"},
quidditch:{file:"assets/audio/music/魁地奇球场.ogg",label:"魁地奇球场"}
};
let currentAudio=null,currentScene="",musicEnabled=true;
window.HWMusic={
tracks:musicTracks,
getMissing:()=>Object.entries(musicTracks).map(([id,v])=>({id,label:v.label,file:v.file,status:"待上传/待接入"})),
setEnabled(v){musicEnabled=!!v;if(!musicEnabled&&currentAudio){currentAudio.pause();currentAudio=null}else if(musicEnabled&&currentScene)this.playScene(currentScene)},
playScene(id){
currentScene=id;const track=musicTracks[id];if(!musicEnabled||!track)return;
if(currentAudio&&currentAudio.dataset.scene===id)return;
if(currentAudio){currentAudio.pause();currentAudio=null}
const a=new Audio(track.file);a.loop=true;a.volume=.32;a.dataset.scene=id;
a.addEventListener("canplay",()=>{if(musicEnabled&&currentScene===id)a.play().catch(()=>{})},{once:true});
a.addEventListener("error",()=>{if(currentAudio===a)currentAudio=null},{once:true});
currentAudio=a;a.load();
}
};
window.HWWorld={shops,musicTracks,go(id){if(typeof window.changeScene==="function")window.changeScene(id)},shopAction(kind,action){shopAction(kind,action)},openMap(){openWorldMap()}};

function drawRoom(ctx,t,cfg){
ctx.fillStyle=cfg.color;ctx.fillRect(0,0,960,600);
ctx.fillStyle="rgba(0,0,0,.18)";ctx.fillRect(0,0,960,160);
for(let i=0;i<9;i++){const x=30+i*112;ctx.fillStyle="rgba(225,194,130,.10)";ctx.fillRect(x,110,5,365);ctx.fillStyle="rgba(0,0,0,.14)";ctx.fillRect(x+7,110,88,355);ctx.strokeStyle="rgba(220,185,115,.28)";ctx.lineWidth=2;ctx.strokeRect(x+7,110,88,355)}
ctx.fillStyle="rgba(30,20,14,.32)";for(let y=490;y<600;y+=28)ctx.fillRect(0,y,960,1);for(let x=0;x<960;x+=120)ctx.fillRect(x,490,1,110);
const glow=ctx.createRadialGradient(480,270,10,480,270,300);glow.addColorStop(0,"rgba(255,220,150,.18)");glow.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=glow;ctx.fillRect(120,80,720,440);
if(cfg.type==="bank"){
for(const x of [130,270,690,830]){ctx.fillStyle="#b5a98c";ctx.fillRect(x,100,30,360);ctx.fillStyle="#6e756b";ctx.fillRect(x-8,92,46,16);ctx.fillRect(x-8,452,46,16)}
ctx.fillStyle="#b99b61";ctx.fillRect(300,270,360,24);ctx.fillStyle="#342c22";ctx.fillRect(320,294,320,92);for(let i=0;i<8;i++){ctx.fillStyle="#d5b66d";ctx.fillRect(340+i*36,220,22,45)}
}else if(cfg.type==="wand"){
for(let i=0;i<7;i++){const x=90+i*112;ctx.fillStyle="#26180f";ctx.fillRect(x,130,74,300);for(let j=0;j<7;j++){ctx.strokeStyle="#a87c49";ctx.lineWidth=2;ctx.strokeRect(x+8,142+j*39,58,28);ctx.fillStyle="#d6b47a";ctx.fillRect(x+16,155+j*39,42,2)}}ctx.fillStyle="#2b1b11";ctx.fillRect(360,430,240,28);
}else if(cfg.type==="robe"){
for(let i=0;i<5;i++){const x=170+i*150;ctx.strokeStyle="#c8ad82";ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(x,150);ctx.lineTo(x,385);ctx.stroke();ctx.fillStyle=["#7f2f28","#1a4738","#2b3a67","#b8912b","#6d536f"][i];ctx.beginPath();ctx.moveTo(x-35,200);ctx.lineTo(x+35,200);ctx.lineTo(x+50,370);ctx.lineTo(x-50,370);ctx.closePath();ctx.fill()}
}else if(cfg.type==="book"){
for(let i=0;i<6;i++){const x=90+i*132;ctx.fillStyle="#4a3021";ctx.fillRect(x,110,88,340);for(let j=0;j<8;j++){ctx.fillStyle=["#8d5434","#a37a48","#4d5d71","#6b754a"][(i+j)%4];ctx.fillRect(x+8,130+j*37,72,29)}}ctx.fillStyle="#5a3d28";ctx.fillRect(350,390,260,34);ctx.fillStyle="#d4b67c";ctx.fillRect(380,382,200,8);
}else if(cfg.type==="pet"){
for(let i=0;i<5;i++){const x=150+i*160;ctx.strokeStyle="#c6a66e";ctx.lineWidth=4;ctx.strokeRect(x-48,210,96,130);ctx.strokeRect(x-48,370,96,80);ctx.fillStyle="rgba(235,215,165,.10)";ctx.fillRect(x-43,215,86,120);ctx.fillStyle="#d6c29a";ctx.beginPath();ctx.arc(x,280+Math.sin(t+i)*2,18,0,Math.PI*2);ctx.fill()}
}else{
ctx.fillStyle="#2b1a11";ctx.fillRect(110,300,740,160);ctx.fillStyle="#6b4024";ctx.fillRect(130,315,700,130);ctx.fillStyle="#f5a64b";ctx.beginPath();ctx.ellipse(480,390,52,68,0,0,Math.PI*2);ctx.fill();ctx.fillStyle="#ffdc8a";ctx.beginPath();ctx.ellipse(480,390,28,46,0,0,Math.PI*2);ctx.fill();for(let i=0;i<5;i++){ctx.fillStyle="#3a271b";ctx.fillRect(170+i*145,260,90,40);ctx.fillRect(185+i*145,300,8,90);ctx.fillRect(235+i*145,300,8,90)}
}
ctx.fillStyle=cfg.gold;ctx.fillRect(0,92,960,3);ctx.fillRect(0,476,960,3);ctx.fillStyle="#f0dfb8";ctx.font="28px Georgia,serif";ctx.textAlign="center";ctx.fillText(cfg.name,480,70);ctx.fillStyle="rgba(240,223,184,.6)";ctx.font="13px Georgia,serif";ctx.fillText("✦ "+cfg.subtitle+" ✦",480,510);
if(typeof window.drawChar==="function")window.drawChar(480,335,cfg.gold,t,false,"店主",false,{hair:"#3a2a1c",hairStyle:"short"});
}
function shopAction(kind,action){
const cfg=shops[kind];if(!cfg)return;
if(action==="buy"){if(kind==="leaky"){window.showModal("破釜酒吧","<p class='lead'>老板娘端来一杯南瓜汁。你在炉火旁坐了一会儿，听着巫师们谈论伦敦的天气。</p><button class='choice' onclick='window.HWWorld.shopAction(\"leaky\",\"meal\")'>喝一杯南瓜汁（2加隆）</button>");return}if(typeof window.buyShop==="function")window.buyShop(cfg.shop);return}
if(action==="meal"){if(S.gold<2){window.showModal("破釜酒吧","<p class='lead'>你的加隆不够了。老板娘笑着指了指门口。</p>");return}S.gold-=2;S.stats.energy=Math.min(100,(S.stats.energy||0)+10);window.showModal("炉火旁的片刻","<p class='lead'>南瓜汁暖暖的，疲惫也消散了一些。</p>");window.saveGame();window.renderHUD();return}
const lore={
gringotts:"妖精用指尖敲了敲账册：「古灵阁的金库比你想象的更深。每一笔取存都有记录，钥匙比承诺可靠。」",
ollivanders:"奥利凡德先生轻轻抚过一排魔杖盒：「木材、杖芯、长度与弹性都很重要。但最重要的是，魔杖会选择巫师。」",
malkin:"摩金夫人展开一块深红色布料：「合身的长袍不该妨碍你施法。学院颜色等分院之后再缝上。」",
flourish:"店员指向高处的书架：「一年级的基础读物在前排。禁书区不对学生开放——至少不应该开放。」",
pet:"店员压低声音：「动物不是行李。选了伙伴，就要照顾它、理解它，也要给它足够的空间。」",
leaky:"酒吧老板擦着杯子：「伦敦有两种人会来这里：知道门在哪儿的人，以及正在寻找门的人。」"
};
if(action==="rumor"){
const rumors={gringotts:"「最近有几个金库的门锁自己响了起来。妖精们不喜欢谈这件事。」",ollivanders:"「有位客人说，某根旧魔杖在夜里发出过星光。也许只是月光。」",malkin:"「最近不少学生订做了旅行斗篷。听说学校周边的天气不太安稳。」",flourish:"「一本旧校史被人借走后再也没还。借阅记录上没有名字。」",pet:"「猫头鹰最近总绕着禁林飞，像是在躲避什么。」",leaky:"「有人在谈论一间会移动的房间，还有夜里从城堡地下传来的敲击声。」"};
window.showModal(cfg.name+" · 传闻","<p class='lead'>"+rumors[kind]+"</p><button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"talk\")'>回到柜台</button>");return;
}
window.showModal(cfg.name+" · 闲谈","<p class='lead'>"+lore[kind]+"</p><button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"buy\")'>继续办理 / 选购</button><button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"rumor\")'>打听最近的传闻</button>");
}
function enterShop(kind){const cfg=shops[kind];if(cfg&&window.changeScene)window.changeScene(cfg.scene)}
function addInterior(kind){
const cfg=shops[kind];if(!cfg||SCENES[cfg.scene])return;
SCENES[cfg.scene]={name:cfg.name,spawn:{x:480,y:455},hint:"靠近柜台与店主交谈，或从入口返回对角巷",text:cfg.subtitle,bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:480,y:270,r:260}],draw:(ctx,t)=>drawRoom(ctx,t,cfg),spots:[{x:480,y:340,r:44,label:"与店主交谈",icon:"✦",fn:()=>shopAction(kind,"talk")}],exits:[{x:406,y:514,w:148,h:26,label:"返回对角巷",to:"diagon"}]};
}
Object.keys(shops).forEach(addInterior);
if(SCENES.diagon&&Array.isArray(SCENES.diagon.spots)){
const keys=["gringotts","ollivanders","malkin","flourish","pet"];
const names={gringotts:"古灵阁",ollivanders:"奥利凡德",malkin:"摩金夫人",flourish:"丽痕书店",pet:"神奇动物"};
SCENES.diagon.spots.forEach(s=>{const k=keys.find(k=>s.label&&s.label.indexOf(names[k])>=0);if(k)s.fn=()=>enterShop(k)});
SCENES.diagon.spots.push({x:650,y:465,r:34,label:"破釜酒吧",icon:"☕",fn:()=>enterShop("leaky")});
}
function openWorldMap(){
const house=S&&S.house,houseAssets={gryffindor:"格兰芬多休息室入口.png",ravenclaw:"拉文克劳休息室入口.png",slytherin:"斯莱特林休息室入口.png",hufflepuff:"赫奇帕奇休息室入口.png"};
const houseImg=house&&houseAssets[house]?"<button class='choice' onclick='window.HWWorld.go(\"common\")'><img src='"+asset(houseAssets[house])+"' style='display:block;max-width:100%;height:auto;margin:auto'></button>":"";
const html="<p class='lead'>霍格沃茨与周边地区。地图先作为总览，之后会逐步开放可点击地点、楼层与隐藏通道。</p><img src='"+asset("大地图.jpg")+"' style='display:block;width:100%;height:auto;border:1px solid #b8892b;margin:10px 0'><div style='display:flex;gap:8px;flex-wrap:wrap'><button class='choice' style='flex:1' onclick='window.HWWorld.go(\"diagon\")'><img src='"+asset("点击进入对角巷.png")+"' style='max-width:100%;height:auto'>前往对角巷</button>"+houseImg+"</div>";
window.showModal("魔法世界地图",html);
}
function showMusicStatus(){
const rows=Object.entries(musicTracks).map(([id,t])=>"<div style='display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid rgba(100,70,35,.15)'><span>"+t.label+"</span><span style='color:#9b6940'>待上传</span></div>").join("");
window.showModal("音乐接入清单","<p class='lead'>目前仓库没有检测到音乐文件。下面这些地点已预留独立 BGM 入口，上传对应曲目后即可逐项接入。</p>"+rows+"<p class='small' style='margin-top:10px'>音乐目录：assets/audio/music/</p>");
}
function applyUiSkin(){
const style=document.createElement("style");style.id="hw-world-ui-skin";
style.textContent=[
"body{background-image:linear-gradient(rgba(7,10,20,.25),rgba(7,10,20,.25)),url('assets/ui/夜晚背景色.jpg')!important;background-size:auto,cover!important;background-attachment:fixed!important}",
".screen#s-game{background-image:url('assets/ui/背景色.jpg');background-size:cover;background-attachment:fixed}",
".btn{background-image:none!important;background-color:transparent;min-height:32px}",
".btn.ghost{background-image:none!important}",
".btn:hover{filter:brightness(1.12);transform:translateY(-1px)}",
".topbar .row1>div:last-child{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:7px}",
".topbar .row1>div:last-child .btn{background:linear-gradient(180deg,rgba(42,51,68,.96),rgba(18,25,39,.98))!important;border:1px solid rgba(201,162,39,.48)!important;border-radius:5px!important;color:#e8d7b1!important;text-shadow:0 1px 2px #080b12;box-shadow:inset 0 1px 0 rgba(255,235,190,.12),0 2px 5px rgba(0,0,0,.28);padding:7px 12px;letter-spacing:.5px}",
".topbar .row1>div:last-child .btn:hover{background:linear-gradient(180deg,#596078,#273247)!important;border-color:#e0bd68!important;box-shadow:0 0 12px rgba(201,162,39,.2)}",
".modal{background-image:linear-gradient(rgba(243,230,200,.94),rgba(234,217,180,.96)),url('assets/ui/日记.png');background-size:cover;background-position:center;border:12px solid transparent;border-image:url('assets/ui/bg_order_d7cb8d6.png') 18 round}",
".modal .speaker{text-align:center;padding:8px 20px;margin-bottom:12px;background:linear-gradient(90deg,transparent,rgba(184,137,43,.18),transparent);border-bottom:1px solid rgba(109,74,37,.3);color:#6d4a25;min-height:30px}",
".side-col{background-image:linear-gradient(rgba(25,20,30,.88),rgba(25,20,30,.88)),url('assets/ui/bg_footer_f7ec103.jpg');background-size:cover;background-position:center}",
".stage{box-shadow:0 0 0 2px rgba(201,162,39,.3),0 14px 36px rgba(0,0,0,.38)}",
".stage-hint{background:linear-gradient(90deg,rgba(8,13,24,.0),rgba(8,13,24,.82),rgba(8,13,24,.0));border-top:1px solid rgba(201,162,39,.18)}"
].join("\n");
document.head.appendChild(style);
const diary=document.querySelector('button[onclick="openDiary()"]');
if(diary&&!document.getElementById("worldMapNavButton")){const b=document.createElement("button");b.id="worldMapNavButton";b.className="btn ghost sm";b.textContent="地图";b.onclick=openWorldMap;diary.insertAdjacentElement("afterend",b)}
if(diary&&!document.getElementById("musicStatusButton")){const b=document.createElement("button");b.id="musicStatusButton";b.className="btn ghost sm";b.textContent="音乐：待素材";b.onclick=showMusicStatus;diary.insertAdjacentElement("afterend",b)}
}
function wrapSceneChange(){
if(typeof window.changeScene!=="function"||window.changeScene.__hwWrapped)return;
const old=window.changeScene;const wrapped=function(id,silent){const r=old.apply(this,arguments);window.HWMusic.playScene(id);return r};wrapped.__hwWrapped=true;window.changeScene=wrapped;
}
function init(){applyUiSkin();wrapSceneChange();if(S&&S.scene)window.HWMusic.playScene(S.scene)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();