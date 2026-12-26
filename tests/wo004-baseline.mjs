// WOBBLE-004 基线审计：真实 24v24 AI 轨迹、开局分路、瓶颈、首接、旗圈与重开残留。
// 用法：node tests/wo004-baseline.mjs [--dist tests/baseline-003a-dist] [--out shots/ridge-004/baseline-003a] [--seconds 90] [--seeds 42,777]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(ROOT, args.dist || DIST_NEW);
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004/baseline-003a');
const SECONDS = Number(args.seconds || 90);
const SEEDS = (args.seeds || '42,777').split(',').map(Number);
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
      // 玩家无敌且不操作：只观察 AI，不在验收里当作真人实战。
      g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
      const dt = 1 / 30, steps = Math.round(seconds / dt), sampleEvery = 6; // 0.2s
      const U = g.units, N = U.length, P = w.points;
      const nav = w.world().roadMesh ? null : null;
      const initialSquads = (g.aiCtx.squads || []).map((s) => ({ id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode, approachKey: s.approachKey, members: s.memberIds.slice(), route: s.route.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]) }));
      const samples = [];
      const unitMeta = U.map((u) => ({ id: u.id, team: u.team, name: u.name, squadId: u.ai ? u.ai.squadId : -1, slot: u.ai ? u.ai.slot : -1, spawn: [Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10] }));
      const events = { contacts: [], covers: [], peeks: [], shots: [], deaths: [], respawns: [], flips: [], routeChanges: [], squadTaskChanges: [], captures: [] };
      const prev = {
        alive: U.map((u) => u.alive), owner: g.pointOwner.slice(),
        vis: new Array(N).fill(false), cover: new Array(N).fill(false), peek: new Array(N).fill(0),
        lastShot: U.map(() => -99), hp: U.map((u) => u.health), squadSig: new Map(),
        routeVer: (g.aiCtx.squads || []).map((s) => s.routeVersion),
        approach: new Map((g.aiCtx.squads || []).map((s) => [s.id, s.approachKey])),
      };
      let firstContactT = -1, firstCoverT = -1, firstShotT = -1;
      const cellVisit = {};
      const cellSimul = {};
      const recordVisit = (u, lastCell) => {
        const ck = `${u.team}:${Math.round(u.pos.x / 12)}:${Math.round(u.pos.z / 12)}`;
        if (ck !== lastCell[0]) { lastCell[0] = ck; (cellVisit[ck] ||= new Set()).add(u.id); }
      };
      const lastCell = new Array(N).fill(null);
      let liveSquads = [];
      for (let s = 1; s <= steps; s++) {
        g.updateSim(dt, g.time);
        // events
        liveSquads = g.aiCtx.squads || [];
        for (const sq of liveSquads) {
          const prevSig = prev.squadSig.get(sq.id);
          const sig = `${sq.task}:${sq.targetPoint}:${sq.entryNode}`;
          if (prevSig && prevSig !== sig) {
            events.squadTaskChanges.push({ t: g.time, id: sq.id, team: sq.team, from: prevSig, to: sig, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), alive: sq.memberIds.filter((id) => U[id]?.alive).length });
          }
          prev.squadSig.set(sq.id, sig);
          if (prev.approach.has(sq.id) && prev.approach.get(sq.id) !== sq.approachKey) {
            events.routeChanges.push({ t: Math.round(g.time * 10) / 10, id: sq.id, team: sq.team, from: prev.approach.get(sq.id), to: sq.approachKey, entry: sq.entryNode, task: sq.task, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), rv: sq.routeVersion });
          }
          prev.approach.set(sq.id, sq.approachKey);
        }
        for (let i = 0; i < N; i++) {
          const u = U[i], ai = u.ai; if (!ai) continue;
          if (ai.visible && !prev.vis[i] && u.alive) {
            if (firstContactT < 0) firstContactT = g.time;
            events.contacts.push({ t: g.time, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, enemy: ai.enemyId, d: Math.round(Math.hypot(U[ai.enemyId].pos.x - u.pos.x, U[ai.enemyId].pos.z - u.pos.z) * 10) / 10 });
          }
          prev.vis[i] = ai.visible;
          if (ai.mode === 'cover' && !prev.cover[i] && u.alive) {
            if (firstCoverT < 0) firstCoverT = g.time;
            events.covers.push({ t: g.time, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10 });
          }
          prev.cover[i] = ai.mode === 'cover';
          if (ai.mode === 'cover' && ai.mode !== prev.peek[i] && ai.coverIdx >= 0) events.peeks.push({ t: g.time, id: i, team: u.team, kind: 'enter' });
          if (u.lastShotTime > prev.lastShot[i] + 0.001) {
            if (firstShotT < 0) firstShotT = g.time;
            events.shots.push({ t: g.time, id: i, team: u.team, x: Math.round(u.pos.x), z: Math.round(u.pos.z), vis: ai.visible });
          }
          prev.lastShot[i] = u.lastShotTime;
          if (prev.alive[i] && !u.alive) {
            events.deaths.push({ t: g.time, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, hp: Math.round(prev.hp[i]) });
          }
          if (!prev.alive[i] && u.alive) {
            events.respawns.push({ t: g.time, id: i, team: u.team, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, target: ai.targetPoint });
          }
          prev.alive[i] = u.alive; prev.hp[i] = u.health;
          if (u.alive) {
            recordVisit(u, lastCell[i] ||= [null]);
          }
        }
        // simultaneous counts per 12m cell per team
        if (s % 6 === 0) {
          const counts = {};
          for (const u of U) {
            if (!u.alive) continue;
            const k = `${u.team}:${Math.round(u.pos.x / 12)}:${Math.round(u.pos.z / 12)}`;
            counts[k] = (counts[k] || 0) + 1;
            if (counts[k] > (cellSimul[k] || 0)) cellSimul[k] = counts[k];
          }
        }
        for (let k = 0; k < P.length; k++) {
          if (prev.owner[k] !== g.pointOwner[k]) {
            events.flips.push({ t: g.time, point: k, from: prev.owner[k], to: g.pointOwner[k], control: g.control[k] });
            prev.owner[k] = g.pointOwner[k];
          }
        }
        if (s % sampleEvery === 0 || s === steps) {
          samples.push({
            t: Math.round(g.time * 10) / 10,
            owners: g.pointOwner.slice(), contested: g.contested.slice(),
            control: g.control.map((c) => Math.round(c * 100) / 100),
            tickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
            squads: liveSquads.map((q) => ({ id: q.id, team: q.team, lane: q.lane, task: q.task, target: q.targetPoint, entry: q.entryNode, rv: q.routeVersion, alive: q.memberIds.filter((id) => U[id]?.alive).length })),
            units: U.filter((u) => !u.isPlayer).map((u) => {
              const ai = u.ai;
              return [
                u.id, u.team, Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0,
                ai ? ai.mode : '', ai ? (ai.visible ? 1 : 0) : 0, ai ? ai.squadId : -1,
                ai ? ai.role : '', ai ? ai.targetPoint : -1, ai ? ai.entryNode : -1,
                ai ? Math.round(ai.pathIdx) : 0, ai ? ai.path.length : 0,
              ];
            }),
          });
        }
      }
      const stats = { ...g.aiCtx.stats };
      const squadsFinal = liveSquads.map((s) => ({ id: s.id, team: s.team, lane: s.lane, task: s.task, targetPoint: s.targetPoint, entryNode: s.entryNode, approachKey: s.approachKey, routeSwitches: s.routeSwitches, routeVersion: s.routeVersion }));
      return {
        seed, swap, seconds, mapId: w.mapId, teamSize: w.teamSize,
        initialSquads, initialUnits: unitMeta, samples, events, stats, squadsFinal,
        initialRouteScores: g.debugSnapshot().squadLogs?.routeScores ?? [],
        worldPts: w.points.map((p) => ({ id: p.id, x: p.x, z: p.z })),
        finalTickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
        finalOwners: g.pointOwner.slice(),
        firstContactT, firstCoverT, firstShotT,
        cellVisits: Object.fromEntries(Object.entries(cellVisit).map(([k, v]) => [k, v.size])),
        cellSimul,
      };
    }, { seconds: SECONDS, seed, swap }).catch(async (e) => {
      // `w.navNodes` 不在 __wobble 上：由页面内 NAV 定义改为从 squads/路径读取；此处只回传错误
      return { error: String(e) };
    });
    if (data.error) console.error('EVAL ERROR', seed, swap, data.error);
    const name = `seed-${seed}-swap-${swap}`;
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify(data));
    runs.push({ name, seed, swap, errors, data });
    console.log(`run ${name}: samples=${data.samples?.length || 0} contacts=${data.events?.contacts?.length || 0} deaths=${data.events?.deaths?.length || 0} flips=${data.events?.flips?.length || 0}`);
    await page.close();
  }
}

