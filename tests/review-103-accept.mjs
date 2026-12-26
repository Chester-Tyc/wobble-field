// WOBBLE-103 验收：征服模式多种子双向对局（玩家留基地无敌不操作，纯 AI 对抗）
// 用法：node tests/review-103-accept.mjs [quick]
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';

const DIST = path.resolve('dist');
const OUT = path.resolve('shots/review-103');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (e) => errors.push(String(e.stack || e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });

const quick = process.argv.includes('quick');
const jobs = [];
if (quick) {
  jobs.push({ size: 16, seed: 42, swap: 0 }, { size: 16, seed: 42, swap: 1 }, { size: 24, seed: 42, swap: 0 });
} else {
  for (const seed of [42, 777, 160, 161, 240, 241]) for (const swap of [0, 1]) jobs.push({ size: 16, seed, swap });
  for (const seed of [42, 777]) for (const swap of [0, 1]) jobs.push({ size: 24, seed, swap });
}

const results = [];
for (const job of jobs) {
  const url = `${srv.url}/?map=ridge&size=${job.size}&nolock=1&adaptive=0&seed=${job.seed}&class=assault${job.swap ? '&swap=1' : ''}`;
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  await page.click('#btn-start');
  await page.waitForTimeout(700);
  const r = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    w.god(true);
    const sq0 = (g.aiCtx.squads ?? []).map((s) => ({ id: s.id, team: s.team, target: s.targetPoint, spawn: [Math.round(g.units[s.memberIds[0]].pos.x), Math.round(g.units[s.memberIds[0]].pos.z)] }));
    let samples = []; let simOut = null; try { simOut = w.sim(180, 1) || null; samples = simOut?.samples || []; } catch (err) { return { err: String(err && err.stack || err) }; }
    // 据点归属变化时间线
    const changes = [];
    let prev = (samples[0]?.owners ?? []).map((v) => (v === null || v === undefined ? null : v));
    for (const s of samples) {
      const cur = s.owners.map((v) => (v === null || v === undefined ? null : v));
      for (let i = 0; i < cur.length; i++) if (cur[i] !== prev[i]) changes.push({ t: Math.round(s.t), pt: 'ABCDE'[i], to: cur[i] === 0 ? 'B' : cur[i] === 1 ? 'R' : '-' });
      prev = cur;
    }
    const dl = (g.aiCtx.deathLog ?? []);
    const coords = { A: [-109, 12], B: [-22, -65], C: [-7, -5], D: [21, 70], E: [110, -12] };
    const bucket = { A: 0, B: 0, C: 0, D: 0, E: 0, field: 0 };
    for (const d of dl) {
      let best = 'field', bd = 35;
      for (const [k, [x, z]] of Object.entries(coords)) { const dd = Math.hypot(d.x - x, d.z - z); if (dd < bd) { bd = dd; best = k; } }
      bucket[best]++;
    }
    const last = samples[samples.length - 1];
    const stuck = simOut?.stuckLog ?? [];
    const last20 = samples.filter((s) => s.t >= 160);
    return {
      squads: sq0,
      deaths: dl.length,
      bucket,
      changes: changes.length, changeList: changes,
      routeFails: simOut?.stats?.routeFails ?? 0,
      stuckEvents: stuck.length,
      stuckSamples: samples.filter((s, i) => i > 0 && s.squads?.length && s.t % 10 === 0).length,
      finalOwner: last?.owners ?? null,
      finalTickets: last?.tickets?.map((v) => Math.round(v)) ?? null,
      state: g.state,
      sampleCount: samples.length,
      last20Units: last20.map((s) => s.units?.length ?? 0),
      logSum: { stuck: stuck.slice(0, 6) },
    };
  });
  results.push({ ...job, ...r });
  console.log(`${job.size}v${job.size} seed=${job.seed} swap=${job.swap} | deaths=${r.deaths} C=${r.bucket.C} (${Math.round(r.deaths ? r.bucket.C / r.deaths * 100 : 0)}%) B=${r.bucket.B} D=${r.bucket.D} A=${r.bucket.A} E=${r.bucket.E} fld=${r.bucket.field} | changes=${r.changes} routeFails=${r.routeFails} stuck=${r.stuckEvents} | tickets=${JSON.stringify(r.finalTickets)} owners=${JSON.stringify(r.finalOwner)} state=${r.state}`);
}
const summary = { generatedAt: new Date().toISOString(), jobs: results, errors };
fs.writeFileSync(path.join(OUT, quick ? 'accept-quick.json' : 'accept.json'), JSON.stringify(summary, null, 2));
console.log('errors:', errors.length, errors.slice(0, 3));
await browser.close();
srv.srv.close();