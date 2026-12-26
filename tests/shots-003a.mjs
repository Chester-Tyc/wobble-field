// WOBBLE-003A 第一人称灰模/实装机位取证：真实眼高、正常 FOV、隐藏调试 HUD。
// 用法：node tests/shots-003a.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'ridge-003a');
fs.mkdirSync(SHOTS, { recursive: true });
const SEED = 20261222;

const CAMERAS = [
  { id: '01-s-bend-entry', name: '南弯入弯', x: -55, z: -15, tx: -34, ty: 5.5, tz: -5 },
  { id: '02-reverse-slope-stop', name: '反坡观察停步点', x: -43.5, z: -11.7, tx: -10, ty: 6.0, tz: -1 },
  { id: '03-old-pass-exit-match', name: 'W003 同机位出弯对照', x: -72, z: -14, tx: -2, ty: 5.8, tz: -1 },
  { id: '04-fork-bridge-first-read', name: '岔口首次读桥', x: -32, z: -8.8, tx: -2, ty: 5.7, tz: -0.5 },
  { id: '05-high-rush-shoulder', name: '高路短冲坡肩', x: -25, z: -4.2, tx: 4, ty: 6.0, tz: 0 },
  { id: '06-low-cut-entrance', name: '左下沟便道断口', x: -30.2, z: -10.2, tx: -12, ty: 3.2, tz: -9.2 },
  { id: '07-low-route-gully', name: '低路沟底推进', x: -18, z: -12, tx: -3.6, ty: -0.2, tz: 0 },
  { id: '08-bridge-abutment-height', name: '桥台高差与冲刷沟', x: -12.5, z: -8.2, tx: 1, ty: 2.2, tz: 0 },
  { id: '09-east-bank-exit', name: '东岸出口回望', x: 18, z: 8, tx: -8, ty: 5.8, tz: -1 },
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

const srv = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1600, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.addInitScript(initSeed, SEED);
await page.goto(srv.url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
await page.waitForTimeout(400);

const boot = await page.evaluate((seed) => {
  const w = window.__wobble, g = w.game;
  let a = seed >>> 0;
  Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
  g.startGame();
  g.state = 'playing';
  g.timeScale = 0;
  w.god(true);
  document.getElementById('hud')?.style.setProperty('display', 'none');
  document.getElementById('toast')?.style.setProperty('display', 'none');
  const info = w.world();
  return { version: info.version, coverPoints: info.coverPoints, navNodes: info.navNodes, navEdges: info.navEdges, navInvalid: info.navEdgesInvalid };
}, SEED);

const records = [];
for (const c of CAMERAS) {
  const rec = await page.evaluate(async (c) => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    g.debugTeleport(c.x, c.z);
    const p = g.player.pos;
    const groundY = w.ground(c.x, c.z);
    const bridgeY = w.bridge(c.x, c.z);
    const eyeY = p.y + 1.62;
    const dx = c.tx - p.x, dy = c.ty - eyeY, dz = c.tz - p.z;
    const yaw = Math.atan2(-dx, -dz);
    const pitch = Math.atan2(dy, Math.hypot(dx, dz));
    g.debugSetLook(yaw, pitch);
    await new Promise((r) => setTimeout(r, 500));
    const eye = g.engine.camera.position.toArray();
    const los = g.world.blockedLOS(new V(eye[0], eye[1], eye[2]), new V(c.tx, c.ty, c.tz));
    const ri = g.engine.renderer.info;
    return {
      ...c, groundY, bridgeY, playerY: +p.y.toFixed(3), eye: eye.map((v) => +v.toFixed(3)),
      yaw: +yaw.toFixed(5), pitch: +pitch.toFixed(5), targetBlocked: los,
      render: { calls: ri.render.calls, triangles: ri.render.triangles },
    };
  }, c);
  const file = `${c.id}.png`;
  await page.screenshot({ path: path.join(SHOTS, file), type: 'png' });
  records.push({ ...rec, file });
  console.log(`${c.id} y=${rec.playerY} blocked=${rec.targetBlocked} calls=${rec.render.calls}`);
}

const out = { time: new Date().toISOString(), boot, cameras: records, errors };
fs.writeFileSync(path.join(SHOTS, 'cameras-003a.json'), JSON.stringify(out, null, 2));
await browser.close();
srv.srv.close();
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`saved ${CAMERAS.length} W003A cameras to ${SHOTS}`);
