import * as THREE from 'three';
import {
  AI_RUN_SPEED,
  AI_SEPARATION_DIST,
  AI_VIEW_DIST,
  AI_VERT_DIST,
  AI_WALK_SPEED,
  BLUE,
  CAPTURE_RADIUS,
  RED,
  type Team,
} from './config';
import { angleLerp, clamp, randRange } from './math';
import { visualRandom, visualRange } from './visualRng';
import { gameRandom } from './gameRng';
import { moveCharacter } from './physics';
import { MAP, ridgeSquadStaging, type RouteApproach } from './mapRuntime';
import { BODY_REF, canStandFireAt, evaluateCoverAt, evaluateHighShield, evaluateLowShield, shieldForStance } from './cover';
import type { AIContext, AIState, Squad, SquadBoundEvent, SquadTactic, SquadTask, Unit } from './types';
import { ridgeCrestVia, ridgeForestVia, ridgeOffroadPath, ridgeSurfaceY, ridgeWalkableAt } from './offroad';

/* ============================================================================
 * WOBBLE-107：AI 战略实验开关（用真实对局多轮对比选出的赢法，再固化为默认）
 *   0 基线 / 1 配额+进攻超时+团灭重分配 / 2 +弱侧打击 / 3 +避险选路（南环中转）
 * ========================================================================== */
export interface AIStrategyPolicy {
  /** 同队同点硬配额（不让 3~4 支小队堆在同一个点） */
  quota: boolean;
  maxPerTarget: number;
  /** 挤堆惩罚权重（每有一支友军小队打同一点，分数等价多少米） */
  crowdW: number;
  /** 进攻超时：advance 到某点超过该秒数还没进圈、且受压/有友军同点 → 换目标（0=关闭） */
  attackTimeout: number;
  /** 团灭后重新分配目标（不自动冲回阵亡点） */
  wipeRedistribute: boolean;
  /** 弱势方“打弱侧”权重（0=关闭） */
  weakSide: number;
  /** 避险选路权重：C 不在己方手里时，经过 C 枢纽 28m 内的路线加罚 + 经 D 南环中转（0=关闭） */
  avoidHotHub: number;
}
const POLICY_BASE: AIStrategyPolicy = { quota: false, maxPerTarget: 99, crowdW: 5.4, attackTimeout: 0, wipeRedistribute: false, weakSide: 0, avoidHotHub: 0 };
// WOBBLE-107 实验结论（round3 对比 + round4 加测，见 shots/review-107/WOBBLE-107-AI战略多轮实验与南环路修复.md）：p2 胜出 -> 固化为默认
//   p2 = 同点配额(≤2, crowdW 9) + 进攻 30s 超时换点 + 团灭重分配 + 弱势打弱侧 1.2；避险选路(avoidHotHub) 仅保留实验开关
const POLICY_DEFAULT: AIStrategyPolicy = { quota: true, maxPerTarget: 2, crowdW: 9, attackTimeout: 30, wipeRedistribute: true, weakSide: 1.2, avoidHotHub: 0 };
export const AI_POLICY: AIStrategyPolicy = { ...POLICY_BASE, ...POLICY_DEFAULT };
export const AI_PRESETS: Record<string, Partial<AIStrategyPolicy>> = {
  '0': {},
  '1': { quota: true, maxPerTarget: 2, crowdW: 9, attackTimeout: 30, wipeRedistribute: true },
  '2': POLICY_DEFAULT,
  '2raw': { quota: true, maxPerTarget: 2, crowdW: 9, attackTimeout: 30, wipeRedistribute: true, weakSide: 1.2 },
  '3': { quota: true, maxPerTarget: 2, crowdW: 9, attackTimeout: 30, wipeRedistribute: true, weakSide: 1.2, avoidHotHub: 2.6 },
  'Q': { quota: true, maxPerTarget: 2, crowdW: 9 },
  'T': { attackTimeout: 30 },
  'W': { wipeRedistribute: true },
  'S': { weakSide: 1.2 },
  'R': { avoidHotHub: 2.6 },
};
export function setAIStrategy(p: Partial<AIStrategyPolicy> | string): AIStrategyPolicy {
  const o = typeof p === 'string' ? (AI_PRESETS[p] ?? {}) : p;
  Object.assign(AI_POLICY, POLICY_BASE, o);
  return AI_POLICY;
}
const _eye = new THREE.Vector3();
const _tgt = new THREE.Vector3();
const _base = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _dir = new THREE.Vector3();

/** WOBBLE-005A：按真实支撑面/脚底 y 分层。桥面规则只作用于桥板层，桥下浅滩/低沟保留地面层独立逻辑。 */
const ridgeDeckYAt = (x: number, z: number): number | null => MAP.id === 'ridge' ? (MAP.bridgeSurface?.(x, z) ?? null) : null;
const onCBridgeDeck = (x: number, z: number, feetY: number): boolean => {
  const d = ridgeDeckYAt(x, z);
  return d !== null && feetY >= d - 1.35;
};
/** 同 xz 投影按参考脚底高度返回所在层支撑面：桥板层返回 deckY，否则返回地形 ground（桥下不会误抬到桥面）。 */
const layerSurfaceY = (world: AIContext['world'], x: number, z: number, refFootY: number): number => {
  const d = ridgeDeckYAt(x, z);
  if (d !== null && refFootY >= d - 1.35) return d;
  return world.ground(x, z);
};
/** 当前单位所在层：under（桥下低层）/ deck（桥面）/ ground（普通地面）。 */
const unitBridgeLayer = (x: number, z: number, feetY: number): 'under' | 'deck' | 'ground' => {
  const d = ridgeDeckYAt(x, z);
  if (d === null) return 'ground';
  if (feetY >= d - 1.35) return 'deck';
  if (feetY < d - 1.5) return 'under';
  return 'ground';
};

/** 感知/瞄准高度引用统一身体参照（保留感知眼、枪口、头部、胸口不同高度） */
const EYE_STAND = BODY_REF.senseEye.stand;
const EYE_CROUCH = BODY_REF.senseEye.crouch;
const CHEST_STAND = BODY_REF.chest.stand;
const CHEST_CROUCH = BODY_REF.chest.crouch;

export function createAIState(): AIState {
  return {
    coverLow: false,
    coverChecked: false,
    coverHeadSafe: false,
    coverBodyCovered: false,
    coverCounterStand: false,
    coverVerdict: '',
    coverRecheckT: 0,
    targetPoint: 1,
    path: [],
    pathIdx: 0,
    repathTimer: 0,
    retargetTimer: 0,
    mode: 'advance',
    enemyId: -1,
    visible: false,
    senseTimer: 0,
    reaction: 0,
    burstLeft: 0,
    burstCooldown: 0.4,
    fireTimer: 0,
    strafeDir: 1,
    strafeTimer: 1,
    wanderX: 0,
    wanderZ: 0,
    wandering: false,
    wanderWait: 0,
    stuckTimer: 0,
    stuckX: 0,
    stuckZ: 0,
    avoidSign: 1,
    wantJump: false,
    defendOnly: false,
    bubbleCooldown: 0,
    alertT: 0,
    entryNode: 0,
    coverIdx: -1,
    coverSearchT: 0,
    coverHold: 0,
    peekT: 0,
    peekSide: 1,
    peekX: 0,
    peekZ: 0,
    coverLostT: 0,
    coverApproachT: 0,
    grenades: 2,
    grenadeCooldown: 0,
    nadeThrowT: 0,
    nadeDodgeT: 0,
    nadeDodgeX: 0,
    nadeDodgeZ: 0,
    hurtBy: -1,
    hurtByT: 0,
    squadId: -1,
    role: 'front',
    slot: 0,
    routeVersion: 0,
    avoidEdges: [],
    avoidT: 0,
    regroupT: 0,
    rallyHoldUntil: 0,
    rallyX: 0,
    rallyZ: 0,
    stallT: 0,
    failReason: '',
    guardX: 0,
    guardZ: 0,
    lastSeenX: 0,
    lastSeenZ: 0,
    lastSeenY: 0,
    lastSeenT: -99,
    suppressT: -4,
    suppressX: 0,
    suppressZ: 0,
    suppressFireT: 0,
    avoidCoverIdx: -1,
    avoidCoverT: 0,
    boundT: 0,
    boundCd: 0,
    boundX: 0,
    boundZ: 0,
    contactT: 0,
    lastShotTargetId: -1,
    boundEventId: -1,
    boundRole: 'none',
    offPath: false,
    rpgAmmo: 4,
    rpgCd: 2.5,
  };
}

/** WOBBLE-004：近失弹/火力压制（只记录来袭方向，不把隐蔽射手设成全知锁定的 enemyId） */
export function suppressAI(unit: Unit, sx: number, sz: number, strength = 1): void {
  const ai = unit.ai;
  if (!ai || !unit.alive) return;
  // WOBBLE-013：小队专精 Lv2 抗压（被压制时间 ×0.65）
  ai.suppressT = Math.max(ai.suppressT, (1.2 + 0.6 * strength) * (unit.suppressK ?? 1));
  ai.suppressX = sx;
  ai.suppressZ = sz;
  ai.alertT = Math.max(ai.alertT, 1.5);
  ai.senseTimer = Math.min(ai.senseTimer, 0.05);
  if (ai.mode !== 'cover') ai.coverSearchT = Math.min(ai.coverSearchT, 0.12);
}

/** WOBBLE-004：队友倒下 → 近邻队友警觉、压制、寻找掩体（伤员位置/枪声方向来自已发生的真实伤害） */
export function notifyCasualty(ctx: AIContext, victim: Unit, killer: Unit | null): void {
  const sx = killer ? killer.pos.x : victim.pos.x;
  const sz = killer ? killer.pos.z : victim.pos.z;
  for (const o of ctx.units) {
    if (o === victim || !o.alive || !o.ai || o.team !== victim.team) continue;
    const d = Math.hypot(o.pos.x - victim.pos.x, o.pos.z - victim.pos.z);
    if (d > 24) continue;
    const ai = o.ai;
    ai.suppressT = Math.max(ai.suppressT, 1.5);
    ai.suppressX = sx;
    ai.suppressZ = sz;
    ai.alertT = Math.max(ai.alertT, 1.6);
    if (ai.mode !== 'cover') ai.coverSearchT = Math.min(ai.coverSearchT, 0.18);
    ctx.stats.casualtyAlerts = (ctx.stats.casualtyAlerts ?? 0) + 1;
  }
  const sq = ctx.squads?.find((s) => s.memberIds.includes(victim.id));
  if (sq) sq.lastCasualtyT = ctx.time;
}

/** 掩体点是否空闲（占用者已阵亡 / 已经离开该掩体 → 视为空闲） */
function coverClaimFree(unit: Unit, ctx: AIContext, idx: number): boolean {
  const o = ctx.coverClaims[idx];
  if (o < 0 || o === unit.id) return true;
  const ou = ctx.units[o];
  return !ou || !ou.alive || !ou.ai || ou.ai.mode !== 'cover' || ou.ai.coverIdx !== idx;
}

/** 释放自己占着的掩体点（必须在把 mode 改成 advance / coverIdx 改成 -1 之前调用） */
function releaseCoverClaim(unit: Unit, ctx: AIContext): void {
  const ai = unit.ai;
  if (!ai) return;
  const idx = ai.coverIdx;
  if (idx >= 0 && idx < ctx.coverClaims.length && ctx.coverClaims[idx] === unit.id) ctx.coverClaims[idx] = -1;
}

/** 为高掩体找一侧“绕出掩体边缘能站起开火”的探头站位：沿掩体面切向逐步外移，统一用站姿枪口(1.58)到真实敌人胸口判定 */
function findPeekSpot(
  cp: { x: number; y: number; z: number; nx: number; nz: number },
  enemy: ThreatPos,
  world: AIContext['world'],
  side: number,
): { x: number; z: number } | null {
  for (let off = 0.75; off <= 2.15; off += 0.45) {
    const qx = cp.x - cp.nz * side * off;
    const qz = cp.z + cp.nx * side * off;
    if (!MAP.inBounds(qx, qz, 1.0)) continue;
    const qy = layerSurfaceY(world, qx, qz, cp.y);
    if (Math.abs(qy - cp.y) > 0.85) continue;
    if (world.isBlocked(qx, qz, 0.4, qy)) continue;
    // R2.1：探头位也按真实落脚地形与对手实际姿态评估；必须站起能打到对手胸口/头部（统一站姿枪口 1.58）
    if (canStandFireAt(world, { x: qx, z: qz, footY: qy }, enemy)) {
      return { x: qx, z: qz };
    }
  }
  return null;
}

/** 被玩家/AI 打中（或听到近处枪声）后立刻警觉：把攻击者设为当前敌人、缩短反应（不再对背后冷枪无动于衷） */
export function alertAI(unit: Unit, attackerId: number, reactionCap = 0.2, alertTime = 2.6): void {
  const ai = unit.ai;
  if (!ai) return;
  ai.alertT = Math.max(ai.alertT, alertTime);
  if (ai.enemyId !== attackerId) {
    ai.enemyId = attackerId;
    ai.reaction = Math.min(ai.reaction, reactionCap);
    ai.burstCooldown = Math.min(ai.burstCooldown, 0.12);
  }
  ai.senseTimer = Math.min(ai.senseTimer, 0.05);
}

/**
 * 到达后复核（R2.1）：用真实落脚位置（unit.pos.y）与当前敌人实际姿态/位置/地形重新评价，
 * 与生成、选点、测试共用 evaluateCoverAt/BODY_REF。
 * 低掩体：只有头部被挡住才计为安全蹲藏（crouchHides）；仅身体部分遮挡计 partialCoverArrivals，不冒充安全。
 */
function recheckCoverAt(unit: Unit, threat: ThreatPos, ctx: AIContext): ReturnType<typeof shieldForStance> & { bodyCovered: boolean; ev: ReturnType<typeof evaluateCoverAt> } {
  const ai = unit.ai!;
  const cp = ctx.world.coverPoints[ai.coverIdx];
  const enemyCrouched = threat.crouched;
  const ev = evaluateCoverAt(ctx.world, { x: unit.pos.x, z: unit.pos.z, footY: unit.pos.y }, threat);
  const sh = shieldForStance(ev, cp.stance);
  const first = !ai.coverChecked;
  ai.coverChecked = true;
  ai.coverRecheckT = 0.5;
  ai.coverHeadSafe = sh.headSafe;
  ai.coverBodyCovered = ev.bodyCovered;
  ai.coverCounterStand = sh.canCounter;
  ai.coverVerdict = sh.verdict;
  if (first) {
    ctx.stats.coverArrives = (ctx.stats.coverArrives ?? 0) + 1;
    if (cp.stance === 0) {
      if (sh.headSafe) ctx.stats.crouchHides = (ctx.stats.crouchHides ?? 0) + 1;
      else ctx.stats.partialCoverArrivals = (ctx.stats.partialCoverArrivals ?? 0) + 1;
    }
  }
  const log = ctx.coverRecheckLog;
  if (log && (first || log.length < 200)) {
    const last = log.length ? log[log.length - 1] : null;
    if (first || !last || last.unitId !== unit.id || last.cpIdx !== ai.coverIdx || last.verdict !== sh.verdict) {
      log.push({
        t: Math.round(ctx.time * 100) / 100,
        unitId: unit.id, team: unit.team, cpIdx: ai.coverIdx,
        cpX: cp.x, cpY: cp.y, cpZ: cp.z, stance: cp.stance,
        x: unit.pos.x, y: unit.pos.y, z: unit.pos.z,
        enemyX: threat.x, enemyZ: threat.z, enemyFootY: threat.footY, enemyCrouched,
        dist: Math.hypot(threat.x - unit.pos.x, threat.z - unit.pos.z),
        headBlocked: ev.headBlocked, torsoTopBlocked: ev.torsoTopBlocked, playerEyeBlocked: ev.playerEyeBlocked,
        chestBlocked: ev.chestBlocked, bodyCovered: ev.bodyCovered,
        standHeadBlocked: ev.standHeadBlocked, standChestBlocked: ev.standChestBlocked,
        canCounterStandChest: ev.canCounterStandChest, canCounterStandHead: ev.canCounterStandHead,
        headSafe: sh.headSafe, verdict: sh.verdict,
        staticProtection: cp.protection ?? null,
        firstArrival: first,
      });
    }
  }
  return { ...sh, bodyCovered: ev.bodyCovered, ev };
}

interface ThreatPos { x: number; z: number; footY: number; crouched: boolean; }

/** 从世界掩体点里为 AI 挑一个“背对威胁方向、按真实射线确实有保护”的掩体点（返回 coverPoints 索引，-1 = 没有）。 */
function findCoverFor(unit: Unit, threat: ThreatPos, ctx: AIContext, maxDist: number): number {
  const cps = ctx.world.coverPoints;
  const world = ctx.world;
  const ai = unit.ai;
  let best = -1;
  let bestScore = Infinity;
  const eCx = threat.x, eCz = threat.z;
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    if (cp.removed) continue; // WOBBLE-016：掩体已被打掉
    if (ai && i === ai.avoidCoverIdx && ai.avoidCoverT > 0) continue;
    const dx = cp.x - unit.pos.x;
    const dz = cp.z - unit.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > maxDist || d < 0.8) continue;
    // 分层：桥面单位不选桥下地面掩体，桥下/低沟单位不选桥面或高处层掩体
    if (MAP.id === 'ridge' && Math.abs(cp.y - unit.pos.y) > 2.6) continue;
    if (!coverClaimFree(unit, ctx, i)) continue; // 已被其他 AI 占用 → 不再抢同一块掩体
    const tex = eCx - cp.x;
    const tez = eCz - cp.z;
    const tl = Math.hypot(tex, tez) || 1;
    if (tl < 4.5) continue; // 贴脸来不及进掩体
    const facing = (cp.nx * tex + cp.nz * tez) / tl; // 敌人在掩体法向的反侧时 ≈ -1（最正）
    if (facing > -0.3) continue;
    // R2.1：按敌人真实姿态/实际落脚点与掩体点地形取入射线（与生成/复核共用 BODY_REF）
    let lowPartial = false;
    if (cp.stance === 0) {
      const ev = evaluateLowShield(world, { x: cp.x, z: cp.z, footY: cp.y }, threat);
      // 低掩体：必须站起能反击，并且头部安全或至少身体被部分遮挡；头部暴露的只作次选
      if (!ev.canCounter) continue;
      if (ev.lowVerdict === 'crouch-safe') {
        lowPartial = false;
      } else if (ev.lowVerdict === 'partial-body') {
        lowPartial = true;
      } else continue;
    } else {
      // 高掩体：站立头胸被真实敌方枪线挡住（侧探位在奔跑/探头时再按共享枪口参照验证）
      const ev = evaluateHighShield(world, { x: cp.x, z: cp.z, footY: cp.y }, threat);
      if (!ev.standSafe) continue;
    }
    // 近、正对敌人优先；安全低掩体小幅加分，部分遮挡低掩体作为次选（明显加罚），避免把露头矮挡当安全蹲藏
    const lowPenalty = cp.stance === 0 ? (lowPartial ? 3.0 : 0.6) : 0;
    const score = d - facing * 2.2 + lowPenalty + gameRandom() * 3.5;
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  return best;
}

/** 头顶沙雕短气泡：设置文本 + 冷却 */
function say(unit: Unit, text: string): void {
  const ai = unit.ai;
  if (!ai) return;
  unit.bubbleText = text;
  unit.bubbleT = 1.5;
  ai.bubbleCooldown = visualRange(4.5, 8.5);
}

function teamOwnsAll(team: Team, ctx: AIContext): boolean {
  for (let i = 0; i < MAP.points.length; i++) {
    if (ctx.pointOwner[i] !== team) return false;
  }
  return true;
}

/** 开局前锋安全集结点（A/D 外侧、己方基地与据点之间，远离敌方视线） */
export const VANGUARD_RALLY: [{ x: number; z: number }, { x: number; z: number }] = MAP.vanguardRally as [{ x: number; z: number }, { x: number; z: number }];
/** 某单位属于本队第几小队与槽位（每 4 名 AI 一组；12v12 时每队 3 组，24v24 时每队 6 组） */
export function squadSlotOfUnit(unitId: number, teamSize = 12): { team: Team; squadIdx: number; slot: number } {
  const team: Team = unitId < teamSize ? 0 : 1;
  // 蓝队 0 号是玩家：玩家占 0 号槽（第 0 小队），AI 1..23 依次填满剩余 23 个槽 → 六组各 4 人
  // 红队 24..47 → 局部 0..23，同样六组各 4 人
  const local = team === 0 ? unitId : unitId - teamSize;
  return { team, squadIdx: Math.floor(local / 4), slot: local % 4 };
}

/** WOBBLE-108：兵种岗位——突击/工程=前排尖兵（先进圈、贴脸）；医疗/支援/侦察=后排（圈外掩护：拉人优先 / 架枪放弹 / 侦察标记与信标） */
function classRole(unit: Unit): 'front' | 'rear' {
  const cls = unit.cls ?? 'assault';
  return cls === 'assault' || cls === 'engineer' ? 'front' : 'rear';
}

function aliveMembers(squad: Squad, ctx: AIContext): Unit[] {
  const out: Unit[] = [];
  for (const id of squad.memberIds) {
    const u = ctx.units[id];
    if (u && u.alive) out.push(u);
  }
  return out;
}
function squadCentroid(squad: Squad, ctx: AIContext): { x: number; z: number } {
  let sx = 0;
  let sz = 0;
  const ms = aliveMembers(squad, ctx);
  if (ms.length === 0) return { x: squad.anchorX, z: squad.anchorZ };
  for (const m of ms) { sx += m.pos.x; sz += m.pos.z; }
  return { x: sx / ms.length, z: sz / ms.length };
}
function pathStartIndex(p: { x: number; z: number }[], x: number, z: number): number {
  let i = 0;
  // 跳过已经在身后的起点路点/已到达的近路点，避免“重新寻路先往回走”的振荡
  while (i < p.length - 1 && Math.hypot(p[i].x - x, p[i].z - z) < 3.2) i++;
  return i;
}
/** WOBBLE-008：越野路线的接入点——按折线最近投影找下一个要去的路点（避免中途重同步时走回锚点/起点） */
function routeEntryIndex(p: { x: number; z: number }[], x: number, z: number): number {
  if (p.length <= 1) return 0;
  let bs = 0, bt = 0, bd = Infinity;
  for (let i = 0; i < p.length - 1; i++) {
    const ax = p[i].x, az = p[i].z, bx = p[i + 1].x, bz = p[i + 1].z;
    const dx = bx - ax, dz = bz - az, l2 = dx * dx + dz * dz || 1;
    const t = clamp(((x - ax) * dx + (z - az) * dz) / l2, 0, 1);
    const d = Math.hypot(x - (ax + dx * t), z - (az + dz * t));
    if (d < bd) { bd = d; bs = i; bt = t; }
  }
  const idx = bt < 0.12 && bs > 0 ? bs : bs + 1;
  return Math.min(p.length - 1, idx);
}
function avoidSet(ai: AIState): Set<string> {
  return new Set(ai.avoidT > 0 ? ai.avoidEdges : []);
}
function laneEntries(point: number, lane: number): number[] {
  return MAP.entryLanes[point]?.[lane] ?? [MAP.pointNode[point]];
}
function entryNodeOf(point: number, lane: number, first: boolean): number {
  const es = laneEntries(point, lane);
  return first ? es[0] : es[es.length - 1];
}

function routeLenFrom(anchor: { x: number; z: number }, route: { x: number; z: number }[]): number {
  let px = anchor.x, pz = anchor.z, len = 0;
  for (const p of route) { len += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; }
  return len;
}
function routeNodeKeys(route: { x: number; z: number }[]): string[] {
  return route.map((p) => `${Math.round(p.x)},${Math.round(p.z)}`);
}
/** 目标价值：中点 C 的桥/谷地枢纽权重 + 争夺/失守压力；只读公开战况，不读隐蔽敌人 */
function pointStrategicValue(team: Team, i: number, ctx: AIContext): number {
  // WOBBLE-006R：去掉 C 永久加权；按旗态、能否改变多数、争夺/可夺性评分
  let v = 1;
  if (ctx.pointOwner[i] === null) v += 0.35;
  if (ctx.contested[i]) v += 0.5;
  const own = ctx.pointOwner.filter((o) => o === team).length;
  const enemy = ctx.pointOwner.filter((o) => o !== null && o !== team).length;
  if (ctx.pointOwner[i] !== null && ctx.pointOwner[i] !== team) {
    const pull = team === BLUE ? ctx.control[i] > -0.985 : ctx.control[i] < 0.985;
    if (pull) v += 0.55;
    if (enemy >= own) v += 0.35;
  }
  if (ctx.pointOwner[i] === team && ctx.contested[i]) v += 0.6;
  return v;
}
function inEastRear(c: { x: number; z: number }): boolean { return c.x > 16 && c.z > 24; }

/* ============================================================================
 * WOBBLE-008《野路子》：越野非常规路线 + 战术多样性
 *  - flank ：宽侧翼包抄（绕到据点侧后进圈）
 *  - ridge ：越脊打法（先爬上最高脊点，再从高处压下来）
 *  - forest：穿林渗透（钻林带断视线接近）
 *  - road  ：常规导航路网（保留给另一半小队，混合出现）
 * ========================================================================== */
/** 据点侧翼落点：以“据点→己方基地”为正面来向，向 side 方向偏 55°~140°、半径 R 处找可走的落点 */
function ridgePointFlankSpot(ctx: AIContext, team: Team, pointIdx: number, side: number, r: number): { x: number; z: number } | null {
  if (MAP.id !== 'ridge') return null;
  const p = MAP.points[pointIdx];
  const home = MAP.teamHome[team];
  const base = Math.atan2(home.z - p.z, home.x - p.x);
  for (const da of [96, 82, 112, 68, 126, 55, 140]) {
    const ang = base + side * (da * Math.PI) / 180;
    const R = CAPTURE_RADIUS + r;
    const x = p.x + Math.cos(ang) * R, z = p.z + Math.sin(ang) * R;
    if (!ridgeWalkableAt(ctx.world, x, z, 1.0)) continue;
    const gy = ridgeSurfaceY(x, z);
    if (pointIdx === 2 && Math.abs(gy - p.y) > 4.5) continue; // C 在沟底：别选到需要跳下的高坎
    if (Math.abs(gy - p.y) > 9) continue;
    return { x: +x.toFixed(1), z: +z.toFixed(1) };
  }
  return null;
}

