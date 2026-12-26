# WOBBLE-029 · 玩具边境补回 E 点 + 医疗兵拉人修复 + 各兵种/枪械独立模型

> 版本号：`WOBBLE-029 · 五据点 · 医疗兵 · 枪械美术`（已发布 doubao.link，release `7723647181568658380` finished）

## 一、玩具边境（valley）补回 E 点

**问题**：玩具边境只有 A～D 四座据点，最早版（WOBBLE-001）的「A 蓝检查站 / E 红检查站 / B、C、D 中立」五据点结构被后来的四据点重建吃掉了东/南侧的点。

**设计过程（按对局数据迭代选址）**：
1. 先放在东南 (96,84) 作为中立点：16 局模拟（12v12×6 种子双向 + 16v16×2 种子双向，180s）结果红队 16/16 胜，场均票 187:223，蓝队 0/16 局摸到 E 或 D → 否决（红方白送两个点，会出现“一直碾压一边”）。
2. 把 E 设为红方初始点、D 改中立：仍然红 16/16 胜（红方基地离 D 只有 76m，等于依旧白拿 D）。
3. 最终方案：**E = 南线农舍谷仓（48,88），中立；A 蓝初始 / D 红初始；B、C、E 三座中立**。它与北线 B 北林形成南北对称：B 略靠蓝（蓝 123m / 红 162m），E 略靠红（红 105m / 蓝 185m），中轴 C 双方等距，形成「蓝守北、红守南、中路 C 定胜负」的平衡结构。

**落地改动**：
- `src/game/world.ts`：`POINTS` 新增 `E 东南农舍（48, 0.5, 88）`，`PointDef.id` 联合类型扩为 A–E；`INITIAL_CONTROL = [1,0,0,-1,0]`；`POINT_NODE` 在 NAV_ID 建立后 `push(NAV_ID['s_farm_e'])`（占点寻路节点复用南线农舍东侧节点，s_farm_e 正好在 s_farm(26,82) 与 s_e1(62,76) 之间）。
- `src/game/mapRuntime.ts`：`VALLEY_PLAN` 南线队改 `targetPoint: 4`（两队南线小队都会去打 E，E 不再是没人去的死点）。
- `src/game/game.ts` / `src/main.ts`：开局简报、新局 toast、大厅地图描述与标签由「A～D 四座据点」改为「A～E 五座据点」。
- 旗杆 / 占点圈 / 小地图图标 / 顶栏据点令牌 / 部署按钮全部按 `MAP.points` 动态生成，E 点自动带旗、带圈、可部署、可占领。

**实测证据（`tests/review-105-valley-sim.mjs` → `shots/review-105/valley5-sim.json`，16 局 × 180s）**：
| 指标 | 蓝队 | 红队 |
|---|---|---|
| 场均剩余票 | 211.6 | 205.7 |
| A 点控制秒 | 180.0 | 0 |
| B 点控制秒 | 135.3 | 2.7 |
| C 点控制秒（主战场） | 64.9 | 46.3 |
| D 点控制秒 | 0 | 180.0 |
| E 点控制秒 | 0 | 133.0 |
| 寻路失败 routeFail | 4 次 / 16 局 | — |

- 改动前（E 在东南 96,84）：蓝 187.3 : 红 222.6，红 16 胜 0 负；改动后（E 在 48,88）：蓝 211.6 : 红 205.7，C 点双方各占约 50%~65% 时间，票数接近，不再单边碾压。
- E 点 16/16 局被红队占下、每局都有人到场争夺；`e-point` 实景截图 `/shots/review-105/valley-e-point.png`：旗杆、占点光圈、E 标记、小地图 E 图标、顶栏 ABCDE 全部正常。
- 单局验证（`tests/review-105-valley.mjs`）：`w.points` 返回 5 个点，E 地面高度 0.49 与配置 y=0.5 一致，`w.path(48,88,4)` 可寻路。

## 二、医疗兵拉不了人（根因修复）

**根因（两个叠加 bug）**：
1. `game.ts killUnit()` 里找“附近可救人的医疗兵”时写死了 `if (... || m.isPlayer) continue;` —— 玩家自己选医疗兵时，只要附近没有 AI 医疗兵，队友中弹后 `downMedic` 为空 → `downable=false` → 队友直接阵亡，从不进入 `aiDowned` 列表。WOBBLE-024 加的“玩家按住 F 救起”逻辑永远找不到目标，所以按 F 没反应。
2. 即使把玩家算进候选，`updateAiDowned()` 的 AI 医疗兵位移分支会把 `medic.pos` 往倒地者那边拖 —— 若不排除玩家，玩家会被系统“吸”到倒地者身边。

**修复**：
- `killUnit()`：把 `m.isPlayer` 从硬跳过改为分支处理 —— 队友倒地时，玩家医疗兵在 34m 内即为候选（玩家有 7 秒窗口可以跑过去），并与其他 AI 医疗兵比距离取最近；玩家自己倒地时仍然只能等 AI 医疗兵来拉（保持原规则）。
- `updateAiDowned()`：`if (medic && (... || medic.isPlayer)) medic = null;` —— AI 永远不驱动玩家位置，玩家原地由自己操作按住 F。

