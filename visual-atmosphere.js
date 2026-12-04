/* Hogwarts Life · visual-atmosphere.js
 * 纯代码画面增强：在原场景绘制完成后叠加天气粒子、时段光照、暗角与魔法微尘。
 * 不改动任何既有场景 draw 逻辑，只在渲染末尾追加一层，因此不会破坏互动坐标与自检。
 */
"use strict";

/* ---------- 轻量伪随机（与场景 hash 解耦，避免影响既有动画） ---------- */
function ATM_hash(n){const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}

/* ---------- 当前天气 / 时段（读取已有探索系统的判定，缺省安全） ---------- */
function ATM_weather(){
  try{if(window.HWWorldExpansion&&typeof window.HWWorldExpansion.weather==="function")return window.HWWorldExpansion.weather()||"晴"}catch(e){HWSoft.warn("visual-atmosphere",e)}
  return "晴";
}
function ATM_period(){return (typeof S!=="undefined"&&S&&typeof S.period==="number")?S.period:1}
function ATM_night(){return ATM_period()>=3||/星夜|夜/.test(ATM_weather())}
function ATM_term(){
  try{if(window.HWWorldExpansion&&typeof window.HWWorldExpansion.term==="function")return window.HWWorldExpansion.term()}catch(e){HWSoft.warn("visual-atmosphere",e)}
  return "";
}

/* ---------- 粒子池：按天气种类预先生成稳定坐标，随时间漂移 ---------- */
const ATM_POOL=(function(){
  const pools={rain:[],snow:[],dust:[],leaf:[],star:[]};
  for(let i=0;i<150;i++){
    pools.rain.push({x:ATM_hash(i)*960,y:ATM_hash(i+900)*600,s:.6+ATM_hash(i+300)*.7,l:12+ATM_hash(i+600)*16});
    pools.snow.push({x:ATM_hash(i+100)*960,y:ATM_hash(i+1100)*600,r:.8+ATM_hash(i+400)*2.2,s:.3+ATM_hash(i+700)*.6,ph:ATM_hash(i+800)*6.28});
    pools.dust.push({x:ATM_hash(i+200)*960,y:ATM_hash(i+1200)*600,r:.4+ATM_hash(i+500)*1.1,ph:ATM_hash(i+900)*6.28});
    pools.leaf.push({x:ATM_hash(i+300)*960,y:ATM_hash(i+1300)*600,r:1.6+ATM_hash(i+510)*2,ph:ATM_hash(i+950)*6.28});
    pools.star.push({x:ATM_hash(i+400)*960,y:ATM_hash(i+1400)*240,r:.5+ATM_hash(i+520)*1.1,ph:ATM_hash(i+980)*6.28});
  }
  return pools;
})();

/* ---------- 各类天气绘制 ---------- */
function ATM_drawRain(c,t){
  c.save();c.strokeStyle="rgba(170,200,235,.34)";c.lineWidth=1;
  for(const p of ATM_POOL.rain){
    const y=((p.y+t*310*p.s)%640)-20,x=(p.x+t*46*p.s)%960;
    c.beginPath();c.moveTo(x,y);c.lineTo(x-5,y+p.l);c.stroke();
  }
  c.restore();
}
function ATM_drawSnow(c,t,heavy){
  c.save();
  const n=heavy?110:62;
  for(let i=0;i<n;i++){
    const p=ATM_POOL.snow[i];
    const y=((p.y+t*(26+p.s*46))%620)-10,x=(p.x+Math.sin(t*.7+p.ph)*22+960)%960;
    c.globalAlpha=.45+ATM_hash(i+1700)*.5;c.fillStyle="#ffffff";
    c.beginPath();c.arc(x,y,p.r,0,7);c.fill();
  }
  c.globalAlpha=1;c.restore();
}
function ATM_drawFog(c,t){
  c.save();
  for(let i=0;i<5;i++){
    const y=110+i*95+Math.sin(t*.18+i)*10;
    const g=c.createLinearGradient?c.createLinearGradient(0,y-46,0,y+46):null;
    if(g){g.addColorStop(0,"rgba(210,220,235,0)");g.addColorStop(.5,"rgba(210,220,235,.075)");g.addColorStop(1,"rgba(210,220,235,0)");c.fillStyle=g}
    else c.fillStyle="rgba(210,220,235,.05)";
    c.fillRect(0,y-46,960,92);
    const x=((t*12+i*240)%1400)-220;
    c.fillStyle="rgba(225,232,242,.045)";c.beginPath();c.ellipse(x,y+18,190,26,0,0,7);c.fill();
  }
  c.restore();
}
function ATM_drawStars(c,t){
  c.save();
  for(let i=0;i<74;i++){
    const p=ATM_POOL.star[i],tw=.45+.55*Math.abs(Math.sin(t*1.1+p.ph));
    c.globalAlpha=tw*.75;c.fillStyle="#fff4d2";c.beginPath();c.arc(p.x,p.y,p.r,0,7);c.fill();
  }
  c.globalAlpha=1;c.restore();
}
function ATM_drawLeaves(c,t){
  c.save();
  for(let i=0;i<26;i++){
    const p=ATM_POOL.leaf[i];
    const y=((p.y+t*(34+p.r*10))%620)-10,x=(p.x+Math.sin(t*.9+p.ph)*30+960)%960;
    c.globalAlpha=.5;c.fillStyle=i%3?"rgba(196,124,52,.85)":"rgba(150,96,40,.8)";
    c.save();c.translate(x,y);c.rotate(t*.8+p.ph);c.beginPath();c.ellipse(0,0,p.r,p.r*.55,0,0,7);c.fill();c.restore();
  }
  c.globalAlpha=1;c.restore();
}
function ATM_drawDust(c,t){
  c.save();c.globalCompositeOperation="lighter";
  for(let i=0;i<46;i++){
    const p=ATM_POOL.dust[i];
    const y=((p.y-t*(8+p.r*5))%620+620)%620,x=(p.x+Math.sin(t*.5+p.ph)*16+960)%960;
    c.globalAlpha=(.12+.18*(.5+.5*Math.sin(t*1.3+p.ph)))*(ATM_night()?1:.6);
    c.fillStyle="#ffe6a8";c.beginPath();c.arc(x,y,p.r,0,7);c.fill();
  }
  c.globalAlpha=1;c.restore();
}

