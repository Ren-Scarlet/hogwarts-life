/* Hogwarts Life · core-gameplay.js */
"use strict";
function buyShop(shop){
  const keeper=(kind)=>typeof window.HWKeeperStrip==="function"?window.HWKeeperStrip(kind):"";
  if(shop==="gringotts"){
    if(S.flags.bank){showModal("古灵阁",keeper("gringotts")+`<p class="lead">“${escHtml(S.name)} ${S.gender==="女"?"小姐":S.gender==="男"?"先生":"同学"}，你的金库已经取空了，要省着点花啊。”</p>`);return}
    const homeGold=Math.max(1,Number(S.origin&&S.origin.bankBalance)||75);
    /* 入学最低保障：魔杖10+长袍15+课本20=45。家境再拮据也保证买得起这三样，
       差额由霍格沃茨入学基金垫付；富余家庭仍按原存款发放，家境差异保留在余钱上。 */
    const SETUP_MIN=45,aid=Math.max(0,SETUP_MIN-homeGold),deposit=homeGold+aid;
    S.flags.bank=true;S.gold+=deposit;S.items.push("家中小金库");
    const aidLine=aid>0?`<p class="small">你家境拮据，家中只存了 ${homeGold} 加隆。妖精核对账册后补了一句：“霍格沃茨有入学基金，垫上差额 <em style='color:var(--gold)'>${aid} 加隆</em>，正好够魔杖、长袍和课本——后面的日子就得靠你自己省着过了。”</p>`:"";
    showModal("古灵阁巫师银行",keeper("gringotts")+`<p class="lead">妖精职员推来一箱金币。“这是你家中为入学准备的储蓄——<em style='color:var(--gold)'>${homeGold} 加隆</em>。”</p>${aidLine}<p class="small">合计到手 ${deposit} 加隆，记得精打细算。</p>${fxHtml([["加隆","+"+deposit]])}`);
    addJournal("对角巷","在古灵阁取出家庭存款 "+homeGold+" 加隆"+(aid>0?"，另由入学基金垫付 "+aid+" 加隆":"")+"。");renderHUD();saveGame();return;
  }
  if(shop==="ollivander"){
    if(S.wand){showModal("奥利凡德魔杖店",keeper("ollivanders")+`<p class="lead">“你的魔杖已经选定了你，${escHtml(S.name)}。好好待它。”</p>`);return}
    if(!S.flags.bank){showModal("奥利凡德魔杖店",keeper("ollivanders")+`<p class="lead">“哦，你还没有钱吗？先去街那头的古灵阁取些加隆吧。”</p>`);return}
    const w=matchedWand();
    let html=`<p class="lead">“魔杖会选择它的主人。”奥利凡德先生看过你的手掌与施法反应，又听你谈起自己的天赋。</p><p>他从架上取下一根魔杖，轻轻递给你：<b>${w.name}</b>。</p><p class="small">${w.desc}</p><p class="small">这不是供你挑选的一排商品，而是与你的出身、天赋和五项能力相呼应的唯一匹配。</p><button class="choice" onclick='chooseWand("${w.id}")'>接受这根魔杖（10 加隆）</button>`;
    showModal("奥利凡德 · 魔杖匹配",html,null,true);return;
  }
  if(shop==="malkin"){
    if(S.robe){showModal("摩金夫人长袍店",keeper("malkin")+`<p class="lead">“你的长袍已经做好了，穿着合身吗？”</p>`);return}
    if(!S.flags.bank){showModal("摩金夫人长袍店",keeper("malkin")+`<p class="lead">“先去取钱吧，孩子，这里可不赊账。”</p>`);return}
    showModal("摩金夫人长袍店",keeper("malkin")+`<p class="lead">摩金夫人拿软尺绕着你量了一圈。“霍格沃茨的礼服长袍，镶边按你未来的学院配色——不过那要等分院之后啦。”</p><p class='small'>一套长袍 · 15 加隆</p><button class='choice' onclick='buyRobe()'>买下长袍（15 加隆）</button>`);return;
  }
  if(shop==="flourish"){
    if(S.books){showModal("丽痕书店",keeper("flourish")+`<p class="lead">“课本都在这儿了，别忘了一年级的《魔法药剂与药水》。”</p>`);return}
    if(!S.flags.bank){showModal("丽痕书店",keeper("flourish")+`<p class="lead">“没钱可买不走这些书，孩子。”</p>`);return}
    showModal("丽痕书店",keeper("flourish")+`<p class="lead">书架高得快要碰到天花板。店员抱来一摞书：《魔法史》《变形术指南》《魔法药剂与药水》……空气中全是油墨和旧纸的味道。</p><p class='small'>一年级课本套装 · 20 加隆</p><button class='choice' onclick='buyBooks()'>买下课本套装（20 加隆）</button>`);return;
  }
  if(shop==="pet"){
    if(S.pet){showModal("神奇动物商店",`<p class="lead">“你的${S.pet==="owl"?"雪枭":S.pet==="cat"?"姜黄猫":"蟾蜍"}已经等在笼子里了。”</p>`);return}
    let html="<p class='lead'>笼子里传来各种声响。你会带哪一个上车？</p>";
    PETS.forEach(p=>{html+=`<button class='choice' onclick='choosePet("${p.id}")'>${p.name} · ${p.price} 加隆 <span class='small'>— ${p.desc}</span></button>`});
    showModal("神奇动物商店",html,null,true);return;
  }
}
function buyRobe(){if(S.gold<15){toast("加隆不够");return}S.gold-=15;S.robe=true;S.items.push("礼服长袍");addJournal("对角巷","在摩金夫人那里定做了一套长袍。");closeModal();toast("长袍已备好")}
function buyBooks(){if(S.gold<20){toast("加隆不够");return}S.gold-=20;S.books=true;S.items.push("一年级课本套装");addJournal("对角巷","在丽痕书店买齐了课本。");closeModal();toast("课本已备好")}
function chooseWand(id){if(S.gold<10){toast("加隆不够");return}S.gold-=10;S.wand=id;const w=(window.HWCharacter?window.HWCharacter.wands:WANDS).find(x=>x.id===id);S.wandCore=w&&w.coreId;for(const k in w.fx)mod(k,w.fx[k]);S.items.push(w.name);
  showModal("魔杖选择了你",`<p class="lead">你握住${w.name}的一瞬，指尖涌起一阵温暖的刺痛。奥利凡德先生笑了：“果然如此。这根魔杖会跟着你很久，${escHtml(S.name)}。”</p>${fxHtml(Object.keys(w.fx).map(k=>[({energy:"体力",mana:"魔力",magic:"魔咒",knowledge:"学识",insight:"洞察",charm:"魅力",courage:"勇气"})[k],"+"+w.fx[k]]))}`);
  addJournal("对角巷","奥利凡德的魔杖选择了我："+w.name+"。");renderHUD();saveGame()}
/* 剧情卡专用：在剧情选择结算里真实发魔杖，不再靠柜台额外按钮。
   返回匹配到的魔杖；已持有则直接返回 null，避免重复扣钱/重复入包。 */
function grantWandForStory(){
  if(S&&S.wand)return null;
  const w=matchedWand();if(!w)return null;
  if(S.gold>=10)S.gold-=10;
  S.wand=w.id;S.wandCore=w.coreId;
  for(const k in w.fx)mod(k,w.fx[k]);
  S.items=S.items||[];S.items.push(w.name);
  S.flags=S.flags||{};S.flags.lastWandName=w.name;
  addJournal("对角巷","奥利凡德的魔杖选择了我："+w.name+"。");
  return w;
}
window.HWGrantWand=grantWandForStory;
const PET_PICK_TEXT={
  owl:`你停在店角最高那只镀银笼子前——里面一只通体雪白、黑亮眼珠正警觉歪头审视你的雪枭立刻“呼”地抖开蓬松白羽，用钩爪轻轻敲了敲铁栏杆，拿喙极轻地叼了叼你伸过去的食指指尖，温顺却又透着一股高傲的机灵劲儿。店老板笑着帮着提下笼子：“好眼光，这小家伙可挑剔着呢，刚才好几个高年级伸手都被它啄了，偏偏认准你——拿去吧，往后送信绝对快人一步！”`,
  cat:`一只蜷在柜台软垫上打盹的毛茸茸小猫猛地睁开一对亮晶晶的大眼睛，一跃跳上桌面，“喵呜”一声用温热的毛脑袋一个劲往你袖口里钻，大尾巴竖得直直的，踩着猫步就爬上了你的胳膊肘。店主乐呵呵替你装进软垫藤篮：“这小东西最粘人，夜里还会替主人暖被窝、抓在寝室乱窜的小蜘蛛呢——小心别让它在魔法课上跳上讲台捣乱！”`,
  toad:`木盆边缘一只圆滚滚、皮肤泛着湿润青褐光泽的蟾蜍正瞪着金色圆眼睛“咕呱”叫了一声，冷不丁往你摊开的掌心狠狠一跳，冰凉滑腻却老老实实地趴在手心里不动了。店主赶紧递过来一只透气小竹筐和半袋干苍蝇干：“哈！虽然现在时兴带猫头鹰和猫，可传统巫师都爱养只老实乖巧的蟾蜍镇书桌——千万看紧笼扣，省得坐火车时候蹦出去满过道抓！”`
};
function choosePet(id){const p=PETS.find(x=>x.id===id);if(S.gold<p.price){toast("加隆不够");return}S.gold-=p.price;S.pet=id;S.items.push(p.name);
  showModal("新的伙伴",`<p class="lead">${PET_PICK_TEXT[id]||"你把它抱在怀里。从现在起，它就是你入学行装的一部分了——也会是你在城堡里第一个真正意义上的朋友。"}</p>`);
  addJournal("对角巷","我买了一只"+p.name+"作为宠物。");renderHUD();saveGame()}

function startSorting(){quizStep=0;quizScore={gryffindor:0,slytherin:0,ravenclaw:0,hufflepuff:0};renderSort()}
function renderSort(){
  if(quizStep>=QUIZ.length){
    const h=Object.keys(quizScore).reduce((a,b)=>quizScore[a]>=quizScore[b]?a:b);
    const H=HOUSES[h];
    const html=`<p class="lead">帽子已经看见你的选择与潜质。它最推荐你加入 <b style="color:${H.color}">${H.name}</b>。</p><p class="small">${H.desc}</p><button class="choice" onclick='acceptSorting("${h}")'>接受分院帽的推荐</button><button class="choice" onclick='challengeSorting("${h}")'>我想为自己争取另一所学院</button><p class="small">你可以尊重帽子的判断，也可以用自己的意志说服它。</p>`;
    showModal("分院帽 · 最终判断",html,null,true);
    return;
  }
  const q=QUIZ[quizStep];let html=`<p class="small">分院帽正在端详你 · 第 ${quizStep+1} / ${QUIZ.length} 题</p><p class="lead" style="margin:10px 0 16px">${q.q}</p>`;
  q.o.forEach((o,i)=>{html+=`<button class='choice' onclick='sortAnswer(${i})'>${String.fromCharCode(65+i)}. ${o[0]}</button>`});
  showModal("分院帽",html,null,true);
}
function finishSorting(h,success,attempted){
  S.house=h;applyTheme();const H=HOUSES[h];
  S.flags=S.flags||{};S.flags.sortingArgumentAttempted=!!attempted;S.flags.sortingPersuasionPassed=!!success;
  const note=success?"你没有接受最初的推荐，而是清楚地说出了自己想成为怎样的人。分院帽沉默片刻，最终尊重了你的选择。":attempted?"你努力说服分院帽，但它仍认为"+H.name+"最适合你。它提醒你，勇气也包括接受自己的长处。":`分院帽在黑暗里压低声音嘀咕了两句，帽尖仿佛思索着微微挑了一挑：“喔……看得再明白不过了，这股性子跟那张长桌再般配不过！我就把你分去——”你没有犹豫，在心底坦然应下了帽子的判断。帽子满意地哼笑了一声，下一秒，帽檐那道打满补丁的大裂口朝整个礼堂震耳欲聋地大喊出声：「${H.name}！」斯图尔特教授微笑着伸手替你掀开沉重的巫师帽。耀眼的烛光瞬间重新涌进眼帘——属于${H.name}的那张长桌骤然爆出排山倒海的拍桌子声、口哨声和欢呼！学长姐们纷纷在长椅上挤出一大片空位冲你使劲招手。你顶着微热的心跳小跑过去坐下，几名热情的同院新生立刻伸过手来跟你握手庆贺，热乎乎的苹果香和欢笑声一下子把你彻底拥进了霍格沃茨里。`;
  showModal("分院仪式",`<p class="lead">帽子在你头顶停了很久。“嗯……我看到了你的心地，也看到了你的锋芒。”</p><p>${note}</p><p class="center" style="font-size:22px;color:${H.color};margin-top:12px">${H.name}</p><p class="small center">${H.desc}</p><p class="small center" style="margin-top:10px;opacity:.7">从现在起，这张长桌就是你的位置。</p><p class="small center" style="margin-top:8px;opacity:.6">分院只决定你属于哪里。真正的咒语，要等皮克林教授在魔咒课上亲口教你——现在你的咒语书还是空的。</p>`,()=>{
    /* 落座到本学院的长桌，不再固定 x=620（那是拉文克劳的蓝桌） */
    S.chapter=3;S.px=(HOUSES[h]||{}).seatX||480;S.py=470;
    /* 分院不授予咒语：五个基础咒式要等第一堂魔咒学课达标才解锁 */
    addJournal("开学宴","分院帽把我分到了"+H.name+"。"+note);
    renderHUD();saveGame();
  });
}
function acceptSorting(h){finishSorting(h,false,false)}
function challengeSorting(recommended){
  const html=`<p class="lead">你想让帽子考虑另一种可能。选择你真正向往的学院；说服检定会参考你的交际、胆识与洞察。</p>`+Object.keys(HOUSES).map(h=>`<button class="choice" onclick='argueSorting("${h}","${recommended}")'>${HOUSES[h].name} · ${HOUSES[h].desc}</button>`).join("");
  showModal("分院帽 · 争取自己的选择",html,null,true);
}
function argueSorting(chosen,recommended){
  if(chosen===recommended){finishSorting(chosen,false,false);return}
  const score=(S.stats.charm||0)+(S.stats.courage||0)+(S.stats.insight||0);
  const roll=Math.floor(Math.random()*10)+1;
  const success=score+roll>=38;
  S.flags=S.flags||{};S.flags.sortingArgumentScore=score+roll;
  finishSorting(success?chosen:recommended,success,true);
}
function sortAnswer(i){quizScore[QUIZ[quizStep].o[i][1]]+=2;quizStep++;renderSort()}

