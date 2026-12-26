// WOBBLE-004 灰模比选证据：方案 A = 003A 现状（单桥/晚分叉）；方案 B = 004 三线展翼（实装）。
// 生成可复测对比 JSON + 两张灰模平面示意图（SVG/PNG）。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const BASE = path.resolve(ROOT, args.base || 'shots/ridge-004/baseline-003a/seed-42-swap-0.json');
const CUR = path.resolve(ROOT, args.current || 'shots/ridge-004/sim/seed-42-swap-0.json');
const OUT = path.resolve(ROOT, args.out || 'shots/ridge-004/gray');
fs.mkdirSync(OUT, { recursive: true });

const C = { x: -24, z: -8 };
function prefixShare(a, b) {
  let i = 0; while (i < Math.min(a.length, b.length) && Math.hypot(a[i][0] - b[i][0], a[i][1] - b[i][1]) < 1.8) i++;
  return { same: i, ratio: i / Math.max(1, Math.min(a.length, b.length)), splitAt: a[Math.min(i, a.length - 1)] };
}
// 从 C 终点往回数共同尾巴：不同出生锚点不影响，只看“进 C 前是否汇成同一条路/同一入口”。
function tailShare(a, b) {
  let i = 0; while (i < Math.min(a.length, b.length) && Math.hypot(a[a.length - 1 - i][0] - b[b.length - 1 - i][0], a[a.length - 1 - i][1] - b[b.length - 1 - i][1]) < 1.8) i++;
  return { same: i, ratio: i / Math.max(1, Math.min(a.length, b.length)), joinAt: a[Math.max(0, a.length - 1 - i)] };
}
function summarize(data) {
  const cs = data.initialSquads.filter((s) => s.targetPoint === 2);
  const byTeam = [0, 1].map((team) => {
    const list = cs.filter((s) => s.team === team);
    const keys = list.map((s) => s.approachKey || `entry:${s.entryNode}`);
    const entries = [...new Set(list.map((s) => s.entryNode))];
    let sharedTail = 0, minJoin = 999, maxJoin = 0;
    for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) {
      const ts = tailShare(list[i].route, list[j].route);
      if (ts.ratio > sharedTail) sharedTail = ts.ratio;
      const d = Math.hypot(ts.joinAt[0] - C.x, ts.joinAt[1] - C.z);
      if (d < minJoin) minJoin = d; if (d > maxJoin) maxJoin = d;
    }
    return { team, squads: list.length, keys, uniqueApproaches: new Set(keys).size, uniqueEntries: entries.length, maxPairwiseSharedTailRatio: Math.round(sharedTail * 100) / 100, earliestPairJoinDistFromC: minJoin === 999 ? null : Math.round(minJoin), latestPairJoinDistFromC: maxJoin ? Math.round(maxJoin) : null };
  });
  return { byTeam, routes: cs.map((s) => ({ id: s.id, team: s.team, key: s.approachKey || `entry:${s.entryNode}`, entry: s.entryNode, route: s.route })) };
}
const base = JSON.parse(fs.readFileSync(BASE, 'utf8'));
const cur = JSON.parse(fs.readFileSync(CUR, 'utf8'));
const A = summarize(base), B = summarize(cur);
const comparison = {
  title: 'WOBBLE-004 中段灰模双方案对比',
  schemeA: { name: '方案 A：003A 单主路过桥（对照基线，不采用）', source: path.relative(ROOT, BASE).replace(/\\/g, '/'), ...A,
    problems: ['C 点三支小队同入口/同路线（蓝 entry21 侧、红同入口），接火前不分兵', '高/低两路在 -33,-5 前共用接近段，桥头单一瓶颈；正面桥面可同时压制两队', '东岸/货场无独立集结和反绕线，丢桥方只能原路回流'] },
  schemeB: { name: '方案 B：004 三线展翼 + 东岸独立集结（实装采用）', source: path.relative(ROOT, CUR).replace(/\\/g, '/'), ...B,
    strengths: ['西侧在 rd_w1 分兵：正面 c_front / 高路 c_high / 低沟 c_low；低沟沿冲沟绕开 C_out', '高路经 B 泵站山肩 high_obs，只侧射 C/桥面，无法看穿低沟底或西侧复活区', '东侧 direct / east_stage / east_ford 三个入口，东岸集结台与 D 货场保留转场', 'LOS 采样（见 los-audit.json）：C 防区任一单点最多完整看穿 2 类入口；high_obs 看不到低沟/西侧出生点'] },
  decision: '采用方案 B。方案 A 保留为 003A 基线对照，不删除旧图/旧证据。',
  metrics: {
    A_uniqueApproachesPerTeam: A.byTeam.map((t) => t.uniqueApproaches),
    B_uniqueApproachesPerTeam: B.byTeam.map((t) => t.uniqueApproaches),
    A_maxSharedTail: A.byTeam.map((t) => t.maxPairwiseSharedTailRatio),
    B_maxSharedTail: B.byTeam.map((t) => t.maxPairwiseSharedTailRatio),
    A_earliestPairJoinDistFromC: A.byTeam.map((t) => t.earliestPairJoinDistFromC),
    B_earliestPairJoinDistFromC: B.byTeam.map((t) => t.earliestPairJoinDistFromC),
  },
};
fs.writeFileSync(path.join(OUT, 'comparison.json'), JSON.stringify(comparison, null, 2));

