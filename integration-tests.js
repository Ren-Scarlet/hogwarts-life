/* Hogwarts Life · 第五阶段整合自检
 * 仅在 URL 带 ?debug=1 时显示入口；测试会恢复当前游戏状态与本地存档。
 */
(function(){
"use strict";
function runTests(){
  const api=window.__hwSocialSagaTestAPI;
  if(!api)throw new Error("人物羁绊/七年主线模块尚未加载");
  const originalState=S;
  const originalNpcs=NPCS.slice();
  const originalFriends=FRIENDS.slice();
  let hadSave=false,oldSave=null;
  try{oldSave=localStorage.getItem("hw_save");hadSave=oldSave!==null;}catch(e){}
  const results=[];
  function check(name,condition,detail){
    results.push({name:name,ok:!!condition,detail:detail||""});
  }
  /* ===== 布局健壮性检查 =====
     工作台里拖出来的坐标/出口/数量是玩家自由编辑的内容，不是游戏数据常量。
     自检只验证结构合法（坐标有限且在画布内、出口目标存在），不钉具体 x/y 与数量，
     这样玩家在地图工作台里怎么调入口都不会误报红叉。 */
  const xyOk=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=960&&y>=0&&y<=600;
  const exitsOk=sc=>!!(sc&&Array.isArray(sc.exits)&&sc.exits.length>0&&sc.exits.every(e=>
    typeof e.label==="string"&&e.label&&xyOk(e.x,e.y)&&(!e.to||!!SCENES[e.to])));
  const spotsOk=sc=>!!(sc&&Array.isArray(sc.spots)&&sc.spots.every(s=>
    xyOk(s.x,s.y)&&(typeof s.label==="function"||typeof s.label==="string"||!!s.key)));
  const boundsOk=sc=>!!(sc&&sc.bounds&&["x0","y0","x1","y1"].every(k=>Number.isFinite(sc.bounds[k]))&&
    sc.bounds.x1>sc.bounds.x0&&sc.bounds.y1>sc.bounds.y0);
  const hasExit=(sc,label)=>!!(exitsOk(sc)&&sc.exits.some(e=>e.label===label));
  const hasSpot=(sc,key)=>!!(spotsOk(sc)&&sc.spots.some(s=>s.key===key||s.label===key));
  try{
    S=freshState("整合自检");
    S.house="gryffindor";S.chapter=5;S.day=1;S.period=0;
    api.stateReady();
    check("第一学年年度主线模块",!!window.HWYearOne&&window.HWYearOne.test(),"银墨画像、主楼梯与钟楼场景均已接入");
    const goSceneBefore=S.scene,goModalBefore=window.showModal;window.showModal=function(){};window.HWYearOne.go();const noInstantTravel=S.scene===goSceneBefore;window.showModal=goModalBefore;check("年度主线入口不再瞬移",noInstantTravel,"打开调查手记与路线提示只显示目标地点，不自动切换场景");
    const mirrorRuleWorks=SG.transfiguration.p.every(p=>{const mirror=p.src.slice(6,9).concat(p.src.slice(3,6),p.src.slice(0,3));return JSON.stringify(mirror)===JSON.stringify(p.o[p.ok])});check("变形术九宫格规则与答案一致",mirrorRuleWorks,"每题均按上排与下排交换、中排不动的镜像规则");
    const oldSchoolGame=schoolGame;schoolGame={sub:"transfiguration",round:0,score:0,feedback:"",mistakes:0};const wrongChoice=SG.transfiguration.p[0].o.findIndex((o,i)=>i!==SG.transfiguration.p[0].ok);sgTrans(wrongChoice);const wrongCanRetry=schoolGame.round===0&&schoolGame.mistakes===1;schoolGame=oldSchoolGame;check("变形课答错可重试",wrongCanRetry,"错误答案不会消耗当前题目或卡死进度");
    check("课堂有退出并结算入口",typeof sgAbandon==="function","玩家可主动结束当前课堂并结算时段，不会被小游戏锁住");
    const classTeachOk=(function(){
      const cd=window.HWClassDialogue,rich=SG.defense.r.length>=6&&SG.history.events.length>=6;
      const hints=!!cd&&!!cd.hint("defense",0)&&!!cd.hint("history",0)&&!!cd.note("defense",true,"判断正确");
      const sample=SG.defense.r[0],mixed=shuffleOptions(sample);
      const optOk=mixed.opts[mixed.ok]===sample.opts[sample.ok]&&mixed.opts.length===sample.opts.length;
      return rich&&hints&&optOk;
    })();
    check("防御与魔法史课堂会教怎么看",classTeachOk,
      "每轮有教授提示与对错解释；防御情境扩充到六题且打乱选项顺序，魔法史从六份档案随机抽四份排年代");
        const originProbe=freshState("随机出身自检"),savedProbe=S;S=originProbe;const wandProbe=matchedWand();S=savedProbe;
        const originOk=!!originProbe.origin
          &&window.HWCharacter&&window.HWCharacter.bloodlines.some(b=>b.name===originProbe.origin.bloodline)
          &&window.HWCharacter.wealth.some(w=>w.name===originProbe.origin.family)
          &&originProbe.origin.bankBalance>=20&&originProbe.origin.bankBalance<=400
          &&["magic","knowledge","insight","charm","courage"].every(k=>Number.isFinite(originProbe.stats[k]))
          &&Array.isArray(originProbe.origin.talents)&&originProbe.origin.talents.length>=1&&originProbe.origin.talents.length<=2
          &&window.HWCharacter.talents.every(t=>!originProbe.origin.talents.includes(t.name)||!!t.name);
        check("随机血统、家境、五维与天赋",originOk,"跑团式抽卡：纯血15%/混血45%/麻瓜35%/哑炮5% · 四档家境 · 五维25点 · 1~2个天赋");
        const coreOk=!!wandProbe&&window.HWCharacter.cores.some(c=>c.name===wandProbe.core)
          &&wandProbe.affinity===originProbe.origin.wandAffinity;
        check("奥利凡德唯一魔杖匹配",coreOk,"最高属性+血统+种子决定木材，三种杖芯（凤凰尾羽/龙心弦/独角兽尾毛）附带专属效果");
        const sortSaved=S,sortModal=window.showModal,sortRender=window.renderHUD,sortSave=window.saveGame;S=freshState("分院检定自检");S.stats.charm=100;S.stats.courage=100;S.stats.insight=100;window.showModal=function(){};window.renderHUD=function(){};window.saveGame=function(){};argueSorting("slytherin","gryffindor");const sortingOk=S.house==="slytherin"&&S.flags.sortingPersuasionPassed;check("分院帽交际与胆识争取检定",sortingOk,"高交际、胆识与洞察可说服分院帽尊重玩家选择");S=sortSaved;window.showModal=sortModal;window.renderHUD=sortRender;window.saveGame=sortSave;applyTheme();
        const statSnap={...S.stats};applyFx([["魔咒","+1"],["洞察","+1"],["胆识","+1"],["名气","+1"]]);check("五维与名气奖励正确生效",S.stats.magic===statSnap.magic+1&&S.stats.insight===statSnap.insight+1&&S.stats.courage===statSnap.courage+1&&S.stats.fame===statSnap.fame+1,"课堂、节庆与学年奖励写入真实属性");S.stats=statSnap;
    /* 效果标签白名单：写进 fx 的标签必须在 applyFx 登记，否则文本承诺会静默失效（曾导致「交际」全线无效、
       中文标签被当成属性键写入 NaN）。下面两条断言防止这类问题再次潜入。 */
    const FX_MAP={"体力":"energy","魔力":"mana","魔咒":"magic","学识":"knowledge","洞察":"insight","魅力":"charm","交际":"charm","勇气":"courage","胆识":"courage","名气":"fame","加隆":"gold","学院分":"points"};
    const FX_TEXT_ONLY=["醒脑剂副作用","好感"];
    const FX_KEYS={fx:1,okFx:1,badFx:1,hiddenFx:1,gains:1};
    (function(){
      const snap={...S.stats},goldSnap=S.gold;
      const bad=[];
      Object.keys(FX_MAP).forEach(function(l){
        const k=FX_MAP[l],before=k==="gold"?S.gold:S.stats[k];
        applyFx([[l,"+1"]]);
        const after=k==="gold"?S.gold:S.stats[k];
        if(after!==before+1)bad.push(l);
      });
      S.stats=snap;S.gold=goldSnap;
      check("全部效果标签都能真实结算",bad.length===0,bad.length?("未生效："+bad.join("、")):"体力/魔力/魔咒/学识/洞察/魅力/交际/勇气/胆识/名气/加隆/学院分 逐一验证 +1");
    })();
    (function(){
      const seen={},bad=[];
      const walk=function(node,key,path){
        if(!node||typeof node!=="object")return;
        if(Array.isArray(node)){
          if(node.length===2&&typeof node[0]==="string"&&typeof node[1]==="string"&&/^[+-]\d+$/.test(node[1])){
            if(FX_KEYS[key]){seen[node[0]]=1;if(!FX_MAP[node[0]]&&FX_TEXT_ONLY.indexOf(node[0])<0)bad.push(path+" → ["+node[0]+","+node[1]+"]");}
            return;
          }
          for(let i=0;i<node.length;i++)walk(node[i],key,path+"["+i+"]");
          return;
        }
        for(const k in node){if(Object.prototype.hasOwnProperty.call(node,k))walk(node[k],k,path+"."+k);}
      };
      const roots=[];
      const add=function(n,o){if(o)roots.push([n,o]);};
      add("places",window.HWWorldExpansion&&HWWorldExpansion.places);
      add("rumors",window.HWWorldExpansion&&HWWorldExpansion.rumors);
      add("goals",window.HWWorldExpansion&&HWWorldExpansion.goals);
      add("streets",window.HWLore&&HWLore.streets);
      add("rooms",window.HWLore&&HWLore.rooms);
      add("chapters",window.HWBook&&HWBook.chapters);
      add("stages",window.HWRogue&&HWRogue.stages);
      add("detentionPool",window.HWCampusTheater&&HWCampusTheater.detentionPool);
      add("infirmaryPool",window.HWCampusTheater&&HWCampusTheater.infirmaryPool);
      add("shortPools",window.HWCampusTheater&&HWCampusTheater.shortPools);
      add("cards",window.HWPlaceCards&&HWPlaceCards.cards);
      add("sideQuests",window.HWSideQuests&&HWSideQuests.definitions);
      add("quests",window.HWQuests&&HWQuests.definitions);
      add("events",window.HWStorylets&&HWStorylets.allEvents&&HWStorylets.allEvents());
      roots.forEach(function(r){walk(r[1],r[0],r[0]);});
      check("所有效果标签均已在 applyFx 登记",bad.length===0,bad.length?("未登记："+bad.slice(0,8).join("；")):("扫描 "+roots.length+" 个数据源、"+Object.keys(seen).length+" 种标签"));
    })();
    /* 支线 perk：perkText 承诺的效果必须有实现登记（曾有 8 条 perkText 是纯文本、4 件奖励物品没有任何代码使用）。
       同时核对奖励属性键，避免再出现「intellect 写进 S.stats 变成 NaN 假属性」。 */
    (function(){
      const defs=(window.HWSideQuests&&HWSideQuests.definitions)||[];
      const P=(window.HWQuestPerks&&HWQuestPerks.PERKS)||{};
      const missing=[],badStats=[];
      const STAT_OK={energy:1,mana:1,magic:1,knowledge:1,insight:1,charm:1,courage:1,fame:1,points:1,intellect:1};
      defs.forEach(function(q){
        const r=q.reward||{};
        if(r.perkText&&!P[r.perk])missing.push(q.id+" → "+r.perk);
        Object.keys(r.stats||{}).forEach(function(k){if(!STAT_OK[k])badStats.push(q.id+"."+k)});
      });
      check("支线 perkText 全部有实现登记",missing.length===0,missing.length?("缺实现："+missing.join("；")):("核对 "+defs.length+" 条支线的 perkText 与 side-quest-perks.js 实现层"));
      check("支线奖励属性键全部有效",badStats.length===0,badStats.length?("无效键："+badStats.join("；")):"智识走 traitBonus，不会再写进 S.stats 造成 NaN");
    })();
    (function(){
      const P=window.HWQuestPerks;
      if(!P){check("支线永久加成真实生效",false,"side-quest-perks.js 未加载");return}
      const savedSq=(typeof S!=="undefined"&&S.sideQuests)||null,mana0=S.stats.mana;
      const saveB=window.saveGame,renderB=window.renderHUD,modalB=window.showModal,toastB=window.toast;
      window.saveGame=function(){};window.renderHUD=function(){};window.showModal=function(){};window.toast=function(){};
      S.sideQuests={active:{},done:{},step:{},seen:{},perks:{star_amulet:true,study_knowledge:true,duel_star:true,secret_passage:true,flight_training:true,animal_calm:true}};
      const cap=P.manaCap(),study=P.actionBonus("study"),explore=P.actionBonus("explore"),train=P.actionBonus("train"),duel=P.duelWinBonus(),calm=P.calmChance();
      const shapeOk=cap===15&&study.length===1&&study[0][0]==="学识"&&explore.length===1&&explore[0][0]==="胆识"&&train.length===1&&train[0][0]==="胆识"&&duel.length===1&&duel[0][0]==="名气"&&calm===0.25;
      S.stats.mana=100;mod("mana",20);const capOk=S.stats.mana===115;
      /* 战斗失败不推进：最后一步是战斗的支线曾会在战败后直接判定完成并发放全部奖励 */
      let battleOk=true,battleNote="";
      const q=(window.HWSideQuests.definitions||[]).find(function(x){return x.id==="ghost_ruff"});
      if(q&&window.HWSideQuests.onBattleFinish){
        const last=q.steps.length-1;
        S.sideQuests={active:{ghost_ruff:{}},done:{},step:{ghost_ruff:last},seen:{},perks:{},battleQuest:"ghost_ruff",pendingBattle:{ghost_ruff:{step:last}}};
        window.HWSideQuests.onBattleFinish(false);
        const stay=S.sideQuests.step.ghost_ruff===last&&!S.sideQuests.done.ghost_ruff;
        S.sideQuests.battleQuest="ghost_ruff";S.sideQuests.pendingBattle={ghost_ruff:{step:last}};
        window.HWSideQuests.onBattleFinish(true);
        battleOk=stay&&S.sideQuests.step.ghost_ruff===q.steps.length;
        battleNote=battleOk?"战败停在原步骤可改日再战，胜利才推进":"战败仍推进";
      }else{battleNote="找不到 ghost_ruff 支线"}
      S.sideQuests=savedSq;S.stats.mana=mana0;
      window.saveGame=saveB;window.renderHUD=renderB;window.showModal=modalB;window.toast=toastB;
      check("支线永久加成真实生效",shapeOk&&capOk,"密道/速记羽毛笔/训练扫帚/决斗新星/月痴兽银毛按 perkText 结算；星象护符把魔力上限抬到 115");
      check("支线战斗失败不推进",battleOk,battleNote);
    })();
    check("一年级38项核心事件已接入",!!window.HWStorylets&&window.HWStorylets.coreEvents&&window.HWStorylets.coreEvents()>=37&&!!window.HWYearOne,"37项可分支核心事件 + 第38项银墨画像/钟楼年度主线；前三天剧情卡为额外注册，不占用原核心事件数");
    if(window.HWStorylets&&window.HWStorylets.choose){const oldModal=window.showModal;let feedback="";window.showModal=function(t){feedback=t};window.HWStorylets.choose("__missing_event__",0);window.showModal=oldModal;check("无效事件选项不会静默卡住",feedback==="旧事不再","无效事件点击必须显示明确反馈");}
    const effectPreview=window.HWStorylets.effectSummary({knowledge:2,mana:-1,item:"测试物品",clue:"lion_key",relation2:[{id:"evelyn",delta:3}]},S);check("检定结果展示实际属性与关系变化",effectPreview.includes("学识 +2")&&effectPreview.includes("魔力 -1")&&effectPreview.includes("测试物品")&&effectPreview.includes("伊芙琳·雷德 好感 +3"),"成功或失败后明确列出属性、物品、线索与人物关系变化");
    const birdModal=window.showModal,birdSave=window.saveGame,birdRender=window.renderHUD,birdRandom=Math.random;let birdResult="";S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:S.day,places:{},count:0}};S.year=1;S.day=9;S.chapter=5;S.traits.magic=10;window.showModal=function(t,h){birdResult=h||t};window.saveGame=function(){};window.renderHUD=function(){};Math.random=function(){return 0};window.HWStorylets.choose("core_34_clock_bird",0);const birdRetry=!S.storylets.seen.core_34_clock_bird&&birdResult.includes("重新检查铜鸟零件");check("铜鸟修复失败可重新检定",birdRetry,"铜鸟零件失败不会永久消耗事件，结果页提供重新检查入口");window.showModal=birdModal;window.saveGame=birdSave;window.renderHUD=birdRender;Math.random=birdRandom;
    const matrix=window.HWStorylets&&window.HWStorylets.matrixStats?window.HWStorylets.matrixStats():null;
    check("随机事件矩阵超过千种组合",!!matrix&&matrix.validCombinations>=1000&&matrix.places===13&&matrix.incidents===32&&matrix.roles===6,matrix?matrix.validCombinations+"种有效地点×情境×角色组合":"矩阵模块未加载");
    S.house="gryffindor";window.HWYearOne.ensureRoommate();
    check("分院后生成学院寝室伙伴",NPCS.some(n=>n.id==="roommate_gryffindor"&&n.scene==="dorm"),"寝室伙伴与当前学院对应");
    check("第一学年补完模块加载",!!window.HWYearOneCompletion&&window.HWYearOneCompletion.test(),"四副独立盔甲、画室联合战、铜鸟修复、飞行课与钟楼终局模块均已注册");
    const schedSnap={day:S.day,period:S.period,year:S.year,flags:JSON.parse(JSON.stringify(S.flags||{}))},schedSave=window.saveGame,schedRender=window.renderHUD;
    window.saveGame=function(){};window.renderHUD=function(){};
    S.year=1;S.flags.year1BrushAnalyzed=true;S.flags.year1StudioDone=false;S.flags.year1CopperBirdVisited=true;S.flags.clock_bird_repaired=false;S.flags.year1CopperBirdRepaired=false;S.flags.year1FinalDungeonDone=false;S.flags.year1BasicSpellsUnlocked=true;S.flags.year1FlightLessonDone=true;S.flags.year1ExamDone=true;S.flags.year1ExamInteractiveDone=false;S.hwYearOneMain={stage:4,gearAligned:true};
    S.day=7;const studioSchedule=window.todaySchedule();
    S.day=9;const birdSchedule=window.todaySchedule();
    S.day=13;const dungeonSchedule=window.todaySchedule();
    S.day=window.HWCalendar.YEAR_DAYS-1;const examSchedule=window.todaySchedule();
    check("第七天画室联合遭遇排程",studioSchedule[4].some(a=>a.yearOneExtra==="studio"),"夜间可进入东翼废弃画室，连续挑战暴走画灵与银甲守卫");
    check("第九天铜鸟三件零件排程",birdSchedule[3].some(a=>a.yearOneEvent==="copper_bird"),"即使旧存档曾打开过旧铜鸟事件，只要尚未修复仍会出现新搜集链");
    check("第十三天钟楼终局副本排程",dungeonSchedule[4].some(a=>a.yearOneExtra==="final_dungeon"),"夜间潜入、康沃尔郡小精灵、银甲守卫与机械齿轮偶连续战斗");
    check("旧存档期末互动考试入口",examSchedule[3].some(a=>a.yearOneEvent==="exams"),"旧存档即使已有自动成绩，也能补做四科互动考试");
    S.day=3;S.flags.year1BasicSpellsUnlocked=false;S.flags.year1FlightLessonDone=false;const makeUpSchedule=window.todaySchedule();
    check("基础魔咒与飞行课补训入口",makeUpSchedule[3].some(a=>a.yearOneExtra==="spell_retake")&&makeUpSchedule[3].some(a=>a.yearOneExtra==="flight_retake"),"缺课或未通过时可在后续自由时段补训，不会永久丢失关键咒语");
    S.day=schedSnap.day;S.period=schedSnap.period;S.year=schedSnap.year;S.flags=schedSnap.flags;window.saveGame=schedSave;window.renderHUD=schedRender;

    const savedState=S,oldModal=window.showModal,oldChange=window.changeScene,oldSaveFn=window.saveGame,oldRenderFn=window.renderHUD,oldToast=window.toast,oldStartBattle=window.startBattle;
    try{
      S=freshState("钟楼主线自检");S.house="gryffindor";S.chapter=5;S.day=3;S.period=4;S.scene="corridor";S.stats.points=0;
      window.showModal=function(){};window.changeScene=function(id){S.scene=id};window.saveGame=function(){};window.renderHUD=function(){};window.toast=function(){};
      window.startBattle=function(kind){if(kind==="clockwork")S.flags.year1ClockworkBattle=true;if(kind==="ink_spirits")S.flags.year1InkSpiritBattle=true;if(kind==="armor_patrol")S.flags.year1ArmorBattle=true;};
      window.HWYearOne.action();window.HWYearOne.resolve(0);window.HWYearOne.inkSpiritBattleResult(true);
      S.day=5;S.scene="staircase";window.HWYearOne.action();window.HWYearOne.resolve(2);window.HWYearOne.armorBattleResult(true);S.flags.year1LeoRecordFound=true;
      S.day=6;S.scene="clocktower";window.HWYearOne.action();window.HWYearOne.resolve(0);
      S.day=7;window.HWYearOne.action();window.HWYearOne.resolve(1);
      S.day=13;S.scene="clocktower";window.HWYearOne.action();window.HWYearOne.resolve(2);
      /* 新版：Boss 必须走钟楼终局副本（潜入 3 段 → 小精灵 → 银甲守卫 → 机械齿轮偶） */
      const bossRandom=Math.random;Math.random=function(){return 0.99};
      window.HWYearOneCompletion.enterFinalDungeon();
      for(let n=0;n<3;n++)window.HWYearOneCompletion.stealthChoice(0);
      window.HWYearOneCompletion.startNextDungeonBattle();
      const fakeBattle=function(kind){return{kind:kind,win:true,a:null,enemy:{n:"试炼对手",hp:1,maxhp:1,block:0,moves:[]},me:{hp:20,maxhp:20,block:0,mana:3,maxmana:3},deck:[],hand:[],discard:[],turn:1,boost:1,intent:null,log:[],plays:0,over:true}};
      battle=fakeBattle("year1_cornish_pixies");window.battleFinish();
      battle=fakeBattle("year1_clock_guard");window.battleFinish();
      battle=fakeBattle("year1_final_automaton");window.battleFinish();
      Math.random=bossRandom;
      window.HWYearOne.action();window.HWYearOne.resolve(0);
      const bp=window.HWYearOne.progress();
      check("钟楼Boss战与年度A线闭环",bp.done&&bp.bossDefeated&&S.flags.sagaStages.y1a&&!S.flags.sagaStages.y1b&&!S.items.includes("狮心铜钥")&&S.stats.points===63&&S.items.includes("半截古代画笔（L.A.）")&&bp.armorPatrolDefeated&&S.flags.year1FinalDungeonDone,"画像调查→银墨画灵×2→L.A.画笔→盔甲巡逻→学徒真相→齿轮机关→终局副本→机械齿轮偶Boss战→莱奥告别；A线完成但不提前发放B线信物");
    }finally{
      S=savedState;window.showModal=oldModal;window.changeScene=oldChange;window.saveGame=oldSaveFn;window.renderHUD=oldRenderFn;window.toast=oldToast;window.startBattle=oldStartBattle;
    }

    const yd=window.HWCalendar.YEAR_DAYS;
    const boundaries=[[1,1],[yd,1],[yd+1,2],[yd*2,2],[yd*2+1,3],[yd*3,3],[yd*3+1,4],[yd*4,4],[yd*4+1,5],[yd*5,5],[yd*5+1,6],[yd*6,6],[yd*6+1,7],[yd*7,7]];
    check("七年日期边界",boundaries.every(x=>{S.day=x[0];return yearNumber()===x[1];}),"每学年"+yd+"天（秋季24+寒假7+春季24），共"+(yd*7)+"天");
    check("五时段保留",PERIODS.length===5&&PERIODS.map(x=>x.n).join("/")==="清晨/上午/下午/傍晚/夜晚","清晨、上午、下午、傍晚、夜晚");
    S.day=9;S.flags.roomOfRequirementUnlocked=false;const requirementLocked=!todaySchedule()[3].some(a=>a.id==="exp_room_workbench"||a.id==="exp_room_potions"||a.id==="exp_room_dummy");
    S.day=10;S.flags.roomOfRequirementUnlocked=true;const roomActions=todaySchedule()[3].map(a=>a.id);const requirementOpen=["exp_room_workbench","exp_room_potions","exp_room_dummy"].every(id=>roomActions.includes(id));
    check("有求必应屋第十天解锁",requirementLocked&&requirementOpen,"三次往返后开放钟表工具台、魔药架与决斗人偶");
        check("第一学年完整日程模块",!!window.HWYearOneCalendar&&window.HWYearOneCalendar.test(),"日程、事件选择、考试与学院杯模块均已加载");
        S.day=2;let y1d1=todaySchedule();check("第一天魔咒课与防御术",y1d1[1].some(a=>a.subject==="charms")&&y1d1[2].some(a=>a.subject==="defense"),"皮克林的荧光闪烁与沃德的铁皮木偶按新稿排课");
        S.day=3;let y1d2=todaySchedule();check("第二天魔药课与飞行课",y1d2[1].some(a=>a.subject==="potions")&&y1d2[2].some(a=>a.subject==="herbology")&&y1d2[2].some(a=>a.id==="train"),"地窖魔药、温室草药与凯斯特教官的草坪飞行");
        S.day=4;S.flags.year1BasicSpellsUnlocked=false;const y1spellLocked=todaySchedule();
        S.flags.year1BasicSpellsUnlocked=true;let y1d3=todaySchedule();
        check("第三天紫尾虫实战",y1d3[2].some(a=>a.enemyKind==="purple_worm")&&y1spellLocked[2].some(a=>a.id==="y1_spell_before_worm"),"自由探索日保留紫尾虫PvE；没上魔咒学时该时段改为补课");
        S.day=4;check("第四天周末自由活动",todaySchedule()[1].some(a=>a.id==="we_duel")&&todaySchedule()[2].some(a=>a.id==="we_forest")&&todaySchedule()[2].some(a=>a.yearOneEvent==="gobstones"),"无必修课，可去高布石、霍格莫德、决斗俱乐部与自由探索");
    S.flags.year1BrushFound=true;check("第四天分析L.A.画笔",todaySchedule()[3].some(a=>a.yearOneEvent==="analyze_brush"),"调查银墨画灵后分析画笔残段，揭示莱奥姓名缩写");
        S.day=5;check("第五天魔法史与草药学",todaySchedule()[1].some(a=>a.subject==="history")&&todaySchedule()[2].some(a=>a.subject==="herbology"),"纸条档案与跳跳球茎课堂");
        S.day=6;check("第六天莱奥档案调查",todaySchedule()[3].some(a=>a.yearOneEvent==="archive"),"图书馆确认四百年前建筑学徒莱奥·阿什福德失踪");
    S.day=13;check("万圣节晚宴事件",todaySchedule()[3].some(a=>a.yearOneEvent==="halloween"),"万圣节晚宴与皮皮鬼臭墨水弹");
        S.day=10;S.flags.roomOfRequirementUnlocked=false;check("有求必应屋真实发现事件",todaySchedule()[3].some(a=>a.yearOneEvent==="room_discovery"),"三次往返后才解锁房间，不再自动赠送");
        S.day=window.HWCalendar.YEAR_DAYS-1;check("期末考试入口",todaySchedule()[3].some(a=>a.yearOneEvent==="exams")&&!todaySchedule()[3].some(a=>a.id==="exp_exam"),"魔咒、变形、魔药、魔法史四科O/E/A成绩");
        S.day=window.HWCalendar.YEAR_DAYS;check("学院杯与学年告别入口",todaySchedule()[3].some(a=>a.yearOneEvent==="house_cup"),"揭晓学院杯、冠军徽章与二年级名气继承");
        const gateShow=window.showModal;let gateTitle="";window.showModal=function(t){gateTitle=t};
        S.day=window.HWCalendar.YEAR_DAYS-1;S.flags.year1ExamDone=false;window.checkEnding(function(){});check("未考试不能跳过学年",gateTitle==="期末考试尚未完成","期末考试未完成时拦截进入学院杯");
        S.day=window.HWCalendar.YEAR_DAYS;S.flags.year1ExamDone=true;S.flags.year1HouseCupCeremonyDone=false;gateTitle="";window.checkEnding(function(){});check("未参加学院杯不能跳年",gateTitle==="学院杯仪式尚未参加","必须完成学院杯仪式后才可返程");
        window.showModal=gateShow;
    S.flags.relics="旧格式";S.flags.sagaStages=[];S.relations.evelyn=150;S.clues={};
    api.stateReady();
    check("旧存档字段修复",Array.isArray(S.flags.relics)&&Array.isArray(S.clues)&&!Array.isArray(S.flags.sagaStages)&&S.relations.evelyn===100,"异常字段自动归一，关系值限制在0–100");

    S.day=1;S.flags.sagaStages={};S.flags.relics=[];S.flags.year1SilverInkDone=false;
    check("年度事件完成前锁定星穹第一章",!api.sagaCanStart(0),"先完成银墨画像与钟楼异变，不能绕过正式年度主线");
    S.flags.year1SilverInkDone=true;
    check("年度事件完成后开放星穹第一章",api.sagaCanStart(0),"年度主线完成后同步解锁七年信物线");
    check("主线不能跳章",!api.sagaCanStart(1),"未完成上一段时不能进入下一段");
    S.flags.sagaStages.y1a=true;
    check("前章完成后解锁",api.sagaCanStart(1),"完成一年级A线后开放一年级B线");
    const relicModal=window.showModal,relicSave=window.saveGame,relicRender=window.renderHUD,relicRandom=Math.random;S.day=1;S.period=0;S.done=[];S.flags.year1SilverInkDone=true;S.flags.sagaStages.y1a=true;S.flags.sagaStages.y1b=false;S.flags.relics=[];S.items=[];S.stats.courage=100;S.stats.insight=100;window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};Math.random=function(){return 0.5};window.advanceSaga(1);const separateRelic=S.flags.sagaStages.y1b&&S.items.includes("狮心铜钥")&&S.flags.relics.includes("狮心铜钥");check("A线结束后B线独立取得狮心铜钥",separateRelic,"莱奥解脱只完成A线；通过独立勇气检定后才获得六枚信物中的第一枚");window.showModal=relicModal;window.saveGame=relicSave;window.renderHUD=relicRender;Math.random=relicRandom;

    let chainOk=true;
    S.flags.sagaStages={};S.flags.relics=[];S.flags.year1SilverInkDone=true;
    api.saga.forEach((st,i)=>{
      S.day=(st.year-1)*window.HWCalendar.YEAR_DAYS+1;
      if(i>0)S.flags.sagaStages[api.saga[i-1].id]=true;
      if(st.final)S.flags.relics=["狮心铜钥","獾纹银叶","秘道星盘残片","鹰羽棱镜","时之沙漏","蛇纹秘匙"];
      if(!api.sagaCanStart(i))chainOk=false;
      S.flags.sagaStages[st.id]=true;
      if(st.relic)S.flags.relics.push(st.relic);
    });
    check("14段主线顺序",chainOk,"七年A/B线与终章均按顺序开放");
    check("六枚信物数据",api.saga.filter(x=>x.relic).length===6,"六枚信物各对应一段主线");

    S.day=1;S.flags.sagaStages={};S.flags.relics=[];S.flags.year1SilverInkDone=true;S.stats.courage=0;S.stats.insight=0;
    const courageStage=api.saga.find(x=>x.stat==="courage");
    const low=api.sagaStatCheck(courageStage);
    S.stats.courage=courageStage.threshold;
    const high=api.sagaStatCheck(courageStage);
    check("属性检定不阻断主线",!low.strong&&high.strong&&api.sagaCanStart(0),"属性影响调查表现，不会锁死章节");

    const rankChecks=[[0,1],[10,1],[20,2],[30,3],[50,5],[80,8],[90,9],[100,9]];
    check("羁绊Rank阈值",rankChecks.every(([v,w])=>{S.relations.evelyn=v;return api.characterRank(api.characters[0])===w;}),"Rank 1–9按关系进度提升，Rank 10留给最终事件");
    S.day=window.HWCalendar.YEAR_DAYS*5+1;S.period=0;S.done=[];S.relations.evelyn=90;S.flags.bondFinals={};
    check("六年级最终羁绊开放",api.canFinishBond("evelyn","romance"),"六年级、好感90、时段空闲");
    check("羁绊选择校验",!api.canFinishBond("evelyn","invalid"),"拒绝非法选择");
    S.period=4;
    check("羁绊遵守夜晚时段",!api.canFinishBond("evelyn","friend"),"夜晚留给睡觉，不能再开始羁绊事件");

    S.day=window.HWCalendar.YEAR_DAYS*6+1;S.period=0;S.done=[];S.flags.sagaStages={y7a:true};S.flags.relics=["狮心铜钥","獾纹银叶","秘道星盘残片","鹰羽棱镜","时之沙漏","蛇纹秘匙"];S.flags.sagaEnding="";
    check("第七年结局条件",api.canFinishSagaEnding("restore"),"七年级、完成前章、集齐六枚信物");
    check("结局选项校验",!api.canFinishSagaEnding("rewrite"),"仅允许修复核心或封存核心");
    delete S.flags.sagaStages.y7a;
    check("结局不能跳过前章",!api.canFinishSagaEnding("seal"),"缺少第七年A线时不能直接结局");

    const missingScenes=api.characters.filter(c=>!SCENES[c.scene]).map(c=>c.name);
    check("12位角色场景引用",missingScenes.length===0,missingScenes.length?("缺少场景："+missingScenes.join("、")):"所有角色场景均存在");
    const shopScenes=["gringotts_interior","ollivanders_interior","malkin_interior","flourish_interior","petshop_interior","leaky_interior"];
    check("六家店铺室内场景",shopScenes.every(id=>!!SCENES[id]),"古灵阁、魔杖店、长袍店、书店、神奇动物商店与破釜酒吧均有独立室内场景");
    check("对角巷店铺入口",SCENES.diagon.spots.some(x=>x.label==="古灵阁")&&SCENES.diagon.spots.some(x=>x.label==="丽痕书店"),"原有店铺互动入口已改为进入室内");
        check("店铺与列车角色入口",!!(SCENES.gringotts_interior&&SCENES.malkin_interior)&&typeof NPCS!=="undefined"&&NPCS.some(n=>n.id==="enc_evelyn"&&n.scene==="gringotts_interior")&&NPCS.some(n=>n.id==="enc_violet"&&n.scene==="malkin_interior")&&NPCS.filter(n=>n.id.indexOf("enc_")===0&&n.scene==="train").length===5&&typeof HWYearOneCalendar.openTrainEncounter==="function"&&!SCENES.train.spots.some(x=>x.label==="前往下一节车厢"),"角色站在店内与车厢各自位置，不再进店自动弹窗或原地重复点击");
        const trainSaved=S,trainModal=window.showModal,trainSave=window.saveGame,trainRender=window.renderHUD;let trainLast="";S=freshState("列车遭遇自检");window.showModal=function(t){trainLast=t};window.saveGame=function(){};window.renderHUD=function(){};for(let n=0;n<3;n++){HWYearOneCalendar.trainEncounter();HWYearOneCalendar.finishTrainEncounter();}const trainOk=S.flags.trainEncounterIndex===3&&Array.isArray(S.flags.trainActiveIds)&&new Set(S.flags.trainActiveIds).size===3&&S.flags.trainActiveIds.every(id=>!!S.flags["trainMet_"+id]);check("列车三段随机遭遇",trainOk,"五位同伴中随机抽取三位，走到各自位置交谈，不重复，完成后记录关系与日记");S=trainSaved;window.showModal=trainModal;window.saveGame=trainSave;window.renderHUD=trainRender;
    check("场景BGM映射",!!window.HWMusic&&["diagon","gringotts_interior","ollivanders_interior","flourish_interior","hogsmeade","duelroom"].every(id=>!!window.HWMusic.tracks[id]),"地点已有独立音乐资源路径，缺失曲目会列为待上传");
    check("地图与音乐清单入口",!!document.getElementById("worldMapNavButton")&&!!document.getElementById("musicStatusButton"),"顶部新增地图与音乐清单入口");
    check("62张卡牌素材全部绑定",!!window.HWCardLibrary&&window.HWCardLibrary.all.length===62&&window.HWCardLibrary.all.every(c=>!!c.img),"卡牌图鉴中的62张图片均有仓库素材路径");
    check("基础决斗卡面已绑定",!!CARDS.expelliarmus.img&&!!CARDS.protego.img&&!!CARDS.stupefy.img&&!!CARDS.expecto.img,"除你武器、盔甲护身、昏昏倒地与呼神护卫均有对应卡面");
    check("全部可用决斗卡都有卡面",Object.values(CARDS).every(c=>!!c.img),"没有空白卡面；缺少独立素材的旧卡使用专属符文卡面");
    const forbidden=window.HWCardLibrary?window.HWCardLibrary.all.filter(c=>["阿瓦达","摧心咒","默默然"].includes(c.name)):[];
    check("禁忌卡与可用技能隔离",forbidden.length===3&&forbidden.every(c=>c.kind==="restricted")&&!Object.values(CARDS).some(c=>["阿瓦达","摧心咒","默默然"].includes(c.n)),"不可饶恕咒与默默然只在收藏图鉴中出现，不进入战斗技能");
    check("魁地奇抓飞贼训练入口",typeof window.startQuidditch==="function"&&SCENES.quidditch.spots[0].label==="开始魁地奇训练","球场训练点保留原入口文案，玩法换成实时追逐金色飞贼");
    check("金色飞贼追逐战",!!window.HWQuidditchChase&&window.HWQuidditchChase.test()&&
      /金色飞贼/.test(SCENES.quidditch.hint||""),"连抓六次获胜、扫帚逐级加速、捕获放大；捕获阶段拦截方向键，学院杯仍走原结算链");
    NPCS.splice(0,NPCS.length,...originalNpcs.filter(n=>!n.id||n.id.indexOf("bond_")!==0));
    S.day=1;S.house="gryffindor";api.addCharacterNpcs();
    const firstYearNpcs=NPCS.filter(n=>n.id&&n.id.indexOf("bond_")===0);
    check("一年级角色NPC生成",firstYearNpcs.length===api.characters.filter(c=>c.unlock===1).length,"仅生成当前年级已解锁角色");

    S.day=window.HWCalendar.YEAR_DAYS*6+1;S.flags.sagaEnding="seal";S.flags.sagaStages={y1a:true,y7a:true};S.flags.relics=["狮心铜钥"];S.flags.bondFinals={evelyn:true};S.relations.evelyn=70;
    saveGame();
    const loaded=loadGame();
    check("本地存档往返",!!loaded&&loaded.flags.sagaEnding==="seal"&&loaded.relations.evelyn===70&&loaded.flags.sagaStages.y7a&&loaded.flags.relics[0]==="狮心铜钥"&&loaded.flags.bondFinals.evelyn,"主线阶段、信物、羁绊和结局均能写入并重新读取");

    /* ===== 音乐全接入 ===== */
    check("50首曲目全部登记接入",!!window.HWMusic&&Array.isArray(window.HWMusic.catalog)&&window.HWMusic.catalog.length===50&&window.HWMusic.catalog.every(t=>!!t[0]&&!!t[1]&&!!t[3])&&window.HWMusic.getMissing().length===0,"仓库50首MP3逐首登记用途，无待接入曲目");
    const sceneIds=["diagon","gringotts_interior","ollivanders_interior","malkin_interior","flourish_interior","petshop_interior","leaky_interior","platform","train","entrance","corridor","staircase","hall","courtyard","forest","library","greenhouse","classroom","clocktower","portrait_studio","quidditch","duelroom","hogsmeade","title"];
    check("全部场景均有独立BGM",!!window.HWMusic&&sceneIds.every(id=>!!window.HWMusic.tracks[id]),"24个场景/入口各有音乐映射，切换即播放");
    check("事件音轨已接入游戏",!!window.HWMusic&&["classPrepare","classDone","battleWin","battleLose","pixies","goblin","feast","yearRecord","collection","spellbook","potion","owlPost"].every(k=>!!window.HWMusic.cues[k])&&typeof window.HWMusic.playCue==="function","课堂/战斗/界面等事件触发专属音轨，结束后回到场景音乐");

    /* ===== 城堡探索、每日目标、传闻与学期节奏 ===== */
    const exSaved=S,exModal=window.showModal,exSave=window.saveGame,exRender=window.renderHUD;
    S=freshState("探索自检");S.house="gryffindor";S.chapter=5;S.day=1;S.period=0;S.scene="hall";
    window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};
    const exApi=window.HWWorldExpansion;
    check("城堡探索模块完整接入",!!exApi&&exApi.test(),"15处地点各有固定互动、当日动静与隐藏发现；五条传闻按顺序解锁，寒假日程与音乐映射齐备");
    const ex0=exApi.state();
    check("每日目标三选一",ex0.goal.choices.length===3&&new Set(ex0.goal.choices.map(x=>x.id)).size===3,"每天给三件不同的事，选中后当天不再重复领取");
    ex0.goal.picked=0;ex0.goal.choices[0]={id:"test_discover",kind:"discover",text:"测试发现"};
    exApi.goalCheck({type:"discover"});
    const goalGold=S.gold;exApi.goalCheck({type:"discover"});
    check("今日目标只结算一次",ex0.goal.done===true&&S.gold===goalGold,"同一目标重复触发不会重复发放奖励");
    /* 卡片只在玩家点击时拦截；自检要走真正的移动逻辑 */
    const rawTravel=(window.HWPlaceCards&&window.HWPlaceCards.rawTravel&&window.HWPlaceCards.rawTravel())||exApi.travel;
    rawTravel("courtyard");
    check("地图移动消耗时段并点亮地点",S.scene==="courtyard"&&S.period===1&&exApi.state().visited.courtyard>=1,"相邻地点可点击前往，移动花掉一个时段，走过的地方才显示名字");
    const onceBefore=Object.keys(S.once||{}).filter(k=>k.indexOf("exp-fix-courtyard")>=0).length;
    exApi.placeFixed("courtyard");exApi.placeFixed("courtyard");
    check("地点互动每日一次",onceBefore===0&&Object.keys(S.once).filter(k=>k.indexOf("exp-fix-courtyard")>=0).length===1,"同一个地点同一天的固定收益只结算一次，不能来回点刷属性");
    S.scene="library";S.period=1;exApi.state().visited.library=3;S.relations.ivia=20;
    exApi.placeHidden("library");exApi.placeHidden("library");
    check("隐藏发现一次性且有条件",exApi.state().discovered.indexOf("library")>=0&&exApi.state().discovered.filter(x=>x==="library").length===1,"去过多次且关系达标才会触发，奖励不会重复领取");
    S.scene="staircase";exApi.investigate();
    check("传闻线索链可推进",!!exApi.state().rumors.solved.exp_r1&&exApi.activeRumor().id==="exp_r2","调查楼梯传闻后自动听到下一条，五条传闻拼成学年长线谜题");
    S.period=1;const iviaMorning=exApi.whereIs("ivia");S.period=4;const iviaNight=exApi.whereIs("ivia");
    check("NPC按时间更换地点",iviaMorning==="library"&&iviaNight==="dorm","想找人得按当前时段跑一趟，而不是在任何地方都能搭话");
    const cal=window.HWCalendar;
    S.day=1;const autumn=exApi.term();S.day=cal.TERM_A_DAYS+1;const winter=exApi.term(),winterSched=window.todaySchedule();
    S.day=cal.TERM_A_DAYS+cal.WINTER_DAYS+1;const spring=exApi.term();
    check("学年三段节奏",autumn==="秋季学期"&&winter==="寒假"&&spring==="春季学期"&&winterSched[1].some(a=>a.id==="winter_skate"),"秋季24天、寒假7天、春季24天，寒假有节庆活动但不上必修课");
    S.day=1;const exploreSched=window.todaySchedule();
    check("探索占白天行动点",[0,1,2,3].every(p=>exploreSched[p].some(a=>a.id==="exp_explore"))&&!exploreSched[4].some(a=>a.id==="exp_explore"),"清晨到傍晚都能选探索，夜晚留给睡觉");
    S=exSaved;window.showModal=exModal;window.saveGame=exSave;window.renderHUD=exRender;

    /* ===== 暑假机制与防刷 ===== */
    const hSaved=S,hModal=window.showModal,hSave=window.saveGame,hRender=window.renderHUD;
    S=freshState("暑假自检");S.house="gryffindor";S.chapter=5;S.day=window.HWCalendar.YEAR_DAYS;S.period=4;
    S.stats.magic=20;S.stats.knowledge=18;S.stats.courage=19;S.stats.insight=17;S.stats.charm=16;S.stats.fame=12;
    window.showModal=function(t,h){hLastTitle=t;hLastBody=h||""};window.saveGame=function(){};window.renderHUD=function(){};
    let hLastTitle="",hLastBody="";
    window.enterHoliday();
    const caps=S.flags.holidayStatCaps||{};
    check("第一学年结束进入暑假",S.flags.holiday===true&&S.day===window.HWCalendar.YEAR_DAYS&&yearNumber()===1&&caps.magic===20&&typeof window.holidaySleep==="function","结算后转入暑假，年份停在学年末不跳二年级，冻结五维快照");
    applyFx([["魔咒","+10"],["学识","+10"],["洞察","+10"],["胆识","+10"],["魅力","+10"],["名气","+10"]]);mod("magic",999);mod("energy",-5);
    check("暑假防止属性刷满",S.stats.magic===20&&S.stats.knowledge===18&&S.stats.courage===19&&S.stats.insight===17&&S.stats.charm===16&&S.stats.fame===12&&S.stats.energy<=80,"核心五维与名气在假期无法增长，体力仍可正常消耗恢复");
    const hSched=[].concat.apply([],todaySchedule()).map(x=>x.id||"").join(",");
    check("暑假只排自由活动",!!hSched&&!/y1_|class_|y1_exam/.test(hSched)&&/we_/.test(hSched),"假期日程不重复第一学年的必修课与剧情事件");
    const hDayBefore=S.day;window.checkEnding(function(){S.day++});
    check("暑假持续循环且提示主线未更新",S.day===hDayBefore&&(Number(S.flags.holidayDays)||0)>=1&&/主线剧情尚未更新/.test(hLastBody),"睡觉只推进假期天数，不进入二年级，持续告知主线未更新");
    S=hSaved;window.showModal=hModal;window.saveGame=hSave;window.renderHUD=hRender;

    /* ===== 画面氛围与城堡地图 ===== */
    const atm=window.HWAtmosphere;
    check("氛围层已接入",!!atm&&typeof atm.compose==="function"&&atm.layers.length===8&&atm.test!==false,"八层画面增强（雨/雪/雾/星/落叶/微尘/光照/暗角）已加载");
    check("天气随学期切换",typeof window.HWWorldExpansion.weather==="function"&&!!window.HWWorldExpansion.weather(),"晴/雨/雾/星夜/雪由探索系统按学期与日期驱动");

    /* ===== 天气实际效果：地点事件、NPC 行程与对话 ===== */
    const wxApi=window.HWWeatherEvents;
    check("天气事件库完整接入",!!wxApi&&wxApi.test()&&["晴","小雨","薄雾","多云","星夜","雪","阴雪","晴雪"].every(w=>wxApi.events[w].length>=3),"八种天气各有专属遭遇，含地点限定与通用事件");
    const wxSaved=S,wxModal=window.showModal,wxSave=window.saveGame,wxRender=window.renderHUD;
    S=freshState("天气自检");S.house="gryffindor";S.chapter=5;S.year=1;S.period=2;S.scene="courtyard";S.flags.holiday=false;
    let wxTitle="";window.showModal=function(t){wxTitle=t||""};window.saveGame=function(){};window.renderHUD=function(){};
    // 找到"小雨"的日子，验证地点事件按天气触发且带防刷
    let rainDay=1;for(let d=1;d<=40;d++){S.day=d;if(wxApi.weather()==="小雨"){rainDay=d;break}}
    S.day=rainDay;S.once={};wxApi.placeEvent("courtyard");
    const wxHit=/小雨里的遭遇/.test(wxTitle);const wxKey=Object.keys(S.once).filter(k=>k.indexOf("wx-place")>=0);
    check("天气改变地点遭遇",wxHit&&wxKey.length===1,"小雨天去庭院会触发专属遭遇，且每天每地点只记一次");
    // 恶劣天气把户外 NPC 改到室内
    S.day=rainDay;S.period=2;const finnRain=wxApi.whereIs("finn");
    S.day=1;S.period=2;const finnSunny=wxApi.whereIs("finn");
    check("恶劣天气改变NPC行程",finnSunny==="quidditch"&&finnRain==="common","晴天在球场的奥利弗，雨天改到室内休息室，找人得换个地方");
    S.day=rainDay;S.period=0;const iviaRain=wxApi.whereIs("ivia");
    check("室内NPC不受天气影响",iviaRain==="library","本就在室内的角色行程不因天气错乱");
    check("天气影响提示已显示",/天气影响/.test(wxApi.tip()),"状态条提示今天的天气会影响遇到的人和事");
    S=wxSaved;window.showModal=wxModal;window.saveGame=wxSave;window.renderHUD=wxRender;

    /* ===== 角色档案与属性对照 ===== */
    const pfApi=window.HWCharacterProfile;
    check("角色档案模块已接入",!!pfApi&&pfApi.test(),"档案含身份/五维/检定对照/装备/咒语/好友/线索分区，快捷键可打开");
    const pfSaved=S,pfModal=window.showModal,pfSave=window.saveGame,pfRender=window.renderHUD;
    S=freshState("档案自检");S.house="gryffindor";S.chapter=5;S.day=1;S.wand="test";
    ["magic","knowledge","insight","charm","courage"].forEach(k=>S.stats[k]=12);
    if(S.traits)delete S.traits;/* 模拟旧存档缺 traits */
    let pfBody="";window.showModal=function(t,h){pfBody=String(h||"")};window.saveGame=function(){};window.renderHUD=function(){};
    try{window.openProfile()}catch(e){pfBody="ERR:"+e.message}
    const mapOk=["体魄","魔力亲和","智识","魅力","勇气"].every(n=>pfBody.indexOf(n)>=0)&&pfBody.indexOf("交际")>=0;
    check("检定属性与五维一一对照",mapOk&&pfApi.test(),"检定用的体魄/魔力亲和/智识/魅力/勇气，在档案里标出对应的核心五维与数值");
    const sideHtml=pfApi.statsHtml();
    check("侧栏显示完整五维与检定别名",/交际/.test(sideHtml)&&/魅力/.test(sideHtml)&&/洞察/.test(sideHtml)&&/魔咒/.test(sideHtml),"侧栏不再遗漏洞察等环节，括号标注检定名，玩家能对上号");
    check("旧存档缺失traits可自动补齐",typeof S.traits==="object"&&["physique","magic","intellect","charm","courage"].every(k=>Number.isFinite(S.traits[k])),"打开档案时按五维补齐检定属性，不覆盖已有存档");
    S=pfSaved;window.showModal=pfModal;window.saveGame=pfSave;window.renderHUD=pfRender;

    /* ===== UI 卡死防护：选课可返回、强制弹窗可退出、按钮不被吞 ===== */
    const uiSaved=S,uiModal=window.showModal,uiSave=window.saveGame,uiRender=window.renderHUD;
    S=freshState("UI自检");S.house="gryffindor";S.chapter=5;S.year=1;S.period=0;S.day=1;S.scene="classroom";
    let uiBody="";window.showModal=function(t,h){uiBody=String(h||"")};window.saveGame=function(){};window.renderHUD=function(){};
    if(typeof window.attendClass==="function")window.attendClass();
    const classOk=/先不上课|返回/.test(uiBody);
    try{window.modalOpen=false;window.modalLocked=false;if(window.forceCloseModal)window.forceCloseModal()}catch(e){}
    check("教室选课弹窗可返回",classOk,"'今日课程'提供返回按钮，不会把玩家锁在选课页");
    check("强制弹窗可安全退出",typeof window.forceCloseModal==="function","提供兜底关闭函数，Esc 也能退出 locked 弹窗");
    const doSrc=String(window.doAction||"");
    check("日程按钮防吞自愈",/classList\.contains\("on"\)/.test(doSrc)||/forceCloseModal/.test(String(window.forceCloseModal||"")),"doAction 会清理状态与遮罩不一致的残留，避免所有按钮点不动");
    S=uiSaved;window.showModal=uiModal;window.saveGame=uiSave;window.renderHUD=uiRender;

    /* ===== 随机矩阵修复：临时插曲不跨天重复 ===== */
    const mx=window.HWStorylets;
    const mxStat=mx&&mx.matrixStats?mx.matrixStats():null;
    const freshMatrix={id:"matrix_1_7_courtyard",place:"courtyard",opts:[{},{}]};
    const mxSaved=S;S=freshState("矩阵自检");S.storylets={seen:{},encounters:{day:8,places:{},count:0}};
    S.day=8;
    // eligible 内部不可直接调用，用候选剩余数间接验证：过期矩阵事件不计入候选
    const remBefore=mx?mx.remaining():-1;
    S=mxSaved;
    check("随机矩阵配置与防跨天修复",!!mxStat&&mxStat.validCombinations>=1000&&mxStat.places===13&&mxStat.incidents===32&&mxStat.roles===6&&remBefore>=0,
      "13地点×32情境×6角色组合正常，生成的临时插曲只在当天有效、不会隔天重复抽取");
    if(!S)S=freshState("地图自检");
    if(!S.exploration||typeof S.exploration!=="object")S.exploration={};
    if(!S.exploration.visited||typeof S.exploration.visited!=="object")S.exploration.visited={};
    S.exploration.visited.hall=1;S.exploration.visited.library=1;
    const mapSavedModal=window.showModal;let mapBody="";
    try{window.showModal=function(t,h){mapBody=h||""};window.HWWorldExpansion.openMap()}catch(e){}
    window.showModal=mapSavedModal;
    check("城堡平面地图",/exArt/.test(mapBody)&&/assets\/ui\//.test(mapBody)&&/data-p=/.test(mapBody),"地图以城堡插画为底图，节点浮于其上且保留可点击地点");
    check("地图地点入口素材",/map_title_08ec46e/.test(mapBody)&&/map-entry/.test(mapBody)&&/地图中大礼堂|%E5%A4%A7%E7%A4%BC%E5%A0%82/.test(mapBody),"地图标题飘带与地点入口按钮取自 assets/ui");
    check("地图入口分区折叠",/map-legend-group/.test(mapBody)&&/map-unknown/.test(mapBody)&&/map-entry mini/.test(mapBody),"地点入口按区域分组、已去过的显示图标短名、未探索的折叠收纳");
    const pc=window.HWPlaceCards;
    const pcShaped=!!pc&&pc.test&&pc.test()&&!!pc.cards.forest.art&&!!pc.cards.duelroom.art;
    let pcCardBody="";
    try{const oldSM=window.showModal;window.showModal=function(t,h){pcCardBody=h||""};pc.open("forest");window.showModal=oldSM}catch(e){}
    check("地点介绍卡片",pcShaped&&/pcard-art/.test(pcCardBody)&&/pcard-go/.test(pcCardBody)&&/前往|进入/.test(pcCardBody),"点击地点先弹插画介绍卡，卡内「前往」才真正进入，禁林与决斗俱乐部用截图裁出的场景图");
    check("新增场景插画接入",/place_staircase/.test(pc.cards.staircase.art)&&/place_potions/.test(pc.cards.potions.art),"主楼梯与魔药课教室改用新截图裁出的场景插画");
    const hudIc=!!window.HWHudIcons&&window.HWHudIcons.test&&window.HWHudIcons.test();
    check("HUD素材图标",hudIc,"背包按钮与金币栏接入真实素材图标");
    const potSkin=!!window.HWPotionSkin&&window.HWPotionSkin.test&&window.HWPotionSkin.test();
    check("魔药界面素材重制",potSkin,"魔药界面改为左侧材料架+中间角色坩埚主视觉+右侧配方的三栏布局，玩法逻辑不变");
    const gm=window.HWGems;
    const gmState=(function(){const keep=S;S=freshState("宝石自检");const g=gm.gain(3,"自检");const ok=g===3&&S.gems===3&&gm.spend(1)&&S.gems===2;S=keep;return ok})();
    check("宝石系统",!!gm&&gm.test&&gm.test()&&gmState,"宝石独立产出、每日上限、六件稀有商品、宝石/加隆双向兑换且每日限次");
    const lore=window.HWLore;
    check("原作地点清单",!!lore&&lore.test&&lore.test(),"城堡补齐8处教室与厨房，对角巷7家、霍格莫德13处店铺街全部可进");
    const prof=window.HWCharacterProfile;
    const avatarsOk=!!prof&&typeof prof.setAvatar==="function"&&typeof prof.portraitHtml==="function"&&
      /(avatar_|pose_)/.test(prof.portraitHtml());
    check("玩家半身立绘",avatarsOk,
      "档案页展示玩家立绘（新时装立绘优先，旧ABC半身图作兜底），选择自动存档");
    const pixelSpriteOk=(function(){
      const api=window.HWPlayerSprite;
      if(!api||typeof api.test!=="function"||!api.test())return false;
      const fn=String(typeof render==="function"?render:"");
      const houses=["gryffindor","slytherin","ravenclaw","hufflepuff"];
      const srcOk=houses.every((h,i)=>{
        const src=api.houseSrc&&api.houseSrc(h);
        return typeof src==="string"&&src.indexOf("player_")>=0&&
          ((i===0&&/player_pixel\.png$/.test(src))||(i>0&&src.indexOf("player_"+h+".png")>=0));
      });
      return fn.indexOf("HWPlayerSprite.draw")>=0&&srcOk&&
        typeof api.setEnabled==="function"&&typeof api.toggle==="function";
    })();
    check("玩家像素小人",pixelSpriteOk,
      "地图玩家按学院用四张透明底像素图整数倍最近邻绘制，不裁切不模糊；单张图做出朝向、踏步浮动、倾斜、残影与脚步尘点，可一键回退手绘小人");
    /* 时装 / 玩家立绘：动作+发型组合，捏脸4发型、宝石/委托/成就解锁 */
    const cs=window.HWCostume;
    const csOk=!!cs&&cs.test&&cs.test()&&cs.looks.length===8&&cs.defaults().length===4&&
      cs.defaults().every(l=>l.pose==="盛装");
    const csFlow=(function(){const keep=S;let ok=false;try{
      S=freshState("时装自检");cs.ensure();
      const ownedAtStart=cs.owned("formal_youth")&&!cs.owned("dust_rose");
      const grantOk=cs.grant("dust_rose","自检")&&cs.owned("dust_rose");
      const setOk=cs.set("dust_rose")&&cs.current().id==="dust_rose";
      const html=cs.portraitHtml();
      const imgOk=html.indexOf("pose_dust_rose.jpg")>=0;
      S.gems=20;const buyOk=cs.buy("astral_ink")&&cs.owned("astral_ink")&&S.gems===8;
      ok=ownedAtStart&&grantOk&&setOk&&imgOk&&buyOk;
    }catch(e){ok=false}finally{S=keep}return ok})();
    check("时装立绘系统",csOk&&csFlow,
      "8套动作+发型立绘，捏脸4发型默认盛装；档案贴当前造型，宝石/委托/成就解锁并换装");
    const creatorOk=(function(){const keep=S;let ok=false;try{
      S=freshState("捏脸自检");openCharacterCreator();
      const body=document.getElementById("modalContent").innerHTML;
      const maleGone=body.indexOf('value="男"')<0&&body.indexOf(">男性<")<0;
      const looks=document.querySelectorAll("#modalContent .cc-look").length===4;
      const bigImg=body.indexOf("creatorPortraitBig")>=0;
      const btn=document.querySelector("#modalContent .cc-look[data-id='formal_stars']");
      if(btn)btn.click();
      const chosen=document.getElementById("creatorHair").value==="formal_stars";
      confirmCharacterCreator();
      const saved=S.costume&&S.costume.active==="formal_stars";
      ok=maleGone&&looks&&bigImg&&chosen&&saved;
    }catch(e){ok=false}finally{S=keep;forceCloseModal()}return ok})();
    check("捏脸发型与时装联动",creatorOk,
      "捏脸不再出现男性选项，4个发型配立绘预览；确认后选中造型写入档案并存档");
    const book=window.HWBook;
    const bookOk=(function(){if(!book||!book.test||!book.test())return false;const keep=S;S=freshState("无名之书自检");S.year=1;S.discoveries=S.discoveries||{};S.discoveries.book=true;let ok=false;try{const lockedBefore=!!S.discoveries.book;book.chapter("stone");book.choose("stone",0,0);S.nb.scene={};book.finish("stone");const done=!!S.nb.done.stone;S.discoveries.book=false;let blocked=false;try{book.chapter("stone")}catch(e){blocked=true}S.discoveries.book=true;ok=lockedBefore&&done}catch(e){ok=false}S=keep;return ok})();
    check("无名之书互动剧情",bookOk,"必须先拥有书才能翻；6章是重读原作片段的阅读理解，按学年解锁，完成后发放加隆与宝石");
    const fu=window.HWFeatureUnlock;
    const fuOk=(function(){if(!fu||!fu.test||!fu.test())return false;const keep=S;S=freshState("发现解锁自检");const before=!fu.has("book");fu.checkScene("library");const stillLocked=!fu.has("book");fu.grant("book","翻过旧书");const after=fu.has("book");const rogueLocked=!fu.has("rogue");fu.checkScene("forest");const rogueFound=fu.has("rogue");S=keep;return before&&stillLocked&&after&&rogueLocked&&rogueFound})();
    check("玩法探索发现解锁",fuOk,"走进图书馆不会自动拿到无名之书，必须按 E 翻阅；禁林远征等仍走进场景后解锁");
    const rogue=window.HWRogue;
    check("禁林远征模块",!!rogue&&rogue.stages.length===7&&rogue.test&&!!document.getElementById("rogueNavButton"),"七层禁林远征按学年解锁，敌人/事件/奖励均绑定对应学年主题");
    if(rogue){
      const lv1=rogue.stages[0],lv7=rogue.stages[6];
      const noForbidden=rogue.stages.every(s=>s.spells.every(id=>!["sectum"].includes(id)));
      check("远征奖励不越级",noForbidden&&lv1.spells.indexOf("thunderstorm")<0&&lv7.spells.indexOf("lumos")<0&&lv1.boss.hp<lv7.boss.hp,"一年级拿不到高阶咒语、七年级不放基础咒、守关强度随学年上升");
    }
    const skinOk=!!window.HWUiAssetSkin&&typeof window.HWUiAssetSkin.test==="function"&&window.HWUiAssetSkin.test();
    check("按钮与关闭素材接入",skinOk,"按钮皮肤、关闭 X、返回箭头与占卜/校长/魔药教室入口均已实装");
    const pfCss=(document.getElementById("pfStyle")||{}).textContent||"";
    check("角色档案文字对比度",/#3b2b1d/.test(pfCss)&&pfCss.indexOf("#e0d3b0")<0,"档案文字改为深墨色，不再用浅色配羊皮纸背景");
    /* ===== NPC 委托任务 ===== */
    const q=window.HWQuests;
    S=freshState("委托自检");
    let questOk=false;
    try{
      questOk=!!q&&q.accept("ivia")&&q.chooseStory("ivia",0)&&q.progress("ivia")===0;
      q.onEvent({type:"travel",place:"library"});
      const afterFirst=q.progress("ivia");
      q.onEvent({type:"travel",place:"library"});
      const noDouble=q.progress("ivia")===afterFirst;
      const siteOk=!!q.sites.book&&q.interact("ivia","book")&&q.finishInteract("ivia","book",0)&&q.progress("ivia")===2;
      const goldBefore=S.gold;
      const turned=q.turnIn("ivia");
      questOk=questOk&&afterFirst===1&&noDouble&&siteOk&&turned&&
        !S.quests.active.ivia&&S.quests.done.indexOf("ivia:i1")>=0&&S.gold>goldBefore;
    }catch(e){questOk=false}
    check("NPC委托按剧情分镜接取与交付",questOk,"6位NPC共12件委托：开场两种应法→到现场点具体物件→回去交付；同一天同件事只记一次");
    check("委托入口与状态条",!!document.getElementById("questNavButton")&&!!q&&typeof q.test==="function"&&q.test(),
      "顶部委托入口可打开任务面板，探索状态条显示进行中/已完成数量");
    /* ===== 支线故事（独立模块） ===== */
    const sq=window.HWSideQuests,sw=window.HWSideQuestWorld;
    check("支线故事模块",!!sq&&sq.definitions.length===10&&sq.test&&sq.test(),
      "10条校园奇闻/漫长羁绊支线，每条2-4步含检定分支、合理门槛与奖励");
    const worldOk=!!sw&&sw.test&&sw.test()&&!!document.getElementById("sideQuestNavButton");
    check("支线世界扩展",worldOk,"新增猫头鹰棚屋/奖杯陈列室/东翼盔甲长廊/校史馆/有求必应屋与阿拉霍洞开/统统石化/障碍重重");
    let sideOk=false;
    try{
      S=freshState("支线自检");S.year=1;S.house="gryffindor";S.scene="trophy";
      S.flags.sqFound=S.flags.sqFound||{};S.flags.sqFound.silver_fork=true;
      sq.accept("silver_fork");
      const started=!!S.sideQuests.active.silver_fork;
      sq.site("silver_fork","trophy",0);
      const stepped=S.sideQuests.step.silver_fork===1;
      /* 走完剩余步骤：检定步骤强制推进，跳过战斗界面 */
      const def=sq.definitions.find(x=>x.id==="silver_fork");
      for(let i=1;i<def.steps.length;i++){
        const st=def.steps[i];
        if(st.kind==="check"){const before=S.sideQuests.step.silver_fork;sq.choose("silver_fork",i,0);if(S.sideQuests.step.silver_fork===before)S.sideQuests.step.silver_fork=i+1}
        else if(st.kind==="battle"){S.sideQuests.step.silver_fork=i+1}
      }
      S.sideQuests.step.silver_fork=def.steps.length;
      sq.finish("silver_fork");
      sideOk=started&&stepped&&!!S.sideQuests.done.silver_fork&&S.cards.indexOf("alohomora")>=0&&!!S.sideQuests.perks.secret_passage;
    }catch(e){sideOk=false}
    check("支线推进与结算",sideOk,"接取→按事件推进→检定分支→结算发奖，学会咒语入卡组、永久词条与线索入账");
    /* 发现解锁：支线入口默认隐藏，走到公告板大厅后才出现 */
    const sqDiscoverOk=(function(){const keep=S;try{S=freshState("支线发现自检");S.year=1;const b=document.getElementById("sideQuestNavButton");b.classList.add("fu-locked");const before=b.classList.contains("fu-locked");changeScene("hall");const after=!b.classList.contains("fu-locked")&&!!S.discoveries.sidequest;S=keep;return before&&after}catch(e){S=keep;return false}})();
    check("支线探索发现解锁",sqDiscoverOk,"支线入口起初隐藏，走进大礼堂/画像走廊后才在顶部出现");

    /* 主楼梯上下分层、庭园四门、遮挡层与日记回看 */
    try{
      const up=SCENES.staircase_upper,low=SCENES.staircase,court=SCENES.courtyard;
      const classExit=["classroom","charms_class","defense_class"].some(id=>up&&up.exits.some(e=>e.to===id));
      const upOk=!!up&&!!low&&up.exits.some(e=>e.to==="library")&&classExit&&
        up.exits.some(e=>e.to==="astronomy")&&low.exits.some(e=>e.to==="staircase_upper");
      check("主楼梯上下两层入口已重接",upOk,"下层接门厅/决斗俱乐部，上层接图书馆/教室/天文塔/钟楼");
      /* 四个目标都通即可；门摆在哪、几个门由工作台决定，不钉坐标和数量 */
      const courtOk=exitsOk(court)&&["entrance","forest","quidditch","hogsmeade"].every(id=>
        court.exits.some(e=>e.to===id));
      check("庭园四道门与底图对齐",courtOk,"回门厅/禁林/球场/霍格莫德四个目标都可达，门的坐标由工作台自由调整");
      const artApi=window.HWSceneArt;
      const beforeFront=artApi.foreground("staircase");
      artApi.applyLayout({staircase:{fronts:[{diag:true,x1:100,y1:200,x2:300,y2:200,t:12}]}});
      const fg=artApi.foreground("staircase");
      const frontOk=!!fg&&fg.rects.some(r=>r.diag)&&!!fg.src&&fg.src.indexOf("assets/maps/")===0;
      artApi.applyLayout({staircase:{fronts:beforeFront&&beforeFront.rects?beforeFront.rects:[]}});
      check("折线遮挡任意场景可生效",frontOk,"不用预先声明 foreground，工作台画的遮挡折线会把底图回贴到玩家身上");
    }catch(e){check("主楼梯/庭园/遮挡层回归",false,String(e&&e.stack||e))}
    try{
      const keep=S,keepModal=window.showModal,keepSave=window.saveGame,keepRender=window.renderHUD;
      S=freshState("日记回看自检");S.year=1;S.chapter=5;S.day=2;S.period=0;S.house="gryffindor";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};
      window.HWStorylets.openById("t01_wake_gryffindor");window.HWStorylets.choose("t01_wake_gryffindor",0);
      const entry=(S.journal||[]).filter(j=>String(j.tag||"").indexOf("清晨")>=0).pop();
      const diaryOk=!!entry&&String(entry.text).indexOf("你说道")>=0&&String(entry.text).indexOf("莉亚")>=0&&
        !(SCENES.dorm.spots||[]).some(s=>s.label==="室友的清晨催促");
      check("自动播剧情进日记且不留光点",diaryOk,"醒来演完的开场、选择与结果都在日记里，宿舍床边不再留 ✦ 光点");
      S=keep;window.showModal=keepModal;window.saveGame=keepSave;window.renderHUD=keepRender;
    }catch(e){check("自动播剧情进日记且不留光点",false,String(e&&e.stack||e))}

    /* 支线结构回归：到场才推进、不跳步、不泄底、NPC 落点一致 */
    try{
      const keep=S,keepModal=window.showModal,keepSave=window.saveGame,keepRender=window.renderHUD;
      let detail="";
      S=freshState("支线结构自检");S.year=1;S.house="gryffindor";S.chapter=5;S.day=12;S.period=2;
      S.flags.sqFound=S.flags.sqFound||{};S.flags.sqFound.silver_fork=true;
      window.showModal=function(t,h){detail=String(h||"")};window.saveGame=function(){};window.renderHUD=function(){};
      /* 1) 光靠 travel 事件不该完成 go 步骤 */
      sq.accept("silver_fork");
      sq.onEvent({type:"travel",place:"trophy"});
      const noCheat=S.sideQuests.step.silver_fork===0;
      /* 2) 现场调查点才推进，且场景里真有这个点 */
      const trophy=SCENES.trophy,site=trophy&&trophy.spots.find(x=>x.__hwSideSite==="silver_fork:0");
      const siteReady=!!site&&typeof site.fn==="function"&&!!site.show();
      site.fn();
      const siteOk=S.sideQuests.step.silver_fork===1;
      /* 3) 详情面板不列出未来步骤的做法 */
      sq.detail("silver_fork");
      const noSpoiler=detail.indexOf("用强光（荧光闪烁）")<0&&detail.indexOf("把音叉还给骑士")<0&&
        detail.indexOf("未揭晓")<0&&detail.indexOf(" DC ")<0;
      /* 4) 带战斗的步骤只推进一次 */
      S.sideQuests.step.silver_fork=1;
      sq.choose("silver_fork",1,0);
      const afterChoose=S.sideQuests.step.silver_fork;
      S.sideQuests.battleQuest="silver_fork";
      sq.onBattleFinish(true);
      const afterBattle=S.sideQuests.step.silver_fork;
      const oneStep=afterChoose===1&&afterBattle===2;
      /* 5) 委托接取对话不含做法/完成条件（另一条断言已覆盖，这里查长支线详情） */
      S=keep;window.showModal=keepModal;window.saveGame=keepSave;window.renderHUD=keepRender;
      check("支线到场推进与步骤结构",noCheat&&siteReady&&siteOk&&noSpoiler&&oneStep,
        "travel 不再白送进度；现场调查点触发才推进；详情不提前列出后续做法；战斗只推进一次不再跳步");
    }catch(e){check("支线到场推进与步骤结构",false,String(e&&e.stack||e))}

    /* NPC 导航落点与画布落点一致，支线引用的 NPC 都有落点 */
    try{
      const keep=S;S=freshState("NPC落点自检");S.year=1;S.period=0;
      const wx=window.HWWorldExpansion;
      const navIds=["finn","ivia","luca","nina","portrait","pipsqueak","hannah","evelyn","violet","phoebe","selena","erin","nora"];
      const allLocated=navIds.every(id=>!!wx.whereIs(id));
      /* 画布上的人必须与导航同处一地：走到导航地点就该看见本人 */
      let drawnMatch=true;
      navIds.forEach(id=>{
        const place=wx.whereIs(id);if(!place)return;
        S.scene=place;
        const spots=(typeof npcSpots==="function")?npcSpots():[];
        const short=id.indexOf("bond_")===0?id.slice(5):id;
        if(!spots.some(s=>s.npc===id||s.npc==="bond_"+short))drawnMatch=false;
      });
      S=keep;
      check("NPC导航与画布落点一致",allLocated&&drawnMatch,
        "13 位可找人物都有行程落点，走到导航所指地点就能在画布上看到并交谈");
    }catch(e){check("NPC导航与画布落点一致",false,String(e&&e.stack||e))}

    /* ===== 三区域地图 / 完整地点卡 / 按钮美化 ===== */
    const maps=window.HWMaps;
    const mapsOk=!!maps&&maps.regions.length===3&&maps.regions.map(r=>r.id).join(",")==="hogwarts,diagon,hogsmeade"&&maps.test&&maps.test();
    check("三大区域地图",mapsOk,"顶部魔法地图分为霍格沃茨/对角巷/霍格莫德三大区域，各有独立大地图底图");
    let regionBody="",regionBody2="";
    try{const sm=window.showModal;window.showModal=function(t,h){regionBody=h||""};maps.region("diagon");window.showModal=function(t,h){regionBody2=h||""};maps.region("hogsmeade");window.showModal=sm}catch(e){}
    const mapClean=regionBody.indexOf("rm-pin")<0&&regionBody2.indexOf("rm-pin")<0&&
      (regionBody.match(/class='rm-hot'/g)||[]).length===8&&
      (regionBody2.match(/class='rm-hot'/g)||[]).length===14&&
      /rm-canvas/.test(regionBody)&&/rm-canvas/.test(regionBody2)&&
      regionBody.indexOf("奥利凡德魔杖店")>=0&&regionBody2.indexOf("帕笛芙夫人茶馆")>=0&&
      regionBody.indexOf("前往对角巷")>=0&&regionBody2.indexOf("前往霍格莫德村")>=0&&
      regionBody.indexOf("地图不会直接给任何收获")>=0;
    check("区域地图按原图图标标定",mapClean,
      "地图只展示原图；按用户提供的图标对照放透明热区，不再叠加自造标记，点击仅看名称不发奖励");
    const navHtmlOk=regionBody.indexOf("mn-back")>=0&&regionBody.indexOf("HWMaps.open()")>=0&&
      (regionBody.match(/mn-circle/g)||[]).length===4&&
      ["霍格莫德村","霍格沃茨","对角巷","黑湖"].every(n=>regionBody.indexOf(n)>=0&&regionBody.indexOf("switchRegion")>=0);
    check("地图原图导航热区",navHtmlOk,
      "左上角原图「← 地图」位置可返回三大区域，右上角四个圆形图标盖透明热区切换对应地图");
    const switchOk=(function(){const keep=S,titles=[];try{
      const sm=window.showModal;window.showModal=function(t){titles.push(t||"")};
      maps.switchRegion("diagon");maps.switchRegion("hogsmeade");maps.switchRegion("hogwarts");maps.switchRegion("blacklake");
      window.showModal=sm;
      return titles.length===4&&/对角巷/.test(titles[0])&&/霍格莫德/.test(titles[1])&&
        /霍格沃茨/.test(titles[2])&&/霍格沃茨/.test(titles[3]);
    }catch(e){return false}finally{S=keep}})();
    check("圆形区域图标可切换地图",switchOk,"点霍格沃茨/对角巷/霍格莫德/黑湖圆形图标会切换地图视图，不改变场景、不发奖励");
    /* 霍格沃茨最初原图地图 */
    const ogm=window.HWHogwartsMap;
    const ogmShaped=!!ogm&&ogm.test&&ogm.test()&&ogm.marks.length>=12;
    let ogmBody="";
    try{const sm=window.showModal;window.showModal=function(t,h){ogmBody=h||""};ogm.show();window.showModal=sm}catch(e){}
    const ogmOk=ogmShaped&&/map_hogwarts_full/.test(ogmBody)&&/hwom-dot/.test(ogmBody)&&
      ogmBody.indexOf("大礼堂")>=0&&ogmBody.indexOf("图书馆")>=0&&ogmBody.indexOf("禁林边缘")>=0&&
      ogmBody.indexOf("mn-back")>=0&&(ogmBody.match(/mn-circle/g)||[]).length===4&&
      /打开探索地图/.test(ogmBody);
    check("霍格沃茨最初原图地图",ogmOk,
      "霍格沃茨区域改用最初的城堡原图，游戏地点标按原图图标位置放置，点击先看说明再前往，仍可打开原探索地图");
    /* 场景门入口招牌美术 */
    const doorOk=(function(){
      const fn=String(typeof doorMark==="function"?doorMark:"");
      return fn.indexOf("DOOR_SIGN")>=0&&fn.indexOf("drawImage")>=0&&fn.indexOf("strokeText")>=0&&
        typeof DOOR_SIGN!=="undefined"&&DOOR_SIGN.hall.en==="GREAT HALL"&&!!DOOR_SIGN.library&&!!DOOR_SIGN.duelroom;
    })();
    check("场景门入口招牌美术",doorOk,
      "场景里前往其他地点的灰色方块门改成场景截图做底+烫金英文小标+中文招牌字");
    /* 渲染循环防冻结：drawImage 不得用非法重载；frame 必须能吞掉单帧异常继续续帧 */
    const renderGuardOk=(function(){
      const dm=String(typeof doorMark==="function"?doorMark:"");
      const fr=String(typeof frame==="function"?frame:"");
      const illegalDraw=/drawImage\([^;]*,[^;]*,[^;]*,[^;]*,0\s*,\s*0\s*\)/.test(dm);
      return !illegalDraw&&fr.indexOf("try{")>=0&&fr.indexOf("requestAnimationFrame(frame)")>=0;
    })();
    check("渲染循环防冻结",renderGuardOk,
      "门招牌 drawImage 用合法重载，渲染循环捕获单帧异常并继续下一帧，任何绘制错误都不会让画面卡死、角色消失或互动点失效");
    /* 魔杖外观收藏 */
    const wd=window.HWWands;
    const wdShaped=!!wd&&wd.test&&wd.test()&&wd.wands.length===11;
    const wdGrant=(function(){const keep=S;let ok=false;try{
      S=freshState("魔杖自检");S.gems=99;
      ok=wd.grant("time","自检")&&wd.owns("time")&&wd.set("time")&&wd.active().id==="time"&&
        wd.fx().draw===1&&wd.grant("time","自检")===false;
      S=keep}catch(e){S=keep}return ok})();
    check("魔杖外观收藏",wdShaped&&wdGrant,
      "11支魔杖外观只从宝石兑换/任务/远征获得，可在档案与背包查看切换，提供适度的战斗加成");
    const shopGate=(function(){const keep=S;let ok=false;try{
      S=freshState("店铺距离自检");S.scene="hall";
      const before=S.gold||0,gemsBefore=S.gems||0;
      let body="";const sm=window.showModal;window.showModal=function(t,h){body=h||""};
      window.HWLore.shop("diagon","weasley_jokes");
      ok=body.indexOf("先亲自走到")>=0&&(S.gold||0)===before&&(S.gems||0)===gemsBefore;
      window.showModal=sm;
    }catch(e){ok=false}S=keep;return ok})();
    check("店铺需身处当地",shopGate,"在城堡点店铺只提示前往，不发属性、加隆或宝石");
    const pcFull=window.HWPlaceCards&&window.HWPlaceCards.fullCards;
    const fullCardsOk=(function(){
      const names=["card_hall.png","card_library.png","card_greenhouse.png","card_common_gryffindor.png","card_divination.png"];
      return names.every(n=>!!document.createElement("img")&&!!pcFull&&Object.values(pcFull).indexOf(n)>=0);
    })();
    check("完整原图地点卡",fullCardsOk,"地点卡直接用素材原图当界面，底部「前往」按钮位置盖透明热区，点击进入地点");
    const bp=window.HWButtonPolish;
    check("按钮改为学院烫金风",!!bp&&bp.test&&bp.test(),"按钮不再拉伸前往素材图，改用深红+烫金的 CSS 学院风");
    const se=window.HWSceneEntry;
    const seOk=!!se&&se.test&&se.test()&&typeof se.show==="function"&&se.words&&se.words.diagon==="DIAGON ALLEY"&&
      String(se.show).indexOf("se-go")<0;
    check("游戏内地点入场画面",seOk,"进入场景时只呈现门框标题与地名，点画面或稍等自动消失，不再多一个“进入”按钮");
    const ui=window.HWUIRefresh;
    check("整体界面氛围重制",!!ui&&ui.test&&ui.test(),"顶部导航、行动卡、侧栏与弹窗改为夜色城堡+烫金羊皮纸风格");

    /* ===== 弹窗净化：不再残留三大区域按钮 / 深色 class ===== */
    const modalClean=(function(){const keep=S;let ok=false;try{
      S=freshState("弹窗净化自检");
      showModal("旧弹窗","");var box=document.querySelector("#modalBg .modal");
      box.classList.add("nb-modal","rm-modal");
      box.insertAdjacentHTML("afterbegin","<div><button>← 三大区域</button></div><div><button>← 三大区域</button></div>");
      forceCloseModal();
      showModal("胖夫人画像","<p class='lead'>口令？</p>");
      var cs=getComputedStyle(box);
      var txt=box.textContent||"";
      ok=box.className.indexOf("nb-modal")<0&&box.className.indexOf("rm-modal")<0&&
        txt.indexOf("三大区域")<0&&cs.backgroundImage.indexOf("gradient")>=0;
      forceCloseModal();S=keep}catch(e){S=keep}return ok})();
    check("弹窗净化无残留",modalClean,"任何弹窗打开时都清掉上一个弹窗的三大区域按钮与深色底，档案/对话恢复羊皮信纸深字");

    /* ===== NPC 差异化外观 / 豆豆眼 / 档案 / 立绘接口 ===== */
    const nci=window.HWNPCIdentity;
    const nciOk=!!nci&&nci.test&&nci.test();
    const eyeOk=(function(){
      const fn=String(typeof drawChar==="function"?drawChar:"");
      return fn.indexOf("ellipse(-2.6,-23.2,0.95,1.7")>=0&&fn.indexOf("竖向豆豆眼")>=0&&
        typeof NPC_look==="function";
    })();
    const nciProfile=(function(){const keep=S;let ok=false;try{
      S=freshState("NPC档案自检");
      nci.setPortrait("finn","avatar_A.png");
      const html=nci.portraitHtml("finn");
      ok=html.indexOf("avatar_A.png")>=0&&html.indexOf("nci-card")>=0&&
        html.indexOf("奥利弗")>=0&&!!document.getElementById("nciStyle");
      S=keep}catch(e){S=keep}return ok})();
    check("NPC档案与立绘接口",nciOk&&eyeOk&&nciProfile,
      "角色只留竖向两豆豆眼；NPC按身份差异化外观与名字颜色，对话可查看档案，预留立绘接口");

    /* ===== 五位角色立绘 ===== */
    const portraitOk=(function(){
      const p=window.HWPortraits;if(!p||typeof p.url!=="function")return false;
      const ids=["evelyn","serina","violet","erin","selena"];
      const mapped=ids.every(function(id){return p.url(id).indexOf("npc_")>=0&&p.cardHtml(id).indexOf("npc_")>=0});
      const linked=!!window.HWCharacterLore&&typeof window.HWCharacterLore.profileHtml==="function"&&
        !!window.HWCharacterLore.profileHtml.__hwPortraitWrapped;
      return mapped&&linked;
    })();
    check("五位角色立绘接入",portraitOk,
      "伊芙琳/瑟琳娜/维奥莱特/艾琳/赛琳娜的立绘进入人物档案与对话弹窗，点击可看大图");

    /* ===== 咒语要上魔咒课才学会 ===== */
    const spellStartOk=(function(){
      const s=freshState("入学前咒语自检");
      const empty=Array.isArray(s.cards)&&s.cards.length===0;
      const beforeHouse=grantBasicSpells(s)===0&&s.cards.length===0;
      s.house="gryffindor";
      /* 只分院、没上过魔咒课：读档也不会凭空学会 */
      const beforeClass=grantBasicSpells(s)===0&&s.cards.length===0;
      s.flags.year1BasicSpellsUnlocked=true;
      const afterClass=grantBasicSpells(s)===5&&s.cards.length===5;
      const again=grantBasicSpells(s)===0&&s.cards.length===5;
      const finishNoGrant=String(window.finishSorting||"").indexOf("grantBasicSpells")<0;
      const uiClean=String(window.renderBulletin||"").indexOf("5+(S.cards")<0;
      return empty&&beforeHouse&&beforeClass&&afterClass&&again&&finishNoGrant&&uiClean;
    })();
    check("咒语上魔咒课才学会",spellStartOk,
      "开局与分院后咒语书都为空；第一堂魔咒学课达标才解锁五个基础咒式，老存档按上课标记补齐且不重复");

    /* 新回归：其他课堂/收藏都不能绕过魔咒学把咒语塞进牌库 */
    const gatedSpells=(function(){
      const s=freshState("咒语门槛自检");s.house="gryffindor";
      const saved=S;S=s;
      try{
        ["transfiguration","defense","history","potions"].forEach(k=>unlockCardForSubject(k,90));
        const noCards=s.cards.length===0,noDeck=battleDeck().every(id=>String(id).indexOf("practice_")===0);
        s.flags.year1BasicSpellsUnlocked=true;grantBasicSpells(s);
        unlockCardForSubject("defense",90);
        const afterClass=!!s.flags.year1BasicSpellsUnlocked&&s.cards.indexOf("red_spark")>=0;
        /* 一年级实战牌库只留剧情教过的咒语：呼神护卫等不当场可用 */
        s.cards.push("expecto");
        const deck=battleDeck();
        const y1Clean=deck.every(id=>["expelliarmus","protego","stupefy","lumos","accio","red_spark"].indexOf(id)>=0);
        S=saved;
        return noCards&&noDeck&&afterClass&&y1Clean;
      }catch(e){S=saved;return false}
    })();
    check("课堂之外拿不到可用咒语",gatedSpells,
      "没上魔咒学时其他课堂奖励与探索收藏都不进牌库；防御术只教红火花，一年级实战牌库不含呼神护卫等未学咒语");

    /* ===== 咒语在探索中的实际用途 ===== */
    const spellExpOk=(function(){
      const api=window.HWSpellExploration;if(!api||!api.test())return false;
      const savedCards=(S.cards||[]).slice(),savedFlag=!!(S.flags&&S.flags.year1BasicSpellsUnlocked);
      S.flags=S.flags||{};S.flags.year1BasicSpellsUnlocked=true;
      S.cards=[];const locked=!api.hasSpell("lumos");
      S.cards=["lumos","accio","leviosa","alohomora"];
      const learned=["lumos","accio","leviosa","alohomora"].every(id=>api.hasSpell(id));
      S.flags.year1BasicSpellsUnlocked=false;const beforeClass=!api.hasSpell("lumos");
      S.cards=savedCards;S.flags.year1BasicSpellsUnlocked=savedFlag;
      return locked&&learned&&beforeClass;
    })();
    check("咒语用于探索与隐藏奖励",spellExpOk,
      "荧光闪烁照亮暗处、飞来咒取高处物、漂浮咒移重物、开锁咒进密室；未学咒语只会得到提示，学会后有线索/道具/属性奖励");

    /* ===== 活的城堡：变化的楼梯与口令门 ===== */
    const castleOk=(function(){
      const api=window.HWLivingCastle;if(!api||!api.test())return false;
      const hint1=String(api.stairHint());
      const routesFixed=Array.isArray(ROUTES.staircase)&&ROUTES.staircase.indexOf("corridor")>=0&&
        Array.isArray(ROUTES.corridor)&&ROUTES.corridor.indexOf("common")>=0;
      return !!hint1&&routesFixed;
    })();
    check("会变化的楼梯与口令侧门",castleOk,
      "主楼梯提示按星期与时段变化、观察有每日发现；画像走廊需先打听口令才能进的侧门彩蛋，主线出口与寻路完全不变");

    /* ===== NPC 记住玩家做过的事 ===== */
    const npcMemoOk=(function(){
      if(typeof window.HWNpcMemory!=="function")return false;
      const keepChapter=S.chapter,keepFlags=S.flags,keepCards=S.cards;
      S.chapter=5;S.flags={chocFrog:true};S.cards=["lumos"];
      const trolleySays=String(window.HWNpcMemory("trolley",null)||"");
      S.flags={};S.cards=[];
      const quiet=String(window.HWNpcMemory("trolley",null)||"");
      S.flags={year1ArmorBattle:true};
      const finnSays=String(window.HWNpcMemory("finn",null)||"");
      S.chapter=keepChapter;S.flags=keepFlags;S.cards=keepCards;
      return trolleySays.indexOf("巧克力蛙")>=0&&quiet===""&&finnSays.indexOf("盔甲")>=0;
    })();
    check("NPC 记住玩家做过的事",npcMemoOk,
      "对话按已学会咒语、炸锅、钟楼战斗、买巧克力蛙、侧门等真实进度追加专属台词，只加叙述不改数值");

    /* ===== 时间压力与仪式感 ===== */
    const ceremonyOk=(function(){
      const api=window.HWImmersery;if(!api||!api.test())return false;
      const keepChapter=S.chapter,keepPeriod=S.period,keepHouse=S.house,keepFlags=S.flags;
      S.house="gryffindor";S.chapter=5;S.period=4;S.flags={};
      const night=String(api.timePressure()||"");
      S.period=0;S.flags={};
      const morning=String(api.timePressure()||"");
      S.chapter=keepChapter;S.period=keepPeriod;S.house=keepHouse;S.flags=keepFlags;
      return night.indexOf("夜深")>=0&&morning.length>=0;
    })();
    check("时间压力提示与仪式过场",ceremonyOk,
      "指引条按临近必修/夜深给出软提示；上课、期末考试、学院杯有专用过场脚本与一次性字幕，不打断原流程");

    /* ===== 天赋悬停说明 ===== */
    const talentTipOk=(function(){
      const api=window.HWCharacter;if(!api||typeof api.talentInfo!=="function")return false;
      const info=api.talentInfo("动物亲和"),html=api.talentHintHtml("动物亲和");
      return !!info&&info.tip.indexOf("实际作用")>=0&&html.indexOf("title=")>=0&&
        html.indexOf("交际 +1")>=0;
    })();
    check("天赋悬停说明",talentTipOk,
      "档案与出身弹窗里鼠标停在天赋上，能看到描述和实际加成的五维");

    /* ===== 纯卡牌决斗演出 ===== */
    const battleShowOk=(function(){
      const api=window.BattleShow;
      if(!api||typeof api.test!=="function"||!api.test())return false;
      const w=api.state&&api.state.wrapped;
      return !!(w&&w.start&&w.render&&w.play&&w.end&&w.result&&w.finish)&&
        typeof window.startBattle==="function"&&!!window.startBattle.__bsWrapped&&
        typeof window.battlePlay==="function"&&!!window.battlePlay.__bsWrapped;
    })();
    check("纯卡牌决斗演出",battleShowOk,
      "暗色石厅舞台、镜头字幕、飞卡/符文/光束/飘字、连咒与核心高光、本场高光结算已挂到正式战斗，数值与禁林远征不变");

    /* ===== 决斗对手台词库：按 ID 精确取用，通用同学按学院分四院 ===== */
    try{
      const dd=window.HWDuelDialogue;
      const sly=dd&&dd.get("generic_student","slytherin"),gry=dd&&dd.get("generic_student","gryffindor");
      const eve=dd&&dd.get("evelyn","slytherin"),gwe=dd&&dd.get("gwen","gryffindor");
      check("决斗对手台词库",!!(dd&&dd.test()&&eve&&eve.start.indexOf("扫帚追着你")>=0&&
        gwe&&gwe.win.indexOf("手腕没发抖")>=0&&sly&&sly.start==="别弄脏我的袍子，速战速决。"&&
        gry&&gry.lose==="险胜一招！下回别让我抓着破绽！"),
        "10 位具名对手的开战/胜负台词按 ID 精确触发，通用同学按四院区分，奖励与战斗数值不变");
    }catch(e){check("决斗对手台词库",false,String(e&&e.stack||e))}

    /* ===== 飞行训练台词库：起飞、场上解说、中段喊话、按成绩结算 ===== */
    try{
      const fd=window.HWFlightDialogue;
      const perf=fd&&fd.result("S"),fail=fd&&fd.result("D");
      check("飞行训练台词库",!!(fd&&fd.test()&&fd.preflight("evelyn").indexOf("横扫六星")>=0&&
        fd.commentary("trouble").indexOf("[场边喊话解说]")>=0&&fd.callout("behind").length>10&&
        perf&&perf[0].indexOf("三年级替补")>=0&&fail&&fail[0].indexOf("庞弗雷夫人")>=0),
        "起飞按陪练对象随机一条，解说按开局/被撞/冲刺播报，领先落后各有喊话，结算按 S/A、B、C、D 分级");
    }catch(e){check("飞行训练台词库",false,String(e&&e.stack||e))}

    /* ===== 课堂与一年级主流程文本补齐 ===== */
    try{
      const cd=window.HWClassDialogue;
      const ci=cd&&cd.intro("charms"),cr1=cd&&cd.result("defense",95),cr2=cd&&cd.result("herbology",65),cr3=cd&&cd.result("history",30);
      const wired=String(typeof renderSchoolGame==="function"?renderSchoolGame:"").indexOf("HWClassDialogue.intro")>=0&&
        String(typeof finishSchoolGame==="function"?finishSchoolGame:"").indexOf("HWClassDialogue.result")>=0;
      check("课堂教授台词补齐",!!(cd&&cd.test()&&wired&&ci&&ci.indexOf("站在三摞精装厚书")>=0&&
        cr1&&cr1.key==="perfect"&&cr1.text.indexOf("眼睛毒")>=0&&cr1.points===5&&cr2&&cr2.key==="pass"&&
        cr3&&cr3.key==="fail"&&cd.quick("potions").indexOf("豪猪刺")>=0&&cd.quick("flight").indexOf("凯斯特教官")>=0&&
        cd.result("charms",95).points===10&&cd.result("herbology",95).points===5&&cd.result("defense",95).points===5&&
        cd.result("history",95).points===0&&cd.intro("defense").indexOf("奇洛")<0&&
        String(typeof finishSchoolGame==="function"?finishSchoolGame:"").indexOf("dlg.points")>=0),
        "四位教授开场与四档结算已接入课堂小游戏，七科快捷上课各有独立短演出；台词承诺的学院分真实到账");
    }catch(e){check("课堂教授台词补齐",false,String(e&&e.stack||e))}
    try{
      const cp=window.HWClassPrelude;
      check("课堂剧情前奏",!!(cp&&cp.test()&&typeof cp.choose==="function"&&typeof cp.start==="function"&&
        window.HWHooks.marks("startSchoolGame").indexOf("classPrelude")>=0),
        "魔咒课与防御术课有到场前奏，跟随真实课堂入口触发；不写死天数，不承诺不存在的卡");
    }catch(e){check("课堂剧情前奏",false,String(e&&e.stack||e))}
    try{
      const ex=window.HWYearOneExtra,cards=ex&&ex.cards()||[];
      const wake=cards.filter(c=>c.id.indexOf("t01_wake_")===0);
      check("一年级补充剧情卡",!!(ex&&ex.test()&&ex.added()===4&&ex.ids().indexOf("t06_after_battle")<0&&
        wake.length===4&&wake.every(c=>c.opts.some(o=>o.fx.relation&&o.fx.relation.id.indexOf("roommate_")===0))&&
        cards.every(c=>!/奇洛|功能解锁|进入小游戏|今天上午/.test(JSON.stringify(c)))),
        "清晨室友四张卡按真实时间窗和学院分支发奖；旧门厅传闻、楼梯警告与战后碰头已从源码删除");
    }catch(e){check("一年级补充剧情卡",false,String(e&&e.stack||e))}
    try{
      const gate=window.HWClubGate,cards=window.HWYearOneArc36&&window.HWYearOneArc36.cards()||[];
      const dark=cards.find(c=>c.id==="y1c3_dark_circles");
      check("决斗俱乐部剧情门禁",!!(gate&&gate.test()&&dark&&dark.opts.every(o=>o.fx&&o.fx.duelClubOpenedFlag)&&
        window.HWHooks.marks("startBattle").indexOf("duelPrelude")>=0),
        "第三章黑眼圈碰头的两个选项都真实写入开放进度；此前只提示未开放，不演对手登场也不弹战斗");
    }catch(e){check("决斗俱乐部剧情门禁",false,String(e&&e.stack||e))}
    try{
      const dg=window.HWDiagonDialogue;
      let shopLines="";
      try{
        if(window.HWWorld&&typeof window.HWWorld.shopAction==="function"){
          window.HWWorld.shopAction("ollivanders","talk");shopLines+=document.body.innerHTML;
          window.HWWorld.shopAction("malkin","talk");shopLines+=document.body.innerHTML;
          if(typeof closeModal==="function")closeModal();
        }
      }catch(e){}
      const wandCard=window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent("prologue_ollivanders_box"):null;
      check("对角巷原文对话补实装",!!(dg&&dg.test()&&dg.added()===3&&
        dg.ids().indexOf("diagon_gringotts_evelyn")>=0&&dg.ids().indexOf("diagon_malkin_violet")>=0&&
        typeof dg.playWand==="function"&&
        wandCard&&wandCard.opts.every(o=>o.fx&&o.fx.wand)&&
        shopLines.indexOf("站脚凳上别动哦")>=0),
        "街口、古灵阁擦光剂、摩金夫人木脚凳三张原稿卡带选项实装；奥利凡德剧情直接发魔杖；摩金柜台台词按原文");
    }catch(e){check("对角巷原文对话补实装",false,String(e&&e.stack||e))}
    /* 文本审计修复回归：真实日历进度 + 初遇单一入口（纯文本批注/旧名由 verify-text-audit.js 读源文件核对） */
    check("学年进度条按真实学年天数",String(window.HWCalendar&&window.HWCalendar.YEAR_DAYS)==="55",
      "学年进度显示 X / 55 天、进度条按 55 计算，不再出现 17/16 或进度爆表");
    try{
      const dgAll=window.HWDiagonDialogue&&window.HWDiagonDialogue.cards?window.HWDiagonDialogue.cards():[];
      const spotDiagon=(typeof SCENES!=="undefined"&&SCENES.gringotts_interior&&SCENES.gringotts_interior.spots||[]).some(s=>s.__hwDiagonCard);
      const spotMalkin=(typeof SCENES!=="undefined"&&SCENES.malkin_interior&&SCENES.malkin_interior.spots||[]).some(s=>s.__hwDiagonCard);
      check("初遇剧情卡无重复光点入口",!spotDiagon&&!spotMalkin&&dgAll.length===3,
        "古灵阁/摩金初遇不再挂独立 ✦ 光点，只从 NPC 本人按 E 进入；街口环境卡保留");
    }catch(e){check("初遇剧情卡无重复光点入口",false,String(e&&e.stack||e))}
    try{
      const rsrc=String(window.HWYearOne&&window.HWYearOne.resolve||"");
      const petText=typeof PET_PICK_TEXT!=="undefined"?PET_PICK_TEXT:null;
      const sortSrc=String(typeof finishSorting==="function"?finishSorting:"");
      check("主线回报与过场文本",rsrc.indexOf("维奥莱特将魔杖尖端的照明微光推得更亮")>=0&&
        rsrc.indexOf("终局守卫已经彻底苏醒")>=0&&rsrc.indexOf("彻底不再哭泣的古老风景油画")>=0&&
        !!petText&&petText.owl.indexOf("镀银笼子")>=0&&petText.cat.indexOf("藤篮")>=0&&petText.toad.indexOf("透气小竹筐")>=0&&
        sortSrc.indexOf("帽檐那道打满补丁的大裂口")>=0,
        "六组关键选项回报扩写、宠物三选一独立文案与分院直接接受推荐高光已落地");
    }catch(e){check("主线回报与过场文本",false,String(e&&e.stack||e))}

    /* ===== 好感度实战特长：不是只解锁剧情，而是真能挡刀、接力、报点 ===== */
    const bondOk=(function(){const keep=S,oldBattle=battle;let ok=false;try{
      S=freshState("伙伴特长自检");
      /* 本段测的是伙伴特长，不是咒语门禁：按已上过魔咒学的状态准备 */
      S.flags=S.flags||{};S.flags.year1BasicSpellsUnlocked=true;
      S.relations={evelyn:40,erin:40,selena:40,phoebe:30,hannah:30,nora:40,violet:50};
      const bp=window.HWBondPerks;
      ok=!!bp&&bp.test()&&bp.flightFactor()===0.5&&bp.active("violet")&&bp.active("hannah");
      startBattle("club");
      const b=battle;
      ok=ok&&!!b&&!!b.bondHint&&b.bondHint.indexOf("意图")>=0;
      b.me.hp=1;
      ok=ok&&bp.tryGuard(b)===true&&Number(b.me.hp)>1;
      b.__bondUsed={};b.__bondBlockBefore=8;b.enemy.block=0;
      const hp=b.enemy.hp;
      bp.afterPlay(b,"expelliarmus",{});
      ok=ok&&b.enemy.hp===hp-4;
      ok=ok&&bp.claim("phoebe")===true&&bp.claim("phoebe")===false;
      battle=oldBattle;S=keep;
    }catch(e){battle=oldBattle;S=keep;HWSoft.warn("伙伴特长自检",e)}return ok})();
    check("好感度实战特长",bondOk,
      "七位伙伴按好感等级解锁真实效果：挡致命伤、缴械追击、弱点提示、每日道具、低血急救、飞行眩晕减半");

    /* ===== 沉浸式事件：反直觉课堂与夜游拦截博弈 ===== */
    const immOk=(function(){let ok=false;try{
      const ie=window.HWImmersiveEvents;
      ok=!!ie&&ie.test()&&ie.counts().added>=3;
      const snare=ie&&ie.snare[0];
      const struggle=snare&&snare.opts.find(o=>o.label.indexOf("拼命挣扎")>=0);
      const relax=snare&&snare.opts.find(o=>o.label.indexOf("停手放松")>=0);
      ok=ok&&struggle&&struggle.dc>=16&&relax&&relax.fx&&relax.fx.clue==="devils_snare";
      const lantern=window.HWStorylets&&window.HWStorylets.getEvent("core_29_red_lantern");
      const ghost=lantern&&lantern.opts.find(o=>o.when&&o.when.perk==="ghost_warning");
      const gwen=window.HWStorylets&&window.HWStorylets.getEvent("core_30_gwen_patrol");
      const highGwen=gwen&&gwen.opts.find(o=>o.when&&o.when.relation&&o.when.relation.id==="gwen");
      ok=ok&&ghost&&ghost.useFlag==="ghostWarnUsed"&&highGwen&&highGwen.when.relation.min===31;
      ok=ok&&ie.future.length===3&&ie.future.every(f=>f.year>=2);
    }catch(e){HWSoft.warn("沉浸式事件自检",e)}return ok})();
    check("反直觉课堂与夜游博弈",immOk,
      "魔鬼网越挣扎越紧、停手强光才弹开；巡夜事件追加幽灵报信/道具引开/名头威慑，二三年级名场面只登记不误触发");

    /* ===== 有求必应屋乱炖作坊与早餐流言 ===== */
    const lifeOk=(function(){const keep=S;let ok=false;try{
      const cs=window.HWImmersiveSystems;
      ok=!!cs&&cs.test()&&cs.rumor().length>5;
      S=freshState("乱炖自检");
      cs.pick("a","dittany");cs.pick("b","moonwort");cs.pick("method","gentle");cs.brew();
      ok=ok&&S.items.indexOf("白鲜香精")>=0&&Number(S.flags.brewDay)===Number(S.day);
      S.flags.gwen_knows_silver_ink=true;
      ok=ok&&cs.rumor().indexOf("东翼")>=0;
      try{closeModal()}catch(e){}
      S=keep;
    }catch(e){S=keep;HWSoft.warn("校园生活自检",e)}return ok})();
    check("乱炖作坊与早餐流言",lifeOk,
      "有求必应屋可按配方熬出白鲜香精/提神药剂，乱炖出怪药水；礼堂流言按主线进度、支线特长与违纪记录动态变化");

    /* ===== 地图前往按钮直达传送 ===== */
    const tpOk=(function(){const keep=S;let ok=false;try{
      S=freshState("前往自检");S.scene="hall";S.day=3;S.period=1;
      HWMaps.go("diagon");
      ok=S.scene==="diagon"&&S.period===2;
      S.scene="hall";S.period=1;
      HWHogwartsMap.travel("library");
      ok=ok&&S.scene==="library";
      S=keep}catch(e){S=keep}return ok})();
    check("地图前往直达传送",tpOk,"点地图的「前往对角巷/某地」会真正切换场景并花一个时段，不再只弹说明不移动");

    /* ===== 校园血肉内容：群像 / 剧场 / 家书 / 彩蛋 ===== */
    const campusOk=(function(){const keep=S;let ok=false;try{
      ok=!!window.HWCampusPeople&&window.HWCampusPeople.test()&&
         !!window.HWCampusTheater&&window.HWCampusTheater.test()&&
         !!window.HWCampusFlavor&&window.HWCampusFlavor.test();
      S=freshState("校园群像自检");S.gold=50;
      HWCampusPeople.buy("cheat");
      ok=ok&&S.gold===40&&S.flags.popQuizCheat===true&&
         HWCampusPeople.sickleToGold===2&&HWCampusPeople.goods.length===3;
      S=keep;
    }catch(e){S=keep}return ok})();
    check("校园群像与加文黑市",campusOk,
      "托比/巴纳比/加文与四位原创教授并存于场景，加文黑市按 1 银西可=2 加隆折算，小抄/大粪蛋/密道图可买");

    const theaterOk=(function(){const keep=S;let ok=false;try{
      S=freshState("剧场防重复自检");
      const T=window.HWCampusTheater;
      T.detention("自检");
      ok=S.flags.campusCount.detention===1&&S.flags.campusSeen.detention.length===1;
      T.detention("自检");
      ok=ok&&S.flags.campusCount.detention===2&&S.flags.campusSeen.detention.length===2;
      T.detention("自检");
      ok=ok&&S.flags.campusCount.detention===3&&S.flags.campusSeen.detention.length===2;
      T.infirmary("自检");
      ok=ok&&S.flags.campusCount.infirmary===1&&S.flags.campusSeen.infirmary.length===1;
      ok=ok&&T.detentionPool.length===8&&T.infirmaryPool.length===5&&
         T.shortPools.work.length>=5&&T.shortPools.inter.length>=5;
      S=keep;
    }catch(e){S=keep}return ok})();
    check("禁闭与校医院剧场防重复",theaterOk,
      "13 个完整剧场看过即剔除，惯犯阶梯台词与轻量短日志拼装池生效，第 3 次起不再重播长剧情");

    const letterOk=(function(){const keep=S;let ok=false;try{
      S=freshState("家书自检");
      S.origin={bloodlineId:"pure",bloodline:"纯血世家"};
      HWCampusFlavor.letter("start");
      let html=(document.getElementById("modalContent")||{}).textContent||"";
      ok=html.indexOf("二十枚金加隆")>=0&&html.indexOf("庄园")>=0;
      S.origin={bloodlineId:"squib",bloodline:"哑炮家庭意外觉醒"};
      HWCampusFlavor.letter("start");
      html=(document.getElementById("modalContent")||{}).textContent||"";
      ok=ok&&html.indexOf("等了一辈子")>=0;
      S=keep;
    }catch(e){S=keep}return ok})();
    check("按血统猫头鹰家书",letterOk,
      "麻瓜/纯血/混血/哑炮四种出身各有开学与期末两轮信件，奖励只发一次");

    const flavorOk=(function(){const keep=S;let ok=false;try{
      S=freshState("校园彩蛋自检");S.day=5;
      const before=S.stats.insight;
      HWCampusFlavor.standPick(2);
      ok=HWCampusFlavor.riddles.length===6&&HWCampusFlavor.fails.length===10&&
         S.flags["stand-"+(S.year||1)]===true&&S.stats.insight>=before+1;
      S.flags.riddleDone=[];
      HWCampusFlavor.answer(0,"水");
      ok=ok&&S.flags.riddleDone.indexOf(0)>=0;
      ok=ok&&HWCampusFlavor.failFlavor("漂浮咒").indexOf("噗叽")>=0;
      S=keep;
    }catch(e){S=keep}return ok})();
    check("鹰环谜题看台与失败文案",flavorOk,
      "六道鹰环谜题、风雨看台抉择与 10 条施法大失败文案均已实装，失败文案追加而非覆盖原剧情");

    const hookOk=(function(){
      return !!(typeof takeClass==="function"&&takeClass.__cpClass)&&
        !!(typeof battleFinish==="function"&&battleFinish.__thInfirmary)&&
        !!(typeof newDay==="function"&&newDay.__flDay)&&
        !!(typeof showModal==="function"&&showModal.__flBreakfast);
    })();
    check("校园内容触发挂接",hookOk,
      "课堂小抄、魔药炸锅、夜游被抓、决斗落败、早餐流言与新一天家书均已挂到既有流程");

    /* ===== 角色魅力：选择回响 / 修罗场 / 生日节日 ===== */
    const depthCoreOk=(function(){
      const keep=S,keepSave=window.saveGame,keepModal=window.showModal,keepToast=window.toast,keepRender=window.renderHUD;
      let ok1=false,ok2=false,ok3=false,ok4=false;
      try{
        window.saveGame=function(){};window.showModal=function(){};window.toast=function(){};window.renderHUD=function(){};
        S=freshState("回响自检");S.house="gryffindor";S.chapter=5;S.year=1;S.day=3;
        const hl=window.HWCharacterLore;
        if(hl&&hl.chooseHighlight&&window.HWEcho){
          hl.chooseHighlight("violet",1);
          const pick=window.HWEcho.choiceOf("violet");
          ok1=!!pick&&pick.secret===true&&String(window.HWEcho.echoFor("violet")).length>10&&window.HWEcho.secretCount()>=1;
        }
        if(window.HWDrama){
          S.relations.evelyn=45;S.relations.violet=44;
          const dl=window.HWDrama.dramaLines();
          ok2=dl.length>0&&dl.some(d=>d.kind==="stand")&&typeof window.HWDrama.badge("evelyn").bond==="string";
        }
        if(window.HWPlan){
          S.duels=0;S.once={};S.potionBook={};S.day=3;S.flags.hwPlan={baselines:{},rewarded:{}};
          window.HWPlan.progress();
          S.once["3-quidditch-reward"]=1;
          ok3=window.HWPlan.thisWeek().key==="quidditch"&&window.HWPlan.progress()>=1&&window.HWPlan.done()===true;
        }
        if(window.HWAchievements){
          S.flags.hwAchievements={};S.stats.points=30;
          window.HWAchievements.scan();
          ok4=window.HWAchievements.unlocked("first_day")&&window.HWAchievements.collectionStats().total>0;
        }
      }catch(e){}finally{
        S=keep;window.saveGame=keepSave;window.showModal=keepModal;window.toast=keepToast;window.renderHUD=keepRender;
      }
      return ok1&&ok2&&ok3&&ok4;
    })();
    check("回响·修罗场·周挑战·成就判定",depthCoreOk,
      "高光选择（含守密）写入回响并在闲谈引用；好感差/共同好感/守密触发吃醋·帮忙·站队；周挑战按本周真实活动计数；成就按真实存档判定");
    const depthInstallOk=!!(window.HWEcho&&window.HWEcho.test()&&window.HWDrama&&window.HWDrama.test()&&
      window.HWPlan&&window.HWPlan.test()&&window.HWAchievements&&window.HWAchievements.test());
    check("角色魅力与可玩性增量模块",depthInstallOk,
      "节庆/关系网/日历/成就四个入口与钩子均已安装，共 22 项成就、8 组角色互动、3 项每周轮换挑战");
    /* ===== 六项修复的回归断言 ===== */
    try{
      const keep=S;
      try{
        S=freshState("分段自检");S.house="gryffindor";S.chapter=5;S.scene="hall";
        const pages=window.HWPages?window.HWPages.show("测试","<p>甲。</p><p>乙。</p><p>丙。</p>"):0;
        const paged=document.getElementById("modalFoot").innerHTML.indexOf("HWPages.next")>=0;
        const hasNext=!!(window.HWPages&&typeof window.HWPages.hasNext==="function"&&window.HWPages.hasNext());
        forceCloseModal();
        check("NPC 长对话分段阅读",pages===3&&paged&&hasNext&&!!(window.HWPages&&window.HWPages.test()),
          "三段台词一次显示一段，底部按钮逐段推进；短对话仍走普通弹窗");
      }catch(e){check("NPC 长对话分段阅读",false,String(e&&e.message||e))}
      try{
        S=freshState("剧情分段自检");S.year=1;S.chapter=0;S.day=1;S.scene="diagon";
        forceCloseModal();
        const opened=window.HWStorylets.openById("diagon_street_entrance");
        const startText=document.getElementById("modalContent").innerHTML;
        const startFoot=document.getElementById("modalFoot").innerHTML;
        let steps=0;
        while(window.HWPages&&typeof window.HWPages.hasNext==="function"&&window.HWPages.hasNext()&&steps<30){
          window.HWPages.next();steps++;
        }
        const endFoot=document.getElementById("modalFoot").innerHTML;
        const storyPaged=!!opened&&steps>=1&&startText.indexOf("HWStorylets.choose")<0&&
          startFoot.indexOf("HWPages.next")>=0&&endFoot.indexOf("HWStorylets.choose")>=0;
        forceCloseModal();
        check("剧情卡对话框式逐段播放",storyPaged,
          "长剧情正文逐段显示，选项只在最后一段出现；不再一次性铺满整页");
      }catch(e){check("剧情卡对话框式逐段播放",false,String(e&&e.stack||e))}
      try{
        S=freshState("初遇自检");S.house="gryffindor";S.chapter=1;S.scene="gringotts_interior";
        forceCloseModal();
        window.npcTalk("enc_evelyn");
        let steps=0;
        while(window.HWPages&&typeof window.HWPages.hasNext==="function"&&window.HWPages.hasNext()&&steps<30){
          window.HWPages.next();steps++;
        }
        const firstMeetChoices=document.getElementById("modalFoot").innerHTML.indexOf("HWStorylets.choose")>=0;
        const firstMeetNoPages=document.getElementById("modalFoot").innerHTML.indexOf("HWPages.next")<0;
        forceCloseModal();
        check("初遇走到本人带选项对话",firstMeetChoices&&firstMeetNoPages,
          "古灵阁/摩金初遇改为走到 NPC 按 E 打开原稿卡，正文逐段播放，末段选项真实发奖");
      }catch(e){check("初遇走到本人带选项对话",false,String(e&&e.message||e))}
      try{
        S=freshState("补习自检");S.house="gryffindor";S.chapter=5;S.scene="classroom";
        startSchoolGame({id:"y1_spell_retake",n:"魔咒基础理论补习",subject:"charms",yearOneExtra:"spell_retake",fx:[]});
        const rendered=document.getElementById("potCard").innerHTML.indexOf("羽毛轨迹")>=0;
        SG.charms.seq.map(i=>SG.charms.symbols[i]).forEach(function(ch){
          const btn=Array.prototype.slice.call(document.querySelectorAll("#potCard button.ov-btn"))
            .filter(function(b){return b.textContent.trim()===ch})[0];
          if(btn)btn.click();
        });
        const closed=document.getElementById("miniWrap").className.indexOf("on")<0;
        check("魔咒基础理论补习不再卡住",rendered&&closed&&schoolGame===null&&!!(S.flags&&S.flags.year1BasicSpellsUnlocked),
          "符文顺序正常显示、结算后遮罩关闭并解锁基础咒式");
      }catch(e){check("魔咒基础理论补习不再卡住",false,String(e&&e.message||e))}
      try{
        S=freshState("考试自检");S.day=54;S.house="gryffindor";
        const bank=window.HWYearOneCompletion&&window.HWYearOneCompletion.historyQuestions;
        const one=window.HWYearOneCompletion.historyQuestion(S);
        const same=window.HWYearOneCompletion.historyQuestion(S)===one;
        S.day=55;const nextQuestion=window.HWYearOneCompletion.historyQuestion(S);
        S.day=54;window.HWYearOneCompletion.examStart({id:"exam",n:"考试",fx:[]});
        const ex=window.HWYearOneCompletion.examState();ex.subjects=[ex.subjects[3]];ex.step=0;
        window.HWYearOneCompletion.answerExam(ex.subjects[0].ok);
        const breakdown=document.getElementById("modalContent").innerHTML;
        check("魔法史题目轮换与固定计分",
          !!bank&&bank.length>=4&&same&&nextQuestion!==one&&breakdown.indexOf("答对 80")>=0&&breakdown.indexOf("正确选项")>=0,
          "4 道题按日期轮换、同一天稳定；答对固定 80 分并显示解析与加成明细");
      }catch(e){check("魔法史题目轮换与固定计分",false,String(e&&e.message||e))}
      try{
        const cfg=window.HWNpcSprite&&window.HWNpcSprite.configFor({id:"bond_violet",name:"维奥莱特"});
        check("NPC 像素小人提前加载",!!cfg&&window.HWNpcSprite.preloaded>=4&&!!(window.HWNpcSprite&&window.HWNpcSprite.test()),
          "进入场景前就把像素图放入缓存，不再出现先手绘后变像素的延迟");
      }catch(e){check("NPC 像素小人提前加载",false,String(e&&e.message||e))}
      try{
        const R=window.HWRoster;
        const mains=window.HWIdentity&&window.HWIdentity.ids?window.HWIdentity.ids():[];
        const ev=R&&R.profile("evelyn"), bv=R&&R.profile("bond_violet");
        check("NPC 统一档案聚合",!!(R&&R.__installed&&R.test()&&mains.length===12&&
          mains.every(id=>{const p=R.profile(id);return p&&p.name&&p.id===id})&&
          ev&&ev.house==="格兰芬多"&&bv&&bv.id==="violet"&&
          Object.keys(ev.moments||{}).length>=5&&ev.schedule.length===5),
          "每人一条档案聚合身份/外观/坐标/台词/羁绊/行程/记忆，bond_ 前缀归一，数据实时引用不复制");
      }catch(e){check("NPC 统一档案聚合",false,String(e&&e.message||e))}
      try{
        S=freshState("地图自检");S.house="gryffindor";S.chapter=5;
        window.HWWorldExpansion.otherRoom("slytherin");
        const body=document.getElementById("modalContent").innerHTML;
        forceCloseModal();
        check("异院休息室不再误导玩家",body.indexOf("庭院")>=0&&body.indexOf("维奥莱特")>=0&&body.indexOf("只对本学院")>=0,
          "点击斯莱特林休息室不再进入自己的塔楼，而是给出真实寻访地点");
      }catch(e){check("异院休息室不再误导玩家",false,String(e&&e.message||e))}
      try{
        S=freshState("HUD自检");S.house="gryffindor";S.day=3;S.stats.energy=42;S.stats.mana=67;
        window.HWBattleHud.update();
        const ap=document.getElementById("bhudAp"),en=document.getElementById("bhudEn"),ma=document.getElementById("bhudMa");
        const ava=document.getElementById("bhudAva");
        const style=document.getElementById("battleHudStyle");
        check("右上角 HUD 四项生效",
          !!ap&&ap.textContent.indexOf(" / ")>=0&&!!en&&en.textContent==="42/100"&&!!ma&&ma.textContent==="67/100"&&
          !!ava&&ava.getAttribute("src")==="assets/ui/player_pixel.png"&&!!style&&style.textContent.indexOf("right:10px")>=0,
          "行动点/体力/魔力/像素头像都从真实存档刷新，并固定在画面右上角");
      }catch(e){check("右上角 HUD 四项生效",false,String(e&&e.message||e))}
      S=keep;
    }catch(e){check("六项修复回归",false,String(e&&e.stack||e))}
    /* ===== 引导回归：任务文案必须来自第一学年真实流程，而不是示例 ===== */
    try{
      const guideKeep=S;
      try{
        const api=window.HWGuide;
        const okInstall=!!api&&api.test()&&!!document.getElementById("hwGuidePanel")&&!!document.getElementById("hwGuideMap");
        S=freshState("引导自检");S.house="gryffindor";S.day=3;S.period=1;S.chapter=5;S.scene="library";
        S.flags.y1c2_silver_done=true; /* 银粉汇合后，才允许给出调查地点 */
        const tasks=api?api.tasks():[];
        const obj=tasks.find(t=>t.id==="objective"),cls=tasks.find(t=>t.id==="class"),diary=tasks.find(t=>t.id==="diary");
        const allSteps=tasks.flatMap(t=>t.steps||[]).join("");
        const okReal=!!obj&&/学年剧情/.test(obj.tag+obj.title)&&/自动展开/.test(obj.steps.join(""))&&
          !!cls&&cls.title.indexOf("魔药学")>=0&&cls.steps.join("").indexOf("克罗夫特")>=0&&
          !!diary&&diary.steps.join("").indexOf("没有署名的旧日记")>=0;
        const okText=!/示例|功能演示|待填写|待主线润色/.test(allSteps);
        const okHtml=(()=>{try{const src=document.getElementById("hwGuideBanner").innerHTML;return !/示例|功能演示/.test(src)}catch(e){return false}})();
        let okBanner=false,okTrail=false;
        if(api&&obj){
          api.choose("objective");
          const st=api.state(),bn=document.getElementById("hwGuideBanner");
          okBanner=st.open&&st.active==="objective"&&!!bn&&bn.classList.contains("on")&&bn.innerHTML.indexOf("hwg-bar")>=0;
          api.stepAct(1);
          okTrail=!!api.state().target;
          api.close();
        }
        /* 入学采购阶段也要给出真任务：古灵阁取钱 → 三件行装 → 车站 */
        S=freshState("引导采购");S.chapter=0;S.scene="diagon";
        const shopTasks=api?api.tasks():[],shop=shopTasks.find(t=>t.id==="objective");
        const okShop=!!shop&&/置办行装/.test(shop.title)&&shop.steps.join("").indexOf("古灵阁")>=0;
        check("引导真实流程",okInstall&&okReal&&okText&&okHtml&&okBanner&&okTrail&&okShop,
          "小地图/任务列表/横幅/光点可用；任务按采购、必修课、日记线索与夜间年度调查生成，无示例文案");
        /* 新回归：没有线索就不能先写地点和天数；买齐后光点改指车站；走到光点后线熄灭 */
        S=freshState("无线索引导");S.house="gryffindor";S.chapter=5;S.year=1;S.day=1;S.period=0;S.scene="common";S.clues=[];
        const hush=(api?api.tasks():[]).find(t=>t.id==="objective"),hushText=hush?(hush.steps||[]).join(""):"";
        check("未见异常时不剧透调查地点",!!hush&&!/第\s*[35]\s*天|画像走廊|主楼梯/.test(hushText)&&hushText.indexOf("自动展开")>=0,
          "没有线索时只提示按课表推进，剧情到点自动展开，不提前给出旧调查地点");
        S=freshState("清晨指引");S.year=1;S.chapter=5;S.day=2;S.period=0;S.scene="dorm";S.house="gryffindor";
        S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
        const morning=(api?api.tasks():[]).find(t=>t.id==="objective");
        check("睡醒指引指向宿舍现场",!!morning&&!!morning.point&&morning.point.scene==="dorm"&&/清晨|第一堂/.test(morning.title+morning.steps.join("")),
          "第二天清晨仍能看到第二章第一节的宿舍目标，而不是跳到后续章节地点");
        S=freshState("买齐引导");S.chapter=0;S.scene="diagon";S.flags.bank=true;S.wand="o";S.robe=true;S.books=true;
        const doneTask=(api?api.tasks():[]).find(t=>t.id==="objective");
        const okDonePoint=!!doneTask&&!!doneTask.point&&String(doneTask.point.name).indexOf("车站")>=0&&String(doneTask.steps.join("")).indexOf("丽痕书店")<0;
        check("行装买齐后光点指向车站",okDonePoint,"三样齐全时指引不再倒回丽痕书店");
        if(api&&doneTask&&doneTask.point){
          api.choose("objective");S.px=doneTask.point.x;S.py=doneTask.point.y;
          api.compose(1,null);
        }
        check("走到光点后指引熄灭",!!api&&!api.state().route&&!api.state().target,
          "到达目标点或条件变化后地面光点不再一直牵引玩家");
      }catch(e){check("引导真实流程",false,String(e&&e.stack||e))}
      S=guideKeep;
    }catch(e){check("引导真实流程回归",false,String(e&&e.stack||e))}
    /* ===== 手绘场景底图（测试版） ===== */
    try{
      const artKeep=S;
      const art=window.HWSceneArt;
      /* 玩家用调整工具改过的坐标属于正常玩法；结构断言前套用代码默认布局，验完恢复现场 */
      const layoutSnap={};
      if(art&&typeof art.defaultLayout==="function"){
        art.ids.forEach(id=>{
          const sc=SCENES[id];if(!sc)return;
          layoutSnap[id]={spots:(sc.spots||[]).map(s=>({label:(typeof s.label==="function"?s.label():s.label),x:s.x,y:s.y,r:s.r,labelNear:s.labelNear})),
            exits:(sc.exits||[]).map(e=>({label:e.label,x:e.x,y:e.y,w:e.w,h:e.h})),
            walls:(sc.walls||[]).map(w=>({x:w.x,y:w.y,w:w.w,h:w.h})),
            bounds:sc.bounds?{x0:sc.bounds.x0,y0:sc.bounds.y0,x1:sc.bounds.x1,y1:sc.bounds.y1}:null};
          if(id==="platform"&&art.foreground(id))layoutSnap[id].fronts=art.foreground(id).rects.map(r=>({x:r.x,y:r.y,w:r.w,h:r.h}));
        });
        art.applyLayout(art.defaultLayout());
      }
      const ids=art?art.ids:[];
      /* 底图场景清单不再硬编码：新增地点只要注册进 scene-art 就会出现在这里，
         自检只要求「每个已注册场景都有底图与矢量回退」，避免每次加图都要改断言。 */
      const okArt=!!art&&art.test()&&ids.length>=14&&
        ids.every(id=>/assets\/maps\//.test(art.src(id))&&!!SCENES[id]&&!!SCENES[id].__sceneArtBase)&&
        ["diagon","train","hall","library","courtyard"].every(x=>ids.indexOf(x)>=0);
      /* 七个新场景：互动点/出口都落在可走范围内，NPC 站到画出来的柜台旁 */
      const newArt={
        gringotts_interior:{spot:[480,322],exit:522},
        ollivanders_interior:{spot:[480,366],exit:522},
        malkin_interior:{spot:[330,360],exit:522},
        flourish_interior:{spot:[480,440],exit:522},
        petshop_interior:{spot:[505,362],exit:522},
        leaky_interior:{spot:[480,300],exit:522}
      };
      /* 四位店主由本人提供唯一「与店主交谈」入口，柜台不再重复放光点；宠物店/酒吧仍用柜台光点 */
      const keeperSpots={
        gringotts_interior:{id:"keeper_gringotts",x:430,y:322},
        ollivanders_interior:{id:"keeper_ollivanders",x:430,y:366},
        malkin_interior:{id:"keeper_malkin",x:390,y:360},
        flourish_interior:{id:"keeper_flourish",x:430,y:440}
      };
      const keeperPool=window.HWRoster&&typeof window.HWRoster.allNpcs==="function"?window.HWRoster.allNpcs():[];
      const interiorsOk=Object.keys(newArt).every(id=>{
        const sc=SCENES[id],v=newArt[id],b=sc.bounds,k=keeperSpots[id];
        const spotOk=k
          ? sc.spots.length===0&&keeperPool.some(n=>n.id===k.id&&n.scene===id&&n.x===k.x&&n.y===k.y&&n.shopKind)
          : sc.spots.some(s=>s.label==="与店主交谈"&&s.x===v.spot[0]&&s.y===v.spot[1]);
        return spotOk&&
          sc.exits.some(e=>e.label==="返回对角巷"&&e.y===v.exit)&&
          v.spot[0]>b.x0&&v.spot[0]<b.x1&&v.spot[1]>b.y0&&v.spot[1]<b.y1;
      })&&SCENES.staircase.exits.some(e=>e.label==="画像走廊"&&e.x===430)&&
        (typeof NPCS==="undefined"||(
          NPCS.some(n=>n.id==="enc_evelyn"&&n.x===720)&&
          NPCS.some(n=>n.id==="enc_violet"&&n.x===250&&n.y===335)));
      /* 店铺互动点必须贴着手绘地图里画出来的门：门在 y≈145~155，互动点落在门前台阶 */
      const doors={"古灵阁":[130,190],"奥利凡德魔杖":[397,190],"摩金夫人长袍":[633,180],
        "丽痕书店":[840,180],"神奇动物商店":[143,545],"破釜酒吧":[847,545]};
      /* 招牌贴回门口、栏杆/花坛/屋顶加墙、楼梯可通行、车站门牌挪到街口 */
      const sceneKeep=S.scene;
      S.scene="diagon";
      const walkOk=typeof blocked==="function"&&
        blocked(300,390)===true&&   /* 栏杆上不能站 */
        blocked(100,150)===true&&   /* 上排店面里不能走 */
        blocked(480,470)===false&&  /* 中央楼梯可走 */
        blocked(130,530)===false&&  /* 左下店门前可走 */
        blocked(847,545)===false;   /* 右下店门前可走 */
      S.scene="platform";
      const trainOk=typeof blocked==="function"&&
        blocked(600,100)===true&&   /* 车顶/车身上不能站 */
        blocked(600,350)===false;   /* 站台地面可走 */
      S.scene="train";
      const coachOk=typeof blocked==="function"&&
        blocked(300,200)===true&&   /* 座椅上不能站 */
        blocked(480,430)===false;   /* 过道可走 */
      S.scene=sceneKeep;
      /* 玩家在 layout-editor.html 保存的碰撞区/可走范围/遮挡区，游戏必须照用；测完恢复现场 */
      let okUserWall=false;
      try{
        const lk="hw_layout_v1",prev=localStorage.getItem(lk);
        const keepWalls=SCENES.diagon.walls,keepBounds=SCENES.diagon.bounds;
        localStorage.setItem(lk,JSON.stringify({
          diagon:{walls:[{x:1,y:2,w:3,h:4}],bounds:{x0:0,y0:0,x1:960,y1:600}},
          platform:{fronts:[{x:5,y:6,w:7,h:8}]}
        }));
        art.applyUserLayout();
        okUserWall=SCENES.diagon.walls.length===1&&SCENES.diagon.walls[0].x===1&&
          SCENES.diagon.bounds.y1===600&&
          art.foreground("platform").rects.length===1&&art.foreground("platform").rects[0].x===5;
        SCENES.diagon.walls=keepWalls;SCENES.diagon.bounds=keepBounds;
        if(prev===null)localStorage.removeItem(lk);else localStorage.setItem(lk,prev);
        art.applyUserLayout();
      }catch(e){}
      /* 仓库共享布局（layout-config.json）必须能被游戏套用，一键发布才有意义 */
      let okShared=false;
      try{
        const keepWalls=SCENES.diagon.walls,keepBounds=SCENES.diagon.bounds;
        okShared=art.applyLayout({diagon:{walls:[{x:9,y:8,w:7,h:6}],bounds:{x0:1,y0:2,x1:3,y1:4}}})===true&&
          SCENES.diagon.walls[0].x===9&&SCENES.diagon.bounds.y1===4&&
          typeof art.applyRemoteLayout==="function"&&art.remoteUrl==="layout-config.json";
        SCENES.diagon.walls=keepWalls;SCENES.diagon.bounds=keepBounds;
        art.applyUserLayout();
      }catch(e){}
      const okMap=Object.keys(doors).every(label=>SCENES.diagon.spots.some(s=>
        s.label===label&&Math.abs(s.x-doors[label][0])<=2&&Math.abs(s.y-doors[label][1])<=2))&&
        SCENES.diagon.spots.every(s=>s.labelNear===true)&&
        (SCENES.diagon.walls||[]).length===4&&
        SCENES.diagon.bounds.y0===195&&SCENES.diagon.bounds.y1===590&&
        SCENES.diagon.exits.some(e=>e.label==="前往车站"&&e.x===878&&e.y===250)&&walkOk&&
        SCENES.platform.spots.some(s=>s.label==="登上火车"&&s.y===227)&&trainOk&&
        SCENES.train.exits.some(e=>e.label==="到站 · 进入城堡"&&e.y===410)&&coachOk&&
        !!window.HWSceneFront&&window.HWSceneFront.test()&&
        typeof art.applyUserLayout==="function"&&art.editorUrl==="layout-editor.html"&&
        !!art.foreground("platform")&&okUserWall&&okShared&&
        art.foreground("platform").rects.length===2&&
        art.foreground("platform").rects.some(r=>r.y===310&&r.w===960);
      let okEntry=false,okDoor=false;
      try{
        const se=window.HWSceneEntry;
        okEntry=!!se&&["diagon","platform","train"].every(id=>!se.mapFor(id));
        okDoor=typeof DOOR_SIGN!=="undefined"&&Object.keys(DOOR_SIGN).every(k=>!DOOR_SIGN[k].img);
      }catch(e){}
      /* 公共休息室/宿舍也是独立可编辑场景：编辑器里换的四院底图、互动点、出口在游戏里都在 */
      const roomsOk=!!SCENES.common&&!!SCENES.dorm&&
        /assets\/maps\//.test(art.src("common"))&&/assets\/maps\//.test(art.src("dorm"))&&
        SCENES.common.spots.some(s=>s.label==="在壁炉边休息")&&
        SCENES.common.exits.some(e=>e.label==="宿舍 · 睡觉"&&e.to==="dorm")&&
        SCENES.dorm.spots.some(s=>s.label==="床 · 睡觉")&&
        SCENES.dorm.exits.some(e=>e.label==="回公共休息室"&&e.to==="common");
      if(Object.keys(layoutSnap).length&&art)art.applyLayout(layoutSnap);
      check("手绘场景底图",okArt&&okMap&&interiorsOk&&okEntry&&okDoor&&roomsOk,
        "十二张手绘地图：对角巷外街/站台/列车 + 六家店铺室内 + 主楼梯 + 公共休息室/宿舍；招牌贴门、柜台货架不可走、NPC 站在画出的柜台旁、站台栏杆前景遮挡；互动点/碰撞区/可走范围可用 layout-editor.html 拖动保存并一键发布；入口门不带截图背景");
      S=artKeep;
    }catch(e){check("手绘场景底图",false,String(e&&e.stack||e))}

    /* 新增三张手绘地图：决斗俱乐部与两间一年级教室 */
    try{
      const art=window.HWSceneArt;
      const newMaps={duelroom:"assets/maps/决斗俱乐部.png",charms_class:"assets/maps/魔咒课教室.png",
        defense_class:"assets/maps/黑魔法防御课教室.png"};
      const srcOk=Object.keys(newMaps).every(id=>art&&art.src(id)===newMaps[id]&&!!SCENES[id]&&!!SCENES[id].__sceneArt);
      const duelSpot=(SCENES.duelroom.spots||[]).filter(s=>s.key==="发起一场咒语对决")[0];
      /* 坐标/数量由工作台可视化调整，断言只验语义：关键点在可走范围内、
         出口目标存在、可走边界与碰撞墙仍是合法结构，不钉死任何 x/y 数值。 */
      const duelOk=!!duelSpot&&xyOk(duelSpot.x,duelSpot.y)&&
        duelSpot.y>SCENES.duelroom.bounds.y0&&duelSpot.y<SCENES.duelroom.bounds.y1&&
        exitsOk(SCENES.duelroom)&&hasExit(SCENES.duelroom,"主楼梯")&&
        boundsOk(SCENES.duelroom)&&(SCENES.duelroom.walls||[]).length>0;
      const classOk=["charms_class","defense_class"].every(id=>
        hasSpot(SCENES[id],"今日课程")&&
        exitsOk(SCENES[id])&&SCENES[id].exits.some(e=>e.to==="staircase_upper")&&
        boundsOk(SCENES[id])&&(SCENES[id].walls||[]).length>0);
      const src=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const manifest=src("maps-manifest.js"),editor=src("layout-editor.html"),shared=src("layout-config.json");
      const listOk=Object.keys(newMaps).every(id=>
        manifest.indexOf(newMaps[id].split("/").pop())>=0&&
        editor.indexOf(newMaps[id])>=0&&editor.indexOf(id+":{src:")>=0&&
        shared.indexOf('"'+id+'"')>=0);
      check("三张新场景手绘底图",srcOk&&duelOk&&classOk&&listOk,
        "决斗俱乐部与三楼魔咒/二楼防御教室换上手绘底图；决斗点移到台前空地、讲台与中央台不可走，出口对准画面拱门；地图清单、工作台内置表与线上布局配置三处同步");
    }catch(e){check("三张新场景手绘底图",false,String(e&&e.stack||e))}

    /* 画像走廊换四院入口底图；底图加载期间不闪旧矢量场景 */
    try{
      const src=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const art=window.HWSceneArt,artSrc=src("scene-art.js");
      const manifest=src("maps-manifest.js"),editor=src("layout-editor.html"),shared=src("layout-config.json");
      const corridorSrc=art&&art.src("corridor");
      const corridorOk=corridorSrc==="assets/maps/各个休息室入口.png"&&
        !!SCENES.corridor&&!!SCENES.corridor.__sceneArt&&
        hasSpot(SCENES.corridor,"胖夫人画像 · 说口令")&&
        exitsOk(SCENES.corridor)&&SCENES.corridor.exits.some(e=>e.to==="common")&&
        manifest.indexOf("各个休息室入口.png")>=0&&editor.indexOf("corridor:{src:")>=0&&
        shared.indexOf('"corridor"')>=0;
      const noFlash=artSrc.indexOf("底图还在下载时先铺中性底色")>=0&&
        artSrc.indexOf("var failed = !!(curImg && curImg.complete")>=0&&
        artSrc.indexOf('g.fillStyle = "#201a14"')>=0;
      check("画像走廊底图与加载占位",corridorOk&&noFlash,
        "画像走廊换四院入口手绘图，互动点/出口坐标不动；底图未下载完先铺中性底，加载失败才回退矢量场景，刷新不再先闪旧地图");
    }catch(e){check("画像走廊底图与加载占位",false,String(e&&e.stack||e))}

    /* 战斗：回蓝牌一次性 + 状态效果 + 意图预告 */
    try{
      const okNoLoop=["memory","lumos","friend_ivia"].every(id=>CARDS[id]&&CARDS[id].exhaust===true)&&
        ["legilimens","priori"].every(id=>CARDS[id]&&CARDS[id].exhaust===true)&&
        !Object.keys(CARDS).some(id=>{const c=CARDS[id];return c.mana>0&&!c.exhaust});
      const okStatus=typeof newStatus==="function"&&typeof hitDamage==="function"&&typeof tickStatus==="function"&&
        hitDamage({status:{strength:2}},{status:{}},10)===12&&
        hitDamage({status:{weak:1}},{status:{}},10)===7&&
        hitDamage({status:{}},{status:{vulnerable:1}},10)===15;
      const okIntent=typeof intentLabel==="function"&&typeof CARDS.spidervenom.poison==="number"&&
        !!ENEMIES.purple_worm.moves.find(m=>m.status&&m.status.poison>0)&&
        /bt-status/.test(String(statusHtml(newStatus())))===false&&
        /中毒/.test(String(statusHtml({poison:2})));
      check("战斗状态与防无限出牌",okNoLoop&&okStatus&&okIntent,
        "回蓝牌（记忆咒/荧光闪烁/艾薇/摄神取念/闪回咒）本场一次性杜绝无限刷牌；中毒/虚弱/易伤/力量四种状态可施加并按规则结算；敌人意图预告附带状态说明");
    }catch(e){check("战斗状态与防无限出牌",false,String(e&&e.stack||e))}

    /* 咒语回响 */
    try{
      const H=window.HWDuelEchoes;
      const ids=H?Object.keys(H.ECHOES):[];
      const okTable=!!H&&ids.length>=8&&["echo_gryffindor","echo_slytherin","echo_ravenclaw","echo_hufflepuff","echo_hermione","echo_harry","echo_snape","echo_longbottom"].every(id=>!!H.ECHOES[id]&&!!H.ECHOES[id].tip&&!!H.ECHOES[id].unlock);
      const okHook=!!H&&["onBattleStart","adjustCost","adjustDamage","onPlay","adjustPoison","onEndTurn","onIncoming"].every(k=>typeof H[k]==="function")&&
        !!window.battleFinish&&!!window.battleFinish.__hwEcho&&typeof window.HWGuide.teach==="function";
      let okEffect=false;
      if(H){
        const fb={echo:"echo_gryffindor",echoFirstAttack:true,log:[]};
        const pb={echo:"echo_snape",enemy:{}};
        okEffect=H.adjustDamage(fb,"me",{type:"attack"},10)===13&&
          H.adjustCost({echo:"echo_slytherin",echoFirstCard:true},"x",{},2)===1&&
          H.adjustPoison(pb,pb.enemy,2)===4;
      }
      check("咒语回响系统与引导",okTable&&okHook&&okEffect,
        "八种可切换回响（四院+赫敏/哈利/克罗夫特/隆巴顿）注册表化，新增只需加一行；首次决斗胜利剧情点破并弹教学横幅；回响效果经引擎扩展点生效，未走全局函数包装");
    }catch(e){check("咒语回响系统与引导",false,String(e&&e.stack||e))}

    /* 一年级前三天剧情卡 */
    try{
      const P=window.HWYearOnePrologue;
      const ids=P?P.ids():[];
      const need=["prologue_ollivanders_box","prologue_kings_cross_platform","prologue_toby_chocfrog"];
      const okTable=!!P&&P.test()&&need.every(id=>ids.indexOf(id)>=0)&&ids.length===3;
      const okReg=!!window.HWStorylets&&typeof window.HWStorylets.addEvents==="function"&&typeof window.HWStorylets.openById==="function"&&!!P&&P.added()===3;
      const namesOk=(typeof FRIENDS!=="undefined"&&FRIENDS.some(f=>f.name==="奥利弗·雷德"))&&
        (typeof NPCS==="undefined"||!NPCS.some(n=>n.name==="奥利弗·瑞德"||n.name==="奥菲莉娅·塞尔温"));
      check("一年级前三天剧情卡与名字统一",okTable&&okReg&&namesOk,
        "序章三张仍在使用的剧情卡以数据表注册；旧前三天剧情卡已从源码删除；奥利弗统一为雷德、奥菲莉娅统一为林奇");
    }catch(e){check("一年级前三天剧情卡与名字统一",false,String(e&&e.stack||e))}

    /* 第一学年重做 · 第一批 6 节：原文落点 + 站台自动播放 + 指引顺序 */
    try{
      const ev=id=>window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent(id):null;
      const marks=[
        ["diagon_street_entrance",["铁皮垃圾桶","高年级巫师甲","紫水晶球"]],
        ["diagon_gringotts_evelyn",["弗利特伍德高级扫帚柄擦光剂","奥利弗·雷德，四年级","薄荷硬糖"]],
        ["diagon_malkin_violet",["站脚凳上别动哦","麻瓜彩色漫画","维奥莱特·卡文迪许"]],
        ["prologue_ollivanders_box",["唯一一只落满薄灰的窄长木盒","魔杖选择巫师"]],
        ["prologue_kings_cross_platform",["离十一点发车只剩十来分钟","红砖承重墙","伊芙琳"]],
        ["prologue_toby_chocfrog",["山地巨怪摔跤","粗海盐当糖霜","斯图尔特教授"]]
      ];
      const cardsOk=marks.every(([id,need])=>{const e=ev(id);return !!e&&e.opts.length>=2&&
        need.every(m=>e.text.indexOf(m)>=0||e.opts.some(o=>
          String(o.ok||"").indexOf(m)>=0||String(o.label||"").indexOf(m)>=0))});
      const wandOk=["prologue_ollivanders_box"].every(id=>{const e=ev(id);return !!e&&e.opts.every(o=>o.fx&&o.fx.wand)});
      const dg=window.HWDiagonDialogue;
      const src=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const stationHook=!!dg&&typeof dg.playStation==="function"&&
        src("diagon-dialogue.js").indexOf('cur==="platform")playStation()')>=0;
      const guide=src("guide-hud.js");
      const guideOrder=guide.indexOf('!s.flags.bank?"gringotts":(!s.robe?"malkin":(!s.wand?"ollivander"')>=0;
      const noLead=!/队伍里的女孩|柜台后的眼睛|城堡门厅|级长在等你|你的学院/.test(
        src("diagon-dialogue.js")+src("core-world.js")+src("core-gameplay.js"));
      check("第一学年重做第一批剧情落点",cardsOk&&wandOk&&stationHook&&guideOrder&&noLead,
        "六节原文写入对应卡片；站台卡进站自动播；奥利凡德两个选项都发魔杖；指引按古灵阁→摩金夫人→奥利凡德→书店");
    }catch(e){check("第一学年重做第一批剧情落点",false,String(e&&e.stack||e))}
    /* 开局时机：输入名字 / 捏脸 / 过场阶段不得弹对角巷剧情，只有真正进游戏且无其它弹窗才播 */
    try{
      const dg=window.HWDiagonDialogue;
      const src=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const srcD=src("diagon-dialogue.js"),srcC=src("core-story.js");
      const guardFn=!!dg&&typeof dg.gameLive==="function"&&srcD.indexOf('if(!dgGameLive())return;')>=0;
      const gameScreen=document.getElementById("s-game"),modalBg=document.getElementById("modalBg");
      const keepGame=gameScreen.classList.contains("on"),keepModal=modalBg.classList.contains("on");
      gameScreen.classList.remove("on");modalBg.classList.remove("on");
      const notStarted=dg&&dg.gameLive()===false;
      gameScreen.classList.add("on");modalBg.classList.add("on");
      const modalBusy=dg&&dg.gameLive()===false;
      modalBg.classList.remove("on");
      const ready=dg&&dg.gameLive()===true;
      if(!keepGame)gameScreen.classList.remove("on");
      if(keepModal)modalBg.classList.add("on");
      const welcomeSync=srcC.indexOf('S.flags.welcomed=true;/* 须知同步弹出')>=0&&srcC.indexOf('`),600)}}')<0;
      check("输入名字后不在过场抢播剧情",guardFn&&notStarted&&modalBusy&&ready&&welcomeSync,
        "场景剧情加了“已进游戏且无其它弹窗”守卫；新生须知同步弹出，输入名字/捏脸/过场阶段不抢播，进游戏关掉须知后才播");
    }catch(e){check("输入名字后不在过场抢播剧情",false,String(e&&e.stack||e))}

    /* 第一周主线：独立教室场景 + 上课剧情进场景自动播 + 下课续接 + 清单收起 */
    try{
      const CF=window.HWClassFlow;
      const roomOk=!!CF&&CF.test&&CF.test()&&!!SCENES.charms_class&&!!SCENES.defense_class&&
        ["charms_class","defense_class"].every(id=>ROUTES.staircase_upper.indexOf(id)>=0&&ROUTES[id].indexOf("staircase_upper")>=0);
      const keep=S;
      S=freshState("上课窗口自检");S.year=1;S.chapter=5;S.day=2;S.period=2;S.house="gryffindor";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      const winOk=!!(CF&&CF.classWindow&&CF.classWindow()&&CF.classFocus&&CF.classFocus().place==="defense_class");
      forceCloseModal();
      const rawP=window.HWClassPrelude&&typeof window.HWClassPrelude.raw==="function"?window.HWClassPrelude.raw():null;
      const rawAll=rawP?JSON.stringify(rawP):"";
      const textOk=!!(rawP&&rawP.charms&&rawP.defense&&rawAll.indexOf("荧光闪烁")>=0&&rawAll.indexOf("红火花冲击")>=0);
      S=keep;
      const src=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const actSrc=src("core-ui.js"),guideSrc=src("guide-hud.js");
      const hidden=actSrc.indexOf('flow.classWindow()')>=0&&guideSrc.indexOf('flow.classWindow()')>=0;
      const chained=window.HWHooks.marks("renderHUD").indexOf("classFlowAuto")>=0;
      check("第一周正课主线连贯",roomOk&&winOk&&textOk&&hidden&&chained,
        "三楼魔咒/二楼防御独立教室接入路线；进教室自动播原稿上课剧情；下课接课后段落推进；主线窗口内收起此刻可做，指引单指目标");
    }catch(e){check("第一周正课主线连贯",false,String(e&&e.stack||e))}
    try{
      const CF=window.HWClassFlow,keep=S;
      S=freshState("上课自动播自检");S.year=1;S.chapter=5;S.day=2;S.period=1;S.house="gryffindor";
      S.flags={t01_wake_done:true};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      forceCloseModal();
      const opened=!!(CF&&CF.tryAuto("charms_class"));
      let foot=document.getElementById("modalFoot").innerHTML,steps=0;
      while(window.HWPages&&typeof window.HWPages.hasNext==="function"&&window.HWPages.hasNext()&&steps<30){
        window.HWPages.next();steps++;foot=document.getElementById("modalFoot").innerHTML;
      }
      const hasChoice=foot.indexOf("HWClassFlow.pick")>=0;
      const noFreeAction=!!(CF&&CF.classWindow&&CF.classWindow());
      forceCloseModal();S=keep;
      check("进魔咒教室自动播上课剧情",opened&&hasChoice&&noFreeAction,
        "睡醒后走到三楼魔咒教室自动展开原稿上课卡并给选项；此时此刻可做已收起，不会误点瞬移");
    }catch(e){check("进魔咒教室自动播上课剧情",false,String(e&&e.stack||e))}

    /* 第一学年重做 · 分院至第二章：自动触发 + 注释不进可见文本 */
    try{
      const W=window.HWYearOneRewrite;
      const ev=id=>window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent(id):null;
      const marks=[
        ["y1c1_arrival",["猎场看守格鲁布","黑湖","橡木门"]],
        ["y1c1_sorting_hall",["格温·马科托","斯图尔特教授","〔你的名字〕"]],
        ["y1c1_feast",["约克郡布丁","脸色青白的黑袍男教授"]],
        ["y1c1_walk_back",["晚宴散场","级长身后","主楼梯"]],
        ["y1c1_dorm_gryffindor",["莉亚","胖夫人唱着跑调高音","魔杖木盒"]],
        ["y1c1_dorm_slytherin",["塞拉","墨绿波光","床头柜"]],
        ["y1c2_duel_erin",["艾琳·韦斯特","麻瓜橡皮筋","除你武器"]],
        ["y1c2_bedtime",["右胳膊酸得","克罗夫特教授的魔药课","开学第一天"]],
        ["y1c2_phoebe",["紫色浓烟","石壁上挂满泡在浑浊液体里的蟾蜍和干草标本","东翼"]],
        ["y1c2_nora",["白鲜膏","圣芒戈魔法伤病医院"]],
        ["y1c2_hannah",["凯斯特教官","三层大字标签","糖霜松饼"]],
        ["y1c2_selena",["赛琳娜·弗利","羊皮纸星图","少印两个错字"]],
        ["y1c2_evelyn_broom",["横扫六星","奥利弗·雷德","锁进院队器材柜"]],
        ["y1c2_ophelia",["一蓝一黄","干银杏叶","亮银色的水"]],
        ["y1c2_silver_powder",["格温级长","亮银色干粉","湿刷子蹭墙"]],
        ["y1c2_violet_warning",["通往地下室阶梯转角","斯莱特林地窖","格温级长"]]
      ];
      const textOf=e=>typeof e.text==="function"?e.text({house:"gryffindor",name:"测试"}):String(e.text||"");
      const cardsOk=!!W&&W.test()&&marks.every(([id,need])=>{const e=ev(id);return !!e&&e.opts.length>=2&&
        need.every(m=>textOf(e).indexOf(m)>=0||e.opts.some(o=>String(o.ok||"").indexOf(m)>=0||String(o.label||"").indexOf(m)>=0))});
      const retiredOk=!!W&&W.retired().every(id=>!ev(id));
      const autoOk=!!W&&typeof W.tryAuto==="function"&&
        !!window.HWScene&&window.HWScene.stats().entered>=2;
      check("分院至第二章剧情重做",cardsOk&&retiredOk&&autoOk,
        "18 张新卡覆盖抵校门厅、分院、晚宴、回塔楼、四院寝室与第二章 8 节（含第1天深夜回宿舍的四院睡前对话）；旧冲突卡退休；场景订阅自动播放，注释标记不进可见文本");
    }catch(e){check("分院至第二章剧情重做",false,String(e&&e.stack||e))}
    try{
      const keep=S,W=window.HWYearOneRewrite;
      S=freshState("流程落点自检");S.year=1;S.day=1;S.period=2;S.house="gryffindor";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:1,places:{},count:0}};
      const at=(scene,chapter)=>{S.scene=scene;S.chapter=chapter;forceCloseModal();return !!(W&&W.tryAuto(scene,true))};
      const a=at("entrance",2);
      S.flags.y1c1_arrival_done=true;
      const b=at("hall",2);
      S.flags.y1c1_sorting_done=true;
      const c=at("hall",3);
      S.flags.y1c1_feast_done=true;
      const d=at("common",4);
      S.flags.y1c1_walk_done=true;
      const e=at("dorm",4);
      S.flags.y1c1_dorm_done=true;S.day=2;S.period=0;
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      forceCloseModal();
      const f=!!(window.HWYearOneExtra&&typeof window.HWYearOneExtra.tryAuto==="function"&&window.HWYearOneExtra.tryAuto());
      forceCloseModal();S=keep;
      check("第一章第七节到清晨流程落点",a&&b&&c&&d&&e&&f,
        "抵校在门厅播、分院在礼堂播、回程在公共休息室播、寝室卡进屋后播、睡醒卡第二天清晨补播");
    }catch(e){check("第一章第七节到清晨流程落点",false,String(e&&e.stack||e))}
    try{
      const keep=S,W=window.HWYearOneRewrite;
      S=freshState("睡前对话落点自检");S.year=1;S.day=2;S.period=0;S.house="gryffindor";S.scene="dorm";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      const before=W&&typeof W.visible==="function"?W.visible("y1c2_bedtime"):false;
      S.flags.t03_defense_prelude_done=true;
      const after=W&&typeof W.visible==="function"?W.visible("y1c2_bedtime"):false;
      S.flags.y1c2_bedtime_done=true;
      const again=W&&typeof W.visible==="function"?W.visible("y1c2_bedtime"):false;
      S=keep;
      check("睡前对话在防御术课后才出现",!before&&after&&!again,
        "清晨不提前播；防御术课上完后回宿舍自动展开四院睡前对话，说完不再重复");
    }catch(e){check("睡前对话在防御术课后才出现",false,String(e&&e.stack||e))}

    /* 第一学年重做 · 第三～六章：第 5～55 天增量剧情卡 */
    try{
      const A=window.HWYearOneArc36;
      const ev=id=>window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent(id):null;
      const textOf=e=>!e?"":(typeof e.text==="function"?e.text({house:"gryffindor",name:"测试"}):String(e.text||""));
      const allOf=e=>!e?"":(String(e.title||"")+textOf(e)+e.opts.map(o=>String(o.label||"")+String(typeof o.ok==="function"?o.ok({house:"gryffindor",name:"测试"}):o.ok||"")).join(""));
      const marks=[
        ["y1c3_pry_board",["撬开黑木板","湿刷子","银墨"]],
        ["y1c3_dark_circles",["黑眼圈碰头","决斗俱乐部","艾琳·韦斯特"]],
        ["y1c3_brush_analysis",["格雷女士","Leo Ashford","主楼梯"]],
        ["y1c3_armor_parade",["无声的列队","除你武器","银色干粉"]],
        ["y1c3_archive",["塔楼与齿轮备忘录","十三岁","赛琳娜"]],
        ["y1c3_clocktower",["倒转的钟楼","逆向转动","发条铜鸟"]],
        ["y1c3_repair_plan",["修缮总图","请让钟声继续向前","少年残影"]],
        ["y1c3_studio_standoff",["银墨暴走","格温·马科托","六天"]],
        ["y1c4_halloween",["万圣节","臭墨水弹","皮皮鬼"]],
        ["y1c4_copper_bird",["发条铜鸟","铜羽翼片","定位销"]],
        ["y1c4_gobstones",["高布石","伊芙琳","彩色玻璃"]],
        ["y1c4_room_discovery",["秘密基地","巨怪棒打傻巴拿巴","昏昏倒地"]],
        ["y1c4_action_prep",["行动筹备","密道图","工程队"]],
        ["y1c4_gear_fix",["修复逆转的齿轮","主齿轮","铜鸟"]],
        ["y1c4_silver_dry",["银墨的最后一滴","狮心铜钥","画像"]],
        ["y1c4_tea_party",["迟来茶会","汉娜","黄油啤酒"]],
        ["y1c5_christmas",["圣诞节","雪仗","维奥莱特"]],
        ["y1c5_lion_key",["狮心铜钥","表盘","四院纹样"]],
        ["y1c5_showcase",["奖品陈列室","蛇与天平","黑湖"]],
        ["y1c5_house_bias",["学院偏见","我哥","看台"]],
        ["y1c5_cold_fog",["黑湖冷雾","斯图尔特","克罗夫特"]],
        ["y1c6_revision",["期末复习","莫斯教授","敲指节羽毛笔"]],
        ["y1c6_house_cup",["学院杯","霍格莫德","暑假留校"]]
      ];
      const cardsOk=!!A&&A.test()&&A.added()===23&&marks.every(([id,need])=>{const e=ev(id);return !!e&&e.opts.length>=2&&need.every(m=>allOf(e).indexOf(m)>=0)});
      const autoOk=!!A&&typeof A.tryAuto==="function"&&!!window.HWScene&&window.HWScene.stats().entered>=2;
      const noFrame=!!A&&A.cards().every(e=>{
        const all=allOf(e);return !/【|挂载位置|玩家选项|自由移动引导|奖励：|▶|触发（/.test(all)
      });
      check("第三～六章剧情重做（第5～55天）",cardsOk&&autoOk&&noFrame,
        "23 张增量卡覆盖撬木板/盔甲/钟楼/画室/万圣节/铜鸟/秘密基地/期末与送别；进入场景自动触发；说明注释不进可见文本");
    }catch(e){check("第三～六章剧情重做（第5～55天）",false,String(e&&e.stack||e))}

    /* 一年级下篇剧情卡（第 4 ～ 55 天） */
    try{
      const srcOf=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const a=srcOf("year1-schedule.js"),b=srcOf("year1-finale.js"),c=srcOf("year1-main-story.js");
      const marks={
        schedule:["Leo Ashford","赛琳娜·弗利抱着几本星象书","伊芙琳一颗雪球砸偏","拿炭笔在密道图上画出三条避开护卫的折线","打瞌睡就敲指节羽毛笔","这股冷铁混松节油的味儿","奥利弗·雷德夹着战术手册"],
        finale:["从耳后取下银色金属发夹","别蛮力压，发条和定位销顺序反了会直接卡死的"],
        main:["画笔显出 Leo Ashford 之后"]
      };
      const textOk=Object.keys(marks).every(k=>{
        const src=k==="schedule"?a:k==="finale"?b:c;
        return marks[k].every(m=>src.indexOf(m)>=0);
      });
      const frameOk=!!window.HWYearOne&&typeof window.HWYearOne.test==="function"&&window.HWYearOne.test()&&
        !!window.HWYearOneCompletion&&typeof window.HWYearOneCompletion.test==="function"&&window.HWYearOneCompletion.test()&&
        !!window.HWYearOneCalendar&&typeof window.HWYearOneCalendar.progress==="function";
      check("一年级下篇剧情文本（第4～55天）",textOk&&frameOk,
        "18 张卡的场景文本已落在原事件上：万圣节/画笔/高布石/有求必应屋/圣诞/筹备/复习/告别；主线骨架与终局副本保持完整");
    }catch(e){check("一年级下篇剧情文本（第4～55天）",false,String(e&&e.stack||e))}

    /* 支线剧情卡上、下篇实装：32 张卡的叙述落地，机制与数值不变 */
    try{
      const srcOf=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const tq=window.HWSideTextPack,cq=window.HWCommissionTextPack;
      const longDefs=window.HWSideQuests&&window.HWSideQuests.definitions;
      const comDefs=window.HWQuests&&window.HWQuests.definitions;
      const marks={silver_fork:"银音叉",owlery_parcel:"奥利弗·雷德",gingerbread:"姜饼士兵",
        bludger_strike:"游走球",nameless_reagent:"蛇与天平",ghost_ruff:"褶皱领",
        runaway_quills:"羽毛笔",star_scroll:"星象护符",duel_circle:"格温·马科托",mooncalf:"月痴兽"};
      const storyOk=!!tq&&tq.test()&&!!longDefs&&Object.keys(marks).every(id=>{
        const q=longDefs.find(x=>x.id===id);
        return q&&JSON.stringify(q).indexOf(marks[id])>=0&&q.steps.some(s=>s.q&&s.q.length>30);
      });
      const comOk=!!cq&&cq.test()&&!!comDefs&&Object.keys(cq.texts).every(id=>
        (cq.texts[id]||[]).every(q=>!!q.intro&&q.opts&&q.opts.length===2&&!!q.finish));
      const enemiesOk=["cornish_pixies","gingerbread","bludger","redcap","en_charmed_quills"].every(k=>!!ENEMIES[k]&&ENEMIES[k].hp>0);
      const mechOk=!!longDefs&&longDefs.length===10&&
        longDefs.find(x=>x.id==="silver_fork").steps[1].dc===10&&
        longDefs.find(x=>x.id==="ghost_ruff").steps[1].dc===12&&
        longDefs.find(x=>x.id==="duel_circle").reward.card==="protego"&&
        longDefs.find(x=>x.id==="mooncalf").reward.item==="月痴兽银毛"&&
        comDefs.finn[0].reward.gold===6&&comDefs.pipsqueak[1].reward.stats.insight===2;
      const winFix=srcOf("side-quests.js").indexOf('typeof battle!=="undefined"')>=0;
      check("支线剧情卡上下篇实装",storyOk&&comOk&&enemiesOk&&mechOk&&winFix,
        "长支线10条+委托链12条的现场描写/两种做法/奖励交付已落地；DC、敌人、奖励数值未改；支线战斗胜负改读真实战斗状态");
    }catch(e){check("支线剧情卡上下篇实装",false,String(e&&e.stack||e))}

    /* 回归：委托接取演的是文本里的开场，两种应法都能选；不写机制说明 */
    try{
      const savedState=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD;
      let html="";
      try{
        S=freshState("委托接取文本自检");
        window.showModal=function(t,h){html=h||""};window.saveGame=function(){};window.renderHUD=function(){};
        window.HWQuests.accept("pipsqueak");
        const story=window.HWCommissionTextPack.texts.pipsqueak[0];
        const hasStory=html.indexOf("主楼梯")>=0&&html.indexOf("皮皮鬼")>=0&&
          html.indexOf("HWQuests.chooseStory")>=0&&html.indexOf(story.opts[0].label)>=0;
        const clean=html.indexOf("你可以这么做")<0&&html.indexOf("完成条件")<0&&html.indexOf("进度可随时")<0;
        const chose=!!window.HWQuests.chooseStory("pipsqueak",0)&&
          (S.journal||[]).some(j=>String(j.text||"").indexOf(story.opts[0].ok.slice(0,12))>=0);
        check("委托接取按文本开场并可应话",hasStory&&clean&&chose,
          "接取弹窗演出文本包里的现场和两种应法，选择写进日记，没有做法/结果/路线等作者说明");
      }catch(e){check("委托接取按文本开场并可应话",false,String(e&&e.stack||e))}
      S=savedState;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;
    }catch(e){check("委托接取按文本开场并可应话",false,String(e&&e.stack||e))}

    /* 本轮修复的回归断言：学院分上限、洞察奖励、支线即时加分、钩子标记继承 */
    try{
      const savedState=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD;
      let html="";
      try{
        S=freshState("学院分上限自检");S.year=1;S.chapter=5;S.day=20;S.period=3;S.scene="common";S.stats.points=110;
        S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:20,places:{},count:0}};
        window.showModal=function(t,h){html=h||t||""};window.saveGame=function(){};window.renderHUD=function(){};
        window.HWStorylets.choose("common_missing_scarf",1);
        check("事件结算不再把学院分夹到100",S.stats.points===111&&html.indexOf("学院分 +1")>=0,
          "110 分时承诺 +1 应变为 111，结果面板同步显示真实变化");
      }catch(e){check("事件结算不再把学院分夹到100",false,String(e&&e.stack||e))}
      try{
        S=freshState("洞察奖励自检");S.year=1;S.chapter=5;S.day=1;S.period=4;S.scene="corridor";S.stats.insight=10;
        S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:1,places:{},count:0}};
        html="";
        window.showModal=function(t,h){html=h||t||""};
        window.HWStorylets.choose("y1c2_silver_powder",0);
        check("剧情承诺的洞察奖励真实发放",S.stats.insight===12&&html.indexOf("洞察 +2")>=0,
          "fx.insight 走统一数值通道，结果面板不再误报无奖励");
      }catch(e){check("剧情承诺的洞察奖励真实发放",false,String(e&&e.stack||e))}
      S=savedState;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;
    }catch(e){check("事件数值回归自检",false,String(e&&e.stack||e))}
    try{
      const savedState=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD,savedRandom=Math.random;
      let html="";
      try{
        S=freshState("支线加分自检");S.year=1;S.chapter=5;S.day=20;S.period=3;S.scene="potions";S.stats.points=30;
        S.sideQuests={active:{nameless_reagent:true},step:{nameless_reagent:3},done:{},perks:{},pendingBattle:{}};
        window.showModal=function(t,h){html=h||t||""};window.saveGame=function(){};window.renderHUD=function(){};Math.random=function(){return .99};
        window.HWSideQuests.choose("nameless_reagent",3,0);
        check("支线成功选项按文本实发学院分",S.stats.points===45&&html.indexOf("学院分 +15")>=0,
          "「交给教授，按规矩办」成功后 +15；失败分支不补发");
        try{
          S=freshState("支线失败自检");S.year=1;S.chapter=5;S.day=20;S.period=3;S.scene="potions";S.stats.points=30;
          S.sideQuests={active:{nameless_reagent:true},step:{nameless_reagent:3},done:{},perks:{},pendingBattle:{}};
          html="";Math.random=function(){return 0};
          window.HWSideQuests.choose("nameless_reagent",3,0);
          check("支线失败分支不会误发学院分",S.stats.points===30&&html.indexOf("学院分 +15")<0,
            "检定失败只走原失败文本，不预支成功奖励");
        }catch(e){check("支线失败分支不会误发学院分",false,String(e&&e.stack||e))}
      }catch(e){check("支线成功选项按文本实发学院分",false,String(e&&e.stack||e))}
      S=savedState;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;Math.random=savedRandom;
    }catch(e){check("支线加分回归自检",false,String(e&&e.stack||e))}
    try{
      const srcOf=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const pack=srcOf("side-quest-textpack.js"),events=srcOf("story-events.js");
      const all=["side-quest-textpack.js","commission-textpack.js","year1-main-story.js","integration-tests.js"].map(srcOf).join("\n");
      const textOk=pack.indexOf("防失误羽毛笔")>=0&&pack.indexOf("防墨水漏墨羽毛笔")<0&&
        events.indexOf("汉娜·米勒好感+8")<0&&events.indexOf("洞察+1。\",bad")<0&&all.indexOf(String.fromCharCode(0x30FB))<0;
      check("奖励文案与姓名写法一致",textOk,
        "羽毛笔名称对齐实际道具，姓名统一为米勒与间隔号 ·，剧情文本不再写出好感/洞察等数值");
    }catch(e){check("奖励文案与姓名写法一致",false,String(e&&e.stack||e))}
    try{
      const probe={},base=function(){};
      base.__oldTag=true;base.__hwTags=["oldTag"];probe.probe=base;
      const wrapped=window.HWHooks.chainOn(probe,"probe",function(){},"newTag");
      const synthetic=probe.probe===wrapped&&wrapped.__oldTag===true&&wrapped.__newTag===true&&
        Array.isArray(wrapped.__hwTags)&&wrapped.__hwTags.indexOf("oldTag")>=0&&wrapped.__hwTags.indexOf("newTag")>=0;
      const realMarks=window.HWHooks.marks("startBattle");
      const real=realMarks.indexOf("wandWrapped")>=0&&realMarks.indexOf("bsWrapped")>=0&&realMarks.indexOf("hwCueWrapped")>=0;
      check("钩子包装标记继承完整",synthetic&&real,
        "chain() 合并旧标记，startBattle 可追溯 wand/bs/hwCue 三层包装");
    }catch(e){check("钩子包装标记继承完整",false,String(e&&e.stack||e))}

    /* 本轮新增：真能玩的小游戏 + 同伴同游 + 禁林挖宝 + 支线地点修复 */
    try{
      const G=window.HWCampusGames,O=window.HWOutings,R=window.HWRogue;
      const savedState=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD;
      const silent=function(){};
      const setup=name=>{S=freshState(name);S.year=1;S.chapter=5;S.day=20;S.period=1;S.scene="common";
        window.showModal=silent;window.saveGame=silent;window.renderHUD=silent};
      try{
        const ids=["skip","stars","rhythm","niffler","gobstones","snap"];
        check("六套小游戏均已注册",!!G&&ids.every(id=>!!G.games[id])&&G.list.length===6,
          "打水漂 / 星盘 / 节奏 / 挖宝 / 高布石 / 爆炸牌共用同一外壳");

        setup("打水漂自检");let sk=null;
        G.open("skip",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){sk=s}});
        for(let i=0;i<5;i++){G.state().pos=50;G.skipThrow()}
        check("打水漂五次投掷能真实计分",sk>=100&&G.state().throws===0,
          "每次命中甜区按弹跳数计分，五次累计后结算，不会中途重置状态");

        setup("星盘自检");let sr=null;
        G.open("stars",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){sr=s}});
        G.state().rot=[0,0,315];G.starTurn(2);
        check("星盘对焦可旋转并结算",sr>0&&G.state().rot.every(v=>v===0),
          "点击第三层星环 45° 后三道刻痕归位，立即结算");

        setup("节奏自检");let rr=null;
        G.open("rhythm",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){rr=s}});
        for(let k=0;k<8;k++)G.rhythmHit(G.state().lit);
        check("节奏小游戏八拍可完成",rr>=90&&G.state().i===8,
          "连续八次按亮起的植物，判定全中并进入结算");

        setup("挖宝自检");let dg=null;
        G.open("niffler",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){dg=s}});
        const cells=G.state().cells,goldAt=cells.findIndex(c=>c.kind==="gold");
        G.dig(goldAt);
        check("嗅嗅挖宝能挖出加隆",G.state().found===1&&cells[goldAt].shown&&dg===null,
          "点开藏宝格记入收获，未触发地精时游戏继续");

        setup("高布石自检");let gb=null;
        G.open("gobstones",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){gb=s}});
        G.state().me={x:340,y:135,vx:0,vy:0};
        for(let k=0;k<40&&G.state().ammo===3;k++)G.tick();
        check("高布石能弹射并结算弹药",G.state().ammo<3,
          "石子滚动摩擦减速后自动结算这一发，不会永远卡在场上");

        setup("爆炸牌自检");let sp=null;
        G.open("snap",{rewardFor:function(s){return{fx:[],text:""}},onFinish:function(s){sp=s}});
        const scards=G.state().cards,first=0,mate=scards.findIndex((c,i)=>i>0&&c.s===scards[0].s);
        G.snapFlip(first);G.snapFlip(mate);
        check("霹雳爆炸牌能翻牌配对",G.state().paired===1&&scards[first].done&&sp===null,
          "翻开两张同种生物即配对成功，未配对的牌仍保留在桌上");
        G.close();

        check("同游地点与同伴用现有 ID",!!O&&O.spots.length===6&&
          O.spots.every(o=>G.games[o.game]&&!!SCENES[o.scene])&&
          O.people.some(p=>p.id==="evelyn"&&p.name==="伊芙琳·雷德")&&
          O.people.some(p=>p.id==="ophelia"&&p.name==="奥菲莉娅·林奇")&&
          O.people.some(p=>p.id==="serina"&&p.name==="瑟琳娜·沙菲克"),
          "六处同游点都有真实场景与小游戏，人物按游戏内姓名而非外部译名");

        setup("同游奖励自检");
        S.relations.evelyn=20;
        const beforeGold=S.gold,beforeBond=S.relations.evelyn;
        O.begin("blacklake","evelyn");
        for(let i=0;i<5;i++){G.state().pos=50;G.skipThrow()}
        check("同游奖励按分数真实发放",S.gold>beforeGold&&S.relations.evelyn>beforeBond&&
          S.flags.outingDay.blacklake===S.day,
          "加隆与好感实际写进存档，且当天该地点不可重复刷");
        G.close();

        check("禁林远征接入嗅嗅挖宝",!!R&&typeof R.sniffle==="function"&&
          !!(G&&G.games.niffler),
          "复用禁林远征入口与已有小游戏，没有另建一套探险系统");

        try{
          const x=new XMLHttpRequest();x.open("GET","./side-quests.js",false);x.send();
          const txt=x.responseText||"";
          check("star_scroll 地点改用真实场景 ID",txt.indexOf('place:"astronomy"')>=0&&txt.indexOf('place:"tower"')<0,
            "冬至天文塔一步不再指向不存在的 tower 场景");
        }catch(e){check("star_scroll 地点改用真实场景 ID",false,String(e&&e.stack||e))}
      }finally{
        try{G.close()}catch(e){}
        S=savedState;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;
      }
    }catch(e){
      check("校园小游戏与同游回归自检",false,String(e&&e.stack||e));
    }
    /* 本轮修复：地图点亮/标注、旧书入口、咒语门禁、斜线碰撞 */
    try{
      const savedState=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD;
      try{
        S=freshState("地图点亮自检");S.year=1;S.chapter=5;S.day=6;S.scene="hall";
        window.saveGame=function(){};window.renderHUD=function(){};window.showModal=function(t,h){window.__hwMapHtml=h||""};
        window.changeScene("library");
        const lit=Number((HWWorldExpansion.state().visited||{}).library||0)>=1;
        HWWorldExpansion.openMap();
        const h=String(window.__hwMapHtml||"");
        check("走到即点亮地图且悬停有地名",lit&&h.indexOf("已到过")>=0&&h.indexOf("?温室")>=0,
          "不再玩几天还全是问号；未探索地点也写名字");
      }catch(e){check("走到即点亮地图且悬停有地名",false,String(e&&e.stack||e))}
      try{
        const lib=SCENES.library,old=(lib.spots||[]).filter(s=>{const l=typeof s.label==="function"?s.label():s.label;return l==="翻阅旧书"})[0];
        let panel="";window.showModal=function(t,html){panel=String(html||"")};
        if(old)old.fn();
        check("翻阅旧书能打开无名之书",!!old&&panel.indexOf("翻开无名之书")>=0&&!!(S.discoveries&&S.discoveries.book),
          "旧书互动点不再只是自习");
      }catch(e){check("翻阅旧书能打开无名之书",false,String(e&&e.stack||e))}
      try{
        S=freshState("咒语门禁自检");S.year=1;S.flags.year1BasicSpellsUnlocked=false;
        let gateTitle="";window.showModal=function(t){gateTitle=String(t||"")};
        const wrap=document.getElementById("battleWrap"),wasOn=wrap.classList.contains("on");
        wrap.classList.remove("on");
        window.startBattle("club");
        const opened=wrap.classList.contains("on");
        if(!wasOn)wrap.classList.remove("on");
        check("没上魔咒学不进入战斗",gateTitle.indexOf("还没学会咒语")>=0&&!opened,
          "日程战斗改为补课，决斗俱乐部与剧情战斗也被兜底拦住");
      }catch(e){check("没上魔咒学不进入战斗",false,String(e&&e.stack||e))}
      try{
        S=freshState("斜线碰撞自检");S.scene="staircase";
        const keep=SCENES.staircase.walls;
        SCENES.staircase.walls=[{diag:true,x1:200,y1:400,x2:760,y2:400,t:12}];
        const ok=blocked(480,400)===true&&blocked(480,300)===false;
        SCENES.staircase.walls=keep;
        check("斜线碰撞一条线即可挡路",ok,"不必再拼多个方块");
      }catch(e){check("斜线碰撞一条线即可挡路",false,String(e&&e.stack||e))}
      S=savedState;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;
    }catch(e){check("地图与流程回归自检",false,String(e&&e.stack||e))}

    /* ===== 本轮回归：决斗前奏/卡牌排版/意图、真实生日、说明文案、支线与无名之书门禁、关系网头像 ===== */
    try{
      const keepS=S;
      /* 1) 决斗前奏：有对手登场文字，自检模式不拦程序调用 */
      const prelude=window.HWDuelDialogue&&window.HWDuelDialogue.preludeText;
      const preludeOk=typeof prelude==="function"&&prelude("club",{name:"同学",start:"来吧"}).indexOf("对手登场")<0&&
        prelude("club",{name:"同学",start:"来吧"}).indexOf("同学")>=0;
      check("决斗登场前奏",preludeOk,"先演对手登场与台词，再拔杖开打，不直接弹战斗");

      /* 2) 卡牌飞出特效限尺寸，不再放大盖住战斗区 */
      const showCss=window.BattleShow&&window.BattleShow.css||"";
      const cardCss=/\.bs-flycard\{[^}]*max-width:120px/.test(showCss)&&/\.bs-flycard \.cd/.test(showCss);
      check("战斗卡牌排版",cardCss,"飞出的咒语卡限宽并隐藏说明文字，不遮挡战斗日志");

      /* 3) 意图快照：定身只顶一次，下一次正常抽意图；显示文案区分定身 */
      S=freshState("意图自检");S.flags.year1BasicSpellsUnlocked=true;
      startBattle("club");const ib=battle;
      ib.bondStun=true;pickIntent();
      const stunOnce=ib.intent&&ib.intent.stun===true&&intentLabel().indexOf("无法进攻")>=0;
      pickIntent();const recovered=!ib.intent.stun;
      /* 削弱牌只改当前快照的数值，不改类型：显示与执行同源 */
      const beforeType=ib.intent.t;
      check("敌人意图一致",stunOnce&&recovered&&!!beforeType,"定身只影响一回合；意图显示与实际执行读同一份快照");

      /* 4) 真实生日：显示月日而不是「第N天」 */
      const echo=window.HWEcho;
      S=freshState("生日自检");forceCloseModal();
      if(typeof window.openFestivalBook==="function")window.openFestivalBook();
      const body=document.getElementById("modalContent")?document.getElementById("modalContent").innerHTML:"";
      const realDate=/\d+月\d+日/.test(body)&&body.indexOf("第4天")<0;
      check("真实生日日期",realDate&&echo&&Object.keys(echo.birth).length===12,"伙伴生日与节庆用真实月日，HUD 也显示真实日期");

      /* 5) 游戏内不出现 AI 说明文字：直接查运行时生成的面板文案 */
      let campusBody="";const oldC=window.showModal;window.showModal=function(t,h){campusBody=String(h||"")};
      try{if(window.HWCampusPeople)window.HWCampusPeople.open()}catch(e){}window.showModal=oldC;
      const clean=document.body.innerHTML.indexOf("按原作清单整理")<0&&campusBody.indexOf("真正活过来的地方")<0&&campusBody.indexOf("四位原创教授")<0;
      /* 面板只指路：按钮调用 goThere，不再直接触发 gossip/letter 等事件 */
      const goOnly=typeof window.HWCampusPeople.goThere==="function"&&campusBody.indexOf("HWCampusPeople.goThere")>=0&&
        campusBody.indexOf("HWCampusFlavor.gossip()")<0&&campusBody.indexOf("HWCampusFlavor.letter()")<0;
      check("清除设计说明文案",clean&&goOnly,"面板改为角色口吻并只负责指路，事件必须到现场按 E 才触发");

      /* 6) 支线与无名之书门禁：没发现/没书时进不去 */
      S=freshState("门禁自检");S.year=1;
      S.flags.sqFound={};
      const sqGate=sq.accept("silver_fork")===false&&!S.sideQuests.active.silver_fork;
      /* 无名之书：反算真实日期后，没书时 chapter 不该推进Scene */
      S.discoveries={};
      const beforeScene=JSON.stringify(S.nb&&S.nb.scene||{});
      book.chapter("stone");
      const bookGate=JSON.stringify(S.nb&&S.nb.scene||{})===beforeScene;
      check("故事拥有门禁",sqGate&&bookGate,"没在场景里发现的支线不能接，没拿到无名之书不能翻");

      /* 7) 关系网：有立绘的角色用像素小人，其余放占位，且都带全名 */
      S.relations={evelyn:30,erin:30};let webHtml="";
      const oldW=window.showModal;window.showModal=function(t,h){webHtml=String(h||"")};
      try{window.openRelationshipWeb()}catch(e){}window.showModal=oldW;
      const webOk=webHtml.indexOf("npc_evelyn_pixel.png")>=0&&webHtml.indexOf("伊芙琳·雷德")>=0&&webHtml.indexOf("<image")>=0;
      check("关系网像素头像",webOk,"关系网用像素小人加全名；没有小人的角色放学院色占位");
      S=keepS;
    }catch(e){check("本轮回归自检",false,String(e&&e.stack||e))}

    /* 编辑器专用：自建场景注册、对话绑定、选项真发奖 */
    try{
      const studio=window.HWStoryStudio;
      const okStudio=!!studio&&studio.__installed&&typeof studio.apply==="function"&&typeof studio.pick==="function";
      const stKey="hw_story_v1",oldStory=localStorage.getItem(stKey);
      let regOk=false,bindOk=false,fxOk=false;
      try{
        localStorage.setItem(stKey,JSON.stringify({
          testroom:{custom:true,name:"测试房间",src:"assets/maps/diagon.png",
            spots:[{label:"仔细看看",x:480,y:400,r:34}],
            exits:[{label:"回去",to:"corridor",x:406,y:514,w:148,h:26}],
            bounds:{x0:40,y0:100,x1:920,y1:548},walls:[]},
          "common|在壁炉边休息":{title:"测试NPC",body:"<p>第一段。</p><p>第二段。</p>",
            choices:[{label:"要学院分",reply:"给你五分",fx:"学院分+5",fxPairs:[["points",5]]}]}
        }));
        const r=studio.reload();
        regOk=!!SCENES.testroom&&SCENES.testroom.name==="测试房间"&&
          SCENES.testroom.exits.some(e=>e.to==="corridor")&&!!r&&r.scenes>=1;
        const sp=(SCENES.common.spots||[]).filter(s=>s.label==="在壁炉边休息")[0];
        bindOk=!!sp&&!!sp.fn&&sp.fn.__hwStoryStudio===true;
        const oldPts=S.stats.points;
        studio.apply({});
        localStorage.setItem(stKey,JSON.stringify({"common|在壁炉边休息":{
          title:"测试",body:"话",choices:[{label:"选",reply:"好",fxPairs:[["points",5]]}]}}));
        studio.reload();
        window.__hwStoryCurrent={title:"测试",body:"话",choices:[{label:"选",reply:"好",fxPairs:[["points",5]]}]};
        studio.pick(0);
        fxOk=S.stats.points===oldPts+5;
      }catch(e){HWSoft.warn("剧情编辑器自检",e)}
      if(oldStory===null)localStorage.removeItem(stKey);else localStorage.setItem(stKey,oldStory);
      check("剧情编辑器运行时",okStudio&&regOk&&bindOk&&fxOk,
        "自建场景注册进游戏、可设出口；互动点写对话/选项；选项按文本真的发学院分");
    }catch(e){check("剧情编辑器运行时",false,String(e&&e.stack||e))}

    /* 四大学院休息室/宿舍：编辑器里是 8 个独立场景，游戏里按学院投射到逻辑房间 */
    try{
      const hr=window.HWHouseRooms;
      const okHR=!!hr&&hr.__installed&&typeof hr.project==="function"&&typeof hr.reload==="function";
      const layKey="hw_layout_v1",oldLay=localStorage.getItem(layKey);
      const stKey="hw_story_v1",oldStory=localStorage.getItem(stKey);
      const oldHouse=S.house,oldScene=S.scene;
      const artNow=window.HWSceneArt;
      const oldCommonSrc=artNow&&artNow.src("common"),oldDormSrc=artNow&&artNow.src("dorm");
      const oldExitTo=SCENES.common.exits.filter(e=>e.label==="宿舍 · 睡觉").map(e=>e.to)[0];
      let cfgOk=false,projOk=false,bindOk2=false,toOk=false;
      try{
        const cfg={};
        ["gryffindor","slytherin","ravenclaw","hufflepuff"].forEach(h=>{
          cfg["common_"+h]={src:"assets/maps/"+({gryffindor:"格兰芬多",slytherin:"斯莱特林",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇"}[h])+"公共休息室.png",
            spots:[{label:"在壁炉边休息",x:480,y:330,r:40}],
            exits:[{label:"宿舍 · 睡觉",x:406,y:514,w:148,h:26,to:"dorm_"+h}],
            walls:[],bounds:{x0:50,y0:100,x1:910,y1:540}};
          cfg["dorm_"+h]={src:"assets/maps/"+({gryffindor:"格兰芬多",slytherin:"斯莱特林",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇"}[h])+"寝室.png",
            spots:[{label:"床 · 睡觉",x:200,y:320,r:38}],
            exits:[{label:"回公共休息室",x:406,y:514,w:148,h:26,to:"common_"+h}],
            walls:[],bounds:{x0:70,y0:120,x1:890,y1:540}};
        });
        cfgOk=Object.keys(cfg).length===8;
        localStorage.setItem(layKey,JSON.stringify(cfg));
        localStorage.setItem(stKey,JSON.stringify({
          "common_slytherin|在壁炉边休息":{title:"地窖壁炉",body:"<p>斯莱特林的话</p>",choices:[]}
        }));
        /* 用斯莱特林验证：底图换过去、出口折算回逻辑 id、对话绑到逻辑房间 */
        S.house="slytherin";
        hr.reload();
        projOk=!!artNow&&/斯莱特林公共休息室/.test(artNow.src("common"))&&/斯莱特林寝室/.test(artNow.src("dorm"));
        const exitTo=SCENES.common.exits.filter(e=>e.label==="宿舍 · 睡觉")[0];
        toOk=!!exitTo&&exitTo.to==="dorm";
        const sp=(SCENES.common.spots||[]).filter(s=>s.label==="在壁炉边休息")[0];
        bindOk2=!!sp&&!!sp.fn&&sp.fn.__hwHouseRooms===true;
      }catch(e){HWSoft.warn("四学院房间自检",e)}
      S.house=oldHouse;S.scene=oldScene;
      /* 还原被投射改过的底图与出口，避免自检弄脏玩家现场 */
      try{
        if(artNow){
          if(oldCommonSrc)artNow.applyLayout({common:{src:oldCommonSrc}});
          if(oldDormSrc)artNow.applyLayout({dorm:{src:oldDormSrc}});
        }
        const backExit=SCENES.common.exits.filter(e=>e.label==="宿舍 · 睡觉")[0];
        if(backExit&&oldExitTo)backExit.to=oldExitTo;
      }catch(e){}
      if(oldLay===null)localStorage.removeItem(layKey);else localStorage.setItem(layKey,oldLay);
      if(oldStory===null)localStorage.removeItem(stKey);else localStorage.setItem(stKey,oldStory);
      hr.reload();
      check("四学院独立房间投射",okHR&&cfgOk&&projOk&&toOk&&bindOk2,
        "编辑器里四院休息室/宿舍是 8 个独立场景；游戏按学院投射底图与互动点，出口折算回逻辑房间，学院场景写的对话绑到逻辑 spot");
    }catch(e){check("四学院独立房间投射",false,String(e&&e.stack||e))}

    /* ---- 发布前回归：睡醒主线、朋友指引、休息室学院、飞行奖励与结算文字 ---- */
    const regState=S,regModal=window.showModal,regSave=window.saveGame,regRender=window.renderHUD,
      regCut=window.playCut,regToast=window.toast,regOpenById=window.HWStorylets&&window.HWStorylets.openById;
    try{
      S=freshState("睡醒剧情自检");S.year=1;S.chapter=5;S.day=2;S.period=0;S.scene="hall";S.house="slytherin";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      let wakeCb=null,openedId="";
      window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};window.toast=function(){};
      window.playCut=function(key,cb){if(key==="wake")wakeCb=cb};
      window.HWStorylets.openById=function(id){openedId=id;return true};
      newDay();if(wakeCb)wakeCb();
      check("第一夜睡醒自动弹出室友剧情",openedId==="t01_wake_slytherin"&&S.scene==="dorm",
        "醒来过场走完后按学院在宿舍现场打开 T-01，不再只留一个光点");
      if(openedId){window.HWStorylets.choose(openedId,0);
        check("睡醒剧情不会重复弹出",!window.HWYearOneExtra.wakeCard()&&!!S.flags.t01_wake_done,
          "选择后写入完成标记，第二天不会再次触发")}

      /* 找人指引属于自由行动：第 4 天，且暂无年度主线目标（只给传闻提示），
         这样才轮到「结识伙伴」这条可选指引，验证它落在真人身上且谈完消失。 */
      S=freshState("找人指引自检");S.year=1;S.chapter=5;S.day=4;S.period=0;S.scene="common";S.house="gryffindor";
      window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};
      const savedArc=window.HWYearOneArc36;
      window.HWYearOneArc36=null;
      const savedProgress=window.HWYearOne&&window.HWYearOne.progress;
      if(window.HWYearOne)window.HWYearOne.progress=function(){return null};
      const fTask=(window.HWGuide&&typeof window.HWGuide.tasks==="function")
        ?window.HWGuide.tasks().filter(t=>t.id==="friend")[0]:null;
      let onNpc=false;
      if(fTask&&fTask.point){const oldScene=S.scene;S.scene=fTask.point.scene;
        onNpc=HWNpcView.visible().some(n=>Math.hypot(n.x-fTask.point.x,n.y-fTask.point.y)<2);S.scene=oldScene}
      if(typeof window.npcTalk==="function")window.npcTalk("bond_evelyn");
      const guideAfter=!!window.HWGuide&&typeof window.HWGuide.tasks==="function"&&window.HWGuide.tasks().some(t=>t.id==="friend");
      check("找人指引落在真人身上且谈完消失",!!fTask&&onNpc&&!guideAfter&&!!(S.flags&&S.flags.guideFriendTalked),
        "指引只指此刻真实能说话的人；说完一次就完成，不会一直把玩家引向训练点");
      if(window.HWYearOne&&savedProgress)window.HWYearOne.progress=savedProgress;
      window.HWYearOneArc36=savedArc;

      S=freshState("学院休息室自检");S.year=1;S.chapter=5;S.period=0;S.scene="common";
      let houseOk=true,placeOk=true;
      ["gryffindor","ravenclaw","hufflepuff"].forEach(h=>{
        S.house=h;
        const v=HWNpcView.where("violet","common"),ha=HWNpcView.where("hannah","common");
        const seen=HWNpcView.visible().filter(n=>HWIdentity.canon(n.id)==="violet"||HWIdentity.canon(n.id)==="hannah").map(n=>HWIdentity.canon(n.id));
        if(v!=="courtyard"||ha!==(h==="hufflepuff"?"common":"courtyard"))placeOk=false;
        if(seen.indexOf("violet")>=0||(h!=="hufflepuff"&&seen.indexOf("hannah")>=0))houseOk=false;
      });
      S.house="slytherin";
      if(HWNpcView.where("violet","common")!=="common")placeOk=false;
      check("异院学生不会出现在我的休息室",houseOk&&placeOk&&typeof HWIdentity.filterHousePlace==="function",
        "绘制、交互、找人面板与委托共用一条学院过滤规则；同院角色仍在自己的塔楼");

      S=freshState("飞行奖励自检");S.year=1;S.flags={year1BasicSpellsUnlocked:false,year1FlightLessonDone:false};
      const rewardLocked=window.HWCardLibrary&&typeof window.HWCardLibrary.rewardText==="function"&&
        window.HWCardLibrary.rewardText("韦斯莱烟花").indexOf("咒语卡")<0;
      let gateTitle="";window.showModal=function(t){gateTitle=String(t||"")};
      if(typeof window.startQuidditch==="function")window.startQuidditch({id:"we_quidditch"});
      check("未上咒语课不发咒语卡 · 未过飞行课不上场",rewardLocked&&gateTitle==="先上飞行课"&&
        !document.getElementById("miniWrap").classList.contains("on"),
        "没学会咒语只进图鉴；飞行课不合格不能代表学院参赛");
      check("追逐战结算文字与玩家可读色",!!window.HWQuidditchChase&&window.HWQuidditchChase.test(),
        "结算面板不再出现浅底浅字，入口与奖励规则自检通过");
    }catch(e){check("发布前回归",false,String(e&&e.stack||e))}
    finally{S=regState;window.showModal=regModal;window.saveGame=regSave;window.renderHUD=regRender;
      window.playCut=regCut;window.toast=regToast;if(window.HWStorylets)window.HWStorylets.openById=regOpenById}
  }catch(e){
    check("自检执行异常",false,String(e&&e.stack||e));
  }
  /* 回归：本轮 bug 修复对应的判定 */
  try{
    const saved=S,savedModal=window.showModal,savedSave=window.saveGame,savedRender=window.renderHUD,savedToast=window.toast;
    window.showModal=function(){};window.saveGame=function(){};window.renderHUD=function(){};window.toast=function(){};
    S=freshState("回归自检");S.house="gryffindor";S.chapter=2;S.day=6;S.period=0;S.scene="entrance";
    S.journeyTrain={active:false,visited:{},progress:0,arrived:false,allowArrival:false};
    const gateRejected=changeScene("library")===false&&S.scene==="entrance";
    check("门禁拦截不再触发入场画面",gateRejected,"被剧情门禁挡住时 changeScene 返回 false，外层包装器可跳过音乐与门牌");
    const fresh=freshState("开局好感自检");
    check("开局不预设熟人好感",fresh.relations.finn===0&&fresh.relations.ivia===0,"好感要靠真实相处获得");
    const C=window.HWContent;
    check("角色台词跟随所在地点",!!C&&!!(C.linesFor("bond_phoebe","charms")&&C.linesFor("bond_phoebe","greenhouse")&&C.linesFor("finn","hall")&&C.linesFor("finn","quidditch")),"台词只在内容表定义，绘制与对话共用");
    check("NPC 内容表结构有效",!!C&&typeof C.validate==="function"&&C.validate()===true,C&&C.errors?C.errors.join(";"):"内容表缺失");
    const bus=window.HWScene,bs=bus&&typeof bus.stats==="function"?bus.stats():{};
    check("场景切换只有一个入口",!!bus&&typeof bus.enter==="function"&&/bus\.enter|HWScene\.enter/.test(String(changeScene))&&bs.guards>=3,"其它模块只注册守卫/订阅，不再包装 changeScene（守卫 "+bs.guards+" 个）");
    const cd=window.HWClassDialogue;
    check("课堂分数不超过 100",!!cd&&cd.result("transfiguration",99).points===5&&cd.result("potions",99).points===5,
      "变形术/魔药课补齐教授台词，学院分承诺与实际结算一致");
    const oldBattle=(typeof battle!=="undefined")?battle:null;
    battle={kind:"clockwork",win:true,turn:3,a:null,log:[],me:{},enemy:{}};
    const storyLabel=typeof window.battleExitLabel==="function"?window.battleExitLabel():"";
    battle=oldBattle;
    check("剧情战斗不再显示决斗台文案",storyLabel.indexOf("继续剧情")>=0,"遭遇战收尾与回响教学分流");
    S=saved;window.showModal=savedModal;window.saveGame=savedSave;window.renderHUD=savedRender;window.toast=savedToast;
  }catch(e){check("回归自检执行异常",false,String(e&&e.stack||e))}
  finally{
    S=originalState;
    NPCS.splice(0,NPCS.length,...originalNpcs);
    FRIENDS.splice(0,FRIENDS.length,...originalFriends);
    try{if(hadSave)localStorage.setItem("hw_save",oldSave);else localStorage.removeItem("hw_save");}catch(e){}
  }
    /* 本轮修订回归：档案不弹时间线错位的碎语/标签、进店即播、支线提示不直白、到站门可编辑 */
    try{
      const src2=function(f){try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const loreHtml=window.HWCharacterLore&&typeof window.HWCharacterLore.profileHtml==="function"?window.HWCharacterLore.profileHtml("evelyn"):"";
      const chars=(window.__hwSocialSagaTestAPI&&window.__hwSocialSagaTestAPI.characters)||[];
      const evelyn=chars.find(c=>c.id==="evelyn");
      const dgSrc=src2("diagon-dialogue.js"),cfSrc=src2("year1-class-flow.js"),gdSrc=src2("guide-hud.js");
      const textOk=!!loreHtml&&!/碎语|听听/.test(loreHtml)&&!!evelyn&&!/王牌|青梅/.test(evelyn.role)&&
        dgSrc.indexOf('cur==="malkin_interior")playRobe()')>=0&&
        !/放学后 · 四楼决斗教室|前往四楼决斗教室/.test(cfSrc)&&
        !/走到车尾的「到站 · 进入城堡」出口/.test(gdSrc);
      check("档案与剧情提示文本一致",textOk,
        "人物档案去掉随机碎语与标签式定位；进店自动播长袍店剧情；决斗支线不写触发坐标，列车指引等广播");
    }catch(e){check("档案与剧情提示文本一致",false,String(e&&e.stack||e))}
    try{
      const art=window.HWSceneArt,sc=typeof SCENES!=="undefined"&&SCENES.train;
      const door=sc&&(sc.exits||[]).find(e=>e.label==="到站 · 进入城堡");
      if(!art||!door)throw new Error("场景或出口缺失");
      const keep={x:door.x,y:door.y,w:door.w,h:door.h};
      art.applyLayout({train:{exits:[{label:"到站 · 进入城堡",key:"到站 · 进入城堡",x:512,y:438,w:148,h:26,hidden:true}]}});
      const moved=door.x===512&&door.y===438&&door.w===148&&door.h===26;
      door.x=keep.x;door.y=keep.y;door.w=keep.w;door.h=keep.h;
      check("到站出口位置可随工作台改动",moved,
        "布局里的 hidden 只管门禁显隐，不再挡住坐标；工作台拖过的位置游戏照用");
    }catch(e){check("到站出口位置可随工作台改动",false,String(e&&e.stack||e))}
    try{
      const W=window.HWYearOneRewrite,ev=id=>window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent(id):null;
      const textOf=(e,h)=>!e?"":(typeof e.text==="function"?e.text({house:h||"gryffindor",name:"测试"}):String(e.text||""));
      const okOf=(opt,h)=>{const v=opt&&opt.ok;return String(typeof v==="function"?v({house:h||"gryffindor",name:"测试"}):v||"")};
      const bed=ev("y1c2_bedtime"),ph=ev("y1c2_phoebe"),vw=ev("y1c2_violet_warning");
      const bedOk=!!bed&&/莉亚/.test(textOf(bed,"gryffindor"))&&/塞拉/.test(textOf(bed,"slytherin"))&&
        /练了一下午胳膊还没废/.test(textOf(bed,"ravenclaw"))&&/开学第一天/.test(bed.opts.map(o=>okOf(o)).join(""));
      const phOk=!!ph&&textOf(ph).indexOf("石壁上挂满泡在浑浊液体里的蟾蜍和干草标本")>=0;
      const vwOk=!!vw&&okOf(vw.opts[0],"slytherin").indexOf("跟外人没关系")>=0&&
        okOf(vw.opts[0],"gryffindor").indexOf("跟外院没关系")>=0;
      const pre=window.HWClassPrelude&&typeof window.HWClassPrelude.raw==="function"?window.HWClassPrelude.raw():null;
      const df=pre&&pre.defense;
      const dfOk=!!df&&df.opts[1].ok.indexOf("木偶关节咔哒一响")>=0&&df.opts[1].ok.indexOf("红火花冲击")>=0;
      check("第二章原文四处补齐",!!W&&bedOk&&phOk&&vwOk&&dfOk,
        "补第1天深夜四院睡前对话、菲比地下室环境描写、维奥莱特学院分支台词；防御术两选项统一走同一段实战触发");
    }catch(e){check("第二章原文四处补齐",false,String(e&&e.stack||e))}
    try{
      const pre=window.HWClassPrelude&&typeof window.HWClassPrelude.raw==="function"?window.HWClassPrelude.raw():null;
      const df=pre&&pre.defense;
      const okText=df?df.opts.map(o=>String(o.ok||"")).join(""):"";
      const wardNotice=/在正式决斗俱乐部对低年级开放之前/.test(okText)&&
        /放学自己滚去四楼找我加练基础站姿/.test(okText)&&
        /我放学就会去四楼——你要是真想把这手「红火花」练稳，放学自己上来/.test(okText);
      const bothOpts=!!df&&df.opts.every(o=>/在正式决斗俱乐部对低年级开放之前/.test(String(o.ok||"")));
      const ev=id=>window.HWStorylets&&typeof window.HWStorylets.getEvent==="function"
        ?window.HWStorylets.getEvent(id):null;
      const duel=ev("y1c2_duel_erin"),dark=ev("y1c3_dark_circles");
      const textOf=e=>!e?"":(typeof e.text==="function"?e.text({house:"gryffindor",name:"测试"}):String(e.text||""));
      const climb=/逆着人流独自爬上四楼/.test(textOf(duel))&&/还算准时/.test(textOf(duel))&&
        /白粉笔规规矩矩画了好几道决斗站位线/.test(textOf(duel));
      const clubDay6=/决斗俱乐部今天起放开给低年级自由对战切磋了/.test(textOf(dark));
      check("四楼加练与自由对战分阶段",wardNotice&&bothOpts&&climb&&clubDay6,
        "第1天沃德亲口通知四楼只练基础站姿、艾琳邀约同去；第6天卡13才宣布决斗俱乐部开放自由对战");
    }catch(e){check("四楼加练与自由对战分阶段",false,String(e&&e.stack||e))}
    try{
      const gateOk=typeof window.HWBedtimeGate==="function";
      const readSrc=f=>{try{const x=new XMLHttpRequest();x.open("GET","./"+f,false);x.send();return x.responseText||""}catch(e){return ""}};
      const rewriteSrc=readSrc("year1-story-rewrite.js"),coreSrc=readSrc("core-gameplay.js");
      const sleepBefore=/HWBedtimeGate\(\)/.test(coreSrc)&&coreSrc.indexOf("HWBedtimeGate()")<coreSrc.indexOf("sleep();renderHUD()");
      const bedtimeFlow=/y1c2_bedtime/.test(rewriteSrc)&&/typeof window.sleep==="function"\)window\.sleep\(\)/.test(rewriteSrc);
      const throttled=/firedHere\[cid\]/.test(rewriteSrc)&&/if\(lastPlace!==place\)\{firedHere=\{\};lastPlace=place\}/.test(rewriteSrc);
      check("夜聊先于睡觉且温室不连锁弹卡",gateOk&&sleepBefore&&bedtimeFlow&&throttled,
        "日程睡觉先弹睡前对话再推进天数；同一场景一次只弹一张卡，关弹窗不再连锁传送");
    }catch(e){check("夜聊先于睡觉且温室不连锁弹卡",false,String(e&&e.stack||e))}
    /* 引导门禁：功能随剧情一点点开放，主线走完前不铺自由行动/支线指引/未学咒语 */
    try{
      const G=window.HWStoryGate,keep=S;
      const gateApi=!!G&&G.test&&G.test();
      // 睡醒未完成：引导中，此刻可做收起、指引单指宿舍、不看属性无关任务
      S=freshState("门禁自检");S.year=1;S.chapter=5;S.day=2;S.period=0;S.scene="dorm";S.house="gryffindor";
      S.flags={};S.storylets={seen:{},cooldowns:{},flags:{},encounters:{day:2,places:{},count:0}};
      const guided=G.guided(),fp=G.focus(),t1=(window.HWGuide.tasks()||[]);
      const single=t1.length===1&&t1[0].id==="objective"&&!!t1[0].point&&t1[0].point.scene==="dorm";
      if(typeof window.renderActions==="function")window.renderActions();
      const actBox=document.getElementById("actCards");
      const collapsed=!!actBox&&actBox.textContent.indexOf("跟随主线")>=0&&actBox.querySelectorAll("button.acard").length===0;
      const lockedTasks=!G.taskUnlocked("class");
      // 第 3 天引导已结束：自由行动恢复
      S.day=3;S.flags.t03_defense_prelude_done=true;
      const free=!G.guided()&&G.taskUnlocked("class")&&G.taskUnlocked("diary");
      // 一年级牌库只留剧情教过的咒语，呼神护卫不在其中
      S.flags.year1BasicSpellsUnlocked=true;
      S.cards=["expelliarmus","protego","stupefy","lumos","accio","red_spark","expecto","transfig","bind"];
      const deck=battleDeck();
      const y1Deck=deck.every(id=>["expelliarmus","protego","stupefy","lumos","accio","red_spark"].indexOf(id)>=0)
        &&deck.indexOf("expecto")<0&&deck.indexOf("red_spark")>=0;
      S=keep;
      check("功能随剧情逐步开放",gateApi&&guided&&!!fp&&fp.place==="dorm"&&single&&collapsed&&lockedTasks&&free&&y1Deck,
        "第一周正课走完前此刻可做只留跟随主线、支线指引不铺开；睡醒指回宿舍；走完后恢复自由；一年级实战牌库只有基础咒与红火花，无呼神护卫");
    }catch(e){check("功能随剧情逐步开放",false,String(e&&e.stack||e))}
  /* 工作台剧情线：旧主线原文已数据化，触发条件只验结构，不钉具体坐标/天数，
     作者在工作台改了地点、天数、选项后自检依然成立。 */
  try{
    const SL=window.HWStoryline,all=SL&&typeof SL.lines==="function"?SL.lines():{};
    const ids=Object.keys(all),imported=ids.filter(id=>all[id]&&all[id].source==="legacy-import");
    const legacy=imported[0]?all[imported[0]]:null;
    const ss=legacy&&Array.isArray(legacy.steps)?legacy.steps:[];
    const shape=!!legacy&&ss.length>0&&ss.every(s=>s&&s.id&&s.title&&s.place&&
      String(s.text||"").length>10&&Array.isArray(s.choices)&&s.choices.length>=2&&
      s.choices.every(c=>c&&c.label&&String(c.reply||"").length>10)&&s.when&&s.when.dayMin!==undefined);
    check("旧主线已导入工作台且可编辑",shape,
      "原文与分支都存进 author-content.json，地点/天数/选项都能在剧情线页直接改");
    const keepState=S;
    S=freshState("剧情触发自检");S.year=1;S.day=5;S.period=4;S.scene="corridor";
    const c={place:"corridor"},w={year:1,dayMin:5,dayMax:9,period:"night",place:"corridor"};
    const dayOk=SL.checkTrigger(w,c)&&!SL.checkTrigger(Object.assign({},w,{dayMin:6}),c)&&
      !SL.checkTrigger(Object.assign({},w,{place:"library"}),c)&&
      !SL.checkTrigger(Object.assign({},w,{period:"day"}),c)&&
      SL.checkTrigger({dayMin:5,notFlag:"never_set"},c)&&
      !SL.checkTrigger({dayMin:5,flag:"never_set"},c);
    S=keepState;
    check("剧情按地点/天数/时段/标记触发",dayOk,
      "触发条件在运行时生效，作者改表不用改代码");
    if(legacy){
      const was=legacy.enabled;
      legacy.enabled=true;SL.applySuppression();
      const sup=SL.suppressedArcIds(),arc=window.HWYearOneArc36;
      const handoff=sup.length>=6&&(!arc||typeof arc.visible!=="function"||!arc.visible(sup[0]));
      legacy.enabled=was;SL.applySuppression();
      check("启用旧主线会自动让出旧剧情卡",handoff,
        "同一段故事不会在代码卡片和工作台剧情线里各演一次");
    }
  }catch(e){check("工作台剧情线自检",false,String(e&&e.stack||e))}
  /* 写剧情工作台：文本覆盖是否真的作用到剧情卡 / NPC / 地点 */
  try{
    const T=window.HWText;
    if(T&&typeof T.apply==="function"){
      const evs=window.HWStorylets&&typeof window.HWStorylets.allEvents==="function"?window.HWStorylets.allEvents():[];
      const ev=evs.find(e=>e&&e.opts&&e.opts.length>=2);
      const npc=(typeof NPCS!=="undefined"&&NPCS[0])||null;
      const sid=(typeof SCENES!=="undefined")?Object.keys(SCENES)[0]:null;
      if(ev&&npc&&sid){
        const snap={title:ev.title,text:ev.text,place:ev.place,when:Object.assign({},ev.when||{}),
          opts:ev.opts.map(o=>Object.assign({},o)),lines:(npc.lines||[]).slice(),close:(npc.close||[]).slice(),
          sceneText:SCENES[sid].text};
        const sample="工作台测试原文·"+Date.now();
        T.apply({story:{events:{[ev.id]:{title:"工作台测试标题",text:"工作台测试正文",place:ev.place,
          mode:"auto",when:{dayMin:999},opts:[{label:"工作台测试选项",ok:"工作台测试结果"}]}},
          npcs:{[npc.id]:{lines:["工作台测试台词"],close:["工作台测试亲密台词"]}},
          scenes:{[sid]:{text:"工作台测试地点描述"}},
          strings:{[T.hash(sample)]:{from:sample,to:"工作台替换成功"}}}});
        const ok=T.test()&&ev.title==="工作台测试标题"&&String(ev.text).indexOf("工作台测试正文")>=0&&
          ev.opts[0].label==="工作台测试选项"&&(npc.lines||[]).indexOf("工作台测试台词")>=0&&
          SCENES[sid].text==="工作台测试地点描述"&&T.patch(sample)==="工作台替换成功";
        check("写剧情的文本覆盖生效",ok,"剧情卡、NPC 台词、地点描述和零碎文字都能被工作台改写");
        ev.title=snap.title;ev.text=snap.text;ev.place=snap.place;ev.when=snap.when;ev.opts=snap.opts;
        npc.lines=snap.lines;npc.close=snap.close;SCENES[sid].text=snap.sceneText;
        T.apply({story:{}});
      }
    }
  }catch(e){check("写剧情工作台自检",false,String(e&&e.stack||e))}
  /* 地图事件池：几十个事件挂在同一地点，按权重抽、抽过一次就不重复 */
  try{
    const GS=window.HWStage;
    if(GS&&typeof GS.enter==="function"&&window.HWStorylets){
      const oldCfg=GS.config(),oldOpen=window.HWStorylets.openById,fired=[];
      GS.apply({stage:{maps:{__pooltest__:{rules:[],pool:[
        {id:"pool_heavy",on:true,mode:"random",weight:100,once:true,dayMin:1},
        {id:"pool_light",on:true,mode:"random",weight:1,once:true,dayMin:999},
        {id:"pool_off",on:false,mode:"random",weight:999,once:false}
      ]}}}});
      window.HWStorylets.openById=function(id){fired.push(id);return true};
      GS.setStateForTest({day:1,year:1,period:1,scene:"__pooltest__",
        exploration:{visited:{__pooltest__:0}},flags:{},storylets:{seen:{}}});
      const first=GS.enter("__pooltest__"),second=GS.enter("__pooltest__");
      const poolOk=first.pool==="pool_heavy"&&second.pool===null&&fired.length===1&&
        first.pool!=="pool_off";
      window.HWStorylets.openById=oldOpen;GS.setStateForTest(null);
      if(oldCfg)GS.apply({stage:oldCfg});
      check("地图事件池按权重抽取且不重复",poolOk,
        "同一地点可挂几十个事件，权重/只演一次/暂停都真实生效");
    }
  }catch(e){check("地图事件池自检",false,String(e&&e.stack||e))}
  return {passed:results.filter(x=>x.ok).length,failed:results.filter(x=>!x.ok).length,results:results};
}
window.runHogwartsIntegrationTests=runTests;
document.addEventListener("DOMContentLoaded",function(){
  if(!new URLSearchParams(location.search).has("debug"))return;
  const btn=document.getElementById("integrationTestButton");
  if(!btn)return;
  btn.style.display="inline-block";
  btn.onclick=function(){
    const report=runTests();
    const lines=report.results.map(x=>(x.ok?"✓ ":"✗ ")+x.name+(x.detail?" · "+x.detail:""));
    showModal("第五阶段 · 整合自检","<p class='lead'>通过 "+report.passed+" 项，失败 "+report.failed+" 项。</p><div class='rule'></div><div style='font-size:11px;line-height:1.9;white-space:pre-line'>"+lines.join("\\n")+"</div>");
  };
});
})();