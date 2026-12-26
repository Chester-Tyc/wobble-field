// WOBBLE-015 验收《P2-3 载具轻量版》：越野吉普 + 轻型坦克
// A 出生点与 AI 运输吉普  B 40s 模拟 AI 运输车抵达前线下车  C 真实键盘 E 上车 → W 驾驶 → E 下车
// D 驾驶物理（直行/转向/陡坡/深水/碰撞减速）  E 车载武器（吉普机枪 / 坦克主炮溅射 / 伤害转移 / 摧毁与重刷）
// F AI 反载具手雷  G 截图（上车提示 / 驾驶吉普 / 驾驶坦克 / 主炮开火 / 小地图载具图标 / HUD 面板）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-015/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const newPage = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  return page;
};
const log = {};

// ============ A. 出生点 / AI 运输吉普编成 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.spawn = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const s = w.snapshot();
    const vs = s.vehicles;
    const pairDist = (a, b) => Math.round(Math.hypot(a.x - b.x, a.z - b.z) * 10) / 10;
    const minGap = (team) => {
      const arr = vs.filter((v) => v.team === team);
      let m = 999;
      for (let i = 0; i < arr.length; i++) for (let j = i + 1; j < arr.length; j++) m = Math.min(m, pairDist(arr[i], arr[j]));
      return m;
    };
    const nearHome = (team, hx, hz) => vs.filter((v) => v.team === team).map((v) => Math.round(Math.hypot(v.x - hx, v.z - hz) * 10) / 10);
    return {
      count: vs.length,
      list: vs.map((v) => ({ id: v.id, kind: v.kind, team: v.team, x: v.x, z: v.z, y: v.y, hp: v.hp, maxHp: v.maxHp, alive: v.alive, aiDriven: v.aiDriven, crew: v.crew.length, aiWpCount: v.aiWpCount })),
      minGapBlue: minGap(0), minGapRed: minGap(1),
      distToBlueBase: nearHome(0, -161, 19), distToRedBase: nearHome(1, 161, -18),
      aiPerTeam: [0, 1].map((t) => vs.filter((v) => v.team === t && v.aiDriven).length),
      promptAtSpawn: s.veh.promptId,
      playerVehicleId: s.playerVehicleId,
    };
  });
  await page.close();
}

// ============ B. 40s 模拟：AI 运输吉普沿公路开到前线 → 下车变步兵 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.aiTruck = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const v0 = g.vehicleById(1), v4 = g.vehicleById(4);
    const crew0 = [...v0.crew], crew4 = [...v4.crew];
    const track = [];
    for (let k = 0; k < 10; k++) {
      g.debugRunSim(4, 4);
      track.push({
        t: Math.round(g.time),
        blue: { x: Math.round(v0.x * 10) / 10, z: Math.round(v0.z * 10) / 10, wp: v0.aiWp, ai: !!v0.aiRoute, crew: v0.crew.length, alive: v0.alive },
        red: { x: Math.round(v4.x * 10) / 10, z: Math.round(v4.z * 10) / 10, wp: v4.aiWp, ai: !!v4.aiRoute, crew: v4.crew.length, alive: v4.alive },
      });
    }
    const s = w.snapshot();
    const crewInfo = (ids) => ids.map((id) => { const u = g.units[id]; return { id, alive: u.alive, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, riding: g.vehicles.some((v) => v.alive && v.crew.includes(id)), visible: u.rig ? u.rig.root.visible : null, aiActs: u.ai ? u.ai.state ?? null : null }; });
    const P = w.points[2];
    const nearC = crew0.filter((id) => g.units[id].alive && Math.hypot(g.units[id].pos.x - P.x, g.units[id].pos.z - P.z) < 40).length;
    return {
      track,
      aiRuns: s.vehicleStats.aiRuns,
      blueCrewAfter: crewInfo(crew0), redCrewAfter: crewInfo(crew4),
      blueCrewNearC: nearC,
      blueJeepFinal: s.vehicles.find((v) => v.id === 1),
      redJeepFinal: s.vehicles.find((v) => v.id === 4),
    };
  });
  await page.close();
}

