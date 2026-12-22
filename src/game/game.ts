import * as THREE from 'three';
import {
  ADS_SPEED,
  AI_RESPAWN_DELAY,
  AI_SEPARATION_DIST,
  AI_VERT_DIST,
  AI_VIEW_DIST,
  BASE_FOV,
  BLEED_INTERVAL,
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
  type Team,
} from './config';
import { approach, clamp, clamp01, lerp, randRange } from './math';
import { Engine } from './engine';
import { World } from './world';
import { RidgeWorld, ridgePlayerSpawn } from './ridge';
import { MAP, setRuntimeMap, type MapId } from './mapRuntime';
import { Effects, GrenadeManager, WEAPONS, ENEMY_TRACER_COLOR, type WeaponId, type WeaponDef } from './weapons';
import { Sfx } from './audio';
import { animateRigAlive, buildRig, buildViewmodel, setRigKind, resetRigPose, type Rig, type Viewmodel } from './soldier';
import { spawnRagdoll, updateRagdoll, recycleRagdoll, type Ragdoll } from './ragdoll';
import { moveCharacter } from './physics';
import { BODY_REF } from './cover';
import { alertAI, createAIState, initAI, updateAI, setupSquads, updateSquads, squadSlotOfUnit } from './ai';
import type { Unit, AIContext, WorldLike } from './types';
import { Hud } from '../ui/hud';

export type GameState = 'menu' | 'playing' | 'dead' | 'deploy' | 'result';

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
}

const MAX_GRENADES = 3;
const NADE_REGEN_INTERVAL = 18;

function createPlayerState(): PlayerState {
  return {
    view: 'fps',
    yaw: -Math.PI / 2,
    pitch: 0,
    ads: false,
    adsAmt: 0,
    weapon: 'rifle',
    ammo: { rifle: WEAPONS.rifle.magSize, pistol: WEAPONS.pistol.magSize },
    cooldown: { rifle: 0, pistol: 0 },
    reloading: false,
    reloadT: 0,
    reloadTotal: 1,
    reloadWeapon: 'rifle',
    switchT: 0,
    grenades: 3,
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
  };
}

const BLUE_NAMES = ['你', '阿蓝', '小钴', '布丁', '铁蛋', '豆芽', '蓝胖', '闪电', '糯米', '雷达', '小弯', '海盐'];
const RED_NAMES = ['红胡子', '番茄', '辣条', '小椒', '炭头', '年糕', '辣酱', '火苗', '红桃', '铁锤', '赤豆', '辣椒'];

const _v1 = new THREE.Vector3();
const _v2 = new THREE.Vector3();
const _v3 = new THREE.Vector3();
const _v4 = new THREE.Vector3();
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

export class Game {
  engine: Engine;
  world: WorldLike;
  mapId: MapId = 'valley';
  teamSize = 12;
  effects: Effects;
  grenades: GrenadeManager;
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