function spendOrBlock(){
  if(periodDone()){showModal("这个时段已经过去了",`<p class="lead">${periodName()}已经做过事了。<br>从下方日程选择下一件，或回宿舍睡觉迎接明天。</p>`);return false}
  if(S.period>=PERIODS.length-1){showModal("今天已经很晚了",`<p class="lead">五个时段都过去了。回宿舍睡一觉，明天继续吧。</p>`);return false}return true}

/* ===== 日程行动：先按真实路线抵达地点，再做这件事，然后推进时段 ===== */
function doAction(i){
  /* 自愈：状态标记与视觉遮罩不一致时（过场/弹窗已不在但标记残留），自动清理，
     避免"所有日程按钮都点不动"却没有任何提示。正常过场/弹窗仍会被下面的守卫拦截。 */
  try{
    const cutWrap=$("cutWrap"),modalBg=$("modalBg");
    if(cut&&cutWrap&&!cutWrap.classList.contains("on")){cut=null;if(typeof clearInterval==="function")clearInterval(cutTimer)}
    if(modalOpen&&modalBg&&!modalBg.classList.contains("on")){modalOpen=false;modalLocked=false;modalCb=null}
  }catch(e){HWSoft.warn("core-gameplay",e)}
  if(modalOpen||cut)return;
  const a=todaySchedule()[S.period][i];if(!a)return;
  if(periodDone()&&a.id!=="sleep"){showModal("这个时段已经过去了",`<p class="lead">${periodName()}已经做过了。选择下方下一件日程吧。</p>`);return}
  const rp=route(S.scene,a.place);
  const go=()=>{
    if(a.place!==S.scene)changeScene(a.place,true);
    if(a.id==="train"||a.id==="we_quidditch"){startQuidditch(a);return}
    /* 上课时段：记录出勤或跷课 */
    let extra="";
    const cls=todayClass(S.period);
    if(cls&&(a.required||a.skip))extra=markAttendance(cls,a.required?"present":"skip");
    if(a.id==="class_potions"){startPotion(a,extra);return}
    if(a.required&&a.subject&&a.subject!=="potions"){startSchoolGame(a,extra);return}
    if(a.battle){startBattle(a.enemyKind||(a.id==="we_duel2"?"club2":"club"),a);return}
    if(a.id==="sleep"){
      /* 睡前剧情必须先演完再推进天数：静默进宿舍不会触发场景订阅，
         若先 sleep() 把 day 从 2 推到 3，夜聊卡的 dayMax:2 窗口就永远错过。
         有待播卡时先弹卡，由卡片结算回调 doSleep()。 */
      if(typeof window.HWBedtimeGate==="function"&&window.HWBedtimeGate()){
        addJournal(periodName(),"睡觉："+ACTION_TEXT.sleep);return;
      }
      addJournal(periodName(),"睡觉："+ACTION_TEXT.sleep);
      sleep();renderHUD();saveGame();return;
    }
    completeAction(a,{extra:extra});
  };
  if(rp&&rp.length>1){
    toast("前往 "+SCENES[a.place].name+" · "+rp.slice(1).map(id=>SCENES[id].name).join(" → "));
    rp.slice(1).forEach(id=>changeScene(id,true));
    go();
  }else go();
}
/* 统一结算一次行动（小游戏/战斗也会调用） */
function completeAction(a,opts){
  opts=opts||{};
  applyFx(a.fx);if(opts.fx)applyFx(opts.fx);
  /* 支线永久加成（如「永久密道」「速记羽毛笔」）：必须和 perkText 一致，并且显示在结算面板里 */
  const perkFx=(window.HWQuestPerks&&typeof window.HWQuestPerks.actionBonus==="function")?window.HWQuestPerks.actionBonus(a.id):[];
  if(perkFx.length)applyFx(perkFx);
  const fx=a.fx.concat(opts.fx||[],perkFx);
  const t=(opts.text||ACTION_TEXT[a.id]||a.d)+(opts.extra||"");
  addJournal(periodName(),a.n+"："+String(t).replace(/<[^>]+>/g,""));
  if(!S.done)S.done=[];S.done.push(S.day+"-"+S.period);S.nextGoal="";
  if(opts.silent){spendTime();renderHUD();saveGame();return}
  showModal(a.n,`<p class="lead">${t}</p>${fxHtml(fx)}`,()=>{spendTime();renderHUD()});
  renderHUD();saveGame();
}
function markAttendance(subject,status){
  if(!S.attendance)S.attendance={};
  S.attendance[S.day+"-"+S.period]={subject:subject,status:status};
  if(status==="present"){
    mod("points",5);S.subjects[subject]=(S.subjects[subject]||0)+1;
    return "<br><br><span class='small' style='color:#3a7a4a'>✓ 出勤已记入名册 · 学院分 +5</span>";
  }
  S.warnings=(S.warnings||0)+1;mod("points",-5);
  let extra="<br><br><b style='color:#a03228'>你缺席了"+SUBJECTS[subject].name+"。教授在名册上记了一笔 · 学院分 -5</b>";
  addJournal("旷课","我缺席了"+SUBJECTS[subject].name+"，"+CLASS_MASTER[subject]+"教授记了我的名字。");
  if(S.warnings===3){mod("points",-10);extra+="<br><br><b style='color:#a03228'>这已经是第三次了。院长助理在走廊叫住你，说明天要去办公室谈话。</b>";S.flags.headTalk=true}
  return extra;
}
/* 效果标签 → 真实属性键。交际与魅力同为 charm（界面统一显示「交际」），勇气与胆识同为 courage。
   任何写进 fx 的标签都必须在这里登记，否则文本承诺会静默失效。 */
const FX_LABEL_MAP={"体力":"energy","魔力":"mana","魔咒":"magic","学识":"knowledge","洞察":"insight","魅力":"charm","交际":"charm","勇气":"courage","胆识":"courage","名气":"fame","加隆":"gold","学院分":"points"};
/* 只写在 fx 里给玩家看、不参与结算的说明性标签 */
const FX_DISPLAY_ONLY={"醒脑剂副作用":1,"好感":1};
function applyFx(fx){(fx||[]).forEach(f=>{if(!f)return;const label=f[0],raw=String(f[1]);const k=FX_LABEL_MAP[label];const v=parseInt(raw.replace(/[^-\d]/g,""));if(isNaN(v))return;if(k==="gold")S.gold=Math.max(0,S.gold+v);else if(k)mod(k,v);else if(!FX_DISPLAY_ONLY[label]&&!/[\u4e00-\u9fa5]/.test(raw)){try{if(window.HWSoft&&HWSoft.warn)HWSoft.warn("applyFx","未登记的效果标签「"+label+"」，文本承诺不会生效");else console.warn("[applyFx] 未登记的效果标签「"+label+"」")}catch(e){}}})}
const ACTION_TEXT={
 breakfast:"银盘里凭空堆满了烤牛肉、约克郡布丁和南瓜汁。你和新认识的同学边吃边聊，把早晨吃得很饱。",
 morningwalk:"喷泉的水珠溅在手背上，凉丝丝的。几个高年级从你身边走过，长袍下摆扫过石板路。",
 earlystudy:"格雷女士还没来。你挑了靠窗的位置，就着晨光把昨天的笔记重新看了一遍。",
 class_charms:"皮克林教授踮着脚演示了一个让羽毛飞起来的咒语。你跟着念了三遍，羽毛终于颤巍巍地浮了起来。",
 class_potions:"坩埚里的药水从浑浊慢慢变得清澈。克罗夫特教授走过来瞥了一眼，破天荒地点了下头。",
 class_defense:"你举起魔杖喊出咒语，红光从杖尖弹出，在空中凝成一道屏障。这一刻你真的觉得自己像个巫师。",
 class_trans:"斯图尔特教授把一只玻璃杯变成了一只猪。轮到你时，你至少让它长出了一条尾巴。",
 study:"图书馆安静得能听见羽毛笔划过羊皮纸的声音。你在书架间转了三圈，最后抱着五本书坐下。",
 train:"扫帚在风里发抖。你俯身冲刺，抓住飞贼的一瞬间，整个球场都在欢呼。",
 explore:"楼梯在你脚下忽然转了个方向。你扶住墙，等它停下来——在霍格沃茨，迷路是家常便饭。",
 forest:"月光透过枝叶洒在小径上。林子深处传来低沉的呜咽，你握紧魔杖，决定不再往里走。",
 dinner:"银盘里凭空出现了热腾腾的食物。你坐在自己的学院长桌旁，听人们谈论着明天的课。",
 social:"你把行李箱靠在扶手椅边，和伙伴们挤在壁炉前说笑。炉火把每个人的脸都照得暖洋洋的。",
 courtyard:"夕阳把彩色玻璃窗的影子投在草地上。你坐在喷泉边，看光线一点点变成金色。",
 nightstudy:"图书馆的蜡烛一支支熄灭。你借着最后一点光，把今天的笔记补完。",
 fireside:"你陷进扶手椅里，火光在长袍上跳动。没有人说话，只有木柴的噼啪声。",
 sleep:"你钻进四柱床，帷幔隔绝了外面的烛光。窗外猫头鹰掠过，城堡慢慢安静下来。"
};
Object.assign(ACTION_TEXT,{
 class_herb:"温室里闷热潮湿。你给一盆会咬人的植物换土，它试图咬你的手套，被斯普劳特教授轻轻拍了一下。",
 class_hist:"莫斯教授走进教室，用平稳得能催眠的声音讲一六一二年的妖精叛乱。你努力睁着眼睛记笔记。",
 skip_study:"你没去上课，在图书馆靠窗坐下。翻开书时，远处教室传来同学们齐声念咒的声音，你有点走神。",
 skip_walk:"你逃了课，在庭院喷泉边坐了一整个时段。水声很好听，但心里总惦记着没点到的名。",
 skip_train:"你抱着扫帚溜去球场。风很痛快，只是飞过教室窗口时，你看见了教授站在讲台前的影子。",
 we_liein:"没有早课的早晨，你一直睡到阳光爬上被角。帷幔外有人轻手轻脚地起床，没人叫你。",
 we_owl:"门厅里挤满了等信的学生。一只灰斑猫头鹰落在你手腕上，带来家里捎的几枚加隆和一小包糖。",
 we_market:"高年级在拱廊下摆开毯子交换巧克力蛙卡片。你用一张重复的换到了一张没见过的。",
 we_hogsmeade:"沿着吊桥走出城堡，雪在靴子下咯吱作响。村子里飘着黄油啤酒和烤栗子的味道——这是属于周末的自由。",
 we_duel:"决斗台上，对面的高年级朝你欠了欠身。魔杖举起的那一刻，围观的人安静下来。",
 we_quidditch:"你压低重心追着金色飞贼掠过球门柱。看台上整片人都站了起来，欢呼声几乎盖过耳边的风。",
 we_butterbeer:"黄油啤酒烫得刚好，泡沫沾在上唇。邻桌几个高年级压低声音聊着城堡里一间会消失的教室。",
 we_duel2:"你又站上了决斗台。这一次，你想起上次被打飞的魔杖，握杖的手稳了一些。",
 we_forest:"周末的白天，禁林没那么吓人。你沿着小径往里走了一段，在树根下发现几枚发亮的蘑菇。",
 we_friends:"壁炉边挤了五六个人，有人弹起了走调的曲子。你靠着扶手椅，什么都不想做，也什么都不想。",
 we_dinner:"周末的晚餐比平时热闹，长桌上摆着南瓜馅饼。有人把一盘糖浆馅饼推到你面前。",
 we_sunset:"黑湖被夕阳染成金色，巨大的乌贼在远处浮了一下又沉下去。你靠着栏杆看了很久。",
 we_letter:"你把这一周写进信里：课、朋友、一场决斗、还有那间据说会消失的教室。写完时天已经黑了。"
});

