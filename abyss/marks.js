import * as T from './vendor/three.webgpu.js'
import {scatter} from './reef.js'
import {rng} from './sim.mjs'
const C=c=>new T.Color(c),V=(...p)=>new T.Vector3(...p),{sin:S,cos:K}=Math
export function marker(scene,g,low,maps,update){
 const R=rng(g.id*306+17),id=g.id
 if(id===15){
  const chain=[],light=[]
  for(let j=1;j<4;j++){
   let a=g.points[[1,3,4,4][j-1]],b=g.points[[1,3,4,4][j]]
   if(a===b)break
   for(let k=1;k<13;k++)for(let side of [-1,1]){
    let u=k/13,x=a.x*(1-u)+b.x*u+side*9,z=a.z*(1-u)+b.z*u
    let t=g.floor(x,z),h=Math.max(6,a.y*(1-u)+b.y*u-t)
    chain.push([x,t+h/2,z,.07,h,.07,0,C(0x987352)])
    light.push([x,t+h,z,.23,.46,.23,0,C(side<0?0xff662d:0xa7ffef)])
   }
  }
  scatter(scene,new T.CylinderGeometry(1,1,1,7),new T.MeshStandardMaterial(),chain)
  let m=new T.MeshBasicMaterial();scatter(scene,new T.SphereGeometry(1,10,7),m,light)
  update.push(t=>m.color.setScalar(g.front!==null?3+2*S(6*t):.4))
 }
 const p=g.points.find(p=>p.kind==='orbit')
 if(!p)return
 const root=new T.Group();scene.add(root)
 const y=g.floor(p.x,p.z)
 root.position.set(p.x,y,p.z)
 update.push((t,c)=>root.visible=c.position.distanceToSquared(root.position)<76**2)
 const h=(x,z)=>g.floor(p.x+x,p.z+z)-y
 function swept(pts,r,mat){
  let geom=new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),low?13:29,r,low?7:10)
  root.add(new T.Mesh(geom,mat))
 }
 const rust=new T.MeshStandardMaterial({map:maps.coast_Diffuse,normalMap:maps.crags,color:0xb57738,roughness:.84})
 const enamel=new T.MeshStandardMaterial({normalMap:maps.sand,color:0xd8d2b2,roughness:.62})
 const cable=new T.MeshStandardMaterial({color:0x24282b,roughness:.7})
 if(id===4){
  let parts=[]
  for(let side of [-1,1]){
   let S=side
   swept([[S*.81,-1,0],[S*.78,6,0],[S*.68,12,.8],[S*.58-.64,16,1.6]],.204,rust)
   swept([[S*6,11,1],[S*5,9,1.8],[S*3,9.8,2],[.3,14.4,1.5]],.054,cable)
   swept([[S*6,11,1],[S*7,5,.5],[S*7.5,1,0],[S*8,h(S*8,2),2]],.072,cable)
   for(let j=0;j<5;j++)parts.push([S*1.13,13+j*.22,1.3,.045,.049,1.12,.8,C(0xdbd6c7)])
  }
  for(let j=0;j<26;j++)parts.push([0,j*.48,Math.max(0,(j*.48-6)*.115),1.6,.095,.13,0,C(j%4?0xa04c1d:0xe8ce75)])
  parts.push([0,11,1,12,.32,.28,0,C(0xcd7623)],[0,12,1.1,7,.16,.23,0,C(0x6a4123)])
  for(let i=-4;i<=4;i++)parts.push([i*.64,11.5,1,.026,1.42,.04,0,C(0xc1c4bc)])
  scatter(root,new T.BoxGeometry(),new T.MeshStandardMaterial({normalMap:maps.crags}),parts)
 }
 if(id===7){
  const mat=[],bub=[]
  for(let j=0;j<450;j++){
   let a=j*2.4,r=R()*5.6,x=r*K(a),z=r*S(a),d=.21+R()*.52
   mat.push([x,h(x,z),z,d,.2,d*.85,a,C(R()<.8?0xf4f5de:0x6b5232)])
   bub.push([0,0,0,1,1,1])
  }
  scatter(root,new T.SphereGeometry(1,9,6),enamel,mat)
  const bubbles=scatter(root,new T.SphereGeometry(1,9,6),new T.MeshStandardMaterial({color:0x8bdfed,emissive:0x225969,metalness:.46,transparent:true,opacity:.51}),bub)
  const b=new T.Object3D()
  bubbles.frustumCulled=false
  update.push(t=>{
   if(!root.visible)return
   for(let j=0;j<bub.length;j++){
    let k=(j*1.29+t*(1+.44*S(j)))%16,d=(j%3)*1.08
    b.position.set(d*K(j%3*2.4)+S(k+j)*.32+.07*k,k,d*S(j%3*2.4)+.5*S(j-k))
    b.scale.setScalar(.016+.036*(1+K(j*3)));b.updateMatrix();bubbles.setMatrixAt(j,b.matrix)
   }
   bubbles.instanceMatrix.needsUpdate=true
  })
 }
 if(id===12){
  const bone=new T.MeshStandardMaterial({color:0xdbbc83,roughness:.82,map:maps.ooze,normalMap:maps.crags})
  const bonebed=[]
  for(let j=0;j<28;j++){
   let x=j*.38-5,z=K(j*.18)*.64,d=.4-j*.009
   bonebed.push([x,h(x,z)+d,z,d*.58,d,d,0,C(0xffefdd)])
   if(j<14)for(let side of [-1,1]){
    let w=side*(1.75+S(j*.24)),u=h(x,z)
    swept([[x,u+.4,z],[x+.1,u+1.2,z+w*.46],[x+.46,u+1.4,z+w*.81],[x+.8,h(x+.8,z+w),z+w]],.106,bone)
   }
  }
  scatter(root,new T.SphereGeometry(1,12,9),bone,bonebed)
  for(let s of [-1,1])swept([[-4.7,.23,0],[-5.3,.58,s*1.8],[-7,.5,s],[-8,h(-8,0),0]],.28,bone)
 }
}
