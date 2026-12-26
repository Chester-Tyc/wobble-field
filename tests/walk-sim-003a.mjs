// WOBBLE-003A 高路/低路连续推进取证：W003A_ROUTE=high|low，W003A_GOD=1 可补步行通过性。
// 不传送、不锁血、不隐藏 HUD；玩家阵亡照实记录；god 仅用于阵亡后的可走性补充。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = process.env.W003A_DIST ? path.resolve(process.env.W003A_DIST) : DIST_NEW;
const ROUTE_KIND = process.env.W003A_ROUTE === 'low' ? 'low' : 'high';
const DEFAULT_OUT = path.join(ROOT, 'shots', 'ridge-003a', `walk-${ROUTE_KIND}${process.env.W003A_GOD === '1' ? '-god' : ''}`);
const OUT = process.env.W003A_OUT ? path.resolve(process.env.W003A_OUT) : DEFAULT_OUT;
const GOD = process.env.W003A_GOD === '1';
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
const SEED = 20261222;
const DT = 1 / 30;

const COMMON = [
  [-186, 34, 'town_w'], [-178, 33, 'town_sw'], [-164, 30, 'town_mid'],
  [-152, 28.5, 'town_ce'], [-142, 27, 'town_c2'], [-132, 25, 'town_e1'],
  [-123, 18, 'town_e2'], [-116, 10, 'pass_w'], [-107, 0, 'pass_cut'],
  [-93, -10, 'pass_e'], [-76, -14, 'rd_w1'], [-55, -15, 'rd_w2'],
  [-47, -13, 'bend_entry'], [-40, -9, 'look_shoulder'], [-33, -5, 'high_fork'],
];
const HIGH_ROUTE = [
  ...COMMON,
  [-28, -5.8, 'high_rush_1'], [-23, -3.4, 'high_rush_2'], [-18, -1.8, 'bridge_west'],
  [-15, -1, 'C_bridge_w'], [-7, -0.4, 'bridge_deck'], [0, 0, 'C_mid'],
];
const LOW_ROUTE = [
  ...COMMON,
  [-31, -8, 'C_out_fork'], [-29, -14, 'ditch_top'], [-20, -12, 'ditch_ramp_w'],
  [-15, -11, 'ditch_ramp'], [-5, -7, 'ditch_w'], [-3.6, 0, 'ford'],
];
const ROUTE = ROUTE_KIND === 'low' ? LOW_ROUTE : HIGH_ROUTE;

const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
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
}, SEED);
await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
await page.waitForTimeout(400);
await page.click('#btn-start');
await page.waitForFunction(() => window.__wobble.game.state === 'playing', null, { timeout: 30000 });
await page.evaluate((god) => {
  const g = window.__wobble.game;
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.timeScale = 1;
  g.paused = false;
  if (god) window.__wobble.god?.(true);
  document.getElementById('hud')?.style.setProperty('display', '');
}, GOD);

const frames = [];
const samples = [];
let wi = 0;
let simTime = 0;
let lastShotSec = -1;
let death = null;
let endReason = 'max-steps';
let lastProgressAt = 0;
let lastPos = null;
const MAX_STEPS = 4200; // 140 sim-seconds

async function stepChunk(target, steps = 5) {
  return page.evaluate(([tx, tz, n, dt]) => {
    const w = window.__wobble;
    const g = w.game;
    const inp = g.engine.input;
    inp.down.clear();
    inp.down.add('KeyW');
    inp.down.add('ShiftLeft');
    const p0 = { x: g.player.pos.x, z: g.player.pos.z, hp: g.player.health };
    const cpu0 = performance.now();
    for (let i = 0; i < n; i++) {
      const p = g.player.pos;
      g.debugSetLook(Math.atan2(-(tx - p.x), -(tz - p.z)), 0);
      g.handlePlayerInput(dt, dt);
      g.updateSim(dt, g.time);
      inp.endFrame();
    }
    const p = g.player.pos;
    const ri = g.engine.renderer.info;
    const render0 = performance.now();
    g.engine.renderer.render(g.engine.scene, g.engine.camera);
    const renderMs = +(performance.now() - render0).toFixed(2);
    return {
      x: p.x, y: p.y, z: p.z, hp: g.player.health, alive: g.player.alive, state: g.state,
      moved: Math.hypot(p.x - p0.x, p.z - p0.z), damage: p0.hp - g.player.health,
      cpuMs: +(performance.now() - cpu0).toFixed(2), renderMs,
      calls: ri.render.calls, triangles: ri.render.triangles,
      tickets: g.matchTickets ? [...g.matchTickets] : null,
    };
  }, [target[0], target[1], steps, DT]);
}

