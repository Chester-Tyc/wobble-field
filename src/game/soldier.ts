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
import { visualRandom } from './visualRng';

export type WeaponKind = 'rifle' | 'carbine' | 'lmg' | 'dmr' | 'smg' | 'rpg' | 'pistol';
export const WEAPON_KINDS: WeaponKind[] = ['rifle', 'carbine', 'lmg', 'dmr', 'smg', 'rpg', 'pistol'];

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
  /** WOBBLE-029：每件武器独立模型（rifle/carbine/lmg/dmr/smg/rpg/pistol） */
  weapons: Record<WeaponKind, THREE.Group>;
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
  /** WOBBLE-007 远景 LOD：>50m 时用 1 个合并剪影网格代替 10+ 个部件网格 */
  lodFar: THREE.Mesh;
  /** 伞绳：上端固定在伞衣内缘，下端收拢到人物双手/肩部挂点，随人物摆动实时重连（不再向下发散） */
  chuteLines: { mesh: THREE.Mesh; top: THREE.Vector3; anchor: THREE.Vector3 }[];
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
interface GunBuild {
  group: THREE.Group;
  muzzle: THREE.Object3D;
  flash: THREE.Mesh;
  flashMat: THREE.MeshBasicMaterial;
  /** 仅第一人称 ADS 需要隐藏的装饰网格（镜筒/照门座等） */
  decor: THREE.Mesh[];
}

