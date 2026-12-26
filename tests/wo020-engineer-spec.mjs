// WOBBLE-020 验收：工程兵专精（反坦克地雷 / 战地焊工）
// A 部署界面专精按钮（点击切换 + 高亮）；局内 B 键切换
// B 反坦克地雷：真实按 5 埋雷 → 冷却中再按无效 → 红吉普压上 → 地雷起爆、吉普被毁、mineKills+1、雷消失
// C 战地焊工：按住 4 修车 ≈85 HP/s（对比普通 55）；还能修友方受损重生信标（hp 回升 + beaconRepairTotal > 0）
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
const log = {};
const URL_MINE = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=engineer&espec=mine`;
const URL_WELD = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=engineer&espec=weld`;

// ============ A. 部署界面工程专精按钮 + 局内 B 键切换 ============
{
  const page = await newPage(URL_MINE);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'deploy'; g.paused = false; g.timeScale = 1; g.hud.syncPhase();
  });
  await page.waitForTimeout(900);
  log.A_before = await page.evaluate(() => ({
    spec: window.__wobble.snapshot().engineer.spec,
    btns: [...document.querySelectorAll('.espec-btn')].map((b) => ({ espec: b.dataset.espec, active: b.classList.contains('active'), text: b.innerText.replace(/\s+/g, ' ').trim() })),
  }));
  await page.click('.espec-btn[data-espec="weld"]');
  await page.waitForTimeout(700);
  log.A_clickWeld = await page.evaluate(() => ({ spec: window.__wobble.snapshot().engineer.spec, active: [...document.querySelectorAll('.espec-btn.active')].map((b) => b.dataset.espec), switches: window.__wobble.snapshot().engineer.switches, toast: document.getElementById('toast')?.textContent }));
  await page.screenshot({ path: path.join(OUT, 'deploy-espec.png') });
  await page.click('.espec-btn[data-espec="mine"]');
  await page.waitForTimeout(500);
  log.A_clickMine = await page.evaluate(() => ({ spec: window.__wobble.snapshot().engineer.spec, active: [...document.querySelectorAll('.espec-btn.active')].map((b) => b.dataset.espec) }));
  // 局内真实按 B 切换
  await page.evaluate(() => { const w = window.__wobble, g = w.game; g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true); g.player.spawnProtect = 0; g.hud.syncPhase(); });
  await page.keyboard.press('KeyB');
  await page.waitForTimeout(900);
  log.A_keyB = await page.evaluate(() => ({ spec: window.__wobble.snapshot().engineer.spec, switches: window.__wobble.snapshot().engineer.switches, toast: document.getElementById('toast')?.textContent }));
  await page.close();
}

// ============ B. 反坦克地雷：按 5 埋雷 → 冷却 → 红吉普压上起爆 ============
{
  const page = await newPage(URL_MINE);
  log.B_init = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    // 清场：AI 挪远，只留下 1 辆红吉普（id 5，非 AI 驾驶）稍后压雷
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 220; u.pos.z += 220; }
    const vs = w.snapshot().vehicles;
    const redJeep = vs.find((v) => v.team === 1 && v.kind === 'jeep' && !v.aiDriven);
    for (const veh of g.vehicles) if (veh.id !== redJeep.id) { veh.x += 90; veh.z += 220; if (veh.aiRoute) { veh.crew = []; veh.aiRoute = null; veh.driverId = -1; veh.seats?.fill(-1); } }
    // 玩家站在基地门口平地
    w.teleport(-142, 12); g.player.pos.y = w.ground(-142, 12);
    return { redJeepId: redJeep.id, redJeepHp: redJeep.hp, spec: w.snapshot().engineer.spec, player: [Math.round(g.player.pos.x), Math.round(g.player.pos.z)] };
  });
  await page.waitForTimeout(500);
  await page.keyboard.press('Digit5');
  await page.waitForTimeout(1000);
  log.B_placed = await page.evaluate(() => {
    const w = window.__wobble; const s = w.snapshot();
    return { mines: s.engineer.mines, minesPlaced: s.engineer.minesPlaced, cd: s.engineer.mineCooldown, toast: document.getElementById('toast')?.textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 160) };
  });
  await page.screenshot({ path: path.join(OUT, 'at-mine.png') });
  // 冷却中再按 5：不应多出第二颗
  await page.keyboard.press('Digit5');
  await page.waitForTimeout(700);
  log.B_cooldown = await page.evaluate(() => { const s = window.__wobble.snapshot(); return { minesCount: s.engineer.mines.length, minesPlaced: s.engineer.minesPlaced, toast: document.getElementById('toast')?.textContent }; });
  // 红吉普压上地雷 → 起爆
  log.B_boom = await page.evaluate(({ rj }) => {
    const w = window.__wobble, g = w.game;
    const m = w.snapshot().engineer.mines[0];
    const v = g.vehicleById(rj);
    v.x = m.x; v.z = m.z; v.y = m.y; v.speed = 0;
    g.debugRunSim(3.0, 1.0);
    const s = w.snapshot(); const vv = s.vehicles.find((x) => x.id === rj);
    return { redJeep: { alive: vv.alive, hp: Math.round(vv.hp) }, minesLeft: s.engineer.mines.length, mineKills: s.engineer.mineKills, minesPlaced: s.engineer.minesPlaced, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 240), toast: document.getElementById('toast')?.textContent };
  }, { rj: log.B_init.redJeepId });
  await page.waitForTimeout(150);
  await page.screenshot({ path: path.join(OUT, 'at-mine-boom.png') });
  await page.close();
}

