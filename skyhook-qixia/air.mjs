// 空气:天空、体积云海、光柱、泛光、调色。只给栖霞坊用;其余城区照旧直接画。
import * as T from './vendor/three.webgpu.js'
import {texture,texture3D,uniform,vec2,vec3,vec4,float,int,Fn,Loop,Break,If,uv,select,screenCoordinate,interleavedGradientNoise,smoothstep,mix,positionWorld,cameraPosition,fog,atan,mx_noise_float} from './vendor/three.tsl.js'
import {A} from './assets.mjs'
export const SUN=new T.Vector3(-.78,.34,-.53).normalize() // 左前方低低的太阳
const GLOW=new T.Vector3(-.82,.12,-.53).normalize(),G3=vec3(GLOW.x,GLOW.y,GLOW.z) // 天上的亮处比真正的打光方向低,贴着天边
const S3=vec3(SUN.x,SUN.y,SUN.z),sunFlat=new T.Vector2(SUN.x,SUN.z).normalize(),flat=vec2(sunFlat.x,sunFlat.y)
const TOP=uniform(-45) // 云海顶面的高度,跟着路线高低慢慢变
const W=uniform(0),N=p=>texture3D(A.tex.fog,p,int(0)),lum=c=>c.dot(vec3(.2126,.7152,.0722))
// 朝太阳的程度(只看水平方向)0..1
const toward=d=>d.xz.div(d.xz.length().max(.0001)).dot(flat).mul(.5).add(.5)
// ---------- 雾:颜色随方向变,越贴近云海越浓;眼前几十米几乎没有雾 ----------
const airTone=d=>mix(vec3(.190,.176,.166),vec3(.355,.275,.210),toward(d).pow(3))
const cloudFar=d=>mix(vec3(.34,.295,.25),vec3(.92,.715,.47),toward(d).pow(3))
const thick=(y1,y2)=>{const f=float(22),h=TOP.add(8),a=y1.sub(h).div(f).negate().min(1.1).exp(),b=y2.sub(h).div(f).negate().min(1.1).exp(),k=y2.sub(y1).div(f);return mix(a.sub(b).div(k),a,smoothstep(0,.05,k.abs()).oneMinus()).mul(.0015).add(.00105)}
const reach=l=>l.mul(l).div(l.add(85))
export const haze=()=>{const v=positionWorld.sub(cameraPosition),l=v.length();return fog(airTone(v.div(l)),reach(l).mul(thick(cameraPosition.y,positionWorld.y)).negate().exp().oneMinus())}
// ---------- 天空 ----------
// 天色表:竖 = 仰角,横 = 朝太阳的程度。数是从参考图上量颜色、再按本文件的调色式子反推的线性色
const SE=[0,.06,.12,.22,.285,.35,.41,.49,.53,.80,1.571],SA=[0,.37,.78,1],SK=[
 [[.300,.262,.226],[.285,.254,.220],[.244,.228,.204],[.176,.178,.172],[.126,.145,.151],[.092,.124,.141],[.063,.092,.115],[.044,.070,.094],[.039,.064,.086],[.030,.052,.074],[.026,.046,.066]],
 [[.340,.291,.244],[.325,.284,.239],[.276,.254,.221],[.202,.201,.189],[.146,.165,.168],[.107,.143,.160],[.076,.109,.133],[.054,.084,.110],[.048,.077,.102],[.036,.062,.086],[.030,.053,.075]],
 [[.529,.452,.366],[.537,.473,.389],[.503,.452,.383],[.310,.318,.312],[.215,.248,.272],[.160,.202,.234],[.125,.166,.202],[.092,.137,.172],[.088,.130,.163],[.058,.094,.126],[.040,.068,.094]],
 [[1.00,.780,.500],[1.09,.900,.575],[1.10,.930,.590],[.720,.625,.470],[.440,.420,.375],[.275,.300,.315],[.205,.245,.275],[.145,.195,.232],[.134,.180,.222],[.080,.122,.160],[.046,.078,.108]]]
