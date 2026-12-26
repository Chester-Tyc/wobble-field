// WOBBLE-017 验收：第 5 兵种「工程兵」——冲锋枪 + RPG 火箭筒（反载具）+ 修理焊枪
// A 大厅第 5 张兵种卡 / 数据层  B 真实输入：1/2 切枪、鼠标左键发火箭打红吉普（一发炸）、打红坦克（3 发炸）、装填
// C 火箭炸掩体 + 波及步兵  D 冲锋枪  E 按住 4 修理友方载具  F 部署界面换工程兵  G AI 仍 4 兵种混编  H 截图
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-017/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const newPage = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e.stack || e)));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  return page;
};
const log = {};
const URL_ENG = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=engineer`;
const URL_LOBBY = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777`;

// 注入到页面里的火箭射线净空检测：从低枪口高度到目标，采样地形支撑面 + 世界射线
const CLEAR_FN = `
  window.__findSpot = function (vx, vy, vz, tgtY, dist) { if (!Number.isFinite(tgtY)) return null;
    const w = window.__wobble, g = w.game, V3 = g.player.pos.constructor;
    let best = null;
    for (let rr = dist; rr <= dist + 10; rr += 3) {
      for (let a = 0; a < 32; a++) {
        const ang = (a + 0.37) / 32 * Math.PI * 2;
        const px = vx + Math.cos(ang) * rr, pz = vz + Math.sin(ang) * rr;
        const gy = w.ground(px, pz);
        if (Math.abs(gy - vy) > 2.6) continue;
        const low = new V3(px, gy + 1.02, pz);
        const tgt = new V3(vx, tgtY, vz);
        const d = tgt.clone().sub(low); const len = d.length(); d.normalize();
        let ok = g.world.raycast(low, d, Math.max(0.5, len - 0.9)) === null;
        for (let s = 1.0; ok && s < len - 0.6; s += 0.6) {
          const x = low.x + d.x * s, y = low.y + d.y * s, z = low.z + d.z * s;
          if (w.ground(x, z) > y - 0.28) ok = false;
        }
        if (!ok) continue;
        // 蓄意稍抬瞄准：抵消枪口比视线低 0.2m + 微小散布
        best = { px, pz, gy, tx: vx, ty: tgtY + 0.35, tz: vz };
        break;
      }
      if (best) break;
    }
    return best;
  };
  window.__aimAt = function (spot) {
    const w = window.__wobble, g = w.game;
    w.teleport(spot.px, spot.pz);
    g.player.pos.y = spot.gy; g.player.vel.set(0, 0, 0);
    const dx = spot.tx - spot.px, dz = spot.tz - spot.pz, dy = spot.ty - (spot.gy + 1.6);
    w.look(Math.atan2(dx, dz) + Math.PI, Math.atan2(dy, Math.hypot(dx, dz)));
    return { px: Math.round(spot.px * 10) / 10, pz: Math.round(spot.pz * 10) / 10, dist: Math.round(Math.hypot(dx, dz) * 10) / 10, yaw: Math.round(g.playerState.yaw * 100) / 100, pitch: Math.round(g.playerState.pitch * 100) / 100 };
  };
  window.__patchBoom = function () {
    const g = window.__wobble.game; window.__booms = [];
    if (g.__boomPatched) return; g.__boomPatched = true;
    const orig = g.explode.bind(g);
    g.explode = (pos, team, oip, oid, opts) => {
      window.__booms.push({ pos: pos.toArray().map((n) => Math.round(n * 100) / 100), finitePos: Number.isFinite(pos.x + pos.y + pos.z), dCam: Number.isFinite(g.engine.camera.position.distanceTo(pos)) ? Math.round(g.engine.camera.position.distanceTo(pos) * 10) / 10 : String(g.engine.camera.position.distanceTo(pos)), cameraFinite: Number.isFinite(g.engine.camera.position.x + g.engine.camera.position.y + g.engine.camera.position.z), oip, team, opts: opts || null, t: Math.round(g.time * 100) / 100 });
      return orig(pos, team, oip, oid, opts);
    };
  };
`;

