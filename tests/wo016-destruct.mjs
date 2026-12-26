// WOBBLE-016 验收：① 可破坏掩体（子弹打碎木箱 / 沙袋耐打、爆炸炸毁、碰撞与掩体点失效、重置恢复）
// ② 突袭 C4：按住 F 安放 → 25s 倒计时蜂鸣 → 守军进圈拆弹 → 重新安放 → 引爆 → 逐阶段 → 攻方胜
import fs from 'node:fs';
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const OUT = path.resolve('shots/ridge-016/visual');
fs.mkdirSync(OUT, { recursive: true });
const srv = await startStatic(DIST);
const browser = await launchBrowser();
const errors = [];
const newPage = async (url) => {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 60000 });
  return page;
};
const log = {};

// ============ A. 可破坏掩体 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  log.destructibles = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing'; w.god(true);
    const all = w.destructibles();
    const crate = all.find((d) => d.kind === 'crate' && Math.abs(d.x + 114.5) < 0.2 && Math.abs(d.z - 4.5) < 0.2);
    const sandbag = all.find((d) => d.kind === 'sandbag' && Math.abs(d.x + 128) < 0.2 && Math.abs(d.z - 9) < 0.2);
    const before = { total: all.length, crates: all.filter((d) => d.kind === 'crate').length, sandbags: all.filter((d) => d.kind === 'sandbag').length, crate: w.destructibleInfo(crate.id), sandbag: w.destructibleInfo(sandbag.id), score0: g.score };
    // 清场（避免子弹被路人挡住）：把 A 镇附近的 AI 挪远
    for (const u of g.units) if (!u.isPlayer) { u.pos.x += 140; u.pos.z += 140; }
    return { before, crate, sandbag };
  });
  log.crateBullets = await page.evaluate(({ crate }) => {
    const w = window.__wobble, g = w.game;
    const d = w.destructibles().find((x) => x.id === crate.id);
    const shots = [];
    // 从木箱南侧 4m、高 0.9m 处朝箱心开火（真实 fireHitscan，玩家步枪单发 30 伤）
    for (let k = 0; k < 7; k++) {
      w.fireShotTest(d.x, d.y + 0.25, d.z - 4, d.x, d.y + 0.1, d.z);
      const info = w.destructibleInfo(d.id);
      shots.push({ k: k + 1, hp: info.hp, destroyed: info.destroyed });
      if (info.destroyed) break;
    }
    const after = w.destructibleInfo(d.id);
    g.hud.update(0.016);
    return { shots, after, snapshot: { destroyed: w.snapshot().destructibles, score: g.score, byPlayer: g.destructiblesDestroyedByPlayer }, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 160) };
  }, log.destructibles);

  log.sandbagBulletsAndBoom = await page.evaluate(({ sandbag, crate }) => {
    const w = window.__wobble, g = w.game;
    const info0 = w.destructibleInfo(sandbag.id);
    for (let k = 0; k < 10; k++) w.fireShotTest(info0.x, info0.y + 0.2, info0.z - 4, info0.x, info0.y + 0.05, info0.z);
    const afterBullets = w.destructibleInfo(sandbag.id);
    // 手雷级爆炸（debugExplodeAt 走同一 explode 路径）：一发只掉血，第二发炸毁
    w.explodeAt(info0.x, info0.z + 1.2);
    const afterBoom1 = w.destructibleInfo(sandbag.id);
    w.explodeAt(info0.x, info0.z + 1.2);
    const afterBoom2 = w.destructibleInfo(sandbag.id);
    // 顺手核对已被子弹打碎的木箱：碰撞/掩体点/射线都失效
    const crateAfter = w.destructibleInfo(crate.id);
    return { info0, afterBullets, afterBoom1, afterBoom2, crateAfter, snapshot: w.snapshot().destructibles };
  }, log.destructibles);

  // 重置恢复
  log.restore = await page.evaluate(({ crate, sandbag }) => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing';
    return { crate: w.destructibleInfo(crate.id), sandbag: w.destructibleInfo(sandbag.id), snapshot: w.snapshot().destructibles };
  }, log.destructibles);
  await page.close();
}

