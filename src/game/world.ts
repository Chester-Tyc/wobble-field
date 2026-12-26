import * as THREE from 'three';
import { BLUE, RED, COLORS, WATER_Y, CAPTURE_RADIUS, TEAM_HEX, TEAM_FLAG, type Team } from './config';
import { clamp, clamp01, lerp, smoothstep, makeRng } from './math';
import { evaluateCoverAt } from './cover';

const _tmpDir = new THREE.Vector3();

/* ============================================================================
 * WOBBLE-001D ·「玩具边境 v3 · 里海回声」
 * 仿《战地3》里海边境 24/32 人版四点结构（Checkpoint → Forest → Hilltop → Gas Station），
 * 但把地图边界从圆形/矩形改为 28 边不规则多边形，界外仍是连续地形（非岛屿）。
 *   A(-112,-6) 检查站（蓝方初始）· B(-18,-86) 北林（中立）
 *   C(0,0) +6m 信号铁塔山（中立）· D(116,+8) 加油站（红方初始）
 *   西关哨所(-192,-4) / 东关哨所(192,6) 两个不可占基地
 *   南岭农舍(26,92) 南线地标
 * 纵深积木：可进入建筑（门窗）、三层梯田山、双溪 + 4 石桥 + 2 浅滩、8 段交通壕、
 * 对称土丘、x≈±38 补掩体带、三线路网 + 96 导航节点、静态几何合批 + 树石 InstancedMesh。
 * ========================================================================== */

export interface PointDef {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  desc: string;
  x: number;
  y: number;
  z: number;
}

export const HILL_C = {
  topY: 6.0,
  flatR: 10.2,
  midY: 3.85,
  midIn: 13.4,
  midOut: 19.6,
  lowY: 1.95,
  lowIn: 22.8,
  lowOut: 28.8,
  slopeR: 36.0,
};
export const TOWER = { x: 0, z: 4.6, baseY: HILL_C.topY, height: 28, antenna: 4.4 };

export const POINTS: PointDef[] = [
  { id: 'A', name: 'A 检查站', desc: '西线检查站', x: -112, y: 0.5, z: -6 },
  { id: 'B', name: 'B 北林', desc: '北线松林', x: -18, y: 0.8, z: -86 },
  { id: 'C', name: 'C 铁塔山', desc: '信号铁塔山', x: 0, y: HILL_C.topY, z: 0 },
  { id: 'D', name: 'D 加油站', desc: '东线加油站', x: 116, y: 0.5, z: 8 },
  // WOBBLE-029：补回 E 点 —— 南线外环上的南农舍（s_farm），与北线 B 北林对称：B 略靠蓝、E 略靠红，五据点结构平衡
  { id: 'E', name: 'E 东南农舍', desc: '南线农舍谷仓', x: 48, y: 0.5, z: 88 },
];

/** control ∈ [-1, 1]：+1 蓝队完全占领，-1 红队完全占领，0 中立 */
/** WOBBLE-001E：部署选项 = A～D 我方据点 + 西关基地 + 与前锋同行（安全集结点） */
export const DEPLOY_HOME = POINTS.length;
export const DEPLOY_VANGUARD = POINTS.length + 1;
export const INITIAL_CONTROL = [1, 0, 0, -1, 0]; // WOBBLE-029：五据点 = A 蓝初始 / D 红初始 / B·C·E 中立
export const POINT_NODE = [0, 1, 2, 3];
export const HOME_BASE = { W: { x: -192, z: -4 }, E: { x: 192, z: 6 } };
export const SOUTH_FARM = { x: 26, z: 92 };

/* ============================================================================
 * 不规则多边形可玩边界（28 顶点）
 * ========================================================================== */

export const PLAY_POLY: [number, number][] = [
  [-212, -2], [-206, -40], [-184, -76], [-170, -104], [-138, -100], [-112, -136], [-56, -126], [-28, -150],
  [28, -148], [58, -126], [112, -136], [138, -100], [170, -104], [184, -76], [206, -40], [212, -4],
  [202, 48], [184, 86], [150, 106], [126, 94], [96, 128], [52, 134], [18, 150], [-18, 148], [-52, 134],
  [-96, 126], [-128, 96], [-150, 108], [-184, 84], [-204, 46],
];

export const MAP_BOUNDS = { minX: -232, maxX: 232, minZ: -150, maxZ: 150 };

function pointInPoly(px: number, pz: number): boolean {
  let inside = false;
  const n = PLAY_POLY.length;
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const xi = PLAY_POLY[i][0];
    const zi = PLAY_POLY[i][1];
    const xj = PLAY_POLY[j][0];
    const zj = PLAY_POLY[j][1];
    if (zi > pz !== zj > pz && px < ((xj - xi) * (pz - zi)) / (zj - zi) + xi) inside = !inside;
  }
  return inside;
}

function nearestOnPoly(px: number, pz: number): { x: number; z: number; d: number; nx: number; nz: number } {
  let best = Infinity;
  let out = { x: 0, z: 0, d: Infinity, nx: 0, nz: 1 };
  const n = PLAY_POLY.length;
  for (let i = 0; i < n; i++) {
    const a = PLAY_POLY[i];
    const b = PLAY_POLY[(i + 1) % n];
    const dx = b[0] - a[0];
    const dz = b[1] - a[1];
    const l2 = dx * dx + dz * dz || 1;
    const t = clamp(((px - a[0]) * dx + (pz - a[1]) * dz) / l2, 0, 1);
    const cx = a[0] + dx * t;
    const cz = a[1] + dz * t;
    const d = Math.hypot(px - cx, pz - cz);
    if (d < best) {
      best = d;
      // 两个法向里选指向多边形内部的
      let nx = -dz;
      let nz = dx;
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      if (!pointInPoly(cx + nx * 0.6, cz + nz * 0.6)) {
        nx = -nx;
        nz = -nz;
      }
      out = { x: cx, z: cz, d, nx, nz };
    }
  }
  return out;
}

/** 到多边形边界的带符号距离：界内为负（-距离），界外为正 */
export function signedDistToPoly(x: number, z: number): number {
  const near = nearestOnPoly(x, z);
  return pointInPoly(x, z) ? -near.d : near.d;
}

/** 是否在多边形可玩区内（margin 为离边界的安全距离） */
export function inBounds(x: number, z: number, margin = 0): boolean {
  return pointInPoly(x, z) && nearestOnPoly(x, z).d >= margin;
}

/** 把越界点投影回多边形内侧（留 margin 间距） */
export function clampToPoly(x: number, z: number, margin = 0.6): { x: number; z: number; moved: boolean } {
  if (inBounds(x, z, margin)) return { x, z, moved: false };
  const near = nearestOnPoly(x, z);
  return { x: near.x + near.nx * margin, z: near.z + near.nz * margin, moved: true };
}

export function playPolyArea(): number {
  let a = 0;
  for (let i = 0; i < PLAY_POLY.length; i++) {
    const p = PLAY_POLY[i];
    const q = PLAY_POLY[(i + 1) % PLAY_POLY.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return Math.abs(a) / 2;
}

/* ============================================================================
 * 双溪 / 4 石桥 / 2 浅滩
 * ========================================================================== */

export const STREAM_SPAN = { x0: 62, x1: 198 };

/** 西溪 / 东溪中心线：仅 |x| ∈ [62, 198] 有溪，左右对称，z ≈ 42–46 */
export function streamZ(x: number): number {
  const ax = Math.abs(x);
  if (ax < STREAM_SPAN.x0 || ax > STREAM_SPAN.x1 + 4) return 9999;
  return 42 + 4.0 * (1 - Math.cos((ax - 64) * 0.055));
}

export const STREAM = { bedY: -1.7, carveIn: 1.5, carveOut: 5.4, bankY: 0.5 };

export interface FordDef {
  x: number;
  halfW: number;
  bedY: number;
}
export const FORDS: FordDef[] = [
  { x: -124, halfW: 4.2, bedY: -0.7 },
  { x: 124, halfW: 4.2, bedY: -0.7 },
];

export interface BridgeDef {
  name: string;
  x: number;
  z: number;
  halfW: number;
  halfL: number;
  ramp: number;
  deckY: number;
}

export const BRIDGES: BridgeDef[] = [
  { name: '西关石桥', x: -156, z: streamZ(-156), halfW: 4.8, halfL: 6.5, ramp: 3.2, deckY: 0.9 },
  { name: '西溪石桥', x: -84, z: streamZ(-84), halfW: 4.8, halfL: 6.5, ramp: 3.2, deckY: 0.9 },
  { name: '东溪石桥', x: 84, z: streamZ(84), halfW: 4.8, halfL: 6.5, ramp: 3.2, deckY: 0.9 },
  { name: '东关石桥', x: 156, z: streamZ(156), halfW: 4.8, halfL: 6.5, ramp: 3.2, deckY: 0.9 },
];

export const BRIDGE_BANK_Y = 0.5;

export function bridgeSurface(x: number, z: number): number | null {
  let best: number | null = null;
  for (const b of BRIDGES) {
    if (Math.abs(x - b.x) > b.halfW) continue;
    const dz = Math.abs(z - b.z);
    if (dz <= b.halfL) return Math.max(best ?? -Infinity, b.deckY);
    if (dz <= b.halfL + b.ramp) {
      const t = (dz - b.halfL) / b.ramp;
      const y = lerp(b.deckY, BRIDGE_BANK_Y, t);
      best = Math.max(best ?? -Infinity, y);
    }
  }
  return best;
}

/* ============================================================================
 * 土丘 / 交通壕 / 平整区
 * ========================================================================== */

export interface MoundDef {
  x: number;
  z: number;
  h: number;
  r: number;
}
export const MOUNDS: MoundDef[] = [
  { x: -48, z: -24, h: 2.2, r: 8 },
  { x: 48, z: -24, h: 2.2, r: 8 },
  { x: -52, z: 26, h: 2.0, r: 7 },
  { x: 52, z: 26, h: 2.0, r: 7 },
  { x: -66, z: 102, h: 2.6, r: 10 },
  { x: 66, z: 102, h: 2.6, r: 10 },
  { x: -36, z: -108, h: 2.4, r: 9 },
  { x: 36, z: -108, h: 2.4, r: 9 },
  { x: -158, z: -84, h: 2.4, r: 9 },
  { x: 158, z: -84, h: 2.4, r: 9 },
];

export interface TrenchDef {
  pts: [number, number][];
  halfW: number;
  depth: number;
  bank: number;
}

function mirrorPts(pts: [number, number][]): [number, number][] {
  return pts.map(([x, z]) => [-x, z]);
}
const TRENCH_WEST: [number, number][][] = [
  [[-176, -54], [-152, -64], [-128, -70], [-106, -62]],
  [[-166, 74], [-144, 66], [-122, 74]],
  [[-66, -28], [-48, -34], [-32, -30]],
  [[-64, 58], [-46, 62], [-30, 56]],
];
export const TRENCHES: TrenchDef[] = TRENCH_WEST.flatMap((pts) => [
  { pts, halfW: 1.35, depth: 0.85, bank: 2.2 },
  { pts: mirrorPts(pts), halfW: 1.35, depth: 0.85, bank: 2.2 },
]);

function distToSeg(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  const t = l2 > 1e-9 ? clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1) : 0;
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

export function trenchAt(x: number, z: number): number {
  let best = 0;
  for (const t of TRENCHES) {
    for (let i = 0; i < t.pts.length - 1; i++) {
      const d = distToSeg(x, z, t.pts[i][0], t.pts[i][1], t.pts[i + 1][0], t.pts[i + 1][1]);
      const k = 1 - smoothstep(t.halfW, t.halfW + t.bank, d);
      if (k > best) best = k;
    }
  }
  return best;
}

export function fordAt(x: number, z: number): FordDef | null {
  const sz = streamZ(x);
  if (sz > 9000 || Math.abs(z - sz) > 8) return null;
  for (const f of FORDS) if (Math.abs(x - f.x) < f.halfW) return f;
  return null;
}

const FLATS: { x: number; z: number; y: number; r0: number; r1: number }[] = [
  { x: -192, z: -4, y: 0.5, r0: 15, r1: 26 },
  { x: 192, z: 6, y: 0.5, r0: 15, r1: 26 },
  { x: -112, z: -6, y: 0.5, r0: 16, r1: 27 },
  { x: 116, z: 8, y: 0.5, r0: 16, r1: 27 },
  { x: -18, z: -86, y: 0.8, r0: 12, r1: 24 },
  { x: SOUTH_FARM.x, z: SOUTH_FARM.z, y: 0.5, r0: 11, r1: 20 },
];

/* ============================================================================
 * WOBBLE-001E：围绕“三个玩家决定”重塑剖面
 *  - 中路：A/C 与 D/C 之间各做形态不同的折线山脊 + 浅凹地；主路穿过山脊缺口（受两侧肩部威胁的“受威胁地面”），
 *          沟底/浅凹隐蔽但减速；C 顶只能俯瞰主路一段窗口，山脊挡住 A/D 出生区与大部分旗圈。
 *  - 北林：B 周边密林缘 + 不规则空地 + 下沉伐木道 + 土坎/倒木近距转角；B 南侧山脊背面可威胁 C 北坡。
 *  - 南线：农舍/双溪石桥/交通壕相连的侧翼通道（入口标志 + 可读路牌）。
 * ========================================================================== */

export interface RidgeDef {
  name: string;
  pts: [number, number][];
  /** 绝对脊顶高度（m，地形基面约 0.5） */
  h: number;
  halfW: number;
}

/** 折线山脊（非同心）：西侧尖折/双段，东侧长折/曲尺；均留出主路缺口 */
export const RIDGES: RidgeDef[] = [
  // 西侧北段：A 出口外横跨 A↔C 视线，挡住 C 山脚/旗圈与出生区（只露塔尖）；主路从它南侧绕
  { name: 'w_ridge_n', pts: [[-94, -40], [-80, -26], [-68, -12], [-64, -4], [-66, 2]], h: 8.2, halfW: 9.5 },
  // 西侧南段：与北段错位形成绕行缺口（主路绕到 z≈12 一带穿过，北侧山脊肩部可压制）
  { name: 'w_ridge_s', pts: [[-54, 28], [-42, 22], [-34, 14]], h: 5.8, halfW: 8.0 },
  // 东侧北段：更长、跨 D↔C 视线（形态与西侧不同：先直后折）
  { name: 'e_ridge_n', pts: [[94, -38], [80, -24], [70, -12], [68, -4], [70, 4]], h: 7.8, halfW: 9.0 },
  // 东侧南段：曲尺形，与北段之间留出主路绕行缺口
  { name: 'e_ridge_s', pts: [[58, 28], [48, 22], [42, 14]], h: 5.5, halfW: 7.5 },
  // B 北侧土坎（林缘背墙，压低林外长视线）
  { name: 'b_bank_n', pts: [[-72, -114], [-52, -105], [-34, -113], [-14, -121]], h: 3.1, halfW: 7.0 },
  // B ↔ C 之间的横向山脊（背面可威胁 C 北坡），中间 x∈[-7,7] 留鞍部
  { name: 'b_ridge_w', pts: [[-38, -45], [-22, -50], [-9, -49]], h: 3.6, halfW: 7.0 },
  { name: 'b_ridge_e', pts: [[9, -48], [24, -51], [40, -44]], h: 3.6, halfW: 7.0 },
];

export interface HollowDef {
  name: string;
  pts: [number, number][];
  /** 下凹深度 */
  depth: number;
  halfW: number;
  /** 速度系数（沟底/伐木道/浅凹泥地减速） */
  slow: number;
  /** 是否保留据点中心平地 */
  keepFlags?: boolean;
}

export const HOLLOWS: HollowDef[] = [
  // 西侧隐蔽沟底（南侧，慢 0.82×，被山脊挡住旗圈视线）
  { name: 'w_hollow', pts: [[-98, 18], [-78, 16], [-61, 12], [-47, 7]], depth: 1.45, halfW: 4.8, slow: 0.82 },
  // 东侧浅凹（北侧，形态不同：更快但更浅）
  { name: 'e_hollow', pts: [[96, 28], [76, 23], [59, 16], [49, 10]], depth: 1.2, halfW: 5.2, slow: 0.86 },
  // 北林下沉伐木道（不规则穿过 B 南侧）
  { name: 'log_road', pts: [[-78, -94], [-56, -84], [-32, -95], [-4, -101], [24, -91], [48, -78]], depth: 1.55, halfW: 4.4, slow: 0.8, keepFlags: true },
];

function distToPolyline(px: number, pz: number, pts: [number, number][]): number {
  let best = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const d = distToSeg(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (d < best) best = d;
  }
  return best;
}

export function ridgeAt(x: number, z: number): number {
  let best = 0;
  for (const r of RIDGES) {
    const d = distToPolyline(x, z, r.pts);
    const k = 1 - smoothstep(r.halfW * 0.3, r.halfW, d);
    if (k > best) best = k;
  }
  return best;
}

/** 浅凹地/伐木道下凹量（m，正数） */
export function hollowDepthAt(x: number, z: number): number {
  let best = 0;
  for (const h of HOLLOWS) {
    if (h.keepFlags) {
      let nearFlag = false;
      for (const p of POINTS) if (Math.hypot(x - p.x, z - p.z) < 14) nearFlag = true;
      if (nearFlag) continue;
    }
    const d = distToPolyline(x, z, h.pts);
    const k = 1 - smoothstep(h.halfW * 0.35, h.halfW, d);
    if (k > 0) best = Math.max(best, h.depth * k);
  }
  return best;
}

/** 泥地/沟底减速：返回速度系数（1 = 正常，0.8~0.86 = 减速） */
export function mudSlowAt(x: number, z: number): number {
  let slow = 1;
  for (const h of HOLLOWS) {
    const d = distToPolyline(x, z, h.pts);
    const k = 1 - smoothstep(h.halfW * 0.35, h.halfW, d);
    if (k > 0.15) slow = Math.min(slow, lerp(1, h.slow, k));
  }
  return slow;
}

/** 南线侧翼通道：入口（A/D 南侧）与出口（威胁 C 侧后 / 切断 A-D 增援）标志 */
export const FLANK_CHANNEL = {
  west: { entry: [-112, 18] as [number, number], bridge: [-84, 44] as [number, number], exit: [-8, 48] as [number, number] },
  east: { entry: [116, 30] as [number, number], bridge: [84, 44] as [number, number], exit: [10, 48] as [number, number] },
};

/* ============================================================================
 * 地形高度
 * ========================================================================== */

function hillProfile(r: number): number {
  const H = HILL_C;
  if (r <= H.flatR) return H.topY;
  if (r <= H.midIn) return lerp(H.topY, H.midY, (r - H.flatR) / (H.midIn - H.flatR));
  if (r <= H.midOut) return H.midY;
  if (r <= H.lowIn) return lerp(H.midY, H.lowY, (r - H.midOut) / (H.lowIn - H.midOut));
  if (r <= H.lowOut) return H.lowY;
  return lerp(H.lowY, 0.5, (r - H.lowOut) / (H.slopeR - H.lowOut));
}

export function terrainHeight(x: number, z: number): number {
  // 基础起伏（平缓草甸）
  let h =
    0.38 +
    0.22 * Math.sin(Math.abs(x) * 0.05 + 0.4) * Math.cos(z * 0.06 - 0.3) +
    0.14 * Math.sin((x + z) * 0.043 + 1.1);

  // B 森林林间微高台（旗圈在低处，四周林缘抬高）
  const bd = Math.hypot(x - POINTS[1].x, z - POINTS[1].z);
  if (bd < 48) h += 1.35 * (1 - smoothstep(10, 48, bd));

  // 平整区
  for (const f of FLATS) {
    const d = Math.hypot(x - f.x, z - f.z);
    if (d < f.r1) h = lerp(h, f.y, 1 - smoothstep(f.r0, f.r1, d));
  }

  // 土丘
  for (const m of MOUNDS) {
    const d = Math.hypot(x - m.x, z - m.z);
    if (d < m.r) h += m.h * (1 - smoothstep(0, m.r, d));
  }

  // C 铁塔山：非同心山体（角向扰动 + 折面坡），不再是三层同心蛋糕
  const hr0 = Math.hypot(x, z * 0.96);
  if (hr0 < HILL_C.slopeR + 8) {
    let hr = hr0;
    if (hr0 > 13.5) {
      const ang = Math.atan2(z, x);
      hr = hr0 * (1 + 0.105 * Math.sin(3 * ang + 0.7) + 0.055 * Math.sin(2 * ang - 0.4));
    }
    const k = 1 - smoothstep(HILL_C.slopeR + 1, HILL_C.slopeR + 7, hr0);
    h = lerp(h, hillProfile(hr), k);
  }

  // WOBBLE-001E：折线山脊（西/东形态不同，留主路缺口）
  for (const r of RIDGES) {
    const d = distToPolyline(x, z, r.pts);
    if (d >= r.halfW) continue;
    const k = 1 - smoothstep(r.halfW * 0.3, r.halfW, d);
    if (k > 0) h = Math.max(h, lerp(h, r.h, k));
  }

  // 浅凹地 / 下沉伐木道
  const hd = hollowDepthAt(x, z);
  if (hd > 0) h -= hd;

  // 双溪（西溪/东溪）下切
  const sz = streamZ(x);
  if (sz < 9000) {
    const sd = Math.abs(z - sz);
    const carve = 1 - smoothstep(STREAM.carveIn, STREAM.carveOut, sd);
    if (carve > 0) {
      let bed = STREAM.bedY;
      for (const f of FORDS) {
        const fd = Math.abs(x - f.x);
        if (fd < f.halfW + 1.5) bed = lerp(bed, f.bedY, 1 - smoothstep(f.halfW * 0.55, f.halfW + 1.5, fd));
      }
      h = lerp(h, bed, carve);
    }
  }

  // 交通壕
  const tr = trenchAt(x, z);
  if (tr > 0) h -= 0.85 * tr;

  // 多边形边界之外的围边山丘（界外仍是连续地形）
  const dOut = signedDistToPoly(x, z);
  if (dOut > 0) {
    const rim = smoothstep(0, 36, dOut);
    const ang = Math.atan2(z, x);
    h += rim * (18 + 4 * Math.sin(x * 0.05 + z * 0.04) + 3 * Math.sin(ang * 4.0 + 1.2));
  }
  return Math.max(h, -0.52);
}

export function groundHeight(x: number, z: number): number {
  const h = terrainHeight(x, z);
  const b = bridgeSurface(x, z);
  return b === null ? h : Math.max(h, b);
}

/* ============================================================================
 * 路网 & 道路距离
 * ========================================================================== */

export interface RoadDef {
  width: number;
  pts: [number, number][];
}

export const ROAD_PATHS: RoadDef[] = [
  // 1 中轴主干公路：西关哨所 → A 检查站 → C 山 → D 加油站 → 东关哨所
  {
    width: 7.2,
    pts: [[-198, -4], [-176, -4], [-146, -6], [-112, -6], [-78, -2], [-42, 1], [0, 0], [42, 2], [80, 5], [116, 8], [150, 8], [176, 6], [204, 6]],
  },
  // 2 北线土路：西关北 → A 北 → B → D 北 → 东关北
  {
    width: 5.0,
    pts: [[-190, -16], [-170, -30], [-140, -44], [-112, -36], [-80, -54], [-48, -72], [-18, -80], [12, -74], [44, -68], [76, -54], [100, -36], [116, -16], [150, -10], [190, -8]],
  },
  // 3 B → C 北坡公路
  { width: 5.0, pts: [[-18, -86], [-12, -66], [-6, -46], [0, -24], [0, 0]] },
  // 4 C 南坡 → 南岭农舍
  { width: 5.2, pts: [[0, 0], [4, 22], [10, 44], [18, 64], [26, 86]] },
  // 5 南线外环（跨西关/东关外桥）
  {
    width: 4.4,
    pts: [[-190, 8], [-174, 26], [-160, 34], [-156, 46], [-144, 60], [-120, 74], [-96, 84], [-56, 78], [4, 84], [26, 90], [48, 88], [62, 76], [96, 84], [120, 74], [144, 60], [156, 46], [160, 34], [174, 26], [190, 20]],
  },
  // 6 西南内环：A 南 → 西溪石桥 → 农舍
  { width: 4.0, pts: [[-112, 8], [-104, 24], [-94, 36], [-84, 46], [-78, 58], [-64, 72], [-40, 78], [4, 84]] },
  // 7 东南内环：D 南 → 东溪石桥 → 农舍
  { width: 4.0, pts: [[116, 26], [106, 38], [94, 46], [84, 52], [78, 64], [62, 74], [48, 88], [26, 90]] },
  // 8 北关外环：绕到 B 森林后方
  {
    width: 4.2,
    pts: [[-190, -14], [-174, -44], [-140, -86], [-98, -108], [-52, -120], [-18, -124], [16, -124], [58, -118], [102, -96], [140, -70], [174, -40], [190, -6]],
  },
  // 9 浅滩小径（西/东渡口）
  { width: 3.0, pts: [[-108, 30], [-118, 38], [-124, 46], [-124, 56], [-120, 72]] },
  { width: 3.0, pts: [[124, 30], [124, 40], [124, 50], [120, 74]] },
];

export function sampleSmooth(pts: [number, number][], step: number): { x: number; z: number }[] {
  const out: { x: number; z: number }[] = [];
  const P = (i: number): [number, number] => pts[clamp(i, 0, pts.length - 1)];
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = P(i - 1);
    const p1 = P(i);
    const p2 = P(i + 1);
    const p3 = P(i + 2);
    const segLen = Math.hypot(p2[0] - p1[0], p2[1] - p1[1]);
    const steps = Math.max(2, Math.ceil(segLen / step));
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const t2 = t * t;
      const t3 = t2 * t;
      const x =
        0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3);
      const z =
        0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3);
      out.push({ x, z });
    }
  }
  const last = pts[pts.length - 1];
  out.push({ x: last[0], z: last[1] });
  return out;
}

