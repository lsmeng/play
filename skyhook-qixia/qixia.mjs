// 第一座城区「栖霞坊」:楼阁、石柱、树、平台、灯和机关。位置和第一版一致,只换样子。
import * as T from './vendor/three.webgpu.js'
import {attribute,texture3D,output,atan,hash,int,vec2,vec3,vec4,float,mix as mixn,texture,normalMap,normalLocal,positionGeometry,normalGeometry,positionWorld,cameraPosition,uniform,uv,smoothstep,sin,cos,time,Fn,interleavedGradientNoise,screenCoordinate,normalWorldGeometry,normalViewGeometry,positionViewDirection,normalView,specularColor,specularColorBlended,specularF90} from './vendor/three.tsl.js'
import {random} from './route.mjs'
import {clamp,mix,pos} from './sim.mjs'
import {A} from './assets.mjs'
import {SUN,haze,sky} from './air.mjs'
import {map,grid,mesh,group,pi,tau,V} from './city.mjs'

const col=new T.Color(),lin=c=>col.set(c),dummy=new T.Object3D,M=new T.Matrix4,q0=new T.Quaternion,up=V(0,1,0),tv=V(),sp=new T.Sphere,fr=new T.Frustum
const NEUTRAL=[.36,.36,.36],tone=c=>{lin(c);return [col.r,col.g,col.b]}
// ---------- 旗子的布:画一张,红 = 布面深浅,绿 = 金线花纹。左半长幡,右上小旗,右下素布 ----------
function cloth(){
 const c=document.createElement('canvas');c.width=c.height=1024;const x=c.getContext('2d'),r=random(77);x.fillStyle='#c80000';x.fillRect(0,0,1024,1024)
 for(let i=0;i<5200;i++){const v=r();x.fillStyle=`rgba(${v>.5?255:90},0,0,${.012+.03*r()})`;const a=r()*1024,b=r()*1024;v>.25?x.fillRect(a,b,1.5,30+r()*150):x.fillRect(a,b,30+r()*120,1.5)}
 for(let i=0;i<34;i++){const a=r()*1024,b=r()*1024,g=x.createRadialGradient(a,b,0,a,b,60+r()*130);g.addColorStop(0,'rgba(70,0,0,.20)');g.addColorStop(1,'rgba(70,0,0,0)');x.fillStyle=g;x.fillRect(0,0,1024,1024)}
 x.globalCompositeOperation='lighter';x.strokeStyle=x.fillStyle='#00e000'
 const box=(X,Y,W,H,m,w)=>{x.lineWidth=w;x.strokeRect(X+m,Y+m,W-2*m,H-2*m);x.lineWidth=w*.4;x.strokeRect(X+m*2.1,Y+m*2.1,W-4.2*m,H-4.2*m)}
 const cloud=(X,Y,k)=>{ // 祥云:三瓣云头,里面各一道卷,底下两条往外飘的云尾
  x.lineWidth=4.2*k;x.lineCap='round';const P=(a,b)=>[X+a*k,Y+b*k]
  x.beginPath();x.moveTo(...P(-44,14));x.arc(...P(-34,-2),17*k,2.2,5.6);x.arc(...P(0,-14),24*k,3.5,5.93);x.arc(...P(34,-2),17*k,3.83,7.2);x.stroke()
  for(const j of [-1,1]){x.beginPath();x.moveTo(...P(j*76,4));x.quadraticCurveTo(...P(j*58,22),...P(j*30,17));x.quadraticCurveTo(...P(j*8,12),...P(0,18));x.stroke()
   x.beginPath();for(let t=0;t<=1;t+=.05){const a=j>0?Math.PI*(1.1+t*1.5):Math.PI*(-.1-t*1.5),r=10-7*t;x.lineTo(...P(j*33+Math.cos(a)*r,-1+Math.sin(a)*r))}x.stroke()}
  x.beginPath();for(let t=0;t<=1;t+=.05){const a=Math.PI*(1+t*1.7),r=14-10*t;x.lineTo(...P(Math.cos(a)*r,-11+Math.sin(a)*r))}x.stroke()}
 box(0,0,512,1024,20,12);x.font='190px brush';x.textAlign='center';x.textBaseline='middle';x.save();x.scale(1,.62)
 for(let i=0;i<3;i++)x.fillText('栖霞坊'[i],256,430+i*330);x.restore();cloud(256,135,1.9);cloud(256,905,1.9)
 box(512,0,512,512,24,16);x.font='250px brush';x.fillText('霞',768,262)
 x.globalCompositeOperation='source-over'
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t
}
// ---------- 匾上的字:四块,从右往左写 ----------
const SIGNS=['栖霞坊','望云','听松','揽月']
function signs(){
 const c=document.createElement('canvas');c.width=512;c.height=768;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,768);x.fillStyle='#fff';x.font='150px brush';x.textAlign='center';x.textBaseline='middle'
 SIGNS.forEach((t,i)=>{const n=t.length,g=n>2?142:176;for(let k=0;k<n;k++)x.fillText(t[k],256+((n-1)/2-k)*g,96+192*i+6)})
 const t=new T.CanvasTexture(c);t.colorSpace=T.NoColorSpace;t.anisotropy=8;return t
}
// ---------- 描金:戗脊靠外一段、翘头和塔刹。加载后按贴图行和离中心的远近标一次 ----------
function gild(name){
 for(let k=0;k<3;k++){
  const g=A.geo[name+'@'+k];if(!g||g.attributes.gild)continue
  const u=g.attributes.uv.array,p=g.attributes.position.array,n=u.length/2,a=new Uint8Array(n*4),on=!['plinth','deck','under','bridge','gate','lantern'].includes(name);let far=0
  const ridge=i=>u[i*2+1]>.3318&&u[i*2+1]<.3557
  if(on)for(let i=0;i<n;i++)if(ridge(i))far=Math.max(far,Math.hypot(p[i*3],p[i*3+2]))
  for(let i=0;i<n;i++){const v=u[i*2+1];a[i*4]=on&&v>.3202&&v<.3319?255:on&&ridge(i)?255*clamp((Math.hypot(p[i*3],p[i*3+2])/far-.74)/.12,0,1):0}
  const ix=g.index.array;for(let i=0;i<ix.length;i+=3){const v=u[ix[i]*2+1];if((Math.abs(v-.1591)<4e-4||Math.abs(v-.2159)<4e-4)&&Math.abs(u[ix[i+1]*2+1]-v)<2e-5&&Math.abs(u[ix[i+2]*2+1]-v)<2e-5)for(let j=0;j<3;j++)a[ix[i+j]*4+1]=255}
  if(name==='under')for(let i=0;i<ix.length;i+=3){const [A_,B_,C_]=[ix[i],ix[i+1],ix[i+2]];if(u[A_*2+1]>.0156||u[B_*2+1]>.0156||u[C_*2+1]>.0156)continue;const q=[0,1,2].map(c=>p[B_*3+c]-p[A_*3+c]),w=[0,1,2].map(c=>p[C_*3+c]-p[A_*3+c]);if(Math.hypot(q[1]*w[2]-q[2]*w[1],q[2]*w[0]-q[0]*w[2],q[0]*w[1]-q[1]*w[0])>4)for(const v of [A_,B_,C_])a[v*4+1]=255} // 楼体芯子
  g.setAttribute('gild',new T.BufferAttribute(a,4,true))
 }
}
// ---------- 平台一侧开口:拿掉 −x 边中间那段栏杆,好接上挑出去的侧台 ----------
function opened(){
 for(let k=0;k<3;k++){
  const g=A.geo['deck@'+k];if(!g||A.geo['deckopen@'+k])continue
  const p=g.attributes.position.array,ix=g.index.array,keep=[],o=new T.BufferGeometry
  for(let i=0;i<ix.length;i+=3){let x=0,y=0,z=0;for(let j=0;j<3;j++){const v=ix[i+j]*3;x+=p[v]/3;y+=p[v+1]/3;z+=p[v+2]/3}if(!(x<-7.6&&y>.03&&Math.abs(z)<3.95))keep.push(ix[i],ix[i+1],ix[i+2])}
  for(const n in g.attributes)o.setAttribute(n,g.attributes[n]);o.setIndex(new T.BufferAttribute(new (ix.constructor)(keep),1));o.boundingBox=g.boundingBox;o.boundingSphere=g.boundingSphere;A.geo['deckopen@'+k]=o
 }
}
// ---------- 实例:每个网格一条交错缓冲,前 12 个数是矩阵三行,后 4 个是颜色和随机数 ----------
const I0=attribute('i0','vec4'),I1=attribute('i1','vec4'),I2=attribute('i2','vec4'),TINT=attribute('i3','vec4'),VC=attribute('col','vec4'),GILD=attribute('gild','vec4')
const place=bend=>Fn(()=>{
 const g=vec4(bend?bend(positionGeometry):positionGeometry,1),n=normalGeometry
 const a=vec3(I0.x,I1.x,I2.x),b=vec3(I0.y,I1.y,I2.y),c=vec3(I0.z,I1.z,I2.z),m=n.div(vec3(a.dot(a),b.dot(b),c.dot(c)))
 normalLocal.assign(vec3(I0.xyz.dot(m),I1.xyz.dot(m),I2.xyz.dot(m)).normalize())
 return vec3(I0.dot(g),I1.dot(g),I2.dot(g))
})()
// 石头和砖上的岁月:x = 往下淌的水渍,y = 成片的苔。用云海那张噪声,按世界坐标取
const weather=P=>{const a=texture3D(A.tex.fog,P.mul(vec3(.034,.0052,.034))),b=texture3D(A.tex.fog,P.mul(vec3(.019,.013,.019)).add(.37));return vec2(smoothstep(.40,.68,a.g.mul(.72).add(a.r.mul(.28))),smoothstep(.50,.70,b.g))}
class Batch{
 constructor(root,geo,mat,cap,layer=0){
  const g=new T.InstancedBufferGeometry;g.setIndex(geo.index);for(const k in geo.attributes)g.setAttribute(k,geo.attributes[k])
  this.a=new Float32Array(cap*16);this.b=new T.InstancedInterleavedBuffer(this.a,16);this.b.setUsage(T.DynamicDrawUsage)
  for(let i=0;i<4;i++)g.setAttribute('i'+i,new T.InterleavedBufferAttribute(this.b,4,i*4))
  g.instanceCount=0;this.cap=cap;this.n=0;this.s=0;this.tri=geo.index.count/3
  const o=this.m=new T.Mesh(g,mat);o.frustumCulled=false;o.matrixAutoUpdate=false;o.visible=false;o.receiveShadow=layer===0;if(layer){o.castShadow=true;o.layers.set(layer)}root.add(o)
 }
 copy(src,o){if(this.n>=this.cap)return;const a=this.a,k=this.n++*16;for(let i=0;i<16;i++)a[k+i]=src[o+i]}
 matrix(e,c,w){if(this.n>=this.cap)return;const a=this.a,k=this.n++*16;a[k]=e[0];a[k+1]=e[4];a[k+2]=e[8];a[k+3]=e[12];a[k+4]=e[1];a[k+5]=e[5];a[k+6]=e[9];a[k+7]=e[13];a[k+8]=e[2];a[k+9]=e[6];a[k+10]=e[10];a[k+11]=e[14];a[k+12]=c.r;a[k+13]=c.g;a[k+14]=c.b;a[k+15]=w}
 flush(){const o=this.m;o.visible=this.n>0;o.geometry.instanceCount=this.n;if(this.n){this.b.clearUpdateRanges();this.b.addUpdateRange(0,this.n*16);this.b.needsUpdate=true}}
}
// 一种部件:所有摆放位置 + 三档网格 + 投影网格
class Part{
 constructor(root,name,mat,far=1,solid=true,max=1e9){
  this.max=max;this.name=name;this.far=far;this.solid=solid;this.d=new Float32Array(16*64);this.c=[];this.n=0;this.s=0
  const L=this.L=[];for(let k=0;k<3;k++){const g=A.geo[name+'@'+k];if(g)L.push(new Batch(root,g,mat,k===0?96:k===1?256:640))}
  this.sphere=A.geo[name+'@0'].boundingSphere;this.cast=new Batch(root,A.geo[name+'@1']||A.geo[name+'@0'],mat,64,1)
 }
 add(x,y,z,sx=1,ry=0,tint=NEUTRAL,rnd=0,sy=sx,sz=sx){
  if((this.n+1)*16>this.d.length){const d=new Float32Array(this.d.length*2);d.set(this.d);this.d=d}
  const c=Math.cos(ry),s=Math.sin(ry),k=this.n*16,d=this.d,b=this.sphere.center,m=Math.max(sx,sy,sz)
  d[k]=c*sx;d[k+1]=0;d[k+2]=s*sz;d[k+3]=x;d[k+4]=0;d[k+5]=sy;d[k+6]=0;d[k+7]=y;d[k+8]=-s*sx;d[k+9]=0;d[k+10]=c*sz;d[k+11]=z;d[k+12]=tint[0];d[k+13]=tint[1];d[k+14]=tint[2];d[k+15]=rnd
  this.c[this.n++]={x:d[k]*b.x+d[k+2]*b.z+x,y:sy*b.y+y,z:d[k+8]*b.x+d[k+10]*b.z+z,r:this.sphere.radius*m,m}
 }
 cull(e,f){
  for(const b of this.L)b.n=0;this.cast.n=0
  for(let i=0;i<this.n;i++){
   const o=this.c[i],d=Math.hypot(o.x-e.x,o.y-e.y,o.z-e.z);if(d>this.max)continue
   if(this.solid&&Math.hypot(o.x-f.x,o.z-f.z)<46+o.r)this.cast.copy(this.d,i*16)
   sp.center.set(o.x,o.y,o.z);sp.radius=o.r;if(!fr.intersectsSphere(sp))continue
   const q=Math.max(0,d-o.r*.55)/(o.m*this.far),k=Math.min(q<42?0:q<140?1:2,this.L.length-1);this.L[k].copy(this.d,i*16)
  }
  for(const b of this.L)b.flush();this.cast.flush()
 }
}
export class Qixia{
 constructor(scene){
  const root=this.root=group(scene);this.scene=scene;this.parts={};this.sets={}
  const eye=this.eye=uniform(V()),near=this.approach=uniform(0)
  // 挡在镜头和主角之间的东西按网点镂空(和第一版同一个式子)
  const off=positionWorld.sub(eye),axis=cameraPosition.sub(eye),radius=off.xy.sub(axis.xy.mul(off.z.max(0).div(axis.z))).length()
  const cut=smoothstep(-1.8,-.35,off.z.add(near.mul(18))).mul(smoothstep(-1.1,-.76,off.y.add(near.mul(3)))).mul(smoothstep(2.35,4.6,radius.sub(near.mul(2.4))).oneMinus())
  const seen=cut.lessThanEqual(interleavedGradientNoise(screenCoordinate.xy))
  const near2=smoothstep(-1.8,-.35,off.z).mul(smoothstep(-1.2,-.9,off.y)).mul(smoothstep(.55,.95,radius).oneMinus()),seen2=near2.lessThanEqual(interleavedGradientNoise(screenCoordinate.xy)) // 人和小物件:只在真挡住主角时才镂空
  // 建筑
  const arch=new T.MeshStandardNodeMaterial({metalness:0,side:T.DoubleSide});{ // 双面:从下往上看时,中远档的屋顶背面不能透天
   const c=texture(A.tex.arch_c),k=texture(A.tex.arch_m),w=uv(),au=GILD.x
   // 花窗那几格:粗的木框和横竖棂,每扇、每面墙亮度不一样,底下亮上面暗
   const cu=w.x.div(.0859375),id=cu.floor(),fu=cu.fract(),fv=w.y.sub(.1016).div(.1718),bare=GILD.y,win=bare.oneMinus().mul(smoothstep(-.002,.002,fv)).mul(smoothstep(-.002,.002,fv.oneMinus())).mul(w.x.lessThan(.6015).select(1,0))
   const aa=fu.fwidth().max(.004).min(.2),av=fv.fwidth().max(.004).min(.2),bar=(x,c,r,s)=>smoothstep(float(r),s.add(r),x.sub(c).abs())
   const pane=bar(fu,0,.085,aa).mul(bar(fu,1,.085,aa)).mul(bar(fu,.5,.030,aa)).mul(bar(fv,0,.040,av)).mul(bar(fv,1,.040,av)).mul(bar(fv,.36,.018,av)).mul(bar(fv,.68,.018,av))
   const wall=atan(normalGeometry.x,normalGeometry.z).div(tau).mul(8).add(.5).floor(),h=x=>x.sin().mul(43758.5453).fract(),side=h(wall.mul(12.9898).add(TINT.w.mul(78.233))),leafy=h(id.mul(37.719).add(wall.mul(4.31)).add(TINT.w.mul(11.7)))
   const glow=mixn(.42,1.22,side.mul(side)).mul(mixn(.38,1.12,leafy)).mul(mixn(1.30,.58,fv.clamp(0,1)))
   const wood=mixn(vec3(1),mixn(vec3(.30,.20,.17),vec3(.62,.56,.52),pane),win)
   const base=mixn(c.rgb.mul(mixn(vec3(1),TINT.rgb.div(.36),VC.a)),vec3(.80,.47,.13).mul(c.g.mul(1.1).add(.35)),au).mul(wood).mul(mixn(.84,1.14,VC.b)).mul(mixn(.35,1,VC.r.mul(k.r)))
   const plank=smoothstep(.3044,.3050,w.y).mul(smoothstep(.3200,.3206,w.y).oneMinus()),across=normalGeometry.x.abs().greaterThan(.6).select(positionGeometry.z,positionGeometry.x).div(.26),seam=across.fract().sub(.5).abs(),board=vec3(.155,.058,.036).mul(c.rgb.dot(vec3(.3,.5,.2)).mul(1.5).add(.15)).mul(h(across.floor().mul(7.31)).mul(.45).add(.75)).mul(smoothstep(.455,.5,seam).oneMinus().mul(.8).add(.2)).mul(mixn(.35,1,VC.r))
   const stone=smoothstep(.3535,.3555,w.y).mul(smoothstep(.5195,.5215,w.y).oneMinus()),old=weather(positionWorld),mossy=c.rgb.mul(vec3(.50,.66,.30)).add(vec3(.004,.007,.002))
   const worn=mixn(base,mixn(base.mul(mixn(1.16,.46,old.x)),mossy,old.y.mul(.72)),stone)
   arch.colorNode=mixn(worn,board,plank.max(bare));arch.roughnessNode=mixn(k.g.max(mixn(.52,.80,VC.a)),float(.38),au);arch.metalnessNode=au.mul(.70);arch.normalNode=normalMap(texture(A.tex.arch_n));arch.maskNode=seen;arch.positionNode=place()
   arch.emissiveNode=mixn(base.mul(k.b).mul(bare.oneMinus()).mul(vec3(1,.80,.56)).mul(1.3),c.rgb.mul(vec3(1,.74,.44)).mul(k.b).mul(pane.mul(.95).add(.05)).mul(glow).mul(2.7),win).add(base.mul(vec3(1,.58,.26)).mul(VC.g.mul(2)))
  }
  // 挂索的大灯:绸面自己亮
  const lamp=new T.MeshStandardNodeMaterial({metalness:0});{
   const c=texture(A.tex.arch_c),k=texture(A.tex.arch_m),base=c.rgb.mul(mixn(vec3(1),TINT.rgb.div(.36),VC.a)).mul(mixn(.35,1,VC.r.mul(k.r)))
   lamp.colorNode=base;lamp.roughnessNode=k.g;lamp.normalNode=normalMap(texture(A.tex.arch_n));lamp.positionNode=place()
   {const f=normalView.dot(positionViewDirection).clamp(0,1).pow(1.6);lamp.emissiveNode=mixn(base.mul(.35),mixn(TINT.rgb.mul(vec3(1,.62,.42)),mixn(TINT.rgb,vec3(1,.90,.62),.40).mul(1.55),f).mul(c.g.mul(1.15).add(.12)).mul(1.9),k.b).mul(TINT.w)}
  }
  // 生活物件:算法同建筑,用自己的图集;cloth 布会摆,wings 翅膀会扇
  const things=A.tex.life_c?['plain','cloth','wings'].map(kind=>{
   const m=new T.MeshStandardNodeMaterial({metalness:0,side:kind==='plain'?T.FrontSide:T.DoubleSide}),c=texture(A.tex.life_c),k=texture(A.tex.life_m),base=c.rgb.mul(mixn(vec3(1),TINT.rgb.div(.36),VC.a)).mul(mixn(.88,1.10,VC.b)).mul(mixn(.30,1,VC.r.mul(k.r))),ph=I0.w.mul(1.7).add(I2.w)
   m.colorNode=base;m.roughnessNode=k.g;m.normalNode=normalMap(texture(A.tex.life_n));m.maskNode=seen2;m.emissiveNode=kind==='plain'?base.mul(k.b).mul(vec3(1,.80,.56)).mul(2.4).add(base.mul(vec3(1,.58,.26)).mul(VC.g.mul(2))):base.mul(.03)
   m.positionNode=place(kind==='cloth'?g=>{const a=time.mul(1.9).add(ph).add(g.x.mul(1.6)),w=VC.g;return g.add(vec3(sin(a.mul(.7)).mul(.05),0,sin(a).mul(.16).add(sin(a.mul(2.3).add(g.y.mul(3))).mul(.05)).add(.07)).mul(w))}:kind==='wings'?g=>{const a=time.mul(3.6).add(ph),glide=smoothstep(-.2,.5,sin(time.mul(.37).add(ph.mul(3))));return g.add(vec3(0,sin(a).mul(.55).mul(glide).add(.10),0).mul(VC.g))}:null);return m
  }):null
  // 岩石:整张图集 + 贴着世界坐标的细节
  const rock=new T.MeshStandardNodeMaterial({metalness:0,roughness:.92});{
   const c=texture(A.tex.rock_c),w=normalWorldGeometry.abs(),f=w.x.div(w.x.add(w.z).add(.001)),P=positionWorld.mul(.19)
   const d=A.tex.rockd_c?mixn(texture(A.tex.rockd_c,P.xy).rgb,texture(A.tex.rockd_c,P.zy).rgb,f).mul(2):vec3(1)
   const old=weather(positionWorld),flat=smoothstep(.42,.80,normalWorldGeometry.y),body=mixn(c.rgb.dot(vec3(.3,.55,.15)).mul(vec3(1.0,.985,.94)),c.rgb,.50).mul(1.12).mul(d).mul(mixn(1.22,.62,old.x))
   rock.colorNode=mixn(body,c.rgb.mul(vec3(.44,.56,.27)),flat.max(old.y.mul(.42)).mul(.75)).mul(mixn(.84,1.14,VC.b)).mul(mixn(.18,1,VC.r));rock.normalNode=normalMap(texture(A.tex.rock_n),vec2(1.9,1.9));rock.maskNode=seen;rock.positionNode=place()
  }
  // 枝叶:随风动,逆光透亮
  const leaf=new T.MeshStandardNodeMaterial({metalness:0,roughness:.8,side:T.DoubleSide,alphaTest:.4});leaf.setupSpecular=()=>{specularColor.assign(vec3(.006));specularColorBlended.assign(vec3(.006));specularF90.assign(.05)};{ // 叶片几乎不反光,免得逆光时边上糊一层太阳色
   const c=texture(A.tex.tree_c),ph=I0.w.mul(.37).add(I2.w.mul(.21))
   const wave=g=>{const k=VC.g.mul(2),a=time.mul(1.25).add(ph).add(g.y.mul(.35)),b=time.mul(4.7).add(ph).add(g.x.mul(2.1)).add(g.z.mul(1.7));return g.add(vec3(sin(a).add(.6),sin(b).mul(.35),cos(a.mul(.83))).mul(k.mul(.20))).add(vec3(sin(b),0,cos(b.mul(1.13))).mul(k.mul(.035)))}
   const back=positionViewDirection.negate().dot(this.sunView=uniform(V())).clamp(0,1).pow(3)
   const v=uv(),maple=smoothstep(.748,.752,v.y),needle=smoothstep(.498,.502,v.y).mul(maple.oneMinus()),trunk=smoothstep(.248,.2495,v.y).oneMinus().mul(smoothstep(.748,.7495,v.x).oneMinus()),bark=trunk.mul(smoothstep(.248,.2495,v.x).oneMinus())
   leaf.colorNode=vec4(c.rgb.mul(mixn(vec3(1),TINT.rgb.div(.36),VC.a)).mul(mixn(mixn(mixn(vec3(.50,.43,.40),vec3(.17,.110,.080),bark),vec3(.34,.46,.30),needle),vec3(.33,.105,.095),maple)).mul(mixn(.84,1.14,VC.b)).mul(mixn(.10,1,VC.r)),c.a);leaf.normalNode=normalViewGeometry
   leaf.emissiveNode=c.rgb.mul(mixn(mixn(vec3(1,.72,.44),vec3(.30,.42,.16),needle),vec3(.60,.115,.055),maple)).mul(VC.r.mul(VC.r)).mul(back.mul(.46).add(.015)).mul(trunk.oneMinus());leaf.maskNode=seen;leaf.positionNode=place(wave)
  }
  // 远山:比石柱更灰;快到视野尽头时按网点慢慢出现
  const peak=new T.MeshStandardNodeMaterial({metalness:0,roughness:.95});if(A.tex.peak_c){
   const c=texture(A.tex.peak_c),P=positionWorld,g1=texture3D(A.tex.fog,P.mul(vec3(.021,.017,.021))).g,g2=texture3D(A.tex.fog,P.mul(.083)).g
   // 顶上和台阶上长满树:深绿,疏密由两层噪声定
   const wood=smoothstep(.22,.55,normalWorldGeometry.y.add(g1.sub(.42).mul(1.6))).mul(smoothstep(.26,.48,g2.add(normalWorldGeometry.y.mul(.20)))).max(smoothstep(.002,.018,c.g.sub(c.r.max(c.b)))),stone=mixn(c.rgb.dot(vec3(.3,.55,.15)).mul(vec3(1.0,.985,.95)),c.rgb,.45).mul(.86)
   peak.colorNode=mixn(stone,vec3(.030,.040,.018).mul(g2.mul(1.6).add(.4)),wood.mul(.88)).mul(mixn(.84,1.14,VC.b)).mul(mixn(.25,1,VC.r));peak.normalNode=normalMap(texture(A.tex.peak_n));peak.positionNode=place()
   {const v=positionWorld.sub(cameraPosition),l=v.length();peak.outputNode=vec4(mixn(output.rgb,sky(v.div(l)),smoothstep(855,965,l)),1)}
  }
  // 瀑布:水丝往下流,边上散成雾
  const fall=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide});{
   const q=uv(),n=(u,v,k)=>texture(map('silk')).sample(vec2(q.x.mul(u),q.y.mul(v).sub(time.mul(k)))).g,a=n(1.7,.55,.62),b=n(4.3,1.3,1.05)
   fall.colorNode=vec4(mixn(vec3(.40,.42,.45),vec3(.98,.88,.76),a.mul(.6).add(b.mul(.5)).clamp(0,1)),VC.g.mul(2).mul(a.add(b).mul(.62).add(.12)).clamp(0,1).mul(.86));fall.positionNode=place()
  }
  this.mats={arch,lamp,rock,leaf,peak,fall}
  const P=(n,m,far,solid,max)=>{if(m===arch)gild(n);if(A.geo[n+'@0'])this.parts[n]=new Part(root,n,m,far,solid,max)}
  for(const n of ['hall','halltop','octa','octatop','gate','gatehall','pav','stilt','plinth','moongate','deck','under','gallery','bridge'])P(n,arch);opened();P('deckopen',arch)
  if(things){
   for(const n of ['annex','teastall'])P(n,things[0],.75,true,330)
   for(const n of ['teaset','vat1','vat2','planter','laundry','lion','jars','tubs','baskets','matroll','mum1','mum2','folk1','folk2','folk3','folk4','sitter'])P(n,things[0],.42,true,150)
   for(const n of ['cat_sit','cat_sleep'])P(n,things[0],.40,true,70);for(const n of ['sparrow1','sparrow2'])P(n,things[0],.2,false,45)
   P('laundry_cloth',things[1],.45,true,190);P('crane',things[2],.6,false)
  }
  P('lantern',arch,1.6);P('hooklamp',lamp,2.4)
  for(let k=1;k<5;k++){P('cliff'+k,rock,.8);P('cliff'+k+'_veg',leaf,.8)}
  for(let k=1;k<4;k++){P('peak'+k,peak,21,false);P('peak'+k+'_fall',fall,14,false)}P('skybridge',peak,14,false)
  for(const n of ['maple1','maple2','pine1','pine2','plum1','plum2','bush1','bush2','vine1','vine2'])P(n,leaf,1.1)
  // 小件:杆、方木、环、光条、旗、光晕
  const lit=new T.MeshStandardNodeMaterial({roughness:.72});lit.colorNode=TINT.rgb;lit.positionNode=place();lit.maskNode=seen
  const wire=new T.MeshStandardNodeMaterial({roughness:.9});wire.colorNode=TINT.rgb;wire.positionNode=place()
  const beam=new T.MeshBasicNodeMaterial;beam.colorNode=TINT.rgb.mul(TINT.w);beam.positionNode=place()
  const silk=new T.MeshStandardNodeMaterial({roughness:.75,side:T.DoubleSide}),fl=g=>{const d=uv().y.oneMinus(),a=time.mul(3.1).add(I0.w).add(I2.w.mul(.7));return g.add(vec3(sin(a.mul(.6)).mul(.10).mul(d),0,sin(a.sub(d.mul(5))).mul(.13).mul(d)).add(vec3(0,0,sin(a.mul(.4)).mul(.2).mul(d))))}
  {const w=uv(),long=TINT.w.greaterThan(1.5),q=long.select(vec2(w.x.mul(.5),w.y),vec2(w.x.mul(.5).add(.5),w.y.mul(.5).add(.5))),k=texture(this.cloth=cloth()).sample(q),g=smoothstep(.25,.6,k.g);silk.colorNode=mixn(TINT.rgb.mul(k.r),vec3(.85,.50,.13),g);silk.metalnessNode=g.mul(.35);silk.emissiveNode=mixn(TINT.rgb.mul(k.r),vec3(.85,.50,.13),g).mul(.10)}silk.positionNode=place(fl);silk.maskNode=seen
  const halo=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false});{const f=texture(map('flare'));halo.colorNode=vec4(f.rgb.mul(TINT.rgb).mul(TINT.w),f.a);halo.positionNode=place()}
  const S=(k,g,m,n)=>{g.setAttribute('col',new T.BufferAttribute(new Uint8Array(g.attributes.position.count*4).fill(255),4,true));this.sets[k]=new Batch(root,g,m,n)}
  S('rod',new T.CylinderGeometry(.5,.5,1,8),lit,500);S('box',new T.BoxGeometry,lit,300);S('wire',new T.CylinderGeometry(.5,.5,1,5),wire,300);S('light',new T.BoxGeometry,beam,300)
  {const src=A.geo['leaf@0'],m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.85}),c=texture(A.tex.tree_c);m.colorNode=vec4(c.rgb.dot(vec3(.3,.5,.2)).mul(1.5).mul(TINT.rgb),c.a);m.positionNode=place();if(src)this.sets.fallen=new Batch(root,src,m,900)}
  {const m=new T.MeshStandardNodeMaterial({roughness:.45,metalness:.55,alphaTest:.35}),q=uv(),c=texture(signs()).sample(vec2(q.x,q.y.add(TINT.w).div(4)));m.colorNode=vec4(vec3(.95,.62,.20),c.r);m.emissiveNode=vec3(.95,.55,.16).mul(.16);m.positionNode=place();m.maskNode=seen;S('sign',new T.PlaneGeometry,m,40)}
  S('ring',new T.TorusGeometry(1,.019,6,64),beam,60);S('flag',new T.PlaneGeometry(1,1,4,16),silk,120);S('halo',new T.PlaneGeometry,halo,200);this.sets.halo.m.renderOrder=50
  // 天、光
  const sun=this.sun=new T.DirectionalLight(0xffc48d,5.6),sc=sun.shadow.camera;sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sc.left=sc.bottom=-46;sc.right=sc.top=46;sc.near=10;sc.far=330;sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.radius=2;sc.layers.set(1)
  root.add(sun,sun.target,this.sky_=new T.HemisphereLight(0xa9bbdc,0x8a8c96,.34))
  this.warm=[0,1].map(()=>{const l=new T.PointLight(0xffa844,0,34,2);root.add(l);return l})
  {const l=this.stallLight=new T.PointLight(0xff8a3c,0,11,2);root.add(l)}
  this.leaves(root);this.wind(root)
  this.mark=mesh(root,new T.TorusGeometry(1.7,.065,6,48),0xffeb8f,0,0,0,{unlit:true,fog:false})
  this.haze=haze()
 }
 // 飘落的红叶:一个跟着镜头循环的盒子,全在显卡里算
 leaves(root){
  const src=A.geo['leaf@0'];if(!src)return
  const n=170,g=new T.InstancedBufferGeometry,a=new Float32Array(n*4),r=random(55);g.setIndex(src.index);for(const k in src.attributes)g.setAttribute(k,src.attributes[k])
  for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('i0',new T.InstancedBufferAttribute(a,4));g.instanceCount=n
  const m=new T.MeshStandardNodeMaterial({side:T.DoubleSide,alphaTest:.4,roughness:.8}),c=texture(A.tex.tree_c),t=time,box=vec3(54,36,66)
  m.positionNode=Fn(()=>{
   const s=I0,q=s.xyz.mul(box).add(vec3(s.w.mul(1.3).add(1.4),s.x.mul(-.8).sub(.75),s.y.mul(.8).add(.3)).mul(t)).add(vec3(sin(t.mul(1.1).add(s.w.mul(40))).mul(1.3),sin(t.mul(1.7).add(s.x.mul(30))).mul(.4),cos(t.mul(.9).add(s.y.mul(50))).mul(1.2)))
   const o=q.sub(cameraPosition).div(box).fract().sub(vec3(.5,.55,.92)).mul(box).add(cameraPosition),a=t.mul(s.x.mul(2.2).add(1)).add(s.y.mul(6.3)),b=t.mul(s.z.mul(1.5).add(.6)).add(s.w.mul(6.3)),p=positionGeometry.mul(s.z.mul(.9).add(1.1))
   const u=vec3(p.x.mul(cos(a)).sub(p.z.mul(sin(a))),p.y,p.x.mul(sin(a)).add(p.z.mul(cos(a))));return o.add(vec3(u.x,u.y.mul(cos(b)).sub(u.z.mul(sin(b))),u.y.mul(sin(b)).add(u.z.mul(cos(b)))))
  })()
  const tint=mixn(vec3(.85,.16,.07),vec3(1,.52,.12),I0.w.mul(I0.w));m.colorNode=vec4(c.rgb.dot(vec3(.3,.5,.2)).mul(1.7).mul(tint),c.a);m.emissiveNode=tint.mul(.05)
  const o=new T.Mesh(g,m);o.frustumCulled=false;root.add(o)
 }
 // 风线:固定在空中的细丝,人越快越长越亮
 wind(root){
  const n=60,g=new T.InstancedBufferGeometry,src=new T.PlaneGeometry(1,1,1,6),a=new Float32Array(n*4),r=random(91);g.setIndex(src.index);for(const k in src.attributes)g.setAttribute(k,src.attributes[k])
  for(let i=0;i<n*4;i++)a[i]=r();g.setAttribute('i0',new T.InstancedBufferAttribute(a,4));g.instanceCount=n
  const u=this.gust={dir:uniform(V(0,0,-1)),k:uniform(0),at:uniform(V())},box=vec3(30,20,64),m=new T.MeshBasicNodeMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,fog:false,blending:T.AdditiveBlending})
  m.positionNode=Fn(()=>{
   const s=I0,o=s.xyz.mul(box).sub(u.at).div(box).fract().sub(vec3(.5,.5,.80)).mul(box).add(u.at),y=positionGeometry.y,len=u.k.mul(4.2).add(.8).mul(s.w.mul(.7).add(.6))
   const c=o.add(u.dir.mul(y.mul(len))).add(vec3(sin(y.mul(2.4).add(s.w.mul(9))),cos(y.mul(2.1).add(s.x.mul(9))),0).mul(.10)),side=u.dir.cross(cameraPosition.sub(c)).normalize();return c.add(side.mul(positionGeometry.x.mul(s.y.mul(.022).add(.012))))
  })()
  {const w=uv(),away=positionWorld.sub(u.at),d=away.xy.length();m.colorNode=vec4(vec3(1,.93,.82),w.y.mul(pi).sin().pow(1.5).mul(w.x.mul(pi).sin()).mul(smoothstep(3.2,7,d)).mul(smoothstep(1.5,5,positionWorld.sub(cameraPosition).length())).mul(u.k).mul(.20))}
  const o=this.gusts=new T.Mesh(g,m);o.frustumCulled=false;o.renderOrder=40;root.add(o)
 }
 // ---------- 摆放 ----------
 put(key,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0,k=1){dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix();this.sets[key].matrix(dummy.matrix.elements,lin(c),k)}
 line(c,a,b,r,key='rod',k=1){tv.subVectors(b,a);const l=tv.length();dummy.position.lerpVectors(a,b,.5);dummy.scale.set(r,l,r);dummy.quaternion.setFromUnitVectors(up,tv.divideScalar(l));dummy.updateMatrix();this.sets[key].matrix(dummy.matrix.elements,lin(c),k)}
 height(s,R){return (R.nodes.find(n=>n.s>s)||R.nodes.at(-1)).h}
 cliff(k,x,y,z,s,ry,q,sy=1,sz=s){
  const t=q(),need=(y-this.floor)/100,h=Math.min(Math.max(s*sy,need),s*1.55),put=(k,y,s,ry,h,sz)=>{for(const v of ['','_veg'])this.parts['cliff'+k+v]?.add(x,y,z,s,ry,NEUTRAL,t,h,sz)}
  put(k,y,s,ry,h,sz);if(need>h*1.02)put(k%4+1,y-h*86,s*1.1,ry+2.1,Math.max(s,(y-h*86-this.floor)/100),sz*1.1)
 }
 peak(k,x,y,z,s,ry,q){const t=q?q():.5;if(k===4){this.parts.skybridge?.add(x,y,z,s,ry,NEUTRAL,t);return}for(const v of ['','_fall'])this.parts['peak'+k+v]?.add(x,y,z,s,ry,NEUTRAL,t)}
 // 云海顶面跟着附近路线的高低慢慢走
 level(R,s){let a=0,b=0;for(const n of R.nodes){const w=1-Math.abs(n.s-s-50)/210;if(w>0){a+=w*n.h;b+=w}}return -45+.72*(b?a/b:R.nodes.at(s<100?0:-1).h)}
 tower(x,y,z,w,lv,q,near){
  if(w>14){lv+=w>17?2:1;w=14+(w-14)*.42} // 太胖的楼收一收,加层
  const P=this.parts,s=w/12.3,tile=tone([0x3a464c,0x35404a,0x43433f,0x3f444c,0x344749,0x3b3f49][Math.floor(q()*6)]),k=q(),a=(q()-.5)*.24,side=x<0?1:-1,rnd=q()
  this.cliff(1+Math.floor(q()*4)%4,x,y-1.9*s,z,Math.min(s*(.90+.10*q()),Math.max(s*.78,(Math.abs(x)-12)/13.8)),q()*tau,q,1.05+q()*.2)
  if(lv<=3&&k<.42){
   const g=s*.92;P.gate.add(x,y-1.9*s,z,g,a,tile,rnd);P.gatehall.add(x,y-1.9*s+10.3*g,z,g,a,tile,rnd);return
  }
  const oct=k>.62,body=P[oct?'octa':'hall'],top=P[oct?'octatop':'halltop'],h=oct?4.5:4.9;let Y=y
  P.plinth.add(x,y,z,s*.88,a,tile,rnd,s*.52);if(near)this.edge(x,y-1.9*s,z,10*s,a,random(Math.round(x*97+z*31)),s,9)
  for(let j=0;j<lv;j++){const f=s*(1-.074*j);body.add(x,Y,z,f,a,tile,(rnd+j*.37)%1,s*.99);Y+=h*s*.99}
  top.add(x,Y,z,s*(1-.074*(lv-1))*(oct?.96:.92),a,tile,rnd)
  if(near)for(let j=0;j<lv;j++)for(const e of [-1,1])if(j===0||q()<.62){const f=s*(1-.074*j)*7.1;P.lantern.add(x+(e*Math.cos(a)+Math.sin(a))*f,y+h*s*(j+1)-.9*s,z+(Math.cos(a)-e*Math.sin(a))*f,1.9*s,a,tone(0xff7a3a),rnd)}
  if(near&&k<.25)P.stilt.add(x+side*w*.72,y-9*s,z+w*.42,s*.62,a+side*.35,tile,rnd)
 }
 // 沿方台边摆灌木和垂藤;w 半宽,只摆朝镜头和两侧的三面
 edge(x,y,z,w,a,q,s=1,n=7){
  const c=Math.cos(a),e=Math.sin(a);for(let i=0;i<n;i++){const f=[0,0,1,2,0,1,2][i%7],t=(q()*2-1)*w*.92,k=q(),lx=f===0?t:f===1?w:-w,lz=f===0?w:t,r=f===0?0:f===1?pi/2:-pi/2,m=(.8+.5*q())*s
   this.parts[(k<.5?'bush':'vine')+(1+Math.floor(q()*2))]?.add(x+c*lx+e*lz,y,z-e*lx+c*lz,m,a+r+(k<.5?q()*tau:0),NEUTRAL,k)}
 }
 // 长条石台的植物:朝镜头那条长边密一些,两头各一丛;藤从边上垂下去盖住砖面
 fringe(x,y,z,w,d,q,s=1){
  for(let i=0;i<13;i++){const t=(i+.5+(q()-.5)*.8)/13*2-1,k=q(),v=k<.62;if(Math.abs(t)<.16&&k<.5)continue;this.parts[(v?'vine':'bush')+(1+Math.floor(q()*2))]?.add(x+t*w,y+(v?.15:-.1)*s,z+d*(v?1:.80),(v?.75+.75*q():.55+.6*q())*s,(q()-.5)*.5+(v?0:q()*tau),NEUTRAL,q())}
  for(const e of [-1,1])for(let i=0;i<2;i++)this.parts[(i?'vine':'bush')+(1+Math.floor(q()*2))]?.add(x+e*w*1.01,y,z+d*(q()-.4),(.8+.5*q())*s,e*pi/2,NEUTRAL,q())
 }
 tree(name,x,y,z,s,ry,t=NEUTRAL){this.parts[name]?.add(x,y,z,s,ry,t,(x*.37+z*.11)%1)}
 terrace(n){
  const P=this.parts,x=n.x,y=n.h,z=17.5-n.s,odd=n.i%2,tile=tone([0x364b50,0x374252,0x3d4a44][n.i%3]),q=random(98+n.i),side=odd?-1:1,open=P.annex&&P.deckopen
  ;(open?P.deckopen:P.deck).add(x,y,z,1,open&&odd?pi:0,tile,q());P.under.add(x,y-.55,z,1,0,tile,q());this.cliff(1+n.i%4,x,y-25,z,.86,q()*tau,q,1.1)
  {const gz=19-n.s-(n.i?5.9:9.4);P.gallery.add(x+side*13.4,y,gz,1,0,tile,q());this.put('sign',0xffffff,x+side*13.4,y+3.305,gz+5.115,1.18,.443,1,.215,0,0,2-n.i%3)}const spin=q()*tau
  if(open)this.life(n,side,z);else this.tree(['maple1','maple2','plum1'][n.i%3],x-side*9.1,y-1.1,16-n.s,[1,1.15,1.7][n.i%3],spin)
 }
 // 平台上的日子:茶摊、水缸、晾的布、花、猫、街坊。lx 朝楼廊为正,lz 朝后为正;|lx|<6.4 是跑道,一律空着
 life(n,side,zc){
  const P=this.parts,q=random(4099+n.i*61),x0=n.x,y=n.h,k=n.i?1+(n.i-1)%3:0,W=(lx,lz)=>[x0+side*lx,zc+lz],dye=[NEUTRAL,[.30,.36,.46],[.46,.34,.26],[.34,.40,.32],[.42,.30,.32],[.40,.38,.33]]
  const at=(name,lx,lz,ry=0,s=1,dy=0,t=NEUTRAL)=>{const [x,z]=W(lx,lz);P[name]?.add(x,y+dy,z,s,side*ry,t,q())},who=(i,lx,lz,ry)=>at(i?'folk'+i:'sitter',lx,lz,ry,.98+.06*q(),0,dye[Math.floor(q()*6)])
  P.annex.add(x0-side*11.45,y,zc,1,side>0?pi:0,NEUTRAL,q())
  const tree=(name,lx,lz,s,ry)=>{at('planter',lx,lz,0,1);const [x,z]=W(lx,lz);this.tree(name,x,y+.35,z,s,ry)},wash=(lx,lz,ry)=>{at('laundry',lx,lz,ry);at('laundry_cloth',lx,lz,ry)},stall=(lx,lz,ry)=>{at('teastall',lx,lz,ry);const [x,z]=W(lx,lz),a=side*ry,c=Math.cos(a),e=Math.sin(a);this.stalls.push({x:x+c*1.45+e*1.08,y:y+1.93,z:z-e*1.45+c*1.08,kx:x+c*1.47+e*.92,ky:y+1.0,kz:z-e*1.47+c*.92})}
  if(k===0){ // 开场:左边茶摊、枫树、水缸和猫,右边晾布和菊花
   tree('maple1',-11.4,-2.7,1,.6);stall(-9.3,1.3,pi/2);at('teaset',-7.25,-2.1,.5);who(0,-7.95,-3.0,.7);at('vat1',-6.35,2.5);at('vat2',-5.35,3.75,1);at('cat_sleep',-4.75,1.35,.6,1.25);who(1,-6.7,-6.0,.4);at('matroll',-7.25,-5.6,.2);who(3,-7.5,-.5,1.9)
   wash(6.35,-3.7,-pi/2);at('baskets',6.9,-6.4,-.5);at('mum1',5.0,-1.75,-.4,1.15);at('mum2',5.75,-2.35,.8,1.05);who(2,6.0,-7.0,-1.0);at('jars',7.1,1.6,-pi/2)
  }else if(k===1){ // 染坊
   tree('maple2',-11.9,-2.5,1.05,2.1);wash(-10.2,2.0,pi/2);wash(-12.6,2.0,pi/2);at('tubs',-8.7,.2,.7);who(2,-8.6,1.5,1.2);at('vat2',-7.3,-5.2);at('baskets',-7.1,4.9,1.4);at('cat_sit',-7.2,5.9,1.3)
   at('mum1',7.0,3.4,-1.2);who(4,7.0,1.1,-1.6);at('jars',7.0,6.8,-pi/2)
  }else if(k===2){ // 花市
   tree('plum1',-11.8,-2.2,1.55,.9);at('mum1',-8.9,.6,.8,1.1);at('mum2',-8.8,2.0,0,1.1);at('mum1',-9.9,2.7,2.4);at('mum2',-10.3,.9,1.7);at('vat1',-12.2,2.4);who(3,-9.7,-.6,1.4);at('baskets',-7.2,-5.6,1.2);who(1,-7.4,3.4,1.7)
   wash(7.05,5.3,-pi/2);at('vat2',7.2,3.1);at('cat_sleep',7.15,7.6,-1)
  }else{ // 茶摊
   tree('maple1',-12.0,-2.6,.92,3.6);stall(-11.6,2.1,pi/2);at('teaset',-8.9,1.7,.2);who(0,-8.2,2.7,-2.2);who(4,-8.9,-.6,1.1);at('vat1',-7.15,-5.4);at('matroll',-7.3,5.4,pi/2)
   at('mum2',7.15,3.5);at('jars',7.1,5.0,-pi/2);who(3,-10.6,-.2,.9)
  }
  if(n.i%2===0)for(const e of [-1,1])at('lion',e*7.05,-7.75,pi)
  // 麻雀:人走近就飞
  {const m=n.i?3:5,cx=-1.8+q()*1.2,cz=-2.6-q()*1.4;for(let i=0;i<m;i++){const [x,z]=W(cx+(q()-.5)*2.0,cz+(q()-.5)*1.5);this.birds.push({x,y,z,a:q()*tau,k:q(),t:-1,n:1+i%2})}}
  // 落叶:树下最密,往外越来越少
  if(this.sets.fallen){const m=n.i?n.i%3===2?70:130:300,plum=k===2;for(let i=0;i<m;i++){const u=q(),near=q()<.55,lx=near?-7.8+(q()+q()-1)*5.2:-7.6+15.2*u,lz=near?-2.4+(q()+q()-1)*5.5:-8+16*q();if(lx<-14.6||Math.abs(lz)>8.2||lx<-7.8&&Math.abs(lz)>3.9)continue;const [x,z]=W(lx,lz),c=q();this.put('fallen',plum?0xe0a0a8:c<.55?0xb03018:c<.85?0xc8571c:0xd08a2a,x,y+.035+.02*q(),z,1.2+1.3*q(),1,1.2+1.3*q(),(q()-.5)*.6,q()*tau,(q()-.5)*.6)}}
 }
 rebuild(p){
  this.floor=this.level(p.route,p.s)-46
  const R=p.route,z0=Math.floor(p.s/45),wood=0x4a2a20,red=0x9c2f22,gold=0xf2b65a
  for(const o of Object.values(this.parts))o.n=0;for(const o of Object.values(this.sets))o.n=0;this.stalls=[];this.birds=[]
  const P=this.put.bind(this)
  for(let i=z0-1;i<z0+9;i++){
   const r=random(7749+i*88271),Y=this.height(i*45,R),near=i*45-z0*45<165
   for(const side of [-1,1]){
    const Z=-i*45+r()*18,X=side*(29+24*r()),H=-49+r()*61+Y,lv=2+Math.floor(r()*5),q=random(4177+i*9176+side*331)
    if(R.j>=1&&(i+side+R.j)%4===0){
     const f=8+2*R.j,s=f/10,h=Y+5,t=tone(0x34536a);this.parts.moongate.add(X,h,Z,s,0,t,q());P('sign',0xffffff,X,h+11.885*s,Z+1.845*s,2.05*s,.77*s,1,.172,0,0,3);this.cliff(q()<.5?3:1,X,h-11.2*s,Z,s*.98,q()<.5?0:pi,q,1.05,s*.60);if(near)this.fringe(X,h-10.9*s,Z,12.4*s,4.2*s,random(Math.round(X*89+Z*37)),s);{const e=side*s;this.tree('pine1',X+e*11.2,h-11.3*s,Z+5.2*s,(.62+.2*q())*s,q()*tau);this.tree(q()<.5?'maple1':'plum2',X-e*11.6,h-11.3*s,Z+4.6*s,(.55+.2*q())*s,q()*tau);if(q()<.7)this.tree('pine2',X-e*12.8,h-(19+8*q())*s,Z+4*s,1.1*s,side>0?pi:0)}
     this.parts.hooklamp.add(X,h+.9*s,Z,2.1*s,0,tone(0xff9a3a),.8);P('halo',0xff7a1c,X,h+.9*s,Z+3,14*s,14*s,1,0,0,0,.5)
    }else{
     const w=11+r()*9;for(let k=0;k<2+Math.ceil(lv/2)*2;k++)r();this.tower(X,H,Z,w,lv,q,near);for(let k=0;k<42;k++)r()
     const s=(w>14?14+(w-14)*.42:w)/12.3,t=Math.floor(q()*6);this.tree(['maple1','pine1','maple2','plum2','pine1','maple1'][t],X-side*8.0*s,H-2.2*s,Z+7.4*s,(.7+.35*q())*s,q()*tau)
     if(q()<.6)this.tree('pine2',X-side*9.4*s,H-9*s-9*q(),Z+3*s,(1+.5*q())*s,side>0?pi:0)
    }
    for(let j=0;j<(i%2?1:2);j++){const x=side*(72+j*68+r()*33),y=-88+r()*90,w=14+r()*15,l=2+Math.floor(r()*7);r();r();this.tower(x,y,Z-22*j,w,l,random(911+i*733+side*57+j*17),false)}
    for(let j=0;j<4;j++){for(let k=0;k<5;k++)r()}//{dummy.position.set(side*(j*46+r()*31),Y-47-r()*37,Z-r()*56);dummy.rotation.set(0,0,0);dummy.scale.set(100+r()*65,70+r()*52,1);dummy.updateMatrix();this.mist[(j+i+500)%4].matrix(dummy.matrix.elements,lin(0xfff6ec),1)}
    if(near&&i%3===1)for(let j=0;j<9;j++){const at=t=>V(X*(1-t)+side*85*t,H+6-13*Math.sin(t*pi),Z-50*t),v=at((j+1)/9);this.line(wood,at(j/9),v,.10,'wire');this.parts.lantern.add(v.x,v.y,v.z,1.6,0,tone(0xff7a3a),.3)}
   }
  }
  // 两侧的山:近一圈、远一圈,跟着路线往前铺
  const top=this.level(R,p.s),k0=Math.floor(p.s/170)
  for(let i=k0-1;i<k0+7;i++)for(const side of [-1,1]){
   const q=random(6101+i*3571+side*911+R.id*37)
   if((i+side+30)%5===0)this.peak(4,side*(262+40*q()),top-84,-i*170-90,.82+.2*q(),side*(.25+.3*q()),q)
   else{const s=.66+.36*q();this.peak(1+Math.floor(q()*3),side*(222+150*q()),top-(70+42*q()),-i*170-170*q(),s,q()*tau,q)}
   {const s=.86+.5*q();this.peak(1+Math.floor(q()*3),side*(430+240*q()),top-(78+60*q()),-i*170-170*q(),s,q()*tau,q)}
  }
  // 平台和每一盏灯处不动的机关
  for(const n of R.nodes.slice(Math.max(0,p.idx-2),p.idx+10)){
   const X=n.x,Y=n.h,Z=-n.s,last=n.i===R.nodes.length-1
   if(n.roof)this.terrace(n)
   if(n.drift)for(const {x,y,s,low} of n.drift){
    const c=low?0xff6023:0x4bffec;P('ring',c,x,y,-s,6.25,6.25,6.25,0,0,0,1.6);P('ring',0x0a6a68,x,y,-s-.2,6.55);P('ring',0xffcb59,x,y,-s,2.7,2.7,2.7,0,0,0,1.3)
    for(const j of [-1,1]){this.parts.hooklamp.add(x+j*6.4,y,-s,.62,0,tone(0xffb04b),1);P('halo',c,x+j*6.4,y,-s+.6,5.2,5.2,1,0,0,0,.7);P('flag',low?0xc23c16:0x1f8f88,x+j*6.4,y-5,-s,1.1,7.9,1,0,0,0,2)
     for(let k=0;k<5;k++)P('light',k%2?c:0xfeffff,x+j*(7+k*.6),y+k*.55,-s,2.3-k*.38,.27,.3,0,0,j*.64,1.3)
     if(low)for(let l=0;l<2;l++)P('light',0xffad42,x+j*1.52,y+7.7+l*1.7,-s,4,.62,.43,0,0,j*.54,1.3)}
   }
   if(n.gale){P('ring',0xffd66b,X,Y+5,Z-11,10,10,10,0,0,0,1.6);P('ring',0xffa33e,X,Y+5,Z-11,10.6);for(const j of [-1,1])for(let k=0;k<5;k++){const w=7-k;P('light',k%2?0xffcd6c:0xfff6c2,X+(9+w*.45)*j,Y+6-k*1.38,Z-11,w,.4,.3,0,0,j*.39,1.2)}}
   if(n.lock){const j=n.lock;P('rod',gold,X+1.45*j,Y-6,Z-11,.3,42,.3);for(let i=0;i<9;i++)P('light',0xfd3615,X-5*j,Y-5+i*2.1,Z-11,13,.12,.12,0,0,0,1.5);P('flag',0xb8501c,X-4*j,Y+4,Z-11,3,19,1,0,0,0,2);P('ring',0x67ffec,X+6*j,Y+4,Z-11,4,4,4,0,0,0,1.6)}
   if(last)for(let i=0;i<3;i++)P('ring',i?0xfacc72:0xff6224,X,Y+6,Z-i*5,10+i*3,10+i*3,10+i*3,0,0,0,1.4)
   if(n.gate||last){
    const w=n.width;for(const j of [-1,1]){const x=X+j*w;P('rod',red,x,Y-17,Z,1,69,1);P('flag',0xa8241a,x+j*1.75,Y+5,Z,2.4,19,1,0,0,0,2);for(const h of [-3,11,15])P('rod',gold,x,Y+h,Z,1.2,.53,1.2)}
    P('box',red,X,Y+16,Z,w*2+5,1.1,1.1);P('box',0x24505a,X,Y+14.6,Z,w*2+1,.9,.5);P('box',gold,X,Y+15.3,Z,w*2+2,.16,.8);this.parts.halltop.add(X,Y+16.4,Z,(w*2+8)/15.8,0,tone(0x3f6f74),.4,.72,.5)
    for(const j of [-1,1])this.parts.lantern.add(X+j*(w-1.6),Y+14.2,Z,2,0,tone(0xff7a3a),.2)
   }
  }
  for(const o of Object.values(this.parts))o.s=o.n;for(const o of Object.values(this.sets))o.s=o.n
 }
 draw(p,c,sel,intro){
  const n0=p.route.nodes[p.idx],P=this.put.bind(this),t=p.t
  this.approach.value=n0?.roof?clamp((n0.h-p.y)/2,0,1)*clamp((43-n0.s+p.s)/10,0,1):0;this.eye.value.set(p.x,p.y+1.1+(intro?900:0),-p.s)
  const id=Math.floor(p.s/45);if(id!==this.key||this.route!==p.route||this.idx!==p.idx){this.key=id;this.route=p.route;this.idx=p.idx;this.rebuild(p)}
  for(const o of Object.values(this.parts))o.n=o.s;for(const o of Object.values(this.sets))o.n=o.s
  // 天边的山:几乎跟着人走,永远在远处
  const top=this.top=this.level(p.route,p.s)
  for(const [x,d,s,k,r] of [[-610,640,1.16,3,.3],[-505,760,1.42,1,1.9],[-395,700,.98,2,4.1],[-330,800,1.30,3,5.2],[-205,840,.96,1,2.7],[-120,850,.72,2,.8],[96,850,.80,3,3.3],[205,830,1.06,1,1.1],[318,790,1.34,2,2.2],[430,720,1.02,3,4.4],[540,690,1.36,1,.2],[650,600,1.1,2,3.0]])this.peak(k,x,top-96*s-14,-(p.s*.95+d),s,r)
  // 天上的鹤:绕着大圈滑翔;麻雀:人走近就惊飞
  if(this.parts.crane)for(let i=0;i<7;i++){const h=i<4?0:1,a=t*(h?.045:.06)+i*.34+h*2.4,r=h?120:74,cx=h?-40:34,cz=-p.s-(h?190:120),wob=Math.sin(t*.5+i*1.9);this.parts.crane.add(p.x+cx+Math.cos(a)*(r+i*7),top+(h?84:66)+i*3.4+wob*2,cz+Math.sin(a)*(r*.7+i*5),h?1.9:1.7,Math.atan2(-Math.sin(a)*(r+i*7),Math.cos(a)*(r*.7+i*5)),NEUTRAL,i*.31)}
  if(this.parts.sparrow1)for(const b of this.birds){
   const dx=b.x-p.x,dz=b.z+p.s,near=Math.hypot(dx,dz);if(b.t<0&&near<4.6&&Math.abs(p.y-b.y)<5&&t>.2){b.t=t;const l=near||1;b.dx=dx/l+(b.k-.5);b.dz=dz/l-.6}if(b.t>t)b.t=-1
   if(b.t<0){const hop=Math.max(0,Math.sin(t*2.1+b.k*40)-.93)*.9;this.parts['sparrow'+b.n].add(b.x,b.y+hop,b.z,1.5,b.a+Math.floor(t*.35+b.k*7)*1.3,NEUTRAL,b.k)}
   else{const u=t-b.t;if(u<4){const v=5+3*b.k;this.parts['sparrow'+b.n].add(b.x+b.dx*v*u,b.y+2.6*u+Math.abs(Math.sin(u*22))*.12,b.z+b.dz*v*u,1.5,Math.atan2(b.dx,b.dz),NEUTRAL,b.k)}}
  }
  // 茶摊:灯笼照亮摊前,壶嘴冒热气
  {let best=null,bd=60;for(const o of this.stalls){const d=Math.hypot(o.x-c.position.x,o.z-c.position.z);if(d<70)P('halo',0xff9a3c,o.x,o.y,o.z+.2,1.7,1.7,1,0,0,0,.42);if(d<bd){bd=d;best=o}}const l=this.stallLight;l.intensity=best?11:0;if(best){l.position.set(best.x,best.y-.25,best.z);if(bd<26)for(let i=0;i<5;i++){const u=(t*.33+i/5)%1;P('halo',0xcfc4b6,best.kx+Math.sin(t*1.3+i*2.2)*.07*u+.12*u,best.ky+.12+u*.95,best.kz,.16+.46*u,.24+.62*u,1,0,0,0,.16*Math.sin(u*pi))}}}
  // 最近的两盏灯真的照亮周围
  {let k=0;for(const n of p.route.nodes.slice(p.idx,p.idx+2)){const a=pos(n,t),l=this.warm[k++];l.position.set(a.x,a.y-.6,-a.s+.8);l.color.set(0xffa844);l.intensity=260}while(k<2)this.warm[k++].intensity=0}
  // 灯和灯上跟着动的东西
  for(const n of p.route.nodes.slice(Math.max(0,p.idx-1),p.idx+8))for(const side of n.side?[0,n.side]:[0]){
   const a=pos(n,t,side),x=a.x,y=a.y,z=-a.s,on=sel&&sel.i===n.i&&side===(sel.branch||0),k=side?0x5cfff4:0xffb523
   this.parts.hooklamp.add(x,y,z,1.12,.12*Math.sin(t*.9+n.i),tone(k),on?1.25:1)
   P('wire',0x3a2018,x,y+55.5,z,.075,107,.075);P('halo',k,x,y,z+1.2,on?13:8.5,on?13:8.5,1,0,0,0,on?.8:.55)
   if(n.i%4===1&&!side){for(const j of [-1,1]){this.line(0x4a2a20,V(x,y+2.2,z),V(x+37*j,y+7,z-3),.11,'wire');for(let k=0;k<7;k++)P('flag',k%2?0xb4451a:0xa8241a,x+j*(4+2*k),y+1.5+k*.26,z-k*.15,1.15,1.6)}}
   if(n.leap)P('ring',0xfacc72,x,y-9,z-11,5,5,5,0,0,0,1.5)
  }
  if(sel)this.mark.position.set(sel.x,sel.y,-sel.s);this.mark.material.color.set(sel?.branch?0x74fffc:0xffeb8f);this.mark.visible=!!sel;this.mark.scale.setScalar(1.24+.09*Math.sin(6*t))
  // 太阳的影子跟着人走,按纹素对齐免得闪
  const u=92/2048,tx=Math.round(p.x/u)*u,ty=Math.round((p.y-6)/u)*u,tz=Math.round((-p.s-20)/u)*u;this.sun.target.position.set(tx,ty,tz);this.sun.position.set(tx,ty,tz).addScaledVector(SUN,170)
  {const v=Math.hypot(p.u||0,p.w||0,p.v||0),k=clamp((v-23)/18,0,1);this.gust.k.value=k;this.gusts.visible=k>.01;this.gust.at.value.set(p.x,p.y+1,-p.s);if(v>1)this.gust.dir.value.set((p.u||0)/v,(p.w||0)/v,-(p.v||0)/v)}
  this.sunView.value.copy(SUN).transformDirection(c.matrixWorldInverse)
  fr.setFromProjectionMatrix(M.multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse))
  const f={x:p.x,z:-p.s-14};for(const o of Object.values(this.parts))o.cull(c.position,f);for(const o of Object.values(this.sets))o.flush()
 }
 stats(){let n=0,tri=0;for(const o of Object.values(this.parts))for(const b of [...o.L,o.cast])if(b.n){n++;tri+=b.n*b.tri}for(const b of Object.values(this.sets))if(b.n){n++;tri+=b.n*b.tri}return {draws:n,tri}}
}
