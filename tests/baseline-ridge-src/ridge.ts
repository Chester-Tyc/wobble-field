// WOBBLE-002 · 断岭边境（Ridge Frontier）独立地图：地形/水系/铁路/导航/RidgeWorld
// 与旧图 world.ts 平行加载；旧图逻辑不改，共享枪械/角色/征服/小队 AI。
import * as THREE from 'three';
import { BLUE, RED, COLORS, type Team } from './config';
import { clamp, lerp, smoothstep } from './math';
import { rayCollider, type Collider, type CoverPoint, type ExplosiveDef, type MapRect, type RayHit } from './world';

export interface RidgePoint {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  desc: string;
  x: number;
  y: number;
  z: number;
  /** 占领需要与点位同层（避免桥下隔层占桥头） */
  levelY: number;
  levelTol: number;
}

/* ---------------- 地理骨架 ---------------- */
export const RIDGE_BOUNDS = { minX: -252, maxX: 252, minZ: -160, maxZ: 168 };
export const RIDGE_PLAY_POLY: [number, number][] = [
  [-244, 8], [-238, -42], [-214, -82], [-188, -128], [-142, -148], [-92, -146], [-48, -156], [6, -154],
  [58, -152], [104, -140], [158, -130], [198, -92], [228, -50], [246, 2], [242, 52], [226, 96],
  [192, 124], [142, 132], [96, 154], [42, 162], [-8, 156], [-58, 152], [-108, 142], [-154, 118],
  [-196, 92], [-224, 62],
];
export function canalCenterX(z: number): number {
  return 10 * Math.sin(z * 0.02) + z * 0.02;
}
export function railZ(x: number): number {
  return 84 + 8 * Math.sin((x - 40) * 0.016);
}
export function canalDist(x: number, z: number): number {
  return Math.abs(x - canalCenterX(z));
}
const CANAL_HALF = 6.2;
const CANAL_EDGE = 11.5;

/** 断岭边境地形高程（相对 y）：北台地 B、西镇台地 A、东料场台地 E、南货场洼地 D、中央引水渠下切 */
export function ridgeTerrain(x: number, z: number): number {
  let y = 0.6;
  y += 2.2 * Math.exp(-((x + 145) ** 2 + (z - 25) ** 2) / (2 * 62 * 62)); // A 西岸台地
  y += 13.0 * Math.exp(-((x + 52) ** 2 + (z + 88) ** 2) / (2 * 42 * 42)); // B 北侧被切开的台地
  y += 2.6 * Math.exp(-((x + 2) ** 2 + (z - 2) ** 2) / (2 * 34 * 34)); // C 两岸引道台
  y -= 3.1 * Math.exp(-((x - 45) ** 2 + (z - 86) ** 2) / (2 * 38 * 38)); // D 南岸货场低地
  y += 4.8 * Math.exp(-((x - 150) ** 2 + (z + 26) ** 2) / (2 * 46 * 46)); // E 东岸料场高台
  // 断层/路堤：北侧沿 B 东坡形成一道土坎，南侧货运支线略降
  y += 2.0 * Math.exp(-((x + 82) ** 2) / (2 * 12 * 12)) * Math.exp(-((z + 104) ** 2) / (2 * 52 * 52));
  y -= 0.5 * Math.exp(-((z - railZ(x)) ** 2) / (2 * 10 * 10)) * smoothstep(-120, -70, x);
  // 引水渠下切（主断层旧渠），桥下形成双层通道
  const cd = canalDist(x, z);
  const carve = 1 - smoothstep(CANAL_HALF, CANAL_EDGE, cd);
  const bottom = -2.7;
  y = lerp(y, bottom, carve);
  // 双层渠桥引道/路堤：|z|<=5.2、|x|∈[6,17] 平滑抬到 5.0（渠槽上方留出净空走桥下）
  {
    const ax = Math.abs(x);
    const k = (1 - smoothstep(8, 17, ax)) * smoothstep(5.6, 7.2, ax) * (1 - smoothstep(4.4, 5.8, Math.abs(z)));
    y = lerp(y, 5.0, k);
  }
  return y;
}

export function ridgeGround(x: number, z: number): number {
  return ridgeTerrain(x, z);
}
/** 双层渠桥上层桥面（仅上层）标识：x∈[-15,15], z∈[-4.6,4.6], y=5.0 */
export function ridgeBridgeSurface(x: number, z: number): number | null {
  if (Math.abs(x) <= 15 && Math.abs(z) <= 4.6) return 5.0;
  return null;
}

function pointInPoly(px: number, pz: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}
function segDist(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}
export function ridgeSignedDist(x: number, z: number): number {
  let d = Infinity;
  for (let i = 0, j = RIDGE_PLAY_POLY.length - 1; i < RIDGE_PLAY_POLY.length; j = i++) {
    d = Math.min(d, segDist(x, z, RIDGE_PLAY_POLY[j][0], RIDGE_PLAY_POLY[j][1], RIDGE_PLAY_POLY[i][0], RIDGE_PLAY_POLY[i][1]));
  }
  return pointInPoly(x, z, RIDGE_PLAY_POLY) ? d : -d;
}
export function ridgeInBounds(x: number, z: number, margin = 0): boolean {
  return pointInPoly(x, z, RIDGE_PLAY_POLY) && ridgeSignedDist(x, z) >= margin;
}
export function ridgeClampToPoly(x: number, z: number, margin = 0.6): { x: number; z: number; moved: boolean } {
  if (ridgeInBounds(x, z, margin)) return { x, z, moved: false };
  let bestX = x, bestZ = z, bestD = Infinity;
  for (let i = 0, j = RIDGE_PLAY_POLY.length - 1; i < RIDGE_PLAY_POLY.length; j = i++) {
    const ax = RIDGE_PLAY_POLY[j][0], az = RIDGE_PLAY_POLY[j][1];
    const bx = RIDGE_PLAY_POLY[i][0], bz = RIDGE_PLAY_POLY[i][1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const px = ax + dx * t, pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < bestD) { bestD = d; bestX = px; bestZ = pz; }
  }
  // 向质心收 margin+0.3
  const cx = 0, cz = 0;
  const vx = cx - bestX, vz = cz - bestZ, vl = Math.hypot(vx, vz) || 1;
  return { x: bestX + (vx / vl) * (margin + 0.35), z: bestZ + (vz / vl) * (margin + 0.35), moved: true };
}

/* ---------------- 五旗 ---------------- */
const ptY = (x: number, z: number) => Math.round(ridgeTerrain(x, z) * 10) / 10;
export const RIDGE_POINTS: RidgePoint[] = [
  { id: 'A', name: 'A 西岸旧镇', desc: '西岸旧镇', x: -145, y: ptY(-145, 25), z: 25, levelY: ptY(-145, 25), levelTol: 3.0 },
  { id: 'B', name: 'B 泵站', desc: '北坡泵站', x: -46, y: ptY(-46, -80), z: -80, levelY: ptY(-46, -80), levelTol: 3.0 },
  { id: 'C', name: 'C 双层渠桥', desc: '双层渠桥', x: 0, y: 5.0, z: 0, levelY: 5.0, levelTol: 2.6 },
  { id: 'D', name: 'D 南岸货场', desc: '南岸货场', x: 43, y: ptY(43, 84), z: 84, levelY: ptY(43, 84), levelTol: 3.0 },
  { id: 'E', name: 'E 东岸料场', desc: '东岸料场', x: 145, y: ptY(145, -23), z: -23, levelY: ptY(145, -23), levelTol: 3.0 },
];
export const RIDGE_HOME_BASE = { W: { x: -226, z: 35 }, E: { x: 230, z: -35 } };
export const RIDGE_VANGUARD = [
  { x: -127, z: 43 }, // 蓝先锋：A 旧镇东南巷口掩体后
  { x: 127, z: -43 }, // 红先锋：E 料场西北侧掩体后
];
export const RIDGE_INITIAL_CONTROL = [1, 0, 0, 0, -1];
export const RIDGE_ROADS: { pts: [number, number][]; width: number; color?: number }[] = [
  { pts: [[-226, 35], [-186, 30], [-160, 28], [-145, 25], [-125, 12], [-96, -8], [-70, -34], [-56, -60], [-46, -80]], width: 5.2 },
  { pts: [[-145, 25], [-134, 44], [-108, 6], [-74, -2], [-48, -8], [-26, -6], [-15, 0]], width: 4.8 },
  { pts: [[0, 0], [15, 4], [38, 10], [62, 8], [88, 2], [112, -6], [145, -23]], width: 5.6 },
  { pts: [[-46, -80], [-24, -54], [-12, -34], [-14, -16], [-20, -4]], width: 4.2 },
  { pts: [[-145, 25], [-120, 42], [-92, 56], [-56, 70], [-8, 78], [22, 82], [43, 84]], width: 4.6 },
  { pts: [[43, 84], [78, 96], [108, 78], [128, 52], [142, 22], [150, 0], [145, -23]], width: 4.6 },
  { pts: [[-20, 4], [-26, 28], [-46, 58], [-8, 78]], width: 3.8 },
  { pts: [[15, -4], [24, -24], [40, -44], [72, -52], [104, -58], [132, -46], [145, -23]], width: 4.2 },
  { pts: [[145, -23], [170, -38], [198, -36], [230, -35]], width: 4.8 },
  { pts: [[-145, 25], [-178, 28], [-202, 44], [-226, 35]], width: 4.2 },
];
export const RIDGE_BRIDGES = [
  { name: 'C 双层渠桥', x: 0, z: 0, halfW: 15, halfL: 4.6, ramp: 8, deckY: 5.0, kind: 'double' as const },
  { name: '北检修栈桥', x: canalCenterX(-58), z: -58, halfW: 1.3, halfL: 12, ramp: 0, deckY: 0.4, kind: 'foot' as const },
  { name: '南农桥', x: canalCenterX(58), z: 58, halfW: 2.0, halfL: 12, ramp: 0, deckY: -0.2, kind: 'foot' as const },
];
export const RIDGE_FORDS = [{ x: canalCenterX(-118), halfW: 4.5, bedY: -2.7 }, { x: canalCenterX(118), halfW: 4.5, bedY: -2.7 }];
export const RIDGE_TRENCHES = [
  { pts: [[-64, -104], [-30, -108], [-10, -104]] },
  { pts: [[-74, -66], [-64, -56], [-58, -44]] },
  { pts: [[24, 110], [48, 116], [70, 108]] },
  { pts: [[132, 36], [124, 58], [106, 72]] },
];
export const RIDGE_MOUNDS = [
  { x: -100, z: -84, r: 16, h: 3.2 }, { x: -118, z: 62, r: 18, h: 3.0 },
  { x: 92, z: -88, r: 18, h: 3.4 }, { x: 112, z: 82, r: 16, h: 2.8 },
];
export const RIDGE_TOWER = { x: -170, z: 6, baseY: ptY(-170, 6), height: 20, antenna: 3.8 }; // 西镇水塔（远景定位）

