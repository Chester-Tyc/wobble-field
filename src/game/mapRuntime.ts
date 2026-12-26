// 地图运行时：在旧图「玩具边境(v3)」与 WOBBLE-002 新图「断岭边境」间切换（旧图逻辑保持原样）
import {
  POINTS as OLD_POINTS, INITIAL_CONTROL as OLD_INITIAL, POINT_NODE as OLD_POINT_NODE,
  HOME_BASE as OLD_HOME, DEPLOY_HOME as OLD_DEPLOY_HOME, DEPLOY_VANGUARD as OLD_DEPLOY_VANGUARD,
  POINT_ENTRY_LANES as OLD_ENTRY, NAV_NODES as OLD_NAV_NODES, ROAD_PATHS as OLD_ROADS,
  BRIDGES as OLD_BRIDGES, FORDS as OLD_FORDS, TRENCHES as OLD_TRENCHES, MOUNDS as OLD_MOUNDS,
  PLAY_POLY as OLD_POLY, MAP_BOUNDS as OLD_BOUNDS, TOWER as OLD_TOWER,
  groundHeight as oldGround, terrainHeight as oldTerrain, bridgeSurface as oldBridge,
  inBounds as oldInBounds, clampToPoly as oldClamp, getPathToPoint as oldPath, streamZ as oldStreamZ,
  sampleSmooth as oldSampleSmooth, navEdgeKey as oldEdgeKey,
  nearestNav as oldNearestNav,
} from './world';
import {
  RIDGE_POINTS, RIDGE_INITIAL_CONTROL, RIDGE_POINT_NODE, RIDGE_HOME_BASE, RIDGE_VANGUARD,
  RIDGE_ENTRY_LANES, ridgeGround, ridgeTerrain, ridgeBridgeSurface, ridgeInBounds, ridgeClampToPoly,
  ridgeGetPathToPoint, RIDGE_ROADS, RIDGE_BRIDGES, RIDGE_FORDS,
  RIDGE_PLAY_POLY, RIDGE_BOUNDS, RIDGE_TOWER, ridgeMudSlow, sampleSmoothRidge, canalCenterX, railZ, ridgePlayerSpawn,
  RIDGE_NAV_DEFS, ridgeNearestNav, ridgeEdgeKey,
  RIDGE_C_APPROACH_SPECS, ridgeNavIndex,
} from './ridge006r';
import { BLUE, RED, type Team } from './config';

export type MapId = 'valley' | 'ridge';
export interface PointLike { id: string; name?: string; desc: string; x: number; y: number; z: number; levelY?: number; levelTol?: number; }
export interface SquadPlanItem { lane: 0 | 1 | 2; targetHint: 'home' | 'center' | 'north' | 'south' | 'support' | 'rear' | 'outer'; startDelay: number; name: string; targetPoint?: number; }
export interface RouteApproach {
  key: string;
  label: string;
  kind: 'front' | 'low' | 'high' | 'flank' | 'transfer' | 'generic';
  entry: number;
  requiresEastRear?: boolean;
  risk: number;
}

