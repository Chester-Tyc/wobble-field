import * as THREE from 'three';
import { BLUE, type Team } from './config';
import { clamp } from './math';
import type { MapRuntime } from './mapRuntime';

/**
 * WOBBLE-015（P2-3 载具轻量版）：玩具越野吉普 + 玩具轻型坦克。
 * 本文件只放「与 Game 无关」的部分：规格表、程序化建模、驾驶物理、道路寻路、出生点计算。
 * 上下车 / 开火 / 伤害 / 重生 / HUD 由 game.ts 驱动。
 */

export type VehicleKind = 'jeep' | 'tank';

export interface VehicleSpec {
  kind: VehicleKind;
  name: string;
  /** 车体碰撞半径（m） */
  radius: number;
  /** 车体长（m，沿行驶方向） */
  length: number;
  /** 命中盒高度（m） */
  hitHeight: number;
  maxHp: number;
  /** 前进 / 倒车最高速度（m/s） */
  maxSpeed: number;
  revSpeed: number;
  accel: number;
  brake: number;
  /** 满速转向角速度（rad/s） */
  steerRate: number;
  /** 能爬的最大坡度 tan（前探 2.6m 的高差/距离） */
  maxSlope: number;
  /** 能涉的最大水深（m） */
  maxWater: number;
  /** 驾驶相机：跟车距离 / 视点高度 */
  camDist: number;
  camHeight: number;
  /** 车载武器 */
  weaponName: string;
  fireInterval: number;
  /** 弹匣（坦克 = 1，每发都装填） */
  mag: number;
  reload: number;
  damage: number;
  /** >0 = 炮弹：命中点爆炸半径（m） */
  splash: number;
  splashDamage: number;
  range: number;
  /** 小口径子弹对载具的伤害系数（打在车体上的子弹伤害 × 该系数） */
  bulletK: number;
  /** WOBBLE-019：座位数（0 号=驾驶/主武器；1 号=机枪位；2 号=后座随车） */
  seats: number;
  seatShort: string[];
  seatNames: string[];
  /** 碾压/撞人所需最低速度（m/s） */
  ramSpeed: number;
  /** 被摧毁后回基地重新刷新的秒数 */
  respawn: number;
}

export const VEHICLE_SPECS: Record<VehicleKind, VehicleSpec> = {
  jeep: {
    kind: 'jeep', name: '越野吉普', radius: 1.75, length: 4.2, hitHeight: 2.05,
    maxHp: 300, maxSpeed: 17, revSpeed: 6.5, accel: 10.5, brake: 17, steerRate: 2.05, maxSlope: 0.62, maxWater: 0.95,
    camDist: 8.2, camHeight: 2.35,
    weaponName: '车载机枪', fireInterval: 0.085, mag: 180, reload: 2.2, damage: 15, splash: 0, splashDamage: 0, range: 170,
    bulletK: 0.42, seats: 3, seatShort: ['驾驶', '机枪位', '后座'], seatNames: ['驾驶 · 车载机枪', '副驾 · 车装机枪', '后座 · 随车'], ramSpeed: 5, respawn: 26,
  },
  tank: {
    kind: 'tank', name: '轻型坦克', radius: 2.45, length: 5.6, hitHeight: 2.7,
    maxHp: 760, maxSpeed: 9.4, revSpeed: 4.4, accel: 5.6, brake: 12, steerRate: 1.35, maxSlope: 0.55, maxWater: 0.82,
    camDist: 11.5, camHeight: 3.3,
    weaponName: '坦克主炮', fireInterval: 2.7, mag: 1, reload: 2.7, damage: 130, splash: 7.2, splashDamage: 145, range: 420,
    bulletK: 0.18, seats: 2, seatShort: ['驾驶', '车顶'], seatNames: ['驾驶 · 坦克主炮', '车顶 · 车顶机枪'], ramSpeed: 4, respawn: 34,
  },
};