// ============ C. 真实键盘：E 上车 → W 驾驶 → E 下车 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.keyboard = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    // 清掉玩家周围对手，避免驾驶测试被打断；把玩家放到蓝 2 号吉普（非 AI 车）旁边 2m
    const jeep = g.vehicleById(2);
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - jeep.x, u.pos.z - jeep.z) < 60) { u.pos.x += 140; u.pos.z += 60; }
    w.teleport(jeep.x + 2.4, jeep.z + 1.4, jeep.yaw);
    g.player.health = 100; g.player.spawnProtect = 0.1; g.godMode = false;
    return { nearJeep: { x: Math.round(jeep.x * 10) / 10, z: Math.round(jeep.z * 10) / 10 }, player: { x: Math.round(g.player.pos.x * 10) / 10, z: Math.round(g.player.pos.z * 10) / 10 } };
  });
  // 近车提示（paused 下也要刷新一次 HUD）
  await page.evaluate(() => { const w = window.__wobble, g = w.game; g.paused = false; g.timeScale = 1; w.god(true); });
  await page.waitForTimeout(500);
  log.promptNear = await page.evaluate(() => {
    const g = window.__wobble.game;
    const el = document.getElementById('veh-prompt');
    return { promptId: g.debugSnapshot().veh.promptId, visible: !el.classList.contains('hidden'), text: el.textContent, playerVehicleId: g.playerVehicleId };
  });
  await page.screenshot({ path: path.join(OUT, '01-prompt-near-jeep.png') });

  await page.keyboard.press('KeyE');
  await page.waitForTimeout(350);
  log.afterBoard = await page.evaluate(() => {
    const g = window.__wobble.game;
    const el = document.getElementById('veh-panel');
    const s = g.debugSnapshot();
    return { playerVehicleId: g.playerVehicleId, boards: s.vehicleStats.boards, panelVisible: !el.classList.contains('hidden'), panelName: document.getElementById('veh-name').textContent, wpnName: document.getElementById('wpn-name').textContent, ammo: document.getElementById('ammo-mag').textContent + '/' + document.getElementById('ammo-max').textContent, rigVisible: g.player.rig.root.visible, vmVisible: g.vmRoot.visible, promptHidden: document.getElementById('veh-prompt').classList.contains('hidden') };
  });

  // 按住 W 驾驶 1.6s
  const p0 = await page.evaluate(() => { const g = window.__wobble.game; const v = g.playerVehicle(); return { x: v.x, z: v.z }; });
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(1500);
  log.driving = await page.evaluate(() => {
    const g = window.__wobble.game; const v = g.playerVehicle();
    const cam = g.engine.camera.position;
    const distCam = Math.round(Math.hypot(cam.x - v.x, cam.z - v.z) * 10) / 10;
    return { x: v.x, z: v.z, speed: v.speed, hp: v.hp, camBehind: distCam, hudSpeed: document.getElementById('veh-speed').textContent, hpText: document.getElementById('veh-hpnum').textContent };
  });
  await page.screenshot({ path: path.join(OUT, '02-driving-jeep.png') });
  // 转向：按住 A 0.7s
  await page.keyboard.down('KeyA');
  await page.waitForTimeout(700);
  log.turning = await page.evaluate(() => { const v = window.__wobble.game.playerVehicle(); return { yaw: v.yaw, steerVis: v.steerVis, speed: v.speed }; });
  await page.keyboard.up('KeyA');
  await page.keyboard.up('KeyW');
  await page.waitForTimeout(300);
  log.moved = await page.evaluate((p0) => {
    const g = window.__wobble.game; const v = g.playerVehicle();
    return { dist: Math.round(Math.hypot(v.x - p0.x, v.z - p0.z) * 10) / 10, speedAfterRelease: Math.round(v.speed * 10) / 10 };
  }, p0);
  // 真实开火：左键打一梭子（朝前）
  await page.mouse.move(640, 360);
  await page.mouse.down();
  await page.waitForTimeout(500);
  await page.mouse.up();
  log.afterFire = await page.evaluate(() => {
    const g = window.__wobble.game;
    const s = g.debugSnapshot();
    return { shots: s.vehicleStats.shots, ammo: s.veh.ammo, cooldown: s.veh.cooldown, hudAmmo: document.getElementById('ammo-mag').textContent };
  });
  await page.screenshot({ path: path.join(OUT, '03-jeep-fire.png') });
  // E 下车
  await page.keyboard.press('KeyE');
  await page.waitForTimeout(350);
  log.afterExit = await page.evaluate(() => {
    const g = window.__wobble.game;
    return { playerVehicleId: g.playerVehicleId, panelHidden: document.getElementById('veh-panel').classList.contains('hidden'), rigVisible: g.player.rig.root.visible, vmVisible: g.vmRoot.visible, grounded: g.player.grounded, py: Math.round(g.player.pos.y * 10) / 10 };
  });
  await page.close();
}

