import * as T from './vendor/three.webgpu.js'
import {flowMap,mouth} from './smokers.js'
import {Fn,If,Loop,uniformArray,texture3D,texture,uv,vec2,vec3,vec4,float,uniform,mix,smoothstep,clamp,max,min,abs,pow,exp,dot,fract,sin,length,normalize,screenCoordinate} from './vendor/three.tsl.js'
// Reconstruct the light path to the actual nearest opaque surface, in metres.
const near=.045,far=340
export const camera=()=>new T.PerspectiveCamera(60,1,near,far)
export const colors=[
 [0x075872,0x60f5f9, .035,1],[0x062854,0x289fea,.048,.22],[0x071632,0x2483a6,.055,0],
 [0x10262a,0x45a2a5,.064,0],[0x101732,0x5765c0,.042,0],[0x051525,0x295776,.055,0]]
export class Water{
 constructor(r,low,maps){
 this.r=r
 let RT=(depth=false)=>new T.RenderTarget(32,32,{type:T.HalfFloatType,depthBuffer:depth,...(depth?{depthTexture:new T.DepthTexture(32,32,T.UnsignedIntType)}:{})})
 let raw=this.raw=RT(true),lit=this.lit=RT(),small=this.small=RT(),soft=this.soft=RT()
 const q=n=>new T.QuadMesh(Object.assign(new T.NodeMaterial(),{fragmentNode:n,depthTest:false,depthWrite:false,lights:false,toneMapped:false}))
 let v=()=>uniform(new T.Vector3()),p=this.p={f:v(),up:v(),right:v(),eye:v(),pulseOrigin:v(),water:v(),light:v(),px:uniform(new T.Vector2()),aspect:uniform(1),density:uniform(.04),sun:uniform(1),lamp:uniform(1),t:uniform(0),front:uniform(2000),wave:uniform(-2),alarm:uniform(0),count:uniform(0,'int')}
 const sources=this.sources=Array.from({length:low?3:6},()=>new T.Vector4())
 const vents=uniformArray(sources,'vec4'),flow=flowMap()
 const field=coord=>texture3D(flow,coord).level(0)
 this.candidates=[]
 let u=uv(),c=u.sub(.5),ray=p.f.add(p.right.mul(c.x)).sub(p.up.mul(c.y)),dir=normalize(ray).toVar()
 const sample=(a,b=u)=>texture(a.texture,b).level(0).rgb
 const depth=(uv)=>float(near*far).div(float(far).sub(texture(raw.depthTexture,uv).r.mul(far-near)))
 let z=depth(u).toVar(),d=min(150,z.mul(length(ray))).toVar(),end=p.eye.add(dir.mul(d)).toVar()
 const noise=(x)=>texture(maps.ocean,x).level(0)
 // Forward scattering. The same moving wave field breaks up caustics and sunlight.
 const proj=x=>x.xz.add(x.y.mul(vec2(.46,.14)))
 const jitter=fract(dot(screenCoordinate.xy,vec2(.06711056,.00583715)).fract().mul(52.982))
 let sum=float(0),N=low?4:7
 for(let i=0;i<N;i++){
  const a=jitter.mul(.21).add(.4).add(i).div(N)
  const pt=proj(p.eye.add(dir.mul(a.mul(min(58,d))))).mul(.047)
  const src=noise(pt.add(p.t.mul(.005))).g
  sum=sum.add(pow(max(src.sub(.31),0),3).mul(3.8))
 }
 let scallop=noise(proj(p.eye.add(dir.mul(min(d,30)))).mul(.021).add(p.t.mul(.003))).b
 let shaft=sum.div(N).mul(scallop.mul(1.31).add(.07)).mul(p.sun).mul(float(1).sub(exp(d.mul(-.075))))
 let ca=noise(proj(end).mul(.092).add(p.t.mul(.013))).r.mul(noise(proj(end).mul(.079).sub(p.t.mul(.009))).g.add(.36))
 let up=clamp(dir.y.add(.16).mul(1.4),0,1),facing=max(dot(dir,vec3(-.414,.9,-.13)),0)
 let fogColor=p.water.mul(up.mul(.96).add(.34)).add(p.light.mul(pow(facing,6).mul(p.sun).mul(.72))).add(p.light.mul(shaft).mul(.45))
 let fog=exp(d.mul(p.density).negate().mul(vec3(1.45,1,.85)))
 let rgb=sample(raw).mul(vec3(1,1.04,1.05)).mul(ca.mul(.99).mul(noise(proj(end).mul(.025)).g).mul(exp(d.mul(-.012))).mul(p.sun).add(1))
 // Contact darkening in the near field. Ignore silhouette discontinuities.
 if(!low){
  let occ=float(0)
  for(let i=0;i<5;i++){
   let a=i*2.4,r=(i+1)*.006
   let gap=z.sub(depth(u.add(vec2(Math.cos(a)*r,Math.sin(a)*r).div(z.add(1)).mul(4))))
   occ=occ.add(smoothstep(.02,.35,gap).mul(float(1).sub(smoothstep(.55,1.8,gap))))
  }
  rgb=rgb.mul(float(1).sub(occ.mul(.064)))
 }
 let col=rgb.mul(fog).add(fogColor.mul(vec3(1).sub(fog)))
 // Twin work lights through marine snow, with attenuation beyond the near field.
 let xy=c.mul(vec2(p.aspect,1)),beams=float(0)
 for(let side of [-1,1]){
  let dist=length(xy.sub(vec2(float(side*.085).add(float(side*.63).div(d.add(.4))),.065)))
  beams=beams.add(pow(max(float(1).sub(dist.mul(1.84)),0),2))
 }
 col=col.add(vec3(.014,.039,.058).mul(beams).mul(p.lamp).mul(float(1).sub(exp(d.mul(-.082)))))
 // Trace across the actual surface from the ping site even when the camera moves.
 // A faint wake describes relief without pointing to a specific instrument.
 const crossed=p.wave.sub(length(end.sub(p.pulseOrigin)))
 const front=exp(abs(crossed).mul(-1.61))
 const tail=smoothstep(0,1,crossed).mul(float(1).sub(smoothstep(1,10,crossed)))
 const pulse=front.add(tail.mul(.19)).mul(smoothstep(0,2,p.wave)).mul(float(1).sub(smoothstep(38,102,d)))
 col=col.add(vec3(.12,.85,.73).mul(pulse))
 // Integrate each source in local metres, far to near. First intersect
 // the finite rising column, then tighten the interval about its tilted axis.
 const plume=Fn(()=>{
  const fogged=col.toVar()
  Loop(p.count,({i})=>{
   const src=vents.element(i).toVar()
   const eye=p.eye.sub(src.xyz).div(src.w).toVar()
   const dy=dir.y.abs().lessThan(.0001).select(float(.0001),dir.y)
   const a=float(-1.18).sub(eye.y).div(dy),b=float(14).sub(eye.y).div(dy)
   const lo=max(0,min(a,b)).toVar(),hi=min(d.div(src.w),max(a,b)).toVar()
   const axis=vec2(.21,0),base=eye.xz.sub(axis.mul(eye.y))
   const slope=dir.xz.sub(axis.mul(dir.y)),inv=float(1).div(max(.00001,dot(slope,slope)))
   const mid=clamp(dot(base,slope).negate().mul(inv),lo,max(hi,lo)).toVar()
   const offset=base.add(slope.mul(mid))
   const ymax=eye.y.add(max(dir.y.mul(lo),dir.y.mul(hi)))
   const bound=max(0,ymax).mul(.39).add(1.21)
   If(hi.greaterThan(lo).and(dot(offset,offset).lessThan(bound.mul(bound))),()=>{
    const span=bound.mul(inv.sqrt())
    const start=max(lo,mid.sub(span)).toVar()
    const finish=min(hi,mid.add(span)).toVar()
    const steps=low?9:17,ds=finish.sub(start).div(steps).toVar()
    const D=float(0).toVar(),L=float(0).toVar(),warp=vec2(0).toVar()
    const advect=p.t.mul(2.57).add(src.x.mul(.43)).toVar()
    Loop({start:0,end:steps,name:'j'},({j})=>{
     const q=eye.add(dir.mul(start.add(ds.mul(jitter.add(float(j)))))).toVar()
     const y=max(0,q.y).toVar(),rise=y.sub(advect)
     const drift=vec2(y.mul(y).mul(.016).add(sin(rise.mul(.88)).mul(y).mul(.047)),0)
     const r=y.mul(.274).add(.29).toVar()
     const radial=q.xz.sub(drift)
     // Faster core entrains slower water at the edge. Curl the fine field
     // through the coarse one so billows roll as they ascend.
     const adv=vec3(radial.x,rise.add(length(radial).mul(.69)),radial.y)
     const n=field(adv.mul(.13)).sub(.5).toVar()
     const m=field(adv.mul(.294).add(n.zxy.mul(.28)).add(vec3(0,p.t.mul(.09),0))).sub(.5).toVar()
     const f=length(radial.div(r).add(n.xy.mul(1.44)).add(m.zx.mul(.62))).toVar()
     const edge=f.sub(n.z.mul(.62)).sub(m.y.mul(.39)).sub(m.w.mul(.27)).toVar()
     const body=float(1).sub(smoothstep(.34,1.2,edge))
     const den=body.mul(smoothstep(-.21,.11,q.y)).mul(float(1).sub(smoothstep(7,14,y)))
        .mul(max(.12,n.w.mul(1.19).add(m.x).add(.96))).mul(ds).div(y.mul(.16).add(.41)).toVar()
     D.addAssign(den)
     L.addAssign(den.mul(clamp(edge.mul(.63).add(n.y.mul(.56)).add(m.w.mul(.36)),0,1)))
     // Clear superheated water refracts the background around the opaque jet.
     const heat=smoothstep(-1.18,-.22,q.y).mul(float(1).sub(smoothstep(.15,1.27,f.mul(r)))).mul(float(1).sub(smoothstep(1.2,5.6,y)))
     warp.addAssign(m.xy.add(n.yz.mul(.62)).mul(heat.mul(ds)))
    })
    const range=mid.mul(src.w).toVar()
    const fade=float(1).sub(smoothstep(33,57,range))
    const shift=warp.mul(fade.mul(.011)).div(vec2(p.aspect,1))
    const at=clamp(u.add(shift),vec2(.001),vec2(.999)).toVar()
    const safe=smoothstep(start.mul(src.w).sub(.15),start.mul(src.w).add(.13),depth(at).mul(length(ray)))
    fogged.addAssign(sample(raw,at).sub(sample(raw)).mul(fog).mul(safe))
    const alpha=float(1).sub(exp(D.mul(-2.72))).mul(fade)
    const light=L.div(max(.001,D)).pow(2).mul(p.lamp.mul(.72).add(.28))
    const scatter=vec3(.001,.0015,.002).add(vec3(.032,.048,.054).mul(light))
       .add(p.water.mul(smoothstep(9,53,range)).mul(.84))
    fogged.assign(mix(fogged,scatter,alpha))
   })
  })
  // Sediment runs along the channel. Integrate from the first visible surface
  // toward the viewport so the front hides distant fittings before the bow.
  If(p.front.lessThan(1000),()=>{
   const steps=low?7:13,ds=min(d,70).div(steps).toVar()
   Loop({start:0,end:steps,name:'k'},({k})=>{
    const r=ds.mul(float(steps).sub(float(k)).sub(jitter)).toVar()
    const q=p.eye.add(dir.mul(r)).toVar()
    const s=q.z.sub(p.front).toVar()
    const xyz=vec3(q.x,q.y.sub(p.t.mul(1.2)),s.add(p.t.mul(.58)))
    const a=field(xyz.mul(.034)).sub(.5).toVar()
    const b=field(xyz.mul(.108).add(a.yzx.mul(.55))).sub(.5).toVar()
    const edge=s.add(a.w.mul(42)).add(b.x.mul(15)).add(float(19).sub(q.y).mul(.48))
    const dust=smoothstep(-9,7,edge).mul(float(1).sub(smoothstep(21,31,q.y.add(a.y.mul(14)))))
    const light=clamp(a.z.add(b.w.mul(.75)).add(.42).sub(s.mul(.009)),.09,1)
    const brown=mix(vec3(.016,.009,.008),vec3(.38,.175,.057),light).mul(exp(r.mul(-.039)))
    fogged.assign(mix(fogged,brown,float(1).sub(exp(dust.mul(ds).mul(-.25)))))
   })
  })
  return fogged
 })()
 this.clear=q(vec4(col,1));this.light=q(vec4(plume,1))
 const blur=(target,scale,threshold)=>{
  let a=vec3(0)
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
   let s=sample(target,u.add(vec2(i,j).mul(p.px).mul(scale)))
   if(threshold)s=max(s.sub(.29),0)
   a=a.add(min(s,6).mul((2-Math.abs(i))*(2-Math.abs(j))/16))
  }
  return a
 }
 this.down=q(vec4(blur(lit,2.9,true),1));this.glow=q(vec4(blur(small,11,false),1))
 let g=sample(lit)
 // subpixel filter
 let aa=vec3(0)
 for(let [a,b] of [[1,1],[-1,1],[-1,-1],[1,-1]])aa=aa.add(sample(lit,u.add(p.px.mul(vec2(a,b)).mul(.56))))
 g=mix(g,aa.mul(.25),.51).add(sample(small).mul(.11)).add(sample(soft).mul(.22))
 let edge=smoothstep(.21,1.06,length(xy))
 g=g.mul(float(1.32).sub(edge.mul(.58))).add(vec3(.48,.021,.008).mul(p.alarm).mul(edge))
 let film=x=>clamp(x.mul(x.mul(2.51).add(.03)).div(x.mul(x.mul(2.43).add(.59)).add(.14)),0,1)
 let toned=film(g)
 toned=mix(vec3(dot(toned,vec3(.24,.66,.1))),toned,1.08)
 this.out=q(vec4(max(toned.add(jitter.sub(.5).mul(.004)),0),1))
 }
 size(w,h){
  this.raw.setSize(w,h);this.lit.setSize(w,h)
  this.small.setSize(w>>2,h>>2);this.soft.setSize(w>>2,h>>2)
  this.p.px.value.set(1/w,1/h)
 }
 draw(scene,cam,g,t){
  const p=this.p,r=this.r
  cam.updateMatrixWorld()
  let m=cam.matrixWorld.elements,s=2*Math.tan(cam.fov*Math.PI/360)
  p.right.value.fromArray(m).multiplyScalar(s*cam.aspect);p.up.value.fromArray(m,4).multiplyScalar(s)
  p.f.value.fromArray(m,8).negate();p.eye.value.copy(cam.position)
  let [bg,light,density,sun]=colors[g.zone]
  p.water.value.set(...new T.Color(bg));p.light.value.set(...new T.Color(light));p.density.value=density;p.sun.value=sun
  if(g.drop){
   let k=Math.max(0,Math.min(1,(420-g.z)/840)),[b,l,d,s]=colors[g.zone+1]
   p.water.value.lerp(new T.Vector3(...new T.Color(b)),k);p.light.value.lerp(new T.Vector3(...new T.Color(l)),k)
   p.density.value+=k*(d-density);p.sun.value+=k*(s-sun)
  }
  if(g.id===1){p.density.value*=.56;p.sun.value*=.21;p.water.value.set(.012,.168,.235)}
  if(g.front!==null){
   let k=Math.max(0,Math.min(1,(g.z-g.front+16)/24))*Math.max(0,Math.min(1,(28-g.y)/7))
   p.water.value.lerp(new T.Vector3(.09,.04,.017),k);p.density.value+=k*.23
  }
  if(g.id===4){p.density.value*=.8;
   let inside=Math.max(0,Math.min(1,(59-Math.abs(g.z))/22,(14-Math.abs(g.x))/9,(15-g.y)/5))
   p.density.value*=1-.17*inside;p.sun.value*=1-.76*inside
   p.water.value.lerp(new T.Vector3(.0009,.006,.009),inside)
  }
  if(g.bait)p.pulseOrigin.value.set(g.bait.x,g.bait.y,g.bait.z)
  else p.pulseOrigin.value.copy(cam.position)
  p.aspect.value=cam.aspect;p.t.value=t;p.lamp.value=g.light?1:0;p.alarm.value=g.hit*(g.heat>.1?.24:.82);p.wave.value=g.echo>7?(12-g.echo)*22:-5
  const list=this.candidates
  list.length=0
  const horizontal=s*cam.aspect*.5
  for(const v of g.vents){
   const dx=v.x-cam.position.x,dz=v.z-cam.position.z,dy=v.y+v.h+4-cam.position.y
   const d2=dx*dx+dy*dy+dz*dz
   const front=-(dx*m[8]+dy*m[9]+dz*m[10])
   if(d2>65*65||front< -15)continue
   if(Math.abs(dx*m[0]+dy*m[1]+dz*m[2])>Math.max(0,front)*horizontal+14*(1+horizontal))continue
   if(Math.abs(dx*m[4]+dy*m[5]+dz*m[6])>Math.max(0,front)*s*.5+18)continue
   list.push({v,d2})
  }
  list.sort((a,b)=>a.d2-b.d2)
  const countLimit=this.sources.length
  let count=0
  for(const {v,d2} of list){
   if(count===countLimit)break
   mouth(v,false,this.sources[count++])
   if(d2<30*30&&count<countLimit)mouth(v,true,this.sources[count++])
  }
  // Composite the more distant sources first.
  for(let i=0;i<Math.floor(count/2);i++){
   const j=count-i-1,tmp=this.sources[i]
   this.sources[i]=this.sources[j];this.sources[j]=tmp
  }
  p.front.value=g.front??2000
  p.count.value=count
  r.setRenderTarget(this.raw);r.render(scene,cam)
  for(const [q,target] of [[count||g.front!==null?this.light:this.clear,this.lit],[this.down,this.small],[this.glow,this.soft],[this.out,null]]){
   r.setRenderTarget(target);q.render(r)
  }
 }
}
