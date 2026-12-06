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
staircase_upper:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡主楼.mp3",label:"城堡主楼 · 上层"},
hall:{file:"assets/audio/music/Yeah-Sir - 场景 - 开学礼堂.mp3",label:"开学礼堂"},
courtyard:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡上空(日).mp3",label:"城堡上空（日）"},
forest:{file:"assets/audio/music/Yeah-Sir - 场景 - 禁林.mp3",label:"禁林"},
library:{file:"assets/audio/music/Yeah-Sir - 场景 - 图书馆.mp3",label:"图书馆"},
greenhouse:{file:"assets/audio/music/Yeah-Sir - 场景 - 草药课教室.mp3",label:"草药课教室"},
quidditch:{file:"assets/audio/music/Yeah-Sir - 场景 - 魁地奇.mp3",label:"魁地奇"},
duelroom:{file:"assets/audio/music/Yeah-Sir - 场景 - 决斗派对.mp3",label:"决斗派对"},
flourish_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 图书馆.mp3",label:"丽痕书店"},
hogsmeade:{file:"assets/audio/music/Yeah-Sir - 场景 - 韦斯莱魔法把戏坊.mp3",label:"霍格莫德村"},
leaky_interior:{file:"assets/audio/music/Yeah-Sir - 场景 - 活动&海格小屋.mp3",label:"破釜酒吧"},
platform:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡上空(日).mp3",label:"九又四分之三站台"},
train:{file:"assets/audio/music/Yeah-Sir - 场景 - 对角巷外街.mp3",label:"霍格沃茨特快"},
classroom:{file:"assets/audio/music/Yeah-Sir - 场景 - 魔咒课教室.mp3",label:"教室"},
clocktower:{file:"assets/audio/music/Yeah-Sir - 场景 - 城堡上空(夜).mp3",label:"钟楼"},
portrait_studio:{file:"assets/audio/music/Yeah-Sir - 场景 - 无名之书.mp3",label:"东翼画室"}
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
{file:"Yeah-Sir - 场景 - 霍格沃兹厨房.mp3",label:"霍格沃茨厨房",kind:"scene"},
{file:"Yeah-Sir - 场景 - 霍格沃兹礼堂.mp3",label:"霍格沃茨礼堂",kind:"scene"},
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
/* 完整曲目注册表：仓库内 50 首 MP3 全部登记，逐首标注用途，确保「每一首都接上」。
   kind: scene(场景循环)/house(学院场景)/ui(界面)/event(剧情事件)/battle(战斗) */
