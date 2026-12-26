// WOBBLE-006R 《断岭边境》全图重构（替代旧 ridge；旧 ridge.ts 保留作 005B 基线参考）
// 原创五区：A 河谷镇 / B 山腰泵站 / C 断桥海关 / D 铁路货场 / E 采石场
// 坐标沿用 x 向东、z 向南；主体可玩 x±176、z±108。地形/桥/碰撞/视线/导航共用同一高度函数。
import * as THREE from 'three';
import { BLUE, RED, COLORS, type Team } from './config';
import { clamp, lerp, smoothstep } from './math';
import { evaluateCoverAt, type CoverEval } from './cover';
import { rayCollider, type Collider, type CoverPoint, type DestructibleDef, type ExplosiveDef, type MapRect, type RayHit } from './world';

export interface RidgePoint {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  desc: string;
  x: number; y: number; z: number;
  levelY: number; levelTol: number;
}

/* ============================================================================
 * 基础常数与缓动
 * ========================================================================== */
const sstep = (a: number, b: number, x: number) => { const t = clamp((x - a) / Math.max(0.0001, b - a), 0, 1); return t * t * (3 - 2 * t); };
const segDist = (x: number, z: number, ax: number, az: number, bx: number, bz: number) => {
  const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz;
  const t = l2 > 1e-9 ? clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1) : 0;
  return Math.hypot(x - (ax + dx * t), z - (az + dz * t));
};
const hash2 = (x: number, z: number) => { const s = Math.sin(x * 127.1 + z * 311.7) * 43758.5453; return s - Math.floor(s); };
type GradePoint = [number, number, number];
/** 沿灰模步道做窄幅顺坡整形：只压/填道路走廊，走廊外仍保留原山坡。 */
function gradeAlongPolyline(h: number, x: number, z: number, pts: GradePoint[], width: number, blend: number): number {
  let bestD = Infinity;
  let target = h;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, az, ay] = pts[i], [bx, bz, by] = pts[i + 1];
    const dx = bx - ax, dz = bz - az;
    const l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const px = ax + dx * t, pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < bestD) {
      bestD = d;
      target = lerp(ay, by, t);
    }
  }
  const k = 1 - sstep(width, width + blend, bestD);
  return k > 0 ? lerp(h, target, k) : h;
}
function keyLerp(keys: [number, number][], v: number): number {
  if (v <= keys[0][0]) return keys[0][1];
  const last = keys[keys.length - 1];
  if (v >= last[0]) return last[1];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (v <= b[0]) { const t = (v - a[0]) / (b[0] - a[0]); const s = t * t * (3 - 2 * t); return lerp(a[1], b[1], s * 0.6 + t * 0.4); }
  }
  return last[1];
}

export const RIDGE_BOUNDS = { minX: -185, maxX: 185, minZ: -116, maxZ: 116 };
export const RIDGE_PLAY_POLY: [number, number][] = [
  [-166, -92], [-140, -108], [-60, -110], [60, -110], [140, -108], [166, -92], [178, -40],
  [178, 42], [166, 94], [138, 108], [54, 110], [-54, 110], [-138, 108], [-166, 94], [-178, 40], [-178, -40],
];
export const RIDGE_WATER_Y = 1.35;

/** 山溪中心线（北→南，经 C 西侧狭沟后在南部向西弯到 D 西侧便桥，再向东南出图） */
const RIVER_KEYS: [number, number][] = [
  [-130, 17], [-108, 13], [-88, 10], [-68, 7.5], [-48, 5.5], [-28, 4.5], [-10, 3.6], [-4, 4.2],
  [5, 4.6], [20, 0.5], [34, -16], [46, -36], [57, -46], [70, -42], [88, -22], [106, 6], [124, 27],
];
export function riverX(z: number): number { return keyLerp(RIVER_KEYS, z); }
/** 旧导出名兼容：小地图溪流采样 */
export function canalCenterX(z: number): number { return riverX(z); }
/** 旧导出名兼容：铁路/南堤中心 z（供 minimap streamZ 近似） */
export function railZ(x: number): number { return 39 + 0.0009 * (x - 10) * (x - 10) - 0.02 * x; }
const RIVER_BED_KEYS: [number, number][] = [
  [-130, 7.4], [-108, 6.8], [-88, 6.0], [-68, 5.6], [-48, 4.6], [-28, 3.4], [-10, 2.0], [-4, 1.9],
  [5, 1.8], [20, 1.5], [34, 1.2], [46, 1.0], [57, 1.0], [70, 1.1], [88, 1.4], [106, 2.6], [124, 4.4],
];
export function riverBedY(z: number): number { return keyLerp(RIVER_BED_KEYS, z); }

/** 背景北岭山脊（可玩区外，支撑天际线） */
function backdropNorth(x: number, z: number): number {
  const line = -126 - 7 * Math.sin(x * 0.018) - 3.5 * Math.sin(x * 0.047 + 0.8);
  const d = Math.abs(z - line);
  const k = 1 - sstep(16, 52, d);
  return k * (22 + 6.5 * Math.sin(x * 0.035 + 0.4) + 4 * Math.cos(x * 0.071 + z * 0.02));
}
/** B 南缘弧形副脊：(-84,-35)→(-36,-34)→(18,-46)，中段偏西留一个可走的岩肩缺口 */
function bArc(x: number, z: number): number {
  const d = Math.min(segDist(x, z, -84, -35, -36, -34), segDist(x, z, -36, -34, 18, -46));
  let h = 13.5 * (1 - sstep(7, 29, d));
  h *= 1 - 0.52 * Math.exp(-(((x + 51) / 7.5) ** 2));
  return h;
}
/** 南带铁路路堤：(-68,29)→(-12,37)→(35,40)→(58,42)，(38,40) 处切出偏轴涵洞缺口 */
function southEmbankment(x: number, z: number): number {
  const d = Math.min(segDist(x, z, -68, 29, -12, 37), segDist(x, z, -12, 37, 35, 40), segDist(x, z, 35, 40, 58, 42));
  let h = 8.3 * (1 - sstep(3.2, 10.5, d));
  const cut = Math.exp(-(((x - 38) / 4.6) ** 2 + ((z - 40) / 5.5) ** 2));
  h *= 1 - clamp(cut * 1.25, 0, 1);
  return h;
}
/** 区域缓丘与田坡 */
function regionalHills(x: number, z: number): number {
  let h = 0;
  // 西镇田坡：镇北与镇南缓慢抬升
  h += 1.8 * Math.exp(-(((x + 130) / 36) ** 2 + ((z + 42) / 28) ** 2));
  // B 西林坡两次起伏
  h += 2.2 * Math.exp(-(((x + 88) / 22) ** 2 + ((z + 32) / 14) ** 2));
  h += 1.6 * Math.exp(-(((x + 82) / 19) ** 2 + ((z + 54) / 12) ** 2));
  // A-C 果园两侧浅坳外沿
  h -= 1.35 * Math.exp(-(((x + 62) / 22) ** 2 + ((z - 1) / 17) ** 2));
  // 南带连续缓丘（-68,29）到（-12,37）外侧
  h += 2.6 * Math.exp(-(((x + 36) / 24) ** 2 + ((z - 22) / 12) ** 2));
  // 采石场北上层台阶
  h += 2.4 * Math.exp(-(((x - 104) / 16) ** 2 + ((z + 32) / 10) ** 2));
  // 东北缓坡
  h += 2.8 * Math.exp(-(((x - 82) / 30) ** 2 + ((z + 66) / 16) ** 2));
  // WOBBLE-007《边境界》rolling hills：里海式原野缓坡，把大平地打成 2m 级起伏与浅冲。
  // 用拉长的脊状高斯（沿一个方向 26~32m、横向 13~15m），避免出现“圆形土包”；全部落在开阔地/林带，避开建筑群和整形走廊。
  const spur = (cx: number, cz: number, deg: number, along: number, across: number, amp: number) => {
    const a = (deg * Math.PI) / 180;
    const dx = x - cx, dz = z - cz;
    const u = dx * Math.cos(a) + dz * Math.sin(a);
    const v = -dx * Math.sin(a) + dz * Math.cos(a);
    return amp * Math.exp(-((u / along) ** 2 + (v / across) ** 2));
  };
  h += spur(-82, 40, 28, 30, 15, 2.5);   // 西镇南坡—便桥之间的缓脊
  h += spur(-78, -58, -20, 28, 14, 2.1); // B 西林坡
  h += spur(40, -72, 5, 30, 15, 2.8);    // B 与 E 之间的北坡脊
  h += spur(-140, -50, 35, 26, 14, 2.3); // 西北林缘脊
  h += spur(12, -33, -70, 22, 11, -1.9); // C 北渡浅冲（浅凹）
  // 细微地表起伏（0.5-2m）
  h += 0.55 * Math.sin(x * 0.11 + z * 0.07) + 0.35 * Math.sin(x * 0.17 - z * 0.13 + 1.7);
  h += 0.65 * Math.sin(x * 0.026 - z * 0.05 + 1.1) * Math.cos(z * 0.021 + 0.4);
  return h;
}
/** WOBBLE-007 东岭：C 与 E 之间的低山脊。东主路在 (64,-17.5) 切出山坳穿行，南北保留 9m 级山坡，
 *  既遮断 C—E 长直平原视线，也给 E→C 一条过坳主路与一条南侧绕坡选择。 */
function eastRidge(x: number, z: number): number {
  const d = Math.min(
    segDist(x, z, 68, -34, 66, -24),
    segDist(x, z, 66, -24, 64, -14),
    segDist(x, z, 64, -14, 64, -4),
    segDist(x, z, 64, -4, 58, 10),
    segDist(x, z, 58, 10, 48, 30),
  );
  let h = 9.4 * (1 - sstep(10, 34, d));
  // 东主路在 (63,-17.5) 宽口切出山坳：路面只需缓起缓落，不形成 1m 级硬坎。
  h *= 1 - 0.9 * Math.exp(-(((x - 63) / 20) ** 2 + ((z + 17.5) / 9) ** 2));
  // 南北两端渐低并入原野/货场东坡（北端 z<-44 归零，不挡 Saddle→E_n 北路；南端 z>40 归零，不抬涵洞南口）。
  h *= sstep(-44, -28, z);
  h *= 1 - sstep(16, 38, z);
  return h;
}

const PAD_A = { x: -109, z: 12, r: 19, e: 20, y: 6.3 };
const PAD_B = { x: -22, z: -65, r: 11.5, e: 17, y: 14.6 };
const PAD_C = { x: -7, z: -5, r: 9.5, e: 12, y: 6.0 };
const PAD_D = { x: 21, z: 70, r: 17, e: 17, y: 3.3 };
const PAD_E = { x: 110, z: -12, r: 15, e: 18, y: 8.4 };
export const RIDGE_PADS = [
  { name: 'A', ...PAD_A }, { name: 'B', ...PAD_B }, { name: 'C', ...PAD_C }, { name: 'D', ...PAD_D }, { name: 'E', ...PAD_E },
  { name: 'W_base', x: -161, z: 19, r: 13, e: 16, y: 6.0 },
  { name: 'E_base', x: 161, z: -18, r: 14, e: 16, y: 7.2 },
];
function flattenPad(h: number, x: number, z: number, p: { x: number; z: number; r: number; e: number; y: number }): number {
  const d = Math.hypot(x - p.x, z - p.z);
  if (d >= p.r + p.e) return h;
  const t = sstep(p.r, p.r + p.e, d);
  return lerp(p.y, h, t);
}

// WOBBLE-006R2 灰模步道高程：先保证玩家/AI 能连续走过，再在后续美术阶段做挡墙、排水沟和铺装变化。
const GRADE_A_B: GradePoint[] = [
  [-68, -16, 6.4], [-63, -24, 8.4], [-57, -33, 11.5], [-52, -42, 13.0],
  [-45, -57, 14.0], [-37, -52, 14.35],
];
const GRADE_SOUTH_D: GradePoint[] = [
  [-64, 55, 4.15], [-57, 57, 3.3], [-46, 57, 3.25], [-35.5, 57.8, 3.25],
  [-29.5, 58.8, 3.45], [-18, 60, 3.62], [0, 63, 3.35],
];
const GRADE_C_FORD: GradePoint[] = [
  [-18, 6, 5.65], [-10, 5.2, 3.4], [-2, 4, 2.05], [9, 4, 2.05],
  [16, 9, 3.25], [25, 18, 5.15],
];
const GRADE_C_EAST: GradePoint[] = [
  [18, -8.2, 7.55], [23, -8, 7.28], [27, -7, 6.9], [33, -11, 6.35],
  [42, -15, 5.95], [48, -17, 5.75],
];
const GRADE_C_NORTH_BYPASS: GradePoint[] = [
  [15, -25, 5.15], [21, -22, 5.75], [27, -17, 6.05], [33, -11, 6.35],
];
// WOBBLE-007：北渡口→东鞍的北坡山肩小径（东侧队伍登上折岭北肩、接通 B—E 北环；也压在 bArc 东端陡面上）
const GRADE_NORTH_PASS: GradePoint[] = [
  [10, -58, 5.1], [18, -60, 7.4], [28, -58, 9.8], [38, -53, 8.2], [48, -47, 5.6], [55, -43, 5.2],
];

/** 主高度函数：不含桥面；坡面、支撑、视线、导航统一取自本函数 */
export function ridgeTerrain(x: number, z: number): number {
  let h = 4.9 + 1.15 * Math.sin(x * 0.031 + 0.5) * Math.cos(z * 0.027 - 0.3) + 0.55 * Math.sin((x + z) * 0.043);
  h += backdropNorth(x, z);
  h += bArc(x, z);
  h += southEmbankment(x, z);
  h += regionalHills(x, z);
  h += eastRidge(x, z);
  for (const p of RIDGE_PADS) h = flattenPad(h, x, z, p);
  // 果园浅坳：A 到 C 之间先下后上
  const od = Math.hypot(x + 62, (z - 1) * 1.15);
  if (od < 34) h = lerp(4.1, h, sstep(12, 34, od));
  // C 主桥两端引道小台肩（与桥面 7.8m 顺接）
  for (const p of [{ x: -20, z: -11.5, r: 5, e: 7, y: 7.25 }, { x: 21, z: -7.8, r: 5, e: 7, y: 7.25 }]) h = flattenPad(h, x, z, p);
  // 山溪狭沟（放在台地整平之后，让河槽自然切过，不淹旗院）
  const rx = riverX(z);
  const dr = Math.abs(x - rx);
  const f = 1 - sstep(3.8, 11.5, dr);
  if (f > 0) {
    const bed = riverBedY(z);
    h = lerp(h, Math.min(h, bed), f);
  }
  // 窄幅步道/浅渡整形放在河槽与台地之后，避免桥头、浅滩和之字坡被自然函数重新顶起。
  h = gradeAlongPolyline(h, x, z, GRADE_A_B, 3.4, 6.2);
  h = gradeAlongPolyline(h, x, z, GRADE_SOUTH_D, 3.5, 5.4);
  h = gradeAlongPolyline(h, x, z, GRADE_C_FORD, 3.2, 5.2);
  h = gradeAlongPolyline(h, x, z, GRADE_C_EAST, 3.5, 5.6);
  h = gradeAlongPolyline(h, x, z, GRADE_C_NORTH_BYPASS, 3.2, 5.2);
  h = gradeAlongPolyline(h, x, z, GRADE_NORTH_PASS, 3.0, 5.2);
  return h;
}
export function ridgeGround(x: number, z: number): number { return ridgeTerrain(x, z); }

