// WOBBLE-029：玩具边境 5 点（A 蓝 / E 红 / B·C·D 中立）多局对局平衡验证
// 每局 180s，12v12 六种子双向 + 16v16 两种子双向；输出每点归属秒数、票数、E 点被攻击情况
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-105');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));

const jobs = [];
for (const seed of [42, 777, 160, 161, 240, 241]) for (const swap of [0, 1]) jobs.push({ size: 12, seed, swap });
for (const seed of [42, 777]) for (const swap of [0, 1]) jobs.push({ size: 16, seed, swap });

const COORDS = { A: [-112, -6], B: [-18, -86], C: [0, 0], D: [116, 8], E: [48, 88] };
const rows = [];
for (const job of jobs) {
  const url = `${srv.url}/?map=valley&size=${job.size}&nolock=1&adaptive=0&seed=${job.seed}&class=assault${job.swap ? '&swap=1' : ''}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(700);
  const r = await page.evaluate((COORDS) => {
    const w = window.__wobble, g = w.game;
    w.god(true);
    w.teleport(-150, 40, 0); // 玩家站在南侧外环边，不参与占点
    const sim = w.sim(180, 1);
    const S = sim.samples || [];
    const pts = w.points.map((p) => p.id);
    const hold = { 0: {}, 1: {} };
    for (const id of pts) { hold[0][id] = 0; hold[1][id] = 0; }
    const firstCap = {}; // team-id -> t
    const visits = {}; // team-id -> 最早到场 t（12m 内）
    const homeLost = { 0: null, 1: null };
    for (const s of S) {
      for (let i = 0; i < pts.length; i++) {
        const o = s.owners[i];
        if (o === 0 || o === 1) { hold[o][pts[i]] += 1; if (firstCap[o + pts[i]] === undefined) firstCap[o + pts[i]] = s.t; }
      }
      const units = s.units || [];
      for (const [id, [x, z]] of Object.entries(COORDS)) {
        for (const team of [0, 1]) {
          if (visits[team + id] === undefined && units.some((u) => u[1] === team && u[4] && Math.hypot(u[2] - x, u[3] - z) < 14)) visits[team + id] = s.t;
        }
      }
    }
    const last = S[S.length - 1] || {};
    // 每方最初控制点（A 蓝、E 红）
    const startBlue = 0, startRed = 1;
    for (const s of S) {
      if (startBlue !== null && s.owners[0] !== 0 && S.indexOf(s) > 30) { /* keep */ }
    }
    return {
      owners0: S[0]?.owners, finalOwners: last.owners, tickets0: S[0]?.tickets, tickets: last.tickets,
      hold, firstCap, visits, simLen: sim.duration,
      stuck: (sim.stuckLog || []).length, routeFail: (sim.routeFailLog || []).length,
      finalTime: S.length,
    };
  }, COORDS);
  rows.push({ ...job, ...r });
  console.log(`size=${job.size} seed=${job.seed} swap=${job.swap} owners=${JSON.stringify(r.finalOwners)} tickets=${JSON.stringify(r.tickets)} hold=${JSON.stringify(r.hold)} routeFail=${r.routeFail}`);
}

// 汇总
const sum = { blue: { pts: {}, tickets: 0 }, red: { pts: {}, tickets: 0 }, n: rows.length, routeFail: 0, stuck: 0 };
for (const r of rows) {
  for (const id of Object.keys(COORDS)) { sum.blue.pts[id] = (sum.blue.pts[id] || 0) + r.hold[0][id]; sum.red.pts[id] = (sum.red.pts[id] || 0) + r.hold[1][id]; }
  sum.blue.tickets += r.tickets?.[0] ?? 0; sum.red.tickets += r.tickets?.[1] ?? 0;
  sum.routeFail += r.routeFail; sum.stuck += r.stuck;
}
const avg = (v) => Math.round((v / sum.n) * 10) / 10;
const summary = {
  games: sum.n,
  avgTickets: { blue: avg(sum.blue.tickets), red: avg(sum.red.tickets) },
  avgHoldSec: {
    blue: Object.fromEntries(Object.entries(sum.blue.pts).map(([k, v]) => [k, avg(v)])),
    red: Object.fromEntries(Object.entries(sum.red.pts).map(([k, v]) => [k, avg(v)])),
  },
  routeFail: sum.routeFail, stuck: sum.stuck,
  eVisitedByBlue: rows.filter((r) => r.visits[0 + 'E'] !== undefined).length,
  eVisitedByRed: rows.filter((r) => r.visits[1 + 'E'] !== undefined).length,
  eCapturedByBlue: rows.filter((r) => r.firstCap[0 + 'E'] !== undefined).length,
  eCapturedByRed: rows.filter((r) => r.firstCap[1 + 'E'] !== undefined).length,
  dCapturedByBlue: rows.filter((r) => r.firstCap[0 + 'D'] !== undefined).length,
  dCapturedByRed: rows.filter((r) => r.firstCap[1 + 'D'] !== undefined).length,
};
fs.writeFileSync(path.join(OUT, 'valley5-sim.json'), JSON.stringify({ summary, rows, errors }, null, 2));
console.log('SUMMARY', JSON.stringify(summary));
await browser.close();
srv.srv.close();