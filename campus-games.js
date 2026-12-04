/* Hogwarts Life · 校园小游戏（真能玩）
 * 统一外壳 + 六套可操作玩法：打水漂 / 星盘对焦 / 唱歌植物节奏 /
 * 嗅嗅挖宝 / 弹射高布石 / 霹雳爆炸牌。
 * 本模块只负责「玩」和「算分」；奖励、好感、时段一律交回调用方结算，
 * 避免同一份奖励在游戏模块和剧情模块里各发一次。
 */
(function(){
"use strict";
if(window.__hwCampusGamesLoaded)return;
window.__hwCampusGamesLoaded=true;

const esc=s=>window.escHtml?window.escHtml(s):String(s==null?"":s);
const GAMES={
 skip:{name:"扁石打水漂",icon:"◈",intro:"看准力度条中央的金色甜区投出石子。越接近正中，水面弹跳越多。五次投掷累计得分。"},
 stars:{name:"天文塔星盘对焦",icon:"✧",intro:"三层黄铜星环各有刻痕。点击星环让它旋转 45°，把三道刻痕都转到正上方的基线。步数有限。"},
 rhythm:{name:"唱歌植物节奏",icon:"♫",intro:"四株植物依次亮起。在它亮起的瞬间按下对应按钮，跟上节拍。共 8 拍，越准分越高。"},
 niffler:{name:"嗅嗅挖宝",icon:"✦",intro:"6×6 的浅滩泥格藏着 6 枚加隆和 3 只暴躁地精。点开泥格会显示周围八格的藏宝数；挖到地精立刻结束。"},
 gobstones:{name:"弹射高布石",icon:"◉",intro:"从左侧发射区按住鼠标向后拉线蓄力，松手弹射。把圈里的三颗对手石子撞出圈外，共三次机会。"},
 snap:{name:"霹雳爆炸牌",icon:"⚡",intro:"翻开两张相同的魔法生物牌即可配对。翻开后 3 秒内没找到同伴，牌会在手里炸开。四对牌全部处理完即结算。"}
};

let cur=null; // {id,opts,state,timers:[],listeners:[]}

function ensureDom(){
  if(document.getElementById("hwGameWrap"))return;
  const w=document.createElement("div");
  w.className="overlay";w.id="hwGameWrap";
  w.innerHTML='<div class="ov-card" id="hwGameCard"></div>';
  document.body.appendChild(w);
  const st=document.createElement("style");
  st.textContent=
   ".hwg-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:12px}"+
   ".hwg-head h2{font-size:19px;letter-spacing:2px;margin:0}"+
   ".hwg-track{position:relative;height:26px;border:2px solid #b8892b;border-radius:13px;background:linear-gradient(90deg,#2b2f38,#4a412c 46%,#6d5520 50%,#4a412c 54%,#2b2f38);overflow:hidden;margin:14px 0}"+
   ".hwg-needle{position:absolute;top:-4px;width:3px;height:32px;background:#fff2cf;box-shadow:0 0 8px #ffe9a8}"+
   ".hwg-grid{display:grid;gap:5px;margin:12px auto;max-width:430px}"+
   ".hwg-cell{height:48px;border:1px solid #b8892b;border-radius:3px;background:rgba(20,20,25,.18);color:var(--ink);font:16px Georgia,serif;cursor:pointer}"+
   ".hwg-cell:disabled{cursor:default;opacity:.92}"+
   ".hwg-ring{width:130px;height:130px;border:2px dashed #b8892b;border-radius:50%;position:relative;margin:5px;cursor:pointer;background:rgba(184,137,43,.07)}"+
   ".hwg-mark{position:absolute;left:50%;top:3px;width:8px;height:18px;margin-left:-4px;background:#c9a227;border-radius:3px}"+
   ".hwg-field{position:relative;width:430px;height:270px;max-width:100%;margin:12px auto;border:2px solid #b8892b;border-radius:5px;background:radial-gradient(circle at 76% 50%,rgba(120,150,90,.28),rgba(20,25,20,.4));overflow:hidden}"+
   ".hwg-dot{position:absolute;width:18px;height:18px;border-radius:50%;background:#9a493c;border:1px solid #e5c47c;transform:translate(-50%,-50%)}"+
   ".hwg-mine{position:absolute;width:18px;height:18px;border-radius:50%;background:#e5c47c;border:1px solid #7a5b1f;transform:translate(-50%,-50%)}"+
   ".hwg-line{position:absolute;height:2px;background:rgba(255,240,190,.7);transform-origin:0 50%}"+
   ".hwg-btns{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;max-width:430px;margin:12px auto}"+
   ".hwg-btn{padding:14px 4px;border:1px solid #b8892b;border-radius:4px;background:rgba(20,20,25,.18);color:var(--ink);font:14px Georgia,serif;cursor:pointer}"+
   ".hwg-btn.lit{background:#c9a227;color:#1b1b1b;box-shadow:0 0 14px rgba(201,162,39,.7)}"+
   ".hwg-card{height:70px;border:1px solid #b8892b;border-radius:4px;background:rgba(20,20,25,.2);color:var(--ink);font:19px Georgia,serif;cursor:pointer}"+
   ".hwg-card.open{background:rgba(201,162,39,.28)}"+
   ".hwg-card.blown{background:rgba(160,50,40,.35);border-color:#a03228}";
  document.head.appendChild(st);
}

function card(){return document.getElementById("hwGameCard")}
function wrap(){return document.getElementById("hwGameWrap")}
function later(fn,ms){const id=setTimeout(fn,ms);if(cur)cur.timers.push(id);return id}
function ticker(fn,ms){const id=setInterval(fn,ms);if(cur)cur.timers.push(id);return id}
function clearAll(){
  if(!cur)return;
  cur.timers.forEach(id=>{clearTimeout(id);clearInterval(id)});
  cur.listeners.forEach(x=>document.removeEventListener(x[0],x[1]));
  cur.timers=[];cur.listeners=[];
}
function head(sub){const g=GAMES[cur.id];return '<div class="hwg-head"><h2>'+g.icon+' '+g.name+'</h2><span class="sub">'+esc(sub||"")+'</span></div>'+
  '<p class="small" style="line-height:1.8">'+g.intro+'</p>'+(cur.opts.companion?'<p class="small">同游：'+esc(cur.opts.companion)+'</p>':'')}

function open(id,opts){
  if(!GAMES[id])return false;
  ensureDom();
  if(typeof forceCloseModal==="function")forceCloseModal();
  clearAll();
  cur={id:id,opts:opts||{},state:null,timers:[],listeners:[]};
  wrap().classList.add("on");
  BUILD[id]();
  return true;
}
function close(){clearAll();if(wrap())wrap().classList.remove("on");cur=null}
function finish(score,note){
  if(!cur)return;
  const s=Math.max(0,Math.min(100,Math.round(score)));
  clearAll();
  const fx=typeof cur.opts.rewardFor==="function"?cur.opts.rewardFor(s,note):{fx:[],text:""};
  const cb=cur.opts.onFinish;
  const title=head("结算 · "+s+" 分");
  card().innerHTML=title+'<div class="result-box"><div class="big" style="color:#3a7a4a">✦ '+(s>=85?"精彩":s>=60?"不错":s>=35?"尚可":"再接再厉")+' · '+s+' 分</div>'+
    '<p class="lead">'+esc(note||"这一局结束了。")+'</p>'+
    (fx.text?'<p class="small">'+esc(fx.text)+'</p>':'')+
    (typeof fxHtml==="function"?fxHtml(fx.fx||[]):"")+
    '<div style="margin-top:16px"><button class="ov-btn" onclick="HWCampusGames.close()">收起 →</button></div></div>';
  if(typeof cb==="function")cb(s,fx,note);
  if(typeof saveGame==="function")saveGame();
  if(typeof renderHUD==="function")renderHUD();
}

/* ==================== 各游戏实现 ==================== */
const BUILD={};

/* 打水漂：力度条往返，五次投掷 */
BUILD.skip=function(){
  cur.state={throws:5,score:0,pos:0,dir:1};
  renderSkip();
  ticker(()=>{
    if(!cur||cur.id!=="skip")return;
    const st=cur.state;
    st.pos+=st.dir*2.4;if(st.pos>=100){st.pos=100;st.dir=-1}if(st.pos<=0){st.pos=0;st.dir=1}
    const n=document.getElementById("hwgNeedle");if(n)n.style.left=st.pos+"%";
  },40);
};
function renderSkip(){
  const st=cur.state;
  card().innerHTML=head("第 "+(6-st.throws)+" / 5 次")+
    '<p class="small center">剩余 '+st.throws+' 次 · 累计 '+st.score+' 分</p>'+
    '<div class="hwg-track"><i class="hwg-needle" id="hwgNeedle" style="left:'+st.pos+'%"></i></div>'+
    '<button class="ov-btn" style="display:block;width:100%" onclick="HWCampusGames.skipThrow()">投出石子 →</button>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:8px" onclick="HWCampusGames.close()">离开湖岸</button>';
}
function skipThrow(){
  const st=cur&&cur.state;if(!st||cur.id!=="skip"||st.throws<=0)return;
  const p=st.pos,hits=p>=46&&p<=54?5:p>=34&&p<=66?3:p>=22&&p<=78?2:1;
  const gain=hits*10;st.score+=gain;st.throws--;
  if(typeof toast==="function")toast("石子在水面弹了 "+hits+" 下 · +"+gain+" 分");
  if(st.throws<=0)finish(st.score,"五次投掷结束，最后一次石子弹了 "+hits+" 下。");
  else renderSkip();
}

/* 星盘对焦：点击三层星环旋转 */
BUILD.stars=function(){
  cur.state={rot:[45*(1+Math.floor(Math.random()*7)),45*(1+Math.floor(Math.random()*7)),45*(1+Math.floor(Math.random()*7))],steps:12};
  renderStars();
};
function renderStars(){
  const st=cur.state,aligned=st.rot.filter(r=>r%360===0).length;
  card().innerHTML=head("刻痕对齐 "+aligned+" / 3 · 剩余 "+st.steps+" 步")+
    '<div style="display:flex;gap:6px;align-items:center;justify-content:center;margin:16px 0">'+
    st.rot.map((r,i)=>'<div class="hwg-ring" style="transform:rotate('+r+'deg)" onclick="HWCampusGames.starTurn('+i+')" title="点击旋转第 '+(i+1)+' 层"><i class="hwg-mark"></i></div>').join("")+
    '</div><p class="small center">金色刻痕全部回到正上方即完成对焦。</p>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:10px" onclick="HWCampusGames.close()">离开观测台</button>';
}
function starTurn(i){
  const st=cur&&cur.state;if(!st||cur.id!=="stars"||st.steps<=0)return;
  st.rot[i]=(st.rot[i]+45)%360;st.steps--;
  const aligned=st.rot.filter(r=>r%360===0).length;
  if(aligned===3)finish(Math.max(40,100-st.steps*4),"三层刻痕同时落在基线上，星盘发出轻微的金属嗡鸣，星象清晰起来。");
  else if(st.steps<=0)finish(aligned*30,"步数用尽，还有 "+(3-aligned)+" 层没有对准基线。");
  else renderStars();
}

/* 唱歌植物节奏：八拍点击 */
const RHYTHM=["🌿","🌸","🍄","🌻"];
BUILD.rhythm=function(){
  const st=cur.state={seq:[],i:0,hit:0,combo:0,best:0,lit:-1};
  for(let k=0;k<8;k++)st.seq.push(Math.floor(Math.random()*4));
  rhythmStep();
};
function rhythmStep(){
  const st=cur&&cur.state;if(!st||cur.id!=="rhythm"||st.i>=8)return;
  const at=st.i;
  st.lit=st.seq[st.i];renderRhythm();
  later(()=>{
    /* 玩家已经按下并进入下一拍时，旧计时器不能再把新的一拍跳过去 */
    if(!cur||cur.id!=="rhythm"||st.i!==at)return;
    st.combo=0;st.i++;
    if(st.i>=8)rhythmEnd();else rhythmStep();
  },1100);
}
function renderRhythm(){
  const st=cur.state;
  card().innerHTML=head("第 "+Math.min(8,st.i+1)+" / 8 拍 · 连击 "+st.combo)+
    '<div class="hwg-btns">'+RHYTHM.map((x,i)=>'<button class="hwg-btn '+(st.lit===i?"lit":"")+'" onclick="HWCampusGames.rhythmHit('+i+')">'+x+'</button>').join("")+'</div>'+
    '<p class="small center">植物亮起时按下它 · 命中 '+st.hit+' / 8</p>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:8px" onclick="HWCampusGames.close()">离开花房</button>';
}
function rhythmHit(i){
  const st=cur&&cur.state;if(!st||cur.id!=="rhythm"||st.i>=8)return;
  if(i===st.lit){st.hit++;st.combo++;st.best=Math.max(st.best,st.combo);if(typeof toast==="function")toast("跟上了节拍 · 连击 "+st.combo)}
  else st.combo=0;
  st.i++;
  if(st.i>=8)rhythmEnd();else rhythmStep();
}
function rhythmEnd(){
  const st=cur.state,score=Math.min(100,st.hit*11+st.best*2);
  finish(score,"你跟上 "+st.hit+" / 8 拍，最长连击 "+st.best+"。唱歌植物把最后的音符拖得很长。");
}

/* 嗅嗅挖宝：6×6 扫雷 */
BUILD.niffler=function(){
  const st=cur.state={n:6,gold:6,bad:3,cells:[],opened:0,found:0,boom:0,over:false};
  const pool=[];
  for(let i=0;i<36;i++)pool.push(i<st.gold?"gold":i<st.gold+st.bad?"bad":"empty");
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  st.cells=pool.map((v,i)=>({kind:v,shown:false,near:0}));
  st.cells.forEach((c,i)=>{
    if(c.kind==="gold")return;
    const x=i%6,y=Math.floor(i/6),around=[];
    for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dy)continue;const nx=x+dx,ny=y+dy;
      if(nx>=0&&nx<6&&ny>=0&&ny<6)around.push(st.cells[ny*6+nx]);
    }
    c.near=around.filter(a=>a.kind==="gold").length;
  });
  renderNiffler();
};
function renderNiffler(){
  const st=cur.state;
  const cells=st.cells.map((c,i)=>{
    let t="?",cls="hwg-cell",dis="";
    if(c.shown){dis=" disabled";t=c.kind==="gold"?"✦":c.kind==="bad"?"☠":String(c.near)}
    return '<button class="'+cls+'"'+dis+' onclick="HWCampusGames.dig('+i+')">'+t+'</button>';
  }).join("");
  card().innerHTML=head("找到 "+st.found+" / "+st.gold+" 枚 · 已挖 "+st.opened)+
    '<div class="hwg-grid" style="grid-template-columns:repeat(6,1fr)">'+cells+'</div>'+
    '<p class="small center">数字表示周围八格藏着的加隆数 · 挖到地精立即结束</p>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:8px" onclick="HWCampusGames.close()">收手离开</button>';
}
function dig(i){
  const st=cur&&cur.state;if(!st||cur.id!=="niffler"||st.over)return;
  const c=st.cells[i];if(!c||c.shown)return;
  c.shown=true;st.opened++;
  if(c.kind==="gold"){st.found++;if(typeof toast==="function")toast("挖到一枚加隆 ✦")}
  else if(c.kind==="bad"){st.boom++;st.over=true;finish(Math.max(0,st.found*14-20),"铁锹下翻出一只暴躁地精，你笑着后退一步，收起已经挖到的 "+st.found+" 枚加隆。");return}
  else if(typeof toast==="function")toast("周围约 "+c.near+" 格有亮晶晶的东西");
  if(st.found>=st.gold){st.over=true;finish(100,"六枚加隆全部挖出，嗅嗅在浅滩边兴奋地直搓爪子。");return}
  if(st.opened>=30){st.over=true;finish(Math.min(95,st.found*14),"泥滩翻了一遍，剩下的宝藏大概是被人先捡走了。");return}
  renderNiffler();
}