// ============ A2. 可破坏掩体实机截图（A 镇木箱：打碎前 → 打碎后） ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&class=assault`);
  const shotInfo = await page.evaluate(() => {
    const worldHit = (o, dir, max) => g.world.raycast(o, dir, max);
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    const all = w.destructibles();
    const crate = all.find((d) => d.kind === 'crate' && Math.abs(d.x + 114.5) < 0.2 && Math.abs(d.z - 4.5) < 0.2);
    for (const u of g.units) if (!u.isPlayer && Math.hypot(u.pos.x - crate.x, u.pos.z - crate.z) < 40) { u.pos.x += 140; u.pos.z += 140; }
    // 自动找一个能清楚看到木箱的站位（7~9m 外、地形平坦、视线不被墙挡）
    const V3 = g.player.pos.constructor;
    const eyeY = (x, z) => w.ground(x, z) + 1.55;
    let spot = null;
    for (let r = 7; r <= 9 && !spot; r += 1) for (let a = 0; a < 24 && !spot; a++) {
      const ang = a / 24 * Math.PI * 2;
      const px = crate.x + Math.cos(ang) * r, pz = crate.z + Math.sin(ang) * r;
      if (Math.abs(w.ground(px, pz) - w.ground(crate.x, crate.z)) > 1.2) continue;
      const o = new V3(px, eyeY(px, pz), pz);
      const tgt = new V3(crate.x, crate.y + 0.25, crate.z);
      const dir = tgt.clone().sub(o); const dist = dir.length(); dir.normalize();
      const h = worldHit(o, dir, dist + 1);
      if (h === null || h.t > dist - 0.9) spot = { px, pz };
    }
    if (!spot) spot = { px: crate.x + 5, pz: crate.z + 5 };
    w.teleport(spot.px, spot.pz);
    w.look(Math.atan2(crate.x - g.player.pos.x, crate.z - g.player.pos.z) + Math.PI, -0.06);
    return { crate, spot };
  });
  await page.waitForTimeout(900);
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = true; g.hud.update(0.016); });
  await page.waitForTimeout(250);
  await page.screenshot({ path: path.join(OUT, 'destruct-before.png') });
  await page.evaluate((crate) => {
    const w = window.__wobble, g = w.game;
    g.paused = false;
    const px = g.player.pos.x, py = g.player.pos.y + 1.55, pz = g.player.pos.z;
    for (let k = 0; k < 5; k++) w.fireShotTest(px, py, pz, crate.x, crate.y + 0.2, crate.z);
    g.paused = true; g.hud.update(0.016);
  }, shotInfo.crate);
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(OUT, 'destruct-after.png') });
  await page.close();
}