/** 给小队掷战术路线（只在换目标/开局/转守后重掷）：约六成走野路，且同一目标最多 1 支越野队（另一支走大路形成夹击） */
function rollSquadTactic(squad: Squad, ctx: AIContext, point: number): void {
  squad.tacticPoint = point;
  if (MAP.id !== 'ridge') { squad.tactic = 'road'; squad.tacticSide = 0; return; }
  if (ctx.pointOwner[point] === squad.team) { squad.tactic = 'road'; squad.tacticSide = 0; return; }
  const peers = (ctx.squads ?? []).filter((o) => o !== squad && o.team === squad.team && o.task !== 'guard');
  const alivePeer = peers.filter((o) => aliveMembers(o, ctx).length > 0);
  const samePoint = alivePeer.filter((o) => o.targetPoint === point && o.tactic !== 'road' && o.tacticPoint === point);
  const offCount = alivePeer.filter((o) => o.tactic !== 'road' && o.tacticPoint === o.targetPoint).length;
  if (samePoint.length > 0) { squad.tactic = 'road'; squad.tacticSide = 0; return; }
  // 开局各队第一支出发的小队必有一支走野路；之后每队保持约 1/2 越野比例
  let pOff = 0.56;
  if (ctx.time < 2 && offCount === 0) pOff = 1;
  else if (offCount >= Math.max(2, Math.ceil(alivePeer.length * 0.6))) pOff = 0.3;
  if (gameRandom() > pOff) { squad.tactic = 'road'; squad.tacticSide = 0; return; }
  const r = gameRandom();
  let kind: SquadTactic;
  if (point === 3) kind = r < 0.55 ? 'forest' : 'flank';       // D 货场林缘：穿林为主
  else if (point === 2) kind = r < 0.52 ? 'ridge' : 'flank';   // C 海关：越脊 / 侧翼
  else if (point === 1) kind = r < 0.62 ? 'ridge' : 'flank';   // B 泵站丘顶：越脊为主
  else kind = r < 0.45 ? 'forest' : 'flank';
  let side = gameRandom() < 0.5 ? 1 : -1;
  const usedSides = alivePeer.filter((o) => o.targetPoint === point).map((o) => o.tacticSide);
  if (usedSides.includes(side)) side = -side;
  squad.tactic = kind;
  squad.tacticSide = side;
  // 先看落点是否可走，否则换一种
  if (!ridgePointFlankSpot(ctx, squad.team, point, side, 6.5)) { squad.tactic = 'road'; squad.tacticSide = 0; }
}

/** 生成/重建越野路线（失败返回 false，由调用方退回常规导航路网） */
function assignOffroadRoute(squad: Squad, ctx: AIContext, anchor: { x: number; z: number }): boolean {
  if (MAP.id !== 'ridge' || squad.tactic === 'road' || squad.tacticPoint !== squad.targetPoint) return false;
  const p = MAP.points[squad.targetPoint];
  const flank = ridgePointFlankSpot(ctx, squad.team, squad.targetPoint, squad.tacticSide, 6.5);
  if (!flank) return false;
  const vias: { x: number; z: number }[] = [];
  if (squad.tactic === 'ridge') { const c = ridgeCrestVia(ctx.world, anchor.x, anchor.z, flank.x, flank.z); if (c) vias.push(c); }
  else if (squad.tactic === 'forest') { const f = ridgeForestVia(anchor.x, anchor.z, flank.x, flank.z); if (f) vias.push(f); }
  const pts = ridgeOffroadPath(ctx.world, anchor.x, anchor.z, flank.x, flank.z, {
    vias,
    avoidRoad: squad.tactic === 'ridge' ? 1.15 : 1.75,
    forest: squad.tactic === 'forest',
    highBias: squad.tactic === 'ridge' ? 1 : 0,
  });
  if (!pts || pts.length < 2) {
    ctx.stats.offroadFails = (ctx.stats.offroadFails ?? 0) + 1;
    ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team: squad.team, squadId: squad.id, tactic: squad.tactic, side: squad.tacticSide, pointIdx: squad.targetPoint, kind: 'fail', x: Math.round(anchor.x), z: Math.round(anchor.z), len: 0, n: 0 });
    return false;
  }
  const route: { x: number; z: number; deck?: boolean }[] = pts.map((q) => ({ ...q }));
  // 从侧翼落点补进圈点：圈边 → 圈内 0.5R → 0.2R（从侧后进旗圈）
  const midX = p.x + (flank.x - p.x) * 0.55, midZ = p.z + (flank.z - p.z) * 0.55;
  if (ridgeWalkableAt(ctx.world, midX, midZ, 0.45)) route.push({ x: +midX.toFixed(1), z: +midZ.toFixed(1) });
  route.push({ x: +(p.x + (flank.x - p.x) * 0.18).toFixed(1), z: +(p.z + (flank.z - p.z) * 0.18).toFixed(1) });
  const prevKey = squad.approachKey;
  squad.route = route;
  squad.offroad = true;
  squad.offroadArrived = false;
  squad.entryNode = -1;
  squad.approachKey = 'off_' + squad.tactic + (squad.tacticSide > 0 ? 'L' : 'R') + squad.targetPoint;
  squad.approachLabel = (squad.tactic === 'ridge' ? '越脊侧击' : squad.tactic === 'forest' ? '穿林渗透' : '侧翼包抄') + (vias.length ? (squad.tactic === 'forest' ? '·走林带' : '·走高地') : '');
  squad.approachKind = 'flank';
  squad.anchorX = anchor.x;
  squad.anchorZ = anchor.z;
  squad.laneAnchorX = anchor.x;
  squad.laneAnchorZ = anchor.z;
  const changed = prevKey !== squad.approachKey && squad.routeVersion > 0;
  squad.routeVersion++;
  ctx.stats.offroadRoutes = (ctx.stats.offroadRoutes ?? 0) + 1;
  ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team: squad.team, squadId: squad.id, tactic: squad.tactic, side: squad.tacticSide, pointIdx: squad.targetPoint, kind: 'assign', x: Math.round(anchor.x), z: Math.round(anchor.z), len: Math.round(routeLenFrom(anchor, route)), n: route.length });
  if (changed) { squad.lastRouteChangeT = ctx.time; squad.flankRushDone = false; squad.flankRushUntil = 0; }
  syncSquadMembers(squad, ctx);
  return true;
}

/** WOBBLE-004：阵营方向 + 共享路段 + 友军拥堵 + 近期已知伤亡 + 受阻记忆 + 目标价值 + 绕行时间 */
function assignScoredRidgeC(squad: Squad, ctx: AIContext, _laneOverride?: 0 | 1 | 2, anchorOverride?: { x: number; z: number }): boolean {
  const anchor = anchorOverride ?? squadCentroid(squad, ctx);
  const point = squad.targetPoint;
  const defs = MAP.routeApproaches?.(point, squad.team) ?? [];
  const aliveSquads = (ctx.squads ?? []).filter((o) => o !== squad && o.team === squad.team && o.targetPoint === point && o.task !== 'guard' && aliveMembers(o, ctx).length > 0);
  const underHeavyFire = squad.routeVersion > 0 &&
    (ctx.time - squad.lastCasualtyT < 12 || ctx.time - squad.lastBlockedT < 12 ||
      aliveSquads.some((o) => (ctx.time - o.lastCasualtyT < 10 || ctx.time - o.lastBlockedT < 10)));
  const ownRouteKeys = new Set(routeNodeKeys(squad.route.slice(0, Math.max(0, squad.route.length - 1))));
  const aliveKeys = aliveSquads.map((o) => ({ owner: o, keys: new Set(routeNodeKeys(o.route.slice(0, Math.max(0, o.route.length - 1)))) }));
  let best: { def: RouteApproach; route: { x: number; z: number }[]; score: number; len: number } | null = null;
  const debugCands: { key: string; len: number; score: number; sameApproach: number; shared: number; shareK: number; nearFriends: number; losses: number }[] = [];
  for (const def of defs) {
    if (def.requiresEastRear && !inEastRear(anchor)) continue;
    const route = ctx.getPathToPoint(anchor.x, anchor.z, point, def.entry);
    if (route.length === 0) continue;
    const len = routeLenFrom(anchor, route);
    const timeSec = len / 6.2;
    let score = timeSec + def.risk * 1.35 - pointStrategicValue(squad.team, point, ctx) * 0.18;
    // 开局三支 C 小队按“正面 / 低路或坡肩 / 绕行”错开，避免全部被最短桥头路线吸成排队对射。
    const sameKindCount = aliveSquads.filter((o) => o.approachKind === def.kind).length;
    if (squad.routeVersion === 0 && sameKindCount > 0) score += 2.8 * sameKindCount;
    // 正面队在桥头持续掉人/堵死时，侧后路线的换路粘性必须让位于真实伤亡信号。
    if (underHeavyFire && squad.approachKind === 'front' && def.kind !== 'front') score -= 4.6;
    // 任务先于路线：侧翼任务偏向低沟/高路/东岸侧翼，正面任务仍可按拥堵改路。
    if (squad.task === 'flank' && (def.kind === 'low' || def.kind === 'high' || def.kind === 'flank')) score -= 1.7;
    // 友军共享路段/同入口拥堵：按唯一节点集合统计，避免公共干道把共享率算到 >1；同入口只看同一入口小队是否覆盖。
    const anchorKey = `${Math.round(anchor.x)},${Math.round(anchor.z)}`;
    const routeKeys = routeNodeKeys(route);
    const sharedSet = new Set<string>();
    const sameSet = new Set<string>();
    for (const { owner, keys } of aliveKeys) {
      if (owner.approachKey !== def.key && owner.entryNode !== def.entry) {
        for (const k of routeKeys) {
          if (k !== anchorKey && keys.has(k)) sharedSet.add(k);
        }
      } else {
        for (const k of routeKeys) {
          if (k === anchorKey || !keys.has(k)) continue;
          sharedSet.add(k);
          sameSet.add(k);
        }
      }
    }
    const shared = sharedSet.size;
    const sameApproach = sameSet.size;
    if (sameApproach > 0) score += 8.6;
    const shareK = shared / Math.max(1, route.length - 1);
    if (shareK > 0.25) score += 1.4 + Math.min(3.0, shareK * 3.8);
    else if (shared > 0) score += Math.min(1.0, shared * 0.12);
    // 实际 20m 起点附近友军肉墙/排队密度（公开可见的友军位置）
    let nearFriends = 0;
    for (const o of ctx.units) {
      if (!o.alive || o.team !== squad.team || squad.memberIds.includes(o.id)) continue;
      for (let ri = 0; ri < route.length; ri += 2) {
        if (Math.hypot(o.pos.x - route[ri].x, o.pos.z - route[ri].z) < 9) { nearFriends++; break; }
      }
    }
    score += Math.min(4.0, nearFriends * 0.12);
    // 最近 22s 内同队真实阵亡在路线 12m 内的伤情记忆
    let losses = 0;
    for (const d of ctx.deathLog ?? []) {
      if (d.team !== squad.team || ctx.time - d.t > 22 || d.t > ctx.time) continue;
      for (let ri = 0; ri < route.length; ri += 2) {
        if (Math.hypot(d.x - route[ri].x, d.z - route[ri].z) < 12) { losses++; break; }
      }
    }
    if (losses > 0) score += Math.min(6.0, losses * 1.15);
    // 前队受阻/近期减员 → 后队换侧路；自己的旧路受阻且已冷却才允许重评。
    for (const o of aliveSquads) {
      if (o.approachKey !== def.key) continue;
      if (ctx.time - o.lastBlockedT < 12) score += 3.8;
      if (ctx.time - o.lastCasualtyT < 10) score += 1.8;
    }
    if (squad.approachKey === def.key) {
      if (ctx.time - squad.lastBlockedT < 12) score += 3.5;
      if (ctx.time - squad.lastCasualtyT < 10) score += 1.8;
      if (squad.routeVersion > 0) score -= 3.6; // WOBBLE-005A：粘性/迟滞加大，避免受压时全队轮换入口
      // 其他小队已占满同一入口且自己不是前队 → 主动让路
      if (sameApproach > 1) score += 1.2;
    }
    // WOBBLE-005A：C 点反攻角色锁定——低沟/山肩/侧翼小队优先保持侧射职责，只有明显更优才跨职责切换；
    // 同职责换入口代价小，防止“受阻就把侧队全换成正面、正面全换侧队”的音乐椅轮换。
    if (squad.routeVersion > 0 && def.key !== squad.approachKey) {
      if (def.kind === squad.approachKind) score += 1.2;
      else if (squad.approachKind === 'low' || squad.approachKind === 'high' || squad.approachKind === 'flank') score += 4.2;
      else score += 2.4;
    }
    debugCands.push({ key: def.key, len: Math.round(len), score: Math.round(score * 100) / 100, sameApproach, shared, shareK: Math.round(shareK * 100) / 100, nearFriends, losses });
    if (!best || score < best.score - 0.001) best = { def, route, score, len };
  }
  if (ctx.time < 1.5) {
    const dbg = ctx as unknown as { routeScoreLog?: unknown[] };
    (dbg.routeScoreLog ??= []).push({ t: Math.round(ctx.time * 10) / 10, squad: squad.id, team: squad.team, task: squad.task, anchor: { x: Math.round(anchor.x), z: Math.round(anchor.z) }, cands: debugCands });
  }
  if (!best) {
    ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1; ((ctx as any).routeFailLog ??= []).push({ t: Math.round(ctx.time * 10) / 10, where: "squad_pick", squad: squad.id, team: squad.team, task: squad.task, target: squad.targetPoint, entry: squad.entryNode, rv: squad.routeVersion, x: Math.round(squad.anchorX), z: Math.round(squad.anchorZ) });
    squad.lastBlockedT = ctx.time;
    return false;
  }
  const changedEntry = squad.entryNode !== best.def.entry && squad.routeVersion > 0;
  const changedApproach = squad.approachKey !== best.def.key && squad.routeVersion > 0;
  squad.entryNode = best.def.entry;
  squad.approachKey = best.def.key;
  squad.approachLabel = best.def.label;
  squad.approachKind = best.def.kind;
  squad.route = best.route;
  squad.anchorX = anchor.x;
  squad.anchorZ = anchor.z;
  squad.laneAnchorX = anchor.x;
  squad.laneAnchorZ = anchor.z;
  squad.routeVersion++;
  if (changedEntry) ctx.stats.entrySwitches = (ctx.stats.entrySwitches ?? 0) + 1;
  ctx.stats.routeRescores = (ctx.stats.routeRescores ?? 0) + 1;
  if (ownRouteKeys.size > 0) {
    if (changedApproach) {
      ctx.stats.routeSwitchesByScore = (ctx.stats.routeSwitchesByScore ?? 0) + 1;
      squad.lastRouteChangeT = ctx.time;
      squad.flankRushDone = false;
      squad.flankRushUntil = 0;
    } else ctx.stats.routeKeeps = (ctx.stats.routeKeeps ?? 0) + 1;
  }
  syncSquadMembers(squad, ctx);
  return true;
}

/** 为小队选路线：断岭 C 点用动态评分候选；其它点/旧图保持按入口组最短可达。 */
function assignSquadRoute(squad: Squad, ctx: AIContext, laneOverride?: 0 | 1 | 2, anchorOverride?: { x: number; z: number }, _rescore = false): boolean {
  const anchor0 = anchorOverride ?? squadCentroid(squad, ctx);
  // WOBBLE-008：越野战术（侧翼/越脊/穿林）优先走 offroad 路线；生成失败则退回常规导航路网
  if (MAP.id === 'ridge' && squad.tactic !== 'road' && squad.tacticPoint === squad.targetPoint) {
    if (assignOffroadRoute(squad, ctx, anchor0)) return true;
    // 失败先换另一侧再试一次，仍失败才退回常规导航路网
    squad.tacticSide = -squad.tacticSide;
    if (assignOffroadRoute(squad, ctx, anchor0)) { ctx.stats.offroadSwitches = (ctx.stats.offroadSwitches ?? 0) + 1; return true; }
    squad.tactic = 'road';
    squad.tacticSide = 0;
    squad.offroad = false;
  }
  if (MAP.id === 'ridge' && squad.targetPoint === 2 && MAP.routeApproaches) {
    return assignScoredRidgeC(squad, ctx, laneOverride, anchorOverride);
  }
  const lane = laneOverride ?? squad.lane;
  const anchor = anchorOverride ?? squadCentroid(squad, ctx);
  const point = squad.targetPoint;
  // WOBBLE-006R：整条路线比较全部入口（不只取首个可达入口组），并计入同入口友军拥堵
  const entries: number[] = [...new Set([...(laneEntries(point, lane)), ...laneEntries(point, 0), ...laneEntries(point, 1), ...laneEntries(point, 2)])];
  const cands: { entry: number; route: { x: number; z: number }[]; len: number; score: number }[] = [];
  for (const entry of entries) {
    const route = ctx.getPathToPoint(anchor.x, anchor.z, point, entry);
    if (route.length === 0) continue;
    const len = routeLenFrom(anchor, route);
    let crowd = 0;
    for (const o of ctx.squads ?? []) {
      if (o !== squad && o.team === squad.team && o.targetPoint === point && o.entryNode === entry && o.task !== 'guard') crowd++;
    }
    cands.push({ entry, route, len, score: len + crowd * 7.0 + (squad.lane === lane ? 0 : 0) });
  }
  // WOBBLE-107：避险选路——目标 A/E、己方在远端、C 不在己方手里时：加“经 D 南环”的无 C 备选，并给经过 C 枢纽的路线加风险罚分
  if (AI_POLICY.avoidHotHub > 0 && MAP.id === 'ridge' && ctx.pointOwner[2] !== squad.team) {
    const via = point === 0 && anchor.x > 0 ? { p: 3, e1: MAP.entryLanes[3][2][0], e2: MAP.entryLanes[0][2][0] }
      : point === 4 && anchor.x < 0 ? { p: 3, e1: MAP.entryLanes[3][0][0], e2: MAP.entryLanes[4][2][0] } : null;
    if (via) {
      const r1 = ctx.getPathToPoint(anchor.x, anchor.z, via.p, via.e1);
      const mid = MAP.points[via.p];
      const r2 = r1.length ? ctx.getPathToPoint(mid.x, mid.z, point, via.e2) : [];
      if (r1.length && r2.length) {
        const routeV = [...r1, ...r2.slice(1)];
        const lenV = routeLenFrom(anchor, routeV);
        let crowdV = 0;
        for (const o of ctx.squads ?? []) { if (o !== squad && o.team === squad.team && o.targetPoint === point && o.task !== 'guard') crowdV++; }
        cands.push({ entry: via.e2, route: routeV, len: lenV, score: lenV + crowdV * 7.0 });
      }
    }
    if (point !== 2) {
      const hot = ctx.contested[2] ? 2.2 : 1.5;
      for (const cd of cands) {
        let minC = 1e9;
        for (const p of cd.route) { const dc = Math.hypot(p.x + 7, p.z + 5); if (dc < minC) minC = dc; }
        if (minC < 28) cd.score += AI_POLICY.avoidHotHub * (28 - minC) * hot;
      }
    }
  }
  if (cands.length > 0) {
    cands.sort((a, b) => a.score - b.score);
    const best = cands[0];
    const entry = best.entry, route = best.route;
    const changedEntry = squad.entryNode !== entry && squad.routeVersion > 0;
    squad.entryNode = entry;
    squad.approachKey = `n${entry}`;
    squad.approachLabel = '入口 ' + entry;
    squad.approachKind = 'generic';
    squad.route = route;
    squad.anchorX = anchor.x;
    squad.anchorZ = anchor.z;
    squad.laneAnchorX = anchor.x;
    squad.laneAnchorZ = anchor.z;
    squad.routeVersion++;
    if (changedEntry) ctx.stats.entrySwitches = (ctx.stats.entrySwitches ?? 0) + 1;
    syncSquadMembers(squad, ctx);
    return true;
  }
  ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1; ((ctx as any).routeFailLog ??= []).push({ t: Math.round(ctx.time * 10) / 10, where: "squad_sync", squad: squad.id, team: squad.team, task: squad.task, target: squad.targetPoint, entry: squad.entryNode, rv: squad.routeVersion, x: Math.round(squad.anchorX), z: Math.round(squad.anchorZ) });
  squad.lastBlockedT = ctx.time;
  return false;
}

/** 把小队路线同步给所有成员（开局/换目标/换入口时）；落单/刚重生成员从当前位置合法接入 */
function syncSquadMembers(squad: Squad, ctx: AIContext): void {
  // WOBBLE-008：越野路线是整队共享的非常规路线——所有成员（含落单/重生）直接按小队路线跟上，不走导航图重算
  if (squad.offroad && squad.tactic !== 'road' && squad.tacticPoint === squad.targetPoint && squad.route.length > 0 && squad.task !== 'guard') {
    for (const id of squad.memberIds) {
      const u = ctx.units[id];
      if (!u || !u.alive || !u.ai) continue;
      const ai = u.ai;
      ai.squadId = squad.id;
      ai.targetPoint = squad.targetPoint;
      ai.entryNode = squad.entryNode;
      ai.routeVersion = squad.routeVersion;
      ai.path = squad.route.map((p) => ({ x: p.x, z: p.z, deck: p.deck }));
      ai.pathIdx = routeEntryIndex(ai.path, u.pos.x, u.pos.z);
      ai.offPath = true;
      ai.repathTimer = 4.5;
      ai.mode = 'advance';
      ai.coverIdx = -1;
      ai.coverSearchT = randRange(0.2, 0.7);
    }
    return;
  }
  const anchor = { x: squad.anchorX, z: squad.anchorZ };
  for (const id of squad.memberIds) {
    const u = ctx.units[id];
    if (!u || !u.alive || !u.ai) continue;
    const ai = u.ai;
    ai.squadId = squad.id;
    ai.targetPoint = squad.targetPoint;
    ai.entryNode = squad.entryNode;
    ai.routeVersion = squad.routeVersion;
    ai.offPath = false;
    const away = Math.hypot(u.pos.x - anchor.x, u.pos.z - anchor.z);
    if (away < 9 || squad.task === 'guard') {
      ai.path = squad.task === 'guard' ? [{ x: squad.guardX + (ai.slot % 2 === 0 ? -2.0 : 2.0) * 0, z: squad.guardZ }, { x: squad.guardX, z: squad.guardZ }] : squad.route.map((p) => ({ x: p.x, z: p.z, deck: p.deck }));
      ai.pathIdx = 0;
    } else {
      const p = ctx.getPathToPoint(u.pos.x, u.pos.z, squad.targetPoint, squad.entryNode, avoidSet(ai), u.pos.y);
      if (p.length > 0) { ai.path = p; ai.pathIdx = 0; }
      else { ai.path = squad.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck })); ai.pathIdx = 0; }
    }
    ai.repathTimer = 3.5;
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.coverSearchT = randRange(0.2, 0.7);
  }
}

function chooseNextTarget(squad: Squad, ctx: AIContext, exclude?: number): void {
  const c = squadCentroid(squad, ctx);
  let best = -1;
  let bestScore = Infinity;
  let fbBest = -1; // WOBBLE-107：配额/冷却把候选全过滤掉时的兜底（退化为基线评分）
  let fbScore = Infinity;
  const ownPts = ctx.pointOwner.filter((o) => o === squad.team).length;
  const enemyPts = ctx.pointOwner.filter((o) => o !== null && o !== squad.team).length;
  const behind = ownPts < enemyPts;
  for (let i = 0; i < MAP.points.length; i++) {
    if (i === exclude) continue;
    if (ctx.pointOwner[i] === squad.team) continue;
    // WOBBLE-014：突袭里未激活 / 已摧毁的站点不作为目标
    if (ctx.pointActive && !ctx.pointActive[i]) continue;
    // WOBBLE-006R：按“全部入口候选中的最短实际可达路线”估时（不能只抽本小队 lane 的第一个入口，
      // 否则 D 区南线小队评估 C 时被高路入口误导而跨图去 A，正中蓝方南桥对撞）；无 C 永久加权
    let d = Infinity, shortestRoute: { x: number; z: number }[] | null = null;
    for (const l of [0, 1, 2]) {
      const es = laneEntries(i, l);
      if (!es.length) continue;
      const route = ctx.getPathToPoint(c.x, c.z, i, es[0]);
      if (!route.length) continue;
      const rl = routeLenFrom(c, route);
      if (rl < d) { d = rl; shortestRoute = route; }
    }
    if (shortestRoute === null) { const route = ctx.getPathToPoint(c.x, c.z, i); if (!route.length) continue; d = routeLenFrom(c, route); }
    let crowd = 0;
    for (const o of ctx.squads ?? []) {
      if (o !== squad && o.team === squad.team && o.targetPoint === i && o.task !== 'guard') crowd++;
    }
    const p = MAP.points[i];
    // 已有友军稳定占领且无威胁的目标降权，让后队转场
    let secure = false;
    if (ctx.pointOwner[i] === squad.team && !ctx.contested[i]) {
      let nearEnemy = 0;
      for (const u of ctx.units) if (u.alive && u.team !== squad.team && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 30) nearEnemy++;
      secure = nearEnemy === 0 && crowd >= 1;
    }
    const laneBias = MAP.id === 'valley' ? (squad.lane === 0 && i === 1 ? -14 : squad.lane === 0 && i === 2 ? 8 : 0) : 0;
    let value = pointStrategicValue(squad.team, i, ctx);
    // WOBBLE-107：弱势方“打弱侧”——优先未被争夺、敌方近处人少的敌占点（换家/偷点）
    if (AI_POLICY.weakSide > 0 && MAP.id === 'ridge' && behind && ctx.pointOwner[i] !== null && ctx.pointOwner[i] !== squad.team) {
      let nearEnemy = 0;
      for (const u of ctx.units) if (u.alive && u.team !== squad.team && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 38) nearEnemy++;
      value += AI_POLICY.weakSide * (1.1 - Math.min(1.1, nearEnemy * 0.28) - (ctx.contested[i] ? 0.35 : 0));
      if (value < 0) value = 0;
    }
    const crowdW = MAP.id === 'ridge' ? AI_POLICY.crowdW : 4.2;
    const score = d / 6.2 + crowd * crowdW - value * 4.0 + (secure ? 8 : 0) + laneBias * 0.2;
    if (score < fbScore) { fbScore = score; fbBest = i; }
    // WOBBLE-107：硬配额 + 放弃目标冷却
    if (AI_POLICY.quota && MAP.id === 'ridge') {
      if (squad.bannedPoint === i && ctx.time < (squad.bannedUntil ?? 0)) continue;
      if (crowd >= AI_POLICY.maxPerTarget) continue;
    }
    if (score < bestScore) { bestScore = score; best = i; }
  }
  if (best < 0) best = fbBest;
  if (best < 0) { squad.lastBlockedT = ctx.time; return; }
  squad.targetPoint = best;
  squad.task = 'advance';
  squad.targetSince = ctx.time;
  squad.guardUntil = 0;
  squad.routeSwitches = 0;
  squad.routeCooldownUntil = ctx.time + 12;
  squad.lastRouteChangeT = ctx.time;
  squad.flankRushDone = false;
  squad.flankRushUntil = 0;
  squad.supportHoldUntil = 0;
  squad.boundNoSpotT = -99;
  squad.boundNoSpotEnemyId = -1;
  // WOBBLE-008：换目标后重掷战术路线（常规路网 / 侧翼包抄 / 越脊 / 穿林）
  squad.offroad = false;
  rollSquadTactic(squad, ctx, best);
  assignSquadRoute(squad, ctx);
}

