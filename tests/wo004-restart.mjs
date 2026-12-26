// WOBBLE-004 同页重开隔离验收：新页面首局 vs 同页打 45s 后 restart() 的结构/AI 状态/路线对比。
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || DIST_NEW);
const OUT = path.resolve(args.out || 'shots/ridge-004/restart-isolation.json');
const srv = await startStatic(DIST);
const browser = await launchBrowser();
function seedInit(seed) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

async function snapshotPage(page, runSeconds) {
  return page.evaluate((runSeconds) => {
    const w = window.__wobble, g = w.game;
    const collect = () => {
      const aiKeys = ['mode', 'coverIdx', 'avoidCoverIdx', 'suppressT', 'alertT', 'boundT', 'boundCd', 'boundX', 'boundZ', 'lastSeenT', 'suppressFireT', 'squadId', 'slot', 'role', 'targetPoint', 'entryNode', 'routeVersion', 'stuckTimer', 'stallT'];
      const statsNonZero = Object.entries(g.aiCtx.stats).filter(([, v]) => typeof v === 'number' && v !== 0);
      return {
        time: g.time, tickets: g.tickets.slice(), owners: g.pointOwner.slice(),
        statsNonZero, deathLogLen: g.aiCtx.deathLog?.length ?? -1, coverClaimed: Array.from(g.aiCtx.coverClaims).filter((v) => v >= 0).length,
        squads: (g.aiCtx.squads || []).map((s) => ({ id: s.id, team: s.team, lane: s.lane, task: s.task, target: s.targetPoint, entry: s.entryNode, approach: s.approachKey, routeVersion: s.routeVersion, routeSwitches: s.routeSwitches, routeCooldownUntil: s.routeCooldownUntil, lastBlockedT: s.lastBlockedT, lastCasualtyT: s.lastCasualtyT, route: s.route.map((p) => [Math.round(p.x * 10) / 10, Math.round(p.z * 10) / 10]) })),
        units: g.units.filter((u) => !u.isPlayer).map((u) => ({ id: u.id, alive: u.alive, hp: u.health, pos: [Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10], ai: Object.fromEntries(aiKeys.map((k) => [k, u.ai?.[k]])) })),
      };
    };
    g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    if (runSeconds > 0) {
      const dt = 1 / 30, steps = Math.round(runSeconds / dt);
      for (let s = 0; s < steps; s++) g.updateSim(dt, g.time);
      const mid = collect();
      mid.beforeRestart = {
        time: mid.time, nonZeroStats: mid.statsNonZero.length, deaths: mid.deathLogLen,
        deadUnits: mid.units.filter((u) => !u.alive).length,
        dirtyAI: mid.units.filter((u) => u.ai.mode !== 'advance' || u.ai.coverIdx >= 0 || u.ai.avoidCoverIdx >= 0 || u.ai.suppressT > -4 || u.ai.boundT > 0 || u.ai.routeSwitches > 0).length,
        claimedCovers: mid.coverClaimed,
      };
      g.restart(); g.paused = true; g.state = 'playing';
      const after = collect();
      // 同页重开后跑 10s，确认重启局能继续正常推进/交火
      for (let s = 0; s < 300; s++) g.updateSim(1 / 30, g.time);
      after.after10s = { t: Math.round(g.time * 10) / 10, contacts: g.aiCtx.stats.coverEntries, nearMiss: g.aiCtx.stats.nearMissAlerts, shots: g.aiCtx.stats.suppressShots, aliveBlue: g.units.filter((u) => u.team === 0 && u.alive).length, aliveRed: g.units.filter((u) => u.team === 1 && u.alive).length, tickets: g.tickets.slice() };
      return { mid, after };
    }
    return { fresh: collect() };
  }, runSeconds);
}

// 全新页首局
const pageFresh = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errsF = []; pageFresh.on('pageerror', (e) => errsF.push(String(e))); pageFresh.on('console', (m) => { if (m.type() === 'error') errsF.push(m.text()); });
await pageFresh.addInitScript(seedInit, 42);
await pageFresh.goto(`${srv.url}/?map=ridge&size=24&nolock=1`, { waitUntil: 'load' });
await pageFresh.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
const fresh = await snapshotPage(pageFresh, 0);
await pageFresh.close();

// 同页打 45s 后重开
const pageRestart = await browser.newPage({ viewport: { width: 960, height: 540 } });
const errsR = []; pageRestart.on('pageerror', (e) => errsR.push(String(e))); pageRestart.on('console', (m) => { if (m.type() === 'error') errsR.push(m.text()); });
await pageRestart.addInitScript(seedInit, 42);
await pageRestart.goto(`${srv.url}/?map=ridge&size=24&nolock=1`, { waitUntil: 'load' });
await pageRestart.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
const restarted = await snapshotPage(pageRestart, 45);
await pageRestart.close();
await browser.close(); srv.srv.close();

