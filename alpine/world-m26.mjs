import * as T from './vendor/three.webgpu.js'
import {vec2,vec3,float,texture,uv,positionWorld,cameraPosition,normalWorld,uniform,mix,smoothstep,dot,normalize,length,abs,max,min,pow,fract,sin,exp,sqrt,clamp,attribute} from './vendor/three.tsl.js'
import {random,clamp as sat} from './physics-m26.mjs'
const v=(x,y,z)=>new T.Vector3(x,y,z)
export const U={light:uniform(v(.4,.12,-1)),high:uniform(v(.2,.45,.71)),haze:uniform(v(.96,.83,.69)),snow:uniform(v(1,.94,.86)),blue:uniform(v(.4,.57,.76)),glow:uniform(v(1,.52,.23)),night:uniform(0),storm:uniform(0),time:uniform(0),wind:uniform(0),fog:uniform(.00022)}
const {light,high,haze,snow,blue,glow,night,storm,time,fog}=U
let grain,rock,field
export async function load(){
 let loader=new T.TextureLoader()
 ;[grain,rock,field]=await Promise.all([loader.loadAsync('detail.jpg'),loader.loadAsync('ridge.jpg'),fetch('ridge.bin').then(x=>x.arrayBuffer()).then(x=>new Int16Array(x))])
 grain.wrapS=grain.wrapT=T.RepeatWrapping;grain.anisotropy=2;rock.flipY=false
}
export function weather(n,s){
 const colors=[
 [[-.079,.073,-1],[.135,.31,.53],[.94,.78,.70],[1.04,.91,.795],[.42,.567,.762],[1,.34,.135]],
 [[-.68,.56,-1],[.035,.33,.64],[.78,.905,.965],[.99,.976,.95],[.45,.637,.85],[.77,.91,1]],
 [[.37,.24,-1],[.018,.036,.143],[.233,.351,.548],[.57,.776,.95],[.18,.30,.51],[.26,.52,.81]]
 ][n]
 ;[light,high,haze,snow,blue,glow].forEach((u,i)=>u.value.set(...colors[i]))
 light.value.normalize()
 if(s){
  high.value.lerp(haze.value,.56);snow.value.lerp(blue.value,.32);glow.value.multiplyScalar(.31)
 }
 storm.value=+s;night.value=+(n===2);fog.value=s?.00047:.000183
}
const P=positionWorld,ray=P.sub(cameraPosition),dir=normalize(ray),dist=length(ray),ang=length(dir.sub(light))
const halo=glow.mul(exp(ang.mul(-4)).mul(.33).add(exp(ang.mul(-19)).mul(.54)).add(exp(ang.mul(-60)).mul(1.02)))
const air=haze.add(glow.mul(exp(ang.mul(-4.1)).mul(.33)))
const tex=q=>texture(grain,q)
function layer(color){
 const mat=new T.MeshBasicNodeMaterial()
 mat.colorNode=pow(max(color,vec3(.001)),vec3(2.2));mat.fog=false;return mat
}
function sky(){
 const y=max(dir.y.add(.153),0),p=dir.xz.div(y.add(.09)).mul(.143).add(vec2(time.mul(.001),0))
 const wisps=tex(p.mul(vec2(.4,1.6))).g.mul(.8).add(tex(p.mul(2.1)).r.mul(.35))
 let color=mix(haze,high,smoothstep(-.053,.68,y))
 color=mix(color,snow,smoothstep(.52,.86,wisps).mul(.52).mul(smoothstep(0,.2,y)))
 const stars=pow(tex(dir.xy.mul(.69)).r,19).mul(night).mul(1.05)
 const curtain=tex(vec2(dir.x.mul(.314).add(time.mul(.001)),.24)).r
 const band=dir.y.sub(.32).add(sin(dir.x.mul(6)).mul(.085)).add(curtain.mul(.059))
 const aurora=exp(abs(band).mul(-9.2)).mul(curtain).mul(night).mul(float(1).sub(storm.mul(.86)))
 color=color.add(aurora.mul(vec3(.07,.45,.31)))
 color=mix(color,vec3(1.11,.78,.56),exp(ang.mul(-6)).mul(float(1).sub(night)).mul(.84))
 color=color.add(halo.mul(.52)).add(stars).add(float(1).sub(smoothstep(.012,.016,ang)).mul(vec3(1,1,.94)).mul(float(1).sub(storm.mul(.86))))
 color=mix(color,vec3(1,.87,.68),float(1).sub(smoothstep(.024,.092,ang)).mul(float(1).sub(night)).mul(float(1).sub(storm)))
 color=mix(color,vec3(1,.989,.95),float(1).sub(smoothstep(.013,.018,ang)).mul(float(1).sub(storm)))
 const mat=layer(color);mat.side=T.BackSide;mat.depthWrite=false
 const mesh=new T.Mesh(new T.SphereGeometry(13400,48,32),mat)
 mesh.renderOrder=20;mesh.frustumCulled=false;return mesh
}
function mountainMaterial(){
 const t=texture(rock,uv()),xz=t.rg.mul(2).sub(1),y=sqrt(max(float(1).sub(dot(xz,xz)),0)),N=normalize(vec3(xz.x,y,xz.y))
 const fine=tex(uv().mul(21)),n=fine.b.sub(.5)
 const white=smoothstep(.52,.78,y.add(n.mul(.46)).add(t.b.sub(.6).mul(.24)))
 const lum=smoothstep(-.06,.53,dot(N,light).add(n.mul(.12)))
 const albedo=mix(vec3(.196,.213,.249).add(fine.r.mul(.16)),vec3(1),white)
 const col=mix(blue.mul(.84),snow,lum).mul(albedo).mul(t.b.mul(.55).add(.605))
 const veil=exp(dist.mul(fog).mul(-.69)).mul(smoothstep(-1490,-480,P.y)).mul(smoothstep(-.52,-.08,dir.y))
 return layer(mix(air,col,veil))
}
function range(m,far,low,mat){
 let L=far?13700:6100,size=low?128:far?128:256
 let g=new T.PlaneGeometry(L,L,size,size).rotateX(-Math.PI/2),a=g.attributes.position,w=g.attributes.uv
 for(let j=0;j<=size;j++)for(let i=0;i<=size;i++){
  let index=(size-j)*(size+1)+i,h=field[j*512/size*513+i*512/size]/21000
  w.setXY(index,i/size,j/size);a.setZ(index,(.5-j/size)*L)
  a.setY(index,L*(h*(far?.252:.211)-(far?.127:.172)))
 }
 let b=new T.Mesh(g,mat);b.renderOrder=far?4:3
 b.position.set((far?-640:460)+Math.sin(m.i*2.1)*(far?1900:970),0,-(far?8950:4350)-m.len*.21)
 return b
}
function stamp(w,h){
 const canvas=document.createElement('canvas');canvas.width=w;canvas.height=h
 const t=new T.CanvasTexture(canvas);t.flipY=false
 return {ctx:canvas.getContext('2d'),t}
}
const shade=stamp(512,6144),live=stamp(256,256)
export function caster(items){
 let c=shade.ctx
 c.fillStyle='#000';c.fillRect(0,0,512,6144)
 c.fillStyle='#fff'
 for(let [x,d,r,tree,h] of items){
  if(tree==='span'){c.globalAlpha=.5;c.fillRect((x-h/2)*2+256,(d-8)*2+128,h*2,8);continue}   // 桥的影子
  let dx=-light.value.x,dz=-1,sz=tree===2?h:tree?r*3.9:r*1.35
  c.save();c.translate(x*2+256,d*2+128);c.rotate(Math.atan2(dz,dx))
  c.scale(2,2);c.globalAlpha=.62
  c.beginPath()
  if(tree===true){
   c.moveTo(0,0)
   for(let k=0;k<55;k++){
    let t=k/55
    c.lineTo(sz*t,r*(1-t)*(.49+.74*Math.abs(Math.sin(k*16))))
   }
   for(let k=55;k>=0;k--){
    let t=k/55
    c.lineTo(sz*t,-r*(1-t)*(.47+.83*Math.abs(Math.cos(k*4))))
   }
  }else if(tree===2)c.rect(0,-.12,h,.24)
  else c.ellipse(sz*.58,0,sz*1.12,r*.974,0,0,Math.PI*2)
  c.fill()
  if(tree!==2){
   c.globalAlpha=.47;c.beginPath();c.ellipse(0,0,r*1.25,r*1.025,0,0,Math.PI*2);c.fill()
  }
  c.restore()
 }
 shade.t.needsUpdate=true
}
export function bodyShade(bones,m,fly){
 let c=live.ctx
 c.setTransform(1,0,0,1,0,0);c.fillStyle='black';c.fillRect(0,0,256,256)
 c.translate(128,78);c.scale(56,56);c.strokeStyle='white';c.lineCap='round'
 let center=foot.value,A=new T.Vector3(),B=new T.Vector3(),height=m.ground(center.x,-center.z)+center.y
 function project(p){
  let h=Math.max(0,p.y-height),ratio=1/Math.max(.52,light.value.y+m.s+.23)
  return [p.x-center.x-light.value.x*ratio*h,p.z-center.z-light.value.z*ratio*h]
 }
 if(fly)for(let wing of bones.wings){
  let pos=wing.geometry.attributes.position
  let boundary=i=>c.lineTo(...project(A.fromBufferAttribute(pos,i).applyMatrix4(wing.matrixWorld)))
  c.beginPath()
  for(let j=0;j<=48;j+=3)boundary(j)
  for(let j=2;j<=26;j+=2)boundary(j*49+48)
  for(let j=48;j>=0;j-=3)boundary(26*49+j)
  for(let j=26;j>=0;j-=2)boundary(j*49)
  c.closePath();c.fillStyle='white';c.fill()
 }
 for(let [node,u,v,r] of bones){
  A.copy(u).applyMatrix4(node.matrixWorld);B.copy(v).applyMatrix4(node.matrixWorld)
  c.lineWidth=r;c.beginPath();c.moveTo(...project(A));c.lineTo(...project(B));c.stroke()
 }
 live.t.needsUpdate=true
}
export const foot=uniform(v(0,0,0)),turn=uniform(0),flying=uniform(0)
function snowMaterial(m){
 const a=tex(P.xz.mul(.031)),b=tex(P.xz.mul(.46)),c=tex(P.xz.mul(2.71)),d=tex(P.xz.mul(.006))
 const noise=a.g.mul(.12).add(b.g.mul(.063)).add(c.r.mul(.052)).add(d.b.mul(.22)).sub(.227)
 const N=normalWorld
 const slope=dot(N,light).add(noise.mul(.66)).add(.151)
 const incidence=smoothstep(-.21,.39,slope).mul(.52).add(clamp(slope).mul(.42))
 const rim=pow(max(dot(normalize(light.sub(dir)),N),0),24).mul(.136)
 const wind=tex(vec2(P.x.add(P.z.mul(.27)).mul(.036),P.z.mul(.104))).g.sub(.5)
 const grainy=b.b.sub(.5).mul(.066).add(c.g.sub(.5).mul(.12)).add(tex(P.xz.mul(5.21)).r.sub(.5).mul(.112))
 const streak=wind.mul(.063).add(a.b.sub(.5).mul(.066)).add(grainy)
 const ridges=sin(P.z.mul(3.99).add(P.x.mul(2.7)).add(a.r.mul(13))).mul(.015).mul(a.b)
 const tint=mix(blue,snow,incidence).add(ridges).add(rim.mul(glow)).add(noise.mul(.39)).add(streak)
 const rough=attribute('edge','float')
 const stone=smoothstep(.66,.77,rough.add(noise.mul(2.8)).add(a.r.sub(.5).mul(.26)))
 let col=mix(tint,tint.mul(a.b.mul(.29).add(c.r.mul(.15)).add(.127)),stone)
 if(m.i===9||m.i===6){
  // Wind scoured ice in the river bed and across the exposed steps.
  const low=m.i===9?float(.42):float(.56)
  const ice=smoothstep(low,low.add(.19),a.b.mul(.46).add(d.r.mul(.55)).add(sin(P.z.mul(.22)).mul(m.i===6?.083:.021)))
  const reflected=pow(max(dot(normalize(light.sub(dir)),N),0),47)
  const seam=pow(float(1).sub(abs(sin(P.z.mul(.34).add(P.x.mul(.59)).add(a.g.mul(12)).add(b.b.mul(.81))))),18)
  col=mix(col,col.mul(vec3(.38,.68,.87)).add(reflected.mul(.43)).add(seam.mul(.112)),ice.mul(.82))
 }
 const sparkle=pow(c.g,10).mul(.415).mul(float(1).sub(smoothstep(2,28,dist)))
 const delta=P.xz.sub(foot.xz),along=delta.y.sub(min(foot.y.mul(.053),.78)),across=delta.x.add(delta.y.mul(light.x)).sub(turn.mul(.37))
 
 const contact=exp(length(vec2(delta.x.mul(2.6),delta.y)).mul(-1.9)).mul(exp(foot.y.negate()))
 const mapUV=P.xz.mul(vec2(.00390625,-.000325520833)).add(vec2(.5,.02083333))
 const dynamic=texture(live.t,vec2(across.add(turn.mul(.37)).sub(along.mul(light.x)).sub(min(foot.y.mul(.2),1.12).mul(light.x.mul(1.3))),along).mul(.21875).add(vec2(.5,.3046875))).bias(min(foot.y.mul(.5),3)).r
 const mask=texture(shade.t,mapUV).r.mul(.38).add(dynamic.mul(.325).mul(exp(foot.y.mul(-.06)))).add(contact.mul(.21))
 col=col.mul(vec3(1).sub(vec3(1.18,.87,.52).mul(mask))).add(sparkle).add(glow.mul(exp(ang.mul(-6))).mul(.037))
 return layer(mix(air,col,exp(dist.mul(fog).mul(-2.4))))
}
function slope(m,low,world,material){
 const panels=[]
 world.userData.focus=d=>{
  for(let {start,close,far} of panels){
   let delta=Math.abs(d-start-72)
   close.visible=delta<236
   far.visible=!close.visible&&delta<1420
  }
 }
 let indices=[]

 let s=low?1.8:1,cols=low?112:176,rows=low?82:144
 for(let start=-72;start<m.len+430;start+=144){
  let g=new T.PlaneGeometry(1,1,cols,rows).rotateX(-Math.PI/2),a=g.attributes.position,e=new Float32Array(a.count)
  for(let j=0;j<=rows;j++){
   let d=start+j/rows*144,c=m.center(d)
   for(let i=0;i<=cols;i++){
    let u=i/cols*2-1,offset=u*76+Math.pow(u,15)*444,r=Math.abs(offset),x=c+offset
    let h=m.base(x,d),f=sat((r-43)/93),roll=sat((d-m.len-10)/320)
    let edge=Math.sin(x*.088+d*.062)+Math.sin(.159*d-.112*x)+.56*Math.sin(.393*x-.17*d)
    h+=f*(edge*3.15-r*.94)-roll*roll*440
    if(m.i===1||m.i===3)h-=f*r*.32
    let idx=(rows-j)*(cols+1)+i
    a.setXYZ(idx,x,h,-d);e[idx]=sat((r-32)/59)+Math.min(.3,f*edge*.157)
   }
  }
  g.setAttribute('edge',new T.BufferAttribute(e,1));g.computeVertexNormals()
  let close=new T.Mesh(g,material)
  let coast=new T.BufferGeometry()
  for(let [key,attr] of Object.entries(g.attributes))coast.setAttribute(key,attr)
  if(!indices.length){
   for(let j=0;j<rows;j+=2)for(let i=0;i<cols;i+=2){
    let q=j*(cols+1)+i,h=2*(cols+1)
    if(j===0)indices.push(q,q+h,q+1,q+1,q+h,q+2)
    else indices.push(q,q+h,q+2)
    if(j===rows-2)indices.push(q+h,q+h+1,q+2,q+h+1,q+h+2,q+2)
    else indices.push(q+h,q+h+2,q+2)
   }
  }
  coast.setIndex(indices)
  let far=new T.Mesh(coast,material)
  world.add(close,far);panels.push({start,close,far})
 }
}
function cloudbank(m){
 const q=P.xz.mul(.00034).add(vec2(time.mul(.00081),0))
 const a=tex(q).r.mul(.6).add(tex(q.mul(2.4)).b.mul(.26)).add(tex(q.mul(7.5)).r.mul(.14))
 const c=mix(blue,snow,smoothstep(.2,.78,a))
 let mat=layer(mix(c,air,smoothstep(600,5900,dist)));mat.forceSinglePass=true
 mat.side=T.DoubleSide;mat.transparent=true;mat.opacityNode=smoothstep(.12,.56,a).mul(smoothstep(90,520,dist))
 const group=new T.Group()
 const floor=new T.PlaneGeometry(19600,19600,1,1).rotateX(-Math.PI/2)
 const under=new T.Mesh(floor,layer(mix(c.mul(.91),air,smoothstep(500,5800,dist))))
 under.position.y=Math.min(-1470,-m.s*m.len-390);under.renderOrder=6
 group.add(under)
 for(let i=0;i<3;i++){
  let g=new T.PlaneGeometry(17200,17200,180,180).rotateX(-Math.PI/2),p=g.attributes.position
  for(let j=0;j<p.count;j++)p.setY(j,-820+i*207+84*Math.sin(p.getX(j)*.005+i)*Math.sin(p.getZ(j)*.009)-Math.min(1200,(m.s-.111)*Math.abs(p.getZ(j))))
  group.add(new T.Mesh(g,mat))
 }
 return group
}
export function landscape(m,low){
 let world=new T.Group(),skyMesh=sky(),mat=mountainMaterial()
 world.add(skyMesh,range(m,false,low,mat),range(m,true,low,mat),cloudbank(m))
 slope(m,low,world,snowMaterial(m))
 return world
}

