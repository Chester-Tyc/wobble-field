import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const { srv, url } = await startStatic(DIST_NEW);
const browser = await launchBrowser();
const page = await browser.newPage({ viewport: { width: 1460, height: 900 } });
const errors = [];
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push(String(e)));
await page.goto(url + '/?map=ridge&size=24', { waitUntil: 'load' });
await page.waitForTimeout(1200);
const info = await page.evaluate(() => {
  const w = window.__wobble;
  return { mapId: w.mapId, teamSize: w.teamSize, points: w.points, world: w.world(), snap: w.snapshot() };
});
console.log('map', info.mapId, 'team', info.teamSize, 'units', info.snap.totalUnits);
console.log('points', JSON.stringify(info.points));
console.log('world', JSON.stringify({ navNodes: info.world.navNodes, navEdges: info.world.navEdges, navInvalid: info.world.navEdgesInvalid, inv: info.world.navInvalid?.slice(0, 12), cover: info.world.coverPoints, trees: info.world.trees, clouds: info.world.clouds, tris: info.world.staticTris, explosives: info.world.explosives, mapRects: info.world.playBounds }));
const probe = await page.evaluate(() => {
  const g = window.__wobble.game;
  const w = window.__wobble;
  // 路径测试
  const roads = [
    ['A→C', -145, 25, 2], ['E→C', 145, -23, 2], ['Wbase→C', -214, 38, 2], ['Ebase→C', 216, -30, 2],
    ['B→C', -46, -80, 2], ['D→C', 43, 84, 2], ['A→B', -145, 25, 1], ['E→D', 145, -23, 3],
  ];
  const paths = roads.map(([name, x, z, pi]) => {
    const p = g.aiCtx.getPathToPoint(x, z, pi);
    const dest = w.points[pi];
    const len = p.length ? p.reduce((s, q, i) => s + Math.hypot(q.x - (i ? p[i - 1].x : x), q.z - (i ? p[i - 1].z : z)), 0) : 0;
    const endD = p.length ? Math.hypot(p[p.length - 1].x - dest.x, p[p.length - 1].z - dest.z) : -1;
    return { name, n: p.length, len: Math.round(len), endD: Math.round(endD) };
  });
  // 地面/桥/渡口
  const heights = {
    A: w.terrain(-145, 25), B: w.terrain(-46, -80), C: w.terrain(-20, 0), D: w.terrain(43, 84), E: w.terrain(145, -23),
    bridge: w.ground(0, 0), under: w.ground(0, 0.1), canal: w.terrain(0, 30), bed: w.terrain(-3, 30),
    baseW: w.terrain(-214, 38), baseE: w.terrain(214, -30),
  };
  // 朝向：玩家出生看 C 是否被遮挡
  const eye = { x: g.player.pos.x, y: g.player.pos.y + 1.62, z: g.player.pos.z };
  const c = w.points[2];
  const los = g.world.blockedLOS(new g.player.pos.constructor(eye.x, eye.y, eye.z), new g.player.pos.constructor(c.x, c.y + 1.6, c.z));
  return { paths, heights, player: g.player.pos.toArray(), losPlayerToC: los, squads: w.squads().length, sq: w.squads().map((s) => ({ n: s.name, members: s.memberIds.length, target: s.target, task: s.task, route: s.route.length })) };
});
console.log(JSON.stringify(probe, null, 1));
// 60s sim
const sim = await page.evaluate(() => {
  const w = window.__wobble;
  const g = w.game;
  g.startGame();
  w.god(true);
  g.paused = true;
  g.state = 'playing';
  const dt = 1 / 30;
  let stuck = 0; const prev = g.units.map((u) => ({ x: u.pos.x, z: u.pos.z, t: 0 }));
  let contacts = [];
  for (let s = 1; s <= 30 * 60; s++) {
    g.updateSim(dt, g.time);
  }
  const snap = w.snapshot();
  return { t: snap.matchTime, tickets: snap.tickets, owners: snap.pointOwner, control: snap.control, contested: snap.contested,
    aliveBlue: snap.aliveBlue, aliveRed: snap.aliveRed, deaths: [snap.blueDeaths, snap.redDeaths],
    aiStats: g.debugAIStats(), squads: snap.squads.map((s) => ({ n: s.name, task: s.task, target: s.target, x: s.x, z: s.z, alive: s.alive })),
    stuck: snap.squadLogs.stuck.length, render: g.debugRenderInfo(), units: g.units.slice(0, 6).map((u) => [u.team, Math.round(u.pos.x), Math.round(u.pos.z), u.health]),
  };
});
console.log('SIM', JSON.stringify(sim, null, 1));
console.log('ERRORS', errors);
await browser.close(); srv.close();