// WOBBLE-102 复核：全部导航边按角色半径 0.42 静态采样 + 可疑边双向真实按键行走
// 用法：node tests/review-101-navwalk.mjs [half=both]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-101');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=20261225&class=assault`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
await page.click('#btn-start');
await page.waitForTimeout(1200);

// 1) 静态采样：全部边，角色半径 0.42、每 0.25m 一步、两端各让 1.1m
const scan = await page.evaluate(() => {
  const w = window.__wobble, g = w.game;
  const world = g.world;
  const nodes = w.navNodes(), edges = w.navEdges();
  const RAD = 0.42;
  const blocked = (x, z, gy) => {
    for (const c of world.colliders) {
      if (gy + 1.55 < c.minY || gy + 0.45 > c.maxY) continue;
      if (c.kind === 'box') {
        if (x >= c.minX - RAD && x <= c.maxX + RAD && z >= c.minZ - RAD && z <= c.maxZ + RAD) return true;
      } else {
        const dx = x - c.x, dz = z - c.z, rr = c.r + RAD;
        if (dx * dx + dz * dz < rr * rr) return true;
      }
    }
    return false;
  };
  const out = [];
  for (const e of edges) {
    const len = Math.hypot(e.bx - e.ax, e.bz - e.az);
    const n = Math.max(2, Math.ceil(len / 0.25));
    const hits = [];
    let tallHits = 0;
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const dEnd = Math.min(t * len, (1 - t) * len);
      if (dEnd < 1.1) continue;
      const x = e.ax + (e.bx - e.ax) * t, z = e.az + (e.bz - e.az) * t;
      const gy = g.world.support ? (g.world.ground ? g.world.ground(x, z) : g.world.support(x, z, 50)) : 0;
      if (blocked(x, z, gy)) {
        hits.push([Math.round(x * 10) / 10, Math.round(z * 10) / 10]);
        // 是否“高墙级”阻挡（不能靠贴墙滑行绕过）：存在 maxY>=gy+1.25 的碰撞体覆盖该点
        for (const c of world.colliders) {
          if (c.maxY < gy + 1.25 || c.minY > gy + 1.75) continue;
          if (c.kind === 'cyl' && c.r <= 0.45) continue;
          if (c.kind === 'box') { if (x >= c.minX - RAD && x <= c.maxX + RAD && z >= c.minZ - RAD && z <= c.maxZ + RAD) { tallHits++; break; } }
          else { const dx = x - c.x, dz = z - c.z, rr = c.r + RAD; if (dx * dx + dz * dz < rr * rr) { tallHits++; break; } }
        }
      }
    }
    if (hits.length) out.push({ a: e.a, b: e.b, len: Math.round(len * 10) / 10, hits: hits.length, tall: tallHits, samples: hits.slice(0, 4) });
  }
  return { nodeCount: nodes.length, edgeCount: edges.length, blockedEdges: out };
});

// 2) 双向实走：对每条可疑边，把玩家放在 A 点，面朝 B，按 W 直走；测是否能自然走到 B 附近
async function walk(a, b, edge) {
  await page.evaluate(([ax, az, bx, bz]) => {
    const w = window.__wobble, g = w.game;
    w.god(true);
    g.timeScale = 1.6;
    w.teleport(ax, az);
    const yaw = Math.atan2(-(bx - ax), -(bz - az));
    w.look(yaw, 0);
  }, [edge.ax, edge.az, edge.bx, edge.bz]);
  await page.waitForTimeout(250);
  const len = Math.hypot(edge.bx - edge.ax, edge.bz - edge.az);
  await page.keyboard.down('ShiftLeft'); await page.keyboard.down('KeyW');
  const t0 = Date.now(); let minD = 1e9, reached = false, best = null; const trace = [];
  const limitMs = Math.min(22000, (len / 4.2 + 5) * 1000);
  while (Date.now() - t0 < limitMs) {
    await page.waitForTimeout(150);
    const s = await page.evaluate(([bx, bz]) => { const g = window.__wobble.game; const p = g.player.pos; return { x: p.x, z: p.z, d: Math.hypot(p.x - bx, p.z - bz) }; }, [edge.bx, edge.bz]);
    trace.push([Math.round(s.x * 10) / 10, Math.round(s.z * 10) / 10]);
    if (s.d < minD) { minD = s.d; best = [Math.round(s.x * 10) / 10, Math.round(s.z * 10) / 10]; }
    if (s.d < 1.6) { reached = true; break; }
  }
  await page.keyboard.up('KeyW'); await page.keyboard.up('ShiftLeft');
  return { from: a, to: b, len: Math.round(len * 10) / 10, reached, minDist: Math.round(minD * 100) / 100, best, secs: Math.round((Date.now() - t0) / 100) / 10 };
}

const edgeMap = await page.evaluate(() => { const m = {}; for (const e of window.__wobble.navEdges()) m[e.a + '>' + e.b] = e; return m; });
const walks = [];
for (const be of scan.blockedEdges) {
  const e = edgeMap[be.a + '>' + be.b];
  const fwd = await walk(be.a, be.b, e);
  const rev = await walk(be.b, be.a, e);
  walks.push({ edge: be.a + '–' + be.b, staticHits: be.hits, tall: be.tall, fwd, rev });
}

const report = { generatedAt: new Date().toISOString(), scan, walks, errors };
fs.writeFileSync(path.join(OUT, 'navwalk.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify({ edges: scan.edgeCount, blocked: scan.blockedEdges.length, walks: walks.map((w) => ({ e: w.edge, hits: w.staticHits, tall: w.tall, fwd: w.fwd.reached ? 'ok' : `FAIL min=${w.fwd.minDist}`, rev: w.rev.reached ? 'ok' : `FAIL min=${w.rev.minDist}` })), errors: errors.length }, null, 1));
await browser.close();
srv.srv.close();