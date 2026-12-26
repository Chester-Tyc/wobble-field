// WOBBLE-008 越野路线探针：看开局各小队战术、越野路线点位与可走性、抵达/失败日志
// 用法：node tests/wo008-probe.mjs [--seeds 42] [--swap 0] [--sec 60]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'dist');
const SIZE = Number(args.size || 16);
const SEEDS = String(args.seeds || '42').split(',').map(Number);
const SWAPS = String(args.swap || '0').split(',').map(Number);
const SEC = Number(args.sec || 60);
const OUT = path.resolve(args.out || 'shots/ridge-008/offroad-probe.json');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const all = [];
for (const seed of SEEDS) for (const swap of SWAPS) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=${SIZE}&nolock=1&adaptive=0&seed=${seed}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate(async (SEC) => {
    const w = window.__wobble, g = w.game;
    const t0 = performance.now();
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    const tStart = performance.now() - t0;
    const init = w.squads().map((s) => ({
      id: s.id, name: s.name, team: s.team, target: s.targetPoint, tactic: s.tactic, off: s.offroad, side: s.tacticSide,
      label: s.approachLabel, len: s.route.length,
      route: s.route.map((p) => [Math.round(p.x), Math.round(p.z)]),
      routeLen: Math.round(s.route.reduce((a, p, i) => a + (i ? Math.hypot(p.x - s.route[i - 1].x, p.z - s.route[i - 1].z) : 0), 0)),
    }));
    // 路线中段离最近公路/导航节点的“野度”：直接看 记录点是否在道路外
    const run = g.debugRunSim(SEC, 2, 1 / 30);
    const samples = run.samples;
    // 每个初始越野小队：成员在整局里的轨迹（每 5s 采样质心）与是否进圈
    const pts = w.points;
    const track = {};
    for (const s of init) {
      const tr = [];
      for (const smp of samples) {
        if (smp.t % 5 > 0.01) continue;
        const us = smp.units.filter((u) => u[1] === s.team && s.members ? s.members.includes(u[0]) : false);
        void us;
      }
      track[s.id] = tr;
    }
    // 实际成员轨迹：拿初始成员 id（从 squads() 再取一次）
    const sqNow = w.squads();
    const memIds = {}; for (const s of sqNow) memIds[s.id] = s.memberIds.slice();
    for (const s of init) {
      s.members = memIds[s.id];
      const tr = [];
      for (const smp of samples) {
        if (smp.t % 5 > 0.01) continue;
        const us = smp.units.filter((u) => u[1] === s.team && s.members.includes(u[0]) && u[4]);
        if (!us.length) { tr.push([smp.t, null, null]); continue; }
        const cx = us.reduce((a, u) => a + u[2], 0) / us.length, cz = us.reduce((a, u) => a + u[3], 0) / us.length;
        tr.push([smp.t, Math.round(cx), Math.round(cz)]);
      }
      track[s.id] = tr;
    }
    return { init, track, offroadLog: run.offroadLog ?? [], stats: run.stats, stuckLog: run.stuckLog.slice(0, 20), tStart: Math.round(tStart), errors: [] };
  }, SEC);
  res.seed = seed; res.swap = swap; res.errors = errors;
  all.push(res);
  console.log(`\nseed=${seed} swap=${swap} startMs=${res.tStart} offroadRoutes=${res.stats.offroadRoutes} fails=${res.stats.offroadFails} arrivals=${res.stats.offroadArrivals} routeFails=${res.stats.routeFails} stuck=${res.stats.stuckEvents}`);
  for (const s of res.init) console.log(`  sq${s.id} ${s.name} t${s.target} tactic=${s.tactic}${s.off ? '(off)' : ''} side=${s.side} len=${s.routeLen}m n=${s.len} ${s.label} | ${s.route.length ? JSON.stringify(s.route.slice(0, 8)) : ''}`);
  const kinds = {};
  for (const l of res.offroadLog) kinds[l.kind] = (kinds[l.kind] ?? 0) + 1;
  console.log('  offroadLog kinds', JSON.stringify(kinds), 'assigns:', res.offroadLog.filter((l) => l.kind === 'assign').map((l) => `${l.t}s:${l.team ? 'R' : 'B'}${l.squadId}/${l.tactic}/p${l.pointIdx}/n${l.n}/${l.len}m`).join(' '));
  console.log('  arrives:', res.offroadLog.filter((l) => l.kind === 'arrive').map((l) => `${l.t}s:${l.team ? 'R' : 'B'}${l.squadId}/${l.tactic}/p${l.pointIdx}`).join(' ') || 'NONE');
  console.log('  repairs:', res.offroadLog.filter((l) => l.kind === 'repair').length, 'fails:', res.offroadLog.filter((l) => l.kind === 'fail').map((l) => `${l.t}s:${l.squadId}/${l.tactic}/p${l.pointIdx}@${l.x},${l.z}`).join(' ') || 'none');
  for (const s of res.init) console.log(`  trk sq${s.id}(${s.tactic}): ${JSON.stringify(res.track[s.id].map((p) => p[1] === null ? `${p[0]}x` : `${p[0]}:${p[1]},${p[2]}`))}`);
  if (errors.length) console.log('  ERRORS', errors.slice(0, 3));
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(all, null, 2));
console.log('->', OUT);