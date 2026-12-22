// WOBBLE-002《断岭边境》正式验收采集：
//  1) 24v24 新图 6 固定种子 × 180s（正常起点）
//  2) 同样的 6 固定种子 × 180s（?swap=1 双方交换起点）
//  3) 新图 24v24 完整一局到结算 + 重开完整性
//  4) 旧图 12v12 / 新图 12v12 回归
// 用法：npm run build && node tests/accept-002.mjs
import { launchBrowser, startStatic, DIST_NEW, SEEDS } from './sim-001e.mjs';
import fs from 'node:fs';

const outDir = 'shots/ridge';
fs.mkdirSync(outDir, { recursive: true });
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const errors = [];

async function openPage(query) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${query}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${query}: ${String(e)}`));
  await page.goto(url + '/' + query, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
  await page.waitForTimeout(700);
  return page;
}

/** 离线固定步长跑一局，采集全部验收指标 */
async function runSim(page, { seed, seconds, dt = 1 / 30, stopOnResult = false }) {
  return page.evaluate(({ seed, seconds, dt, stopOnResult }) => {
    let a = seed >>> 0;
    Math.random = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    const w = window.__wobble;
    const g = w.game;
    // 关闭音效随机消耗/实时节流：保证固定种子离线模拟严格可复现（音效不影响玩法判定）
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
    g.startGame();
    g.paused = true;
    g.state = 'playing';
    g.pointerLocked = false;
    w.god(true);
    const units = g.units;
    const N = units.length;
    const pts = w.points;
    const region = (x, z) => {
      let best = 0, bd = 1e9;
      for (let i = 0; i < pts.length; i++) {
        const d = Math.hypot(x - pts[i].x, z - pts[i].z);
        if (d < bd) { bd = d; best = i; }
      }
      return bd < 48 ? 'ABCDE'[best] : (z < -62 ? 'N' : z > 68 ? 'S' : 'M');
    };
    const prevShot = units.map((u) => u.lastShotTime);
    const prevAlive = units.map((u) => u.alive);
    const spawnT = new Array(N).fill(0);
    const prevOwner = g.pointOwner.slice();
    const shots = [];
    const deaths = [];
    const spawnDeaths = [];
    const flagChanges = [];
    const firstArrive = { blue: {}, red: {} };
    let firstFire = -1;
    let firstPlayerThreat = -1;
    let firstPlayerLOS = -1;
    let firstPlayerDamage = -1;
    const regionAlive = { A: 0, B: 0, C: 0, D: 0, E: 0, N: 0, S: 0, M: 0 };
    let regionSamples = 0;
    let stickyHeuristic = 0;
    const prevPos = units.map((u) => ({ x: u.pos.x, z: u.pos.z, t: 0 }));
    const traj = [];
    const V = g.player.pos.constructor;
    const hasLOS = (u, o) => {
      const eye = new V(u.pos.x, u.pos.y + (u.crouched ? 1.05 : 1.55), u.pos.z);
      const tgt = new V(o.pos.x, o.pos.y + (o.crouched ? 0.78 : 1.15), o.pos.z);
      return !g.world.blockedLOS(eye, tgt);
    };
    let prevHp = units[0].health;
    let endState = 'playing';
    const steps = Math.round(seconds / dt);
    let stepsRun = 0;
    for (let s = 1; s <= steps; s++) {
      g.updateSim(dt, g.time);
      stepsRun++;
      const t = g.time;
      const p = units[0];
      if (p.health < prevHp - 1e-4 && firstPlayerDamage < 0) firstPlayerDamage = Math.round(t * 10) / 10;
      prevHp = p.health;
      for (let i = 0; i < N; i++) {
        const u = units[i];
        if (u.alive && !prevAlive[i]) spawnT[i] = t;
        if (!u.alive && prevAlive[i]) {
          deaths.push({ t: Math.round(t * 10) / 10, team: u.team, id: u.id, x: Math.round(u.pos.x), z: Math.round(u.pos.z), region: region(u.pos.x, u.pos.z) });
          if (t - spawnT[i] < 3.0) spawnDeaths.push({ t: Math.round(t * 10) / 10, id: u.id, team: u.team, life: Math.round((t - spawnT[i]) * 10) / 10 });
        }
        prevAlive[i] = u.alive;
        if (u.alive && u.lastShotTime > prevShot[i] + 1e-6) {
          let real = false;
          for (let j = 0; j < N; j++) {
            const o = units[j];
            if (!o.alive || o.team === u.team) continue;
            if (Math.hypot(o.pos.x - u.pos.x, o.pos.z - u.pos.z) < 55 && hasLOS(u, o)) { real = true; break; }
          }
          if (real) shots.push({ t: Math.round(t * 100) / 100, team: u.team, x: Math.round(u.pos.x), z: Math.round(u.pos.z), region: region(u.pos.x, u.pos.z) });
          if (u.team === 1 && u.ai && firstPlayerThreat < 0 && p.alive) {
            if (Math.hypot(p.pos.x - u.pos.x, p.pos.z - u.pos.z) < 55 && hasLOS(u, p)) firstPlayerThreat = Math.round(t * 10) / 10;
          }
        }
        prevShot[i] = u.lastShotTime;
        if (u.alive && u.ai) {
          const tm = u.team === 0 ? 'blue' : 'red';
          for (const [pi, nm] of [[2, 'C'], [1, 'B'], [3, 'D']]) {
            if (firstArrive[tm][nm] === undefined && Math.hypot(u.pos.x - pts[pi].x, u.pos.z - pts[pi].z) < 15) firstArrive[tm][nm] = Math.round(t * 10) / 10;
          }
        }
        const pp = prevPos[i];
        if (u.alive && u.ai && t - pp.t >= 3.0) {
          const moved = Math.hypot(u.pos.x - pp.x, u.pos.z - pp.z);
          const tp = pts[u.ai.targetPoint];
          const far = tp && Math.hypot(tp.x - u.pos.x, tp.z - u.pos.z) > 14;
          const combat = u.ai.visible || (t - u.lastShotTime < 3);
          if (moved < 1.2 && far && !combat) stickyHeuristic++;
          pp.x = u.pos.x; pp.z = u.pos.z; pp.t = t;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        if (g.pointOwner[i] !== prevOwner[i]) {
          flagChanges.push({ t: Math.round(t * 10) / 10, point: 'ABCDE'[i], owner: g.pointOwner[i] });
          prevOwner[i] = g.pointOwner[i];
        }
      }
      if (firstPlayerLOS < 0 && p.alive && s % 15 === 0) {
        for (let j = 1; j < N; j++) {
          const o = units[j];
          if (!o.alive || o.team !== 1) continue;
          if (Math.hypot(o.pos.x - p.pos.x, o.pos.z - p.pos.z) < 55 && hasLOS(o, p)) {
            firstPlayerLOS = Math.round(t * 10) / 10;
            break;
          }
        }
      }
      if (firstFire < 0 && shots.length > 2) {
        outer: for (let i = 0; i < shots.length; i++) {
          for (let j = i + 1; j < shots.length; j++) {
            if (shots[i].team !== shots[j].team && Math.abs(shots[i].t - shots[j].t) < 8 && Math.hypot(shots[i].x - shots[j].x, shots[i].z - shots[j].z) < 65) {
              firstFire = Math.round(Math.min(shots[i].t, shots[j].t));
              break outer;
            }
          }
        }
      }
      if (s % 30 === 0) {
        for (let i = 0; i < N; i++) if (units[i].alive && !units[i].isPlayer) regionAlive[region(units[i].pos.x, units[i].pos.z)] += 1;
        regionSamples++;
      }
      if (s % 60 === 0) {
        const sqs = g.aiCtx.squads ?? [];
        const posById = new Map(units.map((u) => [u.id, u]));
        traj.push({
          t: Math.round(t),
          sq: sqs.map((q) => {
            let sx = 0, sz = 0, n = 0;
            for (const id of q.memberIds) { const m = posById.get(id); if (m && m.alive) { sx += m.pos.x; sz += m.pos.z; n++; } }
            return n ? [Math.round(sx / n), Math.round(sz / n), n] : null;
          }),
        });
      }
      if (stopOnResult && g.state === 'result') { endState = g.state; break; }
    }
    // dual-region 10s windows
    const bins = new Map();
    for (const sh of shots) {
      const b = Math.floor(sh.t / 10);
      if (!bins.has(b)) bins.set(b, new Map());
      const m = bins.get(b);
      if (!m.has(sh.region)) m.set(sh.region, new Set());
      m.get(sh.region).add(sh.team);
    }
    let dualRegionBins = 0, dualRegionFirstBin = -1, dual90 = 0;
    for (const [b, m] of bins) {
      let regions = 0;
      for (const [, teams] of m) if (teams.size >= 2) regions++;
      if (regions >= 2) {
        dualRegionBins++;
        if (dualRegionFirstBin < 0) dualRegionFirstBin = b * 10;
        if (b < 9) dual90++;
      }
    }
    const stats = { ...g.aiCtx.stats };
    const logs = {
      reinforce: (g.aiCtx.reinforceLog ?? []).slice(),
      flank: (g.aiCtx.flankLog ?? []).slice(),
      stuck: (g.aiCtx.stuckLog ?? []).slice(-30),
    };
    // 完整夺点→留守→反攻链：占点后 25s 内有同队 guard 记录，随后被对方重新夺回
    const episodes = [];
    for (let k = 0; k < flagChanges.length; k++) {
      const fc = flagChanges[k];
      if (fc.owner === null || fc.owner === undefined) continue;
      const pi = 'ABCDE'.indexOf(fc.point);
      const guard = logs.reinforce.find((r) => r.kind === 'guard' && r.pointIdx === pi && r.team === fc.owner && r.t >= fc.t - 0.2 && r.t <= fc.t + 25);
      if (!guard) continue;
      const rec = flagChanges.find((f2, k2) => k2 > k && f2.point === fc.point && f2.owner !== null && f2.owner !== fc.owner);
      episodes.push({
        point: fc.point, capturedBy: fc.owner, tCapture: fc.t, tGuard: guard.t,
        recapturedBy: rec ? rec.owner : null, tRecapture: rec ? rec.t : null,
        complete: !!rec,
      });
    }
    const norm = {};
    for (const k of Object.keys(regionAlive)) norm[k] = +(regionAlive[k] / Math.max(1, regionSamples)).toFixed(1);
    return {
      seed, seconds, stepsRun, endState, matchTime: Math.round(g.matchTime * 10) / 10,
      matchEnded: endState === 'result', ticketsEnd: g.tickets.slice(),
      ownersEnd: g.pointOwner.slice(),
      units: N,
      firstRealFire: firstFire, firstPlayerThreat, firstPlayerLOS, firstPlayerDamage,
      shotsReal: shots.length, deaths: deaths.length, spawnDeaths: spawnDeaths.length, spawnDeathList: spawnDeaths.slice(0, 8),
      flagChanges: flagChanges.slice(0, 24), flagChangeCount: flagChanges.length,
      firstArrive, dualRegionBins, dualRegionFirstBin, dual90,
      stuckEvents: stats.stuckEvents ?? 0, stickyHeuristic,
      guardAssigns: stats.guardAssigns ?? 0, reinforceEvents: stats.reinforceEvents ?? 0,
      flankDispatches: stats.flankDispatches ?? 0, southFlankArrivals: stats.southFlankArrivals ?? 0,
      aiStats: stats, logs, episodes,
      regionAvgAlive: norm, traj,
      squadsEnd: (g.aiCtx.squads ?? []).map((q) => ({ id: q.id, team: q.team, name: q.name, task: q.task, target: q.targetPoint, alive: q.memberIds.map((id) => units.find((u) => u.id === id)).filter((u) => u && u.alive).length })),
    };
  }, { seed, seconds, dt, stopOnResult });
}

const report = { when: new Date().toISOString(), map: 'ridge', seeds: SEEDS, errors, runs: {}, swap: {}, regress: {}, fullMatch: null };
try {
  // ---------- 1. 正常起点 6 种子 ----------
  let page = await openPage('?map=ridge&size=24');
  const meta = await page.evaluate(() => ({
    mapId: window.__wobble.mapId, teamSize: window.__wobble.teamSize, points: window.__wobble.points,
    navAudit: window.__wobble.navAudit(), world: window.__wobble.world(), render: window.__wobble.render(),
  }));
  report.meta = meta;
  for (const seed of SEEDS) {
    const r = await runSim(page, { seed, seconds: 180 });
    report.runs[seed] = r;
    console.log(`[normal ${seed}] fire=${r.firstRealFire} threat=${r.firstPlayerThreat}/${r.firstPlayerLOS} flags=${r.flagChangeCount} dual90=${r.dual90} stuck=${r.stuckEvents} reinf=${r.reinforceEvents} guard=${r.guardAssigns} flank=${r.flankDispatches}+${r.southFlankArrivals} spawnD=${r.spawnDeaths} episodes=${r.episodes.filter((e) => e.complete).length} owners=${JSON.stringify(r.ownersEnd)}`);
  }
  await page.close();

  // ---------- 2. swap 换边 6 种子 ----------
  page = await openPage('?map=ridge&size=24&swap=1');
  report.swapMeta = await page.evaluate(() => ({ points: window.__wobble.points, deployHome: window.__wobble.deployHome, deployVanguard: window.__wobble.deployVanguard }));
  for (const seed of SEEDS) {
    const r = await runSim(page, { seed, seconds: 180 });
    report.swap[seed] = r;
    console.log(`[swap ${seed}] fire=${r.firstRealFire} flags=${r.flagChangeCount} dual90=${r.dual90} stuck=${r.stuckEvents} reinf=${r.reinforceEvents} guard=${r.guardAssigns} flank=${r.flankDispatches}+${r.southFlankArrivals} spawnD=${r.spawnDeaths} owners=${JSON.stringify(r.ownersEnd)}`);
  }
  await page.close();

  // ---------- 3. 完整一局到结算 + 重开 ----------
  page = await openPage('?map=ridge&size=24');
  let full = await runSim(page, { seed: 101, seconds: 900, stopOnResult: true });
  const restartInfo = await page.evaluate(() => {
    const w = window.__wobble;
    const g = w.game;
    w.restart();
    g.paused = true;
    const units = g.units;
    const sqs = g.aiCtx.squads ?? [];
    const aiIds = units.filter((u) => u.ai).map((u) => u.id);
    const memberIds = sqs.flatMap((q) => q.memberIds);
    const aiSet = new Set(aiIds);
    const aiMembers = memberIds.filter((id) => aiSet.has(id));
    const counts = {};
    for (const id of aiMembers) counts[id] = (counts[id] ?? 0) + 1;
    const onceOk = aiIds.every((id) => counts[id] === 1) && aiMembers.length === aiIds.length;
    const byTeam = [0, 1].map((t) => sqs.filter((q) => q.team === t).length);
    const sqSizes = sqs.map((q) => q.memberIds.length);
    const uniqueIds = new Set(units.map((u) => u.id)).size;
    const statsAfterRestart = { ...g.aiCtx.stats };
    const reinfLogAfterRestart = (g.aiCtx.reinforceLog ?? []).slice();
    const statsOnlyInitial = Object.entries(statsAfterRestart).every(([k, v]) => (k === 'guardAssigns' ? v === 2 : v === 0));
    const logsAtInitial = reinfLogAfterRestart.length === 2 && reinfLogAfterRestart.every((e) => e.t === 0 && e.kind === 'guard') && (g.aiCtx.flankLog?.length ?? 0) === 0 && (g.aiCtx.stuckLog?.length ?? 0) === 0;
    return {
      state: g.state, matchTime: g.time, units: units.length, aiUnits: aiIds.length, teams: [units.filter((u) => u.team === 0).length, units.filter((u) => u.team === 1).length],
      uniqueIds, squads: sqs.length, squadsByTeam: byTeam, sqSizes, allAiOnce: onceOk,
      players: units.filter((u) => u.isPlayer).length,
      coverClaimsFree: Array.from(g.aiCtx.coverClaims).every((v) => v === -1),
      corpses: g.corpses.length, grenades: g.grenades.size,
      tickets: g.tickets.slice(), owners: g.pointOwner.slice(),
      logsReset: { reinforce: g.aiCtx.reinforceLog?.length ?? 0, flank: g.aiCtx.flankLog?.length ?? 0, stuck: g.aiCtx.stuckLog?.length ?? 0 },
      statsAfterRestart, statsOnlyInitial, logsAtInitial,
      statsZero: Object.values(g.aiCtx.stats).every((v) => v === 0),
      alive: units.filter((u) => u.alive).length,
    };
  });
  report.fullMatch = { run: full, restart: restartInfo };
  console.log(`[full] ended=${full.matchEnded} t=${full.matchTime}s tickets=${JSON.stringify(full.ticketsEnd)} winner=${full.ticketsEnd[1] <= 0 ? 'BLUE' : full.ticketsEnd[0] <= 0 ? 'RED' : '-'}; restart units=${restartInfo.units} sq=${restartInfo.squads} once=${restartInfo.allAiOnce} state=${restartInfo.state}`);
  await page.close();

  // ---------- 4. 12v12 回归（旧图 + 新图）----------
  page = await openPage('?map=valley&size=12');
  const old12 = await runSim(page, { seed: 101, seconds: 90 });
  old12.map = 'valley'; old12.teamSize = await page.evaluate(() => window.__wobble.teamSize);
  report.regress.valley12 = { map: 'valley', teamSize: old12.teamSize, units: old12.units, firstRealFire: old12.firstRealFire, shotsReal: old12.shotsReal, flagChangeCount: old12.flagChangeCount, stuckEvents: old12.stuckEvents, squadsEnd: old12.squadsEnd };
  console.log(`[valley 12v12] units=${old12.units} fire=${old12.firstRealFire} flags=${old12.flagChangeCount} stuck=${old12.stuckEvents} squads=${old12.squadsEnd.length}`);
  await page.close();
  page = await openPage('?map=ridge&size=12');
  const new12 = await runSim(page, { seed: 101, seconds: 90 });
  new12.teamSize = await page.evaluate(() => window.__wobble.teamSize);
  report.regress.ridge12 = { map: 'ridge', teamSize: new12.teamSize, units: new12.units, firstRealFire: new12.firstRealFire, shotsReal: new12.shotsReal, flagChangeCount: new12.flagChangeCount, stuckEvents: new12.stuckEvents, squadsEnd: new12.squadsEnd };
  console.log(`[ridge 12v12] units=${new12.units} fire=${new12.firstRealFire} flags=${new12.flagChangeCount} stuck=${new12.stuckEvents} squads=${new12.squadsEnd.length}`);
  await page.close();
} catch (e) {
  report.fatal = String((e && e.stack) || e);
  console.error('FATAL', e);
} finally {
  report.errors = errors;
  fs.writeFileSync(`${outDir}/accept-002.json`, JSON.stringify(report, null, 1));
  await browser.close();
  srv.close();
}
if (report.fatal) process.exit(1);