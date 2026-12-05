/* Hogwarts Life · 咒语探索层
 * 让课堂学到的咒语在探索里真正有用：发光、取物、移物、显形。
 * 每个施法点都要先学会对应咒语才触发，未学会时给「你还不会」的提示。
 * 纯增量：只向既有场景追加 spots，不改任何既有坐标、数值与主线判定。
 */
(function(){
"use strict";
if(window.__hwSpellExplorationLoaded)return;
window.__hwSpellExplorationLoaded=true;

/* 已学咒语判定：兼容基础咒式与支线解锁的高阶咒 */
function SE_hasSpell(id){
  if(!S||!Array.isArray(S.cards))return false;
  /* 探索点用的是课堂上学过的咒语；没上过魔咒学就不能靠捡卡施法 */
  if(!(S.flags&&S.flags.year1BasicSpellsUnlocked))return false;
  return S.cards.indexOf(id)>=0;
}
/* 一次性的咒语探索：用 flags 记录，避免反复刷奖励 */
function SE_once(key){
  S.flags=S.flags||{};
  const k="spellExp_"+key;
  if(S.flags[k])return false;
  S.flags[k]=true;return true;
}
function SE_gain(fx,text,title){
  if(typeof applyFx==="function")applyFx(fx);
  if(typeof addJournal==="function")addJournal("咒语探索",text);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
  if(typeof showModal==="function")showModal(title,(fxHtml&&fxHtml(fx)?fxHtml(fx):"")+"<p class='lead'>"+text+"</p>");
}
function SE_noSpell(spellName,sceneHint){
  showModal("还不会这个咒语","<p class='lead'>你盯着眼前的情况，却想起皮克林教授还没教过「"+spellName+"」。<br><br><span class='small'>"+(sceneHint||"等上了对应的课、真正学会咒语，再回来试试。")+"</span></p>");
}

/* 施法点清单：scene 场景、坐标、需要的咒语 id 与中文名 */
const SE_SPOTS=[
 /* 荧光闪烁：照亮图书馆高处的暗角 */
 {scene:"library",x:840,y:470,r:32,icon:"✧",label:"昏暗的书架深处",spell:"lumos",spellName:"荧光闪烁",
  need:"只有魔杖尖亮起来，才看得清书架最里面那行字。",
  text:"荧光闪烁。"+"魔杖尖亮起一团暖白的光，照出书架最深处一本没有书名的薄册。扉页上写着一行小字：「给第一个真正想找到它的人。」书页间夹着三枚加隆和一片干枯的月桂叶。",
  fx:[["洞察","+3"],["魔力","+2"],["加隆","+3"]],item:"无名薄册",flag:"library_lumos"},
 /* 荧光闪烁：照亮画像走廊尽头的暗处 */
 {scene:"corridor",x:120,y:470,r:32,icon:"✧",label:"走廊尽头的阴影",spell:"lumos",spellName:"荧光闪烁",
  need:"那片阴影里似乎有什么东西，可惜太暗了。",
  text:"你举起魔杖，亮光驱开角落里的阴影——墙上露出一道被熏黑的痕迹，像是某幅画像被搬走后留下的。地面上有一枚银色的小钥匙，钥匙柄刻着一个字母 L。",
  fx:[["洞察","+3"],["加隆","+2"]],clue:"spell_corridor_lumos",item:"刻着 L 的银钥匙",flag:"corridor_lumos"},
 /* 飞来咒：够到高处的物品 */
 {scene:"entrance",x:150,y:170,r:32,icon:"➤",label:"高处的旧烛台",spell:"accio",spellName:"飞来咒",
  need:"那东西挂得太高，踮起脚也够不着。",
  text:"飞来。"+"高处的旧烛台轻轻脱离墙面，稳稳落进你手里。烛台底座的暗格里藏着一卷细细的羊皮纸，上面记着一串数字——像是某扇门的口令提示。",
  fx:[["魔力","+3"],["洞察","+2"]],clue:"spell_entrance_accio",item:"暗格羊皮纸",flag:"entrance_accio"},
 /* 飞来咒：把远处的书招过来（图书馆） */
 {scene:"library",x:480,y:470,r:32,icon:"➤",label:"够不到的顶层书",spell:"accio",spellName:"飞来咒",
  need:"顶层那本书像是故意摆在够不着的地方。",
  text:"飞来。"+"那本厚书从顶层飞下，啪地落在你掌心。它自己翻到某一页——上面有人用红墨水圈出了一个词：「楼梯」。你记住了这个提示。",
  fx:[["学识","+3"],["魔力","+2"]],clue:"spell_library_accio",flag:"library_accio"},
 /* 漂浮咒：移开挡路的沉重箱子 */
 {scene:"staircase",x:120,y:470,r:32,icon:"✦",label:"挡路的沉重木箱",spell:"leviosa",spellName:"漂浮咒",
  need:"箱子太沉，你一个人搬不动。",
  text:"漂浮。"+"木箱离地浮起，轻得像一片羽毛。你把它挪到一旁，箱底压着一张皱巴巴的便条：「八楼的门，只在有人真正需要时才出现。」下面还压着两枚加隆。",
  fx:[["魔力","+3"],["洞察","+2"],["加隆","+2"]],clue:"spell_stair_leviosa",flag:"stair_leviosa"},
 /* 漂浮咒/飞来咒：庭院喷泉里的东西 */
 {scene:"courtyard",x:480,y:330,r:32,icon:"✦",label:"喷泉池底的硬币",spell:"leviosa",spellName:"漂浮咒",
  need:"池底沉着几枚硬币，手伸不进去。",
  text:"漂浮。"+"池底的硬币一枚枚浮上水面。你捞起来数了数，一共五枚加隆，其中一枚的边缘刻着极小的花纹，像是某个社团的标记。",
  fx:[["加隆","+5"],["魔力","+2"]],flag:"courtyard_leviosa"},
 /* 阿拉霍洞开：开锁咒（支线高阶咒），打开画像走廊的上锁小门 */
 {scene:"corridor",x:880,y:470,r:32,icon:"⚿",label:"上锁的小门",spell:"alohomora",spellName:"阿拉霍洞开",
  need:"门锁得死死的，画像们都说这道门从没打开过。",
  text:"阿拉霍洞开。"+"锁芯咔哒一声弹开。门后是一间极小的密室，桌上摆着一只旧怀表和一本摊开的日志——日志最后一行写着：「第七间教室不在地图上，它需要有人先迷路。」怀表里夹着宝石般闪亮的星屑。",
  fx:[["洞察","+4"],["学识","+2"]],clue:"spell_hidden_room",item:"旧怀表",gem:2,flag:"corridor_alohomora"}
];

let installed=false;
function install(){
  if(installed||typeof SCENES==="undefined")return;
  installed=true;
  SE_SPOTS.forEach(cfg=>{
    const sc=SCENES[cfg.scene];if(!sc)return;
    if(!Array.isArray(sc.spots))sc.spots=[];
    sc.spots.push({
      x:cfg.x,y:cfg.y,r:cfg.r,icon:cfg.icon,
      label:function(){return SE_hasSpell(cfg.spell)?cfg.label:(cfg.label+"（需要咒语）")},
      show:function(){return !!(S&&S.chapter>=5)},
      fn:function(){
        if(!SE_hasSpell(cfg.spell)){SE_noSpell(cfg.spellName,cfg.need);return}
        if(!SE_once(cfg.flag)){
          showModal("已经看过了","<p class='lead'>这里你已经用咒语查过了，暂时没有新的发现。</p>");return;
        }
        if(typeof addClue==="function"&&cfg.clue){
          if(typeof CLUES!=="undefined")CLUES[cfg.clue]={n:cfg.label,how:"用"+cfg.spellName+"探索时发现"};
          addClue(cfg.clue);
        }
        if(cfg.item&&typeof addItem==="function")addItem(cfg.item);
        if(cfg.gem&&window.HWGems&&typeof window.HWGems.gain==="function")window.HWGems.gain(cfg.gem,"咒语探索");
        SE_gain(cfg.fx,cfg.text,"咒语探索 · "+cfg.label);
      }
    });
  });
}
install();

window.HWSpellExploration={
  spots:SE_SPOTS,
  hasSpell:SE_hasSpell,
  test:function(){
    return installed&&SE_SPOTS.length>=7&&SE_SPOTS.every(s=>!!SCENES[s.scene])&&
      ["lumos","accio","leviosa","alohomora"].every(id=>SE_SPOTS.some(s=>s.spell===id));
  }
};
})();
