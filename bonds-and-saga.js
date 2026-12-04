/* Hogwarts Life · 人物羁绊与七年星穹主线
 * 第三、四阶段：12条角色路线 + 七年A/B双线 + 六枚创始人信物
 */
(function(){
"use strict";
if(window.__hwSocialSagaLoaded)return;
window.__hwSocialSagaLoaded=true;

function stateReady(){
  if(!S)return;
  if(!S.flags||typeof S.flags!=="object"||Array.isArray(S.flags))S.flags={};
  if(!S.relations||typeof S.relations!=="object"||Array.isArray(S.relations))S.relations={};
  ["bondTalks","bondIntroduced","bondFinals","bondChoices","sagaStages"].forEach(k=>{
    if(!S.flags[k]||typeof S.flags[k]!=="object"||Array.isArray(S.flags[k]))S.flags[k]={};
  });
  if(!Array.isArray(S.clues))S.clues=[];
  if(!Array.isArray(S.items))S.items=[];
  if(!Array.isArray(S.flags.relics))S.flags.relics=[];
  S.flags.relics=[...new Set(S.flags.relics.filter(x=>typeof x==="string"))];
  if(typeof S.flags.sagaEnding!=="string")S.flags.sagaEnding="";
  CHARACTERS.forEach(c=>{
    const v=Number(S.relations[c.id]);
    S.relations[c.id]=Number.isFinite(v)?Math.max(0,Math.min(100,v)):0;
  });
}
const CHARACTERS=[
{id:"evelyn",name:"伊芙琳·雷德",house:"格兰芬多",role:"魁地奇王牌 · 元气青梅",scene:"quidditch",x:245,y:330,unlock:1,color:"#9a493c",hair:"#7b4b2d",hairStyle:"long",desc:"总是笑着冲在最前面，却怕黑，也怕深水。她习惯把不安藏在热闹里。",moments:{
1:"伊芙琳把一颗魁地奇训练用的旧球抛给你：「接住！交朋友最好的方式就是先一起摔一跤！」她笑得很大声，直到你问起她为什么从不靠近黑湖，她才把目光移开。",
3:"一次傍晚训练后，她坦白自己小时候曾在湖边落水。她不想让队友知道这件事，因为她害怕别人把她当成胆小鬼。你没有嘲笑她，只陪她坐到天色变暗。",
5:"学院选拔赛前，她的手腕受了伤，却仍想上场。你帮她重新整理训练计划，她第一次愿意把队长的位置交给别人一会儿。",
8:"她收到家里寄来的信，父亲希望她把魁地奇当成唯一目标。伊芙琳第一次认真思考：她想成为的究竟是家人期待的球员，还是自己喜欢的那个人。",
9:"决赛前夜，她邀请你到空荡荡的球场。她承认你已经成了她最想分享胜利与失败的人。她没有要求你给出答案，只希望毕业后也能一起看比赛。"},
final:"伊芙琳站在看台顶端，风吹乱了她的头发。她说，自己已经不再害怕一个人面对黑暗，因为你们学会了并肩。"},
{id:"erin",name:"艾琳·韦斯特",house:"格兰芬多",role:"麻瓜出身 · 冷静决斗家",scene:"duelroom",x:710,y:310,unlock:1,color:"#6a536f",hair:"#29252a",hairStyle:"short",desc:"逻辑清晰、行动果断。她不喜欢别人替她解释出身，更相信练习和实力。",moments:{
1:"艾琳在决斗俱乐部纠正了你的握杖姿势：「魔杖不是靠喊得大声就会听话。」她说话直接，却主动留下来陪你练习。",
3:"有人拿她的麻瓜家庭开玩笑。她表面毫不在意，课后却独自在空教室练到手指发抖。她告诉你，她最讨厌别人把她的努力归结为运气。",
5:"她带你研究一套防御反制，发现两个人配合能弥补各自的弱点。她开始把你当作真正的决斗搭档。",
8:"她收到麻瓜家人的来信，发现自己一直在两种世界之间解释自己。你陪她准备一场公开演示，让她用自己的方式讲述魔法。",
9:"她在校内决斗赛结束后把备用护腕交给你：「我不擅长说感谢。但如果下一场还要上场，我希望你在我旁边。」"},
final:"艾琳终于放下了总要证明自己的习惯。她告诉你，和你在一起时，她不必每次都赢，也依然值得被珍惜。"},
{id:"selena",name:"赛琳娜·弗利",house:"拉文克劳",role:"毒舌星象天才",scene:"library",x:690,y:280,unlock:1,color:"#344b7d",hair:"#4d3d58",hairStyle:"long",desc:"擅长星象与推演，嘴上刻薄，实际很在意别人是否认真听她说话。",moments:{
1:"赛琳娜看着你在星图上画错的轨迹，毫不客气地指出问题。她本以为你会生气，却发现你认真追问她为什么这么判断，于是把星图推到你面前。",
3:"她连续几晚守在天文观测记录旁，试图证明某颗星并不存在。你发现她把所有失败的计算都藏了起来，她第一次承认自己也会害怕出错。",
5:"你们共同观测到一段不属于任何星座的微弱光带。赛琳娜没有急着发表结论，而是把署名留给两个人。",
8:"她的预测被学院公开质疑。你帮她整理原始观测数据，她终于明白，承认不确定并不等于放弃严谨。",
9:"她邀请你在塔楼看一次黎明前的星空，说那是她最喜欢的时刻。她把一张亲手绘制的双人星图交给你。"},
final:"赛琳娜说，她曾以为所有关系都能被计算。你让她明白，有些未来不需要提前算出答案。"},
{id:"phoebe",name:"菲比·克洛弗",house:"拉文克劳",role:"爆炸头发明家",scene:"greenhouse",x:720,y:350,unlock:1,color:"#a35c42",hair:"#d2a04b",hairStyle:"curly",desc:"脑洞大、动手能力强，发明常常伴随爆炸。她希望别人喜欢她的作品，而不只是觉得她有趣。",moments:{
1:"菲比的自动浇水装置把半间温室淋成了雨林。她尴尬地笑着问你要不要帮她把零件捡回来，你发现她已经准备了三种改良方案。",
3:"她把一只会记笔记的机械甲虫藏在袖口里。她坦白自己害怕作品失败后，大家就不再愿意和她一起玩。",
5:"你们一起修好一台失控的魔法收音机。菲比第一次把发明的核心图纸交给别人保管，因为她相信你不会嘲笑那些尚未完成的想法。",
8:"学院展览要求她做出安全、稳定的作品。她差点放弃自己的奇思妙想，你帮她把大胆设计拆成可以验证的小步骤。",
9:"她带你看一间堆满失败原型的秘密工作间，说这些失败如今都像朋友一样陪着她。她为你做了一枚能记录星光的胸针。"},
final:"菲比把一枚不再爆炸的星光装置别在你衣襟上。她说，最好的发明不是完美机器，而是能让人一起创造的伙伴。"},
{id:"vera",name:"维拉·林奇",house:"拉文克劳",role:"冷静学者 · 神秘事务司志向",scene:"library",x:340,y:390,unlock:2,color:"#536b8a",hair:"#342d2a",hairStyle:"long",desc:"理性克制，热衷研究古代魔法。她习惯把情绪写进笔记，却不擅长亲口表达。",moments:{
1:"维拉发现你在查阅旧校史，便递来一份她整理的目录。她提醒你不要只相信正式记录，因为有些档案的空白比文字更重要。",
3:"她向你展示一份被删改的校史副本，承认自己一直害怕研究走得太远，会伤害身边的人。",
5:"你们在图书馆找到一段关于创始人仪式的边注。维拉第一次在研究报告上写下自己的疑问，而不是只抄录权威结论。",
8:"她收到神秘事务司的实习回信，却发现那份工作要求她放弃独立判断。她开始重新考虑自己真正想研究的是什么。",
9:"她邀请你一起整理所有星穹资料，并把最重要的原始笔记交给你。她说，信任不是把答案交出去，而是允许别人参与提问。"},
final:"维拉决定不再把人生交给一份职位说明。她想继续研究未知，也想让你成为她未来计划的一部分。"},
{id:"hannah",name:"汉娜·米勒",house:"赫奇帕奇",role:"讨好型甜点师 · 黑暗料理",scene:"common",x:270,y:350,unlock:1,color:"#b58a3c",hair:"#a56b38",hairStyle:"curly",desc:"温柔热心，总担心别人不开心。她做的甜点味道古怪，却藏着真诚。",moments:{
1:"汉娜端来一盘颜色可疑的饼干，紧张地问你是不是太甜了。你没有勉强自己全部吃完，而是认真告诉她哪一部分可以改进，她反而松了口气。",
3:"她为了帮所有人准备活动，把自己的时间排得满满当当。你发现她已经很久没有做自己喜欢的事，便陪她拒绝了一次不合理的请求。",
5:"汉娜尝试做出第一份真正成功的蜂蜜蛋糕。她没有立刻分给所有人，而是先留下一块给自己，笑着说这次想记住自己的努力。",
8:"她发现朋友们习惯把杂事都交给她。你陪她组织一次分工明确的学院茶会，她终于学会在温柔之外也表达自己的界限。",
9:"她邀请你试吃一份新配方，味道终于不再像坩埚。她说自己想学会照顾别人，也学会让别人照顾自己。"},
final:"汉娜把一份写着你名字的食谱交给你。她说以后无论去哪里，都想和你一起做一顿不必讨好任何人的晚餐。"},
{id:"nora",name:"诺拉·芬奇",house:"赫奇帕奇",role:"温柔坚韧 · 治疗师",scene:"greenhouse",x:280,y:390,unlock:1,color:"#719477",hair:"#4d3027",hairStyle:"long",desc:"擅长照料植物与治疗咒，外表温柔，遇到真正重要的事却十分坚定。",moments:{
1:"诺拉在温室替一株受伤的魔法植物包扎。她说，治疗不是让伤口立刻消失，而是给它恢复的机会。",
3:"一次决斗训练后，有学生不愿承认自己受伤。诺拉坚持让对方接受治疗，也第一次向你讲起她为何选择这条道路。",
5:"她发现自己总把别人的痛苦放在第一位。你陪她练习一套更复杂的治疗咒，让她明白照顾自己也是责任。",
8:"她被邀请协助校医务室，却遇到资源不足的难题。你们一起整理草药和应急方案，她的坚韧终于得到教授认可。",
9:"诺拉在温室种下了一株新的月光草，说它会在漫长的夜里发光。她希望未来无论遇到什么，都能和你一起找到继续前行的办法。"},
final:"诺拉说，治愈不是替别人承担全部伤痛，而是陪伴对方重新站起来。她希望你们能一直这样并肩。"},
{id:"violet",name:"维奥莱特·卡文迪许",house:"斯莱特林",role:"傲娇纯血千金 · 秘密漫画迷",scene:"common",x:710,y:250,unlock:1,color:"#315c4b",hair:"#6b4c35",hairStyle:"long",desc:"举止骄傲，背负家族联姻压力。私下收藏麻瓜漫画和唱片，害怕被家族发现。",moments:{
1:"维奥莱特嫌弃你把书拿反了，却在你离开时悄悄把一本麻瓜漫画塞进书包。她警告你不准告诉任何人。",
3:"她的家族来信要求她参加一场安排好的社交晚宴。她嘴上说毫不在意，却把那张邀请函折了又折。",
5:"你们在空教室听一张旧唱片。她坦白自己并不讨厌家族，只是讨厌别人替她决定未来。",
8:"家族开始安排她的婚约对象。维奥莱特第一次公开拒绝，并承担了随之而来的冷遇。你没有替她做决定，只站在她身边。",
9:"她把最珍贵的一本漫画交给你保管，说那是她第一次允许别人看见自己不那么体面的部分。"},
final:"维奥莱特决定亲自选择自己的道路。她说，若未来仍能与你分享那些不被家族理解的小秘密，那就已经很珍贵。"},
{id:"serina",name:"瑟琳娜·沙菲克",house:"斯莱特林",role:"家族改革者 · 政治博弈",scene:"courtyard",x:700,y:250,unlock:2,color:"#24463d",hair:"#171b20",hairStyle:"long",desc:"出身古老家族，擅长谈判与布局。她希望改变家族规则，而不是简单逃离。",moments:{
1:"瑟琳娜在庭院与几位纯血学生交谈，三句话便让争执平息。她注意到你在旁边听着，问你是否愿意说出自己的判断。",
3:"她告诉你，家族改革远比推翻一条规矩困难。她必须先弄清谁会因此失去利益，也要承认自己同样享有旧制度的好处。",
5:"你们一起整理一份学生互助提案。瑟琳娜发现自己不必每次都独自承担谈判，她开始把你视作可信赖的盟友。",
8:"家族长辈要求她撤回提案。她选择公开承担责任，同时邀请不同学院的学生加入讨论。",
9:"她把一封尚未寄出的家书交给你看。那封信没有请求原谅，只写下她愿意为自己的选择承担后果。"},
final:"瑟琳娜决定继续推动家族改变，但不再把所有情绪藏在谈判桌后。她邀请你与她一起规划真正属于自己的未来。"},
{id:"chloe",name:"克洛伊·德拉库尔",house:"布斯巴顿",role:"布斯巴顿交流生 · 优雅决斗者",scene:"hogsmeade",x:680,y:360,unlock:3,color:"#547fa0",hair:"#d2b47c",hairStyle:"long",desc:"来自布斯巴顿的交流生，优雅自信，却因远离故乡而偶尔感到孤独。",moments:{
1:"克洛伊在霍格莫德尝试点一杯本地饮料，却把菜单上的几个词念错。你没有笑她，而是教她正确读法，她便邀请你交换两校的咒语笔记。",
3:"她收到故乡寄来的舞会照片，忽然意识到自己错过了许多朋友的成长。你陪她写回信，她开始把霍格沃茨也当作一段真实生活。",
5:"交流生展示赛上，她的法术被误解为炫技。你帮她解释咒式背后的训练传统，她也开始尊重本地学生的不同做法。",
8:"返校日期临近，克洛伊不确定自己是否应该申请延长交流。她坦白自己不想只留下漂亮的告别照片。",
9:"她把一枚布斯巴顿校徽别针送给你，说无论她回到哪里，你们都不会只是彼此旅途中的过客。"},
final:"克洛伊决定把未来的选择留给自己。她说距离并不会替人决定关系，真正重要的是双方是否愿意继续写下去。"},
{id:"gwen",name:"格温·马科托",house:"格兰芬多",role:"严厉级长 · 学生会主席",scene:"staircase",x:680,y:310,unlock:4,color:"#6e4a40",hair:"#2c2525",hairStyle:"short",desc:"纪律严明、要求极高。她看似不近人情，实际上一直在替学生承担责任。",moments:{
1:"格温在夜间巡查时拦住你，严肃地问你为什么还在走廊。她发现你不是故意违纪后，给了你一次解释的机会。",
3:"她连续几晚处理学生纠纷，自己却忘了吃晚饭。你把一份热茶放到巡查桌上，她第一次没有立刻赶你走。",
5:"她承认自己害怕失职，所以总把规矩抓得很紧。你陪她设计一套更公平的学生反馈流程。",
8:"学生会内部出现意见分歧，有人认为她只会下命令。你帮她组织公开讨论，她终于愿意把部分决定权交给其他学生。",
9:"她把级长徽章暂时放在桌上，说自己也需要休息。她邀请你在毕业前一起完成最后一次巡查。"},
final:"格温摘下徽章后，终于允许自己以普通学生的身份谈论未来。她说，你让她知道责任之外也可以有自己的生活。"},
{id:"ophelia",name:"奥菲莉娅·林奇",house:"拉文克劳",role:"背负预言 · 占卜少女",scene:"corridor",x:690,y:420,unlock:5,color:"#76608e",hair:"#d1c4d7",hairStyle:"long",desc:"总梦见不完整的星空与断裂的钟声。她害怕自己的预言会成为别人的枷锁。",moments:{
1:"奥菲莉娅在走廊记录梦境，写到一半突然停笔。她说梦里总有六道光，却从未看清第七道是什么。",
3:"她梦见一座沉入黑湖的塔，醒来后不敢再靠近水边。你告诉她梦境不是命令，她第一次愿意把预言本给别人看。",
5:"她的预言被一位来访者断章取义，导致学生们恐慌。你陪她核对梦境细节，她发现未来并不是只能被动等待。",
8:"她看见星穹核心崩裂的幻象，认为自己注定要牺牲。你们一起寻找预言的原始语境，发现那句话其实有另一种解释。",
9:"她终于亲手撕掉那页写着「命定」的预言。她说未来仍然未知，而未知正是她第一次真正拥有的自由。"},
final:"奥菲莉娅看见星空重新连成完整图案。她说预言没有替你们决定结局，你们终于可以自己选择下一步。"}
];
const RANK_LINES={
2:"你们开始记住彼此的小习惯。下一次见面时，对话不再只是礼貌寒暄。",
4:"一次小小的误会让你们学会坦白。关系并非永远顺利，但愿意解释本身就是进步。",
6:"你们一起完成了一件只有彼此配合才能做到的事。对方开始把重要决定告诉你。",
7:"你们的相处不再需要刻意寻找话题。安静地待在一起，也变成一种舒服的陪伴。"
};
function characterRank(c){
  const v=S.relations[c.id]||0;
  // Rank 1在初次相识时即可触发；Rank 10保留给六年级后的最终羁绊。
  return Math.min(9,Math.max(1,Math.ceil(v/10)));
}
function addCharacterNpcs(){
  if(!S||!S.house)return;
  const ID=(typeof window.HWIdentity!=="undefined")?window.HWIdentity:null;
  CHARACTERS.forEach(c=>{
    if(yearNumber()<c.unlock||NPCS.some(n=>n.id==="bond_"+c.id))return;
    /* 地点与档案共用统一身份表：公共休息室只给同院角色，异院角色落到庭院 */
    let scene=c.scene,x=c.x,y=c.y;
    if(ID&&typeof ID.homeOf==="function"){
      scene=ID.homeOf(c.id)||c.scene;
      const pos=ID.homePos&&ID.homePos(c.id);
      if(pos){x=pos.x;y=pos.y}
    }
    NPCS.push({id:"bond_"+c.id,name:c.name,scene:scene,x:x,y:y,color:c.color,hair:c.hair,hairStyle:c.hairStyle,friend:false});
  });
}
function characterEventText(c,rank){
  if(c.moments[rank])return c.moments[rank];
  return c.name+"与你分享了最近的烦恼。你没有急着给出答案，而是认真听完。"+(RANK_LINES[rank]||"你们都意识到，这段关系已经成为校园生活中重要的一部分。");
}
function talkToCharacter(id){
  stateReady();
  const c=CHARACTERS.find(x=>x.id===id);if(!c)return;
  if(yearNumber()<c.unlock){showModal("还未相识","<p class='lead'>"+c.name+"将在"+c.unlock+"年级来到你的生活中。</p>");return;}
  if(S.period>=4||periodDone()){
    showModal("今天的时间不够了","<p class='lead'>你已经安排了这个时段。换一个空闲时段再来找"+c.name+"吧。</p>");return;
  }
  if(S.flags.bondTalks[id]===S.day){
    showModal(c.name,"<p class='lead'>你们今天已经认真聊过了。她说：「明天再见吧，今天还有别的事等着你。」</p>");return;
  }
  const introduced=!!S.flags.bondIntroduced[id];
  const before=introduced?characterRank(c):0;
  S.flags.bondTalks[id]=S.day;
  S.flags.bondIntroduced[id]=true;
  const old=S.relations[id]||0;
  S.relations[id]=Math.min(100,old+10);
  const after=characterRank(c);
  const gained=!introduced||after>before;
  const eventRank=introduced?after:1;
  const story=gained?characterEventText(c,eventRank):"你们聊起课程、朋友和最近发生的小事。临别时，她说下次还想继续这个话题。";
  mod("charm",1);
  addJournal("人物羁绊",c.name+" · "+(gained?"Rank "+after+" · ":"")+story);
  const fx=[["交际","+1"],[c.name,"好感 +10"]];
  // 在弹窗出现前结算时段，避免刷新页面或关闭弹窗绕过时间成本。
  spendTime(1);
  saveGame();renderHUD();
  var dlg="<p class='lead'>"+story+"</p>"+fxHtml(fx)+"<p class='small' style='margin-top:10px'>这段关系需要持续的陪伴；每天认真交流一次，才能逐步解锁更深的个人事件。</p>";
  if(window.HWPages&&typeof window.HWPages.show==="function")window.HWPages.show(c.name+(gained?" · Rank "+eventRank:""),dlg);
  else showModal(c.name+(gained?" · Rank "+eventRank:""),dlg);
}
function openBondCharacter(id){
  stateReady();
  const c=CHARACTERS.find(x=>x.id===id);if(!c)return;
  const v=S.relations[id]||0,rank=S.flags.bondFinals[id]?10:characterRank(c);
  const unlocked=yearNumber()>=c.unlock;
  const finalReady=yearNumber()>=6&&v>=90&&!S.flags.bondFinals[id];
  const finalDone=!!S.flags.bondFinals[id];
  /* 地点按剧情阶段动态计算：分院前显示初遇地点，入学后显示常驻地点。
     绝不能再写死 c.scene——那会让还在对角巷的玩家看到「当前地点：魁地奇球场」。 */
  let place=null;
  try{if(window.HWIdentity&&typeof window.HWIdentity.currentPlace==="function")place=window.HWIdentity.currentPlace(id)}catch(e){HWSoft.warn("bonds-and-saga",e)}
  const placeName=place?place.name:((SCENES[c.scene]&&SCENES[c.scene].name)||c.scene);
  const placeTag=place?(place.before?"初遇地点":"常在地点"):"常在地点";
  let html="<p class='lead'>"+c.name+" · "+c.role+"</p><p class='small'>"+c.desc+"</p><div class='rule'></div>"+
    "<div style='display:flex;justify-content:space-between;font-size:12px'><b>Rank "+rank+" / 10</b><span>"+v+" / 100</span></div>"+
    "<div class='mag-bar' style='height:7px;margin:8px 0 12px'><i style='width:"+v+"%'></i></div>"+
    "<p class='small'>所属："+c.house+" · 相识年级："+c.unlock+"年级 · "+placeTag+"："+placeName+"</p>";
  if(!unlocked)html+="<p class='small' style='margin-top:10px;color:#9a7850'>这位角色将在"+c.unlock+"年级登场。</p>";
  else if(finalDone)html+="<p class='lead' style='margin-top:10px'>最终羁绊已完成："+(S.flags.bondChoices[id]==="romance"?"彼此回应了心意":"选择成为一生挚友")+"</p>";
  else if(finalReady)html+="<div class='rule'></div><p class='lead'>Rank 10 · 最终羁绊事件</p><p class='small'>六年级起，才会认真讨论未来与感情。你可以回应心意，也可以珍惜这份深厚的友情。</p><button class='choice' onclick='finishBond(\""+id+"\",\"romance\")'>♡ 回应她的心意</button><button class='choice' onclick='finishBond(\""+id+"\",\"friend\")'>✦ 珍惜挚友关系</button>";
  else if(yearNumber()<6&&v>=80)html+="<p class='small' style='margin-top:10px;color:#9a7850'>你们已经建立了深厚信任。最终关系选择会在六年级以后开放。</p>";
  else html+="<p class='small' style='margin-top:10px'>下一次见面时继续推进个人事件。人物事件每个自然日最多推进一次。</p>";
  /* 尚未真正相识时，档案只给「可能遇见的地方」提示，不提供一键前往；
     已相识且当天还有空闲时段，才给按路线寻访按钮，避免把档案当成任意传送门。 */
  const met=!!(S.flags.bondIntroduced[id]||S.flags["met_"+id]||v>0);
  if(unlocked&&!finalDone&&met){
    if(place&&place.isShop)html+="<p class='small' style='margin-top:10px;color:#9a7850'>线索："+place.guide+"</p>";
    html+="<button class='btn sm' style='margin-top:12px' onclick='travelToCharacter(\""+id+"\")'>按路线去找她 →</button>";
  }else if(unlocked&&place){
    html+="<p class='small' style='margin-top:10px;color:#9a7850'>你们还没有正式相识。听说在「"+place.name+"」能遇见她——在那边主动搭话，才算真正认识。</p>";
  }
  if(window.HWCharacterLore&&window.HWCharacterLore.profileHtml)html+=window.HWCharacterLore.profileHtml(id);
  showModal("人物档案",html);
}
function openBondBook(){
  stateReady();
  let html="<p class='lead'>十二段不同的人生，十二种靠近彼此的方式。关系不会凭空增长，需要你安排时间、主动见面，并了解她们真正重视的事。</p><div class='rule'></div>";
  html+="<div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:9px'>";
  CHARACTERS.forEach(c=>{
    const v=S.relations[c.id]||0,rank=characterRank(c),locked=yearNumber()<c.unlock;
    html+="<div style='border:1px solid var(--line);border-left:3px solid "+(locked?"#8b806e":"#b8892b")+";padding:10px;background:rgba(255,255,255,.24);border-radius:3px'>"+
      "<div style='font-size:13px;color:var(--ink)'><b>"+c.name+"</b></div><div class='small' style='margin:3px 0 7px'>"+c.role+"</div>"+
      "<div class='mag-bar'><i style='width:"+v+"%'></i></div><div class='small' style='margin:5px 0 8px'>"+(locked?"第"+c.unlock+"年级登场":"Rank "+rank+" · 好感 "+v+"/100")+"</div>"+
      "<button class='btn sm ghost' onclick='openBondCharacter(\""+c.id+"\")'>"+(locked?"查看人物":"查看羁绊")+"</button></div>";
  });
  html+="</div><div class='rule'></div><p class='small'>说明：一年级至五年级以友情、信任和共同成长为主；六年级起才开放明确的告白与关系选择，不包含成人化或性化描写。</p>";
  showModal("人物羁绊 · 12条路线",html);
}
function travelToCharacter(id){
  const c=CHARACTERS.find(x=>x.id===id);if(!c)return;
  if(yearNumber()<c.unlock){toast("还未到相识的年级");return}
  /* 档案不是传送门：只有真正认识的人才能按路线寻访。初遇靠在场景里主动搭话。 */
  const met=!!(S.flags.bondIntroduced[id]||S.flags["met_"+id]||(S.relations[id]||0)>0);
  if(!met){toast("你们还没有正式相识 · 先去可能遇见的地方主动搭话");return}
  /* 严重 bug 修复：过去这里直接 changeScene(c.scene) 一步瞬移到未解锁地点
     （例：一年级还在对角巷就跳到魁地奇球场）。现改为——
     1) 用统一身份表算出角色此刻真正所在的场景；2) 走正常路线系统逐站前往。 */
  let place=null;
  try{if(window.HWIdentity&&typeof window.HWIdentity.currentPlace==="function")place=window.HWIdentity.currentPlace(id)}catch(e){HWSoft.warn("bonds-and-saga",e)}
  const target=(place&&place.scene)||c.scene;
  const via=(place&&place.via)||target;           /* 店铺要先到对角巷枢纽 */
  const isShop=!!(place&&place.isShop);
  const guide=(place&&place.guide)||("沿路线前往「"+((SCENES[target]&&SCENES[target].name)||target)+"」找她");
  /* 目标场景若尚未开放（存档差异/剧情未解锁），不瞬移，明确提示 */
  if(typeof SCENES!=="undefined"&&!SCENES[target]){
    showModal("还去不了","<p class='lead'>"+c.name+"现在所在的地方还没开放。先按剧情推进，稍后再来找她。</p>");return;
  }
  closeModal();
  /* 已在目标场景：不必移动 */
  if(S.scene===target){toast(c.name+"就在这里 · 靠近按 E 交谈");return}
  /* 店铺：已经在对角巷就提示点招牌进店；否则先沿路线走到对角巷，绝不直接进店 */
  if(isShop){
    if(S.scene==="diagon"){toast("在对角巷点「"+((SCENES[target]&&SCENES[target].name)||target)+"」招牌进店找她");return}
    if(window.HWWorldExpansion&&typeof window.HWWorldExpansion.travel==="function"){
      window.HWWorldExpansion.travel("diagon");return;
    }
    toast("先回对角巷，再进店找她");return;
  }
  /* 城堡/列车场景：交给探索地图的 travel，按 route 逐站、花时段、未开放则提示，绝不一步跳到终点 */
  if(window.HWWorldExpansion&&typeof window.HWWorldExpansion.travel==="function"){
    window.HWWorldExpansion.travel(via);return;
  }
  const rp=(typeof route==="function")?route(S.scene||"hall",via):null;
  if(!rp||rp.length<2){toast("现在走不过去 · 先按剧情推进");return}
  const next=rp[1],nm=(SCENES[next]&&SCENES[next].name)||next;
  showModal("去找"+c.name,"<p class='lead'>"+guide+"。路线："+rp.slice(1).map(x=>(SCENES[x]&&SCENES[x].name)||x).join(" → ")+"</p><p class='small'>一次走一站，也会花掉一个时段。</p><button class='choice' onclick='changeScene(\""+next+"\");if(typeof spendTime===\"function\")spendTime()'>先去「"+nm+"」</button>");
}
function canFinishBond(id,choice){
  const c=CHARACTERS.find(x=>x.id===id);
  return !!(c&&(choice==="romance"||choice==="friend")&&yearNumber()>=6&&
    (S.relations[id]||0)>=90&&!S.flags.bondFinals[id]&&S.period<4&&!periodDone());
}
function finishBond(id,choice){
  stateReady();
  const c=CHARACTERS.find(x=>x.id===id);if(!c)return;
  if(!canFinishBond(id,choice)){
    if(yearNumber()<6||(S.relations[id]||0)<90)return;
    if(S.period>=4||periodDone())showModal("时间不够","<p class='lead'>找一个还空闲的时段，再认真完成这次谈话吧。</p>");
    return;
  }
  S.flags.bondFinals[id]=true;S.flags.bondChoices[id]=choice;
  const text=choice==="romance"?
    c.final+"你们没有急着许诺遥远的未来，只是认真地回应了此刻的心意。":
    c.final+"你们决定以挚友的身份继续同行，珍惜彼此给予的信任。";
  addJournal("最终羁绊",c.name+"："+(choice==="romance"?"回应心意":"成为挚友"));
  spendTime(1);saveGame();renderHUD();
  showModal("Rank 10 · "+c.name,"<p class='lead'>"+text+"</p><p class='small'>这份关系已经成为你七年校园生活的一部分。</p>");
}
window.openBondBook=openBondBook;
window.openBondCharacter=openBondCharacter;
window.travelToCharacter=travelToCharacter;
window.finishBond=finishBond;
const oldNpcTalk=window.npcTalk;
HWHooks.chain("npcTalk",function(id){
  if(id&&id.indexOf("bond_")===0){talkToCharacter(id.slice(5));return;}
  return oldNpcTalk(id);
},"bondSagaTalk");

const SAGA=[
{year:1,id:"y1a",kind:"A线",title:"哭泣的银墨画像 & 钟楼异变",relic:null,text:"城堡东翼走廊的古画渗出冰冷银墨，深夜的石像与盔甲开始无意识列队巡逻，连钟楼齿轮都出现倒转失控。新生小队在宵禁后夜游探查，发现一位几百年前因建筑事故被封进画中的学徒残影。修复钟楼、解开画像执念后，你们赢得第一份学院荣誉。"},
{year:1,id:"y1b",kind:"B线",title:"第一枚信物 · 狮心铜钥",relic:"狮心铜钥",clue:"lion_key",stat:"courage",threshold:10,text:"钟楼表盘的暗格在齿轮恢复后弹开，里面静静躺着第一枚信物【狮心铜钥】。钥匙表面刻着一头仰首的狮子，齿间留着一句话：「勇气不是不害怕，而是仍然选择前进。」它是六枚创始人信物中的第一枚。"},
{year:2,id:"y2a",kind:"A线",title:"禁林边缘的无声雾潮",relic:null,text:"第二学年，禁林边缘出现了没有声音的雾潮。鸟鸣、脚步声和咒语都会在雾里消失。温室助教私下要求小精灵大量采集危险植物，并试图把非法禁药混入课程材料。你发现雾潮并非自然现象，而是星穹核心的魔力正在失衡。"},
{year:2,id:"y2b",kind:"B线",title:"第二枚信物 · 獾纹银叶",relic:"獾纹银叶",clue:"badger_leaf",stat:"knowledge",threshold:18,text:"在温室最深处，一株从未登记的银叶植物长在古老石盆里。它的根须缠着一枚獾纹银叶。你必须辨认出真正的药性，避开助教留下的伪造标签。银叶在你掌心舒展开来，映出一段被抹去的地下水路。"},
{year:3,id:"y3a",kind:"A线",title:"霍格莫德的记忆黑市",relic:null,text:"三年级的霍格莫德出现了秘密交易：有人收购学生的记忆，再把片段制成可以出售的幻象。与此同时，一名逃犯的影子在村庄外围反复出现。你追查交易名单，发现买家正在寻找创始人信物，并用记忆碎片拼出通往星穹核心的地图。"},
{year:3,id:"y3b",kind:"B线",title:"第三枚信物 · 秘道星盘残片",relic:"秘道星盘残片",clue:"star_chart",stat:"insight",threshold:22,text:"记忆黑市的地下室里，一张星盘被拆成许多残片。它并不指向天空，而是指向城堡中会移动的秘密通道。你将残片按星象重新排列，找到第三枚信物。星盘上出现了一条此前从未存在的路线：黑湖底部。"},
{year:4,id:"y4a",kind:"A线",title:"四院锦标赛与古塔迷阵",relic:null,text:"四院锦标赛让城堡重新热闹起来，但魁地奇比赛中出现了不自然的诅咒，几支队伍的扫帚同时失控。圣诞舞会前夕，古塔的楼梯开始不断改变方向。你在舞会与比赛之间追查施咒者，发现有人试图用学院间的竞争掩盖对信物的搜寻。"},
{year:4,id:"y4b",kind:"B线",title:"第四枚信物 · 鹰羽棱镜",relic:"鹰羽棱镜",clue:"eagle_prism",stat:"magic",threshold:28,text:"古塔迷阵的顶层有一面被四种学院颜色照亮的棱镜。它会把错误的答案投射成真实出口。你必须辨认四道光的顺序，才能让棱镜显露出鹰羽纹章。第四枚信物到手时，你看见星穹核心的光已经开始闪烁。"},
{year:5,id:"y5a",kind:"A线",title:"O.W.L.s与魔法部调查官",relic:null,text:"O.W.L.s考试临近，魔法部调查官却以安全检查为名进入学校。地下决斗社也在此时秘密扩张，成员声称自己是在训练对抗未知威胁。你发现调查官在寻找有求必应屋，并试图将有关星穹核心的资料带离城堡。"},
{year:5,id:"y5b",kind:"B线",title:"第五枚信物 · 时之沙漏",relic:"时之沙漏",clue:"time_hourglass",stat:"knowledge",threshold:34,text:"有求必应屋深处出现一只倒转的沙漏。它让房间里的时间不断重复同一分钟。你需要从重复的细节中找出唯一变化的沙粒，才能取出第五枚信物。沙漏停下时，房间墙壁上浮现出六位创始人后裔的名字，其中一个被墨水刻意涂黑。"},
{year:6,id:"y6a",kind:"A线",title:"地牢密室与黑湖水下遗迹",relic:null,text:"第六学年，地牢深处的纯血密室被重新打开。戏剧节排演期间，一段古老台词意外唤醒了封存的咒式；黑湖底部也出现了与星盘相同的光纹。你和伙伴潜入水下遗迹，发现星穹核心并不是武器，而是维持城堡魔法平衡的古老枢纽。"},
{year:6,id:"y6b",kind:"B线",title:"第六枚信物 · 蛇纹秘匙",relic:"蛇纹秘匙",clue:"serpent_key",stat:"insight",threshold:40,text:"黑湖水下遗迹的门锁没有钥匙孔，只有一条不断变化的蛇纹。你需要理解密室留下的记忆，才能让蛇纹停止移动。第六枚信物终于集齐，六件信物在一起时显现出星穹核心的完整坐标。你也发现，核心正在逐渐老化。"},
{year:7,id:"y7a",kind:"A线",title:"N.E.W.T.s与黑市首脑",relic:null,text:"N.E.W.T.s考试与毕业准备同时进行，记忆黑市的首脑却带着一名校内叛徒潜入城堡。对方已经掌握六枚信物的坐标，准备在毕业典礼前夺走星穹核心。你必须在考试、伙伴和最终调查之间分配时间，查明叛徒为何相信核心可以满足任何愿望。"},
{year:7,id:"y7b",kind:"终章",title:"四巨头星穹枢纽 · 最终试炼",relic:null,final:true,text:"星穹核心位于城堡最深处，四位创始人的魔法投影守在枢纽周围。六枚信物依次点亮，核心向你展示七年来所有选择的回声。黑市首脑想用核心改写记忆，让自己永远不被遗忘；校内叛徒则相信这能抹去家族的旧罪。你必须决定如何处理这份力量。"}
];
function sagaStageDone(id){return !!(S.flags.sagaStages&&S.flags.sagaStages[id]);}
function sagaCanStart(index){
  const st=SAGA[index];
  if(!st||index<0||index>=SAGA.length||yearNumber()<st.year||sagaStageDone(st.id))return false;
  if((st.id==="y1a"||st.id==="y1b")&&!S.flags.year1SilverInkDone)return false;
  if(index>0&&!sagaStageDone(SAGA[index-1].id))return false;
  if(st.final&&(S.flags.relics||[]).length<6)return false;
  return true;
}
function openSagaBook(){
  stateReady();
  const relics=S.flags.relics||[];
  let html="<p class='lead'>《星穹核心与六枚创始人信物》</p><p class='small'>四位创始人在建校时创造了星穹核心，用它维持城堡魔法的平衡。为了防止力量被滥用，他们把开启核心的钥匙拆成六枚信物。如今核心正在老化，校外势力也开始寻找它。</p>"+
  "<div class='rule'></div><div style='display:flex;justify-content:space-between;font-size:11px'><b>创始人信物</b><span>"+relics.length+" / 6</span></div><div style='display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:8px 0 12px'>";
  ["狮心铜钥","獾纹银叶","秘道星盘残片","鹰羽棱镜","时之沙漏","蛇纹秘匙"].forEach((r,i)=>{
    const got=relics.indexOf(r)>=0;
    html+="<div style='padding:8px 5px;text-align:center;border:1px solid "+(got?"#b8892b":"var(--line)")+";background:"+(got?"rgba(201,162,39,.12)":"rgba(0,0,0,.025)")+";font-size:10px;color:"+(got?"var(--ink)":"var(--ink2)")+"'>"+(got?"✦ ":"◇ ")+r+"</div>";
  });
  html+="</div><div class='rule'></div>";
  SAGA.forEach((st,i)=>{
    const done=sagaStageDone(st.id),can=sagaCanStart(i);
    const locked=yearNumber()<st.year&&!done;
    html+="<div style='padding:9px 0;border-bottom:1px dashed var(--line)'><div class='small' style='color:var(--gold)'>"+st.year+"年级 · "+st.kind+" · "+(done?"已完成":locked?"尚未开放":"待调查")+"</div><div style='font-size:13px;margin:3px 0;color:var(--ink)'><b>"+st.title+"</b></div>";
    if(done)html+="<div class='small'>已写入调查档案。</div>";
    else if(can)html+="<button class='btn sm' onclick='advanceSaga("+i+")'>开始调查 →</button>";
    else if(locked)html+="<div class='small'>升入"+st.year+"年级后开放。</div>";
    else if(st.id==="y1a"||st.id==="y1b")html+="<div class='small'>请先完成「年度主线：哭泣的银墨画像与钟楼异变」。</div>";
    else if(st.final)html+="<div class='small'>需要先集齐六枚信物。</div>";
    else html+="<div class='small'>完成前一段调查后开放。</div>";
    html+="</div>";
  });
  html+="<div class='rule'></div><p class='small'>原有《没有署名的日记》继续保留。它记录的是你最初发现异常的经过；星穹主线则会逐年解释异常背后的真正原因。</p>";
  if(S.flags.sagaEnding)html+="<p class='lead'>最终结局："+(S.flags.sagaEnding==="restore"?"修复星穹核心":"封存星穹核心")+"</p>";
  showModal("七年主线 · 星穹核心",html);
}
function sagaStatCheck(st){
  const labels={courage:"胆识",knowledge:"学识",insight:"洞察",magic:"魔咒"};
  if(!st||!st.stat)return {label:"",value:0,threshold:0,strong:false};
  const value=(S.stats[st.stat]||0)+(S.stats.insight||0)*.25;
  return {label:labels[st.stat]||st.stat,value:value,threshold:st.threshold||0,strong:value>=(st.threshold||0)};
}
function advanceSaga(index){
  stateReady();
  const st=SAGA[index];
  if(!sagaCanStart(index)){showModal("调查尚未开放","<p class='lead'>需要先完成前一段调查，并达到对应年级。最终试炼还需要集齐全部六枚创始人信物。</p>");return;}
  if(S.period>=4||periodDone()){showModal("时间不够","<p class='lead'>这项调查需要一个完整的行动时段。请在今天尚未安排的时段继续。</p>");return;}
  if(st.final){
    const text=st.text+"<br><br><b>你要如何处理星穹核心？</b><br><button class='choice' onclick='finishSagaEnding(\"restore\")'>修复核心 · 让它继续守护城堡</button><button class='choice' onclick='finishSagaEnding(\"seal\")'>封存核心 · 让任何人都无法再使用</button>";
    showModal(st.title,"<p class='lead'>"+text+"</p>");
    return;
  }
  let text=st.text;
  const statCheck=sagaStatCheck(st);
  const stat=statCheck.label;
  const variation=st.stat?(Math.floor(Math.random()*5)-2):0;
  const total=statCheck.value+variation;
  const strong=!st.stat||total>=statCheck.threshold;
  const checkLine=st.stat?"<div class='rule'></div><p><b>能力检定："+stat+"</b></p><p>基础能力 "+statCheck.value.toFixed(1)+"　检定波动 "+(variation>=0?"+":"")+variation+"　= <b>"+total.toFixed(1)+" / DC "+statCheck.threshold+"</b></p><p style='font-weight:bold;color:"+(strong?"#39734a":"#9b3b31")+"'>"+(strong?"检定成功":"检定失败")+"</p>":"";
  if(st.relic&&!strong){
    S.flags.sagaAttempts=S.flags.sagaAttempts||{};
    S.flags.sagaAttempts[st.id]=(Number(S.flags.sagaAttempts[st.id])||0)+1;
    S.stats.energy=Math.max(0,(Number(S.stats.energy)||0)-2);
    const failText="你尝试破解机关，但当前能力还不足以稳定完成。信物没有被取走，调查进度也没有推进。你可以先上课、训练或寻找伙伴帮助，再回来重试。";
    addJournal("星穹检定",st.title+"："+failText+"（"+stat+" "+total.toFixed(1)+" / DC "+statCheck.threshold+"）");
    spendTime(1);saveGame();renderHUD();
    showModal(st.title,"<p class='lead'>"+failText+"</p>"+checkLine+"<p class='small'>本次消耗一个行动时段，体力 -2。失败不会永久锁死事件，也不会扣除信物。</p>");
    return;
  }
  if(st.relic){
    text+="<br><br>你通过了"+stat+"检定，找到了机关的正确解法。";
    S.flags.relics=S.flags.relics||[];
    if(!S.flags.relics.includes(st.relic))S.flags.relics.push(st.relic);
    S.items=S.items||[];
    if(S.items.indexOf(st.relic)<0)S.items.push(st.relic);
    if(st.clue&&!S.clues.includes(st.clue))addClue(st.clue,true);
  }
  S.flags.sagaStages[st.id]=true;
  const reward=st.relic?[["学识","+4"],["洞察","+3"],["学院分","+8"]]:[["学识","+3"],["交际","+2"],["学院分","+5"]];
  applyFx(reward);
  addJournal("星穹调查",st.year+"年级 · "+st.title+(st.relic?" · 获得「"+st.relic+"」":""));
  spendTime(1);
  saveGame();renderHUD();
  showModal(st.title,"<p class='lead'>"+text+"</p>"+checkLine+(st.relic?"<p class='lead' style='color:var(--gold)'>✦ 获得创始人信物："+st.relic+"</p>":"")+fxHtml(reward));
}
Object.assign(CLUES,{
 lion_key:{n:"狮心铜钥",how:"完成第一学年的钟楼调查"},
 badger_leaf:{n:"獾纹银叶",how:"在第二学年的温室雾潮中取得"},
 star_chart:{n:"秘道星盘残片",how:"追查第三学年的记忆黑市"},
 eagle_prism:{n:"鹰羽棱镜",how:"破解第四学年的古塔迷阵"},
 time_hourglass:{n:"时之沙漏",how:"探索第五学年的有求必应屋"},
 serpent_key:{n:"蛇纹秘匙",how:"进入第六学年的黑湖水下遗迹"}
});
function canFinishSagaEnding(choice){
  return !!((choice==="restore"||choice==="seal")&&yearNumber()>=7&&
    sagaCanStart(SAGA.length-1)&&!S.flags.sagaEnding&&S.period<4&&!periodDone());
}
function finishSagaEnding(choice){
  stateReady();
  if(!canFinishSagaEnding(choice)){
    if((S.flags.relics||[]).length<6||!sagaStageDone("y7a"))showModal("最终试炼尚未完成","<p class='lead'>需要进入第七学年、完成前面的全部调查，并集齐六枚创始人信物，才能决定星穹核心的命运。</p>");
    else if(S.period>=4||periodDone())showModal("时间不够","<p class='lead'>请在今天尚未安排的时段完成最终选择。</p>");
    return;
  }
  S.flags.sagaStages.y7b=true;
  S.flags.sagaEnding=choice;
  S.flags.graduated=true;
  const bond=CHARACTERS.filter(c=>S.flags.bondFinals[c.id]);
  const route=bond.length?bond.map(c=>c.name+"（"+(S.flags.bondChoices[c.id]==="romance"?"心意相通":"挚友")+"）").join("、"):"你与一路同行的伙伴们";
  const text=choice==="restore"?
   "你没有让星穹核心成为任何人的愿望机器。你与伙伴们修复了它的裂痕，让六枚信物重新成为平衡的锁。城堡的灯火恢复稳定，魔法不再吞噬记忆。":
   "你们将六枚信物放回枢纽，亲手封存了星穹核心。它不再能被任何人开启，城堡失去了一部分古老力量，却终于不必再依赖一件可能被滥用的奇迹。";
  addJournal("毕业终章",text+" 共同走到最后的人："+route+"。");
  spendTime(1);saveGame();renderHUD();
  showModal("毕业 · 星穹核心的结局","<p class='lead'>"+text+"</p><p class='small'>七年的课程、调查、友情与选择，最终构成了属于你的结局。</p><p class='small' style='margin-top:10px'>与你共同走到最后的人： "+route+"</p>");
}
window.openSagaBook=openSagaBook;
window.advanceSaga=advanceSaga;
window.finishSagaEnding=finishSagaEnding;

const oldRenderHUD=window.renderHUD;
HWHooks.chain("renderHUD",function(){
  if(S)stateReady();
  oldRenderHUD();
  if(!S||!$("sideBox"))return;
  addCharacterNpcs();
  const relics=(S.flags.relics||[]).length;
  const bondCount=CHARACTERS.filter(c=>S.flags.bondFinals[c.id]).length;
  const panel=document.createElement("div");
  panel.className="hw-social-saga";
  panel.innerHTML="<div class='hw-social-title'>♡ 人物羁绊 · "+CHARACTERS.length+"位角色</div>"+
    "<div class='hw-social-line'>已完成最终羁绊 "+bondCount+" / 12</div>"+
    "<button onclick='openBondBook()'>查看人物关系与个人事件 →</button>"+
    "<div class='hw-social-title' style='margin-top:12px'>✦ 星穹核心调查</div>"+
    "<div class='hw-social-line'>创始人信物 "+relics+" / 6 · "+(S.flags.sagaEnding?"最终结局已完成":"七年主线进行中")+"</div>"+
    "<button onclick='openSagaBook()'>查看七年主线与调查进度 →</button>";
  $("sideBox").appendChild(panel);
},"bondSagaHUD");
const oldCheckStory=window.checkStory;
window.checkStory=function(){
  oldCheckStory();
  if(!S)return;
  stateReady();
  const y=yearNumber();
  const available=SAGA.find(st=>st.year<=y&&!sagaStageDone(st.id)&&sagaCanStart(SAGA.indexOf(st)));
  if(available&&!S.flags.sagaHinted){
    S.flags.sagaHinted=true;
    toast("✦ 星穹调查有新进展 · "+available.title);
  }
};

const style=document.createElement("style");
style.textContent=
".hw-social-saga{margin-top:14px;padding:12px;border:1px solid rgba(201,162,39,.32);background:linear-gradient(145deg,rgba(201,162,39,.09),rgba(10,15,28,.3));border-radius:4px}"+
".hw-social-title{font-size:11px;letter-spacing:1.5px;color:#d7b85e;margin-bottom:5px}"+
".hw-social-line{font-size:10px;color:#b7ab8d;margin:4px 0 8px}"+
".hw-social-saga button{width:100%;padding:7px 8px;margin:3px 0;background:rgba(201,162,39,.1);border:1px solid rgba(201,162,39,.35);color:#ead9b1;font:11px Georgia,serif;cursor:pointer;border-radius:3px}"+
".hw-social-saga button:hover{background:rgba(201,162,39,.22)}";
document.head.appendChild(style);

const storyButton=document.querySelector('button[onclick="openStoryBook()"]');
if(storyButton&&!document.getElementById("bondNavButton")){
  const wrap=document.createElement("span");
  wrap.innerHTML=' <button class="btn ghost sm" id="bondNavButton" onclick="openBondBook()">羁绊</button> <button class="btn ghost sm" id="sagaNavButton" onclick="openSagaBook()">星穹主线</button>';
  storyButton.insertAdjacentElement("afterend",wrap);
}
if(S){stateReady();addCharacterNpcs();}
// 移到这里，确保 SAGA / canFinishSagaEnding 等常量和函数都已初始化。
window.__hwSocialSagaTestAPI={
  characters:CHARACTERS,saga:SAGA,stateReady:stateReady,
  characterRank:characterRank,sagaCanStart:sagaCanStart,sagaStatCheck:sagaStatCheck,
  canFinishBond:canFinishBond,canFinishSagaEnding:canFinishSagaEnding,
  addCharacterNpcs:addCharacterNpcs
};
})();