export interface MapRuntime {
  id: MapId;
  name: string;
  points: PointLike[];
  initialControl: number[];
  pointNode: number[];
  homeBase: { W: { x: number; z: number }; E: { x: number; z: number } };
  /** 按队伍索引的己方基地（换边 swap=1 时蓝/红对调） */
  teamHome: { x: number; z: number }[];
  swapped: boolean;
  deployHome: number;
  deployVanguard: number;
  vanguardRally: [{ x: number; z: number }, { x: number; z: number }];
  entryLanes: number[][][];
  navNodes: { x: number; z: number }[];
  groundHeight: (x: number, z: number) => number;
  terrainHeight: (x: number, z: number) => number;
  bridgeSurface: (x: number, z: number) => number | null;
  inBounds: (x: number, z: number, margin?: number) => boolean;
  clampToPoly: (x: number, z: number, margin?: number) => { x: number; z: number; moved: boolean };
  getPathToPoint: (x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>, refY?: number) => { x: number; z: number; deck?: boolean }[];
  mudSlow: (x: number, z: number) => number;
  nearestNav: (x: number, z: number) => number;
  edgeKey: (a: number, b: number) => string;
  features: {
    roads: { pts: [number, number][]; width: number }[];
    bridges: { name?: string; x: number; z: number; halfW: number; halfL: number; ramp: number; deckY?: number; kind?: string }[];
    fords: { x: number; halfW: number; bedY: number }[];
    trenches: { pts: [number, number][] }[];
    mounds: { x: number; z: number; r: number; h?: number }[];
    playPoly: [number, number][];
    bounds: { minX: number; maxX: number; minZ: number; maxZ: number };
    tower: { x: number; z: number; baseY: number; height: number; antenna: number };
    sampleSmooth: (pts: [number, number][], step: number) => { x: number; z: number }[];
    streamZ: (x: number) => number;
  };
  scale: { k: number; cx: number; cz: number; size: number };
  teamSizeDefault: number;
  squadPlan: (team: Team, idx: number, totalSquads: number) => SquadPlanItem;
  pointLabel: (i: number) => string;
  /** ridge C 点：按实际基地方向返回候选路线（未提供时 AI 退化为按入口分组选最短） */
  routeApproaches?: (point: number, team: Team) => RouteApproach[] | null;
  /** 0.2~1：窄口/沟道/桥面收敛纵队，开阔地恢复展开 */
  formationSpread?: (x: number, z: number) => number;
  /** ridge：玩家各队出生点与朝向（主街正中，不对着开阔地/掩体） */
  playerSpawn?: (team: Team) => { x: number; z: number; yaw: number };
}

const VALLEY_PLAN: SquadPlanItem[] = [
  { lane: 1, targetHint: 'center', startDelay: 0, name: '先锋队' },
  { lane: 0, targetHint: 'north', startDelay: 1.4, name: '北线队' },
  { lane: 2, targetHint: 'south', targetPoint: 4, startDelay: 2.6, name: '南线队' }, // WOBBLE-029：南线队改打南农舍（E）
];

export const MAP: MapRuntime = {
  id: 'valley', name: '玩具边境 v3',
  points: OLD_POINTS, initialControl: OLD_INITIAL, pointNode: OLD_POINT_NODE,
  homeBase: OLD_HOME, teamHome: [OLD_HOME.W, OLD_HOME.E], swapped: false, deployHome: OLD_DEPLOY_HOME, deployVanguard: OLD_DEPLOY_VANGUARD,
  vanguardRally: [{ x: -150, z: -28 }, { x: 150, z: -24 }],
  entryLanes: OLD_ENTRY, navNodes: OLD_NAV_NODES,
  groundHeight: oldGround, terrainHeight: oldTerrain, bridgeSurface: oldBridge,
  inBounds: oldInBounds, clampToPoly: oldClamp, getPathToPoint: oldPath,
  mudSlow: () => 1, nearestNav: oldNearestNav, edgeKey: oldEdgeKey,
  features: {
    roads: OLD_ROADS, bridges: OLD_BRIDGES, fords: OLD_FORDS, trenches: OLD_TRENCHES as { pts: [number, number][] }[], mounds: OLD_MOUNDS,
    playPoly: OLD_POLY, bounds: OLD_BOUNDS, tower: OLD_TOWER,
    sampleSmooth: oldSampleSmooth, streamZ: oldStreamZ,
  },
  scale: { k: 0.82, cx: 0, cz: 0, size: 420 },
  teamSizeDefault: 12,
  squadPlan: (_team, idx) => VALLEY_PLAN[Math.min(idx, VALLEY_PLAN.length - 1)],
  pointLabel: (i: number) => {
    if (i === OLD_DEPLOY_HOME) return '西关基地';
    if (i === OLD_DEPLOY_VANGUARD) return '与前锋同行（安全集结点）';
    const p = OLD_POINTS[i];
    return p ? `${p.id} ${p.desc}` : '';
  },
};