/** 每队载具编成（断岭边境）：2 吉普 + 1 轻坦；旧图（玩具边境）小一些：1 吉普 + 1 轻坦 */
export function vehicleLineup(mapId: string): VehicleKind[] {
  return mapId === 'ridge' ? ['jeep', 'jeep', 'tank'] : ['jeep', 'tank'];
}

/* ============================================================================
 * 运行时载具对象
 * ========================================================================== */
export interface VehicleMesh {
  root: THREE.Group;
  /** 车身（用于受击闪白 / 后坐） */
  body: THREE.Group;
  wheels: THREE.Object3D[];
  /** 炮塔/机枪座（相对车体旋转） */
  turret: THREE.Object3D;
  muzzle: THREE.Object3D;
  mats: THREE.MeshLambertMaterial[];
  teamMat: THREE.MeshLambertMaterial;
  baseColor: number;
}

export interface Vehicle {
  id: number;
  kind: VehicleKind;
  team: Team;
  x: number;
  y: number;
  z: number;
  yaw: number;
  pitch: number;
  roll: number;
  speed: number;
  /** 视觉：前轮转向角（平滑量） */
  steerVis: number;
  /** 视觉：炮塔相对车体朝向（rad）与俯仰 */
  turretYaw: number;
  turretPitch: number;
  hp: number;
  maxHp: number;
  alive: boolean;
  /** 驾驶员 unit id（-1 = 无人） */
  driverId: number;
  /** AI 运输吉普的乘员（[0] = 司机，其余为乘客）；没有 AI 驾驶时为空数组 */
  crew: number[];
  /** AI 驾驶路线（道路节点）与路点索引；null = 不由 AI 驾驶 */
  aiRoute: { x: number; z: number }[] | null;
  aiWp: number;
  aiStuckT: number;
  aiDone: boolean;
  /** WOBBLE-018：AI 司机规避机动（剩余秒数 / 威胁坐标 / 冷却 / 累计次数） */
  aiEvadeT: number;
  aiEvadeX: number;
  aiEvadeZ: number;
  aiEvadeCd: number;
  aiEvades: number;
  /** 车内武器状态（玩家驾驶用；AI 车不用） */
  cooldown: number;
  ammo: number;
  reloadT: number;
  /** 出生点 */
  spawnX: number;
  spawnZ: number;
  spawnYaw: number;
  respawnT: number;
  floorY: number;
  wheelSpin: number;
  hitFlash: number;
  fireFlash: number;
  recoil: number;
  smokeT: number;
  lastHitBy: number;
  lastHitT: number;
  lastBlocked: 'none' | 'slope' | 'water';
  ramT: number;
  aiUsed: boolean;
  /** WOBBLE-019：座位占用（0=驾驶/主武器，1=机枪位，2=后座随车；-1 空），值为 unit id（含玩家） */
  seats: number[];
  /** WOBBLE-019：AI 机枪手开火冷却 / 累计开火次数 */
  gunnerCd: number;
  gunnerShots: number;
  mesh: VehicleMesh;
}

/** WOBBLE-019：2 号机枪位（吉普副驾 / 坦克车顶）与 AI 机枪手用的轻武器数值 */
export const GUNNER_WPN = { name: '车装机枪', fireInterval: 0.095, mag: 80, reload: 2.0, damage: 13, range: 150, bulletK: 0.3 };

/** WOBBLE-019：座位在车体本地坐标里的偏移（+z 朝车头、+x 朝右、y 为坐高） */
export function seatOffset(kind: VehicleKind, seat: number): { x: number; y: number; z: number } {
  if (kind === 'jeep') {
    if (seat <= 0) return { x: -0.38, y: 0.85, z: -0.1 };
    if (seat === 1) return { x: 0.42, y: 0.9, z: 0.5 };
    return { x: -0.38, y: 0.88, z: 0.95 };
  }
  if (seat <= 0) return { x: -0.38, y: 1.2, z: -0.1 };
  return { x: 0.0, y: 2.02, z: -0.35 };
}

