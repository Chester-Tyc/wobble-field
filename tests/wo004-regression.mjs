// WOBBLE-004 旧图/12v12/寻路/掩体基础回归（非冻结旧数值，只看功能仍可用）。
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const OUT = path.resolve('shots/ridge-004a/regression-extra.json');
const srv = await startStatic(DIST_NEW);
const browser = await launchBrowser();
function seed(seed) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
async function runCase(label, url, seconds) {
  const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e))); page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript(seed, 777);
  await page.goto(`${srv.url}/${url}`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  const res = await page.evaluate(({ seconds }) => {
    const w = window.__wobble, g = w.game;
    let a = 777 >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    const dt = 1 / 30, steps = Math.round(seconds / dt);
    for (let i = 0; i < steps; i++) g.updateSim(dt, g.time);
    const info = w.world();
    const pts = w.points;
    const pathTests = [];
    for (const p of pts) {
      const from = g.mapId === 'ridge' && p.id === 'C' ? [[-127, 19], [45, 82], [-220, 31]] : [[-180, 30], [180, -30]];
      for (const [x, z] of from) {
        const q = w.path(x, z, pts.indexOf(p));
        pathTests.push({ point: p.id, from: [x, z], n: q.length, end: q.length ? [Math.round(q[q.length - 1].x), Math.round(q[q.length - 1].z)] : null });
      }
    }
    return {
      mapId: g.mapId, teamSize: g.teamSize, simulated: seconds, tickets: g.tickets.map((v) => Math.round(v)), owners: g.pointOwner.slice(),
      alive: g.units.filter((u) => u.alive).length, squads: g.aiCtx.squads?.length ?? 0,
      stats: g.aiCtx.stats,
      navNodes: info.navNodes, navEdges: info.navEdges, navInvalid: info.navInvalid?.length ?? info.navInvalid,
      pathTests,
    };
  }, { seconds });
  await page.close();
  const badPaths = res.pathTests.filter((p) => p.n === 0);
  return { label, errors, ...res, badPaths: badPaths.length, pass: errors.length === 0 && res.alive > 0 && badPaths.length === 0 && res.squads > 0 && res.stats.coverEntries > 0 && res.stats.routeFails === 0 };
}
const valley = await runCase('valley_12v12_60s', '?map=valley&size=12&nolock=1', 60);
const ridge12 = await runCase('ridge_12v12_60s', '?map=ridge&size=12&nolock=1', 60);
await browser.close(); srv.srv.close();
const result = { cases: [valley, ridge12], pass: valley.pass && ridge12.pass };
fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log('WOBBLE-004 extra regression PASS=', result.pass);
for (const r of result.cases) console.log(r.label, 'pass=', r.pass, 'errors=', r.errors.length, 'alive=', r.alive, 'squads=', r.squads, 'badPaths=', r.badPaths, 'coverEntries=', r.stats.coverEntries, 'stuck=', r.stats.stuckEvents, 'routeFails=', r.stats.routeFails, 'tickets=', r.tickets.join('/'));