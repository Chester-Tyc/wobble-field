// WOBBLE-012 验收：① 侦察兵重生信标（玩家按住 5 放置 / 部署界面信标重生 / 敌方子弹与爆炸可摧毁 / AI 侦察兵自动架设 + AI 用信标重生）
// ② 结算分项（击倒/爆头/阵亡/占点/得分/用时 + 得分构成 + 团队数据 + 双方 MVP）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-012/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
const base = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=scout`;
await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const log = {};

// 开局：进入战斗、开无敌防止被冷枪打断
await page.evaluate(() => {
  const w = window.__wobble; const g = w.game;
  g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
  for (const u of g.units) if (u.team === 1 && u.alive) { u.pos.x += 130; u.pos.z += 130; } // 先清场 4 秒，避免干扰信标操作
});
await page.waitForTimeout(500);

// ============ A. 玩家（侦察兵）按住 5 放置信标 ============
const before = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  // 找一个平坦空地作为信标点（玩家前方 0.9m）
  const px = g.player.pos.x, pz = g.player.pos.z;
  return { beacons: s.beacons.length, playerBeaconsPlaced: s.rulesStats.playerBeaconsPlaced, pos: s.player.pos, yaw: s.player.yaw, cls: s.player.playerClass };
});
await page.keyboard.down('Digit5');
await page.waitForTimeout(650);
const mid = await page.evaluate(() => {
  const s = window.__wobble.snapshot();
  return { beaconHoldT: s.player.beaconHoldT, holdingToast: document.getElementById('toast').textContent, beacons: s.beacons.length };
});
await page.waitForTimeout(2600);
await page.keyboard.up('Digit5');
await page.waitForTimeout(300);
const after = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  const mine = s.beacons.filter((b) => b.player);
  return {
    beacons: s.beacons, playerBeaconsPlaced: s.rulesStats.playerBeaconsPlaced, beaconCooldown: s.player.beaconCooldown,
    toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim(),
    distFromPlayer: mine[0] ? Math.round(Math.hypot(mine[0].x - g.player.pos.x, mine[0].z - g.player.pos.z) * 10) / 10 : null,
    scoreByKind: s.rulesStats.scoreByKind,
  };
});
log.place = { before, mid, after };

// 截图：信标实景（站到信标侧后方 7m 看它；不暂停，让引擎真渲染几帧）
await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  const b = s.beacons.find((x) => x.player);
  if (!b) return;
  const ax = b.x + 6.5, az = b.z + 6.5;
  w.teleport(ax, az);
  const dx = b.x - g.player.pos.x, dz = b.z - g.player.pos.z;
  const dy = (b.y + 0.9) - (g.player.pos.y + 1.62);
  w.look(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
  g.hud.update(0.016);
});
await page.waitForTimeout(700);
await page.screenshot({ path: path.join(OUT, 'beacon-placed.png') });

// 冷却中再按 5 → 拒绝并提示（真实键盘）
await page.keyboard.down('Digit5');
await page.waitForTimeout(1500);
await page.keyboard.up('Digit5');
log.cooldownReject = await page.evaluate(() => {
  const w = window.__wobble, s = w.snapshot();
  return { beacons: s.beacons.length, playerBeaconsPlaced: s.rulesStats.playerBeaconsPlaced, toast: document.getElementById('toast').textContent, cooldown: s.player.beaconCooldown };
});

// ============ B. 部署界面出现信标按钮 + 在信标旁落地重生（不坐降落伞） ============
const deployBefore = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  const b = s.beacons.find((x) => x.player);
  g.state = 'deploy'; g.deploySelection = -1;
  g.hud.syncPhase(); g.hud.update(0.016);
  const btns = [...document.querySelectorAll('#deploy-beacons .deploy-beacon')].map((e) => e.textContent);
  const k = g.deployBeacons().findIndex((x) => x.ownerId === g.player.id);
  const idx = g.beaconDeployBase() + k;
  const label = g.deployLabel(idx);
  g.selectDeploy(idx);
  const sel = g.deploySelection;
  return { btns, k, idx, label, sel, canDeploy: g.canDeployAt(idx), beacon: b, playerHp: g.player.health, deathsBefore: g.player.deaths };
});
log.deploySelect = deployBefore;
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'deploy-beacon.png') });
const deployAfter = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.paused = false; g.state = 'deploy';
  g.confirmDeploy();
  const s = w.snapshot();
  const b = s.beacons.find((x) => x.player);
  return {
    state: g.state, chuting: g.player.isChuting, grounded: g.player.grounded, hp: Math.round(g.player.health),
    dist: b ? Math.round(Math.hypot(g.player.pos.x - b.x, g.player.pos.z - b.z) * 10) / 10 : null,
    beaconSpawns: s.rulesStats.beaconSpawns, score: s.score, scoreByKind: s.rulesStats.scoreByKind, toast: document.getElementById('toast').textContent,
  };
});
log.deployConfirm = deployAfter;

// ============ C. 敌方子弹打掉敌方信标（真实开火：鼠标按住左键 → fireHitscan） ============
const shootSetup = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.paused = true; g.state = 'playing'; g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 0; w.god(true);
  // 玩家挪到前方平地，前方 7m 放一个红队 AI 信标
  const px = g.player.pos.x, pz = g.player.pos.z;
  const bx = px + 7, bz = pz + 2;
  const rb = w.placeBeaconAt(1, bx, bz, 16, 99, '红胡子');
  window.__redBeacon = rb.id;
  // 把玩家与红信标附近的蓝队 AI 挪走，避免挡住视线（截图清晰）
  for (const u of g.units) if (!u.isPlayer && u.team === 0 && Math.hypot(u.pos.x - px, u.pos.z - pz) < 30) { u.pos.x += 70; u.pos.z += 70; }
  const gy = g.world.ground(px - 2, pz + 2);
  g.player.pos.set(px - 2, gy, pz + 2);
  const dx = bx - g.player.pos.x, dz = bz - g.player.pos.z;
  const dy = (g.world.ground(bx, bz) + 0.95) - (g.player.pos.y + 1.62);
  w.look(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
  g.paused = false; g.timeScale = 1;
  g.hud.update(0.016);
  return { redId: rb.id, hp: rb.hp, weapon: g.playerState.weapon, ammo: g.playerState.ammo[g.playerState.weapon], dist: Math.round(Math.hypot(dx, dz) * 10) / 10 };
});
await page.waitForTimeout(350);
await page.screenshot({ path: path.join(OUT, 'enemy-beacon-before.png') });
await page.mouse.move(640, 360);
await page.mouse.down();
await page.waitForTimeout(2200);
await page.mouse.up();
await page.waitForTimeout(200);
const shootAfter = await page.evaluate(() => {
  const w = window.__wobble, s = w.snapshot();
  return {
    redBeaconAlive: s.beacons.some((b) => b.id === window.__redBeacon),
    enemyBeaconsDestroyed: s.rulesStats.enemyBeaconsDestroyed, beaconDestroyed: s.rulesStats.beaconDestroyed,
    scoreByKind: s.rulesStats.scoreByKind, ammoUsed: s.player.ammo, toast: document.getElementById('toast').textContent,
    feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim(),
  };
});
log.shootDestroy = { setup: shootSetup, after: shootAfter };

// 爆炸摧毁（真实 explode 路径：玩家手雷爆炸 debugExplodeAt → explode()，红信标在爆点 2.5m 内）
const boom = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.paused = true;
  const px = g.player.pos.x, pz = g.player.pos.z;
  const bx = px + 10, bz = pz + 10;
  const rb = w.placeBeaconAt(1, bx, bz, 17, 98, '番茄');
  const before = w.snapshot().beacons.length;
  w.explodeAt(bx + 2, bz + 1);
  const s = w.snapshot();
  return { redAlive: s.beacons.some((b) => b.id === rb.id), beaconsBefore: before, beaconsAfter: s.beacons.length, enemyBeaconsDestroyed: s.rulesStats.enemyBeaconsDestroyed };
});
log.boomDestroy = boom;

// ============ D. AI：侦察兵自动架设信标 + 阵亡 AI 用信标重生（真实 spawnAIUnit） ============
const aiTest = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
  // 1) 跑 70s，看 AI 侦察兵自动放信标
  g.debugRunSim(70, 3);
  const s1 = w.snapshot();
  const aiBeacons = s1.beacons.filter((b) => !b.player);
  const aiScoutBeacons = aiBeacons.map((b) => ({ name: b.ownerName, team: b.team, x: b.x, z: b.z, t: b.t, hp: b.hp }));
  const placed = s1.rulesStats.beaconsPlaced;
  const autoSpawns = s1.rulesStats.beaconSpawns;
  // 2) 确定性验证「AI 用信标重生」：拿一个红队小队 id，在红方半场放一个红信标，把该小队两人打死待复活，再 sim 10s
  g.pointOwner[2] = 1; g.control[2] = 1; // 避免走“反攻 C 二线集结”分支，直接验证信标重生分支
  const redSquad = g.aiCtx.squads.find((q) => q.team === 1 && q.memberIds.length >= 2);
  if (!redSquad) return { aiScoutBeacons: aiScoutBeacons.slice(0, 6), aiBeaconCount: aiBeacons.length, beaconsPlacedTotal: placed, err: 'no red squad' };
  const members = redSquad.memberIds.map((id) => g.units[id]).filter((u) => u && u.ai);
  const u0 = members[0];
  const bx = u0.pos.x + 14, bz = u0.pos.z + 14;
  // 放信标（squadId 用该小队）
  w.placeBeaconAt(1, bx, bz, members[0].id + 9999, redSquad.id, 'AI测试兵');
  // 清掉红队周边敌人保证 safe（把蓝队都挪远）
  for (const u of g.units) if (u.team === 0 && !u.isPlayer) { u.pos.x += 200; u.pos.z += 200; }
  const spawnsBefore = g.beaconSpawns;
  const rec = [];
  for (const m of members) { m.alive = false; m.health = 0; m.respawnTimer = 0; m.lastDamageTime = -99; m.pos.set(bx - 20, 0, bz - 20); }
  // 包一下 spawnAIUnit 记录复活坐标
  const orig = g.spawnAIUnit.bind(g);
  const logSpawn = [];
  g.spawnAIUnit = (u) => { orig(u); logSpawn.push({ id: u.id, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10 }); };
  g.debugRunSim(10, 1);
  g.spawnAIUnit = orig;
  for (const sp of logSpawn) {
    const d = Math.hypot(sp.x - bx, sp.z - bz);
    if (d < 8) rec.push({ id: sp.id, d: Math.round(d * 10) / 10 });
  }
  return {
    aiScoutBeacons: aiScoutBeacons.slice(0, 6), aiBeaconCount: aiBeacons.length, beaconsPlacedTotal: placed, aiAutoBeaconSpawnsIn70s: autoSpawns,
    targetedSquad: { id: redSquad.id, name: redSquad.name, members: members.map((m) => m.name) }, spawnsNearBeacon: rec,
    beaconSpawnCounterDelta: g.beaconSpawns - spawnsBefore, totalSpawnsLogged: logSpawn.length,
  };
});
log.aiBeacons = aiTest;
// 截图：真实对局 70s 后 AI 侦察兵架设的信标（站到它侧后方看）
await page.evaluate(() => {
  const w = window.__wobble, g = w.game, s = w.snapshot();
  const b = s.beacons.find((x) => !x.player) || s.beacons[0];
  if (!b) return;
  g.paused = false; g.state = 'playing'; w.god(true);
  w.teleport(b.x + 6, b.z + 6);
  const dx = b.x - g.player.pos.x, dz = b.z - g.player.pos.z;
  const dy = (b.y + 1.1) - (g.player.pos.y + 1.62);
  w.look(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
  g.hud.update(0.016);
});
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'ai-beacon.png') });

// ============ E. 结算分项（真实结算界面 DOM） ============
const result = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.paused = true; w.god(true); g.state = 'playing'; g.timeScale = 1;
  g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 0;
  // 真实路径①：侦察兵放信标（+50 信标分）
  g.playerClass = 'scout'; g.player.cls = 'scout';
  g.tryPlaceBeacon();
  // 真实路径②：爆头击杀一名红兵（killUnit 真实分支 → 击倒 +100 / 爆头 +50）
  const red = g.units.filter((u) => u.alive && u.team === 1 && !u.isPlayer)[0];
  red.health = 20; red.spawnProtect = 0;
  g.killUnit(red, g.player, { headshot: true });
  // 真实路径③：占点（把玩家放进红方据点圈，走 updateConquest 翻旗成功 → 占点 +250）
  const P = w.points;
  let pi = 0;
  for (let k = 0; k < P.length; k++) if (g.pointOwner[k] === 1) { pi = k; break; }
  for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - P[pi].x, u.pos.z - P[pi].z) < 24) { u.pos.x += 220; u.pos.z += 220; }
  g.pointOwner[pi] = 1; g.control[pi] = -0.99; g.contested[pi] = false;
  g.player.pos.set(P[pi].x, P[pi].y + 0.2, P[pi].z); g.player.grounded = true;
  for (let k = 0; k < 600 && g.player.captures < 1; k++) g.updateConquest(0.05);
  // 真实路径④：在信标旁部署一次（+25）
  g.state = 'deploy'; g.deploySelection = -1;
  const bk = g.deployBeacons().findIndex((b) => b.ownerId === g.player.id);
  if (bk >= 0) { g.selectDeploy(g.beaconDeployBase() + bk); g.confirmDeploy(); }
  g.state = 'playing';
  // 红队兵力票归零 → checkEnd（真实结算）
  g.tickets[0] = 60; g.tickets[1] = 0;
  g.checkEnd();
  g.hud.update(0.016);
  const el = document.getElementById('result-screen');
  return {
    state: g.state, hidden: el.classList.contains('hidden'),
    stats: [...document.querySelectorAll('#result-stats .rs-item')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
    breakdown: document.getElementById('result-breakdown').innerText.replace(/\s+/g, ' ').trim(),
    chips: [...document.querySelectorAll('#result-breakdown .rb-sec:first-child .rb-chip')].map((e) => e.textContent.replace(/\s+/g, ' ').trim()),
    mvp: [...document.querySelectorAll('#result-breakdown .rb-mvp-row')].map((e) => e.innerText.replace(/\s+/g, ' ').trim()),
    snap: { scoreByKind: w.snapshot().rulesStats.scoreByKind, playerHeadshots: w.snapshot().rulesStats.playerHeadshots, playerBeaconsPlaced: w.snapshot().rulesStats.playerBeaconsPlaced },
  };
});
log.result = result;
await page.waitForTimeout(300);
await page.screenshot({ path: path.join(OUT, 'result-breakdown.png') });

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'beacon.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();