export function newVehicle(id: number, kind: VehicleKind, team: Team, x: number, z: number, yaw: number, floorY: number): Vehicle {
  const sp = VEHICLE_SPECS[kind];
  return {
    id, kind, team, x, y: floorY, z, yaw, pitch: 0, roll: 0, speed: 0, steerVis: 0,
    turretYaw: 0, turretPitch: 0,
    hp: sp.maxHp, maxHp: sp.maxHp, alive: true, driverId: -1, crew: [], aiRoute: null, aiWp: 0, aiStuckT: 0, aiDone: false,
    aiEvadeT: 0, aiEvadeX: 0, aiEvadeZ: 0, aiEvadeCd: 0, aiEvades: 0,
    seats: new Array(sp.seats).fill(-1), gunnerCd: 0, gunnerShots: 0,
    cooldown: 0, ammo: sp.mag, reloadT: 0,
    spawnX: x, spawnZ: z, spawnYaw: yaw, respawnT: 0, floorY,
    wheelSpin: 0, hitFlash: 0, fireFlash: 0, recoil: 0, smokeT: 0, lastHitBy: 0, lastHitT: -99, lastBlocked: 'none', ramT: 0, aiUsed: false,
    mesh: buildVehicleMesh(kind, team),
  };
}

/* ============================================================================
 * 程序化「玩具」载具建模（本地坐标：车头朝 -Z）
 * ========================================================================== */

const TIRE = 0x17191d;
const METAL = 0x8f99a4;
const DARKMETAL = 0x3a4048;
const GLASS = 0x8fd0e8;
const LAMP = 0xffe08a;

interface PartSpec { geo: THREE.BufferGeometry; color: number; x: number; y: number; z: number; rx?: number; ry?: number; rz?: number }