function setSquadTask(squad: Squad, ctx: AIContext, task: SquadTask, point: number, laneOverride?: 0 | 1 | 2): boolean {
  if (squad.task !== task || squad.targetPoint !== point) {
    squad.boundNoSpotT = -99;
    squad.boundNoSpotEnemyId = -1;
  }
  if (squad.targetPoint !== point) {
    squad.routeSwitches = 0;
    squad.flankRushDone = false;
    squad.flankRushUntil = 0;
    squad.supportHoldUntil = 0;
    // 换目标后的首次路线给 12s 冷却：先执行一次选路，不在 1~2s 内被“受阻/前队受压”立刻改口。
    squad.routeCooldownUntil = ctx.time + 12;
    squad.lastRouteChangeT = ctx.time;
  }
  squad.task = task;
  squad.targetPoint = point;
  squad.targetSince = ctx.time;
  squad.flankCooldown = task === 'flank' ? Math.max(squad.flankCooldown, 18) : squad.flankCooldown;
  if (task === 'advance') {
    // 换点/转回进攻时重掷战术；同点已有越野路线则保留
    if (!(squad.offroad && squad.tactic !== 'road' && squad.tacticPoint === point)) { squad.offroad = false; rollSquadTactic(squad, ctx, point); }
  } else {
    // 守来路/增援/侧翼短冲等任务统一走导航路网
    squad.offroad = false;
    squad.tactic = 'road';
    squad.tacticSide = 0;
    squad.tacticPoint = point;
  }
  if (task === 'guard') {
    squad.approachKey = 'guard';
    squad.approachLabel = '守来路';
    squad.approachKind = 'guard';
    // 守来路：站到旗圈外、朝敌方基地方向的来路（不挤在旗杆下）
    const pt = MAP.points[point];
    const enemyHome = MAP.teamHome[1 - squad.team];
    let dx = enemyHome.x - pt.x;
    let dz = enemyHome.z - pt.z;
    const dl = Math.hypot(dx, dz) || 1;
    dx /= dl; dz /= dl;
    let gx = pt.x + dx * (CAPTURE_RADIUS + 1.2);
    let gz = pt.z + dz * (CAPTURE_RADIUS + 1.2);
    if (!MAP.inBounds(gx, gz, 2) || ctx.world.isBlocked(gx, gz, 0.5, ctx.world.ground(gx, gz))) {
      const en = MAP.navNodes[entryNodeOf(point, squad.lane, false)];
      gx = en.x; gz = en.z;
    }
    squad.guardX = gx;
    squad.guardZ = gz;
    squad.guardUntil = ctx.time + 15;
    squad.route = [{ x: gx, z: gz }];
    squad.anchorX = squadCentroid(squad, ctx).x;
    squad.anchorZ = squadCentroid(squad, ctx).z;
    squad.routeVersion++;
    syncSquadMembers(squad, ctx);
    // 前排 1~2 人守来路，后排留在旗下/近点掩护
    const ms = aliveMembers(squad, ctx);
    ms.forEach((m, i) => {
      if (m.ai) {
        m.ai.role = i < 2 ? 'guard' : 'rear';
        m.ai.guardX = gx;
        m.ai.guardZ = gz;
        if (i < 2) {
          m.ai.path = [{ x: gx, z: gz }];
          m.ai.pathIdx = 0;
        } else {
          m.ai.path = [{ x: pt.x - dx * 4.5 + (i % 2 ? 2.2 : -2.2), z: pt.z - dz * 4.5 }];
          m.ai.pathIdx = 0;
        }
      }
    });
    ctx.stats.guardAssigns = (ctx.stats.guardAssigns ?? 0) + 1;
    ctx.reinforceLog?.push({ t: Math.round(ctx.time * 10) / 10, team: squad.team, pointIdx: point, squadId: squad.id, count: 2, kind: 'guard' });
    ctx.onSquadEvent?.({ type: 'guard', team: squad.team, pointIdx: point, count: 2, squadId: squad.id, t: ctx.time });
    return true;
  }
  const ms = aliveMembers(squad, ctx);
  ms.forEach((m) => {
    if (!m.ai) return;
    m.ai.role = classRole(m); // WOBBLE-108：按兵种分岗位
  });
  return assignSquadRoute(squad, ctx, laneOverride);
}

/** WOBBLE-010（P0-4）：玩家向自己的 AI 小队下达进攻/防守指令——切换小队目标点并保持一段时间不被自动换掉 */
export function playerOrderSquad(ctx: AIContext, squadId: number, point: number, hold = 45): boolean {
  return playerOrderSquadMode(ctx, squadId, 'attack', point, hold);
}

/** WOBBLE-021：玩家小队指令三档——attack 进攻指定据点 / defend 就地防守该点 / follow 跟随玩家 */
export function playerOrderSquadMode(ctx: AIContext, squadId: number, mode: 'attack' | 'defend' | 'follow', point: number, hold = 45): boolean {
  const sq = ctx.squads?.find((s) => s.id === squadId);
  if (!sq) return false;
  if (point < 0 || point >= MAP.points.length) return false;
  sq.playerOrderMode = mode;
  sq.playerOrder = point;
  sq.playerOrderUntil = ctx.time + hold;
  sq.routeCooldownUntil = ctx.time + 6;
  if (mode === 'follow') {
    // 跟随：切回 advance（解除 guard 的原地驻守），成员路径由 updateSquads 每帧拉向玩家身边
    setSquadTask(sq, ctx, 'advance', sq.targetPoint);
    return true;
  }
  setSquadTask(sq, ctx, mode === 'defend' ? 'guard' : 'advance', point);
  if (mode === 'defend') sq.guardUntil = Math.max(sq.guardUntil, ctx.time + hold + 15);
  return true;
}

/**
 * WOBBLE-014：征服突击 / 突袭的模式化小队指派（Game 每 ~3s 及阶段变化时调用）。
 * - assault：蓝队（攻方）轮转打未占点；红队（守军）轮转守己方旗点（全丢后改反扑蓝方据点）。
 * - rush：蓝队（攻方）轮转打当前阶段未摧毁的 M-COM 站点；红队（守军）同样轮转守在站点（进圈才能顶住/反推进度）。
 * 玩家用 Z 下达的小队指令在有效期内优先，不被覆盖。
 */
export function assignModeSquads(ctx: AIContext, mode: 'assault' | 'rush', sites: number[]): void {
  if (MAP.id !== 'ridge' || !ctx.squads || sites.length === 0) return;
  for (const sq of ctx.squads) {
    if (sq.playerOrder >= 0 && sq.playerOrderUntil > ctx.time) continue;
    const members = aliveMembers(sq, ctx);
    if (members.length === 0) continue;
    let pool: number[];
    if (mode === 'rush') {
      // WOBBLE-016：有炸药已安放 → 守军所有小队立刻回防该站拆弹
      pool = sq.team === RED && ctx.rushPlantedSite !== undefined && ctx.rushPlantedSite >= 0 && sites.includes(ctx.rushPlantedSite) ? [ctx.rushPlantedSite] : sites;
    } else if (sq.team === BLUE) {
      pool = sites.filter((i) => ctx.pointOwner[i] !== BLUE);
      if (!pool.length) continue;
    } else {
      pool = sites.filter((i) => ctx.pointOwner[i] === RED);
      if (!pool.length) pool = sites.filter((i) => ctx.pointOwner[i] !== BLUE);
      if (!pool.length) continue;
    }
    const target = pool[sq.id % pool.length];
    if (sq.task !== 'advance' || sq.targetPoint !== target) {
      setSquadTask(sq, ctx, 'advance', target);
    } else if (sq.route.length === 0) {
      assignSquadRoute(sq, ctx);
    }
  }
}

/** 初始化两队小队（每 4 名 AI 一组：12v12 每队 3 组 / 24v24 每队 6 组），按 MAP.squadPlan 分配目标与出发延迟 */
export function setupSquads(ctx: AIContext): void {
  ctx.squads = [];
  ctx.offroadLog = [];
  ctx.stats.offroadRoutes = 0;
  ctx.stats.offroadFails = 0;
  ctx.stats.offroadArrivals = 0;
  ctx.stats.offroadSwitches = 0;
  contestedSince.clear();
  contestedAccum.clear();
  contestedLast.clear();
  flankArrived.clear();
  ctx.stuckLog = [];
  (ctx as any).routeFailLog = [];
  ctx.reinforceLog = [];
  ctx.flankLog = [];
  ctx.squadBoundLog = [];
  ctx.supportCallLog = [];
  ctx.flankRushLog = [];
  ctx.combatLog = [];
  boundEventsById.clear();
  boundLastObserved.clear();
  nextBoundEventId = 1;
  const teamSize = ctx.teamSize ?? 12;
  const perTeam = Math.max(1, Math.floor((teamSize - 1 + 3) / 4));
  const lastPoint = MAP.points.length - 1;
  for (const team of [0, 1] as Team[]) {
    for (let si = 0; si < perTeam; si++) {
      const memberIds: number[] = [];
      for (const u of ctx.units) {
        if (u.isPlayer || !u.ai || u.team !== team) continue;
        const m = squadSlotOfUnit(u.id, teamSize);
        if (m.squadIdx === si) memberIds.push(u.id);
      }
      memberIds.sort((a, b) => a - b);
      if (memberIds.length === 0) continue;
      const home = MAP.teamHome[team];
      const plan = MAP.squadPlan(team, si, perTeam);
      const isVan = si === 0;
      // WOBBLE-006R：全队从己方基地两门出发（006R 无前置集结区）；旧图仍保留先锋集结点
      const anchor = (MAP.id === 'ridge' ? ridgeSquadStaging(team, si) : null) ?? (MAP.id === 'ridge' ? home : (isVan ? MAP.vanguardRally[team] : home));
      let targetPoint = 2;
      if (plan.targetPoint !== undefined) targetPoint = plan.targetPoint;
      else if (plan.targetHint === 'north') targetPoint = 1;
      else if (plan.targetHint === 'south') targetPoint = Math.min(3, lastPoint - 1);
      else if (plan.targetHint === 'outer') {
        // WOBBLE-007：外环突入组——从己方基地反向打敌方外侧据点（西队打 E、东队打 A），让外环也有交火。
        // WOBBLE-025：A/E 改为中立开局后，这就是「外环中立点争夺」：红前哨压 A、蓝前哨压 E，对称。
        targetPoint = (MAP.teamHome[team]?.x ?? 0) < 0 ? lastPoint : 0;
      }
      else if (plan.targetHint === 'rear') {
        const ownRear = MAP.initialControl.findIndex((v) => (team === BLUE ? v > 0.5 : v < -0.5));
        targetPoint = ownRear >= 0 ? ownRear : team === BLUE ? 0 : lastPoint;
      }
      const isRear = plan.targetHint === 'rear';
      const squad: Squad = {
        id: ctx.squads.length,
        team,
        lane: plan.lane,
        name: (team === BLUE ? '蓝' : '红') + plan.name,
        memberIds,
        targetPoint,
        task: 'advance',
        entryNode: -1,
        route: [],
        routeVersion: 0,
        anchorX: anchor.x,
        anchorZ: anchor.z,
        laneAnchorX: anchor.x,
        laneAnchorZ: anchor.z,
        targetSince: 0,
        guardUntil: 0,
        guardX: 0,
        guardZ: 0,
        sightX: 0,
        sightZ: 0,
        sightT: -99,
        sightEnemyId: -1,
        startDelay: plan.startDelay,
        flankCooldown: plan.targetHint === 'support' ? 16 : 0,
        lastBlockedT: -99,
        approachKey: '',
        approachLabel: '',
        approachKind: '',
        routeCooldownUntil: 0,
        lastRouteChangeT: 0,
        routeSwitches: 0,
        lastCasualtyT: -99,
        supportHoldUntil: 0,
        supportCallT: -99,
        supportRushUntil: 0,
        supportHoldLastContactT: 0,
        boundCd: 0,
        boundEventId: -1,
        boundGroup: -1,
        flankRushUntil: 0,
        flankRushDone: false,
        boundNoSpotT: -99,
        boundNoSpotX: 0,
        boundNoSpotZ: 0,
        boundNoSpotEX: 0,
        boundNoSpotEZ: 0,
        boundNoSpotEnemyId: -1,
        tactic: 'road',
        tacticSide: 0,
        tacticPoint: targetPoint,
        offroad: false,
        offroadArrived: false,
        tacticRollT: 0,
        playerOrder: -1,
        playerOrderUntil: 0,
        playerOrderMode: 'attack',
      };
      ctx.squads.push(squad);
      memberIds.forEach((id, slot) => {
        const u = ctx.units[id];
        if (!u || !u.ai) return;
        u.ai.squadId = squad.id;
        u.ai.slot = slot;
        u.ai.role = classRole(u); // WOBBLE-108
        u.ai.targetPoint = squad.targetPoint;
      });
      // WOBBLE-008：开局即按小队掷战术（常规路网 / 越野侧翼 / 越脊 / 穿林）
      if (!isRear) rollSquadTactic(squad, ctx, targetPoint);
      assignSquadRoute(squad, ctx, undefined, anchor);
      // 新图后路接应组：先在己方后旗守 20s，再向前接应
      if (isRear && MAP.id === 'ridge') {
        setSquadTask(squad, ctx, 'guard', targetPoint);
        squad.guardUntil = 20;
      }
    }
  }
}
const contestedSince = new Map<string, number>();
const contestedAccum = new Map<number, number>();
const contestedLast = new Map<number, number>();
const flankArrived = new Set<number>();
const boundEventsById = new Map<number, SquadBoundEvent>();
const boundLastObserved = new Map<number, Map<number, number>>();
let nextBoundEventId = 1;

/** WOBBLE-004A：找到离先遣最近的可支援小队（优先同样打 C 的小队，其次 75m 内非守点小队，必要时转为增援 C）。 */
function nearestSupportFor(squad: Squad, ctx: AIContext, centerOverride?: { x: number; z: number }): { squad: Squad; dC: number; dSq: number; centroid: { x: number; z: number } } | null {
  const c2 = MAP.points[2];
  const center = centerOverride ?? squadCentroid(squad, ctx);
  let best: { squad: Squad; dC: number; dSq: number; centroid: { x: number; z: number }; score: number } | null = null;
  for (const o of ctx.squads ?? []) {
    if (o === squad || o.team !== squad.team || o.task === 'guard') continue;
    const om = aliveMembers(o, ctx);
    if (om.length === 0) continue;
    let dC = Infinity, dSq = Infinity;
    for (const m of om) {
      dC = Math.min(dC, Math.hypot(m.pos.x - c2.x, m.pos.z - c2.z));
      dSq = Math.min(dSq, Math.hypot(m.pos.x - center.x, m.pos.z - center.z));
    }
    const sameTarget = o.targetPoint === 2 ? -20 : 0;
    // WOBBLE-007：只呼叫 42m 内的近邻，不能把正在打 B/D/外环的小队整支拽回 C，否则重新堆成一团。
    if (!sameTarget && dC > 42) continue;
    const score = dC * 0.55 + dSq * 0.45 + sameTarget;
    if (!best || score < best.score) best = { squad: o, dC, dSq, centroid: squadCentroid(o, ctx), score };
  }
  return best ? { squad: best.squad, dC: best.dC, dSq: best.dSq, centroid: best.centroid } : null;
}

/** 是否有同队另一支打 C 的小队已在 26m 内可互相掩护（用于先遣/援队汇合后的短促压上，不各自远远对枪）。 */
function hasNearbySquadSupport(sq: Squad, ctx: AIContext): boolean {
  if (sq.targetPoint !== 2) return false;
  const c = squadCentroid(sq, ctx);
  for (const o of ctx.squads ?? []) {
    if (o === sq || o.team !== sq.team || o.task === 'guard' || o.targetPoint !== 2) continue;
    for (const m of aliveMembers(o, ctx)) {
      if (Math.hypot(m.pos.x - c.x, m.pos.z - c.z) < 30) return true;
    }
  }
  return false;
}

/** WOBBLE-004A：先遣在 C 外受压/遇强敌且援队尚远时，借掩体观察、压制、呼叫支援（有上限，不死等；空点直接抢）。 */
function updateRidgeSupportHold(sq: Squad, ctx: AIContext): void {
  const team = sq.team;
  const c2 = MAP.points[2];
  if (sq.task === 'guard') {
    if (sq.supportHoldUntil > 0) {
      sq.supportHoldUntil = 0;
      ctx.supportCallLog?.push({ kind: 'release', t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, targetPoint: 2, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), alive: aliveMembers(sq, ctx).length, visibleEnemies: 0, nearestSupportSquadId: -1, nearestSupportDist: -1, reason: 'task_guard' });
    }
    return;
  }
  if (ctx.pointOwner[2] === team) {
    if (sq.supportHoldUntil > 0) {
      sq.supportHoldUntil = 0;
      ctx.supportCallLog?.push({ kind: 'release', t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, targetPoint: 2, x: Math.round(sq.anchorX), z: Math.round(sq.anchorZ), alive: aliveMembers(sq, ctx).length, visibleEnemies: 0, nearestSupportSquadId: -1, nearestSupportDist: -1, reason: 'point_captured' });
    }
    return;
  }
  const mem = aliveMembers(sq, ctx);
  if (mem.length === 0) { sq.supportHoldUntil = 0; return; }
  let minToC = Infinity;
  let inside = false;
  const visibleEnemies = new Set<number>();
  let suppressedCount = 0;
  let nx = 0, nz = 0, nCnt = 0;
  for (const m of mem) {
    const d = Math.hypot(m.pos.x - c2.x, m.pos.z - c2.z);
    if (d < 30 && d <= minToC + 5) { nx += m.pos.x; nz += m.pos.z; nCnt++; }
    minToC = Math.min(minToC, d);
    if (d < CAPTURE_RADIUS - 1.0) inside = true;
    const ai = m.ai!;
    if (ai.visible && ai.enemyId >= 0) {
      const e = ctx.units[ai.enemyId];
      if (e && e.alive && e.team !== team) visibleEnemies.add(e.id);
    }
    if (ai.suppressT > 0) suppressedCount++;
  }
  const center = nCnt > 0 ? { x: nx / nCnt, z: nz / nCnt } : squadCentroid(sq, ctx);
  const inContact = visibleEnemies.size > 0 || suppressedCount > 0 || (ctx.contested[2] && minToC < CAPTURE_RADIUS + 10) || (ctx.time - sq.sightT < 1.4 && minToC < 52);
  if (sq.supportHoldUntil > 0) {
    if (inContact) sq.supportHoldLastContactT = ctx.time;
    const sup = nearestSupportFor(sq, ctx, center);
    const supClose = !!sup && (sup.dC < CAPTURE_RADIUS + 15 || sup.dSq < 22);
    let reason = '';
    if (ctx.time >= sq.supportHoldUntil) reason = 'timeout';
    else if (mem.length <= 1) reason = 'squad_depleted';
    else if (!inContact && ctx.time - sq.supportHoldLastContactT > 2.0) reason = 'contact_lost';
    else if (supClose) reason = 'support_arrived';
    if (reason) {
      const holdMs = Math.round((ctx.time - sq.supportCallT) * 10) / 10;
      sq.supportHoldUntil = 0;
      // 观察结束/援队到位/超时后给一个短促压上窗口：前组趁压制/掩护进圈，后组继续射界，不是原地一直对枪
      sq.supportRushUntil = Math.max(sq.supportRushUntil, ctx.time + (reason === 'timeout' ? 3.2 : 4.2));
      if (reason === 'support_arrived' && sup) sup.squad.supportRushUntil = Math.max(sup.squad.supportRushUntil, ctx.time + 4.2);
      ctx.stats.supportHoldReleases = (ctx.stats.supportHoldReleases ?? 0) + 1;
      if (reason === 'support_arrived') ctx.stats.supportArrivals = (ctx.stats.supportArrivals ?? 0) + 1;
      ctx.supportCallLog?.push({
        kind: reason === 'support_arrived' ? 'arrival' : 'release',
        t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, targetPoint: 2,
        x: Math.round(center.x), z: Math.round(center.z), alive: mem.length, visibleEnemies: visibleEnemies.size,
        nearestSupportSquadId: sup?.squad.id ?? -1,
        nearestSupportDist: sup ? Math.round(sup.dSq * 10) / 10 : -1,
        nearestSupportDistToC: sup ? Math.round(sup.dC * 10) / 10 : -1,
        nearestSupportX: sup ? Math.round(sup.centroid.x) : undefined, nearestSupportZ: sup ? Math.round(sup.centroid.z) : undefined,
        reason, holdMs,
      });
    }
    return;
  }
  // 起手观察窗口：已逼近 C 外 48m 内（含桥东/正面反斜坡接触线）、至少 2 人、有真实接触/争夺、不在圈内、援队仍在 24m 外
  if (minToC <= 48 && minToC > 3.5 && !inside && mem.length >= 2 && inContact && sq.boundEventId < 0 && ctx.time - sq.supportCallT > 8) {
    const sup = nearestSupportFor(sq, ctx, center);
    const far = !sup || (sup.dC > 24 && sup.dSq > 24);
    if (far) {
      sq.supportHoldUntil = ctx.time + 6.5;
      sq.supportCallT = ctx.time;
      sq.supportHoldLastContactT = ctx.time;
      ctx.stats.supportCalls = (ctx.stats.supportCalls ?? 0) + 1;
      let redirected = false;
      if (sup) {
        // WOBBLE-007：只有本身就在 C 方向 32m 内的小队才改派增援；正在打 B/D/外环的队留在原战线，避免全图又缩成一团。
        if (sup.squad.targetPoint !== 2 && sup.dC < 32 && sup.squad.task !== 'capture') {
          setSquadTask(sup.squad, ctx, 'reinforce', 2);
          redirected = true;
        }
        sup.squad.supportRushUntil = Math.max(sup.squad.supportRushUntil, ctx.time + 6.5);
        if (sup.squad.startDelay > ctx.time) sup.squad.startDelay = ctx.time + 0.2;
      }
      ctx.supportCallLog?.push({
        kind: 'call', t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, targetPoint: 2,
        x: Math.round(center.x), z: Math.round(center.z), alive: mem.length, visibleEnemies: visibleEnemies.size,
        nearestSupportSquadId: sup?.squad.id ?? -1,
        nearestSupportDist: sup ? Math.round(sup.dSq * 10) / 10 : -1,
        nearestSupportDistToC: sup ? Math.round(sup.dC * 10) / 10 : -1,
        nearestSupportX: sup ? Math.round(sup.centroid.x) : undefined, nearestSupportZ: sup ? Math.round(sup.centroid.z) : undefined,
        supportRushUntil: Math.round((ctx.time + 6.5) * 10) / 10,
        reason: redirected ? `vanguard_contact_redirect_sq${sup!.squad.id}` : 'vanguard_contact_support_far',
      });
    }
  }
}

function fireteamOfSlot(slot: number): number { return slot < 2 ? 0 : 1; }
function fireteamAlive(sq: Squad, ctx: AIContext, group: number): Unit[] {
  return aliveMembers(sq, ctx).filter((u) => u.ai && fireteamOfSlot(u.ai.slot) === group);
}

interface BoundSpot {
  x: number;
  z: number;
  coverIdx: number;
  coverKind: string;
  stance: number;
  angleDeg: number;
  distFromStart: number;
}

/** WOBBLE-004B：交替掩护选位用的严格掩体占用检查。
 *  coverClaimFree 会把“占用者当前 mode 不是 cover（例如正在交替掩护移动）”视为空闲，
 *  导致同事件第二个 mover 又选中同一掩体；这里只要占用者还活着就视为预留占用。 */
function coverClaimFreeStrict(unit: Unit, ctx: AIContext, idx: number): boolean {
  const o = ctx.coverClaims[idx];
  if (o < 0 || o === unit.id) return true;
  const ou = ctx.units[o];
  return !ou || !ou.alive;
}

/** WOBBLE-004B：直线走位碰撞/坡度检查（途经不能撞静物、不能穿过已预留射位/队友站位、不能翻陡坎）。 */
function boundPathClear(
  unit: Unit,
  x: number,
  z: number,
  reserved: BoundSpot[],
  otherMovers: Unit[],
  suppressors: Unit[],
  ctx: AIContext,
): boolean {
  const world = ctx.world;
  const sx = unit.pos.x, sz = unit.pos.z;
  const dx = x - sx, dz = z - sz;
  const len = Math.hypot(dx, dz);
  if (len <= 0.01) return true;
  const steps = Math.max(2, Math.ceil(len / 0.42));
  // 分层走位检测：以单位真实脚底高度为参照，桥面走桥板面，桥下走地形面，避免同 xz 投影跨层
  let prevY = layerSurfaceY(world, sx, sz, unit.pos.y);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const px = sx + dx * t, pz = sz + dz * t;
    const gy = layerSurfaceY(world, px, pz, unit.pos.y);
    if (!MAP.inBounds(px, pz, 1.0)) return false;
    if (world.isBlocked(px, pz, 0.38, gy)) return false;
    if (Math.abs(gy - prevY) > 1.0) return false; // 每 0.42m 高差 >1.0m 视为陡坎/不可走
    prevY = gy;
    const dist = len * t;
    if (dist > 0.7) {
      for (const r of reserved) if (Math.hypot(px - r.x, pz - r.z) < 1.25) return false;
      for (const o of otherMovers) {
        if (o === unit) continue;
        if (Math.hypot(px - o.pos.x, pz - o.pos.z) < 0.45) return false; // 只挡“正面撞上”队友；终点独立间距由 1.05m 约束
      }
      for (const s of suppressors) if (Math.hypot(px - s.pos.x, pz - s.pos.z) < 0.75) return false;
    }
  }
  return true;
}

