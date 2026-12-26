// WOBBLE-014 验收：① 小地图图标（信标/医疗包/弹药箱/小队/据点进度弧/突袭 M-COM 站点）② 征服突击（守军无基地、全占即胜）
// ③ 突袭 Rush（3 阶段 M-COM、攻方票 120、守军票不扣、逐阶段推进、AI 抢点）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-014/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const newPage = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  return page;
};
const log = {};

// ============ A. 大厅模式切换 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777`);
  log.lobby = await page.evaluate(() => {
    const g = (id) => document.getElementById(id);
    return {
      active: [...document.querySelectorAll('.mode-option.active')].map((e) => e.id),
      modes: ['conquest', 'assault', 'rush'].map((m) => ({ id: m, href: g('mode-' + m)?.getAttribute('href'), hidden: g('mode-' + m)?.classList.contains('hidden') })),
      stageMode: g('stage-mode')?.textContent,
      size16Href: g('size-16')?.getAttribute('href'),
    };
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'lobby-modes.png') });
  await page.close();
}

// ============ B. 征服突击（?mode=assault） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=assault&class=assault`);
  log.assault = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const P = w.points;
    const s0 = w.snapshot();
    // 初始：红方拥有全部据点，蓝方 0 点
    const init = { mode: s0.mode, owners: s0.pointOwner.slice(), control: s0.control.map((c) => Math.round(c * 100) / 100), tickets: s0.tickets };
    // 记录红方 AI 初始出生位置分布（应落在据点周边，而不是东岸基地）
    const home = g.MAP ? null : null;
    const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive);
    const redSpawnInit = reds.map((u) => {
      let best = 99, bi = -1;
      for (let i = 0; i < P.length; i++) { const d = Math.hypot(u.pos.x - P[i].x, u.pos.z - P[i].z); if (d < best) { best = d; bi = i; } }
      return { p: P[bi].id, d: Math.round(best * 10) / 10 };
    });
    // 压票：开局红方 5:0 → 蓝方应开始掉票（×0.35 慢速）
    g.updateConquest(0.05);
    for (let k = 0; k < 30; k++) g.updateTick ? null : null;
    let steps = 0; while (g.bleedTimer < 1.01 && steps < 400) { g.updateConquest(0.05); steps++; }
    g.updateConquest(0.05);
    const bleed1 = { blueOnRed: Math.round(g.bleedBlueOnRed * 1000) / 1000, redOnBlue: Math.round(g.bleedRedOnBlue * 1000) / 1000, blueTicketsAfter1s: Math.round(g.tickets[0] * 100) / 100, bleedText: document.getElementById('bleed').textContent };
    // 玩家部署选项（攻方有基地/前锋；据点此时是红方的不能选）
    g.state = 'deploy'; g.hud.update(0.016);
    const deployOpts = w.snapshot().deployOptions.map((o) => ({ i: o.i, id: o.id, allowed: o.allowed, label: o.label }));
    g.state = 'playing';
    return { init, redSpawnInit, bleed1, deployOpts };
  });

  // 红方 AI 重生 45s：不得在（不存在的）基地重生，只能落旗点周边/队友身边
  log.assaultRedSpawns = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
    g.player.spawnProtect = 999;
    const spawnLog = [];
    const home = g.MAP ? null : null;
    const hb = g.teamHome ? null : null;
    const redHome = g.world ? null : null;
    // 东岸基地坐标（红方名义基地 161,-18）
    const orig = g.spawnAIUnit.bind(g);
    g.spawnAIUnit = (u) => { orig(u); if (u.team === 1) spawnLog.push({ x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, id: u.id }); };
    g.debugRunSim(45, 3);
    g.spawnAIUnit = orig;
    let nearBase = 0, minBaseD = 999, minFlagD = 999;
    const P = w.points;
    for (const sp of spawnLog) {
      const db = Math.hypot(sp.x - 161, sp.z + 18);
      if (db < minBaseD) minBaseD = db;
      if (db < 26) nearBase++;
      for (const p of P) { const d = Math.hypot(sp.x - p.x, sp.z - p.z); if (d < minFlagD) minFlagD = d; }
    }
    const s = w.snapshot();
    return { redSpawns: spawnLog.length, nearRedBase: nearBase, minDistToRedBase: Math.round(minBaseD * 10) / 10, minDistToAnyFlag: Math.round(minFlagD * 10) / 10, squads: s.squads.filter((q) => q.team === 1).map((q) => ({ name: q.name, task: q.task, target: q.target })), ownersNow: s.pointOwner.slice() };
  });

  // 真实占点（玩家站在 A 圈推进到蓝方）+ 攻方占满全部据点 → 立即胜利
  log.assaultCaptureWin = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
    g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 999;
    const P = w.points;
    const t0 = g.tickets[0];
    // 清场：把 A 圈附近单位挪走，玩家站在 A 点旗圈内走真实 updateConquest
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - P[0].x, u.pos.z - P[0].z) < 30) { u.pos.x += 150; u.pos.z += 150; }
    g.player.pos.set(P[0].x, P[0].y + 0.2, P[0].z); g.player.grounded = true;
    const c0 = g.control[0];
    let ticks = 0;
    const hist = [];
    for (let k = 0; k < 400 && g.pointOwner[0] !== 0; k++) { g.updateConquest(0.05); ticks++; if (k % 20 === 0) hist.push(Math.round(g.control[0] * 100) / 100); }
    const capturedA = { ownerA: g.pointOwner[0], controlA: Math.round(g.control[0] * 100) / 100, ticks, c0: Math.round(c0 * 100) / 100, hist, playerCaptures: g.player.captures, canDeployA: g.canDeployAt(0) };
    // 其余据点：用真实 updateConquest 逐个推进（把 control 置 0.97 + 清场 + 玩家进圈，走真实翻旗回调）
    const winners = [];
    for (let i = 1; i < P.length; i++) {
      for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - P[i].x, u.pos.z - P[i].z) < 30) { u.pos.x += 150; u.pos.z += 150; }
      g.control[i] = 0.96; g.pointOwner[i] = 1; g.contested[i] = false;
      g.player.pos.set(P[i].x, P[i].y + 0.2, P[i].z);
      for (let k = 0; k < 60 && g.pointOwner[i] !== 0; k++) g.updateConquest(0.05);
      winners.push({ p: P[i].id, owner: g.pointOwner[i], state: g.state });
    }
    const s = w.snapshot();
    const el = document.getElementById('result-screen');
    return { capturedA, winners, state: g.state, owners: s.pointOwner.slice(), resultTitle: document.getElementById('result-title')?.textContent, resultSub: document.getElementById('result-sub')?.textContent, resultHidden: el.classList.contains('hidden'), tickets: s.tickets };
  });
  await page.close();
}