// ============ A. 大厅 5 张兵种卡 + 数据层 ============
{
  const page = await newPage(URL_LOBBY);
  log.lobby = await page.evaluate(() => {
    const w = window.__wobble;
    const cards = [...document.querySelectorAll('.class-option')].map((el) => ({ cls: el.dataset.class, href: el.getAttribute('href'), text: el.innerText.replace(/\s+/g, ' ').trim() }));
    const defs = w.classDefs();
    const wps = w.weapons();
    return {
      cards, count: cards.length,
      engineerDef: defs.engineer ? { name: defs.engineer.name, weapon: defs.engineer.weapon, perkName: defs.engineer.perkName, accent: defs.engineer.accent } : null,
      classKeys: Object.keys(defs),
      smg: wps.smg ? { name: wps.smg.name, dmg: wps.smg.damage, mag: wps.smg.magSize, fireInterval: wps.smg.fireInterval } : null,
      rpg: wps.rpg ? { name: wps.rpg.name, dmg: wps.rpg.damage, mag: wps.rpg.magSize, reload: wps.rpg.reloadTime } : null,
      deployBtns: [...document.querySelectorAll('.deploy-cls')].map((b) => b.dataset.cls),
    };
  });
  await page.close();
}

// ============ A2. 工程兵大厅截图 ============
{
  const page = await newPage(`${URL_LOBBY}&class=engineer`);
  await page.waitForTimeout(500);
  log.lobbyActive = await page.evaluate(() => ({
    active: [...document.querySelectorAll('.class-option.active')].map((e) => e.dataset.class),
  }));
  await page.screenshot({ path: path.join(OUT, 'lobby-engineer.png') });
  await page.close();
}

