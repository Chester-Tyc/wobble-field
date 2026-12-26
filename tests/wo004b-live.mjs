// WOBBLE-004B 实机取证：正常出生 / 无锁血 / 无自动瞄准的连续玩家视角 + 对应蓝队 C 小队轨迹
// 说明：脚本逐帧输入 W/Shift/蹲伏与固定节奏点射，镜头只沿路线路点或朝 C 方向缓慢平移；
// 不读取敌人坐标来瞄准/吸附/修正准星（aimAssist=false），不是真人手打。分列集结、异向同时交火、占领分开统计，不用旗色冒充合击。
// 用法：node tests/wo004b-live.mjs [--seed 42] [--out shots/ridge-004b/live/manual-follow] [--seconds 58]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const SEED = Number(args.seed || 42);
const SECONDS = Number(args.seconds || 58);
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004b/live/manual-follow');
const DT = 1 / 30;
const C = { x: -24, z: -8 };
fs.mkdirSync(OUT, { recursive: true });

async function openLive() {
  const srv = await startStatic(DIST_NEW);
  const browser = await launchBrowser();
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.addInitScript((seed) => {
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }, SEED);
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=${SEED}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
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
    const L = {
      prevFire: false, cCaptures: [], lastOwnerC: null,
      step(opts) {
        const { steps = 5, keys = [], fire = false, look = null, crouch = null } = opts || {};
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
          if (g.pointOwner[2] !== L.lastOwnerC) {
            L.cCaptures.push({ t: g.time, from: L.lastOwnerC, to: g.pointOwner[2], control: g.control[2] });
            L.lastOwnerC = g.pointOwner[2];
          }
        }
        return L.info();
      },
      routeToC() {
        const p = g.player;
        const sq = (g.aiCtx.squads || []).find((s) => s.id === 0);
        const pts = sq ? g.aiCtx.getPathToPoint(p.pos.x, p.pos.z, 2, sq.entryNode) : [];
        return { entry: sq?.entryNode ?? -1, points: (pts || []).map((q) => [q.x, q.z]) };
      },
      info(samples = false) {
        const p = g.player, ps = g.playerState;
        const blueSquads = (g.aiCtx.squads || []).filter((q) => q.team === g.player.team).map((q) => {
          const ms = q.memberIds.map((id) => g.units[id]).filter((u) => u && u.alive);
          const rec = {
            id: q.id, task: q.task, target: q.targetPoint, approachKey: q.approachKey, approachKind: q.approachKind, entry: q.entryNode,
            boundEventId: q.boundEventId, alive: ms.length,
            x: ms.length ? ms.reduce((a, u) => a + u.pos.x, 0) / ms.length : null,
            z: ms.length ? ms.reduce((a, u) => a + u.pos.z, 0) / ms.length : null,
          };
          if (samples) rec.members = ms.map((u) => ({
            id: u.id, slot: u.ai?.slot ?? -1, role: u.ai?.role ?? '', mode: u.ai?.mode ?? '', boundRole: u.ai?.boundRole ?? 'none',
            boundEventId: u.ai?.boundEventId ?? -1, boundX: u.ai?.boundX ?? 0, boundZ: u.ai?.boundZ ?? 0, coverIdx: u.ai?.coverIdx ?? -1,
            x: u.pos.x, z: u.pos.z, hp: u.health,
          }));
          return rec;
        });
        const st = g.aiCtx.stats;
        return {
          t: g.time,
          player: { x: p.pos.x, y: p.pos.y, z: p.pos.z, hp: p.health, alive: p.alive, ammo: ps.ammo.rifle, reloading: ps.reloading, crouch: ps.crouch, kills: p.kills, yaw: ps.yaw },
          ownerC: g.pointOwner[2], controlC: g.control[2], contestedC: g.contested[2], tickets: g.tickets.slice(),
          squads: blueSquads,
          stats: { boundEvents: st.boundEvents, boundSuccesses: st.boundSuccesses, boundFailures: st.boundFailures, coverRepositions: st.coverRepositions, supportCalls: st.supportCalls, supportArrivals: st.supportArrivals },
        };
      },
      sceneInfo() {
        return { bounds: window.__wobble.mapBounds, points: window.__wobble.points.map((q) => ({ id: q.id, x: q.x, z: q.z })) };
      },
      render() { try { g.updatePlayerCamera(0.033); g.hud.update(0.033); g.engine.renderer.render(g.engine.scene, g.engine.camera); } catch { /* headless */ } },
      end() {
        const chat = g.aiCtx.combatLog || [];
        return {
          t: g.time, cCaptures: L.cCaptures, combatLog: chat.length > 9000 ? chat.slice(-9000) : chat,
          squadBoundLog: g.aiCtx.squadBoundLog || [], supportCallLog: g.aiCtx.supportCallLog || [], flankRushLog: g.aiCtx.flankRushLog || [],
          stats: { ...g.aiCtx.stats }, initialSquads: (g.aiCtx.squads || []).map((q) => ({ id: q.id, team: q.team, targetPoint: q.targetPoint, approachKey: q.approachKey, approachKind: q.approachKind })),
        };
      },
    };
    window.__live = L;
  }, { seed: SEED });
  await page.evaluate(() => { window.__live.lastOwnerC = window.__wobble.game.pointOwner[2]; });
  return { srv, browser, page, errors };
}