/** 把一堆小零件按「顶点色」合并成 1 个 Mesh：每辆车从 ~29 次绘制降到 2~6 次（性能优先） */
function mergeParts(parts: PartSpec[], mat: THREE.MeshLambertMaterial): THREE.Mesh {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  const m = new THREE.Matrix4();
  const e = new THREE.Euler();
  const nm = new THREE.Matrix3();
  const v = new THREE.Vector3();
  const n = new THREE.Vector3();
  const c = new THREE.Color();
  for (const p of parts) {
    const g = p.geo.index ? p.geo.toNonIndexed() : p.geo;
    e.set(p.rx ?? 0, p.ry ?? 0, p.rz ?? 0);
    m.makeRotationFromEuler(e);
    m.setPosition(p.x, p.y, p.z);
    nm.getNormalMatrix(m);
    c.setHex(p.color);
    const gp = g.attributes.position;
    const gn = g.attributes.normal;
    for (let i = 0; i < gp.count; i++) {
      v.fromBufferAttribute(gp, i).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      n.fromBufferAttribute(gn, i).applyMatrix3(nm).normalize();
      nor.push(n.x, n.y, n.z);
      col.push(c.r, c.g, c.b);
    }
    if (g !== p.geo) g.dispose();
    p.geo.dispose();
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  geo.computeBoundingSphere();
  const mesh = new THREE.Mesh(geo, mat);
  return mesh;
}

function pb(parts: PartSpec[], w: number, h: number, d: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): void {
  parts.push({ geo: new THREE.BoxGeometry(w, h, d), color, x, y, z, rx, ry, rz });
}
function pc(parts: PartSpec[], rt: number, rb: number, h: number, seg: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0): void {
  parts.push({ geo: new THREE.CylinderGeometry(rt, rb, h, seg), color, x, y, z, rx, ry, rz });
}

export function buildVehicleMesh(kind: VehicleKind, team: Team): VehicleMesh {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const baseColor = kind === 'jeep' ? (team === BLUE ? 0x2f63c9 : 0xb8412f) : (team === BLUE ? 0x2c569f : 0x9c3a2c);
  const teamColor = team === BLUE ? 0x6fa8ff : 0xff8a6e;
  // 单材质 + 顶点色：车身/炮塔/轮子各 1 次绘制
  const mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  const mats: THREE.MeshLambertMaterial[] = [mat];

  const wheels: THREE.Object3D[] = [];
  const addWheel = (x: number, y: number, z: number, r: number, w: number): void => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const parts: PartSpec[] = [];
    pc(parts, r, r, w, 12, TIRE, 0, 0, 0, 0, 0, Math.PI / 2);
    pc(parts, r * 0.45, r * 0.45, w + 0.04, 8, METAL, 0, 0, 0, 0, 0, Math.PI / 2);
    g.add(mergeParts(parts, mat));
    body.add(g);
    wheels.push(g);
  };

  const turret = new THREE.Group();
  const muzzle = new THREE.Object3D();
  const bp: PartSpec[] = [];
  const tp: PartSpec[] = [];

  if (kind === 'jeep') {
    // 底盘 + 车身
    pb(bp, 1.86, 0.5, 3.7, baseColor, 0, 0.86, 0);
    pb(bp, 1.7, 0.28, 1.15, baseColor, 0, 1.16, -1.16);
    pb(bp, 1.9, 0.16, 0.26, DARKMETAL, 0, 0.66, -1.93);
    pb(bp, 1.9, 0.16, 0.26, DARKMETAL, 0, 0.66, 1.93);
    // 引擎盖白条 + 侧面队色条
    pb(bp, 0.46, 0.03, 1.1, teamColor, 0, 1.315, -1.16);
    pb(bp, 1.88, 0.12, 2.2, teamColor, 0, 0.98, 0.2);
    // 挡风玻璃框 + 玻璃
    pb(bp, 1.66, 0.56, 0.08, DARKMETAL, 0, 1.52, -0.56, -0.26);
    pb(bp, 1.46, 0.42, 0.04, GLASS, 0, 1.5, -0.53, -0.26);
    // 防滚架
    pb(bp, 0.09, 0.86, 0.09, DARKMETAL, -0.78, 1.62, 0.5);
    pb(bp, 0.09, 0.86, 0.09, DARKMETAL, 0.78, 1.62, 0.5);
    pb(bp, 1.66, 0.09, 0.09, DARKMETAL, 0, 2.06, 0.5);
    // 座椅
    pb(bp, 1.5, 0.3, 0.62, DARKMETAL, 0, 1.24, 0.62);
    pb(bp, 1.5, 0.5, 0.14, DARKMETAL, 0, 1.56, 0.98);
    // 车灯
    pb(bp, 0.3, 0.2, 0.08, LAMP, -0.62, 1.02, -1.97);
    pb(bp, 0.3, 0.2, 0.08, LAMP, 0.62, 1.02, -1.97);
    // 备胎
    pc(bp, 0.4, 0.4, 0.24, 12, TIRE, 0, 1.2, 2.02, Math.PI / 2);
    // 车轮
    addWheel(-0.98, 0.46, -1.28, 0.46, 0.34);
    addWheel(0.98, 0.46, -1.28, 0.46, 0.34);
    addWheel(-0.98, 0.46, 1.34, 0.46, 0.34);
    addWheel(0.98, 0.46, 1.34, 0.46, 0.34);
    // 车载机枪（炮塔座：在防滚架顶）
    turret.position.set(0, 2.2, 0.42);
    pc(tp, 0.1, 0.14, 0.34, 8, DARKMETAL, 0, -0.16, 0);
    pb(tp, 0.3, 0.24, 0.72, DARKMETAL, 0, 0.06, -0.22);
    pb(tp, 0.14, 0.12, 1.15, METAL, 0, 0.1, -1.05);
    pb(tp, 0.42, 0.42, 0.06, METAL, 0, 0.1, -0.62); // 防盾
    pb(tp, 0.1, 0.2, 0.3, teamColor, 0, 0.28, -0.27);
    muzzle.position.set(0, 0.1, -1.68);
  } else {
    // 坦克：履带 + 车体 + 炮塔
    pb(bp, 2.3, 0.72, 3.7, baseColor, 0, 0.95, 0.1);
    pb(bp, 2.2, 0.46, 1.15, baseColor, 0, 1.3, -1.28, 0.42);
    pb(bp, 2.42, 0.1, 1.1, teamColor, 0, 0.96, -1.3);
    pb(bp, 0.64, 0.9, 4.5, TIRE, -1.42, 0.5, 0.05);
    pb(bp, 0.64, 0.9, 4.5, TIRE, 1.42, 0.5, 0.05);
    pb(bp, 0.72, 0.1, 4.5, DARKMETAL, -1.42, 1.02, 0.05);
    pb(bp, 0.72, 0.1, 4.5, DARKMETAL, 1.42, 1.02, 0.05);
    for (const sx of [-1.77, 1.77]) {
      for (let i = 0; i < 4; i++) pc(bp, 0.34, 0.34, 0.12, 10, METAL, sx, 0.52, -1.5 + i * 1.0, 0, 0, Math.PI / 2);
    }
    pb(bp, 1.7, 0.08, 1.0, DARKMETAL, 0, 1.34, 1.45);
    pb(bp, 0.28, 0.18, 0.08, LAMP, -0.85, 1.22, -1.93);
    pb(bp, 0.28, 0.18, 0.08, LAMP, 0.85, 1.22, -1.93);
    // 炮塔（相对车体旋转）
    turret.position.set(0, 1.72, 0.05);
    pc(tp, 0.92, 1.06, 0.56, 12, baseColor, 0, 0.28, 0);
    pb(tp, 1.35, 0.44, 1.5, baseColor, 0, 0.3, 0.05);
    pb(tp, 1.38, 0.05, 1.54, teamColor, 0, 0.545, 0.05);
    pc(tp, 0.3, 0.32, 0.24, 10, DARKMETAL, -0.36, 0.68, 0.32);
    pb(tp, 0.5, 0.4, 0.46, DARKMETAL, 0, 0.32, -0.95);
    pc(tp, 0.095, 0.12, 2.7, 10, METAL, 0, 0.32, -2.1, Math.PI / 2);
    pc(tp, 0.16, 0.16, 0.5, 10, DARKMETAL, 0, 0.32, -1.75, Math.PI / 2);
    muzzle.position.set(0, 0.32, -3.5);
  }
  body.add(mergeParts(bp, mat));
  turret.add(mergeParts(tp, mat));
  turret.add(muzzle);
  body.add(turret);

  root.traverse((o) => {
    o.frustumCulled = true;
    (o as THREE.Mesh).castShadow = false;
    (o as THREE.Mesh).receiveShadow = false;
  });
  // teamMat 与 mats[0] 同一材质：受击闪白用 emissive、血量变暗用 color 乘系数（见 game.ts syncVehicleVisual）
  return { root, body, wheels, turret, muzzle, mats, teamMat: mat, baseColor };
}

