import * as THREE from 'three';
import { BLUE, RED, COLORS, WATER_Y, CAPTURE_RADIUS, TEAM_HEX, TEAM_FLAG, type Team } from './config';
import { clamp, clamp01, lerp, smoothstep, makeRng } from './math';

/* ============================================================================
 * WOBBLE-001B ·「玩具边境 Toy Border」（借鉴《里海边境》）
 * 严格左右对称（x → -x）：
 *   A(-74, 0) 蓝队检查站 · B(0, -52) 北林仓库 · C(0, 0) +5.5m 信号铁塔山
 *   D(0, +52) 南溪加油站 · E(+74, 0) 红队检查站
 * 偏南浅溪 z ≈ 40~45 + 3 座实心宽石桥（西 / 中南 / 东）
 * 静态几何全部合批进 GeoBatcher（1 个 draw call），树/石走 InstancedMesh。
 * ========================================================================== */

export interface PointDef {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  desc: string;
  x: number;
  y: number;
  z: number;
}

export const HILL_C = { topY: 5.5, flatR: 8.6, slopeR: 28 };
export const TOWER = { x: 0, z: 4.6, baseY: HILL_C.topY, height: 28, antenna: 4.4 };

export const POINTS: PointDef[] = [
  { id: 'A', name: 'A 蓝队检查站', desc: '检查站', x: -90, y: 0.5, z: 0 },
  { id: 'B', name: 'B 北林仓库', desc: '北林仓库', x: 0, y: 0.5, z: -62 },
  { id: 'C', name: 'C 信号铁塔', desc: '信号铁塔', x: 0, y: HILL_C.topY, z: 0 },
  { id: 'D', name: 'D 溪畔加油站', desc: '加油站', x: 0, y: 0.5, z: 62 },
  { id: 'E', name: 'E 红队检查站', desc: '检查站', x: 90, y: 0.5, z: 0 },
];

/** control ∈ [-1, 1]：+1 蓝队完全占领，-1 红队完全占领，0 中立 */
export const INITIAL_CONTROL = [1, 0, 0, 0, -1];
export const POINT_NODE = [0, 1, 2, 3, 4];

/* ============================================================================
 * 浅溪与三座石桥
 * ========================================================================== */

/** 偏南浅溪中心线：左右对称（x 偶函数），z ∈ [50, 55.2] */
export function streamZ(x: number): number {
  return 50 + 2.6 * (1 - Math.cos(x * 0.07));
}

export const STREAM = {
  bedY: -0.95,
  carveIn: 2.7,
  carveOut: 7.4,
  bankY: 0.5,
};

export interface BridgeDef {
  name: string;
  x: number;
  z: number;
  halfW: number;
  halfL: number;
  ramp: number;
  deckY: number;
}

/** 三座实心宽石桥：西(-62) / 中南(0) / 东(+62)，桥面宽 10m（为 M2 坦克预留） */
export const BRIDGES: BridgeDef[] = [-62, 0, 62].map((x, i) => ({
  name: ['西石桥', '中南石桥', '东石桥'][i],
  x,
  z: streamZ(x),
  halfW: 5.0,
  halfL: 8.0,
  ramp: 3.6,
  deckY: 0.9,
}));

export const BRIDGE_BANK_Y = 0.5;

/** 桥面/引桥高度，不在桥上返回 null */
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
 * 航点图（北 / 中 / 南三路 + 三座桥，左右对称）
 * ========================================================================== */

const NAV_XY: [number, number][] = [
  [-90, 0], //  0 A
  [0, -62], //  1 B
  [0, 0], //  2 C（山顶）
  [0, 62], //  3 D
  [90, 0], //  4 E
  [-68, -29], //  5 A-B 中途
  [-52, 0], //  6 中轴大道西
  [-22, 0], //  7 山脚西
  [22, 0], //  8 山脚东
  [52, 0], //  9 中轴大道东
  [68, -29], // 10 B-E 中途
  [0, -30], // 11 B-C 中途
  [0, 20], // 12 C-D 山腰南
  [0, 38], // 13 中南桥北
  [0, 50], // 14 中南桥心
  [0, 58], // 15 中南桥南
  [-62, 38], // 16 西桥北
  [-62, 53], // 17 西桥心
  [-62, 65], // 18 西桥南
  [-36, 62], // 19 D 西侧
  [62, 38], // 20 东桥北
  [62, 53], // 21 东桥心
  [62, 65], // 22 东桥南
  [36, 62], // 23 D 东侧
  [-78, 18], // 24 西线北段
  [78, 18], // 25 东线北段
  // 2026-12-21：外环侧翼（把有效交战面积铺到 r≈95m 的外圈）
  [-70, -48], // 26 北外环西段
  [0, -86], // 27 北外环中段（B 仓库后方绕后）
  [70, -48], // 28 北外环东段
  [-46, 84], // 29 南外环西段（D 加油站后方）
  [0, 92], // 30 南外环中段
  [46, 84], // 31 南外环东段
];

const NAV_EDGES: [number, number][] = [
  [0, 5],
  [5, 1],
  [0, 6],
  [6, 7],
  [7, 2],
  [2, 8],
  [8, 9],
  [9, 4],
  [4, 10],
  [10, 1],
  [1, 11],
  [11, 2],
  [2, 12],
  [12, 13],
  [13, 14],
  [14, 15],
  [15, 3],
  [0, 24],
  [24, 16],
  [16, 17],
  [17, 18],
  [18, 19],
  [19, 3],
  [4, 25],
  [25, 20],
  [20, 21],
  [21, 22],
  [22, 23],
  [23, 3],
  // 外环侧翼
  [0, 26],
  [26, 27],
  [27, 28],
  [28, 4],
  [27, 1],
  [26, 5],
  [28, 10],
  [18, 29],
  [29, 30],
  [30, 31],
  [31, 22],
  [30, 3],
  [29, 19],
  [31, 23],
];

export interface NavNode {
  x: number;
  z: number;
}
export const NAV_NODES: NavNode[] = NAV_XY.map(([x, z]) => ({ x, z }));

