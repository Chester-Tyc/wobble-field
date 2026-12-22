import * as THREE from 'three';
import { COLORS, MAX_PARTICLES, MAX_TRACERS, type Team } from './config';
import { randRange } from './math';
import type { WorldLike } from './types';
import { MAP } from './mapRuntime';

/* ============================================================================
 * 武器数值（M1 突击兵：全自动步枪 + 手枪 + 破片手雷）
 * ========================================================================== */

export type WeaponId = 'rifle' | 'pistol';

export interface WeaponDef {
  id: WeaponId;
  name: string;
  short: string;
  auto: boolean;
  damage: number;
  headMult: number;
  fireInterval: number;
  magSize: number;
  reloadTime: number;
  spreadHip: number;
  spreadAds: number;
  recoil: number;
  adsFov: number;
  range: number;
  /** 伤害随距离衰减：falloffStart 内满伤，falloffEnd 外为 falloffMin 倍（线性过渡） */
  falloffStart: number;
  falloffEnd: number;
  falloffMin: number;
  sfx: 'rifle' | 'pistol';
  tracerColor: number;
  tracerSpeed: number;
}

export const WEAPON_ORDER: WeaponId[] = ['rifle', 'pistol'];

export const WEAPONS: Record<WeaponId, WeaponDef> = {
  rifle: {
    id: 'rifle',
    name: '玩具全自动步枪',
    short: '步枪',
    auto: true,
    damage: 26,
    headMult: 2.2,
    fireInterval: 0.1,
    magSize: 30,
    reloadTime: 1.8,
    spreadHip: 0.034,
    spreadAds: 0.004,
    recoil: 0.0105,
    adsFov: 38,
    range: 150,
    falloffStart: 25,
    falloffEnd: 65,
    falloffMin: 0.73,
    sfx: 'rifle',
    tracerColor: 0xffe27a,
    tracerSpeed: 330,
  },
  pistol: {
    id: 'pistol',
    name: '快切手枪',
    short: '手枪',
    auto: false,
    damage: 34,
    headMult: 2.2,
    fireInterval: 0.2,
    magSize: 12,
    reloadTime: 1.35,
    spreadHip: 0.026,
    spreadAds: 0.006,
    recoil: 0.02,
    adsFov: 45,
    range: 110,
    falloffStart: 14,
    falloffEnd: 34,
    falloffMin: 0.65,
    sfx: 'pistol',
    tracerColor: 0xfff1b0,
    tracerSpeed: 260,
  },
};

export const ENEMY_TRACER_COLOR = 0xff9a6a;

/* ============================================================================
 * 特效池：曳光弹、粒子碎屑、爆炸闪光
 * ========================================================================== */

const Z_AXIS = new THREE.Vector3(0, 0, 1);
const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();

interface Tracer {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  start: THREE.Vector3;
  dir: THREE.Vector3;
  dist: number;
  t: number;
  speed: number;
  len: number;
  life: number;
  width: number;
}

interface Particle {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  vel: THREE.Vector3;
  life: number;
  maxLife: number;
  gravity: number;
  size: number;
  spin: number;
  rot: THREE.Euler;
}

interface FlashFx {
  mesh: THREE.Mesh;
  mat: THREE.MeshBasicMaterial;
  active: boolean;
  t: number;
  dur: number;
  from: number;
  to: number;
  follow: THREE.Vector3 | null;
}

export class Effects {
  private tracers: Tracer[] = [];
  private particles: Particle[] = [];
  private flashes: FlashFx[] = [];
  private tracerCursor = 0;
  private particleCursor = 0;
  private boxGeo = new THREE.BoxGeometry(1, 1, 1);
  private sphereGeo = new THREE.SphereGeometry(1, 10, 8);
  private ringGeo: THREE.RingGeometry;

