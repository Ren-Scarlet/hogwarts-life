/* Hogwarts Life · 公共工具（必须最先加载）
 * 1) escHtml：所有拼进 innerHTML 的文本都要先过这一层，避免名字里的 < & 破坏页面。
 * 2) HWShared.scene：各扩展模块共用的「注册可进入房间」工厂，避免整段复制粘贴。
 * 3) HWSoft.warn：出错时留一条日志，不再全部静默吞掉。
 */
(function(){
"use strict";
if(window.__hwUtilsLoaded)return;
window.__hwUtilsLoaded=true;

window.escHtml=function(x){
  return String(x==null?"":x).replace(/[&<>"']/g,function(c){
    return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];
  });
};

window.HWSoft={
  enabled:true,
  warn:function(scope,e){
    if(!this.enabled)return;
    try{if(window.console&&console.warn)console.warn("[霍格沃茨生活] "+scope,e);}catch(_){}
  }
};

/* 全局函数包装登记表。
   以前每个模块都直接 window.X = 新函数，后加载的模块会把前一个模块留下的标记覆盖掉，
   导致自检误报、调试线索丢失。现在统一走 chain()：自动继承旧函数的所有标记。 */
window.HWHooks={
  chain:function(name,fn,tag){return this.chainOn(window,name,fn,tag)},
  chainOn:function(obj,name,fn,tag){
    if(typeof fn!=="function")return fn;
    var old=obj&&obj[name],tags=[];
    try{
      if(old&&Array.isArray(old.__hwTags))tags=old.__hwTags.slice();
      Object.keys(old||{}).forEach(function(k){
        if(k!=="__hwTags"&&!(k in fn))fn[k]=old[k];
      });
    }catch(e){HWSoft.warn("继承标记 "+name,e)}
    if(Array.isArray(fn.__hwTags))fn.__hwTags.forEach(function(t){if(tags.indexOf(t)<0)tags.push(t)});
    if(tag&&tags.indexOf(tag)<0)tags.push(tag);
    fn.__hwTags=tags;
    tags.forEach(function(t){fn["__"+t]=true});
    if(obj)obj[name]=fn;
    return fn;
  },
  marks:function(name){var f=window[name];return f&&f.__hwTags?f.__hwTags.slice():[]}
};

window.HWShared={
  /* 把一条地点配置注册成可走进去的场景；已存在则跳过，并自动补双向路线。 */
  scene:function(r){
    try{
      if(typeof SCENES==="undefined"||!r||SCENES[r.id])return;
      var back=SCENES[r.exitTo]?SCENES[r.exitTo].name:"走廊";
      var name=r.name,icon=r.icon,desc=String(r.desc||""),tips=String(r.tips||"");
      SCENES[r.id]={
        name:name,spawn:{x:480,y:470},hint:desc,text:desc,
        bounds:{x0:36,y0:100,x1:924,y1:548},walls:[],lights:[{x:480,y:280,r:220}],
        draw:function(c,t){
          c.fillStyle="#161a26";c.fillRect(0,90,960,460);c.globalAlpha=.12;c.fillStyle="#c9a227";c.fillRect(60,150,840,300);c.globalAlpha=1;
          c.strokeStyle="#c9a227";c.lineWidth=3;c.strokeRect(60,150,840,300);c.fillStyle="#efe0bd";c.font="22px Georgia,serif";c.textAlign="center";c.fillText(name,480,132);
          c.globalAlpha=.3;c.fillStyle="#c9a227";c.beginPath();c.arc(480,330,54+Math.sin(t*1.6)*4,0,Math.PI*2);c.fill();c.globalAlpha=1;
          c.fillStyle="#fff2cf";c.font="42px Georgia,serif";c.fillText(icon,480,346);
        },
        spots:[{x:480,y:330,r:44,label:name+" · 查看",icon:"✦",fn:function(){
          if(typeof showModal==="function")showModal(name,"<p class='lead'>"+escHtml(desc)+"</p><p class='small'>"+escHtml(tips)+"</p>");
        }}],
        exits:[{x:406,y:514,w:148,h:26,label:"返回"+back,to:r.exitTo}]
      };
      if(typeof ROUTES!=="undefined"){
        if(!ROUTES[r.id])ROUTES[r.id]=[r.exitTo];else if(ROUTES[r.id].indexOf(r.exitTo)<0)ROUTES[r.id].push(r.exitTo);
        if(ROUTES[r.exitTo]&&ROUTES[r.exitTo].indexOf(r.id)<0)ROUTES[r.exitTo].push(r.id);
      }
    }catch(e){HWSoft.warn("注册场景 "+r.id,e)}
  }
};
})();
