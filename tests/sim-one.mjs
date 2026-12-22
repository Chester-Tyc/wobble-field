import { launchBrowser, runSeed, startStatic, DIST_NEW, DIST_OLD, SEEDS } from './sim-001e.mjs';
const which = process.argv[2] || 'new';
const seeds = process.argv[3] ? [Number(process.argv[3])] : [SEEDS[0]];
const browser = await launchBrowser();
const st = await startStatic(which === 'old' ? DIST_OLD : DIST_NEW);
console.log('mode', which, st.url);
for (const seed of seeds) {
  const t0 = Date.now();
  const r = await runSeed(browser, st.url, seed, 120);
  const s = { ...r, samples: undefined };
  s.stuckLog = s.stuckLog.slice(0, 8);
  console.log('seed', seed, 'ms', Date.now() - t0, JSON.stringify(s));
}
await browser.close();
st.srv.close();