/** 清理一辆车的几何/材质（重开一局或重刷时调用） */
export function disposeVehicleMesh(m: VehicleMesh): void {
  m.root.parent?.remove(m.root);
  m.root.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (mesh.geometry) mesh.geometry.dispose();
  });
  for (const mm of m.mats) mm.dispose();
}



/* ============================================================================
 * 驾驶物理（地形跟随 + 碰撞 + 陡坡/深水阻挡 + 姿态）
 * ========================================================================== */
export interface VehiclePhysicsEnv {
  ground(x: number, z: number): number;
  bridge(x: number, z: number): number | null;
  resolve(pos: THREE.Vector3, vel: THREE.Vector3, radius: number): void;
  waterY: number;
}

export interface StepResult {
  /** 被地形阻挡：'slope' 坡太陡 / 'water' 水深 */
  blocked: 'none' | 'slope' | 'water';
  /** 撞到了建筑/掩体/边界（这一帧位移被吃掉 >1/4） */
  hitWall: boolean;
}

const _stepPos = new THREE.Vector3();
const _stepVel = new THREE.Vector3();

export function vehicleSurfaceY(env: VehiclePhysicsEnv, x: number, z: number): number {
  const g = env.ground(x, z);
  const b = env.bridge(x, z);
  return b !== null && b > g ? b : g;
}

