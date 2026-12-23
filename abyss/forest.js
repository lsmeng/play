// Relative motion comes from crossing a world-space field, independent of yaw.
import * as T from './vendor/three.webgpu.js'
import {rng} from './sim.mjs'
const {sin,cos,PI}=Math
export function driftLife(scene,g,low,update,body,skin){
 if(g.id!==3&&g.id!==6)return
 const twilight=g.id===3
 const rand=rng(twilight?3183:6701)
 const dummy=new T.Object3D(),r=twilight?27:22
 // Every colony sits on its own patch of rock. Repeat well beyond the visible radius.
 const patches=[]
 for(let j=-3;j<=3;j++)for(let k=-3;k<=3;k++){
  const x=(j+rand()*.8)*r,z=(k+rand()*.8)*r
  patches.push({x,z,phase:rand()*2*PI,scale:.6+rand()*.78})
 }
 const geo=new T.BufferGeometry(),p=[],rgb=[],idx=[]
 const coral=new T.Color(0xa63327),base=new T.Color(0x4f1629),tip=new T.Color(0xef9850)
 // A curved rachis with alternating paired zooids. Separate luminous and shaded surfaces.
 const curve=u=>new T.Vector3(1.18*sin(3.6*u)*u,14*u,.69*u*cos(4.8*u))
 function stem(at,width,color,count,sides){
  let last=null
  for(let i=0;i<=count;i++){
   const u=i/count,a=at(u),next=at(Math.min(1,u+.01)),before=at(Math.max(0,u-.01))
   const dir=next.sub(before).normalize()
   const v=new T.Vector3(0,0,1).cross(dir).normalize()
   const b=v.clone().cross(dir),rad=width(u)
   let n=p.length/3
   for(let j=0;j<sides;j++){
    const q=2*PI*j/sides,t=a.clone().addScaledVector(v,rad*cos(q)).addScaledVector(b,rad*sin(q))
    p.push(t.x,t.y,t.z);rgb.push(...color(u))
    if(last!=null){
     const w=(j+1)%sides
     idx.push(last+j,n+j,n+w,last+j,n+w,last+w)
    }
   }
   last=n
  }
 }
 let forest,light,school
 const bulbs=[]
 if(!twilight){
  stem(curve,u=>.043+.22*(1-u),u=>base.clone().lerp(coral,u),23,7)
  const layers=low?15:25
  for(let i=0;i<layers;i++){
   const u=.19+.8*(i+.26*rand())/layers
   for(let side of [-1,1]){
    let root=curve(u),phase=1.5*sin(u*4)+rand()*.29,l=(1.44+rand()*.48)*sin((u-.13)*PI)**.77
    const at=v=>root.clone().add(new T.Vector3(side*v*l*cos(phase),l*(v*.38+v*v*.51),v*l*sin(phase)*side))
    stem(at,v=>.117*(1-v*.81),v=>base.clone().lerp(tip,v*v*.62),low?3:5,5)
    // Fine pinnules splay out from both sides of each branch.
    const n=low?4:9
    for(let k=0;k<n;k++){
     const w=(k+1)/n,origin=at(w),curve=rand()*.19+.18
     const red=coral.clone().lerp(tip,.33*rand())
     const polyp=v=>origin.clone().add(new T.Vector3(side*.12*v,v*curve,(k%2?1:-1)*v*.15))
     stem(polyp,v=>.031*(1-.87*v),v=>red.clone().lerp(tip,v*.76),1,3)
    }
    if(i%3===0)bulbs.push(at(1))
   }
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(idx);geo.computeVertexNormals()
  forest=new T.InstancedMesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,emissive:0x401124,roughness:.47}),patches.length*2)
  light=new T.InstancedMesh(new T.SphereGeometry(1,7,5),new T.MeshBasicMaterial({color:0xff9163}),patches.length*bulbs.length*2)
  scene.add(forest,light)
 }
 const shoalSize=low?15:33
 const shoal=Array.from({length:shoalSize},()=>[(rand()-.5)*9,(rand()-.5)*3,(rand()-.5)*4,.24+rand()*.33])
 school=new T.InstancedMesh(body,skin,patches.length*shoalSize)
 scene.add(school)
 for(let o of [school,forest,light])if(o)o.frustumCulled=false
 const place=(o,x,y,z,s,a,pitch=0,tilt=0)=>{
  dummy.position.set(x,y,z);dummy.scale.setScalar(s)
  dummy.rotation.set(pitch,a,tilt,'YXZ');dummy.updateMatrix()
  o.setMatrixAt(o.count++,dummy.matrix)
 }
 const wrap=(x,cam)=>x+7*r*Math.round((cam-x)/(7*r))
 update.push((t,cam)=>{
  const eye=cam.position
  school.count=0
  if(forest)forest.count=light.count=0
  for(const patch of patches){
   const {phase:a,scale:s}=patch
   const x=wrap(patch.x,eye.x),z=wrap(patch.z,eye.z),distance=Math.hypot(x-eye.x,z-eye.z)
   if(distance>63)continue
   const h=g.floor(x,z),level=h+8+6*s
   const flash=g.bait?Math.max(0,1-Math.abs((g.time-g.bait.t)*22-Math.hypot(x-g.bait.x,z-g.bait.z))/13):0
   if(forest&&Math.abs(z-g.launchZ)>21&&g.points.every(p=>Math.hypot(x-p.x,z-p.z)>8)){
    for(let j=0;j<2;j++){
     const scale=s*(j?.58:1),X=x+j*2.5,Z=z+j*1.57,Y=g.floor(X,Z)-.25
     const yaw=a+j*1.87,sway=.065*sin(.54*t+a+j)
     const dx=X-eye.x,dz=Z-eye.z
     const d=Math.hypot(dx,dz),bend=Math.max(0,1-d/8)**2*.74/Math.max(.05,d)
     const roll=sway+(-dx*cos(yaw)+dz*sin(yaw))*bend
     const pitch=(dx*sin(yaw)+dz*cos(yaw))*bend
     place(forest,X,Y,Z,scale,yaw,pitch,roll)
     const matrix=dummy.matrix.clone()
     for(let u of bulbs){
      const v=u.clone().applyMatrix4(matrix)
      const shimmer=.62+.38*sin(4.5*t-v.y*2+a)+1.6*flash
      const near=Math.min(1,eye.distanceTo(v)*.42)
      place(light,v.x,v.y,v.z,(.036+.049*shimmer)*near*scale,yaw)
     }
    }
   }
   if(distance>47||!twilight&&s<.98)continue
   const u=t*.19+a,dir=u-PI*.5
   const jump=flash*4+(g.light?Math.max(0,1-distance/16)*6:0)
   const offset=twilight?3*sin(t*.31+a):0
   for(let [dx,dy,dz,size] of shoal){
    const X=x+8*sin(u)+dx*cos(dir)+dz*sin(dir)
    const Z=z-8*cos(u)-dx*sin(dir)+dz*cos(dir)
    const y=level+offset+dy+.53*sin(t*1.83+dx*.53)+jump
    const fade=Math.min(1,Math.hypot(X-eye.x,y-eye.y,Z-eye.z)*.37)
    place(school,X,y,Z,size*fade,-u+.1*sin(dy+t),0,.12*cos(t+dx)+.1*jump)
   }
  }
  for(let o of [school,forest,light])if(o)o.instanceMatrix.needsUpdate=true
 })
}
