// WOBBLE-010 真实对局模拟：AI 医疗兵互救 / AI 支援兵弹药箱 / 经典票数 / 卡死回归（无玩家介入，纯 AI 100s）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-010');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const seeds = [777, 42];
const out = { runs: [] };
for (const seed of seeds) {
  await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${seed}&class=assault`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const r = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; w.god(true); g.state = 'playing';
    // 记录 AI 互救事件（真实 reviveEvents 计数 + 每次救起时双方名字，通过包裹 updateAiDowned 前后差检测）
    const res = g.debugRunSim(100, 5);
    const s = w.snapshot();
    const st = res.stats ?? {};
    return {
      seed: 0,
      duration: res.duration,
      tickets: s.tickets.map((t) => Math.round(t * 10) / 10),
      owners: s.pointOwner,
      bleed: s.bleed,
      rulesStats: s.rulesStats,
      aiDownedLeft: s.aiDowned.length,
      boxesAlive: s.ammoBoxes.length,
      boxesSummary: s.ammoBoxes.slice(0, 6),
      stuck: (res.stuckLog ?? []).length,
      offroad: { routes: st.offroadRoutes ?? 0, arrivals: st.offroadArrivals ?? 0, fails: st.offroadFails ?? 0 },
      boundEvents: st.boundEvents ?? 0,
      squadsAlive: s.squads.filter((q) => q.team === 0).map((q) => ({ id: q.id, target: q.target, task: q.task, alive: q.alive })),
      redSquadsAlive: s.squads.filter((q) => q.team === 1).reduce((a, q) => a + q.alive, 0),
      blueDeaths: s.blueDeaths, redDeaths: s.redDeaths,
    };
  });
  r.seed = seed;
  out.runs.push(r);
}
out.errors = errors;
console.log(JSON.stringify(out, null, 2));
fs.writeFileSync(path.join(OUT, 'sim.json'), JSON.stringify(out, null, 2));
await browser.close();
srv.srv.close();