// WOBBLE-007《边境界》：里海式稀疏排兵——每个方向只放 1 支小队，4 支队伍同时打四处，不再全图涌向 C。
// 16v16（默认）：C 海关前哨 / B 北岭泵站 / D 南塬货场 / 外环突入（西队打 E，东队打 A）。
// 24v24：在 4 支基础上多给 B、D 各一支支援，C 仍然只留 1 支，避免“桥上堆人”。
const RIDGE_SQUADS_4: SquadPlanItem[] = [
  { lane: 1, targetHint: 'center', targetPoint: 2, startDelay: 0.0, name: '海关前哨组' },
  { lane: 0, targetHint: 'north', targetPoint: 1, startDelay: 0.2, name: '北岭泵站组' },
  { lane: 2, targetHint: 'south', targetPoint: 3, startDelay: 0.3, name: '南塬货场组' },
  { lane: 1, targetHint: 'outer', startDelay: 0.5, name: '外环突入组' },
];
const RIDGE_SQUADS_6: SquadPlanItem[] = [
  { lane: 1, targetHint: 'center', targetPoint: 2, startDelay: 0.0, name: '海关前哨组' },
  { lane: 0, targetHint: 'north', targetPoint: 1, startDelay: 0.2, name: '北岭泵站组' },
  { lane: 2, targetHint: 'south', targetPoint: 3, startDelay: 0.3, name: '南塬货场组' },
  { lane: 1, targetHint: 'outer', startDelay: 0.5, name: '外环突入组' },
  { lane: 0, targetHint: 'support', targetPoint: 1, startDelay: 0.7, name: '泵站东鞍组' },
  { lane: 2, targetHint: 'support', targetPoint: 3, startDelay: 0.9, name: '货场涵洞组' },
];

function ridgeFormationSpread(x: number, z: number): number {
  // 新区窄口：主桥、南便桥、涵洞与泵房通道略收敛，开阔地恢复展开
  const chokes: [number, number, number][] = [
    [0, -10, 7], [-46, 57, 7], [38, 40, 6], [-30, -70, 5], [13, 68, 5], [-119, 11, 5],
  ];
  let k = 1;
  for (const [cx, cz, r] of chokes) {
    const d = Math.hypot(x - cx, z - cz);
    const v = d <= r ? 0.3 : Math.min(1, 0.3 + (d - r) / 8);
    if (v < k) k = v;
  }
  return k;
}

function ridgeRouteApproaches(point: number, team: Team): RouteApproach[] | null {
  if (point !== 2) return null;
  const west = (MAP.teamHome[team]?.x ?? 0) < 0;
  const side = west ? 'west' : 'east';
  const out: RouteApproach[] = [];
  for (const spec of RIDGE_C_APPROACH_SPECS) {
    if (spec.side !== side) continue;
    const entry = ridgeNavIndex(spec.entryName);
    if (entry < 0) continue;
    out.push({ key: spec.key, label: spec.label, kind: spec.kind, entry, requiresEastRear: spec.requiresEastRear, risk: spec.risk });
  }
  return out;
}

/**
 * WOBBLE-004A：断岭 C 点三支中心小队（先锋 0 / 高路支援 1 / 低沟支援 4）的初始集结位。
 * 先锋与两支支援在同一前进集结区（相距 8~10m、左右分列）错峰出发：先锋先接触，支援 2~5s 内从高/低两路跟进，
 * 不再让先锋从 100m 外独自跑到桥头、援队 15~20s 后才到场；其他小队仍从基地出发。
 */
