import type * as THREE from 'three';
import type { Rig } from './soldier';
import type { Team } from './config';
import type { World } from './world';
import type { RidgeWorld } from './ridge006r';
import type { ClassId } from './classes';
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
  path: { x: number; z: number; deck?: boolean }[];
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
  /** WOBBLE-005A：C 反攻二线集结等待（复活后不超过 7.5s，等 3 名同队 C 目标友军在 25m 内即一起压上） */
  rallyHoldUntil: number;
  rallyX: number;
  rallyZ: number;
  /** 非交战停滞（走路意图但位置几乎没动）累计，供 001E 验收记录 */
  stallT: number;
  /** 最近一次卡住原因 */
  failReason: string;
  /** 守卫站位 */
  guardX: number;
  guardZ: number;
  // ---- WOBBLE-004：真实交战互动 / 近失弹 / 最后目击 / 交替掩护 ----
  /** 最近一次真实看见敌人的世界坐标（仅由 senseEnemy 的真实视线写入；丢失视野后只用于短暂压制） */
  lastSeenX: number;
  lastSeenZ: number;
  lastSeenY: number;
  lastSeenT: number;
  /** 被近失弹/命中压制的时间与来袭方向（用于缩回、换掩体/换探头） */
  suppressT: number;
  suppressX: number;
  suppressZ: number;
  /** 失去视野后的短暂盲射压制剩余时间（只朝 lastSeen 点，不锁真人） */
  suppressFireT: number;
  /** 掩体后受压换位：暂时避开刚用过的掩体 */
  avoidCoverIdx: number;
  avoidCoverT: number;
  /** 后组交替推进/拉侧角的剩余与冷却 */
  boundT: number;
  boundCd: number;
  boundX: number;
  boundZ: number;
  /** 交战连续时间（首次看见/近失弹开始） */
  contactT: number;
  /** WOBBLE-004A：本次真实开火命中的目标 id（AI 逐弹记录；盲射/手雷为 -1） */
  lastShotTargetId: number;
  /** WOBBLE-004A：小队交替掩护事件绑定（事件管理器写入，移动/压制组行为按此执行） */
  boundEventId: number;
  boundRole: 'none' | 'suppress' | 'move';
  /** WOBBLE-008：当前 ai.path 是小队的越野路线（不走导航图重算，卡住时按小队越野路线重建） */
  offPath: boolean;
  /** WOBBLE-018：AI 工程兵 RPG（剩余火箭弹 / 射击冷却） */
  rpgAmmo: number;
  rpgCd: number;
}

/** WOBBLE-013：小队专精加成（只对玩家小队的 AI 队友生效；Lv3 急速 / Lv2 抗压） */
export interface SquadBoost {
  boostSpeed: number;
  suppressK: number;
}

