// WOBBLE-001E：新旧版同种子 6 局 120s 对比 + shots/m1e/analysis.json + 轨迹图
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, runSeed, SEEDS, DIST_NEW, DIST_OLD } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'shots', 'm1e');
fs.mkdirSync(OUT, { recursive: true });

const browser = await launchBrowser();
const result = { generatedAt: new Date().toISOString(), seeds: SEEDS, seconds: 120, old: [], new: [] };
for (const mode of ['old', 'new']) {
  const st = await startStatic(mode === 'old' ? DIST_OLD : DIST_NEW);
  for (const seed of SEEDS) {
    const t0 = Date.now();
    const r = await runSeed(browser, st.url, seed, 120);
    r.seed = seed;
    result[mode].push(r);
    console.log(`[${mode}] seed ${seed} ${Date.now() - t0}ms deaths=${r.deaths} caps=${r.captures.map(c => `${c.t}s:${c.point}:${c.team}`).join(',')} entry=${r.entrySwitches} stuck=${r.stuckEvents} flank=${r.flankDispatches} arr=${r.southFlankArrivals} rein=${r.reinforceEvents} guard=${r.guardAssigns} fc=${r.firstContactT}`);
  }
  st.srv.close();
}
await browser.close();

const sum = (arr, f) => arr.reduce((s, r) => s + (f(r) || 0), 0);
const avg = (arr, f) => Math.round((sum(arr, f) / arr.length) * 10) / 10;
const brief = (rows) => ({
  deathsAvg: avg(rows, r => r.deaths),
  deathsTotal: sum(rows, r => r.deaths),
  firstContactAvg: avg(rows, r => r.firstContactT),
  entrySwitchesAvg: avg(rows, r => r.entrySwitches),
  entrySwitchesTotal: sum(rows, r => r.entrySwitches),
  targetChangesAvg: avg(rows, r => r.targetChanges),
  stuckEventsTotal: sum(rows, r => r.stuckEvents),
  routeFailsTotal: sum(rows, r => r.routeFails),
  flankDispatchesTotal: sum(rows, r => r.flankDispatches),
  southFlankArrivalsTotal: sum(rows, r => r.southFlankArrivals),
  reinforceEventsTotal: sum(rows, r => r.reinforceEvents),
  guardAssignsTotal: sum(rows, r => r.guardAssigns),
  cCaptureTotal: sum(rows, r => r.captures.filter(c => c.point === 2).length),
  movesAvg: avg(rows, r => r.movingRatio),
});
const compact = (r) => ({
  seed: r.seed, duration: r.duration, ticketsEnd: r.ticketsEnd, ownersEnd: r.ownersEnd,
  captures: r.captures, deaths: r.deaths, deathsBlue: r.deathsBlue, deathsRed: r.deathsRed,
  firstContactT: r.firstContactT, firstShotAtPlayerT: r.firstShotAtPlayerT,
  cFirstContestT: r.cFirstContestT, cFirstCaptureT: r.cFirstCaptureT,
  blueDeathNearCBeforeCap: r.blueDeathNearCBeforeCap, redDeathNearCBeforeCap: r.redDeathNearCBeforeCap,
  entrySwitches: r.entrySwitches, targetChanges: r.targetChanges,
  stuckEvents: r.stuckEvents, stuckLog: r.stuckLog, routeFails: r.routeFails,
  flankDispatches: r.flankDispatches, southFlankArrivals: r.southFlankArrivals,
  guardAssigns: r.guardAssigns, reinforceEvents: r.reinforceEvents,
  reinforceLog: r.reinforceLog, flankLog: r.flankLog, southReach: r.southReach,
  maxCStall: r.maxCStall, squadsFinal: r.squadsFinal, sqTaskSeconds: r.sqTaskSeconds,
  movingRatio: r.movingRatio, errors: r.errors,
});
result.summary = { old: brief(result.old), new: brief(result.new) };

fs.writeFileSync(path.join(OUT, 'analysis.json'), JSON.stringify({
  generatedAt: result.generatedAt, seeds: result.seeds, seconds: result.seconds, summary: result.summary,
  old: result.old.map(compact), new: result.new.map(compact),
}, null, 2));