/* ===================== 魔药课 · 调制小游戏 ===================== */
const POTIONS=[
 {name:"清醒剂",color:"#8fd0a8",steps:[
  {q:"第一步 · 坩埚底部先倒入什么？",hint:"配方：「以蒸馏水打底，再加干料」",ings:[["蒸馏水","无色，最基础的底液"],["缬草根","切碎的浅褐根块"],["月石粉","银灰色细粉"],["苦艾汁","深绿色浓液"]],ok:0,act:"顺时针搅拌三圈"},
  {q:"第二步 · 该加入哪味干料？",hint:"配方：「两撮缬草根，不可多放」",ings:[["月石粉","银灰色细粉"],["缬草根","切碎的浅褐根块"],["独角兽毛","银白长毛"],["南瓜籽","烘过的种子"]],ok:1,act:"小火加热，等第一次冒泡"},
  {q:"第三步 · 收尾要撒什么？",hint:"配方：「离火后撒月石粉，静置」",ings:[["苦艾汁","深绿色浓液"],["水仙根粉","灰白粉末"],["月石粉","银灰色细粉"],["蝙蝠脾","皱缩的暗块"]],ok:2,act:"离火静置，默数三下"}
 ]},
 {name:"遗忘药水",color:"#9a8fd0",steps:[
  {q:"第一步 · 先放哪一种液体？",hint:"配方：「以忘忧水为底，切忌用错底液」",ings:[["苦艾汁","深绿色浓液"],["忘忧水","近乎透明的淡蓝"],["南瓜汁","橙色，早餐剩下的"],["蒸馏水","无色，最基础的底液"]],ok:1,act:"逆时针搅拌两圈"},
  {q:"第二步 · 加入哪种粉末？",hint:"配方：「晒干的水仙根粉，研至极细」",ings:[["月石粉","银灰色细粉"],["缬草根","切碎的浅褐根块"],["水仙根粉","灰白粉末"],["龙血粉","暗红色，很危险"]],ok:2,act:"保持微沸，别让它溢出"},
  {q:"第三步 · 最后滴入什么？",hint:"配方：「三滴缬草浸液，即刻封瓶」",ings:[["蝙蝠脾","皱缩的暗块"],["独角兽毛","银白长毛"],["月石粉","银灰色细粉"],["缬草浸液","深褐色小瓶"]],ok:3,act:"滴完立刻封瓶"}
 ]},
 {name:"荣光药剂",color:"#e8bf68",steps:[
  {q:"第一步 · 底液选哪一种？",hint:"配方：「以晨露与蒸馏水各半」",ings:[["晨露","清晨收集的透明水珠"],["苦艾汁","深绿色浓液"],["南瓜汁","橙色，早餐剩下的"],["忘忧水","近乎透明的淡蓝"]],ok:0,act:"缓缓搅动，不要起泡"},
  {q:"第二步 · 该放哪种材料？",hint:"配方：「月石粉一撮，见光即融」",ings:[["水仙根粉","灰白粉末"],["月石粉","银灰色细粉"],["缬草根","切碎的浅褐根块"],["蝙蝠脾","皱缩的暗块"]],ok:1,act:"移到火上，等它变成金色"},
  {q:"第三步 · 收尾加什么？",hint:"配方：「离火后放一片金盏花瓣」",ings:[["金盏花瓣","干燥的橙黄花瓣"],["独角兽毛","银白长毛"],["龙血粉","暗红色，很危险"],["月石粉","银灰色细粉"]],ok:0,act:"静置到表面浮起光泽"}
 ]}
];
let potion=null,potionTimer=null;
function startPotion(a,extra){
  potion={a:a||{id:"class_potions",n:"魔药课",fx:[],place:"classroom"},extra:extra||"",
    p:POTIONS[(S.day-1)%POTIONS.length],step:0,phase:"ing",score:0,log:[],msg:"",needle:0,dir:1,zoneZ:25};
  $("miniWrap").classList.add("on");renderPotion();
}
function stopPotionTimer(){if(potionTimer){clearInterval(potionTimer);potionTimer=null}}
function startPotionTimer(){
  stopPotionTimer();
  potionTimer=setInterval(()=>{
    if(!potion||potion.phase!=="timing"){stopPotionTimer();return}
    potion.needle+=potion.dir*1.7;
    if(potion.needle>=100){potion.needle=100;potion.dir=-1}
    if(potion.needle<=0){potion.needle=0;potion.dir=1}
    const el=$("potNeedle");if(el)el.style.left=potion.needle+"%";
  },24);
}
function cauldronSVG(color,step){
  const bubbles=step+1;let b="";
  for(let i=0;i<bubbles*2;i++){const x=62+i*9,y=64-(i%3)*6;b+='<circle cx="'+x+'" cy="'+y+'" r="'+(2+i%3)+'" fill="rgba(255,255,255,.45)"/>'}
  return '<svg width="180" height="152" viewBox="0 0 180 152" fill="none" stroke="#b8892b" stroke-width="1.6" stroke-linejoin="round">'+
   '<path d="M42 58 Q40 132 90 132 Q140 132 138 58 Z" fill="#2b2b30"/>'+
   '<path d="M36 58 Q34 138 90 138 Q146 138 144 58" opacity=".45"/>'+
   '<ellipse cx="90" cy="58" rx="52" ry="14" fill="#1c1c20"/>'+
   '<ellipse class="pot-liquid" cx="90" cy="60" rx="46" ry="10" fill="'+color+'" stroke="none"/>'+b+
   '<path d="M40 132 L32 146 M140 132 L148 146" stroke-width="3"/>'+
   '<path d="M60 44 q10-14 20 0 M100 40 q10-14 20 0" opacity=".35"/>'+
   '<path d="M90 148 h36" opacity=".4"/></svg>';
}
function renderPotion(){
  if(!potion)return;
  const P=potion.p,idx=Math.min(potion.step,2),st=P.steps[idx];
  let stepsHtml="";
  for(let i=0;i<3;i++)stepsHtml+="<span class='pot-step "+(i<potion.step?"ok":i===potion.step?"on":"")+"'>第 "+(i+1)+" 步"+(i<potion.step?" ✓":"")+"</span>";
  let head='<div class="ov-head"><h2>⚗ 魔药课 · 坩埚台</h2><span class="sub">'+P.name+' · 第 '+(potion.step+1)+' / 3 步 · 得分 <b class="pot-score">'+potion.score+'</b> / 300</span></div>';
  let body="";
  if(potion.phase==="result"){
    const sc=potion.score,q=sc>=260?["完美","闪耀的一瓶",3]:sc>=200?["良好","成色不错",2]:sc>=120?["勉强","勉强能用",1]:["失败","一坨冒烟的糊状物",0];
    body='<div class="result-box"><div class="small">坩埚里的'+P.name+'终于安静下来。</div><div class="big">'+q[0]+'</div>'+
      '<p class="lead">'+q[1]+'。'+(q[0]==="完美"?"克罗夫特教授走过来，破天荒地多看了一眼，什么也没说就走开了。":q[0]==="失败"?"你把坩埚刷干净，决定下次一定先把配方背熟。":"你把成品装进小瓶，塞进长袍口袋。")+'</p>'+
      '<p class="small" style="margin-top:10px">最终得分 '+sc+' / 300 · 材料与火候都会影响成色</p>'+
      '<div style="margin-top:16px"><button class="ov-btn" onclick="potionFinish()">收好药剂，下课 →</button></div></div>';
  }else{
    const liquid=potion.step===0?"#8aa8b0":potion.step===1?shade(P.color,-30):P.color;
    const ingHtml=st.ings.map((g,i)=>"<button class='ing' onclick='potionPick("+i+")'>"+g[0]+"<small>"+g[1]+"</small></button>").join("");
    let lower="";
    if(potion.phase==="ing"){
      lower='<div class="ing-grid">'+ingHtml+'</div><p class="pot-msg">'+potion.msg+'</p>';
    }else{
      const z=potion.zoneZ;
      lower='<div class="pot-q">'+st.act+' —— <b>在指针进入金色区时按下「动手」</b></div>'+
        '<div class="timing"><div class="zone" style="left:'+z+'%;width:30%"></div><div class="zone perfect" style="left:'+(z+9)+'%;width:12%"></div><div class="needle" id="potNeedle" style="left:'+potion.needle+'%"></div></div>'+
        '<div style="text-align:center;margin-top:8px"><button class="ov-btn" onclick="potionHit()">✦ 动手</button></div>'+
        '<p class="pot-msg">'+potion.msg+'</p>';
    }
    body='<div class="pot-grid"><div class="pot-cauldron">'+cauldronSVG(liquid,potion.step)+'<div class="small" style="margin-top:6px">'+P.name+'</div></div>'+
      '<div><div>'+stepsHtml+'</div><div class="pot-recipe" style="margin:8px 0 14px">'+st.hint+'</div>'+
      '<div class="pot-q">'+st.q+'</div>'+lower+
      '<div class="small" style="margin-top:10px;opacity:.7">键盘：1–4 选材料 · 空格 / 回车 在时机条上动手</div></div></div>';
  }
  $("potCard").innerHTML=head+body;
  if(potion.phase==="timing")startPotionTimer();
}
function potionPick(i){
  if(!potion||potion.phase!=="ing")return;
  const st=potion.p.steps[potion.step],right=i===st.ok;
  potion.score+=right?50:0;
  potion.msg=right?("✓ 放对了 · "+st.ings[i][0]+"落进坩埚，液体开始变化。"):("✗ 放错了 · "+st.ings[i][0]+"不是配方要的，正确应是 "+st.ings[st.ok][0]+"。这一步没拿到分。");
  potion.log.push((right?"✓":"✗")+" 第"+(potion.step+1)+"步材料：" +st.ings[i][0]);
  potion.phase="timing";potion.needle=0;potion.dir=1;potion.zoneZ=16+Math.random()*58;
  renderPotion();
}
function potionHit(){
  if(!potion||potion.phase!=="timing")return;
  stopPotionTimer();
  const n=potion.needle,z=potion.zoneZ;
  let gain=5,word="太早或太晚了，火候没掌握好";
  if(n>=z+9&&n<=z+21){gain=50;word="完美的时机！"}
  else if(n>=z&&n<=z+30){gain=30;word="还不错，勉强赶上"}
  potion.score+=gain;
  potion.log.push("◆ 第"+(potion.step+1)+"步火候："+word+"（+"+gain+"）");
  potion.step++;
  if(potion.step>=3){potion.phase="result";renderPotion();return}
  potion.phase="ing";potion.needle=0;potion.dir=1;
  potion.msg="◆ "+word+"（+"+gain+"）。下一样材料是什么？";
  renderPotion();
}
function potionFinish(){
  if(!potion)return;
  stopPotionTimer();
  const A=potion.a,extra=potion.extra,P=potion.p,sc=potion.score;
  const q=sc>=260?["完美","一瓶闪耀的"+P.name,3,[["学识","+8"],["魔力","+8"],["学院分","+8"]]]:
            sc>=200?["良好","成色不错的"+P.name,2,[["学识","+5"],["魔力","+4"],["学院分","+4"]]]:
            sc>=120?["勉强","勉强能用的"+P.name,1,[["学识","+2"],["学院分","+1"]]]:
                     ["失败","一坨冒烟的糊状物",0,[["体力","-5"]]];
  if(q[2]>=2){S.items.push(q[1]);if(typeof unlockCardForSubject==="function")unlockCardForSubject("potions",q[2]===3?90:60);}
  if(!S.potionBook)S.potionBook={};S.potionBook[P.name]=Math.max(S.potionBook[P.name]||0,q[2]);
  if(q[2]===3)addClue("potion");
  const text="坩埚里的"+P.name+"终于安静下来——"+q[1]+"。"+(q[2]===3?"克罗夫特教授走过来，破天荒地多看了一眼，什么也没说。":q[2]===0?"你把坩埚刷干净，决定下次一定先把配方背熟。":"你把成品装进小瓶，塞进长袍口袋。")+"（调制得分 "+sc+"/300 · "+q[0]+"）";
  $("miniWrap").classList.remove("on");potion=null;
  completeAction(A,{text:text,fx:q[3],extra:extra,silent:true});
  toast("魔药调制 · "+q[0]+" · "+sc+"/300");
  /* 炸锅不是冷冰冰的扣数值：接一段禁闭剧场（防重复由剧场池负责） */
  if(q[2]===0&&window.HWCampusTheater&&typeof window.HWCampusTheater.detention==="function"){
    window.__thPotionDirect=true;
    S.flags=S.flags||{};S.flags.potions_exploded=true;saveGame();
    setTimeout(function(){window.__thPotionDirect=false;window.HWCampusTheater.detention("魔药课把坩埚煮炸了，布莱克伍德教授点了你的名字。")},180);
  }
}