// ============ C. 战地焊工：按住 4 修车 ≈85 HP/s + 修友方重生信标 ============
{
  const page = await newPage(URL_WELD);
  log.C_setup = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 3; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 220; u.pos.z += 220; }
    const vs = w.snapshot().vehicles;
    const jeep = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven);
    for (const veh of g.vehicles) if (veh.id !== jeep.id) { veh.x += 90; veh.z += 220; if (veh.aiRoute) { veh.crew = []; veh.aiRoute = null; veh.driverId = -1; veh.seats?.fill(-1); } }
    const v = g.vehicleById(jeep.id);
    w.vehicleDamage(jeep.id, 170, false); // 300 → 130
    w.teleport(v.x + 2.2, v.z + 1.8);
    g.player.pos.y = w.ground(g.player.pos.x, g.player.pos.z);
    const dx = v.x - g.player.pos.x, dz = v.z - g.player.pos.z;
    w.look(Math.atan2(dx, dz) + Math.PI, -0.12);
    return { jeepId: jeep.id, hp0: Math.round(v.hp), spec: w.snapshot().engineer.spec };
  });
  await page.waitForTimeout(600);
  await page.keyboard.down('Digit4');
  await page.waitForTimeout(500);
  log.C_repairA = await page.evaluate(({ jid }) => { const g = window.__wobble.game; const v = g.vehicleById(jid); return { hp: v.hp, t: g.time }; }, { jid: log.C_setup.jeepId });
  await page.screenshot({ path: path.join(OUT, 'weld-repair.png') });
  await page.waitForTimeout(1300);
  log.C_repairB = await page.evaluate(({ jid }) => { const g = window.__wobble.game; const v = g.vehicleById(jid); return { hp: v.hp, t: g.time, toast: document.getElementById('toast')?.textContent }; }, { jid: log.C_setup.jeepId });
  await page.keyboard.up('Digit4');
  await page.waitForTimeout(300);
  // 精确测焊枪速率：直接把吉普血量设为 100，调一次 updateEngineerRepair(1.0) → 焊工应 +85（普通工程兵 55）
  log.C_rateDirect = await page.evaluate(({ jid }) => {
    const g = window.__wobble.game; const v = g.vehicleById(jid);
    v.hp = 100; const before = v.hp;
    g.updateEngineerRepair(1.0);
    return { before, after: Math.round(v.hp * 10) / 10, delta: Math.round((v.hp - before) * 10) / 10, spec: g.engineerSpec };
  }, { jid: log.C_setup.jeepId });
  // 修信标：把吉普挪远（免得焊枪优先修车），放一个受损信标在 2m 外
  log.C_beaconSetup = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    const v = g.vehicleById(w.snapshot().engineer ? 2 : 2);
    const jeeps = w.snapshot().vehicles.filter((x) => x.team === 0);
    for (const j of jeeps) { const vv = g.vehicleById(j.id); if (vv) { vv.hp = vv.maxHp; vv.x += 80; } }
    const bx = g.player.pos.x + 2.0, bz = g.player.pos.z + 0.5;
    const bid = w.placeBeaconAt(0, bx, bz, g.player.id, g.playerSquadId, '测试信标');
    const b = g.beacons.find((x) => x.id === bid) ?? g.beacons[g.beacons.length - 1];
    g.damageBeacon(b, 18, 1, false);
    return { beaconId: b?.id ?? -1, hp: b ? Math.round(b.hp) : -1, maxHp: 30, count: g.beacons.length, pos: [Math.round(bx), Math.round(bz)] };
  });
  await page.waitForTimeout(500);
  await page.keyboard.down('Digit4');
  await page.waitForTimeout(500);
  log.C_beaconA = await page.evaluate(({ bid }) => { const g = window.__wobble.game; const b = g.beacons.find((x) => x.id === bid) ?? g.beacons.find((x) => x.team === 0); return { hp: b ? Math.round(b.hp) : -1, t: g.time, total: Math.round(g.beaconRepairTotal * 10) / 10, toast: document.getElementById('toast')?.textContent }; }, { bid: log.C_beaconSetup.beaconId });
  await page.screenshot({ path: path.join(OUT, 'weld-beacon.png') });
  await page.waitForTimeout(1600);
  log.C_beaconB = await page.evaluate(({ bid }) => { const g = window.__wobble.game; const b = g.beacons.find((x) => x.id === bid) ?? g.beacons.find((x) => x.team === 0); return { hp: b ? Math.round(b.hp) : -1, t: g.time, total: Math.round(g.beaconRepairTotal * 10) / 10, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), toast: document.getElementById('toast')?.textContent }; }, { bid: log.C_beaconSetup.beaconId });
  log.C_beaconDirect = await page.evaluate(({ bid }) => {
    const g = window.__wobble.game; const b = g.beacons.find((x) => x.id === bid) ?? g.beacons.find((x) => x.team === 0);
    if (!b) return { err: 'no beacon' };
    b.hp = 10; const before = b.hp; g.updateEngineerRepair(1.0);
    return { before, after: Math.round(b.hp * 10) / 10, delta: Math.round((b.hp - before) * 10) / 10, total: Math.round(g.beaconRepairTotal * 10) / 10 };
  }, { bid: log.C_beaconSetup.beaconId });
  await page.keyboard.up('Digit4');
  await page.close();
}

