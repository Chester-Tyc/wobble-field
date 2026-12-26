// WOBBLE-004A 实机脚本取证（HUD、第一人称、非无敌；不是真人手打）。
// 场景：
//  - follow   ：正常出生跟蓝队先锋，从分路到 C 合击（脚本输入 + 自动瞄准，明确标注）
//  - suppress ：正常出生跟到接触线后，玩家用近失弹压住掩体后敌兵，观察其换位再探（脚本输入 + 辅助瞄准）
//  - manual   ：正常出生、脚本 WASD/鼠标式转向、不自动瞄准的玩家视角（只朝路点/固定方向开枪，不追敌人坐标）
// 用法：node tests/wo004a-live.mjs --scenario follow [--seed 42] [--out shots/ridge-004a/live/follow]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const SCENARIO = args.scenario || 'follow';
const SEED = Number(args.seed || 42);
const OUT = path.resolve(ROOT, args.out || `shots/ridge-004a/live/${SCENARIO}`);
const DT = 1 / 30;
const C = { x: -24, z: -8 };
fs.mkdirSync(OUT, { recursive: true });

async function openLive(swap = false) {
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
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&seed=${SEED}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.evaluate(({ seed }) => {
    const w = window.__wobble, g = w.game;
    let a = seed >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; g.sfx.click = () => {}; g.sfx.hit = () => {}; }
    g.startGame(); g.debugGod(false); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    try { g.playerState.view = 'fps'; } catch { /* noop */ }
    const inp = g.engine.input;
    const DT = 1 / 30;
    const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
    const L = {
      prevFire: false,
      startPlayer: null,
      cCaptures: [],
      lastOwnerC: null,
      advance(seconds) { const n = Math.round(seconds / DT); for (let i = 0; i < n; i++) g.updateSim(DT, g.time); },
      step(opts) {
        const { steps = 5, keys = [], fire = false, aim = null, look = null, ads = false, crouch = null } = opts || {};
        if (crouch !== null) g.playerState.crouch = !!crouch;
        inp.down.clear(); for (const k of keys) inp.down.add(k);
        inp.adsDown = !!ads;
        for (let s = 0; s < steps; s++) {
          const p = g.player;
          if (aim) {
            const eyeY = p.pos.y + 1.62 - 0.52 * (g.playerState.crouchAmt ?? (g.playerState.crouch ? 1 : 0));
            const dx = aim[0] - p.pos.x, dz = aim[2] - p.pos.z, dy = aim[1] - eyeY;
            g.debugSetLook(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
          } else if (look) g.debugSetLook(look[0], look[1]);
          inp.fireDown = !!fire;
          inp.firePressed = !!fire && !L.prevFire;
          L.prevFire = !!fire;
          g.handlePlayerInput(DT, DT);
          g.updateSim(DT, g.time);
          inp.endFrame();
          if (g.pointOwner[2] !== L.lastOwnerC) {
            L.cCaptures.push({ t: Math.round(g.time * 10) / 10, from: L.lastOwnerC, to: g.pointOwner[2], control: Math.round(g.control[2] * 100) / 100 });
            L.lastOwnerC = g.pointOwner[2];
          }
        }
        return L.info();
      },
      chooseAim(id) {
        const g = window.__wobble.game; const u = g.units[id];
        if (!u || !u.alive || !u.ai) return null;
        const eye = new g.engine.camera.position.constructor(g.player.pos.x, g.player.pos.y + 1.62 - 0.52 * (g.playerState.crouchAmt ?? (g.playerState.crouch ? 1 : 0)), g.player.pos.z);
        const cy = u.pos.y + (u.crouched ? 0.8 : 1.18);
        const dx = Math.hypot(u.pos.x - eye.x, u.pos.z - eye.z) || 1;
        const sx = -(u.pos.z - eye.z) / dx, sz = (u.pos.x - eye.x) / dx;
        // 候选近失弹瞄准点：从目标胸侧/头顶偏移（保证离目标胸心 <1.55m，能触发真实近失弹压制），并用真实射线检查不被掩体挡住
        const legs = [[1.25, 0], [-1.25, 0], [0, 1.3], [0, 1.45], [0.9, 0.95], [-0.9, 0.95], [1.45, 0.35], [-1.45, 0.35]];
        let best = null;
        for (const [side, up] of legs) {
          const ax = u.pos.x + sx * side, ay = cy + up, az = u.pos.z + sz * side;
          const dir = new eye.constructor(ax - eye.x, ay - eye.y, az - eye.z).normalize();
          const proj = (u.pos.x - eye.x) * dir.x + (cy - eye.y) * dir.y + (u.pos.z - eye.z) * dir.z;
          if (proj < 3) continue;
          const h = g.world.raycast ? g.world.raycast(eye, dir, 120) : null;
          const hitT = h ? h.t : 9999;
          if (hitT < proj + 1.2) continue; // 射线先撞掩体，无法形成有效近失弹
          const px = eye.x + dir.x * proj, py = eye.y + dir.y * proj, pz = eye.z + dir.z * proj;
          const missD = Math.hypot(px - u.pos.x, py - cy, pz - u.pos.z);
          if (missD > 1.5) continue;
          const score = Math.min(hitT - proj, 100) + missD * 0.2;
          if (!best || score > best.score) best = { score, aim: [Math.round(ax * 100) / 100, Math.round(ay * 100) / 100, Math.round(az * 100) / 100], side, up, missD: Math.round(missD * 100) / 100, hitT: h ? Math.round(hitT * 10) / 10 : null, proj: Math.round(proj * 10) / 10 };
        }
        return best;
      },
      routeToC(sqId) {
        const sq = (g.aiCtx.squads || []).find((s) => s.id === sqId) || (g.aiCtx.squads || []).find((s) => s.team === g.player.team && s.targetPoint === 2);
        const p = g.player;
        let pts = [];
        if (sq) {
          pts = g.aiCtx.getPathToPoint(p.pos.x, p.pos.z, 2, sq.entryNode) || [];
          return { entry: sq.entryNode, approach: sq.approachKey, points: pts.map((q) => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]) };
        }
        pts = g.aiCtx.getPathToPoint(p.pos.x, p.pos.z, 2) || [];
        return { entry: -1, approach: '', points: pts.map((q) => [Math.round(q.x * 10) / 10, Math.round(q.z * 10) / 10]) };
      },
      info() {
        const p = g.player, ps = g.playerState;
        const eye = { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const vis = [], near = [];
        for (const u of g.units) {
          if (u.team === p.team || !u.alive) continue;
          const dx = u.pos.x - p.pos.x, dz = u.pos.z - p.pos.z;
          const d = Math.hypot(dx, dz);
          if (d > 120) continue;
          const rec = {
            id: u.id, x: Math.round(u.pos.x * 10) / 10, y: Math.round((u.pos.y + (u.crouched ? 0.8 : 1.18)) * 100) / 100, z: Math.round(u.pos.z * 10) / 10,
            footY: Math.round(u.pos.y * 100) / 100, dist: Math.round(d * 10) / 10, hp: Math.round(u.health), alive: u.alive,
            mode: u.ai?.mode, coverIdx: u.ai?.coverIdx ?? -1, crouched: !!u.crouched, suppressT: Math.round((u.ai?.suppressT ?? -4) * 10) / 10,
            avoidCoverIdx: u.ai?.avoidCoverIdx ?? -1, avoidCoverT: Math.round((u.ai?.avoidCoverT ?? 0) * 10) / 10, peekT: Math.round((u.ai?.peekT ?? 0) * 10) / 10,
            visAI: !!u.ai?.visible, boundRole: u.ai?.boundRole ?? 'none', boundEventId: u.ai?.boundEventId ?? -1,
          };
          if (u.ai && u.ai.suppressT > 0 && d < 65) near.push(rec);
          if (d < 60) {
            const chest = { x: u.pos.x, y: u.pos.y + (u.crouched ? 0.8 : 1.18), z: u.pos.z };
            if (!g.world.blockedLOS(eye, chest)) vis.push(rec);
          }
        }
        vis.sort((a, b) => a.dist - b.dist); near.sort((a, b) => a.dist - b.dist);
        const st = g.aiCtx.stats;
        const sqs = (g.aiCtx.squads || []).map((q) => {
          const ms = q.memberIds.map((id) => g.units[id]).filter((u) => u && u.alive);
          return {
            id: q.id, team: q.team, task: q.task, target: q.targetPoint, approach: q.approachKey, kind: q.approachKind, entry: q.entryNode, alive: ms.length,
            x: ms.length ? Math.round((ms.reduce((a, u) => a + u.pos.x, 0) / ms.length) * 10) / 10 : 0,
            z: ms.length ? Math.round((ms.reduce((a, u) => a + u.pos.z, 0) / ms.length) * 10) / 10 : 0,
            hold: q.supportHoldUntil > g.time ? 1 : 0, rush: q.supportRushUntil > g.time ? 1 : 0,
          };
        });
        return {
          t: Math.round(g.time * 100) / 100,
          player: { x: Math.round(p.pos.x * 10) / 10, y: Math.round(p.pos.y * 10) / 10, z: Math.round(p.pos.z * 10) / 10, hp: Math.round(p.health * 10) / 10, alive: p.alive, ammo: ps.ammo.rifle, reloading: ps.reloading, yaw: Math.round(ps.yaw * 100) / 100, crouch: ps.crouch, kills: p.kills },
          visible: vis.slice(0, 4), suppressedNear: near.slice(0, 4),
          stats: { coverEntries: st.coverEntries, coverRepositions: st.coverRepositions, nearMissAlerts: st.nearMissAlerts, blindSuppressions: st.blindSuppressions, suppressShots: st.suppressShots, boundAdvances: st.boundAdvances, boundEvents: st.boundEvents, boundSuccesses: st.boundSuccesses, boundFailures: st.boundFailures, supportCalls: st.supportCalls, supportArrivals: st.supportArrivals, flankRushes: st.flankRushes, combatPins: st.combatPins, combatHolds: st.combatHolds, peeks: st.peeks },
          tickets: g.tickets.map((v) => Math.round(v)), ownerC: g.pointOwner[2], controlC: Math.round(g.control[2] * 100) / 100, contestedC: g.contested[2], squads: sqs,
        };
      },
      render() {
        try { g.updatePlayerCamera(0.033); g.hud.update(0.033); g.engine.renderer.render(g.engine.scene, g.engine.camera); } catch { /* headless */ }
      },
      end() {
        return {
          t: Math.round(g.time * 100) / 100, cCaptures: L.cCaptures, boundLog: g.aiCtx.squadBoundLog || [], supportLog: g.aiCtx.supportCallLog || [],
          combatLog: (g.aiCtx.combatLog || []).filter((e) => e.byPlayer), stats: { ...g.aiCtx.stats },
        };
      },
    };
    window.__live = L;
  }, { seed: SEED });
  const p = await page.evaluate(() => ({ player: window.__live.info().player, dt: 1 / 30 }));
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
  const keyTags = ['capture', 'repeek', 'reposition', 'converge', 'split', 'suppress-burst'];
  const chosen = new Set();
  for (const tag of keyTags) {
    for (let i = 0; i < frames.length && chosen.size < max; i++) if (frames[i].tag === tag) chosen.add(i);
  }
  const remain = max - chosen.size;
  if (remain > 0) {
    const pool = frames.map((_, i) => i).filter((i) => !chosen.has(i));
    for (let k = 0; k < remain && pool.length; k++) chosen.add(pool[Math.floor(k * (pool.length - 1) / Math.max(1, remain - 1))]);
  }
  return [...chosen].sort((a, b) => a - b).map((i) => frames[i]);
}
async function contactSheet(browser, dir, frames, name = 'contact.png', max = 12) {
  if (!frames.length) return;
  const pick = selectContactFrames(frames, max);
  const html = `<html><body style="margin:0;background:#0b1118;color:#dce8ff;font-family:sans-serif"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px">${pick.map((f) => `<div><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, f.file)).toString('base64')}" style="width:100%;display:block"><div style="font-size:12px;padding:2px 4px">t=${f.t}s ${f.tag || ''} ${f.note || ''}</div></div>`).join('')}</div></body></html>`;
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await p.setContent(html, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(dir, name), fullPage: true });
  await p.close();
}
function updateWaypoint(route, p, wi, radius = 4.0) {
  while (wi < route.length - 1 && Math.hypot(route[wi][0] - p.x, route[wi][1] - p.z) < radius) wi++;
  return wi;
}

