/* Hogwarts Life · 三大区域地图
 * 顶部「魔法地图」入口改为三层：区域选择 → 区域大地图 → 真正前往。
 * 区域地图只展示原图，不再叠加自制标记；原图上的图标保持可见。
 * 地图本身不发任何奖励，逛店铺必须先真正走到对角巷 / 霍格莫德。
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

/* 原图图标的透明热区：位置按用户提供的地图与图标对照图逐个标定。
 * 只在原图标上放透明命中区；默认不可见，hover 才出现淡金描边和名称，不遮挡原图。
 * 点击只显示地点说明，不发属性；要进店必须真正前往当地。
 */
const DIAGON_MARKS=[
 {name:"古灵阁",id:"gringotts",x:48.8,y:28.5},
 {name:"韦斯莱魔法把戏坊",id:"weasley_jokes",x:44.1,y:40.3},
 {name:"咿啦猫头鹰商店",id:"eagle_owl",x:53.5,y:41.3},
 {name:"幸运轮盘",id:"fortune_wheel",x:44.7,y:52.1},
 {name:"奥利凡德魔杖店",id:"ollivanders",x:53.7,y:52.8},
 {name:"摩金夫人长袍专卖店",id:"malkin",x:41.0,y:61.8},
 {name:"魁地奇精品店",id:"quidditch_gear",x:57.8,y:66.0},
 {name:"对角巷",id:"diagon_gate",x:49.0,y:74.3}
];
const HOGSMEADE_MARKS=[
 {name:"帕笛芙夫人茶馆",id:"madam_puddifoot",x:51.6,y:24.0},
 {name:"猪头旅馆",id:"hog_head",x:60.9,y:25.7},
 {name:"尖叫棚屋",id:"shrieking_shack",x:36.7,y:35.4},
 {name:"风雅牌巫师服装店",id:"gladrags",x:46.9,y:34.7},
 {name:"格尔丁宅",id:"gringotts_hogsmeade",x:42.2,y:39.2},
 {name:"安德烈美味工坊",id:"doris",x:53.5,y:35.8},
 {name:"爪爪玩具店",id:"paw_toys",x:50.8,y:41.0},
 {name:"佐科笑话商店",id:"zokos",x:39.5,y:68.1},
 {name:"猫头鹰邮局",id:"owl_post",x:53.1,y:65.3},
 {name:"文人居羽毛笔店",id:"scrivenshafts",x:52.0,y:51.4},
 {name:"三把扫帚",id:"three_broomsticks",x:44.1,y:47.2},
 {name:"蜂蜜公爵糖果店",id:"honeyducks",x:43.0,y:59.0},
 {name:"疯狂藤蔓",id:"crazy_vines",x:57.4,y:72.9},
 {name:"霍格莫德村",id:"hogsmeade_gate",x:48.6,y:81.3}
];

