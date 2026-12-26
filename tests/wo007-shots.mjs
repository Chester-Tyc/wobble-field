// WOBBLE-007《边境界》第一人称地形/结构截图
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-007/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&seed=777&adaptive=0`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing';
  g.timeScale = 0.001;
  try { g.playerState.view = 'fps'; } catch { /* */ }
});
const shots = [
  ['01-a-town-south', -101, 30, -109, 12, 0.0],
  ['02-orchard-to-fold', -70, -8, -57, -33, -0.02],
  ['03-b-hill-from-south', -34, -34, -22, -65, -0.08],
  ['04-b-pump-yard', -29, -57, -22, -64, 0.02],
  ['05-c-bridge-from-west', -28, -10, 15, -6, 0.04],
  ['06-c-east-yard-panorama', 31, -8, -7, -5, 0.02],
  ['07-east-ridge-pass-from-west', 50, -17, 66, -18, 0.03],
  ['08-east-ridge-pass-look-back', 66, -18, 40, -16, 0.02],
  ['09-east-ridge-crest-south', 64, -6, -6, -6, -0.06],
  ['10-east-ridge-flank', 72, 4, 58, -14, -0.04],
  ['11-north-pass-from-west', 11, -58, 30, -58, 0.02],
  ['12-north-pass-east-view', 22, -59, 48, -48, -0.02],
  ['13-d-forest-edge', 36, 56, 21, 70, 0.0],
  ['14-d-rail-yard', 12, 82, 21, 70, 0.0],
  ['15-e-west-road-climb', 88, -13, 64, -18, 0.04],
  ['16-quarry-south', 100, 3, 110, -12, 0.05],
];
const info = [];
for (const [name, x, z, tx, tz, pitch] of shots) {
  const r = await page.evaluate(([x, z, tx, tz, pitch]) => {
    const w = window.__wobble, g = w.game;
    const yaw = Math.atan2(-(tx - x), -(tz - z));
    w.teleport(x, z, yaw); w.look(yaw, pitch);
    return { x: +g.player.pos.x.toFixed(1), y: +g.player.pos.y.toFixed(1), z: +g.player.pos.z.toFixed(1), ground: +w.ground(x, z).toFixed(2), bridge: w.bridge(x, z) };
  }, [x, z, tx, tz, pitch]);
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  info.push({ name, ...r });
}
// 去 HUD 版本（重点 8 张）
await page.evaluate(() => { for (const id of ['hud', 'toast', 'crosshair']) { const el = document.getElementById(id); if (el) el.style.display = 'none'; } });
for (const [name, x, z, tx, tz, pitch] of shots.filter((_, i) => [1, 2, 4, 5, 6, 7, 10, 12].includes(i))) {
  await page.evaluate(([x, z, tx, tz, pitch]) => {
    const w = window.__wobble;
    const yaw = Math.atan2(-(tx - x), -(tz - z));
    w.teleport(x, z, yaw); w.look(yaw, pitch);
  }, [x, z, tx, tz, pitch]);
  await page.waitForTimeout(160);
  await page.screenshot({ path: path.join(OUT, `${name}-nohud.png`) });
}
// 实机混战画面（跑 45s AI 后从 C 南侧看院内，检验远景 LOD 士兵外观）
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  for (const id of ['hud', 'toast', 'crosshair']) { const el = document.getElementById(id); if (el) el.style.display = ''; }
  g.timeScale = 1;
  g.debugRunSim(45, 2, 1 / 30);
  g.timeScale = 0.001;
  w.teleport(-26, 8, Math.atan2(-(14 - (-26)), -(-8 - 8))); w.look(Math.atan2(-40, 16), 0.0);
});
await page.waitForTimeout(260);
await page.screenshot({ path: path.join(OUT, '17-live-c-east-45s.png') });
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({ errors, info }, null, 2));
console.log(JSON.stringify({ errors, info }, null, 2));
await browser.close(); srv.srv.close();
