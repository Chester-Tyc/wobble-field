import * as THREE from 'three';
import type { Rig } from './soldier';
import { resetRigPose, setRigLod, setRigOpacity } from './soldier';
import type { WorldLike } from './types';
import { visualRandom, visualRange } from './visualRng';

const _euler = new THREE.Euler();
const _quat = new THREE.Quaternion();

export interface Ragdoll {
  rig: Rig;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  angVel: THREE.Vector3;
  yaw: number;
  helmetDetached: boolean;
  helmetVel: THREE.Vector3;
  helmetAngVel: THREE.Vector3;
  helmetBounces: number;
  helmetRest: boolean;
  bounces: number;
  phase: 'fly' | 'settle' | 'fade' | 'done';
  timer: number;
  settleFrom: THREE.Quaternion;
  settleTo: THREE.Quaternion;
  flailTime: number;
  lieYaw: number;
  ownerId: number;
}

/**
 * 阵亡 / 爆炸：切轻量弹飞翻滚 —— 头盔先飞出去、四肢乱甩、落地弹两下瘫倒，
 * 躺 ~6 秒后淡出 1.4 秒回收。
 */
export function spawnRagdoll(
  scene: THREE.Scene,
  rig: Rig,
  pos: THREE.Vector3,
  yaw: number,
  vel: THREE.Vector3,
  angVel: THREE.Vector3,
  ownerId: number,
): Ragdoll {
  rig.root.visible = true;
  setRigLod(rig, false); // WOBBLE-007：阵亡布娃娃必须还原完整部件，不能停留在远景剪影
  rig.chute.visible = false;
  rig.root.position.copy(pos);
  rig.root.quaternion.setFromEuler(_euler.set(0, yaw, 0));
  rig.wobble.rotation.set(0, 0, 0);
  rig.wobble.position.set(0, 0, 0);
  rig.root.updateMatrixWorld(true);

  // 头盔先飞出去（世界坐标独立物理）
  scene.attach(rig.helmet);
  const helmetVel = new THREE.Vector3(
    vel.x * 0.55 + visualRange(-2.2, 2.2),
    Math.abs(vel.y) * 0.35 + visualRange(4.6, 6.6),
    vel.z * 0.55 + visualRange(-2.2, 2.2),
  );
  // 面朝方向给一点向前上方初速，看起来像被掀飞
  helmetVel.x += Math.sin(yaw) * 1.6;
  helmetVel.z += Math.cos(yaw) * 1.6;
  const helmetAngVel = new THREE.Vector3(visualRange(-9, 9), visualRange(-7, 7), visualRange(-9, 9));

  // 瞪大眼（合并网格：保持固定眼距，仅瞳孔前移）
  for (const e of rig.eyes) e.scale.setScalar(1);
  for (const p of rig.pupils) {
    p.scale.setScalar(1);
    p.position.z = 0.033;
  }
  rig.flash.visible = false;
  setRigOpacity(rig, 1);

  return {
    rig,
    pos: pos.clone(),
    vel: vel.clone(),
    angVel: angVel.clone(),
    yaw,
    helmetDetached: true,
    helmetVel,
    helmetAngVel,
    helmetBounces: 0,
    helmetRest: false,
    bounces: 0,
    phase: 'fly',
    timer: 0,
    settleFrom: new THREE.Quaternion(),
    settleTo: new THREE.Quaternion(),
    flailTime: 0,
    lieYaw: yaw + visualRange(-0.5, 0.5),
    ownerId,
  };
}