// ============ B. 突袭 C4 全链路 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=assault`);
  log.rushArm = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing'; w.god(true);
    g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 999;
    const P = w.points;
    // 清掉 A 圈内守军（并挪远）→ 玩家站到 A 旗圈中心
    for (const u of g.units) if (!u.isPlayer && u.team === 1) { u.pos.x += 150; u.pos.z += 150; }
    w.teleport(P[0].x, P[0].z);
    g.player.grounded = true;
    // 先不按 F 站 1.5s：不应有任何进度
    for (let k = 0; k < 30; k++) g.updateConquest(0.05);
    const idle = { arm: g.rushArmProgress[0], planted: g.rushPlanted[0] };
    // 按住 F：记录 0.5s / 1.5s 进度与 HUD 文案，直到安放完成
    w.setHoldInteract(true);
    const samples = [];
    let ticks = 0;
    for (let k = 0; k < 90 && g.rushPlanted[0] <= 0; k++) {
      g.updateConquest(0.05); ticks++;
      if (k === 10 || k === 30) { g.hud.update(0.016); samples.push({ k, arm: Math.round(g.rushArmProgress[0] * 1000) / 1000, capAlert: document.getElementById('cap-alert').innerText.replace(/\s+/g, ' ').trim() }); }
    }
    w.setHoldInteract(false);
    g.hud.update(0.016);
    const s = w.snapshot();
    return { idle, samples, ticks, planted0: s.rushPlanted[0], arm0: s.rushArmProgress[0], plantedSite: g.rushPlantedSite, control0: s.control[0], toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 180), beeps: s.rushBeeps };
  });

  log.rushCountdownAndDefuse = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    const P = w.points;
    // 倒计时 10s（玩家仍在圈内，但守军已被挪走）
    g.hud.update(0.016);
    const alertAtStart = document.getElementById('cap-alert').innerText.replace(/\s+/g, ' ').trim();
    const b0 = w.snapshot().rushBeeps;
    for (let k = 0; k < 200; k++) g.updateConquest(0.05);
    g.hud.update(0.016);
    const mid = { planted: Math.round(g.rushPlanted[0] * 10) / 10, beeps: w.snapshot().rushBeeps - b0, alert: document.getElementById('cap-alert').innerText.replace(/\s+/g, ' ').trim(), bleed: document.getElementById('bleed').textContent };
    // 放 1 名红兵进 A 圈：应开始拆弹，进度累积
    const red = g.units.find((u) => u.team === 1 && u.alive) ?? g.units.find((u) => u.team === 1);
    red.alive = true; red.health = 100; red.spawnProtect = 999;
    const gy = w.ground(P[0].x + 1, P[0].z + 1);
    red.pos.set(P[0].x + 1, gy, P[0].z + 1); red.grounded = true;
    // 红兵会在 updateRush 里被判定；但为保证它不被 AI 立刻拉走，先关机——这里只跑 updateConquest（不跑 updateAI）
    for (let k = 0; k < 20; k++) g.updateConquest(0.05);
    const def1s = { defuse: Math.round(g.rushDefuseProgress[0] * 1000) / 1000, planted: Math.round(g.rushPlanted[0] * 10) / 10 };
    g.hud.update(0.016);
    const alertDefusing = document.getElementById('cap-alert').innerText.replace(/\s+/g, ' ').trim();
    // 继续直到拆弹完成
    let k2 = 0;
    for (; k2 < 200 && g.rushPlanted[0] > 0; k2++) g.updateConquest(0.05);
    g.hud.update(0.016);
    // 把红兵挪走
    red.pos.x += 150; red.pos.z += 150;
    return { alertAtStart, mid, def1s, alertDefusing, defuseTicks: k2, afterDefuse: { planted: g.rushPlanted[0], defuse: g.rushDefuseProgress[0], arm: g.rushArmProgress[0], control0: g.control[0], toast: document.getElementById('toast').textContent, feed: document.getElementById('killfeed').innerText.replace(/\s+/g, ' ').trim().slice(0, 220) } };
  });
  await page.close();
}

// ============ B2. 重新安放 → 引爆 → 逐阶段 → 攻方胜 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=assault`);
  log.rushStages = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing'; w.god(true);
    g.player.alive = true; g.player.health = 100; g.player.spawnProtect = 999;
    const P = w.points;
    const d0 = w.snapshot().destructibles.destroyed;
    w.setHoldInteract(true);
    const blow = (i) => {
      const p = P[i];
      // 清掉该站点附近的红兵，玩家进圈
      for (const u of g.units) if (!u.isPlayer && u.team === 1 && Math.hypot(u.pos.x - p.x, u.pos.z - p.z) < 30) { u.pos.x += 130; u.pos.z += 130; }
      w.teleport(p.x, p.z); g.player.grounded = true;
      let armTicks = 0;
      for (; armTicks < 80 && g.rushPlanted[i] <= 0; armTicks++) g.updateConquest(0.05);
      const armed = { planted: Math.round(g.rushPlanted[i] * 10) / 10, armTicks, armSec: Math.round(armTicks * 0.05 * 10) / 10, control: Math.round(g.control[i] * 100) / 100 };
      // 快进倒计时到最后一刻（走真实 updateRush 的倒计时 → 引爆）
      g.rushPlanted[i] = 0.2;
      let blastTicks = 0;
      for (; blastTicks < 20 && !g.rushDestroyed[i]; blastTicks++) g.updateConquest(0.05);
      g.hud.update(0.016);
      return {
        p: p.id, armed, blastTicks, destroyed: g.rushDestroyed[i], stage: g.rushStage, rem: g.rushRemaining(), owner: g.pointOwner[i],
        toast: document.getElementById('toast').textContent, captures: g.player.captures, state: g.state,
        owners: g.pointOwner.slice(), control: g.control.map((c) => Math.round(c * 100) / 100), destroyedArr: g.rushDestroyed.slice(),
      };
    };
    const steps = [blow(0), blow(1), blow(2), blow(3), blow(4)];
    w.setHoldInteract(false);
    g.hud.update(0.016);
    const s = w.snapshot();
    return { steps, final: { state: g.state, rushDone: g.rushDone, stage: g.rushStage, title: document.getElementById('result-title')?.textContent, sub: document.getElementById('result-sub')?.textContent }, destructibles: { before: d0, after: s.destructibles.destroyed } };
  });
  await page.close();
}

