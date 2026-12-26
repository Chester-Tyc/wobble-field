// WOBBLE-004 正式六种子双阵营模拟验收：真实 24v24 AI，不使用无敌玩家替代 AI 对局。
// 用法：node tests/wo004-sim.mjs [--dist dist] [--out shots/ridge-004/sim] [--seconds 90] [--seeds 42,777,12345,20261222,9001,31415] [--swaps 0,1]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(ROOT, args.dist || DIST_NEW);
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004/sim');
const SECONDS = Number(args.seconds || 90);
const SEEDS = (args.seeds || '42,777,12345,20261222,9001,31415').split(',').map(Number);
const SWAPS = (args.swaps || '0,1').split(',').map(Number);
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
    await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1${swap ? '&swap=1' : ''}`, { waitUntil: 'load' });
    await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
    const data = await page.evaluate(({ seconds, seed, swap }) => {
      const w = window.__wobble, g = w.game;
      let a = seed >>> 0;
      Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      // 玩家无敌且不操作：只观察 AI，不当作真人实战（与玩家实战证据分开归档）。
      g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
      const dt = 1 / 30, steps = Math.round(seconds / dt), sampleEvery = 6; // 0.2s
      const U = g.units, N = U.length;
      const initialSquads = (g.aiCtx.squads || []).map((s) => ({
        id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode,
        approachKey: s.approachKey, approachLabel: s.approachLabel, members: s.memberIds.slice(),
        route: s.route.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]),
      }));
      const samples = [];
      const unitMeta = U.map((u) => ({ id: u.id, team: u.team, name: u.name, squadId: u.ai ? u.ai.squadId : -1, slot: u.ai ? u.ai.slot : -1, spawn: [Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10] }));
      const events = { contacts: [], covers: [], shots: [], deaths: [], respawns: [], flips: [], routeChanges: [], squadTaskChanges: [], peeks: [], escapes: [] };
      const prev = {
        alive: U.map((u) => u.alive), owner: g.pointOwner.slice(),
        vis: new Array(N).fill(false), cover: new Array(N).fill(false), shotCount: U.map((u) => u.lastShotTime),
        hp: U.map((u) => u.health), squadSig: new Map(), approach: new Map((g.aiCtx.squads || []).map((s) => [s.id, s.approachKey])),
      };
      const lastShotTime = U.map(() => -99);
      const cellVisit = {}; const cellSimul = {};
      const lastCell = new Array(N).fill(null);
      let firstContactT = -1, firstCoverT = -1, firstShotT = -1;
      let liveSquads = [];
      for (let s = 1; s <= steps; s++) {
        g.updateSim(dt, g.time);
        liveSquads = g.aiCtx.squads || [];
        for (const sq of liveSquads) {
          const prevSig = prev.squadSig.get(sq.id);
          const sig = `${sq.task}:${sq.targetPoint}:${sq.entryNode}`;
          if (prevSig && prevSig !== sig) events.squadTaskChanges.push({ t: g.time, id: sq.id, team: sq.team, from: prevSig, to: sig, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), alive: sq.memberIds.filter((id) => U[id]?.alive).length });
          prev.squadSig.set(sq.id, sig);
          if (prev.approach.has(sq.id) && prev.approach.get(sq.id) !== sq.approachKey) {
            events.routeChanges.push({ t: Math.round(g.time * 10) / 10, id: sq.id, team: sq.team, from: prev.approach.get(sq.id), to: sq.approachKey, entry: sq.entryNode, task: sq.task, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), rv: sq.routeVersion, switches: sq.routeSwitches });
          }
          prev.approach.set(sq.id, sq.approachKey);
        }
        for (let i = 0; i < N; i++) {
          const u = U[i], ai = u.ai; if (!ai) continue;
          if (ai.visible && !prev.vis[i] && u.alive) {
            if (firstContactT < 0) firstContactT = g.time;
            events.contacts.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, enemy: ai.enemyId, d: Math.round(Math.hypot(U[ai.enemyId].pos.x - u.pos.x, U[ai.enemyId].pos.z - u.pos.z) * 10) / 10 });
          }
          prev.vis[i] = ai.visible;
          if (ai.mode === 'cover' && !prev.cover[i] && u.alive) {
            if (firstCoverT < 0) firstCoverT = g.time;
            events.covers.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10 });
          }
          prev.cover[i] = ai.mode === 'cover';
          if (u.lastShotTime > lastShotTime[i] + 0.001) {
            lastShotTime[i] = u.lastShotTime;
            if (firstShotT < 0) firstShotT = g.time;
            events.shots.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x), z: Math.round(u.pos.z), vis: ai.visible ? 1 : 0, suppress: ai.suppressFireT > 0 ? 1 : 0, mode: ai.mode });
          }
          if (prev.alive[i] && !u.alive) events.deaths.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, hp: Math.round(prev.hp[i]) });
          if (!prev.alive[i] && u.alive) events.respawns.push({ t: Math.round(g.time * 10) / 10, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, target: ai.targetPoint, sq: ai.squadId });
          prev.alive[i] = u.alive; prev.hp[i] = u.health;
          if (u.alive) {
            const ck = `${u.team}:${Math.round(u.pos.x / 12)}:${Math.round(u.pos.z / 12)}`;
            if (!lastCell[i] || ck !== lastCell[i][0]) { lastCell[i] = [ck]; (cellVisit[ck] ||= new Set()).add(u.id); }
          }
        }
        if (s % 6 === 0) {
          const counts = {};
          for (const u of U) {
            if (!u.alive) continue;
            const k = `${u.team}:${Math.round(u.pos.x / 12)}:${Math.round(u.pos.z / 12)}`;
            counts[k] = (counts[k] || 0) + 1;
            if (counts[k] > (cellSimul[k] || 0)) cellSimul[k] = counts[k];
          }
        }
        for (let k = 0; k < g.pointOwner.length; k++) {
          if (prev.owner[k] !== g.pointOwner[k]) {
            events.flips.push({ t: Math.round(g.time * 10) / 10, point: k, from: prev.owner[k], to: g.pointOwner[k], control: Math.round(g.control[k] * 100) / 100 });
            prev.owner[k] = g.pointOwner[k];
          }
        }
        if (s % sampleEvery === 0 || s === steps) {
          samples.push({
            t: Math.round(g.time * 10) / 10,
            owners: g.pointOwner.slice(), contested: g.contested.slice(),
            control: g.control.map((c) => Math.round(c * 100) / 100), tickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
            squads: liveSquads.map((q) => ({ id: q.id, team: q.team, lane: q.lane, task: q.task, target: q.targetPoint, entry: q.entryNode, approach: q.approachKey, rv: q.routeVersion, alive: q.memberIds.filter((id) => U[id]?.alive).length })),
            units: U.filter((u) => !u.isPlayer).map((u) => {
              const ai = u.ai;
              return [u.id, u.team, Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0,
                ai ? ai.mode : '', ai ? (ai.visible ? 1 : 0) : 0, ai ? ai.squadId : -1, ai ? ai.role : '',
                ai ? ai.targetPoint : -1, ai ? ai.entryNode : -1, ai ? Math.round(ai.pathIdx) : 0, ai ? ai.path.length : 0,
                Math.round(u.health)];
            }),
          });
        }
      }
      const stats = { ...g.aiCtx.stats };
      const squadsFinal = liveSquads.map((s) => ({ id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode, approachKey: s.approachKey, routeSwitches: s.routeSwitches, routeVersion: s.routeVersion }));
      return {
        seed, swap, seconds, mapId: w.mapId, teamSize: w.teamSize, initialSquads, initialUnits: unitMeta, samples, events, stats, squadsFinal,
        initialRouteScores: g.debugSnapshot().squadLogs?.routeScores ?? [],
        worldPts: w.points.map((p) => ({ id: p.id, x: p.x, z: p.z })),
        finalTickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])], finalOwners: g.pointOwner.slice(),
        firstContactT, firstCoverT, firstShotT,
        cellVisits: Object.fromEntries(Object.entries(cellVisit).map(([k, v]) => [k, v.size])), cellSimul,
      };
    }, { seconds: SECONDS, seed, swap }).catch((e) => ({ error: String(e) }));
    const name = `seed-${seed}-swap-${swap}`;
    if (data.error) console.error('EVAL ERROR', name, data.error);
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(data));
    runs.push({ name, seed, swap, errors, data });
    console.log(`run ${name}: contacts=${data.events?.contacts?.length || 0} deaths=${data.events?.deaths?.length || 0} flips=${data.events?.flips?.filter((f) => f.point === 2).length || 0} errors=${errors.length}`);
    await page.close();
  }
}
await browser.close(); srv.srv.close();

/* ================= 汇总指标 ================= */
const C = { x: -24, z: -8 };
function dist(x, z, px, pz) { return Math.hypot(x - px, z - pz); }
function median(a) { if (!a.length) return null; const b = [...a].sort((x, y) => x - y); const m = b.length >> 1; return b.length % 2 ? b[m] : Math.round(((b[m - 1] + b[m]) / 2) * 100) / 100; }
function routePrefixShare(a, b) {
  let i = 0;
  while (i < Math.min(a.length, b.length) && Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]) < 1.5) i++;
  return { sameNodes: i, ratio: Math.round((i / Math.max(1, Math.min(a.length, b.length))) * 100) / 100, split: a[Math.min(i, a.length - 1)] };
}
function approachZones(_team, key) {
  // 路线 key 本身已区分东西侧（swap 后蓝/红使用的 key 对调），不能按 team 索引判断。
  if (key === 'c_front') return { entry: [[-55, -15, 12]], mid: [[-35.5, -5.5, 9]], flank: false };
  if (key === 'c_low') return { entry: [[-55, -15, 12], [-57, -9, 6]], mid: [[-28, 13, 10], [-17, 7, 7]], flank: true };
  if (key === 'c_high') return { entry: [[-55, -15, 12], [-73, -27, 8]], mid: [[-47, -28, 10], [-40, -21, 7]], flank: true };
  if (key === 'c_d_transfer') return { entry: [[41, 17, 12]], mid: [[25, 6, 10], [15, 11, 8]], flank: true };
  if (key === 'c_e_direct') return { entry: [[40, 7.5, 12]], mid: [[25, 6, 9]], flank: false };
  if (key === 'c_e_stage') return { entry: [[41, 17, 12]], mid: [[25, 6, 10], [15, 11, 8]], flank: true };
  if (key === 'c_e_ford') return { entry: [[41, 17, 10], [28, 13, 10]], mid: [[5, 7, 9], [3.6, 0, 9]], flank: true };
  if (key === 'c_e_d_transfer') return { entry: [[50, 50, 12], [41, 17, 10]], mid: [[25, 6, 10]], flank: true };
  return null;
}
function inZones(zones, x, z) { return zones.some(([px, pz, r]) => dist(x, z, px, pz) <= r); }

const okRuns = runs.filter((r) => r.data && !r.data.error);
const summary = { dist: path.relative(ROOT, DIST).replace(/\\/g, '/'), seconds: SECONDS, seeds: SEEDS, swaps: SWAPS, mode: 'ai-simulation (player god, no input; NOT live player evidence)', runs: [] };
for (const r of okRuns) {
  const d = r.data;
  const contactsByTeam = [0, 0]; for (const e of d.events.contacts) contactsByTeam[e.team]++;
  const deathsByTeam = [0, 0]; for (const e of d.events.deaths) deathsByTeam[e.team]++;
  const shotsByTeam = [0, 0]; let suppressShots = 0; for (const e of d.events.shots) { shotsByTeam[e.team]++; if (e.suppress) suppressShots++; }
  const flipsC = d.events.flips.filter((f) => f.point === 2).map((f) => ({ t: Math.round(f.t * 10) / 10, from: f.from, to: f.to, control: f.control }));
  // C 控制时长（0.2s 采样，control>0.5 归蓝，<-0.5 归红，其余争夺/中立）
  let ctrlBlue = 0, ctrlRed = 0, ctrlNeutral = 0;
  for (const s of d.samples) { const c = s.control[2]; if (c > 0.5) ctrlBlue += 0.2; else if (c < -0.5) ctrlRed += 0.2; else ctrlNeutral += 0.2; }
  // 开局分流
  const cSquads = d.initialSquads.filter((s) => s.targetPoint === 2);
  const opening = [0, 1].map((team) => {
    const list = cSquads.filter((s) => s.team === team);
    const keys = list.map((s) => s.approachKey);
    const pairwise = [];
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) pairwise.push({ a: list[i].id, b: list[j].id, ...routePrefixShare(list[i].route, list[j].route) });
    return { team, count: list.length, approaches: list.map((s) => ({ id: s.id, key: s.approachKey, entry: s.entryNode, nodes: s.route.length })), distinctApproaches: [...new Set(keys)].length, duplicateApproaches: keys.length - new Set(keys).size, pairwise };
  });
  // 初始路线审计：不能提前经过 C（终点才是 C）、终点必须到 C
  const routeAudit = d.initialSquads.filter((s) => s.targetPoint === 2).map((s) => {
    const before = s.route.slice(0, -1);
    const visitsCBeforeEnd = before.some(([x, z]) => dist(x, z, C.x, C.z) < 3.2);
    const end = s.route[s.route.length - 1];
    return { id: s.id, team: s.team, key: s.approachKey, nodes: s.route.length, endsAtC: dist(end[0], end[1], C.x, C.z) < 3.2, visitsCBeforeEnd };
  });
  // 同路拥堵：同队同 C 入口并行小队数 + 12m 网格同时人数
  const entryCo = [0, 0];
  for (const s of d.samples) {
    for (const team of [0, 1]) {
      const cnt = {};
      for (const q of s.squads) if (q.team === team && q.target === 2 && q.task !== 'guard' && q.alive > 0) cnt[q.approach] = (cnt[q.approach] || 0) + 1;
      const m = Math.max(0, ...Object.values(cnt)); if (m > entryCo[team]) entryCo[team] = m;
    }
  }
  const cellSimulTop = Object.entries(d.cellSimul || {}).sort((a, b) => b[1] - a[1]).slice(0, 6).map(([k, v]) => ({ cell: k, maxSameTeam: v }));
  // 首次接敌→进入掩体（按单位首次接敌后 8s 内首个 cover 事件）
  const firstCoverByUnit = new Map();
  for (const c of d.events.covers) if (!firstCoverByUnit.has(c.id)) firstCoverByUnit.set(c.id, c.t);
  const contactFirst = new Map();
  for (const c of d.events.contacts) if (!contactFirst.has(c.id)) contactFirst.set(c.id, c.t);
  const coverLat = [];
  for (const [id, t0] of contactFirst) {
    const dth = d.events.deaths.find((x) => x.id === id && x.t >= t0);
    const tc = d.events.covers.find((x) => x.id === id && x.t >= t0 - 0.1 && x.t <= t0 + 8);
    if (tc) coverLat.push(Math.round((tc.t - t0) * 10) / 10);
    else if (!dth || dth.t > t0 + 3) coverLat.push(8); // 3s 内未进掩体且仍存活记 8s（保守）
  }
  // 每小队路线变更/换路冷却
  const squadChanges = {};
  for (const rc of d.events.routeChanges) (squadChanges[rc.id] ||= []).push(rc);
  const cooldownViolations = [];
  const cApproachChanges = [];
  for (const [id, arr] of Object.entries(squadChanges)) {
    for (let i = 0; i < arr.length; i++) {
      if (String(arr[i].from).startsWith('c_') || String(arr[i].to).startsWith('c_')) cApproachChanges.push(arr[i]);
      if (i > 0 && arr[i].t - arr[i - 1].t < 10 && String(arr[i].from).startsWith('c_') && String(arr[i].to).startsWith('c_')) cooldownViolations.push({ id, gap: Math.round((arr[i].t - arr[i - 1].t) * 10) / 10, from: arr[i].from, to: arr[i].to, t: arr[i].t });
    }
  }
  // 失守后 15s 内丢点方是否换路
  const postLoss = [];
  for (const f of flipsC) {
    if (f.to === null) continue;
    const loser = f.to === 0 ? 1 : 0;
    const changes = d.events.routeChanges.filter((rc) => rc.team === loser && rc.t > f.t && rc.t <= f.t + 15);
    postLoss.push({ t: f.t, loser, changes: changes.length, keys: changes.map((c) => `${c.id}:${c.from}->${c.to}`) });
  }
  // 同一次存活连续经过 入口→中段→出口；分开统计过路 vs 有效侧击
  const shotsById = new Map();
  for (const s of d.events.shots) (shotsById.get(s.id) || shotsById.set(s.id, []).get(s.id)).push(s);
  const lives = new Map();
  const chains = { total: 0, flankTotal: 0, flankPassThrough: 0, flankEffective: 0, nonFlank: 0, details: [] };
  const sampleDt = 0.2;
  let prevAlive = {};
  for (const s of d.samples) {
    const sqById = new Map(s.squads.map((q) => [q.id, q]));
    for (const u of s.units) {
      const [id, team, x, z, alive, mode, vis, sqId] = u;
      if (!alive) { prevAlive[id] = false; lives.delete(id); continue; }
      if (!prevAlive[id]) lives.set(id, { id, team, startT: s.t, keys: {} });
      prevAlive[id] = true;
      const sq = sqById.get(sqId); if (!sq) continue;
      const key = sq.approach; const zones = approachZones(team, key); if (!zones) continue;
      const life = lives.get(id);
      const rec = (life.keys[key] ||= { entry: false, mid: false, exit: false, midT: 0, exitT: 0 });
      if (inZones(zones.entry, x, z)) rec.entry = true;
      if (rec.entry && inZones(zones.mid, x, z)) { rec.mid = true; rec.midT = s.t; }
      if (rec.mid && dist(x, z, C.x, C.z) < 12) { rec.exit = true; rec.exitT = s.t; }
    }
  }
  // 用每个存活段最终 rec 判定；为了避免死亡时 lives.delete 丢失，重放并结算
  prevAlive = {};
  const openLives = new Map();
  const settle = (life) => {
    if (!life) return;
    for (const [key, rec] of Object.entries(life.keys)) {
      const zones = approachZones(life.team, key);
      if (!rec.entry || !rec.mid || !rec.exit || rec.exitT < rec.midT) continue;
      chains.total++;
      const shots = (shotsById.get(life.id) || []).filter((e) => e.t >= rec.midT && e.t <= rec.exitT + 1.0);
      const effective = shots.length > 0;
      if (zones.flank) {
        chains.flankTotal++;
        if (effective) chains.flankEffective++; else chains.flankPassThrough++;
        if (chains.details.length < 24) chains.details.push({ id: life.id, team: life.team, key, midT: rec.midT, exitT: rec.exitT, shots: shots.length, effective });
      } else chains.nonFlank++;
    }
  };
  for (const s of d.samples) {
    for (const u of s.units) {
      const [id, team, x, z, alive, mode, vis, sqId] = u;
      if (!alive) { settle(openLives.get(id)); openLives.delete(id); prevAlive[id] = false; continue; }
      if (!prevAlive[id]) { openLives.set(id, { id, team, startT: s.t, keys: {} }); }
      prevAlive[id] = true;
      const sq = s.squads.find((q) => q.id === sqId); if (!sq) continue;
      const key = sq.approach; const zones = approachZones(team, key); if (!zones) continue;
      const life = openLives.get(id);
      const rec = (life.keys[key] ||= { entry: false, mid: false, exit: false, midT: 0, exitT: 0 });
      if (inZones(zones.entry, x, z)) rec.entry = true;
      if (rec.entry && inZones(zones.mid, x, z)) { rec.mid = true; rec.midT = s.t; }
      if (rec.mid && dist(x, z, C.x, C.z) < 12) { rec.exit = true; rec.exitT = s.t; }
    }
  }
  for (const life of openLives.values()) settle(life);

  const ticketDiffs = d.samples.map((s) => s.tickets[0] - s.tickets[1]);
  const ctrlPct = { blue: Math.round((ctrlBlue / SECONDS) * 1000) / 10, red: Math.round((ctrlRed / SECONDS) * 1000) / 10, neutral: Math.round((ctrlNeutral / SECONDS) * 1000) / 10 };
  summary.runs.push({
    name: r.name, seed: r.seed, swap: r.swap, errors: r.errors.length,
    finalTickets: d.finalTickets, ticketDiff: d.finalTickets[0] - d.finalTickets[1], finalOwners: d.finalOwners,
    flipsC, cControlPct: ctrlPct, cControlSeconds: { blue: Math.round(ctrlBlue * 10) / 10, red: Math.round(ctrlRed * 10) / 10, neutral: Math.round(ctrlNeutral * 10) / 10 },
    opening, firstContactT: d.firstContactT, firstCoverT: d.firstCoverT, firstContactGap: d.firstContactT >= 0 && d.firstCoverT >= 0 ? Math.round((d.firstCoverT - d.firstContactT) * 10) / 10 : null,
    contactsByTeam, deathsByTeam, shotsByTeam, suppressShots, coverEntries: d.stats.coverEntries, coverRepartitions: d.stats.coverRepositions,
    contactToCover: { n: coverLat.length, median: median(coverLat), within3s: coverLat.filter((v) => v <= 3).length, noCoverWithin8: coverLat.filter((v) => v >= 8).length },
    routeAudit, routeChanges: d.events.routeChanges, cApproachChanges: cApproachChanges.length, routeSwitchesByScore: d.stats.routeSwitchesByScore, routeBlockedReroutes: d.stats.routeBlockedReroutes, routeStressAvoids: d.stats.routeStressAvoids, routeKeeps: d.stats.routeKeeps, cooldownViolations, postLoss,
    routeSwitchesPerSquad: d.squadsFinal.map((s) => ({ id: s.id, team: s.team, target: s.targetPoint, approachKey: s.approachKey, switches: s.routeSwitches, rv: s.routeVersion })),
    sameApproachMax: entryCo, cellSimulTop, chains: { ...chains }, details: chains.details,
    stats: d.stats,
  });
}
// 全局汇总
const byTeam = (team) => summary.runs.filter((r) => (team === 0 ? r.swap === 0 : r.swap === 1));
const totals = {
  runs: summary.runs.length, browserErrors: runs.reduce((n, r) => n + r.errors.length, 0),
  stuckEventsByRun: summary.runs.map((r) => ({ name: r.name, stuckEvents: r.stats.stuckEvents, routeFails: r.stats.routeFails })),
  stuckTotalAllRuns: summary.runs.reduce((n, r) => n + (r.stats.stuckEvents || 0), 0),
  stuckTotalSwap0: summary.runs.filter((r) => r.swap === 0).reduce((n, r) => n + (r.stats.stuckEvents || 0), 0),
  stuckTotalSwap1: summary.runs.filter((r) => r.swap === 1).reduce((n, r) => n + (r.stats.stuckEvents || 0), 0),
  routeFailsTotal: summary.runs.reduce((n, r) => n + (r.stats.routeFails || 0), 0),
  routeAuditViolations: summary.runs.flatMap((r) => r.routeAudit.filter((a) => !a.endsAtC || a.visitsCBeforeEnd).map((a) => ({ run: r.name, ...a }))),
  cooldownViolations: summary.runs.flatMap((r) => r.cooldownViolations.map((v) => ({ run: r.name, ...v }))),
  chains: summary.runs.reduce((acc, r) => { acc.total += r.chains.total; acc.flankTotal += r.chains.flankTotal; acc.flankPassThrough += r.chains.flankPassThrough; acc.flankEffective += r.chains.flankEffective; acc.nonFlank += r.chains.nonFlank; return acc; }, { total: 0, flankTotal: 0, flankPassThrough: 0, flankEffective: 0, nonFlank: 0 }),
  cControlTotalSeconds: summary.runs.reduce((acc, r) => { acc.blue += r.cControlSeconds.blue; acc.red += r.cControlSeconds.red; acc.neutral += r.cControlSeconds.neutral; return acc; }, { blue: 0, red: 0, neutral: 0 }),
  worstRun: summary.runs.slice().sort((a, b) => Math.abs(b.ticketDiff) - Math.abs(a.ticketDiff))[0]?.name,
};
summary.totals = totals;
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));

/* SVG 轨迹图 */
function project(x, z, W, H) {
  const minX = -250, maxX = 250, minZ = -160, maxZ = 160;
  const s = Math.min((W - 40) / (maxX - minX), (H - 40) / (maxZ - minZ));
  return [W / 2 + (x - (minX + maxX) / 2) * s, H / 2 + (z - (minZ + maxZ) / 2) * s];
}
function drawSvg(file, data, maxT) {
  const W = 1400, H = 920;
  const pts = data.worldPts || [];
  const lines = [];
  lines.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#0a1422"/>`);
  for (const p of pts) { const [px, py] = project(p.x, p.z, W, H); lines.push(`<circle cx="${px}" cy="${py}" r="19" fill="none" stroke="#ffd23f" stroke-opacity="0.35"/>`); }
  const byUnit = new Map();
  for (const smp of data.samples) {
    if (smp.t > maxT) break;
    for (const u of smp.units) {
      const id = u[0], team = u[1], x = u[2], z = u[3], alive = u[4];
      if (!byUnit.has(id)) byUnit.set(id, { team, pts: [] });
      const arr = byUnit.get(id).pts; if (!alive) { arr.push(null); continue; } arr.push([smp.t, x, z]);
    }
  }
  for (const [, rec] of byUnit) {
    const col = rec.team === 0 ? '#5da4ff' : '#ff685c'; let seg = [];
    const flush = () => { if (seg.length > 1) lines.push(`<polyline fill="none" stroke="${col}" stroke-opacity="0.33" stroke-width="1.4" points="${seg.map((p) => p.join(',')).join(' ')}"/>`); seg = []; };
    for (const p of rec.pts) { if (!p) flush(); else { const [px, py] = project(p[1], p[2], W, H); seg.push([px.toFixed(1), py.toFixed(1)]); } }
    flush();
  }
  for (const p of pts) { const [px, py] = project(p.x, p.z, W, H); lines.push(`<circle cx="${px}" cy="${py}" r="8" fill="#ffd23f"/><text x="${px + 12}" y="${py + 5}" fill="#fff" font-size="16" font-weight="700">${p.id}</text>`); }
  for (const f of data.events.flips) {
    if (f.t > maxT) continue; const p = pts[f.point]; if (!p) continue; const [px, py] = project(p.x, p.z, W, H);
    lines.push(`<circle cx="${px}" cy="${py}" r="28" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><text x="${px + 30}" y="${py - 10}" fill="#fff" font-size="12">t=${f.t.toFixed(1)} → ${f.to}</text>`);
  }
  lines.push(`<text x="24" y="34" fill="#dce8ff" font-size="20" font-weight="800">WOBBLE-004 · seed ${data.seed} · swap ${data.swap} · 0-${maxT}s</text><text x="24" y="58" fill="#7f96b8" font-size="13">蓝/红线=AI 实际行军（0.2s 采样，阵亡断开）；黄点=据点；虚线圈=据点归属变化</text></svg>`);
  fs.writeFileSync(file, lines.join('\n'));
}
for (const r of okRuns) {
  drawSvg(path.join(OUT, `${r.name}-opening.svg`), r.data, 25);
  drawSvg(path.join(OUT, `${r.name}-full.svg`), r.data, SECONDS);
}
console.log('WOBBLE-004 sim done:', OUT, 'runs', okRuns.length, 'errors', totals.browserErrors, 'stuckAll', totals.stuckTotalAllRuns, 'stuckSwap0', totals.stuckTotalSwap0, 'stuckSwap1', totals.stuckTotalSwap1);