// W003A 视觉随机隔离验收：
// 1) Effects 粒子/爆炸生成不再调用全局 Math.random；
// 2) 同一种子、同一固定步长输入下，烟雾开/关两局的单位、血量、票、占领与 AI 统计一致。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'shots', 'ridge-003a');
fs.mkdirSync(OUT, { recursive: true });
const SEED = 20261222;
const SIM_SECONDS = 30;

function seedCode(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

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

async function freshPage() {
  const page = await context.newPage();
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  await page.waitForTimeout(250);
  return page;
}

const probePage = await freshPage();
const burstRandomCalls = await probePage.evaluate(() => {
  const g = window.__wobble.game;
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.startGame();
  g.state = 'playing';
  g.paused = true;
  let calls = 0;
  const original = Math.random;
  Math.random = function (...args) { calls++; return original.apply(Math, args); };
  try {
    g.effects.spawnBurst(new g.player.pos.constructor(0, 6, 0), 0xffffff, 24, 6, 0.2, 1.2, -1);
    g.effects.spawnBurst(new g.player.pos.constructor(0, 6, 0), 0x888888, 18, 7, 0.2, 0.8, 12);
    g.effects.spawnExplosion(new g.player.pos.constructor(0, 6, 0), 4);
  } finally {
    Math.random = original;
  }
  return calls;
});

await probePage.close();

async function fixedRun(smoke) {
  const runPage = await freshPage();
  try {
    return await runPage.evaluate(({ seed, smoke, seconds }) => {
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
      g.effects.setSmokeEnabled(smoke);
      w.god(true);
      g.startGame();
      g.state = 'playing';
      g.paused = true;
      g.timeScale = 0;
      const sim = g.debugRunSim(seconds, 5, 1 / 30);
      const endUnits = g.units.map((u) => [
        u.id, u.team, u.alive ? 1 : 0, Math.round(u.health * 1000) / 1000,
        Math.round(u.pos.x * 1000) / 1000, Math.round(u.pos.y * 1000) / 1000, Math.round(u.pos.z * 1000) / 1000,
      ]);
      return {
        duration: sim.duration,
        tickets: sim.samples.at(-1).tickets,
        owners: sim.samples.at(-1).owners,
        control: sim.samples.at(-1).control,
        stats: sim.stats,
        stuckLog: sim.stuckLog,
        reinforceLog: sim.reinforceLog,
        flankLog: sim.flankLog,
        endUnits,
        trajectory: sim.samples.map((s) => [s.t, s.tickets, s.owners, s.control, s.units]),
      };
    }, { seed: SEED + 777, smoke, seconds: SIM_SECONDS });
  } finally {
    await runPage.close();
  }
}

const smokeOn = await fixedRun(true);
const smokeOff = await fixedRun(false);
const onJson = JSON.stringify(smokeOn);
const offJson = JSON.stringify(smokeOff);
const mismatchPaths = [];
function diff(a, b, p = '') {
  if (mismatchPaths.length >= 12) return;
  if (typeof a !== typeof b) { mismatchPaths.push(`${p}: type`); return; }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) mismatchPaths.push(`${p}: length ${a.length}/${b.length}`);
    const n = Math.min(a.length, b.length);
    for (let i = 0; i < n; i++) diff(a[i], b[i], `${p}[${i}]`);
    return;
  }
  if (a && b && typeof a === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) diff(a[k], b[k], `${p}.${k}`);
    return;
  }
  if (a !== b) mismatchPaths.push(`${p}: ${JSON.stringify(a)} !== ${JSON.stringify(b)}`);
}
diff(smokeOn, smokeOff);

const result = {
  ok: Object.values(staticChecks).every(Boolean) && burstRandomCalls === 0 && onJson === offJson && errors.length === 0,
  seed: SEED,
  simSeconds: SIM_SECONDS,
  staticChecks,
  burstMathRandomCalls: burstRandomCalls,
  deterministicCombat: onJson === offJson,
  mismatchPaths,
  smokeOnSummary: {
    tickets: smokeOn.tickets, owners: smokeOn.owners, stats: smokeOn.stats,
    alive: smokeOn.endUnits.filter((u) => u[2] === 1).length,
  },
  smokeOffSummary: {
    tickets: smokeOff.tickets, owners: smokeOff.owners, stats: smokeOff.stats,
    alive: smokeOff.endUnits.filter((u) => u[2] === 1).length,
  },
  errors,
};
fs.writeFileSync(path.join(OUT, 'rng-isolation.json'), JSON.stringify({ result, smokeOn, smokeOff }, null, 2));
console.log(JSON.stringify(result, null, 2));
await browser.close();
srv.srv.close();
if (!result.ok) process.exitCode = 1;
