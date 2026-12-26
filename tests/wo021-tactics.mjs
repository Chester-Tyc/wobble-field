// WOBBLE-021 验收：战术层小改（占点补给箱动态刷新 / 小队指令三档 / 突袭换边）
// A 弹药箱动态刷新：蓝队占下 C 点 → 12s 内圈边刷出动态补给箱（auto/pointIdx=2）→ 玩家靠近补满弹药；35s 消失后下一轮再刷
// B 小队 Z 指令三档：进攻 → 防守（guard）→ 跟随我（成员朝玩家靠拢）→ 进攻下一点
// C 突袭换边：上半场（蓝攻）打穿 3 阶段 → 不结算，换边进入下半场（红攻、玩家守、阶段倒序 E → C/D → A/B）
//   红 AI 站圈安放炸药 → 玩家按住 F 拆弹 → 再打穿下半场 → 红队（攻方）胜、结算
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
const URL_CONQ = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`;
const URL_RUSH = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault&mode=rush`;

// ============ A. 占点补给箱动态刷新 ============
{
  const page = await newPage(URL_CONQ);
  log.A = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    // 清场：AI 挪远避免干扰；让蓝队占下 C 点（index 2）
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 230; u.pos.z += 230; }
    w.forceControl(2, 1);
    g.pointOwner[2] = 0; g.control[2] = 1; g.contested[2] = false;
    const st0 = w.snapshot();
    g.debugRunSim(13, 13);
    const st1 = w.snapshot();
    const boxes1 = st1.ammoBoxes;
    const autoBox = boxes1.find((b) => b.auto && b.pointIdx === 2);
    const feed1 = document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 220);
    const toast1 = document.getElementById('toast').textContent;
    let refill = null;
    if (autoBox) {
      g.playerState.ammo.rifle = 5; g.playerState.grenades = 0;
      w.teleport(autoBox.x + 1.0, autoBox.z + 0.5);
      g.debugRunSim(0.4, 0.2);
      refill = { ammo: g.playerState.ammo.rifle, grenades: g.playerState.grenades, refills: g.ammoRefills };
    }
    // 35s 后自然消失 → 下一轮 12s 再刷（boxRefreshes 增加）
    const refreshes1 = st1.boxRefreshes;
    g.debugRunSim(38, 38);
    const gone = w.snapshot().ammoBoxes.filter((b) => b.auto && b.pointIdx === 2).length;
    g.debugRunSim(13, 13);
    const st2 = w.snapshot();
    return {
      ownerC: st0.pointOwner[2], controlC: st0.control[2],
      boxes1, autoBox: autoBox ? { id: autoBox.id, team: autoBox.team, pointIdx: autoBox.pointIdx, x: autoBox.x, z: autoBox.z, t: autoBox.t } : null,
      refreshes1, feed1, toast1, refill,
      afterExpire: gone, boxes2: st2.ammoBoxes.filter((b) => b.auto).length, refreshes2: st2.boxRefreshes,
    };
  });
  await page.close();
}

// ============ B. 小队指令三档：进攻 → 防守 → 跟随我 ============
{
  const page = await newPage(URL_CONQ);
  log.B = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    const sq0 = g.aiCtx.squads.find((s) => s.id === g.playerSquadId);
    const sqInfo = (sq) => ({ id: sq.id, name: sq.name, task: sq.task, target: sq.targetPoint, mode: sq.playerOrderMode, order: sq.playerOrder, until: Math.round(sq.playerOrderUntil) });
    // 跟随只对不坐运输车的队员生效（坐 AI 运输车的乘员随车去 C 点）
    const members = () => sq0.memberIds.map((id) => g.units[id]).filter((u) => u && !u.isPlayer && u.alive && !g.isUnitRiding(u.id));
    const meanDist = () => { const ms = members(); if (!ms.length) return 999; return Math.round(ms.reduce((a, u) => a + Math.hypot(u.pos.x - g.player.pos.x, u.pos.z - g.player.pos.z), 0) / ms.length * 10) / 10; };
    const initial = { squad: sqInfo(sq0), order: w.snapshot().squadOrder };
    // 第 1 次 Z：进攻 → 防守
    w.cycleSquadOrder();
    const after1 = { squad: sqInfo(sq0), order: w.snapshot().squadOrder, toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 120) };
    // 第 2 次 Z：防守 → 跟随我
    w.cycleSquadOrder();
    const after2 = { squad: sqInfo(sq0), order: w.snapshot().squadOrder, toast: document.getElementById('toast').textContent };
    // 把玩家传送到 45m 外，让成员跟过来（清掉红队避免半路交火干扰）
    for (const u of g.units) if (u.team === 1) { u.pos.x += 260; u.pos.z += 260; }
    const c = members().reduce((a, u) => ({ x: a.x + u.pos.x / members().length, z: a.z + u.pos.z / members().length }), { x: 0, z: 0 });
    g.aiCtx.squads.forEach((s) => { if (s !== sq0) { /* 不动别队 */ } });
    // 玩家朝远离小队的方向挪 50m（沿基地方向拉直线，落在可站位置）
    let tx = g.player.pos.x, tz = g.player.pos.z;
    for (let k = 0; k < 20; k++) {
      const dx = g.player.pos.x - c.x, dz = g.player.pos.z - c.z; const dl = Math.hypot(dx, dz) || 1;
      tx = g.player.pos.x + (dx / dl) * 50; tz = g.player.pos.z + (dz / dl) * 50;
      if (w.inBounds(tx, tz, 6) && !g.world.isBlocked(tx, tz, 0.8, w.ground(tx, tz))) break;
      g.player.pos.x += 1; g.player.pos.z += 1;
    }
    w.teleport(tx, tz); g.player.pos.y = w.ground(tx, tz);
    const d0 = meanDist();
    g.debugRunSim(4.5, 1.5);
    const d1 = meanDist();
    const afterFollow = { d0, d1, members: members().map((u) => ({ id: u.id, d: Math.round(Math.hypot(u.pos.x - g.player.pos.x, u.pos.z - g.player.pos.z) * 10) / 10 })) };
    // 第 3 次 Z：跟随 → 进攻下一据点
    w.cycleSquadOrder();
    const after3 = { squad: sqInfo(sq0), order: w.snapshot().squadOrder, toast: document.getElementById('toast').textContent };
    return { initial, after1, after2, afterFollow, after3 };
  });
  await page.close();
}

