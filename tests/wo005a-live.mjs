// WOBBLE-005A 实机取证：正常出生 / 无锁血 / 无自动瞄准的第一人称连续画面 + 轨迹
// 场景：
//   under：蓝队东岸正常出生（seed777 swap1），沿东沟浅滩低路 W+Shift 实际走过桥下到 C（验证桥下绕行体验）
//   deck ：蓝队东岸正常出生（seed777 swap1），沿桥东直攻路线实际过桥面到 C（验证桥上通行体验）
//   head ：蓝队西岸出生（seed777 swap0），沿正面反斜坡到桥头约 44m 处蹲伏观察/固定节奏点射（桥头攻守）
// 说明：镜头只朝导航路点或 C 方向轻摆，固定节奏点射；不读取敌人坐标来瞄准/吸附/修正准星，不传传送、不锁血。
// 用法：node tests/wo005a-live.mjs [--scenario all|under|deck|head] [--seed 777] [--out shots/ridge-005a/live]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const SEED = Number(args.seed || 777);
const WHICH = args.scenario || 'all';
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-005a/live');
const DT = 1 / 30;
const C = { x: -24, z: -8 };
fs.mkdirSync(OUT, { recursive: true });

const SCENARIOS = {
  under: { swap: 1, entry: 'ditch_e_top', maxSec: 78, stopDistC: 15, observe: false, label: '桥下绕行（东沟浅滩→ford 桥下→西桥侧→C）' },
  deck: { swap: 1, entry: 'C_yard_e', maxSec: 62, stopDistC: 16, observe: false, label: '桥上通行（东岸→桥东直攻→桥面→C）' },
  head: { swap: 0, entry: 'front_trench', maxSec: 58, stopDistC: 44, observe: true, label: '桥头攻守（西岸正常出生→正面反斜坡→桥头蹲伏观察）' },
};

