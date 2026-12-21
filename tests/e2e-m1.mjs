// WOBBLE-001 · M1 自动化实测脚本
// 用法：npm run build && node tests/e2e-m1.mjs
// 作用：起本地静态服务托管 dist/，用本机 Chrome/Edge（playwright-core）跑关键流程并截图到 shots/m1/
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DIST = path.join(ROOT, 'dist');
const SHOTS = path.join(ROOT, 'shots', 'm1');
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

/** 找一个开阔落点并传送，返回传送后的快照 */
async function placeNear(ex, ez, dist, rotation = 0) {
  const len = Math.hypot(ex, ez) || 1;
  const cands = [
    [-ex / len, -ez / len],
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];
  for (let i = 0; i < cands.length; i++) {
    const [ux, uz] = cands[(i + rotation) % cands.length];
    const px = ex + ux * dist;
    const pz = ez + uz * dist;
    if (Math.hypot(px, pz) > 99) continue;
    await call('teleport', px, pz);
    await sleep(60);
    const s = await snap();
    if (s.player.floor > -0.55 && s.player.alive) return s;
  }
  return null;
}

try {
  // ================= A. 标题界面 =================
  await page.goto(`${BASE}/?nolock=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble && typeof window.__wobble.snapshot === 'function', null, { timeout: 20000 });
  await sleep(1400);
  let s = await snap();
  const webgl = await page.evaluate(() => {
    const c = document.getElementById('game');
    const gl = c.getContext('webgl2') || c.getContext('webgl');
    return gl ? gl.getParameter(gl.VERSION) : null;
  });
  check('menu 标题界面加载', s.state === 'menu' && s.totalUnits === 24, `state=${s.state} units=${s.totalUnits} webgl=${webgl}`);
  check('初始票数 250v250', s.tickets[0] === 250 && s.tickets[1] === 250 && JSON.stringify(s.pointOwner) === '[0,null,null,null,1]', JSON.stringify(s.tickets) + ' ' + JSON.stringify(s.pointOwner));
  check('24 个模型已就绪', s.rigsInUse === 24 && s.aliveBlue === 12 && s.aliveRed === 12, `rigs=${s.rigsInUse} free=${JSON.stringify(s.freeRigs)}`);
  notes.webgl = webgl;
  const drawInfo = await page.evaluate(() => {
    try {
      const r = window.__wobble.game.engine.renderer.info;
      return { calls: r.render.calls, triangles: r.render.triangles, geometries: r.memory.geometries, textures: r.memory.textures };
    } catch {
      return null;
    }
  });
  notes.drawInfo = drawInfo;
  await shot('01-menu.png');

  // ================= B. 开始游戏 =================
  await page.click('#btn-start');
  s = await waitState('playing', 4000);
  await sleep(900);
  s = await snap();
  check('点击开始进入战斗', s.state === 'playing' && s.player.alive, `state=${s.state} pos=${JSON.stringify(s.player.pos)}`);
  check('蓝队出生在 A 侧、FPS 相机在眼高', s.player.pos[0] < -40 && Math.abs(s.camera.pos[1] - s.player.pos[1] - 1.62) < 0.35, `pos=${s.player.pos} cam=${s.camera.pos} view=${s.player.view}`);
  check('武器初始：步枪 30 发 + 手雷 3 枚', s.player.weapon === 'rifle' && s.player.ammo === 30 && s.player.grenades === 3, `${s.player.weapon} ${s.player.ammo} ${s.player.grenades}`);
  const audioState = await page.evaluate(() => {
    try {
      const a = window.__wobble.game.sfx;
      return { ctx: a.ctx ? a.ctx.state : 'none', muted: a.muted, sr: a.ctx ? a.ctx.sampleRate : 0 };
    } catch (e) {
      return { err: String(e) };
    }
  });
  notes.audio = audioState;
  check('Web Audio 已初始化', audioState.ctx === 'running' || audioState.ctx === 'suspended', JSON.stringify(audioState));
  await shot('02-fps-start.png');

  // ================= C. 抢旗占点（早期去 B，避开红队大部队）=================
  await call('god', true);
  await call('teleport', -30, -46, 0);
  await sleep(200);
  let capShot = false;
  let capShotDone = false;
  let cMax = 0;
  let contestedSeen = false;
  const capT0 = Date.now();
  let ownerB = false;
  let ctrlStart = (await snap()).control[1];
  while (Date.now() - capT0 < 20000) {
    s = await snap();
    cMax = Math.max(cMax, s.control[1]);
    if (s.contested[1]) contestedSeen = true;
    if (!capShot && s.control[1] > 0.25 && s.control[1] < 0.95) {
      await shot('03-capturing-B.png');
      capShot = true;
    }
    if (s.pointOwner[1] === 0) {
      ownerB = true;
      break;
    }
    if (s.state !== 'playing') break;
    await sleep(150);
  }
  s = await snap();
  if (!capShotDone) {
    await shot('04-captured-B.png');
    capShotDone = true;
  }
  check('站进 B 据点圈→进度推进并翻蓝', ownerB && s.pointOwner[1] === 0 && s.control[1] > 0.99, `ctrlStart=${ctrlStart} ctrlMax=${cMax} owner=${JSON.stringify(s.pointOwner)} contestedSeen=${contestedSeen} took=${Date.now() - capT0}ms captures=${s.player.captures}`);
  check('占点计入 captures', s.player.captures >= 1, `captures=${s.player.captures}`);

  // ================= D. 移动 / 冲刺 / 跳跃 =================
  await call('teleport', -62, 0, -Math.PI / 2);
  await sleep(250);
  let s0 = await snap();
  await page.keyboard.down('KeyW');
  await sleep(1000);
  await page.keyboard.up('KeyW');
  let s1 = await snap();
  const walkDx = s1.player.pos[0] - s0.player.pos[0];
  const walkDz = Math.abs(s1.player.pos[2] - s0.player.pos[2]);
  check('W 前进（面向 +X）', walkDx > 2.4 && walkDz < 1.2, `dx=${walkDx.toFixed(2)} dz=${walkDz.toFixed(2)}`);

  await call('teleport', -62, 0, -Math.PI / 2);
  await sleep(250);
  s0 = await snap();
  await page.keyboard.down('ShiftLeft');
  await page.keyboard.down('KeyW');
  await sleep(1000);
  await page.keyboard.up('KeyW');
  await page.keyboard.up('ShiftLeft');
  s1 = await snap();
  const sprintDx = s1.player.pos[0] - s0.player.pos[0];
  check('Shift 冲刺明显快于步行', sprintDx > walkDx * 1.18, `walk=${walkDx.toFixed(2)}m/s sprint=${sprintDx.toFixed(2)}m/s`);

  await call('teleport', -62, 0, -Math.PI / 2);
  await sleep(250);
  await page.keyboard.press('Space');
  await sleep(210);
  s1 = await snap();
  const jumpH = s1.player.pos[1] - s1.player.floor;
  check('空格跳跃离地', jumpH > 0.4, `h=${jumpH.toFixed(2)}`);
  await sleep(700);

  // ================= E. FPS / TPS 一键 V 切换 =================
  await page.keyboard.press('KeyV');
  await sleep(500);
  s = await snap();
  const camDx = s.camera.pos[0] - s.player.pos[0];
  const camDy = s.camera.pos[1] - s.player.pos[1];
  const camDz = s.camera.pos[2] - s.player.pos[2];
  const camDist = Math.hypot(camDx, camDy, camDz);
  check('按 V 切到 TPS（相机拉到身后越过肩膀）', s.player.view === 'tps' && camDist > 3.0 && camDist < 6.0 && camDx < -2.5, `view=${s.player.view} camOff=(${camDx.toFixed(2)},${camDy.toFixed(2)},${camDz.toFixed(2)}) dist=${camDist.toFixed(2)} fov=${s.camera.fov}`);
  await shot('05-tps-view.png');

  // TPS 贴墙防穿模：A 雷达站主楼 x∈[-93,-83]，玩家背靠西墙面向 +X，相机被墙挡回
  await call('teleport', -81.9, 0, -Math.PI / 2);
  await sleep(400);
  s = await snap();
  check('TPS 贴墙相机防穿模', s.player.view === 'tps' && s.camera.pos[0] > -83.05, `cam.x=${s.camera.pos[0]} (wall maxX=-83)`);
  await shot('06-tps-anticlip-wall.png');

  await page.keyboard.press('KeyV');
  await sleep(450);
  s = await snap();
  const eyeDy = s.camera.pos[1] - s.player.pos[1];
  check('再按 V 切回 FPS', s.player.view === 'fps' && Math.abs(eyeDy - 1.62) < 0.3, `view=${s.player.view} eyeDy=${eyeDy.toFixed(2)}`);

  // ================= F. 射击 / 举镜 / 换武器 / 换弹 =================
  await call('teleport', -62, 0, -Math.PI / 2);
  await call('look', -Math.PI / 2, -0.04);
  await sleep(250);
  await page.mouse.move(720, 405);
  await page.mouse.down();
  await sleep(420);
  await page.mouse.up();
  await sleep(40);
  s = await snap();
  const hudAmmo = await page.textContent('#ammo-mag');
  check('左键全自动步枪开火（弹药扣除 + 曳光/粒子特效）', s.player.ammo <= 26 && s.player.ammo >= 18 && s.effectsActive > 0 && Number(hudAmmo) === s.player.ammo, `ammo=${s.player.ammo} hud=${hudAmmo} effects=${s.effectsActive}`);
  await shot('07-firing-fps.png');

  // 举镜
  const fov0 = s.camera.fov;
  await page.mouse.down({ button: 'right' });
  await sleep(350);
  s = await snap();
  const fovAds = s.camera.fov;
  await shot('08-ads-fps.png');
  await page.mouse.up({ button: 'right' });
  await sleep(350);
  const fovBack = (await snap()).camera.fov;
  check('右键举镜 FOV 收窄并恢复', fovAds < fov0 - 8 && fovBack > fov0 - 4, `fov ${fov0} -> ads ${fovAds} -> back ${fovBack}`);

  // 手枪
  await page.keyboard.press('Digit2');
  await sleep(500);
  s = await snap();
  const pistolOk = s.player.weapon === 'pistol' && s.player.ammo === 12;
  await page.mouse.down();
  await sleep(60);
  await page.mouse.up();
  await sleep(260);
  s = await snap();
  check('切手枪（2 键）并单发', pistolOk && s.player.ammo === 11, `weapon=${s.player.weapon} ammo=${s.player.ammo}`);
  await page.keyboard.press('Digit1');
  await sleep(500);
  s = await snap();
  check('切回步枪（1 键）', s.player.weapon === 'rifle', `weapon=${s.player.weapon} ammo=${s.player.ammo}`);

  // 换弹
  await page.keyboard.press('KeyR');
  await sleep(180);
  s = await snap();
  const reloadStarted = s.player.reloading === true;
  await sleep(900);
  const midReload = (await snap()).player.reloading;
  await sleep(1300);
  s = await snap();
  check('R 换弹：过程动画 + 弹匣补满', reloadStarted && midReload === true && s.player.reloading === false && s.player.ammo === 30, `started=${reloadStarted} mid=${midReload} end=${s.player.reloading} ammo=${s.player.ammo}`);

  // ================= G. 击杀 AI → 弹飞布娃娃 + 头盔 + 掉票 =================
  const k0 = (await snap()).redDeaths;
  const tKill0 = (await snap()).tickets[1];
  let killed = false;
  let killAttempts = 0;
  let firstEnemyDist = null;
  // 回 B 附近等着，红队会来抢点
  await call('teleport', -30, -40, 0);
  const killT0 = Date.now();
  while (!killed && Date.now() - killT0 < 45000) {
    killAttempts++;
    const e = await call('nearestEnemy');
    if (!e) break;
    if (firstEnemyDist === null) firstEnemyDist = e.dist;
    if (e.dist > 16 || e.dist < 4) {
      const placed = await placeNear(e.x, e.z, 8.5, killAttempts);
      if (!placed) continue;
    }
    for (let burst = 0; burst < 5; burst++) {
      const st = await snap();
      if (st.redDeaths > k0) {
        killed = true;
        break;
      }
      if (st.state !== 'playing') break;
      const en = await call('nearestEnemy');
      if (!en || en.dist > 18) break;
      const px = st.player.pos[0];
      const py = st.player.pos[1] + 1.62;
      const pz = st.player.pos[2];
      const dx = en.x - px;
      const dy = en.y + 1.1 - py;
      const dz = en.z - pz;
      const hd = Math.hypot(dx, dz);
      await call('look', Math.atan2(-dx, -dz), Math.atan2(dy, hd) - 0.015);
      await page.mouse.move(720, 405);
      await page.mouse.down();
      await sleep(230);
      await page.mouse.up();
      await sleep(110);
      if ((await snap()).redDeaths > k0) {
        killed = true;
        break;
      }
    }
  }
  await sleep(180);
  s = await snap();
  await shot('09-kill-ragdoll.png');
  const kfText = await page.textContent('#killfeed');
  check('步枪击杀红队 AI（掉票 + 击杀计数 + killfeed）', killed && s.player.kills >= 1 && s.redDeaths >= 1 && s.tickets[1] <= tKill0 && kfText && kfText.length > 0, `kills=${s.player.kills} redDeaths=${s.redDeaths} tickets=${JSON.stringify(s.tickets)} attempts=${killAttempts} firstDist=${firstEnemyDist} feed="${(kfText || '').slice(0, 40)}"`);
  check('阵亡 AI 生成布娃娃（含飞头盔）', s.corpses >= 1, `corpses=${s.corpses}`);
  // 再等 0.7s 抓一张布娃娃落地/弹跳的图
  await sleep(700);
  await shot('10-ragdoll-bounce.png');

  // ================= H. 手雷 =================
  await call('god', true);
  const gDeaths0 = (await snap()).redDeaths;
  let gThrown = false;
  let gFuseSeen = false;
  let gExploded = false;
  let gMaxFx = 0;
  let gKills = 0;
  for (let attempt = 0; attempt < 3 && !gExploded; attempt++) {
    const st0 = await snap();
    if (st0.player.grenades <= 0) break;
    let e = await call('nearestEnemy');
    if (!e) break;
    if (e.dist > 13 || e.dist < 5) {
      await placeNear(e.x, e.z, 9.5, attempt + 1);
      e = await call('nearestEnemy');
      if (!e) break;
    }
    const sNow = await snap();
    const dx = e.x - sNow.player.pos[0];
    const dz = e.z - sNow.player.pos[2];
    const hd = Math.hypot(dx, dz);
    const dy = e.y + 0.9 - (sNow.player.pos[1] + 1.62);
    await call('look', Math.atan2(-dx, -dz), Math.atan2(dy, hd) + 0.2);
    await sleep(80);
    const g0 = (await snap()).player.grenades;
    await page.keyboard.press('KeyG');
    await sleep(150);
    const sG = await snap();
    if (sG.player.grenades === g0 - 1 && sG.grenadesActive >= 1) {
      gThrown = true;
      if (!gFuseSeen) await shot('11-grenade-flight.png');
    }
    if (!gThrown) break;
    for (let t = 0; t < 45; t++) {
      await sleep(90);
      const st = await snap();
      gMaxFx = Math.max(gMaxFx, st.effectsActive);
      if (st.effectsActive >= 8) {
        gExploded = true;
        await shot('12-grenade-explosion.png');
        break;
      }
      if (st.grenadesActive === 0 && st.effectsActive < 8 && t > 18) break;
    }
  }
  await sleep(300);
  s = await snap();
  gKills = s.redDeaths - gDeaths0;
  const pAfterG = s.player;
  check('G 抛掷手雷（库存 3→2 + 抛物线弹体）', gThrown, `grenades=${pAfterG.grenades} active=${s.grenadesActive}`);
  check('手雷引信爆炸（冲击波/粒子特效峰值）', gExploded, `maxEffects=${gMaxFx} redDeathsDelta=${gKills} hp=${pAfterG.health}`);

  // ================= I. 静音 / 战绩板 / 暂停 =================
  await page.keyboard.press('KeyM');
  await sleep(200);
  const muted1 = (await snap()).muted;
  await page.keyboard.press('KeyM');
  await sleep(200);
  const muted2 = (await snap()).muted;
  check('M 静音开关切换', muted1 === true && muted2 === false, `on=${muted1} off=${muted2}`);

  await page.keyboard.down('Tab');
  await sleep(350);
  const boardShown = await page.evaluate(() => !document.getElementById('scoreboard').classList.contains('hidden'));
  const boardRows = await page.locator('#board-body tr').count();
  await shot('13-scoreboard.png');
  await page.keyboard.up('Tab');
  await sleep(250);
  const boardHidden = await page.evaluate(() => document.getElementById('scoreboard').classList.contains('hidden'));
  check('按住 Tab 战绩板显示 12v12', boardShown && boardHidden && boardRows >= 24, `shown=${boardShown} hiddenAfter=${boardHidden} rows=${boardRows}`);

  await page.keyboard.press('Escape');
  await sleep(350);
  s = await snap();
  const pauseShown = await page.evaluate(() => !document.getElementById('pause-screen').classList.contains('hidden'));
  await shot('14-pause.png');
  check('Esc 暂停并显示暂停层', s.paused === true && pauseShown, `paused=${s.paused}`);
  await page.click('#btn-resume');
  await sleep(400);
  s = await snap();
  check('点击继续战斗恢复', s.paused === false && s.state === 'playing', `paused=${s.paused} state=${s.state}`);

  // ================= J. 阵亡 2.5s 慢镜 + 俯视大地图空降 =================
  await call('god', false);
  await sleep(120);
  await call('damagePlayer', 500);
  await sleep(120);
  s = await snap();
  const bannerShown = await page.evaluate(() => !document.getElementById('death-banner').classList.contains('hidden'));
  await sleep(500);
  await shot('15-death-slowmo.png');
  check('阵亡触发慢镜（timeScale 0.3 + 阵亡横幅）', s.state === 'dead' && s.timeScale === 0.3 && s.player.alive === false && bannerShown, `state=${s.state} timeScale=${s.timeScale} alive=${s.player.alive} banner=${bannerShown}`);
  const deadAt = Date.now();
  s = await waitState('deploy', 6000);
  const slowmoMs = Date.now() - deadAt;
  await sleep(300);
  s = await snap();
  const deployShown = await page.evaluate(() => !document.getElementById('deploy-screen').classList.contains('hidden'));
  const markerCount = await page.locator('.deploy-marker').count();
  const ownedMarkers = await page.locator('.deploy-marker.owner-blue').count();
  check('2.5s 后进入俯视大地图部署', s.state === 'deploy' && deployShown && s.camera.pos[1] > 100, `state=${s.state} cam=${s.camera.pos} fov=${s.camera.fov} slowmoMs≈${slowmoMs} markers=${markerCount} blueOwned=${ownedMarkers}`);
  await shot('16-deploy-map.png');

  const targetIdx = s.pointOwner[1] === 0 ? 1 : 0;
  let clickDeployed = false;
  try {
    await page.locator('.deploy-marker').nth(targetIdx).click({ timeout: 3000 });
    await sleep(250);
    const sel = (await snap()).deploySelection;
    clickDeployed = sel === targetIdx;
  } catch (e) {
    notes.deployClickErr = String(e.message || e).split('\n')[0];
  }
  if (!clickDeployed) await call('selectDeploy', targetIdx);
  await sleep(200);
  const btnDisabled = await page.evaluate(() => document.getElementById('btn-deploy').disabled);
  await page.click('#btn-deploy');
  await sleep(250);
  s = await snap();
  const chuteY = s.player.pos[1] - s.player.floor;
  check('点选我方据点→空降部署（高空缓降）', clickDeployed && s.state === 'playing' && s.player.chuting === true && chuteY > 12, `clicked=${clickDeployed} disabled=${btnDisabled} state=${s.state} chuting=${s.player.chuting} alt=${chuteY.toFixed(1)}`);
  await sleep(800);
  await shot('17-parachute.png');
  const landT0 = Date.now();
  let landed = false;
  while (Date.now() - landT0 < 10000) {
    s = await snap();
    if (s.state === 'playing' && s.player.alive && s.player.chuting === false) {
      landed = true;
      break;
    }
    await sleep(120);
  }
  s = await snap();
  check('落地并恢复战斗状态', landed && Math.abs(s.player.pos[1] - s.player.floor) < 1.2 && s.player.ammo === 30 && s.player.grenades === 3, `landed=${landed} y=${s.player.pos[1]} floor=${s.player.floor} hp=${s.player.health} ammo=${s.player.ammo} nades=${s.player.grenades} took=${Date.now() - landT0}ms`);
  await sleep(400);
  await shot('18-landed.png');

  // ================= K. 运行帧率 & AI 大势 =================
  const rafFps = await page.evaluate(
    () =>
      new Promise((res) => {
        let n = 0;
        const t0 = performance.now();
        const loop = () => {
          n++;
          if (performance.now() - t0 < 2000) requestAnimationFrame(loop);
          else res(Math.round((n * 1000) / (performance.now() - t0)));
        };
        requestAnimationFrame(loop);
      }),
  );
  const fpsEst = await call('fps');
  notes.rafFps = rafFps;
  notes.fpsEstimate = fpsEst;

  const ai = await call('aiInfo');
  s = await snap();
  const aiAlive = ai.filter((u) => u.alive).length;
  const movedFar = ai.filter((u) => Math.hypot(u.x, u.z) > 0 && (u.team === 0 ? u.x > -45 : u.x < 45)).length;
  const aiKills = ai.reduce((a, u) => a + u.kills, 0);
  const aiModes = s.aiModes;
  notes.battle = {
    matchTime: s.matchTime,
    tickets: s.tickets,
    pointOwner: s.pointOwner,
    control: s.control,
    aiAlive,
    movedFar,
    aiKills,
    aiModes,
    blueDeaths: s.blueDeaths,
    redDeaths: s.redDeaths,
    rafFps,
    fpsEst,
  };
  check('12v12 AI 自主推进/交火（双方都有阵亡，占点发生变化）', s.redDeaths + s.blueDeaths >= 4 && aiKills >= 2 && s.tickets[0] < 250 && s.tickets[1] < 250 && movedFar >= 8, `redDeaths=${s.redDeaths} blueDeaths=${s.blueDeaths} aiKills=${aiKills} movedFar=${movedFar}/24 modes=${JSON.stringify(aiModes)} tickets=${JSON.stringify(s.tickets)} owners=${JSON.stringify(s.pointOwner)} t=${s.matchTime}s`);

  // ================= L. 结算 → 再来一局重置 =================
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
  await sleep(500);
  await shot('19-victory.png');
  const title = await page.textContent('#result-title');
  const sub = await page.textContent('#result-sub');
  const stats = await page.textContent('#result-stats');
  const resShown = await page.evaluate(() => !document.getElementById('result-screen').classList.contains('hidden'));
  notes.resultWin = { title: (title || '').trim(), sub: (sub || '').trim(), stats: (stats || '').trim().slice(0, 160) };
  check('红队票归零→结算胜利界面', ended && resShown && (title || '').includes('胜利'), `state=${s.state} title=${(title || '').trim()} sub=${(sub || '').trim()} took=${Date.now() - endT0}ms`);

  await page.click('#btn-again');
  await sleep(700);
  s = await snap();
  // 对象池健康检查：场上 24 个 + 空闲池里的 rig 不应有重复引用/丢失
  const poolInfo = await page.evaluate(() => {
    const g = window.__wobble.game;
    const all = [...g.freeRigs[0], ...g.freeRigs[1], ...g.units.map((u) => u.rig).filter(Boolean)];
    return { total: all.length, dup: all.length - new Set(all).size };
  });
  const rigDup = poolInfo.dup;
  const rigTotal = poolInfo.total;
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
    rigDup === 0 &&
    rigTotal === 24 + s.freeRigs[0] + s.freeRigs[1] &&
    s.player.kills === 0 &&
    s.player.deaths === 0 &&
    s.player.captures === 0 &&
    s.player.ammo === 30 &&
    s.player.grenades === 3 &&
    s.player.pos[0] < -40;
  check('再来一局：票数/据点/单位/布娃娃/特效/战绩全部重置', resetOk, `tickets=${JSON.stringify(s.tickets)} control=${JSON.stringify(s.control)} owners=${JSON.stringify(s.pointOwner)} alive=${s.aliveBlue}/${s.aliveRed} corpses=${s.corpses} fx=${s.effectsActive} grenades=${s.grenadesActive} rigs=${s.rigsInUse} free=${JSON.stringify(s.freeRigs)} kills=${s.player.kills} pos=${JSON.stringify(s.player.pos)}`);
  await shot('20-again-reset.png');

  // 失败结算 + 返回标题
  await call('setTickets', 0, 180);
  const loseT0 = Date.now();
  let lostEnded = false;
  while (Date.now() - loseT0 < 4500) {
    s = await snap();
    if (s.state === 'result') {
      lostEnded = true;
      break;
    }
    await sleep(100);
  }
  await sleep(400);
  const title2 = await page.textContent('#result-title');
  notes.resultLose = { title: (title2 || '').trim() };
  await shot('21-defeat.png');
  check('蓝队票归零→战败结算', lostEnded && (title2 || '').includes('败'), `title=${(title2 || '').trim()}`);
  await page.click('#btn-menu');
  await sleep(500);
  s = await snap();
  const menuShown = await page.evaluate(() => !document.getElementById('start-screen').classList.contains('hidden'));
  check('返回标题回到 menu 并重置', s.state === 'menu' && menuShown && s.tickets[0] === 250 && s.tickets[1] === 250, `state=${s.state} tickets=${JSON.stringify(s.tickets)}`);
  await sleep(600);
  await shot('22-back-to-menu.png');

  // ================= M. 非 nolock 模式（真实 Pointer Lock 路径）=================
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
  await sleep(1600);
  const s2a = await page2.evaluate(() => window.__wobble.snapshot());
  await page2.keyboard.down('KeyW');
  await sleep(800);
  await page2.keyboard.up('KeyW');
  const s2b = await page2.evaluate(() => window.__wobble.snapshot());
  await page2.screenshot({ path: path.join(SHOTS, '23-pointerlock-mode.png') });
  shots.push('23-pointerlock-mode.png');
  notes.pointerLock = {
    state: s2a.state,
    pointerLocked: s2a.pointerLocked,
    fallbackAim: s2a.fallbackAim,
    lockedAfterStart: s2b.pointerLocked,
    fallbackAfterStart: s2b.fallbackAim,
    moved: Math.hypot(s2b.player.pos[0] - s2a.player.pos[0], s2b.player.pos[2] - s2a.player.pos[2]),
    errors2,
  };
  check('默认页（真实 Pointer Lock/兜底路径）可正常开局并移动', s2b.state === 'playing' && (s2b.pointerLocked || s2b.fallbackAim) && Math.hypot(s2b.player.pos[0] - s2a.player.pos[0], s2b.player.pos[2] - s2a.player.pos[2]) > 1.2, `locked=${s2b.pointerLocked} fallback=${s2b.fallbackAim} moved=${Math.hypot(s2b.player.pos[0] - s2a.player.pos[0], s2b.player.pos[2] - s2a.player.pos[2]).toFixed(2)}m`);
  await page2.close();
} catch (e) {
  check('脚本执行未抛异常', false, String((e && e.stack) || e));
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