// ============ B. 真实输入：切枪 → 火箭打红吉普（一发炸）→ 打红坦克（3 发炸）→ 装填 → 冲锋枪 ============
{
  const page = await newPage(URL_ENG);
  await page.evaluate(CLEAR_FN);
  const setup = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0.2;
    window.__patchBoom();
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 160; u.pos.z += 160; }
    const s = w.snapshot();
    return { playerClass: g.playerClass, weapon: g.playerState.weapon, ammoSmg: g.playerState.ammo.smg, ammoRpg: g.playerState.ammo.rpg, reds: s.vehicles.filter((v) => v.team === 1).map((v) => ({ id: v.id, kind: v.kind, x: Math.round(v.x * 10) / 10, z: Math.round(v.z * 10) / 10, hp: v.hp, aiDriven: v.aiDriven })) };
  });
  log.init = setup;
  const jeep = setup.reds.find((v) => v.kind === 'jeep' && !v.aiDriven);
  const tank = setup.reds.find((v) => v.kind === 'tank' && !v.aiDriven);
  const aimAtVehicle = async (vid, dist, tgtOff) => page.evaluate(({ vid, dist, tgtOff }) => {
    const g = window.__wobble.game; const v = g.vehicleById(vid);
    const spot = window.__findSpot(v.x, v.y, v.z, v.y + tgtOff, dist);
    if (!spot) return null;
    return window.__aimAt(spot);
  }, { vid, dist, tgtOff });
  const fireClick = async () => { await page.mouse.move(640, 360); await page.mouse.down(); await page.waitForTimeout(120); await page.mouse.up(); };

  // B1. 切到 RPG，看 HUD
  await page.keyboard.press('Digit2');
  await page.waitForTimeout(1200);
  log.switchRpg = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    return { weapon: g.playerState.weapon, ammo: g.playerState.ammo.rpg, hudName: document.getElementById('wpn-name').textContent, hudMag: document.getElementById('ammo-mag').textContent + '/' + document.getElementById('ammo-max').textContent };
  });

  // B2. 打红吉普
  log.aimJeep = await aimAtVehicle(jeep.id, 17, 0.9);
  await page.waitForTimeout(900);
  await page.screenshot({ path: path.join(OUT, 'engineer-rpg-hud.png') });
  await fireClick();
  await page.waitForTimeout(250);
  log.midFlight = await page.evaluate(() => { const w = window.__wobble, g = w.game; return { rockets: w.rockets().map((r) => ({ x: Math.round(r.x * 10) / 10, y: Math.round(r.y * 10) / 10, z: Math.round(r.z * 10) / 10 })), ammo: g.playerState.ammo.rpg, hits: g.rocketHits, time: Math.round(g.time * 100) / 100 }; });
  await page.screenshot({ path: path.join(OUT, 'rocket-flight.png') });
  for (let i = 0; i < 24; i++) {
    await page.waitForTimeout(300);
    const done = await page.evaluate(() => window.__wobble.game.rocketHits > 0 && window.__wobble.rockets().length === 0);
    if (done) break;
  }
  log.rocketVsJeep = await page.evaluate(({ vid }) => {
    const w = window.__wobble, g = w.game; const v = g.vehicleById(vid); const s = w.snapshot();
    return { alive: v.alive, hp: Math.round(v.hp), rocketHits: g.rocketHits, ammo: g.playerState.ammo.rpg, score: g.score, vehKills: s.vehicleStats?.kills ?? null, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 160), booms: window.__booms };
  }, { vid: jeep.id });
  await page.screenshot({ path: path.join(OUT, 'rocket-boom.png') });

  // B3. 打红坦克：连续 3 发（每发等爆炸完成 + 冷却结束）
  const tankLog = [];
  for (let k = 0; k < 3; k++) {
    const hitsBefore = await page.evaluate(() => window.__wobble.game.rocketHits);
    log['aimTank' + k] = await aimAtVehicle(tank.id, 18, 1.1);
    for (let i = 0; i < 40; i++) { await page.waitForTimeout(250); const rdy = await page.evaluate(() => { const g = window.__wobble.game; return g.playerState.cooldown.rpg <= 0.001 && g.playerState.switchT <= 0 && !g.playerState.reloading && g.playerState.weapon === 'rpg'; }); if (rdy) break; }
    await page.waitForTimeout(500);
    await fireClick();
    for (let i = 0; i < 30; i++) {
      await page.waitForTimeout(300);
      const st = await page.evaluate(({ hb }) => { const g = window.__wobble.game; return { done: g.rocketHits > hb && window.__wobble.rockets().length === 0, ammo: g.playerState.ammo.rpg, cd: g.playerState.cooldown.rpg }; }, { hb: hitsBefore });
      if (st.done && st.cd <= 0.02) break;
    }
    tankLog.push(await page.evaluate(({ vid }) => { const w = window.__wobble, g = w.game; const v = g.vehicleById(vid); const s = w.snapshot(); return { shot: g.rocketHits, alive: v.alive, hp: Math.round(v.hp), ammo: g.playerState.ammo.rpg, booms: window.__booms.length, cd: Math.round(g.playerState.cooldown.rpg * 100) / 100, aliveP: g.player.alive, state: g.state }; }, { vid: tank.id }));
    if (k === 0) await page.screenshot({ path: path.join(OUT, 'rocket-vs-tank.png') });
    if (k === 2) await page.screenshot({ path: path.join(OUT, 'tank-destroyed.png') });
  }
  log.rocketVsTank = tankLog;
  log.afterTank = await page.evaluate(() => { const w = window.__wobble, g = w.game; const s = w.snapshot(); return { weapon: g.playerState.weapon, ammo: g.playerState.ammo.rpg, rocketHits: g.rocketHits, vehKills: s.vehicleStats?.kills ?? null, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), booms: window.__booms.map((b) => ({ pos: b.pos, finitePos: b.finitePos, dCam: b.dCam, cameraFinite: b.cameraFinite, oip: b.oip, team: b.team, opts: b.opts && b.opts.vehicleMult })) }; });

  // B4. 装填：按 R → 等装填完成
  await page.keyboard.press('KeyR');
  await page.waitForTimeout(400);
  log.reloading = await page.evaluate(() => { const g = window.__wobble.game; return { reloading: g.playerState.reloading, reloadT: Math.round(g.playerState.reloadT * 10) / 10, ammo: g.playerState.ammo.rpg }; });
  for (let i = 0; i < 40; i++) {
    await page.waitForTimeout(400);
    const st = await page.evaluate(() => { const g = window.__wobble.game; return { reloading: g.playerState.reloading, ammo: g.playerState.ammo.rpg }; });
    if (!st.reloading) break;
  }
  log.reloaded = await page.evaluate(() => { const g = window.__wobble.game; return { reloading: g.playerState.reloading, ammo: g.playerState.ammo.rpg, hudMag: document.getElementById('ammo-mag')?.textContent }; });

  // B5. 切回 1 号冲锋枪，真实开火
  await page.keyboard.press('Digit1');
  await page.waitForTimeout(1200);
  log.smgHud = await page.evaluate(() => { const g = window.__wobble.game; return { weapon: g.playerState.weapon, ammo: g.playerState.ammo.smg, hudName: document.getElementById('wpn-name').textContent, hudMag: document.getElementById('ammo-mag').textContent + '/' + document.getElementById('ammo-max').textContent }; });
  const ammoBefore = log.smgHud.ammo;
  await page.mouse.down(); await page.waitForTimeout(800); await page.mouse.up();
  await page.waitForTimeout(400);
  log.smgFire = await page.evaluate(({ ab }) => { const g = window.__wobble.game; return { weapon: g.playerState.weapon, ammoBefore: ab, ammoAfter: g.playerState.ammo.smg, shotsFired: ab - g.playerState.ammo.smg }; }, { ab: ammoBefore });
  await page.close();
}

