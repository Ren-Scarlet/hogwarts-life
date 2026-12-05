"use strict";
let schoolGame=null;
const SG={
charms:{title:"魔咒学｜羽毛轨迹",intro:"记住符文顺序，在符文阵中依次点亮它们。",symbols:["✦","☾","◇","⌁","✧","⊙","♧","⌘","△"],seq:[4,0,3,8]},
transfiguration:{title:"变形术｜火柴变银针",intro:"斯图尔特教授要求你把火柴图案变形为银针结构。本次练习先学习最基础的镜像重构：把九宫格的上排与下排交换，中间一排保持不动；每个亮格代表一根火柴。观察左侧原始图案，再从右侧选择翻转后的图案。答错不会消耗题目，可以继续尝试。",p:[
{src:[1,0,0,1,1,0,0,1,0],o:[[0,1,1,0,1,0,0,0,1],[0,1,0,1,1,0,1,0,0],[1,1,0,0,1,1,0,0,0]],ok:1},
{src:[1,1,0,0,1,0,0,0,1],o:[[0,0,1,0,1,0,1,1,0],[1,0,0,1,1,0,0,1,0],[0,1,1,0,1,0,1,0,0]],ok:0},
{src:[1,0,1,1,1,0,0,1,0],o:[[0,1,1,0,1,1,0,0,1],[0,0,1,1,1,0,1,0,1],[0,1,0,1,1,0,1,0,1]],ok:2}]},
defense:{title:"黑魔法防御术｜读招反制",intro:"识别对手起手动作，选择有效战术。",r:[
{tell:"对手肩膀后拉，魔杖聚起红光，准备直线发射昏迷咒。",kind:"直线咒",opts:["侧步闪避","正面铁甲咒","冲上去挥杖"],ok:0,why:"直线咒沿视线飞来，侧步离开攻击线最稳妥。"},
{tell:"绿色火花在脚下扩散，咒语正在形成法阵。",kind:"范围咒",opts:["原地铁甲咒","跳出法阵范围","向前冲刺"],ok:1,why:"范围咒会覆盖原地，必须离开法阵。"},
{tell:"对手举杖却迟迟不发，像是在等你先出招。",kind:"诱招",opts:["立刻攻击","保持架势，等他露破绽","连续后退"],ok:1,why:"这是诱导你先露破绽的假动作。"},
{tell:"对手魔杖压低横扫，肩向左沉，红光沿着腰线扫过来。",kind:"横扫咒",opts:["原地念铁甲咒挡正面","抬杖护住侧脸并侧身","蹲下抱头"],ok:1,why:"横扫走的是侧面，护住侧脸再侧身才不会被扫中。"},
{tell:"对手杖尖冒出一圈紫色烟雾，你的视线被牢牢牵住。",kind:"迷惑咒",opts:["盯着烟雾念反咒","移开视线看他的手腕","闭着眼往前冲"],ok:1,why:"迷惑咒靠视线牵引，改看手腕才能找到真正的起手。"},
{tell:"对手把盾举在身前，咒光贴着盾面反弹回来。",kind:"反弹咒",opts:["立刻冲上去","架稳护盾，等反弹过去再反击","用身体硬挡"],ok:1,why:"反弹咒等的就是你慌着进攻，先架住再找空档。"}]},
herbology:{title:"草药学｜温室危机",intro:"照料曼德拉草幼苗。四个阶段调整湿度、光照和通气，避免指标失控。",acts:[
{n:"少量浇水",d:"湿度 +2，通气 -1",v:[2,0,-1]},
{n:"移到遮阴处",d:"光照 -2，湿度 +1",v:[1,-2,0]},
{n:"松土通气",d:"通气 +2，湿度 -1",v:[-1,0,2]},
{n:"补充温热灯光",d:"光照 +2，湿度 -1",v:[-1,2,0]}]},
history:{title:"魔法史｜妖精叛乱档案",intro:"四份档案被打乱了。根据年代把它们重新排列：每归位一份 +25 分，放错年代 -8 分（最低 0 分），四份全部归位即结算。",events:[
{id:"z",date:"1610",n:"请愿被驳回",d:"妖精向巫师议会递交的请愿被拒绝",why:"先有被驳回的请愿，才有后来的叛乱。"},
{id:"a",date:"1612",n:"妖精叛乱爆发",d:"古灵阁与巫师议会关系恶化",why:"一六一二年叛乱爆发，这是整条时间线的起点。"},
{id:"b",date:"1614",n:"霍格莫德战役",d:"叛乱力量在村庄附近集结",why:"战役发生在谈判之前，年份是一六一四年。"},
{id:"c",date:"1615",n:"巫师议会谈判",d:"双方代表开始秘密接触",why:"一六一五年才开始秘密谈判，比战役晚一年。"},
{id:"d",date:"1616",n:"叛乱正式平息",d:"新的财产与权利条款生效",why:"条款生效后才算平息，年份是一六一六年。"},
{id:"e",date:"1617",n:"保密法修订",d:"魔法世界对外隐匿的规则重新写下",why:"保密法修订是尾声，排在一六一六年之后。"}]}}
function startSchoolGame(a,extra){const sub=a.subject;schoolGame={a,extra:extra||"",sub,score:0,step:0,round:0,selected:[],moisture:5,light:5,air:5};
 if(sub==="charms"){schoolGame.symbols=shuffle(SG.charms.symbols.slice());schoolGame.seq=SG.charms.seq.slice()}
 if(sub==="defense")schoolGame.rounds=shuffle(SG.defense.r.slice()).slice(0,3).map(shuffleOptions);
 if(sub==="history"){schoolGame.historySet=shuffle(SG.history.events.slice()).slice(0,4).sort((x,y)=>Number(x.date)-Number(y.date));schoolGame.order=shuffle(schoolGame.historySet.map(e=>e.id));}
 $("miniWrap").classList.add("on");renderSchoolGame()}
