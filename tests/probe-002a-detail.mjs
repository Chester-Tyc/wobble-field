import { startStatic, launchBrowser, DIST_NEW } from './sim-001e.mjs';
const { srv, url } = await startStatic(DIST_NEW);
const b = await launchBrowser();
const page = await b.newPage({ viewport: { width: 1000, height: 700 } });
await page.goto(url + '/?map=ridge&size=24&nolock=1', { waitUntil: 'load' });
await page.waitForFunction(() => !!window.__wobble, { timeout: 30000 });
const data = await page.evaluate(() => {
  const w = window.__wobble; const g = w.game; g.sfx.init=()=>{}; g.sfx.ready=()=>false; g.startGame(); g.paused=true; g.state='playing';
  const world = g.world;
  const out = {};
  const samples = [];
  for (let i=0;i<=16;i++){ const t=i/16; const x=-15+10*t, z=-11+4*t; samples.push([+x.toFixed(1), +z.toFixed(1), +w.terrain(x,z).toFixed(2)]); }
  out.samples = samples;
  const check = (x,z)=>{const gy=w.ground(x,z); const hits=[]; for(const c of world.colliders){ if(gy+1.55<c.minY||gy+0.45>c.maxY) continue; if(c.kind==='box'){ if(x>c.minX-0.35&&x<c.maxX+0.35&&z>c.minZ-0.35&&z<c.maxZ+0.35) hits.push({minX:+c.minX.toFixed(1),maxX:+c.maxX.toFixed(1),minZ:+c.minZ.toFixed(1),maxZ:+c.maxZ.toFixed(1),minY:+c.minY.toFixed(1),maxY:+c.maxY.toFixed(1),cover:c.cover}); } } return hits; };
  out.blockers = {};
  for(const [name,x,z] of [['rd_w3-C_out',-31.5,-11],['town_sw-S1_front',-174.5,38.7],['Shop_in-Shop_back',-118,37],['town_c2-south_w0',-145,39.5],['C_out-ditch_w_top',-28,-12],['ditch_w_top-ditch_ramp_w',-27.3,-13.6]]){
    out.blockers[name]={pos:[x,z],gy:+w.ground(x,z).toFixed(2),hits:check(x,z)};
  }
  // underbridge ray introspection
  const o = new g.player.pos.constructor(0,1.2,-10), d = new g.player.pos.constructor(0,0,1);
  const h = world.raycast(o,d,20);
  out.underHit = h ? {t:+h.t.toFixed(2), nx:h.nx,ny:h.ny,nz:h.nz,cover:h.cover} : null;
  const hits=[]; for(const c of world.colliders){ if(c.kind==='box' && c.minX<=0.2&&c.maxX>=-0.2 && c.minZ<=10&&c.maxZ>=-10 && c.minY<=1.3&&c.maxY>=1.1) hits.push({...c}); }
  out.underColliders=hits;
  // terrain under line
  out.underTerrain=[]; for(let z=-10;z<=10;z+=2) out.underTerrain.push([z,+w.terrain(0,z).toFixed(2)]);
  return out;
});
console.log(JSON.stringify(data,null,1));
await b.close(); srv.close();