/** WOBBLE-008：小队战术路线风格（road=常规导航路网；其余为越野非常规路线） */
export type SquadTactic = 'road' | 'flank' | 'ridge' | 'forest';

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
  route: { x: number; z: number; deck?: boolean }[];
  routeVersion: number;
  /** WOBBLE-107：战略新逻辑字段（放弃目标冷却 / 团灭挂起重分配 / 上帧存活数） */
  bannedPoint?: number;
  bannedUntil?: number;
  wipedPending?: boolean;
  prevAlive?: number;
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
  // ---- WOBBLE-004：任务先分配、路线按动态评分 ----
  /** 当前路线候选键（c_front/c_low/c_high/...）与展示名 */
  approachKey: string;
  approachLabel: string;
  approachKind: string;
  /** 路线切换冷却与次数（禁止反复横跳） */
  routeCooldownUntil: number;
  lastRouteChangeT: number;
  routeSwitches: number;
  /** 小队近期减员时间（路线评分用已知友军伤情） */
  lastCasualtyT: number;
  // ---- WOBBLE-004A：先遣呼叫支援 / 援队冲刺 / 交替掩护事件 ----
  /** 先遣受压观察窗口截止时间（>time 时先遣不单独进圈送死）；呼叫/释放记录见 supportCallLog */
  supportHoldUntil: number;
  /** 上次呼叫支援时间（节流） */
  supportCallT: number;
  /** 收到支援呼叫后的冲刺截止时间（援队提前/提速靠拢） */
  supportRushUntil: number;
  /** 先遣观察窗口内最近一次真实接敌/争夺时间（用于失去接触后提前释放，不死等） */
  supportHoldLastContactT: number;
  /** 小队交替掩护事件冷却与最近事件 */
  boundCd: number;
  boundEventId: number;
  /** 上次作为压制方的火力组编号（0/1），用于下一次换组接替 */
  boundGroup: number;
  /** 侧翼接近后的有限短冲截止时间（不是无限冲锋） */
  flankRushUntil: number;
  /** 每支小队每次接近 C 只给一次短冲，避免反复横跳 */
  flankRushDone: boolean;
  /** WOBBLE-004B：同地点 no_spot 失败记忆（找不到射位时保持掩护、条件变化/超时后再重算） */
  boundNoSpotT: number;
  boundNoSpotX: number;
  boundNoSpotZ: number;
  boundNoSpotEX: number;
  boundNoSpotEZ: number;
  boundNoSpotEnemyId: number;
  // ---- WOBBLE-008：越野非常规路线 / 战术多样性 ----
  /** 当前战术路线风格 */
  tactic: SquadTactic;
  /** 侧翼方向：+1 / -1（相对“据点→己方来向”的夹角方向） */
  tacticSide: number;
  /** 该战术绑定的目标据点（换目标后失效重掷） */
  tacticPoint: number;
  /** 当前路线是否为越野路线（rig.route 由 offroad 生成） */
  offroad: boolean;
  /** 越野路线是否已抵达目标（用于证据记录） */
  offroadArrived: boolean;
  /** 上次战术重掷时间（僵持后换路子用） */
  tacticRollT: number;
  /** WOBBLE-010：玩家对该小队下的攻/守指令（-1=无；有效至 playerOrderUntil） */
  playerOrder: number;
  playerOrderUntil: number;
  /** WOBBLE-021：玩家指令三档——attack 进攻指定据点 / defend 就地防守 / follow 跟随玩家 */
  playerOrderMode: 'attack' | 'defend' | 'follow';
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
  /** WOBBLE-013：小队专精加成（玩家小队的 AI 队友）：Lv3 移速倍率 / Lv2 被压制时长倍率 */
  boostSpeed?: number;
  suppressK?: number;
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
  /** WOBBLE-009：兵种（玩家=大厅所选；AI=按小队槽位混编：突击/医疗/支援/侦察） */
  cls: ClassId;
}

export type BoundEventResult = 'active' | 'success' | 'failed_no_spot' | 'failed_timeout' | 'failed_no_takeover' | 'failed_aborted' | 'failed_no_suppression' | 'target_down';
export interface BoundMoverTakeoverRecord {
  arrivedAt: number | null;
  movedAtArrival: number | null;
  movedAtEnd: number;
  shotsAtEnemyAfterArrival: number;
  firstShotT: number | null;
  secondShotT: number | null;
  suppressSameTargetAtOrBeforeArrival: number;
}
export interface SquadBoundEvent {
  id: number;
  team: Team;
  squadId: number;
  targetPoint: number;
  /** 事件开始时的任务；任务/目标变化即中止并释放射位预留 */
  taskAtStart: SquadTask;
  approachKey: string;
  trigger: 'shot' | 'suppressed';
  triggerShooterId: number;
  triggerX: number;
  triggerZ: number;
  suppressGroup: number;
  moverGroup: number;
  suppressorIds: number[];
  /** 同组有移动资格但只剩一处射位时留守掩护的单位（与实际 mover 分开记录） */
  heldBackIds: number[];
  moverIds: number[];
  enemyId: number;
  enemyTeam: Team | null;
  enemyX: number;
  enemyZ: number;
  startT: number;
  arriveT: number | null;
  endT: number | null;
  suppressShots: number;
  /** 严格朝同一 enemyId 的压制射弹数（用于同目标接替验收；盲射只计 suppressShots） */
  suppressSameTargetShots: number;
  suppressHitTargets: number;
  suppressLastShotT: number | null;
  moverStart: Record<number, { x: number; z: number }>;
  moverSpots: Record<number, { x: number; z: number; coverIdx: number; coverKind: string; stance: number; angleDeg: number; distFromStart: number }>;
  /** 全精度到位时间（秒，ctx.time；不再四舍五入到 0.1s） */
  moverArrived: Record<number, number | null>;
  moverMovedAtArrival: Record<number, number | null>;
  moverMoved: Record<number, number>;
  /** 同事件多个 mover 射位最小间距（米）；单 mover 为 null */
  moverSpotMinSpacing: number | null;
  /** 每个 mover 的严格同目标接替汇总（完整精度） */
  takeoverByMover: Record<number, BoundMoverTakeoverRecord>;
  /** 真正满足“到位后≥2发同目标接替”的实际接替者；失败事件为 null（不再记录首个开枪者） */
  takeoverShooterId: number | null;
  takeoverShots: number;
  takeoverT: number | null;
  result: BoundEventResult;
  reason: string;
  /** 真实开火日志：t 使用 unit.lastShotTime 全精度，targetId 为真实开火目标（盲射 -1） */
  shots: { t: number; unitId: number; targetId: number; role: 'suppress' | 'move' }[];
}
export interface SupportCallLogEntry {
  kind: 'call' | 'release' | 'arrival';
  t: number;
  team: Team;
  squadId: number;
  targetPoint: number;
  x: number;
  z: number;
  alive: number;
  visibleEnemies: number;
  nearestSupportSquadId: number;
  nearestSupportDist: number;
  nearestSupportDistToC?: number;
  nearestSupportX?: number;
  nearestSupportZ?: number;
  supportRushUntil?: number;
  reason?: string;
  holdMs?: number;
}
export interface FlankRushEntry {
  t: number;
  team: Team;
  squadId: number;
  unitId: number;
  approachKey: string;
  x: number;
  z: number;
  distToPoint: number;
  enemyDist: number;
}
export interface CombatLogEntry {
  t: number;
  kind: 'shot' | 'hit' | 'suppress';
  shooterId: number;
  targetId: number;
  byPlayer?: boolean;
  shooterTeam?: Team;
  targetTeam?: Team;
  dmg?: number;
  targetHp?: number;
  targetAlive?: boolean;
  targetCrouched?: boolean;
  modeBefore?: string;
  wasSuppressed?: boolean;
  shooterX?: number;
  shooterZ?: number;
  targetX?: number;
  targetZ?: number;
  dist?: number;
}