async function runScenario(name, cfg, distDir) {
  const dir = path.join(OUT, name);
  fs.mkdirSync(dir, { recursive: true });
  const srv = await startStatic(distDir);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, SEED);
  const url = `${srv.url}/?map=ridge&size=24&nolock=1&seed=${SEED}&swap=${cfg.swap}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.evaluate(({ seed }) => {
    const w = window.__wobble, g = w.game;
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; g.sfx.click = () => {}; g.sfx.hit = () => {}; g.sfx.deploy = () => {}; }
    g.startGame(); g.debugGod(false); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    try { g.playerState.view = 'fps'; } catch { /* noop */ }
    const inp = g.engine.input;
    const DT = 1 / 30;
    const nodeIndex = (nm) => (w.navNodes() || []).findIndex((n) => n.name === nm);
    const L = {
      prevFire: false, spawn: null, cCaptures: [], lastOwnerC: null, entryIdx: -1,
      init(entryName) { L.entryIdx = nodeIndex(entryName); const p = g.player; L.spawn = { x: p.pos.x, y: p.pos.y, z: p.pos.z, team: g.player.team }; L.lastOwnerC = g.pointOwner[2]; },
      route() {
        const p = g.player;
        try {
          const pts = w.path(p.pos.x, p.pos.z, 2, L.entryIdx >= 0 ? L.entryIdx : undefined, p.pos.y) || [];
          return pts.map((q) => ({ x: q.x, z: q.z, deck: !!q.deck }));
        } catch { return []; }
      },
      step(opts) {
        const { steps = 4, keys = [], fire = false, look = null, crouch = null } = opts || {};
        if (crouch !== null) g.playerState.crouch = !!crouch;
        inp.down.clear(); for (const k of keys) inp.down.add(k);
        inp.adsDown = false;
        for (let s = 0; s < steps; s++) {
          if (look) g.debugSetLook(look[0], look[1]);
          inp.fireDown = !!fire;
          inp.firePressed = !!fire && !L.prevFire;
          L.prevFire = !!fire;
          g.handlePlayerInput(DT, DT);
          g.updateSim(DT, g.time);
          inp.endFrame();
          if (g.pointOwner[2] !== L.lastOwnerC) { L.cCaptures.push({ t: g.time, from: L.lastOwnerC, to: g.pointOwner[2], control: g.control[2] }); L.lastOwnerC = g.pointOwner[2]; }
        }
        return L.info();
      },
      info() {
        const p = g.player, ps = g.playerState;
        const bs = w.bridge(p.pos.x, p.pos.z);
        const units = g.units || [];
        let nearAI = 0, nearEnemy = 0;
        for (const u of units) {
          if (!u || !u.alive) continue;
          const d = Math.hypot(u.pos.x - p.pos.x, u.pos.z - p.pos.z);
          if (d < 22) { nearAI++; if (u.team !== p.team) nearEnemy++; }
        }
        return {
          t: g.time, player: { x: p.pos.x, y: p.pos.y, z: p.pos.z, hp: p.health, alive: p.alive, crouch: ps.crouch, ammo: ps.ammo.rifle, kills: p.kills, team: p.team },
          bridgeSurface: bs, ownerC: g.pointOwner[2], controlC: g.control[2], contestedC: g.contested[2], tickets: g.tickets.slice(), nearAI, nearEnemy,
        };
      },
      render() { try { g.updatePlayerCamera(0.033); g.hud.update(0.033); g.engine.renderer.render(g.engine.scene, g.engine.camera); } catch { /* headless */ } },
    };
    window.__live = L;
  }, { seed: SEED });
  await page.evaluate((entry) => window.__live.init(entry), cfg.entry);
  const spawn = await page.evaluate(() => window.__live.spawn);
  const frames = [], traj = [];
  let route = await page.evaluate(() => window.__live.route());
  console.log(`  [${name}] spawn=${JSON.stringify(spawn)} routeLen=${route.length} route0=${JSON.stringify(route.slice(0, 4))}`);
  let wi = 0, lastRouteT = -99, lastFrameT = -99, observe = false, stuckT = 0, lastX = spawn.x, lastZ = spawn.z, jumpT = -99;
  const chunks = Math.round(cfg.maxSec / (4 * DT));
  let info = await page.evaluate(() => window.__live.info());
  for (let ci = 0; ci < chunks; ci++) {
    if (!info.player.alive) break;
    if (ci === 30 && Math.hypot(info.player.x - spawn.x, info.player.z - spawn.z) < 0.6 && route.length < 2) { console.log(`  [${name}] no route & no move, abort`); break; }
    const p = info.player;
    const distC = Math.hypot(p.x - C.x, p.z - C.z);
    if (info.t - lastRouteT > 2.5) { route = await page.evaluate(() => window.__live.route()); lastRouteT = info.t; wi = 0; }
    // 跳过已到达或指向身后的首节点（出生点可能离更靠后的 E_base_w 最近，正常玩家不会先倒退撞基地墙）
    while (wi < route.length - 1 && (Math.hypot(route[wi].x - p.x, route[wi].z - p.z) < 3.6 || (route[wi].x - p.x) * (C.x - p.x) + (route[wi].z - p.z) * (C.z - p.z) <= 0)) wi++;
    const wp = route[Math.min(wi, route.length - 1)] || C;
    if (!observe && distC <= cfg.stopDistC) observe = true;
    let keys = [], fire = false, look = null, crouch = false, note = '';
    if (!observe) {
      keys = ['KeyW', 'ShiftLeft'];
      look = [Math.atan2(-(wp.x - p.x), -(wp.z - p.z)), -0.03];
      // 卡住时短促跳/侧移脱困（只按导航路点方向，不读敌人）
      if (Math.hypot(p.x - lastX, p.z - lastZ) < 0.35) stuckT += 4 * DT; else { stuckT = 0; lastX = p.x; lastZ = p.z; }
      if (stuckT > 1.6 && info.t - jumpT > 2.2) { keys.push('Space'); jumpT = info.t; }
      note = `沿导航路点 W+Shift（${cfg.entry}→C，镜头朝路点，不读敌人）`;
    } else if (cfg.observe) {
      keys = []; crouch = true;
      const yawToC = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + Math.sin(info.t * 0.55) * 0.20;
      look = [yawToC, -0.02];
      fire = info.t > 26 && info.t < 48 && ((info.t % 6.2) < 0.30);
      note = fire ? '桥头蹲伏观察 + 固定节奏点射（不自动瞄准、不用敌人坐标）' : '桥头蹲伏观察（镜头只朝 C 方向轻摆，不自动瞄准）';
    } else {
      // 低路/桥面到达 C 近侧后停步观察，不原地送死
      keys = []; crouch = false;
      const yawToC = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + Math.sin(info.t * 0.5) * 0.16;
      look = [yawToC, -0.02];
      fire = info.t > 30 && info.t < 50 && ((info.t % 6.5) < 0.28);
      note = fire ? '到达 C 近侧停步 + 固定节奏点射（不自动瞄准）' : '到达 C 近侧停步观察（镜头朝 C 方向轻摆）';
    }
    info = await page.evaluate((o) => window.__live.step(o), { steps: 4, keys, fire, look, crouch });
    traj.push({ t: info.t, player: info.player, bridgeSurface: info.bridgeSurface, ownerC: info.ownerC, controlC: info.controlC, nearAI: info.nearAI });
    const bsNow = info.bridgeSurface;
    // 桥下/桥面投影内加密到 0.55s 一帧（看清桥下绕行与桥面通行）；其余 1.45s
    if (info.t - lastFrameT >= (bsNow !== null && bsNow !== undefined ? 0.55 : 1.45)) {
      lastFrameT = info.t;
      await page.evaluate(() => window.__live.render());
      const bs = info.bridgeSurface;
      let layer = 'ground';
      if (bs !== null && bs !== undefined) layer = info.player.y > bs - 1.5 ? 'deck' : 'under';
      const file = `frame-${String(frames.length + 1).padStart(3, '0')}-${info.t.toFixed(1)}s-${layer}.jpg`;
      await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 76 });
      frames.push({ file, t: Math.round(info.t * 10) / 10, x: Math.round(info.player.x * 10) / 10, y: Math.round(info.player.y * 100) / 100, z: Math.round(info.player.z * 10) / 10, hp: Math.round(info.player.hp), layer, bs, ownerC: info.ownerC, controlC: Math.round((info.controlC ?? 0) * 100) / 100, contested: info.contestedC, nearAI: info.nearAI, nearEnemy: info.nearEnemy, note });
    }
  }
  const endInfo = await page.evaluate(() => window.__live.info());
  const meta = { name, label: cfg.label, seed: SEED, swap: cfg.swap, entry: cfg.entry, url: url.replace(srv.url, ''), spawn, end: endInfo, alive: endInfo.player.alive, frames, cCaptures: await page.evaluate(() => window.__live.cCaptures), errors, framesCount: frames.length, trajCount: traj.length };
  fs.writeFileSync(path.join(dir, 'run.json'), JSON.stringify({ meta, traj }, null, 1));
  // 轨迹 SVG（底图仅用玩家真实轨迹 + C 圈 + 桥面投影区）
  const W = 960, H = 720, padL = 64, padR = 64, top = 78, bottom = 110;
  const xs = [C.x, ...traj.map((s) => s.player.x)], zs = [C.z, ...traj.map((s) => s.player.z)];
  const minX = Math.min(...xs) - 16, maxX = Math.max(...xs) + 16, minZ = Math.min(...zs) - 16, maxZ = Math.max(...zs) + 16;
  const sc = Math.min((W - padL - padR) / Math.max(1, maxX - minX), (H - top - bottom) / Math.max(1, maxZ - minZ));
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const sx = (x) => (W / 2 + (x - cx) * sc).toFixed(1), sy = (z) => (top + (H - top - bottom) / 2 - (z - cz) * sc).toFixed(1);
  const seg = (pred, color, width) => {
    let out = '', cur = [];
    for (const s of traj) { if (pred(s)) cur.push(`${sx(s.player.x)},${sy(s.player.z)}`); else { if (cur.length > 1) out += `<polyline points="${cur.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="0.95"/>`; cur = []; } }
    if (cur.length > 1) out += `<polyline points="${cur.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}" stroke-opacity="0.95"/>`;
    return out;
  };
  const frameMarks = frames.map((f, i) => `<circle cx="${sx(f.x)}" cy="${sy(f.z)}" r="4.2" fill="${f.layer === 'deck' ? '#ffb347' : f.layer === 'under' ? '#49f0b0' : '#ffffff'}" stroke="#0b1118" stroke-width="1"/><text x="${sx(f.x)}" y="${Number(sy(f.z)) - 8}" fill="#dce8ff" font-size="10" font-family="sans-serif" text-anchor="middle">${i + 1}</text>`).join('\n');
  const layersCount = { under: frames.filter((f) => f.layer === 'under').length, deck: frames.filter((f) => f.layer === 'deck').length, ground: frames.filter((f) => f.layer === 'ground').length };
  const svg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" fill="#0b1118"/>
