/* Hogwarts Life · 底图 PNG -> WebP 映射（由 tools/optimize-maps.py 自动生成，请勿手改）
 * 原 1344x756 PNG 约 70MB，启动时全量下载会卡；这里统一映射到预烘焙的 960x600 WebP。
 * 配置/存档/工作台仍然保存 .png 路径，加载层做一次映射即可，旧存档无需迁移。
 * 用户新放进来、没有对应 WebP 的素材会原样返回，照旧按 PNG 加载。
 */
(function () {
  "use strict";
  var MAP = {
    "assets/maps/1e9a4da1-ed8d-4500-990a-bf3f555cc3ea.png": "assets/maps/1e9a4da1-ed8d-4500-990a-bf3f555cc3ea.webp",
    "assets/maps/diagon.png": "assets/maps/diagon.webp",
    "assets/maps/f0643804-0d93-42a4-b7a8-87522b19ae9f.png": "assets/maps/f0643804-0d93-42a4-b7a8-87522b19ae9f.webp",
    "assets/maps/flourish.png": "assets/maps/flourish.webp",
    "assets/maps/gringotts.png": "assets/maps/gringotts.webp",
    "assets/maps/leaky.png": "assets/maps/leaky.webp",
    "assets/maps/malkin.png": "assets/maps/malkin.webp",
    "assets/maps/ollivanders.png": "assets/maps/ollivanders.webp",
    "assets/maps/petshop.png": "assets/maps/petshop.webp",
    "assets/maps/platform.png": "assets/maps/platform.webp",
    "assets/maps/staircase.png": "assets/maps/staircase.webp",
    "assets/maps/train.png": "assets/maps/train.webp",
    "assets/maps/主楼梯上层.png": "assets/maps/主楼梯上层.webp",
    "assets/maps/主楼梯下层.png": "assets/maps/主楼梯下层.webp",
    "assets/maps/丽痕书店.png": "assets/maps/丽痕书店.webp",
    "assets/maps/会动的楼梯.png": "assets/maps/会动的楼梯.webp",
    "assets/maps/决斗俱乐部.png": "assets/maps/决斗俱乐部.webp",
    "assets/maps/列车内部.png": "assets/maps/列车内部.webp",
    "assets/maps/古灵阁.png": "assets/maps/古灵阁.webp",
    "assets/maps/各个休息室入口.png": "assets/maps/各个休息室入口.webp",
    "assets/maps/图书馆.png": "assets/maps/图书馆.webp",
    "assets/maps/地窖.png": "assets/maps/地窖.webp",
    "assets/maps/大理石厅.png": "assets/maps/大理石厅.webp",
    "assets/maps/大礼堂.png": "assets/maps/大礼堂.webp",
    "assets/maps/天文塔.png": "assets/maps/天文塔.webp",
    "assets/maps/对角巷.png": "assets/maps/对角巷.webp",
    "assets/maps/庭园.png": "assets/maps/庭园.webp",
    "assets/maps/拉文克劳公共休息室.png": "assets/maps/拉文克劳公共休息室.webp",
    "assets/maps/拉文克劳寝室.png": "assets/maps/拉文克劳寝室.webp",
    "assets/maps/斯莱特林公共休息室.png": "assets/maps/斯莱特林公共休息室.webp",
    "assets/maps/斯莱特林寝室.png": "assets/maps/斯莱特林寝室.webp",
    "assets/maps/服装店.png": "assets/maps/服装店.webp",
    "assets/maps/格兰芬多公共休息室.png": "assets/maps/格兰芬多公共休息室.webp",
    "assets/maps/格兰芬多寝室.png": "assets/maps/格兰芬多寝室.webp",
    "assets/maps/温室.png": "assets/maps/温室.webp",
    "assets/maps/盥洗室.png": "assets/maps/盥洗室.webp",
    "assets/maps/破釜酒吧.png": "assets/maps/破釜酒吧.webp",
    "assets/maps/神奇动物商店.png": "assets/maps/神奇动物商店.webp",
    "assets/maps/禁林入口.png": "assets/maps/禁林入口.webp",
    "assets/maps/赫奇帕奇公共休息室.png": "assets/maps/赫奇帕奇公共休息室.webp",
    "assets/maps/赫奇帕奇寝室.png": "assets/maps/赫奇帕奇寝室.webp",
    "assets/maps/车站.png": "assets/maps/车站.webp",
    "assets/maps/钟楼内部.png": "assets/maps/钟楼内部.webp",
    "assets/maps/霍格沃兹礼堂.png": "assets/maps/霍格沃兹礼堂.webp",
    "assets/maps/魁地奇球场.png": "assets/maps/魁地奇球场.webp",
    "assets/maps/魁地奇球场全景.png": "assets/maps/魁地奇球场全景.webp",
    "assets/maps/魔咒课教室.png": "assets/maps/魔咒课教室.webp",
    "assets/maps/魔杖店.png": "assets/maps/魔杖店.webp",
    "assets/maps/黑魔法防御课教室.png": "assets/maps/黑魔法防御课教室.webp",
  };
  window.HW_MAP_SRC = function (src) {
    return (typeof src === "string" && MAP[src]) || src;
  };
  window.HW_MAP_WEBP = MAP;
})();
