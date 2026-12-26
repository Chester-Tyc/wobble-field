// WOBBLE-004A 视觉渲染路径逐项拆分：找出哪一步仍在影响 AI 确定性。
import path from 'node:path';
import { launchBrowser, startStatic } from './sim-001e.mjs';
const DIST = path.resolve('dist');
const SEED = 42;
const srv = await startStatic(DIST);
const browser = await launchBrowser();
async function run(mode) {
  const ctx = await browser.newContext({ viewport: { width: 640, height: 360 } });
  const page = await ctx.newPage();
  await page.addInitScript((seed) => { let a = seed >>> 0; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, SEED);
  await page.goto(`${srv.url}/?map=ridge&size=24&nolock=1&swap=1`, { waitUntil: 'load' });
  await page.waitForFunction(() => !!window.__wobble, null, { timeout: 45000 });
  const out = await page.evaluate(({ mode }) => {
    let a = 42; Math.random = () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const w = window.__wobble, g = w.game; if (g.sfx) { g.sfx.init = () => {}; g.sfx.ready = () => false; g.sfx.ui = () => {}; g.sfx.shoot = () => {}; }
    g.startGame(); w.god(true); g.paused = true; g.state = 'playing'; g.timeScale = 1;
    const trace = [];
    for (let s = 1; s <= 300; s++) {
      g.updateSim(1 / 30, g.time);
      if (s % 5 === 0) {
        if (mode === 'consumeV') { w.visualRandom(); w.visualRandom(); w.visualRandom(); w.visualRandom(); w.visualRandom(); }
        else if (mode === 'camera') g.updatePlayerCamera(1 / 6);
        else if (mode === 'camera0') g.updatePlayerCamera(0);
        else if (mode === 'cam_noFovFog') { g.setFov = () => {}; g.setFog = () => {}; g.updatePlayerCamera(0); }
        else if (mode === 'cam_noViewmodel') { g.updateViewmodel = () => {}; g.updatePlayerCamera(0); }
        else if (mode === 'cam_noShadow') { g.engine.updateShadow = () => {}; g.updatePlayerCamera(0); }
        else if (mode === 'cam_noFovViewShadow') { g.setFov = () => {}; g.setFog = () => {}; g.updateViewmodel = () => {}; g.engine.updateShadow = () => {}; g.updatePlayerCamera(0); }
        else if (mode === 'cam_onlyPosition') { g.engine.camera.position.set(1, 2, 3); g.engine.camera.rotation.set(0, 0, 0, 'YXZ'); }
        else if (mode === 'cam_posPlayer') { const ps = g.playerState, p = g.player; g.engine.camera.position.set(p.pos.x, p.pos.y + 1.68 - 0.52 * ps.crouchAmt, p.pos.z); g.engine.camera.rotation.set(ps.pitch, ps.yaw, 0, 'YXZ'); }
        else if (mode === 'cam_tpsFields') { g.tpsCamDist = 99; g.tpsSelfHidden = false; g.aimPointValid = false; g.vmRoot.visible = true; }
        else if (mode === 'cam_vmRoot') { g.vmRoot.visible = true; g.vmRoot.position.set(0.26, -0.25, -0.56); g.vmRoot.rotation.set(0, 0.045, 0); }
        else if (mode === 'cam_restoreAll') {
          const cam = g.engine.camera, ps = g.playerState, sun = g.engine.sun;
          const cp = cam.position.clone(), cr = cam.rotation.clone(), sp = sun.position.clone(), vv = g.vmRoot.visible, sw = [ps.swayX, ps.swayY], tf = [g.tpsCamDist, g.tpsSelfHidden, g.aimPointValid];
          g.updatePlayerCamera(0);
          cam.position.copy(cp); cam.rotation.copy(cr); sun.position.copy(sp); g.vmRoot.visible = vv; ps.swayX = sw[0]; ps.swayY = sw[1]; [g.tpsCamDist, g.tpsSelfHidden, g.aimPointValid] = tf;
        }
        else if (mode === 'cam_callRestoreCam') { const cam = g.engine.camera; const cp = cam.position.clone(), cr = cam.rotation.clone(); g.updatePlayerCamera(0); cam.position.copy(cp); cam.rotation.copy(cr); }
        else if (mode === 'cam_callRestoreSun') { const sun = g.engine.sun; const sp = sun.position.clone(), st = sun.target.position.clone(); g.updatePlayerCamera(0); sun.position.copy(sp); sun.target.position.copy(st); }
        else if (mode === 'cam_flash') { const fl = g.vm.flashes[g.playerState.weapon]; fl.visible = false; }
        else if (mode === 'camera_fps') { g.playerState.view = 'fps'; g.playerState.chuting = false; g.updatePlayerCamera(1 / 6); }
        else if (mode === 'camera_nofog') { const f = g.setFog; g.setFog = () => {}; g.updatePlayerCamera(1 / 6); g.setFog = f; }
        else if (mode === 'hud') g.hud.update(1 / 6);
        else if (mode === 'render') g.engine.renderer.render(g.engine.scene, g.engine.camera);
        else if (mode === 'shadow') g.engine.updateShadow(g.player.pos);
        else if (mode === 'all') { g.updatePlayerCamera(1 / 6); g.hud.update(1 / 6); g.engine.renderer.render(g.engine.scene, g.engine.camera); }
      }
      if (s % 6 === 0) trace.push(g.units.map((u) => `${u.alive ? 1 : 0}:${u.health.toFixed(1)}:${u.pos.x.toFixed(2)},${u.pos.z.toFixed(2)}`).join('|'));
    }
    return trace;
  }, { mode });
  await ctx.close(); return out;
}
const modes = ['clean', 'consumeV', 'camera0'];
const res = {};
for (const m of modes) { res[m] = await run(m); console.log('done', m); }
for (const m of modes.slice(1)) {
  let idx = -1; for (let i = 0; i < res.clean.length; i++) if (res.clean[i] !== res[m][i]) { idx = i; break; }
  console.log(m, 'firstDiffIdx', idx, idx < 0 ? 'IDENTICAL' : `t=${(idx + 1) * 0.2}s`);
  if (idx >= 0) {
    const A = res.clean[idx].split('|'), B = res[m][idx].split('|');
    for (let j = 0; j < A.length; j++) if (A[j] !== B[j]) { console.log('  unit', j, A[j], 'vs', B[j]); break; }
  }
}
await browser.close(); srv.srv.close();