function RM_style(){
 if(document.getElementById("rmStyle"))return;
 const s=document.createElement("style");s.id="rmStyle";s.textContent=[
  ".modal.rm-modal{max-width:min(920px,94vw);width:100%;max-height:92vh!important;background:linear-gradient(rgba(240,228,201,.98),rgba(230,214,180,.98))!important;color:#3b2b1d}",
  ".modal.rm-modal .lead{color:#4a2f16!important}",
  ".rm-regions{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:6px 0 10px}",
  ".rm-region{position:relative;display:block;padding:0;border:2px solid #b89a5e;border-radius:6px;overflow:hidden;cursor:pointer;background:#e9dcbd;box-shadow:0 4px 12px rgba(60,40,16,.28);transition:.18s}",
  ".rm-region:hover{transform:translateY(-3px);border-color:#8a5f22;box-shadow:0 8px 20px rgba(60,40,16,.34)}",
  ".rm-region img{display:block;width:100%;height:120px;object-fit:cover;filter:saturate(.85) sepia(.12)}",
  ".rm-region .rm-cap{display:block;padding:8px 10px 10px;text-align:left;color:#3b2b1d}",
  ".rm-region .rm-cap b{display:block;font-size:15px;color:#4a2f16;margin-bottom:2px}",
  ".rm-region .rm-cap small{display:block;font-size:11px;color:#7a6143}",
  ".rm-region .rm-mark{position:absolute;top:8px;left:9px;width:30px;height:30px;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(59,43,29,.78);color:#f6e7c0;font-size:16px;box-shadow:0 2px 5px rgba(0,0,0,.3)}",
  ".rm-canvas{position:relative;width:100%;border:2px solid #b89a5e;border-radius:5px;overflow:hidden;background:#d8c59d;box-shadow:inset 0 0 0 1px rgba(255,246,220,.5)}",
  ".rm-canvas>img{display:block;width:100%;height:auto}",
  ".rm-note{margin:8px 0 2px;font-size:12px;line-height:1.7;color:#6b5334;background:rgba(184,137,43,.10);border-left:3px solid var(--gold);padding:7px 11px}",
  ".rm-hot{position:absolute;transform:translate(-50%,-50%);width:4.6%;aspect-ratio:1;border:1px dashed transparent;border-radius:50%;background:transparent;padding:0;cursor:pointer;transition:.15s}",
  ".rm-hot:hover,.rm-hot:focus-visible{border-color:rgba(255,226,150,.85);background:rgba(255,228,160,.10);box-shadow:0 0 14px rgba(255,210,110,.65);outline:none}",
  ".rm-hot:after{content:attr(data-nm);position:absolute;left:50%;bottom:calc(100% + 5px);transform:translateX(-50%) translateY(3px);",
  "  white-space:nowrap;font:11px Georgia,'Songti SC',serif;color:#fff0c8;background:rgba(34,24,14,.92);border:1px solid rgba(201,162,39,.7);",
  "  border-radius:3px;padding:3px 7px;opacity:0;pointer-events:none;transition:.15s;box-shadow:0 3px 8px rgba(0,0,0,.35)}",
  ".rm-hot:hover:after,.rm-hot:focus-visible:after{opacity:1;transform:translateX(-50%)}",
  ".rm-bar{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}",
  ".rm-bar .btn{font-size:12.5px}",
  /* 地图导航：直接盖在原图自带的「← 地图」和右上圆形区域图标上，不改动原图 */
  ".mn-back{position:absolute;left:.5%;top:.6%;width:9%;height:5%;border:0;border-radius:6px;background:transparent;padding:0;cursor:pointer;transition:.15s}",
  ".mn-back:hover,.mn-back:focus-visible{background:rgba(255,232,170,.20);box-shadow:inset 0 0 0 1px rgba(201,162,39,.55);outline:none}",
  ".mn-circle{position:absolute;transform:translate(-50%,-50%);width:3.4%;aspect-ratio:1;border:1px dashed transparent;border-radius:50%;background:transparent;padding:0;cursor:pointer;transition:.15s}",
  ".mn-circle:hover,.mn-circle:focus-visible{border-color:rgba(255,226,150,.95);background:rgba(255,228,160,.18);box-shadow:0 0 16px rgba(255,210,110,.8);outline:none}",
  ".mn-circle:after{content:attr(data-nm);position:absolute;left:50%;top:calc(100% + 5px);transform:translateX(-50%) translateY(3px);white-space:nowrap;font:11px Georgia,'Songti SC',serif;color:#fff0c8;background:rgba(34,24,14,.92);border:1px solid rgba(201,162,39,.7);border-radius:3px;padding:3px 7px;opacity:0;pointer-events:none;transition:.15s;box-shadow:0 3px 8px rgba(0,0,0,.35)}",
  ".mn-circle:hover:after,.mn-circle:focus-visible:after{opacity:1;transform:translateX(-50%)}",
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
  "<p class='small'>地图上的图标只是地标，点开只能看名称与说明，不会直接发任何收获；霍格沃茨需按相邻路线逐步前往，对角巷与霍格莫德要真正走到当地才能进店。</p>");
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal");box.scrollTop=0}
}

function RM_marksHtml(key){
 const marks=key==="diagon"?DIAGON_MARKS:HOGSMEADE_MARKS;
 return marks.map(m=>"<button class='rm-hot' style='left:"+m.x+"%;top:"+m.y+"%' data-nm='"+m.name+"' "+
  "title='"+m.name+" · 仅查看，不获得奖励' onclick='HWMaps.info(\""+key+"\",\""+m.id+"\",\""+m.name+"\")' aria-label='"+m.name+"'></button>").join("");
}
/* 原图左上角「← 地图」与右上角四个圆形区域图标的透明热区。
 * 位置按 2560×1440 原图逐个标定：霍格莫德村 / 霍格沃茨 / 对角巷 / 黑湖。
 * 只切换地图视图，不发任何属性、加隆或宝石，也不改变玩家所在场景。 */
