import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(300);
const out=await p.evaluate(()=>{const w=window.__wobble,g=w.game; const cs=g.world.colliders||[]; const hits=[]; for(const c of cs){const minX=c.minX??c.x-c.r,maxX=c.maxX??c.x+c.r,minZ=c.minZ??c.z-c.r,maxZ=c.maxZ??c.z+c.r; if(maxX>-164.8&&minX<-161.8&&maxZ>18.5&&minZ<22.5&&(c.maxY??99)>6.3&&(c.minY??-99)<8.2) hits.push({minX:+minX.toFixed(2),maxX:+maxX.toFixed(2),minZ:+minZ.toFixed(2),maxZ:+maxZ.toFixed(2),minY:+((c.minY??0)).toFixed(2),maxY:+((c.maxY??0)).toFixed(2),cover:c.cover,kind:c.kind});} return {n:cs.length,hits};});
console.log(JSON.stringify(out,null,1)); await b.close(); process.exit(0);
