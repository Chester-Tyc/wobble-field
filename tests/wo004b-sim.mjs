// WOBBLE-004B 六种子双阵营模拟与行为证据（同一脚本可跑 004A baseline 与 004B 构建，附逐步逻辑耗时）。
// 用法：node tests/wo004a-sim.mjs [--dist dist] [--out shots/ridge-004a/sim] [--seconds 90] [--seeds 42,777,12345,20261222,9001,31415] [--swaps 0,1]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(ROOT, args.dist || DIST_NEW);
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004b/sim');
const SECONDS = Number(args.seconds || 90);
const SEEDS = (args.seeds || '42,777,12345,20261222,9001,31415').split(',').map(Number);
const SWAPS = (args.swaps || '0,1').split(',').map(Number);
// 可选：回夺专项。--cOwner 0|1 表示开局把 C 点初始归属置为该队（其余 24v24 自然 AI / 地图 / 枪伤不变，仅用于回夺专项，不并入自然六种子统计）
const COWNER = args.cOwner === undefined ? null : Number(args.cOwner);
fs.mkdirSync(OUT, { recursive: true });

function initSeed(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const runs = [];

for (const swap of SWAPS) {
  for (const seed of SEEDS) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', (e) => errors.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    await page.addInitScript(initSeed, seed);
    await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=${seed}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
    const data = await page.evaluate(({ seconds, seed, swap, cOwnerOverride }) => {
      const w = window.__wobble, g = w.game;
      let a = seed >>> 0;
      Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      // 玩家无敌且不操作：只观察 AI 对局；与玩家实机证据分开归档。
      g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
      if (cOwnerOverride !== null) {
        // 回夺专项测试夹具：仅把 C 初始归属设为守方，其余玩法/地图/武器/AI 完全不变
        g.pointOwner[2] = cOwnerOverride;
        g.control[2] = cOwnerOverride === 0 ? 1 : -1;
        if (g.capTeam) g.capTeam[2] = null;
        if (g.contested) g.contested[2] = false;
      }
      const dt = 1 / 30, steps = Math.round(seconds / dt), sampleEvery = 6;
      const U = g.units, N = U.length;
      const initialSquads = (g.aiCtx.squads || []).map((s) => ({
        id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode,
        approachKey: s.approachKey, approachKind: s.approachKind, approachLabel: s.approachLabel,
        members: s.memberIds.slice(), startDelay: s.startDelay,
        route: s.route.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]),
      }));
      const unitMeta = U.map((u) => ({
        id: u.id, team: u.team, name: u.name, isPlayer: u.isPlayer, squadId: u.ai ? u.ai.squadId : -1,
        slot: u.ai ? u.ai.slot : -1, spawn: [Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10],
      }));
      const samples = [];
      const events = {
        contacts: [], covers: [], deaths: [], respawns: [], flips: [], cOwnerChanges: [],
        routeChanges: [], squadTaskChanges: [], peeks: [], escapes: [],
      };
      const prev = {
        alive: U.map((u) => u.alive), owner: g.pointOwner.slice(), cOwner: g.pointOwner[2],
        vis: new Array(N).fill(false), cover: new Array(N).fill(false), hp: U.map((u) => u.health),
        squadSig: new Map(), approach: new Map((g.aiCtx.squads || []).map((s) => [s.id, s.approachKey])),
      };
      let cEverOwnedAny = g.pointOwner[2] !== null;
      const C = { x: -24, z: -8 };
      const stepMs = [];
      for (let s = 1; s <= steps; s++) {
        const t0 = performance.now();
        g.updateSim(dt, g.time);
        stepMs.push(performance.now() - t0);
        const liveSquads = g.aiCtx.squads || [];
        for (const sq of liveSquads) {
          const prevSig = prev.squadSig.get(sq.id);
          const sig = `${sq.task}:${sq.targetPoint}:${sq.entryNode}`;
          if (prevSig && prevSig !== sig) events.squadTaskChanges.push({ t: Math.round(g.time * 10) / 10, id: sq.id, team: sq.team, from: prevSig, to: sig, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), alive: sq.memberIds.filter((id) => U[id]?.alive).length });
          prev.squadSig.set(sq.id, sig);
          if (prev.approach.has(sq.id) && prev.approach.get(sq.id) !== sq.approachKey) {
            events.routeChanges.push({ t: Math.round(g.time * 10) / 10, id: sq.id, team: sq.team, from: prev.approach.get(sq.id), to: sq.approachKey, entry: sq.entryNode, task: sq.task, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), rv: sq.routeVersion, switches: sq.routeSwitches });
          }
          prev.approach.set(sq.id, sq.approachKey);
        }
        for (let i = 0; i < N; i++) {
          const u = U[i], ai = u.ai; if (!ai) continue;
          if (ai.visible && !prev.vis[i] && u.alive) {
            const e = U[ai.enemyId];
            events.contacts.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, squad: ai.squadId, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, enemy: ai.enemyId, d: e ? Math.round(Math.hypot(e.pos.x - u.pos.x, e.pos.z - u.pos.z) * 10) / 10 : -1 });
          }
          prev.vis[i] = ai.visible;
          if (ai.mode === 'cover' && !prev.cover[i] && u.alive) events.covers.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10 });
          prev.cover[i] = ai.mode === 'cover';
          if (ai.mode === 'capture' && prev.cover[i] === false) { /* noop, keep compact */ }
          if (prev.alive[i] && !u.alive) events.deaths.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, squad: ai.squadId, slot: ai.slot, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, hp: Math.round(prev.hp[i] * 10) / 10, deaths: u.deaths });
          if (!prev.alive[i] && u.alive) events.respawns.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, target: ai.targetPoint, sq: ai.squadId });
          prev.alive[i] = u.alive; prev.hp[i] = u.health;
        }
        for (let k = 0; k < g.pointOwner.length; k++) {
          if (prev.owner[k] !== g.pointOwner[k]) {
            const f = { t: Math.round(g.time * 10) / 10, point: k, from: prev.owner[k], to: g.pointOwner[k], control: Math.round(g.control[k] * 100) / 100, contested: g.contested[k], capTeam: g.capTeam[k] };
            events.flips.push(f);
            if (k === 2) {
              let classification = 'other';
              if (prev.cOwner === null) classification = cEverOwnedAny ? 'from_neutral' : 'first_capture';
              else if (g.pointOwner[k] !== null && g.pointOwner[k] !== prev.cOwner) classification = 'enemy_to_enemy';
              events.cOwnerChanges.push({ ...f, classification });
              if (g.pointOwner[k] !== null) cEverOwnedAny = true;
            }
            prev.owner[k] = g.pointOwner[k];
            if (k === 2) prev.cOwner = g.pointOwner[k];
          }
        }
        if (s % sampleEvery === 0 || s === steps) {
          samples.push({
            t: Math.round(g.time * 10) / 10, owners: g.pointOwner.slice(), contested: g.contested.slice(),
            control: g.control.map((c) => Math.round(c * 100) / 100), capTeam: g.capTeam.slice(),
            tickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
            squads: liveSquads.map((q) => {
              const ms = q.memberIds.map((id) => U[id]).filter((u) => u && u.alive && !u.isPlayer);
              return { id: q.id, team: q.team, lane: q.lane, task: q.task, target: q.targetPoint, entry: q.entryNode, approach: q.approachKey, kind: q.approachKind, rv: q.routeVersion, alive: ms.length, x: ms.length ? Math.round((ms.reduce((a, u) => a + u.pos.x, 0) / ms.length) * 10) / 10 : 0, z: ms.length ? Math.round((ms.reduce((a, u) => a + u.pos.z, 0) / ms.length) * 10) / 10 : 0, holding: q.supportHoldUntil > g.time ? 1 : 0, rush: q.supportRushUntil > g.time ? 1 : 0 };
            }),
            units: U.filter((u) => !u.isPlayer).map((u) => {
              const ai = u.ai;
              return [u.id, u.team, Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0,
                ai ? ai.mode : '', ai ? (ai.visible ? 1 : 0) : 0, ai ? ai.squadId : -1, ai ? ai.role : '',
                ai ? ai.targetPoint : -1, ai ? ai.entryNode : -1, ai ? Math.round(ai.pathIdx) : 0, ai ? ai.path.length : 0,
                Math.round(u.health), ai && ai.suppressT > 0 ? 1 : 0, ai ? ai.boundRole : 'none'];
            }),
          });
        }
      }
      const sortedMs = stepMs.slice().sort((a, b) => a - b);
      const pct = (p) => sortedMs[Math.min(sortedMs.length - 1, Math.max(0, Math.floor((sortedMs.length - 1) * p)))];
      const perf = {
        steps: stepMs.length,
        avgMs: stepMs.reduce((a, b) => a + b, 0) / Math.max(1, stepMs.length),
        p50Ms: pct(0.5), p95Ms: pct(0.95), p99Ms: pct(0.99),
        maxMs: sortedMs[sortedMs.length - 1] ?? 0,
        totalMs: stepMs.reduce((a, b) => a + b, 0),
      };
      const stats = { ...g.aiCtx.stats };
      const squadsFinal = (g.aiCtx.squads || []).map((s) => ({ id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode, approachKey: s.approachKey, routeSwitches: s.routeSwitches, routeVersion: s.routeVersion }));
      const snap = g.debugSnapshot();
      return {
        perf, seed, swap, seconds, mapId: w.mapId, teamSize: w.teamSize, initialSquads, initialUnits: unitMeta, samples, events, stats, squadsFinal,
        initialRouteScores: snap.squadLogs?.routeScores ?? [],
        worldPts: w.points.map((p) => ({ id: p.id, x: p.x, z: p.z })),
        finalTickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])], finalOwners: g.pointOwner.slice(),
        cAtEnd: { owner: g.pointOwner[2], contested: g.contested[2], control: Math.round(g.control[2] * 100) / 100, capTeam: g.capTeam[2] },
        supportCallLog: g.aiCtx.supportCallLog ?? [], squadBoundLog: g.aiCtx.squadBoundLog ?? [],
        flankRushLog: g.aiCtx.flankRushLog ?? [], combatLog: g.aiCtx.combatLog ?? [],
        stuckLog: g.aiCtx.stuckLog ?? [], coverRecheckLog: g.aiCtx.coverRecheckLog ?? [], reinforceLog: g.aiCtx.reinforceLog ?? [],
      };
    }, { seconds: SECONDS, seed, swap, cOwnerOverride: COWNER }).catch((e) => ({ error: String(e) }));
    const name = `seed-${seed}-swap-${swap}${COWNER !== null ? `-cOwner-${COWNER}` : ''}`;
    if (data.error) console.error('EVAL ERROR', name, data.error);
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(data));
    runs.push({ name, seed, swap, cOwner: COWNER, errors, data });
    console.log(`run ${name}: contacts=${data.events?.contacts?.length || 0} deaths=${data.events?.deaths?.length || 0} cCaptures=${data.events?.cOwnerChanges?.filter((f) => f.classification === 'enemy_to_enemy' || f.classification === 'first_capture').length || 0} bound=${data.squadBoundLog?.length || 0} errors=${errors.length} stuck=${data.stuckLog?.length || 0}`);
    await page.close();
  }
}
await browser.close(); srv.srv.close();

