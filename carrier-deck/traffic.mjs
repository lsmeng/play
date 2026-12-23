// Shared deck coordinates for display, reservations and rescue separation.
export const strip=x=>-6-(x+9)*.112
export function taxi(layout,from,to,a){
 const [x,z]=layout[from],[X,Z]=layout[to],dx=X-x
 const u=a*a*(3-2*a)
 // Travel on the free line between the two service rows. Cross closer to
 // either endpoint, not diagonally through an occupied service stand.
 const blend=t=>t<=0?0:t>=1?1:t*t*(3-2*t)
 const gap=Math.min(.5,18/Math.max(1,Math.abs(dx)))
 const rail=8.5
 const curve=t=>Math.abs(dx)<31?z+(Z-z)*t:
   rail+(z-rail)*blend(1-t/gap)+(Z-rail)*blend(1-(1-t)/gap)
 let yaw=-Math.atan2((curve(u+.001)-curve(u-.001))*Math.sign(dx),.002*Math.abs(dx))*Math.min(1,a*6,(1-a)*6)
 return [x+dx*u,curve(u),yaw]
}
export function position(s,p,after=0){
 const j=p.job
 if(!j)return s.layout[p.loc]
 const a=Math.min(1,1-(j.left-after)/j.dur)
 if(j.kind==='taxi')return taxi(s.layout,p.loc,j.to,a)
 if(j.kind==='land'){
  let x=-9-219*(1-a)**1.88
  return [x,strip(x)]
 }
 if(j.kind==='launch'){
  if(after>=j.left)return
  const [x,z]=s.layout[p.loc]
  return [x+a*a*159,z]
 }
 return s.layout[p.loc]
}
export function onStrip(s,p,dt=0){
 const pos=position(s,p,dt)
 return !!pos&&pos[0]>=-115&&pos[0]<=105&&Math.abs(pos[1]-strip(pos[0]))<12
}
// Reserve the runway for the entire pass, including aircraft already under tow.
export function incursion(s,p,start,end){
 if(!p.job)return onStrip(s,p)
 for(let n=0;n<=Math.ceil((end-start)*20);n++){
  if(onStrip(s,p,Math.min(end,start+n/20)))return true
  if(start+n/20>=p.job.left)break
 }
 return false
}
export function delay(s,p){
 if(!p.job||onStrip(s,p,p.job.left))return Infinity
 for(let n=Math.ceil(p.job.left*20);n>=0;n--)if(onStrip(s,p,n/20))return (n+1)/20
 return 0
}
