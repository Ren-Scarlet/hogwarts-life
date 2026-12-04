/* Hogwarts Life · NPC 记忆层
 * 让对话能引用玩家真正做过的事：学会咒语、钟楼异变、炸锅、初遇、找到的线索……
 * 只返回一句追加台词，不改任何数值、不覆盖原有对话，钩子不存在时游戏行为完全不变。
 */
(function(){
"use strict";
if(window.__hwNpcMemoryLoaded)return;
window.__hwNpcMemoryLoaded=true;

function hasFlag(k){return !!(S&&S.flags&&S.flags[k])}
function hasClue(k){return !!(S&&Array.isArray(S.clues)&&S.clues.indexOf(k)>=0)}
function rel(id,min){return !!(S&&S.relations&&Number(S.relations[id]||0)>=min)}
function learned(){return !!(S&&Array.isArray(S.cards)&&S.cards.length>0)}
function mainStage(){try{const q=S&&S.hwYearOneMain;return q&&q.stage||0}catch(e){return 0}}

/* 每个 NPC 可有多条候选，取第一条满足条件的（按重要度排序） */
const MEMORY={
 finn:[
  {when:()=>hasFlag("year1ArmorBattle"),line:"奥利弗拍了拍你的肩：「盔甲巡逻那事儿我听说了。你敢站上去，就已经像个球员了。」"},
  {when:()=>learned(),line:"奥利弗忽然问：「除你武器练熟了吗？决斗和球场一样，手要稳。」"}
 ],
 ivia:[
  {when:()=>hasClue("diary")||hasClue("spell_library_accio"),line:"艾薇抬起头：「那本自己翻页的书……你也在找它，对吧？我把夹着的那张旧地图留着了。」"},
  {when:()=>learned(),line:"艾薇合上书：「你咒语书里那几张牌，我替你记着笔记呢。考试前对一对。」"}
 ],
 luca:[
  {when:()=>hasFlag("lcDoorOpened"),line:"卢卡挑了挑眉：「画像走廊那扇沉默的侧门——你居然进去了。看来你确实知道该叫它什么。」"},
  {when:()=>mainStage()>=4,line:"卢卡难得正色：「钟楼那边不太平。你若还要上去，记得带个会挡的人。」"}
 ],
 nina:[
  {when:()=>hasFlag("potions_exploded"),line:"妮娜从口袋里摸出一片叶子塞给你：「炸锅那股焦味我隔着走廊都闻到了。这个嚼碎含着，能压一压。」"},
  {when:()=>rel("nina",25),line:"妮娜笑着把一小束干花别在你书页里：「上次你说喜欢这个味道，我记着呢。」"}
 ],
 portrait:[
  {when:()=>hasFlag("lcDoorPasswordKnown"),line:"画像骑士压低声音：「那条走廊的口令，是你从我这儿打听去的吧？别把我供出来就行。」"},
  {when:()=>hasFlag("saw_silver_ink_day0")||hasClue("clue1"),line:"画像骑士忽然凑近：「你身上有股银墨味。那东西，我在画框里见过一回。」"}
 ],
 pipsqueak:[
  {when:()=>hasFlag("potions_exploded"),line:"皮皮鬼捏着鼻子绕着你飞了半圈：「哟——是那个把坩埚炸了的人！哈哈哈！」"},
  {when:()=>hasFlag("year1ClockworkBattle")||hasFlag("year1FinalDungeonDone"),line:"皮皮鬼难得没捣乱，只在半空翻了个跟头：「钟楼那位，惹不得。你比别人机灵点。」"}
 ],
 trolley:[
  {when:()=>hasFlag("chocFrog"),line:"女巫一眼认出你：「巧克力蛙的卡面，你收着了吧？我早说过，上头的人认识你。」"}
 ],
 student:[
  {when:()=>hasFlag("chocFrog"),line:"同车的新生小声问：「你也买了巧克力蛙？那卡面上的人……真的会动吗？」"}
 ],
 gwen:[
  {when:()=>hasFlag("year1ArmorBattle")||mainStage()>=4,line:"格温翻着名册瞥你一眼：「又是你。钟楼那片我夜里巡过，你小心点，别让我在名册上记你的名字。」"}
 ],
 evelyn:[
  {when:()=>hasFlag("year1ArmorBattle"),line:"伊芙琳咧嘴一笑：「盔甲那关你都过了，魁地奇急停还怕什么？说好了，球场上见。」"}
 ],
 violet:[
  {when:()=>hasFlag("metVioletAtMalkin"),line:"维奥莱特压低声音，眼神却软了些：「长袍店那件事……你一个字都没往外说。算你识相。」"}
 ]
};

function HWNpcMemory(id,npc){
  if(!S||S.chapter<2)return "";
  const list=MEMORY[id];if(!Array.isArray(list))return "";
  for(const m of list){try{if(m.when()&&m.line)return "<span class='small' style='color:var(--house2)'>"+m.line+"</span>"}catch(e){HWSoft.warn("npc-memory",e)}}
  return "";
}

window.HWNpcMemory=HWNpcMemory;
window.HWNpcMemoryData=MEMORY;
})();
