// WOBBLE-005A 交付对照：005 基线 180s vs 005A 180s（分层/反攻/最差局/90s补充/等人数对照）
// 用法：node tests/wo005a-report.mjs [--base shots/ridge-005a/sim-baseline-005] [--cur shots/ridge-005a/sim-180] [--out shots/ridge-005a/comparison-180.json]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const BASE = path.resolve(ROOT, args.base || 'shots/ridge-005a/sim-baseline-005');
const CUR = path.resolve(ROOT, args.cur || 'shots/ridge-005a/sim-180');
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-005a/comparison-180.json');
const r1 = (v) => Math.round(v * 10) / 10;

function rawFiles(dir) {
  return fs.readdirSync(dir).filter((f) => /^seed-.*\.json$/.test(f)).sort().map((f) => ({ name: f.replace(/\.json$/, ''), data: JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')) }));
}
// 与 wo005a-sim.mjs analyzeBridge 完全同口径（可从任意含 units[16]=y 的旧 raw 重算，补 005 基线缺失的 underCross）
function analyzeBridge(d) {
  const samples = d.samples || [];
  let deckUnitSamples = 0, underUnitSamples = 0, transitOnDeckSamples = 0, slowOnDeckSamples = 0, coverDeckSamples = 0, underCoverSamples = 0;
  let peakDeck = 0, peakUnder = 0, midY = 0, deckSamples = 0;
  const prevPos = new Map(), dwell = new Map(), dwellHist = [];
  const deckByTeam = { 0: 0, 1: 0 }, underByTeam = { 0: 0, 1: 0 };
  const underTrack = new Map();
  const closeDwell = (id) => { if (!dwell.has(id)) return; const dd = dwell.get(id); dwell.delete(id); dwellHist.push(dd); };
  for (const s of samples) {
    let dc = 0, uc = 0;
    for (const u of s.units) {
      const id = u[0], team = u[1], x = u[2], z = u[3], alive = u[4], mode = u[5], y = u[16] ?? 0;
      if (!alive) { prevPos.delete(id); closeDwell(id); continue; }
      const pv = prevPos.get(id);
      const dt = pv ? Math.max(0.05, s.t - pv.t) : 0.2;
      const sp = pv ? Math.hypot(x - pv.x, z - pv.z) / dt : 0;
      prevPos.set(id, { x, z, t: s.t });
      const inProj = Math.abs(x) <= 15.2 && Math.abs(z) <= 4.6;
      const isDeck = inProj && y >= 4.6;
      const isUnder = inProj && y < 3.0;
      if (inProj && y >= 3.0 && y < 4.6) midY++;
      if (isDeck) {
        dc++; deckUnitSamples++; deckByTeam[team]++;
        if (sp >= 1.2) transitOnDeckSamples++;
        if (sp < 0.7) slowOnDeckSamples++;
        if (mode === 'cover') coverDeckSamples++;
        dwell.set(id, (dwell.get(id) || 0) + dt);
      } else closeDwell(id);
      if (isUnder) {
        uc++; underUnitSamples++; underByTeam[team]++; if (mode === 'cover') underCoverSamples++;
        let tr = underTrack.get(id);
        if (!tr) { tr = { minX: x, maxX: x, firstX: x, lastX: x, t0: s.t, t1: s.t, yMin: y, yMax: y, team, sq: u[7] }; underTrack.set(id, tr); }
        tr.minX = Math.min(tr.minX, x); tr.maxX = Math.max(tr.maxX, x); tr.lastX = x; tr.t1 = s.t; tr.yMin = Math.min(tr.yMin, y); tr.yMax = Math.max(tr.yMax, y);
      }
    }
    if (dc > 0) deckSamples++;
    peakDeck = Math.max(peakDeck, dc); peakUnder = Math.max(peakUnder, uc);
  }
  for (const id of [...dwell.keys()]) closeDwell(id);
  const sorted = [...dwellHist].sort((a, b) => a - b);
  const underCross = { EW: 0, WE: 0, units: [] };
  for (const [id, tr] of underTrack) {
    if (tr.maxX >= 6 && tr.minX <= -6) {
      if (tr.firstX > tr.lastX) underCross.EW++; else underCross.WE++;
      underCross.units.push({ id, team: tr.team, sq: tr.sq, fromX: r1(tr.firstX), toX: r1(tr.lastX), t0: tr.t0, t1: tr.t1, yMin: r1(tr.yMin), yMax: r1(tr.yMax) });
    }
  }
  return { samples: samples.length, deckUnitSamples, underUnitSamples, deckAvgPerSample: r1(deckUnitSamples / Math.max(1, samples.length)), peakDeck, peakUnder, deckSamples, coverDeckSamples, slowOnDeckSamples, transitOnDeckSamples, underCoverSamples, deckMaxDwellSec: r1(sorted.length ? sorted[sorted.length - 1] : 0), deckDwellP50: r1(sorted.length ? sorted[sorted.length >> 1] : 0), deckDwellOver4s: dwellHist.filter((v) => v >= 4).length, deckDwellOver8s: dwellHist.filter((v) => v >= 8).length, deckByTeam, underByTeam, projectionMidY: midY, underCrossEW: underCross.EW, underCrossWE: underCross.WE, underCrossUnits: underCross.units };
}
function agg(dir) {
  const raws = rawFiles(dir);
  const per = raws.map(({ name, data }) => ({ name, bridge: analyzeBridge(data), raw: data }));
  const b = per.map((p) => p.bridge);
  const sum = (a, f) => a.reduce((acc, x) => acc + (f(x) || 0), 0);
  const aggBridge = {
    runs: b.length,
    deckUnitSamples: sum(b, (x) => x.deckUnitSamples), underUnitSamples: sum(b, (x) => x.underUnitSamples), deckAvgPerSample: r1(sum(b, (x) => x.deckUnitSamples) / Math.max(1, sum(b, (x) => x.samples))),
    peakDeckMax: Math.max(...b.map((x) => x.peakDeck)), peakUnderMax: Math.max(...b.map((x) => x.peakUnder)),
    coverDeckSamples: sum(b, (x) => x.coverDeckSamples), slowOnDeckSamples: sum(b, (x) => x.slowOnDeckSamples), transitOnDeckSamples: sum(b, (x) => x.transitOnDeckSamples), underCoverSamples: sum(b, (x) => x.underCoverSamples),
    deckMaxDwellSecMax: Math.max(...b.map((x) => x.deckMaxDwellSec)), deckDwellOver4s: sum(b, (x) => x.deckDwellOver4s), deckDwellOver8s: sum(b, (x) => x.deckDwellOver8s), projectionMidY: sum(b, (x) => x.projectionMidY), underCrossEW: sum(b, (x) => x.underCrossEW), underCrossWE: sum(b, (x) => x.underCrossWE),
  };
  const s = JSON.parse(fs.readFileSync(path.join(dir, 'summary.json'), 'utf8'));
  const retake = s.retake ? {
    firstOwnerCounts: s.retake.firstOwnerCounts, retakenRuns: s.retake.retakenRuns, attackerEntryDelayMedian: s.retake.attackerEntryDelayMedian, attackerEntryDelayMinMax: s.retake.attackerEntryDelayMinMax, contestedSecMedian: s.retake.contestedSecMedian, respAttSpawnDistCMedian: s.retake.respAttSpawnDistCMedian, respDefSpawnDistCMedian: s.retake.respDefSpawnDistCMedian, respAttReachCMedian: s.retake.respAttReachCMedian,
    perRun: s.retake.perRun.map((r) => ({ name: r.name, firstTeam: r.firstTeam, attacker: r.attacker, tFirst: r.tFirst, retaken: r.retaken, retakeDelay: r.retakeDelay, attackerEntriesWhileDefenderOwns: r.attackerEntriesWhileDefenderOwns, firstHostileEntryDelay: r.firstHostileEntryDelay, contestedSec: r.contestedSec, minDefControl: r.minDefControl, maxAttInC: r.maxAttInC, respAtt: r.respAtt, respAttSpawnDistCMedian: r.respAttSpawnDistCMedian, respAttReachCMedian: r.respAttReachCMedian, attackerDeathsNearC: r.attackerDeathsNearC, defenderDeathsNearC: r.defenderDeathsNearC, postChanges: r.postChanges })),
  } : null;
  return { dir: path.relative(ROOT, dir), seconds: s.seconds, dist: s.dist || null, errors: s.errors, bridge: aggBridge, perRunBridge: b.map((x, i) => ({ name: raws[i].name, ...x, underCrossUnits: undefined })), retake, bound: { total: s.bound.total, successes: s.bound.successes, validSuccesses: s.bound.validSuccesses, failures: s.bound.failures, failureReasons: s.bound.failureReasons }, support: { calls: s.support.calls, arrivals: s.support.arrivals, releases: s.support.releases }, stuckEvents: s.stuckEvents, stuckByRun: s.stuckByRun, ticketsAvg: s.ticketsAvg, deathsAvg: s.deathsAvg };
}
const base = agg(BASE), cur = agg(CUR);
const report = { generatedAt: new Date().toISOString(), baseline: base, current: cur };
if (args.also) {
  // 可选：额外并入 90s / audit / 等人数对照摘要
  const extra = {};
  for (const item of String(args.also).split(',')) {
    if (!item) continue;
    const p = path.resolve(ROOT, item);
    if (fs.existsSync(p)) extra[item] = JSON.parse(fs.readFileSync(p, 'utf8'));
  }
  report.extra = extra;
}
fs.writeFileSync(OUT, JSON.stringify(report, null, 1));
const line = (tag, x) => {
  const b = x.bridge, r = x.retake || {};
  console.log(`== ${tag} ${x.dir} (${x.seconds}s, errors=${x.errors})`);
  console.log(`  bridge deckAvg=${b.deckAvgPerSample} peakDeck=${b.peakDeckMax} deckSamples=${b.deckUnitSamples} coverDeck=${b.coverDeckSamples} slow=${b.slowOnDeckSamples} transit=${b.transitOnDeckSamples} maxDwell=${b.deckMaxDwellSecMax}s dwell>4=${b.deckDwellOver4s} dwell>8=${b.deckDwellOver8s} midY=${b.projectionMidY}`);
  console.log(`  bridge underSamples=${b.underUnitSamples} peakUnder=${b.peakUnderMax} underCover=${b.underCoverSamples} underCrossEW=${b.underCrossEW} WE=${b.underCrossWE}`);
  console.log(`  retake firstOwner=${JSON.stringify(r.firstOwnerCounts)} retakenRuns=${r.retakenRuns} entryDelayMed=${r.attackerEntryDelayMedian} minmax=${JSON.stringify(r.attackerEntryDelayMinMax)} contestedSecMed=${r.contestedSecMedian} respAttDistC=${r.respAttSpawnDistCMedian} respDefDistC=${r.respDefSpawnDistCMedian} respAttReachC=${r.respAttReachCMedian}`);
  console.log(`  bound=${x.bound.successes}/${x.bound.total} valid=${x.bound.validSuccesses} reasons=${JSON.stringify(x.bound.failureReasons)} support=${x.support.calls}/${x.support.arrivals}/${x.support.releases} stuck=${x.stuckEvents} tickets=${JSON.stringify(x.ticketsAvg)} deaths=${JSON.stringify(x.deathsAvg)}`);
};
line('BASE', base); line('CUR', cur);
console.log('->', path.relative(ROOT, OUT));