// ============ C. 火箭炸可破坏掩体 + 波及旁边红兵 ============
{
  const page = await newPage(URL_ENG);
  await page.evaluate(CLEAR_FN);
  log.rocketVsCover = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 3; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0.3;
    window.__patchBoom();
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 160; u.pos.z += 160; }
    const crate0 = w.destructibles().find((d) => d.kind === 'crate' && Math.abs(d.x + 114.5) < 0.2 && Math.abs(d.z - 4.5) < 0.2); const crate = w.destructibleInfo(crate0.id);
    const reds = g.units.filter((u) => u.team === 1 && !u.isPlayer).slice(0, 2);
    reds.forEach((r, i) => { r.alive = true; r.health = 100; r.spawnProtect = 0; r.vel.set(0, 0, 0); const rx = crate.x + (i === 0 ? 1.6 : -1.5), rz = crate.z + 1.1; r.pos.set(rx, w.ground(rx, rz), rz); });
    const spot = window.__findSpot(crate.x, crate.y, crate.z, crate.y + 0.02, 12);
    if (!spot) return { err: 'no spot' };
    const aim = window.__aimAt(spot);
    g.playerState.weapon = 'rpg'; g.playerState.switchT = 0; g.playerState.cooldown.rpg = 0;
    return { crateId: crate.id, crate: { x: crate.x, y: crate.y, z: crate.z, hp: crate.hp }, aim, reds: reds.map((r) => ({ id: r.id, hp: r.health, x: Math.round(r.pos.x * 10) / 10, z: Math.round(r.pos.z * 10) / 10 })) };
  });
  await page.waitForTimeout(700);
  await page.mouse.move(640, 360); await page.mouse.down(); await page.waitForTimeout(120); await page.mouse.up();
  await page.waitForTimeout(1600);
  log.rocketVsCoverAfter = await page.evaluate(({ crateId, reds }) => {
    const w = window.__wobble, g = w.game; const info = w.destructibleInfo(crateId); return { crate: { destroyed: info.destroyed, hp: info.hp, collidersInWorld: info.collidersInWorld, coverRemoved: info.coverRemoved, rayBlocked: info.rayBlocked, meshScaleY: info.meshScaleY }, reds: reds.map((r) => { const u = g.units[r.id]; return { id: r.id, alive: u.alive, hp: Math.round(u.health) }; }), rocketHits: g.rocketHits, ammo: g.playerState.ammo.rpg, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), booms: window.__booms };
  }, { crateId: log.rocketVsCover.crateId, reds: log.rocketVsCover.reds });
  await page.close();
}