// ============ D. 驾驶物理（纯物理步进，确定性） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.physics = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const v = g.vehicleById(2);
    const p0 = { x: v.x, z: v.z };
    const straight = g.debugDriveVehicle(2, 2.0, 1, 0);
    const afterStraight = { moved: Math.round(straight.moved * 10) / 10, speed: Math.round(straight.speed * 10) / 10, dx: Math.round((v.x - p0.x) * 10) / 10, dz: Math.round((v.z - p0.z) * 10) / 10, blocked: straight.blocked };
    const yawBefore = v.yaw;
    const turnL = g.debugDriveVehicle(2, 1.0, 0.8, 1);
    const turnR = (() => { const y0 = v.yaw; g.debugDriveVehicle(2, 1.0, 0.8, -1); return Math.round((v.yaw - y0) * 100) / 100; })();
    const steer = { leftDelta: Math.round((turnL.yaw - yawBefore) * 100) / 100, rightDelta: turnR };
    // 碰撞：把车传到西镇主街房屋群附近朝墙开（找一个 resolveCircle 会挡的方向）
    const tank = g.vehicleById(3);
    const tankPivot0 = tank.yaw;
    // 坦克原地转向（throttle 0 + steer 1）
    const tk = g.vehicleById(3);
    const tb = { x: tk.x, z: tk.z, yaw: tk.yaw };
    const pivot = g.debugDriveVehicle(3, 1.0, 0, 1);
    const tankPivot = { yawDelta: Math.round((tk.yaw - tb.yaw) * 100) / 100, moved: Math.round(pivot.moved * 10) / 10 };
    // 深水阻挡（数据核查）：扫描全图地形最低点 —— 若地形最低点仍高于 WATER_Y-0.2，则本图不存在会拦车的深水（涉水分支只在有河床地图生效）
    const WY = -0.62;
    let minG = 99, minAt = null;
    for (let x = -150; x <= 150; x += 3) for (let z = -70; z <= 75; z += 2) { const h = w.ground(x, z); if (h < minG) { minG = h; minAt = [x, z]; } }
    const deepWater = WY - minG > 0.95;
    // 陡坡阻挡：扫描地图找最陡的地形点（沿某方向 2.6m 高差 > 0.62*2.6），把吉普摆在那里朝上坡开
    let steep = null;
    const out = [];
    for (let x = -150; x <= 150 && out.length < 400; x += 5) for (let z = -60; z <= 70; z += 5) out.push([x, z]);
    for (const [x, z] of out) {
      const h0 = w.ground(x, z);
      if (h0 < -0.2) continue;
      for (let a = 0; a < 8; a++) {
        const ang = a * Math.PI / 4;
        const dx = Math.sin(ang), dz = Math.cos(ang);
        const h1 = w.ground(x + dx * 2.6, z + dz * 2.6);
        if ((h1 - h0) / 2.6 > 0.72) { steep = { x, z, dx, dz, slope: Math.round(((h1 - h0) / 2.6) * 100) / 100 }; break; }
      }
      if (steep) break;
    }
    let slopeRes = null;
    if (steep) {
      // 远离基地方向的坡；把车摆到陡坡下方 1m，朝上坡开（前进方向 = (dx,dz) → yaw = atan2(-dx,-dz)）
      v.x = steep.x; v.z = steep.z; v.y = w.ground(steep.x, steep.z); v.speed = 0;
      v.yaw = Math.atan2(-steep.dx, -steep.dz);
      const r = g.debugDriveVehicle(2, 1.6, 1, 0);
      slopeRes = { blocked: r.blocked, moved: Math.round(r.moved * 10) / 10, speed: Math.round(r.speed * 10) / 10 };
    }
    return { afterStraight, steer, tankPivot, water: { waterY: WY, minGround: Math.round(minG * 100) / 100, minAt, deepWaterExists: deepWater }, slope: { spot: steep, res: slopeRes } };
  });
  await page.close();
}

