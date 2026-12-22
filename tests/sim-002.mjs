// WOBBLE-002：断岭边境 6 种子 × 180s 离线固定步长采集（真实开火/视线/区间/旗帜/卡住/回援/夺点反攻）
import { launchBrowser, startStatic, DIST_NEW, SEEDS } from './sim-001e.mjs';
import fs from 'node:fs';
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url + '/?map=ridge&size=24', { waitUntil: 'load' });
await page.waitForTimeout(900);

const out = [];
for (const seed of SEEDS) {
  const r = await page.evaluate(({ seed, seconds }) => {
    // 重置 RNG 种子
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = window.__wobble;
    const g = w.game;
    const gs = g;
    gs.startGame();
    gs.paused = true;
    gs.state = 'playing';
    gs.pointerLocked = false;
    const wGod = w.god; wGod(true);
    const dt = 1 / 30;
    const steps = Math.round(seconds / dt);
    const units = g.units;
    const N = units.length;
    const pts = w.points;
    const region = (x, z) => {
      let best = 0, bd = 1e9;
      for (let i = 0; i < pts.length; i++) { const d = Math.hypot(x - pts[i].x, z - pts[i].z); if (d < bd) { bd = d; best = i; } }
      return bd < 48 ? 'ABCDE'[best] : (z < -62 ? 'N' : z > 68 ? 'S' : 'M');
    };
    const prevShot = units.map((u) => u.lastShotTime);
    const prevAlive = units.map((u) => u.alive);
    const spawnT = new Array(N).fill(0);
    const prevOwner = g.pointOwner.slice();
    const prevPos = units.map((u) => ({ x: u.pos.x, z: u.pos.z, t: 0 }));
    const shots = []; // {t, team, x, z, region, real}
    const deaths = [];
    const spawnDeaths = [];
    const flagChanges = [];
    const firstArrive = { blue: {}, red: {} };
    const squadsSeen = {};
    let firstFire = -1, firstPlayerThreat = -1;
    const regionAlive = { A: 0, B: 0, C: 0, D: 0, E: 0, N: 0, S: 0, M: 0 };
    const regionSamples = 0;
    let stuckEvents = 0, flankObserved = 0;
    const flankLogSeen = new Set();
    let guardSeen = 0, captureOwned = 0, reinforceLogs = 0;
    const tail = [];
    // LOS helper
    const V = g.player.pos.constructor;
    const hasLOS = (u, o) => {
      const eye = new V(u.pos.x, u.pos.y + (u.crouched ? 1.05 : 1.55), u.pos.z);
      const tgt = new V(o.pos.x, o.pos.y + (o.crouched ? 0.78 : 1.15), o.pos.z);
      return !g.world.blockedLOS(eye, tgt);
    };
    for (let s = 1; s <= steps; s++) {
      g.updateSim(dt, g.time);
      const t = g.time;
      for (let i = 0; i < N; i++) {
        const u = units[i];
        if (u.alive && !prevAlive[i]) spawnT[i] = t;
        if (!u.alive && prevAlive[i]) {
          deaths.push({ t: Math.round(t * 10) / 10, team: u.team, id: i, x: Math.round(u.pos.x), z: Math.round(u.pos.z), region: region(u.pos.x, u.pos.z) });
          if (t - spawnT[i] < 3.0) spawnDeaths.push({ t: Math.round(t * 10) / 10, id: i, team: u.team, life: Math.round((t - spawnT[i]) * 10) / 10 });
        }
        prevAlive[i] = u.alive;
        // shots
        if (u.alive && u.lastShotTime > prevShot[i] + 1e-6) {
          let real = false;
          for (let j = 0; j < N; j++) {
            const o = units[j];
            if (!o.alive || o.team === u.team) continue;
            if (Math.hypot(o.pos.x - u.pos.x, o.pos.z - u.pos.z) < 55 && hasLOS(u, o)) { real = true; break; }
          }
          if (real) shots.push({ t: Math.round(t * 100) / 100, team: u.team, x: Math.round(u.pos.x), z: Math.round(u.pos.z), region: region(u.pos.x, u.pos.z) });
          // player threat: enemy AI fires at player with LOS within 55
          if (u.team === 1 && u.ai && u.ai.enemyId === 0 && firstPlayerThreat < 0) {
            const p = units[0];
            if (Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z) < 55 && hasLOS(u, p)) firstPlayerThreat = Math.round(t * 10) / 10;
          }
        }
        prevShot[i] = u.lastShotTime;
        // first arrival per team to C/B/D
        if (u.alive && u.ai) {
          const tm = u.team === 0 ? 'blue' : 'red';
          for (const [pi, nm] of [[2, 'C'], [1, 'B'], [3, 'D']]) {
            if (firstArrive[tm][nm] === undefined && Math.hypot(u.pos.x - pts[pi].x, u.pos.z - pts[pi].z) < 15) firstArrive[tm][nm] = Math.round(t * 10) / 10;
          }
        }
        // stuck: alive AI non-combat, moved <1.2m in 3s, target far
        const pp = prevPos[i];
        if (u.alive && u.ai && t - pp.t >= 3.0) {
          const moved = Math.hypot(u.pos.x - pp.x, u.pos.z - pp.z);
          const tp = pts[u.ai.targetPoint];
          const far = tp && Math.hypot(tp.x - u.pos.x, tp.z - u.pos.z) > 14;
          const combat = u.ai.visible || (t - u.lastShotTime < 3);
          if (moved < 1.2 && far && !combat) stuckEvents++;
          pp.x = u.pos.x; pp.z = u.pos.z; pp.t = t;
        }
      }
      // flag changes
      for (let i = 0; i < pts.length; i++) {
        if (g.pointOwner[i] !== prevOwner[i]) {
          flagChanges.push({ t: Math.round(t * 10) / 10, point: 'ABCDE'[i], owner: g.pointOwner[i] });
          prevOwner[i] = g.pointOwner[i];
        }
      }
      // real firefight detection: shots by both teams within 8s in same area (60m) or any
      if (firstFire < 0 && shots.length > 2) {
        for (let i = 0; i < shots.length; i++) for (let j = i + 1; j < shots.length; j++) {
          if (shots[i].team !== shots[j].team && Math.abs(shots[i].t - shots[j].t) < 8 && Math.hypot(shots[i].x - shots[j].x, shots[i].z - shots[j].z) < 65) { firstFire = Math.round(Math.min(shots[i].t, shots[j].t)); break; }
          if (firstFire >= 0) break;
        }
      }
      // samples every 1s
      if (s % 30 === 0) {
        for (let i = 0; i < N; i++) if (units[i].alive && !units[i].isPlayer) regionAlive[region(units[i].pos.x, units[i].pos.z)] += 1;
        // logs
        const sl = g.aiCtx.squadLogs;
        if (g.snapshot) void 0;
        const log = gs.aiCtx;
        for (const f of (log.flankLog ?? [])) { const k = f.t + ':' + f.team + ':' + f.squadId; if (!flankLogSeen.has(k)) { flankLogSeen.add(k); flankObserved++; } }
        reinforceLogs = (log.reinforceLog ?? []).length;
        for (const sq of (log.squads ?? [])) {
          if (sq.task === 'guard') guardSeen = Math.max(guardSeen, 1);
          const key = sq.id;
          if (sq.task === 'capture') { void key; }
          if (sq.task === 'reinforce') captureOwned = Math.max(captureOwned, 1);
        }
        if (s % 300 === 0) tail.push({ t: Math.round(t), owners: g.pointOwner.slice(), tickets: g.tickets.slice(), blueAlive: units.filter((u) => u.alive && u.team === 0).length, redAlive: units.filter((u) => u.alive && u.team === 1).length });
      }
    }
    // 区域同窗：10s bin 内同 bin 至少 2 个不同 region 且每 region 双方都有真实射击
    const bins = new Map();
    for (const sh of shots) {
      const b = Math.floor(sh.t / 10);
      if (!bins.has(b)) bins.set(b, new Map());
      const m = bins.get(b);
      if (!m.has(sh.region)) m.set(sh.region, new Set());
      m.get(sh.region).add(sh.team);
    }
    let dualRegionBins = 0, dualRegionFirstBin = -1;
    for (const [b, m] of bins) {
      let regions = 0;
      for (const [, teams] of m) if (teams.size >= 2) regions++;
      if (regions >= 2) { dualRegionBins++; if (dualRegionFirstBin < 0) dualRegionFirstBin = b * 10; }
    }
    // 开局 90s 内 dual region 10s 窗
    let dual90 = 0;
    for (const [b, m] of bins) {
      if (b >= 9) continue;
      let regions = 0;
      for (const [, teams] of m) if (teams.size >= 2) regions++;
      if (regions >= 2) dual90++;
    }
    // flank effect: log squad positions at dispatch vs later not tracked; record count
    const snapEnd = w.snapshot();
    const norm = {};
    for (const k of Object.keys(regionAlive)) norm[k] = +(regionAlive[k] / 180).toFixed(1);
    const stats = gs.debugAIStats().stats;
    return {
      seed, seconds,
      firstRealFire: firstFire, firstPlayerThreat, shotsReal: shots.length, deaths: deaths.length,
      spawnDeaths: spawnDeaths.length, spawnDeathList: spawnDeaths.slice(0, 5),
      flagChanges: flagChanges.slice(0, 16), flagChangeCount: flagChanges.length,
      ownersEnd: g.pointOwner.slice(), ticketsEnd: g.tickets.slice(),
      aliveEnd: [units.filter((u) => u.alive && u.team === 0).length, units.filter((u) => u.alive && u.team === 1).length],
      firstArrive, dualRegionBins, dualRegionFirstBin, dual90,
      stuckEvents, guardSeen, reinforceLogs, flankObserved,
      flankLog: (n) => n,
      regionAvgAlive: norm, tail, aiStats: stats,
      squadsEnd: snapEnd.squads.map((q) => ({ n: q.name, task: q.task, target: q.target, x: q.x, z: q.z, alive: q.alive })),
    };
  }, { seed, seconds: 180 });
  out.push(r);
  console.log(`seed ${seed}: fire=${r.firstRealFire}s threat=${r.firstPlayerThreat}s shots=${r.shotsReal} deaths=${r.deaths} flags=${r.flagChangeCount} arrive=${JSON.stringify(r.firstArrive)} dual90=${r.dual90} stuck=${r.stuckEvents} guard=${r.guardSeen} reinf=${r.reinforceLogs} flank=${r.flankObserved} owners=${JSON.stringify(r.ownersEnd)} spawnDeaths=${r.spawnDeaths}`);
}
const fails = [];
if (errors.length) fails.push('console errors: ' + errors.join(' | '));
fs.mkdirSync('shots/ridge', { recursive: true });
fs.writeFileSync('shots/ridge/analysis-6seed.json', JSON.stringify({ seeds: SEEDS, seconds: 180, errors, runs: out }, null, 1));
console.log('dual90 seeds', out.filter((r) => r.dual90 > 0).length, '/6; errors', errors.length);
await browser.close(); srv.close();