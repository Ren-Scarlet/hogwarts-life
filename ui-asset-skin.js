/* Hogwarts Life · UI 素材适配层
 * 把 assets/ui 中闲置的按钮 / 关闭 / 返回 / 地点入口素材真正接进界面。
 * 纯增量：只加样式、补场景、包装 showModal，不改变既有玩法判定。
 */
(function(){
"use strict";
if(window.__hwUiAssetSkinLoaded)return;
window.__hwUiAssetSkinLoaded=true;

function A(name){return "assets/ui/"+encodeURIComponent(name)}

/* ================= 样式 ================= */
function skinStyle(){
  if(document.getElementById("hwUiAssetSkin"))return;
  const s=document.createElement("style");s.id="hwUiAssetSkin";
  s.textContent=[
    /* 主按钮 / 次按钮：使用仓库自带的长条按钮素材 */
    /* 长条按钮素材左右两端有雕花，不能整张拉伸；用 border-image 固定端帽、只拉伸中间 */
    ".btn,.topbar .row1>div:last-child .btn{",
    "  background-image:none!important;background-color:transparent!important;",
    "  border:0 solid transparent!important;border-width:0 26px!important;border-radius:0!important;",
    "  border-image-source:url('"+A("按钮ui2.png")+"')!important;",
    "  border-image-slice:0 26 fill!important;border-image-width:0 26px!important;border-image-repeat:stretch!important;",
    "  min-height:30px;padding:6px 7px!important;",
    "  color:#fff2d4!important;text-shadow:0 1px 2px rgba(0,0,0,.55)!important;",
    "  box-shadow:0 3px 10px rgba(0,0,0,.28)!important;letter-spacing:.5px}",
    ".btn.ghost,.topbar .row1>div:last-child .btn.ghost{",
    "  border-image-source:url('"+A("按钮ui.png")+"')!important;",
    "  color:#4b3520!important;text-shadow:none!important;box-shadow:0 2px 6px rgba(0,0,0,.16)!important}",
    /* index.html 的旧对比度补丁对 .parchment .btn.ghost 用了更高优先级，这里同优先级后覆盖 */
    ".parchment .btn,.modal .btn{background-image:none!important;background-color:transparent!important;",
    "  color:#fff2d4!important;text-shadow:0 1px 2px rgba(0,0,0,.55)!important}",
    ".parchment .btn.ghost,.modal .btn.ghost{background-image:none!important;background-color:transparent!important;",
    "  border-image-source:url('"+A("按钮ui.png")+"')!important;border-image-slice:0 26 fill!important;",
    "  border-image-width:0 26px!important;color:#3b2b1d!important;text-shadow:none!important}",
    ".btn.sm,.topbar .row1>div:last-child .btn.sm{padding:4px 5px!important;font-size:12px!important;min-height:26px}",
    ".btn:hover,.btn.ghost:hover{filter:brightness(1.08);transform:translateY(-1px)}",
    /* 选项按钮：浅色羊皮纸长条 */
    ".choice{background-image:none!important;background-color:transparent!important;",
    "  border:0 solid transparent!important;border-width:0 26px!important;border-radius:0!important;",
    "  border-image-source:url('"+A("按钮ui.png")+"')!important;border-image-slice:0 26 fill!important;",
    "  border-image-width:0 26px!important;border-image-repeat:stretch!important;",
    "  color:#3b2b1d!important;padding:8px 7px!important}",
    ".choice:hover{filter:brightness(1.04);border:0!important}",
    /* 顶部探索状态条的 chips / 目标按钮 */
    ".exp-chip,.exp-goals button{background-image:url('"+A("按钮ui3.png")+"')!important;",
    "  background-color:transparent!important;background-repeat:no-repeat!important;background-size:100% 100%!important;",
    "  border:0!important;border-radius:0!important;color:#f5e7c8!important;padding:5px 13px!important;font-size:11px}",
    ".exp-goals button{cursor:pointer;margin:0 3px 3px 0;padding:5px 11px!important}",
    ".exp-goals button:hover{filter:brightness(1.15)}",
    /* 弹窗上的关闭 X */
    ".modal{position:relative}",
    ".ui-close{position:absolute;top:14px;right:14px;width:30px;height:42px;padding:0;border:0;cursor:pointer;z-index:4;",
    "  background:url('"+A("btn_close_b0e9f18.png")+"') center/contain no-repeat;filter:drop-shadow(0 2px 3px rgba(0,0,0,.4))}",
    ".ui-close:hover{transform:scale(1.1);background-image:url('"+A("btn_close_3d85514.png")+"')}",
    /* 返回 / 继续 / 关闭：用 UI 素材里的箭头与 X 做前缀图标 */
    ".ui-back::before{content:'';display:inline-block;width:15px;height:15px;margin-right:7px;vertical-align:-3px;",
    "  background:url('"+A("btn_prev2_6aabb56.png")+"') center/contain no-repeat;transition:.15s}",
    ".ui-back:hover::before{background-image:url('"+A("btn_prev_8c97378.png")+"');transform:scale(1.18)}",
    ".ui-next::after{content:'';display:inline-block;width:15px;height:15px;margin-left:7px;vertical-align:-3px;",
    "  background:url('"+A("btn_next2_8f6409e.png")+"') center/contain no-repeat;transition:.15s}",
    ".ui-next:hover::after{background-image:url('"+A("btn_next_f0d085e.png")+"');transform:scale(1.18)}",
    ".ui-closebtn::before{content:'';display:inline-block;width:13px;height:18px;margin-right:6px;vertical-align:-4px;",
    "  background:url('"+A("btn_close_b0e9f18.png")+"') center/contain no-repeat}",
    /* 地图：标题飘带 + 地点入口按钮 */
    ".map-banner{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;margin:2px 0 8px}",
    ".map-banner img{height:42px;max-width:46%;object-fit:contain}",
    /* 地图入口：按区域分组的紧凑图标胶囊，去过的显示图标+短名，未探索默认折叠 */
    ".map-legend{display:grid;gap:7px;margin-top:10px}",
    ".map-legend-group{display:flex;align-items:flex-start;gap:8px;padding:5px 8px;border:1px solid rgba(109,74,37,.22);border-radius:5px;background:rgba(255,255,255,.2)}",
    ".map-legend-title{flex:0 0 68px;font-size:11px;font-weight:bold;color:#6b3f16;line-height:26px;white-space:nowrap}",
    ".map-legend-row{display:flex;flex-wrap:wrap;gap:6px;flex:1}",
    ".map-entry.mini,.map-unknown .map-entry{display:inline-flex;align-items:center;gap:5px;min-height:0;padding:4px 9px;",
    "  border:1px solid rgba(109,74,37,.3);border-radius:16px;cursor:pointer;background:rgba(255,255,255,.5);",
    "  color:#3b2b1d;font:12px Georgia,serif;transition:.15s}",
    ".map-entry.mini .mi,.map-unknown .map-entry .mi{font-size:14px;line-height:1;color:#7a4a12}",
    ".map-entry.mini .mi-art,.map-unknown .map-entry .mi-art{width:34px;height:24px;object-fit:contain}",
    ".map-entry.mini .mn,.map-unknown .map-entry .mn{white-space:nowrap}",
    ".map-entry:hover{filter:brightness(1.06);transform:translateY(-1px);border-color:#b8892b}",
    ".map-entry.unknown{opacity:.6;background:rgba(120,110,95,.18);color:#6b6051}",
    ".map-unknown{margin-top:8px;border-top:1px dashed rgba(109,74,37,.25);padding-top:7px}",
    ".map-unknown summary{cursor:pointer;font-size:11.5px;color:#6b3f16;user-select:none;padding:2px 0}",
    ".map-unknown .map-legend-row{margin-top:7px}",
    ".common-rooms{margin-top:12px;border-top:1px dashed rgba(109,74,37,.3);padding-top:8px}",
    ".common-title{font-size:11px;color:#6b5740;margin-bottom:6px}",
    ".common-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}",
    ".common-grid button{padding:0;border:0;background:transparent;cursor:pointer}",
    ".common-grid img{width:100%;height:auto;display:block;filter:drop-shadow(0 2px 3px rgba(0,0,0,.25))}",
    ".common-grid button:hover img{transform:translateY(-2px)}",
    /* 羊皮纸面板上的属性字色，避免浅字配浅底 */
    ".parchment .mag-stat .lbl,.panel .mag-stat .lbl{color:#6b5740!important}",
    ".parchment .mag-bar,.panel .mag-bar{background:rgba(59,43,29,.18)!important}",
    ".parchment .mag-stat .lbl span:last-child,.panel .mag-stat .lbl span:last-child{color:#5a3a12!important}"
  ].join("\n");
  document.head.appendChild(s);
}

/* ================= 由地图入口进入的地点 ================= */
function makeScene(id,name,desc,accent,icon,exitTo){
  if(typeof SCENES==="undefined"||SCENES[id])return;
  const back=SCENES[exitTo]?SCENES[exitTo].name:"走廊";
  SCENES[id]={
    name:name,spawn:{x:480,y:470},hint:desc,text:desc,
    bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],
    lights:[{x:480,y:280,r:210}],
    draw:function(c,t){
      c.fillStyle="#1b1a26";c.fillRect(0,90,960,460);
      c.globalAlpha=.16;c.fillStyle=accent;c.fillRect(60,150,840,300);c.globalAlpha=1;
      c.strokeStyle=accent;c.lineWidth=4;c.strokeRect(60,150,840,300);
      c.fillStyle="#efe0bd";c.font="22px Georgia,serif";c.textAlign="center";c.fillText(name,480,132);
      c.globalAlpha=.28;c.fillStyle=accent;c.beginPath();c.arc(480,330,58+Math.sin(t*1.5)*4,0,Math.PI*2);c.fill();c.globalAlpha=1;
      c.fillStyle="#fff2cf";c.font="42px Georgia,serif";c.fillText(icon,480,346);
    },
    spots:[{x:480,y:330,r:44,label:name+" · 查看",icon:"✦",fn:function(){
      showModal(name,"<p class='lead'>"+desc+"</p><p class='small'>这里可以由城堡地图直接进入，也能从场景出口走回来。</p>");
    }}],
    exits:[{x:406,y:514,w:148,h:26,label:"返回"+back,to:exitTo}]
  };
  if(typeof ROUTES!=="undefined"){
    if(!ROUTES[id])ROUTES[id]=[exitTo];
    else if(ROUTES[id].indexOf(exitTo)<0)ROUTES[id].push(exitTo);
    if(ROUTES[exitTo]&&ROUTES[exitTo].indexOf(id)<0)ROUTES[exitTo].push(id);
  }
}
makeScene("divination","占卜课教室","水晶球里浮着雾一样的影像，茶叶渣在杯底拼出陌生的字母。","#6d5a91","◈","classroom");
makeScene("headmaster","校长办公室","隐藏在楼梯尽头的房间，凤凰在架子上打盹，桌上摊着一份还没写完的学期记录。","#8a6a2f","✦","staircase");
makeScene("potions","魔药课教室","坩埚在石板下静静咕嘟，架子上按年份排着深褐色药剂瓶。","#4d6b5a","⚗","classroom");

/* 把三个新地点挂到探索地图，素材按钮才会真正可点 */
function addPlaces(){
  const api=window.HWWorldExpansion;if(!api||!api.places)return;
  const has=id=>api.places.some(p=>p.id===id);
  if(!has("divination"))api.places.push({
    id:"divination",name:"占卜课教室",icon:"◈",x:430,y:122,scene:"divination",visits:2,
    fix:{text:"水晶球里浮起一层薄雾，你看见自己站在一条陌生的楼梯前。",fx:[["魔力","+2"],["洞察","+1"]]},
    events:[{t:"茶叶渣在杯底拼出一个歪歪扭扭的字母，像是在提醒你什么。",fx:[["洞察","+2"]]},{t:"窗边的占星仪忽然转向钟楼的方向。",fx:[["魔力","+1"],["胆识","+1"]]}],
    hidden:{name:"雾里的日期",text:"你盯着水晶球看了很久，雾散后，玻璃内壁上留下一个日期——正是钟楼停摆的那一天。",fx:[["洞察","+3"],["魔力","+2"]],clue:"exp_divination"}
  });
  if(!has("headmaster"))api.places.push({
    id:"headmaster",name:"校长办公室",icon:"✦",x:300,y:52,scene:"headmaster",visits:2,
    fix:{text:"凤凰在架子上打盹。你没敢打扰，只把桌角快要滑落的学期记录扶正。",fx:[["交际","+2"],["学识","+1"]]},
    events:[{t:"校长说：真正难的不是找到那条路，是决定走过去之后要做什么。",fx:[["胆识","+2"]]},{t:"办公室的画像轻轻叹了口气，说这个学年的钟声不太对劲。",fx:[["洞察","+2"]]}],
    hidden:{name:"抽屉里的旧信",text:"桌边抽屉没有关严，露出一角泛黄的信纸。收信人一栏写着你还没来得及熟悉的名字。",fx:[["洞察","+3"],["交际","+2"]],clue:"exp_headmaster"}
  });
  if(!has("potions"))api.places.push({
    id:"potions",name:"魔药课教室",icon:"⚗",x:620,y:186,scene:"potions",visits:2,
    fix:{text:"你按课本把干荨麻研成细粉，坩埚里的药水终于变成干净的浅蓝色。",fx:[["学识","+2"],["魔力","+2"]]},
    events:[{t:"邻座的坩埚突然冒出紫色泡沫，你们一起把火调小，才没炸掉半间教室。",fx:[["胆识","+1"],["魔力","+1"]]},{t:"斯拉格霍恩教授尝了一口你的药剂，点点头：差一点，但方向对了。",fx:[["学识","+2"]]}],
    hidden:{name:"柜底的配方",text:"药材柜底下压着一张旧配方，边角写着「第七间教室专用」。纸张上的墨迹还没干透。",fx:[["洞察","+3"],["学识","+2"]],clue:"exp_potions"}
  });
}

/* ================= 弹窗通用关闭按钮 ================= */
function installClose(){
  const modal=document.querySelector(".modal-bg .modal");
  if(!modal||document.getElementById("uiAssetClose"))return;
  const b=document.createElement("button");
  b.id="uiAssetClose";b.type="button";b.className="ui-close";
  b.title="关闭（Esc）";b.setAttribute("aria-label","关闭弹窗");
  b.onclick=function(){
    if(typeof window.forceCloseModal==="function")window.forceCloseModal();
    else if(typeof window.closeModal==="function")window.closeModal();
  };
  modal.appendChild(b);
}

/* 给返回 / 继续 / 关闭类按钮加素材小图标 */
function wrapModal(){
  if(typeof window.showModal!=="function"||window.showModal.__hwAssetSkin)return;
  const old=window.showModal;
  const wrapped=function(){
    const r=old.apply(this,arguments);
    installClose();
    try{
      document.querySelectorAll("#modalContent button,#modalFoot button").forEach(function(b){
        const t=(b.textContent||"").trim();
        b.classList.remove("ui-back","ui-next","ui-closebtn");
        if(/返回|上一步|上一页|回到/.test(t))b.classList.add("ui-back");
        else if(/继续|下一步|下一页|进入|前往/.test(t))b.classList.add("ui-next");
        else if(/关闭/.test(t))b.classList.add("ui-closebtn");
      });
    }catch(e){HWSoft.warn("ui-asset-skin",e)}
    return r;
  };
  wrapped.__hwAssetSkin=true;window.showModal=wrapped;
}

skinStyle();
addPlaces();
installClose();
wrapModal();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){
  /* world-and-music.js 的皮肤在 DOMContentLoaded 里追加，必须让它先插入，再把本皮肤移到最后 */
  const s=document.getElementById("hwUiAssetSkin");if(s)document.head.appendChild(s);
  installClose();
});

window.HWUiAssetSkin={
  sceneIds:["divination","headmaster","potions"],
  art:function(name){return A(name)},
  test:function(){
    const skinEl=document.getElementById("hwUiAssetSkin");
    const styled=!!skinEl&&skinEl.textContent.indexOf("ui2.png")>=0;
    const api=window.HWWorldExpansion;
    const places=api&&api.places?api.places:[];
    return styled&&!!document.getElementById("uiAssetClose")&&
      ["divination","headmaster","potions"].every(id=>places.some(p=>p.id===id)&&typeof SCENES[id]!=="undefined")&&
      typeof window.showModal==="function";
  }
};
})();
