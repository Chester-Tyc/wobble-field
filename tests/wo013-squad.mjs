// WOBBLE-013 验收：① 突击兵战地医疗包（真实按 4 放下 / 5m 内回血 / 冷却 / AI 突击兵自动放）
// ② 小队专精 Field Upgrade（Lv1 补给 / Lv2 抗压 / Lv3 急速：真实经验来源 + HUD 专精条 + 真实效果）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-013/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const base = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`;
await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const log = {};

// ============ A. 突击兵战地医疗包 ============
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
  for (const u of g.units) if (u.team === 1 && u.alive) { u.pos.x += 140; u.pos.z += 140; }
  g.player.spawnProtect = 6;
});
await page.waitForTimeout(500);
const beforeMed = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  g.player.health = 40;
  return { cls: s.player.playerClass, weapon: s.player.weapon, hp: Math.round(g.player.health), medkits: s.medkits.length, spec: s.squadSpec };
});
// 真实按 4
await page.keyboard.press('Digit4');
await page.waitForFunction(() => window.__wobble.snapshot().medkits.length >= 1, null, { timeout: 6000 }).catch(() => {});
await page.waitForTimeout(200);
const afterPress = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  return { medkits: s.medkits, playerMedkitsPlaced: s.rulesStats.playerMedkitsPlaced, cooldown: s.player.medkitCooldown, toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim(), hp: Math.round(g.player.health) };
});
// 等治疗（真实引擎帧推进）
await page.waitForFunction(() => window.__wobble.game.player.health >= 60, null, { timeout: 12000 }).catch(() => {});
const healed = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  return { hp: Math.round(g.player.health), medkitHealTotal: s.rulesStats.medkitHealTotal, toast: document.getElementById('toast').textContent };
});
// 截图：医疗包实景（站到侧后方 5.5m，生命值 70 正在回血；在冷却按键前拍，避免 Toast 被覆盖）
await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  const m = s.medkits.find((x) => x.player);
  if (!m) return;
  g.player.health = 70;
  w.teleport(m.x + 4.2, m.z + 4.2);
  const dx = m.x - g.player.pos.x, dz = m.z - g.player.pos.z;
  const dy = (g.world.ground(m.x, m.z) + 0.4) - (g.player.pos.y + 1.62);
  w.look(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
  g.hud.update(0.016);
});
await page.waitForTimeout(900);
await page.screenshot({ path: path.join(OUT, 'medkit-heal.png') });
const afterShot = await page.evaluate(() => { const g = window.__wobble.game; return { hp: Math.round(g.player.health), healTotal: window.__wobble.snapshot().rulesStats.medkitHealTotal, toast: document.getElementById('toast').textContent }; });
// 冷却中再按 4
await page.keyboard.press('Digit4');
await page.waitForTimeout(250);
const cooldownReject = await page.evaluate(() => {
  const w = window.__wobble, s = w.snapshot();
  return { medkits: s.medkits.length, playerMedkitsPlaced: s.rulesStats.playerMedkitsPlaced, toast: document.getElementById('toast').textContent, cooldown: s.player.medkitCooldown };
});
log.medkit = { beforeMed, afterPress, healed, afterHealShot: afterShot, cooldownReject };

// AI 突击兵自动放医疗包（真实 sim 70s：双方打起来后 AI 突击兵会给受伤队友放包）
const aiMeds = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
  g.player.spawnProtect = 999;
  const r = g.debugRunSim(75, 3);
  const s = w.snapshot();
  const aiPlaced = s.rulesStats.medkitsPlaced - s.rulesStats.playerMedkitsPlaced;
  return { totalMedkitsPlaced: s.rulesStats.medkitsPlaced, aiPlaced, medkitHealTotal: s.rulesStats.medkitHealTotal, onField: s.medkits.length, tickets: s.tickets, aiMedkits: s.medkits.filter((m) => !m.player).slice(0, 4) };
});
log.aiMedkits = aiMeds;

