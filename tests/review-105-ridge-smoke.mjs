// WOBBLE-029：断岭边境回归冒烟（新枪模/医疗兵改动不影响主图）
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=42&class=medic`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__wobble);
await page.click('#btn-start'); await page.waitForTimeout(800);
const r = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; w.god(true); w.teleport(-170, 30, 0);
  const sim = w.sim(40, 1);
  const S = sim.samples || []; const last = S[S.length - 1] || {};
  // 玩家医疗兵拉人回归
  const mates = g.units.filter((u) => u.team === 0 && !u.isPlayer && u.alive);
  let medic = null;
  if (mates.length) {
    const v = mates[mates.length - 1]; w.teleport(v.pos.x + 2.1, v.pos.z, 0); w.sim(0.1);
    g.killUnit(v, null, { headshot: false, cause: 'gun' });
    w.sim(0.1); const tgt = g.playerReviveTarget; const before = g.playerRevives ?? 0;
    w.setHoldInteract(true); w.sim(1.4); w.setHoldInteract(false);
    medic = { tgt, alive: v.alive, revives: (g.playerRevives ?? 0) - before };
  }
  return { mapId: w.mapId, points: w.points.length, finalOwners: last.owners, tickets: last.tickets, simLen: sim.duration, vmKind: g.playerState.weapon, medic };
});
await page.evaluate(() => { const w = window.__wobble; w.teleport(-166, 26, 1.2); w.look(1.2, -0.03); });
await page.waitForTimeout(500);
await page.screenshot({ path: path.resolve('shots/review-105/ridge-regression.png') });
console.log(JSON.stringify(r), 'errors=' + errors.length, errors.slice(0, 2).join(' | '));
await browser.close(); srv.srv.close();
