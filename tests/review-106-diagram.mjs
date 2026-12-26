// WOBBLE-106：绘制断岭边境「车道路网 + 红方（东基地）到各据点最短路」诊断图
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const OUT = path.resolve('shots/review-106');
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
  return {
    nodes: w.navNodes().map((n) => ({ n: n.name, x: n.x, z: n.z })),
    edges: w.navEdges().map((e) => [e.ax, e.az, e.bx, e.bz]),
    pts, red, blue,
    redStats: red.map((r) => ({ len: len(r), minC: minC(r) })),
    blueStats: blue.map((r) => ({ len: len(r), minC: minC(r) })),
  };
});
await browser.close(); srv.srv.close();
console.log('redStats', JSON.stringify(data.redStats));
console.log('blueStats', JSON.stringify(data.blueStats));

const SX = (x) => 70 + (x + 185) * 2.62;
const SY = (z) => 108 + (z + 116) * 2.62;
const W = 1100, H = 760;
const pts = data.pts;
const P = (i) => [SX(pts[i].x), SY(pts[i].z)];
const pathD = (r) => r.map((p, i) => `${i ? 'L' : 'M'}${SX(p[0]).toFixed(1)},${SY(p[1]).toFixed(1)}`).join(' ');
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft YaHei, PingFang SC, sans-serif">
<rect width="${W}" height="${H}" fill="#0c141c"/>
<text x="28" y="36" fill="#e8eef4" font-size="20" font-weight="700">断岭边境 · 车道路网与红方（东营 161,-18）到各据点最短路 — WOBBLE-106 诊断</text>
<text x="28" y="60" fill="#8ea3b5" font-size="13">灰色 = 全部合法车道边（86 节点 / 105 边）；高亮 = 系统寻路给出的“最短路”。所有边可双向走，但最短路只看距离，不看 C 区是否在打仗。</text>`;
// C 枢纽范围圈（半径 34m）
svg += `<circle cx="${SX(-7)}" cy="${SY(-5)}" r="${34 * 2.62}" fill="none" stroke="#c9a227" stroke-width="1.4" stroke-dasharray="5 5" opacity="0.75"/>`;
svg += `<text x="${SX(-7) + 96}" y="${SY(-5) + 30}" fill="#c9a227" font-size="12">C 枢纽区（34m）</text>`;
for (const [ax, az, bx, bz] of data.edges) svg += `<line x1="${SX(ax).toFixed(1)}" y1="${SY(az).toFixed(1)}" x2="${SX(bx).toFixed(1)}" y2="${SY(bz).toFixed(1)}" stroke="#2c3d4e" stroke-width="1.6"/>`;
for (const n of data.nodes) svg += `<circle cx="${SX(n.x).toFixed(1)}" cy="${SY(n.z).toFixed(1)}" r="2.6" fill="#6c8196"/>`;
// 蓝方（西营）路径：细蓝虚线
data.blue.forEach((r, i) => { if (i === 4 || i === 3) svg += `<path d="${pathD(r)}" fill="none" stroke="#3b82f6" stroke-width="2" stroke-dasharray="2 4" opacity="0.55"/>`; });
// 红方路径：经 C 的橙红，不经 C 的绿色
const viaC = [true, false, true, true, false];
data.red.forEach((r, i) => {
  if (r.length < 2) return;
  const col = i === 4 ? '#64748b' : viaC[i] ? '#ff7a45' : '#22c55e';
  const wd = i === 4 ? 2 : 3.4;
  svg += `<path d="${pathD(r)}" fill="none" stroke="${col}" stroke-width="${wd}" stroke-linejoin="round" stroke-linecap="round" opacity="0.92"/>`;
});
// 据点
const pc = ['#3b82f6', '#e2e8f0', '#f59e0b', '#a3e635', '#ef4444'];
pts.forEach((p, i) => {
  const [x, y] = P(i);
  svg += `<circle cx="${x}" cy="${y}" r="15" fill="#0c141c" stroke="${pc[i]}" stroke-width="3"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="700" fill="${pc[i]}">${p.id}</text>`;
  svg += `<text x="${x}" y="${y - 22}" text-anchor="middle" font-size="12" fill="#cbd5e1">${p.id}</text>`;
});
// 基地
svg += `<rect x="${SX(-161) - 9}" y="${SY(19) - 9}" width="18" height="18" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2"/><text x="${SX(-161)}" y="${SY(19) + 28}" text-anchor="middle" font-size="12" fill="#93c5fd">西营（蓝基地）</text>`;
svg += `<rect x="${SX(161) - 9}" y="${SY(-18) - 9}" width="18" height="18" fill="#b91c1c" stroke="#fca5a5" stroke-width="2"/><text x="${SX(161)}" y="${SY(-18) - 18}" text-anchor="middle" font-size="12" fill="#fca5a5">东营（红基地）</text>`;
// D_e 断头标记
svg += `<text x="${SX(45) + 8}" y="${SY(58) + 18}" font-size="12" fill="#f87171">✕ D_e 东坡道：断头（D–D_e 边已删）</text>`;
// 面板：红方最短路表
const rows = data.red.map((r, i) => {
  const s = data.redStats[i];
  const tag = i === 4 ? '本点' : viaC[i] ? '经过 C 枢纽' : '不经 C（北鞍—北渡—B）';
  const col = i === 4 ? '#94a3b8' : viaC[i] ? '#ff9c6e' : '#4ade80';
  return `<text x="740" y="${78 + i * 28}" font-size="13" fill="${col}">红→${pts[i].id}  ${s.len}m  ● ${tag}  （最近距 C ${s.minC}m）</text>`;
}).join('');
svg += `<rect x="724" y="52" width="352" height="176" rx="8" fill="#0f1b26" stroke="#24384a"/>` + rows;
// 图例：底部
svg += `<rect x="28" y="${H - 66}" width="640" height="48" rx="8" fill="#0f1b26" stroke="#24384a"/>
<line x1="44" y1="${H - 42}" x2="86" y2="${H - 42}" stroke="#ff7a45" stroke-width="4"/><text x="94" y="${H - 38}" fill="#ffb08f" font-size="12">红方最短路（被迫经过 C 桥枢纽）</text>
<line x1="300" y1="${H - 42}" x2="342" y2="${H - 42}" stroke="#22c55e" stroke-width="4"/><text x="350" y="${H - 38}" fill="#86efac" font-size="12">红方最短路（不经过 C）</text>
<line x1="490" y1="${H - 42}" x2="532" y2="${H - 42}" stroke="#3b82f6" stroke-width="2" stroke-dasharray="2 4"/><text x="540" y="${H - 38}" fill="#93c5fd" font-size="12">蓝方经 D/E 的路线（对照）</text>`;
svg += `</svg>`;
fs.writeFileSync(path.join(OUT, 'ridge-route-funnel.svg'), svg);
fs.writeFileSync(path.join(OUT, 'ridge-route-funnel.json'), JSON.stringify({ redStats: data.redStats, blueStats: data.blueStats }, null, 2));

// 用浏览器把 SVG 渲染成 PNG
const b2 = await launchBrowser();
const p2 = await b2.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
await p2.setContent(`<html><body style="margin:0;background:#0c141c">${svg}</body></html>`);
await p2.screenshot({ path: path.join(OUT, 'ridge-route-funnel.png') });
await b2.close();
console.log('diagram written');