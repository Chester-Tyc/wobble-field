// WOBBLE-006R smoke: boot new map, catch runtime errors, screenshot, inspect nav/world/cover
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-006r/smoke');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=777&adaptive=0`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.waitForTimeout(1200);
await page.screenshot({ path: path.join(OUT, 'lobby.png') });
const boot = await page.evaluate(() => {
  const w = window.__wobble; const g = w.game;
  g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
  try { g.playerState.view = 'fps'; } catch { /* */ }
  return { mapId: w.mapId, teamSize: w.teamSize, points: w.points, world: w.world(), navAudit: w.navAudit(), navNodes: w.navNodes().length, navEdges: w.navEdges().length, squads: w.squads().length };
});
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(OUT, 'fps-spawn.png') });
const state = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  return { snap: w.snapshot(), render: w.render(), aiStats: w.aiStats(), aiInfo: w.aiInfo(), player: { x: g.player.pos.x, y: g.player.pos.y, z: g.player.pos.z } };
});
await page.evaluate(() => { const w = window.__wobble; w.game.debugRunSim(12, 2, 1 / 30); });
const sim = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  return { snap: w.snapshot(), aiStats: w.aiStats(), aiInfo: w.aiInfo(), squads: w.squads().map((s) => ({ keys: Object.keys(s), team: s.team, si: s.squadIdx ?? s.idx, tp: s.targetPoint, entry: s.entryNode, anchor: [Math.round(s.anchorX), Math.round(s.anchorZ)], members: s.members })) };
});
fs.writeFileSync(path.join(OUT, 'smoke.json'), JSON.stringify({ errors, boot, state, sim }, null, 2));
console.log(JSON.stringify({ errors, boot: { mapId: boot.mapId, navAudit: boot.navAudit, navNodes: boot.navNodes, navEdges: boot.navEdges, world: boot.world }, stateSnap: state.snap, simStats: sim.aiStats, simInfo: sim.aiInfo, squads: sim.squads }, null, 2));
await browser.close(); srv.srv.close();