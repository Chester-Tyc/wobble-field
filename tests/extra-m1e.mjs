// WOBBLE-001E 补充截图：A 出口山脊/塔尖、中路浅凹、北林伐木道、南线石桥/路牌 + C 连续争夺 3 帧 + 实跑整局（加速仿真）
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'm1e');
const st = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const ctx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 });
const page = await ctx.newPage();
const call = (name, ...args) => page.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
const snap = () => call('snapshot');
const sleep = (ms) => page.waitForTimeout(ms);
const lookAngles = (px, py, pz, tx, ty, tz) => {
  const dx = tx - px, dy = ty - py, dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};
const shot = async (name) => page.screenshot({ path: path.join(SHOTS, name), type: 'png' });
const shots = [];
const notes = { frames: [], match: null };

await page.goto(st.url + '/?nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
await sleep(600);
await page.click('#btn-start');
await sleep(600);
await call('god', true);

async function view(px, pz, tx, ty, tz, name, pitchOverride) {
  await call('teleport', px, pz);
  await sleep(180);
  const s = await snap();
  const eye = [s.player.pos[0], s.player.pos[1] + 1.62, s.player.pos[2]];
  const a = lookAngles(eye[0], eye[1], eye[2], tx, ty, tz);
  await call('look', a.yaw, pitchOverride ?? a.pitch);
  await sleep(420);
  await shot(name);
  shots.push(name);
}
// 08 A 出口：折线山脊挡住塔基/塔身，只露塔尖
await view(-98, -6, 0, 34, 4.6, '08-a-exit-ridge-tower-tip.png', 0.16);
// 09 中路浅凹地（西侧谷底看 C 方向）
await view(-78, 16, 0, 8, 0, '09-mid-hollow-road.png', 0.04);
// 10 北林下沉伐木道/倒木土坎
await view(-48, -88, -26, 2, -96, '10-north-forest-log-road.png', 0.02);
// 11 南线石桥与路牌（西侧桥头看向 C 侧后）
await view(-84, 44, -8, 4, 48, '11-south-flank-bridge-sign.png', 0.02);

// 12 C 连续争夺带时间 3 帧：把玩家放在 C 西肩，推进仿真直到 contested[2]
await view(-27, 8, 0, 6, 0, 'tmp.png', 0.02);
let found = false;
let simTime = 0;
for (let i = 0; i < 100; i++) {
  const r = await page.evaluate(() => { const out = window.__wobble.sim(1, 1, 1 / 30); return { t: out.duration, c: out.samples[out.samples.length - 1].contested[2], ctrl: out.samples[out.samples.length - 1].control[2], owners: out.samples[out.samples.length - 1].owners }; });
  simTime = r.t;
  if (r.c) {
    found = true;
    notes.frames.push({ t: r.t, control: r.ctrl, owners: r.owners });
    await sleep(180);
    await shot('12-c-contest-frame1.png'); shots.push('12-c-contest-frame1.png');
    for (let k = 2; k <= 3; k++) {
      const r2 = await page.evaluate(() => { const out = window.__wobble.sim(0.8, 1, 1 / 30); return { t: out.duration, ctrl: out.samples[out.samples.length - 1].control[2], c: out.samples[out.samples.length - 1].contested[2] }; });
      notes.frames.push({ t: r2.t, control: r2.ctrl, contested: r2.c });
      await sleep(120);
      await shot(`12-c-contest-frame${k}.png`); shots.push(`12-c-contest-frame${k}.png`);
    }
    break;
  }
}
notes.contestedFound = found;

// 13 实跑一局到结束（加速仿真，最多 600s）
await page.evaluate(() => { window.__wobble.restart(); window.__wobble.start(); });
await sleep(650);
await call('god', true);
let total = 0;
let last = null;
for (let i = 0; i < 12; i++) {
  const out = await page.evaluate(() => { const r = window.__wobble.sim(50, 1, 1 / 30); const sn = window.__wobble.snapshot(); const lastS = r.samples[r.samples.length - 1]; return { duration: r.duration, ticketsEnd: sn.tickets, ownersEnd: sn.pointOwner, state: sn.state, contestedC: lastS.contested[2] }; });
  total = out.duration;
  last = out;
  if (out.state === 'result' || out.ticketsEnd[0] <= 0 || out.ticketsEnd[1] <= 0) break;
}
notes.match = { ...last, full: last?.state === 'result' || (last?.ticketsEnd && Math.min(...last.ticketsEnd) <= 0) };
if (notes.match.full) {
  await sleep(400);
  await shot('13-full-match-result.png'); shots.push('13-full-match-result.png');
}
fs.writeFileSync(path.join(SHOTS, 'extra-report.json'), JSON.stringify({ shots, notes }, null, 2));
console.log(JSON.stringify({ shots, frames: notes.frames, match: notes.match && { t: notes.match.duration, tickets: notes.match.ticketsEnd, owners: notes.match.ownersEnd, state: notes.match.state, full: notes.match.full } }));
await browser.close();
st.srv.close();