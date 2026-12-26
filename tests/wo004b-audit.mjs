// WOBBLE-004B 证据审计：对同一脚本生成的 004A baseline 与 004B 模拟逐事件核对
// 用法：node tests/wo004b-audit.mjs --baseline shots/ridge-004b/sim-baseline-004a --current shots/ridge-004b/sim --out shots/ridge-004b/audit.json
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const BASE_DIR = path.resolve(ROOT, args.baseline || 'shots/ridge-004b/sim-baseline-004a');
const CUR_DIR = path.resolve(ROOT, args.current || 'shots/ridge-004b/sim');
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004b/audit.json');
const SEEDS = (args.seeds || '42,777,12345,20261222,9001,31415').split(',').map(Number);
const SWAPS = (args.swaps || '0,1').split(',').map(Number);
const round = (v, n = 3) => v === null || v === undefined ? null : Math.round(v * 10 ** n) / 10 ** n;
const median = (arr) => { if (!arr.length) return null; const a = [...arr].sort((x, y) => x - y); const m = a.length >> 1; return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2; };

function approachZones(_team, key) {
  if (key === 'c_front' || key === 'c_e_direct') return 'front';
  if (key === 'c_low' || key === 'c_e_ford') return 'low';
  if (key === 'c_high') return 'high';
  if (key === 'c_e_stage' || key === 'c_d_transfer' || key === 'c_e_d_transfer') return 'flank';
  return 'other';
}
function squadApproachAt(run, squadId, t) {
  const init = run.initialSquads.find((s) => s.id === squadId);
  let key = init?.approachKey ?? '';
  let kind = init?.approachKind ?? '';
  for (const rc of run.events.routeChanges || []) {
    if (rc.id === squadId && rc.t <= t) {
      key = rc.to;
      kind = approachZones(0, key);
    }
  }
  return { key, kind: kind || approachZones(0, key) };
}

