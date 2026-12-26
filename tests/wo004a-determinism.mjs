// WOBBLE-004A 随机源/换边/批次一致性审计（保留 raw trace）。
// 用法：node tests/wo004a-determinism.mjs --dist tests/baseline-004-dist --out shots/ridge-004a/determinism-before.json --seconds 45
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'tests/baseline-004-dist');
const OUT = path.resolve(args.out || 'shots/ridge-004a/determinism.json');
const SECONDS = Number(args.seconds || 45);
const SEED = 42;
function initSeed(seed) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const srv = await startStatic(DIST);
const browser = await launchBrowser();
async function runVariant({ name, swap, resetInEval = true, renderEvery = 0, god = true, seedOnly = false }) {
  const ctx = await browser.newContext({ viewport: { width: 960, height: 540 } });
  const page = await ctx.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
  await page.addInitScript(initSeed, SEED);
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=${SEED}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate(({ seconds, seed, resetInEval, renderEvery, god, seedOnly }) => {
    const w = window.__wobble, g = w.game;
    if (seedOnly) { /* 只靠 addInitScript 种子，不覆盖 evaluate 内 Math.random */ }
    else if (resetInEval) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; }
    g.startGame();
    if (god) w.god(true); else g.debugGod(false);
    g.paused = true; g.state = 'playing'; g.timeScale = 1;
    const initial = {
      player: [Math.round(g.player.pos.x * 10) / 10, Math.round(g.player.pos.z * 10) / 10],
      redHome: [Math.round(w.game.units[24].pos.x * 10) / 10, Math.round(w.game.units[24].pos.z * 10) / 10],
      nearPlayerRed: g.units.filter((u) => u.team === 1 && u.alive && Math.hypot(u.pos.x - g.player.pos.x, u.pos.z - g.player.pos.z) < 15).length,
      redC: g.aiCtx.squads.filter((s) => s.team === 1 && s.targetPoint === 2).map((s) => ({ id: s.id, approach: s.approachKey, anchor: [Math.round(s.anchorX), Math.round(s.anchorZ)], members: s.memberIds.slice() })),
      blueC: g.aiCtx.squads.filter((s) => s.team === 0 && s.targetPoint === 2).map((s) => ({ id: s.id, approach: s.approachKey })),
      playerTeam: g.player.team,
      teamHome: [w.deployHome, w.teamSize],
    };
    const dt = 1 / 30, steps = Math.round(seconds / dt), trace = [];
    const hashUnits = () => g.units.map((u) => `${u.alive ? 1 : 0}:${u.health.toFixed(1)}:${u.pos.x.toFixed(2)},${u.pos.z.toFixed(2)}`).join('|');
    let prevSig = '';
    for (let s = 1; s <= steps; s++) {
      g.updateSim(dt, g.time);
      if (renderEvery > 0 && s % renderEvery === 0) {
        // 模拟真实帧循环里更新相机/HUD/渲染；这段只应消耗视觉随机源，不应污染 AI 战斗随机
        try { g.updatePlayerCamera(dt * renderEvery); g.hud.update(dt * renderEvery); g.engine.renderer.render(g.engine.scene, g.engine.camera); } catch { /* headless */ }
      }
      if (s % 6 === 0) {
        const sig = hashUnits();
        const diff = sig !== prevSig;
        prevSig = sig;
        trace.push({ t: Math.round(g.time * 10) / 10, tickets: g.tickets.map((v) => Math.round(v)), owners: g.pointOwner.slice(), control2: Math.round(g.control[2] * 100) / 100, alive: g.units.filter((u) => u.alive).length, sig, diff });
      }
    }
    const stats = { ...g.aiCtx.stats };
    const redC = g.aiCtx.squads.filter((s) => s.team === 1 && s.targetPoint === 2).map((s) => ({ id: s.id, approach: s.approachKey, alive: s.memberIds.filter((id) => g.units[id]?.alive).length }));
    const redAlive = g.units.filter((u) => u.team === 1 && u.alive && Math.hypot(u.pos.x + 210, u.pos.z - 35) < 30).length;
    return { initial, trace, final: { tickets: g.tickets.map((v) => Math.round(v)), alive: g.units.filter((u) => u.alive).length, stuckEvents: stats.stuckEvents, routeFails: stats.routeFails, deathsRed: g.events ?? undefined, stats, redC, redAliveNearWestBase: redAlive, playerAlive: g.player.alive, playerHp: Math.round(g.player.health) } };
  }, { seconds: SECONDS, seed: SEED, resetInEval, renderEvery, god, seedOnly });
  await ctx.close();
  return { name, swap, errors, ...res };
}
const variants = [
  { name: 'swap0_clean_A', swap: 0, resetInEval: true, renderEvery: 0, god: true },
  { name: 'swap1_clean_A', swap: 1, resetInEval: true, renderEvery: 0, god: true },
  { name: 'swap1_clean_B_repeat', swap: 1, resetInEval: true, renderEvery: 0, god: true },
  { name: 'swap1_renderCam_every5', swap: 1, resetInEval: true, renderEvery: 5, god: true },
  { name: 'swap1_initOnlySeed', swap: 1, resetInEval: false, seedOnly: true, renderEvery: 0, god: true },
  { name: 'swap1_noGod', swap: 1, resetInEval: true, renderEvery: 0, god: false },
  { name: 'swap0_after_swap1', swap: 0, resetInEval: true, renderEvery: 0, god: true },
];
const runs = [];
for (const v of variants) { const r = await runVariant(v); runs.push(r); console.log('done', v.name, 'tickets', r.final.tickets, 'stuck', r.final.stuckEvents, 'errors', r.errors.length, 'player', r.initial.player); }
await browser.close(); srv.srv.close();

