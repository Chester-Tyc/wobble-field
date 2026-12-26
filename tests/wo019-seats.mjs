// WOBBLE-019 验收：载具多座位（吉普 3 座：驾驶 / 副驾机枪位 / 后座；坦克 2 座：驾驶主炮 / 车顶机枪）
// A 玩家上吉普：0 号驾驶座 HUD 播报；真实按 Q 换到 1 号机枪位（真实鼠标左键开火，车装机枪 80 发）；再 Q 到后座；再 Q 回驾驶
// B 队友自动上车（2 名 AI 步兵上车 → 1/2 号座）；AI 机枪手自动对视野内敌人开火（gunnerShots > 0、敌人掉血/阵亡）
// C 玩家下车（E）→ AI 乘员跟着下车（座位清空、回到地面）
// D 坦克 2 座：驾驶 → Q → 车顶机枪位（车装机枪），再 Q 回驾驶
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-019/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const newPage = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  return page;
};
const URL_PLAY = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`;
const log = {};

const HELPERS = `
  window.__startClean = function () {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    return true;
  };
  window.__parkJeep = function () { // 把玩家驾驶的吉普放到一片空地（不动 AI）
    const w = window.__wobble, g = w.game;
    const vs = w.snapshot().vehicles;
    const jeepS = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven);
    const v = g.vehicleById(jeepS.id);
    return { id: v.id, x: v.x, z: v.z };
  };
