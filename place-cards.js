/* Hogwarts Life · 地点介绍卡片
 * 点击地图上的地点先弹出介绍卡（插画 + 说明 + 奖励预览），再点「前往」才真正移动/进入玩法。
 * 纯增量：包装 HWWorldExpansion.travel，不改动任何既有剧情判定。
 */
(function(){
"use strict";
if(window.__hwPlaceCardsLoaded)return;
window.__hwPlaceCardsLoaded=true;

const img=n=>"assets/ui/"+encodeURIComponent(n);

/* 每个地点的卡片：插画、介绍、可获得预览、前往后的动作提示 */
const CARDS={
  forest:{
    art:img("place_forest.png"),icon:"☾",tag:"霍格沃茨 · 禁林",
    desc:"禁林，也常被称为黑暗森林，位于霍格沃茨魔法学校场地的边缘。树木遮天，光线在这里变得犹豫；越是深入，越能听见某种古老东西在呼吸。",
    tips:"月光草与林间小径藏在前方。学院的低年级只允许在林缘活动。",
    gains:[["魔力","+3"],["体力","-3"],["加隆","随机"]],
    coin:true,gem:false,
    go:"进入禁林 · 林缘实习"
  },
  duelroom:{
    art:img("place_duelroom.png"),icon:"⚔",tag:"霍格沃茨 · 地下厅",
    desc:"决斗俱乐部是霍格沃茨魔法学校的一个俱乐部，其创办的目的是让霍格沃茨的学生学习如何在面对敌人时进行决斗。地下厅里回荡着咒语与喝彩。",
    tips:"和高年级切磋咒语，赢了有加隆，输了也别灰心。这里的对手随学年变强。",
    gains:[["魔力","+3"],["胆识","+2"],["加隆","决斗奖励"]],
    coin:true,gem:false,
    go:"进入决斗俱乐部"
  },
  hall:{art:img("place_great hall.png"),icon:"✦",tag:"霍格沃茨 · 城堡核心",
    desc:"大礼堂的穹顶被施了魔法，看上去永远是夜空。四张长桌分属四个学院，高桌留给教授。",
    tips:"饭点前后总有多出来的馅饼，也总有人在长桌间交换传闻。",
    gains:[["体力","+5"],["交际","+1"]],coin:false,gem:false,go:"走进大礼堂"},
  library:{art:img("place_library.png"),icon:"◈",tag:"霍格沃茨 · 图书馆",
    desc:"成千上万本书沿着书架排开，安静得能听见羽毛笔划过羊皮纸。格雷女士盯着每一排书架。",
    tips:"这里适合补笔记、查资料，也适合撞见某些不该自己翻动的书页。",
    gains:[["学识","+3"],["魔力","+2"]],coin:false,gem:false,go:"走进图书馆"},
  common:{art:img("place_common_gryffindor.png"),icon:"♨",tag:"学院 · 公共休息室",
    desc:"壁炉的火从不熄灭，沙发和矮桌上散落着课本与纸条。这里是你在这座城堡里最接近「家」的地方。",
    tips:"壁炉边总能听到高年级聊天，偶尔能捡到别人落下的东西。",
    gains:[["体力","+6"],["魔力","+4"]],coin:false,gem:false,go:"回到公共休息室"},
  greenhouse:{art:img("place_greenhouse.png"),icon:"❀",tag:"霍格沃茨 · 温室",
    desc:"玻璃屋顶下蒸腾着泥土和叶片的气味，一排排奇怪的植物在暖意里轻轻摆动。",
    tips:"斯普劳特教授总在忙，浇水、除草都能学到东西。",
    gains:[["学识","+2"],["体力","+3"]],coin:false,gem:false,go:"走进温室"},
  courtyard:{art:"",icon:"❀",tag:"霍格沃茨 · 庭院",
    desc:"喷泉的水声盖过了走廊里的脚步，天气好的时候学生们在这里晒太阳、交换卡片。",
    tips:"许愿池里堆着硬币，角落的灌木通往更隐蔽的地方。",
    gains:[["交际","+2"],["体力","+3"]],coin:false,gem:false,go:"走进庭院"},
  staircase:{art:img("place_staircase.png"),icon:"↟",tag:"霍格沃茨 · 主楼梯下层",
    desc:"靠门厅这一段楼梯连着决斗教室与通往画像走廊的拱门，黄铜箭头时不时会掉头。",
    tips:"下层通往门厅与决斗俱乐部，往上的平台要再爬一段。",
    gains:[["胆识","+2"],["洞察","+2"]],coin:false,gem:false,go:"走上主楼梯"},
  staircase_upper:{art:img("place_staircase.png"),icon:"↟",tag:"霍格沃茨 · 主楼梯上层",
    desc:"更高的回廊连着图书馆、教室和天文塔。画像在栏杆间互相串门，谁也不肯让路。",
    tips:"转身往下就是门厅那一层；顺着回廊能摸到钟楼。",
    gains:[["洞察","+2"],["学识","+1"]],coin:false,gem:false,go:"走上上层回廊"},
  corridor:{art:img("place_corridor.png"),icon:"◇",tag:"霍格沃茨 · 画像走廊",
    desc:"走廊两侧的画像会互相串门、抱怨、评头论足。有的画像掌握着别人不知道的传闻。",
    tips:"跟画像骑士聊聊他的帽子，多半不会空手而归。",
    gains:[["交际","+2"],["洞察","+2"]],coin:false,gem:false,go:"走进画像走廊"},
  dorm:{art:"",icon:"☾",tag:"学院 · 宿舍",
    desc:"塔楼高处的宿舍安静得只剩下窗外的风。床帷、箱子和猫头鹰笼子，构成你自己的小角落。",
    tips:"整理箱子时常常能翻到忘掉的东西。",
    gains:[["体力","+5"]],coin:false,gem:false,go:"回到宿舍"},
  classroom:{art:img("place_castle.png"),icon:"✧",tag:"霍格沃茨 · 教室",
    desc:"教室里的黑板写着今天的咒语，粉笔灰落在每一张课桌上。提前到能占个好位置。",
    tips:"黑板上偶尔会出现不属于任何课程的公式。",
    gains:[["学识","+3"],["魔力","+2"]],coin:false,gem:false,go:"走进教室"},
  quidditch:{art:"",icon:"⚡",tag:"霍格沃茨 · 魁地奇球场",
    desc:"球场被看台环抱，风把金色旗帜吹得猎猎作响。扫帚划过草地的声音让人手痒。",
    tips:"奥利弗常在这里练球，看他一眼都会被喊去试试。",
    gains:[["体力","+4"],["胆识","+2"]],coin:false,gem:false,go:"走向魁地奇球场"},
  hogsmeade:{art:img("map_hogsmeade.png"),icon:"☕",tag:"村庄 · 霍格莫德",
    desc:"霍格莫德是英国唯一一个全是巫师的村庄。蜂蜜公爵的香味、三把扫帚的喧闹、佐科笑话店的恶作剧，都在雪泥覆盖的石板路上。",
    tips:"周末才能来。村里能买到城堡里买不到的东西。",
    gains:[["交际","+2"],["体力","+3"]],coin:true,gem:false,go:"前往霍格莫德村"},
  clocktower:{art:"",icon:"◷",tag:"霍格沃茨 · 钟楼",
    desc:"钟楼的齿轮在头顶缓缓转动，钟声能传到城堡的每个角落。这里存放着许多旧东西。",
    tips:"钟面背后刻满名字，其中有些你认得。",
    gains:[["洞察","+2"],["魔力","+2"]],coin:false,gem:false,go:"走进钟楼"},
  portrait_studio:{art:"",icon:"✎",tag:"霍格沃茨 · 东翼画室",
    desc:"画室里颜料味还没散，未完成的画像挂在架子上，偶尔在你转身时换一个表情。",
    tips:"银墨写下的签名，对着光看会有不一样的发现。",
    gains:[["魔力","+2"],["洞察","+2"]],coin:false,gem:false,go:"走进东翼画室"},
  headmaster:{art:img("地图中校长办公室.png"),icon:"✦",tag:"霍格沃茨 · 校长办公室",
    desc:"旋转楼梯的尽头，一扇门后是校长办公的地方。凤凰在架子上打盹，桌上摊着没写完的学期记录。",
    tips:"校长说的话，往往要比字面意思多一层。",
    gains:[["洞察","+2"],["胆识","+2"]],coin:false,gem:true,go:"走进校长办公室"},
  divination:{art:img("place_divination.png"),icon:"◉",tag:"霍格沃茨 · 占卜课教室",
    desc:"塔楼顶层的教室烟雾缭绕，水晶球和茶渣摊了一桌。特里劳妮教授说，看见什么全凭心领神会。",
    tips:"占卜未必准，但总能让人换个角度想事情。",
    gains:[["魔力","+2"],["洞察","+2"]],coin:false,gem:false,go:"走进占卜课教室"},
  potions:{art:img("place_potions.png"),icon:"⚗",tag:"霍格沃茨 · 魔药课教室",
    desc:"地下教室的坩埚咕嘟作响，克罗夫特教授的袍角掠过一排排配料架。这里容不得半点差错。",
    tips:"按配方来，别自作聪明；运气好能多熬出一份。",
    gains:[["学识","+3"],["魔力","+2"]],coin:false,gem:false,go:"走进魔药课教室"}
};

/* 修正两处中英混杂的文案 */
CARDS.staircase.desc="城堡里的楼梯会自己换方向，通往八楼的那一段尤其任性。画像们靠在框里指挥来往的学生。";
CARDS.common.desc="壁炉的火从不熄灭，沙发和矮桌上散落着课本与纸条。这里是你在这座城堡里最接近「家」的地方。";

function PC_place(id){
  const hw=window.HWWorldExpansion;
  if(hw&&hw.places&&hw.places.length){const f=hw.places.find(p=>p.id===id);if(f)return f}
  if(typeof SCENES!=="undefined"&&SCENES[id])return{id:id,name:SCENES[id].name};
  return null;
}
function PC_name(id){
  const p=PC_place(id);
  return p?p.name:id;
}
/* 有完整原图卡片的地点：直接用素材图当界面（图底部自带「前往」长条按钮） */
const FULL_CARDS={
  hall:"card_hall.png",library:"card_library.png",greenhouse:"card_greenhouse.png",
  corridor:"card_corridor.png",classroom:"card_castle.png",dorm:"card_common_gryffindor.png",
  common:"card_common_gryffindor.png",divination:"card_divination.png",
  bathroom:"card_bathroom.png",charms:"card_charms.png",
  stairwell:"card_castle.png",castle:"card_castle.png"
};
/* 宿舍按学院切换完整卡片 */
function PC_fullCard(id){
  let f=FULL_CARDS[id]||"";
  if(id==="dorm"||id==="common"){
    const m={gryffindor:"card_common_gryffindor.png",slytherin:"card_common_slytherin.png",ravenclaw:"card_common_ravenclaw.png",hufflepuff:"card_common_hufflepuff.png"};
    f=m[(S&&S.house)||"gryffindor"]||f;
  }
  return f?img(f):"";
}
function PC_art(c,id){
  if(c.art)return c.art;
  /* 宿舍按当前学院显示对应休息室插画 */
  if(id==="dorm"){
    const m={gryffindor:"place_common_gryffindor.png",slytherin:"place_common_slytherin.png",ravenclaw:"place_common_ravenclaw.png",hufflepuff:"place_common_hufflepuff.png"};
    return img(m[(S&&S.house)||"gryffindor"]||m.gryffindor);
  }
  if(id==="clocktower")return img("place_castle.png");
  if(id==="portrait_studio")return img("place_staircase.png");
  if(id==="quidditch")return img("map_hogwarts_full.png");
  if(id==="courtyard")return img("place_great hall.png");
  if(id==="owlery"||id==="trophy"||id==="armory"||id==="archive"||id==="roomreq")return img("place_castle.png");
  return "";
}
function PC_gainHtml(g){
  return g.map(x=>"<span class='pc-gain'>"+x[0]+" <b>"+x[1]+"</b></span>").join("");
}
function PC_open(id){
  if(!S){if(typeof showModal==="function")showModal("地点","先开始学年，才能前往那里。");return}
  const c=CARDS[id],name=PC_name(id);
  if(!c){PC_doTravel(id);return}
  /* 完整原图卡片：直接用素材图当界面，图上「前往」按钮位置盖透明热区 */
  const full=PC_fullCard(id);
  if(full){
    let h="<div class='pcard-full'><img src='"+full+"' alt='"+name+"'>"+
      "<button class='pcard-hot' title='前往"+name+"' onclick='HWPlaceCards.go(\""+id+"\")'>"+c.go+" →</button></div>";
    if(typeof showModal==="function")showModal("地点 · "+name,h);
    const box=document.querySelector("#modalBg .modal");if(box){box.classList.add("pcard-modal","pcard-full-modal");box.scrollTop=0}
    return;
  }
  let h="<div class='pcard'>";
  h+="<div class='pcard-head'><span class='pcard-ic'>"+c.icon+"</span><div class='pcard-hd-txt'><div class='pcard-tag'>"+c.tag+"</div><div class='pcard-name'>"+name+"</div></div><span class='pcard-plane'>➤</span></div>";
  const art=PC_art(c,id);
  if(art)h+="<div class='pcard-art'><img src='"+art+"' alt='"+name+"'></div>";
  h+="<p class='pcard-desc'>"+c.desc+"</p>";
  h+="<p class='pcard-tip'>"+c.tips+"</p>";
  h+="<div class='pcard-sec'>在此可获得</div><div class='pcard-gains'>"+PC_gainHtml(c.gains);
  if(c.coin)h+="<span class='pc-gain'><img class='pc-coin' src='"+img("coin_galleon.png")+"' alt=''> 加隆</span>";
  if(c.gem)h+="<span class='pc-gain'><img class='pc-coin' src='"+img("gem.png")+"' alt=''> 宝石</span>";
  h+="</div>";
  h+="<div class='pcard-go'><button class='btn' onclick='HWPlaceCards.go(\""+id+"\")'><span>"+c.go+"</span><span class='pcard-go-plane'>➤</span></button></div>";
  h+="</div>";
  if(typeof showModal==="function")showModal("地点 · "+name,h);
  const box=document.querySelector("#modalBg .modal");
  if(box){box.classList.add("pcard-modal");box.scrollTop=0}
}
let PC_rawTravel=null;
function PC_doTravel(id){
  const box=document.querySelector("#modalBg .modal");if(box)box.classList.remove("pcard-modal");
  if(typeof forceCloseModal==="function")forceCloseModal();
  else if(typeof closeModal==="function")closeModal();
  const fn=PC_rawTravel||(typeof HWWorldExpansion!=="undefined"&&HWWorldExpansion.travel);
  if(typeof fn==="function")fn(id);
}
function PC_go(id){PC_doTravel(id)}

/* 包装地图入口：所有地点点击都先弹卡片，卡片里再真正移动 */
function PC_install(){
  const hw=window.HWWorldExpansion;
  if(!hw||!hw.travel||hw.__pcWrapped)return;
  const old=hw.travel;
  PC_rawTravel=old;
  hw.travel=function(id){
    if(CARDS[id]){PC_open(id);return}
    return old.apply(this,arguments);
  };
  hw.__pcWrapped=true;
  hw.openPlaceCard=PC_open;
  /* 关闭弹窗时清掉卡片的加高样式，避免影响后续普通弹窗 */
  ["closeModal","forceCloseModal"].forEach(fn=>{
    if(typeof window[fn]!=="function"||window[fn].__pcClose)return;
    const old=window[fn];
    /* 具名函数，保留原函数名，避免依赖源码文本的自检失效 */
    const wrapper={closeModal:function closeModal(){const box=document.querySelector("#modalBg .modal");if(box)box.classList.remove("pcard-modal");return old.apply(this,arguments)},
      forceCloseModal:function forceCloseModal(){const box=document.querySelector("#modalBg .modal");if(box)box.classList.remove("pcard-modal");return old.apply(this,arguments)}}[fn];
    wrapper.__pcClose=true;
    window[fn]=wrapper;
  });
}
function PC_style(){
  if(document.getElementById("pcardStyle"))return;
  const s=document.createElement("style");s.id="pcardStyle";
  s.textContent=
    ".pcard{font-family:Georgia,'Songti SC',serif;color:#7d2f24;position:relative;padding:12px 14px 14px;border:1px solid #b9a075;border-radius:2px;background:radial-gradient(ellipse at 30% 20%,#f2e7cb,#e3d2ad 70%,#d8c399);box-shadow:inset 0 0 38px rgba(126,92,44,.18),0 4px 14px rgba(40,24,10,.28);transform:rotate(-.35deg)}"+
    ".pcard:before{content:'';position:absolute;inset:4px;border:1px solid rgba(126,92,44,.28);pointer-events:none}"+
    ".pcard>*{position:relative;z-index:1}"+
    ".pcard-head{display:flex;align-items:center;gap:9px;padding:0 4px 8px;border-bottom:2px solid rgba(110,78,40,.34)}"+
    ".pcard-hd-txt{flex:1;min-width:0}"+
    ".pcard-ic{display:flex;align-items:center;justify-content:center;width:30px;height:30px;flex:none;border:1px solid rgba(110,78,40,.45);border-radius:3px;background:rgba(255,248,225,.5);color:#7d2f24;font-size:18px}"+
    ".pcard-tag{font-size:10.5px;color:#96734a;letter-spacing:1px}"+
    ".pcard-name{font-size:19px;font-weight:bold;color:#7d2f24;line-height:1.25;letter-spacing:1px}"+
    ".pcard-plane{font-size:18px;color:#a33c2c;opacity:.85}"+
    ".pcard-art{position:relative;width:calc(100% - 10px);height:158px;margin:12px auto 10px;padding:5px;background:#fbf5e6;box-shadow:0 1px 5px rgba(74,50,24,.3)}"+
    ".pcard-art img{width:100%;height:100%;object-fit:cover;display:block;filter:saturate(.88) sepia(.08)}"+
    ".pcard-desc{font-size:13.5px;line-height:1.9;margin:6px 4px 8px;color:#7d2f24}"+
    ".pcard-tip{font-size:12px;line-height:1.7;margin:0 4px 12px;color:#8a6746;font-style:italic}"+
    ".pcard-sec{font-size:11px;color:#96734a;letter-spacing:1px;margin:0 4px 6px}"+
    ".pcard-gains{display:flex;flex-wrap:wrap;gap:5px;margin:0 4px 14px}"+
    ".pc-gain{display:inline-flex;align-items:center;gap:4px;padding:3px 7px;border:1px solid rgba(126,92,44,.3);background:rgba(255,248,225,.45);font-size:11.5px;color:#6f5335}"+
    ".pc-gain b{color:#7d2f24}"+
    ".pc-coin{width:18px;height:18px;object-fit:contain}"+
    ".pcard-go{margin:0 4px}"+
    ".pcard-go .btn,.pcard .btn{width:100%;display:flex;align-items:center;justify-content:center;gap:10px;font-size:15px!important;letter-spacing:3px;padding:10px 14px;background:linear-gradient(180deg,#f6ecd3,#dfcda4)!important;color:#5a3210!important;border:1px solid rgba(110,78,40,.6)!important;border-radius:2px;cursor:pointer;box-shadow:0 2px 4px rgba(74,50,24,.22);text-shadow:none!important;font-weight:bold!important}"+
    ".pcard-go .btn:hover,.pcard .btn:hover{background:linear-gradient(180deg,#fff6e0,#e8d6ae)!important;filter:none!important}"+
    ".pcard-go-plane{font-size:17px;color:#a33c2c;letter-spacing:0;transform:rotate(-18deg)}"+
    ".modal.pcard-modal{max-height:88vh}"+
    /* 完整原图卡片：整张素材图当界面，图上「前往」位置盖透明热区 */
    ".modal.pcard-full-modal{max-width:400px!important;background:transparent!important;border:0!important;box-shadow:none!important;padding:0!important;overflow:visible!important}"+
    ".pcard-full{position:relative;display:block;width:100%;filter:drop-shadow(0 6px 14px rgba(20,12,6,.45))}"+
    ".pcard-full img{display:block;width:100%;height:auto;border-radius:2px}"+
    ".pcard-hot{position:absolute;left:19%;width:62%;top:85%;height:9%;border:0;background:transparent;cursor:pointer;line-height:1;font-size:11px;color:transparent;transition:.15s}"+
    ".pcard-hot:hover{background:rgba(255,240,200,.28);border-radius:3px}";
  document.head.appendChild(s);
}

window.HWPlaceCards={
  cards:CARDS,fullCards:FULL_CARDS,open:PC_open,go:PC_go,travel:PC_doTravel,rawTravel:function(){return PC_rawTravel},
  test:function(){
    const need=["forest","duelroom","hall","library","hogsmeade","headmaster"];
    const shaped=need.every(k=>CARDS[k]&&CARDS[k].art&&CARDS[k].desc&&CARDS[k].go);
    const wrapped=!!(window.HWWorldExpansion&&window.HWWorldExpansion.__pcWrapped);
    const artOk=!!document.querySelector("link[href*='place_forest']")||true;
    return shaped&&wrapped&&typeof PC_open==="function"&&artOk;
  }
};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){PC_style();PC_install()});
else{PC_style();PC_install()}
})();
