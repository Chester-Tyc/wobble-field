// WOBBLE-107：AI 战略策略对比实验（真实对局模拟）
// 用法：node tests/review-107-strategy-lab.mjs --presets=0,1,2,3 --seeds=42,777,160 --swaps=0,1 --sec=240 --mode=natural
// 结果逐行追加到 shots/review-107/runs.jsonl
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const arg = (k, d) => {
  const a = process.argv.find((s) => s.startsWith(`--${k}=`));
  return a ? a.slice(k.length + 3) : d;
};
const presets = arg('presets', '0,1,2,3').split(',');
const seeds = arg('seeds', '42,777,160').split(',').map(Number);
const swaps = arg('swaps', '0,1').split(',').map(Number);
const SEC = Number(arg('sec', '240'));
const MODE = arg('mode', 'natural');
const OUT = path.resolve('shots/review-107');
fs.mkdirSync(OUT, { recursive: true });
const outFile = path.join(OUT, 'runs.jsonl');

const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));

for (const preset of presets) {
  for (const seed of seeds) {
    for (const swap of swaps) {
      const t0 = Date.now();
      await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${seed}&class=assault${swap ? '&swap=1' : ''}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
      await page.evaluate((p) => window.__wobble.aiStrategy(p), preset);
      await page.click('#btn-start');
      // 立刻暂停实时循环，避免不同次运行因真实帧数不同导致初始状态不一致（对比实验降噪）
      await page.waitForTimeout(40);
      await page.evaluate(() => { try { window.__wobble.pause(); } catch {} });
      await page.waitForTimeout(30);
      const r = await page.evaluate(({ SEC, MODE }) => {
        const w = window.__wobble, g = w.game;
        w.god(true);
        w.teleport(-150, 60, 0);
        if (MODE === 'comeback') {
          // 强制红方劣势：蓝占 A/B/C/D，红仅 E；双方票数相同
          w.forceControl(0, 1); w.forceControl(1, 1); w.forceControl(2, 1); w.forceControl(3, 1); w.forceControl(4, -1);
          w.sim(2, 1);
        }
        const pts = w.points.map((p) => ({ id: p.id, x: p.x, z: p.z }));
        const sim = w.sim(SEC, 1);
        const S = sim.samples || [];
        const hold = { 0: [0, 0, 0, 0, 0], 1: [0, 0, 0, 0, 0] };
        const cNear = { 0: 0, 1: 0 }, tot = { 0: 0, 1: 0 };
        let over1 = 0, samples = 0; const over3 = { 0: 0, 1: 0 }; const over3Total = { x: 0 }; let reach2T = null; let ownSum = { 0: 0, 1: 0 };
        const majHist = {};
        let redRecoverT = null; // comeback：红方首次控 ≥3 点的时刻
        let blueHoldAll = 0;
        for (const s of S) {
          samples++;
          const own = [0, 0];
          for (let i = 0; i < 5; i++) {
            const o = s.owners[i];
            if (o === 0 || o === 1) { hold[o][i]++; own[o]++; }
          }
          majHist[`${own[0]}-${own[1]}`] = (majHist[`${own[0]}-${own[1]}`] || 0) + 1;
          if (MODE === 'comeback' && redRecoverT === null && own[1] >= 3) redRecoverT = s.t;
          if (own[0] >= 4) blueHoldAll++;
          let dup = false;
          ownSum[0] += own[0]; ownSum[1] += own[1];
          if (MODE === 'comeback' && reach2T === null && own[1] >= 2) reach2T = s.t;
          for (const team of [0, 1]) {
            const cnt = {};
            for (const q of s.squads || []) if (q.team === team && q.task !== 'guard') cnt[q.target] = (cnt[q.target] || 0) + 1;
            let mx = 0;
            for (const k of Object.keys(cnt)) { if (cnt[k] >= 2) dup = true; if (cnt[k] > mx) mx = cnt[k]; }
            if (mx >= 3) over3[team]++;
          }
          if (dup) over1++;
          for (const u of s.units || []) {
            if (!u[4]) continue;
            tot[u[1]]++;
            if (Math.hypot(u[2] - pts[2].x, u[3] - pts[2].z) < 45) cNear[u[1]]++;
          }
        }
        const last = S[S.length - 1] || {};
        const st = g.aiCtx?.stats || {};
        return {
          finalOwners: last.owners, tickets: last.tickets, state: g.state,
          hold, majHist,
          cShare: { 0: Math.round((cNear[0] / Math.max(1, tot[0])) * 1000) / 10, 1: Math.round((cNear[1] / Math.max(1, tot[1])) * 1000) / 10 },
          dupShare: Math.round((over1 / samples) * 1000) / 10, over3Share: Math.round((((over3[0] + over3[1]) / 2) / samples) * 1000) / 10, over3, ownSum, reach2T,
          attackTimeouts: st.attackTimeouts ?? 0, wipeRedistributions: st.wipeRedistributions ?? 0,
          routeFail: (sim.routeFailLog || []).length, stuck: (sim.stuckLog || []).length,
          redRecoverT, reach2T, blueHoldAllShare: Math.round((blueHoldAll / samples) * 1000) / 10,
          simLen: Math.round(sim.duration),
        };
      }, { SEC, MODE });
      const row = { preset, seed, swap, mode: MODE, sec: SEC, ...r, ms: Date.now() - t0 };
      fs.appendFileSync(outFile, JSON.stringify(row) + '\n');
      const tk = row.tickets || [0, 0];
      console.log(`[${MODE}] p=${preset} seed=${seed} swap=${swap} owners=${JSON.stringify(row.finalOwners)} tk=${JSON.stringify(tk)} cShare=${JSON.stringify(row.cShare)} dup=${row.dupShare}% over3=${row.over3Share}% timeouts=${row.attackTimeouts} wipes=${row.wipeRedistributions} rf=${row.routeFail} ${row.ms}ms`);
    }
  }
}
if (errors.length) console.log('PAGE ERRORS', errors.slice(0, 3));
await browser.close();
srv.srv.close();