function firstDiff(a, b) {
  const n = Math.min(a.length, b.length);
  for (let i = 0; i < n; i++) {
    if (a[i].sig !== b[i].sig || JSON.stringify(a[i].tickets) !== JSON.stringify(b[i].tickets) || JSON.stringify(a[i].owners) !== JSON.stringify(b[i].owners) || a[i].control2 !== b[i].control2) {
      return { t: a[i].t, aTickets: a[i].tickets, bTickets: b[i].tickets, aControl2: a[i].control2, bControl2: b[i].control2, aAlive: a[i].alive, bAlive: b[i].alive, aSig: a[i].sig.slice(0, 900), bSig: b[i].sig.slice(0, 900) };
    }
  }
  return null;
}
const byName = Object.fromEntries(runs.map((r) => [r.name, r]));
const comparisons = {
  swap1_cleanA_vs_repeatB_firstDiff: firstDiff(byName.swap1_clean_A.trace, byName.swap1_clean_B_repeat.trace),
  swap1_cleanA_vs_renderCam_firstDiff: firstDiff(byName.swap1_clean_A.trace, byName.swap1_renderCam_every5.trace),
  swap1_cleanA_vs_initOnlySeed_firstDiff: firstDiff(byName.swap1_clean_A.trace, byName.swap1_initOnlySeed.trace),
  swap1_cleanA_vs_noGod_firstDiff: firstDiff(byName.swap1_clean_A.trace, byName.swap1_noGod.trace),
  swap0_cleanA_vs_afterSwap1_firstDiff: firstDiff(byName.swap0_clean_A.trace, byName.swap0_after_swap1.trace),
};
// 记录视觉调用到底消耗多少全局 Math.random
const result = { dist: path.relative('.', DIST).replace(/\\/g, '/'), seed: SEED, seconds: SECONDS, note: '同一 seed 42、同一 dist、不同页面/顺序/渲染/随机种入方式的重复对照；raw trace 完整保存在本文件。', comparisons, runs: runs.map((r) => ({ name: r.name, swap: r.swap, errors: r.errors, initial: r.initial, final: r.final, trace: r.trace })) };
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log('comparisons=');
for (const [k, v] of Object.entries(comparisons)) console.log(' ', k, v ? `t=${v.t} tickets ${v.aTickets} vs ${v.bTickets} alive ${v.aAlive} vs ${v.bAlive} control ${v.aControl2} vs ${v.bControl2}` : 'IDENTICAL');
for (const r of runs) console.log(r.name, 'tickets', r.final.tickets.join(':'), 'stuck', r.final.stuckEvents, 'redAliveNearWestBase', r.final.redAliveNearWestBase, 'redC', JSON.stringify(r.final.redC));