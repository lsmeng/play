// 看点的画面。杉影谷:悬索桥上开着一列火车;玄岩岭:四道玄武岩巨拱,滑近了灯一盏盏亮,夜里有流星
import * as T from './vendor/three.webgpu.js'
import {rigid} from './batch.mjs'
import {U} from './world-m26.mjs'
import {puff} from './course-m26.mjs'
import {random,clamp} from './physics-m26.mjs'
const V=(...a)=>new T.Vector3(...a)
function put(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o}
const box=(p,m,x,y,z,w,h,d,rz=0)=>put(p,new T.BoxGeometry(w,h,d),m,x,y,z,0,0,rz)
const rod=(p,m,x,y,z,r,l,n=14,axis='x')=>put(p,new T.CylinderGeometry(r,r,l,n),m,x,y,z,axis==='z'?Math.PI/2:0,0,axis==='x'?Math.PI/2:0)
// 两点之间一根方梁
function beam(p,m,a,b,w){let A=V(...a),B=V(...b),o=put(p,new T.BoxGeometry(w,A.distanceTo(B),w),m);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(V(0,1,0),B.sub(A).normalize());return o}
const paint=(color,roughness=.75,extra={})=>new T.MeshStandardMaterial({color,roughness,...extra})
export function sights(group,m,fly,casts){
 let update=m.sight.kind==='train'?train(group,m,fly,casts):arches(group,m)
 group.userData.sight=update
}

