import * as THREE from 'three/webgpu'
import * as T from 'three/tsl'
const {vec2,vec3,vec4,Fn,uniform,float,positionWorld:P,normalWorld:N,cameraPosition:C,screenUV,uv,texture,dot,normalize,length,sin,cos,abs,mix,exp,pow,min,max,smoothstep:ss,clamp,reflect,atan,acos,fract,screenCoordinate,step}=T
const v=()=>uniform(new THREE.Vector3()),U={sun:v(),light:v(),air:v(),amb:v(),sea:v(),time:uniform(0),level:uniform(0),day:uniform(0),dark:uniform(0),rain:uniform(0),flash:uniform(0),wide:uniform(0),fog:uniform(0),eye:v(),inside:uniform(0),wake:v(),wakeDir:v()}
const {time:t,level,h=0,sun,air,light,amb,day,dark,rain,flash}=U
const camera=new THREE.PerspectiveCamera(),depth=new THREE.MeshBasicMaterial({side:THREE.DoubleSide,blending:THREE.NoBlending})
let shadowTime=-2,lastShadow=-1,shade,mirror,sky,sea,rt,bloom,post,blur,low,grain,surf,coast,dawn,storm,star,dropsTex
const rtOf=(w=1,h=1,ms=0)=>new THREE.RenderTarget(w,h,{type:THREE.HalfFloatType,samples:ms})
const mat=(f,opt={})=>Object.assign(new THREE.MeshBasicNodeMaterial(),{fragmentNode:Fn(f)(),lights:false,fog:false},opt)
const fog=(col,d)=>mix(col,air,clamp(exp(d.mul(U.fog).negate()).oneMinus()))
const highlight=(x,n)=>pow(clamp(x),n)
const quad=(f)=>new THREE.QuadMesh(mat(f,{depthTest:false,depthWrite:false}))
const noise=(p)=>texture(grain,p)
export function makeShadow(w,h){const rt=new THREE.RenderTarget(w,h,{depthBuffer:true,format:THREE.RedFormat});const d=new THREE.DepthTexture(w,h,THREE.UnsignedIntType);d.compareFunction=THREE.LessEqualCompare;d.minFilter=d.magFilter=THREE.LinearFilter;rt.depthTexture=d;rt.texture.minFilter=rt.texture.magFilter=THREE.NearestFilter;rt.texture.generateMipmaps=false;
 return{rt,w,h,cam:new THREE.OrthographicCamera(-1,1,1,-1,0,1),scene:new THREE.Scene(),m:uniform(new THREE.Matrix4()),bias:uniform(.0004),on:uniform(1)}}
const bR=new THREE.Vector3(),bU=new THREE.Vector3(),q=new THREE.Vector3(),mm=new THREE.Matrix4();
export function fitShadow(s,pts,pad=6){const d=U.sun.value;bR.set(0,1,0).cross(d).normalize();bU.crossVectors(d,bR);const lo=[1e9,1e9,1e9],hi=[-1e9,-1e9,-1e9];for(const p of pts){q.set(...p);[q.dot(bR),q.dot(bU),q.dot(d)].forEach((v,i)=>{lo[i]=Math.min(lo[i],v);hi[i]=Math.max(hi[i],v)})}
 const w=hi[0]-lo[0]+pad,h=hi[1]-lo[1]+pad; let cx=(lo[0]+hi[0])/2,cy=(lo[1]+hi[1])/2;const tx=w/s.w,ty=h/s.h;cx=Math.round(cx/tx)*tx;cy=Math.round(cy/ty)*ty;const c=s.cam,R=hi[2]-lo[2]+80;
 c.left=-w/2;c.right=w/2;c.top=h/2;c.bottom=-h/2;c.near=0;c.far=R;c.position.set(0,0,0).addScaledVector(bR,cx).addScaledVector(bU,cy).addScaledVector(d,hi[2]+60);c.matrix.makeBasis(bR,bU,d).setPosition(c.position);c.matrix.decompose(c.position,c.quaternion,c.scale);c.updateMatrixWorld(true);c.updateProjectionMatrix();
 mm.set(1/w,0,0,.5,0,-1/h,0,.5,0,0,-1/R,0,0,0,0,1);s.m.value.multiplyMatrices(mm,c.matrixWorldInverse);s.bias.value=.28/R;s.texel=[tx,ty]}
