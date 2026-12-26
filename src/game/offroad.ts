// WOBBLE-008《野路子》越野路径器：不依赖导航图节点/道路，直接在断岭地形上做 3m 网格 A* + 可走性直线平滑。
// 让 AI 小队能翻山脊、穿林带、蹚浅滩、绕建筑侧后，而不是只能沿导航图“走大路”。
import type { WorldLike } from './types';
import { ridgeTerrain, ridgeBridgeSurface, ridgeInBounds, RIDGE_WATER_Y, distToRidgeRoad } from './ridge006r';

export interface OffroadPt { x: number; z: number; deck?: boolean }

const CELL = 3;
const X0 = -178, X1 = 178, Z0 = -110, Z1 = 110;
const W = Math.floor((X1 - X0) / CELL) + 1;
const H = Math.floor((Z1 - Z0) / CELL) + 1;

interface Field {
  y: Float32Array;
  blocked: Uint8Array;
  water: Float32Array;
  road: Uint8Array;
  forest: Uint8Array;
}
const FIELDS = new WeakMap<object, Field>();

/** 林带中心（与 ridge006r 里实际种树的松林簇一致）：用于“穿林渗透”路线的路径代价加成 */
const FOREST_SPOTS: [number, number, number][] = [
  [-150, -40, 30], [-104, -55, 32], [-70, -78, 30], [-128, -72, 24], [30, -84, 26], [78, -70, 28], [128, -66, 24], [-74, -24, 18],
  [20, 22, 17], [76, 62, 22], [-112, -25, 17], [-96, 22, 20], [-45, 16, 20], [-75, 12, 17], [18, 82, 14], [-30, 48, 13], [55, 14, 14], [120, 20, 16],
  [20, 46, 16], [-32, 54, 15], [-46, 34, 15], [44, -42, 18], [98, -52, 20], [70, 8, 16],
];
export function ridgeForestSpots(): [number, number, number][] { return FOREST_SPOTS; }

function inForestSpot(x: number, z: number): boolean {
  for (const [cx, cz, r] of FOREST_SPOTS) {
    const dx = x - cx, dz = z - cz;
    if (dx * dx + dz * dz < r * r) return true;
  }
  return false;
}

export function ridgeSurfaceY(x: number, z: number): number {
  const g = ridgeTerrain(x, z);
  const d = ridgeBridgeSurface(x, z);
  return d !== null && d > g ? d : g;
}

/** 单点可走性：界内、无碰撞、非深水（桥面视为可走） */
export function ridgeWalkableAt(world: WorldLike, x: number, z: number, r = 0.6): boolean {
  if (!ridgeInBounds(x, z, 1.0)) return false;
  const g = ridgeTerrain(x, z);
  const d = ridgeBridgeSurface(x, z);
  const onDeck = d !== null && d > g + 0.3;
  const y = onDeck ? d : g;
  if (world.isBlocked(x, z, r, y)) return false;
  if (!onDeck && RIDGE_WATER_Y - g > 0.5) return false;
  return true;
}

function buildField(world: WorldLike): Field {
  const n = W * H;
  const f: Field = { y: new Float32Array(n), blocked: new Uint8Array(n), water: new Float32Array(n), road: new Uint8Array(n), forest: new Uint8Array(n) };
  for (let iz = 0; iz < H; iz++) {
    for (let ix = 0; ix < W; ix++) {
      const x = X0 + ix * CELL, z = Z0 + iz * CELL, i = iz * W + ix;
      const g = ridgeTerrain(x, z);
      const d = ridgeBridgeSurface(x, z);
      const onDeck = d !== null && d > g + 0.3;
      const y = onDeck ? d : g;
      f.y[i] = y;
      const inb = ridgeInBounds(x, z, 1.2);
      f.blocked[i] = !inb || world.isBlocked(x, z, 1.25, y) ? 1 : 0;
      f.water[i] = onDeck ? 0 : Math.max(0, RIDGE_WATER_Y - g);
      f.road[i] = distToRidgeRoad(x, z) < 3.0 ? 1 : 0;
      f.forest[i] = inForestSpot(x, z) ? 1 : 0;
    }
  }
  return f;
}

