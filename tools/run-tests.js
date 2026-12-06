"use strict";
/* 一键自检：源码静态检查 + 浏览器集成自检。不依赖 npm 包。 */
const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

const root = path.resolve(__dirname, "..");
const tempHtml = path.join(root, ".hw-test-run.html");
let failed = false;

function staticCheck() {
  const files = fs.readdirSync(root).filter(f => f.endsWith(".js") && f !== "integration-tests.js");
  const bad = [];
  files.forEach(f => {
    const src = fs.readFileSync(path.join(root, f), "utf8");
    if (/window\.changeScene\s*=(?!=)/.test(src)) bad.push(f + "：直接改写 window.changeScene");
    if (/HWHooks\.chain\(\s*["']changeScene["']/.test(src)) bad.push(f + "：再次包装 changeScene");
  });
  const stage = fs.readFileSync(path.join(root, "stage.html"), "utf8");
  const mustHave = [
    ["规则里显示剧情原文", /剧情对话[\s\S]*text-catalog\.json/],
    ["原文可写回 author-content.json", /AUTH_PATH\s*=\s*["']author-content\.json["']/],
    ["剧情用人话标题选择，不让作者填代号", /class="evsel"/],
    ["NPC 用中文姓名选择并显示台词", /class="nid"[\s\S]*class="nlines"/],
    ["条件用人话写明第几天/来过几次", /从第几天[\s\S]*至少来过几次/],
    ["发布同时更新规则与台词", /putFile\(tok,STAGE_PATH[\s\S]*putFile\(tok,AUTH_PATH/],
    ["作者能看到网页代码已转成正常文字", /function plain\([\s\S]*&lt;/],
    ["只演一次的触发条件可见", /everyTime[\s\S]*只弹第一次/],
    ["一张地图能管几十个随机事件", /随机事件池[\s\S]*class="pWeight"/]
  ];
  mustHave.forEach(([name, re]) => { if (!re.test(stage)) bad.push("stage.html：" + name + " 缺失"); });
  if (/placeholder=["']剧情代号["']/.test(stage)) bad.push("stage.html：又出现了让作者填代号的输入框");
  const runtime = fs.readFileSync(path.join(root, "stage-runtime.js"), "utf8");
  if (!/function firePool\(/.test(runtime)) bad.push("stage-runtime.js：随机事件池没有接进运行时");
  const cfg = JSON.parse(fs.readFileSync(path.join(root, "stage-config.json"), "utf8"));
  const pooled = Object.keys(cfg.maps || {}).reduce((n, k) => n + ((cfg.maps[k] && cfg.maps[k].pool || []).length), 0);
  if (pooled < 150) bad.push("stage-config.json：事件池条目不足（" + pooled + "）");

  if (bad.length) {
    console.error("静态检查未通过：");
    bad.forEach(x => console.error("  - " + x));
    failed = true;
  } else {
    console.log("静态检查通过：场景切换没有新增包装层");
  }
}

function findChrome() {
  const candidates = [
    process.env.CHROME_PATH,
    "C:/Program Files/Google/Chrome/Application/chrome.exe",
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    "/usr/bin/google-chrome",
    "/usr/bin/chromium",
    "/usr/bin/chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
  ].filter(Boolean);
  return candidates.find(p => fs.existsSync(p)) || null;
}

function buildHarness() {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const inject = '<pre id="HWTEST"></pre><script>window.addEventListener("load",function(){setTimeout(function(){' +
    'try{var r=window.runHogwartsIntegrationTests();document.getElementById("HWTEST").textContent="TESTJSON="+JSON.stringify({' +
    'passed:r.passed,failed:r.failed,failedNames:r.results.filter(function(x){return !x.ok}).map(function(x){return x.name+" :: "+x.detail})})}' +
    'catch(e){document.getElementById("HWTEST").textContent="TESTERROR="+String(e&&e.stack||e)}},800)});<\/script>';
  fs.writeFileSync(tempHtml, html.replace("</body>", inject + "</body>"));
}

function contentType(file) {
  if (file.endsWith(".html")) return "text/html; charset=utf-8";
  if (file.endsWith(".js")) return "text/javascript; charset=utf-8";
  if (file.endsWith(".json")) return "application/json; charset=utf-8";
  if (file.endsWith(".css")) return "text/css; charset=utf-8";
  if (file.endsWith(".png")) return "image/png";
  if (file.endsWith(".webp")) return "image/webp";
  if (file.endsWith(".jpg") || file.endsWith(".jpeg")) return "image/jpeg";
  return "application/octet-stream";
}

function run() {
  staticCheck();
  const chrome = findChrome();
  if (!chrome) {
    console.error("找不到 Chrome/Chromium，可设置 CHROME_PATH 后重试");
    process.exit(1);
  }
  buildHarness();
  const server = http.createServer((req, res) => {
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
  server.listen(0, "127.0.0.1", () => {
    const port = server.address().port;
    const args = [
      "--headless=new", "--disable-gpu", "--no-sandbox",
      "--virtual-time-budget=8000", "--dump-dom",
      "http://127.0.0.1:" + port + "/.hw-test-run.html?debug=1"
    ];
    const child = spawn(chrome, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "", stderr = "";
    child.stdout.on("data", d => { stdout += d; });
    child.stderr.on("data", d => { stderr += d; });
    const timer = setTimeout(() => child.kill(), 30000);
    child.on("error", e => {
      clearTimeout(timer); server.close();
      console.error("浏览器启动失败：" + e.message);
      process.exit(1);
    });
    child.on("close", () => {
      clearTimeout(timer); server.close();
      try { fs.unlinkSync(tempHtml); } catch (e) {}
      const out = stdout + stderr;
      const m = out.match(/TESTJSON=(\{[\s\S]*?\})<\//);
      if (!m) {
        const em = out.match(/TESTERROR=([^\n<]*)/);
        console.error("浏览器自检未产出结果：" + (em ? em[1] : "无输出"));
        console.error(out.slice(-2000));
        process.exit(1);
      }
      let data;
      try { data = JSON.parse(m[1]); }
      catch (e) { console.error("自检结果解析失败：" + e.message); process.exit(1); }
      console.log("集成自检：" + data.passed + " 通过 / " + data.failed + " 失败");
      data.failedNames.forEach(n => console.log("  ✗ " + n));
      if (data.failed) failed = true;
      process.exitCode = failed ? 1 : 0;
    });
  });
}

run();