const rate = (a, b) => (a && b && b.t > a.t) ? Math.round(((b.hp - a.hp) / (b.t - a.t)) * 10) / 10 : 0;
log.rates = { weldCarRealtime: rate(log.C_repairA, log.C_repairB), weldBeaconRealtime: rate(log.C_beaconA, log.C_beaconB), weldCarDirect: log.C_rateDirect?.delta ?? 0, weldBeaconDirect: log.C_beaconDirect?.delta ?? 0 };
const checks = {
  A_default_mine: log.A_before?.spec === 'mine' && log.A_before?.btns?.length === 2 && log.A_before.btns[0].active === true,
  A_click_weld: log.A_clickWeld?.spec === 'weld' && log.A_clickWeld?.active?.includes('weld') && (log.A_clickWeld?.switches ?? 0) >= 1,
  A_click_mine: log.A_clickMine?.spec === 'mine' && log.A_clickMine?.active?.includes('mine'),
  A_keyB_switch: log.A_keyB?.spec === 'weld' && /专精/.test(log.A_keyB?.toast ?? ''),
  B_placed: (log.B_placed?.mines?.length ?? 0) === 1 && log.B_placed?.minesPlaced === 1 && (log.B_placed?.cd ?? 0) > 8,
  B_cooldown_blocks: log.B_cooldown?.minesCount === 1 && log.B_cooldown?.minesPlaced === 1,
  B_jeep_destroyed: log.B_boom?.redJeep?.alive === false && log.B_boom?.mineKills === 1 && log.B_boom?.minesLeft === 0,
  C_weld_rate_85: Math.abs(log.rates?.weldCarDirect - 85) <= 0.6,
  C_realtime_hold_repairs: (log.C_repairB?.hp ?? 0) > (log.C_repairA?.hp ?? 999),
  C_beacon_repaired: (log.C_beaconB?.hp ?? 0) > (log.C_beaconA?.hp ?? 99) && (log.C_beaconB?.total ?? 0) > 0,
  C_beacon_rate_10: Math.abs(log.rates?.weldBeaconDirect - 10) <= 0.3,
};
const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
log.checks = checks; log.failed = failed; log.errors = errors;
fs.writeFileSync(path.join(OUT, 'engineer-specs.json'), JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'run-020.txt'), JSON.stringify({ checks, failed, errors }, null, 2));
console.log(JSON.stringify({ checks, failed, rates: log.rates, errors: errors.length }, null, 2));
await browser.close();
srv.srv.close();
process.exit(failed.length || errors.length ? 1 : 0);