// ============ B3. AI 无人干预 60s：蓝 AI 是否真的会自己安放炸药 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=assault`);
  log.rushAi60 = await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.paused = true; g.timeScale = 1; g.state = 'playing'; w.god(true);
    g.player.spawnProtect = 999;
    g.debugRunSim(60, 3);
    const s = w.snapshot();
    return { destroyed: s.rushDestroyed, planted: s.rushPlanted.map((v) => Math.round(v * 10) / 10), arm: s.rushArmProgress.map((v) => Math.round(v * 100) / 100), stage: s.rushStage, beeps: s.rushBeeps, redSquads: s.squads.filter((q) => q.team === 1).map((q) => ({ name: q.name, task: q.task, target: q.target })), blueSquads: s.squads.filter((q) => q.team === 0).map((q) => ({ name: q.name, task: q.task, target: q.target })), tickets: s.tickets, redDeaths: s.redDeaths, blueDeaths: s.blueDeaths };
  });
  await page.close();
}

// ============ C. 截图：炸药已安放（倒计时告警条 + 3D 红光柱 + 小地图红环） / 守军拆弹 ============
{
  const page = await newPage(`${srv.url}/?map=ridge&size=16&nolock=1&adaptive=0&seed=777&mode=rush&class=assault`);
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game;
    g.startGame(); g.state = 'playing'; g.paused = false; g.timeScale = 1; w.god(true);
    g.player.spawnProtect = 60;
    const P = w.points;
    for (const u of g.units) if (!u.isPlayer && u.team === 1 && Math.hypot(u.pos.x - P[0].x, u.pos.z - P[0].z) < 26) { u.pos.x += 130; u.pos.z += 130; }
    w.teleport(P[0].x + 2.2, P[0].z + 4.2);
    const gy = w.ground(P[0].x + 2.2, P[0].z + 4.2);
    g.player.pos.y = gy;
    w.look(Math.atan2(P[0].x - g.player.pos.x, P[0].z - g.player.pos.z) + Math.PI, 0.02);
    // 直接进入已安放状态（走 plant 逻辑等价路径：给足倒计时）
    w.setHoldInteract(true);
    for (let k = 0; k < 60 && g.rushPlanted[0] <= 0; k++) g.updateConquest(0.05);
    w.setHoldInteract(false);
    g.paused = false;
  });
  await page.waitForTimeout(900);
  await page.evaluate(() => { const g = window.__wobble.game; g.paused = true; g.hud.update(0.016); });
  await page.waitForTimeout(200);
  await page.screenshot({ path: path.join(OUT, 'rush-armed.png') });
  // 再放红兵进圈 → 守军拆弹中
  await page.evaluate(() => {
    const w = window.__wobble, g = w.game, P = w.points;
    const red = g.units.find((u) => u.team === 1 && u.alive) ?? g.units.find((u) => u.team === 1);
    red.alive = true; red.health = 100; red.spawnProtect = 60;
    red.pos.set(P[0].x - 1.5, w.ground(P[0].x - 1.5, P[0].z - 2), P[0].z - 2);
    for (let k = 0; k < 40; k++) g.updateConquest(0.05);
    g.hud.update(0.016);
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, 'rush-defusing.png') });
  await page.close();
}

log.errors = errors;
console.log(JSON.stringify(log, null, 2));
fs.writeFileSync(path.join(OUT, 'destruct.json'), JSON.stringify(log, null, 2));
await browser.close();
srv.srv.close();