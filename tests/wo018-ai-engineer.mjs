// WOBBLE-018 验收：AI 工程兵（被压制小队补 1 名）+ AI 载具反制（挨炸倒车规避 / 遇见敌方工程兵不卸车）
// A 初始 AI 仍是 4 兵种混编 → 红小队被压制（20s 内阵亡 ≥2）→ 补 1 名红工程兵（RPG）；再压 1 支红小队不再补（每队上限 1）；蓝队同样可补
// B 红 AI 工程兵对玩家驾驶的蓝吉普发射 RPG（真实火箭弹飞行 → 命中掉血）+ 截图
// C BLUE AI 运输吉普挨爆炸 → 倒车/转向规避（位置远离威胁、7s 冷却、回原路线）
// D 敌方（蓝）AI 工程兵靠近红 AI 运输吉普 → 吉普规避且不卸车
// E 大厅文案/截图
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-018/visual');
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
const URL_LOBBY = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777`;
const URL_PLAY = `${URL_LOBBY}&class=engineer`;

// 页面内工具：清场（把其他 AI 移到远处）、找一处到目标有清晰视线的落点、压制某队一支小队（真实调用 damageUnit 致死）
const HELPERS = `
  window.__startClean = function () {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    return true;
  };
  window.__aiClasses = function () {
    const g = window.__wobble.game; const out = {};
    for (const u of g.units) if (!u.isPlayer) out[u.cls] = (out[u.cls] ?? 0) + 1;
    return out;
  };
  window.__suppressSquad = function (team, skipSquadId) {
    const w = window.__wobble, g = w.game;
    const squads = (g.aiCtx.squads ?? []).filter((s) => s.team === team && s.id !== skipSquadId && !(g.aiEngineerSquads ?? []).includes(s.id));
    // 选成员全部是 AI 的小队（玩家在蓝队某小队里，跳过含玩家的）
    const sq = squads.find((s) => s.memberIds.every((id) => !g.units[id].isPlayer));
    if (!sq) return null;
    let killed = 0;
    for (const id of sq.memberIds) {
      if (killed >= 2) break;
      const u = g.units[id]; if (!u || !u.alive) continue;
      u.spawnProtect = 0;
      g.damageUnit(u, 999, g.player, { headshot: false, cause: 'explode' });
      killed++;
    }
    return { squadId: sq.id, name: sq.name, members: sq.memberIds.slice(), killed };
  };
  window.__moveOthersAway = function (keepIds, keepVid) {
    const w = window.__wobble, g = w.game;
    for (const u of g.units) if (!u.isPlayer && !keepIds.includes(u.id)) { u.pos.x += 190; u.pos.z += 190; }
    for (const v of g.vehicles) if (!keepIds.includes(1000 + v.id) && v.id !== g.playerVehicleId && v.id !== keepVid) { if (v.aiRoute) { v.crew = []; v.aiRoute = null; v.driverId = -1; } if (v.seats) v.seats.fill(-1); // WOBBLE-019：清场也要清座位（否则乘员会被座位表拉回车里）
      v.x += 60; v.z += 190; }
  };
  // 在 (cx,cz) 周围 ring 半径内找一个到 (tx,typeY,tz) 有直线视线 + 弹道地形净空、且脚下可站人的点
  window.__losSpot = function (cx, cz, tx, ty, tz, r0, r1) {
    const w = window.__wobble, g = w.game, V3 = g.player.pos.constructor;
    for (let rr = r0; rr <= r1; rr += 2) {
      for (let a = 0; a < 40; a++) {
        const ang = (a + 0.21) / 40 * Math.PI * 2;
        const x = cx + Math.cos(ang) * rr, z = cz + Math.sin(ang) * rr;
        if (!w.inBounds(x, z, 2)) continue;
        const gy = w.ground(x, z);
        if (g.world.isBlocked(x, z, 0.6, gy)) continue;
        const eye = new V3(x, gy + 1.4, z), to = new V3(tx, ty + 0.3, tz);
        const d = to.clone().sub(eye); const len = d.length(); if (len < 10) continue; d.multiplyScalar(1 / len);
        const hit = g.world.raycast(eye, d, len - 1.4);
        if (hit) continue;
        // 弹道净空：从枪口到目标每 1.2m 采样地形，余量 ≥ 0.45m
        let ok = true;
        for (let s = 1.2; ok && s < len - 1.0; s += 1.2) {
          const px = eye.x + d.x * s, py = eye.y + d.y * s, pz = eye.z + d.z * s;
          if (w.ground(px, pz) > py - 0.45) ok = false;
        }
        if (!ok) continue;
        return { x, z, gy, dist: Math.round(len * 10) / 10 };
      }
    }
    return null;
  };