function skyTable(){
 const w=32,h=64,d=new Uint16Array(w*h*4),H=T.DataUtils.toHalfFloat,at=(L,X,x)=>{let i=0;while(i<X.length-2&&x>X[i+1])i++;const t=(x-X[i])/(X[i+1]-X[i]),u=t*t*(3-2*t)*.45+t*.55;return L[i].map((v,k)=>v+(L[i+1][k]-v)*u)}
 for(let j=0;j<h;j++){const e=(j/(h-1))**2*1.5708,row=SK.map(c=>at(c,SE,e));for(let i=0;i<w;i++){const c=at(row,SA,i/(w-1)),k=(j*w+i)*4;for(let m=0;m<3;m++)d[k+m]=H(c[m]);d[k+3]=H(1)}}
 const t=new T.DataTexture(d,w,h,T.RGBAFormat,T.HalfFloatType);t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t
}
const table=skyTable(),tone=(e,a)=>texture(table,vec2(a.mul(31/32).add(.5/32),e.div(1.5708).sqrt().mul(63/64).add(.5/64)),int(0)).rgb
// 云的形状开场在显卡上烘一次(R 高云 G 受光 B 天边的山影 A 积云),画面里再上色
const AZ=1.42,E0=-.03,E1=.86,AS=Math.atan2(SUN.x,-SUN.z)
const fbm=(p,o,lac=2.03,gain=.5)=>{let s=float(0),a=1,q=p;for(let i=0;i<o;i++){s=s.add(mx_noise_float(q).mul(a));a*=gain;q=q.mul(lac).add(vec3(11.7,5.3,7.9))}return s}
const upper=Fn(([p])=>{ // 高处一片一片的碎云
 const w=vec2(fbm(vec3(p.mul(.55),3.1),3),fbm(vec3(p.mul(.55),9.4),3)),q=p.add(w.mul(.20)),u=vec2(q.x.mul(.80).add(q.y.mul(.60)),q.y.mul(.80).sub(q.x.mul(.60)))
 return fbm(vec3(u.x.mul(.80),u.y.mul(1.9),5.2),7,2.07,.60).add(fbm(vec3(p.mul(.36),1.9),2))
})
const cu=q=>{ // 天边的积云:真的有厚度,单位是十分之一弧度
 const g=N(vec3(q.x.div(24).add(.07),.41,q.z.div(24).add(.63))).r,s=N(q.div(5.4).add(vec3(.2,.7,.1))).r,f=N(q.div(1.9).add(vec3(.4,.1,.8))).g
 return g.sub(.50).mul(12).add(.62).clamp(-.8,2.9).sub(q.y).mul(.80).add(s.sub(.5).mul(4.6)).add(f.sub(.5).mul(1.25)).clamp(0,1).mul(smoothstep(-.2,.6,q.y))
}
const hash1=x=>x.sin().mul(43758.5453).fract()
const ridge=(az,w,h,s)=>{let o=float(0);const c=az.div(w).add(s),i=c.floor();for(let k=-1;k<2;k++){const n=i.add(k),r=hash1(n.mul(12.9898).add(s)),z=hash1(n.mul(78.233).add(s*3)),u=c.sub(n).sub(.5).sub(r.sub(.5).mul(.7)).div(z.mul(.42).add(.34)).abs();o=o.max(u.pow(2.1).oneMinus().max(0).pow(.62).mul(z.mul(r).mul(.8).add(.25)).mul(h))}return o}
const bakeSky=Fn(()=>{
 const q=uv(),az=q.x.sub(.5).mul(AZ*2).toVar(),el=q.y.mul(E1-E0).add(E0).toVar()
 const d=vec3(az.sin().mul(el.cos()),el.sin(),az.cos().mul(el.cos()).negate()).toVar()
 const p=d.xz.div(d.y.max(0).add(.11)).toVar(),n=upper(p).toVar(),m=upper(p.add(flat.mul(.12)))
 const hi=smoothstep(-.10,.62,n).mul(smoothstep(.03,.20,el)).toVar(),hl=n.sub(m).mul(1.1).add(.46).clamp(0,1)
 const tr=float(1).toVar(),lt=float(0).toVar(),l=vec3(az.negate().add(AS).sin(),.34,az.negate().add(AS).cos()).normalize().toVar()
 If(el.lessThan(.50),()=>{
  const z=interleavedGradientNoise(screenCoordinate.xy).mul(.15).toVar()
  Loop(30,()=>{
   If(tr.lessThan(.02),()=>{Break()})
   const o=vec3(az.mul(10),el.mul(10),z).toVar(),k=cu(o).toVar()
   If(k.greaterThan(.004),()=>{
    const tau=cu(o.add(l.mul(.10))).mul(.6).add(cu(o.add(l.mul(.32))).mul(1.2)).add(cu(o.add(l.mul(.85))).mul(1.9)).add(cu(o.add(l.mul(1.9))).mul(1.6)),open=cu(o.add(vec3(0,.42,0))).mul(-1.1).exp()
    const li=tau.negate().exp().mul(.72).add(tau.mul(-.25).exp().mul(.16)).add(open.mul(.16)),al=k.mul(-.62).exp().oneMinus();lt.addAssign(li.mul(al).mul(tr));tr.mulAssign(al.oneMinus())
   })
   z.addAssign(.15)
  })
 })
 const co=tr.oneMinus().toVar(),jag=fbm(vec3(az.mul(46),1.3,4.4),4).mul(.0035)
 const far=smoothstep(0,.0022,ridge(az,.150,.052,3.7).add(jag).sub(el)).mul(smoothstep(-.004,.030,el).mul(.55).add(.25)),near=smoothstep(0,.0022,ridge(az,.235,.088,8.1).add(jag.mul(1.3)).sub(el)).mul(smoothstep(-.004,.045,el).mul(.60).add(.22))
 return vec4(hi,mix(hl,lt.div(co.max(.01)),smoothstep(.02,.25,co)),far.mul(.5).max(near),co.mul(smoothstep(.0,.05,el)))
})
const skyTex={value:null}
export const sky=Fn(([d])=>{
 const e=d.y.max(0),a=toward(d),mu=d.dot(G3).max(0),base=tone(e,a).toVar(),c=base.toVar()
 c.addAssign(vec3(1,.72,.42).mul(mu.pow(60).mul(.10).add(mu.pow(420).mul(1.1))))
 const k=texture(skyTex.value,vec2(atan(d.x,d.z.negate()).div(AZ*2).add(.5),d.y.clamp(-1,1).asin().sub(E0).div(E1-E0).clamp(.001,.999)),int(0)).toVar()
 // 云的颜色都从当处的天色推:暗部比天暗一点,亮部带一点暖
 c.assign(mix(c,mix(base.mul(vec3(.60,.63,.68)),base.mul(1.20).add(vec3(.040,.030,.016)),k.g),k.r.mul(.88)))
 c.assign(mix(c,mix(base.mul(vec3(.70,.74,.80)).add(.010),base.mul(1.10).add(vec3(.24,.165,.085).mul(e.mul(-6.5).exp())),k.g),k.a.mul(.95)))
 c.assign(mix(c,base.mul(vec3(.50,.53,.60)),k.b.mul(.85)))
 return c
})
// ---------- 云海 ----------
// 云团:236 米一格的大起伏,上面长 28/14/7 米的花菜头,近处再加 8/4/2 米的小鼓包
export const KN=[5.0,11.0,4.4,3.4,3.0,1.15,.95,1.06,.66,1.0,1.0,1.0].map(v=>uniform(v))
const field=(p,fine)=>{
 const a=N(vec3(p.x.div(236),p.z.div(236),W.mul(.0032).add(.13))).r,b=N(p.div(vec3(112,124,112)).add(vec3(W.mul(.0052),W.mul(-.0016),W.mul(.0030)))).r
 let v=TOP.add(2).sub(p.y).div(10).add(a.sub(.50).mul(KN[0])).add(b.sub(.50).mul(KN[1])).add(TOP.sub(18).sub(p.y).max(0).mul(.16))
 if(fine){const e=N(p.div(33).add(vec3(W.mul(.012),W.mul(-.004),W.mul(.008)))).r,e2=N(p.div(15).add(vec3(W.mul(.020),W.mul(-.007),W.mul(.013)))).g;v=v.add(e.sub(.5).mul(KN[2])).add(e2.sub(.5).mul(KN[3]))}
 return v
}
const solid=(v,p)=>v.mul(KN[4]).clamp(0,1).mul(smoothstep(TOP.add(24),TOP.add(34),p.y).oneMinus()),dens=(p,fine)=>solid(field(p,fine),p)
export class Air{
 constructor(renderer,scene,camera){
  this.r=renderer;this.scene=scene;this.c=camera;this.w=0
  const v=()=>uniform(new T.Vector3),u=this.u={o:v(),f:v(),x:v(),y:v(),near:uniform(.1),far:uniform(980),half:uniform(new T.Vector2(2,2)),px:uniform(new T.Vector2(2,2)),sun:uniform(new T.Vector3),tick:uniform(0),pv:uniform(new T.Matrix4),keep:uniform(0)}
  // 天空的云:烘一张
  {const small=location.search.includes('soft'),t=this.skyRT=new T.RenderTarget(small?384:3072,small?128:1024,{depthBuffer:false,generateMipmaps:false});t.texture.wrapS=T.MirroredRepeatWrapping;t.texture.colorSpace=T.NoColorSpace;t.scissorTest=true;const m=new T.NodeMaterial;m.fragmentNode=bakeSky();m.depthTest=m.depthWrite=false;m.fog=false;this.qSky=new T.QuadMesh(m);skyTex.value=t.texture}
  const HF=T.HalfFloatType,rt=o=>new T.RenderTarget(2,2,{type:HF,depthBuffer:false,generateMipmaps:false,...o})
  this.main=rt({samples:4,depthBuffer:true});this.main.depthTexture=new T.DepthTexture(2,2)
  this.cloud=rt();this.hist=[rt(),rt()];this.ray=rt();this.b=[rt(),rt(),rt(),rt()]
  const depth=q=>texture(this.main.depthTexture,q,int(0)).x,lin=z=>u.near.mul(u.far).div(u.far.sub(z.mul(u.far.sub(u.near))))
  const dir=q=>u.f.add(u.x.mul(q.x.mul(2).sub(1))).add(u.y.mul(q.y.mul(-2).add(1))).normalize()
  const quad=f=>{const m=new T.NodeMaterial;m.fragmentNode=f();m.depthTest=m.depthWrite=false;m.fog=false;return new T.QuadMesh(m)}
  // 云:半分辨率步进,朝太阳探两步
  this.qCloud=quad(Fn(()=>{
   const q=uv(),d=dir(q).toVar(),z=depth(q),end=select(z.greaterThanEqual(1),float(1300),lin(z).div(d.dot(u.f))).toVar(),t=float(0).toVar(),hi=TOP.add(34),lo=TOP.sub(60),o=u.o
   If(o.y.greaterThan(hi),()=>{If(d.y.lessThan(-.0008),()=>{t.assign(o.y.sub(hi).div(d.y.negate()))}).Else(()=>{end.assign(-1)})}).ElseIf(d.y.greaterThan(.0008),()=>{end.assign(end.min(hi.sub(o.y).div(d.y)))})
   If(d.y.lessThan(-.0008),()=>{end.assign(end.min(o.y.sub(lo).div(d.y.negate())))})
   const tr=float(1).toVar(),c=vec3(0).toVar(),a=toward(d),air=cloudFar(d),mu=d.dot(S3),ph=mu.mul(.5).add(.5).pow(3).mul(.75).add(.72)
   const sun=mix(vec3(.80,.575,.375),vec3(.84,.60,.37),a).mul(ph).mul(KN[7])
   t.addAssign(t.mul(.024).max(1.2).mul(interleavedGradientNoise(screenCoordinate.xy).add(u.tick).fract()))
   Loop(52,()=>{
    If(t.greaterThan(end).or(tr.lessThan(.02)),()=>{Break()})
    const p=o.add(d.mul(t)).toVar(),v=field(p,true).toVar(),dt=t.mul(.024).max(1.2).add(v.negate().max(0).mul(2.6).min(t.mul(.10).add(9))).toVar(),n=solid(v,p).toVar()
    If(n.greaterThan(.004),()=>{
     // 朝太阳探三次(最近一次带细节),再往上探一次当遮蔽;谷里越深越暗越冷
     const tau=n.mul(.5).add(dens(p.add(S3.mul(2.6)),true).mul(1.5)).add(dens(p.add(S3.mul(8)),false).mul(2.2)).add(dens(p.add(S3.mul(24)),false).mul(3.0)).mul(KN[5])
     const lit=tau.negate().exp().mul(.86).add(tau.mul(-.22).exp().mul(.14)),ht=smoothstep(TOP.sub(24),TOP.add(5),p.y),open=dens(p.add(vec3(0,7,0)),true).mul(-1.7).exp().mul(ht.mul(.72).add(.28))
     const col=sun.mul(lit).mul(ht.mul(.55).add(.45)).add(mix(vec3(.082,.090,.106),vec3(.248,.238,.232),open).mul(KN[8]))
     const k=reach(t).mul(thick(o.y,p.y)).negate().exp().oneMinus(),al=n.mul(dt).mul(-.55).mul(KN[6]).exp().oneMinus()
     c.addAssign(mix(col,air,k).mul(al).mul(tr));tr.mulAssign(al.oneMinus())
    })
    t.addAssign(dt)
   })
   // 往下看、后面又没有东西的地方:步子走完了也不能透出天边的亮色,补成深处的云
   {const f=select(z.greaterThanEqual(1),smoothstep(-.09,-.02,d.y).oneMinus(),float(0)).mul(tr),k=reach(t).mul(thick(o.y,TOP.sub(20))).negate().exp().oneMinus();c.addAssign(mix(vec3(.092,.097,.110),air,k).mul(f));tr.subAssign(f)}
   return vec4(c,tr)
  }))
  // 云的抖动噪点靠前几帧抹平:按云顶平面估距离,找回上一帧同一处,再夹在这一帧邻居的范围里防拖影
  this.old=texture(this.hist[0].texture);this.now=texture(this.cloud.texture)
  this.qHist=quad(Fn(()=>{
   const q=uv(),d=dir(q).toVar(),z=depth(q),far=select(z.greaterThanEqual(1),float(700),lin(z).div(d.dot(u.f))),t=u.o.y.sub(TOP).div(d.y.negate().max(.02)).clamp(10,700).min(far)
   const w=u.pv.mul(vec4(u.o.add(d.mul(t)),1)).toVar(),k=w.xy.div(w.w).mul(vec2(.5,-.5)).add(.5).toVar(),e=vec2(1).div(u.half),c=texture(this.cloud.texture,q,int(0)).toVar(),lo=c.toVar(),hi=c.toVar(),mid=c.toVar()
   for(const [x,y] of [[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]]){const v=texture(this.cloud.texture,q.add(e.mul(vec2(x,y))),int(0)).toVar();lo.assign(lo.min(v));hi.assign(hi.max(v));mid.addAssign(v)}
   const inside=k.sub(.5).abs().x.max(k.sub(.5).abs().y).lessThan(.499).and(w.w.greaterThan(0)).select(1,0)
   return mix(mix(c,mid.div(9),.35),this.old.sample(k).level(int(0)).clamp(lo,hi),u.keep.mul(inside))
  }))
  // 光柱:从太阳方向往外拖,被楼和树挡住的地方断开
  this.qRay=quad(Fn(()=>{
   const q=uv(),v=u.sun.xy.sub(q).mul(.7/22).toVar(),p=q.add(v.mul(interleavedGradientNoise(screenCoordinate.xy))).toVar(),s=float(0).toVar(),w=float(1).toVar()
   Loop(22,()=>{const k=p.clamp(.002,.998),z=lin(depth(k));s.addAssign(smoothstep(160,620,z).mul(w).mul(lum(texture(this.main.texture,k,int(0)).rgb).min(1.6)));w.mulAssign(.955);p.addAssign(v)})
   const far=u.sun.xy.sub(q).mul(vec2(1.2,1)).length()
   return vec4(vec3(1,.70,.40).mul(s.div(14)).mul(far.mul(-1.35).exp()).mul(u.sun.z),1)
  }))
  // 泛光:四分之一 + 十六分之一
  const tap=(t,q)=>texture(t,q,int(0)).rgb,G=[.227,.1946,.1216,.054,.0162]
  this.step=uniform(new T.Vector2)
  const soft=src=>quad(Fn(()=>{const q=uv(),c=tap(src.texture,q).mul(G[0]).toVar();for(let i=1;i<5;i++)c.addAssign(tap(src.texture,q.add(this.step.mul(i))).add(tap(src.texture,q.sub(this.step.mul(i)))).mul(G[i]));return vec4(c,1)}))
  this.qBright=quad(Fn(()=>{const q=uv(),o=u.px.mul(1),c=tap(this.main.texture,q.add(o)).add(tap(this.main.texture,q.sub(o))).add(tap(this.main.texture,q.add(o.mul(vec2(1,-1))))).add(tap(this.main.texture,q.add(o.mul(vec2(-1,1))))).mul(.25).min(12),l=lum(c);return vec4(c.mul(l.sub(.85).max(0).div(l.max(.001))),1)}))
  this.soft=[soft(this.b[0]),soft(this.b[1]),soft(this.b[2]),soft(this.b[3])];this.qDown=quad(Fn(()=>vec4(tap(this.b[0].texture,uv()),1)))
  // 合成 + 调色
  this.qOut=quad(Fn(()=>{
   const q=uv(),z=lin(depth(q)).toVar(),g=q.mul(u.half).floor().toVar(),sum=vec4(0).toVar(),w=float(0).toVar()
   for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const h=g.add(vec2(i+.5,j+.5)),k=h.div(u.half),r=q.mul(u.half).sub(h),wi=lin(depth(k)).sub(z).abs().div(z).mul(-20).exp().mul(r.dot(r).mul(-1.5).exp()).add(.0002);sum.addAssign(this.now.sample(k).level(int(0)).mul(wi));w.addAssign(wi)}
   const cl=sum.div(w),c=tap(this.main.texture,q).mul(cl.a).add(cl.rgb).toVar()
   c.addAssign(tap(this.b[0].texture,q).mul(.20).add(tap(this.b[2].texture,q).mul(.26)))
   c.addAssign(tap(this.ray.texture,q).mul(.13))
   // 曲线:中间调照原样,高光柔着压
   const l=lum(c),shoulder=x=>select(x.lessThan(.5),x,x.sub(.5).div(-.5).exp().oneMinus().mul(.5).add(.5)),lm=shoulder(l)
   c.assign(mix(shoulder(c),c.mul(lm.div(l.max(.0001))).min(1),.35))
   const v=c.max(0).pow(1/2.2).toVar();v.assign(mix(v,v.mul(v).mul(v.mul(-2).add(3)),.30))
   const y=lum(v);v.assign(mix(vec3(y),v,1.08).mul(mix(vec3(.925,.995,1.10),vec3(1.03,1.0,.96),smoothstep(.10,.72,y))))
   const e=q.sub(.5).mul(vec2(1.05,.95)).length();v.mulAssign(smoothstep(.42,.86,e).mul(.20).oneMinus())
   v.addAssign(interleavedGradientNoise(screenCoordinate.xy).sub(.5).div(255))
   return vec4(v,1)
  }))
  // 天穹
  const m=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,depthTest:true,fog:false});m.colorNode=vec4(sky(positionWorld.sub(cameraPosition).normalize()),1);m.toneMapped=false
  this.dome=new T.Mesh(new T.SphereGeometry(900,48,24),m);this.dome.frustumCulled=false;this.dome.renderOrder=-9
  // 环境光照图:同一片天空 + 下面的云
  const es=new T.Scene,em=new T.MeshBasicNodeMaterial({side:T.BackSide,depthWrite:false,fog:false}),ed=positionWorld.normalize();em.colorNode=vec4(mix(mix(vec3(.215,.240,.285),vec3(.46,.40,.34),toward(ed).pow(2)),sky(ed),smoothstep(-.06,.04,ed.y)),1);es.add(new T.Mesh(new T.SphereGeometry(10,32,16),em))
  this.lit=()=>{const pm=new T.PMREMGenerator(renderer);this.env=pm.fromScene(es,.02).texture}
 }
 // 天上的云开场在显卡上烘一张;一次画完太重,弱显卡会超时,切成几条一条一条来
 async bake(n=this.skyRT.height>200?16:1){
  const r=this.r,t=this.skyRT,H=t.height,a=r.autoClear;r.autoClear=false
  for(let i=0;i<n;i++){const y=Math.floor(i*H/n);t.scissor.set(0,y,t.width,Math.floor((i+1)*H/n)-y);r.setRenderTarget(t);this.qSky.render(r);r.setRenderTarget(null);await new Promise(f=>setTimeout(f,3))}
  t.scissorTest=false;r.autoClear=a;this.lit()
 }
 size(w,h){
  if(this.w===w&&this.h===h)return;this.w=w;this.h=h;const s=(t,k)=>t.setSize(Math.max(1,Math.round(w*k)),Math.max(1,Math.round(h*k)))
  s(this.main,1);s(this.cloud,.5);s(this.hist[0],.5);s(this.hist[1],.5);this.fresh=true;s(this.ray,.25);s(this.b[0],.25);s(this.b[1],.25);s(this.b[2],.0625);s(this.b[3],.0625)
  this.u.half.value.set(this.cloud.width,this.cloud.height);this.u.px.value.set(1/w,1/h)
 }
 render(t,top=-45){
  const r=this.r,c=this.c,u=this.u,e=c.matrixWorld.elements,k=Math.tan(c.fov*Math.PI/360);W.value=t;TOP.value=top
  const s=r.getDrawingBufferSize(new T.Vector2);this.size(s.x,s.y)
  u.o.value.setFromMatrixPosition(c.matrixWorld);u.x.value.set(e[0],e[1],e[2]).multiplyScalar(k*c.aspect);u.y.value.set(e[4],e[5],e[6]).multiplyScalar(k);u.f.value.set(-e[8],-e[9],-e[10]);u.near.value=c.near;u.far.value=c.far;this.n=(this.n||0)+1;u.tick.value=(this.n*.618034)%1
  const p=new T.Vector3().copy(GLOW).multiplyScalar(500).add(u.o.value).project(c),front=u.f.value.dot(GLOW);u.sun.value.set(p.x*.5+.5,.5-p.y*.5,Math.max(0,Math.min(1,front*3)))
  this.dome.position.copy(u.o.value)
  const tm=r.toneMapping,cs=r.outputColorSpace;r.toneMapping=T.NoToneMapping;r.outputColorSpace=T.LinearSRGBColorSpace
  const go=(q,to,x,y)=>{if(this.off&&this.off(q,this))return;if(x!==undefined)this.step.value.set(x,y);r.setRenderTarget(to);q.render(r)}
  r.setRenderTarget(this.main);r.render(this.scene,c)
  const a=r.autoClear;r.autoClear=false
  go(this.qCloud,this.cloud);{const [a,b]=this.hist,v=this.vp||=new T.Matrix4;u.pv.value.copy(this.fresh?v.identity():v);u.keep.value=this.fresh?0:.86;this.old.value=a.texture;go(this.qHist,b);this.now.value=b.texture;this.hist=[b,a];this.fresh=false;v.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse)}go(this.qRay,this.ray);go(this.qBright,this.b[0]);const [b0,b1,b2,b3]=this.b
  go(this.soft[0],b1,1.3/b0.width,0);go(this.soft[1],b0,0,1.3/b0.height);go(this.qDown,b2);go(this.soft[2],b3,1.3/b2.width,0);go(this.soft[3],b2,0,1.3/b2.height)
  go(this.qOut,null);r.autoClear=a;r.toneMapping=tm;r.outputColorSpace=cs
 }
}