/** WOBBLE-004A：为移动组挑一个新的有效射位（优先真正能站姿打到同一威胁的掩体点，其次有射界的侧翼开火点）。 */
function findBoundSpotFor(
  unit: Unit,
  threat: ThreatPos,
  suppressors: Unit[],
  ctx: AIContext,
  reserved: BoundSpot[] = [],
  otherMovers: Unit[] = [],
): BoundSpot | null {
  const world = ctx.world;
  const ai = unit.ai!;
  const sx = unit.pos.x, sz = unit.pos.z;
  const ed = Math.hypot(threat.x - sx, threat.z - sz);
  if (ed < 6) return null;
  let supX = 0, supZ = 0;
  for (const s of suppressors) { supX += s.pos.x; supZ += s.pos.z; }
  supX /= Math.max(1, suppressors.length);
  supZ /= Math.max(1, suppressors.length);
  const supDistThreat = Math.hypot(supX - threat.x, supZ - threat.z);
  let best: BoundSpot | null = null;
  let bestScore = Infinity;
  const trySpot = (x: number, z: number, y: number, coverIdx: number, coverKind: string, stance: number): void => {
    const dMove = Math.hypot(x - sx, z - sz);
    if (dMove < 2.3 || dMove > 9.5) return;
    const dThreat = Math.hypot(x - threat.x, z - threat.z);
    if (dThreat < 5.5 || dThreat > 46) return;
    if (Math.abs(y - unit.pos.y) > 2.4) return;
    if (onCBridgeDeck(x, z, y)) return; // 桥面只通行，不作为 bound 射位停留
    if (!MAP.inBounds(x, z, 1.1) || world.isBlocked(x, z, 0.42, y)) return;
    for (const s of suppressors) if (Math.hypot(x - s.pos.x, z - s.pos.z) < 1.8) return;
    for (const o of otherMovers) {
      if (o === unit) continue;
      if (Math.hypot(x - o.pos.x, z - o.pos.z) < 1.05) return;
    }
    // WOBBLE-004B：同事件独立射位——不共用掩体点、坐标间距≥2.4m，且直线走位不撞障碍/不穿过已预留位与队友
    for (const r of reserved) {
      if (coverIdx >= 0 && r.coverIdx === coverIdx) return;
      if (Math.hypot(x - r.x, z - r.z) < 2.4) return;
    }
    if (!boundPathClear(unit, x, z, reserved, otherMovers, suppressors, ctx)) return;
    if (!canStandFireAt(world, { x, z, footY: y }, threat)) return;
    let angleDeg = 90;
    if (supDistThreat > 1.0) {
      const a1 = Math.atan2(x - threat.x, z - threat.z);
      const a2 = Math.atan2(supX - threat.x, supZ - threat.z);
      let da = Math.abs(a1 - a2);
      if (da > Math.PI) da = Math.PI * 2 - da;
      angleDeg = (da * 180) / Math.PI;
      if (angleDeg < 4) return; // 与压制方几乎同一条射线，不算“不同射位”
    }
    let prot = 0;
    if (coverIdx >= 0) {
      const ev = evaluateCoverAt(world, { x, z, footY: y }, threat);
      if (ev.bodyCovered) prot += 0.8;
      if (ev.torsoTopBlocked) prot += 0.35;
      if (ev.chestBlocked) prot += 0.3;
    }
    const forward = ed - dThreat;
    const score = -forward * 0.45 + Math.abs(dMove - 5.2) * 0.3 + (coverIdx >= 0 ? -prot : 0.75) - Math.min(0.9, angleDeg / 55) + (dThreat < 8 ? 0.8 : 0);
    if (score < bestScore) {
      bestScore = score;
      best = { x, z, coverIdx, coverKind, stance, angleDeg, distFromStart: dMove };
    }
  };
  const cps = world.coverPoints;
  for (let i = 0; i < cps.length; i++) {
    if (ai.avoidCoverIdx === i && ai.avoidCoverT > 0) continue;
    const cp = cps[i];
    if (cp.removed) continue; // WOBBLE-016：掩体已被打掉
    const dm = Math.hypot(cp.x - sx, cp.z - sz);
    if (dm < 2.3 || dm > 9.5) continue;
    if (!coverClaimFreeStrict(unit, ctx, i)) continue;
    if (reserved.some((r) => r.coverIdx === i)) continue;
    trySpot(cp.x, cp.z, cp.y, i, 'cover', cp.stance);
    // 高/低掩体边缘探头位也可能是有效新射位（与 findPeekSpot 同几何：沿掩体面切向绕出边缘）
    for (const side of [-1, 1]) {
      for (const off of [1.0, 1.65]) {
        const qx = cp.x - cp.nz * side * off;
        const qz = cp.z + cp.nx * side * off;
        const qy = layerSurfaceY(world, qx, qz, cp.y);
        if (Math.abs(qy - cp.y) > 0.9) continue;
        trySpot(qx, qz, qy, i, 'cover_peek', cp.stance);
      }
    }
  }
  // 没有可用掩体点时的备选：绕威胁侧向的安全开火点（仍要求站姿射线可打中同一威胁）
  const baseAng = Math.atan2(sx - threat.x, sz - threat.z);
  const radii = [Math.max(7, ed - 4.5), Math.max(8, ed - 2.0), Math.min(20, ed + 2.5)];
  for (const side of [-1, 1]) {
    for (const off of [0.42, 0.68, 0.95]) {
      for (const r of radii) {
        const ang = baseAng + side * off;
        const x = threat.x + Math.sin(ang) * r;
        const z = threat.z + Math.cos(ang) * r;
        trySpot(x, z, layerSurfaceY(world, x, z, unit.pos.y), -1, 'open_flank', 1);
      }
    }
  }
  return best;
}

function finishSquadBound(ev: SquadBoundEvent, ctx: AIContext, sq: Squad | null, result: SquadBoundEvent['result'], reason: string): void {
  ev.result = result;
  ev.reason = reason;
  ev.endT = ctx.time; // WOBBLE-004B：全精度结束/到位/位移/开火时间，不再舍入到 0.1s
  let maxMoved = 0;
  for (const id of ev.moverIds) {
    const u = ctx.units[id];
    const st = ev.moverStart[id];
    const sp = ev.moverSpots[id];
    if (u && st) {
      const moved = Math.hypot(u.pos.x - st.x, u.pos.z - st.z);
      ev.moverMoved[id] = moved;
      maxMoved = Math.max(maxMoved, moved);
      if (ev.takeoverByMover[id]) ev.takeoverByMover[id].movedAtEnd = moved;
    }
    if (sp && sp.coverIdx >= 0 && ctx.coverClaims[sp.coverIdx] === id) ctx.coverClaims[sp.coverIdx] = -1;
  }
  const clearIds = new Set<number>([...ev.suppressorIds, ...ev.moverIds, ...(ev.heldBackIds ?? [])]);
  for (const id of clearIds) {
    const u = ctx.units[id];
    if (u && u.ai && u.ai.boundEventId === ev.id) {
      u.ai.boundRole = 'none';
      u.ai.boundEventId = -1;
      u.ai.boundT = 0;
      u.ai.boundX = 0;
      u.ai.boundZ = 0;
    }
  }
  if (sq) {
    sq.boundEventId = -1;
    sq.boundCd = ctx.time + 3.0;
  }
  if (result === 'success') ctx.stats.boundSuccesses = (ctx.stats.boundSuccesses ?? 0) + 1;
  else if (result.startsWith('failed')) ctx.stats.boundFailures = (ctx.stats.boundFailures ?? 0) + 1;
  if (result !== 'failed_no_spot' && result !== 'failed_aborted' && maxMoved >= 2.0) {
    ctx.stats.boundAdvances = (ctx.stats.boundAdvances ?? 0) + 1;
    ctx.stats.flankMoves = (ctx.stats.flankMoves ?? 0) + 1;
  }
  boundEventsById.delete(ev.id);
  boundLastObserved.delete(ev.id);
}

function startSquadBound(sq: Squad, ctx: AIContext, triggerUnit: Unit, enemy: Unit, trigger: 'shot' | 'suppressed'): boolean {
  const mem = aliveMembers(sq, ctx);
  if (mem.length < 2) return false;
  const trGroup = fireteamOfSlot(triggerUnit.ai!.slot);
  const order = sq.boundGroup >= 0 ? [1 - sq.boundGroup, sq.boundGroup] : [trGroup, 1 - trGroup];
  let suppressGroup = -1;
  for (const g of order) {
    if (fireteamAlive(sq, ctx, g).length === 0) continue;
    const hasRealSight = fireteamAlive(sq, ctx, g).some((u) => u.ai!.visible && u.ai!.enemyId === enemy.id) || (trigger === 'shot' && g === trGroup);
    if (hasRealSight) { suppressGroup = g; break; }
  }
  if (suppressGroup < 0) {
    if (trigger !== 'shot') return false; // 受压触发必须有一组真的看得见同一威胁，否则只找掩体不假装压制协同
    suppressGroup = trGroup;
  }
  let moverGroup = 1 - suppressGroup;
  let suppressors = fireteamAlive(sq, ctx, suppressGroup);
  let movers = fireteamAlive(sq, ctx, moverGroup);
  if (movers.length === 0) {
    // 所选移动组已全灭：尝试换组，仍须保证至少一名压制者和一名移动者
    const altSup = fireteamAlive(sq, ctx, moverGroup);
    const altMov = fireteamAlive(sq, ctx, suppressGroup);
    if (altSup.length > 0 && altMov.length > 0) { suppressGroup = moverGroup; moverGroup = 1 - suppressGroup; suppressors = altSup; movers = altMov; }
    else return false;
  }
  const threat: ThreatPos = { x: enemy.pos.x, z: enemy.pos.z, footY: enemy.pos.y, crouched: enemy.crouched };
  // 只有移动到能对同一威胁形成有效射位的距离内才发起交替掩护；远离交火区的移动组等接近后再触发（不算失败尝试）
  const closeMovers = movers
    .filter((m) => m.ai && Math.hypot(m.pos.x - enemy.pos.x, m.pos.z - enemy.pos.z) <= 42)
    .sort((a, b) => (a.ai!.slot - b.ai!.slot) || (a.id - b.id));
  if (closeMovers.length === 0) { sq.boundCd = ctx.time + 1.0; return false; }
  // WOBBLE-004B：给同组多个 mover 逐个预留独立射位（间距≥2.4m、不共用掩体点、走位不撞障碍/不穿过队友）；
  // 只剩一处时只让一人移动，其余符合条件但没分到射位的同组单位留守掩护并记入 heldBackIds。
  const spots: Record<number, BoundSpot> = {};
  const selectedMovers: Unit[] = [];
  const heldBackMovers: Unit[] = [];
  const reserved: BoundSpot[] = [];
  for (const m of closeMovers) {
    if (!m.ai || m.ai.nadeDodgeT > 0) continue;
    const sp = findBoundSpotFor(m, threat, suppressors, ctx, reserved, closeMovers);
    if (sp) {
      spots[m.id] = sp;
      selectedMovers.push(m);
      reserved.push(sp);
      // 立即占位，后续 mover 的严格 cover 检查与 reserved 双重阻止重复选同一点
      if (sp.coverIdx >= 0 && sp.coverIdx < ctx.coverClaims.length) ctx.coverClaims[sp.coverIdx] = m.id;
    } else {
      heldBackMovers.push(m);
    }
  }
  let minSpotSpacing: number | null = null;
  for (let i = 0; i < reserved.length; i++) {
    for (let j = i + 1; j < reserved.length; j++) {
      const d = Math.hypot(reserved[i].x - reserved[j].x, reserved[i].z - reserved[j].z);
      if (minSpotSpacing === null || d < minSpotSpacing) minSpotSpacing = d;
    }
  }
  if (selectedMovers.length === 0) {
    // 真实触发过，但找不到与压制方不同且能打到同一威胁的独立射位：保留失败案例，不伪造横移；
    // 记忆该地点/威胁，短时间内不在同一处反复重算（保持掩护，条件变化或超时后再试）。
    const ev: SquadBoundEvent = {
      id: nextBoundEventId++, team: sq.team, squadId: sq.id, targetPoint: sq.targetPoint, taskAtStart: sq.task, approachKey: sq.approachKey,
      trigger, triggerShooterId: triggerUnit.id, triggerX: triggerUnit.pos.x, triggerZ: triggerUnit.pos.z, suppressGroup, moverGroup,
      suppressorIds: suppressors.map((u) => u.id), heldBackIds: [], moverIds: closeMovers.map((u) => u.id),
      enemyId: enemy.id, enemyTeam: enemy.team, enemyX: enemy.pos.x, enemyZ: enemy.pos.z,
      startT: ctx.time, arriveT: null, endT: ctx.time, suppressShots: 0, suppressSameTargetShots: 0, suppressHitTargets: 0, suppressLastShotT: null,
      moverStart: {}, moverSpots: {}, moverArrived: {}, moverMovedAtArrival: {}, moverMoved: {}, moverSpotMinSpacing: null, takeoverByMover: {},
      takeoverShooterId: null, takeoverShots: 0, takeoverT: null,
      result: 'failed_no_spot', reason: 'no_distinct_effective_firing_spot', shots: [],
    };
    sq.boundNoSpotT = ctx.time;
    sq.boundNoSpotX = triggerUnit.pos.x;
    sq.boundNoSpotZ = triggerUnit.pos.z;
    sq.boundNoSpotEX = enemy.pos.x;
    sq.boundNoSpotEZ = enemy.pos.z;
    sq.boundNoSpotEnemyId = enemy.id;
    ctx.stats.boundEvents = (ctx.stats.boundEvents ?? 0) + 1;
    ctx.stats.boundFailures = (ctx.stats.boundFailures ?? 0) + 1;
    ctx.squadBoundLog?.push(ev);
    if (ctx.squadBoundLog && ctx.squadBoundLog.length > 800) ctx.squadBoundLog.splice(0, ctx.squadBoundLog.length - 800);
    sq.boundCd = ctx.time + 4.5;
    return true;
  }
  const ev: SquadBoundEvent = {
    id: nextBoundEventId++, team: sq.team, squadId: sq.id, targetPoint: sq.targetPoint, taskAtStart: sq.task, approachKey: sq.approachKey,
    trigger, triggerShooterId: triggerUnit.id, triggerX: triggerUnit.pos.x, triggerZ: triggerUnit.pos.z, suppressGroup, moverGroup,
    suppressorIds: [...suppressors, ...heldBackMovers].map((u) => u.id), heldBackIds: heldBackMovers.map((u) => u.id),
    moverIds: selectedMovers.map((u) => u.id),
    enemyId: enemy.id, enemyTeam: enemy.team, enemyX: enemy.pos.x, enemyZ: enemy.pos.z,
    startT: ctx.time, arriveT: null, endT: null, suppressShots: 0, suppressSameTargetShots: 0, suppressHitTargets: 0, suppressLastShotT: null,
    moverStart: {}, moverSpots: {}, moverArrived: {}, moverMovedAtArrival: {}, moverMoved: {}, moverSpotMinSpacing: minSpotSpacing, takeoverByMover: {},
    takeoverShooterId: null, takeoverShots: 0, takeoverT: null,
    result: 'active', reason: '', shots: [],
  };
  const lm = new Map<number, number>();
  for (const u of [...suppressors, ...heldBackMovers, ...selectedMovers]) lm.set(u.id, u.lastShotTime);
  if (trigger === 'shot' && triggerUnit.ai && triggerUnit.ai.lastShotTargetId === enemy.id && ctx.time - triggerUnit.lastShotTime <= 0.45) {
    const shotT = triggerUnit.lastShotTime;
    ev.suppressShots = 1;
    ev.suppressSameTargetShots = 1;
    ev.suppressLastShotT = shotT;
    ev.shots.push({ t: shotT, unitId: triggerUnit.id, targetId: enemy.id, role: 'suppress' });
    lm.set(triggerUnit.id, shotT);
  }
  for (const u of suppressors) {
    const ai = u.ai!;
    ai.boundEventId = ev.id;
    ai.boundRole = 'suppress';
    ai.boundT = 0;
    if (ai.mode === 'cover' && ai.peekT <= 0) ai.coverHold = Math.min(ai.coverHold, 0.18);
    ai.burstCooldown = Math.min(ai.burstCooldown, 0.12);
  }
  // 未分到独立射位的同组 mover：留守原掩体/保持压制，不跟随移动、不再抢别的射位
  for (const u of heldBackMovers) {
    const ai = u.ai!;
    ai.boundEventId = ev.id;
    ai.boundRole = 'suppress';
    ai.boundT = 0;
    if (ai.mode === 'cover' && ai.peekT <= 0) ai.coverHold = Math.min(ai.coverHold, 0.18);
    ai.burstCooldown = Math.min(ai.burstCooldown, 0.12);
  }
  for (const m of selectedMovers) {
    const ai = m.ai!;
    const sp = spots[m.id];
    releaseCoverClaim(m, ctx);
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.peekT = 0;
    ai.coverApproachT = 0;
    ai.wandering = false;
    ai.boundEventId = ev.id;
    ai.boundRole = 'move';
    ai.boundX = sp.x;
    ai.boundZ = sp.z;
    ai.boundT = 3.3;
    ai.boundCd = 5.2;
    if (sp.coverIdx >= 0 && sp.coverIdx < ctx.coverClaims.length) ctx.coverClaims[sp.coverIdx] = m.id;
    ev.moverStart[m.id] = { x: m.pos.x, z: m.pos.z };
    ev.moverSpots[m.id] = { ...sp };
    ev.moverArrived[m.id] = null;
    ev.moverMovedAtArrival[m.id] = null;
    ev.moverMoved[m.id] = 0;
  }
  ctx.stats.boundEvents = (ctx.stats.boundEvents ?? 0) + 1;
  ctx.squadBoundLog?.push(ev);
  if (ctx.squadBoundLog && ctx.squadBoundLog.length > 800) ctx.squadBoundLog.splice(0, ctx.squadBoundLog.length - 800);
  boundEventsById.set(ev.id, ev);
  boundLastObserved.set(ev.id, lm);
  sq.boundEventId = ev.id;
  sq.boundGroup = suppressGroup;
  sq.boundCd = ctx.time + 0.8;
  sq.boundNoSpotT = -99;
  sq.boundNoSpotEnemyId = -1;
  return true;
}

/** WOBBLE-004B：按严格口径重算每个 mover 的同目标接替记录。
 *  - 到位前压制：role=suppress 且 targetId===enemyId 且 shot.t <= 该 mover 到位时间，至少 2 发；
 *  - 到位后本人接替：role=move 且 unitId===moverId 且 targetId===enemyId 且 shot.t >= 到位时间，至少 2 发；
 *  - takeoverShooterId 只记录真正满足上述条件的实际接替者（失败事件为 null，不再记录“首个开枪者”）。 */
function recomputeBoundTakeover(ev: SquadBoundEvent, ctx: AIContext): { success: boolean } {
  let best: { id: number; count: number; firstT: number; secondT: number } | null = null;
  for (const id of ev.moverIds) {
    const arr = ev.moverArrived[id];
    const times: number[] = [];
    if (arr != null) {
      for (const s of ev.shots) {
        if (s.role === 'move' && s.unitId === id && s.targetId === ev.enemyId && s.t >= arr - 1e-9) times.push(s.t);
      }
    }
    times.sort((a, b) => a - b);
    let supBefore = 0;
    if (arr != null) {
      for (const s of ev.shots) {
        if (s.role === 'suppress' && s.targetId === ev.enemyId && s.t <= arr + 1e-9) supBefore++;
      }
    }
    const u = ctx.units[id];
    const st = ev.moverStart[id];
    const movedNow = u && st ? Math.hypot(u.pos.x - st.x, u.pos.z - st.z) : (ev.moverMoved[id] ?? 0);
    if (u && st) ev.moverMoved[id] = movedNow;
    const movedAtArrival = ev.moverMovedAtArrival[id] ?? null;
    const movedOk = movedNow >= 2.0 && (movedAtArrival === null || movedAtArrival >= 2.0);
    ev.takeoverByMover[id] = {
      arrivedAt: arr ?? null,
      movedAtArrival,
      movedAtEnd: movedNow,
      shotsAtEnemyAfterArrival: times.length,
      firstShotT: times.length ? times[0] : null,
      secondShotT: times.length > 1 ? times[1] : null,
      suppressSameTargetAtOrBeforeArrival: supBefore,
    };
    if (arr != null && movedOk && times.length >= 2 && supBefore >= 2) {
      const cand = { id, count: times.length, firstT: times[0], secondT: times[1] };
      if (!best || cand.count > best.count || (cand.count === best.count && (cand.secondT < best.secondT - 1e-9 || (Math.abs(cand.secondT - best.secondT) <= 1e-9 && cand.id < best.id)))) best = cand;
    }
  }
  if (best) {
    ev.takeoverShooterId = best.id;
    ev.takeoverShots = best.count;
    ev.takeoverT = best.firstT;
    return { success: true };
  }
  ev.takeoverShooterId = null;
  ev.takeoverShots = 0;
  ev.takeoverT = null;
  return { success: false };
}

