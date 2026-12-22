import type * as THREE from 'three';
import type { Rig } from './soldier';
import type { Team } from './config';
import type { World } from './world';
import type { RidgeWorld } from './ridge';
export type WorldLike = World | RidgeWorld;

/** R2.1：到达后按真实对手姿态/落脚点/地形复核的掩体结论 */
export interface CoverRecheckRec {
  t: number;
  unitId: number;
  team: Team;
  cpIdx: number;
  cpX: number; cpY: number; cpZ: number;
  stance: 0 | 1;
  x: number; y: number; z: number;
  enemyX: number; enemyZ: number; enemyFootY: number; enemyCrouched: boolean;
  dist: number;
  headBlocked: boolean;
  torsoTopBlocked: boolean;
  playerEyeBlocked: boolean;
  chestBlocked: boolean;
  bodyCovered: boolean;
  standHeadBlocked: boolean;
  standChestBlocked: boolean;
  canCounterStandChest: boolean;
  canCounterStandHead: boolean;
  headSafe: boolean;
  verdict: string;
  staticProtection: string | null;
  firstArrival: boolean;
}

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
  /** 当前掩体是低掩体（蹲姿躲藏、原地起身对射；false = 高掩体侧移探头） */
  coverLow: boolean;
  /** R2.1：到达后复核结论（首次到达/换敌人姿态后每 0.5s 复核；用于区分安全蹲藏与部分遮挡） */
  coverChecked: boolean;
  coverHeadSafe: boolean;
  coverBodyCovered: boolean;
  coverCounterStand: boolean;
  coverVerdict: string;
  coverRecheckT: number;
  /** 跑向掩体的计时（>1.9s 还没到位 → 放弃该掩体，避免和其他 AI 抢点卡死） */
  coverApproachT: number;
  /** WOBBLE-001D：手雷（AI 也会扔会躲） */
  grenades: number;
  grenadeCooldown: number;
  nadeThrowT: number;
  nadeDodgeT: number;
  nadeDodgeX: number;
  nadeDodgeZ: number;
  hurtBy: number;
  hurtByT: number;
  // ---- WOBBLE-001E：小队化 / 稳定动线 ----
  /** 所属小队 id（AIContext.squads），-1 = 未分配 */
  squadId: number;
  /** 小队内位置：front 前排进圈 / rear 后排掩护 / guard 守来路 */
  role: 'front' | 'rear' | 'guard';
  /** 小队内槽位 0..n-1（错开站位与横向偏移） */
  slot: number;
  /** 已同步到的小队路线版本（变化时才重取路线） */
  routeVersion: number;
  /** 临时屏蔽的失败导航边 "a:b"，避免反复撞同一处 */
  avoidEdges: string[];
  avoidT: number;
  /** 正在返回/已到达的落单回队计时 */
  regroupT: number;
  /** 非交战停滞（走路意图但位置几乎没动）累计，供 001E 验收记录 */
  stallT: number;
  /** 最近一次卡住原因 */
  failReason: string;
  /** 守卫站位 */
  guardX: number;
  guardZ: number;
}

/** WOBBLE-001E：3~4 人小队（共享任务/路线/可见敌情，不共享透视） */
export type SquadTask = 'advance' | 'capture' | 'guard' | 'reinforce' | 'flank';
export interface Squad {
  id: number;
  team: Team;
  /** 0 北线 / 1 中线 / 2 南线 */
  lane: 0 | 1 | 2;
  name: string;
  memberIds: number[];
  targetPoint: number;
  task: SquadTask;
  entryNode: number;
  route: { x: number; z: number }[];
  routeVersion: number;
  /** 当前路线首节点是哪个小组锚点（用于判断路线是否还通） */
  anchorX: number;
  anchorZ: number;
  laneAnchorX: number;
  laneAnchorZ: number;
  targetSince: number;
  guardUntil: number;
  guardX: number;
  guardZ: number;
  /** 小队内共享的“最近可见敌情”（仅来自成员真实视野） */
  sightX: number;
  sightZ: number;
  sightT: number;
  sightEnemyId: number;
  /** 开局延迟出发（后续队仍由基地推进） */
  startDelay: number;
  /** 南线包抄派发冷却 */
  flankCooldown: number;
  /** 路线失败/受阻记录 */
  lastBlockedT: number;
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
  /** 蹲伏（玩家按 C / AI 在低掩体后蹲藏）：眼位降低约 0.52m、移速约 0.52×、散布更小 */
  crouched: boolean;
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
  world: WorldLike;
  teamSize?: number;
  units: Unit[];
  time: number;
  /** control[i] ∈ [-1,1]：+ 蓝队控制，- 红队控制 */
  control: number[];
  pointOwner: (Team | null)[];
  /** 当前是否处于争夺状态（真实旗帜状态，非透视） */
  contested: boolean[];
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>): { x: number; z: number }[];
  aiShoot(unit: Unit, origin: THREE.Vector3, dir: THREE.Vector3): void;
  /** AI 行为统计（验收/调试：进入掩体次数） */
  stats: {
    coverEntries: number;
    peeks: number;
    coverFails?: number;
    crouchHides?: number;
    coverArrives?: number;
    partialCoverArrivals?: number;
    entrySwitches?: number;
    stuckEvents?: number;
    routeFails?: number;
    flankDispatches?: number;
    reinforceEvents?: number;
    guardAssigns?: number;
    routeKeeps?: number;
    southFlankArrivals?: number;
  };
  /** WOBBLE-001E：小队列表（由 setupSquads 初始化，updateSquads 驱动） */
  squads?: Squad[];
  /** WOBBLE-001E：真实事件回调（玩家可读提示：C 遭反攻 · 2 名队友回援） */
  onSquadEvent?: (evt: { type: 'reinforce' | 'guard' | 'flank'; team: Team; pointIdx: number; count: number; squadId: number; t: number }) => void;
  /** 001E 行为证据日志：非交战卡住 >1.5s、回援、包抄抵达 */
  stuckLog?: { t: number; x: number; z: number; reason: string; team: Team; id: number; dur: number; mode?: string; role?: string; sq?: number; target?: number; wpX?: number; wpZ?: number }[];
  reinforceLog?: { t: number; team: Team; pointIdx: number; squadId: number; count: number; kind: string }[];
  flankLog?: { t: number; team: Team; squadId: number; x: number; z: number; kind: string }[];
  /** 掩体点占用表（coverPoints 索引 → 占用者 unit id，-1 = 空闲）：防止多个 AI 抢同一块掩体挤成一团
   */
  coverClaims: Int32Array;
  /** R2.1：掩体到达后复核记录（真实对局自然选掩体/隔离测试取证） */
  coverRecheckLog?: CoverRecheckRec[];
  /** AI 扔雷：自动解算抛物线落点，返回是否成功 */
  throwGrenade?(unit: Unit, tx: number, tz: number): boolean;
  /** 当前场上活跃手雷（AI 躲雷用） */
  activeGrenades?(): { x: number; z: number; team: Team; fuse: number; ownerIsPlayer: boolean }[];
}