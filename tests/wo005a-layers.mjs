// WOBBLE-005A 分层专项：桥面/桥下同 xz 投影、两层寻路、掩体点分层、支撑面与射线，以及低沟双向完整通行轨迹。
// 用法：node tests/wo005a-layers.mjs [--dist dist] [--out shots/ridge-005a/layers-current.json]
// 说明：低沟通行用玩家角色正常移动（W+Shift 逐帧输入，沿路点），仅起点 teleport 作夹具且全程 god=true 防中途阵亡；不混入正常出生实机证据。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(ROOT, args.dist || DIST_NEW);
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-005a/layers-current.json');
fs.mkdirSync(path.dirname(OUT), { recursive: true });

const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.addInitScript((seed) => {
  let a = seed >>> 0;
  Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}, 42);
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=42`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const report = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; }
  g.startGame(); g.debugGod(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
  try { g.playerState.view = 'fps'; } catch { /* noop */ }
  const DT = 1 / 30;
  const cps = g.world.coverPoints;
  const inProj = (x, z) => Math.abs(x) <= 15.2 && Math.abs(z) <= 4.6;
  const deckCps = cps.filter((cp) => inProj(cp.x, cp.z) && cp.y >= 4.6);
  const underCps = cps.filter((cp) => inProj(cp.x, cp.z) && cp.y < 3.0);
  const midCps = cps.filter((cp) => inProj(cp.x, cp.z) && cp.y >= 3.0 && cp.y < 4.6);

  // 同 xz 两层：寻路、支撑面、上下射线
  const sx = 0, sz = 0;
  const deckPath = w.path(sx, sz, 2, undefined, 6.0);
  const groundPath = w.path(sx, sz, 2, undefined, -0.4);
  const supportFromDeck = g.world.support(sx, sz, 6.2);
  const supportFromUnder = g.world.support(sx, sz, 0.0);
  const bridgeAtXZ = w.bridge(sx, sz);
  const groundAtXZ = w.ground(sx, sz);
  const rayDownFromDeck = w.ray(sx, 8.0, sz, 0, -1, 0, 12);
  const rayUpFromUnder = w.ray(sx, 0.5, sz, 0, 1, 0, 12);
  const pathInfo = (p) => ({ length: p.length, deckNodes: p.filter((q) => q.deck === true).length, points: p.map((q) => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10, q.deck === true ? 'deck' : 'ground']) });
  const sameXZ = {
    x: sx, z: sz, bridgeAtXZ, groundAtXZ, supportFromDeck: Math.round(supportFromDeck * 100) / 100, supportFromUnder: Math.round(supportFromUnder * 100) / 100,
    rayDownFromDeck, rayUpFromUnder,
    deckPath: pathInfo(deckPath), groundPath: pathInfo(groundPath),
    deckPathHasDeckNode: deckPath.some((q) => q.deck === true),
    groundPathHasDeckNode: groundPath.some((q) => q.deck === true),
    pathsDiffer: JSON.stringify(deckPath.map((q) => [Math.round(q.x), Math.round(q.z)])) !== JSON.stringify(groundPath.map((q) => [Math.round(q.x), Math.round(q.z)])),
  };

  // 低沟双向完整通行（正常角色移动/碰撞/支撑面；起点 teleport 仅作夹具）
  const inp = g.engine.input;
  const walk = (name, waypoints, maxSec = 60) => {
    const p = g.player, ps = g.playerState;
    g.debugTeleport(waypoints[0][0], waypoints[0][1], 0);
    let wi = 1, t0 = g.time, trace = [];
    let underSamples = 0, underYMin = Infinity, underYMax = -Infinity, maxStepJump = 0, prevY = p.pos.y;
    let reached = false, steps = 0;
    const maxSteps = Math.round(maxSec / DT);
    for (let s = 0; s < maxSteps; s++) {
      if (!p.alive) break;
      while (wi < waypoints.length - 1 && Math.hypot(waypoints[wi][0] - p.pos.x, waypoints[wi][1] - p.pos.z) < 2.8) wi++;
      const wp = waypoints[wi];
      const distWp = Math.hypot(wp[0] - p.pos.x, wp[1] - p.pos.z);
      if (wi === waypoints.length - 1 && distWp < 2.8) { reached = true; break; }
      g.debugSetLook(Math.atan2(-(wp[0] - p.pos.x), -(wp[1] - p.pos.z)), -0.04);
      inp.down.clear(); inp.down.add('KeyW'); inp.down.add('ShiftLeft'); inp.adsDown = false; inp.fireDown = false;
      g.handlePlayerInput(DT, DT); g.updateSim(DT, g.time); inp.endFrame(); steps++;
      const y = p.pos.y;
      const inP = inProj(p.pos.x, p.pos.z);
      if (inP) { underSamples++; underYMin = Math.min(underYMin, y); underYMax = Math.max(underYMax, y); }
      if (s > 0) maxStepJump = Math.max(maxStepJump, Math.abs(y - prevY));
      prevY = y;
      if (s % 6 === 0 || reached) trace.push({ t: Math.round((g.time - t0) * 10) / 10, x: Math.round(p.pos.x * 10) / 10, y: Math.round(y * 100) / 100, z: Math.round(p.pos.z * 10) / 10, wi, inProj: inP, distWp: Math.round(distWp * 10) / 10 });
    }
    inp.down.clear();
    for (const t of trace) {
      if (t.inProj) { underSamples = underSamples; }
    }
    return {
      name, reached, time: Math.round((g.time - t0) * 10) / 10, steps, waypoints, end: { x: Math.round(p.pos.x * 10) / 10, y: Math.round(p.pos.y * 100) / 100, z: Math.round(p.pos.z * 10) / 10, hp: Math.round(p.health) },
      underProjectionSamples: underSamples, underYMin: underSamples ? Math.round(underYMin * 100) / 100 : null, underYMax: underSamples ? Math.round(underYMax * 100) / 100 : null,
      maxStepJump: Math.round(maxStepJump * 100) / 100, trace,
    };
  };
  const lowWest = [[-20, 11], [-12.5, 6.5], [-3.6, 0], [3.6, 0], [5, 7], [15, 11], [28, 13], [41, 17]];
  const lowEast = [[41, 17], [28, 13], [15, 11], [5, 7], [3.6, 0], [-3.6, 0], [-12.5, 6.5], [-20, 11], [-17.2, 7], [-16.2, 2.2], [-24, -8]];
  const lowWE = walk('low_ditch_west_to_east', lowWest, 55);
  const lowEW = walk('low_ditch_east_to_west', lowEast, 60);

  return {
    mapId: w.mapId, distLabel: 'requested', coverPoints: { total: cps.length, mainDeck: deckCps.length, mainUnderProjection: underCps.length, mainMid: midCps.length, underSample: underCps.slice(0, 8).map((cp) => ({ x: Math.round(cp.x * 10) / 10, y: Math.round(cp.y * 10) / 10, z: Math.round(cp.z * 10) / 10, stance: cp.stance })) },
    sameXZ, lowWE, lowEW,
  };
});
report.errors = errors;
report.dist = path.relative(ROOT, DIST).replace(/\\/g, '/');
const sh = (r) => ({ reached: r.reached, time: r.time, steps: r.steps, end: r.end, underProjectionSamples: r.underProjectionSamples, underYMin: r.underYMin, underYMax: r.underYMax, maxStepJump: r.maxStepJump, tracePoints: r.trace.length });
fs.writeFileSync(OUT, JSON.stringify({ ...report, lowWE: { ...report.lowWE, trace: undefined }, lowEW: { ...report.lowEW, trace: undefined } }, null, 2));
fs.writeFileSync(path.join(path.dirname(OUT), 'low-ditch-traces.json'), JSON.stringify({ westToEast: report.lowWE.trace, eastToWest: report.lowEW.trace }, null, 2));
console.log(JSON.stringify({ dist: report.dist, errors: errors.length, coverPoints: report.coverPoints, sameXZ: { bridgeAtXZ: report.sameXZ.bridgeAtXZ, groundAtXZ: report.sameXZ.groundAtXZ, supportFromDeck: report.sameXZ.supportFromDeck, supportFromUnder: report.sameXZ.supportFromUnder, rayDownFromDeck: report.sameXZ.rayDownFromDeck, rayUpFromUnder: report.sameXZ.rayUpFromUnder, deckPathHasDeckNode: report.sameXZ.deckPathHasDeckNode, groundPathHasDeckNode: report.sameXZ.groundPathHasDeckNode, pathsDiffer: report.sameXZ.pathsDiffer, deckPathLen: report.sameXZ.deckPath.length, groundPathLen: report.sameXZ.groundPath.length }, lowWE: sh(report.lowWE), lowEW: sh(report.lowEW) }, null, 2));
await browser.close(); srv.srv.close();