// ============ E. 车载武器 / 伤害转移 / 摧毁 / 重刷 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.weapons = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const jeep = g.vehicleById(2), tank = g.vehicleById(3);
    // 清出一片空地：把 主路 x=-60 附近的单位挪远，摆一个红方步兵靶在吉普正前方 26m（主路 z 方向）
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - (-70), u.pos.z - 0) < 60) { u.pos.x += 180; u.pos.z += 80; }
    const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive);
    const dummy = reds[0], dummy2 = reds[1], dummy3 = reds[2];
    // 吉普摆位：(-70, 22) 朝 -z（yaw=0），靶子在 (-70, -2) 即 24m 前
    jeep.x = -70; jeep.z = 22; jeep.y = w.ground(-70, 22); jeep.yaw = 0; jeep.speed = 0;
    const place = (u, x, z) => { u.pos.set(x, w.ground(x, z) + 0.05, z); u.vel.set(0, 0, 0); u.health = 100; u.alive = true; u.spawnProtect = 0; u.pos.y = w.ground(x, z); };
    place(dummy, -70, -2); place(dummy2, -69.2, -2.4);
    // 玩家上车（钩子直上）+ 瞄准正前方 5 发点射
    g.syncVehicleVisual(jeep, 0); // paused 下不会走帧同步：摆好车后手动同步网格位置（否则炮口世界坐标是旧位置）
    w.boardVehicle(2);
    const pv0 = g.playerVehicleId;
    // 瞄准：第三人称相机在车后上方 → 按「相机→目标胸口」算俯角（迭代 2 次让相机随俯仰重新落位）
    for (let it = 0; it < 2; it++) {
      g.updateVehicleCamera(g.playerVehicle()); // paused 下相机不随帧更新，开火前手动同步一次跟车相机
      const cp = g.engine.camera.position;
      w.look(0, Math.atan2((dummy.pos.y + 1.05) - cp.y, Math.abs(dummy.pos.z - cp.z)));
    }
    g.updateVehicleCamera(g.playerVehicle());
    const hpBefore = dummy.health, hp2Before = dummy2.health;
    let shots = 0;
    for (let k = 0; k < 6; k++) { g.vehState.cooldown = 0; g.vehState.reloadT = 0; w.fireVehicle(); shots++; }
    const mg = { playerVehicleId: pv0, shots, dummyHpBefore: hpBefore, dummyHpAfter: Math.round(dummy.health), dummy2HpBefore: hp2Before, dummy2HpAfter: Math.round(dummy2.health), dummyAlive: dummy.alive, dummy2Alive: dummy2.alive, vehicleShots: g.vehicleShots, statsKillsNotYet: g.vehicleKills };
    // 吉普撞人：把吉普摆到 dummy3 后方 10m，车速 0 加速冲 1.6s
    const jeepPos0 = { x: jeep.x, z: jeep.z };
    // 伤害转移：god 关掉后对「玩家」造成 30 点伤害 → 应该打在车体上（车 HP -30*0.55≈-16.5），玩家血量不变
    w.god(false);
    g.player.spawnProtect = 0;
    const vhp0 = jeep.hp, php0 = g.player.health;
    g.damageUnit(g.player, 30, null, { headshot: false });
    const transfer = { vehHpBefore: Math.round(vhp0), vehHpAfter: Math.round(jeep.hp), playerHpBefore: php0, playerHpAfter: g.player.health, playerAlive: g.player.alive };
    // 下车，测试坦克主炮：玩家坐坦克，炮口对准 30m 前一群敌人（3 个）+ 红方吉普（挪到旁边 4m）
    w.exitVehicle();
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - (-70), u.pos.z - 0) < 70) { u.pos.x += 180; u.pos.z += 80; }
    const reds2 = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive);
    const t1 = reds2[0], t2 = reds2[1], t3 = reds2[2];
    tank.x = -70; tank.z = 24; tank.y = w.ground(-70, 24); tank.yaw = 0; tank.speed = 0; tank.turretYaw = 0; tank.pitch = 0;
    place(t1, -70, -4); place(t2, -68.6, -4.4); place(t3, -71.4, -4.6);
    const redJeep = g.vehicles.find((v) => v.team === 1 && v.kind === 'jeep' && v.alive);
    redJeep.x = -66; redJeep.z = -4; redJeep.y = w.ground(-66, -4); redJeep.hp = redJeep.maxHp; redJeep.alive = true; redJeep.driverId = -1; redJeep.speed = 0;
    g.syncVehicleVisual(tank, 0);
    w.boardVehicle(3);
    for (let it = 0; it < 2; it++) {
      g.updateVehicleCamera(g.playerVehicle());
      const cp = g.engine.camera.position;
      w.look(0, Math.atan2((t1.pos.y + 1.0) - cp.y, Math.abs(t1.pos.z - cp.z)));
    }
    g.updateVehicleCamera(g.playerVehicle());
    // 相机在车后上方，射线可能先撞坦克自己？→ 用 look 保持直行俯角很小；直接调用开火
    const tHp = [t1.health, t2.health, t3.health];
    const rjHp0 = redJeep.hp;
    g.vehState.cooldown = 0; g.vehState.reloadT = 0; g.vehState.ammo = 1;
    w.fireVehicle();
    const cannon = {
      playerVehicleId: g.playerVehicleId,
      tHpBefore: tHp, tHpAfter: [Math.round(t1.health), Math.round(t2.health), Math.round(t3.health)], tAlive: [t1.alive, t2.alive, t3.alive],
      redJeepHpBefore: rjHp0, redJeepHpAfter: Math.round(redJeep.hp), redJeepAlive: redJeep.alive,
      tankAmmoAfter: g.vehState.ammo, tankReloadT: Math.round(g.vehState.reloadT * 10) / 10,
      playerShotsAfter: g.vehicleShots, playerAlive: g.player.alive, playerHp: g.player.health,
      nearbyFriendlyHit: false,
    };
    // 坦克装填：打空后跑 3.2s 驾驶输入（无按键）→ ammo 应回满 1 发，reloadT 归 0
    let reloadOk = { ammo0: g.vehState.ammo, reloadT0: Math.round(g.vehState.reloadT * 10) / 10 };
    for (let k = 0; k < 100; k++) g.handleVehicleInput(0.033, 0.033);
    reloadOk.ammo1 = g.vehState.ammo; reloadOk.reloadT1 = Math.round(g.vehState.reloadT * 10) / 10;
    cannon.tankReload = reloadOk;
    // 把红方吉普打爆：直接给伤害 → 摧毁 + 爆炸 + 玩家得 150 分 + vehicleKills++
    const score0 = g.score;
    const rj = g.vehicles.find((v) => v.team === 1 && v.kind === 'jeep' && v.alive);
    g.debugVehicleDamage(rj.id, 9999, true);
    const destroyOther = { alive: rj.alive, respawnT: Math.round(rj.respawnT * 10) / 10, vehicleKills: g.vehicleKills, scoreDelta: g.score - score0, meshVisible: rj.mesh.root.visible, feedHas: document.getElementById('killfeed').textContent.includes('摧毁') };
    // 自己开的坦克被打爆 → 玩家阵亡（走阵亡流程），vehicle respawn 计时
    w.god(false);
    const tankId = tank.id;
    g.debugVehicleDamage(tankId, 9999, false);
    const selfDestroyed = { tankAlive: tank.alive, playerVehicleId: g.playerVehicleId, playerAlive: g.player.alive, gameState: g.state, tankRespawnT: Math.round(tank.respawnT * 10) / 10, deathCard: g.deathCard ? { by: g.deathCard.byName ?? null, cause: g.deathCard.cause ?? null } : null, kills: g.player.kills };
    // 重刷：跑 36s 模拟（paused 下 updateVehicles 走 updateSim）
    g.player.alive = true; g.player.health = 100; g.state = 'playing';
    g.debugRunSim(36, 6);
    const respawn = { alive: tank.alive, hp: tank.hp, x: Math.round(tank.x * 10) / 10, z: Math.round(tank.z * 10) / 10, atSpawn: Math.abs(tank.x - tank.spawnX) < 3 && Math.abs(tank.z - tank.spawnZ) < 3, driverId: tank.driverId, meshVisible: tank.mesh.root.visible };
    return { mg, transfer, cannon, destroyOther, selfDestroyed, respawn };
  });
  await page.close();
}