// ============ C. 突袭 Rush（?mode=rush） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=assault`);
  log.rushInit = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const s = w.snapshot();
    g.hud.update(0.016);
    // 红方开局落点（应围绕阶段 1 的 A、B 站点）
    const P = w.points;
    const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive);
    const redNear = { A: 0, B: 0, other: 0 };
    for (const u of reds) {
      const dA = Math.hypot(u.pos.x - P[0].x, u.pos.z - P[0].z), dB = Math.hypot(u.pos.x - P[1].x, u.pos.z - P[1].z);
      if (dA < 30) redNear.A++; else if (dB < 30) redNear.B++; else redNear.other++;
    }
    // 部署选项：据点槽位不可用且文案说明 M-COM 站
    g.state = 'deploy'; g.hud.update(0.016);
    const opts = w.snapshot().deployOptions.map((o) => ({ i: o.i, id: o.id, allowed: o.allowed, label: o.label }));
    g.selectDeploy(0);
    const lockToast = document.getElementById('toast').textContent;
    g.selectDeploy(w.deployVanguard); g.confirmDeploy();
    const afterVan = { state: g.state, chuting: g.player.isChuting, pos: [Math.round(g.player.pos.x * 10) / 10, Math.round(g.player.pos.z * 10) / 10], distA: Math.round(Math.hypot(g.player.pos.x - P[0].x, g.player.pos.z - P[0].z) * 10) / 10, toast: document.getElementById('toast').textContent };
    return { mode: s.mode, rushStage: s.rushStage, sites: s.rushSites, remaining: s.rushRemaining, destroyed: s.rushDestroyed, owners: s.pointOwner.slice(), pointActive: s.pointActive, tickets: s.tickets, bleedText: document.getElementById('bleed').textContent, redNear, opts, lockToast, afterVan };
  });

  // AI 在突袭里的目标（蓝打 A/B、红守 A/B）+ 45s 真实推进
  log.rushAi = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
    g.player.spawnProtect = 999;
    g.debugRunSim(45, 3);
    const s = w.snapshot();
    return {
      blueSquads: s.squads.filter((q) => q.team === 0).map((q) => ({ name: q.name, task: q.task, target: q.target })),
      redSquads: s.squads.filter((q) => q.team === 1).map((q) => ({ name: q.name, task: q.task, target: q.target })),
      destroyed: s.rushDestroyed, stage: s.rushStage, remaining: s.rushRemaining,
      control: s.control.map((c) => Math.round(c * 100) / 100), pointBlueIn: s.pointStatus.map((p) => p.blueIn), pointRedIn: s.pointStatus.map((p) => p.redIn),
      tickets: s.tickets, redDeaths: s.redDeaths, blueDeaths: s.blueDeaths, bleedText: document.getElementById('bleed').textContent,
    };
  });

  // 逐阶段引爆（把玩家放进旗圈，走真实 updateConquest）→ 最终攻方胜
  log.rushStages = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
    const P = w.points;
    const out = [];
    g.debugHoldInteract = true; // WOBBLE-016：安放炸药需要按住 F
    const sweep = (i) => {
      for (const u of g.units) if (!u.isPlayer && u.team === 1 && Math.hypot(u.pos.x - P[i].x, u.pos.z - P[i].z) < 26) { u.pos.x += 120; u.pos.z += 120; }
      g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 999;
      g.player.pos.set(P[i].x, P[i].y + 0.2, P[i].z); g.player.grounded = true;
      const before = { stage: g.rushStage, rem: g.rushRemaining(), ctrl: Math.round(g.control[i] * 100) / 100, owner: g.pointOwner[i] };
      let ticks = 0;
      for (let k = 0; k < 1500 && !g.rushDestroyed[i]; k++) { g.updateConquest(0.05); ticks++; }
      g.hud.update(0.016);
      return { p: P[i].id, before, ticks, destroyed: g.rushDestroyed[i], ctrlAfter: Math.round(g.control[i] * 100) / 100, ownerAfter: g.pointOwner[i], stageAfter: g.rushStage, remAfter: g.rushRemaining(), toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 220), captures: g.player.captures, state: g.state, owners: g.pointOwner.slice(), control: g.control.map((c) => Math.round(c * 100) / 100) };
    };
    g.playerClass = 'assault'; g.player.cls = 'assault';
    out.push({ phase: 'stage1', step: 'A', ...sweep(0) });
    out.push({ phase: 'stage1', step: 'B', ...sweep(1) });
    out.push({ phase: 'stage2', step: 'C', ...sweep(2) });
    out.push({ phase: 'stage2', step: 'D', ...sweep(3) });
    out.push({ phase: 'stage3', step: 'E', ...sweep(4) });
    g.debugHoldInteract = false;
    g.hud.update(0.016);
    return { steps: out, final: { state: g.state, rushDone: g.rushDone, stage: g.rushStage, title: document.getElementById('result-title')?.textContent, sub: document.getElementById('result-sub')?.textContent } };
  });

  // 票数规则：突袭守军阵亡不扣票；攻方阵亡扣 1 票；攻方票归零 → 守军胜
  log.rushTickets = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
    const t0 = [g.tickets[0], g.tickets[1]];
    const blue = g.units.find((u) => u.team === 0 && !u.isPlayer);
    const red = g.units.find((u) => u.team === 1 && !u.isPlayer);
    red.alive = true; red.spawnProtect = 0;
    g.killUnit(red, blue, { headshot: false, cause: 'explode' });
    const afterRedDeath = [g.tickets[0], g.tickets[1]];
    blue.alive = true; blue.spawnProtect = 0;
    g.killUnit(blue, red, { headshot: false, cause: 'explode' });
    const afterBlueDeath = [g.tickets[0], g.tickets[1]];
    // 攻方票归零 → checkEnd → 守军胜
    g.tickets[0] = 0;
    g.checkEnd();
    return { t0, afterRedDeath, afterBlueDeath, state: g.state, title: document.getElementById('result-title')?.textContent, sub: document.getElementById('result-sub')?.textContent };
  });
  await page.close();
}

