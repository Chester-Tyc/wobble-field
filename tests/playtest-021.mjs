// 玩家视角试玩：真实点击开始 / 真实 WASD 推进 / 自动瞄准开火 / 真实 E 上车、Q 换座、Z 指令
// 记录：首次接敌时间、可见敌人与 30m 内敌人数分布、交火与伤亡、推进距离、卡住次数、FPS、报错
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/playtest-021');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=20261225&class=assault`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, 'pt-01-lobby.png') });
const log = {};
log.lobby = await page.evaluate(() => ({ build: document.getElementById('lobby-build')?.textContent, title: document.getElementById('stage-title')?.textContent, tags: document.getElementById('stage-tags')?.innerText.replace(/\s+/g, ' ') }));
// 真实点击「开始部署」
await page.click('#btn-start');
await page.waitForTimeout(1500);
log.afterStart = await page.evaluate(() => { const w = window.__wobble, g = w.game; return { state: g.state, time: Math.round(g.time * 100) / 100, points: w.points.map((p) => p.id), player: [Math.round(g.player.pos.x), Math.round(g.player.pos.z)], toast: document.getElementById('toast')?.textContent }; });
// 战场循环（自动玩家）：timeScale 1.5 加快模拟；真实 W 键推进，视线平滑转向目标点，遇敌自动瞄准开火
await page.evaluate(() => { window.__wobble.game.timeScale = 1.5; });
const samples = [];
const t0 = Date.now();
let killEvents = 0, firstContactT = -1, firstContactDist = -1;
const enemyNear = [], visEnemies = [];
let moved = 0, lastPos = null, stuckSamples = 0;
await page.keyboard.down('KeyW');
for (let i = 0; i < 70; i++) {
  const s = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    const p = g.player;
    if (!p.alive) return { dead: true, t: g.time, state: g.state, deaths: p.deaths, kills: p.kills };
    // 目标：优先争夺中的点 / 最近的未占蓝点
    const pts = w.points.map((pt, idx) => ({ idx, ...pt, owner: g.pointOwner[idx], contested: g.contested[idx] }));
    let target = null, bd = 1e9;
    for (const pt of pts) { if (pt.owner === 0 && !pt.contested) continue; const d = Math.hypot(pt.x - p.pos.x, pt.z - p.pos.z) + (pt.id === 'C' ? -12 : 0); if (d < bd) { bd = d; target = pt; } }
    if (!target) target = pts[2];
    // 敌人扫描
    let bestE = null, bestD = 46, near30 = 0, vis = 0;
    for (const u of g.units) {
      if (!u.alive || u.team === p.team || u.isPlayer) continue;
      const d = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
      if (d < 30) near30++;
      if (d < 46) {
        // 粗略视线
        const fx = -Math.sin(g.playerState.yaw), fz = -Math.cos(g.playerState.yaw);
        const dot = ((u.pos.x - p.pos.x) * fx + (u.pos.z - p.pos.z) * fz) / (d || 1);
        if (dot > 0.2) vis++;
        if (d < bestD) { bestD = d; bestE = u; }
      }
    }
    const aim = bestE ? bestE : target;
    const dx = aim.pos ? aim.pos.x - p.pos.x : aim.x - p.pos.x;
    const dz = aim.pos ? aim.pos.z - p.pos.z : aim.z - p.pos.z;
    const wantYaw = Math.atan2(dx, dz) + Math.PI;
    let dy = wantYaw - g.playerState.yaw; while (dy > Math.PI) dy -= Math.PI * 2; while (dy < -Math.PI) dy += Math.PI * 2;
    const yaw = g.playerState.yaw + dy * 0.35;
    let pitch = 0;
    if (bestE) {
      const ey = bestE.pos.y + 1.15, my = p.pos.y + 1.62;
      pitch = Math.atan2(ey - my, Math.hypot(dx, dz));
    }
    w.look(yaw, pitch);
    g.vehicle?.updateMatrixWorld?.();
    return { t: Math.round(g.time * 10) / 10, x: Math.round(p.pos.x), z: Math.round(p.pos.z), hp: Math.round(p.health), kills: p.kills, deaths: p.deaths, state: g.state, target: target.id, td: Math.round(bd), near30, vis, enemyD: bestE ? Math.round(bestD) : -1, ammo: g.playerState.ammo[g.playerState.weapon], reloading: g.playerState.reloading, tickets: g.tickets.map((v) => Math.round(v)), owner: g.pointOwner.slice(), contested: g.contested.slice(), alive: g.units.filter((u) => u.alive && u.team === 0).length, aliveR: g.units.filter((u) => u.alive && u.team === 1).length };
  });
  if (s.dead) { samples.push({ ...s, dead: true }); break; }
  samples.push(s);
  enemyNear.push(s.near30); visEnemies.push(s.vis);
  if (firstContactT < 0 && s.near30 > 0) { firstContactT = s.t; firstContactDist = Math.round(s.near30); }
  if (s.kills > killEvents) killEvents = s.kills;
  if (lastPos) { const dm = Math.hypot(s.x - lastPos[0], s.z - lastPos[1]); moved += dm; if (dm < 0.15 && s.near30 === 0) stuckSamples++; }
  lastPos = [s.x, s.z];
  if (i === 8) await page.screenshot({ path: path.join(OUT, 'pt-02-advance.png') });
  if (s.enemyD >= 0 && s.enemyD < 40) {
    await page.mouse.move(640, 360); await page.mouse.down(); await page.waitForTimeout(260); await page.mouse.up();
    if (!log.firstFightShot) { log.firstFightShot = { t: s.t, enemyD: s.enemyD, hp: s.hp }; await page.waitForTimeout(120); await page.screenshot({ path: path.join(OUT, 'pt-03-first-contact.png') }); }
  } else {
    await page.waitForTimeout(380);
  }
  if (i === 45) await page.screenshot({ path: path.join(OUT, 'pt-04-midgame.png') });
  if (i === 69) await page.screenshot({ path: path.join(OUT, 'pt-05-late.png') });
}
await page.keyboard.up('KeyW');
log.battle = { wallMs: Date.now() - t0, samples: samples.length, firstContactT, firstContactDist, kills: killEvents, movedM: Math.round(moved), stuckSamples, enemyNearAvg: Math.round(enemyNear.reduce((a, b) => a + b, 0) / Math.max(1, enemyNear.length) * 10) / 10, enemyNearMax: Math.max(...enemyNear), visAvg: Math.round(visEnemies.reduce((a, b) => a + b, 0) / Math.max(1, visEnemies.length) * 10) / 10, visMax: Math.max(...visEnemies), last: samples[samples.length - 1], fps: await page.evaluate(() => window.__wobble.fps()), render: await page.evaluate(() => window.__wobble.render()) };
// Z 指令（真实按 Z）查看 toast
await page.keyboard.press('KeyZ'); await page.waitForTimeout(500);
log.zOrder = await page.evaluate(() => ({ toast: document.getElementById('toast')?.textContent, order: window.__wobble.snapshot().squadOrder, squad: (() => { const g = window.__wobble.game; const sq = g.aiCtx.squads?.find((s) => s.id === g.playerSquadId); return sq ? { task: sq.task, mode: sq.playerOrderMode, target: sq.targetPoint } : null; })() }));
// 阵亡/部署界面观察
log.death = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const s = w.snapshot();
  return { state: s.state, alive: g.player.alive, deaths: g.player.deaths, kills: g.player.kills, tickets: s.tickets, owner: s.pointOwner, deathsTotal: { blue: s.blueDeaths, red: s.redDeaths }, aliveBlue: s.aliveBlue, aliveRed: s.aliveRed, aiStats: s.aiModes, veh: s.vehicleStats, classKills: s.player.classStats?.kills };
});
await page.screenshot({ path: path.join(OUT, 'pt-06-end.png') });
log.errors = errors;
fs.writeFileSync(path.join(OUT, 'playtest.json'), JSON.stringify({ ...log, sampleLog: samples }, null, 2));
console.log(JSON.stringify({ battle: log.battle, zOrder: log.zOrder, death: log.death, errors: errors.length }, null, 2));
await browser.close();
srv.srv.close();