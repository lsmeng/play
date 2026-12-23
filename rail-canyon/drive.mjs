// Spring return loop. A constrained marble rolls on twin rails. The escapement
// supplies energy on the ascending side of the table.
import {clip,dt} from './sim.mjs'
export function returnTrack(l){
 const ch=Math.floor(l.n/6),gaps=[]
 for(let i=-9;i<=9;i++){
  let x=i*.52,space=Math.min(...l.pieces.filter(q=>!q.user).map(q=>Math.hypot(q.x-x,q.z+4.86)))
  gaps.push({x,score:Math.min(space,2.65)-Math.abs(x)*.14})
 }
 const x=l.free?0:gaps.sort((a,b)=>b.score-a.score)[0].x
 const knots=[],pt=(x,y,z)=>knots.push([x,y,z])
 // A spiral drops from the driven hub to the side trestle.
 let turns=1+ch%2
 for(let j=0;j<=turns*20;j++){
  let a=Math.PI/2+(j-turns*20)*Math.PI/10
  pt(x+1.74*Math.cos(a),3.34-j/(turns*20)*1.26,-5.04+1.74*Math.sin(a))
 }
 pt(x-1.56,1.98,-3.62);pt(-7.36,1.74,-4.94)
 pt(-9.14,1.54,-3.55);pt(-9.08,1.2,2.82);pt(-8.31,1.06,4.88)
 pt(-6.5,.85,5.45);pt(-2,.62,5.41);pt(4,.56,5.43);pt(7.77,.79,5.2)
 pt(9.09,1.47,3.6);pt(9.09,2.2,-.22);pt(8.6,2.81,-3.74)
 pt(6.7,3.06,-4.69);pt(x+1.93,3.23,-4.1)
 // Uniform Catmull-Rom, sampled by arc length for the integrator.
 const path=[],n=knots.length
 let length=0
 for(let i=0;i<n;i++){
  let [a,b,c,d]=[-1,0,1,2].map(k=>knots[(n+i+k)%n])
  for(let j=0;j<24;j++){
   let f=j/24,p=b.map((v,k)=>v+.5*f*(c[k]-a[k]+f*(2*a[k]-5*v+4*c[k]-d[k]+f*(3*(v-c[k])+d[k]-a[k]))))
   if(path.length)length+=Math.hypot(...p.map((v,k)=>v-path.at(-1)[k]))
   path.push([...p,length])
  }
 }
 length+=Math.hypot(...path[0].slice(0,3).map((v,k)=>v-path.at(-1)[k]))
 path.push([...path[0].slice(0,3),length])
 function at(u){
  let s=((u%1)+1)%1*length,lo=0,hi=path.length-1
  while(hi-lo>1){let m=(hi+lo)>>1;if(path[m][3]>s)hi=m;else lo=m}
  let a=path[lo],b=path[hi],ds=b[3]-a[3],t=(s-a[3])/ds
  return {x:a[0]+t*(b[0]-a[0]),y:a[1]+t*(b[1]-a[1]),z:a[2]+t*(b[2]-a[2]),slope:(b[1]-a[1])/ds,angle:Math.atan2(b[2]-a[2],b[0]-a[0])}
 }
 return {at,length,x}
}
export const gates=[.29,.56,.82]
export function startLap(l){
 return {track:returnTrack(l),u:0,v:5.8,hits:0,step:0,acc:0,marks:[],t:0}
}
export function strikeLap(c){
 let i=gates.findIndex(u=>Math.abs(u-c.u)<=.056)
 if(i>=0&&c.marks[i])return false
 if(i<0||c.t<c.blockedUntil){c.blockedUntil=c.t+.55;return false}
 c.marks[i]=true;c.hits++;c.v+=1.45;return true
}
export function roll(c,delta){
 c.acc+=delta
 while(c.acc>=dt&&c.u<1){
  const {slope}=c.track.at(c.u)
  c.v+=dt*(-13.57*slope-.24*c.v+(c.u>.65?6.8:1.21))
  c.u=Math.min(1,c.u+c.v*dt/c.track.length)
  c.acc-=dt;c.t+=dt
 }
}