/* ============================================================================
 * 桥：C 主桥（斜跨狭沟，桥面 7.8m / 沟底约 2.0m）+ 南溪钢便桥
 * ========================================================================== */
export const RIDGE_MAIN_BRIDGE = { name: 'C 断桥海关主桥', x: 0, z: -10, halfW: 19, halfL: 4.1, ramp: 5, deckY: 7.8, kind: 'double' as const };
export const RIDGE_SOUTH_BRIDGE = { name: '南溪钢便桥', x: -46, z: 57, halfW: 10.5, halfL: 4.0, ramp: 0, deckY: 3.25, kind: 'foot' as const };
export const RIDGE_BRIDGES = [RIDGE_MAIN_BRIDGE, RIDGE_SOUTH_BRIDGE];
export const RIDGE_FORDS = [{ x: 4.4, z: 4, halfW: 3.2, bedY: 1.85 }, { x: 5.4, z: -58, halfW: 3.2, bedY: 4.2 }];
const mainBridgeZ = (x: number) => -10 + 0.11 * x;
const MAIN_X0 = -17, MAIN_X1 = 18, MAIN_RAMP = 5, MAIN_HALF = 4.1, MAIN_DECK = 7.8;
export function ridgeBridgeSurface(x: number, z: number): number | null {
  // C 主桥：x ∈ [-22,23]，含两端引道坡
  if (x >= MAIN_X0 - MAIN_RAMP && x <= MAIN_X1 + MAIN_RAMP) {
    const zc = mainBridgeZ(clamp(x, MAIN_X0, MAIN_X1));
    if (Math.abs(z - zc) <= MAIN_HALF) {
      if (x < MAIN_X0) { const t = clamp((x - (MAIN_X0 - MAIN_RAMP)) / MAIN_RAMP, 0, 1); return lerp(ridgeTerrain(x, z) + 0.08, MAIN_DECK, t); }
      if (x > MAIN_X1) { const t = clamp(((MAIN_X1 + MAIN_RAMP) - x) / MAIN_RAMP, 0, 1); return lerp(ridgeTerrain(x, z) + 0.08, MAIN_DECK, t); }
      return MAIN_DECK;
    }
  }
  // 南溪钢便桥（x 东西向跨河，中心 -46,57；两端 6m 引桥坡顺接两岸地形）
  const SB0 = -56.5, SB1 = -35.5, SRAMP = 6;
  if (Math.abs(z - 57) <= 4.0 && x >= SB0 - SRAMP && x <= SB1 + SRAMP) {
    if (x < SB0) {
      if (Math.abs(z - 57) > 3.2) return ridgeTerrain(x, z) + 0.06;
      const t = clamp((x - (SB0 - SRAMP)) / SRAMP, 0, 1);
      return lerp(ridgeTerrain(x, z) + 0.08, 3.25, t);
    }
    if (x > SB1) {
      if (Math.abs(z - 57) > 3.2) return ridgeTerrain(x, z) + 0.06;
      const t = clamp(((SB1 + SRAMP) - x) / SRAMP, 0, 1);
      return lerp(ridgeTerrain(x, z) + 0.08, 3.25, t);
    }
    if (Math.abs(z - 57) <= 3.0) return 3.25;
    return ridgeTerrain(x, z) + 0.06;
  }
  return null;
}

/* ============================================================================
 * 五旗、基地、地标
 * ========================================================================== */
const ptY = (x: number, z: number) => Math.round(ridgeTerrain(x, z) * 10) / 10;
export const RIDGE_POINTS: RidgePoint[] = [
  { id: 'A', name: 'A 河谷镇', desc: '旧车行后院与钟楼屋脊', x: -109, y: ptY(-109, 12), z: 12, levelY: ptY(-109, 12), levelTol: 3.0 },
  { id: 'B', name: 'B 山腰泵站', desc: '水池与泵房之间的台地院', x: -22, y: ptY(-22, -65), z: -65, levelY: ptY(-22, -65), levelTol: 3.0 },
  { id: 'C', name: 'C 断桥海关', desc: '桥侧低一层查验院', x: -7, y: ptY(-7, -5), z: -5, levelY: ptY(-7, -5), levelTol: 1.2 },
  { id: 'D', name: 'D 铁路货场', desc: '两座错开货棚之间的装卸场', x: 21, y: ptY(21, 70), z: 70, levelY: ptY(21, 70), levelTol: 3.0 },
  { id: 'E', name: 'E 采石场', desc: '碎石机下院与两级台阶', x: 110, y: ptY(110, -12), z: -12, levelY: ptY(110, -12), levelTol: 3.0 },
];
export const RIDGE_HOME_BASE = { W: { x: -161, z: 19 }, E: { x: 161, z: -18 } };
// WOBBLE-023：玩家出生点前移到己方先锋位（基地两门外的集结点，距基地约 25m），
// 缩短开局跑图空窗；仍面向己方主街/主路（西 → 东，东 → 西）。
export function ridgePlayerSpawn(team: Team): { x: number; z: number; yaw: number } {
  const hb = team === BLUE ? RIDGE_HOME_BASE.W : RIDGE_HOME_BASE.E;
  if (hb.x < 0) return { x: -136, z: 15, yaw: -Math.PI / 2 };
  return { x: 136, z: -15, yaw: Math.PI / 2 };
}
export const RIDGE_VANGUARD = [{ x: -136, z: 15 }, { x: 136, z: -15 }];
// WOBBLE-025：五个据点全部中立开局——A/E 不再“开局白送”，双方都从基地出发去抢；
// 红/蓝外环前哨（-40,-5 / 40,5）分别压 A / E，变成真正的中立点争夺。
export const RIDGE_INITIAL_CONTROL = [0, 0, 0, 0, 0];
export const RIDGE_TOWER = { x: -128, z: -2, baseY: ptY(-128, -2), height: 16.5, antenna: 2.4 };

/* ============================================================================
 * 导航图：五区外环 + C 快线 + 独立低路/北鞍/南货场涵洞
 * ========================================================================== */
const RIDGE_NAV_DEF: [string, number, number][] = [
  // 西营两门与 A 镇（两条不共用第一道门）
  ['W_base', -163, 19], ['W_gate_n', -147, 9], ['W_gate_s', -147, 29],
  ['W_n1', -133, -8], ['W_n2', -118, -14], ['Forest_w', -96, -24], ['Forest_m', -78, -34], ['B_sw', -52, -42], ['B_w', -45, -57],
  ['W_s1', -137, 31], ['A_sw', -130, 30], ['A_s', -110, 30], ['A', -109, 12],
  ['A_w', -130.5, 13], ['A_shop_w', -125, 11], ['A_shop_in', -119, 11], ['A_shop_e', -113, 11],
  ['A_n', -110, -8], ['A_ne', -104.5, -6], ['A_gap', -103, 5], ['A_e', -91, 9], ['Orchard', -64, 2], ['Orchard_n', -68, -16], ['Fold_p1', -63, -24], ['Fold_p2', -57, -33], ['Orchard_e', -40, -2], ['Orchard_s', -64, 22],
  // B 泵站（西林、南脊缺口、东鞍三向）
  ['B_s', -37, -52], ['B', -22, -65], ['B_shop_e', -23, -70], ['B_shop_in', -30, -70], ['B_shop_w', -39, -70],
  ['Fold_w', -47, -33], ['Rock_shoulder', -41.5, -19.5], ['C_nw', -22, -17], ['B_e', -6, -62],
  ['North_ford_w', -1, -58], ['North_ford_e', 10, -58], ['Pass_n1', 18, -60], ['Pass_n2', 28, -58], ['Pass_n3', 38, -53], ['Ridge_e', 27, -51], ['Saddle', 55, -43],
  // C 断桥海关（西岸旗院 / 桥面 / 东岸院 / 低路浅渡 / 北坡岩肩）
  ['C', -7, -5], ['C_yard_w', -19, -4], ['C_bridge_w', -22, -12], ['C_mid', -1, -10], ['C_bridge_e', 22, -8], ['C_yard_e', 27, -7], ['C_e_flank', 33, -11], ['C_e_north', 25, -18], ['C_south', -18, 6],
  ['Low_ford_w', -2, 4], ['Low_ford_e', 9, 4], ['E_bank_n', 15, -25], ['East_road', 48, -17], ['Stone_bend', 72, -18],
  // 南带：低路→涵洞→D；A 南下→便桥→D；D→E 装卸坡道
  ['S_rise', 25, 18], ['Cul_n', 38, 30], ['Cul', 38, 39], ['Cul_s', 38, 46], ['D_n', 31, 58],
  ['D', 21, 70], ['D_shed_w', 8, 68], ['D_shed_in', 13, 68], ['D_shed_e', 18, 68],
  ['D_w', 0, 63], ['D_w2', -18, 60], ['Pont_ramp_e', -29.5, 58.8], ['Pont_e', -35.5, 57.8], ['Pont_mid', -46, 57], ['Pont_w', -57, 57], ['South_w2', -72, 55], ['South_w1', -94, 48],
  ['D_e', 45, 58], ['Ramp_s', 70, 44], ['Quarry_s', 92, 26], ['E_s', 106, 6],
  // E 采石场与东营两门
  ['E', 110, -12], ['E_west', 86, -14], ['E_n', 104, -29], ['E_e', 132, -10], ['E_ne', 125, -27], ['E_gate_s', 146, -8], ['E_gate_n', 145, -28], ['E_base', 160, -18],
];
const RIDGE_NAV_EDGE_LABELS: [string, string][] = [
  // 西营两门→A 镇 / 北林 / 南坡
  ['W_base', 'W_gate_n'], ['W_base', 'W_gate_s'], ['W_gate_n', 'W_n1'], ['W_n1', 'W_n2'], ['W_n2', 'Forest_w'], ['Forest_w', 'Forest_m'], ['Forest_m', 'B_sw'], ['B_sw', 'B_w'],
  ['W_gate_s', 'W_s1'], ['W_s1', 'A_sw'], ['A_sw', 'A_s'], ['A_sw', 'A_w'], ['A_s', 'A'], ['A_w', 'A_shop_w'], ['A_shop_w', 'A_shop_in'], ['A_shop_in', 'A_shop_e'], ['A_shop_e', 'A'],
  ['A_n', 'A_ne'], ['A_ne', 'A_gap'], ['A_gap', 'A'], ['W_n2', 'A_n'], ['A_n', 'Orchard_n'], ['Orchard_n', 'Fold_p1'], ['Fold_p1', 'Fold_p2'], ['Fold_p2', 'B_sw'],
  ['A', 'A_e'], ['A_e', 'Orchard'], ['Orchard', 'Orchard_e'], ['Orchard', 'Orchard_n'], ['Orchard', 'Orchard_s'], ['Orchard_s', 'A_s'],
  ['Orchard_e', 'C_yard_w'], ['Orchard_e', 'C_south'],
  // B 院、泵房穿行、西折沟下切 C、东鞍北渡
  // WOBBLE-027：补上泵房穿行边（B_shop_w→B_shop_in→B_shop_e 此前缺失，泵房内节点是孤点，B 南口只能裸穿 B_s→B）
  ['B_w', 'B_s'], ['B_s', 'B'], ['B_w', 'B_shop_w'], ['B_shop_w', 'B_shop_in'], ['B_shop_in', 'B_shop_e'], ['B_shop_e', 'B'], ['B_s', 'Fold_w'], ['Fold_w', 'Rock_shoulder'],
  ['Rock_shoulder', 'C_nw'], ['C_nw', 'C_bridge_w'], ['C_bridge_w', 'C_yard_w'], ['C_yard_w', 'C'],
  ['B', 'B_e'], ['B_e', 'North_ford_w'], ['North_ford_w', 'North_ford_e'], ['North_ford_e', 'Pass_n1'], ['Pass_n1', 'Pass_n2'], ['Pass_n2', 'Pass_n3'], ['Pass_n3', 'Saddle'], ['Ridge_e', 'Saddle'], ['Saddle', 'E_n'],
  ['B_sw', 'Forest_m'], ['B_w', 'Forest_m'], ['B_sw', 'B_s'],
  // C 桥面与两岸院、低路浅渡、北坡
  ['C_bridge_w', 'C_mid'], ['C_mid', 'C_bridge_e'], ['C_bridge_e', 'C_yard_e'], ['C_yard_e', 'East_road'], ['C_yard_e', 'C_bridge_e'],
  ['C_yard_e', 'C_e_flank'], ['C_e_flank', 'East_road'],
  ['C', 'C_south'], ['C_south', 'Low_ford_w'], ['Low_ford_w', 'Low_ford_e'], ['Low_ford_e', 'S_rise'], ['Low_ford_w', 'C_yard_w'],
  ['East_road', 'Stone_bend'], ['Stone_bend', 'E_west'], ['E_west', 'E'], ['E_bank_n', 'C_e_north'], ['C_e_north', 'C_e_flank'],
  // C 低路→东侧涵洞→D
  ['S_rise', 'Cul_n'], ['Cul_n', 'Cul'], ['Cul', 'Cul_s'], ['Cul_s', 'D_n'],
  // D 货场仓间与两座错开货棚、南溪便桥、A 南线
  // WOBBLE-027：删除 ['D','D_shed_w']（跨西货棚东墙的非法捷径，改走棚内 D_shed_e→D_shed_in→D_shed_w）
  // 与 ['D','D_e']（直穿 (35,63) 低矮残墙，改走 D_n 中转）
  ['D_n', 'D'], ['D_w', 'D_shed_w'], ['D_shed_w', 'D_shed_in'], ['D_shed_in', 'D_shed_e'], ['D_shed_e', 'D'],
  // WOBBLE-107：恢复南环出入口 —— D 东坡道 D_e 与北入口 D_n 之间新增合法边（沿 z=58 的场院北沿，不穿 (35,63) 残墙）；红方/蓝方外环不必再绕 C 桥
  ['D_e', 'D_n'],
  ['D_w', 'D_w2'], ['D_w2', 'Pont_ramp_e'], ['Pont_ramp_e', 'Pont_e'], ['Pont_e', 'Pont_mid'], ['Pont_mid', 'Pont_w'], ['Pont_w', 'South_w2'], ['South_w2', 'South_w1'], ['South_w1', 'A_s'],
  ['D_e', 'Ramp_s'], ['Ramp_s', 'Quarry_s'], ['Quarry_s', 'E_s'], ['E_s', 'E'], ['E_s', 'E_e'],
  // E 院内、北鞍入口与东营两门
  ['E_n', 'E'], ['E_west', 'E'], ['E', 'E_e'], ['E_ne', 'E_n'], ['E_e', 'E_ne'],
  ['E_e', 'E_gate_s'], ['E_base', 'E_gate_s'], ['E_base', 'E_gate_n'], ['E_gate_n', 'E_ne'],
];
const NODES = RIDGE_NAV_DEF.map(([, x, z]) => ({ x, z }));
const NODE_ID: Record<string, number> = {};
RIDGE_NAV_DEF.forEach(([n], i) => { NODE_ID[n] = i; });
const EDGES: [number, number][] = RIDGE_NAV_EDGE_LABELS.map(([a, b]) => [NODE_ID[a], NODE_ID[b]]);
const idList = (labels: string[]) => labels.map((l) => NODE_ID[l]);
const DECK_NODES = new Set(['C_bridge_w', 'C_mid', 'C_bridge_e', 'Pont_w', 'Pont_mid', 'Pont_e', 'Pont_ramp_e']);
const DECK_NODE_SET = new Set(idList([...DECK_NODES]));
export const RIDGE_NAV_DEFS = RIDGE_NAV_DEF;
export const RIDGE_POINT_NODE = idList(['A', 'B', 'C', 'D', 'E']);
export const RIDGE_ENTRY_LANES: number[][][] = [
  // A 西门/北巷/南巷
  [idList(['A_w']), idList(['A_n']), idList(['A_s'])],
  // B 西林/南脊缺口/东鞍
  [idList(['B_w', 'B_sw']), idList(['B_s', 'Fold_w']), idList(['B_e'])],
  // C 西岸正面/南低路/北坡；东岸桥东/南浅渡/北岸（具体按阵营由 RIDGE_C_APPROACH_SPECS 细分）
  [idList(['C_yard_w', 'C_south']), idList(['C_bridge_w', 'C_bridge_e', 'Low_ford_w', 'Low_ford_e']), idList(['C_nw', 'E_bank_n', 'C_e_north', 'C_e_flank'])],
  // D 西便桥/北涵洞/东坡道
  [idList(['D_w']), idList(['D_n']), idList(['D_e'])],
  // E 西主路/北鞍/南坡道
  [idList(['E_west']), idList(['E_n']), idList(['E_s'])],
];
export const RIDGE_POINT_ENTRY = RIDGE_ENTRY_LANES.map((ls) => [...new Set(ls.flat())]);
export function ridgeNavEdgeList(): { a: string; b: string; ax: number; az: number; bx: number; bz: number }[] {
  return EDGES.map(([ia, ib]) => ({ a: RIDGE_NAV_DEF[ia][0], b: RIDGE_NAV_DEF[ib][0], ax: NODES[ia].x, az: NODES[ia].z, bx: NODES[ib].x, bz: NODES[ib].z }));
}
export function ridgeNavNodeList(): { name: string; x: number; z: number }[] { return RIDGE_NAV_DEF.map(([name, x, z]) => ({ name, x, z })); }
export function ridgeNavIndex(name: string): number { return NODE_ID[name] ?? -1; }
export function ridgeEdgeKey(a: number, b: number): string { return a < b ? `${a}:${b}` : `${b}:${a}`; }
export function ridgeNearestNav(x: number, z: number, maxD = 80): number {
  let best = -1, bd = maxD;
  for (let i = 0; i < NODES.length; i++) { const d = Math.hypot(NODES[i].x - x, NODES[i].z - z); if (d < bd) { bd = d; best = i; } }
  return best;
}

