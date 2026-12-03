/* Hogwarts Life · 三大区域地图
 * 顶部「魔法地图」入口改为三层：区域选择 → 区域大地图 → 地点玩法。
 * 霍格沃茨沿用原 HWWorldExpansion.openMap()（保持移动/时段/传闻逻辑与自检）；
 * 对角巷、霍格莫德用新底图并叠加小地点标，点击直接进原作店铺街玩法。
 * 纯增量：只拦截顶部按钮 onclick，不改任何既有地图函数。
 */
(function(){
"use strict";
if(window.__hwRegionMapLoaded)return;
window.__hwRegionMapLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);

const REGIONS=[
 {id:"hogwarts",name:"霍格沃茨城堡",sub:"城堡 · 庭院 · 禁林",bg:A("map_hogwarts_bg.png"),full:A("map_hogwarts_full.png"),
  desc:"依山而建的城堡，八层塔楼、会移动的楼梯与地下密室。大礼堂、图书馆、温室与禁林都在这里。",mark:"♜"},
 {id:"diagon",name:"对角巷",sub:"伦敦 · 魔法街区",bg:A("map_diagon_bg.png"),full:A("map_diagon_full.png"),
  desc:"从破釜酒吧后院的砖墙进去，古灵阁、奥利凡德、韦斯莱把戏坊依次排开。入学采购就在这条街上完成。",mark:"✦"},
 {id:"hogsmeade",name:"霍格莫德村",sub:"山谷 · 巫师村庄",bg:A("map_hogsmeade_bg.png"),full:A("map_hogsmeade_full.png"),
  desc:"英国唯一全是巫师的村庄。蜂蜜公爵、三把扫帚、尖叫棚屋散落在雪泥覆盖的石板路两边。",mark:"❄"}
];

/* 对角巷 7 家店铺在底图上的坐标（960×540 底图，位置贴近原图圆形标记） */
const DIAGON_PINS=[
 {id:"ollivanders",name:"奥利凡德魔杖店",icon:"✧",x:49,y:16},
 {id:"gringotts",name:"古灵阁",icon:"▣",x:51,y:33},
 {id:"malkin",name:"摩金夫人长袍店",icon:"▤",x:44,y:41},
 {id:"eagle_owl",name:"咿啦猫头鹰商店",icon:"✉",x:58,y:42},
 {id:"fortune_wheel",name:"幸运轮盘",icon:"◉",x:46,y:57},
 {id:"weasley_jokes",name:"韦斯莱魔法把戏坊",icon:"✺",x:24,y:73},
 {id:"quidditch_gear",name:"魁地奇精品店",icon:"⚡",x:63,y:64}
];
/* 霍格莫德 13 处地点底图坐标 */
const HOGSMEADE_PINS=[
 {id:"honeyducks",name:"蜂蜜公爵",icon:"✦",x:49,y:29},
 {id:"owl_post",name:"猫头鹰邮局",icon:"✉",x:55,y:39},
 {id:"three_broomsticks",name:"三把扫帚",icon:"☕",x:39,y:33},
 {id:"gladrags",name:"风雅牌服装店",icon:"▤",x:43,y:35},
 {id:"doris",name:"安德烈美味工坊",icon:"❀",x:34,y:35},
 {id:"zokos",name:"佐科笑话商店",icon:"✺",x:27,y:61},
 {id:"scrivenshafts",name:"文人居羽毛笔店",icon:"✎",x:49,y:54},
 {id:"madam_puddifoot",name:"帕笛芙夫人茶馆",icon:"♡",x:51,y:37},
 {id:"hog_head",name:"猪头旅馆",icon:"☕",x:51,y:56},
 {id:"shrieking_shack",name:"尖叫棚屋",icon:"☾",x:65,y:35},
 {id:"gringotts_hogsmeade",name:"格尔丁宅",icon:"▣",x:61,y:41},
 {id:"paw_toys",name:"爪爪玩具店",icon:"✦",x:36,y:43},
 {id:"crazy_vines",name:"疯狂藤蔓",icon:"❀",x:54,y:69}
];

function RM_style(){
 if(document.getElementById("rmStyle"))return;
 const s=document.createElement("style");s.id="rmStyle";s.textContent=[
  ".rm-modal .modal{max-width:min(920px,94vw);max-height:92vh!important;background:linear-gradient(rgba(240,228,201,.98),rgba(230,214,180,.98))!important;color:#3b2b1d}",
  ".rm-modal .modal .lead{color:#4a2f16!important}",
  ".rm-regions{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:6px 0 10px}",
  ".rm-region{position:relative;display:block;padding:0;border:2px solid #b89a5e;border-radius:6px;overflow:hidden;cursor:pointer;background:#e9dcbd;box-shadow:0 4px 12px rgba(60,40,16,.28);transition:.18s}",
  ".rm-region:hover{transform:translateY(-3px);border-color:#8a5f22;box-shadow:0 8px 20px rgba(60,40,16,.34)}",
  ".rm-region img{display:block;width:100%;height:120px;object-fit:cover;filter:saturate(.85) sepia(.12)}",
  ".rm-region .rm-cap{display:block;padding:8px 10px 10px;text-align:left;color:#3b2b1d}",
  ".rm-region .rm-cap b{display:block;font-size:15px;color:#4a2f16;margin-bottom:2px}",
  ".rm-region .rm-cap small{display:block;font-size:11px;color:#7a6143}",
  ".rm-region .rm-mark{position:absolute;top:8px;left:9px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(59,43,29,.78);color:#f6e7c0;font-size:16px;box-shadow:0 2px 5px rgba(0,0,0,.3)}",
  ".rm-canvas{position:relative;width:100%;border:2px solid #b89a5e;border-radius:5px;overflow:hidden;background:#d8c59d}",
  ".rm-canvas>img{display:block;width:100%;height:auto}",
  ".rm-pin{position:absolute;transform:translate(-50%,-50%);display:flex;flex-direction:column;align-items:center;gap:1px;cursor:pointer;border:0;background:transparent;padding:0;color:#3b2b1d;font:11px Georgia,serif;text-shadow:0 1px 2px #f4e7c8,0 0 4px #f4e7c8;transition:.15s}",
  ".rm-pin:hover{transform:translate(-50%,-50%) scale(1.16);z-index:3}",
  ".rm-pin .rm-dot{width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:15px;color:#fff2d4;background:radial-gradient(circle at 35% 30%,#b8892c,#6b3f16);border:2px solid #f4e7c8;box-shadow:0 2px 6px rgba(0,0,0,.45)}",
  ".rm-pin .rm-nm{white-space:nowrap;background:rgba(244,231,200,.78);padding:0 4px;border-radius:6px;font-size:10.5px}",
  ".rm-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
  ".rm-bar .btn{font-size:12.5px}",
  "@media(max-width:620px){.rm-regions{grid-template-columns:1fr}.rm-region img{height:96px}}"
 ].join("\n");
 document.head.appendChild(s);
}

function RM_h(){
 return REGIONS.map(function(r){
  return "<button class='rm-region' onclick='HWMaps.region(\""+r.id+"\")'>"+
     "<img src='"+r.bg+"' alt='"+r.name+"'><span class='rm-mark'>"+r.mark+"</span>"+
     "<span class='rm-cap'><b>"+r.name+"</b><small>"+r.sub+"</small></span></button>";
 }).join("");
}
function RM_open(){
 RM_style();
 if(typeof showModal!=="function")return;
 showModal("魔法世界 · 地图","<p class='lead'>选择要探索的区域。每走一步都会花掉一个时段。</p><div class='rm-regions'>"+RM_h()+"</div>"+
  "<p class='small'>霍格沃茨的地点需要按相邻路线逐步前往；对角巷与霍格莫德的点位可直接进入对应店铺。</p>");
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");box.scrollTop=0}
}

function RM_pinsHtml(pins,key){
 return pins.map(p=>"<button class='rm-pin' style='left:"+p.x+"%;top:"+p.y+"%' title='"+p.name+"' onclick='HWMaps.shop(\""+key+"\",\""+p.id+"\")'>"+
   "<span class='rm-dot'>"+p.icon+"</span><span class='rm-nm'>"+p.name+"</span></button>").join("");
}
function RM_region(id){
 RM_style();
 if(id==="hogwarts"){
  if(typeof HWWorldExpansion!=="undefined"&&typeof HWWorldExpansion.openMap==="function"){
   HWWorldExpansion.openMap();
   const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");box.insertAdjacentHTML("afterbegin",
     "<div style='margin-bottom:8px'><button class='btn ghost sm' onclick='HWMaps.open()'>← 三大区域</button></div>")}
  }
  return;
 }
 const r=REGIONS.find(x=>x.id===id);if(!r)return;
 const pins=id==="diagon"?DIAGON_PINS:HOGSMEADE_PINS;
 const name=id==="diagon"?"对角巷":"霍格莫德村";
 const cnt=id==="diagon"?"7 家店铺":"13 处地点";
 if(typeof showModal!=="function")return;
 showModal(name+" · 大地图",
   "<p class='lead'>"+r.desc+"</p>"+
   "<div class='rm-canvas'><img src='"+r.bg+"' alt='"+name+"'>"+
   "<div style='position:absolute;inset:0'>"+RM_pinsHtml(pins,id)+"</div></div>"+
   "<div class='rm-bar'><button class='btn ghost sm' onclick='HWMaps.open()'>← 三大区域</button>"+
   "<button class='btn sm' onclick='HWMaps.street(\""+id+"\")'>查看全部 "+cnt+" →</button></div>");
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");box.scrollTop=0}
}
function RM_shop(key,sid){
 if(window.HWLore&&typeof window.HWLore.shop==="function"){
  window.HWLore.shop(key,sid);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");
   box.insertAdjacentHTML("afterbegin","<div style='margin-bottom:6px'><button class='btn ghost sm' onclick='HWMaps.region(\""+key+"\")'>← 回到"+key+"地图</button></div>")}
 }
}
function RM_street(key){
 if(window.HWLore&&typeof window.HWLore.street==="function"){
  window.HWLore.street(key);
  const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal")}
 }
}
function RM_bindNav(){
 const b=document.getElementById("worldMapNavButton");if(!b)return;
 b.textContent="魔法地图";b.title="霍格沃茨 · 对角巷 · 霍格莫德";
 b.onclick=RM_open;
}
RM_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",RM_bindNav);else RM_bindNav();

window.HWMaps={
 open:RM_open,region:RM_region,shop:RM_shop,street:RM_street,regions:REGIONS,
 pins:function(key){return key==="diagon"?DIAGON_PINS:(key==="hogsmeade"?HOGSMEADE_PINS:[])},
 test:function(){
  const pinsOk=DIAGON_PINS.length===7&&HOGSMEADE_PINS.length===13;
  const imgsOk=REGIONS.every(r=>!!r.bg&&!!r.full);
  const btn=document.getElementById("worldMapNavButton");
  return pinsOk&&imgsOk&&!!btn&&btn.textContent.indexOf("魔法地图")>=0&&
    typeof window.HWWorldExpansion.openMap==="function"&&!!(window.HWLore&&window.HWLore.street);
 }
};
})();