function auditDir(dir, label) {
  const runs = [];
  for (const swap of SWAPS) for (const seed of SEEDS) {
    const file = path.join(dir, `seed-${seed}-swap-${swap}.json`);
    if (!fs.existsSync(file)) throw new Error(`missing ${file}`);
    runs.push({ name: `seed-${seed}-swap-${swap}`, seed, swap, data: JSON.parse(fs.readFileSync(file, 'utf8')) });
  }
  const resultCounts = {};
  let totalEvents = 0;
  let duplicateEvents = 0, duplicatePairs = 0;
  const duplicateSamples = [];
  let multiMoverEvents = 0, heldBackEvents = 0, heldBackUnits = 0;
  const spacings = [];
  let noSpot = 0;
  const noSpotBins = new Map();
  const noSpotSamples = [];
  let noSpotRepeatsWithin14s = 0;
  const noSpotByRun = {};
  let recordedSuccess = 0, strictSuccess = 0, successButNotStrict = 0, strictButRecordedFail = 0;
  let takeoverMismatch = 0, firstShooterMismatch = 0, firstFireVsActualMismatch = 0;
  let fullPrecisionEvents = 0, missingNewFields = 0;
  const strictSamples = [];
  const mismatchSamples = [];
  let stuckTotal = 0, routeFailsTotal = 0;
  const stuckBins = new Map();
  const stuckByRun = {};
  const perfRuns = [];
  let assemblySamples = [];
  let crossfireWindows = 0, sameTargetCrossfireWindows = 0, crossfireRunCount = 0;
  let cFirst = 0, cRecap = 0, cWindow = 0, cFromNeutral = 0;

  for (const r of runs) {
    const d = r.data;
    const evs = d.squadBoundLog || [];
    totalEvents += evs.length;
    // --- duplicate spots & held back ---
    for (const ev of evs) {
      resultCounts[ev.result] = (resultCounts[ev.result] || 0) + 1;
      const spots = ev.moverSpots || {};
      const ids = Object.keys(spots).map(Number);
      if (ev.moverIds && ev.moverIds.length >= 2) multiMoverEvents++;
      if (ev.heldBackIds && ev.heldBackIds.length) { heldBackEvents++; heldBackUnits += ev.heldBackIds.length; }
      let hasDup = false;
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const a = spots[ids[i]], b = spots[ids[j]];
        const dist = Math.hypot(a.x - b.x, a.z - b.z);
        spacings.push(dist);
        const sameCover = a.coverIdx >= 0 && a.coverIdx === b.coverIdx;
        if (sameCover || dist < 0.25) {
          duplicatePairs++; hasDup = true;
          if (duplicateSamples.length < 6) duplicateSamples.push({ run: r.name, eventId: ev.id, team: ev.team, squadId: ev.squadId, startT: ev.startT, moverA: ids[i], moverB: ids[j], dist: round(dist), coverA: a.coverIdx, coverB: b.coverIdx, result: ev.result });
        }
      }
      if (hasDup) duplicateEvents++;
    }
    // --- no_spot failures & repeat frequency ---
    const noSpotList = evs.filter((e) => e.result === 'failed_no_spot');
    noSpot += noSpotList.length;
    noSpotByRun[r.name] = noSpotList.length;
    for (const ev of noSpotList) {
      const x = ev.triggerX ?? ev.enemyX, z = ev.triggerZ ?? ev.enemyZ;
      const bin = `${Math.round(x / 5) * 5},${Math.round(z / 5) * 5}`;
      noSpotBins.set(bin, (noSpotBins.get(bin) || 0) + 1);
      if (noSpotSamples.length < 8) noSpotSamples.push({ run: r.name, team: ev.team, squadId: ev.squadId, t: round(ev.startT, 2), triggerX: round(x, 1), triggerZ: round(z, 1), enemyX: round(ev.enemyX, 1), enemyZ: round(ev.enemyZ, 1) });
    }
    for (const sqId of [...new Set(noSpotList.map((e) => e.squadId))]) {
      const list = noSpotList.filter((e) => e.squadId === sqId).sort((a, b) => a.startT - b.startT);
      for (let i = 1; i < list.length; i++) {
        const a = list[i - 1], b = list[i];
        const trD = Math.hypot((a.triggerX ?? a.enemyX) - (b.triggerX ?? b.enemyX), (a.triggerZ ?? a.enemyZ) - (b.triggerZ ?? b.enemyZ));
        const enD = Math.hypot(a.enemyX - b.enemyX, a.enemyZ - b.enemyZ);
        if (b.startT - a.startT < 14 && trD < 3 && enD < 3) noSpotRepeatsWithin14s++;
      }
    }
    // --- strict same-target takeover audit ---
    for (const ev of evs) {
      if (ev.taskAtStart !== undefined && ev.takeoverByMover !== undefined && ev.moverMovedAtArrival !== undefined) fullPrecisionEvents++;
      else missingNewFields++;
      const arrs = ev.moverArrived || {};
      const moved = ev.moverMoved || {};
      const shots = ev.shots || [];
      const cands = [];
      for (const id of ev.moverIds || []) {
        const arr = arrs[id];
        if (arr == null) continue;
        if ((moved[id] ?? 0) < 2.0) continue;
        const ownAfter = shots.filter((s) => s.role === 'move' && s.unitId === id && s.targetId === ev.enemyId && s.t >= arr - 1e-9).map((s) => s.t).sort((a, b) => a - b);
        const supBefore = shots.filter((s) => s.role === 'suppress' && s.targetId === ev.enemyId && s.t <= arr + 1e-9).length;
        if (ownAfter.length >= 2 && supBefore >= 2) cands.push({ id, count: ownAfter.length, firstT: ownAfter[0], secondT: ownAfter[1], supBefore, moved: moved[id], arr });
      }
      let actual = null;
      for (const c of cands) if (!actual || c.count > actual.count || (c.count === actual.count && (c.secondT < actual.secondT - 1e-9 || (Math.abs(c.secondT - actual.secondT) <= 1e-9 && c.id < actual.id)))) actual = c;
      const strict = !!actual;
      if (strict) strictSuccess++;
      if (ev.result === 'success') {
        recordedSuccess++;
        if (!strict) successButNotStrict++;
        else {
          if (ev.takeoverShooterId !== actual.id) {
            takeoverMismatch++;
            if (mismatchSamples.length < 8) mismatchSamples.push({ run: r.name, eventId: ev.id, kind: 'recorded_not_actual', recorded: ev.takeoverShooterId, actual: actual.id, cands });
          }
          if (strictSamples.length < 5) strictSamples.push({ run: r.name, eventId: ev.id, squadId: ev.squadId, actualShooterId: actual.id, arrivedAt: round(actual.arr, 4), moved: round(actual.moved, 3), supBefore: actual.supBefore, ownShots: actual.count, firstShotT: round(actual.firstT, 4), secondShotT: round(actual.secondT, 4), startT: round(ev.startT, 4), endT: round(ev.endT, 4) });
        }
      } else if (ev.result === 'failed_no_takeover' && strict) strictButRecordedFail++;
      // first shooter vs actual takeover unit (only when actual takeover exists or recorded shooter exists)
      let firstFire = null;
      for (const s of shots.filter((x) => x.role === 'move' && x.targetId === ev.enemyId).sort((a, b) => a.t - b.t)) {
        const arr = arrs[s.unitId];
        if (arr != null && s.t >= arr - 1e-9) { firstFire = s.unitId; break; }
      }
      const recordedShooter = ev.takeoverShooterId;
      if (recordedShooter !== null && recordedShooter !== undefined && firstFire !== null && firstFire !== recordedShooter) {
        firstShooterMismatch++;
        if (mismatchSamples.length < 8) mismatchSamples.push({ run: r.name, eventId: ev.id, kind: 'first_fire_not_recorded', firstFire, recorded: recordedShooter, actual: actual?.id ?? null });
      }
      if (actual && firstFire !== null && firstFire !== actual.id) {
        firstFireVsActualMismatch++;
        if (mismatchSamples.length < 8) mismatchSamples.push({ run: r.name, eventId: ev.id, kind: 'first_fire_not_actual_takeover', firstFire, actual: actual.id, recorded: recordedShooter ?? null });
      }
      if (actual && ev.takeoverShooterId !== actual.id && ev.result !== 'success' && mismatchSamples.length < 8) {
        mismatchSamples.push({ run: r.name, eventId: ev.id, kind: 'non_success_actual_diff', recorded: ev.takeoverShooterId ?? null, actual: actual.id });
      }
    }
    // --- stuck / routeFails ---
    const st = d.stuckLog || [];
    stuckTotal += st.length;
    routeFailsTotal += d.stats?.routeFails ?? 0;
    stuckByRun[r.name] = st.length;
    for (const s of st) {
      const bin = `${Math.round(s.x / 5) * 5},${Math.round(s.z / 5) * 5}`;
      stuckBins.set(bin, (stuckBins.get(bin) || 0) + 1);
    }
    if (d.perf) perfRuns.push({ run: r.name, ...d.perf });
    // --- C ownership ---
    for (const c of d.events?.cOwnerChanges || []) {
      if (c.classification === 'first_capture') cFirst++;
      else if (c.classification === 'enemy_to_enemy') cRecap++;
      else if (c.classification === 'from_neutral') cFromNeutral++;
    }
    const cEnd = d.cAtEnd;
    if (!cEnd || cEnd.owner === null || cEnd.contested) cWindow++;
    // --- 集结：C 小队首次接敌时本队 C 小队成员间距 / 邻队距离 ---
    const C = { x: -24, z: -8 };
    for (const team of [0, 1]) {
      const cSquads = d.initialSquads.filter((q) => q.team === team && q.targetPoint === 2 && q.task !== 'guard');
      const cMembers = new Set(cSquads.flatMap((q) => q.members));
      const firstContact = (d.events.contacts || []).filter((e) => cMembers.has(e.id)).sort((a, b) => a.t - b.t)[0];
      if (firstContact) {
        const sm = d.samples.find((s) => s.t >= firstContact.t) || d.samples[d.samples.length - 1];
        const live = cSquads.map((q) => {
          const ms = sm.units.filter((u) => q.members.includes(u[0]) && u[4]);
          return { q, ms, cx: ms.length ? ms.reduce((a, u) => a + u[2], 0) / ms.length : null, cz: ms.length ? ms.reduce((a, u) => a + u[3], 0) / ms.length : null };
        }).filter((x) => x.ms.length > 0);
        const near = live.filter((x) => Math.hypot(x.cx - C.x, x.cz - C.z) < 50).sort((a, b) => Math.hypot(a.cx - C.x, a.cz - C.z) - Math.hypot(b.cx - C.x, b.cz - C.z));
        if (near.length) {
          const main = near[0];
          let maxPair = 0;
          for (let i = 0; i < main.ms.length; i++) for (let j = i + 1; j < main.ms.length; j++) maxPair = Math.max(maxPair, Math.hypot(main.ms[i][2] - main.ms[j][2], main.ms[i][3] - main.ms[j][3]));
          const neighbor = near.length > 1 ? Math.hypot(main.cx - near[1].cx, main.cz - near[1].cz) : null;
          assemblySamples.push({ run: r.name, team, t: firstContact.t, mainSquad: main.q.id, alive: main.ms.length, maxPair: round(maxPair, 1), neighborDist: round(neighbor, 1) });
        }
      }
    }
    // --- 异向同时交火：不同 approachKind 的 AI 在同一 1.0s 窗口开火；以及同目标 1.5s 内交叉火力 ---
    const shots = (d.combatLog || []).filter((e) => e.kind === 'shot');
    const meta = new Map((d.initialUnits || []).map((u) => [u.id, u]));
    const byBucket = new Map();
    for (const s of shots) {
      const u = meta.get(s.shooterId); if (!u || u.isPlayer) continue;
      const ap = squadApproachAt(d, u.squadId, s.t);
      if (!['front', 'low', 'high', 'flank'].includes(ap.kind)) continue;
      const k = `${s.shooterTeam}:${Math.floor(s.t)}`;
      if (!byBucket.has(k)) byBucket.set(k, new Set());
      byBucket.get(k).add(ap.kind);
    }
    let runCrossWindows = 0;
    for (const kinds of byBucket.values()) if (kinds.size >= 2) runCrossWindows++;
    crossfireWindows += runCrossWindows;
    if (runCrossWindows > 0) crossfireRunCount++;
    const byTarget = new Map();
    for (const s of shots) {
      if (s.targetId < 0) continue;
      const u = meta.get(s.shooterId); if (!u || u.isPlayer) continue;
      const ap = squadApproachAt(d, u.squadId, s.t);
      if (!['front', 'low', 'high', 'flank'].includes(ap.kind)) continue;
      if (!byTarget.has(s.targetId)) byTarget.set(s.targetId, []);
      byTarget.get(s.targetId).push({ t: s.t, kind: ap.kind, shooter: s.shooterId });
    }
    const sameTargetWin = new Set();
    for (const [tid, list] of byTarget.entries()) {
      list.sort((a, b) => a.t - b.t);
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].t - list[i].t <= 1.5; j++) {
        if (list[i].kind !== list[j].kind) sameTargetWin.add(`${tid}:${Math.floor(list[i].t)}`);
      }
    }
    sameTargetCrossfireWindows += sameTargetWin.size;
  }
  const noSpotTop = [...noSpotBins.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([bin, count]) => ({ bin, count }));
  const p95s = perfRuns.map((p) => p.p95Ms).filter((v) => typeof v === 'number');
  const p99s = perfRuns.map((p) => p.p99Ms).filter((v) => typeof v === 'number');
  const avgMsList = perfRuns.map((p) => p.avgMs).filter((v) => typeof v === 'number');
  return {
    label, dir,
    runs: runs.length,
    events: {
      total: totalEvents, resultCounts,
      multiMoverEvents, heldBackEvents, heldBackUnits,
      duplicate: { events: duplicateEvents, pairs: duplicatePairs, minSpacing: spacings.length ? round(Math.min(...spacings)) : null, medianSpacing: spacings.length ? round(median(spacings)) : null, below2_4: spacings.filter((d) => d < 2.4).length, samples: duplicateSamples },
      noSpot: { count: noSpot, byRun: noSpotByRun, repeatsWithin14sSamePlaceEnemy: noSpotRepeatsWithin14s, topBins: noSpotTop, samples: noSpotSamples },
      strictTakeover: { recordedSuccess, strictSuccessAmongRecorded: strictSuccess, successButNotStrict, strictButRecordedFail, takeoverMismatch, firstShooterMismatch, firstFireVsActualMismatch, samples: strictSamples, mismatchSamples },
      schema: { eventsWithNewPrecisionFields: fullPrecisionEvents, eventsMissingNewFields: missingNewFields },
    },
    stuck: { total: stuckTotal, byRun: stuckByRun, routeFails: routeFailsTotal, topBins: [...stuckBins.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([bin, count]) => ({ bin, count })) },
    assembly: { samples: assemblySamples.length, medianMaxPair: round(median(assemblySamples.map((s) => s.maxPair))), medianNeighborDist: round(median(assemblySamples.map((s) => s.neighborDist).filter((v) => v !== null))) },
    crossfire: { windows1sWithTwoKinds: crossfireWindows, runsWithCrossfire: crossfireRunCount, sameTargetCrossfireWindows1s: sameTargetCrossfireWindows },
    cOwnership: { firstCapture: cFirst, enemyToEnemy: cRecap, fromNeutral: cFromNeutral, windowInsufficientRuns: cWindow },
    timing: { runsWithPerf: perfRuns.length, avgMsMedian: round(median(avgMsList), 4), p95MsMedian: round(median(p95s), 4), p95MsMax: round(p95s.length ? Math.max(...p95s) : null, 4), p99MsMedian: round(median(p99s), 4), p99MsMax: round(p99s.length ? Math.max(...p99s) : null, 4), perRun: perfRuns.map((p) => ({ run: p.run, avgMs: round(p.avgMs, 3), p95Ms: round(p.p95Ms, 3), p99Ms: round(p.p99Ms, 3), maxMs: round(p.maxMs, 3) })) },
  };
}