function svgOf(data, title, subtitle) {
  const W = 1280, H = 760;
  const minX = -245, maxX = 245, minZ = -150, maxZ = 150;
  const s = Math.min((W - 60) / (maxX - minX), (H - 110) / (maxZ - minZ));
  const px = (x) => W / 2 + (x - (minX + maxX) / 2) * s;
  const pz = (z) => H / 2 + 24 + (z - (minZ + maxZ) / 2) * s;
  const pts = data.worldPts || [{ id: 'A', x: -148, z: 31 }, { id: 'B', x: -52, z: -82 }, { id: 'C', x: -24, z: -8 }, { id: 'D', x: 45, z: 83 }, { id: 'E', x: 150, z: -24 }];
  const L = [];
  L.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">`);
  L.push(`<defs><pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#263243" stroke-width="1"/></pattern></defs>`);
  L.push(`<rect width="100%" height="100%" fill="#111820"/><rect width="100%" height="100%" fill="url(#grid)"/>`);
  // 灰模地形色块（只用平面几何示意，不冒充实机截图）
  L.push(`<path d="M60 180 L360 120 L520 300 L470 470 L180 520 L60 360Z" fill="#252d34" stroke="#3a4654" stroke-width="2"/>`);
  L.push(`<path d="M500 270 L850 250 L1010 360 L880 520 L560 500Z" fill="#202a31" stroke="#3a4654" stroke-width="2"/>`);
  L.push(`<path d="M690 360 Q760 440 700 550 L650 540 Q700 440 650 360Z" fill="#2c3a45" opacity="0.9"/>`);
  L.push(`<text x="30" y="38" fill="#eef5ff" font-size="23" font-weight="800">${title}</text><text x="30" y="64" fill="#8aa0b8" font-size="14">${subtitle}</text>`);
  // A/B/C/D/E
  for (const p of pts) {
    L.push(`<circle cx="${px(p.x).toFixed(1)}" cy="${pz(p.z).toFixed(1)}" r="18" fill="none" stroke="#ffd24a" stroke-width="2" opacity="0.8"/><text x="${(px(p.x) + 22).toFixed(1)}" y="${(pz(p.z) + 5).toFixed(1)}" fill="#ffd24a" font-size="17" font-weight="800">${p.id}</text>`);
  }
  const cs = data.initialSquads.filter((x) => x.targetPoint === 2);
  const palette = ['#5da4ff', '#7fe3ff', '#a6b8ff', '#ff685c', '#ffb36a', '#ff8fd1', '#c8e36b'];
  const used = {};
  for (const sq of cs) {
    const key = `${sq.team}:${sq.approachKey || sq.entryNode}`;
    const col = sq.team === 0 ? ['#4da3ff', '#6ed8ff', '#9db2ff'][Object.keys(used).filter((k) => k.startsWith('0:')).length % 3] : ['#ff6b5e', '#ffb057', '#ff9ad5'][Object.keys(used).filter((k) => k.startsWith('1:')).length % 3];
    used[key] = 1;
    const ptsStr = sq.route.map(([x, z]) => `${px(x).toFixed(1)},${pz(z).toFixed(1)}`).join(' ');
    L.push(`<polyline points="${ptsStr}" fill="none" stroke="${col}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round" opacity="0.92"/>`);
    for (let i = 1; i < sq.route.length; i += Math.max(1, Math.floor(sq.route.length / 4))) {
      const [x0, z0] = sq.route[i - 1], [x1, z1] = sq.route[i];
      const mx = (px(x0) + px(x1)) / 2, mz = (pz(z0) + pz(z1)) / 2;
      const ang = Math.atan2(pz(z1) - pz(z0), px(x1) - px(x0)) * 180 / Math.PI;
      L.push(`<polygon points="0,-6 12,0 0,6" fill="${col}" transform="translate(${mx.toFixed(1)},${mz.toFixed(1)}) rotate(${ang.toFixed(1)})"/>`);
    }
    const last = sq.route[sq.route.length - 1];
    L.push(`<text x="${(px(last[0]) + 10).toFixed(1)}" y="${(pz(last[1]) - 12 - (Object.keys(used).length % 4) * 14).toFixed(1)}" fill="${col}" font-size="12" font-weight="700">${sq.team === 0 ? '蓝' : '红'}sq${sq.id} ${sq.approachKey || 'entry' + sq.entryNode}</text>`);
  }
  L.push(`</svg>`);
  return L.join('\n');
}
const svgA = svgOf(base, 'WOBBLE-004 灰模方案 A（003A 单主流线·未采用）', '三支 C 进攻队同入口/共用接近段 → 桥头单一瓶颈；仅作基线对照');
const svgB = svgOf(cur, 'WOBBLE-004 灰模方案 B（三线展翼 + 东岸集结·实装采用）', '蓝：正面 / 高路 / 低沟；红：direct / east_stage / east_ford；rd_w1 与 east_stage 分兵');
fs.writeFileSync(path.join(OUT, 'plan-a.svg'), svgA);
fs.writeFileSync(path.join(OUT, 'plan-b.svg'), svgB);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 760 } });
for (const [name, svg] of [['plan-a', svgA], ['plan-b', svgB]]) {
  await page.setContent(`<html><body style="margin:0;background:#111820">${svg}</body></html>`);
  await page.screenshot({ path: path.join(OUT, `${name}.png`) });
}
await browser.close();
console.log('WOBBLE-004 gray comparison done:', OUT, JSON.stringify(comparison.metrics));