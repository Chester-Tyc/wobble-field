// WOBBLE-011 验收：① 据点广播与实时进度（敌方正在占领 / 正在占领 / 争夺中 + 旗标闪烁）
// ② 被争夺/翻旗中的据点禁止部署 + 玩家/AI 出生在旗圈外（旗后出生区）
// ③ 击杀者名片（阵亡慢镜 + 部署界面“上次阵亡”：谁/兵种/武器/距离/爆头/残血）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-011/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const base = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`;
await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const log = {};

// ============ ① 据点广播（真实 updateConquest → HUD DOM） ============
log.alerts = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing';
  const P = w.points; const R = [];
  const pt = (i) => P[i];
  const put = (u, i, dx = 0, dz = 0) => { u.pos.set(P[i].x + dx, (P[i].levelY ?? P[i].y) + 0.1, P[i].z + dz); u.grounded = true; };
  const clearAround = (i, except) => {
    for (const u of g.units) {
      if (u === except || !u.alive) continue;
      if (Math.hypot(u.pos.x - P[i].x, u.pos.z - P[i].z) < 22) { u.pos.x += 90; u.pos.z += 90; }
    }
  };
  // 找 BLUE 初始据点和另一个 BLUE 据点
  const blueIds = []; for (let i = 0; i < P.length; i++) if (g.pointOwner[i] === 0) blueIds.push(i);
  const A = blueIds[0];
  const red = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  const blue = g.units.find((u) => u.alive && u.team === 0 && !u.isPlayer);
  const blue2 = g.units.filter((u) => u.alive && u.team === 0 && !u.isPlayer)[1];
  const snap0 = { A, AId: P[A].id, blueIds, c0: g.control[A] };
  // —— 敌方正在占领：红兵踩进我方 A 点，清空周围蓝方
  clearAround(A, red); put(red, A, 1.5, 1.5);
  g.player.spawnProtect = 0;
  g.updateConquest(0.05); g.updateConquest(0.05); g.updateConquest(0.05);
  g.hud.update(0.016);
  const st1 = w.snapshot().pointStatus[A];
  const rowEnemy = [...document.querySelectorAll('#cap-alert .cap-row')].map((e) => ({ cls: e.className, txt: e.innerText.replace(/\s+/g, ' ').trim(), bar: (e.querySelector('.cap-bar i') || {}).style?.width }));
  const flagCls = document.querySelectorAll('#flags .flag-token')[A].className;
  const toastTxt = document.getElementById('toast').textContent;
  const feedTxt = document.getElementById('killfeed').innerText;
  R.push({ phase: 'enemyPushOnOurPoint', point: P[A].id, st: st1, controlAfter: Math.round(g.control[A] * 100) / 100, rowEnemy, flagCls, toastTxt, feedHasWarn: feedTxt.includes('正在被敌方占领') });
  // —— 同时我方在另一个敌方据点推进（把 B/另一个 BLUE 点改红 + 放蓝兵）
  const B = blueIds.find((i) => i !== A) ?? 1;
  clearAround(B, blue2);
  g.pointOwner[B] = 1; g.control[B] = -0.2;
  put(blue2, B, -1, 0.5);
  g.updateConquest(0.05); g.updateConquest(0.05);
  g.hud.update(0.016);
  const rows2 = [...document.querySelectorAll('#cap-alert .cap-row')].map((e) => ({ cls: e.className.replace('cap-row', '').trim(), txt: e.innerText.replace(/\s+/g, ' ').trim() }));
  R.push({ phase: 'bothRows', pointB: P[B].id, rows: rows2 });
  // —— 争夺中：红兵也进 B 点
  put(red, B, 1.5, -1);
  g.updateConquest(0.05);
  g.hud.update(0.016);
  const rows3 = [...document.querySelectorAll('#cap-alert .cap-row')].map((e) => ({ cls: e.className.replace('cap-row', '').trim(), txt: e.innerText.replace(/\s+/g, ' ').trim() }));
  R.push({ phase: 'contested', stB: w.snapshot().pointStatus[B], rows: rows3 });
  return R;
});
// 截图：敌方正在占领 A（红条）+ 我方正在占领 B（黄条）同时显示
await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const P = w.points;
  const A = g.pointOwner.findIndex((o) => o === 0);
  const B = g.pointOwner.findIndex((o, i) => i !== A);
  g.pointOwner[B] = 1; g.control[B] = -0.35; g.pointOwner[A] = 0; g.control[A] = 0.9;
  // 清场：离 A/B 22m 内的单位全部挪走，再各放一个
  for (const u of g.units) {
    if (!u.alive || u.isPlayer) continue;
    if (Math.hypot(u.pos.x - P[A].x, u.pos.z - P[A].z) < 24) { u.pos.x += 95; u.pos.z += 95; }
    if (Math.hypot(u.pos.x - P[B].x, u.pos.z - P[B].z) < 24) { u.pos.x += 95; u.pos.z += 95; }
  }
  const red = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  const blue = g.units.find((u) => u.alive && u.team === 0 && !u.isPlayer);
  if (red) red.pos.set(P[A].x + 1.5, (P[A].levelY ?? P[A].y) + 0.1, P[A].z + 1.5);
  if (blue) blue.pos.set(P[B].x - 1, (P[B].levelY ?? P[B].y) + 0.1, P[B].z + 0.5);
  g.updateConquest(0.05); g.updateConquest(0.05);
  w.teleport(P[A].x + 24, P[A].z + 20);
  w.look(Math.atan2(P[A].x - g.player.pos.x, P[A].z - g.player.pos.z) + Math.PI, -0.08);
  g.hud.update(0.016);
});
await page.waitForTimeout(250);
await page.screenshot({ path: path.join(OUT, 'cap-alert.png') });

