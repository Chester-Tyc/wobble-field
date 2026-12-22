import * as THREE from 'three';

/**
 * WOBBLE-002A-R2.1 统一身体参照。
 *
 * 这里的每个高度对应真实命中盒 / 感知 / 枪口 / 头部球心或眼位，故意不合并成同一个数：
 * - senseEye：AI 感知（发现敌人）用的视线高度（standing 1.55 / crouch 1.05）
 * - muzzle：AI 开火起点（站立 1.58 / 蹲姿 1.12），也就是来对射时敌方“枪线”的起点
 * - head：头部命中球心（站立 1.66 / 蹲姿 1.12）
 * - torsoTop：命中盒躯干顶（站立 1.58 / 蹲姿 1.05）
 * - chest：AI 瞄准/命中盒胸口中心（站立 1.18 / 蹲姿 0.80）
 * - playerEye：玩家第一人称眼高（站立 1.62 / 蹲姿 1.10）
 */
export const BODY_REF = {
  senseEye: { stand: 1.55, crouch: 1.05 },
  muzzle: { stand: 1.58, crouch: 1.12 },
  head: { stand: 1.66, crouch: 1.12 },
  torsoTop: { stand: 1.58, crouch: 1.05 },
  chest: { stand: 1.18, crouch: 0.80 },
  playerEye: { stand: 1.62, crouch: 1.10 },
} as const;

export type EnemyPose = 'stand' | 'crouch';

export interface CoverLosWorld {
  blockedLOS(from: THREE.Vector3, to: THREE.Vector3): boolean;
}

export interface CoverOwnPos {
  x: number;
  z: number;
  /** 实际落脚高度（地形/桥面/支撑面），不是掩体点名义坐标 */
  footY: number;
}

export interface CoverEnemyPos extends CoverOwnPos {
  /** 真实对手当前姿态 */
  crouched: boolean;
}

export type LowCoverVerdict = 'crouch-safe' | 'partial-body' | 'exposed';
export type HighCoverVerdict = 'stand-safe' | 'exposed';

export interface CoverEval {
  enemyPose: EnemyPose;
  enemy: { x: number; z: number; footY: number; muzzleY: number };
  own: { x: number; z: number; footY: number };
  /** 敌方实际枪线 → 本方蹲姿头部球心 1.12（真正的头部保护） */
  headBlocked: boolean;
  /** 敌方枪线 → 本方蹲姿躯干顶 1.05 */
  torsoTopBlocked: boolean;
  /** 敌方枪线 → 本方玩家蹲姿眼位 1.10（给测试对照，不用于掩体分类） */
  playerEyeBlocked: boolean;
  /** 敌方枪线 → 本方蹲姿胸口 0.80（身体是否部分被遮） */
  chestBlocked: boolean;
  /** 身体是否至少有一部分被挡住（胸口 0.80 或躯干顶 1.05） */
  bodyCovered: boolean;
  /** 敌方枪线 → 本方站姿头部 1.66 / 胸口 1.18（高掩体站姿保护） */
  standHeadBlocked: boolean;
  standChestBlocked: boolean;
  /** 站起反击：本方站姿枪口 1.58 → 对手实际姿态胸口 1.18/0.80 与头部 */
  canCounterStandChest: boolean;
  canCounterStandHead: boolean;
  /** 对本次真实对手位置/姿态的低掩体判定 */
  lowVerdict: LowCoverVerdict;
  highVerdict: HighCoverVerdict;
}

const _from = new THREE.Vector3();
const _to = new THREE.Vector3();

function blocked(
  world: CoverLosWorld,
  ax: number, ay: number, az: number,
  bx: number, by: number, bz: number,
): boolean {
  _from.set(ax, ay, az);
  _to.set(bx, by, bz);
  return world.blockedLOS(_from, _to);
}

export function bodyHeight(part: 'senseEye' | 'muzzle' | 'head' | 'torsoTop' | 'chest' | 'playerEye', pose: EnemyPose): number {
  return BODY_REF[part][pose];
}