function train(group,m,fly,casts){
 const {d,x:cx,deck}=m.sight,W=47.5,H=fly?24:26,root=new T.Group();root.position.set(cx,deck,-d);group.add(root)
 const iron=paint(0x3a4550,.7),rust=paint(0x7d2f22,.8),snow=paint(0xe9f0f8,.95),wood=paint(0x4d3d33,.95),wire=paint(0x222b33,.6)
 const bridge=new T.Group();root.add(bridge)
 const land=x=>{let c=Math.abs(x),r=c-43,f=clamp(r/93);return m.base(cx+x,d)-deck-f*c*1.25-3}
 // 桥面:两根钢梁、枕木、铁轨,梁上积雪
 for(let s of [-1,1]){box(bridge,iron,0,-.82,s*2.05,640,.96,.24);box(bridge,snow,0,-.31,s*2.05,640,.08,.42);box(bridge,wire,0,-.05,s*.78,640,.14,.1);box(bridge,iron,0,.86,s*2.35,640,.07,.07)}
 for(let x=-318;x<320;x+=2)box(bridge,wood,x,-.2,0,.42,.16,4.3)
 for(let x=-318;x<320;x+=6)for(let s of [-1,1]){box(bridge,iron,x,.28,s*2.35,.09,1.2,.09);beam(bridge,iron,[x,-1.25,-2],[x+6,-1.25,2],.1)}
 // 悬索桥塔
 for(let s of [-1,1]){
  let x=s*W,b=Math.min(-6,land(x))
  for(let z of [-1,1]){
   beam(bridge,rust,[x,b,z*4.3],[x,H,z*2.7],.95);box(bridge,snow,x,H+.62,z*2.7,1.7,.34,1.5);box(bridge,rust,x,H+.2,z*2.7,1.5,.5,1.3)
  }
  for(let y=b+4;y<H-1;y+=5.6){if(y>-2.4&&y<5.4)continue;box(bridge,rust,x,y,0,.5,.5,6.4);if(y<-8||y>5)beam(bridge,rust,[x,y,-3],[x,y+5.6,3],.24)}
  box(bridge,rust,x,H-2,0,.8,1.1,6);box(bridge,snow,x,H-1.36,0,.86,.2,6)
  // 主缆和吊杆
  for(let z of [-1,1]){
   let at=u=>1.1+(H-1.1)*(u/W)**2,back=u=>H+(1-H)*clamp((u-W)/62),pts=[]
   for(let u=0;u<=W;u+=W/14){pts.push(V(s*u,at(u),z*2.6))}
   put(bridge,new T.TubeGeometry(new T.CatmullRomCurve3(pts),28,.17,6),wire)
   beam(bridge,wire,[s*W,H,z*2.6],[s*(W+62),0,z*2.6],.3)
   for(let u=W/10;u<W;u+=W/10)beam(bridge,wire,[s*u,-.4,z*2.6],[s*u,at(u),z*2.6],.075)
   for(let u=W+7;u<W+58;u+=8)beam(bridge,wire,[s*u,-.4,z*2.6],[s*u,back(u),z*2.6],.075)
  }
  // 桥塔外面的高架桥墩,一直伸进云里
  for(let u=W+34;u<320;u+=34){
   let x=s*u,b=Math.max(-260,land(x))
   for(let z of [-1,1])beam(bridge,iron,[x,b,z*(2-b*.05)],[x,-1.2,z*1.9],.62)
   for(let y=-10;y>b;y-=14){let w=2-y*.05;box(bridge,iron,x,y,0,.3,.3,w*2);beam(bridge,iron,[x,y,-w],[x,Math.min(-1.2,y+14),w-.5],.2)}
  }
 }
 rigid(bridge)
 // 火车:车头在 x=0,往 -x 排
 const T0=new T.Group();root.add(T0)
 const red=paint(0xc3230f,.45),cream=paint(0xf1e3c4,.6),black=paint(0x1b2026,.5),brass=paint(0xd79b35,.35),glow=new T.MeshBasicMaterial({color:0xffd27a}),log=paint(0x8a5a34,.9),grey=paint(0x59646e,.7)
 const wheel=(x,r)=>{for(let z of [-1,1]){rod(T0,red,x,r,z*.86,r,.13,18,'z');rod(T0,brass,x,r,z*.95,r*.25,.1,10,'z')}}
 box(T0,black,-5.2,1.02,0,11,.34,1.7);rod(T0,black,-3.7,2.3,0,.93,6.6,20);rod(T0,brass,-1.6,2.3,0,.955,.16,20);rod(T0,brass,-4.6,2.3,0,.955,.16,20)
 rod(T0,red,-.36,2.3,0,.99,.34,20);rod(T0,brass,-.14,2.3,0,.4,.16,14)
 put(T0,new T.CylinderGeometry(.56,.3,1.3,14),black,-1.05,3.75);rod(T0,brass,-1.05,4.4,0,.6,.12,14,'y');rod(T0,black,-1.05,4.44,0,.5,.1,14,'y')
 put(T0,new T.SphereGeometry(.42,12,8),brass,-3,3.25);rod(T0,black,-4.4,3.35,0,.27,.6,12,'y')
 box(T0,red,-8.4,2.55,0,3,2.6,2.7);box(T0,black,-8.5,3.98,0,3.7,.2,3.1);box(T0,snow,-8.5,4.14,0,3.5,.16,2.9)
 for(let z of [-1,1]){box(T0,glow,-8.2,3.05,z*1.36,1.3,.85,.04);box(T0,brass,-8.4,2.02,z*1.37,2.7,.08,.04);box(T0,red,-4,1.35,z*1.3,6.6,.12,.5);beam(T0,brass,[-1.9,.72,z*1],[-6.4,.72,z*1],.13)}
 for(let x of [-1.2,-2.2])wheel(x,.42);for(let x of [-3.6,-5.1,-6.6])wheel(x,.72);wheel(-9,.42)
 // 车头的雪犁和大灯
 for(let z of [-1,1]){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([1.7,.1,0,.1,.1,z*1.75,.1,2,z*1.5, 1.7,.1,0,.1,2,z*1.5,.9,1.7,0],3));g.setIndex(z>0?[0,2,1,3,5,4]:[0,1,2,3,4,5]);g.computeVertexNormals();put(T0,g,new T.MeshStandardMaterial({color:0xd8d2c4,roughness:.5,side:T.DoubleSide}))}
 rod(T0,glow,.02,3.45,0,.28,.3,14);rod(T0,black,-.2,3.45,0,.36,.4,14)
 // 煤水车
 box(T0,black,-13,1.02,0,5.4,.34,1.7);box(T0,red,-13,2.05,0,5.2,1.7,2.6);box(T0,black,-13,2.98,0,4.6,.4,2.2);for(let x of [-11.4,-12.6,-13.6,-14.8])wheel(x,.42)
 let x=-16.4,cars=0
 while(x>-168){
  let kind=cars%5===3?'log':cars%5===4?'crate':'coach',L=kind==='coach'?14.6:11,c=x-L/2
  box(T0,black,c,.92,0,L,.3,2.2);for(let u of [-1,1])for(let j of [-.55,.55])wheel(c+u*(L/2-2)+j,.4)
  if(kind==='coach'){
   box(T0,red,c,1.7,0,L,1.3,2.8);box(T0,cream,c,2.75,0,L,.95,2.76);box(T0,black,c,3.3,0,L+.3,.16,2.96);box(T0,snow,c,3.47,0,L+.1,.22,2.7);box(T0,grey,c,3.62,0,L*.9,.22,1.2);box(T0,snow,c,3.76,0,L*.88,.1,1.1)
   for(let z of [-1,1]){for(let j=0;j<8;j++)box(T0,glow,c-L/2+1.5+j*(L-3)/7,2.75,z*1.39,1.05,.66,.04);box(T0,brass,c,2.22,z*1.41,L-.3,.07,.03)}
  }else if(kind==='log'){for(let [y,n] of [[1.45,3],[2.15,2],[2.8,1]])for(let j=0;j<n;j++)rod(T0,log,c,y,(j-(n-1)/2)*.8,.38,L-.8,10);for(let u of [-1,0,1])for(let z of [-1,1])box(T0,black,c+u*3.6,1.95,z*1.28,.14,1.9,.14);box(T0,snow,c,3.2,0,L-1.2,.12,.5)}
  else{for(let [u,h,m] of [[-3.4,1.7,cream],[-.3,2.1,grey],[3.1,1.6,rust]]){box(T0,m,c+u,1.07+h/2,0,2.7,h,2.3);box(T0,snow,c+u,1.07+h+.07,0,2.6,.15,2.2)}}
  x-=L+.9;cars++
 }
 const length=-x;rigid(T0)
 // 蒸汽
 const N=70,steam=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:puff(),transparent:true,opacity:.8,depthWrite:false,fog:false}),N),t3=new T.Object3D(),rnd=random(77),S=Array.from({length:N},()=>[rnd(),rnd(),rnd()])
 steam.frustumCulled=false;steam.renderOrder=22;root.add(steam)
 const day=new T.Color()
 // 时刻表:开滑大约 6 秒到桥上,车头刚开过中间;整列车过完再从左边来
 const speed=16,span=640+length,front=t=>-78+((t*speed+320-78+0)%span+span)%span-(320-78)
 casts.push([cx,d,.9,'span',W*2])
 return (p,cam,time,menu)=>{
  let near=Math.abs(p.d-d)<620;root.visible=near;if(!near)return
  let t=menu?time:p.t,X=front(t);T0.position.x=X;T0.visible=X>-330
  day.set(U.night.value?0x6d86a8:0xffffff)
  for(let i=0;i<N;i++){
   let [a,b,c]=S[i],age=((t*15+i)%N)/15,f=age/(N/15),x=X-1.05-age*(speed+2.4*a),s=(1.5+age*3.6)*(1-f*f)
   t3.position.set(x,4.9+age*4.6-f*age*1.4+b*.7,(c-.5)*age*1.5);t3.quaternion.copy(cam.quaternion);t3.rotateZ(i*1.7+age*.4)
   t3.scale.setScalar(X>-330&&x>-318?Math.max(.001,s):.001);t3.updateMatrix();steam.setMatrixAt(i,t3.matrix)
  }
  steam.material.color.copy(day);steam.instanceMatrix.needsUpdate=true
 }
}