const musicCatalog=[
["Yeah-Sir - 场景 - 游戏登陆界面.mp3","游戏登陆界面","scene","标题画面"],
["Yeah-Sir - 场景 - 对角巷外街.mp3","对角巷外街","scene","对角巷、列车"],
["Yeah-Sir - 场景 - 古灵阁.mp3","古灵阁","scene","古灵阁室内"],
["Yeah-Sir - 场景 - 奥利凡德魔杖店.mp3","奥利凡德魔杖店","scene","魔杖店室内"],
["Yeah-Sir - 场景 - 摩金夫人长袍专卖店.mp3","摩金夫人长袍专卖店","scene","长袍店室内"],
["Yeah-Sir - 场景 - 城堡主楼.mp3","城堡主楼","scene","门厅、画像走廊、主楼梯"],
["Yeah-Sir - 场景 - 开学礼堂.mp3","开学礼堂","scene","大礼堂"],
["Yeah-Sir - 场景 - 城堡上空(日).mp3","城堡上空（日）","scene","庭院、站台"],
["Yeah-Sir - 场景 - 城堡上空(夜).mp3","城堡上空（夜）","scene","钟楼夜景"],
["Yeah-Sir - 场景 - 禁林.mp3","禁林","scene","禁林边缘"],
["Yeah-Sir - 场景 - 图书馆.mp3","图书馆","scene","图书馆、丽痕书店"],
["Yeah-Sir - 场景 - 草药课教室.mp3","草药课教室","scene","温室"],
["Yeah-Sir - 场景 - 魁地奇.mp3","魁地奇","scene","魁地奇球场"],
["Yeah-Sir - 场景 - 决斗派对.mp3","决斗派对","scene","决斗俱乐部"],
["Yeah-Sir - 场景 - 韦斯莱魔法把戏坊.mp3","韦斯莱魔法把戏坊","scene","霍格莫德村"],
["Yeah-Sir - 场景 - 猫头鹰邮局.mp3","猫头鹰邮局","scene","神奇动物商店、信箱"],
["Yeah-Sir - 场景 - 活动&海格小屋.mp3","活动与海格小屋","scene","破釜酒吧、海格小屋"],
["Yeah-Sir - 场景 - 无名之书.mp3","无名之书","scene","东翼画室、主线调查"],
["Yeah-Sir - 场景 - 魔咒课教室.mp3","魔咒课教室","scene","教室"],
["Yeah-Sir - 场景 - 拉文克劳公共休息室.mp3","拉文克劳公共休息室","house","拉文克劳休息室"],
["Yeah-Sir - 场景 - 拉文克劳寝室.mp3","拉文克劳寝室","house","拉文克劳寝室"],
["Yeah-Sir - 场景 - 斯莱特林公共休息室.mp3","斯莱特林公共休息室","house","斯莱特林休息室"],
["Yeah-Sir - 场景 - 斯莱特林寝室.mp3","斯莱特林寝室","house","斯莱特林寝室"],
["Yeah-Sir - 场景 - 格兰芬多公共休息室.mp3","格兰芬多公共休息室","house","格兰芬多休息室"],
["Yeah-Sir - 场景 - 格兰芬多寝室.mp3","格兰芬多寝室","house","格兰芬多寝室"],
["Yeah-Sir - 场景 - 赫奇帕奇公共休息室.mp3","赫奇帕奇公共休息室","house","赫奇帕奇休息室"],
["Yeah-Sir - 场景 - 赫奇帕奇寝室.mp3","赫奇帕奇寝室","house","赫奇帕奇寝室"],
["Yeah-Sir - 场景 - 学年记录.mp3","学年记录","ui","学年结算弹窗"],
["Yeah-Sir - 场景 - 成就系统.mp3","成就系统","ui","学院杯、徽章、成就弹窗"],
["Yeah-Sir - 场景 - 挑战胜利.mp3","挑战胜利","event","课堂/事件挑战成功"],
["Yeah-Sir - 场景 - 收藏室.mp3","收藏室","ui","卡牌图鉴、收藏界面"],
["Yeah-Sir - 场景 - 校长室.mp3","校长室","scene","校长室事件"],
["Yeah-Sir - 场景 - 盥洗室.mp3","盥洗室","scene","盥洗室事件"],
["Yeah-Sir - 场景 - 礼堂晚宴.mp3","礼堂晚宴","event","万圣节、圣诞晚宴"],
["Yeah-Sir - 场景 - 禁林：异响之兆.mp3","禁林异响之兆","event","禁林异常遭遇"],
["Yeah-Sir - 场景 - 课堂准备.mp3","课堂准备","event","上课开始"],
["Yeah-Sir - 场景 - 课堂完成.mp3","课堂完成","event","课堂结算"],
["Yeah-Sir - 场景 - 霍格沃兹厨房.mp3","霍格沃茨厨房","scene","厨房探索"],
["Yeah-Sir - 场景 - 霍格沃兹礼堂.mp3","霍格沃茨礼堂","scene","学院宴会"],
["Yeah-Sir - 场景 - 魁地奇精品店.mp3","魁地奇精品店","scene","魁地奇装备店"],
["Yeah-Sir - 场景 - 魔法书界面.mp3","魔法书界面","ui","主线和调查手记"],
["Yeah-Sir - 场景 - 魔药界面.mp3","魔药界面","ui","魔药课小游戏"],
["Yeah-Sir - 场景 - 魔药课教室.mp3","魔药课教室","scene","魔药课堂"],
["Yeah-Sir - 场景 - 黑魔法防御课教室.mp3","黑魔法防御课教室","scene","防御课课堂"],
["Yeah-Sir - 场景 - 保护神奇生物课.mp3","保护神奇生物课","scene","神奇生物课"],
["Yeah-Sir - 场景 - 占卜课教室.mp3","占卜课教室","scene","占卜课"],
["Yeah-Sir - 场景 - 黑魔法防御课：康沃尔郡小精灵.mp3","康沃尔郡小精灵","battle","小精灵遭遇战"],
["Yeah-Sir - 战斗 - 保护神奇生物课：地精.mp3","地精战斗","battle","地精遭遇战"],
["Yeah-Sir - 战斗 - 失败.mp3","战斗失败","battle","决斗落败"],
["Yeah-Sir - 战斗 - 胜利.mp3","战斗胜利","battle","决斗胜利"]
];
/* 事件音轨触发键 → 曲库文件名；playCue 播放一次性音轨，结束后自动回到场景 BGM */
const cueTracks={
classPrepare:"Yeah-Sir - 场景 - 课堂准备.mp3",classDone:"Yeah-Sir - 场景 - 课堂完成.mp3",
challengeWin:"Yeah-Sir - 场景 - 挑战胜利.mp3",battleWin:"Yeah-Sir - 战斗 - 胜利.mp3",battleLose:"Yeah-Sir - 战斗 - 失败.mp3",
pixies:"Yeah-Sir - 场景 - 黑魔法防御课：康沃尔郡小精灵.mp3",goblin:"Yeah-Sir - 战斗 - 保护神奇生物课：地精.mp3",
feast:"Yeah-Sir - 场景 - 礼堂晚宴.mp3",forestRumble:"Yeah-Sir - 场景 - 禁林：异响之兆.mp3",
yearRecord:"Yeah-Sir - 场景 - 学年记录.mp3",achievement:"Yeah-Sir - 场景 - 成就系统.mp3",
collection:"Yeah-Sir - 场景 - 收藏室.mp3",spellbook:"Yeah-Sir - 场景 - 魔法书界面.mp3",
potion:"Yeah-Sir - 场景 - 魔药界面.mp3",namelessBook:"Yeah-Sir - 场景 - 无名之书.mp3",
owlPost:"Yeah-Sir - 场景 - 猫头鹰邮局.mp3"
};
let currentAudio=null,currentScene="",musicEnabled=true,cueTimer=null;
const audioCache=new Map();
/* 只登记 Audio 对象，不预下载：50 首曲子合计 113MB，旧版 preload="auto"+load()
   会在进游戏时把整座音乐库全拉下来，比所有地图像素加起来还重得多，是首屏卡顿主因。
   改成 none 后由 play() 流式加载，该播哪首才下哪首，切场景几乎无感。 */