const NAV_N = NAV_XY.length;
const navDist: number[][] = [];
const navNext: number[][] = [];
for (let i = 0; i < NAV_N; i++) {
  navDist.push(new Array<number>(NAV_N).fill(Infinity));
  navNext.push(new Array<number>(NAV_N).fill(-1));
  navDist[i][i] = 0;
  navNext[i][i] = i;
}
for (const [a, b] of NAV_EDGES) {
  const d = Math.hypot(NAV_XY[a][0] - NAV_XY[b][0], NAV_XY[a][1] - NAV_XY[b][1]);
  navDist[a][b] = Math.min(navDist[a][b], d);
  navDist[b][a] = Math.min(navDist[b][a], d);
  navNext[a][b] = b;
  navNext[b][a] = a;
}
for (let k = 0; k < NAV_N; k++) {
  for (let i = 0; i < NAV_N; i++) {
    for (let j = 0; j < NAV_N; j++) {
      const nd = navDist[i][k] + navDist[k][j];
      if (nd < navDist[i][j]) {
        navDist[i][j] = nd;
        navNext[i][j] = navNext[i][k];
      }
    }
  }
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

/** 返回节点索引序列（含起点与终点） */
export function findPath(fromNode: number, toNode: number): number[] {
  if (fromNode === toNode) return [fromNode];
  if (navNext[fromNode][toNode] < 0) return [fromNode, toNode];
  const path = [fromNode];
  let cur = fromNode;
  let guard = 0;
  while (cur !== toNode && guard++ < 64) {
    cur = navNext[cur][toNode];
    if (cur < 0) break;
    path.push(cur);
  }
  return path;
}

/** 每个据点的多条进入路线（导航节点）：AI 随机挑一条进场，不再所有人挤同一条最短线 */
export const POINT_ENTRY: number[][] = [
  [0, 6, 24, 26], // A：正面 / 中轴 / 南线 / 北外环
  [1, 5, 10, 11, 27], // B：正面 / 东西翼 / 中轴 / 北外环绕后
  [2, 7, 8, 11, 12], // C：山脚四面
  [3, 19, 23, 15, 30], // D：两侧 / 桥南 / 南外环
  [4, 9, 25, 28], // E
];

export function getPathToPoint(x: number, z: number, pointIdx: number, entry?: number): { x: number; z: number }[] {
  const from = nearestNav(x, z);
  const dest = POINT_NODE[pointIdx];
  let nodes: number[];
  if (entry !== undefined && entry !== dest) {
    const a = findPath(from, entry);
    nodes = a.includes(dest) ? a : a.concat([dest]);
  } else {
    nodes = findPath(from, dest);
  }
  return nodes.map((n) => ({ x: NAV_XY[n][0], z: NAV_XY[n][1] }));
}

/* ============================================================================
 * 平滑贴地道路（Catmull-Rom 样条 → 贴地路带网格）
 * ========================================================================== */

export interface RoadDef {
  width: number;
  pts: [number, number][];
}

export const ROAD_PATHS: RoadDef[] = [
  // 中轴大道：A → C 信号铁塔山 → E（止于两基地大门前，不再爬上后山）
  { width: 7.2, pts: [[-98, 0], [-90, 0], [-56, 0], [-30, 0], [0, 0], [30, 0], [56, 0], [90, 0], [98, 0]] },
  // 北翼 A → B
  { width: 5.2, pts: [[-90, 0], [-80, -12], [-68, -28], [-54, -42], [-37, -53], [-18, -59.5], [0, -62]] },
  // 北翼 B → E（镜像）
  { width: 5.2, pts: [[0, -62], [18, -59.5], [37, -53], [54, -42], [68, -28], [80, -12], [90, 0]] },
  // B → C
  { width: 5.4, pts: [[0, -62], [0, -42], [0, -20], [0, 0]] },
  // C → D（经中南石桥）
  { width: 6.2, pts: [[0, 0], [0, 17], [0, 34], [0, 48], [0, 62]] },
  // 西线 A → 西石桥 → D
  { width: 5.2, pts: [[-90, 0], [-83, 10], [-78, 22], [-70, 33], [-62, 42], [-62, 53], [-62, 64], [-48, 64.5], [-32, 62], [-16, 62], [0, 62]] },
  // 东线 E → 东石桥 → D（镜像）
  { width: 5.2, pts: [[90, 0], [83, 10], [78, 22], [70, 33], [62, 42], [62, 53], [62, 64], [48, 64.5], [32, 62], [16, 62], [0, 62]] },
  // 北外环侧翼：A → B 后方 → E（绕过 B 仓库北侧，宽 4.4m 的土路）
  { width: 4.4, pts: [[-90, 0], [-84, -30], [-64, -58], [-38, -78], [0, -86], [38, -78], [64, -58], [84, -30], [90, 0]] },
  // 南外环侧翼：西石桥南 → D 后方 → 东石桥南（绕过加油站南侧）
  { width: 4.4, pts: [[-62, 62], [-62, 65], [-56, 82], [-28, 91], [0, 93.5], [28, 91], [56, 82], [62, 65], [62, 62]] },
];

/** 沿折线做 Catmull-Rom 平滑采样 */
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

function distToSegment(px: number, pz: number, ax: number, az: number, bx: number, bz: number): number {
  const dx = bx - ax;
  const dz = bz - az;
  const l2 = dx * dx + dz * dz;
  let t = l2 > 1e-9 ? ((px - ax) * dx + (pz - az) * dz) / l2 : 0;
  t = clamp01(t);
  return Math.hypot(px - (ax + dx * t), pz - (az + dz * t));
}

/** 到最近道路中心线的距离（用样条采样近似） */
export function distToRoads(x: number, z: number): number {
  let best = Infinity;
  for (const road of ROAD_PATHS) {
    for (let i = 0; i < road.pts.length - 1; i++) {
      const a = road.pts[i];
      const b = road.pts[i + 1];
      const d = distToSegment(x, z, a[0], a[1], b[0], b[1]);
      if (d < best) best = d;
    }
  }
  return best;
}

/* ============================================================================
 * 地形高度（左右对称）
 * ========================================================================== */

interface FlatSpot {
  x: number;
  z: number;
  y: number;
  r0: number;
  r1: number;
}
const FLATS: FlatSpot[] = [
  { x: -90, z: 0, y: 0.5, r0: 7.5, r1: 17 },
  { x: 90, z: 0, y: 0.5, r0: 7.5, r1: 17 },
  { x: 0, z: -62, y: 0.5, r0: 9.0, r1: 18 },
  { x: 0, z: 62, y: 0.5, r0: 6.0, r1: 13 },
];

export function terrainHeight(x: number, z: number): number {
  const ax = Math.abs(x);
  // 平缓草甸起伏（只依赖 |x| 与 z → 左右对称）
  let h = 0.3 * Math.sin(ax * 0.07 + 0.4) * Math.cos(z * 0.06 - 0.3) + 0.18 * Math.sin((ax + z) * 0.045 + 1.1);
  // 四周山丘自然围边
  const r = Math.hypot(x, z);
  const edge = smoothstep(106, 138, r);
  if (edge > 0) {
    const ang = Math.atan2(z, ax);
    h += edge * (16 + 5 * Math.sin(ang * 5 + r * 0.08) + 3 * Math.sin(ang * 3 - 1.3));
  }
  // C 信号铁塔山：平顶 +5.5m
  const hr = Math.hypot(x, z * 0.96);
  const hill = 1 - smoothstep(HILL_C.flatR, HILL_C.slopeR, hr);
  if (hill > 0) h = lerp(h, HILL_C.topY, hill);
  // 偏南浅溪
  const sd = Math.abs(z - streamZ(x));
  const carve = 1 - smoothstep(STREAM.carveIn, STREAM.carveOut, sd);
  if (carve > 0) h = lerp(h, STREAM.bedY, carve);
  // 据点平整区
  for (const f of FLATS) {
    const fd = Math.hypot(x - f.x, z - f.z);
    const k = 1 - smoothstep(f.r0, f.r1, fd);
    if (k > 0) h = lerp(h, f.y, k);
  }
  return h;
}

/** 行走地面高度（地形 + 石桥取高者），不含箱子/屋顶 */
export function groundHeight(x: number, z: number): number {
  const t = terrainHeight(x, z);
  const b = bridgeSurface(x, z);
  return b === null ? t : Math.max(t, b);
}

/* ============================================================================
 * 合批工具：把任意静态几何按顶点色合并进一个 BufferGeometry
 * ========================================================================== */

function nonIndexed(g: THREE.BufferGeometry): { p: Float32Array; n: Float32Array } {
  const ng = g.index ? g.toNonIndexed() : g;
  return {
    p: (ng.attributes.position as THREE.BufferAttribute).array as Float32Array,
    n: (ng.attributes.normal as THREE.BufferAttribute).array as Float32Array,
  };
}

const TPL_BOX = nonIndexed(new THREE.BoxGeometry(1, 1, 1));
const TPL_CYL = nonIndexed(new THREE.CylinderGeometry(1, 1, 1, 8));
const TPL_DISC = nonIndexed(new THREE.CircleGeometry(1, 30).rotateX(-Math.PI / 2));

type Tpl = { p: Float32Array; n: Float32Array };

const _m4 = new THREE.Matrix4();
const _n3 = new THREE.Matrix3();
const _p = new THREE.Vector3();
const _q = new THREE.Quaternion();
const _s = new THREE.Vector3();
const _e = new THREE.Euler();
const _c = new THREE.Color();
const _v = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

class GeoBatcher {
  private pos: number[] = [];
  private nor: number[] = [];
  private col: number[] = [];
  tris = 0;

  add(tpl: Tpl, matrix: THREE.Matrix4, color: number): void {
    _n3.getNormalMatrix(matrix);
    _c.setHex(color);
    const { p, n } = tpl;
    for (let i = 0; i < p.length; i += 3) {
      _v.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(matrix);
      this.pos.push(_v.x, _v.y, _v.z);
      _v.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(_n3).normalize();
      this.nor.push(_v.x, _v.y, _v.z);
      this.col.push(_c.r, _c.g, _c.b);
    }
    this.tris += p.length / 9;
  }

  addTRS(tpl: Tpl, x: number, y: number, z: number, sx: number, sy: number, sz: number, color: number, rx = 0, ry = 0, rz = 0): void {
    _p.set(x, y, z);
    _e.set(rx, ry, rz);
    _q.setFromEuler(_e);
    _s.set(sx, sy, sz);
    _m4.compose(_p, _q, _s);
    this.add(tpl, _m4, color);
  }

  /** 两点之间的方梁（铁塔桁架） */
  addBeam(p1: number[], p2: number[], thick: number, color: number): void {
    const dx = p2[0] - p1[0];
    const dy = p2[1] - p1[1];
    const dz = p2[2] - p1[2];
    const len = Math.hypot(dx, dy, dz);
    if (len < 1e-4) return;
    _q.setFromUnitVectors(UP, _v.set(dx / len, dy / len, dz / len).clone());
    _p.set((p1[0] + p2[0]) / 2, (p1[1] + p2[1]) / 2, (p1[2] + p2[2]) / 2);
    _s.set(thick, len, thick);
    _m4.compose(_p, _q, _s);
    this.add(TPL_BOX, _m4, color);
  }

  build(mat: THREE.Material): THREE.Mesh | null {
    if (!this.pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return new THREE.Mesh(g, mat);
  }
}

/* ============================================================================
 * 碰撞体与射线
 * ========================================================================== */

export type Collider =
  | { kind: 'box'; minX: number; maxX: number; minY: number; maxY: number; minZ: number; maxZ: number }
  | { kind: 'cyl'; x: number; z: number; r: number; minY: number; maxY: number };

export interface RayHit {
  t: number;
  nx: number;
  ny: number;
  nz: number;
}

export function rayCollider(origin: THREE.Vector3, dir: THREE.Vector3, c: Collider, maxT: number): RayHit | null {
  if (c.kind === 'box') {
    let tmin = 0;
    let tmax = maxT;
    let nAxis = -1;
    let nSign = 0;
    {
      const o = origin.x;
      const d = dir.x;
      if (Math.abs(d) < 1e-8) {
        if (o < c.minX || o > c.maxX) return null;
      } else {
        let t1 = (c.minX - o) / d;
        let t2 = (c.maxX - o) / d;
        let sign = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          sign = 1;
        }
        if (t1 > tmin) {
          tmin = t1;
          nAxis = 0;
          nSign = sign;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
      }
    }
    {
      const o = origin.y;
      const d = dir.y;
      if (Math.abs(d) < 1e-8) {
        if (o < c.minY || o > c.maxY) return null;
      } else {
        let t1 = (c.minY - o) / d;
        let t2 = (c.maxY - o) / d;
        let sign = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          sign = 1;
        }
        if (t1 > tmin) {
          tmin = t1;
          nAxis = 1;
          nSign = sign;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
      }
    }
    {
      const o = origin.z;
      const d = dir.z;
      if (Math.abs(d) < 1e-8) {
        if (o < c.minZ || o > c.maxZ) return null;
      } else {
        let t1 = (c.minZ - o) / d;
        let t2 = (c.maxZ - o) / d;
        let sign = -1;
        if (t1 > t2) {
          const tmp = t1;
          t1 = t2;
          t2 = tmp;
          sign = 1;
        }
        if (t1 > tmin) {
          tmin = t1;
          nAxis = 2;
          nSign = sign;
        }
        if (t2 < tmax) tmax = t2;
        if (tmin > tmax) return null;
      }
    }
    if (tmin <= 0.0001 || tmin > maxT) return null;
    return {
      t: tmin,
      nx: nAxis === 0 ? nSign : 0,
      ny: nAxis === 1 ? nSign : 0,
      nz: nAxis === 2 ? nSign : 0,
    };
  }
  const ox = origin.x - c.x;
  const oz = origin.z - c.z;
  const a = dir.x * dir.x + dir.z * dir.z;
  if (a > 1e-9) {
    const b = 2 * (ox * dir.x + oz * dir.z);
    const cc = ox * ox + oz * oz - c.r * c.r;
    const disc = b * b - 4 * a * cc;
    if (disc >= 0) {
      const sq = Math.sqrt(disc);
      const t = (-b - sq) / (2 * a);
      if (t > 0.0001 && t < maxT) {
        const y = origin.y + dir.y * t;
        if (y >= c.minY && y <= c.maxY) {
          const px = ox + dir.x * t;
          const pz = oz + dir.z * t;
          const inv = 1 / (c.r || 1);
          return { t, nx: px * inv, ny: 0, nz: pz * inv };
        }
      }
    }
  }
  if (Math.abs(dir.y) > 1e-8) {
    const t = (c.maxY - origin.y) / dir.y;
    if (t > 0.0001 && t < maxT) {
      const px = ox + dir.x * t;
      const pz = oz + dir.z * t;
      if (px * px + pz * pz <= c.r * c.r) return { t, nx: 0, ny: 1, nz: 0 };
    }
  }
  return null;
}

function rayTerrain(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number): RayHit | null {
  const g0 = terrainHeight(origin.x, origin.z);
  if (origin.y < g0) return null;
  if (dir.y >= 0 && origin.y > 28) return null;
  let prevT = 0;
  let t = 0;
  let hit = false;
  const step = 0.7;
  while (t < maxT) {
    t = Math.min(maxT, t + step);
    const px = origin.x + dir.x * t;
    const py = origin.y + dir.y * t;
    const pz = origin.z + dir.z * t;
    if (py <= terrainHeight(px, pz)) {
      hit = true;
      break;
    }
    prevT = t;
  }
  if (!hit) return null;
  let lo = prevT;
  let hi = t;
  for (let i = 0; i < 6; i++) {
    const m = (lo + hi) * 0.5;
    const py = origin.y + dir.y * m;
    if (py <= terrainHeight(origin.x + dir.x * m, origin.z + dir.z * m)) hi = m;
    else lo = m;
  }
  const px = origin.x + dir.x * hi;
  const pz = origin.z + dir.z * hi;
  const e = 0.35;
  const hx = terrainHeight(px + e, pz) - terrainHeight(px - e, pz);
  const hz = terrainHeight(px, pz + e) - terrainHeight(px, pz - e);
  const n = new THREE.Vector3(-hx, 2 * e, -hz).normalize();
  return { t: hi, nx: n.x, ny: n.y, nz: n.z };
}

/* ============================================================================
 * 几何小工具
 * ========================================================================== */

/** 人字屋顶（三角棱柱，屋脊沿 X 轴） */
function gableGeometry(w: number, h: number, d: number): THREE.BufferGeometry {
  const x = w / 2;
  const z = d / 2;
  const A = [-x, 0, z];
  const B = [x, 0, z];
  const Cc = [x, h, 0];
  const D = [-x, h, 0];
  const E = [-x, 0, -z];
  const F = [x, 0, -z];
  const tris = [A, B, Cc, A, Cc, D, F, E, D, F, D, Cc, E, A, D, B, F, Cc];
  const arr = new Float32Array(tris.length * 3);
  tris.forEach((p, i) => {
    arr[i * 3] = p[0];
    arr[i * 3 + 1] = p[1];
    arr[i * 3 + 2] = p[2];
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(arr, 3));
  g.computeVertexNormals();
  return g;
}

function letterSprite(letter: string): THREE.Sprite {
  const cv = document.createElement('canvas');
  cv.width = 128;
  cv.height = 128;
  const ctx = cv.getContext('2d')!;
  ctx.clearRect(0, 0, 128, 128);
  const r = 26;
  ctx.beginPath();
  ctx.moveTo(10 + r, 10);
  ctx.arcTo(118, 10, 118, 118, r);
  ctx.arcTo(118, 118, 10, 118, r);
  ctx.arcTo(10, 118, 10, 10, r);
  ctx.arcTo(10, 10, 118, 10, r);
  ctx.closePath();
  ctx.fillStyle = 'rgba(18, 26, 38, 0.82)';
  ctx.fill();
  ctx.lineWidth = 7;
  ctx.strokeStyle = '#ffd23f';
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 84px Arial, "Microsoft YaHei", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(letter, 64, 68);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
  const sp = new THREE.Sprite(mat);
  sp.scale.set(2.6, 2.6, 1);
  return sp;
}

function pushTri(
  pos: number[],
  nor: number[],
  col: number[],
  a: { x: number; y: number; z: number },
  b: { x: number; y: number; z: number },
  c: { x: number; y: number; z: number },
  ca: THREE.Color,
  cb: THREE.Color,
  cc: THREE.Color,
): void {
  const ux = b.x - a.x;
  const uy = b.y - a.y;
  const uz = b.z - a.z;
  const vx = c.x - a.x;
  const vy = c.y - a.y;
  const vz = c.z - a.z;
  let nx = uy * vz - uz * vy;
  let ny = uz * vx - ux * vz;
  let nz = ux * vy - uy * vx;
  const nl = Math.hypot(nx, ny, nz) || 1;
  nx /= nl;
  ny /= nl;
  nz /= nl;
  if (ny < 0) {
    // 翻转绕序，始终朝上
    pos.push(a.x, a.y, a.z, c.x, c.y, c.z, b.x, b.y, b.z);
    nor.push(-nx, -ny, -nz, -nx, -ny, -nz, -nx, -ny, -nz);
    col.push(ca.r, ca.g, ca.b, cc.r, cc.g, cc.b, cb.r, cb.g, cb.b);
  } else {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z, c.x, c.y, c.z);
    nor.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b, cc.r, cc.g, cc.b);
  }
}

/* ============================================================================
 * World
 * ========================================================================== */

interface PointVisual {
  ringMat: THREE.MeshBasicMaterial;
  discMat: THREE.MeshBasicMaterial;
  progMesh: THREE.Mesh;
  progMat: THREE.MeshBasicMaterial;
  progFrac: number;
  progTeam: number;
  carrier: THREE.Group;
  flagMat: THREE.MeshLambertMaterial;
  flagGeo: THREE.PlaneGeometry;
  flagBase: Float32Array;
  finialMat: THREE.MeshLambertMaterial;
  baseY: number;
  ringY: number;
}

export interface MapRect {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  color: string;
}

/** AI 掩体点：紧贴掩体背面的可站立点，法向 (nx,nz) 指向掩体外侧（躲藏者背对掩体、面向法向的反侧） */
export interface CoverPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  nz: number;
}

