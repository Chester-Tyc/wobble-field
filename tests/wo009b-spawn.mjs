// WOBBLE-009B 验证：战地式重生规则
//  A) 据点被敌方踩圈开始翻旗（control<1）→ 玩家不能在该点空降（按钮锁定 + 点击被拒）；翻旗中止后恢复可空降
//  B) 玩家空降到我方据点 → 落在“旗后出生区”（圈外 ~17m），不再落在旗杆脚下
//  C) 真实 90s 对局：AI 每次重生位置的统计（距最近旗杆距离），确认不再在旗杆 4.6m 原地冒人，且不在被翻旗中的据点刷人
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-009/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const URL = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`;
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const log = {};

// ---------- A1) 敌方独自踩圈翻旗 → 该点不可空降 ----------
log.flagTurning = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.paused = true; g.state = 'playing';
  const BLUE = g.player.team, RED = BLUE === 0 ? 1 : 0;
  const A = w.points[0];
  const before = { owner: g.pointOwner[0], control: g.control[0], contested: g.contested[0], canDeploy: g.canDeployAt(0) };
  // 清场：把 A 圈附近的蓝兵移开，免得变成“双方争夺”而不是“被翻旗”
  for (const u of g.units) {
    if (!u.alive || u === g.player) continue;
    if (u.team === BLUE && Math.hypot(u.pos.x - A.x, u.pos.z - A.z) < 16) { u.pos.x += 45; u.pos.z += 45; }
  }
  // 找一名红兵钉在 A 旗圈中心，真实推进 1.5s（走 updateConquest）
  const red = g.units.find((u) => u.alive && u.team === RED && !u.isPlayer);
  for (let s = 0; s < 45; s++) {
    red.alive = true; red.health = 100; red.pos.set(A.x, A.y, A.z);
    g.updateSim(1 / 30, g.time);
  }
  const after = { owner: g.pointOwner[0], control: Math.round(g.control[0] * 1000) / 1000, contested: g.contested[0], canDeploy: g.canDeployAt(0), capTeam: g.capTeam[0] };
  // 撤走红兵，真实推进 8s 等旗回稳
  red.alive = false; red.respawnTimer = 999;
  for (let s = 0; s < 240; s++) g.updateSim(1 / 30, g.time);
  const recovered = { owner: g.pointOwner[0], control: Math.round(g.control[0] * 1000) / 1000, contested: g.contested[0], canDeploy: g.canDeployAt(0) };
  g.paused = false;
  return { before, after, recovered };
});

// ---------- A2) 部署界面：翻旗中的 A 点按钮锁定、点击被拒 ----------
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.debugForceControl(0, 0.55); // 模拟“旗已被敌方翻了一半”
  const e = w.nearestEnemy(); w.killPlayerBy(e.id);
});
await page.waitForFunction(() => window.__wobble.game.state === 'deploy', null, { timeout: 12000 });
await page.waitForTimeout(400);
log.deployLocked = await page.evaluate(() => {
  const g = window.__wobble.game;
  const a = g.hud.dpEls[0];
  const beforeSel = g.deploySelection;
  if (a && !a.disabled) a.click();
  const txt = (document.body.innerText.match(/翻旗期间不能空降|正在被争夺/) || [''])[0];
  return {
    owner: g.pointOwner[0], control: Math.round(g.control[0] * 1000) / 1000,
    btnDisabled: a ? a.disabled : null, btnClass: a ? a.className : null,
    selectionBefore: beforeSel, selectionAfter: g.deploySelection, toast: txt,
    options: window.__wobble.snapshot().deployOptions.map((o) => ({ id: o.id, allowed: o.allowed })),
  };
});
await page.screenshot({ path: path.join(OUT, 'deploy-locked-contested.png') });
// 恢复旗稳 → 可选 A 点
log.deployAllowedAfterRecover = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.debugForceControl(0, 1);
  g.hud.updateDeploy ? g.hud.updateDeploy() : null;
  return { canDeploy: g.canDeployAt(0) };
});
await page.waitForTimeout(250);
// 点击 A 点按钮（真实 DOM 点击），确认选中并可部署
log.deploySelectOk = await page.evaluate(() => {
  const g = window.__wobble.game;
  const a = g.hud.dpEls[0];
  if (a && !a.disabled) a.click();
  return { selection: g.deploySelection, cls: a ? a.className : null, disabled: a ? a.disabled : null, btnDeployDisabled: document.getElementById('btn-deploy') ? document.getElementById('btn-deploy').disabled : null, btnDeployText: document.getElementById('btn-deploy') ? document.getElementById('btn-deploy').textContent : '' };
});
await page.screenshot({ path: path.join(OUT, 'deploy-point-allowed.png') });

// ---------- B) 空降到 A：落点是旗后出生区（圈外 ~17m） ----------
log.playerDropSpot = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const A = w.points[0];
  w.selectDeploy(0); w.confirmDeploy();
  const p = g.player.pos;
  return { state: g.state, alive: g.player.alive, distToPole: Math.round(Math.hypot(p.x - A.x, p.z - A.z) * 10) / 10, spawnProtect: Math.round(g.player.spawnProtect * 100) / 100, yAboveGround: Math.round((p.y - g.world.ground(p.x, p.z)) * 10) / 10 };
});

// ---------- C) 真实对局：AI 重生位置统计 ----------
await page.goto(URL, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
log.aiSpawns = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  window.__spawnLog = [];
  const orig = g.spawnAIUnit.bind(g);
  g.spawnAIUnit = (u) => {
    orig(u);
    const pts = w.points; let bi = -1, bd = 1e9;
    for (let i = 0; i < pts.length; i++) { const d = Math.hypot(u.pos.x - pts[i].x, u.pos.z - pts[i].z); if (d < bd) { bd = d; bi = i; } }
    window.__spawnLog.push({ t: Math.round(g.time * 10) / 10, team: u.team, d: Math.round(bd * 10) / 10, near: bi, owner: g.pointOwner[bi], control: Math.round(g.control[bi] * 100) / 100 });
  };
  g.startGame(); g.paused = true; g.state = 'playing';
  g.debugRunSim(90, 5);
  const L = window.__spawnLog;
  const ds = L.map((x) => x.d).sort((a, b) => a - b);
  const q = (f) => ds.length ? ds[Math.min(ds.length - 1, Math.floor(f * (ds.length - 1)))] : 0;
  const atPoint = L.filter((x) => x.owner === x.team); // 出生时最近据点归本方（据点出生）
  const turned = atPoint.filter((x) => Math.abs(x.control) < 0.999);
  return {
    total: L.length,
    dist: { min: ds[0], p25: q(0.25), median: q(0.5), p75: q(0.75), max: ds[ds.length - 1] },
    within11m: L.filter((x) => x.d <= 11).length,
    zone11to25: L.filter((x) => x.d > 11 && x.d <= 25).length,
    over25: L.filter((x) => x.d > 25).length,
    spawnedOnOwnPoint: atPoint.length,
    spawnedOnTurnedPoint: turned.length, // 必须是 0：被翻旗中的据点不刷人
    sample: L.slice(0, 25),
  };
});
log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'spawn-rules.json'), JSON.stringify(log, null, 2));
await browser.close(); srv.srv.close();