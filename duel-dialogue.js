/* duel-dialogue.js —— 按对手 ID 触发的决斗台词库
 * 纯文本注册表：不碰 CARDS / ENEMIES / 伤害 / 意图 / 奖励数值。
 * 取用方式：HWDuelDialogue.get(id, house) → {id,name,start,win,lose}
 * 现有决斗入口（club / club2 / newbie）按玩家学院取 generic_student 四院台词；
 * 具名角色台词在战斗配置带 opponentId / npcId 时精确触发。
 */
(function () {
  "use strict";
  var W = window;
  if (W.HWDuelDialogue && W.HWDuelDialogue.__installed) return;

  var LINES = {
    evelyn: {
      name: "伊芙琳·雷德",
      start: "（挽起袖口握紧魔杖）先说好啊，你要是敢故意放水让我半招，我当场拿扫帚追着你满走廊跑！来真的！",
      win: "（喘匀气一屁股坐地上，不甘心地撇嘴却咧嘴笑了）啧，出手真够快的……行，这局算我输得心服口服！别得意啊，明天我就去补练一晚上的反射，下次准赢回来！",
      lose: "（得意地一收魔杖，又赶紧跑过来拉你一把）哈哈，抓到你的空档了吧！不过你那一下反应也够吓人的——快起来拍拍灰，再来一局还是直接去喝南瓜汁？"
    },
    erin: {
      name: "艾琳·韦斯特",
      start: "（左手黑皮筋绷紧，站在粉笔线另一端）别拿练习当玩闹。重心沉下去，我要用真力气进攻了。",
      win: "（利落收起魔杖抹了把汗，眼神坦然又认真）干得漂亮。你刚才那一瞬假动作骗过我的左手了——把那招留着用，以后真碰上硬茬管用。",
      lose: "（伸手稳稳拉起你，顺手点出毛病）输在念咒前肩膀抬高了半寸，被我看清落点了。记住这个错，拍拍土，明天放学接着对着墙角练十遍。"
    },
    violet: {
      name: "维奥莱特·卡文迪许",
      start: "（黑发一丝不苟，冷绿眼眸微抬）希望你的魔杖功底，比你系领结的手艺强上那么一丁点。请吧。",
      win: "（下巴略微抬高，耳尖泛出极淡的红晕却依然体面收杖）……算你反应还不算太笨。刚才那记侧闪勉强够看——记住，今天只是我大意没换左手，下回别指望走运。",
      lose: "（优雅收起魔杖理顺丝毫未乱的衣袖，语气冷淡）漏洞百出。连基本的护盾衔接都接不上，还是少去禁区乱晃吧——回去多翻两遍书。"
    },
    selena: {
      name: "赛琳娜·弗利",
      start: "（推了推细框眼镜，拿魔杖在空气里虚划过一道精确弧度）别胡乱乱甩咒语，我可不想被你的火花燎着发梢。开始吧。",
      win: "（微微蹙眉收回魔杖，迅速在心里复盘了一遍）……拉丁重音居然没念劈叉，手腕震动角度也比上周准了十五度。哼，勉强算没浪费我这十分钟时间。",
      lose: "（拿着羽毛笔尾端极轻叩了下下巴）左翼防护露了整整三寸破绽，换作高年级一发昏迷咒就结束了。先看懂书上的魔力流向再来站线吧。"
    },
    phoebe: {
      name: "菲比·克洛弗",
      start: "（褐色炸毛短发微微晃动，眼睛闪闪发光）哎，你猜如果把缴械咒和微弱弹力咒混着用会怎么样？咱们实战试一试呗！",
      win: "（兴奋得直拍手，一点没介意袍角沾灰）哇！！刚才你反击时候那束火花居然在半空拐了个弯！快告诉我你怎么做到的，简直比我想的实验还要绝！",
      lose: "（惊呼一声赶紧跑过来拿袖子帮着扑掉火星）哎呀不好意思没收住力！魔杖没弹飞摔坏吧？不过刚刚那一记对撞的光效实在太漂亮了，记下来记下来！"
    },
    hannah: {
      name: "汉娜·米勒",
      start: "（手指紧张地攥着魔杖，小声提醒）那个……我出手不太会控制轻重，要是不小心打疼你了一定喊停啊！",
      win: "（松了口气般收起魔杖，立刻摸兜里掏出小糖块递来）哇你真厉害！我刚才完全反应不过来……快歇歇，吃颗薄荷糖压压惊，这次绝对没放错盐！",
      lose: "（惊得一下子扔掉魔杖扑过来，脸都急白了）对不起对不起！！我不是故意打那么重的——摔疼没？我兜里有诺拉给的小药膏，快坐下擦一擦！"
    },
    nora: {
      name: "诺拉·芬奇",
      start: "（把淡金色长辫拨到肩后，温柔却沉稳地举起魔杖）点到为止，要是哪里不小心擦伤了别硬撑着，我兜里带了白鲜膏。",
      win: "（温声一笑，毫无败兴地收杖点头）反应真敏捷。刚才避开我那道绊脚咒那步滑得特别稳，看来平时下了不少功夫。",
      lose: "（收好魔杖走近蹲下，迅速瞄了眼你的手肘有没有磕破）站姿稍微急了一点，容易扭到脚踝。来，先把衣服拍干净，喝口温水顺口气吧。"
    },
    toby: {
      name: "托比",
      start: "（龇牙咧嘴举起魔杖摆了个自以为很帅的起手式）看好了啊，我昨晚对着卧室衣柜镜子偷练了一套连招——接招！",
      win: "（一屁股坐地上大喘气，抓着鸡窝头哀嚎）不对不对！绝对是我今天鞋带系松了绊了一下！不算不算，等我系紧鞋带再战三百回合！",
      lose: "（先呆滞了两秒自己居然赢了，随后蹦起来得意洋洋叉腰大笑）哈哈哈看见没！！我表哥真没吹牛，我就是天生决斗的料——哎别瞪我啊，我请你喝黄油啤酒总行了吧！"
    },
    oliver: {
      name: "奥利弗·雷德",
      start: "（单手握杖，像在球门前盯梢一样扫了你一眼）让我看看你最近的反应速度跟不跟得上扫帚——别光站着不动，进攻！",
      win: "（意外地挑起眉梢收住魔杖，笑声爽朗）好小子，这记闪身抓空档的眼力绝了！有这反应力，回头练躲游走球肯定一把好手！",
      lose: "（一步上前单手拉起你，顺便指出空档）脚步比眼神慢了半拍。跟在球场上一样，光看对手魔杖尖是来不及的，得学会看肩膀先动哪边。明天再来练！"
    },
    gwen: {
      name: "格温·马科托",
      start: "（随手将硬壳巡逻簿搁在桌角，耳后银发夹泛着冷光）既然敢接下切磋，就拿出真本事来。别指望级长会放水。",
      win: "（略微顿了一拍，手腕一沉收杖微微颔首）嗯……进步确实很快。手腕没发抖，也没有耍滑头。记住今天稳住心神的节奏，以后用得着。",
      lose: "（收杖取下耳后发夹轻揉了揉太阳穴又重新卡好）基本功还是太浮躁。想站得住，先把基础护盾和反手缴械练到闭着眼都不走形再说。"
    },
    generic_student: {
      name: "各院同学",
      gryffindor: {
        start: "来吧，看看谁先站不住！",
        win: "痛快！下次还找你练！",
        lose: "险胜一招！下回别让我抓着破绽！"
      },
      slytherin: {
        start: "别弄脏我的袍子，速战速决。",
        win: "……哼，下次可不会这么容易让你占便宜。",
        lose: "连这都躲不开，未免太难看了。"
      },
      ravenclaw: {
        start: "正好测试一下书上的魔咒理论。",
        win: "出乎意料的角度，我得记进笔记里。",
        lose: "规律推演完全正确，你慢了半秒。"
      },
      hufflepuff: {
        start: "小心点，别伤着彼此啦。",
        win: "哇你太厉害了，喝口水歇会儿吧！",
        lose: "哎呀不好意思！没打疼你吧？"
      }
    }
  };

  var KIND_MAP = { club: "generic_student", club2: "generic_student", newbie: "generic_student" };

  function houseLines(k) {
    if (!k || typeof k !== "string") k = "gryffindor";
    k = k.toLowerCase();
    var g = LINES.generic_student;
    return g[k] || g.gryffindor;
  }

  /* 返回统一结构；具名 ID 精确匹配，generic_student 按学院区分 */
  function get(id, house) {
    if (!id) return null;
    if (id === "generic_student") {
      var h = houseLines(house);
      return { id: "generic_student", name: "各院同学", start: h.start, win: h.win, lose: h.lose };
    }
    var d = LINES[id];
    if (!d || !d.start) return null;
    return { id: id, name: d.name, start: d.start, win: d.win, lose: d.lose };
  }

  /* 战斗入口解析：行动上带 opponentId 或 npcId 时按 ID 精确触发；
     否则现有决斗俱乐部/新生练习按 kind 映射到通用各院同学。 */
  function resolve(battle, house) {
    if (!battle) return null;
    var a = battle.a || {};
    var id = a.opponentId || a.npcId || battle.opponentId || KIND_MAP[battle.kind] || "";
    return get(id, house || (typeof S !== "undefined" && S.house));
  }

  function test() {
    var ids = ["evelyn", "erin", "violet", "selena", "phoebe", "hannah", "nora", "toby", "oliver", "gwen"];
    var ok = ids.every(function (id) {
      var d = LINES[id];
      return d && d.name && d.start.length > 12 && d.win.length > 12 && d.lose.length > 12;
    });
    var houses = ["gryffindor", "slytherin", "ravenclaw", "hufflepuff"];
    return ok && houses.every(function (h) {
      var d = get("generic_student", h);
      return d && d.start.length > 4 && d.win.length > 4 && d.lose.length > 4;
    });
  }

  /* ---------- 登场前奏 ----------
     点「发起对决」后不直接开打：先给一段对手走入场地的演出与台词，
     玩家读完再按「拔杖」。只做演出，不碰战斗对象、抽牌与奖励。 */
  var PRELUDE_SCENE = {
    club: "决斗俱乐部的石厅里腾出了一块空地，四面的看台安静下来。",
    club2: "更高年级的看台也站满了人，石厅里的烛火被穿堂风压低了一截。",
    newbie: "训练场只点了两支蜡烛，对面那个人握杖的手还不太稳。",
    duelroom: "决斗教室里，课桌被推到墙边，中间空出一条粉笔线。"
  };
  function preludeText(kind, d) {
    var scene = PRELUDE_SCENE[kind] || "魔杖尖相向之前，四周的声音慢慢退远。";
    var who = d && d.name ? d.name : "对手";
    var line = d && d.start ? d.start : "（对方举起了魔杖。）";
    return "<p class='lead'>" + scene + "</p>" +
      "<p class='lead' style='color:#8a5a2b'>" + who + "：</p>" +
      "<p style='font-size:14px;line-height:1.9'>「" + line + "」</p>" +
      "<p class='small' style='opacity:.75'>看清对方的起手，再决定先出哪张牌。</p>";
  }
  function installPrelude() {
    if (typeof window.startBattle !== "function" || window.startBattle.__duelPrelude) return;
    var old = window.startBattle;
    var wrapped = function () {
      var kind = arguments[0];
      /* 没上过魔咒学时，原函数会拒绝开战；让它先判，前奏只在真要打的时候出现。 */
      var canFight = true;
      try {
        var s = (typeof S !== "undefined" && S) ? S : (window.S || null);
        if (s && (Number(s.year) || 1) === 1 && !(s.flags && s.flags.year1BasicSpellsUnlocked)) canFight = false;
      } catch (e) {}
      /* 自检模式下不演前奏，避免拦住程序化的战斗调用 */
      var debug = false;
      try { debug = /debug=1/.test(window.location.search); } catch (e) {}
      /* 剧情门禁先于对手登场：没在 T-06 听到开放通知，就不演切磋前奏。
         自检模式交给原函数按既有断言运行，和课堂前奏的处理保持一致。 */
      if (!debug && window.HWClubGate && window.HWClubGate.isClub(kind) && !window.HWClubGate.allow(s, kind)) {
        window.HWClubGate.deny();
        return false;
      }
      if (!canFight || debug || typeof window.showModal !== "function") return old.apply(this, arguments);
      var a = arguments[1];
      var d = get((a && (a.opponentId || a.npcId)) || KIND_MAP[kind] || "", (typeof S !== "undefined" && S && S.house));
      var self = this, args = arguments;
      window.showModal("决斗 · 对手登场", preludeText(kind, d) +
        "<div style='display:flex;gap:8px;margin-top:14px;flex-wrap:wrap'>" +
        "<button class='btn' id='duelPreludeGo'>拔杖 →</button>" +
        "<button class='btn ghost' id='duelPreludeBack'>再等等</button></div>");
      var go = document.getElementById("duelPreludeGo"), back = document.getElementById("duelPreludeBack");
      if (go) go.onclick = function () { if (typeof window.closeModal === "function") window.closeModal(); return old.apply(self, args); };
      if (back) back.onclick = function () { if (typeof window.closeModal === "function") window.closeModal(); };
      return true;
    };
    HWHooks.chain("startBattle", wrapped, "duelPrelude");
  }
  installPrelude();
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", installPrelude);

  W.HWDuelDialogue = {
    __installed: true,
    lines: LINES,
    get: get,
    resolve: resolve,
    preludeText: preludeText,
    test: test
  };
})();
