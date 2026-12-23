import * as T from './vendor/three.webgpu.js'
import {scatter,sprite} from './reef.js'
import {rng} from './sim.mjs'
const V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x)
const {sin,cos}=Math
export function habitat(scene,g,low,maps,update,animals){
 const R=rng(324765),sphere=new T.SphereGeometry(1,12,8)
 // Chain of zooids. A continuous stem, rows of swimming bells and stinging tentilla.
 if(g.id===5||g.id===8){
  let colony=new T.Group(),bells=[],stems=[],cells=[],threads=[]
  const p=u=>V(39*u-19,3.1*sin(u*6.3)+2*u,6*cos(u*6.3)+3*sin(u*10))
  const curve=new T.CatmullRomCurve3(Array.from({length:130},(_,j)=>p(j/129)))
  colony.add(new T.Mesh(new T.TubeGeometry(curve,220,.049,9),new T.MeshStandardMaterial({color:0xffb075,emissive:0x82402a})))
  for(let j=0;j<255;j++){
   let u=j/255,a=p(u),f=(sin(u*3.14)**.47+.21)*(.76+.17*sin(u*57)+.22*R())
   for(let side of [-1,1]){
    let y=a.y+.087*f+side*.05,z=a.z+side*.11
    bells.push([a.x,y,z,.12*f,.246*f,.115*f,.04,C(j%7?0x82d0d9:0xfeb987),.45*cos(u*6.3),side*.49])
    cells.push([a.x,y-.097*f,z,.065*f,.138*f,.066*f,.1,C(j%6?0xeca073:0xffdf86),.45*cos(u*6.3),side*.45])
   }
   if(j%2)continue
   let l=(1.5+R()*5.3)*f
   let last=a
   for(let i=1;i<=14;i++){
    let t=i/14,b=a.clone().add(V(.45*sin(5*t+u*24)*t+t*t,-l*t,.65*t*sin(6*t+u*14)))
    let d=b.clone().sub(last),len=d.length(),m=b.clone().lerp(last,.5)
    threads.push([m.x,m.y,m.z,.009,len*.58,.009,0,C(0x86c9d9),Math.asin(d.x/len),Math.atan2(-d.z,-d.y)])
    if(i%3===1)stems.push([...b,.024,.064,.028,0,C(0xe3a469)])
    last=b
   }
  }
  scatter(colony,sphere,new T.MeshStandardMaterial({transparent:true,opacity:.54,roughness:.22,emissive:0x397678}),bells)
  scatter(colony,sphere,new T.MeshBasicMaterial(),cells)
  scatter(colony,new T.CylinderGeometry(1,1,2,5),new T.MeshStandardMaterial({emissive:0x245053}),threads)
  scatter(colony,sphere,new T.MeshBasicMaterial(),stems)
  scene.add(colony);animals.push(colony);colony.userData.kind='chain'
  let y=g.launchY,z=g.launchZ
  update.push(t=>{colony.position.set(6*sin(t*.052),y+3+.8*sin(t*.4),z-18);colony.rotation.set(.1*cos(t*.16),.36*sin(t*.08),-.15+.12*cos(t*.26))})
 }
 if(g.id===7){
  let site=g.points[0],shell=[],mat=[],bub=[]
  for(let i=0;i<1800;i++){
   let a=R()*6.28,r=1+R()*6,x=site.x+r*cos(a),z=site.z+r*sin(a),y=g.floor(x,z)
   if(i%6===0)mat.push([x,y-.09,z,.55,.16,.39,a,C(0xdfd2b0)])
   if(sin(x*2+z)>.3)shell.push([x,y+.045,z,.044,.071,.148,a,C(R()>.6?0x583724:0x181c29),.6,R()])
  }
  scatter(scene,sphere,new T.MeshStandardMaterial({roughness:.38}),shell)
  scatter(scene,sphere,new T.MeshStandardMaterial({map:maps.ooze}),mat)
  for(let i=0;i<470;i++)bub.push([0,0,0,1,1,1])
  let bubbles=scatter(scene,sphere,new T.MeshStandardMaterial({color:0x9affff,transparent:true,opacity:.32,emissive:0x12343f,roughness:.08}),bub),o=new T.Object3D()
  bubbles.frustumCulled=false
  update.push(t=>{
   for(let i=0;i<bub.length;i++){
    let h=(i*1.612+t*(.57+.14*sin(i)))%14,x=site.x+cos(i%5*6.51+1)*4+sin(h*3+i)*.15,z=site.z+3+sin(i%5)*1.4
    o.position.set(x+.05*h,g.floor(x,z)+h,z+.09*cos(i+h));o.scale.setScalar((.03+.025*sin(i*14))*(1-h/14));o.updateMatrix();bubbles.setMatrixAt(i,o.matrix)
   }
   bubbles.instanceMatrix.needsUpdate=true
  })
 }
 if(g.id===8||g.drop){
  const path=[0,1,3,4].map(i=>g.points[i])
  let lights=[]
  for(let i=1;i<path.length;i++){
   let a=path[i-1],b=path[i]
   for(let s of (g.id===8?[-1,1]:[1])){
    let vertices=[]
    for(let j=0;j<=350;j++){
     let x=a.x+(b.x-a.x)*j/350+s*.48,z=a.z+(b.z-a.z)*j/350
     let y=g.floor(x,z)+.32
     if(s===1&&j%23===0)lights.push([x,y+.3,z,.13,.36,.13,0,C(0xffac62)])
     if(s===-1&&i===2&&j>314&&j<324)continue
     vertices.push(V(x,y,z))
     if((s===-1&&i===2&&j===314)||j===350){
      const tube=new T.TubeGeometry(new T.CatmullRomCurve3(vertices),vertices.length,.109,8)
      scene.add(new T.Mesh(tube,new T.MeshStandardMaterial({color:s>0?0xffaf38:0x266ced,roughness:.65,map:maps.ooze})))
      vertices=[]
     }
    }
   }
  }
  scatter(scene,sphere,new T.MeshBasicMaterial({color:0xffedde}),lights)
 }
 if(g.id===15){
  let clouds=[]
  for(let i=0;i<470;i++){
   let r=5+R()*32
   clouds.push([R()*440-220,R()**2*24-5,R()*29,r,r*.77,1,0,C(R()<.5?0x815738:0x583728),R()*6])
  }
  let m=scatter(scene,new T.PlaneGeometry(),new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,map:sprite(true)}),clouds)
  update.push(t=>{m.visible=g.front!==null;m.position.set(sin(t*.4)*4,sin(t*2),g.front||0)})
 }
}
