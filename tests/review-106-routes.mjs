// WOBBLE-106：断岭路网从红方（东基地 161,-18）到各据点的合法路径：长度 + 是否必须穿过 C 枢纽区
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=42&class=assault`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__wobble);
const out = await page.evaluate(() => {
  const w = window.__wobble;
  const nodes = w.navNodes();
  const idx = (x, z) => nodes.findIndex((n) => Math.abs(n.x - x) < 0.6 && Math.abs(n.z - z) < 0.6);
  const entries = {
    A: [idx(-130.5, 13), idx(-110, -8), idx(-110, 30)],
    B: [idx(-45, -57), idx(-52, -42), idx(-37, -52), idx(-47, -33), idx(-6, -62)],
    C: [idx(-19, -4), idx(-22, -12), idx(22, -8), idx(27, -7), idx(25, -18), idx(15, -25), idx(33, -11), idx(-18, 6), idx(-2, 4), idx(9, 4), idx(-22, -17)],
    D: [idx(0, 63), idx(31, 58), idx(45, 58)],
    E: [idx(86, -14), idx(104, -29), idx(106, 6)],
  };
  const names = ['A', 'B', 'C', 'D', 'E'];
  const res = {};
  for (let p = 0; p < 5; p++) {
    res[names[p]] = [];
    for (let l = 0; l < 3; l++) {
      const ent = [entries.A, entries.B, entries.C, entries.D, entries.E][p][Math.min(l, [3, 5, 11, 3, 3][p] - 1)];
      let best = null;
      for (const e of [entries.A, entries.B, entries.C, entries.D, entries.E][p]) {
        if (e < 0) continue;
        const r = w.path(161, -18, p, e);
        if (!r || !r.length) continue;
        let len = 0, minC = 1e9, minBridge = 1e9;
        for (let i = 0; i < r.length; i++) {
          if (i > 0) len += Math.hypot(r[i].x - r[i - 1].x, r[i].z - r[i - 1].z);
          minC = Math.min(minC, Math.hypot(r[i].x - (-7), r[i].z - (-5)));
          minBridge = Math.min(minBridge, Math.hypot(r[i].x - (-1), r[i].z - (-10)));
        }
        const rec = { entry: [r[0].x, r[0].z], len: Math.round(len), minToC: Math.round(minC), minToBridge: Math.round(minBridge), viaC: minC < 20 };
        if (!best || rec.len < best.len) best = rec;
      }
      res[names[p]].push(best);
    }
  }
  return { nodes: nodes.length, res };
});
for (const k of ['A','B','C','D','E']) { const r = out.res[k].filter(Boolean)[0] || {}; console.log(k, JSON.stringify(r)); }
await browser.close(); srv.srv.close();