/* ===================== 咒语卡牌对决（回合制） ===================== */
const CARDS={
 /* 尚未上魔咒课时的练习招式：只撑住战斗，不算学会的真咒语，不进咒语书 */
 practice_strike:{n:"挥杖练习",cost:0,type:"attack",d:"基础的挥杖进攻，造成 4 点伤害",dmg:4,hidden:true},
 practice_guard:{n:"举手格挡",cost:0,type:"defend",d:"基础的格挡姿势，获得 4 点护盾",block:4,hidden:true},
 practice_focus:{n:"稳住呼吸",cost:0,type:"attack",d:"稳住手腕轻点一击，造成 3 点伤害",dmg:3,hidden:true},
 expelliarmus:{n:"除你武器",cost:2,type:"attack",d:"造成 8 点伤害，削弱敌人本回合 3 点攻势并施加易伤 1",dmg:8,weaken:3,envuln:1},
 protego:{n:"铁甲咒",cost:1,type:"defend",d:"获得 8 点护盾",block:8},
 stupefy:{n:"昏昏倒地",cost:2,type:"attack",d:"造成 13 点伤害",dmg:13},
 lumos:{n:"荧光闪烁",cost:0,type:"buff",d:"抽 1 张牌（本场决斗一次）",draw:1,exhaust:true},
 red_spark:{n:"红火花冲击",cost:1,type:"attack",d:"抖腕甩出一道亮红火花，造成 7 点伤害并抢得先手",dmg:7,from:"黑魔法防御术"},
 accio:{n:"飞来咒",cost:1,type:"control",d:"抽 2 张牌",draw:2},
 leviosa:{n:"漂浮咒",cost:2,type:"control",d:"造成 6 点伤害，抽 1 张牌",dmg:6,draw:1,from:"魔咒学"},
 smoke:{n:"隐形烟雾",cost:1,type:"defend",d:"获得 10 点护盾，抽 1 张牌",block:10,draw:1,from:"魔药学"},
 expecto:{n:"呼神护卫",cost:3,type:"attack",d:"造成 20 点伤害，获得 6 点护盾",dmg:20,block:6,from:"黑魔法防御术"},
 transfig:{n:"变形咒",cost:2,type:"attack",d:"造成 11 点伤害，大幅削弱敌人攻势并施加易伤 2",dmg:11,weaken:6,envuln:2,from:"变形术"},
 bind:{n:"草药束缚",cost:1,type:"control",d:"造成 5 点伤害，削弱敌人 5 点攻势并施加虚弱 2",dmg:5,weaken:5,enweak:2,from:"草药学"},
 memory:{n:"记忆咒",cost:1,type:"buff",d:"抽 2 张牌，回复 2 点魔力（本场决斗一次）",draw:2,mana:2,exhaust:true,from:"魔法史"},
 bombarda:{n:"霹雳爆炸",cost:3,type:"attack",d:"核心暴露时造成额外伤害",dmg:22,from:"钟楼机关研究"},
 friend_finn:{n:"奥利弗 · 助威",cost:2,type:"attack",d:"造成 12 点伤害，获得 4 点护盾",dmg:12,block:4,from:"与奥利弗成为朋友"},
 friend_ivia:{n:"艾薇 · 查阅",cost:1,type:"buff",d:"抽 2 张牌，回复 2 点魔力（本场决斗一次）",draw:2,mana:2,exhaust:true,from:"与艾薇成为朋友"},
 friend_luca:{n:"卢卡 · 讥讽",cost:2,type:"control",d:"造成 9 点伤害，大幅削弱敌人攻势",dmg:9,weaken:7,from:"与卢卡成为朋友"},
 friend_nina:{n:"妮娜 · 草药",cost:1,type:"defend",d:"回复 8 点体力，获得 5 点护盾",heal:8,block:5,from:"与妮娜成为朋友"}
};
/* 防御术课只教红火花冲击：呼神护卫是三年级守护神咒，一年级不该靠上节课就拿到。 */
const CARD_UNLOCK={charms:"leviosa",potions:"smoke",defense:"red_spark",transfiguration:"transfig",herbology:"bind",history:"memory"};
function unlockCardForSubject(sub){
  const id=CARD_UNLOCK[sub];if(!id)return;
  /* 没上过魔咒学就不能把咒语带进牌库；其他课堂也必须先学会基础咒式才有咒语卡 */
  if(sub!=="charms"&&!(S.flags&&S.flags.year1BasicSpellsUnlocked))return;
  if(!S.cards)S.cards=[];if(S.cards.indexOf(id)>=0)return;
  S.cards.push(id);addJournal("咒语书","在"+SUBJECTS[sub].name+"课上学会了新咒语：「"+CARDS[id].n+"」。它已经加入我的决斗卡牌。");
  toast("✦ 解锁咒语卡 · "+CARDS[id].n);
}
function battleDeck(){
  if(!S.cards)S.cards=[];
  /* 咒语须上魔咒课才学会：没上过魔咒学一律只有练习招式，已持有的卡也不会提前混入牌库 */
  let learned=(S.flags&&S.flags.year1BasicSpellsUnlocked)?S.cards.slice().filter(c=>CARDS[c]&&!CARDS[c].hidden):[];
  /* 一年级决斗只认剧情真正教过的咒语：五个基础咒式 + 沃德教授的红火花。
     呼神护卫、变形咒、草药束缚等图鉴/课堂奖励卡可以收藏，但不在一年级实战里出现。 */
  if(window.HWStoryGate&&typeof window.HWStoryGate.deckFilter==="function")learned=window.HWStoryGate.deckFilter(learned);
  const d=learned.length?learned.slice():["practice_strike","practice_strike","practice_guard","practice_focus","practice_strike"];
  FRIENDS.forEach(f=>{if((S.relations[f.id]||0)>=25&&CARDS["friend_"+f.id])d.push("friend_"+f.id)});
  for(let i=d.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[d[i],d[j]]=[d[j],d[i]]}
  return d;
}
const ENEMIES={
 club:{n:"高年级决斗者",hp:46,moves:[{t:"attack",v:9},{t:"attack",v:13},{t:"defend",v:9},{t:"charge"}]},
 club2:{n:"决斗俱乐部冠军",hp:62,moves:[{t:"attack",v:12},{t:"attack",v:16},{t:"defend",v:12},{t:"charge"}]},
 forest:{n:"禁林里的黑影",hp:58,moves:[{t:"attack",v:14},{t:"attack",v:11},{t:"charge"},{t:"defend",v:10}]},
 story:{n:"画像里的黑袍人",hp:74,moves:[{t:"attack",v:15},{t:"attack",v:18},{t:"defend",v:14},{t:"charge"}]},
 newbie:{n:"新生决斗练习对手",hp:24,moves:[{t:"attack",v:4},{t:"defend",v:4},{t:"attack",v:5}]},
 purple_worm:{n:"紫尾虫",hp:38,moves:[{t:"attack",v:7,status:{poison:2}},{t:"charge"},{t:"attack",v:9},{t:"defend",v:5}]},
 ink_spirits:{n:"银墨画灵 ×2",hp:52,moves:[{t:"attack",v:8,status:{vulnerable:1}},{t:"attack",v:10},{t:"charge"},{t:"defend",v:6}]},
 clockwork:{n:"钟楼机械齿轮偶",hp:92,moves:[{t:"attack",v:11},{t:"charge"},{t:"attack",v:15},{t:"defend",v:8}]},
 armor_patrol:{n:"活化白银盔甲 ×4",hp:72,moves:[{t:"attack",v:9},{t:"attack",v:12},{t:"charge"},{t:"defend",v:8}]}
};
/* 状态效果：中毒按层数扣血、虚弱降低伤害、易伤提高受伤；回合末递减 */
function newStatus(){return{poison:0,weak:0,vulnerable:0}}
const STATUS_INFO={poison:{n:"中毒",tip:"每回合结束按层数扣血，无视护盾"},weak:{n:"虚弱",tip:"造成的伤害降低 25%"},vulnerable:{n:"易伤",tip:"受到的伤害提高 50%"},strength:{n:"力量",tip:"每层让攻击额外 +1 伤害"}};
function statusHtml(st){
  if(!st)return"";
  let h="";for(const k of ["poison","weak","vulnerable","strength"])if(st[k]>0)h+="<span class='st-"+k+"' title='"+STATUS_INFO[k].tip+"'>"+STATUS_INFO[k].n+" "+st[k]+"</span>";
  return h?"<div class='bt-status'>"+h+"</div>":"";
}
function hitDamage(from,to,amount){
  let d=Math.max(0,Math.round(amount));
  if(from&&from.status&&from.status.strength>0)d+=from.status.strength;
  if(from&&from.status&&from.status.weak>0)d=Math.floor(d*0.75);
  if(to&&to.status&&to.status.vulnerable>0)d=Math.ceil(d*1.5);
  return d;
}
function grantStatus(unit,eff){
  let any=false;
  for(const k of ["poison","weak","vulnerable"])if(eff&&eff[k]>0){unit.status[k]=(unit.status[k]||0)+eff[k];any=true}
  return any;
}
function tickStatus(unit,label){
  if(!unit.status)return;
  if(unit.status.poison>0){let p=unit.status.poison;if(window.HWDuelEchoes)p=window.HWDuelEchoes.adjustPoison(battle,unit,p);unit.hp=Math.max(0,unit.hp-p);blog(label+"受到 "+p+" 点中毒伤害。")}
  if(unit.status.weak>0)unit.status.weak--;
  if(unit.status.vulnerable>0)unit.status.vulnerable--;
}
/* 决斗俱乐部的剧情门禁：一年级要先在 T-06「战后碰头」听到艾琳说布告栏开放，
   才有资格自由切磋。只锁 club/club2，不锁课堂实战与主线战斗。 */
window.HWClubGate={
 flag:"duelClubOpened",
 isClub:function(k){return k==="club"||k==="club2"},
 allow:function(s,k){
  if(!this.isClub(k))return true;
  if(!s||(Number(s.year)||1)!==1)return true;
  return !!(s.flags&&s.flags[this.flag]);
 },
 deny:function(){
  if(typeof closeModal==="function")closeModal();
  if(typeof showModal==="function")showModal("决斗俱乐部还没开放",
   "<p class='lead'>石厅里只有高年级在练基础步法。布告栏上还没有给低年级开放自由切磋的通知。</p>"+
   "<p class='small'>先把东翼封板和那支画笔的事跟下去。等艾琳在门厅说起布告栏的新通知，这里才会开放自由对战。</p>");
 },
 test:function(){
  const s={year:1,flags:{}};
  if(!this.isClub("club")||!this.isClub("club2")||this.allow(s,"club"))return false;
  s.flags.duelClubOpened=true;
  return this.allow(s,"club")&&this.allow({year:2,flags:{}},"club")&&this.allow(s,"year1_tutorial_duel");
 }
};

