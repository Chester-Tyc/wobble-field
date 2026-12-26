// WOBBLE-009 实机截图 + 玩家四兵种武器核对：大厅兵种卡 / 四兵种第一人称持枪 / 开火扣弹
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-009/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const info = [];
// 1) 大厅选兵种截图（侦察兵高亮）
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=16&class=scout`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, 'lobby-class-scout.png') });
  // 切到医疗兵高亮也看一眼（直接改 query 重载）
  await page.goto(`${srv.url}/?map=ridge&size=16&class=medic`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(OUT, 'lobby-class-medic.png') });
  await page.close();
}
// 2) 四兵种第一人称持枪 + 开火核验
for (const cls of ['assault', 'medic', 'support', 'scout']) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=${cls}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  const res = await page.evaluate((cls) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 0.001;
    try { g.playerState.view = 'fps'; } catch { /* */ }
    const yaw = Math.atan2(-(-7 - (-42)), -(-5 - (-18)));
    w.teleport(-42, -18, yaw); w.look(yaw, 0.02);
    const p0 = w.snapshot().player;
    // 真实走一遍开火链路：playerFire(wdef) → 扣弹 / 冷却 / 后坐 / 曳光
    const wd = w.weapons()[p0.weapon];
    const before = g.playerState.ammo[p0.weapon];
    let shot = 0;
    try {
      for (let i = 0; i < 3; i++) { g.playerFire(wd); shot++; }
    } catch (e) { /* 记录 */ }
    const after = g.playerState.ammo[p0.weapon];
    const cool = g.playerState.cooldown[p0.weapon];
    return { cls, weapon: p0.weapon, weaponName: wd ? wd.name : '', auto: wd ? wd.auto : null, dmg: wd ? wd.damage : null, mag: wd ? wd.magSize : null,
      ammoBefore: before, ammoAfter: after, fired: shot, cooldownAfter: Math.round(cool * 100) / 100, recoilKick: Math.round(g.playerState.recoilKick * 100) / 100,
      grenades: g.playerState.grenades, maxGrenades: g.playerState.maxGrenades, fireInterval: wd ? wd.fireInterval : null, spreadHip: wd ? wd.spreadHip : null, adsFov: wd ? wd.adsFov : null };
  }, cls);
  await page.waitForTimeout(350);
  await page.screenshot({ path: path.join(OUT, `fps-${cls}.png`) });
  info.push(res);
  console.log(JSON.stringify(res));
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({ errors, info }, null, 2));
console.log('errors', errors.length);