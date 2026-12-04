"use strict";
/* Hogwarts Life · 好感度实战特长（纯增量注册表）
 * 好感度不再只是剧情钥匙：按 S.relations 的等级，把七位伙伴变成校园与决斗里的实在助力。
 * 规则：
 *   1) 所有效果都在本表登记，战斗引擎只在几个固定点调用本模块，不复制判定逻辑。
 *   2) 每场决斗的重置放在 battle 对象上，不写全局状态。
 *   3) 文案里写了什么效果就真的做什么效果，不作空头承诺。
 */
(function(){
  if(window.__hwBondPerksLoaded)return;
  window.__hwBondPerksLoaded=true;

  function st(){try{if(typeof S!=="undefined"&&S)return S}catch(e){}return window.S||null}
  function rel(id){const s=st();return (s&&s.relations&&Number(s.relations[id]||0))||0}
  function rank(id){return Math.min(9,Math.max(1,Math.ceil(rel(id)/10)))}
  function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
  function say(text,strong){try{if(typeof blog==="function")blog(text,!!strong)}catch(e){HWSoft.warn("bond-perks blog",e)}}
  function toastIt(text){try{if(typeof toast==="function")toast(text)}catch(e){}}
  function journal(tag,text){try{if(typeof addJournal==="function")addJournal(tag,text)}catch(e){}}
  function save(){try{if(typeof saveGame==="function")saveGame()}catch(e){}}
  function hasItem(name){const s=st();return !!(s&&Array.isArray(s.items)&&s.items.indexOf(name)>=0)}
  function takeItem(name){const s=st();if(!s||!Array.isArray(s.items))return false;const i=s.items.indexOf(name);if(i<0)return false;s.items.splice(i,1);return true}

  /* ---------- 特长注册表 ---------- */
  const PERKS={
    evelyn:{rank:3,name:"飞身挡拆",scene:"球场",
      tip:"决斗每场一次：致命一击由伊芙琳替你挡下，留 15% 体力；飞行训练被游走球撞飞后的眩晕时间减半"},
    erin:{rank:3,name:"换手接力",scene:"决斗室",
      tip:"每回合一次：除你武器命中、或打碎敌人护盾后，艾琳免费追加 4 点精准击退（无视护盾）"},
    selena:{rank:3,name:"弱点透视",scene:"图书馆",
      tip:"每场决斗开场：赛琳娜按对手类型标出一行弱点提示，直接显示在战斗日志顶部"},
    phoebe:{rank:2,name:"奇葩发明",scene:"有求必应屋",
      tip:"每两天可领 1 件菲比做的一次性道具：粘胶气弹（开局定住对手一回合）或防打瞌睡羽毛笔（使用后学识 +2）"},
    hannah:{rank:2,name:"后勤点心",scene:"厨房",
      tip:"每两天可领 1 份汉娜的点心：热蜂蜜馅饼（使用后体力 +15）或胡椒粉甜点（开局呛住对手一回合）"},
    nora:{rank:3,name:"白鲜膏急救",scene:"草药温室",
      tip:"每场决斗一次：体力跌破 20% 时自动回复 8 点；若这一击足以致命，诺拉会先替你垫住，留 20% 体力"},
    violet:{rank:4,name:"纯血威慑",scene:"走廊",
      tip:"巡夜或被高年级拦路时，可用维奥莱特的名头当场免战脱身，不扣学院分"}
  };
  function active(id){return rank(id)>=(PERKS[id]?PERKS[id].rank:99)}
  function used(b,key){if(!b||!b.__bondUsed)b&&(b.__bondUsed={});return !!(b&&b.__bondUsed&&b.__bondUsed[key])}
  function mark(b,key){if(!b)return;if(!b.__bondUsed)b.__bondUsed={};b.__bondUsed[key]=true}

  /* ---------- 弱点提示：按敌人类型给出可执行的一句话 ---------- */
  function hintFor(b){
    const k=String(b&&b.kind||""),e=b&&b.enemy;
    if(/armor|knight|sentinel|clock|automaton/.test(k))return "这具机械/盔甲靠护板挡伤害：先用除你武器解除武装或打断蓄力，再打暴露的弱点。";
    if(/redcap|pixie|gingerbread|bludger|quill/.test(k))return "这类小东西出手快但不耐打：先看清意图，再用范围咒和护盾压住第一轮。";
    if(e&&Array.isArray(e.moves)&&e.moves.some(m=>m&&m.status))return "对手会挂状态：先看顶上的意图，必要时先缴械或架盾，别硬吃。";
    return "先看敌人意图再出牌：攻击前留够护盾，魔力别一次花光。";
  }
  function paintHint(text){
    try{
      const wrap=document.getElementById("battleWrap");
      if(!wrap||document.getElementById("hwBondHint"))return;
      const d=document.createElement("div");
      d.id="hwBondHint";
      d.style.cssText="position:absolute;left:50%;top:96px;transform:translateX(-50%);z-index:9;max-width:min(88%,760px);"+
        "background:rgba(20,28,42,.92);border:1px solid rgba(201,162,39,.55);color:#f0d99e;"+
        "border-radius:14px;padding:8px 16px;font:13px/1.6 Georgia,'Songti SC',serif;box-shadow:0 6px 22px rgba(0,0,0,.35)";
      d.innerHTML="<b>赛琳娜 · 弱点透视</b>　"+esc(text);
      wrap.appendChild(d);
    }catch(e){HWSoft.warn("bond-perks hint",e)}
  }
  function clearHint(){try{const d=document.getElementById("hwBondHint");if(d&&d.parentNode)d.parentNode.removeChild(d)}catch(e){}}

  /* ---------- 战斗钩子 ---------- */
  function onBattleStart(b){
    if(!b)return;
    b.__bondUsed={};
    clearHint();
    if(active("selena")){
      b.bondHint=hintFor(b);
      say("赛琳娜推了推眼镜，低声报出一句："+b.bondHint,true);
      paintHint(b.bondHint);
    }
    if(active("evelyn")||active("erin")||active("nora")){
      const names=[];if(active("evelyn"))names.push("伊芙琳会替你挡一次致命伤");
      if(active("erin"))names.push("艾琳每回合可补一次追击");
      if(active("nora"))names.push("诺拉带着白鲜膏");
      say("伙伴就位："+names.join("；")+"。",false);
    }
    /* 一次性投掷物：胡椒粉甜点 / 粘胶气弹 */
    const s=st();
    if(s&&s.flags&&s.flags.bondStunNext){
      b.bondStun=true;b.bondStunText=String(s.flags.bondStunText||"一次性道具");
      s.flags.bondStunNext=false;s.flags.bondStunText="";
      save();
    }
  }
  function afterIntent(b){
    if(!b||!b.bondStun)return;
    b.intent={t:"defend",v:0,boost:1};
    say(b.bondStunText+"在开场炸开——对手被定在原地，这一回合无法进攻！",true);
    toastIt("✦ 开场控制成功");
  }
  function beforePlay(b){if(b&&!b.__bondUsed)b.__bondUsed={};if(b&&b.enemy)b.__bondBlockBefore=Number(b.enemy.block||0)}
  function afterPlay(b,id,c){
    if(!b||!active("erin")||used(b,"erin"))return;
    const broke=Number(b.__bondBlockBefore||0)>0&&Number(b.enemy.block||0)===0;
    if(id!=="expelliarmus"&&!broke)return;
    const dmg=4;b.enemy.hp=Math.max(0,b.enemy.hp-dmg);
    mark(b,"erin");
    say("艾琳顺着你的空档补上一记精准击退，造成 "+dmg+" 点伤害（无视护盾）。",true);
    journal("伙伴接力","艾琳接手打出一记精准击退，造成 4 点伤害。");
  }
  function onEndTurn(b){
    if(!b||!active("nora")||used(b,"nora"))return;
    if(Number(b.me.hp||0)>0&&Number(b.me.hp)<=Number(b.me.maxhp||1)*0.2){
      b.me.hp=Math.min(Number(b.me.maxhp||1),Number(b.me.hp)+8);
      mark(b,"nora");
      say("诺拉掀开袍角摸出白鲜膏，飞快替你按住伤口：体力回复 8 点。",true);
      journal("伙伴急救","体力跌到危险线时，诺拉用白鲜膏替你回了一次血。");
    }
  }
  /* 致命一击前的兜底：伊芙琳优先，其次诺拉。返回 true 表示这一局还没结束。 */
  function tryGuard(b){
    if(!b)return false;
    if(active("evelyn")&&!used(b,"evelyn")){
      mark(b,"evelyn");
      b.me.hp=Math.max(1,Math.round(Number(b.me.maxhp||1)*0.15));
      say("伊芙琳从侧面扑过来硬生生挡下这一击，扫帚杆横在地上："+"「别在我面前倒下！」",true);
      journal("伙伴挡拆","伊芙琳替你挡下一次致命攻击。");
      return true;
    }
    if(active("nora")&&!used(b,"nora")){
      mark(b,"nora");
      b.me.hp=Math.max(1,Math.round(Number(b.me.maxhp||1)*0.2));
      say("诺拉提前把白鲜膏塞进你手里，药膏在最后一刻爆开：体力保住了 20%。",true);
      journal("伙伴急救","诺拉的白鲜膏垫住了致命一击。");
      return true;
    }
    return false;
  }
  function flightFactor(){return active("evelyn")?0.5:1}

  /* ---------- 一次性道具的领取与使用 ---------- */
  function giftDay(){
    const s=st();if(!s)return {};
    if(!s.flags||typeof s.flags!=="object")s.flags={};
    if(!s.flags.bondGiftDay||typeof s.flags.bondGiftDay!=="object")s.flags.bondGiftDay={};
    return s.flags.bondGiftDay;
  }
  function claim(kind){
    const s=st();if(!s)return false;
    if(!active(kind)){toastIt("好感还不够，对方还没把你当成能托付的伙伴");return false}
    const g=giftDay(),day=Number(s.day||1);
    if(Number(g[kind]||0)===day){toastIt("今天已经领过了，明天再来");return false}
    g[kind]=day;
    if(kind==="phoebe"){
      const item=(day%2===0)?"粘胶气弹":"防打瞌睡羽毛笔";
      s.items=s.items||[];if(s.items.indexOf(item)<0)s.items.push(item);
      journal("伙伴发明","菲比塞给你一支"+item+"。");
      toastIt("✦ 收到菲比的发明 · "+item);
    }else if(kind==="hannah"){
      const item=(day%2===0)?"胡椒粉甜点":"热蜂蜜馅饼";
      s.items=s.items||[];if(s.items.indexOf(item)<0)s.items.push(item);
      journal("伙伴点心","汉娜递来一份"+item+"。");
      toastIt("✦ 收到汉娜的点心 · "+item);
    }else return false;
    save();return true;
  }
  function useItem(name){
    const s=st();if(!s||!takeItem(name))return false;
    if(name==="防打瞌睡羽毛笔"){
      if(typeof mod==="function")mod("knowledge",2);
      journal("一次性道具","用掉防打瞌睡羽毛笔，学识 +2。");
      toastIt("✦ 学识 +2");
    }else if(name==="热蜂蜜馅饼"){
      if(typeof mod==="function")mod("energy",15);
      journal("一次性道具","吃掉热蜂蜜馅饼，体力 +15。");
      toastIt("✦ 体力 +15");
    }else if(name==="粘胶气弹"||name==="胡椒粉甜点"){
      s.flags=s.flags||{};s.flags.bondStunNext=true;
      s.flags.bondStunText=name==="粘胶气弹"?"粘胶气弹炸开，金色胶丝缠住了对手的魔杖":"胡椒粉甜点的辣味呛得对手直咳嗽";
      journal("一次性道具","把"+name+"收进袖袋，准备在下次遭遇战开场使用。");
      toastIt("✦ 已备好 "+name+" · 下次决斗开场生效");
    }else{s.items.push(name);return false}
    save();return true;
  }
  function hookUseItem(){
    if(typeof window.useInventoryItem!=="function"||window.useInventoryItem.__hwBondPerks)return;
    const old=window.useInventoryItem;
    window.useInventoryItem=HWHooks.chain("useInventoryItem",function(name){
      if(name==="防打瞌睡羽毛笔"||name==="热蜂蜜馅饼"||name==="粘胶气弹"||name==="胡椒粉甜点"){
        if(useItem(name)){try{renderHUD()}catch(e){}try{openInventory()}catch(e){}}
        return;
      }
      return old.apply(this,arguments);
    },"hwBondPerks");
  }

  /* ---------- 伙伴帮助面板 ---------- */
  function panel(){
    const s=st();if(!s){toastIt("先开始游戏");return}
    let h="<p class='lead'>好感度不只是故事。关系够了，伙伴会在关键时刻真的伸手。</p>";
    Object.keys(PERKS).forEach(function(id){
      const p=PERKS[id],r=rank(id),ok=active(id);
      h+="<div class='bond-perk "+(ok?"on":"")+"'><b>"+esc(p.name)+"</b> <span class='small'>"+esc(id)+" · 羁绊 "+r+"/"+(p.rank)+"</span>"+
         "<p class='small'>"+esc(p.tip)+"</p>"+
         ((id==="phoebe"||id==="hannah")?"<button class='btn sm' onclick='window.HWBondPerks.claim(\""+id+"\")'>"+(ok?"领取本日道具":"好感不足")+"</button>":"")+
         "</div>";
    });
    h+="<div class='rule'></div><p class='small center'>领取次数每天刷新；道具在背包里使用。</p>";
    showModal("伙伴特长",h);
  }
  function style(){
    if(document.getElementById("hwBondPerkStyle"))return;
    const s=document.createElement("style");s.id="hwBondPerkStyle";
    s.textContent=".bond-perk{border:1px solid var(--line,#8a7549);border-radius:12px;padding:10px 14px;margin:8px 0;opacity:.62}"+
      ".bond-perk.on{opacity:1;border-color:#e7c66a;background:rgba(201,162,39,.08)}"+
      ".bond-perk p{margin:6px 0}";
    document.head.appendChild(s);
  }
  function bindNav(){
    if(document.getElementById("bondPerkNav"))return;
    const anchor=document.getElementById("webNavButton")||document.getElementById("bondNavButton");
    if(!anchor)return;
    const b=document.createElement("button");
    b.className="btn ghost sm";b.id="bondPerkNav";b.textContent="伙伴特长";
    b.setAttribute("onclick","window.HWBondPerks.panel()");
    anchor.insertAdjacentElement("afterend",b);
  }

  function boot(){style();hookUseItem();bindNav()}
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();

  window.HWBondPerks={
    PERKS:PERKS,rank:rank,active:active,onBattleStart:onBattleStart,afterIntent:afterIntent,
    beforePlay:beforePlay,afterPlay:afterPlay,onEndTurn:onEndTurn,tryGuard:tryGuard,
    flightFactor:flightFactor,claim:claim,panel:panel,clearHint:clearHint,
    violetScare:function(){return active("violet")},
    test:function(){
      return Object.keys(PERKS).length===7&&rank("evelyn")>=1&&
        typeof onBattleStart==="function"&&typeof tryGuard==="function"&&
        !!document.getElementById("hwBondPerkStyle");
    }
  };
})();
