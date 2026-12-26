// WOBBLE-004 实机脚本取证（玩家视角、HUD、非无敌；脚本输入 + 自动瞄准，不是真人手打）。
// 场景：front=正面点射压制/停火观察再探；flank=跟蓝队低路侧翼；defend=东岸防守；observe=观察一组 AI 掩护另一组移动。
// 用法：node tests/wo004-live.mjs --scenario front
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const SCENARIO = args.scenario || 'front';
const OUT = path.resolve(ROOT, args.out || `shots/ridge-004/live/${SCENARIO}`);
const SEED = 20261222;
fs.mkdirSync(OUT, { recursive: true });
const DT = 1 / 30;
const C = { x: -24, z: -8 };

async function openLive(swap) {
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
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1${swap ? '&swap=1' : ''}`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; g.sfx.click = () => {}; g.sfx.hit = () => {}; }
    g.startGame(); g.debugGod(false); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    try { g.playerState.view = 'fps'; } catch { /* noop */ }
    const inp = g.engine.input;
    const DT = 1 / 30;
    const L = {
      prevFire: false, sceneCleared: true,
      advance(seconds) { const n = Math.round(seconds / DT); for (let i = 0; i < n; i++) g.updateSim(DT, g.time); },
      teleport(x, z, yaw) { w.teleport(x, z, yaw); g.player.vel.set(0, 0, 0); },
      step(opts) {
        const { steps = 5, keys = [], fire = false, aim = null, look = null, ads = false } = opts || {};
        inp.down.clear(); for (const k of keys) inp.down.add(k);
        inp.adsDown = !!ads;
        for (let s = 0; s < steps; s++) {
          const p = g.player;
          if (aim) {
            const eyeY = p.pos.y + 1.62;
            const dx = aim[0] - p.pos.x, dz = aim[2] - p.pos.z, dy = aim[1] - eyeY;
            g.debugSetLook(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
          } else if (look) g.debugSetLook(look[0], look[1]);
          inp.fireDown = !!fire;
          inp.firePressed = !!fire && !L.prevFire;
          L.prevFire = !!fire;
          g.handlePlayerInput(DT, DT);
          g.updateSim(DT, g.time);
          inp.endFrame();
        }
        return L.info();
      },
      info() {
        const p = g.player, ps = g.playerState;
        const eye = { x: p.pos.x, y: p.pos.y + 1.62, z: p.pos.z };
        const vis = [], near = [];
        for (const u of g.units) {
          if (u.team === p.team || !u.alive) continue;
          const dx = u.pos.x - p.pos.x, dz = u.pos.z - p.pos.z;
          const dist = Math.hypot(dx, dz);
          if (dist > 130) continue;
          const rec = { id: u.id, x: Math.round(u.pos.x * 10) / 10, y: Math.round((u.pos.y + (u.crouched ? 0.8 : 1.18)) * 100) / 100, z: Math.round(u.pos.z * 10) / 10, dist: Math.round(dist * 10) / 10, hp: Math.round(u.health), mode: u.ai?.mode, suppressT: Math.round((u.ai?.suppressT ?? -4) * 10) / 10, visAI: !!u.ai?.visible };
          if (u.ai && u.ai.suppressT > 0 && dist < 65) near.push(rec);
          if (dist < 65) {
            const chest = { x: u.pos.x, y: u.pos.y + (u.crouched ? 0.8 : 1.18), z: u.pos.z };
            if (!g.world.blockedLOS(eye, chest)) vis.push(rec);
          }
        }
        vis.sort((a, b) => a.dist - b.dist); near.sort((a, b) => a.dist - b.dist);
        const st = g.aiCtx.stats;
        return {
          t: Math.round(g.time * 100) / 100,
          player: { x: Math.round(p.pos.x * 10) / 10, y: Math.round(p.pos.y * 10) / 10, z: Math.round(p.pos.z * 10) / 10, hp: Math.round(p.health * 10) / 10, alive: p.alive, ammo: ps.ammo.rifle, reloading: ps.reloading, yaw: Math.round(ps.yaw * 100) / 100, crouch: ps.crouch, kills: p.kills },
          visible: vis.slice(0, 4), suppressedNear: near.slice(0, 4),
          stats: { coverEntries: st.coverEntries, coverRepositions: st.coverRepositions, nearMissAlerts: st.nearMissAlerts, blindSuppressions: st.blindSuppressions, suppressShots: st.suppressShots, boundAdvances: st.boundAdvances, combatPins: st.combatPins, combatHolds: st.combatHolds, peeks: st.peeks },
          tickets: g.tickets.map((v) => Math.round(v)), controlC: Math.round(g.control[2] * 100) / 100,
        };
      },
      squadInfo(sqId) {
        const sq = (g.aiCtx.squads || []).find((s) => s.id === sqId);
        if (!sq) return null;
        return { id: sq.id, team: sq.team, task: sq.task, target: sq.targetPoint, entry: sq.entryNode, approach: sq.approachKey, rv: sq.routeVersion, cx: Math.round(sq.anchorX), cz: Math.round(sq.anchorZ), members: sq.memberIds.map((id) => { const u = g.units[id]; return u && u.alive ? { id, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, role: u.ai?.role, mode: u.ai?.mode, vis: !!u.ai?.visible, peek: u.ai && u.ai.peekT > 0, boundT: Math.round((u.ai?.boundT ?? 0) * 100) / 100, boundCd: Math.round((u.ai?.boundCd ?? 0) * 10) / 10, hp: Math.round(u.health), suppressT: Math.round((u.ai?.suppressT ?? -4) * 10) / 10 } : { id, dead: true }; }) };
      },
      render() {
        const orig = Math.random; Math.random = () => 0.5; // 截图/相机抖动的随机数不污染已固定种子的模拟序列
        try { g.updatePlayerCamera(0.033); g.hud.update(0.033); g.engine.renderer.render(g.engine.scene, g.engine.camera); } finally { Math.random = orig; }
      },
      routeOf(sqId) { const sq = (g.aiCtx.squads || []).find((s) => s.id === sqId); return sq ? sq.route.map((p) => [p.x, p.z]) : []; },
    };
    window.__live = L;
  });
  return { srv, browser, page, errors };
}

async function shot(page, frames, dir, tag, log) {
  await page.evaluate(() => window.__live.render());
  const file = `frame-${String(frames.length).padStart(3, '0')}-${(log.t ?? 0).toFixed(1)}s-${tag}.jpg`;
  await page.screenshot({ path: path.join(dir, file), type: 'jpeg', quality: 72 });
  frames.push({ file, ...log });
}
async function contactSheet(browser, dir, frames, name = 'contact.png', max = 12) {
  if (!frames.length) return;
  const step = Math.max(1, Math.ceil(frames.length / max));
  const pick = frames.filter((_, i) => i % step === 0).slice(0, max);
  const html = `<html><body style="margin:0;background:#0b1118;color:#dce8ff;font-family:sans-serif"><div style="display:grid;grid-template-columns:repeat(4,1fr);gap:4px;padding:6px">${pick.map((f) => `<div><img src="data:image/jpeg;base64,${fs.readFileSync(path.join(dir, f.file)).toString('base64')}" style="width:100%;display:block"><div style="font-size:12px;padding:2px 4px">t=${f.t}s ${f.tag || ''} ${f.note || ''}</div></div>`).join('')}</div></body></html>`;
  const p = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await p.setContent(html, { waitUntil: 'load' });
  await p.waitForTimeout(400);
  await p.screenshot({ path: path.join(dir, name), fullPage: true });
  await p.close();
}

// ============ 场景 1：正面点射压制 + 停火观察再探 ============
if (SCENARIO === 'front') {
  const { srv, browser, page, errors } = await openLive(false);
  await page.evaluate(() => window.__live.advance(21));
  await page.evaluate(() => { window.__live.teleport(-37.2, -5.9, 0); window.__wobble.game.playerState.crouch = true; });
  const frames = [], log = [];
  let lastSeen = null, phase = 'fire', phaseT = 0;
  let fireSamples = 0, observeSamples = 0, reappearAfterObserve = 0, suppressedHidden = 0, wasObserveWithNoVis = false;
  const startStats = await page.evaluate(() => window.__live.info().stats);
  let lastShot = null, shotCountApprox = 0;
  const totalChunks = Math.round(18 / (5 * DT));
  for (let ci = 0; ci < totalChunks; ci++) {
    const info0 = await page.evaluate(() => window.__live.info());
    if (!info0.player.alive) break;
    const vis = info0.visible;
    if (vis.length) { lastSeen = { ...vis[0], t: info0.t }; }
    if (phase === 'fire') {
      phaseT += 5 * DT; fireSamples++;
      let aim = null;
      if (vis.length) aim = [vis[0].x, vis[0].y, vis[0].z];
      else if (lastSeen && info0.t - lastSeen.t < 2.2) aim = [lastSeen.x, lastSeen.y, lastSeen.z];
      const fire = !!aim;
      // 玩家主动点射：短点射 0.55s 后进入观察
      const info = await page.evaluate(({ aim, fire, steps }) => window.__live.step({ steps, keys: [], fire, aim, ads: false }), { aim, fire, steps: 5 });
      if (fire) { shotCountApprox++; lastShot = info.t; }
      if (info.suppressedNear.length && !info.visible.length) suppressedHidden++;
      log.push({ ...info, phase, tag: fire ? 'player-burst' : 'hold', note: fire ? '玩家主动短点射压制' : '等待/转向' });
      if (phaseT >= 0.55) { phase = 'observe'; phaseT = 0; wasObserveWithNoVis = !info.visible.length; }
      if (ci % 3 === 0) await shot(page, frames, OUT, fire ? 'burst' : 'ready', log[log.length - 1]);
    } else {
      phaseT += 5 * DT; observeSamples++;
      // 停火观察：松开扳机，缓慢左右摆头看窗口/掩体边缘；若敌人再探头，记录 reappear 但不立刻开火直到观察结束
      const pan = Math.sin(info0.t * 1.8) * 0.24;
      const p = info0.player;
      const yawToC = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + pan;
      const info = await page.evaluate(({ look, steps }) => window.__live.step({ steps, keys: [], fire: false, look, ads: false }), { look: [yawToC, -0.02], steps: 5 });
      if (wasObserveWithNoVis && info.visible.length) { reappearAfterObserve++; wasObserveWithNoVis = false; }
      log.push({ ...info, phase, tag: 'observe', note: '松扳机停火观察/敌人再探头' });
      if (ci % 3 === 0) await shot(page, frames, OUT, 'observe', log[log.length - 1]);
      if (phaseT >= 1.7) { phase = 'fire'; phaseT = 0; }
    }
  }
  const end = await page.evaluate(() => window.__live.info());
  const result = { scenario: 'front', label: '脚本操作实机片段（非真人、非无敌；HUD 玩家视角，定点开场为复现正面交火）', seed: SEED, swap: false, nonGod: true, frames: frames.length, fireSamples, observeSamples, reappearAfterObserve, suppressedHiddenSamples: suppressedHidden, startStats, endStats: end.stats, endPlayer: end.player, errors, log: log.map((x) => ({ t: x.t, phase: x.phase, tag: x.tag, hp: x.player.hp, ammo: x.player.ammo, visible: x.visible.length, suppressedNear: x.suppressedNear.length, stats: x.stats, tickets: x.tickets })), frameFiles: frames.map((f) => ({ file: f.file, t: f.t, phase: f.phase, tag: f.tag, hp: f.player.hp, visible: f.visible.length, note: f.note })) };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'front', frames: frames.length, endPlayer: result.endPlayer, endStats: result.endStats, nearMissDelta: end.stats.nearMissAlerts - startStats.nearMissAlerts, suppressedHidden, reappear: reappearAfterObserve, errors }, null, 2));
  await browser.close(); srv.srv.close();
}

// ============ 场景 2：跟蓝队低路侧翼（真实从基地起步，不传送） ============
if (SCENARIO === 'flank') {
  const { srv, browser, page, errors } = await openLive(false);
  await page.evaluate(() => window.__live.advance(2.2));
  const route = await page.evaluate(() => window.__live.routeOf(4));
  const frames = [], log = [];
  let wi = 0, lastShotT = -99, stuckSince = 0, lastPos = null, phase = 'move', phaseT = 0;
  let minSquadDist = 999, nearSquadSamples = 0, totalSamples = 0, lastSquadId = 4;
  let wp = route[0] || [C.x, C.z];
  // 侧翼路标（用于验证经过低沟地标）
  const marks = { low_entry: [-57, -9], low_floor: [-47, 6], low_gutter: [-38, 11], low_bend: [-28, 13], low_ascent: [-17.2, 7], bridge_side: [-16.2, 2.2] };
  const hitMarks = {};
  const totalChunks = Math.round(56 / (5 * DT));
  for (let ci = 0; ci < totalChunks; ci++) {
    const info = await page.evaluate(() => window.__live.info());
    if (!info.player.alive) break;
    for (const [name, [mx, mz]] of Object.entries(marks)) if (!hitMarks[name] && Math.hypot(info.player.x - mx, info.player.z - mz) < 6) hitMarks[name] = info.t;
    const sq = await page.evaluate(() => window.__live.squadInfo(4));
    if (sq) {
      const alive = sq.members.filter((m) => !m.dead);
      const md = Math.min(...alive.map((m) => Math.hypot(m.x - info.player.x, m.z - info.player.z)));
      if (md < minSquadDist) minSquadDist = Math.round(md * 10) / 10;
      if (md < 22) nearSquadSamples++;
      totalSamples++;
    }
    // 前进路点
    while (wi < route.length && Math.hypot(route[wi][0] - info.player.x, route[wi][1] - info.player.z) < 4.2) wi++;
    if (lastPos && Math.hypot(info.player.x - lastPos[0], info.player.z - lastPos[1]) < 0.6) stuckSince += 5 * DT; else stuckSince = 0;
    lastPos = [info.player.x, info.player.z];
    if (stuckSince > 4.5 && wi < route.length - 1) { wi++; stuckSince = 0; }
    wp = route[Math.min(wi, route.length - 1)] || [C.x, C.z];
    const vis = info.visible;
    // 遇敌：停步短点射 0.4s，再继续跟队；没有可见敌人就 W+Shift 跟路点
    let fire = false, keys = ['KeyW', 'ShiftLeft'], aim = null;
    if (vis.length && vis[0].dist < 42) {
      fire = true; keys = []; aim = [vis[0].x, vis[0].y, vis[0].z];
    } else if (phase === 'fire') { phase = 'move'; }
    if (fire) phase = 'fire';
    const look = fire ? null : [Math.atan2(-(wp[0] - info.player.x), -(wp[1] - info.player.z)), 0];
    const cur = await page.evaluate(({ keys, fire, aim, look, steps }) => window.__live.step({ steps, keys, fire, aim, look, ads: false }), { keys, fire, aim, look, steps: 5 });
    log.push({ t: cur.t, x: cur.player.x, z: cur.player.z, hp: cur.player.hp, wp, wi, fire, visible: cur.visible.length, sq4Dist: sq ? Math.round(Math.min(...sq.members.filter((m) => !m.dead).map((m) => Math.hypot(m.x - cur.player.x, m.z - cur.player.z))) * 10) / 10 : null, approach: sq?.approach, note: fire ? '遇敌短点射' : 'W+Shift 跟低路侧翼' });
    if (ci % 15 === 0 || (fire && cur.t - lastShotT > 1.5)) {
      lastShotT = cur.t;
      await shot(page, frames, OUT, fire ? 'fire' : 'flank', log[log.length - 1]);
    }
    if (wi >= route.length - 1 || cur.t > 54) break;
  }
  const end = await page.evaluate(() => window.__live.info());
  const sqEnd = await page.evaluate(() => window.__live.squadInfo(4));
  const result = { scenario: 'flank', label: '脚本操作实机片段（非真人、非无敌；真实基地出生 + W/Shift 输入跟蓝队低路，非传送跑图）', seed: SEED, swap: false, nonGod: true, frames: frames.length, reachedWaypoint: wi, routeNodes: route.length, hitMarks, minSquad4Dist: minSquadDist, nearSquadSamples, totalSamples, endPlayer: end.player, endSquad4: sqEnd, errors,
    log: log.map((x) => ({ t: x.t, x: x.x, z: x.z, hp: x.hp, wi: x.wi, fire: x.fire, visible: x.visible, sq4Dist: x.sq4Dist, approach: x.approach })), frameFiles: frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, x: f.x, z: f.z, hp: f.hp, note: f.note })) };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'flank', frames: frames.length, reachedWaypoint: wi, routeNodes: route.length, hitMarks, minSquadDist, nearSquadSamples, totalSamples, endPlayer: end.player, errors }, null, 2));
  await browser.close(); srv.srv.close();
}

// ============ 场景 3：东岸防守（swap=1，从对面守 C 桥东/东院） ============
if (SCENARIO === 'defend') {
  const { srv, browser, page, errors } = await openLive(true);
  await page.evaluate(() => window.__live.advance(24));
  await page.evaluate(() => window.__live.teleport(20.0, 3.0, 0));
  const frames = [], log = [];
  let lastSeen = null, phase = 'fire', phaseT = 0, fires = 0, observes = 0, suppressedHidden = 0, reappear = 0, wasNoVis = false;
  const startStats = await page.evaluate(() => window.__live.info().stats);
  const totalChunks = Math.round(16 / (5 * DT));
  for (let ci = 0; ci < totalChunks; ci++) {
    const info0 = await page.evaluate(() => window.__live.info());
    if (!info0.player.alive) break;
    const vis = info0.visible;
    if (vis.length) lastSeen = { ...vis[0], t: info0.t };
    if (phase === 'fire') {
      phaseT += 5 * DT; fires++;
      let aim = null;
      if (vis.length) aim = [vis[0].x, vis[0].y, vis[0].z];
      else if (lastSeen && info0.t - lastSeen.t < 2.2) aim = [lastSeen.x, lastSeen.y, lastSeen.z];
      const fire = !!aim;
      const info = await page.evaluate(({ aim, fire, steps }) => window.__live.step({ steps, keys: [], fire, aim, ads: false }), { aim, fire, steps: 5 });
      if (info.suppressedNear.length && !info.visible.length) suppressedHidden++;
      log.push({ ...info, phase, tag: fire ? 'defend-burst' : 'defend-watch', note: fire ? '东岸防守短点射' : '东岸防守观察' });
      if (ci % 3 === 0) await shot(page, frames, OUT, fire ? 'burst' : 'watch', log[log.length - 1]);
      if (phaseT >= 0.55) { phase = 'observe'; phaseT = 0; wasNoVis = !info.visible.length; }
    } else {
      phaseT += 5 * DT; observes++;
      const p = info0.player;
      const yaw = Math.atan2(-(C.x - p.x), -(C.z - p.z)) + Math.sin(info0.t * 1.7) * 0.25;
      const info = await page.evaluate(({ look, steps }) => window.__live.step({ steps, keys: [], fire: false, look, ads: false }), { look: [yaw, -0.02], steps: 5 });
      if (wasNoVis && info.visible.length) { reappear++; wasNoVis = false; }
      log.push({ ...info, phase, tag: 'defend-observe', note: '东岸停火观察敌人再探头' });
      if (ci % 3 === 0) await shot(page, frames, OUT, 'observe', log[log.length - 1]);
      if (phaseT >= 1.5) { phase = 'fire'; phaseT = 0; }
    }
  }
  const end = await page.evaluate(() => window.__live.info());
  // 用 swap=1 时蓝队在东侧，确认己方据点/位置
  const result = { scenario: 'defend', label: '脚本操作实机片段（非真人、非无敌；swap=1 蓝队东岸出生，开场推进 24s 后定点桥东院防守 C，HUD 视角）', seed: SEED, swap: true, nonGod: true, frames: frames.length, startStats, endStats: end.stats, endPlayer: end.player, suppressedHidden, reappear, errors,
    log: log.map((x) => ({ t: x.t, phase: x.phase, hp: x.player.hp, ammo: x.player.ammo, visible: x.visible.length, suppressedNear: x.suppressedNear.length, stats: x.stats, tickets: x.tickets, controlC: x.controlC })), frameFiles: frames.map((f) => ({ file: f.file, t: f.t, phase: f.phase, tag: f.tag, hp: f.player.hp, visible: f.visible.length, note: f.note })) };
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'defend', frames: frames.length, endPlayer: result.endPlayer, nearMissDelta: end.stats.nearMissAlerts - startStats.nearMissAlerts, suppressedHidden, reappear, errors }, null, 2));
  await browser.close(); srv.srv.close();
}

// ============ 场景 4：普通对局中观察“一组掩护、另一组移动”（AI 自然行为，玩家不参战） ============
if (SCENARIO === 'observe') {
  const { srv, browser, page, errors } = await openLive(false);
  // 逐 0.5s 推进普通 24v24 AI 对局，寻找同队 C 进攻小队：前排 cover/peek 不动 + 后组 boundT>0 正在侧向移动
  let found = null;
  for (let step = 0; step < 90 && !found; step++) {
    const r = await page.evaluate(() => {
      const L = window.__live, g = window.__wobble.game;
      const stepRes = L.step({ steps: 15, keys: [], fire: false });
      const cands = [];
      for (const sq of (g.aiCtx.squads || [])) {
        if (sq.team !== 0 || sq.targetPoint !== 2 || sq.task === 'guard') continue;
        const ms = sq.memberIds.map((id) => g.units[id]).filter((u) => u && u.alive && u.ai);
        if (ms.length < 3) continue;
        const holders = ms.filter((u) => u.ai.mode === 'cover');
        const movers = ms.filter((u) => u.ai.boundT > 0 || (u.ai.role === 'rear' && u.ai.visible && Math.hypot(u.vel.x, u.vel.z) > 1.5));
        if (!holders.length || !movers.length) continue;
        const h = holders[0], m = movers[0];
        if (Math.hypot(h.pos.x - m.pos.x, h.pos.z - m.pos.z) > 20) continue;
        const cx = ms.reduce((a, u) => a + u.pos.x, 0) / ms.length, cz = ms.reduce((a, u) => a + u.pos.z, 0) / ms.length;
        const dx = cx + 24, dz = cz + 8, dl = Math.hypot(dx, dz) || 1;
        let bestPos = null;
        for (const [along, side] of [[15, 0], [18, 0], [18, 6], [18, -6], [22, 0], [14, 5], [14, -5]]) {
          const px = cx + (dx / dl) * along + (-dz / dl) * side;
          const pz = cz + (dz / dl) * along + (dx / dl) * side;
          if (!window.__wobble.inBounds(px, pz, 2) || g.world.isBlocked(px, pz, 0.45, g.world.ground(px, pz))) continue;
          const eye = { x: px, y: g.world.ground(px, pz) + 1.62, z: pz };
          const tgt = { x: cx, y: g.world.ground(cx, cz) + 1.1, z: cz };
          if (g.world.blockedLOS(eye, tgt)) continue;
          bestPos = [Math.round(px * 10) / 10, Math.round(pz * 10) / 10];
          break;
        }
        if (!bestPos) continue;
        cands.push({ sq: sq.id, approach: sq.approachKey, t: Math.round(g.time * 10) / 10, cx: Math.round(cx * 10) / 10, cz: Math.round(cz * 10) / 10, pos: bestPos, holders: holders.map((u) => ({ id: u.id, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, role: u.ai.role, mode: u.ai.mode, peek: u.ai.peekT > 0 })), movers: movers.map((u) => ({ id: u.id, x: Math.round(u.pos.x * 10) / 10, z: Math.round(u.pos.z * 10) / 10, role: u.ai.role, mode: u.ai.mode, boundT: Math.round(u.ai.boundT * 100) / 100, v: Math.round(Math.hypot(u.vel.x, u.vel.z) * 10) / 10 })) });
      }
      return { t: Math.round(g.time * 10) / 10, cand: cands[0] || null, stepRes };
    });
    if (r.cand) found = r.cand;
  }
  const frames = [], obsLog = [];
  let result = { scenario: 'observe', label: '普通 24v24 AI 对局观察片段（玩家不参战、非无敌；脚本定位到己方小队后方作为观察机位，不是真人手打）', seed: SEED, swap: false, nonGod: true, found: !!found, start: found };
  if (found) {
    const [, yaw] = await page.evaluate(({ pos, lookAt }) => {
      const w = window.__wobble, g = w.game;
      w.teleport(pos[0], pos[1], 0);
      const p = g.player;
      const yaw = Math.atan2(-(lookAt[0] - p.pos.x), -(lookAt[1] - p.pos.z));
      g.debugSetLook(yaw, -0.04);
      g.playerState.crouch = true;
      return [pos, yaw];
    }, { pos: found.pos, lookAt: [found.cx, found.cz] });
    const watchSqId = found.sq;
    let holdTrack = null, moverTrack = null;
    let minHoldMove = 999, maxMoverMove = 0, coverFrames = 0;
    const firstSnap = await page.evaluate(() => window.__live.info());
    await shot(page, frames, OUT, 'start', { ...firstSnap, tag: 'start', note: '观察开始：己方 C 小队交火' });
    const totalChunks = Math.round(7.5 / (5 * DT));
    for (let ci = 0; ci < totalChunks; ci++) {
      const info = await page.evaluate(() => window.__live.info());
      if (!info.player.alive) break;
      // 持续看向小队质心（不改变位置，不参战）
      const sq = await page.evaluate((id) => window.__live.squadInfo(id), watchSqId);
      if (sq) {
        const alive = sq.members.filter((m) => !m.dead);
        if (alive.length) {
          const cx = alive.reduce((a, m) => a + m.x, 0) / alive.length, cz = alive.reduce((a, m) => a + m.z, 0) / alive.length;
          const p = info.player;
          const yaw = Math.atan2(-(cx - p.x), -(cz - p.z));
          await page.evaluate(({ yaw, steps }) => window.__live.step({ steps, keys: [], fire: false, look: [yaw, -0.04], ads: false }), { yaw, steps: 5 });
        }
      }
      const info2 = await page.evaluate(() => window.__live.info());
      const sq2 = await page.evaluate((id) => window.__live.squadInfo(id), watchSqId);
      // 逐单位追踪移动：取当前同小队 cover/peek 者与 boundT>0 或 rear 移动者
      const track = { t: info2.t, hp: info2.player.hp, squad: sq2 };
      obsLog.push(track);
      if (ci % 3 === 0) {
        const mm = sq2?.members || [];
        const h2 = mm.find((m) => m.id === 2), m3 = mm.find((m) => m.id === 3);
        const note = `u2前排${h2 && !h2.dead ? `${h2.mode}@${h2.x},${h2.z}` : '阵亡'} | u3后组${m3 && !m3.dead ? `${m3.mode}@${m3.x},${m3.z} ${m3.boundT > 0 ? 'bound' : ''}` : '阵亡'}`;
        await shot(page, frames, OUT, 'observe-ai', { ...info2, tag: 'ai-cover-bound', note });
      }
      if (!info2.player.alive) break;
    }
    const end = await page.evaluate(() => window.__live.info());
    // 用整个窗口内的轨迹计算：每个成员在窗口内覆盖/移动距离
    const memberStats = {};
    for (const row of obsLog) {
      for (const m of (row.squad?.members || [])) {
        if (m.dead) continue;
        const st = (memberStats[m.id] ||= { id: m.id, firstX: m.x, firstZ: m.z, lastX: m.x, lastZ: m.z, roles: new Set(), modes: new Set(), coverSamples: 0, boundSamples: 0, peekSamples: 0 });
        st.lastX = m.x; st.lastZ = m.z; st.modes.add(m.mode); st.roles.add(m.role); if (m.mode === 'cover') st.coverSamples++; if (m.boundT > 0) st.boundSamples++; if (m.peek) st.peekSamples++;
      }
    }
    const statsList = Object.values(memberStats).map((s) => ({ id: s.id, roles: [...s.roles], modes: [...s.modes], coverSamples: s.coverSamples, boundSamples: s.boundSamples, peekSamples: s.peekSamples, moved: Math.round(Math.hypot(s.lastX - s.firstX, s.lastZ - s.firstZ) * 10) / 10, first: [s.firstX, s.firstZ], last: [s.lastX, s.lastZ] }));
    const holder = statsList.filter((s) => s.roles.includes('front') && s.coverSamples > 0).sort((a, b) => b.coverSamples - a.coverSamples)[0];
    const mover = statsList.filter((s) => s.roles.includes('rear') && (s.boundSamples > 0 || s.moved > 1.5)).sort((a, b) => b.moved - a.moved)[0];
    result = { ...result, windowEnd: end.t, endPlayer: end.player, memberStats: statsList, holder, mover, evidence: holder && mover && holder.moved <= 1.3 && mover.moved > 2.0 ? `同小队前排 ${holder.id} 号在掩体/短点射（窗口内仅移动 ${holder.moved}m），后组 ${mover.id} 号侧移/换位 ${mover.moved}m；t=${found.t}s 位置 (${holder.first[0]},${holder.first[1]})→(${holder.last[0]},${holder.last[1]}) / (${mover.first[0]},${mover.first[1]})→(${mover.last[0]},${mover.last[1]})` : '已记录同小队 cover/bound 状态，详见 memberStats', errors };
  } else {
    const end = await page.evaluate(() => window.__live.info());
    result = { ...result, windowEnd: end.t, endPlayer: end.player, note: '45s 内未找到前排 cover + 后组 bound 同窗；不伪造，详见普通模拟与其它场景', errors };
  }
  result.frames = frames.length;
  result.frameFiles = frames.map((f) => ({ file: f.file, t: f.t, tag: f.tag, hp: f.player.hp, note: f.note }));
  fs.writeFileSync(path.join(OUT, 'live.json'), JSON.stringify(result, null, 2));
  await contactSheet(browser, OUT, frames, 'contact.png', 12);
  console.log(JSON.stringify({ scenario: 'observe', found: !!found, frames: frames.length, holder: result.holder, mover: result.mover, evidence: result.evidence, errors }, null, 2));
  await browser.close(); srv.srv.close();
}