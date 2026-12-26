// WOBBLE-007 稀疏排兵 / 多点交火 / 遇敌密度模拟
// 用法：node tests/wo007-sim.mjs [--size 16] [--seeds 42,777] [--swap 0,1] [--sec 120] [--out shots/ridge-007/sim.json]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'dist');
const SIZE = Number(args.size || 16);
const SEEDS = String(args.seeds || '42,777').split(',').map(Number);
const SWAPS = String(args.swap || '0,1').split(',').map(Number);
const SEC = Number(args.sec || 120);
const OUT = path.resolve(args.out || `shots/ridge-007/sim-size${SIZE}.json`);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const results = [];
for (const seed of SEEDS) for (const swap of SWAPS) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=${SIZE}&nolock=1&adaptive=0&seed=${seed}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const result = await page.evaluate(async (SEC) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    const pts = w.points;
    const sq0 = w.squads().map((s) => ({ id: s.id, name: s.name, team: s.team, target: s.targetPoint, members: s.memberIds.slice(), label: s.approachLabel || '' }));
    const run = g.debugRunSim(SEC, 2, 1 / 30);
    const samples = run.samples;
    const sqAlive = (smp, s) => smp.units.filter((u) => u[1] === s.team && s.members.includes(u[0]) && u[4]);

    // --- 遇敌密度（每个存活 AI 的最近敌人距离）---
    const nearest = []; const nearShare = { 15: 0, 25: 0, 40: 0, 60: 0 }; let unitSamples = 0;
    // --- 交火团规模：双方 30m 内互相连通的聚类 ---
    let maxCluster = 0; const clusterSamples = []; let multiFlagWindows = 0; let activeFlagWindows = 0;
    const flagActiveSamples = pts.map(() => 0);
    let maxAtFlag = pts.map(() => 0);
    const clusters = []; const squadTrack = [];
    for (const smp of samples) {
      const alive = smp.units.filter((u) => u[4]);
      // nearest enemy
      for (const u of alive) {
        let best = Infinity;
        for (const o of alive) if (o[1] !== u[1]) { const d = Math.hypot(o[2] - u[2], o[3] - u[3]); if (d < best) best = d; }
        nearest.push(best); unitSamples++;
        for (const k of Object.keys(nearShare)) if (best <= Number(k)) nearShare[k]++;
      }
      // flags with both teams near (35m)
      let active = 0; const perFlag = [];
      pts.forEach((p, i) => {
        let b = 0, r = 0, bMax = 0, rMax = 0;
        for (const u of alive) { const d = Math.hypot(u[2] - p.x, u[3] - p.z); if (d <= 35) { if (u[1] === 0) { b++; if (d < 14) bMax++; } else { r++; if (d < 14) rMax++; } } }
        const both = b > 0 && r > 0;
        if (both) active++;
        perFlag.push({ id: p.id, b, r, both });
        if (both) { flagActiveSamples[i]++; maxAtFlag[i] = Math.max(maxAtFlag[i], b + r); }
      });
      if (active > 0) activeFlagWindows++;
      if (active >= 2) multiFlagWindows++;
      if (smp.t % 10 === 0) {
        clusters.push({ t: smp.t, active, flags: perFlag.map((f) => `${f.id}:${f.b}/${f.r}`).join(' ') });
        squadTrack.push({ t: smp.t, sq: sq0.map((s) => {
          const al = sqAlive(smp, s);
          const cur = smp.squads.find((x) => x.id === s.id);
          const cx = al.length ? al.reduce((a, u) => a + u[2], 0) / al.length : null;
          const cz = al.length ? al.reduce((a, u) => a + u[3], 0) / al.length : null;
          const tgt = pts[cur ? cur.target : s.target];
          return `${s.team ? 'R' : 'B'}${s.id}:t${cur ? cur.target : '?'}/${cur ? cur.task : '?'}${al.length ? `@(${Math.round(cx)},${Math.round(cz)})d${Math.round(Math.hypot(cx - tgt.x, cz - tgt.z))}` : '@dead'}`;
        }) });
      }
      // engagement cluster sizes: connected components of blue-red proximity graph (30m)
      const idx = alive.map((u, i) => i); const parent = idx.map((i) => i);
      const find = (x) => { while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; } return x; };
      for (let i = 0; i < alive.length; i++) for (let j = i + 1; j < alive.length; j++) if (alive[i][1] !== alive[j][1] && Math.hypot(alive[i][2] - alive[j][2], alive[i][3] - alive[j][3]) < 30) { const a = find(i), b = find(j); if (a !== b) parent[a] = b; }
      const comp = new Map(); for (let i = 0; i < alive.length; i++) { const r = find(i); comp.set(r, (comp.get(r) || 0) + 1); }
      // only count components that actually contain both teams
      for (const [r, n] of comp) {
        let teams = new Set(); for (let i = 0; i < alive.length; i++) if (find(i) === r) teams.add(alive[i][1]);
        if (teams.size === 2) { clusterSamples.push(n); if (n > maxCluster) maxCluster = n; }
      }
    }
    nearest.sort((a, b) => a - b);
    const q = (p) => nearest[Math.floor(nearest.length * p)];

    // --- deaths by zone ---
    const zoneDeaths = pts.map(() => ({ blue: 0, red: 0 })); let otherDeaths = 0;
    const lastPos = new Map();
    for (const smp of samples) for (const u of smp.units) {
      const prev = lastPos.get(u[0]);
      if (!u[4] && (!prev || prev.alive)) {
        if (prev && prev.alive) {
          let zi = -1, zd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(prev.x - p.x, prev.z - p.z); if (d < zd) { zd = d; zi = i; } });
          if (zd <= 42) zoneDeaths[zi][u[1] === 0 ? 'blue' : 'red']++; else otherDeaths++;
        } else otherDeaths++;
      }
      lastPos.set(u[0], { alive: !!u[4], x: u[2], z: u[3] });
    }
    // --- squad timelines ---
    const squadFirst = {};
    for (const s of sq0) {
      const tgt = pts[s.target]; let first25 = null, firstCap = null; const timeline = []; let last = '';
      for (const smp of samples) {
        const cur = smp.squads.find((x) => x.id === s.id); if (!cur) continue;
        const alive = sqAlive(smp, s); if (!alive.length) continue;
        const ds = alive.map((u) => Math.hypot(u[2] - tgt.x, u[3] - tgt.z));
        if (first25 === null && ds.some((d) => d <= 25)) first25 = smp.t;
        if (firstCap === null && ds.some((d) => d <= 10.5)) firstCap = smp.t;
        const sig = `${cur.target}/${cur.task}`;
        if (sig !== last) { timeline.push([smp.t, sig]); last = sig; }
      }
      squadFirst[s.id] = { name: s.name, team: s.team, initTarget: s.target, first25, firstCap, timeline };
    }
    const ownerChanges = []; let prev = samples[0].owners.slice();
    for (const smp of samples) {
      const flips = [];
      smp.owners.forEach((o, i) => { if (o !== prev[i]) flips.push({ pi: i, owner: o }); });
      if (flips.length) ownerChanges.push({ t: smp.t, owners: smp.owners, tickets: smp.tickets, flips });
      prev = smp.owners.slice();
    }
    const snap = w.snapshot();
    return {
      nearest: { p25: +q(0.25).toFixed(1), p50: +q(0.5).toFixed(1), p75: +q(0.75).toFixed(1), p90: +q(0.9).toFixed(1) },
      nearShare: Object.fromEntries(Object.entries(nearShare).map(([k, v]) => [k, +(100 * v / Math.max(1, unitSamples)).toFixed(1)])),
      cluster: { avg: +(clusterSamples.reduce((a, b) => a + b, 0) / Math.max(1, clusterSamples.length)).toFixed(1), max: maxCluster, windows: clusterSamples.length, samples: samples.length },
      flags: { activeWindows: activeFlagWindows, multiFlagWindows, totalWindows: samples.length, perFlag: pts.map((p, i) => ({ id: p.id, bothWindows: flagActiveSamples[i], maxAtFlag: maxAtFlag[i] })) },
      clustersEvery10s: clusters, squadEvery10s: squadTrack,
      zoneDeaths, otherDeaths, ownerChanges, squadFirst,
      stuckLog: run.stuckLog.slice(0, 60),
      squadsFinal: w.squads().map((s) => ({ id: s.id, name: s.name, team: s.team, target: s.targetPoint, task: s.task, alive: s.memberIds.filter((id) => g.units.find((u) => u.id === id)?.alive).length })),
      snaps: { tickets: snap.tickets, owners: snap.pointOwner, blueDeaths: snap.blueDeaths, redDeaths: snap.redDeaths, matchTime: snap.matchTime, aiStats: w.aiStats().stats },
      errors: [],
    };
  }, SEC);
  result.seed = seed; result.swap = swap; result.size = SIZE; result.errors = errors;
  results.push(result);
  console.log(`\nseed=${seed} swap=${swap} size=${SIZE} tickets=${JSON.stringify(result.snaps.tickets)} owners=${JSON.stringify(result.snaps.owners)} deaths=${result.snaps.blueDeaths}/${result.snaps.redDeaths}`);
  console.log('  nearest enemy dist p25/p50/p75/p90 =', JSON.stringify(result.nearest), 'within15/25/40/60m%=', JSON.stringify(result.nearShare));
  console.log('  engagement clusters avg/max =', result.cluster.avg, '/', result.cluster.max, ' flagActive windows', result.flags.activeWindows, 'multiFlag', result.flags.multiFlagWindows, '/', result.flags.totalWindows);
  console.log('  flags both-team windows:', result.flags.perFlag.map((f) => `${f.id}:${f.bothWindows}(max${f.maxAtFlag})`).join(' '));
  console.log('  deaths:', result.zoneDeaths.map((z, i) => `${'ABCDE'[i]}:${z.blue}/${z.red}`).join(' '), 'other', result.otherDeaths);
  for (const [sid, s] of Object.entries(result.squadFirst)) console.log(`    sq${sid} ${s.name} tgt${s.initTarget} 25m=${s.first25} cap=${s.firstCap} tl=${s.timeline.map((x) => x[0] + ':' + x[1]).join(' ')}`);
  console.log('  stuckLog', JSON.stringify(result.stuckLog.slice(0, 12).map((s) => ({ t: s.t, id: s.unitId ?? s.id, x: s.x, z: s.z }))));
  console.log('  ownerChanges', JSON.stringify(result.ownerChanges.map((o) => [o.t, o.owners.join(',')])));
  console.log('  aiStats stuck/routeFails/bound', result.snaps.aiStats.stuckEvents, result.snaps.aiStats.routeFails, `${result.snaps.aiStats.boundSuccesses ?? 0}/${result.snaps.aiStats.boundFailures ?? 0}`, 'reinforce', result.snaps.aiStats.reinforceEvents);
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log('->', OUT);