function preloadAudio(file){if(!file)return null;let a=audioCache.get(file);if(a)return a;a=new Audio();a.preload="none";a.src=file;a.loop=true;a.volume=.32;audioCache.set(file,a);return a}
function preloadAllMusic(){const files=new Set(musicCatalog.map(t=>musicBase+t[0]));files.forEach(preloadAudio)}
function playCached(file,id,loop){const a=preloadAudio(file);if(!a)return null;if(currentAudio===a&&a.dataset.file===file){a.dataset.scene=id||a.dataset.scene||"";return a}if(currentAudio&&currentAudio!==a){currentAudio.pause();currentAudio.currentTime=0}currentAudio=a;a.dataset.file=file;a.dataset.scene=id||"";a.loop=loop!==false;a.volume=.32;if(musicEnabled)a.play().catch(()=>{});return a}
window.HWMusic={
tracks:musicTracks,
library:musicLibrary,
catalog:musicCatalog,
cues:cueTracks,
preload:preloadAllMusic,
getMissing(){return musicCatalog.filter(t=>!t[0]).map(t=>({id:t[1],label:t[1]}))},
getLibrary:()=>musicCatalog.map(t=>({label:t[1],file:musicBase+t[0],kind:t[2],use:t[3]})),
stop(){if(cueTimer){clearTimeout(cueTimer);cueTimer=null}if(currentAudio){currentAudio.pause();currentAudio=null}},
setEnabled(v){musicEnabled=!!v;if(!musicEnabled)this.stop();else if(currentScene)this.playScene(currentScene)},
playTrack(file,label,loop){if(!musicEnabled)return false;playCached(musicBase+file,"track:"+file,loop);return true;},
/* 播放一次性事件音，约 4.5 秒后恢复当前场景 BGM（场景未加载时静默停止） */
playCue(key){if(!musicEnabled)return false;const file=cueTracks[key];if(!file)return false;if(cueTimer){clearTimeout(cueTimer);cueTimer=null}playCached(musicBase+file,"cue:"+key,false);cueTimer=setTimeout(()=>{cueTimer=null;if(currentScene&&window.HWMusic.tracks[currentScene])window.HWMusic.playScene(currentScene)},4500);return true;},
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
/* 店主像素小人：与店主交谈的弹窗顶部显示对应店主，图与场景里站着的同一张。
   只做展示，不改变任何台词、购买、剧情分支。 */
const KEEPER_FILE={gringotts:"npc_keeper_gringotts_pixel.png",ollivanders:"npc_keeper_ollivanders_pixel.png",malkin:"npc_keeper_malkin_pixel.png",flourish:"npc_keeper_flourish_pixel.png"};
function keeperStrip(kind){
const file=KEEPER_FILE[kind];if(!file)return "";
const name=({gringotts:"古灵阁妖精",ollivanders:"奥利凡德先生",malkin:"摩金夫人",flourish:"丽痕书店店员"})[kind]||"店主";
return "<div class='hw-portrait-strip'><img class='hw-portrait-thumb px' src='assets/ui/"+file+"' alt='"+name+"' title='点击查看大图' onclick='window.open(this.src,\"_blank\")'><span class='hw-portrait-tag'>"+name+"</span></div>";
}
window.HWKeeperStrip=keeperStrip;
function shopAction(kind,action){
const cfg=shops[kind];if(!cfg)return;
if(action==="buy"){if(kind==="leaky"){window.showModal("破釜酒吧","<p class='lead'>老板娘端来一杯南瓜汁。你在炉火旁坐了一会儿，听着巫师们谈论伦敦的天气。</p><button class='choice' onclick='window.HWWorld.shopAction(\"leaky\",\"meal\")'>喝一杯南瓜汁（2加隆）</button>");return}if(typeof window.buyShop==="function")window.buyShop(cfg.shop);return}
if(action==="meal"){if(S.gold<2){window.showModal("破釜酒吧","<p class='lead'>你的加隆不够了。老板娘笑着指了指门口。</p>");return}S.gold-=2;S.stats.energy=Math.min(100,(S.stats.energy||0)+10);window.showModal("炉火旁的片刻","<p class='lead'>南瓜汁暖暖的，疲惫也消散了一些。</p>");window.saveGame();window.renderHUD();return}
const lore={
gringotts:"妖精用指尖敲了敲账册：「古灵阁的金库比你想象的更深。每一笔取存都有记录，钥匙比承诺可靠。」",
ollivanders:"奥利凡德：（眼睛亮起来，轻轻鼓了两下掌）妙极了，真是妙极了！我卖出的每一根魔杖我都记得清清楚楚——拿着它吧，你们俩往后一定能干出些了不起的大事。",
malkin:"摩金夫人替你别住肩膀布料后钻进里屋：“站脚凳上别动哦，亲爱的，我去拿新送来的暗扣。”",
flourish:"店员指向高处的书架：「一年级的基础读物在前排。禁书区不对学生开放——至少不应该开放。」",
pet:"店员压低声音：「动物不是行李。选了伙伴，就要照顾它、理解它，也要给它足够的空间。」",
leaky:"酒吧老板擦着杯子：「伦敦有两种人会来这里：知道门在哪儿的人，以及正在寻找门的人。」"
};
/* 摩金夫人长袍店：一年级初遇一进店就自动播卡（见 diagon-dialogue 的场景监听）；
   这里的「与店主交谈」只作漏看后的兜底，剧情没播过时仍先听她量尺寸再接卡。
   卡片结算完再由剧情结果弹窗开放选购，不能一进店直接买衣服。 */
if(action==="talk"&&kind==="malkin"&&window.HWDiagonDialogue&&typeof window.HWDiagonDialogue.playRobe==="function"){
let dbg=false;try{dbg=/debug=1/.test(location.search)}catch(_){}
if(!dbg&&S&&(Number(S.year)||1)===1&&(Number(S.chapter)||0)<=4&&!(S.flags&&S.flags.violet_diagon_met)){
window.showModal(cfg.name,keeperStrip(kind)+"<p class='lead'>"+lore.malkin+"</p>",function(){window.HWDiagonDialogue.playRobe()});return;
}}
/* 关键物品不在柜台用「加个选项」发放：与店主交谈本身就是剧情入口。
   古灵阁取钱、奥利凡德魔杖、摩金夫人长袍、丽痕书店课本都从对话走进原剧情/原购买叙事。 */
if(action==="talk"&&S){
if(kind==="gringotts"&&!S.flags.bank&&typeof window.buyShop==="function"){window.buyShop("gringotts");return}
if(kind==="ollivanders"&&!S.wand&&window.HWDiagonDialogue&&typeof window.HWDiagonDialogue.playWand==="function"){
window.HWDiagonDialogue.playWand();return;
}
if(kind==="malkin"&&!S.robe&&typeof window.buyShop==="function"&&S.flags.violet_diagon_met){window.buyShop("malkin");return}
if(kind==="flourish"&&!S.books&&typeof window.buyShop==="function"){window.buyShop("flourish");return}
}
if(action==="rumor"){
const rumors={gringotts:"「最近有几个金库的门锁自己响了起来。妖精们不喜欢谈这件事。」",ollivanders:"「有位客人说，某根旧魔杖在夜里发出过星光。也许只是月光。」",malkin:"「最近不少学生订做了旅行斗篷。听说学校周边的天气不太安稳。」",flourish:"「一本旧校史被人借走后再也没还。借阅记录上没有名字。」",pet:"「猫头鹰最近总绕着禁林飞，像是在躲避什么。」",leaky:"「有人在谈论一间会移动的房间，还有夜里从城堡地下传来的敲击声。」"};
window.showModal(cfg.name+" · 传闻","<p class='lead'>"+rumors[kind]+"</p><button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"talk\")'>回到柜台</button>");return;
}
const storyPlace=({gringotts:"bank",ollivanders:"wand",malkin:"robe",flourish:"book",pet:"pet",leaky:"pub"})[kind];
const noticeBtn=storyPlace&&window.HWStorylets?"<button class='choice' onclick='window.HWStorylets.open(\""+storyPlace+"\")'>留意店内的动静</button>":"";
/* 剧情道具已改为「交谈即剧情」：不再放“继续办理/选购”“请他讲讲木盒”这类
   让玩家自己挑功能的中转按钮；宠物店/酒吧没有剧情化入口，仍保留普通选购按钮。 */
const keepsBuy={gringotts:1,ollivanders:1,malkin:1,flourish:1};
const buyBtn=keepsBuy[kind]?"":"<button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"buy\")'>办理 / 选购</button>";
window.showModal(cfg.name+" · 闲谈",keeperStrip(kind)+"<p class='lead'>"+lore[kind]+"</p>"+buyBtn+"<button class='choice' onclick='window.HWWorld.shopAction(\""+kind+"\",\"rumor\")'>打听最近的传闻</button>"+noticeBtn);
}
let shopReturnPoint=null;
function enterShop(kind){const cfg=shops[kind];if(!cfg||!window.changeScene)return;if(S)shopReturnPoint={x:S.px,y:S.py};window.changeScene(cfg.scene)}
function leaveShop(){if(!window.changeScene)return;window.changeScene("diagon",true);if(S&&shopReturnPoint){S.px=shopReturnPoint.x;S.py=shopReturnPoint.y;shopReturnPoint=null;if(typeof window.saveGame==="function")window.saveGame()}}
function addInterior(kind){
const cfg=shops[kind];if(!cfg||SCENES[cfg.scene])return;
/* 有店主像素小人的店铺，交谈入口由店主本人提供，不再在柜台另放一个重复光点。 */
const keeperShops={gringotts:1,ollivanders:1,malkin:1,flourish:1};
const spots=keeperShops[kind]?[]:[{x:480,y:340,r:44,label:"与店主交谈",icon:"✦",fn:()=>shopAction(kind,"talk")}];
SCENES[cfg.scene]={name:cfg.name,spawn:{x:480,y:455},hint:"靠近柜台与店主交谈，或从入口返回对角巷",text:cfg.subtitle,bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:480,y:270,r:260}],draw:(ctx,t)=>drawRoom(ctx,t,cfg),spots:spots,exits:[{x:406,y:514,w:148,h:26,label:"返回对角巷",fn:leaveShop}]};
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
const kindName={scene:"场景",house:"学院",ui:"界面",event:"事件",battle:"战斗"};
const rows=musicCatalog.map(t=>"<div style='display:flex;justify-content:space-between;gap:12px;padding:4px 0;border-bottom:1px solid rgba(100,70,35,.10)'><span>"+t[1]+" <span class='small' style='color:#8a6b3d'>"+(kindName[t[2]]||t[2])+" · "+t[3]+"</span></span><span style='color:#39734a'>已接入</span></div>").join("");
window.showModal("音乐曲库","<p class='lead'>仓库内 <b>"+musicCatalog.length+" 首</b> MP3 已全部接入：场景音乐随地点循环切换，事件/界面/战斗曲目在对应时刻触发，结束后自动回到场景音乐。</p><h3>全部曲目（"+musicCatalog.length+"）</h3>"+rows+"<p class='small' style='margin-top:10px'>音乐目录：assets/audio/music/</p>");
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
if(!window.HWScene||typeof HWScene.on!=="function")return;
/* 只有真正进入场景才换 BGM；被门禁拦下的场景不会收到这个事件。 */
HWScene.on("entered",function(ctx){window.HWMusic.playScene(ctx.id)});
}
function wrapCues(){
  const wrapOnce=(name,fn)=>{
    if(typeof window[name]!=="function"||window[name].__hwCueWrapped)return;
    const old=window[name];const wrapped=function(){const r=old.apply(this,arguments);try{fn.apply(this,arguments)}catch(e){HWSoft.warn("world-and-music",e)}return r};
    HWHooks.chain(name,wrapped,"hwCueWrapped");
  };
  /* 战斗开始：按对手切换战斗曲 */
  wrapOnce("startBattle",function(kind){
    if(/pixies|ink|aberration/i.test(kind||""))window.HWMusic.playCue("pixies");
    else if(/goblin|creature/i.test(kind||""))window.HWMusic.playCue("goblin");
  });
  /* 战斗结束：battleFinish 会清空 battle，需在调用前读取胜负 */
  if(typeof window.battleFinish==="function"&&!window.battleFinish.__hwCueWrapped){
    const oldFinish=window.battleFinish;
    const finishWrap=function(){const won=typeof battle!=="undefined"&&battle&&!!battle.win;const r=oldFinish.apply(this,arguments);try{window.HWMusic.playCue(won?"battleWin":"battleLose")}catch(e){HWSoft.warn("world-and-music",e)}return r};
    HWHooks.chain("battleFinish",finishWrap,"hwCueWrapped");
  }
  /* 课堂开始/图鉴/手记/魔药等界面事件音 */
  wrapOnce("startSchoolGame",function(){window.HWMusic.playCue("classPrepare")});
  wrapOnce("startPotion",function(){window.HWMusic.playCue("potion")});
  wrapOnce("openStoryBook",function(){window.HWMusic.playCue("spellbook")});
  wrapOnce("openSpellbook",function(){window.HWMusic.playCue("collection")});
  wrapOnce("openDiary",function(){window.HWMusic.playCue("namelessBook")});
  wrapOnce("openMailbox",function(){window.HWMusic.playCue("owlPost")});
}
function init(){applyUiSkin();preloadAllMusic();wrapSceneChange();wrapCues();if(S&&S.scene)window.HWMusic.playScene(S.scene)}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();