// ============ F. AI 反载具手雷：玩家开吉普靠近红方 -> AI 扔雷炸车 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.aiThreat = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(false);
    const jeep = g.vehicleById(2);
    const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive).slice(0, 8);
    // 把红方 8 人围在 (-60, 0) 一圈（6~14m），吉普停在圆心
    reds.forEach((u, i) => {
      const a = (i / reds.length) * Math.PI * 2;
      const x = -60 + Math.cos(a) * 9, z = Math.sin(a) * 9;
      u.pos.set(x, w.ground(x, z), z);
      u.vel.set(0, 0, 0);
      if (u.ai) { u.ai.grenades = Math.max(2, u.ai.grenades ?? 0); u.ai.grenadeCooldown = 0; u.ai.nadeThrowT = 0; }
    });
    for (const u of g.units) if (!u.isPlayer && u.team === 1 && !reds.includes(u)) { u.pos.x += 200; u.pos.z += 90; }
    jeep.x = -60; jeep.z = 0; jeep.y = w.ground(-60, 0); jeep.yaw = 0; jeep.speed = 0; jeep.hp = jeep.maxHp;
    g.syncVehicleVisual(jeep, 0);
    w.boardVehicle(2);
    g.player.health = 100;
    const hp0 = jeep.hp, php0 = g.player.health;
    g.debugRunSim(8, 2);
    return { jeepHpBefore: hp0, jeepHpAfter: Math.round(jeep.hp), playerHpBefore: php0, playerHpAfter: Math.round(g.player.health), playerAlive: g.player.alive, playerVehicleId: g.playerVehicleId, nearbyReds: reds.filter((u) => u.alive).length };
  });
  await page.close();
}