  constructor(public canvas: HTMLCanvasElement) {
    this.engine = new Engine(canvas);
    const qp = new URLSearchParams(location.search);
    this.mapId = qp.get('map') === 'ridge' ? 'ridge' : 'valley';
    const qSize = parseInt(qp.get('size') || '', 10);
    const qSwap = qp.get('swap') === '1' && this.mapId === 'ridge';
    setRuntimeMap(this.mapId, qSwap);
    this.teamSize = qSize === 12 || qSize === 24 ? qSize : MAP.teamSizeDefault;
    this.world = this.mapId === 'ridge' ? new RidgeWorld(this.engine.scene) : new World(this.engine.scene);
    this.control = [...MAP.initialControl];
    this.pointOwner = MAP.points.map((_, i) => (MAP.initialControl[i] > 0.5 ? BLUE : MAP.initialControl[i] < -0.5 ? RED : null));
    this.contested = MAP.points.map(() => false);
    this.capTeam = MAP.points.map(() => null);
    this.effects = new Effects(this.engine.scene);
    this.grenades = new GrenadeManager(this.engine.scene);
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
      contested: this.contested,
      getPathToPoint: (x, z, pointIdx, entry, avoid) => MAP.getPathToPoint(x, z, pointIdx, entry, avoid),
      teamSize: this.teamSize,
      aiShoot: (unit, origin, dir) => this.aiShoot(unit, origin, dir),
      stats: { coverEntries: 0, peeks: 0, coverFails: 0, crouchHides: 0, coverArrives: 0, partialCoverArrivals: 0, entrySwitches: 0, stuckEvents: 0, routeFails: 0, flankDispatches: 0, reinforceEvents: 0, guardAssigns: 0, southFlankArrivals: 0 },
      coverRecheckLog: [],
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
        animTime: Math.random() * 10,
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
      const a = Math.random() * Math.PI * 2;
      const r = minCenterDist + Math.sqrt(Math.random()) * spread;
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
    this.sfx.resume();
    this.effects.clear();
    this.grenades.clear();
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

    // 单位复位与出生
    for (const u of this.units) {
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
      u.animTime = Math.random() * 10;
      u.bubbleText = '';
      u.bubbleT = 0;
      u.spotT = 0;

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
        if (info.squadIdx === 0) {
          const rally = MAP.vanguardRally[info.team];
          const side = info.slot % 2 === 0 ? -1 : 1;
          const pos = this.findSpawn(rally.x + (info.slot - 1.5) * 1.8, rally.z + side * 1.8, tight ? 0.15 : 1.4, MAP.terrainHeight(rally.x, rally.z), tight ? 0.2 : 0.4);
          u.pos.copy(pos);
          u.yaw = MAP.teamHome[info.team].x < 0 ? Math.PI / 2 : -Math.PI / 2;
        } else {
          const sp = this.baseSpawn(u.team, info.squadIdx * 4 + info.slot);
          const pos = this.findSpawn(sp.x, sp.z, tight ? 0.2 : 0.65, MAP.terrainHeight(sp.x, sp.z), tight ? 0.25 : 0.55);
          u.pos.copy(pos);
          u.yaw = MAP.teamHome[u.team].x < 0 ? Math.PI / 2 : -Math.PI / 2;
        }
      }
      const rig = this.acquireRig(u.team);
      setRigKind(rig, 'rifle');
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
    ps.weapon = 'rifle';
    ps.ammo.rifle = WEAPONS.rifle.magSize;
    ps.ammo.pistol = WEAPONS.pistol.magSize;
    ps.cooldown.rifle = 0;
    ps.cooldown.pistol = 0;
    ps.reloading = false;
    ps.reloadT = 0;
    ps.switchT = 0;
    ps.grenades = MAX_GRENADES;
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
    if (this.player.rig) setRigKind(this.player.rig, 'rifle');

    // WOBBLE-001E：先建小队（依赖出生位置），再初始化每个 AI 的个体状态
    this.aiCtx.time = 0;
    if (this.aiCtx.contested !== this.contested) this.aiCtx.contested = this.contested;
    setupSquads(this.aiCtx);
    for (const u of this.units) {
      if (!u.isPlayer) initAI(u, this.aiCtx);
    }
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
    this.hud.showToast(this.mapId === 'ridge' ? '抢下 A～E 五座据点，把红队 250 票打空！C 桥头院与桥下低沟是胜负手' : '抢下 A～D 四座据点，把红队 250 票打空！G 按住瞄准手雷落点', 3.4);
    this.engine.requestLock();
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
    this.hud.showToast(this.mapId === 'ridge' ? '新一局开始！A～E 五座据点重新洗牌' : '新一局开始！A～D 四座据点重新洗牌', 2.6);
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
    if (i < 0 || i >= MAP.points.length) return false;
    return this.pointOwner[i] === BLUE;
  }

  /** 部署选项显示名（HUD / 测试共用） */
  deployLabel(i: number): string {
    if (i === MAP.deployHome) return '西关基地';
    if (i === MAP.deployVanguard) return '与前锋同行（安全集结点）';
    if (i >= 0 && i < MAP.points.length) return `${MAP.points[i].id} ${MAP.points[i].desc}`;
    return '';
  }

