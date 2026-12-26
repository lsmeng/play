import {returnTrack,gates} from './drive.mjs'
import {clip,rng} from './sim.mjs'
const pi=Math.PI, tau=2*pi
export function works(l,root,A){
 const {group,box,cyl,ring,sphere,gear,disk,row,mat,batch,oak,nut,pine,gold,brass,copper,red,jade,iron,white,lamp,dark,leaf1,leaf2,glass,clock,ruby,water}=A
 const route=returnTrack(l),ch=Math.floor(l.n/6),x=route.x,z=-5.04
 const shafts=[],register=o=>{shafts.push(o);return o}
 const still=group(root),drive=[],rand=rng(ch*48+l.n+529)
 const trim=[jade,copper,jade,leaf1,iron,red,pine,iron,red,brass,white,jade][ch]
 function spin(t,axis,v,phase=0){drive.push((u)=>t.rotation[axis]=u*v+phase);return t}
 function drum(g,x,y,z,r,m,h){cyl(g,m,x,y,z,r,h);for(let i of [-1,1])ring(g,brass,x,y+i*h*.47,z,r,.035)}
 function paddle(g,x,y,z,r,k){
  let w=group(g,x,y,z);w.scale.setScalar(r)
  for(let s of [-1,1])for(let a of [.58,.94]){
   ring(w,a<.6?brass:oak,0,0,s*.24,a,.055).rotation.x=0
   ring(w,gold,0,0,s*.29,a,.016).rotation.x=0
  }
  row(16,(u,v,a,i)=>{
   box(w,i%2?oak:pine,.89*u,.89*v,0,.31,.086,.58).rotation.z=a-.4
   if(i%2===0)box(w,brass,.5*u,.5*v,0,.82,.077,.12).rotation.z=a
  })
  cyl(w,copper,0,0,0,.2,.83).rotation.x=pi/2;sphere(w,gold,0,0,.44,.13)
  spin(register(w),'z',k)
 }
 function cog(x,y,z,r,v,vertical=false,m=brass){
  let g=gear(root,x,y,z,r,m,r>.73?30:18)
  if(vertical)g.rotation.x=pi/2
  spin(register(g),'y',v)
 }
 // All towers sit on the same sunk brass bearing, with rolling clearance below.
 const hub=group(still,x,0,z)
 drum(hub,0,.29,0,1.38,iron,.56);drum(hub,0,.65,0,1.22,trim,.24)
 cog(x,.88,z,1.5,.47);row(16,(u,v)=>cyl(hub,gold,u*1.28,.55,v*1.28,.044,.16))
 const cap=(y,r,m)=>{cyl(hub,m,0,y,0,r,.86,.13,12);ring(hub,gold,0,y-.41,0,r,.046);sphere(hub,brass,0,y+.48,0,.13)}
 if(ch===0){
  drum(hub,0,2.46,0,.87,oak,3.13)
  for(let i=0;i<4;i++){
   let a=group(hub);a.rotation.y=i*pi/2
   box(a,jade,0,2.53,.77,1.68,3.29,.21,0,true)
   for(let s of [-1,1]){cyl(a,brass,s*.79,2.5,.81,.095,3.34);box(a,lamp,s*.42,1.66,.89,.12,1.06,.05)}
   let face=group(a,0,3.25,.92);face.rotation.x=pi/2
   cyl(face,brass,0,0,0,.862,.13);disk(face,clock,0,.072,0,.758);ring(face,gold,0,.085,0,.781,.055)
   let hand=group(root,x+Math.sin(i*pi/2)*1.04,3.25,z+Math.cos(i*pi/2)*1.04)
   hand.rotation.y=i*pi/2;let n=group(hand)
   box(n,red,0,.24,0,.047,.85,.046);sphere(n,gold,0,0,0,.084);spin(n,'z',-1.03)
  }
  for(let y of [1.03,2.36,4.14,4.27])cyl(hub,brass,0,y,0,1.29,.09,1,8)
  cap(4.71,1.42,jade)
  let p=group(root,x,2.2,z+1);box(p,gold,0,-.47,0,.06,.94,.05);sphere(p,copper,0,-.91,0,.18)
  drive.push(t=>p.rotation.z=Math.sin(t*3)*.47)
 }else if(ch===1||ch===6){
  for(let s of [-1,1]){
   for(let k of [-1,1])box(hub,pine,s*.89,2.43,k*.49,.22,3.43,.21).rotation.z=s*.078
   for(let j=0;j<3;j++)box(hub,oak,0,1.5+j,.0,2.2,.14,.15).rotation.z=s*.5
   box(hub,brass,0,4.21+s*.09,0,2.72,.13,.71)
   let cage=group(root,x+s*.62,0,z+.79)
   box(cage,iron,0,0,0,.66,.51,.6);box(cage,brass,0,.25,0,.73,.086,.64)
   for(let i=-1;i<=1;i++)sphere(cage,ch===1?copper:jade,i*.19,.32,0,.148)
   let cord=cyl(root,dark,x+s*.62,0,z+.79,.034,1)
   drive.push(t=>{let y=2.24+s*Math.sin(t*1.83)*1.04;cage.position.y=y;cord.position.y=(4.14+y)/2;cord.scale.y=4.14-y})
  }
  cog(x,4.12,z+.64,.71,2,true);if(ch===6)for(let i=-4;i<=4;i++){let p=group(root,x+i*.89,4.1-i*i*.087,z+.2);cyl(p,brass,0,-.64,0,.023,1.28);sphere(p,copper,0,-1.33,0,.21);drive.push(t=>p.rotation.z=Math.sin(2.6*t+i*.56)*.49)}
 }else if(ch===2){
  drum(hub,0,1.96,-.26,.77,oak,2.26);paddle(root,x,2.54,z+.7,1.57,1.14)
  for(let s of [-1,1]){
   box(hub,iron,s*1.37,2.42,-.46,.26,3.87,.38)
   box(hub,pine,s*1.37,4.35,.05,.68,.2,1.8)
   box(hub,water,s*1.37,4.49,.05,.54,.1,1.78)
   for(let i=0;i<6;i++){
    let o=cyl(root,i%2?glass:water,x+s*(1.16+i*.074),3,z+.91+rand()*.12,.061,3.88,.65,8)
    drive.push(t=>o.scale.y=3.72+.32*Math.sin(6*t+i))
   }
  }
  for(let i=0;i<5;i++)ring(hub,water,0,.78,0,1.44+i*.09,.046)
 }else if(ch===4||ch===11){
  drum(hub,0,1.4,0,.61,copper,1)
  sphere(hub,lamp,0,2.93,0,ch===4?.49:.77)
  for(let i=0;i<5;i++){
   let p=group(root,x,2.93,z);p.rotation.x=.24+i*.59
   let n=group(p),r=1.27+i*.118
   ring(n,i%2?gold:copper,0,0,0,r,.041)
   sphere(n,[jade,red,iron,white,brass][i],r,0,0,.14+i*.022)
   spin(n,'y',2/(i+1)*(ch===11?-1:1),i)
   drive.push(t=>p.rotation.z=t*.12+i*.66)
  }
 }else if(ch===3||ch===10){
  for(let i=0;i<7;i++){
   let r=1.16-i*.101
   drum(hub,0,1.07+.46*i,0,r,ch===3?pine:i%2?red:white,.46)
   if(ch===3)row(21,(u,v,a)=>{let p=sphere(hub,rand()>.51?leaf1:leaf2,u*r,1.23+.46*i,v*r,.24);p.scale.y=.16;p.rotation.y=-a})
  }
  cyl(hub,lamp,0,4.29,0,.52,.6);cap(4.82,.84,ch===3?red:iron)
  let f=group(root,x,4.27,z)
  row(ch===3?6:2,(u,v,a)=>{box(f,ch===3?leaf2:gold,u*.88,0,v*.88,1.41,.08,.27,a);sphere(f,lamp,u*1.6,0,v*1.6,.12)})
  spin(f,'y',2)
 }else{
  // Pressure hammers, ceramic kiln and organ pipes share their camshaft.
  let n=[5,7,8,9].indexOf(ch)
  row(n===2?14:8,(u,v,a,i)=>{
   let h=n===2?2.3+Math.sin(a*2)*1.12:1.84
   drum(hub,u,1+h/2,v,.21,n===3?iron:copper,h)
   let p=group(root,x+u,1+h,z+v)
   cyl(p,gold,0,0,0,.14,.97);cyl(p,n===0?lamp:n===2?white:red,0,.46,0,.24,.23)
   drive.push(t=>p.position.y=h+1+.46*Math.sin(3*t+i))
  })
  if(n===0){drum(hub,0,2.48,0,.68,red,3);cap(4.23,.89,copper)}
  else if(n===3){drum(hub,0,2,0,.74,iron,2);cog(x,3.64,z,1.33,-1.68,true)}
  else{drum(hub,0,2.38,0,.66,brass,3);sphere(hub,n===2?red:iron,0,3.84,0,.61)}
 }
 // Twin rails, brass ties, pier caps and colour-coded strike gates.
 const N=Math.ceil(route.length/.193)
 for(let i=0;i<N;i++){
  let p=route.at(i/N),q=route.at((i+1)/N),a=Math.atan2(q.z-p.z,q.x-p.x)
  let g=group(still,(p.x+q.x)/2,(p.y+q.y)/2,(p.z+q.z)/2)
  g.rotation.y=-a
  let d=Math.hypot(q.x-p.x,q.z-p.z)
  for(let s of [-1,1])box(g,s>0?gold:copper,0,0,.155*s,Math.hypot(d,q.y-p.y)+.026,.073,.072).rotation.z=Math.atan2(q.y-p.y,d)
  if(i%3===0)box(g,i%9===0?brass:iron,0,-.064,0,.108,.094,.52)
  if(i%12===0){
   cyl(g,oak,0,-p.y*.5,0,.087,p.y,1,10)
   cyl(g,gold,0,-.143,0,.157,.09,1,10)
   cyl(g,brass,0,-p.y+.15,0,.195,.26,.64,10)
  }
 }
 const lights=gates.map(u=>{
  let p=route.at(u),g=group(root,p.x,p.y,p.z);g.rotation.y=-p.angle
  ring(g,brass,0,.24,0,.51,.062).rotation.y=pi/2
  g.children[0].rotation.set(0,pi/2,0)
  return sphere(g,lamp,0,.78,0,.133)
 })
 // Set flush gear wells in the unused parts of the felt. The rolling plane is glass.
 let avoid=l.pieces.filter(p=>!p.user).map(p=>({...p,r:p.type==='dock'||p.type==='cup'?1.13:.85}))
 avoid.push({x,z,r:1.79})
 for(let p of l.pieces)if(p.path)for(let i=0;i<p.path.length;i+=2)avoid.push({x:p.path[i][0],z:p.path[i][1],r:.42})
 for(let q of l.spots||[])avoid.push({x:q.x,z:q.z,r:1.3})
 for(let j=0;j<(l.first?4:13);j++){
  let best=null,r=.46
  for(let i=0;i<70;i++){
   let a=rand()*16-8,b=rand()*8.4-4.2
   let space=Math.min(8.68-Math.abs(a),4.96-Math.abs(b),...avoid.map(o=>Math.hypot(a-o.x,b-o.z)-o.r))
   if(space>r){best={x:a,z:b};r=space}
  }
  if(!best)break
  r=Math.min(j%3===0?1.16:.93,r);let {x:a,z:b}=best;avoid.push({...best,r:r+.094})
  disk(still,iron,a,.006,b,r);ring(still,brass,a,.013,b,r,.034)
  ring(still,copper,a,.011,b,r*.91,.024)
  let g=gear(root,a,.028,b,r*.86,j%2?copper:brass,24)
  g.scale.y=.32;cyl(g,trim,0,.31,0,.242,.18);cyl(g,gold,0,.44,0,.098,.18,1,6);spin(register(g),'y',(j%2?-.6:.6)/r)
  disk(still,glass,a,.099,b,r*.94)
  for(let s of [-1,1])cyl(still,gold,a+s*r*.95,.026,b,.046,.037,1,6)
 }
 for(let s of [-1,1]){
  for(let i=0;i<8;i++){
   let a=s*9.38,b=-4.41+i*1.24
   cyl(still,iron,a,.43,b,.46,.37)
   cog(a,.66,b,.66,(i%2?1:-1)*1.26,false,i%2?copper:brass)
  }
  for(let i=0;i<3;i++){
   let a=s*(6.11+i*1.18),b=-5.71
   box(still,oak,a,.92,b,.48,1.82,.42)
   if(ch===2||ch===10)paddle(root,a,1.51,b+.32,.62,i%2?1.7:-1.7)
   else cog(a,1.51,b+.32,.67,(i%2?1:-1)*1.8,true)
   let piston=cyl(root,trim,a,1,b-.31,.155,1.68)
   drive.push(t=>piston.position.y=1.47+.55*Math.sin(3.6*t+i))
  }
 }
 batch(still)
 const turn=A.combineShafts(root,shafts)
 let balls=Array.from({length:8},(_,i)=>sphere(root,i===0?ruby:i%2?brass:jade,0,0,0,i===0?.255:.176))
 let turns=0
 return {x,z,route,animate(t,dt,b,lap,cleared){
  turns+=dt*(lap?2.6:l.first&&b?.status==='win'?4.4:b?1.52:.46+.055*cleared)
  for(let fn of drive)fn(turns)
  turn()
  for(let i=0;i<balls.length;i++){
   let o=balls[i],p=route.at(lap?lap.u-i*.035:turns*.066-i*.105)
   o.visible=i>0||!!lap;o.position.set(p.x,p.y+(i===0?.24:.16),p.z)
   if(i>0)o.material=i<=cleared?lamp:i%2?brass:jade
  }
  lights.forEach((o,i)=>{let ok=lap?.marks[i];o.material=ok?jade:lamp;o.scale.setScalar(lap&&Math.abs(lap.u-gates[i])<.056?.25:.138)})
 }}
}
