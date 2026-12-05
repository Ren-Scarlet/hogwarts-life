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
          "她压低声音问：“弗立维教授说符文要按顺序点亮，你说要是反过来点，会不会炸出一朵花？”",
          "“今天不提浇水装置，”菲比飞快把口袋里的喷头塞回去，“那事儿已经过去了。”"
        ],
        greenhouse: [
          "菲比举着滴水的铜喷头：“放心，我把自动浇水装置的阀门拧到最小了——大概吧。”",
          "“你看这株草，我给它接了个会唱歌的小风车。”菲比指着花盆，眼睛亮得吓人。"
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