/** WOBBLE-029：每件武器独立轮廓（按兵种主武器 + 手枪 + RPG） */
function buildGun(kind: WeaponKind, mats: THREE.MeshLambertMaterial[], flashMats: THREE.MeshBasicMaterial[], cast = true): GunBuild {
  if (kind === 'pistol') {
    const p = buildPistol(mats, flashMats, cast);
    return { group: p.group, muzzle: p.muzzle, flash: p.flash, flashMat: flashMats[flashMats.length - 1], decor: [] };
  }
  if (kind === 'rifle') {
    const r = buildRifle(mats, flashMats, cast);
    return { group: r.group, muzzle: r.muzzle, flash: r.flash, flashMat: flashMats[flashMats.length - 1], decor: [r.scope, r.sightBlock] };
  }
  const group = new THREE.Group();
  const decor: THREE.Mesh[] = [];
  let parts: MergePart[] = [];
  let muzzleY = 0.02;
  let muzzleZ = 0.9;
  if (kind === 'carbine') {
    // 医疗兵卡宾：短枪管 + 短直弹匣 + 白色顶条/红十字医疗标识 + 折叠短托
    parts = [
      { geo: BOX, color: GUN_DARK, sx: 0.115, sy: 0.15, sz: 0.5, z: 0.02 },
      { geo: CYL, color: GUN_DARKER, sx: 0.034, sy: 0.36, sz: 0.034, y: 0.02, z: 0.44, rx: Math.PI / 2 },
      { geo: BOX, color: GUN_WOOD, sx: 0.095, sy: 0.11, sz: 0.26, y: -0.005, z: 0.3 },
      { geo: BOX, color: 0xf2f2ee, sx: 0.105, sy: 0.035, sz: 0.2, y: 0.086, z: 0.02 },
      { geo: BOX, color: 0xd94a3c, sx: 0.1, sy: 0.016, sz: 0.055, y: 0.1, z: 0.0 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.26, sz: 0.13, y: -0.18, z: 0.03, rx: 0.2 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.2, sz: 0.1, y: -0.15, z: -0.12, rx: -0.3 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.14, sz: 0.24, y: -0.02, z: -0.32 },
      { geo: BOX, color: GUN_DARKER, sx: 0.018, sy: 0.06, sz: 0.03, y: 0.095, z: 0.58 },
    ];
    muzzleZ = 0.64;
  } else if (kind === 'lmg') {
    // 支援机枪：厚重机匣 + 长重枪管 + 喇叭口消焰器 + 圆盘弹鼓 + 两脚架
    parts = [
      { geo: BOX, color: GUN_DARK, sx: 0.15, sy: 0.2, sz: 0.78, z: 0.02 },
      { geo: CYL, color: GUN_DARKER, sx: 0.05, sy: 0.78, sz: 0.05, y: 0.02, z: 0.78, rx: Math.PI / 2 },
      { geo: CYL, color: GUN_DARKER, sx: 0.085, sy: 0.14, sz: 0.085, y: 0.02, z: 1.05, rx: Math.PI / 2 },
      { geo: CYL, color: 0xb08a3e, sx: 0.27, sy: 0.14, sz: 0.27, y: -0.2, z: 0.06, rx: Math.PI / 2 },
      { geo: BOX, color: GUN_DARKER, sx: 0.1, sy: 0.3, sz: 0.12, y: -0.2, z: -0.16, rx: -0.3 },
      { geo: BOX, color: GUN_WOOD, sx: 0.12, sy: 0.18, sz: 0.42, y: -0.04, z: -0.5 },
      { geo: BOX, color: GUN_DARKER, sx: 0.03, sy: 0.26, sz: 0.03, x: -0.09, y: -0.16, z: 0.86 },
      { geo: BOX, color: GUN_DARKER, sx: 0.03, sy: 0.26, sz: 0.03, x: 0.09, y: -0.16, z: 0.86 },
      { geo: BOX, color: GUN_DARKER, sx: 0.02, sy: 0.09, sz: 0.035, y: 0.115, z: 0.96 },
    ];
    muzzleY = 0.02;
    muzzleZ = 1.14;
  } else if (kind === 'dmr') {
    // 侦察精确步枪：细长枪身 + 超长枪管 + 大瞄准镜（开镜隐藏）+ 脚架 + 托腮板
    parts = [
      { geo: BOX, color: GUN_DARK, sx: 0.1, sy: 0.13, sz: 0.64, z: 0.04 },
      { geo: CYL, color: GUN_DARKER, sx: 0.03, sy: 0.92, sz: 0.03, y: 0.02, z: 0.86, rx: Math.PI / 2 },
      { geo: BOX, color: GUN_WOOD, sx: 0.09, sy: 0.1, sz: 0.3, y: -0.005, z: 0.46 },
      { geo: BOX, color: GUN_WOOD, sx: 0.1, sy: 0.2, sz: 0.46, y: -0.04, z: -0.46 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.13, sz: 0.12, y: -0.13, z: 0.06 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.2, sz: 0.1, y: -0.15, z: -0.14, rx: -0.3 },
      { geo: BOX, color: GUN_DARKER, sx: 0.026, sy: 0.24, sz: 0.026, x: -0.07, y: -0.14, z: 0.82 },
      { geo: BOX, color: GUN_DARKER, sx: 0.026, sy: 0.24, sz: 0.026, x: 0.07, y: -0.14, z: 0.82 },
      { geo: BOX, color: GUN_DARKER, sx: 0.03, sy: 0.07, sz: 0.2, y: 0.115, z: 0.02 },
      { geo: BOX, color: GUN_DARKER, sx: 0.03, sy: 0.07, sz: 0.2, y: 0.115, z: 0.36 },
      { geo: BOX, color: GUN_DARKER, sx: 0.018, sy: 0.05, sz: 0.03, y: 0.09, z: 1.26 },
    ];
    const scope = new THREE.Mesh(
      mergeParts([
        { geo: CYL, color: GUN_DARK, sx: 0.06, sy: 0.42, sz: 0.06, y: 0.2, z: 0.12, rx: Math.PI / 2 },
        { geo: CYL, color: GUN_DARKER, sx: 0.076, sy: 0.06, sz: 0.076, y: 0.2, z: 0.32, rx: Math.PI / 2 },
        { geo: CYL, color: GUN_DARKER, sx: 0.072, sy: 0.05, sz: 0.072, y: 0.2, z: -0.08, rx: Math.PI / 2 },
      ]),
      vcMaterial(mats),
    );
    scope.castShadow = cast;
    group.add(scope);
    decor.push(scope);
    muzzleZ = 1.34;
  } else if (kind === 'smg') {
    // 工程兵冲锋枪：短粗枪身 + 长直弹匣 + 橙色工程条 + 金属折叠托
    parts = [
      { geo: BOX, color: GUN_DARK, sx: 0.12, sy: 0.16, sz: 0.46, z: 0.0 },
      { geo: CYL, color: GUN_DARKER, sx: 0.04, sy: 0.26, sz: 0.04, y: 0.02, z: 0.42, rx: Math.PI / 2 },
      { geo: BOX, color: GUN_DARKER, sx: 0.07, sy: 0.42, sz: 0.1, y: -0.28, z: 0.04 },
      { geo: BOX, color: 0xe08a2a, sx: 0.1, sy: 0.03, sz: 0.18, y: 0.095, z: 0.02 },
      { geo: BOX, color: GUN_DARKER, sx: 0.08, sy: 0.2, sz: 0.1, y: -0.15, z: -0.12, rx: -0.3 },
      { geo: BOX, color: GUN_DARKER, sx: 0.03, sy: 0.05, sz: 0.42, y: 0.0, z: -0.44 },
      { geo: BOX, color: GUN_DARKER, sx: 0.09, sy: 0.18, sz: 0.05, y: -0.06, z: -0.64 },
      { geo: BOX, color: GUN_DARKER, sx: 0.018, sy: 0.06, sz: 0.03, y: 0.1, z: 0.2 },
      { geo: BOX, color: GUN_DARKER, sx: 0.016, sy: 0.05, sz: 0.03, x: -0.03, y: 0.1, z: -0.14 },
      { geo: BOX, color: GUN_DARKER, sx: 0.016, sy: 0.05, sz: 0.03, x: 0.03, y: 0.1, z: -0.14 },
    ];
    muzzleZ = 0.56;
  } else {
    // RPG 火箭筒：粗发射筒 + 喇叭口 + 外露锥形火箭弹头 + 前后握把
    parts = [
      { geo: CYL, color: 0x5f6d4f, sx: 0.13, sy: 1.1, sz: 0.13, y: 0.02, z: 0.2, rx: Math.PI / 2 },
      { geo: CYL, color: 0x4c5540, sx: 0.17, sy: 0.12, sz: 0.17, y: 0.02, z: -0.36, rx: Math.PI / 2 },
      { geo: CYL, color: 0x4c5540, sx: 0.16, sy: 0.1, sz: 0.16, y: 0.02, z: 0.76, rx: Math.PI / 2 },
      { geo: CYL, color: 0x8a3e33, sx: 0.1, sy: 0.26, sz: 0.1, y: 0.02, z: 0.94, rx: Math.PI / 2 },
      { geo: BOX, color: 0x8a3e33, sx: 0.07, sy: 0.07, sz: 0.14, y: 0.02, z: 1.12 },
      { geo: BOX, color: GUN_DARKER, sx: 0.06, sy: 0.2, sz: 0.06, y: -0.16, z: 0.1 },
      { geo: BOX, color: GUN_DARKER, sx: 0.06, sy: 0.2, sz: 0.06, y: -0.16, z: -0.18 },
      { geo: BOX, color: GUN_DARKER, sx: 0.05, sy: 0.1, sz: 0.16, y: 0.2, z: 0.1 },
    ];
    muzzleZ = 1.2;
  }
  const body = new THREE.Mesh(mergeParts(parts), vcMaterial(mats));
  body.castShadow = cast;
  group.add(body);
  const muzzle = new THREE.Object3D();
  muzzle.position.set(0, muzzleY, muzzleZ);
  group.add(muzzle);
  const fmat = new THREE.MeshBasicMaterial({ color: 0xffe27a, transparent: true, opacity: 0.95, depthWrite: false });
  flashMats.push(fmat);
  const flash = new THREE.Mesh(FLASH_GEO, fmat);
  flash.position.copy(muzzle.position);
  flash.visible = false;
  group.add(flash);
  return { group, muzzle, flash, flashMat: fmat, decor };
}