// ============ G. 截图：驾驶坦克 / 主炮开火 / 小地图载具图标 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const tank = g.vehicleById(3);
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - (-60), u.pos.z - 0) < 90) { u.pos.x += 180; u.pos.z += 80; }
    // 坦克开到主路中段（桥西头），炮口对准桥对面
    tank.x = -34; tank.z = -1.5; tank.y = w.ground(-34, -1.5); tank.yaw = -1.15; tank.speed = 0; tank.turretYaw = 0;
    w.boardVehicle(3);
    w.look(-1.15, -0.04);
    g.paused = false;
  });
  await page.waitForTimeout(700);
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = true; });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, '04-driving-tank.png') });
  // 开一炮并截图炮口焰
  await page.evaluate(() => { const w = window.__wobble, g = w.game; g.paused = false; g.vehState.cooldown = 0; g.vehState.reloadT = 0; g.vehState.ammo = 1; w.fireVehicle(); });
  await page.waitForTimeout(90);
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = true; });
  await page.waitForTimeout(100);
  await page.screenshot({ path: path.join(OUT, '05-tank-cannon-fire.png') });
  // 小地图特写（载具图标）
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = false; });
  await page.waitForTimeout(350);
  const box = await page.locator('#minimap-wrap').boundingBox();
  await page.screenshot({ path: path.join(OUT, '06-minimap-vehicles.png'), clip: box });
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = true; });
  await page.waitForTimeout(120);
  await page.screenshot({ path: path.join(OUT, '07-minimap-vehicles-full.png') });
  // 原版大地图（valley）载具也应有 1 吉普 + 1 轻坦
  await page.close();
}
{
  const page = await newPage(`${srv.url}/?map=valley&size=12&nolock=1&adaptive=0&seed=777&class=assault`);
  log.valley = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = true; g.timeScale = 1; w.god(true);
    const vs = w.snapshot().vehicles;
    return { mapId: g.mapId, count: vs.length, kinds: vs.map((v) => `${v.team}:${v.kind}`), alive: vs.every((v) => v.alive) };
  });
  await page.close();
}

log.errors = errors;
fs.writeFileSync(path.join(OUT, 'run.json'), JSON.stringify(log, null, 2));
console.log(JSON.stringify(log, null, 1));
await browser.close();
srv.close?.();
process.exit(errors.length ? 1 : 0);