/** WOBBLE-004B：交替掩护事件管理（真实开火/受压触发；独立射位预留、严格同目标接替、全精度记录、换任务/阵亡释放预留）。 */
function updateSquadBounds(ctx: AIContext, _dt: number): void {
  for (const ev of [...boundEventsById.values()]) {
    if (ev.result !== 'active') continue;
    const sq = ctx.squads?.find((s) => s.id === ev.squadId) ?? null;
    if (!sq) { finishSquadBound(ev, ctx, null, 'failed_aborted', 'squad_missing'); continue; }
    // 换任务/换目标即中止并释放所有射位预留；guard 保留既有原因名
    if (sq.task === 'guard' || sq.task !== ev.taskAtStart || sq.targetPoint !== ev.targetPoint) {
      const reason = sq.task === 'guard' ? 'task_guard' : 'task_changed:' + ev.taskAtStart + '->' + sq.task;
      finishSquadBound(ev, ctx, sq, 'failed_aborted', reason);
      continue;
    }
    // 移动者阵亡：立刻释放其掩体/射位预留，并清掉绑定，剩余 mover 仍可继续
    for (const id of ev.moverIds) {
      const u = ctx.units[id];
      if (!u || !u.alive) {
        const sp = ev.moverSpots[id];
        if (sp && sp.coverIdx >= 0 && ctx.coverClaims[sp.coverIdx] === id) ctx.coverClaims[sp.coverIdx] = -1;
        if (u && u.ai && u.ai.boundEventId === ev.id) {
          u.ai.boundRole = 'none';
          u.ai.boundEventId = -1;
          u.ai.boundT = 0;
        }
      }
    }
    const enemy = ctx.units[ev.enemyId];
    if (!enemy || !enemy.alive) { recomputeBoundTakeover(ev, ctx); finishSquadBound(ev, ctx, sq, 'target_down', 'enemy_eliminated'); continue; }
    const supAlive = ev.suppressorIds.map((id) => ctx.units[id]).filter((u): u is Unit => !!u && u.alive);
    const movAlive = ev.moverIds.map((id) => ctx.units[id]).filter((u): u is Unit => !!u && u.alive);
    if (supAlive.length === 0) { recomputeBoundTakeover(ev, ctx); finishSquadBound(ev, ctx, sq, 'failed_aborted', 'suppressors_down'); continue; }
    if (movAlive.length === 0) { recomputeBoundTakeover(ev, ctx); finishSquadBound(ev, ctx, sq, 'failed_aborted', 'movers_down'); continue; }
    const lm = boundLastObserved.get(ev.id) ?? new Map<number, number>();
    boundLastObserved.set(ev.id, lm);
    // 观察真实新射击事件（aiFirePoint 写 unit.lastShotTime + ai.lastShotTargetId）；记录全精度开火时间与真实目标
    for (const u of [...supAlive, ...movAlive]) {
      const last = lm.get(u.id);
      if (last === undefined) { lm.set(u.id, u.lastShotTime); continue; }
      if (u.lastShotTime <= last + 1e-6) continue;
      lm.set(u.id, u.lastShotTime);
      const ai = u.ai;
      if (!ai) continue;
      const tid = ai.lastShotTargetId;
      const shotT = u.lastShotTime;
      if (ev.suppressorIds.includes(u.id)) {
        const sameThreat = tid === ev.enemyId || (tid === -1 && ai.lastSeenT > 0 && ctx.time - ai.lastSeenT < 2.2 && Math.hypot(ai.lastSeenX - ev.enemyX, ai.lastSeenZ - ev.enemyZ) < 5.0);
        if (sameThreat) {
          ev.suppressShots++;
          if (tid === ev.enemyId) ev.suppressSameTargetShots++;
          ev.suppressLastShotT = shotT;
          ev.shots.push({ t: shotT, unitId: u.id, targetId: tid, role: 'suppress' });
        }
      } else if (ev.moverIds.includes(u.id)) {
        ev.shots.push({ t: shotT, unitId: u.id, targetId: tid, role: 'move' });
      }
    }
    for (const u of movAlive) {
      const id = u.id;
      if (ev.moverArrived[id] != null) continue;
      const sp = ev.moverSpots[id];
      if (!sp) continue;
      const st = ev.moverStart[id];
      const movedFromStart = st ? Math.hypot(u.pos.x - st.x, u.pos.z - st.z) : 0;
      // 到位 = 距新射位≤0.95m 且已真实位移≥2m（与严格验收“同一移动者位移≥2m”一致，避免把原地挪半步当换位）
      if (movedFromStart >= 2.0 && Math.hypot(u.pos.x - sp.x, u.pos.z - sp.z) <= 0.95) {
        ev.moverArrived[id] = ctx.time; // 全精度到位时间
        ev.moverMovedAtArrival[id] = movedFromStart;
        if (ev.arriveT === null || ctx.time < ev.arriveT) ev.arriveT = ctx.time;
      }
    }
    const summary = recomputeBoundTakeover(ev, ctx);
    if (summary.success) {
      finishSquadBound(ev, ctx, sq, 'success', 'mover_took_over_firing');
      continue;
    }
    const allArrived = movAlive.every((u) => ev.moverArrived[u.id] != null);
    const firstArrT = ev.arriveT ?? ctx.time;
    if (ctx.time - ev.startT > 3.5 && !allArrived) { finishSquadBound(ev, ctx, sq, 'failed_timeout', 'mover_did_not_reach_spot'); continue; }
    if (allArrived && ctx.time - firstArrT > 2.2) {
      const recs = ev.moverIds.map((id) => ev.takeoverByMover[id]).filter(Boolean);
      let failReason = 'mover_arrived_no_followup_fire';
      if (ev.suppressSameTargetShots < 2) failReason = 'insufficient_suppression';
      else if (!recs.some((r) => r.shotsAtEnemyAfterArrival >= 2)) failReason = 'mover_arrived_no_followup_fire';
      else if (!recs.some((r) => r.suppressSameTargetAtOrBeforeArrival >= 2)) failReason = 'no_suppression_before_arrival';
      finishSquadBound(ev, ctx, sq, 'failed_no_takeover', failReason);
      continue;
    }
    if (ctx.time - ev.startT > 5.8) { finishSquadBound(ev, ctx, sq, 'failed_no_takeover', 'timeout_total'); continue; }
    if (ev.suppressShots === 0 && ctx.time - ev.startT > 1.4) { finishSquadBound(ev, ctx, sq, 'failed_no_suppression', 'no_suppressing_fire'); continue; }
  }
  for (const sq of ctx.squads ?? []) {
    if (ctx.time < sq.boundCd || sq.boundEventId >= 0 || sq.task === 'guard') continue;
    const mem = aliveMembers(sq, ctx);
    if (mem.length < 2) continue;
    let triggerUnit: Unit | null = null;
    let enemy: Unit | null = null;
    let trigger: 'shot' | 'suppressed' = 'shot';
    for (const m of mem) {
      const ai = m.ai!;
      if (ai.lastShotTargetId < 0) continue;
      if (ctx.time - m.lastShotTime > 0.35) continue;
      const e = ctx.units[ai.lastShotTargetId];
      if (e && e.alive && e.team !== sq.team && (!triggerUnit || m.lastShotTime > triggerUnit.lastShotTime)) {
        triggerUnit = m;
        enemy = e;
      }
    }
    if (!triggerUnit) {
      let bestM: Unit | null = null;
      for (const m of mem) if (m.ai!.suppressT > 0 && (!bestM || m.ai!.suppressT > bestM.ai!.suppressT)) bestM = m;
      if (bestM && sq.sightEnemyId >= 0 && ctx.time - sq.sightT < 2.2) {
        const e = ctx.units[sq.sightEnemyId];
        if (e && e.alive && e.team !== sq.team) { triggerUnit = bestM; enemy = e; trigger = 'suppressed'; }
      }
    }
    if (!triggerUnit || !enemy) continue;
    const ed = Math.hypot(enemy.pos.x - triggerUnit.pos.x, enemy.pos.z - triggerUnit.pos.z);
    if (ed < 7 || ed > 38) continue;
    // no_spot 高频地点：同一触发/威胁位置/敌人 14s 内不反复重算；移动 >3m 或超时后再试（期间保持掩护）
    if (sq.boundNoSpotT > 0 && ctx.time - sq.boundNoSpotT < 14 &&
        Math.hypot(triggerUnit.pos.x - sq.boundNoSpotX, triggerUnit.pos.z - sq.boundNoSpotZ) < 3 &&
        Math.hypot(enemy.pos.x - sq.boundNoSpotEX, enemy.pos.z - sq.boundNoSpotEZ) < 3) continue;
    startSquadBound(sq, ctx, triggerUnit, enemy, trigger);
  }
}
/** 小队级任务评估（每帧由 game.updateSim 在单位 AI 前调用一次）：不是每 4~7 秒重抽 */
export function updateSquads(ctx: AIContext, dt: number): void {
  const squads = ctx.squads;
  if (!squads) return;
  for (const sq of squads) {
    sq.flankCooldown = Math.max(0, sq.flankCooldown - dt);
    // 记录被争夺开始时间（仅用公开的旗帜争夺状态；任意归属都记，便于判断主路僵持）
    const ckey = `${sq.team}:${sq.targetPoint}`;
    if (ctx.contested[sq.targetPoint]) {
      if (!contestedSince.has(ckey)) contestedSince.set(ckey, ctx.time);
      if (sq.targetPoint === 2) {
        contestedAccum.set(sq.team, (contestedAccum.get(sq.team) ?? 0) + dt / Math.max(1, squads.filter((o) => o.team === sq.team && o.targetPoint === 2).length));
        contestedLast.set(sq.team, ctx.time);
      }
    } else contestedSince.delete(ckey);
  }

  const underAttack = (t: Team, i: number): boolean => {
    if (ctx.pointOwner[i] !== t) return false;
    const pull = t === BLUE ? ctx.control[i] < 0.985 : ctx.control[i] > -0.985;
    return ctx.contested[i] || pull;
  };
  for (const sq of squads) {
    const team = sq.team;
    const ms = aliveMembers(sq, ctx);
    // WOBBLE-107：团灭重分配——整队阵亡先挂起目标，成员重生后不自动冲回阵亡点，而是按当前战况换点
    if (AI_POLICY.wipeRedistribute && MAP.id === 'ridge' && sq.playerOrder < 0) {
      if (ms.length === 0) {
        if ((sq.prevAlive ?? 1) > 0) sq.wipedPending = true;
        sq.prevAlive = 0;
        continue;
      }
      if (sq.wipedPending) {
        sq.wipedPending = false;
        sq.prevAlive = ms.length;
        sq.bannedPoint = sq.targetPoint;
        sq.bannedUntil = ctx.time + 20;
        const stW = ctx.stats as { wipeRedistributions?: number };
        stW.wipeRedistributions = (stW.wipeRedistributions ?? 0) + 1;
        chooseNextTarget(sq, ctx, sq.targetPoint);
        continue;
      }
      sq.prevAlive = ms.length;
    }
    if (ms.length === 0) continue;

    // WOBBLE-010：玩家对小队下达的攻/守指令（P0-4）——指令有效期内不自动换目标，先把玩家指的点打下来
    // WOBBLE-021：三档指令——进攻（advance 目标点）/ 防守（guard 目标点）/ 跟随我（成员朝玩家身边走，近了停下交火）
    if (sq.playerOrder >= 0) {
      if (ctx.time > sq.playerOrderUntil) { sq.playerOrder = -1; sq.playerOrderMode = 'attack'; }
      else if (sq.playerOrderMode === 'follow') {
        const pp = ctx.playerPos;
        if (pp) {
          for (const m of ms) {
            if (!m.ai) continue;
            const d = Math.hypot(m.pos.x - pp.x, m.pos.z - pp.z);
            // 解除原地驻守/掩体粘滞，按距离重设跟随路径
            m.ai.mode = 'advance';
            m.ai.coverIdx = -1;
            m.ai.peekT = 0;
            m.ai.defendOnly = false;
            if (d > 6.0) {
              m.ai.path = [{ x: pp.x, z: pp.z }];
              m.ai.pathIdx = 0;
              m.ai.offPath = true;
            } else if (m.ai.path.length > 0) {
              m.ai.path = [];
              m.ai.pathIdx = 0;
            }
            m.ai.repathTimer = Math.max(m.ai.repathTimer, 1.0); // 压住个体自动重算路径，避免把跟随路径冲掉
          }
        }
        continue;
      } else {
        if (sq.route.length === 0) assignSquadRoute(sq, ctx);
        continue;
      }
    }

    // WOBBLE-008：越野路线抵达证据（任一存活成员进入目标圈内 2m 内，或质心进入圈外 4m）
    if (sq.offroad && sq.tactic !== 'road' && !sq.offroadArrived && (sq.task === 'advance' || sq.task === 'capture')) {
      const p0 = MAP.points[sq.targetPoint];
      const c0 = squadCentroid(sq, ctx);
      const inRing = ms.some((m) => Math.hypot(m.pos.x - p0.x, m.pos.z - p0.z) < CAPTURE_RADIUS + 2);
      if (inRing || Math.hypot(c0.x - p0.x, c0.z - p0.z) < CAPTURE_RADIUS + 4) {
        sq.offroadArrived = true;
        ctx.stats.offroadArrivals = (ctx.stats.offroadArrivals ?? 0) + 1;
        ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, tactic: sq.tactic, side: sq.tacticSide, pointIdx: sq.targetPoint, kind: 'arrive', x: Math.round(c0.x), z: Math.round(c0.z), len: 0, n: sq.route.length });
      }
    }

    // 1) 我方据点被反攻：最近可用小队立刻回援（不用等全图占满）
    //    “被反攻”= 双方在圈内争夺，或敌方已独自踩圈、控制条从己方满值开始回退（不等争夺状态才响应）
    for (let i = 0; i < MAP.points.length; i++) {
      if (ctx.pointOwner[i] !== team) continue;
      if (!underAttack(team, i)) continue;
      if (i === sq.targetPoint && (sq.task === 'reinforce' || sq.task === 'guard' || sq.task === 'capture')) continue;
      // 是否已有本队其他小队正在回援/包抄这个点（守点小队不算“已回援”，受争夺时仍需最近可用小队支援）
      let handled = false;
      for (const o of squads) {
        if (o === sq || o.team !== team) continue;
        if (o.targetPoint === i && (o.task === 'reinforce' || o.task === 'flank')) {
          if (aliveMembers(o, ctx).length > 0) handled = true;
        }
      }
      if (handled) continue;
      // 选最近可用小队：优先不在别人的旗圈里死占、离该点最近的
      let best: Squad | null = null;
      let bd = Infinity;
      for (const o of squads) {
        if (o.team !== team) continue;
        const oms = aliveMembers(o, ctx);
        if (oms.length === 0) continue;
        // 已经在这个被争夺点附近的守卫/巩固小队不重复派；刚换目标不足 5s 的也不抢，避免“被攻→取消→再派”抖动
        if (o.task === 'guard' && o.targetPoint === i) continue;
        if (ctx.time - o.targetSince < 5) continue;
        const c = squadCentroid(o, ctx);
        const d = Math.hypot(c.x - MAP.points[i].x, c.z - MAP.points[i].z);
        // WOBBLE-007：只让 55m 内的小队回援，别把正在打另一处据点的小队整支抽走，否则 4 条战线又缩回 C。
        if (MAP.id === 'ridge' && d > 55 && o.task !== 'guard') continue;
        // 正在别处占领中的小队优先级降低，但不完全排除
        const pen = o.task === 'capture' && o.targetPoint !== i ? 25 : 0;
        if (d + pen < bd) { bd = d + pen; best = o; }
      }
      if (best === sq) {
        if (setSquadTask(sq, ctx, 'reinforce', i)) {
          ctx.stats.reinforceEvents = (ctx.stats.reinforceEvents ?? 0) + 1;
          const n = aliveMembers(sq, ctx).length;
          ctx.reinforceLog?.push({ t: Math.round(ctx.time * 10) / 10, team, pointIdx: i, squadId: sq.id, count: n, kind: 'reinforce' });
          ctx.onSquadEvent?.({ type: 'reinforce', team, pointIdx: i, count: n, squadId: sq.id, t: ctx.time });
          // 该小队已完成本帧任务判定
          continue;
        }
      }
    }

    // 2) 目标维护（有粘性：目标仍有效就保留入口与进度，绝不周期性重抽）
    const tp = sq.targetPoint;
    const owned = ctx.pointOwner[tp] === team;
    if (owned && !underAttack(team, tp) && (sq.task === 'advance' || sq.task === 'capture' || sq.task === 'flank' || sq.task === 'reinforce')) {
      // WOBBLE-005A：C 刚占下时若本队成员仍在桥面上，先让其走完桥再换目标/转守，避免桥中掉头造成连续滞留
      if (MAP.id === 'ridge' && tp === 2 && ms.some((m) => onCBridgeDeck(m.pos.x, m.pos.z, m.pos.y))) continue;
      // 刚占下来：只留 1 支小队（2 人守来路）守 15 秒；其余同目标小队立刻转下一个目标
      const otherGuarding = squads.some((o) => o !== sq && o.team === team && o.targetPoint === tp && o.task === 'guard' && aliveMembers(o, ctx).length > 0);
      if (otherGuarding) chooseNextTarget(sq, ctx, tp);
      else setSquadTask(sq, ctx, 'guard', tp);
      continue;
    }
    if (sq.task === 'guard') {
      if (ctx.time >= sq.guardUntil) chooseNextTarget(sq, ctx, tp);
      continue;
    }
    if (sq.task === 'reinforce' && owned && !underAttack(team, tp)) {
      // 增援令保持：抵达目标 22m 内，或已执行超过 12s，才解除；避免威胁短闪造成往返抖动
      const c0 = squadCentroid(sq, ctx);
      const nearTp = Math.hypot(c0.x - MAP.points[tp].x, c0.z - MAP.points[tp].z) < 22;
      if (nearTp || ctx.time - sq.targetSince > 12) chooseNextTarget(sq, ctx, tp);
      continue;
    }
    // 路线丢失/为空 → 重新分配入口（只在失败时切换），不重抽目标
    if (sq.route.length === 0) {
      if (!assignSquadRoute(sq, ctx)) chooseNextTarget(sq, ctx, tp);
    }
    // WOBBLE-107：进攻超时换目标——打了 30s 还进不了圈、且受压/有友军同点，就别再添油，换下一个点（该点冷却 25s）
    if (AI_POLICY.attackTimeout > 0 && MAP.id === 'ridge' && sq.playerOrder < 0 && (sq.task === 'advance' || sq.task === 'capture') && ctx.pointOwner[tp] !== team && ctx.time - sq.targetSince > AI_POLICY.attackTimeout + 2) {
      const pT = MAP.points[tp];
      const inside = ms.some((m) => Math.hypot(m.pos.x - pT.x, m.pos.z - pT.z) < CAPTURE_RADIUS + 2);
      const pressure = ctx.time - sq.lastBlockedT < 12 || ctx.time - sq.lastCasualtyT < 15;
      const mateOnSame = squads.some((o) => o !== sq && o.team === team && o.targetPoint === tp && o.task !== 'guard' && aliveMembers(o, ctx).length > 0);
      if (!inside && (pressure || mateOnSame)) {
        const beforeTp = sq.targetPoint;
        sq.bannedPoint = tp;
        sq.bannedUntil = ctx.time + 25;
        (ctx.stats as { attackTimeouts?: number }).attackTimeouts = ((ctx.stats as { attackTimeouts?: number }).attackTimeouts ?? 0) + 1;
        chooseNextTarget(sq, ctx, tp);
        // 换不到别的目标（例如全图只剩这一个敌点）：把下次评估推迟 15s，避免每帧反复触发
        if (sq.targetPoint === beforeTp && sq.targetSince <= ctx.time - AI_POLICY.attackTimeout) sq.targetSince = ctx.time - (AI_POLICY.attackTimeout - 15);
        continue;
      }
    }

    // 2.3) WOBBLE-008：僵持/受阻 14s+ 且 16s 没换过战术 → 重掷战术（大路换野路、野路换侧翼或换口味），不让一队死磕同一条路
    if (MAP.id === 'ridge' && (sq.task === 'advance' || sq.task === 'capture') && sq.routeVersion > 0 && ctx.time - sq.tacticRollT > 18 && ctx.time - sq.targetSince > 18 && ctx.pointOwner[tp] !== team) {
      const pT = MAP.points[tp];
      const cen = squadCentroid(sq, ctx);
      const dP = Math.hypot(cen.x - pT.x, cen.z - pT.z);
      const pressure = ctx.time - sq.lastBlockedT < 12 || ctx.time - sq.lastCasualtyT < 14 || (ctx.contested[tp] && ctx.pointOwner[tp] !== team);
      const anyInside = ms.some((m) => Math.hypot(m.pos.x - pT.x, m.pos.z - pT.z) < CAPTURE_RADIUS + 2);
      if (pressure && dP > 26 && !anyInside) {
        const oldKey = sq.approachKey;
        const cenS = { x: cen.x, z: cen.z };
        sq.tacticRollT = ctx.time;
        if (sq.tactic === 'road') {
          sq.offroad = false;
          rollSquadTactic(sq, ctx, tp);
          // 掷到路面战术也没关系：不算换路（下面按 approachKey 判断）
        } else {
          // 野路：翻另一侧；35% 干脆换回大路换节奏
          sq.tacticSide = -sq.tacticSide;
          if (gameRandom() < 0.35) { sq.tactic = 'road'; sq.tacticSide = 0; sq.offroad = false; }
        }
        if (assignSquadRoute(sq, ctx, undefined, cenS) && sq.approachKey !== oldKey) {
          ctx.stats.offroadSwitches = (ctx.stats.offroadSwitches ?? 0) + 1;
          ctx.stats.routeSwitchesByScore = (ctx.stats.routeSwitchesByScore ?? 0) + 1;
          ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, tactic: sq.tactic, side: sq.tacticSide, pointIdx: tp, kind: 'reroll', x: Math.round(cen.x), z: Math.round(cen.z), len: 0, n: sq.route.length });
          sq.routeCooldownUntil = ctx.time + 10;
        }
      }
    }

    // 2.4) WOBBLE-004A：断岭 C 点先遣借掩体观察/压制并呼叫援队（空点不触发、最多 6.5s 后仍推进）
    if (MAP.id === 'ridge' && tp === 2) {
      updateRidgeSupportHold(sq, ctx);
      // WOBBLE-004A：侧翼（高路/低沟/东岸）接近到 30m 内且真实接敌 → 只给一次 2.2s 短冲，冲到更近再依托掩体/停步
      if (!sq.flankRushDone && (sq.approachKind === 'high' || sq.approachKind === 'low' || sq.approachKind === 'flank') && ctx.pointOwner[2] !== team) {
        const c2 = MAP.points[2];
        const memNow = aliveMembers(sq, ctx);
        const near = memNow.filter((m) => {
          const d = Math.hypot(m.pos.x - c2.x, m.pos.z - c2.z);
          return d < 30 && d > CAPTURE_RADIUS + 2;
        });
        const contact = ctx.time - sq.sightT < 1.0 || memNow.some((m) => m.ai && m.ai.visible && m.ai.enemyId >= 0);
        if (near.length > 0 && contact) {
          sq.flankRushDone = true;
          sq.flankRushUntil = ctx.time + 2.2;
          const u = near.find((m) => m.ai && m.ai.role !== 'rear') ?? near[0];
          const d = Math.hypot(u.pos.x - c2.x, u.pos.z - c2.z);
          ctx.stats.flankRushes = (ctx.stats.flankRushes ?? 0) + 1;
          ctx.flankRushLog?.push({
            t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, unitId: u.id, approachKey: sq.approachKey,
            x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10,
            distToPoint: Math.round(d * 10) / 10,
            enemyDist: u.ai && u.ai.enemyId >= 0 && ctx.units[u.ai.enemyId] ? Math.round(Math.hypot(ctx.units[u.ai.enemyId].pos.x - u.pos.x, ctx.units[u.ai.enemyId].pos.z - u.pos.z) * 10) / 10 : -1,
          });
        }
      }
    }

    // 2.45) WOBBLE-004 真实受阻判定：在进 C 前，若小队半数以上正在掩体/被压制交火，或有人卡住，
          // 标记该队“受阻”（带 7s 节流，不每帧刷新），供本队/后队换侧路评分使用；已进圈占点则不乱换。
          if (MAP.id === 'ridge' && tp === 2 && ctx.time - sq.lastBlockedT > 7) {
            const c2 = MAP.points[2];
            const mem = sq.memberIds.map((id) => ctx.units[id]).filter((u) => u && u.alive && u.ai);
            if (mem.length > 0) {
              const nearC = mem.some((u) => Math.hypot(u.pos.x - c2.x, u.pos.z - c2.z) < 7.0);
              if (!nearC) {
                const fighting = mem.filter((u) => u.ai && u.ai.alertT > 0 && (u.ai.mode === 'cover' || u.ai.suppressT > 0)).length;
                const stalled = mem.filter((u) => u.ai && (u.ai.stallT > 1.4 || u.ai.suppressT > 0)).length;
                if (fighting >= Math.max(1, Math.ceil(mem.length * 0.45)) || stalled >= Math.max(1, Math.ceil(mem.length * 0.45))) {
                  sq.lastBlockedT = ctx.time;
                }
              }
            }
          }
          // 2.5) WOBBLE-004 动态换侧：前队受阻/减员后队让路；自己受压且冷却结束才重评，禁止反复横跳。
          const ownPressure = ctx.time - sq.lastBlockedT < 10 || ctx.time - sq.lastCasualtyT < 8;
    const leadBlocked = squads.some((o) => o !== sq && o.team === team && o.targetPoint === tp && o.approachKey === sq.approachKey && ctx.time - o.lastBlockedT < 10);
    // WOBBLE-005A：同队换路串行化——2.5s 内已有队友换过路时本轮不重评，避免四队同帧多米诺式轮换入口
    const recentTeamSwitch = squads.some((o) => o !== sq && o.team === team && ctx.time - o.lastRouteChangeT < 2.5);
    const membersOnBridge = MAP.id === 'ridge' && tp === 2 && ms.some((m) => onCBridgeDeck(m.pos.x, m.pos.z, m.pos.y));
    if (MAP.id === 'ridge' && tp === 2 && sq.routeVersion > 0 && (ownPressure || leadBlocked) && !recentTeamSwitch && !membersOnBridge &&
        ctx.time >= sq.routeCooldownUntil && sq.routeSwitches < 3 &&
        (sq.task === 'advance' || sq.task === 'capture' || sq.task === 'flank')) {
      const oldKey = sq.approachKey, oldEntry = sq.entryNode;
      sq.routeCooldownUntil = ctx.time + 12;
      if (assignSquadRoute(sq, ctx, undefined, undefined, true) && (sq.approachKey !== oldKey || sq.entryNode !== oldEntry)) {
        sq.routeSwitches++;
        sq.routeCooldownUntil = ctx.time + 16;
        ctx.stats.routeBlockedReroutes = (ctx.stats.routeBlockedReroutes ?? 0) + 1;
        if (leadBlocked) ctx.stats.routeStressAvoids = (ctx.stats.routeStressAvoids ?? 0) + 1;
      }
    }

    // 3) 南线侧翼包抄（旧图保留；断岭 C 由上面的多路评分自然分流）
    if (MAP.id !== 'ridge' && (sq.task === 'advance' || sq.task === 'capture')) {
      const bloodied = sq.lane === 0 && sq.targetPoint === 2 && ctx.pointOwner[2] !== team &&
        ctx.time - sq.targetSince > 4.5 && sq.memberIds.length >= 3 &&
        aliveMembers(sq, ctx).length <= sq.memberIds.length - 1;
      const mainBlocked =
        (bloodied && sq.targetPoint === 2) ||
        squads.some((o) => o.team === team && o.lane === 1 && ctx.time - o.lastBlockedT < 12) ||
        ((contestedAccum.get(team) ?? 0) > 2.2 && ctx.time - (contestedLast.get(team) ?? -99) < 4) ||
        (sq.targetPoint === 2 && ctx.pointOwner[2] !== team && ctx.pointOwner[2] !== null && ctx.time - sq.targetSince > 4);
      const flanker = squads.find((o) => o.team === team && o.task === 'flank' && aliveMembers(o, ctx).length > 0);
      if (mainBlocked && !flanker && sq.lane !== 2 && sq.flankCooldown <= 0) {
        // 优先派北线队，其次派正沿中路进攻的小队，从南线入口绕后威胁 C 侧后
        if (sq.lane === 0 || sq.targetPoint === 2) {
          if (setSquadTask(sq, ctx, 'flank', 2, 2)) {
            ctx.stats.flankDispatches = (ctx.stats.flankDispatches ?? 0) + 1;
            ctx.flankLog?.push({ t: Math.round(ctx.time * 10) / 10, team, squadId: sq.id, x: Math.round(squadCentroid(sq, ctx).x), z: Math.round(squadCentroid(sq, ctx).z), kind: 'dispatch' });
          }
        }
      }
    }
  }
  // WOBBLE-004A：在单位 AI 前统一推进交替掩护状态机（读取上一帧真实射击/受压事件）
  updateSquadBounds(ctx, dt);
}

export function pickTargetPoint(unit: Unit, ctx: AIContext, initial: boolean): void {
  const ai = unit.ai!;
  const sq = ctx.squads?.find((s) => s.id === ai.squadId);
  if (sq) {
    ai.targetPoint = sq.targetPoint;
    ai.entryNode = sq.entryNode;
    ai.path = sq.route.map((p) => ({ x: p.x, z: p.z, deck: p.deck }));
    ai.pathIdx = sq.offroad ? routeEntryIndex(ai.path, unit.pos.x, unit.pos.z) : 0;
    ai.offPath = sq.offroad;
    ai.repathTimer = 4;
    return;
  }
  const team = unit.team;
  const defendOnly = teamOwnsAll(team, ctx);
  let best = -1;
  let bestScore = Infinity;
  for (let i = 0; i < MAP.points.length; i++) {
    const p = MAP.points[i];
    const owned = ctx.pointOwner[i] === team;
    if (defendOnly) {
      if (!owned) continue;
    } else if (owned) {
      continue;
    }
    let crowd = 0;
    for (const o of ctx.units) {
      if (o !== unit && o.alive && o.ai && o.ai.targetPoint === i && o.team === team) crowd++;
    }
    const d = Math.hypot(p.x - unit.pos.x, p.z - unit.pos.z);
    // 守势时略偏向前线（离基地远一点）
    const score = d + crowd * 17 + (initial ? gameRandom() * 10 : gameRandom() * 22);
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best < 0) best = Math.floor(gameRandom() * MAP.points.length);
  ai.defendOnly = defendOnly;
  ai.targetPoint = best;
  ai.mode = 'advance';
  ai.wandering = false;
  ai.wanderWait = 0;
  ai.coverIdx = -1;
  ai.peekT = 0;
  // 随机挑一条进场路线（正面 / 侧翼 / 外环绕后），同一据点不再全员走同一条线
  const entries = laneEntries(best, 1);
  ai.entryNode = entries[Math.floor(gameRandom() * entries.length)];
  ai.path = ctx.getPathToPoint(unit.pos.x, unit.pos.z, best, ai.entryNode, undefined, unit.pos.y);
  ai.pathIdx = ai.path.length > 1 && Math.hypot(ai.path[0].x - unit.pos.x, ai.path[0].z - unit.pos.z) < 3.2 ? 1 : 0;
  ai.repathTimer = randRange(4.5, 7);
  ai.retargetTimer = randRange(4, 7);
}