const ign=Fn(([p])=>fract(fract(dot(p,vec2(.06711056,.00583715))).mul(52.9829189)));
export const dither=()=>ign(screenCoordinate.xy);
// 安卓 Chrome 上 three 不用硬件比较,深度图带 level(0) 会编译失败,整片画面坏掉;那里不带 level
const droid=/Android/.test(navigator.userAgent),cmp=n=>droid?n:n.level(0)
export function shadowOf(s,p,taps=4,rad=1.6){const c=s.m.mul(vec4(p,1)).xyz;const z=c.z.sub(s.bias);const px=vec2(rad/s.w,rad/s.h);const inside=step(0,c.x).mul(step(c.x,1)).mul(step(0,c.y)).mul(step(c.y,1)).mul(step(c.z,1));
 let r; if(taps<=1)r=cmp(texture(s.rt.depthTexture,c.xy)).compare(z);else{const a=dither().mul(6.2832).toVar(),cs=vec2(cos(a),sin(a)).toVar();r=float(0);for(let i=0;i<taps;i++){const t=i*2.39996,k=Math.sqrt((i+.5)/taps),ox=Math.cos(t)*k,oy=Math.sin(t)*k;r=r.add(cmp(texture(s.rt.depthTexture,c.xy.add(vec2(cs.x.mul(ox).sub(cs.y.mul(oy)),cs.x.mul(oy).add(cs.y.mul(ox))).mul(px)))).compare(z))}r=r.div(taps)}
 return mix(1,r,inside)}
