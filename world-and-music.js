/* Hogwarts Life · 魔法世界沉浸层：店铺室内、对话入口、UI适配与场景BGM */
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
title:{file:"assets/audio/music/Yeah-Sir - 场景 - 游戏登陆界面.mp3",label:"游戏登陆界面"},
diagon:{file:"assets/audio/music/Yeah-Sir - 场景 - 对角巷外街.mp3",label:"对角巷外街"},
gringotts_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 古灵阁.mp3",label:"古灵阁"},
ollivanders_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 奥利凡德魔杖店.mp3",label:"奥利凡德魔杖店"},
petshop_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 猫头鹰邮局.mp3",label:"猫头鹰邮局"},
malkin_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 摩金夫人长袍专卖店.mp3",label:"摩金夫人长袍专卖店"},
entrance:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡主楼.mp3",label:"城堡主楼"},
corridor:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡主楼.mp3",label:"城堡主楼"},
staircase:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡主楼.mp3",label:"城堡主楼"},
hall:{file:"assets/audio/music/Yeah-Sir - 场景 - 开学礼堂.mp3",label:"开学礼堂"},
courtyard:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡上空(日).mp3",label:"城堡上空（日）"},
forest:{file:"assets/audio/music/Yeah-Sir - 场景 - 禁林.mp3",label:"禁林"},
library:{file:"assets/audio/music/Yeah-Sir - 场景 - 图书馆.mp3",label:"图书馆"},
greenhouse:{file:"assets/audio/music/Yeah-Sir - 场景 - 草药课教室.mp3",label:"草药课教室"},
quidditch:{file:"assets/audio/music/Yeah-Sir - 场景 - 魁地奇.mp3",label:"魁地奇"},
duelroom:{file:"assets/audio/music/Yeah-Sir - 场景 - 决斗派对.mp3",label:"决斗派对"},
flourish_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 图书馆.mp3",label:"丽痕书店"},
hogsmeade:{file:"assets/audio/music/Yeah-Sir - 场景 - 韦斯莱魔法把戏坊.mp3",label:"霍格莫德村"}
};
const musicLibrary = [
{file:"Yeah-Sir - 场景 - 保护神奇生物课.mp3",label:"保护神奇生物课",kind:"scene"},
{file:"Yeah-Sir - 场景 - 占卜课教室.mp3",label:"占卜课教室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 学年记录.mp3",label:"学年记录",kind:"ui"},
{file:"Yeah-Sir - 场景 - 成就系统.mp3",label:"成就系统",kind:"ui"},
{file:"Yeah-Sir - 场景 - 拉文克劳公共休息室.mp3",label:"拉文克劳公共休息室",kind:"house"},
{file:"Yeah-Sir - 场景 - 拉文克劳寝室.mp3",label:"拉文克劳寝室",kind:"house"},
{file:"Yeah-Sir - 场景 - 挑战胜利.mp3",label:"挑战胜利",kind:"event"},
{file:"Yeah-Sir - 场景 - 收藏室.mp3",label:"收藏室",kind:"ui"},
{file:"Yeah-Sir - 场景 - 斯莱特林公共休息室.mp3",label:"斯莱特林公共休息室",kind:"house"},
{file:"Yeah-Sir - 场景 - 斯莱特林寝室.mp3",label:"斯莱特林寝室",kind:"house"},
{file:"Yeah-Sir - 场景 - 无名之书.mp3",label:"无名之书",kind:"ui"},
{file:"Yeah-Sir - 场景 - 校长室.mp3",label:"校长室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 格兰芬多公共休息室.mp3",label:"格兰芬多公共休息室",kind:"house"},
{file:"Yeah-Sir - 场景 - 格兰芬多寝室.mp3",label:"格兰芬多寝室",kind:"house"},
{file:"Yeah-Sir - 场景 - 活动&海格小屋.mp3",label:"活动与海格小屋",kind:"scene"},
{file:"Yeah-Sir - 场景 - 猫头鹰邮局.mp3",label:"猫头鹰邮局",kind:"scene"},
{file:"Yeah-Sir - 场景 - 盥洗室.mp3",label:"盥洗室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 礼堂晚宴.mp3",label:"礼堂晚宴",kind:"scene"},
{file:"Yeah-Sir - 场景 - 禁林：异响之兆.mp3",label:"禁林：异响之兆",kind:"event"},
{file:"Yeah-Sir - 场景 - 课堂准备.mp3",label:"课堂准备",kind:"event"},
{file:"Yeah-Sir - 场景 - 课堂完成.mp3",label:"课堂完成",kind:"event"},
{file:"Yeah-Sir - 场景 - 赫奇帕奇公共休息室.mp3",label:"赫奇帕奇公共休息室",kind:"house"},
{file:"Yeah-Sir - 场景 - 赫奇帕奇寝室.mp3",label:"赫奇帕奇寝室",kind:"house"},
{file:"Yeah-Sir - 场景 - 霍格沃兹厨房.mp3",label:"霍格沃兹厨房",kind:"scene"},
{file:"Yeah-Sir - 场景 - 霍格沃兹礼堂.mp3",label:"霍格沃兹礼堂",kind:"scene"},
{file:"Yeah-Sir - 场景 - 韦斯莱魔法把戏坊.mp3",label:"韦斯莱魔法把戏坊",kind:"scene"},
{file:"Yeah-Sir - 场景 - 魁地奇精品店.mp3",label:"魁地奇精品店",kind:"scene"},
{file:"Yeah-Sir - 场景 - 魔咒课教室.mp3",label:"魔咒课教室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 魔法书界面.mp3",label:"魔法书界面",kind:"ui"},
{file:"Yeah-Sir - 场景 - 魔药界面.mp3",label:"魔药界面",kind:"ui"},
{file:"Yeah-Sir - 场景 - 魔药课教室.mp3",label:"魔药课教室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 黑魔法防御课教室.mp3",label:"黑魔法防御课教室",kind:"scene"},
{file:"Yeah-Sir - 场景 - 黑魔法防御课：康沃尔郡小精灵.mp3",label:"康沃尔郡小精灵事件",kind:"event"},
{file:"Yeah-Sir - 战斗 - 保护神奇生物课：地精.mp3",label:"地精战斗",kind:"battle"},
{file:"Yeah-Sir - 战斗 - 失败.mp3",label:"战斗失败",kind:"battle"},
{file:"Yeah-Sir - 战斗 - 胜利.mp3",label:"战斗胜利",kind:"battle"}
];
const musicBase="assets/audio/music/";
let currentAudio=null,currentScene="",musicEnabled=true;
const audioCache=new Map();
function preloadAudio(file){if(!file)return null;let a=audioCache.get(file);if(a)return a;a=new Audio();a.preload="auto";a.src=file;a.loop=true;a.volume=.32;a.load();audioCache.set(file,a);return a}
function preloadAllMusic(){const files=new Set(Object.values(musicTracks).map(t=>t.file));["格兰芬多","拉文克劳","斯莱特林","赫奇帕奇"].forEach(h=>{files.add(musicBase+"Yeah-Sir - 场景 - "+h+"公共休息室.mp3");files.add(musicBase+"Yeah-Sir - 场景 - "+h+"寝室.mp3")});files.forEach(preloadAudio)}
function playCached(file,id,loop){const a=preloadAudio(file);if(!a)return null;if(currentAudio===a&&a.dataset.file===file){a.dataset.scene=id||a.dataset.scene||"";return a}if(currentAudio&&currentAudio!==a){currentAudio.pause();currentAudio.currentTime=0}currentAudio=a;a.dataset.file=file;a.dataset.scene=id||"";a.loop=loop!==false;a.volume=.32;if(musicEnabled)a.play().catch(()=>{});return a}
window.HWMusic={
tracks:musicTracks,
library:musicLibrary,
preload:preloadAllMusic,
getMissing(){const fs=[];Object.keys(musicTracks).forEach(id=>{const t=musicTracks[id];if(!t||!t.file)fs.push({id,label:id})});return fs},
getLibrary:()=>musicLibrary.map(t=>({label:t.label,file:musicBase+t.file,kind:t.kind})),
stop(){if(currentAudio){currentAudio.pause();currentAudio=null}},
setEnabled(v){musicEnabled=!!v;if(!musicEnabled)this.stop();else if(currentScene)this.playScene(currentScene)},
playTrack(file,label,loop){if(!musicEnabled)return false;playCached(musicBase+file,"track:"+file,loop);return true;},
playScene(id){
currentScene=id;let track=musicTracks[id];
if(id==="common"||id==="dorm"){
const house={gryffindor:"格兰芬多",ravenclaw:"拉文克劳",slytherin:"斯莱特林",hufflepuff:"赫奇帕奇"}[S&&S.house];
if(house)track={file:musicBase+"Yeah-Sir - 场景 - "+house+(id==="common"?"公共休息室":"寝室")+".mp3",label:house+(id==="common"?"公共休息室":"寝室")};
}
if(!musicEnabled)return;
if(!track)return; // 没有专属曲目的场景沿用当前音乐，不打断、不静音
if(currentAudio&&currentAudio.dataset.file===track.file){currentAudio.dataset.scene=id;return} // 同一首曲目跨场景不重播
playCached(track.file,id,true);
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
let shopReturnPoint=null;
function enterShop(kind){const cfg=shops[kind];if(!cfg||!window.changeScene)return;if(S)shopReturnPoint={x:S.px,y:S.py};window.changeScene(cfg.scene)}
function leaveShop(){if(!window.changeScene)return;window.changeScene("diagon",true);if(S&&shopReturnPoint){S.px=shopReturnPoint.x;S.py=shopReturnPoint.y;shopReturnPoint=null;if(typeof window.saveGame==="function")window.saveGame()}}
function addInterior(kind){
const cfg=shops[kind];if(!cfg||SCENES[cfg.scene])return;
SCENES[cfg.scene]={name:cfg.name,spawn:{x:480,y:455},hint:"靠近柜台与店主交谈，或从入口返回对角巷",text:cfg.subtitle,bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:480,y:270,r:260}],draw:(ctx,t)=>drawRoom(ctx,t,cfg),spots:[{x:480,y:340,r:44,label:"与店主交谈",icon:"✦",fn:()=>shopAction(kind,"talk")}],exits:[{x:406,y:514,w:148,h:26,label:"返回对角巷",fn:leaveShop}]};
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
const rows=Object.entries(musicTracks).map(([id,t])=>"<div style='display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid rgba(100,70,35,.15)'><span>"+t.label+"</span><span style='color:#39734a'>已匹配</span></div>").join("");
const extras=musicLibrary.map(t=>"<div style='display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid rgba(100,70,35,.10)'><span>"+t.label+"</span><span style='color:#9b6940'>曲库待接入</span></div>").join("");
window.showModal("音乐曲库","<p class='lead'>已上传 50 首 MP3。已匹配地点会随场景切换音乐；其余曲目留给课程、剧情、界面和战斗事件使用。</p><h3>场景音乐</h3>"+rows+"<h3 style='margin-top:12px'>事件与界面曲目</h3>"+extras+"<p class='small' style='margin-top:10px'>音乐目录：assets/audio/music/</p>");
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
if(diary&&!document.getElementById("musicStatusButton")){const b=document.createElement("button");b.id="musicStatusButton";b.className="btn ghost sm";b.textContent="音乐曲库";b.onclick=showMusicStatus;diary.insertAdjacentElement("afterend",b)}
}
function wrapSceneChange(){
if(typeof window.changeScene!=="function"||window.changeScene.__hwWrapped)return;
const old=window.changeScene;const wrapped=function(id,silent){const r=old.apply(this,arguments);window.HWMusic.playScene(id);return r};wrapped.__hwWrapped=true;window.changeScene=wrapped;
}
function init(){applyUiSkin();preloadAllMusic();wrapSceneChange();if(S&&S.scene)window.HWMusic.playScene(S.scene)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();