function buildRifle(
  mats: THREE.MeshLambertMaterial[],
  flashMats: THREE.MeshBasicMaterial[],
  cast = true,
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
  body.castShadow = cast;
  group.add(body);
  // 玩具镜筒 + 照门座：独立网格，开镜（ADS）时隐藏，专供腰射外观
  const scope = new THREE.Mesh(
    mergeParts([{ geo: CYL, color: GUN_DARK, sx: 0.055, sy: 0.2, sz: 0.055, y: 0.17, z: 0.06, rx: Math.PI / 2 }]),
    vcMaterial(mats),
  );
  scope.castShadow = cast;
  group.add(scope);
  const sightBlock = new THREE.Mesh(
    mergeParts([{ geo: BOX, color: GUN_DARKER, sx: 0.055, sy: 0.08, sz: 0.2, y: 0.12, z: 0.05 }]),
    vcMaterial(mats),
  );
  sightBlock.castShadow = cast;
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
  cast = true,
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
  body.castShadow = cast;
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
export function buildRig(team: Team, kind: WeaponKind = 'rifle', seed = visualRandom() * 10): Rig {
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
  // 性能：左右眼合并为 1 个网格、左右瞳孔合并为 1 个网格（每名士兵少 2 个 draw call，表情/位置保持一致）
  const eyePair = new THREE.Mesh(
    mergeParts([
      { geo: SPHERE, color: 0xffffff, sx: 0.105, sy: 0.105, sz: 0.105, x: -0.105, y: 0.16, z: 0.235 },
      { geo: SPHERE, color: 0xffffff, sx: 0.105, sy: 0.105, sz: 0.105, x: 0.105, y: 0.16, z: 0.235 },
    ]),
    eyeMat,
  );
  eyePair.castShadow = false;
  head.add(eyePair);
  eyes.push(eyePair);
  const pupilPair = new THREE.Mesh(
    mergeParts([
      { geo: SPHERE_LO, color: 0x000000, sx: 0.05, sy: 0.05, sz: 0.05, x: -0.105, y: 0.16, z: 0.322 },
      { geo: SPHERE_LO, color: 0x000000, sx: 0.05, sy: 0.05, sz: 0.05, x: 0.105, y: 0.16, z: 0.322 },
    ]),
    pupilMat,
  );
  pupilPair.castShadow = false;
  head.add(pupilPair);
  pupils.push(pupilPair);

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
    false,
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
    false,
  );

  // 武器挂在右手，预旋转抵消手臂抬起角
  const weaponRoot = new THREE.Group();
  weaponRoot.position.set(0, -0.64, 0.08);
  weaponRoot.rotation.x = 1.25;
  armR.add(weaponRoot);
  // WOBBLE-029：每件武器独立模型（此前所有兵种主武器共用同一个步枪模型）
  const guns = {} as Record<WeaponKind, GunBuild>;
  for (const wk of WEAPON_KINDS) {
    const g = buildGun(wk, mats, flashMats, false);
    for (const d of g.decor) d.visible = false; // 第三人称不显示枪镜/装饰网格
    g.group.position.set(0, -0.04, wk === 'pistol' ? 0.12 : 0.08);
    weaponRoot.add(g.group);
    guns[wk] = g;
  }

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
  // WOBBLE-004A 细节修复：伞绳必须从伞衣内缘向人物收拢，而不是从上到下向外散开。
  // 每根绳做成独立细圆柱，上端固定在伞衣内缘（±2.36m 圆周），下端收拢到人物双肩/腋下挂点；
  // 人物在空中摆动时由 updateParachuteLines 实时重连两端，避免整把伞像“倒伞”一样四散。
  const stringMat = new THREE.MeshBasicMaterial({ color: 0x30343b });
  const chuteLines: Rig['chuteLines'] = [];
  const LINE_RADIUS = 0.019;
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI * 2) / 8 + Math.PI / 8;
    const top = new THREE.Vector3(Math.cos(ang) * 2.36, 5.36 + (i % 2) * 0.03, Math.sin(ang) * 2.36);
    const side = top.x >= 0 ? 1 : -1;
    const anchor = new THREE.Vector3(side * 0.37, 1.58, 0.02);
    const mesh = new THREE.Mesh(CYL, stringMat);
    mesh.scale.set(LINE_RADIUS, 1, LINE_RADIUS);
    mesh.frustumCulled = false;
    chute.add(mesh);
    chuteLines.push({ mesh, top, anchor });
  }
  chute.visible = false;
  root.add(chute);

  // WOBBLE-007：远景剪影 LOD（脚底为原点，站姿）。>50m 时整套部件折叠成这 1 个网格，draw call 从 ~11 降到 1。
  const farParts: MergePart[] = [
    { geo: LEG_GEO, color: uniformDark, x: -0.17, y: 0.46 },
    { geo: LEG_GEO, color: uniformDark, x: 0.17, y: 0.46 },
    { geo: BOX, color: BOOT_COLOR, sx: 0.26, sy: 0.17, sz: 0.42, x: -0.17, y: 0.08, z: 0.07 },
    { geo: BOX, color: BOOT_COLOR, sx: 0.26, sy: 0.17, sz: 0.42, x: 0.17, y: 0.08, z: 0.07 },
    { geo: BOX, color: uniform, sx: 0.64, sy: 0.64, sz: 0.44, y: 1.16 },
    { geo: BOX, color: uniformDark, sx: 0.67, sy: 0.1, sz: 0.47, y: 0.86 },
    { geo: BOX, color: accent, sx: 0.15, sy: 0.13, sz: 0.34, x: -0.4, y: 1.41 },
    { geo: BOX, color: accent, sx: 0.15, sy: 0.13, sz: 0.34, x: 0.4, y: 1.41 },
    { geo: SPHERE_LO, color: skin, sx: 0.29, sy: 0.29, sz: 0.29, y: 1.62 },
    { geo: DOME_GEO, color: helmetColor, y: 1.77 },
    { geo: BRIM_GEO, color: helmetColor, y: 1.7, sz: 1.04 },
    { geo: ARM_GEO, color: uniform, x: -0.43, y: 1.1 },
    { geo: ARM_GEO, color: uniform, x: 0.43, y: 1.1 },
    { geo: BOX, color: GUN_DARKER, sx: 0.12, sy: 0.14, sz: 0.78, x: 0.24, y: 1.26, z: 0.34 },
  ];
  const lodFar = new THREE.Mesh(mergeParts(farParts), vcMaterial(mats));
  lodFar.castShadow = false;
  lodFar.visible = false;
  wobble.add(lodFar);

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
    weaponRifle: guns.rifle.group,
    weaponPistol: guns.pistol.group,
    weapons: Object.fromEntries(WEAPON_KINDS.map((k) => [k, guns[k].group])) as Record<WeaponKind, THREE.Group>,
    muzzle: guns[kind].muzzle,
    flash: guns[kind].flash,
    muzzles: Object.fromEntries(WEAPON_KINDS.map((k) => [k, guns[k].muzzle])) as Record<WeaponKind, THREE.Object3D>,
    flashes: Object.fromEntries(WEAPON_KINDS.map((k) => [k, guns[k].flash])) as Record<WeaponKind, THREE.Mesh>,
    eyes,
    pupils,
    mats,
    basicMats,
    flashMats,
    chute,
    chuteLines,
    lodFar,
    seed,
  };
  setRigKind(rig, kind);
  resetRigPose(rig);
  updateParachuteLines(rig);
  return rig;
}

