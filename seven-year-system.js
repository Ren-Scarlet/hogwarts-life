/* Hogwarts Life · 七年制校园生活系统扩展
 * 保留原五时段与既有玩法；本文件在原主脚本之后加载。
 */
(function(){
"use strict";
if(window.__hwLifeExpansionLoaded)return;
window.__hwLifeExpansionLoaded=true;

const PERIOD_COUNT=5;
/* 一学年 55 天：秋季学期 24 天 + 寒假 7 天 + 春季学期 24 天。
   七年共 385 天，仍沿用每天五个时段。 */
const YEAR_DAYS=55;
const TOTAL_DAYS=385;
const TERM_A_DAYS=24;
const WINTER_DAYS=7;
window.HWCalendar={YEAR_DAYS:YEAR_DAYS,TOTAL_DAYS:TOTAL_DAYS,TERM_A_DAYS:TERM_A_DAYS,WINTER_DAYS:WINTER_DAYS};
const YEAR_NAMES=["一年级","二年级","三年级","四年级","五年级","六年级","七年级"];
const YEAR_THEMES=[
"初入城堡：认识校园、课程与第一批朋友",
"禁林无声雾潮与温室风波：无声浓雾吞没禁林边缘，温室植物出现异常魔力",
"霍格莫德：记忆黑市的传闻开始流传",
"学院锦标赛：古塔与魁地奇接连出现异常",
"O.W.L.s：调查官进驻学校，地下决斗社浮出水面",
"地牢密室：黑湖水下遗迹传来回响",
"N.E.W.T.s：星穹核心的秘密走向最终试炼"
];

/* 出身/家境/天赋/魔杖已统一由 character-system.js 负责，此处不再覆盖 freshState / loadGame。 */

window.yearNumber=function(){
  if(!S)return 1;
  return Math.max(1,Math.min(7,Math.floor(((S.day||1)-1)/YEAR_DAYS)+1));
};
window.yearDay=function(){
  if(!S)return 1;
  return ((S.day-1)%YEAR_DAYS)+1;
};

const oldDateText=window.dateText;
/* 真实日历：学年从 9 月 1 日起，一个学年日约五个自然日。HUD 同时显示真实月日与学年进度。 */
const MONTH_LEN=[31,28,31,30,31,30,31,31,30,31,30,31];
window.realDateOfDay=function(day){
  let n=(Math.max(1,Number(day)||1)-1)*5,m=9,d=1;
  while(n>0){const left=MONTH_LEN[m-1]-d+1;if(n<left){d+=n;break}n-=left;d=1;m=m%12+1}
  return {m:m,d:d,text:m+"月"+d+"日"};
};
window.dateText=function(){
  if(!S)return oldDateText();
  const rd=window.realDateOfDay(yearDay());
  if(S.flags&&S.flags.holiday)return "暑假 · "+rd.text+" · "+oldDateText();
  return YEAR_NAMES[yearNumber()-1]+" · "+rd.text+" · 第"+yearDay()+"/"+YEAR_DAYS+"天";
};

const oldStatsHtml=window.statsHtml;
window.statsHtml=function(){
  if(!S)return oldStatsHtml();
  const defs=[
    ["magic","魔咒","✦"],["knowledge","学识","◈"],["courage","胆识","⚔"],["fame","名气","★"],
    ["insight","洞察","☷"],["charm","交际","❀"],
    ["energy","体力","⚡"],["mana","魔力","✧"]
  ];
  return defs.map(function(d){
    const v=Math.round(S.stats[d[0]]||0);
    const resource=(d[0]==="energy"||d[0]==="mana");
    return "<div class='mag-stat'><div class='lbl'><span>"+d[2]+" "+d[1]+"</span><span>"+v+(resource?"/100":"/100")+"</span></div><div class='mag-bar'><i style='width:"+Math.max(0,Math.min(100,v))+"%'></i></div></div>";
  }).join("");
};


/* 新增可实际走入的生活地点：温室、魔药办公室、有求必应屋 */
function addExpansionScene(id,name,subtitle,baseColor,accent,exitId,exitLabel){
  if(SCENES[id])return;
  SCENES[id]={
    name:name,spawn:{x:480,y:500},hint:subtitle,
    text:subtitle,
    bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],
    lights:[{x:480,y:280,r:220}],
    draw:function(c,t){
      c.fillStyle=baseColor;c.fillRect(0,100,960,448);
      c.fillStyle="rgba(255,255,255,.05)";c.fillRect(0,100,960,448);
      c.fillStyle=accent;
      for(let i=0;i<7;i++){
        const x=90+i*130;
        c.fillRect(x,145,7,300);
        c.fillRect(x-28,205,64,8);
        c.fillRect(x-28,300,64,8);
        c.fillRect(x-28,395,64,8);
      }
      c.strokeStyle="rgba(220,190,120,.55)";c.lineWidth=2;
      c.strokeRect(42,106,876,436);
      c.fillStyle="rgba(255,230,180,.10)";
      for(let i=0;i<10;i++){
        const x=80+i*88;
        c.beginPath();c.arc(x,130+Math.sin(t+i)*3,14,0,Math.PI*2);c.fill();
      }
      c.fillStyle="#e8d7b1";c.font="20px Georgia,serif";c.textAlign="center";
      c.fillText(name,480,170);
      c.fillStyle="rgba(232,215,177,.62)";c.font="12px Georgia,serif";
      c.fillText("✦ "+subtitle+" ✦",480,195);
      if(id==="greenhouse"){
        for(let i=0;i<9;i++){
          const x=100+i*94,y=470+(i%2)*12;
          c.fillStyle="#5a3926";c.fillRect(x-20,y-24,40,26);
          c.fillStyle=["#537c48","#71934c","#a1a95a"][i%3];
          c.beginPath();c.ellipse(x,y-38,11,25,Math.sin(t+i)*.12,0,Math.PI*2);c.fill();
        }
      }else if(id==="requirement"){
        c.fillStyle="rgba(201,162,39,.18)";c.beginPath();c.arc(480,340,125,0,Math.PI*2);c.fill();
        c.strokeStyle="rgba(220,190,120,.7)";c.beginPath();c.arc(480,340,95,0,Math.PI*2);c.stroke();
        c.fillStyle="#c9a227";c.font="46px Georgia,serif";c.fillText("✧",480,355);
      }else{
        c.fillStyle="#4b392a";c.fillRect(350,250,260,185);
        c.fillStyle="#b7a17a";c.fillRect(365,265,230,12);
        c.fillStyle="rgba(100,180,150,.55)";
        for(let i=0;i<5;i++){c.beginPath();c.arc(390+i*44,335,15+Math.sin(t+i)*2,0,Math.PI*2);c.fill();}
      }
    },
    spots:[{x:480,y:340,r:42,label:name+" · 查看",icon:"✦",fn:function(){
      showModal(name,"<p class='lead'>"+subtitle+"。这里已经成为你日常生活的一部分。你可以通过下方行动安排来工作、练习或整理线索。</p>");
    }}],
    exits:[{x:406,y:514,w:148,h:26,label:exitLabel,to:exitId}]
  };
}
addExpansionScene("greenhouse","温室","潮湿温暖的玻璃穹顶下，神奇植物在晨光中轻轻摇曳","#1c3028","#66834c","classroom","返回教室");
addExpansionScene("potions_office","魔药办公室","架子上摆满药材、坩埚和标记清晰的玻璃瓶","#292331","#765d83","classroom","返回教室");
addExpansionScene("requirement","有求必应屋","只有真正需要它的人，才能看见这扇门后的空间","#202a3a","#8b7549","corridor","返回画像走廊");
/* 庭园底图只有四道门，温室改由草药课教室连通，不再占庭园第五门。 */
if(ROUTES.classroom&&!ROUTES.classroom.includes("greenhouse"))ROUTES.classroom.push("greenhouse");
if(ROUTES.greenhouse===undefined)ROUTES.greenhouse=["classroom"];
else if(!ROUTES.greenhouse.includes("classroom"))ROUTES.greenhouse.push("classroom");
if(ROUTES.classroom&&!ROUTES.classroom.includes("potions_office"))ROUTES.classroom.push("potions_office");
if(ROUTES.potions_office===undefined)ROUTES.potions_office=["classroom"];
if(ROUTES.corridor&&!ROUTES.corridor.includes("requirement"))ROUTES.corridor.push("requirement");
if(ROUTES.requirement===undefined)ROUTES.requirement=["corridor"];
if(SCENES.classroom&&SCENES.classroom.exits&&!SCENES.classroom.exits.some(function(e){return e.to==="greenhouse";}))SCENES.classroom.exits.push({x:40,y:410,w:56,h:80,label:"温室",to:"greenhouse"});
if(SCENES.classroom&&SCENES.classroom.exits&&!SCENES.classroom.exits.some(function(e){return e.to==="potions_office";}))SCENES.classroom.exits.push({x:864,y:410,w:56,h:80,label:"魔药办公室",to:"potions_office"});
if(SCENES.corridor&&SCENES.corridor.exits&&!SCENES.corridor.exits.some(function(e){return e.to==="requirement";}))SCENES.corridor.exits.push({x:864,y:410,w:56,h:80,label:"寻找有求必应屋",to:"requirement"});

const oldTodaySchedule=window.todaySchedule;
function makeExtraActions(period){
  const y=yearNumber();
  const out=[];
  if(period===0){
    out.push({id:"exp_owl",n:"猫头鹰信箱",i:"✉",place:"dorm",d:"查看家书、同学来信与近期传闻 · 不消耗时段",fx:[],expansion:true,free:true,kind:"owl"});
    out.push({id:"exp_morning",n:"晨间咒语练习",i:"✦",place:"classroom",d:"练习基础咒语，提升魔咒能力 · 占用1个时段",fx:[["魔咒","+3"],["魔力","-5"]],duration:1,expansion:true,kind:"practice"});
  }
  if(period===1||period===2){
    out.push({id:"exp_study",n:"专题研究",i:"◈",place:"library",d:"深入研究一本魔法典籍 · 连续学习，占用2个时段",fx:[["学识","+7"],["洞察","+4"],["魔力","-4"],["体力","-7"]],duration:2,expansion:true,kind:"study"});
    out.push({id:"exp_magic",n:"咒语实训",i:"⚔",place:"duelroom",d:"反复练习施法与控制 · 占用1个时段",fx:[["魔咒","+6"],["勇气","+2"],["魔力","-9"]],duration:1,expansion:true,kind:"magic"});
    if(y>=1)out.push({id:"exp_greenhouse",n:"温室助理工作",i:"❀",place:"greenhouse",d:"整理温室材料、照料神奇植物 · 占用2个时段，赚取加隆",fx:[["学识","+2"],["体力","-9"],["加隆","+9"]],duration:2,expansion:true,kind:"greenhouse"});
  }
  if(period===3){
    if(y>=1)out.push({id:"exp_greenhouse_evening",n:"温室助理晚班",i:"❀",place:"greenhouse",d:"整理温室材料、照料神奇植物 · 占用2个时段，赚取加隆",fx:[["学识","+2"],["体力","-9"],["加隆","+9"]],duration:2,expansion:true,kind:"greenhouse"});
    out.push({id:"exp_social",n:"约朋友见面",i:"♡",place:"common",d:"认真经营一段关系 · 占用1个时段",fx:[["交际","+3"]],duration:1,expansion:true,kind:"social"});
    out.push({id:"exp_potions_job",n:"魔药办公室勤工",i:"⚗",place:"potions_office",d:"清理器材、分类药材并协助准备课程 · 占用2个时段",fx:[["学识","+2"],["魔咒","+1"],["体力","-8"],["加隆","+11"]],duration:2,expansion:true,kind:"potions_job"});
    if(y>=1&&S.flags.roomOfRequirementUnlocked){
      out.push({id:"exp_room_workbench",n:"钟表工具台",i:"⚙",place:"requirement",d:"修理铜鸟、整理齿轮图纸与钟楼零件 · 占用2个时段",fx:[],duration:2,expansion:true,kind:"room_workbench"});
      out.push({id:"exp_room_potions",n:"魔药架",i:"⚗",place:"requirement",d:"配制恢复药剂、整理药材并记录配方 · 占用2个时段",fx:[],duration:2,expansion:true,kind:"room_potions"});
      out.push({id:"exp_room_dummy",n:"决斗人偶",i:"⚔",place:"requirement",d:"练习缴械、控制与核心破绽攻击 · 占用2个时段",fx:[],duration:2,expansion:true,kind:"room_dummy"});
    }
    if(y>=3&&isWeekend())out.push({id:"exp_hogsmeade_job",n:"霍格莫德兼职",i:"☕",place:"hogsmeade",d:"在三把扫帚、蜂蜜公爵或佐科店轮班 · 占用2个时段",fx:[["交际","+2"],["体力","-10"],["加隆","+15"]],duration:2,expansion:true,kind:"hogsmeade_job"});
  }
  if(period===3&&yearDay()===YEAR_DAYS-1&&y<7){
    out.push({id:"exp_exam",n:"学年综合考核",i:"✧",place:"classroom",d:"本学年最后一天的正式考核 · 占用2个时段，成绩取决于你的能力",fx:[],duration:2,expansion:true,kind:"exam"});
  }
  if(period===4){
    out.push({id:"exp_night",n:"夜游与秘密调查",i:"☾",place:"corridor",d:"避开管理员、洛丽丝夫人和巡逻幽灵 · 占用1个时段，有风险",fx:[["胆识","+2"],["洞察","+3"],["体力","-8"]],duration:1,expansion:true,kind:"night"});
    if(y>=5&&(S.stats.points||0)>=70&&(S.stats.knowledge||0)>=35){
      S.flags.prefect=true;
      out.push({id:"exp_prefect",n:"级长夜间巡查",i:"♜",place:"staircase",d:"检查走廊、处理违纪并维护学院秩序 · 占用1个时段",fx:[["洞察","+3"],["学院分","+5"]],duration:1,expansion:true,kind:"prefect"});
    }
  }
  return out;
}
window.todaySchedule=function(){
  const base=oldTodaySchedule();
  const copy=base.map(function(a){return a.slice();});
  for(let p=0;p<PERIOD_COUNT;p++)copy[p]=copy[p].concat(makeExtraActions(p));
  return copy;
};

function goToPlace(place){
  if(!place||!S||!SCENES||!SCENES[place])return;
  const rp=window.route?route(S.scene,place):null;
  if(rp&&rp.length>1)rp.slice(1).forEach(function(id){changeScene(id,true);});
  else if(S.scene!==place)changeScene(place,true);
}

function relationTarget(){
  const friends=(typeof FRIENDS!=='undefined'?FRIENDS:[]);
  if(!friends.length)return null;
  return friends.find(function(f){return S.relations&&S.relations[f.id]!==undefined;})||friends[0];
}

const oldSubjectFx=window.subjectFx;
window.subjectFx=function(k){
  const fx=oldSubjectFx(k);
  const bonus={
    charms:[["魔咒","+3"]],
    defense:[["魔咒","+2"]],
    transfiguration:[["魔咒","+2"],["洞察","+1"]],
    potions:[["洞察","+2"]],
    herbology:[["洞察","+1"]],
    history:[["洞察","+2"]]
  };
  return fx.concat(bonus[k]||[]);
};

function expansionEffect(a){
  const fx=(a.fx||[]).map(function(x){return x.slice();});
  const gold=fx.find(function(x){return x[0]==="加隆";});
  if(gold&&a.kind==="greenhouse")gold[1]="+"+(9+Math.floor((S.stats.knowledge||0)/25));
  if(gold&&a.kind==="potions_job")gold[1]="+"+(11+Math.floor(((S.stats.magic||0)+(S.stats.knowledge||0))/35));
  if(gold&&a.kind==="hogsmeade_job")gold[1]="+"+(15+Math.floor((S.stats.charm||0)/20));
  if(a.kind==="night"){
    const score=(S.stats.courage||0)+(S.stats.insight||0);
    const chance=Math.max(.25,Math.min(.9,.35+score/250));
    if(Math.random()<chance){
      fx.push(["洞察","+3"]);
      return {fx:fx,text:"你把脚步放得很轻。管理员的灯光从拐角扫过，你及时躲进一尊盔甲后面。等走廊重新安静下来，你发现墙缝里有一缕微弱的银色光。"};
    }
    S.warnings=(S.warnings||0)+1;
    /* 加文的大粪蛋 / 东翼密道图可以救场；否则接一段禁闭剧场 */
    if(S.items&&S.items.indexOf("大粪蛋")>=0&&window.HWCampusPeople){
      S.items.splice(S.items.indexOf("大粪蛋"),1);
      if(typeof saveGame==="function")saveGame();
      return {fx:fx,text:"洛丽丝夫人刚要叫，你捏碎一颗大粪蛋。刺鼻的黑烟炸开，你趁乱溜回了楼梯阴影里。"};
    }
    if(S.flags.eastwing_map&&Math.random()<0.5){
      return {fx:fx,text:"你想起加文画的密道残图，侧身闪进墙后的窄道。管理员的灯笼从面前扫过，什么也没发现。"};
    }
    if(window.HWCampusTheater&&typeof window.HWCampusTheater.detention==="function"){
      setTimeout(function(){window.HWCampusTheater.detention("夜游时被巡夜抓住，记了名字。")},180);
    }
    return {fx:fx.concat([["学院分","-4"]]),text:"你刚走到楼梯口，洛丽丝夫人便竖起耳朵。你匆忙躲进一间空教室，虽然没被抓个正着，但第二天还是听说学院因此被扣了分。"};
  }
  if(a.kind==="social"){
    const f=relationTarget();
    if(f&&S.relations){
      S.relations[f.id]=Math.min(100,(S.relations[f.id]||0)+4);
      fx.push([f.name,"+4"]);
      return {fx:fx,text:"你和"+f.name+"在壁炉边聊了很久。话题从今天的课程绕到家里的事，你们似乎比之前更了解彼此了。"};
    }
  }
  if(a.kind==="room_workbench"){
    S.flags.roomClockworkBench=true;
    return {fx:[["洞察","+4"],["学识","+2"]],text:"你在钟表工具台上固定铜鸟零件，按图纸校准齿轮间距。工具台还留下了可以继续使用的精密量尺。"};
  }
  if(a.kind==="room_potions"){
    S.flags.roomPotionRack=true;
    return {fx:[["学识","+3"],["魔力","+5"],["体力","+5"]],text:"你在魔药架上整理药材并完成一瓶温和的恢复药剂。配方被抄进了私人笔记，之后可以继续改良。"};
  }
  if(a.kind==="room_dummy"){
    S.flags.roomDuelingDummy=true;
    return {fx:[["胆识","+3"],["魔咒","+3"]],text:"你让决斗人偶模拟缴械、蓄力和护盾动作，反复练习先打断、再攻击弱点的节奏。"};
  }
  if(a.kind==="room"){
    S.flags.roomOfRequirement=true;
    const lines=[
      "有求必应屋随着你的需要变成一间安静的研究室。桌上摆着空白羊皮纸、旧地图和一盏不会熄灭的灯。",
      "你把近期线索铺满长桌，重新梳理它们之间的联系。某些原本毫无关联的细节，终于有了共同的方向。",
      "屋子为你准备了一处练习场。你反复尝试控制魔力的流向，直到杖尖的光稳定下来。"
    ];
    return {fx:fx,text:lines[Math.floor(Math.random()*lines.length)]};
  }
  if(a.kind==="exam"){
    const potionPenalty=S.flags&&S.flags.awake_potion_sick?10:0;
    const score=(S.stats.knowledge||0)+(S.stats.magic||0)+(S.stats.insight||0)-potionPenalty;
    if(potionPenalty){fx.push(["醒脑剂副作用","-10"]);S.flags.awake_potion_sick=false;}
    const threshold=yearNumber()*13+28;
    if(score>=threshold){
      fx.push(["学院分","+12"],["学识","+3"]);
      return {fx:fx,text:"你沉着地完成了理论与实践考核。教授在成绩单上写下了相当不错的评语，你的努力终于有了回报。"};
    }
    fx.push(["学院分","+3"]);
    return {fx:fx,text:"有几道题超出了你的准备范围。你仍然完成了考核，但也清楚地意识到，下学年需要更有计划地安排学习。"};
  }
  if(a.kind==="owl"){
    return {fx:[],text:"你拆开猫头鹰送来的信。家里问起你的近况，信纸末尾还夹着一张小小的星空剪报。你把它收进日记。"};
  }
  if(a.kind==="prefect"){
    return {fx:fx,text:"你沿着走廊巡查，提醒几名学生按时返回公共休息室。管理员对你的表现点了点头，学院也因此得到表扬。"};
  }
  const texts={
    practice:"你在空教室里反复练习基础咒语。第一次施法偏了方向，第二次击中了靶心，第三次终于稳定地停在半空。",
    study:"图书馆的时间仿佛慢了下来。你从一册古老的魔法理论中读到几个此前忽略的注释，并把它们仔细抄进笔记。",
    magic:"你在决斗俱乐部练习控制魔杖的力度。你开始理解，真正可靠的咒语不只是威力强，还要能在需要时准确停下。",
    greenhouse:"温室里潮湿而温暖。你替教授整理曼德拉草盆栽，学习辨认几种容易混淆的魔法植物，结束时领到了报酬。",
    potions_job:"你在魔药办公室清洗坩埚、核对药材标签。教授虽然严厉，但还是为你记下了一笔勤工报酬。",
    hogsmeade_job:"你在霍格莫德完成了一轮兼职。忙碌的客人、店铺里的闲谈和一小袋报酬，让这段时间过得格外充实。"
  };
  return {fx:fx,text:texts[a.kind]||a.d};
}

const oldMarkAttendance=window.markAttendance;
window.markAttendance=function(subject,status,period){
  if(period===undefined)return oldMarkAttendance(subject,status);
  const saved=S.period;
  S.period=period;
  const result=oldMarkAttendance(subject,status);
  S.period=saved;
  return result;
};

function doExpansionAction(a){
  if(!S||modalOpen||cut)return;
  if(a.free){
    if(a.kind==="owl"){openMailbox();return;}
    return;
  }
  if(periodDone()){
    showModal("时段已安排","<p class='lead'>这个时段已经被其他活动占用。你可以查看右侧行程，选择之后仍然空闲的时间。</p>");
    return;
  }
  const cost=a.duration||1;
  if(S.period+cost>5){
    showModal("时间不够","<p class='lead'>这项活动需要连续占用"+cost+"个时段，但今天剩余时间不够了。请换一项较短的活动。</p>");
    return;
  }
  const resourceCost=(a.fx||[]).reduce(function(sum,f){
    if(f[0]==="体力"||f[0]==="魔力")return sum+Math.max(0,-parseInt(f[1],10)||0);
    return sum;
  },0);
  if((a.kind==="night"||a.kind==="greenhouse"||a.kind==="potions_job"||a.kind==="hogsmeade_job")&&(S.stats.energy||0)<10){
    showModal("太疲惫了","<p class='lead'>你现在的体力不足以完成这项活动。先休息或等明天恢复一些体力吧。</p>");
    return;
  }
  if((a.kind==="practice"||a.kind==="magic"||a.kind==="room")&&(S.stats.mana||0)<5){
    showModal("魔力不足","<p class='lead'>你的魔力已经不足以支撑练习。先休息恢复一些魔力吧。</p>");
    return;
  }
  let attendanceExtra="";
  for(let k=0;k<cost;k++){
    const slot=S.period+k;
    const cls=slot<5?todayClass(slot):null;
    if(cls)attendanceExtra+=markAttendance(cls,"skip",slot);
  }
  goToPlace(a.place);
  const result=expansionEffect(a);
  applyFx(result.fx);
  addJournal(periodName(),a.n+"："+result.text);
  if(!S.done)S.done=[];
  showModal(a.n,"<p class='lead'>"+result.text+"</p>"+attendanceExtra+fxHtml(result.fx),function(){
    spendTime(cost);
    renderHUD();
    saveGame();
  });
  renderHUD();
  saveGame();
}

const oldApplyFx=window.applyFx;
window.applyFx=function(fx){
  oldApplyFx(fx);
  (fx||[]).forEach(function(f){
    const v=parseInt(String(f[1]).replace(/[^-\\d]/g,""),10);
    if(!Number.isFinite(v))return;
    if(f[0]==="魔咒")mod("magic",v);
    else if(f[0]==="胆识")mod("courage",v);
    else if(f[0]==="洞察")mod("insight",v);
    else if(f[0]==="交际")mod("charm",v);
  });
};

const oldDoAction=window.doAction;
window.doAction=function(i){
  if(!S)return oldDoAction(i);
  const acts=todaySchedule()[S.period]||[];
  const a=acts[i];
  if(a&&a.expansion){doExpansionAction(a);return;}
  return oldDoAction(i);
};

const oldSpendTime=window.spendTime;
window.spendTime=function(n){
  n=Math.max(1,Math.floor(n||1));
  const start=S.period;
  if(!S.done)S.done=[];
  for(let k=0;k<n;k++){
    const p=start+k;
    if(p<5){
      const key=S.day+"-"+p;
      if(S.done.indexOf(key)<0)S.done.push(key);
    }
  }
  S.period=Math.min(4,start+n);
  toast("日程已更新 · "+PERIODS[start].n+" 起连续占用 "+n+" 个时段");
  renderHUD();
  saveGame();
};


const oldNewDay=window.newDay;
window.newDay=function(){
  if(S){S.year=yearNumber();}
  const result=oldNewDay();
  if(S&&yearNumber()===1){
    const d=yearDay();
    if(d>=10&&!S.flags.roomOfRequirementAvailable){
      S.flags.roomOfRequirementAvailable=true;
      addJournal("有求必应屋","你开始留意八楼挂毯对面的空墙。传闻说，只有真正需要它的人，才能让那扇门出现。");
      toast("✦ 八楼挂毯附近出现新的传闻");
      saveGame();
    }
    if(d>=11&&!S.flags.year1ChristmasGiftDone){
      S.flags.year1ChristmasGiftDone=true;S.items=S.items||[];
      if(!S.items.includes("家人寄来的圣诞礼物"))S.items.push("家人寄来的圣诞礼物");
      const people=window.__hwSocialSagaTestAPI&&window.__hwSocialSagaTestAPI.characters||[];
      const close=people.map(c=>({name:c.name,value:Number(S.relations&&S.relations[c.id]||0)})).sort((a,b)=>b.value-a.value)[0];
      let note="家里寄来的包裹里有一件小礼物和一张简短的祝福卡。";
      if(close&&close.value>=45){
        const gift=close.name+"的圣诞礼物";
        if(!S.items.includes(gift))S.items.push(gift);
        note+=" 关系最亲近的"+close.name+"也悄悄准备了一份礼物。";
      }
      addJournal("圣诞节",note);toast("🎄 圣诞礼物已收到");saveGame();
    }
    if(d>=12&&!S.flags.year1MinistryWarning){
      S.flags.year1MinistryWarning=true;
      addJournal("钟楼危机","钟楼再次出现严重卡壳，指针停在十三下的刻度上。校方收到魔法部通知：若无法尽快排除危险，钟楼可能会被封闭甚至拆除。你决定在周五夜间行动，考前必须完成最后调查。");
      toast("钟楼危机升级 · 周五夜行动即将开始");saveGame();
    }
    if(d>=16&&!S.flags.year1HouseCupSeen){
      S.flags.year1HouseCupSeen=true;
      addJournal("学院杯","学年末宴会开始。四张长桌都在等待沙漏最后一次变化，教授们将公布学院杯归属。你也收到了自己的期末成绩与学年记录。");
      saveGame();
    }
  }
  if(S&&yearNumber()===2&&!S.flags.year2FameBonusApplied){
    const bonus=Math.max(0,Number(S.flags.year2FameBonus)||0);
    S.stats.fame=Math.min(100,(Number(S.stats.fame)||0)+bonus);
    S.flags.year2FameBonusApplied=true;
    if(bonus>0){addJournal("二年级开学","上一学年赢得学院杯的消息仍在校园里流传。你获得名气 +"+bonus+"，新同学开始主动认出你。");toast("二年级继承 · 名气 +"+bonus);}
    saveGame();
  }
  return result;
};
const oldRequirementChange=window.changeScene;
window.changeScene=function(id){
  if(id==="requirement"&&S&&yearNumber()===1&&!S.flags.roomOfRequirementUnlocked){
    showModal("墙后的空白","<p class='lead'>你在八楼挂毯对面来回走了几次，却没有看见任何门。也许还不到它出现的时候。</p>");
    return;
  }
  return oldRequirementChange.apply(this,arguments);
};

const oldRenderTimeBar=window.renderTimeBar;
window.renderTimeBar=function(){
  oldRenderTimeBar();
  if(!S||!$("dayTag"))return;
  if(S.flags&&S.flags.holiday){$("dayTag").textContent="暑假 · 第"+(Number(S.flags.holidayDays)||0)+"天 · 自由活动";return}
  $("dayTag").textContent=YEAR_NAMES[yearNumber()-1]+" · "+(isWeekend()?"周末自由日":WEEK[weekIndex()])+" · 第"+yearDay()+"/"+YEAR_DAYS+"天";
};

const oldRenderHUD=window.renderHUD;
HWHooks.chain("renderHUD",function(){
  oldRenderHUD();
  if(!S||!$("sideBox"))return;
  const y=yearNumber();
  const holiday=!!(S.flags&&S.flags.holiday);
  const box=document.createElement("div");
  box.className="hw-expansion-panel";
  box.innerHTML=
    "<div class='hw-exp-title'>✦ "+(holiday?"暑假 · 自由假期":YEAR_NAMES[y-1]+" · 校园生活")+"</div>"+
    "<div class='hw-exp-theme'>"+(holiday?"第二学年的主线剧情尚未更新 · 核心能力暂停成长":YEAR_THEMES[y-1])+"</div>"+
    "<div class='hw-exp-row'><span>"+(holiday?"假期天数":"学年进度")+"</span><b>"+(holiday?((Number(S.flags.holidayDays)||0)+" 天"):(yearDay()+" / "+YEAR_DAYS+" 天"))+"</b></div>"+
    "<div class='hw-exp-track'><i style='width:"+(holiday?100:(yearDay()/YEAR_DAYS*100))+"%'></i></div>"+
    "<div class='hw-exp-buttons'><button onclick='openMailbox()'>✉ 猫头鹰信箱</button><button onclick='openMirror()'>◇ 双向魔镜</button></div>"+
    "<div class='hw-exp-small'>"+(S.flags.prefect?"♜ 级长身份已解锁":(y>=5?"成绩达标后可申请级长":"五年级起可竞争级长"))+" · "+(S.flags.roomOfRequirement?"有求必应屋已探索":(y>=1?"八楼挂毯处寻找秘密门":"尚未开放秘密基地"))+"</div>"+(S.origin?"<div class='hw-exp-small'>血统："+S.origin.bloodline+" · 家境："+S.origin.family+" · 天赋："+S.origin.talent+"</div>":"");
  $("sideBox").appendChild(box);
},"sevenYearHUD");

window.openMailbox=function(){
  const messages=[
    "家里来信：希望你在学校照顾好自己。别忘了按时吃饭，也别总熬夜。",
    "一位同学托猫头鹰送来便条：最近城堡里的画像似乎总在谈论同一段旋律。",
    "一张没有署名的羊皮纸：如果你在夜里听见钟楼响了六下，不要立刻去看时间。",
    "家里寄来一小包点心。纸条上写着：和朋友分着吃，别一个人藏起来。"
  ];
  const line=messages[(Math.max(0,S.day-1)+Math.floor(S.day/3))%messages.length];
  showModal("猫头鹰信箱","<p class='lead'>"+line+"</p><p class='small' style='margin-top:12px'>你可以在清晨查看信件；部分重要人物事件也会通过信件开启。</p>");
  S.flags.mailRead=true;saveGame();
};

window.openMirror=function(){
  const text=S.flags.mirrorOpened?
    "镜面泛起一圈涟漪。你能看见自己身后的房间，却没有其他人的影子。它似乎还需要更强的魔法才能稳定连接。":
    "你擦拭镜框，镜面短暂地亮了起来。一个模糊的影子似乎想说些什么，但声音被一阵杂音吞没。你把这件事记在日记里。";
  S.flags.mirrorOpened=true;
  addJournal("双向魔镜",text);
  showModal("双向魔镜","<p class='lead'>"+text+"</p><p class='small' style='margin-top:12px'>后续将用于和重要角色远程联络、接收委托与推进关系事件。</p>");
  saveGame();
};

const CORE_STAT_KEYS=["magic","knowledge","insight","charm","courage","fame"];
/* 进入暑假：年份停在二年级之前的假期，冻结五维成长上限，避免剧情未实装时刷满属性 */
function enterHoliday(){
  if(!S||S.flags.holiday)return;
  S.flags.holiday=true;
  S.flags.holidayStatCaps={};
  CORE_STAT_KEYS.forEach(function(k){S.flags.holidayStatCaps[k]=Number(S.stats[k])||0});
  S.flags.holidayDays=0;
  addJournal("暑假","第一学年已经结束。第二学年的主线剧情尚未更新，你进入了一段自由而漫长的暑假。可以自由走动、探访小镇、翻阅日记与图鉴，但核心能力暂不再成长。");
  saveGame();
}
window.enterHoliday=enterHoliday;
/* 暑假的一天：只推进假期天数，不推进学年。由最外层 checkEnding 优先调用，绕开所有学年 gate。 */
function holidaySleep(){
  if(!S||!S.flags||!S.flags.holiday)return;
  const dayN=(Number(S.flags.holidayDays)||0)+1;
  S.flags.holidayDays=dayN;
  S.period=0;mod("energy",55);mod("mana",35);saveGame();
  showModal("暑假 · 第"+dayN+"天","<p class='lead'>喧闹的第一学年已经远去。你在霍格沃茨与霍格莫德之间度过一个自由而漫长的夏天。</p>"+
    "<p class='small'><b>第二学年的主线剧情尚未更新</b>。目前可以在城堡各处走动、逛店铺、整理日记与卡牌图鉴、和伙伴闲聊；核心能力在假期中暂停成长，等新剧情开放后会继续。</p>"+
    "<p class='small' style='margin-top:8px'>想继续休息就按「继续」，迎接暑假的下一天。</p>",function(){renderHUD();saveGame()});
}
window.holidaySleep=holidaySleep;
const oldCheckEnding=window.checkEnding;
window.checkEnding=function(next){
  checkStory();
  // 暑假循环：不再推进学年，也不触发毕业，只允许自由活动并持续提醒主线未更新。
  if(S.flags&&S.flags.holiday){holidaySleep();return}
  // 已完成毕业结局后不再推进到第八学年或重复触发毕业流程。
  if(S.flags&&S.flags.graduated){
    showModal("毕业后的日记","<p class='lead'>七年的校园生活已经画上句点。你可以继续翻阅日记、人物羁绊与星穹调查记录，回味一路走来的选择。</p>");
    return;
  }
  if(S.day>=TOTAL_DAYS){
    showModal("毕业典礼","<p class='lead'>七年的课程、考试、朋友与秘密，都在这一刻汇聚。礼堂的烛火映在高高的天花板上，你终于走到了霍格沃茨生活的终点。<br><br><b>毕业并不意味着故事结束。真正重要的，是你决定带着这些经历走向哪里。</b></p><p class='small'>六枚创始人信物与星穹核心的最终抉择已经写进你的档案；带走的不是成绩单，而是这一路做出的选择。</p>",function(){
      S.flags.graduated=true;
      S.flags.endingSeen=true;
      saveGame();
      renderHUD();
    });
    return;
  }
  if(S.day%YEAR_DAYS===0){
    const completed=yearNumber();
    const rec={year:completed,knowledge:S.stats.knowledge||0,magic:S.stats.magic||0,insight:S.stats.insight||0,points:S.stats.points||0,examGrades:completed===1?(S.flags.year1ExamGrades||{}):{},houseCupWinner:completed===1?(S.flags.year1HouseCupWinner||""):"",fameBonus:completed===1?(S.flags.year2FameBonus||0):0};
    S.yearRecords=S.yearRecords||[];
    if(!S.yearRecords.some(function(x){return x.year===completed;}))S.yearRecords.push(rec);
    const title=YEAR_NAMES[completed-1]+" · 学年结束";
    const grades=rec.examGrades||{};
    const gradeText=Object.keys(grades).length?Object.keys(grades).map(function(k){return k+" "+grades[k]}).join(" · "):"考试成绩已记入学年档案";
    const people=completed===1&&window.__hwSocialSagaTestAPI?window.__hwSocialSagaTestAPI.characters:[];
    const bonds=people.map(function(c){return{name:c.name,value:Number(S.relations&&S.relations[c.id]||0)}}).sort(function(a,b){return b.value-a.value}).slice(0,3);
    const bondText=bonds.length?bonds.map(function(x){return x.name+"（"+x.value+"）"}).join("、"):"伙伴关系记录已保存";
    const houseWinner=rec.houseCupWinner||"";
    const houseNames={gryffindor:"格兰芬多",slytherin:"斯莱特林",ravenclaw:"拉文克劳",hufflepuff:"赫奇帕奇"};
    const hasLionKey=(S.flags.relics||[]).includes("狮心铜钥");
    const relicJourney=hasLionKey?"与第一枚信物【狮心铜钥】一同踏上归途。":"星穹主线B线尚未取得狮心铜钥，未完成的调查会保留到后续继续。";
    const holidayNotice="<p class='lead'><b>第二学年的主线剧情尚未更新。</b>完成结算后你将进入一段自由的暑假：可以走动、逛店、翻看日记与图鉴，但核心能力会暂时停止成长，等新剧情开放后再继续。</p>";
    const firstYearSummary=completed===1?
      "<div class='rule'></div><p class='lead'><b>期末成绩：</b>"+gradeText+"</p><p class='lead'><b>学院杯：</b>"+(houseNames[houseWinner]||"本届获胜学院")+"</p><p class='small'><b>本学年最亲近的伙伴：</b>"+bondText+"</p><p class='lead'>返程列车已经停在站台。你与伙伴们交换最后的约定，带着成绩、羁绊、物品"+relicJourney+"</p><p class='small'>存档会完整继承；"+(rec.fameBonus?"学院杯冠军名气加成 +"+rec.fameBonus+" 已记录。":"本学年的选择与人际关系已记录。")+"</p>"+holidayNotice:"";
    const body="<p class='lead'>你完成了这一学年的课程与考核。"+YEAR_THEMES[completed-1]+"。</p>"+
      "<p class='lead'>学识 "+rec.knowledge+" · 魔咒 "+rec.magic+" · 洞察 "+rec.insight+" · 学院分 "+rec.points+"</p>"+
      firstYearSummary+(completed===1?"":"<p class='small'>下学年将开放新的课程、地点与校园活动。继续前进，迎接新的学年吧。</p>");
    showModal(title,body,function(){
      if(S&&completed===1){
        S.flags.year1Completed=true;S.flags.year1ReturnTrainSeen=true;
        addJournal("返程列车","第一学年结束。期末成绩、学院杯结果、伙伴羁绊与物品均已写入存档。"+relicJourney+"列车驶离站台。");
        enterHoliday();
        renderHUD();
        return;
      }
      next();
      if(S){S.year=yearNumber();addJournal("学年记录","完成"+title+"，开始"+YEAR_NAMES[yearNumber()-1]+"。");saveGame();}
    });
    return;
  }
  next();
};

const style=document.createElement("style");
style.textContent=
".hw-expansion-panel{margin-top:14px;padding:12px;border:1px solid rgba(201,162,39,.28);background:linear-gradient(145deg,rgba(201,162,39,.08),rgba(10,15,28,.35));border-radius:5px}"+
".hw-exp-title{font-size:11px;letter-spacing:2px;color:#d7b85e;margin-bottom:5px}"+
".hw-exp-theme{font-size:10px;line-height:1.6;color:#b7ab8d;margin-bottom:9px}"+
".hw-exp-row{display:flex;justify-content:space-between;color:#a99d7f;font-size:10px;margin-bottom:5px}"+
".hw-exp-row b{color:#e7d6ad;font-weight:normal}"+
".hw-exp-track{height:4px;background:rgba(255,255,255,.08);border-radius:4px;overflow:hidden;margin-bottom:10px}"+
".hw-exp-track i{display:block;height:100%;background:linear-gradient(90deg,#8d6729,#e0c06b)}"+
".hw-exp-buttons{display:grid;grid-template-columns:1fr 1fr;gap:6px}"+
".hw-exp-buttons button{font:11px Georgia,serif;padding:7px 4px;color:#ead9b1;background:rgba(201,162,39,.1);border:1px solid rgba(201,162,39,.35);border-radius:3px;cursor:pointer}"+
".hw-exp-buttons button:hover{background:rgba(201,162,39,.22)}"+
".hw-exp-small{font-size:9px;line-height:1.6;color:#8f876e;margin-top:8px}";
document.head.appendChild(style);

const oldRenderActions=window.renderActions;
window.renderActions=function(){
  oldRenderActions();
  const cards=$("actCards");
  if(!cards)return;
  cards.querySelectorAll(".acard").forEach(function(card){
    const desc=card.querySelector(".ad");
    if(desc&&desc.textContent.indexOf("占用")>=0)card.style.borderColor="rgba(201,162,39,.7)";
  });
};

document.addEventListener("DOMContentLoaded",function(){
  if(S){
    S.year=yearNumber();
    renderHUD();
  }
});
})();