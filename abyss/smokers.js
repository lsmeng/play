import * as T from './vendor/three.webgpu.js'
import {attribute,positionLocal,instanceIndex,float,uniform,sin,vec3,texture,uv} from './vendor/three.tsl.js'
import {rng} from './sim.mjs'

const {sin:S,cos:C,PI}=Math, tau=2*PI
const color=c=>new T.Color(c)
// Local dimensions are those of the first edifice. The same two mouths
// locate the throats in the mesh and the sources in the water pass.
const flank=[-1.79,8.57,.57]
export function mouth(v,side,out){
 const s=v.r/3
 return out.set(v.x+(side?flank[0]*s:0),v.y+(side?flank[1]/11:1)*v.h,
                v.z+(side?flank[2]*s:0),(side?.55:1)*(.54+.46*s))
}

// Indexed rings. With the same winding, turning back down into the bore
// gives inward normals and leaves a real, dark recess at each outlet.
function surface(){
 const pos=[],col=[],tex=[],idx=[]
 function ring(n,prev,point){
  const start=pos.length/3
  for(let i=0;i<=n;i++){
   const [x,y,z,c,u,v]=point(tau*(i%n)/n,i/n)
   pos.push(x,y,z);col.push(c.r,c.g,c.b);tex.push(u,v)
   if(i&&prev!==null){
    const a=prev+i-1,b=start+i-1
    idx.push(a,b,a+1,a+1,b,b+1)
   }
  }
  return start
 }
 function build(){
  const geo=new T.BufferGeometry()
  for(const [key,data,size] of [['position',pos,3],['color',col,3],['uv',tex,2]])
   geo.setAttribute(key,new T.Float32BufferAttribute(data,size))
  geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere()
  return geo
 }
 return {ring,build}
}

