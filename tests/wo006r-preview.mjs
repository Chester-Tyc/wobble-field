// 无 HUD 实机大厅预览图：B 泵站台地视窗
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('public/previews/duanling-front.png');
const srv = await startStatic(DIST); const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=42&adaptive=0`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 0.001;
  try { g.playerState.view = 'fps'; } catch { /* */ }
  for (const id of ['hud', 'toast']) { const el = document.getElementById(id); if (el) el.style.display = 'none'; }
  const x = -39, z = -50, tx = -21, tz = -65;
  const yaw = Math.atan2(-(tx - x), -(tz - z));
  w.teleport(x, z, yaw); w.look(yaw, -0.02);
});
await page.waitForTimeout(350);
await page.screenshot({ path: OUT });
fs.writeFileSync(path.resolve('shots/ridge-006r/visual/lobby-front-nohud.png'), fs.readFileSync(OUT));
fs.copyFileSync(path.resolve('shots/ridge-006r/map-topdown.png'), path.resolve('public/previews/duanling-overview.png'));
console.log('preview written', errors);
await browser.close(); srv.srv.close();