/** 从真实出生点跟蓝队先锋/中心小队：W+Shift 沿当前合法路线走；有可见敌人（<38m）时短点射（辅助瞄准） */
async function followLoop(page, { seconds = 62, assistAim = true, fireWhenVisible = true, stopAtCapture = false, crouchNear = false, captureFrames = true, tagPrefix = 'follow' } = {}) {
  const frames = [], log = [];
  let route = await page.evaluate(() => window.__live.routeToC(0));
  let wi = 0, lastRouteT = -99, lastShotT = -99, phase = 'move', phaseT = 0;
  let minSqDist = 999, nearSqSamples = 0, totalSamples = 0;
  let separated = false, splitT = null, convergeT = null, captureT = null;
  const start = await page.evaluate(() => window.__live.info());
  const totalChunks = Math.round(seconds / (5 * DT));
  for (let ci = 0; ci < totalChunks; ci++) {
    const info0 = await page.evaluate(() => window.__live.info());
    if (!info0.player.alive) break;
    if (info0.t - lastRouteT > 4 || wi >= route.points.length - 1) {
      route = await page.evaluate(() => window.__live.routeToC(0));
      lastRouteT = info0.t;
      wi = 0;
    }
    const p = info0.player;
    wi = updateWaypoint(route.points, p, wi, 4.2);
    const wp = route.points[Math.min(wi, route.points.length - 1)] || [C.x, C.z];
    const sq0 = info0.squads.find((q) => q.id === 0);
    const sq1 = info0.squads.find((q) => q.id === 1);
    const sq4 = info0.squads.find((q) => q.id === 4);
    if (sq0) {
      const md = Math.hypot(sq0.x - p.x, sq0.z - p.z);
      if (sq0.alive) { minSqDist = Math.min(minSqDist, md); if (md < 24) nearSqSamples++; totalSamples++; }
    }
    // 记录小队实际分离与汇合
    let splitNow = false, convergeNow = false;
    if (sq0 && sq1 && sq4 && sq0.alive && sq1.alive && sq4.alive) {
      const d14 = Math.hypot(sq0.x - sq4.x, sq0.z - sq4.z);
      const d01 = Math.hypot(sq0.x - sq1.x, sq0.z - sq1.z);
      const maxD = Math.max(d14, d01, Math.hypot(sq1.x - sq4.x, sq1.z - sq4.z));
      const distinctApproach = new Set([sq0.approach, sq1.approach, sq4.approach]).size >= 2;
      if (!separated && distinctApproach && maxD >= 28) { separated = true; splitT = info0.t; splitNow = true; }
      const near0 = Math.hypot(sq0.x - C.x, sq0.z - C.z) <= 26;
      const near1 = Math.hypot(sq1.x - C.x, sq1.z - C.z) <= 26;
      const near4 = Math.hypot(sq4.x - C.x, sq4.z - C.z) <= 26;
      if (separated && convergeT == null && ((near0 && near4) || (near0 && near1) || (near4 && near1) || info0.ownerC !== null)) { convergeT = info0.t; convergeNow = true; }
    }
    if (info0.ownerC !== null && captureT == null) captureT = info0.t;
    const captureNow = captureT === info0.t;
    const vis = info0.visible;
    const nearSquad = sq0 && sq0.alive && Math.hypot(sq0.x - p.x, sq0.z - p.z) < 28;
    let keys = ['KeyW', 'ShiftLeft'], fire = false, aim = null, look = null;
    if (fireWhenVisible && assistAim && vis.length && vis[0].dist < 42 && (nearSquad || vis[0].dist < 24)) {
      fire = true;
      keys = [];
      aim = [vis[0].x, vis[0].y, vis[0].z];
      phase = 'fire';
    } else {
      // 沿路线前进；无需开枪时视线看路点（脚本鼠标跟随路点，不是瞄准敌人）
      const dx = wp[0] - p.x, dz = wp[1] - p.z;
      look = [Math.atan2(-dx, -dz), -0.02];
    }
    if (crouchNear && nearSquad && vis.length > 0) { /* keep moving; hud shows body posture */ }
    const opts = { steps: 5, keys, fire, aim, look, ads: false };
    const cur = await page.evaluate((o) => window.__live.step(o), opts);
    log.push({
      t: cur.t, x: cur.player.x, z: cur.player.z, hp: cur.player.hp, alive: cur.player.alive, wi, wp, fire, visible: cur.visible.length, near: cur.suppressedNear.length,
      sq0: sq0 ? { x: sq0.x, z: sq0.z, approach: sq0.approach, alive: sq0.alive, hold: sq0.hold, rush: sq0.rush } : null,
      sq1: sq1 ? { x: sq1.x, z: sq1.z, approach: sq1.approach, alive: sq1.alive } : null,
      sq4: sq4 ? { x: sq4.x, z: sq4.z, approach: sq4.approach, alive: sq4.alive } : null,
      ownerC: cur.ownerC, controlC: cur.controlC, tickets: cur.tickets,
      stats: cur.stats,
      note: fire ? '遇敌短点射（脚本输入+辅助瞄准）' : 'W+Shift 沿路线跟队',
    });
    const needShot = ci % 12 === 0 || (fire && cur.t - lastShotT > 2.2) || splitNow || convergeNow || captureNow;
    if (needShot && frames.length < 44) {
      if (fire && cur.t - lastShotT < 2.2 && ci % 12 !== 0 && !splitNow && !convergeNow && !captureNow) { /* skip duplicate fire */ }
      else {
        lastShotT = cur.t;
        const tag = captureNow ? 'capture' : (convergeNow ? 'converge' : (fire ? 'fire' : (splitNow ? 'split' : 'follow')));
        await shot(page, frames, OUT, tag, log[log.length - 1]);
      }
    }
    if (stopAtCapture && captureT != null && cur.t - captureT > 7) break;
  }
  const end = await page.evaluate(() => window.__live.info());
  return { start, end, frames, log, metrics: { minSqDist: Math.round(minSqDist * 10) / 10, nearSqSamples, totalSamples, separated, splitT, convergeT, captureT } };
}

