// WOBBLE-006R 回归：旧 valley 12v12、ridge 12v12、ridge 24v24、同种子重开一致
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist'); const OUT = path.resolve('shots/ridge-006r/regression.json');
const srv = await startStatic(DIST); const browser = await launchBrowser();
async function caseRun(query, sec = 30) {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/${query}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate((sec) => {
    const w = window.__wobble, g = w.game; g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    const run = g.debugRunSim(sec, 5, 1 / 30); const snap = w.snapshot();
    return { mapId: w.mapId, teamSize: w.teamSize, owners: snap.pointOwner, tickets: snap.tickets, alive: snap.aliveBlue + snap.aliveRed, squads: w.squads().length, stats: { coverEntries: run.stats.coverEntries, coverFails: run.stats.coverFails, routeFails: run.stats.routeFails, stuckEvents: run.stats.stuckEvents }, navAudit: w.navAudit().length };
  }, sec);
  const res2 = await page.evaluate((sec) => {
    const w = window.__wobble, g = w.game; g.restart(); g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    g.debugRunSim(sec, 5, 1 / 30); const snap = w.snapshot();
    return { owners: snap.pointOwner, tickets: snap.tickets, alive: snap.aliveBlue + snap.aliveRed };
  }, sec);
  await page.close();
  return { query, errors, ...res, restart: res2, restartSame: JSON.stringify(res.owners) === JSON.stringify(res2.owners) && JSON.stringify(res.tickets) === JSON.stringify(res2.tickets) && res.alive === res2.alive, pass: errors.length === 0 && res.alive > 0 && res.squads > 0 && res.stats.coverEntries > 0 && res.navAudit === 0 };
}
const cases = [];
cases.push(await caseRun('?map=valley&size=12&nolock=1&seed=42&adaptive=0', 60));
cases.push(await caseRun('?map=ridge&size=12&nolock=1&seed=42&adaptive=0'));
cases.push(await caseRun('?map=ridge&size=24&nolock=1&seed=42&adaptive=0'));
await browser.close(); srv.srv.close();
const result = { pass: cases.every((c) => c.pass), cases };
fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
for (const c of cases) console.log(c.query, 'pass', c.pass, 'errors', c.errors.length, 'owners', c.owners.join(','), 'tickets', c.tickets.join('/'), 'alive', c.alive, 'squads', c.squads, 'stats', JSON.stringify(c.stats), 'navAudit', c.navAudit, 'restartSame', c.restartSame);
console.log('PASS', result.pass, '->', OUT);