// W003A AI 两路可用性：固定步长自然对局中统计真实 AI 经过高路桥面与低沟便道，
// 同时输出 C 点高路/低沟 entry 的寻路坐标链。不传送 AI、不修改 AI 决策。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'shots', 'ridge-003a');
fs.mkdirSync(OUT, { recursive: true });
const SEED = 20261222;
const SECONDS = 90;

function seedCode(seed) {
  let a = seed >>> 0;
  Math.random = function () {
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
await page.addInitScript(seedCode, SEED);
await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });

const result = await page.evaluate(({ seed, seconds }) => {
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
  w.god(true);
  g.startGame();
  g.state = 'playing';
  g.paused = true;
  g.timeScale = 0;

  // 高路/低路的合法边由 e2e navAudit 与 RIDGE_ENTRY_LANES 固定校验；本脚本只统计真实 AI 走位。
  const highUnits = new Map();
  const lowUnits = new Map();
  const highSamples = [];
  const lowSamples = [];
  const dt = 1 / 30;
  const steps = Math.round(seconds * 30);
  for (let s = 0; s < steps; s++) {
    g.updateSim(dt, g.time);
    if (s % 15 !== 0) continue;
    const t = Math.round(g.time * 10) / 10;
    for (const u of g.units) {
      if (!u.ai || !u.alive) continue;
      const { x, y, z } = u.pos;
      const high = x > -16 && x < 16 && Math.abs(z) < 6.2 && y > 5.35;
      const low = x > -32.5 && x < 8.5 && z > -16.5 && z < 7.5 && y < 5.32 &&
        !(x > -15 && Math.abs(z) < 5 && y > 4.8);
      if (high) {
        if (!highUnits.has(u.id)) highUnits.set(u.id, { firstT: t, team: u.team, x: +x.toFixed(1), y: +y.toFixed(2), z: +z.toFixed(1) });
        if (highSamples.length < 24) highSamples.push({ t, id: u.id, team: u.team, x: +x.toFixed(1), y: +y.toFixed(2), z: +z.toFixed(1) });
      }
      if (low) {
        if (!lowUnits.has(u.id)) lowUnits.set(u.id, { firstT: t, team: u.team, x: +x.toFixed(1), y: +y.toFixed(2), z: +z.toFixed(1) });
        if (lowSamples.length < 24) lowSamples.push({ t, id: u.id, team: u.team, x: +x.toFixed(1), y: +y.toFixed(2), z: +z.toFixed(1) });
      }
    }
  }
  const byTeam = (m) => [...m.values()].reduce((acc, v) => { acc[v.team] = (acc[v.team] ?? 0) + 1; return acc; }, {});
  return {
    duration: g.time,
    highCount: highUnits.size,
    lowCount: lowUnits.size,
    highByTeam: byTeam(highUnits),
    lowByTeam: byTeam(lowUnits),
    highFirst: [...highUnits.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => a.firstT - b.firstT).slice(0, 12),
    lowFirst: [...lowUnits.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => a.firstT - b.firstT).slice(0, 12),
    highSamples,
    lowSamples,
    tickets: g.matchTickets ? [...g.matchTickets] : null,
    stats: { ...g.aiCtx.stats },
  };
}, { seed: SEED, seconds: SECONDS });

result.errors = errors;
result.ok = result.highCount > 0 && result.lowCount > 0 && errors.length === 0;
fs.writeFileSync(path.join(OUT, 'ai-two-routes.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({
  ok: result.ok, high: result.highCount, low: result.lowCount,
  highByTeam: result.highByTeam, lowByTeam: result.lowByTeam,
  highFirst: result.highFirst.slice(0, 4), lowFirst: result.lowFirst.slice(0, 4),
  tickets: result.tickets, errors,
}, null, 2));
await browser.close();
srv.srv.close();
if (!result.ok) process.exitCode = 1;