/* ===================== 场景 follow ===================== */
if (SCENARIO === 'follow') {
  const { srv, browser, page, errors } = await openLive(false);
  const r = await followLoop(page, { seconds: 62, assistAim: true, fireWhenVisible: true, stopAtCapture: true, tagPrefix: 'follow' });
  const endData = await page.evaluate(() => window.__live.end());
  const result = {
    scenario: 'follow', label: '正常出生（西基地）W+Shift 跟蓝队先锋/中心小队到 C 合击；HUD 第一人称、非无敌、非真人；脚本输入 + 遇到可见敌人时辅助瞄准短点射',
    seed: SEED, swap: false, nonGod: true, normalSpawn: true, aimAssist: true,
    startPlayer: r.start.player, endPlayer: r.end.player, metrics: r.metrics, errors,
    cCaptures: endData.cCaptures, endStats: endData.stats,
    boundEvents: (endData.boundLog || []).map((e) => ({ id: e.id, t: e.startT, end: e.endT, team: e.team, sq: e.squadId, result: e.result, trigger: e.trigger, suppressShots: e.suppressShots, takeoverShots: e.takeoverShots, moverMoved: e.moverMoved, reason: e.reason })),
    supportEvents: (endData.supportLog || []).map((e) => ({ kind: e.kind, t: e.t, team: e.team, sq: e.squadId, reason: e.reason, nearestSupportDist: e.nearestSupportDist, visibleEnemies: e.visibleEnemies })),
    frames: r.frames.length,
    frameFiles: r.frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, hp: f.hp, note: f.note })),
    log: r.log.map((x) => ({ t: x.t, x: x.x, z: x.z, hp: x.hp, alive: x.alive, fire: x.fire, visible: x.visible, ownerC: x.ownerC, controlC: x.controlC, sq0: x.sq0, sq1: x.sq1, sq4: x.sq4, stats: x.stats })),
  };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, r.frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'follow', frames: r.frames.length, endPlayer: r.end.player, metrics: r.metrics, cCaptures: endData.cCaptures, bound: result.boundEvents.length, errors }, null, 2));
  await browser.close(); srv.srv.close();
}

