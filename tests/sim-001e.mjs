// WOBBLE-001E：同种子新旧版 AI 对局采集（120s 离线固定步长，old = tests/baseline-dist，new = dist）
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
export const SEEDS = [101, 202, 303, 404, 505, 606];
export const DIST_NEW = path.join(ROOT, 'dist');
export const DIST_OLD = path.join(__dirname, 'baseline-dist');

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.json': 'application/json' };
export function startStatic(dir) {
  return new Promise((resolve) => {
    const srv = http.createServer((req, res) => {
      const u = decodeURIComponent((req.url || '/').split('?')[0]);
      let fp = path.join(dir, u === '/' ? 'index.html' : u);
      if (!fp.startsWith(dir)) { res.writeHead(403); res.end(); return; }
      if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory()) fp = path.join(dir, 'index.html');
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(fp).pipe(res);
    });
    srv.listen(0, '127.0.0.1', () => resolve({ srv, url: `http://127.0.0.1:${srv.address().port}` }));
  });
}

const BROWSERS = [
  process.env.CHROME_PATH,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  'C:/Program Files/Microsoft/Edge/Application/msedge.exe',
].filter(Boolean);
export function chromePath() { return BROWSERS.find((p) => fs.existsSync(p)); }
export async function launchBrowser() {
  const args = ['--window-size=1460,900', '--mute-audio', '--disable-features=CalculateNativeWinOcclusion', '--disable-background-timer-throttling', '--disable-renderer-backgrounding'];
  try {
    return await chromium.launch({ executablePath: chromePath(), headless: true, args: [...args, '--enable-unsafe-swiftshader', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] });
  } catch {
    return await chromium.launch({ executablePath: chromePath(), headless: true, args });
  }
}

function mulberryInit(seed) {
  return `(() => { let a = ${seed} >>> 0; Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();`;
}