// ============ B. 小队专精 Field Upgrade ============
const spec0 = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
  g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 999;
  const s = w.snapshot();
  g.hud.update(0.016);
  return { spec: s.squadSpec, squadId: s.squad.playerSquadId, panel: document.getElementById('squad-panel').innerText.replace(/\s+/g, ' ').trim(), lvUps: s.rulesStats.squadLevelUps };
});
// Lv0 效果基线：手雷补到 9.7s 进度（阈值 18s）→ 等 0.8s 真实帧也不会 +1
const lv0Nade = await page.evaluate(async () => {
  const w = window.__wobble, g = w.game;
  g.paused = false; w.god(true);
  g.playerState.grenades = 0; g.playerState.nadeRegen = 9.7;
  await new Promise((r) => setTimeout(r, 800));
  const res = { grenades: g.playerState.grenades, nadeRegen: Math.round(g.playerState.nadeRegen * 10) / 10, spec: w.snapshot().squadSpec };
  g.paused = true;
  return res;
});
// 真实事件攒经验：玩家爆头击倒 6 名红兵（每人 +12 → 72 → Lv1）
const lv1 = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer);
  const logK = [];
  for (let k = 0; k < 6; k++) {
    const r = reds[k % reds.length];
    r.alive = true; r.health = 10; r.spawnProtect = 0;
    // 把附近蓝医疗兵挪远，保证直接击倒而不是倒地待救（不影响击杀计数）
    for (const m of g.units) if (m.team === 0 && m.cls === 'medic') { m.pos.x += 300; m.pos.z += 300; }
    g.killUnit(r, g.player, { headshot: true });
    logK.push(Math.round(g.squadXp));
  }
  g.hud.update(0.016);
  const s = w.snapshot();
  return {
    xpAfterEachKill: logK, spec: s.squadSpec, levels: s.rulesStats.squadLevelUps,
    log: g.squadXpLog.slice(0, 8),
    panel: document.getElementById('squad-panel').innerText.replace(/\s+/g, ' ').trim(),
    toast: document.getElementById('toast').textContent,
    membersBoost: g.playerSquadMembers().map((m) => ({ name: m.name, boostSpeed: m.boostSpeed ?? 1, suppressK: m.suppressK ?? 1 })),
  };
});
// Lv1 真实效果：手雷进度 9.7s（Lv1 阈值 9.9s）→ 真实帧 0.8s 内应 +1 颗
const lv1Nade = await page.evaluate(async () => {
  const w = window.__wobble, g = w.game;
  g.paused = false; w.god(true);
  g.playerState.grenades = 0; g.playerState.nadeRegen = 9.7;
  await new Promise((r) => setTimeout(r, 800));
  const res = { grenades: g.playerState.grenades, nadeRegen: Math.round(g.playerState.nadeRegen * 10) / 10, spec: w.snapshot().squadSpec, toast: document.getElementById('toast').textContent };
  g.paused = true;
  return res;
});
await page.evaluate(() => { const g = window.__wobble.game; g.paused = false; g.hud.update(0.016); });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'squad-spec-lv1.png') });
// Lv2：再击倒 8 名红兵（+96 → 168 → Lv2）
const lv2 = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.paused = true;
  const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer);
  for (let k = 0; k < 8; k++) {
    const r = reds[k % reds.length];
    r.alive = true; r.health = 10; r.spawnProtect = 0;
    for (const m of g.units) if (m.team === 0 && m.cls === 'medic') { m.pos.x += 300; m.pos.z += 300; }
    g.killUnit(r, g.player, { headshot: true });
  }
  g.playerState.suppressT = 0;
  g.playerSuppress(1.0);
  const suppressAtLv2 = Math.round(g.playerState.suppressT * 1000) / 1000;
  const s = w.snapshot();
  g.hud.update(0.016);
  return {
    spec: s.squadSpec, levels: s.rulesStats.squadLevelUps, suppressAtLv2,
    panel: document.getElementById('squad-panel').innerText.replace(/\s+/g, ' ').trim(),
    toast: document.getElementById('toast').textContent,
    membersBoost: g.playerSquadMembers().map((m) => ({ name: m.name, boostSpeed: m.boostSpeed ?? 1, suppressK: m.suppressK ?? 1 })),
  };
});
// Lv3：再击倒 12 名红兵（+144 → 312 → Lv3）
const lv3 = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.paused = true;
  const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer);
  for (let k = 0; k < 12; k++) {
    const r = reds[k % reds.length];
    r.alive = true; r.health = 10; r.spawnProtect = 0;
    for (const m of g.units) if (m.team === 0 && m.cls === 'medic') { m.pos.x += 300; m.pos.z += 300; }
    g.killUnit(r, g.player, { headshot: true });
  }
  const s = w.snapshot();
  g.hud.update(0.016);
  return {
    spec: s.squadSpec, levels: s.rulesStats.squadLevelUps,
    panel: document.getElementById('squad-panel').innerText.replace(/\s+/g, ' ').trim(),
    toast: document.getElementById('toast').textContent,
    membersBoost: g.playerSquadMembers().map((m) => ({ name: m.name, boostSpeed: m.boostSpeed ?? 1, suppressK: m.suppressK ?? 1 })),
  };
});
log.squadSpec = { spec0, lv0Nade, lv1, lv1Nade, lv2, lv2SuppressBaseline: { lv0Expected: 1.7 }, lv3 };
await page.evaluate(() => { const g = window.__wobble.game; g.paused = false; g.hud.update(0.016); });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, 'squad-spec-lv3.png') });

