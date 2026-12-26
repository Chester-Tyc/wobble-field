import * as THREE from 'three';
import { GRAVITY, WATER_Y, JUMP_SPEED } from './config';
import { clamp } from './math';
import type { WorldLike } from './types';

// WOBBLE-001D：边界改为 world.ts 的 28 边不规则多边形（在 world.resolveCircle 里统一投影回界内）
export const PLAY_RADIUS = 210;

const _slideP = new THREE.Vector3();
const _slideV = new THREE.Vector3();

export interface MoveResult {
  grounded: boolean;
  inWater: boolean;
  /** 水深（>0 表示在水里；>0.55 为深水重减速 0.5×，浅滩 0.8×） */
  depth: number;
  /** 沿移动方向前探 0.6m 的坡度（tan）；>0.42 开始线性减速，下限 0.42× */
  slope: number;
}

/**
 * 玩家 / AI 共用的角色移动：
 * 地面高度跟随（地形 + 桥 + 低矮掩体顶）、重力跳跃、碰撞体推挤、河谷边界、
 * 分级涉水减速 + 陡坡减速（WOBBLE-001C）。
 */
export function moveCharacter(
  pos: THREE.Vector3,
  vel: THREE.Vector3,
  wishX: number,
  wishZ: number,
  maxSpeed: number,
  jump: boolean,
  dt: number,
  radius: number,
  world: WorldLike,
  wasGrounded: boolean,
): MoveResult {
  const gNow = world.ground(pos.x, pos.z);
  const depth = WATER_Y - gNow;
  const inWater = depth > 0.03;
  // 分级涉水：深水（溪槽 >0.55m）0.5×；浅滩（约 0.13m）0.8×；其余 1×
  const waterK = depth > 0.55 ? 0.5 : depth > 0.03 ? 0.8 : 1;
  // WOBBLE-001E：浅凹地/北林下沉伐木道泥地减速（隐蔽路线慢但能藏）
  const mudK = world.mudSlow(pos.x, pos.z);

  let wx = wishX;
  let wz = wishZ;
  const wl = Math.hypot(wx, wz);
  if (wl > 1e-5) {
    wx /= wl;
    wz /= wl;
  }

  // 陡坡减速：沿行进方向前探 0.6m；无输入或腾空时不计
  let slope = 0;
  let slopeK = 1;
  if (wasGrounded && wl > 1e-5) {
    slope = (world.ground(pos.x + wx * 0.6, pos.z + wz * 0.6) - gNow) / 0.6;
    if (slope > 0.42) slopeK = clamp(1 - (slope - 0.42) * 1.15, 0.42, 1);
  }
  // 下坡同样略减速（避免高速冲下陡坎，给防守方反应窗口）
  if (wasGrounded && wl > 1e-5 && slope < -0.55) {
    slopeK = Math.min(slopeK, clamp(1 + (slope + 0.55) * 0.7, 0.6, 1));
  }

  const spd = maxSpeed * waterK * slopeK * mudK;

  // 水平加速 / 减速
  const accel = wasGrounded ? 54 : 13;
  const dvx = wx * spd - vel.x;
  const dvz = wz * spd - vel.z;
  const dl = Math.hypot(dvx, dvz);
  if (wl > 1e-5 && dl > 1e-5) {
    const step = Math.min(dl, accel * dt);
    vel.x += (dvx / dl) * step;
    vel.z += (dvz / dl) * step;
  } else if (wasGrounded) {
    const fr = Math.exp(-10 * dt);
    vel.x *= fr;
    vel.z *= fr;
  }

  // 跳跃
  if (jump && wasGrounded) {
    vel.y = JUMP_SPEED;
  }
  vel.y -= GRAVITY * dt;

  // 水平位移 + 碰撞推挤
  const px0 = pos.x, pz0 = pos.z;
  pos.x += vel.x * dt;
  pos.z += vel.z * dt;
  world.resolveCircle(pos, vel, radius);

  // WOBBLE-025：贴墙滑行——正面顶住碰撞体时沿墙的切向滑过去，不再“卡死”
  if (wl > 1e-5) {
    const prog = (pos.x - px0) * wx + (pos.z - pz0) * wz;
    const want = spd * dt;
    if (want > 1e-4 && prog < want * 0.4) {
      const slide = want * 0.9;
      let bx = 0, bz = 0, bd = -1;
      for (const sgn of [1, -1]) {
        const tx = -wz * sgn, tz = wx * sgn;
        _slideP.set(pos.x + tx * slide, pos.y, pos.z + tz * slide);
        _slideV.set(0, 0, 0);
        world.resolveCircle(_slideP, _slideV, radius);
        const mv = Math.hypot(_slideP.x - pos.x, _slideP.z - pos.z);
        if (mv > bd) { bd = mv; bx = _slideP.x; bz = _slideP.z; }
      }
      if (bd > 0.01) { pos.x = bx; pos.z = bz; }
    }
  }

  // 可玩区边界由 world.resolveCircle → clampToPoly（不规则多边形）处理

  // 垂直位移：落到支撑面（地形/桥面/低掩体顶）
  pos.y += vel.y * dt;
  const g = world.support(pos.x, pos.z, Math.max(pos.y, gNow));
  let grounded = false;
  if (pos.y <= g) {
    pos.y = g;
    if (vel.y < 0) vel.y = 0;
    grounded = true;
  } else if (wasGrounded && vel.y <= 0 && pos.y - g < 0.55) {
    // 贴地下坡 / 下引桥
    pos.y = g;
    vel.y = 0;
    grounded = true;
  }
  if (vel.y > 0.5) grounded = false;
  return { grounded, inWater, depth: Math.max(0, depth), slope };
}