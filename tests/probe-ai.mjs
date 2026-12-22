import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(400);
const res=await p.evaluate(()=>{
 let a=12345; Math.random=function(){a|=0;a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t=(t+Math.imul(t^(t>>>7),61|t))^t;return((t^(t>>>14))>>>0)/4294967296;};
 const w=window.__wobble,g=w.game; if(g.sfx){g.sfx.init=()=>{};g.sfx.ready=()=>false;}
 g.startGame(); g.paused=true; w.god(true);
 const out=g.debugRunSim(180,1,1/30);
 const last=out.samples[out.samples.length-1];
 return {duration:out.duration,stats:out.stats,stuck:out.stuckLog.slice(0,8),stuckN:out.stuckLog.length,flankLog:out.flankLog,reinforceLog:out.reinforceLog.slice(-10),owners:last.owners,control:last.control,tickets:last.tickets,squads:last.squads,lastVanguard:out.samples.filter(s=>s.t%30<1).map(s=>({t:s.t,owners:s.owners,tickets:s.tickets}))};
});
console.log(JSON.stringify(res,null,1)); await b.close(); process.exit(0);
