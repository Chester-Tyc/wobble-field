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
} from './ridge';
import type { Team } from './config';

export type MapId = 'valley' | 'ridge';
export interface PointLike { id: string; name?: string; desc: string; x: number; y: number; z: number; levelY?: number; levelTol?: number; }
export interface SquadPlanItem { lane: 0 | 1 | 2; targetHint: 'home' | 'center' | 'north' | 'south' | 'support' | 'rear'; startDelay: number; name: string; }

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
  getPathToPoint: (x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>) => { x: number; z: number }[];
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
  /** ridge：玩家各队出生点与朝向（主街正中，不对着开阔地/掩体） */
  playerSpawn?: (team: Team) => { x: number; z: number; yaw: number };
}

const VALLEY_PLAN: SquadPlanItem[] = [
  { lane: 1, targetHint: 'center', startDelay: 0, name: '先锋队' },
  { lane: 0, targetHint: 'north', startDelay: 1.4, name: '北线队' },
  { lane: 2, targetHint: 'south', startDelay: 2.6, name: '南线队' },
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

const RIDGE_SQUADS: SquadPlanItem[] = [
  { lane: 1, targetHint: 'center', startDelay: 0, name: '桥头先锋组' },
  { lane: 1, targetHint: 'center', startDelay: 0.8, name: '桥东支援组' },
  { lane: 0, targetHint: 'north', startDelay: 1.2, name: '北坡组' },
  { lane: 2, targetHint: 'south', startDelay: 1.8, name: '南渠组' },
  { lane: 1, targetHint: 'support', startDelay: 2.4, name: '机动增援组' },
  { lane: 0, targetHint: 'rear', startDelay: 1.0, name: '守路接应组' },
];

export function setRuntimeMap(id: MapId, swap = false): void {
  if (id === 'valley') {
    MAP.id = 'valley'; MAP.name = '玩具边境 v3'; MAP.swapped = false; MAP.teamHome = [OLD_HOME.W, OLD_HOME.E];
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
  MAP.scale = { k: 0.66, cx: 0, cz: 4, size: 420 };
  MAP.teamSizeDefault = 24;
  MAP.playerSpawn = ridgePlayerSpawn;
  // 局部路线补偿：西侧出发到北坡泵站 B 的路线比东侧短约 120m（19s），东侧出发到南岸货场 D 短约 42m（6.6s）；
// 通过各侧北坡/南渠组错峰出发，使双方到 B/D 的首达时间接近（换边 swap 时按实际基地侧自动对调）。
  MAP.squadPlan = (team, idx) => {
    const base = RIDGE_SQUADS[Math.min(idx, RIDGE_SQUADS.length - 1)];
    const west = (MAP.teamHome[team]?.x ?? 0) < 0;
    if (idx === 2) return { ...base, startDelay: west ? 19.0 : 0 };
    if (idx === 3) return { ...base, startDelay: west ? 0 : 8.4 };
    return base;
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