/* ---------------- 导航图 ---------------- */
const RIDGE_NAV_DEF: [string, number, number][] = [
  ['W_base', -226, 35], ['W_gate_n', -218, 20], ['W_gate_s', -220, 52],
  ['A', -145, 25], ['A_gate_n', -152, 10], ['A_gate_s', -136, 40], ['A_alley_n', -125, 12], ['A_alley_s', -120, 42], ['A_back_e', -112, 26],
  ['r_c0', -106, 12], ['r_c1', -74, -2], ['r_c2', -48, -8], ['r_c3', -34, -14],
  ['nw_0', -190, 5], ['nw_1', -160, -12], ['nw_2', -130, -30], ['nw_3', -102, -46], ['nw_4', -76, -60], ['B_w_gate', -62, -69],
  ['B', -46, -80], ['B_gate_n', -52, -100], ['B_gate_e', -30, -92], ['B_ne', -18, -98], ['B_s_gate', -46, -56], ['B_se', -28, -58], ['B_sw', -68, -90],
  ['orchard_1', -28, -112], ['orchard_2', -6, -104],
  ['b_c_ridge', -24, -54], ['b_c_high', -12, -36], ['c_n_ridge', -10, -22], ['c_w_footN', -24, -10],
  ['w_dike_0', -32, -38], ['w_dike_1', -26, -18],
  ['C_w_gateN', -24, -8.6], ['C_w_gateS', -24, 9], ['C_w_court', -20, 0], ['C_bridge_w', -15, 0], ['C_mid', 0, 0], ['C_bridge_e', 15, 0],
  ['C_e_gateN', 24, -9], ['C_e_gateS', 24, 9], ['C_e_yard', 20, 0],
  ['canal_n', -10, -124], ['canal_ford_n', -5, -118], ['canal_under_n', -5, -14], ['canal_under_m', -5, 0], ['canal_under_s', -5, 14], ['canal_ford_s', -5, 118],
  ['under_e_n', 5, -14], ['under_e_s', 5, 14], ['e_dike_0', 34, -30], ['e_dike_1', 28, -14],
  ['s_w', -30, 38], ['s_sw', -46, 58], ['D_nw', -8, 58], ['D_w', 10, 82], ['D', 43, 84], ['D_n_gate', 40, 64], ['D_n', 44, 62], ['D_e', 74, 76], ['D_s', 44, 108], ['D_se', 72, 104], ['D_sw', 14, 106],
  ['farm_s', 58, 62], ['bridge_s_w', -22, 46], ['bridge_s_e', 22, 48],
  ['ce_0', 40, 12], ['ce_1', 64, 8], ['ce_2', 90, 2], ['ce_3', 114, -6], ['E_w_gate', 130, -14],
  ['ne_0', 38, -26], ['ne_1', 70, -46], ['ne_2', 102, -58], ['ne_3', 130, -48], ['E_n_gate', 138, -36],
  ['E', 145, -23], ['E_n', 158, -42], ['E_e', 170, -22], ['E_s', 162, 0], ['E_base_n', 214, -50], ['E_base_s', 214, -20],
  ['E_base', 230, -35], ['E_gate_n', 215, -48], ['E_gate_s', 216, -18],
  ['se_0', 78, 96], ['se_1', 106, 78], ['se_2', 128, 52], ['se_3', 142, 22], ['se_4', 152, 4],
  ['ne_out_0', 66, -84], ['ne_out_1', 102, -92], ['ne_out_2', 140, -82], ['ne_out_3', 178, -62],
];
const RIDGE_NAV_EDGE_LABELS: [string, string][] = [
  ['W_base', 'W_gate_n'], ['W_base', 'W_gate_s'], ['W_base', 'A'],
  ['W_gate_n', 'nw_0'], ['W_gate_s', 'A_gate_s'], ['W_gate_n', 'A_gate_n'],
  ['A', 'A_gate_n'], ['A', 'A_gate_s'], ['A', 'A_alley_n'], ['A', 'A_alley_s'], ['A_gate_n', 'A_alley_n'], ['A_gate_s', 'A_alley_s'], ['A_alley_n', 'A_back_e'], ['A_alley_s', 'A_back_e'],
  // A 旧镇→C 渠桥北岸主路（避免先锋绕行南线）
  ['A_alley_s', 'r_c0'], ['r_c0', 'r_c1'], ['r_c1', 'r_c2'], ['r_c2', 'r_c3'], ['r_c3', 'C_w_gateN'], ['r_c3', 'C_w_gateS'], ['r_c2', 'w_dike_1'], ['A_alley_n', 'r_c0'],
  ['A_alley_n', 'nw_1'], ['A_alley_s', 's_sw'], ['A_back_e', 'A'],
  ['nw_0', 'nw_1'], ['nw_1', 'nw_2'], ['nw_2', 'nw_3'], ['nw_3', 'nw_4'], ['nw_4', 'B_w_gate'], ['B_w_gate', 'B'], ['B_w_gate', 'B_sw'],
  ['B', 'B_gate_n'], ['B', 'B_gate_e'], ['B', 'B_s_gate'], ['B', 'B_sw'], ['B_gate_n', 'orchard_1'], ['B_s_gate', 'b_c_ridge'], ['B_s_gate', 'B_se'], ['B_sw', 'B_s_gate'], ['B_sw', 'nw_4'],
  ['orchard_1', 'B_ne'], ['B_ne', 'orchard_2'], ['orchard_2', 'b_c_ridge'],
  ['b_c_ridge', 'b_c_high'], ['b_c_high', 'c_n_ridge'], ['c_n_ridge', 'c_w_footN'], ['c_w_footN', 'C_w_gateN'], ['C_w_gateN', 'C_w_court'], ['C_w_gateS', 'C_w_court'], ['c_w_footN', 'C_w_gateS'],
  ['B_s_gate', 'w_dike_0'], ['w_dike_0', 'w_dike_1'], ['w_dike_1', 'C_w_gateN'], ['w_dike_1', 'C_w_gateS'],
  ['C_w_court', 'C_bridge_w'], ['C_bridge_w', 'C_mid'], ['C_mid', 'C_bridge_e'], ['C_bridge_e', 'C_e_yard'], ['C_e_yard', 'C_e_gateN'], ['C_e_yard', 'C_e_gateS'], ['C_e_gateN', 'ce_0'], ['C_e_gateS', 'ce_0'], ['C_e_gateS', 'farm_s'],
  ['canal_n', 'canal_ford_n'], ['canal_ford_n', 'canal_under_n'], ['canal_under_n', 'canal_under_m'], ['canal_under_m', 'canal_under_s'], ['canal_under_s', 'canal_ford_s'], ['canal_ford_s', 'D_sw'],
  ['canal_under_n', 'under_e_n'], ['canal_under_m', 'under_e_n'], ['canal_under_m', 'under_e_s'], ['canal_under_s', 'under_e_s'], ['under_e_n', 'C_e_gateN'], ['under_e_s', 'C_e_gateS'],
  ['C_e_gateN', 'e_dike_0'], ['e_dike_0', 'e_dike_1'], ['e_dike_1', 'C_e_gateN'], ['e_dike_1', 'ne_0'], ['e_dike_0', 'ne_0'],
  ['C_e_gateS', 'ce_0'], ['ce_0', 'ce_1'], ['ce_1', 'ce_2'], ['ce_2', 'ce_3'], ['ce_3', 'E_w_gate'], ['E_w_gate', 'E'], ['E_w_gate', 'E_s'],
  ['ce_0', 'ne_0'], ['ne_0', 'ne_1'], ['ne_1', 'ne_2'], ['ne_2', 'ne_3'], ['ne_3', 'E_n_gate'], ['E_n_gate', 'E'], ['E_n_gate', 'E_n'], ['E', 'E_n'], ['E', 'E_e'], ['E', 'E_s'],
  ['E_base', 'E_gate_n'], ['E_base', 'E_gate_s'], ['E_base', 'E'], ['E_gate_n', 'E_base_n'], ['E_gate_s', 'E_base_s'], ['E_base_n', 'E_n'], ['E_base_s', 'E_s'], ['E_base_n', 'ne_out_3'], ['E_base_s', 'se_3'],
  ['C_w_gateS', 's_w'], ['s_w', 's_sw'], ['s_w', 'bridge_s_w'], ['s_sw', 'D_w'], ['s_sw', 'bridge_s_w'], ['bridge_s_w', 'bridge_s_e'], ['bridge_s_e', 'farm_s'], ['bridge_s_e', 'D_nw'], ['bridge_s_e', 'ce_0'],
  ['D_nw', 'D_w'], ['D_nw', 'D_n_gate'], ['D_w', 'D'], ['D_n_gate', 'D'], ['D_n_gate', 'D_n'], ['D', 'D_e'], ['D', 'D_s'], ['D_s', 'D_se'], ['D_s', 'D_sw'], ['D_sw', 'D_w'],
  ['D_e', 'se_0'], ['D_e', 'farm_s'], ['D_e', 'se_1'], ['D_se', 'se_0'], ['se_0', 'se_1'], ['se_1', 'se_2'], ['se_2', 'se_3'], ['se_3', 'se_4'], ['se_4', 'E_s'], ['se_3', 'E_base_s'],
  ['ne_1', 'ne_out_0'], ['ne_out_0', 'ne_out_1'], ['ne_out_1', 'ne_out_2'], ['ne_out_2', 'ne_out_3'], ['ne_out_3', 'E_base_n'], ['ne_out_2', 'E_n_gate'],
  ['farm_s', 'se_1'], ['farm_s', 'D_e'],
];
const NODES = RIDGE_NAV_DEF.map(([, x, z]) => ({ x, z }));
const NODE_ID: Record<string, number> = {};
RIDGE_NAV_DEF.forEach(([n], i) => { NODE_ID[n] = i; });
const EDGES: [number, number][] = RIDGE_NAV_EDGE_LABELS.map(([a, b]) => [NODE_ID[a], NODE_ID[b]]);
const idList = (labels: string[]) => labels.map((l) => NODE_ID[l]);