// ---- 轨迹图 SVG（每面板 1 局）：旧 101 / 新 101 / 旧 606 / 新 606 ----
const W = 640, H = 470, PAD = 26;
const plots = [
  ['old', 101, '旧版 001D · seed 101'], ['new', 101, '新版 001E · seed 101'],
  ['old', 606, '旧版 001D · seed 606'], ['new', 606, '新版 001E · seed 606'],
];
const pts = { B: [-18, -86], C: [0, 0], D: [18, 86], A: [-112, -6], E: [112, 8], Wbase: [-183, -4], Ebase: [183, 5] };
const getR = (mode, seed) => result[mode].find(r => r.seed === seed);
let svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1320" height="1040" viewBox="0 0 1320 1040" font-family="Microsoft YaHei, sans-serif">`;
svg += `<rect width="1320" height="1040" fill="#0e141b"/><text x="24" y="34" fill="#e8eef5" font-size="22" font-weight="700">WOBBLE-001E · 修复前后同种子轨迹对比（120s，蓝=0 队 / 红=1 队）</text>`;
svg += `<text x="24" y="58" fill="#8fa3b8" font-size="13">灰色圆=据点（B/C/D）· 虚线圆=C 争夺圈 · 折线=AI 单位 0.5s 轨迹采样（同种子下 Math.random 序列固定）</text>`;
plots.forEach(([mode, seed, title], idx) => {
  const col = idx % 2, row = Math.floor(idx / 2);
  const ox = 16 + col * 650, oy = 72 + row * 485;
  const r = getR(mode, seed);
  const sx = (x) => ox + (x + 205) / 410 * (W - PAD * 2) + PAD;
  const sy = (z) => oy + 28 + (z + 125) / 250 * (H - 70);
  svg += `<rect x="${ox}" y="${oy}" width="${W}" height="${H}" rx="10" fill="#141d27" stroke="#243244"/>`;
  svg += `<text x="${ox + 14}" y="${oy + 22}" fill="#dfe8f2" font-size="14" font-weight="600">${title}</text>`;
  svg += `<text x="${ox + 14}" y="${oy + H - 10}" fill="#8fa3b8" font-size="11">死亡 ${r.deaths} · 切入口 ${r.entrySwitches} · 卡住 ${r.stuckEvents} · 据点 ${r.captures.map(c => `${['B', 'C', 'D', 'A'][c.point] || c.point}:${c.team === 0 ? '蓝' : '红'}@${c.t}s`).join(' ') || '无'}</text>`;
  for (const [k, [px, pz]] of Object.entries(pts)) {
    svg += `<circle cx="${sx(px).toFixed(1)}" cy="${sy(pz).toFixed(1)}" r="${k === 'C' ? 10 : 6}" fill="none" stroke="${k === 'C' ? '#ffc857' : '#5f7388'}" stroke-width="${k === 'C' ? 2 : 1}"/>`;
    svg += `<text x="${(sx(px) + 8).toFixed(1)}" y="${(sy(pz) - 7).toFixed(1)}" fill="#a9bbcd" font-size="10">${k}</text>`;
  }
  // 轨迹
  const samples = r.samples || [];
  for (let u = 1; u < 24; u++) {
    let d = '';
    for (const s of samples) {
      const q = s.units[u];
      if (!q[2]) { if (d) d += ' M'; continue; }
      d += `${d.endsWith('M') || d === '' ? '' : 'L'}${sx(q[0]).toFixed(1)},${sy(q[1]).toFixed(1)} `;
    }
    const team = samples[0]?.units[u]?.[3] ?? 0;
    const deadT = samples.find(s => s.units[u] && !s.units[u][2])?.t;
    svg += `<path d="${d}" fill="none" stroke="${team === 0 ? '#4da3ff' : '#ff5c5c'}" stroke-width="1.1" opacity="${deadT ? 0.55 : 0.82}"/>`;
  }
  // 关键事件标记
  for (const c of r.captures) {
    const p = [[-18, -86], [0, 0], [18, 86], [0, 0]][c.point];
    svg += `<circle cx="${sx(p[0]).toFixed(1)}" cy="${sy(p[1]).toFixed(1)}" r="5" fill="${c.team === 0 ? '#4da3ff' : '#ff5c5c'}" opacity="0.9"/>`;
    svg += `<text x="${(sx(p[0]) + 10).toFixed(1)}" y="${(sy(p[1]) + 14).toFixed(1)}" fill="${c.team === 0 ? '#8cc4ff' : '#ff9898'}" font-size="10">${c.t}s</text>`;
  }
});
svg += `</svg>`;
fs.writeFileSync(path.join(OUT, 'trajectories.svg'), svg);

// 指标对比小图（SVG）
const b = result.summary;
const bars = [
  ['首接触时间(s)', b.old.firstContactAvg, b.new.firstContactAvg],
  ['人均死亡数', avg(result.old, r => r.deaths), avg(result.new, r => r.deaths)],
  ['平均切入口次数', avg(result.old, r => r.entrySwitches), avg(result.new, r => r.entrySwitches)],
  ['平均移动占比(%)', Math.round(b.old.movesAvg * 100), Math.round(b.new.movesAvg * 100)],
];
let ch = `<svg xmlns="http://www.w3.org/2000/svg" width="980" height="360" viewBox="0 0 980 360" font-family="Microsoft YaHei, sans-serif"><rect width="980" height="360" fill="#0e141b"/><text x="24" y="34" fill="#e8eef5" font-size="20" font-weight="700">WOBBLE-001E · 6 局同种子均值对比</text><rect x="700" y="14" width="12" height="12" fill="#7d8da0"/><text x="718" y="25" fill="#b9c7d6" font-size="12">旧版 001D</text><rect x="810" y="14" width="12" height="12" fill="#46c2a5"/><text x="828" y="25" fill="#b9c7d6" font-size="12">新版 001E</text>`;
bars.forEach(([name, o, n], i) => {
  const y = 78 + i * 66;
  const mx = Math.max(o, n, 1);
  ch += `<text x="24" y="${y + 12}" fill="#c9d6e3" font-size="13">${name}</text>`;
  ch += `<rect x="180" y="${y - 8}" width="${(o / mx) * 520}" height="16" rx="3" fill="#7d8da0"/><text x="${188 + (o / mx) * 520}" y="${y + 4}" fill="#cfdae6" font-size="12">${o}</text>`;
  ch += `<rect x="180" y="${y + 14}" width="${(n / mx) * 520}" height="16" rx="3" fill="#46c2a5"/><text x="${188 + (n / mx) * 520}" y="${y + 26}" fill="#bff0e4" font-size="12">${n}</text>`;
});
ch += `</svg>`;
fs.writeFileSync(path.join(OUT, 'metrics.svg'), ch);

console.log('SUMMARY', JSON.stringify(result.summary));
console.log('wrote', path.join(OUT, 'analysis.json'));