// WOBBLE-104（028）：东西出生侧差异 + 寻路失败明细调查
// 每局：16v16 六种子双向（12 局）+ 24v24 2 种子双向（4 局），180s sim，玩家无敌不操作；按「东西侧」与「阵营/人数」分别汇总
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-104');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));

const jobs = [];
for (const seed of [42, 777, 160, 161, 240, 241]) for (const swap of [0, 1]) jobs.push({ size: 16, seed, swap });
for (const seed of [42, 777]) for (const swap of [0, 1]) jobs.push({ size: 24, seed, swap });

const runs = [];
for (const job of jobs) {
  const url = `${srv.url}/?map=ridge&size=${job.size}&nolock=1&adaptive=0&seed=${job.seed}&class=assault${job.swap ? '&swap=1' : ''}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    w.god(true);
    const simOut = w.sim(180, 1);
    const S = simOut.samples || [];
    const coords = { A: [-109, 12], B: [-22, -65], C: [-7, -5], D: [21, 70], E: [110, -12] };
    const first = {}; // side-team -> {B,D,C,A,E}
    const arrived = {};
    const firstMaj = {}; // team -> t
    const held = {}; // team -> point-seconds
    const firstAnyAlive = S[0]?.units?.length ? S[0].units.filter((u) => u[1] === 0 && u[4]).length : 0;
    const aliveAt = {};
    let lastT = 0;
    const sides = { 0: 'W', 1: 'E' }; // 注意：以下按“阵营 team”记，再在外面按 swap 映射到东西
    for (const team of [0, 1]) { first[team] = {}; arrived[team] = { B: 0, D: 0, C: 0, A: 0, E: 0 }; held[team] = { A: 0, B: 0, C: 0, D: 0, E: 0, total: 0 }; }
    for (const s of S) {
      for (const team of [0, 1]) {
        const us = (s.units || []).filter((u) => u[1] === team && u[4] === 1);
        for (const k of Object.keys(coords)) {
          if (first[team][k] === undefined) {
            const [cx, cz] = coords[k];
            const near = us.filter((u) => Math.hypot(u[2] - cx, u[3] - cz) < 12).length;
            if (near > 0) { first[team][k] = s.t; arrived[team][k] = near; }
          }
        }
        let own = 0;
        for (let i = 0; i < 5; i++) if (s.owners[i] === team) { own++; held[team]['ABCDE'[i]] += 1; held[team].total += 1; }
        if (own >= 3 && firstMaj[team] === undefined) firstMaj[team] = s.t;
      }
      lastT = s.t;
    }
    const dl = g.aiCtx.deathLog || [];
    const bucket = { 0: { A: 0, B: 0, C: 0, D: 0, E: 0, field: 0 }, 1: { A: 0, B: 0, C: 0, D: 0, E: 0, field: 0 } };
    for (const d of dl) {
      let best = 'field', bd = 35;
      for (const [k, [x, z]] of Object.entries(coords)) { const dd = Math.hypot(d.x - x, d.z - z); if (dd < bd) { bd = dd; best = k; } }
      bucket[d.team][best]++;
    }
    const last = S[S.length - 1];
    return {
      first, held, firstMaj, deaths: dl.length, bucket,
      finalTickets: last?.tickets ?? null, finalOwners: last?.owners ?? null,
      routeFails: simOut.stats?.routeFails ?? 0, entrySwitches: simOut.stats?.entrySwitches ?? 0,
      stuck: (simOut.stuckLog || []).length,
      routeFailLog: simOut.routeFailLog || [],
      dur: lastT,
    };
  });
  runs.push({ ...job, ...r });
  console.log(`${job.size}v${job.size} seed=${job.seed} swap=${job.swap} | tickets=${JSON.stringify(r.finalTickets)} owners=${JSON.stringify(r.finalOwners)} | first B: t0=${r.first[0].B} t1=${r.first[1].B} D: t0=${r.first[0].D} t1=${r.first[1].D} C: t0=${r.first[0].C} t1=${r.first[1].C} | held t0=${r.held[0].total} t1=${r.held[1].total} | maj t0=${r.firstMaj[0]} t1=${r.firstMaj[1]} | routeFails=${r.routeFails} (${[...new Set(r.routeFailLog.map((x) => x.where))].join(',')}) stuck=${r.stuck}`);
}
// 汇总：side（西 W = swap?team1:team0）/ 阵营（蓝 team0 vs 红 team1）
const agg = { side: {}, team: {} };
for (const sz of [16, 24]) {
  const rs = runs.filter((x) => x.size === sz);
  const sideWin = { W: 0, E: 0, tie: 0 }; const teamWin = { B: 0, R: 0, tie: 0 };
  let wTickets = 0, eTickets = 0, wHeld = 0, eHeld = 0, wMaj = 0, eMaj = 0, bT = 0, rT = 0, bHeld = 0, rHeld = 0;
  for (const x of rs) {
    const [b, r] = x.finalTickets || [0, 0];
    if (b > r) { teamWin.B++; } else if (r > b) teamWin.R++; else teamWin.tie++;
    const wTeam = x.swap ? 1 : 0, eTeam = 1 - wTeam;
    if (b > r) { const wLead = wTeam === 0; wLead ? sideWin.W++ : sideWin.E++; } else if (r > b) { const wLead = wTeam === 1; wLead ? sideWin.W++ : sideWin.E++; } else sideWin.tie++;
    wTickets += wTeam === 0 ? b : r; eTickets += wTeam === 0 ? r : b;
    wHeld += x.held[wTeam].total; eHeld += x.held[eTeam].total;
    if (x.firstMaj[wTeam] !== undefined) wMaj++; if (x.firstMaj[eTeam] !== undefined) eMaj++;
    bT += b; rT += r; bHeld += x.held[0].total; rHeld += x.held[1].total;
  }
  const n = rs.length;
  agg.side[sz] = { n, sideWin, westTickets: +(wTickets / n).toFixed(1), eastTickets: +(eTickets / n).toFixed(1), westHeld: +(wHeld / n).toFixed(1), eastHeld: +(eHeld / n).toFixed(1), westGotMajority: wMaj, eastGotMajority: eMaj };
  agg.team[sz] = { n, teamWin, blueTickets: +(bT / n).toFixed(1), redTickets: +(rT / n).toFixed(1), blueHeld: +(bHeld / n).toFixed(1), redHeld: +(rHeld / n).toFixed(1) };
}
fs.writeFileSync(path.join(OUT, 'side.json'), JSON.stringify({ generatedAt: new Date().toISOString(), runs, agg, errors }, null, 2));
console.log('AGG side:', JSON.stringify(agg.side));
console.log('AGG team:', JSON.stringify(agg.team));
console.log('errors:', errors.length);
await browser.close();
srv.srv.close();