  selectDeploy(i: number): void {
    if (this.state !== 'deploy') return;
    if (!this.canDeployAt(i)) {
      this.hud.showToast('只能空降到我方已占据点', 1.6);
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
    const drop = !isHome && !isVan;
    const tp = drop ? MAP.points[i] : null;
    const p = this.player;
    const ps = this.playerState;
    let pos: THREE.Vector3;
    const ridgeHomePs = this.mapId === 'ridge' ? (MAP.playerSpawn?.(BLUE) ?? ridgePlayerSpawn(BLUE)) : null;
    const hs = ridgeHomePs ? { x: ridgeHomePs.x, z: ridgeHomePs.z } : { x: -184, z: -4 };
    if (isHome) pos = this.findSpawn(hs.x, hs.z, 1.2, MAP.terrainHeight(hs.x, hs.z), 0.5);
    else if (isVan) pos = this.findSpawn(MAP.vanguardRally[0].x, MAP.vanguardRally[0].z, 2.6, MAP.terrainHeight(MAP.vanguardRally[0].x, MAP.vanguardRally[0].z), 1.2);
    else pos = this.findSpawn(tp!.x, tp!.z, 4.2, tp!.y, 1.6);
    p.pos.copy(pos);
    if (drop) p.pos.y = pos.y + 24;
    p.vel.set(0, 0, 0);
    p.alive = true;
    p.health = 100;
    // 空降保护覆盖整个缓降过程；基地/与前锋同行是地面安全出生，给 3s 保护
    p.spawnProtect = drop ? 4.8 : isVan ? 3.2 : 2.4;
    p.grounded = !drop;
    p.isChuting = drop;
    p.startle = 0;
    p.recoil = 0;
    p.moveAmt = 0;
    p.crouched = false;
    ps.crouch = false;
    ps.crouchAmt = 0;
    if (isHome || isVan) {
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
    ps.ammo.rifle = WEAPONS.rifle.magSize;
    ps.ammo.pistol = WEAPONS.pistol.magSize;
    ps.grenades = MAX_GRENADES;
    ps.grenadeCooldown = 0;
    ps.shake = 0;
    ps.bobAmt = 0;
    const rig = this.acquireRig(BLUE);
    setRigKind(rig, ps.weapon);
    rig.chute.visible = drop;
    rig.root.position.copy(p.pos);
    rig.root.rotation.y = p.yaw;
    rig.root.scale.set(1, 1, 1);
    rig.root.visible = true;
    p.rig = rig;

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
      this.updateSim(dtSim, time);
      this.updateDeathCamera(realDt);
      this.vmRoot.visible = false;
      if (this.deathTimer >= SLOWMO_REAL_TIME) this.enterDeploy();
    } else if (this.state === 'deploy') {
      this.updateSim(dtSim, time);
      this.updateDeployCamera();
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
        p.pos.x + rightX * bobX + (Math.random() - 0.5) * sh * 0.14,
        eyeY + bobY + (Math.random() - 0.5) * sh * 0.14,
        p.pos.z + rightZ * bobX + (Math.random() - 0.5) * sh * 0.14,
      );
      cam.rotation.set(ps.pitch + (Math.random() - 0.5) * sh * 0.035, ps.yaw + (Math.random() - 0.5) * sh * 0.035, 0, 'YXZ');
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
      cam.position.set(camX + (Math.random() - 0.5) * sh * 0.12, camY + (Math.random() - 0.5) * sh * 0.12, camZ + (Math.random() - 0.5) * sh * 0.12);
      cam.rotation.set(ps.pitch + (Math.random() - 0.5) * sh * 0.028, ps.yaw + (Math.random() - 0.5) * sh * 0.028, 0, 'YXZ');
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
    this.vm.rifle.visible = ps.weapon === 'rifle';
    this.vm.pistol.visible = ps.weapon === 'pistol';
    const adsK = ps.adsAmt;
    // ADS 时隐藏腰射装饰件（玩具镜筒 / 照门座）：实心模型不能挡在准星前
    const hideDecor = adsK > 0.5;
    for (const m of this.vm.adsHidden) m.visible = !hideDecor;
    // ADS 姿态：枪移到屏幕中线、前推离开相机，机械准星（照门两耳 + 准星柱顶 y=0.13/0.115 × 0.78）落在准星点下方约 12mm 处，不遮准星
    // 腰射 (0.26, -0.25, -0.56) → 开镜：步枪 (0, -0.113, -0.66) / 手枪 (0, -0.102, -0.52)
    const adsY = ps.weapon === 'rifle' ? -0.113 : -0.102;
    const adsZ = ps.weapon === 'rifle' ? -0.66 : -0.52;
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
    const wdef = WEAPONS[ps.weapon];
    const flash = this.vm.flashes[ps.weapon];
    const other = ps.weapon === 'rifle' ? 'pistol' : 'rifle';
    this.vm.flashes[other].visible = false;
    if (this.player.flashTimer > 0) {
      flash.visible = true;
      flash.rotation.z = Math.random() * 6.28;
      flash.scale.setScalar((wdef.id === 'rifle' ? 1 : 0.72) * randRange(0.8, 1.25));
      const fm = this.vm.flashMats[ps.weapon === 'rifle' ? 0 : 1];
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

  private updateDeployCamera(): void {
    const cam = this.engine.camera;
    this.setFov(56);
    this.setFog(620, 1300);
    if (this.mapId === 'ridge') { cam.position.set(0, 452, 214); cam.lookAt(0, 3, 4); }
    else { cam.position.set(0, 338, 98); cam.lookAt(0, 0, -4); }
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
    const a = Math.random() * Math.PI * 2;
    const rr = (Math.random() + Math.random()) * 0.5 * spread;
    return dir.addScaledVector(right, Math.cos(a) * rr).addScaledVector(up, Math.sin(a) * rr).normalize();
  }

  private handlePlayerInput(realDt: number, dt: number): void {
    const inp = this.engine.input;
    const ps = this.playerState;
    const p = this.player;
    if (!p.alive) return;
    if (!this.engine.aimReady) return;
    // 过渡态
    ps.cooldown.rifle = Math.max(0, ps.cooldown.rifle - dt);
    ps.cooldown.pistol = Math.max(0, ps.cooldown.pistol - dt);
    ps.grenadeCooldown = Math.max(0, ps.grenadeCooldown - dt);
    ps.spotCooldown = Math.max(0, ps.spotCooldown - dt);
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
    // 脱战回血：脱离受伤 4.5 秒后缓慢回满血
    if (p.health < 100 && this.time - p.lastDamageTime > REGEN_DELAY) p.health = Math.min(100, p.health + REGEN_RATE * dt);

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
    if (inp.pressed('Digit1')) this.switchWeapon('rifle');
    if (inp.pressed('Digit2')) this.switchWeapon('pistol');
    if (inp.pressed('KeyR')) this.startReload();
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
      let maxSpd = ps.ads ? ADS_SPEED : sprinting ? SPRINT_SPEED : WALK_SPEED;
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
    // 手雷自动补给：每 18s +1（上限 3）
    if (ps.grenades < MAX_GRENADES) {
      ps.nadeRegen += dt;
      if (ps.nadeRegen >= NADE_REGEN_INTERVAL) {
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
      (ps.crouch ? 0.62 : 1); // 蹲姿架枪更稳更准
    ps.gap = 3 + spreadNow * 330;
    p.aimPitch = clamp(ps.pitch * 0.6, -0.5, 0.5);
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
    if (unit.team === RED && Math.random() < 0.0) return false;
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
      (ps.crouch ? 0.62 : 1);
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
    const rk = lerp(1.2, 0.45, adsK) * (ps.crouch ? 0.85 : 1);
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
      if (dd < 26 && Math.random() < 0.55) alertAI(u, p.id, 0.5, 1.8);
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
  private addScore(pts: number, text: string, kind: 'kill' | 'head' | 'capture' | 'spot'): void {
    this.score += pts;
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
    const sHit = this.raycastSoldiers(origin, dir, worldT, shooter.team);
    let end: THREE.Vector3;
    if (sHit) {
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
    } else if (worldHit) {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, worldHit.t);
      if (Math.random() < 0.7) this.effects.spawnBurst(end, 0xd8d0bd, 2, 2.6, 0.07, 0.28, 9);
    } else {
      end = new THREE.Vector3().copy(origin).addScaledVector(dir, range);
    }
    const start = muzzle ?? origin;
    this.effects.spawnTracer(start, end, color, tracerSpeed, byPlayer ? 0.085 : 0.07);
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
    this.fireHitscan(unit, origin, dir, 12, 1.8, 78, color, 290, false, muzzle);
    const camPos = this.engine.camera.position;
    const dist = camPos.distanceTo(origin);
    if (dist < 78 && Math.random() < 0.8) this.sfx.shoot('ai', dist, this.panOf(origin) * 0.85);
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
    unit.health -= amount;
    unit.lastDamageTime = this.time;
    unit.startle = 1;
    // AI 被玩家/敌方打中后立刻警觉（把攻击者设为目标、缩短反应并转向压近）
    if (unit.ai && attacker && attacker !== unit && attacker.alive && attacker.team !== unit.team && this.state === 'playing') {
      alertAI(unit, attacker.id);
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
    victim.alive = false;
    victim.health = 0;
    victim.deaths++;
    victim.isChuting = false;
    victim.crouched = false;
    victim.spotT = 0;
    victim.bubbleT = 0;
    if (attacker && attacker !== victim) attacker.kills++;

    // 击杀掉 1 票
    this.tickets[victim.team] = Math.max(0, this.tickets[victim.team] - KILL_TICKET_COST);

    const attackerTeamCls = attacker && attacker.team === RED ? 'red' : 'blue';
    const victimTeamCls = victim.team === BLUE ? 'blue' : 'red';

    if (attacker && attacker.isPlayer && !victim.isPlayer) {
      this.hud.killPopup(opts.headshot ? `爆头击倒 ${victim.name}！` : `击倒 ${victim.name}`, opts.headshot);
      this.hud.feed(`<span class="blue">你</span> ${opts.headshot ? '爆头击倒' : '击倒'} <span class="red">${victim.name}</span>`);
      this.sfx.helmetDing(0, 0, opts.headshot);
      // 得分连跳：击倒 +100，爆头额外 +50
      this.addScore(SCORE_KILL, '击倒敌人', 'kill');
      if (opts.headshot) this.addScore(SCORE_HEAD, '爆头奖励', 'head');
    } else if (victim.isPlayer) {
      this.lastKiller = attacker ? (attacker === victim ? '自己的手雷' : attacker.name) : '战场流弹';
      this.killerId = attacker && attacker !== victim ? attacker.id : -1;
      this.hud.feed(`<span class="${attackerTeamCls}">${this.lastKiller}</span> 击倒 <span class="blue">你</span>`);
    } else if (attacker && Math.random() < 0.4) {
      this.hud.feed(`<span class="${attackerTeamCls}">${attacker.name}</span> 击倒 <span class="${victimTeamCls}">${victim.name}</span>`);
    }

    // 阵亡弹飞：布娃娃 + 飞头盔（击飞分级：普通 1× / 爆头 1.35× / 爆炸 2.5× 高空翻滚）
    if (victim.rig) {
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
      const angVel = new THREE.Vector3(randRange(-5.5, 5.5) * spinK, randRange(-3.5, 3.5) * spinK, randRange(-5.5, 5.5) * spinK);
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
      this.deathOrbit = Math.random() * Math.PI * 2;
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
      this.hud.syncPhase();
    } else {
      victim.respawnTimer = AI_RESPAWN_DELAY;
    }
    this.checkEnd();
  }

  private explode(pos: THREE.Vector3, team: Team, ownerIsPlayer: boolean, ownerId = -1): void {
    const RADIUS = 8.5;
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
      const dx = u.pos.x - pos.x;
      const dz = u.pos.z - pos.z;
      const dy = u.pos.y + 1.0 - pos.y;
      const d = Math.hypot(dx, dy, dz);
      if (d > RADIUS) continue;
      // 001D 伤害曲线：中心 150，3m≈95，5m≈55，7m≈20
      let dmg = 150 * Math.pow(clamp01(1 - d / RADIUS), 0.9);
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
    updateSquads(this.aiCtx, dt);

    // AI
    for (const u of this.units) {
      if (u.isPlayer) continue;
      if (u.alive) {
        updateAI(u, this.aiCtx, dt);
        u.spawnProtect = Math.max(0, u.spawnProtect - dt);
        // AI 脱战回血（同玩家规则，速度略慢）
        if (u.health < 100 && this.time - u.lastDamageTime > REGEN_DELAY) u.health = Math.min(100, u.health + REGEN_RATE_AI * dt);
      } else {
        u.respawnTimer -= dt;
        if (u.respawnTimer <= 0 && this.state !== 'result') this.spawnAIUnit(u);
      }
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
    // 特效与布娃娃
    this.effects.update(dt);
    this.updateCorpses(dt);

    // 占点与掉票
    this.updateConquest(dt);

    // 存活单位 rig 同步 + 程序化动画
    for (const u of this.units) {
      if (u.alive && u.rig) this.syncRigAlive(u, dt, time);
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
      if (this.pointOwner[i] === team && !this.contested[i]) owned.push(i);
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
    const basePos = (): THREE.Vector3 => {
      // 从基地朝战场内侧出生（换边 swap 时己方基地可能在东侧，不能写死按队伍方向偏移）
      const off = homeBase.x < 0 ? 8 : -8;
      return this.findSpawn(homeBase.x + off, homeBase.z, 3.2, MAP.terrainHeight(homeBase.x + off, homeBase.z), 1.2);
    };
    let pos: THREE.Vector3 | null = null;
    if (this.mapId === 'ridge') {
      if (!recentHit) {
        const cands = owned.filter((p) => p !== home || Math.random() < 0.45);
        const shuffled = cands.sort(() => Math.random() - 0.5);
        for (const pick of shuffled) {
          const tp = MAP.points[pick];
          if (safeAt(tp.x, tp.z)) {
            const spy = this.findSpawn(tp.x, tp.z, 4.6, MAP.terrainHeight(tp.x, tp.z), 1.6);
            if (safeAt(spy.x, spy.z)) { pos = spy; break; }
          }
        }
      }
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
            const off = Math.random() * Math.PI * 2;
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
    } else if (owned.length === 0 || !owned.includes(home) && owned.length > 0 && Math.random() < 0.35) {
      pos = this.findSpawn(homeBase.x + (team === BLUE ? 8 : -8), homeBase.z, 3.2, 0.5, 1.2);
    } else if (owned.includes(home) && Math.random() < 0.45) {
      const tp = MAP.points[home];
      pos = this.findSpawn(tp.x, tp.z, 4.6, tp.y, 1.6);
    } else {
      const pick = owned[Math.floor(Math.random() * owned.length)];
      const tp = MAP.points[pick];
      pos = this.findSpawn(tp.x, tp.z, 4.6, tp.y, 1.6);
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
    rig.chute.visible = false;
    rig.root.position.copy(u.pos);
    rig.root.rotation.y = u.yaw;
    rig.root.scale.set(1, 1, 1);
    rig.root.visible = true;
    u.rig = rig;
    initAI(u, this.aiCtx);
  }

  private updateConquest(dt: number): void {
    for (let i = 0; i < MAP.points.length; i++) {
      const tp = MAP.points[i];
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
      if (playerIn && capT === BLUE && c > prev + 1e-6 && c < 0.995) this.sfx.captureTick(true);
    }

    // 每 2 秒按据点差压制掉票
    this.bleedTimer += dt;
    if (this.bleedTimer >= BLEED_INTERVAL) {
      this.bleedTimer -= BLEED_INTERVAL;
      let bluePts = 0;
      let redPts = 0;
      for (let i = 0; i < MAP.points.length; i++) {
        if (this.pointOwner[i] === BLUE) bluePts++;
        else if (this.pointOwner[i] === RED) redPts++;
      }
      if (bluePts > redPts) this.tickets[RED] = Math.max(0, this.tickets[RED] - (bluePts - redPts));
      else if (redPts > bluePts) this.tickets[BLUE] = Math.max(0, this.tickets[BLUE] - (redPts - bluePts));
      this.checkEnd();
    }
  }

  private onPointCaptured(i: number, team: Team, playerInvolved: boolean): void {
    const p = MAP.points[i];
    if (playerInvolved) this.player.captures++;
    if (team === BLUE) {
      this.sfx.capture();
      this.hud.showToast(`蓝队占领了 ${p.id} ${p.desc}！`, 2.6);
      if (playerInvolved) {
        this.hud.feed(`<span class="blue">你</span> 协助占领了据点 <b>${p.id}</b>`);
        this.addScore(SCORE_CAPTURE, '占领据点', 'capture');
      }
    } else {
      this.sfx.captureEnemy();
      this.hud.showToast(`红队占领了 ${p.id} ${p.desc}`, 2.6);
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
      rig.flash.rotation.z = Math.random() * 6.28;
    } else {
      rig.flash.visible = false;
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

  private enterDeploy(): void {
    if (this.state !== 'dead') return;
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
    this.deploySelection = best;
    this.hud.syncPhase();
    this.sfx.ui();
  }

  private checkEnd(): void {
    if (this.state === 'result') return;
    const tb = this.tickets[BLUE];
    const tr = this.tickets[RED];
    if (tb > 0 && tr > 0) return;
    const countPts = (team: Team) => {
      let n = 0;
      for (let i = 0; i < MAP.points.length; i++) if (this.pointOwner[i] === team) n++;
      return n;
    };
    let winner: Team;
    if (tb <= 0 && tr <= 0) winner = countPts(BLUE) >= countPts(RED) ? BLUE : RED;
    else winner = tb <= 0 ? RED : BLUE;
    const loser: Team = winner === BLUE ? RED : BLUE;
    this.state = 'result';
    this.paused = false;
    this.timeScale = 1;
    this.playerState.chuting = false;
    this.player.isChuting = false;
    this.engine.input.reset();
    this.engine.exitLock();
    this.vmRoot.visible = false;
    this.sfx.sting(winner === BLUE);
    this.hud.showResult({
      win: winner === BLUE,
      reason: `${TEAM_NAMES[loser]}兵力票归零`,
      duration: this.matchTime,
    });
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
      deployLabel: this.deploySelection >= 0 ? this.deployLabel(this.deploySelection) : '',
      deployOptions: [
        ...MAP.points.map((p, i) => ({ i, id: p.id, label: this.deployLabel(i), allowed: this.canDeployAt(i) })),
        { i: MAP.deployHome, id: '基地', label: this.deployLabel(MAP.deployHome), allowed: true },
        { i: MAP.deployVanguard, id: '前锋', label: this.deployLabel(MAP.deployVanguard), allowed: true },
      ],
      // ---- WOBBLE-001E：小队 / 反攻提示 / 行为证据 ----
      squads: (this.aiCtx.squads ?? []).map((s) => ({
        id: s.id, name: s.name, team: s.team, lane: s.lane, task: s.task, target: s.targetPoint,
        entry: s.entryNode, routeVersion: s.routeVersion, routeLen: s.route.length,
        alive: s.memberIds.filter((id) => this.units[id]?.alive).length, members: s.memberIds.slice(),
        x: Math.round(s.anchorX), z: Math.round(s.anchorZ), guardUntil: Math.round(s.guardUntil * 10) / 10,
      })),
      squadLogs: {
        stuck: (this.aiCtx.stuckLog ?? []).slice(-40),
        reinforce: (this.aiCtx.reinforceLog ?? []).slice(-40),
        flank: (this.aiCtx.flankLog ?? []).slice(-40),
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
    units: [number, number, number, number, number][];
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
          x: Math.round(q.anchorX), z: Math.round(q.anchorZ),
        })),
        units: this.units.filter((u) => !u.isPlayer).map((u) => [
          u.id, u.team, Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0,
        ]),
      });
    }
  }
  this.paused = wasPaused;
  const out = {
    duration: Math.round(this.time * 10) / 10,
    samples,
    stats: { ...this.aiCtx.stats },
    stuckLog: this.aiCtx.stuckLog ?? [],
    reinforceLog: this.aiCtx.reinforceLog ?? [],
    flankLog: this.aiCtx.flankLog ?? [],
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