import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(url + '/?map=ridge&size=24', { waitUntil: 'load' });
await page.waitForTimeout(700);
for (const swap of [false, true]) {
  if (swap) { await page.goto(url + '/?map=ridge&size=24&swap=1', { waitUntil: 'load' }); await page.waitForTimeout(700); }
  const r = await page.evaluate(() => {
    const w = window.__wobble; const g = w.game;
    w.start(); g.paused = true; g.state = 'playing';
    const sqs = g.aiCtx.squads.filter((s) => s.name.includes('桥头先锋组'));
    const allSquads = g.aiCtx.squads;
    const cent = (sq) => { const us = sq.memberIds.map((id) => g.units[id]).filter((u) => u && u.alive); return { x: us.reduce((a, b) => a + b.pos.x, 0) / us.length, z: us.reduce((a, b) => a + b.pos.z, 0) / us.length }; };
    const rally = [0, 1].map((team) => cent(sqs.find((s) => s.team === team)));
    const pts = w.points; const out = {};
    for (const [pi, nm] of [[2, 'C'], [1, 'B'], [3, 'D']]) {
      const arr = [];
      for (const team of [0, 1]) {
        const r0 = rally[team];
        const best = { d: 1e9 };
        for (let e = 0; e < 100; e++) {
          const p = w.path(r0.x, r0.z, pi, e);
          if (!p || !p.length) continue;
          let px = r0.x, pz = r0.z, len = 0; for (const q of p) { len += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; }
          if (len < best.d) { best.d = len; best.entry = e; }
        }
        arr.push(Math.round(best.d));
      }
      out[nm] = arr;
    }
    // 家出发的北坡/南渠组到 B/D 的路径长度
    const outBase = {};
    for (const [si, pi, nm] of [[2, 1, 'B'], [3, 3, 'D']]) {
      const ends = [];
      for (const team of [0, 1]) {
        const sq = allSquads.find((s) => s.team === team && s.name.includes(si === 2 ? '北坡' : '南渠'));
        const c = cent(sq);
        let best = 1e9, bestPath = [];
        for (let e = 0; e < 100; e++) {
          const p = w.path(c.x, c.z, pi, e); if (!p || !p.length) continue;
          let px = c.x, pz = c.z, len = 0; for (const q of p) { len += Math.hypot(q.x - px, q.z - pz); px = q.x; pz = q.z; }
          if (len < best) { best = len; bestPath = p.map((q) => [Math.round(q.x), Math.round(q.z)]); }
        }
        ends.push({ len: Math.round(best), path: bestPath });
      }
      outBase[nm] = ends;
    }
    return { swap: w.game.mapId, teamHome: g.world && 1, out, outBase, snap: { teamSize: w.teamSize, deployHome: w.deployHome, firstControl: g.pointOwner.slice() } };
  });
  console.log('swap', swap, JSON.stringify(r));
}
await browser.close(); srv.close();