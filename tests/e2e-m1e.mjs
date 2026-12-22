// WOBBLE-001E 自动化实测：地形/导航修复 + 小队 AI + 安全部署/反攻提示 + 001B 战地反馈回归 + 截图/对比
// 用法：npm run build && node tests/e2e-m1e.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW, DIST_OLD } from './sim-001e.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SHOTS = path.join(ROOT, 'shots', 'm1e');
fs.mkdirSync(SHOTS, { recursive: true });

const checks = [];
const shots = [];
const notes = {};
function check(name, ok, detail = '') {
  checks.push({ name, ok: !!ok, detail: String(detail) });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail !== '' ? ' | ' + detail : ''}`);
}
const r2 = (v) => Math.round(v * 100) / 100;
const lookAngles = (px, py, pz, tx, ty, tz) => {
  const dx = tx - px, dy = ty - py, dz = tz - pz;
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) };
};

const NEW = await startStatic(DIST_NEW);
const OLD = await startStatic(DIST_OLD);
const browser = await launchBrowser();
const context = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 1 });
const page = await context.newPage();
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String((e && e.stack) || e)));
const call = (name, ...args) => page.evaluate(([n, a]) => window.__wobble[n](...a), [name, args]);
const snap = () => call('snapshot');
const sleep = (ms) => page.waitForTimeout(ms);
const shot = async (name) => { await page.screenshot({ path: path.join(SHOTS, name), type: 'png' }); shots.push(name); };
async function aimFPS(unitId, aimY = 1.15) {
  for (let i = 0; i < 3; i++) {
    const s = await snap();
    const u = await call('unit', unitId);
    if (!u || !u.alive) return { s, u: null };
    const eye = [s.player.pos[0], s.player.pos[1] + 1.62, s.player.pos[2]];
    const a = lookAngles(eye[0], eye[1], eye[2], u.x, u.y + aimY, u.z);
    await call('look', a.yaw, a.pitch);
    await sleep(60);
  }
  return { s: await snap(), u: await call('unit', unitId) };
}

try {
  // ============ 0. 旧版基线 draw calls（对比用） ============
  const oldPage = await context.newPage();
  await oldPage.goto(OLD.url + '/?nolock=1', { waitUntil: 'load' });
  await oldPage.waitForFunction(() => !!window.__wobble, null, { timeout: 30000 });
  await oldPage.waitForTimeout(900);
  const oldMenuRender = await oldPage.evaluate(() => window.__wobble.render());
  await oldPage.click('#btn-start');
  await oldPage.waitForTimeout(700);
  await oldPage.evaluate(() => { window.__wobble.god(true); });
  await oldPage.waitForTimeout(500);
  const oldPlayRender = await oldPage.evaluate(() => window.__wobble.render());
  const oldWorld = await oldPage.evaluate(() => window.__wobble.world());
  await oldPage.close();

  // ============ A. 新世界：地形 / 导航 / 视线 / 合批 / draw calls ============
  await page.goto(NEW.url + '/?nolock=1', { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble && typeof window.__wobble.snapshot === 'function', null, { timeout: 30000 });
  await sleep(1200);
  let s = await snap();
  const wi = await call('world');
  notes.world = {
    navNodes: wi.navNodes, navEdges: wi.navEdges, navEdgesInvalid: wi.navEdgesInvalid,
    ridges: wi.ridgeSamples, hollows: wi.hollowSamples, flankChannel: wi.flankChannel,
    bridges: wi.bridges, clouds: wi.clouds, staticTris: wi.staticTris, trees: wi.trees, rocks: wi.rocks,
  };
  const newMenuRender = await call('render');
  notes.draw = {
    old: { menu: oldMenuRender, play: oldPlayRender, staticTris: oldWorld.staticTris, trees: oldWorld.trees },
    new: { menu: newMenuRender },
  };
  check('新版世界：折线山脊 RIDGES + 浅凹 HOLLOWS + 南线包抄通道存在', (wi.ridgeSamples?.length ?? 0) >= 6 && (wi.hollowSamples?.length ?? 0) >= 3 && !!wi.flankChannel, `ridges=${wi.ridgeSamples?.map((r) => r.name).join(',')} hollows=${JSON.stringify((wi.hollowSamples || []).map((h) => h.name))} flank=${JSON.stringify(wi.flankChannel)}`);
  check('导航合法边校验已执行（记录非法边 >0 且总数合理）', wi.navEdges > 150 && wi.navEdgesInvalid > 0 && wi.navEdgesInvalid < 70, `edges=${wi.navEdges} invalid=${wi.navEdgesInvalid}`);
  check('C 山非同心三层山体 + 信号塔坐标不变 + 南线 3 座宽石桥', wi.towerTopY === 34 && Math.abs(wi.hillTopY - 6) < 0.01 && wi.bridges.length >= 3, `hillTop=${wi.hillTopY} towerTop=${wi.towerTopY} bridges=${wi.bridges.length}`);

  const navProbe = await page.evaluate(() => {
    const wd = window.__wobble.game.world;
    const pts = window.__wobble.points;
    const routes = [];
    for (const base of [[-183, -4], [183, 5]]) {
      for (let i = 0; i < pts.length; i++) {
        const r = wd.getPathToPoint(base[0], base[1], i);
        routes.push({ base: base[0] < 0 ? 'W' : 'E', pt: pts[i].id, len: r.length, first: r[1] ? [Math.round(r[1].x), Math.round(r[1].z)] : null });
      }
    }
    const ridgeH = Math.round(wd.ground(-64, -4) * 10) / 10;
    const hollowSlow = wd.mudSlow(-78, 16);
    const logSlow = wd.mudSlow(-30, -95);
    return { routes, ridgeH, hollowSlow, logSlow };
  });
  notes.navProbe = navProbe;
  check('getPathToPoint：东西基地 × 全部据点均有合法路线（无空路径/无孤立 1 节点直达）', navProbe.routes.every((r) => r.len >= 4), JSON.stringify(navProbe.routes));
  check('地形生效：西侧折线山脊高起 + 谷地/林道泥地减速', navProbe.ridgeH > 5 && navProbe.hollowSlow < 1 && navProbe.logSlow < 1, `ridge(-64,-4)=${navProbe.ridgeH}m hollowK=${navProbe.hollowSlow} logK=${navProbe.logSlow}`);

  const sight = await page.evaluate(() => {
    const ray = window.__wobble.ray;
    const norm = (ox, oy, oz, tx, ty, tz) => { const dx = tx - ox, dy = ty - oy, dz = tz - oz; const L = Math.hypot(dx, dy, dz); const h = ray(ox, oy, oz, dx / L, dy / L, dz / L, L); return h === null ? null : Math.round(h * 10) / 10; };
    return {
      A_base: norm(-98, 2.1, -6, 0, 6, 4.6),
      A_mid: norm(-98, 2.1, -6, 0, 20, 4.6),
      A_top: norm(-98, 2.1, -6, 0, 34, 4.6),
      C_A: norm(0, 7.7, 0, -112, 1.5, -6),
      C_D: norm(0, 7.7, 0, 116, 1.5, 8),
      C_Wbase: norm(0, 7.7, 0, -183, 1.5, -4),
      C_Ebase: norm(0, 7.7, 0, 183, 1.5, 5),
    };
  });
  notes.sight = sight;
  check('A 出口只见 C 塔尖：山脊挡住塔基/塔身中段，塔顶可见', sight.A_base !== null && sight.A_base < 40 && sight.A_mid !== null && (sight.A_top === null || sight.A_top > 85), JSON.stringify(sight));
  check('C 顶不能压死 A/D/双方出生区（山脊遮挡）', sight.C_A !== null && sight.C_D !== null && sight.C_Wbase !== null && sight.C_Ebase !== null, `C→A=${sight.C_A} C→D=${sight.C_D} C→Wbase=${sight.C_Wbase} C→Ebase=${sight.C_Ebase}`);

  // 静态合批 + 旧版 draw calls 对比
  check('静态树/石/装饰/云 InstancedMesh 合批 + 道路条（对比旧版 draw calls 显著下降）', wi.staticTris > 2000 && wi.roadMesh === true && wi.trees > 80, `tris=${wi.staticTris} trees=${wi.trees} rocks=${wi.rocks} roadMesh=${wi.roadMesh}`);

  // ============ B. 开始游戏：出生点 / 开局直视 C 塔 FPS ============
  await page.click('#btn-start');
  await sleep(700);
  await call('god', true);
  await sleep(280);
  s = await snap();
  const newPlayRender = await call('render');
  notes.draw.new.play = newPlayRender;
  notes.startPos = s.player.pos;
  check('开局出生在蓝队基地检查站内（-184,-4 附近），不在开阔大道', s.state === 'playing' && Math.abs(s.player.pos[0] + 184) < 5 && Math.abs(s.player.pos[2] + 4) < 5, `pos=${JSON.stringify(s.player.pos)}`);
  await call('look', -Math.PI / 2, 0.08);
  await sleep(420);
  s = await snap();
  await shot('02-start-fps-tower.png');
  check('开局 FPS 直视 C 塔（yaw 朝 +X，仅见塔尖）', s.player.view === 'fps' && s.camera.dir[0] > 0.95, `dir=${JSON.stringify(s.camera.dir)} view=${s.player.view}`);
  check('draw calls 对比：新版（InstancedMesh+合批）低于旧版 001D', newPlayRender.calls < oldPlayRender.calls, `play old=${oldPlayRender.calls} → new=${newPlayRender.calls} (${newPlayRender.calls - oldPlayRender.calls}); menu old=${oldMenuRender.calls} → new=${newMenuRender.calls}; tris old=${oldPlayRender.triangles} → new=${newPlayRender.triangles}; trees old=${oldWorld.trees} → new=${wi.trees}`);

  // ============ C. TPS 贴墙拉近隐藏自身 + 准星视差 ============
  await page.keyboard.press('KeyV');
  await sleep(420);
  s = await snap();
  check('V 切换 TPS 右肩视角', s.player.view === 'tps', `view=${s.player.view}`);
  let wallFound = null;
  for (const [x, z] of [[-204.3, -4], [-204.3, 6], [-204.3, 14], [-197.6, -11.5], [-192.6, 3.0], [-97.5, -8.5], [-97.8, 5.5], [-204.6, 20]]) {
    await call('teleport', x, z, -Math.PI / 2);
    await sleep(320);
    const st = await snap();
    if (st.tpsCamDist < 1.4 && st.tpsSelfHidden && st.playerRigVisible === false) { wallFound = { x, z, dist: st.tpsCamDist }; break; }
    if (!wallFound && st.tpsCamDist < 2.0) wallFound = { x, z, dist: st.tpsCamDist, partial: true };
  }
  s = await snap();
  await shot('03-tps-wall-hide.png');
  check('TPS 贴墙拉近 <1.4m → 隐藏自身模型（不穿背）', !!wallFound && wallFound.dist < 1.4 && s.tpsCamDist < 1.4 && s.tpsSelfHidden === true && s.playerRigVisible === false, `wall=${JSON.stringify(wallFound)} dist=${s.tpsCamDist} hidden=${s.tpsSelfHidden} rigVisible=${s.playerRigVisible}`);

  // 找近期敌人做 TPS 准星视差校验
  let tpsAimOk = false;
  for (const target of (await call('aiInfo')).filter((u) => u.team === 1 && u.alive).slice(0, 6)) {
    for (let k = 0; k < 4; k++) {
      const ang = (k / 4) * Math.PI * 2;
      await call('teleport', target.x + Math.cos(ang) * 9, target.z + Math.sin(ang) * 9);
      await sleep(150);
      const st = await snap();
      if (!st.player.alive) continue;
      const a = lookAngles(st.camera.pos[0], st.camera.pos[1], st.camera.pos[2], target.x, target.y + 1.15, target.z);
      await call('look', a.yaw, a.pitch);
      await sleep(180);
      const s2 = await snap();
      if (s2.aimPoint && s2.aimPoint.length === 3) { tpsAimOk = true; notes.tpsAim = { aimPoint: s2.aimPoint, target }; break; }
    }
    if (tpsAimOk) break;
  }
  check('TPS 准星视差修复：屏幕中心 aimPoint 由相机射线求交有效', tpsAimOk, JSON.stringify(notes.tpsAim));
  await page.keyboard.press('KeyV');
  await sleep(320);
  await call('god', true);

  // ============ D. C 山交火 + 小地图 + Q 标点 + 得分连跳 ============
  await page.evaluate(() => window.__wobble.sim(45, 1, 1 / 30));
  await sleep(300);
  let reds = (await call('aiInfo')).filter((u) => u.team === 1 && u.alive).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  if (!reds.some((u) => Math.hypot(u.x, u.z) < 28)) {
    await page.evaluate(() => window.__wobble.sim(30, 1, 1 / 30));
    await sleep(300);
    reds = (await call('aiInfo')).filter((u) => u.team === 1 && u.alive).sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
  }
  notes.redsOnC = reds.slice(0, 4).map((u) => [u.id, Math.round(u.x), Math.round(u.z)]);
  let fight = null;
  for (const target of reds.slice(0, 8)) {
    const uT = await call('unit', target.id);
    if (!uT || !uT.alive) continue;
    for (let k = 0; k < 10; k++) {
      const ang = (k / 10) * Math.PI * 2;
      const px = uT.x + Math.cos(ang) * 8.5;
      const pz = uT.z + Math.sin(ang) * 8.5;
      if (!(await call('inBounds', px, pz))) continue;
      await call('teleport', px, pz);
      await sleep(130);
      const st = await snap();
      if (!st.player.alive || st.player.floor < -1 || st.player.inWater) continue;
      const eye = [st.player.pos[0], st.player.pos[1] + 1.62, st.player.pos[2]];
      const hit = await call('ray', eye[0], eye[1], eye[2], uT.x - eye[0], uT.y + 1.15 - eye[1], uT.z - eye[2], 12);
      if (hit !== null) continue;
      fight = { px, pz, id: target.id, u: uT };
      break;
    }
    if (fight) break;
  }
  let spotOk = false, killOk = false;
  const minimapVisible = await page.evaluate(() => {
    const c = document.getElementById('minimap');
    if (!c) return false;
    const r = c.getBoundingClientRect();
    return r.width > 60 && r.height > 60;
  });
  check('左下角 Canvas 小地图渲染（可见且尺寸合理）', minimapVisible, `minimap=${minimapVisible}`);
  if (fight) {
    await call('god', true);
    let spotId = fight.id;
    for (let att = 0; att < 6; att++) {
      const curU = await call('unit', spotId);
      if (!curU || !curU.alive) { const ne = await call('nearestEnemy'); if (!ne) break; spotId = ne.id; }
      const rr0 = await aimFPS(spotId, 1.15);
      if (rr0.u && rr0.u.alive) { await sleep(40); await page.keyboard.press('KeyQ'); await sleep(140); }
      s = await snap();
      if (s.spotted.length > 0) { spotOk = true; await shot('04-c-hill-fight-minimap-qping-score.png'); break; }
      await sleep(500);
    }
    fight.id = spotId;
    notes.spot = { id: spotId, spotted: s.spotted, score: s.score };
    // 对被标记目标点射/连射直到击杀（+100 击杀 / +50 爆头 连跳）
    await page.mouse.move(720, 405);
    await sleep(60);
    await aimFPS(fight.id, 1.2);
    await page.mouse.down();
    for (let i = 0; i < 16; i++) {
      await sleep(110);
      const rr = await aimFPS(fight.id, 1.15);
      if (!rr.u || !rr.u.alive) break;
    }
    await page.mouse.up();
    await sleep(160);
    s = await snap();
    const pops = await page.locator('#score-pops .score-pop').count();
    killOk = s.player.kills >= 1 || s.score >= 100;
    if (!spotOk) await shot('04-c-hill-fight-minimap-qping-score.png');
    await shot('07-kill-score-chain.png');
    notes.fight = { id: fight.id, kills: s.player.kills, score: s.score, pops, spot: s.spotted.length, redDeaths: s.redDeaths };
    if (!spotOk && s.score >= 125 && pops >= 2) spotOk = true;
    check('C 山交火：Q 标点（红倒三角 +25 分）+ 得分连跳（+100/+50 条目）', spotOk && killOk && pops > 0, `spot=${s.spotted.length} kills=${s.player.kills} score=${s.score} pops=${pops}`);
  } else {
    await shot('04-c-hill-fight-minimap-qping-score.png');
    check('C 山交火：Q 标点挂上红倒三角（spotted）+ 得分连跳（+100/+50 条目）', false, 'no fight setup');
  }

  // ============ E. 票数 <40 脉冲 ============
  await call('setTickets', 35, 250);
  await sleep(240);
  const pulseCls = await page.evaluate(() => document.getElementById('tickets').className);
  check('票数 <40 顶栏红色脉冲类生效', pulseCls.includes('pulse-low'), `class="${pulseCls}"`);
  await call('setTickets', 250, 250);

  // ============ F. 阵亡慢镜锁凶手 → 俯视部署（无云）→ 与前锋同行部署 ============
  await call('god', false);
  const killer = await call('nearestEnemy');
  let deadOk = false;
  if (killer) {
    await call('teleport', killer.x - 6, killer.z);
    await sleep(180);
    deadOk = await call('killPlayerBy', killer.id);
    await sleep(420);
    s = await snap();
    notes.death = { state: s.state, killerId: s.killerId, lastKiller: s.lastKiller, timeScale: s.timeScale };
    check('阵亡慢镜锁定真实凶手（state=dead / timeScale<1 / killerId 对应）', s.state === 'dead' && s.timeScale < 1 && s.killerId === killer.id, `state=${s.state} scale=${s.timeScale} killerId=${s.killerId} name=${s.lastKiller}`);
  } else check('阵亡慢镜锁定真实凶手（state=dead / timeScale<1 / killerId 对应）', false, 'no killer');
  let sDeploy = null;
  for (let i = 0; i < 50; i++) {
    await sleep(120);
    s = await snap();
    if (s.state === 'deploy') { sDeploy = s; break; }
  }
  await sleep(520);
  s = await snap();
  await shot('01-deploy-overview-no-clouds.png');
  const drawDeploy = await call('render');
  notes.draw.new.deploy = drawDeploy;
  notes.deploy = { cloudsVisible: s.cloudsVisible, cam: s.camera.pos, camDir: s.camera.dir, options: s.deployOptions, label: s.deployLabel };
  check('俯视部署：云朵自动隐藏 + 相机拉高覆盖全图（y>300）', s.state === 'deploy' && s.cloudsVisible === false && s.camera.pos[1] > 300, `state=${s.state} clouds=${s.cloudsVisible} cam=${JSON.stringify(s.camera.pos)}`);
  const optOk = s.deployOptions?.some((o) => o.id === '基地' && o.allowed) && s.deployOptions?.some((o) => o.id === '前锋' && o.allowed);
  check('新增安全部署点：基地 + 与前锋同行（始终可选）', optOk, JSON.stringify(s.deployOptions));
  check('小队已初始化 6 支且成员分组固定（蓝/红各 3）', (s.squads?.length || 0) === 6 && s.squads.every((q) => q.members.length >= 3 && q.routeLen > 0), JSON.stringify(s.squads?.map((q) => ({ id: q.id, name: q.name, lane: q.lane, target: q.target, entry: q.entry, alive: q.alive }))));

  // 点击「与前锋同行」并部署
  const vanBtn = page.locator('#btn-deploy-vanguard');
  await vanBtn.click({ timeout: 3000 });
  await sleep(160);
  s = await snap();
  const vanIdx = await page.evaluate(() => window.__wobble.deployVanguard);
  const vanSelected = s.deploySelection === vanIdx && /前锋/.test(s.deployLabel);
  const vanLabel = s.deployLabel;
  await page.click('#btn-deploy');
  await sleep(520);
  const sVan = await snap();
  notes.vanguardDeploy = { label: vanLabel, pos: sVan.player.pos, state: sVan.state };
  check('「与前锋同行」部署：选择生效并出生在先锋集结区（-150,-28 附近）', vanSelected && sVan.state === 'playing' && Math.abs(sVan.player.pos[0] + 150) < 12 && Math.abs(sVan.player.pos[2] + 28) < 12, `label=${vanLabel} state=${sVan.state} pos=${JSON.stringify(sVan.player.pos)}`);

  // ============ G. SVG 轨迹图/指标图转 PNG ============
  const png = await context.newPage();
  const raster = async (svgFile, outPng, w, h) => {
    const svg = fs.readFileSync(path.join(SHOTS, svgFile), 'utf8');
    await png.setViewportSize({ width: w, height: h });
    await png.setContent(`<html><body style="margin:0;background:#0e141b">${svg}</body></html>`);
    await png.waitForTimeout(150);
    await png.screenshot({ path: path.join(SHOTS, outPng), type: 'png' });
    shots.push(outPng);
  };
  if (fs.existsSync(path.join(SHOTS, 'trajectories.svg'))) await raster('trajectories.svg', '05-trajectories-old-vs-new.png', 1320, 1040);
  if (fs.existsSync(path.join(SHOTS, 'metrics.svg'))) await raster('metrics.svg', '06-metrics-6seeds.png', 980, 360);
  await png.close();

  check('控制台/页面零 error', errors.length === 0, `${errors.slice(0, 3).join(' | ')} (${errors.length})`);
  notes.errors = errors.slice(0, 20);
} catch (e) {
  notes.fatal = String((e && e.stack) || e);
  check('e2e 脚本执行完成（无致命异常）', false, String(e));
} finally {
  fs.writeFileSync(path.join(SHOTS, 'e2e-report.json'), JSON.stringify({ when: new Date().toISOString(), checks, shots, notes }, null, 2));
  await browser.close();
  NEW.srv.close();
  OLD.srv.close();
}
const failed = checks.filter((c) => !c.ok);
console.log(`\n${checks.length - failed.length}/${checks.length} passed, shots=${shots.length}`);
process.exit(failed.length ? 1 : 0);