/** 返回 true 表示淡出结束可回收 */
export function updateRagdoll(
  r: Ragdoll,
  dt: number,
  world: WorldLike,
  onHelmetBounce: (pos: THREE.Vector3, first: boolean) => void,
): boolean {
  r.timer += dt;
  const rig = r.rig;

  if (r.phase === 'fly') {
    r.vel.y -= 22 * dt;
    r.pos.addScaledVector(r.vel, dt);
    // 翻滚
    _quat.setFromEuler(_euler.set(r.angVel.x * dt, r.angVel.y * dt, r.angVel.z * dt));
    rig.root.quaternion.multiply(_quat);
    rig.root.position.copy(r.pos);

    const groundC = world.support(r.pos.x, r.pos.z, r.pos.y);
    const restY = groundC + 0.36;
    if (r.pos.y <= restY && r.vel.y < 0) {
      r.pos.y = restY;
      if (r.bounces < 2 && Math.abs(r.vel.y) > 3.4) {
        // 落地弹两下
        r.vel.y = -r.vel.y * 0.42;
        r.vel.x *= 0.58;
        r.vel.z *= 0.58;
        r.angVel.multiplyScalar(0.55);
        r.bounces++;
      } else {
        r.vel.set(0, 0, 0);
        r.angVel.set(0, 0, 0);
        r.phase = 'settle';
        r.timer = 0;
        r.settleFrom.copy(rig.root.quaternion);
        r.settleTo.setFromEuler(_euler.set(-Math.PI / 2 + 0.08, r.lieYaw, 0, 'YXZ'));
      }
    }

    // 四肢乱甩
    r.flailTime += dt;
    const f = Math.sin(r.flailTime * 24);
    const f2 = Math.cos(r.flailTime * 19);
    rig.armL.rotation.x = -1.0 + f * 1.25;
    rig.armL.rotation.z = 0.5 + f2 * 1.1;
    rig.armR.rotation.x = -1.2 - f2 * 1.35;
    rig.armR.rotation.z = -0.3 + f * 1.15;
    rig.legL.rotation.x = f2 * 1.3;
    rig.legR.rotation.x = -f2 * 1.3;
    rig.wobble.rotation.z = f * 0.28;
    rig.wobble.rotation.x = 0;
    rig.head.rotation.z = f2 * 0.45;
    rig.head.rotation.x = f * 0.25;
  } else if (r.phase === 'settle') {
    const k = Math.min(1, r.timer / 0.34);
    const s = k * k * (3 - 2 * k);
    rig.root.quaternion.slerpQuaternions(r.settleFrom, r.settleTo, s);
    const base = world.support(r.pos.x, r.pos.z, r.pos.y) + 0.34;
    r.pos.y += (base - r.pos.y) * Math.min(1, dt * 9);
    rig.root.position.copy(r.pos);
    // 四肢瘫软
    const kk = Math.min(1, dt * 6);
    rig.armL.rotation.x += (-0.4 - rig.armL.rotation.x) * kk;
    rig.armL.rotation.z += (0.9 - rig.armL.rotation.z) * kk;
    rig.armR.rotation.x += (-0.5 - rig.armR.rotation.x) * kk;
    rig.armR.rotation.z += (-0.85 - rig.armR.rotation.z) * kk;
    rig.legL.rotation.x += (0.15 - rig.legL.rotation.x) * kk;
    rig.legR.rotation.x += (-0.12 - rig.legR.rotation.x) * kk;
    rig.wobble.rotation.z += (0 - rig.wobble.rotation.z) * kk;
    rig.head.rotation.z += (0 - rig.head.rotation.z) * kk;
    rig.head.rotation.x += (0 - rig.head.rotation.x) * kk;
    if (r.timer > 6.2) {
      r.phase = 'fade';
      r.timer = 0;
    }
  } else if (r.phase === 'fade') {
    const k = 1 - Math.min(1, r.timer / 1.4);
    setRigOpacity(rig, k);
    if (r.timer >= 1.4) {
      r.phase = 'done';
    }
  }

  // 飞出去的头盔：独立弹跳 + 叮当
  if (r.helmetDetached && !r.helmetRest) {
    r.helmetVel.y -= 21 * dt;
    const h = rig.helmet;
    h.position.addScaledVector(r.helmetVel, dt);
    h.rotation.x += r.helmetAngVel.x * dt;
    h.rotation.y += r.helmetAngVel.y * dt;
    h.rotation.z += r.helmetAngVel.z * dt;
    const gh = world.support(h.position.x, h.position.z, h.position.y) + 0.16;
    if (h.position.y <= gh && r.helmetVel.y < 0) {
      h.position.y = gh;
      if (Math.abs(r.helmetVel.y) > 2.4 && r.helmetBounces < 4) {
        r.helmetVel.y = -r.helmetVel.y * 0.48;
        r.helmetVel.x *= 0.6;
        r.helmetVel.z *= 0.6;
        r.helmetAngVel.multiplyScalar(0.62);
        r.helmetBounces++;
        onHelmetBounce(h.position, r.helmetBounces === 1);
      } else {
        r.helmetVel.set(0, 0, 0);
        r.helmetAngVel.set(0, 0, 0);
        r.helmetRest = true;
        // 平躺
        h.rotation.set(visualRange(-0.2, 0.2), h.rotation.y, visualRange(-0.25, 0.25) + (visualRandom() < 0.5 ? 0 : Math.PI));
      }
    }
  }
  return r.phase === 'done';
}

/** 回收 rig：把头盔装回头上并复位隐藏 */
export function recycleRagdoll(r: Ragdoll): void {
  const rig = r.rig;
  if (r.helmetDetached) {
    rig.head.add(rig.helmet);
    r.helmetDetached = false;
  }
  resetRigPose(rig);
  rig.root.visible = false;
}