/** 在页面里推进 seconds 秒，返回关键指标 + 采样的轨迹（0.5s） + 事件时刻 */
async function simInPage({ seconds, seed, sampleEvery }) {
  const w = window.__wobble;
  const g = w.game;
  g.startGame();
  if (w.god) w.god(true);
  g.paused = true;
  g.state = 'playing';
  g.pointerLocked = false;
  const dt = 1 / 30;
  const steps = Math.round(seconds / dt);
  const every = Math.round(sampleEvery / dt);
  const units = g.units;
  const N = units.length;
  const pts = w.points;
  const prevAlive = new Array(N).fill(true);
  const prevOwner = g.pointOwner.slice();
  const prevTarget = new Array(N).fill(-1);
  const prevEntry = new Array(N).fill(-99);
  const entrySwitches = { old: 0 };
  const deaths = [];       // {t, team, killerTeam?, x, z, id}
  const captures = [];     // {t, point, team}
  const samples = [];
  let firstShotAtPlayerT = -1;
  let firstContactT = -1;  // 任意两队 AI 首次在彼此 40m 内且有死亡
  let cFirstContestT = -1;
  let cFirstCaptureT = -1;
  let blueDeathNearCBeforeCap = 0;
  let redDeathNearCBeforeCap = 0;
  const unitSeen = Array.from({ length: N }, () => []);
  const sqTask = {};
  let targetChanges = 0;
  const prevTask = {};
  let playerHealth0 = units[0].health;

  for (let s = 1; s <= steps; s++) {
    g.updateSim(dt, g.time);
    // 玩家是否开局被射击（前 10s 掉血）
    if (firstShotAtPlayerT < 0 && units[0].health < playerHealth0 - 0.5) firstShotAtPlayerT = Math.round(g.time * 10) / 10;
    // 死亡与事件
    for (let i = 0; i < N; i++) {
      const u = units[i];
      if (prevAlive[i] && !u.alive) {
        const dC = Math.hypot(u.pos.x - pts[2].x, u.pos.z - pts[2].z);
        deaths.push({ t: Math.round(g.time * 10) / 10, team: u.team, x: Math.round(u.pos.x), z: Math.round(u.pos.z), id: i });
        if (firstContactT < 0) firstContactT = Math.round(g.time * 10) / 10;
        if (g.pointOwner[2] === null && dC < 22) {
          if (u.team === 0) blueDeathNearCBeforeCap++;
          else redDeathNearCBeforeCap++;
        }
      }
      prevAlive[i] = u.alive;
      if (u.ai) {
        const tp = u.ai.targetPoint;
        const en = u.ai.entryNode;
        if (prevTarget[i] >= 0 && tp === prevTarget[i] && prevEntry[i] !== en) entrySwitches.old++;
        if (prevTarget[i] >= 0 && tp !== prevTarget[i]) targetChanges++;
        prevTarget[i] = tp;
        prevEntry[i] = en;
      }
    }
    for (let k = 0; k < pts.length; k++) {
      if (prevOwner[k] !== g.pointOwner[k]) {
        const owner = g.pointOwner[k];
        if (owner !== null) {
          captures.push({ t: Math.round(g.time * 10) / 10, point: k, team: owner });
          if (k === 2 && cFirstCaptureT < 0) cFirstCaptureT = Math.round(g.time * 10) / 10;
        }
        prevOwner[k] = owner;
      }
      if (k === 2 && g.contested[k] && cFirstContestT < 0) cFirstContestT = Math.round(g.time * 10) / 10;
    }
    const squads = g.aiCtx && g.aiCtx.squads ? g.aiCtx.squads : null;
    if (squads) {
      for (const sq of squads) {
        const key = sq.id;
        if (prevTask[key] !== sq.task) {
          prevTask[key] = sq.task;
        }
        sqTask[sq.task] = (sqTask[sq.task] || 0) + (1 / every);
      }
    }
    if (s % every === 0 || s === steps) {
      samples.push({
        t: Math.round(g.time * 10) / 10,
        owners: g.pointOwner.slice(),
        control: g.control.map((c) => Math.round(c * 100) / 100),
        contested: g.contested.slice(),
        tickets: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
        playerHp: Math.round(units[0].health),
        squads: squads ? squads.map((q) => ({ id: q.id, team: q.team, lane: q.lane, task: q.task, target: q.targetPoint, entry: q.entryNode, rv: q.routeVersion, x: Math.round(q.anchorX), z: Math.round(q.anchorZ), alive: q.memberIds.filter((id) => units[id] && units[id].alive).length })) : null,
        units: units.map((u) => [Math.round(u.pos.x * 10) / 10, Math.round(u.pos.z * 10) / 10, u.alive ? 1 : 0, u.team, u.ai ? u.ai.entryNode : -1, u.ai ? u.ai.targetPoint : -1]),
      });
    }
  }
  const stats = g.aiCtx ? { ...g.aiCtx.stats } : {};
  const stuckLog = (g.aiCtx && g.aiCtx.stuckLog) ? g.aiCtx.stuckLog.slice() : [];
  const reinforceLog = (g.aiCtx && g.aiCtx.reinforceLog) ? g.aiCtx.reinforceLog.slice() : [];
  const flankLog = (g.aiCtx && g.aiCtx.flankLog) ? g.aiCtx.flankLog.slice() : [];

  // 从 0.5s 轨迹统一口径计算驻留/有效推进
  const stallWindows = []; // 非死亡但 1s 内位移 <0.35m（非近点/掩体），仅做参考
  let unitSamples = 0;
  let movingSamples = 0;
  for (let i = 1; i < samples.length; i++) {
    const a = samples[i - 1];
    const b = samples[i];
    for (let u = 1; u < N; u++) {
      const ua = a.units[u];
      const ub = b.units[u];
      if (!ua[2] || !ub[2]) continue;
      const d = Math.hypot(ua[0] - ub[0], ua[1] - ub[1]);
      unitSamples++;
      if (d > 0.12) movingSamples++;
    }
  }
  // 南线包抄抵达：任意存活单位出现在农舍/桥侧翼区域（z>34, |x|<26, 距 C<60），按时间首次
  const southReach = {};
  for (const s of samples) {
    for (let u = 1; u < N; u++) {
      const [x, z, alive, team] = s.units[u];
      if (!alive) continue;
      if (z > 34 && Math.abs(x) < 26 && Math.hypot(x - pts[2].x, z - pts[2].z) < 62) {
        const key = `${team}`;
        if (southReach[key] === undefined) southReach[key] = s.t;
      }
    }
  }
  // 主路受阻：C 前 60s 内争夺持续而无控制权变化
  let cStall = 0;
  let maxCStall = 0;
  let lastC = 0;
  for (const s of samples) {
    if (s.t > 70) break;
    if (s.contested[2] && Math.abs(s.control[2] - lastC) < 0.04) cStall += 0.5;
    else cStall = 0;
    lastC = s.control[2];
    if (cStall > maxCStall) maxCStall = cStall;
  }
  const squadsFinal = samples.length ? samples[samples.length - 1].squads : null;
  return {
    duration: Math.round(g.time * 10) / 10,
    ticketsEnd: [Math.round(g.tickets[0]), Math.round(g.tickets[1])],
    ownersEnd: g.pointOwner.slice(),
    captures, deaths: deaths.length,
    deathsBlue: deaths.filter((d) => d.team === 0).length,
    deathsRed: deaths.filter((d) => d.team === 1).length,
    firstContactT, firstShotAtPlayerT, cFirstContestT, cFirstCaptureT,
    blueDeathNearCBeforeCap, redDeathNearCBeforeCap,
    entrySwitches: entrySwitches.old + (stats.entrySwitches || 0),
    targetChanges,
    stuckEvents: stats.stuckEvents || 0,
    stuckLog: stuckLog.map((x) => ({ t: x.t, x: x.x, z: x.z, reason: x.reason, team: x.team })),
    routeFails: stats.routeFails || 0,
    flankDispatches: stats.flankDispatches || 0,
    southFlankArrivals: stats.southFlankArrivals || 0,
    guardAssigns: stats.guardAssigns || 0,
    reinforceEvents: stats.reinforceEvents || 0,
    reinforceLog: reinforceLog.slice(0, 20),
    flankLog: flankLog.slice(0, 20),
    southReach,
    maxCStall,
    squadsFinal,
    sqTaskSeconds: sqTask,
    movingRatio: unitSamples ? Math.round((movingSamples / unitSamples) * 100) / 100 : 0,
    samples,
  };
}

export async function runSeed(browser, url, seed, seconds = 120) {
  const ctx = await browser.newContext({ viewport: { width: 1460, height: 900 } });
  await ctx.addInitScript(mulberryInit(seed));
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
  await page.waitForTimeout(300);
  const res = await page.evaluate(simInPage, { seconds, seed, sampleEvery: 0.5 });
  await ctx.close();
  res.errors = errors;
  return res;
}