/* ---------- 时段色调与暗角 ---------- */
function ATM_drawLight(c,t){
  const p=ATM_period();
  c.save();
  if(p===0){c.fillStyle="rgba(255,214,150,.055)";c.fillRect(0,0,960,600)}
  else if(p===2){c.fillStyle="rgba(255,168,96,.045)";c.fillRect(0,0,960,600)}
  else if(ATM_night()){
    c.fillStyle="rgba(10,16,40,.20)";c.fillRect(0,0,960,600);
    if(ATM_weather()==="晴"||ATM_weather()==="星夜")ATM_drawStars(c,t);
  }
  c.restore();
}
function ATM_drawVignette(c){
  c.save();
  const g=c.createRadialGradient?c.createRadialGradient(480,300,210,480,300,560):null;
  if(g){g.addColorStop(0,"rgba(0,0,0,0)");g.addColorStop(1,"rgba(4,6,14,.34)");c.fillStyle=g}
  else c.fillStyle="rgba(0,0,0,0)";
  c.fillRect(0,0,960,600);c.restore();
}

/* ---------- 主入口：在场景渲染末尾叠加 ---------- */
function ATM_compose(c,t){
  if(!c)return;
  const w=ATM_weather(),term=ATM_term();
  try{
    if(w==="小雨")ATM_drawRain(c,t);
    else if(w==="雪"||w==="晴雪"||w==="阴雪")ATM_drawSnow(c,t,w==="雪"||w==="阴雪");
    if(/雾|阴雪/.test(w))ATM_drawFog(c,t);
    if(term==="秋季学期"&&w==="晴")ATM_drawLeaves(c,t);
    ATM_drawLight(c,t);
    ATM_drawDust(c,t);
    ATM_drawVignette(c);
  }catch(e){/* 画面增强永不阻断游戏 */}
}

/* ---------- 环境旁白：让"此刻"栏随天气时段呼吸 ---------- */
function ATM_ambient(){
  const w=ATM_weather(),night=ATM_night(),term=ATM_term();
  if(night){
    if(/雪/.test(w))return "窗外雪光映着夜色，城堡静得能听见壁炉里木柴的轻响。";
    if(/雨/.test(w))return "夜雨敲着高窗，远处传来更夫渐远的脚步声。";
    if(/雾/.test(w))return "浓雾裹住塔楼，走廊尽头像化进了牛奶里。";
    if(/星夜|晴/.test(w))return "月光穿过彩窗，在石板地上投下淡淡的彩色光斑。";
    return "夜色沉下来，城堡的一扇扇窗陆续熄了灯。";
  }
  if(/雪/.test(w))return "窗外飘着雪，黑湖结了薄冰，空气冷得发亮。";
  if(/小雨/.test(w))return "细雨顺着彩窗往下淌，庭院里的石板泛着光。";
  if(/薄雾/.test(w))return "湖面升起薄雾，连禁林的轮廓都柔和了。";
  if(/多云/.test(w))return "云影掠过天花板，礼堂的光一明一暗。";
  if(term==="暑假")return "暑假的城堡空荡又安静，阳光斜斜地铺满长桌。";
  return "阳光透过彩窗洒进来，尘埃在光柱里缓缓浮动。";
}
try{
  if(typeof window.renderHUD==="function"){
    const oldHUD=window.renderHUD;
    HWHooks.chain("renderHUD",function(){
      const r=oldHUD.apply(this,arguments);
      try{
        const el=document.getElementById("narrative");
        if(el&&el.innerHTML&&!/atm-ambient/.test(el.innerHTML)){
          el.innerHTML+="<div class='atm-ambient' style='margin-top:8px;padding-top:8px;border-top:1px dashed rgba(201,162,39,.25);color:#9fb4cf;font-style:italic'>"+ATM_ambient()+"</div>";
        }
      }catch(e){HWSoft.warn("visual-atmosphere",e)}
      return r;
    },"atmHUD");
  }
}catch(e){HWSoft.warn("visual-atmosphere",e)}

/* ---------- 测试 API ---------- */
window.HWAtmosphere={
  weather:ATM_weather,period:ATM_period,night:ATM_night,compose:ATM_compose,ambient:ATM_ambient,pool:ATM_POOL,
  layers:["rain","snow","fog","stars","leaves","dust","light","vignette"],
  version:"20261203-51",
  test:function(){
    const poolOk=ATM_POOL.rain.length>=100&&ATM_POOL.snow.length>=100;
    const layersOk=this.layers.length===8;
    const ambientOk=typeof ATM_ambient()==="string"&&ATM_ambient().length>4;
    try{ATM_compose(typeof ctx!=="undefined"?ctx:null,1.23)}catch(e){return false}
    return poolOk&&layersOk&&ambientOk;
  }
};
