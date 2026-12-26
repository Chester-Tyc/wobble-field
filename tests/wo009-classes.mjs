// WOBBLE-009 四兵种验证：每兵种加载→开局属性核对→90s AI 对局→兵种能力真实触发统计
// 用法：node tests/wo009-classes.mjs [--sec 90] [--seed 777] [--size 16] [--out shots/ridge-009/classes.json]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'dist');
const SEC = Number(args.sec || 90);
const SEED = Number(args.seed || 777);
const SIZE = Number(args.size || 16);
const OUT = path.resolve(args.out || 'shots/ridge-009/classes.json');
const CLASSES = String(args.classes || 'assault,medic,support,scout').split(',');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const all = [];
for (const cls of CLASSES) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=${SIZE}&nolock=1&adaptive=0&seed=${SEED}&class=${cls}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate(async (SEC) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    const s0 = w.snapshot();
    const p0 = s0.player;
    const run = g.debugRunSim(SEC, 2, 1 / 30);
    const s1 = w.snapshot();
    const st = w.aiStats().stats;
    return {
      playerClass: p0.playerClass, weapon: p0.weapon, ammo: p0.ammo, grenades: p0.grenades, maxGrenades: p0.maxGrenades,
      unitsByClass: p0.classStats.unitsByClass,
      after: { classStats: s1.player.classStats, tickets: s1.tickets, owners: s1.pointOwner, deaths: [s1.blueDeaths, s1.redDeaths], stats: { stuck: st.stuckEvents, routeFails: st.routeFails, offroad: st.offroadRoutes }, classStatsRun: run.classStats },
    };
  }, SEC);
  res.errors = errors;
  all.push({ cls, ...res });
  console.log(`\nclass=${cls} => weapon=${res.weapon} ammo=${res.ammo} grenades=${res.grenades}/${res.maxGrenades} class=${res.playerClass}`);
  console.log('  unitsByClass', JSON.stringify(res.unitsByClass));
  console.log('  killsByClass', JSON.stringify(res.after.classStatsRun.kills), 'medicHeal', res.after.classStatsRun.medicHealTotal, `(${res.after.classStatsRun.medicHealEvents} ev)`, 'marks', res.after.classStatsRun.marks, 'supportSuppress', res.after.classStatsRun.supportSuppress);
  console.log('  tickets', JSON.stringify(res.after.tickets), 'owners', JSON.stringify(res.after.owners), 'deaths', JSON.stringify(res.after.deaths), 'ai', JSON.stringify(res.after.stats), 'errors', res.errors.length);
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(all, null, 2));
console.log('->', OUT);