/* 路径合法性：坡度/桥面禁入/建筑碰撞；一次验证后缓存 */
let NAV_VALID: boolean[] | null = null;
function edgeWalkable(a: number, b: number, banDeck: boolean): boolean {
  if (banDeck && (DECK_NODE_SET.has(a) || DECK_NODE_SET.has(b))) return false;
  if (!NAV_VALID) return true;
  return NAV_VALID[EDGES.findIndex(([x, y]) => (x === a && y === b) || (x === b && y === a))] !== false;
}
const ADJ: number[][] = NODES.map(() => []);
EDGES.forEach(([a, b]) => { ADJ[a].push(b); ADJ[b].push(a); });
function findPathLegal(from: number, to: number, avoid?: Set<string>, forbidNode = -1, banDeck = false): number[] | null {
  if (from === to) return [from];
  const dist = new Float64Array(NODES.length).fill(Infinity);
  const prev = new Int32Array(NODES.length).fill(-1);
  const used = new Uint8Array(NODES.length);
  dist[from] = 0;
  for (let it = 0; it < NODES.length; it++) {
    let u = -1, best = Infinity;
    for (let i = 0; i < NODES.length; i++) if (!used[i] && dist[i] < best) { best = dist[i]; u = i; }
    if (u < 0 || u === to) break;
    used[u] = 1;
    for (const v of ADJ[u]) {
      if (v === forbidNode || (banDeck && DECK_NODE_SET.has(v))) continue;
      if (avoid && avoid.has(ridgeEdgeKey(u, v))) continue;
      if (!edgeWalkable(u, v, banDeck)) continue;
      const w = Math.hypot(NODES[u].x - NODES[v].x, NODES[u].z - NODES[v].z);
      if (dist[u] + w < dist[v]) { dist[v] = dist[u] + w; prev[v] = u; }
    }
  }
  if (dist[to] === Infinity) return null;
  const path: number[] = [];
  for (let c = to; c >= 0; c = prev[c]) { path.push(c); if (c === from) break; }
  path.reverse();
  return path[0] === from ? path : null;
}
function nearestReachable(x: number, z: number, to: number, avoid?: Set<string>, forbidNode = -1, banDeck = false): number {
  const order = NODES.map((n, i) => ({ i, d: Math.hypot(n.x - x, n.z - z) })).sort((a, b) => a.d - b.d);
  for (const o of order) {
    if (o.d > 95) break;
    if (o.i === to && o.d > 6 && NODES.length > 1) continue;
    if (o.i === forbidNode) continue;
    if (banDeck && DECK_NODE_SET.has(o.i)) continue;
    if (findPathLegal(o.i, to, avoid, forbidNode, banDeck)) return o.i;
  }
  return -1;
}
export function ridgeGetPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>, refY?: number): { x: number; z: number; deck?: boolean }[] {
  const dest = RIDGE_POINT_NODE[pointIdx];
  if (dest === undefined) return [];
  const toPts = (ns: number[]) => ns.map((n) => ({ x: NODES[n].x, z: NODES[n].z, deck: DECK_NODE_SET.has(n) }));
  const entryName = entry != null ? (RIDGE_NAV_DEF[entry]?.[0] ?? '') : '';
  // 低路/浅渡/涵洞入口强制走地面，避免被桥面/涵洞顶吸走
  const forceGround = ['C_south', 'Low_ford_w', 'Low_ford_e', 'Cul_n', 'Cul', 'Cul_s', 'North_ford_w', 'North_ford_e'].includes(entryName);
  const bridgeY = ridgeBridgeSurface(x, z);
  const banDeck = forceGround || (bridgeY !== null && refY !== undefined && refY < bridgeY - 1.5);
  if (entry != null && entry !== dest && NODES[entry]) {
    const unitDistC = Math.hypot(x - NODES[dest].x, z - NODES[dest].z);
    const entryDistC = Math.hypot(NODES[entry].x - NODES[dest].x, NODES[entry].z - NODES[dest].z);
    if (unitDistC < entryDistC - 2 || unitDistC < 26) {
      const f = nearestReachable(x, z, dest, avoid, -1, banDeck);
      if (f >= 0) { const p = findPathLegal(f, dest, avoid, -1, banDeck); if (p) return toPts(p); }
    }
    const from = nearestReachable(x, z, entry, avoid, dest, banDeck);
    if (from < 0) return [];
    const a = findPathLegal(from, entry, avoid, dest, banDeck);
    if (!a) return [];
    const b = findPathLegal(entry, dest, avoid, -1, banDeck);
    if (!b) return [];
    return toPts(a.concat(b.slice(1)));
  }
  const from = nearestReachable(x, z, dest, avoid, -1, banDeck);
  if (from < 0) return [];
  const p = findPathLegal(from, dest, avoid, -1, banDeck);
  return p ? toPts(p) : [];
}
export function ridgeMudSlow(x: number, z: number): number {
  const rd = Math.abs(x - riverX(z));
  if (rd < 4.2) return 0.72; // 溪床/浅滩淤泥
  if (rd < 6.2) return 0.9;
  return 1;
}

export interface RidgeApproachSpec { key: string; label: string; kind: 'front' | 'low' | 'high' | 'flank' | 'transfer'; entryName: string; side: 'west' | 'east'; requiresEastRear?: boolean; risk: number; }
export const RIDGE_C_APPROACH_SPECS: RidgeApproachSpec[] = [
  { key: 'c_front', label: '海关正面桥头', kind: 'front', entryName: 'C_yard_w', side: 'west', risk: 0.85 },
  { key: 'c_low', label: '溪岸低路浅渡', kind: 'low', entryName: 'C_south', side: 'west', risk: 0.2 },
  { key: 'c_high', label: '副脊岩肩下切', kind: 'high', entryName: 'C_nw', side: 'west', risk: 0.45 },
  { key: 'c_d_transfer', label: '南涵洞转场', kind: 'transfer', entryName: 'Low_ford_w', side: 'west', risk: 0.25 },
  { key: 'c_e_direct', label: '桥东主桥直攻', kind: 'front', entryName: 'C_bridge_e', side: 'east', risk: 0.85 },
  { key: 'c_e_ford', label: '东沟浅滩反绕', kind: 'low', entryName: 'Low_ford_e', side: 'east', risk: 0.2 },
  { key: 'c_e_stage', label: '东岸坡肩侧切', kind: 'flank', entryName: 'C_e_flank', side: 'east', risk: 0.35 },
  { key: 'c_e_transfer', label: '南涵洞转场', kind: 'transfer', entryName: 'Low_ford_e', side: 'east', requiresEastRear: true, risk: 0.25 },
];
export { clamp, lerp, smoothstep };

/* ============================================================================
 * 低模环境构建：地形 / 水 / 道路 / 建筑 / 地标 / 树木岩石 / 掩体 / 旗帜
 * ========================================================================== */
type InstKind = 'box' | 'cyl' | 'cone' | 'prism';
interface Inst {
  kind: InstKind; x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number;
  rotY?: number; rotX?: number; rotZ?: number; shadow?: boolean;
}
interface BuildOpts { collide?: boolean; cover?: 'high' | 'low'; rotY?: number; rotX?: number; rotZ?: number; shadow?: boolean; }
interface PointVisual { flag: THREE.Mesh; flagMat: THREE.MeshLambertMaterial; ring: THREE.Mesh; ringMat: THREE.MeshBasicMaterial; }
// WOBBLE-027：穿行建筑节点集合（保留说明用；导航边校验不再跳过这些节点）
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const PATH_THROUGH = new Set(['A_shop_w', 'A_shop_in', 'A_shop_e', 'B_shop_w', 'B_shop_in', 'B_shop_e', 'D_shed_w', 'D_shed_in', 'D_shed_e']);
void PATH_THROUGH;
const COL = {
  grass: 0x758f60, grassDry: 0x8d9a68, rock: 0x83776b, rockLight: 0xa09586, rockDark: 0x665f58,
  road: 0x9b8b71, roadGravel: 0x888074, dirt: 0x8e7d66, mud: 0x716352,
  wallWarm: 0xcbb99a, wallGrey: 0xb7b0a2, wallOchre: 0xc6a878, roofRed: 0x7f544c, roofSlate: 0x536572,
  roofLime: 0xc4bba7, wood: 0x8a6845, woodDark: 0x634832, steel: 0x7d8790, steelDark: 0x4c555d,
  concrete: 0xa8a498, concreteDark: 0x7a756a, yellow: 0xc7a646, orange: 0xcf7a32, blue: 0x4c9fc2,
};
const MAIN_BRIDGE_Z = (x: number) => -10 + 0.11 * x;

export function sampleSmoothRidge(pts: [number, number][], step = 4): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  if (pts.length === 0) return out;
  out.push({ x: pts[0][0], z: pts[0][1] });
  let carry = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const ax = pts[i][0], az = pts[i][1], bx = pts[i + 1][0], bz = pts[i + 1][1];
    const len = Math.hypot(bx - ax, bz - az);
    if (len < 0.01) continue;
    let d = step - carry;
    while (d < len) { const t = d / len; out.push({ x: lerp(ax, bx, t), z: lerp(az, bz, t) }); d += step; }
    carry = len - (d - step);
  }
  const lastP = pts[pts.length - 1];
  const lp = out[out.length - 1];
  if (Math.hypot(lp.x - lastP[0], lp.z - lastP[1]) > 0.3) out.push({ x: lastP[0], z: lastP[1] });
  return out;
}