async function shot(page, frames, dir, tag, log) {
  await page.evaluate(() => window.__live.render());
  const file = `frame-${String(frames.length).padStart(3, '0')}-${(log.t ?? 0).toFixed(1)}s-${tag}.jpg`;
  await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 74 });
  frames.push({ file, ...log, tag });
}
function selectContactFrames(frames, max) {
  if (frames.length <= max) return frames;
  const keyTags = ['assembly', 'teammate-spread', 'teammate-reposition', 'capture', 'manual-fire', 'observe'];
  const chosen = [];
  for (const tag of keyTags) for (let i = 0; i < frames.length && chosen.length < max; i++) if (frames[i].tag === tag && !chosen.includes(frames[i])) chosen.push(frames[i]);
  const remain = max - chosen.length;
  if (remain > 0) {
    const rest = frames.filter((f) => !chosen.includes(f));
    for (let k = 0; k < remain && rest.length; k++) chosen.push(rest[Math.min(rest.length - 1, Math.floor(k * rest.length / Math.max(1, remain)))]);
  }
  return frames.filter((f) => chosen.includes(f));
}
async function contactSheet(browser, dir, frames, name = 'contact.png', max = 12) {
  if (!frames.length) return;
  const pick = selectContactFrames(frames, max);
  const html = `<html><body style="margin:0;background:#0b1118;color:#dce8ff;font-family:sans-serif"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px">${pick.map((f) => `<div><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, f.file)).toString('base64')}" style="width:100%;display:block"><div style="font-size:12px;padding:2px 4px">t=${(f.t ?? 0).toFixed(1)}s ${f.tag || ''} ${f.note || ''}</div></div>`).join('')}</div></body></html>`;
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await p.setContent(html, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(dir, name), fullPage: true });
  await p.close();
}