// ============ C. 突袭换边（上半场蓝攻 → 换边下半场红攻 / 玩家守 → 红队胜结算） ============
{
  const page = await newPage(URL_RUSH);
  log.C = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.health = 100; g.player.spawnProtect = 0;
    const snapMini = () => { const s = w.snapshot(); return { state: s.state, half: s.rushHalf, attacker: s.rushAttacker, stage: s.rushStage, sites: s.rushSites, destroyed: s.rushDestroyed, owner: s.pointOwner, control: s.control.map((v) => Math.round(v * 100) / 100), planted: s.rushPlanted.map((v) => Math.round(v * 10) / 10), tickets: s.tickets.map((v) => Math.round(v)), log: s.rushHalfLog }; };
    const initial = snapMini();
    // 上半场：逐阶段引爆（真实走 rushDetonate → advanceRushStage）
    const detonateActive = () => {
      for (let guard = 0; guard < 12 && !g.rushDone; guard++) {
        const sites = g.activeRushSites();
        if (sites.length === 0) { break; }
        for (const i of sites) { if (g.pointActive[i] && !g.rushDestroyed[i]) g.rushDetonate(i, false); }
        g.debugRunSim(0.2, 0.2);
        if (g.rushHalf === 1 && guard === 0) break; // 上半场打完即停（换边后不继续打）
      }
    };
    // 只打到上半场结束：上半场共 3 阶段
    for (let st = 0; st < 3; st++) {
      const sites = g.activeRushSites();
      for (const i of sites) if (g.pointActive[i] && !g.rushDestroyed[i]) g.rushDetonate(i, false);
      g.debugRunSim(0.25, 0.25);
      if (g.rushHalf === 1) break;
    }
    const half2Start = snapMini();
    // 下半场：红 AI 站圈安放 E 站（index 4）炸药
    const red = g.units.find((u) => u.team === 1 && !u.isPlayer && u.alive);
    const pE = w.points[4];
    // 先只清掉 E 站附近蓝 AI，保留红 AI；把红 AI 放到 E 站圈内
    red.pos.set(pE.x + 1.5, w.ground(pE.x + 1.5, pE.z + 1.0), pE.z + 1.0); red.vel.set(0, 0, 0); red.spawnProtect = 0;
    const red2 = g.units.filter((u) => u.team === 1 && !u.isPlayer && u.alive)[1];
    if (red2) { red2.pos.set(pE.x - 1.5, w.ground(pE.x - 1.5, pE.z - 1.0), pE.z - 1.0); red2.vel.set(0, 0, 0); red2.spawnProtect = 0; }
    let armed = null;
    for (let k = 0; k < 30; k++) {
      g.debugRunSim(0.3, 0.3);
      const s = w.snapshot();
      if (s.rushPlanted[4] > 0) { armed = { planted: Math.round(s.rushPlanted[4] * 10) / 10, control: s.control[4], owner: s.pointOwner[4], feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 200), toast: document.getElementById('toast')?.textContent }; break; }
      if (s.rushArmProgress[4] > 0.2 && !armed) armed = { arming: Math.round(s.rushArmProgress[4] * 100) / 100 };
      // 保持红 AI 在圈内
      if (red.alive) { red.pos.set(pE.x + 1.5, w.ground(pE.x + 1.5, pE.z + 1.0), pE.z + 1.0); }
    }
    const afterArm = snapMini();
    // 玩家（守方）进圈按住 F 拆弹：先把红 AI 挪走
    if (red) { red.pos.x += 200; red.pos.z += 200; }
    if (red2) { red2.pos.x += 200; red2.pos.z += 200; }
    w.teleport(pE.x, pE.z + 0.5); g.player.pos.y = w.ground(pE.x, pE.z + 0.5);
    g.debugHoldInteract = true;
    g.debugRunSim(4.6, 1.0);
    g.debugHoldInteract = false;
    const afterDefuse = { s: snapMini(), feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 260), toast: document.getElementById('toast')?.textContent };
    // 下半场打完：依次引爆破 3 阶段（E → C/D → A/B）
    for (let step = 0; step < 8 && !g.rushDone && g.state !== 'result'; step++) {
      const sites = g.activeRushSites();
      for (const i of sites) if (g.pointActive[i] && !g.rushDestroyed[i]) g.rushDetonate(i, false);
      g.debugRunSim(0.25, 0.25);
    }
    const end = { s: snapMini(), state: g.state, rushDone: g.rushDone, log: g.rushHalfLog.slice(), resultTitle: document.querySelector('.result-title, #result-screen .rt-title, #result-screen')?.textContent?.replace(/\s+/g, ' ').slice(0, 160) ?? '' };
    return { initial, half2Start, armed, afterArm, afterDefuse, end };
  });
  await page.close();
}