function sulphides(seed,detail){
 const R=rng(seed),mesh=surface(),anchors=[]
 const slate=color(0x514e4c),pyrite=color(0x977955),anhydrite=color(0xdcd7c7),iron=color(0x9e5836)
 function spire(x,z,b,top,r,lean,n,rows,root=null){
  let prev=null
  const phase=R()*tau,dx=root?x-root.x:lean*C(phase),dz=root?z-root.z:lean*S(phase),h=top-b
  const rim=.24+R()*.2
  // Sample the actual outer rings for attachment points. Even when the
  // shaft leans, growths intersect the surface rather than hovering beside it.
  const rings=[]
  anchors.push((a,f)=>{
   const row=rings[Math.floor(f*(rings.length-1))]
   const i=Math.round(a/tau*n)%n
   return row[i]
  })
  function band(t,w,shade,lining=0){
   const row=[];rings.push(row)
   const bend=(1-t)*(1+.13*S(t*13+phase)),cx=x-dx*bend,cz=z-dz*bend
   prev=mesh.ring(n,prev,(a,u)=>{
    const flute=.094*C(5*a+phase+t*.7)+.085*S(11*a+t*1.3)+.052*S(19*a+phase-t*2)
    const crust=S(a*13+phase+t*19)*C(a*7-t*33)+.46*C(23*a+t*65)
    const seam=S(a*4+t*28+phase)+.63*S(a*9-t*11)
    const rad=r*w*(1+flute+crust*.04+.018*seam)
    const dy=r*(t**4*(.24*S(a*2+phase)+.14*C(a*7-phase))+.105*S(3*a+phase+t*6)+.045*crust+.042*C(a*10+t*9))
    const vein=S(a*6+phase+t*3)+.37*crust+.6*C(a*8+t*1.1)-t**5
    const tint=slate.clone().lerp(iron,Math.max(0,vein*.41))
      .lerp(pyrite,Math.max(0,seam-.88)*.74)
      .lerp(anhydrite,Math.min(1,Math.max(0,-vein-1.08)+lining))
      .multiplyScalar(shade*(.89+flute+.16*crust+.09*seam))
    row.push({x:cx+rad*.96*C(a),y:b+t*h+dy,z:cz+rad*.96*S(a)})
    return [cx+rad*C(a),b+t*h+dy,cz+rad*S(a),tint,u*r*2.7,(t*h+dy)*.57]
   })
  }
  for(let j=0;j<rows;j++){
   const t=j/rows,lobe=.066*C(t*22+phase)+.036*S(t*52)+.094*(1-t)*S(t*11+phase)
   const w=rim+(1-rim)*(1-t)**3.3+lobe*(1-.45*t)+.23*(1-t)**9
   band(t,w,(j===0?.33:.92)+lobe*1.68)
   // Undercut collars of precipitate, broken up by the vertical fluting.
   if(j>1&&j%9===5){
    band(t+.15/rows,w*1.098,.57)
    band(t+.51/rows,w*1.28,1.26,.16)
   }
  }
  band(.977,rim*1.05,1.22,.34);band(1,rim*1.12,1.25,.95)
  band(.997,rim*.61,.46,.05);band(.972,rim*.51,.09);band(.91,.001,.015)
 }
 const n=detail?50:19
 spire(0,0,-1.45,11,1.34,.71,n,detail?38:16)
 spire(flank[0],flank[2],-1.25,flank[1],.92,.26,n-4,detail?29:13)
 spire(1.75,-.76,-1.7,5.1+R()*3,.74,.33,n-4,detail?26:12)
 spire(.86,1.41,-1.45,3.75+R(),.62,.23,n-4,detail?21:10)
 spire(-.51,-1.64,-1.38,5+R()*3,.56,.22,n-4,detail?20:10)
 for(let i=0;i<8;i++){
  const a=i*2.4,branch=i<6
  const base=branch?anchors[0](a,.2+R()*.48):null
  const b=base?base.y:-1.34,d=branch?1.25-b*.073:1.68
  spire(d*C(a),d*S(a),b,b+1.01+R()*3.75,branch?.19+R()*.16:.4+R()*.23,.35,detail?12:7,detail?10:5,base)
 }
 // Intergrown sulphide nodules, shelves and fractured angular talus.
 for(let j=0;j<(detail?380:48);j++){
  const a=j*2.4,u=R(),s=.045+R()**2*.16
  let x,y,z,w,h
  if(j%3===0){
   const d=1.3+R()*1.77
   x=C(a)*d;z=S(a)*d;y=-.29+R()*.57;w=.24+s;h=.29+R()**2*.83
  }else{
   const anchor=anchors[j%5](a,.16+.74*u)
   x=anchor.x;z=anchor.z;y=anchor.y;w=s*(1-.51*u);h=w*(.18+R()**2*1.71)
  }
  const c=slate.clone().lerp(j%9===1?anhydrite:j%4?iron:pyrite,R()*.86)
  let prev=null
  for(const [dy,r,l] of [[-1,.31,.21],[-.45,.86,.46],[0,1,.74],[.52,.84,.96],[.84,.67,1.11],[1,.13,1.24]]){
   prev=mesh.ring(detail?10:6,prev,(f,u)=>{
    const radius=r*w*(1+.24*S(f*3+j+dy)+.18*C(f*2+a))
    return [x+radius*C(f)+dy*w*.27,y+dy*h+w*.21*C(f+a),z+radius*S(f),c.clone().multiplyScalar(l+.11*S(f+j)),u*w*2,dy*h]
   })
  }
 }
 return mesh.build()
}

// A colony grows outward from a common holdfast. The UV's second channel
// weights the flexible branchial filaments separately from the rigid tube.
function colony(low){
 const mesh=surface(),R=rng(672)
 for(let j=0;j<(low?10:26);j++){
  const a=j*2.4,d=R()**.6,x=C(a)*d,z=S(a)*d
  const h=(.59+R()*1.19)*(1-.49*d),w=.027+R()*.038
  const bow=R()*.57-.28,tilt=R()*.52-.26,frost=.52+.41*R()
  let prev=null
  const sections=low?7:18
  for(let i=-2;i<=sections;i++){
   const t=i/sections,r=1.14-.25*t+.06*C(t*28)+.05*S(t*57+j),y=t*h
   let c=color(0x785035).lerp(color(0xebe6c9),Math.min(1,Math.max(0,t*1.4))).multiplyScalar(frost*(i%3===0?.81:1))
   prev=mesh.ring(low?6:10,prev,(f,u)=>[x*(.33+.44*t*t)+bow*S(t*PI)+w*r*C(f),y,z*(.31+.46*t)+tilt*S(t*PI)+w*r*S(f),c,u,0])
  }
  for(let [rad,c] of [[1.11,0xb49276],[.8,0xe7d6a8],[.59,0x611016]]){
   prev=mesh.ring(low?6:10,prev,(f,u)=>[x*.77+w*rad*C(f),h+w*(1.1-rad),z*.77+w*rad*S(f),color(c),u,0])
  }
  for(let k=0;k<(low?5:10);k++){
   const b=k*2.4+j,L=w*(3.13+R()*3.7)
   let tip=null
   for(const [t,r,c] of [[0,.22,0x5c0918],[.32,.43,0xc70920],[.66,.45,0xfa241b],[.89,.23,0xff6443],[1,.012,0xfaa899]]){
    tip=mesh.ring(4,tip,(f,u)=>[x*(.77+t*.1)+w*(C(b)*t*1.56+r*C(f)+.36*S(t*4+b)),h+t*L,z*.77+w*(S(b)*t*1.56+r*S(f)),color(c).multiplyScalar(.73+.33*C(b)),u,t])
   }
  }
 }
 return mesh.build()
}