<text x="18" y="27" fill="#dce8ff" font-size="18" font-family="sans-serif" font-weight="700">WOBBLE-005A 实机取证：${cfg.label}</text>
<text x="18" y="49" fill="#8fa5c4" font-size="12" font-family="sans-serif">seed ${SEED} swap=${cfg.swap} 正常出生 / 无锁血 / 无自动瞄准；白=地面，绿=桥下(y&lt;桥板-1.5m)，橙=桥面；编号=连续截图帧</text>
<rect x="${sx(-25)}" y="${sy(5.5)}" width="${(50 * sc).toFixed(1)}" height="${(11 * sc).toFixed(1)}" fill="#ffb34722" stroke="#ffb34788" stroke-dasharray="5 4"/>
<text x="${sx(0)}" y="${Number(sy(5.5)) - 6}" fill="#ffb347" font-size="11" font-family="sans-serif" text-anchor="middle">主桥投影区 x∈[-25,25] z≈0（桥面 y≈4.8m，桥下 y≈0）</text>
<circle cx="${sx(C.x)}" cy="${sy(C.z)}" r="${(14 * sc).toFixed(1)}" fill="none" stroke="#ff5d5d" stroke-dasharray="6 5"/><text x="${sx(C.x)}" y="${Number(sy(C.z)) + 4}" fill="#ff8a8a" font-size="13" font-weight="700" font-family="sans-serif" text-anchor="middle">C</text>
${seg((s) => true, '#ffffff', 2.2)}
${seg((s) => s.bridgeSurface !== null && s.bridgeSurface !== undefined && s.player.y > s.bridgeSurface - 1.5, '#ffb347', 3.4)}
${seg((s) => s.bridgeSurface !== null && s.bridgeSurface !== undefined && s.player.y <= s.bridgeSurface - 1.5, '#49f0b0', 3.6)}
${frameMarks}
<text x="18" y="${H - 72}" fill="#dce8ff" font-size="13" font-family="sans-serif">截图帧层分布：桥下 ${layersCount.under} / 桥面 ${layersCount.deck} / 地面 ${layersCount.ground}；共 ${frames.length} 帧，${meta.trajCount} 轨迹点（30Hz 采样）</text>
<text x="18" y="${H - 50}" fill="#dce8ff" font-size="13" font-family="sans-serif">出生 (${spawn.x.toFixed(1)}, ${spawn.y.toFixed(1)}, ${spawn.z.toFixed(1)}) 蓝队=${spawn.team === 0 ? 0 : 1}；结束 t=${endInfo.t.toFixed(1)}s (${endInfo.player.x.toFixed(1)}, ${endInfo.player.y.toFixed(2)}, ${endInfo.player.z.toFixed(1)}) ${endInfo.player.alive ? '存活' : '阵亡'} HP=${endInfo.player.hp}</text>
<text x="18" y="${H - 28}" fill="#8fa5c4" font-size="12" font-family="sans-serif">C 占领/易手：${(meta.cCaptures || []).map((c) => `${c.t.toFixed(1)}s ${c.from ?? '-'}→${c.to}`).join(' / ') || '无'}</text>
</svg>`;
  fs.writeFileSync(path.join(dir, 'trajectory.svg'), svg);
  await page.close(); await browser.close(); try { srv.srv.close(); } catch { /* noop */ }
  return meta;
}

async function contactSheet(browser, baseDir, name, meta, max = 12) {
  const frames = meta.frames;
  if (!frames.length) return;
  const pick = frames.length <= max ? frames : Array.from({ length: max }, (_, k) => frames[Math.min(frames.length - 1, Math.round(k * (frames.length - 1) / (max - 1)))]);
  const html = `<html><body style="margin:0;background:#0b1118;color:#dce8ff;font-family:sans-serif"><div style="padding:8px 10px 4px;font-size:15px;font-weight:700">WOBBLE-005A 实机：${meta.label}　seed ${meta.seed} swap=${meta.swap}（正常出生 / 无锁血 / 无自动瞄准）</div><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:5px;padding:6px 10px">${pick.map((f, i) => `<div><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(baseDir, f.file)).toString('base64')}" style="width:100%;display:block"><div style="font-size:11px;padding:2px 3px;color:#bcd0ee">#${frames.indexOf(f) + 1} t=${f.t.toFixed(1)}s ${f.layer} y=${f.y.toFixed(2)} (${f.x.toFixed(1)},${f.z.toFixed(1)}) HP=${f.hp} AI邻=${f.nearAI}</div></div>`).join('')}</div></body></html>`;
  const p = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  await p.setContent(html, { waitUntil: 'load' }); await p.waitForTimeout(350);
  await p.screenshot({ path: path.join(baseDir, name), fullPage: true }); await p.close();
}