/**
 * 统一掩体评价（生成、AI 选点、到达后复核、测试共用同一函数与同一身体参照）。
 * 入射线从对手真实姿态的枪口（站立 1.58 / 蹲姿 1.12）出发，对手落脚高度由调用方传入真实地形/实际位置；
 * 本方落脚高度同理，不使用固定 0 平面或掩体点名义 y 代替实际脚底。
 */
export function evaluateCoverAt(world: CoverLosWorld, own: CoverOwnPos, enemy: CoverEnemyPos): CoverEval {
  const ep: EnemyPose = enemy.crouched ? 'crouch' : 'stand';
  const ey = enemy.footY + BODY_REF.muzzle[ep];
  const ownHead = own.footY + BODY_REF.head.crouch;
  const ownTorsoTop = own.footY + BODY_REF.torsoTop.crouch;
  const ownPlayerEye = own.footY + BODY_REF.playerEye.crouch;
  const ownChest = own.footY + BODY_REF.chest.crouch;
  const ownStandHead = own.footY + BODY_REF.head.stand;
  const ownStandChest = own.footY + BODY_REF.chest.stand;
  const ownStandMuzzle = own.footY + BODY_REF.muzzle.stand;
  const enemyChest = enemy.footY + BODY_REF.chest[ep];
  const enemyHead = enemy.footY + BODY_REF.head[ep];

  const headBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownHead, own.z);
  const torsoTopBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownTorsoTop, own.z);
  const playerEyeBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownPlayerEye, own.z);
  const chestBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownChest, own.z);
  const standHeadBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownStandHead, own.z);
  const standChestBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownStandChest, own.z);
  const canCounterStandChest = !blocked(world, own.x, ownStandMuzzle, own.z, enemy.x, enemyChest, enemy.z);
  const canCounterStandHead = !blocked(world, own.x, ownStandMuzzle, own.z, enemy.x, enemyHead, enemy.z);
  const bodyCovered = chestBlocked || torsoTopBlocked;
  const canCounterStand = canCounterStandChest || canCounterStandHead;
  const lowVerdict: LowCoverVerdict = headBlocked && canCounterStand
    ? 'crouch-safe'
    : (!headBlocked && bodyCovered ? 'partial-body' : 'exposed');
  const highVerdict: HighCoverVerdict = standHeadBlocked && standChestBlocked ? 'stand-safe' : 'exposed';

  return {
    enemyPose: ep,
    enemy: { x: enemy.x, z: enemy.z, footY: enemy.footY, muzzleY: ey },
    own: { x: own.x, z: own.z, footY: own.footY },
    headBlocked,
    torsoTopBlocked,
    playerEyeBlocked,
    chestBlocked,
    bodyCovered,
    standHeadBlocked,
    standChestBlocked,
    canCounterStandChest,
    canCounterStandHead,
    lowVerdict,
    highVerdict,
  };
}

/** 选点/复核用轻量结论（不含逐射线细节，便于写入 AI 状态） */
export interface CoverShield {
  headSafe: boolean;
  bodyCovered: boolean;
  canCounter: boolean;
  verdict: LowCoverVerdict | HighCoverVerdict;
}

export function shieldForStance(e: CoverEval, stance: 0 | 1): CoverShield {
  if (stance === 0) {
    const verdict: LowCoverVerdict = e.lowVerdict;
    return {
      headSafe: verdict === 'crouch-safe',
      bodyCovered: e.bodyCovered,
      canCounter: e.canCounterStandChest || e.canCounterStandHead,
      verdict,
    };
  }
  return {
    headSafe: e.highVerdict === 'stand-safe',
    bodyCovered: e.standChestBlocked,
    canCounter: e.canCounterStandChest,
    verdict: e.highVerdict,
  };
}

