// WOBBLE-102 路线与换边验证：
//  A 无效导航边（validateNavEdges 结果）
//  B 各据点×各入口 原始寻路可达 + 0.42 半径净空采样（桥面段跳过垂直采样）
//  C 真实按键沿寻路走：W基地→D→C、C→D 双向（不手插路点；god 无敌、timeScale 2.2 加速，真实 Shift+W 前进）
//  D 16v16 正常/换边 各小队初始坐标与目标
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-102');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
const base = `${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=42&class=assault`;
await page.goto(base, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.click('#btn-start');
await page.waitForTimeout(1000);

const A = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, W = g.world;
  // B：可达性 + 净空
  const clearCheck = (pts) => {
    let bad = 0; const where = [];
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], c = pts[i + 1], len = Math.hypot(c.x - a.x, c.z - a.z), n = Math.max(2, Math.ceil(len / 0.25));
      for (let k = 0; k <= n; k++) {
        const t = k / n, x = a.x + (c.x - a.x) * t, z = a.z + (c.z - a.z) * t;
        if (w.bridge(x, z) !== null) continue; // 桥面/栈道段另有碰撞体，不做地面垂直采样
        const gy = w.ground(x, z);
        for (const col of W.colliders) {
          if (col.kind === 'cyl' && col.r <= 0.45) continue; // 细树/细杆交给局部避障
          if (gy + 1.55 < col.minY || gy + 0.45 > col.maxY) continue;
          let hit = false;
          if (col.kind === 'box') hit = x >= col.minX - 0.42 && x <= col.maxX + 0.42 && z >= col.minZ - 0.42 && z <= col.maxZ + 0.42;
          else { const dx = x - col.x, dz = z - col.z, rr = col.r + 0.42; hit = dx * dx + dz * dz < rr * rr; }
          if (hit) { bad++; where.push([Math.round(x), Math.round(z)]); break; }
        }
      }
    }
    return { bad, where: where.slice(0, 3) };
  };
  const nodes = w.navNodes(); const idx = (n) => nodes.findIndex((q) => q.name === n);
  // 用 nav 节点表构造入口集合（与 ridge006r RIDGE_ENTRY_LANES 一致：A_w/A_n/A_s, B_w/B_s/B_e, C_yard_w/C_south/C_nw/C_bridge_w/Low_ford_w, D_w/D_n/D_e, E_west/E_n/E_s）
  const entries = [[0, ['A_w', 'A_n', 'A_s']], [1, ['B_w', 'B_s', 'B_e']], [2, ['C_yard_w', 'C_south', 'C_nw', 'C_bridge_w', 'Low_ford_w']], [3, ['D_w', 'D_n', 'D_e']], [4, ['E_west', 'E_n', 'E_s']]];
  const origins = [[-163, 19], [160, -18]];
  const reach = [];
  for (const o of origins) for (const [pt, names] of entries) for (const nm of names) {
    const ei = idx(nm);
    const pth = w.path(o[0], o[1], pt, ei);
    const cc = pth.length ? clearCheck(pth) : { bad: -1, where: [] };
    reach.push({ origin: o[0], pt, entry: nm, nodes: pth.length, last: pth.length ? [Math.round(pth[pth.length - 1].x), Math.round(pth[pth.length - 1].z)] : null, bad: cc.bad, where: cc.where });
  }
  return { invalid: (W.navInvalid || []).map((e) => `${e.a}>${e.b}:${e.reason || ''}@${e.x},${e.z}`), reach };
});