/* ================= 汇总指标 ================= */
const C = { x: -24, z: -8 };
const round1 = (v) => Math.round(v * 10) / 10;
function median(a) { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? round1(b[m]) : round1((b[m - 1] + b[m]) / 2); }
function approachZones(_team, key) {
  if (key === 'c_front') return { entry: [[-55, -15, 12]], mid: [[-35.5, -5.5, 9], [-24, -8, 12]], flank: false };
  if (key === 'c_low') return { entry: [[-55, -15, 12], [-57, -9, 6]], mid: [[-28, 13, 10], [-17, 7, 7], [-24, -8, 12]], flank: true };
  if (key === 'c_high') return { entry: [[-55, -15, 12], [-73, -27, 8]], mid: [[-47, -28, 10], [-40, -21, 7], [-24, -8, 12]], flank: true };
  if (key === 'c_d_transfer') return { entry: [[41, 17, 12]], mid: [[25, 6, 10], [15, 11, 8], [-24, -8, 12]], flank: true };
  if (key === 'c_e_direct') return { entry: [[40, 7.5, 12]], mid: [[25, 6, 9], [-24, -8, 12]], flank: false };
  if (key === 'c_e_stage') return { entry: [[41, 17, 12]], mid: [[25, 6, 10], [15, 11, 8], [-24, -8, 12]], flank: true };
  if (key === 'c_e_ford') return { entry: [[41, 17, 10], [28, 13, 10]], mid: [[5, 7, 9], [3.6, 0, 9], [-24, -8, 12]], flank: true };
  if (key === 'c_e_d_transfer') return { entry: [[50, 50, 12], [41, 17, 10]], mid: [[25, 6, 10], [-24, -8, 12]], flank: true };
  return null;
}
function inZones(zones, x, z) { return !!zones && zones.some(([px, pz, r]) => Math.hypot(x - px, z - pz) <= r); }
function squadApproachAt(run, squadId, t) {
  const init = run.initialSquads.find((s) => s.id === squadId);
  let key = init?.approachKey ?? '';
  let kind = init?.approachKind ?? '';
  for (const rc of run.events.routeChanges || []) {
    if (rc.id === squadId && rc.t <= t) {
      key = rc.to;
      // kind 从 initial 不变的按内部推断
      if (key === 'c_front' || key === 'c_e_direct') kind = 'front';
      else if (key === 'c_low' || key === 'c_e_ford') kind = 'low';
      else if (key === 'c_high') kind = 'high';
      else if (key === 'c_e_stage') kind = 'flank';
      else kind = 'transfer';
    }
  }
  return { key, kind };
}

