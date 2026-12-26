import {dist,nearLine} from './core-tc26.mjs'
export function pilot(g,j=0){
 if(g.options){
 let prefs=['01276543','43065721','65072134'][j%3]
 return {choice:g.options.map((v,i)=>[i,prefs.indexOf(v-1)+g.bag[v-1]*2]).sort((a,b)=>a[1]-b[1])[0][0]}
 }
 let boss=g.en.find(e=>e.boss),p=g.pick[0]||g.targets.filter(e=>!e.cd&&e.kind!=='hole').sort((a,b)=>dist(a,g)-dist(b,g))[0]
 if(!p)p={x:8*Math.sin(g.t*.53),z:5*Math.cos(g.t*.53)}
 if(boss)p={x:boss.x+3*Math.sin(g.t),z:boss.z+3*Math.cos(g.t)}
 if(g.focus&&(!boss||g.f%300<180||g.urgent))p=g.focus
 if(!g.n&&boss?.boss===2)p=g.targets.find(t=>t.link)||p
 if(g.cart){
 let a=g.cart;p={x:-5,z:a.wall>-7?a.gate:a.z}
 if(boss&&g.m>57&&Math.abs(a.wall-g.x)>4){
 const lane=boss.windup>0||boss.gallop?boss.charge:boss.z
 let sign=lane>4?-1:lane<-4?1:g.z<lane?-1:1
 p={x:boss.x-1.2,z:lane+3.5*sign}
 }
 }
 let best=1e9,u
 for(let i=0;i<16;i++){
 let x=Math.cos(i*.3927),z=Math.sin(i*.3927),c={x:g.x+x*1.8,z:g.z+z*1.8}
 let cost=dist(c,p)+(Math.abs(c.x)>14||Math.abs(c.z)>8?6:0)
 for(let e of g.en)if((c.x-e.x)**2+(c.z-e.z)**2<5)cost+=Math.max(0,(e.boss?2.4:1.55)-dist(e,c))*(g.dash?3:.18)
 if(g.mode===1&&g.t%30>23&&Math.abs(c.z)<2.2)cost+=8
 for(let h of g.targets)if(h.kind==='hole'&&dist(h,c)<h.r+.22)cost+=6
 for(let t of g.traps)if(t.life<.7&&nearLine(c,t)<t.r+.35)cost+=5
 if(g.cart&&boss&&(boss.windup>0||boss.gallop)&&Math.abs(c.z-boss.charge)<2.1)cost+=6
 if(cost<best){best=cost;u={x,z}}
 }
 u.fan=g.en.length>4||!!boss;u.dash=dist(g,p)>5||g.en.some(e=>dist(g,e)<1.45)
 if(g.ferry&&!g.ferry.done&&g.phase===2&&dist(g,g.ferry)<6&&dist(g,g.ferry)>4.3)u.fan=false
 if(g.cart&&Math.abs(g.cart.wall-g.x)<2.5)u.dash=false
 if(g.traps.some(t=>t.life<.6&&nearLine(g,t)<t.r+.35))u.dash=true
 return u
}
