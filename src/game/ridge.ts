// WOBBLE-003 / WOBBLE-003A · 断岭边境环境美术与 C 桥战术纵深
// W003A 允许局部重构 C 西段：南弯反坡观察肩、高路短冲坡肩、明确下沟便道断口与桥头掩体；旗点/桥板/主路网/24v24 不变。
// 地形高度同时进入网格、支撑、碰撞、视线、导航与桥板碰撞体；W003 只改表面材质、贴花与依附既有实体的细节。
import * as THREE from 'three';
import { BLUE, RED, COLORS, type Team } from './config';
import { clamp, lerp, smoothstep } from './math';
import { BODY_REF, canStandFireAt, evaluateCoverAt, evaluateHighShield, evaluateLowShield, type CoverEval } from './cover';
import { rayCollider, type Collider, type CoverPoint, type ExplosiveDef, type MapRect, type RayHit } from './world';

/** W003 环境色：降低屋面/墙体饱和度，阵营蓝红只保留给旗帜、制服与少量军用标识。 */
const W3 = {
  terracotta: 0x76514b,
  terracottaDark: 0x573f3b,
  slateRoof: 0x536977,
  slateRoofDark: 0x3e505c,
  limeRoof: 0xc6beac,
  dustBrick: 0x80645a,
  oldPlaster: 0xd2c0a0,
  roadDirt: 0xa08d70,
  roadGravel: 0x80796c,
  tireWear: 0x6f675b,
  rockWarm: 0x88796a,
  rockLight: 0xa08f78,
  rockDark: 0x655f57,
  steel: 0x7d8890,
  steelDark: 0x56616a,
  bridgeOchre: 0xb99a58,
  warning: 0xd3b24d,
  signInk: 0x3d3024,
  signPaper: 0xd9c89f,
} as const;

export interface RidgePoint {
  id: 'A' | 'B' | 'C' | 'D' | 'E';
  name: string;
  desc: string;
  x: number;
  y: number;
  z: number;
  /** 占领需要与点位同层（避免桥下/沟底隔层占桥头或桥面） */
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
  return 104 + 7 * Math.sin((x - 20) * 0.018);
}
export function canalDist(x: number, z: number): number {
  return Math.abs(x - canalCenterX(z));
}
export const RIDGE_WATER_Y = -0.62;
const CANAL_WATER_HALF = 2.65;
const CANAL_EDGE = 11.5;
const CANAL_BED_Y = -2.25;
const CANAL_SHELF_Y = -0.3;
export const RIDGE_QUARRY = { x: 166, z: 12, rim: 60 };
export const RIDGE_RAIL = { startX: 24, endX: 238, culvertX: 52, culvertHalfW: 3.0 };

/* ---------------- 主干道高程与村镇/台地数据 ---------------- */
const MAIN_Y_KEYS: [number, number][] = [
  [-252, 1.2], [-232, 1.5], [-210, 2.0], [-195, 2.5], [-180, 3.0], [-165, 3.3], [-150, 3.5],
  [-140, 3.7], [-130, 4.0], [-122, 4.4], [-116, 4.8], [-110, 5.2], [-104, 5.5], [-92, 5.2],
  [-74, 4.8], [-54, 4.7], [-36, 5.0], [-26, 5.5], [-18, 6.0], [-15, 6.0], [0, 6.0],
  [15, 6.0], [22, 6.0], [32, 5.8], [48, 5.2], [66, 4.9], [84, 5.0], [100, 5.5],
  [112, 5.9], [128, 5.9], [145, 5.7], [160, 5.7], [180, 6.3], [205, 6.9], [230, 7.2], [252, 7.0],
];
export function mainRoadY(x: number): number {
  if (x <= MAIN_Y_KEYS[0][0]) return MAIN_Y_KEYS[0][1];
  const last = MAIN_Y_KEYS[MAIN_Y_KEYS.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 0; i < MAIN_Y_KEYS.length - 1; i++) {
    const a = MAIN_Y_KEYS[i], b = MAIN_Y_KEYS[i + 1];
    if (x <= b[0]) {
      const t = (x - a[0]) / (b[0] - a[0]);
      const s = t * t * (3 - 2 * t);
      return lerp(a[1], b[1], s * 0.55 + t * 0.45);
    }
  }
  return last[1];
}

interface HouseDef {
  id: string; label: string;
  x: number; z: number; w: number; d: number;
  floors: 1 | 2;
  open: boolean;
  front: 'n' | 's';
  doorX?: number;
  upperWindow?: boolean;
  stairs?: boolean;
  wall: number; roof: number;
  padY: number;
  noPad?: boolean;
}
const housePad = (x: number) => Math.round((mainRoadY(x) + 0.05) * 100) / 100;
const townHousesRaw: Omit<HouseDef, 'padY'>[] = [
  // 北排 5 栋：维修车间、住家、货栈错落，屋面避免整排高饱和红蓝
  { id: 'N1', label: '北排货运仓房', x: -178, z: 22, w: 10, d: 8, floors: 1, open: false, front: 's', wall: W3.dustBrick, roof: W3.terracotta },
  { id: 'N2', label: '两坡灰蓝顶民居（前后门+可上楼）', x: -164, z: 18, w: 9, d: 8, floors: 2, open: true, front: 's', upperWindow: true, stairs: true, wall: 0xe0d0b3, roof: W3.slateRoof },
  { id: 'N3', label: '北排山货货栈', x: -150, z: 16, w: 10, d: 8, floors: 1, open: false, front: 's', wall: W3.oldPlaster, roof: W3.terracotta },
  { id: 'N4', label: '北排石基民居', x: -136, z: 17, w: 9, d: 7, floors: 1, open: false, front: 's', wall: 0xb9b0a0, roof: W3.limeRoof },
  { id: 'N5', label: '街角邮驿小铺', x: -124, z: 9, w: 8, d: 7, floors: 1, open: false, front: 's', wall: 0xd2c09f, roof: W3.slateRoof },
  // 南排 4 栋
  { id: 'S1', label: '南排旧砖民居（前后门穿行）', x: -174, z: 45, w: 10, d: 8, floors: 1, open: true, front: 'n', wall: W3.dustBrick, roof: W3.terracotta },
  { id: 'S2', label: '南排灰蓝顶货栈', x: -158, z: 42, w: 10, d: 8, floors: 1, open: false, front: 'n', wall: 0xddccb0, roof: W3.slateRoof },
  { id: 'S3', label: '南排灰石长屋', x: -143, z: 41, w: 9, d: 8, floors: 1, open: false, front: 'n', wall: 0xc3baa9, roof: W3.terracottaDark },
  { id: 'S4', label: '南排旧灰顶屋', x: -131, z: 35, w: 8, d: 7, floors: 1, open: false, front: 'n', wall: 0xcdb08a, roof: W3.limeRoof },
  // W003A：值守小屋移到南弯外侧，作为入弯地标而不是堵在桥前的黑块；不另铺 pad，由坡肩/院 pad 与自身基础接地。
  { id: 'CG', label: '南弯坡肩值守小屋', x: -50.5, z: -21.0, w: 5, d: 4.0, floors: 1, open: false, front: 'n', wall: 0xc4b69d, roof: 0x8a8175, noPad: true },
];
export const RIDGE_TOWN_HOUSES_DEF: HouseDef[] = townHousesRaw.map((h) => ({ ...h, padY: h.noPad ? 5.5 : housePad(h.x) }));
export const RIDGE_TOWN_HOUSES = RIDGE_TOWN_HOUSES_DEF.filter((h) => !h.noPad);

interface PadDef { name: string; x: number; z: number; hw: number; hd: number; y: number; feather: number; }
export const RIDGE_PADS: PadDef[] = [
  ...RIDGE_TOWN_HOUSES.map((h) => ({ name: h.id, x: h.x, z: h.z, hw: h.w / 2 + 1.3, hd: h.d / 2 + 1.3, y: h.padY, feather: 3.8 })),
  { name: 'A_plaza', x: -149, z: 31, hw: 7.5, hd: 4.8, y: Math.round((mainRoadY(-149) + 0.08) * 100) / 100, feather: 3.2 },
  { name: 'repair_shop', x: -118, z: 34, hw: 6.6, hd: 7.5, y: 4.62, feather: 3.0 },
  { name: 'C_bridgehead', x: -24, z: -8, hw: 12.5, hd: 10.5, y: 5.5, feather: 3.0 },
  // W003A：南弯反坡观察肩，给高路短停/观察和 B 支援路汇入留出稳定地面。
  { name: 'C_approach_shoulder', x: -41, z: -10, hw: 8.5, hd: 7.0, y: 5.02, feather: 3.4 },
  // WOBBLE-004：B 泵站山肩高路观察台（只俯视 C 院/桥面，不压低沟），及东岸集结/转场台地。
  { name: 'C_high_shoulder', x: -50, z: -29, hw: 6.2, hd: 5.2, y: 8.4, feather: 3.8 },
  { name: 'E_stage', x: 41, z: 17, hw: 7.0, hd: 5.5, y: 4.6, feather: 4.2 },
  { name: 'B_pump', x: -52, z: -83, hw: 14.5, hd: 12.0, y: 14.55, feather: 4.0 },
  { name: 'D_yard', x: 48, z: 82, hw: 19, hd: 13.5, y: 1.1, feather: 3.2 },
  { name: 'E_yard', x: 150, z: -24, hw: 15, hd: 13.0, y: 5.7, feather: 3.2 },
  { name: 'W_base', x: -225, z: 35, hw: 14, hd: 12, y: 1.7, feather: 3.0 },
  { name: 'E_base', x: 229, z: -35, hw: 13, hd: 12, y: 7.3, feather: 3.0 },
];

/* ---------------- 山脊 / 支脊 / 山口 ---------------- */
interface SpinePt { x: number; z: number; h: number; w: number; }
// 北岭：主峰 44m、次峰 38m、可步行鞍部 18.5m
const NORTH_RIDGE: SpinePt[] = [
  { x: -248, z: -138, h: 34, w: 50 }, { x: -190, z: -138, h: 38, w: 52 }, { x: -140, z: -124, h: 42, w: 54 },
  { x: -93, z: -112, h: 44, w: 52 }, { x: -44, z: -106, h: 29, w: 44 }, { x: 8, z: -108, h: 18.5, w: 40 },
  { x: 64, z: -122, h: 34, w: 48 }, { x: 112, z: -124, h: 38, w: 48 }, { x: 165, z: -108, h: 33, w: 46 },
  { x: 212, z: -88, h: 29, w: 44 }, { x: 256, z: -74, h: 25, w: 42 },
];
// 西支脊：从北岭向南伸到西镇与桥之间，主路在 (-105,0) 切山口，路面两侧岩壁高出 6–10m
const WEST_SPUR: SpinePt[] = [
  { x: -118, z: -72, h: 28, w: 26 }, { x: -115, z: -48, h: 23, w: 25 }, { x: -110, z: -24, h: 18, w: 22 },
  { x: -105, z: 0, h: 14, w: 20 }, { x: -101, z: 24, h: 10, w: 18 }, { x: -104, z: 48, h: 5.5, w: 16 },
];

function segNearest(px: number, pz: number, ax: number, az: number, bx: number, bz: number): { d: number; t: number } {
  const dx = bx - ax, dz = bz - az;
  const l2 = dx * dx + dz * dz || 1;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / l2, 0, 1);
  return { d: Math.hypot(px - (ax + dx * t), pz - (az + dz * t)), t };
}
function ridgeSpineHeight(x: number, z: number, spine: SpinePt[]): number {
  let best = 0;
  for (let i = 0; i < spine.length - 1; i++) {
    const a = spine[i], b = spine[i + 1];
    const n = segNearest(x, z, a.x, a.z, b.x, b.z);
    const h = lerp(a.h, b.h, n.t), w = lerp(a.w, b.w, n.t);
    const u = clamp(n.d / w, 0, 1);
    const profile = Math.pow(1 - smoothstep(0, 1, u), 1.12);
    // 低模折面：在坡面加入很克制的折痕，不做满地噪声
    const fold = 1 + 0.055 * Math.sin((x + z) * 0.11) * profile * (1 - profile) * 4;
    const v = h * profile * fold;
    if (v > best) best = v;
  }
  return best;
}
function ridgeSegmentDist(px: number, pz: number, pts: [number, number][]): number {
  let d = Infinity;
  for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segNearest(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]).d);
  return d;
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
  return segNearest(px, pz, ax, az, bx, bz).d;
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
  const vx = -bestX, vz = -bestZ, vl = Math.hypot(vx, vz) || 1;
  return { x: bestX + (vx / vl) * (margin + 0.35), z: bestZ + (vz / vl) * (margin + 0.35), moved: true };
}

/* ---------------- 主干道 / 支路 / 沟坡 ---------------- */
export const RIDGE_MAIN_ROAD_PTS: [number, number][] = [
  [-226, 35], [-208, 35], [-194, 35], [-180, 33], [-168, 31], [-156, 28], [-145, 27], [-135, 28],
  [-127, 23], [-119, 14], [-113, 5], [-105, -5], [-90, -11], [-74, -14], [-55, -15], [-47, -13],
  [-40, -9], [-33, -5], [-28, -5.8], [-23, -3.4], [-18, -1.8], [-15, -1], [0, 0], [15, 1], [26, 5], [40, 7.5], [58, 6], [78, 0],
  [98, -7], [118, -14], [136, -20], [150, -24], [172, -28], [205, -32], [230, -35],
];
export const RIDGE_ROADS: { pts: [number, number][]; width: number; color?: number }[] = [
  { pts: RIDGE_MAIN_ROAD_PTS, width: 5.8, color: W3.roadDirt },
  // 北巷→B 泵站盘山路
  { pts: [[-156, 10], [-164, -6], [-152, -24], [-134, -42], [-112, -58], [-88, -68], [-68, -77], [-52, -83]], width: 3.8, color: W3.roadDirt },
  // B 泵站→北岭山肩→C 北侧高路（WOBBLE-004：独立于西侧主路，只从高处侧射 C 院/桥面）
  { pts: [[-52, -83], [-48, -64], [-55, -44], [-52, -34], [-47, -28], [-40, -21], [-32, -16], [-26, -11]], width: 3.4, color: W3.roadDirt },
  // rd_w1 北侧登肩小径：中央小队也可从反斜坡后方爬升到 B 山肩高路（不在正面暴露拐入）
  { pts: [[-76, -14], [-73, -27], [-66, -37], [-55, -44]], width: 2.3, color: 0x95866b },
  // B→鞍部→北岩壁→E 北线
  { pts: [[-52, -83], [-34, -88], [-16, -97], [6, -102], [28, -94], [50, -82], [74, -68], [98, -58], [120, -48], [140, -36], [150, -24]], width: 3.5, color: 0x9a886d },
  // 西镇街口→南巷→南农桥→D 货场
  { pts: [[-145, 27], [-148, 40], [-148, 52], [-138, 59], [-116, 66], [-88, 68], [-60, 62], [-36, 54], [-4, 48], [9.1, 48], [22, 48], [34, 62], [42, 73], [48, 82]], width: 3.8, color: 0x9a886d },
  // D 货场→铁路涵洞→南低地
  { pts: [[48, 82], [50, 94], [52, 102], [52, railZ(52)], [52, 124], [61, 140], [86, 136], [102, 120], [82, 96], [68, 80]], width: 3.4, color: 0xb39d79 },
  // 采石场坑底维护道（视觉土路）
  { pts: [[150, -24], [154, -8], [162, 4], [166, 12]], width: 2.8, color: 0xa08f72 },
  // WOBBLE-004：rd_w2 南侧冲沟便道（分兵后下沟，避开 C_out 与 C 院正面）→桥西侧坡道→桥下浅滩
  { pts: [[-55, -15], [-57, -9], [-54, -1], [-47, 6], [-38, 11], [-28, 13], [-20, 11], [-17.2, 7], [-16.2, 2.2], [-15, -1]], width: 2.4, color: 0x9f9177 },
  { pts: [[-20, 11], [-12.5, 6.5], [-3.6, 0], [3.6, 0], [5, 7], [15, 11], [28, 13]], width: 2.1, color: 0x978a70 },
  // 东岸集结台→D 货场北向转场路（WOBBLE-004：失桥方可经 D/东岸侧翼转场）
  { pts: [[28, 13], [41, 17], [47, 31], [50, 50], [46, 68], [48, 82]], width: 2.8, color: 0xa59476 },
  // 东岸集结台→桥东院短接线（反绕/回撤）
  { pts: [[41, 17], [34, 11], [25, 6]], width: 2.2, color: 0x9c8d72 },
];
const MAIN_ROAD_BLEND_PTS = RIDGE_MAIN_ROAD_PTS;

interface RampDef { name: string; pts: [number, number, number][]; hw: number; feather: number; }
const RIDGE_RAMPS: RampDef[] = [
  // WOBBLE-004：rd_w2 南侧冲沟下切（低路主段），低地 1.1m 与 C 台地 5.5m 形成天然遮挡
  { name: 'C_low_gully', pts: [[-55, -14.2, 4.72], [-57, -9, 3.5], [-54, -1, 1.65], [-47, 6, 1.15], [-38, 11, 1.1], [-28, 13, 1.08], [-20, 11, 1.08]], hw: 2.8, feather: 3.4 },
  // 低路分叉：桥下浅滩绕后
  { name: 'C_low_ford', pts: [[-20, 11, 1.08], [-13, 7, 1.0], [-8, 4.2, 0.35], [-3.6, 0, -0.42]], hw: 2.2, feather: 2.8 },
  // 低路分叉：桥西侧坡道，出口直抵 C_bridge_w / 桥侧，不入 C_out
  { name: 'C_low_ascent', pts: [[-20, 11, 1.08], [-17.2, 7, 2.1], [-16.2, 2.2, 4.05], [-15.2, -1, 5.5]], hw: 2.1, feather: 2.6 },
  { name: 'ditch_e', pts: [[3.6, 0, -0.42], [5, 7, CANAL_SHELF_Y], [15, 11, 3.2], [29, 13, 5.5]], hw: 3.0, feather: 3.8 },
  // WOBBLE-004：rd_w1 北侧登肩小径（与 B 泵站南坡在 high_bend 汇合）
  { name: 'C_high_west', pts: [[-76, -14, 4.8], [-73, -27, 5.65], [-66, -37, 6.45], [-55, -44, 7.0]], hw: 2.4, feather: 3.0 },
  // WOBBLE-004：B 泵站山肩高路（8.4m 观察台→北坡下切→C 北门），与低沟空间分离
  { name: 'C_high', pts: [[-52, -83, 14.55], [-50, -74, 13.4], [-48, -64, 12.2], [-55, -44, 7.0], [-52, -34, 8.2], [-47, -28, 8.4], [-40, -21, 7.0], [-32, -16, 5.65], [-26, -11, 5.5]], hw: 3.0, feather: 3.8 },
  // WOBBLE-004：东岸集结台（E_stage 4.6m）→D 货场北向转场坡
  { name: 'east_flank', pts: [[46, 68, 1.1], [50, 50, 1.3], [47, 31, 1.45], [41, 17, 4.6], [36, 10, 5.4], [25, 6, 5.5]], hw: 3.0, feather: 3.8 },
  { name: 'B_west', pts: [[-156, 10, 3.55], [-164, -6, 4.0], [-152, -24, 4.6], [-134, -42, 5.0], [-112, -58, 5.4], [-88, -68, 6.2], [-72, -76, 9.2], [-60, -81, 13.0], [-52, -83, 14.55]], hw: 3.2, feather: 3.8 },
  { name: 'north_flank', pts: [[-52, -83, 14.55], [-34, -88, 14.2], [-16, -97, 14.8], [6, -102, 16.5], [28, -94, 12.4], [50, -82, 8.4], [74, -68, 6.4], [98, -58, 5.8], [120, -48, 5.7], [140, -36, 5.7], [150, -24, 5.7]], hw: 3.4, feather: 4.2 },
];
function applyRamps(x: number, z: number, y: number): number {
  for (const r of RIDGE_RAMPS) {
    let bestD = Infinity, bestY = y;
    for (let i = 0; i < r.pts.length - 1; i++) {
      const a = r.pts[i], b = r.pts[i + 1];
      const n = segNearest(x, z, a[0], a[1], b[0], b[1]);
      if (n.d < bestD) { bestD = n.d; bestY = lerp(a[2], b[2], n.t); }
    }
    if (bestD < r.hw + r.feather) {
      const k = 1 - smoothstep(r.hw * 0.55, r.hw + r.feather, bestD);
      y = lerp(y, bestY, k);
    }
  }
  return y;
}

/* ---------------- 地形高程 ---------------- */
/** 断岭边境真实地形：北岭 18–44m、西支脊山口、东采石场阶梯、南铁路路堤/涵洞、引水渠低沟与桥下浅滩。 */
export function ridgeTerrain(x: number, z: number): number {
  // 1) 谷地与西高东低基底
  let y = 0.5 + 0.8 * smoothstep(-240, -120, x);
  y -= 0.25 * smoothstep(60, 100, z);
  y += 0.18 * Math.sin(x * 0.028 + 0.7) * Math.cos(z * 0.032 - 0.4);

  // 2) 北岭（主峰+次峰+鞍部）
  const north = ridgeSpineHeight(x, z, NORTH_RIDGE);
  if (north > 0) y += north;

  // 3) 西支脊（与北岭相接，向南伸到西镇与桥之间）
  const spur = ridgeSpineHeight(x, z, WEST_SPUR);
  if (spur > 0) y = Math.max(y, y * 0.35 + spur * 0.96);

  // 4) 东岸高台 + 采石场阶梯开挖
  y += 6.6 * smoothstep(82, 128, x);
  {
    const qd = Math.hypot(x - RIDGE_QUARRY.x, z - RIDGE_QUARRY.z);
    if (qd < 74) {
      let qy = 7.8;
      qy = lerp(qy, 5.65, 1 - smoothstep(46, 50, qd));
      qy = lerp(qy, 3.15, 1 - smoothstep(34, 38, qd));
      qy = lerp(qy, 0.05, 1 - smoothstep(22, 26, qd));
      qy = lerp(qy, -3.75, 1 - smoothstep(9, 13, qd));
      const rimK = 1 - smoothstep(56, 74, qd);
      y = lerp(y, qy, rimK);
    }
  }

  // 5) 南侧低地与抬高铁路路基（x∈[24,238]，x=52 处留涵洞槽）
  {
    const rz = Math.abs(z - railZ(x));
    if (x >= RIDGE_RAIL.startX) {
      const cut = 1 - smoothstep(2.5, 3.4, Math.abs(x - RIDGE_RAIL.culvertX));
      const emb = 4.3 * (1 - smoothstep(2.8, 9.6, rz)) * (1 - cut);
      y += emb;
    }
  }

  // 6) 引水渠下切：中央水槽 -2.25，两侧 -0.3 干检修台，外坡 6.2→11.5 回到原地形
  const cd = canalDist(x, z);
  if (cd < CANAL_EDGE) {
    const bankK = 1 - smoothstep(6.0, CANAL_EDGE, cd);
    let v = lerp(y, CANAL_SHELF_Y, bankK);
    const bedK = 1 - smoothstep(2.15, 2.95, cd);
    v = lerp(v, CANAL_BED_Y, bedK);
    // 桥下 z=0 附近浅滩：把中央水槽抬到 -0.42，可从西检修台直接走到东检修台再上对岸
    const fordK = (1 - smoothstep(1.5, 2.8, Math.abs(z))) * (1 - smoothstep(5.2, 6.4, cd));
    v = lerp(v, -0.42, fordK);
    y = v;
  }

  // 7) 村镇/站点/基地台地（整平）
  for (const p of RIDGE_PADS) {
    const dx = Math.max(0, Math.abs(x - p.x) - p.hw);
    const dz = Math.max(0, Math.abs(z - p.z) - p.hd);
    const d = Math.hypot(dx, dz);
    if (d < p.feather) {
      const k = 1 - smoothstep(0, p.feather, d);
      y = lerp(y, p.y, k);
    }
  }

  // 8) 主干道走廊：贴地/开挖路槽（桥面/桥腹/两侧沟口不压平河床）
  {
    const nn = nearestOnPolyline(x, z, MAIN_ROAD_BLEND_PTS);
    const bridgeSkip = (Math.abs(x) < 12.6 && Math.abs(z) < 7.6) || (cd < CANAL_EDGE + 0.8 && Math.abs(x) < 18);
    const k = 1 - smoothstep(4.6, 10.8, nn.d);
    if (k > 0 && !bridgeSkip) y = lerp(y, mainRoadY(x), k);
  }
  // 9) 山口侧沟/桥下低沟/盘山支路通道（在主干道之后，保证低沟与 B 坡道不会被主路压平）
  y = applyRamps(x, z, y);
  return y;
}

