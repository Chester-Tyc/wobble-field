// WOBBLE-029：玩具边境补回东侧 E 点（东南农舍）+ 玩家医疗兵拉人修复 + 各兵种/枪械独立模型
// 用法：node tests/review-105-valley.mjs
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-105');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));

const out = { steps: {}, errors };

async function boot(cls) {
  const url = `${srv.url}/?map=valley&size=12&nolock=1&adaptive=0&seed=42&class=${cls}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(900);
}

// ---------- A. E 点存在 + 可占 + AI 会去打 ----------
await boot('medic');
out.steps.points = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const nodes = w.navNodes ? w.navNodes() : null;
  const pts = w.points;
  const e = pts.find((p) => p.id === 'E');
  const snap = w.snapshot();
  return {
    mapId: w.mapId, mapName: snap.mapName, count: pts.length, pts,
    eGround: e ? Math.round(w.ground(e.x, e.z) * 100) / 100 : null,
    eTerrain: e ? Math.round(w.terrain(e.x, e.z) * 100) / 100 : null,
    eInBounds: e ? w.inBounds(e.x, e.z, 0) : null,
    eNavPathFromFarm: w.path ? (() => { try { return w.path(48, 88, 4); } catch { return 'err'; } })() : 'nopath',
    navNodesType: nodes ? (Array.isArray(nodes) ? nodes.length : typeof nodes) : 'none',
    owners: snap.owners, initialControl: snap.control,
  };
});

// 拍一张 E 点实景（玩家传送到 E 点西南侧，回望 E）
await page.evaluate(() => { window.__wobble.god(true); window.__wobble.teleport(66, 104, 0); window.__wobble.look(0.85, -0.06); });
await page.waitForTimeout(600);
await page.screenshot({ path: path.join(OUT, 'valley-e-point.png') });

// 模拟 150s，统计 E 点占领 / 兵力
out.steps.sim = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  w.god(true);
  w.teleport(-150, -28, 0);
  const sim = w.sim(150, 1);
  const S = sim.samples || [];
  const ctrl = { E: { blue: 0, red: 0, neutral: 0 }, firstBlue: null, firstRed: null };
  const nearE = { max: 0, sum: 0, n: 0 };
  const ownersHist = [];
  let eFirstOwner = null;
  let lastKey = '';
  for (const s of S) {
    const o = s.owners ? s.owners[4] : null;
    if (o === 0) ctrl.E.blue++; else if (o === 1) ctrl.E.red++; else ctrl.E.neutral++;
    if (o === 0 && ctrl.E.firstBlue === null) ctrl.E.firstBlue = s.t;
    if (o === 1 && ctrl.E.firstRed === null) ctrl.E.firstRed = s.t;
    const key = (s.owners || []).join(',') + '|' + (s.control ? s.control.map((v) => v.toFixed(2)).join(',') : '');
    if (key !== lastKey && s.t % 10 === 0) { ownersHist.push({ t: s.t, owners: s.owners }); lastKey = key; }
    const units = s.units || [];
    let near = 0;
    for (const u of units) if (u[4] && Math.hypot(u[2] - 48, u[3] - 88) < 18) near++;
    if (near > nearE.max) nearE.max = near;
    if (s.t > 20) { nearE.sum += near; nearE.n++; }
  }
  return {
    samples: S.length, finalOwners: S[S.length - 1]?.owners, ctrlE: ctrl, nearE: { max: nearE.max, avg: Math.round((nearE.sum / Math.max(1, nearE.n)) * 100) / 100 },
    ownersEvery10s: S.filter((s) => s.t % 15 === 0).map((s) => ({ t: s.t, owners: s.owners })),
    tickets: S[S.length - 1]?.tickets, stuck: (sim.stuckLog || []).length, routeFail: (sim.routeFailLog || []).length,
  };
});

// ---------- B. 玩家医疗兵拉人 ----------
out.steps.medic = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const res = { cls: g.playerClass, weapon: g.playerState?.weapon };
  const mates = g.units.filter((u) => u.team === 0 && !u.isPlayer && u.alive);
  if (!mates.length) { res.err = 'no mate'; return res; }
  // 选一个周围 12m 内没有 AI 医疗兵的队友
  const victim = mates.find((u) => !g.units.some((m) => m !== u && m.alive && m.team === 0 && m.cls === 'medic' && !m.isPlayer && Math.hypot(m.pos.x - u.pos.x, m.pos.z - u.pos.z) < 30)) || mates[0];
  res.victim = { id: victim.id, name: victim.name, cls: victim.cls, x: Math.round(victim.pos.x), z: Math.round(victim.pos.z) };
  w.god(true);
  // 站到队友旁边 2.2m
  w.teleport(victim.pos.x + 2.2, victim.pos.z, 0);
  w.sim(0.1);
  const p0 = { x: g.player.pos.x, z: g.player.pos.z };
  const enemy = g.units.find((u) => u.team === 1 && u.alive) || null;
  // 让队友被枪击倒地
  g.killUnit(victim, enemy, { headshot: false, cause: 'gun' });
  const afterKill = { alive: victim.alive, downed: g.aiDowned.length, medicId: g.aiDowned[0]?.medicId, playerId: g.player.id };
  w.sim(0.1);
  const target = g.playerReviveTarget;
  const revBefore = g.playerRevives ?? 0;
  w.setHoldInteract(true);
  w.sim(1.4);
  w.setHoldInteract(false);
  const p1 = { x: g.player.pos.x, z: g.player.pos.z };
  res.afterKill = afterKill; res.playerReviveTarget = target; res.revived = victim.alive; res.health = Math.round(victim.health);
  res.playerRevives = (g.playerRevives ?? 0) - revBefore;
  res.playerMoved = Math.round(Math.hypot(p1.x - p0.x, p1.z - p0.z) * 100) / 100;
  res.downedLeft = g.aiDowned.length;
  return res;
});

// ---------- C. 枪械/兵种模型差异 ----------
out.steps.guns = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, THREE_Box = g.vm.weapons.rifle.constructor; // 仅占位
  const box = (obj) => {
    // 手写 AABB：遍历子网格的几何体包围盒（用 geometry.boundingBox）
    let min = [1e9, 1e9, 1e9], max = [-1e9, -1e9, -1e9];
    obj.traverse((m) => {
      if (!m.geometry) return;
      const g2 = m.geometry; if (!g2.boundingBox) g2.computeBoundingBox();
      const b = g2.boundingBox;
      const sc = m.scale || { x: 1, y: 1, z: 1 };
      const arr = [[b.min.x * sc.x, b.min.y * sc.y, b.min.z * sc.z], [b.max.x * sc.x, b.max.y * sc.y, b.max.z * sc.z]];
      for (const p of arr) for (let i = 0; i < 3; i++) { min[i] = Math.min(min[i], p[i]); max[i] = Math.max(max[i], p[i]); }
    });
    return max.map((v, i) => Math.round((v - min[i]) * 100) / 100);
  };
  const vm = {};
  for (const k of Object.keys(g.vm.weapons)) vm[k] = { size: box(g.vm.weapons[k]), visible: g.vm.weapons[k].visible, meshes: (() => { let n = 0; g.vm.weapons[k].traverse((m) => { if (m.isMesh) n++; }); return n; })() };
  // AI 士兵手里的武器种类分布
  const rigKinds = {}; const visKinds = {};
  for (const u of g.units) {
    if (!u.rig) continue;
    rigKinds[u.cls] = rigKinds[u.cls] || {}; rigKinds[u.cls][u.rig.kind] = (rigKinds[u.cls][u.rig.kind] || 0) + 1;
  }
  // 玩家切换到副武器（手枪）后 viewmodel 可见性
  const cur = g.playerState.weapon;
  g.playerState.weapon = 'pistol'; w.sim(0.1);
  const afterPistol = Object.fromEntries(Object.keys(g.vm.weapons).map((k) => [k, g.vm.weapons[k].visible]));
  g.playerState.weapon = cur; w.sim(0.1);
  const afterBack = Object.fromEntries(Object.keys(g.vm.weapons).map((k) => [k, g.vm.weapons[k].visible]));
  return { playerWeapon: cur, playerRigKind: g.player.rig?.kind, vm, rigKinds, afterPistol, afterBack };
});

// 五兵种第一人称武器外观截图
for (const cls of ['assault', 'medic', 'support', 'scout', 'engineer']) {
  await boot(cls);
  await page.evaluate(() => { const w = window.__wobble; w.god(true); w.teleport(-150, -28, 2.2); w.look(2.2, -0.02); });
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT, `fp-${cls}.png`), clip: { x: 640, y: 300, width: 640, height: 420 } });
  const info = await page.evaluate(() => {
    const g = window.__wobble.game;
    const vis = Object.keys(g.vm.weapons).filter((k) => g.vm.weapons[k].visible);
    return { cls: g.playerClass, weapon: g.playerState.weapon, rigKind: g.player.rig?.kind, vis };
  });
  out.steps['fp_' + cls] = info;
}
// 工程兵 RPG 视角
await boot('engineer');
await page.evaluate(() => { const w = window.__wobble, g = w.game; w.god(true); w.teleport(-150, -28, 2.2); w.look(2.2, -0.02); g.playerState.weapon = 'rpg'; w.sim(0.3); });
await page.waitForTimeout(500);
await page.screenshot({ path: path.join(OUT, 'fp-engineer-rpg.png'), clip: { x: 640, y: 300, width: 640, height: 420 } });
out.steps.fp_rpg = await page.evaluate(() => { const g = window.__wobble.game; return Object.keys(g.vm.weapons).filter((k) => g.vm.weapons[k].visible); });

out.errors = errors;
fs.writeFileSync(path.join(OUT, 'valley-e-medic-guns.json'), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
srv.srv.close();