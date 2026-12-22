import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(url + '/?map=ridge&size=24', { waitUntil: 'load' });
await page.waitForTimeout(700);
const r = await page.evaluate(() => {
  const w = window.__wobble; const g = w.game;
  w.start(); g.paused = true; g.state = 'playing'; w.god(true);
  const out = [];
  for (let s = 0; s < 30 * 6; s++) g.updateSim(1 / 30, g.time);
  for (const sq of g.aiCtx.squads.slice(0, 2)) {
    out.push({ name: sq.name, task: sq.task, lane: sq.lane, target: sq.targetPoint, entry: sq.entryNode, route: sq.route.map((p) => [Math.round(p.x), Math.round(p.z)]), routeVersion: sq.routeVersion, startDelay: sq.startDelay });
  }
  const u = g.units[1];
  out.push({ unit: u.id, x: Math.round(u.pos.x), z: Math.round(u.pos.z), path: (u.ai.path || []).map((p) => [Math.round(p.x), Math.round(p.z)]), pi: u.ai.pathIdx, squadId: u.ai.squadId, role: u.ai.role, mode: u.ai.mode });
  // trace blue vanguard centroid every 2s
  const trace = [];
  for (let k = 0; k < 15; k++) {
    for (let s = 0; s < 60; s++) g.updateSim(1 / 30, g.time);
    const us = g.units.filter((q) => q.alive && !q.isPlayer && q.team === 0 && q.ai.squadId === 0);
    trace.push({ t: Math.round(g.time), n: us.length, x: us.length ? Math.round(us.reduce((a, b) => a + b.pos.x, 0) / us.length) : null, z: us.length ? Math.round(us.reduce((a, b) => a + b.pos.z, 0) / us.length) : null });
  }
  return { out, trace };
});
console.log(JSON.stringify(r));
await browser.close(); srv.close();