const RIDGE_ROAD_LIST: { pts: [number, number][]; width: number; color: number }[] = [
  { pts: [[-116, 12], [-109, 12], [-91, 9], [-64, 2], [-40, -2], [-19, -4], [-7, -5], [-19, -9], [-22, -12], [-17, -11.4], [0, -10], [18, -8.4], [22, -8], [27, -7], [33, -11], [42, -15], [48, -17], [72, -18], [86, -14], [110, -12]], width: 4.6, color: COL.road },
  { pts: [[-110, 12], [-110, -8], [-98, -11], [-84, -11], [-70, -15], [-63, -24], [-57, -33], [-52, -42], [-45, -57], [-37, -52], [-22, -65]], width: 3.2, color: COL.roadGravel },
  { pts: [[-22, -65], [-45, -57], [-52, -42], [-47, -33], [-41, -22], [-22, -17], [-22, -12], [-19, -4], [-7, -5]], width: 3.0, color: COL.dirt },
  { pts: [[-22, -65], [-6, -62], [-1, -58], [10, -58], [18, -60], [28, -58], [38, -53], [48, -47], [55, -43], [104, -29], [110, -12]], width: 3.1, color: COL.roadGravel },
  { pts: [[-163, 19], [-147, 9], [-133, -8], [-118, -14], [-110, -8]], width: 3.3, color: COL.road },
  { pts: [[-163, 19], [-147, 29], [-137, 31], [-130, 30], [-110, 30], [-109, 12]], width: 3.3, color: COL.road },
  { pts: [[-118, -14], [-96, -24], [-78, -34], [-52, -42]], width: 2.4, color: COL.dirt },
  { pts: [[-110, 30], [-94, 48], [-72, 55], [-57, 57], [-46, 57], [-35.5, 57.8], [-29.5, 58.8], [-18, 60], [0, 63], [21, 70]], width: 3.4, color: COL.roadGravel },
  { pts: [[-7, -5], [-18, 5], [-2, 4], [9, 4], [25, 18], [38, 30], [38, 39], [38, 46], [31, 58], [21, 70]], width: 2.8, color: COL.dirt },
  { pts: [[15, -25], [21, -22], [27, -17], [33, -11], [42, -15], [48, -17]], width: 2.7, color: COL.dirt },
  { pts: [[21, 70], [45, 58], [70, 44], [92, 26], [106, 6], [110, -12]], width: 3.2, color: COL.roadGravel },
  { pts: [[110, -12], [104, -29], [125, -27], [145, -28], [160, -18]], width: 2.9, color: COL.roadGravel },
  { pts: [[110, -12], [132, -10], [146, -8], [160, -18]], width: 3.0, color: COL.road },
];
export const RIDGE_ROADS: { pts: [number, number][]; width: number; color?: number }[] = RIDGE_ROAD_LIST;

