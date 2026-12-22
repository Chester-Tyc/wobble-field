import { launchBrowser, startStatic, DIST_NEW } from './sim-001e.mjs';
const srv=await startStatic(DIST_NEW); const b=await launchBrowser(); const p=await b.newPage({viewport:{width:1280,height:720}});
await p.goto(srv.url+'/?map=ridge&size=24&nolock=1'); await p.waitForFunction(()=>!!window.__wobble); await p.waitForTimeout(500);
const out=await p.evaluate(()=>{const w=window.__wobble,g=w.game; const res={};
  const pts=[[-10,-7],[-4,-7],[0,-7],[4,-7],[8,-7],[12,-7],[0,0],[0,7],[-4,7],[4,7],[-30,-15],[-34,-10],[-40,-10]];
  res.ground=pts.map(([x,z])=>({x,z,g:+w.ground(x,z).toFixed(2),blk:g.world.isBlocked(x,z,0.35,w.ground(x,z))}));
  // walk along x at z=-7
  res.walk=[]; for(let x=-11;x<=11;x+=1){res.walk.push([x,g.world.isBlocked(x,-7,0.35,w.ground(x,-7))?1:0]);}
  // height ray from above to detect overhead/obstruction
  for(const z of [-7,0,7]){ const row=[]; for(let x=-10;x<=10;x+=2){const h=w.ray(x,12,z,0,-1,0,40); row.push(+h.toFixed(2));} res['rayz'+z]=row; }
  res.navPaths={};
  const nodes=['ditch_w','ford_w','ford_e','ditch_e','C_out','C','ditch_w_top','ditch_e_top'];
  res.nodes=nodes.map(id=>{const n=g.world.navNodes?.find?.(q=>q.id===id)||g.world.nav?.find?.(q=>q.id===id); return n?{id,x:n.x,z:n.z}:null;});
  res.navKeys=Object.keys(g.world).filter(k=>k.toLowerCase().includes('nav'));
  return res;});
console.log(JSON.stringify(out,null,1));
await b.close(); process.exit(0);