const freshS = fresh.fresh, after = restarted.after, mid = restarted.mid;
const issues = [];
const freshBaselineStats = Object.fromEntries(freshS.statsNonZero);
const afterStats = Object.fromEntries(after.statsNonZero);
if (JSON.stringify(freshS.statsNonZero) !== JSON.stringify(after.statsNonZero)) issues.push(`stats after restart differ from fresh baseline: fresh=${JSON.stringify(freshS.statsNonZero)} after=${JSON.stringify(after.statsNonZero)}`);
// 战斗/移动残留计数必须为 0（基线初始 setupSquads 的 guardAssigns/routeRescores 允许与全新页一致）
for (const k of ['coverEntries', 'coverFails', 'coverRepositions', 'stuckEvents', 'routeFails', 'routeSwitchesByScore', 'routeBlockedReroutes', 'combatPins', 'combatHolds', 'boundAdvances', 'flankMoves', 'suppressShots', 'blindSuppressions', 'nearMissAlerts', 'casualtyAlerts', 'entrySwitches']) if ((afterStats[k] ?? 0) !== 0) issues.push(`stat ${k} leftover after restart: ${afterStats[k]}`);
if (after.deathLogLen !== 0) issues.push(`deathLog not empty: ${after.deathLogLen}`);
if (after.coverClaimed !== 0) issues.push(`coverClaims not cleared: ${after.coverClaimed}`);
if (after.squads.length !== freshS.squads.length) issues.push('squad count mismatch');
for (let i = 0; i < freshS.squads.length; i++) {
  const a = freshS.squads[i], b = after.squads[i];
  for (const k of ['id', 'team', 'lane', 'task', 'target', 'entry', 'approach', 'routeVersion', 'routeSwitches']) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) issues.push(`squad ${i} ${k}: fresh=${JSON.stringify(a[k])} after=${JSON.stringify(b[k])}`);
  if (JSON.stringify(a.route) !== JSON.stringify(b.route)) issues.push(`squad ${i} route differs`);
  if (b.routeCooldownUntil !== 0 || b.lastBlockedT !== -99 || b.lastCasualtyT !== -99) issues.push(`squad ${i} cooldown/casualty leftover`);
}
const dirtyAfter = after.units.filter((u) => u.ai.mode !== 'advance' || u.ai.coverIdx !== -1 || u.ai.avoidCoverIdx !== -1 || u.ai.suppressT !== -4 || u.ai.alertT > 0 || Math.abs(u.ai.boundT) > 0.001 || Math.abs(u.ai.boundCd) > 0.001 || u.ai.suppressFireT !== 0 || u.ai.stuckTimer !== 0 || u.ai.stallT !== 0 || u.ai.lastSeenT !== -99);
if (dirtyAfter.length) issues.push(`dirty AI after restart: ${dirtyAfter.length} units`);
for (const u of after.units) {
  if (!u.alive || !u.ai || !after.squads[u.ai.squadId] || after.squads[u.ai.squadId].target !== u.ai.targetPoint || after.squads[u.ai.squadId].entry !== u.ai.entryNode) issues.push(`unit ${u.id} squad/target mismatch`);
}
const result = {
  testedAt: new Date().toISOString(), dist: path.relative(path.resolve('.'), DIST).replace(/\\/g, '/'),
  browserErrors: [...errsF, ...errsR],
  beforeRestart: mid.beforeRestart, afterRestart: { statsNonZero: after.statsNonZero, deathLogLen: after.deathLogLen, coverClaimed: after.coverClaimed, squads: after.squads.length, unitsAlive: after.units.filter((u) => u.alive).length, dirtyAI: dirtyAfter.length },
  freshVsRestart: { squadCount: freshS.squads.length, routesEqual: freshS.squads.every((s, i) => JSON.stringify(s.route) === JSON.stringify(after.squads[i]?.route)), approachesEqual: freshS.squads.every((s, i) => s.approach === after.squads[i]?.approach), routeVersionEqual: freshS.squads.every((s, i) => s.routeVersion === after.squads[i]?.routeVersion) },
  afterRestart10s: after.after10s, issues, pass: issues.length === 0 && [...errsF, ...errsR].length === 0,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log('WOBBLE-004 restart isolation:', OUT, 'PASS=', result.pass, 'issues=', issues.length, 'before=', JSON.stringify(result.beforeRestart), 'after10s=', JSON.stringify(result.afterRestart10s));
if (issues.length) console.log(issues.slice(0, 20).join('\n'));