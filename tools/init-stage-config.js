/* init-stage-config.js —— 生成 stage-config.json 初始骨架
 * 把现有主线事件按地图归位成规则层，作为作者的可编辑起点。
 * 只建骨架，不覆盖任何已有配置。 */
const fs=require("fs"),path=require("path");
const root=path.join(__dirname,"..");
const outPath=path.join(root,"stage-config.json");
if(fs.existsSync(outPath)){console.log("stage-config.json 已存在，不覆盖");process.exit(0)}

const SC=require(path.join(root,"text-catalog.json")).scenes;
const nm={},BYNAME={};SC.forEach(s=>{nm[s.id]=s.name||s.id;BYNAME[s.name]=s.id});
const ALIAS={street:"diagon",bank:"gringotts_interior",wand:"ollivanders_interior",
  robe:"malkin_interior",book:"flourish_interior",pet:"petshop_interior",pub:"leaky_interior",
  classroom:"charms_class"};
function canon(p){if(nm[p])return p;if(BYNAME[p])return BYNAME[p];if(ALIAS[p])return ALIAS[p];return p}

/* 从各剧情文件抽事件的触发条件，按地图分组 */
const fs2=require("fs");
const files=["year1-prologue.js","year1-story-rewrite.js","year1-story-arc3-6.js","story-events.js"];
const byMap={};
files.forEach(function(f){
  const p=path.join(root,f);if(!fs2.existsSync(p))return;
  const s=fs2.readFileSync(p,"utf8");
  const re=/id:\s*"([^"]+)",\s*core:\s*\w+,\s*place:\s*"([^"]+)",\s*title:\s*"([^"]+)",\s*when:\s*\{([^}]*)\}/g;
  let m;
  while(m=re.exec(s)){
    const id=m[1],place=canon(m[2]),title=m[3],w=m[4];
    const get=k=>{const q=w.match(new RegExp(k+"\\s*:\\s*([^,}]+)"));return q?q[1].trim().replace(/^["']|["']$/g,""):undefined};
    const num=k=>{const v=get(k);return v!==undefined&&isFinite(+v)?+v:undefined};
    (byMap[place]=byMap[place]||[]).push({
      id:"rule_"+id, name:title, priority:10,
      dayMin:num("dayMin"), dayMax:num("dayMax"),
      yearMax:num("yearMax"),
      periodMin:num("periodMin"), periodMax:num("periodMax"),
      flag:get("flag")||"", notFlag:get("notFlag")||"",
      visitsMin:undefined, visitsMax:undefined,
      event:id, guide:[], npcs:[]
    });
  }
});
const maps={};
Object.keys(byMap).forEach(function(place){
  maps[place]={name:nm[place]||place,rules:byMap[place]};
});
const cfg={version:1,maps:maps};
fs.writeFileSync(outPath,JSON.stringify(cfg,null,2)+"\n","utf8");
console.log("已生成 stage-config.json："+Object.keys(maps).length+" 张地图，"+
  Object.keys(byMap).reduce((n,k)=>n+byMap[k].length,0)+" 条规则");
console.log("地图："+Object.keys(maps).slice(0,8).map(k=>nm[k]||k).join("、")+"…");