/**
 * 步进一辆载具：throttle ∈ [-1,1]（+ 前进 / - 倒车），steer ∈ [-1,1]（+ 左 / - 右，和 A/D 对应）。
 * 玩家与 AI 都走这一个函数，保证「AI 开得上去的坡，玩家也开得上去」。
 */
export function stepVehiclePhysics(v: Vehicle, throttle: number, steer: number, dt: number, env: VehiclePhysicsEnv): StepResult {
  const sp = VEHICLE_SPECS[v.kind];
  const fx = -Math.sin(v.yaw);
  const fz = -Math.cos(v.yaw);
  const curY = vehicleSurfaceY(env, v.x, v.z);
  const aheadD = 2.6;
  const aheadY = vehicleSurfaceY(env, v.x + fx * aheadD, v.z + fz * aheadD);
  const slope = (aheadY - curY) / aheadD;
  const waterDepth = env.waterY - aheadY;

  // 目标速度
  let target = 0;
  if (throttle > 0.01) target = sp.maxSpeed * throttle;
  else if (throttle < -0.01) target = sp.revSpeed * throttle;
  else target = 0;

  // 陡坡 / 深水阻挡（只挡前进方向；倒车不受前探阻挡）
  let blocked: 'none' | 'slope' | 'water' = 'none';
  if (throttle > 0.01) {
    if (waterDepth > sp.maxWater) blocked = 'water';
    else if (slope > sp.maxSlope) blocked = 'slope';
  }
  if (blocked !== 'none') {
    v.speed = approachNum(v.speed, 0, sp.brake * 1.4 * dt);
  } else if (v.speed * target >= -0.01) {
    const rate = Math.abs(target) > Math.abs(v.speed) ? sp.accel : sp.brake;
    v.speed = approachNum(v.speed, target, rate * dt);
  } else {
    v.speed = approachNum(v.speed, target, sp.brake * dt);
  }
  // 浅水/泥地：小幅减速
  if (waterDepth > 0.2) v.speed *= Math.exp(-0.9 * dt);
  if (Math.abs(v.speed) < 0.02 && Math.abs(throttle) < 0.02) v.speed = 0;

  // 转向：轮式需要滚动；坦克可以低速原地转（但更慢）
  const absS = Math.abs(v.speed);
  const pivot = v.kind === 'tank' && Math.abs(throttle) < 0.05 && Math.abs(steer) > 0.05;
  if (Math.abs(steer) > 0.02 && (absS > 0.25 || pivot)) {
    const k = clamp(absS / 4.5, v.kind === 'tank' ? 0.5 : 0.4, 1);
    const dir = v.speed >= -0.05 ? 1 : -1;
    v.yaw += steer * sp.steerRate * k * (pivot ? 0.55 : dir) * dt;
  }
  if (Math.abs(steer) > 0.02 && Math.abs(throttle) > 0.05) v.steerVis = steer;
  else v.steerVis *= Math.exp(-6 * dt);

  // 位移 + 碰撞
  const fx2 = -Math.sin(v.yaw);
  const fz2 = -Math.cos(v.yaw);
  const vx = fx2 * v.speed;
  const vz = fz2 * v.speed;
  const beforeX = v.x;
  const beforeZ = v.z;
  _stepPos.set(v.x, curY, v.z);
  _stepVel.set(vx, 0, vz);
  _stepPos.x += vx * dt;
  _stepPos.z += vz * dt;
  env.resolve(_stepPos, _stepVel, sp.radius);
  const wantL = Math.hypot(vx * dt, vz * dt);
  const gotL = Math.hypot(_stepPos.x - beforeX, _stepPos.z - beforeZ);
  let hitWall = false;
  if (wantL > 0.004 && gotL < wantL * 0.72) {
    hitWall = true;
    v.speed *= Math.exp(-9 * dt);
  }
  v.x = _stepPos.x;
  v.z = _stepPos.z;

  // 地面贴合 + 姿态
  const y0 = vehicleSurfaceY(env, v.x, v.z);
  v.floorY = y0;
  v.y = v.y + (y0 - v.y) * Math.min(1, dt * 14);
  const halfL = sp.length * 0.4;
  const halfW = sp.radius * 0.78;
  const fY = vehicleSurfaceY(env, v.x + fx2 * halfL, v.z + fz2 * halfL);
  const bY = vehicleSurfaceY(env, v.x - fx2 * halfL, v.z - fz2 * halfL);
  const rx = Math.cos(v.yaw);
  const rz = -Math.sin(v.yaw);
  const lY = vehicleSurfaceY(env, v.x - rx * halfW, v.z - rz * halfW);
  const rY = vehicleSurfaceY(env, v.x + rx * halfW, v.z + rz * halfW);
  const wantPitch = Math.atan2(fY - bY, halfL * 2);
  const wantRoll = Math.atan2(rY - lY, halfW * 2);
  v.pitch += (wantPitch - v.pitch) * Math.min(1, dt * 9);
  v.roll += (wantRoll - v.roll) * Math.min(1, dt * 9);
  v.wheelSpin += (v.speed * dt) / 0.46;
  v.lastBlocked = blocked;
  return { blocked, hitWall };
}

