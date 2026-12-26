import * as THREE from 'three';
import {
  ADS_SPEED,
  AI_RESPAWN_DELAY,
  AI_SEPARATION_DIST,
  AI_VERT_DIST,
  AI_VIEW_DIST,
  BASE_FOV,
  BLUE,
  CAPTURE_RADIUS,
  EXPLODE_LAUNCH,
  EYE_HEIGHT,
  HEADSHOT_LAUNCH,
  KILL_TICKET_COST,
  MAX_CORPSES,
  PLAYER_RADIUS,
  RECOIL_RECOVER,
  RED,
  REGEN_DELAY,
  REGEN_RATE,
  REGEN_RATE_AI,
  SCORE_CAPTURE,
  SCORE_HEAD,
  SCORE_KILL,
  SCORE_SPOT,
  SLOWMO_REAL_TIME,
  SLOWMO_SCALE,
  SPOT_COOLDOWN,
  SPOT_RANGE,
  SPOT_TIME,
  SPRINT_SPEED,
  TEAM_NAMES,
  TICKETS_MAX,
  TPS_HIDE_DIST,
  WALK_SPEED,
  PLAYER_SUPPRESS_TIME,
  PLAYER_SUPPRESS_SPREAD,
  PLAYER_SUPPRESS_RECOIL,
  REVIVE_WINDOW,
  REVIVE_HP,
  REVIVE_RANGE,
  REVIVE_TOUCH,
  REVIVE_HOLD,
  REVIVE_SCORE,
  AMMO_BOX_LIFETIME,
  AMMO_BOX_RADIUS,
  AMMO_BOX_COOLDOWN,
  SQUAD_ORDER_HOLD,
  BEACON_LIFETIME,
  BEACON_HP,
  BEACON_COOLDOWN,
  BEACON_HOLD,
  BEACON_HIT_R,
  BEACON_MAX_PER_TEAM,
  SCORE_BEACON,
  SCORE_BEACON_SPAWN,
  SCORE_BEACON_DESTROY,
  SQUAD_XP_KILL,
  SQUAD_XP_REVIVE,
  SQUAD_XP_AMMO,
  SQUAD_XP_BEACON,
  SQUAD_XP_CAPTURE,
  SQUAD_LV_XP,
  SQUAD_LV1_NADE_K,
  SQUAD_LV1_GADGET_CD_K,
  SQUAD_LV2_SUPPRESS_K,
  SQUAD_LV3_SPEED_K,
  MEDKIT_LIFETIME,
  MEDKIT_RADIUS,
  MEDKIT_COOLDOWN,
  MEDKIT_HPS,
  WATER_Y,
  type Team,
} from './config';
import { approach, clamp, clamp01, lerp, randRange, wrapAngle } from './math';
import { Engine } from './engine';
import { World, rayCollider, type DestructibleDef } from './world';
import { RidgeWorld, ridgePlayerSpawn } from './ridge006r';
import { MAP, ridgeRespawnRally, ridgeSquadSpawnPos, setRuntimeMap, type MapId } from './mapRuntime';
import { Effects, GrenadeManager, RocketManager, WEAPONS, WEAPON_ORDER, ENEMY_TRACER_COLOR, ROCKET_SPEED, type WeaponId, type WeaponDef } from './weapons';
import { CLASSES, classOfSlot, parseClassId, type ClassId } from './classes';
import { Sfx } from './audio';
import { animateRigAlive, buildRig, buildViewmodel, setRigKind, setRigLod, resetRigPose, updateParachuteLines, WEAPON_KINDS, type Rig, type Viewmodel, type WeaponKind } from './soldier';
import { spawnRagdoll, updateRagdoll, recycleRagdoll, type Ragdoll } from './ragdoll';
import { moveCharacter } from './physics';
import { VEHICLE_SPECS, vehicleLineup, newVehicle, disposeVehicleMesh, stepVehiclePhysics, vehicleSurfaceY, computeVehicleSpawns, findRoadPath, GUNNER_WPN, seatOffset, type Vehicle, type VehicleKind, type VehiclePhysicsEnv } from './vehicles';
import { BODY_REF } from './cover';
import { visualRandom, visualRange } from './visualRng';
import { gameRandom, resetGameRandom } from './gameRng';
import { alertAI, suppressAI, notifyCasualty, createAIState, initAI, updateAI, setupSquads, updateSquads, squadSlotOfUnit, playerOrderSquadMode, assignModeSquads } from './ai';
import type { Unit, AIContext, WorldLike } from './types';
import { Hud, type ResultData } from '../ui/hud';

export type GameState = 'menu' | 'playing' | 'dead' | 'deploy' | 'result';
/** WOBBLE-014：三种模式——conquest 经典征服 / assault 征服突击（攻方全占即胜，守方无基地）/ rush 突袭（逐阶段 M-COM） */
export type GameMode = 'conquest' | 'assault' | 'rush';
/** 突袭阶段：阶段 1 摧毁 A、B → 阶段 2 摧毁 C、D → 阶段 3 摧毁 E（M-COM 站点借用据点坐标与旗圈） */
export const RUSH_STAGES: number[][] = [[0, 1], [2, 3], [4]];
export const MODE_NAMES: Record<GameMode, string> = { conquest: '征服', assault: '征服突击', rush: '突袭' };
/** WOBBLE-016：突袭 C4 规则——玩家按住 F 安放时长 / AI 站圈安放时长 / 引爆倒计时 / 玩家拆弹时长 / AI 拆弹时长（秒） */
export const RUSH_ARM_TIME = 2.2;
export const RUSH_ARM_AI_TIME = 2.6;
export const RUSH_BOMB_TIME = 25;
export const RUSH_DEFUSE_TIME = 3.0;
export const RUSH_DEFUSE_AI_TIME = 4.5;

export interface PlayerState {
  view: 'fps' | 'tps';
  yaw: number;
  pitch: number;
  ads: boolean;
  adsAmt: number;
  weapon: WeaponId;
  ammo: Record<WeaponId, number>;
  cooldown: Record<WeaponId, number>;
  reloading: boolean;
  reloadT: number;
  reloadTotal: number;
  reloadWeapon: WeaponId;
  switchT: number;
  grenades: number;
  /** 兵种手雷上限（突击 3 / 支援 2 / 医疗 2 / 侦察 1） */
  maxGrenades: number;
  grenadeCooldown: number;
  shake: number;
  bobPhase: number;
  bobAmt: number;
  chuting: boolean;
  sprinting: boolean;
  gap: number;
  recoilKick: number;
  swayX: number;
  swayY: number;
  lookDX: number;
  lookDY: number;
  startle: number;
  /** 待回弹的后坐力（pitch / yaw） */
  recoilDebtPitch: number;
  recoilDebtYaw: number;
  /** Q 标点冷却 */
  spotCooldown: number;
  /** 蹲伏输入（C 键切换）与平滑过渡量 0..1 */
  crouch: boolean;
  crouchAmt: number;
  /** WOBBLE-001D：按住 G 蓄势（显示抛物线预览），松开投掷 */
  nadeHold: boolean;
  nadeHoldT: number;
  /** 手雷自动补给计时（每 18s 补 1 颗，上限 3） */
  nadeRegen: number;
  /** WOBBLE-010：被敌方子弹近失压制的剩余时间（>0 时准星扩散变大、回血暂停、画面泛白模糊） */
  suppressT: number;
  /** WOBBLE-010：支援兵弹药箱冷却 */
  ammoBoxCooldown: number;
  /** WOBBLE-012：侦察兵重生信标冷却与按住放置 */
  beaconCooldown: number;
  beaconHoldT: number;
  /** WOBBLE-013：突击兵战地医疗包冷却 */
  medkitCooldown: number;
}

const NADE_REGEN_INTERVAL = 18;

function createPlayerState(): PlayerState {
  return {
    view: 'fps',
    yaw: -Math.PI / 2,
    pitch: 0,
    ads: false,
    adsAmt: 0,
    weapon: 'rifle',
    ammo: { rifle: WEAPONS.rifle.magSize, lmg: WEAPONS.lmg.magSize, carbine: WEAPONS.carbine.magSize, dmr: WEAPONS.dmr.magSize, smg: WEAPONS.smg.magSize, rpg: WEAPONS.rpg.magSize, pistol: WEAPONS.pistol.magSize },
    cooldown: { rifle: 0, lmg: 0, carbine: 0, dmr: 0, smg: 0, rpg: 0, pistol: 0 },
    reloading: false,
    reloadT: 0,
    reloadTotal: 1,
    reloadWeapon: 'rifle',
    switchT: 0,
    grenades: 3,
    maxGrenades: 3,
    grenadeCooldown: 0,
    shake: 0,
    bobPhase: 0,
    bobAmt: 0,
    chuting: false,
    sprinting: false,
    gap: 9,
    recoilKick: 0,
    swayX: 0,
    swayY: 0,
    lookDX: 0,
    lookDY: 0,
    startle: 0,
    recoilDebtPitch: 0,
    recoilDebtYaw: 0,
    spotCooldown: 0,
    crouch: false,
    crouchAmt: 0,
    nadeHold: false,
    nadeHoldT: 0,
    nadeRegen: 0,
    suppressT: 0,
    ammoBoxCooldown: 0,
    beaconCooldown: 0,
    beaconHoldT: 0,
    medkitCooldown: 0,
  };
}

const BLUE_NAMES = ['你', '阿蓝', '小钴', '布丁', '铁蛋', '豆芽', '蓝胖', '闪电', '糯米', '雷达', '小弯', '海盐'];
const RED_NAMES = ['红胡子', '番茄', '辣条', '小椒', '炭头', '年糕', '辣酱', '火苗', '红桃', '铁锤', '赤豆', '辣椒'];

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
// WOBBLE-015：载具专用暂存向量（不与射击逻辑的 _v1.._v4 混用）
const _cv1 = new THREE.Vector3();
const _cv2 = new THREE.Vector3();
const _cv3 = new THREE.Vector3();
const _cv4 = new THREE.Vector3();
const ZERO = new THREE.Vector3(0, 0, 0);

function raySphere(o: THREE.Vector3, d: THREE.Vector3, cx: number, cy: number, cz: number, r: number): number | null {
  const ox = o.x - cx;
  const oy = o.y - cy;
  const oz = o.z - cz;
  const b = ox * d.x + oy * d.y + oz * d.z;
  const c = ox * ox + oy * oy + oz * oz - r * r;
  const disc = b * b - c;
  if (disc < 0) return null;
  const t = -b - Math.sqrt(disc);
  return t > 0.02 ? t : null;
}

function rayCylinder(o: THREE.Vector3, d: THREE.Vector3, cx: number, cz: number, r: number, minY: number, maxY: number): number | null {
  const ox = o.x - cx;
  const oz = o.z - cz;
  const a = d.x * d.x + d.z * d.z;
  if (a < 1e-9) return null;
  const b = 2 * (ox * d.x + oz * d.z);
  const c = ox * ox + oz * oz - r * r;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const sq = Math.sqrt(disc);
  let t = (-b - sq) / (2 * a);
  if (t <= 0.02) return null;
  const y = o.y + d.y * t;
  if (y >= minY && y <= maxY) return t;
  // 若从圆柱顶面/底面内侧进入，取靠近区间的那一段
  return null;
}

/** WOBBLE-020：工程兵专精——mine=反坦克地雷（按 5 埋雷）/ weld=战地焊工（焊枪更快、可修信标） */
export type EngineerSpec = 'mine' | 'weld';
export const MINE_COOLDOWN = 14;
export const MINE_ARM_TIME = 0.9;
export const MINE_RADIUS = 2.5;
export const MINE_MAX_OWN = 3;

export interface Beacon {
  id: number; team: Team; squadId: number; ownerId: number; ownerName: string;
  x: number; y: number; z: number; t: number; hp: number;
  mesh: THREE.Group; head: THREE.Mesh; ring: THREE.Mesh; teamColor: number;
}

export class Game {
  engine: Engine;
  world: WorldLike;
  mapId: MapId = 'valley';
  /** WOBBLE-014：游戏模式（?mode=assault|rush，默认 conquest） */
  mode: GameMode = 'conquest';
  /** 突袭：当前阶段（0..2，打完 = RUSH_STAGES.length）与已摧毁的 M-COM 站点 */
  rushStage = 0;
  /** 突袭阶段总数（RUSH_STAGES.length，供 HUD 显示 "1/3"） */
  readonly rushStageCount = RUSH_STAGES.length;
  rushDestroyed: boolean[] = [];
  rushDone = false;
  /** WOBBLE-016：突袭 M-COM 炸药状态（每站）——已安放剩余倒计时秒数（0=未安放）、安放进度 0..1、拆弹进度 0..1、安放者 unitId、下一次蜂鸣计时 */
  rushPlanted: number[] = [];
  rushArmProgress: number[] = [];
  rushDefuseProgress: number[] = [];
  rushPlantOwner: number[] = [];
  rushBeepT: number[] = [];
  /** WOBBLE-016：当前已安放的站点（-1 无；AI 守军据此集体回防拆弹） */
  rushPlantedSite = -1;
  /** WOBBLE-021：突袭换边——0 上半场（蓝队攻、玩家攻）/ 1 下半场（红队攻、玩家守）；rushAttacker 为当前攻方 */
  rushHalf = 0;
  readonly rushHalfCount = 2;
  rushAttacker: Team = BLUE;
  rushHalfLog: { half: number; attacker: Team; done: boolean; t: number; stage: number }[] = [];
  /** WOBBLE-021：每半场的阶段序号（上半场 0→2 = A/B → C/D → E；下半场倒序 2→0，红队从东侧 E 往西打回来） */
  rushStageIndex(): number {
    return this.rushHalf === 0 ? this.rushStage : RUSH_STAGES.length - 1 - this.rushStage;
  }
  curRushSites(): number[] {
    return RUSH_STAGES[this.rushStageIndex()] ?? [];
  }
  rushDefender(): Team {
    return (1 - this.rushAttacker) as Team;
  }
  /** WOBBLE-016：可破坏掩体统计（累计摧毁数 / 玩家亲手摧毁数） */
  destructiblesDestroyed = 0;
  destructiblesDestroyedByPlayer = 0;
  /** 调试：强制视为按住 F（自动化测试用，不参与正常玩法） */
  debugHoldInteract = false;
  private rushPlantFx: THREE.Group | null = null;
  private rushPlantBeepCount = 0;
  private get destructibleList(): DestructibleDef[] {
    return (this.world as { destructibles?: DestructibleDef[] }).destructibles ?? [];
  }
  /** 各据点当前是否可被占领（Rush 只有当前阶段未摧毁的站点为 true；由 refreshPointActive 维护，AI 通过 aiCtx.pointActive 读取） */
  pointActive: boolean[] = [];
  private modeAiT = 0;
  teamSize = 12;
  effects: Effects;
  grenades: GrenadeManager;
  /** WOBBLE-017：工程兵 RPG 火箭弹池 */
  rockets: RocketManager;
  engineerRepairTotal = 0; // 玩家工程兵焊枪累计修回的血量
  engineerRepairs = 0; // 玩家修好载具次数
  rocketHits = 0; // 玩家 RPG 命中爆炸次数
  private engRepairToastT = 0;
  sfx = new Sfx();
  hud: Hud;

  state: GameState = 'menu';
  paused = false;
  timeScale = 1;

  tickets: [number, number] = [TICKETS_MAX, TICKETS_MAX];
  control: number[] = [];
  pointOwner: (Team | null)[] = [];
  contested: boolean[] = [];
  capTeam: (Team | null)[] = [];
  // WOBBLE-011（P1-3 据点广播）：旗圈内实时人数（蓝/红）+ 每个点是否已经播过“敌方正在占领”
  pointBlueIn: number[] = [];
  pointRedIn: number[] = [];
  private capWarned: boolean[] = [];
  /** WOBBLE-011（P1-2 击杀者名片）：最近一次阵亡的凶手信息（阵亡慢镜 / 部署界面显示） */
  deathCard: {
    killerName: string; killerCls: ClassId | null; killerClsName: string; weaponName: string;
    dist: number; headshot: boolean; killerHp: number; killerAlive: boolean; cause: 'gun' | 'explode' | 'unknown';
  } | null = null;
  bleedTimer = 0;
  matchTime = 0;
  time = 0;

  units: Unit[] = [];
  player!: Unit;
  playerState: PlayerState = createPlayerState();
  aiCtx!: AIContext;
  private squadNotifyT: Map<string, number> = new Map();

  corpses: Ragdoll[] = [];
  private freeRigs: [Rig[], Rig[]] = [[], []];

  // 死亡慢镜 / 部署
  private deathTimer = 0;
  private deathCorpse: Ragdoll | null = null;
  private deathOrbit = 0;
  lastKiller = '';
  /** 击杀玩家/被玩家击杀的凶手单位 id（-1 = 战场流弹），用于阵亡慢镜锁定 */
  killerId = -1;
  deploySelection = -1;

  // WOBBLE-001B：得分 / 标点 / TPS 视差 / 命中点 / 最近一次击飞
  score = 0;
  aimPoint = new THREE.Vector3();
  aimPointValid = false;
  tpsCamDist = 99;
  tpsSelfHidden = false;
  lastLaunch: { mode: 'gun' | 'head' | 'explode'; launch: number; vy: number; name: string } | null = null;
  bubbleTotal = 0;
  /** 玩家受击方向弧：相对朝向角（弧度，0=正前）与剩余时间 */
  dmgArcAngle = 0;
  dmgArcT = 0;
  private prevBubble: number[] = [];
  private spotPool: THREE.Mesh[] = [];
  /** WOBBLE-001D 手雷抛物线预览（按住 G） */
  private nadeDots: THREE.Mesh[] = [];
  private nadeDotMat = new THREE.MeshBasicMaterial({ color: 0xffe066, transparent: true, opacity: 0.92, depthTest: false, depthWrite: false });
  private nadeRing!: THREE.Mesh;
  private nadeWarnRings: THREE.Mesh[] = [];
  private nadeLandPos = new THREE.Vector3();
  private nadeLandValid = false;
  private nadePreviewOn = false;
  private chainDepth = 0;
  private nadeTickT = 0;
  private bubblePool: THREE.Sprite[] = [];
  private bubbleMats = new Map<string, { mat: THREE.SpriteMaterial; w: number; h: number }>();

  // 视角模型
  private vmRoot = new THREE.Group();
  private vm: Viewmodel;
  private boardOpen = false;
  /** 自动化验收用：玩家无敌开关（正常游玩始终为 false） */
  godMode = false;

  // ---- WOBBLE-009 四兵种 ----
  /** 玩家所选兵种（大厅 ?class= / setPlayerClass） */
  playerClass: ClassId = 'assault';
  /** 各兵种击杀数与兵种能力真实触发统计（验收证据） */
  classKills: Record<ClassId, number> = { assault: 0, medic: 0, support: 0, scout: 0, engineer: 0 };
  medicHealTotal = 0;
  medicHealEvents = 0;
  markTotal = 0;
  supportSuppressTotal = 0;
  private medicTickT = 0;

  // ---- WOBBLE-010《战地规则》P0：玩家压制 / 倒地待救 / 弹药箱 / 小队 / 票数 ----
  /** 玩家所属 AI 小队 id（-1 = 尚未分配） */
  playerSquadId = -1;
  /** 玩家最近一次下达的小队指令目标（-1=无） */
  squadOrderPoint = -1;
  squadOrderCount = 0;
  playerSuppressEvents = 0;
  playerSuppressTime = 0;
  playerRevives = 0;
  aiRevives = 0;
  reviveEvents = 0;
  supportBoxesPlaced = 0;
  ammoRefills = 0;
  /** 票数：蓝队占多数时让红队每秒掉的票数 / 红队让蓝队掉的票数（经典 BF 规则：过半才掉，线性加速） */
  bleedBlueOnRed = 0;
  bleedRedOnBlue = 0;
  /** 玩家倒地待救：剩余秒数（>0 表示正处于“倒地可救”状态；此时 state 仍为 'dead' 播慢镜/俯瞰） */
  playerDownT = 0;
  playerDownMedicId = -1;
  private playerDownHoldT = 0;
  private playerDownDeducted = false;
  /** AI 倒地待救列表 */
  private aiDowned: { unitId: number; t: number; medicId: number; holdT: number; deathX: number; deathZ: number; killerId: number; headshot: boolean }[] = [];
  /** 支援兵弹药箱 */
  ammoBoxes: { id: number; team: Team; x: number; y: number; z: number; t: number; ownerId: number; pointIdx: number; auto: boolean; mesh: THREE.Mesh }[] = [];
  private nextBoxId = 1;
  private boxGeo: THREE.BoxGeometry | null = null;
  private boxMats: Record<number, THREE.MeshLambertMaterial> | null = null;
  private boxTickT = 0;
  private lastRefillToastT = -99;

  // ---- WOBBLE-012《侦察兵重生信标 + 结算分项》 ----
  /** 重生信标（每小队最多 1 个；敌方子弹/爆炸可摧毁；存活期间该小队可在信标旁重生） */
  beacons: Beacon[] = [];
  private nextBeaconId = 1;
  private beaconTickT = 0;
  private beaconFx: {
    baseGeo: THREE.BoxGeometry; mastGeo: THREE.CylinderGeometry; headGeo: THREE.BoxGeometry; ringGeo: THREE.RingGeometry;
    baseMat: THREE.MeshLambertMaterial; mastMat: THREE.MeshLambertMaterial;
    headMats: Record<number, THREE.MeshLambertMaterial>; ringMats: Record<number, THREE.MeshBasicMaterial>;
  } | null = null;
  /** 信标统计（验收证据） */
  beaconsPlaced = 0;
  playerBeaconsPlaced = 0;
  beaconSpawns = 0;
  playerBeaconSpawns = 0;
  beaconDestroyed = 0;
  enemyBeaconsDestroyed = 0;
  /** 结算分项：玩家爆头 / 弹药箱 / 得分构成 */
  playerHeadshots = 0;
  playerBoxesPlaced = 0;
  scoreByKind: Record<string, number> = {};

  // ---- WOBBLE-013《小队专精 Field Upgrade + 突击兵战地医疗包》 ----
  /** 小队专精（玩家所在小队的 Field Upgrade）：累计经验 → Lv1 补给 / Lv2 抗压 / Lv3 急速 */
  squadXp = 0;
  squadLevel = 0;
  squadLevelUps: { level: number; xp: number; t: number }[] = [];
  squadXpLog: { n: number; why: string; t: number }[] = [];
  /** 突击兵战地医疗包（5m 内队友与自己持续回血 18 秒） */
  medkits: { id: number; team: Team; x: number; y: number; z: number; t: number; ownerId: number; mesh: THREE.Group; cross: THREE.Group }[] = [];
  private nextMedkitId = 1;
  private medkitFx: {
    baseGeo: THREE.BoxGeometry; crossGeo: THREE.BoxGeometry; ringGeo: THREE.RingGeometry;
    mats: Record<number, THREE.MeshLambertMaterial>; crossMats: Record<number, THREE.MeshLambertMaterial>; ringMats: Record<number, THREE.MeshBasicMaterial>;
  } | null = null;
  private medkitTickT = 0;
  private medkitHealMsgT = -99;
  medkitsPlaced = 0;
  playerMedkitsPlaced = 0;
  medkitHealTotal = 0;
  medkitHealEvents = 0;
  private medkitPlayerHealedNow = false;

  // ---- WOBBLE-015《P2-3 载具轻量版》：越野吉普 / 轻型坦克 ----
  vehicles: Vehicle[] = [];
  private nextVehicleId = 1;
  /** 玩家正在驾驶的载具 id（-1 = 地面步行） */
  playerVehicleId = -1;
  /** WOBBLE-019：玩家所在座位（0=驾驶/主武器，1=机枪位，2=后座随车） */
  playerSeat = 0;
  /** WOBBLE-019：AI 队友自动上车次数（验收统计） */
  vehiclePickups = 0;
  private vehPickupT = 0.35;
  /** 玩家驾驶状态（武器冷却 / 弹匣 / 换弹 / 提示节流 / 修理） */
  vehState = { cooldown: 0, ammo: 0, reloadT: 0, blockedToastT: 0, repairT: 0 };
  /** 载具统计（验收证据） */
  vehicleKills = 0;        // 玩家摧毁的敌方载具数
  vehicleRoadKills = 0;    // 玩家驾车碾压击杀数
  vehicleShots = 0;        // 玩家车载武器开火次数
  vehicleSpawnsUsed = 0;   // 玩家上车次数
  aiVehicleRuns = 0;       // AI 运输车抵达前线并下车的次数
  private vehThreatT = 0.5;
  // ---- WOBBLE-018《AI 工程兵 + 载具反制》----
  /** 被压制小队转化的 AI 工程兵（小队 id 列表，每队最多 1 个） */
  aiEngineerSquads: number[] = [];
  /** 每支小队上次统计的成员总阵亡数（用于发现“近期减员 ≥2”的被压制小队） */
  private aiSquadDeathsPrev = new Map<number, number>();
  /** 每支小队近期阵亡时间戳（20s 窗口内 ≥2 次 → 该小队被压制） */
  private aiSquadDeathsAt = new Map<number, number[]>();
  aiRpgShots = 0;          // AI 工程兵发射火箭弹次数
  aiRpgHits = 0;           // AI 工程兵火箭弹爆炸次数
  private aiEngSquadTickT = 0.8;
  private aiEngThreatToastT = -99;
  private aiVehEvadeToastT = -99;
  private aiEngineerLog: { t: number; type: string; team: Team; text: string }[] = [];
  /** WOBBLE-021：小队指令三档（Z 循环：进攻 → 防守 → 跟随我） */
  squadOrderKind: 'attack' | 'defend' | 'follow' = 'attack';
  /** WOBBLE-021：据点点位弹药箱动态刷新计时 / 累计刷新数 */
  private boxRefreshT = 12;
  boxRefreshCount = 0;
  // ---- WOBBLE-020《工程兵专精》----
  engineerSpec: EngineerSpec = 'mine';
  engineerSpecSwitches = 0;
  minesPlaced = 0;
  mineKills = 0;
  beaconRepairTotal = 0;
  private mineCooldown = 0;
  private nextMineId = 1;
  mines: { id: number; team: Team; x: number; y: number; z: number; armT: number; ownerId: number; mesh: THREE.Group; lamp: THREE.Mesh }[] = [];
  /** 当前「按 E 上车」提示的载具 id（-1 = 无；HUD 读） */
  vehPromptId = -1;

  /** WOBBLE-013：当前小队专精数值（供 HUD / 快照 / 测试） */
  squadSpec() {
    const lv = this.squadLevel;
    return {
      level: lv,
      xp: Math.round(this.squadXp),
      next: lv < 3 ? SQUAD_LV_XP[lv] : -1,
      nadeInterval: NADE_REGEN_INTERVAL * (lv >= 1 ? SQUAD_LV1_NADE_K : 1),
      gadgetCdK: lv >= 1 ? SQUAD_LV1_GADGET_CD_K : 1,
      suppressK: lv >= 2 ? SQUAD_LV2_SUPPRESS_K : 1,
      speedK: lv >= 3 ? SQUAD_LV3_SPEED_K : 1,
      name: lv >= 3 ? '小队急速' : lv >= 2 ? '小队抗压' : lv >= 1 ? '小队补给' : '未解锁',
    };
  }

  /** WOBBLE-013：加小队专精经验（只有玩家所在小队累计；够阈值自动升级并播报） */
  private addSquadXp(n: number, why: string): void {
    if (n <= 0 || this.state === 'result') return;
    this.squadXp += n;
    if (this.squadXpLog.length < 400) this.squadXpLog.push({ n, why, t: Math.round(this.time * 10) / 10 });
    let lv = this.squadLevel;
    while (lv < 3 && this.squadXp >= SQUAD_LV_XP[lv]) lv++;
    if (lv > this.squadLevel) {
      this.squadLevel = lv;
      this.squadLevelUps.push({ level: lv, xp: Math.round(this.squadXp), t: Math.round(this.time * 10) / 10 });
      const spec = this.squadSpec();
      const desc = lv === 1 ? '手雷补给更快（18s→9.9s）+ 弹药箱/医疗包冷却 -34%' : lv === 2 ? '全队被压制时间 -35%' : '全队移动 / 冲刺速度 +12%';
      this.hud.showToast(`★ 小队专精 Lv.${lv} · ${spec.name}：${desc}`, 2.6);
      this.hud.feed(`<span class="blue">你的小队</span> 解锁 <b>小队专精 Lv.${lv} · ${spec.name}</b>`);
      this.sfx.capture();
    }
    this.applySquadSpec();
  }

  /** WOBBLE-013：把专精效果同步给玩家小队的 AI 队友（Lv2 抗压 / Lv3 急速） */
  private applySquadSpec(): void {
    if (this.playerSquadId < 0) return;
    const lv = this.squadLevel;
    for (const m of this.playerSquadMembers()) {
      if (!m.ai) continue;
      m.boostSpeed = lv >= 3 ? SQUAD_LV3_SPEED_K : 1;
      m.suppressK = lv >= 2 ? SQUAD_LV2_SUPPRESS_K : 1;
    }
  }

  /** WOBBLE-014：玩家小队里某个 id 是否是自己人（玩家 / 队友） */
  private inPlayerSquad(u: Unit | null | undefined): boolean {
    if (!u) return false;
    if (u.isPlayer) return true;
    if (this.playerSquadId < 0) return false;
    return u.ai?.squadId === this.playerSquadId;
  }

  /** WOBBLE-014：刷新各据点是否可占（征服/征服突击全开；突袭只开当前阶段未摧毁的 M-COM 站点） */
  refreshPointActive(): void {
    for (let i = 0; i < MAP.points.length; i++) {
      this.pointActive[i] = this.mode === 'rush' ? !!(this.curRushSites().includes(i) && !this.rushDestroyed[i]) : true;
    }
  }
  activeRushSites(): number[] {
    return this.curRushSites().filter((i) => !this.rushDestroyed[i]);
  }
  rushRemaining(): number {
    return this.activeRushSites().length;
  }

/** WOBBLE-014/021：突袭——M-COM 站点被攻方推进到 100% → 引爆（真实爆炸 + 播报 + 计分）；半场 1 打完 → 换边再战 */
  private rushDetonate(i: number, playerInvolved: boolean): void {
    const p = MAP.points[i];
    const atk = this.rushAttacker;
    const atkName = atk === BLUE ? '蓝队' : '红队';
    this.rushDestroyed[i] = true;
    this.rushPlanted[i] = 0;
    this.rushArmProgress[i] = 0;
    this.rushDefuseProgress[i] = 0;
    this.rushPlantOwner[i] = -1;
    this.control[i] = atk === BLUE ? 1 : -1;
    this.pointOwner[i] = atk;
    this.contested[i] = false;
    this.capTeam[i] = null;
    this.capWarned[i] = false;
    this.hideRushPlantFx();
    const pos = new THREE.Vector3(p.x, (p.levelY ?? p.y) + 1.0, p.z);
    // WOBBLE-016：M-COM 殉爆走完整爆炸结算（会炸伤/炸死还在圈里的守军、炸毁周围可破坏掩体和红油桶）
    this.explode(pos, atk, false, -1, { radius: 9.5, maxDmg: 190 });
    if (playerInvolved) {
      this.player.captures++;
      this.addScore(SCORE_CAPTURE, '引爆 M-COM 站', 'capture');
      this.addSquadXp(SQUAD_XP_CAPTURE, '引爆 M-COM 站');
    }
    const left = this.rushRemaining();
    this.hud.showToast(`💥 ${this.rushHalf === 0 ? '上半场' : '下半场'} 阶段 ${this.rushStage + 1}：M-COM 站 ${p.id} 已引爆！${left > 0 ? `（本阶段还剩 ${left} 个）` : ''}`, 2.8);
    this.hud.feed(`💥 <b>${p.id} 点 M-COM 站</b> 被${atkName}引爆！`);
    this.refreshPointActive();
    if (left <= 0) this.advanceRushStage();
    this.modeAiT = 0;
  }

  /** WOBBLE-021：半场 1 攻方打穿 3 阶段 → 换边：红队变攻方、蓝队（玩家）守，阶段倒序 E → C/D → A/B */
  private startRushSecondHalf(): void {
    this.rushHalf = 1;
    this.rushAttacker = RED;
    this.rushStage = 0;
    this.rushDone = false;
    for (let i = 0; i < MAP.points.length; i++) {
      this.rushDestroyed[i] = false;
      this.rushPlanted[i] = 0;
      this.rushArmProgress[i] = 0;
      this.rushDefuseProgress[i] = 0;
      this.rushPlantOwner[i] = -1;
      this.rushBeepT[i] = 0;
      this.contested[i] = false;
      this.capTeam[i] = null;
      this.capWarned[i] = false;
      this.pointOwner[i] = null;
      this.control[i] = 1;
    }
    for (const i of this.curRushSites()) { this.pointOwner[i] = BLUE; this.control[i] = 1; }
    this.rushPlantedSite = -1;
    this.aiCtx.rushPlantedSite = -1;
    this.hideRushPlantFx();
    this.refreshPointActive();
    this.tickets[RED] = 120;
    this.modeAiT = 0;
    this.rushHalfLog.push({ half: 1, attacker: RED, done: false, t: Math.round(this.matchTime), stage: 0 });
    this.hud.showToast('🔄 上半场结束：换边！现在你是守方（蓝队）——红队将按 E → C/D → A/B 进攻 3 个阶段，守住即胜！', 4.4);
    this.hud.feed('🔄 <b>换边再战</b>：下半场红队进攻 · 蓝队（你）防守 —— 守住 3 个阶段即胜');
    this.sfx.capture();
  }

  private advanceRushStage(): void {
    if (this.rushStage + 1 >= RUSH_STAGES.length) {
      this.rushHalfLog.push({ half: this.rushHalf, attacker: this.rushAttacker, done: true, t: Math.round(this.matchTime), stage: this.rushStage });
      if (this.rushHalf === 0 && this.rushHalfCount > 1) { this.startRushSecondHalf(); return; }
      this.rushDone = true;
      this.refreshPointActive();
      this.checkEnd();
      return;
    }
    this.rushStage++;
    const sites = this.curRushSites();
    const def = this.rushDefender();
    const defName = def === BLUE ? '蓝队' : '红队';
    const atkName = this.rushAttacker === BLUE ? '蓝队' : '红队';
    for (const i of sites) {
      this.control[i] = def === BLUE ? 1 : -1;
      this.pointOwner[i] = def;
      this.contested[i] = false;
      this.capTeam[i] = null;
      this.capWarned[i] = false;
      this.rushPlanted[i] = 0;
      this.rushArmProgress[i] = 0;
      this.rushDefuseProgress[i] = 0;
      this.rushPlantOwner[i] = -1;
      this.rushBeepT[i] = 0;
    }
    this.refreshPointActive();
    const ids = sites.map((i) => MAP.points[i].id).join('、');
    const halfTxt = this.rushHalf === 0 ? '上半场' : '下半场 · 换边';
    this.hud.showToast(`▶ 突袭${halfTxt} · 阶段 ${this.rushStage + 1}/${RUSH_STAGES.length}：${atkName}要摧毁 ${ids} 的 M-COM 站，${defName}在站点布防`, 3.6);
    this.hud.feed(`▶ <b>突袭${halfTxt} 阶段 ${this.rushStage + 1}/${RUSH_STAGES.length}</b>：目标 ${ids} 的 M-COM 站（${atkName}攻 / ${defName}守）`);
    this.sfx.capture();
    this.modeAiT = 0;
  }

  /** WOBBLE-016：M-COM 站点层判定（与 updateConquest 同一套旗圈/层规则） */
  private unitInSite(u: Unit, i: number): boolean {
    const tp = MAP.points[i];
    const dx = u.pos.x - tp.x, dz = u.pos.z - tp.z;
    if (dx * dx + dz * dz > CAPTURE_RADIUS * CAPTURE_RADIUS) return false;
    return Math.abs(u.pos.y - (tp.levelY ?? tp.y)) <= (tp.levelTol ?? 2.2);
  }

  /** 玩家此刻是否按住互动键 F（或自动化测试的 debugHoldInteract） */
  private holdInteract(): boolean {
    return this.debugHoldInteract || this.engine.input.down.has('KeyF');
  }

/** WOBBLE-016/021：突袭核心——安放炸药（进度制，玩家按 F 或 AI 站圈）→ 25s 倒计时蜂鸣 → 守军进圈拆弹
   *  WOBBLE-021：攻守方由 rushAttacker / rushDefender 决定（上半场蓝攻红守；下半场换边红攻蓝守，玩家按 F 拆弹） */
  private updateRush(dt: number): void {
    const sites = this.curRushSites();
    const atk = this.rushAttacker;
    const def = this.rushDefender();
    const atkName = atk === BLUE ? '蓝队' : '红队';
    const sgn = atk === BLUE ? 1 : -1; // 控制条：+ 蓝控、- 红控
    let plantedSite = -1;
    for (const i of sites) {
      if (this.rushDestroyed[i]) continue;
      const tp = MAP.points[i];
      if (!this.pointActive[i]) continue;
      let atkAiIn = 0, defIn = 0;
      for (const u of this.units) {
        if (!u.alive || u.isPlayer) continue;
        if (!this.unitInSite(u, i)) continue;
        if (u.team === atk) atkAiIn++;
        else defIn++;
      }
      const playerIn = this.player.alive && this.unitInSite(this.player, i);
      const playerHold = playerIn && this.holdInteract();
      const playerIsAtk = this.player.team === atk;
      if (this.rushPlanted[i] > 0) {
        plantedSite = i;
        this.rushPlanted[i] -= dt;
        // 蜂鸣：>10s 每秒一次，5~10s 每 0.5s，<5s 每 0.25s（最后 1.5s 加急变调）
        this.rushBeepT[i] -= dt;
        if (this.rushBeepT[i] <= 0) {
          const rem = this.rushPlanted[i];
          this.rushBeepT[i] = rem > 10 ? 1.0 : rem > 5 ? 0.5 : 0.25;
          this.rushPlantBeepCount++;
          this.sfx.fuseTick(rem < 5);
        }
        // 守军拆弹：AI 守军站在圈内自动 / 玩家为守方时按住 F
        let defusing = false;
        if (defIn > 0) { this.rushDefuseProgress[i] = Math.min(1, this.rushDefuseProgress[i] + dt / RUSH_DEFUSE_AI_TIME); defusing = true; }
        if (playerIn && !playerIsAtk && playerHold) {
          this.rushDefuseProgress[i] = Math.min(1, this.rushDefuseProgress[i] + dt / RUSH_DEFUSE_TIME);
          defusing = true;
        }
        if (!defusing) this.rushDefuseProgress[i] = Math.max(0, this.rushDefuseProgress[i] - dt * 0.22);
        if (this.rushDefuseProgress[i] >= 0.999) {
          // 拆弹成功
          this.rushPlanted[i] = 0;
          this.rushDefuseProgress[i] = 0;
          this.rushArmProgress[i] = 0;
          this.rushPlantOwner[i] = -1;
          this.control[i] = -sgn; // 拆弹成功：控制条回到守方满值（上半场红守 = -1；下半场蓝守 = +1）
          this.hideRushPlantFx();
          this.hud.showToast(`🔧 ${def === BLUE ? '我方' : '守军'}拆除了 ${tp.id} 站 M-COM 炸药！${atkName}必须重新安放`, 2.8);
          this.hud.feed(`🔧 <b>${tp.id} 站</b> M-COM 炸药被拆弹（${def === BLUE ? '蓝队防守' : '红队防守'}）`);
          this.sfx.ui();
          continue;
        }
        this.control[i] = sgn;
        if (this.rushPlanted[i] <= 0) {
          const byPlayer = this.rushPlantOwner[i] === this.player.id;
          this.rushPlanted[i] = 0;
          this.rushDefuseProgress[i] = 0;
          this.rushDetonate(i, byPlayer);
        }
        continue;
      }
      // 未安放：攻方在圈内累积安放进度（玩家为攻方时按住 F / 攻方 AI 在圈内）
      let armRate = 0;
      let armer = -1;
      if (playerIn && playerIsAtk && playerHold) { armRate = Math.max(armRate, 1 / RUSH_ARM_TIME); armer = this.player.id; }
      if (atkAiIn > 0) {
        const rAi = 1 / RUSH_ARM_AI_TIME;
        if (rAi > armRate) {
          armRate = rAi;
          const a = this.units.find((u) => !u.isPlayer && u.team === atk && u.alive && this.unitInSite(u, i));
          if (a) armer = a.id;
        }
      }
      if (armRate > 0) {
        this.rushArmProgress[i] = Math.min(1, this.rushArmProgress[i] + dt * armRate);
      } else {
        this.rushArmProgress[i] = Math.max(0, this.rushArmProgress[i] - dt * 0.28);
      }
      this.control[i] = sgn * (-1 + 2 * this.rushArmProgress[i]);
      if (this.rushArmProgress[i] >= 0.999) this.plantRushCharge(i, armer);
    }
    this.rushPlantedSite = plantedSite;
    this.aiCtx.rushPlantedSite = plantedSite;
    this.updateRushPlantFx();
  }

  /** WOBBLE-016：炸药安放完成 → 25s 倒计时开始 */
  private plantRushCharge(i: number, armerId: number): void {
    const tp = MAP.points[i];
    this.rushPlanted[i] = RUSH_BOMB_TIME;
    this.rushArmProgress[i] = 1;
    this.rushDefuseProgress[i] = 0;
    this.rushBeepT[i] = 0;
    this.rushPlantOwner[i] = armerId;
    this.control[i] = 1;
    const byPlayer = armerId === this.player.id;
    this.hud.showToast(byPlayer ? `🧨 炸药已安放在 ${tp.id} 站！${RUSH_BOMB_TIME} 秒后引爆——守住它，别让守军拆弹` : `🧨 ${this.rushAttacker === BLUE ? '我方' : '红队'}已把炸药安放在 ${tp.id} 站！守军会来拆弹，保护炸药 ${RUSH_BOMB_TIME} 秒`, 3.2);
    this.hud.feed(`🧨 <b>${tp.id} 站</b> M-COM 炸药已安放（${RUSH_BOMB_TIME}s 倒计时）`);
    this.sfx.captureTick(true);
  }

  /** WOBBLE-016：炸药 3D 提示——安放站点上方闪烁红灯 + 光柱（每帧在 updateRushPlantFx 里刷新动画） */
  private ensureRushPlantFx(): void {
    if (this.rushPlantFx) return;
    const g = new THREE.Group();
    const beamMat = new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide });
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 26, 8, 1, true), beamMat);
    beam.position.y = 13;
    g.add(beam);
    const lampMat = new THREE.MeshBasicMaterial({ color: 0xff5040 });
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.38, 10, 8), lampMat);
    lamp.position.y = 0.55;
    g.add(lamp);
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xff4030, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false });
    const ring = new THREE.Mesh(new THREE.RingGeometry(1.4, 1.8, 32), ringMat);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    g.add(ring);
    g.visible = false;
    this.engine.scene.add(g);
    this.rushPlantFx = g;
  }
  private hideRushPlantFx(): void {
    if (this.rushPlantFx) this.rushPlantFx.visible = false;
  }
  private updateRushPlantFx(): void {
    const i = this.rushPlantedSite;
    if (i < 0) { this.hideRushPlantFx(); return; }
    this.ensureRushPlantFx();
    const fx = this.rushPlantFx!;
    const p = MAP.points[i];
    fx.visible = true;
    fx.position.set(p.x, p.levelY ?? p.y, p.z);
    const plant = this.rushPlanted[i] || RUSH_BOMB_TIME;
    const pulse = 0.55 + 0.45 * Math.abs(Math.sin(this.time * (plant < 5 ? 10 : 5)));
    (fx.children[2] as THREE.Mesh).scale.setScalar(1 + 1.4 * (1 - plant / RUSH_BOMB_TIME) + 0.15 * Math.sin(this.time * 6));
    (fx.children[2] as THREE.Mesh).rotation.z = this.time * 0.8;
    ((fx.children[2] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.4 * pulse;
  }
  /** 玩家小队成员 id 列表（P0-4） */
  squadDeployBase(): number {
    return MAP.deployVanguard + 1;
  }
  /** WOBBLE-012：信标部署选项起始槽位（紧跟队友槽位之后） */
  beaconDeployBase(): number {
    return this.squadDeployBase() + 16;
  }
  /** 当前可用的蓝队信标（按剩余时间从长到短） */
  deployBeacons(): Beacon[] {
    return this.beacons.filter((b) => b.team === BLUE && b.t > 0 && b.hp > 0).sort((a, b) => b.t - a.t);
  }
  beaconAt(k: number): Beacon | null {
    const list = this.deployBeacons();
    return k >= 0 && k < list.length ? list[k] : null;
  }
  playerSquadMembers(): Unit[] {
    const sq = this.aiCtx.squads?.find((s) => s.id === this.playerSquadId);
    if (!sq) return [];
    return sq.memberIds.map((id) => this.units[id]).filter((u): u is Unit => !!u);
  }
  squadMemberAt(k: number): Unit | null {
    const list = this.playerSquadMembers();
    return k >= 0 && k < list.length ? list[k] : null;
  }
  downedAiIds(): number[] {
    return this.aiDowned.map((d) => d.unitId);
  }

  constructor(public canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas);
    const qp = new URLSearchParams(location.search);
    // 入口大厅默认展示最新正式战场《断岭边境》；旧图需显式 ?map=valley。
    this.mapId = qp.get('map') === 'valley' ? 'valley' : 'ridge';
    const qSize = parseInt(qp.get('size') || '', 10);
    const qSwap = qp.get('swap') === '1' && this.mapId === 'ridge';
    // WOBBLE-009：大厅选兵种（?class=assault|support|medic|scout），默认突击兵
    this.playerClass = parseClassId(qp.get('class')) ?? 'assault';
    // WOBBLE-020：工程兵专精（?espec=mine|weld，默认反坦克地雷）
    this.engineerSpec = qp.get('espec') === 'weld' ? 'weld' : 'mine';
    // WOBBLE-014：模式选择（突袭只在断岭边境提供；旧图退回经典征服）
    const qMode = qp.get('mode');
    this.mode = (qMode === 'assault' || qMode === 'rush') && this.mapId === 'ridge' ? qMode : 'conquest';
    setRuntimeMap(this.mapId, qSwap);
    this.teamSize = qSize === 12 || qSize === 16 || qSize === 24 ? qSize : MAP.teamSizeDefault;
    this.world = this.mapId === 'ridge' ? new RidgeWorld(this.engine.scene) : new World(this.engine.scene);
    this.control = [...MAP.initialControl];
    this.pointOwner = MAP.points.map((_, i) => (MAP.initialControl[i] > 0.5 ? BLUE : MAP.initialControl[i] < -0.5 ? RED : null));
    this.contested = MAP.points.map(() => false);
    this.capTeam = MAP.points.map(() => null);
    this.pointBlueIn = MAP.points.map(() => 0);
    this.pointRedIn = MAP.points.map(() => 0);
    this.capWarned = MAP.points.map(() => false);
    this.pointActive = MAP.points.map(() => true);
    this.rushDestroyed = MAP.points.map(() => false);
    this.effects = new Effects(this.engine.scene);
    this.grenades = new GrenadeManager(this.engine.scene);
    this.rockets = new RocketManager(this.engine.scene);
    this.hud = new Hud(this);
    this.initNadePreview();
    this.initOverlayPools();
    this.prevBubble = new Array<number>(this.teamSize * 2).fill(0);

    this.engine.onUnlock = () => {
      if (this.state === 'playing' && !this.paused) this.pause();
    };

    // 第一人称手持模型（缩小 0.78，减少右下角遮挡）
    this.vm = buildViewmodel();
    this.vm.group.rotation.y = Math.PI;
    this.vm.group.scale.setScalar(0.78);
    this.vmRoot.add(this.vm.group);
    this.engine.camera.add(this.vmRoot);
    this.vmRoot.visible = false;

    this.buildUnits();
    this.aiCtx = {
      world: this.world,
      units: this.units,
      time: 0,
      control: this.control,
      pointOwner: this.pointOwner,
      pointActive: this.pointActive,
      contested: this.contested,
      getPathToPoint: (x, z, pointIdx, entry, avoid, refY) => MAP.getPathToPoint(x, z, pointIdx, entry, avoid, refY),
      teamSize: this.teamSize,
      aiShoot: (unit, origin, dir) => this.aiShoot(unit, origin, dir),
      stats: { coverEntries: 0, peeks: 0, coverFails: 0, crouchHides: 0, coverArrives: 0, partialCoverArrivals: 0, entrySwitches: 0, stuckEvents: 0, routeFails: 0, flankDispatches: 0, reinforceEvents: 0, guardAssigns: 0, southFlankArrivals: 0 },
      coverRecheckLog: [],
      deathLog: [],
      coverClaims: new Int32Array(this.world.coverPoints.length).fill(-1),
      throwGrenade: (unit, tx, tz) => this.aiThrowGrenade(unit, tx, tz),
      activeGrenades: () => this.grenadeMarkers(),
      onSquadEvent: (evt) => {
        if (evt.team !== BLUE) return;
        if (evt.type === 'reinforce') {
          const key = `reinf:${evt.pointIdx}`;
          if (this.time - (this.squadNotifyT.get(key) ?? -99) < 3.5) return;
          this.squadNotifyT.set(key, this.time);
          const p = MAP.points[evt.pointIdx];
          this.hud.feed(`<b style="color:#ff7b6b">${p.id} ${p.desc} 遭反攻</b> · ${evt.count} 名队友回援`);
          this.hud.showToast(`${p.id} 遭反攻 · ${evt.count} 名队友回援`, 2.6);
        } else if (evt.type === 'guard') {
          const key = `guard:${evt.pointIdx}`;
          if (this.time - (this.squadNotifyT.get(key) ?? -99) < 8) return;
          this.squadNotifyT.set(key, this.time);
          const p = MAP.points[evt.pointIdx];
          this.hud.feed(`<b style="color:#8fd3ff">${p.id} ${p.desc}</b> 已占 · 留人守来路`);
        } else if (evt.type === 'flank') {
          const key = `flank:${evt.pointIdx}`;
          if (this.time - (this.squadNotifyT.get(key) ?? -99) < 8) return;
          this.squadNotifyT.set(key, this.time);
          this.hud.feed(`<b style="color:#ffd24a">北线受阻</b> · 蓝队小队正在南线绕后`);
        }
      },
    };
    this.squadNotifyT = new Map();
    this.resetMatch();
    this.state = 'menu';
    this.hud.syncPhase();

    this.engine.start((realDt, time) => this.frame(realDt, time));
  }

  /* ========================================================================
   * 初始化 / 重置
   * ====================================================================== */

  private buildUnits(): void {
    const T = this.teamSize;
    for (let i = 0; i < T * 2; i++) {
      const team: Team = i < T ? BLUE : RED;
      const isPlayer = i === 0;
      // WOBBLE-009：玩家=大厅所选兵种；AI 按小队槽位混编（0 突击 / 1 医疗 / 2 支援 / 3 侦察）
      const cls: ClassId = isPlayer ? this.playerClass : classOfSlot(squadSlotOfUnit(i, T).slot);
      const u: Unit = {
        id: i,
        team,
        isPlayer,
        name: team === BLUE ? (BLUE_NAMES[i] ?? ('蓝兵' + i)) : (RED_NAMES[i - T] ?? ('红兵' + (i - T))),
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        yaw: team === BLUE ? Math.PI / 2 : -Math.PI / 2,
        health: 100,
        alive: true,
        spawnProtect: 0,
        grounded: true,
        inWater: false,
        rig: null,
        walkPhase: 0,
        moveAmt: 0,
        recoil: 0,
        startle: 0,
        animTime: visualRandom() * 10,
        flashTimer: 0,
        aimPitch: 0,
        isChuting: false,
        crouched: false,
        kills: 0,
        deaths: 0,
        captures: 0,
        lastDamageTime: -99,
        lastShotTime: -99,
        respawnTimer: 0,
        bubbleText: '',
        bubbleT: 0,
        spotT: 0,
        ai: isPlayer ? null : createAIState(),
        cls,
      };
      this.units.push(u);
    }
    this.player = this.units[0];
  }

  private initNadePreview(): void {
    const geo = new THREE.SphereGeometry(0.085, 6, 5);
    for (let i = 0; i < 30; i++) {
      const m = new THREE.Mesh(geo, this.nadeDotMat);
      m.visible = false;
      m.renderOrder = 32;
      m.frustumCulled = false;
      this.engine.scene.add(m);
      this.nadeDots.push(m);
    }
    const ringGeo = new THREE.RingGeometry(1.55, 1.95, 32);
    ringGeo.rotateX(-Math.PI / 2);
    this.nadeRing = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: 0x5cff8a, transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthTest: false, depthWrite: false }));
    this.nadeRing.visible = false;
    this.nadeRing.renderOrder = 31;
    this.nadeRing.frustumCulled = false;
    this.engine.scene.add(this.nadeRing);
    // 敌方手雷落点红圈（世界空间，4 个复用）
    const warnGeo = new THREE.RingGeometry(0.94, 1.0, 40);
    warnGeo.rotateX(-Math.PI / 2);
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(warnGeo, new THREE.MeshBasicMaterial({ color: 0xff3b30, transparent: true, opacity: 0.7, depthWrite: false }));
      m.visible = false;
      m.renderOrder = 29;
      m.frustumCulled = false;
      this.engine.scene.add(m);
      this.nadeWarnRings.push(m);
    }
  }

  /* ---------- 头顶标点三角 / 沙雕短气泡 对象池 ---------- */

  private initOverlayPools(): void {
    const spotGeo = new THREE.ConeGeometry(0.36, 0.66, 4);
    spotGeo.rotateX(Math.PI); // 倒三角 ▼
    const spotMat = new THREE.MeshBasicMaterial({ color: 0xff2d2d, depthTest: false, depthWrite: false, transparent: true, opacity: 0.96 });
    for (let i = 0; i < 12; i++) {
      const m = new THREE.Mesh(spotGeo, spotMat);
      m.visible = false;
      m.renderOrder = 30;
      m.frustumCulled = false;
      this.engine.scene.add(m);
      this.spotPool.push(m);
    }
    for (let i = 0; i < 10; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ transparent: true, depthWrite: false }));
      sp.visible = false;
      sp.renderOrder = 25;
      this.engine.scene.add(sp);
      this.bubblePool.push(sp);
    }
  }

  private bubbleMat(text: string): { mat: THREE.SpriteMaterial; w: number; h: number } {
    let e = this.bubbleMats.get(text);
    if (!e) {
      const cv = document.createElement('canvas');
      cv.width = 256;
      cv.height = 128;
      const ctx = cv.getContext('2d')!;
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.strokeStyle = '#1c2430';
      ctx.lineWidth = 8;
      ctx.beginPath();
      const r = 26;
      ctx.moveTo(22 + r, 14);
      ctx.arcTo(234, 14, 234, 90, r);
      ctx.arcTo(234, 90, 22, 90, r);
      ctx.arcTo(22, 90, 22, 14, r);
      ctx.arcTo(22, 14, 234, 14, r);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      // 气泡尾巴
      ctx.beginPath();
      ctx.moveTo(100, 88);
      ctx.lineTo(128, 120);
      ctx.lineTo(150, 88);
      ctx.closePath();
      ctx.fillStyle = 'rgba(255,255,255,0.96)';
      ctx.fill();
      ctx.strokeStyle = '#1c2430';
      ctx.stroke();
      ctx.fillStyle = '#1c2430';
      ctx.font = 'bold 50px "Microsoft YaHei", Arial, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(text, 128, 54);
      const tex = new THREE.CanvasTexture(cv);
      tex.colorSpace = THREE.SRGBColorSpace;
      const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false });
      const w = text.length <= 1 ? 0.95 : 0.72 + text.length * 0.42;
      e = { mat, w, h: w * 0.5 };
      this.bubbleMats.set(text, e);
    }
    return e;
  }

  private acquireRig(team: Team): Rig {
    const pool = this.freeRigs[team];
    const rig = pool.pop();
    if (rig) {
      rig.root.visible = true;
      return rig;
    }
    const fresh = buildRig(team, 'rifle');
    this.engine.scene.add(fresh.root);
    return fresh;
  }

  private releaseRig(rig: Rig): void {
    resetRigPose(rig);
    rig.root.visible = false;
    this.freeRigs[rig.team].push(rig);
  }

  /** 基地出生散布点（旧图沿用原位，新图围绕西/东基地按槽位沿 z 排开） */
  private baseSpawn(team: Team, slot: number): { x: number; z: number } {
    if (this.mapId === 'ridge') {
      const b = MAP.teamHome[team];
      // 24 人基地出生：4 列 × 6 排交错网格（间距 1.8~2.0m），避免开局叠在一个点
      const idx = ((slot % 24) + 24) % 24;
      const col = idx % 4;
      const row = Math.floor(idx / 4);
      const dir = b.x < 0 ? 1 : -1;
      return { x: b.x + dir * (7.2 + col * 1.8), z: b.z + (row - 2.5) * 2.0 };
    }
    return team === BLUE ? { x: -183, z: -4 + ((slot % 11) - 5) * 0.85 } : { x: 183, z: 6 + ((slot % 12) - 5.5) * 0.85 };
  }

  private findSpawn(px: number, pz: number, spread: number, yHint?: number, minCenterDist = 1.3): THREE.Vector3 {
    for (let i = 0; i < 24; i++) {
      const a = gameRandom() * Math.PI * 2;
      const r = minCenterDist + Math.sqrt(gameRandom()) * spread;
      const x = px + Math.cos(a) * r;
      const z = pz + Math.sin(a) * r;
      const gy = MAP.groundHeight(x, z);
      if (yHint !== undefined && Math.abs(gy - yHint) > 1.4) continue;
      if (this.world.isBlocked(x, z, 0.62, gy)) continue;
      if (!MAP.inBounds(x, z, 1.5)) continue;
      return new THREE.Vector3(x, gy, z);
    }
    // 兜底：沿 X 轴偏移
    const fx = px + (px <= 0 ? 2.4 : -2.4);
    return new THREE.Vector3(fx, MAP.groundHeight(fx, pz + 1.5), pz + 1.5);
  }

  /** 干净重置一局（不改变 state，由调用方设置） */
  resetMatch(): void {
    // WOBBLE-004A：每局开始只播种一次玩法 RNG；?seed= 供验收复现，正式游玩无参数时取一个随机种子。
    const seedParam = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('seed') : null;
    const parsedSeed = seedParam !== null ? Number(seedParam) : NaN;
    const matchSeed = Number.isFinite(parsedSeed) ? parsedSeed >>> 0 : ((Math.random() * 0x100000000) >>> 0);
    resetGameRandom(matchSeed);
    this.resetClassStats();
    // WOBBLE-010：清零战地规则状态 + 清除上一局弹药箱/倒地列表
    this.clearAmmoBoxes();
    this.aiDowned.length = 0;
    this.playerDownT = 0;
    this.playerDownMedicId = -1;
    this.playerDownHoldT = 0;
    this.playerDownDeducted = false;
    this.playerSquadId = -1;
    this.squadOrderPoint = -1;
    this.squadOrderCount = 0;
    this.squadOrderKind = 'attack';
    this.boxRefreshT = 12;
    this.boxRefreshCount = 0;
    this.playerSuppressEvents = 0;
    this.playerSuppressTime = 0;
    this.playerRevives = 0;
    this.aiRevives = 0;
    this.reviveEvents = 0;
    this.supportBoxesPlaced = 0;
    this.ammoRefills = 0;
    // WOBBLE-012：清零信标 / 结算分项
    this.clearBeacons();
    this.beaconsPlaced = 0;
    this.playerBeaconsPlaced = 0;
    this.beaconSpawns = 0;
    this.playerBeaconSpawns = 0;
    this.beaconDestroyed = 0;
    this.enemyBeaconsDestroyed = 0;
    this.playerHeadshots = 0;
    this.playerBoxesPlaced = 0;
    this.scoreByKind = {};
    this.beaconTickT = 0.8;
    // WOBBLE-013：清零小队专精 / 医疗包
    this.squadXp = 0;
    this.squadLevel = 0;
    this.squadLevelUps = [];
    this.squadXpLog = [];
    this.clearMedkits();
    this.medkitsPlaced = 0;
    this.playerMedkitsPlaced = 0;
    this.medkitHealTotal = 0;
    this.medkitHealEvents = 0;
    this.medkitTickT = 0;
    this.bleedBlueOnRed = 0;
    this.bleedRedOnBlue = 0;
    this.lastRefillToastT = -99;
    // WOBBLE-015：载具重置（清掉上一局车辆，在基地门口道路重新刷出）
    this.playerVehicleId = -1;
    this.playerSeat = 0;
    this.vehiclePickups = 0;
    this.vehState = { cooldown: 0, ammo: 0, reloadT: 0, blockedToastT: 0, repairT: 0 };
    this.vehicleKills = 0;
    this.vehicleRoadKills = 0;
    this.vehicleShots = 0;
    this.vehicleSpawnsUsed = 0;
    this.aiVehicleRuns = 0;
    this.vehThreatT = 0.5;
    // WOBBLE-018：重置 AI 工程兵 / 载具规避统计
    this.aiEngineerSquads = [];
    this.aiSquadDeathsPrev.clear();
    this.aiSquadDeathsAt.clear();
    this.aiRpgShots = 0;
    this.aiRpgHits = 0;
    this.aiEngSquadTickT = 0.8;
    this.aiEngThreatToastT = -99;
    this.aiVehEvadeToastT = -99;
    this.aiEngineerLog = [];
    // WOBBLE-020：清地雷与工程兵专精统计（专精选择保留）
    this.clearMines();
    this.mineCooldown = 0;
    this.minesPlaced = 0;
    this.mineKills = 0;
    this.beaconRepairTotal = 0;
    this.engineerSpecSwitches = 0;
    this.resetVehicles();
    this.sfx.resume();
    this.effects.clear();
    this.grenades.clear();
    this.rockets.clear();
    this.engineerRepairTotal = 0;
    this.engineerRepairs = 0;
    this.rocketHits = 0;
    this.engRepairToastT = 0;
    // 红油桶复位
    for (const ex of this.world.explosives) {
      ex.alive = true;
      ex.mesh.visible = true;
    }
    this.chainDepth = 0;
    this.aiCtx.stats.coverEntries = 0;
    this.aiCtx.stats.peeks = 0;
    this.aiCtx.stats.coverFails = 0;
    this.aiCtx.stats.crouchHides = 0;
    this.aiCtx.stats.coverArrives = 0;
    this.aiCtx.stats.partialCoverArrivals = 0;
    if (this.aiCtx.coverRecheckLog) this.aiCtx.coverRecheckLog.length = 0;
    this.aiCtx.stats.entrySwitches = 0;
    this.aiCtx.stats.stuckEvents = 0;
    this.aiCtx.stats.routeFails = 0;
    this.aiCtx.stats.flankDispatches = 0;
    this.aiCtx.stats.reinforceEvents = 0;
    this.aiCtx.stats.guardAssigns = 0;
    this.aiCtx.stats.southFlankArrivals = 0;
    this.aiCtx.stats.routeKeeps = 0;
    this.aiCtx.stats.routeRescores = 0;
    this.aiCtx.stats.routeSwitchesByScore = 0;
    this.aiCtx.stats.routeBlockedReroutes = 0;
    this.aiCtx.stats.routeStressAvoids = 0;
    this.aiCtx.stats.combatPins = 0;
    this.aiCtx.stats.combatHolds = 0;
    this.aiCtx.stats.boundAdvances = 0;
    this.aiCtx.stats.flankMoves = 0;
    this.aiCtx.stats.suppressShots = 0;
    this.aiCtx.stats.blindSuppressions = 0;
    this.aiCtx.stats.coverRepositions = 0;
    this.aiCtx.stats.nearMissAlerts = 0;
    this.aiCtx.stats.casualtyAlerts = 0;
    // WOBBLE-004A：新增协同/交替掩护统计同页重开必须清零（否则 restart 后残留上一局计数）
    this.aiCtx.stats.supportCalls = 0;
    this.aiCtx.stats.supportHoldReleases = 0;
    this.aiCtx.stats.supportArrivals = 0;
    this.aiCtx.stats.flankRushes = 0;
    this.aiCtx.stats.boundEvents = 0;
    this.aiCtx.stats.boundSuccesses = 0;
    this.aiCtx.stats.boundFailures = 0;
    if (this.aiCtx.deathLog) this.aiCtx.deathLog.length = 0;
    (this.aiCtx as unknown as { routeScoreLog?: unknown[] }).routeScoreLog = [];
    this.aiCtx.coverClaims.fill(-1);
    this.squadNotifyT.clear();

    // 回收所有布娃娃与存活单位模型
    for (const r of this.corpses) {
      recycleRagdoll(r);
      this.releaseRig(r.rig);
    }
    this.corpses.length = 0;
    this.deathCorpse = null;
    for (const u of this.units) {
      if (u.rig) {
        this.releaseRig(u.rig);
        u.rig = null;
      }
    }

    // 规则状态
    this.tickets[0] = TICKETS_MAX;
    this.tickets[1] = TICKETS_MAX;
    // WOBBLE-014：突袭 = 攻方（蓝队）兵力票 120（阵亡扣票，归零即守军胜）；征服突击双方各 250
    if (this.mode === 'rush') this.tickets[this.rushAttacker] = 120;
    this.bleedTimer = 0;
    this.matchTime = 0;
    this.time = 0;
    this.timeScale = 1;
    this.deathTimer = 0;
    this.deploySelection = -1;
    this.lastKiller = '';
    this.killerId = -1;
    this.score = 0;
    this.aimPointValid = false;
    this.tpsCamDist = 99;
    this.tpsSelfHidden = false;
    this.lastLaunch = null;
    this.bubbleTotal = 0;
    this.dmgArcAngle = 0;
    this.dmgArcT = 0;
    for (let i = 0; i < this.prevBubble.length; i++) this.prevBubble[i] = 0;
    for (let i = 0; i < MAP.points.length; i++) {
      this.control[i] = MAP.initialControl[i];
      this.pointOwner[i] = MAP.initialControl[i] > 0.5 ? BLUE : MAP.initialControl[i] < -0.5 ? RED : null;
      this.contested[i] = false;
      this.capTeam[i] = null;
    }
    // WOBBLE-014：模式初始化（征服突击 / 突袭）
    this.rushStage = 0;
    this.rushHalf = 0;
    this.rushAttacker = BLUE;
    this.rushHalfLog = [];
    this.rushDone = false;
    this.rushDestroyed = MAP.points.map(() => false);
    // WOBBLE-016：突袭 C4 状态复位 + 恢复全部可破坏掩体 + 清空炸药提示特效
    this.rushPlanted = MAP.points.map(() => 0);
    this.rushArmProgress = MAP.points.map(() => 0);
    this.rushDefuseProgress = MAP.points.map(() => 0);
    this.rushPlantOwner = MAP.points.map(() => -1);
    this.rushBeepT = MAP.points.map(() => 0);
    this.rushPlantedSite = -1;
    this.aiCtx.rushPlantedSite = -1;
    this.hideRushPlantFx();
    this.destructiblesDestroyed = 0;
    this.destructiblesDestroyedByPlayer = 0;
    this.debugHoldInteract = false;
    (this.world as { restoreDestructibles?: () => void }).restoreDestructibles?.();
    this.modeAiT = 0.5;
    if (this.mode === 'assault') {
      // 征服突击：守军（红队）开局拥有全部据点、没有基地；攻方（蓝队）从西岸基地出发，全占 5 点即胜
      for (let i = 0; i < MAP.points.length; i++) { this.control[i] = -1; this.pointOwner[i] = RED; this.contested[i] = false; this.capTeam[i] = null; }
    } else if (this.mode === 'rush') {
      // 突袭：阶段 1 的 A、B 是仅有的 M-COM 站点（红方守），其余点暂不激活
      for (let i = 0; i < MAP.points.length; i++) {
        const inStage = RUSH_STAGES[0].includes(i);
        this.control[i] = -1;
        this.pointOwner[i] = inStage ? this.rushDefender() : null;
        this.contested[i] = false;
        this.capTeam[i] = null;
      }
    }
    this.refreshPointActive();

    // 单位复位与出生
    for (const u of this.units) {
      // WOBBLE-004：同页重开彻底丢弃上一局 AI 个体状态（掩体复核/压制/最后目击/路线冷却/包抄标记等）
      if (!u.isPlayer) u.ai = createAIState();
      u.alive = true;
      u.health = 100;
      u.vel.set(0, 0, 0);
      u.kills = 0;
      u.deaths = 0;
      u.captures = 0;
      u.lastDamageTime = -99;
      u.lastShotTime = -99;
      u.respawnTimer = 0;
      u.spawnProtect = 1.2;
      u.grounded = true;
      u.inWater = false;
      u.walkPhase = 0;
      u.moveAmt = 0;
      u.recoil = 0;
      u.startle = 0;
      u.flashTimer = 0;
      u.aimPitch = 0;
      u.isChuting = false;
      u.crouched = false;
      u.animTime = visualRandom() * 10;
      u.bubbleText = '';
      u.bubbleT = 0;
      u.spotT = 0;
      // WOBBLE-018：新一局恢复 AI 兵种槽位（上一局被压制小队转化的工程兵还原为原槽位兵种）
      if (!u.isPlayer) {
        u.cls = classOfSlot(squadSlotOfUnit(u.id, this.teamSize).slot);
        if (u.ai) { u.ai.rpgAmmo = 4; u.ai.rpgCd = 2.5; }
      }

      // 出生点（WOBBLE-001E）：
      //  - 玩家：仍在西关基地 (-184,-4)，开局不被射击；
      //  - 蓝/红先锋队（小队 0）：在己方 A/D 外侧安全集结点，与敌先锋对称时间出发；
      //  - 后续北线/南线队：仍由各自基地推进（出发延迟 1.4/2.6s）。
      if (u.isPlayer) {
        // 玩家出生：ridge 对准己方主街/主路正中，旧图仍在西关基地 (-184,-4)
        const hb = MAP.teamHome[BLUE];
        const ridgePs = this.mapId === 'ridge' ? (MAP.playerSpawn?.(BLUE) ?? ridgePlayerSpawn(BLUE)) : null;
        const ps0 = ridgePs ? { x: ridgePs.x, z: ridgePs.z } : { x: -184, z: -4 };
        const pos = this.findSpawn(ps0.x, ps0.z, 0.05, MAP.terrainHeight(ps0.x, ps0.z), 0.05);
        u.pos.copy(pos);
        u.yaw = ridgePs ? ridgePs.yaw + Math.PI : (hb.x < 0 ? Math.PI / 2 : -Math.PI / 2);
      } else {
        const info = squadSlotOfUnit(u.id, this.teamSize);
        // ridge 开局：先锋与基地都只做 0.2~0.45m 的微抖动，保证 4×6 网格/先锋锚点间距不被随机抖动吃掉
        // （旧图 valley 保持原散布）。开局不再出现 <0.65m 叠点；后续重生由 spawnAIUnit 同心环隔离采样处理。
        const tight = this.mapId === 'ridge';
        const stg = this.mapId === 'ridge' ? ridgeSquadSpawnPos(info.team, info.squadIdx) : null;
        if (stg) {
          // WOBBLE-004A：断岭三支 C 点中心小队（先锋/高路支援/低沟支援）从集结区附近合法导航点错开出生，错峰出发。
          const side = info.slot % 2 === 0 ? -1 : 1;
          const offX = (info.slot - 1.5) * 0.95;
          const offZ = side * 0.95;
          const pos = this.findSpawn(stg.x + offX, stg.z + offZ, tight ? 0.2 : 1.4, MAP.terrainHeight(stg.x, stg.z), tight ? 0.25 : 0.4);
          u.pos.copy(pos);
          u.yaw = MAP.teamHome[info.team].x < 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          // WOBBLE-014：征服突击/突袭的守军（红）没有基地——开局直接落在据点 / 当前阶段 M-COM 站点周边
          let sp: { x: number; z: number };
          if (this.mapId === 'ridge' && ((this.mode === 'assault' && u.team === RED) || (this.mode === 'rush' && u.team === this.rushDefender()))) {
            const flags = this.mode === 'rush' ? this.curRushSites() : [0, 1, 3, 2, 4];
            const flag = Math.min(flags[info.squadIdx % flags.length], MAP.points.length - 1);
            const psp = this.pointSpawnSpot(RED, flag);
            sp = { x: psp.x + (info.slot - 1.5) * 1.1, z: psp.z + ((info.slot % 2) - 0.5) * 1.4 };
          } else if (this.mapId === 'ridge' && this.mode === 'conquest' && info.squadIdx === 3) {
            // WOBBLE-025/102：外环先遣队——出生点跟着「目标点」走，不看阵营颜色：
            // 基地在西（home.x<0）→ 外环目标是东侧的 E → 从东侧 (40,5) 出发；基地在东 → 打西侧 A → 从 (-40,-5) 出发。
            // 换边后两方阵地互换，坐标随之镜像，不再出现“换边后蓝队仍从 40 出发打 A”。
            sp = (MAP.teamHome[info.team]?.x ?? 0) < 0 ? { x: 40, z: 5 } : { x: -40, z: -5 };
          } else {
            sp = this.baseSpawn(u.team, info.squadIdx * 4 + info.slot);
          }
          const pos = this.findSpawn(sp.x, sp.z, tight ? 0.2 : 0.65, MAP.terrainHeight(sp.x, sp.z), tight ? 0.25 : 0.55);
          u.pos.copy(pos);
          u.yaw = MAP.teamHome[u.team].x < 0 ? Math.PI / 2 : -Math.PI / 2;
        }
      }
      const rig = this.acquireRig(u.team);
      setRigKind(rig, 'rifle');
      this.applyClassRig(rig, u.cls);
      rig.chute.visible = false;
      rig.root.position.copy(u.pos);
      rig.root.rotation.y = u.yaw;
      rig.root.scale.set(1, 1, 1);
      rig.root.visible = true;
      u.rig = rig;
    }

    // 玩家状态
    const ps = this.playerState;
    ps.yaw = this.mapId === 'ridge' ? (MAP.playerSpawn?.(BLUE)?.yaw ?? -Math.PI / 2) : -Math.PI / 2;
    ps.pitch = 0;
    ps.ads = false;
    ps.adsAmt = 0;
    ps.weapon = CLASSES[this.playerClass].weapon;
    for (const id of WEAPON_ORDER) { ps.ammo[id] = WEAPONS[id].magSize; ps.cooldown[id] = 0; }
    ps.reloading = false;
    ps.reloadT = 0;
    ps.switchT = 0;
    ps.maxGrenades = CLASSES[this.playerClass].grenades;
    ps.grenades = ps.maxGrenades;
    ps.grenadeCooldown = 0;
    ps.nadeHold = false;
    ps.nadeHoldT = 0;
    ps.nadeRegen = 0;
    this.nadePreviewOn = false;
    this.setNadePreview(false);
    ps.shake = 0;
    ps.bobAmt = 0;
    ps.chuting = false;
    ps.sprinting = false;
    ps.gap = 9;
    ps.recoilKick = 0;
    ps.lookDX = 0;
    ps.lookDY = 0;
    ps.startle = 0;
    ps.recoilDebtPitch = 0;
    ps.recoilDebtYaw = 0;
    ps.spotCooldown = 0;
    ps.crouch = false;
    ps.crouchAmt = 0;
    ps.suppressT = 0;
    ps.ammoBoxCooldown = 0;
    ps.beaconCooldown = 0;
    ps.beaconHoldT = 0;
    if (this.player.rig) { setRigKind(this.player.rig, 'rifle'); this.applyClassRig(this.player.rig, this.playerClass); }

    // WOBBLE-001E：先建小队（依赖出生位置），再初始化每个 AI 的个体状态
    this.aiCtx.time = 0;
    if (this.aiCtx.contested !== this.contested) this.aiCtx.contested = this.contested;
    setupSquads(this.aiCtx);
    for (const u of this.units) {
      if (!u.isPlayer) initAI(u, this.aiCtx);
    }
    // WOBBLE-010（P0-4）：玩家自动编入蓝队一支 AI 小队（优先打 C 的队伍）
    {
      const blues = (this.aiCtx.squads ?? []).filter((s) => s.team === BLUE);
      const pick = blues.find((s) => s.targetPoint === 2) ?? blues[0];
      this.playerSquadId = pick ? pick.id : -1;
    }
    // WOBBLE-015：AI 运输吉普（每队 1 辆，沿公路开往前线据点后下人）
    this.setupAiCrews();
    this.engine.input.reset();
  }

  /* ========================================================================
   * 对外流程（UI 调用）
   * ====================================================================== */

  startGame(): void {
    this.sfx.init();
    this.sfx.ui();
    this.resetMatch();
    this.state = 'playing';
    this.paused = false;
    this.timeScale = 1;
    this.engine.input.reset();
    this.hud.syncPhase();
    const intro = this.mode === 'assault'
      ? '征服突击：你是攻方 · 占满 5 点即胜（红方无基地，只能从旗点重生）'
      : this.mode === 'rush'
        ? '突袭：分 3 阶段摧毁 A·B → C·D → E 的 M-COM 站；攻方票 120，站进旗圈推进'
        : this.mapId === 'ridge' ? this.spawnBrief() : '抢下 A～E 五座据点，把红队 250 票打空！G 按住瞄准手雷落点';
    this.hud.showToast(intro, 3.2, 3); // WOBBLE-028：开局简报=最高优先级，低优先级提示让位
    this.engine.requestLock();
  }

  /** WOBBLE-027：出生简报——一行说清「这局干什么 · 我的小队打哪 · 兵种的关键动作」 */
  private spawnBrief(): string {
    const sq = this.aiCtx.squads?.find((s) => s.id === this.playerSquadId);
    let mission = '占点压票';
    if (sq) { const tgt = MAP.points[sq.targetPoint]; if (tgt) mission = `小队目标 ${tgt.id} ${tgt.desc}`; }
    const clsHint: Record<string, string> = {
      assault: '突击兵：4 医疗包',
      medic: '医疗兵：靠近倒地队友按住 F 救起',
      support: '支援兵：4 弹药箱',
      scout: '侦察兵：5 重生信标',
      engineer: '工程兵：2 RPG · 4 修车 · 5 地雷 · B 切专精',
    };
    return `征服 · ${mission} · ${clsHint[this.playerClass] ?? ''}`;
  }
  restart(): void {
    this.sfx.init();
    this.sfx.ui();
    this.resetMatch();
    this.state = 'playing';
    this.paused = false;
    this.timeScale = 1;
    this.engine.input.reset();
    this.hud.syncPhase();
    this.hud.showToast(this.mapId === 'ridge' ? '新一局开始！A～E 五座据点重新洗牌' : '新一局开始！A～E 五座据点重新洗牌', 2.6);
    this.engine.requestLock();
  }

  backToMenu(): void {
    this.sfx.ui();
    this.resetMatch();
    this.state = 'menu';
    this.paused = false;
    this.engine.exitLock();
    this.hud.syncPhase();
  }

  pause(): void {
    if (this.state !== 'playing' || this.paused) return;
    this.paused = true;
    this.engine.input.reset();
    this.hud.syncPhase();
    this.engine.exitLock();
  }

  resume(): void {
    if (!this.paused) return;
    this.sfx.init();
    this.sfx.ui();
    this.paused = false;
    this.engine.input.reset();
    this.engine.requestLock();
    this.hud.syncPhase();
  }

  canDeployAt(i: number): boolean {
    if (i === MAP.deployHome || i === MAP.deployVanguard) return true;
    // WOBBLE-014：突袭模式的据点槽位是 M-COM 站点，不能当重生点（用基地 / 前锋集结点 / 队友 / 信标）
    if (this.mode === 'rush' && i >= 0 && i < MAP.points.length) return false;
    // WOBBLE-012：重生信标槽位（信标被打掉/过期即不可选）
    if (i >= this.beaconDeployBase()) {
      const b = this.beaconAt(i - this.beaconDeployBase());
      return !!b && b.t > 0 && b.hp > 0;
    }
    // WOBBLE-010（P0-4）：小队队友身边重生（存活、已落地、非空降中）
    if (i >= this.squadDeployBase()) {
      const m = this.squadMemberAt(i - this.squadDeployBase());
      return !!m && m.alive && !m.isChuting;
    }
    if (i < 0 || i >= MAP.points.length) return false;
    if (this.pointOwner[i] !== BLUE) return false;
    // WOBBLE-009B（战地规则）：据点正被争夺、或旗子已被敌方踩圈开始回落（control < 1）时不能作为重生点；
    // 只有完全由己方控制、没人在翻旗的据点才能空降。
    if (this.contested[i]) return false;
    if (this.control[i] < 0.999) return false;
    return true;
  }

  /** WOBBLE-009B：据点重生区——不在旗杆脚下的旗圈里原地刷人，而是朝己方基地方向退到圈外约 17m 的出生区（战地式“在旗后出生、再跑回旗圈”） */
  private pointSpawnSpot(team: Team, i: number): THREE.Vector3 {
    const tp = MAP.points[i];
    const hb = MAP.teamHome[team];
    const dx = hb.x - tp.x, dz = hb.z - tp.z, l = Math.hypot(dx, dz) || 1;
    for (const d of [17, 20, 14, 24]) {
      const x = tp.x + (dx / l) * d, z = tp.z + (dz / l) * d;
      if (!MAP.inBounds(x, z, 2.5)) continue;
      const gy = this.world.ground(x, z);
      if (this.world.isBlocked(x, z, 0.8, gy)) continue;
      if (this.mapId === 'ridge' && Math.abs(gy - (tp.levelY ?? tp.y)) > 7) continue;
      return new THREE.Vector3(x, gy, z);
    }
    return new THREE.Vector3(tp.x, tp.y, tp.z);
  }

  /** 部署选项显示名（HUD / 测试共用） */
  deployLabel(i: number): string {
    if (i === MAP.deployHome) return '西关基地';
    if (i === MAP.deployVanguard) return '与前锋同行（安全集结点）';
    if (i >= this.beaconDeployBase()) {
      const b = this.beaconAt(i - this.beaconDeployBase());
      if (!b) return '';
      let near = '', bd = 1e9;
      for (const pt of MAP.points) {
        const d = Math.hypot(pt.x - b.x, pt.z - b.z);
        if (d < bd) { bd = d; near = pt.id; }
      }
      return `📡 重生信标（${b.ownerName}）· ${near} 点附近 ${Math.round(bd)}m`;
    }
    if (i >= this.squadDeployBase()) {
      const m = this.squadMemberAt(i - this.squadDeployBase());
      return m ? `队友 ${m.name} 身边（${CLASSES[m.cls].short}）` : '';
    }
    if (i >= 0 && i < MAP.points.length) {
      if (this.mode === 'rush') return `${MAP.points[i].id} M-COM 站${this.rushDestroyed[i] ? ' · 已摧毁' : ' · 不可部署'}`;
      return `${MAP.points[i].id} ${MAP.points[i].desc}`;
    }
    return '';
  }

  /** WOBBLE-009A：局内部署界面换兵种——只在阵亡后（部署阶段）允许，活着时不能换（同战地规则） */
  setPlayerClass(cls: ClassId): boolean {
    if (!CLASSES[cls]) return false;
    if (this.state !== 'deploy' && this.state !== 'dead') {
      this.hud.showToast('阵亡后进入部署界面才能换兵种', 1.8);
      return false;
    }
    const cdef = CLASSES[cls];
    this.playerClass = cls;
    this.player.cls = cls;
    const ps = this.playerState;
    ps.weapon = cdef.weapon;
    ps.maxGrenades = cdef.grenades;
    ps.grenades = cdef.grenades;
    ps.reloading = false;
    ps.reloadT = 0;
    ps.reloadWeapon = cdef.weapon;
    ps.switchT = 0;
    ps.ads = false;
    ps.adsAmt = 0;
    ps.nadeHold = false;
    ps.nadeHoldT = 0;
    for (const id of WEAPON_ORDER) { ps.ammo[id] = WEAPONS[id].magSize; ps.cooldown[id] = 0; }
    if (this.player.rig) {
      setRigKind(this.player.rig, 'rifle');
      this.applyClassRig(this.player.rig, cls);
    }
    this.sfx.click();
    return true;
  }

  selectDeploy(i: number): void {
    if (this.state !== 'deploy') return;
    if (!this.canDeployAt(i)) {
      const contestedPoint = i >= 0 && i < MAP.points.length && this.pointOwner[i] === BLUE;
      const squadSlot = i >= this.squadDeployBase() && i < this.beaconDeployBase();
      const beaconSlot = i >= this.beaconDeployBase();
      const rushPoint = this.mode === 'rush' && i >= 0 && i < MAP.points.length;
      this.hud.showToast(beaconSlot ? '该重生信标已被摧毁或已失效' : squadSlot ? '该队友已阵亡/空降中，不能在其身边重生' : rushPoint ? '突袭模式不能在 M-COM 站点空降（选 基地 / 前锋集结点 / 队友 / 信标）' : contestedPoint ? '该据点正在被争夺，翻旗期间不能空降' : '只能空降到我方已占据点', 1.9);
      return;
    }
    this.deploySelection = i;
    this.sfx.ui();
  }

  confirmDeploy(): void {
    if (this.state !== 'deploy') return;
    const i = this.deploySelection;
    if (i < 0 || !this.canDeployAt(i)) return;
    const isHome = i === MAP.deployHome;
    const isVan = i === MAP.deployVanguard;
    const squadSlot = i >= this.squadDeployBase() && i < this.beaconDeployBase();
    const squadMate = squadSlot ? this.squadMemberAt(i - this.squadDeployBase()) : null;
    // WOBBLE-012：信标旁重生（落在信标附近，不空降、无需旗圈）
    const beaconSlot = i >= this.beaconDeployBase();
    const beacon = beaconSlot ? this.beaconAt(i - this.beaconDeployBase()) : null;
    const drop = !isHome && !isVan && !squadSlot && !beaconSlot;
    const p = this.player;
    const ps = this.playerState;
    let pos: THREE.Vector3;
    const ridgeHomePs = this.mapId === 'ridge' ? (MAP.playerSpawn?.(BLUE) ?? ridgePlayerSpawn(BLUE)) : null;
    const hs = ridgeHomePs ? { x: ridgeHomePs.x, z: ridgeHomePs.z } : { x: -184, z: -4 };
    if (isHome) pos = this.findSpawn(hs.x, hs.z, 1.2, MAP.terrainHeight(hs.x, hs.z), 0.5);
    else if (isVan) {
      if (this.mode === 'rush' && this.mapId === 'ridge') {
        // WOBBLE-014：突袭的「与前锋同行」= 当前阶段 M-COM 站点后撤的前线集结点（随阶段推进前移）
        const sites = this.activeRushSites();
        const site = sites.length ? sites[0] : (this.curRushSites()[0] ?? 0);
        const sp = this.pointSpawnSpot(BLUE, site);
        pos = this.findSpawn(sp.x, sp.z, 3.2, sp.y, 1.8);
      } else {
        pos = this.findSpawn(MAP.vanguardRally[0].x, MAP.vanguardRally[0].z, 2.6, MAP.terrainHeight(MAP.vanguardRally[0].x, MAP.vanguardRally[0].z), 1.2);
      }
    }
    else if (squadSlot && squadMate) {
      // WOBBLE-010（P0-4）：在小队队友身边落地重生
      pos = this.findSpawn(squadMate.pos.x, squadMate.pos.z, 2.2, squadMate.pos.y, 1.3);
    } else if (beaconSlot && beacon) {
      // WOBBLE-012：在重生信标旁落地重生（真复活，不坐降落伞）
      pos = this.findSpawn(beacon.x, beacon.z, 2.2, beacon.y, 1.3);
    } else {
      // WOBBLE-009B：空降到据点的“旗后出生区”（圈外约 17m），不再直接落在旗杆脚下
      const sp = this.pointSpawnSpot(BLUE, i);
      pos = this.findSpawn(sp.x, sp.z, 3.0, sp.y, 1.6);
    }
    p.pos.copy(pos);
    if (beaconSlot && beacon) {
      this.beaconSpawns++;
      this.addSquadXp(SQUAD_XP_BEACON, '信标重生');
      this.addScore(SCORE_BEACON_SPAWN, '在重生信标旁部署', 'beacon');
    }
    if (drop) p.pos.y = pos.y + 24;
    p.vel.set(0, 0, 0);
    p.alive = true;
    p.health = 100;
    // 空降保护：只覆盖落地瞬间（战地式短保护；不再用 4.8s 长无敌在圈里横着走）
    p.spawnProtect = drop ? 2.8 : isVan ? 2.4 : 2.0;
    p.grounded = !drop;
    p.isChuting = drop;
    p.startle = 0;
    p.recoil = 0;
    p.moveAmt = 0;
    p.crouched = false;
    ps.crouch = false;
    ps.crouchAmt = 0;
    if (isHome || isVan || squadSlot) {
      ps.yaw = isHome && ridgeHomePs ? ridgeHomePs.yaw : -Math.PI / 2;
      ps.pitch = 0;
    } else {
      // 面向地图中心
      const dx = -pos.x;
      const dz = -pos.z;
      const len = Math.hypot(dx, dz) || 1;
      ps.yaw = Math.atan2(-dx / len, -dz / len);
      ps.pitch = -0.1;
    }
    ps.chuting = drop;
    ps.sprinting = false;
    ps.ads = false;
    ps.adsAmt = 0;
    ps.reloading = false;
    ps.switchT = 0;
    ps.nadeHold = false;
    ps.nadeHoldT = 0;
    // WOBBLE-009A：按当前兵种（可能刚在部署界面换过）重置主武器 / 手雷上限
    ps.weapon = CLASSES[this.playerClass].weapon;
    ps.maxGrenades = CLASSES[this.playerClass].grenades;
    for (const id of WEAPON_ORDER) ps.ammo[id] = WEAPONS[id].magSize;
    ps.grenades = ps.maxGrenades;
    ps.grenadeCooldown = 0;
    ps.shake = 0;
    ps.bobAmt = 0;
    const rig = this.acquireRig(BLUE);
    setRigKind(rig, ps.weapon);
    this.applyClassRig(rig, this.playerClass);
    rig.chute.visible = drop;
    rig.root.position.copy(p.pos);
    rig.root.rotation.y = p.yaw;
    rig.root.scale.set(1, 1, 1);
    rig.root.visible = true;
    p.rig = rig;

    // WOBBLE-015：重新部署先下掉载具驾驶状态（阵亡时已被清，这里兜底）
    this.playerVehicleId = -1;
    this.sfx.engine(false);
    this.deathCard = null; // 已重新部署：清掉上一次阵亡名片
    this.state = 'playing';
    this.paused = false;
    this.timeScale = 1;
    this.sfx.init();
    this.sfx.deploy();
    this.hud.showToast(`部署 → ${this.deployLabel(i)}`, 2.4);
    this.hud.syncPhase();
    this.engine.requestLock();
  }

  projectPoint(x: number, y: number, z: number, out: { x: number; y: number; z: number }): { x: number; y: number; z: number } {
    _v1.set(x, y, z).project(this.engine.camera);
    out.x = (_v1.x + 1) / 2;
    out.y = (1 - _v1.y) / 2;
    out.z = _v1.z;
    return out;
  }

  /* ========================================================================
   * 主循环
   * ====================================================================== */

  private frame(realDt: number, time: number): void {
    this.engine.skipRender = false;
    const inp = this.engine.input;
    const dtSim = realDt * this.timeScale;
    this.noteFrame(realDt);

    // 全局按键（任何状态都响应 M / Tab）
    this.handleGlobalKeys();
    // 俯视部署大地图时隐藏云朵，确保 C 铁塔与全图清晰
    this.world.setCloudsHidden(this.state === 'deploy');
    if (this.state !== 'playing' && this.nadePreviewOn) this.setNadePreview(false);

    if (this.state === 'menu') {
      inp.captureMouse = false;
      this.orbitCamera(time, 0.055, 205, 86, 52);
      this.engine.updateShadow(ZERO);
      this.world.update(time);
      this.updateWorldVisuals(time);
      this.vmRoot.visible = false;
      inp.endFrame();
      this.hud.update(realDt);
      return;
    }

    if (this.state === 'result') {
      inp.captureMouse = false;
      this.orbitCamera(time, 0.07, 214, 92, 50);
      this.engine.updateShadow(ZERO);
      this.world.update(time);
      this.updateWorldVisuals(time);
      this.updateCorpses(dtSim);
      this.effects.update(dtSim);
      this.vmRoot.visible = false;
      // 结果页里的单位保持站姿
      for (const u of this.units) {
        if (u.alive && u.rig) this.syncRigAlive(u, 0, time);
      }
      inp.endFrame();
      this.hud.update(realDt);
      return;
    }

    if (this.paused) {
      this.engine.skipRender = true;
      inp.captureMouse = false;
      inp.endFrame();
      this.hud.update(realDt);
      return;
    }

    if (this.state === 'playing' && inp.pressed('Escape')) {
      this.pause();
      inp.endFrame();
      this.hud.update(realDt);
      return;
    }

    inp.captureMouse = this.state === 'playing' && this.engine.aimReady;

    if (this.state === 'dead') {
      // 2.5s 喜剧慢镜
      this.deathTimer += realDt;
      // WOBBLE-010（P0-2）：倒地待救窗口（医疗兵队友跑来拉起，不扣票）；超时/放弃后才进部署界面
      if (this.playerDownT > 0) this.updatePlayerDown(realDt, dtSim);
      if (this.state === 'dead') {
        this.updateSim(dtSim, time);
        this.updateDeathCamera(realDt);
        this.vmRoot.visible = false;
        if (this.deathTimer >= SLOWMO_REAL_TIME && this.playerDownT <= 0) this.enterDeploy();
      }
    } else if (this.state === 'deploy') {
      this.updateSim(dtSim, time);
      this.updateDeployCamera(realDt);
      this.vmRoot.visible = false;
    } else {
      // playing
      this.handlePlayerInput(realDt, dtSim);
      this.updateSim(dtSim, time);
      this.updatePlayerCamera(realDt);
    }

    this.world.update(time);
    this.updateWorldVisuals(time);
    inp.endFrame();
    this.hud.update(realDt);
  }

  private handleGlobalKeys(): void {
    const inp = this.engine.input;
    if (inp.pressed('KeyM')) {
      const m = this.sfx.toggleMute();
      this.hud.showToast(m ? '已静音（按 M 恢复）' : '声音已开启', 1.4);
      this.hud.syncPhase();
    }
    const battle = this.state === 'playing' || this.state === 'dead' || this.state === 'deploy';
    if (battle && inp.isDown('Tab')) {
      if (!this.boardOpen) {
        this.boardOpen = true;
        this.hud.boardVisible(true);
      }
    } else if (this.boardOpen) {
      this.boardOpen = false;
      this.hud.boardVisible(false);
    }
  }

  /* ========================================================================
   * 相机
   * ====================================================================== */

  private setFov(fov: number): void {
    const cam = this.engine.camera;
    if (Math.abs(cam.fov - fov) > 0.02) {
      cam.fov = fov;
      cam.updateProjectionMatrix();
    }
  }

  /** 俯视部署时相机离地 ~180m，需要放宽雾距避免全图发灰 */
  private setFog(near: number, far: number): void {
    // 断岭边境：北岭 44m + 两层远景山线，按旧图雾距放宽，避免山体发灰/切边
    if (this.mapId === 'ridge') { near = Math.max(near, 220); far = Math.max(Math.round(far * 1.45), 900); }
    const fog = this.engine.scene.fog as THREE.Fog | null;
    if (fog && (fog.near !== near || fog.far !== far)) {
      fog.near = near;
      fog.far = far;
    }
  }

  private orbitCamera(time: number, speed: number, radius: number, height: number, fov: number): void {
    const cam = this.engine.camera;
    this.setFov(fov);
    this.setFog(160, 520);
    cam.position.set(Math.cos(time * speed) * radius, height, Math.sin(time * speed) * radius);
    cam.lookAt(0, 2, -4);
  }

  private updatePlayerCamera(realDt: number): void {
    // WOBBLE-015：驾驶载具 → 跟车 TPS 相机（隐藏士兵模型与第一人称手臂）
    const pv = this.playerVehicle();
    if (pv) { this.updateVehicleCamera(pv); return; }
    const ps = this.playerState;
    const p = this.player;
    const cam = this.engine.camera;
    const view = ps.chuting ? 'tps' : ps.view;
    const wdef = WEAPONS[ps.weapon];
    this.setFov(lerp(BASE_FOV, wdef.adsFov + (view === 'tps' ? 10 : 0), ps.adsAmt));
    this.setFog(130, 420);

    const sh = ps.shake;
    const rightX = Math.cos(ps.yaw);
    const rightZ = -Math.sin(ps.yaw);
    const damp = 1 - ps.adsAmt * 0.7;
    const bobY = Math.sin(ps.bobPhase * 2) * 0.036 * ps.bobAmt * damp;
    const bobX = Math.cos(ps.bobPhase) * 0.028 * ps.bobAmt * damp;
    // 蹲伏：眼位随蹲伏量平滑降低约 0.52m
    const eyeY = p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt;

    if (view === 'fps') {
      this.tpsCamDist = 99;
      this.tpsSelfHidden = false;
      this.aimPointValid = false;
      cam.position.set(
        p.pos.x + rightX * bobX + (visualRandom() - 0.5) * sh * 0.14,
        eyeY + bobY + (visualRandom() - 0.5) * sh * 0.14,
        p.pos.z + rightZ * bobX + (visualRandom() - 0.5) * sh * 0.14,
      );
      cam.rotation.set(ps.pitch + (visualRandom() - 0.5) * sh * 0.035, ps.yaw + (visualRandom() - 0.5) * sh * 0.035, 0, 'YXZ');
    } else {
      // TPS 右肩视角：距角色约 4.2m，右偏 0.85m，相机高约脚底 +1.7m，遇墙/地面自动前推防穿模
      const cp = Math.cos(ps.pitch);
      const sp = Math.sin(ps.pitch);
      const dirX = -Math.sin(ps.yaw) * cp;
      const dirY = sp;
      const dirZ = -Math.cos(ps.yaw) * cp;
      const pivot = _v1.set(p.pos.x, p.pos.y + 1.25 - 0.4 * ps.crouchAmt + bobY * 0.6, p.pos.z);
      const want = _v2.set(pivot.x - dirX * 4.2 + rightX * 0.85, pivot.y - dirY * 4.2 + 0.45, pivot.z - dirZ * 4.2 + rightZ * 0.85);
      const off = _v3.subVectors(want, pivot);
      const dist = off.length();
      let camX = want.x;
      let camY = want.y;
      let camZ = want.z;
      let camDist = dist;
      if (dist > 0.001) {
        off.multiplyScalar(1 / dist);
        const hit = this.world.raycast(pivot, off, dist + 0.2);
        const d = hit ? Math.max(0.55, hit.t - 0.3) : dist;
        camDist = d;
        camX = pivot.x + off.x * d;
        camY = pivot.y + off.y * d;
        camZ = pivot.z + off.z * d;
      }
      const gcam = this.world.ground(camX, camZ) + 0.32;
      if (camY < gcam) camY = gcam;
      cam.position.set(camX + (visualRandom() - 0.5) * sh * 0.12, camY + (visualRandom() - 0.5) * sh * 0.12, camZ + (visualRandom() - 0.5) * sh * 0.12);
      cam.rotation.set(ps.pitch + (visualRandom() - 0.5) * sh * 0.028, ps.yaw + (visualRandom() - 0.5) * sh * 0.028, 0, 'YXZ');
      // 贴墙穿背修复：相机被推近到 < 1.4m 时隐藏自身模型（避免满屏后背/头盔）
      this.tpsCamDist = camDist;
      this.tpsSelfHidden = camDist < TPS_HIDE_DIST;
      if (p.rig && !ps.chuting) p.rig.root.visible = !this.tpsSelfHidden;
    }

    this.vmRoot.visible = view === 'fps' && p.alive;
    if (view === 'fps') this.updateViewmodel(realDt);
    this.engine.updateShadow(p.pos);
  }

  private updateViewmodel(realDt: number): void {
    const ps = this.playerState;
    // WOBBLE-029：每件武器独立第一人称模型（步枪/卡宾/机枪/精确步枪/冲锋枪/RPG/手枪轮廓各不相同）
    const kind: WeaponKind = ps.weapon as WeaponKind;
    for (const k of WEAPON_KINDS) this.vm.weapons[k].visible = k === kind;
    const isPistol = kind === 'pistol';
    // WOBBLE-029：各枪模型体量不同，第一人称按枪种适配缩放/偏移，避免大枪（机枪/精确步枪/RPG）糊住准星
    const fit: [number, number, number, number] = kind === 'lmg' ? [0.82, 0.05, -0.025, 0] : kind === 'dmr' ? [0.72, 0.05, -0.03, 0] : kind === 'rpg' ? [0.74, 0.06, -0.035, 0] : kind === 'carbine' ? [0.96, 0, 0, 0] : kind === 'smg' ? [0.98, 0, 0, 0] : [1, 0, 0, 0];
    this.vm.weapons[kind].scale.setScalar(fit[0]);
    const adsK = ps.adsAmt;
    // ADS 时隐藏腰射装饰件（玩具镜筒 / 照门座）：实心模型不能挡在准星前
    const hideDecor = adsK > 0.5;
    for (const k of WEAPON_KINDS) for (const m of this.vm.adsHidden[k]) m.visible = k === kind && !hideDecor;
    // ADS 姿态：枪移到屏幕中线、前推离开相机，机械准星（照门两耳 + 准星柱顶 y=0.13/0.115 × 0.78）落在准星点下方约 12mm 处，不遮准星
    // 腰射 (0.26, -0.25, -0.56) → 开镜：主武器 (0, -0.113, -0.66) / 手枪 (0, -0.102, -0.52)
    const adsY = !isPistol ? -0.113 : -0.102;
    const adsZ = !isPistol ? -0.66 : -0.52;
    let x = lerp(0.26, 0, adsK);
    let y = lerp(-0.25, adsY, adsK);
    let z = lerp(-0.56, adsZ, adsK);
    const bob = ps.bobAmt * (1 - adsK * 0.8);
    x += Math.cos(ps.bobPhase) * 0.014 * bob;
    y += Math.abs(Math.sin(ps.bobPhase)) * 0.012 * bob - Math.sin(ps.bobPhase * 2) * 0.006 * bob;
    if (ps.sprinting) {
      x -= 0.03;
      y -= 0.05;
    }
    z += ps.recoilKick * 0.07;
    x += fit[1] * (1 - adsK * 0.6);
    y += fit[2] * (1 - adsK * 0.6);
    const reloadK = ps.reloading ? Math.sin(clamp01(1 - ps.reloadT / ps.reloadTotal) * Math.PI) : 0;
    const switchK = clamp01(ps.switchT / 0.38);
    y -= reloadK * 0.15 + switchK * 0.22;
    this.vmRoot.position.set(x, y, z);
    const swayDamp = 1 - adsK * 0.65;
    ps.swayX = approach(ps.swayX, clamp(-ps.lookDX * 0.0006, -0.05, 0.05) * swayDamp, realDt * 0.4);
    ps.swayY = approach(ps.swayY, clamp(-ps.lookDY * 0.0006, -0.05, 0.05) * swayDamp, realDt * 0.4);
    this.vmRoot.rotation.set(
      -ps.recoilKick * 0.075 + reloadK * 0.55 + switchK * 0.5 + (ps.sprinting ? -0.2 : 0) + clamp(ps.pitch, -0.7, 0.7) * 0.1,
      lerp(0.045, 0, adsK) + (ps.sprinting ? 0.32 : 0) + ps.swayX,
      reloadK * 0.35 + ps.swayX * 0.6,
    );
    const flash = this.vm.flashes[kind];
    for (const k of WEAPON_KINDS) if (k !== kind) this.vm.flashes[k].visible = false;
    if (this.player.flashTimer > 0) {
      flash.visible = true;
      flash.rotation.z = visualRandom() * 6.28;
      flash.scale.setScalar((!isPistol ? 1 : 0.72) * visualRange(0.8, 1.25));
      const fm = this.vm.flashMats[kind];
      if (fm) fm.opacity = 0.95;
    } else {
      flash.visible = false;
    }
  }

  private updateDeathCamera(realDt: number): void {
    const cam = this.engine.camera;
    this.setFov(60);
    this.setFog(130, 420);
    const rag = this.deathCorpse;
    const look = rag ? rag.pos : this.player.pos;
    const killer = this.killerId >= 0 ? this.units[this.killerId] : null;
    let framed = false;
    if (killer && killer !== this.player && killer.alive) {
      // 阵亡慢镜锁定真实凶手：镜头绕到阵亡者侧后，让布娃娃与凶手同框
      const kx = killer.pos.x - look.x;
      const kz = killer.pos.z - look.z;
      const kd = Math.hypot(kx, kz) || 1;
      const ux = kx / kd;
      const uz = kz / kd;
      this.deathOrbit += realDt * 0.16;
      for (const sideSign of [1, -1]) {
        let px = -uz * sideSign;
        let pz = ux * sideSign;
        if (px * look.x + pz * look.z < 0) {
          px = -px;
          pz = -pz;
        }
        const side = 4.7 + Math.sin(this.deathOrbit) * 0.45;
        const cx = look.x + px * side - ux * 1.9;
        const cz = look.z + pz * side - uz * 1.9;
        if (!MAP.inBounds(cx, cz, 1)) continue;
        const gy = this.world.ground(cx, cz) + 1.35;
        const cy = Math.max(look.y + 2.35, gy);
        if (this.world.isBlocked(cx, cz, 0.35, cy - 0.6)) continue;
        cam.position.set(cx, cy, cz);
        const fwd = Math.min(kd, 10) * 0.36;
        cam.lookAt(look.x + ux * fwd, look.y + 0.85, look.z + uz * fwd);
        framed = true;
        break;
      }
    }
    if (!framed) {
      // 流弹 / 凶手已阵亡：旧版环绕镜头
      this.deathOrbit += realDt * 0.34;
      const cx = look.x + Math.cos(this.deathOrbit) * 5.4;
      const cz = look.z + Math.sin(this.deathOrbit) * 5.4;
      const cy = Math.max(look.y + 2.8, this.world.ground(cx, cz) + 1.4);
      cam.position.set(cx, cy, cz);
      cam.lookAt(look.x, look.y + 0.9, look.z);
    }
    this.engine.updateShadow(_v1.set(look.x, 0, look.z));
  }

  // WOBBLE-024：战地式部署镜头——进入部署先给全景俯瞰，选中出生点后镜头缓缓推近该地点上空
  private deployCamPos = new THREE.Vector3(0, 452, 214);
  private deployCamLook = new THREE.Vector3(0, 3, 4);
  private updateDeployCamera(realDt = 0.016): void {
    const cam = this.engine.camera;
    this.setFov(56);
    this.setFog(620, 1300);
    let tx = 0, ty = 3, tz = 4, px = 0, py = 452, pz = 214;
    if (this.mapId !== 'ridge') { ty = 0; tz = -4; py = 338; pz = 98; }
    const sel = this.deploySelection;
    let fx = NaN, fy = 0, fz = 0;
    if (sel >= 0 && sel < MAP.points.length) { const p = MAP.points[sel]; fx = p.x; fy = p.y + 1.2; fz = p.z; }
    else if (sel === MAP.deployHome) { const h = MAP.teamHome[BLUE]; fx = h.x; fy = MAP.terrainHeight(h.x, h.z) + 1.2; fz = h.z; }
    else if (sel === MAP.deployVanguard) { const v = MAP.vanguardRally[0]; fx = v.x; fy = MAP.terrainHeight(v.x, v.z) + 1.2; fz = v.z; }
    if (!Number.isNaN(fx)) { tx = fx; ty = fy; tz = fz; px = fx * 0.97; py = 96; pz = fz + 78; }
    const k = 1 - Math.exp(-Math.max(0, realDt) * 2.4);
    this.deployCamPos.lerp(new THREE.Vector3(px, py, pz), k);
    this.deployCamLook.lerp(new THREE.Vector3(tx, ty, tz), k);
    cam.position.copy(this.deployCamPos);
    cam.lookAt(this.deployCamLook);
    this.engine.updateShadow(ZERO);
  }

  /* ========================================================================
   * 玩家输入与射击
   * ====================================================================== */

  private getLookDir(out: THREE.Vector3): THREE.Vector3 {
    const ps = this.playerState;
    const cp = Math.cos(ps.pitch);
    return out.set(-Math.sin(ps.yaw) * cp, Math.sin(ps.pitch), -Math.cos(ps.yaw) * cp);
  }

  private applySpread(dir: THREE.Vector3, spread: number): THREE.Vector3 {
    if (spread <= 0) return dir;
    const right = _v4.set(0, 1, 0).cross(dir);
    if (right.lengthSq() < 1e-6) right.set(1, 0, 0);
    right.normalize();
    const up = new THREE.Vector3().copy(dir).cross(right).normalize();
    const a = gameRandom() * Math.PI * 2;
    const rr = (gameRandom() + gameRandom()) * 0.5 * spread;
    return dir.addScaledVector(right, Math.cos(a) * rr).addScaledVector(up, Math.sin(a) * rr).normalize();
  }

  private handlePlayerInput(realDt: number, dt: number): void {
    const inp = this.engine.input;
    const ps = this.playerState;
    const p = this.player;
    if (!p.alive) return;
    if (!this.engine.aimReady) return;
    // WOBBLE-015：正在驾驶载具 → 走载具操控（鼠标看/炮塔、WASD 驾驶、左键开火、R 修理、E 下车）
    if (this.playerVehicleId >= 0) {
      if (this.playerVehicle()) { this.handleVehicleInput(realDt, dt); return; }
      this.playerVehicleId = -1;
      this.sfx.engine(false);
    }
    // 地面步行：每帧更新「靠近载具」提示（HUD 用）
    this.vehPromptId = this.nearestVehicle(p.pos.x, p.pos.z, 3.4)?.id ?? -1;
    // 过渡态
    // WOBBLE-017：所有武器冷却统一递减（此前只减 rifle/pistol，smg/rpg 首次开火后冷却会卡死）
    for (const wid of WEAPON_ORDER) ps.cooldown[wid] = Math.max(0, ps.cooldown[wid] - dt);
    ps.grenadeCooldown = Math.max(0, ps.grenadeCooldown - dt);
    ps.spotCooldown = Math.max(0, ps.spotCooldown - dt);
    // WOBBLE-010：压制计时 / 弹药箱冷却
    ps.ammoBoxCooldown = Math.max(0, ps.ammoBoxCooldown - dt);
    // WOBBLE-012：侦察兵信标冷却
    ps.beaconCooldown = Math.max(0, ps.beaconCooldown - dt);
    ps.medkitCooldown = Math.max(0, ps.medkitCooldown - dt);
    if (ps.suppressT > 0) {
      ps.suppressT = Math.max(0, ps.suppressT - dt);
      this.playerSuppressTime += dt;
    }
    ps.recoilKick = Math.max(0, ps.recoilKick - realDt * 9);
    // 后坐力轻微回弹：开火抬起的枪口自动回落一部分（不全部归位，保留压枪手感）
    if (ps.recoilDebtPitch > 0.00008) {
      const rp = Math.min(ps.recoilDebtPitch, ps.recoilDebtPitch * (1 - Math.exp(-realDt * 7.5)) + 0.00018);
      ps.pitch = clamp(ps.pitch - rp, -1.45, 1.42);
      ps.recoilDebtPitch -= rp;
    } else ps.recoilDebtPitch = 0;
    if (Math.abs(ps.recoilDebtYaw) > 0.00008) {
      const ry = ps.recoilDebtYaw * (1 - Math.exp(-realDt * 6.5));
      ps.yaw += ry;
      ps.recoilDebtYaw -= ry;
    } else ps.recoilDebtYaw = 0;
    if (ps.switchT > 0) ps.switchT = Math.max(0, ps.switchT - dt);
    if (ps.reloading) {
      ps.reloadT -= dt;
      if (ps.reloadT <= 0) {
        ps.reloading = false;
        ps.ammo[ps.reloadWeapon] = WEAPONS[ps.reloadWeapon].magSize;
      }
    }
    p.spawnProtect = Math.max(0, p.spawnProtect - dt);
    // 脱战回血：脱离受伤 4.5 秒后缓慢回满血；WOBBLE-010：被压制时自动回血暂停（战地规则）
    if (p.health < 100 && this.time - p.lastDamageTime > REGEN_DELAY && ps.suppressT <= 0) p.health = Math.min(100, p.health + REGEN_RATE * dt);

    // 鼠标视角
    const mdx = inp.dx;
    const mdy = inp.dy;
    ps.lookDX = mdx;
    ps.lookDY = mdy;
    const sens = 0.0021 * (ps.ads ? 0.58 : 1);
    ps.yaw -= mdx * sens;
    ps.pitch = clamp(ps.pitch - mdy * sens, -1.45, 1.42);

    // V 视角切换
    if (inp.pressed('KeyV')) {
      ps.view = ps.view === 'fps' ? 'tps' : 'fps';
      this.sfx.click();
      this.hud.showToast(ps.view === 'fps' ? '第一人称 FPS' : '第三人称 TPS · 右肩视角', 1.2);
    }
    if (inp.pressed('Digit1')) this.switchWeapon(CLASSES[this.playerClass].weapon);
    if (inp.pressed('Digit2')) this.switchWeapon(this.playerClass === 'engineer' ? 'rpg' : 'pistol');
    if (inp.pressed('KeyR')) this.startReload();
    // WOBBLE-015：E 上车（附近 3.4m 内有无人载具；F 被救人占用）
    if (inp.pressed('KeyE') && !ps.chuting) this.tryBoardVehicle();
    // WOBBLE-010：Z 切换小队进攻指令；4 放弹药箱（支援兵）
    if (inp.pressed('KeyZ')) this.cycleSquadOrder();
    if (inp.pressed('Digit4')) this.useGadget4();
    // WOBBLE-017：工程兵靠近友方受损载具按住 4 → 修理焊枪持续回血
    if (this.playerClass === 'engineer' && inp.isDown('Digit4') && !ps.chuting) this.updateEngineerRepair(dt);
    // WOBBLE-012：侦察兵按住 5 放置/重放重生信标（松开即部署；冷却中/非侦察兵按下即提示原因）
    // WOBBLE-020：工程兵（反坦克地雷专精）按 5 埋雷
    if (inp.pressed('Digit5')) {
      if (this.playerClass === 'engineer') {
        if (this.engineerSpec === 'mine') this.tryPlaceMine();
        else this.hud.showToast('当前是战地焊工：按住 4 修车/信标（反坦克地雷需按 B 切专精）', 1.6);
      } else if (this.playerClass !== 'scout') this.hud.showToast('只有侦察兵携带重生信标 / 工程兵携带反坦克地雷（按部署界面换兵种）', 1.5);
      else if (ps.beaconCooldown > 0) this.hud.showToast(`重生信标冷却中 ${ps.beaconCooldown.toFixed(1)}s`, 1.3);
    }
    // WOBBLE-020：B 切换工程兵专精（反坦克地雷 ↔ 战地焊工）
    if (inp.pressed('KeyB')) {
      if (this.playerClass === 'engineer') this.setEngineerSpec(this.engineerSpec === 'mine' ? 'weld' : 'mine');
      else this.hud.showToast('只有工程兵有专精（反坦克地雷 / 战地焊工）', 1.4);
    }
    if (this.playerClass === 'scout' && inp.isDown('Digit5') && ps.beaconCooldown <= 0) {
      const prevT = ps.beaconHoldT;
      ps.beaconHoldT += dt;
      if (prevT <= 0.001) this.hud.showToast('正在架设重生信标…松开 5 完成部署', 1.0);
      if (ps.beaconHoldT >= BEACON_HOLD) {
        this.tryPlaceBeacon();
        ps.beaconHoldT = 0;
      }
    } else if (ps.beaconHoldT > 0) {
      if (ps.beaconHoldT > 0.12 && ps.beaconHoldT < BEACON_HOLD) this.hud.showToast(`信标架设取消（需按住 ${BEACON_HOLD.toFixed(1)} 秒）`, 0.9);
      ps.beaconHoldT = 0;
    }
    // C 蹲伏切换（低掩体后蹲下躲藏 / 架枪更稳更准；冲刺、跳伞时自动解除）
    if (inp.pressed('KeyC') && !ps.chuting) {
      ps.crouch = !ps.crouch;
      this.sfx.click();
    }

    // 移动输入
    const fwd = (inp.isDown('KeyW') ? 1 : 0) - (inp.isDown('KeyS') ? 1 : 0);
    const strafe = (inp.isDown('KeyD') ? 1 : 0) - (inp.isDown('KeyA') ? 1 : 0);
    const fx = -Math.sin(ps.yaw);
    const fz = -Math.cos(ps.yaw);
    const rx = Math.cos(ps.yaw);
    const rz = -Math.sin(ps.yaw);
    const wishX = fx * fwd + rx * strafe;
    const wishZ = fz * fwd + rz * strafe;
    const shift = inp.isDown('ShiftLeft') || inp.isDown('ShiftRight');

    if (ps.chuting) {
      // 小降落伞：限速下降 + 水平操控
      const spd = 6.0;
      p.vel.x = approach(p.vel.x, wishX * spd, 22 * dt);
      p.vel.z = approach(p.vel.z, wishZ * spd, 22 * dt);
      p.pos.x += p.vel.x * dt;
      p.pos.z += p.vel.z * dt;
      this.world.resolveCircle(p.pos, p.vel, PLAYER_RADIUS);
      const clamped = MAP.clampToPoly(p.pos.x, p.pos.z, 1.2);
      if (clamped.moved) {
        p.pos.x = clamped.x;
        p.pos.z = clamped.z;
      }
      p.pos.y -= 5.4 * dt;
      const gy = this.world.support(p.pos.x, p.pos.z, p.pos.y);
      if (p.pos.y <= gy) {
        p.pos.y = gy;
        p.vel.set(0, 0, 0);
        ps.chuting = false;
        p.isChuting = false;
        p.grounded = true;
        p.spawnProtect = 1.5;
        this.sfx.land();
        if (p.rig) p.rig.chute.visible = false;
        this.effects.spawnBurst(_v1.set(p.pos.x, gy + 0.15, p.pos.z), 0xe6d3a0, 9, 3.4, 0.15, 0.5, 10);
      }
      ps.sprinting = false;
      ps.ads = false;
      ps.adsAmt = approach(ps.adsAmt, 0, dt * 8);
    } else {
      const wantSprint = shift && fwd > 0 && !ps.ads && !ps.reloading && ps.switchT <= 0;
      // 冲刺自动起身
      if (wantSprint && ps.crouch) ps.crouch = false;
      const sprinting = wantSprint;
      ps.sprinting = sprinting;
      // WOBBLE-013：小队专精 Lv3 急速（全队移速 ×1.12）
    let maxSpd = (ps.ads ? ADS_SPEED : sprinting ? SPRINT_SPEED : WALK_SPEED) * this.squadSpec().speedK;
      maxSpd *= CLASSES[this.playerClass].moveK; // WOBBLE-009：支援兵机枪负重 ×0.9
      if (ps.crouch) maxSpd *= ps.ads ? 0.72 : 0.52; // 蹲伏移速约 0.52×
      const jump = inp.pressed('Space');
      if (jump && ps.crouch) ps.crouch = false; // 跳起自动起身
      const res = moveCharacter(p.pos, p.vel, wishX, wishZ, maxSpd, jump, dt, PLAYER_RADIUS, this.world, p.grounded);
      p.grounded = res.grounded;
      p.inWater = res.inWater;
      const wantAds = inp.adsDown && !sprinting && !ps.reloading && ps.switchT <= 0;
      ps.ads = wantAds;
      // 开镜耗时约 0.2s（5/s 上升），收镜约 0.14s：贴脸遭遇战腰射抢时间，中远距离提前开镜
      ps.adsAmt = approach(ps.adsAmt, ps.ads ? 1 : 0, dt * (ps.ads ? 5 : 7));
    }
    // 蹲伏过渡量 + 同步到单位（影响命中盒 / 角色模型 / TPS）
    ps.crouchAmt = approach(ps.crouchAmt, ps.crouch && !ps.chuting ? 1 : 0, dt * 8);
    p.crouched = ps.crouch && !ps.chuting;
    p.yaw = ps.yaw + Math.PI;

    // 开火
    const wdef = WEAPONS[ps.weapon];
    const wantFire = wdef.auto ? inp.fireDown : inp.firePressed;
    if (!ps.chuting && wantFire && !ps.reloading && ps.switchT <= 0 && ps.cooldown[ps.weapon] <= 0) {
      if (ps.ammo[ps.weapon] > 0) this.playerFire(wdef);
      else this.startReload();
    }
    // 手雷自动补给：每 18s +1（上限 = 兵种手雷上限）
    if (ps.grenades < ps.maxGrenades) {
      ps.nadeRegen += dt;
      // WOBBLE-013：Lv1 小队补给 → 手雷补给更快（18s→9.9s）
      if (ps.nadeRegen >= this.squadSpec().nadeInterval) {
        ps.nadeRegen = 0;
        ps.grenades++;
        this.hud.showToast('手雷补给 +1', 1.2);
      }
    } else ps.nadeRegen = 0;

    // G 手雷（001D）：按住显示抛物线虚线 + 落点圈（红=会伤到友军/自己，绿=安全），松开投掷
    const canHold = !ps.chuting && ps.grenades > 0 && ps.grenadeCooldown <= 0 && !ps.reloading && ps.switchT <= 0;
    if (inp.pressed('KeyG') && canHold && !ps.nadeHold) {
      ps.nadeHold = true;
      ps.nadeHoldT = 0;
      ps.ads = false;
    }
    if (ps.nadeHold) {
      if (!canHold) {
        ps.nadeHold = false;
        this.setNadePreview(false);
      } else {
        ps.nadeHoldT += dt;
        const dir = this.getLookDir(_v3);
        this.updateNadePreview(dir, ps.nadeHoldT);
        if (!inp.isDown('KeyG') || ps.nadeHoldT >= 2.4) {
          this.throwPlayerGrenade(dir, ps.nadeHoldT);
          ps.nadeHold = false;
          this.setNadePreview(false);
        }
      }
    }
    // Q 标点 Spot：准星指到敌方士兵 → 头顶挂亮红倒三角 6 秒
    if (inp.pressed('KeyQ') && !ps.chuting && ps.spotCooldown <= 0) this.doSpot();

    // 镜头晃动 / 步伐 / 准星扩散
    ps.shake = Math.max(0, ps.shake - realDt * (1.2 + ps.shake * 2.4));
    ps.startle = Math.max(0, ps.startle - realDt * 2.4);
    const hSpeed = Math.hypot(p.vel.x, p.vel.z);
    ps.bobAmt = approach(ps.bobAmt, ps.chuting ? 0 : clamp01(hSpeed / 5.2), dt * 8);
    ps.bobPhase += dt * (3.0 + hSpeed * 1.45) * (p.grounded ? 1 : 0.25);
    const adsK = ps.adsAmt;
    const spreadNow =
      (lerp(wdef.spreadHip, wdef.spreadAds, adsK) +
        hSpeed * lerp(0.006, 0.0025, adsK) +
        (p.grounded ? 0 : lerp(0.035, 0.02, adsK)) +
        (ps.sprinting ? 0.012 : 0)) *
      (ps.crouch ? 0.62 : 1) *
      this.suppressSpreadK(); // WOBBLE-010：被压制时准星扩散明显变大
    ps.gap = 3 + spreadNow * 330;
    p.aimPitch = clamp(ps.pitch * 0.6, -0.5, 0.5);
  }

  /** WOBBLE-010（P0-1）：压制状态下的散布倍率（刚被压制最强，快恢复时渐弱） */
  suppressSpreadK(): number {
    const ps = this.playerState;
    if (ps.suppressT <= 0) return 1;
    return PLAYER_SUPPRESS_SPREAD * (0.72 + 0.28 * clamp01(ps.suppressT / PLAYER_SUPPRESS_TIME));
  }

  /** 手雷初速随按住时长从 12.6 → 18.0 m/s，抬升 5.6 → 6.8 m/s（预览与实际投掷共用同一组参数） */
  private nadeParams(holdT: number): { speed: number; lift: number } {
    const k = clamp01(holdT / 1.3);
    return { speed: lerp(12.6, 18.0, k), lift: lerp(5.6, 6.8, k) };
  }

  private nadeOrigin(dir: THREE.Vector3): THREE.Vector3 {
    const ps = this.playerState;
    const p = this.player;
    return new THREE.Vector3(p.pos.x, p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt - 0.08, p.pos.z).addScaledVector(dir, 0.5);
  }

  /** 模拟手雷抛物线，返回落点；可顺便写入预览点 */
  private simulateNade(origin: THREE.Vector3, dir: THREE.Vector3, holdT: number, out?: THREE.Vector3[]): { land: THREE.Vector3; blocked: boolean } {
    const { speed, lift } = this.nadeParams(holdT);
    const pos = origin.clone();
    const vel = new THREE.Vector3(dir.x * speed, dir.y * speed + lift, dir.z * speed);
    const dt = 0.055;
    let blocked = false;
    for (let i = 0; i < 128; i++) {
      vel.y -= 20 * dt;
      const nx = pos.x + vel.x * dt;
      const ny = pos.y + vel.y * dt;
      const nz = pos.z + vel.z * dt;
      // 撞世界（掩体/地形）：停下作为落点
      const seg = _v2.set(nx - pos.x, ny - pos.y, nz - pos.z);
      const len = seg.length();
      let hitT = -1;
      if (!MAP.inBounds(nx, nz, 0.4)) {
        const c = MAP.clampToPoly(nx, nz, 0.8);
        const gy = MAP.groundHeight(c.x, c.z);
        return { land: new THREE.Vector3(c.x, gy, c.z), blocked };
      }
      const gy = MAP.groundHeight(nx, nz);
      if (ny <= gy + 0.18) {
        if (out) out.push(new THREE.Vector3(nx, gy + 0.18, nz));
        return { land: new THREE.Vector3(nx, gy, nz), blocked };
      }
      if (len > 1e-4) {
        seg.multiplyScalar(1 / len);
        const wh = this.world.raycast(pos, seg, len);
        if (wh) {
          hitT = wh.t;
          blocked = true;
          const hx = pos.x + seg.x * hitT;
          const hy = pos.y + seg.y * hitT;
          const hz = pos.z + seg.z * hitT;
          return { land: new THREE.Vector3(hx, Math.max(MAP.groundHeight(hx, hz), hy - 0.1), hz), blocked };
        }
      }
      pos.set(nx, ny, nz);
      if (out && i % 3 === 0) out.push(pos.clone());
    }
    return { land: new THREE.Vector3(pos.x, MAP.groundHeight(pos.x, pos.z), pos.z), blocked };
  }

  private updateNadePreview(dir: THREE.Vector3, holdT: number): void {
    const origin = this.nadeOrigin(dir);
    const pts: THREE.Vector3[] = [];
    const res = this.simulateNade(origin, dir, holdT, pts);
    this.nadePreviewOn = true;
    this.nadeLandPos.copy(res.land);
    this.nadeLandValid = true;
    for (let i = 0; i < this.nadeDots.length; i++) {
      const m = this.nadeDots[i];
      const pt = pts[i];
      if (pt) {
        m.visible = true;
        m.position.copy(pt);
      } else m.visible = false;
    }
    // 落点圈颜色：会炸到己方/自己 → 红；否则绿
    let unsafe = false;
    const p = this.player;
    if (Math.hypot(p.pos.x - res.land.x, p.pos.z - res.land.z) < 4.2) unsafe = true;
    for (const u of this.units) {
      if (!u.alive || u === p) continue;
      const d = Math.hypot(u.pos.x - res.land.x, u.pos.z - res.land.z);
      if (d < 4.4 + (u.team === BLUE ? 1.4 : 0)) {
        if (u.team === BLUE) unsafe = true;
        else if (d < 4.2) unsafe = true;
      }
    }
    (this.nadeRing.material as THREE.MeshBasicMaterial).color.setHex(unsafe ? 0xff4d4d : 0x5cff8a);
    this.nadeRing.visible = true;
    this.nadeRing.position.set(res.land.x, res.land.y + 0.12, res.land.z);
    const pulse = 1 + Math.sin(this.time * 9) * 0.06;
    this.nadeRing.scale.setScalar(pulse);
  }

  private setNadePreview(on: boolean): void {
    if (!on) this.nadePreviewOn = false;
    for (const m of this.nadeDots) m.visible = false;
    this.nadeRing.visible = false;
    this.nadeLandValid = false;
    for (const m of this.nadeWarnRings) m.visible = false;
    this.nadeTickT = 0;
  }

  private throwPlayerGrenade(dir: THREE.Vector3, holdT: number): void {
    const ps = this.playerState;
    const p = this.player;
    if (ps.grenades <= 0 || ps.grenadeCooldown > 0) return;
    const origin = this.nadeOrigin(dir);
    const { speed, lift } = this.nadeParams(holdT);
    const ok = this.grenades.lob(origin, dir.x * speed, dir.y * speed + lift, dir.z * speed, BLUE, true, p.id);
    if (ok) {
      ps.grenades--;
      ps.grenadeCooldown = 0.9;
      p.recoil = 0.7;
      this.sfx.throwWhoosh();
    }
  }

  /** 场上所有活跃手雷（小地图 / 预警 / AI 躲雷共用） */
  grenadeMarkers(): { x: number; z: number; team: Team; fuse: number; ownerIsPlayer: boolean }[] {
    const out: { x: number; z: number; team: Team; fuse: number; ownerIsPlayer: boolean }[] = [];
    for (const g of this.grenades.pool) {
      if (!g.active) continue;
      out.push({ x: g.pos.x, z: g.pos.z, team: g.team, fuse: g.fuse, ownerIsPlayer: g.ownerIsPlayer });
    }
    return out;
  }

  /** 敌方 AI 扔雷回调：按目标点解算抛物线（固定 1.65s 引信 + 适当高抛过掩体） */
  private aiThrowGrenade(unit: Unit, tx: number, tz: number): boolean {
    const dx = tx - unit.pos.x;
    const dz = tz - unit.pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 4 || dist > 30) return false;
    const ox = unit.pos.x + (dx / dist) * 0.45;
    const oz = unit.pos.z + (dz / dist) * 0.45;
    const oy = unit.pos.y + 1.55;
    // 按飞行时间反解抛物线（飞行 0.55~1.30s，落地后留 ~0.35s 以上反应时间）
    const fuse = 1.65;
    const ty = MAP.groundHeight(tx, tz) + 0.25;
    let T = clamp(dist / 13.5, 0.55, 1.28);
    for (let i = 0; i < 3; i++) {
      const vx = dx / T;
      const vz = dz / T;
      const vy = (ty - oy + 0.5 * 20 * T * T) / T;
      // 校验最高点不会越过 32m、水平速度不太离谱
      if (vy > 16) {
        T = Math.min(1.3, T + 0.15);
        continue;
      }
      const ok = this.grenades.lob(_v1.set(ox, oy, oz), vx, vy, vz, unit.team, false, unit.id, fuse);
      if (!ok) return false;
      unit.ai!.grenades = Math.max(0, (unit.ai!.grenades ?? 0) - 1);
      unit.ai!.grenadeCooldown = randRange(14, 22);
      unit.ai!.nadeThrowT = 0.55;
      unit.recoil = 0.7;
      const dCam = this.engine.camera.position.distanceTo(unit.pos);
      if (dCam < 30) this.sfx.throwWhoosh();
      return true;
    }
    return false;
  }

  private switchWeapon(id: WeaponId): void {
    const ps = this.playerState;
    if (ps.weapon === id || ps.switchT > 0 || ps.chuting) return;
    ps.weapon = id;
    ps.reloading = false;
    ps.switchT = 0.38;
    ps.ads = false;
    ps.adsAmt = Math.min(ps.adsAmt, 0.3);
    if (this.player.rig) setRigKind(this.player.rig, id);
    this.sfx.click();
  }

  /** WOBBLE-009：按兵种给持枪模型做体量差异（支援机枪更大、医疗卡宾更短、侦察精确步枪更长） */
  private applyClassRig(rig: Rig, cls: ClassId): void {
    // WOBBLE-029：模型已按兵种/武器分别建模（尺寸各不同），不再靠统一缩放“假装差异”
    rig.weaponRoot.scale.set(1, 1, 1);
    setRigKind(rig, CLASSES[cls].weapon as WeaponKind);
  }

  /** 重置兵种统计（每局开始） */
  private resetClassStats(): void {
    this.classKills = { assault: 0, medic: 0, support: 0, scout: 0, engineer: 0 };
    this.medicHealTotal = 0;
    this.medicHealEvents = 0;
    this.markTotal = 0;
    this.supportSuppressTotal = 0;
    this.medicTickT = 0;
  }

  /** WOBBLE-009：医疗兵光环——8m 内脱战 3s 以上的友军（含医疗兵自己）每 tick 回 3 点生命 */
  private applyMedicAura(tick: number): void {
    for (const m of this.units) {
      if (!m.alive || m.cls !== 'medic') continue;
      for (const u of this.units) {
        if (!u.alive || u.team !== m.team || u.health >= 100) continue;
        const d = Math.hypot(u.pos.x - m.pos.x, u.pos.z - m.pos.z);
        if (d > 8.0) continue;
        const quiet = this.time - u.lastDamageTime;
        if (u === m ? quiet < 4.0 : quiet < 3.0) continue;
        const before = u.health;
        u.health = Math.min(100, u.health + 3 * tick / 0.5);
        const healed = u.health - before;
        if (healed > 0) {
          this.medicHealTotal += healed;
          if (u !== m) this.medicHealEvents = this.medicHealEvents + 1;
        }
      }
    }
  }

  private startReload(): void {
    const ps = this.playerState;
    const wdef = WEAPONS[ps.weapon];
    if (ps.reloading || ps.chuting || ps.switchT > 0) return;
    if (ps.ammo[ps.weapon] >= wdef.magSize) return;
    ps.reloading = true;
    ps.reloadWeapon = ps.weapon;
    ps.reloadTotal = wdef.reloadTime;
    ps.reloadT = wdef.reloadTime;
    ps.ads = false;
    this.sfx.reload(wdef.reloadTime);
  }

  private playerFire(wdef: WeaponDef): void {
    const ps = this.playerState;
    const p = this.player;
    // WOBBLE-017：RPG 火箭筒——不打 hitscan，发射一枚真实飞行的火箭弹（RocketManager → 命中 explode）
    if (wdef.id === 'rpg') {
      if (this.rockets.activeCount() >= 6) { this.hud.showToast('火箭筒还在冷却', 0.9); return; }
      const eye = new THREE.Vector3(p.pos.x, p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt, p.pos.z);
      const lookDir = this.getLookDir(new THREE.Vector3());
      let dir = lookDir.clone();
      if (ps.view === 'tps') {
        this.computeAimPointTPS(this.aimPoint, 30);
        this.aimPointValid = true;
        const d2 = new THREE.Vector3().subVectors(this.aimPoint, eye);
        if (d2.lengthSq() > 1e-4) { dir = d2.normalize(); } else { dir = lookDir.clone(); }
      } else this.aimPointValid = false;
      // 微小散布：腰射略飘，开镜基本指哪打哪
      const sp = lerp(0.012, 0.003, ps.adsAmt) * (ps.crouch ? 0.7 : 1);
      dir.x += randRange(-1, 1) * sp; dir.y += randRange(-1, 1) * sp; dir.z += randRange(-1, 1) * sp;
      dir.normalize();
      const rightX = Math.cos(ps.yaw);
      const rightZ = -Math.sin(ps.yaw);
      const muzzle = new THREE.Vector3(eye.x + rightX * 0.24 + dir.x * 0.6, eye.y - 0.14 + dir.y * 0.6, eye.z + rightZ * 0.24 + dir.z * 0.6);
      if (!this.rockets.spawn(muzzle, dir, BLUE, true, p.id)) { this.hud.showToast('火箭筒还在冷却', 0.9); return; }
      ps.ammo.rpg--;
      ps.cooldown.rpg = wdef.fireInterval;
      p.lastShotTime = this.time;
      p.recoil = 1.3;
      p.flashTimer = 0.07;
      ps.startle = Math.max(ps.startle, 0.2);
      ps.recoilKick = 1.7;
      ps.shake = Math.min(1, ps.shake + 0.26);
      this.sfx.rocketLaunch();
      this.effects.spawnBurst(muzzle.clone(), 0xcfc8bc, 9, 4.0, 0.1, 0.5, 13);
      this.effects.spawnBurst(muzzle.clone().addScaledVector(dir, 0.5), 0xffb347, 5, 5.5, 0.07, 0.22, 8);
      // 后坐力：镜头明显上跳并留一部分自动回弹
      const rp = 0.045 * randRange(0.8, 1.2) * lerp(1.15, 0.7, ps.adsAmt);
      ps.pitch = clamp(ps.pitch + rp, -1.45, 1.42);
      ps.recoilDebtPitch = Math.min(0.16, ps.recoilDebtPitch + rp * RECOIL_RECOVER);
      // 枪声警觉（和步枪一致：26m 内红兵 55% 警觉）
      for (const u of this.units) {
        if (!u.ai || !u.alive || u.team === p.team) continue;
        const dd = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
        if (dd < 30 && gameRandom() < 0.7) alertAI(u, p.id, 0.5, 1.8);
      }
      return;
    }
    ps.ammo[wdef.id]--;
    ps.cooldown[wdef.id] = wdef.fireInterval;
    p.lastShotTime = this.time;
    p.recoil = 1;
    p.flashTimer = 0.05;
    ps.startle = Math.max(ps.startle, 0.12);
    ps.recoilKick = 1;
    ps.shake = Math.min(1, ps.shake + (wdef.id === 'pistol' ? 0.14 : 0.07));
    this.sfx.shoot(wdef.sfx);

    const eye = _v1.set(p.pos.x, p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt, p.pos.z);
    const origin = eye.clone();
    const lookDir = this.getLookDir(new THREE.Vector3());
    const hSpeed = Math.hypot(p.vel.x, p.vel.z);
    // 腰射 vs 开镜（战地式分层）：腰射基础散布大 + 移动/腾空惩罚重；开镜收紧散布、惩罚更小，但移速慢、开镜有 0.2s 延迟；蹲姿再收紧 38%
    const adsK = ps.adsAmt;
    const spread =
      (lerp(wdef.spreadHip, wdef.spreadAds, adsK) +
        hSpeed * lerp(0.006, 0.0025, adsK) +
        (p.grounded ? 0 : lerp(0.035, 0.02, adsK)) +
        (ps.sprinting ? 0.012 : 0)) *
      (ps.crouch ? 0.62 : 1) *
      this.suppressSpreadK();
    // TPS 准星视差修复：先用屏幕中心相机射线求出 aimPoint，再从头部朝 aimPoint 发射 Hitscan
    let baseDir: THREE.Vector3;
    if (ps.view === 'tps') {
      this.computeAimPointTPS(this.aimPoint);
      this.aimPointValid = true;
      baseDir = new THREE.Vector3().subVectors(this.aimPoint, origin);
      if (baseDir.lengthSq() < 1e-4) baseDir.copy(lookDir);
      baseDir.normalize();
    } else {
      baseDir = lookDir.clone();
      this.aimPointValid = false;
    }
    const dir = this.applySpread(baseDir, spread);

    // 枪口（曳光起点）
    const muzzle = new THREE.Vector3();
    const rightX = Math.cos(ps.yaw);
    const rightZ = -Math.sin(ps.yaw);
    if (ps.view === 'tps' && p.rig) {
      p.rig.root.updateMatrixWorld(true);
      p.rig.muzzle.getWorldPosition(muzzle);
    } else {
      muzzle.set(eye.x + rightX * 0.22 + dir.x * 0.75, eye.y - 0.16 + dir.y * 0.75, eye.z + rightZ * 0.22 + dir.z * 0.75);
    }
    this.fireHitscan(p, origin, dir, wdef.damage, wdef.headMult, wdef.range, wdef.tracerColor, wdef.tracerSpeed, true, muzzle, {
      start: wdef.falloffStart,
      end: wdef.falloffEnd,
      min: wdef.falloffMin,
    });

    // 后坐力（在本次射线之后生效）：腰射 ×1.2 上跳更野，开镜 ×0.45 明显更好压；记录其中一部分作为自动回弹量
    const rk = lerp(1.2, 0.45, adsK) * (ps.crouch ? 0.85 : 1) * (ps.suppressT > 0 ? PLAYER_SUPPRESS_RECOIL : 1);
    const rp = wdef.recoil * rk * randRange(0.75, 1.2);
    const ry = randRange(-1, 1) * wdef.recoil * 0.35 * rk;
    ps.pitch = clamp(ps.pitch + rp, -1.45, 1.42);
    ps.yaw += ry;
    ps.recoilDebtPitch = Math.min(0.14, ps.recoilDebtPitch + rp * RECOIL_RECOVER);
    ps.recoilDebtYaw = clamp(ps.recoilDebtYaw + ry * RECOIL_RECOVER * 0.7, -0.1, 0.1);
    // 枪声警觉：26m 内的红兵听到玩家开火有 55% 概率警觉（转向枪声方向/戒备），逼玩家打一枪换一个位置
    for (const u of this.units) {
      if (!u.ai || !u.alive || u.team === p.team) continue;
      const dd = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
      if (dd < 26 && gameRandom() < 0.55) alertAI(u, p.id, 0.5, 1.8);
    }
  }

  /** TPS：用屏幕中心相机射线求出准星目标点 aimPoint（消除右肩相机与眼睛射线的视差） */
  private computeAimPointTPS(out: THREE.Vector3, extraRange = 10): void {
    const ps = this.playerState;
    const p = this.player;
    const lookDir = this.getLookDir(_v4);
    const camPos = this.engine.camera.position;
    const maxD = WEAPONS[ps.weapon].range + extraRange;
    const wh = this.world.raycast(camPos, lookDir, maxD);
    const wt = wh ? wh.t : maxD;
    const sh = this.raycastSoldiers(camPos, lookDir, wt, p.team);
    const aimD = sh ? sh.t : wt;
    out.copy(camPos).addScaledVector(lookDir, aimD);
  }

  /** Q 键标点：准星（FPS 用眼睛射线 / TPS 用相机中心射线）指到敌方士兵 → 标记 6 秒 */
  private doSpot(): void {
    const ps = this.playerState;
    const p = this.player;
    ps.spotCooldown = SPOT_COOLDOWN;
    const look = this.getLookDir(new THREE.Vector3());
    let origin: THREE.Vector3;
    let maxD: number;
    if (ps.view === 'tps') {
      origin = this.engine.camera.position.clone();
      maxD = SPOT_RANGE + 10;
    } else {
      origin = new THREE.Vector3(p.pos.x, p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt, p.pos.z);
      maxD = SPOT_RANGE;
    }
    const wh = this.world.raycast(origin, look, maxD);
    const wt = wh ? wh.t : maxD;
    const hit = this.raycastSoldiers(origin, look, wt, p.team);
    if (!hit) {
      this.sfx.click();
      this.hud.showToast('准星没瞄到敌方士兵（Q 标点）', 1.1);
      return;
    }
    const target = hit.unit;
    target.spotT = SPOT_TIME;
    this.sfx.spot();
    this.addScore(SCORE_SPOT, `标记敌人 ${target.name}`, 'spot');
    this.hud.showToast(`已标记 ${target.name} · 6 秒全军可见`, 1.7);
    this.hud.feed(`<span class="blue">你</span> 标记了 <span class="red">${target.name}</span>`);
  }

  /** 加分并弹出得分连跳条目 */
  private addScore(pts: number, text: string, kind: 'kill' | 'head' | 'capture' | 'spot' | 'revive' | 'beacon' | 'destroy' | 'repair'): void {
    this.score += pts;
    this.scoreByKind[kind] = (this.scoreByKind[kind] ?? 0) + pts;
    this.hud.scorePop(`+${pts}`, text, kind);
  }

  private raycastSoldiers(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number, shooterTeam: Team): { unit: Unit; t: number; head: boolean } | null {
    let best: { unit: Unit; t: number; head: boolean } | null = null;
    let bestT = maxT;
    for (const u of this.units) {
      if (!u.alive || u.team === shooterTeam) continue;
      // R2.1：命中盒与掩体评价共用 BODY_REF 头部/躯干高度（保留不同部位高度差）
      const pose = u.crouched ? 'crouch' : 'stand';
      const headY = u.pos.y + BODY_REF.head[pose];
      const t1 = raySphere(origin, dir, u.pos.x, headY, u.pos.z, 0.33);
      if (t1 !== null && t1 < bestT) {
        bestT = t1;
        best = { unit: u, t: t1, head: true };
      }
      const bodyTop = u.pos.y + BODY_REF.torsoTop[pose];
      const t2 = rayCylinder(origin, dir, u.pos.x, u.pos.z, 0.4, u.pos.y + 0.25, bodyTop);
      if (t2 !== null && t2 < bestT) {
        bestT = t2;
        best = { unit: u, t: t2, head: false };
      }
    }
    return best;
  }

  private fireHitscan(
    shooter: Unit,
    origin: THREE.Vector3,
    dir: THREE.Vector3,
    damage: number,
    headMult: number,
    range: number,
    color: number,
    tracerSpeed: number,
    byPlayer: boolean,
    muzzle?: THREE.Vector3,
    falloff?: { start: number; end: number; min: number },
  ): void {
    const worldHit = this.world.raycast(origin, dir, range);
    const worldT = worldHit ? worldHit.t : range;
    // WOBBLE-016：可破坏掩体命中（其碰撞体本来就在 world.colliders 里，世界射线已经停在它表面）
    const dHit = this.raycastDestructibles(origin, dir, worldT + 0.03);
    const sHit = this.raycastSoldiers(origin, dir, worldT, shooter.team);
    // WOBBLE-012：敌方重生信标可被子弹打掉（子弹先撞信标就不再打到后面的人）
    const bHit = this.raycastBeacons(origin, dir, Math.min(worldT, sHit ? sHit.t : worldT), shooter.team);
    // WOBBLE-015：敌方载具也会吃子弹（普通步枪伤害 × 载具 bulletK：吉普 0.42 / 坦克 0.18）
    const vHit = this.raycastVehicles(origin, dir, Math.min(worldT, sHit ? sHit.t : worldT, bHit ? bHit.t : worldT), shooter.team);
    let end: THREE.Vector3;
    if (dHit) {
      // WOBBLE-016：子弹打在可破坏掩体上——木箱几枪碎，沙袋只蹭掉一点渣（主要靠爆炸）
      const d = dHit.d;
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, dHit.t);
      const dustCol = d.kind === 'crate' ? 0xc9a26b : 0xd6cbb0;
      if (this.effects.visualChance(0.85)) this.effects.spawnBurst(end, dustCol, 4, 4.4, 0.09, 0.34, 11);
      if (byPlayer) this.hud.hitMarker(false);
      const k = byPlayer ? 1 : 0.85;
      this.damageDestructible(d, damage * k * (d.kind === 'crate' ? 0.9 : 0.30), shooter.team, byPlayer);
    } else if (vHit) {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, vHit.t);
      this.effects.spawnBurst(end, 0xffd27a, 4, 5.0, 0.09, 0.3, 11);
      if (byPlayer) { this.hud.hitMarker(false); this.sfx.hit(false); }
      const k = VEHICLE_SPECS[vHit.v.kind].bulletK;
      this.damageVehicle(vHit.v, damage * k * (byPlayer ? 1 : 0.75), shooter, 'gun');
    } else if (bHit) {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, bHit.t);
      this.effects.spawnBurst(end, bHit.beacon.teamColor, 5, 5.0, 0.09, 0.34, 11);
      if (byPlayer) this.hud.hitMarker(false);
      this.damageBeacon(bHit.beacon, damage, shooter.team, byPlayer);
    } else if (sHit) {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, sHit.t);
      let dmg = damage * (sHit.head ? headMult : 1);
      if (falloff) {
        // 玩家武器伤害随距离衰减：近距离满伤，远距离即使腰射蹭中也打不痛 → 远距离必须开镜
        const k = clamp01((sHit.t - falloff.start) / (falloff.end - falloff.start));
        dmg *= lerp(1, falloff.min, k);
      }
      this.effects.spawnBurst(end, sHit.head ? 0xffd23f : 0xffffff, 3, 4.2, 0.075, 0.32, 10);
      if (byPlayer) {
        this.hud.hitMarker(sHit.head);
        this.sfx.hit(sHit.head);
      }
      this.damageUnit(sHit.unit, dmg, shooter, { headshot: sHit.head, dir, impulse: 6.4 });
      // WOBBLE-009：侦察兵（玩家或 AI）命中即标记 4 秒（小地图与队友可见；比 Q 标点 6 秒短，刷新取大）
      if (shooter.cls === 'scout' && sHit.unit.alive && sHit.unit.spotT < 4) {
        sHit.unit.spotT = 4;
        this.markTotal++;
      }
      // WOBBLE-004A：真实命中日志（供侧翼有效侧击/同一目标时间戳证据；玩家开枪同样记录）
      if (sHit.unit.ai && this.aiCtx.combatLog && this.aiCtx.combatLog.length < 16000) {
        this.aiCtx.combatLog.push({
          t: Math.round(this.time * 10) / 10, kind: 'hit', shooterId: shooter.id, targetId: sHit.unit.id,
          byPlayer, shooterTeam: shooter.team, targetTeam: sHit.unit.team,
          dmg: Math.round(dmg * 10) / 10, targetHp: Math.round(sHit.unit.health), targetAlive: sHit.unit.alive,
          targetCrouched: sHit.unit.crouched, shooterX: Math.round(shooter.pos.x * 10) / 10, shooterZ: Math.round(shooter.pos.z * 10) / 10,
          targetX: Math.round(sHit.unit.pos.x * 10) / 10, targetZ: Math.round(sHit.unit.pos.z * 10) / 10,
          dist: Math.round(sHit.t * 10) / 10,
        });
      }
    } else if (worldHit) {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, worldHit.t);
      if (this.effects.visualChance(0.7)) this.effects.spawnBurst(end, 0xd8d0bd, 2, 2.6, 0.07, 0.28, 9);
    } else {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, range);
    }
    const start = muzzle ?? origin;
    this.effects.spawnTracer(start, end, color, tracerSpeed, byPlayer ? 0.085 : 0.07);
    // WOBBLE-004：子弹从敌人身侧掠过（近失弹）→ 只触发压制/找掩体反应，不直接赋予敌人精确位置。
    this.applyNearMiss(origin, dir, vHit ? vHit.t : bHit ? bHit.t : sHit ? sHit.t : worldHit ? worldHit.t : range, shooter, sHit?.unit ?? null);
  }

  /** WOBBLE-016：子弹对可破坏掩体的射线检测（返回最近命中的掩体与距离） */
  private raycastDestructibles(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number): { d: DestructibleDef; t: number } | null {
    const list = this.destructibleList;
    if (!list.length) return null;
    let best: DestructibleDef | null = null;
    let bestT = maxT;
    for (const d of list) {
      if (d.destroyed || d.hp <= 0) continue;
      for (const c of d.colliders) {
        const h = rayCollider(origin, dir, c, bestT);
        if (h && h.t < bestT) { bestT = h.t; best = d; }
      }
    }
    return best ? { d: best, t: bestT } : null;
  }

  /** WOBBLE-016：可破坏掩体受伤；血量归零 → 移除碰撞/掩体点、压扁成残骸、播报与计分 */
  damageDestructible(d: DestructibleDef, dmg: number, team: Team, byPlayer: boolean): void {
    if (d.destroyed || dmg <= 0) return;
    d.hp -= dmg;
    if (d.hp > 0) return;
    // 注意：先交给地形层销毁（它内部会置 destroyed=true 并移除碰撞/掩体点/压扁模型），再置标志兜底
    const w = this.world as { destroyDestructible?: (x: DestructibleDef) => void };
    if (w.destroyDestructible) w.destroyDestructible(d); else d.destroyed = true;
    this.destructiblesDestroyed++;
    const pos = new THREE.Vector3(d.x, d.cy, d.z);
    this.effects.spawnBurst(pos, d.kind === 'crate' ? 0xb98f5c : 0xd9cfb6, 16, 6.0, 0.16, 0.6, 15);
    const label = d.kind === 'crate' ? '木箱掩体' : '沙袋掩体';
    if (byPlayer) {
      this.destructiblesDestroyedByPlayer++;
      this.addScore(20, `摧毁${label}`, 'destroy');
      this.hud.feed(`<span class="blue">你</span> 摧毁了一处${label}`);
    } else if (team === BLUE) {
      this.hud.feed(`<span class="blue">我方</span> 摧毁了一处${label}`);
    } else {
      this.hud.feed(`<span class="red">敌方</span> 摧毁了一处${label}`);
    }
  }

  /** WOBBLE-016：爆炸范围内的可破坏掩体统一结算（木箱 ×1.9、沙袋 ×1.05） */
  damageDestructiblesAt(x: number, y: number, z: number, radius: number, maxDmg: number, team: Team, byPlayer: boolean): void {
    for (const d of this.destructibleList) {
      if (d.destroyed) continue;
      const dist = Math.hypot(d.x - x, d.cy - y, d.z - z);
      const rr = radius + 0.6;
      if (dist > rr) continue;
      const dmg = maxDmg * Math.pow(clamp01(1 - dist / rr), 0.9) * (d.kind === 'crate' ? 1.9 : 1.05);
      if (dmg >= 6) this.damageDestructible(d, dmg, team, byPlayer);
    }
  }

  /** WOBBLE-012：子弹/爆炸对敌方信标的射线检测（球心离地 0.95m，半径 BEACON_HIT_R） */
  private raycastBeacons(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number, shooterTeam: Team): { beacon: Beacon; t: number } | null {
    if (!this.beacons.length) return null;
    let best: Beacon | null = null;
    let bestT = maxT;
    for (const b of this.beacons) {
      if (b.team === shooterTeam || b.hp <= 0) continue;
      const t = raySphere(origin, dir, b.x, b.y + 1.25, b.z, BEACON_HIT_R);
      if (t !== null && t > 0 && t < bestT) { bestT = t; best = b; }
    }
    return best ? { beacon: best, t: bestT } : null;
  }

  /** WOBBLE-012：信标受伤；血量归零即摧毁（播报 + 统计） */
  damageBeacon(b: Beacon, dmg: number, shooterTeam: Team, byPlayer: boolean): void {
    if (b.hp <= 0 || b.team === shooterTeam) return;
    b.hp -= dmg;
    if (b.hp > 0) return;
    const wasEnemy = b.team === RED;
    if (byPlayer && wasEnemy) {
      this.enemyBeaconsDestroyed++;
      this.addScore(SCORE_BEACON_DESTROY, `摧毁敌方重生信标 ${b.ownerName}`, 'beacon');
      this.hud.showToast(`💥 摧毁了 ${b.ownerName} 的敌方重生信标！`, 1.8);
      this.hud.feed(`<span class="blue">你</span> 摧毁了 <span class="red">${b.ownerName}</span> 的重生信标`);
    } else if (b.team === BLUE) {
      this.hud.showToast('⚠ 我方重生信标已被摧毁！', 2.0);
      this.hud.feed(`<span class="red">敌方</span> 摧毁了 <span class="blue">${b.ownerName}</span> 的重生信标`);
    } else if (shooterTeam === BLUE) {
      this.hud.feed(`<span class="blue">我方</span> 摧毁了 <span class="red">${b.ownerName}</span> 的重生信标`);
    }
    this.removeBeacon(b);
    this.beaconDestroyed++;
  }

  /** 从场景移除信标（不播报） */
  private removeBeacon(b: Beacon): void {
    const i = this.beacons.indexOf(b);
    if (i >= 0) this.beacons.splice(i, 1);
    b.mesh.parent?.remove(b.mesh);
    // 部署界面正选着信标槽位 → 该信标没了，选择失效
    if (this.deploySelection >= this.beaconDeployBase()) this.deploySelection = -1;
  }

  clearBeacons(): void {
    for (const b of [...this.beacons]) this.removeBeacon(b);
    this.beacons.length = 0;
  }

  private ensureBeaconFx(): void {
    if (this.beaconFx) return;
    this.beaconFx = {
      baseGeo: new THREE.BoxGeometry(0.56, 0.16, 0.56),
      mastGeo: new THREE.CylinderGeometry(0.036, 0.05, 1.8, 6),
      headGeo: new THREE.BoxGeometry(0.36, 0.32, 0.36),
      ringGeo: new THREE.RingGeometry(0.8, 1.0, 28),
      baseMat: new THREE.MeshLambertMaterial({ color: 0x37424e }),
      mastMat: new THREE.MeshLambertMaterial({ color: 0xa4b1bf }),
      headMats: {
        [BLUE]: new THREE.MeshLambertMaterial({ color: 0x174c5e, emissive: 0x35e0ff, emissiveIntensity: 0.95 }),
        [RED]: new THREE.MeshLambertMaterial({ color: 0x5e3014, emissive: 0xff8a3a, emissiveIntensity: 0.95 }),
      },
      ringMats: {
        [BLUE]: new THREE.MeshBasicMaterial({ color: 0x35e0ff, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
        [RED]: new THREE.MeshBasicMaterial({ color: 0xff8a3a, transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false }),
      },
    };
  }

  /** WOBBLE-012：放置重生信标（同一小队只保留 1 个，旧的自动回收；每队上限 BEACON_MAX_PER_TEAM） */
  placeBeacon(team: Team, x: number, z: number, ownerId: number, squadId: number, ownerName: string, y?: number): Beacon {
    this.ensureBeaconFx();
    const fx = this.beaconFx!;
    // 同小队旧信标移除（换位置重放）
    for (const old of this.beacons.filter((b) => b.team === team && b.squadId === squadId)) this.removeBeacon(old);
    // 每队上限：移除剩余时间最短的
    const mine = this.beacons.filter((b) => b.team === team);
    if (mine.length >= BEACON_MAX_PER_TEAM) {
      mine.sort((a, b) => a.t - b.t);
      this.removeBeacon(mine[0]);
    }
    const gy = y !== undefined ? y : this.world.ground(x, z);
    const teamColor = team === BLUE ? 0x35e0ff : 0xff8a3a;
    const mesh = new THREE.Group();
    mesh.position.set(x, gy, z);
    const base = new THREE.Mesh(fx.baseGeo, fx.baseMat);
    base.position.y = 0.08;
    mesh.add(base);
    const mast = new THREE.Mesh(fx.mastGeo, fx.mastMat);
    mast.position.y = 1.05;
    mesh.add(mast);
    const head = new THREE.Mesh(fx.headGeo, fx.headMats[team]);
    head.position.y = 2.0;
    mesh.add(head);
    const ring = new THREE.Mesh(fx.ringGeo, fx.ringMats[team]);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.12;
    mesh.add(ring);
    this.engine.scene.add(mesh);
    const b: Beacon = {
      id: this.nextBeaconId++, team, squadId, ownerId, ownerName,
      x, y: gy, z, t: BEACON_LIFETIME, hp: BEACON_HP, mesh, head, ring, teamColor,
    };
    this.beacons.push(b);
    this.beaconsPlaced++;
    if (this.units[ownerId]?.isPlayer) this.playerBeaconsPlaced++;
    if (this.inPlayerSquad(this.units[ownerId])) this.addSquadXp(SQUAD_XP_BEACON, '架设信标');
    return b;
  }

  /** WOBBLE-012：玩家（侦察兵）放置自己的重生信标 */
  tryPlaceBeacon(): boolean {
    const p = this.player;
    const ps = this.playerState;
    if (!p.alive) return false;
    if (this.playerClass !== 'scout') {
      this.hud.showToast('只有侦察兵携带重生信标', 1.3);
      return false;
    }
    if (ps.beaconCooldown > 0) {
      this.hud.showToast(`重生信标冷却中 ${ps.beaconCooldown.toFixed(1)}s`, 1.2);
      return false;
    }
    // 放在身前 0.9m（前方被挡则放在脚边）
    let bx = p.pos.x - Math.sin(ps.yaw) * 0.9;
    let bz = p.pos.z - Math.cos(ps.yaw) * 0.9;
    const h1 = this.world.ground(bx, bz);
    if (Math.abs(h1 - p.pos.y) > 1.6) { bx = p.pos.x; bz = p.pos.z; }
    const b = this.placeBeacon(BLUE, bx, bz, p.id, this.playerSquadId, '你', this.world.ground(bx, bz));
    ps.beaconCooldown = BEACON_COOLDOWN;
    this.addScore(SCORE_BEACON, '部署重生信标', 'beacon');
    this.hud.showToast(`📡 重生信标已部署 · 小队可在此重生（${Math.round(BEACON_LIFETIME)} 秒 · 可被摧毁）`, 2.3);
    this.hud.feed(`<span class="blue">你</span> 部署了重生信标（${b.x.toFixed(0)}, ${b.z.toFixed(0)}）`);
    return true;
  }

  /** WOBBLE-012：每帧更新信标寿命/呼吸灯 + AI 侦察兵自动放信标 */
  updateBeacons(dt: number): void {
    for (const b of [...this.beacons]) {
      b.t -= dt;
      if (b.t <= 0) {
        if (b.team === BLUE) {
          this.hud.feed(`<span class="blue">${b.ownerName}</span> 的重生信标已失效`);
          if (b.ownerId === this.player.id) this.hud.showToast('⏱ 你的重生信标已失效', 1.5);
        }
        this.removeBeacon(b);
        continue;
      }
      const ph = this.time * 5.2 + b.id;
      const s = 1 + 0.16 * Math.sin(ph);
      b.head.scale.set(s, s, s);
      const rs = 1 + 0.1 * Math.sin(ph * 0.8);
      b.ring.scale.set(rs, rs, 1);
      (b.ring.material as THREE.MeshBasicMaterial).opacity = 0.38 + 0.22 * Math.sin(ph * 0.8);
    }
    // AI 侦察兵：在据点附近站稳后自动架设信标（每小队 1 个）
    this.beaconTickT -= dt;
    if (this.beaconTickT <= 0) {
      this.beaconTickT = 1.6;
      for (const u of this.units) {
        if (!u.alive || u.isPlayer || u.cls !== 'scout' || !u.ai) continue;
        const sqId = u.ai.squadId;
        if (this.beacons.some((b) => b.team === u.team && b.squadId === sqId)) continue;
        if (this.beacons.filter((b) => b.team === u.team).length >= 3) continue;
        if (u.ai.mode !== 'cover' && u.ai.mode !== 'capture') continue;
        let nearPt = false;
        for (const pt of MAP.points) {
          if (Math.hypot(u.pos.x - pt.x, u.pos.z - pt.z) < 30) { nearPt = true; break; }
        }
        if (!nearPt) continue;
        if (visualRandom() > 0.38) continue;
        const bx = u.pos.x + (visualRandom() - 0.5) * 1.6;
        const bz = u.pos.z + (visualRandom() - 0.5) * 1.6;
        if (Math.abs(this.world.ground(bx, bz) - u.pos.y) > 1.2) continue;
        this.placeBeacon(u.team, bx, bz, u.id, sqId, u.name, this.world.ground(bx, bz));
        if (u.team === BLUE) this.hud.feed(`<span class="blue">${u.name}</span>（侦察兵）架设了重生信标`);
      }
    }
  }

  /** 近失弹压制：弹道与敌方头胸 AABB 近似球心距离 <1.5m 且未命中本人 → 通知其被压制（不给他锁定射手） */
  private applyNearMiss(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number, shooter: Unit, hitUnit: Unit | null): void {
    // WOBBLE-009：支援兵轻机枪的子弹掠过即重压制（半径 2.3m / 压制值 1.35），其余兵种保持 1.55m / 0.9
    const isSup = shooter.cls === 'support';
    const nearR = isSup ? 2.3 : 1.55;
    let alerted = 0;
    for (const u of this.units) {
      if (!u.alive || !u.ai || u === shooter || u === hitUnit || u.team === shooter.team) continue;
      if (u.spawnProtect > 0) continue;
      const cy = u.pos.y + BODY_REF.chest[u.crouched ? 'crouch' : 'stand'];
      const vx = u.pos.x - origin.x, vy = cy - origin.y, vz = u.pos.z - origin.z;
      const proj = vx * dir.x + vy * dir.y + vz * dir.z;
      if (proj < 2.4 || proj > maxT - 0.35) continue;
      const t = Math.max(2.4, Math.min(maxT - 0.35, proj));
      const px = origin.x + dir.x * t, py = origin.y + dir.y * t, pz = origin.z + dir.z * t;
      const d = Math.hypot(px - u.pos.x, py - cy, pz - u.pos.z);
      if (d < nearR) {
        const modeBefore = u.ai!.mode;
        const wasSuppressed = u.ai!.suppressT > 0.2;
        const crouchedBefore = u.crouched;
        suppressAI(u, shooter.pos.x, shooter.pos.z, isSup ? 1.35 : 0.9);
        if (isSup) this.supportSuppressTotal++;
        alerted++;
        if (this.aiCtx.combatLog && this.aiCtx.combatLog.length < 16000) {
          const byPlayer = shooter.isPlayer;
          this.aiCtx.combatLog.push({
            t: Math.round(this.time * 10) / 10, kind: 'suppress', shooterId: shooter.id, targetId: u.id,
            byPlayer, shooterTeam: shooter.team, targetTeam: u.team,
            modeBefore, wasSuppressed, targetCrouched: crouchedBefore,
            shooterX: Math.round(shooter.pos.x * 10) / 10, shooterZ: Math.round(shooter.pos.z * 10) / 10,
            targetX: Math.round(u.pos.x * 10) / 10, targetZ: Math.round(u.pos.z * 10) / 10,
            dist: Math.round(d * 10) / 10,
          });
        }
      }
    }
    if (alerted > 0) this.aiCtx.stats.nearMissAlerts = (this.aiCtx.stats.nearMissAlerts ?? 0) + alerted;
    // WOBBLE-010（P0-1）：玩家也会被压制——敌方子弹（未命中）掠过 2.5m（支援兵 3.2m）内 → 压制状态
    const p = this.player;
    if (p.alive && p !== shooter && p !== hitUnit && p.team !== shooter.team && p.spawnProtect <= 0 && shooter.team !== p.team) {
      const cy = p.pos.y + BODY_REF.chest[p.crouched ? 'crouch' : 'stand'];
      const vx = p.pos.x - origin.x, vy = cy - origin.y, vz = p.pos.z - origin.z;
      const proj = vx * dir.x + vy * dir.y + vz * dir.z;
      if (proj >= 2.4 && proj <= maxT - 0.35) {
        const t = Math.max(2.4, Math.min(maxT - 0.35, proj));
        const px = origin.x + dir.x * t, py = origin.y + dir.y * t, pz = origin.z + dir.z * t;
        const d = Math.hypot(px - p.pos.x, py - cy, pz - p.pos.z);
        const pNear = isSup ? 3.2 : 2.5;
        if (d < pNear) {
          const str = isSup ? 1.35 : 0.9;
          this.playerSuppress(str);
          if (isSup) this.supportSuppressTotal++;
        }
      }
    }
  }

  private panOf(pos: THREE.Vector3): number {
    const cam = this.engine.camera;
    const e = cam.matrixWorld.elements;
    const dx = pos.x - cam.position.x;
    const dz = pos.z - cam.position.z;
    const d = Math.hypot(dx, dz) || 1;
    return clamp((dx * e[0] + dz * e[8]) / d, -0.9, 0.9);
  }

  private aiShoot(unit: Unit, origin: THREE.Vector3, dir: THREE.Vector3): void {
    const color = unit.team === BLUE ? 0xffe27a : ENEMY_TRACER_COLOR;
    const muzzle = new THREE.Vector3().copy(origin).addScaledVector(dir, 0.55);
    if (unit.rig) {
      unit.rig.root.updateMatrixWorld(true);
      unit.rig.muzzle.getWorldPosition(muzzle);
    }
    // WOBBLE-009：AI 按兵种出伤/射程/衰减（支援压制持续、侦察单发重、医疗近距弱、突击基线）
    const cdef = CLASSES[unit.cls] ?? CLASSES.assault;
    this.fireHitscan(unit, origin, dir, cdef.aiDamage, cdef.aiHeadMult, cdef.aiRange, color, 290, false, muzzle, {
      start: cdef.aiFalloff[0],
      end: cdef.aiFalloff[1],
      min: cdef.aiFalloff[2],
    });
    const camPos = this.engine.camera.position;
    const dist = camPos.distanceTo(origin);
    if (dist < 78 && visualRandom() < 0.8) this.sfx.shoot('ai', dist, this.panOf(origin) * 0.85);
  }

  /* ========================================================================
   * 伤害 / 击杀 / 爆炸
   * ====================================================================== */

  private damageUnit(
    unit: Unit,
    amount: number,
    attacker: Unit | null,
    opts: { headshot: boolean; dir?: THREE.Vector3; impulse?: number; launch?: number; cause?: 'gun' | 'explode' },
  ): void {
    if (!unit.alive || this.state === 'result' || this.state === 'menu') return;
    if (unit.spawnProtect > 0) return;
    if (unit.isPlayer && this.godMode) return;
    // WOBBLE-015：坐在载具里的玩家——子弹/爆炸先打在车上（车体吸收；只有当车被摧毁才会丢命）
    if (unit.isPlayer && this.playerVehicleId >= 0) {
      const pv = this.playerVehicle();
      if (pv) {
        this.damageVehicle(pv, amount * (opts.cause === 'explode' ? 0.9 : 0.55), attacker, opts.cause ?? 'gun');
        return;
      }
    }
    unit.health -= amount;
    unit.lastDamageTime = this.time;
    unit.startle = 1;
    // AI 被玩家/敌方打中后立刻警觉（把攻击者设为目标、缩短反应并转向压近）
    if (unit.ai && attacker && attacker !== unit && attacker.alive && attacker.team !== unit.team && this.state === 'playing') {
      alertAI(unit, attacker.id);
      suppressAI(unit, attacker.pos.x, attacker.pos.z, 1.25);
      unit.ai.hurtBy = attacker.id;
      unit.ai.hurtByT = 12;
    }
    if (unit.isPlayer) {
      this.playerState.shake = Math.min(1.3, this.playerState.shake + 0.28);
      this.hud.damageFlash();
      this.sfx.hurt();
      // 受击方向弧：计算伤害来源相对视角朝向的方位角（0 = 正前方，+ 右侧）
      let sx = 0;
      let sz = 0;
      if (attacker && attacker !== unit) {
        sx = attacker.pos.x - unit.pos.x;
        sz = attacker.pos.z - unit.pos.z;
      } else if (opts.dir) {
        sx = -opts.dir.x;
        sz = -opts.dir.z;
      }
      if (Math.abs(sx) + Math.abs(sz) > 1e-4) {
        const yaw = this.playerState.yaw;
        const fx = -Math.sin(yaw);
        const fz = -Math.cos(yaw);
        const rx = Math.cos(yaw);
        const rz = -Math.sin(yaw);
        const ang = Math.atan2(sx * rx + sz * rz, sx * fx + sz * fz);
        this.dmgArcAngle = ang;
        this.dmgArcT = 1.05;
        this.hud.damageDir(ang);
      }
    }
    if (unit.health <= 0) {
      this.killUnit(unit, attacker, opts);
    }
  }

  private killUnit(
    victim: Unit,
    attacker: Unit | null,
    opts: { headshot: boolean; dir?: THREE.Vector3; impulse?: number; launch?: number; cause?: 'gun' | 'explode' },
  ): void {
    if (!victim.alive) return;
    // WOBBLE-010（P0-2）：枪伤 + 附近有己方医疗兵 → 进入“倒地待救”（暂不扣票、不炸飞），7 秒内被救起则不扣票
    let downMedic: Unit | null = null;
    if (opts.cause !== 'explode') {
      // 玩家 12m 内有医疗兵即进入倒地待救；AI 13m 内有医疗兵（医疗兵会真位移跑过去）
      // WOBBLE-029：玩家医疗兵也算“附近可救人”——此前循环直接跳过 m.isPlayer，
      // 导致玩家自己选医疗兵时（附近没有 AI 医疗兵）队友直接阵亡，永远没有可救目标。
      const range = victim.isPlayer ? REVIVE_RANGE + 3 : REVIVE_RANGE + 4;
      const playerRange = 34; // 玩家医疗兵有 7 秒窗口跑过去，给足够距离
      let bd = range;
      for (const m of this.units) {
        if (m === victim || !m.alive || m.team !== victim.team || m.cls !== 'medic' || m.isChuting) continue;
        if (m.isPlayer) {
          if (victim.isPlayer) continue; // 玩家自己倒地时仍只能等 AI 医疗兵来拉
          if (this.isUnitRiding(m.id)) continue;
          const dp = Math.hypot(m.pos.x - victim.pos.x, m.pos.z - victim.pos.z);
          if (dp < playerRange && dp < bd) { bd = dp; downMedic = m; }
          continue;
        }
        if (this.isUnitRiding(m.id)) continue; // WOBBLE-015：坐在载具上的医疗兵救不了人
        if (this.aiDowned.some((d) => d.medicId === m.id)) continue;
        const d = Math.hypot(m.pos.x - victim.pos.x, m.pos.z - victim.pos.z);
        if (d < bd) { bd = d; downMedic = m; }
      }
    }
    const downable = !!downMedic && !victim.isPlayer;
    const playerDownable = !!downMedic && victim.isPlayer;
    victim.alive = false;
    victim.health = 0;
    victim.deaths++;
    victim.isChuting = false;
    victim.crouched = false;
    victim.spotT = 0;
    victim.bubbleT = 0;
    if (attacker && attacker !== victim) attacker.kills++;
    // WOBBLE-013：玩家小队成员击倒 → 小队专精经验
    if (attacker && attacker !== victim && this.inPlayerSquad(attacker)) this.addSquadXp(SQUAD_XP_KILL, '小队击倒');
    // WOBBLE-009：按兵种记击杀，验收用
    if (attacker && attacker !== victim) this.classKills[attacker.cls] = (this.classKills[attacker.cls] ?? 0) + 1;
    // WOBBLE-004：真实阵亡记录只供小队路线伤情记忆 & 近邻队友反应；不把隐蔽敌人暴露给感知/选路。
    this.aiCtx.deathLog?.push({
      t: this.time, team: victim.team, id: victim.id, x: victim.pos.x, z: victim.pos.z,
      killerTeam: attacker && attacker !== victim ? attacker.team : undefined,
      killerX: attacker && attacker !== victim ? attacker.pos.x : undefined,
      killerZ: attacker && attacker !== victim ? attacker.pos.z : undefined,
    });
    if (this.aiCtx.deathLog && this.aiCtx.deathLog.length > 240) this.aiCtx.deathLog.shift();
    notifyCasualty(this.aiCtx, victim, attacker && attacker !== victim ? attacker : null);

    // 击杀掉 1 票（WOBBLE-010：倒地待救中暂不扣票——救起不扣；超时/放弃才扣）
    if (!downable && !playerDownable && !(this.mode === 'rush' && victim.team === this.rushDefender())) this.tickets[victim.team] = Math.max(0, this.tickets[victim.team] - KILL_TICKET_COST);

    const attackerTeamCls = attacker && attacker.team === RED ? 'red' : 'blue';
    const victimTeamCls = victim.team === BLUE ? 'blue' : 'red';

    if (attacker && attacker.isPlayer && !victim.isPlayer) {
      this.hud.killPopup(opts.headshot ? `爆头击倒 ${victim.name}！` : `击倒 ${victim.name}`, opts.headshot);
      this.hud.feed(`<span class="blue">你</span> ${opts.headshot ? '爆头击倒' : '击倒'} <span class="red">${victim.name}</span>`);
      this.sfx.helmetDing(0, 0, opts.headshot);
      // 得分连跳：击倒 +100，爆头额外 +50
      this.addScore(SCORE_KILL, '击倒敌人', 'kill');
      if (opts.headshot) {
        this.playerHeadshots++;
        this.addScore(SCORE_HEAD, '爆头奖励', 'head');
      }
    } else if (victim.isPlayer) {
      this.lastKiller = attacker ? (attacker === victim ? '自己的手雷' : attacker.name) : '战场流弹';
      this.killerId = attacker && attacker !== victim ? attacker.id : -1;
      // WOBBLE-011（P1-2 击杀者名片）：谁 · 什么兵种 · 什么枪 · 多远 · 爆头 / 对方剩多少血
      if (attacker && attacker !== victim) {
        const wdef = WEAPONS[attacker.isPlayer ? this.playerState.weapon : CLASSES[attacker.cls].weapon];
        this.deathCard = {
          killerName: attacker.name,
          killerCls: attacker.cls,
          killerClsName: CLASSES[attacker.cls].name,
          weaponName: opts.cause === 'explode' ? `${wdef.name} / 爆炸` : wdef.name,
          dist: Math.hypot(attacker.pos.x - victim.pos.x, attacker.pos.z - victim.pos.z),
          headshot: !!opts.headshot,
          killerHp: Math.max(0, Math.round(attacker.health)),
          killerAlive: attacker.alive,
          cause: opts.cause ?? 'gun',
        };
      } else {
        this.deathCard = {
          killerName: this.lastKiller, killerCls: null, killerClsName: '',
          weaponName: opts.cause === 'explode' ? '爆炸物' : '流弹', dist: -1, headshot: false, killerHp: 0, killerAlive: false,
          cause: opts.cause ?? 'unknown',
        };
      }
      this.hud.feed(`<span class="${attackerTeamCls}">${this.lastKiller}</span> 击倒 <span class="blue">你</span>`);
    } else if (attacker && visualRandom() < 0.4) {
      this.hud.feed(`<span class="${attackerTeamCls}">${attacker.name}</span> 击倒 <span class="${victimTeamCls}">${victim.name}</span>`);
    }

    // 阵亡弹飞：布娃娃 + 飞头盔（击飞分级：普通 1× / 爆头 1.35× / 爆炸 2.5× 高空翻滚）
    // WOBBLE-010：可救（倒地待救）的单位不弹飞——AI 原地倒下等人拉，玩家的布娃娃不生成（救人后重新拿枪）
    if (!downable && !playerDownable && victim.rig) {
      const rig = victim.rig;
      victim.rig = null;
      rig.root.scale.set(1, 1, 1); // 布娃娃按站姿原尺寸生成
      const isExplode = opts.cause === 'explode';
      const launch = opts.launch ?? (isExplode ? EXPLODE_LAUNCH : opts.headshot ? HEADSHOT_LAUNCH : 1);
      const dir = opts.dir ? _v1.copy(opts.dir).setY(0) : _v1.set(0, 0, 0);
      if (dir.lengthSq() > 1e-6) dir.normalize();
      else dir.set(Math.sin(victim.yaw), 0, Math.cos(victim.yaw)).multiplyScalar(-1);
      const strength = (opts.impulse ?? 6.4) * launch;
      const horiz = Math.min(16, strength * 0.68);
      const vy = Math.min(23, strength * 0.6 + 2.8);
      const vel = new THREE.Vector3(dir.x * horiz, vy, dir.z * horiz);
      const spinK = 1 + (launch - 1) * 0.75;
      const angVel = new THREE.Vector3(visualRange(-5.5, 5.5) * spinK, visualRange(-3.5, 3.5) * spinK, visualRange(-5.5, 5.5) * spinK);
      const rag = spawnRagdoll(this.engine.scene, rig, victim.pos, victim.yaw, vel, angVel, victim.id);
      this.lastLaunch = {
        mode: isExplode ? 'explode' : opts.headshot ? 'head' : 'gun',
        launch,
        vy: Math.round(vy * 10) / 10,
        name: victim.name,
      };
      this.corpses.push(rag);
      while (this.corpses.length > MAX_CORPSES) {
        const old = this.corpses.shift()!;
        recycleRagdoll(old);
        this.releaseRig(old.rig);
        if (this.deathCorpse === old) this.deathCorpse = null;
      }
      if (victim.isPlayer) this.deathCorpse = rag;
    }

    if (victim.isPlayer) {
      // 阵亡 2.5s 喜剧慢镜
      this.deathTimer = 0;
      this.deathOrbit = visualRandom() * Math.PI * 2;
      this.deathCorpse = this.corpses.find((c) => c.ownerId === victim.id) ?? null;
      this.state = 'dead';
      this.timeScale = SLOWMO_SCALE;
      this.playerState.chuting = false;
      this.playerState.sprinting = false;
      this.playerState.crouch = false;
      this.playerState.crouchAmt = 0;
      this.tpsSelfHidden = false;
      this.engine.input.reset();
      this.engine.exitLock();
      if (playerDownable) {
        // WOBBLE-010（P0-2）：倒地待救——医疗兵队友赶来；超时才扣票进部署
        this.playerDownT = REVIVE_WINDOW;
        this.playerDownMedicId = downMedic!.id;
        this.playerDownHoldT = 0;
        this.playerDownDeducted = false;
        this.deathCorpse = null;
        if (victim.rig) { this.releaseRig(victim.rig); victim.rig = null; }
        // 不再弹 Toast（会和倒地横幅叠字）——横幅本身写明医疗兵名字与倒计时
        this.hud.feed(`<span class="${attackerTeamCls}">${this.lastKiller}</span> 击倒 <span class="blue">你</span> · 等待 <b>${downMedic!.name}</b> 救治`);
      }
      this.hud.syncPhase();
    } else if (downable) {
      // WOBBLE-010（P0-2）：AI 倒地待救——原地倒下（不弹飞），医疗兵跑过来拉；超时才扣票进重生冷却
      this.aiDowned.push({
        unitId: victim.id, t: REVIVE_WINDOW, medicId: downMedic!.id, holdT: 0,
        deathX: victim.pos.x, deathZ: victim.pos.z, killerId: attacker ? attacker.id : -1, headshot: opts.headshot,
      });
      victim.respawnTimer = 0;
      if (victim.rig) {
        victim.rig.root.position.set(victim.pos.x, victim.pos.y + 0.28, victim.pos.z);
        victim.rig.root.rotation.set(Math.PI / 2, victim.yaw, 0);
      }
    } else {
      victim.respawnTimer = AI_RESPAWN_DELAY;
    }
    this.checkEnd();
  }

  private explode(pos: THREE.Vector3, team: Team, ownerIsPlayer: boolean, ownerId = -1, opts?: { radius?: number; maxDmg?: number; skipVehicleId?: number; vehicleMult?: number }): void {
    const RADIUS = opts?.radius ?? 8.5;
    const MAXDMG = opts?.maxDmg ?? 150;
    this.effects.spawnExplosion(pos, RADIUS);
    const camPos = this.engine.camera.position;
    const dCam = camPos.distanceTo(pos);
    this.sfx.explosion(dCam, this.panOf(pos));
    if (this.state === 'playing') {
      this.playerState.shake = Math.min(1.5, this.playerState.shake + clamp01(1 - dCam / 28) * 1.15);
    }
    const attacker = ownerIsPlayer ? this.player : ownerId >= 0 ? this.units[ownerId] ?? null : null;
    for (const u of this.units) {
      if (!u.alive) continue;
      if (u.team === team && !u.isPlayer) continue; // 队友免伤
      if (u.team === team && u.isPlayer && !ownerIsPlayer) continue;
      // WOBBLE-015：玩家坐在载具里时不会被自己的车载主炮/自爆波及（车体伤害在下方载具循环结算）
      if (u.isPlayer && ownerIsPlayer && this.playerVehicleId >= 0) continue;
      const dx = u.pos.x - pos.x;
      const dz = u.pos.z - pos.z;
      const dy = u.pos.y + 1.0 - pos.y;
      const d = Math.hypot(dx, dy, dz);
      if (d > RADIUS) continue;
      // 001D 伤害曲线：中心 150，3m≈95，5m≈55，7m≈20
      let dmg = MAXDMG * Math.pow(clamp01(1 - d / RADIUS), 0.9);
      // 掩体衰减：爆点 → 胸口射线被挡住时，高掩体只剩 45%、低掩体 72%、其他实体（墙/建筑）30%
      const tp = _v3.set(u.pos.x, u.pos.y + (u.crouched ? 0.75 : 1.1), u.pos.z);
      const ray = _v4.subVectors(tp, pos);
      const rl = ray.length();
      if (rl > 0.4) {
        ray.multiplyScalar(1 / rl);
        const hit = this.world.raycast(pos, ray, rl);
        if (hit && hit.t < rl - 0.5) dmg *= hit.cover === 'high' ? 0.45 : hit.cover === 'low' ? 0.72 : 0.3;
      }
      if (dmg < 4) continue;
      const dir = new THREE.Vector3(dx, 0, dz);
      if (dir.lengthSq() < 1e-4) dir.set(0, 0, 1);
      dir.normalize();
      const fall = clamp01(1 - d / RADIUS);
      // 爆炸击飞分级：2.5× 高空翻滚大风车
      this.damageUnit(u, dmg, attacker, { headshot: false, dir, impulse: 7.5 + 10 * fall, launch: EXPLODE_LAUNCH, cause: 'explode' });
    }
    // WOBBLE-012：爆炸顺带摧毁范围内的信标
    for (const b of [...this.beacons]) {
      if (b.team === team) continue;
      const db = Math.hypot(b.x - pos.x, (b.y + 1.25) - pos.y, b.z - pos.z);
      if (db > RADIUS) continue;
      const bd = 150 * Math.pow(clamp01(1 - db / RADIUS), 0.9);
      if (bd >= 4) this.damageBeacon(b, bd, team, ownerIsPlayer);
    }
    // WOBBLE-016：爆炸炸毁范围内的可破坏掩体（木箱脆、沙袋耐炸）
    this.damageDestructiblesAt(pos.x, pos.y, pos.z, RADIUS, MAXDMG, team, ownerIsPlayer);
    // WOBBLE-015：爆炸波及载具（主炮溅射 / 手雷 / 油桶 / 殉爆）
    for (const v of [...this.vehicles]) {
      if (!v.alive) continue;
      if (opts?.skipVehicleId !== undefined && v.id === opts.skipVehicleId) continue;
      if (ownerId >= 0 && (v.driverId === ownerId || v.seats?.includes(ownerId))) continue; // 自己的车不炸自己（含乘客座）
      const dv = Math.hypot(v.x - pos.x, (v.y + 1.1) - pos.y, v.z - pos.z);
      const vr = RADIUS + 1.5;
      if (dv > vr) continue;
      const vd = MAXDMG * (opts?.vehicleMult ?? 1.1) * Math.pow(clamp01(1 - Math.max(0, dv - 1.2) / vr), 0.9);
      if (vd >= 6) this.damageVehicle(v, vd, attacker, 'explode');
    }
    // 红油桶连锁：被波及 → 桶体隐藏并二次爆炸（最多 6 连，防止极端递归）
    if (this.chainDepth < 6) {
      for (const ex of this.world.explosives) {
        if (!ex.alive) continue;
        const de = Math.hypot(ex.x - pos.x, ex.z - pos.z);
        if (de > RADIUS + 0.8) continue;
        ex.alive = false;
        ex.mesh.visible = false;
        this.chainDepth++;
        this.effects.spawnBurst(_v1.set(ex.x, ex.y + 1.0, ex.z), 0xffb347, 10, 7, 0.16, 0.4, 12);
        this.explode(new THREE.Vector3(ex.x, ex.y + 0.5, ex.z), team, ownerIsPlayer, ownerId);
        this.chainDepth--;
        break; // 一次主爆炸只引爆最近的一只桶，其余交给链式下一层
      }
    }
  }

  /* ========================================================================
   * 模拟更新
   * ====================================================================== */

  private updateSim(dt: number, time: number): void {
    if (dt <= 0) return;
    this.time += dt;
    this.matchTime += dt;
    this.aiCtx.time = this.time;

    // WOBBLE-001E：小队级任务评估（回援/守来路/南线包抄）先于个体 AI
    // WOBBLE-021：把玩家实时位置交给 AI（“跟随我”指令用）
    this.aiCtx.playerPos = { x: this.player.pos.x, y: this.player.pos.y, z: this.player.pos.z };
    updateSquads(this.aiCtx, dt);

    // AI
    for (const u of this.units) {
      if (u.isPlayer) continue;
      if (u.alive) {
        // WOBBLE-010：被指派去救人的医疗兵由 updateAiDowned 驱动位移（不再按常规 AI 走路/开火）
        // WOBBLE-015：坐在载具里的 AI（运输吉普乘员）由 updateVehicles 带着走，不跑步兵 AI
        if (!this.isReviveMedic(u.id) && !this.isUnitRiding(u.id)) updateAI(u, this.aiCtx, dt);
        u.spawnProtect = Math.max(0, u.spawnProtect - dt);
        // AI 脱战回血（同玩家规则，速度略慢）
        if (u.health < 100 && this.time - u.lastDamageTime > REGEN_DELAY) u.health = Math.min(100, u.health + REGEN_RATE_AI * dt);
      } else {
        u.respawnTimer -= dt;
        const downed = this.aiDowned.length > 0 && this.aiDowned.some((d) => d.unitId === u.id);
        if (!downed && u.respawnTimer <= 0 && this.state !== 'result') this.spawnAIUnit(u);
      }
    }
    // WOBBLE-010：倒地待救（AI 互救）与弹药箱推进
    if (this.aiDowned.length > 0) this.updateAiDowned(dt);
    this.updateAmmoBoxes(dt);
    // WOBBLE-012：重生信标寿命/呼吸灯 + AI 侦察兵自动架设
    this.updateBeacons(dt);
    // WOBBLE-013：突击兵医疗包 + 小队专精同步给 AI 队友
    this.updateMedkits(dt);
    this.applySquadSpec();
    // WOBBLE-009：医疗兵光环（每 0.5s 结算一次；8m 内脱战队友 +3 HP / tick）
    this.medicTickT -= dt;
    if (this.medicTickT <= 0) {
      this.medicTickT = 0.5;
      this.applyMedicAura(0.5);
    }
    this.dmgArcT = Math.max(0, this.dmgArcT - dt);

    // 手雷
    this.grenades.update(
      dt,
      this.world,
      (pos, team, ownerIsPlayer, ownerId) => this.explode(pos, team, ownerIsPlayer, ownerId),
      (pos) => {
        if (this.engine.camera.position.distanceTo(pos) < 26) this.sfx.bounce();
      },
    );
    this.updateGrenadeWarnings(dt);
    // WOBBLE-018：AI 工程兵——被压制小队补充 1 名工程兵；见到敌方载具用 RPG 开火
    this.updateAiEngineerSquads(dt);
    this.updateAiEngineerRockets(dt);
    // WOBBLE-017：RPG 火箭弹飞行——撞墙/掩体/敌人/敌方载具即爆（玩家：对载具伤害 ×2.6：吉普一发、坦克 3 发）
    // WOBBLE-018：AI 工程兵的火箭弹威力略低（吉普 2 发 / 坦克 4 发），给玩家留出反应与规避空间
    this.rockets.update(
      dt,
      this.world,
      (from, dir, maxT, team) => this.rocketProbeHit(from, dir, maxT, team),
      (pos, team, ownerIsPlayer, ownerId) => {
        if (ownerIsPlayer) {
          this.explode(pos, team, true, ownerId, { radius: 5.6, maxDmg: 125, vehicleMult: 2.6 });
          this.rocketHits++;
        } else {
          this.explode(pos, team, false, ownerId, { radius: 5.0, maxDmg: 90, vehicleMult: 2.4 });
          if (ownerId >= 0 && this.units[ownerId]?.cls === 'engineer') this.aiRpgHits++;
        }
      },
      (pos) => {
        if (this.effects.visualChance(0.85)) this.effects.spawnBurst(pos, 0xdcd6ca, 1, 1.8, 0.07, 0.42, 7);
      },
    );
    // WOBBLE-015：载具（AI 运输车 / 滑行 / 碾压 / 冷却 / 重刷 / 视觉同步 / AI 反载具手雷）
    this.updateVehicles(dt);
    // WOBBLE-020：反坦克地雷（闪烁 / 敌方载具压上即炸）
    this.updateMines(dt);
    // 特效与布娃娃
    this.effects.update(dt);
    this.updateCorpses(dt);

    // 占点与掉票
    this.updateConquest(dt);

    // 存活单位 rig 同步 + 程序化动画
    for (const u of this.units) {
      if (u.alive && u.rig && !this.isUnitRiding(u.id)) this.syncRigAlive(u, dt, time);
    }
    // 标点红三角 / 头顶短气泡 / 标点倒计时
    this.updateUnitOverlays(dt);
  }

  /** 敌方手雷落地前：世界红圈 + 引信滴答（离玩家越近越急；HUD 边缘预警由 hud 读取 grenadeMarkers） */
  private updateGrenadeWarnings(dt: number): void {
    let ri = 0;
    let nearest = Infinity;
    const px = this.player.pos.x;
    const pz = this.player.pos.z;
    let urgent = false;
    for (const g of this.grenades.pool) {
      if (!g.active || g.team !== RED) continue;
      const d = Math.hypot(g.pos.x - px, g.pos.z - pz);
      if (d < nearest) {
        nearest = d;
        urgent = g.fuse < 0.65;
      }
      if (ri < this.nadeWarnRings.length) {
        const m = this.nadeWarnRings[ri++];
        const k = 1 - clamp01(g.fuse / g.fuseMax);
        m.visible = true;
        m.position.set(g.pos.x, MAP.groundHeight(g.pos.x, g.pos.z) + 0.12, g.pos.z);
        const pulse = 0.92 + Math.sin(this.time * (10 + k * 16)) * 0.08;
        m.scale.setScalar(4.4 * pulse);
        (m.material as THREE.MeshBasicMaterial).opacity = 0.35 + k * 0.5;
      }
    }
    for (; ri < this.nadeWarnRings.length; ri++) this.nadeWarnRings[ri].visible = false;
    if (nearest < 14 && this.state === 'playing' && this.player.alive) {
      this.nadeTickT -= dt;
      if (this.nadeTickT <= 0) {
        this.sfx.fuseTick(urgent);
        this.nadeTickT = nearest < 6 ? 0.11 : nearest < 9 ? 0.2 : 0.32;
      }
    } else this.nadeTickT = 0;
  }

  /** 每帧刷新：Q 标点倒计时与红倒三角、AI 沙雕短气泡（对象池） */
  private updateUnitOverlays(dt: number): void {
    let bi = 0;
    let si = 0;
    for (const u of this.units) {
      if (u.spotT > 0) u.spotT = Math.max(0, u.spotT - dt);
      const prev = this.prevBubble[u.id] ?? 0;
      if (u.bubbleT > prev + 0.4) this.bubbleTotal++;
      this.prevBubble[u.id] = u.bubbleT;
      if (u.bubbleT > 0) u.bubbleT = Math.max(0, u.bubbleT - dt);
      if (u.alive && !u.isPlayer && u.bubbleT > 0 && u.bubbleText && bi < this.bubblePool.length) {
        const sp = this.bubblePool[bi++];
        const b = this.bubbleMat(u.bubbleText);
        sp.material = b.mat;
        sp.visible = true;
        sp.scale.set(b.w, b.h, 1);
        sp.position.set(u.pos.x, u.pos.y + 2.6 + Math.sin(this.time * 5 + u.id) * 0.06, u.pos.z);
      }
      if (u.alive && u.spotT > 0 && si < this.spotPool.length) {
        const m = this.spotPool[si++];
        m.visible = true;
        const bob = Math.abs(Math.sin(this.time * 5 + u.id)) * 0.12;
        m.position.set(u.pos.x, u.pos.y + 2.98 + bob, u.pos.z);
        m.rotation.y = this.time * 2.6;
        m.scale.setScalar(0.92 + 0.14 * Math.sin(this.time * 9));
      }
    }
    for (; bi < this.bubblePool.length; bi++) this.bubblePool[bi].visible = false;
    for (; si < this.spotPool.length; si++) this.spotPool[si].visible = false;
  }

  private updateCorpses(dt: number): void {
    for (let i = this.corpses.length - 1; i >= 0; i--) {
      const r = this.corpses[i];
      const done = updateRagdoll(r, dt, this.world, (pos, first) => {
        const d = this.engine.camera.position.distanceTo(pos);
        this.sfx.helmetDing(d, this.panOf(pos), first);
      });
      if (done) {
        recycleRagdoll(r);
        this.releaseRig(r.rig);
        this.corpses.splice(i, 1);
        if (this.deathCorpse === r) this.deathCorpse = null;
      }
    }
  }

  private spawnAIUnit(u: Unit): void {
    const team = u.team;
    const ownHomeIdx = MAP.initialControl.findIndex((v) => (team === BLUE ? v > 0.5 : v < -0.5));
    const home = ownHomeIdx >= 0 ? ownHomeIdx : team === BLUE ? 0 : MAP.points.length - 1;
    // WOBBLE-002：丢失/被争夺的据点不允许刷 AI；候选点须远离敌方（>26m）、近期受击或争夺中的旗点禁用，
    // 逐级回退到己方其他安全据点 → 基地；基地永远安全可选。
    const owned: number[] = [];
    for (let i = 0; i < MAP.points.length; i++) {
      // WOBBLE-009B（战地规则）：旗子正在被争夺、或已被敌方踩圈开始回落（|control| 掉到 1 以下）的据点，
      // 不能再作为重生点——攻击方清空旗圈后，守军不会在旗杆脚下冒出来重新占圈。
      if (this.pointOwner[i] === team && !this.contested[i] && Math.abs(this.control[i]) > 0.999) owned.push(i);
    }
    const homeBase = MAP.teamHome[team];
    const recentHit = u.lastDamageTime > 0 && (this.time - u.lastDamageTime) < 3.0;
    const safeAt = (x: number, z: number): boolean => {
      if (this.mapId !== 'ridge') return true;
      for (const e of this.units) {
        if (!e.alive || e.team === team) continue;
        if (Math.hypot(e.pos.x - x, e.pos.z - z) < 26) return false;
      }
      return true;
    };
    // WOBBLE-005A：C 是前线争夺点——敌方 46m 内存活时不允许 AI 在 C 圈/桥头原地复活（避免首占方无限贴身守军）
    const cSpawnSafe = (): boolean => {
      if (this.mapId !== 'ridge') return true;
      const cp = MAP.points[2];
      for (const e of this.units) {
        if (!e.alive || e.team === team) continue;
        if (Math.hypot(e.pos.x - cp.x, e.pos.z - cp.z) < 46) return false;
      }
      return true;
    };
    const basePos = (): THREE.Vector3 => {
      // 从基地朝战场内侧出生（换边 swap 时己方基地可能在东侧，不能写死按队伍方向偏移）
      const off = homeBase.x < 0 ? 8 : -8;
      return this.findSpawn(homeBase.x + off, homeBase.z, 3.2, MAP.terrainHeight(homeBase.x + off, homeBase.z), 1.2);
    };
    let pos: THREE.Vector3 | null = null;
    let spawnedAtRally = false;
    const squadNow = u.ai ? this.aiCtx.squads?.find((s) => s.id === u.ai!.squadId) : null;
    if (this.mapId === 'ridge') {
      // WOBBLE-005A：反攻 C 的阵亡小队成员先回己方二线重整点，不在基地长途折返；集结后再一起压上
      if (!recentHit && squadNow && squadNow.targetPoint === 2 && this.pointOwner[2] !== team && !(this.mode === 'rush')) {
        for (const rp of ridgeRespawnRally(team)) {
          if (!safeAt(rp.x, rp.z)) continue;
          const spy = this.findSpawn(rp.x, rp.z, 4.2, MAP.terrainHeight(rp.x, rp.z), 1.5);
          if (safeAt(spy.x, spy.z)) { pos = spy; spawnedAtRally = true; break; }
        }
      }
      // WOBBLE-012：本小队有存活信标且周边安全 → 部分队员直接在信标旁重组（优先于远后方据点/基地，被打掉就失去这个前线复活点）
      if (!pos && !recentHit && squadNow) {
        const myBeacon = this.beacons.find((b) => b.team === team && b.squadId === squadNow.id && b.t > 0 && b.hp > 0 && safeAt(b.x, b.z));
        if (myBeacon && myBeacon.ownerId !== u.id && gameRandom() < 0.45) {
          const spy = this.findSpawn(myBeacon.x, myBeacon.z, 2.4, myBeacon.y, 1.4);
          if (safeAt(spy.x, spy.z)) {
            pos = spy;
            this.beaconSpawns++;
            if (this.inPlayerSquad(u)) this.addSquadXp(SQUAD_XP_BEACON, '队友用信标重生');
            if (this.units[myBeacon.ownerId]?.isPlayer) {
              this.playerBeaconSpawns++;
              this.addScore(SCORE_BEACON_SPAWN, '队友用你的信标重生', 'beacon');
            }
          }
        }
      }
      if (!pos && !recentHit) {
        const cands = owned.filter((p) => (p !== home || gameRandom() < 0.45) && (p !== 2 || cSpawnSafe()));
        const shuffled = cands.sort(() => gameRandom() - 0.5);
        for (const pick of shuffled) {
          const tp = MAP.points[pick];
          if (safeAt(tp.x, tp.z)) {
            // WOBBLE-009B：在据点“旗后出生区”（朝己方基地一侧圈外 ~17m）刷人，不在旗杆脚下（圈内 4.6m）原地出现
            const sp = this.pointSpawnSpot(team, pick);
            const spy = this.findSpawn(sp.x, sp.z, 3.4, sp.y, 1.8);
            if (safeAt(spy.x, spy.z)) { pos = spy; break; }
          }
        }
      }
      // WOBBLE-014：突袭攻方（蓝）没有据点可重生 → 当前阶段 M-COM 站点朝己方基地后撤的前线出生点
      if (!pos && !recentHit && this.mode === 'rush' && team === this.rushAttacker) {
        for (const pick of this.activeRushSites()) {
          const sp = this.pointSpawnSpot(BLUE, pick);
          if (!safeAt(sp.x, sp.z)) continue;
          const spy = this.findSpawn(sp.x, sp.z, 3.4, sp.y, 1.8);
          if (safeAt(spy.x, spy.z)) { pos = spy; break; }
        }
      }
      if (!pos) {
        const noBase = this.mode === 'assault' ? team === RED : this.mode === 'rush' && team === this.rushDefender();
        if (noBase) {
          // WOBBLE-014：守军没有基地——只能在己方据点（含正在争夺的旗点，战地式回防）或存活队友身边重生
          let done = false;
          let pick = MAP.points.findIndex((_, i) => this.pointOwner[i] === team);
          if (this.mode === 'rush') pick = this.activeRushSites()[0] ?? this.curRushSites()[0] ?? 0;
          if (pick >= 0) {
            const sp = this.pointSpawnSpot(team, pick);
            pos = this.findSpawn(sp.x, sp.z, 3.4, sp.y, 1.8);
            done = true;
          }
          if (!done && squadNow) {
            for (const id of squadNow.memberIds) {
              const mate = this.units[id];
              if (!mate || mate === u || !mate.alive) continue;
              const spy = this.findSpawn(mate.pos.x, mate.pos.z, 2.4, mate.pos.y, 1.6);
              if (safeAt(spy.x, spy.z)) { pos = spy; done = true; break; }
            }
          }
          if (!done) { u.respawnTimer = 2.5; return; }
        } else pos = basePos();
      }
      // 类型收窄（走不到这里：守军分支没落点已 return，其余分支都会给出 basePos）
      if (!pos) pos = basePos();
      // 出生分离：按已存活单位距离做环形采样，避免开局 24 人叠在基地/据点同一点
      {
        const evalMinD = (x: number, z: number): number => {
          let md = Infinity;
          for (const o of this.units) {
            if (!o.alive || o === u) continue;
            const d = Math.hypot(o.pos.x - x, o.pos.z - z);
            if (d < md) md = d;
          }
          return md;
        };
        const base = pos;
        let best = base, bestD = evalMinD(base.x, base.z);
        if (bestD < 2.1) {
          // 同心环 × 多角度采样：在 1.2~8m 范围挑“离最近队友最远”的合法落点
          for (let ring = 0; ring < 11; ring++) {
            const rad = 1.25 + ring * 0.65;
            const off = gameRandom() * Math.PI * 2;
            for (let k = 0; k < 16; k++) {
              const ang = off + (k / 16) * Math.PI * 2;
              const x = base.x + Math.cos(ang) * rad, z = base.z + Math.sin(ang) * rad;
              if (!MAP.inBounds(x, z, 1.5)) continue;
              const gy = this.world.ground(x, z);
              if (this.world.isBlocked(x, z, 0.55, gy) || Math.abs(gy - base.y) > 1.6) continue;
              const md = evalMinD(x, z);
              if (md > bestD) { bestD = md; best = new THREE.Vector3(x, gy, z); }
            }
            if (bestD >= 2.8) break;
          }
        }
        pos = best;
      }
    } else if (owned.length === 0 || !owned.includes(home) && owned.length > 0 && gameRandom() < 0.35) {
      pos = this.findSpawn(homeBase.x + (team === BLUE ? 8 : -8), homeBase.z, 3.2, 0.5, 1.2);
    } else if (owned.includes(home) && gameRandom() < 0.45) {
      const sp = this.pointSpawnSpot(team, home);
      pos = this.findSpawn(sp.x, sp.z, 3.4, sp.y, 1.8);
    } else {
      const pick = owned[Math.floor(gameRandom() * owned.length)];
      const sp = this.pointSpawnSpot(team, pick);
      pos = this.findSpawn(sp.x, sp.z, 3.4, sp.y, 1.8);
    }
    u.pos.copy(pos);
    u.vel.set(0, 0, 0);
    u.alive = true;
    u.health = 100;
    u.spawnProtect = 1.0;
    u.respawnTimer = 0;
    u.grounded = true;
    u.inWater = false;
    u.moveAmt = 0;
    u.walkPhase = 0;
    u.recoil = 0;
    u.startle = 0;
    u.flashTimer = 0;
    u.isChuting = false;
    u.crouched = false;
    u.bubbleText = '';
    u.bubbleT = 0;
    u.spotT = 0;
    u.lastDamageTime = -99;
    u.yaw = team === BLUE ? Math.PI / 2 : -Math.PI / 2;
    const rig = this.acquireRig(team);
    setRigKind(rig, 'rifle');
    this.applyClassRig(rig, u.cls);
    rig.chute.visible = false;
    rig.root.position.copy(u.pos);
    rig.root.rotation.y = u.yaw;
    rig.root.scale.set(1, 1, 1);
    rig.root.visible = true;
    u.rig = rig;
    initAI(u, this.aiCtx);
    if (spawnedAtRally && u.ai) {
      u.ai.rallyHoldUntil = this.time + 7.5;
      u.ai.rallyX = pos.x;
      u.ai.rallyZ = pos.z;
    }
  }

  private updateConquest(dt: number): void {
    for (let i = 0; i < MAP.points.length; i++) {
      const tp = MAP.points[i];
      // WOBBLE-014：突袭——非当前阶段 / 已摧毁的站点锁定（不积累、不争夺、不告警）
      if (this.mode === 'rush' && !this.pointActive[i]) {
        this.contested[i] = false;
        this.capTeam[i] = null;
        this.pointBlueIn[i] = 0;
        this.pointRedIn[i] = 0;
        this.capWarned[i] = false;
        continue;
      }
      let blue = 0;
      let red = 0;
      let playerIn = false;
      const r2 = CAPTURE_RADIUS * CAPTURE_RADIUS;
      for (const u of this.units) {
        if (!u.alive) continue;
        const dx = u.pos.x - tp.x;
        const dz = u.pos.z - tp.z;
        if (dx * dx + dz * dz > r2) continue;
        if (Math.abs(u.pos.y - (tp.levelY ?? tp.y)) > (tp.levelTol ?? 2.2)) continue;
        if (u.team === BLUE) {
          blue++;
          if (u.isPlayer) playerIn = true;
        } else red++;
      }
      const isContested = blue > 0 && red > 0;
      this.contested[i] = isContested;
      this.pointBlueIn[i] = blue;
      this.pointRedIn[i] = red;
      // WOBBLE-016：突袭改为「按住 F 安放炸药 → 25s 倒计时蜂鸣 → 守军进圈拆弹」玩法（见 updateRush）
      if (this.mode === 'rush') continue;
      let capT: Team | null = null;
      if (!isContested) {
        if (blue > 0) capT = BLUE;
        else if (red > 0) capT = RED;
      }
      const rate = (n: number) => 0.11 + 0.045 * Math.min(4, n);
      const prev = this.control[i];
      const prevOwner = this.pointOwner[i];
      let c = prev;
      if (capT === BLUE && prev < 1) c = Math.min(1, prev + rate(blue) * dt);
      else if (capT === RED && prev > -1) c = Math.max(-1, prev - rate(red) * dt);
      else if (capT === null && !isContested) {
        const target = prevOwner === BLUE ? 1 : prevOwner === RED ? -1 : 0;
        c = approach(prev, target, 0.055 * dt);
      }
      this.control[i] = c;
      if (c >= 0.999 && prevOwner !== BLUE) {
        this.pointOwner[i] = BLUE;
        this.onPointCaptured(i, BLUE, playerIn);
      } else if (c <= -0.999 && prevOwner !== RED) {
        this.pointOwner[i] = RED;
        this.onPointCaptured(i, RED, playerIn);
      }
      this.contested[i] = isContested;
      this.capTeam[i] = capT;
      this.pointBlueIn[i] = blue;
      this.pointRedIn[i] = red;
      // WOBBLE-011（P1-3）：敌方踩进我方据点 → 广播一次「⚠ 敌方正在占领 X 点！」（清空/抢回后解除）
      const enemyOnMine = this.pointOwner[i] === BLUE && red > 0;
      if (enemyOnMine && !this.capWarned[i]) {
        this.capWarned[i] = true;
        this.sfx.captureEnemy();
        // 顶部红色告警条（#cap-alert）+ 右上击杀播报；不再用居中 Toast，避免与告警条重叠
        this.hud.feed(`⚠ <b>${tp.id} 点</b> 正在被敌方占领！`);
      } else if (!enemyOnMine && this.capWarned[i]) {
        this.capWarned[i] = false;
      }
      if (playerIn && capT === BLUE && c > prev + 1e-6 && c < 0.995) this.sfx.captureTick(true);
    }

    // WOBBLE-010（P0-5）：每 2 秒按据点差压票 → 改为经典 BF 规则：过半才掉票、线性加速（全占 1 票/秒）
    this.updateTicketBleed(dt);
    // WOBBLE-016：突袭安放炸药 / 倒计时 / 拆弹
    if (this.mode === 'rush') this.updateRush(dt);
    // WOBBLE-014：突袭/征服突击的小队目标指派（每 3s 及阶段变化时立即执行）
    if (this.mode !== 'conquest' && this.mapId === 'ridge') {
      this.modeAiT -= dt;
      if (this.modeAiT <= 0) {
        this.modeAiT = 3.0;
        if (this.mode === 'assault') assignModeSquads(this.aiCtx, 'assault', MAP.points.map((_, i) => i));
        else assignModeSquads(this.aiCtx, 'rush', this.activeRushSites());
      }
    }
  }

  /** WOBBLE-025：占点奖励——把己方停在基地且无人乘坐的吉普前移到刚占下的据点外侧 */
  private awardForwardJeep(i: number, team: Team): void {
    if (this.mode !== 'conquest' || this.mapId !== 'ridge') return;
    const p = MAP.points[i];
    const home = MAP.teamHome[team];
    let best: Vehicle | null = null; let bd = 1e9;
    for (const v of this.vehicles) {
      if (!v.alive || v.team !== team || v.kind !== 'jeep' || v.driverId >= 0 || v.crew.length > 0) continue;
      const dh = Math.hypot(v.x - home.x, v.z - home.z);
      if (dh > 60 || dh < bd) { if (dh <= 60) { bd = dh; best = v; } }
    }
    if (!best) return;
    const dx = home.x - p.x, dz = home.z - p.z, dl = Math.hypot(dx, dz) || 1;
    const env = this.vehEnv();
    const pos = new THREE.Vector3(p.x + (dx / dl) * 16, 0, p.z + (dz / dl) * 16);
    const vel = new THREE.Vector3();
    this.world.resolveCircle(pos, vel, VEHICLE_SPECS[best.kind].radius + 0.2);
    best.x = pos.x; best.z = pos.z; best.y = vehicleSurfaceY(env, pos.x, pos.z);
    best.speed = 0;
    this.syncVehicleVisual(best, 0);
    this.hud.feed(`占点奖励：己方吉普前移到 <b>${p.id}</b> 点外侧待命`);
  }

  private onPointCaptured(i: number, team: Team, playerInvolved: boolean): void {
    const p = MAP.points[i];
    this.capWarned[i] = false;
    this.awardForwardJeep(i, team);
    if (playerInvolved) this.player.captures++;
    if (team === BLUE && playerInvolved) this.addSquadXp(SQUAD_XP_CAPTURE, '占领据点');
    if (team === BLUE) {
      this.sfx.capture();
      this.hud.showToast(`蓝队占领了 ${p.id} ${p.desc}！`, 2.6);
      if (playerInvolved) {
        this.hud.feed(`<span class="blue">你</span> 协助占领了据点 <b>${p.id}</b>`);
        this.addScore(SCORE_CAPTURE, '占领据点', 'capture');
      }
      // WOBBLE-014：征服突击——攻方占满全部据点立即获胜
      if (this.mode === 'assault') this.checkEnd();
    } else {
      this.sfx.captureEnemy();
      this.hud.showToast(`⚠ 我们丢失了 ${p.id} ${p.desc}！`, 3.0);
      this.hud.feed(`⚠ <b>${p.id} 点</b> 被红队攻占，快去夺回！`);
    }
  }

  private syncRigAlive(u: Unit, dt: number, time: number): void {
    const rig = u.rig;
    if (!rig) return;
    rig.root.position.copy(u.pos);
    rig.root.rotation.set(0, u.yaw, 0);
    // 蹲伏：整只玩具兵压扁压低约 36%（视觉+遮挡），起身立即恢复
    if (u.crouched) rig.root.scale.set(1.05, 0.64, 1.05);
    else rig.root.scale.set(1, 1, 1);
    const hSpeed = Math.hypot(u.vel.x, u.vel.z);
    u.moveAmt += (clamp(hSpeed / 5.2, 0, 1.3) - u.moveAmt) * Math.min(1, dt * 9);
    u.walkPhase += dt * (2.6 + hSpeed * 1.55);
    u.recoil = Math.max(0, u.recoil - dt * 8.5);
    u.startle = Math.max(0, u.startle - dt * 2.2);
    u.flashTimer = Math.max(0, u.flashTimer - dt);
    u.animTime += dt;
    if (u.isChuting) {
      rig.chute.visible = true;
      rig.wobble.rotation.z = Math.sin(time * 3.2 + u.id) * 0.28;
      rig.wobble.rotation.x = 0.06;
      rig.wobble.position.y = 0;
      rig.legL.rotation.x = Math.sin(time * 4.5 + u.id) * 0.45;
      rig.legR.rotation.x = -Math.sin(time * 4.5 + u.id) * 0.45;
      rig.armL.rotation.x = -2.5;
      rig.armL.rotation.z = 0.35;
      rig.armR.rotation.x = -2.5;
      rig.armR.rotation.z = -0.35;
      rig.head.rotation.x = -0.2;
      rig.head.rotation.z = Math.sin(time * 2.6) * 0.15;
      rig.helmet.rotation.z = Math.sin(time * 5) * 0.12;
      updateParachuteLines(rig);
    } else {
      rig.chute.visible = false;
      animateRigAlive(rig, {
        phase: u.walkPhase,
        moveAmt: u.moveAmt,
        time: u.animTime,
        recoil: u.recoil,
        startle: u.startle,
        aimPitch: u.aimPitch,
      });
    }
    if (u.flashTimer > 0) {
      rig.flash.visible = true;
      rig.flash.rotation.z = visualRandom() * 6.28;
    } else {
      rig.flash.visible = false;
    }
    // WOBBLE-005B：距离 LOD——远处士兵隐藏豆豆眼/瞳孔细节并按 55m 关闭小件投影，近处保持完整外观
    const cam = this.engine.camera.position;
    const dCam = Math.hypot(u.pos.x - cam.x, u.pos.y - cam.y, u.pos.z - cam.z);
    // WOBBLE-007：>50m 切换单网格剪影（draw call ~11→1），空降/近景保持完整部件与小件投影
    const farLod = !u.isPlayer && dCam > 50 && !u.isChuting;
    setRigLod(rig, farLod);
    const showEyes = !farLod && dCam < 38;
    for (const e of rig.eyes) e.visible = showEyes;
    for (const p of rig.pupils) p.visible = !farLod && dCam < 30;
    const castNear = dCam < 55;
    if (rig.torso.castShadow !== castNear) {
      rig.torso.castShadow = castNear;
      rig.legL.castShadow = castNear;
      rig.legR.castShadow = castNear;
      rig.helmet.castShadow = castNear;
    }
    // FPS 第一人称隐藏自身模型；TPS 相机被墙推近到 < 1.4m 时同样隐藏自身（避免满屏后背）；空降时强制显示小降落伞
    const hideSelf =
      u.isPlayer &&
      !u.isChuting &&
      this.state === 'playing' &&
      (this.playerState.view === 'fps' || this.tpsSelfHidden);
    rig.root.visible = !hideSelf;
    if (u.isPlayer) rig.chute.visible = u.isChuting;
  }

  private updateWorldVisuals(time: number): void {
    for (let i = 0; i < MAP.points.length; i++) {
      this.world.setPointVisual(i, this.control[i], this.capTeam[i], this.contested[i], time);
    }
  }

  /* ========================================================================
   * WOBBLE-010《战地规则》P0：压制 / 倒地待救 / 弹药箱 / 小队指令 / 票数
   * ====================================================================== */

  /** 最近的同队存活医疗兵（AI） */
  private aliveMedicFor(team: Team, x: number, z: number, range: number, skipBusy = true): Unit | null {
    let best: Unit | null = null;
    let bd = range;
    for (const u of this.units) {
      if (!u.alive || u.team !== team || u.cls !== 'medic' || u.isPlayer || u.isChuting) continue;
      if (skipBusy && this.aiDowned.some((d) => d.medicId === u.id) && range <= REVIVE_RANGE) continue;
      const d = Math.hypot(u.pos.x - x, u.pos.z - z);
      if (d < bd) { bd = d; best = u; }
    }
    return best;
  }

  /** P0-1：玩家被近失弹压制——画面泛白模糊、准星扩散/后坐变大、自动回血暂停，短时间后恢复 */
  playerSuppress(strength: number): void {
    const ps = this.playerState;
    const was = ps.suppressT;
    // WOBBLE-013：Lv2 小队抗压 → 被压制时长 -35%
    ps.suppressT = Math.max(ps.suppressT, PLAYER_SUPPRESS_TIME * (0.8 + 0.2 * clamp(strength, 0.5, 1.5)) * this.squadSpec().suppressK);
    if (was <= 0.25) {
      this.playerSuppressEvents++;
      this.sfx.hurt();
    }
  }

  /** P0-4 + WOBBLE-021：玩家向自己的 AI 小队下达三档指令（Z 循环）：进攻（逐点轮换）→ 防守（当前目标点）→ 跟随我 */
  cycleSquadOrder(): void {
    const sq = this.aiCtx.squads?.find((s) => s.id === this.playerSquadId);
    if (!sq) { this.hud.showToast('你不在任何小队里', 1.4); return; }
    const n = MAP.points.length;
    let mode: 'attack' | 'defend' | 'follow';
    let target: number;
    if (this.squadOrderKind === 'attack') { mode = 'defend'; target = sq.targetPoint; }
    else if (this.squadOrderKind === 'defend') { mode = 'follow'; target = sq.targetPoint; }
    else { mode = 'attack'; const cur = sq.playerOrder >= 0 ? sq.playerOrder : sq.targetPoint; target = (cur + 1) % n; }
    const ok = playerOrderSquadMode(this.aiCtx, sq.id, mode, target, SQUAD_ORDER_HOLD);
    if (!ok) return;
    this.squadOrderKind = mode;
    this.squadOrderPoint = target;
    this.squadOrderCount++;
    sq.playerOrderUntil = this.time + SQUAD_ORDER_HOLD;
    if (mode === 'attack') {
      const p = MAP.points[target];
      this.hud.showToast(`小队指令：进攻 ${p.id} ${p.desc}！（${sq.name} 已转向，保持 ${SQUAD_ORDER_HOLD}s）· 再按 Z：防守 / 跟随`, 2.8);
      this.hud.feed(`<span class="blue">你</span> 下令：<b>进攻 ${p.id} ${p.desc}</b> → 小队 ${sq.name}`);
    } else if (mode === 'defend') {
      const p = MAP.points[target];
      this.hud.showToast(`小队指令：防守 ${p.id} ${p.desc}！（${sq.name} 就地守点 ${SQUAD_ORDER_HOLD}s）· 再按 Z：跟随我`, 2.8);
      this.hud.feed(`<span class="blue">你</span> 下令：<b>防守 ${p.id} ${p.desc}</b> → 小队 ${sq.name}`);
    } else {
      this.hud.showToast(`小队指令：跟随我！（${sq.name} 贴着你走 ${SQUAD_ORDER_HOLD}s）· 再按 Z：进攻下一据点`, 2.8);
      this.hud.feed(`<span class="blue">你</span> 下令：<b>跟随我</b> → 小队 ${sq.name}`);
    }
    this.sfx.spot();
  }

  /** P0-2：玩家倒地待救——最近的医疗兵队友真位移跑过来，2.6m 内按住 1s 拉起；7 秒无人救则扣票进部署 */
  private updatePlayerDown(realDt: number, dtSim: number): void {
    const p = this.player;
    this.playerDownT = Math.max(0, this.playerDownT - realDt);
    // 等 0.6s 慢镜后允许放弃（按 E 直接进部署）
    if (this.deathTimer > 0.6 && (this.engine.input.pressed('KeyE') || this.engine.input.pressed('Space'))) this.playerDownT = 0;
    let medic = this.playerDownMedicId >= 0 ? this.units[this.playerDownMedicId] ?? null : null;
    if (medic && (!medic.alive || medic.cls !== 'medic')) medic = null;
    if (!medic) {
      medic = this.aliveMedicFor(p.team, p.pos.x, p.pos.z, 30);
      this.playerDownMedicId = medic ? medic.id : -1;
      this.playerDownHoldT = 0;
    }
    if (medic) {
      const dx = p.pos.x - medic.pos.x, dz = p.pos.z - medic.pos.z;
      const d = Math.hypot(dx, dz);
      if (d > REVIVE_TOUCH) {
        const ux = dx / (d || 1), uz = dz / (d || 1);
        const sp = 6.0 * realDt; // 真实帧节拍：和 7 秒倒计时同速，低帧率下医疗兵不会被拖慢
        medic.pos.x += ux * sp;
        medic.pos.z += uz * sp;
        this.world.resolveCircle(medic.pos, _v2.set(0, 0, 0), PLAYER_RADIUS);
        const gy = this.world.support(medic.pos.x, medic.pos.z, medic.pos.y + 0.8);
        medic.pos.y = gy;
        medic.yaw = Math.atan2(ux, uz);
        medic.walkPhase += dtSim * 11;
        medic.moveAmt = 1;
        this.playerDownHoldT = 0;
      } else {
        this.playerDownHoldT += realDt;
        if (this.playerDownHoldT >= REVIVE_HOLD) { this.revivePlayerBy(medic); return; }
      }
    }
    if (this.playerDownT <= 0) {
      if (!this.playerDownDeducted) {
        this.playerDownDeducted = true;
        this.tickets[BLUE] = Math.max(0, this.tickets[BLUE] - KILL_TICKET_COST);
        this.hud.feed('没人能救起你 · 扣除 1 票');
        this.checkEnd();
      }
      this.playerDownMedicId = -1;
    }
  }

  /** P0-2：被医疗兵救起——45 血起身、不扣票、不计阵亡、重新拿回枪模 */
  revivePlayerBy(medic: Unit): void {
    const p = this.player;
    const ps = this.playerState;
    this.playerDownT = 0;
    this.playerDownMedicId = -1;
    this.playerDownHoldT = 0;
    p.alive = true;
    p.health = REVIVE_HP;
    p.deaths = Math.max(0, p.deaths - 1);
    p.vel.set(0, 0, 0);
    p.spawnProtect = 1.6;
    p.grounded = true;
    p.isChuting = false;
    p.crouched = false;
    ps.chuting = false;
    ps.sprinting = false;
    ps.ads = false;
    ps.adsAmt = 0;
    ps.crouch = false;
    ps.crouchAmt = 0;
    ps.suppressT = 0;
    ps.reloading = false;
    ps.switchT = 0;
    const gy = this.world.support(p.pos.x, p.pos.z, p.pos.y + 0.8);
    p.pos.y = gy;
    const rig = this.acquireRig(BLUE);
    setRigKind(rig, ps.weapon);
    this.applyClassRig(rig, this.playerClass);
    rig.chute.visible = false;
    rig.root.position.copy(p.pos);
    rig.root.rotation.set(0, p.yaw, 0);
    rig.root.scale.set(1, 1, 1);
    rig.root.visible = true;
    p.rig = rig;
    this.state = 'playing';
    this.timeScale = 1;
    this.deathTimer = 0;
    this.playerRevives++;
    this.addSquadXp(SQUAD_XP_REVIVE, '被队友救起');
    this.reviveEvents++;
    this.addScore(REVIVE_SCORE, `被 ${medic.name} 救起（不扣票）`, 'revive');
    this.hud.showToast(`你被 ${medic.name} 拉起来了！45 血 · 不扣票`, 2.6);
    this.hud.feed(`<span class="blue">${medic.name}</span> 救起了 <span class="blue">你</span>`);
    this.sfx.deploy();
    this.hud.syncPhase();
    this.engine.requestLock();
    if (medic.ai) { medic.ai.mode = 'advance'; }
  }

  /** P0-2：AI 之间互相救——医疗兵跑向倒地队友，2.6m 内按住 1s 拉起（不扣票）；超时/医疗兵阵亡则扣票并进入重生冷却 */
  /** WOBBLE-024：玩家医疗兵拉人进度（靠近倒地队友 3.2m 内按住 F 1 秒） */
  playerReviveTarget = -1;
  playerReviveT = 0;
  private updateAiDowned(dt: number): void {
    // WOBBLE-024：玩家医疗兵亲手拉人——找 3.4m 内最近的倒地队友
    let pTarget = -1;
    const pl = this.player;
    if (this.playerClass === 'medic' && pl.alive && this.playerVehicleId < 0 && this.state === 'playing') {
      let bd = 3.4;
      for (const d of this.aiDowned) {
        const u0 = this.units[d.unitId];
        if (!u0 || u0.team !== pl.team) continue;
        const dist = Math.hypot(u0.pos.x - pl.pos.x, u0.pos.z - pl.pos.z);
        if (dist < bd) { bd = dist; pTarget = d.unitId; }
      }
    }
    if (pTarget !== this.playerReviveTarget) {
      this.playerReviveTarget = pTarget;
      this.playerReviveT = 0;
      if (pTarget >= 0) {
        const tu = this.units[pTarget];
        this.hud.feed(`<span class="blue">${tu?.name ?? '队友'}</span> 倒地待救 · 靠近后 <b>按住 F</b> 救起（1 秒）`);
      }
    }
    if (pTarget >= 0 && this.holdInteract()) this.playerReviveT += dt;
    else this.playerReviveT = Math.max(0, this.playerReviveT - dt * 2);
    for (let i = this.aiDowned.length - 1; i >= 0; i--) {
      const d = this.aiDowned[i];
      d.t -= dt;
      const u = this.units[d.unitId];
      if (!u) { this.aiDowned.splice(i, 1); continue; }
      if (d.unitId === pTarget && this.playerReviveT >= REVIVE_HOLD) {
        // 玩家医疗兵救起：45 血起身、不扣票、+100 分
        u.alive = true;
        u.health = REVIVE_HP;
        u.respawnTimer = 0;
        u.spawnProtect = 0.8;
        u.deaths = Math.max(0, u.deaths - 1);
        if (u.rig) { u.rig.root.rotation.set(0, u.yaw, 0); u.rig.root.position.copy(u.pos); }
        this.playerRevives++;
        this.reviveEvents++;
        this.addScore(REVIVE_SCORE, '救起队友', 'revive');
        this.hud.killPopup(`救起队友 ${u.name}！`, true);
        this.hud.feed(`<span class="blue">你</span> 救起了 <span class="blue">${u.name}</span>`);
        this.aiDowned.splice(i, 1);
        this.playerReviveTarget = -1;
        this.playerReviveT = 0;
        continue;
      }
      let medic = d.medicId >= 0 ? this.units[d.medicId] ?? null : null;
      // WOBBLE-029：玩家医疗兵由玩家自己操作，AI 绝不能把玩家位置往倒地者拖
    if (medic && (!medic.alive || medic.cls !== 'medic' || medic.team !== u.team || medic.isPlayer)) medic = null;
      if (!medic) {
        medic = this.aliveMedicFor(u.team, u.pos.x, u.pos.z, 22, false);
        if (medic && this.aiDowned.some((o) => o !== d && o.medicId === medic!.id)) medic = null;
        d.medicId = medic ? medic.id : -1;
        d.holdT = 0;
      }
      if (medic) {
        const dx = u.pos.x - medic.pos.x, dz = u.pos.z - medic.pos.z;
        const dist = Math.hypot(dx, dz);
        if (dist > REVIVE_TOUCH) {
          const ux = dx / (dist || 1), uz = dz / (dist || 1);
          const sp = 5.3 * dt;
          medic.pos.x += ux * sp;
          medic.pos.z += uz * sp;
          this.world.resolveCircle(medic.pos, _v2.set(0, 0, 0), PLAYER_RADIUS);
          medic.pos.y = this.world.support(medic.pos.x, medic.pos.z, medic.pos.y + 0.8);
          medic.yaw = Math.atan2(ux, uz);
          medic.walkPhase += dt * 11;
          medic.moveAmt = 1;
          d.holdT = 0;
        } else {
          d.holdT += dt;
          medic.yaw = Math.atan2(dx, dz);
          medic.moveAmt = 0;
          if (d.holdT >= REVIVE_HOLD) {
            u.alive = true;
            u.health = REVIVE_HP;
            u.respawnTimer = 0;
            u.spawnProtect = 0.8;
            u.deaths = Math.max(0, u.deaths - 1);
            if (u.rig) { u.rig.root.rotation.set(0, u.yaw, 0); u.rig.root.position.copy(u.pos); }
            this.aiRevives++;
            if (this.inPlayerSquad(medic)) this.addSquadXp(SQUAD_XP_REVIVE, '小队救起队友');
            this.reviveEvents++;
            this.aiDowned.splice(i, 1);
            const col = u.team === BLUE ? 'blue' : 'red';
            this.hud.feed(`<span class="${col}">${medic.name}</span> 救起了 <span class="${col}">${u.name}</span>`);
            continue;
          }
        }
      }
      if (d.t <= 0) {
        // WOBBLE-014：突袭里守军（红）阵亡/倒地超时不扣票（只有攻方兵力票会掉）
        if (!(this.mode === 'rush' && u.team === this.rushDefender())) this.tickets[u.team] = Math.max(0, this.tickets[u.team] - KILL_TICKET_COST);
        u.respawnTimer = AI_RESPAWN_DELAY;
        this.aiDowned.splice(i, 1);
        this.checkEnd();
      }
    }
  }

  /** 正在被指派去救人的医疗兵（updateSim 里跳过它的常规 AI，改由 updateAiDowned 驱动位移） */
  private isReviveMedic(id: number): boolean {
    return this.aiDowned.some((d) => d.medicId === id) || (this.playerDownT > 0 && this.playerDownMedicId === id);
  }

  /** P0-3：支援兵弹药箱——按 4 在脚下放一个，3.6m 内队友（含你）备弹与手雷回满，存在 35 秒 */
  private ensureBoxFx(): void {
    if (this.boxGeo) return;
    this.boxGeo = new THREE.BoxGeometry(0.72, 0.46, 0.5);
    this.boxMats = {
      [BLUE]: new THREE.MeshLambertMaterial({ color: 0x2c5fd0 }),
      [RED]: new THREE.MeshLambertMaterial({ color: 0xc2402f }),
    };
  }

  placeAmmoBox(team: Team, x: number, z: number, ownerId: number, y?: number): void {
    this.ensureBoxFx();
    const gy = y ?? this.world.ground(x, z);
    const mesh = new THREE.Mesh(this.boxGeo!, this.boxMats![team]);
    mesh.position.set(x, gy + 0.24, z);
    this.engine.scene.add(mesh);
    const id = this.nextBoxId++;
    this.ammoBoxes.push({ id, team, x, y: gy, z, t: AMMO_BOX_LIFETIME, ownerId, pointIdx: -1, auto: false, mesh });
    this.supportBoxesPlaced++;
    if (this.units[ownerId]?.isPlayer) this.playerBoxesPlaced++;
    // 同一队伍最多保留 4 个箱
    for (let i = this.ammoBoxes.length - 1; i >= 0; i--) {
      if (this.ammoBoxes[i].team === team && this.ammoBoxes.filter((b) => b.team === team).length > 4) {
        const old = this.ammoBoxes[i];
        this.engine.scene.remove(old.mesh);
        this.ammoBoxes.splice(i, 1);
      }
    }
  }

  clearAmmoBoxes(): void {
    for (const b of this.ammoBoxes) this.engine.scene.remove(b.mesh);
    this.ammoBoxes.length = 0;
  }

  /** 玩家按 4 放弹药箱（仅支援兵，冷却 18s） */
  tryPlaceAmmoBox(): boolean {
    const ps = this.playerState;
    if (this.playerClass !== 'support') {
      this.hud.showToast('只有支援兵能放弹药箱（部署界面按 4 张卡切换兵种）', 1.8);
      return false;
    }
    if (ps.chuting) return false;
    if (ps.ammoBoxCooldown > 0) { this.hud.showToast(`弹药箱冷却中 ${ps.ammoBoxCooldown.toFixed(1)}s`, 1.1); return false; }
    const p = this.player;
    this.placeAmmoBox(BLUE, p.pos.x + Math.sin(ps.yaw) * 1.1, p.pos.z + Math.cos(ps.yaw) * 1.1, p.id, p.pos.y);
    ps.ammoBoxCooldown = AMMO_BOX_COOLDOWN * this.squadSpec().gadgetCdK;
    this.hud.showToast('放下弹药箱：3.6m 内队友备弹/手雷回满（35 秒）', 2.0);
    this.sfx.click();
    return true;
  }

  /** 每帧推进弹药箱：寿命、补弹、AI 支援兵自动放箱 */
  private updateAmmoBoxes(dt: number): void {
    for (let i = this.ammoBoxes.length - 1; i >= 0; i--) {
      const b = this.ammoBoxes[i];
      b.t -= dt;
      if (b.t <= 0) {
        this.engine.scene.remove(b.mesh);
        this.ammoBoxes.splice(i, 1);
      }
    }
    // 箱子微微旋转 + 上下浮动，便于识别
    for (const b of this.ammoBoxes) {
      b.mesh.rotation.y += dt * 1.2;
    }
    // 玩家补弹（3.6m 内，任意己方箱子）
    const p = this.player;
    if (p.alive && this.state === 'playing') {
      const ps = this.playerState;
      for (const b of this.ammoBoxes) {
        if (b.team !== p.team) continue;
        if (Math.hypot(b.x - p.pos.x, b.z - p.pos.z) > AMMO_BOX_RADIUS) continue;
        let changed = false;
        for (const id of WEAPON_ORDER) {
          if (ps.ammo[id] < WEAPONS[id].magSize) { ps.ammo[id] = WEAPONS[id].magSize; changed = true; }
        }
        if (ps.grenades < ps.maxGrenades) { ps.grenades = ps.maxGrenades; changed = true; }
        if (changed) {
          this.ammoRefills++;
          this.addSquadXp(SQUAD_XP_AMMO, '弹药补给');
          if (this.time - this.lastRefillToastT > 2.5) {
            this.lastRefillToastT = this.time;
            this.hud.showToast('弹药已补满（弹药箱）', 1.3);
          }
        }
        break;
      }
    }
    // AI 支援兵：在己方据点/掩体附近停下时自动放弹药箱（每队最多 2 个 AI 箱）
    this.boxTickT -= dt;
    if (this.boxTickT <= 0) {
      this.boxTickT = 2.0;
      for (const u of this.units) {
        if (!u.alive || u.isPlayer || u.cls !== 'support') continue;
        const ai = u.ai;
        if (!ai || (ai.mode !== 'cover' && ai.mode !== 'capture')) continue;
        if (this.ammoBoxes.some((b) => b.ownerId === u.id)) continue;
        const teamBoxes = this.ammoBoxes.filter((b) => b.team === u.team && !this.units[b.ownerId]?.isPlayer).length;
        if (teamBoxes >= 2) continue;
        if (visualRandom() > 0.5) continue;
        this.placeAmmoBox(u.team, u.pos.x + 0.6, u.pos.z + 0.4, u.id, u.pos.y);
      }
    }
    // WOBBLE-021：据点补给箱动态刷新——每 12s 检查一次：已占据点（非争夺、控制条满）圈边朝己方一侧没有动态箱就刷一个
    // （35s 后自然消失，下一轮再刷；同队箱子上限 4，满了先清最早的动态箱腾位）
    this.boxRefreshT -= dt;
    if (this.boxRefreshT <= 0) {
      this.boxRefreshT = 12;
      for (let i = 0; i < MAP.points.length; i++) {
        // 控制条满值就视为「已占据」（pointOwner 与 control 在极端同帧时序下可能差一帧）
        const owner: Team | null = this.pointOwner[i] ?? (this.control[i] > 0.99 ? BLUE : this.control[i] < -0.99 ? RED : null);
        if (owner === null || this.contested[i] || Math.abs(this.control[i]) < 0.99) continue; // 注意 BLUE=0 不能写 !owner
        if (this.ammoBoxes.some((b) => b.pointIdx === i)) continue;
        const tp = MAP.points[i];
        const teamBoxes = this.ammoBoxes.filter((b) => b.team === owner);
        if (teamBoxes.length >= 4) {
          const oldAuto = teamBoxes.find((b) => b.auto);
          if (!oldAuto) continue;
          this.engine.scene.remove(oldAuto.mesh);
          this.ammoBoxes.splice(this.ammoBoxes.indexOf(oldAuto), 1);
        }
        const home = MAP.teamHome[owner];
        const dx = home.x - tp.x, dz = home.z - tp.z;
        const dl = Math.hypot(dx, dz) || 1;
        let bx = tp.x + (dx / dl) * 3.2, bz = tp.z + (dz / dl) * 3.2;
        const gy = this.world.ground(bx, bz);
        if (this.world.isBlocked(bx, bz, 0.55, gy) || !MAP.inBounds(bx, bz, 2)) { bx = tp.x; bz = tp.z; }
        this.placeAmmoBox(owner, bx, bz, -1, this.world.ground(bx, bz));
        const added = this.ammoBoxes[this.ammoBoxes.length - 1];
        if (added && added.team === owner) {
          added.pointIdx = i;
          added.auto = true;
          added.t = AMMO_BOX_LIFETIME;
          this.boxRefreshCount++;
          const near = this.player.alive && Math.hypot(tp.x - this.player.pos.x, tp.z - this.player.pos.z) < 80;
          if (near) this.hud.feed(`<span class="${owner === BLUE ? 'blue' : 'red'}">${owner === BLUE ? '我方' : '敌方'} ${tp.id} ${tp.desc}</span> 补给箱刷新（${AMMO_BOX_LIFETIME}s 后消失）`);
          if (owner === BLUE && near) this.hud.showToast(`📦 ${tp.id} ${tp.desc} 补给箱已刷新：靠近补满弹药 / 手雷 / 火箭弹`, 2.2);
        }
      }
    }
  }

  /** WOBBLE-013：按 4 使用当前兵种的团队道具（支援兵→弹药箱；突击兵→战地医疗包；工程兵→按住修理） */
  useGadget4(): void {
    if (this.playerClass === 'support') { this.tryPlaceAmmoBox(); return; }
    if (this.playerClass === 'assault') { this.tryPlaceMedkit(); return; }
    // 工程兵：按住 4 由 updateEngineerRepair 每帧驱动，状态提示（🔧 修理中 / 完好无损 / 附近没有可修理载具）由它负责
    if (this.playerClass === 'engineer') return;
    this.hud.showToast(`${CLASSES[this.playerClass].name}按 4 没有团队道具（支援兵=弹药箱 / 突击兵=战地医疗包 / 工程兵=修理焊枪）`, 1.9);
  }

  /** WOBBLE-020：切换工程兵专精（mine 反坦克地雷 / weld 战地焊工）——局内 B 键或部署界面按钮 */
  setEngineerSpec(spec: EngineerSpec): void {
    if (this.engineerSpec === spec) return;
    this.engineerSpec = spec;
    this.engineerSpecSwitches++;
    const txt = spec === 'mine'
      ? '工程兵专精：反坦克地雷（按 5 在脚下埋雷，敌方载具压上即炸；最多 3 颗 / 冷却 14s）'
      : '工程兵专精：战地焊工（按住 4 修车 85 HP/s、范围 6m，还能修友方重生信标）';
    this.hud.showToast(`🔧 ${txt}`, 2.6);
    this.hud.feed(`<span class="blue">你</span> 切换工程兵专精：<b>${spec === 'mine' ? '反坦克地雷' : '战地焊工'}</b>`);
    this.sfx.click();
    this.hud.syncPhase();
  }

  /** WOBBLE-020：工程兵（反坦克地雷专精）按 5 在脚下前方埋雷 */
  tryPlaceMine(): boolean {
    const p = this.player;
    const ps = this.playerState;
    if (!p.alive || this.state !== 'playing' || ps.chuting) return false;
    if (this.playerClass !== 'engineer') { this.hud.showToast('只有工程兵能埋反坦克地雷', 1.3); return false; }
    if (this.engineerSpec !== 'mine') { this.hud.showToast('当前专精是战地焊工（按 B 切回反坦克地雷）', 1.5); return false; }
    if (this.mineCooldown > 0) { this.hud.showToast(`地雷冷却中 ${this.mineCooldown.toFixed(1)}s`, 1.2); return false; }
    const own = this.mines.filter((m) => m.team === BLUE && m.ownerId === p.id).length;
    if (own >= MINE_MAX_OWN) { this.hud.showToast(`最多同时埋 ${MINE_MAX_OWN} 颗地雷（等旧的被引爆或失效）`, 1.5); return false; }
    const fx = -Math.sin(ps.yaw), fz = -Math.cos(ps.yaw);
    const mx = p.pos.x + fx * 1.7, mz = p.pos.z + fz * 1.7;
    if (!MAP.inBounds(mx, mz, 2)) { this.hud.showToast('这里不能埋雷', 1.2); return false; }
    const my = this.world.ground(mx, mz);
    // 地雷外观：墨绿圆盘 + 闪烁红灯
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.52, 0.09, 14), new THREE.MeshLambertMaterial({ color: 0x3d4a33 }));
    base.position.y = 0.05;
    g.add(base);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.075, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff3b30 }));
    lamp.position.y = 0.14;
    g.add(lamp);
    g.position.set(mx, my, mz);
    this.engine.scene.add(g);
    this.mines.push({ id: this.nextMineId++, team: BLUE, x: mx, y: my, z: mz, armT: MINE_ARM_TIME, ownerId: p.id, mesh: g, lamp });
    this.minesPlaced++;
    this.mineCooldown = MINE_COOLDOWN;
    this.addScore(25, '埋设反坦克地雷', 'beacon');
    this.hud.showToast(`💣 反坦克地雷已埋设（${MINE_ARM_TIME.toFixed(1)}s 后起爆待发 · 剩余 ${MINE_MAX_OWN - own - 1} 颗 · 冷却 ${MINE_COOLDOWN}s）`, 2.0);
    this.hud.feed(`<span class="blue">你</span> 埋设了一颗 <b>反坦克地雷</b>`);
    this.sfx.click();
    return true;
  }

  private removeMine(m: (typeof this.mines)[number]): void {
    const i = this.mines.indexOf(m);
    if (i >= 0) this.mines.splice(i, 1);
    this.engine.scene.remove(m.mesh);
  }

  clearMines(): void {
    for (const m of [...this.mines]) this.removeMine(m);
    this.mines.length = 0;
  }

  /** WOBBLE-020：地雷推进——起爆延迟 / 红灯闪烁 / 敌方载具压上即炸（玩家自己 + AI 运输车都会踩） */
  private updateMines(dt: number): void {
    if (this.mineCooldown > 0) this.mineCooldown = Math.max(0, this.mineCooldown - dt);
    for (let i = this.mines.length - 1; i >= 0; i--) {
      const m = this.mines[i];
      m.armT = Math.max(0, m.armT - dt);
      // 红灯：待发后规律闪
      const blink = m.armT > 0 ? 0.35 : (Math.sin(this.time * 7 + m.id) > 0 ? 1 : 0.12);
      (m.lamp.material as THREE.MeshBasicMaterial).color.setRGB(blink, blink * 0.2 * blink, blink * 0.15 * blink);
      if (m.armT > 0) continue;
      let hitV: Vehicle | null = null;
      for (const v of this.vehicles) {
        if (!v.alive || v.team === m.team) continue;
        const sp = VEHICLE_SPECS[v.kind];
        const d = Math.hypot(v.x - m.x, v.z - m.z);
        if (d > sp.radius + 0.55) continue;
        if (Math.abs(v.y - m.y) > 2.4) continue;
        hitV = v; break;
      }
      if (!hitV) continue;
      const owner = this.units[m.ownerId] ?? null;
      const ownerIsPlayer = !!owner?.isPlayer;
      const pos = new THREE.Vector3(m.x, m.y + 0.4, m.z);
      this.removeMine(m);
      const wasAlive = hitV.alive;
      this.explode(pos, m.team, ownerIsPlayer, m.ownerId, { radius: 5.6, maxDmg: 120, vehicleMult: 4.2 });
      this.effects.spawnBurst(pos, 0xffb347, 8, 7, 0.14, 0.36, 11);
      if (ownerIsPlayer) {
        this.hud.showToast('💥 反坦克地雷起爆！', 1.4);
        this.hud.feed(`<span class="blue">你</span> 的反坦克地雷炸中了 <span class="red">${TEAM_NAMES[hitV.team]}${VEHICLE_SPECS[hitV.kind].name}</span>`);
        if (wasAlive && !hitV.alive) {
          this.mineKills++;
          this.addScore(150, `地雷摧毁 ${VEHICLE_SPECS[hitV.kind].name}`, 'kill');
          this.hud.killPopup(`地雷摧毁 ${VEHICLE_SPECS[hitV.kind].name}！`, false);
        }
      } else if (hitV.team === BLUE) {
        this.hud.feed(`<span class="red">敌方地雷</span> 炸中了我方 ${VEHICLE_SPECS[hitV.kind].name}`);
      } else {
        this.hud.feed(`<span class="blue">我方地雷</span> 炸中了 <span class="red">${TEAM_NAMES[hitV.team]}${VEHICLE_SPECS[hitV.kind].name}</span>`);
      }
    }
  }

  /** WOBBLE-017/020：工程兵修理焊枪——按住 4：修 4.5m（焊工 6m）内最近的友方受损载具，55（焊工 85）HP/s；
   *  战地焊工专精还能修友方受损重生信标（4.5m 内 10 HP/s） */
  private updateEngineerRepair(dt: number): void {
    const p = this.player;
    const ps = this.playerState;
    if (!p.alive || this.state !== 'playing' || ps.chuting) return;
    const weld = this.engineerSpec === 'weld';
    const rate = weld ? 85 : 55;
    const range = weld ? 6.2 : 4.5;
    this.engRepairToastT -= dt;
    let best: Vehicle | null = null;
    let bestD = range;
    for (const v of this.vehicles) {
      if (!v.alive || v.team !== BLUE || v.id === this.playerVehicleId) continue;
      const sp = VEHICLE_SPECS[v.kind];
      const d = Math.hypot(v.x - p.pos.x, v.z - p.pos.z) - sp.radius;
      if (d < bestD) { bestD = d; best = v; }
    }
    if (!best) {
      // 战地焊工：没有可修的车 → 看有没有受损的友方重生信标
      if (weld) {
        let bb: Beacon | null = null;
        let bd = 4.5;
        for (const b of this.beacons) {
          if (b.team !== BLUE || b.hp >= BEACON_HP || b.t <= 0) continue;
          const d = Math.hypot(b.x - p.pos.x, b.z - p.pos.z);
          if (d < bd) { bd = d; bb = b; }
        }
        if (bb) {
          const before = bb.hp;
          bb.hp = Math.min(BEACON_HP, bb.hp + 10 * dt);
          this.beaconRepairTotal += bb.hp - before;
          if (this.effects.visualChance(0.4)) this.effects.spawnBurst(_v1.set(bb.x + (visualRandom() - 0.5) * 0.5, bb.y + 0.9 + visualRandom() * 0.5, bb.z + (visualRandom() - 0.5) * 0.5), 0x9fe8ff, 2, 2.6, 0.06, 0.26, 5);
          if (bb.hp >= BEACON_HP - 0.01) {
            bb.hp = BEACON_HP;
            this.addScore(15, '修好重生信标', 'repair');
            this.hud.showToast('✅ 重生信标 修好了！', 1.3);
            this.hud.feed(`<span class="blue">你</span> 修好了友方重生信标`);
            this.engRepairToastT = 1.2;
          } else if (this.engRepairToastT <= 0) {
            this.hud.showToast(`🔧 修理信标中… ${Math.ceil(bb.hp)}/${BEACON_HP}`, 0.5);
            this.engRepairToastT = 0.42;
          }
          return;
        }
      }
      if (this.engRepairToastT <= 0) {
        this.hud.showToast(weld ? '附近没有可修理的友方载具/信标（靠近 6.2m 内按住 4）' : '附近没有可修理的友方载具（靠近到 4.5m 内按住 4）', 1.5);
        this.engRepairToastT = 1.6;
      }
      return;
    }
    const sp = VEHICLE_SPECS[best.kind];
    if (best.hp >= sp.maxHp) {
      if (this.engRepairToastT <= 0) { this.hud.showToast(`${sp.name} 完好无损 · 不需要修理`, 1.3); this.engRepairToastT = 1.6; }
      return;
    }
    const before = best.hp;
    best.hp = Math.min(sp.maxHp, best.hp + rate * dt);
    this.engineerRepairTotal += best.hp - before;
    best.lastHitT = this.time - 3;
    if (this.effects.visualChance(0.55)) {
      this.effects.spawnBurst(_v1.set(best.x + (visualRandom() - 0.5) * 1.4, best.y + 1.0 + visualRandom() * 0.5, best.z + (visualRandom() - 0.5) * 1.4), 0xffd27a, 2, 3.4, 0.05, 0.24, 7);
    }
    if (best.hp >= sp.maxHp - 0.01) {
      best.hp = sp.maxHp;
      this.engineerRepairs++;
      this.addScore(10, `修好${sp.name}`, 'repair');
      this.hud.showToast(`✅ ${sp.name} 修好了！`, 1.4);
      this.hud.feed(`<span class="blue">你</span> 修好了 ${sp.name}`);
      this.engRepairToastT = 1.2;
      return;
    }
    if (this.engRepairToastT <= 0) {
      this.hud.showToast(`🔧 修理中… ${sp.name} ${Math.ceil(best.hp)}/${sp.maxHp}`, 0.5);
      this.engRepairToastT = 0.42;
    }
  }

  /** WOBBLE-017：火箭弹飞行探测——墙 / 可破坏掩体 / 敌方士兵 / 敌方载具，返回最近命中距离 */
  private rocketProbeHit(from: THREE.Vector3, dir: THREE.Vector3, maxT: number, team: Team): number | null {
    let best: number | null = null;
    const take = (t: number | null | undefined) => { if (t !== null && t !== undefined && t >= 0 && t <= maxT && (best === null || t < best)) best = t; };
    const wh = this.world.raycast(from, dir, maxT);
    take(wh ? wh.t : null);
    const dHit = this.raycastDestructibles(from, dir, maxT);
    take(dHit ? dHit.t : null);
    const sHit = this.raycastSoldiers(from, dir, maxT, team);
    take(sHit ? sHit.t : null);
    const vHit = this.raycastVehicles(from, dir, maxT, team);
    take(vHit ? vHit.t : null);
    return best;
  }

  private ensureMedkitFx(): void {
    if (this.medkitFx) return;
    this.medkitFx = {
      baseGeo: new THREE.BoxGeometry(0.56, 0.2, 0.42),
      crossGeo: new THREE.BoxGeometry(0.34, 0.06, 0.11),
      ringGeo: new THREE.RingGeometry(0.5, 0.62, 22),
      mats: {
        [BLUE]: new THREE.MeshLambertMaterial({ color: 0xe9eef3 }),
        [RED]: new THREE.MeshLambertMaterial({ color: 0xe9eef3 }),
      },
      crossMats: {
        [BLUE]: new THREE.MeshLambertMaterial({ color: 0x2ecc71, emissive: 0x27d17a, emissiveIntensity: 0.95 }),
        [RED]: new THREE.MeshLambertMaterial({ color: 0xff7b56, emissive: 0xff6a3c, emissiveIntensity: 0.95 }),
      },
      ringMats: {
        [BLUE]: new THREE.MeshBasicMaterial({ color: 0x3ee08a, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
        [RED]: new THREE.MeshBasicMaterial({ color: 0xff8a5c, transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }),
      },
    };
  }

  /** WOBBLE-013：放置战地医疗包（5m 内队友+自己持续回血；同队最多 4 个） */
  placeMedkit(team: Team, x: number, z: number, ownerId: number, y?: number): void {
    this.ensureMedkitFx();
    const fx = this.medkitFx!;
    const gy = y ?? this.world.ground(x, z);
    const mesh = new THREE.Group();
    mesh.position.set(x, gy, z);
    const base = new THREE.Mesh(fx.baseGeo, fx.mats[team]);
    base.position.y = 0.12;
    mesh.add(base);
    // 发光十字（两片薄盒）悬在包上方缓慢旋转
    const cross = new THREE.Group();
    const a = new THREE.Mesh(fx.crossGeo, fx.crossMats[team]);
    const b = new THREE.Mesh(fx.crossGeo, fx.crossMats[team]);
    b.rotation.z = Math.PI / 2;
    cross.add(a); cross.add(b);
    cross.position.y = 0.55;
    mesh.add(cross);
    const ring = new THREE.Mesh(fx.ringGeo, fx.ringMats[team]);
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = 0.14;
    mesh.add(ring);
    this.engine.scene.add(mesh);
    const id = this.nextMedkitId++;
    this.medkits.push({ id, team, x, y: gy, z, t: MEDKIT_LIFETIME, ownerId, mesh, cross });
    this.medkitsPlaced++;
    if (this.units[ownerId]?.isPlayer) this.playerMedkitsPlaced++;
    const same = this.medkits.filter((m) => m.team === team);
    while (same.length > 4) {
      const old = same.shift()!;
      this.removeMedkit(old);
    }
  }

  private removeMedkit(m: (typeof this.medkits)[number]): void {
    const i = this.medkits.indexOf(m);
    if (i >= 0) this.medkits.splice(i, 1);
    m.mesh.parent?.remove(m.mesh);
  }

  clearMedkits(): void {
    for (const m of [...this.medkits]) this.removeMedkit(m);
    this.medkits.length = 0;
  }

  /** WOBBLE-013：玩家（突击兵）按 4 放下战地医疗包 */
  tryPlaceMedkit(): boolean {
    const ps = this.playerState;
    const p = this.player;
    if (!p.alive) return false;
    if (this.playerClass !== 'assault') { this.hud.showToast('只有突击兵携带战地医疗包', 1.3); return false; }
    if (ps.chuting) return false;
    if (ps.medkitCooldown > 0) { this.hud.showToast(`医疗包冷却中 ${ps.medkitCooldown.toFixed(1)}s`, 1.2); return false; }
    this.placeMedkit(BLUE, p.pos.x + Math.sin(ps.yaw) * 1.0, p.pos.z + Math.cos(ps.yaw) * 1.0, p.id, p.pos.y);
    ps.medkitCooldown = MEDKIT_COOLDOWN * this.squadSpec().gadgetCdK;
    this.addScore(20, '放下战地医疗包', 'beacon');
    this.hud.showToast(`⚕ 战地医疗包已放下：${MEDKIT_RADIUS}m 内队友持续回血（${MEDKIT_LIFETIME} 秒）`, 2.2);
    this.hud.feed(`<span class="blue">你</span> 放下了战地医疗包（${MEDKIT_RADIUS}m 范围回血）`);
    this.sfx.click();
    return true;
  }

  /** WOBBLE-013：每帧推进医疗包——寿命 / 动画 / 治疗玩家与 AI / AI 突击兵自动放包 */
  private updateMedkits(dt: number): void {
    for (let i = this.medkits.length - 1; i >= 0; i--) {
      const m = this.medkits[i];
      m.t -= dt;
      if (m.t <= 0) { this.removeMedkit(m); continue; }
      m.cross.rotation.y += dt * 2.2;
      m.cross.position.y = 0.55 + Math.sin(this.time * 3.4 + m.id) * 0.07;
    }
    const heal = MEDKIT_HPS * dt;
    const p = this.player;
    // 玩家：站在己方医疗包 5m 内 + 未满血 → 持续回血（战斗中也能回，这是和医疗兵光环的区别）
    let playerHealedNow = false;
    if (p.alive && this.state === 'playing' && p.health < 100) {
      for (const m of this.medkits) {
        if (m.team !== p.team) continue;
        if (Math.hypot(m.x - p.pos.x, m.z - p.pos.z) > MEDKIT_RADIUS) continue;
        const before = p.health;
        p.health = Math.min(100, p.health + heal);
        this.medkitHealTotal += p.health - before;
        playerHealedNow = true;
        if (!this.medkitPlayerHealedNow && this.time - this.medkitHealMsgT > 2.0) {
          this.medkitHealMsgT = this.time;
          this.hud.showToast('⚕ 正在被战地医疗包治疗（每秒 +9 HP）', 1.8);
        }
        break;
      }
    }
    this.medkitPlayerHealedNow = playerHealedNow;
    // AI：站在己方医疗包 5m 内 + 未满血 → 回血（只在双方交战中才会受伤，回血让其更快重返战线）
    for (const u of this.units) {
      if (!u.alive || u.isPlayer || u.health >= 100) continue;
      if (u.team !== p.team && u.team !== RED) continue;
      for (const m of this.medkits) {
        if (m.team !== u.team) continue;
        if (Math.hypot(m.x - u.pos.x, m.z - u.pos.z) > MEDKIT_RADIUS) continue;
        const before = u.health;
        u.health = Math.min(100, u.health + heal * 0.6);
        this.medkitHealTotal += u.health - before;
        break;
      }
    }
    // AI 突击兵：据点附近站位时若有队友受伤，自动放医疗包（每队最多 2 个 AI 包）
    this.medkitTickT -= dt;
    if (this.medkitTickT <= 0) {
      this.medkitTickT = 2.0;
      for (const u of this.units) {
        if (!u.alive || u.isPlayer || u.cls !== 'assault' || !u.ai) continue;
        if (u.ai.mode !== 'cover' && u.ai.mode !== 'capture') continue;
        if (this.medkits.some((m) => m.ownerId === u.id)) continue;
        const teamMeds = this.medkits.filter((m) => m.team === u.team).length;
        if (teamMeds >= 3) continue;
        let hurtAlly = false;
        for (const o of this.units) {
          if (!o.alive || o.team !== u.team || o === u) continue;
          if (o.health < 85 && Math.hypot(o.pos.x - u.pos.x, o.pos.z - u.pos.z) < 16) { hurtAlly = true; break; }
        }
        if (!hurtAlly) continue;
        if (visualRandom() > 0.55) continue;
        this.placeMedkit(u.team, u.pos.x + 0.5, u.pos.z + 0.4, u.id, u.pos.y);
      }
    }
  }

  /* ========================================================================
   * WOBBLE-015《P2-3 载具轻量版》：越野吉普 / 轻型坦克
   *   规则：每队 1 辆 AI 运输吉普（沿公路把 3 人小队送上前线后下车）+ 玩家可开的吉普/坦克
   *   驾驶：W/S 油门刹车 · A/D 转向 · 鼠标看/炮塔 · 左键车载武器 · R 修理 · E 上下车
   * ====================================================================== */

  private vehEnv(): VehiclePhysicsEnv {
    return {
      ground: (x, z) => MAP.groundHeight(x, z),
      bridge: (x, z) => MAP.bridgeSurface(x, z),
      resolve: (pos, vel, radius) => this.world.resolveCircle(pos, vel, radius),
      waterY: WATER_Y,
    };
  }

  private resetVehicles(): void {
    for (const v of this.vehicles) disposeVehicleMesh(v.mesh);
    this.vehicles = [];
    this.nextVehicleId = 1;
    this.vehPromptId = -1;
    const lineup = vehicleLineup(this.mapId);
    const env = this.vehEnv();
    for (const team of [BLUE, RED] as Team[]) {
      const spawns = computeVehicleSpawns(MAP, team, lineup);
      for (let i = 0; i < lineup.length; i++) {
        const kind = lineup[i];
        const sp = spawns[i] ?? { x: MAP.teamHome[team].x, z: MAP.teamHome[team].z, yaw: 0 };
        // 用真实碰撞体校正落点（避免刷进建筑/掩体）
        const pos = new THREE.Vector3(sp.x, 0, sp.z);
        const vel = new THREE.Vector3();
        pos.y = vehicleSurfaceY(env, sp.x, sp.z);
        this.world.resolveCircle(pos, vel, VEHICLE_SPECS[kind].radius + 0.2);
        const fy = vehicleSurfaceY(env, pos.x, pos.z);
        const v = newVehicle(this.nextVehicleId++, kind, team, pos.x, pos.z, sp.yaw, fy);
        v.spawnX = pos.x;
        v.spawnZ = pos.z;
        v.y = fy;
        this.world.scene.add(v.mesh.root);
        this.vehicles.push(v);
        this.syncVehicleVisual(v, 0);
      }
    }
  }

  /** WOBBLE-015：每队 1 辆吉普配 3 名 AI 乘员（司机 + 2 乘客），沿公路开往该小队目标据点附近再下车 */
  private setupAiCrews(): void {
    if (this.mapId !== 'ridge') return; // 断岭边境公路网完整，AI 运输车只在断岭启用
    for (const team of [BLUE, RED] as Team[]) {
      const jeep = this.vehicles.find((v) => v.team === team && v.kind === 'jeep' && !v.aiUsed);
      if (!jeep) continue;
      const sqs = (this.aiCtx.squads ?? []).filter((s) => s.team === team);
      // 优先让打 C 中桥的小队坐车（主路直通桥头）
      const sq = sqs.find((s) => s.targetPoint === 2) ?? sqs.find((s) => s.targetPoint >= 0);
      if (!sq || sq.targetPoint < 0) continue;
      const tp = MAP.points[sq.targetPoint];
      if (!tp) continue;
      const route = findRoadPath(MAP, { x: jeep.x, z: jeep.z }, { x: tp.x, z: tp.z });
      if (!route || route.length < 2) continue;
      // WOBBLE-015：医疗兵不坐运输车（要留在步兵线救人）；优先本队非医疗兵，凑不齐再从全队补
      const pool = this.units
        .filter((u) => !u.isPlayer && u.alive && u.team === team && u.ai && u.cls !== 'medic')
        .sort((a, b) => (a.ai?.squadId === sq.id ? 0 : 1) - (b.ai?.squadId === sq.id ? 0 : 1) || Math.hypot(a.pos.x - jeep.x, a.pos.z - jeep.z) - Math.hypot(b.pos.x - jeep.x, b.pos.z - jeep.z));
      const sqPool = pool.filter((u) => u.ai?.squadId === sq.id);
      const mates = sqPool.length >= 3 ? sqPool.slice(0, 3) : [...sqPool, ...pool.filter((u) => u.ai?.squadId !== sq.id)].slice(0, 3);
      if (mates.length < 2) continue;
      jeep.aiUsed = true;
      jeep.crew = mates.map((m) => m.id);
      // WOBBLE-019：运输车按座位入座 —— 0 驾驶 / 1 副驾机枪位（AI 机枪手）/ 2 后座
      jeep.seats = new Array(VEHICLE_SPECS.jeep.seats).fill(-1);
      for (let si = 0; si < Math.min(mates.length, jeep.seats.length); si++) jeep.seats[si] = mates[si].id;
      jeep.driverId = mates[0].id;
      jeep.aiRoute = route;
      jeep.aiWp = 1;
      jeep.aiStuckT = 0;
      jeep.aiDone = false;
      jeep.yaw = Math.atan2(-(route[1].x - jeep.x), -(route[1].z - jeep.z));
      jeep.y = vehicleSurfaceY(this.vehEnv(), jeep.x, jeep.z);
      for (const m of mates) if (m.rig) m.rig.root.visible = false;
    }
  }

  vehicleById(id: number): Vehicle | null {
    for (const v of this.vehicles) if (v.id === id) return v;
    return null;
  }

  /** 玩家当前驾驶的载具（无 / 已毁 / 已被抢走 → null） */
  playerVehicle(): Vehicle | null {
    if (this.playerVehicleId < 0) return null;
    const v = this.vehicleById(this.playerVehicleId);
    if (!v || !v.alive) return null;
    return v;
  }

  /** WOBBLE-019：座位表不变量 —— seats 权威、driverId = 0 号座、crew = 所有 AI 乘员；清掉阵亡占用 */
  private syncVehicleSeats(v: Vehicle): void {
    const sp = VEHICLE_SPECS[v.kind];
    if (!v.seats || v.seats.length !== sp.seats) {
      const ns: number[] = new Array(sp.seats).fill(-1);
      if (v.seats) for (let i = 0; i < Math.min(v.seats.length, sp.seats); i++) ns[i] = v.seats[i];
      v.seats = ns;
    }
    for (let i = 0; i < v.seats.length; i++) {
      const uid = v.seats[i];
      if (uid >= 0) { const u = this.units[uid]; if (!u || !u.alive) v.seats[i] = -1; }
    }
    v.driverId = v.seats[0];
    v.crew = v.seats.filter((uid) => uid >= 0 && !this.units[uid]?.isPlayer);
  }

  private isUnitRiding(unitId: number): boolean {
    for (const v of this.vehicles) {
      if (!v.alive) continue;
      if (v.seats?.includes(unitId) || v.crew.includes(unitId)) return true;
    }
    return false;
  }

  /** 离 (x,z) 最近的可上车载具（无人驾驶、存活；maxDist 是到车体边沿的余量） */
  nearestVehicle(x: number, z: number, maxDist: number): Vehicle | null {
    let best: Vehicle | null = null;
    let bd = maxDist;
    for (const v of this.vehicles) {
      if (!v.alive || v.driverId >= 0) continue;
      const d = Math.hypot(v.x - x, v.z - z) - VEHICLE_SPECS[v.kind].radius;
      if (d < bd) { bd = d; best = v; }
    }
    return best;
  }

  /** HUD 提示用：当前可上车的载具（无则 null） */
  vehiclePrompt(): Vehicle | null {
    if (this.playerVehicleId >= 0 || this.vehPromptId < 0) return null;
    const v = this.vehicleById(this.vehPromptId);
    return v && v.alive && v.driverId < 0 ? v : null;
  }

  tryBoardVehicle(): boolean {
    const p = this.player;
    if (!p.alive || this.playerVehicleId >= 0) return false;
    const v = this.nearestVehicle(p.pos.x, p.pos.z, 3.4);
    if (!v) return false;
    return this.boardVehicle(v.id, false);
  }

  boardVehicle(id: number, force = false): boolean {
    const v = this.vehicleById(id);
    if (!v || !v.alive) return false;
    const p = this.player;
    if (p.isPlayer && this.state !== 'playing' && !force) return false;
    if (!force && Math.hypot(p.pos.x - v.x, p.pos.z - v.z) > VEHICLE_SPECS[v.kind].radius + 2.4) return false;
    if (v.driverId >= 0 && v.driverId !== p.id) return false;
    const sp = VEHICLE_SPECS[v.kind];
    // 玩家抢了 AI 运输车：原乘员被赶下车（恢复步兵 AI）
    if (v.crew.length) {
      const crew = [...v.crew];
      v.crew = [];
      v.aiRoute = null;
      const rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
      const tmp = new THREE.Vector3(), tv = new THREE.Vector3();
      let ci = 1;
      for (const uid of crew) {
        const u = this.units[uid];
        if (!u || !u.alive) continue;
        const side = (ci % 2 === 0 ? 1 : -1) * (sp.radius + 1.2 + Math.floor(ci / 2) * 1.1);
        tmp.set(v.x + rx * side, v.y, v.z + rz * side); tv.set(0, 0, 0);
        this.world.resolveCircle(tmp, tv, 0.5);
        u.pos.set(tmp.x, this.world.support(tmp.x, tmp.z, v.y + 1.2), tmp.z);
        u.vel.set(0, 0, 0);
        u.grounded = true;
        u.spawnProtect = Math.max(u.spawnProtect, 1.0);
        if (u.rig) u.rig.root.visible = true;
        ci++;
      }
    }
    v.driverId = p.id;
    // WOBBLE-019：玩家坐 0 号驾驶座，其余座位空出
    v.seats = new Array(sp.seats).fill(-1);
    v.seats[0] = p.id;
    v.crew = [];
    this.playerSeat = 0;
    this.playerVehicleId = v.id;
    this.vehState = { cooldown: 0, ammo: sp.mag, reloadT: 0, blockedToastT: 0, repairT: 0 };
    const ps = this.playerState;
    ps.chuting = false; ps.crouch = false; ps.crouchAmt = 0; ps.ads = false; ps.adsAmt = 0; ps.sprinting = false;
    ps.pitch = clamp(ps.pitch, -0.42, 0.3);
    ps.reloading = false;
    if (p.rig) p.rig.root.visible = false;
    this.vmRoot.visible = false;
    this.vehicleSpawnsUsed++;
    this.sfx.click();
    this.hud.showToast(`已上车：${sp.name} · W/S 油门刹车 · A/D 转向 · 左键 ${sp.weaponName} · Q 换座（${sp.seatShort.join('/')}）· R 修理 · E 下车`, 3.0);
    return true;
  }

  /** WOBBLE-019：车内换座（Q）——驾驶 → 机枪位 → 后座 → 驾驶；跳过被 AI 占着的座 */
  cycleVehicleSeat(): void {
    const v = this.playerVehicle();
    if (!v) return;
    const sp = VEHICLE_SPECS[v.kind];
    const p = this.player;
    this.syncVehicleSeats(v);
    let ns = this.playerSeat;
    for (let k = 1; k <= sp.seats; k++) {
      const c = (this.playerSeat + k) % sp.seats;
      if (v.seats[c] === -1 || v.seats[c] === p.id) { ns = c; break; }
    }
    if (ns === this.playerSeat) { this.hud.showToast('其他座位都坐着队友（按 E 下车后队友会跟下来）', 1.5); return; }
    v.seats[this.playerSeat] = -1;
    this.playerSeat = ns;
    v.seats[ns] = p.id;
    v.driverId = v.seats[0];
    v.turretYaw = 0; v.turretPitch = 0;
    v.speed = 0;
    this.vehState = { cooldown: 0, ammo: ns === 1 ? GUNNER_WPN.mag : sp.mag, reloadT: 0, blockedToastT: 0, repairT: 0 };
    this.sfx.click();
    const wTxt = ns === 0 ? `左键 ${sp.weaponName}` : ns === 1 ? `左键 ${GUNNER_WPN.name}` : '无车载武器（随车）';
    this.hud.showToast(`换座：${sp.seatNames[ns] ?? ''} · ${wTxt}${ns !== 0 ? ' · Q 切下一座 · E 下车' : ''}`, 1.9);
  }

  /** 下车（force = 被炸下车/阵亡时静默） */
  exitVehicle(force = false): void {
    const v = this.playerVehicle();
    const p = this.player;
    if (!v) { this.playerVehicleId = -1; this.sfx.engine(false); return; }
    this.syncVehicleSeats(v);
    const si = v.seats.indexOf(p.id);
    if (si >= 0) v.seats[si] = -1;
    v.driverId = v.seats[0];
    v.speed = 0;
    v.turretYaw = 0; v.turretPitch = 0;
    // WOBBLE-019：玩家下车时 AI 乘员跟着下车（跟随玩家）
    if (v.crew.length) this.dismountCrew(v);
    this.playerSeat = 0;
    this.playerVehicleId = -1;
    this.sfx.engine(false);
    // 下车点：车体右侧 → 左侧 → 车后 → 车前（真实碰撞检测，避免卡进墙里）
    const rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
    const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
    const rad = VEHICLE_SPECS[v.kind].radius + 1.15;
    const tries: [number, number][] = [[rx * rad, rz * rad], [-rx * rad, -rz * rad], [-fx * (rad + 0.8), -fz * (rad + 0.8)], [fx * (rad + 0.8), fz * (rad + 0.8)]];
    let px = v.x + rx * rad, pz = v.z + rz * rad;
    const tmp = new THREE.Vector3(), tv = new THREE.Vector3();
    for (const [dx, dz] of tries) {
      const tx = v.x + dx, tz = v.z + dz;
      tmp.set(tx, v.y, tz); tv.set(0, 0, 0);
      this.world.resolveCircle(tmp, tv, PLAYER_RADIUS + 0.12);
      const gy = vehicleSurfaceY(this.vehEnv(), tmp.x, tmp.z);
      if (Math.hypot(tmp.x - tx, tmp.z - tz) < 0.6 && gy > WATER_Y - 0.9) { px = tmp.x; pz = tmp.z; break; }
    }
    const gy = this.world.support(px, pz, v.y + 1.2);
    p.pos.set(px, gy, pz);
    p.vel.set(0, 0, 0);
    p.grounded = true;
    p.spawnProtect = Math.max(p.spawnProtect, 0.8);
    if (p.rig) p.rig.root.visible = true;
    if (!force) { this.hud.showToast('已下车', 1.0); this.sfx.click(); }
  }

  /** 玩家在车内的每帧操控（WOBBLE-019：按座位分流——0 驾驶/主武器，1 机枪位，2 后座随车） */
  private handleVehicleInput(realDt: number, dt: number): void {
    const inp = this.engine.input;
    const ps = this.playerState;
    const p = this.player;
    const v = this.playerVehicle();
    if (!v) { this.playerVehicleId = -1; this.playerSeat = 0; this.sfx.engine(false); return; }
    const sp = VEHICLE_SPECS[v.kind];
    const seat = Math.min(this.playerSeat, sp.seats - 1);
    // 鼠标看（炮塔/车装机枪相对车体可转 ±2.35 rad）
    const sens = 0.0021;
    ps.yaw -= inp.dx * sens;
    ps.pitch = clamp(ps.pitch - inp.dy * sens, -0.48, 0.34);
    let res: { blocked: 'none' | 'slope' | 'water'; hitWall: boolean } = { blocked: 'none', hitWall: false };
    if (seat === 0) {
      // 驾驶：W 前进 / S 刹车倒车 / A 左 / D 右
      const throttle = (inp.isDown('KeyW') ? 1 : 0) - (inp.isDown('KeyS') ? 1 : 0);
      const steer = (inp.isDown('KeyA') ? 1 : 0) - (inp.isDown('KeyD') ? 1 : 0);
      const prevYaw = v.yaw;
      res = stepVehiclePhysics(v, throttle, steer, dt, this.vehEnv());
      ps.yaw += wrapAngle(v.yaw - prevYaw); // 相机跟车转向
    } else {
      // 机枪位/后座：不能开车，车缓缓停下；炮塔/机枪跟玩家视线转
      if (Math.abs(v.speed) > 0.02) res = stepVehiclePhysics(v, 0, 0, dt, this.vehEnv());
      else v.speed = 0;
    }
    const off = wrapAngle(ps.yaw - v.yaw);
    if (off > 2.35) ps.yaw = v.yaw + 2.35;
    else if (off < -2.35) ps.yaw = v.yaw - 2.35;
    v.turretYaw = wrapAngle(ps.yaw - v.yaw);
    v.turretPitch = ps.pitch;
    // 玩家位置跟车（小地图 / 占点 / 阵亡判定都按车位置算；其他 AI 看到的就是车里的你）
    p.pos.set(v.x, v.y + 0.15, v.z);
    p.vel.set(0, 0, 0);
    p.grounded = true;
    p.yaw = ps.yaw + Math.PI;
    ps.ads = false; ps.adsAmt = 0; ps.sprinting = false; ps.crouch = false; ps.chuting = false;
    ps.bobAmt = 0;
    ps.reloading = false;
    // 阻挡提示（坡太陡 / 水深）
    this.vehState.blockedToastT = Math.max(0, this.vehState.blockedToastT - dt);
    if (res.blocked !== 'none' && seat === 0 && inp.isDown('KeyW') && this.vehState.blockedToastT <= 0) {
      this.hud.showToast(res.blocked === 'slope' ? '坡太陡，车上不去 —— 绕路或按 E 下车步行' : '前面水深过不去 —— 走桥或浅滩', 1.5);
      this.vehState.blockedToastT = 2.4;
    }
    // 本座位的车载武器（0 = 主武器 / 1 = 车装机枪 / 2 = 无）
    const gunner = seat === 1;
    const hasWpn = seat <= 1;
    const wInterval = gunner ? GUNNER_WPN.fireInterval : sp.fireInterval;
    const wMag = gunner ? GUNNER_WPN.mag : sp.mag;
    const wReload = gunner ? GUNNER_WPN.reload : sp.reload;
    this.vehState.cooldown = Math.max(0, this.vehState.cooldown - dt);
    if (hasWpn) {
      if (this.vehState.reloadT > 0) {
        this.vehState.reloadT -= dt;
        if (this.vehState.reloadT <= 0) this.vehState.ammo = wMag;
      } else if (this.vehState.ammo <= 0) {
        // 打空即装填（坦克 mag=1：每发都装填；机枪 180/80 发打空后也走这里）
        this.vehState.reloadT = wReload;
        this.sfx.reload(wReload);
      }
      if (inp.fireDown && this.vehState.cooldown <= 0 && this.vehState.reloadT <= 0 && this.vehState.ammo > 0) {
        this.vehState.cooldown = wInterval;
        this.vehState.ammo--;
        this.fireVehicleWeapon(v, sp, gunner);
      }
    }
    v.ammo = this.vehState.ammo; v.reloadT = this.vehState.reloadT;
    // R 修理（按住每秒 +34 HP，冒蓝火花；任何座位都能修）
    if (inp.isDown('KeyR') && v.hp < v.maxHp) {
      v.hp = Math.min(v.maxHp, v.hp + 34 * dt);
      this.vehState.repairT += dt;
      if (this.vehState.repairT > 0.32) {
        this.vehState.repairT = 0;
        this.effects.spawnBurst(_cv1.set(v.x - Math.sin(v.yaw) * 0.4, v.y + 1.3, v.z - Math.cos(v.yaw) * 0.4), 0x9fe8ff, 3, 2.6, 0.08, 0.3, 4);
      }
    } else this.vehState.repairT = 0;
    // Q 换座 / E 下车
    if (inp.pressed('KeyQ')) this.cycleVehicleSeat();
    if (inp.pressed('KeyE')) { this.exitVehicle(); return; }
    // 引擎声（音调随速度）
    this.sfx.engine(true, clamp(Math.abs(v.speed) / sp.maxSpeed, 0, 1));
    // 撞墙震动 + 自然衰减
    if (res.hitWall && Math.abs(v.speed) > 2.5) ps.shake = Math.min(1.1, ps.shake + 0.16);
    ps.shake = Math.max(0, ps.shake - realDt * (1.4 + ps.shake * 2.4));
  }

  /** 车载武器开火：驾驶座 = 吉普车载机枪 / 坦克主炮；WOBBLE-019：1 号机枪位 = 车装机枪（GUNNER_WPN） */
  private fireVehicleWeapon(v: Vehicle, sp: (typeof VEHICLE_SPECS)[VehicleKind], gunner = false): void {
    const p = this.player;
    const ps = this.playerState;
    const light = gunner || sp.kind === 'jeep';
    const wDmg = gunner ? GUNNER_WPN.damage : sp.damage;
    const wSplash = gunner ? 0 : sp.splash;
    const wSplashDmg = gunner ? 0 : sp.splashDamage;
    const wRange = gunner ? GUNNER_WPN.range : sp.range;
    v.cooldown = gunner ? GUNNER_WPN.fireInterval : sp.fireInterval;
    this.vehicleShots++;
    v.fireFlash = 1;
    v.recoil = gunner ? 0.4 : 1;
    v.mesh.root.updateMatrixWorld(true);
    const muzzle = new THREE.Vector3();
    v.mesh.muzzle.getWorldPosition(muzzle);
    const camPos = this.engine.camera.position;
    const lookDir = this.getLookDir(new THREE.Vector3());
    const range = wRange;
    // 准星目标点：相机 → 准星射线打到的东西（炮口再指向它）
    const wCam = this.world.raycast(camPos, lookDir, range);
    const aim = camPos.clone().addScaledVector(lookDir, wCam ? wCam.t : range);
    const dir = aim.sub(muzzle);
    if (dir.lengthSq() < 1.0) dir.copy(lookDir);
    dir.normalize();
    const sdir = this.applySpread(dir, light ? (gunner ? 0.018 : 0.016) : 0.0025);
    // 炮口焰 + 音效
    this.effects.spawnBurst(muzzle, 0xffd27a, light ? 3 : 10, light ? 5 : 9, light ? 0.08 : 0.22, 0.12, 3);
    const dCam = camPos.distanceTo(muzzle);
    if (light) this.sfx.shoot('rifle', dCam, this.panOf(muzzle));
    else { this.sfx.explosion(Math.max(6, dCam * 0.5), this.panOf(muzzle)); ps.shake = Math.min(1.4, ps.shake + 0.55); }
    // 射线：世界 / 士兵 / 敌方载具，取最近
    const wHit = this.world.raycast(muzzle, sdir, range);
    const wT = wHit ? wHit.t : range;
    const sHit = this.raycastSoldiers(muzzle, sdir, wT, p.team);
    const sT = sHit ? sHit.t : Infinity;
    const vHit = this.raycastVehicles(muzzle, sdir, Math.min(wT, sT), p.team);
    const vT = vHit ? vHit.t : Infinity;
    const tMin = Math.min(wT, sT, vT);
    const end = muzzle.clone().addScaledVector(sdir, tMin);
    if (wSplash > 0) {
      // 主炮：命中点爆炸（半径内步兵 + 载具全吃伤害；自己的车不会被自己的炮弹震伤）
      this.effects.spawnTracer(muzzle, end, 0xffe27a, 300, 0.1);
      this.explode(end, p.team, true, p.id, { radius: wSplash, maxDmg: wSplashDmg });
      this.effects.spawnBurst(end, 0xffb347, 9, 7, 0.16, 0.35, 10);
      if (vHit && vT <= wT && vT <= sT) this.effects.spawnBurst(end, 0xffd27a, 6, 6, 0.12, 0.3, 10);
    } else {
      this.effects.spawnTracer(muzzle, end, 0xffe27a, 330, 0.075);
      if (vHit && vT <= wT && vT <= sT) {
        this.effects.spawnBurst(end, 0xd8d0bd, 4, 5, 0.09, 0.3, 10);
        this.damageVehicle(vHit.v, wDmg * VEHICLE_SPECS[vHit.v.kind].bulletK * 1.35, p, 'gun');
        this.hud.hitMarker(false);
        this.sfx.hit(false);
      } else if (sHit && sT <= wT) {
        this.effects.spawnBurst(end, sHit.head ? 0xffd23f : 0xffffff, 3, 4.4, 0.075, 0.3, 10);
        this.hud.hitMarker(sHit.head);
        this.sfx.hit(sHit.head);
        this.damageUnit(sHit.unit, wDmg, p, { headshot: sHit.head, dir: sdir, impulse: 6.5 });
      } else if (wHit && this.effects.visualChance(0.6)) {
        this.effects.spawnBurst(end, 0xd8d0bd, 2, 2.8, 0.07, 0.26, 9);
      }
      // 车载机枪压制：近失弹（AI 会找掩体/趴下）
      this.applyNearMiss(muzzle, sdir, tMin, p, sHit?.unit ?? null);
    }
  }

  /** 射线检测敌方载具（圆柱近似：半径 × 高度） */
  private raycastVehicles(origin: THREE.Vector3, dir: THREE.Vector3, maxT: number, shooterTeam: Team): { v: Vehicle; t: number } | null {
    let best: Vehicle | null = null;
    let bestT = maxT;
    for (const v of this.vehicles) {
      if (!v.alive || v.team === shooterTeam) continue;
      const sp = VEHICLE_SPECS[v.kind];
      const t = rayCylinder(origin, dir, v.x, v.z, sp.radius * 0.92, v.y + 0.15, v.y + sp.hitHeight);
      if (t !== null && t > 0 && t < bestT) { bestT = t; best = v; }
    }
    return best ? { v: best, t: bestT } : null;
  }

  private damageVehicle(v: Vehicle, amount: number, attacker: Unit | null, cause: 'gun' | 'explode'): void {
    if (!v.alive || amount <= 0 || this.state === 'result' || this.state === 'menu') return;
    v.hp -= amount;
    v.hitFlash = 1;
    v.lastHitT = this.time;
    if (attacker) v.lastHitBy = attacker.id;
    // WOBBLE-018：AI 运输车挨了爆炸（RPG / 主炮 / 手雷 / 油桶）→ 立刻倒车/转向规避（低血量躲得更久）
    if (cause === 'explode' && v.aiRoute && v.crew.length > 0) {
      const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
      const tx = attacker && attacker.alive ? attacker.pos.x : v.x + fx * 6;
      const tz = attacker && attacker.alive ? attacker.pos.z : v.z + fz * 6;
      this.triggerAiVehicleEvade(v, tx, tz, v.hp < v.maxHp * 0.45 ? 3.8 : 2.8);
    }
    if (this.effects.visualChance(cause === 'explode' ? 0.8 : 0.3)) {
      this.effects.spawnBurst(_cv1.set(v.x + (visualRandom() - 0.5) * 1.2, v.y + 1.1 + visualRandom() * 0.6, v.z + (visualRandom() - 0.5) * 1.2), 0xffc266, 3, 4.5, 0.08, 0.28, 10);
    }
    if (v.hp <= 0) this.destroyVehicle(v, attacker);
  }

  private destroyVehicle(v: Vehicle, attacker: Unit | null): void {
    if (!v.alive) return;
    const sp = VEHICLE_SPECS[v.kind];
    v.alive = false;
    v.hp = 0;
    v.speed = 0;
    v.respawnT = sp.respawn;
    v.mesh.root.visible = false;
    // 殉爆：波及周围步兵（含车主）与邻近载具
    this.explode(new THREE.Vector3(v.x, v.y + 1.1, v.z), v.team, false, attacker?.id ?? -1, {
      radius: sp.kind === 'tank' ? 8.0 : 6.8,
      maxDmg: sp.kind === 'tank' ? 135 : 110,
      skipVehicleId: v.id,
    });
    // WOBBLE-019：车上所有座位的人（AI + 玩家）一起炸死
    const crew = v.seats ? v.seats.filter((uid) => uid >= 0) : [...v.crew];
    if (v.driverId >= 0 && !crew.includes(v.driverId)) crew.unshift(v.driverId);
    if (this.playerVehicleId === v.id && !crew.includes(this.player.id)) crew.push(this.player.id);
    if (v.seats) v.seats.fill(-1);
    v.driverId = -1;
    v.crew = [];
    v.aiRoute = null;
    for (const uid of crew) {
      const u = this.units[uid];
      if (!u || !u.alive) continue;
      if (u.isPlayer) {
        this.playerVehicleId = -1;
        this.playerSeat = 0;
        this.sfx.engine(false);
        this.hud.showToast(`💥 你的${sp.name}被摧毁了！`, 2.0);
        this.killUnit(u, attacker, { headshot: false, cause: 'explode', impulse: 8 });
      } else {
        this.killUnit(u, attacker, { headshot: false, cause: 'explode' });
      }
    }
    if (attacker && attacker.isPlayer) {
      this.vehicleKills++;
      this.addScore(150, `摧毁 ${sp.name}`, 'kill');
      this.hud.killPopup(`摧毁 ${sp.name}！`, false);
      this.hud.feed(`<span class="blue">你</span> 摧毁了 <span class="red">${TEAM_NAMES[v.team]}${sp.name}</span>`);
    } else if (v.team === BLUE) {
      this.hud.feed(`<span class="red">敌方</span> 摧毁了 <span class="blue">我方${sp.name}</span>`);
    } else {
      this.hud.feed(`<span class="blue">我方</span> 摧毁了一辆 <span class="red">${sp.name}</span>`);
    }
    if (v.team === BLUE) this.hud.showToast(`⚠ 我方${sp.name}被摧毁（${Math.round(sp.respawn)} 秒后在基地重新部署）`, 2.0);
  }

  private respawnVehicle(v: Vehicle): void {
    const env = this.vehEnv();
    const pos = new THREE.Vector3(v.spawnX, 0, v.spawnZ);
    const vel = new THREE.Vector3();
    pos.y = vehicleSurfaceY(env, pos.x, pos.z);
    this.world.resolveCircle(pos, vel, VEHICLE_SPECS[v.kind].radius + 0.2);
    const fy = vehicleSurfaceY(env, pos.x, pos.z);
    v.x = pos.x; v.z = pos.z; v.y = fy; v.floorY = fy;
    v.yaw = v.spawnYaw; v.speed = 0; v.pitch = 0; v.roll = 0;
    v.hp = v.maxHp; v.alive = true; v.driverId = -1; v.crew = []; v.aiRoute = null; v.aiWp = 0; v.aiStuckT = 0; v.aiDone = false;
    v.aiEvadeT = 0; v.aiEvadeX = 0; v.aiEvadeZ = 0; v.aiEvadeCd = 0;
    v.seats = new Array(VEHICLE_SPECS[v.kind].seats).fill(-1);
    v.cooldown = 0; v.ammo = VEHICLE_SPECS[v.kind].mag; v.reloadT = 0;
    v.hitFlash = 0; v.fireFlash = 0; v.recoil = 0; v.lastBlocked = 'none';
    v.hitFlash = 0;
    v.mesh.root.visible = true;
    this.syncVehicleVisual(v, 0);
    if (v.team === BLUE) this.hud.feed(`<span class="blue">我方${VEHICLE_SPECS[v.kind].name}</span> 已在基地重新部署`);
  }

  /** 每帧载具更新：重刷计时 / AI 司机 / 乘员位置 / 碾压 / 低血冒烟 / 视觉同步 / AI 反载具 */
  /** WOBBLE-018：被压制小队补充 1 名 AI 工程兵（每队最多 1 支被压制小队；转化后整局保留，随小队正常重生） */
  private updateAiEngineerSquads(dt: number): void {
    if (this.state !== 'playing') return;
    this.aiEngSquadTickT -= dt;
    if (this.aiEngSquadTickT > 0) return;
    this.aiEngSquadTickT = 0.9;
    const squads = this.aiCtx.squads ?? [];
    // 统计每支小队近期减员（20 秒窗口内 ≥2 人阵亡 → 被压制）
    for (const sq of squads) {
      let total = 0;
      for (const id of sq.memberIds) total += this.units[id]?.deaths ?? 0;
      const prev = this.aiSquadDeathsPrev.get(sq.id) ?? 0;
      if (total > prev) {
        const arr = this.aiSquadDeathsAt.get(sq.id) ?? [];
        for (let k = 0; k < total - prev; k++) arr.push(this.time);
        this.aiSquadDeathsAt.set(sq.id, arr);
      }
      this.aiSquadDeathsPrev.set(sq.id, total);
      const arr = (this.aiSquadDeathsAt.get(sq.id) ?? []).filter((t) => this.time - t <= 20);
      this.aiSquadDeathsAt.set(sq.id, arr);
    }
    for (const team of [BLUE, RED] as Team[]) {
      if (this.units.some((u) => !u.isPlayer && u.team === team && u.cls === 'engineer')) continue;
      let pick: (typeof squads)[number] | null = null;
      let pickN = 0;
      for (const sq of squads) {
        if (sq.team !== team || this.aiEngineerSquads.includes(sq.id)) continue;
        const n = (this.aiSquadDeathsAt.get(sq.id) ?? []).length;
        if (n >= 2 && n > pickN) { pick = sq; pickN = n; }
      }
      if (!pick) continue;
      // 选一人转工程兵：优先存活中的侦察兵（slot 3），其次任意存活非医疗兵；都不在时也允许把阵亡待重生的哨位转过去
      let member: Unit | null = null;
      let fallback: Unit | null = null;
      for (const id of pick.memberIds) {
        const u = this.units[id];
        if (!u || u.isPlayer || u.cls === 'medic') continue;
        if (!fallback) fallback = u;
        if (!u.alive) continue;
        if (u.cls === 'scout') { member = u; break; }
        if (!member) member = u;
      }
      if (!member) member = fallback;
      if (!member) continue;
      member.cls = 'engineer';
      member.ai!.rpgAmmo = 4;
      member.ai!.rpgCd = 2.2;
      if (member.rig) this.applyClassRig(member.rig, 'engineer');
      this.aiEngineerSquads.push(pick.id);
      const text = `${team === RED ? '红队' : '蓝队'}被压制小队「${pick.name}」补入 1 名工程兵 #${member.id}（RPG）`;
      this.aiEngineerLog.push({ t: Math.round(this.time * 10) / 10, type: 'convert', team, text });
      if (team === RED) {
        this.hud.feed(`<span class="red">敌方被压制小队</span> 补入 <b>工程兵</b>（扛 RPG 反坦克）`);
      } else {
        this.hud.feed(`<b style="color:#8fd3ff">我方被压制小队</b> 补入 1 名 <b>工程兵</b>（RPG 反坦克）`);
      }
    }
  }

  /** WOBBLE-018：AI 工程兵——64m 内有可见敌方载具时站定打一发 RPG（带提前量与 ±2° 散布；每发 8.5s 冷却） */
  private updateAiEngineerRockets(dt: number): void {
    if (this.state !== 'playing') return;
    for (const u of this.units) {
      if (!u.alive || u.isPlayer || !u.ai || u.cls !== 'engineer' || u.isChuting) continue;
      u.ai.rpgCd = Math.max(0, u.ai.rpgCd - dt);
      if (u.ai.rpgCd > 0 || u.ai.rpgAmmo <= 0) continue;
      if (this.isUnitRiding(u.id) || this.isReviveMedic(u.id)) continue;
      if (this.aiDowned.some((d) => d.medicId === u.id)) continue;
      const eye = _cv1.set(u.pos.x, u.pos.y + 1.5, u.pos.z);
      let bestV: Vehicle | null = null;
      let bestScore = Infinity;
      let bestDist = 0;
      for (const v of this.vehicles) {
        if (!v.alive || v.team === u.team) continue;
        const d = Math.hypot(v.x - u.pos.x, v.z - u.pos.z);
        if (d > 64 || d < 7) continue;
        if (Math.abs(v.y + 1.1 - eye.y) > 15) continue;
        const sp = VEHICLE_SPECS[v.kind];
        const to = _cv2.set(v.x, v.y + sp.hitHeight * 0.55, v.z);
        const dir = _cv3.subVectors(to, eye);
        const len = dir.length();
        if (len < 2) continue;
        dir.multiplyScalar(1 / len);
        const hit = this.world.raycast(eye, dir, len - 0.9);
        if (hit && hit.t < len - 1.6) continue;
        const score = d - (v.driverId >= 0 ? 10 : 0);
        if (score < bestScore) { bestScore = score; bestV = v; bestDist = d; }
      }
      if (!bestV) continue;
      const sp = VEHICLE_SPECS[bestV.kind];
      // 提前量：按火箭飞行时间预测车体位移
      const tFlight = bestDist / ROCKET_SPEED;
      const vfx = -Math.sin(bestV.yaw) * bestV.speed;
      const vfz = -Math.cos(bestV.yaw) * bestV.speed;
      const aimX = bestV.x + vfx * tFlight;
      const aimZ = bestV.z + vfz * tFlight;
      const aimY = bestV.y + sp.hitHeight * 0.7;
      const dl = Math.hypot(aimX - u.pos.x, aimZ - u.pos.z) || 1;
      const origin = new THREE.Vector3(u.pos.x + ((aimX - u.pos.x) / dl) * 0.9, eye.y - 0.1, u.pos.z + ((aimZ - u.pos.z) / dl) * 0.9);
      // 弹道净空：沿线采样地形支撑面，余量 < 0.32m 就先不打（改等下一个窗口，别把火箭打在坡上）
      {
        const segLen = Math.hypot(aimX - origin.x, aimY - origin.y, aimZ - origin.z);
        let blocked = false;
        for (let s = 2.0; s < segLen - 1.2; s += 1.5) {
          const k = s / segLen;
          const yy = origin.y + (aimY - origin.y) * k;
          const gx = origin.x + (aimX - origin.x) * k;
          const gz = origin.z + (aimZ - origin.z) * k;
          if (this.world.support(gx, gz, yy) > yy - 0.32) { blocked = true; break; }
        }
        if (blocked) { u.ai.rpgCd = 0.55; continue; }
      }
      const dx = aimX - origin.x, dy = aimY - origin.y, dz = aimZ - origin.z;
      const horiz = Math.hypot(dx, dz) || 1;
      // 散布：水平 ±2.2°、俯仰 ±1.2°（静止车体命中率更高，移动靶要靠预判）
      const yaw = Math.atan2(dx, dz) + (gameRandom() - 0.5) * 0.076;
      const pitch = Math.atan2(dy, horiz) + (gameRandom() - 0.5) * 0.042;
      const dir = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
      // 枪口前方 4.5m 内不能有墙/掩体（避免刚出膛就贴脸爆炸）
      if (this.world.raycast(origin, dir, 4.5)) continue;
      if (!this.rockets.spawn(origin, dir, u.team, false, u.id)) continue;
      u.ai.rpgAmmo--;
      u.ai.rpgCd = 8.5;
      this.aiRpgShots++;
      this.effects.spawnBurst(origin, 0xffd08a, 5, 4.2, 0.08, 0.24, 9);
      this.effects.spawnBurst(origin, 0xdcd6ca, 5, 1.8, 0.11, 0.5, -0.8);
      if (this.engine.camera.position.distanceTo(origin) < 85) this.sfx.rocketLaunch();
      this.aiEngineerLog.push({ t: Math.round(this.time * 10) / 10, type: 'shot', team: u.team, text: `AI 工程兵 #${u.id} 发射 RPG → ${sp.name} ${Math.round(bestDist)}m` });
      if (u.team === RED) {
        const near = this.player.alive && Math.hypot(this.player.pos.x - u.pos.x, this.player.pos.z - u.pos.z) < 58;
        if (near && this.time - this.aiEngThreatToastT > 2.6) {
          this.aiEngThreatToastT = this.time;
          this.hud.showToast('⚠ 敌方工程兵 发射了 RPG！', 1.8);
        }
        if (near) this.hud.feed(`<span class="red">敌方工程兵</span> 朝我方载具发射了 RPG`);
      } else {
        this.hud.feed(`<span class="blue">我方工程兵</span> 朝红队${sp.name}发射了 RPG`);
      }
    }
  }

  private updateVehicles(dt: number): void {
    for (const v of this.vehicles) {
      if (!v.alive) {
        if (this.state !== 'result' && this.state !== 'menu') {
          v.respawnT -= dt;
          if (v.respawnT <= 0) this.respawnVehicle(v);
        }
        continue;
      }
      v.cooldown = Math.max(0, v.cooldown - dt);
      v.reloadT = Math.max(0, v.reloadT - dt);
      // WOBBLE-019：座位表同步（阵亡乘员移出；driverId = 0 号座；crew = 所有 AI 乘员）
      this.syncVehicleSeats(v);
      // 乘员全没 → AI 路线失效
      if (v.crew.length === 0 && v.aiRoute) { v.aiRoute = null; }
      const playerDriver = v.id === this.playerVehicleId && this.playerSeat === 0;
      const playerRiding = v.id === this.playerVehicleId;
      if (!playerDriver) {
        if (v.aiRoute && v.crew.length > 0 && v.driverId >= 0) this.updateAiDrivenVehicle(v, dt);
        else if (!playerRiding && Math.abs(v.speed) > 0.02) stepVehiclePhysics(v, 0, 0, dt, this.vehEnv());
        else if (!playerRiding) v.speed = 0;
      }
      // WOBBLE-019：AI 乘员按座位贴车（隐藏其步兵模型）；玩家座位由 handleVehicleInput 维护
      {
        const spSeat = VEHICLE_SPECS[v.kind];
        const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw), rx = Math.cos(v.yaw), rz = -Math.sin(v.yaw);
        for (let si = 0; si < v.seats.length; si++) {
          const uid = v.seats[si];
          if (uid < 0) continue;
          const u = this.units[uid];
          if (!u || !u.alive || u.isPlayer) continue;
          const off = seatOffset(v.kind, si);
          const seatX = si === 0 ? -0.38 : 0.38;
          const seatZ = si === 0 ? -0.1 : 0.55;
          const ox = off.x, oz = off.z, oy = off.y;
          void seatX; void seatZ; void spSeat;
          u.pos.set(v.x + rx * ox + fx * oz, v.y + oy, v.z + rz * ox + fz * oz);
          u.vel.set(0, 0, 0);
          u.grounded = true;
          u.yaw = v.yaw + Math.PI;
          if (u.rig) u.rig.root.visible = false;
        }
      }
      // WOBBLE-019：AI 机枪手（1 号机枪位 / 后座随车）自动对视野内敌人开火
      this.updateAiGunners(v, dt);
      // 碾压：车速够快撞到敌方步兵（一次只压一个，车速略掉）
      v.ramT = Math.max(0, v.ramT - dt);
      const sp = VEHICLE_SPECS[v.kind];
      const driver = v.driverId >= 0 ? this.units[v.driverId] ?? null : null;
      if (driver && driver.alive && Math.abs(v.speed) >= sp.ramSpeed && v.ramT <= 0) {
        const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
        for (const u of this.units) {
          if (!u.alive || u.team === v.team) continue;
          if (u.isPlayer && this.playerVehicleId >= 0) continue; // 坐在自己车里不会被碾
          if (this.isUnitRiding(u.id)) continue;
          const dx = u.pos.x - v.x, dz = u.pos.z - v.z;
          const along = dx * fx + dz * fz;
          if (Math.abs(along) > sp.length * 0.5 + 0.4) continue;
          if (Math.hypot(dx, dz) > sp.radius + 0.55) continue;
          if (Math.abs(u.pos.y - v.y) > 2.2) continue;
          v.ramT = 0.5;
          v.speed *= 0.86;
          if (driver.isPlayer) this.vehicleRoadKills++;
          this.damageUnit(u, 200, driver, { headshot: false, dir: new THREE.Vector3(fx, 0, fz), impulse: 9, launch: EXPLODE_LAUNCH, cause: 'explode' });
          this.effects.spawnBurst(_cv1.set(u.pos.x, v.y + 0.5, u.pos.z), 0xffe6c2, 6, 6, 0.12, 0.3, 12);
          break;
        }
      }
      // 低血量冒烟
      if (v.hp < v.maxHp * 0.4) {
        v.smokeT += dt;
        if (v.smokeT > (v.hp < v.maxHp * 0.2 ? 0.12 : 0.3)) {
          v.smokeT = 0;
          this.effects.spawnBurst(_cv1.set(v.x + (visualRandom() - 0.5) * 0.8, v.y + sp.hitHeight * 0.75, v.z + (visualRandom() - 0.5) * 0.8), v.hp < v.maxHp * 0.2 ? 0x3a3a3a : 0x8a8a8a, 2, 1.6, 0.28, 0.9, -1.0);
        }
      }
      this.syncVehicleVisual(v, dt);
    }
    // WOBBLE-019：队友自动上车（玩家车 / 蓝队运输车空座且速度不快）
    this.updateVehiclePickup(dt);
    // AI 反载具：0.7s 一次抽检，被敌方载具吸引的 AI 步兵会扔手雷（带提前量）
    this.vehThreatT -= dt;
    if (this.vehThreatT <= 0) { this.vehThreatT = 0.7; this.updateVehicleThreat(); }
  }

  /** WOBBLE-018：AI 运输车规避机动——挨了爆炸 / 发现敌方工程兵后倒车或转向拉开距离（7s 冷却） */
  private triggerAiVehicleEvade(v: Vehicle, tx: number, tz: number, secs = 3.2): boolean {
    if (!v.alive || !v.aiRoute || v.crew.length === 0 || v.driverId < 0) return false;
    if (v.aiEvadeCd > 0) return false;
    v.aiEvadeT = Math.max(v.aiEvadeT, secs);
    v.aiEvadeX = tx;
    v.aiEvadeZ = tz;
    v.aiEvadeCd = 7.0;
    v.aiStuckT = 0;
    v.aiEvades++;
    this.aiEngineerLog.push({ t: Math.round(this.time * 10) / 10, type: 'evade', team: v.team, text: `${v.team === RED ? '红队' : '蓝队'}${VEHICLE_SPECS[v.kind].name}#${v.id} 规避机动` });
    const nearPlayer = this.player.alive && Math.hypot(this.player.pos.x - v.x, this.player.pos.z - v.z) < 62;
    if (nearPlayer && this.time - this.aiVehEvadeToastT > 4.5) {
      this.aiVehEvadeToastT = this.time;
      if (v.team === BLUE) this.hud.feed(`<b style="color:#8fd3ff">我方运输${VEHICLE_SPECS[v.kind].name}</b> 挨炸后倒车规避`);
      else this.hud.feed(`<span class="red">红队${VEHICLE_SPECS[v.kind].name}</span> 正在规避机动`);
    }
    return true;
  }

  /** AI 司机：沿道路路点开到目标附近（卡住/被挡/低血/抵达 → 全体下车变步兵） */
  private updateAiDrivenVehicle(v: Vehicle, dt: number): void {
    const route = v.aiRoute;
    if (!route) return;
    // WOBBLE-018：规避机动——先处理“倒车/转向拉开距离”，结束再回原路线
    if (v.aiEvadeCd > 0) v.aiEvadeCd = Math.max(0, v.aiEvadeCd - dt);
    let enemyEng: Unit | null = null;
    for (const e of this.units) {
      if (!e.alive || e.team === v.team || e.cls !== 'engineer') continue;
      if (this.isUnitRiding(e.id)) continue;
      if (Math.hypot(e.pos.x - v.x, e.pos.z - v.z) < 26) { enemyEng = e; break; }
    }
    if (enemyEng && v.aiEvadeT <= 0 && v.aiEvadeCd <= 0) this.triggerAiVehicleEvade(v, enemyEng.pos.x, enemyEng.pos.z, 2.8);
    if (v.aiEvadeT > 0) {
      v.aiEvadeT -= dt;
      const ax = v.x - v.aiEvadeX, az = v.z - v.aiEvadeZ;
      const al = Math.hypot(ax, az) || 1;
      // 远离威胁的方向：威胁在正前方（朝向差大）→ 倒车退出；在侧后 → 直接转向拉开
      const awayYaw = Math.atan2(-ax / al, -az / al);
      const err = wrapAngle(awayYaw - v.yaw);
      const steer = clamp(err * 2.4, -1, 1);
      const throttle = Math.abs(err) > 2.2 ? -0.9 : 0.82;
      stepVehiclePhysics(v, throttle, steer, dt, this.vehEnv());
      v.turretYaw = 0; v.turretPitch = 0;
      if (v.aiEvadeT <= 0) v.aiStuckT = 0;
      return;
    }
    const wpBefore = v.aiWp;
    // 路点推进：4.5m 内算通过（半径太大切弯会吃到路肩建筑/护栏）
    while (v.aiWp < route.length && Math.hypot(route[v.aiWp].x - v.x, route[v.aiWp].z - v.z) < 4.5) v.aiWp++;
    if (v.aiWp !== wpBefore) v.aiStuckT = 0;
    else v.aiStuckT += dt;
    const arrived = v.aiWp >= route.length;
    let throttle = 0;
    let steer = 0;
    if (!arrived) {
      const wp = route[v.aiWp];
      const dx = wp.x - v.x, dz = wp.z - v.z;
      const dist = Math.hypot(dx, dz);
      const wantYaw = Math.atan2(-dx, -dz);
      const err = wrapAngle(wantYaw - v.yaw);
      steer = clamp(err * 2.6, -1, 1);
      // 前方弯道夹角：弯越急、离弯越近 → 减速（3.4m 宽的吉普需要低速过村口直角弯）
      let turn = 0;
      if (v.aiWp + 1 < route.length) {
        const a = Math.atan2(-dx, -dz);
        const b = Math.atan2(-(route[v.aiWp + 1].x - wp.x), -(route[v.aiWp + 1].z - wp.z));
        turn = Math.abs(wrapAngle(b - a));
      }
      throttle = 1;
      if (Math.abs(err) > 0.45) throttle = 0.42;
      if (Math.abs(err) > 1.3) throttle = 0.26;
      if (dist < 15 && turn > 1.9) throttle = Math.min(throttle, 0.42);
      if (dist < 7 && turn > 1.3) throttle = Math.min(throttle, 0.3);
    }
    const res = stepVehiclePhysics(v, throttle, steer, dt, this.vehEnv());
    v.turretYaw = 0; v.turretPitch = 0;
    const last = route[route.length - 1];
    const nearGoal = arrived || (v.aiWp === route.length - 1 && Math.hypot(v.x - last.x, v.z - last.z) < 15);
    // 停车条件：抵达 / 长时间没推进到下一个路点（12s）/ 被陡坡深水拦住 / 血量过低
    // WOBBLE-018：附近有敌方工程兵或正在规避时，不卸车送人头（除非车快毁或卡死）
    const mustOut = v.hp < v.maxHp * 0.35 || res.blocked !== 'none';
    if (mustOut || (!enemyEng && v.aiEvadeT <= 0 && (nearGoal || v.aiStuckT > 12))) this.dismountCrew(v);
  }

  /** WOBBLE-019：AI 机枪手——1 号机枪位（及吉普 2 号后座）的 AI 乘员自动打视野内最近的敌人 */
  private updateAiGunners(v: Vehicle, dt: number): void {
    v.gunnerCd = Math.max(0, v.gunnerCd - dt);
    // 玩家坐在 1 号机枪位时炮塔归玩家；玩家坐驾驶座/后座时 AI 机枪手照常开火
    if (v.id === this.playerVehicleId && this.playerSeat === 1) return;
    const sp = VEHICLE_SPECS[v.kind];
    let gunner: Unit | null = null;
    let gSeat = -1;
    for (let i = 1; i < sp.seats; i++) {
      const uid = v.seats?.[i] ?? -1;
      if (uid < 0) continue;
      const u = this.units[uid];
      if (u && !u.isPlayer && u.alive) { gunner = u; gSeat = i; break; }
    }
    if (!gunner || v.gunnerCd > 0) return;
    v.mesh.root.updateMatrixWorld(true);
    const muzzle = new THREE.Vector3();
    v.mesh.muzzle.getWorldPosition(muzzle);
    const range = gSeat === 1 ? 64 : 46;
    let best: Unit | null = null;
    let bd = range;
    for (const e of this.units) {
      if (!e.alive || e.team === v.team || this.isUnitRiding(e.id)) continue;
      const d = Math.hypot(e.pos.x - v.x, e.pos.z - v.z);
      if (d > bd || d < 3) continue;
      const from = _cv1.set(muzzle.x, muzzle.y, muzzle.z);
      const to = _cv2.set(e.pos.x, e.pos.y + (e.crouched ? 0.7 : 1.15), e.pos.z);
      const dir = _cv3.subVectors(to, from);
      const len = dir.length();
      if (len < 2) continue;
      dir.multiplyScalar(1 / len);
      const hit = this.world.raycast(from, dir, len - 0.8);
      if (hit) continue;
      bd = d; best = e;
    }
    if (!best) return;
    const from = new THREE.Vector3(muzzle.x, muzzle.y, muzzle.z);
    const to = new THREE.Vector3(best.pos.x, best.pos.y + (best.crouched ? 0.7 : 1.15), best.pos.z);
    const dir = to.sub(from).normalize();
    // 散布 ±2.4° 水平 / ±1.7° 俯仰（AI 机枪手不是神枪）
    const yaw = Math.atan2(dir.x, dir.z) + (gameRandom() - 0.5) * 0.084;
    const pitch = Math.asin(clamp(dir.y, -1, 1)) + (gameRandom() - 0.5) * 0.06;
    dir.set(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
    // 炮塔视觉指向目标（与驾驶座同约定：朝向 = atan2(-dx,-dz)）
    const aimYaw = Math.atan2(-dir.x, -dir.z);
    v.turretYaw = clamp(wrapAngle(aimYaw - v.yaw), -2.35, 2.35);
    v.turretPitch = clamp(pitch, -0.35, 0.3);
    const dmg = gSeat === 1 ? 11 : 9;
    const color = v.team === BLUE ? 0xffe27a : ENEMY_TRACER_COLOR;
    this.fireHitscan(gunner, from, dir, dmg, 1.4, gSeat === 1 ? 120 : 90, color, 300, false, from);
    this.effects.spawnBurst(from, 0xffd27a, 2, 4, 0.07, 0.12, 3);
    v.fireFlash = 0.5;
    v.gunnerShots++;
    const dCam = this.engine.camera.position.distanceTo(from);
    if (dCam < 75) this.sfx.shoot('ai', dCam, this.panOf(from) * 0.8);
    v.gunnerCd = 0.15 + gameRandom() * 0.22;
  }

  /** WOBBLE-019：队友自动上车——玩家车（或蓝队载具）空着 1/2 号座且车不快时，7m 内友方 AI 步兵自动上车 */
  private updateVehiclePickup(dt: number): void {
    this.vehPickupT -= dt;
    if (this.vehPickupT > 0) return;
    this.vehPickupT = 0.35;
    const p = this.player;
    for (const v of this.vehicles) {
      if (!v.alive) continue;
      if (v.team !== p.team) continue;
      const isPlayerCar = v.id === this.playerVehicleId;
      if (!isPlayerCar && !(v.aiRoute && v.crew.length > 0)) continue;
      if (Math.abs(v.speed) > 8.5) continue;
      const sp = VEHICLE_SPECS[v.kind];
      this.syncVehicleSeats(v);
      let freeSeat = -1;
      for (let i = 1; i < sp.seats; i++) { if (v.seats[i] < 0) { freeSeat = i; break; } }
      if (freeSeat < 0) continue;
      let best: Unit | null = null;
      let bd = isPlayerCar ? 8.0 : 6.0;
      for (const u of this.units) {
        if (!u.alive || u.isPlayer || !u.ai || u.team !== v.team) continue;
        if (u.cls === 'medic') continue; // 医疗兵留在地面救人
        if (this.isUnitRiding(u.id) || this.isReviveMedic(u.id)) continue;
        if (u.ai.rallyHoldUntil > this.time) continue;
        if (this.aiDowned.some((d) => d.medicId === u.id)) continue;
        const d = Math.hypot(u.pos.x - v.x, u.pos.z - v.z);
        if (d < bd && Math.abs(u.pos.y - v.y) < 3.4) { bd = d; best = u; }
      }
      if (!best) continue;
      v.seats[freeSeat] = best.id;
      v.crew = v.seats.filter((uid) => uid >= 0 && !this.units[uid]?.isPlayer);
      if (best.rig) best.rig.root.visible = false;
      best.vel.set(0, 0, 0);
      this.vehiclePickups++;
      this.hud.feed(`<span class="blue">${best.name}</span> 上车：${sp.seatShort[freeSeat]} · ${sp.name}`);
      this.hud.showToast(`队友 ${best.name} 上车 → ${sp.seatNames[freeSeat]}`, 1.6);
      this.sfx.click();
      break; // 每拍最多上一人
    }
  }

  private dismountCrew(v: Vehicle): void {
    const crew = [...v.crew];
    v.crew = [];
    if (v.seats) v.seats.fill(-1);
    v.aiRoute = null;
    v.driverId = -1;
    v.speed = 0;
    v.aiEvadeT = 0;
    v.aiEvadeCd = 0;
    const sx = Math.cos(v.yaw), sz = -Math.sin(v.yaw);
    const tmp = new THREE.Vector3(), tv = new THREE.Vector3();
    let i = 0;
    for (const uid of crew) {
      const u = this.units[uid];
      if (!u || !u.alive) continue;
      const side = i % 2 === 0 ? -1 : 1;
      const off = VEHICLE_SPECS[v.kind].radius + 1.3 + Math.floor(i / 2) * 1.1;
      const tx = v.x + sx * side * off, tz = v.z + sz * side * off;
      tmp.set(tx, v.y, tz); tv.set(0, 0, 0);
      this.world.resolveCircle(tmp, tv, 0.5);
      const gy = this.world.support(tmp.x, tmp.z, v.y + 1.2);
      u.pos.set(tmp.x, gy, tmp.z);
      u.vel.set(0, 0, 0);
      u.grounded = true;
      u.spawnProtect = Math.max(u.spawnProtect, 1.2);
      if (u.rig) u.rig.root.visible = true;
      i++;
    }
    this.aiVehicleRuns++;
    if (v.team === BLUE && crew.length) this.hud.feed(`<span class="blue">我方运输吉普</span>停车，${crew.length} 人下车推进`);
  }

  /** AI 反载具手雷：敌方载具（有人驾驶）出现在 27m 内时，附近 AI 步兵有概率扔一颗带提前量的手雷 */
  private updateVehicleThreat(): void {
    for (const v of this.vehicles) {
      if (!v.alive || v.driverId < 0) continue;
      const fx = -Math.sin(v.yaw), fz = -Math.cos(v.yaw);
      const lead = Math.max(0, v.speed) * 0.7;
      const tx = v.x + fx * lead, tz = v.z + fz * lead;
      for (const u of this.units) {
        if (!u.alive || !u.ai || u.team === v.team) continue;
        if (this.isUnitRiding(u.id) || this.isReviveMedic(u.id)) continue;
        if ((u.ai.grenades ?? 0) <= 0 || (u.ai.grenadeCooldown ?? 0) > 0) continue;
        if ((u.ai.nadeThrowT ?? 0) > 0) continue;
        const d = Math.hypot(u.pos.x - v.x, u.pos.z - v.z);
        if (d > 27 || d < 5) continue;
        if (gameRandom() > 0.2) continue;
        // 视线：从 AI 眼睛到车体中心不能被地形/建筑完全挡住
        const from = _cv2.set(u.pos.x, u.pos.y + 1.5, u.pos.z);
        const to = _cv3.set(v.x, v.y + 1.0, v.z);
        const ray = _cv4.subVectors(to, from);
        const len = ray.length();
        if (len < 1.5) continue;
        ray.multiplyScalar(1 / len);
        const hit = this.world.raycast(from, ray, len - 1.2);
        if (hit && hit.t < len - 1.8) continue;
        if (this.aiThrowGrenade(u, tx, tz)) break; // 每次抽检最多一颗，避免一群人同帧齐扔
      }
    }
  }

  /** 载具视觉同步：位置/姿态/炮塔/轮转/受击闪白/后坐/血量变暗 */
  private syncVehicleVisual(v: Vehicle, dt: number): void {
    const root = v.mesh.root;
    root.position.set(v.x, v.y, v.z);
    root.rotation.order = 'YXZ';
    root.rotation.set(v.pitch, v.yaw, v.roll);
    v.mesh.turret.rotation.order = 'YXZ';
    v.mesh.turret.rotation.y = v.turretYaw;
    v.mesh.turret.rotation.x = v.turretPitch * (v.kind === 'tank' ? 0.9 : 0.65);
    for (const w of v.mesh.wheels) w.rotation.x = v.wheelSpin;
    if (v.kind === 'jeep' && v.mesh.wheels.length >= 2) {
      v.mesh.wheels[0].rotation.y = v.steerVis * 0.45;
      v.mesh.wheels[1].rotation.y = v.steerVis * 0.45;
    }
    v.hitFlash = Math.max(0, v.hitFlash - dt * 4);
    v.recoil = Math.max(0, v.recoil - dt * 5);
    v.fireFlash = Math.max(0, v.fireFlash - dt * 12);
    v.mesh.teamMat.emissive.setHex(v.hitFlash > 0.02 ? 0x995522 : 0x000000);
    v.mesh.body.position.z = v.recoil * (v.kind === 'tank' ? 0.24 : 0.05);
    const hpK = 0.7 + 0.3 * clamp01(v.hp / v.maxHp);
    v.mesh.mats[0].color.setRGB(hpK, hpK, hpK);
  }

  /** 驾驶载具时的跟车 TPS 相机（右后上方，遇墙/地面自动拉近） */
  private updateVehicleCamera(v: Vehicle): void {
    const ps = this.playerState;
    const cam = this.engine.camera;
    const sp = VEHICLE_SPECS[v.kind];
    this.setFov(lerp(BASE_FOV, 62, ps.adsAmt));
    this.setFog(130, 420);
    const sh = ps.shake;
    const cp = Math.cos(ps.pitch), spc = Math.sin(ps.pitch);
    const dirX = -Math.sin(ps.yaw) * cp, dirY = spc, dirZ = -Math.cos(ps.yaw) * cp;
    const rightX = Math.cos(ps.yaw), rightZ = -Math.sin(ps.yaw);
    const pivot = _cv1.set(v.x, v.y + sp.camHeight, v.z);
    const want = _cv2.set(pivot.x - dirX * sp.camDist + rightX * 0.9, pivot.y - dirY * sp.camDist + 0.5, pivot.z - dirZ * sp.camDist + rightZ * 0.9);
    const off = _cv3.subVectors(want, pivot);
    const dist = off.length();
    let camX = want.x, camY = want.y, camZ = want.z;
    if (dist > 0.001) {
      off.multiplyScalar(1 / dist);
      const hit = this.world.raycast(pivot, off, dist + 0.2);
      const d = hit ? Math.max(1.4, hit.t - 0.3) : dist;
      camX = pivot.x + off.x * d; camY = pivot.y + off.y * d; camZ = pivot.z + off.z * d;
    }
    const gcam = this.world.ground(camX, camZ) + 0.45;
    if (camY < gcam) camY = gcam;
    cam.position.set(camX + (visualRandom() - 0.5) * sh * 0.14, camY + (visualRandom() - 0.5) * sh * 0.14, camZ + (visualRandom() - 0.5) * sh * 0.14);
    cam.rotation.set(ps.pitch + (visualRandom() - 0.5) * sh * 0.035, ps.yaw + (visualRandom() - 0.5) * sh * 0.035, 0, 'YXZ');
    this.tpsCamDist = 99;
    this.tpsSelfHidden = true;
    this.aimPointValid = false;
    if (this.player.rig) this.player.rig.root.visible = false;
    this.vmRoot.visible = false;
    this.engine.updateShadow(_cv4.set(v.x, v.y, v.z));
  }

  /** 测试钩子：直接上车 / 下车 / 直线驾驶若干秒 / 直接开一炮 / 直接给载具伤害 */
  debugBoardVehicle(id: number): boolean { return this.boardVehicle(id, true); }
  debugExitVehicle(): void { this.exitVehicle(true); }
  debugDriveVehicle(id: number, seconds: number, throttle: number, steer: number, dt = 1 / 30): { x: number; z: number; y: number; yaw: number; speed: number; blocked: string; moved: number } {
    const v = this.vehicleById(id);
    if (!v || !v.alive) return { x: 0, z: 0, y: 0, yaw: 0, speed: 0, blocked: 'dead', moved: 0 };
    const x0 = v.x, z0 = v.z;
    const steps = Math.max(1, Math.round(seconds / dt));
    let blocked = 'none';
    for (let i = 0; i < steps; i++) {
      const r = stepVehiclePhysics(v, throttle, steer, dt, this.vehEnv());
      if (r.blocked !== 'none') blocked = r.blocked;
    }
    this.syncVehicleVisual(v, 0);
    return { x: v.x, z: v.z, y: v.y, yaw: v.yaw, speed: v.speed, blocked, moved: Math.hypot(v.x - x0, v.z - z0) };
  }
  debugFireVehicle(): boolean {
    const v = this.playerVehicle();
    if (!v) return false;
    const sp = VEHICLE_SPECS[v.kind];
    const gunner = this.playerSeat === 1;
    const mag = gunner ? GUNNER_WPN.mag : sp.mag;
    this.vehState.cooldown = 0; this.vehState.reloadT = 0; if (this.vehState.ammo <= 0) this.vehState.ammo = mag;
    this.vehState.ammo--;
    this.fireVehicleWeapon(v, sp, gunner);
    return true;
  }
  debugCycleSeat(): number { this.cycleVehicleSeat(); return this.playerSeat; }
  debugVehicleDamage(id: number, dmg: number, byPlayer = true): void {
    const v = this.vehicleById(id);
    if (v) this.damageVehicle(v, dmg, byPlayer ? this.player : null, 'explode');
  }

  /** P0-5：经典 BF 票数——只有占到过半据点 (>N/2) 才让对方掉票，速率按超出部分线性加速（全占 1 票/秒） */
  private updateTicketBleed(dt: number): void {
    // WOBBLE-014：突袭不压票（只有攻方阵亡扣票）；征服突击压票速度 ×0.35（攻方开局就顶着全丢点的压票压力）
    if (this.mode === 'rush') { this.bleedBlueOnRed = 0; this.bleedRedOnBlue = 0; return; }
    this.bleedTimer += dt;
    if (this.bleedTimer < 1.0) { this.bleedTimer = Math.min(this.bleedTimer, 1.0); return; }
    this.bleedTimer -= 1.0;
    const n = MAP.points.length;
    let bluePts = 0;
    let redPts = 0;
    for (let i = 0; i < n; i++) {
      if (this.pointOwner[i] === BLUE) bluePts++;
      else if (this.pointOwner[i] === RED) redPts++;
    }
    const maj = Math.floor(n / 2) + 1;
    const rate = (own: number) => (own >= maj ? (own - maj + 1) / (n - maj + 1) : 0);
    const bRate = rate(bluePts) * (this.mode === 'assault' ? 0.35 : 1);
    const rRate = rate(redPts) * (this.mode === 'assault' ? 0.35 : 1);
    this.bleedBlueOnRed = bRate;
    this.bleedRedOnBlue = rRate;
    if (bRate > 0) this.tickets[RED] = Math.max(0, this.tickets[RED] - bRate);
    if (rRate > 0) this.tickets[BLUE] = Math.max(0, this.tickets[BLUE] - rRate);
    if (bRate > 0 || rRate > 0) this.checkEnd();
  }

  private enterDeploy(): void {
    if (this.state !== 'dead') return;
    if (this.playerVehicleId >= 0) { this.playerVehicleId = -1; this.sfx.engine(false); }
    this.state = 'deploy';
    this.timeScale = 1;
    this.playerState.chuting = false;
    this.player.isChuting = false;
    // 默认选中离阵亡点最近的我方据点
    let best = -1;
    let bd = Infinity;
    for (let i = 0; i < MAP.points.length; i++) {
      if (!this.canDeployAt(i)) continue;
      const d = Math.hypot(MAP.points[i].x - this.player.pos.x, MAP.points[i].z - this.player.pos.z);
      if (d < bd) {
        bd = d;
        best = i;
      }
    }
    if (best < 0 && (this.mode === 'rush' || this.mapId === 'ridge')) best = MAP.deployVanguard && this.mode === 'rush' ? MAP.deployVanguard : MAP.deployHome;
    this.deploySelection = best;
    this.deployCamPos.set(0, this.mapId === 'ridge' ? 452 : 338, this.mapId === 'ridge' ? 214 : 98);
    this.deployCamLook.set(0, this.mapId === 'ridge' ? 3 : 0, this.mapId === 'ridge' ? 4 : -4);
    this.hud.syncPhase();
    this.sfx.ui();
  }

  private checkEnd(): void {
    if (this.state === 'result') return;
    const tb = this.tickets[BLUE];
    const tr = this.tickets[RED];
    const countPts = (team: Team) => {
      let n = 0;
      for (let i = 0; i < MAP.points.length; i++) if (this.pointOwner[i] === team) n++;
      return n;
    };
    let winner: Team;
    let reason: string;
    if (this.mode === 'rush') {
      // WOBBLE-014 突袭：攻方摧毁全部 M-COM 站即胜；攻方兵力票归零 → 守军胜
      const atk = this.rushAttacker, def = this.rushDefender();
      const atkName = atk === BLUE ? '蓝队' : '红队';
      const defName = def === BLUE ? '蓝队' : '红队';
      if (this.rushDone) { winner = atk; reason = `${atkName}（攻方）摧毁全部 M-COM 站${this.rushHalf === 1 ? ' · 换边后守方没守住' : ''}`; }
      else if (this.tickets[atk] <= 0) { winner = def; reason = `攻方（${atkName}）兵力票耗尽`; }
      else if (this.tickets[def] <= 0) { winner = atk; reason = `守方（${defName}）兵力票耗尽`; }
      else return;
    } else if (this.mode === 'assault' && countPts(BLUE) === MAP.points.length) {
      // WOBBLE-014 征服突击：攻方占满全部据点直接获胜
      winner = BLUE;
      reason = '攻方占领全部据点';
    } else {
      if (tb > 0 && tr > 0) return;
      if (tb <= 0 && tr <= 0) winner = countPts(BLUE) >= countPts(RED) ? BLUE : RED;
      else winner = tb <= 0 ? RED : BLUE;
      reason = `${TEAM_NAMES[winner === BLUE ? RED : BLUE]}兵力票归零`;
    }
    this.state = 'result';
    this.paused = false;
    this.timeScale = 1;
    this.playerState.chuting = false;
    this.player.isChuting = false;
    this.engine.input.reset();
    this.engine.exitLock();
    this.vmRoot.visible = false;
    this.sfx.sting(winner === BLUE);
    this.hud.showResult(this.buildResultData(winner === BLUE, reason));
  }

  /** WOBBLE-012：某队 MVP（击杀×100 + 占点×150 − 阵亡×10） */
  mvpOf(team: Team): { name: string; clsName: string; kills: number; captures: number; points: number } | null {
    let best: Unit | null = null;
    let bs = -Infinity;
    for (const u of this.units) {
      if (u.team !== team) continue;
      if (u.isPlayer) continue; // 玩家单独展示；蓝队 MVP 若玩家更高会覆盖
      const s = u.kills * 100 + u.captures * 150 - u.deaths * 10;
      if (s > bs) { bs = s; best = u; }
    }
    if (team === BLUE) {
      const p = this.player;
      const s = p.kills * 100 + p.captures * 150 - p.deaths * 10;
      if (s > bs) { bs = s; best = p; }
    }
    if (!best) return null;
    return {
      name: best.name, clsName: CLASSES[best.cls]?.name ?? '',
      kills: best.kills, captures: best.captures, points: Math.max(0, Math.round(bs)),
    };
  }

  /** WOBBLE-012：结算分项数据（个人明细 + 得分构成 + 团队统计 + 双方 MVP） */
  buildResultData(win: boolean, reason: string): ResultData {
    const p = this.player;
    const mins = Math.floor(this.matchTime / 60);
    const secs = Math.floor(this.matchTime % 60);
    const personal: { label: string; value: string | number }[] = [
      { label: '击倒', value: p.kills },
      { label: '爆头', value: this.playerHeadshots },
      { label: '阵亡', value: p.deaths },
      { label: '占点', value: p.captures },
      { label: '得分', value: this.score },
      { label: '被救起', value: this.playerRevives },
      { label: '补给我', value: this.ammoRefills },
      { label: '投放弹药箱', value: this.playerBoxesPlaced },
      { label: '架设信标', value: this.playerBeaconsPlaced },
      { label: '信标重生', value: this.beaconSpawns },
      { label: '用你的信标', value: this.playerBeaconSpawns },
      { label: '用时', value: `${mins}:${String(secs).padStart(2, '0')}` },
    ];
    const KIND_LABEL: Record<string, string> = {
      kill: '击倒', head: '爆头', capture: '占点', spot: '标点/侦察', revive: '救援/被救', beacon: '信标',
    };
    const chips = Object.entries(this.scoreByKind)
      .filter(([, v]) => v > 0)
      .sort((a, b) => b[1] - a[1])
      .map(([k, v]) => ({ label: KIND_LABEL[k] ?? k, pts: v }));
    return {
      win, reason, duration: this.matchTime,
      personal, chips,
      team: {
        playerClass: `${CLASSES[this.playerClass].name}`,
        blueRevives: this.playerRevives + this.aiRevives,
        beaconsPlaced: this.beaconsPlaced,
        beaconsDestroyed: this.beaconDestroyed,
        beaconSpawns: this.beaconSpawns,
      },
      mvpBlue: this.mvpOf(BLUE),
      mvpRed: this.mvpOf(RED),
    };
  }

  /* ========================================================================
   * 调试 / 自动化测试钩子（window.__wobble）
   * ====================================================================== */

  debugSnapshot() {
    const p = this.player;
    const ps = this.playerState;
    // TPS 下实时刷新准星目标点（便于验收 TPS 视差修复）
    if (ps.view === 'tps' && p.alive && this.state === 'playing' && !this.paused) {
      this.computeAimPointTPS(this.aimPoint);
      this.aimPointValid = true;
    } else if (ps.view === 'fps') {
      this.aimPointValid = false;
    }
    let blueDeaths = 0;
    let redDeaths = 0;
    let advancing = 0;
    let capturing = 0;
    for (const u of this.units) {
      if (u.team === BLUE) blueDeaths += u.deaths;
      else redDeaths += u.deaths;
      if (u.ai && u.alive) {
        if (u.ai.mode === 'advance') advancing++;
        else capturing++;
      }
    }
    return {
      state: this.state,
      mapId: this.mapId,
      mapName: MAP.name,
      // WOBBLE-014：模式 / 突袭阶段 / M-COM 状态 / 各点是否可占
      mode: this.mode,
      modeName: MODE_NAMES[this.mode],
      rushStage: this.rushStage,
      rushHalf: this.rushHalf,
      rushHalfCount: this.rushHalfCount,
      rushAttacker: this.rushAttacker,
      rushHalfLog: this.rushHalfLog.slice(),
      rushStageCount: RUSH_STAGES.length,
      rushDone: this.rushDone,
      rushDestroyed: this.rushDestroyed.slice(),
      rushRemaining: this.mode === 'rush' ? this.rushRemaining() : -1,
      rushSites: this.mode === 'rush' ? this.activeRushSites() : [],
      pointActive: this.pointActive.slice(),
      // WOBBLE-016：突袭 C4 状态 + 可破坏掩体
      rushPlanted: this.rushPlanted.slice(),
      rushArmProgress: this.rushArmProgress.map((v) => Math.round(v * 1000) / 1000),
      rushDefuseProgress: this.rushDefuseProgress.map((v) => Math.round(v * 1000) / 1000),
      rushPlantedSite: this.rushPlantedSite,
      rushBeeps: this.rushPlantBeepCount,
      destructibles: { total: this.destructibleList.length, destroyed: this.destructiblesDestroyed, byPlayer: this.destructiblesDestroyedByPlayer },
      // WOBBLE-015：载具（玩家驾驶状态 / 统计 / 全车列表）
      playerVehicleId: this.playerVehicleId,
      playerSeat: this.playerSeat,
      vehicleStats: { kills: this.vehicleKills, roadKills: this.vehicleRoadKills, shots: this.vehicleShots, boards: this.vehicleSpawnsUsed, aiRuns: this.aiVehicleRuns, pickups: this.vehiclePickups },
      veh: {
        ammo: this.vehState.ammo,
        cooldown: Math.round(this.vehState.cooldown * 100) / 100,
        reloadT: Math.round(this.vehState.reloadT * 100) / 100,
        promptId: this.vehPromptId,
      },
      vehicles: this.vehicles.map((v) => ({
        id: v.id, kind: v.kind, name: VEHICLE_SPECS[v.kind].name, team: v.team,
        x: Math.round(v.x * 10) / 10, y: Math.round(v.y * 10) / 10, z: Math.round(v.z * 10) / 10,
        yaw: Math.round(v.yaw * 100) / 100, speed: Math.round(v.speed * 10) / 10, yawRate: 0,
        hp: Math.round(v.hp), maxHp: v.maxHp, alive: v.alive,
        driverId: v.driverId, crew: v.crew.slice(), seats: v.seats ? v.seats.slice() : [], gunnerShots: v.gunnerShots ?? 0, aiDriven: !!v.aiRoute, aiWp: v.aiWp, aiWpCount: v.aiRoute ? v.aiRoute.length : 0,
        aiEvadeT: Math.round(v.aiEvadeT * 10) / 10, aiEvadeCd: Math.round(v.aiEvadeCd * 10) / 10, aiEvades: v.aiEvades,
        respawnT: Math.round(v.respawnT * 10) / 10, blocked: v.lastBlocked,
        spawnX: Math.round(v.spawnX * 10) / 10, spawnZ: Math.round(v.spawnZ * 10) / 10,
      })),
      // WOBBLE-018：AI 工程兵（被压制小队补充）/ AI 工程兵火箭弹 / 载具规避统计
      aiEngineerStats: {
        conversions: this.aiEngineerSquads.length,
        squadIds: this.aiEngineerSquads.slice(),
        rpgShots: this.aiRpgShots,
        rpgHits: this.aiRpgHits,
        engineers: this.units.filter((u) => !u.isPlayer && u.cls === 'engineer').map((u) => ({
          id: u.id, team: u.team, alive: u.alive, squadId: u.ai?.squadId ?? -1,
          x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10,
          rpgAmmo: u.ai?.rpgAmmo ?? 0, rpgCd: Math.round((u.ai?.rpgCd ?? 0) * 10) / 10,
        })),
        log: this.aiEngineerLog.slice(-30),
      },
      // WOBBLE-020：工程兵专精（反坦克地雷 / 战地焊工）状态
      engineer: {
        spec: this.engineerSpec,
        switches: this.engineerSpecSwitches,
        mines: this.mines.map((m) => ({ id: m.id, team: m.team, x: Math.round(m.x * 10) / 10, y: Math.round(m.y * 10) / 10, z: Math.round(m.z * 10) / 10, armT: Math.round(m.armT * 10) / 10 })),
        mineCooldown: Math.round(this.mineCooldown * 10) / 10,
        minesPlaced: this.minesPlaced,
        mineKills: this.mineKills,
        beaconRepairTotal: Math.round(this.beaconRepairTotal * 10) / 10,
      },
      teamSize: this.teamSize,
      paused: this.paused,
      timeScale: Math.round(this.timeScale * 100) / 100,
      muted: this.sfx.muted,
      godMode: this.godMode,
      blueDeaths,
      redDeaths,
      aiModes: { advancing, capturing },
      tickets: [this.tickets[0], this.tickets[1]],
      control: this.control.map((c) => Math.round(c * 1000) / 1000),
      pointOwner: this.pointOwner.slice(),
      contested: this.contested.slice(),
      // WOBBLE-011：据点实时状态（旗圈内人数 / 谁在推 / 是否被敌方踩圈） + 最近一次阵亡名片
      pointStatus: MAP.points.map((pt, i) => ({
        id: pt.id, owner: this.pointOwner[i], control: Math.round(this.control[i] * 1000) / 1000,
        blueIn: this.pointBlueIn[i] ?? 0, redIn: this.pointRedIn[i] ?? 0, contested: this.contested[i], capT: this.capTeam[i],
      })),
      deathCard: this.deathCard,
      matchTime: Math.round(this.matchTime * 100) / 100,
      aliveBlue: this.units.filter((u) => u.team === BLUE && u.alive).length,
      aliveRed: this.units.filter((u) => u.team === RED && u.alive).length,
      totalUnits: this.units.length,
      corpses: this.corpses.length,
      rigsInUse: this.units.filter((u) => u.rig).length,
      freeRigs: [this.freeRigs[0].length, this.freeRigs[1].length],
      effectsActive: this.effects.activeCount(),
      grenadesActive: this.grenades.activeCount(),
      player: {
        alive: p.alive,
        health: Math.round(p.health),
        pos: [Math.round(p.pos.x * 100) / 100, Math.round(p.pos.y * 100) / 100, Math.round(p.pos.z * 100) / 100],
        yaw: Math.round(p.yaw * 100) / 100,
        view: ps.view,
        chuting: ps.chuting,
        weapon: ps.weapon,
        ammo: ps.ammo[ps.weapon],
        grenades: ps.grenades,
        maxGrenades: ps.maxGrenades,
        playerClass: this.playerClass,
        classSelectable: this.state === 'deploy' || this.state === 'dead',
        suppressT: Math.round(ps.suppressT * 100) / 100,
        suppressed: ps.suppressT > 0,
        suppressSpreadK: Math.round(this.suppressSpreadK() * 100) / 100,
        ammoBoxCooldown: Math.round(ps.ammoBoxCooldown * 10) / 10,
        beaconCooldown: Math.round(ps.beaconCooldown * 10) / 10,
        beaconHoldT: Math.round(ps.beaconHoldT * 100) / 100,
        medkitCooldown: Math.round(ps.medkitCooldown * 10) / 10,
        rocketsActive: this.rockets.activeCount(),
        rocketHits: this.rocketHits,
        engineerRepairTotal: Math.round(this.engineerRepairTotal * 10) / 10,
        engineerRepairs: this.engineerRepairs,
        classStats: {
          kills: { ...this.classKills },
          medicHealTotal: Math.round(this.medicHealTotal * 10) / 10,
          medicHealEvents: this.medicHealEvents,
          marks: this.markTotal,
          supportSuppress: this.supportSuppressTotal,
          unitsByClass: this.units.reduce((a, u) => { const k = `${u.team}:${u.cls}`; a[k] = (a[k] ?? 0) + 1; return a; }, {} as Record<string, number>),
        },
        kills: p.kills,
        deaths: p.deaths,
        captures: p.captures,
        reloading: ps.reloading,
        grounded: p.grounded,
        inWater: p.inWater,
        floor: Math.round(MAP.groundHeight(p.pos.x, p.pos.z) * 100) / 100,
        crouch: ps.crouch,
        crouchAmt: Math.round(ps.crouchAmt * 100) / 100,
        crouched: p.crouched,
        eyeY: Math.round((p.pos.y + EYE_HEIGHT - 0.52 * ps.crouchAmt) * 100) / 100,
      },
      deploySelection: this.deploySelection,
      // ---- WOBBLE-010：战地规则（压制 / 倒地待救 / 弹药箱 / 小队指令 / 票数） ----
      playerDown: {
        active: this.playerDownT > 0,
        t: Math.round(this.playerDownT * 100) / 100,
        medicId: this.playerDownMedicId,
        medicName: this.playerDownMedicId >= 0 ? (this.units[this.playerDownMedicId]?.name ?? '') : '',
        medicDist: this.playerDownMedicId >= 0 ? Math.round(Math.hypot(this.units[this.playerDownMedicId].pos.x - p.pos.x, this.units[this.playerDownMedicId].pos.z - p.pos.z) * 10) / 10 : -1,
        holdT: Math.round(this.playerDownHoldT * 100) / 100,
      },
      aiDowned: this.aiDowned.map((d) => ({ id: d.unitId, t: Math.round(d.t * 10) / 10, medicId: d.medicId, holdT: Math.round(d.holdT * 100) / 100 })),
      ammoBoxes: this.ammoBoxes.map((b) => ({ id: b.id, team: b.team, x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, t: Math.round(b.t * 10) / 10, player: this.units[b.ownerId]?.isPlayer ?? false, auto: b.auto, pointIdx: b.pointIdx })),
      boxRefreshes: this.boxRefreshCount,
      squadOrder: { kind: this.squadOrderKind, point: this.squadOrderPoint, count: this.squadOrderCount },
      bleed: { blueOnRed: Math.round(this.bleedBlueOnRed * 1000) / 1000, redOnBlue: Math.round(this.bleedRedOnBlue * 1000) / 1000 },
      squad: {
        playerSquadId: this.playerSquadId,
        orderPoint: this.squadOrderPoint,
        orderCount: this.squadOrderCount,
        members: this.playerSquadMembers().map((m) => ({ id: m.id, name: m.name, cls: m.cls, alive: m.alive, downed: this.aiDowned.some((d) => d.unitId === m.id), dist: Math.round(Math.hypot(m.pos.x - p.pos.x, m.pos.z - p.pos.z) * 10) / 10 })),
      },
      rulesStats: {
        playerSuppressEvents: this.playerSuppressEvents,
        playerSuppressTime: Math.round(this.playerSuppressTime * 100) / 100,
        playerRevives: this.playerRevives,
        aiRevives: this.aiRevives,
        supportBoxesPlaced: this.supportBoxesPlaced,
        ammoRefills: this.ammoRefills,
        squadOrders: this.squadOrderCount,
        // WOBBLE-012：信标 + 结算分项统计
        beaconsPlaced: this.beaconsPlaced,
        playerBeaconsPlaced: this.playerBeaconsPlaced,
        beaconSpawns: this.beaconSpawns,
        playerBeaconSpawns: this.playerBeaconSpawns,
        beaconDestroyed: this.beaconDestroyed,
        enemyBeaconsDestroyed: this.enemyBeaconsDestroyed,
        playerHeadshots: this.playerHeadshots,
        playerBoxesPlaced: this.playerBoxesPlaced,
        scoreByKind: { ...this.scoreByKind },
        // WOBBLE-013：小队专精 + 医疗包
        medkitsPlaced: this.medkitsPlaced,
        playerMedkitsPlaced: this.playerMedkitsPlaced,
        medkitHealTotal: Math.round(this.medkitHealTotal * 10) / 10,
        squadXp: Math.round(this.squadXp),
        squadLevel: this.squadLevel,
        squadLevelUps: this.squadLevelUps.map((l) => ({ level: l.level, xp: l.xp, t: l.t })),
      },
      squadSpec: this.squadSpec(),
      // WOBBLE-013：场上医疗包
      medkits: this.medkits.map((m) => ({ id: m.id, team: m.team, ownerId: m.ownerId, player: m.ownerId === p.id, x: Math.round(m.x * 10) / 10, z: Math.round(m.z * 10) / 10, t: Math.round(m.t * 10) / 10 })),
      // WOBBLE-012：场上信标（验证寿命/血条/位置）
      beacons: this.beacons.map((b) => ({
        id: b.id, team: b.team, squadId: b.squadId, ownerId: b.ownerId, ownerName: b.ownerName,
        x: Math.round(b.x * 10) / 10, y: Math.round(b.y * 10) / 10, z: Math.round(b.z * 10) / 10,
        t: Math.round(b.t * 10) / 10, hp: Math.round(b.hp * 10) / 10, player: b.ownerId === p.id,
      })),
      deployLabel: this.deploySelection >= 0 ? this.deployLabel(this.deploySelection) : '',
      deployOptions: [
        ...MAP.points.map((p, i) => ({ i, id: p.id, label: this.deployLabel(i), allowed: this.canDeployAt(i) })),
        { i: MAP.deployHome, id: '基地', label: this.deployLabel(MAP.deployHome), allowed: true },
        { i: MAP.deployVanguard, id: '前锋', label: this.deployLabel(MAP.deployVanguard), allowed: true },
        ...this.playerSquadMembers().map((m, k) => ({ i: this.squadDeployBase() + k, id: `队友:${m.name}`, label: this.deployLabel(this.squadDeployBase() + k), allowed: this.canDeployAt(this.squadDeployBase() + k) })),
        ...this.deployBeacons().map((b, k) => ({ i: this.beaconDeployBase() + k, id: `信标:${b.ownerName}`, label: this.deployLabel(this.beaconDeployBase() + k), allowed: this.canDeployAt(this.beaconDeployBase() + k), x: Math.round(b.x * 10) / 10, z: Math.round(b.z * 10) / 10, hp: Math.round(b.hp), t: Math.round(b.t) })),
      ],
      // ---- WOBBLE-001E：小队 / 反攻提示 / 行为证据 ----
      squads: (this.aiCtx.squads ?? []).map((s) => ({
        id: s.id, name: s.name, team: s.team, lane: s.lane, task: s.task, target: s.targetPoint,
        entry: s.entryNode, routeVersion: s.routeVersion, routeLen: s.route.length,
        approachKey: s.approachKey, approachLabel: s.approachLabel, approachKind: s.approachKind,
        tactic: s.tactic, offroad: s.offroad, tacticSide: s.tacticSide,
        routeSwitches: s.routeSwitches, routeCooldownUntil: Math.round(s.routeCooldownUntil * 10) / 10,
        alive: s.memberIds.filter((id) => this.units[id]?.alive).length, members: s.memberIds.slice(),
        x: Math.round(s.anchorX), z: Math.round(s.anchorZ), guardUntil: Math.round(s.guardUntil * 10) / 10,
      })),
      squadLogs: {
        stuck: (this.aiCtx.stuckLog ?? []).slice(-40),
        reinforce: (this.aiCtx.reinforceLog ?? []).slice(-40),
        flank: (this.aiCtx.flankLog ?? []).slice(-40),
        offroad: (this.aiCtx.offroadLog ?? []).slice(-60),
        routeScores: ((this.aiCtx as unknown as { routeScoreLog?: unknown[] }).routeScoreLog ?? []).slice(0, 40),
      },
      camera: {
        pos: this.engine.camera.position.toArray().map((v) => Math.round(v * 10) / 10),
        fov: Math.round(this.engine.camera.fov * 10) / 10,
        dir: this.engine.camera.getWorldDirection(_v2).toArray().map((v) => Math.round(v * 100) / 100),
      },
      pointerLocked: this.engine.pointerLocked,
      fallbackAim: this.engine.fallbackAim,
      // ---- WOBBLE-001B 追加 ----
      score: this.score,
      pitch: Math.round(ps.pitch * 1000) / 1000,
      recoilDebtPitch: Math.round(ps.recoilDebtPitch * 1000) / 1000,
      tpsCamDist: Math.round(this.tpsCamDist * 100) / 100,
      tpsSelfHidden: this.tpsSelfHidden,
      aimPoint: this.aimPointValid ? this.aimPoint.toArray().map((v) => Math.round(v * 100) / 100) : null,
      killerId: this.killerId,
      lastKiller: this.lastKiller,
      lastLaunch: this.lastLaunch,
      bubbleTotal: this.bubbleTotal,
      bubbleActive: this.units.filter((u) => u.bubbleT > 0 && u.bubbleText).length,
      spotted: this.units.filter((u) => u.spotT > 0).map((u) => ({ id: u.id, name: u.name, t: Math.round(u.spotT * 10) / 10 })),
      dmgArc: { angle: Math.round(this.dmgArcAngle * 100) / 100, t: Math.round(this.dmgArcT * 100) / 100 },
      cloudsVisible: this.world.debugInfo().cloudsVisible,
      aiConfig: { viewDist: AI_VIEW_DIST, vertDist: AI_VERT_DIST, separation: AI_SEPARATION_DIST },
      playerRigVisible: this.player.rig ? this.player.rig.root.visible : false,
      // ---- WOBBLE-001C 追加 ----
      aiCrouched: this.units.filter((u) => u.ai && u.alive && u.crouched).length,
      aiCrouchHides: this.aiCtx.stats.crouchHides ?? 0,
      aiCoverArrives: this.aiCtx.stats.coverArrives ?? 0,
      aiPartialCoverArrivals: this.aiCtx.stats.partialCoverArrivals ?? 0,
      playerRigScale: this.player.rig ? Math.round(this.player.rig.root.scale.y * 100) / 100 : 0,
      // ---- WOBBLE-001D 追加 ----
      nadeHolding: ps.nadeHold,
      nadeHoldT: Math.round(ps.nadeHoldT * 100) / 100,
      nadeLand: this.nadeLandValid ? this.nadeLandPos.toArray().map((v) => Math.round(v * 100) / 100) : null,
      nadePreviewOn: this.nadePreviewOn,
      nadeRegen: Math.round(ps.nadeRegen * 10) / 10,
      grenades: this.grenadeMarkers().map((gn) => ({ x: Math.round(gn.x * 10) / 10, z: Math.round(gn.z * 10) / 10, team: gn.team, fuse: Math.round(gn.fuse * 100) / 100 })),
      aiGrenades: this.units.filter((u) => u.ai && u.alive && u.team === RED).reduce((s, u) => s + (u.ai!.grenades ?? 0), 0),
      aiDodging: this.units.filter((u) => u.ai && u.alive && u.ai.nadeDodgeT > 0).length,
      explosivesAlive: this.world.explosives.filter((e) => e.alive).length,
    };
  }

  debugWorldInfo() {
    return this.world.debugInfo();
  }

  /** 渲染统计（draw calls / 三角形数，供 001B/001D 对比验收） */
  debugRenderInfo() {
    const r = this.engine.renderer.info.render;
    return {
      calls: r.calls,
      triangles: r.triangles,
      geometries: this.engine.renderer.info.memory.geometries,
      textures: this.engine.renderer.info.memory.textures,
      fps: this.fpsEstimate,
    };
  }

  /** 001D 验收辅助：在玩家面前/指定方向生成一颗敌方手雷，或直接给 AI 手动扔雷 */
  debugThrowEnemyNadeAt(x: number, z: number, fuse = 1.6): boolean {
    const p = this.player;
    const ox = p.pos.x + 0.4;
    const oz = p.pos.z;
    const oy = p.pos.y + 1.5;
    const dx = x - ox;
    const dz = z - oz;
    const dist = Math.hypot(dx, dz) || 1;
    const T = clamp(dist / 11, 0.45, 1.05);
    const ty = MAP.groundHeight(x, z) + 0.2;
    const vx = dx / T;
    const vz = dz / T;
    const vy = (ty - oy + 0.5 * 20 * T * T) / T;
    return this.grenades.lob(new THREE.Vector3(ox, oy, oz), vx, vy, vz, RED, false, -1, fuse);
  }

  /** 001D 验收辅助：给最近的红兵直接下达一次向玩家方向扔雷（真实 AI 抛物线 + 引信 + 伤害） */
  debugForceAIGrenade(): boolean {
    const p = this.player;
    let best: Unit | null = null;
    let bd = Infinity;
    for (const u of this.units) {
      if (!u.alive || u.team !== RED || !u.ai || u.spawnProtect > 0) continue;
      const d = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
      if (d < bd) {
        bd = d;
        best = u;
      }
    }
    if (!best) return false;
    return this.aiThrowGrenade(best, p.pos.x, p.pos.z);
  }

  /** 单个单位实时信息（验收瞄准/标点/击杀用） */
  debugUnitInfo(id: number) {
    const u = this.units[id];
    if (!u) return null;
    return {
      id: u.id,
      name: u.name,
      team: u.team,
      alive: u.alive,
      health: Math.round(u.health),
      x: Math.round(u.pos.x * 100) / 100,
      y: Math.round(u.pos.y * 100) / 100,
      z: Math.round(u.pos.z * 100) / 100,
      spotT: Math.round(u.spotT * 10) / 10,
      bubbleT: Math.round(u.bubbleT * 10) / 10,
      bubbleText: u.bubbleText,
      enemyId: u.ai ? u.ai.enemyId : -1,
      mode: u.ai ? u.ai.mode : '',
      crouched: u.crouched,
      coverLow: u.ai ? u.ai.coverLow : false,
      cls: u.cls,
      kills: u.kills,
      deaths: u.deaths,
    };
  }

  /** WOBBLE-001E 验收：固定步长离线推进（不渲染、跳过 rAF），返回轨迹采样与事件日志 */
debugRunSim(seconds: number, sampleEvery = 1, dt = 1 / 30) {
  const wasPaused = this.paused;
  this.paused = true;
  if (this.state === 'menu' || this.state === 'result') { this.state = 'playing'; }
  const samples: {
    t: number; owners: (number | null)[]; control: number[]; tickets: number[]; contested: boolean[];
    squads: { id: number; team: number; task: string; target: number; entry: number; rv: number; x: number; z: number }[];
    units: [number, number, number, number, number, string][];
  }[] = [];
  const steps = Math.round(seconds / dt);
  const recordEvery = Math.max(1, Math.round(sampleEvery / dt));
  for (let s = 1; s <= steps; s++) {
    this.updateSim(dt, this.time);
    if (s % recordEvery === 0 || s === steps) {
      samples.push({
        t: Math.round(this.time * 10) / 10,
        owners: this.pointOwner.map((o) => (o === null ? null : o)),
        control: this.control.map((c) => Math.round(c * 100) / 100),
        tickets: [Math.round(this.tickets[0]), Math.round(this.tickets[1])],
        contested: this.contested.slice(),
        squads: (this.aiCtx.squads ?? []).map((q) => ({
          id: q.id, team: q.team, task: q.task, target: q.targetPoint, entry: q.entryNode, rv: q.routeVersion,
          x: Math.round(q.anchorX), z: Math.round(q.anchorZ), tactic: q.tactic, off: q.offroad ? 1 : 0,
        })),
        units: this.units.filter((u) => !u.isPlayer).map((u) => [
          u.id, u.team, Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0, u.cls,
        ]),
      });
    }
  }
  this.paused = wasPaused;
  const out = {
    duration: Math.round(this.time * 10) / 10,
    samples,
    stats: { ...this.aiCtx.stats },
    classStats: {
      kills: { ...this.classKills },
      medicHealTotal: Math.round(this.medicHealTotal * 10) / 10,
      medicHealEvents: this.medicHealEvents,
      marks: this.markTotal,
      supportSuppress: this.supportSuppressTotal,
    },
    stuckLog: this.aiCtx.stuckLog ?? [],
      routeFailLog: (this.aiCtx as any).routeFailLog ?? [],
    reinforceLog: this.aiCtx.reinforceLog ?? [],
    flankLog: this.aiCtx.flankLog ?? [],
    offroadLog: this.aiCtx.offroadLog ?? [],
  };
  // 给 6 种子对比压缩轨迹用：完整 samples 可能很大，仅返回最后快照 + 由调用方按需使用
  return out;
}

  debugTeleport(x: number, z: number, yaw?: number): void {
    const p = this.player;
    const terrainY = MAP.groundHeight(x, z);
    const bridgeY = MAP.bridgeSurface(x, z);
    const standY = bridgeY !== null && bridgeY > terrainY ? bridgeY : terrainY;
    p.pos.set(x, standY, z);
    p.vel.set(0, 0, 0);
    if (yaw !== undefined) this.playerState.yaw = yaw;
  }

  debugGod(on: boolean): void {
    this.godMode = on;
  }

  debugNearestEnemy() {
    let best: Unit | null = null;
    let bd = Infinity;
    const p = this.player;
    for (const u of this.units) {
      if (!u.alive || u.team !== RED) continue;
      const d = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
      if (d < bd) {
        bd = d;
        best = u;
      }
    }
    if (!best) return null;
    return {
      id: best.id,
      name: best.name,
      x: best.pos.x,
      y: best.pos.y,
      z: best.pos.z,
      dist: Math.round(bd * 100) / 100,
      health: Math.round(best.health),
      spotT: Math.round(best.spotT * 10) / 10,
      enemyId: best.ai ? best.ai.enemyId : -1,
      bubbleT: Math.round(best.bubbleT * 10) / 10,
    };
  }

  /** 返回距离玩家最近的、对玩家可见（enemyId===该 AI）的红队 AI 信息（用于验收 AI 高低差感知） */
  debugWatchers() {
    const list = this.units.filter((u) => u.ai && u.alive && u.team === RED && u.ai.enemyId === 0);
    return list.map((u) => ({
      id: u.id,
      name: u.name,
      x: Math.round(u.pos.x * 10) / 10,
      y: Math.round(u.pos.y * 100) / 100,
      z: Math.round(u.pos.z * 10) / 10,
      dy: Math.round((u.pos.y - this.player.pos.y) * 100) / 100,
      dist: Math.round(Math.hypot(u.pos.x - this.player.pos.x, u.pos.z - this.player.pos.z) * 10) / 10,
    }));
  }

  debugAIInfo() {
    return this.units
      .filter((u) => u.ai)
      .map((u) => ({
        id: u.id,
        team: u.team,
        name: u.name,
        alive: u.alive,
        x: Math.round(u.pos.x * 10) / 10,
        y: Math.round(u.pos.y * 10) / 10,
        z: Math.round(u.pos.z * 10) / 10,
        mode: u.ai!.mode,
        cover: u.ai!.coverIdx,
        peeking: u.ai!.peekT > 0,
        entry: u.ai!.entryNode,
        target: u.ai!.targetPoint,
        enemy: u.ai!.enemyId,
        kills: u.kills,
        deaths: u.deaths,
        health: Math.round(u.health),
      }));
  }

  /** AI 行为统计（验收：进入掩体/探头次数、当前躲掩体人数） */
  debugAIStats() {
    const ais = this.units.filter((u) => u.ai);
    return {
      stats: { ...this.aiCtx.stats },
      coverMode: ais.filter((u) => u.alive && u.ai!.mode === 'cover').length,
      peeking: ais.filter((u) => u.alive && u.ai!.mode === 'cover' && u.ai!.peekT > 0).length,
      captureMode: ais.filter((u) => u.alive && u.ai!.mode === 'capture').length,
      advanceMode: ais.filter((u) => u.alive && u.ai!.mode === 'advance').length,
    };
  }

  debugSetLook(yaw: number, pitch: number): void {
    this.playerState.yaw = yaw;
    this.playerState.pitch = pitch;
  }

  /** fromDir = 伤害来源相对玩家的方向（世界 x,z，从玩家指向来源）；不传则默认来自正右方 */
  debugDamagePlayer(amount: number, fromDir?: [number, number]): void {
    this.player.spawnProtect = 0;
    this.godMode = false;
    let dir = new THREE.Vector3(-1, 0, 0);
    if (fromDir) {
      const l = Math.hypot(fromDir[0], fromDir[1]) || 1;
      dir = new THREE.Vector3(-fromDir[0] / l, 0, -fromDir[1] / l);
    }
    this.damageUnit(this.player, amount, null, { headshot: false, dir, impulse: 7 });
  }

  /** 指定凶手击倒玩家（真实走 killUnit 流程，用于验收「阵亡慢镜锁定凶手」） */
  debugKillPlayerBy(enemyId: number): boolean {
    const killer = this.units[enemyId];
    if (!killer || !killer.alive || killer.team !== RED) return false;
    this.player.spawnProtect = 0;
    this.godMode = false;
    const dir = new THREE.Vector3(this.player.pos.x - killer.pos.x, 0, this.player.pos.z - killer.pos.z).normalize();
    this.damageUnit(this.player, 500, killer, { headshot: false, dir, impulse: 6.4 });
    return true;
  }

  /** 直接给玩家回血到指定值（验收脱战回血起点用） */
  debugSetHealth(hp: number): void {
    this.player.health = clamp(hp, 1, 100);
    this.player.lastDamageTime = this.time;
  }

  /** 自动化验收：在指定点触发一次玩家手雷爆炸（与真实手雷共用同一套 explode → killUnit 2.5× 击飞路径） */
  debugExplodeAt(x: number, z: number) {
    const y = MAP.groundHeight(x, z) + 0.35;
    const k0 = this.player.kills;
    this.explode(new THREE.Vector3(x, y, z), BLUE, true);
    return { killed: this.player.kills - k0, lastLaunch: this.lastLaunch };
  }

  /** 自动化验收：在离玩家最近、可受伤的红兵脚下触发爆炸（同 explode 路径），返回击飞记录 */
  debugExplodeNearestEnemy() {
    const p = this.player;
    let best: Unit | null = null;
    let bd = Infinity;
    for (const u of this.units) {
      if (!u.alive || u.team !== RED || u.spawnProtect > 0) continue;
      const d = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
      if (d < bd) {
        bd = d;
        best = u;
      }
    }
    if (!best) return { killed: 0, lastLaunch: this.lastLaunch, name: '' };
    const name = best.name;
    const k0 = this.player.kills;
    this.explode(new THREE.Vector3(best.pos.x, best.pos.y + 0.5, best.pos.z), BLUE, true);
    return { killed: this.player.kills - k0, lastLaunch: this.lastLaunch, name };
  }

  debugForceControl(i: number, v: number): void {
    this.control[i] = clamp(v, -1, 1);
  }

  debugSetTickets(blue: number, red: number): void {
    this.tickets[0] = blue;
    this.tickets[1] = red;
  }

  debugFps(): number {
    return this.fpsEstimate;
  }

  private fpsEstimate = 0;
  private fpsFrames = 0;
  private fpsTime = 0;

  /** 供自动化脚本统计帧率用（不参与游戏逻辑） */
  noteFrame(realDt: number): void {
    this.fpsFrames++;
    this.fpsTime += realDt;
    if (this.fpsTime >= 0.5) {
      this.fpsEstimate = Math.round(this.fpsFrames / this.fpsTime);
      this.fpsFrames = 0;
      this.fpsTime = 0;
    }
  }
}