function getField(world: WorldLike): Field {
  let f = FIELDS.get(world as unknown as object);
  if (!f) { f = buildField(world); FIELDS.set(world as unknown as object, f); }
  return f;
}

function cellX(ix: number): number { return X0 + ix * CELL; }
function cellZ(iz: number): number { return Z0 + iz * CELL; }
function toCell(x: number, z: number): { ix: number; iz: number } {
  return { ix: Math.max(0, Math.min(W - 1, Math.round((x - X0) / CELL))), iz: Math.max(0, Math.min(H - 1, Math.round((z - Z0) / CELL))) };
}

/** 在 (x,z) 附近找最近的可走格子（最多 3 圈） */
function snapCell(f: Field, x: number, z: number): number {
  const c = toCell(x, z);
  let best = -1, bd = Infinity;
  for (let dz = -3; dz <= 3; dz++) for (let dx = -3; dx <= 3; dx++) {
    const ix = c.ix + dx, iz = c.iz + dz;
    if (ix < 0 || iz < 0 || ix >= W || iz >= H) continue;
    const i = iz * W + ix;
    if (f.blocked[i] || f.water[i] > 0.5) continue;
    const dd = dx * dx + dz * dz;
    if (dd < bd) { bd = dd; best = i; }
  }
  return best;
}

export interface OffroadOpts {
  /** 经由点（依次经过）：如“越脊打法”的脊顶点、“穿林打法”的林带点 */
  vias?: { x: number; z: number }[];
  /** >1：贴近公路的格子加价（逼路线离开大路走野地） */
  avoidRoad?: number;
  /** 穿林：林带格子打折、空地加价 */
  forest?: boolean;
  /** 越脊：上坡加价减少、高处打折（鼓励走脊线） */
  highBias?: number;
  /** 最大上坡坡度（tan），默认 0.82 */
  maxSlope?: number;
  /** 最大扩展开销，默认 9000 */
  maxExpand?: number;
}

interface HeapItem { i: number; f: number }
class MinHeap {
  private a: HeapItem[] = [];
  get size(): number { return this.a.length; }
  push(it: HeapItem): void {
    const a = this.a; a.push(it); let k = a.length - 1;
    while (k > 0) { const p = (k - 1) >> 1; if (a[p].f <= a[k].f) break; const t = a[p]; a[p] = a[k]; a[k] = t; k = p; }
  }
  pop(): HeapItem {
    const a = this.a; const top = a[0]; const last = a.pop()!;
    if (a.length > 0) {
      a[0] = last; let k = 0;
      for (;;) {
        const l = k * 2 + 1, r = l + 1; let m = k;
        if (l < a.length && a[l].f < a[m].f) m = l;
        if (r < a.length && a[r].f < a[m].f) m = r;
        if (m === k) break;
        const t = a[k]; a[k] = a[m]; a[m] = t; k = m;
      }
    }
    return top;
  }
}

