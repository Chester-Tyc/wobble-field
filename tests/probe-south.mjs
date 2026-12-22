import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(url + '/?map=ridge&size=24', { waitUntil: 'load' });
await page.waitForTimeout(700);
for (const seed of [101, 202]) {
  const r = await page.evaluate((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = window.__wobble; const g = w.game;
    w.start(); g.paused = true; g.state = 'playing'; g.pointerLocked = false; w.god(true);
    const out = [];
    const names = ['蓝北坡', '蓝南渠', '红北坡', '红南渠'];
    for (let s = 1; s <= 30 * 90; s++) {
      g.updateSim(1 / 30, g.time);
      if (s % 150 === 0) {
        const snap = {};
        for (const sq of g.aiCtx.squads) {
          if (!names.some((n) => sq.name.includes(n.slice(1)))) continue;
          const us = sq.memberIds.map((id) => g.units[id]).filter((u) => u.alive);
          snap[sq.name] = { task: sq.task, tp: sq.targetPoint, alive: us.length, pos: us.slice(0, 2).map((u) => [Math.round(u.pos.x), Math.round(u.pos.z), Math.round(u.health), u.ai.mode, u.ai.role]) };
        }
        out.push({ t: Math.round(g.time), snap });
      }
    }
    return { out, stats: g.aiCtx.stats, stuck: (g.aiCtx.stuckLog ?? []).length };
  }, seed);
  console.log('seed', seed, 'stats', JSON.stringify(r.stats), 'stuck', r.stuck);
  for (const o of r.out) console.log(o.t, JSON.stringify(o.snap));
}
await browser.close(); srv.close();