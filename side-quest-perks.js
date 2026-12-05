/* ===== 支线 perk 实现层（side-quest-perks.js）=====
   约定：side-quests.js 里每条 reward.perkText 承诺的效果，都必须在这里登记实现。
   integration-tests 会核对「有 perkText 的支线 → 这里必须有登记」，防止再出现「文案写了、代码没做」。

   新增 perk 的顺序：先在这里加实现，再改 perkText。

   登记字段：
     action      行动额外收益      { 行动id: [[中文标签, 数值], ...] }
     manaCap     魔力上限提升      数值（叠加进 mod() 的上限）
     traitBonus  立即结算的换算属性加成（写 S.traitBonus，不写 S.stats）
     duelWin     决斗胜利额外收益  [[中文标签, 数值], ...]
     calm        禁林远征遇敌时直接免战的概率（0~1）
     note        没有被动效果的 perk 必须写清「由谁实现」或「为什么没有」
*/
(function(){
  "use strict";

  var PERKS={
    /* 永久密道：探索城堡时额外获得 胆识 +1 */
    secret_passage:{label:"永久密道",action:{explore:[["胆识",1]]}},
    /* 防失误羽毛笔：笔试检定 DC -1 —— 结算点在 side-quests.js 的 QE_choose */
    study_bonus:{label:"防失误羽毛笔",note:"笔试（智识）检定 DC -1，由 side-quests.js 的 QE_choose 读取 st.perks.study_bonus 实现"},
    /* 热蜂蜜馅饼：一次性道具，使用后体力 +15 —— 结算点在 bond-perks.js 的 useItem */
    kitchen_snack:{label:"热蜂蜜馅饼",note:"奖励物品「热蜂蜜馅饼」由 bond-perks.js 的 useItem 结算：使用后体力 +15"},
    /* 训练扫帚借用券：魁地奇训练时额外获得 胆识 +1 */
    flight_training:{label:"训练扫帚借用券",action:{train:[["胆识",1]]}},
    /* 幽灵的报信：夜游每晚首次化解被抓风险 —— 结算点在 immersive-events.js / campus-systems.js */
    ghost_warning:{label:"幽灵的报信",note:"夜游每晚首次化解被抓风险，由 immersive-events.js 与 campus-systems.js 读取 perks.ghost_warning 实现"},
    /* 速记羽毛笔：图书馆自习学识 +1（早读/自习/深夜自习都算图书馆学习） */
    study_knowledge:{label:"速记羽毛笔",action:{study:[["学识",1]],nightstudy:[["学识",1]],earlystudy:[["学识",1]]}},
    /* 古代星象护符：魔力上限 +15，智识 +2 */
    star_amulet:{label:"古代星象护符",manaCap:15,traitBonus:{intellect:2}},
    /* 决斗新星：决斗胜利后额外获得 名气 +2 */
    duel_star:{label:"决斗新星",duelWin:[["名气",2]]},
    /* 月痴兽银毛：禁林远征遇敌时有 25% 几率直接安抚免战 */
    animal_calm:{label:"月痴兽银毛",calm:0.25}
  };

  function store(){return (typeof S!=="undefined"&&S&&S.sideQuests)||null}
  function owned(name){var s=store();return !!(s&&s.perks&&s.perks[name])}

  /* 行动额外收益：返回 [[标签, 值], ...]，未拥有任何相关 perk 时返回 [] */
  function actionBonus(actionId){
    var out=[];
    Object.keys(PERKS).forEach(function(k){
      if(!owned(k))return;
      var a=PERKS[k].action&&PERKS[k].action[actionId];
      if(a&&a.length)out=out.concat(a);
    });
    return out;
  }

  /* 魔力上限提升点数（叠加进 core-data.js 的 mod() 上限） */
  function manaCap(){
    var n=0;
    Object.keys(PERKS).forEach(function(k){if(owned(k)&&PERKS[k].manaCap)n+=PERKS[k].manaCap});
    return n;
  }

  /* 决斗胜利额外收益 */
  function duelWinBonus(){
    var out=[];
    Object.keys(PERKS).forEach(function(k){if(owned(k)&&PERKS[k].duelWin)out=out.concat(PERKS[k].duelWin)});
    return out;
  }

  /* 禁林远征免战概率 */
  function calmChance(){
    var p=0;
    Object.keys(PERKS).forEach(function(k){if(owned(k)&&PERKS[k].calm)p=Math.max(p,PERKS[k].calm)});
    return p;
  }
  function calmRoll(){var p=calmChance();return p>0&&Math.random()<p}

  /* 立即结算型加成（traitBonus）：在支线完成、perk 写入 st.perks 之后调用一次 */
  function grant(name){
    var p=PERKS[name];if(!p||!owned(name))return [];
    var applied=[];
    if(p.traitBonus&&typeof window.ensureTraitBonus==="function"){
      window.ensureTraitBonus();
      var tb=(typeof S!=="undefined"&&S.traitBonus)||{};
      Object.keys(p.traitBonus).forEach(function(k){
        tb[k]=(Number(tb[k])||0)+Number(p.traitBonus[k]);
        applied.push([k,Number(p.traitBonus[k])]);
      });
      if(typeof S!=="undefined")S.traitBonus=tb;
      if(typeof window.syncTraits==="function")window.syncTraits();
    }
    return applied;
  }

  /* 登记完整性：每个 perk 要么有实现字段，要么有 note 说明由谁实现 */
  function audit(){
    var bad=[];
    Object.keys(PERKS).forEach(function(k){
      var p=PERKS[k];
      var impl=!!(p.action||p.manaCap||p.traitBonus||p.duelWin||p.calm);
      if(!impl&&!p.note)bad.push(k+"：既没有实现字段也没有 note");
    });
    return bad;
  }

  window.HWQuestPerks={
    PERKS:PERKS,owned:owned,actionBonus:actionBonus,manaCap:manaCap,
    duelWinBonus:duelWinBonus,calmChance:calmChance,calmRoll:calmRoll,
    grant:grant,audit:audit,
    test:function(){return audit().length===0&&Object.keys(PERKS).length>=9}
  };
})();