// ============ D. 按住 4 修理友方载具（真实键盘按住，timeScale 3 加速模拟） ============
{
  const page = await newPage(URL_ENG);
  log.repairSetup = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 3; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0.3;
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 160; u.pos.z += 160; }
    const vs = w.snapshot().vehicles;
    const jeep = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven) ?? vs.find((v) => v.team === 0 && v.kind === 'jeep');
    w.vehicleDamage(jeep.id, 170, false);
    const v = g.vehicleById(jeep.id);
    w.teleport(v.x + 2.2, v.z + 1.8);
    const dx = v.x - g.player.pos.x, dz = v.z - g.player.pos.z;
    w.look(Math.atan2(dx, dz) + Math.PI, -0.12);
    return { id: jeep.id, kind: jeep.kind, hpAfterDamage: Math.round(v.hp), maxHp: v.maxHp };
  });
  await page.waitForTimeout(700);
  await page.keyboard.down('Digit4');
  await page.waitForTimeout(900);
  log.repairing = await page.evaluate(({ id }) => {
    const w = window.__wobble, g = w.game; const v = g.vehicleById(id); const s = w.snapshot();
    return { hp: Math.round(v.hp), engineerRepairTotal: Math.round(g.engineerRepairTotal), toast: document.getElementById('toast').textContent };
  }, { id: log.repairSetup.id });
  await page.screenshot({ path: path.join(OUT, 'repair.png') });
  for (let i = 0; i < 50; i++) {
    await page.waitForTimeout(300);
    const st = await page.evaluate(({ id }) => { const g = window.__wobble.game; const v = g.vehicleById(id); return { hp: v.hp, max: v.maxHp }; }, { id: log.repairSetup.id });
    if (st.hp >= st.max - 0.01) break;
  }
  await page.keyboard.up('Digit4');
  await page.waitForTimeout(300);
  log.repaired = await page.evaluate(({ id }) => {
    const w = window.__wobble, g = w.game; const v = g.vehicleById(id); const s = w.snapshot();
    return { hp: Math.round(v.hp), maxHp: v.maxHp, engineerRepairs: g.engineerRepairs, engineerRepairTotal: Math.round(g.engineerRepairTotal), score: g.score, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 160), toast: document.getElementById('toast').textContent };
  }, { id: log.repairSetup.id });
  await page.waitForTimeout(3500);
  await page.keyboard.down('Digit4'); await page.waitForTimeout(700); await page.keyboard.up('Digit4');
  log.repairFullToast = await page.evaluate(() => document.getElementById('toast').textContent);
  await page.close();
}

// ============ E. 部署界面换工程兵（真实点击）+ AI 仍是 4 兵种混编 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  await page.evaluate(() => { const g = window.__wobble.game; g.startGame(); g.state = 'deploy'; g.paused = false; g.timeScale = 1; g.hud.syncPhase(); });
  await page.waitForTimeout(900);
  await page.evaluate(() => { document.querySelector('.deploy-cls[data-cls="engineer"]').click(); });
  await page.waitForTimeout(900);
  log.deploySwitch = await page.evaluate(() => {
    const g = window.__wobble.game; const cls = {};
    for (const u of g.units) if (!u.isPlayer) cls[u.cls] = (cls[u.cls] ?? 0) + 1;
    return { exists: !!document.querySelector('.deploy-cls[data-cls="engineer"]'), aiClasses: cls, playerClass: g.playerClass, weapon: g.playerState.weapon, ammoSmg: g.playerState.ammo.smg, ammoRpg: g.playerState.ammo.rpg, state: g.state, deployVisible: !document.getElementById('deploy-screen')?.classList.contains('hidden'), active: [...document.querySelectorAll('.deploy-cls.active')].map((b) => b.dataset.cls), desc: document.getElementById('deploy-cls-desc')?.textContent };
  });
  await page.screenshot({ path: path.join(OUT, 'deploy-classes.png') });
  await page.close();
}

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'engineer.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();