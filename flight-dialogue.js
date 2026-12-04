/* flight-dialogue.js —— 金色飞贼追逐训练的台词库
 * 纯文本注册表：不碰追逐玩法、计时、得分、扫帚升级与奖励。
 * 起飞台词随机/按陪练对象取一条；场上解说按实时状态播报；
 * 中段喊话按领先/落后触发；结算对话按成绩档位触发。
 */
(function () {
  "use strict";
  var W = window;
  if (W.HWFlightDialogue && W.HWFlightDialogue.__installed) return;

  var TEXT = {
    preflight: {
      oliver: "奥利弗：（夹着战术板按住秒表）一年级不准碰正式联赛，但学校备用彗星能飞起来。今天只练贴地追逐，别抬头看高空，眼睛死死盯住那颗放出去的训练金色飞贼，准备——起飞！",
      evelyn: "伊芙琳：（跨上公用彗星拍拍扫帚柄冲你抬下巴）虽然我哥把我的横扫六星锁进柜子了，骑学校这把破彗星我也照样跑得比你快！来比比谁先追到球门柱那边？",
      toby: "托比：（扒在看台栏杆上拿着纸卷当喇叭）喂——！飞低点啊！别摔下来又让我扛着你跑去校医院！"
    },
    commentary: {
      open: [
        "[场边喊话解说] 漂亮！几乎贴着草皮掠过去了一半——这记压低身子的急转弯可一点不像才上过几堂飞行课的一年级！",
        "[场边喊话解说] 追上去了！距离前面的金属光点只剩不到三个扫帚身位，尾巴风流稳得像粘在轨道上！",
        "[场边喊话解说] 连穿两道风环没减速！看台边缘那几个高年级学长都把下巴抬起来看了！"
      ],
      trouble: [
        "[场边喊话解说] 哎呀——西边球门柱那股横风太大了！扫帚尾猛地一甩，差点把人掀翻进草丛里！",
        "[场边喊话解说] 擦到木环边沿了！扫帚柄直发抖，快往后压重心把高度稳回来！",
        "[场边喊话解说] 不好，目标急转折回看台阴影了，这一脚蹬偏的话可得被甩开大半截！"
      ],
      sprint: [
        "[场边喊话解说] 最后十码！训练飞贼就在前方金色圆环正中央打转——伸手！再往前压半寸就够到了！",
        "[场边喊话解说] 风声全压在耳朵边上了！这最后一段直道，就看谁敢不松手冲到底！"
      ]
    },
    callout: {
      lead: [
        "伊芙琳：（骑着公用扫帚呼啸着从你左翼擦过，红棕短发被风吹得乱翘，冲你大喊）好家伙，压杆压得够狠啊！别以为这样就能甩掉我——下一道门柱见！",
        "奥利弗：（在地面高声喊话）保持那个贴地高度！右手往前探半寸，别急着猛拉扫帚头，让气流顺着尾枝走！",
        "莉亚：太帅了吧！回头借你这手弯道技术去教训斯莱特林那群家伙！"
      ],
      behind: [
        "伊芙琳：（急刹扫帚在半空拐个弯喊过来）喂！你膝盖夹太死了！腿稍微松一松跟着风晃，不然整个木柄都要被你拧断啦！",
        "奥利弗：（眉头皱紧吼过来）别慌！眼睛看前方空档别盯脚底下草皮！把扫帚头微微抬起来两寸！",
        "托比：（在草地边缘蹦着挥手）往左往左——右边那根球门柱下面风小一点！"
      ]
    },
    result: {
      perfect: [
        "奥利弗：（按停怀表盯了一眼指针，抬起头难得露出一丝痛快的笑意）……比我昨天给三年级替补掐的时间还快了三秒。行啊，真不是光靠运气碰上的。暑假别让手感生了锈，二年级校队选拔那天我亲自盯着看你飞。",
        "伊芙琳：（跳下扫帚气喘吁吁一屁股坐到草地上，抓把草叶扔向你鞋背，眼里亮晶晶的不服气却又佩服）行吧行吧……今天这局算你赢了。居然把学校这把老掉牙的破彗星飞出横扫系列的速度……下回可不许藏招啊，明年选拔咱俩一块进队！"
      ],
      good: [
        "奥利弗：（收起秒表点头）弯道控制还差一点点利索，不过贴地冲刺那两下稳得很。一年级刚接触飞行课能飞成这样已经不错了，先下去喝口水擦擦汗。",
        "伊芙琳：（晃着酸痛的手腕走过来碰了下你的肩）不算慢嘛！刚才最后那记急转吓我一跳，差点以为你要一头栽进看台了。走，听说今天礼堂有烤苹果派！"
      ],
      pass: [
        "奥利弗：（合上战术本淡淡道）最后那下太急着伸手抓，差点整个人从扫帚前头滑下去。先记住怎么把扫帚停稳，再想着抢速度，明天放学接着练。",
        "伊芙琳：（递过来一张皱巴巴的糖纸替你拍掉袖口草屑）啧，差点被侧风刮进泥坑里吧？没事，我六岁第一次骑扫帚的时候直接把家里鸡窝顶给掀翻了呢，多飞几次就顺手了。"
      ],
      fail: [
        "奥利弗：（大步走过来扶起你，顺手检查扫帚尾木有没有折断）停下，今天风太乱，动作全变形了。强飞只会摔进校医院让庞弗雷夫人拿白鲜水把你泡起来。先回去揉揉胳膊，把课上的悬浮稳固诀窍想明白再来。",
        "伊芙琳：（急急忙忙刹停扫帚跑过来拉起你的胳膊，眼神紧跟着往你膝盖看）没摔破皮吧？我兜里……啊，创可贴用完了，先拿帕子擦擦泥！我就说这破公用彗星左侧偏风老打转嘛，不算你输，明天咱俩再来报仇！"
      ]
    }
  };

  var PREFLIGHT_ORDER = ["oliver", "evelyn", "toby"];

  function pick(list) {
    if (!list || !list.length) return "";
    return list[Math.floor(Math.random() * list.length)];
  }

  function preflight(who) {
    if (who && TEXT.preflight[who]) return TEXT.preflight[who];
    return TEXT.preflight[PREFLIGHT_ORDER[Math.floor(Math.random() * PREFLIGHT_ORDER.length)]];
  }

  function commentary(kind) {
    return pick(TEXT.commentary[kind] || []);
  }

  function callout(kind) {
    return pick(TEXT.callout[kind] || []);
  }

  /* 成绩档位：S/A 完美、B 合格、C 擦边、D 失败 */
  function result(rank) {
    var k = "good";
    if (rank === "S" || rank === "A") k = "perfect";
    else if (rank === "B") k = "good";
    else if (rank === "C") k = "pass";
    else k = "fail";
    return (TEXT.result[k] || []).slice();
  }

  function test() {
    return Object.keys(TEXT.preflight).length === 3 &&
      TEXT.commentary.open.length === 3 && TEXT.commentary.trouble.length === 3 &&
      TEXT.commentary.sprint.length === 2 &&
      TEXT.callout.lead.length === 3 && TEXT.callout.behind.length === 3 &&
      ["perfect", "good", "pass", "fail"].every(function (k) { return TEXT.result[k].length === 2; });
  }

  W.HWFlightDialogue = {
    __installed: true,
    text: TEXT,
    preflight: preflight,
    commentary: commentary,
    callout: callout,
    result: result,
    test: test
  };
})();
