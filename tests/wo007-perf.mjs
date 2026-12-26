// WOBBLE-007 性能探针：与 wo005b-perf 同口径，支持 --size 16/24，只跑 default 一档
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || 'dist');
const SIZE = Number(args.size || 16);
const OUT = path.resolve(args.out || `shots/ridge-007/perf-size${SIZE}.json`);
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=${SIZE}&nolock=1&seed=777`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.evaluate(() => {
  const w = window.__wobble, g = w.game, r = g.engine.renderer;
  g.startGame(); g.debugGod(false); g.paused = false; g.state = 'playing'; g.timeScale = 1;
  try { g.playerState.view = 'fps'; } catch { /* noop */ }
  const stats = { update: [], render: [] };
  window.__stats = stats;
  let meshes = 0, instanced = 0, lights = 0, castShadow = 0;
  g.engine.scene.traverse((o) => { if (o.isMesh) { meshes++; if (o.isInstancedMesh) instanced++; if (o.castShadow) castShadow++; } if (o.isLight) lights++; });
  window.__sceneCounts = { meshes, instanced, lights, castShadow };
  const origUpdate = g.updateSim.bind(g);
  g.updateSim = function (dt, time) { const t0 = performance.now(); const r0 = origUpdate(dt, time); stats.update.push(performance.now() - t0); return r0; };
  const origRender = r.render.bind(r);
  r.render = function (s, c) { const t0 = performance.now(); const out = origRender(s, c); stats.render.push(performance.now() - t0); stats.lastCalls = r.info.render.calls; stats.lastTris = r.info.render.triangles; stats.lastGeoms = r.info.memory.geometries; return out; };
});
await page.waitForTimeout(1800);
await page.evaluate(() => { const s = window.__stats; s.update.length = 0; s.render.length = 0; window.__t0 = performance.now(); });
await page.waitForTimeout(4200);
const out = await page.evaluate(() => {
  const s = window.__stats; const elapsed = (performance.now() - window.__t0) / 1000;
  const f = (a) => { if (!a.length) return { n: 0 }; const x = a.slice().sort((p, q) => p - q); return { n: a.length, avg: +(a.reduce((p, q) => p + q, 0) / a.length).toFixed(2), p50: +x[Math.floor(x.length * 0.5)].toFixed(2), p95: +x[Math.floor(x.length * 0.95)].toFixed(2) }; };
  return { update: f(s.update), render: f(s.render), calls: s.lastCalls, tris: s.lastTris, geoms: s.lastGeoms, scene: window.__sceneCounts, pixelRatio: +window.__wobble.game.engine.renderer.getPixelRatio().toFixed(2), fps: +(s.render.length / elapsed).toFixed(1) };
});
const res = { dist: path.relative(path.resolve('.'), DIST).replace(/\\/g, '/'), size: SIZE, errors: errors.length, ...out };
fs.writeFileSync(OUT, JSON.stringify(res, null, 2));
console.log('size', SIZE, 'fps', res.fps, 'calls', res.calls, 'tris', res.tris, 'update', JSON.stringify(res.update), 'render', JSON.stringify(res.render), 'scene', JSON.stringify(res.scene), 'errors', res.errors);
await browser.close(); srv.srv.close();