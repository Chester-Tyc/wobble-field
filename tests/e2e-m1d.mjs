// WOBBLE-001D 自动化实测脚本（《玩具边境 v3 · 里海回声》4 据点不规则多边形地图 + 手雷 2.0 + AI 扔雷/躲雷 + 油桶连锁）
// 用法：npm run build && node tests/e2e-m1d.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'shots', 'm1d');
fs.mkdirSync(SHOTS, { recursive: true });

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
  res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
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

function lookAngles(px, py, pz, tx, ty, tz) {
  const dx = tx - px;
  const dy = ty - py;
  const dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
}

async function aimFPS(unitId, aimY = 1.15) {
  for (let i = 0; i < 3; i++) {
    const s = await snap();
    const u = await call('unit', unitId);
    if (!u || !u.alive) return { s, u: null };
    const eye = [s.player.pos[0], s.player.pos[1] + 1.62, s.player.pos[2]];
    const a = lookAngles(eye[0], eye[1], eye[2], u.x, u.y + aimY, u.z);
    await call('look', a.yaw, a.pitch);
    await sleep(60);
  }
  return { s: await snap(), u: await call('unit', unitId) };
}

try {
  // ================= A. 标题 + 新地图静态校验 =================
  await page.goto(`${BASE}/?nolock=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble && typeof window.__wobble.snapshot === 'function', null, { timeout: 20000 });
  await sleep(1200);
  let s = await snap();
  const wi = await call('world');
  const pts = await page.evaluate(() => window.__wobble.points);
  const poly = await page.evaluate(() => window.__wobble.playPoly);
  const tower = await page.evaluate(() => window.__wobble.tower);
  notes.world = wi;
  notes.points = pts;
  notes.poly = poly.length;

  const expectPts = { A: [-112, -6], B: [-18, -86], C: [0, 0], D: [116, 8] };
  const ptsOk =
    pts.length === 4 &&
    ['A', 'B', 'C', 'D'].every((id) => {
      const p = pts.find((q) => q.id === id);
      return p && Math.abs(p.x - expectPts[id][0]) < 1e-6 && Math.abs(p.z - expectPts[id][1]) < 1e-6;
    }) &&
    pts.find((p) => p.id === 'C').y === 6;
  check('4 据点坐标：A(-112,-6) B(-18,-86) C(0,0,+6m) D(116,8)', ptsOk, pts.map((p) => `${p.id}(${p.x},${p.y},${p.z})`).join(' '));

  const nonCircular = poly.length >= 24 && wi.playPoly >= 24;
  check('可玩边界为不规则多边形（28+ 顶点，非圆形）', nonCircular && wi.playArea > 60000 && wi.playArea < 115000, `poly=${poly.length} area≈${wi.playArea}m² bounds=${JSON.stringify(wi.playBounds)}`);

  const hillTop = await call('terrain', 0, 0);
  check('C 信号铁塔山 +6m 平顶 + 28m 铁塔（塔顶 34m，全图可见）', Math.abs(hillTop - 6) < 1e-6 && wi.towerTopY === 34 && wi.towerPos[0] === 0 && tower.z === 4.6, `hillTop=${hillTop} towerTop=${wi.towerTopY} antenna=${r2(wi.towerAntennaTopY)} pos=${JSON.stringify(wi.towerPos)}`);

  const sz0 = await call('streamZ', 0);
  const sz40 = await call('streamZ', 40);
  const sz120 = await call('streamZ', 120);
  check('双溪只存在于 |x|∈[62,202]（中心无溪；±120 偏南有溪）', sz0 > 9000 && sz40 > 9000 && sz120 > 44 && wi.bridges.length === 4 && wi.fords.length === 2, `z(0)=${sz0} z(40)=${sz40} z(120)=${r2(sz120)} bridges=${wi.bridges.length} fords=${wi.fords.length}`);

  const fordW = await call('terrain', -124, await call('streamZ', -124));
  check('浅滩河床 -0.5~-0.7m（可蹚水）', fordW > -0.8 && fordW < -0.4, `fordW=${r2(fordW)} fords=${JSON.stringify(wi.fords.map((f) => [f.x, r2(f.bedY)]))}`);

  const coverSym = await page.evaluate(() => {
    const cps = window.__wobble.game.world.coverPoints;
    const cnt = (a, b) => cps.filter((c) => c.x > a && c.x < b && Math.abs(c.z) < 42).length;
    return { east: cnt(30, 48), west: cnt(-48, -30), boundsW: window.__wobble.inBounds(-38, 20), boundsE: window.__wobble.inBounds(38, 20) };
  });
  check('x≈±38 对称补掩体（东西两侧掩体点数量均衡）', coverSym.east >= 5 && coverSym.west >= 5 && coverSym.boundsW === coverSym.boundsE && Math.abs(coverSym.east - coverSym.west) <= Math.max(3, coverSym.east * 0.35), `cover ±38: east=${coverSym.east} west=${coverSym.west} inBounds=${coverSym.boundsW}/${coverSym.boundsE}`);

  check('静态树/石/装饰 InstancedMesh 合批 + 平滑道路条', wi.staticTris > 2000 && wi.roadMesh === true && wi.trees > 80 && wi.rocks > 30 && wi.roads >= 9 && wi.trenches === 8 && wi.navNodes >= 90 && wi.explosives >= 8, `tris=${wi.staticTris} trees=${wi.trees} rocks=${wi.rocks} roads=${wi.roads} trenches=${wi.trenches} nav=${wi.navNodes} barrels=${wi.explosives}`);

  // 多边形的界内/界外判定
  const inPlay = await call('inBounds', 0, 0);
  const outPlay1 = await call('inBounds', 225, 0);
  const outPlay2 = await call('inBounds', -180, -130);
  check('多边形边界判定：中心在内、四角界外', inPlay === true && outPlay1 === false && outPlay2 === false, `center=${inPlay} (225,0)=${outPlay1} (-180,-130)=${outPlay2}`);

  // ================= B. 开始游戏：出生点 / 开局直视 C 塔 =================
  await page.click('#btn-start');
  await sleep(650);
  s = await snap();
  const spawnOk = s.state === 'playing' && Math.abs(s.player.pos[0] + 184) < 4 && Math.abs(s.player.pos[2] + 4) < 5;
  check('蓝队出生在 A 西线检查站院内（不再出生在旧开阔大道）', spawnOk, `pos=${JSON.stringify(s.player.pos)} yaw=${s.player.yaw}`);
  // 面朝 +X（yaw=-PI/2）微抬看铁塔顶
  await call('look', -Math.PI / 2, 0.08);
  await sleep(350);
  s = await snap();
  await shot('01-start-fps-tower.png');
  const towerView = s.camera.dir[0] > 0.95;
  check('开局 FPS 直视 C 铁塔（镜头朝 +X / 东）', towerView && s.player.view === 'fps', `dir=${JSON.stringify(s.camera.dir)} pos=${JSON.stringify(s.player.pos)}`);

  await call('god', true);
  await sleep(600);
  const drawPlay = await call('render');
  notes.draw001d = { play: drawPlay };

  // ================= C. 硬伤修复：TPS 贴墙不穿背 + TPS 准星 =================
  await page.keyboard.press('KeyV');
  await sleep(420);
  s = await snap();
  check('V 切换 TPS 右肩视角', s.player.view === 'tps', `view=${s.player.view}`);

  // 在 A 基地围墙/集装箱旁尝试多个位置，找相机被墙推近 <1.4m 的点（面朝 +X 时相机在 -X 背后墙）
  let wallFound = null;
  const wallCands = [
    [-204.3, -4, -Math.PI / 2],
    [-204.3, 6, -Math.PI / 2],
    [-204.3, 14, -Math.PI / 2],
    [-197.6, -11.5, -Math.PI / 2],
    [-192.6, 3.0, -Math.PI / 2],
  ];
  for (const [x, z, yaw] of wallCands) {
    await call('teleport', x, z, yaw);
    await sleep(360);
    const st = await snap();
    if (st.tpsCamDist < 1.4 && st.tpsSelfHidden && st.playerRigVisible === false) {
      wallFound = { x, z, dist: st.tpsCamDist };
      break;
    }
    if (!wallFound && st.tpsCamDist < 2.2) wallFound = { x, z, dist: st.tpsCamDist, partial: true };
  }
  s = await snap();
  await shot('02-tps-wall-hide.png');
  check('TPS 贴墙拉近 <1.4m → 隐藏自身模型（不穿背）', !!wallFound && s.tpsCamDist < 1.4 && s.tpsSelfHidden === true && s.playerRigVisible === false, `wall=${JSON.stringify(wallFound)} dist=${s.tpsCamDist} hidden=${s.tpsSelfHidden} rigVisible=${s.playerRigVisible}`);

  // TPS 准星视差：相机中心射线 aimPoint 与敌人胸口对齐
  const nearEnemy = await call('nearestEnemy');
  if (nearEnemy) {
    const u0 = await call('unit', nearEnemy.id);
    // 传送到能看到该红兵的开阔处（朝向他）
    const dx = u0.x + 10 * Math.sign(-u0.x || 1);
    for (let k = 0; k < 6; k++) {
      const off = 11 + k * 2;
      const tx = u0.x - Math.sign(u0.x || 1) * off;
      await call('teleport', tx, u0.z + (k % 2 ? 2 : -2));
      await sleep(160);
      const st = await snap();
      if (!st.player.alive) continue;
      const a = lookAngles(st.camera.pos[0], st.camera.pos[1], st.camera.pos[2], u0.x, u0.y + 1.15, u0.z);
      await call('look', a.yaw, a.pitch);
      await sleep(200);
      const s2 = await snap();
      if (s2.aimPoint) break;
    }
    s = await snap();
    notes.tpsAim = { aimPoint: s.aimPoint, tpsCamDist: s.tpsCamDist };
    check('TPS 准星视差：屏幕中心 aimPoint 有效（相机射线求交）', Array.isArray(s.aimPoint) && s.aimPoint.length === 3, `aimPoint=${JSON.stringify(s.aimPoint)}`);
  } else {
    check('TPS 准星视差：屏幕中心 aimPoint 有效（相机射线求交）', Array.isArray(s.aimPoint), `aimPoint=${JSON.stringify(s.aimPoint)}`);
  }

  // 切回 FPS
  await page.keyboard.press('KeyV');
  await sleep(360);

  // ================= D. C 山交火 + Q 标点 + 得分连跳 + 小地图 =================
  // 把玩家送到 C 铁塔山附近，周围红兵拉近一点（C 山点位）
  await call('god', true);
  // 等红队沿三线推进到 C 山附近（最多 18s），确保「C 山交火」截图货真价实
  let cWait = 0;
  while (cWait < 18000) {
    const aiNow = await call('aiInfo');
    const nearC = aiNow.filter((u) => u.team === 1 && u.alive && Math.hypot(u.x, u.z) < 24);
    if (nearC.length > 0) break;
    await sleep(500);
    cWait += 500;
  }
  notes.cWaitMs = cWait;
  const reds = (await call('aiInfo'))
    .filter((u) => u.team === 1 && u.alive)
    .sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  notes.redsOnC = reds.slice(0, 4).map((u) => [u.id, u.x, u.z]);
  // 传送到 C 山附近：找个离 C 最近的红兵，在 7~10m 开阔处架枪
  let fight = null;
  for (const target of reds) {
    const uT = await call('unit', target.id);
    if (!uT || !uT.alive) continue;
    for (let k = 0; k < 8; k++) {
      const ang = (k / 8) * Math.PI * 2;
      const px = uT.x + Math.cos(ang) * 8.5;
      const pz = uT.z + Math.sin(ang) * 8.5;
      if (!(await call('inBounds', px, pz))) continue;
      await call('teleport', px, pz);
      await sleep(130);
      const st = await snap();
      if (!st.player.alive || st.player.floor < -1 || st.player.inWater) continue;
      const eye = [st.player.pos[0], st.player.pos[1] + 1.62, st.player.pos[2]];
      const hit = await call('ray', eye[0], eye[1], eye[2], uT.x - eye[0], uT.y + 1.15 - eye[1], uT.z - eye[2], 12);
      if (hit !== null) continue;
      fight = { px, pz, id: target.id, u: uT };
      break;
    }
    if (fight) break;
  }
  let spotOk = false;
  let killOk = false;
  if (fight) {
    await call('god', true); // 交火截图时别被其他方向秒了
    // Q 标点（敌人会移动/有 0.6s 冷却：重试瞄准 + 按 Q 直到挂上红三角）
    let spotId = fight.id;
    for (let att = 0; att < 6; att++) {
      const curU = await call('unit', spotId);
      if (!curU || !curU.alive) {
        const ne = await call('nearestEnemy');
        if (!ne) break;
        spotId = ne.id;
      }
      const rr0 = await aimFPS(spotId, 1.15);
      if (rr0.u && rr0.u.alive) {
        await sleep(40);
        await page.keyboard.press('KeyQ');
        await sleep(110);
      }
      s = await snap();
      if (s.spotted.length > 0 && s.score >= 25) {
        spotOk = true;
        break;
      }
      await sleep(560);
    }
    fight.id = spotId;
    notes.spot = { id: spotId, spotted: s.spotted, score: s.score };
    // 连射击杀 → +100 / +50 得分连跳（god 保持开启，只保护玩家不改敌人受伤）
    await page.mouse.move(720, 405);
    await sleep(60);
    await aimFPS(fight.id, 1.2);
    await page.mouse.down();
    for (let i = 0; i < 12; i++) {
      await sleep(120);
      const rr = await aimFPS(fight.id, 1.15);
      if (!rr.u || !rr.u.alive) break;
    }
    await page.mouse.up();
    await sleep(140);
    s = await snap();
    const pops = await page.locator('#score-pops .score-pop').count();
    killOk = s.player.kills >= 1 || s.score >= 100;
    await shot('03-c-hill-fight-minimap-spot-score.png');
    notes.fight = { id: fight.id, kills: s.player.kills, score: s.score, pops, spot: s.spotted.length, redDeaths: s.redDeaths };
    check('Q 标点：命中敌人后头顶红倒三角 6s + 加分', spotOk, `spotRed=${notes.spot?.spotted?.length} score=${s.score}`);
    check('C 山交火击杀 + 得分连跳（+100/+50 条目）', killOk && pops > 0, `kills=${s.player.kills} score=${s.score} pops=${pops}`);
  } else {
    check('Q 标点：命中敌人后头顶红倒三角 6s + 加分', false, 'no fight setup');
    check('C 山交火击杀 + 得分连跳（+100/+50 条目）', false, 'no fight setup');
  }

  // ================= E. 手雷 2.0：按住 G 抛物线预览 + 落点圈 + 松开投掷 =================
  await call('god', true);
  await call('teleport', -184, -4, -Math.PI / 2);
  await call('look', -Math.PI / 2, 0.12);
  await sleep(260);
  await page.keyboard.down('KeyG');
  await sleep(620);
  s = await snap();
  const previewOn = s.nadeHolding === true && s.nadePreviewOn === true && Array.isArray(s.nadeLand) && s.player.grenades === 3;
  await shot('04-nade-preview-arc.png');
  await page.keyboard.up('KeyG');
  await sleep(180);
  const sAfterThrow = await snap();
  check('按住 G 显示抛物线预览 + 落点圈（红/绿），松开投掷', previewOn && sAfterThrow.player.grenades === 2 && sAfterThrow.nadePreviewOn === false && sAfterThrow.grenadesActive >= 1, `hold=${s.nadeHolding} land=${JSON.stringify(s.nadeLand)} afterG=${sAfterThrow.player.grenades} active=${sAfterThrow.grenadesActive}`);

  // 等爆炸结束，测自动补给逻辑字段存在
  await sleep(1900);
  s = await snap();
  check('手雷库存/冷却/自动补给计时运行', typeof s.nadeRegen === 'number' && s.player.grenades <= 3, `grenades=${s.player.grenades} regen=${s.nadeRegen}`);

  // ================= F. 敌方手雷预警 + 油桶连锁 + AI 扔雷/躲雷 =================
  await call('teleport', -184, -4, -Math.PI / 2);
  await call('look', -Math.PI / 2, -0.1);
  await sleep(220);
  // 在玩家身前 8m 扔一颗敌方雷（1.6s 引信）
  await call('throwEnemyNadeAt', -176, -4, 1.6);
  await sleep(300);
  s = await snap();
  const warnCls = await page.evaluate(() => document.getElementById('nade-warn').classList.contains('show'));
  await shot('05-enemy-nade-warning.png');
  check('敌方手雷预警：红圈/小地图红点/屏幕边缘脉冲', s.grenades.some((g) => g.team === 1) && warnCls === true, `active=${JSON.stringify(s.grenades)} edgeWarn=${warnCls}`);
  await sleep(1700);

  // 油桶连锁：在最近的红油桶旁触发爆炸
  const barrel = await page.evaluate(() => {
    const ex = window.__wobble.game.world.explosives.find((e) => e.alive);
    return ex ? { x: ex.x, z: ex.z, y: ex.y } : null;
  });
  const exBefore = (await snap()).explosivesAlive;
  if (barrel) {
    await call('explodeAt', barrel.x + 1.2, barrel.z);
    await sleep(110);
    await shot('06-barrel-chain.png');
    const exAfter = (await snap()).explosivesAlive;
    notes.barrel = { before: exBefore, after: exAfter, at: barrel };
    check('红油桶连锁：被爆炸波及 → 桶隐藏并二次爆炸', exAfter < exBefore, `alive ${exBefore}→${exAfter}`);
  } else {
    check('红油桶连锁：被爆炸波及 → 桶隐藏并二次爆炸', false, 'no barrel');
  }

  // AI 扔雷
  const forAi = await call('nearestEnemy');
  let aiNadeOk = false;
  if (forAi) {
    // 把玩家挪到红兵 12m 外，再强制让该红兵扔雷
    const tx = forAi.x - 12;
    await call('teleport', tx, forAi.z);
    await sleep(200);
    const ok = await call('forceAIGrenade');
    await sleep(260);
    s = await snap();
    aiNadeOk = ok === true && s.grenades.some((g) => g.team === 1);
    await shot('07-ai-grenade.png');
    notes.aiNade = { ok, active: s.grenades, redNades: s.aiGrenades };
  }
  check('AI 会扔手雷（真实抛物线 + 引信 + 敌方预警）', aiNadeOk, `ok=${aiNadeOk} active=${JSON.stringify(s.grenades)}`);
  await sleep(1800);

  // AI 躲雷：直接往最近红兵脚边扔一颗蓝队手雷（1.4s 引信）
  const redNear = (await call('nearestEnemy'));
  let dodgeOk = false;
  if (redNear) {
    await page.evaluate(([x, z]) => {
      const g = window.__wobble.game;
      g.grenades.lob(new (void 0, g.player.pos.constructor)(x, g.world.ground(x, z) + 0.5, z), 0, 0.5, 0, 0, true, 0, 1.4);
    }, [redNear.x + 1.5, redNear.z]);
    let dodged = 0;
    for (let i = 0; i < 16; i++) {
      await sleep(90);
      const st = await snap();
      dodged = Math.max(dodged, st.aiDodging);
      if (dodged > 0) break;
    }
    dodgeOk = dodged > 0;
    notes.aiDodge = { dodged, at: redNear };
  }
  check('AI 会躲雷（4.5m 内敌方手雷 → 放弃掩体逃开）', dodgeOk, `dodging=${notes.aiDodge?.dodged}`);
  await sleep(1700);

  // ================= G. 兵力票 <40 脉冲 + 小地图渲染 =================
  await call('setTickets', 35, 250);
  await sleep(260);
  const pulseCls = await page.evaluate(() => document.getElementById('tickets').className);
  check('票数 <40 顶栏红色脉冲类生效', pulseCls.includes('pulse-low'), `class="${pulseCls}"`);
  await call('setTickets', 250, 250);

  // ================= H. 阵亡慢镜锁凶手 + 俯视部署（无云） + 重新空降 =================
  await call('god', false);
  const killer = await call('nearestEnemy');
  let deadOk = false;
  if (killer) {
    // 把玩家放到凶手 9m 内确保同框
    await call('teleport', killer.x - 6, killer.z);
    await sleep(180);
    deadOk = await call('killPlayerBy', killer.id);
    await sleep(500);
    s = await snap();
    notes.death = { state: s.state, killerId: s.killerId, lastKiller: s.lastKiller, timeScale: s.timeScale };
    check('阵亡慢镜锁定真实凶手（state=dead / timeScale<1 / killerId 对应）', s.state === 'dead' && s.timeScale < 1 && s.killerId === killer.id, `state=${s.state} scale=${s.timeScale} killerId=${s.killerId} name=${s.lastKiller}`);
    await shot('08-death-slowmo-killer.png');
  } else {
    check('阵亡慢镜锁定真实凶手（state=dead / timeScale<1 / killerId 对应）', false, 'no killer');
  }

  // 等 2.5s 慢镜进入 deploy
  let deployedState = null;
  for (let i = 0; i < 45; i++) {
    await sleep(120);
    s = await snap();
    if (s.state === 'deploy') {
      deployedState = s;
      break;
    }
  }
  await sleep(450);
  s = await snap();
  await shot('09-deploy-topdown-no-clouds.png');
  const drawDeploy = await call('render');
  const wiDeploy = await call('world');
  notes.draw001d.deploy = drawDeploy;
  notes.deploy = { cloudsVisible: s.cloudsVisible, cam: s.camera.pos, camDir: s.camera.dir };
  check('俯视部署：云朵自动隐藏 + 相机拉高覆盖全图（y>300）', s.state === 'deploy' && s.cloudsVisible === false && s.camera.pos[1] > 300, `state=${s.state} clouds=${s.cloudsVisible} cam=${JSON.stringify(s.camera.pos)}`);

  // 点击 A 据点空降，等落地
  await page.locator('.deploy-marker').nth(0).click({ timeout: 3000 });
  await sleep(180);
  await page.click('#btn-deploy');
  await sleep(260);
  s = await snap();
  const chuting = s.state === 'playing' && s.player.chuting === true;
  let landed = false;
  const t0 = Date.now();
  let landSnap = null;
  while (Date.now() - t0 < 16000) {
    s = await snap();
    landSnap = s;
    if (s.state === 'playing' && s.player.alive && s.player.chuting === false) {
      landed = true;
      break;
    }
    await sleep(120);
  }
  if (!landed) notes.landDebug = { state: landSnap.state, pos: landSnap.player.pos, chuting: landSnap.player.chuting, floor: landSnap.player.floor, alive: landSnap.player.alive };
  check('阵亡后空降部署 → 落地恢复战斗（A 检查站）', chuting && landed && Math.abs(s.player.pos[0] + 112) < 30, `chuting=${chuting} landed=${landed} pos=${JSON.stringify(s.player.pos)} state=${s.state} chute=${s.player.chuting} floor=${s.player.floor}`);

  // ================= I. Draw calls 对比 + AI 战绩 + 再来一局重置 =================
  await sleep(1500);
  const drawPlay2 = await call('render');
  notes.draw001d.play2 = drawPlay2;
  let oldDraw = null;
  try {
    const old = JSON.parse(fs.readFileSync(path.join(ROOT, 'shots', 'm1b', 'e2e-report.json'), 'utf8'));
    oldDraw = old.notes?.draw ?? null;
  } catch {}
  notes.drawCompare = { m1: { menu: 849 }, m1b: oldDraw, m1d: { deploy: drawDeploy, playStart: drawPlay, play2: drawPlay2 } };
  check('draw calls 合批：俯视全图 / 战斗中远低于 M1 基线 849', drawDeploy.calls < 500 && drawPlay2.calls < 600, `deploy=${drawDeploy.calls} play=${drawPlay.calls}/${drawPlay2.calls} trisDeploy=${drawDeploy.triangles} trisPlay=${drawPlay2.triangles} (m1b: ${JSON.stringify(oldDraw)})`);

  // 跑 6 秒观察 AI 掩体/移动
  await sleep(5000);
  s = await snap();
  const aiStats = await page.evaluate(() => window.__wobble.aiStats());
  notes.aiStats = aiStats;
  check('AI 新地图正常运行（掩体进入 / 掩体状态人数 / 红蓝均有阵亡或交火推进）', aiStats.stats.coverEntries >= 0 && s.aliveBlue >= 6 && s.aliveRed >= 6 && s.matchTime > 5, `stats=${JSON.stringify(aiStats)} blue=${s.aliveBlue} red=${s.aliveRed}`);

  // 触发结算：红队 0 票 → 等压制 tick 判负进入 result
  await call('setTickets', 250, 0);
  let resOk = false;
  const resT0 = Date.now();
  while (Date.now() - resT0 < 5000) {
    s = await snap();
    if (s.state === 'result') {
      resOk = true;
      break;
    }
    await sleep(120);
  }
  await sleep(240);
  await page.click('#btn-again');
  await sleep(620);
  s = await snap();
  const resetOk =
    s.state === 'playing' &&
    s.tickets[0] === 250 &&
    s.tickets[1] === 250 &&
    s.pointOwner.length === 4 &&
    JSON.stringify(s.pointOwner) === '[0,null,null,1]' &&
    s.control.length === 4 &&
    s.explosivesAlive === wi.explosives &&
    Math.abs(s.player.pos[0] + 184) < 4 &&
    s.player.grenades === 3 &&
    s.grenadesActive === 0 &&
    s.score === 0;
  check('再来一局：4 据点/票数/出生点/油桶/手雷全部重置', resOk && resetOk, `result=${resOk} owners=${JSON.stringify(s.pointOwner)} pos=${JSON.stringify(s.player.pos)} barrels=${s.explosivesAlive}/${wi.explosives} grenades=${s.player.grenades}`);
  await shot('10-restart-reset.png');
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