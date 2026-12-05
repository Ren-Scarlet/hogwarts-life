# 霍格沃茨生活 · 架构约定

一句话：**规则写进仓库，不靠聊天上下文。**

## 三条硬规则

1. **场景只走一个入口。** 所有进房间的操作都通过 `HWScene.enter()` / `changeScene()`。禁止再写 `window.changeScene = ...`，也禁止 `HWHooks.chain("changeScene", ...)`。
   - 要在进场景前判断“能不能进”：用 `HWScene.guard(fn)`。
   - 要在进场景后做事（音乐、任务、门牌、发现解锁）：用 `HWScene.on("entered", fn)`。
   - 守卫返回 `false` 或 `{ok:false, reason}`，场景不会切换，也不会触发 entered 订阅者。

2. **NPC 表现只写一张表。** 台词和“不要站人”的家具区域只在 `npc-content.js`。
   - `HWContent.linesFor(id, scene)` 给对话用；`HWContent.npcOverride(id)` 给绘制用。
   - 定位统一走 `visibleNpcs()`，绘制、点击、指引拿到的是同一份坐标。
   - 加新角色先加表，不要在 `core-data.js`、`bonds-and-saga.js` 里再复制一份台词。

3. **每次改动都带测试。** `npm test` 一键跑：先静态检查有没有新增包装层，再用无头浏览器跑全部集成自检。CI 在 push / PR 时自动跑同一套。

## 改哪类东西去哪个文件

| 要做的事 | 主文件 | 必须同步 |
| --- | --- | --- |
| 新场景 / 出口 | `core-world.js` 的 `SCENES` | `layout-config.json`、集成自检 |
| 新 NPC / 台词 | `npc-content.js` | `npc/roster.js`（新身份时）、集成自检 |
| 剧情事件 / 条件选项 | `story-events.js` | 灰显原因写进 `lockReason()`、集成自检 |
| 课程与课堂小游戏 | `class-dialogue.js`、`class-minigames.js` | 教授台词与实际结算一致、集成自检 |
| 年度主线阶段 | `year1-main-story.js` | `core-story.js` 的目标提示、`guide-hud.js` 的指引、集成自检 |

## 提交前必做

- `npm test` 全绿。
- `git diff --check` 无空白错误。
- 新增的不变量写进 `integration-tests.js`，而不是只写在聊天里。

## 已处理的遗留问题

`layout-config.json` 里庭院出口曾与底图和代码预期不一致（多了一道温室门、门厅/禁林位置颠倒）。现已按底图对齐为：上拱门回门厅、左门去禁林、右门去魁地奇球场、下方拱门周末去霍格莫德。