`;

// ============ A. 初始 4 兵种混编 → 被压制红小队补 1 名工程兵（每队上限 1）→ 蓝队同理 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.A = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    const before = window.__aiClasses();
    const init = w.snapshot().aiEngineerStats;
    const sup1 = window.__suppressSquad(1, -1);
    w.sim(3, 3);
    const st1 = w.snapshot();
    const after1 = window.__aiClasses();
    const engs1 = st1.aiEngineerStats.engineers.map((e) => ({ id: e.id, team: e.team, squadId: e.squadId, alive: e.alive, rpgAmmo: e.rpgAmmo }));
    const feed1 = document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200);
    // 再压另一支红小队 → 不应再多出第二名红工程兵
    const sup2 = window.__suppressSquad(1, sup1 ? sup1.squadId : -1);
    w.sim(3, 3);
    const st2 = w.snapshot();
    const redEng2 = st2.aiEngineerStats.engineers.filter((e) => e.team === 1).length;
    // 压一支蓝队 AI 小队 → 蓝队补 1 名
    const sup3 = window.__suppressSquad(0, -1);
    w.sim(3, 3);
    const st3 = w.snapshot();
    const logTail = st3.aiEngineerStats.log.slice(-6);
    return {
      before, init: { conversions: init.conversions, rpgShots: init.rpgShots },
      sup1, after1, engs1, feed1,
      st1: { conversions: st1.aiEngineerStats.conversions, squadIds: st1.aiEngineerStats.squadIds, unitsByClass: st1.player.classStats.unitsByClass },
      sup2, redEng2,
      sup3, st3: { conversions: st3.aiEngineerStats.conversions, squadIds: st3.aiEngineerStats.squadIds, engineers: st3.aiEngineerStats.engineers.map((e) => ({ id: e.id, team: e.team, squadId: e.squadId })), unitsByClass: st3.player.classStats.unitsByClass },
      logTail,
    };
  });
  await page.close();
}

// ============ B. 红 AI 工程兵对玩家驾驶的蓝吉普发射 RPG ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.B = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    // 1) 压一支红队小队 → 3s 后红工程兵上线
    const sup = window.__suppressSquad(1, -1);
    w.sim(3, 3);
    const eng = w.snapshot().aiEngineerStats.engineers.find((e) => e.team === 1 && e.alive);
    if (!eng) return { err: 'no red engineer', sup };
    // 2) 玩家上蓝队无人吉普（非 AI 驾驶）
    const vs = w.snapshot().vehicles;
    const jeepS = vs.find((v) => v.team === 0 && v.kind === 'jeep' && !v.aiDriven);
    const boarded = w.boardVehicle(jeepS.id);
    const jeep = g.vehicleById(jeepS.id);
    // 3) 其他 AI / 载具清场，只留这名红工程兵 + 玩家吉普
    window.__moveOthersAway([eng.id]);
    const unit = g.units[eng.id];
    // 4) 把工程兵放到吉普 22~30m 有清晰视线处，冷却清 0
    const spot = window.__losSpot(jeep.x, jeep.z, jeep.x, jeep.y + 1.0, jeep.z, 22, 30);
    if (!spot) return { err: 'no los spot', sup, jeepId: jeepS.id, boarded };
    unit.pos.set(spot.x, spot.gy, spot.z); unit.vel.set(0, 0, 0);
    unit.ai.rpgCd = 0; unit.ai.rpgAmmo = 4; unit.spawnProtect = 0;
    // 相机看向工程兵
    const dx = spot.x - g.player.pos.x, dz = spot.z - g.player.pos.z;
    w.look(Math.atan2(dx, dz) + Math.PI, -0.02);
    return { sup, jeepId: jeepS.id, boarded, eng: { id: eng.id, squadId: eng.squadId, x: Math.round(spot.x * 10) / 10, z: Math.round(spot.z * 10) / 10, dist: spot.dist }, jeep: { hp: jeep.hp, maxHp: jeep.maxHp, x: Math.round(jeep.x * 10) / 10, z: Math.round(jeep.z * 10) / 10 } };
  });
  // B1：小步推进模拟，捕捉火箭弹在飞行中的瞬间（截图）
  let flight = null;
  for (let i = 0; i < 80 && !flight; i++) {
    flight = await page.evaluate(() => {
      const w = window.__wobble, g = w.game;
      g.debugRunSim(0.1, 0.1, 1 / 30);
      const rk = w.rockets();
      if (rk.length === 0) return null;
      const s = w.snapshot();
      return { rockets: rk, time: s.matchTime, shots: s.aiEngineerStats.rpgShots, eng: s.aiEngineerStats.engineers.find((e) => e.id !== undefined && e.team === 1) };
    });
  }
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, 'ai-rpg-flight.png') });
  log.B.flight = flight;
  // B2：继续推进直到这发火箭命中（rpgHits 增加 & 场上无火箭），并记录吉普血量
  const B_JEEP = log.B.jeepId;
  let impact = null;
  for (let i = 0; i < 120 && !impact; i++) {
    impact = await page.evaluate(({ jid }) => {
      const w = window.__wobble, g = w.game;
      g.debugRunSim(0.05, 0.05, 1 / 30);
      const s = w.snapshot();
      if (s.aiEngineerStats.rpgHits >= 1 && w.rockets().length === 0) return { hits: s.aiEngineerStats.rpgHits, shots: s.aiEngineerStats.rpgShots, jeep: s.vehicles.find((v) => v.id === jid), feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 300), toast: document.getElementById('toast').textContent, time: s.matchTime, playerAlive: s.player.alive, playerVehicleId: s.playerVehicleId };
    }, { jid: B_JEEP });
  }
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, 'ai-rpg-impact.png') });
  log.B.impact = impact;
  // B3：继续打直到吉普被摧毁（AI 火箭 2 发炸吉普）或 4 发打完
  let kill = null;
  for (let i = 0; i < 400 && !kill; i++) {
    kill = await page.evaluate(({ jid }) => {
      const w = window.__wobble, g = w.game;
      g.debugRunSim(0.05, 0.05, 1 / 30);
      const s = w.snapshot();
      const j = s.vehicles.find((v) => v.id === jid);
      if (!j.alive || s.aiEngineerStats.rpgShots >= 4) return { shots: s.aiEngineerStats.rpgShots, hits: s.aiEngineerStats.rpgHits, jeep: { alive: j.alive, hp: Math.round(j.hp) }, time: s.matchTime, playerAlive: s.player.alive, toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 400), log: s.aiEngineerStats.log.slice(-8) };
    }, { jid: B_JEEP });
  }
  log.B.kill = kill;
  await page.waitForTimeout(140);
  await page.screenshot({ path: path.join(OUT, 'ai-rpg-destroyed.png') });
  await page.close();
}

// ============ C. BLUE AI 运输吉普挨爆炸 → 倒车/转向规避 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.C = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    w.sim(0.6, 0.6);
    const vs = w.snapshot().vehicles.filter((v) => v.aiDriven);
    const vB = vs.find((v) => v.team === 0);
    if (!vB) return { err: 'no blue ai vehicle' };
    const v = g.vehicleById(vB.id);
    // 玩家站在车旁（62m 内）触发 HUD 提示；给蓝运输车一发 100 的爆炸伤害（等同手雷/油桶/RPG 波及）
    w.teleport(v.x + 7, v.z + 1);
    const before = { x: Math.round(v.x * 10) / 10, z: Math.round(v.z * 10) / 10, yaw: Math.round(v.yaw * 100) / 100, speed: Math.round(v.speed * 10) / 10, hp: Math.round(v.hp), aiEvades: v.aiEvades, crew: v.crew.length, aiDriven: !!v.aiRoute, wp: v.aiWp };
    w.vehicleDamage(v.id, 100, true);
    const afterHit = { hp: Math.round(v.hp), aiEvadeT: Math.round(v.aiEvadeT * 10) / 10, aiEvades: v.aiEvades, aiEvadeCd: Math.round(v.aiEvadeCd * 10) / 10, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), log: w.snapshot().aiEngineerStats.log.slice(-2) };
    w.sim(1.0, 1.0);
    const v1 = g.vehicleById(vB.id);
    const afterEvade = { x: Math.round(v1.x * 10) / 10, z: Math.round(v1.z * 10) / 10, yaw: Math.round(v1.yaw * 100) / 100, speed: Math.round(v1.speed * 10) / 10, moved: Math.round(Math.hypot(v1.x - before.x - 0, v1.z - before.z) * 10) / 10, aiEvadeT: Math.round(v1.aiEvadeT * 10) / 10, aiEvades: v1.aiEvades, aiDriven: !!v1.aiRoute, crew: v1.crew.length };
    w.sim(4.0, 1.0);
    const v2 = g.vehicleById(vB.id);
    const after = { x: Math.round(v2.x * 10) / 10, z: Math.round(v2.z * 10) / 10, aiEvadeT: Math.round(v2.aiEvadeT * 10) / 10, aiDriven: !!v2.aiRoute, crew: v2.crew.length, alive: v2.alive, wp: v2.aiWp };
    return { id: vB.id, before, afterHit, afterEvade, after };
  });
  await page.close();
}

// ============ D. 敌方（蓝）AI 工程兵靠近红 AI 运输吉普 → 吉普规避且不卸车 ============
{
  const page = await newPage(URL_PLAY);
  await page.evaluate(HELPERS);
  log.D = await page.evaluate(() => {
    window.__startClean();
    const w = window.__wobble, g = w.game;
    // 压一支蓝队 AI 小队 → 蓝工程兵上线
    const sup = window.__suppressSquad(0, -1);
    w.sim(3, 3);
    const bluEng = w.snapshot().aiEngineerStats.engineers.find((e) => e.team === 0 && e.alive);
    if (!bluEng) return { err: 'no blue engineer', sup };
    w.sim(0.5, 0.5);
    const vR = w.snapshot().vehicles.find((v) => v.aiDriven && v.team === 1);
    if (!vR) return { err: 'no red ai vehicle' };
    const v = g.vehicleById(vR.id);
    const unit = g.units[bluEng.id];
    // 清场：只留蓝工程兵 + 红运输车（及其乘员），其余 AI/载具移远，避免红方守军把工程兵秒了
    window.__moveOthersAway([bluEng.id], vR.id);
    // 把蓝工程兵放到红吉普 14~20m 旁（不是自己队 → 吉普进入规避）；清掉规避冷却确保触发
    v.aiEvadeCd = 0; v.aiEvadeT = 0; v.aiEvadeX = 0; v.aiEvadeZ = 0;
    const before = { x: Math.round(v.x * 10) / 10, z: Math.round(v.z * 10) / 10, hp: Math.round(v.hp), aiEvades: v.aiEvades, crew: v.crew.length, aiDriven: !!v.aiRoute, wp: v.aiWp };
    const spot = window.__losSpot(v.x, v.z, v.x, v.y + 1, v.z, 14, 20);
    if (!spot) return { err: 'no spot near red jeep', sup, jeep: before };
    unit.pos.set(spot.x, spot.gy, spot.z); unit.vel.set(0, 0, 0); unit.ai.rpgCd = 99;
    w.sim(1.0, 1.0);
    const v1 = g.vehicleById(vR.id);
    const mid = { x: Math.round(v1.x * 10) / 10, z: Math.round(v1.z * 10) / 10, aiEvadeT: Math.round(v1.aiEvadeT * 10) / 10, aiEvades: v1.aiEvades, crew: v1.crew.length, aiDriven: !!v1.aiRoute, distToEng: Math.round(Math.hypot(v1.x - unit.pos.x, v1.z - unit.pos.z) * 10) / 10, engDist: Math.round(Math.hypot(unit.pos.x - v.x, unit.pos.z - v.z) * 10) / 10 };
    const logTail = w.snapshot().aiEngineerStats.log.slice(-4);
    return { sup, eng: { id: bluEng.id, team: bluEng.team, squadId: bluEng.squadId }, before, mid, logTail };
  });
  await page.close();
}

// ============ E. 大厅（018 文案 + 截图） ============
{
  const page = await newPage(URL_LOBBY);
  await page.waitForTimeout(500);
  log.E = await page.evaluate(() => ({
    build: document.getElementById('lobby-build')?.textContent,
    eyebrow: document.getElementById('stage-eyebrow')?.textContent,
    title: document.getElementById('stage-title')?.textContent,
    tags: document.getElementById('stage-tags')?.innerText.replace(/\s+/g, ' ').trim(),
    desc: (document.getElementById('stage-description')?.textContent ?? '').slice(-120),
  }));
  await page.screenshot({ path: path.join(OUT, 'lobby-018.png') });
  await page.close();
}

// ============ 断言汇总 ============
const checks = {
  A_initial_4_classes: !!(log.A?.before && log.A.before.engineer === undefined && log.A.before.assault > 0 && log.A.before.medic > 0 && log.A.before.support > 0 && log.A.before.scout > 0),
  A_initial_no_engineer: log.A?.init?.conversions === 0 && log.A?.init?.rpgShots === 0,
  A_red_squad_converted: !!(log.A?.engs1?.length === 1 && log.A.engs1[0].team === 1 && log.A.engs1[0].squadId === log.A.sup1?.squadId),
  A_red_cap_one: log.A?.redEng2 === 1 && log.A?.st1?.conversions === 1,
  A_blue_converted: !!(log.A?.st3?.conversions === 2 && log.A?.st3?.engineers?.some((e) => e.team === 0)),
  A_feed_mentions_engineer: /工程兵/.test(log.A?.feed1 ?? ''),
  B_boarded: log.B?.boarded === true,
  B_shot_fired: (log.B?.flight?.shots ?? 0) >= 1,
  B_rocket_in_flight: (log.B?.flight?.rockets?.length ?? 0) >= 1,
  B_hit_registered: (log.B?.impact?.hits ?? 0) >= 1,
  B_jeep_damaged: !!(log.B?.impact?.jeep && log.B.impact.jeep.hp < 300),
  B_toast_shown: /RPG/.test(log.B?.impact?.toast ?? '') || /RPG/.test(log.B?.kill?.toast ?? ''),
  B_jeep_destroyed_or_4_shots: !!(log.B?.kill && (log.B.kill.jeep.alive === false || log.B.kill.shots >= 4)),
  C_evade_triggered: (log.C?.afterHit?.aiEvadeT ?? 0) > 0 && log.C?.afterHit?.aiEvades === 1,
  C_evade_moved: (log.C?.afterEvade?.moved ?? 0) > 0.6,
  C_back_on_route: !!(log.C?.after?.aiDriven && log.C.after.aiEvadeT === 0 && log.C.after.crew > 0),
  D_enemy_engineer_evade: (log.D?.mid?.aiEvades ?? 0) > (log.D?.before?.aiEvades ?? 0),
  D_no_dismount: !!(log.D?.mid?.aiDriven && log.D.mid.crew > 0),
  E_lobby_018: /WOBBLE-02/.test(log.E?.build ?? ''),
};
const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
log.checks = checks;
log.failed = failed;
log.errors = errors;
fs.writeFileSync(path.join(OUT, 'ai-engineer.json'), JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'run.txt'), JSON.stringify({ checks, failed, errors }, null, 2));
console.log(JSON.stringify({ checks, failed, errors: errors.length }, null, 2));
await browser.close();
srv.srv.close();
process.exit(failed.length || errors.length ? 1 : 0);