const ROAD_SAMPLES: { pts: { x: number; z: number }[]; width: number }[] = ROAD_PATHS.map((r) => ({
  pts: sampleSmooth(r.pts, 2.4),
  width: r.width,
}));

export function distToRoads(x: number, z: number): number {
  let best = Infinity;
  for (const r of ROAD_SAMPLES) {
    const pts = r.pts;
    for (let i = 0; i < pts.length - 1; i++) {
      const d = distToSeg(x, z, pts[i].x, pts[i].z, pts[i + 1].x, pts[i + 1].z);
      if (d < best) best = d;
    }
  }
  return best;
}

/* ============================================================================
 * 航点图（96 节点）：北 / 中 / 南三条战线
 * ========================================================================== */

const NAV_DEF: [string, number, number][] = [
  ['A', -112, -6],
  ['B', -18, -86],
  ['C', 0, 0],
  ['D', 116, 8],
  ['W_base', -192, -4],
  ['W_gate', -176, -4],
  ['W_n', -190, -16],
  ['W_s', -190, 8],
  ['E_base', 192, 6],
  ['E_gate', 176, 6],
  ['E_n', 190, -7],
  ['E_s', 190, 19],
  ['A_w', -146, -6],
  ['A_gate_w', -126, -6],
  ['A_gate_e', -98, -6],
  ['C_w_foot', -42, 0],
  ['C_w_low', -27, 0],
  ['C_w_mid', -17, 0],
  ['C_e_mid', 17, 0],
  ['C_e_low', 27, 0],
  ['C_e_foot', 42, 3],
  ['D_gate_w', 100, 8],
  ['D_gate_e', 132, 8],
  ['D_e', 150, 8],
  ['A_n', -112, -24],
  ['A_s', -112, 10],
  ['D_n', 116, -10],
  ['D_s', 116, 28],
  ['C_n_foot', 0, -42],
  ['C_n_low', 0, -27],
  ['C_n_mid', 0, -17],
  ['C_s_mid', 0, 17],
  ['C_s_low', 0, 27],
  ['C_s_foot', 0, 42],
  ['C_s_road', 10, 64],
  ['mt_nw', -12, -12],
  ['mt_ne', 12, -12],
  ['mt_sw', -12, 12],
  ['mt_se', 12, 12],
  ['B_s', -18, -64],
  ['B_w', -44, -84],
  ['B_e', 6, -86],
  ['B_n', -18, -108],
  ['B_nw', -46, -106],
  ['B_ne', 10, -110],
  ['B_sw', -44, -66],
  ['B_se', 8, -64],
  ['nw_a', -112, -36],
  ['nw_b', -74, -58],
  ['ne_b', 52, -70],
  ['ne_a', 88, -40],
  ['on_w1', -174, -44],
  ['on_w2', -140, -86],
  ['on_w3', -98, -108],
  ['on_w4', -52, -120],
  ['on_0', -18, -124],
  ['on_e4', 16, -124],
  ['on_e3', 58, -118],
  ['on_e2', 102, -96],
  ['on_e1', 174, -40],
  ['w_ridge', -72, -34],
  ['e_ridge', 72, -34],
  ['w_b1_n', -92, 32],
  ['w_b1', -84, streamZ(-84)],
  ['w_b1_s', -78, 58],
  ['e_b1_n', 92, 32],
  ['e_b1', 84, streamZ(84)],
  ['e_b1_s', 78, 58],
  ['w_b0_n', -160, 32],
  ['w_b0', -156, streamZ(-156)],
  ['w_b0_s', -144, 60],
  ['e_b0_n', 160, 32],
  ['e_b0', 156, streamZ(156)],
  ['e_b0_s', 144, 60],
  ['w_base_s', -174, 26],
  ['e_base_s', 174, 26],
  ['s_w1', -56, 76],
  ['s_w3', -96, 84],
  ['s_w4', -120, 74],
  ['s_e1', 62, 76],
  ['s_e3', 96, 84],
  ['s_e4', 120, 74],
  ['s_farm_w', 4, 84],
  ['s_farm', 26, 82],
  ['s_farm_e', 48, 88],
  ['ford_w_n', -124, 40],
  ['ford_w', -124, streamZ(-124)],
  ['ford_w_s', -124, 60],
  ['ford_e_n', 124, 40],
  ['ford_e', 124, streamZ(124)],
  ['ford_e_s', 124, 60],
  ['m38_nw', -38, -44],
  ['m38_ne', 38, -44],
  ['m38_sw', -38, 44],
  ['m38_se', 38, 44],
  // WOBBLE-001E：山脊缺口 / 浅凹 / 下沉伐木道 / 山脊背面 / 南线侧翼出口 / 开局前锋集结点
  ['w_gap', -62, 17],
  ['w_gap2', -54, 9],
  ['w_mid', -78, 30],
  ['w_exit', -88, -8],
  ['w_bend', -86, 26],
  ['e_gap', 62, 17],
  ['e_gap2', 54, 9],
  ['e_mid', 78, 30],
  ['e_exit', 88, 6],
  ['e_bend', 86, 26],
  ['log_w', -58, -84],
  ['log_0', -32, -95],
  ['log_e', -4, -101],
  ['log_e2', 24, -91],
  ['log_out', 48, -78],
  ['b_rg_w', -22, -45],
  ['b_rg_e', 24, -45],
  ['w_hol_0', -78, 16],
  ['w_hol_1', -61, 12],
  ['w_hol_2', -47, 7],
  ['e_hol_0', 76, 23],
  ['e_hol_1', 59, 16],
  ['e_hol_2', 49, 10],
  ['flank_w', -16, 50],
  ['flank_mid', 0, 56],
  ['flank_e', 16, 50],
  ['van_w', -146, -28],
  ['van_e', 146, -24],
  ['B_gate', -20, -68],
];