export class World {
  colliders: Collider[] = [];
  rayExtra: Collider[] = [];
  private batcher = new GeoBatcher();
  private pointVisuals: PointVisual[] = [];
  private dishes: { obj: THREE.Object3D; speed: number }[] = [];
  private clouds: { obj: THREE.Object3D; speed: number }[] = [];
  private smokePuffs: { mesh: THREE.Mesh; baseX: number; baseY: number; baseZ: number; phase: number; speed: number }[] = [];
  private cloudsHidden = false;
  private waterMesh!: THREE.Mesh;
  private towerBeacon!: THREE.Mesh;
  private towerBeaconMat!: THREE.MeshBasicMaterial;
  private treeCount = 0;
  private rockCount = 0;
  private staticMesh: THREE.Mesh | null = null;
  private roadMesh: THREE.Mesh | null = null;
  /** 小地图预计算：建筑矩形（来自碰撞体） */
  mapRects: MapRect[] = [];
  /** AI 掩体点（buildCoverPoints 生成） */
  coverPoints: CoverPoint[] = [];

  constructor(private scene: THREE.Scene) {
    this.buildTerrain();
    this.buildWater();
    this.buildSkyDecor();
    this.buildBattleSmoke();
    this.buildRoads();
    this.buildBridges();
    this.buildTower();
    this.buildBase(BLUE);
    this.buildBase(RED);
    this.buildWarehouse();
    this.buildGasStation();
    this.buildMidCover();
    this.buildOuterCover();
    this.buildPlazas();
    this.finalizeStatic();
    this.buildPointVisuals();
    this.buildScatter();
    this.buildCoverPoints();
  }

  /* ---------- 批处理入口 ---------- */

  /** 轴对齐方块（baseY 为底面高度） */
  private box(
    x: number,
    z: number,
    baseY: number,
    w: number,
    h: number,
    d: number,
    color: number,
    opts: { solid?: boolean; rayOnly?: boolean; cast?: boolean } = {},
  ): void {
    this.batcher.addTRS(TPL_BOX, x, baseY + h / 2, z, w, h, d, color);
    const solid = opts.solid !== false;
    if (solid || opts.rayOnly) {
      const col: Collider = {
        kind: 'box',
        minX: x - w / 2,
        maxX: x + w / 2,
        minY: baseY,
        maxY: baseY + h,
        minZ: z - d / 2,
        maxZ: z + d / 2,
      };
      if (opts.rayOnly) this.rayExtra.push(col);
      else this.colliders.push(col);
      // 小地图建筑矩形
      if (solid && h >= 1.6 && w >= 1.2 && d >= 1.2 && (w * d >= 5.5 || Math.min(w, d) >= 1.8) && baseY < 10) {
        this.mapRects.push({
          minX: col.kind === 'box' ? col.minX : x,
          maxX: col.kind === 'box' ? col.maxX : x,
          minZ: col.kind === 'box' ? col.minZ : z,
          maxZ: col.kind === 'box' ? col.maxZ : z,
          color: '#8d96a3',
        });
      }
    }
  }

