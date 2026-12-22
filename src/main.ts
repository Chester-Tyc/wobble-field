import './style.css';
import * as THREE from 'three';
import { Game } from './game/game';
import { MAP } from './game/mapRuntime';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const game = new Game(canvas);
const descEl = document.getElementById('map-desc');
if (descEl) {
  descEl.innerHTML = MAP.id === 'ridge'
    ? '低模玩具兵 <b>24 v 24</b> 征服模式 ·「断岭边境」：北岭 44m 主次峰与可走鞍部、西支脊山口、东采石场阶梯岩壁、南铁路路基与桥下排水涵洞；西岸村镇 A（可穿屋上楼）、北岭泵站 B、西桥头值守院 C、南岸货场 D、采石料场 E。抢下 <b>A～E</b> 五座据点把对方 <b>250 票</b>打到归零。'
    : '低模玩具兵 <b>12 v 12</b> 征服模式 ·「玩具边境 v3 · 里海回声」：西线检查站与东线加油站隔图相望，北线松林仓库、中线信号铁塔山，双溪四桥两浅滩、八段交通壕把战场切成北中南三条战线——抢下 <b>A～D</b> 四座据点，把对方 <b>250 票</b>打到归零。';
}

// 调试 / 自动化验收钩子（不影响正常游玩）
(window as unknown as { __wobble: unknown }).__wobble = {
  game,
  start: () => game.startGame(),
  snapshot: () => game.debugSnapshot(),
  teleport: (x: number, z: number, yaw?: number) => game.debugTeleport(x, z, yaw),
  look: (yaw: number, pitch: number) => game.debugSetLook(yaw, pitch),
  damagePlayer: (n: number, fromDir?: [number, number]) => game.debugDamagePlayer(n, fromDir),
  killPlayerBy: (enemyId: number) => game.debugKillPlayerBy(enemyId),
  setHealth: (hp: number) => game.debugSetHealth(hp),
  explodeAt: (x: number, z: number) => game.debugExplodeAt(x, z),
  explodeNearest: () => game.debugExplodeNearestEnemy(),
  watchers: () => game.debugWatchers(),
  world: () => game.debugWorldInfo(),
  unit: (id: number) => game.debugUnitInfo(id),
  ray: (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number) => {
    const o = new THREE.Vector3(ox, oy, oz);
    const d = new THREE.Vector3(dx, dy, dz).normalize();
    const h = game.world.raycast(o, d, max);
    return h ? Math.round(h.t * 100) / 100 : null;
  },
  terrain: (x: number, z: number) => MAP.terrainHeight(x, z),
  ground: (x: number, z: number) => MAP.groundHeight(x, z),
  bridge: (x: number, z: number) => MAP.bridgeSurface(x, z),
  streamZ: (x: number) => MAP.features.streamZ(x),
  god: (on: boolean) => game.debugGod(on),
  nearestEnemy: () => game.debugNearestEnemy(),
  aiInfo: () => game.debugAIInfo(),
  aiStats: () => game.debugAIStats(),
  forceControl: (i: number, v: number) => game.debugForceControl(i, v),
  setTickets: (b: number, r: number) => game.debugSetTickets(b, r),
  selectDeploy: (i: number) => game.selectDeploy(i),
  confirmDeploy: () => game.confirmDeploy(),
  restart: () => game.restart(),
  pause: () => game.pause(),
  resume: () => game.resume(),
  fps: () => game.debugFps(),
  render: () => game.debugRenderInfo(),
  throwEnemyNadeAt: (x: number, z: number, fuse?: number) => game.debugThrowEnemyNadeAt(x, z, fuse),
  forceAIGrenade: () => game.debugForceAIGrenade(),
  inBounds: (x: number, z: number, margin?: number) => MAP.inBounds(x, z, margin),
  get playPoly() { return MAP.features.playPoly; },
  get mapBounds() { return MAP.features.bounds; },
  get tower() { return MAP.features.tower; },
  get points() { return MAP.points.map((p) => ({ id: p.id, desc: p.desc, x: p.x, y: p.y, z: p.z })); },
  get mapId() { return game.mapId; },
  get teamSize() { return game.teamSize; },
  get deployHome() { return MAP.deployHome; },
  get deployVanguard() { return MAP.deployVanguard; },
  sim: (seconds: number, sampleEvery = 1, dt = 1 / 30) => game.debugRunSim(seconds, sampleEvery, dt),
  deployLabel: (i: number) => game.deployLabel(i),
  squads: () => (game as unknown as { aiCtx: { squads?: unknown[] } }).aiCtx.squads ?? [],
  navAudit: () => (game.world as unknown as { navAudit?: () => unknown[] }).navAudit?.() ?? [],
  path: (x: number, z: number, pointIdx: number, entry?: number) => MAP.getPathToPoint(x, z, pointIdx, entry),
};