await browser.close();
srv.srv.close();

// 汇总 + 可视化
const okRuns = runs.filter((r) => r.data && !r.data.error);
const summary = { dist: path.relative(ROOT, DIST).replace(/\\/g, '/'), seconds: SECONDS, seeds: SEEDS, swaps: SWAPS, runs: [] };
for (const r of okRuns) {
  const d = r.data;
  const flips = d.events.flips.map((f) => ({ ...f, t: Math.round(f.t * 10) / 10 }));
  const contactsByTeam = [0, 0];
  for (const c of d.events.contacts) contactsByTeam[c.team]++;
  const squadsByTeam = [0, 0];
  for (const s of d.initialSquads) squadsByTeam[s.team]++;
  summary.runs.push({
    name: r.name, seed: r.seed, swap: r.swap, errors: r.errors.length,
    finalTickets: d.finalTickets, finalOwners: d.finalOwners,
    flips, firstContactT: d.firstContactT, firstCoverT: d.firstCoverT, firstShotT: d.firstShotT,
    firstContactGap: d.firstContactT >= 0 && d.firstCoverT >= 0 ? Math.round((d.firstCoverT - d.firstContactT) * 10) / 10 : null,
    initialSquads: d.initialSquads, stats: d.stats,
    deathsByTeam: [0, 1].map((t) => d.events.deaths.filter((e) => e.team === t).length),
    contactsByTeam, topCells: Object.entries(d.cellVisits || {}).sort((a, b) => b[1] - a[1]).slice(0, 16),
    topSimul: Object.entries(d.cellSimul || {}).sort((a, b) => b[1] - a[1]).slice(0, 12),
  });
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify(summary, null, 2));

