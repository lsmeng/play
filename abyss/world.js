import {equipment} from './winch.js'
import {driftLife} from './forest.js'
import {shoals} from './shoals.js'
import {marker} from './marks.js'
import {glider} from './relay.js'
import {deep} from './deep.js'
import {sampler} from './arm.js'
import {provinces} from './provinces.js'
import {casts} from './casts.js'
import {wreck} from './wreck.js'
import {net} from './net.js'
import {habitat} from './habitat.js'
import {blend} from './sim.mjs'
import {fall} from './field.js'
import * as T from './vendor/three.webgpu.js'
import {uniform,positionGeometry,positionLocal,vec3,sin,instanceIndex,float} from './vendor/three.tsl.js'
import {rng,clamp} from './sim.mjs'
import {seabed,sprite,scatter} from './reef.js'
import {animal} from './fauna.js'
import * as hardware from './hardware.js'
const {sin:S,cos:C,PI}=Math
const V=(...v)=>new T.Vector3(...v)
function shoal(scene,g,low,update){
 const random=rng(89*g.id+18),points=[],faces=[],cols=[]
 // Spindle-shaped bodies and forked caudal fins.
 let i=0
 for(let j=0;j<=14;j++){
  let u=j/14,b=Math.sin(u*Math.PI)**.72
  for(let k=0;k<9;k++){
   let a=2*PI*k/9
   points.push(u-.5,C(a)*b*.15+(1-u)**7*.034,S(a)*b*.081)
   let c=new T.Color(C(a)>.25?0x23394b:C(a)<-.5?0xdfe8cc:0x8cadaf)
   if(k===2||k===7)c.multiplyScalar(1.6)
   if((k===2||k===7)&&j===12)c.set(0x0c161d)
   cols.push(...c)
   if(j<14){let n=k===8?i-8:i+1;faces.push(i,i+9,n,n,i+9,n+9)}
   i++
  }
 }
 points.push(-.38,0,0,-.74,.168,0,-.64,.01,0,-.76,-.14,0,-.19,.09,0,-.24,.24,0,.1,.14,0)
 faces.push(i,i+1,i+2,i,i+2,i+3,i+4,i+5,i+6)
 for(let j=0;j<7;j++)cols.push(.3,.26,.12)
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));geo.setIndex(faces);geo.computeVertexNormals()
 let mat=new T.MeshStandardNodeMaterial({vertexColors:true,side:T.DoubleSide,roughness:.35}),v=positionLocal,t=uniform(0)
 mat.positionNode=v.add(vec3(0,0,sin(t.mul(9).add(positionGeometry.x.mul(6)).add(float(instanceIndex))).mul(positionGeometry.x.sub(.45).mul(positionGeometry.x.sub(.45))).mul(.15)))
 if(g.zone>0)mat.emissive.set(0x15445d)
 update.push(t0=>t.value=t0)
 driftLife(scene,g,low,update,geo,mat)
 if(g.id===3)scene.userData.body=geo
 let schools=g.id===3?14:g.id===6?2:g.zone>2?0:6
 for(let j=0;j<schools;j++){
  let list=[]
  for(let i=0;i<(low?28:g.zone>0?46:110);i++){
   let s=(g.id===3?.41:.18)+random()*.37,k=random()*14
   list.push([k-7,(random()-.5)*3+S(k*.5),(random()-.5)*6,s,s,s,random()*.32,new T.Color().setHSL(.12+random()*.5,.31,.62)])
  }
  let m=scatter(scene,geo,mat,list),p=g.points[g.id===3?[0,1,7,11][j%4]:j%5]
  update.push(t=>{
   let a=t*.081+j*5-1.48
   m.position.set(p.x+S(a)*14,p.y+5.3+S(t*.71+j)*.48,p.z+C(a)*4-3)
   m.rotation.y=a;m.visible=(g.x-p.x)**2+(g.z-p.z)**2<10000
  })
 }
}
function snow(scene,g,low,update){
 let R=rng(1111),N=low?500:2600,geo=new T.PlaneGeometry(1,1)
 let mat=new T.MeshBasicMaterial({map:sprite(),transparent:true,depthWrite:true,alphaTest:.13,blending:T.AdditiveBlending,opacity:.56,side:T.DoubleSide})
 let arr=[]
 for(let i=0;i<N;i++){
  let s=.017+.074*R()**3
  arr.push([R()*40,R()*30,R()*40,s,s,s,0,new T.Color(0x94defa).multiplyScalar(R()**3*2.4+.23)])
 }
 let m=scatter(scene,geo,mat,arr),o=new T.Object3D()
 m.frustumCulled=false
 update.push((t,cam)=>{
  let {x,y,z}=cam.position
  o.quaternion.copy(cam.quaternion)
  for(let i=0;i<N;i++){
   let [a,b,c,s]=arr[i]
   o.position.set(x+((a+S(t*.18+b)*.54+t*.053-x+4040)%40)-20,y+((b-t*.068-y+3030)%30)-15,z+((c-z+4040)%40)-20)
   o.scale.setScalar(s);o.updateMatrix();m.setMatrixAt(i,o.matrix)
  }
  m.instanceMatrix.needsUpdate=true
 })
}
function pelagic(scene,g,low,update,maps){
 const z0=g.launchZ,h0=g.launchY
 let animals=[]
 function add(kind,detail,scale=1){
  let o=animal(kind,low||!detail);o.userData.kind=kind;o.traverse(m=>{if(m.material?.transparent)m.material.depthWrite=true});scene.add(o);o.scale.setScalar(scale);animals.push(o);return o
 }
 function visit(kind,x,y,z,size,offset=0){
  let o=add(kind,true,size)
  update.push(t=>{
   let a=t*.076+offset
   o.position.set(x+S(a)*17,Math.max(y+S(a*2)*1.45,g.floor(x+S(a)*17,z+C(a)*9)+3),z+C(a)*9)
   o.rotation.set(.03,Math.atan2(9*S(a),17*C(a)),.053*C(a*2),'YXZ')
  })
 }
 if(!g.id){visit('whale',0,h0+3,z0-25,1);visit('ray',-7,h0,z0-23,.91,1.4)}
 if(g.id===2)visit('ray',0,h0,z0-22,1.1)
 if(g.id===3||g.id===7)visit('squid',1,h0+3,z0-24,1.08)
 if(g.id===3){
  for(let i=0;i<3;i++)visit('jelly',i*5-4,h0-i+1,z0-17-i*2,.44+i*.31,i*.31)
 }
 for(let p of g.points){
  if(p.kind!=='photo'&&p.kind!=='follow')continue
  let whale=p.kind==='follow'
  const calf=whale&&g.id===1&&p.index===3&&!g.rescue
  for(let i=0;i<(calf?1:whale?3:1);i++){
   let o=add(whale?'whale':p.index?'angler':'squid',!i&&(!whale||p.index===0),whale?[1,.65,.88][i]:p.index?1:1.15)
   if(calf)o.scale.setScalar(.72)
   o.userData.mark=p.index
   update.push(t=>{
    if(g.id===6&&p.index===0&&g.hunter){
     const m=g.hunter
     o.position.set(m.x,m.y+.24*S(2*t),m.z);o.rotation.set(.08,m.angle-Math.PI/2,.1*S(t),'YXZ')
     return
    }
    let a=g.time*(whale?.056:.074)
    o.position.set(p.x+i*6,p.y+i*1.8+.25*S(t+i),p.z-i*8)
    // Turn aside in the horizontal plane well before a flank grazes the viewport.
    if(calf){
     const run=p.done?Math.min(24,g.time-(g.freedAt??-24)):0
     o.position.x+=run*2.2;o.position.z-=run*.85
     o.rotation.set(.08*S(t),.38,.12*S(1.14*t),'YXZ')
     return
    }
    if(whale){
     const dx=o.position.x-g.x,dz=o.position.z-g.z,r=Math.hypot(dx,dz)||.001
     const clearance=10.6*o.scale.x+2.1
     if(r<clearance){
      const gain=(clearance-r)/r
      o.position.x+=dx*gain;o.position.z+=dz*gain
     }
    }
    o.rotation.set(whale?.02:.19,Math.atan2(6*S(a),18*C(a))+(whale?0:.37),whale?.08*C(a*2+i):-.14+.09*S(a*2+i),'YXZ')
   })
  }
 }
 // In The Watch the photographed animal already follows the saved pursuit.
 if(g.id!==6&&g.hunter){
  const o=add(g.id===0?'ray':'squid',true,g.id===0?1.58:1.08)
  o.userData.stalker=true
  update.push(t=>{
   let m=g.hunter
   o.position.set(m.x,m.y+.21*S(t*1.7),m.z)
   o.rotation.set(.03,m.angle-Math.PI/2,.12*S(t*1.9),'YXZ')
  })
 }
 if(g.id===15){
  // The outrunners of the sediment front spill over the cockpit side windows.
  const R=rng(1021),grit=[]
  for(let i=0;i<920;i++){
   let size=.018+.22*R()**5
   grit.push([(R()-.5)*370,R()*26,-R()*38,size*1.9,size,size,R()*6,new T.Color(i%2?0x996649:0x58453a)])
  }
  const cloud=scatter(scene,new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({roughness:1,normalMap:maps.crags}),grit)
  update.push(t=>{
   cloud.visible=g.front!=null
   cloud.position.set(3*S(t),1.8*S(3*t),g.front||0)
  })
 }
 if(g.id===16)visit('snail',0,h0-2,z0-16,.88)
 if(g.id===11)visit('angler',0,h0-1,z0-16,.97)
 if(g.id===8)visit('squid',1,h0-1,z0-27,1.04,2.6)
 update.push((t,cam)=>{
  animals.forEach((o,i)=>{o.visible=o.position.distanceToSquared(cam.position)<90**2
   if(o.visible)o.userData.tick?.(t+i*3.1)})
 })
 return animals
}
export function world(g,low,maps){
 let scene=new T.Scene(),update=[]
 let ambient=new T.HemisphereLight(0x85d6ff,0x293b49,[1.12,.94,.46,.56,.41,.37][g.zone])
 let sun=new T.DirectionalLight(0xb6f5ff,[2.35,1.54,.85,.69,.72,.56][g.zone])
 sun.position.set(-30,58,-27)
 let rim=new T.DirectionalLight(0x4395c4,g.zone===0?1.1:.56);rim.position.set(3,1,-5)
 let lamp=new T.SpotLight(0xfff4dc,420,56,.58,.73,1.04)
 scene.add(ambient,sun,rim,lamp,lamp.target)
 if(g.id===6&&!g.rescue){
  const lamp=new T.PointLight(0x69edff,0,22,1.52)
  scene.add(lamp)
  update.push(()=>{
   const b=g.bait
   const lit=g.target===9&&b?.loop&&(b.taken||g.time-b.t<30)
   if(!lit){lamp.intensity=0;return}
   lamp.position.set(b.x,b.y+2.7,b.z+1.4)
   lamp.intensity=b.taken?Math.max(0,1-(g.time-b.caughtAt)/9)*(31+17*C(g.time*3.2)):6+5*C(6*g.time)
  })
 }
 const dir=V()
 update.push((t,cam)=>{
  if(g.drop){
   let k=blend(g.z),a=[1.12,.94,.46,.56,.41,.37],b=[2.35,1.54,.85,.69,.72,.56]
   ambient.intensity=a[g.zone]*(1-k)+a[g.zone+1]*k
   sun.intensity=b[g.zone]*(1-k)+b[g.zone+1]*k
  }
  cam.getWorldDirection(dir);lamp.position.copy(cam.position).addScaledVector(dir,-3.6);lamp.position.x-=1.06*dir.z;lamp.position.z+=1.06*dir.x;lamp.position.y+=.91
  lamp.target.position.copy(cam.position).addScaledVector(dir,8)
  if(g.id===4){
   let k=clamp((56-Math.abs(g.z))/17,0,1)*clamp((14-Math.abs(g.x))/9,0,1)
   ambient.intensity=.94-.66*k;sun.intensity=1.54-1.28*k
  }
  lamp.intensity=g.light?(g.zone===0?14:g.id===3||g.id===6?98:g.zone===3?38:52):0
 })
 seabed(scene,g,low,maps,update);glider(scene,g,maps,update);marker(scene,g,low,maps,update);deep(scene,g,low,maps,update);sampler(scene,g,maps,update);provinces(scene,g,low,maps,update);casts(scene,g,low,maps,update);fall(scene,g,maps)
 if((g.zone<2&&g.id!==4)||g.id===6)shoal(scene,g,low,update)
 let boat=hardware.boat(low);scene.add(boat);boat.visible=false
 net(scene,g,low,update)
 shoals(scene,g,low,update)
 let animals=pelagic(scene,g,low,update,maps)
 if(g.id===4){
  const mesh=new T.MeshStandardMaterial({color:0x994428,normalMap:maps.crags,roughness:.84})
  for(let j=0;j<9;j++){
   const frame=new T.Mesh(new T.BoxGeometry(13,.43,.65),mesh)
   frame.position.set(0,7.65+j*.41,14);frame.rotation.z=.018;scene.add(frame)
  }
  for(let i=-6;i<=6;i++){
   const mark=new T.Mesh(new T.BoxGeometry(.23,.52,.7),new T.MeshBasicMaterial({color:i%2?0xff9942:0xefdeb3}))
   mark.position.set(i,7.58,14);mark.rotation.z=-.38;scene.add(mark)
  }
  equipment(scene,g,low,maps,update)
  const hull=wreck(scene,g,low,maps,update)
  for(const [idx,angle,heel,scale,section] of [[7,-.9,-.44,.68,0],[8,1.8,.28,.52,1],[11,2.41,1.73,.95,2]]){
   const p=g.points[idx],h=hull.clone()
   h.children[section].visible=false
   h.scale.set(scale,.88*scale,scale*(.85+section*.16))
   h.rotation.set(.14,angle,heel,'YXZ')
   h.position.set(p.x+11,g.floor(p.x+11,p.z)-1,p.z-9);scene.add(h)
   update.push((t,c)=>h.visible=h.position.distanceToSquared(c.position)<110**2)
  }
 }
 habitat(scene,g,low,maps,update,animals)
 snow(scene,g,low,update)
 for(let p of g.points){
  if(p.free||g.id===4&&p.index===2&&!g.rescue)continue
  let big=p.model==='station'
  let o=big?hardware.station(g.id+1,low):hardware.probe(p.model,p.model==='obs'?[1,2,0,3][p.index]:g.id+1,low)
  scene.add(o);o.position.set(p.x,g.floor(p.x,p.z),p.z)
  if(g.id===4&&p.index===2)o.position.y=0
  if(big)o.rotation.y=Math.atan2(-p.x,-p.z)
  update.push((t,cam)=>{
   o.visible=o.position.distanceToSquared(cam.position)<120**2
   if(o.visible)o.userData.tick?.(t,g.points[p.index].done)
  })
 }
 if(!low){
  const isDay=g.zone<2
  let key=isDay?sun:lamp
  key.castShadow=true
  key.shadow.mapSize.set(896,896)
  key.shadow.normalBias=.036;key.shadow.bias=-.00045
  key.shadow.radius=1.8
  {
   key.shadow.autoUpdate=false
   let last=-1
   update.push(t=>{if(t-last>(isDay?.085:.046)||last>t){key.shadow.needsUpdate=true;last=t}})
  }
  if(isDay){
   Object.assign(key.shadow.camera,{left:-31,right:31,bottom:-31,top:31,near:1,far:160})
   key.shadow.camera.updateProjectionMatrix()
   scene.add(sun.target)
   update.push((t,cam)=>{
    sun.target.position.copy(cam.position)
    sun.position.copy(cam.position).add(V(-30,58,-27))
   })
  }
  scene.traverse(m=>{
   if(!m.isMesh||!m.material?.isMeshStandardMaterial||m.material.transparent)return
   m.receiveShadow=true
   m.castShadow=!['Colonies','concretions','Bilge deposits','Umbilicals','Pilot lights'].includes(m.name)&&(m.geometry.attributes.position.count<80000||m.material.name==='ore')
  })
 }
 return {scene,animals,boat,update(t,cam){for(let fn of update)fn(t,cam)},dispose(){
  const disposed=new Set(Object.values(maps))
  function drop(a){if(a&&!disposed.has(a)){disposed.add(a);a.dispose?.()}}
  scene.traverse(o=>{if(o.shadow)drop(o.shadow);if(o.isInstancedMesh)drop(o);drop(o.geometry);drop(o.skeleton)
   if(o.material)for(let m of [].concat(o.material)){drop(m.map);drop(m.normalMap);drop(m.bumpMap);drop(m)}
  })
  scene.clear()
 }}
}