  /** 实心圆柱（baseY 为底面高度） */
  private cyl(
    x: number,
    z: number,
    baseY: number,
    r: number,
    h: number,
    color: number,
    opts: { solid?: boolean; rTop?: number; collideR?: number } = {},
  ): void {
    if (opts.rTop !== undefined && Math.abs(opts.rTop - r) > 1e-4) {
      const g = nonIndexed(new THREE.CylinderGeometry(opts.rTop, r, h, 8));
      _p.set(x, baseY + h / 2, z);
      _q.identity();
      _s.set(1, 1, 1);
      _m4.compose(_p, _q, _s);
      this.batcher.add(g, _m4, color);
    } else {
      this.batcher.addTRS(TPL_CYL, x, baseY + h / 2, z, r, h, r, color);
    }
    if (opts.solid !== false) {
      this.colliders.push({ kind: 'cyl', x, z, r: opts.collideR ?? r, minY: baseY, maxY: baseY + h });
    }
  }

  private gable(x: number, z: number, baseY: number, w: number, h: number, d: number, color: number): void {
    const g = nonIndexed(gableGeometry(w, h, d));
    _p.set(x, baseY, z);
    _q.identity();
    _s.set(1, 1, 1);
    _m4.compose(_p, _q, _s);
    this.batcher.add(g, _m4, color);
  }

  /* ---------- 地形 / 水 / 天空 ---------- */