function approachNum(a: number, b: number, maxStep: number): number {
  const d = b - a;
  if (Math.abs(d) <= maxStep) return b;
  return a + Math.sign(d) * maxStep;
}

/* ============================================================================
 * 出生点：找基地最近的道路出城口，把车停在路上（不占主干道中央）
 * ========================================================================== */
export function computeVehicleSpawns(MAP: MapRuntime, team: Team, kinds: VehicleKind[]): { x: number; z: number; yaw: number }[] {
  const home = MAP.teamHome[team] ?? { x: 0, z: 0 };
  const roads = MAP.features?.roads ?? [];
  let bestD = Infinity;
  let bpts: [number, number][] | null = null;
  let bidx = -1;
  for (const rd of roads) {
    for (let i = 0; i < rd.pts.length; i++) {
      const d = Math.hypot(rd.pts[i][0] - home.x, rd.pts[i][1] - home.z);
      if (d < bestD) { bestD = d; bpts = rd.pts; bidx = i; }
    }
  }
  // 沿「出城路」折线依次停放：吉普 9m → 吉普 16.5m → 坦克 24m（间距 ≥ 车长 + 间隙，绝不叠车）
  const dirs: { x: number; z: number }[] = [];
  let seq: [number, number][] = [];
  if (bpts && bestD < 30) {
    const fwd = bpts.slice(bidx);
    const rev = bpts.slice(0, bidx + 1).reverse();
    const far = (a: [number, number][]) => Math.hypot(a[a.length - 1][0] - home.x, a[a.length - 1][1] - home.z);
    seq = far(fwd) >= far(rev) ? fwd : rev;
    const p0 = bpts[bidx];
    for (const j of [bidx - 1, bidx + 1]) {
      if (j < 0 || j >= bpts.length) continue;
      const dx = bpts[j][0] - p0[0];
      const dz = bpts[j][1] - p0[1];
      const l = Math.hypot(dx, dz);
      if (l > 2) dirs.push({ x: dx / l, z: dz / l });
    }
  }
  const posAt = (dist: number): { x: number; z: number; yaw: number } => {
    if (seq.length < 2) {
      const d = dirs[0] ?? { x: home.x <= 0 ? 1 : -1, z: 0 };
      return { x: home.x + d.x * dist, z: home.z + d.z * dist, yaw: Math.atan2(-d.x, -d.z) };
    }
    let rem = dist;
    let px = seq[0][0];
    let pz = seq[0][1];
    for (let i = 1; i < seq.length; i++) {
      const nx = seq[i][0];
      const nz = seq[i][1];
      const seg = Math.hypot(nx - px, nz - pz);
      if (seg > 0.01 && rem <= seg) {
        const t = rem / seg;
        return { x: px + (nx - px) * t, z: pz + (nz - pz) * t, yaw: Math.atan2(-(nx - px), -(nz - pz)) };
      }
      rem -= seg;
      px = nx;
      pz = nz;
    }
    const a = seq[seq.length - 2];
    const b = seq[seq.length - 1];
    return { x: b[0], z: b[1], yaw: Math.atan2(-(b[0] - a[0]), -(b[1] - a[1])) };
  };
  const out: { x: number; z: number; yaw: number }[] = [];
  for (let i = 0; i < kinds.length; i++) {
    const kind = kinds[i];
    // 同队车辆沿路错开：第 0 辆 9m、第 1 辆 16.5m、第 2 辆（坦克）24m
    const along = 9 + i * 7.5;
    let { x, z, yaw } = posAt(along);
    // 夹回可玩区
    const cl = MAP.clampToPoly(x, z, VEHICLE_SPECS[kind].radius + 1.0);
    if (cl.moved) { x = cl.x; z = cl.z; }
    // 若不在界内，退到基地门口
    if (!MAP.inBounds(x, z, 1.5)) {
      const d = dirs[0] ?? { x: home.x <= 0 ? 1 : -1, z: 0 };
      x = home.x + d.x * 6; z = home.z + d.z * 6; yaw = Math.atan2(-d.x, -d.z);
    }
    out.push({ x, z, yaw });
  }
  return out;
}

