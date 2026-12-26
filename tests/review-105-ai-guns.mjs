// WOBBLE-029：第三人称 AI 士兵按兵种持不同武器（截图）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const OUT = path.resolve('shots/review-105');
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
await page.goto(`${srv.url}/?map=valley&size=12&nolock=1&adaptive=0&seed=42&class=assault`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__wobble);
await page.click('#btn-start');
await page.waitForTimeout(900);
const res = {};
for (const cls of ['scout', 'support', 'medic', 'engineer']) {
  const ok = await page.evaluate((cls) => {
    const w = window.__wobble, g = w.game; w.god(true);
    const u = g.units.find((x) => x.cls === cls && x.alive && !x.isPlayer && x.rig);
    if (!u) return false;
    u.ai.mode = 'hold'; u.ai.holdT = 999; // 让士兵站定
    w.teleport(u.pos.x + 2.3, u.pos.z + 0.15, Math.atan2(2.3, 0.15));
    w.look(Math.atan2(2.3, 0.15), -0.12);
    return { kind: u.rig.kind, x: u.pos.x, z: u.pos.z };
  }, cls);
  await page.waitForTimeout(250);
  await page.evaluate((cls) => { const w = window.__wobble, g = w.game; const u = g.units.find((x) => x.cls === cls && x.alive && !x.isPlayer && x.rig); if (u) { w.look(Math.atan2(u.pos.x - g.player.pos.x, u.pos.z - g.player.pos.z) * -1, -0.1); w.teleport(u.pos.x + 2.3, u.pos.z + 0.15, 0); w.look(Math.atan2(2.3, 0.15), -0.1); } }, cls);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, `tp-${cls}.png`), clip: { x: 340, y: 140, width: 600, height: 480 } });
  res[cls] = ok;
}
console.log(JSON.stringify(res));
await browser.close(); srv.srv.close();
