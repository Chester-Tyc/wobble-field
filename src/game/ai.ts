import * as THREE from 'three';
import {
  AI_RUN_SPEED,
  AI_SEPARATION_DIST,
  AI_VIEW_DIST,
  AI_VERT_DIST,
  AI_WALK_SPEED,
  BLUE,
  CAPTURE_RADIUS,
  type Team,
} from './config';
import { angleLerp, clamp, randRange } from './math';
import { moveCharacter } from './physics';
import { MAP } from './mapRuntime';
import { BODY_REF, canStandFireAt, evaluateCoverAt, evaluateHighShield, evaluateLowShield, shieldForStance } from './cover';
import type { AIContext, AIState, Squad, SquadTask, Unit } from './types';

const _eye = new THREE.Vector3();
const _tgt = new THREE.Vector3();
const _base = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _dir = new THREE.Vector3();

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
    stallT: 0,
    failReason: '',
    guardX: 0,
    guardZ: 0,
  };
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
  enemy: Unit,
  world: AIContext['world'],
  side: number,
): { x: number; z: number } | null {
  for (let off = 0.75; off <= 2.15; off += 0.45) {
    const qx = cp.x - cp.nz * side * off;
    const qz = cp.z + cp.nx * side * off;
    if (!MAP.inBounds(qx, qz, 1.0)) continue;
    const qy = world.ground(qx, qz);
    if (Math.abs(qy - cp.y) > 0.85) continue;
    if (world.isBlocked(qx, qz, 0.4, qy)) continue;
    // R2.1：探头位也按真实落脚地形与对手实际姿态评估；必须站起能打到对手胸口/头部（统一站姿枪口 1.58）
    if (canStandFireAt(world, { x: qx, z: qz, footY: qy }, { x: enemy.pos.x, z: enemy.pos.z, footY: enemy.pos.y, crouched: enemy.crouched })) {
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
function recheckCoverAt(unit: Unit, enemy: Unit, ctx: AIContext): ReturnType<typeof shieldForStance> & { bodyCovered: boolean; ev: ReturnType<typeof evaluateCoverAt> } {
  const ai = unit.ai!;
  const cp = ctx.world.coverPoints[ai.coverIdx];
  const ev = evaluateCoverAt(ctx.world, { x: unit.pos.x, z: unit.pos.z, footY: unit.pos.y }, { x: enemy.pos.x, z: enemy.pos.z, footY: enemy.pos.y, crouched: enemy.crouched });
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
        enemyX: enemy.pos.x, enemyZ: enemy.pos.z, enemyFootY: enemy.pos.y, enemyCrouched: enemy.crouched,
        dist: Math.hypot(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z),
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

/** 从世界掩体点里为 AI 挑一个“背对敌人、按真实射线确实有保护”的掩体点（返回 coverPoints 索引，-1 = 没有）。 */
function findCoverFor(unit: Unit, enemy: Unit, ctx: AIContext, maxDist: number): number {
  const cps = ctx.world.coverPoints;
  const world = ctx.world;
  let best = -1;
  let bestScore = Infinity;
  const eCx = enemy.pos.x;
  const eCz = enemy.pos.z;
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    const dx = cp.x - unit.pos.x;
    const dz = cp.z - unit.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > maxDist || d < 0.8) continue;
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
      const ev = evaluateLowShield(world, { x: cp.x, z: cp.z, footY: cp.y }, { x: eCx, z: eCz, footY: enemy.pos.y, crouched: enemy.crouched });
      // 低掩体：必须站起能反击，并且头部安全或至少身体被部分遮挡；头部暴露的只作次选
      if (!ev.canCounter) continue;
      if (ev.lowVerdict === 'crouch-safe') {
        lowPartial = false;
      } else if (ev.lowVerdict === 'partial-body') {
        lowPartial = true;
      } else continue;
    } else {
      // 高掩体：站立头胸被真实敌方枪线挡住（侧探位在奔跑/探头时再按共享枪口参照验证）
      const ev = evaluateHighShield(world, { x: cp.x, z: cp.z, footY: cp.y }, { x: eCx, z: eCz, footY: enemy.pos.y, crouched: enemy.crouched });
      if (!ev.standSafe) continue;
    }
    // 近、正对敌人优先；安全低掩体小幅加分，部分遮挡低掩体作为次选（明显加罚），避免把露头矮挡当安全蹲藏
    const lowPenalty = cp.stance === 0 ? (lowPartial ? 3.0 : 0.6) : 0;
    const score = d - facing * 2.2 + lowPenalty + Math.random() * 3.5;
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
  ai.bubbleCooldown = randRange(4.5, 8.5);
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

/** 为小队选路线：固定入口组（北/中/南），入口不可达就换可达入口；全部失败返回 false */
function assignSquadRoute(squad: Squad, ctx: AIContext, laneOverride?: 0 | 1 | 2, anchorOverride?: { x: number; z: number }): boolean {
  const lane = laneOverride ?? squad.lane;
  const anchor = anchorOverride ?? squadCentroid(squad, ctx);
  const point = squad.targetPoint;
  const groups: number[][] = [];
  groups.push([...laneEntries(point, lane)]);
  for (let l = 0; l < 3; l++) if (l !== lane) groups.push([...laneEntries(point, l)]);
  for (const grp of groups) {
    // 同入口组内按“实际路径总长”选最短可达入口（直线距离会误选绕远路的桥头）
    const cands: { entry: number; route: { x: number; z: number }[]; len: number }[] = [];
    for (const entry of grp) {
      const route = ctx.getPathToPoint(anchor.x, anchor.z, point, entry);
      if (route.length === 0) continue;
      let px = anchor.x, pz = anchor.z, len = 0;
      for (const p of route) { len += Math.hypot(p.x - px, p.z - pz); px = p.x; pz = p.z; }
      cands.push({ entry, route, len });
    }
    if (cands.length > 0) {
      cands.sort((a, b) => a.len - b.len);
      const best = cands[0];
      const entry = best.entry, route = best.route;
      const changedEntry = squad.entryNode !== entry && squad.routeVersion > 0;
      squad.entryNode = entry;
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
  }
  ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1;
  squad.lastBlockedT = ctx.time;
  return false;
}

/** 把小队路线同步给所有成员（开局/换目标/换入口时）；落单/刚重生成员从当前位置合法接入 */
function syncSquadMembers(squad: Squad, ctx: AIContext): void {
  const anchor = { x: squad.anchorX, z: squad.anchorZ };
  for (const id of squad.memberIds) {
    const u = ctx.units[id];
    if (!u || !u.alive || !u.ai) continue;
    const ai = u.ai;
    ai.squadId = squad.id;
    ai.targetPoint = squad.targetPoint;
    ai.entryNode = squad.entryNode;
    ai.routeVersion = squad.routeVersion;
    const away = Math.hypot(u.pos.x - anchor.x, u.pos.z - anchor.z);
    if (away < 9 || squad.task === 'guard') {
      ai.path = squad.task === 'guard' ? [{ x: squad.guardX + (ai.slot % 2 === 0 ? -2.0 : 2.0) * 0, z: squad.guardZ }, { x: squad.guardX, z: squad.guardZ }] : squad.route.map((p) => ({ x: p.x, z: p.z }));
      ai.pathIdx = 0;
    } else {
      const p = ctx.getPathToPoint(u.pos.x, u.pos.z, squad.targetPoint, squad.entryNode, avoidSet(ai));
      if (p.length > 0) { ai.path = p; ai.pathIdx = 0; }
      else { ai.path = squad.route.map((q) => ({ x: q.x, z: q.z })); ai.pathIdx = 0; }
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
  for (let i = 0; i < MAP.points.length; i++) {
    if (i === exclude) continue;
    if (ctx.pointOwner[i] === squad.team) continue;
    if (!ctx.getPathToPoint(c.x, c.z, i, laneEntries(i, squad.lane)[0]).length) continue;
    let crowd = 0;
    for (const o of ctx.squads ?? []) {
      if (o !== squad && o.team === squad.team && o.targetPoint === i && o.task !== 'guard') crowd++;
    }
    const p = MAP.points[i];
    const d = Math.hypot(p.x - c.x, p.z - c.z);
    const laneBias = MAP.id === 'valley' ? (squad.lane === 0 && i === 1 ? -14 : squad.lane === 0 && i === 2 ? 8 : 0) : 0;
    const score = d + crowd * 28 + laneBias;
    if (score < bestScore) { bestScore = score; best = i; }
  }
  if (best < 0) { squad.lastBlockedT = ctx.time; return; }
  squad.targetPoint = best;
  squad.task = 'advance';
  squad.targetSince = ctx.time;
  squad.guardUntil = 0;
  assignSquadRoute(squad, ctx);
}

function setSquadTask(squad: Squad, ctx: AIContext, task: SquadTask, point: number, laneOverride?: 0 | 1 | 2): boolean {
  squad.task = task;
  squad.targetPoint = point;
  squad.targetSince = ctx.time;
  squad.flankCooldown = task === 'flank' ? Math.max(squad.flankCooldown, 18) : squad.flankCooldown;
  if (task === 'guard') {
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
  ms.forEach((m, i) => {
    if (!m.ai) return;
    m.ai.role = i < 2 ? 'front' : 'rear';
  });
  return assignSquadRoute(squad, ctx, laneOverride);
}

/** 初始化两队小队（每 4 名 AI 一组：12v12 每队 3 组 / 24v24 每队 6 组），按 MAP.squadPlan 分配目标与出发延迟 */
export function setupSquads(ctx: AIContext): void {
  ctx.squads = [];
  contestedSince.clear();
  contestedAccum.clear();
  contestedLast.clear();
  flankArrived.clear();
  ctx.stuckLog = [];
  ctx.reinforceLog = [];
  ctx.flankLog = [];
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
      const anchor = isVan ? MAP.vanguardRally[team] : home;
      let targetPoint = 2;
      if (plan.targetHint === 'north') targetPoint = 1;
      else if (plan.targetHint === 'south') targetPoint = Math.min(3, lastPoint - 1);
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
      };
      ctx.squads.push(squad);
      memberIds.forEach((id, slot) => {
        const u = ctx.units[id];
        if (!u || !u.ai) return;
        u.ai.squadId = squad.id;
        u.ai.slot = slot;
        u.ai.role = slot < 2 ? 'front' : 'rear';
        u.ai.targetPoint = squad.targetPoint;
      });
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
    if (ms.length === 0) continue;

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
        // 已经在这个被争夺点附近的守卫/巩固小队不重复派
        if (o.task === 'guard' && o.targetPoint === i) continue;
        const c = squadCentroid(o, ctx);
        const d = Math.hypot(c.x - MAP.points[i].x, c.z - MAP.points[i].z);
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
      chooseNextTarget(sq, ctx, tp);
      continue;
    }
    // 路线丢失/为空 → 重新分配入口（只在失败时切换），不重抽目标
    if (sq.route.length === 0) {
      if (!assignSquadRoute(sq, ctx)) chooseNextTarget(sq, ctx, tp);
    }

    // 3) 南线侧翼包抄：主路受阻（中路小队近 12s 有卡住/路线失败，或 C 被争夺且长期僵持）→ 派一组从南线入口绕后
    if (sq.task === 'advance' || sq.task === 'capture') {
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
}

export function pickTargetPoint(unit: Unit, ctx: AIContext, initial: boolean): void {
  const ai = unit.ai!;
  const sq = ctx.squads?.find((s) => s.id === ai.squadId);
  if (sq) {
    ai.targetPoint = sq.targetPoint;
    ai.entryNode = sq.entryNode;
    ai.path = sq.route.map((p) => ({ x: p.x, z: p.z }));
    ai.pathIdx = 0;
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
    const score = d + crowd * 17 + (initial ? Math.random() * 10 : Math.random() * 22);
    if (score < bestScore) {
      bestScore = score;
      best = i;
    }
  }
  if (best < 0) best = Math.floor(Math.random() * MAP.points.length);
  ai.defendOnly = defendOnly;
  ai.targetPoint = best;
  ai.mode = 'advance';
  ai.wandering = false;
  ai.wanderWait = 0;
  ai.coverIdx = -1;
  ai.peekT = 0;
  // 随机挑一条进场路线（正面 / 侧翼 / 外环绕后），同一据点不再全员走同一条线
  const entries = laneEntries(best, 1);
  ai.entryNode = entries[Math.floor(Math.random() * entries.length)];
  ai.path = ctx.getPathToPoint(unit.pos.x, unit.pos.z, best, ai.entryNode);
  ai.pathIdx = ai.path.length > 1 && Math.hypot(ai.path[0].x - unit.pos.x, ai.path[0].z - unit.pos.z) < 3.2 ? 1 : 0;
  ai.repathTimer = randRange(4.5, 7);
  ai.retargetTimer = randRange(4, 7);
}

export function initAI(unit: Unit, ctx: AIContext): void {
  const ai = unit.ai!;
  ai.enemyId = -1;
  ai.visible = false;
  ai.mode = 'advance';
  ai.senseTimer = Math.random() * 0.3;
  ai.reaction = 0;
  ai.burstLeft = 0;
  ai.burstCooldown = randRange(0.1, 0.5);
  ai.fireTimer = 0;
  ai.strafeDir = Math.random() < 0.5 ? -1 : 1;
  ai.strafeTimer = randRange(0.8, 2);
  ai.wandering = false;
  ai.wanderWait = 0;
  ai.wanderX = unit.pos.x;
  ai.wanderZ = unit.pos.z;
  ai.stuckTimer = 0;
  ai.stuckX = unit.pos.x;
  ai.stuckZ = unit.pos.z;
  ai.wantJump = false;
  ai.avoidSign = Math.random() < 0.5 ? -1 : 1;
  ai.bubbleCooldown = randRange(1.5, 6);
  ai.alertT = 0;
  ai.coverIdx = -1;
  ai.coverSearchT = randRange(0.3, 1.0);
  ai.coverHold = 0;
  ai.peekT = 0;
  ai.peekSide = Math.random() < 0.5 ? -1 : 1;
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
  unit.crouched = false;
  const sq = ctx.squads?.find((s) => s.id === ai.squadId);
  if (sq) {
    ai.slot = Math.max(0, sq.memberIds.indexOf(unit.id));
    ai.role = sq.task === 'guard' ? (ai.slot < 2 ? 'guard' : 'rear') : ai.slot < 2 ? 'front' : 'rear';
    ai.targetPoint = sq.targetPoint;
    ai.entryNode = sq.entryNode;
    ai.routeVersion = sq.routeVersion;
    const p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, sq.targetPoint, sq.entryNode);
    ai.path = p.length ? p : sq.route.map((q) => ({ x: q.x, z: q.z }));
    ai.pathIdx = pathStartIndex(ai.path, unit.pos.x, unit.pos.z);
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
  let best = -1;
  let bestD = AI_VIEW_DIST;
  for (const o of ctx.units) {
    if (!o.alive || o.team === unit.team) continue;
    const dx = o.pos.x - unit.pos.x;
    const dz = o.pos.z - unit.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > bestD) continue;
    // 高低差：放宽到 18m，保证信号铁塔山上下能对射
    if (Math.abs(o.pos.y - unit.pos.y) > AI_VERT_DIST) continue;
    _tgt.set(o.pos.x, o.pos.y + (o.crouched ? CHEST_CROUCH : CHEST_STAND), o.pos.z);
    if (ctx.world.blockedLOS(_eye, _tgt)) continue;
    best = o.id;
    bestD = d;
  }
  // 小队共享“真实可见”的敌情（不给透视）
  if (best >= 0) {
    const sq = ctx.squads?.find((s) => s.id === ai.squadId);
    const eu = ctx.units[best];
    if (sq && eu) {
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
      if (Math.random() < 0.32) say(unit, '!');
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

function aiFire(unit: Unit, target: Unit, ctx: AIContext, moving: boolean): void {
  // R2.1：枪口高度与掩体评价共用 BODY_REF（站立 1.58 / 蹲姿 1.12），瞄准胸口 1.18/0.80
  _eye.set(unit.pos.x, unit.pos.y + BODY_REF.muzzle[unit.crouched ? 'crouch' : 'stand'], unit.pos.z);
  _tgt.set(target.pos.x, target.pos.y + BODY_REF.chest[target.crouched ? 'crouch' : 'stand'], target.pos.z);
  _base.subVectors(_tgt, _eye);
  const dist = _base.length();
  if (dist < 0.2) return;
  _base.multiplyScalar(1 / dist);
  // 描边散布：距离越远 / 移动中越飘（保证 40m+ 远距离对射是“描边”而非激光）；蹲姿架枪更稳
  const spread = Math.max(
    0.02,
    0.038 + (moving ? 0.012 : 0) + (dist > 26 ? 0.01 : 0) + (dist > 40 ? 0.016 : 0) - (unit.crouched ? 0.008 : 0),
  );
  _right.set(0, 1, 0).cross(_base);
  if (_right.lengthSq() < 1e-6) _right.set(1, 0, 0);
  _right.normalize();
  _up.copy(_base).cross(_right).normalize();
  const a = Math.random() * Math.PI * 2;
  const rr = (Math.random() + Math.random()) * 0.5 * spread;
  _dir.copy(_base).addScaledVector(_right, Math.cos(a) * rr).addScaledVector(_up, Math.sin(a) * rr).normalize();
  ctx.aiShoot(unit, _eye, _dir);
  unit.recoil = 1;
  unit.flashTimer = 0.055;
  unit.lastShotTime = ctx.time;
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
    if (d >= 9 && d <= 27 && (eOk.crouched || spotted || hurting || unit.health < 42) && Math.random() < 0.5) {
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
    if (Math.random() < 0.7) say(unit, Math.random() < 0.5 ? '手雷!' : Math.random() < 0.5 ? '吃我一雷!' : '敬礼!');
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
    const base = d > 0.05 ? Math.atan2(dx, dz) : Math.random() * Math.PI * 2;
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
    if (Math.random() < 0.6) say(unit, Math.random() < 0.5 ? '手雷!' : '快跑!');
    break;
  }
}

export function updateAI(unit: Unit, ctx: AIContext, dt: number): void {
  const ai = unit.ai;
  if (!ai || !unit.alive) return;
  const world = ctx.world;
  const team = unit.team;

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
  if (ai.hurtByT > 0) {
    ai.hurtByT -= dt;
    if (ai.hurtByT <= 0) ai.hurtBy = -1;
  }
  const squad = ctx.squads?.find((s) => s.id === ai.squadId) ?? null;

  // 1) 感知最近的可见敌人
  if (ai.senseTimer <= 0) {
    ai.senseTimer = 0.22 + Math.random() * 0.16;
    senseEnemy(unit, ctx, ai);
  }
  const enemy = ai.enemyId >= 0 ? ctx.units[ai.enemyId] : null;
  if (!enemy || !enemy.alive) {
    ai.enemyId = -1;
    ai.visible = false;
  }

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
        const p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoidSet(ai));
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
  const hasEnemy = !!(enemy && enemy.alive && ai.visible);
  if (ai.mode === 'cover') {
    const cp = ai.coverIdx >= 0 ? world.coverPoints[ai.coverIdx] : null;
    if (!cp || !enemy || !enemy.alive) {
      releaseCoverClaim(unit, ctx);
      ai.mode = 'advance';
      ai.coverIdx = -1;
      ai.peekT = 0;
      ai.coverLow = false;
      ai.coverApproachT = 0;
    } else {
      const ed = Math.hypot(enemy.pos.x - cp.x, enemy.pos.z - cp.z) || 1;
      const facing = (cp.nx * (enemy.pos.x - cp.x) + cp.nz * (enemy.pos.z - cp.z)) / ed;
      // 敌人贴脸（<6m）或已绕到掩体侧面 → 掩体作废
      if (ed < 6 || facing > -0.15) {
        releaseCoverClaim(unit, ctx);
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.peekT = 0;
        ai.coverLow = false;
        ai.coverApproachT = 0;
      }
    }
  }
  if (ai.mode !== 'cover' && hasEnemy && ai.coverSearchT <= 0) {
    const lowHp = unit.health < 38;
    // 正在圈内占点时只在近处找掩体（不跑出圈太远）；普通交火 14m 内、残血 20m 内找掩体
    const maxD = ai.mode === 'capture' ? 6.5 : lowHp ? 18 : 11;
    const idx = findCoverFor(unit, enemy!, ctx, maxD);
    if (idx >= 0) {
      ai.mode = 'cover';
      ai.coverIdx = idx;
      ctx.coverClaims[idx] = unit.id; // 占住这块掩体，其他 AI 不会再挤过来
      ai.coverApproachT = 0;
      ai.peekT = 0;
      ai.peekSide = Math.random() < 0.5 ? -1 : 1;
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
      ai.coverSearchT = randRange(0.6, 1.1);
    }
  }

  const tp2 = MAP.points[ai.targetPoint];
  const dxp = tp2.x - unit.pos.x;
  const dzp = tp2.z - unit.pos.z;
  const distP = Math.hypot(dxp, dzp);
  const sameLevel = Math.abs(unit.pos.y - tp2.y) < 2.4;

  // 3) 行进 / 进圈游走
  let goalX = 0;
  let goalZ = 0;
  let wantMove = false;
  let speed = AI_WALK_SPEED;

  if (ai.mode === 'advance') {
    const waitingStart = !!(squad && ctx.time < squad.startDelay && Math.hypot(unit.pos.x - squad.anchorX, unit.pos.z - squad.anchorZ) < 12);
    const guarding = ai.role === 'guard' && squad?.task === 'guard';
    const rearOverwatch = ai.role === 'rear' && !!squad && squad.task !== 'guard' && distP < CAPTURE_RADIUS + 4.2;
    if (waitingStart) {
      // 后续队仍在基地待命 1.4~2.6s 再出发（先锋 0s），避免开局全队同一拍子涌出
      wantMove = false;
      if (enemy && enemy.alive && ai.visible) { /* 基地被袭则正常交火 */ }
    } else if (guarding) {
      // 守来路：走到旗圈外的来路站位，不跟进攻队挤旗杆
      const gw = ai.path[Math.min(ai.pathIdx, ai.path.length - 1)] ?? { x: ai.guardX, z: ai.guardZ };
      const gd = Math.hypot(gw.x - unit.pos.x, gw.z - unit.pos.z);
      if (gd > 1.1) { goalX = gw.x; goalZ = gw.z; wantMove = true; speed = AI_RUN_SPEED; }
      else wantMove = false;
    } else if (distP < CAPTURE_RADIUS - 2.4 && sameLevel && !rearOverwatch) {
      ai.mode = 'capture';
      ai.wandering = false;
      ai.wanderWait = randRange(0.1, 0.9);
    } else {
      let needRoute = ai.path.length === 0;
      // 001E：不再每 3~4 秒周期性重算路径（会从最近节点折返导致原地大幅度折返振荡）；
      // 只有无路径/卡住（repathTimer 被置 0）/换目标换入口时才重算。
      if (ai.repathTimer <= 0) ai.repathTimer = 4;
      if (needRoute && !(squad && ai.role === 'rear' && distP < CAPTURE_RADIUS + 6)) {
        const avoid = avoidSet(ai);
        let p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoid);
        if (!p.length) {
          // 当前入口不可达 → 只换本小队入口组里其它可达入口（仍属同一路线分组）
          const lane = squad?.lane ?? 1;
          const alts = [...new Set([...laneEntries(ai.targetPoint, lane), ...laneEntries(ai.targetPoint, 0), ...laneEntries(ai.targetPoint, 1), ...laneEntries(ai.targetPoint, 2)])];
          for (const e of alts) {
            if (e === ai.entryNode) continue;
            const q = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, e, avoid);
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
            ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1;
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
        // 小队成员错开：交替横向偏移 1.1~2.2m（被墙/障碍挡住时回退到路点中心）
        const prev = ai.path[Math.max(0, ai.pathIdx - 1)];
        let ox = 0;
        let oz = 0;
        const off = ai.role === 'rear' ? 1.7 : 1.15;
        if (ai.path.length > 1 && prev !== wp) {
          const sx = wp.x - prev.x;
          const sz = wp.z - prev.z;
          const sl = Math.hypot(sx, sz) || 1;
          const sign = ai.slot % 2 === 0 ? -1 : 1;
          ox = (-sz / sl) * sign * off;
          oz = (sx / sl) * sign * off;
        }
        goalX = wp.x + ox;
        goalZ = wp.z + oz;
        if (world.isBlocked(goalX, goalZ, 0.35, world.ground(goalX, goalZ)) || !MAP.inBounds(goalX, goalZ, 0.8)) {
          goalX = wp.x;
          goalZ = wp.z;
        }
        const gd = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z);
        wantMove = rearOverwatch ? gd > 1.2 && distP > CAPTURE_RADIUS + 5.6 : gd > 1.1;
        if (rearOverwatch) wantMove = false;
        // 赶路/回援/包抄时小跑，靠近据点再放慢
        speed = squad?.task === 'reinforce' || squad?.task === 'flank' || distP > 13 ? AI_RUN_SPEED : AI_WALK_SPEED;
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
          const a = Math.random() * Math.PI * 2;
          const r = Math.sqrt(Math.random()) * 6.0;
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
  if (ai.mode === 'cover' && enemy && enemy.alive) {
    const cp = world.coverPoints[ai.coverIdx];
    const low = cp.stance === 0;
    const dx0 = cp.x - unit.pos.x;
    const dz0 = cp.z - unit.pos.z;
    const dCover = Math.hypot(dx0, dz0);
    if (ai.peekT > 0) {
      ai.peekT -= dt;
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
        // 缩回掩体：残血时躲久一点靠回血（AI 4.5s 后 7HP/s）
        ai.coverHold = unit.health < 55 ? randRange(1.2, 2.3) : randRange(0.55, 1.25);
        if (low && ai.coverChecked && !ai.coverHeadSafe) ai.coverHold = Math.min(ai.coverHold, 0.3);
      }
    } else if (dCover > 0.55) {
      unit.crouched = false;
      ai.coverApproachT += dt;
      if (ai.coverApproachT > 2.2) {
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
        arrivedShield = recheckCoverAt(unit, enemy, ctx);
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
      if (ai.coverHold <= 0) {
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
            spot = findPeekSpot(cp, enemy, world, sd);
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
    } else if (hasEnemy) ai.coverLostT = 0;
  }
  if (ai.mode !== 'cover') unit.crouched = false;
  if (wantMove && ai.mode !== 'cover') {
    const gx = goalX - unit.pos.x;
    const gz = goalZ - unit.pos.z;
    const gl = Math.hypot(gx, gz) || 1;
    moveDirX = gx / gl;
    moveDirZ = gz / gl;
  }

  // 4) 交火移动（不在掩体状态时）：33m 内进入“对枪姿态”——放慢脚步横向侧移 + 微调距离（不再一路狂奔边跑边打）；更远才边冲边打
  let inCombatClose = false;
  if (ai.mode !== 'cover' && enemy && enemy.alive && ai.visible) {
    const edx = enemy.pos.x - unit.pos.x;
    const edz = enemy.pos.z - unit.pos.z;
    const ed = Math.hypot(edx, edz) || 1;
    const towX = edx / ed;
    const towZ = edz / ed;
    if (ed < 33) {
      inCombatClose = true;
      if (ai.strafeTimer <= 0) {
        ai.strafeTimer = randRange(0.8, 1.8);
        ai.strafeDir = Math.random() < 0.5 ? -1 : 1;
      }
      const px = -towZ * ai.strafeDir;
      const pz = towX * ai.strafeDir;
      // 远段（>24m）慢慢压近，中段（13~24m）小幅横移，贴脸（<7m）后撤拉开
      const distAdj = ed > 24 ? 0.55 : ed > 13 ? 0.1 : ed < 7 ? -0.42 : 0.0;
      const strafeW = ed > 24 ? 0.6 : 0.85;
      const holdGround = ai.mode === 'capture' || ed < 11; // 据点圈内 / 贴脸才停下缠斗
      if (holdGround) {
        moveDirX = px * strafeW + towX * distAdj;
        moveDirZ = pz * strafeW + towZ * distAdj;
        wantMove = true;
        speed = AI_WALK_SPEED * (ed > 24 ? 0.95 : 0.82);
      } else if (wantMove) {
        // 推进途中遇敌：不站桩对枪（旧逻辑会在中场隔着 30m 原地侧移永远不进点），保持压向目标据点、只叠一点走位横移
        moveDirX = moveDirX * 0.84 + px * 0.26;
        moveDirZ = moveDirZ * 0.84 + pz * 0.26;
        const dl = Math.hypot(moveDirX, moveDirZ) || 1;
        moveDirX /= dl;
        moveDirZ /= dl;
        speed = Math.max(AI_WALK_SPEED * 0.9, speed * 0.86);
      } else {
        moveDirX = px * strafeW + towX * distAdj;
        moveDirZ = pz * strafeW + towZ * distAdj;
        wantMove = true;
        speed = AI_WALK_SPEED * 0.82;
      }
      if (ai.mode === 'capture') {
        // 别侧移出据点圈
        const cdx = tp2.x - unit.pos.x;
        const cdz = tp2.z - unit.pos.z;
        const cd = Math.hypot(cdx, cdz) || 1;
        if (cd > 5.6) {
          moveDirX = moveDirX * 0.25 + (cdx / cd) * 0.85;
          moveDirZ = moveDirZ * 0.25 + (cdz / cd) * 0.85;
        }
      }
    } else {
      speed = AI_RUN_SPEED;
    }
  }

  // 4.2) 被冷枪打中但暂时看不到人：转向攻击者方向并压近搜索，而不是继续大摇大摆走原路线
  if (enemy && enemy.alive && !ai.visible && ai.alertT > 0 && ai.mode === 'advance') {
    const adx = enemy.pos.x - unit.pos.x;
    const adz = enemy.pos.z - unit.pos.z;
    const ad = Math.hypot(adx, adz) || 1;
    if (wantMove) {
      moveDirX = moveDirX * 0.45 + (adx / ad) * 0.75;
      moveDirZ = moveDirZ * 0.45 + (adz / ad) * 0.75;
      speed = Math.min(speed, AI_WALK_SPEED * 0.92);
    } else {
      moveDirX = adx / ad;
      moveDirZ = adz / ad;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.9;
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

  // 4.5) 友军分离力：避免排成肉墙 / 扎堆在圈里（蹲藏在低掩体后时不挤开）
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
  const sepLen = Math.hypot(sepX, sepZ);
  if (sepLen > 0.02) {
    const sx = sepX / sepLen;
    const sz = sepZ / sepLen;
    const w = Math.min(1, sepLen) * 0.95;
    if (wantMove) {
      moveDirX = moveDirX * 0.6 + sx * w;
      moveDirZ = moveDirZ * 0.6 + sz * w;
    } else if (sepLen > 0.3) {
      // 站着扎堆时也会被同伴挤开
      moveDirX = sx;
      moveDirZ = sz;
      wantMove = true;
      speed = AI_WALK_SPEED * 0.7;
    }
  }

  // 4.6) 头顶沙雕短气泡（受击 / 发现敌人 / 赶路偶发）
  ai.bubbleCooldown -= dt;
  if (unit.bubbleT <= 0) {
    if (unit.startle > 0.85 && ai.bubbleCooldown <= 0 && Math.random() < 0.5) {
      say(unit, Math.random() < 0.6 ? '我帽子!' : '哎哟!');
    } else if (ai.bubbleCooldown <= 0 && (!ai.visible || ai.mode === 'advance') && wantMove && Math.random() < dt * 0.075) {
      const r = Math.random();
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
      ai.avoidSign = Math.random() < 0.5 ? -1 : 1;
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
        let p = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode, avoidSet(ai));
        if (!p.length && squad) {
          const lane = squad.lane;
          const alts = [...new Set([...laneEntries(ai.targetPoint, lane), ...laneEntries(ai.targetPoint, 0), ...laneEntries(ai.targetPoint, 1), ...laneEntries(ai.targetPoint, 2)])];
          for (const e of alts) {
            if (e === ai.entryNode) continue;
            const q = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, e, avoidSet(ai));
            if (q.length) {
              p = q;
              ai.entryNode = e;
              ctx.stats.entrySwitches = (ctx.stats.entrySwitches ?? 0) + 1;
              break;
            }
          }
        }
        if (p.length) {
          ai.path = p;
          ai.pathIdx = pathStartIndex(p, unit.pos.x, unit.pos.z);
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
              if (world.isBlocked(px2, pz2, 0.42, world.ground(px2, pz2))) continue;
              ai.path.splice(ai.pathIdx, 0, { x: px2, z: pz2 });
              break;
            }
          }
          ai.repathTimer = 5;
        } else {
          ctx.stats.routeFails = (ctx.stats.routeFails ?? 0) + 1;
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
  const res = moveCharacter(unit.pos, unit.vel, wishX, wishZ, speed, jump, dt, 0.42, world, unit.grounded);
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
  } else if (ai.mode === 'cover' && enemy && enemy.alive) {
    // 躲在掩体后：面朝敌人方向（随时准备探头）
    targetYaw = Math.atan2(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z);
    turnRate = 9;
  } else if (wantMove) {
    targetYaw = Math.atan2(moveDirX, moveDirZ);
    turnRate = 7;
  }
  unit.yaw = angleLerp(unit.yaw, targetYaw, clamp(dt * turnRate, 0, 1));

  // 8) 点射开火（强化：6~10 发连射、间隔 0.12s，冷却 0.42~0.85s；14m 内更密 0.28~0.52s）
  if (enemy && enemy.alive && ai.visible && ai.nadeThrowT <= 0) {
    if (ai.reaction <= 0) {
      const eDist = Math.hypot(enemy.pos.x - unit.pos.x, enemy.pos.z - unit.pos.z);
      ai.burstCooldown -= dt;
      if (ai.burstLeft <= 0 && ai.burstCooldown <= 0) {
        ai.burstLeft = eDist < 18 ? 7 + Math.floor(Math.random() * 5) : 6 + Math.floor(Math.random() * 4);
        ai.fireTimer = 0;
      }
      if (ai.burstLeft > 0) {
        ai.fireTimer -= dt;
        let guard = 0;
        while (ai.fireTimer <= 0 && ai.burstLeft > 0 && guard++ < 3) {
          ai.fireTimer += 0.12;
          ai.burstLeft--;
          aiFire(unit, enemy, ctx, inCombatClose || wantMove);
          if (ai.burstLeft === 0) ai.burstCooldown = eDist < 14 ? randRange(0.28, 0.52) : randRange(0.42, 0.85);
        }
      }
    }
  } else {
    ai.burstLeft = 0;
  }
}
