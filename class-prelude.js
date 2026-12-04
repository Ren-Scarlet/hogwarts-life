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
 charms:{id:"t02_charms_prelude_done",title:"魔咒课 · 弗立维教授",
  text:`推开高木门，教室里已经挤满了各院新生。前排靠窗的托比正趴在桌面上翻找备用墨水瓶，看见你立刻拿脚踢了踢旁边的空木凳。<br><br>讲台正中间，矮小的弗立维教授站在三摞厚书最顶上，戴着圆眼镜乐呵呵挥了一下魔杖。空气里立刻浮起四五个发银蓝微光的亮印子，“叮、叮、叮”接连闪了几下暗下去。<br><br>弗立维教授：“把背挺起来，一年级的小家伙们！别拿魔杖当搅锅的木勺使——魔法可不看谁嗓门亮。抬头盯着刚刚半空闪过的那几个光印：它们每次都会按固定的先后次序亮一遍；等光收回去，你得记准谁先亮、谁后亮，拿魔杖尖顺着那个次序一一点过去。手腕放活泛些，魔力自然就串起来了！来，先把夜路最管用的照明咒『荧光闪烁』试这一遍！”`,
  opts:[
   {label:"屏住呼吸盯紧光印亮过的顺序，松开手腕依次连点过去。",
    ok:"几道银蓝光印在半空连成一条清亮银线，杖尖“唰”地绽开一团干净稳定的雪白光球，把桌角墨水瓶照得亮堂堂的！弗立维教授激动得差点从厚书堆上蹦下来，拍着手尖声大笑：“妙极了！才第一回上手就能一口气接准顺序。今晚赶路最管用的荧光闪烁，你算记住了；把这串光印记准，基础咒式就会正式进你的咒语书。”"},
   {label:"中途差点晃神，凭记忆慢半拍顺着后几个光点补点上去。",
    ok:"中间顿了一下，杖尖先冒出一缕白烟才“噗”地亮出橘白色微光。弗立维教授笑眯眯探下身：“稳住了没跑偏就好！下去再多顺两遍手腕，基础咒式才算真进咒语书。”这一堂课撑下来了，荧光闪烁的用法记了个大概。"}
  ]},
 defense:{id:"t03_defense_prelude_done",title:"黑魔法防御术 · 训练木偶",
  text:`推开二楼尽头那扇沉重木门时，屋里的长桌全被推到了墙根，中间清出一大片铺着厚垫子的空地，摆着好几具包着铁皮和厚麻布的训练木偶。前排靠门边，艾琳早就坐得笔直把袖扣扣严了，旁边的菲比正探着脑袋研究木偶关节缝里露出来的铜丝。<br><br>站在空地前的黑魔法防御术教授身材精干，袖口高高挽到手肘，手里捏着一根布满划痕的旧魔杖，见新生坐定便拿杖尾“咚、咚”敲了两下木偶的铁胸甲。<br><br>黑魔法防御术教授：“把课本全合上。坐在椅子上背一年书，真让黑角落里会咬人的东西扑脸上，照样吓得连杖都握不住。眼珠子盯死这具木偶的肩膀——它动爪前头都有架势：见它把木棒往高处抡，说明要狠狠砸下来，你得趁早立住护盾硬吃这一记；要是看见它缩着肩膀压低身子憋着劲准备扑脸偷袭，千万别傻站着挨打，抢先一杖砸过去打断它！……别干瞪眼了，谁第一个站垫子上来过两招？”`,
  opts:[
   {label:"跨步走出人群拔出魔杖站到垫子对面：“教授，我来试试。”",
    ok:"木偶关节咔哒一响，高高抡起了右侧木棒。你死死盯住它肩膀起势，没有慌着乱出招，抢先在身前撑开一道护盾挡下沉重一砸，紧接着抓准木偶收棒露出的空档抖腕，杖尖迸开一团亮红的光正中胸口！“啪”地一声，木偶僵在原地不动了。教室里静了一瞬，随即响起一片压低的惊呼——场边的艾琳微不可察地挑了一下眉，托比差点把下巴掉下来。教授拿魔杖敲了敲木偶头顶：“还行，没慌得闭着眼乱甩杖，知道先看清楚对面动向再出手。等这堂课练达标，又会多两项自保的法子：云雾缥缈和火盾护身——不过得先上过魔咒学，把基础咒式学会才行。”"},
   {label:"看了一眼旁边跃跃欲试的艾琳，深呼吸一口跟着站过去：“我也想试试看。”",
    ok:"木偶的木棒堪堪擦着袍袖落下，你靠着护盾和抢先出杖撑住了这一轮。教授点头记下你的名字：“反应快过绝大多数同级了。唯一就是收手稍微慢半步，下次看准对面晃神立刻补上去。等这堂课练达标，云雾缥缈和火盾护身才会加进咒语书——前提是你已经上过魔咒学、学会了基础咒式。”"}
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
 choose:function(sub,i){
  const p=PRELUDE[sub],pend=HWClassPrelude._pending;
  if(!p||!pend||pend.sub!==sub||!p.opts[i])return;
  const s=state();if(s){s.flags=s.flags||{};s.flags[p.id]=true}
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
   all.indexOf("云雾缥缈")>=0&&all.indexOf("火盾护身")>=0&&
   all.indexOf("红火花冲击")<0&&all.indexOf("奇洛")<0&&all.indexOf("功能解锁")<0&&
   all.indexOf("进入小游戏")<0&&!/今天上午/.test(all)&&marks.indexOf("classPrelude")>=0;
 }
};

function install(){
 if(typeof window.startSchoolGame!=="function"||window.startSchoolGame.__classPrelude)return;
 const old=window.startSchoolGame;
 const wrapped=function(a){
  const sub=a&&a.subject;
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