export const RIDGE_NAV_DEFS = RIDGE_NAV_DEF;
export const RIDGE_POINT_NODE = idList(['A', 'B', 'C_mid', 'D', 'E']);
export const RIDGE_ENTRY_LANES: number[][][] = [
  // A 西岸旧镇：北巷 / 镇口主路 / 南巷
  [idList(['A_gate_n', 'A_alley_n']), idList(['A', 'A_gate_s', 'A_gate_n', 'A_back_e']), idList(['A_gate_s', 'A_alley_s', 'A_back_e'])],
  // B 泵站：北检修沟 / 西门 / 果园反坡
  [idList(['B_gate_n', 'orchard_1', 'orchard_2']), idList(['B_w_gate', 'B_sw']), idList(['B_gate_e', 'B_ne', 'B_se', 'orchard_2'])],
  // C 双层渠桥：北堤 / 西桥头院 / 桥下涵洞 / 东桥头
  [idList(['C_w_gateN', 'C_e_gateN']), idList(['C_w_gateS', 'C_e_gateS', 'C_w_gateN', 'C_e_gateN']), idList(['canal_under_n', 'canal_under_s', 'under_e_n', 'under_e_s'])],
  // D 南岸货场：北/西 / 列车缺口 / 南货台
  [idList(['D_n_gate', 'D_nw', 'D_w']), idList(['D_w', 'D_n_gate']), idList(['D_s', 'D_se', 'D_sw'])],
  // E 东岸料场：北装卸坡 / 主门 / 南排水渠
  [idList(['E_n_gate', 'E_n']), idList(['E_w_gate', 'E_s']), idList(['E_s', 'se_4', 'E_base_n'])],
];
export const RIDGE_POINT_ENTRY = RIDGE_ENTRY_LANES.map((ls) => [...new Set(ls.flat())]);
/** 导航边清单（调试/自测用）：返回每条边的端点名与坐标，供浏览器内做碰撞净空审计 */
export function ridgeNavEdgeList(): { a: string; b: string; ax: number; az: number; bx: number; bz: number }[] {
  return EDGES.map(([ia, ib]) => ({ a: RIDGE_NAV_DEF[ia][0], b: RIDGE_NAV_DEF[ib][0], ax: NODES[ia].x, az: NODES[ia].z, bx: NODES[ib].x, bz: NODES[ib].z }));
}
export function ridgeNavNodeList(): { name: string; x: number; z: number }[] {
  return RIDGE_NAV_DEF.map(([name, x, z]) => ({ name, x, z }));
}

let NAV_VALID: boolean[] | null = null;
function edgeKey(a: number, b: number): string { return a < b ? `${a}:${b}` : `${b}:${a}`; }
export function ridgeNavValidity(): boolean[] | null { return NAV_VALID; }
export function ridgeEdgeKey(a: number, b: number): string { return edgeKey(a, b); }
export function ridgeNearestNav(x: number, z: number, maxD = 80): number {
  let best = -1, bd = maxD;
  for (let i = 0; i < NODES.length; i++) {
    const d = Math.hypot(NODES[i].x - x, NODES[i].z - z);
    if (d < bd) { bd = d; best = i; }
  }
  return best;
}
function findPathLegal(from: number, to: number, avoid?: Set<string>): number[] | null {
  const N = NODES.length;
  const dist = new Array<number>(N).fill(Infinity);
  const prev = new Array<number>(N).fill(-1);
  const used = new Array<boolean>(N).fill(false);
  dist[from] = 0;
  for (let it = 0; it < N; it++) {
    let u = -1, ud = Infinity;
    for (let i = 0; i < N; i++) if (!used[i] && dist[i] < ud) { ud = dist[i]; u = i; }
    if (u < 0) break;
    if (u === to) break;
    used[u] = true;
    for (let e = 0; e < EDGES.length; e++) {
      if (NAV_VALID && !NAV_VALID[e]) continue;
      if (avoid && avoid.has(edgeKey(EDGES[e][0], EDGES[e][1]))) continue;
      const [a, b] = EDGES[e];
      const v = a === u ? b : b === u ? a : -1;
      if (v < 0 || used[v]) continue;
      const w = Math.hypot(NODES[a].x - NODES[b].x, NODES[a].z - NODES[b].z);
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
    }
  }
  if (dist[to] === Infinity) return null;
  const path: number[] = [];
  for (let c = to; c >= 0; c = prev[c]) { path.push(c); if (c === from) break; }
  path.reverse();
  return path[0] === from ? path : null;
}
function nearestReachable(x: number, z: number, to: number, avoid?: Set<string>): number {
  const order = NODES.map((n, i) => ({ i, d: Math.hypot(n.x - x, n.z - z) })).sort((a, b) => a.d - b.d);
  for (const o of order) {
    if (o.d > 90) break;
    if (o.i === to && o.d > 6 && NODES.length > 1) continue;
    if (findPathLegal(o.i, to, avoid)) return o.i;
  }
  return -1;
}
export function ridgeGetPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>): { x: number; z: number }[] {
  const dest = RIDGE_POINT_NODE[pointIdx];
  if (dest === undefined) return [];
  const toPts = (ns: number[]) => ns.map((n) => ({ x: NODES[n].x, z: NODES[n].z }));
  if (entry !== undefined && entry !== dest) {
    const from = nearestReachable(x, z, entry, avoid);
    if (from < 0) return [];
    const a = findPathLegal(from, entry, avoid);
    if (!a) return [];
    const hit = a.indexOf(dest);
    if (hit >= 0) return toPts(a.slice(0, hit + 1));
    const b = findPathLegal(entry, dest, avoid);
    if (!b) return [];
    return toPts(a.concat(b.slice(1)));
  }
  const from = nearestReachable(x, z, dest, avoid);
  if (from < 0) return [];
  const nodes = findPathLegal(from, dest, avoid);
  return nodes ? toPts(nodes) : [];
}
export function ridgeMudSlow(x: number, z: number): number {
  // 引水渠底/铁路道砟略减速
  const cd = canalDist(x, z);
  const k = 1 - smoothstep(CANAL_HALF * 0.5, CANAL_HALF + 2, cd);
  const rail = Math.abs(z - railZ(x)) < 2.2 && x > -80 ? 0.9 : 1;
  return Math.min(lerp(1, 0.86, k), rail);
}