let battle=null;
function startBattle(kind,a){
  /* 咒语只能上课学会：一年级没上过魔咒学，任何入口都不许开打。
     日程里的实战已改成先上课；这里是兜底，挡住决斗俱乐部、支线与剧情调用的战斗。 */
  if(S&&(Number(S.year)||1)===1&&!(S.flags&&S.flags.year1BasicSpellsUnlocked)){
    if(typeof closeModal==="function")closeModal();
    if(typeof showModal==="function")showModal("还没学会咒语",
      "<p class='lead'>你还没上过魔咒学课，手里只有练习招式。没有咒语，就不该被拉进真正的决斗。</p>"+
      "<p class='small'>先去教室上「魔咒基础理论」，达标后咒语才会进咒语书；缺了课，每天的自由时段还有补习入口。</p>"+
      "<button class='btn' onclick='closeModal();changeScene(\"classroom\")'>去上魔咒学</button>");
    return false;
  }
  /* 兜底：程序化入口绕过前奏时也要认剧情开放进度；自检模式只跳过这段剧情演出。 */
  if(window.HWClubGate&&HWClubGate.isClub(kind)&&!HWClubGate.allow(S,kind)){
    let dbg=false;try{dbg=/debug=1/.test(location.search)}catch(_){}
    if(!dbg){HWClubGate.deny();return false}
  }
  const e=ENEMIES[kind]||ENEMIES.club;
  const maxhp=32+Math.round(S.stats.courage/3);
  battle={kind:kind,a:a||null,enemy:{n:e.n,hp:e.hp,maxhp:e.hp,block:0,moves:e.moves,status:newStatus()},
    me:{hp:maxhp,maxhp:maxhp,block:0,mana:3,maxmana:3,status:newStatus()},deck:battleDeck(),hand:[],discard:[],
    turn:1,boost:1,intent:null,log:[],plays:0,over:false,win:false};
  /* 按对手 ID 取台词：只演出，不改敌人数值 */
  battle.dialogue=window.HWDuelDialogue?window.HWDuelDialogue.resolve(battle,S.house):null;
  if(window.HWBondPerks)window.HWBondPerks.onBattleStart(battle);
  if(window.HWDuelEchoes)window.HWDuelEchoes.onBattleStart(battle);
  pickIntent();drawCards(5);
  /* 定身道具的影响已在 pickIntent 里并入意图快照；这里不再二次改写，避免显示的盾与实际动作对不上。 */
  blog("决斗开始。对手是「"+e.n+"」。",true);
  if(!(S.flags&&S.flags.year1BasicSpellsUnlocked))blog("你还没在魔咒学课上学会咒语，手里只有练习招式——先去上魔咒学。",true);
  if(battle.dialogue)blog(battle.dialogue.start,true);
  $("battleWrap").classList.add("on");renderBattle();
}
function pickIntent(){
  /* 定身（粘性气弹/胡椒粉甜点）只顶掉开场这一次意图，结算后立刻恢复下一次的正常抽取。 */
  if(battle.bondStun){
    battle.intent={t:"defend",v:0,boost:1,stun:true};
    battle.bondStun=false;
    if(S&&S.flags){S.flags.bondStunNext=false;S.flags.bondStunText=""}
    battle.boost=1;
    return;
  }
  const m=pick(battle.enemy.moves);
  battle.intent={t:m.t,v:m.v||0,boost:battle.boost,status:m.status||null};battle.boost=1;
}
function intentLabel(){
  const i=battle.intent;if(!i)return"";
  let s="";
  if(i.t==="attack"){
    const raw=Math.round(i.v*i.boost);
    s="⚔ 意图：攻击 "+raw+(i.boost>1?"（蓄力 ×"+i.boost+"）":"");
    if(battle.enemy.status&&battle.enemy.status.weak>0)s+=" · 虚弱中，实际伤害降低";
  }
  else if(i.t==="defend")s=i.stun?"🛡 意图：被定住，这一回合无法进攻":"🛡 意图：架起护盾 +"+i.v;
  else s="⚡ 意图：正在蓄力，下回合攻势更猛";
  if(i.status){const bits=[];for(const k of ["poison","weak","vulnerable"])if(i.status[k]>0)bits.push(STATUS_INFO[k].n+" "+i.status[k]);if(bits.length)s+=" · 附带"+bits.join("、")}
  return s;
}
function drawCards(n){
  for(let k=0;k<n;k++){
    if(!battle.deck.length){battle.deck=battle.discard.splice(0);if(!battle.deck.length)return;
      for(let i=battle.deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[battle.deck[i],battle.deck[j]]=[battle.deck[j],battle.deck[i]]}}
    battle.hand.push(battle.deck.pop());
  }
}
function blog(s,hl){battle.log.push({s:s,hl:!!hl});if(battle.log.length>40)battle.log.shift()}
function renderBattle(){
  if(!battle)return;
  if(battle.over){renderBattleResult();return}
  const E=battle.enemy,M=battle.me;
  const head='<div class="ov-head"><h2>⚔ 咒语对决</h2><span class="sub">第 '+battle.turn+' 回合 · 牌库 '+battle.deck.length+' 张 · 弃牌 '+battle.discard.length+' 张</span></div>';
  const units='<div class="bt-top">'+
    '<div class="bt-unit"><div class="nm"><b>'+E.n+'</b><span class="small">'+E.hp+' / '+E.maxhp+'</span></div>'+
      '<div class="hpbar"><i style="width:'+Math.max(0,E.hp/E.maxhp*100)+'%"></i></div>'+
      '<div class="bt-stat"><span>护盾 <b>'+E.block+'</b></span></div>'+
      statusHtml(E.status)+
      '<div class="bt-intent">'+intentLabel()+'</div></div>'+
    '<div class="bt-unit"><div class="nm"><b>'+escHtml(S.name)+'</b><span class="small">'+M.hp+' / '+M.maxhp+'</span></div>'+
      '<div class="hpbar me"><i style="width:'+Math.max(0,M.hp/M.maxhp*100)+'%"></i></div>'+
      '<div class="bt-stat"><span>魔力 <b>'+M.mana+' / '+M.maxmana+'</b></span><span>护盾 <b>'+M.block+'</b></span></div>'+
      statusHtml(M.status)+
      '<div class="small" style="margin-top:6px;opacity:.7">护盾每回合清空 · 魔力每回合回满</div></div></div>';
  const log='<div class="bt-log" id="btLog">'+battle.log.slice(-14).map(l=>"<div class='"+(l.hl?"hl":"")+"'>"+l.s+"</div>").join("")+'</div>';
  const hand='<div class="bt-hand">'+battle.hand.map((id,i)=>{
    const c=CARDS[id];if(!c)return"";
    const usable=M.mana>=c.cost&&battle.plays<8;
    return "<button class='card "+c.type+(usable?"":" disabled")+"' onclick='battlePlay("+i+")'>"+
      "<span class='cost'>"+c.cost+"</span><div class='cn'>"+c.n+"</div><div class='cd'>"+c.d+"</div>"+
      "<span class='ct'>"+({attack:"攻击咒",defend:"防御咒",buff:"辅助咒",control:"控制咒"})[c.type]+"</span></button>";
  }).join("")+'</div>';
  const echoBtn=window.HWDuelEchoes?'<button class="bt-echo" onclick="HWDuelEchoes.picker()">回响 · '+escHtml(window.HWDuelEchoes.ECHOES[battle.echo]?window.HWDuelEchoes.ECHOES[battle.echo].n:"无")+'</button>':'';
  const foot='<div class="bt-foot">'+(echoBtn?'<span>'+echoBtn+'</span>':'')+'<span class="bt-tip">本回合咒语 '+battle.plays+' / 8 · 点击卡牌打出 · 空格 / 回车 结束回合</span><button class="ov-btn" onclick="battleEndTurn()">结束回合 →</button></div>';
  $("btCard").innerHTML=head+units+log+hand+foot;
  const lg=$("btLog");if(lg)lg.scrollTop=lg.scrollHeight;
}
function battlePlay(i){
  if(!battle||battle.over)return;
  if(battle.plays>=8){toast("本回合已经打出 8 张咒语，该收杖了");return}
  const id=battle.hand[i],c=CARDS[id];if(!c)return;
  let cost=c.cost;if(window.HWDuelEchoes)cost=window.HWDuelEchoes.adjustCost(battle,id,c,cost);
  if(battle.me.mana<cost){toast("魔力不够，这张咒语需要 "+cost+" 点");return}
  battle.me.mana-=cost;battle.plays++;
  if(window.HWDuelEchoes)window.HWDuelEchoes.onPlay(battle,id,c);
  const E=battle.enemy,M=battle.me;
  if(window.HWBondPerks)window.HWBondPerks.beforePlay(battle);
  if(c.dmg){let dmg=c.dmg;if((battle.kind==="armor_patrol"||battle.kind.indexOf("year1_patrol_knight_")===0||battle.kind==="year1_silver_sentinel"||battle.kind==="year1_clock_guard")&&!battle.armorDisarmed&&id!=="expelliarmus"){dmg=0;blog("白银盔甲的护板挡住了攻击。必须先用除你武器解除它们的武装。",true)}if((battle.kind==="armor_patrol"||battle.kind.indexOf("year1_patrol_knight_")===0||battle.kind==="year1_silver_sentinel"||battle.kind==="year1_clock_guard")&&id==="expelliarmus"){battle.armorDisarmed=true;E.block=0;blog("除你武器击飞盔甲的武器！队列失去防御阵形。",true)}if((battle.kind==="clockwork"||battle.kind==="year1_final_automaton")&&id==="bombarda"){if(battle.clockCoreExposed){dmg+=18;battle.clockCoreExposed=false;blog("霹雳爆炸击中暴露的齿轮核心，造成额外 18 点伤害！",true)}else{blog("核心仍被齿轮护板遮挡。先用昏昏倒地打断蓄力，再攻击核心。")}}if(c.dmg&&window.HWLuck&&window.HWLuck.peek()>0){window.HWLuck.take();dmg=Math.round(dmg*(1+window.HWLuck.DUEL_BONUS));blog("福灵剂生效：这一击伤害 +50%。",true)}dmg=hitDamage(M,E,dmg);if(window.HWDuelEchoes)dmg=window.HWDuelEchoes.adjustDamage(battle,"me",c,dmg);if(E.block>0){const ab=Math.min(E.block,dmg);E.block-=ab;dmg-=ab}E.hp-=dmg;blog("「"+c.n+"」命中，造成 "+dmg+" 点伤害。")}
  if(c.block){M.block+=c.block;blog("「"+c.n+"」撑起护盾 +"+c.block+"。")}
  if(c.heal){M.hp=Math.min(M.maxhp,M.hp+c.heal);blog("「"+c.n+"」让你恢复了 "+c.heal+" 点体力。")}
  if(c.poison||c.enweak||c.envuln){if(grantStatus(E,{poison:c.poison,weak:c.enweak,vulnerable:c.envuln})){const b=[];if(c.poison)b.push("中毒 "+c.poison);if(c.enweak)b.push("虚弱 "+c.enweak);if(c.envuln)b.push("易伤 "+c.envuln);blog("「"+c.n+"」让敌人陷入"+b.join("、")+"。",true)}}
  if(c.selfstr){(M.status.strength=M.status.strength||0);M.status.strength+=c.selfstr;blog("「"+c.n+"」让你力量 +"+c.selfstr+"（每层攻击 +1）。",true)}
  if(c.weaken&&battle.intent){battle.intent.v=Math.max(0,battle.intent.v-c.weaken);blog("敌人的攻势被削弱了 "+c.weaken+" 点。")}if((battle.kind==="clockwork"||battle.kind==="year1_final_automaton")&&id==="stupefy"&&battle.intent&&battle.intent.t==="charge"){battle.clockCoreExposed=true;battle.intent={t:"attack",v:0,boost:1};blog("昏昏倒地打断机械偶蓄力！齿轮护板错开，核心暴露！",true)}
  if(c.mana){const before=M.mana;M.mana=Math.min(M.maxmana,M.mana+c.mana);blog("魔力回复 +"+(M.mana-before)+"（魔力上限 "+M.maxmana+"）。")}
  battle.hand.splice(i,1);
  /* 本场一次（exhaust）的牌打出后移出牌库，不再进弃牌堆被洗回来，杜绝无限循环 */
  if(c.exhaust)blog("「"+c.n+"」本场决斗已用尽，之后不会再抽到。");
  else battle.discard.push(id);
  if(c.draw){drawCards(c.draw);blog("抽了 "+c.draw+" 张牌。")}
  if(window.HWBondPerks)window.HWBondPerks.afterPlay(battle,id,c);
  if(E.hp<=0){E.hp=0;battle.over=true;battle.win=true;renderBattleResult();return}
  renderBattle();
}
function battleEndTurn(){
  if(!battle||battle.over)return;
  const E=battle.enemy,M=battle.me,i=battle.intent;
  if(i.t==="attack"){
    const blockBefore=M.block;
    const raw=hitDamage(E,M,Math.round(i.v*i.boost)),dmg=Math.max(0,raw-M.block);
    M.hp-=dmg;blog("敌人发起攻击 "+raw+" 点，护盾挡下 "+(raw-dmg)+"，你失去 "+dmg+" 点体力。",true);
    if(window.HWDuelEchoes)window.HWDuelEchoes.onIncoming(battle,raw,blockBefore,M.block);
  }else if(i.t==="defend"){E.block+=i.v;blog("敌人架起护盾 +"+i.v+"。")}
  else{battle.boost=1.8;blog("敌人在蓄力，下回合攻势会更猛。",true)}
  if(i.status&&grantStatus(M,i.status)){const b=[];for(const k of ["poison","weak","vulnerable"])if(i.status[k]>0)b.push(STATUS_INFO[k].n+" "+i.status[k]);blog("敌人让你陷入"+b.join("、")+"。",true)}
  tickStatus(M,"你");tickStatus(E,E.n);
  if(window.HWDuelEchoes)window.HWDuelEchoes.onEndTurn(battle);
  if(window.HWBondPerks)window.HWBondPerks.onEndTurn(battle);
  M.block=0;
  if(M.hp<=0){
   if(window.HWBondPerks&&window.HWBondPerks.tryGuard(battle)){
     renderBattle();return;
   }
   if(window.HWGems&&window.HWGems.featherGuard&&window.HWGems.featherGuard()){
    M.hp=Math.max(1,Math.round(M.maxhp*0.2));
    blog("背包里的凤凰尾羽在危急关头自主护主：一片金红火焰把你从致命一击里拉了回来。（消耗一片）",true);
    renderBattle();return;
   }
   if(window.usePhoenixGuard&&window.usePhoenixGuard()){
     M.hp=Math.max(1,Math.round(M.maxhp*0.2));
     blog("凤凰尾羽在危急关头自主护主：杖尖爆开一圈金红火焰，把你从致命一击里拉了回来。（每学年一次）",true);
     renderBattle();return;
   }
   M.hp=0;battle.over=true;battle.win=false;renderBattleResult();return;
  }
  battle.discard=battle.discard.concat(battle.hand);battle.hand=[];
  battle.turn++;M.mana=M.maxmana;battle.plays=0;
  pickIntent();drawCards(5);
  blog("—— 第 "+battle.turn+" 回合 ——",true);
  renderBattle();
}
function battleRewards(){
  const win=battle.win,kind=battle.kind,dlg=battle.dialogue;
  let fx=[],text="";
  if(win){
    S.duels=(S.duels||0)+1;
    const pts=kind==="story"?20:kind==="club2"?14:10;
    mod("points",pts);S.gold+=6+Math.floor(Math.random()*6);
    mod("courage",4);mod("mana",5);
    fx=[["学院分","+"+pts],["勇气","+4"],["魔力","+5"]];
    /* 支线永久加成「决斗新星」：胜利后额外 名气 +2 */
    const pkf=(window.HWQuestPerks&&typeof window.HWQuestPerks.duelWinBonus==="function")?window.HWQuestPerks.duelWinBonus():[];
    pkf.forEach(p=>{const key=FX_LABEL_MAP[p[0]];if(key)mod(key,p[1]);fx.push([p[0],"+"+p[1]])});
    text=dlg&&dlg.win?dlg.win:"你收起魔杖，对手朝你点了点头。围观的人鼓起掌来——这场决斗你赢了。";
    blog("✦ 胜利！学院分 +"+pts+"。",true);
    /* 咒语只能靠上课学会：决斗胜利不再凭空送出没学过的咒语，改以少量学院分体现成长 */
    if(kind==="story")addClue("duel");
  }else{
    mod("energy",-12);mod("knowledge",3);
    fx=[["体力","-12"],["学识","+3"]];
    text=dlg&&dlg.lose?dlg.lose:"魔杖被打飞，你扶着石台喘气。输了，但你记住了对方出杖的节奏——下次会好一些。";
    blog(dlg&&dlg.lose?dlg.lose:"决斗结束 · 你输了，但学到了东西。",true);
  }
  return{fx:fx,text:text};
}
/* 剧情遭遇战不是社团决斗：按钮与回响教学都要按战斗类型走。 */
function battleExitLabel(){return (typeof battle!=="undefined"&&battle&&battle.kind&&battle.kind!=="duel"&&battle.kind!=="story")?"继续剧情 →":"离开决斗台 →"}
function renderBattleResult(){
  const r=battle.reward||(battle.reward=battleRewards());
  const head='<div class="ov-head"><h2>⚔ 咒语对决</h2><span class="sub">'+(battle.win?"胜利":"落败")+' · 共 '+battle.turn+' 回合</span></div>';
  $("btCard").innerHTML=head+'<div class="result-box"><div class="big" style="color:'+(battle.win?"#3a7a4a":"#a03228")+'">'+(battle.win?"✦ 胜 利":"✧ 落 败")+'</div>'+
    '<p class="lead">'+r.text+'</p><div style="margin:12px 0">'+fxHtml(r.fx)+'</div>'+
    '<div class="bt-log" style="text-align:left;height:auto;max-height:110px">'+battle.log.slice(-8).map(l=>"<div>"+l.s+"</div>").join("")+'</div>'+
    '<div style="margin-top:16px"><button class="ov-btn" onclick="battleFinish()">'+(typeof battleExitLabel==="function"?battleExitLabel():"离开决斗台 →")+'</button></div></div>';
}
function battleFinish(){
  if(!battle)return;
  const A=battle.a,r=battle.reward||battleRewards();
  $("battleWrap").classList.remove("on");
  const kind=battle.kind,win=battle.win;battle=null;
  if(A)completeAction(A,{text:r.text,fx:r.fx,silent:true,extra:""});
  else{saveGame();renderHUD();toast(win?"决斗胜利 · 学院分已计入":"决斗结束")}
  if(win&&kind==="story")addClue("duel");
}
function study(){if(!spendOrBlock())return;mod("knowledge",7);mod("mana",3);const fx=[["学识","+7"],["魔力","+3"]];const t=pick(["图书馆安静得能听见羽毛笔划过羊皮纸的声音。你在书架间转了三圈，最后抱着五本书坐下。","格雷女士瞪了你一眼，因为你差点把梯子推倒。你赶紧低头翻开书页。","你在《魔法史》的夹页里发现一行褪色的手写批注，字迹很认真。"]);
  const foundDiary=S.clues.indexOf("diary")<0,foundPage=!foundDiary&&S.clues.indexOf("clue1")<0;
  if(foundDiary)addClue("diary");else if(foundPage)addClue("clue1");
  const storyNote=foundDiary?"你在最里排书架的夹缝里摸到一本没有署名的旧日记，封皮已经磨软。":foundPage?"旧日记的夹页里滑出一张手绘楼梯图，背面写着「第七间教室」。":"你把今天的阅读笔记整理好，夹回书页。";
  addJournal("图书馆",storyNote+" "+t);showModal("图书馆",`<p class="lead">${storyNote}</p><p>${t}</p>${fxHtml(fx)}`);spendTime()}
