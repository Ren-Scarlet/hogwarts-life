/* Hogwarts Life · HUD 素材小图标
 * 给顶部「背包」按钮与金币栏加真实素材图标，纯展示，不改任何逻辑。
 */
(function(){
"use strict";
if(window.__hwHudIconsLoaded)return;
window.__hwHudIconsLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);
function install(){
  /* 背包按钮 */
  const btns=Array.prototype.slice.call(document.querySelectorAll("button.btn"));
  const bag=btns.filter(b=>/背包/.test(b.textContent))[0];
  if(bag&&!bag.querySelector(".hud-ic")){
    const i=document.createElement("img");i.className="hud-ic";i.src=A("backpack.png");i.alt="";
    bag.insertBefore(i,bag.firstChild);
  }
  /* 金币栏：在 hudGold 前加加隆图标 */
  const gold=document.getElementById("hudGold");
  if(gold&&!gold.querySelector(".hud-coin")){
    const i=document.createElement("img");i.className="hud-coin";i.src=A("coin_galleon.png");i.alt="";
    gold.insertBefore(i,gold.firstChild);
  }
  /* renderHUD 会重建 hudGold 文本，包装它每次补齐图标 */
  if(typeof window.renderHUD==="function"&&!window.renderHUD.__hudIc){
    const old=window.renderHUD;
    const wrap=function renderHUD(){const r=old.apply(this,arguments);try{
      const g=document.getElementById("hudGold");
      if(g&&!g.querySelector(".hud-coin")){const i=document.createElement("img");i.className="hud-coin";i.src=A("coin_galleon.png");i.alt="";g.insertBefore(i,g.firstChild)}
    }catch(e){HWSoft.warn("hud-asset-icons",e)}return r};
    HWHooks.chain("renderHUD",wrap,"hudIc");
  }
}
function style(){
  if(document.getElementById("hudIcStyle"))return;
  const s=document.createElement("style");s.id="hudIcStyle";
  s.textContent=
    ".hud-ic{width:14px;height:14px;object-fit:contain;vertical-align:-2px;margin-right:5px;filter:drop-shadow(0 1px 1px rgba(0,0,0,.4))}"+
    ".hud-coin{width:15px;height:15px;object-fit:contain;vertical-align:-3px;margin-right:4px}";
  document.head.appendChild(s);
}
window.HWHudIcons={install:install,test:function(){const b=Array.prototype.slice.call(document.querySelectorAll("button.btn")).filter(x=>/背包/.test(x.textContent))[0];return !!document.getElementById("hudIcStyle")&&!!b&&!!b.querySelector(".hud-ic")}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",function(){style();install()});
else{style();install()}
})();