export function initAI(unit: Unit, ctx: AIContext): void {
  const ai = unit.ai!;
  ai.enemyId = -1;
  ai.visible = false;
  ai.mode = 'advance';
  ai.senseTimer = gameRandom() * 0.3;
  ai.reaction = 0;
  ai.burstLeft = 0;
  ai.burstCooldown = randRange(0.1, 0.5);
  ai.fireTimer = 0;
  ai.strafeDir = gameRandom() < 0.5 ? -1 : 1;
  ai.strafeTimer = randRange(0.8, 2);
  ai.wandering = false;
  ai.wanderWait = 0;
  ai.wanderX = unit.pos.x;
  ai.wanderZ = unit.pos.z;
  ai.stuckTimer = 0;
  ai.stuckX = unit.pos.x;
  ai.stuckZ = unit.pos.z;
  ai.wantJump = false;
  ai.avoidSign = gameRandom() < 0.5 ? -1 : 1;
  ai.bubbleCooldown = visualRange(1.5, 6);
  ai.alertT = 0;
  ai.coverIdx = -1;
  ai.coverSearchT = randRange(0.3, 1.0);
  ai.coverHold = 0;
  ai.peekT = 0;
  ai.peekSide = gameRandom() < 0.5 ? -1 : 1;
  ai.peekX = 0;
  ai.peekZ = 0;
  ai.coverLostT = 0;
  ai.coverLow = false;
  ai.coverApproachT = 0;
  ai.grenades = 2;
  ai.grenadeCooldown = randRange(9, 18);
  ai.nadeThrowT = 0;
  ai.nadeDodgeT = 0;
  ai.hurtBy = -1;
  ai.hurtByT = 0;
  ai.lastSeenX = 0;
  ai.lastSeenZ = 0;
  ai.lastSeenY = 0;
  ai.lastSeenT = -99;
  ai.suppressT = -4;
  ai.suppressX = 0;
  ai.suppressZ = 0;
  ai.suppressFireT = 0;
  ai.avoidCoverIdx = -1;
  ai.avoidCoverT = 0;
  ai.boundT = 0;
  ai.boundCd = 0;
  ai.boundX = 0;
  ai.boundZ = 0;
  ai.contactT = 0;
  ai.rallyHoldUntil = 0;
  ai.rallyX = 0;
  ai.rallyZ = 0;
  // WOBBLE-018：AI 工程兵重生后带满 4 发火箭弹
  ai.rpgAmmo = 4;
  ai.rpgCd = randRange(1.6, 3.2);
  unit.crouched = false;
  const sq = ctx.squads?.find((s) => s.id === ai.squadId);
  if (sq) {
    ai.slot = Math.max(0, sq.memberIds.indexOf(unit.id));
    ai.role = sq.task === 'guard' ? (ai.slot < 2 ? 'guard' : 'rear') : classRole(unit); // WOBBLE-108
    ai.targetPoint = sq.targetPoint;
    ai.entryNode = sq.entryNode;
    ai.routeVersion = sq.routeVersion;
    if (sq.offroad && sq.tactic !== 'road' && sq.tacticPoint === sq.targetPoint && sq.route.length > 0 && sq.task !== 'guard') {
      // WOBBLE-008：重生/落单成员直接按小队越野路线跟上，不被拉回导航路网
      ai.path = sq.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck }));
      ai.pathIdx = routeEntryIndex(ai.path, unit.pos.x, unit.pos.z);
      ai.offPath = true;
    } else {
      const p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, sq.targetPoint, sq.entryNode, undefined, unit.pos.y);
      ai.path = p.length ? p : sq.route.map((q) => ({ x: q.x, z: q.z }));
      ai.pathIdx = pathStartIndex(ai.path, unit.pos.x, unit.pos.z);
      ai.offPath = false;
    }
    ai.repathTimer = 2.0;
    ai.avoidEdges = [];
    ai.avoidT = 0;
    ai.stallT = 0;
  } else {
    pickTargetPoint(unit, ctx, true);
  }
}

function senseEnemy(unit: Unit, ctx: AIContext, ai: AIState): void {
  _eye.set(unit.pos.x, unit.pos.y + (unit.crouched ? EYE_CROUCH : EYE_STAND), unit.pos.z);
  // WOBBLE-009：侦察兵看得更远（精确步枪射程 110m），其他兵种沿用 AI_VIEW_DIST
  const viewDist = unit.cls === 'scout' ? 105 : AI_VIEW_DIST;
  let best = -1;
  let bestScore = viewDist;
  const be = ai.boundEventId >= 0 ? boundEventsById.get(ai.boundEventId) : null;
  const focusId = be && be.result === 'active' ? be.enemyId : -1; // 交替掩护期间优先继续压制/接替同一威胁（仍必须真实可见）
  for (const o of ctx.units) {
    if (!o.alive || o.team === unit.team) continue;
    const dx = o.pos.x - unit.pos.x;
    const dz = o.pos.z - unit.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > viewDist) continue;
    // 高低差：放宽到 18m，保证信号铁塔山上下能对射
    if (Math.abs(o.pos.y - unit.pos.y) > AI_VERT_DIST) continue;
    _tgt.set(o.pos.x, o.pos.y + (o.crouched ? CHEST_CROUCH : CHEST_STAND), o.pos.z);
    if (ctx.world.blockedLOS(_eye, _tgt)) continue;
    const score = d - (o.id === focusId ? 6.0 : 0);
    if (score < bestScore) {
      best = o.id;
      bestScore = score;
    }
  }
  // 小队共享“真实可见”的敌情（不给透视）；个人记录最后真实目击点，丢失视野后只用于短暂压制。
  if (best >= 0) {
    const eu = ctx.units[best];
    ai.lastSeenX = eu.pos.x;
    ai.lastSeenY = eu.pos.y + (eu.crouched ? CHEST_CROUCH : CHEST_STAND);
    ai.lastSeenZ = eu.pos.z;
    ai.lastSeenT = ctx.time;
    const sq = ctx.squads?.find((s) => s.id === ai.squadId);
    if (sq) {
      sq.sightX = eu.pos.x;
      sq.sightZ = eu.pos.z;
      sq.sightT = ctx.time;
      sq.sightEnemyId = best;
    }
  }
  if (best !== ai.enemyId) {
    if (best >= 0) {
      // 反应延迟：刚发现敌人时先愣一下再开火（强化后缩短，近身仍给玩家先手窗口）
      ai.reaction = randRange(0.28, 0.58);
      ai.burstLeft = 0;
      ai.burstCooldown = randRange(0.05, 0.35);
      ai.boundCd = randRange(0.6, 1.6);
      ctx.stats.combatPins = (ctx.stats.combatPins ?? 0) + 1;
      if (visualRandom() < 0.32) say(unit, '!');
    }
    ai.enemyId = best;
  }
  ai.visible = best >= 0;
}

function steer(moveX: number, moveZ: number, unit: Unit, ctx: AIContext, sign: number): { x: number; z: number } {
  const world = ctx.world;
  const baseAng = Math.atan2(moveX, moveZ);
  const tries = [0, sign * 0.55, sign * 1.15, sign * 1.85, sign * 2.6, -sign * 0.7, Math.PI];
  for (const off of tries) {
    const ang = baseAng + off;
    const dx = Math.sin(ang);
    const dz = Math.cos(ang);
    const px = unit.pos.x + dx * 1.15;
    const pz = unit.pos.z + dz * 1.15;
    if (!MAP.inBounds(px, pz, 1.2)) continue;
    if (world.isBlocked(px, pz, 0.48, unit.pos.y)) continue;
    if (world.ground(px, pz) > unit.pos.y + 1.25) continue;
    return { x: dx, z: dz };
  }
  return { x: moveX, z: moveZ };
}

function aiFirePoint(unit: Unit, tx: number, ty: number, tz: number, ctx: AIContext, moving: boolean, extraSpread = 0, targetId = -1): void {
  // R2.1：枪口高度与掩体评价共用 BODY_REF（站立 1.58 / 蹲姿 1.12），瞄准胸口 1.18/0.80
  _eye.set(unit.pos.x, unit.pos.y + BODY_REF.muzzle[unit.crouched ? 'crouch' : 'stand'], unit.pos.z);
  _tgt.set(tx, ty, tz);
  _base.subVectors(_tgt, _eye);
  const dist = _base.length();
  if (dist < 0.2) return;
  _base.multiplyScalar(1 / dist);
  // WOBBLE-009：按兵种区分射击散布——侦察（站定/蹲姿极准、移动与近距很差）/ 支援（略散）/ 医疗（中距衰减重）/ 突击（基线）
  const clsGun = unit.cls ?? 'assault';
  let spread: number;
  if (clsGun === 'scout') {
    spread = Math.max(0.006, 0.009 + (moving ? 0.06 : 0) + (dist > 60 ? 0.004 : 0) + extraSpread * 0.6 - (unit.crouched ? 0.003 : 0) + (dist < 14 ? 0.035 : 0));
  } else if (clsGun === 'support') {
    spread = Math.max(0.02, 0.044 + (moving ? 0.012 : 0) + (dist > 26 ? 0.01 : 0) + (dist > 40 ? 0.016 : 0) - (unit.crouched ? 0.008 : 0) + extraSpread);
  } else if (clsGun === 'medic') {
    spread = Math.max(0.02, 0.042 + (moving ? 0.008 : 0) + (dist > 16 ? 0.012 : 0) + (dist > 30 ? 0.018 : 0) - (unit.crouched ? 0.012 : 0) + extraSpread);
  } else {
    spread = Math.max(
      0.02,
      0.038 + (moving ? 0.012 : 0) + (dist > 26 ? 0.01 : 0) + (dist > 40 ? 0.016 : 0) - (unit.crouched ? 0.008 : 0) + extraSpread,
    );
  }
  _right.set(0, 1, 0).cross(_base);
  if (_right.lengthSq() < 1e-6) _right.set(1, 0, 0);
  _right.normalize();
  _up.copy(_base).cross(_right).normalize();
  const a = gameRandom() * Math.PI * 2;
  const rr = (gameRandom() + gameRandom()) * 0.5 * spread;
  _dir.copy(_base).addScaledVector(_right, Math.cos(a) * rr).addScaledVector(_up, Math.sin(a) * rr).normalize();
  ctx.aiShoot(unit, _eye, _dir);
  unit.recoil = 1;
  unit.flashTimer = 0.055;
  unit.lastShotTime = ctx.time;
  if (unit.ai) unit.ai.lastShotTargetId = targetId;
  const log = ctx.combatLog;
  if (log && log.length < 14000) {
    log.push({
      t: Math.round(ctx.time * 10) / 10, kind: 'shot', shooterId: unit.id, targetId,
      shooterTeam: unit.team, shooterX: Math.round(unit.pos.x * 10) / 10, shooterZ: Math.round(unit.pos.z * 10) / 10,
      dist: Math.round(dist * 10) / 10,
    });
  }
}
function aiFire(unit: Unit, target: Unit, ctx: AIContext, moving: boolean): void {
  // 交替掩护中的压制组打覆盖射击（更大散布，仍打同一可见威胁）；移动组仍正常精度，到新射位后才有真实接替火力
  const ai = unit.ai;
  const be = ai && ai.boundRole === 'suppress' && ai.boundEventId >= 0 ? boundEventsById.get(ai.boundEventId) : null;
  const coverFireSpread = be && be.result === 'active' ? 0.055 : 0;
  aiFirePoint(unit, target.pos.x, target.pos.y + BODY_REF.chest[target.crouched ? 'crouch' : 'stand'], target.pos.z, ctx, moving, coverFireSpread, target.id);
}

/** WOBBLE-001D：AI 手雷决策（对掩体后/丢失目标/据点内/被标点/残血/扎堆的敌人扔雷，带误伤自检） */
function tryGrenade(unit: Unit, ctx: AIContext, ai: AIState, enemy: Unit | null): void {
  if (!ctx.throwGrenade) return;
  if (ai.grenades <= 0 || ai.grenadeCooldown > 0 || ai.nadeThrowT > 0) return;
  let target: { x: number; z: number } | null = null;
  const eOk = enemy && enemy.alive && ai.visible ? enemy : null;
  const hurt = ai.hurtBy >= 0 && ai.hurtByT > 0 ? ctx.units[ai.hurtBy] : null;
  const distTo = (u: Unit) => Math.hypot(u.pos.x - unit.pos.x, u.pos.z - unit.pos.z);
  // 1) 可见敌人：残血 / 被标点 / 躲在低掩体后 / 正在伤害自己的敌人，9~27m 扔雷逼掩体
  if (eOk) {
    const d = distTo(eOk);
    const spotted = eOk.spotT > 0;
    const hurting = hurt === eOk;
    if (d >= 9 && d <= 27 && (eOk.crouched || spotted || hurting || unit.health < 42) && gameRandom() < 0.5) {
      target = { x: eOk.pos.x, z: eOk.pos.z };
    }
  }
  // 2) 被打冷枪但看不到人：往攻击者最后方向 9~28m 扔
  if (!target && hurt && hurt.alive && hurt.team !== unit.team) {
    const d = distTo(hurt);
    if (d >= 9 && d <= 28) target = { x: hurt.pos.x, z: hurt.pos.z };
  }
  // 3) 丢失目标但被标点：10~28m 扔雷清点
  if (!target) {
    for (const o of ctx.units) {
      if (!o.alive || o.team === unit.team || o.spotT <= 0) continue;
      const d = distTo(o);
      if (d >= 10 && d <= 28) {
        target = { x: o.pos.x, z: o.pos.z };
        break;
      }
    }
  }
  // 4) 正在占点：旗圈内有敌 8~24m
  if (!target && ai.mode === 'capture') {
    const p = MAP.points[ai.targetPoint];
    for (const o of ctx.units) {
      if (!o.alive || o.team === unit.team) continue;
      const d = distTo(o);
      const pd = Math.hypot(o.pos.x - p.x, o.pos.z - p.z);
      if (d >= 8 && d <= 24 && pd < CAPTURE_RADIUS + 1) {
        target = { x: o.pos.x, z: o.pos.z };
        break;
      }
    }
  }
  // 5) 两个以上敌人挤在 5m 内 → 往人群中心扔
  if (!target) {
    for (const o of ctx.units) {
      if (!o.alive || o.team === unit.team) continue;
      const d = distTo(o);
      if (d < 8 || d > 26) continue;
      let cnt = 0;
      let sx = 0;
      let sz = 0;
      for (const o2 of ctx.units) {
        if (!o2.alive || o2.team === unit.team) continue;
        if (Math.hypot(o2.pos.x - o.pos.x, o2.pos.z - o.pos.z) < 5) {
          cnt++;
          sx += o2.pos.x;
          sz += o2.pos.z;
        }
      }
      if (cnt >= 2) {
        target = { x: sx / cnt, z: sz / cnt };
        break;
      }
    }
  }
  if (!target) return;
  // 落点随机偏移 1.5~2.5m，并且不能炸到自己/队友（6.5m 内有人 → 放弃）
  const tx = target.x + randRange(-2.0, 2.0);
  const tz = target.z + randRange(-2.0, 2.0);
  if (Math.hypot(tx - unit.pos.x, tz - unit.pos.z) < 7.5) return;
  for (const o of ctx.units) {
    if (!o.alive || o.team !== unit.team) continue;
    if (Math.hypot(o.pos.x - tx, o.pos.z - tz) < 6.5) return;
  }
  // 视线被高墙挡死 → 放弃
  _eye.set(unit.pos.x, unit.pos.y + 1.6, unit.pos.z);
  _tgt.set(tx, ctx.world.ground(tx, tz) + 0.45, tz);
  const dl = _eye.distanceTo(_tgt);
  if (dl > 1) {
    _dir.subVectors(_tgt, _eye).multiplyScalar(1 / dl);
    const hit = ctx.world.raycast(_eye, _dir, dl);
    if (hit && hit.cover === 'high' && hit.t < dl - 1.2) return;
  }
  if (ctx.throwGrenade(unit, tx, tz)) {
    if (visualRandom() < 0.7) say(unit, visualRandom() < 0.5 ? '手雷!' : visualRandom() < 0.5 ? '吃我一雷!' : '敬礼!');
  }
}

/** WOBBLE-001D：AI 躲雷（4.5m 内有敌方手雷且引信 >0.4s → 放弃掩体往反方向跑 1.5s） */
function checkGrenadeDodge(unit: Unit, ctx: AIContext, ai: AIState): void {
  if (!ctx.activeGrenades || ai.nadeDodgeT > 0) return;
  const gs = ctx.activeGrenades();
  for (const g of gs) {
    if (g.team === unit.team || g.fuse <= 0.4) continue;
    const dx = unit.pos.x - g.x;
    const dz = unit.pos.z - g.z;
    const d = Math.hypot(dx, dz);
    if (d > 4.6) continue;
    // 找 8 个方向里离雷最远且可走的方向
    const base = d > 0.05 ? Math.atan2(dx, dz) : gameRandom() * Math.PI * 2;
    let bestX = Math.sin(base);
    let bestZ = Math.cos(base);
    let bestScore = -Infinity;
    for (const off of [0, 0.55, -0.55, 1.1, -1.1, 1.7, -1.7, Math.PI]) {
      const ang = base + off;
      const mx = Math.sin(ang);
      const mz = Math.cos(ang);
      const px = unit.pos.x + mx * 5;
      const pz = unit.pos.z + mz * 5;
      if (!MAP.inBounds(px, pz, 1.5)) continue;
      if (ctx.world.isBlocked(px, pz, 0.45, unit.pos.y)) continue;
      const score = Math.hypot(px - g.x, pz - g.z);
      if (score > bestScore) {
        bestScore = score;
        bestX = mx;
        bestZ = mz;
      }
    }
    ai.nadeDodgeX = bestX;
    ai.nadeDodgeZ = bestZ;
    ai.nadeDodgeT = 1.5;
    releaseCoverClaim(unit, ctx);
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.peekT = 0;
    ai.coverLow = false;
    ai.coverApproachT = 0;
    ai.coverSearchT = 1.6;
    unit.crouched = false;
    if (visualRandom() < 0.6) say(unit, visualRandom() < 0.5 ? '手雷!' : '快跑!');
    break;
  }
}

