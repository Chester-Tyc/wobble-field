import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const __dirname = path.dirname(fileURLToPath(import.meta.url)); const ROOT=path.resolve(__dirname,'..'); const OUT=path.join(ROOT,'shots','ridge-002a'); fs.mkdirSync(OUT,{recursive:true});
const srv=await startStatic(DIST_NEW); const b=await launchBrowser();
const ctx=await b.newContext({viewport:{width:1440,height:810},deviceScaleFactor:1}); const page=await ctx.newPage();
page.on('pageerror',e=>console.log('PAGEERR',String(e)));
await page.goto(srv.url+'/?map=ridge&size=24&nolock=1',{waitUntil:'load'}); await page.waitForFunction(()=>!!window.__wobble,null,{timeout:30000});
await page.waitForTimeout(700);
await page.evaluate(()=>{const g=window.__wobble.game; g.sfx.init=()=>{}; g.sfx.ready=()=>false;});
const call=(n,...a)=>page.evaluate(([n,a])=>window.__wobble[n](...a),[n,a]); const snap=()=>call('snapshot');
const sleep=ms=>page.waitForTimeout(ms);
const lookAngles=(px,py,pz,tx,ty,tz)=>{const dx=tx-px,dy=ty-py,dz=tz-pz;return {yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(dy,Math.hypot(dx,dz))};};
async function place(x,z,tx,ty,tz,adj=0){await call('teleport',x,z); await sleep(100); const s=await snap(); const py=s.player.pos[1]+1.62; const a=lookAngles(x,py,z,tx,ty,tz); await call('look',a.yaw,a.pitch+adj); await sleep(350);}
async function clearToast(){await page.evaluate(()=>document.getElementById('toast')?.classList.remove('show'));}
await page.click('#btn-start'); await sleep(700); await call('god',true); await sleep(150); await clearToast();
await page.screenshot({path:path.join(OUT,'02-spawn-fps.png')});
console.log('spawn', JSON.stringify((await snap()).player));
// deploy overview
await call('god', false); const k=await call('nearestEnemy'); if(k) await call('killPlayerBy',k.id);
for(let i=0;i<80;i++){await sleep(100); const ss=await snap(); if(i%10===0) console.log('st',ss.state,ss.player.alive,ss.player.health); if(ss.state==='deploy') break;} await sleep(2500);
await sleep(500); await page.screenshot({path:path.join(OUT,'01-deploy-overview.png')});
console.log('deploy', JSON.stringify((await snap()).cloudsVisible), JSON.stringify((await snap()).camera?.pos));
await page.click('#btn-deploy-home'); await sleep(100); await page.click('#btn-deploy'); await sleep(500); await call('god',true); await sleep(200);
await place(-192,35,-148,5,31); await clearToast(); await page.screenshot({path:path.join(OUT,'03-town-street.png')});
await place(-120,14,-105,9,0); await clearToast(); await page.screenshot({path:path.join(OUT,'04-pass-cut.png')});
await place(-72,-14,-24,7,-8); await clearToast(); await page.screenshot({path:path.join(OUT,'05-road-see-C.png')});
await place(-93,-112,30,-10,-40); await clearToast(); await page.screenshot({path:path.join(OUT,'06-north-ridge-view.png')});
await place(-38,-6,-15,5,-1); await clearToast(); await page.screenshot({path:path.join(OUT,'07-C-bridgehead.png')});
await place(-4,-7,0,3,4); await clearToast(); await page.screenshot({path:path.join(OUT,'08-under-bridge.png')});
await place(135,-16,166,-1,12); await clearToast(); await page.screenshot({path:path.join(OUT,'09-quarry.png')});
await place(47,85,52,3,108); await clearToast(); await page.screenshot({path:path.join(OUT,'10-rail-culvert.png')});
await b.close();

