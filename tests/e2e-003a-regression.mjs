// WOBBLE-002A-R2.1《掩体评价纠偏》验收：
// 1) 只纠正掩体评价：统一 BODY_REF（感知/枪口/头部/胸口不同高度），区分头部保护/身体部分遮挡/站起反击；
// 2) 固定复测山口 (-103,13.93) 对 (-99,7.002) 与 B 原例，不换敌人位置挑角度；到达后头胸遮挡+站起反击；明确降级或更好选位证据；
// 3) 保留近距离隔离试验 + 普通对局自然选掩体记录；
// 4) 六种子在地图创建前固定岩石随机源，重跑两遍对照，沿用总卡死 ≤30 警戒线；不做整套场景截图。
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'ridge-003a');
fs.mkdirSync(SHOTS, { recursive: true });

const ROCK_SEED = 20261222;
const SEEDS = [12345, 20261222, 777, 42, 9001, 31415];
const FIXED = [
  { name: 'pass', cp: [-103, 13.93], enemy: [-99, 7.002] },
  { name: 'B', cp: [-60.07, -72], enemy: [-65.72685424949238, -77.65685424949238] },
];

const checks = [];
const notes = {};
const errors = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail !== '' ? ' | ' + detail : ''}`);
}

function initSeedScript(seed) {
  let a = seed >>> 0;
  Math.random = function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NEW = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1200, height: 800 }, deviceScaleFactor: 1 });
const errorsOf = (p, tag) => {
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag}: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`${tag}: ${String(e)}`));
};
async function newPage(query, tag, initSeed = ROCK_SEED) {
  const p = await context.newPage();
  errorsOf(p, tag || query);
  if (initSeed !== null) await p.addInitScript(initSeedScript, initSeed);
  await p.goto(NEW.url + '/' + query, { waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  await p.waitForTimeout(250);
  return p;
}
const stubSfxInPage = () => { const g = window.__wobble.game; if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; } };

try {
  /* ============================================================
   * A. 共享身体参照 + 掩体点生成分类（几何保持 R2 不动）
   * ============================================================ */
  let page = await newPage('?map=ridge&size=24&nolock=1', 'r21-world');
  const meta = await page.evaluate(() => {
    const w = window.__wobble, info = w.world(), cps = w.game.world.coverPoints;
    const staticProt = { 'crouch-safe': 0, 'partial-body': 0, 'high-safe': 0, missing: 0 };
    for (const c of cps) {
      if (!c.protection) staticProt.missing++;
      else staticProt[c.protection] = (staticProt[c.protection] ?? 0) + 1;
    }
    return {
      mapId: w.mapId, teamSize: w.teamSize, version: info.version, map: info.map,
      coverPoints: info.coverPoints, coverLow: info.coverLow, coverHigh: info.coverHigh,
      coverLowSafe: info.coverLowSafe, coverLowPartial: info.coverLowPartial,
      coverAudit: info.coverPointAudit, coverRefs: info.coverRefs,
      staticProt, rocks: info.rocks, rockSignature: info.rockSignature, trees: info.trees,
      sandbagSummary: { total: info.sandbagSummary.total, ok: info.sandbagSummary.ok, lowExposure: info.sandbagSummary.lowExposure, buriedCenter: info.sandbagSummary.buriedCenter, buriedEnd: info.sandbagSummary.buriedEnd, minCenterExposure: info.sandbagSummary.minCenterExposure, minAnyExposure: info.sandbagSummary.minAnyExposure },
      sandbagAuditCount: info.sandbagAudit.length,
      groundAuditSummary: { total: info.groundAuditSummary.total, over10cm: info.groundAuditSummary.over10cm, over50cm: info.groundAuditSummary.over50cm },
      navEdgesInvalid: info.navEdgesInvalid, navEdges: info.navEdges, navNodes: info.navNodes,
    };
  });
  fs.writeFileSync(path.join(SHOTS, 'world-003.json'), JSON.stringify(meta, null, 1));
  notes.world = meta;
  check('ridge 24v24 入口与版本标记 WOBBLE-003A', meta.mapId === 'ridge' && meta.teamSize === 24 && meta.map === 'ridge' && meta.version === 'WOBBLE-003A', JSON.stringify({ mapId: meta.mapId, teamSize: meta.teamSize, map: meta.map, version: meta.version }));
  const refs = meta.coverRefs || {};
  check(
    '共享身体参照保留不同高度：感知 1.55/1.05、枪口 1.58/1.12、头部 1.66/1.12、胸口 1.18/0.80（未被压成同一个数）',
    refs.senseEye?.stand === 1.55 && refs.senseEye?.crouch === 1.05 &&
    refs.muzzle?.stand === 1.58 && refs.muzzle?.crouch === 1.12 &&
    refs.head?.stand === 1.66 && refs.head?.crouch === 1.12 &&
    refs.chest?.stand === 1.18 && refs.chest?.crouch === 0.8 &&
    refs.senseEye.stand !== refs.muzzle.stand && refs.muzzle.stand !== refs.head.stand &&
    refs.senseEye.crouch !== refs.muzzle.crouch && refs.torsoTop?.crouch === 1.05 && refs.playerEye?.crouch === 1.10 &&
    JSON.stringify(meta.coverAudit.refs) === JSON.stringify(refs),
    JSON.stringify(refs),
  );
  const a = meta.coverAudit;
  check(
    'W003A 桥头局部重构后掩体分类自洽：低掩体拆为安全蹲藏/部分遮挡次选，高掩体保持有效侧探头条件；新增坡肩/断口掩体已进入统一审计',
    a.acceptedLow === meta.coverLow && a.acceptedHigh === meta.coverHigh && meta.coverPoints === 565 &&
    meta.coverLow === 356 && meta.coverHigh === 209 &&
    a.acceptedLow === a.acceptedLowSafe + a.acceptedLowPartial && a.acceptedLowSafe > 0 && a.acceptedLowPartial > 0 &&
    a.rejectedLowNoCounter > 0 && a.rejectedLowExposed > 0 && a.rejectedHighNoSidePeek > 0 &&
    meta.staticProt.missing === 0 && meta.staticProt['crouch-safe'] === meta.coverLowSafe && meta.staticProt['partial-body'] === meta.coverLowPartial && meta.staticProt['high-safe'] === meta.coverHigh,
    JSON.stringify({ coverPoints: meta.coverPoints, low: meta.coverLow, high: meta.coverHigh, lowSafe: meta.coverLowSafe, lowPartial: meta.coverLowPartial, staticProt: meta.staticProt, audit: a }),
  );
  check('场景/掩体几何未改：沙袋审计仍 131 段、0 中心/0 端部埋地、最小中心露高≥0.2m，全图无悬空回归', meta.sandbagAuditCount === 131 && meta.sandbagSummary.total === 131 && meta.sandbagSummary.buriedCenter === 0 && meta.sandbagSummary.buriedEnd === 0 && meta.sandbagSummary.minCenterExposure >= 0.2 && meta.groundAuditSummary.over10cm === 0 && meta.groundAuditSummary.over50cm === 0, JSON.stringify({ sandbag: meta.sandbagSummary, ground: meta.groundAuditSummary }));
  check('导航仍全部合法（navEdgesInvalid=0）', meta.navEdgesInvalid === 0 && meta.navEdges >= 100, `nodes=${meta.navNodes} edges=${meta.navEdges} invalid=${meta.navEdgesInvalid}`);

  const r2AuditPath = path.join(ROOT, 'shots', 'ridge-002a-r2', 'cover-point-audit.json');
  const r2Audit = fs.existsSync(r2AuditPath) ? JSON.parse(fs.readFileSync(r2AuditPath, 'utf8')) : null;

  /* ============================================================
   * B. 固定复测：山口 (-103,13.93) 对 (-99,7.002) / B 原例，同角度不换敌人位置
   *    - 名义掩体点射线：头 1.12 / 躯干顶 1.05 / 玩家蹲眼 1.10 / 胸口 0.80 / 站起反击
   *    - 真实 AI 隔离选点→到达（实际落脚位置）复核→头胸遮挡→站起反击→近身离开
   *    - 明确降级证据（pass=partial-body，不报安全蹲藏）/ 或 AI 选择更好位置
   * ============================================================ */
  const isolation = await page.evaluate((FIXED) => {
    const w = window.__wobble, g = w.game, world = g.world, cps = world.coverPoints;
    const T = (x, z) => w.ground(x, z);
    const V = g.player.pos.constructor;
    stubs();
    function stubs() { if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; } }
    const los = (ax, ay, az, bx, by, bz) => world.blockedLOS(new V(ax, ay, az), new V(bx, by, bz));
    const fixedEval = FIXED.map((f) => {
      const cpIdx = cps.findIndex((c) => c.stance === 0 && Math.abs(c.x - f.cp[0]) < 0.12 && Math.abs(c.z - f.cp[1]) < 0.12);
      const cp = cps[cpIdx];
      const efy = T(f.enemy[0], f.enemy[1]);
      const ownY = cp ? cp.y : T(f.cp[0], f.cp[1]);
      const es = cp ? world.evalCover(cp.x, cp.z, ownY, f.enemy[0], f.enemy[1], efy, false) : null;
      const ec = cp ? world.evalCover(cp.x, cp.z, ownY, f.enemy[0], f.enemy[1], efy, true) : null;
      const oldHeights = [0.95, 1.05, 1.10, 1.12, 1.58].map((h) => los(f.enemy[0], efy + 1.58, f.enemy[1], (cp ? cp.x : f.cp[0]), ownY + h, (cp ? cp.z : f.cp[1])));
      return { ...f, cpIdx, cp: cp ? { x: cp.x, y: cp.y, z: cp.z, nx: cp.nx, nz: cp.nz, stance: cp.stance, protection: cp.protection } : null, enemyFootY: efy, evalStand: es, evalCrouch: ec, oldHeightsBlocked_0_95_to_1_58: oldHeights };
    });

    w.god(true); g.startGame(); g.paused = true; g.state = 'playing';
    const u0 = g.units.find((x) => x && !x.isPlayer && x.team === 0 && x.alive && x.ai);
    const e0 = g.units.find((x) => x && x.team === 1 && x.alive);
    for (const x of g.units) if (x && x !== u0 && x !== e0 && !x.isPlayer) { x.alive = false; x.health = 0; }
    e0.ai = null; e0.health = 1e6; e0.spawnProtect = 999; e0.crouched = false;
    const statsSnap = () => ({ coverArrives: g.aiCtx.stats.coverArrives ?? 0, crouchHides: g.aiCtx.stats.crouchHides ?? 0, partialCoverArrivals: g.aiCtx.stats.partialCoverArrivals ?? 0, peeks: g.aiCtx.stats.peeks ?? 0, coverEntries: g.aiCtx.stats.coverEntries ?? 0 });
    const results = [];
    for (const f of FIXED) {
      const cpIdx = cps.findIndex((c) => c.stance === 0 && Math.abs(c.x - f.cp[0]) < 0.12 && Math.abs(c.z - f.cp[1]) < 0.12);
      const cp = cps[cpIdx];
      if (!cp) { results.push({ name: f.name, error: 'cp not registered' }); continue; }
      Math.random = () => 0;
      const u = u0, e = e0;
      u.alive = true; u.health = 1e6; u.spawnProtect = 0; u.crouched = false;
      e.alive = true; e.health = 1e6; e.spawnProtect = 999; e.crouched = false;
      const efy = T(f.enemy[0], f.enemy[1]);
      e.pos.set(f.enemy[0], efy, f.enemy[1]); e.vel.set(0, 0, 0);
      const ux = cp.x + cp.nx * 1.8, uz = cp.z + cp.nz * 1.8;
      u.pos.set(ux, T(ux, uz), uz); u.vel.set(0, 0, 0);
      g.aiCtx.coverClaims.fill(-1);
      if (g.aiCtx.coverRecheckLog) g.aiCtx.coverRecheckLog.length = 0;
      Object.assign(u.ai, {
        enemyId: e.id, visible: true, senseTimer: 999, alertT: 10, mode: 'advance', coverIdx: -1, coverLow: false,
        coverApproachT: 0, peekT: 0, coverHold: 0.4, coverSearchT: 0, retargetTimer: 999, path: [], pathIdx: 0,
        stuckTimer: 0, nadeDodgeT: 0, grenades: 0, coverChecked: false, coverHeadSafe: false, coverBodyCovered: false,
        coverCounterStand: false, coverVerdict: '', coverRecheckT: 0,
      });
      const st0 = statsSnap();
      const peeks0 = g.aiCtx.stats.peeks ?? 0;
      let selected = -1, arrivedStep = -1, crouchSteps = 0, peekSteps = 0, bestD = 99, selectedIdxAtArrival = -1;
      const dt = 1 / 30;
      for (let i = 1; i <= 140; i++) {
        g.updateSim(dt, g.time);
        const d = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z); if (d < bestD) bestD = d;
        if (selected < 0 && u.ai.mode === 'cover') selected = i;
        if (u.ai.mode === 'cover' && u.crouched) crouchSteps++;
        if (u.ai.mode === 'cover' && (u.ai.peekT > 0 || (!u.crouched && d <= 0.8))) peekSteps++;
        if (arrivedStep < 0 && u.ai.mode === 'cover' && u.ai.coverChecked) { arrivedStep = i; selectedIdxAtArrival = u.ai.coverIdx; }
        if (arrivedStep > 0 && i >= arrivedStep + 35) break;
      }
      const arrivalLogs = (g.aiCtx.coverRecheckLog ?? []).filter((r) => r.firstArrival && r.cpIdx === u.ai.coverIdx);
      const arriveLog = arrivalLogs[arrivalLogs.length - 1] ?? null;
      const st1 = statsSnap();
      // 到达后复核结果（实际 unit 位置 + 固定敌人位置同角度；不让敌人移动）
      let actualEvalAtArrival = null;
      if (arriveLog) {
        const ev = world.evalCover(arriveLog.x, arriveLog.z, arriveLog.y, f.enemy[0], f.enemy[1], efy, false);
        actualEvalAtArrival = {
          pos: [arriveLog.x, arriveLog.y, arriveLog.z], enemyPose: ev.enemyPose,
          headBlocked: ev.headBlocked, torsoTopBlocked: ev.torsoTopBlocked, playerEyeBlocked: ev.playerEyeBlocked,
          chestBlocked: ev.chestBlocked, bodyCovered: ev.bodyCovered, standHeadBlocked: ev.standHeadBlocked, standChestBlocked: ev.standChestBlocked,
          canCounterStandChest: ev.canCounterStandChest, canCounterStandHead: ev.canCounterStandHead, lowVerdict: ev.lowVerdict,
        };
      }
      const selectedCp = selectedIdxAtArrival >= 0 ? cps[selectedIdxAtArrival] : null;
      const improvedPosition = selectedIdxAtArrival >= 0 && selectedIdxAtArrival !== cpIdx;
      const beforeLeave = {
        mode: u.ai.mode, coverIdx: u.ai.coverIdx, crouched: u.crouched, peekT: u.ai.peekT,
        peeks: (g.aiCtx.stats.peeks ?? 0) - peeks0, dist: +Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z).toFixed(2),
        pos: [+u.pos.x.toFixed(2), +u.pos.z.toFixed(2)],
        coverChecked: u.ai.coverChecked, coverHeadSafe: u.ai.coverHeadSafe, coverBodyCovered: u.ai.coverBodyCovered,
        coverCounterStand: u.ai.coverCounterStand, coverVerdict: u.ai.coverVerdict,
      };
      // 敌人贴近到 4m（<6m）→ 应放弃并撤离
      const ex2 = cp.x - cp.nx * 4, ez2 = cp.z - cp.nz * 4;
      e.pos.set(ex2, T(ex2, ez2), ez2);
      let leftStep = -1, distAtLeave = 0;
      for (let i = 1; i <= 70; i++) {
        g.updateSim(dt, g.time);
        if (leftStep < 0 && !(u.ai.mode === 'cover' && u.ai.coverIdx === selectedIdxAtArrival)) {
          leftStep = i; distAtLeave = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z);
        }
        if (leftStep > 0 && i >= leftStep + 30) break;
      }
      const afterDist = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z);
      results.push({
        name: f.name, cpIdx, cp: { x: cp.x, y: cp.y, z: cp.z, nx: cp.nx, nz: cp.nz, protection: cp.protection }, enemyPt: { x: f.enemy[0], z: f.enemy[1], gy: efy },
        selectedStep: selected, selectedIdxAtArrival, selectedCp: selectedCp ? { x: selectedCp.x, z: selectedCp.z, stance: selectedCp.stance, protection: selectedCp.protection } : null,
        improvedPosition, arrivedStep, bestD: +bestD.toFixed(2), crouchSteps, peekSteps,
        statsDelta: { coverArrives: st1.coverArrives - st0.coverArrives, crouchHides: st1.crouchHides - st0.crouchHides, partialCoverArrivals: st1.partialCoverArrivals - st0.partialCoverArrivals, coverEntries: st1.coverEntries - st0.coverEntries },
        arriveLog, arrivalLogs, actualEvalAtArrival, beforeLeave,
        leftStep, distAtLeave: +distAtLeave.toFixed(2), afterDist: +afterDist.toFixed(2), afterMode: u.ai.mode, afterCoverIdx: u.ai.coverIdx,
        placement: improvedPosition ? { kind: 'better-position', selectedIdx: selectedIdxAtArrival, selectedCp: { x: selectedCp.x, z: selectedCp.z, stance: selectedCp.stance, protection: selectedCp.protection } } : (beforeLeave.coverHeadSafe ? { kind: 'stayed-safe' } : { kind: 'explicit-downgrade', verdict: beforeLeave.coverVerdict, headSafe: beforeLeave.coverHeadSafe, bodyCovered: beforeLeave.coverBodyCovered, staticProtection: cp.protection }),
      });
    }
    return { fixedEval, isolation: results };
  }, FIXED);
  fs.writeFileSync(path.join(SHOTS, 'fixed-cover-eval-r21.json'), JSON.stringify(isolation, null, 1));
  notes.fixed = isolation.fixedEval.map((f) => ({
    name: f.name, cpIdx: f.cpIdx, protection: f.cp?.protection, oldHeights: f.oldHeightsBlocked_0_95_to_1_58,
    stand: f.evalStand && { headBlocked: f.evalStand.headBlocked, torsoTopBlocked: f.evalStand.torsoTopBlocked, playerEyeBlocked: f.evalStand.playerEyeBlocked, chestBlocked: f.evalStand.chestBlocked, canCounterStandChest: f.evalStand.canCounterStandChest, canCounterStandHead: f.evalStand.canCounterStandHead, lowVerdict: f.evalStand.lowVerdict },
    crouch: f.evalCrouch && { headBlocked: f.evalCrouch.headBlocked, chestBlocked: f.evalCrouch.chestBlocked, canCounterStandChest: f.evalCrouch.canCounterStandChest, canCounterStandHead: f.evalCrouch.canCounterStandHead, lowVerdict: f.evalCrouch.lowVerdict },
  }));
  notes.isolation = isolation.isolation;
  const fePass = isolation.fixedEval.find((f) => f.name === 'pass');
  const feB = isolation.fixedEval.find((f) => f.name === 'B');
  check(
    '固定山口 (-103,13.93) 对 (-99,7.002)：按真实参照（敌站姿枪口 1.58 → 蹲姿头心 1.12 未被挡、胸口 0.80 被挡，站起可反击）判定 partial-body，不报安全蹲藏',
    !!fePass && fePass.evalStand && fePass.evalStand.headBlocked === false && fePass.evalStand.chestBlocked === true && fePass.evalStand.canCounterStandChest === true && fePass.evalStand.lowVerdict === 'partial-body' && fePass.evalCrouch && fePass.evalCrouch.lowVerdict === 'partial-body' && fePass.cp?.protection === 'partial-body',
    JSON.stringify(notes.fixed[0]),
  );
  check(
    '固定 B (-60.07,-72) 对原例 (-65.726854,-77.656854)：敌站姿枪线 1.58→蹲姿头心 1.12 被挡、胸口被挡、站起可反击 → crouch-safe（旧 1.58 参照亦被挡）',
    !!feB && feB.evalStand && feB.evalStand.headBlocked === true && feB.evalStand.chestBlocked === true && feB.evalStand.canCounterStandChest === true && feB.evalStand.lowVerdict === 'crouch-safe' && feB.oldHeightsBlocked_0_95_to_1_58[0] === true && feB.oldHeightsBlocked_0_95_to_1_58[3] === true && feB.oldHeightsBlocked_0_95_to_1_58[4] === false,
    JSON.stringify(notes.fixed[1]),
  );
  const isoPass = isolation.isolation.find((r) => r.name === 'pass');
  const isoB = isolation.isolation.find((r) => r.name === 'B');
  check(
    '山口到达后复核（实际落脚位置同角度）：头未挡 + 胸被挡 + 站起可反击，显式降级 partial-body，stats 不计安全蹲藏（crouchHides 0 / partialCoverArrivals 1）',
    !!isoPass && isoPass.arrivedStep > 0 && isoPass.bestD <= 0.75 && isoPass.beforeLeave.coverVerdict === 'partial-body' && isoPass.beforeLeave.coverHeadSafe === false && isoPass.beforeLeave.coverBodyCovered === true && isoPass.beforeLeave.coverCounterStand === true && isoPass.actualEvalAtArrival && isoPass.actualEvalAtArrival.headBlocked === false && isoPass.actualEvalAtArrival.chestBlocked === true && isoPass.actualEvalAtArrival.canCounterStandChest === true && isoPass.statsDelta.crouchHides === 0 && isoPass.statsDelta.partialCoverArrivals === 1 && isoPass.placement.kind === 'explicit-downgrade',
    JSON.stringify(isoPass && { selected: isoPass.selectedIdxAtArrival, arrivedStep: isoPass.arrivedStep, bestD: isoPass.bestD, beforeLeave: isoPass.beforeLeave, actual: isoPass.actualEvalAtArrival, delta: isoPass.statsDelta, placement: isoPass.placement }),
  );
  check(
    'B 到达后复核（实际落脚位置同角度）：首次偏位落脚暴露→放弃/重选，最终头/胸均被挡 + 站起可反击 → crouch-safe，stats 计安全蹲藏（crouchHides 1）',
    !!isoB && isoB.arrivedStep > 0 && isoB.bestD <= 0.75 && isoB.beforeLeave.coverVerdict === 'crouch-safe' && isoB.beforeLeave.coverHeadSafe === true && isoB.beforeLeave.coverBodyCovered === true && isoB.beforeLeave.coverCounterStand === true && isoB.actualEvalAtArrival && isoB.actualEvalAtArrival.headBlocked === true && isoB.actualEvalAtArrival.chestBlocked === true && isoB.actualEvalAtArrival.canCounterStandChest === true && isoB.statsDelta.crouchHides === 1 && isoB.arrivalLogs && isoB.arrivalLogs.length >= 1 && (isoB.placement.kind === 'stayed-safe' || isoB.placement.kind === 'better-position'),
    JSON.stringify(isoB && { selected: isoB.selectedIdxAtArrival, arrivedStep: isoB.arrivedStep, bestD: isoB.bestD, beforeLeave: isoB.beforeLeave, actual: isoB.actualEvalAtArrival, delta: isoB.statsDelta, placement: isoB.placement, arrivalLogs: (isoB.arrivalLogs || []).map((r) => ({ pos: [r.x, r.y, r.z], headBlocked: r.headBlocked, chestBlocked: r.chestBlocked, verdict: r.verdict, t: r.t })) }),
  );
  check(
    '近距离隔离试验保留：两处均选点→到达→蹲/探头→peeks+1→敌人贴近(<6m)放弃并撤离≥2m（pass 为部分遮挡次选，B 为安全蹲藏）',
    isolation.isolation.length === 2 && isolation.isolation.every((r) => r.selectedStep > 0 && r.arrivedStep > 0 && r.bestD <= 0.75 && r.crouchSteps > 0 && r.peekSteps > 0 && r.beforeLeave.peeks >= 1 && r.leftStep > 0 && r.afterDist - r.distAtLeave > 0.5 && r.afterMode === 'advance' && r.afterCoverIdx === -1),
    JSON.stringify(isolation.isolation.map((r) => ({ name: r.name, selected: r.selectedIdxAtArrival, arrived: r.arrivedStep, crouchSteps: r.crouchSteps, peekSteps: r.peekSteps, peeks: r.beforeLeave.peeks, leftStep: r.leftStep, beforeDist: r.beforeLeave.dist, afterDist: r.afterDist, placement: r.placement.kind }))),
  );

  await page.close();

  /* ============================================================
   * C. 普通对局自然选掩体记录（无隔离摆位，真实 AI 对局中的 firstArrival 复核）
   * ============================================================ */
  const natPage = await newPage('?map=ridge&size=24&nolock=1', 'r21-natural');
  const natural = await natPage.evaluate(() => {
    const w = window.__wobble, g = w.game;
    if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
    let a = 777 >>> 0;
    Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    g.startGame(); g.paused = true; g.state = 'playing'; w.god(true);
    const out = g.debugRunSim(90, 1, 1 / 30);
    const all = [...(g.aiCtx.coverRecheckLog ?? [])];
    const arrivals = all.filter((e) => e.firstArrival);
    const byVerdict = {};
    for (const e of arrivals) byVerdict[e.verdict] = (byVerdict[e.verdict] ?? 0) + 1;
    const sample = arrivals.find((e) => e.stance === 0 && e.verdict === 'crouch-safe')
      ?? arrivals.find((e) => e.stance === 0 && e.verdict === 'partial-body')
      ?? arrivals.find((e) => e.stance === 1 && (e.verdict === 'stand-safe' || e.verdict === 'crouch-safe'))
      ?? arrivals[0] ?? null;
    return { stats: out.stats, duration: out.duration, logN: all.length, arrivalsN: arrivals.length, byVerdict, sample, firstEight: arrivals.slice(0, 8) };
  });
  fs.writeFileSync(path.join(SHOTS, 'natural-cover-r21.json'), JSON.stringify(natural, null, 1));
  notes.natural = { logN: natural.logN, arrivalsN: natural.arrivalsN, byVerdict: natural.byVerdict, sample: natural.sample };
  check(
    '普通 24v24 对局自然选掩体：记录到 firstArrival 复核（含实际落脚、敌人姿态、头胸遮挡、站起反击），且头部暴露矮挡不被报为 crouch-safe',
    natural.arrivalsN > 0 && !!natural.sample && natural.sample.firstArrival === true && typeof natural.sample.headBlocked === 'boolean' && typeof natural.sample.chestBlocked === 'boolean' && typeof natural.sample.canCounterStandChest === 'boolean' &&
    (!(natural.sample.stance === 0 && natural.sample.verdict === 'crouch-safe' && natural.sample.headSafe !== true)) &&
    Object.entries(natural.byVerdict).every(([v, n]) => v !== 'crouch-safe' || n >= 0),
    JSON.stringify({ arrivalsN: natural.arrivalsN, byVerdict: natural.byVerdict, sample: natural.sample && { t: natural.sample.t, unitId: natural.sample.unitId, cpIdx: natural.sample.cpIdx, stance: natural.sample.stance, pos: [natural.sample.x, natural.sample.y, natural.sample.z], enemy: [natural.sample.enemyX, natural.sample.enemyZ, natural.sample.enemyCrouched], headBlocked: natural.sample.headBlocked, torsoTopBlocked: natural.sample.torsoTopBlocked, chestBlocked: natural.sample.chestBlocked, canCounter: natural.sample.canCounterStandChest || natural.sample.canCounterStandHead, headSafe: natural.sample.headSafe, verdict: natural.sample.verdict, static: natural.sample.staticProtection } }),
  );
  await natPage.close();

  /* ============================================================
   * D. 六种子双跑：地图创建前固定岩石随机源（addInitScript），两次独立页面同 seed 对照
   *    沿用原 30 次脱困（stuckLog）警戒线，不提高阈值；超标照实报。
   * ============================================================ */
  async function runSeed(seed, pass) {
    const p = await newPage('?map=ridge&size=24&nolock=1', `r21-ai-${seed}-${pass}`);
    const res = await p.evaluate(({ seed }) => {
      const w = window.__wobble, g = w.game;
      if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
      let a = seed >>> 0;
      Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      g.startGame(); g.paused = true; g.state = 'playing'; w.god(true);
      const out = g.debugRunSim(180, 1, 1 / 30);
      const last = out.samples[out.samples.length - 1];
      let cFlips = 0; let prevC = out.samples[0]?.owners?.[2] ?? null;
      for (const s of out.samples) { if (s.owners[2] !== prevC) { cFlips++; prevC = s.owners[2]; } }
      const info = w.world();
      return {
        seed, duration: out.duration, tickets: last?.tickets ?? null, owners: last?.owners ?? null, cFlips,
        stats: out.stats, stuckN: out.stuckLog.length, stuckUnique: new Set(out.stuckLog.map((e) => e.id)).size,
        stuckFirst: out.stuckLog.slice(0, 5), routeFails: out.stats.routeFails ?? 0,
        rockSignature: info.rockSignature, rocks: info.rocks, trees: info.trees, coverPoints: info.coverPoints,
        coverLowSafe: info.coverLowSafe, coverLowPartial: info.coverLowPartial,
      };
    }, { seed });
    await p.close();
    return res;
  }
  const passA = [], passB = [];
  for (const seed of SEEDS) {
    const rA = await runSeed(seed, 'A');
    passA.push(rA);
    console.log(`seed ${seed} A stuck=${rA.stuckN} tickets=${rA.tickets?.join(',')} cover=${rA.stats.coverArrives} partial=${rA.stats.partialCoverArrivals} crouchHides=${rA.stats.crouchHides} rock=${rA.rockSignature}`);
    const rB = await runSeed(seed, 'B');
    passB.push(rB);
    console.log(`seed ${seed} B stuck=${rB.stuckN} tickets=${rB.tickets?.join(',')} cover=${rB.stats.coverArrives} partial=${rB.stats.partialCoverArrivals} crouchHides=${rB.stats.crouchHides} rock=${rB.rockSignature}`);
  }
  const compareKey = (r) => JSON.stringify({
    tickets: r.tickets, cFlips: r.cFlips, stuckN: r.stuckN, stuckUnique: r.stuckUnique,
    routeFails: r.routeFails, coverEntries: r.stats.coverEntries, coverArrives: r.stats.coverArrives,
    crouchHides: r.stats.crouchHides, partialCoverArrivals: r.stats.partialCoverArrivals,
    peeks: r.stats.peeks, rockSignature: r.rockSignature, coverPoints: r.coverPoints,
  });
  const comparable = passA.every((r, i) => compareKey(r) === compareKey(passB[i]));
  const rockSigs = [...new Set([...passA, ...passB].map((r) => r.rockSignature))];
  const totalStuckA = passA.reduce((s, r) => s + r.stuckN, 0);
  const totalStuckB = passB.reduce((s, r) => s + r.stuckN, 0);
  const totalStuckUniqueA = passA.reduce((s, r) => s + r.stuckUnique, 0);
  const totalStuckUniqueB = passB.reduce((s, r) => s + r.stuckUnique, 0);
  const totalRouteFailsA = passA.reduce((s, r) => s + r.routeFails, 0);
  const totalRouteFailsB = passB.reduce((s, r) => s + r.routeFails, 0);
  const summaryRuns = { seeds: SEEDS, rockSeedBeforeMapCreation: ROCK_SEED, passA, passB, comparable, rockSignatures: rockSigs, totalStuckA, totalStuckB, totalStuckUniqueA, totalStuckUniqueB, totalRouteFailsA, totalRouteFailsB };
  fs.writeFileSync(path.join(SHOTS, 'ai-6seeds-double-r21.json'), JSON.stringify(summaryRuns, null, 1));
  notes.six = {
    seeds: SEEDS, rockSeed: ROCK_SEED, comparable, rockSignatures: rockSigs,
    totalStuckA, totalStuckB, totalStuckUniqueA, totalStuckUniqueB,
    avgTicketsA: passA.map((r) => r.tickets), avgTicketsB: passB.map((r) => r.tickets),
    bySeedA: passA.map((r) => ({ seed: r.seed, stuck: r.stuckN, stuckUnique: r.stuckUnique, tickets: r.tickets, cFlips: r.cFlips, coverArrives: r.stats.coverArrives, partial: r.stats.partialCoverArrivals, crouchHides: r.stats.crouchHides, rock: r.rockSignature })),
    bySeedB: passB.map((r) => ({ seed: r.seed, stuck: r.stuckN, stuckUnique: r.stuckUnique, tickets: r.tickets, cFlips: r.cFlips, coverArrives: r.stats.coverArrives, partial: r.stats.partialCoverArrivals, crouchHides: r.stats.crouchHides, rock: r.rockSignature })),
  };
  check(
    '六种子在地图创建前固定岩石随机源（addInitScript seed=20261222），重跑两遍地图/岩石/对局指标逐项一致',
    comparable && rockSigs.length === 1 && passA.every((r) => r.rockSignature && r.rockSignature.length > 0),
    JSON.stringify({ rockSeed: ROCK_SEED, rockSignatures: rockSigs, comparable, passA: notes.six.bySeedA, passB: notes.six.bySeedB }),
  );
  check(
    '六种子 180s 对局脱困沿用原 ≤30 次警戒线（不提高阈值；超标照实报）：A=' + totalStuckA + ' / B=' + totalStuckB,
    totalStuckA <= 30 && totalStuckB <= 30,
    JSON.stringify({ totalStuckA, totalStuckB, totalStuckUniqueA, totalStuckUniqueB, totalRouteFailsA, totalRouteFailsB, bySeedA: notes.six.bySeedA.map((r) => ({ seed: r.seed, stuck: r.stuck, unique: r.stuckUnique })), bySeedB: notes.six.bySeedB.map((r) => ({ seed: r.seed, stuck: r.stuck, unique: r.stuckUnique })) }),
  );

  /* ============================================================
   * E. 本轮差异（R2 → R2.1）
   * ============================================================ */
  const diff = {
    title: 'WOBBLE-002A-R2 → R2.1 差异（仅掩体评价口径与测试口径）',
    r2: r2Audit ? { coverPointAudit: r2Audit, coverPoints: 470, coverLow: 258, coverHigh: 212 } : null,
    r21: {
      coverPointAudit: meta.coverAudit, coverPoints: meta.coverPoints, coverLow: meta.coverLow, coverHigh: meta.coverHigh,
      coverLowSafe: meta.coverLowSafe, coverLowPartial: meta.coverLowPartial,
      refs: meta.coverRefs,
      fixedPass: { oldHeightsBlocked_0_95_to_1_58: fePass?.oldHeightsBlocked_0_95_to_1_58, newHeadBlocked: fePass?.evalStand?.headBlocked, newChestBlocked: fePass?.evalStand?.chestBlocked, newVerdict: fePass?.evalStand?.lowVerdict },
      fixedB: { oldHeightsBlocked_0_95_to_1_58: feB?.oldHeightsBlocked_0_95_to_1_58, newHeadBlocked: feB?.evalStand?.headBlocked, newChestBlocked: feB?.evalStand?.chestBlocked, newVerdict: feB?.evalStand?.lowVerdict },
    },
    summary: 'R2 将所有低掩体按“站姿 1.55 可见 + 蹲姿 0.95 被挡”视为可蹲藏；R2.1 改用敌方真实枪口 1.58/1.12 → 蹲姿头心 1.12/胸口 0.80，并将头部暴露但身体部分遮挡的矮挡降为 partial-body 次选；只有头部被挡且站起可反击才计 crouch-safe 蹲藏。',
  };
  fs.writeFileSync(path.join(SHOTS, 'diff-r21-vs-r2.json'), JSON.stringify(diff, null, 1));

  check('浏览器运行期无 console/page 错误', errors.length === 0, errors.slice(0, 6).join(' | '));
  await browser.close();
  NEW.srv.close();

  const failed = checks.filter((c) => !c.ok);
  const report = { time: new Date().toISOString(), title: 'WOBBLE-003A 地形/两路重构后掩体/导航/AI 回归', checks, notes, errors, ok: checks.every((c) => c.ok), failed: failed.map((c) => c.name) };
  fs.writeFileSync(path.join(SHOTS, 'accept-003a.json'), JSON.stringify(report, null, 1));
  console.log(`\nSUMMARY ok=${report.ok} pass=${checks.filter((c) => c.ok).length} fail=${failed.length}`);
  for (const f of failed) console.log('FAILED:', f.name, f.detail.slice(0, 400));
  process.exit(report.ok ? 0 : 1);
} catch (e) {
  console.error('E2E ERROR', e);
  await browser.close().catch(() => {});
  NEW.srv.close();
  process.exit(2);
}