function attendClass(){const keys=Object.keys(SUBJECTS);let html="<p class='lead'>今天想认真听哪一堂课？</p>";keys.forEach(k=>{const s=SUBJECTS[k];html+=`<button class='choice' onclick='takeClass("${k}")'>${s.icon} ${s.name}</button>`});html+="<div style='margin-top:12px'><button class='btn ghost sm' onclick='closeModal()'>先不上课 · 返回</button></div>";showModal("课程表",html)}
function takeClass(k){if(!spendOrBlock())return;const s=SUBJECTS[k],fx=[];for(const key in s.gain){mod(key,s.gain[key]);fx.push([({energy:"体力",mana:"魔力",knowledge:"学识",charm:"魅力",courage:"勇气"})[key],(s.gain[key]>0?"+":"")+s.gain[key]])}
  S.subjects[k]=(S.subjects[k]||0)+1;
  var qt=null;try{if(typeof window.HWClassDialogue!=="undefined"&&window.HWClassDialogue.quick)qt=window.HWClassDialogue.quick(k)}catch(e){HWSoft.warn("core-gameplay",e)}
  const t=qt||pick(["教授在黑板上写下一长串公式，你跟着念了三遍才勉强记住。","你举手回答了一个问题，教授点了点头——那感觉还不赖。","同桌的坩埚差点炸了，教授叹了口气，把你的笔记当成了范例。"]);
  addJournal("课堂",t);showModal(s.name+"课",`<p class="lead">${t}</p>${fxHtml(fx)}`);spendTime()}
function chat(fid){const f=FRIENDS.find(x=>x.id===fid);
  const fresh=dailyOnce("chat-"+fid);
  if(fresh){const inc=1;S.relations[fid]=clamp(S.relations[fid]+inc,0,100);
    const t=pick([`你和${f.name}坐在窗台上聊了很久，话题从作业一路扯到各自的梦想。`,`${f.name}讲了个笑话，你笑得差点从长凳上掉下去。`,`你们在庭院散步。${f.name}说起刚入学时也和你一样紧张，你忽然觉得没那么孤单了。`]);
    addJournal("朋友",t);showModal(f.name,`<p class="lead">${t}</p>${fxHtml([["魅力","+2"],[f.name,"+"+inc]])}`)}
  else showModal(f.name,`<p class="lead">${f.name}朝你点点头。今天已经聊得够久了——有些话，留到明天说也不迟。</p><p class='small center' style='margin-top:10px;opacity:.7'>（今天的交谈已经记进日记，明天再来会有新的话题）</p>`);
  saveGame();renderHUD()}
function npcTalk(id){
  /* 统一从 NPC 档案层取人：老 NPCS + 档案里 define 的新 NPC。
     档案层未定义任何内容时，这里拿到的就是原来的 NPCS，行为零变化。 */
  const R=window.HWRoster;
  const pool=(R&&typeof R.allNpcs==="function")?R.allNpcs():NPCS;
  const n=pool.find(x=>x.id===id);if(!n)return;
  /* 店主：对话仍归原柜台流程，台词只读 world-and-music.js 的原处，不在档案里复制一份 */
  if(n.shopKind&&typeof window.HWWorld==="object"&&typeof window.HWWorld.shopAction==="function"){
    window.HWWorld.shopAction(n.shopKind,"talk");return;
  }
  /* 台词走档案台词池：老台词 + extend 追加的台词（未扩展时等于老台词）。
     同一角色在不同地点说不同的话：有 scene 专属台词时优先用它，
     避免"人在大礼堂，台词却写夜晚的魁地奇球场 / 温室"。 */
  const contentLines=(window.HWContent&&typeof HWContent.linesFor==="function")?HWContent.linesFor(id,S.scene):null;
  const sceneLines=(R&&typeof R.linesFor==="function")?R.linesFor(n,"linesByScene"):n.linesByScene;
  const scenePick=(contentLines&&contentLines.length)?contentLines:((sceneLines&&S.scene&&sceneLines[S.scene])?sceneLines[S.scene]:null);
  const talkLines=(scenePick&&scenePick.length)?scenePick:((R&&typeof R.linesFor==="function")?R.linesFor(n,"lines"):n.lines);
  const talkClose=(R&&typeof R.linesFor==="function")?R.linesFor(n,"close"):n.close;
  const fresh=dailyOnce("talk-"+id);
  let line,fx=[];
  if(n.friend&&S.relations[id]!==undefined){
    const v=S.relations[id];
    if(fresh){const inc=1;S.relations[id]=clamp(v+inc,0,100);
      fx=[[n.name,"+"+inc]];line=pick(v>=25?talkClose:talkLines);
      addJournal("朋友",n.name+"："+line.replace(/[“”]/g,""))}
    else line=pick([`「今天先这样吧，」${n.name}把书合上，「明天见。」`,`${n.name}冲你扬了扬下巴。你们已经打过招呼了，此刻只是安静地各做各的。`,`你又走到${n.name}身边，但一时想不到新的话题。`]);
  }else{
    line=fresh?pick(talkLines):"你又见到了"+n.name+"。对方朝你点了点头，没有多说什么。";
    if(id==="trolley"&&fresh&&!S.flags.chocFrog){
      if(S.gold>=2){S.gold-=2;S.flags.chocFrog=true;S.items.push("巧克力蛙");line+=`<br><br>「承惠两枚加隆，拿稳啦！」女巫利索地把青蛙盒塞进你掌心。你刚抠开蓝金盒盖，一只黑亮亮的巧克力青蛙差点“噌”地弹进你衣领里！你手忙脚乱按住它啃掉半截腿，低头翻开底下那张金边画片——卡片上的老女巫正端着茶杯，歪过头极俏皮地朝你眨了眨眼，随即提着裙摆笑嘻嘻地溜出了画框边角。`;addJournal("列车上","买了一只巧克力蛙。")}
      else line+="<br><br>你摸了摸口袋，加隆不够。女巫把车推走了。";
    }
    if(id==="portrait"&&fresh)addClue("portrait");
    if(id==="pipsqueak"&&fresh&&!S.flags.pipCourage){S.flags.pipCourage=true;mod("courage",1)}
  }
  /* 记忆钩子：增量层可根据玩家已做的事追加一句「他记得你」的台词，不改变任何数值 */
  if(typeof window.HWNpcMemory==="function"){
    try{const memo=window.HWNpcMemory(id,n);if(memo)line+="<br><br>"+memo}catch(e){HWSoft.warn("core-gameplay",e)}
  }
  var dlg="<p class='lead'>"+line+"</p>"+(fx.length?fxHtml(fx):(fresh?"":"<p class='small center' style='margin-top:10px;opacity:.7'>（今天已经打过招呼了 · 明天再来）</p>"));
  /* 长对话分段推进：一次看一段，点“继续”翻页；只有一段时退回普通弹窗 */
  if(window.HWPages&&typeof window.HWPages.show==="function")window.HWPages.show(n.name,dlg);
  else showModal(n.name,dlg);
  saveGame();renderHUD();
}
function trainWindow(){
  const fresh=dailyOnce("trainWindow");
  const t=pick([`列车早就甩开了伦敦灰扑扑的烟囱和电线杆。窗外成片的绿野与矮石墙不断向后倒退，一群浑身沾着泥点的白绵羊被蒸汽火车鸣笛惊得散开，在斜阳的紫红色余晖里滚成几团模糊的小白点。`,`没过多久，草场变成了荒凉连绵的苏格兰石楠高地。一个不知谁家的小男孩不知何时贴在走廊另一头的车窗上，哈出一团白雾，正用手指在玻璃上歪歪扭扭地画着扫帚和丑陋的鬼脸。`,`天色彻底沉了下来，车厢顶上老旧的油灯“啪”地依次亮起暖黄的光。深蓝色的玻璃瞬间化作一面黑漆漆的镜子——你凑近一点，在玻璃映出的自己那双发亮的眼底，清晰看见远处漆黑的山脊线上，正一点点浮起城堡塔尖连成一片的万家灯火。`]);
  if(fresh)mod("charm",1);
  addJournal("列车上",t);showModal("车窗外","<p class='lead'>"+t+"</p>"+(fresh?fxHtml([["魅力","+1"]]):"<p class='small center' style='margin-top:10px;opacity:.7'>（景色还是那片景色，今天已经看过了）</p>"));saveGame();
}
function train(){if(!spendOrBlock())return;mod("courage",8);mod("energy",-16);S.relations.finn=clamp(S.relations.finn+2,0,100);
  const t=pick(["扫帚在风里发抖。你俯身冲刺，抓住飞贼的一瞬间，整个球场都在欢呼。","你从半空摔下来，膝盖青了一块，但笑着爬了起来——训练嘛，哪有不摔的。","奥利弗·雷德冲你喊：“再快一点！”你咬紧牙关，风从耳边呼啸而过。"]);
  addJournal("魁地奇",t);showModal("魁地奇训练",`<p class="lead">${t}</p>${fxHtml([["勇气","+8"],["体力","-16"]])}`);spendTime()}
function forest(){if(!spendOrBlock())return;mod("courage",5);mod("energy",-12);mod("mana",3);
  let t,fx=[["勇气","+5"],["体力","-12"],["魔力","+3"]];
  if(chance(.35)){const d=pick([8,10]);mod("energy",-d);t="林子深处传来低沉的呜咽。你后退时踩断一根树枝，黑暗里有什么一闪而过。你跑回城堡时心跳还没平复。";fx.push(["体力","-"+d])}
  else{const g=pick([3,5,8]);S.gold+=g;t="月光透过枝叶洒在小径上。你在一棵老树的树洞里发现了一小袋加隆——大概是某个学生藏的零花钱。";fx.push(["加隆","+"+g])}
  if(S.clues.indexOf("clue1")>=0&&S.clues.indexOf("passage")<0){addClue("passage");t+=" 你在树根旁发现一段被苔藓遮住的旧石阶，石阶尽头似乎通向城堡内部。"}
  addJournal("禁林",t);showModal("禁林边缘",`<p class="lead">${t}</p>${fxHtml(fx)}`);spendTime()}
/* 统一「跨到新的一天」：旧代码在两处睡觉路径里，一处忘了 day++，
   还会把昨天的 day-period 完成标记留在今天，导致第二天整排日程按钮全灰。
   这里一次做完：推进天数、回到清晨、恢复体力魔力、清掉过期标记。 */
function beginNewDay(){
  S.period=0;
  S.day=(Number(S.day)||1)+1;
  mod("energy",55);mod("mana",35);
  if(Array.isArray(S.done)){
    const today=String(S.day)+"-";
    S.done=S.done.filter(k=>String(k).indexOf(today)===0);
  }
  S.nextGoal="";
  saveGame();newDay();
}
function sleep(){
  const firstNight=S.chapter===4;
  if(firstNight){S.chapter=5;addJournal("宿舍","来到霍格沃茨的第一个夜晚。我钻进四柱床，帷幔隔绝了外面的烛光，窗外是城堡的尖顶和陌生的星空。");
    renderHUD();saveGame();
    showModal("第一夜",`<p class="lead">你躺在陌生的床上，听见有人均匀的呼吸声，还有远处猫头鹰掠过窗台的扑翼。<br><br>箱子靠在床脚，里面有你的魔杖、长袍和课本。明天开始，你要去上课了。<br><br><b>你的霍格沃茨生活，从明天正式开始。</b></p>`,beginNewDay);return}
  checkEnding(beginNewDay)
}
function checkEnding(next){checkStory();next()}