/* ============================================================================
 * 道路图寻路（AI 司机沿着真实道路开：基地 → 目标据点）
 * ========================================================================== */
export function findRoadPath(MAP: MapRuntime, from: { x: number; z: number }, to: { x: number; z: number }): { x: number; z: number }[] | null {
  const roads = MAP.features?.roads ?? [];
  if (!roads.length) return null;
  const nodes: { x: number; z: number }[] = [];
  const keyOf = (x: number, z: number): number => {
    for (let i = 0; i < nodes.length; i++) if (Math.hypot(nodes[i].x - x, nodes[i].z - z) < 2.4) return i;
    nodes.push({ x, z });
    return nodes.length - 1;
  };
  const adj = new Map<number, [number, number][]>();
  const link = (a: number, b: number, w: number): void => {
    if (!adj.has(a)) adj.set(a, []);
    adj.get(a)!.push([b, w]);
  };
  for (const rd of roads) {
    let prev = -1;
    for (const pt of rd.pts) {
      const id = keyOf(pt[0], pt[1]);
      if (prev >= 0 && prev !== id) {
        const w = Math.hypot(nodes[prev].x - nodes[id].x, nodes[prev].z - nodes[id].z);
        link(prev, id, w);
        link(id, prev, w);
      }
      prev = id;
    }
  }
  const nearest = (p: { x: number; z: number }): number => {
    let bi = -1;
    let bd = Infinity;
    for (let i = 0; i < nodes.length; i++) {
      const d = Math.hypot(nodes[i].x - p.x, nodes[i].z - p.z);
      if (d < bd) { bd = d; bi = i; }
    }
    return bi;
  };
  const s = nearest(from);
  const t = nearest(to);
  if (s < 0 || t < 0) return null;
  const dist = new Map<number, number>();
  const prevN = new Map<number, number>();
  dist.set(s, 0);
  const open = new Set<number>([s]);
  while (open.size) {
    let cur = -1;
    let cd = Infinity;
    for (const n of open) {
      const d = dist.get(n) ?? Infinity;
      if (d < cd) { cd = d; cur = n; }
    }
    open.delete(cur);
    if (cur === t) break;
    for (const [nb, w] of adj.get(cur) ?? []) {
      const nd = cd + w;
      if (nd < (dist.get(nb) ?? Infinity)) {
        dist.set(nb, nd);
        prevN.set(nb, cur);
        open.add(nb);
      }
    }
  }
  if (!dist.has(t)) return null;
  const path: { x: number; z: number }[] = [];
  let c: number | undefined = t;
  while (c !== undefined) {
    path.push({ x: nodes[c].x, z: nodes[c].z });
    if (c === s) break;
    c = prevN.get(c);
  }
  path.reverse();
  return path;
}

/** 团队颜色（HUD / 小地图） */
export function vehicleTeamColor(team: Team): string {
  return team === BLUE ? '#6fa8ff' : '#ff8a6e';
}