export function updateAI(unit: Unit, ctx: AIContext, dt: number): void {
  const ai = unit.ai;
  if (!ai || !unit.alive) return;
  const world = ctx.world;
  const team = unit.team;
  const layerNow = unitBridgeLayer(unit.pos.x, unit.pos.z, unit.pos.y);
  const onBridgeNow = layerNow === 'deck';
  const underBridgeNow = layerNow === 'under';

  ai.retargetTimer -= dt;
  ai.senseTimer -= dt;
  ai.reaction -= dt;
  ai.repathTimer -= dt;
  ai.strafeTimer -= dt;
  ai.alertT -= dt;
  ai.coverSearchT -= dt;
  ai.grenadeCooldown -= dt;
  ai.nadeThrowT -= dt;
  if (ai.avoidT > 0) ai.avoidT -= dt;
  if (ai.suppressT > -4) ai.suppressT -= dt;
  if (ai.avoidCoverT > 0) ai.avoidCoverT -= dt;
  if (ai.boundT > 0) ai.boundT -= dt;
  if (ai.boundCd > 0) ai.boundCd -= dt;
  if (ai.suppressFireT > 0) ai.suppressFireT -= dt;
  if (ai.hurtByT > 0) {
    ai.hurtByT -= dt;
    if (ai.hurtByT <= 0) ai.hurtBy = -1;
  }
  const squad = ctx.squads?.find((s) => s.id === ai.squadId) ?? null;

  // 1) 感知最近的可见敌人
  if (ai.senseTimer <= 0) {
    ai.senseTimer = 0.22 + gameRandom() * 0.16;
    senseEnemy(unit, ctx, ai);
  }
  const enemy = ai.enemyId >= 0 ? ctx.units[ai.enemyId] : null;
  if (!enemy || !enemy.alive) {
    ai.enemyId = -1;
    ai.visible = false;
  }
  const hasVisible = !!(enemy && enemy.alive && ai.visible);
  // WOBBLE-108：侦察兵目视标记——只要能看见敌人就持续给全队/小地图上标记（以前只有命中才标记）
  if (unit.cls === 'scout' && hasVisible && enemy && enemy.alive && (enemy.spotT ?? 0) < 1.4) enemy.spotT = 3.0;
  /** WOBBLE-004 当前威胁点：真实可见敌人 > 近失弹/枪声方向 > 最近真实目击点（过期即失效，绝不透视） */
  let threat: ThreatPos | null = null;
  if (hasVisible && enemy) {
    threat = { x: enemy.pos.x, z: enemy.pos.z, footY: enemy.pos.y, crouched: enemy.crouched };
  } else if (ai.suppressT > 0) {
    threat = { x: ai.suppressX, z: ai.suppressZ, footY: world.ground(ai.suppressX, ai.suppressZ), crouched: false };
  } else if (ai.lastSeenT > 0 && ctx.time - ai.lastSeenT < 1.8) {
    threat = { x: ai.lastSeenX, z: ai.lastSeenZ, footY: world.ground(ai.lastSeenX, ai.lastSeenZ), crouched: false };
  }
  if (hasVisible || ai.suppressT > 0) ai.contactT += dt; else ai.contactT = Math.max(0, ai.contactT - dt * 2);

  // 1.5) 手雷：躲敌方手雷 / 选时机扔雷
  checkGrenadeDodge(unit, ctx, ai);
  tryGrenade(unit, ctx, ai, enemy);

  // 2) 目标/路线由小队系统统一管理（WOBBLE-001E：不在 4~7s 随机重抽入口；只同步小队任务）
  if (squad) {
    ai.targetPoint = squad.targetPoint;
    ai.entryNode = squad.entryNode;
    // 只有小队路线版本变化且成员不在小队锚点附近时才需要单独接入；syncSquadMembers 已处理
    if (ai.routeVersion !== squad.routeVersion) {
      ai.routeVersion = squad.routeVersion;
      if (ai.path.length === 0) {
        const p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoidSet(ai), unit.pos.y);
        if (p.length) { ai.path = p; ai.pathIdx = 0; }
      }
    }
  } else {
    const tpOwner = ctx.pointOwner[ai.targetPoint];
    if (ai.retargetTimer <= 0) {
      ai.retargetTimer = randRange(3.5, 6.5);
      if (ai.mode !== 'cover') pickTargetPoint(unit, ctx, false);
    } else if (tpOwner === team && !ai.defendOnly && (ai.mode === 'capture' || ai.mode === 'advance')) {
      pickTargetPoint(unit, ctx, false);
    }
  }

  // 2.5) 掩体决策：看见敌人（或血量偏低）时优先找掩体，跑过去 → 躲藏 → 打一梭 → 缩回
  //      高掩体（stance=1）：站姿被挡 → 侧移绕墙角探头；低掩体（stance=0）：蹲姿被挡 → 蹲藏、原地起身对射
  unit.crouched = false;
  // WOBBLE-005A：桥面只通行——已进入掩体模式但脚踩桥板层时立刻释放掩体转 advance，不在桥上找/换掩体；下桥后再按常规选掩体
  if (ai.mode === 'cover' && onBridgeNow) {
    releaseCoverClaim(unit, ctx);
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.peekT = 0;
    ai.coverLow = false;
    ai.coverApproachT = 0;
  }
  const hasEnemy = hasVisible;
  const underThreat = !!threat && (hasVisible || ai.suppressT > 0 || (ai.lastSeenT > 0 && ctx.time - ai.lastSeenT < 1.8));
  if (ai.mode === 'cover') {
    const cp = ai.coverIdx >= 0 ? world.coverPoints[ai.coverIdx] : null;
    if (!cp || !threat) {
      releaseCoverClaim(unit, ctx);
      ai.mode = 'advance';
      ai.coverIdx = -1;
      ai.peekT = 0;
      ai.coverLow = false;
      ai.coverApproachT = 0;
    } else {
      const ed = Math.hypot(threat.x - cp.x, threat.z - cp.z) || 1;
      const facing = (cp.nx * (threat.x - cp.x) + cp.nz * (threat.z - cp.z)) / ed;
      // 敌人贴脸（<6m）或已绕到掩体侧面 → 掩体作废（近战保留冲击）
      if (hasVisible && (ed < 6 || facing > -0.15)) {
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.peekT = 0;
        ai.coverLow = false;
        ai.coverApproachT = 0;
      }
    }
  }
  const pushPointNow = MAP.points[ai.targetPoint];
  const pushDistNow = Math.hypot(unit.pos.x - pushPointNow.x, unit.pos.z - pushPointNow.z);
  const assaultPushNow = MAP.id === 'ridge' && !!squad && ai.targetPoint === 2 && ctx.pointOwner[2] !== team &&
    squad.supportHoldUntil <= ctx.time && pushDistNow > CAPTURE_RADIUS - 2.4 && pushDistNow < 32 &&
    (ai.role === 'front' || !aliveMembers(squad, ctx).some((m) => m.ai && m.ai.role === 'front')) &&
    (squad.supportRushUntil > ctx.time || squad.flankRushUntil > ctx.time || hasNearbySquadSupport(squad, ctx));
  if (ai.mode !== 'cover' && underThreat && ai.coverSearchT <= 0 && !assaultPushNow && ai.boundRole !== 'move' && !onBridgeNow) {
    const lowHp = unit.health < 38;
    // WOBBLE-004：前组就近隐蔽（最多约 18m），后组/占点更保守；近失弹/队友倒下同样触发找掩体。
    const frontBonus = ai.role === 'front' && squad?.task !== 'guard' ? 6.5 : 0;
    const maxD = ai.mode === 'capture' ? 8.5 : lowHp ? 20 : 11 + frontBonus;
    const idx = findCoverFor(unit, threat!, ctx, maxD);
    if (idx >= 0) {
      ai.mode = 'cover';
      ai.coverIdx = idx;
      ctx.coverClaims[idx] = unit.id; // 占住这块掩体，其他 AI 不会再挤过来
      ai.coverApproachT = 0;
      ai.peekT = 0;
      ai.peekSide = gameRandom() < 0.5 ? -1 : 1;
      ai.coverHold = randRange(0.3, 0.8);
      ai.coverLostT = 0;
      ai.wandering = false;
      ai.coverLow = world.coverPoints[idx].stance === 0;
      // R2.1：选点时不再直接把低掩体计为“安全蹲藏”；等到达后按实际落脚位置/对手真实姿态复核再分类
      ai.coverChecked = false;
      ai.coverHeadSafe = false;
      ai.coverBodyCovered = false;
      ai.coverCounterStand = false;
      ai.coverVerdict = '';
      ai.coverRecheckT = 0;
      ctx.stats.coverEntries++;
      ai.coverSearchT = randRange(1.8, 2.8);
    } else {
      ai.coverSearchT = randRange(0.45, 0.9);
    }
  }

  const tp2 = MAP.points[ai.targetPoint];
  const dxp = tp2.x - unit.pos.x;
  const dzp = tp2.z - unit.pos.z;
  const distP = Math.hypot(dxp, dzp);
  const sameLevel = Math.abs(unit.pos.y - tp2.y) < 2.4;
  // WOBBLE-004A：小队汇合/援队到位/侧翼短冲/观察结束窗口 → 指定前组（或仅剩的后组）离开掩体压向 C 圈，后组留射界；
  // 这是“交替掩护/汇合压上”，不是全员同时离开掩体。
  const squadAliveForPush = squad ? aliveMembers(squad, ctx) : [];
  const frontAliveForPush = squadAliveForPush.some((m) => m.ai && m.ai.role === 'front');
  const assaultElement = ai.role === 'front' || !frontAliveForPush;
  const squadCanPushC = !!squad && squad.targetPoint === 2 && ctx.pointOwner[2] !== team && squad.supportHoldUntil <= ctx.time;
  const pushWindow = !!squad && (squad.supportRushUntil > ctx.time || squad.flankRushUntil > ctx.time || hasNearbySquadSupport(squad, ctx));
  if (ai.mode === 'cover' && squadCanPushC && pushWindow && assaultElement && distP > CAPTURE_RADIUS - 2.4 && distP < 32) {
    releaseCoverClaim(unit, ctx);
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.peekT = 0;
    ai.coverLow = false;
    ai.coverApproachT = 0;
  }
  if (ai.mode === 'cover' && ai.boundRole === 'move') {
    releaseCoverClaim(unit, ctx);
    ai.mode = 'advance';
    ai.coverIdx = -1;
    ai.peekT = 0;
    ai.coverLow = false;
    ai.coverApproachT = 0;
  }

  // 3) 行进 / 进圈游走
  let goalX = 0;
  let goalZ = 0;
  let wantMove = false;
  let speed = AI_WALK_SPEED;

  // WOBBLE-005A：C 反攻复活后的二线集结——等 2 名同队 C 目标友军靠近（≥3 人）或最多 7.5s 超时后一起压上；
  // 遭遇真实敌人或 C 已回到己方时立即取消等待（不站桩看戏）。
  if (ai.rallyHoldUntil > 0) {
    if (ctx.time >= ai.rallyHoldUntil || ctx.pointOwner[2] === team || hasVisible) ai.rallyHoldUntil = 0;
    else if (squad && ai.targetPoint === 2) {
      let nearOther = 0;
      for (const o of ctx.units) {
        if (o === unit || !o.alive || o.team !== team || !o.ai) continue;
        if (o.ai.targetPoint !== 2) continue;
        if (Math.hypot(o.pos.x - ai.rallyX, o.pos.z - ai.rallyZ) < 25) nearOther++;
      }
      if (nearOther >= 2) ai.rallyHoldUntil = 0;
    }
  }
  const rallyHolding = ai.rallyHoldUntil > ctx.time && MAP.id === 'ridge' && !!squad && ai.targetPoint === 2 && ctx.pointOwner[2] !== team;
  if (ai.mode === 'advance') {
    // WOBBLE-004A：先遣观察窗口/援队冲刺时不原地等开局延迟；援队冲刺时后排不提前停步。
    const holding = !!squad && squad.supportHoldUntil > ctx.time;
    const rushing = !!squad && squad.supportRushUntil > ctx.time;
    const waitingStart = !!(squad && ctx.time < squad.startDelay && !rushing && Math.hypot(unit.pos.x - squad.anchorX, unit.pos.z - squad.anchorZ) < 16);
    const guarding = ai.role === 'guard' && squad?.task === 'guard';
    // WOBBLE-108：后排（医疗/支援/侦察）只在己方前排已到圈边时留在圈外掩护；前排全灭/未到则顶上占点，避免没人进圈
    const frontNearPoint = squadAliveForPush.some((m) => m !== unit && m.ai && m.ai.role === 'front' && Math.hypot(m.pos.x - tp2.x, m.pos.z - tp2.z) < CAPTURE_RADIUS + 3);
    // WOBBLE-108：后排按兵种分不同停步距离——医疗贴着圈边(4.2m)准备拉人，支援圈外(6.5m)架枪放弹，侦察最靠外(9m)观察标记
    const owGap = unit.cls === 'scout' ? 9 : unit.cls === 'support' ? 6.5 : 4.2;
    const rearOverwatch = ai.role === 'rear' && !!squad && squad.task !== 'guard' && frontNearPoint && distP < CAPTURE_RADIUS + owGap && !rushing && !holding && !onBridgeNow;
    if (rallyHolding) {
      const dr = Math.hypot(unit.pos.x - ai.rallyX, unit.pos.z - ai.rallyZ);
      if (dr > 3.2) { goalX = ai.rallyX; goalZ = ai.rallyZ; wantMove = true; speed = AI_WALK_SPEED; }
      else { wantMove = false; }
    } else if (waitingStart) {
      // 后续队仍在集结区待命 2~4s 再出发（先锋 0s），避免开局全队同一拍子涌出
      wantMove = false;
      if (enemy && enemy.alive && ai.visible) { /* 集结区被袭则正常交火 */ }
    } else if (guarding) {
      // 守来路：走到旗圈外的来路站位，不跟进攻队挤旗杆
      const gw = ai.path[Math.min(ai.pathIdx, ai.path.length - 1)] ?? { x: ai.guardX, z: ai.guardZ };
      const gd = Math.hypot(gw.x - unit.pos.x, gw.z - unit.pos.z);
      if (gd > 1.1) { goalX = gw.x; goalZ = gw.z; wantMove = true; speed = AI_RUN_SPEED; }
      else wantMove = false;
    } else if (distP < CAPTURE_RADIUS - 2.4 && sameLevel && !rearOverwatch && !holding) {
      ai.mode = 'capture';
      ai.wandering = false;
      ai.wanderWait = randRange(0.1, 0.9);
    } else {
      // WOBBLE-008：越野成员走到子路线/小队路线尽头时按最近投影续接小队路线（不掉站）
      if (ai.offPath && squad && squad.offroad && squad.tactic !== 'road' && squad.route.length > 0) {
        const wpl = ai.path[ai.path.length - 1];
        if (!wpl || Math.hypot(wpl.x - unit.pos.x, wpl.z - unit.pos.z) < 3.0) {
          ai.path = squad.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck }));
          ai.pathIdx = routeEntryIndex(ai.path, unit.pos.x, unit.pos.z);
        }
      }
      let needRoute = ai.path.length === 0;
      // WOBBLE-008：越野路线成员路径为空时直接续接小队路线，不退回导航图
      if (needRoute && ai.offPath && squad && squad.offroad && squad.route.length > 0) {
        ai.path = squad.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck }));
        ai.pathIdx = routeEntryIndex(ai.path, unit.pos.x, unit.pos.z);
        needRoute = false;
      }
      // 001E：不再每 3~4 秒周期性重算路径（会从最近节点折返导致原地大幅度折返振荡）；
      // 只有无路径/卡住（repathTimer 被置 0）/换目标换入口时才重算。
      if (ai.repathTimer <= 0) ai.repathTimer = 4;
      if (needRoute && !(squad && ai.role === 'rear' && distP < CAPTURE_RADIUS + 6)) {
        const avoid = avoidSet(ai);
        let p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoid, unit.pos.y);
        if (!p.length) {
          // 当前入口不可达 → 只换本小队入口组里其它可达入口（仍属同一路线分组）
          const lane = squad?.lane ?? 1;
          const alts = [...new Set([...laneEntries(ai.targetPoint, lane), ...laneEntries(ai.targetPoint, 0), ...laneEntries(ai.targetPoint, 1), ...laneEntries(ai.targetPoint, 2)])];
          for (const e of alts) {
            if (e === ai.entryNode) continue;
            const q = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, e, avoid, unit.pos.y);
            if (q.length) {
              p = q;
              ai.entryNode = e;
              ctx.stats.entrySwitches = (ctx.stats.entrySwitches ?? 0) + 1;
              ai.failReason = `entry_switch@${Math.round(unit.pos.x)},${Math.round(unit.pos.z)}`;
              break;
            }
          }
          if (!p.length) {
            ai.failReason = `no_route@${Math.round(unit.pos.x)},${Math.round(unit.pos.z)}`;
            ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1; ((ctx as any).routeFailLog ??= []).push({ t: Math.round(ctx.time * 10) / 10, where: "unit_no_route", unit: unit.id, team: unit.team, target: ai.targetPoint, entry: ai.entryNode, lane: squad ? squad.lane : -1, squad: squad ? squad.id : -1, x: Math.round(unit.pos.x), z: Math.round(unit.pos.z) });
            if (squad) squad.lastBlockedT = ctx.time;
          }
        }
        if (p.length) {
          ai.path = p;
          ai.pathIdx = pathStartIndex(p, unit.pos.x, unit.pos.z);
        }
      }
      while (
        ai.pathIdx < ai.path.length - 1 &&
        Math.hypot(ai.path[ai.pathIdx].x - unit.pos.x, ai.path[ai.pathIdx].z - unit.pos.z) < 2.4
      ) {
        ai.pathIdx++;
      }
      const wp = ai.path[Math.min(ai.pathIdx, ai.path.length - 1)];
      if (wp) {
        // WOBBLE-005：C 主桥右行分道 + 只通行不驻留。西行(向 -x)走 z≈-1.8，东行(向 +x)走 z≈+1.8，
        // 取消桥面楔形散开/拖后偏移，避免对向人流与窄桥护栏把桥堵死。
        // 仅 C 主桥（z≈-10）使用右行分道；南溪便桥（z≈57）按普通路点跟随，不能被 C 桥的局部 z 归一拉离桥面
        const onMainDeckNow = onBridgeNow && unit.pos.z > -26 && unit.pos.z < 6 && unit.pos.x > -30 && unit.pos.x < 30;
        const wpOnMainDeck = wp.deck === true && wp.z > -22 && wp.z < 4 && wp.x > -30 && wp.x < 30;
        const bridgeTransit = MAP.id === 'ridge' && !underBridgeNow && (onMainDeckNow || wpOnMainDeck);
        if (bridgeTransit) {
          const headingX = wp.x - unit.pos.x;
          const dirX = Math.abs(headingX) > 0.8 ? Math.sign(headingX) : (squad?.team === 0 ? 1 : -1);
          if (onMainDeckNow) {
            // WOBBLE-007 修复：右行分道必须相对 C 主桥真实中线（z=-10+0.11x），
            // 旧公式把车道写成绝对 z≈±1.8，会把从东侧上桥的 AI 钉死在 (22,-3) 桥肩。
            const midZ = -10 + 0.11 * clamp(unit.pos.x, -17, 18);
            goalX = wp.x;
            goalZ = midZ + dirX * 1.8;
          } else {
            // 还没上桥：直接朝桥面节点走，先上桥再分道
            goalX = wp.x;
            goalZ = wp.z;
          }
          wantMove = true;
          speed = AI_RUN_SPEED * 0.95;
        } else {
          // 开阔地楔形展开、窄口/沟道收成纵队，通过窄口后自动恢复展开；后组拖后半步。
          const spread = MAP.formationSpread?.(unit.pos.x, unit.pos.z) ?? 1;
          const prev = ai.path[Math.max(0, ai.pathIdx - 1)];
          let ox = 0;
          let oz = 0;
          const off = (ai.role === 'rear' ? 1.75 : 1.2) * (0.38 + 0.62 * spread);
          // 接近当前路点 4.2m 内逐渐收拢队形偏移，避免带偏移的停靠点在路点半径外形成“永远差 0.3m 不动”的死锁/贴墙。
          const distWp = Math.hypot(wp.x - unit.pos.x, wp.z - unit.pos.z);
          const offScale = clamp((distWp - 1.6) / 2.6, 0, 1);
          if (ai.path.length > 1 && prev !== wp) {
            const sx = wp.x - prev.x;
            const sz = wp.z - prev.z;
            const sl = Math.hypot(sx, sz) || 1;
            const sign = ai.slot % 2 === 0 ? -1 : 1;
            ox = (-sz / sl) * sign * off * offScale;
            oz = (sx / sl) * sign * off * offScale;
            const trail = (ai.role === 'rear' ? -1.25 * spread : (ai.slot >= 2 ? -0.55 * spread : 0)) * offScale;
            ox += (sx / sl) * trail;
            oz += (sz / sl) * trail;
          }
          goalX = wp.x + ox;
          goalZ = wp.z + oz;
          if (world.isBlocked(goalX, goalZ, 0.35, layerSurfaceY(world, goalX, goalZ, unit.pos.y)) || !MAP.inBounds(goalX, goalZ, 0.8)) {
            goalX = wp.x;
            goalZ = wp.z;
          }
          const gd = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z);
          wantMove = rearOverwatch ? gd > 1.2 && distP > CAPTURE_RADIUS + 5.6 : gd > 1.1;
          if (rearOverwatch) wantMove = false;
          // 赶路/回援/包抄/援队冲刺时小跑，靠近据点再放慢
          speed = squad?.task === 'reinforce' || squad?.task === 'flank' || rushing || distP > 13 ? AI_RUN_SPEED : AI_WALK_SPEED;
          // 先遣观察窗口：停在接触线/C 圈外观察、依托掩体或压制，不独自送进圈；等援队到位或 6.5s 上限后一起压上（桥面不许停）
          if (holding && !rearOverwatch && !onBridgeNow && distP < 48) wantMove = false;
        }
      }
    }
  }

  if (ai.mode === 'capture') {
    if (!sameLevel || distP > CAPTURE_RADIUS + 1.6) {
      // 被挤下桥 / 被炸出圈 → 回到行进状态
      ai.mode = 'advance';
      ai.repathTimer = 0;
    } else if (ai.wandering) {
      goalX = ai.wanderX;
      goalZ = ai.wanderZ;
      const wd = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z);
      if (wd < 0.9) {
        ai.wandering = false;
        ai.wanderWait = randRange(0.4, 1.7);
      } else {
        wantMove = true;
        speed = AI_WALK_SPEED * 0.85;
      }
    } else {
      ai.wanderWait -= dt;
      if (ai.wanderWait <= 0) {
        for (let tries = 0; tries < 7; tries++) {
          const a = gameRandom() * Math.PI * 2;
          const r = Math.sqrt(gameRandom()) * 6.0;
          const cx = tp2.x + Math.cos(a) * r;
          const cz = tp2.z + Math.sin(a) * r;
          if (Math.abs(world.ground(cx, cz) - tp2.y) < 0.9 && !world.isBlocked(cx, cz, 0.6, tp2.y)) {
            ai.wanderX = cx;
            ai.wanderZ = cz;
            ai.wandering = true;
            break;
          }
        }
        if (!ai.wandering) ai.wanderWait = 0.5;
      }
    }
  }

  let moveDirX = 0;
  let moveDirZ = 0;
  let peekingNow = false;
  // 3.5) 掩体状态移动：跑向掩体点 → 躲藏 → 打一梭 → 缩回（残血时多躲一会回血）
  //      高掩体：横向侧移到墙角探头；低掩体：蹲藏（unit.crouched=true），到点原地起身对射
  if (ai.mode === 'cover' && threat) {
    const th = threat;
    const cp = world.coverPoints[ai.coverIdx];
    const low = cp.stance === 0;
    const dx0 = cp.x - unit.pos.x;
    const dz0 = cp.z - unit.pos.z;
    const dCover = Math.hypot(dx0, dz0);
    if (ai.peekT > 0) {
      ai.peekT -= dt;
      if (ai.suppressT > 0) ai.peekT = Math.min(ai.peekT, 0.12);
      peekingNow = true;
      if (low) {
        // 低掩体：原地起身（蹲伏解除）露头射击
        unit.crouched = false;
        wantMove = false;
      } else {
        const dpx = ai.peekX - unit.pos.x;
        const dpz = ai.peekZ - unit.pos.z;
        const dp = Math.hypot(dpx, dpz);
        if (dp > 0.22) {
          moveDirX = dpx / dp;
          moveDirZ = dpz / dp;
          wantMove = true;
          speed = AI_WALK_SPEED * 1.02;
        } else wantMove = false;
      }
      if (ai.peekT <= 0) {
        // 缩回掩体：残血/被压制时躲久一点靠回血（AI 4.5s 后 7HP/s）
        ai.coverHold = unit.health < 55 || ai.suppressT > 0 ? randRange(1.2, 2.3) : randRange(0.55, 1.25);
        if (low && ai.coverChecked && !ai.coverHeadSafe) ai.coverHold = Math.min(ai.coverHold, 0.3);
        if (ai.suppressT > 0) ai.peekSide = -ai.peekSide;
      }
    } else if (dCover > 0.55) {
      unit.crouched = false;
      ai.coverApproachT += dt;
      if (ai.coverApproachT > 3.8) {
        // 2.2s 还没跑到掩体点（被挡 / 被同伴挤开）→ 放弃这块掩体继续推进，避免卡死在半路
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.coverLow = false;
        ai.coverChecked = false;
        ai.coverApproachT = 0;
        ai.coverSearchT = randRange(0.6, 1.2);
        ctx.stats.coverFails = (ctx.stats.coverFails ?? 0) + 1;
      } else {
        moveDirX = dx0 / dCover;
        moveDirZ = dz0 / dCover;
        wantMove = true;
        speed = dCover > 2.5 ? AI_RUN_SPEED : AI_WALK_SPEED;
      }
    } else {
      wantMove = false;
      ai.coverApproachT = 0;
      // R2.1：到达后复核（首次到达 + 每 0.5s 按实际位置/对手姿态更新），头部暴露矮挡明确降级，不报安全蹲藏
      ai.coverRecheckT -= dt;
      let arrivedShield: ReturnType<typeof recheckCoverAt> | null = null;
      if (!ai.coverChecked || ai.coverRecheckT <= 0) {
        arrivedShield = recheckCoverAt(unit, th, ctx);
      }
      if (low && arrivedShield) {
        if (!arrivedShield.headSafe && !arrivedShield.bodyCovered) {
          // 到达后连身体都没遮住 → 放弃这块矮挡
          releaseCoverClaim(unit, ctx);
          ai.mode = 'advance';
          ai.coverIdx = -1;
          ai.coverLow = false;
          ai.coverApproachT = 0;
          ai.coverChecked = false;
          ai.coverSearchT = randRange(0.8, 1.4);
          ctx.stats.coverFails = (ctx.stats.coverFails ?? 0) + 1;
        } else if (!arrivedShield.headSafe) {
          // 仅身体部分遮挡：可作次选，但缩短蹲藏时间并标记 coverHeadSafe=false
          ai.coverHold = Math.min(ai.coverHold, 0.3);
        }
      } else if (!low && arrivedShield && !arrivedShield.headSafe) {
        // 高掩体到达后按真实敌人位置复核发现站姿头/胸露空 → 不继续占着假高掩体
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.coverLow = false;
        ai.coverApproachT = 0;
        ai.coverChecked = false;
        ai.coverSearchT = randRange(0.8, 1.4);
        ctx.stats.coverFails = (ctx.stats.coverFails ?? 0) + 1;
      }
      if (ai.mode === 'cover') {
        unit.crouched = low;
        ai.coverHold -= dt;
        // 被玩家火力压住窗口：不再原地反复同侧探头，标记该掩体并下一拍换角度/换掩体。
        if (ai.suppressT > 0 && ai.avoidCoverT <= 0) {
          ai.avoidCoverIdx = ai.coverIdx;
          ai.avoidCoverT = 2.8;
          ai.peekSide = -ai.peekSide;
          ai.coverHold = Math.max(ai.coverHold, low ? 0.85 : 0.55);
        }
        if (ai.coverHold <= 0 && ai.avoidCoverT > 0 && ai.avoidCoverIdx === ai.coverIdx) {
          releaseCoverClaim(unit, ctx);
          ai.mode = 'advance';
          ai.coverIdx = -1;
          ai.coverLow = false;
          ai.coverApproachT = 0;
          ai.coverChecked = false;
          ai.coverSearchT = 0;
          ai.peekT = 0;
          ctx.stats.coverRepositions = (ctx.stats.coverRepositions ?? 0) + 1;
        }
      // 离 C 仍 30m 以上：前组不能一直蹲在远掩体里隔桥对枪；每轮蹲藏后起身向前推进一段，后组留守射界
      if (ai.mode === 'cover' && squadCanPushC && assaultElement && distP > 30 && distP < 75 && ai.peekT <= 0 && ai.coverHold <= 0) {
        const oldCover = ai.coverIdx;
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.coverLow = false;
        ai.coverApproachT = 0;
        ai.coverChecked = false;
        ai.peekT = 0;
        ai.coverSearchT = Math.max(ai.coverSearchT, 1.8);
        ai.avoidCoverIdx = oldCover;
        ai.avoidCoverT = 1.5;
      }
      if (ai.mode === 'cover' && ai.coverHold <= 0) {
        if (low) {
          // 低掩体：蹲到时间后原地起身对射（无需找侧移点）
          unit.crouched = false;
          ai.peekX = cp.x;
          ai.peekZ = cp.z;
          ai.peekT = randRange(0.85, 1.45);
          ai.coverLostT = 0;
          ctx.stats.peeks++;
        } else {
          // 高掩体：绕掩体边缘探头，先试上次那侧，再试另一侧
          let spot: { x: number; z: number } | null = null;
          for (const sd of [ai.peekSide, -ai.peekSide]) {
            spot = findPeekSpot(cp, th, world, sd);
            if (spot) {
              ai.peekSide = sd;
              break;
            }
          }
          if (spot) {
            ai.peekX = spot.x;
            ai.peekZ = spot.z;
            ai.peekT = randRange(0.85, 1.45);
            ai.coverLostT = 0;
            ctx.stats.peeks++;
          } else {
            // 两侧都探不出去（大掩体/被绕侧）→ 放弃该掩体，2s 内不再立刻重进
            releaseCoverClaim(unit, ctx);
            ai.mode = 'advance';
            ai.coverIdx = -1;
            ai.coverLow = false;
            ai.coverApproachT = 0;
            ai.coverSearchT = randRange(1.4, 2.2);
            ctx.stats.coverFails = (ctx.stats.coverFails ?? 0) + 1;
          }
        }
      }
      }
    }
    // 丢失视野太久且没有警觉目标 → 放弃掩体继续推进
    if (ai.mode === 'cover' && !hasEnemy && !peekingNow && ai.peekT <= 0) {
      ai.coverLostT += dt;
      if (ai.coverLostT > 2.2 && ai.alertT <= 0) {
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.coverLow = false;
        ai.coverApproachT = 0;
      }
    } else if (hasEnemy || ai.suppressT > 0) ai.coverLostT = 0;
  }
  if (ai.mode !== 'cover') unit.crouched = false;
  if (wantMove && ai.mode !== 'cover') {
    const gx = goalX - unit.pos.x;
    const gz = goalZ - unit.pos.z;
    const gl = Math.hypot(gx, gz) || 1;
    moveDirX = gx / gl;
    moveDirZ = gz / gl;
  }

  // 4) WOBBLE-004 分层交火移动（不在掩体状态时）：
  //    近战 <8m 保留冲击；远距离前组停步依托掩体短点射，后组一人交替前出/拉侧角、另一人保持射界；
  //    近失弹/被压制时停止直线推进，侧后规避或进掩体；丢失视野只短暂压制最后目击点，不追进墙后。
  let inCombatClose = false;
  if (ai.mode !== 'cover' && hasVisible && enemy) {
    const edx = enemy.pos.x - unit.pos.x;
    const edz = enemy.pos.z - unit.pos.z;
    const ed = Math.hypot(edx, edz) || 1;
    const towX = edx / ed;
    const towZ = edz / ed;
    inCombatClose = true;
    if (ai.strafeTimer <= 0) {
      ai.strafeTimer = randRange(0.8, 1.8);
      ai.strafeDir = gameRandom() < 0.5 ? -1 : 1;
    }
    const px = -towZ * ai.strafeDir;
    const pz = towX * ai.strafeDir;
    if (ed < 8) {
      // 近战冲击：贴近夺旗/打断占点，仍保留一点横移避免直线送枪。
      moveDirX = towX * 0.72 + px * 0.42;
      moveDirZ = towZ * 0.72 + pz * 0.42;
      const dl = Math.hypot(moveDirX, moveDirZ) || 1;
      moveDirX /= dl;
      moveDirZ /= dl;
      wantMove = true;
      speed = AI_RUN_SPEED * 0.86;
      if (ai.mode === 'capture') {
        const cdx = tp2.x - unit.pos.x;
        const cdz = tp2.z - unit.pos.z;
        const cd = Math.hypot(cdx, cdz) || 1;
        if (cd > 5.6) { moveDirX = moveDirX * 0.3 + (cdx / cd) * 0.82; moveDirZ = moveDirZ * 0.3 + (cdz / cd) * 0.82; }
      }
    } else {
      const isRear = ai.role === 'rear' || ai.slot >= 2;
      const isFlankApproach = !!squad && (squad.approachKind === 'high' || squad.approachKind === 'low' || squad.approachKind === 'flank');
      const supportRush = !!squad && squad.supportRushUntil > ctx.time;
      const boundEv = ai.boundEventId >= 0 ? boundEventsById.get(ai.boundEventId) : null;
      const boundActive = !!(boundEv && boundEv.result === 'active');
      // 侧翼接近到 30m 内后只给一次 2.2s 短冲（不是无限冲锋）；vanguard 正面路线不短冲
      if (squad && !isRear && isFlankApproach && !squad.flankRushDone && ed > 11 && distP > CAPTURE_RADIUS + 2 && distP < 30 && ai.mode !== 'capture') {
        squad.flankRushDone = true;
        squad.flankRushUntil = ctx.time + 2.2;
        ctx.stats.flankRushes = (ctx.stats.flankRushes ?? 0) + 1;
        ctx.flankRushLog?.push({
          t: Math.round(ctx.time * 10) / 10, team, squadId: squad.id, unitId: unit.id, approachKey: squad.approachKey,
          x: Math.round(unit.pos.x * 10) / 10, z: Math.round(unit.pos.z * 10) / 10,
          distToPoint: Math.round(distP * 10) / 10, enemyDist: Math.round(ed * 10) / 10,
        });
      }
      const flankRush = !!squad && squad.flankRushUntil > ctx.time;
      const holdClear = !squad || squad.supportHoldUntil <= ctx.time;
      const capturePushZone = ai.mode !== 'capture' && distP > CAPTURE_RADIUS - 3.0 && distP < 32;
      const nearSupportPush = !!squad && holdClear && capturePushZone && hasNearbySquadSupport(squad, ctx);
      const holdFire = ai.boundRole === 'suppress' && boundActive;
      if (ai.boundRole === 'move' && boundActive) {
        // 移动组由下方交替掩护事件覆盖统一按 boundX/Z 移动，不做随机横移
      } else if (holdFire) {
        if (ai.mode !== 'capture') { wantMove = false; moveDirX = 0; moveDirZ = 0; ctx.stats.combatHolds = (ctx.stats.combatHolds ?? 0) + 1; }
      } else if (assaultElement && holdClear && (flankRush || nearSupportPush || (supportRush && capturePushZone))) {
        const rgx = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z) > 0.6 ? goalX : tp2.x;
        const rgz = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z) > 0.6 ? goalZ : tp2.z;
        const rx = rgx - unit.pos.x, rz = rgz - unit.pos.z;
        const rl = Math.hypot(rx, rz) || 1;
        moveDirX = rx / rl;
        moveDirZ = rz / rl;
        wantMove = true;
        speed = AI_RUN_SPEED * 0.86;
      } else if (assaultElement && holdClear && distP > 30 && ai.mode !== 'capture') {
        // 远距离接敌（如桥东 40~55m 隔桥对射）不再让前组停在原地对枪：前组沿路线继续接近，后组留掩体射界
        const rgx = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z) > 0.6 ? goalX : tp2.x;
        const rgz = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z) > 0.6 ? goalZ : tp2.z;
        const rx = rgx - unit.pos.x, rz = rgz - unit.pos.z;
        const rl = Math.hypot(rx, rz) || 1;
        moveDirX = rx / rl;
        moveDirZ = rz / rl;
        wantMove = true;
        speed = AI_RUN_SPEED * 0.88;
      } else if (isRear && squad && squad.task !== 'guard') {
        // 后组原地保持射界/短点射；交替掩护交给小队事件（不再单人随机 bound 冒充协同）
        moveDirX = px * 0.35;
        moveDirZ = pz * 0.35;
        wantMove = false;
        ctx.stats.combatHolds = (ctx.stats.combatHolds ?? 0) + 1;
      } else {
        // 前组：已进掩体的继续探头短点射；没找到掩体的也停步对射，不再远距离集体直跑。
        moveDirX = px * 0.42;
        moveDirZ = pz * 0.42;
        wantMove = false;
        ctx.stats.combatPins = (ctx.stats.combatPins ?? 0) + 1;
      }
      if (ai.mode === 'capture') {
        // 圈内保持小幅横移，但不出圈。
        wantMove = true;
        moveDirX = px * 0.55;
        moveDirZ = pz * 0.55;
        speed = AI_WALK_SPEED * 0.68;
        const cdx = tp2.x - unit.pos.x;
        const cdz = tp2.z - unit.pos.z;
        const cd = Math.hypot(cdx, cdz) || 1;
        if (cd > 5.6) {
          moveDirX = moveDirX * 0.25 + (cdx / cd) * 0.85;
          moveDirZ = moveDirZ * 0.25 + (cdz / cd) * 0.85;
        }
      }
    }
  } else if (ai.mode !== 'cover' && !hasVisible && threat) {
    // 看不到射手但遭近失弹/队友倒下触发压制：不向前盲冲，侧后小步规避等待短暂压制。
    inCombatClose = true;
    const dx = threat.x - unit.pos.x;
    const dz = threat.z - unit.pos.z;
    const dl = Math.hypot(dx, dz) || 1;
    const px = -dz / dl * ai.strafeDir;
    const pz = dx / dl * ai.strafeDir;
    if (ai.suppressT > 0 && ai.mode !== 'capture') {
      moveDirX = px * 0.7 - (dx / dl) * 0.28;
      moveDirZ = pz * 0.7 - (dz / dl) * 0.28;
      const l = Math.hypot(moveDirX, moveDirZ) || 1;
      moveDirX /= l;
      moveDirZ /= l;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.72;
    } else if (ai.mode === 'capture') {
      moveDirX = px * 0.35;
      moveDirZ = pz * 0.35;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.55;
    } else {
      wantMove = false;
    }
  }

  // 4.2) 被实弹打中且没有压制（真被看见过/刚中弹）：谨慎转向近点，不盲目全速追进墙角
  if (enemy && enemy.alive && !ai.visible && ai.alertT > 0 && ai.suppressT <= 0 && ai.mode === 'advance') {
    const adx = enemy.pos.x - unit.pos.x;
    const adz = enemy.pos.z - unit.pos.z;
    const ad = Math.hypot(adx, adz) || 1;
    if (wantMove) {
      moveDirX = moveDirX * 0.55 + (adx / ad) * 0.6;
      moveDirZ = moveDirZ * 0.55 + (adz / ad) * 0.6;
      speed = Math.min(speed, AI_WALK_SPEED * 0.8);
    } else {
      moveDirX = adx / ad;
      moveDirZ = adz / ad;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.55;
    }
  }

  // 4.3) WOBBLE-004A：小队交替掩护事件覆盖 —— 移动组沿既定新射位移动，压制组原地保持射界
  {
    const be = ai.boundEventId >= 0 ? boundEventsById.get(ai.boundEventId) : null;
    if (be && be.result === 'active') {
      if (ai.boundRole === 'move' && ai.mode !== 'cover' && ai.nadeDodgeT <= 0) {
        const bx = ai.boundX - unit.pos.x;
        const bz = ai.boundZ - unit.pos.z;
        const bd = Math.hypot(bx, bz);
        unit.crouched = false;
        if (bd > 0.7) {
          moveDirX = bx / bd;
          moveDirZ = bz / bd;
          wantMove = true;
          speed = AI_RUN_SPEED * 0.95;
        } else {
          moveDirX = 0;
          moveDirZ = 0;
          wantMove = false;
          speed = AI_WALK_SPEED;
        }
      } else if (ai.boundRole === 'suppress' && ai.mode !== 'cover' && ai.nadeDodgeT <= 0) {
        // WOBBLE-005A：压制组只有真正在目标交火距离内/有真实视野或受压时才原地架枪；
        // 远离威胁的同组成员（如还在低沟/山路上的后排）继续推进，不再被 boundRole 远程冻结在出生/二线点。
        const beS = boundEventsById.get(ai.boundEventId);
        const tgtS = beS ? ctx.units[beS.enemyId] : null;
        const dS = tgtS && tgtS.alive ? Math.hypot(unit.pos.x - tgtS.pos.x, unit.pos.z - tgtS.pos.z) : 999;
        if (ai.visible || ai.suppressT > 0 || dS <= 30) {
          wantMove = false;
          moveDirX = 0;
          moveDirZ = 0;
        }
      }
    }
  }

  // 4.4) 躲雷优先：1.5s 内放弃掩体往反方向跑
  if (ai.nadeDodgeT > 0) {
    ai.nadeDodgeT -= dt;
    unit.crouched = false;
    moveDirX = ai.nadeDodgeX;
    moveDirZ = ai.nadeDodgeZ;
    wantMove = true;
    speed = AI_RUN_SPEED;
  }

  // 4.5) 友军分离力：避免排成肉墙 / 扎堆在圈里（蹲藏在低掩体后时不挤开）；桥面只轻微修正，不把同向人流挤向护栏或顶停
  const onBridgeSep = onCBridgeDeck(unit.pos.x, unit.pos.z, unit.pos.y);
  let sepX = 0;
  let sepZ = 0;
  if (!unit.crouched) {
    for (const o of ctx.units) {
      if (o === unit || !o.alive || o.team !== team) continue;
      const dx = unit.pos.x - o.pos.x;
      const dz = unit.pos.z - o.pos.z;
      const d2 = dx * dx + dz * dz;
      if (d2 > AI_SEPARATION_DIST * AI_SEPARATION_DIST || d2 < 1e-6) continue;
      const d = Math.sqrt(d2);
      const k = (AI_SEPARATION_DIST - d) / AI_SEPARATION_DIST;
      sepX += (dx / d) * k;
      sepZ += (dz / d) * k;
    }
  }
  const rawSepLen = Math.hypot(sepX, sepZ);
  const sepLen = rawSepLen * (onBridgeSep ? 0.35 : 1);
  if (sepLen > 0.02) {
    const sx = sepX / rawSepLen;
    const sz = sepZ / rawSepLen;
    const w = Math.min(1, sepLen) * 0.95;
    if (wantMove) {
      if (onBridgeSep) {
        moveDirX = moveDirX * 0.82 + sx * w;
        moveDirZ = moveDirZ * 0.82 + sz * w;
      } else {
        moveDirX = moveDirX * 0.6 + sx * w;
        moveDirZ = moveDirZ * 0.6 + sz * w;
      }
    } else if (sepLen > 0.3 && !onBridgeSep) {
      // 站着扎堆时也会被同伴挤开（桥面除外：桥上只通行，不站桩互挤）
      moveDirX = sx;
      moveDirZ = sz;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.7;
    }
  }

  // 4.55) WOBBLE-005 桥面只通行兜底：任何非占领状态在桥面失去移动意图，立即沿路径/目标继续走，禁止停桥
  if (onCBridgeDeck(unit.pos.x, unit.pos.z, unit.pos.y) && !wantMove && ai.mode !== 'capture') {
    const wpf = ai.path[Math.min(ai.pathIdx, ai.path.length - 1)];
    const gx = wpf?.x ?? tp2.x;
    const gz = wpf?.z ?? tp2.z;
    const dx = gx - unit.pos.x;
    const dz = gz - unit.pos.z;
    const dl = Math.hypot(dx, dz);
    if (dl > 0.2) {
      moveDirX = dx / dl;
      moveDirZ = dz / dl;
      wantMove = true;
      speed = AI_RUN_SPEED * 0.9;
    }
  }

  // 4.6) 头顶沙雕短气泡（受击 / 发现敌人 / 赶路偶发）
  ai.bubbleCooldown -= dt;
  if (unit.bubbleT <= 0) {
    if (unit.startle > 0.85 && ai.bubbleCooldown <= 0 && visualRandom() < 0.5) {
      say(unit, visualRandom() < 0.6 ? '我帽子!' : '哎哟!');
    } else if (ai.bubbleCooldown <= 0 && (!ai.visible || ai.mode === 'advance') && wantMove && visualRandom() < dt * 0.075) {
      const r = visualRandom();
      say(unit, r < 0.4 ? '冲啊!' : r < 0.7 ? '跟上!' : '!');
    }
  }

  // 5) 防卡死（001E）：非交战停滞 1.5s → 记录、屏蔽失败边、小跳绕开并从最近可达节点回路
  ai.stuckTimer += dt;
  if (ai.stuckTimer >= 1.5) {
    const moved = Math.hypot(unit.pos.x - ai.stuckX, unit.pos.z - ai.stuckZ);
    const nonCombatStall = wantMove && moved < 0.5 && !(enemy && enemy.alive && ai.visible);
    if (wantMove && moved < 0.5) {
      ai.wantJump = true;
      ai.avoidSign = gameRandom() < 0.5 ? -1 : 1;
      ai.repathTimer = 0;
      const ang = Math.atan2(moveDirX, moveDirZ) + ai.avoidSign * randRange(0.9, 1.9);
      moveDirX = Math.sin(ang);
      moveDirZ = Math.cos(ang);
      if (nonCombatStall) {
        ai.stallT += 1.5;
        const fromN = MAP.nearestNav(unit.pos.x, unit.pos.z);
        const wpNow = ai.path[Math.min(ai.pathIdx, Math.max(0, ai.path.length - 1))];
        const toN = MAP.nearestNav(wpNow?.x ?? goalX, wpNow?.z ?? goalZ);
        ai.failReason = ai.failReason || `stuck@${Math.round(unit.pos.x)},${Math.round(unit.pos.z)}`;
        if (fromN !== toN) {
          ai.avoidEdges.push(MAP.edgeKey(fromN, toN));
          if (ai.avoidEdges.length > 4) ai.avoidEdges.shift();
          ai.avoidT = 9;
        }
        // 回路：先按屏蔽边重算；仍失败则尝试本小队组内其它入口
        // WOBBLE-008：越野路线卡住 → 从卡点重算越野路线（不走导航图）；失败则退回常规路网
        let p: { x: number; z: number; deck?: boolean }[] = [];
        if (squad && ai.offPath && squad.offroad && squad.tactic !== 'road' && squad.tacticPoint === squad.targetPoint) {
          const cc = squadCentroid(squad, ctx);
          const dFar = Math.hypot(unit.pos.x - cc.x, unit.pos.z - cc.z);
          if (dFar > 18) {
            // 掉队/独自卡住的成员：只给自己重算一小段越野路线（去小队路线前方 18~50m 的路点），绝不重置整队路线
            let tgt: { x: number; z: number } | null = null;
            for (const q of squad.route) {
              const dq = Math.hypot(q.x - cc.x, q.z - cc.z);
              if (dq > 18 && dq < 50) { tgt = q; break; }
            }
            if (!tgt) tgt = squad.route[squad.route.length - 1];
            const sub = tgt ? ridgeOffroadPath(ctx.world, unit.pos.x, unit.pos.z, tgt.x, tgt.z, { avoidRoad: 1.1 }) : null;
            if (sub && sub.length > 1) {
              p = sub.map((q) => ({ ...q }));
              ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team: unit.team, squadId: squad.id, tactic: squad.tactic, side: squad.tacticSide, pointIdx: squad.targetPoint, kind: 'repair', x: Math.round(unit.pos.x), z: Math.round(unit.pos.z), len: 0, n: p.length });
            }
          } else if (assignOffroadRoute(squad, ctx, { x: cc.x, z: cc.z })) {
            // 小队整体受阻：用小队质心做新锚点重算越野路线（成员按最近投影接入，不会往回走）
            p = squad.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck }));
            ctx.offroadLog?.push({ t: Math.round(ctx.time * 10) / 10, team: unit.team, squadId: squad.id, tactic: squad.tactic, side: squad.tacticSide, pointIdx: squad.targetPoint, kind: 'repair', x: Math.round(cc.x), z: Math.round(cc.z), len: 0, n: p.length });
          } else {
            squad.tactic = 'road';
            squad.tacticSide = 0;
            squad.offroad = false;
            ai.offPath = false;
            if (assignSquadRoute(squad, ctx, undefined, { x: unit.pos.x, z: unit.pos.z })) {
              ai.offPath = false;
              p = squad.route.map((q) => ({ x: q.x, z: q.z, deck: q.deck }));
            }
          }
        } else {
          p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoidSet(ai), unit.pos.y);
          if (!p.length && squad) {
            const lane = squad.lane;
            const alts = [...new Set([...laneEntries(ai.targetPoint, lane), ...laneEntries(ai.targetPoint, 0), ...laneEntries(ai.targetPoint, 1), ...laneEntries(ai.targetPoint, 2)])];
            for (const e of alts) {
              if (e === ai.entryNode) continue;
              const q = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, e, avoidSet(ai), unit.pos.y);
              if (q.length) {
                p = q;
                ai.entryNode = e;
                ctx.stats.entrySwitches = (ctx.stats.entrySwitches ?? 0) + 1;
                break;
              }
            }
          }
        }
        if (p.length) {
          ai.path = p;
          ai.pathIdx = ai.offPath ? routeEntryIndex(p, unit.pos.x, unit.pos.z) : pathStartIndex(p, unit.pos.x, unit.pos.z);
          // 在障碍前插入一次 3.5m 横向绕行点（验证可走），避免 1.5s 后又在同一处原地顶墙
          const wp0 = ai.path[ai.pathIdx];
          if (wp0) {
            const bx = wp0.x - unit.pos.x;
            const bz = wp0.z - unit.pos.z;
            const bl = Math.hypot(bx, bz) || 1;
            const ux = bx / bl;
            const uz = bz / bl;
            const sign = ai.avoidSign || (ai.slot % 2 === 0 ? -1 : 1);
            for (const [side, back] of [[sign, 0], [-sign, 0], [sign, 1.2], [-sign, 1.2]] as [number, number][]) {
              const dx2 = -uz * side;
              const dz2 = ux * side;
              const px2 = unit.pos.x + dx2 * 3.4 - ux * back;
              const pz2 = unit.pos.z + dz2 * 3.4 - uz * back;
              if (!MAP.inBounds(px2, pz2, 0.8)) continue;
              if (world.isBlocked(px2, pz2, 0.42, layerSurfaceY(world, px2, pz2, unit.pos.y))) continue;
              ai.path.splice(ai.pathIdx, 0, { x: px2, z: pz2 });
              break;
            }
          }
          ai.repathTimer = 5;
        } else {
          ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1; ((ctx as any).routeFailLog ??= []).push({ t: Math.round(ctx.time * 10) / 10, where: "repath_fail", unit: unit.id, team: unit.team, target: ai.targetPoint, entry: ai.entryNode, lane: squad ? squad.lane : -1, squad: squad ? squad.id : -1, x: Math.round(unit.pos.x), z: Math.round(unit.pos.z) });
          if (squad) squad.lastBlockedT = ctx.time;
        }
        // 连续停滞累计 >= 3s 记入证据日志
        if (ai.stallT >= 3) {
          ctx.stats.stuckEvents = (ctx.stats.stuckEvents ?? 0) + 1;
          ctx.stuckLog?.push({
            t: Math.round(ctx.time * 10) / 10, x: Math.round(unit.pos.x), z: Math.round(unit.pos.z), reason: ai.failReason, team: unit.team, id: unit.id, dur: Math.round(ai.stallT * 10) / 10,
            mode: ai.mode, role: ai.role, sq: squad?.id, target: ai.targetPoint, wpX: Math.round((ai.path[ai.pathIdx]?.x ?? 0) * 10) / 10, wpZ: Math.round((ai.path[ai.pathIdx]?.z ?? 0) * 10) / 10,
          });
          ai.stallT = 0;
          ai.failReason = '';
        }
      }
    } else {
      ai.stallT = 0;
    }
    ai.stuckTimer = 0;
    ai.stuckX = unit.pos.x;
    ai.stuckZ = unit.pos.z;
  }

  // 5.5) 侧翼包抄抵达证据：旧图=南线农舍/C 南侧；断岭=南岸货场/铁路涵洞低地→桥下低沟→C 西南侧
  const flankHere = MAP.id === 'ridge'
    ? (Math.hypot(unit.pos.x + 24, unit.pos.z + 8) < 18 ||
       (unit.pos.z > 40 && unit.pos.x > -30 && unit.pos.x < 78) ||
       (Math.abs(unit.pos.z) < 7 && Math.abs(unit.pos.x) < 18))
    : (unit.pos.z > 35 && Math.abs(unit.pos.x - 2) < 28);
  if (squad && squad.task === 'flank' && !flankArrived.has(squad.id) && flankHere) {
    flankArrived.add(squad.id);
    ctx.stats.southFlankArrivals = (ctx.stats.southFlankArrivals ?? 0) + 1;
    ctx.flankLog?.push({ t: Math.round(ctx.time * 10) / 10, team: unit.team, squadId: squad.id, x: Math.round(unit.pos.x), z: Math.round(unit.pos.z), kind: 'arrival' });
  }

  // 6) 避障转向 + 位移
  if (wantMove) {
    const s = steer(moveDirX, moveDirZ, unit, ctx, ai.avoidSign);
    moveDirX = s.x;
    moveDirZ = s.z;
  }
  const jump = ai.wantJump;
  ai.wantJump = false;
  const wishX = wantMove ? moveDirX : 0;
  const wishZ = wantMove ? moveDirZ : 0;
  // WOBBLE-009：支援兵轻机枪负重，移速 ×0.9
  const clsSpeedK = unit.cls === 'support' ? 0.9 : 1;
  // WOBBLE-013：小队专精 Lv3 急速（玩家小队 AI 移速 ×1.12）
  const res = moveCharacter(unit.pos, unit.vel, wishX, wishZ, speed * clsSpeedK * (unit.boostSpeed ?? 1), jump, dt, 0.42, world, unit.grounded);
  unit.grounded = res.grounded;
  unit.inWater = res.inWater;

  // 7) 朝向：交火看敌人，否则看行进方向
  let targetYaw = unit.yaw;
  let turnRate = 6;
  if (enemy && enemy.alive && ai.visible) {
    targetYaw = Math.atan2(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z);
    turnRate = 8.5;
  } else if (enemy && enemy.alive && ai.alertT > 0) {
    // 被冷枪打中：立刻转身面向攻击者方向
    targetYaw = Math.atan2(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z);
    turnRate = 11;
  } else if (ai.mode === 'cover' && threat) {
    // 躲在掩体后：面朝威胁/最后目击方向（随时准备探头）
    targetYaw = Math.atan2(threat.x - unit.pos.x, threat.z - unit.pos.z);
    turnRate = 9;
  } else if (!hasVisible && threat) {
    targetYaw = Math.atan2(threat.x - unit.pos.x, threat.z - unit.pos.z);
    turnRate = 7;
  } else if (wantMove) {
    targetYaw = Math.atan2(moveDirX, moveDirZ);
    turnRate = 7;
  }
  unit.yaw = angleLerp(unit.yaw, targetYaw, clamp(dt * turnRate, 0, 1));

  // 8) 点射开火：可见目标按距离/姿态短点射；丢失视野后只对最后真实目击点短暂盲射压制（1.8s 后停）。
  // WOBBLE-009：按兵种区分射击节奏——支援兵长连射压枪、侦察兵单发精点（近距离不开火）、医疗兵短点射、突击兵基线。
  const clsFire = unit.cls ?? 'assault';
  if (hasVisible && enemy && ai.nadeThrowT <= 0) {
    if (ai.reaction <= 0) {
      const eDist = Math.hypot(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z);
      if (clsFire === 'scout' && eDist < 10) { ai.burstLeft = 0; }
      else {
      const shotIv = clsFire === 'support' ? 0.095 : clsFire === 'scout' ? 0.62 : clsFire === 'medic' ? 0.1 : 0.12;
      ai.burstCooldown -= dt;
      if (ai.burstLeft <= 0 && ai.burstCooldown <= 0) {
        const inCover = ai.mode === 'cover';
        let minB: number, span: number;
        if (clsFire === 'support') { minB = inCover ? 8 : 9; span = 8; }
        else if (clsFire === 'scout') { minB = 1; span = 2; }
        else if (clsFire === 'medic') { minB = inCover ? 3 : 4; span = 3; }
        else { minB = inCover ? 4 : ai.role === 'front' ? 5 : 6; span = inCover ? 3 : eDist < 18 ? 5 : 4; }
        ai.burstLeft = minB + Math.floor(gameRandom() * span);
        ai.fireTimer = 0;
      }
      if (ai.burstLeft > 0) {
        // 掩体后没在探头/没到达 → 不隔墙开火
        const canShootNow = ai.mode !== 'cover' || peekingNow || ai.coverApproachT > 0;
        ai.fireTimer -= dt;
        let guard = 0;
        while (ai.fireTimer <= 0 && ai.burstLeft > 0 && guard++ < 3) {
          ai.fireTimer += shotIv;
          ai.burstLeft--;
          if (canShootNow) aiFire(unit, enemy, ctx, inCombatClose || wantMove);
          if (ai.burstLeft === 0) {
            if (clsFire === 'support') ai.burstCooldown = eDist < 14 ? randRange(0.26, 0.44) : randRange(0.38, 0.66);
            else if (clsFire === 'scout') ai.burstCooldown = randRange(0.55, 0.9);
            else if (clsFire === 'medic') ai.burstCooldown = eDist < 14 ? randRange(0.26, 0.46) : randRange(0.42, 0.7);
            else ai.burstCooldown = eDist < 14 ? randRange(0.32, 0.55) : randRange(0.48, 0.88);
          }
        }
      }
      }
    }
  } else if (!hasVisible && ai.nadeThrowT <= 0 && ai.lastSeenT > 0 && ctx.time - ai.lastSeenT < 1.8 && ai.reaction <= 0) {
    // 短暂压制最后已知位置：朝最后真实目击点（不是敌人当前真实位置），散布更大，不造成全知锁人。
    if (ai.suppressFireT <= 0 && ai.burstLeft > 0) ai.burstLeft = 0;
    ai.burstCooldown -= dt;
    if (ai.burstLeft <= 0 && ai.burstCooldown <= 0 && ai.suppressFireT <= 0) {
      ai.burstLeft = clsFire === 'support' ? 6 + Math.floor(gameRandom() * 5) : clsFire === 'scout' ? 1 + Math.floor(gameRandom() * 2) : 3 + Math.floor(gameRandom() * 3);
      ai.fireTimer = 0;
      ai.suppressFireT = clsFire === 'support' ? 1.3 : 0.85;
      ctx.stats.blindSuppressions = (ctx.stats.blindSuppressions ?? 0) + 1;
    }
    if (ai.suppressFireT > 0 && ai.burstLeft > 0) {
      const canShootNow = ai.mode !== 'cover' || peekingNow;
      const blindIv = clsFire === 'support' ? 0.1 : clsFire === 'scout' ? 0.5 : 0.13;
      ai.fireTimer -= dt;
      let guard = 0;
      while (ai.fireTimer <= 0 && ai.burstLeft > 0 && guard++ < 3) {
        ai.fireTimer += blindIv;
        ai.burstLeft--;
        if (canShootNow) {
          aiFirePoint(unit, ai.lastSeenX, ai.lastSeenY, ai.lastSeenZ, ctx, false, 0.065);
          ctx.stats.suppressShots = (ctx.stats.suppressShots ?? 0) + 1;
        }
        if (ai.burstLeft === 0) ai.burstCooldown = clsFire === 'support' ? randRange(0.35, 0.6) : randRange(0.55, 0.9);
      }
    }
  } else {
    ai.burstLeft = 0;
  }
}