export class RidgeWorld {
  scene: THREE.Scene;
  colliders: Collider[] = [];
  mapRects: MapRect[] = [];
  coverPoints: CoverPoint[] = [];
  explosives: ExplosiveDef[] = [];
  insts: Inst[] = [];
  pointVisuals: PointVisual[] = [];
  navInvalid: { a: string; b: string; x: number; z: number; reason?: 'collision' | 'step'; jump?: number }[] = [];
  groundAudit: unknown[] = [];
  sandbagAudit: unknown[] = [];
  coverPointAudit: Record<string, number> = {};
  treeCount = 0;
  rockCount = 0;
  staticTris = 0;
  /** WOBBLE-016：可破坏掩体（木箱 / 沙袋），独立网格，可被子弹与爆炸打坏 */
  destructibles: DestructibleDef[] = [];
  private cloudHidden = false;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.buildTerrainMesh();
    this.buildWater();
    this.buildRoads();
    this.buildBases();
    this.buildTown();
    this.buildPumpStation();
    this.buildCustoms();
    this.buildRailYard();
    this.buildQuarry();
    this.buildBridgesAndCulvert();
    this.buildScatter();
    this.flushInstances();
    this.buildCoverPoints();
    this.buildPointVisuals();
    this.buildExplosives();
    this.validateNavEdges();
  }

  /* ---------------- 基础几何记录 ---------------- */
  private addInst(kind: InstKind, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, o: BuildOpts = {}): void {
    this.insts.push({ kind, x, y, z, sx, sy, sz, color, rotY: o.rotY, rotX: o.rotX, rotZ: o.rotZ, shadow: o.shadow ?? true });
  }
  private addColliderBox(minX: number, maxX: number, minZ: number, maxZ: number, minY: number, maxY: number, cover?: 'high' | 'low'): void {
    this.colliders.push({ kind: 'box', minX, maxX, minZ, maxZ, x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, r: Math.max((maxX - minX) / 2, (maxZ - minZ) / 2), minY, maxY, cover });
    if (Math.min(maxX - minX, maxZ - minZ) > 2.4 && (maxY - minY) > 1.2) this.mapRects.push({ minX, maxX, minZ, maxZ });
  }
  private box(x: number, z: number, baseY: number, w: number, h: number, d: number, color: number, o: BuildOpts & { collide?: boolean } = {}): void {
    this.addInst('box', x, baseY + h / 2, z, w, h, d, color, o);
    if (o.collide !== false) this.addColliderBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, baseY, baseY + h, o.cover);
  }
  private groundBox(x: number, z: number, w: number, h: number, d: number, color: number, o: BuildOpts & { collide?: boolean } = {}, sink = 0.15): void {
    const gy = ridgeTerrain(x, z) - sink;
    this.box(x, z, gy, w, h + sink, d, color, o);
  }
  private cyl(x: number, z: number, baseY: number, r: number, h: number, color: number, o: BuildOpts & { collide?: boolean } = {}): void {
    this.addInst('cyl', x, baseY + h / 2, z, r * 2, h, r * 2, color, o);
    if (o.collide !== false) this.colliders.push({ kind: 'cyl', x, z, r, minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, minY: baseY, maxY: baseY + h, cover: o.cover });
  }
  private roof(x: number, z: number, baseY: number, w: number, d: number, h: number, color: number, rotY = 0): void {
    this.addInst('prism', x, baseY, z, w, d, h, color, { rotY });
  }

  /* ---------------- WOBBLE-016：可破坏掩体（木箱 / 沙袋） ---------------- */
  /** 建一个可破坏掩体：独立 Mesh（不并入 InstancedMesh，便于单独变形/隐藏），碰撞体单独登记以便移除 */
  private addDestructible(kind: 'crate' | 'sandbag', x: number, z: number, w: number, h: number, d: number, color: number, cover: 'low' | 'high', hp: number, sink = 0.15): DestructibleDef {
    const baseY = ridgeTerrain(x, z) - sink;
    const H = h + sink;
    const cy = baseY + H / 2;
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, H, d), new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, cy, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    const col: Collider = {
      kind: 'box', minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2,
      x, z, r: Math.max(w, d) / 2, minY: baseY, maxY: baseY + H, cover,
    };
    this.colliders.push(col);
    const def: DestructibleDef = {
      id: this.destructibles.length, kind, x, y: cy, z, cy, w, h: H, d, color,
      hp, maxHp: hp, mesh, colliders: [col], coverIdxs: [], destroyed: false,
    };
    this.destructibles.push(def);
    return def;
  }
  /** 可破坏沙袋（沿用原 groundBox 的几何参数：w×h×d，视觉含 0.15 下沉） */
  private dSandbag(x: number, z: number, w: number, h: number, d: number, color = 0x9a8f7d, hp = 260): void {
    this.addDestructible('sandbag', x, z, w, h, d, color, 'low', hp);
  }
  /** 可破坏木箱（hp 低、怕子弹也怕炸） */
  private dCrate(x: number, z: number, w: number, h: number, d: number, color = 0x8a6b4c, cover: 'low' | 'high' = 'low', hp = 110): void {
    this.addDestructible('crate', x, z, w, h, d, color, cover, hp);
  }
  /** WOBBLE-016：摧毁一处掩体——移除碰撞、标记掩体点失效、网格压扁成残骸并变暗 */
  destroyDestructible(def: DestructibleDef): void {
    if (def.destroyed) return;
    def.destroyed = true;
    def.hp = 0;
    for (const col of def.colliders) {
      const ci = this.colliders.indexOf(col);
      if (ci >= 0) this.colliders.splice(ci, 1);
    }
    for (const idx of def.coverIdxs) {
      const cp = this.coverPoints[idx];
      if (cp) cp.removed = true;
    }
    const m = def.mesh;
    m.scale.set(1.12, 0.16, 1.14);
    m.position.y = def.cy - def.h / 2 + def.h * 0.07;
    m.rotation.z = (def.id % 2 ? 1 : -1) * 0.05;
    m.rotation.y = ((def.id * 37) % 11 - 5) * 0.03;
    (m.material as THREE.MeshLambertMaterial).color.setHex(def.color).multiplyScalar(0.62);
  }
  /** WOBBLE-016：恢复全部可破坏掩体（新开一局 / resetMatch） */
  restoreDestructibles(): void {
    for (const def of this.destructibles) {
      for (const col of def.colliders) if (!this.colliders.includes(col)) this.colliders.push(col);
      for (const idx of def.coverIdxs) {
        const cp = this.coverPoints[idx];
        if (cp) cp.removed = false;
      }
      def.destroyed = false;
      def.hp = def.maxHp;
      const m = def.mesh;
      m.scale.set(1, 1, 1);
      m.position.set(def.x, def.cy, def.z);
      m.rotation.set(0, 0, 0);
      (m.material as THREE.MeshLambertMaterial).color.setHex(def.color);
    }
  }

  /* ---------------- 地形网格 ---------------- */
  private buildTerrainMesh(): void {
    const X0 = -236, X1 = 236, Z0 = -154, Z1 = 150, NX = 148, NZ = 96;
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const cA = new THREE.Color(), cB = new THREE.Color();
    for (let j = 0; j <= NZ; j++) {
      const z = lerp(Z0, Z1, j / NZ);
      for (let i = 0; i <= NX; i++) {
        const x = lerp(X0, X1, i / NX);
        const y = ridgeTerrain(x, z);
        pos.push(x, y, z);
        const dhx = ridgeTerrain(x + 1.6, z) - ridgeTerrain(x - 1.6, z);
        const dhz = ridgeTerrain(x, z + 1.6) - ridgeTerrain(x, z - 1.6);
        const slope = Math.hypot(dhx, dhz) / 3.2;
        const n = hash2(x * 0.7, z * 0.7);
        cA.setHex(COL.grass);
        if (n > 0.5) cA.lerp(cB.setHex(COL.grassDry), (n - 0.5) * 0.8);
        // 林地与北山脊深色
        if (z < -74) cA.lerp(cB.setHex(0x566b50), clamp((-74 - z) / 46, 0, 1) * 0.55);
        // WOBBLE-007：林带地表压暗（D 外缘森林 / 折岭西林 / 东岭林坡），从远处能读出林线
        for (const f of [[20, 46, 30], [-34, 52, 30], [-78, -58, 26], [44, -42, 28], [98, -52, 30], [70, 8, 26]] as [number, number, number][]) {
          const fd = Math.hypot(x - f[0], z - f[1]);
          if (fd < f[2]) cA.lerp(cB.setHex(0x4f6648), (1 - fd / f[2]) * 0.5);
        }
        // 陡坡露岩
        if (slope > 0.38) cA.lerp(cB.setHex(COL.rock), clamp((slope - 0.38) / 0.5, 0, 1) * 0.9);
        // 高海拔山脊浅岩/草甸
        if (y > 18) cA.lerp(cB.setHex(0x777c68), clamp((y - 18) / 16, 0, 1) * 0.6);
        // 果园浅坳更亮黄绿
        const od = Math.hypot(x + 62, z - 1);
        if (od < 30) cA.lerp(cB.setHex(0x8aa362), (1 - od / 30) * 0.6);
        // 采石场浅岩与灰土
        const qd = Math.hypot(x - 110, z + 12);
        if (qd < 52) cA.lerp(cB.setHex(0x9b9587), (1 - qd / 52) * 0.8);
        // D 货场煤渣/道砟
        const dd = Math.hypot((x - 21) * 0.8, z - 70);
        if (dd < 28) cA.lerp(cB.setHex(0x80796c), (1 - dd / 28) * 0.75);
        // 河床与岸滩
        const rd = Math.abs(x - riverX(z));
        if (rd < 8.5 && y < riverBedY(z) + 1.7) cA.lerp(cB.setHex(0x9a927d), clamp((8.5 - rd) / 5, 0, 1) * 0.85);
        // 南堤草坡略深
        if (rySlopeHelper(x, z)) cA.lerp(cB.setHex(0x677a57), 0.35);
        col.push(cA.r, cA.g, cA.b);
      }
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    const mesh = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true }));
    mesh.receiveShadow = true;
    mesh.name = 'ridge006r-terrain';
    this.scene.add(mesh);
  }

  private buildWater(): void {
    const pos: number[] = [], idx: number[] = [];
    const zs: number[] = [];
    for (let z = -112; z <= 112; z += 2) zs.push(z);
    for (let i = 0; i < zs.length; i++) {
      const z = zs[i], cx = riverX(z), w = 3.1 - 0.8 * sstep(8, 22, Math.abs(z - 4));
      const y = riverBedY(z) + 0.34;
      pos.push(cx - w, y, z, cx + w, y, z);
      if (i > 0) { const a = (i - 1) * 2, b = a + 1, c = i * 2, d = c + 1; idx.push(a, c, b, b, c, d); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: 0x4fa6c6, transparent: true, opacity: 0.76 }));
    m.receiveShadow = true;
    this.scene.add(m);
  }

  private buildRoads(): void {
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    const c = new THREE.Color();
    for (const road of RIDGE_ROAD_LIST) {
      const pts = sampleSmoothRidge(road.pts, 2.4);
      c.setHex(road.color ?? COL.road);
      const base = pos.length / 3;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 1)];
        let dx = p1.x - p0.x, dz = p1.z - p0.z; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l;
        const nx = -dz * road.width / 2, nz = dx * road.width / 2;
        const lx = p.x + nx, lz = p.z + nz, rx = p.x - nx, rz = p.z - nz;
        const ly = (ridgeBridgeSurface(lx, lz) ?? ridgeTerrain(lx, lz)) + 0.05;
        const ry = (ridgeBridgeSurface(rx, rz) ?? ridgeTerrain(rx, rz)) + 0.05;
        pos.push(lx, ly, lz, rx, ry, rz);
        const shade = 0.88 + 0.12 * hash2(i * 0.9 + road.pts[0][0], p.z);
        col.push(c.r * shade, c.g * shade, c.b * shade, c.r * shade, c.g * shade, c.b * shade);
        if (i > 0) { const a = base + (i - 1) * 2, b = a + 1, cc = base + i * 2, d = cc + 1; idx.push(a, cc, b, b, cc, d); }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.setIndex(idx); g.computeVertexNormals();
    const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }));
    m.receiveShadow = true;
    this.scene.add(m);
  }

  /* ---------------- 建筑构件 ---------------- */
  private house(x: number, z: number, w: number, d: number, h: number, wall: number, roof: number, opts: { open?: boolean; doors?: ('n' | 's' | 'e' | 'w')[]; floors?: number; trim?: number; windows?: boolean } = {}): void {
    const base = ridgeTerrain(x, z) - 0.15;
    const t = 0.55, doorW = 2.3, doorH = 2.45;
    this.box(x, z, base - 0.9, w + 0.7, 1.0, d + 0.7, COL.concreteDark, { collide: false });
    if (!opts.open) {
      this.box(x, z, base, w, h, d, wall, { cover: 'high' });
      const trim = opts.trim ?? COL.woodDark;
      this.box(x, z, base, w + 0.14, 0.3, d + 0.14, COL.concreteDark, { collide: false, shadow: false });
      this.box(x, z, base + h - 0.26, w + 0.2, 0.26, d + 0.2, trim, { collide: false });
      if (opts.windows !== false) {
        const wy = base + Math.min(h * 0.56, 2.2);
        const fz = z + d / 2 + 0.04;
        for (const wx of [-w * 0.28, w * 0.28]) {
          this.box(x + wx, fz, wy - 0.45, 1.0, 0.9, 0.09, 0x27343e, { collide: false, shadow: false });
          this.box(x + wx, fz + 0.04, wy + 0.48, 1.25, 0.13, 0.16, trim, { collide: false, shadow: false });
          this.box(x + wx, fz + 0.04, wy - 0.57, 1.25, 0.13, 0.22, 0xded5c2, { collide: false, shadow: false });
        }
        // 正门与门框（南立面）
        this.box(x, fz + 0.03, base + 0.05, 1.15, 2.15, 0.1, 0x5b4330, { collide: false, shadow: false });
        this.box(x, fz + 0.07, base + 2.22, 1.5, 0.16, 0.2, trim, { collide: false, shadow: false });
        // 山墙/侧窗，避免大面空墙
        for (const sx of [-1, 1]) {
          const ex = x + sx * (w / 2 + 0.04);
          for (const wz of [-d * 0.2, d * 0.2]) {
            this.box(ex, z + wz, wy - 0.4, 0.09, 0.82, 0.85, 0x27343e, { collide: false, shadow: false });
            this.box(ex + sx * 0.02, z + wz, wy - 0.52, 0.14, 0.12, 1.05, 0xded5c2, { collide: false, shadow: false });
          }
        }
        this.box(x, z, base + 0.02, w + 0.12, 0.55, d + 0.12, 0x9d988c, { collide: false, shadow: false });
      }
      this.roof(x, z, base + h, w + 1.0, d + 1.0, Math.max(1.1, Math.min(2.2, d * 0.22)), roof);
      return;
    }
    const doors = new Set(opts.doors ?? ['s']);
    const wallSeg = (ax: number, az: number, bx: number, bz: number, alongX: boolean) => {
      const cx = (ax + bx) / 2, cz = (az + bz) / 2, len = alongX ? Math.abs(bx - ax) : Math.abs(bz - az);
      if (len < 0.2) return;
      if (alongX) this.box(cx, cz, base, len, h, t, wall, { cover: 'high' });
      else this.box(cx, cz, base, t, h, len, wall, { cover: 'high' });
    };
    const sideWithDoor = (side: 'n' | 's' | 'e' | 'w') => {
      const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2;
      if (side === 'n' || side === 's') {
        const zz = side === 'n' ? z0 + t / 2 : z1 - t / 2;
        if (!doors.has(side)) { wallSeg(x0, zz, x1, zz, true); return; }
        const dw = Math.min(doorW, w * 0.5);
        wallSeg(x0, zz, x - dw / 2, zz, true);
        wallSeg(x + dw / 2, zz, x1, zz, true);
        this.box(x, zz, base + doorH, dw, h - doorH, t, wall, { collide: false });
        this.addColliderBox(x - dw / 2, x + dw / 2, zz - t / 2, zz + t / 2, base + doorH, base + h, 'high');
      } else {
        const xx = side === 'w' ? x0 + t / 2 : x1 - t / 2;
        if (!doors.has(side)) { wallSeg(xx, z0, xx, z1, false); return; }
        const dw = Math.min(doorW, d * 0.55);
        wallSeg(xx, z0, xx, z - dw / 2, false);
        wallSeg(xx, z + dw / 2, xx, z1, false);
        this.box(xx, z, base + doorH, t, h - doorH, dw, wall, { collide: false });
        this.addColliderBox(xx - t / 2, xx + t / 2, z - dw / 2, z + dw / 2, base + doorH, base + h, 'high');
      }
    };
    for (const s of ['n', 's', 'e', 'w'] as const) sideWithDoor(s);
    this.box(x, z, base, w - 0.4, 0.14, d - 0.4, COL.concreteDark, { collide: false, shadow: false });
    this.roof(x, z, base + h, w + 1.1, d + 1.1, Math.max(1.1, Math.min(2.2, d * 0.2)), roof);
  }
  private canopy(x: number, z: number, w: number, d: number, h: number, color = COL.steelDark): void {
    const base = ridgeTerrain(x, z) - 0.1;
    const px = w / 2 - 0.35, pz = d / 2 - 0.35;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.box(x + sx * px, z + sz * pz, base, 0.32, h, 0.32, color, { cover: 'low' });
    this.box(x, z, base + h, w + 0.4, 0.22, d + 0.4, 0x6d7a80, { collide: false });
    this.roof(x, z, base + h + 0.22, w + 0.6, d + 0.6, 0.85, 0x52636b);
  }
  private basin(x: number, z: number, w: number, d: number, h: number, wall: number): void {
    const base = ridgeTerrain(x, z) - 0.08;
    const t = 0.55;
    this.box(x, z - d / 2 + t / 2, base, w, h, t, wall, { cover: 'low' });
    this.box(x, z + d / 2 - t / 2, base, w, h, t, wall, { cover: 'low' });
    this.box(x - w / 2 + t / 2, z, base, t, h, d, wall, { cover: 'low' });
    this.box(x + w / 2 - t / 2, z, base, t, h, d, wall, { cover: 'low' });
    this.box(x, z, base + h - 0.16, w - t, 0.1, d - t, 0x3f96b7, { collide: false, shadow: false });
  }

  /* ---------------- 西/东基地（各两门） ---------------- */
  private buildBases(): void {
    const wall = COL.steelDark, post = COL.woodDark;
    // 西营：围墙 x[-170,-146] z[8,30]，东北与东南留两道门
    this.box(-161.5, 8, ridgeTerrain(-161.5, 8) - 0.2, 17, 2.6, 0.5, wall, { cover: 'high' });
    this.box(-146, 19, ridgeTerrain(-146, 19) - 0.2, 0.5, 2.6, 10, wall, { cover: 'high' });
    this.box(-161.5, 30, ridgeTerrain(-161.5, 30) - 0.2, 17, 2.6, 0.5, wall, { cover: 'high' });
    this.box(-170, 19, ridgeTerrain(-170, 19) - 0.2, 0.6, 3.0, 22, wall, { cover: 'high' });
    for (const [px, pz] of [[-152, 8], [-146, 13.5], [-146, 24.5], [-152, 30], [-170, 8], [-170, 30]]) this.groundBox(px, pz, 0.65, 3.3, 0.65, post, { cover: 'high' });
    // 两道门的沙袋/路障错开（不堵门）
    this.dSandbag(-140, 6.6, 4.2, 1.05, 0.9); // WOBBLE-027：北移 2.6m 让开 W_gate_n→W_n1 出口走廊
    this.dSandbag(-141, 35, 3.8, 1.05, 0.9);
    // 西营补给棚与哨箱
    this.canopy(-165, 25.5, 5.0, 4.0, 2.7);
    this.dCrate(-164, 12, 2.2, 1.4, 1.6, 0x7b6a51, 'high', 150);
    // 东营：围墙 x[145,170] z[-28,-8]，西北/西南留门
    this.box(157.5, -28, ridgeTerrain(157.5, -28) - 0.2, 17, 2.6, 0.5, wall, { cover: 'high' });
    this.box(145, -18, ridgeTerrain(145, -18) - 0.2, 0.5, 2.6, 9, wall, { cover: 'high' });
    this.box(157.5, -8, ridgeTerrain(157.5, -8) - 0.2, 17, 2.6, 0.5, wall, { cover: 'high' });
    this.box(170, -18, ridgeTerrain(170, -18) - 0.2, 0.6, 3.0, 20, wall, { cover: 'high' });
    for (const [px, pz] of [[153, -28], [145, -23.2], [145, -12.8], [153, -8], [170, -28], [170, -8]]) this.groundBox(px, pz, 0.65, 3.3, 0.65, post, { cover: 'high' });
    this.dSandbag(139, -5, 4.0, 1.05, 0.9);
    this.dSandbag(139, -32, 3.6, 1.05, 0.9);
    this.canopy(161.5, -11.5, 5.0, 4.0, 2.7);
    this.dCrate(164, -23, 2.2, 1.4, 1.6, 0x7b6a51, 'high', 150);
  }

  /* ---------------- A 河谷镇（旧车行后院旗） ---------------- */
  private buildTown(): void {
    // 北排：三栋错落民居；N1 与 N2 之间、N2 与 N3 之间留后巷
    this.house(-125, -1, 10, 6, 4.1, COL.wallWarm, COL.roofRed, { trim: COL.woodDark });
    this.house(-112, -1, 8, 6, 5.2, COL.wallGrey, COL.roofSlate, { windows: true });
    this.house(-94, 0, 8, 6, 3.8, COL.wallOchre, COL.roofLime, { trim: COL.wood });
    // 南排：西/东两栋 + 中间留 10m 后巷直通旗院
    this.house(-123, 24, 8, 6, 3.8, COL.wallWarm, COL.roofRed, { trim: COL.woodDark });
    this.house(-105, 24, 7, 6, 4.6, COL.wallGrey, COL.roofSlate);
    this.house(-93, 21, 8, 5, 3.4, COL.wallOchre, COL.roofLime);
    // 旧车行：可穿行（西巷→店内→东门→旗院）
    this.house(-119, 11, 8, 7, 3.4, 0xbba989, COL.roofRed, { open: true, doors: ['w', 'e'], trim: COL.woodDark });
    // 车行背墙遮雨棚与旧卡车残骸（低掩体）
    this.canopy(-124, 15.5, 3.8, 3.2, 2.5);
    this.groundBox(-127.5, 19.5, 4.6, 1.45, 2.0, 0x6d7b68, { cover: 'high' });
    this.dCrate(-114.5, 4.5, 2.0, 1.0, 1.0, 0x8a6b4c);
    this.dCrate(-97.5, 8.5, 1.6, 0.95, 1.6, 0x8a6b4c);
    this.dCrate(-102, 15.5, 1.8, 1.25, 1.3, 0x7e8b6a, 'high', 140);
    // 镇后矮院墙：只做 3 段错口，供后巷切入
    this.groundBox(-100, 16.5, 6.5, 1.0, 0.45, COL.wallGrey, { cover: 'low' });
    this.groundBox(-90, 15, 0.45, 1.0, 5.0, COL.wallGrey, { cover: 'low' });
    this.groundBox(-131.5, 18, 0.45, 1.1, 5.0, COL.wallWarm, { cover: 'low' });
    // 钟楼地标（A 北侧）
    const tb = ridgeTerrain(RIDGE_TOWER.x, RIDGE_TOWER.z) - 0.2;
    this.box(RIDGE_TOWER.x, RIDGE_TOWER.z, tb, 3.8, RIDGE_TOWER.height, 3.8, 0xb8aa93, { cover: 'high' });
    this.box(RIDGE_TOWER.x, RIDGE_TOWER.z - 1.95, tb + 11.8, 1.6, 1.6, 0.14, 0xefe6cf, { collide: false, shadow: false });
    this.addInst('cone', RIDGE_TOWER.x, tb + RIDGE_TOWER.height + 1.6, RIDGE_TOWER.z, 4.9, 3.2, 4.9, 0x5c4b43);
    this.cyl(RIDGE_TOWER.x, RIDGE_TOWER.z, tb + RIDGE_TOWER.height + 3.1, 0.16, RIDGE_TOWER.antenna, 0x3b4047, { collide: false });
    // 果园石阶与梯田矮墙（A→B 方向）
    for (let i = 0; i < 5; i++) this.groundBox(-99 + i * 0.4, -10 - i * 2.2, 3.2, 0.28, 0.8, 0xaca391, { collide: false, shadow: false });
    this.groundBox(-82, -11, 0.4, 0.9, 9, 0x9b9282, { cover: 'low' });
    this.groundBox(-76, -8, 0.4, 0.9, 6, 0x9b9282, { cover: 'low' });
    // 镇口沙袋与木箱（错开，不沿街排墙）
    this.dSandbag(-128, 9, 2.8, 1.0, 0.9);
    this.dSandbag(-111, 33, 3.4, 1.0, 0.85);
    this.dCrate(-91, 5, 1.5, 1.1, 1.5, 0x8a6b4c, 'high', 140);
  }

  /* ---------------- B 山腰泵站 ---------------- */
  private buildPumpStation(): void {
    // 泵房：可穿行（西林坡→泵房通道→后院）
    this.house(-30, -70, 10, 7, 3.3, 0xa8ada6, COL.roofSlate, { open: true, doors: ['w', 'e'], trim: COL.steelDark });
    // 水池（低墙，院内西侧）
    this.basin(-15.5, -59.8, 6.2, 4.4, 0.95, 0xb3b1a5);
    // 高水塔（远看塔顶，近看水池；位置不挡旗院）
    const wtX = -14.5, wtZ = -74;
    const wb = ridgeTerrain(wtX, wtZ) - 0.3;
    for (const [ox, oz] of [[-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8], [1.8, 1.8]]) this.cyl(wtX + ox, wtZ + oz, wb, 0.16, 8.2, COL.steelDark, { collide: false });
    this.cyl(wtX, wtZ, wb + 7.9, 2.65, 2.6, 0x7f9aa8, { cover: 'high' });
    this.addInst('cone', wtX, wb + 11.0, wtZ, 5.8, 1.6, 5.8, COL.steelDark);
    this.cyl(wtX, wtZ, wb + 10.5, 0.15, 1.6, 0x3b4047, { collide: false });
    // 双管线：水池→泵房→北坡（视觉件，不拦路）
    this.box(-23.5, -64.2, ridgeTerrain(-23.5, -64.2) + 0.25, 7.8, 0.28, 0.28, 0x6f878d, { collide: false, shadow: false });
    this.box(-30, -68.3, ridgeTerrain(-30, -68.3) + 2.8, 0.3, 0.3, 5.4, 0x6f878d, { collide: false, shadow: false });
    this.box(-30, -73.8, ridgeTerrain(-30, -73.8) + 2.8, 0.3, 0.3, 4.2, 0x6f878d, { collide: false, shadow: false });
    this.groundBox(-35, -64.5, 1.9, 1.5, 1.9, 0x7f8a7a, { cover: 'high' });
    // 007：罐体西移，让开 B 南入口导航走廊（原先整条 B_s→B 被 1.35m 高的罐体判死）
    this.groundBox(-30.5, -63.5, 2.0, 1.35, 1.3, 0x5f7f86, { cover: 'high' });
    // 院墙错口与沙袋（旗圈(-22,-65) 周围留 3m 净空）
    this.dSandbag(-27.5, -55.2, 2.6, 1.0, 0.5, 0x9e9b8f); // WOBBLE-027：缩短并北移 4.3m，让开 B 南口 B_s→B 直线走廊
    this.dSandbag(-10.5, -67, 0.5, 1.1, 4.2, 0x9e9b8f);
    this.dSandbag(-19.5, -70.5, 0.5, 1.0, 3.4, 0x9e9b8f);
    // 南岩肩观察位（低矮石堆）
    for (let i = 0; i < 5; i++) {
      const x = -45 + i * 4.2, z = -23 - i * 0.6 + (i % 2) * 1.2;
      const gy = ridgeTerrain(x, z) - 0.2;
      this.addInst('cyl', x, gy + 0.6, z, 2.6 + (i % 2) * 0.8, 1.3, 2.2 + (i % 2) * 0.5, COL.rock, { shadow: true });
      if (i === 1 || i === 3) this.colliders.push({ kind: 'cyl', x, z, r: 1.05, minX: x - 1.05, maxX: x + 1.05, minZ: z - 1.05, maxZ: z + 1.05, minY: gy, maxY: gy + 1.2, cover: 'low' });
    }
    // 林坡石块
    for (const [rx, rz, r] of [[-58, -38, 1.2], [-44, -34, 1.0], [-66, -28, 0.9], [-36, -43, 0.8]]) this.groundRock(rx, rz, r, 'low');
  }

  private groundRock(x: number, z: number, r: number, cover?: 'high' | 'low', color = COL.rock): void {
    const gy = ridgeTerrain(x, z) - r * 0.45;
    this.addInst('cyl', x, gy + r * 0.75, z, r * 2.1, r * 1.5, r * 1.9, color, { shadow: true, rotY: hash2(x, z) * 3 });
    if (cover) this.colliders.push({ kind: 'cyl', x, z, r: r * 0.95, minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, minY: gy + r * 0.2, maxY: gy + r * 1.25, cover });
  }

  /* ---------------- C 断桥海关 ---------------- */
  private buildCustoms(): void {
    // 东岸关楼（两层，远看轮廓；不压桥面）
    this.house(13, -1.5, 8, 5, 5.4, 0xc8bea6, COL.roofSlate, { trim: COL.steelDark });
    this.box(13, 1.15, ridgeTerrain(13, 1) + 5.1, 4.2, 0.55, 0.2, 0x8a3e33, { collide: false, shadow: false });
    // 桥西侧检查棚（开放棚，旗院低一层）
    this.canopy(-13.5, -1.5, 5.6, 4.2, 2.8);
    // 查验台/文书柜：旗圈(-7,-5) 周围保持净空，掩体放边缘
    this.dCrate(-15.5, -7.5, 1.8, 1.05, 1.1, 0x8a6b4c);
    this.groundBox(-3.2, -0.2, 1.8, 1.2, 1.1, 0x7e8a78, { cover: 'high' });
    this.dSandbag(-1.5, -9.0, 2.2, 0.95, 1.0);
    this.dSandbag(-10, 2.2, 3.4, 0.95, 0.9);
    this.groundBox(-20, -1.5, 0.5, 1.1, 4.5, COL.wallGrey, { cover: 'low' });
    this.groundBox(-12, -10.2, 0.5, 1.1, 2.8, COL.wallGrey, { cover: 'low' });
    // 桥西端桥台加固块（贴地，不悬空；不做平行胸墙）
    const gbW = MAIN_BRIDGE_Z(-20) - 3.4;
    this.groundBox(-20, gbW - 0.8, 2.2, 0.6, 1.0, COL.concreteDark, { cover: 'low' });
    // 低路出口：溪岸石墩/浅滩标识（可走，不堵浅渡）
    this.groundRock(-12, 7.5, 1.0, 'low');
    this.groundRock(2.4, 9.5, 0.8, undefined);
    this.groundRock(-27, 9, 1.1, 'low');
    this.dSandbag(-9, 9.5, 2.4, 0.9, 0.85);
    // 东岸院沙袋与残垣
    this.dSandbag(31, -3.5, 3.2, 1.0, 0.9);
    this.dSandbag(24, -12.5, 3.0, 1.0, 0.9);
  }

  /* ---------------- D 铁路货场 ---------------- */
  private buildRailYard(): void {
    // 两座错开货棚：西棚可穿行（D_w→棚内→旗院）
    this.house(13, 68, 8, 14, 4.1, 0xb1a48f, 0x7c8582, { open: true, doors: ['w', 'e'], trim: COL.steelDark });
    this.house(30, 77, 10, 10, 4.7, 0xa99c88, 0x6f7778, { trim: COL.steelDark });
    // 橙龙门吊（南侧，跨两股道）
    const gY = ridgeTerrain(24, 84);
    for (const gx of [16, 32]) {
      this.box(gx, 84, gY - 0.2, 0.7, 9.2, 0.7, COL.orange, { cover: 'high' });
      this.box(gx, 84, gY - 0.2, 1.8, 0.5, 2.6, 0x9c5e26, { collide: false });
    }
    this.box(24, 84, gY + 8.6, 18.5, 0.55, 0.85, COL.orange, { collide: false });
    this.box(24, 84, gY + 9.2, 3.0, 0.6, 0.7, 0x5b4b3a, { collide: false });
    // 半低站台
    this.box(39, 72, ridgeTerrain(39, 72) - 0.1, 12, 0.85, 7, 0x9d9688, { cover: 'low' });
    this.box(35, 72, ridgeTerrain(35, 72) + 0.75, 1.6, 0.65, 3.2, 0x7a6a55, { cover: 'low' });
    // 货箱/车皮：沿边缘，不摆迷宫
    for (const [cx, cz, w, d, col, h] of [
      [5.5, 55, 2.5, 5.2, 0xa35a45, 2.5], [1.5, 49, 2.5, 4.8, 0x516b78, 2.5], [44.5, 49, 4.8, 2.4, 0x8a6845, 2.2],
      [44, 67, 2.4, 4.6, 0x6b7580, 2.3], [7, 75, 2.3, 3.0, 0x6d7b68, 2.1], [27, 85, 3.2, 2.2, 0x8a5f43, 1.8],
    ] as [number, number, number, number, number, number][]) this.groundBox(cx, cz, w, h, d, col, { cover: 'high' });
    // 站台工具箱/沙袋/矮墙错口
    this.dSandbag(18, 61, 2.8, 0.95, 0.95);
    this.dSandbag(23, 76, 2.4, 0.95, 0.9);
    this.groundBox(9, 62, 0.45, 1.1, 3.6, COL.wallGrey, { cover: 'low' });
    this.groundBox(35, 63, 0.45, 1.1, 4.2, COL.wallGrey, { cover: 'low' });
    // 道轨与枕木（视觉）
    for (let x = -66; x <= 56; x += 5.5) {
      const z = railZ(x);
      const y = ridgeTerrain(x, z) + 0.08;
      this.addInst('box', x, y + 0.08, z, 4.5, 0.12, 2.8, 0x746b5e, { shadow: false });
      for (const off of [-0.85, 0.85]) this.addInst('box', x, y + 0.18, z + off, 5.5, 0.1, 0.16, 0x50565c, { shadow: false });
    }
  }

  /* ---------------- E 采石场 ---------------- */
  private buildQuarry(): void {
    // 碎石机棚（深色矿棚，旗院北侧）
    this.house(118, -21, 9, 7, 4.5, 0x6c7378, 0x4d555b, { trim: COL.steelDark });
    // 输送机（从上层台阶斜向破碎棚）
    const gy = ridgeTerrain(104, -29);
    const c1 = { x: 101.5, y: gy + 1.2, z: -28.5 }, c2 = { x: 111.5, y: gy + 1.8, z: -22.5 };
    const mx = (c1.x + c2.x) / 2, mz = (c1.z + c2.z) / 2, ml = Math.hypot(c2.x - c1.x, c2.z - c1.z);
    const ang = Math.atan2(c2.z - c1.z, c2.x - c1.x);
    this.addInst('box', mx, gy + 2.1, mz, ml, 0.32, 1.1, 0x5d676c, { rotY: -ang, rotZ: 0.12, shadow: false });
    for (const [px, pz] of [[101.5, -28.5], [106.5, -25.5], [111.5, -22.5]]) this.groundBox(px, pz, 0.36, 2.2, 0.36, COL.steelDark, { cover: 'low' });
    // 料仓/矿车/碎石堆
    this.groundBox(99, -19, 2.6, 1.2, 2.6, 0x7d8588, { cover: 'high' });
    this.groundBox(121, -8, 2.2, 1.0, 2.2, 0x6b7377, { cover: 'high' });
    this.addInst('cone', 95, ridgeTerrain(95, -11) + 0.5, -11, 4.2, 1.8, 4.2, 0x989182, { shadow: true });
    this.addInst('cone', 127, ridgeTerrain(127, -15) + 0.5, -15, 4.8, 2.0, 4.8, 0x989182, { shadow: true });
    // 两级硝壁/浅岩台阶：西、北、东三面围出下院，每侧留开口
    const walls: [number, number, number, number, number][] = [
      [92, -25, 9, 4.0, 1.25], [104, -37, 14, 4.2, 1.4], [122, -36, 10, 4.2, 1.3],
      [134, -44, 5.0, 3.8, 3.0], [135, -7, 4.5, 3.6, 1.4], [91, 1, 8, 3.6, 1.3], [122, 2, 7, 3.0, 2.6],
    ];
    for (const [wx, wz, ww, wh, wd] of walls) this.groundRockBlock(wx, wz, ww, wh, wd);
    // 矿区矮墙/掩体错落
    this.dSandbag(105, -8, 3.0, 0.95, 0.9);
    this.groundBox(114, 2, 0.45, 1.1, 3.8, COL.wallGrey, { cover: 'low' });
    this.dCrate(103, -17, 2.4, 1.05, 1.8, 0x8a6b4c);
  }
  private groundRockBlock(x: number, z: number, w: number, h: number, d: number): void {
    const gy = ridgeTerrain(x, z) - 0.35;
    this.addInst('box', x, gy + h / 2, z, w, h, d, COL.rockLight, { shadow: true, rotY: (hash2(x, z) - 0.5) * 0.25 });
    this.addColliderBox(x - w / 2, x + w / 2, z - d / 2, z + d / 2, gy, gy + h, 'high');
  }

  /* ---------------- C 主桥、南溪便桥、铁路路堤与涵洞顶 ---------------- */
  private buildBridgesAndCulvert(): void {
    // C 主桥：斜跨狭沟，分段板/栏杆（栏杆碰撞体不参与掩体生成，避免桥上停车）
    const segs = 8, x0 = MAIN_X0, x1 = MAIN_X1, sw = (x1 - x0) / segs;
    for (let i = 0; i < segs; i++) {
      const xm = x0 + sw * (i + 0.5), zm = MAIN_BRIDGE_Z(xm);
      this.addInst('box', xm, MAIN_DECK - 0.34, zm, sw + 0.08, 0.68, 8.2, i % 2 ? 0x99938a : 0xa19a8e, { shadow: true });
      this.addColliderBox(xm - sw / 2, xm + sw / 2, zm - 4.1, zm + 4.1, MAIN_DECK - 0.68, MAIN_DECK, undefined);
      for (const s of [-1, 1]) {
        const rz = zm + s * 4.0;
        this.addInst('box', xm, MAIN_DECK + 0.55, rz, sw + 0.05, 0.18, 0.32, 0x8f4638, { shadow: true });
        this.addInst('box', xm, MAIN_DECK + 0.05, rz, sw + 0.05, 0.9, 0.26, 0x7b3e34, { shadow: true });
        this.addColliderBox(xm - sw / 2, xm + sw / 2, rz - 0.16, rz + 0.16, MAIN_DECK, MAIN_DECK + 1.05, undefined);
      }
      this.addInst('box', xm, MAIN_DECK + 0.2, zm + 0.02, 0.16, 0.44, 8.0, 0x5b6065, { shadow: false });
    }
    // 引道坡板（视觉，实体由地形 + bridgeSurface 坡承担）
    this.addInst('box', -19.8, 7.02, MAIN_BRIDGE_Z(-19.8), 5.8, 0.35, 7.8, 0x9b958a, { rotZ: -0.13, shadow: true });
    this.addInst('box', 20.8, 7.02, MAIN_BRIDGE_Z(20.8), 5.8, 0.35, 7.8, 0x9b958a, { rotZ: 0.13, shadow: true });
    // 桥墩（沟底两座）
    for (const px of [-7, 8]) {
      const pz = MAIN_BRIDGE_Z(px);
      const gy = ridgeTerrain(px, pz) - 0.4;
      const hh = MAIN_DECK - 0.68 - gy;
      this.addInst('cyl', px, gy + hh / 2, pz, 1.6, hh, 3.4, 0x8e887d, { shadow: true });
      this.colliders.push({ kind: 'cyl', x: px, z: pz, r: 1.1, minX: px - 1.1, maxX: px + 1.1, minZ: pz - 2.0, maxZ: pz + 2.0, minY: gy, maxY: gy + hh, cover: 'high' });
    }
    // 南溪钢便桥
    const pb = ridgeTerrain(-46, 57);
    this.addInst('box', -46, 3.11, 57, 21.0, 0.28, 7.8, 0x6b7a83, { shadow: true });
    this.addColliderBox(-56.5, -35.5, 53.1, 60.9, 2.97, 3.25, undefined);
    // 两端引桥坡板（与 ridgeBridgeSurface 的 6m 引桥一致，避免视觉悬空）
    this.addInst('box', -59.5, 3.42, 57, 6.5, 0.22, 7.4, 0x6f7e86, { rotZ: -0.235, shadow: true });
    this.addInst('box', -32.5, 3.42, 57, 6.5, 0.22, 7.4, 0x6f7e86, { rotZ: 0.235, shadow: true });
    for (const s of [-1, 1]) {
      const zz = 57 + s * 3.75;
      this.addInst('box', -46, 3.72, zz, 20.8, 0.12, 0.16, 0x4f5a61, { shadow: true });
      for (const px of [-55, -50.5, -46, -41.5, -37]) this.addInst('box', px, 3.55, zz, 0.14, 1.0, 0.14, 0x4f5a61, { shadow: false });
    }
    for (const px of [-53, -46, -39]) this.addInst('cyl', px, Math.max(1.2, pb - 0.2), 57, 2.4, 0.55, 2.4, 0x8a6845, { rotZ: Math.PI / 2, shadow: false });
    // 铁路路堤上的偏轴涵洞顶板（x≈38,z≈40；下方缺口已由 southEmbankment 地形切出）
    const top = ridgeTerrain(32, 40) - 0.1;
    this.addInst('box', 38, top + 0.15, 40, 9.6, 0.55, 4.8, 0x8d877c, { shadow: true });
    this.addColliderBox(33.2, 42.8, 37.6, 42.4, top - 0.1, top + 0.45, undefined);
    for (const sx of [33.6, 42.4]) this.box(sx, 40, ridgeTerrain(sx, 40) - 0.2, 0.7, Math.max(1.6, top - ridgeTerrain(sx, 40) + 0.4), 4.9, 0x837d72, { cover: 'high' });
    // 涵洞口警示柱
    this.groundBox(33.5, 35.5, 0.45, 1.1, 0.45, COL.yellow, { cover: 'low' });
    this.groundBox(42.5, 35.5, 0.45, 1.1, 0.45, COL.yellow, { cover: 'low' });
  }

  /* ---------------- 树木与岩石（成簇、留空地，不机械排） ---------------- */
  private buildScatter(): void {
    const reserved: { x: number; z: number; r: number }[] = [
      ...RIDGE_POINTS.map((p) => ({ x: p.x, z: p.z, r: 13 })),
      ...RIDGE_PADS.slice(5).map((p) => ({ x: p.x, z: p.z, r: p.r + 2 })),
    ];
    const nearRoad = (x: number, z: number, m: number): boolean => {
      for (const r of RIDGE_ROAD_LIST) for (let i = 0; i < r.pts.length - 1; i++) {
        if (segDist(x, z, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1]) < r.width / 2 + m) return true;
      }
      return false;
    };
    const nearNode = (x: number, z: number, m: number): boolean => {
      for (const n of NODES) if (Math.hypot(n.x - x, n.z - z) < m) return true;
      return false;
    };
    const blockedSpot = (x: number, z: number, r: number): boolean => {
      if (!ridgeInBounds(x, z, 2)) return true;
      if (nearRoad(x, z, r + 1.0) || nearNode(x, z, r + 2.0)) return true;
      for (const p of reserved) if (Math.hypot(p.x - x, p.z - z) < p.r + r) return true;
      const gy = ridgeTerrain(x, z);
      if (this.isBlocked(x, z, r, gy)) return true;
      // 不在河槽/陡坡/建筑上
      if (Math.abs(x - riverX(z)) < 7.5) return true;
      return false;
    };
    // 林带：北岭坡、B 西林、A 果园（成簇不排直线）、溪岸柳丛、东鞍、南堤
    const clusters: { x: number; z: number; r: number; n: number; kind: 'pine' | 'orchard' | 'willow' }[] = [
      { x: -150, z: -40, r: 28, n: 12, kind: 'pine' }, { x: -104, z: -55, r: 30, n: 14, kind: 'pine' },
      { x: -70, z: -78, r: 28, n: 11, kind: 'pine' }, { x: -128, z: -72, r: 22, n: 8, kind: 'pine' },
      { x: 30, z: -84, r: 24, n: 9, kind: 'pine' }, { x: 78, z: -70, r: 26, n: 10, kind: 'pine' },
      { x: 128, z: -66, r: 22, n: 8, kind: 'pine' }, { x: -74, z: -24, r: 16, n: 7, kind: 'pine' },
      { x: 20, z: 22, r: 15, n: 6, kind: 'pine' }, { x: 76, z: 62, r: 20, n: 7, kind: 'pine' },
      { x: -112, z: -25, r: 15, n: 8, kind: 'orchard' }, { x: -96, z: 22, r: 18, n: 8, kind: 'orchard' },
      { x: -45, z: 16, r: 18, n: 9, kind: 'orchard' }, { x: -75, z: 12, r: 15, n: 7, kind: 'orchard' },
      { x: 18, z: 82, r: 12, n: 5, kind: 'willow' }, { x: -30, z: 48, r: 11, n: 5, kind: 'willow' },
      { x: 55, z: 14, r: 12, n: 5, kind: 'willow' }, { x: 120, z: 20, r: 14, n: 5, kind: 'willow' },
      // WOBBLE-007：里海式林带——D 货场外缘森林、折岭西林、东岭北坡林，给步兵接近路线提供断视线与掩体。
      { x: 20, z: 46, r: 14, n: 7, kind: 'pine' }, { x: -32, z: 54, r: 13, n: 6, kind: 'pine' },
      { x: -46, z: 34, r: 13, n: 6, kind: 'pine' }, { x: 44, z: -42, r: 16, n: 8, kind: 'pine' },
      { x: 98, z: -52, r: 18, n: 7, kind: 'pine' }, { x: 70, z: 8, r: 14, n: 6, kind: 'pine' },
    ];
    let seed = 1337;
    const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    for (const cl of clusters) {
      let placed = 0, tries = 0;
      while (placed < cl.n && tries < cl.n * 14) {
        tries++;
        const ang = rnd() * Math.PI * 2, rad = Math.sqrt(rnd()) * cl.r;
        const x = cl.x + Math.cos(ang) * rad, z = cl.z + Math.sin(ang) * rad;
        if (blockedSpot(x, z, 1.5)) continue;
        if (cl.kind === 'orchard') {
          // 果园按近似等距但抖动，不呈标尺直线
          const gx = Math.round(x / 7.5) * 7.5 + (rnd() - 0.5) * 1.8, gz = Math.round(z / 8.0) * 8.0 + (rnd() - 0.5) * 1.8;
          if (blockedSpot(gx, gz, 1.5)) continue;
          this.addTree(gx, gz, 0.85 + rnd() * 0.25, 'orchard');
        } else this.addTree(x, z, 0.8 + rnd() * 0.55, cl.kind);
        placed++;
      }
    }
    // 半埋岩石：B 弧脊、河湾、采石场外沿、南堤脚
    const rockSpots: [number, number, number, number, 'high' | 'low' | undefined][] = [
      [-86, -37, 1.5, 0.9, 'high'], [-72, -31, 1.2, 0.7, 'low'], [-60, -28, 1.0, 0.6, undefined], [-48, -37, 1.35, 0.8, 'high'],
      [-32, -33, 1.0, 0.6, undefined], [-14, -42, 1.3, 0.8, 'low'], [8, -48, 1.1, 0.7, undefined], [25, -36, 1.3, 0.8, undefined],
      [-29, 5, 1.1, 0.7, 'low'], [1, 15, 1.0, 0.6, undefined], [18, 8, 0.9, 0.5, undefined], [-52, 46, 1.2, 0.7, 'low'],
      [-70, 61, 1.1, 0.6, undefined], [-8, 53, 1.3, 0.8, 'low'], [52, 34, 1.5, 0.95, 'high'], [68, 49, 1.2, 0.7, 'low'],
      [82, -40, 1.5, 1.0, 'high'], [95, -43, 1.2, 0.8, undefined], [67, -31, 1.0, 0.7, undefined], [90, 31, 1.2, 0.8, 'low'],
      [120, 17, 1.1, 0.7, undefined], [126, 5, 0.9, 0.6, undefined],
    ];
    for (const [rx, rz, r, h, cv] of rockSpots) {
      if (!ridgeInBounds(rx, rz, 2) || nearRoad(rx, rz, 0.8) || nearNode(rx, rz, 1.8)) continue;
      const gy = ridgeTerrain(rx, rz) - 0.35 * h;
      this.addInst('cyl', rx, gy + h * 0.55, rz, r * 2.1, h * 1.15, r * 1.7, hash2(rx, rz) > 0.5 ? COL.rock : COL.rockDark, { shadow: true, rotY: hash2(rx + 3, rz) * 3 });
      if (cv) this.colliders.push({ kind: 'cyl', x: rx, z: rz, r: r * 0.85, minX: rx - r, maxX: rx + r, minZ: rz - r, maxZ: rz + r, minY: gy, maxY: gy + h * 1.1, cover: cv });
      this.rockCount++;
    }
  }
  private addTree(x: number, z: number, scale: number, kind: 'pine' | 'orchard' | 'willow'): void {
    const gy = ridgeTerrain(x, z) - 0.12;
    const trunkH = (kind === 'orchard' ? 2.0 : kind === 'willow' ? 2.3 : 3.2) * scale;
    const trunkCol = kind === 'willow' ? 0x6f5d46 : 0x6d5138;
    this.addInst('cyl', x, gy + trunkH / 2, z, 0.42 * scale, trunkH, 0.42 * scale, trunkCol, { shadow: true });
    const leafCol = kind === 'orchard' ? 0x749b50 : kind === 'willow' ? 0x7ba361 : 0x476447;
    if (kind === 'pine') {
      this.addInst('cone', x, gy + trunkH + 1.25 * scale, z, 2.7 * scale, 2.9 * scale, 2.7 * scale, leafCol, { shadow: true });
      this.addInst('cone', x, gy + trunkH + 2.55 * scale, z, 2.0 * scale, 2.4 * scale, 2.0 * scale, 0x527152, { shadow: true });
    } else {
      this.addInst('cyl', x, gy + trunkH + 0.75 * scale, z, 2.7 * scale, 1.7 * scale, 2.7 * scale, leafCol, { shadow: true, rotY: hash2(x, z) * 3 });
      this.addInst('cyl', x + 0.55 * scale, gy + trunkH + 0.35 * scale, z - 0.3 * scale, 1.7 * scale, 1.2 * scale, 1.7 * scale, kind === 'willow' ? 0x86ab68 : 0x7fa45c, { shadow: true });
    }
    this.treeCount++;
    if (this.treeCount % 3 === 0) this.colliders.push({ kind: 'cyl', x, z, r: 0.34 * scale, minX: x - 0.4, maxX: x + 0.4, minZ: z - 0.4, maxZ: z + 0.4, minY: gy, maxY: gy + trunkH + 1.0 });
  }

  /* ---------------- 实例化网格刷出 ---------------- */
  private flushInstances(): void {
    const boxGeo = new THREE.BoxGeometry(1, 1, 1);
    const cylGeo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
    const coneGeo = new THREE.ConeGeometry(0.5, 1, 7);
    const prismGeo = (() => {
      const g = new THREE.BufferGeometry();
      const v = [
        -0.5, 0, -0.5, 0.5, 0, -0.5, 0.5, 0, 0.5, -0.5, 0, 0.5,
        -0.5, 1, 0, 0.5, 1, 0,
      ];
      const ids = [0, 4, 1, 1, 4, 5, 2, 5, 3, 3, 5, 4, 0, 3, 4, 1, 2, 5, 0, 1, 2, 0, 2, 3];
      const p: number[] = [];
      for (const id of ids) p.push(v[id * 3], v[id * 3 + 1], v[id * 3 + 2]);
      g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3));
      g.computeVertexNormals();
      return g;
    })();
    const mat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const obj = new THREE.Object3D(), col = new THREE.Color();
    for (const kind of ['box', 'cyl', 'cone', 'prism'] as InstKind[]) {
      const list = this.insts.filter((i) => i.kind === kind);
      if (!list.length) continue;
      const geo = kind === 'box' ? boxGeo : kind === 'cyl' ? cylGeo : kind === 'cone' ? coneGeo : prismGeo;
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      list.forEach((it, i) => {
        obj.position.set(it.x, it.y, it.z);
        obj.rotation.set(it.rotX ?? 0, it.rotY ?? 0, it.rotZ ?? 0);
        obj.scale.set(it.sx, it.sy, it.sz);
        obj.updateMatrix();
        mesh.setMatrixAt(i, obj.matrix);
        col.setHex(it.color); mesh.setColorAt(i, col);
      });
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.scene.add(mesh);
      this.staticTris += list.length * (kind === 'box' ? 12 : kind === 'cyl' ? 48 : kind === 'cone' ? 14 : 8);
    }
    this.insts.length = 0;
  }

  /* ---------------- 掩体点 ---------------- */
  private buildCoverPoints(): void {
    const seen: { x: number; z: number }[] = [];
    const tryAdd = (x: number, z: number, stance: 0 | 1, nx: number, nz: number, src: Collider) => {
      if (!ridgeInBounds(x, z, 0.8)) return;
      if (seen.some((s) => Math.hypot(s.x - x, s.z - z) < 1.35)) return;
      const gy = ridgeTerrain(x, z);
      if (this.isBlocked(x, z, 0.36, gy)) return;
      // 不贴桥面/不在河道水里
      const bs = ridgeBridgeSurface(x, z);
      if (bs !== null && Math.abs(bs - gy) < 2.4) return;
      if (Math.abs(x - riverX(z)) < 4.2) return;
      // 坡面太陡处不放静态掩体点
      const dh = Math.hypot(ridgeTerrain(x + 0.6, z) - gy, ridgeTerrain(x, z + 0.6) - gy);
      if (dh > 0.75) return;
      seen.push({ x, z });
      this.coverPoints.push({ x, y: gy, z, stance, coverIdx: this.coverPoints.length, nx, nz, protection: stance === 0 ? 'crouch-safe' : 'high-safe', srcCollider: src });
    };
    for (const c of this.colliders) {
      if (!c.cover) continue;
      const stance: 0 | 1 = c.cover === 'low' ? 0 : 1;
      const h = c.maxY - c.minY;
      if (c.kind === 'box') {
        const w = c.maxX - c.minX, d = c.maxZ - c.minZ;
        const nx = Math.max(1, Math.round(w / 3.6)), nz = Math.max(1, Math.round(d / 3.6));
        for (let i = 0; i < nx; i++) {
          const x = lerp(c.minX, c.maxX, (i + 0.5) / nx);
          tryAdd(x, c.minZ - 0.72, stance, 0, -1, c);
          tryAdd(x, c.maxZ + 0.72, stance, 0, 1, c);
        }
        for (let i = 0; i < nz; i++) {
          const z = lerp(c.minZ, c.maxZ, (i + 0.5) / nz);
          tryAdd(c.minX - 0.72, z, stance, -1, 0, c);
          tryAdd(c.maxX + 0.72, z, stance, 1, 0, c);
        }
      } else {
        const r = c.r + 0.75;
        const n = Math.max(4, Math.min(10, Math.round((Math.PI * 2 * r) / 3.2)));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          tryAdd(c.x + Math.cos(a) * r, c.z + Math.sin(a) * r, stance, -Math.cos(a), -Math.sin(a), c);
        }
      }
      if (h < 0.6) continue;
    }
    // WOBBLE-016：把每个掩体点挂到它所属的可破坏掩体上（打掉后 AI 不再选这些点）
    for (const def of this.destructibles) {
      for (let i = 0; i < this.coverPoints.length; i++) {
        const cp = this.coverPoints[i];
        if (cp.srcCollider && def.colliders.includes(cp.srcCollider)) def.coverIdxs.push(i);
      }
    }
    this.coverPointAudit = {
      total: this.coverPoints.length,
      high: this.coverPoints.filter((c) => c.stance === 1).length,
      low: this.coverPoints.filter((c) => c.stance === 0).length,
    };
  }

  /* ---------------- 旗帜视觉 ---------------- */
  private buildPointVisuals(): void {
    for (let i = 0; i < RIDGE_POINTS.length; i++) {
      const p = RIDGE_POINTS[i];
      const gy = ridgeTerrain(p.x, p.z);
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 7.0, 6), new THREE.MeshLambertMaterial({ color: 0xe6e8ea }));
      pole.position.set(p.x, gy + 3.5, p.z); pole.castShadow = true; this.scene.add(pole);
      const flagMat = new THREE.MeshLambertMaterial({ color: COLORS.neutralFlag, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.45), flagMat);
      flag.position.set(p.x + 1.3, gy + 6.1, p.z); this.scene.add(flag);
      const ringMat = new THREE.MeshBasicMaterial({ color: COLORS.ringNeutral, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
      const ring = new THREE.Mesh(new THREE.RingGeometry(9.8, 10.5, 44), ringMat);
      ring.rotation.x = -Math.PI / 2; ring.position.set(p.x, gy + 0.08, p.z); this.scene.add(ring);
      // 旗圈石墩（让占点范围可读）
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 + 0.35;
        const sx = p.x + Math.cos(a) * 10.1, sz = p.z + Math.sin(a) * 10.1;
        if (this.isBlocked(sx, sz, 0.4, ridgeTerrain(sx, sz))) continue;
        this.addInst('box', sx, ridgeTerrain(sx, sz) + 0.16, sz, 0.45, 0.32, 0.45, 0xb5b0a2, { shadow: false });
      }
      this.pointVisuals.push({ flag, flagMat, ring, ringMat });
    }
  }

  private buildExplosives(): void {
    const spots: [number, number][] = [[-20, -8.5], [-8, 2.5], [-34, -67], [-12, -63], [36, 72], [10, 62], [106, -15], [119, -7], [-58, -33], [74, 18], [-30, 26], [26, 42]];
    const geo = new THREE.BoxGeometry(0.55, 0.9, 0.55);
    for (const [x, z] of spots) {
      if (this.isBlocked(x, z, 0.5, ridgeTerrain(x, z))) continue;
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0xa94735 }));
      mesh.position.set(x, ridgeTerrain(x, z) + 0.5, z); mesh.castShadow = true;
      this.scene.add(mesh);
      this.explosives.push({ x, z, y: ridgeTerrain(x, z) + 0.58, radius: 5.4, alive: true, mesh });
    }
  }

  /* ---------------- 导航边验证 ---------------- */
  private validateNavEdges(): void {
    const valid: boolean[] = new Array(EDGES.length).fill(true);
    this.navInvalid = [];
    // WOBBLE-027：角色半径 0.42 → 校验半径 0.46、采样 0.8m → 0.3m；穿行建筑（PATH_THROUGH）内的边同样校验，
    // 防止再出现 D→D_shed_w 这种“节点在棚里就跳过校验”的跨墙捷径。
    const RAD = 0.46;
    const blockedByTallProp = (x: number, z: number, gy: number): boolean => {
      // 导航图只剔除墙体、建筑、桥栏等高大硬碰撞；沙袋/矮掩体交给 AI 局部绕行，
      // 否则旗圈内的正常集结节点和贴掩体航点会被误判成整条边失效。
      for (const c of this.colliders) {
        if (c.maxY < gy + 1.25 || c.minY > gy + 1.75) continue;
        // 细树干（r≤0.45 的圆柱）不判死整条导航边：AI 的局部避障负责绕树，否则单棵树就能切断整条路线。
        if (c.kind === 'cyl' && c.r <= 0.45) continue;
        // WOBBLE-027：细立柱（雨棚/门廊柱：截面 < 0.6m×0.6m 的方柱）与细树干同理，交给局部避障绕行，不判死整条边
        if (c.kind === 'box' && (c.maxX - c.minX) < 0.6 && (c.maxZ - c.minZ) < 0.6) continue;
        if (c.kind === 'box') {
          if (x >= c.minX - RAD && x <= c.maxX + RAD && z >= c.minZ - RAD && z <= c.maxZ + RAD) return true;
        } else {
          const dx = x - c.x, dz = z - c.z, rr = c.r + RAD;
          if (dx * dx + dz * dz <= rr * rr) return true;
        }
      }
      return false;
    };
    EDGES.forEach(([a, b], ei) => {
      const na = RIDGE_NAV_DEF[a][0], nb = RIDGE_NAV_DEF[b][0];
      const ax = NODES[a].x, az = NODES[a].z, bx = NODES[b].x, bz = NODES[b].z;
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(3, Math.ceil(len / 0.3));
      let prevY: number | null = null;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const distFromEnd = Math.min(t * len, (1 - t) * len);
        const x = lerp(ax, bx, t), z = lerp(az, bz, t);
        const gy = ridgeBridgeSurface(x, z) ?? ridgeTerrain(x, z);
        // 端点本身允许落在旗圈道具/门廊附近；只检查两个节点之间的走廊。
        if (distFromEnd > 1.1 && blockedByTallProp(x, z, gy)) {
          valid[ei] = false;
          this.navInvalid.push({ a: na, b: nb, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, reason: 'collision' });
          break;
        }
        // 约 1m 内出现 >1.35m 的硬台阶才判死；自然 40° 左右坡面仍可由角色移动处理，
        // R2 新修之字坡/引坡的目标是把连续坡度压到这个阈值以下，而不是误杀旧山坡。
        if (prevY !== null && Math.abs(gy - prevY) > 1.35) {
          valid[ei] = false;
          this.navInvalid.push({ a: na, b: nb, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, reason: 'step', jump: Math.round(Math.abs(gy - prevY) * 100) / 100 });
          break;
        }
        prevY = gy;
      }
    });
    NAV_VALID = valid;
  }

  /* ---------------- World 接口 ---------------- */
  support(x: number, z: number, feetY: number): number {
    let g = ridgeGround(x, z);
    const deck = ridgeBridgeSurface(x, z);
    if (deck !== null && feetY > deck - 1.35 && deck > g) g = deck;
    for (const c of this.colliders) {
      if (c.maxY <= g + 0.02 || c.maxY > feetY + 0.45) continue;
      let inside = false;
      if (c.kind === 'box') inside = x >= c.minX - 0.12 && x <= c.maxX + 0.12 && z >= c.minZ - 0.12 && z <= c.maxZ + 0.12;
      else { const dx = x - c.x, dz = z - c.z, rr = c.r + 0.12; inside = dx * dx + dz * dz <= rr * rr; }
      if (inside) g = c.maxY;
    }
    return g;
  }
  ground(x: number, z: number): number { return ridgeGround(x, z); }
  mudSlow(x: number, z: number): number { return ridgeMudSlow(x, z); }
  resolveCircle(pos: THREE.Vector3, vel: THREE.Vector3, radius: number): void {
    const cl = ridgeClampToPoly(pos.x, pos.z, radius + 0.15);
    if (cl.moved) {
      const nx = cl.x - pos.x, nz = cl.z - pos.z, l = Math.hypot(nx, nz) || 1;
      pos.x = cl.x; pos.z = cl.z;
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
            if (c.minY > pos.y + 0.45) continue;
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
    const step = 1.0;
    let prevT = 0;
    for (let t = step; t <= bestT + step; t += step) {
      const tt = Math.min(t, bestT);
      const x = origin.x + dir.x * tt, y = origin.y + dir.y * tt, z = origin.z + dir.z * tt;
      const g = ridgeTerrain(x, z);
      if (y <= g) {
        let lo = prevT, hi = tt;
        for (let it = 0; it < 5; it++) {
          const mid = (lo + hi) / 2;
          const mx = origin.x + dir.x * mid, my = origin.y + dir.y * mid, mz = origin.z + dir.z * mid;
          if (my <= ridgeTerrain(mx, mz)) hi = mid; else lo = mid;
        }
        if (hi < bestT) { bestT = hi; best = { t: hi, nx: 0, ny: 1, nz: 0 }; }
        break;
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
    const hit = this.raycast(from, new THREE.Vector3(dx / dist, dy / dist, dz / dist), dist - 0.45);
    return hit !== null && hit.t < dist - 0.45;
  }
  evalCover(x: number, z: number, footY: number, enemyX: number, enemyZ: number, enemyFootY: number, enemyCrouched: boolean): CoverEval {
    return evaluateCoverAt(this, { x, z, footY }, { x: enemyX, z: enemyZ, footY: enemyFootY, crouched: enemyCrouched });
  }
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>, refY?: number): { x: number; z: number; deck?: boolean }[] {
    return ridgeGetPathToPoint(x, z, pointIdx, entry, avoid, refY);
  }
  setCloudsHidden(v: boolean): void { this.cloudHidden = v; }
  update(time: number): void {
    for (let i = 0; i < this.pointVisuals.length; i++) {
      const pv = this.pointVisuals[i];
      pv.flag.rotation.y = Math.sin(time * 1.7 + i * 1.3) * 0.24;
    }
  }
  setPointVisual(index: number, control: number, capTeam: Team | null, contested: boolean, time: number): void {
    const pv = this.pointVisuals[index];
    if (!pv) return;
    const owner = control > 0.999 ? BLUE : control < -0.999 ? RED : null;
    pv.flagMat.color.setHex(owner === BLUE ? COLORS.blueFlag : owner === RED ? COLORS.redFlag : COLORS.neutralFlag);
    if (contested) { pv.ringMat.color.setHex(0xffd23f); pv.ringMat.opacity = 0.42 + 0.2 * Math.sin(time * 8); }
    else { pv.ringMat.color.setHex(capTeam === BLUE ? 0x63a0ff : capTeam === RED ? 0xff8a80 : COLORS.ringNeutral); pv.ringMat.opacity = 0.28; }
    const pulse = contested ? 1.02 + 0.02 * Math.sin(time * 6) : 1;
    pv.ring.scale.set(pulse, pulse, 1);
  }
  navAudit() { return this.navInvalid.slice(); }
  groundAuditSummary(): Record<string, never> { return {}; }
  debugInfo() {
    return {
      map: 'ridge', name: '断岭边境 · 006R', version: 'WOBBLE-006R', cloudsVisible: !this.cloudHidden,
      coverPoints: this.coverPoints.length, coverHigh: this.coverPoints.filter((c) => c.stance === 1).length,
      coverLow: this.coverPoints.filter((c) => c.stance === 0).length,
      roadMesh: true, roads: RIDGE_ROADS.length, navNodes: NODES.length, navInvalid: this.navInvalid,
      treeCount: this.treeCount, rockCount: this.rockCount, staticTris: this.staticTris,
      points: RIDGE_POINTS, bases: [RIDGE_HOME_BASE.W, RIDGE_HOME_BASE.E],
      towerPos: [RIDGE_TOWER.x, RIDGE_TOWER.z], towerTopY: RIDGE_TOWER.baseY + RIDGE_TOWER.height,
      coverPointAudit: this.coverPointAudit,
      bridges: RIDGE_BRIDGES, fords: RIDGE_FORDS,
      groundAudit: [], groundAuditSummary: {}, sandbagAudit: [], sandbagSummary: { total: 0, ok: 0, anomalies: [] },
    };
  }
}

function rySlopeHelper(x: number, z: number): boolean {
  // 南堤坡脚地带（仅用于地形配色）
  return Math.abs(z - 38) < 18 && x > -85 && x < 68;
}

/* ---------------- 地形边界 ---------------- */
function pointInPoly(x: number, z: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1];
    if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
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
  let bestX = x, bestZ = z, bd = Infinity;
  for (let i = 0, j = RIDGE_PLAY_POLY.length - 1; i < RIDGE_PLAY_POLY.length; j = i++) {
    const ax = RIDGE_PLAY_POLY[j][0], az = RIDGE_PLAY_POLY[j][1], bx = RIDGE_PLAY_POLY[i][0], bz = RIDGE_PLAY_POLY[i][1];
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const px = ax + dx * t, pz = az + dz * t;
    const d = Math.hypot(x - px, z - pz);
    if (d < bd) { bd = d; bestX = px; bestZ = pz; }
  }
  const nx = bestX - x, nz = bestZ - z, l = Math.hypot(nx, nz) || 1;
  return { x: bestX + (nx / l) * margin, z: bestZ + (nz / l) * margin, moved: true };
}
export function distToRidgeRoad(x: number, z: number): number {
  let d = Infinity;
  for (const r of RIDGE_ROADS) for (let i = 0; i < r.pts.length - 1; i++) d = Math.min(d, segDist(x, z, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1]));
  return d;
}