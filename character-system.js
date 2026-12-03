/* Hogwarts Life · 人物卡系统
 * 统一负责：随机血统 / 家境 / 五维 / 天赋 / 奥利凡德魔杖匹配。
 * 本文件是这三件事的唯一真源，取代过去散落在 systems-expansion.js
 * 与 life-events.js 中互相覆盖的两套实现。
 */
(function () {
"use strict";
if (window.__hwCharacterLoaded) return;
window.__hwCharacterLoaded = true;

/* ========== 血统：概率合计 100% ========== */
const BLOODLINES = [
  { id: "pure",   name: "纯血世家",       weight: 15, mods: { charm: 2, knowledge: 1, insight: -1 }, note: "熟悉魔法世界的规矩，却对麻瓜事物迟钝。" },
  { id: "half",   name: "混血巫师",       weight: 45, mods: { magic: 1, charm: 1 },                    note: "两边世界的经验都沾一点。" },
  { id: "muggle", name: "麻瓜出身",       weight: 35, mods: { insight: 2, knowledge: 1, magic: -1 },   note: "习惯用旁观者的眼睛发现细节。" },
  { id: "squib",  name: "哑炮家庭意外觉醒", weight: 5, mods: { courage: 2, insight: 1 },                note: "在压抑与期待里长大，胆识与观察力格外敏锐。" }
];

/* ========== 家境：概率合计 100%；金币受血统轻微微调 ========== */
const WEALTH = [
  { id: "poor",    name: "拮据", weight: 20, gold: 25,  desc: "旧坩埚和二手课本，去霍格莫德要精打细算。" },
  { id: "middle",  name: "小康", weight: 50, gold: 75,  desc: "标准的入学预算，够用但不能挥霍。" },
  { id: "welloff", name: "殷实", weight: 20, gold: 160, desc: "有余钱买扫帚保养品和高级魔药材。" },
  { id: "wealthy", name: "显赫", weight: 10, gold: 350, desc: "古灵阁里有一间属于自己的金库。", trait: "古灵阁显赫金库" }
];
/* 血统对起始金币的微调：纯血世家略宽裕，哑炮家庭略紧张 */
const BLOOD_GOLD_MOD = { pure: 1.1, half: 1, muggle: 0.95, squib: 0.9 };

/* ========== 天赋词条：开局随机抽 1~2 个 ========== */
const TALENTS = [
  { name: "动物亲和",       fx: { charm: 1, insight: 1 },      wand: "insight", good: true,  desc: "神奇生物更容易亲近你。" },
  { name: "魔药嗅觉",       fx: { knowledge: 2 },              wand: "knowledge", good: true, desc: "隔着坩埚就能闻出配料比例。" },
  { name: "平衡感极佳",     fx: { courage: 1, magic: 1 },      wand: "courage", good: true,  desc: "扫帚与决斗步法都学得快。" },
  { name: "过目不忘",       fx: { knowledge: 2 },              wand: "knowledge", good: true, desc: "读过的课本像刻在脑子里。" },
  { name: "夜盲症",         fx: { insight: -2 },               wand: "courage", good: false, desc: "天黑后洞察检定会受影响。" },
  { name: "铁胃",           fx: { courage: 1 },                wand: "courage", good: true,  desc: "难喝的药剂和长途飞行都难不倒你。" },
  { name: "直觉敏锐",       fx: { insight: 2 },                wand: "insight", good: true,  desc: "常常在别人开口前就察觉不对劲。" },
  { name: "家传二手魔杖",   fx: { magic: 1 },                  wand: "magic",  good: false, desc: "魔力偶尔不稳，但根基不差。", flag: "handMeDownWand" }
];

function talentHintHtml(name){
  const t = talentInfo(name);
  if (!t) return String(name == null ? "" : name);
  const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  try {
    if (!document.getElementById("hwTalentHintStyle")) {
      const st = document.createElement("style");
      st.id = "hwTalentHintStyle";
      st.textContent = ".hw-talent-hint{cursor:help;border-bottom:1px dotted #a47936}.hw-talent-hint:hover{color:#8a4a16}";
      document.head.appendChild(st);
    }
  } catch (e) {}
  return '<span class="hw-talent-hint" title="' + esc(t.tip) + '">' + esc(t.name) + ' ⓘ</span>';
}

/* 天赋说明：档案里鼠标悬停时展示，明确它改了哪几项核心五维 */
const TALENT_FX_LABEL = {
  charm: "交际", insight: "洞察", knowledge: "学识", courage: "胆识", magic: "魔咒",
  physique: "体魄", intellect: "智识", energy: "体力", mana: "魔力"
};
function talentInfo(name) {
  const t = TALENTS.find(x => x.name === name);
  if (!t) return null;
  const effects = Object.keys(t.fx || {}).map(k =>
    (TALENT_FX_LABEL[k] || k) + " " + (t.fx[k] > 0 ? "+" : "") + t.fx[k]
  );
  const tip = t.name + "：" + (t.desc || "") +
    (effects.length ? "；实际作用：" + effects.join("、") + "（直接加在核心五维上，进而影响 D20 检定调整值与魔杖匹配）" : "") +
    (t.good === false ? "；这是缺憾类天赋，会带来一点麻烦，也让角色更真实。" : "");
  return { name: t.name, desc: t.desc || "", effects: effects.join(" · "), tip: tip, good: t.good !== false };
}

/* ========== 魔杖木材：覆盖用户列出的原著合法木材 ========== */
const WAND_WOODS = [
  { id: "holly",     name: "冬青木",   affinity: "courage",   desc: "偏向勇于自我牺牲、在危险前仍选择守护他人的巫师。" },
  { id: "hawthorn",  name: "山楂木",   affinity: "charm",     desc: "偏爱内心复杂、善于交际又追求卓越的人。" },
  { id: "cedar",     name: "雪松",     affinity: "knowledge", desc: "青睐严谨、有条理、判断力强的人。" },
  { id: "ash",       name: "白蜡木",   affinity: "courage",   desc: "只认真正坚定、不轻易改变信念的主人。" },
  { id: "chestnut",  name: "栗木",     affinity: "knowledge", desc: "适合擅长创造、对魔法理论有自己的见解的人。" },
  { id: "fir",       name: "冷杉",     affinity: "courage",   desc: "会给主人带来专注与不屈的意志。" },
  { id: "willow",    name: "柳木",     affinity: "insight",   desc: "偏爱直觉敏锐、尚有未显露潜力的人。" },
  { id: "rowan",     name: "花楸木",   affinity: "magic",     desc: "对咒语变化反应最快，常见于魔咒天赋者。" },
  { id: "hazel",     name: "榛木",     affinity: "insight",   desc: "能感知细微变化，忠诚而稳定。" },
  { id: "vine",      name: "葡萄藤木", affinity: "insight",   desc: "善于察觉被忽略的细节。" },
  { id: "cherry",    name: "樱桃木",   affinity: "magic",     desc: "魔力强盛，对主人有很高的要求。" },
  { id: "maple",     name: "枫木",     affinity: "knowledge", desc: "偏爱好奇心强、喜欢探索的旅行者。" }
];

/* ========== 三种杖芯 ========== */
const WAND_CORES = [
  { id: "phoenix", name: "凤凰尾羽", weight: 10, fx: { fame: 1, magic: 1 }, desc: "稀有，成长上限最高；危急关头会自主护主。", rare: true },
  { id: "dragon",  name: "龙心弦",   weight: 45, fx: { magic: 2 },           desc: "施法威力强，魔咒判定更容易成功；低年级大失败时容易炸锅。" },
  { id: "unicorn", name: "独角兽尾毛", weight: 45, fx: { mana: 4, knowledge: 1 }, desc: "施法极其稳定，大失败率归零；治疗与魔药表现更好。" }
];

/* ========== 工具 ========== */
const STAT_KEYS = ["magic", "knowledge", "courage", "insight", "charm"];
const STAT_LABEL = { magic: "魔咒", knowledge: "学识", courage: "胆识", insight: "洞察", charm: "交际" };

function weightedPick(list, rand) {
  const total = list.reduce((n, x) => n + (x.weight || 0), 0);
  let r = (rand || Math.random)() * total;
  for (const x of list) { r -= (x.weight || 0); if (r <= 0) return x; }
  return list[list.length - 1];
}
function randInt(n, rand) { return Math.floor((rand || Math.random)() * n); }
/* 小型确定性随机源：同一人物卡每次问到的魔杖一致 */
function seeded(seed) {
  let x = (seed || 1) >>> 0;
  return function () { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
}

/* ========== 出身生成 ========== */
function generateOrigin(rand) {
  const r = rand || Math.random;
  const blood = weightedPick(BLOODLINES, r);
  const wealth = weightedPick(WEALTH, r);

  /* 五维：总点数 25，单项 2~8（先各给 2 点，再随机分配剩余 15 点） */
  const stats = { magic: 2, knowledge: 2, courage: 2, insight: 2, charm: 2 };
  let left = 15;
  let guard = 0;
  while (left > 0 && guard++ < 500) {
    const room = STAT_KEYS.filter(k => stats[k] < 8);
    if (!room.length) break;
    stats[room[randInt(room.length, r)]] += 1;
    left -= 1;
  }
  /* 极端随机源导致点数没分完时，补齐到 25 点 */
  if (left > 0) { const room = STAT_KEYS.slice().sort((a, b) => stats[a] - stats[b]); for (let i = 0; i < left; i++) stats[room[i % room.length]] += 1; }
  Object.entries(blood.mods).forEach(([k, v]) => { stats[k] = (stats[k] || 0) + v; });

  /* 天赋 1~2 个 */
  const talentCount = r() < 0.35 ? 2 : 1;
  const pool = TALENTS.slice();
  const talents = [];
  for (let i = 0; i < talentCount && pool.length; i++) {
    const t = pool.splice(randInt(pool.length, r), 1)[0];
    talents.push(t);
    Object.entries(t.fx).forEach(([k, v]) => { stats[k] = (stats[k] || 0) + v; });
  }

  const gold = Math.max(10, Math.round(wealth.gold * (BLOOD_GOLD_MOD[blood.id] || 1)));

  /* 魔杖倾向：最高属性为主，血统作为并列时的偏好 */
  const ranked = STAT_KEYS.slice().sort((a, b) => stats[b] - stats[a]);
  const wandAffinity = ranked[0];

  return {
    bloodline: blood.name,
    bloodlineId: blood.id,
    bloodlineNote: blood.note,
    family: wealth.name,
    wealthId: wealth.id,
    wealthDesc: wealth.desc,
    bankBalance: gold,
    talents: talents.map(t => t.name),
    talent: talents.map(t => t.name).join(" / "),
    talentDetails: talents.map(t => ({ name: t.name, desc: t.desc, good: t.good })),
    stats: stats,
    wandAffinity: wandAffinity,
    traits: wealth.trait ? [wealth.trait] : [],
    seed: 1 + randInt(2147483646, r)
  };
}

/* ========== 魔杖匹配 ========== */
function buildWands() {
  const list = [];
  WAND_WOODS.forEach(w => WAND_CORES.forEach(c => {
    const fx = {};
    Object.entries(w.fx || {}).forEach(([k, v]) => fx[k] = (fx[k] || 0) + v);
    Object.entries(c.fx).forEach(([k, v]) => fx[k] = (fx[k] || 0) + v);
    list.push({
      id: w.id + "_" + c.id,
      name: w.name + " · " + c.name,
      wood: w.name, core: c.name, coreId: c.id,
      affinity: w.affinity, desc: w.desc + c.desc,
      fx: fx, rare: !!c.rare
    });
  }));
  return list;
}
const WANDS = buildWands();

function matchedWand() {
  const origin = (typeof S !== "undefined" && S && S.origin) ? S.origin : null;
  const affinity = origin && origin.wandAffinity;
  const rand = seeded(origin && origin.seed);
  let woods = WAND_WOODS.filter(w => w.affinity === affinity);
  if (!woods.length) woods = WAND_WOODS;
  /* 用人物卡种子选木材与杖芯，保证同一角色结果稳定 */
  const wood = woods[randInt(woods.length, rand)];
  const core = weightedPick(WAND_CORES, rand);
  return WANDS.find(w => w.wood === wood.name && w.coreId === core.id) || WANDS[0];
}

/* ========== 新角色初始化：合并过去三处互相覆盖的补丁 ========== */
const baseFreshState = window.freshState;
window.freshState = function (name) {
  const s = baseFreshState(name);
  s.day = 1; s.year = 1; s.period = 0;
  s.stats = s.stats || {};

  const origin = generateOrigin();
  STAT_KEYS.forEach(k => { s.stats[k] = origin.stats[k]; });
  s.stats.magic = s.stats.magic; // 保持字段存在
  s.stats.fame = 0;
  s.origin = origin;
  s.originAssigned = true;

  /* 兼容 D20 随机事件系统：把五维换算成体魄/智识等检定属性 */
  const traitOf = { magic: "magic", knowledge: "intellect", insight: "intellect", charm: "charm", courage: "courage" };
  s.traits = { physique: 6 + (s.stats.courage || 5), magic: 6 + (s.stats.magic || 5), intellect: 6 + Math.round(((s.stats.knowledge || 5) + (s.stats.insight || 5)) / 2), charm: 6 + (s.stats.charm || 5), courage: 6 + (s.stats.courage || 5) };
  s.background = { origin: origin.bloodlineId, originName: origin.bloodline, desc: origin.wealthDesc, wealth: origin.family };
  s.statsOrigin = "跑团式随机：25 点五维 + 血统 / 天赋修正";

  /* 旧扩展模块的字段一并在这里初始化，不再靠后续覆盖 */
  s.flags = s.flags || {};
  s.flags.originAssigned = true;
  s.flags.mailRead = false;
  s.flags.roomOfRequirement = false;
  s.flags.roomOfRequirementUnlocked = false;
  s.flags.prefect = false;
  s.flags.jobs = s.flags.jobs || {};
  s.yearRecords = s.yearRecords || [];

  const talentText = origin.talents.length ? origin.talents.join("、") : "无";
  s.journal.push({
    tag: "出身档案",
    text: "血统：" + origin.bloodline + "；家境：" + origin.family + "（" + origin.bankBalance + " 加隆）；天赋：" + talentText + "。五项核心能力：" + STAT_KEYS.map(k => STAT_LABEL[k] + " " + s.stats[k]).join(" / ") + "。",
    date: "入学前", year: 1, day: 0
  });
  return s;
};

const baseLoadGame = window.loadGame;
window.loadGame = function () {
  const s = baseLoadGame();
  if (!s) return s;
  s.stats = s.stats || {};
  STAT_KEYS.forEach(k => { if (!Number.isFinite(s.stats[k])) s.stats[k] = 5; });
  if (s.stats.fame === undefined) s.stats.fame = 0;
  if (!s.origin || typeof s.origin !== "object") {
    const origin = generateOrigin();
    origin.bloodline = s.origin === "old" ? "旧存档" : origin.bloodline;
    s.origin = origin;
    s.flags = s.flags || {};
    s.flags.originMigrated = true;
  }
  if (!s.origin.talents && s.origin.talent) s.origin.talents = [s.origin.talent];
  if (s.origin.seed === undefined) s.origin.seed = 1;
  if (!s.traits) {
    s.traits = { physique: 6 + (s.stats.courage || 5), magic: 6 + (s.stats.magic || 5), intellect: 6 + (s.stats.knowledge || 5), charm: 6 + (s.stats.charm || 5), courage: 6 + (s.stats.courage || 5) };
  }
  s.flags = s.flags || {};
  if (s.flags.mailRead === undefined) s.flags.mailRead = false;
  if (s.flags.roomOfRequirement === undefined) s.flags.roomOfRequirement = false;
  if (s.flags.roomOfRequirementUnlocked === undefined) s.flags.roomOfRequirementUnlocked = false;
  if (!s.flags.jobs) s.flags.jobs = {};
  if (!s.yearRecords) s.yearRecords = [];
  return s;
};

window.WANDS = WANDS;
window.matchedWand = matchedWand;

/* 当前杖芯效果：供检定与战斗读取 */
function currentCore(){
 const wandId=typeof S!=="undefined"&&S&&S.wand;
 const wand=wandId&&WANDS.find(w=>w.id===wandId);
 return (wand&&wand.coreId)||"";
}
function spellRoll(stat,d){
 const core=currentCore();
 if(core==="dragon"&&stat==="magic")return Math.min(20,d+2);
 if(core==="unicorn"&&stat==="magic"&&d===1)return 2;
 return d;
}
function potionBonus(){return currentCore()==="unicorn"?1:0;}
function usePhoenixGuard(){
 const s=typeof S!=="undefined"?S:null;
 if(!s||currentCore()!=="phoenix")return false;
 s.flags=s.flags||{};
 const key="phoenixGuardYear"+(s.year||1);
 if(s.flags[key])return false;
 s.flags[key]=true;
 return true;
}
window.spellRoll=spellRoll;
window.potionBonus=potionBonus;
window.usePhoenixGuard=usePhoenixGuard;

window.HWCharacter = {
  bloodlines: BLOODLINES, wealth: WEALTH, talents: TALENTS, wands: WANDS,
  woods: WAND_WOODS, cores: WAND_CORES,
  generateOrigin, matchedWand, talentInfo, talentHintHtml,
  profile() {
    if (typeof S === "undefined" || !S || !S.origin) return null;
    const wand = matchedWand();
    return {
      bloodline: S.origin.bloodline, family: S.origin.family,
      gold: S.origin.bankBalance, talents: S.origin.talents || [],
      stats: Object.fromEntries(STAT_KEYS.map(k => [k, S.stats[k]])),
      wand: S.wand && WANDS.find(w => w.id === S.wand) ? WANDS.find(w => w.id === S.wand).name : (S.wandName || wand.name),
      wandCore: S.wandCore || (S.wandName || "").split(" · ")[1] || ""
    };
  },
  test() {
    const o = generateOrigin();
    const okBlood = BLOODLINES.some(b => b.name === o.bloodline);
    const okWealth = WEALTH.some(w => w.name === o.family && w.gold >= 25);
    const okStats = STAT_KEYS.every(k => Number.isFinite(o.stats[k]));
    const okTalent = o.talents.length >= 1 && o.talents.length <= 2;
    const okTip = o.talents.every(n => { const t = talentInfo(n); return t && t.tip.indexOf("实际作用") >= 0; });
    const okWand = !!matchedWand();
    return okBlood && okWealth && okStats && okTalent && okTip && okWand;
  }
};
})();
