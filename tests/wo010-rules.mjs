// WOBBLE-010 验收：战地规则 P0（票数过半掉票 / 玩家被压制 / 医疗兵倒地待救 / 支援兵弹药箱 / 小队队友重生+Z 指令）
// 全部走真实引擎代码路径（真实 killUnit / applyNearMiss / updateTicketBleed / confirmDeploy / 键盘 Z）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-010/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const base = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777`;
const goto = async (q) => {
  await page.goto(`${base}${q}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
};
const log = {};

// ============ P0-5 票数：只有过半才掉票、线性加速 ============
await goto('&class=assault');
log.bleedRules = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.startGame(); g.paused = true; g.state = 'playing';
  const N = w.points.length;
  const run = (blueCount) => {
    for (let i = 0; i < N; i++) { g.pointOwner[i] = i < blueCount ? 0 : 1; g.control[i] = i < blueCount ? 1 : -1; }
    g.tickets[0] = 200; g.tickets[1] = 200; g.bleedTimer = 0;
    g.updateTicketBleed(1.0 + 0.001);
    return { blueOwn: blueCount, redLost: Math.round((200 - g.tickets[1]) * 1000) / 1000, blueLost: Math.round((200 - g.tickets[0]) * 1000) / 1000, rate: Math.round(g.bleedBlueOnRed * 1000) / 1000 };
  };
  return { N, own1: run(1), own2: run(2), own3: run(3), own4: run(4), own5: run(5) };
});

// ============ P0-1 玩家被压制（真实 applyNearMiss 路径 + HUD 覆盖层 + 回血暂停 + 散布变大） ============
await goto('&class=assault');
log.ammoBoxWrongClass = await page.evaluate(() => {
  const g = window.__wobble.game; g.startGame(); g.state = 'playing'; g.paused = false;
  return { assaultTryBox: g.tryPlaceAmmoBox() };
});
log.suppress = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const p = g.player, ps = g.playerState;
  ps.view = 'fps';
  const before = { suppressT: ps.suppressT, spreadK: g.suppressSpreadK(), gap: Math.round(ps.gap * 10) / 10 };
  const shooter = g.units.find((u) => u.alive && u.team === 1 && !u.isPlayer);
  // 子弹从玩家胸口侧方 1.2m 掠过（未命中）
  const cx = p.pos.x, cy = p.pos.y + 1.05, cz = p.pos.z;
  const dir = { x: 1, y: 0, z: 1 };
  const L = Math.hypot(dir.x, dir.z); dir.x /= L; dir.z /= L;
  const px = 0.7071, pz = -0.7071; // 垂直于弹道的横向
  const ox = cx + px * 1.2 - dir.x * 15, oz = cz + pz * 1.2 - dir.z * 15;
  const origin = new (g.engine.camera.position.constructor)(ox, cy, oz);
  const d = new (g.engine.camera.position.constructor)(dir.x, 0, dir.z);
  // 确认玩家没被保护
  p.spawnProtect = 0;
  g.applyNearMiss(origin, d, 55, shooter, null);
  g.hud.update(0.016);
  const op = document.getElementById('suppress-ov').style.opacity;
  return { before, after: { suppressT: Math.round(ps.suppressT * 100) / 100, spreadK: Math.round(g.suppressSpreadK() * 100) / 100, events: g.playerSuppressEvents, hudOverlayOpacity: op } };
});
await page.waitForTimeout(350);
log.suppressHud = await page.evaluate(() => {
  const g = window.__wobble.game, ps = g.playerState, p = g.player;
  const gapSuppressed = Math.round(ps.gap * 10) / 10;
  // 回血暂停验证：走真实 handlePlayerInput（有 aimReady 才执行；不行就直接置 aimReady）
  g.paused = true; g.state = 'playing';
  g.engine.aimReady = true;
  p.health = 55; p.lastDamageTime = -99; ps.suppressT = 1.7;
  const h0 = p.health;
  for (let i = 0; i < 30; i++) g.handlePlayerInput(1 / 30, 1 / 30); // 1s 被压制中
  const hPaused = p.health; const supAfter1s = Math.round(ps.suppressT * 100) / 100;
  ps.suppressT = 0;
  for (let i = 0; i < 60; i++) g.handlePlayerInput(1 / 30, 1 / 30); // 2s 未压制
  const hRecover = p.health;
  g.paused = false;
  return { gapSuppressed, hp: { start: h0, after1sSuppressed: Math.round(hPaused * 10) / 10, after2sFree: Math.round(hRecover * 10) / 10 }, supAfter1s };
});
// 截图前重新触发一次压制、关掉过渡并冻结一帧（真实 HUD 渲染出压制泛白/暗角）
await page.evaluate(() => {
  const g = window.__wobble.game; g.state = 'playing'; g.playerSuppress(1.4);
  const ov = document.getElementById('suppress-ov'); if (ov) ov.style.transition = 'none';
  g.hud.update(0.016);
  g.paused = true;
});
await page.waitForTimeout(200);
await page.screenshot({ path: path.join(OUT, 'player-suppressed.png') });
await page.evaluate(() => { const ov = document.getElementById('suppress-ov'); if (ov) ov.style.transition = ''; const g = window.__wobble.game; g.playerState.suppressT = 0; g.paused = false; });

// ============ P0-2 玩家倒地待救：医疗兵队友跑来拉起 → 不扣票 / 45 血 ============
log.reviveSetup = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.state = 'playing'; g.paused = false; g.timeScale = 1;
  g.playerState.suppressT = 0; g.player.health = 100; g.player.spawnProtect = 0;
  const medic = g.units.find((u) => u.alive && u.team === 0 && u.cls === 'medic');
  // 把医疗兵放到玩家 7m 外，再让红兵把玩家打倒（真实 killUnit → 倒地待救）
  medic.pos.set(g.player.pos.x + 7, g.player.pos.y, g.player.pos.z);
  window.__pre = { medicId: medic.id, medicName: medic.name, tickets: g.tickets[0], deaths: g.player.deaths };
  const enemy = w.nearestEnemy();
  w.killPlayerBy(enemy.id);
  return null;
});
log.reviveSetup = await page.evaluate(() => {
  const g = window.__wobble.game, ps = g.playerState;
  const pre = window.__pre;
  const d = g.playerDownT;
  return { state: g.state, playerDownT: Math.round(d * 100) / 100, medic: pre.medicName, medicId: g.playerDownMedicId, ticketsBefore: pre.tickets, ticketsNow: g.tickets[0], deathsBefore: pre.deaths, deathsNow: g.player.deaths };
});
await page.waitForTimeout(1000);
await page.screenshot({ path: path.join(OUT, 'player-downed-wait.png') });
log.reviveMid = await page.evaluate(() => {
  const w = window.__wobble; const s = w.snapshot();
  return { state: s.state, playerDown: s.playerDown, bannerHidden: document.getElementById('downed-banner').classList.contains('hidden'), bannerText: document.getElementById('downed-banner').innerText.replace(/\s+/g, ' ').trim() };
});
await page.waitForFunction(() => { const g = window.__wobble.game; return g.state === 'playing' && g.player.alive; }, null, { timeout: 15000 });
await page.waitForTimeout(200);
log.reviveDone = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const pre = window.__pre; const s = w.snapshot();
  return { state: g.state, alive: g.player.alive, health: Math.round(g.player.health), deaths: g.player.deaths, deathsBefore: pre.deaths, ticketsNow: g.tickets[0], ticketsBefore: pre.tickets, playerRevives: g.playerRevives, score: g.score, spawnProtect: Math.round(g.player.spawnProtect * 100) / 100, hasRig: !!g.player.rig };
});
await page.screenshot({ path: path.join(OUT, 'player-revived.png') });

// ============ P0-4 玩家小队：面板 / Z 指令 / 队友身边重生 ============
log.squadStart = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  return { squad: s.squad, panelShown: document.getElementById('squad-panel').classList.contains('show'), panelText: document.getElementById('squad-panel').innerText.replace(/\s+/g, ' ').trim() };
});
const beforeOrder = await page.evaluate(() => {
  const g = window.__wobble.game; const sq = g.aiCtx.squads.find((q) => q.id === g.playerSquadId);
  return { target: sq.targetPoint, order: sq.playerOrder, members: g.playerSquadMembers().map((m) => ({ id: m.id, x: m.pos.x, z: m.pos.z })) };
});
await page.keyboard.press('KeyZ');
await page.waitForTimeout(300);
log.squadOrder = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const sq = g.aiCtx.squads.find((q) => q.id === g.playerSquadId);
  const snap = w.snapshot();
  return { targetAfterZ: sq.targetPoint, playerOrder: sq.playerOrder, orderUntil: Math.round(sq.playerOrderUntil * 10) / 10, orderCount: g.squadOrderCount, snapOrderPoint: snap.squad.orderPoint, panelHead: (document.querySelector('#squad-panel .sq-head') || {}).textContent || '' };
});
// 5s 真实模拟：指令目标不被自动换掉 + 小队确实朝指令点靠拢
log.squadOrderHeld = await page.evaluate((b) => {
  const w = window.__wobble, g = w.game;
  const ordered = g.aiCtx.squads.find((q) => q.id === g.playerSquadId).targetPoint;
  const pt = w.points[ordered];
  g.paused = true; g.state = 'playing';
  for (let i = 0; i < 180; i++) g.updateSim(1 / 30, g.time);
  g.paused = false;
  const sq = g.aiCtx.squads.find((q) => q.id === g.playerSquadId);
  const now = g.playerSquadMembers().map((m) => ({ id: m.id, x: m.pos.x, z: m.pos.z }));
  const d0 = b.members.map((m) => Math.hypot(m.x - pt.x, m.z - pt.z));
  const d1 = now.map((m) => Math.hypot(m.x - pt.x, m.z - pt.z));
  return { orderedPoint: ordered, targetStillOrdered: sq.targetPoint === ordered, avgDistBefore: Math.round(d0.reduce((a, c) => a + c, 0) / d0.length), avgDistAfter5s: Math.round(d1.reduce((a, c) => a + c, 0) / d1.length), alive: g.playerSquadMembers().filter((m) => m.alive).length };
}, beforeOrder);
await page.screenshot({ path: path.join(OUT, 'squad-panel.png') });

// 进部署界面：把蓝队医疗兵全挪远（避免触发倒地待救），让红兵打死玩家
await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  for (const u of g.units) if (u.team === 0 && u.cls === 'medic') { u.pos.x += 80; u.pos.z += 80; }
  g.player.spawnProtect = 0;
  w.killPlayerBy(w.nearestEnemy().id);
});
await page.waitForFunction(() => window.__wobble.game.state === 'deploy', null, { timeout: 15000 });
await page.waitForTimeout(500);
log.deploySquad = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const btns = [...document.querySelectorAll('#deploy-squad .deploy-sq')];
  const opts = w.snapshot().deployOptions.filter((o) => String(o.id).startsWith('队友:'));
  return { btnCount: btns.length, btnTexts: btns.map((b) => b.textContent), btnDisabled: btns.map((b) => b.disabled), opts, base: g.squadDeployBase() };
});
await page.screenshot({ path: path.join(OUT, 'deploy-squad.png') });
log.squadDeployResult = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const b = document.querySelector('#deploy-squad .deploy-sq:not(:disabled)');
  if (!b) return { err: 'no enabled squad button' };
  b.click();
  const sel = g.deploySelection;
  const mate = g.squadMemberAt(sel - g.squadDeployBase());
  const res = { clickSelection: sel, label: g.deployLabel(sel), mate: mate ? mate.name : null };
  w.confirmDeploy();
  const p = g.player;
  res.after = { state: g.state, alive: p.alive, chuting: p.isChuting, distToMate: mate ? Math.round(Math.hypot(p.pos.x - mate.pos.x, p.pos.z - mate.pos.z) * 10) / 10 : null, health: Math.round(p.health) };
  return res;
});

// 放弃倒地（按 E / 不救）→ 扣 1 票进部署界面
await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.state = 'playing'; g.paused = false;
  for (const u of g.units) if (u.team === 0 && u.cls === 'medic') { u.pos.x += 80; u.pos.z += 80; }
  g.player.spawnProtect = 0;
  window.__tk = g.tickets[0];
  w.killPlayerBy(w.nearestEnemy().id);
});
await page.waitForFunction(() => window.__wobble.game.state === 'deploy', null, { timeout: 15000 });
log.noMedicDeath = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  return { state: g.state, playerDownT: g.playerDownT, ticketsBefore: window.__tk, ticketsAfter: g.tickets[0], lost: Math.round((window.__tk - g.tickets[0]) * 100) / 100 };
});

// ============ P0-3 支援兵弹药箱（真实开火扣弹 → 按 4 放箱 → 靠近自动补满） ============
await goto('&class=support');
log.ammoBox = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1;
  const ps = g.playerState; const wd = w.weapons()[ps.weapon];
  const mag0 = ps.ammo[ps.weapon];
  for (let i = 0; i < 5; i++) g.playerFire(wd);
  const afterShots = ps.ammo[ps.weapon];
  ps.grenades = ps.maxGrenades - 1;
  const placed = g.tryPlaceAmmoBox();
  const cooldown = Math.round(ps.ammoBoxCooldown * 10) / 10;
  const second = g.tryPlaceAmmoBox();
  return { weapon: wd.name, mag0, afterShots, maxGrenades: ps.maxGrenades, placed, cooldown, secondBlocked: second === false, boxes: g.ammoBoxes.length };
});
await page.waitForTimeout(350);
log.ammoBoxRefill = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const ps = g.playerState; const s = w.snapshot();
  w.look(ps.yaw, -0.52);
  return { ammoNow: ps.ammo[ps.weapon], magSize: w.weapons()[ps.weapon].magSize, grenades: ps.grenades, maxGrenades: ps.maxGrenades, refills: g.ammoRefills, boxes: s.ammoBoxes };
});
await page.waitForTimeout(250);
// 退后 4.5m 回头看一眼箱子（实机可见的蓝色弹药箱）
log.ammoBoxView = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; const b = g.ammoBoxes[0];
  w.teleport(b.x + 3.2, b.z + 3.2);
  const dx = b.x - g.player.pos.x, dz = b.z - g.player.pos.z;
  w.look(Math.atan2(-dx, -dz), -0.3);
  return { box: [Math.round(b.x * 10) / 10, Math.round(b.z * 10) / 10], player: [Math.round(g.player.pos.x * 10) / 10, Math.round(g.player.pos.z * 10) / 10] };
});
await page.waitForTimeout(450);
await page.screenshot({ path: path.join(OUT, 'ammo-box.png') });

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'rules.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();