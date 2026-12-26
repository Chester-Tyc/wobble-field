// WOBBLE-009A 验证：局内（阵亡后的部署界面）换兵种——真实死亡→慢镜→部署界面点击兵种卡→部署→武器/手雷/模型切换
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-009/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const log = {};
// 开局：玩家=突击
await page.evaluate(() => { const w = window.__wobble, g = w.game; g.startGame(); g.paused = false; g.state = 'playing'; g.timeScale = 1; });
await page.waitForTimeout(300);
log.aliveStart = await page.evaluate(() => { const s = window.__wobble.snapshot().player; return { state: window.__wobble.game.state, cls: s.playerClass, weapon: s.weapon, ammo: s.ammo, grenades: s.grenades, selectable: s.classSelectable }; });
// 活着时调用 setPlayerClass 应被拒绝
log.aliveSwitch = await page.evaluate(() => { const g = window.__wobble.game; const ok = g.setPlayerClass('scout'); return { ok, cls: g.playerClass }; });
// 真实阵亡：让最近的敌人击杀玩家（走 killUnit → dead 慢镜）
log.kill = await page.evaluate(() => { const w = window.__wobble, g = w.game; const e = w.nearestEnemy(); if (!e) return { err: 'no enemy' }; for (const u of g.units) if (u.team === 0 && u.cls === 'medic') { u.pos.x += 80; u.pos.z += 80; } w.killPlayerBy(e.id); return { state: g.state, killer: e.name }; });
// 等慢镜播完自动进入部署界面
await page.waitForFunction(() => window.__wobble.game.state === 'deploy', null, { timeout: 12000 });
await page.waitForTimeout(400);
log.deployBefore = await page.evaluate(() => {
  const g = window.__wobble.game;
  const act = document.querySelector('.deploy-cls.active');
  return { state: g.state, cls: g.playerClass, activeBtn: act ? act.dataset.cls : null, desc: (document.getElementById('deploy-cls-desc') || {}).textContent || '' };
});
await page.screenshot({ path: path.join(OUT, 'deploy-class-assault.png') });
// 点击真实按钮：医疗兵
await page.click('.deploy-cls[data-cls="medic"]');
await page.waitForTimeout(250);
log.afterClickMedic = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const s = w.snapshot().player; const act = document.querySelector('.deploy-cls.active');
  return { cls: g.playerClass, playerUnitCls: g.player.cls, weapon: s.weapon, maxGrenades: s.maxGrenades, ammo: s.ammo, activeBtn: act ? act.dataset.cls : null, desc: (document.getElementById('deploy-cls-desc') || {}).textContent || '' };
});
await page.screenshot({ path: path.join(OUT, 'deploy-class-medic.png') });
// 再点侦察兵，然后选点部署
await page.click('.deploy-cls[data-cls="scout"]');
await page.waitForTimeout(200);
log.afterClickScout = await page.evaluate(() => { const w = window.__wobble, g = w.game; const s = w.snapshot().player; return { cls: g.playerClass, weapon: s.weapon, maxGrenades: s.maxGrenades, activeBtn: (document.querySelector('.deploy-cls.active') || { dataset: {} }).dataset.cls }; });
await page.screenshot({ path: path.join(OUT, 'deploy-class-scout.png') });
// 选择基地并空降
log.afterDeploy = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  w.selectDeploy(w.deployHome); w.confirmDeploy();
  const s = w.snapshot().player;
  return { state: g.state, alive: s.alive, cls: s.playerClass, unitCls: g.player.cls, weapon: s.weapon, ammo: s.ammo, grenades: s.grenades, maxGrenades: s.maxGrenades };
});
// 重生后活着又不能再换
log.aliveAgain = await page.evaluate(() => { const g = window.__wobble.game; const ok = g.setPlayerClass('support'); return { ok, cls: g.playerClass, weapon: g.playerState.weapon }; });
// 开火链路确认新兵种武器生效（继续真实扣弹）
log.fireAfterSwitch = await page.evaluate(() => { const w = window.__wobble, g = w.game; const wd = w.weapons()[g.playerState.weapon]; const b = g.playerState.ammo[g.playerState.weapon]; try { g.playerFire(wd); } catch (e) { return { err: String(e) }; } return { weapon: wd.name, before: b, after: g.playerState.ammo[g.playerState.weapon], cd: g.playerState.cooldown[g.playerState.weapon] }; });
log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'deploy-switch.json'), JSON.stringify(log, null, 2));
await browser.close(); srv.srv.close();