/* ---------------- 建 World ---------------- */
interface Inst { kind: 'box' | 'cyl' | 'cone'; x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number; rotY?: number; shadow?: boolean; }
type NavInvalid = { edge: string; reason: string };

export class RidgeWorld {
  scene: THREE.Scene;
  colliders: Collider[] = [];
  rayExtra: Collider[] = [];
  mapRects: MapRect[] = [];
  coverPoints: CoverPoint[] = [];
  explosives: ExplosiveDef[] = [];
  private insts: Inst[] = [];
  private cloudDefs: { x: number; y: number; z: number; speed: number }[] = [];
  private cloudMesh: THREE.InstancedMesh | null = null;
  private pointVisuals: { pole: THREE.Mesh; flag: THREE.Mesh; ring: THREE.Mesh; flagMat: THREE.MeshLambertMaterial; ringMat: THREE.MeshBasicMaterial }[] = [];
  private cloudsHidden = false;
  private navInvalid: NavInvalid[] = [];
  private treeCount = 0;
  private rockCount = 0;
  private staticTris = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.validateNav();
    this.buildTerrainMesh();
    this.buildCanal();
    this.buildRail();
    this.buildRoads();
    this.buildBridge();
    this.buildTownA();
    this.buildPumpB();
    this.buildFreightD();
    this.buildYardE();
    this.buildBases();
    this.buildCoverAndLandmarks();
    this.buildVegetation();
    this.buildClouds();
    this.buildPointVisuals();
    this.buildCoverPoints();
    this.finalizeInstances();
  }

  private addBox(x: number, z: number, baseY: number, w: number, h: number, d: number, color: number, opts: { rotY?: number; collide?: boolean; cover?: 'high' | 'low'; shadow?: boolean; rect?: boolean } = {}): void {
    this.insts.push({ kind: 'box', x, y: baseY + h / 2, z, sx: w, sy: h, sz: d, color, rotY: opts.rotY ?? 0, shadow: opts.shadow ?? true });
    if (opts.collide !== false) {
      const hw = Math.abs(Math.cos(opts.rotY ?? 0)) * w / 2 + Math.abs(Math.sin(opts.rotY ?? 0)) * d / 2;
      const hd = Math.abs(Math.sin(opts.rotY ?? 0)) * w / 2 + Math.abs(Math.cos(opts.rotY ?? 0)) * d / 2;
      this.colliders.push({ kind: 'box', minX: x - hw, maxX: x + hw, maxZ: z + hd, minZ: z - hd, x, z, r: Math.max(hw, hd), minY: baseY, maxY: baseY + h, cover: opts.cover });
      if (opts.rect !== false && Math.max(w, d) >= 3) this.mapRects.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }
  }
  private addCyl(x: number, z: number, baseY: number, r: number, h: number, color: number, opts: { collide?: boolean; cover?: 'high' | 'low' } = {}): void {
    this.insts.push({ kind: 'cyl', x, y: baseY + h / 2, z, sx: r * 2, sy: h, sz: r * 2, color });
    if (opts.collide !== false) this.colliders.push({ kind: 'cyl', x, z, r, minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, minY: baseY, maxY: baseY + h, cover: opts.cover });
  }
  private addCone(x: number, z: number, baseY: number, r: number, h: number, color: number): void {
    this.insts.push({ kind: 'cone', x, y: baseY + h / 2, z, sx: r * 2, sy: h, sz: r * 2, color });
  }
  private sandbag(x: number, z: number, y: number, len: number, alongX = true): void {
    if (alongX) this.addBox(x, z, y, len, 0.85, 0.9, COLORS.sandbag, { cover: 'low' });
    else this.addBox(x, z, y, 0.9, 0.85, len, COLORS.sandbag, { cover: 'low' });
  }
  private crate(x: number, z: number, y: number, s = 1.2, color: number = COLORS.wood): void {
    this.addBox(x, z, y, s, s, s, color, { cover: 'low' });
  }
  private container(x: number, z: number, y: number, color: number, rotY = 0): void {
    this.addBox(x, z, y, 6.0, 2.5, 2.4, color, { rotY, cover: 'high' });
  }
  private hut(x: number, z: number, y: number, w: number, d: number, color: number, roof: number, h = 3.0): void {
    // 玩具屋外观是实心块：碰撞体也用整块（避免 AI 被同伴挤进薄墙/门洞后困在屋内；同时作为高掩体）
    this.addBox(x, z, y, w, h, d, color, { collide: false });
    this.addBox(x, z, y + h, w + 0.5, 0.35, d + 0.5, roof, { collide: false });
    const hw = w / 2, hd = d / 2;
    this.colliders.push({ kind: 'box', minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd, x, z, r: Math.max(hw, hd), minY: y, maxY: y + h, cover: 'high' });
    this.mapRects.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
  }
  private wall(x: number, z: number, y: number, len: number, alongX: boolean, color: number = COLORS.concrete, h = 2.2): void {
    if (alongX) this.addBox(x, z, y, len, h, 0.5, color, { collide: true, rect: false });
    else this.addBox(x, z, y, 0.5, h, len, color, { collide: true, rect: false });
  }
  private explosive(x: number, z: number, y: number, color: number = COLORS.red): void {
    const r = 0.45;
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.15, 10), new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, y + 0.58, z);
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.explosives.push({ x, z, y: y + 0.58, radius: 5.5, alive: true, mesh });
  }

  private validateNav(): void {
    const valid = new Array<boolean>(EDGES.length).fill(true);
    const inv: NavInvalid[] = [];
    for (let i = 0; i < EDGES.length; i++) {
      const [a, b] = EDGES[i];
      const ax = NODES[a].x, az = NODES[a].z, bx = NODES[b].x, bz = NODES[b].z;
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(2, Math.ceil(len / 0.8));
      const onDeck = Math.abs(az) < 4.6 && Math.abs(bz) < 4.6 && Math.abs(ax) <= 16 && Math.abs(bx) <= 16;
      const yAt = (x: number, z: number) => (onDeck ? 5.0 : ridgeGround(x, z));
      let prevY = yAt(ax, az);
      let reason = '';
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = lerp(ax, bx, t), z = lerp(az, bz, t);
        const y = yAt(x, z);
        if (!ridgeInBounds(x, z, 1.0)) { reason = 'out@' + Math.round(x) + ',' + Math.round(z); break; }
        if (s > 0 && Math.abs(y - prevY) / (len / steps) > 2.6) { reason = 'steep@' + Math.round(x) + ',' + Math.round(z); break; }
        prevY = y;
      }
      if (reason) { valid[i] = false; inv.push({ edge: `${RIDGE_NAV_DEF[a][0]}-${RIDGE_NAV_DEF[b][0]}`, reason }); }
    }
    NAV_VALID = valid;
    this.navInvalid = inv;
  }

  /* ---------- 网格构建 ---------- */
  private buildTerrainMesh(): void {
    const x0 = RIDGE_BOUNDS.minX, x1 = RIDGE_BOUNDS.maxX, z0 = RIDGE_BOUNDS.minZ, z1 = RIDGE_BOUNDS.maxZ;
    const nx = 126, nz = 82;
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i) + (x0 + x1) / 2;
      const z = pos.getZ(i) + (z0 + z1) / 2;
      const y = ridgeTerrain(x, z);
      pos.setXYZ(i, x, y, z);
      const cd = canalDist(x, z);
      const rz = Math.abs(z - railZ(x));
      let hex: number = COLORS.grass;
      if (cd < 9.5) hex = cd < 6.6 ? 0x7c7466 : 0x9d9278;
      else if (y > 10) hex = 0x8aa35c;
      else if (y < -1.8) hex = 0x7f8c6a;
      else if (rz < 3.2 && x > -85) hex = 0x8a8278;
      else if (y > 6.5) hex = 0x7db85c;
      else if (x > 85 && z > 45) hex = 0x86b95a;
      c.setHex(hex);
      const shade = 0.92 + 0.08 * ((Math.sin(x * 0.13) + Math.cos(z * 0.11)) * 0.5 + 0.5);
      col[i * 3] = c.r * shade; col[i * 3 + 1] = c.g * shade; col[i * 3 + 2] = c.b * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    mesh.receiveShadow = true;
    mesh.castShadow = false;
    this.scene.add(mesh);
  }
  private buildCanal(): void {
    // 水面：沿渠中心折线带状
    const pts: THREE.Vector3[] = [];
    const idx: number[] = [];
    let n = 0;
    for (let z = -150; z <= 158; z += 4) {
      const cx = canalCenterX(z);
      const y = -1.9;
      if (Math.abs(z) < 5.2) { // 桥下留空，仍保留暗渠水
        pts.push(new THREE.Vector3(cx - 4.6, y, z), new THREE.Vector3(cx + 4.6, y, z));
        pts.push(new THREE.Vector3(cx - 4.6, y, z + 4), new THREE.Vector3(cx + 4.6, y, z + 4));
      } else {
        pts.push(new THREE.Vector3(cx - 4.6, y, z), new THREE.Vector3(cx + 4.6, y, z));
        const zn = z + 4;
        const cx2 = canalCenterX(zn);
        pts.push(new THREE.Vector3(cx2 - 4.6, y, zn), new THREE.Vector3(cx2 + 4.6, y, zn));
        idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
        n += 4;
      }
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const water = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x49b6e8, transparent: true, opacity: 0.82 }));
    water.receiveShadow = true;
    this.scene.add(water);
    // 渠岸石砌挡墙（矮条）+ 检修沟台阶
    for (let z = -140; z <= 148; z += 14) {
      if (Math.abs(z) < 10) continue;
      const cx = canalCenterX(z);
      for (const s of [-1, 1]) {
        const y = ridgeTerrain(cx + s * 8.5, z);
        this.addBox(cx + s * 8.2, z, y - 0.2, 0.6, 1.4, 6.5, COLORS.concreteDark, { collide: false });
      }
    }
  }
  private buildRail(): void {
    // 南侧废弃货运支线：钢轨 + 枕木 + 信号杆
    for (let x = -78; x <= 232; x += 3.2) {
      const z = railZ(x);
      const y = ridgeTerrain(x, z);
      this.addBox(x, z, y + 0.02, 0.25, 0.12, 3.0, 0x5f4a38, { collide: false, shadow: false });
      if (Math.round(x / 3.2) % 2 === 0) {
        for (const off of [-1.25, 1.25]) this.addBox(x, z + off, y + 0.1, 4.0, 0.1, 0.16, 0x70757d, { collide: false, shadow: false });
      }
    }
    for (let x = -48; x <= 220; x += 56) {
      const z = railZ(x) - 4.2, y = ridgeTerrain(x, z);
      this.addBox(x, z, y, 0.25, 4.8, 0.25, COLORS.metalDark, { collide: false });
      this.addBox(x, z, y + 4.4, 1.6, 0.7, 0.2, 0x30353c, { collide: false });
    }
  }
  private buildRoads(): void {
    // 平滑贴地道路条：沿折线采样生成三角带，颜色区分主路/土路
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    let base = 0;
    const c = new THREE.Color();
    for (const road of RIDGE_ROADS) {
      const smooth = sampleSmoothRidge(road.pts, 4);
      for (let i = 0; i < smooth.length; i++) {
        const p = smooth[i];
        const q = smooth[Math.min(smooth.length - 1, i + 1)];
        const o = smooth[Math.max(0, i - 1)];
        const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1;
        const nx = -dz / l, nz = dx / l;
        const hw = road.width / 2;
        for (const s of [-1, 1]) {
          const x = p.x + nx * hw * s, z = p.z + nz * hw * s;
          pos.push(x, ridgeGround(x, z) + 0.05, z);
          c.setHex(road.color ?? 0xc9a36b);
          col.push(c.r, c.g, c.b);
        }
        if (i < smooth.length - 1) {
          const a = base + i * 2;
          idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      base += smooth.length * 2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }
  private buildBridge(): void {
    const deckY = 5.0;
    // 上层公路桥面（红桥地标）
    this.addBox(0, 0, deckY, 30, 0.55, 8.6, 0xb84a3a, { collide: false });
    for (const s of [-1, 1]) {
      this.colliders.push({ kind: 'box', minX: -15, maxX: 15, minZ: s > 0 ? 4.1 : -4.6, maxZ: s > 0 ? 4.6 : -4.1, x: 0, z: s * 4.3, r: 4.6, minY: deckY + 0.3, maxY: deckY + 1.25, cover: 'low' });
    }
    for (const s of [-1, 1]) {
      this.addBox(0, s * 4.0, deckY + 0.55, 31, 0.85, 0.35, 0xb03a34, { collide: false });
      // 桁架立柱
      for (let x = -14; x <= 14; x += 4.2) this.addBox(x, s * 4.0, deckY + 0.9, 0.25, 1.5, 0.25, 0x7f2d26, { collide: false });
    }
    // 桥墩 + 下层检修栈道
    for (const x of [-10, 10]) for (const s of [-1, 1]) {
      this.addBox(x, s * 3.4, -2.7, 1.6, 7.3, 1.6, COLORS.concreteDark, { collide: false });
    }
    this.addBox(0, 0, -2.8, 28, 0.25, 2.2, 0x8d8a80, { collide: false });
    // 上下转换：桥头台阶/坡道（碰撞体不挡台阶，由 support 桥面厚度承载）
    for (const s of [-1, 1]) {
      this.addBox(s * 16.0, 0, 1.0, 3.4, 4.0, 7.4, COLORS.concrete, { collide: false });
    }
    // 北/南检修栈桥
    for (const b of RIDGE_BRIDGES.slice(1)) {
      this.addBox(b.x, b.z, b.deckY, 3.0, 0.35, 24, COLORS.woodDark, { collide: false });
      for (const s of [-1, 1]) this.addBox(b.x, b.z + s * 10, -2.7, 0.5, 3.4, 0.5, COLORS.woodDark, { collide: false });
    }
    // 桥头值守院（C 点）：西岸小楼 + 院墙 + 两个门洞
    const y = ridgeTerrain(-20, 0);
    this.hut(-29, -7, y, 6.0, 5.0, COLORS.brick, COLORS.roofRed, 3.0);
    this.wall(-20, -10.1, y, 6.6, true, COLORS.concreteDark);
    this.wall(-20, 10.1, y, 6.6, true, COLORS.concreteDark);
    this.sandbag(-28, 3.5, ridgeTerrain(-28, 3.5), 3.6, false);
    this.sandbag(27, -4, ridgeTerrain(27, -4), 3.4, true);
    // 桥头掩体箱
    this.crate(-27, 6.2, y, 1.2);
    this.crate(-22, -6, y, 1.2, COLORS.containerTeal);
  }
  private buildTownA(): void {
    // 西岸旧镇：四栋屋沿巷口退让布置，主路/南北巷/东后巷保持净空
    this.hut(-157, 20, ridgeTerrain(-157, 20), 8.4, 6.4, COLORS.brick, COLORS.roofRed);
    this.hut(-164, 37, ridgeTerrain(-164, 37), 6.8, 5.4, 0xd6c4a4, COLORS.roofBlue);
    this.hut(-131, 29.5, ridgeTerrain(-131, 29.5), 6.4, 5.4, 0xd6c4a4, COLORS.roofRed);
    this.hut(-122, 33, ridgeTerrain(-122, 33), 6.0, 5.0, COLORS.warehouseWood, COLORS.roofWhite);
    // 车棚（南线）
    this.addBox(-136, 45, ridgeTerrain(-136, 45) + 0.05, 8.0, 0.3, 5.0, COLORS.metal, { collide: false });
    for (const [dx, dz] of [[-3.6, -2.1], [3.6, -2.1], [-3.6, 2.1], [3.6, 2.1]]) {
      const gy = ridgeTerrain(-136 + dx, 45 + dz);
      this.addBox(-136 + dx, 45 + dz, gy + 1.35, 0.25, 2.7, 0.25, COLORS.woodDark, { collide: false });
    }
    this.crate(-137, 45.5, ridgeTerrain(-137, 45.5), 1.3, COLORS.wood);
    // 西侧院墙（退到主路北侧，不切断 W_base→A 主路）
    this.wall(-168, 22, ridgeTerrain(-168, 22), 8.0, true, 0xbfa27a);
    // 镇口与主街掩体
    this.sandbag(-150, 36, ridgeTerrain(-150, 36), 3.8, false);
    this.sandbag(-148, 40, ridgeTerrain(-148, 40), 3.2, false);
    this.crate(-139, 18, ridgeTerrain(-139, 18), 1.2, COLORS.containerTeal);
  }
  private buildPumpB(): void {
    // B 泵站：泵房退到西侧，旗点(-46,-80)周围留出集合空地
    this.hut(-59, -80, ridgeTerrain(-59, -80), 9.4, 6.4, COLORS.concrete, COLORS.roofBlue, 3.4);
    this.addBox(-41, -86, ridgeTerrain(-41, -86), 1.2, 2.4, 5.8, COLORS.metalDark, { collide: false });
    for (const dz of [-1.8, 0, 1.8]) this.addCyl(-41, -86 + dz, ridgeTerrain(-41, -86), 0.45, 3.6, COLORS.metal);
    this.addCyl(-43, -70, ridgeTerrain(-43, -70), 2.0, 4.4, 0xcfd6dc);
    this.addCyl(-50, -70, ridgeTerrain(-50, -70), 1.6, 3.4, 0xd8b64a);
    this.wall(-46, -93, ridgeTerrain(-46, -93), 4.0, true, COLORS.concrete, 2.0);
    this.sandbag(-55, -78, ridgeTerrain(-55, -78), 3.4, false);
    this.sandbag(-39, -79, ridgeTerrain(-39, -79), 3.2, false);
    this.crate(-50, -74, ridgeTerrain(-50, -74), 1.25, COLORS.containerTeal);
    this.crate(-42, -76, ridgeTerrain(-42, -76), 1.1, COLORS.wood);
    this.explosive(-37, -86, ridgeTerrain(-37, -86));
    this.explosive(-53, -70, ridgeTerrain(-53, -70));
    // 检修沟（视觉）
    for (let i = 0; i < RIDGE_TRENCHES[1].pts.length - 1; i++) {
      const [ax, az] = RIDGE_TRENCHES[1].pts[i], [bx, bz] = RIDGE_TRENCHES[1].pts[i + 1];
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, len = Math.hypot(bx - ax, bz - az);
      this.addBox(mx, mz, ridgeTerrain(mx, mz) - 0.35, len, 0.7, 2.2, 0x8b806b, { collide: false, rotY: Math.atan2(bz - az, bx - ax) });
    }
  }
  private buildFreightD(): void {
    // D 南岸货场：仓库、站台、货车厢、列车缺口（居中可穿）
    this.hut(50, 79, ridgeTerrain(50, 79), 10.0, 6.8, COLORS.warehouseWood, COLORS.roofRed, 3.6);
    this.hut(35, 93, ridgeTerrain(35, 93), 7.0, 5.4, COLORS.brick, COLORS.roofWhite, 3.2);
    this.addBox(43, 86.5, ridgeTerrain(43, 86.5), 18, 0.8, 2.6, COLORS.concrete, { collide: false });
    // 车厢：两节在南侧，留出缺口
    this.addBox(28, 90.5, ridgeTerrain(28, 90.5), 8.0, 2.6, 2.5, 0x3b74d6, { collide: true, cover: 'high' });
    this.addBox(62, 88.0, ridgeTerrain(62, 88), 8.0, 2.6, 2.5, 0xcf5a4c, { collide: true, cover: 'high' });
    this.container(52, 93, ridgeTerrain(52, 93), COLORS.containerTeal, 0.08);
    this.crate(40, 78, ridgeTerrain(40, 78), 1.3);
    this.crate(47, 88, ridgeTerrain(47, 88), 1.2);
    this.sandbag(36, 82, ridgeTerrain(36, 82), 3.4, true);
    this.explosive(58, 82, ridgeTerrain(58, 82));
    this.explosive(30, 86, ridgeTerrain(30, 86));
  }
  private buildYardE(): void {
    // E 东岸料场：仓库/小楼退到旗点外圈，龙门吊保留为中心地标
    this.hut(160, -16, ridgeTerrain(160, -16), 9.5, 7.0, COLORS.concrete, COLORS.roofBlue, 3.8);
    this.hut(127, -36, ridgeTerrain(127, -36), 7.0, 5.4, COLORS.warehouseWood, COLORS.roofRed, 3.2);
    this.container(148, -42, ridgeTerrain(148, -42), COLORS.containerBlue, 0);
    this.container(170, -30, ridgeTerrain(170, -30), COLORS.containerRed, 0.05);
    this.container(140, -5, ridgeTerrain(140, -5), COLORS.containerTeal, -0.04);
    // 黄色龙门吊
    const gy = ridgeTerrain(146, -24);
    for (const [dx, dz] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) this.addBox(146 + dx, -24 + dz, ridgeTerrain(146 + dx, -24 + dz), 0.55, 9.0, 0.55, COLORS.yellow, { collide: true, rect: false });
    this.addBox(146, -24, gy + 9.0, 14.5, 0.7, 10.0, COLORS.yellow, { collide: false });
    this.sandbag(154, -8, ridgeTerrain(154, -8), 3.4, false);
    this.sandbag(164, -34, ridgeTerrain(164, -34), 3.2, false);
    this.crate(149, -17, ridgeTerrain(149, -17), 1.2, COLORS.wood);
    this.explosive(160, -28, ridgeTerrain(160, -28));
    this.explosive(142, -10, ridgeTerrain(142, -10));
  }
  private buildBases(): void {
    // 西/东后方基地：后墙在最里侧、侧墙半封，前方与南北均留出口
    for (const [sx, bx, bz] of [[-1, -226, 35], [1, 230, -35]] as [number, number, number][]) {
      const y = ridgeTerrain(bx, bz);
      this.addBox(bx, bz, y + 0.05, 14, 0.2, 11, 0x9aa3ad, { collide: false });
      this.wall(bx + sx * 8, bz, y, 12, false, COLORS.concrete);
      this.wall(bx + sx * 4, bz - 6, y, 9.0, true, COLORS.concrete);
      this.wall(bx + sx * 4, bz + 6, y, 9.0, true, COLORS.concrete);
      for (const dz of [-3.0, 0.4, 3.4]) this.container(bx + sx * 2.5, bz + dz, y, dz < -1 ? COLORS.containerBlue : dz > 2 ? COLORS.containerTeal : COLORS.containerRed, Math.PI / 2);
      this.crate(bx - sx * 4, bz + 4.6, y, 1.2, COLORS.wood);
    }
  }
  private buildCoverAndLandmarks(): void {
    // 西镇水塔（远景定位）、道路掩体、土丘顶沙袋
    const ty = ridgeTerrain(RIDGE_TOWER.x, RIDGE_TOWER.z);
    for (const [dx, dz] of [[-2.2, -2.2], [2.2, -2.2], [-2.2, 2.2], [2.2, 2.2]]) this.addBox(RIDGE_TOWER.x + dx, RIDGE_TOWER.z + dz, ty, 0.45, 13, 0.45, 0x8a6a48, { collide: true, rect: false });
    this.addCyl(RIDGE_TOWER.x, RIDGE_TOWER.z, ty + 12, 3.4, 5.2, 0xdfe7ee);
    this.addCone(RIDGE_TOWER.x, RIDGE_TOWER.z, ty + 17.2, 3.7, 2.8, COLORS.roofRed);
    // 桥西/桥东掩体带
    for (const [x, z] of [[-34, -12], [-34, 12], [34, -12], [34, 12], [-60, 6], [62, 4], [-88, -48], [-90, 52], [96, -52], [96, 56]]) {
      const y = ridgeTerrain(x, z);
      if (Math.abs(x) > 70 && z % 10 === 0) this.crate(x, z, y, 1.2, COLORS.containerTeal);
      else this.sandbag(x, z, y, 3.4, Math.abs(z) > 20);
    }
    for (const m of RIDGE_MOUNDS) {
      const y = ridgeTerrain(m.x, m.z);
      this.sandbag(m.x - 2.5, m.z, y, 3.2, true);
      this.sandbag(m.x + 2.5, m.z + 1.5, y, 3.0, true);
    }
  }
  private buildVegetation(): void {
    // 果园（B 后）/东西林带：树干+树冠用实例化
    const trees: { x: number; z: number; s: number }[] = [];
    const addTree = (x: number, z: number, s = 1) => {
      if (!ridgeInBounds(x, z, 3) || canalDist(x, z) < 12) return;
      trees.push({ x, z, s });
    };
    // 山后果园：B 北侧规则+抖动
    for (let gx = -24; gx <= 18; gx += 7) for (let gz = -136; gz <= -104; gz += 7) {
      addTree(gx + Math.sin(gx * 1.7 + gz) * 1.8, gz + Math.cos(gz * 1.3) * 1.8, 0.95);
    }
    // 西/东/南林带
    for (let i = 0; i < 130; i++) {
      const a = (i * 2.399) % 1, b = ((i * 0.618) % 1);
      const x = lerp(-235, 238, a), z = lerp(-145, 150, b);
      if (Math.hypot(x + 145, z - 25) < 26 || Math.hypot(x + 46, z + 80) < 24 || Math.hypot(x - 43, z - 84) < 26 || Math.hypot(x - 145, z + 23) < 26 || Math.hypot(x, z) < 26) continue;
      if (distToRidgeRoad(x, z) < 5) continue;
      addTree(x, z, 0.9 + (i % 5) * 0.08);
    }
    const trunkGeo = new THREE.CylinderGeometry(0.17, 0.24, 1.8, 5);
    const leafGeo = new THREE.ConeGeometry(1.45, 3.6, 6);
    const trunkMat = new THREE.MeshLambertMaterial({ color: COLORS.treeTrunk });
    const leafMat = new THREE.MeshLambertMaterial({ color: COLORS.treeLeaf });
    const tMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
    const lMesh = new THREE.InstancedMesh(leafGeo, leafMat, trees.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
    trees.forEach((t, i) => {
      const y = ridgeTerrain(t.x, t.z);
      p.set(t.x, y + 0.9 * t.s, t.z); sc.set(t.s, t.s, t.s); q.identity(); m4.compose(p, q, sc); tMesh.setMatrixAt(i, m4);
      p.set(t.x, y + 3.2 * t.s, t.z); sc.set(t.s, t.s, t.s); m4.compose(p, q, sc); lMesh.setMatrixAt(i, m4);
      col.setHex(i % 3 === 0 ? COLORS.treeLeaf2 : COLORS.treeLeaf); lMesh.setColorAt(i, col);
    });
    tMesh.castShadow = true; lMesh.castShadow = true;
    tMesh.instanceMatrix.needsUpdate = true; lMesh.instanceMatrix.needsUpdate = true;
    if (lMesh.instanceColor) lMesh.instanceColor.needsUpdate = true;
    this.scene.add(tMesh, lMesh);
    this.treeCount = trees.length;
  }
  private buildClouds(): void {
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, transparent: true, opacity: 0.88 });
    for (let i = 0; i < 10; i++) {
      this.cloudDefs.push({ x: lerp(-230, 230, (i * 0.37) % 1), z: lerp(-140, 140, (i * 0.71) % 1), y: 92 + (i % 3) * 16, speed: 1.8 + (i % 4) * 0.5 });
    }
    const mesh = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 8, 6), mat, this.cloudDefs.length * 4);
    mesh.frustumCulled = false;
    this.cloudMesh = mesh;
    this.scene.add(mesh);
    this.syncClouds();
  }
  private syncClouds(): void {
    if (!this.cloudMesh) return;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3();
    for (let i = 0; i < this.cloudDefs.length; i++) {
      const c = this.cloudDefs[i];
      for (let k = 0; k < 4; k++) {
        const r = 9 + ((i + k) % 4) * 3.2;
        p.set(c.x + k * 9 - 12, c.y + (k % 2) * 2.2, c.z + ((k * 4) % 7));
        sc.set(r, r * 0.55, r);
        m4.compose(p, q, sc);
        this.cloudMesh.setMatrixAt(i * 4 + k, m4);
      }
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;
  }
  private buildPointVisuals(): void {
    for (const p of RIDGE_POINTS) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 7.2, 6), new THREE.MeshLambertMaterial({ color: 0xe6e8ea }));
      pole.position.set(p.x, p.y + 3.6, p.z);
      pole.castShadow = true;
      this.scene.add(pole);
      const flagMat = new THREE.MeshLambertMaterial({ color: COLORS.neutralFlag, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.5), flagMat);
      flag.position.set(p.x + 1.35, p.y + 6.2, p.z);
      this.scene.add(flag);
      const ringMat = new THREE.MeshBasicMaterial({ color: COLORS.ringNeutral, transparent: true, opacity: 0.55, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(9.1, 10.0, 36), ringMat);
      ring.rotation.x = -Math.PI / 2;
      ring.position.set(p.x, ridgeGround(p.x, p.z) + 0.12, p.z);
      if (p.id === 'C') ring.position.y = 5.12; // C 占领环铺在上层桥面
      this.scene.add(ring);
      this.pointVisuals.push({ pole, flag, ring, flagMat, ringMat });
    }
  }
  private buildCoverPoints(): void {
    // 沿主要掩体外法向生成掩护点
    for (const c of this.colliders) {
      if (!c.cover) continue;
      const cx = c.kind === 'box' ? (c.minX + c.maxX) / 2 : c.x;
      const cz = c.kind === 'box' ? (c.minZ + c.maxZ) / 2 : c.z;
      const rx = c.kind === 'box' ? (c.maxX - c.minX) / 2 + 1.0 : c.r + 0.95;
      const rz = c.kind === 'box' ? (c.maxZ - c.minZ) / 2 + 1.0 : c.r + 0.95;
      for (const s of [-1, 1]) {
        const px = c.kind === 'box' ? cx + s * rx : cx + s * rx; const pz = cz;
        if (!ridgeInBounds(px, pz, 1)) continue;
        this.coverPoints.push({ x: px, y: ridgeGround(px, pz), z: pz, stance: c.cover === 'low' ? 0 : 1, coverIdx: -1, nx: s, nz: 0 });
        const px2 = cx, pz2 = cz + s * rz;
        if (ridgeInBounds(px2, pz2, 1)) this.coverPoints.push({ x: px2, y: ridgeGround(px2, pz2), z: pz2, stance: c.cover === 'low' ? 0 : 1, coverIdx: -1, nx: 0, nz: s });
      }
    }
  }
  /** 将累积的 Instanced 几何一次性合批输出（按 box/cyl/cone 3 个 draw call） */
  finalizeInstances(): void {
    if (this.insts.length === 0) return;
    for (const kind of ['box', 'cyl', 'cone'] as const) {
      const list = this.insts.filter((i) => i.kind === kind);
      if (!list.length) continue;
      const geo = kind === 'box' ? new THREE.BoxGeometry(1, 1, 1) : kind === 'cyl' ? new THREE.CylinderGeometry(0.5, 0.5, 1, 8) : new THREE.ConeGeometry(0.5, 1, 7);
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
      list.forEach((it, i) => {
        p.set(it.x, it.y, it.z); e.set(0, it.rotY ?? 0, 0); q.setFromEuler(e); sc.set(it.sx, it.sy, it.sz);
        m4.compose(p, q, sc); mesh.setMatrixAt(i, m4); col.setHex(it.color); mesh.setColorAt(i, col);
      });
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.scene.add(mesh);
      this.staticTris += list.length * (kind === 'box' ? 12 : kind === 'cyl' ? 32 : 28);
    }
    this.insts.length = 0;
  }

  /* ---------- 运行时接口 ---------- */
  ground(x: number, z: number): number { return ridgeGround(x, z); }
  support(x: number, z: number, feetY: number): number {
    let g = ridgeGround(x, z);
    // 双层渠桥：只有脚在桥面高度附近才踩上层桥面（桥下可自由穿行）
    const deck = ridgeBridgeSurface(x, z);
    if (deck !== null && feetY > 4.0 && deck > g) g = deck;
    for (const c of this.colliders) {
      if (c.maxY <= g + 0.02 || c.maxY > feetY + 0.45) continue;
      let inside = false;
      if (c.kind === 'box') inside = x >= c.minX - 0.12 && x <= c.maxX + 0.12 && z >= c.minZ - 0.12 && z <= c.maxZ + 0.12;
      else { const dx = x - c.x, dz = z - c.z, rr = c.r + 0.12; inside = dx * dx + dz * dz <= rr * rr; }
      if (inside) g = c.maxY;
    }
    return g;
  }
  resolveCircle(pos: THREE.Vector3, vel: THREE.Vector3, radius: number): void {
    const clamped = ridgeClampToPoly(pos.x, pos.z, radius + 0.2);
    if (clamped.moved) {
      const nx = clamped.x - pos.x, nz = clamped.z - pos.z, l = Math.hypot(nx, nz) || 1;
      pos.x = clamped.x; pos.z = clamped.z;
      const vn = vel.x * (nx / l) + vel.z * (nz / l);
      if (vn < 0) { vel.x -= vn * (nx / l); vel.z -= vn * (nz / l); }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.colliders) {
        if (pos.y + 1.55 < c.minY || pos.y + 0.45 > c.maxY) continue;
        if (c.kind === 'box') {
          const nx = clamp(pos.x, c.minX, c.maxX), nz = clamp(pos.z, c.minZ, c.maxZ);
          const dx = pos.x - nx, dz = pos.z - nz, d2 = dx * dx + dz * dz;
          if (d2 >= radius * radius) continue;
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2), ux = dx / d, uz = dz / d, push = radius - d + 0.001;
            pos.x += ux * push; pos.z += uz * push;
            const vn = vel.x * ux + vel.z * uz;
            if (vn < 0) { vel.x -= vn * ux; vel.z -= vn * uz; }
          } else {
            const pl = pos.x - c.minX, pr = c.maxX - pos.x, pb = pos.z - c.minZ, pf = c.maxZ - pos.z;
            const m = Math.min(pl, pr, pb, pf);
            if (m === pl) pos.x = c.minX - radius - 0.001; else if (m === pr) pos.x = c.maxX + radius + 0.001;
            else if (m === pb) pos.z = c.minZ - radius - 0.001; else pos.z = c.maxZ + radius + 0.001;
          }
        } else {
          const dx = pos.x - c.x, dz = pos.z - c.z, rr = c.r + radius, d2 = dx * dx + dz * dz;
          if (d2 >= rr * rr) continue;
          const d = Math.sqrt(d2) || 1e-4, ux = dx / d, uz = dz / d, push = rr - d + 0.001;
          pos.x += ux * push; pos.z += uz * push;
          const vn = vel.x * ux + vel.z * uz;
          if (vn < 0) { vel.x -= vn * ux; vel.z -= vn * uz; }
        }
      }
    }
  }
  isBlocked(x: number, z: number, r: number, feetY: number): boolean {
    for (const c of this.colliders) {
      if (feetY + 1.55 < c.minY || feetY + 0.45 > c.maxY) continue;
      if (c.kind === 'box') {
        if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true;
      } else {
        const dx = x - c.x, dz = z - c.z, rr = c.r + r;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
    }
    return false;
  }
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): RayHit | null {
    let best: RayHit | null = null, bestT = maxDist;
    for (const c of this.colliders) {
      const h = rayCollider(origin, dir, c, bestT);
      if (h && h.t < bestT) { bestT = h.t; best = c.cover ? { ...h, cover: c.cover } : h; }
    }
    // 桥面/地形射线：步进采样
    const step = 1.1;
    let prevT = 0;
    for (let t = step; t <= bestT + step; t += step) {
      const tt = Math.min(t, bestT);
      const x = origin.x + dir.x * tt, y = origin.y + dir.y * tt, z = origin.z + dir.z * tt;
      const g = ridgeGround(x, z);
      if (y <= g) {
        const nx = origin.x + dir.x * prevT, ny = origin.y + dir.y * prevT, nz = origin.z + dir.z * prevT;
        if (ny > ridgeGround(nx, nz) || tt === step) {
          if (tt < bestT) { bestT = tt; best = { t: tt, nx: 0, ny: 1, nz: 0 }; }
          break;
        }
      }
      prevT = tt;
      if (tt >= bestT) break;
    }
    return best;
  }
  blockedLOS(from: THREE.Vector3, to: THREE.Vector3): boolean {
    const dx = to.x - from.x, dy = to.y - from.y, dz = to.z - from.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.01) return false;
    const dir = new THREE.Vector3(dx / dist, dy / dist, dz / dist);
    const hit = this.raycast(from, dir, dist - 0.5);
    return hit !== null && hit.t < dist - 0.5;
  }
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>): { x: number; z: number }[] {
    return ridgeGetPathToPoint(x, z, pointIdx, entry, avoid);
  }
  mudSlow(x: number, z: number): number { return ridgeMudSlow(x, z); }
  setCloudsHidden(v: boolean): void {
    this.cloudsHidden = v;
    if (this.cloudMesh) this.cloudMesh.visible = !v;
  }
  update(time: number, dt = 0.016): void {
    if (this.cloudDefs.length) {
      let moved = false;
      for (const c of this.cloudDefs) {
        c.x += c.speed * dt;
        if (c.x > 280) { c.x = -280; }
        moved = true;
      }
      if (moved && this.cloudMesh && this.cloudMesh.visible) this.syncClouds();
    }
    for (let i = 0; i < this.pointVisuals.length; i++) {
      const pv = this.pointVisuals[i];
      pv.flag.rotation.y = Math.sin(time * 1.8 + i) * 0.25;
      const ringY = i === 2 ? 5.12 : ridgeGround(pv.ring.position.x, pv.ring.position.z) + 0.12;
      pv.ring.position.y = ringY;
    }
  }
  setPointVisual(index: number, control: number, capTeam: Team | null, contested: boolean, time: number): void {
    const pv = this.pointVisuals[index];
    if (!pv) return;
    const owner = control > 0.999 ? BLUE : control < -0.999 ? RED : null;
    const hex = owner === BLUE ? TEAM_BLUE : owner === RED ? TEAM_RED : COLORS.neutralFlag;
    pv.flagMat.color.setHex(hex);
    if (contested) {
      pv.ringMat.color.setHex(0xffd23f);
      pv.ringMat.opacity = 0.55 + 0.35 * Math.sin(time * 8);
    } else {
      pv.ringMat.color.setHex(capTeam === BLUE ? 0x63a0ff : capTeam === RED ? 0xff8a80 : COLORS.ringNeutral);
      pv.ringMat.opacity = 0.5;
    }
    pv.ring.scale.setScalar(contested ? 1.02 + 0.02 * Math.sin(time * 6) : 1);
  }
  /** 自测：每条导航边按采样点检查是否被实体掩体/建筑挡住 */
  navAudit(): { a: string; b: string; x: number; z: number; t: number }[] {
    const out: { a: string; b: string; x: number; z: number; t: number }[] = [];
    for (const e of ridgeNavEdgeList()) {
      for (const t of [0.12, 0.5, 0.88]) {
        const x = e.ax + (e.bx - e.ax) * t, z = e.az + (e.bz - e.az) * t;
        const gy = ridgeBridgeSurface(x, z) ?? ridgeGround(x, z);
        let hit = this.isBlocked(x, z, 0.38, gy);
        if (!hit) {
          for (const r of this.mapRects) {
            if (x > r.minX - 0.35 && x < r.maxX + 0.35 && z > r.minZ - 0.35 && z < r.maxZ + 0.35) { hit = true; break; }
          }
        }
        if (hit) { out.push({ a: e.a, b: e.b, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, t }); break; }
      }
    }
    return out;
  }
  debugInfo() {
    return {
      map: 'ridge', name: '断岭边境', towerTopY: RIDGE_TOWER.baseY + RIDGE_TOWER.height,
      towerAntennaTopY: RIDGE_TOWER.baseY + RIDGE_TOWER.height + RIDGE_TOWER.antenna + 0.7,
      towerPos: [RIDGE_TOWER.x, RIDGE_TOWER.z], hillTopY: Math.round(ridgeTerrain(-46, -80) * 10) / 10,
      cloudsVisible: !this.cloudsHidden, clouds: this.cloudDefs.length, trees: this.treeCount, rocks: this.rockCount,
      staticTris: this.staticTris, roads: RIDGE_ROADS.length, roadMesh: true, navNodes: NODES.length,
      navEdges: EDGES.length, navEdgesInvalid: this.navInvalid.length, navInvalid: this.navInvalid,
      coverPoints: this.coverPoints.length, coverHigh: this.coverPoints.filter((c) => c.stance === 1).length,
      coverLow: this.coverPoints.filter((c) => c.stance === 0).length,
      fords: RIDGE_FORDS, trenches: RIDGE_TRENCHES.length, mounds: RIDGE_MOUNDS,
      bridges: RIDGE_BRIDGES, waterY: -1.9, roadsInfo: RIDGE_ROADS,
      staticMeshTris: this.staticTris, playPoly: RIDGE_PLAY_POLY.length, playBounds: RIDGE_BOUNDS, points: RIDGE_POINTS,
      bases: [RIDGE_HOME_BASE.W, RIDGE_HOME_BASE.E], explosives: this.explosives.length,
      teamSizeDefault: 24, isRidge: true, streamSpan: null, streamSamples: [],
    };
  }
}
const TEAM_BLUE = COLORS.blueFlag, TEAM_RED = COLORS.redFlag;

export function sampleSmoothRidge(pts: [number, number][], step = 4): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  if (pts.length < 2) return out;
  const dense: { x: number; z: number }[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cl = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const n = Math.max(2, Math.ceil(cl / step));
    for (let k = 0; k < n; k++) {
      const t = k / n, t2 = t * t, t3 = t2 * t;
      const x = 0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const z = 0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      dense.push({ x, z });
    }
  }
  dense.push({ x: pts[pts.length - 1][0], z: pts[pts.length - 1][1] });
  return dense;
}
export function distToRidgeRoad(x: number, z: number): number {
  let d = Infinity;
  for (const r of RIDGE_ROADS) {
    for (let i = 0; i < r.pts.length - 1; i++) d = Math.min(d, segDist(x, z, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1]));
  }
  return d;
}