const RM_NAV_CIRCLES=[
 {id:"hogsmeade",name:"霍格莫德村",x:88.1,y:7.6},
 {id:"hogwarts",name:"霍格沃茨",x:88.7,y:15.0},
 {id:"diagon",name:"对角巷",x:91.8,y:20.3},
 {id:"blacklake",name:"黑湖",x:96.3,y:23.0}
];
function RM_navHtml(){
 return "<button class='mn-back' title='返回魔法地图主界面（三大区域）' aria-label='返回三大区域' onclick='HWMaps.open()'></button>"+
   RM_NAV_CIRCLES.map(c=>"<button class='mn-circle' style='left:"+c.x+"%;top:"+c.y+"%' data-nm='"+c.name+"' "+
     "title='切换到"+c.name+"地图' aria-label='切换到"+c.name+"地图' onclick='HWMaps.switchRegion(\""+c.id+"\")'></button>").join("");
}
function RM_switchRegion(id){
 if(id==="blacklake"){
  if(typeof toast==="function")toast("黑湖在城堡庭院外 · 已切到霍格沃茨地图");
  id="hogwarts";
 }
 if(window.HWMaps&&typeof window.HWMaps.region==="function")window.HWMaps.region(id);
}
function RM_info(key,sid,name){
 const d=window.HWLore&&window.HWLore.streets?window.HWLore.streets[key]:null;
 const s=d&&d.shops?d.shops.find(function(x){return x.id===sid}):null;
 const desc=s?s.desc:(key==="diagon"?"破釜酒吧后院砖墙里的魔法街，是入学采购的第一站。":"雪中的巫师村庄，石板路两边是糖果店、茶馆和笑话店。");
 const region=d?d.name:(key==="diagon"?"对角巷":"霍格莫德村");
 if(typeof showModal!=="function")return;
 showModal(region+" · "+name,
   "<p class='lead'>"+desc+"</p>"+
   "<p class='small'>这是地图原图上的地标。看地图不会得到任何属性、加隆或宝石；只有亲自走到"+region+"，才能和这里的店铺互动。</p>"+
   "<button class='btn sm' onclick='HWMaps.go(\""+key+"\")'>前往"+region+" →</button>");
 const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("rm-modal")}
}
/* 地图上的「前往XX」是快速直达：直接把玩家送到当地并花掉一个时段。
 * 不再走 HWWorldExpansion.travel 的逐站 route（对角巷不在校园路线里会弹"走不过去"，
 * 霍格莫德要 4 站只会弹说明），那样点按钮看起来像没反应。
 * 直达会真正设置 S.scene，因此店铺的"必须亲自到场"门禁依旧成立。 */
function RM_goRegion(id){
 const name=id==="diagon"?"对角巷":(id==="hogsmeade"?"霍格莫德村":"这里");
 if(!S){if(typeof showModal==="function")showModal(name,"先开始学年，才能前往那里。");return}
 if(S.scene===id){if(typeof toast==="function")toast("你已经在"+name+"了");return}
 if(typeof forceCloseModal==="function")forceCloseModal();
 else if(typeof closeModal==="function")closeModal();
 if(typeof changeScene==="function")changeScene(id,true);
 if(typeof spendTime==="function")spendTime();
 if(window.HWWorldExpansion&&typeof HWWorldExpansion.markVisited==="function"){
   try{HWWorldExpansion.markVisited(id)}catch(e){HWSoft.warn("region-map",e)}
 }
 if(typeof toast==="function")toast("到达 · "+name);
 if(typeof saveGame==="function")saveGame();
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
 const name=id==="diagon"?"对角巷":"霍格莫德村";
 const cnt=id==="diagon"?"7 家店铺":"13 处地点";
 if(typeof showModal!=="function")return;
  showModal(name+" · 大地图",
    "<p class='lead'>"+r.desc+"</p>"+
    "<div class='rm-canvas'><img src='"+r.bg+"' alt='"+name+"'><div style='position:absolute;inset:0'>"+RM_marksHtml(id)+RM_navHtml()+"</div></div>"+
    "<p class='rm-note'>左上角「← 地图」返回三大区域，右上角四个圆形图标可切换对应地图。圆形图标与名称均按你提供的原图对照标定；鼠标移到图标上只会显示名称。地图不会直接给任何收获；只有真正走到"+name+"，才能进店或触发事件。</p>"+
    "<div class='rm-bar'>"+
    "<button class='btn sm' onclick='HWMaps.go(\""+id+"\")'>前往"+name+" →</button>"+
    "<button class='btn ghost sm' onclick='HWMaps.street(\""+id+"\")'>查看全部 "+cnt+"（只浏览）</button></div>");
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
 open:RM_open,region:RM_region,go:RM_goRegion,info:RM_info,shop:RM_shop,street:RM_street,regions:REGIONS,
 nav:RM_navHtml,switchRegion:RM_switchRegion,navCircles:RM_NAV_CIRCLES,
 marks:function(key){return key==="diagon"?DIAGON_MARKS:(key==="hogsmeade"?HOGSMEADE_MARKS:[])},
 pins:function(){return []},
 test:function(){
  const imgsOk=REGIONS.every(r=>!!r.bg&&!!r.full);
  const marksOk=DIAGON_MARKS.length===8&&HOGSMEADE_MARKS.length===14;
  const btn=document.getElementById("worldMapNavButton");
  const navOk=RM_NAV_CIRCLES.length===4&&RM_NAV_CIRCLES.map(c=>c.id).join(",")==="hogsmeade,hogwarts,diagon,blacklake"&&
    typeof RM_navHtml==="function"&&RM_navHtml().indexOf("mn-back")>=0&&
    (RM_navHtml().match(/mn-circle/g)||[]).length===4;
  return imgsOk&&marksOk&&navOk&&!!btn&&btn.textContent.indexOf("魔法地图")>=0&&
    typeof RM_goRegion==="function"&&typeof RM_info==="function"&&typeof RM_switchRegion==="function"&&
    typeof window.HWWorldExpansion.openMap==="function"&&!!(window.HWLore&&window.HWLore.street);
 }
};
})();
