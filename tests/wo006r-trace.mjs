// 追踪指定小队成员逐秒位置，定位路线异常
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const srv = await startStatic(DIST); const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&adaptive=0&seed=777`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const out = await page.evaluate(() => {
  const w = window.__wobble, g = w.game; g.startGame(); g.debugGod(true); g.paused = false; g.state = 'playing'; g.timeScale = 1;
  const ids = [8, 9, 10, 11, 16, 17, 18, 19];
  const sq2 = w.squads().find((s) => s.id === 2);
  const meta = `nav58=${JSON.stringify(w.navNodes()[58])} sq2entry=${sq2.entryNode} route=${JSON.stringify(sq2.route.map((p) => [Math.round(p.x), Math.round(p.z)]))}`;
  const rows = [meta];
  for (let sec = 1; sec <= 36; sec++) {
    g.debugRunSim(1, 1, 1 / 30);
    const inf = w.aiInfo().filter((u) => ids.includes(u.id)).map((u) => `${u.id}:${u.alive ? '' : 'X'}${Math.round(u.x)},${Math.round(u.z)} ${u.mode} t${u.target}${u.enemy >= 0 ? '!' + u.enemy : ''}`);
    const u8 = g.units.find((q) => q.id === 8);
    const p8 = u8 && u8.ai ? u8.ai.path.slice(u8.ai.pathIdx, u8.ai.pathIdx + 2).map((p) => `${Math.round(p.x)},${Math.round(p.z)}`).join('>') : '';
    const sq = w.squads().filter((s) => [2, 4].includes(s.id)).map((s) => `s${s.id}(t${s.targetPoint} e${s.entryNode} a${Math.round(s.anchorX)},${Math.round(s.anchorZ)} rv${s.routeVersion} ${s.task})`).join(' ');
    rows.push(`${sec}s ${sq} | ${inf.join(' ')} | p8:${p8}`);
  }
  return rows;
});
console.log(out.join('\n'));
await browser.close(); srv.srv.close();