export interface AIContext {
  world: WorldLike;
  teamSize?: number;
  units: Unit[];
  time: number;
  /** control[i] ∈ [-1,1]：+ 蓝队控制，- 红队控制 */
  control: number[];
  pointOwner: (Team | null)[];
  /** WOBBLE-014：各据点是否处于「可占领」状态（Rush 只有当前阶段未摧毁的 M-COM 站点为 true） */
  pointActive?: boolean[];
  /** WOBBLE-016：Rush 当前已安放炸药的站点（-1 无）——守军 AI 集体回防拆弹 */
  rushPlantedSite?: number;
  /** 当前是否处于争夺状态（真实旗帜状态，非透视） */
  contested: boolean[];
  getPathToPoint(x: number, z: number, pointIdx: number, entry?: number, avoid?: Set<string>, refY?: number): { x: number; z: number; deck?: boolean }[];
  /** WOBBLE-021：玩家实时位置（“跟随我”小队指令用；无玩家时为 null） */
  playerPos?: { x: number; y: number; z: number } | null;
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
    // WOBBLE-004 行为证据
    routeRescores?: number;
    routeSwitchesByScore?: number;
    routeBlockedReroutes?: number;
    routeStressAvoids?: number;
    combatPins?: number;
    combatHolds?: number;
    boundAdvances?: number;
    flankMoves?: number;
    suppressShots?: number;
    blindSuppressions?: number;
    coverRepositions?: number;
    nearMissAlerts?: number;
    casualtyAlerts?: number;
    // WOBBLE-004A 协同/交替掩护行为证据（只由真实状态机写入）
    supportCalls?: number;
    supportHoldReleases?: number;
    supportArrivals?: number;
    flankRushes?: number;
    boundEvents?: number;
    boundSuccesses?: number;
    boundFailures?: number;
    // WOBBLE-008 越野非常规路线证据
    offroadRoutes?: number;
    offroadFails?: number;
    offroadArrivals?: number;
    offroadSwitches?: number;
    attackTimeouts?: number;
    wipeRedistributions?: number;
  };
  /** WOBBLE-008：越野路线派发/抵达/自愈日志 */
  offroadLog?: { t: number; team: Team; squadId: number; tactic: SquadTactic; side: number; pointIdx: number; kind: 'assign' | 'arrive' | 'fail' | 'reroll' | 'repair'; x: number; z: number; len: number; n: number }[];
  /** WOBBLE-004A：真实枪击/受压触发的交替掩护事件（含失败案例） */
  squadBoundLog?: SquadBoundEvent[];
  /** WOBBLE-004A：先遣呼叫支援与释放记录 */
  supportCallLog?: SupportCallLogEntry[];
  /** WOBBLE-004A：侧翼短冲实际发生记录 */
  flankRushLog?: FlankRushEntry[];
  /** WOBBLE-004A：轻量真实战斗日志（AI 开枪、命中、近失压制）供侧击/同一目标时间戳证据 */
  combatLog?: CombatLogEntry[];
  /** WOBBLE-004：实际阵亡记录（只来自真实 killUnit，供路线近期伤情记忆/近邻队友反应，不读取隐蔽敌人） */
  deathLog?: { t: number; team: Team; id: number; x: number; z: number; killerTeam?: Team; killerX?: number; killerZ?: number }[];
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