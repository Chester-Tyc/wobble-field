import * as THREE from 'three';
import {
  COLORS,
  TEAM_UNIFORM,
  TEAM_UNIFORM_DARK,
  TEAM_HELMET,
  TEAM_ACCENT,
  type Team,
} from './config';
import { clamp } from './math';

export type WeaponKind = 'rifle' | 'pistol';

export interface Rig {
  team: Team;
  kind: WeaponKind;
  root: THREE.Group;
  wobble: THREE.Group;
  torso: THREE.Group;
  head: THREE.Group;
  helmet: THREE.Group;
  armL: THREE.Group;
  armR: THREE.Group;
  legL: THREE.Group;
  legR: THREE.Group;
  weaponRoot: THREE.Group;
  weaponRifle: THREE.Group;
  weaponPistol: THREE.Group;
  muzzle: THREE.Object3D;
  flash: THREE.Mesh;
  muzzles: Record<WeaponKind, THREE.Object3D>;
  flashes: Record<WeaponKind, THREE.Mesh>;
  eyes: THREE.Mesh[];
  pupils: THREE.Mesh[];
  mats: THREE.MeshLambertMaterial[];
  basicMats: THREE.MeshBasicMaterial[];
  flashMats: THREE.MeshBasicMaterial[];
  chute: THREE.Group;
  seed: number;
}

const BOX = new THREE.BoxGeometry(1, 1, 1);
const SPHERE = new THREE.SphereGeometry(1, 8, 6);
const SPHERE_LO = new THREE.SphereGeometry(1, 7, 5);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 8);
const LEG_GEO = new THREE.CapsuleGeometry(0.125, 0.55, 3, 6);
const ARM_GEO = new THREE.CapsuleGeometry(0.095, 0.42, 3, 6);
const DOME_GEO = new THREE.SphereGeometry(0.35, 10, 6, 0, Math.PI * 2, 0, Math.PI * 0.56);
const BRIM_GEO = new THREE.CylinderGeometry(0.37, 0.41, 0.07, 10);
const FLASH_GEO = new THREE.OctahedronGeometry(0.16, 0);
const CHUTE_GEO = new THREE.SphereGeometry(2.7, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.5);
const CHUTE_IN_GEO = new THREE.SphereGeometry(2.35, 10, 4, 0, Math.PI * 2, 0, Math.PI * 0.44);

const GUN_METAL = COLORS.gunMetal;
const GUN_DARK = 0x3c424c;
const GUN_DARKER = 0x2f343c;
const GUN_WOOD = COLORS.gunWood;
const BOOT_COLOR = 0x3a3f47;
const LENS_COLOR = 0x74c7ff;
const MOUTH_COLOR = 0x8a4a3a;

/* ============================================================================
 * 零件合并：把同一刚体上的多个静态零件合并成 1 个顶点色网格（大幅降低 draw calls）
 * ========================================================================== */

const _sm = new THREE.Matrix4();
const _sn = new THREE.Matrix3();
const _sp = new THREE.Vector3();
const _sq = new THREE.Quaternion();
const _ss = new THREE.Vector3();
const _se = new THREE.Euler();
const _sv = new THREE.Vector3();
const _sc = new THREE.Color();
const _arrCache = new WeakMap<THREE.BufferGeometry, { p: Float32Array; n: Float32Array }>();

function arraysOf(geo: THREE.BufferGeometry): { p: Float32Array; n: Float32Array } {
  let e = _arrCache.get(geo);
  if (!e) {
    const ng = geo.index ? geo.toNonIndexed() : geo;
    e = {
      p: (ng.attributes.position as THREE.BufferAttribute).array as Float32Array,
      n: (ng.attributes.normal as THREE.BufferAttribute).array as Float32Array,
    };
    _arrCache.set(geo, e);
  }
  return e;
}

interface MergePart {
  geo: THREE.BufferGeometry;
  color: number;
  x?: number;
  y?: number;
  z?: number;
  sx?: number;
  sy?: number;
  sz?: number;
  rx?: number;
  ry?: number;
  rz?: number;
}

