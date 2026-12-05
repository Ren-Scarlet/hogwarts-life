/* Hogwarts Life · 卡牌图鉴与技能扩展 */
(function(){
"use strict";
const ROOT="./卡牌素材/";
const url=n=>ROOT+encodeURIComponent(n);
const records=[
["万弹齐发","万弹齐发.png","spell","attack",1,"向目标连续发射微型魔法飞弹：造成 7 点伤害，并让自己力量 +1（本场决斗每次攻击 +1）。",7,{dmg:7,selfstr:1}],
["云雾缥缈","云雾缥缈.png","spell","defend",1,"雾气遮蔽身形，获得护盾并抽一张牌。",8,{block:7,draw:1}],
["充气咒","充气咒.png","spell","control",1,"使目标膨胀失衡：造成 4 点伤害并施加虚弱 2（伤害降低 25%）。",6,{dmg:4,enweak:2}],
["八眼巨蛛的毒液","八眼巨蛛的毒液.png","spell","control",2,"毒液侵蚀目标：造成 8 点伤害并施加中毒 4（每回合结束按层数扣血）。",9,{dmg:8,poison:4}],
["冰冻咒","冰冻咒.png","spell","control",2,"冻结目标，使其行动迟缓。",8,{dmg:7,weaken:5}],
["多重冰冻咒","多重冰冻咒.png","spell","control",3,"寒冰扩散，造成伤害并大幅削弱攻势。",12,{dmg:11,weaken:6}],
["愈合如初","愈合如初.png","spell","buff",2,"修复伤势，恢复体力。",10,{heal:13}],
["摄神取念","摄神取念.png","spell","buff",1,"读取对手意图，抽取两张牌，回复 1 点魔力（本场决斗一次）。",8,{draw:2,mana:1,exhaust:true}],
["昏昏倒地","昏昏倒地.png","skin","attack",2,"经典昏迷咒卡面。",null,{}],
["气象咒","气象咒.png","spell","attack",2,"召来骤变天气，对对手造成伤害。",10,{dmg:10}],
["水牢","水牢.png","spell","control",3,"水牢困住目标并压制其攻势。",12,{dmg:8,weaken:7}],
["清水如泉","清水如泉.png","spell","attack",1,"喷涌水流冲击目标。",8,{dmg:8}],
["火焰熊熊","火焰熊熊.png","spell","attack",2,"释放火焰，对目标造成高额伤害。",12,{dmg:13}],
["火盾护身","火盾护身.png","spell","defend",2,"以火焰屏障抵挡攻击。",10,{block:13}],
["红火花冲击","红火花冲击.png","spell","attack",1,"沃德教授手写的实战卡：抖腕甩出亮红火花，造成 7 点伤害。",7,{dmg:7}],
["狼牙飞盘","狼牙飞盘.png","spell","attack",2,"投出危险飞盘，命中后造成伤害。",10,{dmg:10}],
["白鲜香精","白鲜香精.png","spell","buff",1,"使用白鲜香精恢复体力。",8,{heal:9}],
["盔甲护身","盔甲护身.png","skin","defend",1,"铁甲咒的另一张卡面。",null,{}],
["神锋无影","神锋无影.png","advanced","attack",3,"危险的切割咒语，造成高伤害；属于高阶黑魔法。",null,{dmg:19}],
["统统加护","统统加护.png","spell","defend",3,"为自己施加坚固的群体防护。",12,{block:17}],
["肿胀药水","肿胀药水.png","spell","control",1,"药剂使目标膨胀脆弱：造成 3 点伤害并施加易伤 2（受伤提高 50%）。",8,{dmg:3,envuln:2}],
["速速禁锢","速速禁锢.png","spell","control",2,"绳索束缚目标，降低其攻击威胁。",10,{dmg:6,weaken:7}],
["闪回咒","闪回咒.png","spell","buff",1,"回响刚刚施展的魔法，抽取一张牌并恢复魔力（本场决斗一次）。",8,{draw:1,mana:2,exhaust:true}],
["闪电风暴","闪电风暴.png","spell","attack",3,"召来猛烈雷暴，重创对手。",13,{dmg:17}],
["除你武器","除你武器.png","skin","attack",2,"除你武器的基础卡面。",null,{}],
["雪球咒","雪球咒.png","spell","attack",1,"快速投出雪球，打乱对手节奏。",7,{dmg:6}],
["霹雳爆炸","霹雳爆炸.png","spell","attack",3,"引发爆炸冲击。",13,{dmg:16}],
["飓风咒","飓风咒.png","spell","control",2,"强风卷走对手的防御节奏。",10,{dmg:8,weaken:5}],
["飞来咒","飞来咒.png","skin","control",1,"飞来咒的基础卡面。",null,{}],
["飞沙走石","飞沙走石.png","spell","attack",2,"以碎石击退对手。",9,{dmg:10}],
["默默然","默默然.png","restricted","forbidden",0,"危险的默默然力量。仅供收藏与剧情研究，不可装备或在决斗中使用。",null,{}],
["阿瓦达","阿瓦达.png","restricted","forbidden",0,"不可饶恕咒。仅作为禁忌知识收藏与剧情研究，不可装备、学习为常规技能或在决斗中使用。",null,{}],
["摧心咒","摧心咒.png","restricted","forbidden",0,"不可饶恕咒。仅作为禁忌知识收藏与剧情研究，不可装备、学习为常规技能或在决斗中使用。",null,{}],
["阿兹卡班","阿兹卡班.png","lore","lore",0,"与魔法部、阿兹卡班相关的档案收藏。",null,{}],
["幽灵骑士团","幽灵骑士团.png","lore","lore",0,"幽灵骑士团主题收藏卡。",null,{}],
["特波疣猪","特波疣猪.png","creature","lore",0,"神奇生物图鉴：特波疣猪。",null,{}],
["驺吾","驺吾.png","creature","lore",0,"神奇生物图鉴：驺吾。",null,{}],
["飞天扫帚","飞天扫帚.png","equipment","lore",0,"飞行装备收藏。",null,{}],
["飞天扫帚·火弩箭","飞天扫帚-火弩箭.png","equipment","lore",0,"顶级飞行扫帚收藏；魁地奇挑战奖励。",null,{}],
["时间转换器","时间转换器.png","artifact","lore",0,"稀有魔法器物收藏；涉及时间魔法的剧情线索。",null,{}],
["吼叫信","吼叫信.png","artifact","lore",0,"会自行发声的吼叫信收藏。",null,{}],
["门钥匙","门钥匙.png","artifact","lore",0,"门钥匙收藏；可作为探索与剧情奖励。",null,{}],
["随从显形","随从显形.png","spell","control",2,"短距移动魔法，在决斗中转化为闪避与反击。",10,{block:7,dmg:5}],
["清水如泉·飞虹如瀑","清水如泉·飞虹如瀑.png","skin","attack",1,"清水如泉的稀有外观。",null,{}],
["白鲜香精·苏生绿意","白鲜香精-苏生绿意.png","skin","buff",1,"白鲜香精的稀有外观。",null,{}],
["气象咒·骤雨未歇","气象咒-骤雨未歇.png","skin","attack",2,"气象咒的稀有外观。",null,{}],
["万弹齐发·魔法通缉令","万弹齐发·魔法通缉令.png","skin","attack",1,"万弹齐发的稀有外观。",null,{}],
["摧心咒·切肤之痛","摧心咒·切肤之痛.png","restricted_skin","forbidden",0,"禁忌咒语主题外观，仅供图鉴收藏。",null,{}],
["时间转换器·时间旅行者","时间转换器·时间旅行者.png","skin","lore",0,"时间转换器的稀有收藏外观。",null,{}],
["阿瓦达·歧路黑巫师","阿瓦达·歧路黑巫师.png","restricted_skin","forbidden",0,"不可饶恕咒主题收藏外观，不可使用。",null,{}],
["除你武器-完美示范","除你武器-完美示范.png","skin","attack",2,"除你武器的完美示范外观。",null,{}],
["昏昏倒地-预言之战","昏昏倒地-预言之战.png","skin","attack",2,"昏昏倒地的稀有外观。",null,{}],
["神锋无影皮肤","神锋无影皮肤.png","skin","attack",3,"神锋无影的稀有外观。",null,{}],
["统统加护·真相之蔽","统统加护·真相之蔽.png","skin","defend",3,"统统加护的稀有外观。",null,{}],
["霹雳爆炸·爆裂逃亡","霹雳爆炸·爆裂逃亡.png","skin","attack",3,"霹雳爆炸的稀有外观。",null,{}],
["韦斯莱烟花","韦斯莱烟花.png","spell","attack",2,"施放一连串绚丽烟花，造成伤害并干扰对手。",11,{dmg:9,weaken:3}],
["韦斯莱烟花·盛放之夜","韦斯莱烟花·盛放之夜.png","skin","attack",2,"韦斯莱烟花的稀有外观。",null,{}],
["游走球","游走球.png","equipment","lore",0,"魁地奇危险球具图鉴；完成魁地奇挑战后收藏。",null,{}],
["变形咒","变形咒.png","skin","attack",2,"变形咒卡面。",null,{}],
["呼神护卫","呼神护卫.png","skin","attack",3,"呼神护卫卡面。",null,{}],
["火焰熊熊皮肤","火焰熊熊皮肤.png","skin","attack",2,"火焰熊熊的稀有外观。",null,{}],
["闪电风暴·银色幻影","闪电风暴·银色幻影.png","skin","attack",3,"闪电风暴的稀有外观。",null,{}]
];
const idMap={
"万弹齐发":"manyshot","云雾缥缈":"mist","充气咒":"inflatus","八眼巨蛛的毒液":"spidervenom","冰冻咒":"freeze","多重冰冻咒":"multifreeze","愈合如初":"episkey","摄神取念":"legilimens","气象咒":"weather","水牢":"watercage","清水如泉":"aguamenti","火焰熊熊":"incendio","火盾护身":"fireguard","红火花冲击":"red_spark","狼牙飞盘":"fangdisc","白鲜香精":"essence","神锋无影":"sectum","统统加护":"protego_maxima","肿胀药水":"swelling","速速禁锢":"incarcerous","闪回咒":"priori","闪电风暴":"thunderstorm","雪球咒":"snowball","霹雳爆炸":"confringo","飓风咒":"hurricane","飞沙走石":"depulso","随从显形":"apparition","韦斯莱烟花":"fireworks","昏昏倒地":"stupefy","除你武器":"expelliarmus","盔甲护身":"protego","飞来咒":"accio","呼神护卫":"expecto","变形咒":"transfig"
};
const all=[];
records.forEach(r=>{
 const [name,file,kind,type,cost,desc,unused,effect]=r;
 const id=idMap[name]||("asset_"+records.indexOf(r));
 const item={id,name,file,kind,type,cost,desc,effect,img:url(file)};
 all.push(item);
 if(kind==="spell"||kind==="advanced"){
   if(!CARDS[id])CARDS[id]={n:name,cost:cost,type:type==="forbidden"?"attack":type,d:desc,...effect,from:"咒语图鉴",img:url(file)};
   else CARDS[id].img=url(file);
 }
});
const baseArt={"昏昏倒地":"stupefy","除你武器":"expelliarmus","盔甲护身":"protego","飞来咒":"accio","呼神护卫":"expecto","变形咒":"transfig"};
all.forEach(x=>{const id=baseArt[x.name];if(id&&CARDS[id])CARDS[id].img=x.img;});
if(CARDS.smoke)CARDS.smoke.img=all.find(x=>x.name==="云雾缥缈").img;
if(CARDS.bind)CARDS.bind.img=all.find(x=>x.name==="速速禁锢").img;
if(CARDS.memory)CARDS.memory.img=all.find(x=>x.name==="摄神取念").img;
function makeFallbackArt(symbol,title){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 190"><defs><radialGradient id="g"><stop stop-color="#d9bd72"/><stop offset="1" stop-color="#172238"/></radialGradient></defs><rect width="320" height="190" fill="url(#g)"/><rect x="8" y="8" width="304" height="174" rx="12" fill="none" stroke="#e4c779" stroke-width="3"/><circle cx="160" cy="78" r="48" fill="#101a2c" stroke="#e4c779" stroke-width="2"/><text x="160" y="96" text-anchor="middle" font-size="54" fill="#f5e7bd">'+symbol+'</text><text x="160" y="158" text-anchor="middle" font-size="17" fill="#fff0c8">'+title+'</text></svg>';
 return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
Object.keys(CARDS).forEach(id=>{if(!CARDS[id].img)CARDS[id].img=makeFallbackArt(({lumos:"✦",leviosa:"羽",friend_finn:"奥",friend_ivia:"艾",friend_luca:"卢",friend_nina:"妮"})[id]||"✧",CARDS[id].n);});
/* 新卡还没有正式卡面素材，先用矢量占位图，避免图鉴里出现碎图。 */
const redSpark=all.find(x=>x.id==="red_spark");
if(redSpark)redSpark.img=makeFallbackArt("火",redSpark.name);
if(CARDS.red_spark)CARDS.red_spark.img=redSpark.img;
const byId=Object.fromEntries(all.map(x=>[x.id,x]));
const byName=Object.fromEntries(all.map(x=>[x.name,x]));
window.HWCardLibrary={all,byId,byName,url};
/* 奖励文案统一出口：没上过魔咒学的咒语只进图鉴，不能对玩家说成「获得咒语卡」。
   所有发卡模块（课堂、追逐战、周挑战）描述奖励时都调用这里，避免承诺和实际不一致。 */
function rewardText(name){
 const c=byName[name];if(!c)return String(name||"");
 const learned=!!(S&&S.flags&&S.flags.year1BasicSpellsUnlocked);
 if(c.kind==="spell"&&!learned)return c.name+"图鉴（上课后才可用）";
 if(c.kind==="spell")return c.name+"咒语卡";
 if(c.kind==="equipment"||c.kind==="lore"||c.kind==="artifact")return c.name+"收藏";
 return c.name;
}
window.HWCardLibrary.rewardText=rewardText;
function cardCollection(){if(!S.flags)S.flags={};if(!Array.isArray(S.flags.cardCollection))S.flags.cardCollection=[];return S.flags.cardCollection}
function collectCard(id,source){
 const c=byId[id];if(!c)return false;
 const bag=cardCollection();const already=bag.includes(id);
 if(already){if(c.kind==="advanced"&&(S.year||1)>=4&&!S.cards.includes(id)){S.cards.push(id);saveGame();return true;}return false;}
 bag.push(id);
 /* 图鉴收藏不等于会施咒：没上过魔咒学的咒语只进图鉴，不进决斗牌库 */
 var playable=false;
 if(c.kind==="spell"||(c.kind==="advanced"&&(S.year||1)>=4)){
   if(S.flags&&S.flags.year1BasicSpellsUnlocked&&!S.cards.includes(id)){S.cards.push(id);playable=true}
 }
 addJournal("咒语图鉴","获得收藏："+c.name+"（"+(source||"探索发现")+"）"+(playable ? "，已记入咒语书。" : "，先收进图鉴；上课学会后才能用于决斗。"));
 saveGame();return true;
}
window.collectHogwartsCard=collectCard;
const lessonRewards={
 charms:["manyshot","inflatus"],
 transfiguration:["freeze","multifreeze"],
 defense:["mist","fireguard"],
 herbology:["spidervenom","fangdisc"],
 history:["legilimens","priori"],
 potions:["episkey","swelling"]
};
const oldUnlock=window.unlockCardForSubject;
window.unlockCardForSubject=function(sub,score){
 if(oldUnlock)oldUnlock(sub);
 /* 除魔咒学外的课堂奖励必须在学会基础咒式之后才发，否则学生还没上课就有咒语 */
 if(sub!=="charms"&&!(S.flags&&S.flags.year1BasicSpellsUnlocked))return;
 const list=lessonRewards[sub]||[];
 const n=(Number(score)>=90)?2:1;
 list.slice(0,n).forEach(id=>{
   const c=byId[id];if(!c)return;
   const bag=cardCollection();
   if(!bag.includes(id)){bag.push(id);if(!S.cards.includes(id))S.cards.push(id);addJournal("课堂奖励","课程表现解锁咒语卡："+c.name+"。");toast("✦ 课程奖励 · "+c.name);}
 });
 saveGame();
};
function ownedPlayable(){
 return [...new Set(S.cards||[])].filter(id=>CARDS[id]&&!all.some(c=>c.id===id&&["restricted","restricted_skin","lore","artifact","creature","equipment"].includes(c.kind)));
}
function openSpellbook(){
 const col=cardCollection();
 all.filter(x=>x.kind==="advanced"&&col.includes(x.id)&&(S.year||1)>=4).forEach(x=>{if(!S.cards.includes(x.id))S.cards.push(x.id)});
 const owned=ownedPlayable();
 const typeLabel={attack:"攻击",defend:"防御",buff:"辅助",control:"控制"};
 let html="<p class='lead'>咒语书与卡牌图鉴。已掌握的咒语可进入决斗牌库；收藏品、外观和禁忌档案不会混入战斗牌库。</p><div class='rule'></div>";
 html+="<h3 style='margin:8px 0;color:var(--gold)'>已掌握咒语 · "+owned.length+" 张</h3><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px'>";
 owned.forEach(id=>{
   const c=CARDS[id];const meta=all.find(x=>x.id===id);
   html+="<div style='border:1px solid var(--line);background:rgba(255,255,255,.35);border-radius:5px;overflow:hidden'><img loading='lazy' src='"+(c.img||"")+"' alt='"+c.n+"' style='width:100%;height:142px;object-fit:contain;background:#171b27'><div style='padding:8px'><b>"+c.n+"</b><div class='small'>"+typeLabel[c.type]+" · "+c.cost+" 魔力</div><div class='small' style='line-height:1.5;margin-top:4px'>"+c.d+"</div></div></div>";
 });
 html+="</div><div class='rule'></div><h3 style='margin:8px 0;color:var(--gold)'>图鉴收藏 · "+col.length+"/"+all.length+"</h3><p class='small'>卡面全部展示；未获得的条目会标注来源。不可饶恕咒只保留为禁忌档案，不能装备。</p><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:9px;margin-top:10px'>";
 all.forEach(c=>{
   const got=col.includes(c.id)||owned.includes(c.id);
   const restricted=["restricted","restricted_skin"].includes(c.kind);
   const status=got?(restricted?"禁忌收藏":"已收集"):(restricted?"禁忌档案 · 不可使用":c.kind==="skin"?"外观待收集":c.kind==="spell"||c.kind==="advanced"?"尚未掌握":"探索/挑战奖励");
   html+="<div style='border:1px solid "+(got?"#b8892b":"rgba(59,43,29,.18)")+";border-radius:5px;overflow:hidden;background:rgba(255,255,255,.28)'><div style='height:130px;background:#151a27;position:relative'><img loading='lazy' src='"+c.img+"' alt='"+c.name+"' style='width:100%;height:100%;object-fit:contain;"+(!got?"filter:brightness(.55) grayscale(.35)":"")+"'></div><div style='padding:6px 7px'><b style='font-size:11px'>"+c.name+"</b><div class='small' style='font-size:10px'>"+status+"</div></div></div>";
 });
 html+="</div><div class='rule'></div><p class='small'>挑战奖励会通过魁地奇、决斗俱乐部与探索事件逐步收集。不可饶恕咒、默默然及其外观不会加入可用咒语。</p>";
 const utilitySpells=S.flags&&Array.isArray(S.flags.unlockedSpells)?S.flags.unlockedSpells:[];
 if(utilitySpells.length)html+="<div class='rule'></div><h3 style='margin:8px 0;color:var(--gold)'>探索与机关咒语</h3><p class='small'>"+utilitySpells.map(x=>"<span class='fx'>"+x+"</span>").join(" ")+"</p>";
 showModal("咒语书 · 卡牌图鉴",html);
}
window.openSpellbook=openSpellbook;
const oldBattleRewards=window.battleRewards;
if(typeof oldBattleRewards==="function"){
 window.battleRewards=function(){
   const reward=oldBattleRewards();
   if(typeof battle!=="undefined"&&battle&&battle.win&&(S.duels||0)>0&&(S.duels%2===0)){
     const pool=["weather","watercage","incendio","thunderstorm","apparition","depulso","fireworks"].concat((S.year||1)>=4?["sectum"]:[]);
     const available=pool.filter(id=>!S.cards.includes(id));
     if(available.length){
       const id=available[Math.floor(Math.random()*available.length)];
       collectCard(id,"决斗俱乐部双胜挑战");
       const card=CARDS[id];
       reward.text+="<br><br><b>挑战奖励：</b>你在连续两场决斗中获胜，"+(S.cards.includes(id)?("解锁咒语卡「"+card.n+"」。"):("把「"+card.n+"」收进图鉴，上课学会后才能打出。"));
     }
   }
   return reward;
 };
}
const style=document.createElement("style");
style.textContent=".bt-hand .card{overflow:hidden;padding-top:104px;min-height:205px}.bt-hand .card .art{position:absolute;left:0;right:0;top:0;height:96px;object-fit:contain;background:#151a27;border-bottom:1px solid rgba(184,137,43,.35)}.bt-hand .card .cn{font-weight:bold}.bt-hand .card .cd{font-size:10px;line-height:1.4}";
document.head.appendChild(style);
const oldRender=window.renderBattle;
window.renderBattle=function(){
 if(!window.battle&&typeof battle==="undefined")return;
 oldRender();
 const cards=document.querySelectorAll("#btCard .bt-hand .card");
 cards.forEach((el,i)=>{
   if(el.querySelector(".art"))return;
   const name=el.querySelector(".cn")?.textContent||"";
   const item=all.find(x=>x.name===name);
   const existing=Object.values(CARDS).find(x=>x.n===name&&x.img);
   const src=(existing&&existing.img)||(item&&item.img);
   if(src){const img=document.createElement("img");img.className="art";img.src=src;img.alt=name;el.prepend(img);}
 });
};
})();