const NAV_EDGE_LABELS: [string, string][] = [
  // 中轴公路
  ['W_base', 'W_gate'], ['W_gate', 'A_w'], ['A_w', 'A_gate_w'], ['A_gate_w', 'A'], ['A', 'A_gate_e'],
  ['C_w_foot', 'C_w_low'], ['C_w_low', 'C_w_mid'], ['C_w_mid', 'C'],
  ['C', 'C_e_mid'], ['C_e_mid', 'C_e_low'], ['C_e_low', 'C_e_foot'],
  ['D_gate_w', 'D'], ['D', 'D_gate_e'], ['D_gate_e', 'D_e'], ['D_e', 'E_gate'], ['E_gate', 'E_base'],
  // 基地
  ['W_base', 'W_n'], ['W_base', 'W_s'], ['W_n', 'W_gate'], ['W_s', 'W_gate'],
  ['E_base', 'E_n'], ['E_base', 'E_s'], ['E_n', 'E_gate'], ['E_s', 'E_gate'],
  // A / D 侧门
  ['A', 'A_n'], ['A', 'A_s'], ['A_n', 'A_gate_w'], ['A_n', 'w_ridge'], ['A_n', 'nw_a'], ['A_s', 'w_b1_n'],
  ['D', 'D_n'], ['D', 'D_s'], ['D_n', 'D_gate_e'], ['D_n', 'e_ridge'], ['D_n', 'ne_a'], ['D_s', 'e_b1_n'],
  // 山腰连接
  ['w_ridge', 'nw_b'], ['w_ridge', 'C_w_foot'], ['w_ridge', 'm38_nw'],
  ['e_ridge', 'ne_b'], ['e_ridge', 'C_e_foot'], ['e_ridge', 'm38_ne'],
  ['m38_nw', 'C_n_foot'], ['m38_nw', 'B_sw'], ['m38_ne', 'C_n_foot'], ['m38_ne', 'B_se'],
  ['m38_sw', 'C_s_foot'], ['m38_se', 'C_s_foot'], ['m38_sw', 's_w1'], ['m38_se', 's_e1'],
  // C 梯田山
  ['C', 'C_n_mid'], ['C', 'C_s_mid'], ['C_w_mid', 'mt_nw'], ['mt_nw', 'C_n_mid'], ['C_n_mid', 'mt_ne'],
  ['mt_ne', 'C_e_mid'], ['C_e_mid', 'mt_se'], ['mt_se', 'C_s_mid'], ['C_s_mid', 'mt_sw'], ['mt_sw', 'C_w_mid'],
  ['C_n_mid', 'C_n_low'], ['C_n_low', 'C_n_foot'], ['C_s_mid', 'C_s_low'], ['C_s_low', 'C_s_foot'],
  ['C_s_foot', 'C_s_road'], ['C_s_road', 's_farm'], ['C_n_foot', 'B_s'],
  // B 森林
  ['B', 'B_s'], ['B', 'B_w'], ['B', 'B_e'], ['B', 'B_n'], ['B_w', 'B_sw'], ['B_w', 'B_nw'],
  ['B_e', 'B_se'], ['B_e', 'B_ne'], ['B_n', 'B_nw'], ['B_n', 'B_ne'], ['B_sw', 'nw_b'], ['B_se', 'ne_b'],
  ['B_nw', 'on_w3'], ['B_ne', 'on_e3'], ['B_sw', 'w_ridge'], ['B_se', 'e_ridge'],
  // 北线土路 / 北外环
  ['nw_a', 'nw_b'], ['ne_a', 'ne_b'],
  ['W_n', 'on_w1'], ['on_w1', 'on_w2'], ['on_w2', 'on_w3'], ['on_w3', 'on_w4'], ['on_w4', 'on_0'],
  ['on_0', 'on_e4'], ['on_e4', 'on_e3'], ['on_e3', 'on_e2'], ['on_e2', 'on_e1'], ['on_e1', 'E_n'],
  // 南线外环（西）
  ['W_s', 'w_base_s'], ['w_base_s', 'w_b0_n'], ['w_b0_n', 'w_b0'], ['w_b0', 'w_b0_s'],
  ['w_b0_s', 's_w4'], ['s_w4', 's_w3'], ['s_w3', 's_w1'], ['s_w1', 's_farm_w'],
  ['s_farm_w', 's_farm'], ['s_farm', 's_farm_e'], ['s_farm_e', 's_e1'], ['s_e1', 's_e3'],
  ['s_e3', 's_e4'], ['s_e4', 'e_b0_s'], ['e_b0_s', 'e_b0'], ['e_b0', 'e_b0_n'], ['e_b0_n', 'e_base_s'],
  ['e_base_s', 'E_s'],
  // 内桥
  ['w_b1_n', 'w_b1'], ['w_b1', 'w_b1_s'], ['w_b1_n', 'w_b0_n'], ['w_b1_s', 's_w1'],
  ['e_b1_n', 'e_b1'], ['e_b1', 'e_b1_s'], ['e_b1_n', 'e_b0_n'], ['e_b1_s', 's_e1'],
  // 浅滩
  ['ford_w_n', 'ford_w'], ['ford_w', 'ford_w_s'], ['ford_w_n', 'w_b1_n'], ['ford_w_n', 'w_b0_n'], ['ford_w_s', 's_w4'],
  ['ford_e_n', 'ford_e'], ['ford_e', 'ford_e_s'], ['ford_e_n', 'e_b1_n'], ['ford_e_n', 'e_b0_n'], ['ford_e_s', 's_e4'],
  // WOBBLE-001E：山脊缺口（主路）、浅凹沟底、山脊背面、伐木道
  ['A_gate_e', 'w_exit'], ['w_exit', 'w_bend'], ['w_bend', 'w_mid'], ['w_mid', 'w_gap'], ['w_gap', 'w_gap2'], ['w_gap2', 'C_w_foot'],
  ['C_e_foot', 'e_gap2'], ['e_gap2', 'e_gap'], ['e_gap', 'e_mid'], ['e_mid', 'e_bend'], ['e_bend', 'e_exit'], ['e_exit', 'D_gate_w'],
  ['A_s', 'w_hol_0'], ['w_hol_0', 'w_hol_1'], ['w_hol_1', 'w_hol_2'], ['w_hol_2', 'C_w_foot'],
  ['D_s', 'e_hol_0'], ['e_hol_0', 'e_hol_1'], ['e_hol_1', 'e_hol_2'], ['e_hol_2', 'C_e_foot'],
  ['B_sw', 'log_w'], ['log_w', 'log_0'], ['log_0', 'log_e'], ['log_e', 'log_e2'], ['log_e2', 'log_out'],
  ['log_out', 'ne_b'], ['log_w', 'B_w'], ['log_0', 'B_s'], ['log_e', 'B_s'],
  ['B_s', 'b_rg_w'], ['b_rg_w', 'C_n_foot'], ['b_rg_w', 'm38_nw'],
  ['B_s', 'b_rg_e'], ['b_rg_e', 'C_n_foot'], ['b_rg_e', 'ne_b'],
  // 南线侧翼出口：连农舍→C 南侧后→切断 A/D 增援
  ['s_w1', 'flank_w'], ['flank_w', 'C_s_foot'], ['C_s_foot', 'flank_mid'], ['flank_mid', 'flank_e'],
  ['flank_e', 's_e1'], ['flank_mid', 's_farm_w'], ['C_s_foot', 'C_s_low'],
  // 开局前锋集结点（A/D 外侧安全区）
  ['van_w', 'A_n'], ['van_w', 'A_w'], ['van_w', 'w_ridge'],
  ['van_e', 'D_n'], ['van_e', 'ne_a'], ['van_e', 'E_n'],
  // B 院门绕门柱（001E 导航校验暴露：原 B_s→B 直线被南门柱挡死）
  ['B_gate', 'B'], ['B_gate', 'B_s'], ['B_gate', 'B_w'], ['B_gate', 'B_e'], ['B_gate', 'B_se'],
];

const NAV_XY: [number, number][] = NAV_DEF.map(([, x, z]) => [x, z]);
const NAV_ID: Record<string, number> = {};
NAV_DEF.forEach(([label], i) => {
  NAV_ID[label] = i;
});
// WOBBLE-029：E 点占点节点 = 南线农舍节点 s_farm（26,82）
POINT_NODE.push(NAV_ID['s_farm_e']);
const NAV_EDGES: [number, number][] = NAV_EDGE_LABELS.map(([a, b]) => {
  const ia = NAV_ID[a];
  const ib = NAV_ID[b];
  if (ia === undefined || ib === undefined) throw new Error(`nav edge label missing: ${a}-${b}`);
  return [ia, ib];
});

export interface NavNode {
  x: number;
  z: number;
}
export const NAV_NODES: NavNode[] = NAV_XY.map(([x, z]) => ({ x, z }));
export { NAV_ID as NAV_LABEL_ID };

const NAV_N = NAV_XY.length;
/** WOBBLE-001E：导航边合法性由 World 构造完成后按碰撞/门宽/坡度实测写入；null = 未校验（全通） */
let navEdgeValid: boolean[] | null = null;

export function navEdgeKey(a: number, b: number): string {
  return a < b ? `${a}:${b}` : `${b}:${a}`;
}

export function setNavEdgeValidity(v: boolean[] | null): void {
  navEdgeValid = v;
}
export function getNavEdgeValidity(): boolean[] | null {
  return navEdgeValid;
}
export function navEdgeCount(): number {
  return NAV_EDGES.length;
}
export function navEdgeNodes(i: number): [number, number] {
  return NAV_EDGES[i];
}
export function navNodeLabel(i: number): string {
  for (const [label, idx] of Object.entries(NAV_ID)) if (idx === i) return label;
  return String(i);
}
export function navNodePos(i: number): [number, number] {
  return NAV_XY[i];
}
export function isNavEdgeValidIdx(i: number): boolean {
  return !navEdgeValid || navEdgeValid[i];
}

