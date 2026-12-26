// WOBBLE-006R 五区第一人称美术/空间截图（去 HUD 可认区）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-006r/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=777&adaptive=0`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing';
  g.timeScale = 0.001; // 保渲染、基本冻结 AI
  try { g.playerState.view = 'fps'; } catch { /* */ }
});
const shots = [
  ['A-town-west', -132, 16, -109, 12, 0],
  ['A-town-yard', -101, 16, -109, 12, 0],
  ['A-town-street', -100, 4, -115, 12, 0],
  ['B-pump-north', -36, -49, -22, -65, -0.03],
  ['B-pump-yard', -29, -57, -22, -64, 0.02],
  ['C-bridge-west', -27, -12, -7, -5, 0.06],
  ['C-customs-east', 26, -6, -7, -5, 0.04],
  ['C-under-river', -2, 14, 0, -9, 0.1],
  ['D-rail-west', 6, 58, 21, 70, 0],
  ['D-rail-yard', 23, 80, 21, 70, 0],
  ['E-quarry-south', 100, 3, 110, -12, 0.05],
  ['E-quarry-west', 90, -12, 110, -12, 0.03],
  ['overview-ridge-C', -30, -24, 10, -10, -0.05],
];
const info = [];
for (const [name, x, z, tx, tz, pitch] of shots) {
  const r = await page.evaluate(([x, z, tx, tz, pitch]) => {
    const w = window.__wobble, g = w.game;
    const dx = tx - x, dz = tz - z;
    const yaw = Math.atan2(-dx, -dz);
    w.teleport(x, z, yaw); w.look(yaw, pitch);
    return { x: g.player.pos.x, y: g.player.pos.y, z: g.player.pos.z, ground: w.ground(x, z), bridge: w.bridge(x, z) };
  }, [x, z, tx, tz, pitch]);
  await page.waitForTimeout(180);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
  info.push({ name, ...r });
}
// P2：去 HUD 版本（五区每区 ≥2 张可认区）
await page.evaluate(() => { for (const id of ['hud', 'toast']) { const el = document.getElementById(id); if (el) el.style.display = 'none'; } });
for (const [name, x, z, tx, tz, pitch] of shots.filter((s) => ['A-town-street', 'A-town-yard', 'B-pump-north', 'B-pump-yard', 'C-bridge-west', 'C-customs-east', 'D-rail-yard', 'D-rail-west', 'E-quarry-west', 'E-quarry-south'].includes(s[0]))) {
  await page.evaluate(([x, z, tx, tz, pitch]) => {
    const w = window.__wobble, g = w.game;
    const yaw = Math.atan2(-(tx - x), -(tz - z));
    w.teleport(x, z, yaw); w.look(yaw, pitch);
    void g;
  }, [x, z, tx, tz, pitch]);
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, `${name}-nohud.png`) });
}
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({ errors, info }, null, 2));
console.log(JSON.stringify({ errors, info }, null, 2));
await browser.close(); srv.srv.close();