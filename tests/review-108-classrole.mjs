// WOBBLE-108：兵种岗位验证 + 蓝方偏差复核（玩家不传送到固定西侧坐标，避免把红方 AI 引去追无敌玩家）
// 6 局：断岭 16v16 默认策略，种子 42/777/160 × swap 0/1，150s
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const OUT = path.resolve('shots/review-108');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
const runs = [];
for (const seed of [42, 777, 160]) for (const swap of [0, 1]) {
  await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${seed}&class=assault${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(40);
  await page.evaluate(() => { try { window.__wobble.pause(); } catch {} });
  await page.waitForTimeout(30);
  const r = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    w.god(true); // 不再传送到固定西侧坐标：玩家留在己方出生点，避免把一侧 AI 引去追无敌玩家
    const pts = w.points.map((p) => ({ x: p.x, z: p.z }));
    const sim = w.sim(150, 1);
    const S = sim.samples || [];
    const classes = ['assault', 'medic', 'support', 'scout', 'engineer'];
    const clsTime = {}; const clsIn = {};
    for (const c of classes) { clsTime[c] = 0; clsIn[c] = 0; }
    let samples = 0, over3 = 0;
    for (const s of S) {
      samples++;
      for (const team of [0, 1]) { const cnt = {}; for (const q of s.squads || []) if (q.team === team && q.task !== 'guard') cnt[q.target] = (cnt[q.target] || 0) + 1; if (Object.values(cnt).some((v) => v >= 3)) over3++; }
      for (const u of s.units || []) {
        if (u[4] !== 1) continue; // 只统计存活 AI 士兵
        const cls = u[5] || 'assault';
        if (clsTime[cls] === undefined) { clsTime[cls] = 0; clsIn[cls] = 0; }
        clsTime[cls]++;
        let dmin = 1e9;
        for (const p of pts) { const d = Math.hypot(u[2] - p.x, u[3] - p.z); if (d < dmin) dmin = d; }
        if (dmin < 15) clsIn[cls]++;
      }
    }
    const last = S[S.length - 1] || {};
    // 角色分布（按兵种）
    const roles = {};
    for (const u of g.units) if (!u.isPlayer && u.ai && u.alive) { const k = u.cls + ':' + u.ai.role; roles[k] = (roles[k] || 0) + 1; }
    const st = g.aiCtx?.stats || {};
    return {
      owners: last.owners, tickets: last.tickets,
      inRingPct: Object.fromEntries(classes.map((c) => [c, clsTime[c] ? Math.round((clsIn[c] / clsTime[c]) * 1000) / 10 : null])),
      unitSamples: Object.fromEntries(classes.map((c) => [c, clsTime[c]])),
      over3Pct: Math.round((over3 / (samples * 2)) * 1000) / 10,
      roles,
      aiRevives: g.aiRevives ?? 0, playerRevives: g.playerRevives ?? 0,
      beacons: (g.beacons || []).length, ammoBoxes: (g.ammoBoxes || []).length,
      spotActive: g.units.filter((u) => !u.isPlayer && (u.spotT ?? 0) > 0).length,
      attackTimeouts: st.attackTimeouts ?? 0, wipes: st.wipeRedistributions ?? 0,
      routeFail: (sim.routeFailLog || []).length, stuck: (sim.stuckLog || []).length,
    };
  });
  runs.push({ seed, swap, ...r });
  console.log(`seed=${seed} swap=${swap} owners=${JSON.stringify(r.owners)} tk=${JSON.stringify(r.tickets)} inRing=${JSON.stringify(r.inRingPct)} over3=${r.over3Pct}% revives=${r.aiRevives} beacons=${r.beacons} boxes=${r.ammoBoxes} spot=${r.spotActive} rf=${r.routeFail}`);
}
const avg = (f) => Math.round((runs.reduce((s, r) => s + f(r), 0) / runs.length) * 10) / 10;
const summary = {
  n: runs.length,
  inRingPctAvg: Object.fromEntries(['assault', 'medic', 'support', 'scout'].map((c) => [c, Math.round((runs.reduce((s, r) => s + (r.inRingPct[c] ?? 0), 0) / runs.length) * 10) / 10])),
  aiRevivesAvg: avg((r) => r.aiRevives), beaconsAvg: avg((r) => r.beacons), boxesAvg: avg((r) => r.ammoBoxes),
  blueWinsSwap0: runs.filter((r) => r.swap === 0 && r.tickets[0] > r.tickets[1]).length,
  blueWinsSwap1: runs.filter((r) => r.swap === 1 && r.tickets[0] > r.tickets[1]).length,
  routeFail: avg((r) => r.routeFail),
};
fs.writeFileSync(path.join(OUT, 'classrole.json'), JSON.stringify({ summary, runs, errors }, null, 2));
console.log('SUMMARY', JSON.stringify(summary), 'errors=' + errors.length);
await browser.close();
srv.srv.close();