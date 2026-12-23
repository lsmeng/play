import * as T from './vendor/three.webgpu.js'
import {scatter} from './reef.js'
import {rng} from './sim.mjs'
export function casts(scene,g,low,maps,update){
 const R=rng(356+g.id)
 for(const p of g.points.slice(7)){
  if(!g.order.includes(p.index)||p.kind==='follow'||p.kind==='photo'||p.kind==='orbit')continue
  const root=new T.Group(),gate=['pass','sluice'].includes(p.kind)
  scene.add(root);root.name='cast'+p.index
  const a=g.points[g.order[g.order.indexOf(p.index)-1]],yaw=Math.atan2(a.X-p.x,a.Z-p.z)
  const floats=[],cables=[],flashes=[],rings=[]
  const push=(arr,x,y,z,r,h,l,c,roll=0)=>arr.push([x,y,z,r,h,l,0,new T.Color(c),roll])
  for(let side of gate?[-1,1]:[0]){
   const x=side*5,b=g.floor(p.x+x*Math.cos(yaw),p.z-x*Math.sin(yaw))-p.Y
   push(cables,x,b/2,0,.026,-b,.026,0x726a57)
   push(cables,x,b,0,.82,1.3,.82,0x656052)
   push(cables,x,.08,0,.098,3.8,.098,0x52605e)
   for(let i=-2;i<=2;i++){
    push(floats,x,i*.49,0,.41,.44,.41,i%2?0xfc5217:0xffebbf)
    push(rings,x,i*.49-.21,0,.4,.038,.4,0x231b10)
   }
   push(cables,x,1.4,0,.31,.14,.31,0x48453e)
   push(cables,x,2.06,0,.26,.054,.26,0x4c5e63)
   push(flashes,x,1.71,0,.265,.337,.265,side<0?0xff6031:0x60ffd6)
   for(let j=0;j<6;j++)push(cables,x+.274*Math.sin(j*1.047),1.73,.274*Math.cos(j*1.047),.02,.67,.02,0x756a5e)
   for(let k=0;k<5;k++){
    let u=k*Math.PI*.4
    push(cables,x+Math.sin(u)*.45,0,Math.cos(u)*.45,.019,2.9,.019,0x454f50)
   }
  }
  let steel=new T.MeshStandardMaterial({metalness:.25,roughness:.61,normalMap:maps.sand})
  scatter(root,new T.CylinderGeometry(1,1,1,10),steel,cables.concat(rings))
  scatter(root,new T.SphereGeometry(1,16,12),new T.MeshStandardMaterial({normalMap:maps.sand,roughness:.5}),floats)
  for(let m of root.children)m.frustumCulled=false
  let bulb=new T.MeshBasicMaterial()
  scatter(root,new T.SphereGeometry(1,24,18),bulb,flashes)
  root.rotation.y=yaw
  root.position.set(p.x,p.y,p.z)
  if(gate){
   let slats=[]
   for(let side of [-1,1])for(let i=0;i<3;i++){
    push(slats,side*5,i*.82-2.53,0,.53,.36,.53,i%2?0xf15329:0xffffd2)
   }
   scatter(root,new T.CylinderGeometry(1,1,1,12),steel,slats)
  }
  update.push((t,c)=>{
   root.visible=Math.hypot(c.position.x-p.x,c.position.z-p.z)<100
   root.position.set(p.x,p.y,p.z)
   bulb.color.setScalar(p.done?.16:3.6+1.5*Math.sin(t*5))
  })
 }
}