  private buildTerrain(): void {
    const size = 288;
    const seg = 144;
    const geo = new THREE.PlaneGeometry(size, size, seg, seg);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i);
      const z = pos.getZ(i);
      pos.setY(i, terrainHeight(x, z));
    }
    const g = geo.toNonIndexed();
    g.computeVertexNormals();
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    const colors = new Float32Array(p.count * 3);
    const cA = new THREE.Color();
    const cGrass = new THREE.Color(0x639e46);
    const cGrassDark = new THREE.Color(0x4c7e38);
    const cHill = new THREE.Color(0x76aa52);
    const cSand = new THREE.Color(0xd9c28a);
    const cBed = new THREE.Color(0x9a8b60);
    const cRock = new THREE.Color(0x8a877d);
    const cRockDark = new THREE.Color(0x706e66);
    for (let f = 0; f < p.count; f += 3) {
      const cx = (p.getX(f) + p.getX(f + 1) + p.getX(f + 2)) / 3;
      const cy = (p.getY(f) + p.getY(f + 1) + p.getY(f + 2)) / 3;
      const cz = (p.getZ(f) + p.getZ(f + 1) + p.getZ(f + 2)) / 3;
      const ny = n.getY(f);
      const noise = 0.5 + 0.5 * Math.sin(Math.abs(cx) * 0.13 + 1.3) * Math.cos(cz * 0.12 - 0.4);
      const hillK = 1 - smoothstep(HILL_C.flatR, HILL_C.slopeR, Math.hypot(cx, cz * 0.96));
      const streamD = Math.abs(cz - streamZ(cx));
      if (cy < WATER_Y - 0.02) {
        cA.copy(cBed);
      } else {
        cA.copy(cGrass).lerp(cGrassDark, noise * 0.65);
        // 铁塔山草色略暖
        if (hillK > 0.05) cA.lerp(cHill, hillK * 0.55);
        // 溪岸沙地
        const bank = 1 - smoothstep(6.2, 10.5, streamD);
        if (bank > 0 && cy < 0.72) cA.lerp(cSand, clamp01(bank * 1.15));
        // 高地岩石（减弱棋盘色差）
        const high = smoothstep(9, 19, cy + noise * 2.2);
        if (high > 0) cA.lerp(noise > 0.5 ? cRock : cRockDark, high * 0.85);
        // 陡坡露岩
        if (ny < 0.84) cA.lerp(cRock, smoothstep(0.84, 0.62, ny) * 0.48);
      }
      for (let k = 0; k < 3; k++) {
        colors[(f + k) * 3] = cA.r;
        colors[(f + k) * 3 + 1] = cA.g;
        colors[(f + k) * 3 + 2] = cA.b;
      }
    }
    g.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.name = 'terrain';
    this.scene.add(mesh);
  }

  private buildWater(): void {
    const geo = new THREE.PlaneGeometry(316, 316, 1, 1);
    geo.rotateX(-Math.PI / 2);
    const mat = new THREE.MeshLambertMaterial({
      color: 0x55b9ec,
      transparent: true,
      opacity: 0.78,
      flatShading: true,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = WATER_Y;
    mesh.name = 'water';
    this.scene.add(mesh);
    this.waterMesh = mesh;
  }

  private buildSkyDecor(): void {
    const rng = makeRng(777);
    for (let i = 0; i < 8; i++) {
      const grp = new THREE.Group();
      const parts = 3 + Math.floor(rng() * 2);
      for (let k = 0; k < parts; k++) {
        const r = 5 + rng() * 4;
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 7, 5), new THREE.MeshLambertMaterial({ color: COLORS.cloud, emissive: 0x9aa8b8, flatShading: true }));
        m.position.set((k - parts / 2) * 5.2 + rng() * 2, rng() * 1.6, rng() * 3 - 1.5);
        m.scale.y = 0.42;
        grp.add(m);
      }
      grp.position.set(-134 + rng() * 268, 48 + rng() * 14, -124 + rng() * 248);
      this.scene.add(grp);
      this.clouds.push({ obj: grp, speed: 1.2 + rng() * 1.6 });
    }
  }

  /** 战场远景黑烟柱（营造战地前线氛围） */
  private buildBattleSmoke(): void {
    const sites: [number, number, number][] = [
      [-14, -19, terrainHeight(-14, -19) + 0.6],
      [17, 18, terrainHeight(17, 18) + 0.6],
      [-12, 74, terrainHeight(-12, 74) + 0.8],
      [40, -36, terrainHeight(40, -36) + 0.6],
      [-40, -36, terrainHeight(-40, -36) + 0.6],
    ];
    const geo = new THREE.DodecahedronGeometry(1, 0);
    for (let s = 0; s < sites.length; s++) {
      const [sx, sz, sy] = sites[s];
      for (let i = 0; i < 6; i++) {
        const shade = i < 2 ? 0x3f4145 : i < 4 ? 0x5c5f66 : 0x7c8087;
        const mat = new THREE.MeshLambertMaterial({
          color: shade,
          transparent: true,
          opacity: 0.42 - i * 0.045,
          flatShading: true,
          depthWrite: false,
        });
        const m = new THREE.Mesh(geo, mat);
        m.position.set(sx, sy + i * 2.4, sz);
        this.scene.add(m);
        this.smokePuffs.push({ mesh: m, baseX: sx, baseY: sy, baseZ: sz, phase: i / 6 + s * 0.21, speed: 0.14 + (s % 2) * 0.03 });
      }
    }
  }

  /** 进入俯视部署时隐藏云朵（离开后恢复） */
  setCloudsHidden(hidden: boolean): void {
    if (this.cloudsHidden === hidden) return;
    this.cloudsHidden = hidden;
    for (const c of this.clouds) c.obj.visible = !hidden;
  }

  /* ---------- 平滑贴地道路带 ---------- */

  private buildRoads(): void {
    const pos: number[] = [];
    const nor: number[] = [];
    const col: number[] = [];
    const cMid = new THREE.Color(0xe4be7c);
    const cEdge = new THREE.Color(0xd0a25f);
    const cSkirt = new THREE.Color(0xa88450);
    for (const road of ROAD_PATHS) {
      const samples = sampleSmooth(road.pts, 1.9);
      const n = samples.length;
      const halfW = road.width / 2;
      const offs = [halfW + 0.6, halfW, 0, -halfW, -halfW - 0.6];
      const dy = [-0.24, 0.09, 0.13, 0.09, -0.24];
      const cols = [cSkirt, cEdge, cMid, cEdge, cSkirt];
      const sec: { x: number; y: number; z: number }[][] = [];
      for (let i = 0; i < n; i++) {
        const p = samples[i];
        const pa = samples[Math.max(0, i - 1)];
        const pb = samples[Math.min(n - 1, i + 1)];
        let tx = pb.x - pa.x;
        let tz = pb.z - pa.z;
        const tl = Math.hypot(tx, tz) || 1;
        tx /= tl;
        tz /= tl;
        const nx = -tz;
        const nz = tx;
        const row: { x: number; y: number; z: number }[] = [];
        for (let k = 0; k < offs.length; k++) {
          const x = p.x + nx * offs[k];
          const z = p.z + nz * offs[k];
          row.push({ x, y: groundHeight(x, z) + dy[k], z });
        }
        sec.push(row);
      }
      for (let i = 0; i < n - 1; i++) {
        for (let k = 0; k < offs.length - 1; k++) {
          const a = sec[i][k];
          const b = sec[i][k + 1];
          const c = sec[i + 1][k];
          const d = sec[i + 1][k + 1];
          pushTri(pos, nor, col, a, c, b, cols[k], cols[k], cols[k + 1]);
          pushTri(pos, nor, col, b, c, d, cols[k + 1], cols[k], cols[k + 1]);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    g.computeBoundingSphere();
    const mat = new THREE.MeshLambertMaterial({
      vertexColors: true,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -3,
    });
    const mesh = new THREE.Mesh(g, mat);
    mesh.receiveShadow = true;
    mesh.name = 'roads';
    this.scene.add(mesh);
    this.roadMesh = mesh;
  }

  /* ---------- 三座实心宽石桥 ---------- */

  private buildBridges(): void {
    for (const b of BRIDGES) {
      const y0 = b.z;
      // 实心桥身（视觉为整块石桥；行走靠 bridgeSurface，子弹用 rayOnly）
      this.box(b.x, y0, -0.95, b.halfW * 2, b.deckY + 0.95, b.halfL * 2, COLORS.concrete, { rayOnly: true });
      // 桥面深色边线与桥头立柱
      for (const sx of [-1, 1]) {
        this.box(b.x + sx * (b.halfW - 0.32), y0, b.deckY, 0.34, 0.62, b.halfL * 2, COLORS.concreteDark);
        for (const sz of [-1, 1]) {
          this.box(b.x + sx * (b.halfW - 0.32), y0 + sz * (b.halfL - 0.4), b.deckY, 0.62, 1.15, 0.62, COLORS.concreteDark);
          // 引桥石墩装饰
          this.box(b.x + sx * (b.halfW - 0.5), y0 + sz * (b.halfL + 0.4), BRIDGE_BANK_Y - 0.6, 0.7, 0.95, 0.7, COLORS.concreteDark, { solid: false });
        }
      }
      // 两端引桥（贴地斜坡板）
      const run = b.ramp;
      const rise = b.deckY - BRIDGE_BANK_Y;
      const len = Math.hypot(run, rise) + 0.25;
      const ang = Math.atan2(rise, run);
      for (const sz of [-1, 1]) {
        this.batcher.addTRS(
          TPL_BOX,
          b.x,
          (b.deckY + BRIDGE_BANK_Y) / 2 - 0.16,
          y0 + sz * (b.halfL + run / 2),
          b.halfW * 2,
          0.3,
          len,
          COLORS.concrete,
          sz > 0 ? ang : -ang,
          0,
          0,
        );
        this.rayExtra.push({
          kind: 'box',
          minX: b.x - b.halfW,
          maxX: b.x + b.halfW,
          minY: BRIDGE_BANK_Y - 0.4,
          maxY: b.deckY - 0.2,
          minZ: y0 + (sz > 0 ? b.halfL : -b.halfL - run),
          maxZ: y0 + (sz > 0 ? b.halfL + run : -b.halfL),
        });
      }
    }
  }

  /* ---------- C 点 28m 红白信号铁塔（全图可见） ---------- */

  private buildTower(): void {
    const tx = TOWER.x;
    const tz = TOWER.z;
    const by = TOWER.baseY;
    const H = TOWER.height;
    const RED_C = 0xe6473d;
    const WHITE_C = 0xf4f6f8;
    const DIAG_C = 0xdde3ea;
    const levels = [0, 4.5, 9, 13.5, 18, 22, 25, H];
    const halfAt = (y: number): number => lerp(2.4, 0.42, Math.pow(y / H, 0.85));
    const corners: [number, number][] = [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ];
    // 混凝土基座
    this.box(tx, tz, by - 0.2, 5.8, 0.55, 5.8, COLORS.concreteDark);
    for (let i = 0; i < levels.length - 1; i++) {
      const y0 = levels[i];
      const y1 = levels[i + 1];
      const w0 = halfAt(y0);
      const w1 = halfAt(y1);
      const col = i % 2 === 0 ? RED_C : WHITE_C;
      // 4 条主腿
      for (const [cx, cz] of corners) {
        this.batcher.addBeam([tx + cx * w0, by + y0, tz + cz * w0], [tx + cx * w1, by + y1, tz + cz * w1], 0.24, col);
      }
      // 水平横梁 + 交叉斜撑
      for (let k = 0; k < 4; k++) {
        const a = corners[k];
        const b = corners[(k + 1) % 4];
        this.batcher.addBeam([tx + a[0] * w1, by + y1, tz + a[1] * w1], [tx + b[0] * w1, by + y1, tz + b[1] * w1], 0.15, col);
        const flip = (i + k) % 2 === 0;
        const p1 = [tx + (flip ? a[0] : b[0]) * w0, by + y0, tz + (flip ? a[1] : b[1]) * w0];
        const p2 = [tx + (flip ? b[0] : a[0]) * w1, by + y1, tz + (flip ? b[1] : a[1]) * w1];
        this.batcher.addBeam(p1, p2, 0.11, DIAG_C);
      }
    }
    // 检修平台（y = 18m 处）
    const pw = halfAt(18) + 0.85;
    this.batcher.addTRS(TPL_BOX, tx, by + 18, tz, pw * 2, 0.16, pw * 2, COLORS.metalDark);
    for (const [cx, cz] of corners) {
      this.batcher.addTRS(TPL_BOX, tx + cx * pw, by + 18.55, tz + cz * pw, 0.14, 0.95, 0.14, COLORS.metalDark);
    }
    for (let k = 0; k < 4; k++) {
      const a = corners[k];
      const b = corners[(k + 1) % 4];
      this.batcher.addBeam([tx + a[0] * pw, by + 19, tz + a[1] * pw], [tx + b[0] * pw, by + 19, tz + b[1] * pw], 0.1, COLORS.metal);
    }
    // 顶部平台与天线桅杆（红白相间）
    const topW = halfAt(H) + 0.35;
    this.batcher.addTRS(TPL_BOX, tx, by + H + 0.14, tz, topW * 2, 0.28, topW * 2, WHITE_C);
    const mastH = TOWER.antenna;
    this.cylPartDirect(tx, by + H + 0.28 + mastH / 2, tz, 0.11, 0.07, mastH, WHITE_C);
    this.cylPartDirect(tx, by + H + 0.28 + mastH * 0.25, tz, 0.2, 0.16, 1.0, RED_C);
    this.cylPartDirect(tx, by + H + 0.28 + mastH * 0.62, tz, 0.17, 0.13, 0.9, RED_C);
    // 顶部横担（八木天线）+ 侧挂微波鼓
    for (let i = 0; i < 3; i++) {
      const yy = by + H + 1.0 + i * 1.05;
      const w = 2.3 - i * 0.45;
      this.batcher.addTRS(TPL_BOX, tx, yy, tz, w, 0.12, 0.12, i === 1 ? WHITE_C : COLORS.metal);
      this.batcher.addTRS(TPL_BOX, tx + w * 0.32, yy - 0.32, tz, 0.1, 0.1, 0.7, COLORS.metal);
      this.batcher.addTRS(TPL_BOX, tx - w * 0.32, yy - 0.32, tz, 0.1, 0.1, 0.7, COLORS.metal);
    }
    for (const sx of [-1, 1]) {
      this.cylPartDirect(tx + sx * (halfAt(22) + 0.55), by + 22.2, tz, 0.62, 0.62, 0.42, sx > 0 ? WHITE_C : RED_C, Math.PI / 2, 0, 0);
    }
    // 红白相间塔身已完工；顶部红色航标灯（闪烁材质）
    this.towerBeaconMat = new THREE.MeshBasicMaterial({ color: 0xff3b30 });
    this.towerBeacon = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 6), this.towerBeaconMat);
    this.towerBeacon.position.set(tx, by + H + 0.28 + mastH + 0.4, tz);
    this.scene.add(this.towerBeacon);
    // 塔脚碰撞（四角 + 底座中心）
    for (const [cx, cz] of corners) {
      this.colliders.push({ kind: 'cyl', x: tx + cx * 2.35, z: tz + cz * 2.35, r: 0.42, minY: by, maxY: by + 9 });
    }
    this.colliders.push({ kind: 'cyl', x: tx, z: tz, r: 0.5, minY: by, maxY: by + H + mastH });
  }

  /** 局部圆柱：允许旋转（天线鼓等），不进入 colliders */
  private cylPartDirect(x: number, y: number, z: number, rBot: number, rTop: number, h: number, color: number, rx = 0, ry = 0, rz = 0): void {
    const g = nonIndexed(new THREE.CylinderGeometry(rTop, rBot, h, 8));
    _p.set(x, y, z);
    _e.set(rx, ry, rz);
    _q.setFromEuler(_e);
    _s.set(1, 1, 1);
    _m4.compose(_p, _q, _s);
    this.batcher.add(g, _m4, color);
  }

  /* ---------- 检查站（A 蓝 / E 红，镜像） ---------- */

  private buildBase(team: Team): void {
    const sx = team === BLUE ? -1 : 1;
    const y = 0.5;
    const mainColor = team === BLUE ? COLORS.roofBlue : COLORS.roofRed;
    const containerColor = team === BLUE ? COLORS.containerBlue : COLORS.containerRed;
    const accent = team === BLUE ? COLORS.blueFlag : COLORS.redFlag;
    // 两座岗亭（分列大道两侧）
    for (const sz of [-1, 1]) {
      const bx = sx * 93.6;
      const bz = sz * 9.2;
      this.box(bx, bz, y, 4.6, 3.3, 4.6, COLORS.concrete);
      this.box(bx, bz, y + 3.3, 5.4, 0.42, 5.4, mainColor);
      // 朝向大道的窗与门
      this.box(bx, bz - sz * 2.32, y + 1.25, 2.6, 1.05, 0.14, 0x8fd3ff, { solid: false });
      this.box(bx, bz - sz * 2.33, y, 0.9, 2.2, 0.12, COLORS.dark, { solid: false });
      // 队色条
      this.box(bx, bz - sz * 2.34, y + 2.75, 4.4, 0.3, 0.12, accent, { solid: false });
    }
    // 检查站大门（横跨大道的门楣，高 5m 可通行）
    const gx = sx * 88.4;
    for (const sz of [-1, 1]) {
      this.box(gx, sz * 7.4, y, 0.8, 5.1, 0.8, COLORS.concreteDark);
      this.cyl(gx, sz * 7.4, y + 5.1, 0.34, 0.34, team === BLUE ? COLORS.blueFlag : COLORS.redFlag, { solid: false });
    }
    this.box(gx, 0, y + 5.0, 0.9, 1.0, 15.6, mainColor);
    this.box(gx - sx * 0.48, 0, y + 5.18, 0.14, 0.62, 7.0, accent, { solid: false });
    // 抬杆（道闸，初始横在路侧）
    this.box(gx - sx * 1.2, 4.9, y + 1.0, 0.22, 0.22, 4.2, COLORS.yellow, { solid: false });
    // 营房集装箱（后方两侧）
    this.container(sx * 100.5, -12.5, y, containerColor);
    this.container(sx * 100.5, 12.5, y, containerColor);
    // 木箱堆
    this.crate(sx * 96.6, 5.4, y, 1.5);
    this.crate(sx * 97.9, 6.4, y, 1.2);
    this.crate(sx * 96.9, -5.6, y, 1.6);
    // 沙袋（大道两侧，避开路面）
    this.sandbags(sx * 83.0, -6.2, y, 0.9, 3.8);
    this.sandbags(sx * 83.0, 6.2, y, 0.9, 3.8);
    // 油桶
    this.barrel(sx * 86.6, 5.3, y, COLORS.metalDark);
    this.barrel(sx * 86.6, -5.3, y, team === BLUE ? COLORS.containerBlue : COLORS.red);
  }

  /* ---------- B 北林仓库（对称，中心 x=0） ---------- */

  private buildWarehouse(): void {
    const y = 0.5;
    const zc = -62; // B 据点中心（2026-12 扩图后 -52 → -62）
    // 主仓库（门朝南面向据点）
    this.box(0, zc - 7.5, y, 14, 5.6, 9, COLORS.warehouseWood);
    this.gable(0, zc - 7.5, y + 5.6, 15, 2.6, 10, COLORS.roofRed);
    this.box(0, zc - 2.92, y, 4.2, 3.8, 0.14, 0x6b4a2e, { solid: false });
    this.box(0, zc - 2.88, y + 3.9, 4.7, 0.3, 0.16, COLORS.sandbag, { solid: false });
    for (const px of [-6.2, -4.4, -3.2, 3.2, 4.4, 6.2]) {
      this.box(px, zc - 2.95, y, 0.22, 5.4, 0.1, COLORS.warehouseWoodDark, { solid: false });
    }
    // 两侧附属小屋
    for (const sx of [-1, 1]) {
      this.box(sx * 11.6, zc - 5.4, y, 4.8, 3.1, 4.2, 0xb98048);
      this.box(sx * 11.6, zc - 5.4, y + 3.1, 5.4, 0.35, 4.8, COLORS.roofRed);
      this.box(sx * 11.6, zc - 3.26, y + 1.5, 1.4, 0.9, 0.12, 0x8fd3ff, { solid: false });
    }
    // 对称木箱堆（留出中轴 |x|<3.4 的通道）
    for (const sx of [-1, 1]) {
      this.crate(sx * 5.6, zc + 1.0, y, 1.6);
      this.crate(sx * 7.4, zc + 1.6, y, 1.3);
      this.crate(sx * 5.6, zc + 1.0, y + 1.6, 1.15);
      this.crate(sx * 4.5, zc + 4.4, y, 1.4);
      this.crate(sx * 10.0, zc + 3.8, y, 1.5);
      this.crate(sx * 10.0, zc + 3.8, y + 1.5, 1.05);
      // 沙袋掩体
      this.sandbags(sx * 5.4, zc + 6.8, y, 3.6, 0.9);
      this.barrel(sx * 1.8 + sx * 10.8, zc + 7.0, y, sx < 0 ? COLORS.containerTeal : COLORS.red);
      this.barrel(sx * 12.6, zc - 0.4, y, sx < 0 ? COLORS.red : COLORS.containerTeal);
    }
    // 仓库后侧（北）几棵树由 scatter 补充，这里放两堆木箱
    this.crate(-3.0, zc - 13.6, y, 1.5);
    this.crate(3.0, zc - 13.6, y, 1.5);
  }

  /* ---------- D 溪畔加油站（x=0 两侧近似对称） ---------- */

  private buildGasStation(): void {
    const y = 0.5;
    const z0 = 62; // D 据点中心（2026-12 扩图后 52 → 62）
    // 红砖小卖部（西北侧）
    this.box(-9.8, z0 + 5.6, y, 7.5, 4.2, 6.4, COLORS.brick);
    this.box(-9.8, z0 + 5.6, y + 4.2, 8.5, 0.45, 7.4, COLORS.roofRed);
    this.box(-9.8, z0 + 2.36, y, 1.8, 2.6, 0.14, COLORS.woodDark, { solid: false });
    this.box(-12.2, z0 + 2.36, y + 1.7, 1.3, 1.0, 0.14, 0x8fd3ff, { solid: false });
    this.box(-7.4, z0 + 2.36, y + 1.7, 1.3, 1.0, 0.14, 0x8fd3ff, { solid: false });
    // 加油棚（东南侧）
    this.box(9.4, z0 + 4.8, y + 4.1, 12.2, 0.45, 9.0, COLORS.roofWhite);
    this.box(9.4, z0 + 4.8, y + 4.56, 12.3, 0.26, 9.1, COLORS.roofRed, { solid: false });
    for (const px of [4.1, 14.7]) {
      for (const pz of [z0 + 1.1, z0 + 8.5]) this.cyl(px, pz, y, 0.28, 4.1, COLORS.concrete);
    }
    this.box(6.4, z0 + 2.8, y, 1.0, 1.5, 0.8, COLORS.red);
    this.box(12.4, z0 + 2.8, y, 1.0, 1.5, 0.8, COLORS.yellow);
    // 油桶堆
    this.barrel(-13.6, z0 - 4.0, y, COLORS.red);
    this.barrel(-12.3, z0 - 3.5, y, COLORS.yellow);
    this.barrel(-14.1, z0 - 2.9, y, COLORS.containerBlue);
    this.barrel(13.2, z0 - 2.2, y, COLORS.red);
    this.barrel(14.4, z0 - 1.8, y, COLORS.metalDark);
    // 招牌
    this.cyl(15.2, z0 - 3.6, y, 0.17, 5.6, COLORS.metalDark);
    this.box(15.2, z0 - 3.6, y + 5.0, 2.4, 1.5, 0.3, COLORS.yellow);
    this.box(15.2, z0 - 3.44, y + 5.55, 1.6, 0.4, 0.12, COLORS.red, { solid: false });
    // 桥南两侧沙袋（对称，避开 |x|<2.4 的桥头通道）
    this.sandbags(-6.8, z0 - 3.0, y, 3.0, 0.9);
    this.sandbags(6.8, z0 - 3.0, y, 3.0, 0.9);
    // 小卖部旁木箱
    this.crate(-14.6, z0 + 4.2, y, 1.5);
    this.crate(-14.9, z0 + 5.6, y, 1.2);
  }

  /* ---------- x ≈ ±48 对称过渡掩体（哨卡 / 集装箱 / 破损矮墙） ---------- */

  private buildMidCover(): void {
    for (const sx of [-1, 1]) {
      // 北哨卡小屋 + 沙袋
      const by = terrainHeight(48, -17.2);
      this.box(sx * 48, -17.2, by, 3.4, 2.7, 3.4, COLORS.concrete);
      this.box(sx * 48, -17.2, by + 2.7, 4.1, 0.32, 4.1, COLORS.metalDark);
      this.box(sx * 48, -15.48, by + 1.15, 1.9, 0.85, 0.1, 0x8fd3ff, { solid: false });
      this.sandbags(sx * 48, -11.6, terrainHeight(48, -11.6), 4.2, 0.9);
      // 破损边境矮墙（沿 z 向，三段高低错落）
      this.box(sx * 48.6, -27.4, terrainHeight(48.6, -27.4), 0.8, 2.0, 3.0, COLORS.concrete);
      this.box(sx * 48.6, -30.8, terrainHeight(48.6, -30.8), 0.8, 1.15, 2.0, COLORS.concreteDark);
      this.box(sx * 48.6, -24.2, terrainHeight(48.6, -24.2), 0.8, 1.5, 1.6, COLORS.concrete);
      this.box(sx * 49.4, -31.4, terrainHeight(49.4, -31.4), 1.0, 0.5, 0.9, COLORS.concreteDark);
      // 大道两侧木箱
      this.crate(sx * 48.4, 9.6, terrainHeight(48.4, 9.6), 1.5);
      this.crate(sx * 48.9, 11.1, terrainHeight(48.9, 11.1), 1.2);
      // 集装箱 ×2（沿 X 向横放）+ 油桶
      const c1y = terrainHeight(48, 17.6);
      this.container(sx * 48, 17.6, c1y, sx < 0 ? COLORS.containerTeal : COLORS.containerBlue);
      const c2y = terrainHeight(48.4, 27.4);
      this.container(sx * 48.4, 27.4, c2y, sx < 0 ? COLORS.containerBlue : COLORS.containerTeal);
      this.barrel(sx * 51.6, 21.8, terrainHeight(51.6, 21.8), COLORS.red);
      this.barrel(sx * 50.4, 22.3, terrainHeight(50.4, 22.3), COLORS.yellow);
      this.sandbags(sx * 48, 31.8, terrainHeight(48, 31.8), 4.2, 0.9);
      // 中段散件（对称）
      this.sandbags(sx * 22, -16.4, terrainHeight(22, -16.4), 0.9, 3.8);
      this.sandbags(sx * 22, 29.6, terrainHeight(22, 29.6), 4.2, 0.9);
      this.crate(sx * 16.4, -30.2, terrainHeight(16.4, -30.2), 1.5);
      this.crate(sx * 16.9, -31.6, terrainHeight(16.9, -31.6), 1.2);
      this.crate(sx * 24.4, 25.2, terrainHeight(24.4, 25.2), 1.5);
      this.barrel(sx * 12.2, 31.0, terrainHeight(12.2, 31.0), COLORS.metalDark);
      // C 山平台掩体（对称）
      this.sandbags(sx * 6.6, 0, HILL_C.topY, 0.9, 3.6);
      this.crate(sx * 6.6, -4.4, HILL_C.topY, 1.5);
      this.barrel(sx * 5.4, -2.6, HILL_C.topY, COLORS.metalDark);
      // 检查站与 C 之间的散点掩体
      this.crate(sx * 66, 6.4, terrainHeight(66, 6.4), 1.5);
      this.sandbags(sx * 62, -8.2, terrainHeight(62, -8.2), 0.9, 3.6);
    }
  }

  /* ---------- 外环侧翼掩体群（2026-12-21：把有效交战区铺到 r≈95m 的外圈，左右对称） ---------- */

  private buildOuterCover(): void {
    for (const sx of [-1, 1]) {
      // 北外环哨屋（西北 / 东北）
      {
        const x = sx * 68;
        const z = -66;
        const y = terrainHeight(x, z);
        this.box(x, z, y, 3.4, 2.9, 3.2, COLORS.concrete);
        this.box(x, z, y + 2.9, 4.0, 0.3, 3.8, COLORS.metalDark);
        this.sandbags(x - sx * 2.8, z + 2.4, terrainHeight(x - sx * 2.8, z + 2.4), 3.2, 0.9);
        this.crate(x + sx * 2.2, z + 2.8, terrainHeight(x + sx * 2.2, z + 2.8), 1.5);
        this.barrel(x + sx * 3.4, z - 1.2, terrainHeight(x + sx * 3.4, z - 1.2), COLORS.red);
      }
      // 北外环中段（B 后方两侧）：破损矮墙 + 沙袋 + 木箱
      {
        const x = sx * 24;
        const z = -73.5;
        const y = terrainHeight(x, z);
        this.box(x, z, y, 3.6, 1.7, 0.8, COLORS.concrete);
        this.sandbags(x + sx * 4.8, z + 1.4, terrainHeight(x + sx * 4.8, z + 1.4), 0.9, 3.2);
        this.crate(x - sx * 3.2, z - 2.8, terrainHeight(x - sx * 3.2, z - 2.8), 1.5);
      }
      // 南外环小营地（D 加油站后方）：集装箱 + 沙袋 + 木箱 + 油桶
      {
        const x = sx * 46;
        const z = 94;
        const y = terrainHeight(x, z);
        this.container(x, z, y, sx < 0 ? COLORS.containerTeal : COLORS.containerBlue);
        this.sandbags(x + sx * 5.6, z + 1.8, terrainHeight(x + sx * 5.6, z + 1.8), 3.6, 0.9);
        this.crate(x - sx * 4.2, z + 3.2, terrainHeight(x - sx * 4.2, z + 3.2), 1.5);
        this.barrel(x - sx * 5.4, z - 1.6, terrainHeight(x - sx * 5.4, z - 1.6), COLORS.yellow);
      }
      // 南外环中段：石堆哨位 + 沙袋
      {
        const x = sx * 16;
        const z = 99;
        const y = terrainHeight(x, z);
        this.box(x, z, y, 2.6, 1.5, 0.9, COLORS.rock);
        this.sandbags(x + sx * 3.6, z - 2.2, terrainHeight(x + sx * 3.6, z - 2.2), 3.0, 0.9);
      }
      // 西南 / 东南外带（A/E 与石桥之间外侧）：矮墙 + 沙袋 + 木箱
      {
        const x = sx * 88;
        const z = 36;
        const y = terrainHeight(x, z);
        this.box(x, z, y, 0.8, 2.0, 3.4, COLORS.concrete);
        this.sandbags(x - sx * 2.4, z + 2.8, terrainHeight(x - sx * 2.4, z + 2.8), 3.2, 0.9);
        this.crate(x - sx * 2.8, z - 2.2, terrainHeight(x - sx * 2.8, z - 2.2), 1.5);
      }
      // 西北 / 东北外带（A/E 与北外环之间外侧）：矮墙 + 沙袋 + 油桶
      {
        const x = sx * 94;
        const z = -30;
        const y = terrainHeight(x, z);
        this.box(x, z, y, 0.8, 1.9, 3.6, COLORS.concreteDark);
        this.sandbags(x - sx * 2.6, z - 2.6, terrainHeight(x - sx * 2.6, z - 2.6), 3.2, 0.9);
        this.barrel(x - sx * 2.0, z + 2.6, terrainHeight(x - sx * 2.0, z + 2.6), COLORS.metalDark);
      }
    }
  }

  /* ---------- 掩体点提取（AI 躲掩体 / 探头用） ---------- */

  private buildCoverPoints(): void {
    const out: CoverPoint[] = [];
    const dirs: [number, number][] = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    const push = (x: number, z: number, nx: number, nz: number, baseY: number, topY: number): void => {
      if (Math.hypot(x, z) > 122) return;
      const gy = groundHeight(x, z);
      // 只收“站立也能完全挡住”的高掩体（≥1.62m）：矮沙袋/小木箱挡不住站姿视线，不进掩体表
      if (topY - gy < 1.62 || gy > baseY + 0.9 || gy < baseY - 1.0) return;
      if (this.isBlocked(x, z, 0.46, gy)) return;
      out.push({ x, y: gy, z, nx, nz });
    };
    for (const c of this.colliders) {
      if (c.kind === 'box') {
        const w = c.maxX - c.minX;
        const d = c.maxZ - c.minZ;
        const h = c.maxY - c.minY;
        if (h < 0.98 || c.minY > 2.2) continue;
        if (w < 0.7 || d < 0.7) continue;
        const cx = (c.minX + c.maxX) / 2;
        const cz = (c.minZ + c.maxZ) / 2;
        // 每个面在靠近两端（墙角）处各出点：AI 躲在角边，侧跨一步就能绕出墙角探头射击
        const dzs = d >= 1.3 ? [c.minZ + 0.6, c.maxZ - 0.6] : [cz];
        const dxs = w >= 1.3 ? [c.minX + 0.6, c.maxX - 0.6] : [cx];
        for (const zz of dzs) {
          push(c.maxX + 0.62, zz, 1, 0, c.minY, c.maxY);
          push(c.minX - 0.62, zz, -1, 0, c.minY, c.maxY);
        }
        for (const xx of dxs) {
          push(xx, c.maxZ + 0.62, 0, 1, c.minY, c.maxY);
          push(xx, c.minZ - 0.62, 0, -1, c.minY, c.maxY);
        }
      } else {
        if (c.r < 0.42 || c.maxY - c.minY < 1.3 || c.minY > 2.2) continue;
        for (const [nx, nz] of dirs) push(c.x + nx * (c.r + 0.62), c.z + nz * (c.r + 0.62), nx, nz, c.minY, c.maxY);
      }
    }
    this.coverPoints = out;
  }

  /** 据点前的硬地小广场（旗杆立在广场中心） */
  private buildPlazas(): void {
    for (const [i, r] of [
      [0, 8.4],
      [1, 8.4],
      [3, 6.0],
      [4, 8.4],
    ] as [number, number][]) {
      const p = POINTS[i];
      this.batcher.addTRS(TPL_DISC, p.x, p.y + 0.035, p.z, r, 1, r, 0xd7dade);
    }
    // C 山顶混凝土环形平台（围住铁塔与旗杆）
    this.batcher.addTRS(TPL_DISC, 0, HILL_C.topY + 0.03, 2.2, 6.8, 1, 6.8, 0xcfd5c9);
  }

  private finalizeStatic(): void {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    const mesh = this.batcher.build(mat);
    if (!mesh) return;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.name = 'static-world';
    mesh.frustumCulled = false;
    this.scene.add(mesh);
    this.staticMesh = mesh;
  }

  /* ---------- 散布植被 / 岩石（InstancedMesh 合批，左右对称） ---------- */

  private scatterReserved(x: number, z: number, minPoint: number): boolean {
    const r = Math.hypot(x, z);
    if (r > 124 || r < 6) return false;
    for (const p of POINTS) {
      if (Math.hypot(x - p.x, z - p.z) < minPoint) return false;
    }
    if (Math.hypot(x, z * 0.96) < 21) return false; // 铁塔山核心区保持通视
    if (distToRoads(x, z) < 5.0) return false;
    if (Math.abs(z - streamZ(x)) < 12.5) return false;
    for (const c of this.colliders) {
      if (c.kind === 'box') {
        if (x > c.minX - 2.2 && x < c.maxX + 2.2 && z > c.minZ - 2.2 && z < c.maxZ + 2.2) return false;
      } else {
        if (Math.hypot(x - c.x, z - c.z) < c.r + 2.8) return false;
      }
    }
    return true;
  }

  private buildScatter(): void {
    const rng = makeRng(20261221);
    const trees: { x: number; z: number; s: number; variant: number }[] = [];
    const rocks: { x: number; z: number; r: number; variant: number }[] = [];
    const tryPlace = (x: number, z: number, minPoint: number): boolean => {
      if (!this.scatterReserved(x, z, minPoint) || !this.scatterReserved(-x, z, minPoint)) return false;
      return true;
    };
    // 北林更密：先在北部林带种一批，再全图补
    const placeTree = (x: number, z: number, s: number) => {
      const v = rng() < 0.5 ? 0 : 1;
      trees.push({ x, z, s, variant: v });
      if (x > 0.01) trees.push({ x: -x, z, s: s * 0.94, variant: 1 - v });
      this.colliders.push({ kind: 'cyl', x, z, r: 0.5 * s, minY: terrainHeight(x, z), maxY: terrainHeight(x, z) + 2.6 * s });
      if (x > 0.01) this.colliders.push({ kind: 'cyl', x: -x, z, r: 0.5 * s, minY: terrainHeight(-x, z), maxY: terrainHeight(-x, z) + 2.6 * s });
    };
    let count = 0;
    for (let a = 0; a < 1800 && count < 36; a++) {
      const x = rng() * 124;
      const z = -98 + rng() * 44; // 北林带 z ∈ [-98, -54]
      if (!tryPlace(x, z, 15)) continue;
      placeTree(x, z, 0.9 + rng() * 0.55);
      count++;
    }
    for (let a = 0; a < 2600 && count < 78; a++) {
      const x = rng() * 126;
      const z = -124 + rng() * 248;
      if (z < -54 && z > -98) continue;
      if (!tryPlace(x, z, 15)) continue;
      placeTree(x, z, 0.85 + rng() * 0.55);
      count++;
    }
    for (let a = 0; a < 1300 && rocks.length < 26; a++) {
      const x = rng() * 122;
      const z = -120 + rng() * 240;
      if (!tryPlace(x, z, 16)) continue;
      const r = 0.9 + rng() * 0.95;
      const v = rng() < 0.5 ? 0 : 1;
      rocks.push({ x, z, r, variant: v });
      this.colliders.push({ kind: 'cyl', x, z, r: r * 0.82, minY: terrainHeight(x, z), maxY: terrainHeight(x, z) + r * 0.95 });
      if (x > 0.01) {
        rocks.push({ x: -x, z, r: r * 0.9, variant: 1 - v });
        this.colliders.push({ kind: 'cyl', x: -x, z, r: r * 0.74, minY: terrainHeight(-x, z), maxY: terrainHeight(-x, z) + r * 0.86 });
      }
    }
    this.treeCount = trees.length;
    this.rockCount = rocks.length;

    // --- 树：树干 InstancedMesh + 三层树冠 InstancedMesh（逐实例颜色）---
    const treeMat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: true });
    const trunkGeo = new THREE.CylinderGeometry(1, 1, 1, 6);
    const trunkIM = new THREE.InstancedMesh(trunkGeo, treeMat, trees.length);
    const cone = new THREE.ConeGeometry(1, 1, 7).toNonIndexed();
    const foliage = mergeConeLayers([
      [1.75, 2.3, 2.0],
      [1.35, 1.9, 3.15],
      [0.95, 1.5, 4.25],
    ], cone);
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

    // --- 岩石：Dodecahedron InstancedMesh ---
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
      m4.compose(new THREE.Vector3(r.x, gy + r.r * 0.35, r.z), q0, new THREE.Vector3(r.r, r.r * 0.72, r.r));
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

  /* ---------- 道具 ---------- */

  private crate(x: number, z: number, baseY: number, size: number, color: number = COLORS.wood): void {
    this.box(x, z, baseY, size, size, size, color);
    this.box(x, z, baseY + size, size * 1.04, 0.08, 0.18, COLORS.woodDark, { solid: false });
    this.box(x, z, baseY + size, 0.18, 0.08, size * 1.04, COLORS.woodDark, { solid: false });
  }

  private sandbags(x: number, z: number, baseY: number, w: number, d: number): void {
    const h = 1.1;
    this.box(x, z, baseY, w, h, d, COLORS.sandbag);
    const alongX = w >= d;
    const len = alongX ? w : d;
    const n = Math.max(2, Math.round(len / 0.8));
    for (let i = 0; i < n; i++) {
      const off = (i - (n - 1) / 2) * (len / n);
      if (alongX) this.box(x + off, z, baseY + h, len / n + 0.06, 0.22, d * 0.86, COLORS.sandbagDark, { solid: false });
      else this.box(x, z + off, baseY + h, w * 0.86, 0.22, len / n + 0.06, COLORS.sandbagDark, { solid: false });
    }
  }

  private container(x: number, z: number, baseY: number, color: number): void {
    this.box(x, z, baseY, 5.6, 2.6, 2.6, color);
    for (let i = -2; i <= 2; i++) {
      this.box(x + i * 1.0, z, baseY + 0.2, 0.16, 2.2, 2.66, 0x000000, { solid: false });
    }
    this.box(x, z, baseY + 2.6, 5.7, 0.1, 2.7, COLORS.metalDark, { solid: false });
  }

  private barrel(x: number, z: number, baseY: number, color: number): void {
    this.cyl(x, z, baseY, 0.44, 1.12, color);
    this.batcher.addTRS(TPL_CYL, x, baseY + 0.78, z, 0.47, 0.09, 0.47, COLORS.metalDark);
  }

  /* ---------- 据点旗帜 / 光圈 ---------- */

  private buildPointVisuals(): void {
    POINTS.forEach((p) => {
      const ringY = p.y + 0.08;
      const ringGeo = new THREE.RingGeometry(CAPTURE_RADIUS - 0.5, CAPTURE_RADIUS, 56);
      ringGeo.rotateX(-Math.PI / 2);
      const ringMat = new THREE.MeshBasicMaterial({ color: COLORS.ringNeutral, transparent: true, opacity: 0.95, depthWrite: false });
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(p.x, ringY, p.z);
      ring.renderOrder = 2;
      this.scene.add(ring);

      const discGeo = new THREE.CircleGeometry(CAPTURE_RADIUS - 0.5, 48);
      discGeo.rotateX(-Math.PI / 2);
      const discMat = new THREE.MeshBasicMaterial({
        color: COLORS.ringNeutral,
        transparent: true,
        opacity: 0.16,
        depthWrite: false,
      });
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.position.set(p.x, ringY - 0.01, p.z);
      disc.renderOrder = 1;
      this.scene.add(disc);

      const progMat = new THREE.MeshBasicMaterial({
        color: TEAM_HEX[BLUE],
        transparent: true,
        opacity: 0.95,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const progMesh = new THREE.Mesh(new THREE.BufferGeometry(), progMat);
      progMesh.position.set(p.x, ringY + 0.03, p.z);
      progMesh.renderOrder = 3;
      progMesh.visible = false;
      this.scene.add(progMesh);

      // 旗杆（静态部分进批处理）
      const poleH = 9.4;
      this.batcher.addTRS(TPL_CYL, p.x, p.y + poleH / 2, p.z, 0.1, poleH, 0.1, COLORS.metal);
      this.batcher.addTRS(TPL_CYL, p.x, p.y + 0.21, p.z, 0.36, 0.42, 0.36, COLORS.concreteDark);
      const finialMat = this.mat(COLORS.yellow);
      const finial = new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 6), finialMat);
      finial.position.set(p.x, p.y + poleH + 0.12, p.z);
      this.scene.add(finial);

      const flagGeo = new THREE.PlaneGeometry(2.9, 1.75, 8, 3);
      flagGeo.translate(1.45, 0, 0);
      const flagMat = new THREE.MeshLambertMaterial({
        color: COLORS.neutralFlag,
        flatShading: true,
        side: THREE.DoubleSide,
      });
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
        ringMat,
        discMat,
        progMesh,
        progMat,
        progFrac: -1,
        progTeam: -1,
        carrier,
        flagMat,
        flagGeo,
        flagBase: base,
        finialMat,
        baseY: p.y,
        ringY,
      });
    });
  }

  private mat(color: number): THREE.MeshLambertMaterial {
    return new THREE.MeshLambertMaterial({ color, flatShading: true });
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

  /* ---------- 每帧动画 ---------- */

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
        if (c.obj.position.x > 162) c.obj.position.x = -162;
      }
    }
    this.waterMesh.position.y = WATER_Y + Math.sin(time * 1.3) * 0.015;
    // 战场黑烟柱缓慢升腾飘散
    for (const sp of this.smokePuffs) {
      const t = (sp.phase + time * sp.speed) % 1;
      sp.mesh.position.set(
        sp.baseX + Math.sin(time * 0.9 + sp.phase * 6) * 0.8 + t * 5.2,
        sp.baseY + t * 18,
        sp.baseZ + Math.cos(time * 0.7 + sp.phase * 5) * 0.6 + t * 1.4,
      );
      const sc = 0.8 + t * 2.9;
      sp.mesh.scale.setScalar(sc);
      sp.mesh.rotation.y = time * 0.4 + sp.phase * 4;
      const mat = sp.mesh.material as THREE.MeshLambertMaterial;
      mat.opacity = Math.sin(t * Math.PI) * 0.42;
    }
    // 塔顶航标灯闪烁
    if (this.towerBeaconMat) {
      const p = 0.5 + 0.5 * Math.sin(time * 3.4);
      this.towerBeaconMat.color.setRGB(1, 0.12 + 0.26 * p, 0.08);
      this.towerBeacon.scale.setScalar(0.38 + 0.22 * p);
    }
  }

  /* ---------- 查询 ---------- */

  ground(x: number, z: number): number {
    return groundHeight(x, z);
  }

  /** 可站立面（地面 / 石桥 / 低矮掩体顶面） */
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
    return g;
  }

  /** 把圆形角色从碰撞体里推出并消除法向速度 */
  resolveCircle(pos: THREE.Vector3, vel: THREE.Vector3, radius: number): void {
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

  /** 世界射线（地形 + 掩体 + 桥体），返回最近命中 */
  raycast(origin: THREE.Vector3, dir: THREE.Vector3, maxDist: number): RayHit | null {
    let best: RayHit | null = null;
    let bestT = maxDist;
    for (const c of this.colliders) {
      const h = rayCollider(origin, dir, c, bestT);
      if (h && h.t < bestT) {
        bestT = h.t;
        best = h;
      }
    }
    for (const c of this.rayExtra) {
      const h = rayCollider(origin, dir, c, bestT);
      if (h && h.t < bestT) {
        bestT = h.t;
        best = h;
      }
    }
    const th = rayTerrain(origin, dir, bestT);
    if (th && th.t < bestT) {
      bestT = th.t;
      best = th;
    }
    return best;
  }

  /** 两点间是否通视（返回是否被挡） */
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

  /** 自动化验收用世界信息 */
  debugInfo() {
    return {
      towerTopY: TOWER.baseY + TOWER.height,
      towerAntennaTopY: TOWER.baseY + TOWER.height + TOWER.antenna + 0.7,
      towerPos: [TOWER.x, TOWER.z],
      hillTopY: Math.round(terrainHeight(0, 0) * 100) / 100,
      cloudsVisible: this.cloudsHidden ? false : true,
      clouds: this.clouds.length,
      trees: this.treeCount,
      rocks: this.rockCount,
      staticTris: this.batcher.tris,
      roads: ROAD_PATHS.length,
      navNodes: NAV_XY.length,
      coverPoints: this.coverPoints.length,
      bridges: BRIDGES.map((b) => ({ name: b.name, x: b.x, z: Math.round(b.z * 10) / 10, deckY: bridgeSurface(b.x, b.z) })),
      waterY: WATER_Y,
      streamSamples: [-124, -90, -62, -46, -24, 0, 24, 46, 62, 90, 124].map((x) => [x, Math.round(streamZ(x) * 10) / 10]),
      staticMeshTris: this.staticMesh ? this.batcher.tris : 0,
      roadMesh: this.roadMesh !== null,
    };
  }
}

/** 把三层圆锥（树冠）拼成单个几何体，供 InstancedMesh 用 */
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