const summaries = [];
for (const r of runs) {
  const d = r.data;
  if (!d || d.error) { summaries.push({ name: r.name, seed: r.seed, swap: r.swap, errors: r.errors, error: d?.error || 'no data' }); continue; }
  const U = d.initialUnits;
  const cChanges = d.events.cOwnerChanges || [];
  const cSummary = {
    ownerChanges: cChanges,
    firstCaptures: cChanges.filter((e) => e.classification === 'first_capture'),
    enemyToEnemy: cChanges.filter((e) => e.classification === 'enemy_to_enemy'),
    fromNeutral: cChanges.filter((e) => e.classification === 'from_neutral'),
    end: d.cAtEnd,
    windowInsufficient: d.cAtEnd.owner === null || d.cAtEnd.contested === true,
  };
  // 到场/援队
  const arrival = [];
  for (const sq of d.initialSquads) {
    const ids = new Set(sq.members);
    const firstContact = d.events.contacts.find((e) => ids.has(e.id));
    const firstArr = d.samples.find((s) => s.units.some((u) => ids.has(u[0]) && u[4] && Math.hypot(u[2] - C.x, u[3] - C.z) < 12));
    const firstDeath = d.events.deaths.find((e) => ids.has(e.id));
    let supportsAtFirstDeath = null;
    if (firstDeath) {
      const sm = d.samples.find((s) => s.t >= firstDeath.t) || d.samples[d.samples.length - 1];
      const victimSqAt = sm?.squads?.find((q) => q.id === sq.id);
      const vc = victimSqAt && victimSqAt.alive ? { x: victimSqAt.x, z: victimSqAt.z } : { x: firstDeath.x, z: firstDeath.z };
      const sup = [];
      for (const o of d.initialSquads.filter((q) => q.team === sq.team && q.id !== sq.id)) {
        const os = sm?.squads?.find((q) => q.id === o.id);
        if (!os || !os.alive) continue;
        sup.push({ squadId: o.id, status: os.task, alive: os.alive, distC: round1(Math.hypot(os.x - C.x, os.z - C.z)), distToVictim: round1(Math.hypot(os.x - vc.x, os.z - vc.z)) });
      }
      sup.sort((a, b) => a.distToVictim - b.distToVictim);
      supportsAtFirstDeath = sup;
    }
    arrival.push({
      squadId: sq.id, team: sq.team, approachKey: sq.approachKey, approachKind: sq.approachKind, targetPoint: sq.targetPoint, startDelay: sq.startDelay,
      firstContactT: firstContact?.t ?? null, firstContactDist: firstContact?.d ?? null,
      firstArriveC12T: firstArr?.t ?? null,
      firstDeathT: firstDeath?.t ?? null, firstDeathId: firstDeath?.id ?? null,
      supportsAtFirstDeath,
    });
  }
  // 实际分离快照
  const sepCheckpoints = [];
  for (const tp of [15, 20, 25, 30, 35, 45, 60]) {
    const sm = d.samples.find((s) => Math.abs(s.t - tp) <= 0.11);
    if (!sm) continue;
    const byTeam = [];
    for (const team of [0, 1]) {
      const sqs = d.initialSquads.filter((q) => q.team === team && q.targetPoint === 2 && q.approachKey !== 'guard');
      const vals = [];
      for (let i = 0; i < sqs.length; i++) {
        for (let j = i + 1; j < sqs.length; j++) {
          const a = sm.squads.find((q) => q.id === sqs[i].id), b = sm.squads.find((q) => q.id === sqs[j].id);
          if (!a || !b || !a.alive || !b.alive) continue;
          vals.push({ a: sqs[i].id, b: sqs[j].id, keys: [sqs[i].approachKey, sqs[j].approachKey], sameApproach: sqs[i].approachKey === sqs[j].approachKey, distCentroid: round1(Math.hypot(a.x - b.x, a.z - b.z)), alive: [a.alive, b.alive] });
        }
      }
      const inMid = sqs.map((q) => {
        const zs = approachZones(team, q.approachKey);
        const units = sm.units.filter((u) => q.members.includes(u[0]) && u[4] && u[7] === q.id);
        return { squadId: q.id, approachKey: q.approachKey, alive: units.length, inMid: units.filter((u) => inZones(zs?.mid, u[2], u[3])).length, distCMin: units.length ? round1(Math.min(...units.map((u) => Math.hypot(u[2] - C.x, u[3] - C.z)))) : null, holding: sm.squads.find((x) => x.id === q.id)?.holding ?? 0 };
      });
      byTeam.push({ team, pairs: vals, inMid, separatedPairs: vals.filter((p) => !p.sameApproach && p.distCentroid >= 20).length });
    }
    sepCheckpoints.push({ t: sm.t, byTeam });
  }
  // 侧翼过境/侧击证据
  const flankKeys = new Set(d.initialSquads.filter((q) => ['high', 'low', 'flank'].includes(q.approachKind) && q.targetPoint === 2).map((q) => q.id));
  const flankSquadIds = new Set([...flankKeys]);
  const unitSquad = new Map(U.map((u) => [u.id, u.squadId]));
  const unitTeam = new Map(U.map((u) => [u.id, u.team]));
  const deathsByTarget = new Map();
  for (const de of d.events.deaths || []) { if (!deathsByTarget.has(de.id)) deathsByTarget.set(de.id, []); deathsByTarget.get(de.id).push(de.t); }
  const lifeOf = (id, t) => (deathsByTarget.get(id) || []).filter((x) => x <= t).length;
  const flankZonesForUnit = (id, t) => {
    const sqId = unitSquad.get(id); const ap = squadApproachAt(d, sqId, t);
    return { sqId, key: ap.key, kind: ap.kind, zones: approachZones(unitTeam.get(id), ap.key) };
  };
  const flankUnits = U.filter((u) => flankSquadIds.has(u.squadId));
  const flankState = new Map(flankUnits.map((u) => [u.id, { id: u.id, squadId: u.squadId, team: u.team, hitEntry: false, hitMid: false, nearC: false, sawCombat: false }]));
  for (const sm of d.samples) {
    for (const arr of sm.units) {
      const st = flankState.get(arr[0]); if (!st || !arr[4]) continue;
      const x = arr[2], z = arr[3], t = sm.t;
      const zi = flankZonesForUnit(arr[0], t);
      if (inZones(zi.zones?.entry, x, z)) st.hitEntry = true;
      if (inZones(zi.zones?.mid, x, z)) st.hitMid = true;
      if (Math.hypot(x - C.x, z - C.z) < 12) st.nearC = true;
    }
  }
  const sideShots = [], sideHits = [], forcedReactions = [];
  const combat = d.combatLog || [];
  for (const ev of combat) {
    const shTeam = unitTeam.get(ev.shooterId);
    const sqId = unitSquad.get(ev.shooterId);
    if (!flankSquadIds.has(sqId)) continue;
    if (shTeam === undefined) continue;
    const tgTeam = unitTeam.get(ev.targetId);
    if (tgTeam === undefined || tgTeam === shTeam) continue;
    const ap = squadApproachAt(d, sqId, ev.t);
    if (!['high', 'low', 'flank'].includes(ap.kind)) continue;
    const z = approachZones(shTeam, ap.key);
    const sx = ev.shooterX ?? 0, sz = ev.shooterZ ?? 0;
    const inMidOrExit = inZones(z?.mid, sx, sz) || inZones(z?.entry, sx, sz) === false; // 必须在接近/出口段，不在纯入口
    if (!inMidOrExit) continue;
    const life = lifeOf(ev.targetId, ev.t);
    if (ev.kind === 'shot' && ev.targetId >= 0) {
      sideShots.push({ t: ev.t, shooterId: ev.shooterId, squadId: sqId, targetId: ev.targetId, targetLife: life, dist: ev.dist, sx, sz });
      const st = flankState.get(ev.shooterId); if (st) st.sawCombat = true;
    } else if (ev.kind === 'hit') {
      sideHits.push({ t: ev.t, shooterId: ev.shooterId, squadId: sqId, targetId: ev.targetId, targetLife: life, dmg: ev.dmg, targetHp: ev.targetHp, targetAlive: ev.targetAlive, targetCrouched: ev.targetCrouched, dist: ev.dist, sx, sz, tx: ev.targetX, tz: ev.targetZ });
      const st = flankState.get(ev.shooterId); if (st) st.sawCombat = true;
    } else if (ev.kind === 'suppress' && !ev.wasSuppressed) {
      forcedReactions.push({ t: ev.t, shooterId: ev.shooterId, squadId: sqId, targetId: ev.targetId, targetLife: life, modeBefore: ev.modeBefore, targetCrouched: ev.targetCrouched, dist: ev.dist, sx, sz, tx: ev.targetX, tz: ev.targetZ });
    }
  }
  // 同一目标同一生命的连续证据链（侧翼）
  const chains = [];
  const byTarget = new Map();
  for (const e of [...sideShots.map((x) => ({ ...x, kind: 'shot' })), ...sideHits.map((x) => ({ ...x, kind: 'hit' })), ...forcedReactions.map((x) => ({ ...x, kind: 'suppress' }))]) {
    const k = `${e.targetId}:${e.targetLife}`;
    if (!byTarget.has(k)) byTarget.set(k, []);
    byTarget.get(k).push(e);
  }
  for (const [k, arr] of byTarget) {
    const eff = arr.filter((e) => e.kind !== 'shot');
    if (!eff.length) continue;
    arr.sort((a, b) => a.t - b.t);
    // 只保留同生命且有命中或新压制的链；取首次效果前后窗口
    chains.push({ targetKey: k, targetId: eff[0].targetId, targetLife: eff[0].targetLife, events: arr.slice(0, 14) });
  }
  chains.sort((a, b) => a.events[0].t - b.events[0].t);
  const flankSummary = {
    flankSquadIds: [...flankSquadIds],
    passThrough: flankUnits.filter((u) => { const st = flankState.get(u.id); return st && st.hitEntry && st.hitMid; }).length,
    nearC: flankUnits.filter((u) => flankState.get(u.id)?.nearC).length,
    sideShots: sideShots.length, sideHits: sideHits.length, forcedReactions: forcedReactions.length,
    effectiveUnits: new Set([...sideHits.map((x) => x.shooterId), ...forcedReactions.map((x) => x.shooterId)]).size,
    purePassUnits: flankUnits.filter((u) => { const st = flankState.get(u.id); return st && st.hitMid && !st.sawCombat; }).length,
    sampleChains: chains.slice(0, 6),
    units: [...flankState.values()],
  };
  // 交替掩护事件
  const bound = d.squadBoundLog || [];
  const successes = bound.filter((e) => e.result === 'success');
  const failures = bound.filter((e) => e.result.startsWith('failed'));
  const validSuccesses = successes.filter((e) => {
    const movedMax = Math.max(0, ...Object.values(e.moverMoved || {}).map(Number));
    const supShots = e.suppressShots || 0;
    const take = e.takeoverShots || 0;
    return movedMax >= 2.0 && supShots >= 2 && take >= 2 && e.startT != null && e.endT != null && e.arriveT != null;
  });
  const boundSummary = {
    total: bound.length, successes: successes.length, validSuccesses: validSuccesses.length, failures: failures.length,
    failureReasons: failures.reduce((m, e) => { m[e.result] = (m[e.result] || 0) + 1; return m; }, {}),
    triggers: bound.reduce((m, e) => { m[e.trigger] = (m[e.trigger] || 0) + 1; return m; }, {}),
    sampleSuccesses: validSuccesses.slice(0, 5),
    sampleFailures: failures.slice(0, 8),
  };
  // 先遣支援事件
  const support = d.supportCallLog || [];
  const supportSummary = {
    calls: support.filter((e) => e.kind === 'call').length,
    arrivals: support.filter((e) => e.kind === 'arrival').length,
    releases: support.filter((e) => e.kind === 'release').length,
    samples: support.slice(0, 14),
  };
  // 到场/援队：首队倒下时最近援队距离
  const firstDeathInfo = [];
  for (const team of [0, 1]) {
    const sqs = arrival.filter((a) => a.team === team && a.targetPoint === 2 && a.approachKey !== 'guard').sort((a, b) => (a.firstDeathT ?? 999) - (b.firstDeathT ?? 999));
    const first = sqs.find((a) => a.firstDeathT != null);
    if (first) {
      const sup = first.supportsAtFirstDeath?.[0] ?? null;
      firstDeathInfo.push({ team, squadId: first.squadId, approachKey: first.approachKey, firstContactT: first.firstContactT, firstDeathT: first.firstDeathT, nearestSupportSquadId: sup?.squadId ?? null, nearestSupportDistToVictim: sup?.distToVictim ?? null, nearestSupportDistToC: sup?.distC ?? null });
    }
  }
  const gaps = [];
  for (const team of [0, 1]) {
    const cs = arrival.filter((a) => a.team === team && a.targetPoint === 2 && a.approachKey !== 'guard' && a.firstContactT != null).sort((a, b) => a.firstContactT - b.firstContactT);
    if (cs.length >= 2) gaps.push({ team, firstT: cs[0].firstContactT, secondT: cs[1].firstContactT, gap: round1(cs[1].firstContactT - cs[0].firstContactT), firstSquad: cs[0].squadId, secondSquad: cs[1].squadId });
  }
  summaries.push({
    name: r.name, seed: r.seed, swap: r.swap, errors: r.errors,
    finalTickets: d.finalTickets, finalOwners: d.finalOwners, cAtEnd: d.cAtEnd, stats: d.stats,
    cOwnership: cSummary,
    arrival: { squads: arrival, contactGaps: gaps, firstDeathSupport: firstDeathInfo },
    separationCheckpoints: sepCheckpoints,
    flank: flankSummary,
    bound: boundSummary,
    support: supportSummary,
    stuck: d.stuckLog || [],
    initialSquads: d.initialSquads.map((s) => ({ id: s.id, team: s.team, targetPoint: s.targetPoint, approachKey: s.approachKey, approachKind: s.approachKind, members: s.members.length, startDelay: s.startDelay, route: s.route })),
  });
}

