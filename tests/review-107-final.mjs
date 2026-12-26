// WOBBLE-107：默认构建（p2 固化）最终验证：默认策略值、导航审计、路网、断岭自然局/劣势局冒烟、玩具边境回归
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const OUT = path.resolve('shots/review-107');
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
const res = {};

async function boot(url) {
  await page.goto(`${srv.url}/${url}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(40);
  await page.evaluate(() => { try { window.__wobble.pause(); } catch {} });
  await page.waitForTimeout(30);
}

// 1) 断岭：默认策略 + 导航审计 + 路线
await boot('?map=ridge&size=16&nolock=1&adaptive=0&seed=42&class=assault');
res.data = await page.evaluate(() => {
  const w = window.__wobble;
  const names = ['A', 'B', 'C', 'D', 'E'];
  const stat = (x, z) => Object.fromEntries(names.map((id, i) => {
    const r = w.path(x, z, i) || [];
    let len = 0, minC = 1e9;
    for (let k = 0; k < r.length; k++) { if (k) len += Math.hypot(r[k].x - r[k - 1].x, r[k].z - r[k - 1].z); minC = Math.min(minC, Math.hypot(r[k].x + 7, r[k].z + 5)); }
    return [id, { len: Math.round(len), minC: Math.round(minC) }];
  }));
  return { policy: w.aiStrategy(), presets: w.aiPresets(), navAudit: (w.navAudit() || []).length, red: stat(161, -18), blue: stat(-161, 19) };
});

// 2) 断岭自然局（默认策略，150s）
res.ridgeNatural = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; w.god(true); w.teleport(-150, 60, 0);
  const sim = w.sim(150, 1); const S = sim.samples || []; const last = S[S.length - 1] || {};
  const st = g.aiCtx?.stats || {};
  let over3 = 0, samples = 0;
  for (const s of S) {
    samples++;
    for (const team of [0, 1]) { const cnt = {}; for (const q of s.squads || []) if (q.team === team && q.task !== 'guard') cnt[q.target] = (cnt[q.target] || 0) + 1; if (Object.values(cnt).some((v) => v >= 3)) over3++; }
  }
  return { owners: last.owners, tickets: last.tickets, over3Pct: Math.round((over3 / (samples * 2)) * 1000) / 10, timeouts: st.attackTimeouts ?? 0, wipes: st.wipeRedistributions ?? 0, routeFail: (sim.routeFailLog || []).length, stuck: (sim.stuckLog || []).length };
});
await page.evaluate(() => { const w = window.__wobble; w.teleport(-120, 8, 1.1); w.look(1.1, -0.04); });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, 'shot-ridge-a-town.png') });

// 3) 断岭劣势局（蓝占 A/B/C/D，红仅 E，150s）
await boot('?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault');
res.ridgeComeback = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; w.god(true); w.teleport(-150, 60, 0);
  w.forceControl(0, 1); w.forceControl(1, 1); w.forceControl(2, 1); w.forceControl(3, 1); w.forceControl(4, -1);
  w.sim(2, 1);
  const sim = w.sim(150, 1); const S = sim.samples || []; const last = S[S.length - 1] || {};
  let recT = null, reach2 = null;
  for (const s of S) { const own1 = s.owners.filter((o) => o === 1).length; if (reach2 === null && own1 >= 2) reach2 = s.t; if (recT === null && own1 >= 3) recT = s.t; }
  const st = g.aiCtx?.stats || {};
  return { owners: last.owners, tickets: last.tickets, redReach2T: reach2, redRecover3T: recT, timeouts: st.attackTimeouts ?? 0, wipes: st.wipeRedistributions ?? 0, routeFail: (sim.routeFailLog || []).length };
});

// 4) 玩具边境回归冒烟（80s）
await boot('?map=valley&size=12&nolock=1&adaptive=0&seed=42&class=medic');
res.valley = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; w.god(true); w.teleport(-150, -28, 0);
  const sim = w.sim(80, 1); const S = sim.samples || []; const last = S[S.length - 1] || {};
  return { points: w.points.length, owners: last.owners, tickets: last.tickets, routeFail: (sim.routeFailLog || []).length, errorsState: g.state };
});

res.errors = errors;
fs.writeFileSync(path.join(OUT, 'final-smoke.json'), JSON.stringify(res, null, 2));
console.log(JSON.stringify(res, null, 1));
await browser.close();
srv.srv.close();