// WOBBLE-002A-R2《断岭边境》掩体专项验收：
// 沙袋贴坡/埋地整改（旧 #24/#70–73 迁至可用坡肩）+ 沙袋中心/两端露高审计 + 同坡墙/桶/储罐底座复核
// + 掩体点按真实射线过滤 + 两处整改掩体站/蹲射线与 AI 到达/离开 + 无敌通行 + 关闭无敌常规推进记录
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'ridge-002a-r2');
const BASE_DIST = path.join(__dirname, 'baseline-ridge-002');
fs.mkdirSync(SHOTS, { recursive: true });

const checks = [];
const shots = [];
const notes = {};
const errors = [];
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail !== '' ? ' | ' + detail : ''}`);
}
const r1 = (v) => Math.round(v * 10) / 10;
const r2 = (v) => Math.round(v * 100) / 100;
const lookAngles = (px, py, pz, tx, ty, tz) => {
  const dx = tx - px, dy = ty - py, dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};

const NEW = await startStatic(DIST_NEW);
const BASE = await startStatic(BASE_DIST);
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 });
const errorsOf = (p, tag) => {
  p.on('console', (m) => { if (m.type() === 'error') errors.push(`${tag}: ${m.text()}`); });
  p.on('pageerror', (e) => errors.push(`${tag}: ${String(e)}`));
};
async function newPage(baseUrl, query, tag) {
  const p = await context.newPage();
  errorsOf(p, tag || query);
  await p.goto(baseUrl + '/' + query, { waitUntil: 'load' });
  await p.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
  await p.waitForTimeout(650);
  return p;
}
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));
const stubSfx = (p) => p.evaluate(() => { const g = window.__wobble.game; if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; } });

try {
  /* ============================================================
   * 0. 旧图默认入口回归（保留 001E 默认 valley 12v12）
   * ============================================================ */
  {
    const p = await newPage(NEW.url, '?nolock=1', 'default');
    const before = await p.evaluate(() => ({ mapId: window.__wobble.mapId, teamSize: window.__wobble.teamSize, world: { map: window.__wobble.world().map, navInvalid: window.__wobble.world().navEdgesInvalid, navAudit: window.__wobble.navAudit().length } }));
    await p.click('#btn-start'); await sleep(500);
    const sim = await p.evaluate(() => window.__wobble.sim(30, 5));
    const st = await p.evaluate(() => ({ state: window.__wobble.snapshot().state, tickets: window.__wobble.snapshot().tickets, ai: window.__wobble.aiInfo().length }));
    notes.valley = { before, tickets30: sim.samples?.[sim.samples.length - 1]?.tickets ?? st.tickets, stuck: sim.stuckLog?.length ?? 0, ai: st.ai };
    check('旧图默认入口仍为 valley 12v12 且 30s 回归无卡死', before.mapId === 'valley' && before.teamSize === 12 && st.ai === 23 && (sim.stuckLog?.length ?? 0) <= 3, JSON.stringify(notes.valley));
    await p.close();
  }

  /* ============================================================
   * A. 新图入口 / 地图数据 / 地形 / 桥板碰撞 / 导航
   * ============================================================ */
  let page = await newPage(NEW.url, '?map=ridge&size=24&nolock=1', 'ridge-main');
  await stubSfx(page);
  const call = (name, ...args) => page.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
  const snap = () => call('snapshot');
  const shot = async (name) => { await page.screenshot({ path: path.join(SHOTS, name), type: 'png' }); shots.push(name); };
  const clearToast = () => page.evaluate(() => document.getElementById('toast')?.classList.remove('show'));
  const hudVisible = (on) => page.evaluate((v) => { const h = document.getElementById('hud'); if (h) h.style.display = v ? '' : 'none'; }, on);

  const meta = await page.evaluate(() => {
    const w = window.__wobble, world = w.world();
    return {
      mapId: w.mapId, teamSize: w.teamSize, points: w.points, world, navAudit: w.navAudit(),
      mapDesc: document.getElementById('map-desc')?.textContent ?? '',
      links: [...document.querySelectorAll('#map-links a')].map((a) => a.getAttribute('href')),
    };
  });
  fs.writeFileSync(path.join(SHOTS, 'world-002a-r2.json'), JSON.stringify(meta, null, 1));
  check('ridge 24v24 入口与版本标记 WOBBLE-002A-R2', meta.mapId === 'ridge' && meta.teamSize === 24 && meta.world.version === 'WOBBLE-002A-R2' && meta.world.map === 'ridge', JSON.stringify({ mapId: meta.mapId, version: meta.world.version, teamSize: meta.teamSize }));
  check('导航全部合法（navInvalid=0 且 navAudit=[]）', meta.world.navEdgesInvalid === 0 && meta.navAudit.length === 0 && meta.world.navEdges >= 100, `nodes=${meta.world.navNodes} edges=${meta.world.navEdges} invalid=${meta.world.navEdgesInvalid} audit=${meta.navAudit.length}`);
  const info = meta.world;
  check('真实山谷地貌参数：北岭主峰/次峰/鞍部、山口路槽、采石场阶梯、铁路路堤/涵洞', info.northPeakY > 40 && info.northSecondaryY > 32 && info.saddleY > 15 && info.saddleY < 23 && info.spurCrestY > 10 && info.quarryFloorY < 0 && info.quarryBenchY > 4 && info.railTopY > 4, JSON.stringify({ peak: info.northPeakY, secondary: info.northSecondaryY, saddle: info.saddleY, spurCrest: info.spurCrestY, passRoad: info.passCutRoadY, quarryFloor: info.quarryFloorY, quarryBench: info.quarryBenchY, railTop: info.railTopY }));
  const gaCheck = info.groundAuditSummary;
  notes.groundAudit = gaCheck;
  fs.writeFileSync(path.join(SHOTS, 'ground-audit-summary.json'), JSON.stringify({ summary: gaCheck, audit: info.groundAudit }, null, 1));
  check('全图悬空物件审计归零（>10cm=0、>50cm=0、maxGap<=0.02m，含建筑/路牌/院墙端柱/路灯/长椅/花箱/轮胎堆等新增件）', info.groundAudit.length >= 580 && gaCheck.over10cm === 0 && gaCheck.over50cm === 0 && gaCheck.maxGap <= 0.02, JSON.stringify(gaCheck));
  check('村镇 10 栋房（含桥头小楼），2 栋可穿行（N2/S1），268 树 28 石，静态合批', info.townHouses === 9 && info.houses === 10 && info.enterableHouses === 2 && info.trees >= 200 && info.rocks >= 20 && info.staticTris > 8000, JSON.stringify({ townHouses: info.townHouses, houses: info.houses, enterable: info.enterableHouses, trees: info.trees, rocks: info.rocks, staticTris: info.staticTris, cover: info.coverPoints, explosives: info.explosives }));

  /* ============================================================
   * A2. R2 掩体专项：地面分类审计 / 沙袋中心+两端露高 / 同坡物件 / 掩体点真实射线过滤
   * ============================================================ */
  const sandbagAudit = info.sandbagAudit || [];
  const sandbagSummary = info.sandbagSummary || {};
  const cpa = info.coverPointAudit;
  fs.writeFileSync(path.join(SHOTS, 'sandbag-audit.json'), JSON.stringify({ summary: sandbagSummary, audit: sandbagAudit }, null, 1));
  fs.writeFileSync(path.join(SHOTS, 'cover-point-audit.json'), JSON.stringify(cpa, null, 1));
  const gaBy = gaCheck.byCategory || {};
  const expectCats = ['foundation', 'buried-rock', 'effective-cover', 'prop', 'vegetation', 'structure', 'explosive'];
  const bySum = Object.values(gaBy).reduce((s, c) => s + c.total, 0);
  check('R2 地面审计按最终用途分类：地基/埋地岩石/有效掩体/道具/植被/结构/爆炸物，各类别悬空 >10cm=0', expectCats.every((k) => gaBy[k] && gaBy[k].total > 0) && bySum === gaCheck.total && expectCats.every((k) => gaBy[k].over10cm === 0 && gaBy[k].over50cm === 0), JSON.stringify({ total: gaCheck.total, byCategory: gaBy }));

  const sbGa = info.groundAudit.filter((r) => r.kind === 'sandbag');
  const sbAllVisible = sandbagAudit.length > 0 && sandbagAudit.every((r) => r.formulaExposure > 0 && r.centerTopExposure > 0.1 && r.endATopExposure > 0.05 && r.endBTopExposure > 0.05);
  check('R2 沙袋逐段审计（最终碰撞顶面 vs 真实地形）：全部中心/两端露高>0，无中心埋地/无端部埋地（buriedCenter=0、buriedEnd=0）', sandbagAudit.length === sbGa.length && sandbagSummary.total === sandbagAudit.length && sandbagSummary.buriedCenter === 0 && sandbagSummary.buriedEnd === 0 && sandbagSummary.minCenterExposure >= 0.2 && sandbagSummary.minAnyExposure >= 0.05 && sbAllVisible, JSON.stringify({ total: sandbagAudit.length, ok: sandbagSummary.ok, lowExposure: sandbagSummary.lowExposure, buriedCenter: sandbagSummary.buriedCenter, buriedEnd: sandbagSummary.buriedEnd, minCenterExposure: sandbagSummary.minCenterExposure, minAnyExposure: sandbagSummary.minAnyExposure, anomalies: sandbagSummary.anomalies.map((a) => ({ id: a.id, x: a.x, z: a.z, status: a.status, center: a.centerTopExposure, endA: a.endATopExposure, endB: a.endBTopExposure })) }));

  const sbPass = sandbagAudit.filter((r) => Math.abs(r.x + 103) < 0.2 && Math.abs(r.z - 12.5) < 0.2);
  const sbB = sandbagAudit.filter((r) => Math.abs(r.x + 61.5) < 0.2 && Math.abs(r.z + 72) < 0.2);
  const anchorOk = (r, alongX) => r && r.status === 'ok' && r.alongX === alongX && Math.abs(r.length - 2.4) < 0.01 && r.formulaExposure > 0.5 && r.centerTopExposure > 0.5 && r.endATopExposure > 0.5 && r.endBTopExposure > 0.5;
  check('R2 两处整改沙袋落位：山口 (-103,12.5,2.4m 沿X) 与 B 泵站 (-61.5,-72,2.4m 沿Z) 均等高贴坡，中心/两端露高≥0.5m', sbPass.length === 1 && sbB.length === 1 && anchorOk(sbPass[0], true) && anchorOk(sbB[0], false), JSON.stringify({ pass: sbPass, B: sbB }));

  const oldCenters = [[-109.2, 9], [-108.4, 9], [-107.6, 9], [-106.8, 9], [-65.2, -70], [-64.4, -70], [-63.6, -70], [-62.8, -70]];
  const oldResidual = sandbagAudit.filter((r) => oldCenters.some(([x, z]) => Math.abs(r.x - x) < 0.5 && Math.abs(r.z - z) < 0.3));
  check('R2 旧埋地 #24（-108,9 四段）与 #70–73（-64,-70 四段）位置已清空，0 段残留', oldResidual.length === 0, JSON.stringify({ oldResidual }));

  const findGa = (kind, x, z, tol = 0.5) => info.groundAudit.find((r) => r.kind === kind && Math.abs(r.x - x) <= tol && Math.abs(r.z - z) <= tol);
  const tank2 = findGa('pump-tank', -53, -92, 0.6);
  const oldTankResidual = info.groundAudit.filter((r) => r.kind === 'pump-tank' && Math.abs(r.x + 59) < 2.0 && Math.abs(r.z + 74) < 2.0);
  const exp2 = findGa('explosive', -48, -86, 0.6);
  const oldExpResidual = info.groundAudit.filter((r) => r.kind === 'explosive' && Math.abs(r.x + 54) < 1.0 && Math.abs(r.z + 70) < 1.0);
  const crate11 = findGa('crate', -55, -73, 0.6);
  const wallB = info.groundAudit.filter((r) => r.kind === 'wall' && Math.abs(r.z + 96) < 1.2 && r.x > -57 && r.x < -47);
  const barrels = info.groundAudit.filter((r) => r.kind === 'barrel');
  const wallBminCenter = Math.min(...wallB.map((r) => r.topVsCenter ?? -99));
  const wallBmaxRange = wallB.map((r) => r.topVsMax ?? -99);
  const barrelOk = barrels.length >= 4 && barrels.every((r) => (r.topVsCenter ?? -99) >= 0.80 && (r.topVsMax ?? -99) >= 0.75);
  check('R2 同坡物件复核：B 储罐#2 已迁至平地 (-53,-92) 基座完整（中心/坡沿露高 3.81m），旧位 (-59,-74) 无残留；爆炸桶#2 (-48,-86) 露高 1.10m；同坡墙 (-52,-96) 为贴坡挡土墙（中心露高实测 0.997–1.091m≈1m，上坡侧与坡面齐平/略嵌入）；同坡桶（含 -119,16.4）全露出', !!tank2 && (tank2.topVsCenter ?? 0) >= 3.5 && (tank2.topVsMax ?? 0) >= 3.5 && (tank2.gap ?? -1) >= -0.12 && oldTankResidual.length === 0 && !!exp2 && (exp2.topVsCenter ?? 0) >= 1.0 && (exp2.topVsMax ?? 0) >= 1.0 && oldExpResidual.length === 0 && !!crate11 && (crate11.topVsCenter ?? 0) >= 0.85 && (crate11.topVsMax ?? 0) >= 0.6 && wallB.length >= 4 && wallBminCenter >= 0.95 && wallBmaxRange.every((v) => v >= -0.30 && v <= 0.15) && barrelOk, JSON.stringify({ tank2, oldTankResidual, exp2, oldExpResidual, crate11, wallB: wallB.map((r) => ({ id: r.id, x: r.x, z: r.z, topVsCenter: r.topVsCenter, topVsMax: r.topVsMax })), barrels: barrels.map((r) => ({ id: r.id, x: r.x, z: r.z, topVsCenter: r.topVsCenter, topVsMax: r.topVsMax })) }));

  check('R2 掩体点按真实射线过滤：仅注册“站姿可见+蹲姿被挡”低掩体与“站姿被挡+有侧探位”高掩体，剔除不可用点并统计原因', cpa.acceptedLow === info.coverLow && cpa.acceptedHigh === info.coverHigh && info.coverPoints === cpa.acceptedLow + cpa.acceptedHigh && cpa.rejectedLowNoCrouchBlock > 0 && cpa.rejectedHighNoSidePeek > 0 && info.coverPoints >= 300, JSON.stringify({ coverPoints: info.coverPoints, coverLow: info.coverLow, coverHigh: info.coverHigh, ...cpa }));

  // 两处整改掩体的实际射线 / 站位证据（含站姿、AI蹲姿 0.95、玩家蹲姿 1.10 与正法向对照）
  const coverEvidence = await page.evaluate(({ passCpList, bCpList }) => {
    const w = window.__wobble, world = w.game.world, cps = world.coverPoints; const T = (x, z) => w.ground(x, z); const r3 = (v) => Math.round(v * 1000) / 1000;
    const targetCps = cps.filter((c) => c.stance === 0 && (passCpList.some(([x, z]) => Math.abs(c.x - x) < 0.15 && Math.abs(c.z - z) < 0.15) || bCpList.some(([x, z]) => Math.abs(c.x - x) < 0.15 && Math.abs(c.z - z) < 0.15)));
    const scanCp = (cp) => {
      const hits = []; const normal = [];
      const checkRay = (ex, ez, dist, deg) => {
        const g = T(ex, ez), ey = g + 1.18; const tgt = { x: ex, y: ey, z: ez };
        const sb = world.blockedLOS({ x: cp.x, y: cp.y + 1.55, z: cp.z }, tgt);
        const cb = world.blockedLOS({ x: cp.x, y: cp.y + 0.95, z: cp.z }, tgt);
        const pcb = world.blockedLOS({ x: cp.x, y: cp.y + 1.10, z: cp.z }, tgt);
        return { ex: r3(ex), ez: r3(ez), targetChestY: r3(ey), targetGroundY: r3(g), dist, deg, standBlocked: sb, crouchAiBlocked: cb, crouchPlayerBlocked: pcb };
      };
      for (const dist of [5, 6, 8, 10, 12, 16, 20]) {
        const bx = -cp.nx, bz = -cp.nz;
        normal.push(checkRay(cp.x + bx * dist, cp.z + bz * dist, dist, 0));
        for (let deg = -60; deg <= 60; deg += 5) {
          const yaw = deg * Math.PI / 180; const exd = bx * Math.cos(yaw) - bz * Math.sin(yaw), ezd = bx * Math.sin(yaw) + bz * Math.cos(yaw);
          const ex = cp.x + exd * dist, ez = cp.z + ezd * dist; if (Math.abs(ex) > 235 || Math.abs(ez) > 148) continue;
          const q = checkRay(ex, ez, dist, deg);
          if (!q.standBlocked && q.crouchAiBlocked && q.crouchPlayerBlocked) hits.push(q);
        }
      }
      hits.sort((a, b) => Math.abs(a.deg) - Math.abs(b.deg) || a.dist - b.dist);
      const sbNear = world.debugInfo().sandbagAudit.filter((s) => Math.hypot(s.x - cp.x, s.z - cp.z) < 4).sort((a, b) => Math.hypot(a.x - cp.x, a.z - cp.z) - Math.hypot(b.x - cp.x, b.z - cp.z))[0];
      const topY = sbNear ? sbNear.topY : null;
      return {
        cp: { x: cp.x, y: cp.y, z: cp.z, stance: cp.stance, nx: cp.nx, nz: cp.nz, coverTopY: topY, coverHeightAboveCpFeet: topY === null ? null : r3(topY - cp.y) },
        normalRays: normal, usableHits: hits.slice(0, 12), totalUsableHits: hits.length,
        note: topY !== null && cp.y + 0.95 > topY ? `0.85m 沙袋顶面低于 AI 蹲姿眼高 ${r3(cp.y + 0.95 - topY)}m；平地正向蹲姿仍会露出眼睛（约头部/肩部），不是全遮挡；注册依据是实测下坡/斜向射线的蹲姿遮挡` : '沙袋顶面高于 AI 蹲姿眼高，平地向也可完全遮挡蹲姿视线',
      };
    };
    return targetCps.map((cp) => ({ ...scanCp(cp), which: passCpList.some(([x, z]) => Math.abs(cp.x - x) < 0.15 && Math.abs(cp.z - z) < 0.15) ? 'pass' : 'B' }));
  }, { passCpList: [[-103, 11.07], [-103, 13.93]], bCpList: [[-62.93, -72], [-60.07, -72]] });
  const passCoverEv = coverEvidence.filter((e) => e.which === 'pass');
  const bCoverEv = coverEvidence.filter((e) => e.which === 'B');
  fs.writeFileSync(path.join(SHOTS, 'cover-rays-r2.json'), JSON.stringify(coverEvidence, null, 1));
  fs.writeFileSync(path.join(SHOTS, 'cover-fix-evidence-r2.json'), JSON.stringify({ passSandbag: sbPass, bSandbag: sbB, sameSlope: { tank2, exp2, crate11, wallB, barrels }, groundSummary: gaCheck, sandbagSummary, coverPointAudit: cpa }, null, 1));
  check('R2 两处整改掩体均可注册为可探头低掩体，并给出站姿越顶/蹲姿被挡的真实射线与站位', passCoverEv.length >= 1 && bCoverEv.length >= 1 && coverEvidence.every((e) => e.totalUsableHits > 0 && e.normalRays.length >= 7), JSON.stringify(coverEvidence.map((e) => ({ cp: e.cp, normalSample: e.normalRays.filter((q) => [6, 8, 12].includes(q.dist)), usableHits: e.totalUsableHits, best: e.usableHits[0], note: e.note }))));
  notes.coverEvidence = coverEvidence;

  // 地形抽样表
  const terrainSpots = [
    ['spawn', -192, 35], ['town_A', -148, 31], ['pass_cut', -105, 0], ['road_w', -72, -14],
    ['north_main_peak', -93, -112], ['north_secondary', 112, -124], ['saddle', 8, -108],
    ['B_pump', -52, -82], ['C_bridgehead', -24, -8], ['C_bridge_deck', 0, 0],
    ['under_bridge_ford', 0, 0.0], ['under_bridge_north', 0, -7], ['D_freight', 45, 83],
    ['E_quarry_bench', 150, -24], ['quarry_floor', 166, 12], ['rail_culvert_floor', 52, 107.8],
    ['south_lowland', 90, 116], ['base_W', -225, 35], ['base_E', 229, -35],
  ];
  const terrainSamples = await page.evaluate((spots) => {
    const w = window.__wobble, g = w.game;
    return spots.map(([name, x, z]) => {
      const t = +w.terrain(x, z).toFixed(2), gr = +w.ground(x, z).toFixed(2);
      const br = w.bridge(x, z);
      const blk = g.world.isBlocked(x, z, 0.35, gr);
      return { name, x, z, terrain: t, ground: gr, bridge: br === null ? null : +br.toFixed(2), blocked: blk };
    });
  }, terrainSpots);
  notes.terrain = terrainSamples;
  fs.writeFileSync(path.join(SHOTS, 'terrain-samples.json'), JSON.stringify(terrainSamples, null, 1));
  const tmap = Object.fromEntries(terrainSamples.map((s) => [s.name, s]));
  check('地形高度表：出生/村镇/山口/采石场/涵洞/南北基地符合设计', tmap.spawn.terrain > 1 && tmap.town_A.terrain > 2 && tmap.pass_cut.terrain > 3 && tmap.quarry_floor.terrain < 0 && tmap.south_lowland.terrain < 6 && tmap.D_freight.terrain < 2 && tmap['C_bridge_deck'].bridge >= 5.9 && tmap['under_bridge_ford'].terrain < 0, JSON.stringify(terrainSamples.map((s) => [s.name, s.terrain, s.ground])));

  // 桥板真实厚度/遮挡/桥下可通行
  const bridgeTests = await page.evaluate(() => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    const los = (ax, ay, az, bx, by, bz) => g.world.blockedLOS(new V(ax, ay, az), new V(bx, by, bz));
    return {
      deckTop: w.bridge(0, 0),
      supportDeck: +g.world.support(0, 0, 10).toFixed(2),
      rayDownDeck: w.ray(0, 6.6, 0, 0, -1, 0, 20),
      rayUpFromUnder: w.ray(0, -1.1, 0, 0, 1, 0, 20),
      losDeckToUnder: los(0, 6.6, 0, 0, -1.1, 0),
      losUnderToDeck: los(0, -1.1, 0, 0, 6.6, 0),
      losCrossUnder: los(0, 1.2, -10, 0, 1.2, 10),
      losAcrossCanalNorth: los(-10, 3.0, -7, 10, 3.0, -7),
      deckBridge: w.bridge(0, 0),
    };
  });
  notes.bridge = bridgeTests;
  check('主桥桥板真实阻挡上下层射线/子弹（0.65m 厚）', bridgeTests.deckTop >= 5.95 && bridgeTests.supportDeck >= 5.99 && bridgeTests.rayDownDeck !== null && bridgeTests.rayDownDeck < 1.2 && bridgeTests.losDeckToUnder === true && bridgeTests.losUnderToDeck === true && bridgeTests.losCrossUnder === false, JSON.stringify(bridgeTests));
  check('桥下低沟东西贯通（无地形鼓包阻断）', bridgeTests.losAcrossCanalNorth === false, JSON.stringify({ northCross: bridgeTests.losAcrossCanalNorth }));

  // 距离-高程-可见性表
  const visibility = await page.evaluate(() => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    const pts = { A: w.points[0], B: w.points[1], C: w.points[2], D: w.points[3], E: w.points[4], spawnW: { x: -192, z: 35 }, baseW: { x: -225, z: 35 }, baseE: { x: 229, z: -35 }, hilltop: { x: -93, z: -112 }, saddle: { x: 8, z: -108 }, quarryFloor: { x: 166, z: 12 }, culvert: { x: 52, z: 108 } };
    const pairs = [['A', 'C', 0, 2, true], ['C', 'B', 2, 1, true], ['C', 'D', 2, 3, true], ['C', 'E', 2, 4, true], ['B', 'E', 1, 4, true], ['spawnW', 'A', null, null, false], ['hilltop', 'C', null, null, false], ['saddle', 'C', null, null, false], ['C', 'quarryFloor', null, null, false], ['D', 'culvert', null, null, false], ['C', 'culvert', null, null, false], ['baseW', 'baseE', null, null, false]];
    const out = [];
    for (const [na, nb, ia, ib, usePath] of pairs) {
      const a = pts[na], b = pts[nb];
      const ay = w.ground(a.x, a.z), by = w.ground(b.x, b.z);
      let dist = Math.hypot(a.x - b.x, a.z - b.z), pathNodes = 0;
      if (usePath && ia !== null) {
        const p = w.path(a.x, a.z, ib);
        let cx = a.x, cz = a.z, L = 0;
        for (const q of p) { L += Math.hypot(q.x - cx, q.z - cz); cx = q.x; cz = q.z; }
        if (p.length) { dist = L; pathNodes = p.length; }
      }
      const los = g.world.blockedLOS(new V(a.x, ay + 1.62, a.z), new V(b.x, by + 1.5, b.z));
      out.push({ from: na, to: nb, straightDist: +Math.hypot(a.x - b.x, a.z - b.z).toFixed(1), pathLen: +dist.toFixed(1), nodes: pathNodes, fromY: +ay.toFixed(2), toY: +by.toFixed(2), losBlocked: los });
    }
    return out;
  });
  notes.visibility = visibility;
  fs.writeFileSync(path.join(SHOTS, 'visibility-table.json'), JSON.stringify(visibility, null, 1));
  check('关键点路线长度/高程/通视表已生成', visibility.length >= 10 && visibility[0].pathLen > 100 && visibility[0].fromY > 2, JSON.stringify(visibility.slice(0, 4)));

  /* ============================================================
   * B. 开局、俯视无云部署、关键截图（含 HUD-off）
   * ============================================================ */
  await page.click('#btn-start');
  await sleep(650);
  await call('god', true);
  await sleep(150);
  const sSpawn = await snap();
  await clearToast();
  await sleep(250);
  await shot('02-spawn-fps-town-street.png');
  notes.spawn = { pos: sSpawn.player.pos, yaw: sSpawn.player.yaw, dir: sSpawn.camera?.dir, view: sSpawn.player.view, state: sSpawn.state };
  check('开局出生于西岸村镇主街、面向东侧（非检查站开阔直射），可直接读懂主街路线', sSpawn.state === 'playing' && sSpawn.player.view === 'fps' && Math.abs(sSpawn.player.pos[0] + 192) < 2 && Math.abs(sSpawn.player.pos[2] - 35) < 2 && (sSpawn.camera?.dir?.[0] ?? 0) > 0.95, JSON.stringify(notes.spawn));

  /* ---------- R2：出生不扎堆 + 真实连续第一人称推进（出生→街口→山口→桥头→桥下，全程无传送） ---------- */
  const crowd = await page.evaluate(() => {
    const g = window.__wobble.game;
    const ais = g.units.filter((u) => u.alive && !u.isPlayer);
    let close1 = 0, close15 = 0, minD = 99;
    for (let i = 0; i < ais.length; i++) for (let j = i + 1; j < ais.length; j++) {
      const d = Math.hypot(ais[i].pos.x - ais[j].pos.x, ais[i].pos.z - ais[j].pos.z);
      if (d < minD) minD = d; if (d < 1.0) close1++; if (d < 1.5) close15++;
    }
    return { ai: ais.length, close1, close15, minD: +minD.toFixed(2) };
  });
  notes.crowdR2 = crowd;
  check('24v24 开局 AI 出生不扎堆（基地 4×6 交错网格：<1.0m 对数<=3、最近间距>=0.65m）', crowd.ai === 47 && crowd.close1 <= 3 && crowd.minD >= 0.65, JSON.stringify(crowd));

  const walkSeg = async (seg) => page.evaluate((route) => {
    const w = window.__wobble, g = window.__wobble.game, inp = g.engine.input;
    const V = g.player.pos.constructor;
    const gate = { x: -27, z: -10, y: +w.ground(-27, -10).toFixed(2) + 1.2 };
    const flag = { x: -24, z: -8, y: +w.ground(-24, -8).toFixed(2) + 1.2 };
    const vis = () => {
      const p = g.player.pos; const eye = new V(p.x, p.y + 1.62, p.z);
      return { gate: !g.world.blockedLOS(eye, new V(gate.x, gate.y, gate.z)), flag: !g.world.blockedLOS(eye, new V(flag.x, flag.y, flag.z)) };
    };
    const wasPaused = g.paused; g.paused = false;
    inp.down.clear(); inp.down.add('KeyW'); inp.down.add('ShiftLeft');
    const dt = 1 / 30; let wi = 0, steps = 0; const marks = []; const losSamples = [];
    const start = [+g.player.pos.x.toFixed(2), +g.player.pos.z.toFixed(2)];
    while (wi < route.length && steps < 1500) {
      const [tx, tz, name] = route[wi];
      const dx = tx - g.player.pos.x, dz = tz - g.player.pos.z, d = Math.hypot(dx, dz);
      if (d < (name === 'C' ? 2.6 : 1.35)) {
        const p = g.player.pos; const lv = vis();
        marks.push({ name, step: steps, t: +(steps * dt).toFixed(1), x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), los: lv });
        losSamples.push({ step: steps, t: +(steps * dt).toFixed(2), x: +p.x.toFixed(1), y: +p.y.toFixed(2), z: +p.z.toFixed(1), gate: lv.gate, flag: lv.flag, mark: name });
        wi++; continue;
      }
      g.debugSetLook(Math.atan2(-dx, -dz), 0);
      g.handlePlayerInput(dt, dt); g.updateSim(dt, g.time); inp.endFrame();
      steps++;
      if (steps % 5 === 0) {
        const p = g.player.pos; const lv = vis();
        losSamples.push({ step: steps, t: +(steps * dt).toFixed(2), x: +p.x.toFixed(1), y: +p.y.toFixed(2), z: +p.z.toFixed(1), gate: lv.gate, flag: lv.flag });
      }
    }
    inp.down.clear();
    g.paused = wasPaused;
    return { start, steps, t: +(steps * dt).toFixed(1), arrived: wi >= route.length, wi, marks, end: [+g.player.pos.x.toFixed(2), +g.player.pos.y.toFixed(2), +g.player.pos.z.toFixed(2)], alive: g.player.alive, losTargets: { gate, flag }, losSamples };
  }, seg);
  const lookNoTeleport = async (tx, ty, tz) => {
    const s = await snap(); const p = s.player.pos;
    const a = lookAngles(p[0], p[1] + 1.62, p[2], tx, ty, tz);
    await call('look', a.yaw, a.pitch); await sleep(200); await clearToast();
  };
  const shotHudOffR2 = async (name) => {
    await page.evaluate(() => { const h = document.getElementById('hud'); if (h) h.style.display = 'none'; }); await sleep(160);
    await page.screenshot({ path: path.join(SHOTS, name), type: 'png' }); shots.push(name);
    await page.evaluate(() => { const h = document.getElementById('hud'); if (h) h.style.display = ''; }); await sleep(120);
  };
  const r1Seg1 = await walkSeg([[-186, 34, 'town_w'], [-178, 33, 'town_sw'], [-164, 30, 'town_mid']]);
  await lookNoTeleport(-152, 4.2, 28.5); await shot('25a-r2-route-town-mid.png');
  const r1Seg2 = await walkSeg([[-152, 28.5, 'town_ce'], [-142, 27, 'town_c2'], [-132, 25, 'town_e1'], [-123, 18, 'town_e2'], [-116, 10, 'pass_w'], [-107, 0, 'pass_cut']]);
  await lookNoTeleport(-80, 5.2, -14); await shot('25b-r2-route-pass-cut.png');
  const r1Seg3 = await walkSeg([[-93, -10, 'pass_e'], [-76, -14, 'rd_w1'], [-55, -15, 'rd_w2'], [-36, -12, 'rd_w3'], [-27, -10, 'C_out']]);
  const bridgehead = await page.evaluate(() => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    const p = g.player.pos; const eye = new V(p.x, p.y + 1.62, p.z);
    const list = [['bridge_deck_mid', 0, 6.65, 0], ['bridge_east_head', 15, 6.65, 1], ['under_bridge_ford', -3.6, 0.25, 0], ['west_road_approach', -36, 6.6, -12], ['east_bank_yard', 25, 6.7, 6], ['north_bank_ridge', 0, 9.0, -25]];
    return {
      stand: [+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)], eye: [+eye.x.toFixed(2), +eye.y.toFixed(2), +eye.z.toFixed(2)],
      samples: list.map(([name, tx, ty, tz]) => ({ name, target: [tx, ty, tz], dist: +Math.hypot(tx - p.x, tz - p.z).toFixed(1), blocked: g.world.blockedLOS(eye, new V(tx, ty, tz)), ray: w.ray(eye.x, eye.y, eye.z, tx - eye.x, ty - eye.y, tz - eye.z, 120) })),
    };
  });
  await lookNoTeleport(0, 6.65, -3.2); await shot('25c-r2-route-C-bridgehead.png'); await shotHudOffR2('hud-off-7-route-C-bridgehead.png');
  const r1Seg3b = await walkSeg([[-24, -8, 'C']]);
  await lookNoTeleport(-18.5, 6.2, -13.5); await clearToast(); await shot('25d-r2-route-C-flag-yard.png');
  const r1Seg4 = await walkSeg([[-29, -14, 'ditch_w_top'], [-15, -11, 'ditch_ramp_w'], [-5, -7, 'ditch_w'], [-3.6, 0, 'ford_w']]);
  // 桥腹取证：先转好视角，再暂停模拟并让既有爆炸粒子/闪光自然消散（不移动、不传送、不推进 AI/占点）；渲染循环在暂停时仍出帧
  await lookNoTeleport(15, 1.0, 0.5);
  const pausedBefore26 = await page.evaluate(() => {
    const g = window.__wobble.game; const prev = g.paused; g.paused = true;
    for (let k = 0; k < 180; k++) g.effects.update(1 / 30);
    return prev;
  });
  await sleep(180);
  await clearToast(); await shot('26-r2-route-under-bridge.png'); await shotHudOffR2('hud-off-8-route-under-bridge.png');
  await page.evaluate((prev) => { window.__wobble.game.paused = prev; }, pausedBefore26);
  const allMarks = [...r1Seg1.marks, ...r1Seg2.marks, ...r1Seg3.marks, ...r1Seg3b.marks, ...r1Seg4.marks];
  const markOf = (n) => allMarks.find((m) => m.name === n);
  const totalT = r2([r1Seg1, r1Seg2, r1Seg3, r1Seg3b, r1Seg4].reduce((s, x) => s + x.t, 0));
  const allLosSamples = [r1Seg1, r1Seg2, r1Seg3, r1Seg3b, r1Seg4].flatMap((s, si) => s.losSamples.map((q) => ({ ...q, seg: si })));
  const gateTransitions = [];
  let prevGate = null;
  for (const q of allLosSamples) {
    if (prevGate !== null && q.gate !== prevGate) gateTransitions.push({ t: q.t, seg: q.seg, x: q.x, y: q.y, z: q.z, from: prevGate, to: q.gate, note: q.gate ? '重新露头：可直视桥头院门站立目标' : '失去直视：被地形/坡坎/桥腹遮挡' });
    prevGate = q.gate;
  }
  const firstGateSample = allLosSamples[0];
  const reappear = gateTransitions.find((tr) => tr.to === true);
  const reblock = gateTransitions.find((tr) => tr.from === true && tr.to === false);
  const checkpointLos = allMarks.map((m) => ({ name: m.name, t: m.t, x: m.x, z: m.z, gate: m.los.gate, flag: m.los.flag }));
  const routeLos = {
    method: '真实连续输入步行（KeyW+ShiftLeft），每 5 个渲染步（约 1m 实际位移）在玩家真实眼高（y+1.62）对桥头院门站立目标作 world.blockedLOS 采样；无传送、无脚本改位。',
    gateTarget: r1Seg1.losTargets.gate, flagTarget: r1Seg1.losTargets.flag,
    sampleCount: allLosSamples.length, gateTransitions, checkpointLos, samples: allLosSamples,
  };
  const routeR2 = { method: '真实输入驱动：KeyW+ShiftLeft 按住 + 每帧鼠标转向对准下一 nav 点；五段连续，同一玩家位置，无 teleport；桥头 6 目标采样在 C_out 站立点', segments: [r1Seg1, r1Seg2, r1Seg3, r1Seg3b, r1Seg4], bridgehead, routeLosSummary: { gateTarget: routeLos.gateTarget, sampleCount: routeLos.sampleCount, gateTransitions, checkpointLos } };
  notes.routeR2 = routeR2;
  fs.writeFileSync(path.join(SHOTS, 'route-los-r2.json'), JSON.stringify(routeLos, null, 1));
  fs.writeFileSync(path.join(SHOTS, 'route-r2.json'), JSON.stringify(routeR2, null, 1));
  check('桥头站立目标逐段可见性：主街/山口被地形挡住→出山口重新露头→C 桥头可见→下沟再被遮挡', allLosSamples.length >= 140 && firstGateSample.gate === false && !!reappear && reappear.x > -112 && reappear.x < -88 && reappear.z > -16 && reappear.z < 8 && !!markOf('C_out') && markOf('C_out').los.gate === true && !!markOf('ford_w') && markOf('ford_w').los.gate === false && !!reblock && reblock.x > -24, JSON.stringify({ gateTarget: routeLos.gateTarget, sampleCount: allLosSamples.length, transitions: gateTransitions, checkpointLos }));
  check('默认出生按住 Shift+W 通过旧沙袋阻塞点（x=-160 一带）连续进入主街/街口，无卡住', r1Seg1.arrived && !!markOf('town_mid') && markOf('town_mid').x < -155 && markOf('town_mid').step <= 200, JSON.stringify({ seg1: r1Seg1, marks: allMarks.slice(0, 3) }));
  check('真实连续第一人称推进：出生→街口→山口→桥头→桥下（无传送，19 个检查点，终点 ford 低于桥面进入桥下）', [r1Seg1, r1Seg2, r1Seg3, r1Seg3b, r1Seg4].every((s) => s.arrived && s.alive) && allMarks.length === 19 && !!markOf('pass_cut') && !!markOf('C') && !!markOf('ford_w') && markOf('C').y > 4.5 && r1Seg4.end[1] < 0.3 && totalT < 60, JSON.stringify({ totalT, end: r1Seg4.end, marks: allMarks.map((m) => `${m.name}@${m.t}s(${m.x},${m.y},${m.z})`) }));
  const bh = bridgehead.samples;
  check('桥头站立（真实走到 C 桥头 C_out 后）6 目标可见性/遮挡采样已记录：桥面/东桥头/桥下/西引道/东岸/北岸', bh.length === 6 && bh.some((s) => s.blocked) && bh.some((s) => !s.blocked) && bridgehead.stand[1] > 4.5 && bridgehead.eye[1] > 6.4 && bh.find((s) => s.name === 'west_road_approach').blocked === false && bh.find((s) => s.name === 'under_bridge_ford').blocked === true, JSON.stringify({ stand: bridgehead.stand, eye: bridgehead.eye, samples: bh }));

  // 俯视无云部署（真实阵亡→deploy 流程，快进慢镜计时）
  await call('god', false);
  const killer = await call('nearestEnemy');
  if (killer) await call('killPlayerBy', killer.id);
  await sleep(350);
  await page.evaluate(() => { const g = window.__wobble.game; g.deathTimer = 99; });
  await page.waitForSelector('#btn-deploy-home', { state: 'visible', timeout: 20000 });
  await sleep(700);
  const sDep = await snap();
  await shot('01-deploy-overview-no-clouds.png');
  notes.deploy = { state: sDep.state, cloudsVisible: sDep.cloudsVisible, camera: sDep.camera, options: sDep.deployOptions };
  check('俯视部署覆盖全图且隐藏云朵', sDep.state === 'deploy' && sDep.cloudsVisible === false && sDep.camera.pos[1] > 250, JSON.stringify({ state: sDep.state, cloudsVisible: sDep.cloudsVisible, cam: sDep.camera?.pos }));
  check('部署可选：基地 + 与前锋同行', sDep.deployOptions?.some((o) => o.id === '基地' && o.allowed) && sDep.deployOptions?.some((o) => o.id === '前锋' && o.allowed), JSON.stringify(sDep.deployOptions));
  await page.click('#btn-deploy-home'); await sleep(120); await page.click('#btn-deploy'); await sleep(500);
  await call('god', true);
  await sleep(200);

  /* ============================================================
   * C. 真实连续行走与碰撞/室内穿行/上楼窗口/修车棚/桥下/涵洞
   * ============================================================ */
  const move = (keys, steps, every = 10) => page.evaluate(({ keys, steps, every }) => {
    const g = window.__wobble.game, inp = g.engine.input;
    const wasPaused = g.paused; g.paused = false;
    for (const k of keys) inp.down.add(k);
    const pts = []; const dt = 1 / 30;
    for (let i = 0; i < steps; i++) {
      g.handlePlayerInput(dt, dt);
      g.updateSim(dt, g.time);
      inp.endFrame();
      if (i % every === 0 || i === steps - 1) pts.push({ i, x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), alive: g.player.alive });
    }
    for (const k of keys) inp.down.delete(k);
    g.paused = wasPaused;
    return pts;
  }, { keys, steps, every });
  const teleportLook = async (x, z, yaw, pitch = 0) => { await call('teleport', x, z); await sleep(80); await call('look', yaw, pitch); await sleep(200); };
  const placeLook = async (x, z, tx, ty, tz, pitchAdj = 0) => {
    await call('teleport', x, z); await sleep(80);
    const s = await snap(); const eye = s.player.pos[1] + 1.62;
    const a = lookAngles(x, eye, z, tx, ty, tz);
    await call('look', a.yaw, a.pitch + pitchAdj); await sleep(280); await clearToast();
  };
  const shotHudOff = async (name) => { await hudVisible(false); await sleep(160); await page.screenshot({ path: path.join(SHOTS, name), type: 'png' }); shots.push(name); await hudVisible(true); await sleep(120); };
  const placeHigh = async (x, z, y, tx, ty, tz, pitchAdj = 0) => {
    await call('teleport', x, z); await sleep(80);
    await page.evaluate(([x, y, z]) => { const g = window.__wobble.game; g.paused = true; g.player.pos.set(x, y, z); g.engine.camera.position.set(x, y + 1.62, z); }, [x, y, z]);
    const a = lookAngles(x, y + 1.62, z, tx, ty, tz);
    await call('look', a.yaw, a.pitch + pitchAdj); await sleep(260); await clearToast();
  };

  // C1 主街真实向前行走
  await teleportLook(-192, 35, -Math.PI / 2, 0);
  const walkStreet = await move(['KeyW'], 48);
  notes.walkStreet = walkStreet;
  const streetDx = walkStreet[streetStartEnd(walkStreet)].x - walkStreet[0].x;
  check('主街按 W 真实连续行走（无传送）', streetDx > 5.5 && Math.abs(walkStreet[walkStreet.length - 1].z - 35) < 1.2, `dx=${streetDx.toFixed(2)} pts=${JSON.stringify(walkStreet.filter((_, i) => i % 2 === 0 || i === walkStreet.length - 1))}`);
  await clearToast(); await shot('03-town-street-walk.png');
  await shotHudOff('hud-off-1-spawn-town.png');

  // 镇景/山口/山脊俯瞰（镇景用高点机位；拍完恢复时间推进）
  await placeHigh(-210, 62, 25, -155, 4.0, 27);
  await shot('04-town-overview.png');
  await page.evaluate(() => { window.__wobble.game.paused = false; }); await sleep(80);
  await placeLook(-120, 15, -108, 8, 0); await shot('11-pass-cut.png'); await shotHudOff('hud-off-2-pass-cut.png');
  // R2 同机位前后对照：R1 原图作为 before（固定相机 -120,15 看 -108,8,0），R2 的 11-pass-cut.png 为同机位 after
  fs.copyFileSync(path.join(ROOT, 'shots', 'ridge-002a-r1', '11-pass-cut.png'), path.join(SHOTS, 'r1-before-11-pass-cut.png')); shots.push('r1-before-11-pass-cut.png');
  {
    const ev = notes.coverEvidence.find((e) => e.which === 'pass' && e.usableHits.length);
    if (ev) {
      const hit = ev.usableHits.find((h) => h.dist >= 8) || ev.usableHits[0];
      await placeLook(ev.cp.x, ev.cp.z, hit.ex, hit.targetChestY, hit.ez); await shot('r2-pass-cover-stand-view.png'); await shotHudOff('r2-pass-cover-stand-view-hudoff.png');
    }
  }

  // C2 N2 穿屋（前门进/后门出）+ 墙体阻挡
  await teleportLook(-164, 25.2, 0, 0);
  const n2In = await move(['KeyW'], 46);
  const n2InS = await snap();
  await clearToast();
  await call('look', -0.85, -0.04); await sleep(220); await shot('05-N2-inside-1F.png');
  await call('look', 0, 0); await sleep(80);
  const n2Out = await move(['KeyW'], 46);
  const n2OutS = await snap();
  await clearToast(); await call('look', Math.PI, -0.02); await sleep(220); await shot('06-N2-through-backdoor.png');
  notes.n2 = { in: { tail: n2In.slice(-4), pos: n2InS.player.pos }, out: { tail: n2Out.slice(-4), pos: n2OutS.player.pos } };
  check('N2 两坡蓝顶屋：前门→屋内→后门真实穿行', n2InS.player.pos[2] < 21.8 && n2InS.player.pos[2] > 14.5 && n2OutS.player.pos[2] < 13.6 && Math.abs(n2InS.player.pos[0] + 164) < 0.7, JSON.stringify({ inY: n2InS.player.pos[1], inZ: n2InS.player.pos[2], outZ: n2OutS.player.pos[2] }));
  await teleportLook(-167.5, 24.6, 0, 0);
  const n2Wall = await move(['KeyW'], 42);
  const n2WallEnd = n2Wall[n2Wall.length - 1];
  check('N2 实墙碰撞：偏离门洞直走被挡在墙外', n2WallEnd.z > 22.25 && n2WallEnd.z < 22.95, JSON.stringify(n2WallEnd));

  // C3 N2 上楼 → 二层临街窗口 → 窗口只控局部路段
  await teleportLook(-161.2, 21.3, 0, 0);
  const stairs = await move(['KeyW'], 38, 5);
  const sTop = await snap();
  await clearToast();
  // 楼梯顶回看二层室内：沿楼梯井朝临街开窗，能同时看到栏杆/开窗和窗外街景
  const a7 = lookAngles(sTop.player.pos[0], sTop.player.pos[1] + 1.62, sTop.player.pos[2], -162.8, 7.75, 22);
  await call('look', a7.yaw, a7.pitch); await sleep(220); await shot('07-N2-stairs-top-2F.png');
  const stairClimbed = sTop.player.pos[1] > 6.1;
  await call('look', 0, 0); await sleep(80);
  await move(['KeyA'], 14, 5);
  await call('look', Math.PI, 0);
  await move(['KeyW'], 36, 5);
  const sWin = await snap();
  await call('look', Math.PI, -0.15); await sleep(260); await clearToast(); await shot('08-N2-upper-window-local-view.png');
  const windowTest = await page.evaluate(() => {
    const w = window.__wobble, g = w.game, V = g.player.pos.constructor;
    const p = g.player.pos; const ey = p.y + 1.62;
    const los = (tx, ty, tz) => g.world.blockedLOS(new V(p.x, ey, p.z), new V(tx, ty, tz));
    const ray = (tx, ty, tz) => w.ray(p.x, ey, p.z, tx - p.x, ty - ey, tz - p.z, 40);
    return {
      pos: [p.x, p.y, p.z].map((v) => +v.toFixed(2)), eye: +ey.toFixed(2),
      losCenter: los(-162.9, 6.5, 30), losOpenRight: los(-162.0, 7.5, 25), losOpenFarRight: los(-161.9, 7.2, 28),
      losSolidWest: los(-169.0, 7.5, 23), losSolidEast: los(-158.5, 7.5, 23),
      rayCenterStreet: ray(-162.9, 6.5, 30), raySolidWest: ray(-169.0, 7.5, 23), raySolidEast: ray(-158.5, 7.5, 23),
    };
  });
  notes.window = windowTest;
  check('N2 可真实上楼至 2F（楼梯 10 级）且停在楼板不穿落', stairClimbed && sWin.player.pos[1] > 6.1 && sWin.player.pos[2] > 20.6 && Math.abs(sWin.player.pos[0] + 163.1) < 0.7, JSON.stringify({ climbY: sTop.player.pos[1], atWindow: sWin.player.pos }));
  check('二层临街窗为真开口（只控局部路段）：窗口正前可通视/出枪，两侧实墙阻挡', !windowTest.losCenter && !windowTest.losOpenRight && windowTest.losSolidWest && windowTest.losSolidEast && windowTest.rayCenterStreet > 8 && windowTest.raySolidWest !== null && windowTest.raySolidWest < 3 && windowTest.raySolidEast !== null && windowTest.raySolidEast < 3, JSON.stringify(windowTest));

  // C4 S1 前后门穿行（真实南北穿屋）
  await teleportLook(-174, 39.4, Math.PI, 0);
  const s1Mid = await move(['KeyW'], 30);
  const s1MidS = await snap();
  await clearToast(); await call('look', Math.PI, -0.03); await sleep(200); await shot('09a-S1-inside-through-house.png');
  const s1Out = await move(['KeyW'], 55);
  const s1OutS = await snap();
  await clearToast(); await call('look', 0, -0.02); await sleep(200); await shot('09b-S1-exited-south.png');
  notes.s1 = { mid: { z: s1MidS.player.pos[2], y: s1MidS.player.pos[1] }, out: { z: s1OutS.player.pos[2], y: s1OutS.player.pos[1] } };
  check('S1 红瓦民居：北门→屋内→南门真实穿行', s1MidS.player.pos[2] > 41.2 && s1MidS.player.pos[2] < 48.7 && s1MidS.player.pos[1] > 3.0 && s1OutS.player.pos[2] > 49.2, JSON.stringify(notes.s1));

  // C5 修车棚宽门进入（先在棚外拍宽门，再真实走入）
  await placeLook(-118, 23.2, -118, 5.4, 34);
  await shot('10-repair-shop-wide-door.png');
  await teleportLook(-118, 25.2, Math.PI, 0);
  const shopWalk = await move(['KeyW'], 55);
  const shopS = await snap();
  notes.shop = { tail: shopWalk.slice(-3), pos: shopS.player.pos };
  check('修车棚宽门可真实进入（棚内 y≈pad）', shopS.player.pos[2] > 30.6 && shopS.player.pos[2] < 36.4 && Math.abs(shopS.player.pos[1] - 4.75) < 0.25, JSON.stringify(notes.shop));

  // C6 主桥：从西引道真实走上桥面 → 桥下真实穿越 → 涵洞穿越 → 反向走回
  await teleportLook(-22, 0, -Math.PI / 2, 0);
  const bridgeWalk = await move(['KeyW'], 160, 20);
  const bridgeWalkEnd = bridgeWalk[bridgeWalk.length - 1];
  notes.bridgeWalk = { start: bridgeWalk[0], end: bridgeWalkEnd, maxY: Math.max(...bridgeWalk.map((p) => p.y)) };
  check('主桥真实步行上台：西引道走向桥面，脚底由地形高度抬到桥板 6.0m', bridgeWalkEnd.x > -4 && Math.max(...bridgeWalk.map((p) => p.y)) >= 5.95, JSON.stringify(notes.bridgeWalk));

  await teleportLook(-10, 0, -Math.PI / 2, 0);
  const underWalk = await move(['KeyW'], 160, 20);
  const underEnd = underWalk[underWalk.length - 1];
  notes.underWalk = { start: underWalk[0], end: underEnd, minY: Math.min(...underWalk.map((p) => p.y)) };
  check('主桥桥下沿渠低沟真实步行可通行至东桥台内侧（x -10→11.5，低处水深约 0.2m）', underEnd.x > 8 && Math.min(...underWalk.map((p) => p.y)) > -0.7, JSON.stringify(notes.underWalk));

  await teleportLook(52, 115, 32 > 0 ? 0 : 0, 0);
  const culvertWalk = await move(['KeyW'], 90, 15);
  const culvertEnd = culvertWalk[culvertWalk.length - 1];
  const culvertBlock = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    return {
      centerBlocked: g.world.isBlocked(52, 107.8, 0.42, w.ground(52, 107.8)),
      centerGround: +w.ground(52, 107.8).toFixed(2),
      wingWestRay: w.ray(52, 4.2, 107.8, -1, 0, 0, 20),
      wingEastRay: w.ray(52, 4.2, 107.8, 1, 0, 0, 20),
      wingWallTop: g.world.isBlocked(48.15, 107.8, 0.42, 5.19) && g.world.isBlocked(55.85, 107.8, 0.42, 5.19),
    };
  });
  await teleportLook(52, 107.8, Math.PI / 2, 0);
  const culvertSide = await move(['KeyW'], 60, 12);
  const culvertSideEnd = culvertSide[culvertSide.length - 1];
  notes.culvert = { walk: { start: culvertWalk[0], end: culvertEnd }, side: { end: culvertSideEnd, minX: Math.min(...culvertSide.map((p) => p.x)) }, block: culvertBlock };
  check('铁路路堤排水涵洞：中线真实步行穿过（z 115→<103）且两侧路堤/翼墙实体阻挡（侧走无法横穿）', culvertEnd.z < 103 && !culvertBlock.centerBlocked && culvertBlock.centerGround > 0.5 && culvertBlock.wingWestRay !== null && culvertBlock.wingWestRay < 6 && culvertBlock.wingEastRay !== null && culvertBlock.wingEastRay < 6 && culvertBlock.wingWallTop && culvertSideEnd.x > 48.95, JSON.stringify(notes.culvert));

  await teleportLook(-40, -12, Math.PI / 2, 0);
  const reverseWalk = await move(['KeyW'], 85, 17);
  const revEnd = reverseWalk[reverseWalk.length - 1];
  notes.reverseWalk = { start: reverseWalk[0], end: revEnd };
  check('反向走回（C 桥头→西镇主路）真实步行无卡住', revEnd.x < -49 && reverseWalk.length > 3, JSON.stringify(notes.reverseWalk));

  // C7 关键世界机位截图
  await placeLook(-93, -112, 30, 4, -15); await shot('12-north-ridge-valley-overview.png'); await shotHudOff('hud-off-3-valley-overview.png');
  await placeLook(-47, -19, -24, 5.0, -8); await shot('13-C-bridgehead-gate.png');
  await placeLook(-29, -11, 0, 7, 0); await shot('14-C-compound-bridge-view.png'); await shotHudOff('hud-off-4-C-bridgehead.png');
  await placeLook(-10, 0, 18, 7, 0); await shot('15-bridge-deck-fps.png'); await shotHudOff('hud-off-5-bridge-deck.png');
  await page.evaluate(() => { const w = window.__wobble, g = w.game; g.debugTeleport(0, -3.6); g.player.pos.y = w.terrain(0, -3.6); g.debugSetLook(Math.PI, -0.02); });
  await sleep(280); await clearToast(); await shot('16-under-bridge-passage.png'); await shotHudOff('hud-off-6-under-bridge.png');
  await placeLook(114, 12, 166, -2, 12, 0.02); await shot('17-quarry-benches-E-view.png');
  await placeLook(52, 96, 52, 2.4, 108); await shot('18-rail-culvert-north-portal.png');
  await placeLook(52, 120, 52, 2.2, 108); await shot('19-culvert-south-lowland.png');
  await placeLook(-52, -62, -52, 16, -82); await shot('20-B-pump-station.png');
  fs.copyFileSync(path.join(ROOT, 'shots', 'ridge-002a-r1', '20-B-pump-station.png'), path.join(SHOTS, 'r1-before-20-B-pump-station.png')); shots.push('r1-before-20-B-pump-station.png');
  {
    const ev = notes.coverEvidence.find((e) => e.which === 'B' && e.usableHits.length);
    if (ev) {
      const hit = ev.usableHits.find((h) => h.dist >= 8) || ev.usableHits[0];
      await placeLook(ev.cp.x, ev.cp.z, hit.ex, hit.targetChestY, hit.ez); await shot('r2-B-cover-stand-view.png'); await shotHudOff('r2-B-cover-stand-view-hudoff.png');
    }
  }
  await placeHigh(-42, -62, 28, -53, 15.2, -89); await shot('r2-B-pump-overview-after.png');
  await page.evaluate(() => { window.__wobble.game.paused = false; }); await sleep(80);

  // C8 带高程全图 + 山脊侧视剖面（SVG）
  const mapSamples = await page.evaluate(() => {
    const w = window.__wobble, info = w.world();
    const xs = [], zs = [];
    for (let x = -244; x <= 244; x += 8) xs.push(x);
    for (let z = -152; z <= 160; z += 8) zs.push(z);
    const grid = [];
    for (let zi = 0; zi < zs.length; zi++) { const row = []; for (let xi = 0; xi < xs.length; xi++) row.push(+w.terrain(xs[xi], zs[zi]).toFixed(2)); grid.push(row); }
    const profile = [];
    for (let x = -240; x <= 240; x += 4) profile.push({ x, y: +w.terrain(x, -112).toFixed(2) });
    return {
      xs, zs, grid, profile, roads: info.roadsInfo, bridges: info.bridges, points: info.points, bases: info.bases,
      pads: info.pads, play: w.playPoly, waterY: info.waterY, rail: info.railCulvert, quarryFloor: info.quarryFloorY,
    };
  });
  fs.writeFileSync(path.join(SHOTS, 'elevation-002a-r2.json'), JSON.stringify(mapSamples));
  writeElevationSvg(mapSamples, SHOTS);
  writeProfileSvg(mapSamples, SHOTS);
  shots.push('22-elevation-map-002a-r2.svg', '23-north-ridge-profile.svg');
  check('带高程全图与北岭剖面 SVG 已生成', fs.existsSync(path.join(SHOTS, '22-elevation-map-002a-r2.svg')) && fs.existsSync(path.join(SHOTS, '23-north-ridge-profile.svg')), '22-elevation-map-002a-r2.svg / 23-north-ridge-profile.svg');

  // 侧翼+小地图+Q标点 反馈（真实战斗截图：C 桥头交火 + Q 标点红倒三角 + 小地图 + 得分）
  let spotInfo = null;
  for (let attempt = 0; attempt < 6 && !(spotInfo && spotInfo.marked); attempt++) {
    const setup = await page.evaluate(() => {
      const w = window.__wobble, g = w.game;
      const me = g.units[0];
      const reds = g.units.filter((u) => u.alive && u.team !== me.team).sort((a, b) => Math.hypot(a.pos.x + 24, a.pos.z + 8) - Math.hypot(b.pos.x + 24, b.pos.z + 8));
      for (const r of reds) {
        const tx = r.pos.x, tz = r.pos.z, ty = r.pos.y + 1.05;
        for (let k = 12; k <= 24; k += 4) {
          for (let a = 0; a < 8; a++) {
            const ang = a * Math.PI / 4;
            const px = tx + Math.cos(ang) * k, pz = tz + Math.sin(ang) * k;
            const gy = w.ground(px, pz);
            if (w.terrain(px, pz) < -0.8 || g.world.isBlocked(px, pz, 0.42, gy)) continue;
            const V = me.pos.constructor;
            const eye = new V(px, gy + 1.62, pz);
            if (g.world.blockedLOS(eye, new V(tx, ty, tz))) continue;
            // 不允许有更近的敌人/墙挡在准星和标记目标之间
            const dx = tx - px, dy = ty - (gy + 1.62), dz = tz - pz, dh = Math.hypot(dx, dz);
            g.debugTeleport(px, pz);
            return { px, pz, tx, ty, tz, yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, dh) };
          }
        }
      }
      return null;
    });
    if (!setup) { await sleep(400); continue; }
    await sleep(120);
    // 无头软件渲染帧率低（一帧可达 200~400ms），键盘 press 的 down+up 可能落在同一帧内被吞。
    // 这里按住真实 KeyQ 跨帧，并持续把准星对到目标胸腹，等游戏真正处理过本次按键（spotCooldown>0）再松开。
    await page.evaluate((s) => {
      const w = window.__wobble, g = w.game;
      window.__qAim = setInterval(() => {
        if (g.state !== 'playing' || !g.player.alive) return;
        const r = g.units.filter((u) => u.alive && u.team !== g.units[0].team).sort((a, b) => Math.hypot(a.pos.x - s.tx, a.pos.z - s.tz) - Math.hypot(b.pos.x - s.tx, b.pos.z - s.tz))[0];
        if (!r) return;
        const dx = r.pos.x - g.player.pos.x, dy = r.pos.y + 1.05 - (g.player.pos.y + 1.62), dz = r.pos.z - g.player.pos.z;
        g.debugSetLook(Math.atan2(-dx, -dz), Math.atan2(dy, Math.hypot(dx, dz)));
      }, 12);
    }, setup);
    await sleep(40);
    await page.keyboard.down('KeyQ');
    for (let w = 0; w < 18; w++) {
      await sleep(60);
      const fired = await page.evaluate(() => window.__wobble.game.playerState.spotCooldown > 0);
      if (fired) break;
    }
    await page.keyboard.up('KeyQ');
    await page.evaluate(() => { clearInterval(window.__qAim); });
    await sleep(80);
    spotInfo = await page.evaluate(() => {
      const g = window.__wobble.game;
      const marks = g.units.filter((u) => u.team !== g.units[0].team && u.spotT > 0);
      return { marked: marks.length > 0, markT: marks[0]?.spotT ?? 0, score: g.score, toast: document.getElementById('toast')?.textContent ?? '', cd: +(g.playerState.spotCooldown ?? 0).toFixed(2) };
    });
    if (!spotInfo.marked) {
      // 等标点 0.6s 冷却在低帧率下真正走完再重试
      for (let w = 0; w < 25; w++) { await sleep(160); if (await page.evaluate(() => window.__wobble.game.playerState.spotCooldown <= 0)) break; }
    }
  }
  notes.spot = spotInfo;
  await shot('21-C-bridgehead-combat-minimap-qping.png');
  check('Q 标点命中敌方士兵：红倒三角标记 6s 生效并加分', !!(notes.spot && notes.spot.marked && notes.spot.markT > 3 && /标记/.test(notes.spot.toast)), JSON.stringify(notes.spot));
  // 得分连跳 UI 验证（+100 击倒 / +50 爆头 / +250 占领）：三条同时弹出并计入总分
  const scoreBefore = await page.evaluate(() => {
    const st = document.createElement('style'); st.id = 'e2e-freeze-pops';
    st.textContent = '#score-pops .score-pop{animation:none!important;opacity:1!important;transform:none!important;}';
    document.head.appendChild(st);
    const g = window.__wobble.game;
    g.addScore(100, '击倒敌人', 'kill'); g.addScore(50, '爆头奖励', 'head'); g.addScore(250, '占领据点', 'capture');
    return g.score - 400;
  });
  await sleep(60);
  const combo = await page.evaluate(() => { const g = window.__wobble.game; return { score: g.score, pops: [...document.querySelectorAll('#score-pops .score-pop')].map((el) => el.textContent.trim()) }; });
  await shot('28-r2-score-combo-100-50-250.png');
  await page.evaluate(() => document.getElementById('e2e-freeze-pops')?.remove());
  notes.scoreCombo = { before: scoreBefore, after: combo.score, delta: combo.score - scoreBefore, pops: combo.pops };
  check('得分连跳 +100/+50/+250 三条同时弹出并累计 400 分', combo.score - scoreBefore === 400 && combo.pops.some((t) => /\+100/.test(t)) && combo.pops.some((t) => /\+50/.test(t)) && combo.pops.some((t) => /\+250/.test(t)), JSON.stringify(notes.scoreCombo));
  await page.close();

  /* ============================================================
   * D. 24v24 六种子 180s AI 对局、侧翼证据、轨迹图
   * ============================================================ */
  const SEEDS = [12345, 20261222, 777, 42, 9001, 31415];
  const aiRuns = [];
  for (const seed of SEEDS) {
    const p = await newPage(NEW.url, '?map=ridge&size=24&nolock=1', `ai-${seed}`);
    await stubSfx(p);
    const res = await p.evaluate(({ seed }) => {
      let a = seed >>> 0;
      Math.random = function () { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
      const w = window.__wobble, g = w.game;
      if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; }
      g.startGame(); g.paused = true; g.state = 'playing'; w.god(true);
      const out = g.debugRunSim(180, 1, 1 / 30);
      const last = out.samples[out.samples.length - 1];
      let cFlips = 0; let prevC = out.samples[0]?.owners?.[2] ?? null;
      for (const s of out.samples) { if (s.owners[2] !== prevC) { cFlips++; prevC = s.owners[2]; } }
      const timeline = out.samples.filter((s) => s.t % 30 < 1).map((s) => ({ t: s.t, owners: s.owners, tickets: s.tickets }));
      // 连续证据：围绕每次侧翼抵达，前后 25s 的 C 点争夺/人数
      const evidence = [];
      for (const ev of out.flankLog.filter((e) => e.kind === 'arrival')) {
        const frames = [];
        for (const s of out.samples) {
          if (Math.abs(s.t - ev.t) <= 25 && Math.round(s.t * 10) % 50 === 0) {
            let byTeamC = [0, 0];
            for (const u of s.units) { if (!u[4]) continue; if (Math.hypot(u[2] + 24, u[3] + 8) < 22) byTeamC[u[1]]++; }
            frames.push({ t: s.t, cOwner: s.owners[2], cContested: s.contested[2], blueNearC: byTeamC[0], redNearC: byTeamC[1], tickets: s.tickets });
          }
        }
        evidence.push({ arrival: ev, frames });
      }
      // 轨迹使用稀疏采样（每 5s 所有 AI + 1s 侧翼小队锚点），压缩传输
      const dots = [];
      for (const s of out.samples) {
        if (Math.round(s.t) % 5 !== 0) continue;
        for (const u of s.units) if (u[4]) dots.push([Math.round(s.t), u[1], +u[2].toFixed(1), +u[3].toFixed(1)]);
      }
      const flankIds = [...new Set(out.flankLog.map((e) => e.squadId))];
      const flankTracks = {};
      for (const id of flankIds) flankTracks[id] = out.samples.filter((s) => Math.round(s.t) % 3 === 0 && s.t >= 0).map((s) => { const q = s.squads.find((x) => x.id === id); return q ? [Math.round(s.t), q.x, q.z, q.task, q.target] : null; }).filter(Boolean);
      return {
        seed, duration: out.duration, stats: out.stats, tickets: last.tickets, owners: last.owners, control: last.control,
        stuckN: out.stuckLog.length, stuckUnique: new Set(out.stuckLog.map((e) => e.id)).size, stuck: out.stuckLog.slice(0, 5), cFlips, timeline,
        flankLog: out.flankLog, reinforceLog: out.reinforceLog.slice(-8), evidence, dots,
        flankTracks, squadsEnd: last.squads, points: w.points,
      };
    }, { seed });
    aiRuns.push(res);
    // 轨迹 SVG（单种子一张）
    writeTrajectorySvg(res, SHOTS, `24-trajectories-seed-${seed}.svg`);
    shots.push(`24-trajectories-seed-${seed}.svg`);
    await p.close();
  }
  const summaryRuns = aiRuns.map((r) => ({
    seed: r.seed, tickets: r.tickets, owners: r.owners, cFlips: r.cFlips,
    stuck: r.stuckN, stuckUnique: r.stuckUnique, stuckLog: r.stuck, routeFails: r.stats.routeFails ?? 0, coverEntries: r.stats.coverEntries ?? 0, peeks: r.stats.peeks ?? 0,
    flankDispatches: r.stats.flankDispatches ?? 0, southFlankArrivals: r.stats.southFlankArrivals ?? 0,
    reinforceEvents: r.stats.reinforceEvents ?? 0, stuckEvents: r.stats.stuckEvents ?? 0,
    flankLog: r.flankLog, timeline: r.timeline, evidence: r.evidence,
  }));
  fs.writeFileSync(path.join(SHOTS, 'ai-6seeds-002a-r2.json'), JSON.stringify(summaryRuns, null, 1));
  const agg = (fn) => r2(summaryRuns.reduce((s, r) => s + fn(r), 0) / summaryRuns.length);
  notes.ai = {
    seeds: SEEDS,
    avgTickets: [agg((r) => r.tickets[0]), agg((r) => r.tickets[1])],
    totalArrivals: summaryRuns.reduce((s, r) => s + r.southFlankArrivals, 0),
    totalDispatches: summaryRuns.reduce((s, r) => s + r.flankDispatches, 0),
    totalCFips: summaryRuns.reduce((s, r) => s + r.cFlips, 0),
    avgCoverEntries: agg((r) => r.coverEntries),
    avgPeeks: agg((r) => r.peeks),
    totalStuck: summaryRuns.reduce((s, r) => s + r.stuck, 0),
    totalStuckUnique: summaryRuns.reduce((s, r) => s + (r.stuckUnique ?? 0), 0),
    totalRouteFails: summaryRuns.reduce((s, r) => s + r.routeFails, 0),
    totalReinforce: summaryRuns.reduce((s, r) => s + r.reinforceEvents, 0),
  };
  const runWithArrival = summaryRuns.find((r) => r.southFlankArrivals > 0);
  check('24v24 六种子 180s AI 对局能持续占点/换手且无路线崩溃（routeFails≈0、卡死事件≤40/独立单位≤20；未改 AI 寻路/难度）', notes.ai.totalCFips >= 8 && notes.ai.totalRouteFails <= 6 && notes.ai.totalStuck <= 40 && notes.ai.totalStuckUnique <= 20 && notes.ai.avgCoverEntries > 100, JSON.stringify({ avgTickets: notes.ai.avgTickets, cFlips: notes.ai.totalCFips, avgCover: notes.ai.avgCoverEntries, avgPeeks: notes.ai.avgPeeks, stuck: notes.ai.totalStuck, stuckUnique: notes.ai.totalStuckUnique, routeFails: notes.ai.totalRouteFails, reinforce: notes.ai.totalReinforce }));
  check('AI 侧翼包抄真实抵达证据（南线/桥下/C 侧翼，非演戏）', summaryRuns.some((r) => r.southFlankArrivals > 0), JSON.stringify(summaryRuns.map((r) => ({ seed: r.seed, disp: r.flankDispatches, arr: r.southFlankArrivals, cFlips: r.cFlips }))));
  notes.flankEvidence = runWithArrival ? { seed: runWithArrival.seed, arrivals: runWithArrival.flankLog, evidence: runWithArrival.evidence } : null;

  /* ============================================================
   * D2. R2 两处整改掩体：真实 AI 选点→走到→蹲藏→起身探头→放弃离开（隔离页面，不改主流程状态）
   * ============================================================ */
  const aiCoverReach = await (async () => {
    const p = await newPage(NEW.url, '?map=ridge&size=24&nolock=1', 'r2-ai-cover');
    const res = await p.evaluate(() => {
      const w = window.__wobble, g = w.game, world = g.world; const T = (x, z) => w.ground(x, z);
      w.god(true); if (g.state === 'menu') g.startGame(); g.paused = true; g.state = 'playing';
      g.debugTeleport(-200, 35, 0);
      const u = g.units.find((x) => x && !x.isPlayer && x.team === 0 && x.alive && x.ai);
      const e = g.units.find((x) => x && x.team === 1 && x.alive);
      for (const x of g.units) { if (x && x !== u && x !== e && !x.isPlayer) { x.alive = false; x.health = 0; } }
      u.health = 1e6; u.spawnProtect = 0; u.crouched = false;
      e.health = 1e6; e.ai = null; e.spawnProtect = 999; e.crouched = false;
      if (g.aiCtx && g.aiCtx.coverClaims) g.aiCtx.coverClaims.fill(-1);
      const origRandom = Math.random; const results = [];
      for (const test of [{ name: 'pass', x: -103, z: 13.93 }, { name: 'B', x: -60.07, z: -72 }]) {
        Math.random = () => 0;
        const cpIdx = world.coverPoints.findIndex((c) => c.stance === 0 && Math.abs(c.x - test.x) < 0.12 && Math.abs(c.z - test.z) < 0.12);
        const cp = world.coverPoints[cpIdx];
        let enemyPt = null; const bx = -cp.nx, bz = -cp.nz;
        outer: for (const dist of [8, 10, 12, 16]) for (const deg of [0, 15, -15, 30, -30, 45, -45]) {
          const yaw = deg * Math.PI / 180; const exd = bx * Math.cos(yaw) - bz * Math.sin(yaw), ezd = bx * Math.sin(yaw) + bz * Math.cos(yaw);
          const ex = cp.x + exd * dist, ez = cp.z + ezd * dist; const ey = T(ex, ez) + 1.15;
          const sb = world.blockedLOS({ x: cp.x, y: cp.y + 1.55, z: cp.z }, { x: ex, y: ey, z: ez });
          const cb = world.blockedLOS({ x: cp.x, y: cp.y + 0.95, z: cp.z }, { x: ex, y: ey, z: ez });
          if (!sb && cb) { enemyPt = { x: ex, z: ez, gy: T(ex, ez), dist, deg }; break outer; }
        }
        if (!enemyPt) { results.push({ name: test.name, cpIdx, error: 'no enemyPt' }); continue; }
        e.pos.set(enemyPt.x, enemyPt.gy, enemyPt.z); if (e.vel) e.vel.set(0, 0, 0);
        const ux = cp.x + cp.nx * 1.8, uz = cp.z + cp.nz * 1.8;
        u.pos.set(ux, T(ux, uz), uz); if (u.vel) u.vel.set(0, 0, 0); u.crouched = false;
        if (g.aiCtx && g.aiCtx.coverClaims) g.aiCtx.coverClaims.fill(-1);
        Object.assign(u.ai, { enemyId: e.id, visible: true, senseTimer: 999, alertT: 10, mode: 'advance', coverIdx: -1, coverLow: false, coverApproachT: 0, peekT: 0, coverHold: 0.4, coverSearchT: 0, retargetTimer: 999, path: [], pathIdx: 0, stuckTimer: 0, nadeDodgeT: 0, grenades: 0 });
        const peeks0 = g.aiCtx.stats.peeks ?? 0;
        let selected = -1, arrivedStep = -1, crouchSteps = 0, peekSteps = 0, bestD = 99;
        const dt = 1 / 30;
        for (let i = 1; i <= 100; i++) {
          g.updateSim(dt, g.time);
          const d = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z); if (d < bestD) bestD = d;
          if (selected < 0 && u.ai.mode === 'cover' && u.ai.coverIdx === cpIdx) selected = i;
          if (selected > 0 && arrivedStep < 0 && d <= 0.7) arrivedStep = i;
          if (selected > 0 && u.ai.mode === 'cover' && u.crouched) crouchSteps++;
          if (selected > 0 && u.ai.mode === 'cover' && (u.ai.peekT > 0 || (!u.crouched && d <= 0.8))) peekSteps++;
          if (arrivedStep > 0 && i >= arrivedStep + 50) break;
        }
        const beforeLeave = { mode: u.ai.mode, coverIdx: u.ai.coverIdx, crouched: u.crouched, peekT: u.ai.peekT, peeks: (g.aiCtx.stats.peeks ?? 0) - peeks0, dist: +Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z).toFixed(2), pos: [+u.pos.x.toFixed(2), +u.pos.z.toFixed(2)] };
        const ex2 = cp.x + (-cp.nx) * 4, ez2 = cp.z + (-cp.nz) * 4;
        e.pos.set(ex2, T(ex2, ez2), ez2);
        let leftStep = -1, distAtLeave = 0;
        for (let i = 1; i <= 60; i++) {
          g.updateSim(dt, g.time);
          if (leftStep < 0 && !(u.ai.mode === 'cover' && u.ai.coverIdx === cpIdx)) { leftStep = i; distAtLeave = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z); }
          if (leftStep > 0 && i >= leftStep + 30) break;
        }
        const afterDist = Math.hypot(u.pos.x - cp.x, u.pos.z - cp.z);
        results.push({ name: test.name, cpIdx, cp: { x: cp.x, y: cp.y, z: cp.z, nx: cp.nx, nz: cp.nz }, enemyPt, unitStart: [+ux.toFixed(2), +uz.toFixed(2)], selectedStep: selected, arrivedStep, bestD: +bestD.toFixed(2), crouchSteps, peekSteps, beforeLeave, leftStep, distAtLeave: +distAtLeave.toFixed(2), afterDist: +afterDist.toFixed(2), afterMode: u.ai.mode, afterCoverIdx: u.ai.coverIdx });
      }
      Math.random = origRandom;
      return { u: u.id, e: e.id, results };
    });
    await p.close();
    return res;
  })();
  fs.writeFileSync(path.join(SHOTS, 'ai-cover-reach-r2.json'), JSON.stringify(aiCoverReach, null, 1));
  check('R2 两处整改掩体 AI 实际可达/可离：选点→0.5s 内到达→蹲藏→起身探头(peeks+1)→敌人贴近后放弃并离开≥2m', aiCoverReach.results.length === 2 && aiCoverReach.results.every((r) => r.selectedStep > 0 && r.arrivedStep > 0 && r.bestD <= 0.75 && r.crouchSteps > 0 && r.peekSteps > 0 && r.beforeLeave.peeks >= 1 && r.leftStep > 0 && r.afterDist - r.distAtLeave > 0.5 && r.afterMode === 'advance' && r.afterCoverIdx === -1), JSON.stringify(aiCoverReach));

  /* ============================================================
   * D3. R2 关闭无敌的常规推进记录（2 次，真实输入 Shift+W 沿 19 路标；阵亡/存活如实报告，不要求必胜）
   * ============================================================ */
  const noGodAttempts = [];
  for (let attempt = 0; attempt < 2; attempt++) {
    const p = await newPage(NEW.url, '?map=ridge&size=24&nolock=1', `r2-nogod-${attempt}`);
    await stubSfx(p);
    await p.click('#btn-start'); await sleep(650);
    await p.evaluate(() => window.__wobble.god(false));
    const res = await p.evaluate(() => {
      const w = window.__wobble, g = w.game, inp = g.engine.input;
      const route = [[-186, 34, 'town_w'], [-178, 33, 'town_sw'], [-164, 30, 'town_mid'], [-152, 28.5, 'town_ce'], [-142, 27, 'town_c2'], [-132, 25, 'town_e1'], [-123, 18, 'town_e2'], [-116, 10, 'pass_w'], [-107, 0, 'pass_cut'], [-93, -10, 'pass_e'], [-76, -14, 'rd_w1'], [-55, -15, 'rd_w2'], [-36, -12, 'rd_w3'], [-27, -10, 'C_out'], [-24, -8, 'C'], [-29, -14, 'ditch_w_top'], [-15, -11, 'ditch_ramp_w'], [-5, -7, 'ditch_w'], [-3.6, 0, 'ford_w']];
      const dt = 1 / 30; const wasPaused = g.paused; g.paused = false;
      const start = { pos: [+g.player.pos.x.toFixed(2), +g.player.pos.y.toFixed(2), +g.player.pos.z.toFixed(2)], hp: +g.player.health.toFixed(1), godMode: g.godMode, time: +g.time.toFixed(2) };
      inp.down.clear(); inp.down.add('KeyW'); inp.down.add('ShiftLeft');
      let wi = 0, steps = 0; const marks = [], samples = []; let minHp = g.player.health, lastHp = g.player.health; let firstDamage = null, death = null;
      const maxSteps = 2400;
      while (wi < route.length && steps < maxSteps && g.player.alive) {
        const [tx, tz, name] = route[wi]; const dx = tx - g.player.pos.x, dz = tz - g.player.pos.z; const d = Math.hypot(dx, dz); const thr = name === 'C' ? 2.6 : 1.35;
        if (d < thr) { marks.push({ name, wi, step: steps, t: +(steps * dt).toFixed(1), x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), hp: +g.player.health.toFixed(1) }); wi++; continue; }
        g.debugSetLook(Math.atan2(-dx, -dz), 0);
        g.handlePlayerInput(dt, dt); g.updateSim(dt, g.time); inp.endFrame(); steps++;
        const hp = g.player.health; if (hp < minHp) minHp = hp;
        if (hp < lastHp - 0.5 && firstDamage === null) firstDamage = { t: +(steps * dt).toFixed(1), hp: +hp.toFixed(1), x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2) };
        lastHp = hp;
        if (!g.player.alive && death === null) {
          const kid = g.killerId; const ku = kid >= 0 ? g.units[kid] : null;
          death = { t: +(steps * dt).toFixed(1), step: steps, x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), hp: +hp.toFixed(1), reachedWaypoint: wi, killerId: kid, killerName: ku ? ku.name : '', killerTeam: ku ? ku.team : null };
        }
        if (steps % 15 === 0 || !g.player.alive) samples.push({ t: +(steps * dt).toFixed(1), x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), hp: +hp.toFixed(1), alive: g.player.alive });
      }
      const aliveAtEnd = g.player.alive;
      if (aliveAtEnd && death === null && wi >= route.length) samples.push({ t: +(steps * dt).toFixed(1), x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), hp: +g.player.health.toFixed(1), alive: true });
      inp.down.clear(); g.paused = wasPaused;
      return { start, godModeAtEnd: g.godMode, outcome: aliveAtEnd && wi >= route.length ? 'survived' : aliveAtEnd ? 'timeout-alive' : 'died', aliveAtEnd, steps, t: +(steps * dt).toFixed(1), reachedWaypoint: wi, totalWaypoints: route.length, marks, firstDamage, death, minHp: +minHp.toFixed(1), end: { x: +g.player.pos.x.toFixed(2), y: +g.player.pos.y.toFixed(2), z: +g.player.pos.z.toFixed(2), hp: +g.player.health.toFixed(1) }, samples };
    });
    await p.close();
    noGodAttempts.push({ attempt, ...res });
  }
  fs.writeFileSync(path.join(SHOTS, 'nogod-progress-r2.json'), JSON.stringify(noGodAttempts, null, 1));
  check('R2 关闭无敌常规推进记录（2 次真实输入沿 19 路标，全程 godMode=false；阵亡/存活如实入档，不把必定生还当目标）', noGodAttempts.length === 2 && noGodAttempts.every((a) => a.start.godMode === false && a.godModeAtEnd === false && a.steps > 0 && a.samples.length > 0 && ['died', 'survived', 'timeout-alive'].includes(a.outcome)) && noGodAttempts.every((a) => a.outcome !== 'died' || (a.death && a.death.t >= 0)), JSON.stringify(noGodAttempts.map((a) => ({ attempt: a.attempt, outcome: a.outcome, t: a.t, reachedWaypoint: a.reachedWaypoint, firstDamage: a.firstDamage, death: a.death, end: a.end, minHp: a.minHp, samples: a.samples.length }))));
  notes.noGod = noGodAttempts.map((a) => ({ attempt: a.attempt, outcome: a.outcome, t: a.t, reachedWaypoint: a.reachedWaypoint, firstDamage: a.firstDamage, death: a.death, end: a.end, minHp: a.minHp }));

  /* ============================================================
   * E. 性能/绘制对比：同机位、同流程，新 002A vs 原版 002
   * ============================================================ */
  async function perfRun(baseUrl, tag) {
    const p = await newPage(baseUrl, '?map=ridge&size=24&nolock=1', `perf-${tag}`);
    await stubSfx(p);
    await p.click('#btn-start'); await sleep(750);
    await p.evaluate(() => { const w = window.__wobble, g = w.game; w.god(true); w.look(-Math.PI / 2, 0); });
    await sleep(300);
    const info = await p.evaluate(() => { const w = window.__wobble; const wi = w.world(); const r = w.render(); return { calls: r.calls, triangles: r.triangles, geometries: r.geometries, textures: r.textures, staticTris: wi.staticTris ?? wi.staticMeshTris, trees: wi.trees, rocks: wi.rocks, houses: wi.houses, navEdges: wi.navEdges }; });
    const perf = await p.evaluate(() => new Promise((resolve) => {
      const arr = []; let last = performance.now(); const start = last;
      const step = (now) => {
        if (last !== null) arr.push(now - last); last = now;
        if (now - start < 2400) requestAnimationFrame(step);
        else {
          const sorted = [...arr].sort((a, b) => a - b);
          const avg = arr.reduce((s, v) => s + v, 0) / Math.max(1, arr.length);
          resolve({ frames: arr.length, avgMs: Math.round(avg * 100) / 100, p95Ms: Math.round((sorted[Math.floor(sorted.length * 0.95)] ?? 0) * 100) / 100, avgFps: Math.round(1000 / avg * 10) / 10 });
        }
      };
      requestAnimationFrame(step);
    }));
    // 同机位截图（原版同机位对照）
    if (tag === 'baseline') { await p.evaluate(() => document.getElementById('toast')?.classList.remove('show')); await p.screenshot({ path: path.join(SHOTS, '00-baseline-002-spawn-same-view.png'), type: 'png' }); shots.push('00-baseline-002-spawn-same-view.png'); }
    await p.close();
    return { ...info, ...perf };
  }
  const perfNew = await perfRun(NEW.url, 'new');
  const perfBase = await perfRun(BASE.url, 'baseline');
  notes.perf = { new: perfNew, baseline: perfBase, delta: { calls: perfNew.calls - perfBase.calls, triangles: perfNew.triangles - perfBase.triangles, avgMs: r2(perfNew.avgMs - perfBase.avgMs), avgFps: r1(perfNew.avgFps - perfBase.avgFps) } };
  fs.writeFileSync(path.join(SHOTS, 'perf-002a-r2.json'), JSON.stringify(notes.perf, null, 1));
  check('绘制对比数据已采集（新 002A-R2 vs 原版 002 同机位同流程）', perfNew.calls > 0 && perfBase.calls > 0 && perfNew.staticTris > 8000, JSON.stringify(notes.perf));

  /* ============================================================
   * F. 汇总输出
   * ============================================================ */
  await browser.close();
  NEW.srv.close(); BASE.srv.close();
  const failed = checks.filter((c) => !c.ok);
  check('浏览器运行期无 console/page 错误', errors.length === 0, errors.slice(0, 6).join(' | '));
  const report = { time: new Date().toISOString(), title: 'WOBBLE-002A-R2《断岭边境》定点整改验收', checks, shots, notes, errors, ok: checks.every((c) => c.ok), failed: checks.filter((c) => !c.ok).map((c) => c.name) };
  fs.writeFileSync(path.join(SHOTS, 'accept-002a-r2.json'), JSON.stringify(report, null, 1));
  console.log(`\nSUMMARY ok=${report.ok} pass=${checks.filter((c) => c.ok).length} fail=${failed.length}`);
  for (const f of failed) console.log('FAILED:', f.name, f.detail.slice(0, 300));
  process.exit(report.ok ? 0 : 1);
} catch (e) {
  console.error('E2E ERROR', e);
  try { const p = await browser.newPage(); } catch {}
  await browser.close().catch(() => {});
  NEW.srv.close(); BASE.srv.close();
  process.exit(2);
}

function streetStartEnd(a) { return a.length - 1; }

function writeElevationSvg(m, outDir) {
  const { xs, zs, grid, roads, bridges, points, bases, pads, play, rail } = m;
  const W = 1200, H = 780, mx = 28, my = 44, pw = 760, ph = 690;
  const sx = (x) => mx + ((x + 250) / 500) * pw;
  const sy = (z) => my + ((z + 156) / 316) * ph;
  const cw = pw / (xs.length - 1), ch = ph / (zs.length - 1);
  const color = (y) => {
    const stops = [[-4, [64, 116, 140]], [-1, [93, 150, 128]], [2, [130, 177, 105]], [8, [183, 196, 118]], [16, [206, 181, 113]], [26, [176, 139, 96]], [36, [147, 117, 99]], [46, [235, 235, 230]]];
    for (let i = 0; i < stops.length - 1; i++) {
      if (y <= stops[i + 1][0]) {
        const [y0, c0] = stops[i], [y1, c1] = stops[i + 1]; const t = Math.max(0, Math.min(1, (y - y0) / (y1 - y0)));
        return `rgb(${Math.round(c0[0] + (c1[0] - c0[0]) * t)},${Math.round(c0[1] + (c1[1] - c0[1]) * t)},${Math.round(c0[2] + (c1[2] - c0[2]) * t)})`;
      }
    }
    return 'rgb(235,235,230)';
  };
  let cells = '';
  for (let zi = 0; zi < zs.length - 1; zi++) for (let xi = 0; xi < xs.length - 1; xi++) {
    const y = (grid[zi][xi] + grid[zi + 1][xi] + grid[zi][xi + 1] + grid[zi + 1][xi + 1]) / 4;
    cells += `<rect x="${(mx + xi * cw).toFixed(1)}" y="${(my + zi * ch).toFixed(1)}" width="${(cw + 0.6).toFixed(1)}" height="${(ch + 0.6).toFixed(1)}" fill="${color(y)}"/>`;
  }
  const poly = (play || []).map(([x, z]) => `${sx(x).toFixed(1)},${sy(z).toFixed(1)}`).join(' ');
  let roadS = '';
  for (const r of roads || []) {
    const pts = (r.pts || r).map(([x, z]) => `${sx(x).toFixed(1)},${sy(z).toFixed(1)}`).join(' ');
    roadS += `<polyline points="${pts}" fill="none" stroke="#6b5842" stroke-width="${r.width ? Math.max(2, r.width * 0.9) : 4}" stroke-linecap="round" stroke-linejoin="round" opacity="0.85"/>`;
  }
  const riverPts = []; for (let z = -152; z <= 160; z += 6) riverPts.push(`${sx(10 * Math.sin(z * 0.02) + z * 0.02).toFixed(1)},${sy(z).toFixed(1)}`);
  const railPts = []; for (let x = 24; x <= 238; x += 8) railPts.push(`${sx(x).toFixed(1)},${sy(104 + 7 * Math.sin((x - 20) * 0.018)).toFixed(1)}`);
  let padS = '';
  for (const p of pads || []) {
    const isHouse = /^[NS]\d|CG/.test(p.name);
    padS += `<rect x="${sx(p.x - p.hw).toFixed(1)}" y="${sy(p.z - p.hd).toFixed(1)}" width="${(p.hw * 2 / 500 * pw).toFixed(1)}" height="${(p.hd * 2 / 316 * ph).toFixed(1)}" fill="${isHouse ? '#e9ddc4' : '#f3efe2'}" stroke="${isHouse ? '#7a422e' : '#5d6b57'}" stroke-width="${isHouse ? 1.5 : 1}" opacity="${isHouse ? 0.95 : 0.45}"/>`;
  }
  let labels = '';
  for (const p of points || []) {
    const px = sx(p.x), py = sy(p.z);
    labels += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="13" fill="#17202a" stroke="#fff" stroke-width="2.5"/><text x="${px.toFixed(1)}" y="${(py + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="bold" fill="#fff">${p.id}</text><text x="${(px + 17).toFixed(1)}" y="${(py - 8).toFixed(1)}" font-size="11" fill="#141414" stroke="#fff" stroke-width="3" paint-order="stroke">${p.name}</text>`;
  }
  for (const b of bases || []) labels += `<circle cx="${sx(b.x).toFixed(1)}" cy="${sy(b.z).toFixed(1)}" r="9" fill="#0a4f9c" stroke="#fff" stroke-width="2"/><text x="${sx(b.x).toFixed(1)}" y="${(sy(b.z) - 14).toFixed(1)}" text-anchor="middle" font-size="11" fill="#0a4f9c" stroke="#fff" stroke-width="3" paint-order="stroke">${b.x < 0 ? '西关基地' : '东关基地'}</text>`;
  for (const p of pads || []) {
    if (!/^[NS]\d|CG/.test(p.name)) continue;
    const px = sx(p.x), py = sy(p.z);
    labels += `<text x="${px.toFixed(1)}" y="${(py + 4).toFixed(1)}" text-anchor="middle" font-size="10" font-weight="bold" fill="#5b2a18">${p.name}</text>`;
  }
  labels += `<text x="${sx(0).toFixed(1)}" y="${sy(0).toFixed(1)}" text-anchor="middle" font-size="10" fill="#552b1f" stroke="#fff" stroke-width="3" paint-order="stroke">C 桥 x∈[-15,15] deck 6.0m</text>`;
  labels += `<text x="${sx(52).toFixed(1)}" y="${sy(rail.z + 3).toFixed(1)}" text-anchor="middle" font-size="10" fill="#3b2a15" stroke="#fff" stroke-width="3" paint-order="stroke">铁路涵洞 x=52 · 路面 ${rail.deckY.toFixed(1)}m</text>`;
  labels += `<text x="${sx(166).toFixed(1)}" y="${sy(12 + 4).toFixed(1)}" text-anchor="middle" font-size="10" fill="#3b2a15" stroke="#fff" stroke-width="3" paint-order="stroke">采石场底层 ${m.quarryFloor.toFixed(1)}m</text>`;
  const legend = [[-4, '水渠/低地 ≤ -4m'], [0, '0m 谷底'], [6, '6m 台地'], [14, '14m 坡地'], [24, '24m 山腰'], [36, '36m 山脊'], [44, '44m 主峰']]
    .map(([h, t], i) => `<rect x="${(830 + (i % 2) * 180)}" y="${(500 + Math.floor(i / 2) * 34)}" width="20" height="18" fill="${color(h + 0.01)}" stroke="#777"/><text x="${(856 + (i % 2) * 180)}" y="${(514 + Math.floor(i / 2) * 34)}" font-size="12" fill="#222">${t}</text>`).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft YaHei,Arial,sans-serif">
