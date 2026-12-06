"use strict";
/* 把全部剧情卡铺进每个地点的“事件池”，供 stage.html 直接勾选/调权重/设条件。
 * 只在初始化时运行；再次运行不会覆盖作者已经改过的条目。 */
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..");
const stagePath = path.join(root, "stage-config.json");
const stage = JSON.parse(fs.readFileSync(stagePath, "utf8"));
const cat = JSON.parse(fs.readFileSync(path.join(root, "text-catalog.json"), "utf8"));

const alias = {
  street: "diagon", bank: "gringotts_interior", book: "flourish_interior",
  wand: "ollivanders_interior", robe: "malkin_interior", pet: "petshop_interior",
  pub: "leaky_interior"
};
const canon = p => alias[p] || p;

function ensureMap(id, name) {
  if (!stage.maps[id]) stage.maps[id] = { name: name || id, rules: [] };
  if (!stage.maps[id].name) stage.maps[id].name = name || id;
  if (!Array.isArray(stage.maps[id].rules)) stage.maps[id].rules = [];
  if (!Array.isArray(stage.maps[id].pool)) stage.maps[id].pool = [];
  return stage.maps[id];
}

(cat.scenes || []).forEach(s => { if (s && s.id) ensureMap(s.id, s.name); });
(cat.events || []).forEach(e => {
  if (!e || !e.id) return;
  const sid = canon(e.place);
  if (!sid) return;
  const m = ensureMap(sid);
  if (m.pool.some(x => x && x.id === e.id)) return;
  const w = e.when && typeof e.when === "object" ? e.when : {};
  m.pool.push({
    id: e.id,
    on: !e.core,               /* 主线卡默认不进随机池，避免和主线重复 */
    mode: "random",
    weight: 10,
    once: true,
    cooldown: 0,
    yearMax: w.yearMax === undefined ? null : w.yearMax,
    dayMin: w.dayMin === undefined ? null : w.dayMin,
    dayMax: w.dayMax === undefined ? null : w.dayMax,
    period: w.period === undefined ? null : w.period,
    visitsMin: null,
    visitsMax: null,
    flag: w.flag || "",
    notFlag: w.notFlag || "",
    after: w.after || ""
  });
});

stage.version = 2;
fs.writeFileSync(stagePath, JSON.stringify(stage, null, 2) + "\n");
const maps = Object.keys(stage.maps);
const count = maps.reduce((n, id) => n + stage.maps[id].pool.length, 0);
const on = maps.reduce((n, id) => n + stage.maps[id].pool.filter(x => x.on).length, 0);
console.log("事件池初始化：" + maps.length + " 张地图 / " + count + " 个事件 / " + on + " 个默认允许随机");
