import * as THREE from 'three';
import { GRAVITY, WATER_Y, JUMP_SPEED } from './config';
import type { World } from './world';

export const PLAY_RADIUS = 107;

export interface MoveResult {
  grounded: boolean;
  inWater: boolean;
}

/**
 * 玩家 / AI 共用的角色移动：
 * 地面高度跟随（地形 + 桥 + 低矮掩体顶）、重力跳跃、碰撞体推挤、河谷边界、浅水减速。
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
  world: World,
  wasGrounded: boolean,
): MoveResult {
  const gNow = world.ground(pos.x, pos.z);
  const inWater = gNow < WATER_Y - 0.03;
  const spd = maxSpeed * (inWater ? 0.55 : 1);

  let wx = wishX;
  let wz = wishZ;
  const wl = Math.hypot(wx, wz);
  if (wl > 1e-5) {
    wx /= wl;
    wz /= wl;
  }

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
  pos.x += vel.x * dt;
  pos.z += vel.z * dt;
  world.resolveCircle(pos, vel, radius);

  // 河谷自然边界（缓坡围边之外的兜底圆形边界）
  const rr = Math.hypot(pos.x, pos.z);
  if (rr > PLAY_RADIUS) {
    const k = PLAY_RADIUS / rr;
    pos.x *= k;
    pos.z *= k;
    const nx = pos.x / PLAY_RADIUS;
    const nz = pos.z / PLAY_RADIUS;
    const vn = vel.x * nx + vel.z * nz;
    if (vn > 0) {
      vel.x -= vn * nx;
      vel.z -= vn * nz;
    }
  }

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
  return { grounded, inWater };
}