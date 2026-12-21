import './style.css';
import * as THREE from 'three';
import { Game } from './game/game';
import { POINTS, terrainHeight, groundHeight, bridgeSurface, streamZ } from './game/world';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const game = new Game(canvas);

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
  terrain: (x: number, z: number) => terrainHeight(x, z),
  ground: (x: number, z: number) => groundHeight(x, z),
  bridge: (x: number, z: number) => bridgeSurface(x, z),
  streamZ: (x: number) => streamZ(x),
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
  points: POINTS.map((p) => ({ id: p.id, x: p.x, y: p.y, z: p.z })),
};