**实测（`tests/review-105-valley.mjs` + `tests/review-105-ridge-smoke.mjs`）**：
- 玩具边境（医疗兵）：把队友（侦察兵「铁蛋」）枪击击倒 → `aiDowned=1`、`medicId=0`（指向玩家）→ `playerReviveTarget` 命中该队友 → 按住 F 1.4s → 队友 `alive=true`、血量 48、`playerRevives +1`、AI 倒地列表清空、**玩家位移 0.00m**（没有被拉走）。页面 0 报错。
- 断岭边境回归：同样流程救起成功（revives +1），40s 对局 0 报错。

## 三、枪械 / 兵种独立美术模型

**此前问题**：`WeaponKind = 'rifle' | 'pistol'`，所有兵种主武器（步枪/卡宾/机枪/精确步枪/冲锋枪）共用同一个步枪模型，仅靠 `weaponRoot.scale` 拉宽/缩短假装差异；第一人称 viewmodel 也只有 rifle / pistol 两套。

**本次改动（`src/game/soldier.ts`）**：
- `WeaponKind` 扩为 7 种，与武器 ID 一一对应：`rifle / carbine / lmg / dmr / smg / rpg / pistol`（`WEAPON_KINDS`）。
- 新增通用 `buildGun(kind, ...)`，七件武器各自独立建模（都是合并网格 + 独立枪口焰 + 独立 muzzle 点）：
  - 突击步枪 `rifle`：木托 + 弯弹匣 + 玩具镜筒（保持原样）
  - 医疗卡宾 `carbine`：短枪管、短直弹匣、折叠短托、白色顶条 + 红十字医疗色块
  - 支援轻机枪 `lmg`：厚重机匣、长重枪管 + 喇叭口消焰器、黄铜圆盘弹鼓、两脚架
  - 侦察精确步枪 `dmr`：细长枪身、超长枪管、大瞄准镜（腰射可见/开镜隐藏）、脚架、托腮托
  - 工程冲锋枪 `smg`：短粗枪身、长直弹匣、橙色工程条、金属折叠托
  - RPG 火箭筒 `rpg`：军绿粗发射筒 + 喇叭口、红褐外露火箭弹头、前后握把
  - 手枪 `pistol`：保持原样
- `Rig` 增加 `weapons: Record<WeaponKind, THREE.Group>`，`muzzles/flashes` 补齐 7 种；`setRigKind()` 按武器切换可见性。`buildViewmodel()` 同样生成 7 套第一人称模型、按武器分组 `adsHidden`（镜筒/照门座）+ `flashes/flashMats`。
- `game.ts`：`applyClassRig()` 不再缩放假装差异，直接 `setRigKind(rig, CLASSES[cls].weapon)` —— AI 士兵手里的模型也按兵种区分；`updateViewmodel()` 按 `playerState.weapon` 显示对应模型，并给大枪加第一人称适配（机枪 0.82 / 精确步枪 0.72 / RPG 0.74 缩放 + 略右下偏移），避免糊住准星。

**实测（`shots/review-105/valley-e-medic-guns.json` + 截图）**：
- 7 件第一人称模型包围盒（米，缩放前）：rifle 0.32×0.59×1.56、carbine 0.32×0.48×1.06、lmg 0.54×0.63×1.88、dmr 0.32×0.56×2.01、smg 0.32×0.65×1.22、rpg 0.34×0.51×1.61、pistol 0.22×0.42×0.57 —— 轮廓与体量两两不同；网格数分别为 4/2/2/3/2/2/2（含独立镜筒/枪口焰）。
- 五兵种进场即显示对应枪：assault→rifle、medic→carbine、support→lmg、scout→dmr、engineer→smg，工程兵切 RPG → rpg（`fp-assault/medic/support/scout/engineer/engineer-rpg.png`）。
- AI 士兵 rig 种类分布（一局 24 人）：assault 5 把 rifle、medic 7 把 carbine、support 5 把 lmg、scout 5 把 dmr、engineer 2 把 smg，**所有兵种不再共用一把枪**；第三人称截图 `tp-scout/support/medic.png` 可见持枪轮廓明显不同。

## 四、失败/遗留
- E 点目前对蓝队来说是“远点”：蓝方南线小队会去打但多数被红方先到并清掉，蓝队 0/16 局真正踩进 E 点 14m 内（票数仍平衡，因为蓝方稳拿 B、双方抢 C）。若后续希望蓝方也有实际占 E 的机会，可以再调南线队数与出发延迟。
- `git push` 到 GitHub 仍受本机网络限制，未推送（本地已提交）。
- 枪模为玩具低模风格（单网格合并 + 顶点色），无贴图；如果后续要更精细需引入贴图/多网格，会增加 draw call，本次没有做。