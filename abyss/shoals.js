import * as T from './vendor/three.webgpu.js'
import {animal} from './fauna.js'
import {scatter} from './reef.js'
import {rng} from './sim.mjs'
const {sin,cos}=Math
export function shoals(scene,g,low,update){
 if(![0,1,3].includes(g.id)||g.rescue)return
 const R=rng(g.id*1721+1),root=new T.Group()
 scene.add(root)
 const ice=g.id===1,fish=g.id===3
 let pod=[]
 if(ice){
  for(let i=0;i<2;i++){
   const whale=animal('whale',true)
   whale.scale.setScalar(i?.54:1.05);pod.push(whale);root.add(whale)
  }
 }
 const count=low?230:640
 const row=Array.from({length:count},()=>[R(),R(),R(),.04,.07,.23,0,new T.Color(fish?0xb9fefa:ice?0xc2faff:0xffcf91).multiplyScalar(.4+R())])
 const foam=scatter(root,new T.SphereGeometry(1,6,4),new T.MeshBasicMaterial(),row)
 const shoal=fish?new T.InstancedMesh(scene.userData.body,new T.MeshStandardMaterial({
  side:T.DoubleSide,vertexColors:true,emissive:0x196488,roughness:.24,metalness:.26
 }),low?120:282):null
 if(shoal){root.add(shoal);shoal.frustumCulled=false}
 const o=new T.Object3D(),eye=new T.Vector3(),axis=new T.Vector3(0,1,0)
 foam.frustumCulled=false
 update.push((t,cam)=>{
  const d=g.band
  root.visible=!!d
  if(!d)return
  root.position.set(d.x,0,d.z);root.rotation.y=-d.a
  eye.copy(cam.position).sub(root.position).applyAxisAngle(axis,d.a)
  const fade=Math.min(1,d.t/3,(d.length-d.t)/3)
  for(const [i,w] of pod.entries()){
   w.position.set((d.dx-d.x)*cos(d.a)+(d.dz-d.z)*sin(d.a)+i*7+(1-fade)*27,d.depth+i*2+.58*sin(t),-(d.dx-d.x)*sin(d.a)+(d.dz-d.z)*cos(d.a)-i*6)
   w.rotation.set(.08*sin(t),Math.PI/2+.16*cos(d.t*.16),.13*sin(t*.52),'YXZ')
   w.userData.tick?.(t+i)
  }
  if(shoal){
   for(let i=0;i<shoal.count;i++){
    const [a,b,c]=row[i],side=i%2?1:-1
    const u=d.along+((a*46-t*1.24+4600)%46)-4
    const scatter=d.scattered?(7-(d.length-d.t))*3.5:g.light?6:0
    const y=22+6*sin(.056*u+d.t*.25)
    o.position.set(3*sin(u*.057)+side*(1.8+b*5+scatter),y+5*(c-.5)+.44*sin(t+i),-u)
    const fadeIn=Math.min(1,eye.distanceToSquared(o.position)*.16)
    const size=fadeIn*fade*(.34+.61*c)
    o.scale.setScalar(size)
    o.rotation.set(.14*sin(i+t),Math.PI/2+side*(.08+.35*Math.min(1,scatter))+.23*sin(u*.057),.22*cos(.056*u+d.t*.25),'YXZ')
    o.updateMatrix();shoal.setMatrixAt(i,o.matrix)
   }
   shoal.instanceMatrix.needsUpdate=true
  }
  for(let i=0;i<row.length;i++){
   const [r,a,b]=row[i],x=d.along+((r*54+t*1.22)%54)-7
   const offset=ice?7*sin(.036*x):fish?3*sin(x*.057):10*sin(x*.055)
   const depth=ice?10+3.5*sin(x*.068):fish?22+6*sin(.056*x+d.t*.25):g.floor(d.x+sin(d.a)*x+cos(d.a)*offset,d.z-cos(d.a)*x+sin(d.a)*offset)+6
   o.position.set(offset+(a-.5)*9+.65*sin(i+t),depth+(b-.5)*(ice?5:3)+.22*sin(t*3+i),-x)
   // Avoid solid discs at the glass when cutting across a ribbon.
   const visibility=Math.min(1,Math.max(0,(eye.distanceToSquared(o.position)-.45)*.18))
   const k=fade*(fish?.035:.036)*(.5+b)*visibility
   o.scale.set(k*.57,k,k*(fish?3.1:2));o.rotation.y=sin(i+t*7)*.25
   o.updateMatrix();foam.setMatrixAt(i,o.matrix)
  }
  foam.instanceMatrix.needsUpdate=true
 })
}