  constructor(scene: THREE.Scene) {
    this.ringGeo = new THREE.RingGeometry(0.82, 1, 36);
    this.ringGeo.rotateX(-Math.PI / 2);
    // 曳光弹池
    for (let i = 0; i < MAX_TRACERS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffe27a,
        transparent: true,
        opacity: 1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const mesh = new THREE.Mesh(this.boxGeo, mat);
      mesh.visible = false;
      mesh.frustumCulled = false;
      scene.add(mesh);
      this.tracers.push({
        mesh,
        mat,
        active: false,
        start: new THREE.Vector3(),
        dir: new THREE.Vector3(0, 0, -1),
        dist: 0,
        t: 0,
        speed: 300,
        len: 7,
        life: 0.12,
        width: 0.08,
      });
    }
    // 粒子池
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 1, depthWrite: false });
      const mesh = new THREE.Mesh(this.boxGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.particles.push({
        mesh,
        mat,
        active: false,
        vel: new THREE.Vector3(),
        life: 0,
        maxLife: 1,
        gravity: 16,
        size: 0.1,
        spin: 0,
        rot: new THREE.Euler(),
      });
    }
    // 爆炸闪光池（球 ×2 + 地面冲击环）
    for (let i = 0; i < 24; i++) {
      const isRing = i % 3 === 2;
      const mat = new THREE.MeshBasicMaterial({
        color: 0xffa43a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(isRing ? this.ringGeo : this.sphereGeo, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.flashes.push({ mesh, mat, active: false, t: 0, dur: 0.35, from: 0.5, to: 4, follow: null });
    }
  }

  spawnTracer(from: THREE.Vector3, to: THREE.Vector3, color: number, speed = 320, width = 0.08): void {
    _v1.subVectors(to, from);
    const dist = _v1.length();
    if (dist < 1.2) return;
    _v1.multiplyScalar(1 / dist);
    let tr: Tracer | null = null;
    for (let i = 0; i < MAX_TRACERS; i++) {
      const c = this.tracers[(this.tracerCursor + i) % MAX_TRACERS];
      if (!c.active) {
        tr = c;
        this.tracerCursor = (this.tracerCursor + i + 1) % MAX_TRACERS;
        break;
      }
    }
    if (!tr) {
      tr = this.tracers[this.tracerCursor];
      this.tracerCursor = (this.tracerCursor + 1) % MAX_TRACERS;
    }
    tr.active = true;
    tr.start.copy(from);
    tr.dir.copy(_v1);
    tr.dist = dist;
    tr.t = 0;
    tr.speed = speed;
    tr.len = Math.min(11, Math.max(4, dist * 0.42));
    tr.life = (dist + tr.len) / speed + 0.02;
    tr.width = width;
    tr.mat.color.setHex(color);
    tr.mat.opacity = 1;
    tr.mesh.visible = true;
    tr.mesh.quaternion.setFromUnitVectors(Z_AXIS, _v1);
    tr.mesh.scale.set(width, width, 1);
    tr.mesh.position.copy(from);
  }

  spawnBurst(
    pos: THREE.Vector3,
    color: number,
    count: number,
    speed: number,
    size: number,
    life: number,
    gravity = 16,
    dirBias?: THREE.Vector3,
  ): void {
    for (let i = 0; i < count; i++) {
      const pt = this.particles[this.particleCursor];
      this.particleCursor = (this.particleCursor + 1) % MAX_PARTICLES;
      pt.active = true;
      pt.mat.color.setHex(color);
      pt.mat.opacity = 1;
      pt.mesh.visible = true;
      pt.mesh.position.copy(pos);
      const a = Math.random() * Math.PI * 2;
      const up = Math.random();
      pt.vel.set(Math.cos(a) * speed * (0.4 + Math.random() * 0.6), up * speed * 0.9, Math.sin(a) * speed * (0.4 + Math.random() * 0.6));
      if (dirBias) pt.vel.addScaledVector(dirBias, 0.6);
      pt.life = life * (0.6 + Math.random() * 0.5);
      pt.maxLife = pt.life;
      pt.gravity = gravity;
      pt.size = size * (0.6 + Math.random() * 0.7);
      pt.spin = randRange(-8, 8);
      pt.rot.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
      pt.mesh.scale.setScalar(pt.size);
      pt.mesh.rotation.copy(pt.rot);
    }
  }

  spawnExplosion(pos: THREE.Vector3, radius: number): void {
    // 紧致火芯（去掉糊屏的巨大黄玻璃罩）
    const f1 = this.getFlash();
    if (f1) {
      f1.active = true;
      f1.t = 0;
      f1.dur = 0.22;
      f1.from = 0.45;
      f1.to = radius * 0.24;
      f1.follow = pos;
      f1.mesh.visible = true;
      f1.mesh.position.copy(pos);
      f1.mesh.scale.setScalar(f1.from);
      f1.mat.color.setHex(0xff7a1a);
      f1.mat.opacity = 0.92;
    }
    const f2 = this.getFlash();
    if (f2) {
      f2.active = true;
      f2.t = 0;
      f2.dur = 0.13;
      f2.from = 0.35;
      f2.to = radius * 0.15;
      f2.follow = pos;
      f2.mesh.visible = true;
      f2.mesh.position.copy(pos);
      f2.mesh.scale.setScalar(f2.from);
      f2.mat.color.setHex(0xfff7d6);
      f2.mat.opacity = 1;
    }
    const ring = this.getFlash();
    if (ring) {
      ring.active = true;
      ring.t = 0;
      ring.dur = 0.28;
      ring.from = 0.6;
      ring.to = radius * 0.56;
      ring.follow = pos;
      ring.mesh.visible = true;
      ring.mesh.position.set(pos.x, pos.y - 0.15, pos.z);
      ring.mesh.scale.setScalar(ring.from);
      ring.mat.color.setHex(0xc9b48a);
      ring.mat.opacity = 0.42;
    }
    // 烈焰火星 + 厚重硝烟 + 飞溅泥石
    this.spawnBurst(pos, 0xffc83d, 16, 12.5, 0.15, 0.65, 22);
    this.spawnBurst(pos, 0xff6b1a, 12, 8.5, 0.24, 0.52, 14);
    const smokePos = pos.clone();
    smokePos.y += 0.65;
    this.spawnBurst(smokePos, 0x3b3d42, 14, 3.8, 0.72, 1.85, -1.8);
    this.spawnBurst(smokePos, 0x6f747c, 10, 4.6, 0.58, 1.5, -1.2);
    this.spawnBurst(pos, COLORS.woodDark, 10, 8.5, 0.16, 0.95, 24);
  }

  private getFlash(): FlashFx | null {
    for (const f of this.flashes) if (!f.active) return f;
    return null;
  }

  update(dt: number): void {
    // 曳光
    for (const tr of this.tracers) {
      if (!tr.active) continue;
      tr.t += dt;
      const s = tr.t * tr.speed;
      const headD = Math.min(s, tr.dist);
      const tailD = Math.max(0, s - tr.len);
      if (headD - tailD < 0.08 || tr.t > tr.life) {
        tr.active = false;
        tr.mesh.visible = false;
        continue;
      }
      _v2.copy(tr.start).addScaledVector(tr.dir, (headD + tailD) * 0.5);
      tr.mesh.position.copy(_v2);
      tr.mesh.scale.set(tr.width, tr.width, headD - tailD);
      tr.mat.opacity = Math.min(1, (tr.life - tr.t) / 0.035);
    }
    // 粒子
    for (const p of this.particles) {
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        p.mesh.visible = false;
        continue;
      }
      p.vel.y -= p.gravity * dt;
      p.mesh.position.addScaledVector(p.vel, dt);
      p.mesh.rotation.x += p.spin * dt;
      p.mesh.rotation.y += p.spin * 0.7 * dt;
      p.mat.opacity = Math.min(1, p.life / (p.maxLife * 0.55));
    }
    // 闪光
    for (const f of this.flashes) {
      if (!f.active) continue;
      f.t += dt;
      const k = f.t / f.dur;
      if (k >= 1) {
        f.active = false;
        f.mesh.visible = false;
        continue;
      }
      const e = 1 - (1 - k) * (1 - k);
      f.mesh.scale.setScalar(f.from + (f.to - f.from) * e);
      f.mat.opacity = (1 - k) * (1 - k) * 0.95;
      if (f.follow && f.mesh.geometry === this.sphereGeo) {
        f.mesh.position.copy(f.follow);
      }
    }
  }

  clear(): void {
    for (const tr of this.tracers) {
      tr.active = false;
      tr.mesh.visible = false;
    }
    for (const p of this.particles) {
      p.active = false;
      p.mesh.visible = false;
    }
    for (const f of this.flashes) {
      f.active = false;
      f.mesh.visible = false;
    }
  }

  activeCount(): number {
    let n = 0;
    for (const tr of this.tracers) if (tr.active) n++;
    for (const p of this.particles) if (p.active) n++;
    for (const f of this.flashes) if (f.active) n++;
    return n;
  }
}