const _chuteUp = new THREE.Vector3(0, 1, 0);
const _chuteDir = new THREE.Vector3();
const _chuteAnchor = new THREE.Vector3();
const _chuteMid = new THREE.Vector3();
const _chuteQ = new THREE.Quaternion();
const _chuteE = new THREE.Euler();

/** 实时把每根伞绳从固定伞衣内缘连到随人物摆动的双肩挂点（chute 挂在 root 下，不随 wobble 刚性旋转）。 */
export function updateParachuteLines(rig: Rig): void {
  _chuteE.set(rig.wobble.rotation.x, 0, rig.wobble.rotation.z);
  _chuteQ.setFromEuler(_chuteE);
  for (const l of rig.chuteLines) {
    _chuteAnchor.copy(l.anchor).applyQuaternion(_chuteQ);
    _chuteAnchor.y += rig.wobble.position.y;
    _chuteDir.subVectors(_chuteAnchor, l.top);
    const len = _chuteDir.length() || 0.001;
    _chuteMid.addVectors(l.top, _chuteAnchor).multiplyScalar(0.5);
    l.mesh.position.copy(_chuteMid);
    l.mesh.quaternion.setFromUnitVectors(_chuteUp, _chuteDir.multiplyScalar(1 / len));
    l.mesh.scale.set(0.019, len, 0.019);
  }
}

