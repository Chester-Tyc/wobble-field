import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage({viewport:{width:1280,height:720}});
p.on('pageerror',e=>console.log('ERR',String(e)));
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(400);
const call=(n,...a)=>p.evaluate(([n,a])=>window.__wobble[n](...a),[n,a]);
await p.click('#btn-start'); await p.waitForTimeout(500); await call('god',true);
const mv=async(keys,steps)=>p.evaluate(({keys,steps})=>{const g=window.__wobble.game,inp=g.engine.input; g.paused=true; for(const k of keys) inp.down.add(k); const pts=[]; for(let i=0;i<steps;i++){const dt=1/30; g.handlePlayerInput(dt,dt); g.updateSim(dt,g.time); inp.endFrame(); if(i%10===0||i===steps-1) pts.push([+g.player.pos.x.toFixed(2),+g.player.pos.y.toFixed(2),+g.player.pos.z.toFixed(2),g.player.grounded?1:0]);} for(const k of keys) inp.down.delete(k); g.paused=false; return pts;},{keys,steps});
await call('teleport',-192,35); await call('look',-Math.PI/2,0); console.log('street', JSON.stringify(await mv(['KeyW'],45)));
await call('teleport',-164,25.2); await call('look',0,0); console.log('N2 in', JSON.stringify(await mv(['KeyW'],50)));
console.log('N2 out', JSON.stringify(await mv(['KeyW'],50)));
await call('teleport',-167.5,24.5); await call('look',0,0); console.log('N2 wall', JSON.stringify(await mv(['KeyW'],40)));
await call('teleport',-161.2,21.3); await call('look',0,0); console.log('N2 stairs', JSON.stringify(await mv(['KeyW'],60)));
// from stairs top now, try strafe west + forward to window
console.log('N2 top2', JSON.stringify(await call('snapshot')));
await call('look',Math.PI,0); console.log('N2 2f south', JSON.stringify(await mv(['KeyW'],20)));
await call('teleport',-174,39.4); await call('look',Math.PI,0); console.log('S1 in', JSON.stringify(await mv(['KeyW'],70)));
await call('teleport',-118,25.5); await call('look',0,0); console.log('shop', JSON.stringify(await mv(['KeyW'],40)));
await call('teleport',-10,0); await call('look',-Math.PI/2,0); console.log('under', JSON.stringify(await mv(['KeyW'],90)));
await call('teleport',52,115); await call('look',0,0); console.log('culvert', JSON.stringify(await mv(['KeyW'],90)));
await b.close(); process.exit(0);

