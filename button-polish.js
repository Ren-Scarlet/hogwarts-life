/* Hogwarts Life · 按钮美化
 * 用新素材「前往按钮.png」(羊皮纸长条+纸飞机) 与「返回按钮」(金色纸飞机) 重做按钮：
 * - 主按钮 .btn：羊皮纸长条底，右侧纸飞机，深墨字
 * - 幽灵按钮 .btn.ghost：浅色羊皮纸底
 * - 返回/继续：金色纸飞机图标
 * 纯增量样式层，在 ui-asset-skin 之后加载以覆盖。
 */
(function(){
"use strict";
if(window.__hwButtonPolishLoaded)return;
window.__hwButtonPolishLoaded=true;
const A=n=>"assets/ui/"+encodeURIComponent(n);
function BP_style(){
 if(document.getElementById("bpStyle"))return;
 const s=document.createElement("style");s.id="bpStyle";
 s.textContent=[
  /* 主按钮：整张羊皮纸长条铺底（左端平、右端纸飞机），端帽用 background 固定不拉伸中间文字 */
  ".btn,.topbar .row1>div:last-child .btn{",
  "  border:0!important;border-radius:3px!important;",
  "  background-image:url('"+A("btn_go_parchment.png")+"')!important;",
  "  background-repeat:no-repeat!important;background-size:100% 100%!important;background-color:transparent!important;",
  "  color:#5a3210!important;text-shadow:0 1px 0 rgba(255,244,214,.7)!important;",
  "  font-weight:bold!important;letter-spacing:1px;padding:8px 30px 8px 14px!important;min-height:32px;",
  "  box-shadow:0 2px 5px rgba(50,32,12,.24)!important;transition:.15s}",
  ".btn:hover{filter:brightness(1.06);transform:translateY(-1px)}",
  /* 幽灵按钮：同一素材但降饱和，表示次要操作 */
  ".btn.ghost,.topbar .row1>div:last-child .btn.ghost,.parchment .btn.ghost,.modal .btn.ghost{",
  "  background-image:url('"+A("btn_go_parchment.png")+"')!important;",
  "  background-size:100% 100%!important;border:0!important;",
  "  color:#5a3210!important;text-shadow:0 1px 0 rgba(255,244,214,.7)!important;opacity:.92}",
  ".btn.sm{padding:5px 26px 5px 12px!important;min-height:26px;font-size:12px!important}",
  /* 弹窗内按钮保持深字，避免皮肤覆盖成白字 */
  ".parchment .btn,.modal .btn{color:#5a3210!important;text-shadow:0 1px 0 rgba(255,244,214,.7)!important}",
  /* 返回/继续：金色纸飞机图标 */
  ".ui-back::before{content:'';display:inline-block;width:16px;height:16px;margin-right:6px;vertical-align:-3px;",
  "  background:url('"+A("btn_back_paperplane.png")+"') center/contain no-repeat;transition:.15s}",
  ".ui-next::after{content:'';display:inline-block;width:16px;height:16px;margin-left:6px;vertical-align:-3px;",
  "  background:url('"+A("btn_back_paperplane.png")+"') center/contain no-repeat;transform:scaleX(-1);transition:.15s}",
  /* 地点卡大按钮：用新素材整张，去掉旧渐变 */
  ".pcard-go .btn,.pcard .btn{background-image:url('"+A("btn_go_parchment.png")+"')!important;",
  "  background-size:100% 100%!important;border:0!important;color:#5a3210!important;",
  "  text-shadow:0 1px 0 rgba(255,244,214,.7)!important;font-size:15px!important;letter-spacing:2px}",
  /* 区域地图返回按钮 */
  ".rm-bar .btn{font-size:12.5px}"
 ].join("\n");
 document.head.appendChild(s);
}
function BP_moveLast(){
 const s=document.getElementById("bpStyle");if(s)document.head.appendChild(s);
}
BP_style();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",BP_moveLast);
else BP_moveLast();
window.HWButtonPolish={
 test:function(){
  const s=document.getElementById("bpStyle");
  return !!s&&s.textContent.indexOf("btn_go_parchment")>=0&&s.textContent.indexOf("btn_back_paperplane")>=0;
 }
};
})();
