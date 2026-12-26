// WOBBLE-107：汇总 shots/review-107/runs.jsonl（按 mode|preset 分组）
import fs from 'node:fs';
const file = process.argv[2] || 'shots/review-107/runs.jsonl';
const rows = fs.readFileSync(file, 'utf8').trim().split('\n').map((l) => JSON.parse(l));
const grp = {};
for (const r of rows) { const k = r.mode + '|p' + r.preset; (grp[k] = grp[k] || []).push(r); }
const avg = (a) => (a.length ? Math.round((a.reduce((s, v) => s + v, 0) / a.length) * 10) / 10 : 0);
const out = {};
for (const k of Object.keys(grp)) {
  const g = grp[k];
  const rec = g.filter((r) => r.redRecoverT !== null && r.redRecoverT !== undefined);
  out[k] = {
    n: g.length,
    tkDiffBlueMinusRed: avg(g.map((r) => (r.tickets?.[0] ?? 0) - (r.tickets?.[1] ?? 0))),
    blueWins: g.filter((r) => (r.tickets?.[0] ?? 0) > (r.tickets?.[1] ?? 0)).length,
    redReach2: g.filter((r) => r.reach2T !== null && r.reach2T !== undefined).length,
    redRecover3pt: rec.length, recoverTimes: rec.map((r) => r.redRecoverT),
    ownSecBlue: avg(g.map((r) => r.ownSum[0])), ownSecRed: avg(g.map((r) => r.ownSum[1])),
    cShareRedPct: avg(g.map((r) => r.cShare[1])), cShareBluePct: avg(g.map((r) => r.cShare[0])),
    over3RedPct: avg(g.map((r) => ((r.over3?.[1] ?? 0) / r.sec) * 100)),
    over3BluePct: avg(g.map((r) => ((r.over3?.[0] ?? 0) / r.sec) * 100)),
    attackTimeouts: avg(g.map((r) => r.attackTimeouts)),
    wipeRedistributions: avg(g.map((r) => r.wipeRedistributions)),
    routeFail: avg(g.map((r) => r.routeFail)),
    stuck: avg(g.map((r) => r.stuck)),
  };
  console.log(k, JSON.stringify(out[k]));
}
fs.writeFileSync('shots/review-107/summary.json', JSON.stringify(out, null, 2));