// WOBBLE-006R P1 玩家影响：同种子分支（守C / 偷B / 单人偷D失败）旗态票差与 AI 调兵对照
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-006r/player-impact.json');
const srv = await startStatic(DIST); const browser = await launchBrowser();
async function runBranch(name, plan) {
  const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&adaptive=0&seed=777`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate((plan) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    try { g.playerState.view = 'fps'; } catch { /* */ }
    const samples = []; const events = [];
    const snap = (tag) => {
      const s = w.snapshot();
      samples.push({ t: +g.time.toFixed(1), tag, owners: s.pointOwner, control: s.control.map((c) => +c.toFixed(2)), tickets: s.tickets, contested: s.contested, squads: w.squads().map((q) => ({ id: q.id, team: q.team, target: q.targetPoint, task: q.task, entry: q.entryNode, alive: q.memberIds.filter((mid) => g.units.find((u) => u.id === mid)?.alive).length })), player: { x: +g.player.pos.x.toFixed(1), z: +g.player.pos.z.toFixed(1), alive: g.player.alive, hp: Math.round(g.player.health) } });
    };
    snap('start');
    const step = (sec) => { g.debugRunSim(sec, 1, 1 / 30); snap('run'); };
    if (plan === 'baseline') { step(15); step(15); step(15); step(15); }
    if (plan === 'holdC') {
      w.teleport(-10, -4); step(15); snap('holdC@15'); step(15); snap('holdC@30'); step(15); snap('holdC@45'); step(15); snap('holdC@60');
    }
    if (plan === 'stealB') {
      w.teleport(-26, -64); step(10); snap('stealB@10'); step(10); snap('stealB@20'); step(20); snap('stealB@40'); step(20); snap('stealB@60');
    }
    if (plan === 'abandonC') {
      w.teleport(-10, -4); step(12); snap('abandonC-cap@12');
      w.teleport(-163, 19); snap('abandonC-leave@12');
      step(12); snap('abandonC@24'); step(16); snap('abandonC@40'); step(20); snap('abandonC@60');
    }
    if (plan === 'failD') {
      step(16); // 红队 D 小队接近 D
      g.debugGod(false); w.setHealth(100); w.teleport(20, 69); snap('failD-start@16');
      step(6); snap('failD@22'); step(8); snap('failD@30');
      // 玩家离开（单人偷点未留人守）：回到基地，观察 D 被红队反抢
      w.teleport(-163, 19); snap('failD-leave@30');
      step(10); snap('failD@40'); step(20); snap('failD@60');
      events.push({ playerAliveEnd: g.player.alive, deaths: g.playerState.deaths });
    }
    const stats = w.aiStats().stats;
    return { samples, events, stats: { reinforceEvents: stats.reinforceEvents, guardAssigns: stats.guardAssigns, routeSwitchesByScore: stats.routeSwitchesByScore, flankDispatches: stats.flankDispatches }, errors: [] };
  }, plan);
  res.name = name; res.errors = errors; await page.close(); return res;
}
const results = [];
results.push(await runBranch('baseline', 'baseline'));
results.push(await runBranch('holdC', 'holdC'));
results.push(await runBranch('stealB', 'stealB'));
results.push(await runBranch('failD', 'failD'));
results.push(await runBranch('abandonC', 'abandonC'));
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify(results, null, 2));
for (const r of results) {
  console.log('==', r.name, 'errors', r.errors.length, 'reinforce', r.stats.reinforceEvents, 'routeSwitch', r.stats.routeSwitchesByScore, 'events', JSON.stringify(r.events));
  for (const s of r.samples) console.log(`  t${s.t} ${s.tag} own=${JSON.stringify(s.owners)} tick=${JSON.stringify(s.tickets)} pl=${s.player.x},${s.player.z} alive=${s.player.alive} hp=${s.player.hp} squads=${s.squads.map((q) => 't' + q.team + 's' + q.id + ':' + q.target + '/' + q.task + '(' + q.alive + ')').join(' ')}`);
}
console.log('->', OUT);