for (let step = 0; step < MAX_STEPS && wi < ROUTE.length; step += 5) {
  const target = ROUTE[wi];
  const st = await stepChunk(target, 5);
  simTime = +((step + 5) * DT).toFixed(2);
  samples.push({ t: simTime, target: target[2], ...st });

  if (!st.alive || st.state === 'dead' || st.state === 'death') {
    death = { t: simTime, ...st };
    const file = `death-${simTime.toFixed(1)}s.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 74 });
    frames.push({ t: simTime, file, x: st.x, y: st.y, z: st.z, hp: st.hp, target: target[2], death: true });
    endReason = 'player-dead';
    break;
  }

  if (lastPos && Math.hypot(st.x - lastPos.x, st.z - lastPos.z) > 0.45) lastProgressAt = simTime;
  lastPos = { x: st.x, z: st.z };
  if (simTime - lastProgressAt > 10) {
    endReason = `stuck-near-${target[2]}`;
    const file = `stuck-${target[2]}-${simTime.toFixed(1)}s.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 74 });
    frames.push({ t: simTime, file, x: st.x, y: st.y, z: st.z, hp: st.hp, target: target[2], stuck: true });
    break;
  }

  const d = Math.hypot(target[0] - st.x, target[1] - st.z);
  const arriveRadius = target[2] === 'C_mid' || target[2] === 'ford' ? 2.2 : 1.55;
  if (d < arriveRadius) wi++;

  if (simTime - lastShotSec >= 1 || wi >= ROUTE.length) {
    lastShotSec = simTime;
    const file = `frame-${String(frames.length).padStart(3, '0')}-${simTime.toFixed(1)}s.jpg`;
    await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 72 });
    frames.push({ t: simTime, file, x: +st.x.toFixed(2), y: +st.y.toFixed(2), z: +st.z.toFixed(2), hp: +st.hp.toFixed(1), target: target[2], calls: st.calls, triangles: st.triangles });
  }
}

await page.evaluate(() => window.__wobble.game.engine.input.down.clear()).catch(() => {});
const arrived = wi >= ROUTE.length;
if (arrived) {
  const file = `arrived-${ROUTE_KIND}.jpg`;
  await page.screenshot({ path: path.join(OUT, file), type: 'jpeg', quality: 76 });
  frames.push({ t: simTime, file, arrived: true });
  endReason = `arrived-${ROUTE_KIND}`;
}

const renderer = await page.evaluate(() => {
  const gl = document.querySelector('canvas')?.getContext('webgl2');
  const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
  return dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : 'unknown';
});
const damageEvents = samples.filter((s, i) => s.damage > 0 && (i === 0 || s.damage !== samples[i - 1].damage));
const calls = frames.filter((f) => Number.isFinite(f.calls)).map((f) => f.calls);
const tris = frames.filter((f) => Number.isFinite(f.triangles)).map((f) => f.triangles);
const cpu = samples.map((s) => s.cpuMs);
const renderCpu = samples.map((s) => s.renderMs).filter(Number.isFinite);
const median = (xs) => { const a = [...xs].sort((x, y) => x - y); return a[Math.floor(a.length / 2)]; };
const p95 = (xs) => { const a = [...xs].sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor(a.length * 0.95))]; };
const result = {
  version: await page.evaluate(() => window.__wobble.world().version),
  seed: SEED,
  route: ROUTE_KIND,
  mode: GOD ? `god-${ROUTE_KIND}-route-walkability` : `normal-nogod-${ROUTE_KIND}-walk`,
  stepHz: 30,
  durationSimSec: simTime,
  endReason,
  arrived,
  reachedIndex: wi,
  reached: ROUTE.slice(0, wi).map((p) => p[2]),
  death,
  minHp: samples.length ? Math.min(...samples.map((s) => s.hp)) : null,
  damageChunkCount: damageEvents.length,
  frames,
  drawCalls: calls.length ? { median: median(calls), max: Math.max(...calls) } : null,
  triangles: tris.length ? { median: median(tris), max: Math.max(...tris) } : null,
  updateCpuMsPer5Steps: cpu.length ? { median: median(cpu), p95: p95(cpu), max: Math.max(...cpu) } : null,
  renderCpuMsPerChunk: renderCpu.length ? { median: median(renderCpu), p95: p95(renderCpu), max: Math.max(...renderCpu) } : null,
  renderer,
  errors,
  note: '固定 30Hz 正常模拟步长连续推进；未传送、未锁血、未隐藏 HUD。截图之间由真实 WebGL 渲染输出；SwiftShader 下不把截图墙钟间隔当作用户帧率。',
};
fs.writeFileSync(path.join(OUT, 'walk.json'), JSON.stringify(result, null, 2));
console.log(JSON.stringify({ endReason, arrived, simTime, death, minHp: result.minHp, frames: frames.length, drawCalls: result.drawCalls, cpu: result.updateCpuMsPer5Steps, renderCpu: result.renderCpuMsPerChunk }, null, 2));
await browser.close();
srv.srv.close();
if (errors.length) process.exitCode = 1;
