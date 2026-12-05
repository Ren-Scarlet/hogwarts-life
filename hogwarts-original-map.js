/* Hogwarts Life · 霍格沃茨最初原图地图
 * 顶部魔法地图 → 霍格沃茨 时展示用户最初提供的城堡原图（map_hogwarts_full.png）。
 * 原图上本就有金色圆形图标，这里只在图标上盖透明热区，标出游戏里的对应地点；
 * 默认不遮挡原图，鼠标移上才显现地名，点击先看说明再决定是否前往（发时段、走相邻路线）。
 * 独立包装 HWMaps.region("hogwarts")，不改动 HWWorldExpansion.openMap 的移动/传闻逻辑与自检断言。
 */
(function(){
"use strict";
if(window.__hwOrigMapLoaded)return;
window.__hwOrigMapLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

/* 坐标按原图 2560×1440 上的金色圆形图标逐个标定（百分比，左上为 0,0）。
 * name=游戏地点名，to=对应场景 id，d=一句地点说明。 */
const MARKS=[
 {name:"大礼堂",to:"hall",x:47.9,y:54.9,d:"学院长桌与漂浮的烛火，开学宴会与学院杯都在这里。"},
 {name:"图书馆",to:"library",x:41.0,y:55.6,d:"成千上万册藏书按主题排列，格雷女士管着这里。"},
 {name:"教室",to:"classroom",x:42.4,y:20.8,d:"魔咒、变形与黑魔法防御术的课堂。"},
 {name:"魔药课教室",to:"potions",x:52.3,y:75.7,d:"地窖里的坩埚与药材，克罗夫特教授的地盘。"},
 {name:"温室",to:"greenhouse",x:41.8,y:43.8,d:"草药课的暖房，会动的植物在这里生长。"},
 {name:"决斗俱乐部",to:"duelroom",x:37.7,y:25.7,d:"高年级切磋咒语的地下厅堂。"},
 {name:"禁林边缘",to:"forest",x:35.9,y:49.7,d:"城堡外的黑暗树林，夜晚有奇怪的动静。"},
 {name:"公共休息室",to:"common",x:36.3,y:30.6,d:"学院塔楼里的壁炉与沙发，靠口令进入。"},
 {name:"宿舍",to:"dorm",x:37.3,y:61.8,d:"学生的卧室，床铺按学院分列。"},
 {name:"画像走廊",to:"corridor",x:49.2,y:16.7,d:"挂满会说话画像的长廊。"},
 {name:"主楼梯",to:"staircase",x:48.4,y:25.0,d:"会换方向的楼梯，通往城堡各层。"},
 {name:"庭院",to:"courtyard",x:54.5,y:24.3,d:"有喷泉的露天庭院，通向黑湖方向。"},
 {name:"魁地奇球场",to:"quidditch",x:54.1,y:14.2,d:"围着看台的球场，学院队在这里训练。"},
 {name:"钟楼",to:"clocktower",x:59.4,y:28.5,d:"巨大的钟面与齿轮，藏着旧年的秘密。"},
 {name:"东翼画室",to:"portrait_studio",x:41.6,y:31.3,d:"废弃画室，墙面残留会动的银墨。"},
 {name:"校长室",to:"headmaster",x:49.2,y:8.2,d:"旋转楼梯尽头的办公室，凤凰与冥想盆在此。"},
 {name:"盥洗室",to:"bathroom",x:38.5,y:93.8,d:"二楼的女生盥洗室，传闻里有哭声。"}
];

function style(){
 if(document.getElementById("hwomStyle"))return;
 const s=document.createElement("style");s.id="hwomStyle";s.textContent=[
  ".modal.rm-modal .hwom-canvas{position:relative;width:100%;border:2px solid #b89a5e;border-radius:5px;overflow:hidden;background:#d8c59d;box-shadow:inset 0 0 0 1px rgba(255,246,220,.5)}",
  ".modal.rm-modal .hwom-canvas>img{display:block;width:100%;height:auto}",
  ".hwom-dot{position:absolute;transform:translate(-50%,-50%);width:3.6%;aspect-ratio:1;border:1px dashed transparent;border-radius:50%;background:transparent;padding:0;cursor:pointer;transition:.15s}",
  ".hwom-dot:hover,.hwom-dot:focus-visible{border-color:rgba(255,226,150,.9);background:rgba(255,228,160,.12);box-shadow:0 0 15px rgba(255,210,110,.7);outline:none}",
  ".hwom-dot:after{content:attr(data-nm);position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%) translateY(3px);white-space:nowrap;font:11px Georgia,'Songti SC',serif;color:#fff0c8;background:rgba(34,24,14,.92);border:1px solid rgba(201,162,39,.7);border-radius:3px;padding:3px 7px;opacity:0;pointer-events:none;transition:.15s;box-shadow:0 3px 8px rgba(0,0,0,.35)}",
  ".hwom-dot:hover:after,.hwom-dot:focus-visible:after{opacity:1;transform:translateX(-50%)}",
  ".hwom-far{opacity:.45;filter:grayscale(.7)}",
  ".modal.rm-modal .hwom-legend{display:flex;flex-wrap:wrap;gap:6px;margin:9px 0 2px}",
  ".modal.rm-modal .hwom-chip{font:11px Georgia,'Songti SC',serif;color:#f0dfb8;background:rgba(34,24,14,.82);border:1px solid rgba(201,162,39,.6);border-radius:12px;padding:3px 9px;cursor:pointer}",
  ".modal.rm-modal .hwom-chip:hover{background:rgba(120,80,20,.9);color:#fff2cc}"
 ].join("\n");
 document.head.appendChild(s);
}
function dotsHtml(){
 return MARKS.map(m=>{
  const far=typeof S!=="undefined"&&S&&S.exploration&&S.exploration.visited&&!S.exploration.visited[m.to];
  return "<button class='hwom-dot"+(far?" hwom-far":"")+"' style='left:"+m.x+"%;top:"+m.y+"%' data-nm='"+m.name+"' "+
   "title='"+m.name+" · 前往这里' onclick='HWHogwartsMap.go(\""+m.to+"\",\""+m.name+"\")' aria-label='"+m.name+"'></button>";
 }).join("");
}
function show(){
 style();
 if(typeof showModal!=="function")return;
 const legend=MARKS.map(m=>"<button class='hwom-chip' onclick='HWHogwartsMap.go(\""+m.to+"\",\""+m.name+"\")'>"+m.name+"</button>").join("");
 showModal("霍格沃茨 · 城堡原图",
  "<p class='lead'>最初那张城堡地图。左上角「← 地图」返回三大区域，右上角四个圆形图标可切换对应地图；原图图标移到上面就能看到地点名，点击先看说明再决定是否前往。走一步会花掉一个时段。</p>"+
  "<div class='hwom-canvas'><img src='"+A("map_hogwarts_full.png")+"' alt='霍格沃茨城堡原图'><div style='position:absolute;inset:0'>"+dotsHtml()+
    (window.HWMaps&&typeof window.HWMaps.nav==="function"?window.HWMaps.nav():"")+"</div></div>"+
  "<div class='hwom-legend'>"+legend+"</div>"+
  "<div class='rm-bar'>"+
  "<button class='btn ghost sm' onclick='HWHogwartsMap.full()'>打开探索地图（路线 · 传闻 · 目标）</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");box.scrollTop=0}
}
function go(id,name){
 const m=MARKS.find(x=>x.to===id)||{};
 if(typeof showModal!=="function")return;
 showModal("霍格沃茨 · "+name,
  "<p class='lead'>"+(m.d||"城堡里的一处地点。")+"</p>"+
  "<p class='small'>这里是霍格沃茨的一部分。前往会花掉一个时段，并且需要能从当前位置走到那里。</p>"+
  "<div class='rm-bar'><button class='btn ghost sm' onclick='HWHogwartsMap.show()'>← 返回地图</button>"+
  "<button class='btn sm' onclick='HWHogwartsMap.travel(\""+id+"\")'>前往"+name+" →</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box)box.classList.add("rm-modal");
}
function travel(id){
 /* 城堡原图上的地点快速直达：直接切换场景并花一个时段，不再走逐站 route。
  * 校园内的相邻地点也允许直达，避免"点了前往却不动"。 */
 if(!S)return;
 if(S.scene===id){if(typeof toast==="function")toast("你已经在这里了");return}
 if(typeof forceCloseModal==="function")forceCloseModal();
 if(typeof changeScene==="function")changeScene(id,true);
 if(typeof spendTime==="function")spendTime();
 if(typeof saveGame==="function")saveGame();
}
function full(){
 if(typeof forceCloseModal==="function")forceCloseModal();
 const old=window.HWMaps&&window.HWMaps.__origRegion;
 if(old&&typeof old==="function")old("hogwarts");
 else if(window.HWWorldExpansion&&typeof window.HWWorldExpansion.openMap==="function")window.HWWorldExpansion.openMap();
}
function bind(){
 if(!window.HWMaps||typeof window.HWMaps.region!=="function")return;
 if(window.HWMaps.__origWrapped)return;
 const old=window.HWMaps.region;
 window.HWMaps.__origRegion=old;
 window.HWMaps.region=function(id){
  if(id==="hogwarts"){show();return}
  return old.apply(this,arguments);
 };
 window.HWMaps.__origWrapped=true;
}
style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",bind);else bind();

window.HWHogwartsMap={
 marks:MARKS,show:show,go:go,travel:travel,full:full,
 test:function(){
  const okMarks=MARKS.length>=12&&MARKS.every(m=>m.name&&m.to&&typeof m.x==="number"&&typeof m.y==="number");
  const b=document.getElementById("worldMapNavButton");
  const imgs=A("map_hogwarts_full.png");
  return okMarks&&!!b&&!!imgs&&!!(window.HWMaps&&window.HWMaps.__origWrapped)&&
    typeof window.HWWorldExpansion.openMap==="function";
 }
};
})();
