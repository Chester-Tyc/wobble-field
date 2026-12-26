// WOBBLE-006R P0 总图（带比例尺俯视地形/路线/据点）与两条地形剖面
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-007');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST); const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&adaptive=0&seed=42`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const data = await page.evaluate(() => {
  const w = window.__wobble;
  const pts = w.points;
  const W = 1240, H = 780, M = { l: 64, t: 64, r: 24, b: 56 };
  const X0 = -190, X1 = 190, Z0 = -120, Z1 = 120;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d');
  const X = (x) => M.l + (x - X0) / (X1 - X0) * (W - M.l - M.r);
  const Y = (z) => M.t + (z - Z0) / (Z1 - Z0) * (H - M.t - M.b);
  c.fillStyle = '#16212b'; c.fillRect(0, 0, W, H);
  // hillshade + 等高着色
  const poly = w.playPoly;
  const inPoly = (x, z) => { let ins = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const xi = poly[i][0], zi = poly[i][1], xj = poly[j][0], zj = poly[j][1]; if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) ins = !ins; } return ins; };
  const img = c.getImageData(M.l, M.t, W - M.l - M.r, H - M.t - M.b);
  const iw = W - M.l - M.r, ih = H - M.t - M.b;
  const colAt = (h, shade) => {
    const stops = [[-3, 92, 128, 150], [0.8, 100, 140, 160], [2.2, 178, 170, 140], [5, 118, 148, 98], [9, 136, 164, 104], [14, 154, 160, 114], [20, 174, 162, 132], [28, 198, 186, 164], [38, 224, 218, 206]];
    let r = 136, g = 164, b = 104;
    if (h <= stops[0][0]) { r = stops[0][1]; g = stops[0][2]; b = stops[0][3]; }
    else if (h >= stops[stops.length - 1][0]) { const s = stops[stops.length - 1]; r = s[1]; g = s[2]; b = s[3]; }
    else for (let i = 0; i < stops.length - 1; i++) { const a = stops[i], d = stops[i + 1]; if (h <= d[0]) { const t = (h - a[0]) / (d[0] - a[0]); r = a[1] + (d[1] - a[1]) * t; g = a[2] + (d[2] - a[2]) * t; b = a[3] + (d[3] - a[3]) * t; break; } }
    r *= shade; g *= shade; b *= shade;
    return [Math.max(0, Math.min(255, r)), Math.max(0, Math.min(255, g)), Math.max(0, Math.min(255, b))];
  };
  for (let py = 0; py < ih; py++) for (let px = 0; px < iw; px++) {
    const wx = X0 + (px + 0.5) / iw * (X1 - X0), wz = Z0 + (py + 0.5) / ih * (Z1 - Z0);
    const idx = (py * iw + px) * 4;
    if (!inPoly(wx, wz)) { img.data[idx] = 20; img.data[idx + 1] = 30; img.data[idx + 2] = 40; img.data[idx + 3] = 255; continue; }
    const h = w.terrain(wx, wz);
    const hx = w.terrain(wx + 1.5, wz), hz = w.terrain(wx, wz + 1.5);
    const slope = Math.hypot(hx - h, hz - h) / 1.5;
    const shade = Math.max(0.55, Math.min(1.18, 0.95 + ((w.terrain(wx - 1.5, wz) - hx) * 0.045) + ((w.terrain(wx, wz - 1.5) - hz) * 0.045) - slope * 0.03));
    const rgb = colAt(h, shade);
    img.data[idx] = rgb[0]; img.data[idx + 1] = rgb[1]; img.data[idx + 2] = rgb[2]; img.data[idx + 3] = 255;
  }
  c.putImageData(img, M.l, M.t);
  // 等高线（每 4m 细线，每 12m 加粗）
  c.save(); c.beginPath(); poly.forEach((p, i) => i ? c.lineTo(X(p[0]), Y(p[1])) : c.moveTo(X(p[0]), Y(p[1]))); c.closePath(); c.clip();
  for (let lv = 4; lv <= 36; lv += 4) {
    c.strokeStyle = lv % 12 === 0 ? 'rgba(35,42,36,0.42)' : 'rgba(35,42,36,0.18)';
    c.lineWidth = lv % 12 === 0 ? 1.2 : 0.7;
    c.beginPath();
    // 简化 marching squares 太复杂：以水平/垂直扫描画短线段近似（每 2m 网格采样）
    const step = 2;
    for (let z = Z0; z < Z1; z += step) for (let x = X0; x < X1; x += step) {
      const h00 = w.terrain(x, z), h10 = w.terrain(x + step, z), h01 = w.terrain(x, z + step);
      const cross = (ha, hb) => (ha < lv && hb >= lv) || (ha >= lv && hb < lv);
      if (cross(h00, h10)) { c.moveTo(X(x), Y(z)); c.lineTo(X(x + step), Y(z)); }
      if (cross(h00, h01)) { c.moveTo(X(x), Y(z)); c.lineTo(X(x), Y(z + step)); }
    }
    c.stroke();
  }
  c.restore();
  // 20m 网格
  c.strokeStyle = 'rgba(255,255,255,0.08)'; c.lineWidth = 1;
  for (let x = -180; x <= 180; x += 20) { c.beginPath(); c.moveTo(X(x), Y(Z0)); c.lineTo(X(x), Y(Z1)); c.stroke(); }
  for (let z = -100; z <= 100; z += 20) { c.beginPath(); c.moveTo(X(X0), Y(z)); c.lineTo(X(X1), Y(z)); c.stroke(); }
  c.fillStyle = 'rgba(220,230,240,0.55)'; c.font = '11px sans-serif';
  for (let x = -180; x <= 180; x += 40) c.fillText(String(x), X(x) - 8, Y(Z1) + 16);
  for (let z = -100; z <= 100; z += 40) c.fillText(String(z), M.l - 34, Y(z) + 4);
  // 路线（外环/快线/侧向）
  const drawRoute = (ax, az, bi, color, width, dash) => {
    const r = w.path(ax, az, bi); if (!r.length) return;
    c.save(); c.strokeStyle = color; c.lineWidth = width; c.setLineDash(dash || []);
    c.beginPath(); c.moveTo(X(ax), Y(az)); r.forEach((q) => c.lineTo(X(q.x), Y(q.z))); c.stroke(); c.restore();
  };
  drawRoute(pts[0].x, pts[0].z, 1, '#f5e26b', 3.2, []);
  drawRoute(pts[1].x, pts[1].z, 4, '#f5e26b', 3.2, []);
  drawRoute(pts[0].x, pts[0].z, 3, '#ff9b52', 3.2, []);
  drawRoute(pts[3].x, pts[3].z, 4, '#ff9b52', 3.2, []);
  drawRoute(pts[0].x, pts[0].z, 2, '#6fd3ff', 3.4, []);
  drawRoute(pts[2].x, pts[2].z, 4, '#6fd3ff', 3.4, []);
  drawRoute(pts[1].x, pts[1].z, 2, '#b2f08a', 2.4, [7, 5]);
  drawRoute(pts[3].x, pts[3].z, 2, '#b2f08a', 2.4, [7, 5]);
  // 主桥与南便桥标注
  c.strokeStyle = '#fff2d0'; c.lineWidth = 5; c.beginPath(); c.moveTo(X(-22), Y(-12.4)); c.lineTo(X(23), Y(-7.5)); c.stroke();
  c.lineWidth = 3.6; c.beginPath(); c.moveTo(X(-56.5), Y(57)); c.lineTo(X(-35.5), Y(57)); c.stroke();
  // 基地
  for (const [bx, bz, nm] of [[-161, 19, '蓝方西营'], [161, -18, '红方东营']]) {
    c.fillStyle = '#0e1a24'; c.beginPath(); c.roundRect(X(bx) - 34, Y(bz) - 13, 68, 26, 7); c.fill();
    c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 12px sans-serif'; c.textAlign = 'center'; c.fillText(nm, X(bx), Y(bz) + 4); c.textAlign = 'left';
  }
  // 据点
  pts.forEach((p) => {
    c.fillStyle = '#10202c'; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(X(p.x), Y(p.z), 16, 0, Math.PI * 2); c.fill(); c.stroke();
    c.fillStyle = '#fff'; c.font = 'bold 18px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(p.id, X(p.x), Y(p.z) + 1);
    c.textBaseline = 'alphabetic'; c.font = 'bold 13px sans-serif'; c.fillStyle = '#0e1a24';
    const label = p.id + ' ' + (({ A: '河谷镇', B: '山腰泵站', C: '断桥海关', D: '铁路货场', E: '采石场' })[p.id] || p.desc || ''), tw = c.measureText(label).width + 12;
    c.fillStyle = 'rgba(244,240,228,0.92)'; c.beginPath(); c.roundRect(X(p.x) - tw / 2, Y(p.z) - 46, tw, 22, 6); c.fill();
    c.fillStyle = '#1b252d'; c.fillText(label, X(p.x), Y(p.z) - 31);
  });
  // 标题/图例/比例尺
  c.textAlign = 'left'; c.fillStyle = '#ffffff'; c.font = 'bold 24px sans-serif'; c.fillText('《断岭边境》007《边境界》· 环脊五据点总图', M.l, 32);
  c.font = '13px sans-serif'; c.fillStyle = '#b8c6d2'; c.fillText('主体可玩 x±176 / z±108 · 等值线 4m/12m · 网格 20m · 路线为运行时寻路实际节点', M.l, 52);
  const leg = [['#f5e26b', '北/东外环 A—B—E'], ['#ff9b52', '南/西外环 A—D—E'], ['#6fd3ff', '快线 A—C—E'], ['#b2f08a', '错位侧入 B—C / D—C']];
  leg.forEach(([col, txt], i) => { c.strokeStyle = col; c.lineWidth = 4; c.beginPath(); c.moveTo(W - 330, 28 + i * 20); c.lineTo(W - 300, 28 + i * 20); c.stroke(); c.fillStyle = '#e8eef4'; c.font = '12px sans-serif'; c.fillText(txt, W - 290, 32 + i * 20); });
  // 比例尺 50m
  const bar = 50 / (X1 - X0) * (W - M.l - M.r);
  c.fillStyle = '#fff'; c.fillRect(M.l, H - 30, bar, 6); c.fillStyle = 'rgba(0,0,0,0.5)'; c.fillRect(M.l + bar / 2, H - 30, bar / 2, 6);
  c.fillStyle = '#fff'; c.font = '12px sans-serif'; c.fillText('0', M.l - 3, H - 36); c.fillText('25', M.l + bar / 2 - 7, H - 36); c.fillText('50 m', M.l + bar - 10, H - 36);
  const mapPng = cv.toDataURL('image/png');
  // 剖面
  const profile = (nodes, labels) => {
    const samples = []; let total = 0;
    const mids = [0];
    for (let i = 0; i < nodes.length - 1; i++) {
      const [ax, az] = nodes[i], [bx, bz] = nodes[i + 1]; const len = Math.hypot(bx - ax, bz - az); const n = Math.ceil(len / 2);
      for (let k = 0; k <= n; k++) {
        if (i > 0 && k === 0) continue;
        const t = k / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t;
        const s = total + len * t; const ter = w.terrain(x, z); const br = w.bridge(x, z); const surf = br !== null && br > ter ? br : ter;
        samples.push({ s: +s.toFixed(1), x: +x.toFixed(1), z: +z.toFixed(1), ter: +ter.toFixed(2), surf: +surf.toFixed(2) });
      }
      total += len; mids.push(total);
    }
    // 在 C 之后至终点前找最低沟底
    let ch = { s: 0, ter: 99 };
    for (const p of samples) if (p.s > mids[1] - 12 && p.s < mids[1] + 55 && p.ter < ch.ter) ch = p;
    const defs = [{ s: 0, name: labels[0] }, { s: +mids[1].toFixed(1), name: labels[1] }, { s: ch.s, name: '溪沟底' }, { s: +total.toFixed(1), name: labels[2] }];
    return { defs, samples, length: +total.toFixed(1) };
  };
  const pBCD = profile([[pts[1].x, pts[1].z], [pts[2].x, pts[2].z], [pts[3].x, pts[3].z]], ['B 泵站', 'C 断桥', 'D 货场']);
  const pACE = profile([[pts[0].x, pts[0].z], [pts[2].x, pts[2].z], [pts[4].x, pts[4].z]], ['A 河谷镇', 'C 断桥', 'E 采石场']);
  return { mapPng, pBCD, pACE };
});
await browser.close(); srv.srv.close();
// 写总图
fs.writeFileSync(path.join(OUT, 'map-topdown.png'), Buffer.from(data.mapPng.split(',')[1], 'base64'));
// 写剖面 SVG
function profileSvg(prof, title, color) {
  const W = 1080, H = 360, M = { l: 56, t: 46, r: 24, b: 54 };
  const len = prof.length, maxH = 26, minH = 0;
  const X = (s) => M.l + (s / len) * (W - M.l - M.r);
  const Y = (h) => H - M.b - ((h - minH) / (maxH - minH)) * (H - M.t - M.b);
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`;
  out += `<rect width="${W}" height="${H}" fill="#101a22"/>`;
  out += `<text x="${M.l}" y="28" fill="#fff" font-family="sans-serif" font-size="18" font-weight="700">${title}</text>`;
  for (let h = 0; h <= 26; h += 4) { out += `<line x1="${M.l}" x2="${W - M.r}" y1="${Y(h)}" y2="${Y(h)}" stroke="rgba(255,255,255,.12)"/><text x="${M.l - 10}" y="${Y(h) + 4}" fill="#9fb0bd" font-size="11" text-anchor="end" font-family="sans-serif">${h}m</text>`; }
  const pathOf = (key) => prof.samples.map((p, i) => `${i ? 'L' : 'M'}${X(p.s).toFixed(1)},${Y(p[key]).toFixed(1)}`).join(' ');
  out += `<path d="${pathOf('ter')} L${X(len)},${Y(0)} L${X(0)},${Y(0)} Z" fill="rgba(126,160,96,.36)"/>`;
  out += `<path d="${pathOf('surf')}" fill="none" stroke="${color}" stroke-width="2.6"/>`;
  // 标记桥面段
  let bStart = -1;
  prof.samples.forEach((p, i) => {
    const on = p.surf - p.ter > 0.35;
    if (on && bStart < 0) bStart = p.s;
    if ((!on || i === prof.samples.length - 1) && bStart >= 0) {
      const bEnd = p.s; out += `<rect x="${X(bStart)}" y="${M.t}" width="${Math.max(2, X(bEnd) - X(bStart))}" height="${H - M.b - M.t}" fill="rgba(255,210,90,.12)"/><text x="${(X(bStart) + X(bEnd)) / 2}" y="${M.t + 14}" fill="#ffd868" font-size="11" text-anchor="middle" font-family="sans-serif">桥面</text>`; bStart = -1;
    }
  });
  for (const d of prof.defs) {
    if (d.s > len) continue;
    out += `<line x1="${X(d.s)}" x2="${X(d.s)}" y1="${M.t}" y2="${H - M.b}" stroke="rgba(255,255,255,.35)" stroke-dasharray="4 4"/>`;
    out += `<text x="${X(d.s)}" y="${M.t - 8}" fill="#e8eef4" font-size="12" text-anchor="middle" font-family="sans-serif">${d.name}</text>`;
  }
  const minV = Math.min(...prof.samples.map((p) => p.ter)), maxV = Math.max(...prof.samples.map((p) => p.surf));
  out += `<text x="${M.l}" y="${H - 20}" fill="#9fb0bd" font-size="11" font-family="sans-serif">水平距离 ${len}m（2m 采样） · 地形 ${minV.toFixed(1)}–${maxV.toFixed(1)}m · 橙色/蓝线为可站立表面（含桥面）</text>`;
  out += '</svg>'; return out;
}
fs.writeFileSync(path.join(OUT, 'profile-BCD.svg'), profileSvg(data.pBCD, '剖面 1 · B 山腰泵站 → C 断桥海关 → D 铁路货场', '#7ad7ff'));
fs.writeFileSync(path.join(OUT, 'profile-ACE.svg'), profileSvg(data.pACE, '剖面 2 · A 河谷镇 → C 断桥海关 → E 采石场', '#ffb36b'));
fs.writeFileSync(path.join(OUT, 'profiles.json'), JSON.stringify({ pBCD: data.pBCD, pACE: data.pACE }, null, 2));
console.log('map/profiles written; lengths', data.pBCD.length, data.pACE.length);
