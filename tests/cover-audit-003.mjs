// WOBBLE-003 自然对局掩体逐条复核：只读取 AI coverRecheckLog，不改变 R2.1 阈值。
// 用法：node tests/cover-audit-003.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'shots', 'ridge-003');
fs.mkdirSync(OUT, { recursive: true });
const ROCK_SEED = 20261222;
const GAME_SEED = 777;

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const srv = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 800 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript((seed) => {
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}, ROCK_SEED);
await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });

const result = await page.evaluate((seed) => {
  const w = window.__wobble;
  const g = w.game;
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.startGame();
  g.paused = true;
  g.state = 'playing';
  w.god(true);
  const sim = g.debugRunSim(90, 1, 1 / 30);
  const arrivals = [...(g.aiCtx.coverRecheckLog ?? [])].filter((r) => r.firstArrival);
  const byVerdict = {};
  const anomalies = [];
  for (const r of arrivals) {
    byVerdict[r.verdict] = (byVerdict[r.verdict] ?? 0) + 1;
    if (r.verdict === 'crouch-safe') {
      const counter = r.canCounterStandChest === true || r.canCounterStandHead === true;
      if (r.headBlocked !== true || r.chestBlocked !== true || counter !== true || r.headSafe !== true) {
        anomalies.push({
          t: r.t, unitId: r.unitId, cpIdx: r.cpIdx, verdict: r.verdict, stance: r.stance,
          pos: [r.x, r.y, r.z], enemy: [r.enemyX, r.enemyFootY, r.enemyZ],
          headBlocked: r.headBlocked, chestBlocked: r.chestBlocked, headSafe: r.headSafe,
          canCounterStandChest: r.canCounterStandChest, canCounterStandHead: r.canCounterStandHead,
        });
      }
    }
    // 显式 partial-body 不得被统计成安全蹲藏。
    if (r.verdict === 'partial-body' && r.crouchHides === true) {
      anomalies.push({ t: r.t, unitId: r.unitId, cpIdx: r.cpIdx, verdict: r.verdict, illegalCrouchHide: true });
    }
  }
  return {
    version: w.world().version,
    seed,
    duration: sim.duration ?? 90,
    stats: sim.stats,
    arrivalsN: arrivals.length,
    byVerdict,
    safeCount: byVerdict['crouch-safe'] ?? 0,
    anomalies,
    arrivals,
  };
}, GAME_SEED);

result.consoleErrors = errors;
result.pass = result.arrivalsN > 0 && result.anomalies.length === 0 && errors.length === 0;
fs.writeFileSync(path.join(OUT, 'natural-cover-audit-003.json'), JSON.stringify(result, null, 2));
console.log(`W003 natural cover: arrivals=${result.arrivalsN} safe=${result.safeCount} anomalies=${result.anomalies.length} errors=${errors.length}`);
if (!result.pass) {
  console.error(JSON.stringify({ anomalies: result.anomalies, errors }, null, 2));
  process.exitCode = 1;
}
await browser.close();
srv.srv.close();