function buildTrajectorySvg(traj, scene, boundLog, assembly, spread, captureEvents) {
  const W = 960, H = 720, padX = 60, top = 74, bottom = 126;
  const xs = [C.x], zs = [C.z];
  for (const s of traj) {
    xs.push(s.player.x); zs.push(s.player.z);
    for (const q of s.squads) if ([0, 1, 4].includes(q.id)) for (const u of (q.members || []).slice(0, 1)) { xs.push(u.x); zs.push(u.z); }
  }
  const minX = Math.min(...xs) - 14, maxX = Math.max(...xs) + 14, minZ = Math.min(...zs) - 14, maxZ = Math.max(...zs) + 14;
  const drawW = W - padX * 2, drawH = H - top - bottom;
  const sc = Math.min(drawW / Math.max(1, maxX - minX), drawH / Math.max(1, maxZ - minZ));
  const cx = (minX + maxX) / 2, cz = (minZ + maxZ) / 2;
  const sx = (x) => W / 2 + (x - cx) * sc;
  const sy = (z) => top + drawH / 2 - (z - cz) * sc;
  const squads = [0, 1, 4];
  const colors = { 0: '#4c9dff', 1: '#ffd166', 4: '#4cffb0' };
  const paths = (squadId, uid) => traj.map((s) => { const sq = s.squads.find((q) => q.id === squadId); const m = sq?.members?.find((u) => u.id === uid); return m ? `${sx(m.x).toFixed(1)},${sy(m.z).toFixed(1)}` : null; }).filter(Boolean);
  const unitIdsBySquad = {};
  for (const sqId of squads) {
    const first = traj.find((s) => s.squads.find((q) => q.id === sqId && q.members?.length));
    unitIdsBySquad[sqId] = first?.squads.find((q) => q.id === sqId)?.members.map((u) => u.id) || [];
  }
  const lines = [];
  for (const sqId of squads) {
    // 其他成员用细淡线作背景；主代表成员的粗线更稳定，避免阵亡换人导致质心跳线
    for (const uid of unitIdsBySquad[sqId]) {
      const pts = paths(sqId, uid);
      if (pts.length > 1) lines.push(`<polyline points="${pts.join(' ')}" fill="none" stroke="${colors[sqId]}" stroke-width="1" stroke-opacity="0.22"/>`);
    }
    const lead = unitIdsBySquad[sqId][0];
    const cpts = lead !== undefined ? paths(sqId, lead) : [];
    if (cpts.length > 1) {
      lines.push(`<polyline points="${cpts.join(' ')}" fill="none" stroke="${colors[sqId]}" stroke-width="3.2" stroke-opacity="0.95"/>`);
      const p0 = cpts[0].split(','), p1 = cpts[cpts.length - 1].split(',');
      lines.push(`<circle cx="${p0[0]}" cy="${p0[1]}" r="5" fill="${colors[sqId]}" stroke="#0b1118" stroke-width="1.4"/>`);
      lines.push(`<circle cx="${p1[0]}" cy="${p1[1]}" r="4" fill="#0b1118" stroke="${colors[sqId]}" stroke-width="2"/>`);
    }
  }
  const playerPts = traj.map((s) => `${sx(s.player.x).toFixed(1)},${sy(s.player.z).toFixed(1)}`);
  const arrows = [];
  for (const ev of (boundLog || [])) {
    if (!squads.includes(ev.squadId)) continue;
    if (!ev.moverStart || !ev.moverSpots) continue;
    for (const id of ev.moverIds || []) {
      const a = ev.moverStart[id], c = ev.moverSpots[id];
      if (!a || !c) continue;
      arrows.push(`<line x1="${sx(a.x).toFixed(1)}" y1="${sy(a.z).toFixed(1)}" x2="${sx(c.x).toFixed(1)}" y2="${sy(c.z).toFixed(1)}" stroke="#ffffff" stroke-width="1.6" stroke-dasharray="5 4" marker-end="url(#arr)"/><circle cx="${sx(c.x).toFixed(1)}" cy="${sy(c.z).toFixed(1)}" r="4.5" fill="none" stroke="#ffffff" stroke-width="1.4"/>`);
    }
  }
  const marks = [];
  for (const p of scene?.points || []) {
    if (p.x < minX - 5 || p.x > maxX + 5 || p.z < minZ - 5 || p.z > maxZ + 5) continue;
    marks.push(`<rect x="${(sx(p.x) - 13).toFixed(1)}" y="${(sy(p.z) - 13).toFixed(1)}" width="26" height="26" rx="5" fill="#0b1118cc" stroke="#dce8ff" stroke-width="1.5"/><text x="${sx(p.x).toFixed(1)}" y="${(sy(p.z) + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#dce8ff">${p.id}</text>`);
  }
  const notes = [];
  if (assembly) notes.push(`集结 t=${Number(assembly.t).toFixed(1)}s sq${assembly.sq} 最大成员间距 ${assembly.maxPairDist}m，邻队质心距 ${assembly.neighborDist ?? '-'}m`);
  if (spread) notes.push(`分散 t=${Number(spread.t).toFixed(1)}s 不同 approach=${spread.kinds.join('/')} 质心距 ${spread.maxCentroidDist}m`);
  if (captureEvents?.length) notes.push(`占领 t=${captureEvents.map((c) => Number(c.t).toFixed(1)).join('/')}s（单独列出，不当作交火/合击）`);
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><path d="M0,0 L8,4 L0,8 Z" fill="#ffffff"/></marker></defs>
<rect width="${W}" height="${H}" fill="#0b1118"/>
<text x="18" y="26" fill="#dce8ff" font-size="18" font-family="sans-serif" font-weight="700">WOBBLE-004B 实机：正常出生 / 无锁血 / 无自动瞄准 玩家视角与蓝队 C 小队轨迹（seed ${SEED}）</text>
<text x="18" y="48" fill="#8fa5c4" font-size="12" font-family="sans-serif">粗线：sq0 蓝 / sq1 黄 / sq4 绿（首个成员路径，细淡线为同队其他成员）；白实线：玩家；白虚箭头：004B 队友换位起点→新射位</text>
${marks.join('\n')}
${lines.join('\n')}
<polyline points="${playerPts.join(' ')}" fill="none" stroke="#ffffff" stroke-width="3"/>
${arrows.join('\n')}
${notes.map((n, i) => `<text x="18" y="${H - 76 + i * 19}" fill="#dce8ff" font-size="13.5" font-family="sans-serif">${n}</text>`).join('\n')}
<g transform="translate(${W - 286},${H - 103})"><rect width="268" height="84" rx="8" fill="#0b1118dd" stroke="#33415a"/><line x1="12" y1="17" x2="40" y2="17" stroke="#4c9dff" stroke-width="3"/><line x1="40" y1="17" x2="40" y2="17" stroke="#ffd166"/><line x1="22" y1="17" x2="34" y2="17" stroke="#4cffb0" stroke-width="3"/><text x="48" y="21" fill="#dce8ff" font-size="12" font-family="sans-serif">sq0 正面(蓝) / sq1 高路(黄) / sq4 低沟(绿)</text><line x1="12" y1="39" x2="40" y2="39" stroke="#ffffff" stroke-width="3"/><text x="48" y="43" fill="#dce8ff" font-size="12" font-family="sans-serif">玩家（正常出生 / 无锁血 / 无自动瞄准）</text><line x1="12" y1="61" x2="40" y2="61" stroke="#ffffff" stroke-width="2" stroke-dasharray="4 3"/><text x="48" y="65" fill="#dce8ff" font-size="12" font-family="sans-serif">004B 交替掩护 mover 起点→新射位</text></g>
</svg>`;
}

/* ===================== 主流程：正常出生 → 沿路线跟队 → 接触线后蹲伏观察 ===================== */
const { srv, browser, page, errors } = await openLive();
const scene = await page.evaluate(() => window.__live.sceneInfo());
const startInfo = await page.evaluate(() => window.__live.info(true));
const frames = [], log = [], traj = [];
let route = await page.evaluate(() => window.__live.routeToC());
let wi = 0, lastRouteT = -99, lastShotT = -99, phase = 'move';
let assembly = null, spread = null, repositionSeen = null;
let sampleCounter = 0;
const totalChunks = Math.round(SECONDS / (5 * DT));
for (let ci = 0; ci < totalChunks; ci++) {
  const info0 = await page.evaluate(() => window.__live.info(false));
  const p = info0.player;
  if (!p.alive) break;
  // 规划路线（只读 nav 路点，不读敌人）
  if (info0.t - lastRouteT > 4) { route = await page.evaluate(() => window.__live.routeToC()); lastRouteT = info0.t; wi = 0; }
  const pts = route.points || [];
  while (wi < pts.length - 1 && Math.hypot(pts[wi][0] - p.x, pts[wi][1] - p.z) < 4.2) wi++;
  const wp = pts[Math.min(wi, pts.length - 1)] || [C.x, C.z];
  const distC = Math.hypot(p.x - C.x, p.z - C.z);
  if (phase === 'move' && distC <= 40) phase = 'observe';
  let keys = [], fire = false, look = null, crouch = false, note = '';
  if (phase === 'move') {
    keys = ['KeyW', 'ShiftLeft'];
    look = [Math.atan2(-(wp[0] - p.x), -(wp[1] - p.z)), -0.02];
    crouch = false;
    note = '正常出生 W+Shift 沿路线跟队（镜头朝路点，不读敌人坐标）';
  } else {
    // 接触线后蹲伏观察：镜头只朝 C 方向缓慢平移，固定节奏点射；完全不读取/追随敌人坐标
    keys = []; crouch = true;
    const yawToC = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + Math.sin(info0.t * 0.55) * 0.20;
    look = [yawToC, -0.02];
    fire = info0.t > 27 && info0.t < 47 && ((info0.t % 6.5) < 0.32);
    note = fire ? '蹲伏观察 + 固定节奏点射（不自动瞄准，不用敌人坐标）' : '接触线后蹲伏观察（镜头仅朝 C 方向平移，不自动瞄准）';
  }
  const cur = await page.evaluate((o) => window.__live.step(o), { steps: 5, keys, fire, look, crouch });
  const cSquads = cur.squads.filter((q) => [0, 1, 4].includes(q.id));
  // 采集轨迹样本（每 2 chunk ≈ 0.33s）
  sampleCounter++;
  if (sampleCounter % 2 === 0) {
    const detailed = await page.evaluate(() => window.__live.info(true));
    traj.push({ t: detailed.t, player: detailed.player, squads: detailed.squads.filter((q) => [0, 1, 4].includes(q.id)) });
    // 集结：sq0 至少 2 人、成员最大间距 <=18m、邻队质心 <=35m（接触前）
    if (!assembly && info0.t >= 4) {
      const sq0 = detailed.squads.find((q) => q.id === 0);
      if (sq0 && sq0.members && sq0.members.length >= 2) {
        const ms = sq0.members;
        let maxPair = 0;
        for (let i = 0; i < ms.length; i++) for (let j = i + 1; j < ms.length; j++) maxPair = Math.max(maxPair, Math.hypot(ms[i].x - ms[j].x, ms[i].z - ms[j].z));
        const others = detailed.squads.filter((q) => q.id !== 0 && q.alive > 0 && q.x !== null);
        const nd = others.length ? Math.min(...others.map((q) => Math.hypot(q.x - sq0.x, q.z - sq0.z))) : null;
        if (maxPair <= 22 && nd !== null && nd <= 30 && Math.hypot(sq0.x - C.x, sq0.z - C.z) > 45) {
          assembly = { t: detailed.t, sq: 0, alive: ms.length, maxPairDist: Math.round(maxPair * 10) / 10, neighborDist: Math.round(nd * 10) / 10, note: '接触前 C 三队同区推进（sq0 成员间距≤22m 且邻队质心≤30m），仅表示集结，不代表交火或合击' };
        }
      }
    }
    // 分散：蓝队 C 小队出现 ≥2 种不同 approach 且质心最大距离 >=25m
    const live = cSquads.filter((q) => q.alive > 0 && q.x !== null);
    const kinds = [...new Set(live.map((q) => q.approachKind).filter((k) => ['front', 'low', 'high', 'flank'].includes(k)))];
    if (!spread && kinds.length >= 2) {
      let maxC = 0;
      for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) maxC = Math.max(maxC, Math.hypot(live[i].x - live[j].x, live[i].z - live[j].z));
      if (maxC >= 25) spread = { t: detailed.t, kinds, maxCentroidDist: Math.round(maxC * 10) / 10, squads: live.map((q) => ({ id: q.id, approach: q.approachKind, x: Math.round(q.x), z: Math.round(q.z) })) };
    }
    // 同伴换位：蓝队 C 小队有成员处于 boundRole=move
    if (!repositionSeen) {
      for (const q of detailed.squads.filter((x) => [0, 1, 4].includes(x.id))) {
        const mover = (q.members || []).find((u) => u.boundRole === 'move');
        if (mover) {
          repositionSeen = { t: detailed.t, squadId: q.id, moverId: mover.id, eventId: mover.boundEventId, from: { x: Math.round(mover.x * 10) / 10, z: Math.round(mover.z * 10) / 10 }, target: { x: Math.round(mover.boundX * 10) / 10, z: Math.round(mover.boundZ * 10) / 10 }, distToPlayer: Math.round(Math.hypot(mover.x - detailed.player.x, mover.z - detailed.player.z) * 10) / 10 };
          break;
        }
      }
    }
  }
  // 关键事件帧标记
  let tag = phase === 'move' ? 'follow' : 'observe';
  if (fire) tag = 'manual-fire';
  if (assembly && Math.abs(cur.t - assembly.t) < 0.2) tag = 'assembly';
  if (spread && Math.abs(cur.t - spread.t) < 0.2) tag = 'teammate-spread';
  if (repositionSeen && Math.abs(cur.t - repositionSeen.t) < 0.2) tag = 'teammate-reposition';
  const entry = { t: cur.t, x: cur.player.x, z: cur.player.z, hp: cur.player.hp, alive: cur.player.alive, fire, crouch: cur.player.crouch, ownerC: cur.ownerC, controlC: cur.controlC, tickets: cur.tickets, note };
  log.push(entry);
  const need = ci % 11 === 0 || tag === 'assembly' || tag === 'teammate-spread' || tag === 'teammate-reposition' || (fire && cur.t - lastShotT > 2.4) || (cur.ownerC !== null && cur.t - lastShotT > 3);
  if (need && frames.length < 42) {
    if (fire && cur.t - lastShotT < 2.4 && tag === 'manual-fire') { /* skip duplicate */ }
    else { lastShotT = cur.t; await shot(page, frames, OUT, tag, entry); }
  }
  if (repositionSeen && cur.t - repositionSeen.t > 1.5 && frames.filter((f) => f.tag === 'teammate-reposition').length >= 1) { /* keep observing */ }
}
const endInfo = await page.evaluate(() => window.__live.info(false));
const endData = await page.evaluate(() => window.__live.end());

// --- 计算异向同时交火（与占领分开；不用旗色当合击）---
const unitMetaByTime = (t) => {
  let best = traj[0], bd = Infinity;
  for (const s of traj) { const d = Math.abs(s.t - t); if (d < bd) { bd = d; best = s; } }
  const m = new Map();
  for (const q of best?.squads || []) for (const u of q.members || []) m.set(u.id, { squadId: q.id, kind: q.approachKind });
  return m;
};
const shots = (endData.combatLog || []).filter((e) => e.kind === 'shot');
const crossfireWindows = new Set();
const byTarget = new Map();
for (const s of shots) {
  const meta = unitMetaByTime(s.t);
  const sm = meta.get(s.shooterId);
  if (!sm || !['front', 'low', 'high', 'flank'].includes(sm.kind)) continue;
  const team = s.shooterTeam;
  crossfireWindows.add(`${team}:${Math.floor(s.t)}:${sm.kind}`);
  if (s.targetId >= 0) {
    if (!byTarget.has(s.targetId)) byTarget.set(s.targetId, []);
    byTarget.get(s.targetId).push({ t: s.t, targetId: s.targetId, kind: sm.kind, squad: sm.squadId, shooter: s.shooterId });
  }
}
const winTeamKind = new Map();
for (const k of crossfireWindows) { const [team, sec, kind] = k.split(':'); const bk = `${team}:${sec}`; if (!winTeamKind.has(bk)) winTeamKind.set(bk, new Set()); winTeamKind.get(bk).add(kind); }
const crossfireWindowCount = [...winTeamKind.values()].filter((set) => set.size >= 2).length;
const sameTargetWin = new Set();
for (const list of byTarget.values()) {
  list.sort((a, b) => a.t - b.t);
  for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length && list[j].t - list[i].t <= 1.5; j++) {
    if (list[i].kind !== list[j].kind) sameTargetWin.add(`${list[i].targetId}:${Math.floor(list[i].t)}`);
  }
}
const sameTargetPairs = [...sameTargetWin];
const blueBoundEvents = (endData.squadBoundLog || []).filter((e) => [0, 1, 4].includes(e.squadId));
const blueBoundInRun = blueBoundEvents.filter((e) => e.startT >= 0 && e.startT <= endInfo.t + 0.01);
const playerDistToMover = (ev) => {
  if (!repositionSeen) return null;
  return repositionSeen.distToPlayer;
};
const svg = buildTrajectorySvg(traj, scene, endData.squadBoundLog || [], assembly, spread, endData.cCaptures);
fs.writeFileSync(path.join(OUT, 'trajectory.svg'), svg);
fs.writeFileSync(path.join(OUT, 'trajectory.json'), JSON.stringify({ seed: SEED, samples: traj, scene, assembly, spread, captureEvents: endData.cCaptures }, null, 2));
const result = {
  scenario: 'manual-follow', label: '正常出生 / 无锁血(god=false) / 无自动瞄准：W+Shift 沿合法路线跟蓝队到接触线后蹲伏观察，镜头只朝路线路点或 C 方向缓慢平移，固定节奏点射；不读取敌人坐标用于瞄准/吸附/修正。脚本逐帧输入，非真人手打。',
  seed: SEED, nonGod: true, normalSpawn: true, aimAssist: false, usesEnemyCoordinatesForAim: false,
  startPlayer: startInfo.player, endPlayer: endInfo.player, endT: endInfo.t,
  assembly, spread, repositionSeen, teammateBoundEventsTotal: blueBoundEvents.length,
  teammateBoundEventsDuringLive: blueBoundInRun.map((e) => ({ id: e.id, t: e.startT, endT: e.endT, squadId: e.squadId, team: e.team, result: e.result, moverIds: e.moverIds, heldBackIds: e.heldBackIds || [], enemyId: e.enemyId, trigger: e.trigger, moverSpots: Object.fromEntries(Object.entries(e.moverSpots || {}).map(([k, v]) => [k, { x: Math.round(v.x * 100) / 100, z: Math.round(v.z * 100) / 100, coverIdx: v.coverIdx, coverKind: v.coverKind }])), takeoverShooterId: e.takeoverShooterId, takeoverShots: e.takeoverShots })),
  crossfire: { windows1sWithTwoKinds: crossfireWindowCount, sameTargetCrossfireWindows1s: sameTargetPairs.length, sampleWindows: sameTargetPairs.slice(0, 8), note: '仅统计 AI 真实射击日志中不同 approach 小队在 1s 窗口同时开火，以及 1.5s 内对同一 enemyId 的交叉射击窗口（按目标+秒去重）；与据点占领完全分开。' },
  captureEvents: endData.cCaptures.map((c) => ({ t: c.t, from: c.from, to: c.to, control: c.control })),
  captureNote: '占领单独按 pointOwner[2] 变化记录，不当作合击或异向交火。',
  endStats: endData.stats, cCaptures: endData.cCaptures, errors,
  frames: frames.length,
  frameFiles: frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, hp: f.hp, note: f.note })),
  log: log.map((x) => ({ t: x.t, x: x.x, z: x.z, hp: x.hp, alive: x.alive, fire: x.fire, ownerC: x.ownerC, controlC: x.controlC, note: x.note })),
};
fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
await contactSheet(browser, OUT, frames, 'contact.png', 12);
console.log(JSON.stringify({ scenario: 'manual-follow', frames: frames.length, endT: endInfo.t, endPlayer: endInfo.player, assembly, spread, repositionSeen, blueBoundEvents: blueBoundEvents.length, crossfireWindowCount, sameTargetPairs: sameTargetPairs.length, captureEvents: endData.cCaptures, errors }, null, 2));
await browser.close(); srv.srv.close();