/* Fisher-Yates：原来的 sort(()=>Math.random()-.5) 有明显偏序，同一份档案常常排不出新顺序 */
function shuffle(arr){for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}return arr}
/* 打乱选项时同步改写正确答案下标，避免每次上课都点同一个位置 */
function shuffleOptions(r){const order=shuffle(r.opts.map((x,i)=>i));return Object.assign({},r,{opts:order.map(i=>r.opts[i]),ok:order.indexOf(r.ok)})}
function sgGrid(p){return '<div style="display:grid;grid-template-columns:repeat(3,30px);gap:3px">'+p.map(v=>'<i style="width:30px;height:30px;border:1px solid #b8892b;background:'+(v?'#b88942':'#25272b')+'"></i>').join("")+'</div>'}
function renderSchoolGame(){const g=schoolGame;if(!g)return;const d=SG[g.sub];let b="";
if(g.sub==="charms"){b='<p class="small center">重现符文顺序（'+g.step+'/4）</p><div style="font-size:24px;text-align:center;color:#e5c47c;padding:10px">'+g.seq.map(i=>d.symbols[i]).join(" → ")+'</div><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:290px;margin:16px auto">'+g.symbols.map((v,i)=>'<button class="ov-btn" style="font-size:23px;padding:12px" onclick="sgCharm('+i+')">'+v+'</button>').join("")+'</div>'}
else if(g.sub==="transfiguration"){const p=d.p[g.round];b='<div style="padding:10px 12px;border:1px solid #b8892b;background:rgba(184,137,43,.12);border-radius:6px;margin:12px 0"><b>本题规则：上下翻转</b><div class="small" style="margin-top:5px;line-height:1.7">把原图的第一排与第三排交换，第二排保持不动；每一排里的左右顺序不变。亮格=火柴，暗格=空位。</div></div><p class="small center">第 '+(g.round+1)+' / 3 题 · 已正确完成 '+g.round+' 题</p><div style="display:flex;justify-content:center;align-items:center;gap:20px;margin:18px"><div><div class="small">原始火柴图案</div>'+sgGrid(p.src)+'</div><b style="font-size:24px">→ ?</b></div><div class="small center">选择上下翻转后的结果：</div><div style="display:flex;justify-content:center;gap:12px;flex-wrap:wrap;margin-top:8px">'+p.o.map((o,i)=>'<button class="ov-btn" onclick="sgTrans('+i+')"><div class="small">方案 '+String.fromCharCode(65+i)+'</div>'+sgGrid(o)+'</button>').join("")+'</div>'+(g.feedback?'<p class="small center" style="margin-top:10px;color:#9b3a30">'+g.feedback+'</p>':'')}
else if(g.sub==="defense"){const r=(g.rounds||d.r)[g.round];b='<p class="small center">实战判断 '+(g.round+1)+'/3 · 威胁：'+r.kind+'</p><div class="lead" style="padding:22px;text-align:center;background:rgba(20,20,25,.25);border:1px solid #b8892b;margin:18px 0">⚡<br>'+r.tell+'</div><div style="display:grid;gap:8px">'+r.opts.map((o,i)=>'<button class="choice" onclick="sgDefense('+i+')">'+o+'</button>').join("")+'</div>'}
else if(g.sub==="herbology"){const vals=[g.moisture,g.light,g.air],names=["湿度","光照","通气"];b='<p class="small center">照料阶段 '+(g.round+1)+'/4 · 指标保持在 4–7</p><div style="display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:16px 0">'+vals.map((v,i)=>'<div class="center" style="padding:10px;background:rgba(20,20,25,.2)"><div class="small">'+names[i]+'</div><b style="font-size:24px;color:'+(v>=4&&v<=7?'#9fcb91':'#e29a77')+'">'+v+'</b>/9</div>').join("")+'</div><p class="lead center">'+["叶片卷曲，先判断温室环境。","根部出现霉斑，土壤需要调整。","幼苗向光源倾斜，根系变得脆弱。","最后一次照料，决定它能否成熟。"][g.round]+'</p><div style="display:grid;gap:8px">'+d.acts.map((a,i)=>'<button class="choice" onclick="sgHerb('+i+')"><b>'+a.n+'</b><span class="small">'+a.d+'</span></button>').join("")+'</div>'}
else if(g.sub==="history"){b='<p class="small center">按年代归档（'+g.selected.length+'/4）</p><div style="display:grid;gap:8px;margin-top:14px">'+g.order.map(id=>{const e=d.events.find(x=>x.id===id),used=g.selected.includes(id);return '<button class="choice" '+(used?'disabled style="opacity:.35"':'')+' data-event="'+id+'" onclick="sgHistory(this.dataset.event)"><b>'+e.n+'</b><span class="small">'+e.d+'</span></button>'}).join("")+'</div><p class="small center">时间线：'+(g.selected.map(id=>d.events.find(e=>e.id===id).date).join(" → ")||"空")+'</p>'}
var introText=d.intro;try{if(typeof window.HWClassDialogue!=="undefined"&&window.HWClassDialogue.intro)introText=window.HWClassDialogue.intro(g.sub)||introText}catch(e){HWSoft.warn("class-minigames",e)}
var hintText=null;try{if(window.HWClassDialogue&&window.HWClassDialogue.hint)hintText=window.HWClassDialogue.hint(g.sub,g.round)}catch(e){HWSoft.warn("class-minigames hint",e)}
var teachLine=hintText?'<p class="small" style="line-height:1.7;color:#f0d99e;border-left:2px solid #b8892b;padding-left:8px;margin:8px 0">'+hintText+'</p>':'';
var noteLine=g.note?'<p class="small center" style="margin-top:10px;color:#e8cf96;line-height:1.7">'+g.note+'</p>':'';
$("potCard").innerHTML='<div class="ov-head"><h2>'+d.title+'</h2><span class="sub">课堂实践 · '+(g.step||g.round||0)+' 阶段</span></div><p class="small" style="line-height:1.8">'+introText+'</p>'+teachLine+b+noteLine+'<p class="small center" style="margin-top:14px;opacity:.7">表现将影响咒语解锁或实物成果。</p><button class="ov-btn" style="display:block;width:100%;margin-top:12px;opacity:.9" onclick="sgAbandon()">退出课堂并结算本时段</button>'}
function classNote(sub,ok,text){try{if(window.HWClassDialogue&&window.HWClassDialogue.note)return window.HWClassDialogue.note(sub,ok,text)}catch(e){}return text}
function sgCharm(i){const g=schoolGame;if(!g||g.sub!=="charms")return;if(g.symbols[i]===SG.charms.symbols[SG.charms.seq[g.step]]){g.score+=25;g.step++;toast("符文稳定，羽毛上升")}else{g.score=Math.max(0,g.score-10);toast("咒语偏移，符文没有响应")}if(g.step===4)finishSchoolGame();else renderSchoolGame()}
function sgTrans(i){const g=schoolGame;if(!g||g.sub!=="transfiguration")return;if(i===SG.transfiguration.p[g.round].ok){g.score+=33;g.round++;g.feedback="✓ 镜像结构正确，火柴成功变成银针。";toast("结构稳定，变形成功");if(g.round===3)finishSchoolGame();else renderSchoolGame()}else{g.mistakes=(g.mistakes||0)+1;g.feedback="✗ 这次没有成功。记住：第一排与第三排交换，第二排不动；可以重新选择，不会扣掉本题。";toast("变形不稳定 · 请按规则重新选择");renderSchoolGame()}}
function sgDefense(i){const g=schoolGame,r=(g.rounds||SG.defense.r)[g.round],ok=i===r.ok;if(ok)g.score+=33;g.note=classNote("defense",ok,r.why);toast((ok?"判断正确 · ":"判断失误 · ")+r.why);if(++g.round===3)finishSchoolGame();else renderSchoolGame()}
function sgHerb(i){const g=schoolGame,v=SG.herbology.acts[i].v;g.moisture=Math.max(0,Math.min(9,g.moisture+v[0]));g.light=Math.max(0,Math.min(9,g.light+v[1]));g.air=Math.max(0,Math.min(9,g.air+v[2]));if([g.moisture,g.light,g.air].every(x=>x>=4&&x<=7))g.score+=25;else g.score=Math.max(0,g.score-5);if(++g.round===4)finishSchoolGame();else renderSchoolGame()}
function sgHistory(id){const g=schoolGame;if(!g||g.selected.includes(id))return;const set=g.historySet||SG.history.events.slice(0,4).sort((x,y)=>Number(x.date)-Number(y.date)),ev=SG.history.events.find(x=>x.id===id)||{},expected=set[g.selected.length].id;if(id===expected){g.score+=25;g.selected.push(id);g.note=classNote("history",true,ev.why||"年代吻合，档案归位");toast("年代吻合，档案归位")}else{g.score=Math.max(0,g.score-8);g.note=classNote("history",false,"年代不对，先按年份从早到晚排");toast("年代不对，重新检查档案")}if(g.selected.length===4)finishSchoolGame();else renderSchoolGame()}
function finishSchoolGame(){const g=schoolGame;if(!g)return;const score=Math.max(0,Math.min(100,g.score)),sub=g.sub;
var dlg=null;try{if(typeof window.HWClassDialogue!=="undefined"&&window.HWClassDialogue.result)dlg=window.HWClassDialogue.result(sub,score,g.abandoned)}catch(e){HWSoft.warn("class-minigames",e)}
const grade=dlg?dlg.label:(g.abandoned?"未完成":score>=90?"优秀":score>=60?"合格":"未达标"),text=g.abandoned?"你选择暂时结束本次课堂练习。教授记下了你的进度，当前时段已经结算，之后仍可按课表继续学习。":(dlg&&dlg.text)||(score>=90?"你出色完成了课堂实践，教授认可了你的独立判断。":score>=60?"你完成了课堂实践，但还有值得改进的地方。":"课堂实践未达标，教授要求你课后重新练习。"),fx=!g.abandoned&&score>=90?[["学识","+3"]]:[];if(dlg&&dlg.points>0)fx.push(["学院分","+"+dlg.points]);if(!g.abandoned&&score>=60&&typeof unlockCardForSubject==="function")unlockCardForSubject(sub,score);if(!g.abandoned&&sub==="charms"&&Number(S.year||1)===1&&score>=60){
 S.flags=S.flags||{};S.flags.unlockedSpells=Array.isArray(S.flags.unlockedSpells)?S.flags.unlockedSpells:[];
 ["除你武器","铁甲咒","昏昏倒地","荧光闪烁","飞来咒"].forEach(x=>{if(!S.flags.unlockedSpells.includes(x))S.flags.unlockedSpells.push(x)});
 /* 第一堂魔咒学课达标：正式学会五个基础咒式（入学与分院时咒语书都是空的） */
 S.cards=Array.isArray(S.cards)?S.cards:[];const before=S.cards.length;
 S.flags.year1BasicSpellsUnlocked=true;
 if(typeof grantBasicSpells==="function")grantBasicSpells(S);else["expelliarmus","protego","stupefy","lumos","accio"].forEach(id=>{if(!S.cards.includes(id))S.cards.push(id)});
 const learned=S.cards.length>before;
 g.extra=(g.extra||"")+(learned?" · 皮克林教授教会你五个基础咒式：除你武器、铁甲咒、昏昏倒地、荧光闪烁、飞来咒":" · 魔咒学课已达标，基础咒式已记入咒语书");
 if(learned&&typeof addJournal==="function")addJournal("咒语书","在皮克林教授的魔咒学课上，我第一次真正学会了咒语：除你武器、铁甲咒、昏昏倒地、荧光闪烁、飞来咒。它们已经记进咒语书。");
 toast(learned?"✦ 学会五个基础咒式 · 已记入咒语书":"魔咒学课达标 · 基础咒式已掌握");
}if(!g.abandoned&&sub==="herbology"&&score>=60){S.items=S.items||[];S.items.push(score>=90?"健康曼德拉草幼苗":"曼德拉草幼苗")}if(!g.abandoned&&sub==="history"&&score>=90&&typeof addClue==="function")addClue("diary");$("miniWrap").classList.remove("on");schoolGame=null;completeAction(g.a,{text:text+"（"+grade+" · "+score+"分）",fx,extra:g.extra,silent:true});toast(g.abandoned?"课堂已结算 · 未完成":"课程结束 · "+grade+" · "+score+"分")}

function sgAbandon(){if(!schoolGame)return;schoolGame.abandoned=true;finishSchoolGame()}