/* 弹射高布石：拖拽蓄力 + 简易碰撞 */
BUILD.gobstones=function(){
  const st=cur.state={ammo:3,out:0,me:{x:60,y:135,vx:0,vy:0},foes:[],dragging:false,sx:0,sy:0,ex:0,ey:0,moving:false,settle:0};
  [[320,100],[345,135],[320,170]].forEach(([x,y])=>st.foes.push({x:x,y:y,vx:0,vy:0,out:false}));
  renderGob();
  const mv=e=>{if(!cur||cur.id!=="gobstones"||!st.dragging)return;st.ex=e.clientX;st.ey=e.clientY;drawLine()};
  const up=e=>{
    if(!cur||cur.id!=="gobstones"||!st.dragging)return;
    st.dragging=false;
    const f=document.getElementById("hwgLine");if(f)f.remove();
    const dx=st.sx-st.ex,dy=st.sy-st.ey,len=Math.hypot(dx,dy)||1,power=Math.min(len,120)*.16;
    if(power<1.2){renderGob();return}
    st.me.vx=dx/len*power;st.me.vy=dy/len*power;st.moving=true;st.settle=0;
    if(st.tickId)clearInterval(st.tickId);
    st.tickId=ticker(gobTick,30);
  };
  cur.listeners.push(["mousemove",mv],["mouseup",up]);
  document.addEventListener("mousemove",mv);document.addEventListener("mouseup",up);
};
function renderGob(){
  const st=cur.state;
  card().innerHTML=head("剩余 "+st.ammo+" 发 · 撞出 "+st.out+" / 3")+
    '<div class="hwg-field" id="hwgField" onmousedown="HWCampusGames.gobDown(event)">'+
    '<div style="position:absolute;left:50%;top:49%;width:108px;height:108px;border:2px dashed rgba(229,196,124,.6);border-radius:50%;transform:translate(-50%,-50%)"></div>'+
    st.foes.map((f,i)=>f.out?"":'<i class="hwg-dot" id="hwgF'+i+'" style="left:'+f.x+'px;top:'+f.y+'px"></i>').join("")+
    '<i class="hwg-mine" id="hwgMe" style="left:'+st.me.x+'px;top:'+st.me.y+'px"></i>'+
    '</div><p class="small center">在发射区按住向后拉，松手弹射 · 把红石撞出虚线圈</p>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:8px" onclick="HWCampusGames.close()">结束对局</button>';
}
function gobDown(e){
  const st=cur&&cur.state;if(!st||cur.id!=="gobstones"||st.moving||st.ammo<=0)return;
  const box=document.getElementById("hwgField").getBoundingClientRect();
  st.sx=st.me.x;st.sy=st.me.y;st.ex=e.clientX-box.left;st.ey=e.clientY-box.top;
  st.dragging=true;
  const l=document.createElement("div");l.className="hwg-line";l.id="hwgLine";
  document.getElementById("hwgField").appendChild(l);drawLine();
}
function drawLine(){
  const l=document.getElementById("hwgLine"),st=cur&&cur.state;if(!l||!st)return;
  const dx=st.ex-st.sx,dy=st.ey-st.sy,len=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI;
  l.style.left=st.sx+"px";l.style.top=st.sy+"px";l.style.width=Math.min(len,120)+"px";l.style.transform="rotate("+ang+"deg)";
}
function gobTick(){
  const st=cur&&cur.state;if(!st||cur.id!=="gobstones")return;
  const me=st.me;me.x+=me.vx;me.y+=me.vy;me.vx*=.965;me.vy*=.965;
  if(me.x<12||me.x>418){me.vx*=-.55;me.x=Math.max(12,Math.min(418,me.x))}
  if(me.y<12||me.y>258){me.vy*=-.55;me.y=Math.max(12,Math.min(258,me.y))}
  st.foes.forEach((f,i)=>{
    if(f.out)return;
    const d=Math.hypot(f.x-me.x,f.y-me.y);
    if(d<18&&d>0){const push=Math.min(6,Math.hypot(me.vx,me.vy));f.vx+=(f.x-me.x)/d*push;f.vy+=(f.y-me.y)/d*push;me.vx*=.4;me.vy*=.4}
    f.x+=f.vx;f.y+=f.vy;f.vx*=.94;f.vy*=.94;
    if(Math.hypot(f.x-332,f.y-135)>62){f.out=true;st.out++;if(typeof toast==="function")toast("对手的石子被撞出圈外！")}
  });
  const dm=document.getElementById("hwgMe");if(dm){dm.style.left=me.x+"px";dm.style.top=me.y+"px"}
  st.foes.forEach((f,i)=>{
    const el=document.getElementById("hwgF"+i);
    if(el){if(f.out)el.style.display="none";else{el.style.left=f.x+"px";el.style.top=f.y+"px"}}
  });
  /* 石子摩擦减速后停在哪就算哪：只看速度，不再要求它必须滚回发射点 */
  st.settle=Math.hypot(me.vx,me.vy)<.45?st.settle+1:0;
  if(st.settle>=3){
    st.ammo--;st.moving=false;
    if(st.tickId){clearInterval(st.tickId);st.tickId=null}
    if(st.out>=3||st.ammo<=0)finish(st.out*33+Math.min(10,st.out*3),"三颗对手石子有 "+st.out+" 颗被撞出圈外。你捡回自己的玻璃珠，拍了拍手上的泥。");
    else{st.me={x:60,y:135,vx:0,vy:0};renderGob()}
  }
}

