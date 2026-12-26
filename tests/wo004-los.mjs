// WOBBLE-004 视线/通行/掩体一致性审计：验证单防守点不可能同时看穿全部进攻入口。
// 用法：node tests/wo004-los.mjs [--dist dist] [--out shots/ridge-004/los-audit.json]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const DIST = path.resolve(args.dist || DIST_NEW);
const OUT = path.resolve(args.out || 'shots/ridge-004/los-audit.json');
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1000, height: 700 } });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1`, { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
const out = await page.evaluate(() => {
  const w = window.__wobble, g = w.game, world = g.world;
  g.startGame(); g.paused = true; g.state = 'playing';
  const info = w.world();
  const nodes = w.navNodes();
  const edges = w.navEdges();
  const idx = Object.fromEntries(nodes.map((n, i) => [n.name, i]));
  // 入口/中段/出口地标点（与地图和测试脚本同一组坐标）
  const landmarks = {
    front_trench: [-35.5, -5.5], front_berm: [-47, -11.5], C_out: [-30, -7],
    low_floor: [-47, 6], low_bend: [-28, 13], low_ascent: [-17.2, 7], bridge_side: [-16.2, 2.2],
    high_shoulder: [-52, -34], high_obs: [-47, -28], high_cut: [-40, -21], high_gate: [-32, -16],
    east_stage: [41, 17], ditch_e_top: [28, 13], east_service_2: [47, 31], C_flag: [-24, -8], bridge_mid: [0, 0],
    ford_w: [-3.6, 0], west_spawn: [-226, 35], west_base: [-192, 35],
  };
  const groundY = (x, z) => { const b = w.bridge(x, z); const g0 = w.ground(x, z); return Number.isFinite(b) && b > g0 ? b : g0; };
  const visible = (from, to) => {
    const oy = groundY(from[0], from[1]) + 1.62;
    const ty = groundY(to[0], to[1]) + 1.15;
    const dx = to[0] - from[0], dz = to[1] - from[1];
    const dist = Math.hypot(dx, dz);
    const hit = w.ray(from[0], oy, from[1], dx, ty - oy, dz, dist + 5);
    return { visible: hit === null || hit >= dist - 0.6, hit: hit === null ? null : Math.round(hit * 100) / 100, dist: Math.round(dist * 100) / 100 };
  };
  // 1) 通行与路径审计
  const routes = [];
  const bases = [[0, [-127, 19], 'blue_vanguard'], [0, [-220, 31], 'blue_base'], [1, [125, -16], 'red_vanguard'], [1, [225, -31], 'red_base'], [0, [45, 82], 'blue_at_D'], [1, [45, 82], 'red_at_D']];
  for (const [team, from, label] of bases) {
    for (const a of (w.routeApproaches(2, team) || [])) {
      const p = w.path(from[0], from[1], 2, a.entry);
      const coords = p.map((q) => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]);
      const cBefore = coords.slice(0, -1).some(([x, z]) => Math.hypot(x + 24, z + 8) < 3.2);
      const end = coords[coords.length - 1];
      routes.push({ label, key: a.key, entry: a.entry, entryName: nodes[a.entry]?.name, len: p.length, cBefore, endsAtC: !!end && Math.hypot(end[0] + 24, end[1] + 8) < 3.2, coords });
    }
  }
  // 2) 关键点位互视矩阵
  const defenders = ['C_flag', 'bridge_mid', 'bridge_side', 'front_trench', 'high_obs', 'high_shoulder', 'low_floor', 'east_stage', 'ditch_e_top'];
  const targets = ['front_berm', 'front_trench', 'C_out', 'low_floor', 'low_bend', 'low_ascent', 'high_shoulder', 'high_obs', 'high_gate', 'east_stage', 'ditch_e_top', 'west_spawn', 'west_base'];
  const matrix = {};
  for (const d of defenders) {
    matrix[d] = {};
    for (const t of targets) {
      if (d === t) { matrix[d][t] = { visible: true, self: true }; continue; }
      matrix[d][t] = visible(landmarks[d], landmarks[t]);
    }
  }
  // 3) 单防守点能“完整看穿”的入口类别上限（C 桥头/旗圈/桥东院一带 4m 网格采样）。
  //   一个类别要算被看穿，必须能看到该路线 C 外围 5~50m 段的所有路点（不是只看一个地标）；看不全就能借地形/掩体推进。
  const apByKey = Object.fromEntries((w.routeApproaches(2, 0) || []).map((a) => [a.key, a]));
  const apRed = Object.fromEntries((w.routeApproaches(2, 1) || []).map((a) => [a.key, a]));
  const waypointsOf = (from, a) => {
    if (!a) return [];
    const p = w.path(from[0], from[1], 2, a.entry);
    return p.map((q) => [q.x, q.z]).filter(([x, z]) => { const d = Math.hypot(x + 24, z + 8); return d > 5 && d < 48; });
  };
  const entries = {
    front: waypointsOf([-127, 19], apByKey.c_front),
    low: waypointsOf([-127, 19], apByKey.c_low),
    high: waypointsOf([-127, 19], apByKey.c_high),
    east: [...waypointsOf([125, -16], apRed.c_e_direct), ...waypointsOf([125, -16], apRed.c_e_stage), ...waypointsOf([125, -16], apRed.c_e_ford)],
  };
  const gridResults = [];
  let maxKinds = 0, maxPos = null, maxKindsStrict = 0;
  for (let x = -55; x <= 48; x += 4) {
    for (let z = -42; z <= 38; z += 4) {
      const gy = groundY(x, z);
      if (world.isBlocked(x, z, 0.42, gy)) continue;
      // 只考察 C 桥头/旗圈/桥东院一带可实际站人的防守位（不含西侧进攻方集结/冲沟 vantage）
      const dC = Math.hypot(x + 24, z + 8), dBridge = Math.hypot(x, z), dEast = Math.hypot(x - 25, z - 6);
      if (Math.min(dC, dBridge, dEast) > 28 || x < -40) continue;
      const kinds = {};
      for (const [kind, pts] of Object.entries(entries)) {
        kinds[kind] = pts.length > 0 && pts.every((t) => visible([x, z], t).visible);
      }
      const cnt = Object.values(kinds).filter(Boolean).length;
      gridResults.push({ x, z, kinds, cnt, strictCnt: cnt });
      if (cnt > maxKinds) { maxKinds = cnt; maxPos = { x, z, kinds }; }
      if (cnt > maxKindsStrict) maxKindsStrict = cnt;
    }
  }
  // 4) 高观察点/低沟/绕侧专项
  const special = {
    highObs_to_lowFloor: visible(landmarks.high_obs, landmarks.low_floor),
    highObs_to_lowAscent: visible(landmarks.high_obs, landmarks.low_ascent),
    highObs_to_westSpawn: visible(landmarks.high_obs, landmarks.west_spawn),
    highObs_to_C: visible(landmarks.high_obs, landmarks.C_flag),
    C_out_to_lowFloor: visible(landmarks.C_out, landmarks.low_floor),
    C_out_to_lowBend: visible(landmarks.C_out, landmarks.low_bend),
    C_flag_to_highShoulder: visible(landmarks.C_flag, landmarks.high_shoulder),
    C_flag_to_lowBend: visible(landmarks.C_flag, landmarks.low_bend),
    eastStage_to_ditchTop: visible(landmarks.east_stage, landmarks.ditch_e_top),
  };
  // 5) 掩体/地面/沙袋/导航审计摘要
  const auditSummary = {
    navNodes: info.navNodes, navEdges: info.navEdges, navInvalid: info.navInvalid,
    navAudit: w.navAudit ? w.navAudit().slice(0, 20) : [],
    coverPoints: info.coverPoints, coverLow: info.coverLow, coverHigh: info.coverHigh, coverAudit: info.coverPointAudit,
    groundAudit: { total: info.groundAuditSummary.total, over10cm: info.groundAuditSummary.over10cm, over50cm: info.groundAuditSummary.over50cm, worst: info.groundAuditSummary.worst?.slice(0, 4) },
    sandbag: { total: info.sandbagSummary.total, buriedCenter: info.sandbagSummary.buriedCenter, buriedEnd: info.sandbagSummary.buriedEnd, minCenterExposure: info.sandbagSummary.minCenterExposure, lowExposure: info.sandbagSummary.lowExposure },
  };
  return {
    meta: { mapId: w.mapId, version: w.snapshot?.().mapVersion ?? null, navNodes: nodes.length, navEdges: edges.length, navInvalid: info.navInvalid },
    routeAudit: { routes, violations: routes.filter((r) => !r.endsAtC || r.cBefore) },
    losMatrix: matrix,
    singleDefenderGrid: { sampleStep: 4, positionsTested: gridResults.length, maxEntryKindsFullyVisible: maxKinds, maxPos, entryWaypointCounts: Object.fromEntries(Object.entries(entries).map(([k, v]) => [k, v.length])), top: gridResults.sort((a, b) => b.cnt - a.cnt).slice(0, 12) },
    specialLos: special,
    auditSummary,
  };
});
out.errors = errors;
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2));
console.log('WOBBLE-004 LOS audit:', OUT);
console.log('errors=', errors.length, 'routeViolations=', out.routeAudit.violations.length, 'gridPositions=', out.singleDefenderGrid.positionsTested, 'maxKindsFullyVisible=', out.singleDefenderGrid.maxEntryKindsFullyVisible, 'waypoints=', JSON.stringify(out.singleDefenderGrid.entryWaypointCounts));
console.log('special=', JSON.stringify(out.specialLos));
await browser.close(); srv.srv.close();