/** 网格 A*：返回格子索引数组（含起终点），失败返回 null */
function astar(f: Field, start: number, goal: number, opt: OffroadOpts): number[] | null {
  const n = W * H;
  const gScore = new Float32Array(n).fill(Infinity);
  const came = new Int32Array(n).fill(-1);
  const closed = new Uint8Array(n);
  const maxSlope = opt.maxSlope ?? 0.82;
  const avoidRoad = opt.avoidRoad ?? 1;
  const highBias = opt.highBias ?? 0;
  const maxExpand = opt.maxExpand ?? 9000;
  const gx = goal % W, gz = (goal / W) | 0;
  const hFn = (i: number): number => { const ix = i % W, iz = (i / W) | 0; const dx = Math.abs(ix - gx), dz = Math.abs(iz - gz); return Math.hypot(dx, dz) * CELL; };
  const heap = new MinHeap();
  gScore[start] = 0;
  heap.push({ i: start, f: hFn(start) });
  let expand = 0, found = false;
  while (heap.size > 0 && expand < maxExpand) {
    const cur = heap.pop();
    const c = cur.i;
    if (closed[c]) continue;
    closed[c] = 1;
    if (c === goal) { found = true; break; }
    expand++;
    const cx = c % W, cz = (c / W) | 0;
    for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dz === 0) continue;
      const nx = cx + dx, nz = cz + dz;
      if (nx < 0 || nz < 0 || nx >= W || nz >= H) continue;
      const ni = nz * W + nx;
      if (closed[ni] || f.blocked[ni] || f.water[ni] > 0.5) continue;
      const diag = dx !== 0 && dz !== 0;
      if (diag) {
        // 斜走不允许穿墙角
        if (f.blocked[cz * W + nx] || f.blocked[nz * W + cx]) continue;
      }
      const len = diag ? CELL * Math.SQRT2 : CELL;
      const dy = f.y[ni] - f.y[c];
      const slope = dy / len;
      if (slope > maxSlope || slope < -1.15) continue;
      let cost = len;
      const w = f.water[ni];
      if (w > 0.05) cost *= 1 + (w > 0.55 ? 3.2 : 0.9);
      if (slope > 0) cost *= 1 + slope * (highBias > 0 ? 0.55 : 1.55);
      if (avoidRoad > 1 && f.road[ni]) cost *= avoidRoad;
      if (opt.forest) cost *= f.forest[ni] ? 0.7 : 1.18;
      if (highBias > 0) cost *= 1 - Math.min(0.32, (f.y[ni] - 6) * 0.016 * highBias);
      const ng = gScore[c] + cost;
      if (ng < gScore[ni]) { gScore[ni] = ng; came[ni] = c; heap.push({ i: ni, f: ng + hFn(ni) }); }
    }
  }
  if (!found) return null;
  const path: number[] = [];
  for (let c = goal; c >= 0; c = came[c]) { path.push(c); if (c === start) break; }
  path.reverse();
  return path[0] === start ? path : null;
}

/** 直线可走性（1m 采样：界内/无碰撞/非深水/每米落差 ≤ slope） */
function lineWalkable(world: WorldLike, ax: number, az: number, bx: number, bz: number): boolean {
  const d = Math.hypot(bx - ax, bz - az);
  if (d < 1e-3) return true;
  const n = Math.max(1, Math.ceil(d / 1.0));
  const ux = (bx - ax) / d, uz = (bz - az) / d;
  let prevY = ridgeSurfaceY(ax, az);
  for (let i = 1; i <= n; i++) {
    const t = i / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
    const g = ridgeTerrain(x, z);
    const dk = ridgeBridgeSurface(x, z);
    const onDeck = dk !== null && dk > g + 0.3;
    const y = onDeck ? dk : g;
    if (!ridgeInBounds(x, z, 0.9)) return false;
    // 中线 + 左右各 0.6m：保证小队能带着楔形偏移通过，不钻进村屋夹缝/墙角
    if (world.isBlocked(x, z, 0.8, y)) return false;
    if (world.isBlocked(x - uz * 0.6, z + ux * 0.6, 0.55, y)) return false;
    if (world.isBlocked(x + uz * 0.6, z - ux * 0.6, 0.55, y)) return false;
    if (!onDeck && RIDGE_WATER_Y - g > 0.48) return false;
    const step = d / n;
    if (Math.abs(y - prevY) > Math.max(0.55, 0.86 * step)) return false;
    prevY = y;
  }
  return true;
}