export function ridgeSquadStaging(_team: Team, _squadIdx: number): { x: number; z: number } | null {
  // 006R：全部小队从己方基地两门出发，不再在 C 外设共享前进集结区
  return null;
}
/** 三支 C 点中心小队的实际出生点：落在集结区附近的合法导航节点上（西：镇东口/路口；东：采石场主路），避免挤进房屋碰撞。 */
/** WOBBLE-005A：C 点反攻/重整点——按阵营出生侧返回己方二线集结点（距 C 约 66~83m，避开 C 圈与基地长途）。
 *  西侧：pass_e(-93,-10) 70m → rd_w1(-76,-14) 54m；东侧：rd_e1(40,7.5) 66m → rd_e2(58,6) 83m。 */
export function ridgeRespawnRally(team: Team): { x: number; z: number }[] {
  if (MAP.id !== 'ridge') return [];
  const home = MAP.teamHome[team];
  const west = (home?.x ?? 0) < 0;
  // 006R：C 反攻二线集结——西侧果园东口 / 东侧石切弯道，距 C 约 60~79m，避开桥头直射
  return west ? [{ x: -64, z: 2 }, { x: -40, z: -2 }] : [{ x: 72, z: -15 }, { x: 48, z: -17 }];
}

export function ridgeSquadSpawnPos(_team: Team, _squadIdx: number): { x: number; z: number } | null {
  // 006R：取消旧 C 三支中心队在集结区的预置出生，全部改由基地两门出发
  return null;
}