`;

// ============ A. 吉普 3 座：驾驶 → Q 机枪位（左键开火）→ 后座 → 回驾驶 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.A_setup = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    // 清场：AI 全部挪远，避免自动上车挤掉换座目标
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 220; u.pos.z += 220; }
    const vs = w.snapshot().vehicles;
    const jeepS = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven);
    const ok = w.boardVehicle(jeepS.id);
    const s = w.snapshot();
    const j = s.vehicles.find((v) => v.id === jeepS.id);
    return { ok, jeepId: jeepS.id, playerSeat: s.playerSeat, vehicleId: s.playerVehicleId, seats: j.seats, driverId: j.driverId, hudName: document.getElementById('veh-name')?.textContent, wpnName: document.getElementById('wpn-name')?.textContent, ammoMax: document.getElementById('ammo-max')?.textContent, keys: document.getElementById('veh-keys')?.textContent };
  });
  await page.waitForTimeout(700);
  log.A_seat0 = await page.evaluate(() => ({ hudName: document.getElementById('veh-name')?.textContent, wpnName: document.getElementById('wpn-name')?.textContent, ammoMax: document.getElementById('ammo-max')?.textContent, ammoMag: document.getElementById('ammo-mag')?.textContent }));
  // 按 Q → 机枪位
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(900);
  log.A_seat1 = await page.evaluate(({ jid }) => {
    const w = window.__wobble, g = w.game; const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
    return { playerSeat: s.playerSeat, seats: j.seats, driverId: j.driverId, hudName: document.getElementById('veh-name')?.textContent, wpnName: document.getElementById('wpn-name')?.textContent, ammoMag: document.getElementById('ammo-mag')?.textContent, ammoMax: document.getElementById('ammo-max')?.textContent, toast: document.getElementById('toast')?.textContent };
  }, { jid: log.A_setup.jeepId });
  await page.screenshot({ path: path.join(OUT, 'gunner-seat.png') });
  // 真实鼠标左键开火（车装机枪）
  const shotsBefore = await page.evaluate(() => window.__wobble.snapshot().vehicleStats.shots);
  await page.mouse.move(640, 360);
  await page.mouse.down(); await page.waitForTimeout(500); await page.mouse.up();
  await page.waitForTimeout(500);
  log.A_fire = await page.evaluate(({ sb, jid }) => {
    const w = window.__wobble, g = w.game; const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
    return { shotsBefore: sb, shotsAfter: s.vehicleStats.shots, ammoMag: document.getElementById('ammo-mag')?.textContent, vehAmmo: j.ammo, playerSeat: s.playerSeat };
  }, { sb: shotsBefore, jid: log.A_setup.jeepId });
  // 再 Q → 后座
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(900);
  log.A_seat2 = await page.evaluate(() => ({
    playerSeat: window.__wobble.snapshot().playerSeat,
    hudName: document.getElementById('veh-name')?.textContent,
    wpnName: document.getElementById('wpn-name')?.textContent,
    ammoMag: document.getElementById('ammo-mag')?.textContent,
    toast: document.getElementById('toast')?.textContent,
  }));
  // 再 Q → 回驾驶
  await page.keyboard.press('KeyQ');
  await page.waitForTimeout(900);
  log.A_seat0again = await page.evaluate(() => ({
    playerSeat: window.__wobble.snapshot().playerSeat,
    hudName: document.getElementById('veh-name')?.textContent,
    wpnName: document.getElementById('wpn-name')?.textContent,
    ammoMax: document.getElementById('ammo-max')?.textContent,
  }));
  await page.close();
}

// ============ B. 队友自动上车 + AI 机枪手开火 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.B_setup = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    const vs = w.snapshot().vehicles;
    const jeepS = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven);
    const v = g.vehicleById(jeepS.id);
    w.boardVehicle(jeepS.id);
    // 清场：其他 AI 挪走，留下 2 名友方 AI 步兵（非医疗）站到车旁 4m
    const blues = g.units.filter((u) => !u.isPlayer && u.team === 0 && u.cls !== 'medic');
    const mates = blues.slice(0, 2);
    for (const u of g.units) if (!u.isPlayer && !mates.includes(u)) { u.pos.x += 200; u.pos.z += 200; }
    for (const veh of g.vehicles) if (veh.id !== jeepS.id) { if (veh.aiRoute) { veh.crew = []; veh.aiRoute = null; veh.driverId = -1; veh.seats?.fill(-1); } veh.x += 80; veh.z += 200; }
    mates.forEach((m, i) => { m.ai.rallyHoldUntil = 0; m.pos.set(v.x + (i === 0 ? 3.0 : -3.0), v.y, v.z + 2.0); m.vel.set(0, 0, 0); });
    // 再放 1 名红兵在车前方 22~30m 有清晰视线的空地（给 AI 机枪手打）
    const red = g.units.find((u) => u.team === 1 && u.alive);
    let best = null;
    for (let rr = 22; rr <= 30 && !best; rr += 2) {
      for (let a = 0; a < 32 && !best; a++) {
        const ang = (a + 0.3) / 32 * Math.PI * 2;
        const x = v.x + Math.cos(ang) * rr, z = v.z + Math.sin(ang) * rr;
        const gy = w.ground(x, z);
        if (!w.inBounds(x, z, 3) || g.world.isBlocked(x, z, 0.6, gy)) continue;
        const eyePos = g.player.pos.constructor; void eyePos;
        // 视线检查：车顶（v.y+1.6）→ 红兵胸口
        const o = new (g.player.pos.constructor)(v.x, v.y + 1.6, v.z);
        const to = new (g.player.pos.constructor)(x, gy + 1.15, z);
        const d = to.clone().sub(o); const len = d.length(); d.multiplyScalar(1 / len);
        if (g.world.raycast(o, d, len - 0.9)) continue;
        best = { x, z, gy, ang };
      }
    }
    if (best) { red.pos.set(best.x, best.gy, best.z); red.vel.set(0, 0, 0); red.spawnProtect = 0; red.health = 100; }
    return { jeepId: jeepS.id, mates: mates.map((m) => ({ id: m.id, cls: m.cls, name: m.name })), red: red ? { id: red.id, x: Math.round(red.pos.x * 10) / 10, z: Math.round(red.pos.z * 10) / 10 } : null };
  });
  // B1：推进模拟让队友上车（0.35s 一拍）
  log.B_pickup = await page.evaluate(({ jid }) => {
    const w = window.__wobble, g = w.game;
    g.debugRunSim(1.5, 1.5);
    const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
    return { pickups: s.vehicleStats.pickups, seats: j.seats, crew: j.crew, aiDriven: j.aiDriven, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), toast: document.getElementById('toast').textContent };
  }, { jid: log.B_setup.jeepId });
  // B2：AI 机枪手开火（多跑几拍；敌人站桩在 26m）
  log.B_gunner = await page.evaluate(({ jid, redId }) => {
    const w = window.__wobble, g = w.game;
    let shots = 0;
    for (let k = 0; k < 30; k++) {
      g.debugRunSim(0.25, 0.25);
      const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
      shots = j.gunnerShots ?? 0;
      const red = g.units[redId];
      if (shots >= 4 || (red && !red.alive)) break;
      if (red && red.alive) { red.health = Math.min(red.health, 100); } // 不让它回满，便于观察掉血
    }
    const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
    const red = g.units[redId];
    return { gunnerShots: j.gunnerShots, seats: j.seats, crew: j.crew, red: red ? { alive: red.alive, hp: Math.round(red.health) } : null, turretYaw: null, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 220) };
  }, { jid: log.B_setup.jeepId, redId: log.B_setup.red?.id ?? -1 });
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, 'ai-gunner.png') });
  // B3：玩家下车 → 队友跟着下车
  log.B_exit = await page.evaluate(({ jid }) => {
    const w = window.__wobble, g = w.game;
    w.exitVehicle();
    g.debugRunSim(0.3, 0.3);
    const s = w.snapshot(); const j = s.vehicles.find((v) => v.id === jid);
    const v = g.vehicleById(jid);
    const near = g.units.filter((u) => !u.isPlayer && u.team === 0 && Math.hypot(u.pos.x - v.x, u.pos.z - v.z) < 12).map((u) => u.id);
    return { playerVehicleId: s.playerVehicleId, playerSeat: s.playerSeat, seats: j.seats, crew: j.crew, driverId: j.driverId, aiOutNear: near };
  }, { jid: log.B_setup.jeepId });
  await page.close();
}

// ============ C. 坦克 2 座：驾驶 → Q 车顶机枪 → 回驾驶 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.C = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    const vs = w.snapshot().vehicles;
    const tankS = vs.find((v) => v.team === 0 && v.kind === 'tank');
    w.boardVehicle(tankS.id);
    const s0 = w.snapshot();
    const t0 = s0.vehicles.find((v) => v.id === tankS.id);
    w.switchSeat();
    const s1 = w.snapshot();
    const t1 = s1.vehicles.find((v) => v.id === tankS.id);
    const fireOk = w.fireVehicle? null : null;
    const shotsBefore = s1.vehicleStats.shots;
    const fired = w.game.debugFireVehicle();
    const s2 = w.snapshot();
    w.switchSeat();
    const s3 = w.snapshot();
    return {
      tankId: tankS.id,
      s0: { seat: s0.playerSeat, seats: t0.seats, driverId: t0.driverId },
      s1: { seat: s1.playerSeat, seats: t1.seats, driverId: t1.driverId },
      gunnerFire: { fired, shotsBefore, shotsAfter: s2.vehicleStats.shots, ammo: s2.veh?.ammo ?? null },
      s3: { seat: s3.playerSeat, driverId: s3.vehicles.find((v) => v.id === tankS.id).driverId },
    };
  });
  await page.close();
}

const checks = {
  A_boarded_driver: log.A_setup?.ok === true && log.A_setup?.playerSeat === 0 && Array.isArray(log.A_setup?.seats) && log.A_setup.seats.length === 3 && log.A_setup.seats[0] === 0,
  A_hud_seat0: /越野吉普 · 驾驶/.test(log.A_seat0?.hudName ?? '') && log.A_seat0?.wpnName === '车载机枪' && log.A_seat0?.ammoMax === '180',
  A_Q_to_gunner: log.A_seat1?.playerSeat === 1 && /越野吉普 · 机枪位/.test(log.A_seat1?.hudName ?? '') && log.A_seat1?.wpnName === '车装机枪' && log.A_seat1?.ammoMax === '80',
  A_gunner_fired: (log.A_fire?.shotsAfter ?? 0) > (log.A_fire?.shotsBefore ?? 0) && Number(log.A_fire?.ammoMag) < 80,
  A_Q_to_rear: log.A_seat2?.playerSeat === 2 && /越野吉普 · 后座/.test(log.A_seat2?.hudName ?? '') && log.A_seat2?.ammoMag === '—',
  A_Q_back_driver: log.A_seat0again?.playerSeat === 0 && /越野吉普 · 驾驶/.test(log.A_seat0again?.hudName ?? '') && log.A_seat0again?.ammoMax === '180',
  B_teammates_picked: (log.B_pickup?.pickups ?? 0) >= 2 && (log.B_pickup?.seats ?? []).slice(1).every((s) => s >= 0),
  B_ai_gunner_fired: (log.B_gunner?.gunnerShots ?? 0) >= 4,
  B_gunner_hurt_enemy: !!log.B_gunner?.red && (log.B_gunner.red.alive === false || log.B_gunner.red.hp < 100),
  B_exit_dismount: log.B_exit?.playerVehicleId === -1 && (log.B_exit?.seats ?? [1]).every((s) => s < 0) && (log.B_exit?.aiOutNear?.length ?? 0) >= 2,
  C_tank_driver: log.C?.s0?.seat === 0 && log.C?.s0?.seats?.length === 2 && log.C?.s0?.driverId === 0,
  C_tank_roof_gunner: log.C?.s1?.seat === 1 && log.C?.s1?.seats?.[1] === 0,
  C_tank_gunner_fired: log.C?.gunnerFire?.fired === true && (log.C?.gunnerFire?.shotsAfter ?? 0) > (log.C?.gunnerFire?.shotsBefore ?? 0),
  C_tank_back_driver: log.C?.s3?.seat === 0 && log.C?.s3?.driverId === 0,
};
const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
log.checks = checks; log.failed = failed; log.errors = errors;
fs.writeFileSync(path.join(OUT, 'seats.json'), JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'run-019.txt'), JSON.stringify({ checks, failed, errors }, null, 2));
console.log(JSON.stringify({ checks, failed, errors: errors.length }, null, 2));
await browser.close();
srv.srv.close();
process.exit(failed.length || errors.length ? 1 : 0);