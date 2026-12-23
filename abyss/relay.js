import * as T from './vendor/three.webgpu.js'
import {scatter} from './reef.js'
import {nav} from './sim.mjs'
import {ice} from './basins.mjs'
// The first float is optional. Catching it opens a banked three-leg run.
// A cliff or a vent can cut the run short without taking back its rewards.
function launch(g,n,stage,side){
 const h=Math.hypot(n.x,n.z)
 if(h< (stage===1?60:68))return
 const f=n.x/h,c=-n.z/h,dist=stage===1?41:32
 for(const sign of [side,-side]){
  const across=sign*(stage===1?9:stage===2?13:11)
  const x=g.x+f*dist+c*across,z=g.z-c*dist+f*across
  if(Math.hypot(x,z)>g.radius-5)continue
  let y=Math.max(g.floor(x,z)+5,g.y+n.y*dist/h+[0,0,5,-6][stage])
  const ceiling=g.id===1?ice(x,z)-5:Math.min(g.base-7,Math.max(43,g.floor(x,z)+44))
  y=Math.min(ceiling,y)
  if(y<g.floor(x,z)+4||Math.abs(y-g.y)>17)continue
  if(g.vents.some(v=>Math.hypot(v.x-x,v.z-z)<14)||g.rocks.some(v=>Math.hypot(v.x-x,v.z-z)<v.r+3&&v.y+v.h>y-2))continue
  let blocked=false
  for(let k=2;k<=11 && !blocked;k++){
   const u=k/12,X=g.x+(x-g.x)*u,Y=g.y+(y-g.y)*u,Z=g.z+(z-g.z)*u
   blocked=g.floor(X,Z)+1.5>Y||g.vents.some(o=>Math.hypot(o.x-X,o.z-Z)<10)||
    g.rocks.some(o=>Y<o.y+o.h+1.6&&(X-o.x)**2+(Z-o.z)**2<(o.r*1.1+1.8)**2)
  }
  if(blocked)continue
  g.float={x,y,z,base:y,expires:g.time+(stage===1?32:15),side:sign,stage,yaw:-Math.atan2(f,c)}
  return true
 }
}
export function release(g,n,dt,emit){
 g.flow=Math.max(0,(g.flow||0)-dt)
 if(g.blackout||g.front!=null||n.d<32||g.points[g.target].kind==='maze'||g.id===4&&Math.abs(g.z)<85){
  g.float=null;g.flow=0;return
 }
 let slot=Math.floor((g.time+4)/47)
 if(!g.float&&!g.flow&&slot>0&&slot!==(g.deployed||0)&&n.d>95&&Math.abs(n.delta)<.52&&g.thrust){
  g.deployed=slot
  if(launch(g,n,1,(slot+g.id)%2?1:-1))emit('spawn')
 }
 if(!g.float)return
 const m=g.float
 m.y=m.base+1.45*Math.sin(g.time*.84)
 if(m.expires<g.time){g.float=null;return}
 if(nav(g,m).d>=4.3)return
 const stage=m.stage||1
 g.float=null;g.chain++;g.cell=Math.min(100,g.cell+22)
 g.flow=stage===3?26:14
 if(stage===3){
  g.hull=Math.min(100,g.hull+10)
  g.air=Math.min(100,g.air+8)
  emit('triple')
 }else{
  if(n.d>74)launch(g,n,stage+1,-(m.side||1))
  emit('draft')
 }
}
export function glider(scene,g,maps,update){
 const root=new T.Group(),lit=new T.MeshBasicMaterial({color:0x9fffe7})
 scene.add(root)
 let orange=new T.MeshStandardMaterial({color:0xff9e2a,normalMap:maps.sand,roughness:.4})
 const part=(geo,mat,x,y,z)=>{
  let m=new T.Mesh(geo,mat);root.add(m);m.position.set(x,y,z);return m
 }
 part(new T.CylinderGeometry(.23,.25,1.4,18),orange,0,0,0)
 part(new T.SphereGeometry(.248,15,10),orange,0,-.69,0)
 part(new T.SphereGeometry(.22,15,10),lit,0,.69,0)
 for(let s of [-1,1]){
  let m=part(new T.SphereGeometry(1,12,8),orange,s*.64,0,0)
  m.scale.set(.68,.065,.22);m.rotation.z=s*.18
  part(new T.CylinderGeometry(.27,.27,.071),lit,0,s*.46,0)
 }
 let wake=Array.from({length:192},(_,j)=>[0,0,0,.04,.04,.04])
 let dots=scatter(root,new T.SphereGeometry(1,5,4),lit,wake),tmp=new T.Object3D()
 dots.frustumCulled=false
 update.push(t=>{
  root.visible=!!g.float
  if(!g.float)return
  let p=g.float;root.position.set(p.x,p.y,p.z);root.rotation.set(.08*Math.sin(t),p.yaw??-g.yaw,.15*Math.sin(t*2))
  for(let i=0;i<192;i++){
   let band=i%3,h=((i*.381+t*.31)%1)
   const a=band*2.0944+h*2.2+t*.53, r=3.75+h*1.38+.16*Math.sin(i*7.1+t*2)
   tmp.position.set(Math.cos(a)*r,Math.sin(a)*r,h*5-2)
   tmp.scale.setScalar((.032+.049*Math.sin(h*3.14))*(i%4?.71:1));tmp.updateMatrix();dots.setMatrixAt(i,tmp.matrix)
  }
  dots.instanceMatrix.needsUpdate=true
 })
}
