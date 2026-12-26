// WOBBLE-006R 结构审计：桥面分层/隔层占旗排除/出生点/旗点/支撑面
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-006r/audit.json');
const srv = await startStatic(DIST); const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&adaptive=0&seed=42`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const data = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, world = g.world;
  g.startGame(); g.debugGod(true);
  const pts = w.points;
  const C = { ...pts[2], levelY: pts[2].y, levelTol: 1.2 }; const D = pts[3];
  const H = (x, z) => { const b = w.bridge(x, z), gr = w.ground(x, z); return b !== null && b > gr ? b : gr; };
  const surf = (x, z) => w.bridge(x, z) ?? w.ground(x, z);
  // 1) 桥面/桥下/支撑
  const bridgeProbe = {
    westEnd: { x: -22, z: -12.4, bridge: w.bridge(-22, -12.4), ground: w.ground(-22, -12.4), supportFeetDeck: world.support(-22, -12.4, 7.4) },
    mid: { x: 0, z: -10, bridge: w.bridge(0, -10), ground: w.ground(0, -10), supportFeetDeck: world.support(0, -10, 7.8), supportFeetUnder: world.support(0, -10, 2.0) },
    eastEnd: { x: 22, z: -7.6, bridge: w.bridge(22, -7.6), ground: w.ground(22, -7.6), supportFeetDeck: world.support(22, -7.6, 7.5) },
    channel: { x: 0, z: 2, bridge: w.bridge(0, 2), ground: w.ground(0, 2), supportFeetUnder: world.support(0, 2, 2.0) },
    southBridge: { x: -46, z: 57, bridge: w.bridge(-46, 57), ground: w.ground(-46, 57), support: world.support(-46, 57, 3.4), rampWest: w.bridge(-60, 57), rampEast: w.bridge(-32, 57) },
  };
  // 2) C 占旗资格（按游戏同口径：水平距离 <=10 且 |站立面 - levelY| <= levelTol）
  const elig = (x, z, p) => {
    const d = Math.hypot(x - p.x, z - p.z); const y = surf(x, z);
    return { d: +d.toFixed(1), y: +y.toFixed(2), inRadius: d <= 10, levelOk: Math.abs(y - p.levelY) <= p.levelTol, eligible: d <= 10 && Math.abs(y - p.levelY) <= p.levelTol };
  };
  const cElig = {
    tol: C.levelTol, levelY: C.levelY,
    deckWest: elig(-10, -10.9, C), deckMid: elig(-2, -10.2, C), deckEast: elig(6, -9.3, C),
    underBridge: elig(-2, -10.2, C), westYard: elig(-7, -5, C), yardSouth: elig(-10, 3, C), customsEastYard: elig(27, -7, C),
  };
  // 桥下点需用 ground 高度检查（上面 elig 用 surf 会取桥面；单列 under）
  const under = { d: +Math.hypot(-2 - C.x, -10.2 - C.z).toFixed(1), y: +w.ground(-2, -10.2).toFixed(2), eligible: Math.hypot(-2 - C.x, -10.2 - C.z) <= 10 && Math.abs(w.ground(-2, -10.2) - C.levelY) <= C.levelTol };
  // 3) 出生点/旗点
  const spawns = { blue: { x: -163, z: 19 }, red: { x: 163, z: -18 } };
  const spawnAudit = Object.fromEntries(Object.entries(spawns).map(([k, s]) => {
    const gy = w.ground(s.x, s.z); const block = world.isBlocked(s.x, s.z, 0.36, gy); const sup = world.support(s.x, s.z, gy + 0.2);
    return [k, { x: s.x, z: s.z, ground: +gy.toFixed(2), support: +sup.toFixed(2), blocked: block, headroomOk: Math.abs(sup - gy) < 0.35 }];
  }));
  const pointAudit = pts.map((p) => {
    const gy = w.ground(p.x, p.z);
    return { id: p.id, y: +gy.toFixed(2), levelY: p.y, diff: +(gy - p.y).toFixed(2), blocked: world.isBlocked(p.x, p.z, 0.4, gy) };
  });
  const dbg = w.world();
  return { bridgeProbe, cElig, under, spawnAudit, pointAudit, coverPoints: dbg.coverPoints, coverHigh: dbg.coverHigh, coverLow: dbg.coverLow, navAudit: w.navAudit(), navNodes: dbg.navNodes, errors: [] };
});
data.errors = errors; await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(data, null, 2));
console.log(JSON.stringify(data, null, 2));