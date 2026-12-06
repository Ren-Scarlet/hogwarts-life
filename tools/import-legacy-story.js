/* 把 year1-main-story.js 里写死的旧主线原样抽成 author-content.json 的剧情线数据。
 * 只在迁移/更新旧主线时跑一次：node tools/import-legacy-story.js
 * 抽完后作者在 studio.html 里就像普通剧情线一样改，不需要再碰这个文件。 */
"use strict";
const fs = require("fs");
const vm = require("vm");
const path = require("path");

const root = path.join(__dirname, "..");
const src = fs.readFileSync(path.join(root, "year1-main-story.js"), "utf8");
const actionStart = src.indexOf("function action()");
const resolveStart = src.indexOf("function resolve(");
if (actionStart < 0 || resolveStart < 0) throw new Error("找不到 action/resolve");
const actionSrc = src.slice(actionStart, resolveStart);

/* 选项结果：源码里是纯字符串数组，安全地在沙盒里求值 */
const oStart = src.indexOf("const outcomes=[");
const after = src.indexOf("\n if(!Number.isInteger", oStart);
const oEnd = after < 0 ? -1 : src.lastIndexOf("];", after);
if (oStart < 0 || oEnd < 0) throw new Error("找不到 outcomes");
const outcomes = vm.runInNewContext("(" + src.slice(oStart + "const outcomes=".length, oEnd + 1).trim() + ")");
if (!Array.isArray(outcomes) || outcomes.length !== 6) throw new Error("outcomes 阶段数不是 6");

function decode(s) {
  return String(s == null ? "" : s)
    .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ").replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n));
}
function plain(html) {
  return decode(html)
    .replace(/<button[\s\S]*?<\/button>/gi, "")
    .replace(/<\/(p|div|h\d|li)>/gi, "\n").replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .split(/\n+/).map((x) => x.trim()).filter(Boolean).join("\n");
}
function evalTpl(body, extras) {
  const ctx = Object.assign({ s: { flags: { clock_bird_repaired: false } }, preemptive: "", birdHelp: "" }, extras || {});
  return vm.runInNewContext("`" + body + "`", ctx);
}

/* 抓 action() 里六个阶段的正文；阶段 4 取「修复逆转的齿轮」那段 */
const introRe = /modal\("([^"]+)",\s*`([\s\S]*?)`\);/g;
const intros = {};
let m;
while ((m = introRe.exec(actionSrc))) intros[m[1]] = m[2];
const titles = ["哭泣的银墨画像", "无声的列队", "倒转的钟楼", "被封进画中的学徒", "修复逆转的齿轮", "银墨的最后一滴"];
titles.forEach((t) => { if (!intros[t]) throw new Error("找不到正文：" + t); });

const preemptive = "<button class='choice' onclick='HWYearOne.resolve(2,0)'>根据第一夜见过的银墨流向，提醒大家防备地面偷袭</button>";
const birdHelp = "<button class='choice' onclick='HWYearOne.resolve(3,4)'>借助铜鸟的定位齿轮，直接完成最后校准</button>";
const labelRe = /<button[^>]*onclick=['"]HWYearOne\.resolve\((\d+),\d+\)['"][^>]*>([\s\S]*?)<\/button>/gi;
function choicesOf(title) {
  const html = evalTpl(intros[title], { preemptive: preemptive, birdHelp: birdHelp, s: { flags: { clock_bird_repaired: true } } });
  const out = [];
  let x;
  while ((x = labelRe.exec(html))) out[+x[1]] = plain(x[2]);
  labelRe.lastIndex = 0;
  return out.filter(Boolean);
}

const meta = [
  { title: titles[0], place: "corridor", dayMin: 5, period: 4, tip: "第 5 天起 · 夜晚 · 东翼走廊" },
  { title: titles[1], place: "staircase", dayMin: 5, period: 4, tip: "第 5 天起 · 夜晚 · 主楼梯" },
  { title: titles[2], place: "clocktower", dayMin: 6, period: 0, tip: "第 6 天起 · 钟楼内部" },
  { title: titles[3], place: "clocktower", dayMin: 7, period: 0, tip: "第 7 天起 · 钟楼内部" },
  { title: titles[4], place: "clocktower", dayMin: 13, period: 0, tip: "第 13 天起 · 钟楼内部" },
  { title: titles[5], place: "corridor", dayMin: 13, period: 0, tip: "第 13 天起 · 东翼走廊" }
];
const fxByStage = [
  [[["battle", "ink_spirits"]], [], [["insight", 1], ["battle", "ink_spirits"]], [["battle", "ink_spirits"]]],
  [["points", 8], ["points", 8], ["points", 8]].map(x => x.concat([["battle", "year1_patrol_knight_1"]])),
  [],
  [],
  [["points", -5], ["points", -5], ["points", -5], [["points", -5]]].map(x => x.concat([["battle", "clockwork"]])),
  [["points", 30], ["points", 30]]
];
const steps = meta.map((it, i) => {
  const labels = choicesOf(it.title);
  const body = plain(evalTpl(intros[it.title]));
  const replies = outcomes[i];
  if (labels.length !== replies.length) throw new Error(it.title + " 选项数不符：" + labels.length + "/" + replies.length);
  return {
    id: "s" + (i + 1),
    title: it.title,
    place: it.place,
    spot: "",
    x: 480,
    y: 390,
    when: { year: 1, dayMin: it.dayMin, dayMax: 49, period: it.period, place: it.place, flag: "", notFlag: "" },
    text: body,
    guide: [it.tip, labels.length ? "抵达后自动展开，选一个调查动作。" : "抵达后自动展开。"],
    fxText: "",
    fx: [],
    journal: "第一学年 · " + it.title,
    choices: replies.map((reply, j) => ({
      label: labels[j],
      reply: reply,
      fxText: "",
      fx: (fxByStage[i][j] || []).slice(),
      next: i < 5 ? "s" + (i + 2) : "end"
    }))
  };
});

const legacy = {
  name: "旧主线 · 哭泣的银墨画像与钟楼异变",
  kind: "main",
  tag: "旧主线",
  desc: "第一学年 A 线：银墨画像 → 盔甲列队 → 钟楼异变 → 学徒执念 → 齿轮复位 → 画像告别。已按原剧情全文导入，可直接改。",
  source: "legacy-import",
  enabled: false,
  manual: true,
  mirrorStage: true,
  completionFlags: ["year1SilverInkDone", "year1ClocktowerFixed"],
  suppressArcIds: ["y1c3_pry_board", "y1c3_dark_circles", "y1c3_brush_analysis", "y1c3_armor_parade",
    "y1c3_archive", "y1c3_clocktower", "y1c3_repair_plan", "y1c3_studio_standoff"],
  trigger: { mode: "auto", place: "corridor", year: 1, dayMin: 5, dayMax: 49, period: 4, flag: "", notFlag: "" },
  start: "s1",
  steps: steps
};

const contentPath = path.join(root, "author-content.json");
const content = JSON.parse(fs.readFileSync(contentPath, "utf8"));
content.storylines = content.storylines || {};
content.storylines.legacy_y1_silver_ink = legacy;
content.version = 2;
content.notes = "作者工作台生成的内容。storylines 里 legacy_y1_silver_ink 是原代码旧主线全文导入（默认暂停，避免与新主线重复；在工作台勾选启用后会自动让出前 8 张 y1c3 卡片）。";
fs.writeFileSync(contentPath, JSON.stringify(content, null, 2) + "\n");
console.log("已导入旧主线：", steps.length, "步，选项", steps.reduce((n, s) => n + s.choices.length, 0), "个");
