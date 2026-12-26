// WOBBLE-008 调试：逐秒跟踪某小队的 ai 状态（卡点排查）
// 用法：node tests/wo008-debug.mjs [--seed 42] [--sq 6] [--sec 40]
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const args = Object.fromEntries(process.argv.slice(2).reduce((a, v, i, arr) => { if (v.startsWith('--')) a.push([v.slice(2), arr[i + 1] && !arr[i + 1].startsWith('--') ? arr[i + 1] : '1']); return a; }, []));
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
const errors = []; page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=${args.seed ?? 42}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const out = await page.evaluate(([SQ, SEC]) => {
  const w = window.__wobble, g = w.game;
  g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
  const sq = w.squads()[SQ];
  const ids = sq.memberIds.slice();
  const log = [];
  const dt = 1 / 30; const steps = Math.round(SEC / dt);
  for (let s = 1; s <= steps; s++) {
    g.updateSim(dt, g.time);
    if (s % 30 === 0) {
      const t = Math.round(g.time * 10) / 10;
      const cur = w.squads()[SQ];
      const rows = ids.map((id) => {
        const u = g.units.find((x) => x.id === id);
        const ai = u && u.ai;
        if (!u || !u.alive || !ai) return `${id}:dead`;
        const wp = ai.path[Math.min(ai.pathIdx, Math.max(0, ai.path.length - 1))];
        return `${id}@(${u.pos.x.toFixed(0)},${u.pos.z.toFixed(0)}) ${ai.mode} p${ai.pathIdx}/${ai.path.length} wp(${wp ? wp.x + ',' + wp.z : '-'}) stall${ai.stallT.toFixed(1)} ${ai.failReason || ''}${ai.offPath ? ' off' : ''}`;
      });
      log.push(`${t}s [sq${SQ} ${cur.tactic}${cur.offroad ? '/' + cur.approachKey : ''} task=${cur.task} tgt=${cur.targetPoint} hold=${cur.supportHoldUntil > g.time ? 1 : 0}] ${rows.join(' | ')}`);
    }
  }
  return log;
}, [Number(args.sq ?? 6), Number(args.sec ?? 40)]);
console.log(out.join('\n'));
if (errors.length) console.log('ERRORS', errors.slice(0, 3));
await browser.close(); srv.srv.close();