export function nearestNav(x: number, z: number): number {
  let best = 0;
  let bd = Infinity;
  for (let i = 0; i < NAV_N; i++) {
    const d = (NAV_XY[i][0] - x) ** 2 + (NAV_XY[i][1] - z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}

/** 合法导航图上的 Dijkstra（可临时屏蔽失败边 avoid: "a:b"）；不可达返回 null */
export function findPathLegal(from: number, to: number, avoid?: Set<string>): number[] | null {
  if (from === to) return [from];
  if (from < 0 || to < 0 || from >= NAV_N || to >= NAV_N) return null;
  const adj: { a: number; b: number; c: number; i: number }[][] = Array.from({ length: NAV_N }, () => []);
  for (let i = 0; i < NAV_EDGES.length; i++) {
    if (navEdgeValid && !navEdgeValid[i]) continue;
    const [a, b] = NAV_EDGES[i];
    if (avoid && avoid.has(navEdgeKey(a, b))) continue;
    const c = Math.hypot(NAV_XY[a][0] - NAV_XY[b][0], NAV_XY[a][1] - NAV_XY[b][1]);
    adj[a].push({ a, b, c, i });
    adj[b].push({ a: b, b: a, c, i });
  }
  const dist = new Array<number>(NAV_N).fill(Infinity);
  const prev = new Array<number>(NAV_N).fill(-1);
  const done = new Array<boolean>(NAV_N).fill(false);
  dist[from] = 0;
  for (let it = 0; it < NAV_N; it++) {
    let u = -1;
    let bd = Infinity;
    for (let i = 0; i < NAV_N; i++) if (!done[i] && dist[i] < bd) { bd = dist[i]; u = i; }
    if (u < 0 || u === to) break;
    done[u] = true;
    for (const e of adj[u]) {
      const nd = dist[u] + e.c;
      if (nd < dist[e.b]) {
        dist[e.b] = nd;
        prev[e.b] = u;
      }
    }
  }
  if (!isFinite(dist[to])) return null;
  const out: number[] = [];
  let cur = to;
  let guard = 0;
  while (cur !== -1 && guard++ < NAV_N + 2) {
    out.push(cur);
    if (cur === from) break;
    cur = prev[cur];
  }
  if (out[out.length - 1] !== from) return null;
  out.reverse();
  return out;
}

export function findPath(fromNode: number, toNode: number): number[] {
  return findPathLegal(fromNode, toNode) ?? [fromNode];
}

/** 找离 (x,z) 最近且能到达 to 的合法节点；找不到返回 -1 */
export function nearestReachableNav(x: number, z: number, to: number, avoid?: Set<string>): number {
  const order = Array.from({ length: NAV_N }, (_, i) => i).sort(
    (a, b) => (NAV_XY[a][0] - x) ** 2 + (NAV_XY[a][1] - z) ** 2 - ((NAV_XY[b][0] - x) ** 2 + (NAV_XY[b][1] - z) ** 2),
  );
  for (let k = 0; k < Math.min(14, order.length); k++) {
    const n = order[k];
    if (n === to) continue; // 目标节点本身不算“从远处可达”，否则孤立点会被当成 1 节点直达路径
    if (findPathLegal(n, to, avoid)) return n;
  }
  let best = -1;
  let bd = Infinity;
  for (let i = 0; i < NAV_N; i++) {
    if (i === to) continue;
    const r = findPathLegal(i, to, avoid);
    if (!r) continue;
    const d = Math.hypot(NAV_XY[i][0] - x, NAV_XY[i][1] - z);
    if (d < bd) { bd = d; best = i; }
  }
  // 已经站在目标节点附近（<6m）时允许直接返回目标节点
  if (best < 0 && Math.hypot(NAV_XY[to][0] - x, NAV_XY[to][1] - z) < 6) return to;
  return best;
}

const entryIds = (labels: string[]): number[] => labels.map((l) => NAV_ID[l]);

/** 每个据点的进场路线按 北/中/南 三条战线拆分（索引 0=北线 1=中线 2=南线） */
export const POINT_ENTRY_LANES: number[][][] = [
  [
    entryIds(['A_n', 'nw_a', 'W_n']),
    entryIds(['A_gate_e', 'A_gate_w', 'C_w_foot']),
    entryIds(['A_s', 'w_b1_n', 'w_ridge']),
  ],
  [
    entryIds(['B_gate', 'B_n', 'B_nw', 'B_ne', 'on_0']),
    entryIds(['B_gate', 'B_s', 'B_w', 'B_e']),
    entryIds(['B_gate', 'B_sw', 'nw_b', 'B_se', 'ne_b']),
  ],
  [
    entryIds(['C_n_low', 'C_n_mid']),
    entryIds(['C_w_foot', 'C_w_mid', 'C_e_foot', 'C_e_mid']),
    entryIds(['flank_w', 'flank_mid', 'flank_e', 's_farm']),
  ],
  [
    entryIds(['D_n', 'ne_a', 'E_n']),
    entryIds(['D_gate_w', 'D_gate_e', 'C_e_foot']),
    entryIds(['D_s', 'e_b1_n', 'e_ridge']),
  ],
];

export const POINT_ENTRY: number[][] = POINT_ENTRY_LANES.map((lanes) => [...new Set(lanes.flat())]);

/**
 * WOBBLE-001E 修复：
 *  - 从最近可达节点出发；若去入口的路径已经过目标点，截断到首次抵达目标；
 *  - 否则从入口继续沿合法导航边走（不是直接拼 dest）；
 *  - 入口不可达 / 目标不可达 → 返回 []（调用方换可达入口，不能直奔障碍）。
 */
export function getPathToPoint(
  x: number,
  z: number,
  pointIdx: number,
  entry?: number,
  avoid?: Set<string>,
): { x: number; z: number }[] {
  const dest = POINT_NODE[pointIdx];
  if (dest === undefined) return [];
  const toPts = (nodes: number[]) => nodes.map((n) => ({ x: NAV_XY[n][0], z: NAV_XY[n][1] }));
  if (entry !== undefined && entry !== dest) {
    const from = nearestReachableNav(x, z, entry, avoid);
    if (from < 0) return [];
    const a = findPathLegal(from, entry, avoid);
    if (!a) return [];
    const hit = a.indexOf(dest);
    if (hit >= 0) return toPts(a.slice(0, hit + 1));
    const b = findPathLegal(entry, dest, avoid);
    if (!b) return [];
    return toPts(a.concat(b.slice(1)));
  }
  const from = nearestReachableNav(x, z, dest, avoid);
  if (from < 0) return [];
  const nodes = findPathLegal(from, dest, avoid);
  if (!nodes) return [];
  return toPts(nodes);
}

/** 在合法导航图上从任意 (x,z) 走到任意 (x,z) 附近（AI 卡住回路段/换路用） */
export function routeBetween(
  fx: number,
  fz: number,
  tx: number,
  tz: number,
  avoid?: Set<string>,
): { x: number; z: number }[] | null {
  const to = nearestReachableNav(tx, tz, nearestNav(fx, fz), avoid) >= 0 ? nearestNav(tx, tz) : nearestNav(tx, tz);
  const from = nearestReachableNav(fx, fz, to, avoid);
  if (from < 0) return null;
  const nodes = findPathLegal(from, to, avoid);
  if (!nodes) return null;
  const out = nodes.map((n) => ({ x: NAV_XY[n][0], z: NAV_XY[n][1] }));
  // 若终点离目标点很近则替换末尾为真实目标
  if (Math.hypot(out[out.length - 1].x - tx, out[out.length - 1].z - tz) < 16) out[out.length - 1] = { x: tx, z: tz };
  return out;
}

/* ============================================================================
 * 合批几何 / 碰撞体 / 射线
 * ========================================================================== */

export interface Collider {
  kind: 'box' | 'cyl';
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
  x: number;
  z: number;
  r: number;
  /** 用于区分手雷掩体判定：low = 矮掩体（沙袋/矮墙/壕沿），high = 高掩体 */
  cover?: 'high' | 'low';
}

export interface RayHit {
  t: number;
  nx: number;
  ny: number;
  nz: number;
  cover?: 'high' | 'low';
}

export interface MapRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type CoverPointProtection = 'crouch-safe' | 'partial-body' | 'high-safe' | 'low-exposed';

export interface CoverPoint {
  x: number;
  y: number;
  z: number;
  stance: 0 | 1;
  coverIdx: number;
  /** 掩体法向（从实体指向掩体外侧） */
  nx: number;
  nz: number;
  /** R2.1：生成时按统一身体参照给出的静态保护分类（低掩体 crouch-safe / partial-body；高掩体 high-safe) */
  protection?: CoverPointProtection;
  /** WOBBLE-016：该掩体点由哪个碰撞体生成（可破坏掩体用） */
  srcCollider?: Collider;
  /** WOBBLE-016：所属掩体已被打掉 → AI 不再把它当掩体 */
  removed?: boolean;
}

/** WOBBLE-016：可破坏掩体（木箱 / 沙袋）——独立网格 + 可移除碰撞 + 可失效掩体点 */
export interface DestructibleDef {
  id: number;
  kind: 'crate' | 'sandbag';
  /** 中心点（y 为几何中心） */
  x: number;
  y: number;
  z: number;
  /** 视觉中心 y（破坏/恢复时用于复位） */
  cy: number;
  w: number;
  h: number;
  d: number;
  color: number;
  hp: number;
  maxHp: number;
  mesh: THREE.Mesh;
  colliders: Collider[];
  /** 由该掩体生成的掩体点索引 */
  coverIdxs: number[];
  destroyed: boolean;
}

export interface ExplosiveDef {
  x: number;
  z: number;
  y: number;
  radius: number;
  alive: boolean;
  mesh: THREE.Mesh;
}

interface TplGeo {
  pos: Float32Array;
  nor: Float32Array;
}

function toTpl(geo: THREE.BufferGeometry, scale?: [number, number, number]): TplGeo {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const p = g.attributes.position as THREE.BufferAttribute;
  const n = g.attributes.normal as THREE.BufferAttribute;
  const pos = new Float32Array(p.count * 3);
  const nor = new Float32Array(n.count * 3);
  for (let i = 0; i < p.count; i++) {
    pos[i * 3] = p.getX(i) * (scale ? scale[0] : 1);
    pos[i * 3 + 1] = p.getY(i) * (scale ? scale[1] : 1);
    pos[i * 3 + 2] = p.getZ(i) * (scale ? scale[2] : 1);
    nor[i * 3] = n.getX(i);
    nor[i * 3 + 1] = n.getY(i);
    nor[i * 3 + 2] = n.getZ(i);
  }
  return { pos, nor };
}

const TPL_BOX = toTpl(new THREE.BoxGeometry(1, 1, 1));
const TPL_CYL = toTpl(new THREE.CylinderGeometry(0.5, 0.5, 1, 8));
const TPL_CONE = toTpl(new THREE.ConeGeometry(0.5, 1, 7));

const _col = new THREE.Color();

class GeoBatcher {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  tris = 0;

  addTRS(tpl: TplGeo, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, rotY = 0): void {
    _col.setHex(color);
    const r = _col.r;
    const g = _col.g;
    const b = _col.b;
    const c = Math.cos(rotY);
    const s = Math.sin(rotY);
    for (let i = 0; i < tpl.pos.length; i += 3) {
      const px = tpl.pos[i] * sx;
      const py = tpl.pos[i + 1] * sy;
      const pz = tpl.pos[i + 2] * sz;
      const rx = px * c + pz * s;
      const rz = -px * s + pz * c;
      this.pos.push(x + rx, y + py, z + rz);
      const nx = tpl.nor[i] * sx;
      const ny = tpl.nor[i + 1] * sy;
      const nz = tpl.nor[i + 2] * sz;
      const nrx = nx * c + nz * s;
      const nrz = -nx * s + nz * c;
      const l = Math.hypot(nrx, ny, nrz) || 1;
      this.nor.push(nrx / l, ny / l, nrz / l);
      this.col.push(r, g, b);
      this.tris++;
    }
    this.tris -= 0;
  }

  build(): THREE.Mesh {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    geo.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    geo.computeBoundingSphere();
    this.tris = this.pos.length / 9;
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }
}

function rayBox(origin: THREE.Vector3, dir: THREE.Vector3, c: Collider, maxT: number): RayHit | null {
  let tmin = 0;
  let tmax = maxT;
  let axis = -1;
  let sign = 0;
  const o = [origin.x, origin.y, origin.z];
  const d = [dir.x, dir.y, dir.z];
  const mn = [c.minX, c.minY, c.minZ];
  const mx = [c.maxX, c.maxY, c.maxZ];
  for (let i = 0; i < 3; i++) {
    if (Math.abs(d[i]) < 1e-8) {
      if (o[i] < mn[i] || o[i] > mx[i]) return null;
      continue;
    }
    let t1 = (mn[i] - o[i]) / d[i];
    let t2 = (mx[i] - o[i]) / d[i];
    let s = -1;
    if (t1 > t2) {
      const tmp = t1;
      t1 = t2;
      t2 = tmp;
      s = 1;
    }
    if (t1 > tmin) {
      tmin = t1;
      axis = i;
      sign = s;
    }
    if (t2 < tmax) tmax = t2;
    if (tmin > tmax) return null;
  }
  if (axis < 0 || tmin >= maxT || tmin < 0) return null;
  const n = [0, 0, 0];
  n[axis] = sign;
  return { t: tmin, nx: n[0], ny: n[1], nz: n[2] };
}

function rayCyl(origin: THREE.Vector3, dir: THREE.Vector3, c: Collider, maxT: number): RayHit | null {
  const ox = origin.x - c.x;
  const oz = origin.z - c.z;
  const a = dir.x * dir.x + dir.z * dir.z;
  const b = 2 * (ox * dir.x + oz * dir.z);
  const cc = ox * ox + oz * oz - c.r * c.r;
  // 侧面
  if (a > 1e-9) {
    const disc = b * b - 4 * a * cc;
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      for (const t of [(-b - sq) / (2 * a), (-b + sq) / (2 * a)]) {
        if (t < 0.001 || t >= maxT) continue;
        const y = origin.y + dir.y * t;
        if (y < c.minY || y > c.maxY) continue;
        const hx = ox + dir.x * t;
        const hz = oz + dir.z * t;
        const l = Math.hypot(hx, hz) || 1;
        return { t, nx: hx / l, ny: 0, nz: hz / l };
      }
    }
  }
  // 顶面
  if (Math.abs(dir.y) > 1e-6) {
    const t = (c.maxY - origin.y) / dir.y;
    if (t > 0.001 && t < maxT) {
      const x = origin.x + dir.x * t - c.x;
      const z = origin.z + dir.z * t - c.z;
      if (x * x + z * z <= c.r * c.r) return { t, nx: 0, ny: 1, nz: 0 };
    }
  }
  return null;
}

export function rayCollider(origin: THREE.Vector3, dir: THREE.Vector3, c: Collider, maxT: number): RayHit | null {
  return c.kind === 'box' ? rayBox(origin, dir, c, maxT) : rayCyl(origin, dir, c, maxT);
}

function rayTerrain(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number): RayHit | null {
  const step = 0.75;
  let prevT = 0;
  let prevD = origin.y - terrainHeight(origin.x, origin.z);
  if (prevD <= 0) return null;
  for (let t = step; t <= maxT + step; t += step) {
    const tt = Math.min(t, maxT);
    const x = origin.x + dir.x * tt;
    const y = origin.y + dir.y * tt;
    const z = origin.z + dir.z * tt;
    const d = y - terrainHeight(x, z);
    if (d <= 0) {
      const k = prevD / (prevD - d || 1);
      const hitT = prevT + (tt - prevT) * k;
      const hx = origin.x + dir.x * hitT;
      const hz = origin.z + dir.z * hitT;
      const e = 0.3;
      const gx = (terrainHeight(hx + e, hz) - terrainHeight(hx - e, hz)) / (2 * e);
      const gz = (terrainHeight(hx, hz + e) - terrainHeight(hx, hz - e)) / (2 * e);
      const nx = -gx;
      const ny = 1;
      const nz = -gz;
      const l = Math.hypot(nx, ny, nz) || 1;
      return { t: hitT, nx: nx / l, ny: ny / l, nz: nz / l };
    }
    prevT = tt;
    prevD = d;
    if (tt >= maxT) break;
  }
  return null;
}

function letterSprite(letter: string): THREE.Sprite {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const c = cv.getContext('2d') as CanvasRenderingContext2D;
  c.fillStyle = 'rgba(18, 26, 40, 0.82)';
  c.beginPath();
  c.arc(64, 64, 52, 0, Math.PI * 2);
  c.fill();
  c.lineWidth = 9;
  c.strokeStyle = '#ffffff';
  c.stroke();
  c.fillStyle = '#ffffff';
  c.font = 'bold 72px Arial, sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(cv);
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(2.5, 2.5, 1);
  sp.renderOrder = 10;
  return sp;
}

function mergeConeLayers(layers: [number, number, number][], unitCone: THREE.BufferGeometry): THREE.BufferGeometry {
  const src = unitCone.attributes.position as THREE.BufferAttribute;
  const nrm = unitCone.attributes.normal as THREE.BufferAttribute;
  const pos: number[] = [];
  const nor: number[] = [];
  for (const [r, h, y] of layers) {
    for (let i = 0; i < src.count; i++) {
      pos.push(src.getX(i) * r, src.getY(i) * h + y, src.getZ(i) * r);
      const nx = nrm.getX(i) / r;
      const ny = nrm.getY(i) / h;
      const nz = nrm.getZ(i) / r;
      const l = Math.hypot(nx, ny, nz) || 1;
      nor.push(nx / l, ny / l, nz / l);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.computeBoundingSphere();
  return g;
}

interface PointVisual {
  ringMat: THREE.MeshBasicMaterial;
  discMat: THREE.MeshBasicMaterial;
  progMesh: THREE.Mesh;
  progMat: THREE.MeshBasicMaterial;
  progFrac: number;
  progTeam: number;
  carrier: THREE.Group;
  flagMat: THREE.MeshLambertMaterial;
  flagGeo: THREE.BufferGeometry;
  flagBase: Float32Array;
  finialMat: THREE.MeshLambertMaterial;
  baseY: number;
  ringY: number;
}

interface TreeDef {
  x: number;
  z: number;
  s: number;
  variant: number;
}
interface RockDef {
  x: number;
  z: number;
  r: number;
  sy: number;
  variant: number;
}

/* ============================================================================
 * World
 * ========================================================================== */

export class World {
  scene: THREE.Scene;
  colliders: Collider[] = [];
  rayExtra: Collider[] = [];
  mapRects: MapRect[] = [];
  coverPoints: CoverPoint[] = [];
  explosives: ExplosiveDef[] = [];

  private batcher = new GeoBatcher();
  private staticMesh: THREE.Mesh | null = null;
  private roadMesh: THREE.Mesh | null = null;
  private waterMesh!: THREE.Mesh;
  private pointVisuals: PointVisual[] = [];
  private clouds: { obj: THREE.Group; speed: number }[] = [];
  private dishes: { obj: THREE.Object3D; speed: number }[] = [];
  private smokePuffs: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }[] = [];
  private towerBeacon!: THREE.Mesh;
  private towerBeaconMat: THREE.MeshBasicMaterial | null = null;
  private cloudsHidden = false;
  private navInvalid: { edge: string; reason: string }[] = [];
  private treeCount = 0;
  private rockCount = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.buildTerrain();
    this.buildWater();
    this.buildSkyDecor();
    this.buildBattleSmoke();
    this.buildRoads();
    this.buildBridges();
    this.buildTower();
    this.buildBase(-1);
    this.buildBase(1);
    this.buildCheckpoint();
    this.buildGasStation();
    this.buildHillTop();
    this.buildSouthFarm();
    this.buildMidCover();
    this.buildOuterCover();
    this.buildTrenchProps();
    this.buildFlankSigns();
    this.buildForestLogs();
    this.buildPlazas();
    this.buildPointVisuals();
    this.finalizeStatic();
    this.buildScatter();
    this.buildCoverPoints();
    this.validateNavEdges();
  }

  /* ---------- WOBBLE-001E：地形/通道新增物件 ---------- */

  private textBoard(x: number, z: number, text: string, color: string): void {
    const gy = terrainHeight(x, z);
    const cv = document.createElement('canvas');
    cv.width = 256;
    cv.height = 96;
    const c = cv.getContext('2d') as CanvasRenderingContext2D;
    c.fillStyle = 'rgba(20, 28, 40, 0.9)';
    c.fillRect(0, 0, 256, 96);
    c.strokeStyle = color;
    c.lineWidth = 8;
    c.strokeRect(4, 4, 248, 88);
    c.fillStyle = '#ffffff';
    c.font = 'bold 34px "Microsoft YaHei", Arial, sans-serif';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText(text, 128, 50);
    const tex = new THREE.CanvasTexture(cv);
    const mat = new THREE.SpriteMaterial({ map: tex, transparent: true });
    const sp = new THREE.Sprite(mat);
    sp.position.set(x, gy + 3.0, z);
    sp.scale.set(5.2, 1.95, 1);
    this.scene.add(sp);
    this.cyl(x, z, gy, 0.13, 2.5, COLORS.woodDark, { solid: false });
  }

  /** 南线侧翼入口/出口可读路牌 + 北林伐木道指示 */
  private buildFlankSigns(): void {
    this.textBoard(-112, 15.5, '南线 ↓ 农舍·桥', '#ffd24a');
    this.textBoard(116, 27.5, '南线 ↓ 农舍·桥', '#ffd24a');
    this.textBoard(-40, 72, '← C 侧翼', '#7fd3ff');
    this.textBoard(52, 78, 'C 侧翼 →', '#7fd3ff');
    this.textBoard(-84, -92, '伐木道', '#d8b37a');
  }

  /** 北林倒木与土坎近距转角（低掩体，已避开导航边与据点圈） */
  private buildForestLogs(): void {
    const logs: [number, number, number, number][] = [
      [-66, -89, 4.2, 0.35], [-42, -90, 3.6, 1.05], [-12, -92, 4.4, -0.55], [12, -97, 3.8, 0.5],
      [34, -88, 4.0, -0.3], [40, -104, 3.4, 0.9], [-50, -108, 3.8, 0.2], [-2, -112, 4.0, -0.2],
    ];
    for (const [x, z, len, rot] of logs) {
      const gy = terrainHeight(x, z);
      if (!inBounds(x, z, 3)) continue;
      if (this.isBlocked(x, z, 1.4, gy)) continue;
      this.box(x, z, gy, len, 0.72, 0.68, COLORS.woodDark, { rotY: rot, cover: 'low' });
    }
  }

  /** 导航边校验专用：只把“结构障碍”（墙/建筑/门洞/大石墩）视为不可通行；树、旗杆、木桶、沙袋等小道具可绕行，不整边作废 */
  private navBlocked(x: number, z: number, r: number, feetY: number): boolean {
    for (const c of this.colliders) {
      if (feetY + 1.55 < c.minY || feetY + 0.45 > c.maxY) continue;
      if (c.kind === 'box') {
        const mw = c.maxX - c.minX;
        const md = c.maxZ - c.minZ;
        if (Math.max(mw, md) < 1.5) continue;
        if (x > c.minX - r && x < c.maxX + r && z > c.minZ - r && z < c.maxZ + r) return true;
      } else {
        if (c.r < 1.0) continue;
        const dx = x - c.x;
        const dz = z - c.z;
        const rr = c.r + r;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
    }
    return false;
  }

  /** 校验每条导航边：界内、门宽/碰撞（0.46m 半径）、沿途坡度与高差；不合法的边从寻路图移除并记录原因 */
  validateNavEdges(): void {
    const valid = new Array<boolean>(NAV_EDGES.length).fill(true);
    const invalid: { edge: string; reason: string }[] = [];
    for (let i = 0; i < NAV_EDGES.length; i++) {
      const [a, b] = NAV_EDGES[i];
      const [ax, az] = NAV_XY[a];
      const [bx, bz] = NAV_XY[b];
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(2, Math.ceil(len / 0.65));
      let reason = '';
      let prevY = this.ground(ax, az);
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = lerp(ax, bx, t);
        const z = lerp(az, bz, t);
        const y = this.ground(x, z);
        if (!inBounds(x, z, 1.0)) { reason = `out@${Math.round(x)},${Math.round(z)}`; break; }
        if (this.navBlocked(x, z, 0.42, y)) { reason = `blocked@${Math.round(x)},${Math.round(z)}`; break; }
        if (s > 0 && Math.abs(y - prevY) / (len / steps) > 1.15) { reason = `steep@${Math.round(x)},${Math.round(z)}`; break; }
        prevY = y;
      }
      if (reason) {
        valid[i] = false;
        invalid.push({ edge: `${navNodeLabel(a)}-${navNodeLabel(b)}`, reason });
      }
    }
    setNavEdgeValidity(valid);
    this.navInvalid = invalid;
  }

  /** 001E：AI 合法寻路入口（带临时屏蔽边） */
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>): { x: number; z: number }[] {
    return getPathToPoint(x, z, pointIdx, entry, avoid);
  }

  /** 001E：浅凹/伐木道泥地速度系数 */
  mudSlow(x: number, z: number): number {
    return mudSlowAt(x, z);
  }

  /* ---------- 基础方块 / 圆柱 ---------- */

  private box(
    x: number,
    z: number,
    baseY: number,
    w: number,
    h: number,
    d: number,
    color: number,
    opts: { solid?: boolean; cover?: 'high' | 'low'; rotY?: number } = {},
  ): void {
    const rot = opts.rotY ?? 0;
    this.batcher.addTRS(TPL_BOX, x, baseY + h / 2, z, w, h, d, color, rot);
    if (opts.solid !== false) {
      const hw = rot === 0 ? w / 2 : Math.max(w, d) / 2;
      const hd = rot === 0 ? d / 2 : Math.max(w, d) / 2;
      this.colliders.push({
        kind: 'box',
        x,
        z,
        r: 0,
        minX: x - hw,
        maxX: x + hw,
        minY: baseY,
        maxY: baseY + h,
        minZ: z - hd,
        maxZ: z + hd,
        cover: opts.cover ?? (h >= 1.4 ? 'high' : 'low'),
      });
      if (w * d >= 4.5 && h <= 9) this.mapRects.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
    }
  }

  private cyl(
    x: number,
    z: number,
    baseY: number,
    r: number,
    h: number,
    color: number,
    opts: { solid?: boolean; cover?: 'high' | 'low' } = {},
  ): void {
    this.batcher.addTRS(TPL_CYL, x, baseY + h / 2, z, r * 2, h, r * 2, color);
    if (opts.solid !== false) {
      this.colliders.push({
        kind: 'cyl',
        x,
        z,
        r,
        minX: x - r,
        maxX: x + r,
        minY: baseY,
        maxY: baseY + h,
        minZ: z - r,
        maxZ: z + r,
        cover: opts.cover ?? (h >= 1.4 ? 'high' : 'low'),
      });
    }
  }

  /** 沿 x 方向的墙，支持门/窗开口 */
  private wallAlongX(
    x0: number,
    x1: number,
    z: number,
    baseY: number,
    h: number,
    th: number,
    color: number,
    openings: { c: number; w: number; b: number; t: number }[] = [],
  ): void {
    const xs = new Set<number>([x0, x1]);
    for (const o of openings) {
      xs.add(clamp(o.c - o.w / 2, x0, x1));
      xs.add(clamp(o.c + o.w / 2, x0, x1));
    }
    const arr = [...xs].sort((a, b) => a - b);
    for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i];
      const b = arr[i + 1];
      if (b - a < 0.03) continue;
      const mid = (a + b) / 2;
      const op = openings.find((o) => mid > o.c - o.w / 2 && mid < o.c + o.w / 2);
      const len = b - a;
      if (!op) {
        this.box(mid, z, baseY, len, h, th, color, { solid: true });
      } else {
        if (op.b > 0.05) this.box(mid, z, baseY, len, op.b, th, color, { solid: true });
        const topY = baseY + op.t;
        if (baseY + h - topY > 0.05) this.box(mid, z, topY, len, baseY + h - topY, th, color, { solid: true });
      }
    }
  }

  /** 沿 z 方向的墙，支持门/窗开口 */
  private wallAlongZ(
    z0: number,
    z1: number,
    x: number,
    baseY: number,
    h: number,
    th: number,
    color: number,
    openings: { c: number; w: number; b: number; t: number }[] = [],
  ): void {
    const zs = new Set<number>([z0, z1]);
    for (const o of openings) {
      zs.add(clamp(o.c - o.w / 2, z0, z1));
      zs.add(clamp(o.c + o.w / 2, z0, z1));
    }
    const arr = [...zs].sort((a, b) => a - b);
    for (let i = 0; i < arr.length - 1; i++) {
      const a = arr[i];
      const b = arr[i + 1];
      if (b - a < 0.03) continue;
      const mid = (a + b) / 2;
      const op = openings.find((o) => mid > o.c - o.w / 2 && mid < o.c + o.w / 2);
      const len = b - a;
      if (!op) {
        this.box(x, mid, baseY, th, h, len, color, { solid: true });
      } else {
        if (op.b > 0.05) this.box(x, mid, baseY, th, op.b, len, color, { solid: true });
        const topY = baseY + op.t;
        if (baseY + h - topY > 0.05) this.box(x, mid, topY, th, baseY + h - topY, len, color, { solid: true });
      }
    }
  }

  /** 可进入的半开放建筑：四面墙 + 门 + 窗 + 屋顶，室内有地板 */
  private hut(
    cx: number,
    cz: number,
    w: number,
    d: number,
    h: number,
    baseY: number,
    wallColor: number,
    roofColor: number,
    door: 'n' | 's' | 'e' | 'w' = 's',
  ): void {
    const th = 0.36;
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const z0 = cz - d / 2;
    const z1 = cz + d / 2;
    const doorW = 1.8;
    const win = { w: 1.5, b: 1.05, t: 2.05 };
    // 南墙 z=z1
    this.wallAlongX(x0, x1, z1, baseY, h, th, wallColor,
      door === 's' ? [{ c: cx, w: doorW, b: 0, t: 2.25 }] : [{ c: cx, w: win.w, b: win.b, t: win.t }]);
    // 北墙 z=z0
    this.wallAlongX(x0, x1, z0, baseY, h, th, wallColor,
      door === 'n' ? [{ c: cx, w: doorW, b: 0, t: 2.25 }] : [{ c: cx, w: win.w, b: win.b, t: win.t }]);
    // 西墙 x=x0
    this.wallAlongZ(z0 + th / 2, z1 - th / 2, x0, baseY, h, th, wallColor,
      door === 'w' ? [{ c: cz, w: doorW, b: 0, t: 2.25 }] : [{ c: cz, w: 1.3, b: win.b, t: win.t }]);
    // 东墙 x=x1
    this.wallAlongZ(z0 + th / 2, z1 - th / 2, x1, baseY, h, th, wallColor,
      door === 'e' ? [{ c: cz, w: doorW, b: 0, t: 2.25 }] : [{ c: cz, w: 1.3, b: win.b, t: win.t }]);
    // 屋顶 + 檐口
    this.box(cx, cz, baseY + h, w + 0.8, 0.3, d + 0.8, roofColor, { solid: true });
    this.box(cx, cz, baseY + h + 0.3, w + 0.34, 0.18, d + 0.34, COLORS.roofWhite, { solid: false });
    // 地板
    this.box(cx, cz, baseY - 0.05, w - 0.3, 0.1, d - 0.3, COLORS.concreteDark, { solid: false });
    // 窗框（非碰撞装饰）
    this.box(cx, z1, baseY + 2.08, w + 0.2, 0.12, th + 0.12, COLORS.woodDark, { solid: false });
    this.box(cx, z0, baseY + 2.08, w + 0.2, 0.12, th + 0.12, COLORS.woodDark, { solid: false });
  }

  private crate(x: number, z: number, baseY: number, size: number, color: number = COLORS.wood): void {
    this.box(x, z, baseY, size, size, size, color);
    this.box(x, z, baseY + size, size * 1.04, 0.08, 0.18, COLORS.woodDark, { solid: false });
    this.box(x, z, baseY + size, 0.18, 0.08, size * 1.04, COLORS.woodDark, { solid: false });
  }

  private sandbags(x: number, z: number, baseY: number, w: number, d: number): void {
    const h = 1.1;
    this.box(x, z, baseY, w, h, d, COLORS.sandbag, { cover: 'low' });
    const alongX = w >= d;
    const len = alongX ? w : d;
    const n = Math.max(2, Math.round(len / 0.8));
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * (len / n);
      if (alongX) this.box(x + off, z, baseY + h, len / n + 0.06, 0.22, d * 0.86, COLORS.sandbagDark, { solid: false });
      else this.box(x, z + off, baseY + h, w * 0.86, 0.22, len / n + 0.06, COLORS.sandbagDark, { solid: false });
    }
  }

  private lowWall(x: number, z: number, baseY: number, len: number, alongX: boolean, color: number = COLORS.concrete): void {
    if (alongX) this.box(x, z, baseY, len, 1.35, 0.7, color, { cover: 'low' });
    else this.box(x, z, baseY, 0.7, 1.35, len, color, { cover: 'low' });
    const cap = alongX ? [len + 0.12, 0.14, 0.84] : [0.84, 0.14, len + 0.12];
    this.box(x, z, baseY + 1.35, cap[0], cap[1], cap[2], COLORS.concreteDark, { solid: false });
  }

  private container(x: number, z: number, baseY: number, color: number, rotY = 0): void {
    this.box(x, z, baseY, 5.6, 2.6, 2.6, color, { rotY });
    if (rotY === 0) {
      for (let i = -2; i <= 2; i++) this.box(x + i * 1.0, z, baseY + 0.2, 0.16, 2.2, 2.66, COLORS.metalDark, { solid: false });
      this.box(x, z, baseY + 2.6, 5.7, 0.1, 2.7, COLORS.metalDark, { solid: false });
    } else {
      this.box(x, z, baseY + 2.6, 2.7, 0.1, 5.7, COLORS.metalDark, { solid: false });
    }
  }

  private barrelMesh(x: number, z: number, baseY: number, color: number, explosive: boolean, radius = 5.5): void {
    const geo = new THREE.CylinderGeometry(0.44, 0.44, 1.12, 8);
    const mat = new THREE.MeshLambertMaterial({ color, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.set(x, baseY + 0.56, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
    if (explosive) {
      const ring = new THREE.Mesh(
        new THREE.CylinderGeometry(0.455, 0.455, 0.16, 8),
        new THREE.MeshLambertMaterial({ color: COLORS.yellow, flatShading: true }),
      );
      ring.position.y = 0.16;
      mesh.add(ring);
      this.explosives.push({ x, z, y: baseY, radius, alive: true, mesh });
      this.batcher.addTRS(TPL_CYL, x, baseY + 0.46, z, 0.9, 0.08, 0.9, 0x000000);
    }
    this.colliders.push({
      kind: 'cyl',
      x,
      z,
      r: 0.46,
      minX: x - 0.46,
      maxX: x + 0.46,
      minY: baseY,
      maxY: baseY + 1.12,
      minZ: z - 0.46,
      maxZ: z + 0.46,
      cover: 'low',
    });
  }

  private canopy(cx: number, cz: number, w: number, d: number, baseY: number, roofColor: number): void {
    const hx = w / 2 - 0.4;
    const hz = d / 2 - 0.4;
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) this.cyl(cx + sx * hx, cz + sz * hz, baseY, 0.28, 3.5, COLORS.metal, { cover: 'high' });
    this.box(cx, cz, baseY + 3.5, w, 0.32, d, roofColor, { solid: true });
    this.box(cx, cz, baseY + 3.82, w + 0.3, 0.12, d + 0.3, COLORS.white, { solid: false });
    this.box(cx - w / 2 + 0.5, cz, baseY + 3.0, 0.9, 0.5, d - 1.4, COLORS.red, { solid: false });
    this.box(cx + w / 2 - 0.5, cz, baseY + 3.0, 0.9, 0.5, d - 1.4, COLORS.red, { solid: false });
  }

  /* ---------- 地形 / 水面 / 天空 ---------- */

  private buildTerrain(): void {
    const W = 600;
    const D = 420;
    const segX = 168;
    const segZ = 118;
    const geo = new THREE.PlaneGeometry(W, D, segX, segZ);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const colors = new Float32Array(pos.count * 3);
    const cGrass = new THREE.Color(COLORS.grass);
    const cGrassD = new THREE.Color(COLORS.grassDark);
    const cRock = new THREE.Color(COLORS.rock);
    const cRockD = new THREE.Color(COLORS.rockDark);
    const cSand = new THREE.Color(0xe0cd98);
    const cMud = new THREE.Color(0x7a6040);
    const cForest = new THREE.Color(0x4f9a4a);
    const cOut = new THREE.Color(0x3f7a3c);
    const cHillTop = new THREE.Color(0x9aa59a);
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      const h = terrainHeight(x, z);
      pos.setY(i, h);
      const e = 1.0;
      const gx = (terrainHeight(x + e, z) - terrainHeight(x - e, z)) / (2 * e);
      const gz = (terrainHeight(x, z + e) - terrainHeight(x, z - e)) / (2 * e);
      const slope = Math.hypot(gx, gz);
      const col = new THREE.Color();
      const n = 0.5 + 0.5 * Math.sin(x * 0.11 + z * 0.07);
      col.copy(cGrass).lerp(cGrassD, n * 0.7);
      if (bd2(x, z, POINTS[1].x, POINTS[1].z) < 52 * 52) col.lerp(cForest, 0.55);
      const sz = streamZ(x);
      if (sz < 9000 && Math.abs(z - sz) < 6.5) col.lerp(cSand, 0.72);
      const tr = trenchAt(x, z);
      if (tr > 0.25) col.lerp(cMud, 0.75);
      const hr = Math.hypot(x, z * 0.96);
      if (hr < 10.4 && hr > -1) col.lerp(cHillTop, 0.45);
      if (slope > 0.55) col.copy(cRock).lerp(cRockD, clamp01((slope - 0.55) * 1.2));
      if (signedDistToPoly(x, z) > 2) col.lerp(cOut, 0.55);
      colors[i * 3] = col.r;
      colors[i * 3 + 1] = col.g;
      colors[i * 3 + 2] = col.b;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    mesh.name = 'terrain';
    this.scene.add(mesh);
  }

  private buildWater(): void {
    const geo = new THREE.PlaneGeometry(620, 440);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshLambertMaterial({ color: COLORS.water, transparent: true, opacity: 0.82, flatShading: true });
    this.waterMesh = new THREE.Mesh(geo, mat);
    this.waterMesh.position.y = WATER_Y;
    this.scene.add(this.waterMesh);
  }

  private buildSkyDecor(): void {
    const cloudMat = new THREE.MeshLambertMaterial({ color: COLORS.cloud, flatShading: true });
    const rng = makeRng(4242);
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group();
      const n = 2 + Math.floor(rng() * 2);
      for (let j = 0; j < n; j++) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(8 + rng() * 7, 3.2 + rng() * 1.8, 5.5 + rng() * 3), cloudMat);
        b.position.set((j - (n - 1) / 2) * 5.2, rng() * 1.2, rng() * 2.5);
        g.add(b);
      }
      g.position.set(-260 + rng() * 520, 52 + rng() * 16, -170 + rng() * 340);
      this.scene.add(g);
      this.clouds.push({ obj: g, speed: 0.35 + rng() * 0.35 });
    }
  }

  private buildBattleSmoke(): void {
    const mat = new THREE.MeshLambertMaterial({ color: 0x4b4f55, transparent: true, opacity: 0.34, flatShading: true, depthWrite: false });
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const sites: [number, number][] = [[-136, -46], [76, -70], [-78, 68], [100, 80], [26, 104], [-170, 82]];
    for (const [x, z] of sites) {
      const gy = terrainHeight(x, z);
      for (let i = 0; i < 4; i++) {
        const m = new THREE.Mesh(geo, mat.clone());
        m.visible = true;
        this.scene.add(m);
        this.smokePuffs.push({ mesh: m, baseX: x, baseY: gy + 0.5, baseZ: z, phase: i / 4, speed: 0.085 + (i % 2) * 0.015 });
      }
    }
  }

  private buildRoads(): void {
    const pos: number[] = [];
    const col: number[] = [];
    const idx: number[] = [];
    const cA = new THREE.Color(0xd2ad74);
    const cB = new THREE.Color(0xbd9862);
    let vi = 0;
    for (const road of ROAD_PATHS) {
      const pts = sampleSmooth(road.pts, 2.2);
      const hw = road.width / 2;
      const rows: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const a = pts[Math.max(0, i - 1)];
        const b = pts[Math.min(pts.length - 1, i + 1)];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const l = Math.hypot(dx, dz) || 1;
        const nx = -dz / l;
        const nz = dx / l;
        for (const s of [-1, 1]) {
          const px = pts[i].x + nx * hw * s;
          const pz = pts[i].z + nz * hw * s;
          const py = groundHeight(px, pz) + 0.07;
          pos.push(px, py, pz);
          const c = s < 0 ? cA : cB;
          col.push(c.r, c.g, c.b);
          rows.push(vi++);
        }
      }
      for (let i = 0; i < pts.length - 1; i++) {
        const a = rows[i * 2];
        const b = rows[i * 2 + 1];
        const c = rows[(i + 1) * 2];
        const d2 = rows[(i + 1) * 2 + 1];
        idx.push(a, b, c, b, d2, c);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    this.roadMesh = new THREE.Mesh(geo, mat);
    this.roadMesh.receiveShadow = true;
    this.scene.add(this.roadMesh);
  }

  private buildBridges(): void {
    for (const b of BRIDGES) {
      const deckY = b.deckY;
      this.box(b.x, b.z, deckY - 0.45, b.halfW * 2, 0.45, b.halfL * 2, COLORS.concrete, { solid: false });
      // 石桥墩
      for (const sz of [-1, 1]) {
        this.box(b.x, b.z + sz * (b.halfL - 0.5), deckY - 0.5, b.halfW * 1.9, 2.6, 1.1, COLORS.concreteDark, { solid: false });
      }
      // 桥面两侧矮石栏（碰撞）
      for (const sx of [-1, 1]) {
        this.box(b.x + sx * (b.halfW - 0.28), b.z, deckY, 0.5, 0.62, b.halfL * 2, COLORS.concreteDark, { cover: 'low' });
      }
      // 引桥坡面
      for (const sz of [-1, 1]) {
        this.box(b.x, b.z + sz * (b.halfL + b.ramp / 2), deckY - 1.4, b.halfW * 2, 0.35, b.ramp + 0.4, COLORS.woodDark, { solid: false });
      }
    }
  }

  private buildTower(): void {
    const { x: tx, z: tz, baseY, height, antenna } = TOWER;
    const segs = 8;
    for (let s = 0; s < segs; s++) {
      const y0 = baseY + (height / segs) * s;
      const hh = height / segs;
      const spread = lerp(1.9, 0.75, s / (segs - 1));
      const color = s % 2 === 0 ? COLORS.red : COLORS.white;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        this.batcher.addTRS(TPL_BOX, tx + sx * spread, y0 + hh / 2, tz + sz * spread, 0.24, hh, 0.24, color);
      }
      for (const sz of [-1, 1]) this.batcher.addTRS(TPL_BOX, tx, y0 + hh, tz + sz * spread, spread * 2, 0.15, 0.15, color);
      for (const sx of [-1, 1]) this.batcher.addTRS(TPL_BOX, tx + sx * spread, y0 + hh, tz, 0.15, 0.15, spread * 2, color);
      // 斜撑
      const diag = Math.hypot(spread * 2, hh);
      const ang = Math.atan2(hh, spread * 2);
      this.batcher.addTRS(TPL_BOX, tx, y0 + hh / 2, tz + spread, diag * 0.9, 0.1, 0.1, COLORS.metalDark, 0);
      void ang;
      for (const sx of [-1, 1]) {
        this.batcher.addTRS(TPL_BOX, tx + sx * spread, y0 + hh / 2, tz, 0.1, 0.1, diag * 0.9, COLORS.metalDark);
      }
    }
    // 检修平台（山顶）
    this.box(tx, tz, baseY + 1.2, 6.6, 0.28, 6.6, COLORS.metalDark, { solid: false });
    this.box(tx, tz, baseY + 8.0, 4.8, 0.25, 4.8, COLORS.metal, { solid: false });
    // 天线桅杆
    this.cyl(tx, tz, baseY + height, 0.16, antenna, COLORS.metal, { solid: false });
    this.cyl(tx, tz, baseY + height + antenna, 0.08, 1.4, COLORS.white, { solid: false });
    // 塔顶航标灯
    this.towerBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff3b2f });
    this.towerBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.34, 8, 6), this.towerBeaconMat);
    this.towerBeacon.position.set(tx, baseY + height + antenna + 1.5, tz);
    this.scene.add(this.towerBeacon);
    // 信号小耳朵
    for (const [dx, dy, dz] of [[1.5, 6.5, 0.4], [-1.4, 10.5, -0.4], [0.5, 14.5, 1.2]] as [number, number, number][]) {
      const dish = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.1, 0.28), new THREE.MeshLambertMaterial({ color: COLORS.white, flatShading: true }));
      dish.position.set(tx + dx, baseY + dy, tz + dz);
      this.scene.add(dish);
      this.dishes.push({ obj: dish, speed: 0.35 });
    }
    // 塔基碰撞（防止穿塔）
    this.colliders.push({
      kind: 'cyl', x: tx, z: tz, r: 1.5,
      minX: tx - 1.5, maxX: tx + 1.5, minZ: tz - 1.5, maxZ: tz + 1.5,
      minY: baseY, maxY: baseY + height, cover: 'high',
    });
  }

  /* ---------- 基地 / 据点建筑 ---------- */

  private buildBase(sx: -1 | 1): void {
    const bx = sx * (sx < 0 ? 192 : 192);
    const bz = sx < 0 ? -4 : 6;
    const inward = -sx;
    const teamColor = sx < 0 ? COLORS.containerBlue : COLORS.containerRed;
    const roof = sx < 0 ? COLORS.roofBlue : COLORS.roofRed;
    const gy = 0.5;
    // 围墙（高 2.3m）
    const gx = bx + inward * 15;
    const backX = bx - inward * 13.5;
    this.box(bx, bz - 15, gy, 29, 2.3, 0.55, COLORS.concrete, { cover: 'high' });
    this.box(bx, bz + 15, gy, 29, 2.3, 0.55, COLORS.concrete, { cover: 'high' });
    this.wallAlongZ(bz - 15, bz - 5.4, gx, gy, 2.3, 0.55, COLORS.concrete);
    this.wallAlongZ(bz + 5.4, bz + 15, gx, gy, 2.3, 0.55, COLORS.concrete);
    this.box(backX, bz, gy, 0.55, 2.3, 30, COLORS.concrete, { cover: 'high' });
    // 门柱 + 门楣
    for (const sz of [-1, 1]) this.box(gx, bz + sz * 5.6, gy, 1.0, 5.6, 1.0, COLORS.concreteDark);
    this.box(gx, bz, gy + 5.2, 0.7, 0.55, 12.2, teamColor, { solid: false });
    this.box(gx, bz, gy + 5.75, 1.2, 0.35, 13.0, roof, { solid: false });
    // 营房（实体）
    const bxc = bx - inward * 1.5;
    this.box(bxc, bz - 11.2, gy, 16, 3.1, 4.6, COLORS.concreteDark);
    this.box(bxc, bz - 11.2, gy + 3.1, 17, 0.35, 5.4, roof, { solid: true });
    // 棚库
    this.box(bxc + inward * 1.5, bz + 11.4, gy, 13.5, 2.9, 4.0, COLORS.metalDark);
    this.box(bxc + inward * 1.5, bz + 11.4, gy + 2.9, 14.6, 0.3, 5.0, roof, { solid: true });
    // 集装箱 / 物资（靠后墙，走廊保持通畅）
    this.container(bx - inward * 6.2, bz - 7.8, gy, teamColor);
    this.container(bx - inward * 1.0, bz + 7.2, gy, COLORS.containerTeal);
    for (const [dx, dz] of [[-5.0, -6.0], [-3.6, -6.4], [-5.2, -4.6]] as [number, number][]) this.crate(bx + inward * dx, bz + dz, gy, 1.0);
    this.sandbags(gx + inward * 4.2, bz - 5.6, gy, 2.8, 1.0);
    this.sandbags(gx + inward * 4.2, bz + 5.6, gy, 2.8, 1.0);
    // 门内油桶（可爆）
    this.barrelMesh(bx + inward * 9.4, bz - 7.8, gy, COLORS.red, true, 5.6);
    // 院内旗杆
    this.cyl(bx, bz, gy, 0.14, 10.5, COLORS.metal, { solid: false });
    const flag = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.3, 0.08), new THREE.MeshLambertMaterial({ color: teamColor, flatShading: true }));
    flag.position.set(bx + 1.3, gy + 9.6, bz);
    this.scene.add(flag);
  }

  private buildCheckpoint(): void {
    const cx = POINTS[0].x;
    const cz = POINTS[0].z;
    const gy = 0.5;
    // 北侧可进入检查站办公楼（门朝南，面向公路走廊 z∈[-11,-1]）
    this.hut(cx - 0.5, -16.2, 15, 7, 3.4, gy, COLORS.concrete, COLORS.roofBlue, 's');
    // 南侧岗棚/库房（实体）
    this.box(cx - 1, 4.8, gy, 9.2, 3.0, 5.8, COLORS.concreteDark);
    this.box(cx - 1, 4.8, gy + 3.0, 10.2, 0.34, 6.8, COLORS.roofBlue, { solid: true });
    // 门禁横梁（x≈-96，跨过公路）
    const gateX = cz < -50 ? -96 : -96;
    this.box(gateX, cz - 7.2, gy, 1.0, 5.4, 1.0, COLORS.concreteDark);
    this.box(gateX, cz + 7.2, gy, 1.0, 5.4, 1.0, COLORS.concreteDark);
    this.box(gateX, cz, gy + 5.0, 0.8, 0.55, 15.4, COLORS.blue, { solid: false });
    this.box(gateX, cz, gy + 5.55, 1.4, 0.28, 16.2, COLORS.roofBlue, { solid: false });
    // 门亭（道路两侧 z = cz±7.0）
    this.box(cx + 11, cz - 6.8, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    this.box(cx + 11, cz + 6.8, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    this.box(cx - 19, cz + 7.4, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    // 矮墙 / 沙袋 / 集装箱 / 木箱
    this.lowWall(cx + 15, cz + 7.6, gy, 5.2, true);
    this.lowWall(cx + 15, cz - 7.6, gy, 5.2, true);
    this.sandbags(cx - 8, cz - 6.6, gy, 3.4, 1.0);
    this.sandbags(cx - 10, cz + 7.4, gy, 3.4, 1.0);
    this.sandbags(cx + 6, cz + 8.0, gy, 3.0, 1.0);
    this.container(cx - 19.5, cz - 8.2, gy, COLORS.containerBlue);
    this.container(cx + 19.5, cz + 9.0, gy, COLORS.containerTeal);
    for (const [dx, dz] of [[-4, 3.0], [-2.4, 3.2], [-9, 9.0], [8, -4.2]] as [number, number][]) this.crate(cx + dx, cz + dz, gy, 1.05);
    // 红油桶（手雷联动）
    this.barrelMesh(cx - 5.5, cz + 8.4, gy, COLORS.red, true, 6.0);
    this.barrelMesh(cx + 12.5, cz + 9.2, gy, COLORS.red, true, 6.0);
    this.barrelMesh(cx - 22.5, cz + 6.2, gy, COLORS.orange, false);
    this.barrelMesh(cx + 22.0, cz - 6.0, gy, COLORS.orange, false);
  }

  private buildGasStation(): void {
    const cx = POINTS[3].x;
    const cz = POINTS[3].z;
    const gy = 0.5;
    // 北侧小卖部（可进入，门朝南面向公路）
    this.hut(cx - 0.5, cz - 8.6, 14, 7, 3.3, gy, COLORS.brick, COLORS.roofRed, 's');
    // 南侧加油棚 + 油泵
    this.canopy(cx, cz + 8.2, 10.5, 6.4, gy, COLORS.roofRed);
    this.box(cx - 2.4, cz + 8.2, gy, 1.2, 1.5, 1.9, COLORS.yellow);
    this.box(cx + 2.4, cz + 8.2, gy, 1.2, 1.5, 1.9, COLORS.yellow);
    this.cyl(cx - 2.4, cz + 8.2, gy + 1.5, 0.16, 1.15, COLORS.metalDark, { solid: false });
    this.cyl(cx + 2.4, cz + 8.2, gy + 1.5, 0.16, 1.15, COLORS.metalDark, { solid: false });
    // 门禁横梁（x≈98 跨公路）
    const gateX = cx - 15;
    this.box(gateX, cz - 7.0, gy, 1.0, 5.4, 1.0, COLORS.concreteDark);
    this.box(gateX, cz + 7.0, gy, 1.0, 5.4, 1.0, COLORS.concreteDark);
    this.box(gateX, cz, gy + 5.0, 0.8, 0.55, 15.0, COLORS.red, { solid: false });
    this.box(gateX, cz, gy + 5.55, 1.4, 0.28, 15.8, COLORS.roofRed, { solid: false });
    // 门亭
    this.box(cx - 19, cz + 8.0, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    this.box(cx - 19, cz - 6.6, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    this.box(cx + 11, cz - 5.6, gy, 2.2, 2.5, 2.2, COLORS.concrete);
    // 储油罐
    this.cyl(cx + 11.5, cz + 10.6, gy, 1.7, 3.2, COLORS.metal, { cover: 'high' });
    this.cyl(cx + 15.2, cz + 9.2, gy, 1.5, 2.8, COLORS.metalDark, { cover: 'high' });
    // 矮墙 / 沙袋 / 集装箱 / 木箱
    this.lowWall(cx - 14, cz - 7.8, gy, 4.8, true);
    this.lowWall(cx + 12.5, cz - 4.6, gy, 4.4, true);
    this.sandbags(cx + 7.5, cz + 4.2, gy, 3.0, 1.0);
    this.sandbags(cx - 8.0, cz + 2.8, gy, 3.4, 1.0);
    this.sandbags(cx + 4.0, cz - 4.2, gy, 3.2, 1.0);
    this.container(cx + 19.5, cz + 5.2, gy, COLORS.containerRed);
    this.container(cx - 19.0, cz - 8.8, gy, COLORS.containerTeal);
    for (const [dx, dz] of [[6.5, 6.0], [8.0, 6.3], [-6.4, 3.8], [16, -1.6]] as [number, number][]) this.crate(cx + dx, cz + dz, gy, 1.05);
    // 油桶（手雷连锁）
    this.barrelMesh(cx + 5.2, cz + 11.4, gy, COLORS.red, true, 6.5);
    this.barrelMesh(cx - 6.4, cz + 7.6, gy, COLORS.red, true, 6.0);
    this.barrelMesh(cx + 17.0, cz + 11.8, gy, COLORS.orange, false);
    this.barrelMesh(cx - 15.6, cz + 9.4, gy, COLORS.orange, false);
    // 站牌
    this.cyl(cx - 12.5, cz + 3.4, gy, 0.14, 4.4, COLORS.metal, { solid: false });
    this.box(cx - 12.5, cz + 3.4, gy + 4.2, 2.4, 1.2, 0.22, COLORS.red, { solid: false });
  }

  private buildHillTop(): void {
    const gy = HILL_C.topY;
    // 混凝土平台
    const plat = new THREE.Mesh(
      new THREE.CylinderGeometry(10.9, 11.0, 0.22, 36),
      new THREE.MeshLambertMaterial({ color: COLORS.concreteDark, flatShading: true }),
    );
    plat.position.set(0, gy - 0.04, 0);
    plat.receiveShadow = true;
    this.scene.add(plat);
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(10.3, 11.2, 40),
      new THREE.MeshLambertMaterial({ color: COLORS.concrete, flatShading: true, side: THREE.DoubleSide }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(0, gy + 0.1, 0);
    this.scene.add(ring);
    // 信号哨屋（可进入，门朝南）
    this.hut(-4.2, -4.2, 6.6, 5.2, 3.0, gy, COLORS.concrete, COLORS.roofWhite, 's');
    // 平台矮墙：四段弧形近似直墙，留出四向坡道缺口
    for (const [x, z, len, alongX] of [[-8.8, 2.2, 3.6, false], [8.8, -2.2, 3.6, false], [-3.4, 8.4, 4.4, true], [4.8, -8.2, 4.0, true]] as [number, number, number, boolean][]) {
      this.lowWall(x, z, gy, len, alongX);
    }
    this.sandbags(-8.6, -3.4, gy, 3.0, 1.0);
    this.sandbags(7.8, 4.2, gy, 3.2, 1.0);
    this.sandbags(1.8, 8.6, gy, 2.8, 1.0);
    for (const [x, z] of [[6.2, -5.8], [7.4, -5.4], [5.2, 6.2], [-8.8, 3.4], [2.0, -8.2]] as [number, number][]) this.crate(x, z, gy, 0.95);
    this.barrelMesh(4.8, 0.2, gy, COLORS.red, true, 6.0);
    this.barrelMesh(-1.2, 6.2, gy, COLORS.orange, false);
    // 平台边缘小砂岩露头（非碰撞装饰）
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.3;
      this.batcher.addTRS(TPL_BOX, Math.cos(a) * 11.6, gy - 0.15, Math.sin(a) * 11.6, 1.7, 0.8, 1.2, COLORS.rock, a);
    }
  }

  private buildSouthFarm(): void {
    const fx = SOUTH_FARM.x;
    const fz = SOUTH_FARM.z;
    const gy = 0.5;
    // 可进入谷仓 + 对面小仓
    this.hut(fx - 10, fz - 4, 9.2, 6.0, 3.7, gy, COLORS.warehouseWood, COLORS.roofRed, 'e');
    this.hut(fx + 10, fz + 2, 7.4, 5.2, 3.2, gy, COLORS.warehouseWoodDark, COLORS.roofWhite, 'w');
    // 筒仓
    this.cyl(fx - 5.6, fz + 7.0, gy, 2.1, 6.6, COLORS.metal, { cover: 'high' });
    this.batcher.addTRS(TPL_CONE, fx - 5.6, gy + 7.2, fz + 7.0, 4.6, 1.8, 4.6, COLORS.roofRed);
    // 矮石墙与草垛
    this.lowWall(fx - 3.2, fz - 7.2, gy, 4.4, true, COLORS.rock);
    this.lowWall(fx + 3.2, fz + 6.6, gy, 4.6, true, COLORS.rock);
    this.sandbags(fx + 1.8, fz - 3.2, gy, 3.0, 1.0);
    this.sandbags(fx - 2.0, fz + 3.6, gy, 3.2, 1.0);
    for (const [dx, dz] of [[0.6, 1.2], [2.2, 0.6], [-2.4, -2.6], [4.8, -4.4], [-4.6, 2.2]] as [number, number][]) this.crate(fx + dx, fz + dz, gy, 1.0, COLORS.sandbag);
    this.barrelMesh(fx + 3.6, fz - 0.2, gy, COLORS.red, true, 5.8);
    this.barrelMesh(fx - 6.8, fz - 6.2, gy, COLORS.orange, false);
  }

  private buildMidCover(): void {
    for (const sx of [-1, 1]) {
      // (±38,-44)：岩石块 + 沙袋 + 木箱（挡 A/D ↔ B 斜向长视线）
      const gy1 = terrainHeight(sx * 38, -44);
      this.box(sx * 38, -44, gy1, 2.8, 2.0, 1.6, COLORS.rock, { rotY: 0.25 * sx });
      this.sandbags(sx * 42.4, -48.4, terrainHeight(sx * 42.4, -48.4), 3.2, 1.0);
      this.crate(sx * 34.6, -47.2, terrainHeight(sx * 34.6, -47.2), 1.05);
      this.sandbags(sx * 34.0, -40.2, terrainHeight(sx * 34.0, -40.2), 2.6, 1.0);
      // (±38,+44)：矮石墙 + 沙袋 + 油桶（挡 A/D ↔ 南线斜向长视线）
      const gy2 = terrainHeight(sx * 38, 44);
      this.lowWall(sx * 38, 44, gy2, 5.4, true);
      this.sandbags(sx * 43.2, 47.6, terrainHeight(sx * 43.2, 47.6), 3.2, 1.0);
      this.barrelMesh(sx * 33.4, 47.0, terrainHeight(sx * 33.4, 47.0), sx < 0 ? COLORS.orange : COLORS.red, sx > 0, 5.2);
      // 山脚两翼 (±62,-20)/(±62,22)
      const gy3 = terrainHeight(sx * 62, -21);
      this.lowWall(sx * 62, -21, gy3, 4.6, true);
      this.sandbags(sx * 66.5, -24.2, terrainHeight(sx * 66.5, -24.2), 2.8, 1.0);
      const gy4 = terrainHeight(sx * 62, 22);
      this.lowWall(sx * 62, 22, gy4, 4.6, true);
      this.crate(sx * 66.4, 19.4, terrainHeight(sx * 66.4, 19.4), 1.05);
      this.container(sx * 76, 15.2, terrainHeight(sx * 76, 15.2), sx < 0 ? COLORS.containerBlue : COLORS.containerRed);
    }
  }

  private buildOuterCover(): void {
    for (const sx of [-1, 1]) {
      // 外环营地掩体
      const gy1 = terrainHeight(sx * 150, -70);
      this.box(sx * 150, -70, gy1, 3.2, 2.2, 2.0, COLORS.rock, { rotY: 0.3 * sx });
      this.sandbags(sx * 145, -75, terrainHeight(sx * 145, -75), 3.2, 1.0);
      this.crate(sx * 155, -66, terrainHeight(sx * 155, -66), 1.1);
      this.barrelMesh(sx * 158, -62, terrainHeight(sx * 158, -62), COLORS.red, true, 5.4);
      // 北林边缘大石（入口侧）
      const bx = sx * 12 + POINTS[1].x;
      void bx;
      const gy2 = terrainHeight(sx * 155, 66);
      this.lowWall(sx * 155, 66, gy2, 4.4, false);
      this.sandbags(sx * 150.5, 70.5, terrainHeight(sx * 150.5, 70.5), 2.8, 1.0);
      this.crate(sx * 159, 62, terrainHeight(sx * 159, 62), 1.0);
      // 检查站/加油站外沿沙袋
      this.sandbags(sx * 132, 2.4, terrainHeight(sx * 132, 2.4), 3.0, 1.0);
      this.crate(sx * 134, -2.4, terrainHeight(sx * 134, -2.4), 1.0);
      // 桥头沙袋
      for (const b of BRIDGES) {
        if (Math.sign(b.x) !== sx) continue;
        const zn = b.z - b.halfL - b.ramp - 1.4;
        const zs = b.z + b.halfL + b.ramp + 1.4;
        this.sandbags(b.x + sx * (b.halfW + 1.4), zn, terrainHeight(b.x + sx * (b.halfW + 1.4), zn), 2.6, 1.0);
        this.sandbags(b.x - sx * (b.halfW + 1.2), zs, terrainHeight(b.x - sx * (b.halfW + 1.2), zs), 2.6, 1.0);
      }
    }
  }

  private buildTrenchProps(): void {
    // 壕沟两端放矮沙袋胸墙，增强“手雷扔进壕沟”的战术感
    for (const t of TRENCHES) {
      for (const idx of [0, 1]) {
        const p = t.pts[idx === 0 ? t.pts.length - 1 : 0];
        const gy = terrainHeight(p[0], p[1]);
        if (!this.isBlocked(p[0] + 2.0, p[1], 0.8, gy)) this.sandbags(p[0] + 2.0, p[1], gy, 2.4, 0.9);
      }
    }
  }

  private buildPlazas(): void {
    const discMat = new THREE.MeshLambertMaterial({ color: COLORS.concrete, flatShading: true });
    for (const p of POINTS) {
      if (p.id === 'C') continue;
      const r = 8.4;
      const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), discMat);
      m.rotation.x = -Math.PI / 2;
      m.position.set(p.x, p.y + 0.045, p.z);
      m.receiveShadow = true;
      this.scene.add(m);
    }
    const farm = new THREE.Mesh(new THREE.CircleGeometry(7.5, 24), new THREE.MeshLambertMaterial({ color: 0xb9a27a, flatShading: true }));
    farm.rotation.x = -Math.PI / 2;
    farm.position.set(SOUTH_FARM.x, 0.55, SOUTH_FARM.z);
    farm.receiveShadow = true;
    this.scene.add(farm);
  }

  private finalizeStatic(): void {
    this.staticMesh = this.batcher.build();
    this.staticMesh.name = 'static-batched';
    this.scene.add(this.staticMesh);
  }

  private buildPointVisuals(): void {
    POINTS.forEach((p) => {
      const ringY = p.y + 0.09;
      const ringGeo = new THREE.RingGeometry(CAPTURE_RADIUS - 0.5, CAPTURE_RADIUS, 56);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({ color: COLORS.ringNeutral, transparent: true, opacity: 0.95, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(p.x, ringY, p.z);
      ring.renderOrder = 2;
      this.scene.add(ring);

      const discGeo = new THREE.CircleGeometry(CAPTURE_RADIUS - 0.5, 48);
      discGeo.rotateX(-Math.PI / 2);
      const discMat = new THREE.MeshBasicMaterial({ color: COLORS.ringNeutral, transparent: true, opacity: 0.16, depthWrite: false });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(p.x, ringY - 0.01, p.z);
      disc.renderOrder = 1;
      this.scene.add(disc);

      const progMat = new THREE.MeshBasicMaterial({
        color: TEAM_HEX[BLUE], transparent: true, opacity: 0.95, depthWrite: false, side: THREE.DoubleSide,
      });
      const progMesh = new THREE.Mesh(new THREE.BufferGeometry(), progMat);
      progMesh.position.set(p.x, ringY + 0.03, p.z);
      progMesh.renderOrder = 3;
      progMesh.visible = false;
      this.scene.add(progMesh);

      const poleH = 9.4;
      this.batcher.addTRS(TPL_CYL, p.x, p.y + poleH / 2, p.z, 0.2, poleH, 0.2, COLORS.metal);
      this.batcher.addTRS(TPL_CYL, p.x, p.y + 0.21, p.z, 0.72, 0.42, 0.72, COLORS.concreteDark);
      const finialMat = new THREE.MeshLambertMaterial({ color: COLORS.yellow, flatShading: true });
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), finialMat);
      finial.position.set(p.x, p.y + poleH + 0.12, p.z);
      this.scene.add(finial);

      const flagGeo = new THREE.PlaneGeometry(2.9, 1.75, 8, 3);
      flagGeo.translate(1.45, 0, 0);
      const flagMat = new THREE.MeshLambertMaterial({ color: COLORS.neutralFlag, flatShading: true, side: THREE.DoubleSide });
      const flag = new THREE.Mesh(flagGeo, flagMat);
      flag.castShadow = true;
      const carrier = new THREE.Group();
      carrier.position.set(p.x, p.y + 1.0, p.z);
      carrier.add(flag);
      this.scene.add(carrier);

      const sp = letterSprite(p.id);
      sp.position.set(p.x, p.y + poleH + 2.1, p.z);
      this.scene.add(sp);

      const flagPos = flagGeo.attributes.position as THREE.BufferAttribute;
      const base = new Float32Array(flagPos.array.length);
      base.set(flagPos.array as Float32Array);

      this.pointVisuals.push({
        ringMat, discMat, progMesh, progMat, progFrac: -1, progTeam: -1,
        carrier, flagMat, flagGeo, flagBase: base, finialMat, baseY: p.y, ringY,
      });
    });
  }

  /* ---------- 树 / 石头（InstancedMesh 合批） ---------- */

  private buildScatter(): void {
    const rng = makeRng(20261222);
    const trees: TreeDef[] = [];
    const rocks: RockDef[] = [];

    const reserved = (x: number, z: number, pad: number): boolean => {
      if (!inBounds(x, z, Math.max(2.6, pad))) return true;
      for (const p of POINTS) if (Math.hypot(x - p.x, z - p.z) < 14 + pad) return true;
      if (Math.hypot(x - SOUTH_FARM.x, z - SOUTH_FARM.z) < 13 + pad) return true;
      if (Math.hypot(x + 192, z + 4) < 18 || Math.hypot(x - 192, z - 6) < 18) return true;
      if (distToRoads(x, z) < 3.6 + pad) return true;
      const sz = streamZ(x);
      if (sz < 9000 && Math.abs(z - sz) < 9.5 + pad) return true;
      if (trenchAt(x, z) > 0.02) return true;
      for (const f of FORDS) if (Math.abs(x - f.x) < f.halfW + 4 && Math.abs(z - streamZ(x)) < 11) return true;
      for (const b of BRIDGES) if (Math.abs(x - b.x) < b.halfW + 2.5 && Math.abs(z - b.z) < b.halfL + b.ramp + 2.5) return true;
      return false;
    };

    const canPlace = (x: number, z: number, pad: number): boolean => {
      if (reserved(x, z, pad)) return false;
      const gy = terrainHeight(x, z);
      if (this.isBlocked(x, z, 0.9 + pad, gy)) return false;
      // 与已有树保持一点间距
      for (const t of trees) if (Math.hypot(t.x - x, t.z - z) < 2.8) return false;
      return true;
    };

    const placeTree = (x: number, z: number, s: number, variant: number): void => {
      const gy = terrainHeight(x, z);
      trees.push({ x, z, s, variant });
      this.colliders.push({
        kind: 'cyl', x, z, r: 0.5 * s,
        minX: x - 0.5 * s, maxX: x + 0.5 * s, minZ: z - 0.5 * s, maxZ: z + 0.5 * s,
        minY: gy, maxY: gy + 2.6 * s, cover: 'low',
      });
    };

    const placeRock = (x: number, z: number, r: number, sy: number, variant: number): void => {
      const gy = terrainHeight(x, z);
      rocks.push({ x, z, r, sy, variant });
      this.colliders.push({
        kind: 'cyl', x, z, r: r * 0.85,
        minX: x - r * 0.85, maxX: x + r * 0.85, minZ: z - r * 0.85, maxZ: z + r * 0.85,
        minY: gy - 0.35 * r, maxY: gy + r * 0.95 * sy, cover: 'high',
      });
    };

    // 1) B 森林环带（001E 加密林缘）：围绕旗圈的不规则空地与密集松林，避开中心 11m 清空区
    for (let i = 0; i < 460; i++) {
      const a = rng() * Math.PI * 2;
      const rr = 11 + rng() * 38;
      const x = POINTS[1].x + Math.cos(a) * rr;
      const z = POINTS[1].z + Math.sin(a) * rr * 0.95;
      // 不规则林内空地（保留可交战林间空隙）
      let inClearing = false;
      for (const [cx, cz, rx, rz] of [[-34, -108, 8, 5], [4, -68, 7, 5], [-46, -70, 6, 4.5], [18, -108, 6, 4]] as [number, number, number, number][]) {
        if (((x - cx) / rx) ** 2 + ((z - cz) / rz) ** 2 < 1) inClearing = true;
      }
      if (inClearing) continue;
      // 林缘加密（离 B 26~40m 更密）
      if (rr > 24 && rng() < 0.3) continue;
      if (!canPlace(x, z, 0.35)) continue;
      placeTree(x, z, 0.85 + rng() * 0.38, rng() < 0.5 ? 0 : 1);
    }
    // 东南林缘加密带（收紧 B 东侧林缘，减少一出林就横跑空草地）
    for (const [cx, cz, rx, rz, n] of [[-6, -104, 14, 7, 16], [-44, -102, 10, 6, 12], [6, -108, 9, 5, 10]] as [number, number, number, number, number][]) {
      for (let i = 0; i < n; i++) {
        const x = cx + (rng() - 0.5) * rx * 2;
        const z = cz + (rng() - 0.5) * rz * 2;
        if (canPlace(x, z, 0.35)) placeTree(x, z, 0.88 + rng() * 0.34, rng() < 0.5 ? 0 : 1);
      }
    }

    // 2) 对称重点树丛：切断 A/D ↔ B、A/D ↔ 南线以及外环之间的大田视线
    const groves: [number, number, number, number][] = [
      [28, -98, 7, 8], [36, -74, 6, 7], [44, -104, 6, 6], [18, -112, 5, 5], [58, -86, 6, 6],
      [66, -60, 5, 6], [76, -98, 5, 5], [98, -74, 6, 7], [128, -60, 5, 6], [152, -88, 6, 7],
      [168, -44, 5, 5], [142, -114, 5, 5], [122, 24, 5, 6], [162, 78, 6, 6], [120, 104, 6, 6],
      [80, 108, 5, 6], [52, 56, 4.5, 4], [188, 46, 4, 4], [92, -18, 4, 4], [70, 44, 4.5, 4],
      [106, 34, 4.5, 4], [40, 20, 4, 4], [64, -4, 4, 4],
    ];
    for (const [gx, gz, gr, n] of groves) {
      for (const sx of [-1, 1]) {
        for (let i = 0; i < n; i++) {
          const x = sx * (gx + (rng() - 0.5) * gr * 2.0);
          const z = gz + (rng() - 0.5) * gr * 2.0;
          if (!canPlace(x, z, 0.4)) continue;
          placeTree(x, z, 0.82 + rng() * 0.4, rng() < 0.5 ? 0 : 1);
        }
      }
    }

    // 3) 随机补树（保持总数 ~170，填补空地）
    for (let i = 0; i < 1200 && trees.length < 300; i++) {
      const x = (rng() * 2 - 1) * 208;
      const z = (rng() * 2 - 1) * 146;
      if (!canPlace(x, z, 0.9)) continue;
      placeTree(x, z, 0.8 + rng() * 0.45, rng() < 0.5 ? 0 : 1);
    }

    // 4) 石头：B 林缘大石 + 土丘/山腰/溪畔随机
    const explicitRocks: [number, number, number, number][] = [
      [-30, -76, 1.5, 1.0], [0, -98, 1.4, 0.9], [-34, -92, 1.2, 1.1], [-2, -74, 1.1, 0.85],
      [42, -46, 1.5, 1.0], [-42, -46, 1.5, 1.0], [46, 46, 1.4, 0.95], [-46, 46, 1.4, 0.95],
      [18, -34, 1.3, 0.9], [-18, -34, 1.3, 0.9], [26, 34, 1.2, 1.0], [-26, 34, 1.2, 1.0],
    ];
    for (const [x, z, r, sy] of explicitRocks) {
      if (inBounds(x, z, 2.4) && distToRoads(x, z) > 3.5 && !this.isBlocked(x, z, 0.8, terrainHeight(x, z)) && trenchAt(x, z) < 0.05) {
        placeRock(x, z, r, sy, rng() < 0.5 ? 0 : 1);
      }
    }
    for (let i = 0; i < 700 && rocks.length < 72; i++) {
      const x = (rng() * 2 - 1) * 200;
      const z = (rng() * 2 - 1) * 140;
      if (reserved(x, z, 1.2)) continue;
      if (this.isBlocked(x, z, 1.4, terrainHeight(x, z))) continue;
      // 不把石头堆到据点圈里
      let nearPt = false;
      for (const p of POINTS) if (Math.hypot(x - p.x, z - p.z) < 12) nearPt = true;
      if (nearPt) continue;
      placeRock(x, z, 0.7 + rng() * 0.75, 0.75 + rng() * 0.35, rng() < 0.5 ? 0 : 1);
    }

    // B 林缘倒木（低掩体）
    for (const [x, z, len, rot] of [[-30, -92, 3.4, 0.5], [-4, -84, 3.0, -0.4], [-26, -70, 3.2, 1.0], [-8, -98, 2.8, 0.2]] as [number, number, number, number][]) {
      const gy = terrainHeight(x, z);
      if (inBounds(x, z, 2) && !this.isBlocked(x, z, 1.2, gy)) this.box(x, z, gy, len, 0.65, 0.6, COLORS.woodDark, { rotY: rot, cover: 'low' });
    }

    this.treeCount = trees.length;
    this.rockCount = rocks.length;

    // --- 树 InstancedMesh ---
    const treeMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const trunkGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    const trunkIM = new THREE.InstancedMesh(trunkGeo, treeMat, trees.length);
    const cone = new THREE.ConeGeometry(1, 1, 7).toNonIndexed();
    const foliage = mergeConeLayers([[1.75, 2.3, 2.0], [1.35, 1.9, 3.15], [0.95, 1.5, 4.25]], cone);
    const leafIM = new THREE.InstancedMesh(foliage, treeMat, trees.length);
    const m4 = new THREE.Matrix4();
    const q0 = new THREE.Quaternion();
    const col = new THREE.Color();
    const leafA = new THREE.Color(COLORS.treeLeaf);
    const leafB = new THREE.Color(COLORS.treeLeaf2);
    const trunkC = new THREE.Color(COLORS.treeTrunk);
    trees.forEach((t, i) => {
      const gy = terrainHeight(t.x, t.z);
      m4.compose(new THREE.Vector3(t.x, gy + 1.0 * t.s, t.z), q0, new THREE.Vector3(0.26 * t.s, 2.0 * t.s, 0.26 * t.s));
      trunkIM.setMatrixAt(i, m4);
      trunkIM.setColorAt(i, trunkC);
      m4.compose(new THREE.Vector3(t.x, gy, t.z), q0, new THREE.Vector3(t.s, t.s, t.s));
      leafIM.setMatrixAt(i, m4);
      leafIM.setColorAt(i, col.copy(t.variant === 0 ? leafA : leafB));
    });
    for (const im of [trunkIM, leafIM]) {
      im.castShadow = true;
      im.receiveShadow = true;
      im.frustumCulled = false;
      im.instanceMatrix.needsUpdate = true;
      if (im.instanceColor) im.instanceColor.needsUpdate = true;
      this.scene.add(im);
    }

    const rockRaw = new THREE.DodecahedronGeometry(1, 0);
    const rockGeo = rockRaw.index ? rockRaw.toNonIndexed() : rockRaw;
    const rockMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const rockIM = new THREE.InstancedMesh(rockGeo, rockMat, rocks.length);
    const rA = new THREE.Color(COLORS.rock);
    const rB = new THREE.Color(COLORS.rockDark);
    const eul = new THREE.Euler();
    rocks.forEach((r, i) => {
      const gy = terrainHeight(r.x, r.z);
      q0.setFromEuler(eul.set(0, i * 1.73 + r.r, 0));
      m4.compose(new THREE.Vector3(r.x, gy + r.r * 0.35 * r.sy, r.z), q0, new THREE.Vector3(r.r, r.r * 0.72 * r.sy, r.r));
      rockIM.setMatrixAt(i, m4);
      rockIM.setColorAt(i, col.copy(r.variant === 0 ? rA : rB));
    });
    q0.identity();
    rockIM.castShadow = true;
    rockIM.receiveShadow = true;
    rockIM.frustumCulled = false;
    rockIM.instanceMatrix.needsUpdate = true;
    if (rockIM.instanceColor) rockIM.instanceColor.needsUpdate = true;
    this.scene.add(rockIM);
  }

  /* ---------- 掩体点提取 ---------- */

  private buildCoverPoints(): void {
    const front = new THREE.Vector3();
    const target = new THREE.Vector3();
    const push = (x: number, z: number, baseY: number, coverIdx: number) => {
      if (!inBounds(x, z, 3.2)) return;
      const gy = terrainHeight(x, z);
      const b = bridgeSurface(x, z);
      if (b !== null) return;
      if (trenchAt(x, z) > 0.12) return;
      if (Math.abs(gy - baseY) > 4.5) return;
      if (this.isBlocked(x, z, 0.46, gy)) return;
      const above = baseY - gy;
      if (above < 0.95 || above > 5.0) return;
      const c = this.colliders[coverIdx];
      const cx0 = c.kind === 'box' ? (c.minX + c.maxX) / 2 : c.x;
      const cz0 = c.kind === 'box' ? (c.minZ + c.maxZ) / 2 : c.z;
      let nx = x - cx0;
      let nz = z - cz0;
      const nl = Math.hypot(nx, nz) || 1;
      nx /= nl;
      nz /= nl;
      // 掩体校验：从掩体点朝实体中心射一条腰高射线，必须真的被该实体挡住
      front.set(x, gy + 1.0, z);
      target.set(cx0, gy + 1.0, cz0);
      const tl = Math.hypot(cx0 - x, cz0 - z);
      if (tl < 0.2) return;
      _tmpDir.subVectors(target, front).multiplyScalar(1 / tl);
      if (!this.raycast(front, _tmpDir, tl + 0.7)) return;
      for (const cp of this.coverPoints) if (Math.hypot(cp.x - x, cp.z - z) < 0.9) return;
      this.coverPoints.push({ x, y: gy, z, stance: above >= 1.9 ? 1 : 0, coverIdx, nx, nz });
    };
    this.colliders.forEach((c, ci) => {
      if (c.kind === 'box') {
        const w = c.maxX - c.minX;
        const d = c.maxZ - c.minZ;
        const h = c.maxY - c.minY;
        if (h < 0.95 || h > 7 || w < 0.7 || d < 0.7) return;
        const gy = terrainHeight((c.minX + c.maxX) / 2, (c.minZ + c.maxZ) / 2);
        if (c.minY - gy > 2.6) return;
        if (c.maxY - c.minY < 0.05) return;
        const off = 0.64;
        push((c.minX + c.maxX) / 2, c.minZ - off, c.maxY, ci);
        push((c.minX + c.maxX) / 2, c.maxZ + off, c.maxY, ci);
        push(c.minX - off, (c.minZ + c.maxZ) / 2, c.maxY, ci);
        push(c.maxX + off, (c.minZ + c.maxZ) / 2, c.maxY, ci);
      } else {
        const h = c.maxY - c.minY;
        if (c.r < 0.4 || h < 1.25 || h > 7) return;
        const gy = terrainHeight(c.x, c.z);
        if (c.minY - gy > 2.6) return;
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + 0.4;
          push(c.x + Math.cos(a) * (c.r + 0.66), c.z + Math.sin(a) * (c.r + 0.66), c.maxY, ci);
        }
      }
    });
  }

  /* ---------- 每帧动画 / 开关 ---------- */

  setCloudsHidden(v: boolean): void {
    this.cloudsHidden = v;
    for (const c of this.clouds) c.obj.visible = !v;
  }

  update(time: number): void {
    for (const v of this.pointVisuals) {
      const pos = v.flagGeo.attributes.position as THREE.BufferAttribute;
      const base = v.flagBase;
      for (let i = 0; i < pos.count; i++) {
        const bx = base[i * 3];
        const by = base[i * 3 + 1];
        const k = bx / 2.9;
        pos.setZ(i, Math.sin(bx * 2.4 - time * 7.5) * 0.2 * k + Math.sin(by * 3.2 + time * 4.6) * 0.05 * k);
      }
      pos.needsUpdate = true;
      v.flagGeo.computeVertexNormals();
    }
    for (const d of this.dishes) d.obj.rotation.y = time * d.speed;
    if (!this.cloudsHidden) {
      for (const c of this.clouds) {
        c.obj.position.x += c.speed * 0.016;
        if (c.obj.position.x > 276) c.obj.position.x = -276;
      }
    }
    this.waterMesh.position.y = WATER_Y + Math.sin(time * 1.3) * 0.015;
    for (const sp of this.smokePuffs) {
      const t = (sp.phase + time * sp.speed) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(time * 0.9 + sp.phase * 6) * 0.8 + t * 5.2,
        sp.baseY + t * 18,
        sp.baseZ + Math.cos(time * 0.7 + sp.phase * 5) * 0.6 + t * 1.4,
      );
      sp.mesh.scale.setScalar(0.8 + t * 2.9);
      sp.mesh.rotation.y = time * 0.4 + sp.phase * 4;
      const mat = sp.mesh.material as THREE.MeshLambertMaterial;
      mat.opacity = Math.sin(t * Math.PI) * 0.4;
    }
    if (this.towerBeaconMat) {
      const p = 0.5 + 0.5 * Math.sin(time * 3.4);
      this.towerBeaconMat.color.setRGB(1, 0.12 + 0.26 * p, 0.08);
      this.towerBeacon.scale.setScalar(0.38 + 0.22 * p);
    }
  }

  setPointVisual(index: number, control: number, capTeam: Team | null, contested: boolean, time: number): void {
    const v = this.pointVisuals[index];
    if (!v) return;
    const sign = control > 0.02 ? BLUE : control < -0.02 ? RED : -1;
    const ownerColor = sign === BLUE ? TEAM_HEX[BLUE] : sign === RED ? TEAM_HEX[RED] : COLORS.ringNeutral;
    const pulse = 0.5 + 0.5 * Math.sin(time * 7);
    if (contested) {
      v.ringMat.color.setHex(pulse > 0.5 ? 0xffd23f : 0xffffff);
      v.discMat.color.setHex(0xffd23f);
      v.discMat.opacity = 0.14 + pulse * 0.12;
    } else {
      v.ringMat.color.setHex(ownerColor);
      v.discMat.color.setHex(ownerColor);
      v.discMat.opacity = 0.13 + (capTeam !== null ? 0.05 * pulse + 0.04 : 0);
    }
    const frac = Math.abs(control);
    v.carrier.position.y = v.baseY + 1.0 + frac * 6.0;
    const flagColor = sign === BLUE ? TEAM_FLAG[BLUE] : sign === RED ? TEAM_FLAG[RED] : COLORS.neutralFlag;
    v.flagMat.color.setHex(flagColor);
    v.finialMat.color.setHex(sign === -1 ? COLORS.yellow : TEAM_HEX[sign]);
    if (capTeam === null) {
      v.progMesh.visible = false;
    } else {
      const blueCap = capTeam === BLUE;
      const arcFrac = blueCap ? (control + 1) / 2 : (1 - control) / 2;
      if (Math.abs(arcFrac - v.progFrac) > 0.012 || v.progTeam !== capTeam) {
        v.progFrac = arcFrac;
        v.progTeam = capTeam;
        v.progMesh.geometry.dispose();
        const fracClamped = clamp01(arcFrac);
        const g = new THREE.RingGeometry(CAPTURE_RADIUS + 0.12, CAPTURE_RADIUS + 0.62, 56, 1, Math.PI / 2, Math.max(0.02, fracClamped * Math.PI * 2));
        g.rotateX(-Math.PI / 2);
        v.progMesh.geometry = g;
      }
      v.progMat.color.setHex(TEAM_HEX[capTeam]);
      v.progMesh.visible = true;
    }
  }

  /* ---------- 查询 ---------- */

  ground(x: number, z: number): number {
    return groundHeight(x, z);
  }

  support(x: number, z: number, feetY: number): number {
    let g = groundHeight(x, z);
    for (const c of this.colliders) {
      if (c.maxY <= g + 0.02 || c.maxY > feetY + 0.45) continue;
      let inside = false;
      if (c.kind === 'box') {
        inside = x >= c.minX - 0.12 && x <= c.maxX + 0.12 && z >= c.minZ - 0.12 && z <= c.maxZ + 0.12;
      } else {
        const dx = x - c.x;
        const dz = z - c.z;
        const rr = c.r + 0.12;
        inside = dx * dx + dz * dz <= rr * rr;
      }
      if (inside) g = c.maxY;
    }
    const b = bridgeSurface(x, z);
    if (b !== null) g = Math.max(g, b);
    return g;
  }

  resolveCircle(pos: THREE.Vector3, vel: THREE.Vector3, radius: number): void {
    // 多边形可玩边界：越界时投影回内侧
    const clamped = clampToPoly(pos.x, pos.z, radius + 0.2);
    if (clamped.moved) {
      const nx = clamped.x - pos.x;
      const nz = clamped.z - pos.z;
      const l = Math.hypot(nx, nz) || 1;
      pos.x = clamped.x;
      pos.z = clamped.z;
      const vn = vel.x * (nx / l) + vel.z * (nz / l);
      if (vn < 0) {
        vel.x -= vn * (nx / l);
        vel.z -= vn * (nz / l);
      }
    }
    for (let pass = 0; pass < 2; pass++) {
      for (const c of this.colliders) {
        if (pos.y + 1.55 < c.minY || pos.y + 0.45 > c.maxY) continue;
        if (c.kind === 'box') {
          const nx = clamp(pos.x, c.minX, c.maxX);
          const nz = clamp(pos.z, c.minZ, c.maxZ);
          const dx = pos.x - nx;
          const dz = pos.z - nz;
          const d2 = dx * dx + dz * dz;
          if (d2 >= radius * radius) continue;
          if (d2 > 1e-8) {
            const d = Math.sqrt(d2);
            const ux = dx / d;
            const uz = dz / d;
            const push = radius - d + 0.001;
            pos.x += ux * push;
            pos.z += uz * push;
            const vn = vel.x * ux + vel.z * uz;
            if (vn < 0) {
              vel.x -= vn * ux;
              vel.z -= vn * uz;
            }
          } else {
            // 已位于箱体投影内部：若该箱体底面高于抬脚高度，说明是头顶板/涵洞顶板，不能把人水平弹到另一侧
            if (c.minY > pos.y + 0.45) continue;
            const pl = pos.x - c.minX;
            const pr = c.maxX - pos.x;
            const pb = pos.z - c.minZ;
            const pf = c.maxZ - pos.z;
            const m = Math.min(pl, pr, pb, pf);
            if (m === pl) pos.x = c.minX - radius - 0.001;
            else if (m === pr) pos.x = c.maxX + radius + 0.001;
            else if (m === pb) pos.z = c.minZ - radius - 0.001;
            else pos.z = c.maxZ + radius + 0.001;
          }
        } else {
          const dx = pos.x - c.x;
          const dz = pos.z - c.z;
          const rr = c.r + radius;
          const d2 = dx * dx + dz * dz;
          if (d2 >= rr * rr) continue;
          const d = Math.sqrt(d2) || 1e-4;
          const ux = dx / d;
          const uz = dz / d;
          const push = rr - d + 0.001;
          pos.x += ux * push;
          pos.z += uz * push;
          const vn = vel.x * ux + vel.z * uz;
          if (vn < 0) {
            vel.x -= vn * ux;
            vel.z -= vn * uz;
          }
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
        const dx = x - c.x;
        const dz = z - c.z;
        const rr = c.r + r;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
    }
    return false;
  }

  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): RayHit | null {
    let best: RayHit | null = null;
    let bestT = maxDist;
    for (const c of this.colliders) {
      const h = rayCollider(origin, dir, c, bestT);
      if (h && h.t < bestT) {
        bestT = h.t;
        best = c.cover ? { ...h, cover: c.cover } : h;
      }
    }
    for (const c of this.rayExtra) {
      const h = rayCollider(origin, dir, c, bestT);
      if (h && h.t < bestT) {
        bestT = h.t;
        best = c.cover ? { ...h, cover: c.cover } : h;
      }
    }
    const th = rayTerrain(origin, dir, bestT);
    if (th && th.t < bestT) {
      bestT = th.t;
      best = th;
    }
    return best;
  }

  blockedLOS(from: THREE.Vector3, to: THREE.Vector3): boolean {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const dz = to.z - from.z;
    const dist = Math.hypot(dx, dy, dz);
    if (dist < 0.01) return false;
    const dir = new THREE.Vector3(dx / dist, dy / dist, dz / dist);
    const hit = this.raycast(from, dir, dist - 0.5);
    return hit !== null && hit.t < dist - 0.5;
  }

  /** R2.1：与 RidgeWorld 同口径的掩体评价入口（测试/调试共享 BODY_REF） */
  evalCover(x: number, z: number, footY: number, enemyX: number, enemyZ: number, enemyFootY: number, enemyCrouched: boolean) {
    return evaluateCoverAt(this, { x, z, footY }, { x: enemyX, z: enemyZ, footY: enemyFootY, crouched: enemyCrouched });
  }

  debugInfo() {
    return {
      towerTopY: TOWER.baseY + TOWER.height,
      towerAntennaTopY: TOWER.baseY + TOWER.height + TOWER.antenna + 0.7,
      towerPos: [TOWER.x, TOWER.z],
      hillTopY: Math.round(terrainHeight(0, 0) * 100) / 100,
      cloudsVisible: !this.cloudsHidden,
      clouds: this.clouds.length,
      trees: this.treeCount,
      rocks: this.rockCount,
      staticTris: this.batcher.tris,
      roads: ROAD_PATHS.length,
      navNodes: NAV_XY.length,
      coverPoints: this.coverPoints.length,
      coverHigh: this.coverPoints.filter((c) => c.stance === 1).length,
      coverLow: this.coverPoints.filter((c) => c.stance === 0).length,
      fords: FORDS.map((f) => ({ x: f.x, halfW: f.halfW, bedY: Math.round(terrainHeight(f.x, streamZ(f.x)) * 100) / 100 })),
      trenches: TRENCHES.length,
      trenchesInput: TRENCH_WEST.length,
      mounds: MOUNDS.map((m) => ({ x: m.x, z: m.z, h: m.h, topY: Math.round(terrainHeight(m.x, m.z) * 100) / 100 })),
      terracing: {
        top: Math.round(terrainHeight(0, 0) * 100) / 100,
        mid: Math.round(terrainHeight(16.5, 0) * 100) / 100,
        low: Math.round(terrainHeight(25.5, 0) * 100) / 100,
        foot: Math.round(terrainHeight(36, 0) * 100) / 100,
      },
      bridges: BRIDGES.map((b) => ({ name: b.name, x: b.x, z: Math.round(b.z * 10) / 10, halfW: b.halfW, deckY: bridgeSurface(b.x, b.z) })),
      waterY: WATER_Y,
      streamSamples: [-190, -156, -124, -84, -64, 64, 84, 124, 156, 190].map((x) => [x, streamZ(x) > 9000 ? 9999 : Math.round(streamZ(x) * 10) / 10]),
      staticMeshTris: this.staticMesh ? this.batcher.tris : 0,
      roadMesh: this.roadMesh !== null,
      playPoly: PLAY_POLY.length,
      playArea: Math.round(playPolyArea()),
      playBounds: { ...MAP_BOUNDS },
      points: POINTS.map((p) => ({ id: p.id, x: p.x, y: p.y, z: p.z })),
      bases: [HOME_BASE.W, HOME_BASE.E],
      explosives: this.explosives.length,
      streamSpan: STREAM_SPAN,
      // WOBBLE-001E
      navEdges: NAV_EDGES.length,
      navEdgesInvalid: this.navInvalid.length,
      navInvalid: this.navInvalid,
      ridgeSamples: RIDGES.map((r) => ({ name: r.name, h: r.h, at: r.pts.map((p) => Math.round(terrainHeight(p[0], p[1]) * 100) / 100) })),
      hollowSamples: HOLLOWS.map((h) => ({ name: h.name, slow: h.slow, at: h.pts.map((p) => Math.round(terrainHeight(p[0], p[1]) * 100) / 100) })),
      flankChannel: FLANK_CHANNEL,
    };
  }
}

function bd2(x: number, z: number, cx: number, cz: number): number {
  return (x - cx) * (x - cx) + (z - cz) * (z - cz);
}

export function distToPolyEdge(x: number, z: number): number {
  return nearestOnPoly(x, z).d;
}