function mergeParts(parts: MergePart[]): THREE.BufferGeometry {
  const pos: number[] = [];
  const nor: number[] = [];
  const col: number[] = [];
  for (const pt of parts) {
    const { p, n } = arraysOf(pt.geo);
    _sp.set(pt.x ?? 0, pt.y ?? 0, pt.z ?? 0);
    _se.set(pt.rx ?? 0, pt.ry ?? 0, pt.rz ?? 0);
    _sq.setFromEuler(_se);
    _ss.set(pt.sx ?? 1, pt.sy ?? 1, pt.sz ?? 1);
    _sm.compose(_sp, _sq, _ss);
    _sn.getNormalMatrix(_sm);
    _sc.setHex(pt.color);
    for (let i = 0; i < p.length; i += 3) {
      _sv.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(_sm);
      pos.push(_sv.x, _sv.y, _sv.z);
      _sv.set(n[i], n[i + 1], n[i + 2]).applyMatrix3(_sn).normalize();
      nor.push(_sv.x, _sv.y, _sv.z);
      col.push(_sc.r, _sc.g, _sc.b);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeBoundingSphere();
  return g;
}

/** 合并网格专用材质（每个 rig / 视角模型各一份，便于淡出透明度独立控制） */
function vcMaterial(mats?: THREE.MeshLambertMaterial[]): THREE.MeshLambertMaterial {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  if (mats) mats.push(m);
  return m;
}

/* ============================================================================
 * 玩具枪（合并为 1 个网格 + 独立枪口焰）
 * ========================================================================== */

/** 第一人称武器模型返回结构：scope / sightBlock 在 ADS 时由 Game 隐藏，避免实心镜筒/照门座挡住准星 */
function buildRifle(
  mats: THREE.MeshLambertMaterial[],
  flashMats: THREE.MeshBasicMaterial[],
): { group: THREE.Group; muzzle: THREE.Object3D; flash: THREE.Mesh; scope: THREE.Mesh; sightBlock: THREE.Mesh } {
  const group = new THREE.Group();
  // 机匣 / 枪管 / 护木 / 枪托 / 弹匣 / 握把 / 机械准星（整体约放大 1.25 倍）
  const geo = mergeParts([
    { geo: BOX, color: GUN_DARK, sx: 0.12, sy: 0.16, sz: 0.68, z: 0.06 },
    { geo: CYL, color: GUN_DARKER, sx: 0.036, sy: 0.56, sz: 0.036, y: 0.02, z: 0.66, rx: Math.PI / 2 },
    { geo: BOX, color: GUN_WOOD, sx: 0.1, sy: 0.12, sz: 0.36, y: -0.005, z: 0.44 },
    { geo: BOX, color: GUN_WOOD, sx: 0.11, sy: 0.17, sz: 0.36, y: -0.03, z: -0.44 },
    { geo: BOX, color: GUN_DARKER, sx: 0.085, sy: 0.3, sz: 0.15, y: -0.2, z: 0.08, rx: 0.28 },
    { geo: BOX, color: GUN_DARKER, sx: 0.085, sy: 0.22, sz: 0.11, y: -0.17, z: -0.14, rx: -0.32 },
    // 机械瞄具（ADS 照门缺口 + 准星柱）：顶部 y=0.13 与 ADS 视轴对齐
    { geo: BOX, color: GUN_DARKER, sx: 0.018, sy: 0.07, sz: 0.035, y: 0.095, z: 0.88 },
    { geo: BOX, color: GUN_DARKER, sx: 0.016, sy: 0.052, sz: 0.04, x: -0.032, y: 0.104, z: -0.045 },
    { geo: BOX, color: GUN_DARKER, sx: 0.016, sy: 0.052, sz: 0.04, x: 0.032, y: 0.104, z: -0.045 },
  ]);
  const body = new THREE.Mesh(geo, vcMaterial(mats));
  body.castShadow = true;
  group.add(body);
  // 玩具镜筒 + 照门座：独立网格，开镜（ADS）时隐藏，专供腰射外观
  const scope = new THREE.Mesh(
    mergeParts([{ geo: CYL, color: GUN_DARK, sx: 0.055, sy: 0.2, sz: 0.055, y: 0.17, z: 0.06, rx: Math.PI / 2 }]),
    vcMaterial(mats),
  );
  scope.castShadow = true;
  group.add(scope);
  const sightBlock = new THREE.Mesh(
    mergeParts([{ geo: BOX, color: GUN_DARKER, sx: 0.055, sy: 0.08, sz: 0.2, y: 0.12, z: 0.05 }]),
    vcMaterial(mats),
  );
  sightBlock.castShadow = true;
  group.add(sightBlock);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.02, 0.96);
  group.add(muzzle);
  const fmat = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, depthWrite: false });
  flashMats.push(fmat);
  const flash = new THREE.Mesh(FLASH_GEO, fmat);
  flash.position.copy(muzzle.position);
  flash.visible = false;
  group.add(flash);
  return { group, muzzle, flash, scope, sightBlock };
}