/* ===================== 场景 suppress：玩家压住掩体敌兵 → 换位再探 ===================== */
if (SCENARIO === 'suppress') {
  const { srv, browser, page, errors } = await openLive(false);
  const frames = [], log = [];
  let route = await page.evaluate(() => window.__live.routeToC(0));
  let wi = 0, lastRouteT = -99, lastShotT = -99;
  let suppressedTargetId = -1, oldCoverIdx = -9, oldPos = null, suppressStartT = null, leftCoverT = null, newCoverIdx = -9, newPeekT = null, repositioned = false, rePeeked = false;
  let firstPlayerSupT = null, playerSupCount = 0, sawNotInSight = false, targetDead = false;
  let coverAtSup = -9, movedAtSup = 0, lockCoverIdx = -9;
  const coverSeqAfterSup = [];
  const attemptTargets = [];
  const attemptTrace = [];
  let attempts = 0, success = false;
  const start = await page.evaluate(() => window.__live.info());
  const startStats = start.stats;
  const totalChunks = Math.round(64 / (5 * DT));
  let phase = 'follow';
  let targetId = -1, suppressShotCount = 0, phaseStartT = 0;
  for (let ci = 0; ci < totalChunks; ci++) {
    const info0 = await page.evaluate(() => window.__live.info());
    const p = info0.player;
    if (!p.alive) break;
    if (info0.t - lastRouteT > 4) { route = await page.evaluate(() => window.__live.routeToC(0)); lastRouteT = info0.t; wi = 0; }
    wi = updateWaypoint(route.points, { x: p.x, z: p.z }, wi, 4.2);
    const wp = route.points[Math.min(wi, route.points.length - 1)] || [C.x, C.z];
    let keys = ['KeyW', 'ShiftLeft'], fire = false, aim = null, look = null, crouch = false;
    let note = '跟队接近接触线';
    let rawT = null;
    let justRep = false, justPeek = false;
    if (phase === 'suppress' || phase === 'observe') {
      rawT = await page.evaluate(({ id, oldCi, oldX, oldZ }) => {
        const g = window.__wobble.game; const u = g.units[id];
        const sups = (g.aiCtx.combatLog || []).filter((e) => e.byPlayer && e.kind === 'suppress' && e.targetId === id);
        if (!u || !u.alive || !u.ai) return { alive: false, plSupCount: sups.length, plSupFirstT: sups[0]?.t ?? null, plSupLastT: sups[sups.length - 1]?.t ?? null };
        const eye = { x: g.player.pos.x, y: g.player.pos.y + 1.62, z: g.player.pos.z };
        const chest = { x: u.pos.x, y: u.pos.y + (u.crouched ? 0.8 : 1.18), z: u.pos.z };
        return {
          alive: u.alive, mode: u.ai.mode, coverIdx: u.ai.coverIdx, avoidCoverIdx: u.ai.avoidCoverIdx, avoidCoverT: Math.round(u.ai.avoidCoverT * 100) / 100,
          peekT: Math.round(u.ai.peekT * 100) / 100, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, suppressT: Math.round(u.ai.suppressT * 100) / 100,
          hp: Math.round(u.health), crouched: !!u.crouched, moved: Math.round(Math.hypot(u.pos.x - oldX, u.pos.z - oldZ) * 10) / 10,
          inSight: !g.world.blockedLOS(eye, chest), lastShotT: Math.round((u.ai.lastShotTime ?? -99) * 10) / 10,
          leftOld: u.ai.coverIdx !== oldCi, plSupCount: sups.length, plSupFirstT: sups[0]?.t ?? null, plSupLastT: sups[sups.length - 1]?.t ?? null,
        };
      }, { id: targetId, oldCi: oldCoverIdx, oldX: oldPos?.x ?? 0, oldZ: oldPos?.z ?? 0 });
      if (rawT && rawT.plSupCount !== undefined) {
        playerSupCount = rawT.plSupCount;
        if (rawT.plSupFirstT !== null && firstPlayerSupT === null) {
          firstPlayerSupT = rawT.plSupFirstT;
          coverAtSup = rawT.coverIdx; movedAtSup = rawT.moved;
        }
        if (!rawT.alive) targetDead = true;
        attemptTrace.push({ t: Math.round(info0.t * 100) / 100, ...rawT });
        if (rawT.alive && firstPlayerSupT !== null && coverAtSup >= 0) {
          const cLast = coverSeqAfterSup[coverSeqAfterSup.length - 1];
          if (cLast === undefined || cLast.cover !== rawT.coverIdx) coverSeqAfterSup.push({ t: Math.round(info0.t * 100) / 100, cover: rawT.coverIdx, mode: rawT.mode, hp: rawT.hp });
          if (!repositioned && (rawT.coverIdx !== coverAtSup || rawT.mode !== 'cover')) {
            repositioned = true; leftCoverT = info0.t;
          }
          if (repositioned) {
            if (rawT.coverIdx >= 0) newCoverIdx = rawT.coverIdx;
            if (!rawT.inSight) sawNotInSight = true;
            if (sawNotInSight && rawT.mode === 'cover' && rawT.inSight && rawT.coverIdx >= 0) {
              rePeeked = true; newPeekT = info0.t; newCoverIdx = rawT.coverIdx; success = true;
            }
            if (rawT.peekT > 0.01) { rePeeked = true; newPeekT = info0.t; newCoverIdx = rawT.coverIdx; success = true; }
            if (rawT.lastShotT >= (leftCoverT ?? 99)) { rePeeked = true; newPeekT = info0.t; success = true; }
          }
        }
      }
    }
    justRep = repositioned && leftCoverT === info0.t;
    justPeek = rePeeked && newPeekT === info0.t;
    if (phase === 'follow') {
      const distC = Math.hypot(p.x - C.x, p.z - C.z);
      // 接近前线：不放肆冲进 C 圈；在接触线后方蹲伏观察，优先锁定“掩体后（mode=cover）”的敌兵
      if (distC < 40 || info0.visible.some((v) => v.dist < 36)) {
        const coverCands = info0.visible.filter((v) => v.alive && v.hp > 60 && v.dist > 8 && v.dist < 46 && v.mode === 'cover' && v.coverIdx >= 0 && v.suppressT < 0.1);
        const cands = coverCands;
        if (cands.length) {
          const tgt = cands.sort((a, b) => a.dist - b.dist)[0];
          targetId = tgt.id; suppressedTargetId = tgt.id; attemptTargets.push(tgt.id); oldCoverIdx = tgt.coverIdx; oldPos = { x: tgt.x, z: tgt.z };
          suppressStartT = info0.t; phase = 'suppress'; phaseStartT = info0.t; suppressShotCount = 0; attempts++;
          firstPlayerSupT = null; playerSupCount = 0; repositioned = false; rePeeked = false; leftCoverT = null; newPeekT = null; newCoverIdx = -9; sawNotInSight = false; targetDead = false; attemptTrace.length = 0; coverAtSup = -9; movedAtSup = 0; coverSeqAfterSup.length = 0; lockCoverIdx = oldCoverIdx;
          note = `锁定掩体目标 #${targetId}（旧掩体 ${oldCoverIdx}，HP${tgt.hp}，未受压制）`;
          keys = []; crouch = true;
        } else {
          keys = []; crouch = true;
          const yawC = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + Math.sin(info0.t * 1.1) * 0.16;
          look = [yawC, -0.02];
          note = '接触线后方蹲伏观察（不冲圈，等掩体目标出现）';
        }
      }
    }
    if (phase === 'suppress') {
      const tgt = info0.visible.find((v) => v.id === targetId);
      const target = tgt || null;
      const tNow = info0.t;
      crouch = true;
      // ADS 精确近失弹点射：朝胸侧 1.25m 单发点射（不直接命中，触发近失弹压制）
      const burstPhase = ((tNow - phaseStartT) % 0.8) < 0.18;
      if (tNow - phaseStartT < 2.4) {
        if (target) {
          const aimData = await page.evaluate((id) => window.__live.chooseAim(id), targetId);
          if (aimData) {
            aim = aimData.aim;
            keys = [];
            fire = burstPhase;
            if (fire) suppressShotCount++;
            note = `ADS 近失弹压制掩体后 #${targetId}（射线避开掩体，偏移 side=${aimData.side}, up=${aimData.up}, 距胸心 ${aimData.missD}m）`;
          } else {
            keys = []; fire = false;
            note = '掩体遮挡近失弹射线，暂不开火';
          }
        } else {
          keys = []; fire = false;
          note = '目标暂时被掩体遮挡，保持压制姿态';
        }
      } else if (phase === 'suppress') {
        phase = 'observe'; phaseStartT = tNow;
        note = '停火观察：看目标是否离开旧掩体/换位再探';
      }
    } else if (phase === 'observe') {
      const tNow = info0.t;
      // 不瞄准敌人、不移动，只看目标附近区域（自动转向观察但不开火）
      const target = info0.visible.find((v) => v.id === targetId) || null;
      const lookAt = target ? [target.x, target.z] : (rawT && rawT.x ? [rawT.x, rawT.z] : (oldPos || [C.x, C.z]));
      const yaw = Math.atan2(-(lookAt[0] - p.x), -(lookAt[1] - p.z));
      look = [yaw, -0.02];
      keys = []; fire = false; crouch = true;
      if (rawT && rawT.alive) {
        if (rePeeked) note = `被压制后离位，t=${newPeekT}s 在掩体 ${newCoverIdx} 重新探头/暴露`;
        else if (repositioned) note = `玩家压制后已离开掩体 ${coverAtSup}（t=${leftCoverT}s）`;
        else if (firstPlayerSupT !== null) note = `已触发玩家近失弹压制 ${playerSupCount} 次，观察其是否换位`;
        else note = '停火观察目标';
      } else if (rawT && !rawT.alive) note = '目标已阵亡';
      if (tNow - phaseStartT > 8.0 || targetDead) { if (!success) { phase = 'follow'; note = '观察窗口结束，继续蹲伏观察'; } }
    }
    const cur = await page.evaluate((o) => window.__live.step(o), { steps: 5, keys, fire, aim, look, ads: phase === 'suppress' && fire, crouch });
    log.push({
      t: cur.t, x: cur.player.x, z: cur.player.z, hp: cur.player.hp, alive: cur.player.alive, fire, visible: cur.visible.length, near: cur.suppressedNear.length,
      phase, targetId, note, ownerC: cur.ownerC, stats: cur.stats, tickets: cur.tickets,
      target: cur.visible.find((v) => v.id === targetId) || null,
    });
    if (ci % 10 === 0 || (fire && cur.t - lastShotT > 1.2) || justRep || justPeek) {
      if (fire && cur.t - lastShotT < 1.2 && ci % 10 !== 0 && !justRep && !justPeek) { /* skip */ }
      else {
        lastShotT = cur.t;
        const tag = justPeek ? 'repeek' : (justRep ? 'reposition' : (fire ? 'suppress-burst' : (phase === 'observe' ? 'observe' : 'follow')));
        await shot(page, frames, OUT, tag, log[log.length - 1]);
        if (justPeek && frames.filter((f) => f.tag === 'repeek').length >= 2) break;
      }
    }
    if (success && cur.t >= (newPeekT || 0) + 0.2) break;
  }
  const end = await page.evaluate(() => window.__live.info());
  const endData = await page.evaluate(() => window.__live.end());
  const playerSuppressLogs = (endData.combatLog || []).filter((e) => e.kind === 'suppress' && e.byPlayer && attemptTargets.includes(e.targetId));
  const result = {
    scenario: 'suppress', label: '正常出生跟队到接触线后，玩家对掩体后敌兵做近失弹短点射压制（脚本输入 + 辅助瞄准，非无敌非真人）；不直接改伤害/血量，观察其离开旧掩体换位再探',
    seed: SEED, swap: false, nonGod: true, normalSpawn: true, aimAssist: true,
    startPlayer: start.player, endPlayer: end.player, attempts, targetId, lockCoverIdx, coverAtSup, oldCoverIdx, oldPos, suppressStartT, firstPlayerSupT, leftCoverT, newCoverIdx, newPeekT, repositioned, rePeeked, success, coverSeqAfterSup,
    suppressShotCount, startStats, endStats: end.stats, playerCombatLog: (endData.combatLog || []).filter((e) => e.byPlayer && e.t >= (suppressStartT ?? 0) - 0.5), playerSuppressLogs, attemptTrace, errors,
    frames: frames.length,
    frameFiles: frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, hp: f.hp, note: f.note })),
    log: log.map((x) => ({ t: x.t, x: x.x, z: x.z, hp: x.hp, alive: x.alive, phase: x.phase, fire: x.fire, targetId: x.targetId, target: x.target, note: x.note, stats: x.stats })),
  };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'suppress', frames: frames.length, success, attempts, targetId, oldCoverIdx, newCoverIdx, repositioned, rePeeked, leftCoverT, newPeekT, endPlayer: end.player, errors }, null, 2));
  await browser.close(); srv.srv.close();
}