// Local +X points toward the rostrum. Use a single indexed mesh for the
// articulated abdomen, fan, paired eyes, limbs and two long antennae.
function shrimp(){
 const mesh=surface()
 function sweep(points,n){
  let prev=null
  for(const [x,y,z,w,h,c] of points){
   prev=mesh.ring(n,prev,(a,u)=>[x,y-h*C(a),z+w*S(a),color(c),u,x])
  }
 }
 const pearl=0xffeee0,ivory=0xfffcf3,rose=0xe88b61
 let body=[[-.57,-.18,0,.006,.01,pearl]]
 for(let j=0;j<5;j++){
  const t=j/5,x=-.46+.48*t,y=.054-.19*(1-t)**2,w=.047+t*.054
  body.push([x,y,0,w,w,ivory],[x+.028,y,0,w*.84,w*.82,0xc98b71])
 }
 body.push([.05,.04,0,.13,.139,rose],[.24,.046,0,.124,.151,pearl],[.38,.033,0,.09,.103,ivory],[.55,.12,0,.004,.005,pearl])
 sweep(body,7)
 for(const side of [-1,1]){
  sweep([[-.73,-.25,.21*side,.002,.002,ivory],[-.6,-.196,.125*side,.098,.021,pearl],[-.43,-.128,0,.02,.01,rose]],4)
  sweep([[.29,.096,.082*side,.008,.004,rose],[.34,.103,.103*side,.038,.038,0x1e1412],[.382,.102,.11*side,.004,.004,0x090807]],5)
  sweep([[.31,.052,.08*side,.013,.015,rose],[.66,.21,.2*side,.008,.009,pearl],[1.01,.16,.39*side,.002,.002,ivory]],3)
  for(let j=0;j<5;j++){
   const x=.29-.086*j
   sweep([[x-.16,-.27,.26*side,.003,.003,ivory],[x-.06,-.113,.19*side,.014,.016,rose],[x,0,.055*side,.017,.027,pearl]],3)
  }
 }
 return mesh.build()
}

