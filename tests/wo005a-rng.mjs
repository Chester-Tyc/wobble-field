// WOBBLE-004 视觉随机/烟雾隔离回归：粒子不碰全局 Math.random；同种子烟雾开/关两局模拟完全一致。
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const ROOT = path.resolve('.');
const OUT = path.join(ROOT, 'shots', 'ridge-005a', 'rng-isolation.json');
const SEED = 20261222, SIM_SECONDS = 30;
function seedCode(seed) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const weaponsSrc = fs.readFileSync(path.join(ROOT, 'src', 'game', 'weapons.ts'), 'utf8');
const gameSrc = fs.readFileSync(path.join(ROOT, 'src', 'game', 'game.ts'), 'utf8');
const burstBlock = weaponsSrc.slice(weaponsSrc.indexOf('spawnBurst('), weaponsSrc.indexOf('spawnExplosion('));
const staticChecks = {
  burstHasNoMathRandom: !burstBlock.includes('Math.random'),
  usesIsolatedFxRng: burstBlock.includes('fxRandom()'),
  hitDustUsesVisualChance: gameSrc.includes('this.effects.visualChance(0.7)'),
  smokeSwitchExists: weaponsSrc.includes('setSmokeEnabled('),
};
const srv = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1200, height: 800 } });
await context.addInitScript(seedCode, SEED);
const errors = [];
async function freshPage() { const page = await context.newPage(); page.on('pageerror', (e) => errors.push(String(e))); await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' }); await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 }); return page; }
const probePage = await freshPage();
const burstRandomCalls = await probePage.evaluate(() => {
  const g = window.__wobble.game; if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.startGame(); g.state = 'playing'; g.paused = true;
  let calls = 0; const original = Math.random; Math.random = function (...args) { calls++; return original.apply(Math, args); };
  try { g.effects.spawnBurst(new g.player.pos.constructor(0, 6, 0), 0xffffff, 24, 6, 0.2, 1.2, -1); g.effects.spawnBurst(new g.player.pos.constructor(0, 6, 0), 0x888888, 18, 7, 0.2, 0.8, 12); g.effects.spawnExplosion(new g.player.pos.constructor(0, 6, 0), 4); } finally { Math.random = original; }
  return calls;
});
await probePage.close();
async function fixedRun(smoke) {
  const runPage = await freshPage();
  try {
    return await runPage.evaluate(({ seed, smoke, seconds }) => {
      const w = window.__wobble, g = w.game; let a = seed >>> 0;
      Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
      g.effects.setSmokeEnabled(smoke); w.god(true); g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 0;
      const sim = g.debugRunSim(seconds, 5, 1 / 30);
      const endUnits = g.units.map((u) => [u.id, u.team, u.alive ? 1 : 0, Math.round(u.health * 1000) / 1000, Math.round(u.pos.x * 1000) / 1000, Math.round(u.pos.y * 1000) / 1000, Math.round(u.pos.z * 1000) / 1000]);
      return { duration: sim.duration, tickets: sim.samples.at(-1).tickets, owners: sim.samples.at(-1).owners, control: sim.samples.at(-1).control, stats: sim.stats, stuckLog: sim.stuckLog, reinforceLog: sim.reinforceLog, flankLog: sim.flankLog, endUnits, trajectory: sim.samples.map((s) => [s.t, s.tickets, s.owners, s.control, s.units]) };
    }, { seed: SEED + 777, smoke, seconds: SIM_SECONDS });
  } finally { await runPage.close(); }
}
const smokeOn = await fixedRun(true), smokeOff = await fixedRun(false);
const mismatchPaths = [];
(function diff(a, b, p) { if (typeof a === 'number' && typeof b === 'number') { if (Math.abs(a - b) > 1e-6) mismatchPaths.push(p); return; } if (a === b) return; if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') { mismatchPaths.push(p); return; } const keys = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of keys) diff(a[k], b[k], `${p}.${k}`); })(smokeOn, smokeOff, '$');
const result = { seed: SEED + 777, seconds: SIM_SECONDS, staticChecks, burstRandomCalls, browserErrors: errors, smokeMismatchCount: mismatchPaths.length, smokeMismatchSample: mismatchPaths.slice(0, 12), smokeOnEnd: { tickets: smokeOn.tickets, owners: smokeOn.owners, alive: smokeOn.endUnits.filter((u) => u[2]).length, stats: smokeOn.stats }, smokeOffEnd: { tickets: smokeOff.tickets, owners: smokeOff.owners, alive: smokeOff.endUnits.filter((u) => u[2]).length }, pass: burstRandomCalls === 0 && mismatchPaths.length === 0 && errors.length === 0 && Object.values(staticChecks).every(Boolean) };
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log('WOBBLE-004 rng isolation:', OUT, 'PASS=', result.pass, 'burstRandomCalls=', burstRandomCalls, 'mismatches=', mismatchPaths.length, 'errors=', errors.length, 'end=', JSON.stringify(result.smokeOnEnd));
await browser.close(); srv.srv.close();