/* ===================== 长线主线 · 《没有署名的日记》 ===================== */
Object.assign(ART,{
 diary:`<svg width="440" height="180" viewBox="0 0 440 180" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"><path d="M0 0h440v180H0z" fill="rgba(24,28,42,.55)" stroke="none"/><path d="M120 34h200v120H120z" fill="rgba(122,86,48,.55)"/><path d="M132 34v120M308 34v120" opacity=".6"/><path d="M150 62h140M150 80h120M150 98h136M150 116h90" opacity=".55"/><circle cx="220" cy="148" r="12" fill="rgba(201,162,39,.25)"/><path d="M214 148h12M220 142v12" opacity=".7"/><path d="M60 60l16-10M70 90l12-6M370 50l-14-10M360 84l-12-6" opacity=".4"/></svg>`,
 mirror:`<svg width="440" height="180" viewBox="0 0 440 180" fill="none" stroke="#c9a227" stroke-width="1.5" stroke-linejoin="round"><path d="M0 0h440v180H0z" fill="rgba(20,26,44,.7)" stroke="none"/><rect x="150" y="12" width="140" height="156" rx="70" fill="rgba(201,162,39,.16)"/><rect x="162" y="24" width="116" height="132" rx="58" fill="rgba(90,120,150,.32)"/><path d="M186 48q34-18 68 0" opacity=".45"/><path d="M220 66v18M220 90v10" opacity=".5"/><circle cx="205" cy="78" r="3" fill="#c9a227" stroke="none"/><circle cx="235" cy="78" r="3" fill="#c9a227" stroke="none"/><path d="M200 106q20 14 40 0" opacity=".6"/><path d="M220 168v-16" opacity=".6"/><path d="M60 40l14-8M70 140l12-6M370 44l-14-8M366 138l-12-6" opacity=".4"/></svg>`
});
const CLUES={
 diary:{n:"没有署名的旧日记",how:"在图书馆自习时偶然翻到"},
 portrait:{n:"画像骑士的闲话",how:"和大礼堂的画像骑士聊天"},
 clue1:{n:"日记残页 · 第七间教室",how:"带着旧日记再去图书馆"},
 passage:{n:"挂毯后的通道",how:"禁林探索时留心树后的路"},
 butterbeer:{n:"三把扫帚的传闻",how:"周末去霍格莫德喝一杯黄油啤酒"},
 potion:{n:"教授多看了一眼",how:"在魔药课上调出一瓶完美的药剂"},
 duel:{n:"黑袍人的挑战",how:"在主线手记里接受挑战并取胜"},
 mirror:{n:"镜中的自己",how:"读完「画像里的黑袍人」"}
};
/* 线索显示统一走这里：优先用已登记中文名，其次用事件标题，最后用词根拼中文名，绝不把英文 key 直接给玩家看。 */
const CLUE_LABELS={
 goblin_railways:"妖精铁路的传闻",ancient_brush:"刻着 L.A. 的画笔残段",clock_bird:"发条铜鸟",clock_bird_to_dial:"铜鸟飞向表盘",clock_bird_final_tune:"铜鸟的最后校准",
 clue_year2_forest:"禁林边缘异常报告",clue_snake_scale_shard:"蛇与天平暗记碎片",lion_key:"狮心铜钥",badger_leaf:"獾纹银叶",eagle_prism:"鹰羽棱镜",serpent_key:"蛇纹秘匙",time_hourglass:"时之沙漏",
 star_chart:"双人星图",passage:"挂毯后的通道",trophy_LA:"奖杯上的 L.A. 刻痕",wandmaker:"魔杖匠的旧故事",night_patrol_evaded:"躲过夜间巡查"
};
const CLUE_WORDS={ancient:"古老",archive:"档案",armor:"盔甲",astronomy:"天文",awake:"醒脑剂",azkaban:"阿兹卡班",badge:"徽章",beast:"神奇生物",bell:"钟声",bird:"鸟",black:"黑",bludger:"游走球",book:"书",books:"课本",brush:"画笔",card:"卡片",catalogue:"目录",chamber:"密室",chess:"巫师棋",classroom:"教室",clock:"钟",clocktower:"钟楼",clockwork:"机械",clue:"线索",coin:"硬币",common:"公共休息室",contact:"联系人",contradictory:"矛盾",corridor:"走廊",courtyard:"庭院",creature:"生物",dealer:"书商",delayed:"延迟",dial:"表盘",divination:"占卜",dorm:"宿舍",duel:"决斗",duelroom:"决斗教室",eli:"伊莱",entrance:"入口",evaded:"躲过",exp:"探索",expensive:"昂贵",fake:"假冒",family:"家族",final:"最后",fireplace:"壁炉",footprints:"脚印",forest:"禁林",fork:"岔路",former:"昔日",frame:"画框",friend:"朋友",ginger:"姜饼人",goblet:"火焰杯",goblin:"妖精",greenhouse:"温室",gringotts:"古灵阁",gwen:"格温",hall:"礼堂",hallows:"圣器",headmaster:"校长",hidden:"隐藏",hogsmeade:"霍格莫德",house:"学院",ink:"银墨",kitchen:"厨房",knock:"敲窗",knockturn:"翻倒巷",lake:"湖",leaky:"破釜酒吧",letter:"信",library:"图书馆",lost:"遗失",luca:"卢卡",malkin:"摩金夫人",map:"地图",margin:"页边",mark:"标记",midnight:"午夜",mirror:"镜子",missing:"缺失",mooncalf:"月痴兽",moonwort:"月苔",moving:"移动",name:"名字",nb:"无名之书",new:"新",night:"夜",note:"笔记",notes:"笔记",old:"旧",order:"凤凰社",owl:"猫头鹰",parcel:"包裹",partner:"伙伴",patrol:"巡逻",peeves:"皮皮鬼",platform:"站台",portrait:"画像",potions:"魔药",prophecy:"预言",queue:"队伍",quidditch:"魁地奇",quills:"羽毛笔",railways:"铁路",reagent:"试剂",record:"记录",reference:"参考书",reserve:"备用",return:"回归",roommate:"室友",route:"路线",ruff:"皱领",rumor:"传闻",rune:"符文",scale:"鳞",scarf:"围巾",school:"学校",screaming:"尖叫",search:"搜寻",silver:"银墨",seventh:"第七",shadow:"影子",shard:"碎片",sister:"姐姐",slytherin:"斯莱特林",song:"歌声",sorting:"分院",spinning:"旋转",spirit:"幽灵",sq:"支线",stair:"楼梯",staircase:"主楼梯",star:"星",stone:"魔法石",stranger:"陌生人",student:"学生",studio:"画室",teacher:"教师",timing:"时机",tip:"提示",to:"前往",train:"列车",trophy:"奖杯",tune:"校准",vault:"金库",wand:"魔杖",wandmaker:"魔杖匠",weakness:"弱点",whisper:"低语",year2:"二年级"};
function clueName(id){
 const key=String(id||"");
 if(CLUES[key]&&CLUES[key].n)return CLUES[key].n;
 if(CLUE_LABELS[key])return CLUE_LABELS[key];
 const titled=window.CLUE_TITLE&&window.CLUE_TITLE[key];if(titled)return titled;
 const parts=key.split("_").map(x=>CLUE_WORDS[x]||"").filter(Boolean);
 return parts.length?parts.join(" · "):"未命名线索";
}
window.clueName=clueName;
const STORY_CHAPTERS=[
 {id:"ch1",title:"书架后的旧日记",label:"第一学年 · 第一章",need:["diary"],
  reward:[["学识","+6"],["魔力","+4"],["学院分","+5"]],
  after:"你把日记塞进箱子最底层。它安静地躺在那里，像在等你自己翻开下一页。",
  scenes:[
   {art:ART.diary,title:"最里排书架",lines:[
    "图书馆最里排的书架和墙之间有一道窄缝。你伸手去够掉进去的羽毛笔，却摸到一本没有署名的旧日记——封皮被翻得发软，纸页边缘起了毛。",
    "第一页只有一句话：「他们把我从所有名册上抹掉了，所以我把自己写在这里。」没有日期，没有姓名。"]},
   {art:ART.common,title:"熄灯以后",lines:[
    "你把它带回宿舍。熄灯后，借着魔杖尖的一点光翻到中间——字迹忽然变了，像是另一个人接着写下去：",
    "「如果你读到这行，说明你也迷路了。别急，城堡会慢慢告诉你。」你合上本子，半天没睡着。"]}
  ]},
 {id:"ch2",title:"只在迷路时出现的教室",label:"第一学年 · 第二章",need:["portrait","clue1"],
  reward:[["勇气","+5"],["学识","+4"]],
  after:"画像骑士打了个哈欠，又回到他的画框里。你却记住了那句「让它找到你」。",
  scenes:[
   {art:ART.portrait,title:"骑士说漏了嘴",lines:[
    "「我的画歪了三英寸！」画像骑士照例抱怨。你顺口问起旧日记，他的表情忽然认真起来。",
    "「两百年前，城堡里有一间第七间教室。校董会命人把它的门从所有平面图上抹掉——它只在人真正迷路的时候才出现。」说完他哼了一声：「我什么都没说。」"]},
   {art:ART.diary,title:"残页与楼梯",lines:[
    "日记的夹页里掉出一张手绘楼梯图，背面写着「第七间教室」，还有一行很小的字：",
    "「别去找它。让它找到你。」"]}
  ]},
 {id:"ch3",title:"挂毯后面的通道",label:"第一学年 · 第三章",need:["passage"],
  reward:[["勇气","+6"],["魔力","+5"]],
  after:"你退回走廊时，挂毯已经恢复了原样。但墙上那行字，你一个字都没忘。",
  scenes:[
   {art:ART.corridor,title:"三楼的挂毯",lines:[
    "禁林回来那晚，你又路过三楼。一幅挂毯的下摆被穿堂风掀起一角，露出后面一道不该存在的窄缝。",
    "你侧身挤进去。石壁上刻着一行字：「唯有迷失者方能抵达。」"]},
   {art:ART.hallDoor,title:"数不到的第八级",lines:[
    "通道尽头不是门，是一段向下的楼梯。你数着台阶：一、二、三……七。",
    "第八级怎么也踩不到。楼梯停在那里，像在等你真正迷一次路。"]}
  ]},
 {id:"ch4",title:"被抹去的名字",label:"第一学年 · 第四章",need:["butterbeer","potion"],
  reward:[["学识","+8"],["学院分","+10"]],
  after:"日记新写的那行字让你有点不安。你开始留意走廊里每一幅空着的画框。",
  scenes:[
   {art:ART.common,title:"三把扫帚的角落",lines:[
    "霍格莫德的周末，邻桌一个老巫师压低声音讲起旧事：五十年前有个学生，一夜之间从所有照片、名册和记忆里消失。",
    "「没人记得他叫什么，」老巫师抿了口黄油啤酒，「可我总觉得，有本日记还记得。」"]},
   {art:ART.diary,title:"教授多看了一眼",lines:[
    "那瓶完美的药剂交上去时，克罗夫特教授破天荒地多看了你一眼，什么也没说。",
    "当天夜里，日记自己翻到新的一页，墨迹还没干：「魔药对了。现在，有人要来阻止你了。」"]}
  ]},
 {id:"ch5",title:"画像里的黑袍人",label:"第一学年 · 第五章",need:["duel"],grant:["mirror"],
  reward:[["勇气","+10"],["学院分","+15"]],
  after:"画布上的字慢慢淡去。你把魔杖握得更紧了一些——他说「还会再来」，你相信。",
  scenes:[
   {art:ART.portrait,title:"空画框里的人",lines:[
    "画像走廊尽头那幅一直空着的画，今晚多了一个穿黑袍的人。他没等你开口，魔杖已经抬了起来。",
    "「把日记留下。」声音像从很远的走廊尽头传来。你后退半步，抽出自己的魔杖。"]},
   {art:ART.diary,title:"退回去的字",lines:[
    "最后一道咒语把黑袍人推回画框。画布上慢慢浮出一行字：",
    "「你还没走到那一步。等你走到，我会再来。」然后墨迹褪尽，画框又空了。"]}
  ]},
 {id:"ch6",title:"镜中的另一个人",label:"第一学年 · 终章（不是结局）",need:["mirror"],
  reward:[["体力","+5"],["魔力","+5"],["学识","+5"],["魅力","+5"],["勇气","+5"],["学院分","+20"]],
  after:"第一学年结束了。日记后面还有很多空白页，故事会一页一页继续写下去。",
  scenes:[
   {art:ART.mirror,title:"第七间教室",lines:[
    "这一次，门真的开了。房间里只有一张桌子，桌上摆着一面镜子。",
    "镜中的你穿着一件从没见过的长袍，比你年长几岁，神情是你还不熟悉的那一种笃定。"]},
   {art:ART.dawn,title:"照常醒来的城堡",lines:[
    "「你终于来了。」镜中的你说，「但这不是结局——只是第一年。日记后面还有很多空白页，我会一页一页写给你看。」",
    "光芒散去时天已经亮了。上课铃照常响起，长桌照常摆满银盘。你把日记收进箱底，下楼去吃早餐。你的霍格沃茨生活，还在继续。"]}
  ]},
 {id:"ch7",title:"第二学年 · 会呼吸的地图",label:"第二学年 · 待续",coming:true,need:[]},
 {id:"ch8",title:"第三学年 · 消失的学院杯",label:"第三学年 · 待续",coming:true,need:[]},
 {id:"ch9",title:"更往后的空白页",label:"长线更新中",coming:true,need:[]}
];
STORY_CHAPTERS.forEach(ch=>{if(!ch.coming)CUTSCENES["story_"+ch.id]={chapter:ch.label,scenes:ch.scenes}});
Object.assign(CUTSCENES,{
 headmaster:{chapter:"一次谈话",scenes:[
  {art:ART.corridor,title:"院长办公室门口",lines:[
   "早饭前，一位高年级在走廊叫住你：「院长想见你。现在。」",
   "你跟着他穿过画像走廊，心里把最近缺席的课数了一遍。石门上刻着一只石兽，它看了你一眼，才缓缓旋开。"]},
  {art:ART.portrait,title:"名册上的红笔",lines:[
   "院长没有提高声音，只是把名册转过来给你看——你的名字旁边，有三道细细的红线。",
   "「霍格沃茨不缺聪明的孩子，」她说，「缺的是会来的孩子。学院分我记下了，希望下星期这里干净一点。」",
   "你点点头。走出办公室时，走廊里的画像都装作没在看热闹。"]}
 ]}
});
function storyReady(ch){return !!ch&&!ch.coming&&S.clues&&ch.need.every(c=>S.clues.indexOf(c)>=0)}
function addClue(id,quiet){
  if(!S.clues)S.clues=[];
  if(S.clues.indexOf(id)>=0)return false;
  S.clues.push(id);const c=CLUES[id]||{n:clueName(id),how:""};
  addJournal("线索",c.n+(quiet?"":" —— "+c.how));
  if(!quiet)toast("✦ 发现线索 · "+c.n);
  checkStory();saveGame();renderHUD();return true;
}
function checkStory(){
  const ch=STORY_CHAPTERS[S.storyChapter];
  if(ch&&storyReady(ch)&&!S.flags["hint_"+ch.id]){
    S.flags["hint_"+ch.id]=true;
    addJournal("主线","线索已经凑齐。「"+ch.title+"」可以在「主线」手记里阅读了。");
    toast("✦ 主线章节可阅读 · "+ch.title);
  }
}
function storyHintText(){
  if(!S||S.chapter<5||typeof STORY_CHAPTERS==="undefined")return"";
  const ch=STORY_CHAPTERS[S.storyChapter];
  return ch&&storyReady(ch)?" <span style='color:#c9a227'>· ✦ 主线「"+ch.title+"」已可阅读（点顶部「主线」）</span>":"";
}
function openStoryBook(){
  if(!S.clues)S.clues=[];if(!S.storyDone)S.storyDone=[];
  const total=STORY_CHAPTERS.filter(c=>!c.coming).length;
  let h=`<p class='lead'>第 ${S.year||1} 学年 · <b>《没有署名的日记》</b><br><span class='small'>这是一段长线故事：靠在城堡里生活、上课、交朋友、探索慢慢攒齐线索，一章一章读下去。第一学年只是开始。</span></p>`+
   `<p class='small' style='margin-top:8px'>进度：已读 <b>${S.storyDone.length} / ${total}</b> 章 · 已获得线索 <b>${S.clues.length} / ${Object.keys(CLUES).length}</b></p><div class='rule'></div>`;
  STORY_CHAPTERS.forEach((ch,i)=>{
    const done=S.storyDone.indexOf(ch.id)>=0,ready=storyReady(ch),cur=i===S.storyChapter;
    if(ch.coming){h+="<div class='story-ch locked'><div class='s'>"+ch.label+"</div><div class='t'>？？？</div><div class='d'>后续学年 · 持续更新中</div></div>";return}
    if(done){h+="<div class='story-ch done'><div class='s'>✓ 已阅读 · "+ch.label+"</div><div class='t'>"+ch.title+"</div></div>";return}
    if(ready&&cur){h+="<div class='story-ch' style='border-left-color:#c9a227'><div class='s' style='color:#8a5a1a'>✦ 线索齐了 · 可以阅读</div><div class='t'>"+ch.title+"</div><div class='d'>"+ch.label+"</div><div style='margin-top:8px'><button class='btn sm' onclick='readStoryChapter("+i+")'>阅读本章 →</button></div></div>";return}
    if(ready){h+="<div class='story-ch'><div class='s'>✦ 线索已齐 · "+ch.label+"</div><div class='t'>"+ch.title+"</div><div class='d'>先读完前面的章节，故事才会接着往下走。</div></div>";return}
    if(cur){
      h+="<div class='story-ch'><div class='s'>▶ 当前章节 · "+ch.label+"</div><div class='t'>"+ch.title+"</div><div class='d'>还需要线索：</div>";
      ch.need.forEach(c=>{const got=S.clues.indexOf(c)>=0,cl=CLUES[c]||{n:clueName(c),how:""};
        h+="<div style='font-size:11px;margin:3px 0;color:"+(got?"#3a7a4a":"#8a6a4a")+"'>"+(got?"✓ ":"○ ")+cl.n+" <span style='opacity:.7'>· "+cl.how+"</span></div>"});
      h+="</div>";return;
    }
    h+="<div class='story-ch locked'><div class='s'>"+ch.label+"</div><div class='t'>？？？</div><div class='d'>先读完前面的章节</div></div>";
  });
  /* 黑袍人挑战：第四章读完后出现 */
  if(S.storyDone.indexOf("ch4")>=0&&S.clues.indexOf("duel")<0&&S.storyDone.indexOf("ch5")<0){
    h+="<div class='rule'></div><div style='background:rgba(160,50,40,.10);border:1px solid #a03228;border-radius:4px;padding:12px'><div class='small' style='color:#8a2a20'>⚔ 画像走廊尽头，那幅空画框今晚好像有了影子……</div><div style='margin-top:9px'><button class='btn sm' onclick='acceptStoryDuel()'>举起魔杖 · 接受挑战</button></div></div>";
  }
  if(S.clues.length){h+="<div class='rule'></div><p class='small' style='letter-spacing:1px;color:var(--gold)'>已记下的线索</p><p class='small' style='margin-top:6px;line-height:1.9'>"+S.clues.map(c=>clueName(c)).join(" · ")+"</p>"}
  h+="<div class='rule'></div><p class='small center' style='opacity:.7'>七年之后有终局，但没有标准答案。慢慢过你的学年，故事会一直往下写。</p>";
  showModal("主线手记",h);
}
function acceptStoryDuel(){closeModal();startBattle("story",null)}
function readStoryChapter(i){
  const ch=STORY_CHAPTERS[i];if(!ch||ch.coming||!storyReady(ch)||i!==S.storyChapter)return;
  closeModal();
  playCut("story_"+ch.id,()=>{
    if(!S.storyDone)S.storyDone=[];S.storyDone.push(ch.id);S.storyChapter=Math.max(S.storyChapter||0,i+1);
    applyFx(ch.reward);
    (ch.grant||[]).forEach(c=>addClue(c,true));
    addJournal("主线","读完了「"+ch.title+"」。");
    if(ch.id==="ch6"){S.flags.year1Done=true;addJournal("学年","第一学年结束了。日记后面还有很多空白页——故事还在继续。")}
    checkStory();renderHUD();saveGame();
    showModal("主线 · "+ch.title,`<p class='lead'>${ch.after}</p>${fxHtml(ch.reward)}<p class='small center' style='margin-top:12px;opacity:.75'>${i+1<STORY_CHAPTERS.length&&!STORY_CHAPTERS[i+1].coming?"下一段故事需要新的线索。继续在城堡里生活吧。":"第一学年的故事暂告一段落，但你的学年还在继续。"}</p>`);
  });
}
function openSpellbook(){
  if(!S.cards)S.cards=[];
  const owned=S.cards.slice();
  FRIENDS.forEach(f=>{if((S.relations[f.id]||0)>=25)owned.push("friend_"+f.id)});
  let h=`<p class='lead'>你的咒语书 · 决斗时可打出的卡牌。<br><span class='small'>上课、推进主线、赢下决斗都会解锁新咒语；和朋友好感度到 25 会出现伙伴卡。</span></p><div class='rule'></div>`;
  h+="<p class='small' style='color:var(--gold);letter-spacing:1px'>已掌握（"+owned.length+"）</p><div style='display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px;margin-top:9px'>";
  owned.forEach(id=>{const c=CARDS[id];if(!c)return;h+="<div style='border:1px solid var(--line);border-left:3px solid "+({attack:"#a03228",defend:"#2b5a8a",buff:"#b8892b",control:"#6a4a8a"})[c.type]+";border-radius:3px;padding:8px 10px;background:rgba(255,255,255,.3)'><div style='font-size:12.5px'><b>"+c.n+"</b> <span class='small'>· "+c.cost+" 魔力</span></div><div style='font-size:11px;color:var(--ink2);line-height:1.6;margin-top:3px'>"+c.d+"</div></div>"});
  h+="</div><div class='rule'></div><p class='small' style='color:var(--gold);letter-spacing:1px'>尚未学会</p>";
  Object.keys(CARDS).forEach(id=>{if(owned.indexOf(id)>=0||CARDS[id].hidden)return;const c=CARDS[id];h+="<div style='font-size:11.5px;padding:5px 0;border-bottom:1px dashed var(--line);color:var(--ink2)'>？？？ <span style='opacity:.75'>· "+(c.from||"课堂与探险中学会")+"</span></div>"});
  h+="<div class='rule'></div><p class='small center' style='opacity:.7'>去上课、去交朋友、去决斗俱乐部——卡牌会一张张多起来。</p>";
  showModal("咒语书",h);
}
function exploreHall(){const t=pick(["楼梯在你脚下忽然转了个方向。你扶住墙，等它停下来。","一幅画像里的骑士抱怨他的画框被挪歪了三英寸，坚持要你主持公道。","你在走廊捡到一张巧克力蛙卡片，上面的巫师冲你眨了眨眼。","皮皮鬼从天花板垂下来，抢走你的帽子扔进花瓶。你决定不追究。"]);
  const fresh=dailyOnce("exploreHall");if(fresh)mod("courage",2);
  addJournal("探索",t);showModal("城堡一角",`<p class="lead">${t}</p>`+(fresh?fxHtml([["勇气","+2"]]):"<p class='small center' style='margin-top:10px;opacity:.7'>（这段走廊今天已经逛过了）</p>"));saveGame()}