// Lv3 真实移速对比：同一个起点、同一方向，按住 W 1.6 秒测位移（Lv0 与 Lv3 各一次）
const moveTest = await page.evaluate(async () => {
  const w = window.__wobble, g = w.game;
  // 同一片开阔平地、同一朝向、同一时长；各测 3 次取最远一次（排除撞到队友/地形）
  const p = g.player;
  const startX = p.pos.x, startZ = p.pos.z;
  // 把附近 AI 挪开，避免挡路
  for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - startX, u.pos.z - startZ) < 20) { u.pos.x += 80; u.pos.z += 80; }
  const measureOnce = async () => {
    p.pos.set(startX, g.world.ground(startX, startZ), startZ); p.alive = true; p.spawnProtect = 999; p.health = 100; p.grounded = true;
    w.look(-Math.PI / 2, 0);
    const before = { x: p.pos.x, z: p.pos.z };
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyW', key: 'w', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keydown', { code: 'ShiftLeft', key: 'Shift', bubbles: true }));
    await new Promise((r) => setTimeout(r, 1400));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'KeyW', key: 'w', bubbles: true }));
    window.dispatchEvent(new KeyboardEvent('keyup', { code: 'ShiftLeft', key: 'Shift', bubbles: true }));
    return Math.round(Math.hypot(p.pos.x - before.x, p.pos.z - before.z) * 100) / 100;
  };
  g.state = 'playing'; g.paused = false; w.god(true);
  g.squadLevel = 3; g.applySquadSpec();
  const lv3 = [];
  for (let k = 0; k < 3; k++) { await new Promise((r) => setTimeout(r, 150)); lv3.push(await measureOnce()); }
  g.squadLevel = 0; g.applySquadSpec();
  const lv0 = [];
  for (let k = 0; k < 3; k++) { await new Promise((r) => setTimeout(r, 150)); lv0.push(await measureOnce()); }
  g.squadLevel = 3; g.applySquadSpec();
  const d0 = Math.max(...lv0), d3 = Math.max(...lv3);
  return { lv0Trials: lv0, lv3Trials: lv3, distLv0: d0, distLv3: d3, ratio: d0 > 0 ? Math.round((d3 / d0) * 100) / 100 : null };
});
log.moveTest = moveTest;

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'squad.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();