// ============ C2. 征服突击实机截图（顶部红方全占旗标 + 模式说明条） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=assault&class=assault`);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.spawnProtect = 30;
    g.bleedTimer = 0.99; // 让压票立刻结算一次 → 顶部显示「红方占多数 蓝队 -0.35 票/秒」
    g.updateConquest(0.05); g.updateConquest(0.05);
    g.hud.update(0.016);
  });
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, 'assault-mode.png') });
  await page.close();
}

// ============ D. 小地图图标截图（征服：信标 + 医疗包 + 弹药箱 + 小队 + 据点进度弧） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.spawnProtect = 30;
    // 挪到地图中部开阔地（A/C 之间），清掉附近 AI，道具摆在 20~35m 外 → 小地图上图标分开可见
    w.teleport(-116, 18);
    const p = g.player;
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z) < 70) { u.pos.x += 170; u.pos.z += 170; }
    const mates = g.playerSquadMembers().filter((m) => m.alive).slice(0, 2);
    if (mates[0]) mates[0].pos.set(p.pos.x - 10, p.pos.y, p.pos.z - 12);
    if (mates[1]) mates[1].pos.set(p.pos.x + 12, p.pos.y, p.pos.z - 6);
    // 医疗包、弹药箱、蓝信标、红信标、1 名非小队队友（浅蓝点）
    g.placeMedkit(0, p.pos.x + 25, p.pos.z + 5, p.id, p.pos.y);
    g.placeAmmoBox(0, p.pos.x + 6, p.pos.z + 28, p.id, p.pos.y);
    w.placeBeaconAt(0, p.pos.x - 24, p.pos.z + 20, p.id, g.playerSquadId, '你');
    w.placeBeaconAt(1, p.pos.x + 30, p.pos.z - 16, 40, 90, '红胡子');
    const other = g.units.find((u) => u.team === 0 && !u.isPlayer && u.alive && !mates.includes(u));
    if (other) other.pos.set(p.pos.x + 4, p.pos.y, p.pos.z - 16);
    g.control[0] = 0.62; g.pointOwner[0] = 0; // A 点蓝方推进中（小地图进度弧）
    g.control[2] = -0.45;
    g.hud.update(0.016);
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'minimap-icons.png') });
  { const b = await page.locator('#minimap-wrap').boundingBox(); if (b) await page.screenshot({ path: path.join(OUT, 'minimap-closeup.png'), clip: b }); }
  // 突袭的小地图（M-COM 站点金环 + 已摧毁叉）
  await page.close();
}
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=scout`);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.spawnProtect = 30;
    g.rushDestroyed[0] = true; g.pointOwner[0] = 0; g.control[0] = 1; g.refreshPointActive();
    g.control[1] = 0.35; // B 点 M-COM 正在被推进
    g.hud.update(0.016);
  });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'minimap-rush.png') });
  { const b = await page.locator('#minimap-wrap').boundingBox(); if (b) await page.screenshot({ path: path.join(OUT, 'minimap-rush-closeup.png'), clip: b }); }
  await page.close();
}

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'modes.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();