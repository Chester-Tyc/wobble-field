// WOBBLE-003 六机位环境美术对照：同种子/坐标/朝向/FOV/分辨率。
// 用法：node tests/shots-003.mjs before|after
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const LABEL = process.argv[2] === 'after' ? 'after' : 'before';
const SHOTS = path.join(ROOT, 'shots', 'ridge-003');
fs.mkdirSync(SHOTS, { recursive: true });
const ROCK_SEED = 20261222;
const GAME_SEED = 20261222;

// 玩家眼位（x,z）与观察目标（x,y,z）。y 为世界绝对高度；相机由地面/桥面 +1.62 得到。
const CAMERAS = [
  { id: '01-town-street', name: '西镇主街', x: -164, z: 30, tx: -145, ty: 5.1, tz: 25.2 },
  { id: '02-pass-entry', name: '山口入弯', x: -118, z: 11, tx: -101, ty: 8.4, tz: -1.5 },
  { id: '03-pass-exit-bridge', name: '出弯见桥', x: -72, z: -14, tx: -2, ty: 5.8, tz: -1 },
  { id: '04-bridgehead-fork', name: '桥头岔路', x: -31, z: -13, tx: 1, ty: 5.2, tz: -1 },
  { id: '05-under-bridge', name: '桥下沟底', x: -3.6, z: -7, tx: 13, ty: 1.0, tz: 0.4 },
  { id: '06-east-bank-lookback', name: '东岸回望大桥', x: 30, z: 9, tx: -8, ty: 5.0, tz: -1 },
];

function initSeed(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const yawPitch = (ex, ey, ez, tx, ty, tz) => {
  const dx = tx - ex, dy = ty - ey, dz = tz - ez;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};
const pct = (xs, p) => {
  const a = [...xs].sort((x, y) => x - y);
  return a[Math.min(a.length - 1, Math.max(0, Math.ceil(a.length * p) - 1))];
};

const srv = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript(initSeed, ROCK_SEED);
await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
await page.waitForTimeout(500);

const boot = await page.evaluate((seed) => {
  const w = window.__wobble, g = w.game;
  let a = seed >>> 0;
  Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.startGame();
  g.state = 'playing';
  g.timeScale = 0;
  w.god(true);
  const hud = document.getElementById('hud'); if (hud) hud.style.display = 'none';
  const toast = document.getElementById('toast'); if (toast) toast.style.display = 'none';
  const info = w.world();
  return { version: info.version, map: info.map, rockSignature: info.rockSignature, coverPoints: info.coverPoints, navEdges: info.navEdges, tickets: g.matchTickets ? [...g.matchTickets] : null };
}, GAME_SEED);

const records = [];
for (const c of CAMERAS) {
  const rec = await page.evaluate(async (c) => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    g.debugTeleport(c.x, c.z);
    const p = g.player.pos;
    const groundY = w.ground(c.x, c.z);
    const bridgeY = w.bridge ? w.bridge(c.x, c.z) : null;
    const eyeY = p.y + 1.62;
    const a = (() => { const dx = c.tx - p.x, dy = c.ty - eyeY, dz = c.tz - p.z; return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }; })();
    g.debugSetLook(a.yaw, a.pitch);
    await new Promise((r) => setTimeout(r, 650));
    const cam = g.engine.camera;
    const eye = cam.position.toArray();
    const dir = cam.getWorldDirection(new V()).toArray();
    const los = g.world.blockedLOS(new V(eye[0], eye[1], eye[2]), new V(c.tx, c.ty, c.tz));
    // 渲染帧耗时：暂停模拟但渲染循环仍运行；采样 120 个 rAF。
    const dts = [];
    let last = performance.now();
    await new Promise((resolve) => {
      let n = 0;
      function tick(now) {
        dts.push(now - last); last = now; n++;
        if (n >= 30) resolve(); else requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
    const ri = g.engine.renderer.info;
    return {
      ...c, groundY, bridgeY, playerY: +p.y.toFixed(3), eye: eye.map((v) => +v.toFixed(3)), dir: dir.map((v) => +v.toFixed(4)),
      yaw: +a.yaw.toFixed(5), pitch: +a.pitch.toFixed(5), targetBlocked: los,
      fov: cam.fov, frameMs: { median: +dts.slice(10).sort((x, y) => x - y)[Math.floor(dts.slice(10).length / 2)].toFixed(2), p95: +[...dts.slice(10)].sort((x, y) => x - y)[Math.ceil(dts.slice(10).length * 0.95) - 1].toFixed(2) },
      render: { calls: ri.render.calls, triangles: ri.render.triangles, geometries: ri.memory.geometries, textures: ri.memory.textures },
    };
  }, c);
  const file = `${c.id}-${LABEL}.png`;
  await page.screenshot({ path: path.join(SHOTS, file), type: 'png' });
  records.push({ ...rec, file });
  console.log(`${LABEL} ${c.id} eye=${rec.eye.join(',')} blocked=${rec.targetBlocked} med=${rec.frameMs.median}ms p95=${rec.frameMs.p95} calls=${rec.render.calls}`);
}

const env = await page.evaluate(() => {
  const c = document.querySelector('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  const dbg = gl?.getExtension('WEBGL_debug_renderer_info');
  return {
    userAgent: navigator.userAgent,
    viewport: { w: innerWidth, h: innerHeight, dpr: devicePixelRatio },
    webglRenderer: dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : (gl ? gl.getParameter(gl.RENDERER) : 'unknown'),
    webglVersion: gl ? gl.getParameter(gl.VERSION) : 'none',
  };
});
const out = { label: LABEL, time: new Date().toISOString(), boot, env, cameras: records, errors };
fs.writeFileSync(path.join(SHOTS, `cameras-${LABEL}.json`), JSON.stringify(out, null, 2));
await browser.close();
srv.srv.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`saved ${LABEL} six shots to ${SHOTS}`);