/** 越野寻路主入口：从 (x0,z0) 到 (x1,z1)，可带经由点；失败返回 null */
export function ridgeOffroadPath(world: WorldLike, x0: number, z0: number, x1: number, z1: number, opt: OffroadOpts = {}): OffroadPt[] | null {
  const f = getField(world);
  const s = snapCell(f, x0, z0);
  const g = snapCell(f, x1, z1);
  if (s < 0 || g < 0) return null;
  const stops: { x: number; z: number }[] = [{ x: x0, z: z0 }, ...(opt.vias ?? []), { x: x1, z: z1 }];
  const cells: number[] = [];
  let prev = s;
  for (let k = 1; k < stops.length; k++) {
    const target = k === stops.length - 1 ? g : snapCell(f, stops[k].x, stops[k].z);
    if (target < 0) return null;
    const seg = target === prev ? [prev] : astar(f, prev, target, opt);
    if (!seg) return null;
    if (cells.length > 0) seg.shift();
    cells.push(...seg);
    prev = target;
  }
  if (cells.length < 2) return null;
  // 格子中心 → 点列
  const raw: { x: number; z: number }[] = cells.map((i) => ({ x: cellX(i % W), z: cellZ((i / W) | 0) }));
  // 平滑：从当前锚点贪心跳到最远直线可达的点（最多看 20 步）
  const pts: { x: number; z: number }[] = [];
  if (lineWalkable(world, x0, z0, raw[0].x, raw[0].z)) pts.push({ x: x0, z: z0 });
  let i = 0;
  while (i < raw.length - 1) {
    let j = i + 1;
    const lim = Math.min(raw.length - 1, i + 20);
    for (let k = lim; k > i + 1; k--) {
      if (lineWalkable(world, raw[i].x, raw[i].z, raw[k].x, raw[k].z)) { j = k; break; }
    }
    pts.push(raw[j]);
    i = j;
  }
  // 终点：直线可达则用精确终点替换最后一个点
  const last = pts[pts.length - 1];
  if (last && lineWalkable(world, last.x, last.z, x1, z1)) pts[pts.length - 1] = { x: x1, z: z1 };
  // 去掉贴得太近（<2.6m）的中间点
  const out: OffroadPt[] = [];
  for (let k = 0; k < pts.length; k++) {
    const p = pts[k];
    const isLast = k === pts.length - 1;
    const prevP = out[out.length - 1];
    if (!isLast && prevP && Math.hypot(p.x - prevP.x, p.z - prevP.z) < 2.6) continue;
    out.push({ x: +p.x.toFixed(1), z: +p.z.toFixed(1), ...(ridgeBridgeSurface(p.x, p.z) !== null && ridgeBridgeSurface(p.x, p.z)! > ridgeTerrain(p.x, p.z) + 0.3 ? { deck: true } : {}) });
  }
  return out.length >= 2 ? out : null;
}

/** 越脊打法：在 (x0,z0)→(x1,z1) 走廊中点附近找一处最高、可走的脊点作为经由点 */
export function ridgeCrestVia(world: WorldLike, x0: number, z0: number, x1: number, z1: number, maxOff = 42): { x: number; z: number } | null {
  const dx = x1 - x0, dz = z1 - z0, len = Math.hypot(dx, dz) || 1;
  const ux = dx / len, uz = dz / len;
  let best: { x: number; z: number; y: number } | null = null;
  for (let t = 0.28; t <= 0.74; t += 0.06) {
    const bx = x0 + dx * t, bz = z0 + dz * t;
    for (let off = -maxOff; off <= maxOff; off += 6) {
      const x = bx - uz * off, z = bz + ux * off;
      if (!ridgeInBounds(x, z, 4)) continue;
      if (!ridgeWalkableAt(world, x, z, 0.9)) continue;
      const y = ridgeSurfaceY(x, z);
      // 别选太远的（离走廊中轴 42m 内）并且尽量高；同高时选离中轴近的
      if (!best || y > best.y + 0.05) best = { x, z, y };
    }
  }
  return best ? { x: +best.x.toFixed(1), z: +best.z.toFixed(1) } : null;
}

/** 穿林打法：找一条离直线最近、位于中段的林带中心作为经由点 */
export function ridgeForestVia(x0: number, z0: number, x1: number, z1: number): { x: number; z: number } | null {
  const dx = x1 - x0, dz = z1 - z0, len2 = dx * dx + dz * dz || 1;
  let best: { x: number; z: number; score: number } | null = null;
  for (const [cx, cz, r] of FOREST_SPOTS) {
    const t = ((cx - x0) * dx + (cz - z0) * dz) / len2;
    if (t < 0.15 || t > 0.85) continue;
    const px = x0 + dx * t, pz = z0 + dz * t;
    const dLine = Math.hypot(cx - px, cz - pz);
    if (dLine > 48) continue;
    const score = dLine + r * 0.4;
    if (!best || score < best.score) best = { x: cx, z: cz, score };
  }
  return best ? { x: best.x, z: best.z } : null;
}