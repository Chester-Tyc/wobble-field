// WOBBLE-006R 180s 双换边 AI 分流/到场/交火探针
// 用法：node tests/wo006r-sim.mjs [--seeds 42,777] [--swap 0|1] [--sec 180]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'dist');
const SEEDS = String(args.seeds || '42,777').split(',').map(Number);
const SWAPS = String(args.swap || '0,1').split(',').map(Number);
const SEC = Number(args.sec || 180);
const OUT = path.resolve(args.out || `shots/ridge-006r/sim-${SEEDS.join('_')}.json`);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const results = [];
for (const seed of SEEDS) for (const swap of SWAPS) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&adaptive=0&seed=${seed}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const result = await page.evaluate(async (SEC) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    const pts = w.points;
    const sq0 = w.squads();
    const sqInit = JSON.parse(JSON.stringify(sq0.map((s) => ({ id: s.id, name: s.name, team: s.team, target: s.targetPoint, members: s.memberIds }))));
    const run = g.debugRunSim(SEC, 2, 1 / 30); const samples = run.samples;
    const CAP = 10.5;
    const sq = sq0;
    const home = {}; // team -> base idx (0 W, 1 E)
    for (const t of [0, 1]) {
      const members = sq.filter((s) => s.team === t);
      // 推断基地：开局成员坐标均值
      const s0 = samples[0].units.filter((u) => u[1] === t);
      home[t] = s0.reduce((a, u) => a + u[2], 0) / Math.max(1, s0.length) < 0 ? 'W' : 'E';
    }
    const squadFirst = {}; // id -> { first25, firstCap, firstFight, targetTimeline, captured }
    const prevTask = {};
    const unitPosAt = (s, id) => s.units.find((u) => u[0] === id);
    for (const s of sqInit) {
      const tgt = pts[s.target];
      let first25 = null, firstCap = null, capAt = null;
      const timeline = [];
      let last = '';
      for (const smp of samples) {
        const cur = smp.squads.find((q) => q.id === s.id);
        const memberIds = s.members;
        const alive = smp.units.filter((u) => u[1] === s.team && memberIds.includes(u[0]) && u[4]);
        if (!alive.length) continue;
        const ds = alive.map((u) => Math.hypot(u[2] - tgt.x, u[3] - tgt.z));
        if (first25 === null && ds.some((d) => d <= 25)) first25 = smp.t;
        if (firstCap === null && ds.some((d) => d <= CAP)) firstCap = smp.t;
        if (capAt === null && smp.owners[s.targetPoint] === s.team) capAt = smp.t;
        // 实际成员到旗心最近距离（用于看是否真的进圈）
        const minD = Math.min(...ds);
        const sig = `${cur.target}/${cur.task}/${cur.entry}`;
        if (sig !== last) { timeline.push([smp.t, sig, cur ? [Math.round(cur.x), Math.round(cur.z)] : null]); last = sig; }
        void minD;
      }
      squadFirst[s.id] = { name: s.name, team: s.team, initTarget: s.target, first25, firstCap, capAt, timeline };
    }
    const keyTimes = [10, 20, 30, 34, 36, 40, 46, 52, 60, 80, 100, 120];
    const keyframes = keyTimes.map((kt) => {
      const smp = samples.reduce((a, s) => Math.abs(s.t - kt) < Math.abs(a.t - kt) ? s : a, samples[0]);
      return { t: smp.t, owners: smp.owners, tickets: smp.tickets, squads: smp.squads.map((q) => {
        const init = sqInit.find((z) => z.id === q.id);
        const alive = smp.units.filter((u) => u[1] === q.team && init.members.includes(u[0]) && u[4]);
        const tgt = pts[q.target];
        const ds = alive.map((u) => Math.hypot(u[2] - tgt.x, u[3] - tgt.z));
        const mean = alive.length ? [Math.round(alive.reduce((a, u) => a + u[2], 0) / alive.length), Math.round(alive.reduce((a, u) => a + u[3], 0) / alive.length)] : null;
        return [q.id, q.team, q.target, q.task, q.entry, alive.length, mean, ds.length ? Math.round(Math.min(...ds)) : null];
      }) };
    });
    const ownerChanges = [];
    let prevArr = samples[0].owners.slice();
    for (const smp of samples) {
      const flips = [];
      for (let pi = 0; pi < smp.owners.length; pi++) {
        if (smp.owners[pi] !== prevArr[pi]) {
          const team = smp.owners[pi];
          const units = smp.units.filter((u) => u[4] && u[1] === team && Math.hypot(u[2] - pts[pi].x, u[3] - pts[pi].z) <= 11.5).map((u) => u[0]);
          flips.push({ pi, owner: team, units });
        }
      }
      if (flips.length) ownerChanges.push({ t: smp.t, owners: smp.owners, tickets: smp.tickets, flips });
      prevArr = smp.owners.slice();
    }
    const snap = w.snapshot();
    // 各点双方 25m 内曾到达小队（开局后）
    const reach25 = pts.map((p, i) => ({ id: p.id, blue: new Set(), red: new Set() }));
    for (const smp of samples) for (const s of sqInit) {
      const alive = smp.units.filter((u) => u[1] === s.team && s.members.includes(u[0]) && u[4]);
      if (!alive.length) continue;
      pts.forEach((p, i) => {
        if (alive.some((u) => Math.hypot(u[2] - p.x, u[3] - p.z) <= 25)) reach25[i][s.team === 0 ? 'blue' : 'red'].add(s.id);
      });
    }
    const finalSquads = w.squads().map((s) => ({ id: s.id, team: s.team, task: s.task, target: s.targetPoint, entry: s.entryNode, anchor: [Math.round(s.anchorX), Math.round(s.anchorZ)], members: s.memberIds }));
    // 最终各存活单位区域分布
    const zone = pts.map((p) => ({ id: p.id, blue: 0, red: 0 }));
    for (const u of w.aiInfo()) { if (!u.alive) continue; let b = 0, bd = 1e9; pts.forEach((p, i) => { const d = Math.hypot(u.x - p.x, u.z - p.z); if (d < bd) { bd = d; b = i; } }); if (bd < 40) zone[b][u.team === 0 ? 'blue' : 'red']++; }
    const finalUnits = w.aiInfo();
    // P1：按 2s 采样统计分区阵亡（最后存活位置归区）与双方同时在场 30m 内的接触窗
    const zoneDeaths = pts.map((p) => ({ id: p.id, blue: 0, red: 0 })); let otherDeaths = 0;
    const lastPos = new Map();
    for (const smp of samples) {
      for (const u of smp.units) {
        const prev = lastPos.get(u[0]);
        if (!u[4] && (!prev || prev.alive)) {
          // 刚阵亡：用上一采样存活位置归区
          if (prev && prev.alive) {
            let zi = -1, zd = 1e9;
            pts.forEach((p, i) => { const d = Math.hypot(prev.x - p.x, prev.z - p.z); if (d < zd) { zd = d; zi = i; } });
            if (zd <= 40) zoneDeaths[zi][u[1] === 0 ? 'blue' : 'red']++; else otherDeaths++;
          } else otherDeaths++;
        }
        lastPos.set(u[0], { alive: !!u[4], x: u[2], z: u[3], team: u[1] });
      }
    }
    const presence = pts.map((p) => {
      let both = 0, blue = 0, red = 0;
      for (const smp of samples) {
        let b = 0, r = 0;
        for (const u of smp.units) { if (!u[4]) continue; if (Math.hypot(u[2] - p.x, u[3] - p.z) <= 35) { if (u[1] === 0) b++; else r++; } }
        if (b) blue++; if (r) red++; if (b && r) both++;
      }
      return { id: p.id, windowsBoth: both, blueWindows: blue, redWindows: red };
    });
    const pathProbes = [0, 1, 2, 3, 4].map((p) => {
      const r = w.path(-22, -65, p);
      return { from: 'B', p, n: r.length, end: r.length ? [Math.round(r[r.length - 1].x), Math.round(r[r.length - 1].z)] : null };
    });
    return {
      seed: 0, home, finalUnits, pathProbes, zoneDeaths, otherDeaths, presence, snaps: { tickets: snap.tickets, owners: snap.pointOwner, control: snap.control, blueDeaths: snap.blueDeaths, redDeaths: snap.redDeaths, matchTime: snap.matchTime, aiStats: w.aiStats().stats },
      squadFirst, ownerChanges, keyframes, reach25: reach25.map((r) => ({ id: r.id, blue: [...r.blue], red: [...r.red] })), finalSquads, zone,
      errors: [],
    };
  }, SEC);
  result.seed = seed; result.swap = swap; result.errors = errors;
  results.push(result);
  console.log(`seed=${seed} swap=${swap} tickets=${JSON.stringify(result.snaps.tickets)} owners=${JSON.stringify(result.snaps.owners)} deaths=${result.snaps.blueDeaths}/${result.snaps.redDeaths} t=${result.snaps.matchTime}`);
  for (const r of result.reach25) console.log(`  ${r.id}: blue ${r.blue.length} squads ${r.blue.join(',')} | red ${r.red.length} ${r.red.join(',')}`);
  for (const s of Object.values(result.squadFirst)) console.log(`  sq${s.name} tgt${s.initTarget} 25m=${s.first25} cap=${s.firstCap} capAt=${s.capAt} tl=${s.timeline.map((x) => `${x[0]}:${x[1]}`).join(' ')}`);
  console.log('  ownerChanges', JSON.stringify(result.ownerChanges));
  const dz = result.zoneDeaths.map((z) => `${z.id}:${z.blue}/${z.red}`).join(' ');
  const cD = result.zoneDeaths[2].blue + result.zoneDeaths[2].red, totD = result.zoneDeaths.reduce((a, z) => a + z.blue + z.red, 0) + result.otherDeaths;
  console.log(`  zoneDeaths(b/r) ${dz} other=${result.otherDeaths} Cshare=${(100 * cD / Math.max(1, totD)).toFixed(1)}% presence=${JSON.stringify(result.presence)}`);
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
console.log('->', OUT);