function buildPistol(
  mats: THREE.MeshLambertMaterial[],
  flashMats: THREE.MeshBasicMaterial[],
): { group: THREE.Group; muzzle: THREE.Object3D; flash: THREE.Mesh } {
  const group = new THREE.Group();
  const geo = mergeParts([
    { geo: BOX, color: GUN_METAL, sx: 0.1, sy: 0.15, sz: 0.42, y: 0.02, z: 0.12 },
    { geo: BOX, color: GUN_DARKER, sx: 0.09, sy: 0.26, sz: 0.13, y: -0.16, z: -0.02, rx: -0.25 },
    { geo: CYL, color: GUN_DARKER, sx: 0.04, sy: 0.14, sz: 0.04, y: 0.03, z: 0.38, rx: Math.PI / 2 },
    // 机械瞄具：准星 + 照门两耳（顶部 y=0.115，与 ADS 视轴对齐）
    { geo: BOX, color: GUN_DARKER, sx: 0.016, sy: 0.03, sz: 0.03, y: 0.1, z: 0.28 },
    { geo: BOX, color: GUN_DARKER, sx: 0.014, sy: 0.024, sz: 0.03, x: -0.03, y: 0.103, z: -0.06 },
    { geo: BOX, color: GUN_DARKER, sx: 0.014, sy: 0.024, sz: 0.03, x: 0.03, y: 0.103, z: -0.06 },
  ]);
  const body = new THREE.Mesh(geo, vcMaterial(mats));
  body.castShadow = true;
  group.add(body);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, 0.03, 0.48);
  group.add(muzzle);
  const fmat = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, depthWrite: false });
  flashMats.push(fmat);
  const flash = new THREE.Mesh(FLASH_GEO, fmat);
  flash.position.copy(muzzle.position);
  flash.scale.setScalar(0.7);
  flash.visible = false;
  group.add(flash);
  return { group, muzzle, flash };
}

/* ============================================================================
 * 玩具兵拼装
 * ========================================================================== */

