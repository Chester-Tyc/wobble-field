import './style.css';
import * as THREE from 'three';
import { Game } from './game/game';
import { MAP } from './game/mapRuntime';
import { AI_POLICY, AI_PRESETS, setAIStrategy } from './game/ai';
import { CLASSES } from './game/classes';
import { WEAPONS } from './game/weapons';
import { ridgeNavNodeList, ridgeNavEdgeList } from './game/ridge006r';
import { visualRandom } from './game/visualRng';

const canvas = document.getElementById('game') as HTMLCanvasElement;
const game = new Game(canvas);
const descEl = document.getElementById('map-desc');
if (descEl) {
  descEl.innerHTML = MAP.id === 'ridge'
    ? `低模玩具兵 <b>${game.teamSize} v ${game.teamSize}</b> 征服模式 ·「断岭边境」007《边境界》：A 河谷镇（西侧外环）、B 北岭泵站（可争山顶）、C 断桥海关（中央路口）、D 南塬货场（林缘低地）、E 采石场（东岭外环）。东岭与折岭把长直平原切成山坡与山坳，A—C—E 主路与 A—D—E 外环同时开打。抢下 <b>A～E</b> 五座据点把对方 <b>250 票</b>打到归零。`
    : '低模玩具兵 <b>12 v 12</b> 征服模式 ·「玩具边境 v3 · 里海回声」：西线检查站（A 蓝）与东线加油站（D 红）隔图相望，北线松林仓库（B）、中线信号铁塔山（C）、南线农舍谷仓（E）三座中立据点，双溪四桥两浅滩、八段交通壕把战场切成北中南三条战线——抢下 <b>A～E</b> 五座据点，把对方 <b>250 票</b>打到归零。';
}

type LobbyMapId = 'ridge' | 'valley';
type LobbyPreviewView = 'front' | 'map';

interface LobbyMapInfo {
  build: string;
  eyebrow: string;
  title: string;
  description: string;
  details: string;
  tags: string[];
  front: string;
  overview: string;
  defaultView: LobbyPreviewView;
  sizes: number[];
}

const lobbyMaps: Record<LobbyMapId, LobbyMapInfo> = {
  ridge: {
    build: 'WOBBLE-108 · 兵种岗位 · AI 战略',
    eyebrow: '正式战场 · 断岭边境',
    title: '断岭边境',
    description: '五据点全中立开局：C 海关路口居中，B 泵站 · D 货场南北牵制，A 西镇 / E 采石场外环两端。',
    details: 'AI 小队走大路 + 越野（侧翼 / 越脊 / 穿林）混编推进；每支 4 人小队按兵种混编——突击兵全自动步枪、支援兵轻机枪重压制、医疗兵 8m 医疗光环、侦察兵精确步枪命中即标记。第 5 兵种工程兵：冲锋枪 + RPG 反坦克 + 按住 4 修车焊枪；被压制的小队会补一名扛 RPG 的工程兵。多座位载具：吉普 3 座 / 坦克 2 座（副驾与车顶机枪位、后座随车），队友自动上车、AI 机枪手开火，车内按 Q 换座。工程兵双专精（B 键或部署页）：反坦克地雷 / 战地焊工。突袭打穿上半场后换边再战；占点后补给箱每 12s 刷新并送前移吉普；Z 指令三档：进攻 / 防守 / 跟随我；医疗兵靠近倒地队友按住 F 救起。',
    tags: ['多座位载具 · Q 换座', '工程专精 · 地雷/焊工', '突袭换边 · 补给刷新', 'Z 指令 进攻/防守/跟随'],
    front: 'previews/duanling-front.png',
    overview: 'previews/duanling-overview.png',
    defaultView: 'front',
    sizes: [16, 24, 12],
  },
  valley: {
    build: 'CLASSIC MAP · 玩具边境 v3',
    eyebrow: '经典战场 · 里海回声 / 三线拉锯',
    title: '玩具边境 v3',
    description: '西线检查站 · 东线加油站 · 北线松林 · 中线铁塔山，双溪四桥三线推进。',
    details: '西线检查站与东线加油站隔图相望，北线松林仓库、中线信号铁塔山形成主轴；双溪四桥、浅滩与交通壕把战场切成北中南三条推进线。',
    tags: ['A–E 五据点', '12v12 征服', '双溪四桥两浅滩', '交通壕三线作战'],
    front: 'previews/border-front.jpg',
    overview: 'previews/border-valley-map.jpg',
    defaultView: 'map',
    sizes: [12],
  },
};

