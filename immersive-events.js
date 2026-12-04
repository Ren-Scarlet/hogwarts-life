"use strict";
/* Hogwarts Life · 沉浸式事件扩充（纯注册表增量）
 * 1) 反直觉课堂事件：魔鬼网越挣扎越紧，停手放松+强光高温才弹开。
 * 2) 夜游拦截博弈：在既有巡夜事件上追加选项，不另起一套流程；幽灵报信真正生效。
 * 3) 二年级/三年级名场面只登记为「待学年开放」数据，当前一年级不会误触发。
 */
(function(){
  if(window.__hwImmersiveEventsLoaded)return;
  window.__hwImmersiveEventsLoaded=true;

  const api=window.HWStorylets;
  if(!api){HWSoft.warn("immersive-events","剧情事件注册表尚未加载");return}

  /* ---------- 1. 反直觉课堂：魔鬼网 ---------- */
  const SNARE=[{
    id:"y1_devils_snare",place:"greenhouse",title:"温室角落的魔鬼网",
    when:{yearMax:1,chapterMin:2},
    text:"温室角落那株看着温驯的深绿色藤蔓突然活了过来，一圈一圈缠住你的手腕和脚踝。斯普劳特教授在另一头忙着，短时间赶不过来。藤叶越收紧，你越觉得胸口发闷——它像是专等你慌张挣扎。",
    opts:[
      {label:"拼命挣扎，再用切割咒劈断藤蔓（越挣越紧）",stat:"courage",dc:16,
        ok:"藤蔓被劈开一道口子，可你的手腕已被勒出两圈红痕。斯普劳特教授赶来时直摇头：「对着魔鬼网使劲，等于喂它力气。」",
        bad:"你每挣一下，藤蔓就缠得更紧一层，整个人被吊得脚尖离地。教授挥杖解开它时，你已经咳得半天缓不过气。",
        fx:{energy:-4},fail:{energy:-10}},
      {label:"立刻停手放松，念荧光闪烁并让火焰咒贴着地面烧过去",stat:"magic",dc:10,
        ok:"强光和热量一起逼上来，魔鬼网像被烫到一样瞬间松手，整片藤叶卷回花盆里。斯普劳特教授拍手大笑：「对了！它怕光怕热，最不怕的就是你跟它较劲！」",
        bad:"你放松得慢了半拍，手背还是被勒出一道红印。教授替你解开藤蔓，让你再对着光练一遍。",
        fx:{energy:2,knowledge:1,clue:"devils_snare"},fail:{energy:-5}},
      {label:"朝隔壁同学喊话，请他拿来白鲜膏和灭火魔杖",stat:"charm",dc:12,
        ok:"隔壁同学举着白鲜膏跑过来，两人一起把藤蔓引开。教授夸你懂得求援，白鲜膏抹上后手臂不再发麻。",
        bad:"喊了半天才有人听见，你的手腕已经青了一圈。教授一边抹药一边说：「下次先停住别动。」",
        fx:{charm:1},fail:{energy:-4}}
    ]
  }];

  /* ---------- 2. 夜游拦截：在已有事件上追加选项 ---------- */
  const ghostOpt=(okText)=>({
    label:"让幽灵爵士飘出来，把巡夜提灯引去另一条走廊（每晚一次）",
    stat:null,dc:0,
    when:{perk:"ghost_warning",dayFlag:"ghostWarnUsed"},
    useFlag:"ghostWarnUsed",
    ok:okText,
    bad:"",
    fx:{energy:1}
  });
  const GHOST_OPT_FILCH=ghostOpt("半透明的学院幽灵从墙里钻出来，故意在洛丽丝夫人面前打了个震天响的哈欠，把猫和费尔奇的视线一并引向走廊另一头。你贴着墙溜进盔甲阴影，连学院分都没被扣。");
  const GHOST_OPT_GWEN=ghostOpt("半透明的学院幽灵从墙里钻出来，冲格温的巡夜灯打了个夸张的哈欠，把她的注意力引向拐角。你趁她回头的工夫贴墙溜走，她只当是自己眼花。");
  const LANTERN_OPTS=[
    {label:"把汉娜给的胡椒粉甜点往反方向一扔，引走洛丽丝夫人",stat:null,dc:0,
      when:{item:"胡椒粉甜点"},
      ok:"甜点在地砖上炸开一团呛人的辣粉，洛丽丝夫人喵地一声窜向另一头。费尔奇追着猫跑远，你趁机闪进盔甲阴影。",
      bad:"",fx:{consumeItem:"胡椒粉甜点",insight:1}},
    {label:"维奥莱特冷着脸报出纯血家族名头，当场免战脱身",stat:null,dc:0,
      when:{relation:{id:"violet",min:31}},
      ok:"维奥莱特把下巴抬得笔直，报出家族名头时连洛丽丝夫人都停住了脚步。巡夜的人不想惹麻烦，冷哼一声转身走了。你的学院分一分没少。",
      bad:"",fx:{relation:{id:"violet",delta:2}}},
    GHOST_OPT_FILCH
  ];
  const GWEN_OPTS=[
    {label:"好感够高时，请格温这次睁一只眼闭一只眼",stat:null,dc:0,
      when:{relation:{id:"gwen",min:31}},
      ok:"格温盯着你的鞋尖看了一会儿，揉了揉太阳穴：「你平时替我分担的那些事，我都记着。这次当我没看见——但只此一次。」她把巡夜灯转向另一边，你全身而退。",
      bad:"",fx:{relation:{id:"gwen",delta:2},energy:1}},
    GHOST_OPT_GWEN
  ];
  const PIPSQUEAK=[{
    id:"y1_pipsqueak_night_toll",place:"corridor",title:"皮皮鬼要收夜游过路费",
    when:{yearMax:1,chapterMin:5,period:4},
    text:"皮皮鬼倒挂在吊灯上，一张小丑脸几乎贴到你鼻尖：「咯咯咯——夜游的小贼！本大爷只要两枚加隆就当没看见，不然我这就喊整层楼都醒过来！」",
    opts:[
      {label:"塞两枚加隆堵住他的嘴",stat:null,dc:0,when:{gold:2},
        ok:"皮皮鬼把金币咬了一下才确信是真的，满意地把嘴捂住，翻个跟头钻进天花板。",
        bad:"",fx:{gold:-2}},
      {label:"用薄荷糖收买他",stat:null,dc:0,when:{item:"薄荷糖"},
        ok:"皮皮鬼抢过薄荷糖塞进帽子里，笑得铃铛乱响：「行啊，今晚本大爷胃口好！」他捂着嘴飞走了。",
        bad:"",fx:{consumeItem:"薄荷糖",charm:1}},
      {label:"骗他血人巴罗正往这边飘过来",stat:"charm",dc:11,
        ok:"皮皮鬼猛地回头，尾巴似的小辫子都竖了起来：「血、血人巴罗？！」他尖叫一声穿墙跑了，连金币都忘了收。",
        bad:"皮皮鬼眯起眼：「骗人！血人巴罗今天在四楼。」他气得把一整把臭气弹扔到你脚边。",
        fx:{courage:1},fail:{energy:-3}},
      {label:"让维奥莱特出面，用名头压住他",stat:null,dc:0,
        when:{relation:{id:"violet",min:31}},
        ok:"维奥莱特只报了半个姓氏，皮皮鬼的笑就僵在脸上，捂着帽子一路怪叫着遁进墙里。",
        bad:"",fx:{relation:{id:"violet",delta:1}}}
    ]
  }];

  let added=0;
  added+=api.addEvents(SNARE.concat(PIPSQUEAK));
  if(api.patchEvent("core_29_red_lantern",{addOpts:LANTERN_OPTS}))added++;
  if(api.patchEvent("core_30_gwen_patrol",{addOpts:GWEN_OPTS}))added++;

  /* ---------- 3. 待学年开放的名场面：只登记，不误触发 ---------- */
  const FUTURE=[
    {id:"mandrake_repot",year:2,subject:"草药学",title:"曼德拉草换盆",
      gimmick:"起手先检查耳罩是否戴紧；没戴就直接拔草，尖叫震晕跳过当天回合。",status:"二年级草药课尚未开放"},
    {id:"trelawney_tea",year:3,subject:"占卜课",title:"茶叶渣乱编",
      gimmick:"照本宣科分数平庸，往血光之灾/不祥黑狗方向瞎编反而满分。",status:"三年级占卜课尚未开放"},
    {id:"hippogriff_bow",year:3,subject:"保护神奇生物课",title:"鹰头马身有翼兽鞠躬",
      gimmick:"看眼睛眨不眨、前蹄刨不刨地，决定鞠躬不动/后退/轻拍；鲁莽靠近吃一爪。",status:"三年级课程尚未开放"}
  ];

  window.HWImmersiveEvents={
    snare:SNARE,pipsqueak:PIPSQUEAK,future:FUTURE,
    counts:function(){return{added:added,events:api.events(),future:FUTURE.length}},
    test:function(){
      const e=api.getEvent("core_29_red_lantern"),g=api.getEvent("core_30_gwen_patrol");
      return !!(api.getEvent("y1_devils_snare")&&api.getEvent("y1_pipsqueak_night_toll")&&
        e&&e.opts.some(o=>o.when&&o.when.perk==="ghost_warning")&&
        g&&g.opts.some(o=>o.when&&o.when.relation&&o.when.relation.min===31)&&FUTURE.length===3);
    }
  };
})();
