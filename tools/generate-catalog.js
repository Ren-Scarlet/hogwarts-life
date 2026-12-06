"use strict";
/* 生成「写剧情」工作台用的内容清单：全部剧情卡、NPC 台词、地点描述。
 * 只读游戏运行时数据，不改任何游戏文件。输出 text-catalog.json。 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

const root = path.resolve(__dirname, "..");
const tempHtml = path.join(root, ".hw-catalog-run.html");
const outFile = path.join(root, "text-catalog.json");

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome", "/usr/bin/chromium", "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p)) || null;
}
function contentType(file) {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".json")) return "application/json; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  if (file.endsWith(".webp")) return "image/webp";
  if (file.endsWith(".png")) return "image/png";
  return "application/octet-stream";
}
const COLLECT = `
<pre id="CATALOG"></pre>
<script>
window.addEventListener("load",function(){setTimeout(function(){
 try{
  var s=(typeof S!=="undefined"&&S)||{};
  function txt(v){try{return String(typeof v==="function"?v(s):(v==null?"":v))}catch(e){return ""}}
  function fill(t){return txt(t).replace(/〔学院〕/g,"学院").replace(/〔你的名字〕/g,"你")}
  function cond(w){return w&&typeof w==="object"?JSON.parse(JSON.stringify(w)):{}}
  var api=window.HWStorylets;
  var events=api&&typeof api.allEvents==="function"?api.allEvents().map(function(e){
   return {id:e.id,title:fill(e.title),text:fill(e.text),place:e.place||"",core:!!e.core,when:cond(e.when),
    opts:(e.opts||[]).map(function(o){return {label:fill(o.label),ok:fill(o.ok),bad:fill(o.bad),
      stat:o.stat||null,dc:o.dc||0,fx:o.fx||null,fail:o.fail||null,when:cond(o.when)}})};
  }):[];
  var npcs=window.HWRoster&&typeof window.HWRoster.all==="function"?window.HWRoster.all().map(function(p){
   return {id:p.id,name:p.name||"",role:p.role||"",desc:p.desc||"",house:p.house||"",scene:p.scene||"",
    x:p.x||0,y:p.y||0,lines:(p.lines||[]).map(txt),close:(p.close||[]).map(txt),
    moments:Object.keys(p.moments||{}).reduce(function(o,k){o[k]=txt(p.moments[k]);return o},{}),
    final:txt(p.final)};
  }):[];
  var scenes=Object.keys(typeof SCENES!=="undefined"?SCENES:{}).map(function(id){var sc=SCENES[id];
   return {id:id,name:txt(sc.name),text:txt(sc.text),hint:txt(sc.hint)}});
  document.getElementById("CATALOG").textContent="CATALOGJSON="+JSON.stringify({events:events,npcs:npcs,scenes:scenes});
 }catch(e){document.getElementById("CATALOG").textContent="CATALOGERROR="+String(e&&e.stack||e)}
},1200)});
<\/script>`;

function build() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  fs.writeFileSync(tempHtml, html.replace("</body>", COLLECT + "</body>"));
}
function serve() {
  return http.createServer((req, res) => {
    let rel = decodeURIComponent(req.url.split("?")[0]);
    if (rel === "/") rel = "/index.html";
    const file = path.join(root, rel.replace(/^\/+/, ""));
    if (!file.startsWith(root)) { res.writeHead(403); res.end(); return; }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); res.end(); return; }
      res.writeHead(200, { "Content-Type": contentType(file), "Connection": "close" });
      res.end(data);
    });
  });
}
function genericStrings() {
  const files = fs.readdirSync(root).filter(f => f.endsWith(".js") &&
    f !== "integration-tests.js" && f !== "text-catalog.js");
  const out = [];
  files.forEach(file => {
    const src = fs.readFileSync(path.join(root, file), "utf8");
    const re = /(["'`])((?:\\.|(?!\1)[^\\]){8,}?)\1/g;
    let m;
    while ((m = re.exec(src))) {
      const text = m[2].replace(/\\n/g, "\n").replace(/\\'/g, "'").replace(/\\"/g, '"');
      if (!/[\u4e00-\u9fa5]{6,}/.test(text)) continue;
      const line = src.slice(0, m.index).split("\n").length;
      out.push({ id: file + ":" + line + ":" + out.length, file, line, text });
    }
  });
  return out;
}

function run() {
  const chrome = findChrome();
  if (!chrome) { console.error("找不到浏览器"); process.exit(1); }
  build();
  const server = serve();
  server.listen(0, "127.0.0.1", () => {
    const port = server.address().port;
    const args = ["--headless=new", "--disable-gpu", "--no-sandbox",
      "--virtual-time-budget=10000", "--dump-dom",
      "http://127.0.0.1:" + port + "/.hw-catalog-run.html?debug=1"];
    const child = spawn(chrome, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", d => stdout += d);
    child.stderr.on("data", d => stderr += d);
    const timer = setTimeout(() => child.kill(), 45000);
    child.on("error", e => { clearTimeout(timer); server.close(); console.error(e.message); process.exit(1); });
    child.on("close", () => {
      clearTimeout(timer); server.close();
      try { fs.unlinkSync(tempHtml); } catch (e) {}
      const out = stdout + stderr;
      const m = out.match(/CATALOGJSON=(\{[\s\S]*?\})<\//);
      if (!m) { console.error("清单生成失败：" + (out.match(/CATALOGERROR=([^\n<]*)/) || [,"未知错误"])[1]); process.exit(1); }
      let data;
      try { data = JSON.parse(m[1]); } catch (e) { console.error(e.message); process.exit(1); }
      data.strings = genericStrings();
      data.version = Date.now();
      fs.writeFileSync(outFile, JSON.stringify(data));
      console.log("清单已生成：" + outFile + " · 剧情卡 " + data.events.length +
        " · NPC " + data.npcs.length + " · 地点 " + data.scenes.length + " · 文本 " + data.strings.length);
    });
  });
}
run();
