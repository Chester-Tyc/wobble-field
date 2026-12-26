// WOBBLE-008 实机截图：抓住越野小队翻脊 / 穿林 / 侧翼收口的瞬间（真实 AI 对局，非摆拍——只移镜头）
// 用法：node tests/wo008-shots.mjs
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-008/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const FORESTS = [[-150, -40, 30], [-104, -55, 32], [-70, -78, 30], [-128, -72, 24], [30, -84, 26], [78, -70, 28], [128, -66, 24], [-74, -24, 18], [20, 22, 17], [76, 62, 22], [-112, -25, 17], [-96, 22, 20], [-45, 16, 20], [-75, 12, 17], [18, 82, 14], [-30, 48, 13], [55, 14, 14], [120, 20, 16], [20, 46, 16], [-32, 54, 15], [-46, 34, 15], [44, -42, 18], [98, -52, 20], [70, 8, 16]];
const saved = [];
const errors = [];
for (const [seed, swap] of [[777, 0], [42, 0]]) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${seed}${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.evaluate((FORESTS) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
    try { g.playerState.view = 'fps'; } catch { /* */ }
    window.__FORESTS = FORESTS;
    window.__shotTaken = {}; window.__shotCool = {};
    // 找符合条件的小队：返回到镜头应看的点
    window.__findShot = function () {
      const smp = w.squads();
      const pts = w.points;
      const gnd = (x, z) => w.ground(x, z) + (w.bridge(x, z) ?? 0 > 0 ? 0 : 0);
      for (const s of smp) {
        if (!s.offroad || s.tactic === 'road' || s.task === 'guard') continue;
        const us = s.memberIds.map((id) => g.units.find((u) => u.id === id)).filter((u) => u && u.alive);
        if (us.length < 3) continue;
        const cx = us.reduce((a, u) => a + u.pos.x, 0) / us.length, cz = us.reduce((a, u) => a + u.pos.z, 0) / us.length;
        const sw = smp.find((x) => x.id === s.id);
        const tgt = pts[sw.targetPoint];
        const dT = Math.hypot(cx - tgt.x, cz - tgt.z);
        const hi = w.ground(cx, cz);
        const key = `${s.id}`;
        const cool = window.__shotCool[key] ?? 0;
        if (g.time - cool < 6) continue;
        let tag = '';
        if (s.tactic === 'ridge' && hi > 9.2 && dT > 20 && dT < 75) tag = 'ridge';
        else if (s.tactic === 'forest' && window.__FORESTS.some(([fx, fz, r]) => Math.hypot(cx - fx, cz - fz) < r * 0.8) && dT < 90) tag = 'forest';
        else if (s.tactic === 'flank' && dT < 26 && dT > 14 && sw.task !== 'capture') tag = 'flank';
        if (!tag) continue;
        const tak = (window.__shotTaken[tag] ?? 0);
        if (tak >= 3) continue;
        window.__shotTaken[tag] = tak + 1;
        window.__shotCool[key] = g.time;
        return { tag, sq: s.id, name: s.name, team: s.team, tactic: s.tactic, label: s.approachLabel, cx: +cx.toFixed(1), cz: +cz.toFixed(1), hi: +hi.toFixed(1), dT: Math.round(dT), t: +g.time.toFixed(1), tx: tgt.x, tz: tgt.z, ids: s.memberIds.slice() };
      }
      return null;
    };
  }, FORESTS);
  let shots = 0;
  for (let chunk = 0; chunk < 110 && shots < 8; chunk++) {
    const hit = await page.evaluate(() => {
      const g = window.__wobble.game;
      for (let i = 0; i < 30; i++) {
        g.updateSim(1 / 30, g.time);
        if (i % 10 === 9) { const r = window.__findShot(); if (r) return r; }
      }
      return null;
    });
    if (!hit) continue;
    // 镜头：在队伍后侧方、望向队伍与目标的连线方向
    const cam = await page.evaluate((h) => {
      const w = window.__wobble, g = w.game;
      const dx = h.tx - h.cx, dz = h.tz - h.cz, dl = Math.hypot(dx, dz) || 1;
      const ux = dx / dl, uz = dz / dl;
      const side = (h.sq % 2 === 0) ? 1 : -1;
      let px = h.cx - ux * 17 - uz * 5 * side, pz = h.cz - uz * 17 + ux * 5 * side;
      if (!w.inBounds ? false : false) px = h.cx;
      const yawFrom = (ax, az, bx, bz) => Math.atan2(-(bx - ax), -(bz - az));
      // 玩家固定机位：从后侧方看向小队质心（略高于人）
      w.teleport(px, pz, yawFrom(px, pz, h.cx, h.cz));
      w.look(yawFrom(px, pz, h.cx, h.cz), 0.02);
      return { px: +g.player.pos.x.toFixed(1), py: +g.player.pos.y.toFixed(1), pz: +g.player.pos.z.toFixed(1) };
    }, hit);
    await page.waitForTimeout(260);
    const name = `s${seed}-${hit.tag}-${String(shots + 1).padStart(2, '0')}-${hit.sq}.png`;
    await page.screenshot({ path: path.join(OUT, name) });
    saved.push({ file: name, ...hit, cam });
    shots++;
  }
  await page.close();
}
await browser.close(); srv.srv.close();
fs.writeFileSync(path.join(OUT, 'shots.json'), JSON.stringify({ errors, saved }, null, 2));
console.log(JSON.stringify({ errors, saved }, null, 2));