const names = WHICH === 'all' ? ['under', 'deck', 'head'] : [WHICH];
const browser = await launchBrowser();
const distDir = args.dist ? path.resolve(ROOT, args.dist) : DIST_NEW;
const all = [];
for (const nm of names) {
  const meta = await runScenario(nm, SCENARIOS[nm], distDir);
  await contactSheet(browser, path.join(OUT, nm), 'contact.png', meta, 12);
  all.push(meta);
  const lc = { under: meta.frames.filter((f) => f.layer === 'under').length, deck: meta.frames.filter((f) => f.layer === 'deck').length, ground: meta.frames.filter((f) => f.layer === 'ground').length };
  console.log(`${nm}: seed=${SEED} spawn=(${meta.spawn.x.toFixed(1)},${meta.spawn.z.toFixed(1)}) end=(${meta.end.player.x.toFixed(1)},${meta.end.player.z.toFixed(1)}) alive=${meta.alive} t=${meta.end.t.toFixed(1)} frames=${meta.framesCount} layers=${JSON.stringify(lc)} captures=${meta.cCaptures.length} errors=${meta.errors.length}`);
}
fs.writeFileSync(path.join(OUT, 'summary.json'), JSON.stringify({ seed: SEED, generatedAt: new Date().toISOString(), scenarios: all.map((m) => ({ name: m.name, label: m.label, swap: m.swap, entry: m.entry, spawn: m.spawn, end: m.end, alive: m.alive, frames: m.framesCount, cCaptures: m.cCaptures, errors: m.errors, layers: { under: m.frames.filter((f) => f.layer === 'under').length, deck: m.frames.filter((f) => f.layer === 'deck').length, ground: m.frames.filter((f) => f.layer === 'ground').length } })) }, null, 1));
await browser.close();
console.log('WOBBLE-005A live done ->', OUT);