/** WOBBLE-007：士兵距离 LOD 开关。far=true 只画 1 个合并剪影；false 还原全套部件。 */
export function setRigLod(rig: Rig, far: boolean): void {
  if (rig.lodFar.visible === far && rig.torso.visible === !far) return;
  rig.lodFar.visible = far;
  rig.torso.visible = !far;
  rig.legL.visible = !far;
  rig.legR.visible = !far;
  rig.weaponRoot.visible = !far;
}

export interface Viewmodel {
  group: THREE.Group;
  /** WOBBLE-029：每件武器独立第一人称模型 */
  weapons: Record<WeaponKind, THREE.Group>;
  /** 开镜时要隐藏的腰射装饰件（镜筒 / 照门座），按武器分组 */
  adsHidden: Record<WeaponKind, THREE.Mesh[]>;
  muzzles: Record<WeaponKind, THREE.Object3D>;
  flashes: Record<WeaponKind, THREE.Mesh>;
  flashMats: Record<WeaponKind, THREE.MeshBasicMaterial>;
  mats: THREE.MeshLambertMaterial[];
  flashMatsList: THREE.MeshBasicMaterial[];
}

/** 第一人称右下角手持武器模型：突击步枪 / 医疗卡宾 / 支援机枪 / 侦察精确步枪 / 工程冲锋枪 / RPG / 手枪 各自独立模型 */
export function buildViewmodel(): Viewmodel {
  const mats: THREE.MeshLambertMaterial[] = [];
  const flashMatsList: THREE.MeshBasicMaterial[] = [];
  const group = new THREE.Group();
  const weapons = {} as Record<WeaponKind, THREE.Group>;
  const adsHidden = {} as Record<WeaponKind, THREE.Mesh[]>;
  const muzzles = {} as Record<WeaponKind, THREE.Object3D>;
  const flashes = {} as Record<WeaponKind, THREE.Mesh>;
  const flashMats = {} as Record<WeaponKind, THREE.MeshBasicMaterial>;
  for (const kind of WEAPON_KINDS) {
    const g = buildGun(kind, mats, flashMatsList, true);
    group.add(g.group);
    weapons[kind] = g.group;
    adsHidden[kind] = g.decor;
    muzzles[kind] = g.muzzle;
    flashes[kind] = g.flash;
    flashMats[kind] = g.flashMat;
  }
  return { group, weapons, adsHidden, muzzles, flashes, flashMats, mats, flashMatsList };
}

export function setRigKind(rig: Rig, kind: WeaponKind): void {
  rig.kind = kind;
  for (const k of WEAPON_KINDS) {
    rig.weapons[k].visible = k === kind;
    if (k !== kind) rig.flashes[k].visible = false;
  }
  rig.weaponRifle.visible = kind === 'rifle';
  rig.weaponPistol.visible = kind === 'pistol';
  rig.muzzle = rig.muzzles[kind];
  rig.flash = rig.flashes[kind];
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
  // 合并后的豆豆眼/瞳孔基础变换为 1（几何已烘焙相对位置）
  for (const e of rig.eyes) { e.scale.setScalar(1); e.position.set(0, 0, 0); e.visible = true; }
  for (const p of rig.pupils) { p.scale.setScalar(1); p.position.set(0, 0, 0); p.visible = true; }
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

  // 豆豆眼：受击/爆炸瞬间瞳孔前移（合并网格不缩放眼距，避免双眼向外弹开）
  for (const e of rig.eyes) e.scale.setScalar(1);
  for (const p of rig.pupils) {
    p.scale.setScalar(1);
    p.position.z = a.startle * 0.035;
  }
}