// ============ ② 被争夺/翻旗中的据点不可部署（真实引擎） ============
log.deployLock = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const P = w.points;
  // 自己布置：iA = 双方同圈争夺中；iC = 翻旗中(control 0.6)；iS = 稳定蓝点(control 1, 圈内无红)
  const ids = [0, 1, 2, 3, 4].filter((i) => i !== 2);
  const iA = ids[0], iC = ids[1], iS = ids[2];
  for (const u of g.units) {
    if (!u.alive || u.isPlayer) continue;
    for (const k of [iA, iC, iS]) if (Math.hypot(u.pos.x - P[k].x, u.pos.z - P[k].z) < 24) { u.pos.x += 95; u.pos.z += 95; }
  }
  g.pointOwner[iA] = 0; g.control[iA] = 0.8;
  g.pointOwner[iC] = 0; g.control[iC] = 0.6;
  g.pointOwner[iS] = 0; g.control[iS] = 1;
  const red = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  const blue = g.units.find((u) => u.alive && u.team === 0 && !u.isPlayer);
  red.pos.set(P[iA].x + 1, (P[iA].levelY ?? P[iA].y) + 0.1, P[iA].z + 1);
  blue.pos.set(P[iA].x - 1, (P[iA].levelY ?? P[iA].y) + 0.1, P[iA].z - 1);
  g.updateConquest(0.05);
  g.contested[iA] = true; // 锁定（updateConquest 已算）
  const res = { A: P[iA].id, contestedA: g.contested[iA], canA: g.canDeployAt(iA), C2: P[iC].id, controlC2: g.control[iC], canC2: g.canDeployAt(iC), stable: P[iS].id, canStable: g.canDeployAt(iS) };
  blue.pos.x += 95; blue.pos.z += 95; // 稳定点清场（蓝兵也走）
  red.pos.x += 95; red.pos.z += 95;
  g.updateConquest(0.01);
  res.canStableClean = g.canDeployAt(iS);
  g.state = 'deploy'; g.deploySelection = iS; const before = g.deploySelection;
  g.selectDeploy(iA);
  res.selectLockedKeptSelection = g.deploySelection === before;
  res.selectLockedToast = document.getElementById('toast').textContent;
  g.control[iC] = 0.6; g.contested[iC] = false; g.pointOwner[iC] = 0;
  g.hud.update(0.016);
  res.buttons = [...document.querySelectorAll('#deploy-points .deploy-pt')].map((b) => ({ txt: b.textContent, disabled: b.disabled }));
  res.markers = [...document.querySelectorAll('#deploy-markers .deploy-marker')].map((b) => b.className);
  g.state = 'playing';
  return res;
});

