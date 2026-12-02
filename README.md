# 霍格沃茨生活 · Hogwarts Life

一个单文件、纯前端的魔法学院生活模拟网页游戏。打开 `index.html` 即可游玩，无需安装、无需后端、无需联网（存档保存在浏览器本地）。

## 在线游玩

- **GitHub Pages（主链接）**：https://ren-scarlet.github.io/hogwarts-life/
- WorkBuddy 一键发布链接：https://hogwarts-life.app.workbuddy.host/?sharecode=MACC3MLF4N

两条链接互不影响，可以同时存在，内容相同。

## 游戏内容

- **入学流程**：猫头鹰送录取通知书 → 四幕小说式过场 → 对角巷采购（魔杖 / 长袍 / 课本 / 宠物）
- **抵达城堡**：九又四分之三站台 → 霍格沃茨特快（车上可对话）→ 黑湖渡船 → 大礼堂分院帽 → 级长带路去公共休息室
- **16 个可自由走动的场景**，按真实城堡拓扑连接：宿舍 → 公共休息室 → 画像走廊 → 主楼梯 → 门厅 → 大礼堂 / 图书馆 / 教室 / 庭院 …
- **女神异闻录式五时段日程**：清晨 / 上午 / 下午 / 傍晚 / 夜晚，每周课程表、周末自由日、睡醒有次日过场
- **可玩小游戏**：魔药课（选材料 + 时机条判定，四档品质）、回合制咒语卡牌决斗
- **NPC 与社交**：8 位原创角色、好感度、每日收益上限（防无限刷属性）
- **第一学年年度主线**《哭泣的银墨画像与钟楼异变》：夜探东翼、盔甲巡逻、钟楼齿轮修复、解开建筑学徒执念，获得学院分与第一枚信物【狮心铜钥】；《没有署名的日记》保留为支线。
- **校园随机遭遇**：77 条条件叙事事件、22 条独立人生事件；另有 13 个地点、32 种情境、6 类角色，按地点角色适配后形成 1,376 种有效组合。核心事件与每日随机遭遇分别管理。

## 本地运行

直接双击 `index.html`，或者起一个静态服务器：

```bash
python3 -m http.server 8000
# 打开 http://localhost:8000
```

## 仓库信息

- GitHub 仓库：https://github.com/Ren-Scarlet/hogwarts-life （公开）
- 分支 `main`，已关联远程 `origin`，初始提交已推送
- GitHub Pages 已开启，来源为 `main` / `/root`，已验证可访问

以后改完代码直接推送即可，Pages 会在几十秒内自动重新发布：

```bash
git add . && git commit -m "更新游戏"
git push
```

> 本机 git 已配置走代理 `http://127.0.0.1:7897`（Clash Verge 的系统代理端口）。若代理端口变化，用 `git config --global https.proxy http://127.0.0.1:<新端口>` 更新即可。

## GitHub Pages 说明

`index.html` 在仓库根目录，纯静态站点，无需构建、无需 Jekyll、无需任何配置文件。日后若要调整来源，位置在仓库 **Settings → Pages → Build and deployment**。

## 以后怎么更新

游戏主源文件是上层项目目录的 `hogwarts-life.html`。改完后：

```bash
cp ../hogwarts-life.html index.html
git add index.html && git commit -m "更新游戏"
git push
```

- **GitHub Pages**：push 后几十秒自动更新。
- **WorkBuddy 链接**：需要把新内容同步到 `../publish/index.html` 再重新发布一次；是覆盖式发布，链接不会变。

也就是说，一次改动要同步到两个地方：`publish/index.html` 和这里的 `index.html`。

## 注意事项

- **存档不跨设备**：进度存在玩家各自浏览器的 `localStorage`，换设备、换浏览器或清缓存都要重新开始，没有云同步。
- **公开链接**：任何拿到链接的人都能访问，不要在游戏里放私密信息。
- **版权**：本项目使用哈利波特世界观，属同人练习。大范围公开传播或商业化前，建议改成完全原创的魔法学院设定。
- 纯静态、无后端、无数据库、无账号系统。
