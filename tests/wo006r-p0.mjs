// WOBBLE-006R P0 灰模/视线/路线度量（用运行时同一 terrain/bridge/collider/raycast）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-006r/p0-metrics.json');
fs.mkdirSync(path.dirname(OUT), { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=42&adaptive=0`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const data = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, world = g.world;
  const pts = w.points;
  const H = (x, z) => { const b = w.bridge(x, z); const gr = w.ground(x, z); return b !== null && b > gr ? b : gr; };
  const heights = {
    A: [pts[0].x, w.ground(pts[0].x, pts[0].z), pts[0].z], B: [pts[1].x, w.ground(pts[1].x, pts[1].z), pts[1].z],
    C: [pts[2].x, w.ground(pts[2].x, pts[2].z), pts[2].z], D: [pts[3].x, w.ground(pts[3].x, pts[3].z), pts[3].z], E: [pts[4].x, w.ground(pts[4].x, pts[4].z), pts[4].z],
    C_west_bridge_end: [-22, H(-22, -12.4), -12.4], C_mid_deck: [0, H(0, -10), -10], C_east_bridge_end: [22, H(22, -7.6), -7.6],
    C_west_yard: [-7, w.ground(-7, -5), -5], C_east_yard: [27, w.ground(27, -7), -7], C_channel_bed: [0, w.ground(0, 2), 2],
    B_south_shoulder: [-41, w.ground(-41, -22), -22], B_arc_center: [-50, w.ground(-50, -34), -34],
    north_backdrop: [0, w.ground(0, -105), -105], south_embankment: [0, w.ground(0, 38), 38], D_culvert: [38, w.ground(38, 40), 40],
    A_lawn: [-100, w.ground(-100, 12), 12], E_lower_yard: [110, w.ground(110, -12), -12], E_upper_step: [100, w.ground(100, -28), -28],
  };
  const heightFmt = Object.fromEntries(Object.entries(heights).map(([k, v]) => [k, Array.isArray(v) ? v.map((n) => Math.round(n * 100) / 100) : v]));
  // 目标：C 桥两端/桥中/两岸查验院/东岸高地 共 6 个胸靶点
  const targets = [
    { name: 'C_west_bridge_end', x: -22, z: -12.4 }, { name: 'C_bridge_mid', x: 0, z: -10 }, { name: 'C_east_bridge_end', x: 22, z: -7.6 },
    { name: 'C_west_yard_flag', x: -7, z: -5 }, { name: 'C_east_customs_yard', x: 27, z: -7 }, { name: 'C_east_bank_north', x: 15, z: -25 },
  ];
  const losFrom = (flag) => {
    const standCands = [[0, -4.5], [4.5, 0], [0, 4.5], [-4.5, 0], [0, -6.5], [6.5, 0], [0, 6.5], [-6.5, 0], [3.5, -3.5], [-3.5, 3.5], [3.5, 3.5], [-3.5, -3.5]];
    const stands = [];
    for (const [ox, oz] of standCands) {
      const x = flag.x + ox, z = flag.z + oz, gy = w.ground(x, z);
      if (world.isBlocked(x, z, 0.36, gy)) continue;
      if (!w.inBounds(x, z, 0.8)) continue;
      stands.push({ x: +x.toFixed(1), z: +z.toFixed(1), y: +(gy + 1.55).toFixed(2) });
      if (stands.length >= 4) break;
    }
    const perTarget = {};
    let visible = 0, total = 0;
    for (const t of targets) {
      const ty = H(t.x, t.z) + 1.2;
      let v = 0;
      for (const s of stands) {
        const dx = t.x - s.x, dy = ty - s.y, dz = t.z - s.z;
        const dist = Math.hypot(dx, dy, dz);
        const hit = w.ray(s.x, s.y, s.z, dx, dy, dz, Math.max(0.1, dist - 0.5));
        const blocked = hit !== null && hit < dist - 0.5;
        if (!blocked) v++, visible++;
        total++;
      }
      perTarget[t.name] = { visible: v, total: stands.length };
    }
    return { stands, perTarget, visible, total, pct: +(100 * visible / Math.max(1, total)).toFixed(1) };
  };
  const losB = losFrom(pts[1]);
  const losD = losFrom(pts[3]);
  // 高位观察口（B 南岩肩）对 C 桥面：局部可见性
  const shoulder = { x: -41, z: -22, y: +(w.ground(-41, -22) + 1.55).toFixed(2) };
  const shoulderVis = targets.map((t) => {
    const ty = H(t.x, t.z) + 1.2, dx = t.x - shoulder.x, dy = ty - shoulder.y, dz = t.z - shoulder.z, dist = Math.hypot(dx, dy, dz);
    const hit = w.ray(shoulder.x, shoulder.y, shoulder.z, dx, dy, dz, Math.max(0.1, dist - 0.5));
    return { target: t.name, visible: !(hit !== null && hit < dist - 0.5), dist: +dist.toFixed(1) };
  });
  // 路线实际长度与是否穿 C（12m 内）
  const route = (ax, az, bi, label) => {
    const r = w.path(ax, az, bi);
    let len = 0, px = ax, pz = az, nearC = false;
    for (const q of r) { len += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; if (Math.hypot(q.x - pts[2].x, q.z - pts[2].z) < 13) nearC = true; }
    return { label, from: [Math.round(ax), Math.round(az)], to: pts[bi].id, len: Math.round(len), nodes: r.length, passesC: nearC, end: r.length ? [Math.round(r[r.length - 1].x), Math.round(r[r.length - 1].z)] : null, path: r.map((q) => [Math.round(q.x), Math.round(q.z)]) };
  };
  const routes = [
    route(pts[0].x, pts[0].z, 1, 'A→B'), route(pts[1].x, pts[1].z, 4, 'B→E'), route(pts[0].x, pts[0].z, 3, 'A→D'), route(pts[3].x, pts[3].z, 4, 'D→E'),
    route(pts[0].x, pts[0].z, 2, 'A→C'), route(pts[2].x, pts[2].z, 4, 'C→E'), route(pts[1].x, pts[1].z, 2, 'B→C'), route(pts[3].x, pts[3].z, 2, 'D→C'),
    route(-163, 19, 1, 'Wbase→B'), route(161, -18, 1, 'Ebase→B'), route(-163, 19, 3, 'Wbase→D'), route(161, -18, 3, 'Ebase→D'),
    route(-163, 19, 2, 'Wbase→C'), route(161, -18, 2, 'Ebase→C'), route(-163, 19, 0, 'Wbase→A'), route(161, -18, 4, 'Ebase→E'),
    route(pts[0].x, pts[0].z, 4, 'A→E(all)'), route(pts[1].x, pts[1].z, 3, 'B→D(all)'),
  ];
  const navs = w.navNodes(); const nidx = (n) => navs.findIndex((q) => q.name === n);
  const entryPaths = [
    ['Wbase→D_w', -163, 19, 3, 'D_w'], ['Wbase→D_n', -163, 19, 3, 'D_n'], ['Wbase→D_e', -163, 19, 3, 'D_e'],
    ['Ebase→D_n', 161, -18, 3, 'D_n'], ['Ebase→D_e', 161, -18, 3, 'D_e'],
    ['Wbase→B_w', -163, 19, 1, 'B_w'], ['Wbase→B_sw', -163, 19, 1, 'B_sw'], ['Wbase→B_e', -163, 19, 1, 'B_e'],
    ['Ebase→B_w', 161, -18, 1, 'B_w'], ['Ebase→B_e', 161, -18, 1, 'B_e'],
    ['D→C_yard_w', 21, 70, 2, 'C_yard_w'], ['D→C_south', 21, 70, 2, 'C_south'], ['D→C_bridge_w', 21, 70, 2, 'C_bridge_w'], ['D→C_bridge_e', 21, 70, 2, 'C_bridge_e'], ['D→Low_ford_w', 21, 70, 2, 'Low_ford_w'], ['D→Low_ford_e', 21, 70, 2, 'Low_ford_e'], ['D→C_nw', 21, 70, 2, 'C_nw'], ['D→E_bank_n', 21, 70, 2, 'E_bank_n'],
    ['D→A_n', 21, 70, 0, 'A_n'], ['D→A_sw', 21, 70, 0, 'A_sw'], ['D→A_s', 21, 70, 0, 'A_s'], ['D→A_e', 21, 70, 0, 'A_e'],
  ].map(([label, ax, az, bi, en]) => {
    const ei = nidx(en);
    const r = ei >= 0 ? w.path(ax, az, bi, ei) : [];
    let len = 0, px = ax, pz = az;
    for (const q of r) { len += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; }
    return { label, entryIdx: ei, len: Math.round(len), nodes: r.length, path: r.map((q) => [Math.round(q.x), Math.round(q.z)]) };
  });
  // 队伍从基地到 B/D/C 的首达时间理论（AI 跑速 6.4m/s；不含交火）
  const eta = routes.filter((r) => /base→[ABCDE]/.test(r.label)).map((r) => ({ label: r.label, len: r.len, etaSec: +(r.len / 6.4).toFixed(1) }));
  return { heightFmt, losB, losD, shoulder: { ...shoulder, targets: shoulderVis }, routes, entryPaths, eta, navAudit: w.navAudit(), cover: w.world().coverPoints, trees: w.world().treeCount, rocks: w.world().rockCount, nodeCount: navs.length };
});
await browser.close(); srv.srv.close();
fs.writeFileSync(OUT, JSON.stringify({ errors, ...data }, null, 2));
console.log('errors', errors.length, 'navAudit', data.navAudit.length, 'cover', data.cover);
console.log('B LOS vs C', data.losB.visible, '/', data.losB.total, data.losB.pct + '%', 'stands', JSON.stringify(data.losB.stands), JSON.stringify(data.losB.perTarget));
console.log('D LOS vs C', data.losD.visible, '/', data.losD.total, data.losD.pct + '%', 'stands', JSON.stringify(data.losD.stands), JSON.stringify(data.losD.perTarget));
console.log('shoulder', JSON.stringify(data.shoulder));
console.log('heights', JSON.stringify(data.heightFmt));
for (const r of data.routes) console.log(r.label, r.len + 'm', 'nodes', r.nodes, 'passesC', r.passesC, 'end', JSON.stringify(r.end));
console.log('entryPaths'); for (const r of data.entryPaths) console.log(' ', r.label, r.len + 'm', 'nodes', r.nodes, JSON.stringify(r.path));
console.log('->', OUT);