const checA = log.A || {};
const checB = log.B || {};
const checC = log.C || {};
const checks = {
  A_point_captured: checA.ownerC === 0 && checA.controlC === 1,
  A_auto_box_spawned: !!checA.autoBox && checA.autoBox.pointIdx === 2 && checA.autoBox.team === 0,
  A_feed_mentions_supply: /补给箱/.test(checA.feed1 ?? '') || /补给箱/.test(checA.toast1 ?? ''),
  A_player_refilled: checA.refill?.ammo === 30 && checA.refill?.grenades === 3,
  A_box_expires: checA.afterExpire === 0,
  A_box_respawns: checA.boxes2 >= 1 && checA.refreshes2 > checA.refreshes1,
  B_order_defend: checB.after1?.order?.kind === 'defend' && checB.after1?.squad?.task === 'guard' && checB.after1?.squad?.mode === 'defend',
  B_order_follow: checB.after2?.order?.kind === 'follow' && checB.after2?.squad?.mode === 'follow',
  B_follow_moves: (checB.afterFollow?.d0 ?? 0) - (checB.afterFollow?.d1 ?? 999) >= 6,
  B_order_attack_next: checB.after3?.order?.kind === 'attack' && checB.after3?.squad?.mode === 'attack' && checB.after3?.squad?.task !== 'guard',
  C_half1_blue_attacker: checC.initial?.half === 0 && checC.initial?.attacker === 0 && checC.initial?.tickets?.[0] === 120,
  C_swap_to_half2: checC.half2Start?.half === 1 && checC.half2Start?.attacker === 1 && checC.half2Start?.state === 'playing' && checC.half2Start?.sites?.join(',') === '4' && checC.half2Start?.owner?.[4] === 0 && checC.half2Start?.tickets?.[1] === 120,
  C_half2_reset_destroyed: Array.isArray(checC.half2Start?.destroyed) && checC.half2Start.destroyed.every((d) => d === false),
  C_red_ai_armed: !!checC.armed && ((checC.armed.planted ?? 0) > 0 || (checC.armed.arming ?? 0) > 0),
  C_red_planted_control: !!checC.afterArm?.planted && checC.afterArm.planted[4] > 0 && checC.afterArm.control[4] === -1,
  C_player_defused: checC.afterDefuse?.s?.planted?.[4] === 0 && checC.afterDefuse?.s?.control?.[4] === 1,
  C_defuse_feed: /拆/.test(checC.afterDefuse?.feed ?? ''),
  C_half2_finished_red_wins: checC.end?.state === 'result' && checC.end?.rushDone === true && (checC.end?.log ?? []).filter((l) => l.done).map((l) => `${l.half}:${l.attacker}`).join(',') === '0:0,1:1',
};
const failed = Object.entries(checks).filter(([, v]) => !v).map(([k]) => k);
log.checks = checks; log.failed = failed; log.errors = errors;
fs.writeFileSync(path.join(OUT, 'tactics.json'), JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'run-021.txt'), JSON.stringify({ checks, failed, errors }, null, 2));
console.log(JSON.stringify({ checks, failed, errors: errors.length }, null, 2));
await browser.close();
srv.srv.close();
process.exit(failed.length || errors.length ? 1 : 0);