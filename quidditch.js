/* Hogwarts Life · 魁地奇可玩训练与挑战 */
(function(){
"use strict";
let game=null,timer=0,raf=0;
const lanes=["左翼","中路","右翼"];
function shuffle(a){return a.map(x=>[Math.random(),x]).sort((x,y)=>x[0]-y[0]).map(x=>x[1])}
function startQuidditch(action){
 if(game)return;
 if(!action&&!dailyOnce("quidditch-practice")){showModal("今日训练已完成","<p class='lead'>你今天已经完成过一次魁地奇训练。队友正在整理球具，明天再来吧。</p>");return}
 game={action:action||null,match:!!(action&&action.id==="we_quidditch"),opponentScore:65+Math.floor(Math.random()*36),stage:"flight",step:0,score:0,combo:0,miss:0,shots:0,saves:0,catches:0,tries:0,marker:0,dir:1,last:performance.now(),flight:[],keeper:[],snitchTime:0};
 game.flight=Array.from({length:6},()=>{const x=shuffle(["hoop","clear","bludger"]);return x});
 game.keeper=Array.from({length:3},()=>lanes[Math.floor(Math.random()*3)]);
 $("miniWrap").classList.add("on");
 render();
}
function render(){
 if(!game)return;
 const g=game;
 let body="";
 if(g.stage==="flight"){
   const row=g.flight[g.step];
   const flightClue="金色球门环在"+lanes[row.indexOf("hoop")]+"闪光；游走球正朝"+lanes[row.indexOf("bludger")]+"逼近。";
   body='<div class="q-score"><b>飞行得分 '+g.score+'</b><span>追球手训练 · '+(g.step+1)+'/6</span></div>'+
   '<div class="q-scene"><div class="q-sky">✦　霍格沃茨魁地奇球场　✦</div><div class="q-hoops">◯　　　◯　　　◯</div><div class="q-incoming">'+flightClue+'</div></div>'+
   '<div class="q-lanes">'+row.map((x,i)=>'<button class="q-lane" onclick="qChooseFlight('+i+')"><span>'+(i===0?"↖":i===1?"↑":"↗")+'</span><b>'+lanes[i]+'</b><small>选择这条路线</small></button>').join("")+'</div>'+
   '<p class="small center">穿过球门环得分最高；稳定气流可保持连击；撞上游走球会失去节奏。</p>';
 }else if(g.stage==="keeper"){
   const shot=g.keeper[g.step];
   body='<div class="q-score"><b>当前得分 '+g.score+'</b><span>守门手训练 · '+(g.step+1)+'/3</span></div>'+
   '<div class="q-scene"><div class="q-sky">对手追球手正在射门！</div><div class="q-shot">🏐<br><b>来球方向：'+shot+'</b></div><div class="q-incoming">在球穿过球门前封住对应方向</div></div>'+
   '<div class="q-lanes">'+lanes.map((x,i)=>'<button class="q-lane" onclick="qChooseKeeper('+i+')"><span>🛡</span><b>'+x+'</b><small>封堵 '+x+'</small></button>').join("")+'</div>';
 }else if(g.stage==="snitch"){
   body='<div class="q-score"><b>总得分 '+g.score+'</b><span>找球手训练 · 抓住金色飞贼 '+g.catches+'/3</span></div>'+
   '<div class="q-scene q-snitch"><div class="q-sky">金色飞贼正在高速变向！</div><div class="q-track"><div class="q-target"></div><div class="q-marker" id="qMarker"></div></div><p class="q-incoming">当金色标记进入中央金色区域时，点击下方按钮抓捕</p></div>'+
   '<div class="q-catch"><button class="ov-btn" onclick="qCatch()">抓住金色飞贼！</button><span id="qAttempts">尝试 '+g.tries+'/5</span></div>'+
   '<p class="small center">抓捕窗口很窄；每次失误都会消耗一次机会。成功三次即可完成找球手考核。</p>';
 }else{
   const won=g.match&&g.catches>0&&g.score>g.opponentScore;
   const grade=g.match?(won?"比赛胜利":"比赛失利"):(g.score>=75?"优秀":g.score>=48?"合格":"需要继续训练");
   const summary=g.match?(won?"你成功抓住金色飞贼，比分反超！看台上响起了你所在学院的欢呼声。":"对手学院守住了领先优势。你没能抓住金色飞贼，这场比赛遗憾落败。"):(g.score>=75?"你在空中保持了出色的节奏，封堵与抓捕都近乎完美。奥利弗把火弩箭的保养手册交给你。":g.score>=48?"你完成了追球、守门和找球手训练。队友认可了你的进步。":"几次碰撞打乱了节奏，但你已经熟悉球场规则。再练几次就能跟上队伍。");
   body='<div class="q-result"><div style="font-size:34px;color:#b8892b">✦</div><h2>'+(g.match?"魁地奇学院杯结束":"魁地奇训练结束")+'</h2><div class="q-final">'+g.score+' <small>分</small></div><h3>'+grade+'</h3><p class="lead">'+(g.score>=75?"你在空中保持了出色的节奏，封堵与抓捕都近乎完美。奥利弗把火弩箭的保养手册交给你。":g.score>=48?"你完成了追球、守门和找球手训练。队友认可了你的进步。":"几次碰撞打乱了节奏，但你已经熟悉球场规则。再练几次就能跟上队伍。")+'</p><div class="rule"></div><p class="small">追球手 '+g.shots+' 次得分机会 · 成功封堵 '+g.saves+'/3 · 抓捕 '+g.catches+(g.match?"/1 · 对手学院 "+g.opponentScore+" 分":"/3")+'</p><button class="ov-btn" onclick="qFinish()">领取训练结果 →</button></div>';
 }
 $("potCard").innerHTML='<div class="ov-head"><h2>⚡ '+(g.match?"魁地奇 · 学院杯":"魁地奇 · 飞行训练")+'</h2><span class="sub">追球手 · 守门手 · 找球手</span></div>'+body+
 '<div class="q-bottom">'+(g.stage!=="result"?'<button class="ov-btn ghost" onclick="qQuit()">暂时离开</button>':'')+'</div>';
}
function qChooseFlight(i){
 if(!game||game.stage!=="flight")return;
 const result=game.flight[game.step][i];
 if(result==="hoop"){game.score+=12;game.shots++;game.combo++;toast("漂亮！穿过球门环，得分 +12")}
 else if(result==="clear"){game.score+=5;game.combo++;toast("顺风通过，保持飞行节奏 +5")}
 else{game.score=Math.max(0,game.score-7);game.miss++;game.combo=0;toast("游走球擦过扫帚，失去节奏 -7")}
 game.step++;
 if(game.step>=6){game.stage="keeper";game.step=0}
 render();
}
function qChooseKeeper(i){
 if(!game||game.stage!=="keeper")return;
 if(lanes[i]===game.keeper[game.step]){game.score+=10;game.saves++;toast("成功封堵！守门手判断正确 +10")}
 else{game.score=Math.max(0,game.score-3);toast("判断慢了一步，球从另一侧飞过")}
 game.step++;
 if(game.step>=3){game.stage="snitch";game.tries=0;game.catches=0;game.marker=0;game.dir=1;game.last=performance.now();startSnitchLoop()}
 render();
}
function startSnitchLoop(){
 clearInterval(timer);
 timer=setInterval(()=>{
  if(!game||game.stage!=="snitch")return;
  game.marker+=game.dir*2.8;
  if(game.marker>=100){game.marker=100;game.dir=-1}
  if(game.marker<=0){game.marker=0;game.dir=1}
  const el=$("qMarker");if(el)el.style.left=game.marker+"%";
 },35);
}
function qCatch(){
 if(!game||game.stage!=="snitch")return;
 game.tries++;
 if(game.marker>=43&&game.marker<=57){game.catches++;game.score+=game.match?150:18;toast(game.match?"抓住金色飞贼！学院杯 +150 分":"抓住了！金色飞贼 +18")}
 else{game.score=Math.max(0,game.score-4);toast("飞贼从指尖掠过，再试一次")}
 if((game.match&&game.catches>=1)||(!game.match&&game.catches>=3)||game.tries>=5){clearInterval(timer);timer=0;game.stage="result";render();return}
 render();
}
function qFinish(){
 if(!game)return;
 const g=game,a=g.action;clearInterval(timer);timer=0;
 const first=dailyOnce(g.match?"quidditch-match-reward":"quidditch-reward");
 let fx=[],text="";
 if(g.match){
  const won=g.catches>0&&g.score>g.opponentScore;
  if(first&&won){fx=[["学院分","+40"],["勇气","+10"],["体力","-12"]];collectByName("飞天扫帚·火弩箭");collectByName("游走球");collectByName("韦斯莱烟花");text="你赢下魁地奇学院杯！抓住金色飞贼后反超比分，获得火弩箭、游走球与韦斯莱烟花挑战奖励。";}
  else if(first){fx=[["学院分","+12"],["勇气","+4"],["体力","-10"]];text="比赛失利，但你完成了正式比赛并获得参与奖励。";}
  else text="你再次参加了比赛，今天的学院杯奖励已经领取过了。";
 }else if(first&&g.score>=75){
  fx=[["学院分","+18"],["勇气","+6"],["体力","-10"]];
  collectByName("飞天扫帚·火弩箭");collectByName("游走球");collectByName("韦斯莱烟花");
  text="你以优秀成绩完成三项位置训练，获得火弩箭收藏与韦斯莱烟花咒语卡。";
 }else if(first&&g.score>=48){
  fx=[["学院分","+10"],["勇气","+4"],["体力","-8"]];
  collectByName("飞天扫帚");collectByName("万弹齐发");
  text="你完成了魁地奇训练，获得飞天扫帚收藏与万弹齐发咒语卡。";
 }else if(first){
  fx=[["学院分","+4"],["勇气","+2"],["体力","-6"]];
  text="你完成了基础飞行训练，队友认可了你的努力。";
 }else text="你再次完成了训练，今天的学院奖励已经领取过了。";
 $("miniWrap").classList.remove("on");game=null;
 if(a)completeAction(a,{text,fx,silent:true});
 else{saveGame();renderHUD();showModal("魁地奇训练",'<p class="lead">'+text+'</p>'+fxHtml(fx))}
}
function collectByName(name){
 const c=window.HWCardLibrary&&window.HWCardLibrary.byName[name];
 if(c&&window.collectHogwartsCard)window.collectHogwartsCard(c.id,"魁地奇训练挑战");
}
function qQuit(){
 if(!game)return;
 clearInterval(timer);timer=0;
 const a=game.action;game=null;$("miniWrap").classList.remove("on");
 if(a){completeAction(a,{text:"你提前结束了训练，今天没有获得比赛奖励。",fx:[["体力","-2"]],silent:true})}
}
function style(){
 const s=document.createElement("style");
 s.textContent=".q-score{display:flex;justify-content:space-between;gap:12px;padding:9px 12px;background:rgba(30,35,48,.08);border:1px solid var(--line);font-size:12px}.q-score b{color:#8a5a1a}.q-scene{margin:14px 0;padding:20px 12px;text-align:center;border:1px solid rgba(184,137,43,.5);border-radius:6px;background:radial-gradient(ellipse at 50% 10%,#587b8a,#263b48 55%,#172431);color:#f5e9c8;min-height:142px}.q-sky{font-size:13px;letter-spacing:2px}.q-hoops{font-size:40px;color:#e4c36c;margin:10px}.q-incoming{font-size:12px;color:#f3dfad;margin-top:14px}.q-lanes{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}.q-lane{font-family:inherit;border:1px solid #b8892b;border-radius:5px;padding:13px 5px;background:linear-gradient(180deg,#f5e8c9,#e6d3a8);color:#3b2b1d;cursor:pointer}.q-lane:hover{transform:translateY(-2px);box-shadow:0 4px 12px #0003}.q-lane span{display:block;font-size:22px}.q-lane b{display:block;font-size:13px;margin:4px}.q-lane small{font-size:10px;color:#6b5740}.q-shot{font-size:24px;margin:16px;color:#f6d88e}.q-track{position:relative;height:26px;margin:32px 8px 18px;border-radius:16px;background:linear-gradient(90deg,#68737b,#c3c0a6,#68737b);border:2px solid #d8c28c;overflow:visible}.q-target{position:absolute;left:43%;width:14%;top:-2px;bottom:-2px;background:rgba(255,213,90,.55);border:1px solid #ffe28a;border-radius:10px}.q-marker{position:absolute;left:0;top:-8px;width:8px;height:38px;background:#fff3bc;box-shadow:0 0 12px #ffe08a;transform:translateX(-50%)}.q-catch{display:flex;align-items:center;justify-content:center;gap:18px;margin:18px}.q-final{font-size:54px;color:#9b6c1b;margin:10px}.q-result{text-align:center;padding:20px}.q-result h2{font-size:24px}.q-result h3{color:#8a5a1a;margin:8px}.q-bottom{text-align:right;margin-top:14px}.q-snitch{min-height:155px}@media(max-width:560px){.q-lane{padding:9px 2px}.q-catch{flex-direction:column}}";
 document.head.appendChild(s);
}
style();
window.startQuidditch=startQuidditch;
window.qChooseFlight=qChooseFlight;window.qChooseKeeper=qChooseKeeper;window.qCatch=qCatch;window.qFinish=qFinish;window.qQuit=qQuit;
if(typeof SCENES!=="undefined"&&SCENES.quidditch&&SCENES.quidditch.spots&&SCENES.quidditch.spots[0]){
 SCENES.quidditch.spots[0].label="开始魁地奇训练";
 SCENES.quidditch.spots[0].fn=()=>startQuidditch(null);
 SCENES.quidditch.hint="球场训练分为追球手路线、守门手判断与找球手抓捕三项考核；周末可参加学院杯正式比赛";
}
})();