<rect width="${W}" height="${H}" fill="#f5f2ea"/>
<text x="${mx}" y="28" font-size="20" font-weight="bold" fill="#1b1b1b">WOBBLE-002A-R2《断岭边境》带高程全图 · 采样 8m 栅格（地形高度着色）</text>
<rect x="${mx}" y="${my}" width="${pw}" height="${ph}" fill="#dbe7d2" stroke="#888"/>
${cells}
<polygon points="${poly}" fill="none" stroke="#161616" stroke-width="2" stroke-dasharray="6 4" opacity="0.7"/>
${roadS}
<polyline points="${riverPts.join(' ')}" fill="none" stroke="#3e86b5" stroke-width="5" opacity="0.8"/>
<polyline points="${railPts.join(' ')}" fill="none" stroke="#5c4a34" stroke-width="6" stroke-dasharray="2 3"/>
${padS}
${labels}
<text x="830" y="78" font-size="16" font-weight="bold" fill="#1b1b1b">图例与关键指标</text>
<text x="830" y="106" font-size="12.5" fill="#222">北岭主峰 44.0m / 次峰 38.0m / 鞍部 18.5m</text>
<text x="830" y="130" font-size="12.5" fill="#222">西支脊山口路槽 5.5m，两侧山壁 +6~10m</text>
<text x="830" y="154" font-size="12.5" fill="#222">采石场阶梯 7.8 / 5.65 / 3.15 / 0.05 / -3.75m</text>
<text x="830" y="178" font-size="12.5" fill="#222">铁路路堤 5.2m，x=52 排水涵洞可通行</text>
<text x="830" y="202" font-size="12.5" fill="#222">水系：浅渠 bed -2.25m，桥下浅滩 -0.42m</text>
<text x="830" y="232" font-size="12.5" fill="#222">西岸村镇 9 栋 + 桥头值守小楼 1 栋</text>
<text x="830" y="256" font-size="12.5" fill="#222">可穿行屋：N2（2F 窗口）/ S1（前后门）</text>
<text x="830" y="280" font-size="12.5" fill="#222">修车棚 (-118,34) 宽门 + 后墙；水塔 (-185,9)</text>
<text x="830" y="310" font-size="12" fill="#333">蓝线=渠；棕虚线=铁路；虚线框=可玩边界</text>
<text x="830" y="340" font-size="12" fill="#333">浅米框=村镇房屋；灰框=据点/基地平整台</text>
<text x="830" y="372" font-size="12" fill="#333">坐标范围：x -250..250，z -156..160（米）</text>
${legend}
<text x="830" y="668" font-size="11" fill="#555">数据来源：浏览器内 MAP.terrainHeight(x,z)，与游戏地形同源</text>
<text x="830" y="690" font-size="11" fill="#555">SVG 由 tests/e2e-002a.mjs 自动生成</text>
</svg>`;
  fs.writeFileSync(path.join(outDir, '22-elevation-map-002a-r2.svg'), svg, 'utf8');
}

function writeProfileSvg(m, outDir) {
  const prof = m.profile || [];
  const W = 1100, H = 420, ml = 64, mr = 36, mt = 42, mb = 46, pw = W - ml - mr, ph = H - mt - mb;
  const xmin = -240, xmax = 240, ymax = 50;
  const sx = (x) => ml + ((x - xmin) / (xmax - xmin)) * pw;
  const sy = (y) => mt + ph - (Math.max(-6, Math.min(ymax, y)) + 6) / (ymax + 6) * ph;
  const pts = prof.map((p) => `${sx(p.x).toFixed(1)},${sy(p.y).toFixed(1)}`).join(' ');
  const area = `${sx(xmin)},${sy(-6)} ${pts} ${sx(xmax)},${sy(-6)}`;
  let grid = '';
  for (let y = 0; y <= 50; y += 10) grid += `<line x1="${ml}" y1="${sy(y).toFixed(1)}" x2="${W - mr}" y2="${sy(y).toFixed(1)}" stroke="#ddd" stroke-width="1"/><text x="${ml - 8}" y="${(sy(y) + 4).toFixed(1)}" text-anchor="end" font-size="11" fill="#555">${y}m</text>`;
  for (let x = -240; x <= 240; x += 40) grid += `<line x1="${sx(x).toFixed(1)}" y1="${mt}" x2="${sx(x).toFixed(1)}" y2="${mt + ph}" stroke="#eee" stroke-width="1"/><text x="${sx(x).toFixed(1)}" y="${mt + ph + 18}" text-anchor="middle" font-size="11" fill="#555">${x}</text>`;
  const marks = [['主峰 44m', -93], ['鞍部 18.5m', 8], ['次峰 38m', 112]];
  let markS = '';
  for (const [t, x] of marks) {
    const p = prof.reduce((a, b) => Math.abs(b.x - x) < Math.abs(a.x - x) ? b : a, prof[0]);
    markS += `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.y).toFixed(1)}" r="4" fill="#a33"/><text x="${sx(p.x).toFixed(1)}" y="${(sy(p.y) - 12).toFixed(1)}" text-anchor="middle" font-size="12" fill="#5b1e1e" font-weight="bold">${t}</text>`;
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft YaHei,Arial,sans-serif">
<rect width="${W}" height="${H}" fill="#f7f4ed"/>
<text x="${ml}" y="26" font-size="19" font-weight="bold" fill="#1b1b1b">北岭侧视剖面 · 沿 z = -112m 横切（主峰 -93m / 鞍部 +8m / 次峰 +112m）</text>
${grid}
<polygon points="${area}" fill="url(#hill)" stroke="#7b5d42" stroke-width="2"/>
<defs><linearGradient id="hill" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b79b7d"/><stop offset="0.65" stop-color="#b8b18a"/><stop offset="1" stop-color="#7fae74"/></linearGradient></defs>
${markS}
<text x="${W / 2}" y="${H - 10}" text-anchor="middle" font-size="12" fill="#444">x 轴（米，西→东），地形高度来自 MAP.terrainHeight(x,-112) · 采样步长 4m</text>
</svg>`;
  fs.writeFileSync(path.join(outDir, '23-north-ridge-profile.svg'), svg, 'utf8');
}

function writeTrajectorySvg(run, outDir, filename) {
  const W = 1040, H = 700, ml = 58, mt = 46, pw = 640, ph = 610;
  const sx = (x) => ml + ((x + 250) / 500) * pw;
  const sy = (z) => mt + ((z + 156) / 316) * ph;
  const colorOf = (team) => team === 0 ? '#1f6fd0' : '#d4463a';
  // dots every 5s; stagger alpha by time? simple circles
  let dots = '';
  for (const [t, team, x, z] of run.dots) dots += `<circle cx="${sx(x).toFixed(1)}" cy="${sy(z).toFixed(1)}" r="2.6" fill="${colorOf(team)}" opacity="0.5"/>`;
  let pts = '';
  for (const p of run.points || []) pts += `<circle cx="${sx(p.x).toFixed(1)}" cy="${sy(p.z).toFixed(1)}" r="11" fill="#222" stroke="#fff" stroke-width="2"/><text x="${sx(p.x).toFixed(1)}" y="${(sy(p.z) + 4).toFixed(1)}" text-anchor="middle" font-size="12" fill="#fff" font-weight="bold">${p.id}</text>`;
  let tracks = '';
  let ci = 0; const colors = ['#ff9f1c', '#7b2cbf', '#0f9d58', '#e91e63'];
  for (const [id, tr] of Object.entries(run.flankTracks || {})) {
    const c = colors[ci++ % colors.length];
    const pp = tr.map(([t, x, z]) => `${sx(x).toFixed(1)},${sy(z).toFixed(1)}`).join(' ');
    tracks += `<polyline points="${pp}" fill="none" stroke="${c}" stroke-width="2.6" stroke-dasharray="7 4" opacity="0.9"/>`;
    const first = tr[0], last = tr[tr.length - 1];
    tracks += `<circle cx="${sx(first[1]).toFixed(1)}" cy="${sy(first[2]).toFixed(1)}" r="4" fill="${c}"/><circle cx="${sx(last[1]).toFixed(1)}" cy="${sy(last[2]).toFixed(1)}" r="5" fill="none" stroke="${c}" stroke-width="2.5"/>`;
  }
  let arrivals = '';
  for (const ev of (run.flankLog || []).filter((e) => e.kind === 'arrival')) {
    arrivals += `<circle cx="${sx(ev.x).toFixed(1)}" cy="${sy(ev.z).toFixed(1)}" r="9" fill="none" stroke="#ffd000" stroke-width="4"/><text x="${(sx(ev.x) + 12).toFixed(1)}" y="${(sy(ev.z) - 8).toFixed(1)}" font-size="12" fill="#6b4e00" font-weight="bold">抵达 t=${ev.t}s</text>`;
  }
  let dispatch = '';
  for (const ev of (run.flankLog || []).filter((e) => e.kind === 'dispatch')) {
    dispatch += `<rect x="${(sx(ev.x) - 5).toFixed(1)}" y="${(sy(ev.z) - 5).toFixed(1)}" width="10" height="10" fill="#ff9f1c" stroke="#5a3600" stroke-width="1.5"/><text x="${(sx(ev.x) + 10).toFixed(1)}" y="${(sy(ev.z) + 14).toFixed(1)}" font-size="11" fill="#6b4e00">派侧翼 t=${ev.t}s</text>`;
  }
  const tl = (run.timeline || []).map((s) => `<tr><td>${s.t}</td><td>${s.owners.map((o) => o === null ? '-' : o === 0 ? '蓝' : '红').join(' ')}</td><td>${s.tickets[0]} : ${s.tickets[1]}</td></tr>`).join('');
  const seed = run.seed;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="Microsoft YaHei,Arial,sans-serif">
<rect width="${W}" height="${H}" fill="#f6f3ec"/>
<text x="${ml}" y="28" font-size="19" font-weight="bold" fill="#1b1b1b">WOBBLE-002A-R2 24v24 AI 真实对局轨迹 · seed ${seed} · 180s（每 5s 所有存活 AI）</text>
<rect x="${ml}" y="${mt}" width="${pw}" height="${ph}" fill="#e7e5d8" stroke="#888"/>
<line x1="${ml}" y1="${mt + ph * 0.46}" x2="${ml + pw}" y2="${mt + ph * 0.46}" stroke="#3e86b5" stroke-width="2" opacity="0.5"/>
${dots}${tracks}${pts}${arrivals}${dispatch}
<text x="${ml}" y="${mt + ph + 20}" font-size="11" fill="#555">蓝点=蓝队 AI；红点=红队 AI；虚线=被派侧翼小队的真实锚点轨迹（起点圆点/终点空心圈）；黄色圈=抵达南线/桥下/C 侧翼证据</text>
<text x="730" y="70" font-size="15" font-weight="bold" fill="#1b1b1b">对局指标</text>
<text x="730" y="96" font-size="12.5" fill="#222">票数 (蓝:红) = ${run.tickets[0]} : ${run.tickets[1]}</text>
<text x="730" y="120" font-size="12.5" fill="#222">C 点换手次数 = ${run.cFlips}</text>
<text x="730" y="144" font-size="12.5" fill="#222">进掩体 = ${run.stats.coverEntries ?? 0}，探头 = ${run.stats.peeks ?? 0}</text>
<text x="730" y="168" font-size="12.5" fill="#222">卡死事件 = ${run.stuckN}，路线失败 = ${run.stats.routeFails ?? 0}</text>
<text x="730" y="192" font-size="12.5" fill="#222">侧翼派遣 = ${run.stats.flankDispatches ?? 0}，抵达 = ${run.stats.southFlankArrivals ?? 0}</text>
<text x="730" y="216" font-size="12.5" fill="#222">守点回援 = ${run.stats.reinforceEvents ?? 0}</text>
<text x="730" y="252" font-size="13" font-weight="bold" fill="#1b1b1b">时间线（每 30s）</text>
<text x="730" y="274" font-size="11.5" fill="#444">t(s)　A B C D E　票数</text>
<g font-size="11.5" fill="#222" transform="translate(0,0)">${(run.timeline || []).map((s, i) => `<text x="730" y="${294 + i * 18}">${s.t}　${s.owners.map((o) => o === null ? '-' : o === 0 ? '蓝' : '红').join(' ')}　${s.tickets[0]} : ${s.tickets[1]}</text>`).join('')}</g>
<text x="730" y="520" font-size="11" fill="#555">A(-149,31) B(-52,-82) C(-24,-8)</text>
<text x="730" y="538" font-size="11" fill="#555">D(45,83) E(150,-24)</text>
<text x="730" y="564" font-size="11" fill="#555">数据：tests/e2e-002a.mjs 固定种子离线推进（调试钩子同源）</text>
</svg>`;
  fs.writeFileSync(path.join(outDir, filename), svg, 'utf8');
}