export function setRuntimeMap(id: MapId, swap = false): void {
  if (id === 'valley') {
    MAP.id = 'valley'; MAP.name = '玩具边境 v3'; MAP.swapped = false; MAP.teamHome = [OLD_HOME.W, OLD_HOME.E];
    MAP.routeApproaches = undefined;
    MAP.formationSpread = undefined;
    MAP.points = OLD_POINTS; MAP.initialControl = OLD_INITIAL; MAP.pointNode = OLD_POINT_NODE;
    MAP.homeBase = OLD_HOME; MAP.deployHome = OLD_DEPLOY_HOME; MAP.deployVanguard = OLD_DEPLOY_VANGUARD;
    MAP.vanguardRally = [{ x: -150, z: -28 }, { x: 150, z: -24 }];
    MAP.entryLanes = OLD_ENTRY; MAP.navNodes = OLD_NAV_NODES;
    MAP.groundHeight = oldGround; MAP.terrainHeight = oldTerrain; MAP.bridgeSurface = oldBridge;
    MAP.inBounds = oldInBounds; MAP.clampToPoly = oldClamp; MAP.getPathToPoint = oldPath;
    MAP.mudSlow = () => 1; MAP.nearestNav = oldNearestNav; MAP.edgeKey = oldEdgeKey;
    MAP.features = {
      roads: OLD_ROADS, bridges: OLD_BRIDGES, fords: OLD_FORDS, trenches: OLD_TRENCHES as { pts: [number, number][] }[], mounds: OLD_MOUNDS,
      playPoly: OLD_POLY, bounds: OLD_BOUNDS, tower: OLD_TOWER, sampleSmooth: oldSampleSmooth, streamZ: oldStreamZ,
    };
    MAP.scale = { k: 0.82, cx: 0, cz: 0, size: 420 };
    MAP.teamSizeDefault = 12;
    MAP.playerSpawn = undefined;
    MAP.squadPlan = (_team, idx) => VALLEY_PLAN[Math.min(idx, VALLEY_PLAN.length - 1)];
    MAP.pointLabel = (i: number) => {
      if (i === OLD_DEPLOY_HOME) return '西关基地';
      if (i === OLD_DEPLOY_VANGUARD) return '与前锋同行（安全集结点）';
      const p = OLD_POINTS[i];
      return p ? `${p.id} ${p.desc}` : '';
    };
    return;
  }
  MAP.id = 'ridge'; MAP.name = '断岭边境'; MAP.swapped = swap;
  MAP.routeApproaches = ridgeRouteApproaches;
  MAP.formationSpread = ridgeFormationSpread;
  MAP.points = RIDGE_POINTS;
  MAP.initialControl = swap ? RIDGE_INITIAL_CONTROL.map((v) => -v) : RIDGE_INITIAL_CONTROL;
  MAP.pointNode = RIDGE_POINT_NODE;
  MAP.homeBase = RIDGE_HOME_BASE; MAP.deployHome = RIDGE_POINTS.length; MAP.deployVanguard = RIDGE_POINTS.length + 1;
  MAP.teamHome = swap ? [RIDGE_HOME_BASE.E, RIDGE_HOME_BASE.W] : [RIDGE_HOME_BASE.W, RIDGE_HOME_BASE.E];
  MAP.vanguardRally = swap
    ? [{ ...RIDGE_VANGUARD[1] }, { ...RIDGE_VANGUARD[0] }]
    : [{ ...RIDGE_VANGUARD[0] }, { ...RIDGE_VANGUARD[1] }];
  MAP.entryLanes = RIDGE_ENTRY_LANES; MAP.navNodes = RIDGE_NAV_DEFS.map(([, x, z]) => ({ x, z }));
  MAP.groundHeight = ridgeGround; MAP.terrainHeight = ridgeTerrain; MAP.bridgeSurface = ridgeBridgeSurface;
  MAP.inBounds = ridgeInBounds; MAP.clampToPoly = ridgeClampToPoly; MAP.getPathToPoint = ridgeGetPathToPoint;
  MAP.mudSlow = ridgeMudSlow; MAP.nearestNav = ridgeNearestNav; MAP.edgeKey = ridgeEdgeKey;
  MAP.features = {
    roads: RIDGE_ROADS, bridges: RIDGE_BRIDGES, fords: RIDGE_FORDS, trenches: [], mounds: [],
    playPoly: RIDGE_PLAY_POLY, bounds: RIDGE_BOUNDS, tower: RIDGE_TOWER,
    sampleSmooth: sampleSmoothRidge, streamZ: (x: number) => (railZ(x) - 84) + 150,
  };
  // 500x330 地图装进 420 canvas：k≈0.66
  // WOBBLE-014：放大可玩区域（原来 k=0.66 地图只占小地图一半，图标挤成一团）
  MAP.scale = { k: 1.05, cx: 0, cz: 0, size: 420 };
  // WOBBLE-007：默认 16v16（每方 4 支小队各打一个方向），24v24 作为大规模选项仍可用
  MAP.teamSizeDefault = 16;
  // WOBBLE-004A：出生点必须按“当前队伍基地侧”取（swap=1 时蓝队基地在东岸）。此前固定 team===BLUE 取西岸，
  // 会让换边后的蓝方玩家出生在红方西基地内，被红方 AI 当敌人围殴并拖住整局。
  MAP.playerSpawn = (team) => ridgePlayerSpawn((MAP.teamHome[team]?.x ?? 0) < 0 ? BLUE : RED);
  MAP.vanguardRally = swap
    ? [{ ...RIDGE_VANGUARD[1] }, { ...RIDGE_VANGUARD[0] }]
    : [{ ...RIDGE_VANGUARD[0] }, { ...RIDGE_VANGUARD[1] }];
  // WOBBLE-007：4 小队 → C/B/D/外环各一支；6 小队（24v24）→ B、D 各加一支支援，C 仍只一支
  MAP.squadPlan = (_team, idx, totalSquads) => {
    const plan = totalSquads >= 6 ? RIDGE_SQUADS_6 : RIDGE_SQUADS_4;
    return plan[Math.min(idx, plan.length - 1)];
  };
  MAP.pointLabel = (i: number) => {
    if (i === MAP.deployHome) return MAP.swapped ? '东岸基地' : '西岸基地';
    if (i === MAP.deployVanguard) return '与前锋同行（安全集结点）';
    const p = RIDGE_POINTS[i];
    return p ? `${p.id} ${p.desc}` : '';
  };
}
setRuntimeMap('valley');

export function ridgeCanalForMinimap(z: number): number { return canalCenterX(z); }
export function ridgeRailZForMinimap(x: number): number { return railZ(x); }