// 跳台:和雪坡同一套光,贴红色箭头
export function deckMaterial(map){
 const c=texture(map,uv()).rgb,lum=smoothstep(-.21,.39,dot(normalWorld,light).add(.15)).mul(.52).add(clamp(dot(normalWorld,light).add(.15)).mul(.42))
 const mat=layer(mix(air,mix(blue,snow,lum.add(.1)).mul(c),exp(dist.mul(fog).mul(-2.4))));mat.side=T.DoubleSide;return mat
}
// 雪面上喷的弯线。贴近镜头的一截淡掉,免得竖屏里一大块蓝
export function dyeMaterial(){
 const mat=layer(mix(air,mix(vec3(.03,.33,.86),vec3(.26,.62,1),night),exp(dist.mul(fog).mul(-2.4))))
 mat.transparent=true;mat.depthWrite=false;mat.side=T.DoubleSide;mat.opacityNode=smoothstep(4.5,12,dist).mul(.8);return mat
}
export function rockMaterial(){
 let albedo=attribute('color','vec3')
 let st=P.xz.add(vec2(P.y.mul(.72),P.y.mul(.44)))
 let a=tex(st.mul(.133)),b=tex(st.mul(.556)),fine=tex(st.mul(1.62))
 let stratum=b.b.mul(.31).add(a.r.mul(.81)).add(fine.g.mul(.22))
 let lum=smoothstep(-.06,.63,dot(normalWorld,light).add(stratum.sub(.6).mul(.21)))
 let w=smoothstep(.38,.57,albedo.b.add(stratum.sub(.66).mul(.49)))
 let base=mix(vec3(.09,.12,.15).add(stratum.mul(.36)),vec3(.925).add(a.r.mul(.12)),w)
 let hue=mix(blue.mul(.88),snow,lum).mul(base).mul(stratum.mul(.14).add(.884))
 return layer(mix(air,hue,exp(dist.mul(-.0023))))
}