const ok = summaries.filter((s) => !s.error);
const all = (arr, fn) => arr.reduce((a, x) => a + fn(x), 0);
const summary = {
  dist: path.relative(ROOT, DIST).replace(/\\/g, '/'), seconds: SECONDS, seeds: SEEDS, swaps: SWAPS, runs: summaries.length, errors: all(runs, (r) => r.errors.length),
  ticketsAvg: ok.length ? [round1(all(ok, (s) => s.finalTickets[0]) / ok.length), round1(all(ok, (s) => s.finalTickets[1]) / ok.length)] : null,
  deathsAvg: ok.length ? round1(all(ok, (s) => s.stats.casualties ?? s.events ?? 0) / ok.length) : null,
  cOwnership: {
    totalOwnerChanges: all(ok, (s) => s.cOwnership.ownerChanges.length),
    firstCaptures: all(ok, (s) => s.cOwnership.firstCaptures.length),
    enemyToEnemy: all(ok, (s) => s.cOwnership.enemyToEnemy.length),
    fromNeutral: all(ok, (s) => s.cOwnership.fromNeutral.length),
    runsWithEnemyToEnemy: ok.filter((s) => s.cOwnership.enemyToEnemy.length > 0).length,
    windowInsufficient: ok.filter((s) => s.cOwnership.windowInsufficient).map((s) => ({ name: s.name, cAtEnd: s.cAtEnd })),
    perRun: ok.map((s) => ({ name: s.name, firstCaptures: s.cOwnership.firstCaptures.length, enemyToEnemy: s.cOwnership.enemyToEnemy.length, cAtEnd: s.cAtEnd, changes: s.cOwnership.ownerChanges })),
  },
  arrival: {
    contactGaps: ok.flatMap((s) => s.arrival.contactGaps.map((g) => ({ run: s.name, ...g }))),
    contactGapMedian: median(ok.flatMap((s) => s.arrival.contactGaps.map((g) => g.gap))),
    firstDeathSupport: ok.flatMap((s) => s.arrival.firstDeathSupport.map((g) => ({ run: s.name, ...g }))),
    firstDeathSupportDistMedian: median(ok.flatMap((s) => s.arrival.firstDeathSupport.map((g) => g.nearestSupportDistToVictim)).filter((v) => v != null)),
  },
  flank: {
    passThrough: all(ok, (s) => s.flank.passThrough), nearC: all(ok, (s) => s.flank.nearC),
    sideShots: all(ok, (s) => s.flank.sideShots), sideHits: all(ok, (s) => s.flank.sideHits),
    forcedReactions: all(ok, (s) => s.flank.forcedReactions), effectiveUnits: all(ok, (s) => s.flank.effectiveUnits),
    purePassUnits: all(ok, (s) => s.flank.purePassUnits),
    perRun: ok.map((s) => ({ name: s.name, ...s.flank, units: undefined })),
    sampleChains: ok.flatMap((s) => s.flank.sampleChains.slice(0, 2).map((c) => ({ run: s.name, ...c }))).slice(0, 8),
  },
  bound: {
    total: all(ok, (s) => s.bound.total), successes: all(ok, (s) => s.bound.successes), validSuccesses: all(ok, (s) => s.bound.validSuccesses),
    failures: all(ok, (s) => s.bound.failures),
    failureReasons: ok.reduce((m, s) => { for (const [k, v] of Object.entries(s.bound.failureReasons)) m[k] = (m[k] || 0) + v; return m; }, {}),
    perRun: ok.map((s) => ({ name: s.name, total: s.bound.total, successes: s.bound.successes, validSuccesses: s.bound.validSuccesses, failures: s.bound.failures, reasons: s.bound.failureReasons })),
    sampleSuccesses: ok.flatMap((s) => s.bound.sampleSuccesses.slice(0, 2).map((e) => ({ run: s.name, ...e }))).slice(0, 6),
    sampleFailures: ok.flatMap((s) => s.bound.sampleFailures.slice(0, 2).map((e) => ({ run: s.name, ...e }))).slice(0, 8),
  },
  support: {
    calls: all(ok, (s) => s.support.calls), arrivals: all(ok, (s) => s.support.arrivals), releases: all(ok, (s) => s.support.releases),
    perRun: ok.map((s) => ({ name: s.name, ...s.support, samples: undefined })),
    samples: ok.flatMap((s) => s.support.samples.slice(0, 4).map((e) => ({ run: s.name, ...e }))).slice(0, 10),
  },
  stuckEvents: all(ok, (s) => s.stuck.length),
  stuckByRun: ok.map((s) => ({ name: s.name, count: s.stuck.length, samples: s.stuck.slice(0, 4) })),
  stats: { coverEntries: all(ok, (s) => s.stats.coverEntries ?? 0), peeks: all(ok, (s) => s.stats.peeks ?? 0), coverArrives: all(ok, (s) => s.stats.coverArrives ?? 0), routeFails: all(ok, (s) => s.stats.routeFails ?? 0) },
};
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));
console.log('WOBBLE-004B sim done:', OUT, 'runs', runs.length, 'errors', summary.errors, 'bound', summary.bound.validSuccesses + '/' + summary.bound.total, 'supportCalls', summary.support.calls, 'stuck', summary.stuckEvents, 'C enemyToEnemy', summary.cOwnership.enemyToEnemy, 'windowInsufficient', summary.cOwnership.windowInsufficient.length);