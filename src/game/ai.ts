import * as THREE from 'three';
import {
  AI_RUN_SPEED,
  AI_SEPARATION_DIST,
  AI_VIEW_DIST,
  AI_VERT_DIST,
  AI_WALK_SPEED,
  CAPTURE_RADIUS,
  type Team,
} from './config';
import { angleLerp, clamp, randRange } from './math';
import { moveCharacter } from './physics';
import { POINT_ENTRY, POINTS } from './world';
import type { AIContext, AIState, Unit } from './types';

const _eye = new THREE.Vector3();
const _tgt = new THREE.Vector3();
const _base = new THREE.Vector3();
const _right = new THREE.Vector3();
const _up = new THREE.Vector3();
const _dir = new THREE.Vector3();

export function createAIState(): AIState {
  return {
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
  };
}

/** 为掩体点找一侧“绕出掩体边缘能看到敌人”的探头站位：沿掩体面切向逐步外移（0.75 → 2.1m）直到 LOS 通畅 */
function findPeekSpot(
  cp: { x: number; y: number; z: number; nx: number; nz: number },
  enemy: Unit,
  world: AIContext['world'],
  side: number,
): { x: number; z: number } | null {
  const eCy = enemy.pos.y + 1.15;
  for (let off = 0.75; off <= 2.15; off += 0.45) {
    const qx = cp.x - cp.nz * side * off;
    const qz = cp.z + cp.nx * side * off;
    if (Math.hypot(qx, qz) > 126) continue;
    if (Math.abs(world.ground(qx, qz) - cp.y) > 0.85) continue;
    if (world.isBlocked(qx, qz, 0.4, cp.y)) continue;
    _eye.set(qx, cp.y + 1.55, qz);
    _tgt.set(enemy.pos.x, eCy, enemy.pos.z);
    if (!world.blockedLOS(_eye, _tgt)) return { x: qx, z: qz };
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

/** 从世界掩体点里为 AI 挑一个“背对敌人、蹲/站后面看不见敌人”的掩体点（返回 coverPoints 索引，-1 = 没有） */
function findCoverFor(unit: Unit, enemy: Unit, ctx: AIContext, maxDist: number): number {
  const cps = ctx.world.coverPoints;
  const world = ctx.world;
  let best = -1;
  let bestScore = Infinity;
  const eCx = enemy.pos.x;
  const eCz = enemy.pos.z;
  const eCy = enemy.pos.y + 1.15;
  for (let i = 0; i < cps.length; i++) {
    const cp = cps[i];
    const dx = cp.x - unit.pos.x;
    const dz = cp.z - unit.pos.z;
    const d = Math.hypot(dx, dz);
    if (d > maxDist || d < 0.8) continue;
    const tex = eCx - cp.x;
    const tez = eCz - cp.z;
    const tl = Math.hypot(tex, tez) || 1;
    if (tl < 4.5) continue; // 贴脸来不及进掩体
    const facing = (cp.nx * tex + cp.nz * tez) / tl; // 敌人在掩体法向的反侧时 ≈ -1（最正）
    if (facing > -0.3) continue;
    // 站在掩体点必须看不到敌人（被掩体完全挡住）
    _eye.set(cp.x, cp.y + 1.5, cp.z);
    _tgt.set(eCx, eCy, eCz);
    if (!world.blockedLOS(_eye, _tgt)) continue;
    // 离自己近、正对敌人的掩体优先；随机扰动避免所有人抢同一块
    const score = d - facing * 2.2 + Math.random() * 3.5;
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
  for (let i = 0; i < POINTS.length; i++) {
    if (ctx.pointOwner[i] !== team) return false;
  }
  return true;
}

/** 选目标据点：优先“不属于我方”的最近据点，带拥挤惩罚让 AI 散开包抄 */
export function pickTargetPoint(unit: Unit, ctx: AIContext, initial: boolean): void {
  const ai = unit.ai!;
  const team = unit.team;
  const defendOnly = teamOwnsAll(team, ctx);
  let best = -1;
  let bestScore = Infinity;
  for (let i = 0; i < POINTS.length; i++) {
    const p = POINTS[i];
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
  if (best < 0) best = Math.floor(Math.random() * POINTS.length);
  ai.defendOnly = defendOnly;
  ai.targetPoint = best;
  ai.mode = 'advance';
  ai.wandering = false;
  ai.wanderWait = 0;
  ai.coverIdx = -1;
  ai.peekT = 0;
  // 随机挑一条进场路线（正面 / 侧翼 / 外环绕后），同一据点不再全员走同一条线
  const entries = POINT_ENTRY[best] ?? [best];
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
  pickTargetPoint(unit, ctx, true);
}

function senseEnemy(unit: Unit, ctx: AIContext, ai: AIState): void {
  _eye.set(unit.pos.x, unit.pos.y + 1.55, unit.pos.z);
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
    _tgt.set(o.pos.x, o.pos.y + 1.15, o.pos.z);
    if (ctx.world.blockedLOS(_eye, _tgt)) continue;
    best = o.id;
    bestD = d;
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
    if (Math.hypot(px, pz) > 126.5) continue;
    if (world.isBlocked(px, pz, 0.48, unit.pos.y)) continue;
    if (world.ground(px, pz) > unit.pos.y + 1.25) continue;
    return { x: dx, z: dz };
  }
  return { x: moveX, z: moveZ };
}

function aiFire(unit: Unit, target: Unit, ctx: AIContext, moving: boolean): void {
  _eye.set(unit.pos.x, unit.pos.y + 1.58, unit.pos.z);
  _tgt.set(target.pos.x, target.pos.y + 1.18, target.pos.z);
  _base.subVectors(_tgt, _eye);
  const dist = _base.length();
  if (dist < 0.2) return;
  _base.multiplyScalar(1 / dist);
  // 描边散布：距离越远 / 移动中越飘（保证 40m+ 远距离对射是“描边”而非激光）
  const spread = 0.038 + (moving ? 0.012 : 0) + (dist > 26 ? 0.01 : 0) + (dist > 40 ? 0.016 : 0);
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

  // 2) 目标据点维护
  const tpOwner = ctx.pointOwner[ai.targetPoint];
  if (ai.retargetTimer <= 0) {
    ai.retargetTimer = randRange(3.5, 6.5);
    pickTargetPoint(unit, ctx, false);
  } else if (tpOwner === team && !ai.defendOnly && (ai.mode === 'capture' || ai.mode === 'advance')) {
    // 目标已被我方拿下（自己或队友刚占了）→ 立刻换下一个目标
    pickTargetPoint(unit, ctx, false);
  }

  // 2.5) 掩体决策：看见敌人（或血量偏低）时优先找“站后面看不见敌人”的高掩体，跑过去 → 蹲藏 → 横向探头打一梭 → 缩回
  const hasEnemy = !!(enemy && enemy.alive && ai.visible);
  if (ai.mode === 'cover') {
    const cp = ai.coverIdx >= 0 ? world.coverPoints[ai.coverIdx] : null;
    if (!cp || !enemy || !enemy.alive) {
      ai.mode = 'advance';
      ai.coverIdx = -1;
      ai.peekT = 0;
    } else {
      const ed = Math.hypot(enemy.pos.x - cp.x, enemy.pos.z - cp.z) || 1;
      const facing = (cp.nx * (enemy.pos.x - cp.x) + cp.nz * (enemy.pos.z - cp.z)) / ed;
      // 敌人贴脸（<6m）或已绕到掩体侧面 → 掩体作废
      if (ed < 6 || facing > -0.15) {
        ai.mode = 'advance';
        ai.coverIdx = -1;
        ai.peekT = 0;
      }
    }
  }
  if (ai.mode !== 'cover' && hasEnemy && ai.coverSearchT <= 0) {
    const lowHp = unit.health < 38;
    // 正在圈内占点时只在近处找掩体（不跑出圈太远）；普通交火 14m 内、残血 20m 内找掩体
    const maxD = ai.mode === 'capture' ? 6.5 : lowHp ? 20 : 14;
    const idx = findCoverFor(unit, enemy!, ctx, maxD);
    if (idx >= 0) {
      ai.mode = 'cover';
      ai.coverIdx = idx;
      ai.peekT = 0;
      ai.peekSide = Math.random() < 0.5 ? -1 : 1;
      ai.coverHold = randRange(0.3, 0.8);
      ai.coverLostT = 0;
      ai.wandering = false;
      ctx.stats.coverEntries++;
      ai.coverSearchT = randRange(1.8, 2.8);
    } else {
      ai.coverSearchT = randRange(0.6, 1.1);
    }
  }

  const tp2 = POINTS[ai.targetPoint];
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
    if (distP < CAPTURE_RADIUS - 2.4 && sameLevel) {
      ai.mode = 'capture';
      ai.wandering = false;
      ai.wanderWait = randRange(0.1, 0.9);
    } else {
      if (ai.repathTimer <= 0) {
        const entries = POINT_ENTRY[ai.targetPoint] ?? [ai.targetPoint];
        ai.entryNode = entries[Math.floor(Math.random() * entries.length)];
        ai.path = ctx.getPathToPoint(unit.pos.x, unit.pos.z, ai.targetPoint, ai.entryNode);
        ai.pathIdx = 0;
        ai.repathTimer = randRange(5, 8);
      }
      while (
        ai.pathIdx < ai.path.length - 1 &&
        Math.hypot(ai.path[ai.pathIdx].x - unit.pos.x, ai.path[ai.pathIdx].z - unit.pos.z) < 2.4
      ) {
        ai.pathIdx++;
      }
      const wp = ai.path[Math.min(ai.pathIdx, ai.path.length - 1)];
      if (wp) {
        goalX = wp.x;
        goalZ = wp.z;
        const gd = Math.hypot(goalX - unit.pos.x, goalZ - unit.pos.z);
        wantMove = gd > 1.1;
        // 赶路时小跑，靠近据点再放慢
        speed = distP > 13 ? AI_RUN_SPEED : AI_WALK_SPEED;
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
  // 3.5) 掩体状态移动：跑向掩体点 → 蹲藏在墙/集装箱/大树后 → 横向侧移探头打一梭 → 缩回（残血时多躲一会回血）
  if (ai.mode === 'cover' && enemy && enemy.alive) {
    const cp = world.coverPoints[ai.coverIdx];
    const dx0 = cp.x - unit.pos.x;
    const dz0 = cp.z - unit.pos.z;
    const dCover = Math.hypot(dx0, dz0);
    if (ai.peekT > 0) {
      ai.peekT -= dt;
      peekingNow = true;
      const dpx = ai.peekX - unit.pos.x;
      const dpz = ai.peekZ - unit.pos.z;
      const dp = Math.hypot(dpx, dpz);
      if (dp > 0.22) {
        moveDirX = dpx / dp;
        moveDirZ = dpz / dp;
        wantMove = true;
        speed = AI_WALK_SPEED * 1.02;
      } else wantMove = false;
      if (ai.peekT <= 0) {
        // 缩回掩体：残血时躲久一点靠回血（AI 4.5s 后 7HP/s）
        ai.coverHold = unit.health < 55 ? randRange(1.2, 2.3) : randRange(0.55, 1.25);
      }
    } else if (dCover > 0.55) {
      moveDirX = dx0 / dCover;
      moveDirZ = dz0 / dCover;
      wantMove = true;
      speed = dCover > 2.5 ? AI_RUN_SPEED : AI_WALK_SPEED;
    } else {
      wantMove = false;
      ai.coverHold -= dt;
      if (ai.coverHold <= 0) {
        // 绕掩体边缘探头：先试上次那侧，再试另一侧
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
          ai.mode = 'advance';
          ai.coverIdx = -1;
          ai.coverSearchT = randRange(1.4, 2.2);
          ctx.stats.coverFails = (ctx.stats.coverFails ?? 0) + 1;
        }
      }
    }
    // 丢失视野太久且没有警觉目标 → 放弃掩体继续推进
    if (ai.mode === 'cover' && !hasEnemy && !peekingNow && ai.peekT <= 0) {
      ai.coverLostT += dt;
      if (ai.coverLostT > 2.2 && ai.alertT <= 0) {
        ai.mode = 'advance';
        ai.coverIdx = -1;
      }
    } else if (hasEnemy) ai.coverLostT = 0;
  }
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
      moveDirX = px * strafeW + towX * distAdj;
      moveDirZ = pz * strafeW + towZ * distAdj;
      wantMove = true;
      speed = AI_WALK_SPEED * (ed > 24 ? 0.95 : 0.82);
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

  // 4.5) 友军分离力：避免排成肉墙 / 扎堆在圈里
  let sepX = 0;
  let sepZ = 0;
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

  // 5) 防卡死：1.5 秒位移 < 0.5m → 小跳 + 换向绕开 + 重算路径
  ai.stuckTimer += dt;
  if (ai.stuckTimer >= 1.5) {
    const moved = Math.hypot(unit.pos.x - ai.stuckX, unit.pos.z - ai.stuckZ);
    if (wantMove && moved < 0.5) {
      ai.wantJump = true;
      ai.avoidSign = Math.random() < 0.5 ? -1 : 1;
      ai.repathTimer = 0;
      const ang = Math.atan2(moveDirX, moveDirZ) + ai.avoidSign * randRange(0.9, 1.9);
      moveDirX = Math.sin(ang);
      moveDirZ = Math.cos(ang);
    }
    ai.stuckTimer = 0;
    ai.stuckX = unit.pos.x;
    ai.stuckZ = unit.pos.z;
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
  if (enemy && enemy.alive && ai.visible) {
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