// SVG trajectory maps (opening 0-25s and full match)
function project(x, z, W, H) {
  const minX = -250, maxX = 250, minZ = -160, maxZ = 160;
  const s = Math.min((W - 40) / (maxX - minX), (H - 40) / (maxZ - minZ));
  return [W / 2 + (x - (minX + maxX) / 2) * s, H / 2 + (z - (minZ + maxZ) / 2) * s];
}
function drawSvg(file, data, maxT) {
  const W = 1400, H = 920;
  const pts = data.worldPts || [{ id: 'A', x: -148, z: 31 }, { id: 'B', x: -52, z: -82 }, { id: 'C', x: -24, z: -8 }, { id: 'D', x: 45, z: 83 }, { id: 'E', x: 150, z: -24 }];
  const lines = [];
  lines.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="100%" height="100%" fill="#0a1422"/>`);
  for (const [x, z] of [[-148, 31], [-52, -82], [-24, -8], [45, 83], [150, -24]]) {
    const [px, py] = project(x, z, W, H);
    lines.push(`<circle cx="${px}" cy="${py}" r="19" fill="none" stroke="#ffd23f" stroke-opacity="0.35"/>`);
  }
  const byUnit = new Map();
  for (const smp of data.samples) {
    if (smp.t > maxT) break;
    for (const u of smp.units) {
      const id = u[0], team = u[1], x = u[2], z = u[3], alive = u[4], mode = u[5];
      if (!byUnit.has(id)) byUnit.set(id, { team, pts: [] });
      const arr = byUnit.get(id).pts;
      if (!alive) { arr.push(null); continue; }
      arr.push([smp.t, x, z, mode]);
    }
  }
  for (const [id, rec] of byUnit) {
    const col = rec.team === 0 ? '#5da4ff' : '#ff685c';
    let seg = [];
    const flush = () => {
      if (seg.length > 1) lines.push(`<polyline fill="none" stroke="${col}" stroke-opacity="0.34" stroke-width="1.4" points="${seg.map((p) => p.join(',')).join(' ')}"/>`);
      seg = [];
    };
    for (const p of rec.pts) { if (!p) flush(); else { const [px, py] = project(p[1], p[2], W, H); seg.push([px.toFixed(1), py.toFixed(1)]); } }
    flush();
  }
  for (const p of pts) {
    const [px, py] = project(p.x, p.z, W, H);
    lines.push(`<circle cx="${px}" cy="${py}" r="8" fill="#ffd23f"/><text x="${px + 12}" y="${py + 5}" fill="#fff" font-size="16" font-weight="700">${p.id}</text>`);
  }
  // flip markers
  for (const f of data.events.flips) {
    if (f.t > maxT) continue;
    const p = pts[f.point]; const [px, py] = project(p.x, p.z, W, H);
    lines.push(`<circle cx="${px}" cy="${py}" r="28" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="4 3"/><text x="${px + 30}" y="${py - 10}" fill="#fff" font-size="12">t=${f.t.toFixed(1)} → ${f.to}</text>`);
  }
  lines.push(`<text x="24" y="34" fill="#dce8ff" font-size="20" font-weight="800">WOBBLE-003A 基线 · seed ${data.seed} · swap ${data.swap} · 0-${maxT}s</text><text x="24" y="58" fill="#7f96b8" font-size="13">蓝/红线=AI 实际行军（0.2s 采样；阵亡断开）；黄点=据点；虚线圈=据点归属变化</text>`);
  lines.push('</svg>');
  fs.writeFileSync(file, lines.join('\n'));
}
for (const r of okRuns) {
  drawSvg(path.join(OUT, `${r.name}-opening.svg`), r.data, 25);
  drawSvg(path.join(OUT, `${r.name}-full.svg`), r.data, SECONDS);
}
console.log('baseline done', OUT, 'runs', okRuns.length, 'errors', runs.reduce((n, r) => n + r.errors.length, 0));