/* ===================== 场景 manual：不自动瞄准的玩家视角 ===================== */
if (SCENARIO === 'manual') {
  const { srv, browser, page, errors } = await openLive(false);
  const frames = [], log = [];
  let route = await page.evaluate(() => window.__live.routeToC(0));
  let wi = 0, lastRouteT = -99, lastShotT = -99;
  const start = await page.evaluate(() => window.__live.info());
  const totalChunks = Math.round(42 / (5 * DT));
  for (let ci = 0; ci < totalChunks; ci++) {
    const info0 = await page.evaluate(() => window.__live.info());
    const p = info0.player;
    if (!p.alive) break;
    if (info0.t - lastRouteT > 4) { route = await page.evaluate(() => window.__live.routeToC(0)); lastRouteT = info0.t; wi = 0; }
    wi = updateWaypoint(route.points, { x: p.x, z: p.z }, wi, 4.2);
    const wp = route.points[Math.min(wi, route.points.length - 1)] || [C.x, C.z];
    // 只用手动式视线：朝路点 + 轻微自然摆动；不读取敌人坐标，不自动瞄准
    const yaw = Math.atan2(-(wp[0] - p.x), -(wp[1] - p.z)) + Math.sin(info0.t * 0.8) * 0.045;
    const pitch = -0.02 + Math.sin(info0.t * 1.3) * 0.015;
    // 盲式点射节奏：进入中段后按固定节奏开火，不朝任何敌人坐标修正
    const fire = info0.t > 16 && info0.t < 36 && (info0.t % 1.6 < 0.5);
    const keys = fire ? [] : ['KeyW', 'ShiftLeft'];
    const cur = await page.evaluate((o) => window.__live.step(o), { steps: 5, keys, fire, look: [yaw, pitch], ads: false });
    log.push({ t: cur.t, x: cur.player.x, z: cur.player.z, hp: cur.player.hp, alive: cur.player.alive, wi, wp, fire, visible: cur.visible.length, near: cur.suppressedNear.length, ownerC: cur.ownerC, stats: cur.stats, note: fire ? '固定节奏点射（视线只朝路点+自然摆动，未读取/瞄准敌人坐标）' : 'W+Shift 跟队前进（不自动瞄准）' });
    if (ci % 12 === 0 || (fire && cur.t - lastShotT > 2.0)) {
      lastShotT = cur.t;
      await shot(page, frames, OUT, fire ? 'manual-fire' : 'manual-follow', log[log.length - 1]);
    }
  }
  const end = await page.evaluate(() => window.__live.info());
  const result = {
    scenario: 'manual', label: '不自动瞄准的玩家视角：正常出生，W+Shift 沿路线，脚本仅以鼠标式自然摆动看向路点/固定方向，固定节奏点射；不读取或追随敌人坐标',
    seed: SEED, swap: false, nonGod: true, normalSpawn: true, aimAssist: false,
    startPlayer: start.player, endPlayer: end.player, frames: frames.length,
    frameFiles: frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, hp: f.hp, note: f.note })),
    log: log.map((x) => ({ t: x.t, x: x.x, z: x.z, hp: x.hp, alive: x.alive, fire: x.fire, visible: x.visible, note: x.note, stats: x.stats })), errors,
  };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'manual', frames: frames.length, endPlayer: end.player, aimAssist: false, errors }, null, 2));
  await browser.close(); srv.srv.close();
}