// C：沿寻路真实按键行走
async function walkPath(fromX, fromZ, pt, label) {
  const pts = await page.evaluate(([x, z, pt]) => window.__wobble.path(x, z, pt).map((q) => [q.x, q.z]), [fromX, fromZ, pt]);
  await page.evaluate(([x, z]) => { const w = window.__wobble, g = w.game; w.god(true); g.timeScale = 3.0; w.teleport(x, z); }, [fromX, fromZ]);
  await page.waitForTimeout(200);
  let wi = 1; const t0 = Date.now(); const trail = [[Math.round(fromX), Math.round(fromZ)]]; let reached = false; let stuckT = 0;
  let stall = 0, dodge = 0, dodgeSide = 1;
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW');
  let lastPos = [fromX, fromZ];
  while (Date.now() - t0 < 75000) {
    const s = await page.evaluate(([wit, pts]) => {
      const w = window.__wobble, g = w.game, q = g.player.pos;
      return { x: q.x, z: q.z, tx: pts[wit][0], tz: pts[wit][1] };
    }, [Math.min(wi, pts.length - 1), pts]);
    const dGoal = Math.hypot(s.x - s.tx, s.z - s.tz);
    if (wi < pts.length - 1 && dGoal < 2.6) wi++;
    else if (wi >= pts.length - 1 && dGoal < 2.0) { reached = true; break; }
    // 真人式绕障：卡住超过 0.45s 就朝侧前方偏 60° 走半秒再回正（记录为 unstick 次数，不算手插路点）
    if (stall > 0.45 && dodge <= 0) { dodge = 6; dodgeSide = -dodgeSide; stall = 0; }
    const yaw = Math.atan2(-(s.tx - s.x), -(s.tz - s.z));
    await page.evaluate(([yy]) => { const w = window.__wobble; w.look(yy, 0); }, [dodge > 0 ? yaw + dodgeSide * 1.05 : yaw]);
    if (dodge > 0) dodge--;
    await page.waitForTimeout(80);
    const moved = Math.hypot(s.x - lastPos[0], s.z - lastPos[1]);
    if (moved < 0.06) { stuckT += 0.08; stall += 0.08; } else { lastPos = [s.x, s.z]; stall = 0; }
    if (trail.length === 0 || Math.hypot(s.x - trail[trail.length - 1][0], s.z - trail[trail.length - 1][1]) > 8) trail.push([Math.round(s.x), Math.round(s.z)]);
  }
  await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
  const end = await page.evaluate(() => { const q = window.__wobble.game.player.pos; return [Math.round(q.x), Math.round(q.z)]; });
  return { label, waypoints: pts.map(([x, z]) => [Math.round(x), Math.round(z)]), reached, secsReal: Math.round((Date.now() - t0) / 100) / 10, stuckT: Math.round(stuckT * 10) / 10, end, trail };
}
const walks = [];
walks.push(await walkPath(-163, 19, 3, 'W基地→D（原始寻路，经西货棚）'));
walks.push(await walkPath(21, 70, 2, 'D→C（原始寻路）'));
walks.push(await walkPath(-7, -5, 3, 'C→D（原始寻路）'));

// D：16v16 换边
async function squadsOf(url) {
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => !!window.__wobble);
  await page.click('#btn-start'); await page.waitForTimeout(900);
  return await page.evaluate(() => { const g = window.__wobble.game; return g.aiCtx.squads.map((s) => ({ squad: s.id, team: s.team, target: ['A', 'B', 'C', 'D', 'E'][s.targetPoint], spawn: [Math.round(g.units[s.memberIds[0]].pos.x), Math.round(g.units[s.memberIds[0]].pos.z)] })); });
}
const squadNormal = await squadsOf(base);
const squadSwap = await squadsOf(base + '&swap=1');

const report = { generatedAt: new Date().toISOString(), A, walks, squadNormal, squadSwap, errors };
fs.writeFileSync(path.join(OUT, 'nav-swap.json'), JSON.stringify(report, null, 2));
console.log('INVALID:', JSON.stringify(A.invalid));
console.log('REACH bad(non-empty):', JSON.stringify(A.reach.filter((r) => r.nodes === 0 || r.bad > 0)));
console.log('REACH total:', A.reach.length, 'empty:', A.reach.filter((r) => r.nodes === 0).length);
console.log('WALKS:', JSON.stringify(walks.map((w) => ({ label: w.label, reached: w.reached, secs: w.secsReal, stuckT: w.stuckT, end: w.end, wps: w.waypoints.length, trail: w.trail }))));
console.log('SQUADS normal:', JSON.stringify(squadNormal));
console.log('SQUADS swap:', JSON.stringify(squadSwap));
console.log('errors:', errors);
await browser.close();
srv.srv.close();