export let paint
function skyColor(dir){
 let e=clamp(dir.y,.001,.9999),m=dot(sun,dir),a=atan(dir.z,dir.x).sub(atan(sun.z,sun.x)).div(6.283185)
 let tc=vec2(a.add(.599),acos(e).div(1.570796).clamp(.006,.997))
 let p=texture(dawn,tc).level(0).rgb,s=texture(storm,tc.add(vec2(t.mul(.003),0))).level(0).rgb
 let rise=p.mul(p).mul(vec3(4.2,3.05,3.75)).mul(vec3(1.55,1.15,1.1)).add(vec3(.038,.024,.075))
 let blue=mix(vec3(.35,.73,.91),vec3(.021,.18,.58),pow(e,.5))
 let clouds=ss(.26,.51,p.r.sub(e.mul(.06)))
 let noon=mix(blue,p.mul(p).mul(4.1).add(.24),clouds)
 let stars=texture(star,vec2(a.mul(5.0),e.mul(.8))).r.mul(ss(0,.1,C.y.sub(level)))
 let night=mix(vec3(.016,.046,.124),vec3(.002,.004,.023),pow(e,.45)).add(clouds.mul(.017))
 night=night.add(stars.mul(1.61).mul(ss(.009,.17,e))).add(highlight(m,40).mul(vec3(.12,.22,.47)))
 let col=mix(mix(rise,noon,day),night,dark)
 col=col.add(highlight(m,165).mul(light).mul(1.14)).add(ss(.99977,.99983,m).mul(vec3(15,12,9)))
 col=mix(col,s.mul(s).mul(vec3(.53,.76,1.02)).add(flash).add(vec3(.008,.016,.023)),rain)
 return mix(col,air,ss(.0,.07,e).oneMinus().mul(.63))
}
function surface(){
 T.Discard(C.y.lessThan(level).and(P.y.lessThan(level)))
 let n=N,d=P.sub(C),dist=length(d),dir=normalize(d),data=T.attribute('ink','vec4'),base=data.rgb,type=data.w
 let tc=vec2(P.x.add(P.z.mul(.53)),P.y.add(P.z.mul(.37))).mul(.19)
 let grain1=noise(tc),rough=grain1.g.sub(.5).mul(.23).add(grain1.b.sub(.5).mul(.21)).add(noise(tc.mul(.19)).r.sub(.5).mul(.33))
 let ao=ss(level.sub(.15),level.add(3),P.y).mul(.32).add(.68)
 let sh=shadowOf(shade,P.add(n.mul(.055)),low?1:3,1.15)
 let direct=dot(n,sun).max(0).mul(sh)
 let albedo=base.mul(rough.mul(1.53).add(1))
 let col=albedo.mul(amb.mul(n.y.mul(.31).add(.93)).add(light.mul(direct))).mul(ao)
 let r=reflect(dir,n),fres=highlight(dot(dir,n).add(1),4),spec=highlight(dot(r,sun),86).mul(sh)
 let metal=ss(2.6,3,type).mul(ss(3,3.5,type).oneMinus())
 col=col.add(light.mul(spec).mul(metal.mul(.68).add(.063))).add(metal.mul(fres).mul(air).mul(.5))
 let glass=ss(.8,1,type).mul(ss(1,1.2,type).oneMinus())
 let refl=texture(dawn,vec2(atan(r.z,r.x).div(6.283).add(.5),clamp(r.y.mul(-.65).add(.85),.01,.99))).rgb
 col=mix(col,col.mul(.37).add(refl.mul(refl).mul(amb).mul(fres.mul(5).add(1.75))).add(light.mul(spec)),glass)
 let lamp=ss(1.7,2,type).mul(ss(2,2.3,type).oneMinus()),win=ss(3.7,4,type).mul(ss(4,4.4,type).oneMinus())
 col=col.add(base.mul(lamp.mul(6))).add(base.mul(win).mul(day.oneMinus().mul(1.1).add(dark.mul(2.8))))
 let lit=ss(.81,1,type).mul(ss(1,1.2,type).oneMinus())
 col=col.add(vec3(.72,.28,.064).mul(dark).mul(lit).mul(ss(.07,.6,n.y.add(.24))))
 let floorLight=ss(4.6,5,type).mul(ss(5,5.5,type).oneMinus()).mul(n.y.max(0))
 let wet=ss(4.6,5,type).mul(ss(6.1,6.5,type).oneMinus()).mul(n.y.max(0)).mul(rain)
 col=col.add(vec3(.55,.281,.096).mul(floorLight).mul(dark.add(rain.mul(.44))).mul(sin(P.x.add(P.z).mul(1.12)).mul(.27).add(.76)))
 col=mix(col,air.add(light.mul(spec)).add(col.mul(.32)),wet.mul(fres.add(.36)))
 col=col.mul(ss(6.5,7,type).mul(sin(P.x.mul(136).add(grain1.r.mul(28))).mul(.126)).add(1))
 return vec4(fog(col,dist),1)
}
function water(){
 let d=P.sub(C),D=length(d),dir=normalize(d),p=P.xz
 let a=texture(surf,p.mul(.041).add(vec2(.016,.027).mul(t)))
 let b=texture(surf,p.mul(.137).sub(vec2(.038,.01).mul(t)))
 let c=texture(surf,p.mul(.008).add(vec2(.002,-.006).mul(t)))
 let g=texture(surf,p.mul(.52).add(t.mul(.071)))
 let waves=a.xy.sub(.5).add(b.xy.sub(.5).mul(.71)).add(g.xy.sub(.5).mul(.34)).add(c.xy.sub(.5).mul(.6))
 waves=waves.mul(rain.mul(.33).add(.175)).mul(ss(35,700,D).mul(-.62).add(1))
 let n=normalize(vec3(waves.x,1,waves.y)),r=reflect(dir,n)
 let facing=clamp(dot(n,dir).negate()),fres=pow(facing.oneMinus(),3.2)
 let tc=screenUV.mul(vec2(1,-1)).add(vec2(0,1))
 let uv1=clamp(tc.add(waves.mul(vec2(.015,.036))),.002,.998)
 let reflection=texture(mirror.texture,uv1).rgb.mul(.56)
 for(let i of [-1,1])reflection=reflection.add(texture(mirror.texture,uv1.add(vec2(.001,.0022).mul(i))).rgb.mul(.22))
 reflection=reflection.div(reflection.mul(.68).add(1))
 reflection=mix(reflection,air.mul(.75),ss(34,240,D).mul(.4))
 let shore=texture(coast,p.div(1536).add(.5).add(waves.mul(.003)))
 let sh=mix(.53,1,shadowOf(shade,P,1))
 let base=mix(vec3(.002,.036,.093),U.sea,ss(.03,.91,shore.r.mul(.63).add(c.z.mul(.12)).add(.12)))
 base=mix(base,vec3(.31,.79,.68),shore.g.mul(.76))
 let caustic=pow(a.w.mul(.5).add(b.w.mul(.5)),2).mul(.56).mul(shore.r)
 base=base.mul(c.z.mul(.43).add(.74).add(caustic)).mul(amb.mul(.67).add(light.mul(.34).mul(sh)))
 let glint=highlight(dot(r,sun),310).mul(1.78).add(highlight(dot(r,sun),62).mul(.24))
 let spray=p.sub(U.wake.xz),along=dot(spray,U.wakeDir.xz),side=abs(dot(spray,vec2(U.wakeDir.z,U.wakeDir.x.negate())))
 let wake=ss(0,1.8,side).mul(ss(1,4.6,side.add(along.mul(.064))).oneMinus()).mul(ss(-44,-12,along)).mul(ss(8,13,along).oneMinus()).mul(U.wake.y)
 let foam=ss(.25,.97,a.b.mul(.37).add(b.b.mul(.39)).add(g.w.mul(.25)).add(c.w.mul(.06)))
 foam=foam.mul(U.wide.mul(-.96).add(1)).mul(clamp(shore.g.mul(.42).add(wake.mul(.84)).add(ss(.52,.76,c.z).mul(rain.mul(.74).add(.045)))))
 let ripple=fract(p.mul(1.81)).sub(.5),seed=fract(sin(dot(T.floor(p.mul(1.81)),vec2(29.3,13.77))).mul(726.71))
 let age=fract(t.mul(2.78).add(seed))
 let ring=ss(.007,.03,abs(length(ripple).sub(age.mul(.36)))).oneMinus().mul(age.oneMinus()).mul(ss(.9,.99,seed)).mul(ss(2,38,D).oneMinus()).mul(rain)
 foam=clamp(foam.add(ring.mul(.64)))
 let chart=mix(vec3(.012,.126,.186),vec3(.044,.36,.399),ss(.09,.88,shore.r))
 chart=mix(chart,vec3(.18,.558,.505),shore.g.mul(.77))
 let depthline=abs(fract(shore.r.mul(10)).sub(.5))
 chart=chart.add(ss(.017,.057,depthline).oneMinus().mul(.019)).mul(c.z.mul(.13).add(.91))
 chart=chart.mul(amb.mul(.69).add(light.mul(.28).mul(sh)).add(.164))
 base=mix(base,chart,U.wide)
 base=base.mul(rain.mul(n.x.mul(1.8).add(n.z.mul(1.4))).add(1).max(.12))
 let waterView=ss(9,31,C.y).mul(ss(49,135,D)).mul(.88).oneMinus()
 let col=mix(base,reflection,clamp(fres.mul(.57).add(.12).mul(waterView).mul(U.wide.oneMinus().mul(rain.mul(-.56).add(1))))).add(light.mul(sh).mul(glint).mul(U.wide.mul(-.994).add(1).mul(rain.mul(-.92).add(1))))
 col=mix(col,amb.add(light.mul(.52)).mul(.94),foam)
 return vec4(fog(col,D.mul(.62)),1)
}
export async function lighting(scene,mobile){
 low=mobile
 let loader=new THREE.TextureLoader()
 ;[grain,surf,coast,dawn,storm,star,dropsTex]=await Promise.all(['grain.webp','surf.webp','lagoon.webp','dawn.webp','rain.webp','star.png','drops.png'].map(async path=>{
  let a=await loader.loadAsync(path);a.flipY=false;a.wrapS=a.wrapT=THREE.RepeatWrapping;return a
 }))
 shade=makeShadow(low?1024:3072,low?1024:3072);mirror=rtOf();rt=rtOf(1,1,low/*ps+*/&&!self.__ps/*ps-*/?0:4);bloom=rtOf()
 paint=mat(surface,{side:THREE.DoubleSide})
 sky=new THREE.Mesh(new THREE.SphereGeometry(3400,48,24),mat(()=>vec4(skyColor(normalize(P.sub(C))),1),{side:THREE.BackSide,depthWrite:false}))
 sky.renderOrder=999
 let grid=new THREE.PlaneGeometry(2,2,low?90:176,low?90:176),verts=grid.attributes.position
 function spacing(x){return x*11+x**3*112+x**11*3250}
 for(let i=0;i<verts.count;i++)verts.setXYZ(i,spacing(verts.getX(i)),spacing(verts.getY(i)),0)
 let waterMat=mat(water)
 waterMat.positionNode=Fn(()=>{
  let p=T.positionLocal,x=p.x.add(U.eye.x),z=U.eye.y.sub(p.y)
  let h=sin(x.mul(.87).add(z.mul(.34)).add(t.mul(2.24))).mul(.55)
  h=h.add(sin(x.mul(.18).sub(z.mul(.64)).sub(t.mul(1.84))).mul(.7))
  h=h.add(sin(x.mul(1.32).add(z.mul(1.66)).add(t.mul(3.3))).mul(.24))
  return vec3(p.xy,h.mul(rain.mul(.225).add(.045)).mul(U.wide.oneMinus()).mul(ss(39,129,length(p.xy)).oneMinus()))
 })()
 sea=new THREE.Mesh(grid,waterMat);sea.rotation.x=-Math.PI/2;sea.frustumCulled=false
 scene.add(sky,sea)
 let tex=(r,u)=>texture(r.texture,u).rgb
 blur=quad(()=>{
  let u=uv(),l=tex(rt,u)
  return vec4(l.mul(ss(.76,2.5,max(l.r,max(l.g,l.b)))),1)
 })
 post=quad(()=>{
  let u=uv(),p=u.sub(.5),r=dot(p,p),col=tex(rt,u)
  let glow=vec3(0)
  for(let i=0;i<15;i++){
   let a=i*2.4,k=.002+.011*Math.sqrt(i/15)
   glow=glow.add(tex(bloom,u.add(vec2(Math.cos(a)*k*.58,Math.sin(a)*k))))
  }
  col=col.add(glow.mul(.006)).mul(r.mul(-.72).add(1.1))
  let streak=vec2(u.x.add(u.y.mul(.19)),u.y).mul(vec2(2,.08)).sub(vec2(0,.84).mul(t))
  let drops=texture(dropsTex,vec2(u.x.add(u.y.mul(.178)),u.y).mul(vec2(1.24,.88)).sub(vec2(.073,1.6).mul(t))).r.mul(.39)
  drops=drops.add(texture(dropsTex,vec2(u.x.add(u.y.mul(.204)),u.y).mul(vec2(2.1,1.7)).sub(vec2(.087,2.3).mul(t))).r.mul(.18)).mul(rain)
  let glassX=abs(p.x.mul(U.eye.z).mul(2.742).add(.206))
  let pane=ss(.076,.11,glassX).mul(ss(1.06,1.114,glassX).oneMinus()).mul(ss(-.136,-.118,p.y)).mul(ss(.24,.26,p.y).oneMinus())
  col=col.add(drops.mul(mix(1,pane,U.inside))).add(flash.mul(.3))
  col=col.mul(col.mul(2.51).add(.03)).div(col.mul(col.mul(2.43).add(.59)).add(.14))
  return vec4(col.add(dither().sub(.5).mul(.007)),1)
 })
}
// Soft steam and sparks. Quads are rebuilt on the CPU, so a few hundred cost almost nothing.
export function puffs(n){
 let g=new THREE.BufferGeometry(),ix=[]
 for(let i=0;i<n;i++)ix.push(i*4,i*4+1,i*4+2,i*4+2,i*4+1,i*4+3)
 for(let [k,w] of [['position',3],['puff',4],['tone',2]]){let a=new THREE.BufferAttribute(new Float32Array(n*4*w),w);a.setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,a)}
 g.setIndex(ix);g.setDrawRange(0,0)
 let m=new THREE.Mesh(g,mat(()=>{
  let a=T.attribute('puff','vec4'),k=T.attribute('tone','vec2'),r=length(a.xy)
  let q=a.xy.mul(.052).add(vec2(a.w.mul(7.31),a.w.mul(3.77))),n1=noise(q).r.sub(.5),n2=noise(q.mul(2.7).add(.37)).g.sub(.5)
  let body=ss(.16,1,r.add(n1.mul(.62)).add(n2.mul(.4))).oneMinus()
  let up=clamp(a.y.mul(.5).add(.5).add(n1.mul(.5)))
  let toSun=highlight(dot(normalize(P.sub(C)),sun).max(0),6)
  let col=amb.mul(up.mul(.42).add(.78)).add(light.mul(up.mul(.3).add(.12).add(toSun.mul(.36)))).mul(vec3(1,.985,.97)).mul(k.y)
  let ember=vec3(6,2.7,.62)
  let c=mix(fog(col,length(P.sub(C))),ember,k.x)
  return vec4(c,a.z.mul(mix(body,ss(.1,1,r).oneMinus(),k.x)))
 },{transparent:true,depthWrite:false,side:THREE.DoubleSide}))
 m.frustumCulled=false;m.renderOrder=5;return m
}
export function resize(w,h){
 rt.setSize(w,h);mirror.setSize(w*(low?.32:.55)|0,h*(low?.32:.55)|0);bloom.setSize(w>>2,h>>2)
}
const styles=[
 [[-.79,.132,-.606],[1.65,.94,.58],[.53,.42,.52],[.64,.35,.35],[.018,.52,.59]],
 [[-.39,.74,-.56],[1.32,1.12,.89],[.52,.62,.72],[.5,.79,1],[.009,.46,.49]],
 [[-.67,.24,-.71],[.22,.35,.64],[.092,.146,.29],[.023,.061,.15],[.016,.43,.73]],
 [[-.38,.52,-.75],[.33,.4,.53],[.25,.35,.45],[.135,.187,.231],[.052,.52,.54]]
]
export function film(R,scene,cam,tm,style,y,target,train,wide,cab){
 let preset=styles[style]
 ;[sun,light,amb,air,U.sea].forEach((n,i)=>n.value.fromArray(preset[i]))
 sun.value.normalize();day.value=+(style===1);dark.value=+(style===2);rain.value=+(style===3)
 t.value=tm;level.value=y;sea.position.set(cam.position.x,y,cam.position.z)
 U.eye.value.set(cam.position.x,cam.position.z,cam.aspect*.87);U.inside.value=+!!cab
 flash.value=rain.value*(Math.pow(Math.max(0,Math.cos(tm*.95)),320)*.48+Math.pow(Math.max(0,Math.cos(tm*.95-.23)),800)*.35)
 U.wide.value=+wide;U.fog.value=(wide?.000081:train?.00112:.00069)*(style===3?1.65:1)
 U.wake.value.copy(target);U.wake.value.y=train?.v?Math.min(1,train.v/10)*Math.max(0,1.9-target.y+y):0
 U.wakeDir.value.set(train?.dx||1,0,train?.dz||0)
 let extent=wide?550:94,{x,z}=target
 let pts=[]
 for(let i of [-extent,extent])for(let j of [-extent,extent])for(let k of [0,42])pts.push([x+i,k,z+j])
 fitShadow(shade,pts)
 shade.bias.value=wide?.00049:.00024
 let mountains=scene.userData.horizon
 mountains.visible=false
 let mist=scene.userData.mist,misty=mist?.visible;if(mist)mist.visible=false
 sky.visible=sea.visible=false;scene.overrideMaterial=depth
 if(!wide||lastShadow!==style||tm-shadowTime>.044){
  R.setRenderTarget(shade.rt);R.render(scene,shade.cam)
  lastShadow=wide?style:-1;shadowTime=tm
 }
 scene.overrideMaterial=null
 mountains.visible=true;sky.visible=true;if(mist)mist.visible=misty
 camera.copy(cam);camera.position.y=2*y-cam.position.y
 let d=cam.getWorldDirection(new THREE.Vector3());d.y*=-1;camera.lookAt(camera.position.clone().add(d))
 sky.position.copy(camera.position)
 if(!wide){R.setRenderTarget(mirror);R.render(scene,camera)}
 sky.position.copy(cam.position);sea.visible=true
 if(cab)cab.visible=true
 R.setRenderTarget(rt);R.render(scene,cam)
 if(cab)cab.visible=false
 R.setRenderTarget(bloom);blur.render(R);R.setRenderTarget(null);post.render(R)
}