function streak(){
 let c=document.createElement('canvas');c.width=256;c.height=32
 let x=c.getContext('2d'),g=x.createLinearGradient(0,0,256,0);g.addColorStop(0,'rgba(120,190,255,0)');g.addColorStop(.7,'rgba(150,210,255,.55)');g.addColorStop(.95,'rgba(255,250,235,1)');g.addColorStop(1,'rgba(255,255,255,0)')
 for(let j=0;j<16;j++){x.globalAlpha=.13;x.fillStyle=g;x.fillRect(j*3,16-(16-j)*.9,256-j*3,(16-j)*1.8)}
 return new T.CanvasTexture(c)
}
// 灯的颜色都乘在橙色光晕上:原色、抢到(金白)、快灭了(红)、影子先到(蓝)
const TINT=[new T.Color(1,1,1),new T.Color(1.25,1.75,2.6),new T.Color(1,.34,.5),new T.Color(.06,1.5,42)]
// 落在雪道上的流星:先看见它掉下来,落地后立一根光柱,碰到就收走
function stars(group,soft){
 const N=16,tail=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:streak(),transparent:true,depthWrite:false,fog:false,side:T.DoubleSide}),N)
 const glow=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:soft,transparent:true,opacity:.62,depthWrite:false,fog:false,side:T.DoubleSide}),N*3)
 const gem=new T.InstancedMesh(new T.OctahedronGeometry(.62,0),new T.MeshBasicMaterial({fog:false}),N)
 const white=new T.Color(1,1,1)
 for(let q of [tail,glow,gem]){for(let i=0;i<q.count;i++)q.setColorAt(i,white);q.frustumCulled=false;q.renderOrder=q===gem?25:24;group.add(q)}
 const o=new T.Object3D(),c=new T.Color(),z=new T.Matrix4().makeScale(0,0,0)
 return (p,cam,time,t)=>{
  let on=t?.mode===1;tail.visible=glow.visible=gem.visible=on;if(!on)return
  let night=U.night.value,m=p.m
  for(let i=0;i<N;i++){
   let s=t.stars[i];for(let j=0;j<3;j++)glow.setMatrixAt(i*3+j,z);tail.setMatrixAt(i,z);gem.setMatrixAt(i,z)
   if(!s||!s.at||p.d-s.d>14)continue
   let y=s.y??=m.ground(s.x,s.d),age=p.t-s.at,fall=s.big?.85:.6,k=s.big?2.1:1,gone=s.got>0?(p.t-s.got)*2.6:0
   if(age<fall+.25){
    let f=Math.min(1,age/fall),len=(s.big?60:34)*Math.min(1,f*3)*(age>fall?1-(age-fall)*4:1),dir=s.side||1,dx=dir*46*k,dy=74*k,h=Math.hypot(dx,dy)
    let px=s.x-dx*(1-f),py=y+dy*(1-f)
    o.position.set(px-dx/h*len*.5,py+dy/h*len*.5,-s.d);o.rotation.set(0,0,Math.atan2(-dy,dx));o.scale.set(Math.max(.01,len),4.4*k,1);o.updateMatrix();tail.setMatrixAt(i,o.matrix);tail.setColorAt(i,c.set(night?0xffffff:0x2f8dff))
   }
   if(age<fall||gone>1)continue
   let pop=clamp((age-fall)*5),w=1+.12*Math.sin(time*9+i),up=1+gone*2,fade=1-gone,far=clamp((s.d-p.d)/6+.4)
   o.position.set(s.x,y+1.15+gone*2.4,-s.d);o.rotation.set(0,time*3+i,0);o.scale.setScalar(k*pop*fade*(.9+.1*w));o.updateMatrix();gem.setMatrixAt(i,o.matrix);gem.setColorAt(i,c.set(night?0xf2fbff:0x0f6fff))
   let put=(j,yy,sx,sy,col)=>{o.position.set(s.x,yy,-s.d+.3);o.quaternion.copy(cam.quaternion);o.scale.set(sx,sy,1);o.updateMatrix();glow.setMatrixAt(i*3+j,o.matrix);glow.setColorAt(i*3+j,c.set(col))}
   put(0,y+1.1,4.6*k**.6*w*pop*up*fade,4.6*k**.6*w*pop*up*fade,night?0x7fcfff:0x49a4ff)
   put(1,y+6.4*k,1.25*k**.5*pop*fade*far,15*k*pop*fade,night?0xbfeaff:0x2f86ff)
   put(2,y+.25,8*k**.6*pop*fade,1.5*k*pop*fade,night?0x6fc4ff:0x3b96ff)
  }
  for(let q of [tail,glow,gem]){q.instanceMatrix.needsUpdate=true;if(q.instanceColor)q.instanceColor.needsUpdate=true}
 }
}
function arches(group,m){
 const R=random(4021),hex=new T.CylinderGeometry(1,1,1,6,1).toNonIndexed(),pos=hex.attributes.position,col=[]
 for(let i=0;i<pos.count;i+=3){
  // 顶面盖雪,柱身一条深一条浅
  let up=pos.getY(i)>0&&pos.getY(i+1)>0&&pos.getY(i+2)>0,k=.62+.5*Math.abs(Math.sin(i*2.3)),c=up?[1.5,1.6,1.75]:[.3*k,.32*k,.37*k]
  for(let j=0;j<3;j++)col.push(...c)
 }
 hex.setAttribute('color',new T.Float32BufferAttribute(col,3));hex.computeVertexNormals()
 const stones=[],caps=[],t3=new T.Object3D(),sets=[],soft=puff()
 const inner=u=>Math.abs(u)<47?46*(1-Math.abs(u/47)**2.5)**.5:-1
 for(let [k,d] of m.sight.marks.entries()){
  let cx=m.center(d),floor=m.base(cx,d),lamps=[]
  for(let row=0;row<5;row++)for(let u=-66+(row%2)*1.35;u<67;u+=2.7){
   let q=Math.abs(u),low=inner(u),land=m.base(cx+u,d+row*2.35)-floor-(q>43?(q-43)*.9:0)
   let top=55+7*Math.sin(u*.052+k*1.7)+3.4*Math.sin(u*.21+row+k)+(R()<.3?R()*5:0)-Math.max(0,q-50)*1.5-Math.abs(row-2)*2.6
   let y0=low<0?land-9:Math.max(low+R()*2.6-Math.abs(row-2)*-.7,low),r=1.5
   if(low>=0&&low<2)y0=land-9
   stones.push([cx+u,floor+(y0+top)/2,-d-(row-2)*2.35,r,top-y0])
  }
  // 灯沿着拱的内沿挂一圈
  for(let j=0;j<=20;j++){let a=j/20*2-1,u=Math.sign(a)*46.2*Math.abs(a)**.8,y=Math.max(4,inner(u)-1.1);lamps.push([cx+u,floor+y,-d+6.6,Math.abs(a)])}
  let halo=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:soft,color:0xff8a2c,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}),lamps.length*2)
  let core=new T.InstancedMesh(new T.SphereGeometry(.5,10,8),new T.MeshBasicMaterial({color:0xffffff,fog:false}),lamps.length)
  halo.frustumCulled=core.frustumCulled=false;halo.renderOrder=23
  group.add(halo,core);sets.push({d,lamps,halo,core})
 }
 let mesh=new T.InstancedMesh(hex,new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),stones.length),tint=new T.Color()
 stones.forEach(([x,y,z,r,h],i)=>{t3.position.set(x,y,z);t3.rotation.set(0,(i%6)*.05,0);t3.scale.set(r,h,r);t3.updateMatrix();mesh.setMatrixAt(i,t3.matrix);mesh.setColorAt(i,tint.setScalar(.5+.62*R()))})
 mesh.frustumCulled=false;group.add(mesh)
 // 流星:落在雪坡和远山之间,只在夜里
 const N=9,sky=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:streak(),transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide}),N)
 sky.frustumCulled=false;sky.renderOrder=24;group.add(sky)
 const flash=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:soft,color:0x9fd0ff,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));flash.renderOrder=24;flash.frustumCulled=false;group.add(flash)
 const warm=new T.Color(),hash=n=>{let v=Math.sin(n*127.1+3.7)*43758.5453;return v-Math.floor(v)}
 const drop=stars(group,soft)
 return (p,cam,time,menu,storm)=>{
  const T1=menu?null:p.turn;drop(p,cam,time,T1)
  for(let [k,s] of sets.entries()){
   let gap=s.d-(menu?0:p.d),show=gap>-60&&gap<700;s.halo.visible=s.core.visible=show;if(!show)continue
   // 第一道一直亮着,后面的滑到 170 米内从拱脚往拱顶亮
   s.lit=k===0?1:clamp((190-gap)/100);let dim=U.night.value?1:.55
   // 抢灯的两种玩法:灯先全亮,到点从拱脚往拱顶灭;和影子抢时,谁先到就亮谁的颜色
   let a=T1?.mode>1?T1.marks[k]:null,mode=a?T1.mode:0,cut=1,hue=0
   if(mode===2){s.lit=1;cut=a.state===2?-1:a.state?2:clamp((a.dies-p.t)/9);hue=a.state===1?1:cut<.55&&!a.state?2:0}
   if(mode===3){s.lit=a.state?1:clamp((230-gap)/90,.1);hue=(a.state?a.state===2:!T1.lead)?3:0}   // 你在前亮橙,影子在前亮蓝
   s.lamps.forEach(([x,y,z,a],i)=>{
    let on=clamp((s.lit*1.35-(1-a))*5)*(cut<1?clamp((cut*1.15-a)*9):1),f=on*(1+.12*Math.sin(time*9+i*2.1))
    t3.position.set(x,y,z);t3.quaternion.identity();t3.scale.setScalar(.55+.45*on);t3.updateMatrix();s.core.setMatrixAt(i,t3.matrix)
    s.core.setColorAt(i,hue===3?warm.setRGB(.2+.3*on,.3+.6*on,.5+.8*on):hue===1?warm.setRGB(.3+1.1*on,.3+.95*on,.1+.5*on):hue===2?warm.setRGB(.25+1.1*on,.1+.25*on,.1+.12*on):warm.setRGB(.2+1.1*on,.13+.72*on,.1+.33*on))
    t3.position.z+=.8
    for(let j=0;j<2;j++){t3.scale.setScalar(Math.max(.001,f*dim*(j?19:4.6)));t3.updateMatrix();s.halo.setMatrixAt(i*2+j,t3.matrix);s.halo.setColorAt(i*2+j,warm.setScalar(j?.13:.85).multiply(TINT[hue]))}
   })
   s.core.instanceMatrix.needsUpdate=s.halo.instanceMatrix.needsUpdate=s.core.instanceColor.needsUpdate=s.halo.instanceColor.needsUpdate=true
  }
  let on=U.night.value&&!storm;sky.visible=flash.visible=!!on;if(!on)return
  let boom=0
  for(let i=0;i<N;i++){
   // 每颗隔一阵落一次;第 0 颗是大火流星,开滑 2 秒就来,以后每 11 秒一颗
   let big=i===0,every=big?11:2.6+i*.37,u=(menu?time:p.t)+(big?every-1.6:i*1.31),n=Math.floor(u/every),age=u-n*every,life=big?1.5:.75,f=age/life
   if(f>1){t3.scale.setScalar(.001);if(big&&age<life+.5)boom=1-(age-life)/.5}
   else{
    let side=hash(n*7+i)<.5?-1:1,len=(big?430:120+120*hash(n+i*3)),go=big?1100:700,ang=-(.42+.35*hash(n*3+i)),x0=(hash(n*5+i*11)-.5)*1500-side*go*.4,y0=230+260*hash(n*2+i*5)
    if(big){side=n%2?1:-1;x0=-side*420;y0=360;ang=-.44}
    let x=x0+side*go*Math.cos(ang)*age,y=y0+go*Math.sin(ang)*age
    t3.position.set(cam.position.x+x,cam.position.y+y,cam.position.z-1500);t3.rotation.set(0,0,side>0?ang:Math.PI-ang);t3.scale.set(len*Math.min(1,f*4),(big?34:9)*(1-f*.45),1)
    if(big){boom=.55*f;flash.position.copy(t3.position);flash.position.x+=side*len*.42*Math.cos(ang);flash.position.y+=len*.42*Math.sin(ang)}
   }
   t3.updateMatrix();sky.setMatrixAt(i,t3.matrix)
  }
  sky.instanceMatrix.needsUpdate=true
  flash.scale.setScalar(1+boom*620);flash.material.opacity=Math.min(1,boom)
 }
}