const baseline = auditDir(BASE_DIR, '004A_baseline');
const current = auditDir(CUR_DIR, '004B_current');
const diff = {
  duplicateEvents: current.events.duplicate.events - baseline.events.duplicate.events,
  duplicatePairs: current.events.duplicate.pairs - baseline.events.duplicate.pairs,
  noSpot: current.events.noSpot.count - baseline.events.noSpot.count,
  noSpotRepeats14sSamePlaceEnemy: current.events.noSpot.repeatsWithin14sSamePlaceEnemy - baseline.events.noSpot.repeatsWithin14sSamePlaceEnemy,
  recordedSuccess: current.events.strictTakeover.recordedSuccess - baseline.events.strictTakeover.recordedSuccess,
  strictSuccess: current.events.strictTakeover.strictSuccessAmongRecorded - baseline.events.strictTakeover.strictSuccessAmongRecorded,
  takeoverMismatch: current.events.strictTakeover.takeoverMismatch - baseline.events.strictTakeover.takeoverMismatch,
  p95MsMedianRatio: baseline.timing.p95MsMedian && current.timing.p95MsMedian ? current.timing.p95MsMedian / baseline.timing.p95MsMedian : null,
  p95MsMaxRatio: baseline.timing.p95MsMax && current.timing.p95MsMax ? current.timing.p95MsMax / baseline.timing.p95MsMax : null,
};
const out = { generatedAt: new Date().toISOString(), baseline, current, diff };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log('WOBBLE-004B audit ->', OUT);
for (const [k, v] of Object.entries({ baseline, current })) {
  const a = v.events;
  console.log(k, 'events', a.total, 'duplicateEvents', a.duplicate.events, 'dupPairs', a.duplicate.pairs, 'minSpacing', a.duplicate.minSpacing, 'noSpot', a.noSpot.count, 'repeat14sSamePlaceEnemy', a.noSpot.repeatsWithin14sSamePlaceEnemy, 'heldBack', a.heldBackEvents, 'strictSuccess', a.strictTakeover.strictSuccessAmongRecorded, '/', a.strictTakeover.recordedSuccess, 'successButNotStrict', a.strictTakeover.successButNotStrict, 'mismatch', a.strictTakeover.takeoverMismatch, 'firstFireMismatch', a.strictTakeover.firstShooterMismatch, 'stuck', v.stuck.total, 'routeFails', v.stuck.routeFails, 'p95Med', v.timing.p95MsMedian, 'p95Max', v.timing.p95MsMax);
}
console.log('diff', JSON.stringify(diff));