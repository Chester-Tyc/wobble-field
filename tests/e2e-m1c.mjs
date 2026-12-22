// WOBBLE-001C 自动化实测脚本（《玩具边境 v2》纵深战场：三层梯田 / 浅滩 / 围院 / 蹲伏 / 低掩体）
// 用法：npm run build && node tests/e2e-m1c.mjs
// 起本地静态服务托管 dist/，用本机 Chrome/Edge（playwright-core）跑关键流程并截图到 shots/m1c/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'shots', 'm1c');
fs.mkdirSync(SHOTS, { recursive: true });

// 清理上一轮临时冒烟图
for (const f of fs.readdirSync(SHOTS)) {
  if (f.startsWith('_smoke')) fs.rmSync(path.join(SHOTS, f), { force: true });
}

if (!fs.existsSync(path.join(DIST, 'index.html'))) {
  console.error('dist/index.html not found. Run `npm run build` first.');
  process.exit(2);
}

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
const chromePath = BROWSERS.find((p) => fs.existsSync(p));
if (!chromePath) {
  console.error('No local Chrome/Edge found.');
  process.exit(2);
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.map': 'application/json',
};

const server = http.createServer((req, res) => {
  const u = decodeURIComponent((req.url || '/').split('?')[0]);
  let fp = path.join(DIST, u === '/' ? 'index.html' : u);
  if (!fp.startsWith(DIST)) {
    res.writeHead(403);
    res.end();
    return;
  }
  if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) fp = path.join(DIST, 'index.html');
  res.writeHead(200, {
    'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(fp).pipe(res);
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const BASE = `http://127.0.0.1:${server.address().port}`;

const checks = [];
const shots = [];
const notes = {};
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail !== '' ? ' | ' + detail : ''}`);
}
const r2 = (v) => Math.round(v * 100) / 100;
const dist3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

const launchArgs = [
  '--window-size=1460,900',
  '--mute-audio',
  '--autoplay-policy=no-user-gesture-required',
  '--disable-features=CalculateNativeWinOcclusion',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--disable-backgrounding-occluded-windows',
];

let browser;
let headed = true;
try {
  browser = await chromium.launch({ executablePath: chromePath, headless: false, args: launchArgs });
} catch (e) {
  headed = false;
  console.log('headed launch failed, falling back to headless:', String(e.message || e).split('\n')[0]);
  browser = await chromium.launch({
    executablePath: chromePath,
    headless: true,
    args: [...launchArgs, '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'],
  });
}
notes.headed = headed;
notes.executable = chromePath;

const context = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
const warnings = [];
const pageErrors = [];
page.on('console', (m) => {
  const t = m.type();
  if (t === 'error') errors.push(m.text());
  else if (t === 'warning') warnings.push(m.text());
});
page.on('pageerror', (e) => pageErrors.push(String((e && e.stack) || e)));
page.on('requestfailed', (r) => errors.push(`REQFAIL ${r.url()}`));

const call = (name, ...args) => page.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
const snap = () => call('snapshot');
const shot = async (name) => {
  await page.screenshot({ path: path.join(SHOTS, name), type: 'png' });
  shots.push(name);
};
const sleep = (ms) => page.waitForTimeout(ms);
const drawInfo = () =>
  page.evaluate(() => {
    try {
      const r = window.__wobble.game.engine.renderer.info;
      return { calls: r.render.calls, triangles: r.render.triangles, geometries: r.memory.geometries };
    } catch {
      return null;
    }
  });

async function waitState(target, timeout = 8000) {
  const t0 = Date.now();
  let s = await snap();
  while (Date.now() - t0 < timeout) {
    if (s.state === target) return s;
    await sleep(100);
    s = await snap();
  }
  return s;
}

/** 计算从位置 p 看向点 t 的 yaw/pitch（本游戏约定 forward = (-sin yaw, sin pitch, -cos yaw)） */
function lookAngles(px, py, pz, tx, ty, tz) {
  const dx = tx - px;
  const dy = ty - py;
  const dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

/** 在敌人附近找一个开阔落点并传送（可选 losTo：要求落点眼位到该点通视，避免隔墙/掩体） */
async function placeNear(ex, ez, dist, rotation = 0, losTo = null) {
  const len = Math.hypot(ex, ez) || 1;
  const cands = [
    [-ex / len, -ez / len],
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
    [-0.7 * (ez >= 0 ? 1 : -1), 0.7 * (ex >= 0 ? -1 : 1)],
    [0.7 * (ez >= 0 ? 1 : -1), 0.7 * (ex >= 0 ? 1 : -1)],
  ];
  for (let i = 0; i < cands.length; i++) {
    const [ux, uz] = cands[(i + rotation) % cands.length];
    const px = ex + ux * dist;
    const pz = ez + uz * dist;
    if (Math.hypot(px, pz) > 98) continue;
    await call('teleport', px, pz);
    await sleep(70);
    const s = await snap();
    if (!(s.player.floor > -0.55 && s.player.alive)) continue;
    if (losTo) {
      const gx = s.player.pos[0];
      const gy = s.player.pos[1] + 1.62;
      const gz = s.player.pos[2];
      const dx = losTo.x - gx;
      const dy = losTo.y - gy;
      const dz = losTo.z - gz;
      const d = Math.hypot(dx, dy, dz);
      if (d > 3) {
        const hit = await call('ray', gx, gy, gz, dx, dy, dz, d - 1.2);
        if (hit !== null) continue;
      }
    }
    return s;
  }
  return null;
}

/** FPS 视角把准星对准某敌人胸口（直接由眼位计算） */
async function aimFPS(unitId) {
  for (let i = 0; i < 3; i++) {
    const s = await snap();
    const u = await call('unit', unitId);
    if (!u || !u.alive) return { s, u: null };
    const eye = [s.player.pos[0], s.player.pos[1] + 1.62, s.player.pos[2]];
    const a = lookAngles(eye[0], eye[1], eye[2], u.x, u.y + 1.15, u.z);
    await call('look', a.yaw, a.pitch);
    await sleep(70);
  }
  return { s: await snap(), u: await call('unit', unitId) };
}

/** TPS 视角把屏幕中心相机射线对准某敌人胸口（相机位置随 yaw/pitch 变化，迭代收敛；近距离敌人收敛慢，故多迭代 + 末段快速微调） */
async function aimTPS(unitId) {
  for (let i = 0; i < 10; i++) {
    const s = await snap();
    const u = await call('unit', unitId);
    if (!u || !u.alive) return { s, u: null };
    const cam = s.camera.pos;
    const a = lookAngles(cam[0], cam[1], cam[2], u.x, u.y + 1.15, u.z);
    await call('look', a.yaw, a.pitch);
    await sleep(i < 4 ? 45 : 24);
  }
  return { s: await snap(), u: await call('unit', unitId) };
}

async function burst(ms) {
  await page.mouse.down();
  await sleep(ms);
  await page.mouse.up();
}

/** 把鼠标先挪到画面中心（后续开火不再移动鼠标，避免 movementY 带偏视角） */
async function primeMouse() {
  await page.mouse.move(720, 405);
  await sleep(80);
}

try {
  // ================= A. 标题界面 + 地图静态校验 =================
  await page.goto(`${BASE}/?nolock=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble && typeof window.__wobble.snapshot === 'function', null, { timeout: 20000 });
  await sleep(1300);
  let s = await snap();
  const webgl = await page.evaluate(() => {
    const c = document.getElementById('game');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    return gl ? gl.getParameter(gl.VERSION) : null;
  });
  const wi = await call('world');
  const pts = await page.evaluate(() => window.__wobble.points);
  notes.world = wi;
  notes.points = pts;
  notes.webgl = webgl;

  const expectPts = { A: [-90, 0], B: [0, -62], C: [0, 0], D: [0, 62], E: [90, 0] };
  const ptsOk = ['A', 'B', 'C', 'D', 'E'].every((id) => {
    const p = pts.find((q) => q.id === id);
    return p && Math.abs(p.x - expectPts[id][0]) < 1e-6 && Math.abs(p.z - expectPts[id][1]) < 1e-6;
  });
  check('五据点严格按玩具边境 v2 坐标（A-90/0 B0/-62 C0/0(顶+6.0) D0/62 E90/0）', ptsOk && pts.find((p) => p.id === 'C').y === 6, pts.map((p) => `${p.id}(${p.x},${p.y},${p.z})`).join(' '));
  // 地形左右对称
  let maxAsym = 0;
  for (let x = -100; x <= 100; x += 20) {
    for (let z = -120; z <= 120; z += 20) {
      const a = await call('terrain', x, z);
      const b = await call('terrain', -x, z);
      maxAsym = Math.max(maxAsym, Math.abs(a - b));
    }
  }
  check('地形严格左右对称（x→-x 最大误差 < 1e-6）', maxAsym < 1e-6, `maxAsym=${maxAsym.toExponential(2)}`);
  // 铁塔山（三层梯田）+ 浅溪/浅滩 + 三石桥 + 道路/导航/掩体
  const hillTop = await call('terrain', 0, 0);
  const streamBed0 = await call('terrain', 0, await call('streamZ', 0));
  const bridgeMid = await call('bridge', 0, 50);
  const bridgeW = await call('bridge', -62, await call('streamZ', -62));
  const bridgeE = await call('bridge', 62, await call('streamZ', 62));
  const deckCenter = await call('ground', 0, 50);
  const fordW = await call('terrain', -26, await call('streamZ', -26));
  const fordE = await call('terrain', 26, await call('streamZ', 26));
  notes.terracing = wi.terracing;
  check('C 信号铁塔山 +6.0m 平顶 + 三层梯田（中台 3.85 / 下台 1.95 / 山脚 <1）', Math.abs(hillTop - 6.0) < 1e-6 && Math.abs(wi.hillTopY - 6.0) < 0.01 && Math.abs(wi.terracing.top - 6.0) < 0.02 && Math.abs(wi.terracing.mid - 3.85) < 0.06 && Math.abs(wi.terracing.low - 1.95) < 0.06 && wi.terracing.foot < 1.0 && wi.terracing.foot < wi.terracing.low - 0.6, `terracing=${JSON.stringify(wi.terracing)}`);
  check('约 28m 红白信号铁塔（塔顶 34.0m，含天线 >38.6m）', wi.towerTopY === 34 && wi.towerAntennaTopY > 38.6 && wi.towerPos[0] === 0, `towerTopY=${wi.towerTopY} antenna=${wi.towerAntennaTopY} at (${wi.towerPos})`);
  check('偏南深浅溪（中心河床 -2.0m）+ 2 处浅滩（x=±26 河床 -0.75m 可蹚水）', streamBed0 < -1.5 && Math.abs(streamBed0 + 2.0) < 0.05 && wi.streamSamples.every(([x, z]) => z >= 48 && z <= 57.5) && wi.fords.length === 2 && Math.abs(fordW + 0.75) < 0.05 && Math.abs(fordE + 0.75) < 0.05 && Math.abs(fordW - fordE) < 1e-6, `bed(0,50)=${r2(streamBed0)} fordW=${r2(fordW)} fordE=${r2(fordE)} fords=${JSON.stringify(wi.fords.map((f) => [f.x, r2(f.bedY)]))}`);
  check('3 座实心宽石桥（西石桥 / 中南主桥 12m 宽 / 东石桥，桥面 0.9m）', bridgeMid === 0.9 && bridgeW === 0.9 && bridgeE === 0.9 && deckCenter === 0.9 && wi.bridges.length === 3 && wi.bridges.map((b) => b.name).join(',') === '西石桥,中南主桥,东石桥' && wi.bridges[1].halfW === 6 && wi.bridges[0].halfW === 5 && wi.bridges[2].halfW === 5, `mid=${bridgeMid} west=${bridgeW} east=${bridgeE} ground(0,50)=${deckCenter} ${wi.bridges.map((b) => `${b.name}@x${b.x} w${b.halfW * 2}m`).join(' ')}`);
  check('地图纵深要素：13 条贴地道路 / 75 导航节点 / 高低双姿态掩体点 / 4 段壕沟 / 4 座土丘 / 树石 InstancedMesh', wi.roads === 13 && wi.roadMesh && wi.navNodes === 75 && wi.coverPoints >= 80 && wi.coverHigh >= 25 && wi.coverLow >= 15 && wi.trenches === 4 && wi.mounds.length === 4 && wi.trees >= 100 && wi.rocks >= 30, `roads=${wi.roads} nav=${wi.navNodes} coverPts=${wi.coverPoints}(high=${wi.coverHigh}/low=${wi.coverLow}) trenches=${wi.trenches} mounds=${wi.mounds.length} trees=${wi.trees} rocks=${wi.rocks} staticTris=${wi.staticTris} clouds=${wi.clouds}`);
  check('初始票数 250v250 / 归属 A 蓝 E 红', s.tickets[0] === 250 && s.tickets[1] === 250 && JSON.stringify(s.pointOwner) === '[0,null,null,null,1]' && s.rigsInUse === 24, `${JSON.stringify(s.tickets)} ${JSON.stringify(s.pointOwner)}`);

  const diMenu = await drawInfo();
  notes.draw = { m1Baseline: 849, m1bMenuRef: 240, m1bPlayRef: 198, m1cMenu: diMenu, m1cPlay: null };
  check('draw calls 合批：标题俯视全图明显低于 M1 基线 849（且不高于 001B 的 240）', diMenu && diMenu.calls < 400 && diMenu.calls <= 260, `menu calls=${diMenu?.calls} (M1=849, -${Math.round((1 - diMenu.calls / 849) * 100)}%) tris=${diMenu?.triangles}`);
  await shot('01-menu.png');

  // ================= B. 开局：检查站前大道直视 C 铁塔 =================
  await page.click('#btn-start');
  s = await waitState('playing', 4000);
  await sleep(260);
  await primeMouse();
  await call('look', -Math.PI / 2, 0);
  await sleep(200);
  s = await snap();
  const p0 = s.player.pos;
  check('开局出生在检查站大门前开阔大道（≈ -87.2, 0），FPS 面向 +X', s.state === 'playing' && Math.abs(p0[0] + 87.2) < 1.6 && Math.abs(p0[2]) < 1.2 && Math.abs(s.player.yaw - 1.57) < 0.05 && s.player.view === 'fps', `pos=${JSON.stringify(p0)} yaw=${s.player.yaw}`);
  // 视线检查：眼位 → 铁塔塔身中段 / 铁塔顶；以及正前方 12m 无遮挡
  const eye = [p0[0], p0[1] + 1.62, p0[2]];
  const towerMid = [0, 6.0 + 14, 4.6];
  const dMid = dist3(eye, towerMid);
  const aMid = lookAngles(eye[0], eye[1], eye[2], towerMid[0], towerMid[1], towerMid[2]);
  const hitTowerMid = await call('ray', eye[0], eye[1], eye[2], -Math.sin(aMid.yaw) * Math.cos(aMid.pitch), Math.sin(aMid.pitch), -Math.cos(aMid.yaw) * Math.cos(aMid.pitch), dMid - 4);
  const towerTop = [0, 6.0 + 28, 4.6];
  const dTop = dist3(eye, towerTop);
  const aTop = lookAngles(eye[0], eye[1], eye[2], towerTop[0], towerTop[1], towerTop[2]);
  const hitTowerTop = await call('ray', eye[0], eye[1], eye[2], -Math.sin(aTop.yaw) * Math.cos(aTop.pitch), Math.sin(aTop.pitch), -Math.cos(aTop.yaw) * Math.cos(aTop.pitch), dTop - 6);
  const hitAhead = await call('ray', eye[0], eye[1], eye[2], 1, 0.06, 0, 14);
  check('开局第一眼直视 C 信号铁塔（塔身/塔顶通视无遮挡）', hitTowerMid === null && hitTowerTop === null, `hitMid=${hitTowerMid} (dist ${r2(dMid)}m) hitTop=${hitTowerTop} (dist ${r2(dTop)}m)`);
  check('出生点正前方 14m 大道无沙袋/队友/掩体挡脸', hitAhead === null, `ray(eye→+X,14m)=${hitAhead}`);
  await shot('02-start-fps-avenue.png');
  await call('look', -Math.PI / 2, 0.2);
  await sleep(220);
  await shot('03-start-fps-tower.png');
  await call('look', -Math.PI / 2, 0);
  await sleep(100);

  // ================= B2. 立刻冲 C 信号铁塔山占点（+250 占领据点）=================
  await call('god', true);
  await call('teleport', 0, 0, 0);
  await sleep(260);
  s = await snap();
  check('上到 C 信号铁塔山平顶（y=6.0）', Math.abs(s.player.pos[1] - 6.0) < 0.3 && s.player.floor === 6, `pos=${JSON.stringify(s.player.pos)} floor=${s.player.floor}`);
  const scoreBeforeCap = s.score;
  let capShot = false;
  let capPop = '';
  let capScore = 0;
  const capT0 = Date.now();
  while (Date.now() - capT0 < 16000) {
    s = await snap();
    if (!capShot && s.control[2] > 0.3 && s.control[2] < 0.92) {
      await shot('10-c-capturing.png');
      capShot = true;
    }
    if (s.pointOwner[2] === 0) {
      capScore = s.score;
      capPop = await page.textContent('#score-pops');
      await shot('11-c-capture-pop.png');
      break;
    }
    if (s.state !== 'playing') break;
    await sleep(120);
  }
  check('占下 C 信号铁塔山：+250 占领据点得分连跳', s.pointOwner[2] === 0 && capScore - scoreBeforeCap >= 250 && capPop.includes('占领据点') && capPop.includes('+250'), `owner=${JSON.stringify(s.pointOwner)} score +${capScore - scoreBeforeCap} pops="${capPop.replace(/\s+/g, ' ').trim().slice(0, 60)}" took=${Date.now() - capT0}ms`);

  // ================= C. TPS 贴墙穿背修复 =================
  await page.keyboard.press('KeyV');
  await sleep(520);
  s = await snap();
  check('V 切 TPS：开阔地相机距离 ≈4.6m，自身模型可见', s.player.view === 'tps' && s.tpsCamDist > 3.5 && s.tpsSelfHidden === false && s.playerRigVisible === true, `view=${s.player.view} tpsCamDist=${s.tpsCamDist} hidden=${s.tpsSelfHidden} rigVisible=${s.playerRigVisible}`);
  // 贴到 B 主仓东墙（x=7.6 厚 0.45，z=-69.8 为窗洞以北的实体墙段）外侧 0.5m，背对墙面向 +X（前方开阔）
  await call('teleport', 8.35, -69.8, -Math.PI / 2);
  await sleep(520);
  s = await snap();
  check('TPS 贴墙：相机被推近 <1.4m 时自动隐藏自身模型（不穿背）', s.tpsCamDist < 1.4 && s.tpsSelfHidden === true && s.playerRigVisible === false, `tpsCamDist=${s.tpsCamDist} hidden=${s.tpsSelfHidden} rigVisible=${s.playerRigVisible} cam=${JSON.stringify(s.camera.pos)}`);
  await shot('04-tps-wall-hidden.png');
  // 离墙 2.8m：相机距离 >1.4m → 恢复显示自身
  await call('teleport', 11.0, -69.0, -Math.PI / 2);
  await sleep(420);
  s = await snap();
  check('TPS 离墙 2m+：相机距离恢复 >1.4m 并重新显示自身', s.tpsCamDist > 1.4 && s.tpsSelfHidden === false && s.playerRigVisible === true, `tpsCamDist=${s.tpsCamDist} hidden=${s.tpsSelfHidden} rigVisible=${s.playerRigVisible}`);
  await shot('05-tps-wall-visible.png');
  await page.keyboard.press('KeyV');
  await sleep(380);
  s = await snap();
  check('再按 V 切回 FPS', s.player.view === 'fps' && s.playerRigVisible === false, `view=${s.player.view}`);

  // ================= D. TPS 准星视差修复 =================
  await call('god', true);
  let e = await call('nearestEnemy');
  await placeNear(e.x, e.z, 11.5, 0, { x: e.x, y: e.y + 1.15, z: e.z });
  await page.keyboard.press('KeyV');
  await sleep(420);
  let aimRes = await aimTPS(e.id);
  let target = aimRes.u;
  let sA = aimRes.s;
  let aimErr = target && sA.aimPoint ? dist3(sA.aimPoint, [target.x, target.y + 1.15, target.z]) : 99;
  let aimPlayerDist = target ? Math.hypot(target.x - sA.player.pos[0], target.z - sA.player.pos[2]) : 0;
  // 连射（每组重新把准星对到敌人胸口）；未命中的话换一个通视落点重来
  let hpBefore = target ? target.health : -1;
  let d0 = (await snap()).redDeaths;
  let tpsHit = false;
  for (let round = 0; round < 3 && !tpsHit; round++) {
    if (round > 0) {
      const en0 = await call('nearestEnemy');
      if (!en0) break;
      await placeNear(en0.x, en0.z, 11.5, round + 1, { x: en0.x, y: en0.y + 1.15, z: en0.z });
      await sleep(180);
      e = en0;
      aimRes = await aimTPS(e.id);
      target = aimRes.u;
      sA = aimRes.s;
      aimErr = target && sA.aimPoint ? dist3(sA.aimPoint, [target.x, target.y + 1.15, target.z]) : 99;
      aimPlayerDist = target ? Math.hypot(target.x - sA.player.pos[0], target.z - sA.player.pos[2]) : 0;
      hpBefore = target ? target.health : -1;
      d0 = (await snap()).redDeaths;
    }
    for (let i = 0; i < 5 && !tpsHit; i++) {
      await aimTPS(e.id);
      await burst(230);
      await sleep(120);
      const st = await snap();
      const u2 = await call('unit', e.id);
      if (st.redDeaths > d0 || (u2 && u2.alive && u2.health < hpBefore)) tpsHit = true;
    }
  }
  notes.tpsAim = { aimErr: r2(aimErr), aimPlayerDist: r2(aimPlayerDist), hpBefore, aimPoint: sA.aimPoint, hit: tpsHit };
  check('TPS 准星视差修复：相机中心射线 aimPoint 落在敌人胸口', aimErr < 0.9, `aimPoint=${JSON.stringify(sA.aimPoint)} 敌人(${e.id} ${e.name}) 误差=${r2(aimErr)}m 距离=${r2(aimPlayerDist)}m`);
  check('TPS 指哪打哪：准星对胸连射命中扣血/击杀（旧版因 0.85m 右肩视差会全部打偏）', tpsHit, `hpBefore=${hpBefore} hit=${tpsHit}`);
  await shot('06-tps-parallax-fight.png');
  await page.keyboard.press('KeyV');
  await sleep(380);

  // ================= E. Q 标点 + 击杀得分连跳 =================
  await sleep(200);
  e = await call('nearestEnemy');
  let spottedOk = false;
  let scoreBeforeSpot = (await snap()).score;
  let unitAfterSpot = null;
  for (let attempt = 0; attempt < 4 && !spottedOk; attempt++) {
    if (!e) break;
    const rr = await aimFPS(e.id);
    if (!rr.u || !rr.u.alive) {
      e = await call('nearestEnemy');
      continue;
    }
    await page.keyboard.press('KeyQ');
    await sleep(160);
    const st = await snap();
    unitAfterSpot = await call('unit', e.id);
    if (st.spotted.some((x) => x.id === e.id) && unitAfterSpot && unitAfterSpot.spotT > 5) {
      spottedOk = true;
      target = unitAfterSpot;
      sA = st;
      break;
    }
    e = await call('nearestEnemy');
  }
  const scoreAfterSpot = (await snap()).score;
  check('Q 键标点：准星瞄到的红兵头顶挂亮红倒三角 ≈6 秒，小地图同步显示', spottedOk && scoreAfterSpot - scoreBeforeSpot >= 25, `spotted=${JSON.stringify(sA.spotted)} unitSpotT=${unitAfterSpot?.spotT} score +${scoreAfterSpot - scoreBeforeSpot}`);
  await shot('07-spot-marker.png');

  // 顺手把它击倒，验证 +100/+50 得分连跳与击飞分级（按住扳机 + 每 45ms 用最新敌人位置重新校枪，抵消 AI 横移）
  const killsBeforeK = (await snap()).player.kills;
  let killOk = false;
  let popText = '';
  let launchInfo = null;
  let scoreBeforeKill = (await snap()).score;
  if (e) {
    const curEn = await call('nearestEnemy');
    if (curEn && curEn.dist > 22) {
      await placeNear(curEn.x, curEn.z, 11, 1);
      await sleep(150);
    }
    let cur = e.id;
    await page.mouse.down();
    const kT0 = Date.now();
    while (!killOk && Date.now() - kT0 < 9000) {
      let u = await call('unit', cur);
      if (!u || !u.alive) {
        const en2 = await call('nearestEnemy');
        if (!en2) break;
        cur = en2.id;
        u = await call('unit', cur);
      }
      const sNow = await snap();
      if (sNow.player.kills > killsBeforeK) {
        killOk = true;
        popText = await page.textContent('#score-pops');
        break;
      }
      if (!u) break;
      const eyeK = [sNow.player.pos[0], sNow.player.pos[1] + 1.62, sNow.player.pos[2]];
      const aK = lookAngles(eyeK[0], eyeK[1], eyeK[2], u.x, u.y + 1.12, u.z);
      await call('look', aK.yaw, aK.pitch);
      await sleep(45);
    }
    await page.mouse.up();
    await sleep(90);
    if (!popText) popText = await page.textContent('#score-pops');
    const stK = await snap();
    launchInfo = stK.lastLaunch;
    notes.kill = { popText: popText.replace(/\s+/g, ' ').trim(), launch: launchInfo, scoreDelta: stK.score - scoreBeforeKill, head: popText.includes('爆头奖励') };
    await shot('08-kill-scorepop.png');
    check('击倒得分连跳：+100 击倒敌人（爆头额外 +50 爆头奖励）', killOk && popText.includes('击倒敌人') && popText.includes('+100') && stK.score - scoreBeforeKill >= 100, `kills=${stK.player.kills} scoreDelta=${stK.score - scoreBeforeKill} pops="${popText.replace(/\s+/g, ' ').trim().slice(0, 80)}"`);
    check('击飞分级：步枪击倒 launch=1×（爆头 1.35×）', launchInfo && launchInfo.launch >= 1 && launchInfo.launch <= 1.35 && launchInfo.mode !== 'explode', JSON.stringify(launchInfo));
  }

  // ================= F. 后坐力回弹 / 受击方向弧 / 脱战回血 =================
  await call('teleport', -98.0, 1.5, -Math.PI / 2); // A 哨所围院内安静角落（避开营房/车库/油桶）
  await sleep(300);
  await primeMouse();
  await call('look', -Math.PI / 2, 0.02);
  await sleep(140);
  const sR0 = await snap();
  await page.keyboard.press('Digit2');
  await sleep(520);
  await call('look', -Math.PI / 2, 0.02);
  await sleep(100);
  const p0r = (await snap()).pitch;
  await page.mouse.down();
  await sleep(40);
  await page.mouse.up();
  let peak = p0r;
  for (let i = 0; i < 7; i++) {
    const st = await snap();
    if (st.pitch > peak) peak = st.pitch;
    await sleep(12);
  }
  await sleep(850);
  const sR2 = await snap();
  notes.recoil = { p0: p0r, peak, p2: sR2.pitch, debt0: sR0.recoilDebtPitch };
  const kick = peak - p0r;
  const recovered = peak - sR2.pitch;
  check('后坐力轻微回弹：开火抬枪后自动回落一部分（非全部归位）', kick > 0.004 && recovered > kick * 0.3 && recovered < kick * 0.95, `pitch ${p0r} → 开火峰值 ${peak} → 回弹后 ${sR2.pitch}（kick=${r2(kick)} recovered=${r2(recovered)}）`);
  await page.keyboard.press('Digit1');
  await sleep(450);

  // 右键开镜（ADS）：FOV 收窄放大 + 腰射装饰件（玩具镜筒/照门座）隐藏 + 枪移到中线前推、机械准星落在准星点下方
  await primeMouse();
  await call('look', -Math.PI / 2, 0.02);
  await sleep(120);
  const vmProbe = () =>
    page.evaluate(() => {
      const g = window.__wobble.game;
      return {
        fov: Math.round(g.engine.camera.fov * 10) / 10,
        adsAmt: Math.round(g.playerState.adsAmt * 100) / 100,
        x: Math.round(g.vmRoot.position.x * 1000) / 1000,
        y: Math.round(g.vmRoot.position.y * 1000) / 1000,
        z: Math.round(g.vmRoot.position.z * 100) / 100,
        hidden: g.vm.adsHidden.map((m) => !m.visible),
      };
    });
  const ads0 = await vmProbe();
  await page.mouse.down({ button: 'right' });
  await sleep(700);
  const ads1 = await vmProbe();
  await shot('24-ads-rifle.png');
  await page.mouse.up({ button: 'right' });
  await sleep(550);
  const ads2 = await vmProbe();
  notes.ads = { hip: ads0, ads: ads1, after: ads2 };
  check(
    '右键开镜 ADS：FOV 64→38 放大、镜筒/照门座隐藏、枪身贴中线前推不遮准星（松开复位）',
    ads0.fov === 64 && Math.abs(ads1.fov - 38) < 0.6 && ads1.adsAmt === 1 && ads1.hidden.every(Boolean) && ads1.x === 0 && ads1.y <= -0.09 && ads1.z <= -0.6 && ads2.fov === 64 && ads0.hidden.every((h) => !h) && ads2.hidden.every((h) => !h),
    `hip=${JSON.stringify(ads0)} ads=${JSON.stringify(ads1)} after=${JSON.stringify(ads2)}`,
  );

  // 受击方向弧：来自右侧（+Z）与正前方（+X）
  await call('look', -Math.PI / 2, 0);
  await sleep(100);
  await call('damagePlayer', 8, [0, 1]);
  await sleep(140);
  const sD1 = await snap();
  const arcShown = await page.evaluate(() => document.getElementById('dmg-arc').classList.contains('show'));
  const arcAngleStyle = await page.evaluate(() => document.getElementById('dmg-arc').firstElementChild.style.transform);
  await shot('09-dmg-arc.png');
  await sleep(350);
  await call('damagePlayer', 8, [1, 0]);
  await sleep(140);
  const sD2 = await snap();
  notes.dmgArc = { right: sD1.dmgArc, front: sD2.dmgArc, style: arcAngleStyle };
  check('受击方向弧：右侧中弹指向右（≈+π/2），正前方中弹指向正前（≈0）', Math.abs(sD1.dmgArc.angle - Math.PI / 2) < 0.16 && Math.abs(sD2.dmgArc.angle) < 0.16 && arcShown && /rotate/.test(arcAngleStyle), `right=${sD1.dmgArc.angle} front=${sD2.dmgArc.angle} classShow=${arcShown} style=${arcAngleStyle}`);

  // 脱战回血：4.5s 后开始缓慢回血
  await call('setHealth', 55);
  await sleep(250);
  const h0 = (await snap()).player.health;
  await sleep(1800);
  const h1 = (await snap()).player.health;
  await sleep(3700); // 累计约 5.75s（刚过 4.5s 阈值）
  const h2 = (await snap()).player.health;
  await sleep(1500);
  const h3 = (await snap()).player.health;
  notes.regen = { h0, h1, h2, h3 };
  check('脱战回血：4.5s 内不回血，之后缓慢回满', h0 <= 56 && h1 <= 57 && h2 > h1 + 3 && h3 > h2 + 8, `健康值 ${h0} →(2s)${h1} →(5.8s)${h2} →(7.3s)${h3}`);

// ================= G. C 信号铁塔山：山上山下交火 + Q 标点 + 得分连跳 + 2.5× 击飞 =================
  await call('god', true);
  // 站在 C 山平台东缘（x≈7）面朝下坡大道 → 山下的红兵能看见山顶的玩家，玩家也能俯瞰来敌
  await call('teleport', 7.0, 0, -Math.PI / 2);
  await sleep(320);
  s = await snap();
  // 山脚红兵视线校验：从东侧大道山脚（x=34, y=地面+1.55）→ 山顶东缘玩家胸口，应通视
  const footEye = [34, (await call('ground', 34, 0)) + 1.55, 0];
  const chestTop = [7.0, 6.0 + 1.15, 0];
  const dLos = dist3(footEye, chestTop);
  const aLos = lookAngles(footEye[0], footEye[1], footEye[2], chestTop[0], chestTop[1], chestTop[2]);
  const losHit = await call('ray', footEye[0], footEye[1], footEye[2], -Math.sin(aLos.yaw) * Math.cos(aLos.pitch), Math.sin(aLos.pitch), -Math.cos(aLos.yaw) * Math.cos(aLos.pitch), dLos - 1.2);
  check('C 信号铁塔山山脚 ↔ 山顶东缘通视（高低差 6.0m / 距离 27m 无遮挡）', losHit === null, `ray=${losHit}`);
  // 等红队来抢 C：期间采样「AI 山上下对射」与气泡
  const watcherHits = [];
  let nearestClose = null;
  let maxAiCrouched = 0;
  const wT0 = Date.now();
  while (Date.now() - wT0 < 34000) {
    const ws = await call('watchers');
    if (ws && ws.length) {
      for (const w of ws) {
        if (Math.abs(w.dy) >= 3.5 && w.dist >= 16) watcherHits.push(w);
      }
    }
    const ww = await call('nearestEnemy');
    if (ww) {
      nearestClose = ww;
      if (ww.dist < 42) break;
    }
    s = await snap();
    if (s.aiCrouched > maxAiCrouched) maxAiCrouched = s.aiCrouched;
    if (s.state !== 'playing') break;
    await sleep(150);
  }
  // 再给 2.5 秒让 watchers 采样（红兵已在山坡/山脚举枪）
  for (let k = 0; k < 12 && watcherHits.length === 0; k++) {
    const ws = await call('watchers');
    if (ws && ws.length) {
      for (const w of ws) {
        if (Math.abs(w.dy) >= 3.5 && w.dist >= 16) watcherHits.push(w);
      }
    }
    await sleep(140);
  }
  notes.watchers = { count: watcherHits.length, sample: watcherHits.slice(0, 3) };
  check('AI 高低差感知放宽：山脚/山坡红兵（高差≥3.5m、距离≥16m）把山顶玩家锁定为目标', watcherHits.length >= 1, `命中采样 ${watcherHits.length} 条 例=${JSON.stringify(watcherHits[0] || null)}`);
  check('12v12 AI 自主推进：红队向 C 信号铁塔山进攻到位', nearestClose && nearestClose.dist < 42, `最近红兵 ${nearestClose?.name} 距离=${nearestClose?.dist}m`);
  await shot('12a-c-hill-overlook.png');

  // 在 C 山上打一仗：FPS 瞄红兵 → Q 标点 → 补刀 → 击杀得分 + 立刻再标一个 → 同框截图
  let ckill = false;
  let spot2 = [];
  let popKill = '';
  let pops = '';
  if (nearestClose) {
    const kills0 = (await snap()).player.kills;
    const fT0 = Date.now();
    for (let i = 0; i < 22 && !ckill && Date.now() - fT0 < 22000; i++) {
      const en = await call('nearestEnemy');
      if (!en) break;
      if (en.dist > 46) {
        await sleep(260);
        continue;
      }
      const rr = await aimFPS(en.id);
      if (!rr.u || !rr.u.alive) continue;
      if (i === 0) {
        await page.keyboard.press('KeyQ');
        await sleep(130);
      }
      await page.mouse.down();
      await sleep(200);
      for (let t = 0; t < 5; t++) {
        if ((await snap()).player.kills > kills0) break;
        await sleep(25);
      }
      await page.mouse.up();
      const st = await snap();
      if (st.player.kills > kills0) {
        ckill = true;
        popKill = await page.textContent('#score-pops');
        break;
      }
    }
    // 刚击杀 → 立刻再标一个还站着的红兵（让「+100 击倒敌人」与「▼ 红三角」同框）
    // 注意 Q 有 0.6s 冷却且按一次必进冷却，所以每次按之前等冷却完、并在最后一刻重新对准
    for (let k = 0; k < 5 && spot2.length === 0; k++) {
      await sleep(660);
      let en2 = await call('nearestEnemy');
      for (let t = 0; t < 12 && en2; t++) {
        const uu = await call('unit', en2.id);
        if (uu && uu.alive) break;
        en2 = await call('nearestEnemy');
        await sleep(50);
      }
      if (!en2) break;
      const sNow = await snap();
      const uNow = await call('unit', en2.id);
      if (!uNow || !uNow.alive) continue;
      const eyeNow = [sNow.player.pos[0], sNow.player.pos[1] + 1.62, sNow.player.pos[2]];
      const aNow = lookAngles(eyeNow[0], eyeNow[1], eyeNow[2], uNow.x, uNow.y + 1.15, uNow.z);
      await call('look', aNow.yaw, aNow.pitch);
      await sleep(24);
      await page.keyboard.press('KeyQ');
      await sleep(95);
      const stC = await snap();
      spot2 = stC.spotted;
    }
    const stC = await snap();
    pops = await page.textContent('#score-pops');
    notes.chill = { ckill, popKill: popKill.replace(/\s+/g, ' ').trim(), pops: pops.replace(/\s+/g, ' ').trim().slice(0, 140), spotted: spot2, score: stC.score, kills: stC.player.kills };
    await shot('12-c-hill-fight-spot-score.png');
    check('C 山交火：FPS 击倒敌人 + 得分连跳 + 红兵头顶 ▼ 标点（画面含小地图）', ckill && popKill.includes('击倒敌人') && popKill.includes('+100') && spot2.length >= 1, `ckill=${ckill} popKill="${popKill.replace(/\s+/g, ' ').trim().slice(0, 60)}" spotted=${JSON.stringify(spot2)} pops现在="${pops.replace(/\s+/g, ' ').trim().slice(0, 90)}"`);
    // AI 掩体行为统计（进入掩体 / 探头次数）
    const aiSt = await page.evaluate(() => window.__wobble.aiStats());
    notes.ai = aiSt;
    check('AI 像人一样用掩体：会进高掩体躲避并横向探头开火（coverEntries / peeks 计数）', aiSt && aiSt.stats && aiSt.stats.coverEntries >= 1 && aiSt.stats.peeks >= 1, JSON.stringify(aiSt));
    notes.aiCrouch = { crouchHides: aiSt?.stats?.crouchHides, maxAiCrouched };
    check('AI 低掩体蹲藏：矮掩体后蹲下藏身（crouchHides 计数 / 场上同时蹲伏采样）', (aiSt && aiSt.stats && aiSt.stats.crouchHides >= 1) || maxAiCrouched >= 1, `crouchHides=${aiSt?.stats?.crouchHides} maxAiCrouched=${maxAiCrouched}`);
  }

  // 手雷 2.5× 高空翻滚：贴近红兵 8~10m 朝脚下扔
  let gThrow = false;
  let explKill = false;
  for (let attempt = 0; attempt < 4 && !explKill; attempt++) {
    let en = await call('nearestEnemy');
    if (!en) break;
    if ((await snap()).player.grenades <= 0) break;
    if (en.dist > 15 || en.dist < 9.5) {
      // 手雷平抛落点约 12.7m：站到敌人 12.2m 外，落点正好在脚下
      await placeNear(en.x, en.z, 12.2, attempt);
      await sleep(220);
      en = await call('nearestEnemy');
      if (!en) break;
    }
    const gg = await snap();
    const a = lookAngles(gg.player.pos[0], gg.player.pos[1] + 1.62, gg.player.pos[2], en.x, en.y + 1.0, en.z);
    await call('look', a.yaw, a.pitch);
    await sleep(70);
    const g0 = (await snap()).player.grenades;
    const k0 = (await snap()).player.kills;
    await page.keyboard.press('KeyG');
    await sleep(180);
    const stG = await snap();
    if (stG.player.grenades === g0 - 1) gThrow = true;
    if (!gThrow) break;
    await sleep(650);
    if (attempt === 0) await shot('13-grenade-flight.png');
    let boomShot = false;
    for (let t = 0; t < 44; t++) {
      await sleep(85);
      const st = await snap();
      if (!boomShot && st.effectsActive >= 8) {
        boomShot = true;
        await shot('14-grenade-explosion.png');
      }
      if (st.player.kills > k0) {
        explKill = true;
        await shot('15-explosion-launch.png');
        break;
      }
      if (st.grenadesActive === 0 && st.effectsActive < 8 && t > 18) break;
    }
  }
  const stL = await snap();
  check('G 手雷：库存 3→2、抛物线弹体、引信爆炸', gThrow && stL.player.grenades < 3, `grenades=${stL.player.grenades} last=${JSON.stringify(stL.lastLaunch)}`);
  let explSrc = 'real-grenade';
  let explOk = explKill && stL.lastLaunch && stL.lastLaunch.mode === 'explode';
  let launchNow = stL.lastLaunch;
  if (!explOk) {
    // 真实手雷 3~4 次尝试 AI 走位未炸死时：在最近红兵脚下触发同一套 explode 路径（仅验收 2.5× 击飞分级）
    const en = await call('nearestEnemy');
    if (en) await aimFPS(en.id);
    await sleep(60);
    const res = await call('explodeNearest');
    notes.explodeFallback = res;
    await sleep(110);
    await shot('15-explosion-launch.png');
    launchNow = res ? res.lastLaunch : null;
    explOk = !!(res && res.killed > 0 && launchNow && launchNow.mode === 'explode');
    explSrc = 'debug-explodeNearest';
  }
  notes.grenade = { gThrow, explKill, explSrc, lastLaunch: launchNow };
  check('爆炸 2.5× 击飞分级：手雷炸死的红兵以 2.5× 初速高空翻滚（vy≥10m/s）', explOk && launchNow.launch === 2.5 && launchNow.vy >= 10, `source=${explSrc} ${JSON.stringify(launchNow)}`);  // ================= H. 决胜脉冲（票数 < 40）=================
  await call('setTickets', 30, 200);
  await sleep(260);
  const pulse = await page.evaluate(() => {
    const el = document.getElementById('tickets');
    return { cls: el.className, anim: getComputedStyle(el).animationName };
  });
  await shot('16-lowticket-pulse.png');
  await call('setTickets', 200, 200);
  await sleep(220);
  const pulseOff = await page.evaluate(() => document.getElementById('tickets').className);
  check('决胜脉冲：蓝队票 <40 时顶栏红脉冲（低票移除后恢复）', pulse.cls.includes('pulse-low') && pulse.cls.includes('pulse-low-blue') && pulse.anim === 'lowticket' && !pulseOff.includes('pulse-low'), `on="${pulse.cls}" anim=${pulse.anim} off="${pulseOff}"`);

  // AI 气泡 & 小地图 DOM 存在
  s = await snap();
  const miniVisible = await page.evaluate(() => {
    const el = document.getElementById('minimap-wrap');
    const cv = document.getElementById('minimap');
    const r = el.getBoundingClientRect();
    return { w: Math.round(r.width), h: Math.round(r.height), hidden: el.closest('#hud').classList.contains('hidden'), cw: cv.width };
  });
  notes.minimap = miniVisible;
  notes.bubbleTotal = s.bubbleTotal;
  check('左下角 Canvas 小地图可见（210×210 CSS / 420 画布）', miniVisible.w === 210 && miniVisible.h === 210 && !miniVisible.hidden && miniVisible.cw === 420, JSON.stringify(miniVisible));
  check('AI 沙雕短气泡触发（! / 冲啊! / 我帽子! 等头顶气泡）', s.bubbleTotal >= 1, `累计气泡=${s.bubbleTotal} 当前显示=${s.bubbleActive}`);

  // ================= I. 静音 / 战绩板 / 暂停 回归 =================
  await page.keyboard.press('KeyM');
  await sleep(160);
  const m1 = (await snap()).muted;
  await page.keyboard.press('KeyM');
  await sleep(160);
  const m2 = (await snap()).muted;
  check('M 静音开关', m1 === true && m2 === false, `on=${m1} off=${m2}`);
  await page.keyboard.down('Tab');
  await sleep(300);
  const boardShown = await page.evaluate(() => !document.getElementById('scoreboard').classList.contains('hidden'));
  const boardRows = await page.locator('#board-body tr').count();
  await page.keyboard.up('Tab');
  await sleep(200);
  check('按住 Tab 战绩板', boardShown && boardRows >= 24, `shown=${boardShown} rows=${boardRows}`);
  await page.keyboard.press('Escape');
  await sleep(280);
  s = await snap();
  const pauseShown = await page.evaluate(() => !document.getElementById('pause-screen').classList.contains('hidden'));
  check('Esc 暂停', s.paused === true && pauseShown, `paused=${s.paused}`);
  await page.click('#btn-resume');
  await sleep(360);
  s = await snap();
  check('继续战斗', s.paused === false && s.state === 'playing', `paused=${s.paused} state=${s.state}`);

  // 战斗绘制调用 & 帧率
  const diPlay = await drawInfo();
  const rafFps = await page.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const t0 = performance.now();
        const loop = () => {
          n++;
          if (performance.now() - t0 < 1800) requestAnimationFrame(loop);
          else res(Math.round((n * 1000) / (performance.now() - t0)));
        };
        requestAnimationFrame(loop);
      }),
  );
  notes.draw.m1cPlay = diPlay;
  notes.rafFps = rafFps;
  check('draw calls 合批：战斗中同样显著低于 M1（849）', diPlay && diPlay.calls < 500, `play calls=${diPlay?.calls} tris=${diPlay?.triangles} rafFps=${rafFps}`);

  // ================= J. 阵亡慢镜锁定真实凶手 → 无云俯视部署 → 空降 =================
  await call('god', false);
  e = await call('nearestEnemy');
  const killedBy = await call('killPlayerBy', e.id);
  await sleep(160);
  s = await snap();
  const killerName = await call('unit', e.id);
  check('阵亡触发慢镜并记录真实凶手（killerId / lastKiller）', killedBy && s.state === 'dead' && s.timeScale === 0.3 && s.killerId === e.id && s.lastKiller === killerName.name, `killerId=${s.killerId} lastKiller=${s.lastKiller} expect=${killerName.name} timeScale=${s.timeScale}`);
  await sleep(520);
  s = await snap();
  const ku = await call('unit', e.id);
  let camAng = 999;
  if (ku && ku.alive) {
    const cpos = s.camera.pos;
    const cdir = s.camera.dir;
    const tx = ku.x - cpos[0];
    const ty = ku.y + 1.1 - cpos[1];
    const tz = ku.z - cpos[2];
    const tl = Math.hypot(tx, ty, tz) || 1;
    const dot = (cdir[0] * tx + cdir[1] * ty + cdir[2] * tz) / tl;
    camAng = (Math.acos(Math.max(-1, Math.min(1, dot))) * 180) / Math.PI;
  }
  notes.deathCam = { camAng: r2(camAng), cam: s.camera, killer: ku };
  check('阵亡慢镜锁定真实凶手：摄像机朝向凶手（视角夹角 < 45°）', ku && ku.alive && camAng < 45, `夹角=${r2(camAng)}° cam=${JSON.stringify(s.camera.pos)} killer@(${ku?.x},${ku?.y},${ku?.z})`);
  await shot('17-death-killer-cam.png');

  const deadAt = Date.now();
  s = await waitState('deploy', 6000);
  await sleep(320);
  s = await snap();
  const deployShown = await page.evaluate(() => !document.getElementById('deploy-screen').classList.contains('hidden'));
  const markerCount = await page.locator('.deploy-marker').count();
  notes.deploy = { cam: s.camera.pos, cloudsVisible: s.cloudsVisible, tookMs: Date.now() - deadAt };
  check('2.5s 慢镜后进入俯视大地图：云朵已隐藏，全图清晰（含 C 铁塔）', s.state === 'deploy' && deployShown && s.cloudsVisible === false && markerCount === 5 && s.camera.pos[1] > 150, `state=${s.state} cam=${JSON.stringify(s.camera.pos)} fov=${s.camera.fov} cloudsVisible=${s.cloudsVisible} markers=${markerCount}`);
  await shot('18-deploy-map-noclouds.png');

  // 选一个我方据点空降（优先 C）
  const ownedIdx = s.pointOwner.map((o, i) => (o === 0 ? i : -1)).filter((i) => i >= 0);
  const targetIdx = ownedIdx.includes(2) ? 2 : ownedIdx[0];
  await page.locator('.deploy-marker').nth(targetIdx).click({ timeout: 3000 });
  await sleep(220);
  await page.click('#btn-deploy');
  await sleep(260);
  s = await snap();
  const alt = s.player.pos[1] - s.player.floor;
  check('点选我方据点空降（高空缓降）', s.state === 'playing' && s.player.chuting === true && alt > 12, `target=${targetIdx} state=${s.state} chuting=${s.player.chuting} alt=${r2(alt)}`);
  await sleep(750);
  await shot('19-parachute.png');
  let landed = false;
  const landT0 = Date.now();
  while (Date.now() - landT0 < 10000) {
    s = await snap();
    if (s.state === 'playing' && s.player.alive && s.player.chuting === false) {
      landed = true;
      break;
    }
    await sleep(120);
  }
  s = await snap();
  check('空降落地恢复战斗', landed && Math.abs(s.player.pos[1] - s.player.floor) < 1.4 && s.player.ammo === 30 && s.player.grenades === 3, `landed=${landed} pos=${JSON.stringify(s.player.pos)} floor=${s.player.floor}`);

  // ================= J2. 001C 机制实测：蹲伏 / 涉水·浅滩·陡坡减速 =================
  await call('god', true);
  const walkSpdAt = async (x, z, yaw, warm = 420, run = 700) => {
    await call('teleport', x, z, yaw);
    await sleep(260);
    const s0 = await snap();
    await page.keyboard.down('KeyW');
    await sleep(warm);
    const a = await snap();
    await sleep(run);
    const b = await snap();
    await page.keyboard.up('KeyW');
    await sleep(140);
    const v = Math.hypot(b.player.pos[0] - a.player.pos[0], b.player.pos[2] - a.player.pos[2]) / Math.max(0.05, b.matchTime - a.matchTime);
    return { v, s0, a, b };
  };
  // 站姿基准（A 院开阔地沿 +X）
  const stand = await walkSpdAt(-96.5, 1.5, -Math.PI / 2);
  const landSpd = stand.v;
  const standEye = stand.a.player.eyeY;
  await page.keyboard.press('KeyC');
  await sleep(560);
  s = await snap();
  const crouchOn = s.player.crouch === true && s.player.crouched === true && Math.abs(s.player.crouchAmt - 1) < 0.05 && s.player.eyeY < standEye - 0.42;
  const eyeCrouch = s.player.eyeY;
  await shot('25-crouch-fps.png');
  await page.keyboard.press('KeyV');
  await sleep(520);
  s = await snap();
  const crouchScale = s.playerRigScale;
  await shot('26-crouch-tps.png');
  await page.keyboard.press('KeyV');
  await sleep(380);
  await call('teleport', -96.5, 1.5, -Math.PI / 2);
  await sleep(200);
  const crouchWalk = await walkSpdAt(-96.5, 1.5, -Math.PI / 2);
  // walkSpdAt 会 teleport 但不会解除蹲伏：yaw 保持一致，仍为蹲姿
  const crouchSpd = crouchWalk.v;
  notes.crouch = { eyeStand: standEye, eyeCrouch, crouchScale, landSpd: r2(landSpd), crouchSpd: r2(crouchSpd), ratio: r2(crouchSpd / landSpd) };
  // 再按 C 起身
  await page.keyboard.press('KeyC');
  await sleep(560);
  s = await snap();
  const standBack = s.player.crouch === false && s.player.crouched === false && Math.abs(s.player.eyeY - standEye) < 0.08;
  check('C 蹲伏：eye 降 0.52m / 移速≈0.52× / TPS 玩具兵压扁（rig scaleY 0.64），再按 C 起身恢复', crouchOn && Math.abs(crouchScale - 0.64) < 0.02 && crouchSpd < landSpd * 0.64 && crouchSpd > landSpd * 0.4 && standBack, `eye ${standEye}→${eyeCrouch}→${s.player.eyeY} scaleY=${crouchScale} 站姿 ${r2(landSpd)}m/s 蹲姿 ${r2(crouchSpd)}m/s ratio=${r2(crouchSpd / landSpd)}`);

  // 深水（河床 -2.0，深水区 0.5×）/ 浅滩（x=26 河床 -0.75，0.8×）/ C 山梯田陡坎（tan>0.42 减速）
  const zDeep = await call('streamZ', -43);
  const deep = await walkSpdAt(-43, zDeep, -Math.PI / 2);
  const zFord = await call('streamZ', 26);
  const ford = await walkSpdAt(26, zFord, -Math.PI / 2);
  const slope = await walkSpdAt(-14.6, 0, -Math.PI / 2);
  notes.traverse = {
    land: r2(landSpd),
    deepWater: { v: r2(deep.v), ratio: r2(deep.v / landSpd), floor: deep.s0.player.floor, inWater: deep.s0.player.inWater },
    ford: { v: r2(ford.v), ratio: r2(ford.v / landSpd), floor: ford.s0.player.floor, inWater: ford.s0.player.inWater },
    slope: { v: r2(slope.v), ratio: r2(slope.v / landSpd), floor0: slope.s0.player.floor, floor1: slope.b.player.floor },
  };
  check('深浅溪涉水减速：深水（floor≈-2.0, depth 2.05）≈0.5× 移速', deep.s0.player.inWater === true && Math.abs(deep.s0.player.floor + 2.0) < 0.12 && deep.v / landSpd > 0.36 && deep.v / landSpd < 0.62, `floor=${deep.s0.player.floor} inWater=${deep.s0.player.inWater} v=${r2(deep.v)} ratio=${r2(deep.v / landSpd)}`);
  check('浅滩蹚水减速：x=26 浅滩（floor≈-0.75, depth 0.13）≈0.8× 移速（明显快于深水）', ford.s0.player.inWater === true && Math.abs(ford.s0.player.floor + 0.75) < 0.12 && ford.v / landSpd > 0.64 && ford.v / landSpd < 0.92 && ford.v > deep.v * 1.3, `floor=${ford.s0.player.floor} inWater=${ford.s0.player.inWater} v=${r2(ford.v)} ratio=${r2(ford.v / landSpd)} deep=${r2(deep.v)}`);
  check('陡坡/梯田陡坎减速：爬 C 山上层陡坎（tan>0.42）明显慢于平地，且成功登到更高台地', slope.v / landSpd < 0.82 && slope.b.player.floor > slope.s0.player.floor + 0.35, `v=${r2(slope.v)} ratio=${r2(slope.v / landSpd)} floor ${slope.s0.player.floor}→${slope.b.player.floor}`);
  await call('teleport', -26, zFord, Math.PI);
  await sleep(360);
  await shot('27-ford-shallow.png');
  await call('teleport', -46, -1.5, -Math.PI / 2);
  await sleep(320);
  await call('look', -Math.PI / 2, 0.07);
  await sleep(220);
  await shot('28-terraced-hill.png');
  await call('god', false);

  // ================= K. 结算 → 再来一局重置 =================  // ================= K. 结算 → 再来一局重置 =================
  await call('setTickets', 210, 0);
  const endT0 = Date.now();
  let ended = false;
  while (Date.now() - endT0 < 4500) {
    s = await snap();
    if (s.state === 'result') {
      ended = true;
      break;
    }
    await sleep(100);
  }
  await sleep(420);
  const title = await page.textContent('#result-title');
  const statsTxt = (await page.textContent('#result-stats')).replace(/\s+/g, ' ').trim();
  notes.resultWin = { title: title.trim(), stats: statsTxt };
  await shot('20-victory.png');
  check('红队票归零→胜利结算（含 得分 统计）', ended && title.includes('胜利') && statsTxt.includes('得分'), `title=${title.trim()} stats="${statsTxt.slice(0, 80)}"`);

  await page.click('#btn-again');
  await sleep(720);
  s = await snap();
  const poolInfo = await page.evaluate(() => {
    const g = window.__wobble.game;
    const all = [...g.freeRigs[0], ...g.freeRigs[1], ...g.units.map((u) => u.rig).filter(Boolean)];
    return { total: all.length, dup: all.length - new Set(all).size };
  });
  const resetOk =
    s.state === 'playing' &&
    s.tickets[0] === 250 &&
    s.tickets[1] === 250 &&
    JSON.stringify(s.control) === '[1,0,0,0,-1]' &&
    JSON.stringify(s.pointOwner) === '[0,null,null,null,1]' &&
    s.aliveBlue === 12 &&
    s.aliveRed === 12 &&
    s.corpses === 0 &&
    s.effectsActive === 0 &&
    s.grenadesActive === 0 &&
    s.rigsInUse === 24 &&
    poolInfo.dup === 0 &&
    poolInfo.total === 24 + s.freeRigs[0] + s.freeRigs[1] &&
    s.score === 0 &&
    s.spotted.length === 0 &&
    s.bubbleTotal === 0 &&
    s.player.kills === 0 &&
    s.player.deaths === 0 &&
    s.player.captures === 0 &&
    s.player.ammo === 30 &&
    s.player.grenades === 3 &&
    Math.abs(s.player.pos[0] + 87.2) < 2 &&
    s.player.view === 'fps' &&
    s.pitch === 0 &&
    s.recoilDebtPitch === 0;
  check('再来一局：票数/据点/单位/布娃娃/特效/得分/标点/气泡/后坐力 全部重置', resetOk, `tickets=${JSON.stringify(s.tickets)} score=${s.score} spotted=${s.spotted.length} bubbleTotal=${s.bubbleTotal} rigs=${s.rigsInUse} free=${JSON.stringify(s.freeRigs)} dup=${poolInfo.dup} pos=${JSON.stringify(s.player.pos)}`);
  await shot('21-again-reset.png');

  await call('setTickets', 0, 180);
  const loseT0 = Date.now();
  let loseEnd = false;
  while (Date.now() - loseT0 < 4500) {
    s = await snap();
    if (s.state === 'result') {
      loseEnd = true;
      break;
    }
    await sleep(100);
  }
  await sleep(380);
  const title2 = await page.textContent('#result-title');
  await shot('22-defeat.png');
  check('蓝队票归零→战败结算', loseEnd && title2.includes('败'), `title=${title2.trim()}`);
  await page.click('#btn-menu');
  await sleep(480);
  s = await snap();
  check('返回标题回到 menu 并重置', s.state === 'menu' && s.score === 0, `state=${s.state}`);

  // ================= L. 默认页（真实 Pointer Lock 路径）=================
  const page2 = await context.newPage();
  const errors2 = [];
  page2.on('pageerror', (e) => errors2.push(String((e && e.stack) || e)));
  page2.on('console', (m) => {
    if (m.type() === 'error') errors2.push('console: ' + m.text());
  });
  await page2.goto(`${BASE}/`, { waitUntil: 'load' });
  await page2.waitForFunction(() => !!window.__wobble);
  await sleep(900);
  await page2.click('#btn-start');
  await sleep(1500);
  const s2a = await page2.evaluate(() => window.__wobble.snapshot());
  await page2.keyboard.down('KeyW');
  await sleep(800);
  await page2.keyboard.up('KeyW');
  const s2b = await page2.evaluate(() => window.__wobble.snapshot());
  const moved2 = Math.hypot(s2b.player.pos[0] - s2a.player.pos[0], s2b.player.pos[2] - s2a.player.pos[2]);
  await page2.screenshot({ path: path.join(SHOTS, '23-pointerlock-mode.png') });
  shots.push('23-pointerlock-mode.png');
  notes.pointerLock = { locked: s2b.pointerLocked, fallback: s2b.fallbackAim, moved: r2(moved2), errors2 };
  check('默认页（真实 Pointer Lock）正常开局并移动', s2b.state === 'playing' && (s2b.pointerLocked || s2b.fallbackAim) && moved2 > 1.2, `locked=${s2b.pointerLocked} fallback=${s2b.fallbackAim} moved=${r2(moved2)}m`);
  await page2.close();
} catch (err) {
  check('脚本执行未抛异常', false, String((err && err.stack) || err));
  try {
    await shot('99-error-state.png');
  } catch {}
}

notes.consoleErrors = errors;
notes.consoleWarnings = warnings;
notes.pageErrors = pageErrors;
check('控制台 0 报错 / 0 未捕获异常', errors.length === 0 && pageErrors.length === 0, `errors=${errors.length} pageErrors=${pageErrors.length} warnings=${warnings.length}`);

const failed = checks.filter((c) => !c.ok);
const report = {
  when: new Date().toISOString(),
  headed,
  chromePath,
  total: checks.length,
  passed: checks.length - failed.length,
  failed: failed.length,
  checks,
  shots,
  notes,
};
fs.writeFileSync(path.join(SHOTS, 'e2e-report.json'), JSON.stringify(report, null, 2), 'utf8');
console.log(`\n==== SUMMARY: ${report.passed}/${report.total} passed, ${report.failed} failed ====`);
if (errors.length) console.log('console errors:', errors.slice(0, 8));
if (pageErrors.length) console.log('page errors:', pageErrors.slice(0, 4));
console.log('report:', path.join(SHOTS, 'e2e-report.json'));

await browser.close();
server.close();
process.exit(failed.length ? 1 : 0);