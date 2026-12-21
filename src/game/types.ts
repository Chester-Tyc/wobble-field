import type * as THREE from 'three';
import type { Rig } from './soldier';
import type { Team } from './config';
import type { World } from './world';

export interface AIState {
  targetPoint: number;
  path: { x: number; z: number }[];
  pathIdx: number;
  repathTimer: number;
  retargetTimer: number;
  mode: 'advance' | 'capture' | 'cover';
  enemyId: number;
  visible: boolean;
  senseTimer: number;
  reaction: number;
  burstLeft: number;
  burstCooldown: number;
  fireTimer: number;
  strafeDir: number;
  strafeTimer: number;
  wanderX: number;
  wanderZ: number;
  wandering: boolean;
  wanderWait: number;
  stuckTimer: number;
  stuckX: number;
  stuckZ: number;
  avoidSign: number;
  wantJump: boolean;
  defendOnly: boolean;
  /** 头顶短气泡冷却 */
  bubbleCooldown: number;
  /** 被击中后的警觉计时（>0 时把攻击者当敌人并朝其压近/转向） */
  alertT: number;
  /** 选定的进场路线入口节点（POINT_ENTRY 随机） */
  entryNode: number;
  /** 掩体点索引（World.coverPoints），-1 = 不在掩体状态 */
  coverIdx: number;
  coverSearchT: number;
  coverHold: number;
  peekT: number;
  peekSide: number;
  /** 探头点坐标（绕墙角/掩体边缘后能看到敌人的站位） */
  peekX: number;
  peekZ: number;
  coverLostT: number;
}

export interface Unit {
  id: number;
  team: Team;
  isPlayer: boolean;
  name: string;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  yaw: number;
  health: number;
  alive: boolean;
  spawnProtect: number;
  grounded: boolean;
  inWater: boolean;
  rig: Rig | null;
  // 动画
  walkPhase: number;
  moveAmt: number;
  recoil: number;
  startle: number;
  animTime: number;
  flashTimer: number;
  aimPitch: number;
  isChuting: boolean;
  // 战绩
  kills: number;
  deaths: number;
  captures: number;
  lastDamageTime: number;
  lastShotTime: number;
  respawnTimer: number;
  /** 头顶沙雕短气泡文本与剩余时间 */
  bubbleText: string;
  bubbleT: number;
  /** Q 标点剩余时间（>0 时头顶红倒三角并在小地图显示） */
  spotT: number;
  ai: AIState | null;
}

export interface AIContext {
  world: World;
  units: Unit[];
  time: number;
  /** control[i] ∈ [-1,1]：+ 蓝队控制，- 红队控制 */
  control: number[];
  pointOwner: (Team | null)[];
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number): { x: number; z: number }[];
  aiShoot(unit: Unit, origin: THREE.Vector3, dir: THREE.Vector3): void;
  /** AI 行为统计（验收/调试：进入掩体次数） */
  stats: { coverEntries: number; peeks: number; coverFails?: number };
}