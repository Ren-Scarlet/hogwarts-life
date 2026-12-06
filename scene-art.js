/* Hogwarts Life · 手绘场景底图
 * 用玩家提供的手绘地图替换场景底层绘制；互动点、出口、NPC、玩家小人与时段光照照旧叠加。
 * 只替换 sc.draw 里画背景的部分：出口、互动点、NPC、玩家小人、时段光照、氛围层全部照旧叠加。
 * 所有映射坐标集中在本文件，方便试玩后微调；图片加载失败会自动回退到原来的矢量场景。
 */
"use strict";
(function () {
  if (typeof window.HWSceneArt !== "undefined") return;

  var ART = {
    /* 坐标按游戏画布 960x600 量取；原图 1344x756 按高度铺满后左右各裁约 67px。
       互动点放在画出来的门前一两级台阶上，不在门正中，玩家走到街上就能按 E。 */
    diagon: {
      src: "assets/maps/对角巷.png",
      /* 招牌贴近标记下沿，不再悬在门外的街面上 */
      labelNear: true,
      spots: {
        "古灵阁": [130, 190],          /* 银行正门 + 台阶 */
        "奥利凡德魔杖": [397, 190],    /* 圆筒店中央玻璃门 */
        "摩金夫人长袍": [633, 180],    /* 紫色店面中间门 */
        "丽痕书店": [840, 180],        /* 绿色书店中央门 */
        "神奇动物商店": [143, 545],    /* 左下木屋门 */
        "破釜酒吧": [847, 545]         /* 右下半木屋门 */
      },
      /* 手绘地图的可走范围：上排店面 y<195 不可进；下排屋子、栏杆与花坛加墙；
         中央楼梯 x≈420..580 是上下街唯一通道，底部街道放宽到 y=590 便于绕到两家店门口。 */
      bounds: { x0: 28, y0: 195, x1: 932, y1: 590 },
      walls: [
        { x: 0,   y: 330, w: 225, h: 185 },  /* 左下木屋（门前 y>515 可走） */
        { x: 225, y: 360, w: 195, h: 150 },  /* 左栏杆 + 花坛 */
        { x: 580, y: 360, w: 130, h: 150 },  /* 右栏杆 + 花坛 */
        { x: 710, y: 330, w: 250, h: 200 }   /* 右下木屋（门前 y>530 可走） */
      ],
      /* 车站门牌从屋顶挪到右侧街口，玩家走得到 */
      exit: { "前往车站": { x: 878, y: 250, w: 48, h: 92 } }
    },
    platform: {
      src: "assets/maps/车站.png",
      /* 火车与轨道不可站，站台地面才是可走区域；登车点对准画出来的黄色箭头 */
      bounds: { x0: 30, y0: 225, x1: 930, y1: 560 },
      walls: [ { x: 230, y: 0, w: 730, h: 225 } ],
      spots: { "登上火车": [578, 227] },
      /* 铁栏杆要在玩家之后重画一遍：中间横贯那条（玩家截图里踩的）和底部那条。
         rects 用画布坐标，绘制时按 cover 映射回原图采样，玩家可在 layout-editor.html 里自己拖。 */
      foreground: { src: "assets/maps/platform.png", rects: [[0, 310, 960, 30], [0, 550, 960, 50]] }
    },
    train: {
      src: "assets/maps/列车内部.png",
      /* 座椅/车门区域不可站，只能走在过道地板上；观景点放在窗下过道边 */
      bounds: { x0: 60, y0: 300, x1: 900, y1: 460 },
      spots: { "看窗外的风景": [[150, 330], [430, 330]] },
      spawn: [480, 430],
      exit: { "到站 · 进入城堡": { x: 406, y: 410, w: 148, h: 26 } }
    },

    /* ===== 六家对角巷店铺室内（玩家新画）：柜台、货架、桌椅不可走，入口留在画面底部门洞 ===== */
    gringotts_interior: {
      src: "assets/maps/古灵阁.png", labelNear: true,
      /* 大厅中央空地可走；妖精柜台在上半部 y<300，两侧长椅不可走 */
      bounds: { x0: 40, y0: 300, x1: 920, y1: 558 },
      walls: [{ x: 0, y: 310, w: 130, h: 200 }, { x: 830, y: 310, w: 130, h: 200 }],
      spots: { "与店主交谈": [480, 322] },
      npcs: { "enc_evelyn": [720, 328] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },
    ollivanders_interior: {
      src: "assets/maps/魔杖店.png", labelNear: true,
      /* 柜台在中央上方，四周是高书架；站在柜台前的地毯区域互动 */
      bounds: { x0: 60, y0: 180, x1: 900, y1: 558 },
      walls: [{ x: 300, y: 240, w: 340, h: 90 }],
      spots: { "与店主交谈": [480, 366] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },
    malkin_interior: {
      src: "assets/maps/服装店.png", labelNear: true,
      /* 工作台在左上、试衣台在右上，地毯中央可走 */
      bounds: { x0: 50, y0: 210, x1: 910, y1: 558 },
      walls: [{ x: 200, y: 235, w: 220, h: 100 }, { x: 545, y: 205, w: 200, h: 150 }],
      spots: { "与店主交谈": [330, 360] },
      npcs: { "enc_violet": [250, 335] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },
    flourish_interior: {
      src: "assets/maps/丽痕书店.png", labelNear: true,
      /* 两张长桌与两边书架不可走，站在桌前过道互动 */
      bounds: { x0: 50, y0: 220, x1: 910, y1: 558 },
      walls: [{ x: 390, y: 215, w: 250, h: 75 }, { x: 390, y: 320, w: 250, h: 90 },
              { x: 250, y: 260, w: 95, h: 145 }, { x: 640, y: 260, w: 95, h: 145 }],
      spots: { "与店主交谈": [480, 440] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },
    petshop_interior: {
      src: "assets/maps/神奇动物商店.png", labelNear: true,
      /* 中央柜台、两侧货架与壁炉不可走 */
      bounds: { x0: 50, y0: 260, x1: 910, y1: 558 },
      walls: [{ x: 420, y: 225, w: 190, h: 95 }, { x: 150, y: 300, w: 205, h: 80 },
              { x: 690, y: 300, w: 185, h: 85 }, { x: 700, y: 135, w: 180, h: 120 }],
      spots: { "与店主交谈": [505, 362] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },
    leaky_interior: {
      src: "assets/maps/破釜酒吧.png", labelNear: true,
      /* 吧台、壁炉和圆桌不可走，站在地毯前的空地互动 */
      bounds: { x0: 40, y0: 280, x1: 920, y1: 558 },
      walls: [{ x: 280, y: 155, w: 300, h: 115 }, { x: 775, y: 245, w: 160, h: 155 },
              { x: 250, y: 330, w: 120, h: 100 }, { x: 600, y: 330, w: 130, h: 100 }],
      spots: { "与店主交谈": [480, 300] },
      exit: { "返回对角巷": { x: 410, y: 522, w: 140, h: 28 } }
    },

    /* ===== 主楼梯：出口贴到画出来的拱门/平台，楼梯与栏杆仍可走（本场景就是要爬楼梯探索） ===== */
    staircase: {
      src: "assets/maps/主楼梯下层.png",
      bounds: { x0: 40, y0: 100, x1: 920, y1: 548 },
      exit: {
        "门厅 · 下楼": { x: 430, y: 100, w: 100, h: 40 },
        "上层楼梯": { x: 864, y: 200, w: 96, h: 70 },
        "决斗俱乐部": { x: 120, y: 390, w: 100, h: 70 },
        "画像走廊": { x: 430, y: 510, w: 100, h: 38 }
      }
    },
    /* 主楼梯上层：另一张俯瞰底图，入口与下层分开摆 */
    staircase_upper: {
      src: "assets/maps/主楼梯上层.png",
      bounds: { x0: 40, y0: 100, x1: 920, y1: 548 },
      exit: {
        "下层楼梯": { x: 406, y: 114, w: 148, h: 26 },
        "图书馆": { x: 40, y: 250, w: 56, h: 80 },
        "教室": { x: 864, y: 250, w: 56, h: 80 },
        "天文塔": { x: 80, y: 380, w: 96, h: 70 },
        "钟楼": { x: 784, y: 380, w: 96, h: 70 },
        "画像走廊 · 高层": { x: 406, y: 514, w: 148, h: 26 }
      }
    },

    /* ===== 决斗俱乐部：手绘底图。中央决斗台不可站，互动点挪到台前空地 ===== */
    duelroom: {
      src: "assets/maps/决斗俱乐部.png", labelNear: true,
      bounds: { x0: 40, y0: 170, x1: 920, y1: 560 },
      walls: [{ x: 250, y: 265, w: 460, h: 150 }],
      spots: { "发起一场咒语对决": [480, 440] },
      exit: { "主楼梯": { x: 420, y: 545, w: 120, h: 40 } }
    },
    /* ===== 一年级两间教室：讲台与展示柜不可走，出口对准画面下方拱门 ===== */
    charms_class: {
      src: "assets/maps/魔咒课教室.png", labelNear: true,
      bounds: { x0: 50, y0: 130, x1: 910, y1: 548 },
      walls: [{ x: 300, y: 130, w: 360, h: 120 }],
      spots: { "今日课程": [480, 270] },
      exit: { "主楼梯 · 上层": { x: 400, y: 528, w: 160, h: 40 } }
    },
    defense_class: {
      src: "assets/maps/黑魔法防御课教室.png", labelNear: true,
      bounds: { x0: 50, y0: 130, x1: 910, y1: 548 },
      walls: [{ x: 360, y: 145, w: 300, h: 155 }, { x: 760, y: 120, w: 160, h: 260 }],
      spots: { "今日课程": [480, 290] },
      exit: { "主楼梯 · 上层": { x: 400, y: 528, w: 160, h: 40 } }
    },

    /* ===== 画像走廊：四院休息室入口手绘底图。互动点/出口/NPC 坐标沿用已调好的，不覆盖 ===== */
    corridor: {
      src: "assets/maps/各个休息室入口.png", labelNear: true
    },

    /* ===== 大礼堂：玩家新画的四院长桌底图。矢量角色层（教授席/分院帽/级长）单独叠加保留 ===== */
    hall: {
      src: "assets/maps/霍格沃兹礼堂.png", labelNear: true, overlayActors: true,
      bounds: { x0: 40, y0: 80, x1: 920, y1: 552 },
      spawn: [480, 520],
      spots: { "吃点东西 · 恢复体力": [480, 490], "城堡闲逛": [300, 250], "分院帽 · 开学宴": [480, 180] },
      exit: { "门厅 · 大理石厅": { x: 40, y: 300, w: 56, h: 80 } }
    },

    /* ===== 图书馆 / 庭院：玩家新画的手绘底图；互动点与出口沿用已调好的坐标 ===== */
    library: {
      src: "assets/maps/图书馆.png", labelNear: true,
      bounds: { x0: 60, y0: 110, x1: 900, y1: 540 },
      spawn: [480, 520],
      spots: { "自习 · 提升学识": [300, 260], "翻阅旧书": [680, 260] },
      exit: { "主楼梯": { x: 406, y: 514, w: 148, h: 26 } }
    },
    courtyard: {
      src: "assets/maps/庭园.png", labelNear: true,
      bounds: { x0: 40, y0: 110, x1: 920, y1: 545 },
      spawn: [480, 170],
      spots: { "在喷泉边坐坐": [480, 240] },
      exit: { "门厅 · 大理石厅": { x: 406, y: 100, w: 148, h: 36 },
              "禁林": { x: 40, y: 280, w: 56, h: 80 },
              "魁地奇球场": { x: 864, y: 280, w: 56, h: 80 },
              "霍格莫德（周末）": { x: 406, y: 514, w: 148, h: 30 } }
    },

    /* ===== 公共休息室 / 宿舍：可在布局工具里换四院底图，互动点与出口按手绘图摆 ===== */
    common: {
      src: "assets/maps/格兰芬多公共休息室.png",
      bounds: { x0: 50, y0: 100, x1: 910, y1: 540 }, walls: [],
      spots: { "在壁炉边休息": [480, 330] },
      exit: { "画像洞口 · 去画像走廊": { x: 432, y: 100, w: 96, h: 26 }, "宿舍 · 睡觉": { x: 406, y: 514, w: 148, h: 26 } }
    },
    dorm: {
      src: "assets/maps/格兰芬多寝室.png",
      bounds: { x0: 70, y0: 120, x1: 890, y1: 540 }, walls: [],
      spots: { "床 · 睡觉": [[200, 320], [760, 320]] },
      exit: { "回公共休息室": { x: 406, y: 514, w: 148, h: 26 } }
    },

    /* ===== 玩家新画的手绘底图：互动点/出口沿用场景原生坐标，这里只挂底图 =====
       坐标与碰撞可在 layout-editor.html 里继续拖；配置层 (layout-config.json) 的 src 会覆盖这里。 */
    entrance: {
      src: "assets/maps/大理石厅.png", labelNear: true
    },
    astronomy: {
      src: "assets/maps/天文塔.png", labelNear: true
    },
    clocktower: {
      src: "assets/maps/钟楼内部.png", labelNear: true
    },
    dungeon: {
      src: "assets/maps/地窖.png", labelNear: true
    },
    bathroom: {
      src: "assets/maps/盥洗室.png", labelNear: true
    },
    greenhouse: {
      src: "assets/maps/温室.png", labelNear: true
    },
    forest: {
      src: "assets/maps/禁林入口.png", labelNear: true
    },
    quidditch: {
      src: "assets/maps/魁地奇球场全景.png", labelNear: true
    }
  };

  var cache = {}, installed = false, imageErrors = [];
  var USER_KEY = "hw_layout_v1", LIVE_KEY = "hw_layout_current";
  var REMOTE_URL = "layout-config.json";  /* 调整工具一键发布后写进仓库的共享布局 */
  var userFronts = {};   /* 玩家在调整工具里拖出来的前景遮挡矩形 */
  var removedLedger = {}; /* 每个场景被「真删除」的元素，写回 LIVE 供工作台恢复 */

  function spotLabelSafe(s) {
    /* 动态标签（如决斗台的「还没开放/发起对决」）用稳定的 key 供布局工具识别，
       否则玩家在引导期拖动后发布的坐标会因文字变化再也匹配不回这个互动点。 */
    if (s && typeof s.key === "string" && s.key) return s.key;
    try {
      var v = typeof s.label === "function" ? s.label() : s.label;
      /* 支线任务光点的 label() 在未激活时返回 null；若原样同步进布局配置，
         工作台 draw() 读 s.label.length 会崩溃，导致保存/发布全部失败。统一转成字符串。 */
      return v == null ? "" : String(v);
    } catch (e) { return ""; }
  }

  /* 把一份布局配置覆盖到场景对象（含剧情后加的互动点） */
  function applyLayout(o) {
    userFronts = {};   /* 换配置时先清掉旧遮挡区，避免残留 */
    if (!o || typeof o !== "object") return false;
    Object.keys(o).forEach(function (id) {
      var sc = SCENES[id]; if (!sc || !o[id]) return;
      /* 编辑器里换的底图：改 ART.src，绘制时按当前 src 取图，刷新即生效 */
      if (typeof o[id].src === "string" && /^assets\//.test(o[id].src) && ART[id]) ART[id].src = o[id].src;
      /* 「真删除」：工作台移入回收站的自带互动点/出口，这里从场景里彻底移除。
         按 kind + key + 同名序号匹配，和编辑器侧 takeOne 的 counts 规则一致；
         找不到就跳过，保证 applyLayout 被多次调用时幂等。删除账本 (removedLedger)
         供 publishLiveLayout 写回，让工作台「从游戏同步」也能拿到回收站内容恢复。 */
      /* 账本直接反映配置声明的删除，多次 applyLayout 也不漂移（同步时据此还原回收站）。 */
      removedLedger[id] = (o[id].removed || []).filter(function (r) {
        return r && (r.kind === "spot" || r.kind === "exit") && r.key;
      }).map(function (r) {
        return { kind: r.kind, key: r.key, label: r.label || r.key, item: r.item };
      });
      var rmCount = {};
      (o[id].removed || []).forEach(function (r) {
        if (!r || (r.kind !== "spot" && r.kind !== "exit") || !r.key) return;
        var arr = r.kind === "exit" ? sc.exits : sc.spots;
        if (!Array.isArray(arr)) return;
        var n = rmCount[r.key] || 0; rmCount[r.key] = n + 1;
        var hits = [];
        for (var i = 0; i < arr.length; i++) {
          var lab = r.kind === "exit" ? arr[i].label : spotLabelSafe(arr[i]);
          if (lab === r.key) hits.push(i);
        }
        if (hits[n] !== undefined) arr.splice(hits[n], 1);
      });
      var counts = {};
      (o[id].spots || []).forEach(function (s) {
        /* key 是元素原来的名字：编辑器里改了显示文字，也还能对回场景里那个点 */
        var key = s.key || s.label;
        var n = counts[key] || 0; counts[key] = n + 1;
        var matches = (sc.spots || []).filter(function (x) { return spotLabelSafe(x) === key; });
        var f = matches[n];
        if (f && typeof s.label === "string" && typeof f.label !== "function") f.label = s.label;
        if (s.hidden === true) { if (f) f.__hwHidden = true; return; }
        if (!f && s.add === true) {
          f = { label: s.label, x: +s.x || 480, y: +s.y || 400, r: +s.r || 34, __hwAdded: true,
                fn: function () { if (typeof showModal === "function") showModal(s.label, "<p class='lead'>" + (s.text || "这里可以仔细看看。") + "</p>"); } };
          (sc.spots = sc.spots || []).push(f);
        }
        if (!f) return;
        delete f.__hwHidden;
        if (typeof s.x === "number" && typeof s.y === "number") { f.x = s.x; f.y = s.y; }
        if (typeof s.r === "number") f.r = s.r;
      });
      (o[id].exits || []).forEach(function (e) {
        var f = (sc.exits || []).filter(function (x) { return x.label === (e.key || e.label); })[0];
        if (f && typeof e.label === "string") f.label = e.label;
        /* 到站门是剧情门禁，显隐由 train-journey 管；布局里的 hidden 不能挡住坐标，
           否则工作台把门拖到任何位置都会被旧配置「hidden:true」直接跳过。 */
        var journeyDoor = !!((f && f.__hwJourneyArrival) || /到站/.test(String(e.key || e.label || "")));
        if (e.hidden === true && !journeyDoor) { if (f) f.__hwHidden = true; return; }
        if (!f && e.add === true) {
          f = { label: e.label, x: +e.x || 400, y: +e.y || 500, w: +e.w || 100, h: +e.h || 40,
                to: e.to || "hall", __hwAdded: true };
          (sc.exits = sc.exits || []).push(f);
        }
        if (!f) return;
        /* 门控类出口（如列车到站门）的显隐由玩法模块按进度管理，布局应用不能把它清掉；
           坐标照常按布局覆盖，所以工作台拖过的位置仍然生效。 */
        if (!journeyDoor) delete f.__hwHidden;
        ["x", "y", "w", "h"].forEach(function (k) { if (typeof e[k] === "number") f[k] = e[k]; });
        if (typeof e.to === "string" && SCENES[e.to]) f.to = e.to;
      });
      /* 玩家在 layout-editor.html 里拖出来的碰撞区和可走范围，游戏直接照用。
         斜线段用 {diag:true,x1,y1,x2,y2,t}，不用再拼一排小方块。 */
      if (Array.isArray(o[id].walls)) {
        sc.walls = o[id].walls.map(function (w) {
          if (w.diag) {
            return { diag: true, x1: +w.x1, y1: +w.y1, x2: +w.x2, y2: +w.y2, t: +w.t || 12 };
          }
          return { x: +w.x, y: +w.y, w: +w.w, h: +w.h };
        }).filter(function (w) {
          if (w.diag) return [w.x1, w.y1, w.x2, w.y2].every(function (n) { return isFinite(n); });
          return [w.x, w.y, w.w, w.h].every(function (n) { return isFinite(n); }) && w.w > 0 && w.h > 0;
        });
      }
      if (o[id].bounds) {
        var b = o[id].bounds;
        if (["x0", "y0", "x1", "y1"].every(function (k) { return isFinite(+b[k]); })) {
          sc.bounds = { x0: +b.x0, y0: +b.y0, x1: +b.x1, y1: +b.y1 };
        }
      }
      if (Array.isArray(o[id].fronts)) {
        /* 工作台既可拖矩形，也可一路点成折线；折线用 {diag:true,...} 一段段保存 */
        userFronts[id] = o[id].fronts.map(function (r) {
          if (r.diag) return { diag: true, x1: +r.x1, y1: +r.y1, x2: +r.x2, y2: +r.y2, t: +r.t || 12 };
          return { x: +r.x, y: +r.y, w: +r.w, h: +r.h };
        }).filter(function (r) {
          if (r.diag) return [r.x1, r.y1, r.x2, r.y2].every(function (n) { return isFinite(n); }) &&
            !(r.x1 === r.x2 && r.y1 === r.y2);
          return [r.x, r.y, r.w, r.h].every(function (n) { return isFinite(n); }) && r.w > 0 && r.h > 0;
        });
      }
    });
    return true;
  }

  /* 代码内置默认坐标，供自检临时还原现场：玩家用调整工具改过的坐标不该让结构断言失败 */
  function defaultLayout() {
    var out = {};
    Object.keys(ART).forEach(function (id) {
      var a = ART[id], r = {};
      if (a.spots) {
        r.spots = [];
        Object.keys(a.spots).forEach(function (label) {
          var v = a.spots[label];
          (Array.isArray(v[0]) ? v : [v]).forEach(function (p) {
            r.spots.push({ label: label, x: p[0], y: p[1] });
          });
        });
      }
      if (a.exit) {
        r.exits = [];
        Object.keys(a.exit).forEach(function (label) {
          var v = a.exit[label];
          if (typeof v === "number") r.exits.push({ label: label, y: v });
          else r.exits.push({ label: label, x: v.x, y: v.y, w: v.w, h: v.h });
        });
      }
      if (a.walls) r.walls = a.walls.map(function (w) { return { x: w.x, y: w.y, w: w.w, h: w.h }; });
      if (a.bounds) r.bounds = { x0: a.bounds.x0, y0: a.bounds.y0, x1: a.bounds.x1, y1: a.bounds.y1 };
      if (a.foreground && a.foreground.rects) {
        r.fronts = a.foreground.rects.map(function (q) { return { x: q[0], y: q[1], w: q[2], h: q[3] }; });
      }
      out[id] = r;
    });
    return out;
  }

  /* 本机在 layout-editor.html 拖好的配置优先 */
  function applyUserLayout() {
    var o = null;
    try { var raw = localStorage.getItem(USER_KEY); o = raw ? JSON.parse(raw) : null; } catch (e) { return false; }
    return applyLayout(o);
  }

  /* 仓库共享布局：只有本机没存过配置时才套用，保证本地调试不被线上覆盖 */
  function applyRemoteLayout() {
    try { if (localStorage.getItem(USER_KEY)) return false; } catch (e) { return false; }
    if (typeof fetch !== "function") return false;
    try {
      fetch(REMOTE_URL, { cache: "no-store" }).then(function (r) {
        return r && r.ok ? r.json() : null;
      }).then(function (o) {
        if (o && typeof o === "object" && !Array.isArray(o)) applyLayout(o);
      }).catch(function (e) { warn("读取线上布局失败", e); });
    } catch (e) { warn("读取线上布局失败", e); }
    return true;
  }

  /* 把当前场景所有互动点/出口写进本地，供调整工具一次同步（含动态新增的点） */
  function publishLiveLayout() {
    try {
      var out = {};
      Object.keys(ART).forEach(function (id) {
        var sc = SCENES[id]; if (!sc) return;
        out[id] = {
          src: (ART[id] && ART[id].src) || undefined,
          spots: (sc.spots || []).map(function (s) {
            var o = { label: spotLabelSafe(s), key: spotLabelSafe(s), x: s.x, y: s.y, r: s.r || 32 };
            if (s.__hwHidden) o.hidden = true;
            if (s.__hwAdded) o.add = true;
            return o;
          }),
          exits: (sc.exits || []).map(function (e) {
            var o = { label: e.label, key: e.label, x: e.x, y: e.y, w: e.w, h: e.h };
            if (e.to) o.to = e.to;
            /* 到站门的显隐属于剧情进度，不写进布局配置，免得发布后反过来锁死位置 */
            if (e.__hwHidden && !e.__hwJourneyArrival && !/到站/.test(String(e.label || ""))) o.hidden = true;
            if (e.__hwAdded) o.add = true;
            return o;
          }),
          walls: (sc.walls || []).map(function (w) {
            if (w.diag) return { diag: true, x1: w.x1, y1: w.y1, x2: w.x2, y2: w.y2, t: w.t || 12 };
            return { x: w.x, y: w.y, w: w.w, h: w.h };
          }),
          bounds: sc.bounds ? { x0: sc.bounds.x0, y0: sc.bounds.y0, x1: sc.bounds.x1, y1: sc.bounds.y1 } : null,
          fronts: (userFronts[id] || (ART[id].foreground ? (ART[id].foreground.rects || []).map(function (r) {
            return { x: r[0], y: r[1], w: r[2], h: r[3] };
          }) : [])).map(function (r) {
            if (r.diag) return { diag: true, x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2, t: r.t || 12 };
            return { x: r.x, y: r.y, w: r.w, h: r.h };
          }),
          /* 回收站：被真删除的自带元素，工作台同步后能列出并恢复 */
          removed: (removedLedger[id] || []).map(function (r) {
            return { kind: r.kind, key: r.key, label: r.label || r.key, item: r.item };
          })
        };
      });
      localStorage.setItem(LIVE_KEY, JSON.stringify(out));
      return out;
    } catch (e) { warn("publishLiveLayout", e); return null; }
  }

  function warn(msg, e) {
    try { if (window.HWSoft && HWSoft.warn) HWSoft.warn("scene-art " + msg, e); } catch (_) {}
  }

  /* 底图统一走 WebP：配置和存档里保存的仍是 .png 路径，只有真正加载时才映射。
     这样老存档、工作台里的旧路径、以及用户后放进来没有 WebP 的新图都能照常工作。 */
  function mapSrc(src) {
    try { if (window.HW_MAP_SRC) return window.HW_MAP_SRC(src); } catch (_) {}
    return src;
  }

  function getImage(src) {
    src = mapSrc(src);
    if (Object.prototype.hasOwnProperty.call(cache, src)) return cache[src];
    var im = null;
    try {
      im = new Image();
      im.addEventListener("error", function () {
        if (imageErrors.indexOf(src) < 0) imageErrors.push(src);
        warn("图片加载失败 " + src);
      });
      im.src = src;
    } catch (e) { warn("new Image", e); im = null; }
    cache[src] = im;
    return im;
  }

  /* 等比铺满画布：1344x756 的素材按高度缩放到 960x600，左右各裁掉约 5%，不变形 */
  function paint(g, img) {
    var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if (!iw || !ih) return false;
    var LW = (typeof W !== "undefined" ? W : 960), LH = (typeof H !== "undefined" ? H : 600);
    var scale = Math.max(LW / iw, LH / ih);
    var sw = Math.min(iw, LW / scale), sh = Math.min(ih, LH / scale);
    var sx = (iw - sw) / 2, sy = (ih - sh) / 2;
    g.drawImage(img, sx, sy, sw, sh, 0, 0, LW, LH);
    return true;
  }

  function ready(img) {
    return !!(img && img.complete && (img.naturalWidth || img.width) > 0);
  }

  function relocate(sceneId, cfg) {
    var sc = SCENES[sceneId];
    if (cfg.spawn && sc.spawn) sc.spawn = { x: cfg.spawn[0], y: cfg.spawn[1] };
    if (cfg.bounds) sc.bounds = cfg.bounds;
    if (cfg.walls) sc.walls = cfg.walls;
    Object.keys(cfg.spots || {}).forEach(function (label) {
      var val = cfg.spots[label];
      var found = (sc.spots || []).filter(function (s) { return spotLabelSafe(s) === label; });
      if (!found.length) return;
      if (Array.isArray(val) && typeof val[0] === "number") {
        found[0].x = val[0]; found[0].y = val[1];
      } else if (Array.isArray(val)) {
        val.forEach(function (p, i) { if (found[i]) { found[i].x = p[0]; found[i].y = p[1]; } });
      }
    });
    /* 含后加的任务标记（如「留意街上的动静」），招牌统一贴回标记下沿 */
    if (cfg.labelNear) (sc.spots || []).forEach(function (s) { s.labelNear = true; });
    /* NPC 初遇位置跟着底图走：按 id 找到角色再改坐标（不复制新对象，保留剧情绑定） */
    if (cfg.npcs && typeof NPCS !== "undefined") {
      Object.keys(cfg.npcs).forEach(function (id) {
        var n = (NPCS || []).filter(function (x) { return x.id === id; })[0];
        var p = cfg.npcs[id];
        if (n && Array.isArray(p)) { n.x = p[0]; n.y = p[1]; }
      });
    }
    Object.keys(cfg.exit || {}).forEach(function (label) {
      (sc.exits || []).forEach(function (e) {
        if (e.label !== label) return;
        var val = cfg.exit[label];
        if (typeof val === "number") e.y = val;
        else if (val && typeof val === "object") {
          if (typeof val.x === "number") e.x = val.x;
          if (typeof val.y === "number") e.y = val.y;
          if (typeof val.w === "number") e.w = val.w;
          if (typeof val.h === "number") e.h = val.h;
        }
      });
    });
  }

  /* 存档里若还站着旧坐标（栏杆、屋顶等新墙内），送回中央楼梯口，避免卡在墙里 */
  function unstick() {
    try {
      if (typeof S === "undefined" || !S || S.scene !== "diagon" || typeof S.px !== "number") return;
      var sc = SCENES.diagon, b = sc.bounds, r = 12, bad = false;
      (sc.walls || []).forEach(function (w) {
        if (S.px + r > w.x && S.px - r < w.x + w.w && S.py + r > w.y && S.py - r < w.y + w.h) bad = true;
      });
      if (S.px < b.x0 + r || S.px > b.x1 - r || S.py < b.y0 + r || S.py > b.y1 - r) bad = true;
      if (bad) { S.px = 480; S.py = 470; }
    } catch (e) { warn("unstick", e); }
  }

  /* 给单个场景套上手绘底图；幂等（__sceneArt 守卫）。供 install() 与 refresh() 共用。
     有些场景由 lore-places.js 等晚于本文件的脚本注册，首次 install 时还没出现，
     需要在同步脚本全部跑完后再 refresh() 补装，否则那几张底图永远不会显示。 */
  function installScene(id) {
      var sc = SCENES[id];
      if (!sc || typeof sc.draw !== "function" || sc.__sceneArt) return;
      var orig = sc.draw;
      var cfg = ART[id];
      var oldBounds = sc.bounds, oldWalls = sc.walls;
      /* 不再在这里 new Image()：旧版 install() 会一次触发 48 张图下载，进游戏必卡。
         真正进入场景、draw 第一次被调用时才加载当前这一张。 */
      relocate(id, cfg);
      applyUserLayout();
      sc.__sceneArtBase = orig;
      sc.draw = function (g, t) {
        var drawn = false;
        /* 每次按当前配置取底图：编辑器里换过素材后刷新游戏就能看到新图 */
        var curSrc = mapSrc((ART[id] && ART[id].src) || cfg.src);
        var curImg = getImage(curSrc);
        if (ready(curImg)) {
          try { drawn = paint(g, curImg); } catch (e) { warn("paint " + id, e); }
        }
        if (!drawn) {
          /* 底图还在下载时先铺中性底色，别把旧矢量场景闪出来。
             只有图片确实加载失败（complete 但没宽高，或.onerror 报过）才回退矢量场景。 */
          var failed = !!(curImg && curImg.complete && !(curImg.naturalWidth || curImg.width)) ||
            imageErrors.indexOf(curSrc) >= 0 || imageErrors.indexOf(mapSrc(cfg.src)) >= 0;
          if (failed) {
            /* 素材挂了就退回原矢量场景，碰撞也要跟着退回去，不然按新墙会挡路 */
            if (!sc.__artFallback) {
              sc.__artFallback = true;
              if (oldBounds) sc.bounds = oldBounds;
              if (oldWalls) sc.walls = oldWalls;
            }
            try { orig.call(this, g, t); } catch (e) { warn("原场景绘制失败 " + id, e); }
          } else if (g && typeof g.fillRect === "function") {
            try {
              var LW = (typeof W !== "undefined" ? W : 960), LH = (typeof H !== "undefined" ? H : 600);
              g.fillStyle = "#201a14"; g.fillRect(0, 0, LW, LH);
            } catch (e) { warn("占位底 " + id, e); }
          }
        }
        /* 底图盖住了矢量背景里的角色：大礼堂要把教授席/分院帽/级长单独叠回来 */
        if (drawn && cfg.overlayActors && typeof SCENES[id].drawActors === "function") {
          try { SCENES[id].drawActors(g, t, true); } catch (e) { warn("角色层 " + id, e); }
        }
        /* 列车原来在场景绘制末尾额外补画一次玩家，保留这层保险（内部按帧去重，不会画两遍） */
        if (id === "train" && window.HWPlayerSprite && typeof window.HWPlayerSprite.draw === "function") {
          try { window.HWPlayerSprite.draw(g, (typeof S !== "undefined" ? S : null), t); } catch (e) { warn("train player", e); }
        }
      };
      sc.__sceneArt = true;
  }

  function install() {
    if (installed) return;
    installed = true;
    /* 出口小门牌不再套旧截图背景：只保留羊皮金边与文字，和手绘地图不打架 */
    try {
      if (typeof DOOR_SIGN !== "undefined") {
        Object.keys(DOOR_SIGN).forEach(function (k) {
          if (DOOR_SIGN[k] && DOOR_SIGN[k].img) delete DOOR_SIGN[k].img;
        });
      }
    } catch (e) { warn("door sign", e); }
    Object.keys(ART).forEach(installScene);
    unstick();
    applyRemoteLayout();
    /* 剧情模块可能在后面才加互动点，延迟同步两轮让调整工具能一次拿到全部。
       每轮先 refresh() 补装晚注册的场景（lore-places.js 等在本文件之后加载），
       再 publishLiveLayout，这样新底图既能显示也能同步进工作台。幂等，不会重复套。 */
    setTimeout(function () { refresh(); publishLiveLayout(); }, 300);
    setTimeout(function () { refresh(); publishLiveLayout(); }, 1500);
  }

  /* 补装晚注册的场景并重新套用本机布局。供 install() 尾部与外部调用。 */
  function refresh() {
    Object.keys(ART).forEach(installScene);
    try { applyUserLayout(); } catch (e) { warn("refresh applyUserLayout", e); }
  }

  window.HWSceneArt = {
    ids: Object.keys(ART),
    src: function (id) { return ART[id] && ART[id].src; },
    errors: function () { return imageErrors.slice(); },
    applyUserLayout: applyUserLayout,
    applyRemoteLayout: applyRemoteLayout,
    applyLayout: applyLayout,
    refresh: refresh,
    defaultLayout: defaultLayout,
    publish: publishLiveLayout,
    editorUrl: "layout-editor.html",
    remoteUrl: REMOTE_URL,
    foreground: function (id) {
      var cfg = ART[id] && ART[id].foreground;
      var drawn = userFronts[id];
      /* 玩家在工作台给任意场景画了遮挡层就要生效，不再要求 ART 里预先声明 foreground */
      if (!cfg && !(drawn && drawn.length)) return null;
      var rects = drawn || (cfg.rects || []).map(function (r) {
        return { x: r[0], y: r[1], w: r[2], h: r[3] };
      });
      var src = (cfg && cfg.src) || (ART[id] && ART[id].src);
      if (!src) return null;
      src = mapSrc(src);
      return { src: src, rects: rects.map(function (r) {
        if (r.diag) return { diag: true, x1: r.x1, y1: r.y1, x2: r.x2, y2: r.y2, t: r.t || 12 };
        return { x: r.x, y: r.y, w: r.w, h: r.h };
      }) };
    },
    test: function () {
      return installed && Object.keys(ART).every(function (id) {
        return !!SCENES[id] && !!SCENES[id].__sceneArt && typeof SCENES[id].__sceneArtBase === "function";
      });
    }
  };

  install();
})();
