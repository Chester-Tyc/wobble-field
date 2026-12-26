// WOBBLE-107：修复后断岭路网诊断图（新增 D_e–D_n 合法边，红方南环直通 D；A/E 有经 D 中转的 C-free 备选）
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const OUT = path.resolve('shots/review-107');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1200, height: 860 }, deviceScaleFactor: 2 });
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=42&class=assault`, { waitUntil: 'domcontentloaded' });
await page.waitForFunction(() => !!window.__wobble);
const data = await page.evaluate(() => {
  const w = window.__wobble;
  const pts = w.points.map((p) => ({ id: p.id, x: p.x, z: p.z }));
  const red = [], blue = [];
  for (let i = 0; i < 5; i++) {
    red.push((w.path(161, -18, i) || []).map((p) => [p.x, p.z]));
    blue.push((w.path(-161, 19, i) || []).map((p) => [p.x, p.z]));
  }
  const len = (r) => Math.round(r.reduce((s, p, i) => (i ? s + Math.hypot(p[0] - r[i - 1][0], p[1] - r[i - 1][1]) : 0), 0));
  const minC = (r) => Math.round(Math.min(...r.map((p) => Math.hypot(p[0] + 7, p[1] + 5))));
  const nodes = w.navNodes();
  const idx = (x, z) => nodes.findIndex((n) => Math.abs(n.x - x) < 0.6 && Math.abs(n.z - z) < 0.6);
  // 经 D 南环中转的 C-free 备选（红→A、蓝→E）
  const via = (p1, p2) => [...p1, ...p2.slice(1)].map((p) => [p.x, p.z]);
  const rToA_viaD = via(w.path(161, -18, 3, idx(45, 58)) || [], w.path(21, 70, 0, idx(-110, 30)) || []);
  const bToE_viaD = via(w.path(-161, 19, 3, idx(0, 63)) || [], w.path(21, 70, 4, idx(106, 6)) || []);
  return {
    nodes: nodes.map((n) => ({ n: n.name, x: n.x, z: n.z })),
    edges: w.navEdges().map((e) => [e.ax, e.az, e.bx, e.bz]),
    pts, red, blue, rToA_viaD, bToE_viaD,
    redStats: red.map((r) => ({ len: len(r), minC: minC(r) })),
    blueStats: blue.map((r) => ({ len: len(r), minC: minC(r) })),
    viaA: { len: len(rToA_viaD), minC: minC(rToA_viaD) },
    viaE: { len: len(bToE_viaD), minC: minC(bToE_viaD) },
    audit: (w.navAudit() || []).length,
  };
});
await browser.close(); srv.srv.close();
console.log('redStats', JSON.stringify(data.redStats), 'viaA', JSON.stringify(data.viaA), 'viaE', JSON.stringify(data.viaE), 'audit', data.audit, 'blueStats', JSON.stringify(data.blueStats));

const SX = (x) => 70 + (x + 185) * 2.62;
const SY = (z) => 108 + (z + 116) * 2.62;
const W = 1100, H = 760;
const pts = data.pts;
const P = (i) => [SX(pts[i].x), SY(pts[i].z)];
const pathD = (r) => r.map((p, i) => `${i ? 'L' : 'M'}${SX(p[0]).toFixed(1)},${SY(p[1]).toFixed(1)}`).join(' ');
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft YaHei, PingFang SC, sans-serif">
<rect width="${W}" height="${H}" fill="#0c141c"/>
<text x="28" y="36" fill="#e8eef4" font-size="20" font-weight="700">断岭边境 · 修复后路网：D_e–D_n 合法边打通南环（WOBBLE-107）</text>
<text x="28" y="60" fill="#8ea3b5" font-size="13">导航审计 0 失效边 · 红→D 173m 不经过 C（原 311m）· 红→A / 蓝→E 增补“经 D 南环中转”的 C-free 备选（橙虚线）</text>`;
svg += `<circle cx="${SX(-7)}" cy="${SY(-5)}" r="${34 * 2.62}" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.75"/>`;
svg += `<text x="${SX(-7) + 96}" y="${SY(-5) + 30}" fill="#c9a227" font-size="12">C 枢纽区（34m）</text>`;
for (const [ax, az, bx, bz] of data.edges) svg += `<line x1="${SX(ax).toFixed(1)}" y1="${SY(az).toFixed(1)}" x2="${SX(bx).toFixed(1)}" y2="${SY(bz).toFixed(1)}" stroke="#2c3d4e" stroke-width="1.6"/>`;
for (const n of data.nodes) svg += `<circle cx="${SX(n.x).toFixed(1)}" cy="${SY(n.z).toFixed(1)}" r="2.6" fill="#6c8196"/>`;
// 高亮新边 D_e–D_n
svg += `<line x1="${SX(45).toFixed(1)}" y1="${SY(58).toFixed(1)}" x2="${SX(31).toFixed(1)}" y2="${SY(58).toFixed(1)}" stroke="#22d3ee" stroke-width="6" stroke-linecap="round"/><text x="${SX(38).toFixed(1)}" y="${SY(58) + 22}" text-anchor="middle" fill="#67e8f9" font-size="12" font-weight="700">新边 D_e–D_n</text>`;
// 红方最短路（按是否经 C 着色）
data.red.forEach((r, i) => {
  if (r.length < 2) return;
  const viaC = data.redStats[i].minC < 28;
  const col = i === 4 ? '#64748b' : viaC ? '#ff7a45' : '#22c55e';
  svg += `<path d="${pathD(r)}" fill="none" stroke="${col}" stroke-width="${i === 4 ? 2 : 3.4}" stroke-linejoin="round" stroke-linecap="round" opacity="0.92"/>`;
});
// C-free 备选（经 D 中转）
svg += `<path d="${pathD(data.rToA_viaD)}" fill="none" stroke="#fbbf24" stroke-width="2.6" stroke-dasharray="8 6" opacity="0.95"/>`;
svg += `<path d="${pathD(data.bToE_viaD)}" fill="none" stroke="#60a5fa" stroke-width="2.6" stroke-dasharray="8 6" opacity="0.9"/>`;
const pc = ['#3b82f6', '#e2e8f0', '#f59e0b', '#a3e635', '#ef4444'];
pts.forEach((p, i) => {
  const [x, y] = P(i);
  svg += `<circle cx="${x}" cy="${y}" r="15" fill="#0c141c" stroke="${pc[i]}" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${pc[i]}">${p.id}</text>`;
});
svg += `<rect x="${SX(-161) - 9}" y="${SY(19) - 9}" width="18" height="18" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/><text x="${SX(-161)}" y="${SY(19) + 28}" text-anchor="middle" font-size="12" fill="#93c5fd">西营（蓝基地）</text>`;
svg += `<rect x="${SX(161) - 9}" y="${SY(-18) - 9}" width="18" height="18" fill="#b91c1c" stroke="#fca5a5" stroke-width="2"/><text x="${SX(161)}" y="${SY(-18) - 18}" text-anchor="middle" font-size="12" fill="#fca5a5">东营（红基地）</text>`;
const rows = data.red.map((r, i) => {
  const s = data.redStats[i];
  const viaC = s.minC < 28;
  const tag = i === 4 ? '本点' : viaC ? '经 C（目标就是 C 或仍走最短桥路）' : '不经 C';
  const col = i === 4 ? '#94a3b8' : viaC ? '#ff9c6e' : '#4ade80';
  return `<text x="740" y="${80 + i * 26}" font-size="13" fill="${col}">红→${pts[i].id}  ${s.len}m  ● ${tag}（近C ${s.minC}m）</text>`;
}).join('');
svg += `<rect x="724" y="54" width="352" height="164" rx="8" fill="#0f1b26" stroke="#24384a"/>` + rows;
svg += `<text x="740" y="${80 + 5 * 26 + 6}" font-size="13" fill="#fcd34d">红→A 经 D 中转 ${data.viaA.len}m（近C ${data.viaA.minC}m）</text>`;
svg += `<text x="740" y="${80 + 6 * 26 + 6}" font-size="13" fill="#93c5fd">蓝→E 经 D 中转 ${data.viaE.len}m（近C ${data.viaE.minC}m）</text>`;
svg += `<rect x="28" y="${H - 66}" width="700" height="48" rx="8" fill="#0f1b26" stroke="#24384a"/>
<line x1="44" y1="${H - 42}" x2="86" y2="${H - 42}" stroke="#22c55e" stroke-width="4"/><text x="94" y="${H - 38}" fill="#86efac" font-size="12">红最短路（不经 C）</text>
<line x1="236" y1="${H - 42}" x2="278" y2="${H - 42}" stroke="#ff7a45" stroke-width="4"/><text x="286" y="${H - 38}" fill="#ffb08f" font-size="12">红最短路（仍经 C）</text>
<line x1="432" y1="${H - 42}" x2="474" y2="${H - 42}" stroke="#fbbf24" stroke-width="2.6" stroke-dasharray="8 6"/><text x="482" y="${H - 38}" fill="#fcd34d" font-size="12">经 D 南环中转的 C-free 备选（红→A / 蓝→E）</text>`;
svg += `</svg>`;
fs.writeFileSync(path.join(OUT, 'ridge-route-fixed.svg'), svg);
fs.writeFileSync(path.join(OUT, 'ridge-route-fixed.json'), JSON.stringify({ redStats: data.redStats, blueStats: data.blueStats, viaA: data.viaA, viaE: data.viaE, audit: data.audit }, null, 2));
const b2 = await launchBrowser();
const p2 = await b2.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await p2.setContent(`<html><body style="margin:0;background:#0c141c">${svg}</body></html>`);
await p2.screenshot({ path: path.join(OUT, 'ridge-route-fixed.png') });
await b2.close();
console.log('diagram written');