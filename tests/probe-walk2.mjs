import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(400);
const call=(n,...a)=>p.evaluate(([n,a])=>window.__wobble[n](...a),[n,a]);
await p.click('#btn-start'); await p.waitForTimeout(400); await call('god',true);
const mv=async(keys,steps)=>p.evaluate(({keys,steps})=>{const g=window.__wobble.game,inp=g.engine.input; g.paused=true; for(const k of keys) inp.down.add(k); const pts=[]; for(let i=0;i<steps;i++){const dt=1/30; g.handlePlayerInput(dt,dt); g.updateSim(dt,g.time); inp.endFrame(); if(i%10===0||i===steps-1) pts.push([+g.player.pos.x.toFixed(2),+g.player.pos.y.toFixed(2),+g.player.pos.z.toFixed(2)]);} for(const k of keys) inp.down.delete(k); g.paused=false; return pts;},{keys,steps});
// 2F window route
await call('teleport',-161.2,21.3); await call('look',0,0); await mv(['KeyW'],38); // climb to top ~17.7
console.log('climb', JSON.stringify(await call('snapshot').then(s=>s.player.pos)));
await mv(['KeyA'],14); console.log('west', JSON.stringify(await call('snapshot').then(s=>s.player.pos)));
await call('look',Math.PI,0); await mv(['KeyW'],24); const st=await call('snapshot'); console.log('at window', JSON.stringify(st.player.pos), 'floor', st.player.floor);
const los=await p.evaluate(()=>{const w=window.__wobble,g=w.game; const px=g.player.pos.x, py=g.player.pos.y+1.62, pz=g.player.pos.z; const res={}; for(const tx of [-166,-164.9,-163.5,-162.9,-162.2,-161.8,-160.8]){ res[tx]=w.ray(px,py,pz,(tx-px)*0.05,-0.02,1,30); } return res;});
console.log('window rays', JSON.stringify(los));
// shop from north
await call('teleport',-118,25.2); await call('look',Math.PI,0); console.log('shop in', JSON.stringify(await mv(['KeyW'],55)));
// under pass cross
await call('teleport',-10,0); await call('look',-Math.PI/2,0); console.log('under2', JSON.stringify(await mv(['KeyW'],160).then(a=>a.filter((_,i)=>i%3===0||i===a.length-1))));
// S1 exit full
await call('teleport',-174,39.4); await call('look',Math.PI,0); console.log('S1 full', JSON.stringify(await mv(['KeyW'],85)));
await b.close(); process.exit(0);
