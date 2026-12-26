import {rigid} from './batch.mjs'
import * as T from './vendor/three.webgpu.js'
import {cable} from './physics-m26.mjs'
let steel,red,white,dark,glass,lamp
const V=(...a)=>new T.Vector3(...a)
function add(p,g,m,x=0,y=0,z=0){
 let obj=new T.Mesh(g,m)
 obj.position.set(x,y,z);p.add(obj);return obj
}
function box(p,m,x,y,z,w,h,d){return add(p,new T.BoxGeometry(w,h,d),m,x,y,z)}
function bar(p,m,r,points){return add(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(q=>V(...q))),Math.max(points.length*3,4),r,6),m)}
function pod(p,m,y0,y1,w0,w1){
 const edges=[],faces=[],n=24
 for(let [y,w] of [[y0,w0],[y1,w1]]){
  for(let j=0;j<n;j++){
   let a=Math.PI*j/12,x=Math.cos(a),z=Math.sin(a)
   edges.push(1.84*w*Math.sign(x)*Math.pow(Math.abs(x),.56),y,1.28*w*Math.sign(z)*Math.pow(Math.abs(z),.56))
  }
 }
 for(let j=0;j<n;j++){
  let k=(j+1)%n
  faces.push(j,j+n,k,k,j+n,k+n)
  if(j>0&&j<n-1)faces.push(0,j,k,n,k+n,j+n)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(edges,3));geo.setIndex(faces);geo.computeVertexNormals();add(p,geo,m)
}
function cabin(){
 let p=new T.Group()
 pod(p,dark,-5.1,-4.94,.83,.94)
 pod(p,red,-4.94,-4.12,.94,1)
 pod(p,white,-4.12,-4.02,1,1.006)
 pod(p,glass,-4.02,-2.59,1,.92)
 pod(p,red,-2.59,-2.39,.93,.98)
 pod(p,white,-2.39,-2.24,.98,.88)
 for(let s of [-1,1]){
  for(let i of [-1.24,-.48,.48,1.24]){
   let z=s*(Math.abs(i)>1?1.155:1.267)
   bar(p,dark,.043,[[i,-4.02,z],[i*.97,-3.26,z*.96],[i*.91,-2.56,z*.92]])
  }
  bar(p,dark,.046,[[s*1.84,-4.07,0],[s*1.78,-3.2,0],[s*1.69,-2.55,0]])
  box(p,lamp,s*1.35,-4.55,1.127,.22,.085,.046)
  box(p,steel,s*.86,-2.197,0,.1,.176,1.88)
  box(p,white,s*.153,-4.54,1.26,.4,.07,.08).rotation.z=-s*.67
  bar(p,steel,.073,[[s*.79,-2.24,0],[s*.56,-1.92,.39],[0,-1.44,.41]])
 }
 bar(p,steel,.099,[[0,-1.55,.41],[0,-.49,.42],[0,-.14,0]])
 box(p,dark,0,-.07,0,1.67,.18,.33)
 for(let x of [-.56,.56])add(p,new T.CylinderGeometry(.184,.184,.23,14),steel,x,.1).rotation.x=1.57
 rigid(p);return p
}
export function lift(group,m){
 let path=cable(m,0)
 if(!path)return
 const material=(color,roughness=.8)=>new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide})
 steel=material(0x4b555e);red=material(0xc0200e);white=material(0xe4e7e5)
 dark=material(0x1b2831);glass=material(0x204963,.18);lamp=new T.MeshBasicMaterial({color:0xffdd96})
 let {cx,d,base}=path,station=new T.Group();group.add(station);station.position.set(cx,base,-d)
 for(let s of [-1,1]){
  let x=s*58,top=5.25,floor=m.ground(cx+x,d)-16
  add(station,new T.CylinderGeometry(.49,1.07,top+base-floor,12),steel,x,(top+floor-base)*.5,0)
  box(station,dark,x,top,0,1.12,.59,10.1)
  for(let a of [-1,1]){
   bar(station,steel,.19,[[x,top-5.37,0],[x,top-3.08,1.83*a],[x,top,a*4]])
   box(station,steel,x,top-.42,a*3.5,5.5,.29,.5)
   for(let i=-2;i<=2;i++)add(station,new T.CylinderGeometry(.35,.35,.32,12),dark,x+i,top-.71,a*3.5).rotation.x=1.571
  }
  box(station,red,x,top+.32,0,1.43,.25,1.43)
  let curve=[]
  for(let i=-4;i<=4;i++){let dx=i*14.5;curve.push([dx,.00114*dx*dx,s*3.5])}
  for(let a of [-1,1])curve[a===-1?'unshift':'push']([a*260,55,s*3.5])
  bar(station,dark,.062,curve)
 }
 rigid(station)
 let cars=[]
 for(let i=0;i<4;i++){let c=cabin();station.add(c);cars.push(c)}
 group.userData.travel=(t,distance)=>{
  station.visible=Math.abs(distance-d)<940; if(!station.visible)return
  for(let [j,c] of cars.entries()){
   let a=cable(m,t,j)
   c.position.set(a.x-cx,a.y-base,a.z)
   c.rotation.z=.027*Math.sin(t*1.7+j);c.rotation.x=.018*Math.cos(t+j)
  }
 }
}