export function smokers(root,g,low,maps,update){
 const hot=g.zone===3,random=rng(2089+g.id),sites=[]
 const coarse=sulphides(405,false),fine=low?[coarse]:[sulphides(405,true),sulphides(716,true)]
 const ore=new T.MeshStandardNodeMaterial({vertexColors:true,normalMap:maps.coast_nor_gl})
 ore.name="ore";ore.normalScale.set(1.31,1.31)
 const grain=texture(maps.basalt,uv())
 ore.colorNode=grain.rgb.mul(2.15).add(.32)
 ore.roughnessNode=grain.r.mul(-.49).add(.91)
 ore.metalnessNode=grain.g.mul(.24).add(.07)
 const time=uniform(0),tubes=hot&&colony(low),prawn=hot&&shrimp()
 const living=new T.MeshStandardNodeMaterial({vertexColors:true,roughness:.58,side:T.DoubleSide})
 const wave=sin(time.mul(2).add(positionLocal.y.mul(3)).add(float(instanceIndex)))
 living.positionNode=positionLocal.add(vec3(wave.mul(attribute('uv','vec2').y).mul(.043),0,0))
 const shell=new T.MeshStandardNodeMaterial({vertexColors:true,roughness:.33,side:T.DoubleSide})
 shell.positionNode=positionLocal.add(vec3(0,0,sin(time.mul(12).add(float(instanceIndex))).mul(attribute('uv','vec2').y.min(0)).mul(.12)))
 const pose=new T.Object3D()
 for(const [i,v] of g.vents.entries()){
  const group=new T.Group(),tower=new T.Mesh(fine[i%fine.length],ore)
  group.position.set(v.x,v.y,v.z);root.add(group);group.add(tower)
  tower.scale.set(v.r/3,v.h/11,v.r/3)
  const site={group,tower}
  if(!low){
   site.far=new T.Mesh(coarse,ore)
   site.far.scale.copy(tower.scale)
   group.add(site.far)
  }
  sites.push(site)
  if(!hot)continue
  const beds=site.beds=new T.InstancedMesh(tubes,living,low?11:23)
  group.add(beds)
  for(let j=0;j<beds.count;j++){
   const a=j%3*2.24+random()*1.28,d=v.r*(.76+random()**2*1.24)
   const x=C(a)*d,z=S(a)*d,s=.48+random()**2*1.07
   pose.position.set(x,g.floor(v.x+x,v.z+z)-.08-v.y,z)
   pose.rotation.set(.14*S(a),random()*tau,.21*C(a));pose.scale.set(s,s*(.87+random()*.46),s)
   pose.updateMatrix();beds.setMatrixAt(j,pose.matrix)
  }
  const swarm=site.swarm=new T.InstancedMesh(prawn,shell,low?24:58)
  swarm.instanceMatrix.setUsage(T.DynamicDrawUsage)
  swarm.boundingSphere=new T.Sphere(new T.Vector3(0,v.h*.4,0),v.r+v.h*.58+2)
  group.add(swarm)
  site.school=Array.from({length:swarm.count},(_,k)=>{
   const a=[2.17,.92,-1.25][k%3]+(random()-.5)*1.23
   const d=v.r*(.95+random()*.49),y=v.h*(.12+.5*random()**1.64)
   return {a,d,y:Math.max(y,g.floor(v.x+C(a)*d,v.z+S(a)*d)-v.y+.55),
    phase:random()*tau,s:.14+random()*.16,speed:.58+random()*.67}
  })
 }
 update.push((t,cam)=>{
  time.value=t
  for(const {group,tower,far,beds,swarm,school} of sites){
   const dx=group.position.x-cam.position.x,dz=group.position.z-cam.position.z
   const dy=group.position.y+4.4*tower.scale.y-cam.position.y
   const dist=dx*dx+dy*dy+dz*dz
   group.visible=dist<78*78
   if(!group.visible)continue
   if(far){
    tower.visible=dist<36*36
    far.visible=!tower.visible
   }
   if(!hot)continue
   // Tiny moving appendages make poor shadow casters in the work light.
   beds.castShadow=swarm.castShadow=false
   beds.visible=dist<33*33
   beds.count=low?10:dist<21*21?18:8
   swarm.visible=dist<26*26
   if(!swarm.visible)continue
   for(let j=0;j<school.length;j++){
    const fish=school[j],phase=fish.phase+t*fish.speed
    const a=fish.a+.21*S(phase),d=fish.d+.18*C(phase*1.6)
    const flick=Math.max(0,S(phase*2.7))**8
    pose.position.set(d*C(a),fish.y+.29*S(phase*1.34)+.14*flick,d*S(a))
    pose.rotation.set(0,-a-PI*.5+1.48*(1-C(phase)),.35*C(phase*1.34)+.36*flick,'YXZ')
    pose.scale.setScalar(fish.s);pose.updateMatrix();swarm.setMatrixAt(j,pose.matrix)
   }
   swarm.instanceMatrix.needsUpdate=true
  }
 })
}

// Periodic, filtered 3-D noise. One lookup provides three independent
// displacement fields plus a finer grain, without per-frame texture uploads.
export function flowMap(){
 const n=48,data=new Uint8Array(n*n*n*4),R=rng(475)
 for(let c=0;c<4;c++){
  const m=c===3?16:7,field=Float32Array.from({length:m**3},R)
  const get=(x,y,z)=>field[(z%m*m+y%m)*m+x%m]
  const lerp=(a,b,t)=>a+(b-a)*t*t*(3-2*t)
  let i=c
  for(let k=0;k<n;k++)for(let j=0;j<n;j++)for(let l=0;l<n;l++){
   const x=l*m/n,y=j*m/n,z=k*m/n,X=x|0,Y=y|0,Z=z|0
   const slice=h=>lerp(lerp(get(X,Y,h),get(X+1,Y,h),x-X),
                     lerp(get(X,Y+1,h),get(X+1,Y+1,h),x-X),y-Y)
   data[i]=255*lerp(slice(Z),slice(Z+1),z-Z);i+=4
  }
 }
 const map=new T.Data3DTexture(data,n,n,n)
 map.wrapS=map.wrapT=map.wrapR=T.RepeatWrapping
 map.magFilter=map.minFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}
