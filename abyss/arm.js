import * as T from './vendor/three.webgpu.js'
import {scatter} from './reef.js'
import {rng} from './sim.mjs'
const V=(...p)=>new T.Vector3(...p),Y=V(0,1,0),C=c=>new T.Color(c)
export function sampler(scene,g,maps,update){
 const R=rng(320)
 if(!g.id){
  const p=g.points[0],pos=[],rgb=[],uv=[],faces=[]
  const {sin,cos,PI}=Math
  for(let i=0;i<44;i++){
   let x=p.x+(R()-.5)*7.2,z=p.z+(R()-.5)*3.8,h=g.floor(x,z)-.17,d=(.42+R()**2*1.38)*(.6+.23*Math.abs(x))
   for(let j=0;j<7;j++){
    let a=j*2.4+R(),k=.12+R()*.78,c=C(0x811431).lerp(C(0xff8032),R()*.54)
    let phase=R()*PI*2,s=d*(.76+R()*.57)
    for(let q=0;q<=20;q++){
     let u=q/20,b=a+u*2.7+.29*sin(phase+u*9)
     let w=.012+.138*sin(PI*u)**.74*(1+.23*sin(u*23+a)+.19*sin(u*16+phase))
     for(let l=-2;l<=2;l++){
      let m=l*.5,n=pos.length/3
      let f=w*m,ruffle=.04*sin(phase+u*21)*m*m
      pos.push(x+sin(a)*k*u+.16*u*u+cos(b)*f,h+s*u+ruffle,z+cos(a)*k*u+sin(b)*f+.12*sin(u*6)*u)
      rgb.push(...c.clone().multiplyScalar((.45+u*1.24)*(l===0?1.4:1+.28*cos(u*24+l))))
      uv.push(m,u*1.8)
      if(l>-2&&q)faces.push(n-6,n-5,n,n,n-1,n-6)
     }
    }
   }
  }
  const geo=new T.BufferGeometry()
  for(let [attr,val,n] of [['position',pos,3],['color',rgb,3],['uv',uv,2]])geo.setAttribute(attr,new T.Float32BufferAttribute(val,n))
  geo.setIndex(faces);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.41,normalMap:maps.sand,normalScale:new T.Vector2(.21,.21),emissive:0x26010a})
  scene.add(new T.Mesh(geo,mat))
 }
 const rig=new T.Group(),bar=new T.CylinderGeometry(1,1,1,14),pearl=new T.SphereGeometry(1,18,12)
 scene.add(rig)
 const piece=(geo,color)=>{
  let m=new T.Mesh(geo,new T.MeshStandardMaterial({color,metalness:.38,roughness:.52,normalMap:maps.sand,emissive:C(color).multiplyScalar(.13)}))
  rig.add(m);return m
 }
 const sample=new T.Group(),tube=new T.Group()
 rig.add(sample,tube)
 const brass=0xe1a952
 function add(parent,geo,col){
  const o=piece(geo,col);parent.add(o);return o
 }
 for(let i=0;i<19;i++){
  const o=add(sample,pearl,g.id===0?i%2?0xf2573f:0xca1b45:0xbde8d2)
  o.scale.set(.035,.075+R()*.083,.022)
  o.rotation.set(R(),R()*3,i*1.5);o.position.set(.066*Math.cos(i),.074*Math.sin(i),R()*.11)
 }
 for(let i=0;i<4;i++){
  const rim=add(tube,new T.TorusGeometry(.234,.035,12,36),!i?0x66ffd2:i%2?brass:0x162322)
  if(!i)rim.material.emissive.setHex(0x32c491)
  rim.position.z=-.07*i
 }
 const can=add(tube,new T.CylinderGeometry(.241,.21,.47,36),0x458485)
 can.rotation.x=Math.PI/2;can.position.z=-.48
 const hole=add(tube,new T.CircleGeometry(.203,36),0x09272b)
 hole.position.z=-.19
 // The inlet is fixed to twin rails running down through the sill.
 for(let side of [-1,1]){
  const rail=add(tube,bar,0x4a6772)
  rail.scale.set(.05,2.2,.05);rail.position.set(.155*side,-1.13,-.29)
  for(let i=0;i<4;i++){
   const band=add(tube,bar,i%2?0x173941:brass)
   band.scale.set(.069,.077,.069)
   band.position.set(.155*side,-.38-i*.12,-.29)
  }
 }
 const collar=add(tube,new T.BoxGeometry(.51,.23,.19),0xe49832)
 collar.position.set(0,-.26,-.26)
 const vent=add(tube,new T.BoxGeometry(.39,.105,.04),0x0d292f)
 vent.position.set(0,-.26,-.151)
 for(let i=-2;i<=2;i++){
  const light=add(tube,new T.BoxGeometry(.031,.061,.018),0x88e9bb)
  light.position.set(i*.064,-.26,-.124);light.material.emissive.setHex(0x65d59b)
 }
 for(let i=0;i<8;i++){
  const o=add(tube,pearl,0xdde9e6);o.scale.setScalar(.022)
  o.position.set(.23*Math.cos(i*.7854),.23*Math.sin(i*.7854),.035)
 }
 const d=V(),items=[],yellow=0xffab29,dark=0x222831
 let j=0
 function link(a,b,r,c){
  let m=items[j++]??=piece(bar,c)
  d.subVectors(b,a);m.scale.set(r,d.length(),r);m.quaternion.setFromUnitVectors(Y,d.normalize());m.position.lerpVectors(a,b,.5)
 }
 function joint(a,r,c){
  let m=items[j++]??=piece(pearl,c)
  m.position.copy(a);m.scale.setScalar(r)
 }
 update.push((t,c)=>{
  rig.visible=!!g.sampling
  if(!rig.visible)return
  j=0
  const arm=g.arm,reach=arm.closed
  const local=(x,y,z)=>V(x,y,z).applyQuaternion(c.quaternion).add(c.position)
  const depth=4.1*Math.max(1,1/c.aspect),H=2*depth*Math.tan(Math.PI/6)
  // Hold the sampling head in front of the mooring even in portrait.
  // A uniform scale about the eye preserves the projected claw and reticle.
  const p=g.points[g.target]
  const gap=Math.hypot(p.x-g.x,p.y-g.y,p.z-g.z)
  const scale=Math.min(1,Math.max(.94,Math.min(3.3,gap-1.9))/depth)
  rig.scale.setScalar(scale)
  rig.position.copy(c.position).multiplyScalar(1-scale)
  const plane=(x,y)=>local((x-.5)*H*Math.min(1.32,c.aspect),(.5-y)*H,-depth)
  const a=local(1.46,-1.13,-1),b=local(1.59,-.28,-2.37)
  const grip=plane(arm.x,arm.y)
  const tip=grip.clone().add(V(0,.45,.23).applyQuaternion(c.quaternion))
  sample.position.copy(arm.grip?grip:plane(arm.sx,arm.sy))
  sample.quaternion.copy(c.quaternion);sample.rotateZ(.38*Math.sin(t*2))
  tube.position.copy(plane(arm.bx,arm.by));tube.quaternion.copy(c.quaternion);tube.rotateY(.33)
  const e=b.clone().lerp(tip,.52)
  link(a,b,.138,yellow);link(b,e,.129,dark);link(b,b.clone().lerp(e,.84),.137,yellow)
  link(e,tip,.076,0xdfebea)
  joint(b,.21,dark);joint(e,.16,yellow);joint(tip,.166,dark)
  const along=t=>b.clone().lerp(e,t),forward=V(0,0,1).applyQuaternion(c.quaternion)
  for(let i=0;i<4;i++)link(along(.16+i*.047),along(.188+i*.047),.145,dark)
  link(along(.76),along(.88),.155,0x758d93)
  const sleeve=V(.1,-.15,.05).applyQuaternion(c.quaternion)
  link(b.clone().add(sleeve),e.clone().add(sleeve),.046,0x6e7d7e)
  link(b.clone().addScaledVector(forward,.158),b.clone().addScaledVector(forward,.24),.106,0x8a9892)
  for(let sign of [-1,1]){
   let k=tip.clone().add(V(sign*(.68-reach*.28),.14,.01).applyQuaternion(c.quaternion))
   let l=tip.clone().add(V(sign*(.57-reach*.43),-.44,-.24).applyQuaternion(c.quaternion))
   link(tip,k,.102,yellow);link(k,l,.076,0xc9bf94);joint(k,.11,dark)
   link(l,l.clone().add(V(-sign*.142,-.048,0).applyQuaternion(c.quaternion)),.082,dark)
   joint(k.clone().addScaledVector(forward,.09),.067,0xafb5ad)
   link(a.clone().add(V(sign*.12,0,0)),b.clone().add(V(sign*.12,0,0)),.045,0x69696a)
  }
 })
}
