"use strict";
/* Hogwarts Life · 校园生活扩充（纯增量）
 * 1) 有求必应屋「乱炖作坊」：两种主料 + 一次火候，正规配方得正规药剂，乱炖得怪药水。
 * 2) 礼堂早餐流言：按当前真实存档状态播报，城堡会记得你做过的事。
 * 不覆盖游戏函数；只走 HWHooks.chain 与场景互动点注册表。
 */
(function(){
  if(window.__hwCampusSystemsLoaded)return;
  window.__hwCampusSystemsLoaded=true;

  function st(){try{if(typeof S!=="undefined"&&S)return S}catch(e){}return window.S||null}
  function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function toastIt(t){try{if(typeof toast==="function")toast(t)}catch(e){}}
  function journal(tag,text){try{if(typeof addJournal==="function")addJournal(tag,text)}catch(e){}}
  function save(){try{if(typeof saveGame==="function")saveGame()}catch(e){}}
  function modOf(k,v){if(typeof mod==="function")mod(k,v)}
  function give(name){const s=st();if(!s)return;s.items=s.items||[];if(s.items.indexOf(name)<0)s.items.push(name)}
  function take(name){const s=st();if(!s||!Array.isArray(s.items))return false;const i=s.items.indexOf(name);if(i<0)return false;s.items.splice(i,1);return true}

  /* ---------- 乱炖作坊：注册表 ---------- */
  const ING={
    dittany:{name:"白鲜草",from:"草药温室"},
    moonwort:{name:"月苔",from:"黑湖岸边"},
    nettle:{name:"干荨麻",from:"草药课边角料"},
    hogbrush:{name:"豪猪刺",from:"魔药课剩余材料"},
    silk:{name:"蜘蛛丝",from:"禁林边缘"},
    glow:{name:"夜光粉",from:"决斗战利品"}
  };
  const METHODS=[
    {id:"gentle",name:"温火慢搅七圈",tip:"按配方来：正规药剂"},
    {id:"hard",name:"大火猛搅二十圈",tip:"乱炖：容易炸出怪东西"},
    {id:"none",name:"不搅拌，直接装瓶",tip:"乱炖：看运气"}
  ];
  function pairKey(a,b){return [a,b].sort().join("+")}
  const RECIPES={};
  RECIPES[pairKey("dittany","moonwort")]={item:"白鲜香精",text:"草药香气温温地浮上来：一瓶清亮的白鲜香精。",fx:{energy:20}};
  RECIPES[pairKey("hogbrush","nettle")]={item:"提神药剂",text:"刺鼻但有效的提神药剂，瓶壁上还挂着细小气泡。",fx:{knowledge:3,mana:2}};
  RECIPES[pairKey("silk","glow")]={item:"黏胶药剂",text:"黏糊糊却闪着微光的胶状药剂——喝下去会想把它扔出去。",fx:{stun:true}};
  const ODD=[
    {item:"冒泡的亮紫药水",text:"坩埚「噗」地喷出一团紫色泡沫，冷凝后是一瓶会自己冒泡的药水。",fx:{mana:8}},
    {item:"苦得发麻的黑药水",text:"药水黑得像深夜的墨水，闻一下舌根就发麻。",fx:{knowledge:2,energy:-5}},
    {item:"会吱吱叫的胶状药剂",text:"瓶里的胶状物挤出一声细细的吱叫，像在跟你商量什么。",fx:{stun:true}}
  ];

  let sel={a:null,b:null,method:null};
  function pick(kind,value){sel[kind]=value;render()}
  function render(){
    const s=st();if(!s)return;
    const day=Number(s.day||1),done=Number((s.flags&&s.flags.brewDay)||0)===day;
    let h="<p class='lead'>坩埚、火苗、几瓶说不清来历的零碎材料。菲比说这叫「半自由魔药」，克罗夫特教授大概会叫它「灾难」。</p>";
    if(done){h+="<p class='small center'>今天已经熬过一锅了，明天再来。</p><button class='btn ghost' onclick='closeModal()'>返回</button>";showModal("乱炖作坊",h);return}
    h+="<p class='small'>选两样主料：</p>";
    Object.keys(ING).forEach(function(k){
      h+="<button class='choice' style='display:inline-block;width:auto;margin:3px' onclick='window.HWImmersiveSystems.pick(\"a\",\""+k+"\")'>"+
        (sel.a===k?"✓ ":"")+esc(ING[k].name)+"<span class='small' style='display:block;opacity:.6'>"+esc(ING[k].from)+"</span></button>";
    });
    h+="<p class='small' style='margin-top:10px'>再来一次火候：</p>";
    METHODS.forEach(function(m){
      h+="<button class='choice' style='display:inline-block;width:auto;margin:3px' onclick='window.HWImmersiveSystems.pick(\"method\",\""+m.id+"\")'>"+
        (sel.method===m.id?"✓ ":"")+esc(m.name)+"<span class='small' style='display:block;opacity:.6'>"+esc(m.tip)+"</span></button>";
    });
    const ready=sel.a&&sel.b&&sel.method&&sel.a!==sel.b;
    h+="<div class='rule'></div><button class='ov-btn' "+(ready?"":"disabled style='opacity:.45'")+" onclick='window.HWImmersiveSystems.brew()'>把两样材料丢进坩埚</button>";
    h+=" <button class='btn ghost' onclick='closeModal()'>先不熬</button>";
    showModal("乱炖作坊",h);
  }
  function brew(){
    const s=st();if(!s||!sel.a||!sel.b||!sel.method||sel.a===sel.b)return;
    s.flags=s.flags||{};s.flags.brewDay=Number(s.day||1);
    let r=null;
    if(sel.method==="gentle")r=RECIPES[pairKey(sel.a,sel.b)]||null;
    if(!r)r=ODD[Math.floor(Math.random()*ODD.length)];
    give(r.item);
    if(r.fx.energy)modOf("energy",r.fx.energy);
    if(r.fx.knowledge)modOf("knowledge",r.fx.knowledge);
    if(r.fx.mana)modOf("mana",r.fx.mana);
    if(r.fx.stun){s.flags.bondStunNext=true;s.flags.bondStunText="作坊里熬出来的胶状物在开场炸开，对手被黏住了魔杖";}
    journal("乱炖作坊","用"+ING[sel.a].name+"和"+ING[sel.b].name+"熬出了"+r.item+"。");
    save();
    sel={a:null,b:null,method:null};
    let h="<p class='lead'>"+esc(r.text)+"</p><p><b>得到："+esc(r.item)+"</b></p>";
    const fx=[];
    if(r.fx.energy)fx.push("体力 "+(r.fx.energy>0?"+":"")+r.fx.energy);
    if(r.fx.knowledge)fx.push("学识 "+(r.fx.knowledge>0?"+":"")+r.fx.knowledge);
    if(r.fx.mana)fx.push("魔力 "+(r.fx.mana>0?"+":"")+r.fx.mana);
    if(r.fx.stun)fx.push("下次决斗开局定住对手一回合");
    if(fx.length)h+="<p class='small'>直接生效："+esc(fx.join("、"))+"</p>";
    h+="<p class='small center'>"+(r===ODD.find(x=>x.item===r.item)?"乱炖成功——虽然不知道这算不算药。":"正规配方，效果稳定。")+"</p>";
    h+="<button class='ov-btn' onclick='closeModal()'>收进背包</button>";
    showModal("开盖",h);
    try{renderHUD()}catch(e){}
  }
  function installSpot(){
    ["requirement","roomreq"].forEach(function(id){
      const sc=typeof SCENES!=="undefined"&&SCENES[id];
      if(!sc||!Array.isArray(sc.spots)||sc.spots.some(x=>x.label==="乱炖作坊"))return;
      sc.spots.push({x:600,y:410,r:38,label:"乱炖作坊",icon:"✦",fn:function(){sel={a:null,b:null,method:null};render()}});
    });
  }

  /* ---------- 早餐流言：按真实存档状态取词 ---------- */
  const NORMAL=[
    "礼堂那桌正为魁地奇赔率吵得面红耳赤，有人说格兰芬多今年的赔率比去年短了三倍。",
    "隔壁几个二年级抱怨今天的楼梯又改了脾气，本来去地窖的路拐去了钟楼。",
    "猫头鹰棚屋那边一早就乱糟糟的，一只雪枭把信送到了错误的学院长桌。",
    "托比举着南瓜汁宣布他昨晚在巫师棋盘上赢了三组高年级，没人相信。"
  ];
  function rumorOf(s){
    const day=Number(s.day||1),ch=Number(s.chapter||0),perks=(s.sideQuests&&s.sideQuests.perks)||{};
    if(s.flags&&s.flags.gwen_knows_silver_ink)return "礼堂长桌下有人压低声音：二楼东翼那扇封死的门昨夜又传出打斗声，值夜的级长被叫去了两趟。";
    if(perks.duel_star)return "四年级那桌有人拍着桌子说：地下决斗圈前两天来了个一年级，硬是把三年级级长挡了回去。";
    if(ch>=7&&(s.clues||[]).indexOf("diary")>=0)return "两个一年级整晚占着图书馆同一张桌子抄书，格雷女士今天早上还在抱怨墨水味。";
    if(Number(s.warnings||0)>0)return "托比咬着吐司笑话你：昨天那锅魔药炸得像烟花，地下室的天花板到现在还留着焦印。";
    if(perks.ghost_warning)return "画像骑士跟邻框抱怨：昨晚巡夜的提灯莫名其妙拐去了地窖，害他没听见有人夜游。";
    return NORMAL[(day-1)%NORMAL.length];
  }
  function hookBreakfast(){
    if(typeof window.completeAction!=="function"||window.completeAction.__hwCampusSystems)return;
    const old=window.completeAction;
    window.completeAction=HWHooks.chain("completeAction",function(a,opts){
      if(a&&a.id==="breakfast"){
        opts=opts||{};
        const s=st();
        if(s)opts.extra=(opts.extra||"")+"<br><br><span class='small' style='color:#8a6a3b'>【礼堂流言】"+esc(rumorOf(s))+"</span>";
        return old.call(this,a,opts);
      }
      return old.apply(this,arguments);
    },"hwCampusSystems");
  }
  function hookUse(){
    if(typeof window.useInventoryItem!=="function"||window.useInventoryItem.__hwCampusSystems)return;
    const old=window.useInventoryItem;
    window.useInventoryItem=HWHooks.chain("useInventoryItem",function(name){
      if(name==="白鲜香精"||name==="提神药剂"||name==="冒泡的亮紫药水"||name==="苦得发麻的黑药水"||name==="会吱吱叫的胶状药剂"){
        if(!take(name)){toastIt("背包里没有这个");return}
        const s=st();
        let fx=null;
        if(name==="白鲜香精")fx={energy:20};
        if(name==="提神药剂")fx={knowledge:3,mana:2};
        if(name==="冒泡的亮紫药水")fx={mana:8};
        if(name==="苦得发麻的黑药水")fx={knowledge:2,energy:-5};
        if(name==="会吱吱叫的胶状药剂")fx={stun:true};
        if(fx){
          if(fx.energy)modOf("energy",fx.energy);
          if(fx.knowledge)modOf("knowledge",fx.knowledge);
          if(fx.mana)modOf("mana",fx.mana);
          if(fx.stun&&s){s.flags=s.flags||{};s.flags.bondStunNext=true;s.flags.bondStunText="胶状药剂在决斗开场炸开，黏住了对手的魔杖";}
          journal("喝下药剂","喝掉"+name+"。");
          toastIt("✦ "+name+" 已生效");save();
          try{renderHUD()}catch(e){}
          try{openInventory()}catch(e){}
          return;
        }
      }
      return old.apply(this,arguments);
    },"hwCampusSystems");
  }

  function boot(){installSpot();hookBreakfast();hookUse()}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();

  window.HWImmersiveSystems={
    ING:ING,METHODS:METHODS,RECIPES:RECIPES,ODD:ODD,pick:pick,render:render,brew:brew,
    rumor:function(){const s=st();return s?rumorOf(s):""},
    test:function(){
      const hasSpot=typeof SCENES!=="undefined"&&["requirement","roomreq"].some(function(id){
        return SCENES[id]&&Array.isArray(SCENES[id].spots)&&SCENES[id].spots.some(x=>x.label==="乱炖作坊");
      });
      return Object.keys(ING).length===6&&METHODS.length===3&&Object.keys(RECIPES).length===3&&
        hasSpot&&typeof window.completeAction==="function"&&!!window.completeAction.__hwCampusSystems;
    }
  };
})();