/* 霹雳爆炸牌：八张牌四对，3 秒配对 */
BUILD.snap=function(){
  const sym=["🐉","🦅","🦡","🐍"],pool=[];
  sym.forEach(s=>pool.push(s,s));
  for(let i=pool.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[pool[i],pool[j]]=[pool[j],pool[i]]}
  cur.state={cards:pool.map(s=>({s:s,open:false,done:false,blown:false})),first:-1,paired:0,blown:0};
  renderSnap();
};
function renderSnap(){
  const st=cur.state;
  card().innerHTML=head("配对 "+st.paired+" / 4 · 爆炸 "+st.blown)+
    '<div class="hwg-grid" style="grid-template-columns:repeat(4,1fr)">'+st.cards.map((c,i)=>{
      const cls="hwg-card"+(c.open?" open":"")+(c.blown?" blown":"");
      return '<button class="'+cls+'" onclick="HWCampusGames.snapFlip('+i+')" '+(c.done||c.blown?"disabled":"")+'>'+(c.open||c.done?c.s:"?")+'</button>';
    }).join("")+'</div><p class="small center">翻开后 3 秒内要找到同种生物，否则牌会在手里炸开。</p>'+
    '<button class="ov-btn ghost" style="display:block;width:100%;margin-top:8px" onclick="HWCampusGames.close()">结束牌局</button>';
}
function snapFlip(i){
  const st=cur&&cur.state;if(!st||cur.id!=="snap")return;
  const c=st.cards[i];if(!c||c.open||c.done||c.blown)return;
  c.open=true;
  if(st.first<0){st.first=i;renderSnap();later(()=>snapBoom(i),3000);return}
  const j=st.first;st.first=-1;
  if(st.cards[j].s===c.s){st.cards[j].done=true;c.done=true;st.paired++;renderSnap();if(st.paired+st.blown>=4)snapEnd()}
  else{renderSnap();later(()=>{if(!cur||cur.id!=="snap")return;st.cards[i].open=false;st.cards[j].open=false;renderSnap()},800)}
}
function snapBoom(i){
  if(!cur||cur.id!=="snap")return;
  const st=cur.state,c=st.cards[i];
  /* 只有仍孤零零等着配对的牌才会炸；已经配对或已翻回的牌不该受影响 */
  if(!c||c.done||c.blown||st.first!==i)return;
  c.blown=true;st.blown++;c.open=true;st.first=-1;
  if(typeof toast==="function")toast("牌在手里炸了 · 指尖一麻");
  renderSnap();
  if(st.paired+st.blown>=4)snapEnd();
}
function snapEnd(){
  const st=cur.state,score=Math.max(0,st.paired*25-st.blown*10);
  finish(score,"配成 "+st.paired+" 对，炸开 "+st.blown+" 张。空气里还留着一点焦味。");
}

window.HWCampusGames={
  games:GAMES,list:Object.keys(GAMES).map(k=>({id:k,name:GAMES[k].name,icon:GAMES[k].icon})),
  open:open,close:close,finish:finish,
  skipThrow:skipThrow,starTurn:starTurn,rhythmHit:rhythmHit,dig:dig,
  gobDown:gobDown,rhythmStep:rhythmStep,snapFlip:snapFlip,
  /* 只给自检用的观察/驱动口：不生成奖励，也不绕过结算 */
  state:function(){return cur&&cur.state},tick:gobTick,
  test:function(){return !!document.getElementById("hwGameWrap")&&Object.keys(GAMES).length===6}
};
})();