function openInventory(){
const counts={};(S.items||[]).forEach(x=>{counts[x]=(counts[x]||0)+1});
const keys=Object.keys(counts),desc={"巧克力蛙":"会动的巫师卡藏在巧克力里。食用恢复体力与魔力。","礼服长袍":"霍格沃茨学生的黑色校袍。","一年级课本套装":"一年级必修课程教材。","家中小金库":"古灵阁登记的家庭金库。"};
let html='<p class="small">随身携带 '+keys.reduce((n,k)=>n+counts[k],0)+' 件物品</p>';
html+=keys.length?keys.map(k=>'<div class="bag-row"><div><b>'+k+'</b><p class="small">'+(desc[k]||"旅途中获得的物品。")+'</p><span class="small">数量 ×'+counts[k]+'</span></div>'+(k==="巧克力蛙"?'<button class="btn sm" onclick="useInventoryItem(&quot;巧克力蛙&quot;)">食用</button>':"")+'</div>').join(""):'<p class="lead">背包空空的。去商店看看，或在旅途中寻找物品吧。</p>';
html+="<div class=\"rule\"></div><p class=\"small\">收藏卡片："+((S.wizardCards||[]).join("、")||"尚无")+"</p>";showModal("随身背包",html);
}
function useInventoryItem(name){const i=S.items.indexOf(name);if(i<0){toast("物品不存在");return}if(name==="巧克力蛙"){S.items.splice(i,1);mod("energy",8);mod("mana",5);S.wizardCards=S.wizardCards||[];S.wizardCards.push("巧克力蛙卡片");addJournal("背包","吃掉了一只巧克力蛙，卡片留了下来。");saveGame();renderHUD();openInventory();toast("体力 +8 · 魔力 +5")}}
function openDiary(){openDiaryPage(0)}
function openDiaryPage(page){const all=(Array.isArray(S.journal)?S.journal:[]).slice().reverse(),size=25,total=Math.max(1,Math.ceil(all.length/size));page=clamp(Number(page)||0,0,total-1);const items=all.slice(page*size,(page+1)*size);const html=`<p class='small' style='margin-bottom:12px'>共记录 ${all.length} 件往事 · 按时间倒序排列 · 第 ${page+1}/${total} 页</p>`+(items.length?items.map(j=>`<div style='border-left:2px solid var(--gold);padding:3px 0 9px 13px;margin-left:5px;font-size:12px;line-height:1.7;color:var(--ink2)'><div style='color:var(--gold);font-size:11px'>第${j.year||1}学年 · ${j.date||"旧记录"} · ${j.tag}</div>${j.text}</div>`).join(""):"<p class='lead'>日记还是空白的。你的霍格沃茨生活还没留下记录。</p>")+`<div style='display:flex;justify-content:space-between;align-items:center;margin-top:12px'><button class='btn sm ghost' onclick='openDiaryPage(${Math.max(0,page-1)})' ${page===0?"disabled":""}>← 更新的记录</button><span class='small'>${page+1} / ${total}</span><button class='btn sm ghost' onclick='openDiaryPage(${Math.min(total-1,page+1)})' ${page>=total-1?"disabled":""}>更早的记录 →</button></div>`;showModal("我的魔法日记",html)}
function openProfile(){const subj=Object.keys(S.subjects).map(k=>SUBJECTS[k].name+" ×"+S.subjects[k]).join(" · ")||"还没有上过课";
  showModal("档案",`<p class="lead">${escHtml(S.name)} · ${S.house?HOUSES[S.house].name+"学院":"尚未分院"} · 入学第 ${S.day} 天</p><div class='rule'></div><p class='small'>血统：${S.origin?.bloodline||"未记录"} · 家境：${S.origin?.family||"未记录"} · 天赋：${S.origin?(window.HWCharacter&&window.HWCharacter.talentHintHtml?window.HWCharacter.talentHintHtml(S.origin.talent):S.origin.talent):"未记录"}</p><p class='small'>魔杖：${((window.HWCharacter&&window.HWCharacter.wands||WANDS).find(w=>w.id===S.wand)||{}).name||"尚未匹配"}</p><p class='small'>课程：${subj}</p><p class='small' style='margin-top:8px'>随身物品：${S.items.join(" · ")||"无"}</p><p class='small' style='margin-top:8px'>学院分 ${S.stats.points} ｜ 加隆 ${S.gold}</p><div class='rule'></div><button class='btn sm ghost' onclick='if(confirm("重新开始？当前进度将清除。")){localStorage.removeItem("hw_save");location.reload()}'>重新入学</button>`)}

/* ===================== 绘画工具 ===================== */
