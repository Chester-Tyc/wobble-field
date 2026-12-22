import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage();
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(300);
const out=await p.evaluate(()=>{const w=window.__wobble,g=w.game,cs=g.world.colliders; const hits=[]; for(const c of cs){const minX=c.minX??c.x-c.r,maxX=c.maxX??c.x+c.r,minZ=c.minZ??c.z-c.r,maxZ=c.maxZ??c.z+c.r; if(maxX>-165.2&&minX<-162.8&&maxZ>12.8&&minZ<16&&(c.maxY??99)>3.5&&(c.minY??-99)<5.3) hits.push({minX:+minX.toFixed(2),maxX:+maxX.toFixed(2),minZ:+minZ.toFixed(2),maxZ:+maxZ.toFixed(2),minY:+((c.minY??0)).toFixed(2),maxY:+((c.maxY??0)).toFixed(2),cover:c.cover});}
 // test blocked at door center and edges
 const blks=[]; for(const x of [-165.1,-164.8,-164.4,-164,-163.6,-163.2,-162.9]) blks.push([x,g.world.isBlocked(x,14.2,0.42,3.48),g.world.isBlocked(x,13.7,0.42,3.48)]);
 return {hits,blks};});
console.log(JSON.stringify(out,null,1)); await b.close(); process.exit(0);
