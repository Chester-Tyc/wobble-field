// WOBBLE-004 性能粗测：同一无头 SwiftShader 环境，W003A 基线 vs W004，30s 固定 30Hz AI 模拟 updateSim 耗时与渲染 1 帧耗时。
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const ROOT = path.resolve('.');
const OUT = path.join(ROOT, 'shots', 'ridge-004a', 'perf.json');
function seedFn(seed) { let a = seed >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const browser = await launchBrowser();
async function measure(label, dist, seconds = 30) {
  const srv = await startStatic(dist);
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = []; page.on('pageerror', (e) => errs.push(String(e)));
  await page.addInitScript(seedFn, 20261222);
  await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  const r = await page.evaluate((seconds) => {
    const w = window.__wobble, g = w.game;
    let a = 20261222 >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    const dt = 1 / 30, steps = Math.round(seconds / dt), times = [];
    // warmup 90 steps
    for (let i = 0; i < 90; i++) g.updateSim(dt, g.time);
    for (let i = 0; i < steps; i++) { const t0 = performance.now(); g.updateSim(dt, g.time); times.push(performance.now() - t0); }
    const sorted = [...times].sort((x, y) => x - y);
    const avg = times.reduce((x, y) => x + y, 0) / times.length;
    const p95 = sorted[Math.floor(sorted.length * 0.95)], max = sorted[sorted.length - 1];
    const renderTimes = [];
    for (let i = 0; i < 8; i++) { const t0 = performance.now(); g.engine.renderer.render(g.engine.scene, g.engine.camera); renderTimes.push(performance.now() - t0); }
    const rs = [...renderTimes].sort((x, y) => x - y);
    const ri = g.engine.renderer.info;
    return {
      simulatedSeconds: seconds, steps, updateAvgMs: Math.round(avg * 100) / 100, updateP95Ms: Math.round(p95 * 100) / 100, updateMaxMs: Math.round(max * 100) / 100,
      renderMedianMs: Math.round(rs[Math.floor(rs.length / 2)] * 100) / 100, renderMaxMs: Math.round(rs[rs.length - 1] * 100) / 100,
      drawCalls: ri.render.calls, triangles: ri.render.triangles, alive: g.units.filter((u) => u.alive).length,
      tickets: g.tickets.map((v) => Math.round(v)), owners: g.pointOwner.slice(),
      stuckEvents: g.aiCtx.stats.stuckEvents, contacts: undefined,
    };
  }, seconds);
  await page.close(); srv.srv.close();
  return { label, dist: path.relative(ROOT, dist).replace(/\\/g, '/'), browserErrors: errs.length, ...r };
}
const base = await measure('W003A_baseline', path.resolve('tests/baseline-003a-dist'));
const w004 = await measure('W004', DIST_NEW);
await browser.close();
const result = { note: '无头 SwiftShader 粗测；W003A 与 W004 同机、同种子、同 30s AI 模拟步，不代表真机 GPU；W004 新增 AI/路线计算，以 p95 与是否超出 33.3ms 帧预算为重点。', runs: [base, w004], delta: { updateAvgMs: Math.round((w004.updateAvgMs - base.updateAvgMs) * 100) / 100, updateP95Ms: Math.round((w004.updateP95Ms - base.updateP95Ms) * 100) / 100, drawCalls: w004.drawCalls - base.drawCalls, triangles: w004.triangles - base.triangles } };
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));