/* ============================================================================
 * 手雷：抛物线弹道 + 弹跳 + 引信
 * ========================================================================== */

export interface Grenade {
  mesh: THREE.Mesh;
  mat: THREE.MeshLambertMaterial;
  active: boolean;
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  fuse: number;
  fuseMax: number;
  team: Team;
  ownerIsPlayer: boolean;
  ownerId: number;
  spin: number;
  scaleBase: number;
}

export const GRENADE_FUSE = 1.7;
const GRENADE_GRAVITY = 20;

export class GrenadeManager {
  pool: Grenade[] = [];
  private sphereGeo = new THREE.SphereGeometry(1, 8, 6);

  constructor(scene: THREE.Scene) {
    for (let i = 0; i < 16; i++) {
      const mat = new THREE.MeshLambertMaterial({ color: 0x3f5d3a, flatShading: true });
      const mesh = new THREE.Mesh(this.sphereGeo, mat);
      mesh.scale.set(0.16, 0.19, 0.16);
      mesh.castShadow = true;
      mesh.visible = false;
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.08, 6), new THREE.MeshLambertMaterial({ color: 0x9aa5b1 }));
      cap.position.y = 1.04;
      mesh.add(cap);
      scene.add(mesh);
      this.pool.push({
        mesh,
        mat,
        active: false,
        pos: new THREE.Vector3(),
        vel: new THREE.Vector3(),
        fuse: 0,
        fuseMax: GRENADE_FUSE,
        team: 0,
        ownerIsPlayer: false,
        ownerId: -1,
        spin: 0,
        scaleBase: 1,
      });
    }
  }

  private acquire(): Grenade | null {
    for (const c of this.pool) if (!c.active) return c;
    return null;
  }

  private launch(g: Grenade, origin: THREE.Vector3, vx: number, vy: number, vz: number, team: Team, ownerIsPlayer: boolean, ownerId: number, fuse: number): void {
    g.active = true;
    g.pos.copy(origin);
    g.vel.set(vx, vy, vz);
    g.fuse = fuse;
    g.fuseMax = fuse;
    g.team = team;
    g.ownerIsPlayer = ownerIsPlayer;
    g.ownerId = ownerId;
    g.spin = randRange(6, 12);
    g.mat.color.setHex(0x3f5d3a);
    g.mesh.visible = true;
    g.mesh.position.copy(origin);
    g.mesh.scale.set(0.16, 0.19, 0.16);
  }

  throwGrenade(origin: THREE.Vector3, dir: THREE.Vector3, team: Team, ownerIsPlayer: boolean, ownerId = -1): boolean {
    const g = this.acquire();
    if (!g) return false;
    // 前向初速 + 抬升形成抛物线（按住 G 蓄力时 dir 已由玩家输入决定）
    this.launch(g, origin, dir.x * 15.5, dir.y * 15.5 + 6.0, dir.z * 15.5, team, ownerIsPlayer, ownerId, GRENADE_FUSE);
    return true;
  }

  /** AI 抛物线投掷：直接给初速度与引信（自动解算落点） */
  lob(origin: THREE.Vector3, vx: number, vy: number, vz: number, team: Team, ownerIsPlayer: boolean, ownerId: number, fuse = 1.7): boolean {
    const g = this.acquire();
    if (!g) return false;
    this.launch(g, origin, vx, vy, vz, team, ownerIsPlayer, ownerId, fuse);
    return true;
  }

  update(
    dt: number,
    world: WorldLike,
    onExplode: (pos: THREE.Vector3, team: Team, ownerIsPlayer: boolean, ownerId: number) => void,
    onBounce?: (pos: THREE.Vector3) => void,
  ): void {
    for (const g of this.pool) {
      if (!g.active) continue;
      g.fuse -= dt;
      const prevX = g.pos.x;
      const prevY = g.pos.y;
      const prevZ = g.pos.z;
      g.vel.y -= GRENADE_GRAVITY * dt;
      const nx = g.pos.x + g.vel.x * dt;
      const ny = g.pos.y + g.vel.y * dt;
      const nz = g.pos.z + g.vel.z * dt;
      _v1.set(nx - prevX, ny - prevY, nz - prevZ);
      const stepLen = _v1.length();
      const dir = _v1.multiplyScalar(1 / (stepLen || 1));
      const hit = world.raycast(_v2.set(prevX, prevY, prevZ), dir, stepLen + 0.16);
      if (hit && hit.t <= stepLen + 0.16) {
        // 反弹
        g.pos.set(prevX + dir.x * Math.max(0, hit.t - 0.17), prevY + dir.y * Math.max(0, hit.t - 0.17), prevZ + dir.z * Math.max(0, hit.t - 0.17));
        const vn = g.vel.x * hit.nx + g.vel.y * hit.ny + g.vel.z * hit.nz;
        if (vn < 0) {
          const j = -(1 + 0.36) * vn;
          g.vel.x += j * hit.nx;
          g.vel.y += j * hit.ny;
          g.vel.z += j * hit.nz;
        }
        g.vel.x *= 0.74;
        g.vel.z *= 0.74;
        if (Math.abs(vn) > 2.2) onBounce?.(g.pos);
      } else {
        g.pos.set(nx, ny, nz);
      }
      // 浅水/低速滚动阻尼
      const floor = world.support(g.pos.x, g.pos.z, g.pos.y) + 0.17;
      if (g.pos.y <= floor + 0.02) {
        const fr = Math.exp(-3.2 * dt);
        g.vel.x *= fr;
        g.vel.z *= fr;
        if (g.pos.y < floor) {
          g.pos.y = floor;
          if (g.vel.y < 0) g.vel.y = -g.vel.y * 0.25;
        }
      }
      // 可玩区为不规则多边形：越界反弹回界内
      if (!MAP.inBounds(g.pos.x, g.pos.z, 0.5)) {
        const c = MAP.clampToPoly(g.pos.x, g.pos.z, 0.8);
        g.pos.x = c.x;
        g.pos.z = c.z;
        g.vel.x *= -0.4;
        g.vel.z *= -0.4;
      }
      g.mesh.position.copy(g.pos);
      g.mesh.rotation.x += g.spin * dt;
      g.mesh.rotation.z += g.spin * 0.6 * dt;
      // 引信闪烁
      if (g.fuse < 0.75) {
        const blink = Math.sin(g.fuse * 42) > 0;
        g.mat.color.setHex(blink ? 0xffd23f : 0xe6473d);
      }
      if (g.fuse <= 0) {
        onExplode(g.pos.clone(), g.team, g.ownerIsPlayer, g.ownerId);
        g.active = false;
        g.mesh.visible = false;
      }
    }
  }

  clear(): void {
    for (const g of this.pool) {
      g.active = false;
      g.mesh.visible = false;
    }
  }

  activeCount(): number {
    let n = 0;
    for (const g of this.pool) if (g.active) n++;
    return n;
  }
}