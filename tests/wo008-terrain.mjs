// 临时地形探针：打印某区域高度/坡度（排查越野卡点）
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const srv = await startStatic(path.resolve('dist'));
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 640, height: 360 }, deviceScaleFactor: 1 });
await page.goto(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=42`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
const cx = Number(process.argv[2] ?? 104), cz = Number(process.argv[3] ?? 33);
const out = await page.evaluate(([cx, cz]) => {
  const w = window.__wobble;
  const g = (x, z) => +w.ground(x, z).toFixed(2);
  const rows = [];
  for (let z = cz - 12; z <= cz + 12; z += 3) {
    const row = [];
    for (let x = cx - 12; x <= cx + 12; x += 3) row.push(g(x, z));
    rows.push(row.join('\t'));
  }
  // 沿 x 方向最大坡度
  let maxS = 0, at = null;
  for (let z = cz - 15; z <= cz + 15; z += 1) for (let x = cx - 15; x <= cx + 15; x += 1) {
    const s = Math.abs(w.ground(x + 1, z) - w.ground(x - 1, z)) / 2;
    if (s > maxS) { maxS = s; at = [x, z]; }
  }
  return { rows, maxSlope: +maxS.toFixed(2), at };
}, [cx, cz]);
console.log(out.rows.join('\n'));
console.log('maxSlope', out.maxSlope, 'at', out.at);
await browser.close(); srv.srv.close();