function setLobbyText(id: string, text: string): void {
  const el = document.getElementById(id);
  if (el) el.textContent = text;
}

const lobbyMapId: LobbyMapId = game.mapId === 'valley' ? 'valley' : 'ridge';
const lobbyInfo = lobbyMaps[lobbyMapId];
const lobbyAsset = (relativePath: string): string => `${import.meta.env.BASE_URL}${relativePath}`.replace(/([^:])\/\//g, '$1/');

setLobbyText('lobby-build', lobbyInfo.build);
setLobbyText('stage-eyebrow', lobbyInfo.eyebrow);
setLobbyText('stage-title', lobbyInfo.title);
setLobbyText('stage-description', lobbyInfo.description);
setLobbyText('stage-mode', `${game.teamSize} v ${game.teamSize} 征服`);

const stageImage = document.getElementById('stage-image') as HTMLImageElement | null;
let previewView: LobbyPreviewView = lobbyInfo.defaultView;

function renderPreview(): void {
  if (stageImage) {
    const previewPath = previewView === 'front' ? lobbyInfo.front : lobbyInfo.overview;
    stageImage.src = lobbyAsset(previewPath);
    stageImage.alt = previewView === 'front'
      ? `${lobbyInfo.title}前线实机预览`
      : `${lobbyInfo.title}战术俯瞰图`;
  }
  document.querySelectorAll<HTMLButtonElement>('.view-option').forEach((button) => {
    button.classList.toggle('active', button.dataset.view === previewView);
  });
}

document.querySelectorAll<HTMLButtonElement>('.view-option').forEach((button) => {
  button.addEventListener('click', () => {
    previewView = button.dataset.view === 'map' ? 'map' : 'front';
    renderPreview();
  });
});

renderPreview();

const stageTags = document.getElementById('stage-tags');
if (stageTags) {
  stageTags.innerHTML = lobbyInfo.tags.map((tag) => `<span>${tag}</span>`).join('');
}

const startScreen = document.getElementById('start-screen');
if (startScreen) {
  startScreen.style.setProperty('--lobby-bg', `url("${lobbyAsset(lobbyInfo.overview)}")`);
}

document.querySelectorAll<HTMLAnchorElement>('[data-map-card]').forEach((card) => {
  const active = card.dataset.mapCard === lobbyMapId;
  card.classList.toggle('active', active);
  if (active) card.setAttribute('aria-current', 'page');
  else card.removeAttribute('aria-current');
});

const size16 = document.getElementById('size-16') as HTMLAnchorElement | null;
const size24 = document.getElementById('size-24') as HTMLAnchorElement | null;
const size12 = document.getElementById('size-12') as HTMLAnchorElement | null;
const playerCls = game.playerClass;
const clsQuery = `&class=${playerCls}`;
// WOBBLE-014：模式（征服 / 征服突击 / 突袭）随链接保留（仅断岭边境提供，旧图退回征服）
type ModeId = 'conquest' | 'assault' | 'rush';
const modeNames: Record<ModeId, string> = { conquest: '征服', assault: '征服突击', rush: '突袭' };
const curMode: ModeId = game.mode;
const modeQuery = curMode === 'conquest' ? '' : `&mode=${curMode}`;
if (size16 && size24 && size12) {
  if (lobbyMapId === 'ridge') {
    size16.classList.remove('hidden');
    size24.classList.remove('hidden');
    size16.href = `?map=ridge&size=16${clsQuery}${modeQuery}`;
    size24.href = `?map=ridge&size=24${clsQuery}${modeQuery}`;
    size12.href = `?map=ridge&size=12${clsQuery}${modeQuery}`;
    size16.classList.toggle('active', game.teamSize === 16);
    size24.classList.toggle('active', game.teamSize === 24);
    size12.classList.toggle('active', game.teamSize === 12);
  } else {
    size16.classList.add('hidden');
    size24.classList.add('hidden');
    size12.href = `?map=valley&size=12${clsQuery}`;
    size12.classList.add('active');
  }
}
// 模式切换链接
const modeIds: ModeId[] = ['conquest', 'assault', 'rush'];
for (const mid of modeIds) {
  const el = document.getElementById(`mode-${mid}`) as HTMLAnchorElement | null;
  if (!el) continue;
  if (lobbyMapId !== 'ridge') { el.classList.add('hidden'); continue; }
  el.href = `?map=ridge&size=${game.teamSize}${clsQuery}${mid === 'conquest' ? '' : `&mode=${mid}`}`;
  el.classList.toggle('active', mid === curMode);
  if (mid === curMode) el.setAttribute('aria-current', 'page');
  else el.removeAttribute('aria-current');
}

// WOBBLE-009：大厅兵种卡——切换兵种保留当前地图与规模；高亮当前兵种并显示能力说明
const classDesc = document.getElementById('class-desc');
const stageModeEl = document.getElementById('stage-mode');
const classInfo = CLASSES[playerCls];
if (classDesc) classDesc.textContent = `${classInfo.name} · ${classInfo.perkName}：${classInfo.perk}`;
if (stageModeEl && lobbyMapId === 'ridge') stageModeEl.textContent = `${game.teamSize} v ${game.teamSize} ${modeNames[curMode]} · 你 = ${classInfo.name}`;
document.querySelectorAll<HTMLAnchorElement>('.class-option').forEach((opt) => {
  const id = opt.dataset.class as keyof typeof CLASSES;
  if (!CLASSES[id]) return;
  opt.href = `?map=${lobbyMapId}&size=${game.teamSize}&class=${id}${modeQuery}`;
  const active = id === playerCls;
  opt.classList.toggle('active', active);
  if (active) opt.setAttribute('aria-current', 'page');
  else opt.removeAttribute('aria-current');
});
// 地图卡带上当前兵种，切图不丢兵种
document.querySelectorAll<HTMLAnchorElement>('[data-map-card]').forEach((card) => {
  const id = card.dataset.mapCard;
  if (id === 'ridge') card.href = `?map=ridge&size=${lobbyMapId === 'ridge' ? game.teamSize : 16}${clsQuery}${modeQuery}`;
  else if (id === 'valley') card.href = `?map=valley&size=12${clsQuery}`;
});

// 调试 / 自动化验收钩子（不影响正常游玩）
(window as unknown as { __wobble: unknown }).__wobble = {
  game,
  start: () => game.startGame(),
  visualRandom: () => visualRandom(),
  snapshot: () => game.debugSnapshot(),
  teleport: (x: number, z: number, yaw?: number) => game.debugTeleport(x, z, yaw),
  look: (yaw: number, pitch: number) => game.debugSetLook(yaw, pitch),
  damagePlayer: (n: number, fromDir?: [number, number]) => game.debugDamagePlayer(n, fromDir),
  killPlayerBy: (enemyId: number) => game.debugKillPlayerBy(enemyId),
  setHealth: (hp: number) => game.debugSetHealth(hp),
  explodeAt: (x: number, z: number) => game.debugExplodeAt(x, z),
  explodeNearest: () => game.debugExplodeNearestEnemy(),
  watchers: () => game.debugWatchers(),
  world: () => game.debugWorldInfo(),
  unit: (id: number) => game.debugUnitInfo(id),
  ray: (ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number) => {
    const o = new THREE.Vector3(ox, oy, oz);
    const d = new THREE.Vector3(dx, dy, dz).normalize();
    const h = game.world.raycast(o, d, max);
    return h ? Math.round(h.t * 100) / 100 : null;
  },
  terrain: (x: number, z: number) => MAP.terrainHeight(x, z),
  ground: (x: number, z: number) => MAP.groundHeight(x, z),
  bridge: (x: number, z: number) => MAP.bridgeSurface(x, z),
  streamZ: (x: number) => MAP.features.streamZ(x),
  god: (on: boolean) => game.debugGod(on),
  nearestEnemy: () => game.debugNearestEnemy(),
  aiInfo: () => game.debugAIInfo(),
  aiStats: () => game.debugAIStats(),
  forceControl: (i: number, v: number) => game.debugForceControl(i, v),
  setTickets: (b: number, r: number) => game.debugSetTickets(b, r),
  selectDeploy: (i: number) => game.selectDeploy(i),
  confirmDeploy: () => game.confirmDeploy(),
  restart: () => game.restart(),
  pause: () => game.pause(),
  resume: () => game.resume(),
  fps: () => game.debugFps(),
  render: () => game.debugRenderInfo(),
  throwEnemyNadeAt: (x: number, z: number, fuse?: number) => game.debugThrowEnemyNadeAt(x, z, fuse),
  forceAIGrenade: () => game.debugForceAIGrenade(),
  inBounds: (x: number, z: number, margin?: number) => MAP.inBounds(x, z, margin),
  get playPoly() { return MAP.features.playPoly; },
  get mapBounds() { return MAP.features.bounds; },
  get tower() { return MAP.features.tower; },
  get points() { return MAP.points.map((p) => ({ id: p.id, desc: p.desc, x: p.x, y: p.y, z: p.z })); },
  get mapId() { return game.mapId; },
  get teamSize() { return game.teamSize; },
  get deployHome() { return MAP.deployHome; },
  get deployVanguard() { return MAP.deployVanguard; },
  // WOBBLE-012：侦察兵重生信标
  placeBeacon: () => game.tryPlaceBeacon(),
  placeBeaconAt: (team: 0 | 1, x: number, z: number, ownerId: number, squadId: number, name: string) => game.placeBeacon(team, x, z, ownerId, squadId, name),
  // WOBBLE-016：可破坏掩体 + 突袭 C4
  destructibles: () => ((game.world as unknown as { destructibles?: { id: number; kind: string; x: number; z: number; hp: number; maxHp: number; destroyed: boolean }[] }).destructibles ?? []).map((d) => ({ id: d.id, kind: d.kind, x: Math.round(d.x * 100) / 100, z: Math.round(d.z * 100) / 100, hp: Math.round(d.hp * 10) / 10, maxHp: d.maxHp, destroyed: d.destroyed })),
  destructibleInfo: (id: number) => {
    const list = (game.world as unknown as { destructibles?: { id: number; kind: string; x: number; z: number; y: number; cy: number; hp: number; maxHp: number; destroyed: boolean; colliders: unknown[]; coverIdxs: number[]; mesh: { visible: boolean; scale: { y: number }; position: { y: number }; material: { color: { getHex: () => number } } } }[] }).destructibles ?? [];
    const d = list.find((x) => x.id === id);
    if (!d) return null;
    const world = game.world as unknown as { colliders: unknown[]; coverPoints: { removed?: boolean }[]; raycast: (o: THREE.Vector3, d: THREE.Vector3, max: number) => { t: number } | null };
    return {
      id: d.id, kind: d.kind, x: Math.round(d.x * 100) / 100, y: Math.round(d.y * 100) / 100, z: Math.round(d.z * 100) / 100,
      hp: Math.round(d.hp * 10) / 10, destroyed: d.destroyed,
      collidersInWorld: d.colliders.filter((c) => world.colliders.includes(c)).length,
      coverTotal: d.coverIdxs.length, coverRemoved: d.coverIdxs.filter((i) => world.coverPoints[i]?.removed).length,
      meshScaleY: Math.round(d.mesh.scale.y * 100) / 100, meshY: Math.round(d.mesh.position.y * 100) / 100,
      rayBlocked: (() => {
        const o = new THREE.Vector3(d.x, d.y, d.z - 4);
        const dir = new THREE.Vector3(0, 0, 1);
        const h = world.raycast(o, dir, 10);
        return h !== null && h.t < 7.5;
      })(),
    };
  },
  setHoldInteract: (v: boolean) => { game.debugHoldInteract = v; },
  fireShotTest: (x: number, y: number, z: number, tx: number, ty: number, tz: number) => {
    // 真实走 fireHitscan：从 (x,y,z) 朝目标点打一发玩家步枪子弹
    const o = new THREE.Vector3(x, y, z);
    const tgt = new THREE.Vector3(tx, ty, tz);
    const dir = tgt.clone().sub(o).normalize();
    const g = game as unknown as { fireHitscan: (s: unknown, o: THREE.Vector3, d: THREE.Vector3, dmg: number, hm: number, rng: number, col: number, spd: number, byPlayer: boolean, muzzle?: THREE.Vector3) => void; player: unknown };
    g.fireHitscan(g.player, o, dir, 30, 1.5, 120, 0xffe08a, 300, true, o);
  },
  rockets: () => (game.rockets.pool.filter((r) => r.active).map((r) => ({ x: Math.round(r.pos.x * 100) / 100, y: Math.round(r.pos.y * 100) / 100, z: Math.round(r.pos.z * 100) / 100, dir: [Math.round(r.dir.x * 100) / 100, Math.round(r.dir.y * 100) / 100, Math.round(r.dir.z * 100) / 100], life: Math.round(r.life * 100) / 100 }))),
  sim: (seconds: number, sampleEvery = 1, dt = 1 / 30) => game.debugRunSim(seconds, sampleEvery, dt),
  deployLabel: (i: number) => game.deployLabel(i),
  squads: () => (game as unknown as { aiCtx: { squads?: unknown[] } }).aiCtx.squads ?? [],
  navAudit: () => (game.world as unknown as { navAudit?: () => unknown[] }).navAudit?.() ?? [],
  // WOBBLE-107：AI 战略实验开关（真实对局对比用；不带参数只看当前值）
  aiStrategy: (preset?: string) => (preset === undefined ? { ...AI_POLICY } : { ...setAIStrategy(preset) }),
  aiPresets: () => Object.keys(AI_PRESETS),
  weapons: () => WEAPONS,
  classDefs: () => CLASSES,
  navNodes: () => ridgeNavNodeList(),
  navEdges: () => ridgeNavEdgeList(),
  routeApproaches: (point: number, team: 0 | 1) => MAP.routeApproaches?.(point, team) ?? null,
  path: (x: number, z: number, pointIdx: number, entry?: number, refY?: number) => MAP.getPathToPoint(x, z, pointIdx, entry, undefined, refY),
  // WOBBLE-015：载具（验收钩子）
  vehicles: () => game.debugSnapshot().vehicles,
  vehicle: (id: number) => game.debugSnapshot().vehicles.find((v) => v.id === id) ?? null,
  boardVehicle: (id: number) => game.debugBoardVehicle(id),
  exitVehicle: () => game.debugExitVehicle(),
  switchSeat: () => game.debugCycleSeat(),
  // WOBBLE-020：工程兵专精（反坦克地雷 / 战地焊工）
  setEngineerSpec: (s: 'mine' | 'weld') => game.setEngineerSpec(s),
  placeMine: () => game.tryPlaceMine(),
  // WOBBLE-021：小队指令三档（进攻 / 防守 / 跟随）
  cycleSquadOrder: () => game.cycleSquadOrder(),
  driveVehicle: (id: number, seconds: number, throttle: number, steer: number) => game.debugDriveVehicle(id, seconds, throttle, steer),
  fireVehicle: () => game.debugFireVehicle(),
  vehicleDamage: (id: number, dmg: number, byPlayer = true) => game.debugVehicleDamage(id, dmg, byPlayer),
};
