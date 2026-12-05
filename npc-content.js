/* Hogwarts Life · npc-content.js
   NPC 内容表：台词与"不要站人"的家具区域只在这里定义一次。
   绘制、点击、指引、对话都读这张表；加新角色先加表，不散落到各个模块。 */
"use strict";
(function () {
  var npcs = {
    finn: {
      linesByScene: {
        hall: [
          "奥利弗端着南瓜汁从长桌那头挤过来：“开学宴上人真多。等场地开放，我带你去看球门。”",
          "他仰头看了看礼堂的天花板：“几百支蜡烛……球场可比这儿冷多了，不过灯一灭，星星也一样亮。”",
          "“今晚先好好睡，明天才有劲训练。”奥利弗把餐盘往你这边推了推。"
        ],
        quidditch: [
          "“等天气好，我带你去球场转转。扫帚这东西，得亲自骑上才知道。”",
          "奥利弗一边擦扫帚一边说：“格兰芬多今年有戏，真的。”",
          "“你的魔杖是什么芯？龙心弦？那可配得上球场上的风。”"
        ]
      }
    },
    portrait: {
      linesByScene: {
        hall: [
          "画框里的骑士从开学宴的喧闹里探出头，压低嗓子朝你抱怨：“这厅里太吵了，我的画框被震歪了半寸。”",
          "骑士瞄了一眼教授席：“分院帽又在那儿打瞌睡。它每年都装睡，其实一个字都没漏听。”",
          "“别急着四处跑，”骑士敲敲画框，“开学宴还没散，走廊里全是找路的新生。”"
        ],
        corridor: [
          "画像里的骑士气呼呼地敲着画框：“我的画歪了三英寸！三英寸！谁干的？”",
          "他忽然压低声音：“我在这城堡待了两百年，见过一间只在迷路时出现的教室。”",
          "“别学我，”骑士说，“我连胡子都长霉了。”"
        ]
      }
    },
    bond_phoebe: {
      linesByScene: {
        charms: [
          "菲比把一小截铜线缠在魔杖上：“我在给杖尖做个自动稳手势的小零件——别担心，这次最多冒一点烟。”",
          "她压低声音问：“皮克林教授说光印要按顺序点亮，你说要是反过来点，会不会炸出一朵花？”",
          "“今天不提浇水装置，”菲比飞快把口袋里的喷头塞回去，“那事儿已经过去了。”"
        ],
        greenhouse: [
          "菲比举着滴水的铜喷头：“放心，我把自动浇水装置的阀门拧到最小了——大概吧。”",
          "“你看这株草，我给它接了个会唱歌的小风车。”菲比指着花盆，眼睛亮得吓人。"
        ]
      }
    },
    evelyn: {
      linesByScene: {
        quidditch: [
          "伊芙琳把擦光剂铁盒塞回护理箱：“那把横扫六星被我哥锁进器材柜了。等我二年级选拔，一定让他看看什么叫真本事。”",
          "“别以为姓雷德就都得会骑扫帚。”她踢了踢草皮，“我叫伊芙琳，跟他不一样。”"
        ],
        courtyard: [
          "伊芙琳掰开一块薄荷夹心糖：“汉娜这次总算没把盐罐当糖霜罐。你尝尝，真的不咸。”",
          "“托比那家伙第一口差点哭出来，还硬夸人家特别提神。”"
        ]
      }
    },
    violet: {
      linesByScene: {
        hall: [
          "维奥莱特把领口暗扣一颗颗抚平：“领口暗扣记得扣到倒数第二颗。苏格兰九月风硬，别第一天到校就在礼堂打喷嚏。”",
          "她从镜面里扫过你的领口：“站直。左肩塌了半寸。”"
        ],
        staircase: [
          "维奥莱特抱着课本站在地下石阶的高一级：“东翼那几块烂木板，别半夜发疯去撬。地窖石缝渗冷潮气，真漏下来我第一个找级长。”"
        ]
      }
    },
    toby: {
      linesByScene: {
        train: [
          "托比掏出一颗浅绿色糖果：“我表哥唬我说分院前得跟山地巨怪摔跤，我信了一整晚。结果帽子根本没提巨怪！”",
          "“汉娜的薄荷糖第二回真的不咸了。你要不要？我先替你试过毒了。”"
        ],
        hall: [
          "托比把袍角绞成麻花：“你说高台屏风后头会不会真藏着巨怪？我怎么没看见？”"
        ]
      }
    },
    erin: {
      linesByScene: {
        duelroom: [
          "艾琳把羊皮纸笔记翻到背面：“一卷正经羊皮纸五个银西可，正反面写满能省半学期。”",
          "“真撞上会动的铁甲，先用除你武器缴械，再瞄缝隙。”她把袖口拉严了些。"
        ]
      }
    },
    nora: {
      linesByScene: {
        greenhouse: [
          "诺拉拍了拍左袍兜：“我爸妈在圣芒戈干了二十年，纱布和白鲜膏都是出门前塞好的。”",
          "“魔药教室火气冲，下回搅拌隔远半步。”她把白药罐拧紧。"
        ]
      }
    },
    selena: {
      linesByScene: {
        library: [
          "赛琳娜用羽毛笔尾端轻叩下巴：“椅子不能提起来放吗？整张松木桌子都在跟着震。”",
          "她从细框眼镜上方扫你一眼：“左边第三格那本少印两个错字，拿去看吧，别拿湿手指折页角。”"
        ]
      }
    },
    ophelia: {
      linesByScene: {
        courtyard: [
          "奥菲莉娅拿干银杏叶指向东翼尽头：“嘘……不要往那边砖缝积水里踩哦。画里头的人，好像一直在哭呀。”",
          "她低头看看一蓝一黄的脚踝，笑了一声：“穿了长袜不冷的。倒是那边滴出来的水才冷呢。”"
        ]
      }
    },
    hannah: {
      linesByScene: {
        courtyard: [
          "汉娜把纸袋往你怀里塞：“这次盐罐上贴了三层大字标签，真的不咸了！求你再尝一颗。”",
          "她羞涩地抹了抹发红的鼻尖：“松饼是我跟厨房小精灵学了三次才烤成的。”"
        ]
      }
    }
  };

  var furniture = {
    hall: [[170, 225, 310, 465], [355, 225, 500, 465], [540, 225, 680, 465], [720, 225, 865, 465], [380, 120, 580, 205]],
    library: [[20, 390, 135, 530], [255, 390, 355, 530], [435, 390, 540, 530], [645, 390, 740, 530], [805, 390, 905, 530]],
    common: [[210, 250, 560, 430], [560, 390, 800, 500]],
    greenhouse: [[180, 300, 420, 470], [520, 300, 780, 470]],
    classroom: [[120, 260, 840, 470]],
    duelroom: [[200, 260, 760, 440]]
  };

  var errors = [];
  function validate() {
    errors.length = 0;
    if (typeof SCENES === "undefined") return false;
    Object.keys(npcs).forEach(function (id) {
      var byScene = npcs[id].linesByScene;
      if (!byScene || !Object.keys(byScene).length) { errors.push(id + " 缺少分场景台词"); return; }
      Object.keys(byScene).forEach(function (scene) {
        if (!SCENES[scene]) errors.push(id + " 的台词场景不存在：" + scene);
        if (!Array.isArray(byScene[scene]) || !byScene[scene].length) errors.push(id + "/" + scene + " 台词为空");
      });
    });
    Object.keys(furniture).forEach(function (scene) {
      if (!SCENES[scene]) errors.push("家具区域场景不存在：" + scene);
    });
    return errors.length === 0;
  }

  window.HWContent = {
    version: 1,
    npcs: npcs,
    furniture: furniture,
    errors: errors,
    validate: validate,
    npcOverride: function (id) { return npcs[id] ? Object.assign({}, npcs[id]) : null; },
    linesFor: function (id, scene) {
      var d = npcs[id];
      return (d && d.linesByScene && scene && d.linesByScene[scene]) || null;
    }
  };
})();