function nearestOnPolyline(px: number, pz: number, pts: [number, number][]): { d: number; t: number; seg: number } {
  let best = { d: Infinity, t: 0, seg: 0 };
  for (let i = 0; i < pts.length - 1; i++) {
    const n = segNearest(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
    if (n.d < best.d) best = { d: n.d, t: n.t, seg: i };
  }
  return best;
}
export function ridgeGround(x: number, z: number): number {
  return ridgeTerrain(x, z);
}
export const RIDGE_CULVERT = (() => {
  const z = railZ(RIDGE_RAIL.culvertX);
  const deckY = Math.round((ridgeTerrain(46, railZ(46)) + 0.02) * 100) / 100;
  return { x: RIDGE_RAIL.culvertX, z, halfW: 4.0, halfL: 5.2, deckY };
})();
const footN = (() => {
  const z = -48, x = canalCenterX(z);
  const deckY = Math.round((Math.max(ridgeTerrain(x - 11, z), ridgeTerrain(x + 11, z)) + 0.25) * 100) / 100;
  return { name: '北检修木栈桥', x, z, halfW: 11.5, halfL: 1.7, ramp: 0, deckY, kind: 'foot' as const };
})();
const footS = (() => {
  const z = 48, x = canalCenterX(z);
  const deckY = Math.round((Math.max(ridgeTerrain(x - 11, z), ridgeTerrain(x + 11, z)) + 0.25) * 100) / 100;
  return { name: '南农桥', x, z, halfW: 11.5, halfL: 1.7, ramp: 0, deckY, kind: 'foot' as const };
})();
export const RIDGE_MAIN_BRIDGE = { name: 'C 红栏公路桥', x: 0, z: 0, halfW: 15, halfL: 4.6, ramp: 0, deckY: 6.0, slabThickness: 0.65, kind: 'double' as const };
export const RIDGE_BRIDGES = [RIDGE_MAIN_BRIDGE, footN, footS];
export const RIDGE_FORDS = [{ x: 0, z: 0, halfW: 2.6, bedY: -0.42 }];
export function ridgeBridgeSurface(x: number, z: number): number | null {
  for (const b of RIDGE_BRIDGES) {
    if (Math.abs(x - b.x) <= b.halfW && Math.abs(z - b.z) <= b.halfL) return b.deckY;
  }
  return null;
}

/* ---------------- 五旗与基地 ---------------- */
const ptY = (x: number, z: number) => Math.round(ridgeTerrain(x, z) * 10) / 10;
export const RIDGE_POINTS: RidgePoint[] = [
  { id: 'A', name: 'A 西镇街心', desc: '西岸村镇主街与南广场', x: -148, y: ptY(-148, 31), z: 31, levelY: ptY(-148, 31), levelTol: 3.0 },
  { id: 'B', name: 'B 北岭泵站', desc: '北岭肩台泵站', x: -52, y: ptY(-52, -82), z: -82, levelY: ptY(-52, -82), levelTol: 3.0 },
  { id: 'C', name: 'C 桥头值守院', desc: '西桥头院（正面/侧沟两向进入）', x: -24, y: ptY(-24, -8), z: -8, levelY: ptY(-24, -8), levelTol: 2.4 },
  { id: 'D', name: 'D 南岸货场', desc: '铁路路堤北侧货场', x: 45, y: ptY(45, 83), z: 83, levelY: ptY(45, 83), levelTol: 3.0 },
  { id: 'E', name: 'E 东岸采石料场', desc: '采石场上层料台', x: 150, y: ptY(150, -24), z: -24, levelY: ptY(150, -24), levelTol: 3.2 },
];
export const RIDGE_HOME_BASE = { W: { x: -226, z: 35 }, E: { x: 230, z: -35 } };
export function ridgePlayerSpawn(team: Team): { x: number; z: number; yaw: number } {
  const hb = team === BLUE ? RIDGE_HOME_BASE.W : RIDGE_HOME_BASE.E;
  // 蓝：西镇西口主街正中朝东；红：东料场外主路朝西。交换出生时仍朝本方最近出口。
  if (hb.x < 0) return { x: -192, z: 35, yaw: -1.39 };
  return { x: 196, z: -32, yaw: Math.PI / 2 };
}
export const RIDGE_VANGUARD = [
  { x: -127, z: 19 }, // 蓝先锋：西镇东口主路
  { x: 125, z: -16 }, // 红先锋：料场西侧主路
];
export const RIDGE_INITIAL_CONTROL = [1, 0, 0, 0, -1];
export const RIDGE_TOWER = { x: -185, z: 9, baseY: ptY(-185, 9), height: 19.5, antenna: 3.2 };

/* ---------------- 导航图（WOBBLE-004：西侧三路、东侧集结/反绕、D 货场转场） ---------------- */
const RIDGE_NAV_DEF: [string, number, number][] = [
  ['W_base', -226, 35], ['W_gate', -210, 35], ['W_ent', -197, 35],
  ['town_w', -186, 34], ['town_sw', -178, 33], ['town_mid', -164, 30], ['town_ce', -152, 28.5],
  ['A', -148, 31], ['town_c2', -142, 27], ['town_e1', -132, 25], ['town_e2', -123, 18],
  ['pass_w', -116, 10], ['pass_cut', -107, 0], ['pass_e', -93, -10],
  ['rd_w1', -76, -14], ['high_foot', -73, -27], ['high_switch', -66, -37], ['rd_w2', -55, -15],
  // 正面：rd_w2→反斜坡肩→前沿胸墙/岩体→C_out→C（短，暴露于桥面）
  ['front_berm', -47, -11.5], ['rd_w3', -40, -9], ['front_trench', -35.5, -5.5], ['C_out', -30, -7],
  ['C', -24, -8], ['C_bridge_w', -15, -1], ['C_mid', 0, 0], ['C_bridge_e', 15, 1],
  // 东岸集结台（4.6m）与东院、D 货场北向转场路
  ['C_yard_e', 25, 6], ['east_stage', 41, 17], ['east_service_2', 47, 31], ['east_service_1', 50, 50],
  ['rd_e1', 40, 7.5], ['rd_e2', 58, 6], ['rd_e3', 78, 0], ['rd_e4', 98, -7],
  ['rd_e5', 118, -14], ['E_w', 136, -20], ['E', 150, -24], ['E_e', 172, -28],
  ['E_base_w', 206, -33], ['E_base', 230, -35],
  // 北巷/屋内/后院
  ['N_alley_w', -188, 16], ['N1_n', -178, 16], ['N2_n', -168, 8], ['N2_e', -157.2, 23],
  ['N_alley_1', -156, 9], ['N3_n', -150, 8], ['N4_n', -136, 9], ['N5_n', -124, 3.5], ['n_exit', -114, 7],
  // 南巷 / S1 穿屋
  ['S_alley_w', -186, 56], ['S1_back', -174, 54], ['S1_in', -174, 45], ['S1_front', -174, 39.5],
  ['S2_s', -158, 50], ['S3_s', -143, 49], ['S_alley_e', -122, 52], ['alley_gap', -150, 38], ['south_lane', -148, 52],
  ['Shop_front', -118, 24], ['Shop_in', -118, 33], ['Shop_back', -118, 41],
  // 北线 B 与 WOBBLE-004 高路：B_s→high_bend→...→high_gate→C
  ['n_toB_1', -164, -6], ['n_toB_2', -152, -24], ['n_toB_3', -134, -42], ['n_toB_4', -112, -58],
  ['n_toB_5', -88, -68], ['n_toB_6', -68, -77], ['B_w_gate', -62, -82], ['B', -52, -82],
  ['B_s', -48, -64], ['high_bend', -55, -44], ['high_shoulder', -52, -34], ['high_obs', -47, -28],
  ['high_cut', -40, -21], ['high_gate', -32, -16],
  ['B_e', -34, -88], ['n_sad1', -16, -97], ['n_sad2', 6, -102], ['n_e1', 28, -94], ['n_e2', 50, -82],
  ['n_e3', 74, -68], ['n_e4', 98, -58], ['n_e5', 120, -48], ['n_e6', 140, -36], ['E_n', 150, -36],
  // 南线 & 铁路涵洞
  ['south_w0', -148, 52], ['south_w1', -138, 59], ['south_w2', -116, 66], ['south_w3', -88, 68],
  ['south_w4', -60, 62], ['south_w5', -36, 54], ['sb_w', -5, 48], ['sb_mid', 9.1, 48], ['sb_e', 23, 48],
  ['D_nw', 34, 62], ['D_w', 30, 68], ['D', 45, 82], ['D_n', 46, 68], ['D_e', 68, 80], ['D_s', 50, 95],
  ['cul_n', 52, 101], ['cul', 52, RIDGE_CULVERT.z], ['cul_s', 52, 124], ['south_flank', 61, 140],
  ['south_flank_e', 86, 136], ['south_flank2', 102, 120], ['D_seast', 82, 96],
  // 西侧低沟（WOBBLE-004：rd_w2 南侧冲沟→低地遮蔽段→桥西侧坡道/浅滩分叉）
  ['low_entry', -57, -9], ['low_descent', -54, -1], ['low_floor_w', -47, 6], ['low_bend_w', -38, 11],
  ['low_bend', -28, 13], ['low_bend_e', -20, 11], ['low_ascent', -17.2, 7], ['bridge_side_w', -16.2, 2.2],
  ['low_ford', -12.5, 6.5], ['ford_w', -3.6, 0], ['ford_e', 3.6, 0],
  ['ditch_e', 5, 7], ['ditch_ramp_e', 15, 11], ['ditch_e_top', 28, 13],
];
const RIDGE_NAV_EDGE_LABELS: [string, string][] = [
  // 西基地/主街/山口/正面/桥链与主路东链
  ['W_base', 'W_gate'], ['W_gate', 'W_ent'], ['W_ent', 'town_w'], ['town_w', 'town_sw'], ['town_sw', 'town_mid'],
  ['town_mid', 'town_ce'], ['town_ce', 'A'], ['A', 'town_c2'], ['town_ce', 'town_c2'], ['town_c2', 'town_e1'],
  ['town_e1', 'town_e2'], ['town_e2', 'pass_w'], ['pass_w', 'pass_cut'], ['pass_cut', 'pass_e'],
  ['pass_e', 'rd_w1'], ['rd_w1', 'high_foot'], ['high_foot', 'high_switch'], ['high_switch', 'high_bend'],
  ['rd_w1', 'rd_w2'], ['rd_w2', 'front_berm'], ['front_berm', 'rd_w3'],
  ['rd_w3', 'front_trench'], ['front_trench', 'C_out'], ['C_out', 'C'],
  ['C', 'C_bridge_w'], ['C_bridge_w', 'C_mid'], ['C_mid', 'C_bridge_e'],
  ['C_bridge_e', 'C_yard_e'], ['C_yard_e', 'rd_e1'], ['rd_e1', 'rd_e2'], ['rd_e2', 'rd_e3'],
  ['rd_e3', 'rd_e4'], ['rd_e4', 'rd_e5'], ['rd_e5', 'E_w'], ['E_w', 'E'], ['E', 'E_e'],
  ['E_e', 'E_base_w'], ['E_base_w', 'E_base'],
  // 东岸集结台与转场/反绕支线
  ['rd_e1', 'east_stage'], ['east_stage', 'C_yard_e'], ['east_stage', 'ditch_e_top'],
  ['D_n', 'east_service_1'], ['east_service_1', 'east_service_2'], ['east_service_2', 'east_stage'],
  // 北巷
  ['town_w', 'N_alley_w'], ['N_alley_w', 'N1_n'], ['N1_n', 'N2_n'], ['N2_n', 'N_alley_1'], ['town_mid', 'N2_e'], ['N2_e', 'N_alley_1'], ['N_alley_1', 'N3_n'],
  ['N3_n', 'N4_n'], ['N4_n', 'N5_n'], ['N5_n', 'n_exit'], ['n_exit', 'pass_w'], ['n_exit', 'town_e2'],
  // 南巷 & S1 穿屋 & 修车棚
  ['town_sw', 'S1_front'], ['S1_front', 'S1_in'], ['S1_in', 'S1_back'], ['S1_back', 'S_alley_w'],
  ['S_alley_w', 'S2_s'], ['S2_s', 'south_lane'], ['south_lane', 'S3_s'], ['S3_s', 'S_alley_e'],
  ['south_lane', 'alley_gap'], ['alley_gap', 'town_ce'], ['town_e1', 'Shop_front'], ['town_e2', 'Shop_front'], ['Shop_back', 'south_w0'],
  ['Shop_front', 'Shop_in'], ['Shop_back', 'S_alley_e'], ['S_alley_e', 'S3_s'],
  ['S_alley_e', 'south_w0'],
  // 北线 B 与高路 C_north（独立于低沟/西主路）
  ['N_alley_1', 'n_toB_1'], ['n_toB_1', 'n_toB_2'], ['n_toB_2', 'n_toB_3'], ['n_toB_3', 'n_toB_4'],
  ['n_toB_4', 'n_toB_5'], ['n_toB_5', 'n_toB_6'], ['n_toB_6', 'B_w_gate'], ['B_w_gate', 'B'],
  ['B', 'B_s'], ['B_s', 'high_bend'], ['high_bend', 'high_shoulder'], ['high_shoulder', 'high_obs'],
  ['high_obs', 'high_cut'], ['high_cut', 'high_gate'], ['high_gate', 'C'],
  ['B', 'B_e'], ['B_e', 'n_sad1'], ['n_sad1', 'n_sad2'], ['n_sad2', 'n_e1'], ['n_e1', 'n_e2'],
  ['n_e2', 'n_e3'], ['n_e3', 'n_e4'], ['n_e4', 'n_e5'], ['n_e5', 'n_e6'], ['n_e6', 'E_n'], ['E_n', 'E'],
  // 南线/南农桥/D
  ['alley_gap', 'south_w0'], ['south_w0', 'south_w1'], ['south_w1', 'south_w2'], ['south_w2', 'south_w3'],
  ['south_w3', 'south_w4'], ['south_w4', 'south_w5'], ['south_w5', 'sb_w'], ['sb_w', 'sb_mid'],
  ['sb_mid', 'sb_e'], ['sb_e', 'D_nw'], ['D_nw', 'D_w'], ['D_nw', 'D_n'], ['D_w', 'D'], ['D_n', 'D'],
  ['D', 'D_e'], ['D', 'D_s'], ['D_s', 'cul_n'], ['cul_n', 'cul'], ['cul', 'cul_s'], ['cul_s', 'south_flank'],
  ['south_flank', 'south_flank_e'], ['south_flank_e', 'south_flank2'], ['south_flank2', 'D_seast'],
  ['D_seast', 'D_e'], ['D_e', 'D'], ['D', 'D_nw'], ['D', 'D_w'],
  // WOBBLE-004 西侧低沟：rd_w2 分兵→沟底遮蔽→桥西坡道/浅滩分叉
  ['rd_w2', 'low_entry'], ['low_entry', 'low_descent'], ['low_descent', 'low_floor_w'],
  ['low_floor_w', 'low_bend_w'], ['low_bend_w', 'low_bend'], ['low_bend', 'low_bend_e'],
  ['low_bend_e', 'low_ascent'], ['low_ascent', 'bridge_side_w'], ['bridge_side_w', 'C'], ['bridge_side_w', 'C_bridge_w'],
  ['low_bend_e', 'low_ford'], ['low_ford', 'ford_w'], ['ford_w', 'ford_e'], ['ford_e', 'ditch_e'],
  ['ditch_e', 'ditch_ramp_e'], ['ditch_ramp_e', 'ditch_e_top'],
];
/** WOBBLE-004：C 点按阵营实际基地方向的路线候选（胜率/拥堵/伤情评分后选一条）。 */
export interface RidgeApproachSpec {
  key: string; label: string; kind: 'front' | 'low' | 'high' | 'flank' | 'transfer';
  entryName: string; side: 'west' | 'east'; requiresEastRear?: boolean; risk: number;
}
export const RIDGE_C_APPROACH_SPECS: RidgeApproachSpec[] = [
  // 西基地阵营：正面反斜坡 / 冲沟低路 / B 山肩高路 / D 货场东岸转场（仅已在东岸南段）
  { key: 'c_front', label: '反斜坡正面', kind: 'front', entryName: 'front_trench', side: 'west', risk: 0.9 },
  { key: 'c_low', label: '冲沟低路', kind: 'low', entryName: 'bridge_side_w', side: 'west', risk: 0.15 },
  { key: 'c_high', label: 'B 山肩高路', kind: 'high', entryName: 'high_gate', side: 'west', risk: 0.45 },
  { key: 'c_d_transfer', label: 'D 货场东岸转场', kind: 'transfer', entryName: 'east_stage', side: 'west', requiresEastRear: true, risk: 0.2 },
  // 东基地阵营：桥东直攻 / 东沟浅滩反绕 / 东岸集结台侧翼 / D 货场转场
  { key: 'c_e_direct', label: '桥东直攻', kind: 'front', entryName: 'C_yard_e', side: 'east', risk: 0.8 },
  { key: 'c_e_ford', label: '东沟浅滩反绕', kind: 'low', entryName: 'ditch_e_top', side: 'east', risk: 0.2 },
  { key: 'c_e_stage', label: '东岸集结台侧翼', kind: 'flank', entryName: 'east_stage', side: 'east', risk: 0.3 },
  { key: 'c_e_d_transfer', label: 'D 货场转场', kind: 'transfer', entryName: 'east_service_1', side: 'east', requiresEastRear: true, risk: 0.2 },
];
const NODES = RIDGE_NAV_DEF.map(([, x, z]) => ({ x, z }));
const NODE_ID: Record<string, number> = {};
RIDGE_NAV_DEF.forEach(([n], i) => { NODE_ID[n] = i; });
const EDGES: [number, number][] = RIDGE_NAV_EDGE_LABELS.map(([a, b]) => [NODE_ID[a], NODE_ID[b]]);
const idList = (labels: string[]) => labels.map((l) => NODE_ID[l]);
const DECK_NODES = new Set(['C_bridge_w', 'C_mid', 'C_bridge_e', 'sb_w', 'sb_mid', 'sb_e']);
const DECK_NODE_SET = new Set(idList([...DECK_NODES]));

export const RIDGE_NAV_DEFS = RIDGE_NAV_DEF;
export const RIDGE_POINT_NODE = idList(['A', 'B', 'C', 'D', 'E']);
export const RIDGE_ENTRY_LANES: number[][][] = [
  // A 西镇：北巷 / 主街西口 / 镇东口与南巷
  [idList(['N1_n', 'N_alley_1', 'N3_n']), idList(['A', 'town_ce', 'town_c2']), idList(['town_e1', 'Shop_front', 'S3_s'])],
  // B 泵站：北线盘山路 / 鞍部东侧 / B 南坡（高路起点）
  [idList(['B_w_gate', 'n_toB_6']), idList(['B_e', 'n_sad1']), idList(['B_s'])],
  // C 桥头院：正面反斜坡 / 桥西侧坡与东岸集结台 / 冲沟低路与东沟浅滩（阵营方向由 RIDGE_C_APPROACH_SPECS 细分）
  [idList(['front_trench', 'front_berm']), idList(['bridge_side_w', 'east_stage', 'C_yard_e']), idList(['low_bend_e', 'low_ford', 'ditch_e_top'])],
  // D 南货场：南农桥 / 西北场口 / 铁路涵洞
  [idList(['D_nw', 'sb_e']), idList(['D_w', 'D_n', 'D_e']), idList(['D_s', 'cul_n', 'cul_s'])],
  // E 采石料场：西主路 / 北线山口 / 东入口
  [idList(['E_w', 'rd_e5']), idList(['E_n', 'n_e6', 'n_e5']), idList(['E_e', 'E_base_w'])],
];
export const RIDGE_POINT_ENTRY = RIDGE_ENTRY_LANES.map((ls) => [...new Set(ls.flat())]);
export function ridgeNavEdgeList(): { a: string; b: string; ax: number; az: number; bx: number; bz: number }[] {
  return EDGES.map(([ia, ib]) => ({ a: RIDGE_NAV_DEF[ia][0], b: RIDGE_NAV_DEF[ib][0], ax: NODES[ia].x, az: NODES[ia].z, bx: NODES[ib].x, bz: NODES[ib].z }));
}
export function ridgeNavNodeList(): { name: string; x: number; z: number }[] {
  return RIDGE_NAV_DEF.map(([name, x, z]) => ({ name, x, z }));
}
export function ridgeNavIndex(name: string): number { return NODE_ID[name] ?? -1; }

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
function findPathLegal(from: number, to: number, avoid?: Set<string>, forbidNode = -1, banDeck = false): number[] | null {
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
      if (v < 0 || used[v] || v === forbidNode) continue;
      // WOBBLE-005A：桥下（低沟/浅滩）单位寻路禁走桥面节点，避免同 xz 投影被吸到上层桥面
      if (banDeck && DECK_NODE_SET.has(v)) continue;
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
function nearestReachable(x: number, z: number, to: number, avoid?: Set<string>, forbidNode = -1, banDeck = false): number {
  const order = NODES.map((n, i) => ({ i, d: Math.hypot(n.x - x, n.z - z) })).sort((a, b) => a.d - b.d);
  for (const o of order) {
    if (o.d > 110) break;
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
  const deckHere = ridgeBridgeSurface(x, z);
  // refY 为当前单位脚底真实高度：只有确实在桥板下层（浅滩/桥下低沟）才禁走桥面节点；桥上或普通地面不受影响。
  // 另外低沟/桥侧入口（东沟浅滩 ditch_e_top、西桥侧 bridge_side_w）整条路由强制走地面层，避免贴近桥头时被最近桥面节点吸上桥。
  const entryName = entry !== undefined ? (RIDGE_NAV_DEF[entry]?.[0] ?? '') : '';
  const forceGroundEntry = entryName === 'ditch_e_top' || entryName === 'bridge_side_w';
  const banDeck = forceGroundEntry || (deckHere !== null && refY !== undefined && refY < deckHere - 1.5);
  if (entry !== undefined && entry !== dest) {
    const destN = NODES[dest];
    const entryN = NODES[entry];
    const unitDistC = Math.hypot(x - destN.x, z - destN.z);
    const entryDistC = Math.hypot(entryN.x - destN.x, entryN.z - destN.z);
    // WOBBLE-004A：单位已经越过入口/贴近 C（比入口更靠近旗点）时直接回 C，禁止先折返到入口再回来
    // （桥东/桥西过桥后若重算路径会出现在 C_yard_e↔桥面之间来回踱步、始终不进圈）。
    if (unitDistC < entryDistC - 2 || unitDistC < 26) {
      const fDirect = nearestReachable(x, z, dest, avoid, -1, banDeck);
      if (fDirect >= 0) {
        const pDirect = findPathLegal(fDirect, dest, avoid, -1, banDeck);
        if (pDirect) return toPts(pDirect);
      }
    }
    // WOBBLE-004：先到“阵营入口节点”的腿禁止经过目标旗点节点，避免路径穿过 C 再折返/被截断。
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
  const nodes = findPathLegal(from, dest, avoid, -1, banDeck);
  return nodes ? toPts(nodes) : [];
}
export function ridgeMudSlow(x: number, z: number): number {
  const cd = canalDist(x, z);
  const k = 1 - smoothstep(3.0, 6.8, cd);
  const rail = Math.abs(z - railZ(x)) < 2.2 && x > RIDGE_RAIL.startX ? 0.92 : 1;
  return Math.min(lerp(1, 0.84, k), rail);
}

/* ---------------- 建 World ---------------- */
interface Inst { kind: 'box' | 'cyl' | 'cone' | 'prism'; x: number; y: number; z: number; sx: number; sy: number; sz: number; color: number; rotY?: number; rotX?: number; rotZ?: number; shadow?: boolean; }
type NavInvalid = { edge: string; reason: string };
export type GroundAuditCategory = 'foundation' | 'buried-rock' | 'effective-cover' | 'prop' | 'vegetation' | 'structure' | 'explosive';

export interface GroundAuditRec {
  id: string; kind: string; x: number; z: number;
  category: GroundAuditCategory;
  baseY: number; minGround: number; centerGround: number; maxGround: number;
  /** 底面相对占地最低地面的离地差（正值=最低角悬空，负值=埋入地面） */
  gap: number;
  /** 底面相对中心地面的离地差 */
  centerGap: number;
  /** 有明确碰撞顶面的掩体/道具：顶面高程与相对中心/最高地面的露高 */
  topY?: number;
  topVsCenter?: number;
  topVsMax?: number;
}

export interface SandbagAuditRec {
  id: string; x: number; z: number; alongX: boolean; length: number; depth: number;
  baseY: number; topY: number;
  centerGround: number;
  /** baseY + 0.85 - ground(中心)，Codex R2 指定的运行时埋地判据 */
  formulaExposure: number;
  centerTopExposure: number;
  endAGround: number; endATopExposure: number;
  endBGround: number; endBTopExposure: number;
  minExposure: number;
  status: 'ok' | 'low-exposure' | 'buried-center' | 'buried-end';
}

export interface CoverPointAudit {
  candidatesLow: number; candidatesHigh: number;
  acceptedLow: number; acceptedHigh: number;
  /** R2.1：低掩体按真实头/胸/站起反击拆分；头部安全才计安全蹲藏，其余仅身体部分遮挡作为次选 */
  acceptedLowSafe: number;
  acceptedLowPartial: number;
  rejectedLowNoCounter: number;
  rejectedLowExposed: number;
  /** 兼容旧字段名：语义为 R2.1 的无头部保护/无站起反击 */
  rejectedLowNoCrouchBlock: number; rejectedLowNoStandPeek: number;
  rejectedHighNoStandBlock: number; rejectedHighNoSidePeek: number;
  rejectedSpatial: number;
  /** R2.1 评价口径与共享参照 */
  refs: typeof BODY_REF;
  note: string;
}

const w3SignTextureCache = new Map<string, THREE.CanvasTexture>();

function getW3SignTexture(title: string, subtitle: string, bg: number, ink: number): THREE.CanvasTexture {
  const key = `${title}|${subtitle}|${bg}|${ink}`;
  const cached = w3SignTextureCache.get(key);
  if (cached) return cached;
  const canvas = document.createElement('canvas');
  canvas.width = 768;
  canvas.height = subtitle ? 256 : 192;
  const ctx = canvas.getContext('2d')!;
  const bgHex = `#${bg.toString(16).padStart(6, '0')}`;
  const inkHex = `#${ink.toString(16).padStart(6, '0')}`;
  ctx.fillStyle = bgHex;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  // 旧木板/油漆深浅变化：程序化、无外部资源。
  ctx.fillStyle = 'rgba(70,48,30,0.10)';
  for (let i = 0; i < 18; i++) ctx.fillRect((i * 97) % 768, (i * 43) % canvas.height, 120 + (i % 5) * 34, 3);
  ctx.strokeStyle = 'rgba(61,48,36,0.72)';
  ctx.lineWidth = 14;
  ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
  ctx.fillStyle = inkHex;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `900 ${subtitle ? 82 : 92}px "Microsoft YaHei", "PingFang SC", sans-serif`;
  ctx.fillText(title, canvas.width / 2, subtitle ? 102 : canvas.height / 2 + 4, 690);
  if (subtitle) {
    ctx.font = `700 38px "Microsoft YaHei", "PingFang SC", sans-serif`;
    ctx.globalAlpha = 0.78;
    ctx.fillText(subtitle, canvas.width / 2, 184, 690);
    ctx.globalAlpha = 1;
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  w3SignTextureCache.set(key, tex);
  return tex;
}

export class RidgeWorld {
  scene: THREE.Scene;
  colliders: Collider[] = [];
  rayExtra: Collider[] = [];
  mapRects: MapRect[] = [];
  coverPoints: CoverPoint[] = [];
  explosives: ExplosiveDef[] = [];
  groundAudit: GroundAuditRec[] = [];
  sandbagAudit: SandbagAuditRec[] = [];
  coverPointAudit: CoverPointAudit = {
    candidatesLow: 0, candidatesHigh: 0, acceptedLow: 0, acceptedHigh: 0,
    acceptedLowSafe: 0, acceptedLowPartial: 0, rejectedLowNoCounter: 0, rejectedLowExposed: 0,
    rejectedLowNoCrouchBlock: 0, rejectedLowNoStandPeek: 0,
    rejectedHighNoStandBlock: 0, rejectedHighNoSidePeek: 0, rejectedSpatial: 0,
    refs: BODY_REF,
    note: 'R2.1 统一身体参照：敌方枪口(stand 1.58/crouch 1.12) → 蹲姿头心1.12/躯干顶1.05/胸口0.80；站起反击由本方站姿枪口1.58 → 对手实际胸口；全部按真实姿态、落脚点与地形。',
  };
  private auditSeq: Record<string, number> = {};
  /** 非地形表面（如修车棚台面）的临时审计基准；null 表示按真实地形 */
  private auditSurfaceY: number | null = null;
  private insts: Inst[] = [];
  private cloudDefs: { x: number; y: number; z: number; speed: number }[] = [];
  private cloudMesh: THREE.InstancedMesh | null = null;
  private pointVisuals: { pole: THREE.Mesh; flag: THREE.Mesh; ring: THREE.Mesh; flagMat: THREE.MeshLambertMaterial; ringMat: THREE.MeshBasicMaterial }[] = [];
  private cloudsHidden = false;
  private navInvalid: NavInvalid[] = [];
  private treeCount = 0;
  private rockCount = 0;
  /** R2.1：岩石布点指纹（当前断岭岩石为固定布点；仍用于六种子双跑核对地图创建一致） */
  private rockSignature = '';
  private staticTris = 0;
  private houseCount = 0;
  private enterableCount = 0;

  constructor(scene: THREE.Scene) {
    this.scene = scene;
    this.validateNav();
    this.buildTerrainMesh();
    this.buildSkyDome();
    this.buildBackdrop();
    this.buildCanal();
    this.buildRail();
    this.buildRoads();
    this.buildRoadWear();
    this.buildBridge();
    this.buildTownA();
    this.buildTownNarrative();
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

  /** 占地 3×3 采样（中心/四角/四边中点）的最终地形高程 */
  private footprintGroundStats(x: number, z: number, w: number, d: number, rot = 0): { min: number; max: number; center: number } {
    const c = Math.cos(rot), s = Math.sin(rot);
    const hw = w / 2, hd = d / 2;
    let min = Infinity, max = -Infinity;
    for (const u of [-1, 0, 1]) for (const v of [-1, 0, 1]) {
      const lx = u * hw, lz = v * hd;
      const px = x + lx * c + lz * s;
      const pz = z - lx * s + lz * c;
      const gy = ridgeTerrain(px, pz);
      if (gy < min) min = gy;
      if (gy > max) max = gy;
    }
    return { min, max, center: ridgeTerrain(x, z) };
  }
  groundMinAt(x: number, z: number, w: number, d: number, rot = 0): number {
    return this.footprintGroundStats(x, z, w, d, rot).min;
  }
  private auditCategory(kind: string): GroundAuditCategory {
    if (kind.startsWith('house-foundation') || kind.startsWith('shop-foundation') || kind === 'base-platform' || kind === 'd-platform' || kind === 'station-platform' || kind === 'door-step') return 'foundation';
    if (kind === 'rock') return 'buried-rock';
    if (kind === 'explosive') return 'explosive';
    if (kind === 'tree') return 'vegetation';
    if (kind === 'hut') return 'structure';
    if (['sandbag', 'wall', 'crate', 'container', 'railcar', 'pump-generator', 'pump-tank', 'pump-pipe', 'tower-leg', 'gantry-post', 'wall-pier', 'shed-post'].includes(kind)) return 'effective-cover';
    return 'prop';
  }
  private auditGround(kind: string, x: number, z: number, w: number, d: number, rot: number, baseY: number, topY?: number): string {
    const n = (this.auditSeq[kind] = (this.auditSeq[kind] ?? 0) + 1);
    const st = this.auditSurfaceY !== null
      ? { min: this.auditSurfaceY, max: this.auditSurfaceY, center: this.auditSurfaceY }
      : this.footprintGroundStats(x, z, w, d, rot);
    const id = `${kind}#${n}`;
    const rec: GroundAuditRec = {
      id, kind, category: this.auditCategory(kind),
      x: Math.round(x * 100) / 100, z: Math.round(z * 100) / 100,
      baseY: Math.round(baseY * 1000) / 1000,
      minGround: Math.round(st.min * 100) / 100, centerGround: Math.round(st.center * 100) / 100, maxGround: Math.round(st.max * 100) / 100,
      gap: Math.round((baseY - st.min) * 1000) / 1000,
      centerGap: Math.round((baseY - st.center) * 1000) / 1000,
    };
    if (topY !== undefined) {
      rec.topY = Math.round(topY * 1000) / 1000;
      rec.topVsCenter = Math.round((topY - st.center) * 1000) / 1000;
      rec.topVsMax = Math.round((topY - st.max) * 1000) / 1000;
    }
    this.groundAudit.push(rec);
    return id;
  }
  /** 仅记录不改变视觉/碰撞：用于修复前后悬空审计对比 */
  private auditBox(kind: string, x: number, z: number, baseY: number, w: number, d: number, rot = 0): void {
    this.auditGround(kind, x, z, w, d, rot, baseY);
  }

  private pushBox(x: number, z: number, yCenter: number, w: number, h: number, d: number, color: number, opts: { rotY?: number; collide?: boolean; cover?: 'high' | 'low'; shadow?: boolean; rect?: boolean; force?: boolean } = {}): void {
    this.insts.push({ kind: 'box', x, y: yCenter, z, sx: w, sy: h, sz: d, color, rotY: opts.rotY ?? 0, shadow: opts.shadow ?? true });
    if (opts.collide !== false) {
      const rot = opts.rotY ?? 0;
      const hw = Math.abs(Math.cos(rot)) * w / 2 + Math.abs(Math.sin(rot)) * d / 2;
      const hd = Math.abs(Math.sin(rot)) * w / 2 + Math.abs(Math.cos(rot)) * d / 2;
      this.colliders.push({ kind: 'box', minX: x - hw, maxX: x + hw, maxZ: z + hd, minZ: z - hd, x, z, r: Math.max(hw, hd), minY: yCenter - h / 2, maxY: yCenter + h / 2, cover: opts.cover });
      if (opts.rect !== false && Math.max(w, d) >= 3) this.mapRects.push({ minX: x - hw, maxX: x + hw, minZ: z - hd, maxZ: z + hd });
    }
  }
  private addBox(x: number, z: number, baseY: number, w: number, h: number, d: number, color: number, opts: { rotY?: number; collide?: boolean; cover?: 'high' | 'low'; shadow?: boolean; rect?: boolean } = {}): void {
    this.pushBox(x, z, baseY + h / 2, w, h, d, color, opts);
  }
  private addBoxBounds(minX: number, maxX: number, minZ: number, maxZ: number, minY: number, maxY: number, color: number, opts: { cover?: 'high' | 'low'; collide?: boolean; shadow?: boolean } = {}): void {
    this.insts.push({ kind: 'box', x: (minX + maxX) / 2, y: (minY + maxY) / 2, z: (minZ + maxZ) / 2, sx: maxX - minX, sy: maxY - minY, sz: maxZ - minZ, color, shadow: opts.shadow ?? true });
    if (opts.collide !== false) {
      this.colliders.push({ kind: 'box', minX, maxX, minZ, maxZ, x: (minX + maxX) / 2, z: (minZ + maxZ) / 2, r: Math.max((maxX - minX) / 2, (maxZ - minZ) / 2), minY, maxY, cover: opts.cover });
    }
  }
  private addCyl(x: number, z: number, baseY: number, r: number, h: number, color: number, opts: { collide?: boolean; cover?: 'high' | 'low' } = {}): void {
    this.insts.push({ kind: 'cyl', x, y: baseY + h / 2, z, sx: r * 2, sy: h, sz: r * 2, color });
    if (opts.collide !== false) this.colliders.push({ kind: 'cyl', x, z, r, minX: x - r, maxX: x + r, minZ: z - r, maxZ: z + r, minY: baseY, maxY: baseY + h, cover: opts.cover });
  }
  private addCone(x: number, z: number, baseY: number, r: number, h: number, color: number): void {
    this.insts.push({ kind: 'cone', x, y: baseY + h / 2, z, sx: r * 2, sy: h, sz: r * 2, color });
  }
  /** 按占地最低地面落底（可指定额外下沉量），保证任何一角都不悬空；返回实际底面高程 */
  private groundBox(kind: string, x: number, z: number, w: number, h: number, d: number, color: number, opts: { rotY?: number; collide?: boolean; cover?: 'high' | 'low'; shadow?: boolean; rect?: boolean } = {}, sink = 0.04): number {
    const rot = opts.rotY ?? 0;
    const base = this.groundMinAt(x, z, w, d, rot) - sink;
    this.auditGround(kind, x, z, w, d, rot, base, base + h);
    this.addBox(x, z, base, w, h, d, color, opts);
    return base;
  }
  /** 落地圆柱；plinth=true 时先加一圈落地混凝土基座，防止斜坡大型罐体悬空 */
  private groundCyl(kind: string, x: number, z: number, r: number, h: number, color: number, opts: { collide?: boolean; cover?: 'high' | 'low' } = {}, plinth = false): number {
    if (plinth) {
      const pr = r + 0.28;
      const base = this.groundMinAt(x, z, pr * 2, pr * 2) - 0.05;
      this.auditGround(kind, x, z, pr * 2, pr * 2, 0, base, base + 0.26 + h);
      this.addCyl(x, z, base, pr, 0.32, 0x8f8878, { collide: false });
      this.addCyl(x, z, base + 0.26, r, h, color, opts);
      return base;
    }
    const base = this.groundMinAt(x, z, r * 2, r * 2) - 0.03;
    this.auditGround(kind, x, z, r * 2, r * 2, 0, base, base + h);
    this.addCyl(x, z, base, r, h, color, opts);
    return base;
  }

  /** 记录一段最终沙袋碰撞的中心/两端露高；以最终碰撞 minY/maxY 与真实地形为准 */
  private recordSandbagAudit(id: string, x: number, z: number, len: number, depth: number, alongX: boolean, fallbackBase: number, bagH: number): void {
    const col = this.colliders[this.colliders.length - 1];
    const baseY = col ? col.minY : fallbackBase;
    const topY = col ? col.maxY : fallbackBase + bagH;
    const g = (px: number, pz: number) => ridgeTerrain(px, pz);
    const ex = alongX ? len / 2 : 0, ez = alongX ? 0 : len / 2;
    const centerGround = g(x, z), endAGround = g(x + ex, z + ez), endBGround = g(x - ex, z - ez);
    const centerTop = topY - centerGround, endA = topY - endAGround, endB = topY - endBGround;
    const minExposure = Math.min(centerTop, endA, endB);
    const r3 = (v: number) => Math.round(v * 1000) / 1000;
    const status: SandbagAuditRec['status'] = centerTop <= 0.05 ? 'buried-center' : (endA <= 0.05 || endB <= 0.05) ? 'buried-end' : minExposure < 0.25 ? 'low-exposure' : 'ok';
    this.sandbagAudit.push({
      id, x: r3(x), z: r3(z), alongX, length: len, depth,
      baseY: r3(baseY), topY: r3(topY),
      centerGround: r3(centerGround),
      formulaExposure: r3(baseY + bagH - centerGround),
      centerTopExposure: r3(centerTop),
      endAGround: r3(endAGround), endATopExposure: r3(endA),
      endBGround: r3(endBGround), endBTopExposure: r3(endB),
      minExposure: r3(minExposure), status,
    });
  }

  private sandbag(x: number, z: number, y: number, len: number, alongX = true): void {
    const depth = 0.9, bagH = 0.85;
    const placeSeg = (sx: number, sz: number, segLen: number, initial: boolean, hintY: number) => {
      const gw = alongX ? segLen : depth, gd = alongX ? depth : segLen;
      const st = this.footprintGroundStats(sx, sz, gw, gd);
      const spread = st.max - st.min;
      const needSplit = (initial && spread > 0.55 && segLen > 1.8) || (spread > 0.78 && segLen > 0.36);
      if (needSplit) {
        const n = initial
          ? Math.max(2, Math.min(4, Math.ceil(spread / 0.42)))
          : 2;
        const childLen = segLen / n;
        for (let i = 0; i < n; i++) {
          const off = -segLen / 2 + childLen * (i + 0.5);
          placeSeg(alongX ? sx + off : sx, alongX ? sz : sz + off, childLen, false, hintY);
        }
        return;
      }
      const base = initial ? Math.min(hintY, st.min - 0.04) : st.min - 0.04;
      const id = this.auditGround('sandbag', sx, sz, gw, gd, 0, base, base + bagH);
      if (alongX) this.addBox(sx, sz, base, segLen, bagH, depth, COLORS.sandbag, { cover: 'low', rect: false });
      else this.addBox(sx, sz, base, depth, bagH, segLen, COLORS.sandbag, { cover: 'low', rect: false });
      this.recordSandbagAudit(id, sx, sz, segLen, depth, alongX, base, bagH);
    };
    placeSeg(x, z, len, true, y);
  }
  private crate(x: number, z: number, y: number, s = 1.2, color: number = COLORS.wood): void {
    const base = this.auditSurfaceY !== null ? Math.max(y, this.auditSurfaceY) : this.groundMinAt(x, z, s, s) - 0.03;
    this.auditGround('crate', x, z, s, s, 0, base, base + s);
    this.addBox(x, z, base, s, s, s, color, { cover: 'low', rect: false });
  }
  private container(x: number, z: number, y: number, color: number, rotY = 0): void {
    void y;
    const base = this.groundMinAt(x, z, 6.0, 2.4, rotY) - 0.04;
    this.auditGround('container', x, z, 6.0, 2.4, rotY, base, base + 2.5);
    this.addBox(x, z, base, 6.0, 2.5, 2.4, color, { rotY, cover: 'high', rect: true });
  }
  private wall(x: number, z: number, y: number, len: number, alongX: boolean, color: number = COLORS.concrete, h = 2.2, cover: 'high' | 'low' = 'high'): void {
    const thick = 0.55;
    const lx = alongX ? len : thick, lz = alongX ? thick : len;
    const st = this.footprintGroundStats(x, z, lx, lz);
    const spread = st.max - st.min;
    // 沿坡长墙拆分为阶梯段，每段按自身最低地面落地，避免一端悬空、一端整段埋没
    if (spread > 0.55 && len > 2.0) {
      const n = Math.max(2, Math.min(10, Math.max(Math.ceil(len / 1.6), Math.ceil(spread / 0.45))));
      const segLen = len / n;
      for (let i = 0; i < n; i++) {
        const off = -len / 2 + segLen * (i + 0.5);
        const sx = alongX ? x + off : x;
        const sz = alongX ? z : z + off;
        const gw = alongX ? segLen : thick, gd = alongX ? thick : segLen;
        const base = this.groundMinAt(sx, sz, gw, gd) - 0.10;
        this.auditGround('wall', sx, sz, gw, gd, 0, base, base + h + 0.10);
        const capCol = this.tintColor(color, 0.84);
        if (alongX) {
          this.addBox(sx, sz, base, segLen, h + 0.10, thick, color, { collide: true, rect: false, cover });
          this.addBox(sx, sz, base + h + 0.08, segLen + 0.06, 0.12, thick + 0.12, capCol, { collide: false, rect: false });
        } else {
          this.addBox(sx, sz, base, thick, h + 0.10, segLen, color, { collide: true, rect: false, cover });
          this.addBox(sx, sz, base + h + 0.08, thick + 0.12, 0.12, segLen + 0.06, capCol, { collide: false, rect: false });
        }
      }
      return;
    }
    const base = Math.min(y, st.min - 0.06);
    this.auditGround('wall', x, z, lx, lz, 0, base, base + h + 0.06);
    const capCol = this.tintColor(color, 0.84);
    if (alongX) {
      this.addBox(x, z, base, len, h + 0.06, thick, color, { collide: true, rect: false, cover });
      this.addBox(x, z, base + h + 0.04, len + 0.08, 0.12, thick + 0.12, capCol, { collide: false, rect: false });
    } else {
      this.addBox(x, z, base, thick, h + 0.06, len, color, { collide: true, rect: false, cover });
      this.addBox(x, z, base + h + 0.04, thick + 0.12, 0.12, len + 0.08, capCol, { collide: false, rect: false });
    }
  }
  private explosive(x: number, z: number, y: number, color: number = COLORS.red): void {
    const r = 0.45;
    const base = Math.min(y, this.groundMinAt(x, z, r * 2, r * 2) - 0.03);
    this.auditGround('explosive', x, z, r * 2, r * 2, 0, base, base + 1.15);
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 1.15, 10), new THREE.MeshLambertMaterial({ color }));
    mesh.position.set(x, base + 0.58, z);
    mesh.castShadow = true;
    this.scene.add(mesh);
    this.explosives.push({ x, z, y: base + 0.58, radius: 5.5, alive: true, mesh });
  }

  private edgeDeck(a: number, b: number): boolean {
    return DECK_NODES.has(RIDGE_NAV_DEF[a][0]) || DECK_NODES.has(RIDGE_NAV_DEF[b][0]);
  }
  private edgeY(a: number, b: number, x: number, z: number): number {
    if (this.edgeDeck(a, b)) {
      const d = ridgeBridgeSurface(x, z);
      if (d !== null) return d;
    }
    return ridgeGround(x, z);
  }
  private validateNav(): void {
    const valid = new Array<boolean>(EDGES.length).fill(true);
    const inv: NavInvalid[] = [];
    for (let i = 0; i < EDGES.length; i++) {
      const [a, b] = EDGES[i];
      const ax = NODES[a].x, az = NODES[a].z, bx = NODES[b].x, bz = NODES[b].z;
      const len = Math.hypot(bx - ax, bz - az);
      const steps = Math.max(2, Math.ceil(len / 0.8));
      let prevY = this.edgeY(a, b, ax, az);
      let reason = '';
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = lerp(ax, bx, t), z = lerp(az, bz, t);
        const y = this.edgeY(a, b, x, z);
        if (!ridgeInBounds(x, z, 0.8)) { reason = 'out@' + Math.round(x) + ',' + Math.round(z); break; }
        if (s > 0 && Math.abs(y - prevY) / (len / steps) > 2.4) { reason = 'steep@' + Math.round(x) + ',' + Math.round(z); break; }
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
    const nx = 192, nz = 124;
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0, nx, nz);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const col = new Float32Array(pos.count * 3);
    const c = new THREE.Color();
    const dryC = new THREE.Color(0x9a9567);
    const e = 2.0;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i), z = pos.getZ(i) + (z0 + z1) / 2;
      const y = ridgeTerrain(x, z);
      pos.setXYZ(i, x, y, z);
      const slope = Math.hypot(ridgeTerrain(x + e, z) - ridgeTerrain(x - e, z), ridgeTerrain(x, z + e) - ridgeTerrain(x, z - e)) / (2 * e);
      const cd = canalDist(x, z);
      const qd = Math.hypot(x - RIDGE_QUARRY.x, z - RIDGE_QUARRY.z);
      const rz = Math.abs(z - railZ(x));
      const passCut = x > -127 && x < -86 && z > -35 && z < 35;
      const cApproach = x > -51 && x < -8 && z > -23 && z < 9;
      const strata = 0.5 + 0.5 * Math.sin(y * 1.38 + x * 0.052 - z * 0.027 + Math.sin(z * 0.08) * 0.8 + Math.sin(x * 0.17 + z * 0.11) * 0.9);
      let hex = 0x77a65a;
      if (cd < CANAL_WATER_HALF + 0.7) hex = 0x625f52;
      else if (cd < 6.8) hex = 0x8e8068;
      else if (qd < 56 && x > 105) {
        const band = Math.floor((y + 4) / 2.2) % 2;
        hex = band === 0 ? 0x928574 : 0xa79b86;
      } else if (x >= RIDGE_RAIL.startX && rz < 8.8) hex = 0x706b61;
      else if (y > 27 || slope > 0.72) hex = strata > 0.52 ? W3.rockLight : W3.rockWarm;
      else if (y > 15) hex = slope > 0.5 ? (strata > 0.5 ? 0x8d8375 : 0x746d62) : 0x6f8f55;
      else if (z < -44) hex = slope > 0.45 ? 0x81786b : 0x5f884c;
      else if (z > 72) hex = 0x86a863;
      else if (z < -8 && x > -135 && x < -85) hex = slope > 0.5 ? 0x81776a : 0x6e9156;
      // 山口切坡：岩层走向、坡脚碎石和冲刷暗沟只改顶点色，不改地形高度/碰撞。
      if (passCut && (slope > 0.28 || y > 5.2)) {
        const wash = Math.pow(0.5 + 0.5 * Math.sin(z * 0.42 + x * 0.18 + Math.sin(x * 0.11) * 1.7), 5);
        hex = wash > 0.58 ? W3.rockDark : (strata > 0.56 ? 0x9a8874 : 0x766b5e);
      }
      // W003A 桥头冲刷沟/桥台坡肩：只在真实沟岸、陡坡和冲刷带露岩，普通坡肩保留草土，避免整面条纹秃山。
      if (cApproach && (cd < 9.2 || slope > 0.42)) {
        const erosion = Math.pow(0.5 + 0.5 * Math.sin(x * 0.55 - z * 0.31 + Math.sin(z * 0.21) * 1.4), 3);
        hex = erosion > 0.62 ? 0x756e62 : (slope > 0.55 ? 0x8b806f : 0x9a8b6d);
      }
      // 山脚/林带轻微色差（不是贴图，是低模顶点色）
      const shade = 0.90 + 0.10 * ((Math.sin(x * 0.13) + Math.cos(z * 0.11)) * 0.5 + 0.5);
      c.setHex(hex);
      if (slope < 0.34 && y < 18 && cd > 7.2) {
        const dryPatch = 0.5 + 0.5 * Math.sin(x * 0.071 + z * 0.043 + Math.sin(x * 0.017) * 2.2);
        c.lerp(dryC, dryPatch * 0.10);
      }
      if (passCut && slope > 0.32) c.multiplyScalar(0.92 + strata * 0.13);
      col[i * 3] = c.r * shade; col[i * 3 + 1] = c.g * shade; col[i * 3 + 2] = c.b * shade;
    }
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    geo.computeVertexNormals();
    const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
    mesh.receiveShadow = true;
    mesh.castShadow = true;
    this.scene.add(mesh);
  }

  private buildBackdrop(): void {
    // 远景只做两层错落山线与外围谷地，不参与碰撞/导航，不冒充可玩地形。
    const groundMat = new THREE.MeshLambertMaterial({ color: 0x789a64 });
    const skirt = new THREE.Mesh(new THREE.CircleGeometry(1400, 40), groundMat);
    skirt.rotation.x = -Math.PI / 2;
    skirt.position.y = -1.4;
    skirt.receiveShadow = false;
    this.scene.add(skirt);
    const buildRing = (radius: number, heights: number[], hex: number, phase: number, thick: number) => {
      const seg = 96;
      const positions: number[] = [], colors: number[] = [], indices: number[] = [];
      const baseCol = new THREE.Color(hex), c = new THREE.Color();
      for (let i = 0; i <= seg; i++) {
        const a = (i / seg) * Math.PI * 2;
        const jag = heights[i % heights.length] * (0.82 + 0.18 * Math.sin(a * 7 + phase));
        const rIn = radius + Math.sin(a * 5 + phase) * 18;
        const xIn = Math.cos(a) * rIn, zIn = Math.sin(a) * rIn + 4;
        const xOut = Math.cos(a) * (rIn + thick), zOut = Math.sin(a) * (rIn + thick) + 4;
        // 外圈山脚到峰顶，再到内圈山脚；形成远景山墙
        positions.push(xIn, -2, zIn, xOut, -2, zOut, (xIn + xOut) / 2, jag, (zIn + zOut) / 2);
        for (let k = 0; k < 3; k++) {
          c.copy(baseCol).multiplyScalar(k === 2 ? 1.08 : k === 1 ? 0.88 : 0.95);
          colors.push(c.r, c.g, c.b);
        }
      }
      for (let i = 0; i < seg; i++) {
        const a = i * 3, b = (i + 1) * 3;
        indices.push(a, a + 1, b, a + 1, b + 1, b);
        indices.push(a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
        indices.push(a + 2, a, b + 2, a, b, b + 2);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.setIndex(indices);
      geo.computeVertexNormals();
      const mesh = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: THREE.DoubleSide }));
      mesh.frustumCulled = false;
      this.scene.add(mesh);
    };
    buildRing(520, [62, 48, 74, 55, 68, 44, 78, 52, 66, 47, 72, 58], 0x7d9e88, 0.3, 125);
    buildRing(760, [96, 78, 112, 84, 104, 72, 118, 86, 102, 76, 110, 90], 0x91acb8, 1.2, 170);
  }

  private buildCanal(): void {
    const pts: number[] = [], idx: number[] = [];
    let n = 0;
    for (let z = -156; z < 162; z += 4) {
      const zn = z + 4;
      const cx = canalCenterX(z), cx2 = canalCenterX(zn);
      const hw = CANAL_WATER_HALF;
      pts.push(cx - hw, RIDGE_WATER_Y, z, cx + hw, RIDGE_WATER_Y, z, cx2 - hw, RIDGE_WATER_Y, zn, cx2 + hw, RIDGE_WATER_Y, zn);
      idx.push(n, n + 1, n + 2, n + 1, n + 3, n + 2);
      n += 4;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const water = new THREE.Mesh(geo, new THREE.MeshLambertMaterial({ color: 0x4eaed2, transparent: true, opacity: 0.78 }));
    water.receiveShadow = true;
    this.scene.add(water);
    // 低沟检修台阶石块与桥下浅滩碎石（有碰撞的大石走 rocks，这里只是矮石条）
    for (const [x, z, w, d] of [[-6.2, -20, 1.6, 3.4], [-6.4, 18, 1.4, 3.0], [6.3, -16, 1.5, 3.2], [6.1, 20, 1.6, 3.2], [-3.8, -1.8, 2.2, 1.2], [3.8, 1.9, 2.0, 1.2]] as [number, number, number, number][]) {
      const gy = ridgeTerrain(x, z);
      this.addBox(x, z, gy, w, 0.18, d, 0x9a927f, { collide: false, shadow: false, rect: false });
    }
    // 桥下浅滩两端短标桩
    for (const x of [-2.6, 2.6]) this.addBox(x, 0, ridgeTerrain(x, 0), 0.16, 1.1, 0.16, COLORS.yellow, { collide: false, shadow: false, rect: false });
  }

  private buildRail(): void {
    for (let x = RIDGE_RAIL.startX; x <= RIDGE_RAIL.endX; x += 3.2) {
      const z = railZ(x);
      const onCulvert = Math.abs(x - RIDGE_CULVERT.x) < RIDGE_CULVERT.halfW + 0.3;
      const y = onCulvert ? RIDGE_CULVERT.deckY : ridgeTerrain(x, z);
      this.addBox(x, z, y + 0.02, 0.3, 0.14, 3.1, 0x644c38, { collide: false, shadow: false, rect: false });
      for (const off of [-1.08, 1.08]) this.addBox(x, z + off, y + 0.08, 3.35, 0.14, 0.15, 0x6f757d, { collide: false, shadow: false, rect: false });
    }
    for (let x = 40; x <= 228; x += 56) {
      const z = railZ(x) - 4.8, y = ridgeTerrain(x, z);
      this.addBox(x, z, y, 0.26, 4.8, 0.26, COLORS.metalDark, { collide: false, rect: false });
      this.addBox(x, z, y + 4.3, 1.6, 0.75, 0.2, 0x30353c, { collide: false, rect: false });
    }
    // 铁路路基涵洞：顶板为实际可通行/挡弹碰撞体，下方净空 3m+，排水沟从中穿过
    const c = RIDGE_CULVERT;
    const x0 = c.x - c.halfW, x1 = c.x + c.halfW, z0 = c.z - c.halfL, z1 = c.z + c.halfL;
    const top = c.deckY;
    const slabT = 0.82;
    this.addBoxBounds(x0, x1, z0, z1, top - slabT, top, COLORS.concreteDark, {});
    // 顶面碎石层
    this.addBoxBounds(x0, x1, z0, z1, top, top + 0.05, 0x7e786b, { collide: false, shadow: false });
    // 两侧混凝土翼墙（留出中间 5m+ 通道）
    for (const wx of [x0 + 0.15, x1 - 0.15]) {
      this.addBoxBounds(wx - 0.45, wx + 0.45, z0, z1, -1.2, top + 1.6, COLORS.concrete, {});
      this.addBox(wx, (z0 + z1) / 2, ridgeTerrain(wx, z0) - 0.4, 1.0, 2.0, 10.8, 0x8d897e, { collide: false, rect: false });
    }
    // 排水沟深色湿槽
    const midY = ridgeTerrain(c.x, c.z) + 0.06;
    this.addBox(c.x, c.z, midY, 3.6, 0.06, c.halfL * 2, 0x4e7f8e, { collide: false, shadow: false, rect: false });
  }

  private roadSurfaceY(x: number, z: number): number {
    const b = ridgeBridgeSurface(x, z);
    // 略高于地形三角面，避免道路采样点之间的地形凸面穿透路面；仅视觉抬升，碰撞仍走原地面/桥体。
    if (b !== null) return b + 0.08;
    return ridgeGround(x, z) + 0.1;
  }
  private buildRoads(): void {
    const mat = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
    const pos: number[] = [], col: number[] = [], idx: number[] = [];
    let base = 0;
    const c = new THREE.Color();
    const edgeGravel = new THREE.Color(W3.roadGravel);
    for (const road of RIDGE_ROADS) {
      const smooth = sampleSmoothRidge(road.pts, 3);
      for (let i = 0; i < smooth.length; i++) {
        const p = smooth[i];
        const q = smooth[Math.min(smooth.length - 1, i + 1)];
        const o = smooth[Math.max(0, i - 1)];
        const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1;
        const nx = -dz / l, nz = dx / l;
        const hw = road.width / 2;
        for (const s of [-1, 0, 1]) {
          const x = p.x + nx * hw * s, z = p.z + nz * hw * s;
          pos.push(x, this.roadSurfaceY(x, z), z);
          const edgeWear = Math.abs(s) * (0.34 + 0.06 * (0.5 + 0.5 * Math.sin(p.x * 0.31 + p.z * 0.17)));
          c.setHex(road.color ?? 0xb6a07d).lerp(edgeGravel, edgeWear);
          col.push(c.r, c.g, c.b);
        }
        if (i < smooth.length - 1) {
          const a = base + i * 3;
          idx.push(
            a, a + 1, a + 3,
            a + 1, a + 4, a + 3,
            a + 1, a + 2, a + 4,
            a + 2, a + 5, a + 4,
          );
        }
      }
      base += smooth.length * 3;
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

  /** W003：路面砂砾路肩与双向车辙；纯贴花薄片，不新增碰撞、导航或掩体。 */
  private addRoadRibbon(points: { x: number; z: number }[], offset: number, width: number, color: number, lift: number, opacity = 1): void {
    const pos: number[] = [], idx: number[] = [];
    for (let i = 0; i < points.length; i++) {
      const p = points[i];
      const q = points[Math.min(points.length - 1, i + 1)];
      const o = points[Math.max(0, i - 1)];
      const dx = q.x - o.x, dz = q.z - o.z, l = Math.hypot(dx, dz) || 1;
      const nx = -dz / l, nz = dx / l;
      for (const s of [-1, 1]) {
        const off = offset + s * width / 2;
        const x = p.x + nx * off, z = p.z + nz * off;
        pos.push(x, this.roadSurfaceY(x, z) + lift, z);
      }
      if (i < points.length - 1) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    const mat = new THREE.MeshLambertMaterial({
      color,
      transparent: opacity < 1,
      opacity,
      depthWrite: opacity >= 1,
      polygonOffset: true,
      polygonOffsetFactor: -4,
      polygonOffsetUnits: -4,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  private buildRoadWear(): void {
    const smooth = sampleSmoothRidge(RIDGE_MAIN_ROAD_PTS, 3);
    // 宽砂砾层在主路面下方，仅在两侧露出 0.7m 左右，形成压过的路肩。
    this.addRoadRibbon(smooth, 0, 7.25, W3.roadGravel, -0.012);
    // 车辙保持低对比，避免变成两条导向箭头；桥上伸缩缝仍由桥体几何表达。
    this.addRoadRibbon(smooth, -0.92, 0.22, W3.tireWear, 0.028, 0.12);
    this.addRoadRibbon(smooth, 0.92, 0.22, W3.tireWear, 0.028, 0.12);
    // 山口段两侧排水暗痕：顺着弯道提示出口，不制造实体沟墙。
    const pass = smooth.filter((p) => p.x > -124 && p.x < -86);
    if (pass.length > 3) {
      this.addRoadRibbon(pass, -3.05, 0.14, 0x5d5b50, 0.026, 0.10);
      this.addRoadRibbon(pass, 3.05, 0.14, 0x5d5b50, 0.026, 0.10);
    }
  }

  private buildSkyDome(): void {
    // 渐变在穹顶顶点预算，避免软件渲染下全屏片元 shader 的 pow/smoothstep 开销。
    const geo = new THREE.SphereGeometry(1150, 32, 18);
    const top = new THREE.Color(0x86b1cf);
    const horizon = new THREE.Color(0xdde4e2);
    const low = new THREE.Color(0xccd5d2);
    const warm = new THREE.Color(0xffd0a0);
    const sunDir = new THREE.Vector3(0.55, 0.42, 0.42).normalize();
    const colors: number[] = [];
    const v = new THREE.Vector3();
    const c = new THREE.Color();
    const smooth = (x: number, a: number, b: number) => {
      const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
      return t * t * (3 - 2 * t);
    };
    for (let i = 0; i < geo.attributes.position.count; i++) {
      v.fromBufferAttribute(geo.attributes.position, i).normalize();
      const h = THREE.MathUtils.clamp(v.y * 0.5 + 0.5, 0, 1);
      if (h < 0.54) c.copy(low).lerp(horizon, smooth(h, 0.42, 0.54));
      else c.copy(horizon).lerp(top, smooth(h, 0.54, 0.96));
      const dot = Math.max(0, v.dot(sunDir));
      c.lerp(warm, Math.pow(dot, 9) * 0.045 + Math.pow(dot, 58) * 0.16);
      colors.push(c.r, c.g, c.b);
    }
    geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
    });
    const dome = new THREE.Mesh(geo, mat);
    dome.frustumCulled = false;
    dome.renderOrder = -10;
    this.scene.add(dome);
  }

  private buildBridge(): void {
    // 主桥：真实 0.65m 厚桥板碰撞体，阻断上下层视线/子弹；桥腹保持通行
    const b = RIDGE_MAIN_BRIDGE;
    const top = b.deckY, bottom = top - b.slabThickness;
    const minX = b.x - b.halfW, maxX = b.x + b.halfW, minZ = b.z - b.halfL, maxZ = b.z + b.halfL;
    // 桥板（碰撞+视觉）
    this.addBoxBounds(minX, maxX, minZ, maxZ, bottom, top, 0xb5afa2, { shadow: true });
    this.addBoxBounds(minX, maxX, minZ, maxZ, top, top + 0.04, 0xa49a88, { collide: false, shadow: false });
    // W003 承重关系：纵梁、横梁、支座与桥台水痕（均为依附桥板/桥台的视觉件，不新增空气碰撞）
    for (const gz of [-3.25, 3.25]) {
      this.addBoxBounds(minX + 0.8, maxX - 0.8, gz - 0.24, gz + 0.24, bottom - 0.48, bottom - 0.08, 0x56616a, { collide: false, shadow: true });
      this.addBoxBounds(minX + 0.8, maxX - 0.8, gz - 0.42, gz + 0.42, bottom - 0.10, bottom - 0.02, W3.steel, { collide: false, shadow: false });
    }
    for (let x = -12; x <= 12; x += 3.0) {
      this.addBox(x, 0, bottom - 0.42, 0.22, 0.30, 8.2, W3.steel, { collide: false, shadow: false, rect: false });
    }
    // 风化钢护栏：低饱和锈红，阵营色只留给旗面与军用标识
    for (const s of [-1, 1]) {
      const zc = b.z + s * (b.halfL - 0.22);
      this.addBoxBounds(minX, maxX, zc - 0.22, zc + 0.22, top, top + 0.28, 0x8f4638, { collide: false, shadow: true });
      for (let x = -14; x <= 14; x += 3.5) {
        this.addBox(x, zc, top + 0.28, 0.18, 0.85, 0.18, 0xd8d2c4, { collide: false, rect: false });
      }
      this.addBoxBounds(minX, maxX, zc - 0.16, zc + 0.16, top + 0.9, top + 1.06, 0x8f4638, { collide: false, shadow: true });
      // 检修色带只在护栏外侧断续出现，避免整桥鲜红。
      for (let x = -12; x <= 12; x += 6) {
        this.addBox(x, zc + s * 0.18, top + 0.55, 2.1, 0.12, 0.045, W3.bridgeOchre, { collide: false, shadow: false, rect: false });
      }
      // 护栏碰撞与视觉一致：低掩体，不挡桥面中段
      this.colliders.push({ kind: 'box', minX, maxX, minZ: s > 0 ? zc - 0.28 : zc - 0.28, maxZ: zc + 0.28, x: 0, z: zc, r: 4.6, minY: top, maxY: top + 1.06, cover: 'low' });
    }
    // 两端桥台（实体，封住桥腹两侧，中间 x∈[-11.5,11.5] 可穿行）；WOBBLE-005A 桥台可作桥下高掩体（地面层）
    for (const s of [-1, 1]) {
      const ax = s * 13.3;
      this.addBoxBounds(ax - 1.55, ax + 1.55, minZ - 0.3, maxZ + 0.3, -2.7, bottom, 0x969287, { cover: 'high' });
      // 支座垫块与桥台帽梁
      for (const bz of [-3.25, 3.25]) {
        this.addBox(ax, bz, bottom - 0.24, 1.15, 0.24, 0.82, 0x56616a, { collide: false, rect: false });
      }
      this.addBoxBounds(ax - 1.72, ax + 1.72, minZ - 0.42, maxZ + 0.42, bottom - 0.34, bottom - 0.08, 0xaaa394, { collide: false, shadow: true });
      // 桥头台阶形护墙
      this.addBox(ax, 0, bottom - 0.05, 3.2, 0.3, 9.6, 0xa9a497, { collide: false, shadow: false, rect: false });
      // 桥台迎水面水渍/冲刷痕（贴在 z 外表面，不形成可躲薄片）
      for (const zs of [-1, 1]) {
        const wz = zs * (b.halfL + 0.31);
        for (let k = 0; k < 3; k++) {
          this.addBox(ax - 0.8 + k * 0.72, wz, -1.9 + (k % 2) * 0.35, 0.22 + (k % 2) * 0.16, 2.5 + (k % 2) * 0.7, 0.035, 0x6f7068, { collide: false, shadow: false, rect: false });
        }
      }
    }
    // 桥面排水/伸缩缝视觉
    for (const x of [-10, 0, 10]) this.addBox(x, 0, top + 0.045, 0.16, 0.02, 8.4, 0x6f6b63, { collide: false, shadow: false, rect: false });
    // 桥侧检修步道边缘磨耗线
    for (const z of [-3.85, 3.85]) this.addBox(0, z, top + 0.047, 29.2, 0.018, 0.10, 0xc3b79d, { collide: false, shadow: false, rect: false });

    // 北检修木栈桥 / 南农桥（横跨水渠）
    for (const fb of RIDGE_BRIDGES.slice(1)) {
      const x0 = fb.x - fb.halfW, x1 = fb.x + fb.halfW, z0 = fb.z - fb.halfL, z1 = fb.z + fb.halfL;
      const dy = fb.deckY;
      this.addBoxBounds(x0, x1, z0, z1, dy - 0.3, dy, COLORS.woodDark, {});
      this.addBoxBounds(x0, x1, z0, z1, dy, dy + 0.04, 0xb88a52, { collide: false, shadow: false });
      for (const s of [-1, 1]) {
        const rz = fb.z + s * (fb.halfL - 0.14);
        this.addBox(x0 + 0.2, rz, dy - 0.13, x1 - x0 - 0.4, 0.24, 0.22, COLORS.wood, { collide: false, rect: false });
        this.addBoxBounds(x0, x1, rz - 0.1, rz + 0.1, dy + 0.85, dy + 1.02, COLORS.woodDark, { collide: false });
        for (let px = x0 + 1.0; px <= x1 - 0.5; px += 3.3) this.addBox(px, rz, dy - 0.1, 0.18, 1.1, 0.18, COLORS.woodDark, { collide: false, rect: false });
        // 护栏碰撞（低），防止从边上掉下去；桥面中间 2.2m 净宽
        this.colliders.push({ kind: 'box', minX: x0, maxX: x1, minZ: rz - 0.12, maxZ: rz + 0.12, x: fb.x, z: rz, r: fb.halfW, minY: dy, maxY: dy + 1.02, cover: 'low' });
      }
      for (const bx of [x0 + 2.2, fb.x, x1 - 2.2]) {
        const gy = ridgeTerrain(bx, fb.z);
        this.addCyl(bx, fb.z, Math.min(gy, -0.5) - 0.2, 0.22, dy - Math.min(gy, -0.5) + 0.2, COLORS.woodDark, { collide: false });
      }
    }
  }

  /* ---------- 真正的村镇民居 ---------- */
  private addWallAlongX(zc: number, x0: number, x1: number, yBase: number, yTop: number, openings: { a: number; b: number; y0: number; y1: number }[], color: number, thickness = 0.38, cover: 'high' | undefined = 'high'): void {
    const xs = new Set<number>([x0, x1]);
    const ys = new Set<number>([yBase, yTop]);
    for (const o of openings) { xs.add(clamp(o.a, x0, x1)); xs.add(clamp(o.b, x0, x1)); ys.add(clamp(o.y0, yBase, yTop)); ys.add(clamp(o.y1, yBase, yTop)); }
    const X = [...xs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
    for (let i = 0; i < X.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const ax = X[i], bx = X[i + 1], y0 = Y[j], y1 = Y[j + 1];
      if (bx - ax < 0.03 || y1 - y0 < 0.03) continue;
      const mx = (ax + bx) / 2, my = (y0 + y1) / 2;
      if (openings.some((o) => mx > o.a - 0.01 && mx < o.b + 0.01 && my > o.y0 - 0.01 && my < o.y1 + 0.01)) continue;
      this.addBoxBounds(ax, bx, zc - thickness / 2, zc + thickness / 2, y0, y1, color, { cover, shadow: true });
    }
  }
  private addWallAlongZ(xc: number, z0: number, z1: number, yBase: number, yTop: number, openings: { a: number; b: number; y0: number; y1: number }[], color: number, thickness = 0.38, cover: 'high' | undefined = 'high'): void {
    const zs = new Set<number>([z0, z1]);
    const ys = new Set<number>([yBase, yTop]);
    for (const o of openings) { zs.add(clamp(o.a, z0, z1)); zs.add(clamp(o.b, z0, z1)); ys.add(clamp(o.y0, yBase, yTop)); ys.add(clamp(o.y1, yBase, yTop)); }
    const Z = [...zs].sort((a, b) => a - b), Y = [...ys].sort((a, b) => a - b);
    for (let i = 0; i < Z.length - 1; i++) for (let j = 0; j < Y.length - 1; j++) {
      const az = Z[i], bz = Z[i + 1], y0 = Y[j], y1 = Y[j + 1];
      if (bz - az < 0.03 || y1 - y0 < 0.03) continue;
      const mz = (az + bz) / 2, my = (y0 + y1) / 2;
      if (openings.some((o) => mz > o.a - 0.01 && mz < o.b + 0.01 && my > o.y0 - 0.01 && my < o.y1 + 0.01)) continue;
      this.addBoxBounds(xc - thickness / 2, xc + thickness / 2, az, bz, y0, y1, color, { cover, shadow: true });
    }
  }
  private addWindowDecal(x: number, y: number, z: number, w: number, h: number, alongX: boolean, faceSign: number, frameColor: number): void {
    // 窗洞凹口：深色内凹玻璃 + 外凸窗框/窗台（仅在实心墙面上，不开假门洞）
    if (alongX) {
      const zz = z + faceSign * 0.02;
      this.addBox(x, zz, y - h / 2, w, h, 0.06, 0x23313b, { collide: false, shadow: false, rect: false });
      for (const dy of [-h / 2 - 0.07, h / 2 + 0.07]) this.addBox(x, z + faceSign * 0.07, y + dy, w + 0.26, 0.11, 0.14, frameColor, { collide: false, rect: false });
      for (const dx of [-w / 2 - 0.07, w / 2 + 0.07]) this.addBox(x + dx, z + faceSign * 0.07, y - h / 2, 0.11, h, 0.14, frameColor, { collide: false, rect: false });
      this.addBox(x, z + faceSign * 0.09, y, 0.055, h, 0.1, frameColor, { collide: false, shadow: false, rect: false });
      this.addBox(x, z + faceSign * 0.09, y, w, 0.055, 0.1, frameColor, { collide: false, shadow: false, rect: false });
    } else {
      const xx = x + faceSign * 0.02;
      this.addBox(xx, z, y - h / 2, 0.06, h, w, 0x23313b, { collide: false, shadow: false, rect: false });
      for (const dy of [-h / 2 - 0.07, h / 2 + 0.07]) this.addBox(x + faceSign * 0.07, z, y + dy, 0.14, 0.11, w + 0.26, frameColor, { collide: false, rect: false });
      for (const dz of [-w / 2 - 0.07, w / 2 + 0.07]) this.addBox(x + faceSign * 0.07, z + dz, y - h / 2, 0.14, h, 0.11, frameColor, { collide: false, rect: false });
      this.addBox(x + faceSign * 0.09, z, y, 0.1, h, 0.055, frameColor, { collide: false, shadow: false, rect: false });
      this.addBox(x + faceSign * 0.09, z, y, 0.1, 0.055, w, frameColor, { collide: false, shadow: false, rect: false });
    }
  }
  /* ---------- R1 村镇建筑与环境细节 helper ---------- */
  private tintColor(c: number, m: number): number {
    return new THREE.Color(c).multiplyScalar(m).getHex();
  }
  private tilted(x: number, y: number, z: number, w: number, h: number, d: number, color: number, rotX = 0, rotZ = 0): void {
    this.insts.push({ kind: 'box', x, y, z, sx: w, sy: h, sz: d, color, rotX, rotZ });
  }
  private addShutterWindow(x: number, wy: number, z: number, faceSign: number, w: number, h: number, shutter: number, trim: number, flowers = false): void {
    const zf = z + faceSign * 0.075;
    for (const dx of [-(w / 2 + 0.21), w / 2 + 0.21]) {
      this.addBox(x + dx, zf, wy - h / 2 - 0.02, 0.38, h + 0.04, 0.075, shutter, { collide: false, rect: false });
      for (const dy of [-h * 0.22, 0, h * 0.22]) {
        this.addBox(x + dx, z + faceSign * 0.125, wy + dy - 0.035, 0.30, 0.07, 0.045, this.tintColor(shutter, 0.72), { collide: false, rect: false });
      }
    }
    // 窗台 + 石/木过梁
    this.addBox(x, z + faceSign * 0.11, wy - h / 2 - 0.12, w + 0.46, 0.11, 0.24, trim, { collide: false, rect: false });
    this.addBox(x, z + faceSign * 0.08, wy + h / 2 + 0.08, w + 0.38, 0.13, 0.19, trim, { collide: false, rect: false });
    if (flowers) {
      const b = wy - h / 2 - 0.38;
      this.addBox(x, z + faceSign * 0.19, b, w * 0.72, 0.24, 0.26, 0x6f5338, { collide: false, rect: false });
      const fcols = [0xc94c4c, 0xe0b64a, 0xe7e0d0, 0x8c6bb0];
      for (let i = 0; i < 4; i++) {
        const fx = x - w * 0.27 + i * (w * 0.18);
        this.insts.push({ kind: 'cone', x: fx, y: b + 0.34, z: z + faceSign * 0.19, sx: 0.20, sy: 0.22, sz: 0.20, color: fcols[(i + (flowers ? 1 : 0)) % 4] });
      }
    }
  }
  /** 门廊立柱：按实际最低地面落地并纳入无支撑审计 */
  private addPorchPost(px: number, pz: number, topY: number, thick: number, color: number, kind = 'porch-post'): number {
    const base = this.groundMinAt(px, pz, thick, thick) - 0.02;
    this.auditGround(kind, px, pz, thick, thick, 0, base);
    this.addBox(px, pz, base, thick, topY - base, thick, color, { collide: false, rect: false });
    return base;
  }
  private addPorch(doorX: number, frontZ: number, frontSign: number, floorY: number, doorW: number, doorH: number, trim: number, canopy: number, t: number): void {
    const canopyY = floorY + doorH + 0.44;
    for (const dx of [-(doorW / 2 + 0.62), doorW / 2 + 0.62]) {
      const px = doorX + dx, pz = frontZ + frontSign * 1.18;
      this.addPorchPost(px, pz, canopyY - 0.06, 0.16, trim);
      this.addBox(px, frontZ + frontSign * 0.62, canopyY - 0.24, 0.13, 0.13, 1.25, trim, { collide: false, rect: false });
    }
    const beamW = doorW + 1.72;
    this.addBox(doorX, frontZ + frontSign * 1.18, canopyY - 0.26, beamW, 0.16, 0.15, trim, { collide: false, rect: false });
    // 门上坡顶雨棚
    this.tilted(doorX, canopyY - 0.03, frontZ + frontSign * 0.78, beamW + 0.22, 0.10, 1.78, canopy, frontSign * 0.24);
    this.addBox(doorX, frontZ + frontSign * 1.63, canopyY - 0.49, beamW + 0.22, 0.15, 0.07, trim, { collide: false, rect: false });
    // 门槛台阶（视觉与地面接平，不挡门洞碰撞）
    const step1Z = frontZ + frontSign * (t / 2 + 0.27);
    const step2Z = frontZ + frontSign * (t / 2 + 0.68);
    const st1Base = this.groundMinAt(doorX, step1Z, doorW + 0.52, 0.44, 0) - 0.004;
    const st2Base = this.groundMinAt(doorX, step2Z, doorW + 0.72, 0.38, 0) - 0.004;
    this.addBox(doorX, step1Z, st1Base + 0.075, doorW + 0.52, 0.16, 0.44, 0x9a9284, { collide: false, rect: false });
    this.addBox(doorX, step2Z, st2Base + 0.04, doorW + 0.72, 0.09, 0.38, 0x8e877a, { collide: false, rect: false });
    this.auditGround('door-step', doorX, step1Z, doorW + 0.52, 0.44, 0, st1Base);
    this.auditGround('door-step', doorX, step2Z, doorW + 0.72, 0.38, 0, st2Base);
    // 门边壁灯
    this.addBox(doorX + (doorW / 2 + 0.42), frontZ + frontSign * 0.13, floorY + 2.05, 0.13, 0.12, 0.28, 0x4a3a2a, { collide: false, rect: false });
    this.addBox(doorX + (doorW / 2 + 0.42), frontZ + frontSign * 0.25, floorY + 1.78, 0.19, 0.26, 0.19, 0xf1d28a, { collide: false, rect: false });
  }
  private addShopAwning(xCenter: number, zWall: number, faceSign: number, width: number, yWall: number, depth: number, c1: number, c2: number): void {
    const drop = 0.46;
    const ang = faceSign * Math.atan2(drop, depth);
    const n = 6, sw = width / n, zc = zWall + faceSign * depth / 2, yc = yWall - drop / 2 - 0.04;
    for (let i = 0; i < n; i++) {
      const sx = xCenter - width / 2 + sw * (i + 0.5);
      const col = i % 2 === 0 ? c1 : c2;
      this.tilted(sx, yc, zc, sw - 0.015, 0.075, depth, col, ang);
      const outerZ = zWall + faceSign * (depth + 0.015);
      this.addBox(sx, outerZ, yWall - drop - 0.26, sw - 0.015, 0.26, 0.055, col, { collide: false, rect: false });
    }
    const outerZ = zWall + faceSign * depth;
    const outerY = yWall - drop;
    const postXs = [xCenter - width / 2 + 0.18, xCenter + width / 2 - 0.18];
    for (const px of postXs) this.addPorchPost(px, outerZ - faceSign * 0.12, outerY - 0.03, 0.14, 0x6a4a32, 'awning-post');
    this.addBox(xCenter, outerZ - faceSign * 0.05, outerY - 0.15, width, 0.12, 0.13, 0x6a4a32, { collide: false, rect: false });
    this.addBox(xCenter, zWall + faceSign * 0.09, yWall - 0.02, width + 0.12, 0.14, 0.10, 0x5c402d, { collide: false, rect: false });
  }
  private addShopSign(xCenter: number, zWall: number, faceSign: number, yBase: number, width: number, bg: number, ink: number): void {
    this.addBox(xCenter, zWall + faceSign * 0.11, yBase, width, 0.56, 0.11, 0x503826, { collide: false, rect: false });
    this.addBox(xCenter, zWall + faceSign * 0.18, yBase + 0.09, width - 0.18, 0.38, 0.055, bg, { collide: false, rect: false });
    for (let i = 0; i < 3; i++) {
      this.addBox(xCenter - width * 0.28 + i * width * 0.28, zWall + faceSign * 0.215, yBase + 0.16, width * 0.16, 0.20, 0.035, ink, { collide: false, rect: false });
    }
  }
  private addRoofDetails(h: HouseDef, eaveY: number, roofH: number, floorY: number, padY: number, frontZ: number, frontSign: number, trim: number, darkRoof: number, stone: number): void {
    const rw = h.w + 0.95, rd = h.d + 0.95;
    const run = rd / 2, L = Math.hypot(run, roofH), ang = Math.atan2(roofH, run);
    for (const s of [-1, 1] as const) {
      const zMid = h.z + s * run / 2;
      const yMid = eaveY + roofH / 2 + 0.045 * run / L;
      const zOff = zMid + s * 0.045 * roofH / L;
      const rotX = s > 0 ? ang : -ang;
      // 屋面瓦板（沿真实坡度倾斜，比纯三棱柱多出瓦面层次）
      this.tilted(h.x, yMid, zOff, rw + 0.10, 0.10, L + 0.06, this.tintColor(h.roof, s > 0 ? 1.08 : 0.93), rotX);
      // 山墙博风板
      for (const sx of [-1, 1]) {
        this.tilted(h.x + sx * (rw / 2 + 0.03), yMid - 0.02, zOff, 0.15, 0.22, L + 0.12, trim, rotX);
      }
      // 檐口封檐板 + 椽尾
      this.addBox(h.x, h.z + s * (run + 0.02), eaveY - 0.08, rw + 0.18, 0.19, 0.14, trim, { collide: false, rect: false });
      for (let i = 0; i < 6; i++) {
        const rx = h.x - h.w / 2 + (h.w * i) / 5;
        this.addBox(rx, h.z + s * (run - 0.28), eaveY - 0.24, 0.15, 0.16, 0.64, this.tintColor(trim, 0.86), { collide: false, rect: false });
      }
      // 屋面中段瓦楞压条
      for (const k of [0.36, 0.68]) {
        const zc = h.z + s * run * (1 - k);
        const yy = eaveY + roofH * k + 0.10;
        this.tilted(h.x, yy, zc + s * 0.02, rw + 0.06, 0.035, 0.12, this.tintColor(h.roof, 0.76), rotX);
      }
    }
    // 屋脊压顶 + 脊端翘头
    this.addBox(h.x, h.z, eaveY + roofH + 0.08, rw + 0.20, 0.17, 0.42, darkRoof, { collide: false, rect: false });
    for (const sx of [-1, 1]) this.addBox(h.x + sx * (rw / 2 - 0.02), h.z, eaveY + roofH + 0.16, 0.26, 0.24, 0.52, darkRoof, { collide: false, rect: false });
    // 山墙通风百叶
    for (const sx of [-1, 1]) {
      this.addBox(h.x + sx * (h.w / 2 + 0.04), h.z, eaveY + roofH * 0.42, 0.075, 0.62, 0.84, 0x3c3228, { collide: false, rect: false });
      for (let i = 0; i < 3; i++) this.addBox(h.x + sx * (h.w / 2 + 0.085), h.z, eaveY + roofH * 0.42 + 0.17 - i * 0.17, 0.035, 0.055, 0.74, this.tintColor(trim, 1.15), { collide: false, rect: false });
    }
    // 转角木柱、墙脚石裙、檐下枋木
    for (const sx of [-1, 1]) this.addBox(h.x + sx * (h.w / 2 - 0.02), frontZ + frontSign * 0.02, floorY, 0.21, eaveY - floorY - 0.18, 0.11, trim, { collide: false, rect: false });
    this.addBox(h.x, frontZ + frontSign * 0.035, padY + 0.12, h.w + 0.10, 0.46, 0.10, stone, { collide: false, rect: false });
    for (const sx of [-1, 1]) this.addBox(h.x + sx * (h.w / 2 + 0.03), h.z, padY + 0.12, 0.10, 0.46, h.d + 0.04, stone, { collide: false, rect: false });
    this.addBox(h.x, frontZ + frontSign * 0.06, eaveY - 0.28, h.w + 0.06, 0.17, 0.11, trim, { collide: false, rect: false });
    if (h.floors === 2) this.addBox(h.x, frontZ + frontSign * 0.055, floorY + 2.95 - 0.12, h.w + 0.08, 0.14, 0.10, trim, { collide: false, rect: false });
  }
  private addLampPost(x: number, z: number, h = 4.35): void {
    const base = this.groundMinAt(x, z, 0.20, 0.20) - 0.02;
    this.auditGround('lamp-post', x, z, 0.20, 0.20, 0, base);
    this.addBox(x, z, base, 0.18, h, 0.18, 0x4c3b2c, { collide: false, rect: false });
    this.addBox(x, z, base + h - 0.04, 0.40, 0.12, 0.40, 0x35373b, { collide: false, rect: false });
    this.addBox(x, z, base + h - 0.36, 0.24, 0.32, 0.24, 0xf0d38a, { collide: false, rect: false });
    this.addBox(x, z, base + h - 0.50, 0.44, 0.14, 0.44, 0x35373b, { collide: false, rect: false });
  }
  private addBench(x: number, z: number, alongX: boolean, baseOverride?: number): void {
    const w = alongX ? 1.75 : 0.58, d = alongX ? 0.58 : 1.75;
    const base = baseOverride ?? this.groundMinAt(x, z, w, d) - 0.02;
    this.auditGround('bench', x, z, w, d, 0, base);
    const add = (ox: number, oy: number, oz: number, bw: number, bh: number, bd: number, col: number) => {
      if (alongX) this.addBox(x + ox, z + oz, base + oy, bw, bh, bd, col, { collide: false, rect: false });
      else this.addBox(x + oz, z + ox, base + oy, bd, bh, bw, col, { collide: false, rect: false });
    };
    add(0, 0.42, 0, 1.72, 0.11, 0.48, 0x8a6842);
    for (const ox of [-0.62, 0.62]) add(ox, 0, 0, 0.14, 0.42, 0.52, 0x5f4530);
    for (const ox of [-0.66, 0.66]) add(ox, 0.42, -0.24, 0.12, 0.52, 0.12, 0x5f4530);
    add(0, 0.84, -0.25, 1.68, 0.24, 0.09, 0x95724a);
    add(0, 0.55, -0.25, 1.68, 0.10, 0.08, 0x7b5c3a);
  }
  private addWoodpile(x: number, z: number, len: number, alongX: boolean): void {
    const w = alongX ? len : 0.68, d = alongX ? 0.68 : len;
    const base = this.groundMinAt(x, z, w, d) - 0.02;
    this.auditGround('woodpile', x, z, w, d, 0, base);
    for (let i = 0; i < 3; i++) {
      const inset = i * 0.06;
      if (alongX) this.addBox(x, z, base + i * 0.17, len - inset * 2, 0.16, 0.58, i % 2 ? 0x74553a : 0x8c6a46, { collide: false, rect: false });
      else this.addBox(x, z, base + i * 0.17, 0.58, 0.16, len - inset * 2, i % 2 ? 0x74553a : 0x8c6a46, { collide: false, rect: false });
    }
    for (const s of [-1, 1]) {
      if (alongX) this.addBox(x + s * (len / 2 - 0.05), z, base, 0.10, 0.78, 0.70, 0x5b4130, { collide: false, rect: false });
      else this.addBox(x, z + s * (len / 2 - 0.05), base, 0.70, 0.78, 0.10, 0x5b4130, { collide: false, rect: false });
    }
  }
  private addPlanter(x: number, z: number, w = 1.5, d = 0.52): void {
    const base = this.groundBox('planter', x, z, w, 0.38, d, 0x6b553c, { collide: false, rect: false }, 0.02);
    const cols = [0xd25a55, 0xe2c05a, 0xe9e2d2, 0xc66fa8];
    const n = Math.max(2, Math.floor(w / 0.36));
    for (let i = 0; i < n; i++) {
      const fx = x - w / 2 + (w * (i + 0.5)) / n;
      this.insts.push({ kind: 'cone', x: fx, y: base + 0.50, z, sx: 0.20, sy: 0.26, sz: 0.20, color: 0x4f7f45 });
      this.insts.push({ kind: 'cone', x: fx, y: base + 0.62, z, sx: 0.14, sy: 0.18, sz: 0.14, color: cols[i % cols.length] });
    }
  }
  private addClothesline(x1: number, x2: number, z: number, yTop: number): void {
    for (const px of [x1, x2]) {
      const base = this.groundMinAt(px, z, 0.12, 0.12) - 0.02;
      this.auditGround('clothesline-post', px, z, 0.12, 0.12, 0, base);
      this.addBox(px, z, base, 0.12, yTop - base + 0.12, 0.12, 0x6a513b, { collide: false, rect: false });
      this.addBox(px, z, yTop, 0.75, 0.08, 0.08, 0x6a513b, { collide: false, rect: false });
    }
    this.addBox((x1 + x2) / 2, z, yTop - 0.015, Math.abs(x2 - x1), 0.03, 0.03, 0xd8cfbe, { collide: false, rect: false, shadow: false });
    const cols = [0xc9d6df, 0xd8b9a3, 0xb7cfae];
    for (let i = 0; i < 3; i++) {
      const cx = lerp(x1, x2, 0.28 + i * 0.22);
      this.addBox(cx, z, yTop - 0.72, 0.56, 0.68, 0.035, cols[i], { collide: false, rect: false });
    }
  }
  private addWallPier(x: number, z: number, h: number, color = 0xa59b88): void {
    this.groundBox('wall-pier', x, z, 0.58, h + 0.35, 0.58, color, { collide: false, rect: false });
    this.addBox(x, z, this.groundMinAt(x, z, 0.58, 0.58) + h + 0.33, 0.72, 0.12, 0.72, 0x8d8371, { collide: false, rect: false });
  }

  /** W003 依附实体墙面的中文旧招牌；只做平面贴花，不制造门洞或独立掩体。 */
  private addWallText(
    x: number, y: number, z: number, w: number, h: number,
    title: string, face: 'z+' | 'z-' | 'x+' | 'x-',
    subtitle = '', bg: number = W3.signPaper, ink: number = W3.signInk,
  ): void {
    const tex = getW3SignTexture(title, subtitle, bg, ink);
    const mat = new THREE.MeshLambertMaterial({ map: tex, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z);
    if (face === 'z-') mesh.rotation.y = Math.PI;
    if (face === 'x+') mesh.rotation.y = Math.PI / 2;
    if (face === 'x-') mesh.rotation.y = -Math.PI / 2;
    mesh.receiveShadow = true;
    this.scene.add(mesh);
  }

  private buildTownNarrative(): void {
    // 西镇主街店招：坐标贴在 R1 已存在的招牌底板/门脸上。
    this.addWallText(-150, mainRoadY(-150) + 0.17 + 2.43, 20.245, 2.46, 0.34, '山货货栈', 'z+');
    this.addWallText(-124, mainRoadY(-124) + 0.17 + 2.43, 12.745, 2.34, 0.34, '断岭邮驿', 'z+');
    // 修车铺宽门上方旧招牌（shopFloor=4.75，底板朝 -z）。
    this.addWallText(-118, 7.98, 29.455, 3.86, 0.50, '西镇维修', 'z-', '货运 · 补胎 · 加油', 0xcbb783, 0x433124);
    // 镇口运输线木牌朝东，玩家从出生点推进时可读。
    const gateY = ridgeTerrain(-193, 35);
    this.addWallText(-192.84, gateY + 3.35, 35, 3.35, 0.56, '断岭运输线', 'x+', '', 0xd5c39c, 0x4c3524);
    // C 桥西桥台：承重/通行提示贴在真实桥台外表面。
    this.addWallText(-14.88, 3.55, 0, 3.35, 0.72, 'C 跨谷桥', 'x-', '减速 · 单列通行', 0xc9b77d, 0x3f3427);
    // W003A：岔路提示贴在下沟断口北侧较短、较平的挡墙段；长墙随坡降分段，不能用一个固定高度跨整段。
    const forkSignY = ridgeTerrain(-32.8, -10.25) + 0.68;
    this.addWallText(-32.46, forkSignY, -10.25, 2.35, 0.62, '桥面直行', 'x+', '沟底绕侧', 0xbda977, 0x3d3327);
  }

  private buildHouse(h: HouseDef): void {
    this.houseCount++;
    if (h.open) this.enterableCount++;
    const padY = h.noPad ? Math.round((this.groundMinAt(h.x, h.z, h.w + 0.5, h.d + 0.5) - 0.02) * 100) / 100 : h.padY;
    const floorY = Math.round((padY + 0.12) * 100) / 100;
    const H = 2.95;
    const eaveY = floorY + H * h.floors;
    const floor2Y = h.floors === 2 ? floorY + H : 0;
    const xMin = h.x - h.w / 2, xMax = h.x + h.w / 2, zMin = h.z - h.d / 2, zMax = h.z + h.d / 2;
    const t = 0.38;
    const STYLES: Record<string, { shutter: number; trim: number; canopy: number; porch: boolean; flowers: boolean; awning?: [number, number]; awningW?: number; awningD?: number; sign?: [number, number] }> = {
      N1: { shutter: 0x5b4632, trim: 0x6a4a32, canopy: 0x7a5a43, porch: true, flowers: false },
      N2: { shutter: 0x4b6672, trim: 0x6f5139, canopy: 0x58727e, porch: true, flowers: true },
      N3: { shutter: 0x6b5038, trim: 0x735237, canopy: 0x8f6a4c, porch: false, flowers: true, awning: [0xcdbb97, 0x8c3f35], awningW: 5.4, awningD: 1.55, sign: [0xd9c697, 0x7c3329] },
      N4: { shutter: 0x5e584d, trim: 0x6b5a45, canopy: 0x706b60, porch: true, flowers: false },
      N5: { shutter: 0x395b63, trim: 0x66503c, canopy: 0x3f6c69, porch: false, flowers: true, awning: [0x3f6c69, 0xd6cbb3], awningW: 5.0, awningD: 1.5, sign: [0xd4c39d, 0x2f4c4a] },
      S1: { shutter: 0x5c3d2c, trim: 0x6a4933, canopy: 0x7c4a37, porch: true, flowers: true },
      S2: { shutter: 0x44685a, trim: 0x6e5338, canopy: 0x50705d, porch: false, flowers: true, awning: [0x4f7359, 0xd8cdb5], awningW: 4.4, awningD: 1.35 },
      S3: { shutter: 0x5a5448, trim: 0x675744, canopy: 0x6e6558, porch: true, flowers: false },
      S4: { shutter: 0x48627a, trim: 0x6c513a, canopy: 0x5c6d7c, porch: true, flowers: true },
      CG: { shutter: 0x5b4b3a, trim: 0x5f4a37, canopy: 0x6c5a48, porch: false, flowers: false },
    };
    const style = STYLES[h.id] ?? { shutter: 0x5b4632, trim: 0x6a4a32, canopy: 0x76604b, porch: false, flowers: false };
    const stone = 0x8d8578;
    const doorW = 1.8, doorH = 2.22;
    const doorOff = h.doorX ?? 0;
    const frontIsSouth = h.front === 's';
    const frontZ = frontIsSouth ? zMax : zMin;
    const backZ = frontIsSouth ? zMin : zMax;
    const frontSign = frontIsSouth ? 1 : -1; // 墙面外法向
    const backSign = -frontSign;

    // 地坪 + 地基（比 pad 略高 0.12，防悬空）
    this.auditBox(`house-foundation:${h.id}`, h.x, h.z, padY - 0.55, h.w + 0.5, h.d + 0.5);
    this.addBoxBounds(xMin - 0.25, xMax + 0.25, zMin - 0.25, zMax + 0.25, padY - 0.55, padY - 0.02, 0x9b9488, { cover: undefined });
    this.addBoxBounds(xMin - 0.05, xMax + 0.05, zMin - 0.05, zMax + 0.05, padY - 0.02, floorY, 0xbba98e, { collide: false });
    this.colliders.push({ kind: 'box', minX: xMin, maxX: xMax, minZ: zMin, maxZ: zMax, x: h.x, z: h.z, r: Math.max(h.w, h.d) / 2, minY: padY - 0.02, maxY: floorY, cover: undefined });

    const wallColor = h.wall;
    const backLight = (c: number) => {
      const col = new THREE.Color(c);
      col.multiplyScalar(0.94);
      return col.getHex();
    };
    const frontColor = wallColor, sideColor = backLight(wallColor), rearColor = backLight(backLight(wallColor));

    // 前后墙：门洞（可穿行）或封闭墙（窗+门板）
    const frontOpen: { a: number; b: number; y0: number; y1: number }[] = [];
    const backOpen: { a: number; b: number; y0: number; y1: number }[] = [];
    const doorX = h.x + doorOff;
    if (h.open) {
      frontOpen.push({ a: doorX - doorW / 2, b: doorX + doorW / 2, y0: floorY, y1: floorY + doorH });
      backOpen.push({ a: doorX - doorW / 2, b: doorX + doorW / 2, y0: floorY, y1: floorY + doorH });
    }
    // N2 上层临街开窗（可探枪，无玻璃）
    const upperHole = h.upperWindow && h.floors === 2
      ? { a: h.x + 1.1 - 0.95, b: h.x + 1.1 + 0.95, y0: floor2Y + 0.82, y1: floor2Y + 1.92 }
      : null;
    if (upperHole) frontOpen.push(upperHole);
    this.addWallAlongX(frontZ, xMin, xMax, floorY, eaveY, frontOpen, frontColor, t, 'high');
    this.addWallAlongX(backZ, xMin, xMax, floorY, eaveY, backOpen, rearColor, t, 'high');
    this.addWallAlongZ(xMin, zMin, zMax, floorY, eaveY, [], sideColor, t, 'high');
    this.addWallAlongZ(xMax, zMin, zMax, floorY, eaveY, [], sideColor, t, 'high');

    // 门框/门槛/门板
    if (h.open) {
      this.addBox(doorX, frontZ, floorY, doorW + 0.25, 0.13, t + 0.16, 0x8d7a61, { collide: false, rect: false });
      this.addBox(doorX, backZ, floorY, doorW + 0.25, 0.13, t + 0.16, 0x8d7a61, { collide: false, rect: false });
      for (const [zz, sg] of [[frontZ, frontSign], [backZ, backSign]] as [number, number][]) {
        for (const dx of [-doorW / 2 - 0.08, doorW / 2 + 0.08]) this.addBox(doorX + dx, zz, floorY, 0.16, doorH + 0.16, t + 0.12, COLORS.woodDark, { collide: false, rect: false });
        this.addBox(doorX, zz, floorY + doorH, doorW + 0.34, 0.17, t + 0.12, COLORS.woodDark, { collide: false, rect: false });
        // 向内敞开的门扇（不挡门洞中线）
        this.addBox(doorX - doorW / 2 + 0.11, zz - sg * 0.65, floorY + doorH / 2, 0.09, doorH - 0.1, 0.92, 0x7a4d2a, { collide: false, rect: false });
      }
    } else {
      for (const [zz, sg] of [[frontZ, frontSign], [backZ, backSign]] as [number, number][]) {
        this.addBox(doorX, zz + sg * 0.04, floorY + 1.08, 1.55, 2.12, 0.1, 0x5b3b26, { collide: false, shadow: false, rect: false });
        this.addBox(doorX, zz + sg * 0.09, floorY + 1.08, 0.08, 2.0, 0.13, 0x8a5a2e, { collide: false, shadow: false, rect: false });
        this.addBox(doorX, zz + sg * 0.07, floorY + 0.1, 1.85, 0.16, 0.2, 0x9a8d78, { collide: false, rect: false });
        // 封闭房的门是实心装饰门板，墙体碰撞完整。
      }
    }
    // 窗户：朝街/朝院，实墙上的凹口观感
    const winColor = 0x5a4634;
    for (const floorBase of (h.floors === 2 ? [floorY, floor2Y] : [floorY])) {
      const wy = floorBase + 1.42;
      // 前立面
      const frontWinXs = h.open && floorBase === floorY ? [h.x - h.w * 0.31, h.x + h.w * 0.31] : [h.x - h.w * 0.27, h.x + h.w * 0.27];
      for (const wx of frontWinXs) {
        if (upperHole && floorBase === floor2Y && wx > upperHole.a - 0.5 && wx < upperHole.b + 0.5) continue;
        this.addWindowDecal(wx, wy, frontZ, 1.2, 1.25, true, frontSign, winColor);
        this.addShutterWindow(wx, wy, frontZ, frontSign, 1.2, 1.25, style.shutter, style.trim, style.flowers && floorBase === floorY);
      }
      // 后立面
      for (const wx of [h.x - h.w * 0.26, h.x + h.w * 0.26]) {
        if (h.open && floorBase === floorY && Math.abs(wx - doorX) < doorW / 2 + 0.5) continue;
        this.addWindowDecal(wx, wy, backZ, 1.1, 1.2, true, backSign, winColor);
      }
      // 两侧山墙
      for (const [wx, sg] of [[xMin, -1], [xMax, 1]] as [number, number][]) {
        this.addWindowDecal(wx, wy, h.z, 1.15, 1.2, false, sg, winColor);
        if (h.floors === 2) this.addWindowDecal(wx, floor2Y + 1.42, h.z - 1.7, 0.85, 1.05, false, sg, winColor);
      }
    }
    if (upperHole) {
      // 开窗框（真开口，无玻璃/无挡板）
      const zc = frontZ + frontSign * 0.02;
      for (const dy of [upperHole.y0 - 0.06, upperHole.y1 + 0.06]) this.addBox((upperHole.a + upperHole.b) / 2, zc, dy, upperHole.b - upperHole.a + 0.26, 0.12, t + 0.14, COLORS.woodDark, { collide: false, rect: false });
      for (const dx of [upperHole.a - 0.06, upperHole.b + 0.06]) this.addBox(dx, zc, (upperHole.y0 + upperHole.y1) / 2, 0.12, upperHole.y1 - upperHole.y0 + 0.1, t + 0.14, COLORS.woodDark, { collide: false, rect: false });
      this.addBox((upperHole.a + upperHole.b) / 2, frontZ + frontSign * 0.18, upperHole.y0 - 0.01, upperHole.b - upperHole.a + 0.35, 0.1, 0.42, COLORS.woodDark, { collide: false, rect: false });
    }

    // 二层楼板（留楼梯井）+ 楼梯（10 级，0.295m/级）
    let stairXMin = 0, stairXMax = 0, stairZStart = 0, stairTopZ = 0;
    if (h.floors === 2) {
      const innerX0 = xMin + t, innerX1 = xMax - t, innerZ0 = zMin + t, innerZ1 = zMax - t;
      const holeX0 = xMax - 2.35;
      const stairRun = 0.35, stairRise = H / 10;
      stairXMin = holeX0 + 0.02; stairXMax = innerX1;
      stairZStart = zMax - 1.15;
      stairTopZ = stairZStart - stairRun * 10;
      const holeZ0 = stairTopZ - 0.45, holeZ1 = stairZStart + 0.5;
      const slabT = 0.22;
      // 西侧整块 + 楼梯井北/南剩余板块
      this.addBoxBounds(innerX0, holeX0, innerZ0, innerZ1, floor2Y - slabT, floor2Y, 0xb49b78, { collide: true });
      this.addBoxBounds(holeX0, innerX1, innerZ0, clamp(holeZ0, innerZ0, innerZ1), floor2Y - slabT, floor2Y, 0xb49b78, { collide: true });
      this.addBoxBounds(holeX0, innerX1, clamp(holeZ1, innerZ0, innerZ1), innerZ1, floor2Y - slabT, floor2Y, 0xb49b78, { collide: true });
      // 楼梯实体（可被 support 逐级踩上）
      for (let i = 0; i < 10; i++) {
        const zf = stairZStart - i * stairRun;
        const zb = zf - stairRun;
        const topY = floorY + (i + 1) * stairRise;
        this.addBoxBounds(stairXMin, stairXMax, zb, zf, floorY - 0.15, topY, i % 2 === 0 ? 0x9c815e : 0x8d7252, { collide: true });
      }
      // 二楼栏杆（视觉，楼梯井西缘）
      this.addBox(holeX0 + 0.04, (holeZ0 + holeZ1) / 2, floor2Y, 0.12, 0.95, holeZ1 - holeZ0, COLORS.woodDark, { collide: false, rect: false });
    }

    // 坡屋顶（山墙三棱柱）+ 瓦面斜板/屋脊/博风板/檐口/烟囱；屋顶用近似实体包络做挡弹/挡爆碰撞
    const roofH = h.floors === 2 ? 2.55 : 2.15;
    this.insts.push({ kind: 'prism', x: h.x, y: eaveY, z: h.z, sx: h.w + 0.95, sy: roofH, sz: h.d + 0.95, color: h.roof });
    this.addBox(h.x, h.z, eaveY - 0.12, h.w + 1.05, 0.16, h.d + 1.05, backLight(h.roof), { collide: false, rect: false });
    this.addBoxBounds(xMin - 0.45, xMax + 0.45, zMin - 0.45, zMax + 0.45, eaveY, eaveY + roofH, h.roof, { cover: undefined, collide: true, shadow: true });
    const darkRoof = this.tintColor(h.roof, 0.72);
    this.addRoofDetails(h, eaveY, roofH, floorY, padY, frontZ, frontSign, style.trim, darkRoof, stone);
    if (h.id !== 'CG') {
      const chx = h.x - h.w * 0.25, chz = h.z + h.d * 0.16;
      const chBase = eaveY + roofH * 0.45;
      this.addBox(chx, chz, chBase, 0.62, 2.0, 0.62, 0x9b7d67, { collide: false, rect: false });
      this.addBox(chx, chz, chBase + 1.94, 0.76, 0.16, 0.76, 0x7d6555, { collide: false, rect: false });
      this.addBox(chx, chz, chBase + 0.55, 0.68, 0.14, 0.68, 0x8f6f5c, { collide: false, rect: false });
    }
    // 门廊 / 商铺遮棚 / 店招（按临街立面成组）
    if (style.awning) {
      const yWall = floorY + 2.30;
      this.addShopAwning(h.x, frontZ, frontSign, style.awningW ?? 4.8, yWall, style.awningD ?? 1.45, style.awning[0], style.awning[1]);
      if (style.sign) this.addShopSign(h.x, frontZ, frontSign, floorY + 2.34, Math.min(2.8, h.w * 0.36), style.sign[0], style.sign[1]);
      const step1Z = frontZ + frontSign * (t / 2 + 0.27), step2Z = frontZ + frontSign * (t / 2 + 0.68);
      const st1Base = this.groundMinAt(doorX, step1Z, doorW + 0.52, 0.44, 0) - 0.004;
      const st2Base = this.groundMinAt(doorX, step2Z, doorW + 0.72, 0.38, 0) - 0.004;
      this.addBox(doorX, step1Z, st1Base + 0.075, doorW + 0.52, 0.16, 0.44, 0x9a9284, { collide: false, rect: false });
      this.addBox(doorX, step2Z, st2Base + 0.04, doorW + 0.72, 0.09, 0.38, 0x8e877a, { collide: false, rect: false });
      this.auditGround('door-step', doorX, step1Z, doorW + 0.52, 0.44, 0, st1Base);
      this.auditGround('door-step', doorX, step2Z, doorW + 0.72, 0.38, 0, st2Base);
    } else if (style.porch) {
      this.addPorch(doorX, frontZ, frontSign, floorY, doorW, doorH, style.trim, style.canopy, t);
    }

    // 每栋临街房专属院落/生活细节（成组摆放，不占主街与 nav 通道）
    switch (h.id) {
      case 'N1':
        this.addWoodpile(-181.8, 26.9, 2.2, true);
        this.groundCyl('barrel', -184.7, 26.6, 0.34, 0.92, 0x4f5d63, { cover: 'low' });
        break;
      case 'N2':
        this.addClothesline(-167.0, -160.5, 11.3, padY + 2.35);
        break;
      case 'N3':
        this.crate(-153.9, 21.2, ridgeTerrain(-153.9, 21.2), 0.9, COLORS.wood);
        this.groundCyl('barrel', -146.2, 21.2, 0.36, 0.95, 0x4d5f68, { cover: 'low' });
        break;
      case 'N4': {
        this.addWoodpile(-143.4, 16.6, 2.5, false);
        const sb = this.groundMinAt(-143.4, 16.6, 1.6, 3.0);
        for (const pz of [15.2, 18.0]) this.addPorchPost(-143.4, pz, sb + 2.05, 0.14, 0x624a35, 'shed-post');
        this.tilted(-143.4, sb + 2.13, 16.6, 1.75, 0.08, 3.15, 0x75665a, 0, 0.18);
        break;
      }
      case 'N5':
        this.crate(-127.6, 14.8, ridgeTerrain(-127.6, 14.8), 0.82, COLORS.woodDark);
        this.groundCyl('barrel', -119.0, 16.4, 0.36, 0.95, 0x4f5d63, { cover: 'low' });
        break;
      case 'S1':
        this.addPlanter(-178.4, 39.7, 1.3, 0.48);
        this.addPlanter(-169.6, 39.7, 1.3, 0.48);
        this.groundCyl('barrel', -180.1, 44.5, 0.36, 0.95, 0x4d5f68, { cover: 'low' });
        break;
      case 'S2':
        this.addPlanter(-161.6, 37.35, 1.25, 0.45);
        this.addPlanter(-154.6, 37.35, 1.25, 0.45);
        break;
      case 'S3':
        this.addBench(-141.8, 35.4, true);
        this.addPlanter(-146.3, 35.75, 1.25, 0.45);
        this.addPlanter(-139.7, 35.75, 1.0, 0.45);
        break;
      case 'S4': {
        this.addPlanter(-132.7, 30.3, 1.4, 0.46);
        const fenceBase = ridgeTerrain(-136.7, 33.9) - 0.03;
        for (const pz of [32.7, 35.1]) this.addPorchPost(-136.7, pz, fenceBase + 1.15, 0.16, 0x6a513b, 'fence-post');
        for (const ry of [0.42, 0.92]) this.addBox(-136.7, 33.9, fenceBase + ry, 0.08, 0.10, 2.3, 0x7b5c3c, { collide: false, rect: false });
        for (let i = 0; i < 5; i++) this.addBox(-136.7, 33.0 + i * 0.45, fenceBase, 0.07, 1.02, 0.18, i % 2 ? 0x8a6a46 : 0x9a7850, { collide: false, rect: false });
        break;
      }
      case 'CG': {
        const mastBase = eaveY + roofH * 0.72;
        this.addCyl(h.x + 1.45, h.z, mastBase, 0.06, 3.2, 0x3e444b, { collide: false });
        this.addBox(h.x + 1.45, h.z, mastBase + 2.15, 1.30, 0.08, 0.08, 0x3e444b, { collide: false, rect: false });
        this.addBox(h.x + 1.45, h.z, mastBase + 2.75, 0.90, 0.07, 0.07, 0x3e444b, { collide: false, rect: false });
        this.addBox(h.x + 1.45, h.z, mastBase + 1.55, 0.30, 0.52, 0.26, 0x30363d, { collide: false, rect: false });
        break;
      }
    }
    this.mapRects.push({ minX: xMin, maxX: xMax, minZ: zMin, maxZ: zMax });
  }

  private buildTownA(): void {
    for (const h of RIDGE_TOWN_HOUSES_DEF) this.buildHouse(h);

    // 镇口/主街标识：木牌坊立柱（不挡主街）
    const gy = ridgeTerrain(-193, 35);
    for (const dz of [-3.8, 3.8]) {
      this.groundBox('town-sign', -193, 35 + dz, 0.28, 4.4, 0.28, COLORS.woodDark, { collide: true, rect: false });
    }
    this.addBox(-193, 35, gy + 4.3, 0.4, 0.45, 8.4, 0x7a4d2a, { collide: false, rect: false });
    this.addBox(-193, 35, gy + 3.35, 0.26, 0.75, 3.8, 0xd5c39c, { collide: false, rect: false });

    // 修车铺：宽门 + 柱梁 + 低坡棚顶（棚顶不悬空）+ 工作台/油桶
    const sx = -118, sz = 34, sy = 4.62;
    const shopFloor = sy + 0.13;
    const shX0 = -123.4, shX1 = -112.6, shZ0 = 29.8, shZ1 = 37.6;
    this.auditBox('shop-foundation', sx, sz, sy - 0.45, shX1 - shX0 + 0.4, shZ1 - shZ0 + 0.4);
    this.addBoxBounds(shX0 - 0.2, shX1 + 0.2, shZ0 - 0.2, shZ1 + 0.2, sy - 0.45, sy, 0x8f887c, {});
    this.addBoxBounds(shX0, shX1, shZ0, shZ1, sy, shopFloor, 0x9b9a92, { collide: false });
    this.colliders.push({ kind: 'box', minX: shX0, maxX: shX1, minZ: shZ0, maxZ: shZ1, x: sx, z: sz, r: 6, minY: sy - 0.05, maxY: shopFloor, cover: undefined });
    const postH = 4.05;
    // 前脸只留两侧柱（中柱会挡住宽门通道）；后墙保留中柱
    for (const px of [shX0 + 0.35, shX1 - 0.35]) for (const pz of [shZ0 + 0.3, shZ1 - 0.3]) this.addBox(px, pz, shopFloor, 0.34, postH, 0.34, 0x7a5b3a, { collide: true, cover: 'high', rect: false });
    this.addBox(sx, shZ1 - 0.3, shopFloor, 0.34, postH, 0.34, 0x7a5b3a, { collide: true, cover: 'high', rect: false });
    // 后墙 / 两侧半墙（前脸敞开通车）
    this.addBoxBounds(shX0, shX1, shZ1 - 0.35, shZ1, shopFloor, shopFloor + postH + 0.1, 0xb2a390, { cover: 'high' });
    for (const wx of [shX0, shX1 - 0.3]) this.addBoxBounds(wx, wx + 0.3, shZ0 + 2.6, shZ1, shopFloor, shopFloor + 2.2, 0xac9d88, { cover: 'high' });
    // 横梁/檩条
    for (const pz of [shZ0 + 0.3, (shZ0 + shZ1) / 2, shZ1 - 0.3]) this.addBox(sx, pz, shopFloor + postH, shX1 - shX0 + 0.3, 0.28, 0.26, COLORS.woodDark, { collide: false, rect: false });
    // 棚顶（低坡三棱柱 + 遮挡碰撞）
    this.insts.push({ kind: 'prism', x: sx, y: shopFloor + postH + 0.15, z: sz, sx: shX1 - shX0 + 1.1, sy: 1.45, sz: shZ1 - shZ0 + 1.0, color: 0x7a6b5e });
    this.addBoxBounds(shX0 - 0.5, shX1 + 0.5, shZ0 - 0.5, shZ1 + 0.5, shopFloor + postH + 0.15, shopFloor + postH + 1.55, 0x72655a, { collide: true, cover: undefined, shadow: true });
    // 修车铺棚顶瓦面/脊线 + 前檐木封板
    {
      const roofY = shopFloor + postH + 0.15, roofH2 = 1.45;
      const rw2 = shX1 - shX0 + 1.1, rd2 = shZ1 - shZ0 + 1.0, run2 = rd2 / 2, L2 = Math.hypot(run2, roofH2), ang2 = Math.atan2(roofH2, run2);
      for (const s of [-1, 1] as const) {
        this.tilted(sx, roofY + roofH2 / 2 + 0.05, sz + s * run2 / 2, rw2 + 0.06, 0.09, L2 + 0.05, s > 0 ? 0x7f7164 : 0x6d6055, s > 0 ? ang2 : -ang2);
      }
      this.addBox(sx, sz, roofY + roofH2 + 0.07, rw2 + 0.18, 0.15, 0.42, 0x54483f, { collide: false, rect: false });
      for (let i = 0; i < 7; i++) {
        const rx = shX0 + 0.5 + i * ((shX1 - shX0 - 1.0) / 6);
        this.addBox(rx, sz - run2 - 0.01, roofY - 0.09, 0.16, 0.17, 0.62, 0x5b4431, { collide: false, rect: false });
      }
      // 前檐招牌加边框和彩条，棚口两侧挂油桶灯
      this.addBox(sx, shZ0 - 0.22, shopFloor + 3.06, 4.55, 0.94, 0.10, 0x4d3928, { collide: false, rect: false });
      this.addBox(sx, shZ0 - 0.28, shopFloor + 3.22, 4.15, 0.62, 0.06, 0xd8c38e, { collide: false, rect: false });
      for (let i = 0; i < 4; i++) this.addBox(sx - 1.35 + i * 0.9, shZ0 - 0.315, shopFloor + 3.42, 0.42, 0.20, 0.035, i % 2 ? 0x8a3d32 : 0x5f4a36, { collide: false, rect: false });
      this.addBox(shX1 - 0.35, shZ0 - 0.3, shopFloor + 2.55, 0.16, 0.40, 0.16, 0xf1d28a, { collide: false, rect: false });
      this.addBox(shX0 + 0.35, shZ0 - 0.3, shopFloor + 2.55, 0.16, 0.40, 0.16, 0xf1d28a, { collide: false, rect: false });
    }
    this.mapRects.push({ minX: shX0, maxX: shX1, minZ: shZ0, maxZ: shZ1 });
    // 棚内工作台/木箱/油桶（靠东侧，不挡中线通道）
    this.auditSurfaceY = shopFloor;
    this.auditBox('shop-workbench', shX1 - 1.15, 34.2, shopFloor, 1.35, 4.2);
    this.addBox(shX1 - 1.15, 34.2, shopFloor, 1.35, 0.95, 4.2, 0x6f5a43, { cover: 'low', rect: false });
    // 工作台工具盒/机油罐（放在台面上）
    this.addBox(shX1 - 1.15, 32.4, shopFloor + 0.95, 0.65, 0.30, 0.38, 0x8b3f35, { collide: false, rect: false });
    for (let i = 0; i < 3; i++) this.addCyl(shX1 - 1.15, 34.5 + i * 0.55, shopFloor + 0.95, 0.13, 0.34, i % 2 ? 0x5a6d78 : 0x7c613f, { collide: false });
    this.crate(-113.4, 31.2, shopFloor, 1.15);
    this.crate(-113.3, 36.8, shopFloor, 1.05, COLORS.containerTeal);
    for (const [bx, bz] of [[-121.9, 31.0], [-122.0, 31.9], [-121.8, 35.8]] as [number, number][]) {
      this.auditBox('shop-barrel', bx, bz, shopFloor, 0.84, 0.84);
      this.addCyl(bx, bz, shopFloor, 0.42, 1.15, 0x445b6a, { cover: 'low' });
    }
    // 后墙工具板 + 置物架 + 轮胎堆（都在修车棚台面/墙体上）
    this.addBox(sx, shZ1 - 0.47, shopFloor + 1.75, 4.8, 0.95, 0.08, 0x54402f, { collide: false, rect: false });
    for (let i = 0; i < 5; i++) {
      const tx = sx - 1.8 + i * 0.9;
      this.addBox(tx, shZ1 - 0.53, shopFloor + 1.92, i % 2 ? 0.14 : 0.36, i % 2 ? 0.52 : 0.16, 0.045, 0x9aa1a6, { collide: false, rect: false });
      if (i % 2 === 0) this.addBox(tx + 0.16, shZ1 - 0.53, shopFloor + 1.86, 0.14, 0.62, 0.045, 0x9aa1a6, { collide: false, rect: false });
    }
    this.addBox(-120.7, shZ1 - 0.82, shopFloor + 1.42, 2.15, 0.10, 0.40, 0x795937, { collide: false, rect: false });
    for (const bx of [-121.5, -119.9]) this.addBox(bx, shZ1 - 0.82, shopFloor + 1.16, 0.10, 0.26, 0.30, 0x5b402c, { collide: false, rect: false });
    for (let i = 0; i < 3; i++) this.addCyl(-121.2 + i * 0.42, shZ1 - 0.82, shopFloor + 1.52, 0.14, 0.32, i % 2 ? 0xd8b64a : 0x516a77, { collide: false });
    this.auditBox('tire-stack', -116.0, 30.9, shopFloor, 0.90, 0.90);
    for (let i = 0; i < 3; i++) this.addCyl(-116.0, 30.9, shopFloor + i * 0.21, 0.44, 0.20, i === 1 ? 0x3b3e43 : 0x2d3034, { collide: false });
    this.auditSurfaceY = null;
    // 修车铺外招牌/轮胎堆（取代旧单块招牌，已在棚檐上做彩条招牌）
    const tb = this.groundCyl('tire-stack', -122.7, 28.55, 0.44, 0.52, 0x30343a, { collide: false, cover: 'low' });
    for (let i = 0; i < 2; i++) this.addCyl(-122.7, 28.55, tb + 0.52 + i * 0.19, 0.44, 0.18, i === 0 ? 0x3c4045 : 0x2d3034, { collide: false });

    // 院落/巷道挡土墙与矮墙（留出所有 nav 巷口）
    const walls: [number, number, number, boolean, number][] = [
      [-186, 44, 11.5, false, 1.35],
      [-172, 38.2, 3.6, true, 1.15],
      [-161, 37.6, 3.4, true, 1.05],
      [-136, 37.2, 3.1, true, 1.1],
      [-166, 10.6, 4.2, true, 1.25],
      [-143, 9.8, 4.0, true, 1.2],
      [-115, 44.0, 3.8, true, 1.05],
      [-110, 19.0, 4.5, true, 1.35],
    ];
    for (const [x, z, len, alongX, h] of walls) {
      const gy2 = ridgeTerrain(x, z);
      this.wall(x, z, gy2 - 0.25, len, alongX, 0xb0a48f, h + 0.25, h < 1.2 ? 'low' : 'high');
      // 院墙端头加石柱，把后院围墙成组收口
      if (alongX) {
        this.addWallPier(x - len / 2, z, h, 0xa59b88);
        this.addWallPier(x + len / 2, z, h, 0xa59b88);
      } else {
        this.addWallPier(x, z - len / 2, h, 0xa59b88);
        this.addWallPier(x, z + len / 2, h, 0xa59b88);
      }
    }
    // 后院晾衣/木棚/柴堆等小尺度院落细节（让屋顶之间有生活感）
    for (const [px, pz] of [[-182, 51], [-154, 55], [-136, 50], [-168, 13], [-142, 12], [-127, 54]] as [number, number][]) {
      this.crate(px, pz, ridgeTerrain(px, pz), 0.95, COLORS.woodDark);
    }
    for (const [px, pz] of [[-166, 44], [-150, 48], [-184, 39]] as [number, number][]) {
      const y = ridgeTerrain(px, pz);
      this.sandbag(px, pz, y, 2.9, true);
    }
    // 主街首段不再放挡路沙袋：把街边掩体移到 N1/N2 巷口口袋与 S3 门前院角，出生直线与 nav 主链净空
    this.sandbag(-171, 21, ridgeTerrain(-171, 21), 2.2, false);
    this.sandbag(-147, 34.5, ridgeTerrain(-147, 34.5), 2.4, true);
    this.sandbag(-142, 32.2, ridgeTerrain(-142, 32.2), 2.6, true);
    // 村镇街道家具：路灯 / 长椅 / 花箱 / 广场集市细节（全部贴地、避开 nav 主链）
    this.addLampPost(-187.2, 40.6);
    this.addLampPost(-167.6, 39.5);
    this.addLampPost(-153.4, 34.6);
    this.addBench(-181.9, 39.4, true);
    this.addBench(-124.2, 15.35, true); // N5 咖铺门前长椅
    this.addPlanter(-154.0, 31.8, 1.25, 0.44);
  }

  /* ---------- 其他据点 ---------- */
  private buildPumpB(): void {
    // 泵站建筑群全部按最终地形落底（旧版依赖硬编码 pad 导致罐体/桶悬空 1.7–10.3m）
    this.hutSolid(-60, -88.6, 14.55, 8.6, 6.2, COLORS.concrete, COLORS.roofBlue, 3.6);
    this.groundBox('pump-generator', -45.5, -89.5, 1.5, 2.5, 6.2, COLORS.metalDark, { collide: true, cover: 'high', rect: true });
    for (const dz of [-1.8, 0, 1.8]) this.groundCyl('pump-pipe', -45.5, -89.5 + dz, 0.42, 4.1, COLORS.metal, { cover: 'low' });
    this.groundCyl('pump-tank', -42, -73.5, 2.0, 4.6, 0xcfd6dc, { cover: 'high' }, true);
    this.groundCyl('pump-tank', -53, -92.0, 1.6, 3.6, 0xd8b64a, { cover: 'high' }, true);
    this.wall(-52, -96, 14.55, 6.2, true, COLORS.concrete, 2.0);
    this.wall(-66, -80, 14.55, 4.6, false, COLORS.concrete, 1.9);
    this.sandbag(-47, -75, 14.55, 3.6, false);
    this.sandbag(-37, -81, 14.55, 3.2, false);
    this.crate(-55, -73, 14.55, 1.25, COLORS.containerTeal);
    this.explosive(-40, -88, 14.55);
    this.explosive(-48, -86, 14.55);
    // 泵站上坡弯道沙袋
    this.sandbag(-72, -68, ridgeTerrain(-72, -68), 3.4, true);
    this.sandbag(-20, -94, ridgeTerrain(-20, -94), 3.2, true);
  }
  private hutSolid(x: number, z: number, y: number, w: number, d: number, wall: number, roof: number, h = 3.2): void {
    const y0 = Math.min(y, this.groundMinAt(x, z, w, d) - 0.04);
    this.auditGround('hut', x, z, w, d, 0, y0, y0 + h);
    // 落地混凝土基座（下探到最低地面以下，挡住建筑底部与坡面的缝）
    this.addBox(x, z, y0 - 0.24, w + 0.42, 0.34, d + 0.42, 0x7f786c, { collide: false, rect: false });
    this.addBox(x, z, y0, w, h, d, wall, { cover: 'high', rect: true });
    this.insts.push({ kind: 'prism', x, y: y0 + h, z, sx: w + 0.9, sy: 1.9, sz: d + 0.9, color: roof });
    this.addBoxBounds(x - w / 2 - 0.45, x + w / 2 + 0.45, z - d / 2 - 0.45, z + d / 2 + 0.45, y0 + h, y0 + h + 1.9, roof, { cover: undefined });
    this.addBox(x - w * 0.25, z - d * 0.15, y0 + h + 0.8, 0.5, 1.7, 0.5, 0x99836a, { collide: false, rect: false });
    this.mapRects.push({ minX: x - w / 2, maxX: x + w / 2, minZ: z - d / 2, maxZ: z + d / 2 });
  }
  private buildFreightD(): void {
    this.hutSolid(58, 77, 1.1, 11.0, 7.2, COLORS.warehouseWood, COLORS.roofRed, 3.9);
    this.hutSolid(31, 93, 1.1, 7.2, 5.4, COLORS.brick, COLORS.roofWhite, 3.3);
    this.groundBox('d-platform', 45, 88, 20, 0.75, 2.4, COLORS.concrete, { collide: false, rect: false });
    // 两节货车厢错开留出中央通道（按各自占地最低地面落底）
    this.groundBox('railcar', 25, 88, 7.5, 2.6, 2.4, 0x3b74d6, { collide: true, cover: 'high', rect: true });
    this.groundBox('railcar', 67, 86, 7.5, 2.6, 2.4, 0xcf5a4c, { collide: true, cover: 'high', rect: true });
    this.container(53, 91, 1.1, COLORS.containerTeal, 0.06);
    this.crate(38, 78, 1.1, 1.3);
    this.crate(41, 85, 1.1, 1.15);
    this.sandbag(36, 84, 1.1, 3.4, true);
    this.sandbag(70, 72, ridgeTerrain(70, 72), 3.2, true);
    this.explosive(60, 83, 1.1);
    this.explosive(30, 82, 1.1);
    // 铁路站台边沿（靠近路堤但不挡涵洞）
    this.groundBox('station-platform', 64, 99, 10.0, 0.9, 2.2, COLORS.concreteDark, { collide: true, cover: 'low', rect: false });
  }
  private buildYardE(): void {
    // 料场建筑/集装箱全部收进 E_yard 平台或按最终地形落底（旧版 (166,-16)/(136,-10) 悬空 2m+）
    this.hutSolid(159.5, -15.5, 5.7, 9.0, 6.4, COLORS.concrete, COLORS.roofBlue, 3.8);
    this.hutSolid(132, -36, 5.7, 7.0, 5.4, COLORS.warehouseWood, COLORS.roofRed, 3.2);
    this.container(160, -33.5, 5.7, COLORS.containerBlue, 0);
    this.container(170, -24, 5.7, COLORS.containerRed, 0.05);
    this.container(141, -31.5, 5.7, COLORS.containerTeal, -0.04);
    // 黄色龙门吊（采石料场装车地标）
    for (const [dx, dz] of [[-6, -4], [6, -4], [-6, 4], [6, 4]]) {
      this.groundBox('gantry-post', 150 + dx, -24 + dz, 0.55, 9.0, 0.55, COLORS.yellow, { collide: true, rect: false, cover: 'high' });
    }
    const gy = this.groundMinAt(150, -24, 14.5, 10.0) - 0.02;
    this.addBox(150, -24, gy + 9.0, 14.5, 0.7, 10.0, COLORS.yellow, { collide: false, rect: false });
    this.addBox(150, -24, gy + 9.55, 1.0, 0.45, 8.8, COLORS.metalDark, { collide: false, rect: false });
    this.sandbag(158, -6, ridgeTerrain(158, -6), 3.2, false);
    this.sandbag(164, -32, 5.7, 3.0, false);
    this.crate(143, -18, 5.7, 1.2, COLORS.wood);
    this.explosive(157, -31, 5.7);
    this.explosive(139, -14, ridgeTerrain(139, -14));
    // 采石场台阶安全土堤/台阶边缘低石墙（不挡主路）
    for (const [wx, wz, len, alongX] of [[129, -4, 6.5, false], [163, 26, 7.0, true], [181, 10, 6.0, false]] as [number, number, number, boolean][]) {
      this.wall(wx, wz, ridgeTerrain(wx, wz) - 0.2, len, alongX, 0x8f8879, 1.3, 'low');
    }
  }
  private buildBases(): void {
    for (const [sx, bx, bz, py] of [[-1, -226, 35, 1.7], [1, 230, -35, 7.3]] as [number, number, number, number][]) {
      this.groundBox('base-platform', bx, bz, 14, 0.22, 11, 0x9aa3ad, { collide: false, rect: false }, 0.06);
      this.wall(bx + sx * 8, bz, py, 12, false, COLORS.concrete, 2.2);
      this.wall(bx + sx * 4, bz - 6, py, 9.0, true, COLORS.concrete, 2.2);
      this.wall(bx + sx * 4, bz + 6, py, 9.0, true, COLORS.concrete, 2.2);
      for (const dz of [-3.0, 0.2, 3.2]) this.container(bx + sx * 2.4, bz + dz, py, dz < -1 ? COLORS.containerBlue : dz > 2 ? COLORS.containerTeal : COLORS.containerRed, Math.PI / 2);
      this.crate(bx - sx * 4, bz + 4.6, py, 1.2, COLORS.wood);
    }
  }
  private buildCoverAndLandmarks(): void {
    // 西镇水塔（远景地标）：四腿落地 + 水箱 + 红顶
    const ty = RIDGE_TOWER.baseY;
    for (const [dx, dz] of [[-2.4, -2.4], [2.4, -2.4], [-2.4, 2.4], [2.4, 2.4]] as [number, number][]) {
      const lx = RIDGE_TOWER.x + dx, lz = RIDGE_TOWER.z + dz;
      const base = this.groundMinAt(lx, lz, 0.42, 0.42) - 0.04;
      const legTop = ty + 14.0;
      this.auditGround('tower-leg', lx, lz, 0.42, 0.42, 0, base);
      this.addBox(lx, lz, base, 0.42, legTop - base, 0.42, 0x8a6a48, { collide: true, rect: false, cover: 'high' });
    }
    for (const yy of [5.2, 9.8]) {
      this.addBox(RIDGE_TOWER.x - 2.4, RIDGE_TOWER.z, ty + yy, 0.42, 0.24, 4.8, 0x7a5b3a, { collide: false, rect: false });
      this.addBox(RIDGE_TOWER.x + 2.4, RIDGE_TOWER.z, ty + yy, 0.42, 0.24, 4.8, 0x7a5b3a, { collide: false, rect: false });
    }
    this.addCyl(RIDGE_TOWER.x, RIDGE_TOWER.z, ty + 13.2, 3.4, 5.2, 0xdfe7ee, { collide: true, cover: 'high' });
    this.addCone(RIDGE_TOWER.x, RIDGE_TOWER.z, ty + 18.4, 3.7, 2.8, W3.terracottaDark);
    this.mapRects.push({ minX: RIDGE_TOWER.x - 3.4, maxX: RIDGE_TOWER.x + 3.4, minZ: RIDGE_TOWER.z - 3.4, maxZ: RIDGE_TOWER.z + 3.4 });

    // 山口路肩/斜向路堤沙袋（可蹲伏探头看桥，不封主路）
    // 第 4 项为可选长度（默认 3.2m）：原 [-108,9,true] 跨陡坡四段埋地，移到西支脊顶南肩 (-103,12.5) 并顺等高线缩短到 2.4m
    const coverSpots: [number, number, boolean, number?][] = [
      [-103, 12.5, true, 2.4], [-98, -15, true], [-84, -20, true], [-62, -10, true], [-46, -18, true],
      [-29, -17, true], [-13, -10, false],
      [31, 0, false], [36, 22, true], [46, 12, true], [58, 12, true], [72, 6, true],
      [88, -12, true], [108, -18, true], [124, -25, true], [158, -29, true], [170, -34, true],
      [182, -41, true], [193, -28, true],
      [36, 94, true], [60, 96, true], [76, 102, true], [96, 100, true],
      [-60, 66, true], [-72, 56, true], [-98, 72, true], [-120, 58, true],
      [-42, -95, true], [-61.5, -72, false, 2.4], [-28, -102, true], [20, -94, true], [44, -76, true],
      [-101, 44, false],
    ];
    for (const [x, z, alongX, len] of coverSpots) {
      const gy = ridgeTerrain(x, z);
      if (alongX) this.sandbag(x, z, gy, len ?? 3.2, true);
      else this.sandbag(x, z, gy, len ?? 3.2, false);
    }
    // 暴露开阔地（西镇与南线之间）仅少量低掩体，方便验证“树带边界/开阔地”
    this.sandbag(-84, 42, ridgeTerrain(-84, 42), 3.4, false);
    this.sandbag(-58, 34, ridgeTerrain(-58, 34), 3.6, true);
    this.crate(-52, 35, ridgeTerrain(-52, 35), 1.2, COLORS.woodDark);
    // C 桥头院（WOBBLE-004）：北墙留 8m 高路入口，西侧正面保留反斜坡缺口，南侧低路从桥西坡道绕出。
    const cy = 5.5;
    this.sandbag(-22, 0.5, cy, 3.0, true);
    this.crate(-18.5, -13.5, cy, 1.2, COLORS.wood);
    this.crate(-25.6, -14.1, cy, 1.15, COLORS.containerTeal);
    this.explosive(-19.5, -12.0, cy);
    const cWalls: [number, number, number, number, number][] = [
      // 北墙东段缩短到 x[-25,-17]，x[-33,-25] 留作高路北门；西段与西北折墙形成门柱。
      [-21, -17.4, 8.0, 0.55, 1.9], [-35.4, -16.8, 0.55, 3.2, 1.9], [-34.0, -17.0, 2.8, 0.55, 1.9],
      // 正面与高路之间的斜向胸墙（只作观察/侧射掩体，不挡正面入口）。
      [-32.8, -11.4, 0.55, 4.4, 1.15],
      // 桥西院墙：止于 z=-4.1，南侧留出低路桥侧出口（bridge_side_w→C_bridge_w）。
      [-15.1, -7, 0.55, 5.8, 1.5],
    ];
    for (const [wx, wz, ww, wd, wh] of cWalls) {
      this.wall(wx, wz, cy, Math.max(ww, wd), ww >= wd, 0xaba08d, wh, wh > 1.6 ? 'high' : 'low');
    }
    // 桥东岸小院掩体 + 东岸集结台（E_stage）掩体/哨棚/地标
    this.sandbag(27, -3, ridgeTerrain(27, -3), 3.2, true);
    this.crate(23, 10, ridgeTerrain(23, 10), 1.2, COLORS.containerRed);
    this.sandbag(36.2, 13.0, ridgeTerrain(36.2, 13.0), 2.8, false);
    this.crate(44.2, 14.2, ridgeTerrain(44.2, 14.2), 1.25, COLORS.containerTeal);
    this.crate(44.8, 21.6, ridgeTerrain(44.8, 21.6), 1.15, COLORS.wood);
    this.sandbag(38.2, 21.0, ridgeTerrain(38.2, 21.0), 3.0, true);
    this.hutSolid(37.0, 22.8, 4.6, 4.4, 3.4, 0xb9ad95, 0x7f7769, 2.7);

    // WOBBLE-004 正面反斜坡胸墙：rd_w3→front_trench 之间，路肩外可停步观察；不切断 nav 边。
    this.sandbag(-43.0, -13.4, ridgeTerrain(-43.0, -13.4), 2.8, true);
    this.groundBox('front-trench-rock', -37.0, -3.4, 2.6, 1.0, 1.35, 0x8b8477, { cover: 'low', rotY: -0.25, rect: false });
    this.sandbag(-32.6, -3.1, ridgeTerrain(-32.6, -3.1), 2.6, true);

    // 高路：B 山肩观察位 / 北坡下切掩体（只俯视 C 院/桥，低沟被 C 台地遮挡）。
    this.groundBox('high-obs-rock-a', -49.5, -34.5, 2.8, 1.15, 1.3, 0x898275, { cover: 'low', rotY: 0.2, rect: false });
    this.groundBox('high-obs-rock-b', -45.8, -30.6, 2.2, 1.05, 1.2, 0x7e786d, { cover: 'low', rotY: -0.3, rect: false });
    this.sandbag(-52.7, -31.2, ridgeTerrain(-52.7, -31.2), 2.8, false);
    this.sandbag(-40.8, -24.0, ridgeTerrain(-40.8, -24.0), 2.8, false);
    this.groundBox('high-gate-rock', -35.4, -19.0, 2.2, 1.0, 1.2, 0x8b8477, { cover: 'low', rotY: 0.35, rect: false });

    // 西侧冲沟低路：沟底/坡脚旧护栏与岩体，提供停步观察和受压回撤掩护；避开低路 nav 边。
    this.groundBox('low-gully-rock-a', -58.8, -5.0, 2.4, 1.05, 1.3, 0x807a6f, { cover: 'low', rotY: 0.28, rect: false });
    this.groundBox('low-gully-rock-b', -45.4, 4.4, 2.6, 1.0, 1.25, 0x8b8477, { cover: 'low', rotY: -0.48, rect: false });
    this.groundBox('low-gully-rail', -38.4, 13.8, 3.4, 0.78, 0.28, 0x777166, { cover: 'low', rotY: -0.08, rect: false });
    this.groundBox('low-gully-rock-c', -29.8, 10.4, 2.4, 0.95, 1.15, 0x7f796e, { cover: 'low', rotY: 0.18, rect: false });
    this.groundBox('low-gully-rock-d', -22.8, 13.2, 2.2, 0.9, 1.1, 0x898275, { cover: 'low', rotY: -0.4, rect: false });
    this.groundBox('low-exit-rock', -19.6, 4.6, 2.0, 1.0, 1.2, 0x817b70, { cover: 'low', rotY: 0.6, rect: false });
    this.sandbag(-12.0, 8.2, ridgeTerrain(-12.0, 8.2), 2.4, false);
  }

  private buildVegetation(): void {
    const trees: { x: number; z: number; s: number }[] = [];
    const rand = (n: number) => {
      const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    const navSegs: [number, number, number, number][] = RIDGE_NAV_EDGE_LABELS.map(([a, b]) => [NODES[NODE_ID[a]].x, NODES[NODE_ID[a]].z, NODES[NODE_ID[b]].x, NODES[NODE_ID[b]].z]);
    const nearNav = (x: number, z: number, r: number) => {
      for (const [ax, az, bx, bz] of navSegs) if (segNearest(x, z, ax, az, bx, bz).d < r) return true;
      return false;
    };
    const nearPad = (x: number, z: number, margin = 1.6) => {
      for (const p of RIDGE_PADS) if (Math.abs(x - p.x) < p.hw + margin && Math.abs(z - p.z) < p.hd + margin) return true;
      return false;
    };
    const inOpenField = (x: number, z: number) => x > -92 && x < -28 && z > 26 && z < 68;
    const inQuarry = (x: number, z: number) => Math.hypot(x - RIDGE_QUARRY.x, z - RIDGE_QUARRY.z) < 58;
    const addTree = (x: number, z: number, s: number) => {
      if (!ridgeInBounds(x, z, 4) || canalDist(x, z) < 13 || inQuarry(x, z)) return;
      if (nearPad(x, z, 1.8) || distToRidgeRoad(x, z) < 4.8 || nearNav(x, z, 3.0)) return;
      if (inOpenField(x, z)) return;
      for (const p of RIDGE_POINTS) if (Math.hypot(x - p.x, z - p.z) < 14) return;
      const slope = Math.hypot(ridgeTerrain(x + 1.5, z) - ridgeTerrain(x - 1.5, z), ridgeTerrain(x, z + 1.5) - ridgeTerrain(x, z - 1.5)) / 3;
      if (slope > 0.85) return;
      for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 2.9) return;
      trees.push({ x, z, s });
    };
    // 1) 北岭山脚与林带（山脚坡 3–20m 高度带成带分布）
    for (let i = 0; i < 620 && trees.length < 150; i++) {
      const x = lerp(-236, 240, rand(i * 3 + 1));
      const z = lerp(-138, -34, rand(i * 3 + 2));
      const y = ridgeTerrain(x, z);
      if (y < 2.5 || y > 24) continue;
      addTree(x, z, 0.85 + rand(i + 9) * 0.45);
    }
    // 2) 西支脊两坡与山口边缘
    for (let i = 0; i < 220 && trees.length < 205; i++) {
      const x = lerp(-134, -82, rand(i * 5 + 3));
      const z = lerp(-62, 56, rand(i * 5 + 4));
      if (Math.abs(x + 100) < 15 && Math.abs(z) < 22) continue; // 山口路面与侧沟净空
      addTree(x, z, 0.8 + rand(i + 13) * 0.38);
    }
    // 3) 村边/沟边/路弯树带
    for (let i = 0; i < 260 && trees.length < 255; i++) {
      const x = lerp(-210, 210, rand(i * 7 + 2));
      const z = lerp(-30, 148, rand(i * 7 + 5));
      // 留出刻意暴露的开阔地；村内及南线主路自动跳过
      addTree(x, z, 0.85 + rand(i + 17) * 0.35);
    }
    // 4) B 南侧果园（规则行列+抖动，树可作掩体）
    for (let gx = -34; gx <= -10; gx += 6.5) for (let gz = -68; gz <= -48; gz += 6.5) {
      addTree(gx + (rand(gx + gz) - 0.5) * 1.8, gz + (rand(gz - gx) - 0.5) * 1.8, 0.9);
    }
    // 5) 镇北/镇南少量院落树
    for (const [x, z, s] of [[-190, 8, 0.95], [-169, 6, 0.9], [-140, 3, 0.92], [-127, 47, 0.85], [-190, 63, 0.9], [-158, 62, 0.86], [-132, 62, 0.88]] as [number, number, number][]) {
      if (!ridgeInBounds(x, z, 3) || nearNav(x, z, 2.5) || distToRidgeRoad(x, z) < 3.8 || nearPad(x, z, 1.2)) continue;
      trees.push({ x, z, s });
    }
    const trunkGeo = new THREE.CylinderGeometry(0.19, 0.28, 2.4, 5);
    const leafGeo = new THREE.ConeGeometry(1.55, 3.8, 6);
    const leaf2Geo = new THREE.ConeGeometry(1.18, 3.0, 6);
    const trunkMat = new THREE.MeshLambertMaterial({ color: COLORS.treeTrunk });
    const leafMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const tMesh = new THREE.InstancedMesh(trunkGeo, trunkMat, trees.length);
    const lMesh = new THREE.InstancedMesh(leafGeo, leafMat, trees.length);
    const l2Mesh = new THREE.InstancedMesh(leaf2Geo, leafMat, trees.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
    trees.forEach((t, i) => {
      const base = this.groundMinAt(t.x, t.z, 0.56 * t.s, 0.56 * t.s) - 0.03;
      this.auditGround('tree', t.x, t.z, 0.56 * t.s, 0.56 * t.s, 0, base);
      const leafHex = i % 4 === 0 ? 0x72a95d : i % 4 === 1 ? 0x4f9351 : i % 4 === 2 ? 0x5a9c58 : 0x3f824b;
      p.set(t.x, base + 1.2 * t.s, t.z); sc.set(t.s, t.s, t.s); q.identity(); m4.compose(p, q, sc); tMesh.setMatrixAt(i, m4);
      p.set(t.x, base + 3.75 * t.s, t.z); sc.set(t.s, t.s, t.s); m4.compose(p, q, sc); lMesh.setMatrixAt(i, m4); col.setHex(leafHex); lMesh.setColorAt(i, col);
      p.set(t.x + 0.12, base + 5.65 * t.s, t.z - 0.1); sc.set(t.s * 0.9, t.s * 0.9, t.s * 0.9); m4.compose(p, q, sc); l2Mesh.setMatrixAt(i, m4); col.multiplyScalar(1.07); l2Mesh.setColorAt(i, col);
      // 树干碰撞（避免穿树；树带避开导航/道路/院落）
      const r = 0.27 * t.s;
      this.colliders.push({ kind: 'cyl', x: t.x, z: t.z, r, minX: t.x - r, maxX: t.x + r, minZ: t.z - r, maxZ: t.z + r, minY: base - 0.25, maxY: base + 2.5 * t.s, cover: undefined });
    });
    tMesh.castShadow = true; lMesh.castShadow = true; l2Mesh.castShadow = true;
    tMesh.instanceMatrix.needsUpdate = true; lMesh.instanceMatrix.needsUpdate = true; l2Mesh.instanceMatrix.needsUpdate = true;
    if (lMesh.instanceColor) lMesh.instanceColor.needsUpdate = true;
    if (l2Mesh.instanceColor) l2Mesh.instanceColor.needsUpdate = true;
    this.scene.add(tMesh, lMesh, l2Mesh);
    this.treeCount = trees.length;

    // 石块/采石场落石：低模 InstancedMesh + 真实低掩体碰撞
    const rocks: { x: number; z: number; s: number }[] = [];
    const addRock = (x: number, z: number, s: number) => {
      if (!ridgeInBounds(x, z, 4) || canalDist(x, z) < 9 || nearPad(x, z, 0.8) || distToRidgeRoad(x, z) < 4.2 || nearNav(x, z, 2.8)) return;
      for (const t of trees) if (Math.hypot(x - t.x, z - t.z) < 2.4) return;
      for (const r of rocks) if (Math.hypot(x - r.x, z - r.z) < 3.4) return;
      rocks.push({ x, z, s });
    };
    const rockSpots: [number, number, number][] = [
      [-80, -74, 1.2], [-72, -66, 0.9], [-58, -108, 1.2], [-30, -112, 1.1], [-14, -112, 0.9],
      [20, -112, 1.0], [38, -90, 1.25], [34, -70, 1.25], [82, -84, 1.1], [100, -76, 1.25], [130, -74, 1.2],
      [-112, -34, 1.15], [-94, -8, 1.0], [-86, 30, 1.15], [-93, 48, 0.95],
      [110, -28, 1.3], [116, 4, 1.2], [132, -38, 1.1], [138, 2, 1.25], [126, 24, 1.15],
      [156, 42, 1.2], [134, 52, 1.0], [178, 4, 1.3], [188, 30, 1.25], [182, 48, 1.05],
      [-18, 44, 0.9], [-36, 86, 1.0], [-76, 94, 1.1], [16, 104, 0.95], [96, 114, 1.05],
      [64, 150, 1.1], [112, 138, 1.2], [150, 118, 1.1], [206, 78, 1.25], [220, 30, 1.1],
      [-208, -12, 1.1], [-214, 72, 1.2], [-178, 82, 1.15], [-150, 104, 1.0],
    ];
    for (const [x, z, s] of rockSpots) addRock(x, z, s);
    const rg = new THREE.DodecahedronGeometry(1, 0);
    const rMat = new THREE.MeshLambertMaterial({ color: 0xffffff });
    const rMesh = new THREE.InstancedMesh(rg, rMat, rocks.length);
    rocks.forEach((r, i) => {
      const y = ridgeTerrain(r.x, r.z);
      p.set(r.x, y + r.s * 0.42, r.z);
      q.setFromEuler(new THREE.Euler(i * 0.7, i * 1.3, i * 0.4));
      sc.set(r.s * 1.15, r.s * 0.82, r.s * 0.95);
      // 用实际旋转缩放后的顶点最低点做支撑审计，避免把半埋岩石误报为悬空
      let localMinY = Infinity;
      const pa = rg.getAttribute('position');
      const tv = new THREE.Vector3();
      for (let vi = 0; vi < pa.count; vi++) {
        tv.fromBufferAttribute(pa, vi).multiply(sc).applyQuaternion(q);
        if (tv.y < localMinY) localMinY = tv.y;
      }
      // 若实际最低顶点高于占地最低地面（斜坡角点），继续下沉到贴地，保证不悬空
      const rockRot = i * 1.3;
      const rockGmin = this.groundMinAt(r.x, r.z, 2.0 * r.s, 2.0 * r.s, rockRot);
      const rockFloat = p.y + localMinY - (rockGmin - 0.02);
      if (rockFloat > 0) p.y -= rockFloat;
      this.auditGround('rock', r.x, r.z, 2.0 * r.s, 2.0 * r.s, rockRot, p.y + localMinY);
      m4.compose(p, q, sc); rMesh.setMatrixAt(i, m4);
      col.setHex(i % 3 === 0 ? 0x9e988c : i % 3 === 1 ? 0x88857c : 0xa8a08f); rMesh.setColorAt(i, col);
      const cr = r.s * 0.72;
      this.colliders.push({ kind: 'cyl', x: r.x, z: r.z, r: cr, minX: r.x - cr, maxX: r.x + cr, minZ: r.z - cr, maxZ: r.z + cr, minY: y - 0.15, maxY: y + r.s * 0.9, cover: 'low' });
    });
    rMesh.castShadow = true; rMesh.receiveShadow = true;
    rMesh.instanceMatrix.needsUpdate = true;
    if (rMesh.instanceColor) rMesh.instanceColor.needsUpdate = true;
    this.scene.add(rMesh);
    this.rockCount = rocks.length;
    let sig = 2166136261;
    for (const r of rocks) {
      sig ^= Math.round((r.x + 400) * 100) | 0; sig = Math.imul(sig, 16777619);
      sig ^= Math.round((r.z + 400) * 100) | 0; sig = Math.imul(sig, 16777619);
      sig ^= Math.round(r.s * 100) | 0; sig = Math.imul(sig, 16777619);
    }
    this.rockSignature = `${rocks.length}:${(sig >>> 0).toString(16)}`;
  }

  private buildClouds(): void {
    const mat = new THREE.MeshBasicMaterial({ color: 0xe9e7dd, transparent: true, opacity: 0.58, depthWrite: false });
    for (let i = 0; i < 10; i++) {
      this.cloudDefs.push({ x: lerp(-230, 230, (i * 0.37) % 1), z: lerp(-140, 140, (i * 0.71) % 1), y: 122 + (i % 3) * 16, speed: 1.8 + (i % 4) * 0.5 });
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
      const ringMat = new THREE.MeshBasicMaterial({
        color: COLORS.ringNeutral, transparent: true, opacity: 0.3, side: THREE.DoubleSide,
        depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
      });
      // W003A：C 点半径会跨过桥头坡肩/下沟，平面圆环会在沟坡上变成悬空白线；逐顶点贴真实地面/桥板。
      const ringGeo = new THREE.RingGeometry(9.55, 9.85, 72, 1);
      ringGeo.rotateX(-Math.PI / 2);
      const ringPos = ringGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < ringPos.count; i++) {
        const wx = p.x + ringPos.getX(i);
        const wz = p.z + ringPos.getZ(i);
        ringPos.setY(i, (ridgeBridgeSurface(wx, wz) ?? ridgeGround(wx, wz)) + 0.09);
      }
      ringPos.needsUpdate = true;
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.set(p.x, 0, p.z);
      ring.renderOrder = 2;
      this.scene.add(ring);
      this.pointVisuals.push({ pole, flag, ring, flagMat, ringMat });
    }
  }
  private buildCoverPoints(): void {
    const seen = new Set<string>();
    const aud = this.coverPointAudit;
    aud.refs = BODY_REF;
    const inRect = (x: number, z: number, margin = 0.15) => {
      for (const r of this.mapRects) if (x > r.minX - margin && x < r.maxX + margin && z > r.minZ - margin && z < r.maxZ + margin) return true;
      return false;
    };
    const sampDists = [5, 8, 12, 16, 20];
    const yawFan = [0, -0.32, 0.32, -0.62, 0.62];
    const groundAt = (x: number, z: number, deckLayer = false) => deckLayer ? (ridgeBridgeSurface(x, z) ?? ridgeGround(x, z)) : ridgeGround(x, z);
    const enemyDir = (nx: number, nz: number, a: number): [number, number] => {
      const c = Math.cos(a), s = Math.sin(a);
      // 敌人位于掩体外侧(-normal)方向；再绕法向做小角度扇形采样，避免只测一条死线
      const dx = -nx, dz = -nz;
      return [dx * c - dz * s, dx * s + dz * c];
    };
    type LowGen = { ok: boolean; protection: 'crouch-safe' | 'partial-body' | 'exposed'; anyCounter: boolean; samples: number };
    /**
     * R2.1 低掩体真实射线评价（生成口径）：
     * 对每个采样对手位置，按真实地形给对手落脚 y、分别取站/蹲姿态的实际枪口；
     * 用统一 evaluateCoverAt 检查：蹲姿头心 1.12 是否被挡（safe 需所有采样都挡）、胸口/躯干是否部分遮挡、
     * 以及站起时本方枪口 1.58 能否打到对手胸口（反击）。头部暴露但身体有遮挡的点只收为 partial 次选。
     */
    const lowEvalOk = (x: number, z: number, gy: number, nx: number, nz: number, deckLayer = false): LowGen => {
      let anyCounter = false;
      let anyHeadBlocked = false;
      let anyExposed = false;
      let anyBodyCovered = false;
      let samples = 0;
      for (const a of yawFan) {
        const [dx, dz] = enemyDir(nx, nz, a);
        for (const d of sampDists) {
          const ex = x + dx * d, ez = z + dz * d;
          if (!ridgeInBounds(ex, ez, 0.5)) continue;
          const egy = groundAt(ex, ez, deckLayer);
          for (const crouched of [false, true]) {
            const ev = evaluateLowShield(this, { x, z, footY: gy }, { x: ex, z: ez, footY: egy, crouched });
            samples++;
            if (ev.canCounterStandChest || ev.canCounterStandHead) anyCounter = true;
            if (ev.headBlocked) anyHeadBlocked = true;
            else anyExposed = true;
            if (ev.bodyCovered) anyBodyCovered = true;
            // 已经确定不是“全采样头部安全”，且找到可反击 + 身体有遮挡 → 只能当 partial 次选，可提前返回
            if (anyExposed && anyCounter && anyBodyCovered) {
              return { ok: true, protection: 'partial-body', anyCounter, samples };
            }
          }
        }
      }
      if (samples > 0 && !anyExposed && anyHeadBlocked && anyCounter) {
        return { ok: true, protection: 'crouch-safe', anyCounter, samples };
      }
      if (anyCounter && anyBodyCovered) {
        return { ok: true, protection: 'partial-body', anyCounter, samples };
      }
      return { ok: false, protection: 'exposed', anyCounter, samples };
    };
    /** R2.1 高掩体：真实敌方枪线到站姿头/胸被挡；侧探位按真实地形 + 统一站姿枪口到对手实际胸口评估 */
    const highEvalOk = (x: number, z: number, gy: number, nx: number, nz: number, deckLayer = false): { ok: boolean; blocked: boolean } => {
      const tx = -nz, tz = nx;
      let blockedSome = false;
      for (const a of yawFan) {
        const [dx, dz] = enemyDir(nx, nz, a);
        for (const d of sampDists) {
          const ex = x + dx * d, ez = z + dz * d;
          if (!ridgeInBounds(ex, ez, 0.5)) continue;
          const egy = groundAt(ex, ez, deckLayer);
          for (const crouched of [false, true]) {
            const ev = evaluateHighShield(this, { x, z, footY: gy }, { x: ex, z: ez, footY: egy, crouched });
            if (!ev.standSafe) continue;
            blockedSome = true;
            for (const sd of [1, -1]) {
              for (let off = 0.75; off <= 2.15; off += 0.45) {
                const qx = x + tx * sd * off, qz = z + tz * sd * off;
                if (!ridgeInBounds(qx, qz, 1.0)) continue;
                const qy = groundAt(qx, qz, deckLayer);
                if (Math.abs(qy - gy) > 0.85 || this.isBlocked(qx, qz, 0.4, qy)) continue;
                if (canStandFireAt(this, { x: qx, z: qz, footY: qy }, { x: ex, z: ez, footY: egy, crouched })) return { ok: true, blocked: true };
              }
            }
          }
        }
      }
      return { ok: false, blocked: blockedSome };
    };
    const add = (x: number, z: number, cover: 'high' | 'low', nx: number, nz: number, deckLayer = false) => {
      if (cover === 'low') aud.candidatesLow++; else aud.candidatesHigh++;
      if (!ridgeInBounds(x, z, 1.5)) { aud.rejectedSpatial++; return; }
      // WOBBLE-005A：按真实支撑面分层生成掩体点。C 主桥桥面（|x|<15.2,|z|<4.45）不生成掩体点（保留 005 桥面禁停）；
      // 其它桥（南农桥/北栈桥）桥面与桥下地面层各自按真实层高评价，key 带 g/d 层前缀避免上下层撞键。
      if (deckLayer && Math.abs(x) < 15.2 && Math.abs(z) < 4.45) { aud.rejectedSpatial++; return; }
      const stance = cover === 'low' ? 0 : 1;
      const key = `${deckLayer ? 'd' : 'g'}_${Math.round(x / 1.4)}_${Math.round(z / 1.4)}_${stance}`;
      if (seen.has(key)) return;
      const gy = groundAt(x, z, deckLayer);
      if (inRect(x, z)) { aud.rejectedSpatial++; return; }
      if (this.isBlocked(x, z, 0.28, gy)) { aud.rejectedSpatial++; return; }
      let protection: NonNullable<CoverPoint['protection']> = cover === 'low' ? 'partial-body' : 'high-safe';
      if (cover === 'low') {
        const v = lowEvalOk(x, z, gy, nx, nz, deckLayer);
        if (!v.ok) {
          if (!v.anyCounter) {
            aud.rejectedLowNoCounter++;
            aud.rejectedLowNoStandPeek++;
          } else {
            aud.rejectedLowExposed++;
            aud.rejectedLowNoCrouchBlock++;
          }
          return;
        }
        protection = v.protection === 'crouch-safe' ? 'crouch-safe' : 'partial-body';
        aud.acceptedLow++;
        if (v.protection === 'crouch-safe') aud.acceptedLowSafe++;
        else aud.acceptedLowPartial++;
      } else {
        const v = highEvalOk(x, z, gy, nx, nz, deckLayer);
        if (!v.ok) { if (v.blocked) aud.rejectedHighNoSidePeek++; else aud.rejectedHighNoStandBlock++; return; }
        aud.acceptedHigh++;
      }
      seen.add(key);
      this.coverPoints.push({ x, y: gy, z, stance, coverIdx: -1, nx, nz, protection });
    };
    for (const c of this.colliders) {
      if (!c.cover) continue;
      const cover = c.cover;
      // 判断该碰撞体是否属于某座桥的桥面层（栏杆/桥面附着物）；桥下桥台/地面石墩按地面层生成掩体
      const br = RIDGE_BRIDGES.find((b) => Math.abs(c.x - b.x) <= b.halfW + 1.5 && Math.abs(c.z - b.z) <= b.halfL + 1.5);
      const cDeck = !!br && c.minY >= br.deckY - 2.2 && c.maxY > br.deckY - 1.6;
      if (c.kind === 'box') {
        const w = c.maxX - c.minX, d = c.maxZ - c.minZ;
        if (w < 0.45 && d < 0.45) continue; // 孤立细柱不生成掩体点
        const cx = (c.minX + c.maxX) / 2, cz = (c.minZ + c.maxZ) / 2;
        if (w >= d) {
          const off = d / 2 + 0.98;
          const n = w > 7 ? 3 : w > 3.5 ? 2 : 1;
          for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
            const t = n === 1 ? 0 : lerp(-0.32, 0.32, k / (n - 1));
            add(cx + t * w, cz + s * off, cover, 0, s, cDeck);
          }
        } else {
          const off = w / 2 + 0.98;
          const n = d > 7 ? 3 : d > 3.5 ? 2 : 1;
          for (const s of [-1, 1]) for (let k = 0; k < n; k++) {
            const t = n === 1 ? 0 : lerp(-0.32, 0.32, k / (n - 1));
            add(cx + s * off, cz + t * d, cover, s, 0, cDeck);
          }
        }
      } else {
        const off = c.r + 0.98;
        for (const [nx, nz] of [[1, 0], [-1, 0], [0, 1], [0, -1]] as [number, number][]) add(c.x + nx * off, c.z + nz * off, cover, nx, nz, cDeck);
      }
    }
  }
  /** 静态几何一次性合批输出（box/cyl/cone/prism 共 4 个 draw call） */
  finalizeInstances(): void {
    if (this.insts.length === 0) return;
    for (const kind of ['box', 'cyl', 'cone', 'prism'] as const) {
      const list = this.insts.filter((i) => i.kind === kind);
      if (!list.length) continue;
      let geo: THREE.BufferGeometry;
      if (kind === 'box') geo = new THREE.BoxGeometry(1, 1, 1);
      else if (kind === 'cyl') geo = new THREE.CylinderGeometry(0.5, 0.5, 1, 8);
      else if (kind === 'cone') geo = new THREE.ConeGeometry(0.5, 1, 7);
      else geo = makePrismGeometry();
      const mat = new THREE.MeshLambertMaterial({ color: 0xffffff, flatShading: kind === 'prism' });
      const mesh = new THREE.InstancedMesh(geo, mat, list.length);
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), sc = new THREE.Vector3(), p = new THREE.Vector3(), col = new THREE.Color();
      list.forEach((it, i) => {
        p.set(it.x, it.y, it.z); e.set(it.rotX ?? 0, it.rotY ?? 0, it.rotZ ?? 0); q.setFromEuler(e); sc.set(it.sx, it.sy, it.sz);
        m4.compose(p, q, sc); mesh.setMatrixAt(i, m4); col.setHex(it.color); mesh.setColorAt(i, col);
      });
      mesh.castShadow = true; mesh.receiveShadow = true;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      this.scene.add(mesh);
      this.staticTris += list.length * (kind === 'box' ? 12 : kind === 'cyl' ? 32 : kind === 'cone' ? 28 : 8);
    }
    this.insts.length = 0;
  }

  /* ---------- 运行时接口 ---------- */
  ground(x: number, z: number): number { return ridgeGround(x, z); }
  support(x: number, z: number, feetY: number): number {
    let g = ridgeGround(x, z);
    const deck = ridgeBridgeSurface(x, z);
    if (deck !== null && feetY > deck - 1.3 && deck > g) g = deck;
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
            // 头顶板/涵洞顶板（底面高于抬脚高度）不能把人沿最近面水平弹到另一侧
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
    // 地形射线：0.75m 步进 + 命中后二分细化，保证桥板/山坡/屋顶遮挡判断精度
    const step = 0.75;
    let prevT = 0;
    for (let t = step; t <= bestT + step; t += step) {
      const tt = Math.min(t, bestT);
      const x = origin.x + dir.x * tt, y = origin.y + dir.y * tt, z = origin.z + dir.z * tt;
      const g = ridgeGround(x, z);
      if (y <= g) {
        let lo = prevT, hi = tt;
        for (let it = 0; it < 5; it++) {
          const mid = (lo + hi) / 2;
          const mx = origin.x + dir.x * mid, my = origin.y + dir.y * mid, mz = origin.z + dir.z * mid;
          if (my <= ridgeGround(mx, mz)) hi = mid; else lo = mid;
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
    const dir = new THREE.Vector3(dx / dist, dy / dist, dz / dist);
    const hit = this.raycast(from, dir, dist - 0.5);
    return hit !== null && hit.t < dist - 0.5;
  }
  /** R2.1：统一掩体评价入口（生成/选点/复核/测试共用 evaluateCoverAt + BODY_REF） */
  evalCover(x: number, z: number, footY: number, enemyX: number, enemyZ: number, enemyFootY: number, enemyCrouched: boolean): CoverEval {
    return evaluateCoverAt(this, { x, z, footY }, { x: enemyX, z: enemyZ, footY: enemyFootY, crouched: enemyCrouched });
  }
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>, refY?: number): { x: number; z: number; deck?: boolean }[] {
    return ridgeGetPathToPoint(x, z, pointIdx, entry, avoid, refY);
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
        if (c.x > 280) c.x = -280;
        moved = true;
      }
      if (moved && this.cloudMesh && this.cloudMesh.visible) this.syncClouds();
    }
    for (let i = 0; i < this.pointVisuals.length; i++) {
      const pv = this.pointVisuals[i];
      pv.flag.rotation.y = Math.sin(time * 1.8 + i) * 0.25;
      // 占领环高度已烘焙到地形/桥面顶点，不能再按旗点中心整体抬升。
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
      pv.ringMat.opacity = 0.42 + 0.22 * Math.sin(time * 8);
    } else {
      pv.ringMat.color.setHex(capTeam === BLUE ? 0x63a0ff : capTeam === RED ? 0xff8a80 : COLORS.ringNeutral);
      pv.ringMat.opacity = 0.28;
    }
    const pulse = contested ? 1.02 + 0.02 * Math.sin(time * 6) : 1;
    // 只做水平脉冲；y 是逐点地形高度，整体缩放会让沟坡环带再次悬空。
    pv.ring.scale.set(pulse, 1, pulse);
  }
  /** 自测：每条导航边采样检查是否被实体掩体/建筑挡住（桥面边按桥面高度，桥下沟边按地面高度） */
  navAudit(): { a: string; b: string; x: number; z: number; t: number }[] {
    const out: { a: string; b: string; x: number; z: number; t: number }[] = [];
    const lift = (name: string) => name === 'C_bridge_w' || name === 'C_mid' || name === 'C_bridge_e' || name === 'sb_w' || name === 'sb_mid' || name === 'sb_e';
    const ENTER = new Set(['N2_back', 'N2_in', 'N2_front', 'S1_front', 'S1_in', 'S1_back', 'Shop_front', 'Shop_in', 'Shop_back']);
    EDGES.forEach(([a, b], ei) => {
      const e = ridgeNavEdgeList()[ei];
      const na = RIDGE_NAV_DEF[a][0], nb = RIDGE_NAV_DEF[b][0];
      const deckEdge = lift(na) || lift(nb);
      const enterEdge = ENTER.has(na) || ENTER.has(nb);
      for (const t of [0.12, 0.5, 0.88]) {
        const x = e.ax + (e.bx - e.ax) * t, z = e.az + (e.bz - e.az) * t;
        const gy = deckEdge ? (ridgeBridgeSurface(x, z) ?? ridgeGround(x, z)) : ridgeGround(x, z);
        let hit = this.isBlocked(x, z, 0.35, gy);
        if (!hit && !deckEdge && !enterEdge) {
          for (const r of this.mapRects) {
            if (x > r.minX - 0.3 && x < r.maxX + 0.3 && z > r.minZ - 0.3 && z < r.maxZ + 0.3) { hit = true; break; }
          }
        }
        if (hit) { out.push({ a: e.a, b: e.b, x: Math.round(x * 10) / 10, z: Math.round(z * 10) / 10, t }); break; }
      }
    });
    return out;
  }
  groundAuditSummary() {
    const byCategory: Record<string, { total: number; over10cm: number; over50cm: number; maxGap: number; minGap: number; buriedOver10cm: number }> = {};
    for (const r of this.groundAudit) {
      const c = (byCategory[r.category] ??= { total: 0, over10cm: 0, over50cm: 0, maxGap: -Infinity, minGap: Infinity, buriedOver10cm: 0 });
      c.total++;
      if (r.gap > 0.10) c.over10cm++;
      if (r.gap > 0.50) c.over50cm++;
      if (r.gap < -0.10) c.buriedOver10cm++;
      if (r.gap > c.maxGap) c.maxGap = r.gap;
      if (r.gap < c.minGap) c.minGap = r.gap;
    }
    for (const k of Object.keys(byCategory)) {
      byCategory[k].maxGap = Math.round(byCategory[k].maxGap * 1000) / 1000;
      byCategory[k].minGap = Math.round(byCategory[k].minGap * 1000) / 1000;
    }
    return {
      total: this.groundAudit.length,
      over10cm: this.groundAudit.filter((r) => r.gap > 0.10).length,
      over50cm: this.groundAudit.filter((r) => r.gap > 0.50).length,
      maxGap: Math.round(Math.max(...this.groundAudit.map((r) => r.gap)) * 1000) / 1000,
      worst: [...this.groundAudit].sort((a, b) => b.gap - a.gap).slice(0, 20),
      byCategory,
    };
  }
  debugInfo() {
    let minY = Infinity, maxY = -Infinity;
    for (let x = -244; x <= 244; x += 8) for (let z = -152; z <= 160; z += 8) {
      const y = ridgeTerrain(x, z);
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
    return {
      map: 'ridge', name: '断岭边境', version: 'WOBBLE-004B',
      groundAudit: this.groundAudit,
      groundAuditSummary: this.groundAuditSummary(),
      sandbagAudit: this.sandbagAudit,
      sandbagSummary: {
        total: this.sandbagAudit.length,
        ok: this.sandbagAudit.filter((r) => r.status === 'ok').length,
        lowExposure: this.sandbagAudit.filter((r) => r.status === 'low-exposure').length,
        buriedCenter: this.sandbagAudit.filter((r) => r.status === 'buried-center').length,
        buriedEnd: this.sandbagAudit.filter((r) => r.status === 'buried-end').length,
        minCenterExposure: Math.round(Math.min(...this.sandbagAudit.map((r) => r.centerTopExposure)) * 1000) / 1000,
        minAnyExposure: Math.round(Math.min(...this.sandbagAudit.map((r) => r.minExposure)) * 1000) / 1000,
        anomalies: this.sandbagAudit.filter((r) => r.status !== 'ok'),
      },
      coverPointAudit: { ...this.coverPointAudit },
      towerTopY: RIDGE_TOWER.baseY + RIDGE_TOWER.height,
      towerAntennaTopY: RIDGE_TOWER.baseY + RIDGE_TOWER.height + RIDGE_TOWER.antenna + 0.7,
      towerPos: [RIDGE_TOWER.x, RIDGE_TOWER.z],
      hillTopY: Math.round(maxY * 10) / 10,
      terrainMinY: Math.round(minY * 10) / 10, terrainMaxY: Math.round(maxY * 10) / 10,
      northPeakY: ptY(-93, -112), northSecondaryY: ptY(112, -124), saddleY: ptY(8, -108),
      spurCrestY: Math.round(Math.max(ptY(-92, 4), ptY(-96, 14), ptY(-112, -18)) * 10) / 10, passCutRoadY: ptY(-105, 0), townPadY: ptY(-148, 31),
      quarryFloorY: ptY(166, 12), quarryBenchY: ptY(150, -24),
      railTopY: RIDGE_CULVERT.deckY, railCulvert: RIDGE_CULVERT, waterY: RIDGE_WATER_Y,
      cloudsVisible: !this.cloudsHidden, clouds: this.cloudDefs.length, trees: this.treeCount, rocks: this.rockCount,
      rockSignature: this.rockSignature,
      staticTris: this.staticTris, roads: RIDGE_ROADS.length, roadMesh: true, navNodes: NODES.length,
      navEdges: EDGES.length, navEdgesInvalid: this.navInvalid.length, navInvalid: this.navInvalid,
      coverPoints: this.coverPoints.length, coverHigh: this.coverPoints.filter((c) => c.stance === 1).length,
      coverLow: this.coverPoints.filter((c) => c.stance === 0).length,
      coverLowSafe: this.coverPoints.filter((c) => c.protection === 'crouch-safe').length,
      coverLowPartial: this.coverPoints.filter((c) => c.protection === 'partial-body').length,
      coverRefs: BODY_REF,
      houses: this.houseCount, enterableHouses: this.enterableCount, townHouses: RIDGE_TOWN_HOUSES.length,
      fords: RIDGE_FORDS, bridges: RIDGE_BRIDGES, roadsInfo: RIDGE_ROADS,
      pads: RIDGE_PADS.map((p) => ({ name: p.name, x: p.x, z: p.z, hw: p.hw, hd: p.hd, y: p.y })),
      staticMeshTris: this.staticTris, playPoly: RIDGE_PLAY_POLY.length, playBounds: RIDGE_BOUNDS, points: RIDGE_POINTS,
      bases: [RIDGE_HOME_BASE.W, RIDGE_HOME_BASE.E], explosives: this.explosives.length,
      teamSizeDefault: 24, isRidge: true, streamSpan: null, streamSamples: [],
    };
  }
}
const TEAM_BLUE = COLORS.blueFlag, TEAM_RED = COLORS.redFlag;

function makePrismGeometry(): THREE.BufferGeometry {
  // 屋脊沿 z 方向的三棱柱？不：沿 x 方向（x=-0.5..0.5，z=±0.5，底 y=0，脊 z=0,y=1），便于沿主街朝向摆放
  const A: [number, number, number] = [-0.5, 0, -0.5], B: [number, number, number] = [0.5, 0, -0.5];
  const C: [number, number, number] = [0.5, 0, 0.5], Dp: [number, number, number] = [-0.5, 0, 0.5];
  const R0: [number, number, number] = [-0.5, 1, 0], R1: [number, number, number] = [0.5, 1, 0];
  const tris: [number, number, number][][] = [
    [A, B, R1], [A, R1, R0], // north slope (-z)
    [C, Dp, R0], [C, R0, R1], // south slope (+z)
    [Dp, A, R0], // west gable (-x)
    [B, C, R1], // east gable (+x)
  ];
  const pos: number[] = [];
  for (const tri of tris) for (const p of tri) pos.push(p[0], p[1], p[2]);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.computeVertexNormals();
  return geo;
}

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
  for (let i = 0; i < dense.length; i += 1) out.push(dense[i]);
  return out;
}
export function distToRidgeRoad(x: number, z: number): number {
  let d = Infinity;
  for (const road of RIDGE_ROADS) d = Math.min(d, ridgeSegmentDist(x, z, road.pts));
  return d;
}