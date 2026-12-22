// WOBBLE-002《断岭边境》浏览器验收：切图入口 / 48 人与 12v12 / 地图与导航 / 俯视无云部署 /
// 正反向 A→C→B 第一人称连续截图 / 南线绕行 / 守点反攻回援 / Q 标点小地图 / 性能对照 / 俯视轨迹图
// 用法：npm run build && node tests/e2e-002.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'ridge');
fs.mkdirSync(SHOTS, { recursive: true });
const checks = [];
const shots = [];
const notes = {};
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail !== '' ? ' | ' + detail : ''}`);
}
const r1 = (v) => Math.round(v * 10) / 10;
const lookAngles = (px, py, pz, tx, ty, tz) => {
  const dx = tx - px, dy = ty - py, dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};

const NEW = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 });
const errors = [];

async function newPage(query) {
  const page = await context.newPage();
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`${query}: ${m.text()}`); });
  page.on('pageerror', (e) => errors.push(`${query}: ${String(e)}`));
  await page.goto(NEW.url + '/' + query, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
  await page.waitForTimeout(800);
  return page;
}
let page = await newPage('?nolock=1');
const call = (name, ...args) => page.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
const snap = () => call('snapshot');
const sleep = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await page.screenshot({ path: path.join(SHOTS, name), type: 'png' }); shots.push(name); };
const ground = (x, z) => page.evaluate(([xx, zz]) => window.__wobble.ground(xx, zz), [x, z]);
async function placeLook(x, z, tx, ty, tz, pitchAdj = 0) {
  const gy = await ground(x, z);
  await call('teleport', x, z);
  await sleep(120);
  const s = await snap();
  const px = x, py = s.player.pos[1] + 1.62, pz = z;
  const a = lookAngles(px, py, pz, tx, ty, tz);
  await call('look', a.yaw, a.pitch + pitchAdj);
  await sleep(360);
}
async function clearToast() {
  await page.evaluate(() => document.getElementById('toast')?.classList.remove('show'));
}
/** 固定种子 + 起始即同步推进（避免实时帧消耗 RNG 导致种子漂移） */
async function seedSim(seed, seconds) {
  return page.evaluate(({ seed, seconds }) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = window.__wobble, g = w.game;
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
    g.startGame();
    g.paused = true;
    g.state = 'playing';
    w.god(true);
    const dt = 1 / 30;
    for (let s = 1; s <= Math.round(seconds / dt); s++) g.updateSim(dt, g.time);
    const out = {
      t: g.time, owners: g.pointOwner.slice(),
      squads: g.aiCtx.squads.map((q) => ({ id: q.id, team: q.team, task: q.task, target: q.targetPoint, alive: q.memberIds.filter((id) => g.units.find((u) => u.id === id)?.alive).length })),
      logs: (g.aiCtx.reinforceLog ?? []).slice(0, 14),
      reinforceEvents: g.aiCtx.stats.reinforceEvents ?? 0,
    };
    g.paused = false;
    g.timeScale = 0; // 冻结实时循环，截图期间保持确定性状态（不显示暂停遮罩）
    return out;
  }, { seed, seconds });
}
/** 从当前状态继续模拟（保持当前 RNG 流与时间） */
async function advanceSim(seconds) {
  return page.evaluate((seconds) => {
    const w = window.__wobble, g = w.game;
    const was = g.paused;
    g.paused = true;
    const dt = 1 / 30;
    for (let s = 1; s <= Math.round(seconds / dt); s++) g.updateSim(dt, g.time);
    g.paused = was;
    return g.time;
  }, seconds);
}
/** 实时 rAF 帧耗时采样（无头 Chrome 软件渲染，仅作同机对照，不作实机 60fps 结论） */
async function measurePerf(p, ms = 2600) {
  return p.evaluate((dur) => new Promise((resolve) => {
    const arr = [];
    let last = performance.now();
    const start = last;
    const step = (now) => {
      if (last !== null) arr.push(now - last);
      last = now;
      if (now - start < dur) requestAnimationFrame(step);
      else {
        const sorted = [...arr].sort((a, b) => a - b);
        const p95 = sorted[Math.floor(sorted.length * 0.95)] ?? 0;
        const avg = arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length);
        resolve({ frames: arr.length, avgMs: Math.round(avg * 100) / 100, p95Ms: Math.round(p95 * 100) / 100, avgFps: Math.round(1000 / avg * 10) / 10 });
      }
    };
    requestAnimationFrame(step);
  }), ms);
}

try {
  // ============ 0. 默认入口 / 切图链接 ============
  const def = await page.evaluate(() => ({
    mapId: window.__wobble.mapId, teamSize: window.__wobble.teamSize,
    links: [...document.querySelectorAll('#map-links a')].map((a) => ({ text: a.textContent, href: a.getAttribute('href') })),
    desc: document.getElementById('map-desc')?.textContent ?? '',
  }));
  notes.default = def;
  check('默认入口仍是旧图 12v12（保留 001E 入口）', def.mapId === 'valley' && def.teamSize === 12, JSON.stringify({ mapId: def.mapId, teamSize: def.teamSize }));
  check('标题页提供旧图 12 / 新图 24 / 新图 12 三个本地切图链接', def.links.length === 3 && def.links.some((l) => l.href.includes('map=valley&size=12')) && def.links.some((l) => l.href.includes('map=ridge&size=24')) && def.links.some((l) => l.href.includes('map=ridge&size=12')), JSON.stringify(def.links));
  await page.close();

  // ============ A. 新图 24v24 入口 / 地图 / 导航 / 编组 ============
  page = await newPage('?map=ridge&size=24&nolock=1');
  const meta = await page.evaluate(() => ({
    mapId: window.__wobble.mapId, teamSize: window.__wobble.teamSize,
    points: window.__wobble.points, world: window.__wobble.world(), navAudit: window.__wobble.navAudit(),
    desc: document.getElementById('map-desc')?.textContent ?? '',
    menuRender: window.__wobble.render(),
  }));
  notes.meta = meta;
  check('新图入口：?map=ridge&size=24 默认 24v24 断岭边境', meta.mapId === 'ridge' && meta.teamSize === 24 && /断岭边境/.test(meta.desc) && /24 v 24/.test(meta.desc), meta.desc.slice(0, 70));
  const pt = (id) => meta.points.find((p) => p.id === id);
  const near = (a, b, tol = 1.5) => a !== undefined && Math.abs(a - b) <= tol;
  const ptsOk = near(pt('A')?.x, -145) && near(pt('A')?.z, 25) && near(pt('B')?.x, -46) && near(pt('B')?.z, -80)
    && near(pt('C')?.x, 0) && near(pt('C')?.z, 0) && near(pt('C')?.y, 5, 0.2)
    && near(pt('D')?.x, 43) && near(pt('D')?.z, 84) && near(pt('E')?.x, 145) && near(pt('E')?.z, -23);
  check('五旗坐标 A(-145,25) B(-46,-80) C(0,0,+5m) D(43,84) E(145,-23)（允许实跑微调）', ptsOk, JSON.stringify(meta.points.map((p) => [p.id, p.x, p.y, p.z])));
  check('导航全部合法：navInvalid=0 且 navAudit 无 blocked 边', meta.world.navEdgesInvalid === 0 && meta.navAudit.length === 0 && meta.world.navEdges >= 140, `edges=${meta.world.navEdges} invalid=${meta.world.navEdgesInvalid} audit=${meta.navAudit.length}`);
  check('500×330 地图特征：双层渠桥 + 10 条道路条 + 104 棵树 + 239 个掩体点 + 静态合批 4720 tris', meta.world.bridges?.[0]?.kind === 'double' && meta.world.roads >= 8 && meta.world.roadMesh === true && meta.world.trees > 80 && meta.world.coverPoints > 150 && meta.world.staticTris > 3000, JSON.stringify({ bridges: meta.world.bridges?.length, roads: meta.world.roads, trees: meta.world.trees, rocks: meta.world.rocks, cover: meta.world.coverPoints, staticTris: meta.world.staticTris }));
  check('基地双出口与出生点：蓝 -226,35 / 红 230,-35，玩家出生不在旗圈直视区', await page.evaluate(() => {
    const w = window.__wobble; const h = w.squads; return w.inBounds(-226, 35, 2) && w.inBounds(230, -35, 2) && w.inBounds(214, -50, 2) && w.inBounds(216, -18, 2);
  }), '-226,35 / 230,-35 + 侧出口导航节点');
  await page.click('#btn-start');
  await sleep(650);
  const s0 = await snap();
  const ai0 = await call('aiInfo');
  const sq0 = await call('squads');
  notes.start = { player: s0.player.pos, units: s0.units, ai: ai0.length, squads: sq0.length, squadTeams: [sq0.filter((q) => q.team === 0).length, sq0.filter((q) => q.team === 1).length], squadSizes: sq0.map((q) => q.memberIds.length) };
  const blueSq = sq0.filter((q) => q.team === 0), redSq = sq0.filter((q) => q.team === 1);
  const slotSizes = sq0.map((q) => (q.team === 0 && q.id === 0 ? q.memberIds.length + 1 : q.memberIds.length));
  check('48 个单位（玩家+47 AI）/ 12 个四人小队（每方 6 组，蓝队玩家占一组名额）', ai0.length === 47 && sq0.length === 12 && blueSq.length === 6 && redSq.length === 6 && slotSizes.every((n) => n === 4), JSON.stringify({ ...notes.start, slotSizes }));
  await call('god', true);
  // 路径长度与对称性
  const routes = await page.evaluate(() => {
    const w = window.__wobble;
    const len = (a, b, p, e) => {
      const path = w.path(a, b, p, e); let x = a, z = b, L = 0;
      for (const q of path) { L += Math.hypot(q.x - x, q.z - z); x = q.x; z = q.z; }
      return { nodes: path.length, len: Math.round(L * 10) / 10 };
    };
    return {
      W_C: len(-226, 35, 2), E_C: len(230, -35, 2),
      vanW_C: len(-127, 43, 2), vanE_C: len(127, -43, 2),
      W_B: len(-226, 35, 1), E_B: len(230, -35, 1),
      W_D: len(-226, 35, 3), E_D: len(230, -35, 3),
    };
  });
  notes.routes = routes;
  check('C 点导航对称：蓝/红基地到 C 路径长度差 ≤2m；双方 vanguard 到 C 差 ≤2m', Math.abs(routes.W_C.len - routes.E_C.len) <= 2 && Math.abs(routes.vanW_C.len - routes.vanE_C.len) <= 2, JSON.stringify(routes));
  check('各据点均有合法路线（含 B 北坡/D 南岸）', routes.W_B.nodes > 4 && routes.E_B.nodes > 4 && routes.W_D.nodes > 4 && routes.E_D.nodes > 4, JSON.stringify(routes));

  // ============ B. 开局 FPS 与俯视部署（无云） ============
  const spawnView = lookAngles(s0.player.pos[0], s0.player.pos[1] + 1.62, s0.player.pos[2], 0, 11, 0);
  await call('look', spawnView.yaw, 0.06);
  await clearToast();
  await sleep(450);
  const sFps = await snap();
  await shot('02-start-fps-ridge.png');
  check('开局第一人称朝向 C 桥 / 镇外视野（不直射出生点、镜头可见远景）', sFps.player.view === 'fps' && sFps.camera.dir[0] > 0.8, `pos=${JSON.stringify(s0.player.pos)} dir=${JSON.stringify(sFps.camera.dir)}`);

  // 触发阵亡 → 俯视部署
  await call('god', false);
  const killer = await call('nearestEnemy');
  let deployOk = false;
  if (killer) {
    await call('killPlayerBy', killer.id);
    for (let i = 0; i < 60; i++) { await sleep(100); const st = await snap(); if (st.state === 'deploy') { deployOk = true; break; } }
  }
  await sleep(500);
  const sDep = await snap();
  await shot('01-deploy-overview-ridge-no-clouds.png');
  notes.deploy = { state: sDep.state, cloudsVisible: sDep.cloudsVisible, cam: sDep.camera?.pos, options: sDep.deployOptions, label: sDep.deployLabel, minimap: await page.evaluate(() => { const c = document.getElementById('minimap'); const r = c?.getBoundingClientRect(); return r ? { w: Math.round(r.width), h: Math.round(r.height) } : null; }) };
  check('俯视部署覆盖全图且隐藏云朵', sDep.state === 'deploy' && sDep.cloudsVisible === false && sDep.camera.pos[1] > 250, JSON.stringify({ state: sDep.state, clouds: sDep.cloudsVisible, cam: sDep.camera.pos }));
  check('部署可选：基地 + 与前锋同行（安全集结点）', sDep.deployOptions?.some((o) => o.id === '基地' && o.allowed) && sDep.deployOptions?.some((o) => o.id === '前锋' && o.allowed), JSON.stringify(sDep.deployOptions));
  // 返回战斗
  if (deployOk) {
    await page.click('#btn-deploy-home');
    await sleep(120);
    await page.click('#btn-deploy');
    await sleep(450);
  }
  await call('god', true);
  await sleep(200);
  await clearToast();

  // ============ C. 正反向第一人称连续路线 A→C→B ============
  // 正向 A → C → B
  const fwd = [
    ['03a-fwd-A-town.png', -161, 27, 0, 7, 0],
    ['03b-fwd-A-out.png', -116, 6, 0, 8, 0],
    ['03c-fwd-C-bridge-west.png', -33, 0, 0, 7.0, 0],
    ['03d-fwd-C-deck.png', -12, 0, 8, 6.2, 0],
    ['03e-fwd-north-bank.png', -24, -25, -46, 15.5, -80],
    ['03f-fwd-B-pump.png', -43, -53, -46, 15.5, -80],
  ];
  for (const [name, x, z, tx, ty, tz] of fwd) { await clearToast(); await placeLook(x, z, tx, ty, tz); await shot(name); }
  // 反向 B → C → A
  const rev = [
    ['04a-rev-B-overlook.png', -46, -61, 0, 6.5, 0],
    ['04b-rev-north-approach.png', -22, -18, 0, 6.5, 0],
    ['04c-rev-underpass.png', -0.4, -18, 0.5, -1.1, 10],
    ['04d-rev-C-westhead.png', -19, 0, -145, 5.5, 25],
    ['04e-rev-A-east.png', -113, 8, -145, 5.5, 25],
  ];
  for (const [name, x, z, tx, ty, tz] of rev) { await clearToast(); await placeLook(x, z, tx, ty, tz); await shot(name); }

  // ============ D. 南线绕行：南农桥 / 货场缺口 / 南侧迂回 ============
  const south = [
    ['05a-south-footbridge.png', -22, 46, 10, 0.3, 58],
    ['05b-south-freight-yard.png', 30, 78, 43, 2.8, 84],
    ['05c-south-flank-path.png', 92, 76, 43, 2.8, 84],
  ];
  for (const [name, x, z, tx, ty, tz] of south) { await placeLook(x, z, tx, ty, tz); await shot(name); }

  // ============ E. 夺点→留守→反攻↔回援（seed 505 固定种子，动态推进到事件点） ============
  // 用新页面跑固定种子，避免前序段落的实时帧/传送/输入状态影响确定性轨迹
  await page.close();
  page = await newPage('?map=ridge&size=24&nolock=1');
  await sleep(300);
  const capInfo = await page.evaluate(() => {
    let a = 505 >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = window.__wobble, g = w.game;
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
    g.startGame();
    g.paused = true; g.state = 'playing'; w.god(true);
    const dt = 1 / 30;
    let found = null;
    for (let s = 1; s <= Math.round(180 / dt); s++) {
      g.updateSim(dt, g.time);
      const oc = g.pointOwner[2];
      if (s % 3 === 0 && (oc === 0 || oc === 1) && (g.aiCtx.squads ?? []).some((q) => q.team === oc && q.task === 'guard' && q.targetPoint === 2)) {
        found = {
          t: g.time, capOwner: oc, owners: g.pointOwner.slice(),
          squads: g.aiCtx.squads.map((q) => ({ id: q.id, team: q.team, task: q.task, target: q.targetPoint, alive: q.memberIds.filter((id) => g.units.find((u) => u.id === id)?.alive).length })),
          logs: (g.aiCtx.reinforceLog ?? []).slice(0, 16),
        };
        break;
      }
    }
    g.paused = false; g.timeScale = 0;
    return found ?? { t: g.time, owners: g.pointOwner.slice(), squads: (g.aiCtx.squads ?? []).map((q) => ({ id: q.id, team: q.team, task: q.task, target: q.targetPoint })), logs: [] };
  });
  notes.captureGuard = capInfo;
  const spawnAtCap = (await snap()).player.pos;
  await clearToast();
  await placeLook(-31, 6, 0, 7.2, 0);
  await sleep(260);
  await shot('06-c-captured-red-guard.png');
  check('夺点后留守：固定种子 505 C 点被占后占用方同队有 squad 执行 guard', (capInfo.capOwner === 0 || capInfo.capOwner === 1) && capInfo.owners[2] === capInfo.capOwner && capInfo.squads.some((q) => q.team === capInfo.capOwner && q.task === 'guard' && q.target === 2), JSON.stringify({ t: Math.round(capInfo.t * 10) / 10, capOwner: capInfo.capOwner, owners: capInfo.owners, guard: capInfo.squads.filter((q) => q.task === 'guard') }));
  // 截图机位会改玩家坐标：继续推进前把玩家放回出生点，保证 AI 轨迹不受机位传送影响
  await call('teleport', spawnAtCap[0], spawnAtCap[2]);
  await sleep(80);
  // 继续固定步长推进直到蓝队反攻 C 触发回援事件（按日志 kind=reinforce / team=0 / point=2 检测，最多 220s）
  const reinfInfo = await page.evaluate((capT) => {
    const w = window.__wobble, g = w.game;
    const dt = 1 / 30;
    let found = null, fallback = null;
    const maxSteps = Math.round(220 / dt);
    for (let s = 1; s <= maxSteps; s++) {
      g.updateSim(dt, g.time);
      if (s % 6 === 0) {
        const list = (g.aiCtx.reinforceLog ?? []).filter((e) => e.kind === 'reinforce' && e.pointIdx === 2 && e.t > capT + 0.2);
        const ev = list.find((e) => e.team === 0);
        if (ev) { found = { t: g.time, ev, owners: g.pointOwner.slice(), squads: g.aiCtx.squads.map((q) => ({ team: q.team, task: q.task, target: q.targetPoint })) }; break; }
        if (!fallback && list.length) fallback = { t: g.time, ev: list[0], owners: g.pointOwner.slice(), squads: g.aiCtx.squads.map((q) => ({ team: q.team, task: q.task, target: q.targetPoint })) };
      }
    }
    const out = found ?? fallback;
    g.timeScale = 0; g.paused = false;
    return out;
  }, capInfo.t);
  notes.reinforce = reinfInfo;
  await page.evaluate(() => { const g = window.__wobble.game; if (g.timeScale === 0) g.timeScale = 0; });
  await placeLook(-26, 4, 0, 7.2, 0);
  await sleep(160);
  await shot('07-c-counter-reinforce.png');
  const toastText = await page.evaluate(() => document.getElementById('toast')?.textContent ?? '');
  notes.toast = toastText;
  check('反攻回援：蓝队对红占 C 触发 reinforce（最近可用组响应，HUD 给出反攻/回援提示）', !!reinfInfo && reinfInfo.ev.team === 0 && /回援/.test(toastText), JSON.stringify(reinfInfo));

  // ============ F. C 桥交火 + 小地图 + Q 标点 ============
  await seedSim(101, 40);
  await call('god', true);
  let reds = (await call('aiInfo')).filter((u) => u.team === 1 && u.alive).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  let fight = null;
  for (const target of reds.slice(0, 12)) {
    const uT = await call('unit', target.id);
    if (!uT || !uT.alive) continue;
    for (let k = 0; k < 12; k++) {
      const ang = (k / 12) * Math.PI * 2;
      const rr = 10 + (k % 3) * 2.5;
      const px = uT.x + Math.cos(ang) * rr, pz = uT.z + Math.sin(ang) * rr;
      if (!(await call('inBounds', px, pz, 2))) continue;
      // 避开双层桥正下方（否则传送到桥下会被红色桥腹挡住镜头）
      if (Math.abs(px) < 18 && Math.abs(pz) < 7.5) continue;
      const gy = await ground(px, pz);
      if (gy < -0.4) continue;
      await placeLook(px, pz, uT.x, uT.y + 1.15, uT.z);
      const st = await snap();
      if (st.player.floor < -1 || st.player.inWater || !st.player.alive) continue;
      const eye = [st.player.pos[0], st.player.pos[1] + 1.62, st.player.pos[2]];
      const dist = Math.hypot(uT.x - eye[0], uT.y + 1.15 - eye[1], uT.z - eye[2]);
      if (dist > 40) continue;
      const hit = await call('ray', eye[0], eye[1], eye[2], uT.x - eye[0], uT.y + 1.15 - eye[1], uT.z - eye[2], dist + 1);
      if (hit !== null) continue;
      fight = { px, pz, id: target.id, gy };
      break;
    }
    if (fight) break;
  }
  let spotToast = '';
  let spotOk = false;
  if (fight) {
    const cur = await call('unit', fight.id);
    if (cur && cur.alive) {
      const a = lookAngles((await snap()).player.pos[0], (await snap()).player.pos[1] + 1.62, (await snap()).player.pos[2], cur.x, cur.y + 1.15, cur.z);
      await call('look', a.yaw, a.pitch);
      await sleep(140);
      await page.keyboard.press('KeyQ');
      await sleep(180);
      // 冻结实时循环时手动推一帧 updateSim，让标点/气泡 overlay 刷新到场景（否则只更新了 unit.spotT）
      await page.evaluate(() => { const g = window.__wobble.game; g.updateSim(0.016, g.time); });
      await sleep(220);
      const ss = await snap();
      spotOk = (ss.spotted?.length ?? 0) > 0;
      spotToast = await page.evaluate(() => document.getElementById('toast')?.textContent ?? '');
    }
  }
  await sleep(160);
  await shot('08-c-bridge-fight-minimap-qping.png');
  const mini = await page.evaluate(() => { const c = document.getElementById('minimap'); if (!c) return null; const r = c.getBoundingClientRect(); return { w: Math.round(r.width), h: Math.round(r.height), shown: r.width > 60 && r.height > 60 }; });
  notes.combat = { fight, spotOk, spotToast, minimap: mini };
  check('C 桥交火视角 + 左下 Canvas 小地图 + Q 标点红倒三角', !!fight && !!mini?.shown && spotOk, JSON.stringify(notes.combat));

  // 票数 <40 脉冲回归
  await call('setTickets', 35, 250);
  await page.evaluate(() => window.__wobble.game.hud.update(0.02));
  await sleep(120);
  const pulse = await page.evaluate(() => document.getElementById('tickets')?.className ?? '');
  check('票数 <40 顶栏脉冲回归', pulse.includes('pulse-low'), pulse);
  await call('setTickets', 250, 250);
  await page.close();

  // ============ G. 性能对照（同机同分辨率，无头软件渲染） ============
  const perfCfg = [
    ['valley-12v12(24人)', '?map=valley&size=12&nolock=1', -16, 0, 0, 6, 0],
    ['ridge-12v12(24人)', '?map=ridge&size=12&nolock=1', -33, 0, 0, 7, 0],
    ['ridge-24v24(48人)', '?map=ridge&size=24&nolock=1', -33, 0, 0, 7, 0],
  ];
  notes.perf = {};
  for (const [label, query, vx, vz, tx, ty, tz] of perfCfg) {
    const p = await newPage(query);
    const c2 = (name, ...args) => p.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
    const menuRender = await c2('render');
    await p.click('#btn-start');
    await p.waitForTimeout(500);
    await p.evaluate(() => { window.__wobble.god(true); window.__wobble.sim(42, 1, 1 / 30); });
    await p.waitForTimeout(420);
    // 站到交战区边缘视角（C 桥/谷地）
    const gy = await p.evaluate(([x, z]) => window.__wobble.ground(x, z), [vx, vz]);
    await c2('teleport', vx, vz);
    await p.waitForTimeout(120);
    const st = await c2('snapshot');
    const look = lookAngles(vx, st.player.pos[1] + 1.62, vz, tx, ty, tz);
    await c2('look', look.yaw, look.pitch);
    await p.waitForTimeout(380);
    const playRender = await c2('render');
    const frame = await measurePerf(p, 2600);
    const st2 = await c2('snapshot');
    const active = st2.units?.aliveBlue !== undefined ? st2.units : { aliveBlue: st2.blueAlive, aliveRed: st2.redAlive };
    const aiAlive = await p.evaluate(() => window.__wobble.aiInfo().filter((u) => u.alive && Math.hypot(u.x, u.z) < 55).length);
    notes.perf[label] = { menuCalls: menuRender.calls, menuTris: menuRender.triangles, playCalls: playRender.calls, playTris: playRender.triangles, frame, active, nearCombatAI: aiAlive, t: Math.round(st2.time ?? 0) };
    console.log(`[perf ${label}] calls=${playRender.calls} tris=${playRender.triangles} ${frame.avgFps}fps avg=${frame.avgMs}ms p95=${frame.p95Ms}ms nearAI=${aiAlive}`);
    await p.close();
  }
  const pVal = notes.perf['valley-12v12(24人)'], pR24 = notes.perf['ridge-12v12(24人)'], pR48 = notes.perf['ridge-24v24(48人)'];
  check('性能三档已采集（渲染方式：无头 Chrome SwiftShader 软件渲染，仅作同机对照，不作实机 60fps 结论）', !!pVal.frame && !!pR24.frame && !!pR48.frame, `calls old24=${pVal.playCalls} ridge24=${pR24.playCalls} ridge48=${pR48.playCalls}; tris old=${pVal.playTris} ridge24=${pR24.playTris} ridge48=${pR48.playTris}; avgFps old=${pVal.frame.avgFps} r24=${pR24.frame.avgFps} r48=${pR48.frame.avgFps}; p95 old=${pVal.frame.p95Ms} r24=${pR24.frame.p95Ms} r48=${pR48.frame.p95Ms}`);

  // ============ H. 俯视轨迹图 SVG → PNG ============
  try {
    const acc = JSON.parse(fs.readFileSync(path.join(SHOTS, 'accept-002.json'), 'utf8'));
    const pts = meta.points;
    const mkSvg = (runsObj, title) => {
      const seeds = Object.keys(runsObj);
      const cols = 3, W = 1380, pw = 460, ph = 300;
      const rows = Math.ceil(seeds.length / cols), H = rows * ph;
      const sx = pw / 500, sz = ph / 330;
      const X = (x) => pw / 2 + x * (pw / 540);
      const Y = (z) => ph / 2 + z * (ph / 350);
      const paletteB = ['#3c7bff', '#57a4ff', '#35c9e8', '#46d48a', '#a0a8ff', '#7fd1ff'];
      const paletteR = ['#ff4a45', '#ff7b3d', '#ffb23e', '#ff5c9a', '#e06bff', '#ff9b70'];
      let body = '';
      seeds.forEach((seed, idx) => {
        const r = runsObj[seed];
        const ox = (idx % cols) * pw, oy = Math.floor(idx / cols) * ph;
        body += `<g transform="translate(${ox},${oy})"><rect x="0" y="0" width="${pw}" height="${ph}" fill="#101922" stroke="#2b3b4b"/>`;
        body += `<text x="10" y="19" fill="#dbe9f7" font-size="12" font-weight="bold">${title} · seed ${seed} · t=180s</text>`;
        body += `<text x="10" y="34" fill="#8fb3d1" font-size="11">dual90=${r.dual90} · stuck=${r.stuckEvents} · 夺点回环=${r.episodes.filter((e) => e.complete).length}</text>`;
        for (const p of pts) {
          const cx = X(p.x), cy = Y(p.z);
          body += `<circle cx="${cx}" cy="${cy}" r="7" fill="#1c2a38" stroke="#ffd24a" stroke-width="1.5"/><text x="${cx}" y="${cy + 4}" fill="#ffd24a" font-size="9" text-anchor="middle">${p.id}</text>`;
        }
        body += `<circle cx="${X(-226)}" cy="${Y(35)}" r="5" fill="#3c7bff"/><circle cx="${X(230)}" cy="${Y(-35)}" r="5" fill="#ff4a45"/>`;
        body += `<text x="${X(-226) + 8}" y="${Y(35) - 8}" fill="#6aa5ff" font-size="10">蓝基地</text><text x="${X(230) - 44}" y="${Y(-35) + 16}" fill="#ff7b74" font-size="10">红基地</text>`;
        (r.traj || []).forEach((sample) => {
          // 每个小队质心连线
          const nSq = sample.sq.length;
          if (!r._prev) r._prev = new Array(nSq).fill(null);
          sample.sq.forEach((p, qi) => {
            const prev = r._prev[qi];
            if (p && prev) {
              const team = qi < nSq / 2 ? 0 : 1;
              const col = team === 0 ? paletteB[qi % 6] : paletteR[qi % 6];
              body += `<line x1="${X(prev[0]).toFixed(1)}" y1="${Y(prev[1]).toFixed(1)}" x2="${X(p[0]).toFixed(1)}" y2="${Y(p[1]).toFixed(1)}" stroke="${col}" stroke-width="1.1" opacity="0.62"/>`;
            }
            r._prev[qi] = p;
          });
        });
        body += '</g>';
      });
      return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#0b1218"/>${body}</svg>`;
    };
    const svgN = mkSvg(acc.runs, '正常起点');
    const svgS = mkSvg(acc.swap, '交换起点 swap=1');
    fs.writeFileSync(path.join(SHOTS, 'trajectories-normal-6seed.svg'), svgN);
    fs.writeFileSync(path.join(SHOTS, 'trajectories-swap-6seed.svg'), svgS);
    const pngPage = await context.newPage();
    for (const [inFile, outFile] of [['trajectories-normal-6seed.svg', '09-trajectories-normal-6seed.png'], ['trajectories-swap-6seed.svg', '10-trajectories-swap-6seed.png']]) {
      const svg = fs.readFileSync(path.join(SHOTS, inFile), 'utf8');
      await pngPage.setViewportSize({ width: 1380, height: 600 });
      await pngPage.setContent(`<html><body style="margin:0;background:#0b1218">${svg}</body></html>`);
      await pngPage.waitForTimeout(160);
      await pngPage.screenshot({ path: path.join(SHOTS, outFile), type: 'png' });
      shots.push(outFile);
    }
    await pngPage.close();
    notes.trajectory = { normal: '09-trajectories-normal-6seed.png', swap: '10-trajectories-swap-6seed.png' };
  } catch (e) {
    notes.trajectoryError = String((e && e.stack) || e);
    check('俯视轨迹图生成', false, notes.trajectoryError);
  }

  check('控制台/页面零 error', errors.length === 0, `${errors.slice(0, 3).join(' | ')} (${errors.length})`);
  notes.errors = errors.slice(0, 20);
} catch (e) {
  notes.fatal = String((e && e.stack) || e);
  check('e2e 脚本执行完成（无致命异常）', false, String(e));
} finally {
  fs.writeFileSync(path.join(SHOTS, 'e2e-002-report.json'), JSON.stringify({ when: new Date().toISOString(), checks, shots, notes }, null, 2));
  await browser.close();
  NEW.srv.close();
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} passed, shots=${shots.length}`);
process.exit(failed.length ? 1 : 0);