/** 生成/选点用的轻量低掩体评价：与 evaluateCoverAt 共用 BODY_REF/blockedLOS，仅省去不需要的对照射线 */
export interface LowShieldFast {
  headBlocked: boolean;
  bodyCovered: boolean;
  canCounterStandChest: boolean;
  canCounterStandHead: boolean;
  canCounter: boolean;
  lowVerdict: LowCoverVerdict;
}
export function evaluateLowShield(world: CoverLosWorld, own: CoverOwnPos, enemy: CoverEnemyPos): LowShieldFast {
  const ep: EnemyPose = enemy.crouched ? 'crouch' : 'stand';
  const ey = enemy.footY + BODY_REF.muzzle[ep];
  const ownHead = own.footY + BODY_REF.head.crouch;
  const headBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, ownHead, own.z);
  const ownChe = own.footY + BODY_REF.chest.crouch;
  const ownTorso = own.footY + BODY_REF.torsoTop.crouch;
  let bodyCovered = false;
  if (!headBlocked) {
    bodyCovered = blocked(world, enemy.x, ey, enemy.z, own.x, ownChe, own.z)
      || blocked(world, enemy.x, ey, enemy.z, own.x, ownTorso, own.z);
  }
  const ownMuzzle = own.footY + BODY_REF.muzzle.stand;
  const enemyChest = enemy.footY + BODY_REF.chest[ep];
  const enemyHead = enemy.footY + BODY_REF.head[ep];
  const canCounterStandChest = !blocked(world, own.x, ownMuzzle, own.z, enemy.x, enemyChest, enemy.z);
  const canCounterStandHead = canCounterStandChest
    ? true
    : !blocked(world, own.x, ownMuzzle, own.z, enemy.x, enemyHead, enemy.z);
  const canCounter = canCounterStandChest || canCounterStandHead;
  const lowVerdict: LowCoverVerdict = headBlocked && canCounter
    ? 'crouch-safe'
    : (!headBlocked && bodyCovered ? 'partial-body' : 'exposed');
  return {
    headBlocked,
    bodyCovered: headBlocked || bodyCovered,
    canCounterStandChest,
    canCounterStandHead,
    canCounter,
    lowVerdict,
  };
}

/** 生成/选点用的轻量高掩体评价：敌方真实枪口 → 本方站姿头/胸是否都被挡 */
export interface HighShieldFast {
  standHeadBlocked: boolean;
  standChestBlocked: boolean;
  standSafe: boolean;
}
export function evaluateHighShield(world: CoverLosWorld, own: CoverOwnPos, enemy: CoverEnemyPos): HighShieldFast {
  const ep: EnemyPose = enemy.crouched ? 'crouch' : 'stand';
  const ey = enemy.footY + BODY_REF.muzzle[ep];
  const headBlocked = blocked(world, enemy.x, ey, enemy.z, own.x, own.footY + BODY_REF.head.stand, own.z);
  const chestBlocked = headBlocked
    ? blocked(world, enemy.x, ey, enemy.z, own.x, own.footY + BODY_REF.chest.stand, own.z)
    : false;
  return { standHeadBlocked: headBlocked, standChestBlocked: chestBlocked, standSafe: headBlocked && chestBlocked };
}

/** 站起反击单射线检查：站姿枪口 1.58 → 对手实际胸口，若胸口被挡再看头部 */
export function canStandFireAt(world: CoverLosWorld, own: CoverOwnPos, enemy: CoverEnemyPos): boolean {
  const ep: EnemyPose = enemy.crouched ? 'crouch' : 'stand';
  const ownMuzzle = own.footY + BODY_REF.muzzle.stand;
  if (!blocked(world, own.x, ownMuzzle, own.z, enemy.x, enemy.footY + BODY_REF.chest[ep], enemy.z)) return true;
  return !blocked(world, own.x, ownMuzzle, own.z, enemy.x, enemy.footY + BODY_REF.head[ep], enemy.z);
}