// ============ ③ 击杀者名片：阵亡慢镜 + 部署界面 ============
log.killerCard = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.state = 'playing'; g.paused = false; g.timeScale = 1;
  g.player.health = 100; g.player.spawnProtect = 0;
  // 把所有蓝方医疗兵挪远（走“无人救→阵亡慢镜→部署”）
  for (const u of g.units) if (u.team === 0 && u.cls === 'medic') { u.pos.x += 90; u.pos.z += 90; }
  const e = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  // 让凶手残血 + 靠近一点（真实距离）
  e.health = 23; e.spawnProtect = 0;
  const px = g.player.pos.x, pz = g.player.pos.z;
  // 把敌人放到玩家前方 18m 处（找合法地面直接 set）
  e.pos.set(px + 12, g.player.pos.y + 0.2, pz + 12);
  window.__killer = { id: e.id, name: e.name, cls: e.cls, hp: e.health };
  window.__killer2 = e.id;
  w.killPlayerBy(e.id);
  g.hud.update(0.016);
  const s = w.snapshot();
  return { state: g.state, card: s.deathCard, domHidden: document.getElementById('killer-card').classList.contains('hidden'), domText: document.getElementById('killer-card').innerText.replace(/\s+/g, ' ').trim() };
});
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, 'killer-card.png') });
// 等进部署界面
await page.waitForFunction(() => window.__wobble.game.state === 'deploy', null, { timeout: 20000 });
await page.evaluate(() => { const g = window.__wobble.game; g.hud.update(0.016); });
await page.waitForTimeout(300);
log.deployLastDeath = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const el = document.getElementById('deploy-lastdeath');
  return { hidden: el.classList.contains('hidden'), text: el.innerText.replace(/\s+/g, ' ').trim(), deathCard: w.snapshot().deathCard };
});
await page.screenshot({ path: path.join(OUT, 'deploy-lastdeath.png') });
// 重生后清掉
log.afterRedeploy = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.deploySelection = -1; g.selectDeploy(g.squadDeployBase()); // 第一个队友
  if (g.deploySelection < 0) { g.selectDeploy(g.deployHome); g.deploySelection = g.deployHome; }
  g.confirmDeploy();
  return { state: g.state, deathCard: w.snapshot().deathCard };
});

// 爆头 + 普通枪死的名片 chip 验证（直接走 killUnit 真实分支）
log.cardVariants = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const e = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  g.state = 'playing'; g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 0;
  for (const u of g.units) if (u.team === 0 && u.cls === 'medic') { u.pos.x += 90; u.pos.z += 90; }
  e.health = 18; e.pos.set(g.player.pos.x + 40, g.player.pos.y, g.player.pos.z);
  g.killUnit(g.player, e, { headshot: true });
  g.hud.update(0.016);
  const hs = { card: w.snapshot().deathCard, text: document.getElementById('killer-card').innerText.replace(/\s+/g, ' ').trim() };
  return hs;
});

// ============ ② 回归：AI 出生点在旗圈外（真实 30s 对局包裹 spawnAIUnit 记录坐标） ============
await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.state = 'playing'; g.paused = false;
  window.__spawnLog = [];
  const orig = g.spawnAIUnit.bind(g);
  g.spawnAIUnit = (u) => {
    orig(u);
    window.__spawnLog.push({ id: u.id, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10 });
  };
});
log.aiSpawn = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.paused = true; w.god(true); g.state = 'playing';
  const r = g.debugRunSim(55, 3);
  const P = w.points;
  const near = [];
  let minD = 999;
  for (const sp of window.__spawnLog) {
    for (let i = 0; i < P.length; i++) {
      const d = Math.hypot(sp.x - P[i].x, sp.z - P[i].z);
      if (d < 22) { near.push({ id: sp.id, p: P[i].id, d: Math.round(d * 10) / 10 }); if (d < minD) minD = d; }
    }
  }
  const inCircle = near.filter((n) => n.d < 10);
  return { totalSpawns: window.__spawnLog.length, nearPointSpawns: near.length, minDistToPointCenter: near.length ? Math.round(minD * 10) / 10 : null, spawnsInsideFlagCircle: inCircle.length, sampleNear: near.slice(0, 8) };
});

// 玩家据点部署落点：应在旗圈外（≥12m）
log.playerPointDeploy = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const P = w.points;
  g.startGame(); g.paused = true; g.state = 'playing';
  // 找一个 BLUE 稳定点
  const i = g.pointOwner.findIndex((o, k) => o === 0 && !g.contested[k] && g.control[k] >= 0.999 && k !== 2);
  g.state = 'deploy'; g.selectDeploy(i);
  const sel = g.deploySelection;
  g.confirmDeploy();
  const d = Math.hypot(g.player.pos.x - P[i].x, g.player.pos.z - P[i].z);
  return { point: P[i].id, selected: sel, deployed: sel === i, distFromFlagCenter: Math.round(d * 10) / 10, chuting: g.player.isChuting, state: g.state };
});

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'conquest.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();