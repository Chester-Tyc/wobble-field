// WOBBLE-106 诊断：断岭边境「红方劣势 → 全员挤 C 桥对射」验证
// 场景：开局后强制蓝占 A/B/C/D、红仅保 E（红方劣势），60~120s 采样：红方各小队目标/任务、红方活人在各点附近分布、阵亡位置
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const OUT = path.resolve('shots/review-106');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));

async function run(seed, swap) {
  await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${seed}&class=assault${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(700);
  return page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    w.god(true);
    w.teleport(-150, 60, 0);
    // 红方劣势：蓝占 A/B/C/D，红仅 E
    w.forceControl(0, 1); w.forceControl(1, 1); w.forceControl(2, 1); w.forceControl(3, 1); w.forceControl(4, -1);
    w.sim(2, 1);
    const pts = w.points.map((p) => ({ id: p.id, x: p.x, z: p.z }));
    const sim = w.sim(120, 1);
    const S = sim.samples || [];
    const RED = 1, BLUE = 0;
    const redTargetCount = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    const redTaskCount = {};
    const redSquadsPerTargetHist = {};
    const near = { red: { A: 0, B: 0, C: 0, D: 0, E: 0, other: 0 }, blue: { A: 0, B: 0, C: 0, D: 0, E: 0, other: 0 } };
    const tot = { red: 0, blue: 0 };
    const targetTimeline = [];
    const redAliveSeries = [];
    for (const s of S) {
      const rsq = (s.squads || []).filter((q) => q.team === RED);
      const tgtSet = {};
      for (const q of rsq) {
        redTargetCount[q.target] = (redTargetCount[q.target] || 0) + 1;
        redTaskCount[q.task] = (redTaskCount[q.task] || 0) + 1;
        tgtSet[q.target] = (tgtSet[q.target] || 0) + 1;
      }
      const key = Object.keys(tgtSet).sort().map((k) => `${k}x${tgtSet[k]}`).join('+') || 'none';
      redSquadsPerTargetHist[key] = (redSquadsPerTargetHist[key] || 0) + 1;
      if (Math.round(s.t) % 10 === 0) targetTimeline.push({ t: s.t, owners: s.owners, redSquads: rsq.map((q) => `${q.task}->${'ABCDE'[q.target] ?? '?'}`) });
      for (const u of s.units || []) {
        if (!u[4]) continue;
        const side = u[1] === RED ? 'red' : 'blue';
        tot[side]++;
        let best = 'other', bd = 42;
        for (let i = 0; i < pts.length; i++) {
          const d = Math.hypot(u[2] - pts[i].x, u[3] - pts[i].z);
          if (d < bd) { bd = d; best = pts[i].id; }
        }
        near[side][best]++;
      }
      if (Math.round(s.t) % 10 === 0) {
        const alive = (s.units || []).filter((u) => u[4] && u[1] === RED);
        let cNear = 0;
        for (const u of alive) if (Math.hypot(u[2] - pts[2].x, u[3] - pts[2].z) < 45) cNear++;
        redAliveSeries.push({ t: s.t, alive: alive.length, nearC: cNear });
      }
    }
    // 阵亡位置（aiCtx.deathLog 若有）
    const dl = (g.aiCtx && g.aiCtx.deathLog) || [];
    const deaths = { red: { A: 0, B: 0, C: 0, D: 0, E: 0, other: 0 }, blue: { A: 0, B: 0, C: 0, D: 0, E: 0, other: 0 } };
    for (const d of dl) {
      const side = d.team === RED ? 'red' : 'blue';
      let best = 'other', bd = 42;
      for (let i = 0; i < pts.length; i++) { const dd = Math.hypot(d.x - pts[i].x, d.z - pts[i].z); if (dd < bd) { bd = dd; best = pts[i].id; } }
      deaths[side][best]++;
    }
    const pct = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Math.round(v * 10) / 10]));
    const nearPct = { red: {}, blue: {} };
    for (const side of ['red', 'blue']) for (const k of Object.keys(near[side])) nearPct[side][k] = Math.round((near[side][k] / Math.max(1, tot[side])) * 1000) / 10;
    const last = S[S.length - 1] || {};
    return {
      points: pts, simLen: sim.duration,
      finalOwners: last.owners, tickets: last.tickets,
      redSquadTargetSharePct: pct(redTargetCount), redTaskSharePct: pct(redTaskCount),
      redSquadsPerTargetHist, nearPct, deaths, targetTimeline, redAliveSeries,
      routeFail: (sim.routeFailLog || []).length, stuck: (sim.stuckLog || []).length,
    };
  });
}

const runs = [];
for (const [seed, swap] of [[42, 0], [777, 0], [160, 0]]) {
  const r = await run(seed, swap);
  runs.push({ seed, swap, ...r });
  console.log(`seed=${seed} owners=${JSON.stringify(r.finalOwners)} tickets=${JSON.stringify(r.tickets)} redTargets=${JSON.stringify(r.redSquadTargetSharePct)} redTasks=${JSON.stringify(r.redTaskSharePct)} nearRed=${JSON.stringify(r.nearPct.red)} nearBlue=${JSON.stringify(r.nearPct.blue)}`);
  console.log('  redDeaths=' + JSON.stringify(r.deaths.red) + ' blueDeaths=' + JSON.stringify(r.deaths.blue));
  console.log('  hist=' + JSON.stringify(r.redSquadsPerTargetHist));
  console.log('  timeline=' + JSON.stringify(r.targetTimeline.slice(0, 8)));
}
fs.writeFileSync(path.join(OUT, 'ridge-strategy.json'), JSON.stringify({ runs, errors }, null, 2));
await browser.close();
srv.srv.close();