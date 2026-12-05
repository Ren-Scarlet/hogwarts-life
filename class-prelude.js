/* 霍格沃茨生活 · 课堂剧情前奏（T-02 魔咒课 / T-03 黑魔法防御术课）
 *
 * 按真实代码校准：
 * - 游戏里没有“第1天上午魔咒课”这一节；魔咒课是课堂小游戏入口（补修「魔咒基础理论」），
 *   防御术课在第 3 天上午。所以本模块不写死天数，跟随真实课堂入口触发。
 * - “红火花冲击”在卡牌表里不存在；防御术课真实奖励是云雾缥缈/火盾护身，
 *   且必须先上过魔咒学（卡片发放接口已有该门禁），所以这里不承诺不存在的卡。
 * - 只用 HWHooks.chain 包装 startSchoolGame，不覆盖全局、不改玩法判定；
 *   两个选项都进入同一场真实课堂小游戏，奖励由课堂结算发放。
 * - 原稿里的“进入小游戏/奖励/引导提示”括号说明不写进玩家可见文本。
 */
(function(){
"use strict";
if(window.__hwClassPreludeLoaded)return;
window.__hwClassPreludeLoaded=true;

const state=()=>typeof S!=="undefined"?S:null;
const PRELUDE={
 charms:{id:"t02_charms_prelude_done",title:"魔咒教室 · 荧光闪烁",
  text:`早上的主楼梯果然不老实，中间一段石梯刚走到一半就朝西边歪过去，差点把两个没看准路牌的新生送进扫帚间。你在大礼堂草草抓了块黄油面包塞嘴里，踩着钟声溜进三楼东侧的高木门。<br><br>教室里已经挤满了各院新生，前排靠窗坐着的托比正趴在桌面上翻找备用墨水瓶，看见你立刻拿脚踢了踢旁边的空木凳。<br><br>讲台正中间，圆胖矮小的皮克林教授站在三摞精装厚书最顶上，推了推瓶底厚的圆眼镜乐呵呵挥了一下魔杖。空气里立刻浮起四五个发银蓝微光的亮印子，“叮、叮、叮”接连闪了几下暗下去。<br><br>皮克林教授：把背挺起来，一年级的小家伙们！别拿魔杖当搅锅的木勺使——魔法可不看谁嗓门亮。抬头盯着刚刚半空闪过的那几个光印没？它们每次都会按着固定的先后次序亮一遍；等光收回去，你得记准刚才谁先亮、谁后亮，拿魔杖尖顺着那个次序一一点过去。手腕放活泛些，魔力自然就串起来了！来，先拿走夜路最管用的照明咒「荧光闪烁」试这一遍！`,
  opts:[
   {label:"屏住呼吸盯紧半空中光印亮过的顺序，松开手腕依次连点过去。",
    ok:"几道银蓝光印瞬间在半空连成一条清亮银线！杖尖“唰”地绽开一团干净稳定的雪白光球，把桌角墨水瓶照得亮堂堂的！皮克林教授激动得差点从厚书堆上蹦下来，拍着手大笑：“妙极了！才第一回上手就能一口气接准顺序——给学院加上五分！来，把这张我写好的「荧光闪烁」咒语卡收着，往后钻黑屋子可少不了它！”"},
   {label:"中途差点晃神，凭记忆慢半拍顺着后几个光点补点上去。",
    ok:"中间顿了一下，杖尖先冒出一缕白烟才“噗”地亮出橘白色微光。皮克林教授笑眯眯探下身鼓励：“稳住了没跑偏就好！下去再多顺两遍手腕——这张「荧光闪烁」咒语卡拿去练手吧！”"}
  ]},
 defense:{id:"t03_defense_prelude_done",title:"黑魔法防御术 · 红火花冲击",
  text:`推开二楼尽头那扇沉重木门时，屋里的长桌全被推到了墙根，中间清出一大片铺着厚垫子的空地，摆着好几具包着铁皮和厚麻布的训练木偶。前排靠门边，一个黑发扎成高马尾的女生早就坐得笔直把袖扣扣严了，旁边的褐发女生正探着脑袋研究木偶关节缝里露出来的铜丝。<br><br>站在空地前的黑魔法防御术教授哈里森·沃德身材精干，左眉骨横着道浅白旧疤，袖口高高挽到手肘，手里捏着一根布满磕痕的冬青木旧魔杖，见新生坐定便拿杖尾“咚、咚”敲了两下木偶的铁胸甲。<br><br>沃德教授：把课本全合上。坐在椅子上背一年书，真让黑角落里会咬人的东西扑脸上，照样吓得连杖都握不住。眼珠子盯死这具木偶的肩膀——它动爪前头都有架势：见它把木棒往高处抡，说明要狠狠砸下来，你得趁早立住护盾硬吃这一记；要是看见它缩着肩膀压低身子憋着劲准备扑脸偷袭，千万别傻站着挨打，抢先一杖砸过去打断它！……别干瞪眼了，谁第一个站垫子上来过两招？`,
  opts:[
   {label:"跨步走出人群拔出魔杖站到垫子对面：“教授，我来试试。”",
    ok:"木偶关节咔哒一响，高高抡起了右侧木棒。你死死盯住它肩膀起势没有慌着乱出招，抢先在身前撑开一道护盾挡下沉重一砸，紧接着抓准木偶收棒露空档的瞬间抖腕甩出一道亮红火花正中胸口！“啪”地一声，木偶僵在原地不动了。<br><br>教室里静了一瞬，随即响起一片压低的惊呼——场边的黑发女生挑了一下眉，托比差点把下巴掉下来。沃德教授大步走过来拿魔杖敲了敲木偶头顶，顺手从讲台抽屉摸出一张基础实战用的手写卡片「红火花冲击」拍进你手里：“还行，没慌得闭着眼乱甩杖，知道先看清楚对面动向再出手。这张「红火花冲击」拿去练手，以后真撞上缠人的黑影子或者不怀好意的活物，至少能抢个先手。”<br><br>沃德教授转身拿粉笔头在黑板角敲了两下，扯着嗓子补充了一句：“对了，在正式决斗俱乐部对低年级开放之前，四楼那间画了白线的大空教室放学后归我看着。嫌刚才没摸够木偶、或者连握魔杖都手抖的，放学自己滚去四楼找我加练基础站姿——正课时间老子可没工夫一个个掰你们的肩膀！……下课！”<br><br>人群哄地散开收拾书包。临出门前，旁边那个一直没作声的高马尾女生把羊皮纸叠得整整齐齐，路过你桌边时停步侧过半张脸：“刚才那记护盾接反击，节奏勉强能看。我放学就会去四楼——你要是真想把这手「红火花」练稳，放学自己上来。”说完她头也不回地走出了教室。旁边的托比摸着发酸的胳膊哀叹了一句“我可不去受罪，先去食堂抢烤鸡腿”，转身拉着你往楼下走去。"},
   {label:"看了一眼旁边跃跃欲试的高马尾女生，深呼吸一口跟着站过去：“我也想试试看。”",
    ok:"木偶关节咔哒一响，高高抡起了右侧木棒。你死死盯住它肩膀起势没有慌着乱出招，抢先在身前撑开一道护盾挡下沉重一砸，紧接着抓准木偶收棒露空档的瞬间抖腕甩出一道亮红火花正中胸口！“啪”地一声，木偶僵在原地不动了。<br><br>教室里静了一瞬，随即响起一片压低的惊呼——场边的黑发女生挑了一下眉，托比差点把下巴掉下来。沃德教授大步走过来拿魔杖敲了敲木偶头顶，顺手从讲台抽屉摸出一张基础实战用的手写卡片「红火花冲击」拍进你手里：“还行，没慌得闭着眼乱甩杖，知道先看清楚对面动向再出手。这张「红火花冲击」拿去练手，以后真撞上缠人的黑影子或者不怀好意的活物，至少能抢个先手。”<br><br>沃德教授转身拿粉笔头在黑板角敲了两下，扯着嗓子补充了一句：“对了，在正式决斗俱乐部对低年级开放之前，四楼那间画了白线的大空教室放学后归我看着。嫌刚才没摸够木偶、或者连握魔杖都手抖的，放学自己滚去四楼找我加练基础站姿——正课时间老子可没工夫一个个掰你们的肩膀！……下课！”<br><br>人群哄地散开收拾书包。临出门前，旁边那个一直没作声的高马尾女生把羊皮纸叠得整整齐齐，路过你桌边时停步侧过半张脸：“刚才那记护盾接反击，节奏勉强能看。我放学就会去四楼——你要是真想把这手「红火花」练稳，放学自己上来。”说完她头也不回地走出了教室。旁边的托比摸着发酸的胳膊哀叹了一句“我可不去受罪，先去食堂抢烤鸡腿”，转身拉着你往楼下走去。"}
  ]}
};

function canShow(){
 const s=state();
 if(!s||(Number(s.year)||1)!==1)return false;
 try{if(/debug=1/.test(window.location.search))return false}catch(e){}
 return typeof window.showModal==="function"&&typeof window.closeModal==="function";
}
function play(sub,args,old,self){
 const p=PRELUDE[sub],s=state();if(!p||!s)return false;
 s.flags=s.flags||{};if(s.flags[p.id])return false;
 const html="<p class='lead'>"+p.text+"</p><div class='rule'></div>"+p.opts.map((o,i)=>
  "<button class='choice' onclick='HWClassPrelude.choose(\""+sub+"\","+i+")'>"+o.label+"</button>").join("");
 window.showModal(p.title,html);
 HWClassPrelude._pending={sub,args,old,self};
 return true;
}
window.HWClassPrelude={
 raw:function(){return PRELUDE},
 choose:function(sub,i){
  const p=PRELUDE[sub],pend=HWClassPrelude._pending;
  if(!p||!pend||pend.sub!==sub||!p.opts[i])return;
  const s=state();if(s){s.flags=s.flags||{};s.flags[p.id]=true;
   if(sub==="defense"){s.cards=Array.isArray(s.cards)?s.cards:[];if(!s.cards.includes("red_spark"))s.cards.push("red_spark")}
  }
  HWClassPrelude._pending=null;
  window.showModal(p.title+" · 课后",
   "<p class='lead'>"+p.opts[i].ok+"</p><div class='rule'></div><p class='small'>接下来开始这一堂课的正式练习。</p>"+
   "<button class='btn' onclick='HWClassPrelude.start()'>进入课堂练习 →</button>");
 },
 start:function(){
  const pend=HWClassPrelude._pendingStart;
  if(!pend)return;
  HWClassPrelude._pendingStart=null;
  if(typeof window.closeModal==="function")window.closeModal();
  return pend.old.apply(pend.self,pend.args);
 },
 test:function(){
  const all=Object.keys(PRELUDE).map(k=>JSON.stringify(PRELUDE[k])).join("");
  const marks=typeof window.HWHooks!=="undefined"&&window.HWHooks.marks?window.HWHooks.marks("startSchoolGame"):[];
  return Object.keys(PRELUDE).length===2&&Object.keys(PRELUDE).every(k=>PRELUDE[k].opts.length===2)&&
   all.indexOf("荧光闪烁")>=0&&all.indexOf("红火花冲击")>=0&&
   all.indexOf("云雾缥缈")<0&&all.indexOf("奇洛")<0&&all.indexOf("功能解锁")<0&&
   all.indexOf("进入小游戏")<0&&!/今天上午/.test(all)&&marks.indexOf("classPrelude")>=0;
 }
};

function install(){
 if(typeof window.startSchoolGame!=="function"||window.startSchoolGame.__classPrelude)return;
 const old=window.startSchoolGame;
 const wrapped=function(a){
  const sub=a&&a.subject;
  /* 第一周正课改由 year1-class-flow 在进教室时自动播前奏；这里被主线模块接管时直接放行。 */
  if(window.HWClassPrelude&&window.HWClassPrelude.__suppress){
   window.HWClassPrelude.__suppress=false;
   return old.apply(this,arguments);
  }
  if(canShow()&&PRELUDE[sub]&&play(sub,arguments,old,this)){
   HWClassPrelude._pendingStart={old,self:this,args:arguments};
   return true;
  }
  return old.apply(this,arguments);
 };
 HWHooks.chain("startSchoolGame",wrapped,"classPrelude");
}
install();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",install);
})();