/** 拼装低模玩具兵：大豆豆眼 + 晃动头盔 + 放大 1.25 倍的玩具枪（各刚体已合并网格） */
export function buildRig(team: Team, kind: WeaponKind = 'rifle', seed = Math.random() * 10): Rig {
  const mats: THREE.MeshLambertMaterial[] = [];
  const basicMats: THREE.MeshBasicMaterial[] = [];
  const flashMats: THREE.MeshBasicMaterial[] = [];
  const uniform = TEAM_UNIFORM[team];
  const uniformDark = TEAM_UNIFORM_DARK[team];
  const helmetColor = TEAM_HELMET[team];
  const accent = TEAM_ACCENT[team];
  const skin = COLORS.skin;
  const dark = COLORS.dark;

  const eyeMat = new THREE.MeshLambertMaterial({ color: COLORS.white, emissive: 0x464646, flatShading: true });
  mats.push(eyeMat);
  const pupilMat = new THREE.MeshBasicMaterial({ color: COLORS.black });
  basicMats.push(pupilMat);

  const root = new THREE.Group();
  const wobble = new THREE.Group();
  root.add(wobble);

  const mesh = (geo: THREE.BufferGeometry, mat: THREE.Material, sx: number, sy: number, sz: number, x: number, y: number, z: number, parent: THREE.Object3D) => {
    const m = new THREE.Mesh(geo, mat);
    m.scale.set(sx, sy, sz);
    m.position.set(x, y, z);
    m.castShadow = true;
    parent.add(m);
    return m;
  };
  const merged = (parts: MergePart[], parent: THREE.Object3D, cast = true): THREE.Mesh => {
    const m = new THREE.Mesh(mergeParts(parts), vcMaterial(mats));
    m.castShadow = cast;
    parent.add(m);
    return m;
  };

  // ---- 腿（髋部枢轴）：胶囊腿 + 靴子合并 ----
  const legL = new THREE.Group();
  legL.position.set(-0.17, 0.86, 0);
  wobble.add(legL);
  merged(
    [
      { geo: LEG_GEO, color: uniformDark, y: -0.4 },
      { geo: BOX, color: BOOT_COLOR, sx: 0.26, sy: 0.17, sz: 0.42, y: -0.78, z: 0.07 },
    ],
    legL,
  );
  const legR = new THREE.Group();
  legR.position.set(0.17, 0.86, 0);
  wobble.add(legR);
  merged(
    [
      { geo: LEG_GEO, color: uniformDark, y: -0.4 },
      { geo: BOX, color: BOOT_COLOR, sx: 0.26, sy: 0.17, sz: 0.42, y: -0.78, z: 0.07 },
    ],
    legR,
  );

  // ---- 躯干：6 个方块合并 ----
  const torso = new THREE.Group();
  torso.position.set(0, 0.86, 0);
  wobble.add(torso);
  merged(
    [
      { geo: BOX, color: uniform, sx: 0.64, sy: 0.64, sz: 0.44, y: 0.3 },
      { geo: BOX, color: dark, sx: 0.67, sy: 0.1, sz: 0.47, y: 0.0 },
      { geo: BOX, color: accent, sx: 0.15, sy: 0.13, sz: 0.34, x: -0.4, y: 0.55 },
      { geo: BOX, color: accent, sx: 0.15, sy: 0.13, sz: 0.34, x: 0.4, y: 0.55 },
      { geo: BOX, color: uniformDark, sx: 0.4, sy: 0.42, sz: 0.2, y: 0.34, z: -0.31 },
      { geo: BOX, color: uniformDark, sx: 0.34, sy: 0.16, sz: 0.05, y: 0.36, z: 0.23 },
    ],
    torso,
  );

  // ---- 头部（大豆豆眼 + 小嘴）----
  const head = new THREE.Group();
  head.position.set(0, 0.62, 0);
  torso.add(head);
  merged(
    [
      { geo: SPHERE, color: skin, sx: 0.29, sy: 0.29, sz: 0.29, y: 0.14 },
      { geo: BOX, color: MOUTH_COLOR, sx: 0.1, sy: 0.035, sz: 0.04, y: 0.05, z: 0.275 },
    ],
    head,
    false,
  );
  const eyes: THREE.Mesh[] = [];
  const pupils: THREE.Mesh[] = [];
  for (const sx of [-1, 1]) {
    const eye = mesh(SPHERE, eyeMat, 0.105, 0.105, 0.105, sx * 0.105, 0.16, 0.235, head);
    eye.castShadow = false;
    eyes.push(eye);
    const pupil = mesh(SPHERE_LO, pupilMat, 0.05, 0.05, 0.05, sx * 0.105, 0.16, 0.322, head);
    pupil.castShadow = false;
    pupils.push(pupil);
  }

  // ---- 头盔（会晃）：盔顶 + 盔檐 + 护目镜 + 镜片合并为 1 个网格 ----
  const helmet = new THREE.Group();
  helmet.position.set(0, 0.29, 0);
  head.add(helmet);
  merged(
    [
      { geo: DOME_GEO, color: helmetColor },
      { geo: BRIM_GEO, color: helmetColor, y: -0.07, sz: 1.04 },
      { geo: BOX, color: GUN_DARKER, sx: 0.46, sy: 0.1, sz: 0.1, y: 0.03, z: 0.31 },
      { geo: BOX, color: LENS_COLOR, sx: 0.15, sy: 0.1, sz: 0.06, x: -0.11, y: 0.03, z: 0.355 },
      { geo: BOX, color: LENS_COLOR, sx: 0.15, sy: 0.1, sz: 0.06, x: 0.11, y: 0.03, z: 0.355 },
    ],
    helmet,
  );

  // ---- 手臂（胶囊 + 手部圆球合并）----
  const armL = new THREE.Group();
  armL.position.set(-0.43, 0.54, 0);
  torso.add(armL);
  merged(
    [
      { geo: ARM_GEO, color: uniform, y: -0.3 },
      { geo: SPHERE_LO, color: skin, sx: 0.1, sy: 0.1, sz: 0.1, y: -0.64 },
    ],
    armL,
  );
  const armR = new THREE.Group();
  armR.position.set(0.43, 0.54, 0);
  torso.add(armR);
  merged(
    [
      { geo: ARM_GEO, color: uniform, y: -0.3 },
      { geo: SPHERE_LO, color: skin, sx: 0.1, sy: 0.1, sz: 0.1, y: -0.64 },
    ],
    armR,
  );

  // 武器挂在右手，预旋转抵消手臂抬起角
  const weaponRoot = new THREE.Group();
  weaponRoot.position.set(0, -0.64, 0.08);
  weaponRoot.rotation.x = 1.25;
  armR.add(weaponRoot);
  const rifle = buildRifle(mats, flashMats);
  const pistol = buildPistol(mats, flashMats);
  rifle.group.position.set(0, -0.04, 0.08);
  pistol.group.position.set(0, -0.04, 0.12);
  weaponRoot.add(rifle.group);
  weaponRoot.add(pistol.group);

  // ---- 降落伞（空降时显示）----
  const chute = new THREE.Group();
  const canopyMat = new THREE.MeshLambertMaterial({
    color: team === 0 ? 0x2f7bff : 0xff5a4a,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const canopyMat2 = new THREE.MeshLambertMaterial({ color: 0xf6f7f9, flatShading: true, side: THREE.DoubleSide });
  const dome = new THREE.Mesh(CHUTE_GEO, canopyMat);
  dome.scale.y = 0.66;
  dome.position.y = 5.3;
  dome.castShadow = true;
  chute.add(dome);
  const domeIn = new THREE.Mesh(CHUTE_IN_GEO, canopyMat2);
  domeIn.scale.y = 0.6;
  domeIn.position.y = 5.12;
  chute.add(domeIn);
  const stringMat = new THREE.MeshBasicMaterial({ color: 0x3a3f47 });
  for (const s of [-1, 1]) {
    const st1 = new THREE.Mesh(CYL, stringMat);
    st1.scale.set(0.022, 4.1, 0.022);
    st1.position.set(s * 1.05, 3.25, 0);
    st1.rotation.z = s * 0.52;
    chute.add(st1);
    const st2 = new THREE.Mesh(CYL, stringMat);
    st2.scale.set(0.022, 4.1, 0.022);
    st2.position.set(0, 3.25, s * 1.05);
    st2.rotation.x = -s * 0.52;
    chute.add(st2);
  }
  chute.visible = false;
  root.add(chute);

  const rig: Rig = {
    team,
    kind,
    root,
    wobble,
    torso,
    head,
    helmet,
    armL,
    armR,
    legL,
    legR,
    weaponRoot,
    weaponRifle: rifle.group,
    weaponPistol: pistol.group,
    muzzle: rifle.muzzle,
    flash: rifle.flash,
    muzzles: { rifle: rifle.muzzle, pistol: pistol.muzzle },
    flashes: { rifle: rifle.flash, pistol: pistol.flash },
    eyes,
    pupils,
    mats,
    basicMats,
    flashMats,
    chute,
    seed,
  };
  setRigKind(rig, kind);
  resetRigPose(rig);
  return rig;
}

export interface Viewmodel {
  group: THREE.Group;
  rifle: THREE.Group;
  pistol: THREE.Group;
  /** 开镜时要隐藏的腰射装饰件（玩具镜筒 / 照门座） */
  adsHidden: THREE.Mesh[];
  muzzles: Record<WeaponKind, THREE.Object3D>;
  flashes: Record<WeaponKind, THREE.Mesh>;
  mats: THREE.MeshLambertMaterial[];
  flashMats: THREE.MeshBasicMaterial[];
}

/** 第一人称右下角手持武器模型（与士兵手里的玩具枪同款） */
export function buildViewmodel(): Viewmodel {
  const mats: THREE.MeshLambertMaterial[] = [];
  const flashMats: THREE.MeshBasicMaterial[] = [];
  const group = new THREE.Group();
  const rifle = buildRifle(mats, flashMats);
  const pistol = buildPistol(mats, flashMats);
  group.add(rifle.group);
  group.add(pistol.group);
  return {
    group,
    rifle: rifle.group,
    pistol: pistol.group,
    adsHidden: [rifle.scope, rifle.sightBlock],
    muzzles: { rifle: rifle.muzzle, pistol: pistol.muzzle },
    flashes: { rifle: rifle.flash, pistol: pistol.flash },
    mats,
    flashMats,
  };
}

export function setRigKind(rig: Rig, kind: WeaponKind): void {
  rig.kind = kind;
  rig.weaponRifle.visible = kind === 'rifle';
  rig.weaponPistol.visible = kind === 'pistol';
  rig.muzzle = rig.muzzles[kind];
  rig.flash = rig.flashes[kind];
  const other = kind === 'rifle' ? 'pistol' : 'rifle';
  rig.flashes[other].visible = false;
}

export function setRigOpacity(rig: Rig, o: number): void {
  const clamped = clamp(o, 0, 1);
  const transparent = clamped < 0.999;
  for (const m of rig.mats) {
    if (m.transparent !== transparent) {
      m.transparent = transparent;
      m.needsUpdate = true;
    }
    m.opacity = clamped;
  }
  for (const m of rig.basicMats) {
    if (m.transparent !== transparent) {
      m.transparent = transparent;
      m.needsUpdate = true;
    }
    m.opacity = clamped;
  }
}

/** 恢复待机姿态（回收复用 / 重置时调用） */
export function resetRigPose(rig: Rig): void {
  rig.root.quaternion.identity();
  rig.root.rotation.set(0, 0, 0);
  rig.wobble.rotation.set(0, 0, 0);
  rig.wobble.position.set(0, 0, 0);
  rig.torso.rotation.set(0, 0, 0);
  rig.head.rotation.set(0, 0, 0);
  rig.helmet.rotation.set(0, 0, 0);
  rig.helmet.position.set(0, 0.29, 0);
  rig.armL.rotation.set(-1.05, 0, 0.45);
  rig.armR.rotation.set(-1.25, 0, -0.2);
  rig.legL.rotation.set(0, 0, 0);
  rig.legR.rotation.set(0, 0, 0);
  for (const e of rig.eyes) e.scale.setScalar(0.105);
  for (const p of rig.pupils) {
    p.scale.setScalar(0.05);
    p.position.z = 0.322;
  }
  rig.chute.visible = false;
  rig.flash.visible = false;
  setRigOpacity(rig, 1);
}

export interface AliveAnim {
  phase: number;
  moveAmt: number;
  time: number;
  recoil: number;
  startle: number;
  aimPitch: number;
}

/** 活着时的轻量程序化晃动：企鹅摇摆跑、倾斜转弯、开枪后仰、瞪大眼 */
export function animateRigAlive(rig: Rig, a: AliveAnim): void {
  const s = Math.sin(a.phase);
  const c = Math.cos(a.phase);
  const m = clamp(a.moveAmt, 0, 1.35);
  const id = rig.seed;

  // 企鹅式左右摇摆 + 前倾
  rig.wobble.rotation.z = s * (0.1 + 0.22 * m) + Math.sin(a.time * 1.6 + id) * 0.025;
  rig.wobble.rotation.x = 0.05 + 0.15 * Math.min(1, m) - a.recoil * 0.22;
  rig.wobble.position.y = Math.abs(c) * 0.085 * m + (m < 0.08 ? Math.sin(a.time * 2.1 + id) * 0.015 : 0);

  // 短腿交替蹬
  rig.legL.rotation.x = s * 0.92 * m;
  rig.legR.rotation.x = -s * 0.92 * m;

  // 左臂托枪、右臂持枪 + 后坐力
  rig.armL.rotation.x = -1.02 + s * 0.22 * m;
  rig.armL.rotation.z = 0.46;
  rig.armR.rotation.x = -1.25 - a.recoil * 0.32 + Math.sin(a.time * 1.8 + id) * 0.02;
  rig.armR.rotation.z = -0.2;
  rig.weaponRoot.rotation.x = 1.25 + a.recoil * 0.12 + a.aimPitch * 0.5;

  // 歪头 + 抬头/低头瞄准
  rig.head.rotation.x = -a.recoil * 0.12 + clamp(a.aimPitch * 0.35, -0.4, 0.4);
  rig.head.rotation.z = -s * 0.14 * m + Math.sin(a.time * 1.3 + id) * 0.035;
  rig.head.rotation.y = Math.sin(a.time * 0.9 + id * 2) * 0.08 * (1 - Math.min(1, m));

  // 弹簧感头盔
  rig.helmet.rotation.z = Math.sin(a.phase * 1.05 + 0.7 + id) * (0.1 + 0.16 * m) + Math.sin(a.time * 3.1 + id) * 0.025;
  rig.helmet.rotation.x = -a.recoil * 0.22 + Math.sin(a.phase * 2 + id) * 0.05 * m;
  rig.helmet.position.y = 0.29 + Math.abs(Math.sin(a.phase * 1.0 + 0.4)) * 0.024 * m;

  // 豆豆眼：受击/爆炸瞬间瞪大
  const es = 1 + a.startle * 0.55;
  for (const e of rig.eyes) e.scale.setScalar(0.105 * es);
  for (const p of rig.pupils) {
    p.scale.setScalar(0.05 * (1 + a.startle * 0.4));
    p.position.z = 0.322 + a.startle * 0.035;
  }
}