import {lift} from './lift-m26.mjs'
import * as T from './vendor/three.webgpu.js'
import {caster,rockMaterial,deckMaterial,dyeMaterial,U} from './world-m26.mjs'
import {random,clamp} from './physics-m26.mjs'
import {sights} from './sights-m26.mjs'
import {float,positionView,screenCoordinate,dot,vec2,fract} from './vendor/three.tsl.js'
const vec=(...a)=>new T.Vector3(...a)
// 离镜头不到 3.4 米的树枝化成网点、1.6 米内不画:从树边擦过时不会一片枝叶盖住半个屏幕
const nearby=()=>positionView.z.negate().greaterThan(float(1.6).add(fract(fract(dot(screenCoordinate.xy.floor(),vec2(.06711056,.00583715))).mul(52.9829189)).mul(1.8)))
function inst(group,geo,mat,list){
 if(!list.length)return
 let mesh=new T.InstancedMesh(geo,mat,list.length),temp=new T.Object3D()
 for(let [i,p] of list.entries()){
  let [x,y,z,sx,sy,sz,yaw=0,col,rz=0,rx=0]=p
  temp.position.set(x,y,z);temp.scale.set(sx,sy,sz);temp.rotation.set(rx,yaw,rz);temp.updateMatrix()
  mesh.setMatrixAt(i,temp.matrix);if(col)mesh.setColorAt(i,new T.Color(col))
 }
 group.add(mesh);return mesh
}
// Keep long sightlines. Drop behind-camera batches using frustum culling,
// and move the dense core from one 96 m sector to the next.
function sectors(group,hi,lo,mat,items,threshold){
 const blocks=new Map()
 for(let item of items){
  let cell=Math.floor(-item[2]/96)
  if(!blocks.has(cell))blocks.set(cell,[])
  blocks.get(cell).push(item)
 }
 for(let [cell,list] of blocks){
  let a=inst(group,hi,mat,list),b=inst(group,lo,mat,list)
  list.forEach((p,i)=>p.at=[[a,i],[b,i]])
  group.userData.cells.push({mid:cell*96+48,a,b,threshold})
 }
}
let bannerTex,greyTex,deckTex,flakeTex
function banner(){
 if(bannerTex)return bannerTex
 let c=document.createElement('canvas');c.width=256;c.height=1024
 let ctx=c.getContext('2d'),gr=ctx.createLinearGradient(0,0,256,0)
 for(let [x,col] of [[0,"#a61e0a"],[.12,"#fe351e"],[.41,"#fb4624"],[.72,"#d72f15"],[1,"#f13621"]])gr.addColorStop(x,col)
 ctx.fillStyle=gr;ctx.fillRect(0,0,256,1024)
 ctx.strokeStyle='#fff';ctx.lineWidth=29
 for(let i=0;i<3;i++){
  ctx.beginPath();ctx.moveTo(53,490+93*i);ctx.lineTo(183,553+93*i);ctx.lineTo(53,616+93*i);ctx.stroke()
 }
 ctx.fillStyle='#fff';ctx.beginPath();ctx.moveTo(36,304);ctx.lineTo(128,158);ctx.lineTo(220,304);ctx.stroke()
 ctx.beginPath();ctx.moveTo(94,304);ctx.lineTo(128,249);ctx.lineTo(162,304);ctx.closePath();ctx.fill()
 ctx.fillRect(26,890,204,9);ctx.fillRect(26,919,204,9)
 ctx.fillStyle='#681914';ctx.fillRect(0,0,256,15)
 ctx.strokeStyle='#ffc5af';ctx.lineWidth=2;ctx.setLineDash([6,7]);ctx.strokeRect(9,22,237,974)
 let rnd=random(96);ctx.fillStyle='rgba(76,18,13,.16)'
 for(let i=0;i<7600;i++)ctx.fillRect(rnd()*256,rnd()*1024,1,4)
 bannerTex=new T.CanvasTexture(c);bannerTex.colorSpace=T.SRGBColorSpace;bannerTex.anisotropy=4
 return bannerTex
}
function stone(id,detail=12){
 let g=new T.IcosahedronGeometry(1,detail),a=g.attributes.position,c=[],rand=random(id+50)
 let r=rand()*9,j=rand()*4
 for(let i=0;i<a.count;i++){
  let x=a.getX(i),y=a.getY(i),z=a.getZ(i)
  let f=1+.091*Math.sin(x*4+r+z*4)+.061*Math.sin(z*6-y*5)+.036*Math.cos(y*14+x*6+j)+.03*Math.sin(x*39+y*11+z*24)
  let cap=y>.61+.24*x+.16*Math.cos(6*z-r)+.07*Math.sin(x*31)
  let col=new T.Color(cap?0xe9e1d7:0x453f42).multiplyScalar(.57+.27*f+.067*Math.cos(y*34+x*9)+.26*rand())
  a.setXYZ(i,x*f+.16*y,Math.min(.96,y)*(cap?.56+.43*f:f)+(cap?.026:0),z*f)
  c.push(col.r,col.g,col.b)
 }
 g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals()
 let n=g.attributes.normal,averages=new Map()
 for(let j=0;j<a.count;j++){
  let key=[a.getX(j),a.getY(j),a.getZ(j)].map(v=>Math.round(v*10000)).join()
  if(!averages.has(key))averages.set(key,{avg:vec(),parts:[]})
  let {avg,parts}=averages.get(key)
  parts.push(j);avg.add(vec().fromBufferAttribute(n,j))
 }
 for(let {avg,parts} of averages.values()){
  avg.normalize()
  for(let i of parts)n.setXYZ(i,avg.x,avg.y,avg.z)
 }
 return g
}
function spruce(seed,low){
 let rnd=random(653+seed),a=[],c=[]
 function tri(p,q,r,color){
  for(let k of [p,r,q]){a.push(...k);c.push(color.r,color.g,color.b)}
 }
 let boughs=low?46:88
 for(let j=0;j<boughs;j++){
  let h=.113+.884*j/boughs,l=(1-h)**.78*(.153+rnd()*.159),u=j*2.4+rnd()*.57
  let rot=(x,y,z)=>[x*Math.cos(u)-z*Math.sin(u),y,x*Math.sin(u)+z*Math.cos(u)]
  let fall=.054+.076*rnd()
  let col=new T.Color(0x1b393f).multiplyScalar(.59+rnd()*.84),ice=new T.Color(0xc4d9eb).multiplyScalar(.48+.49*h+rnd()*.27)
  let p=rot(0,h+.038,0),q=rot(l,h-fall*.57,0)
  for(let s of [-1,1]){
   tri(p,q,rot(.51*l,h-fall*.51,s*.166*l),col)
   tri(rot(0,h+.049,0),rot(l*.91,h-fall*.46,0),rot(.54*l,h-fall*.33,s*.21*l),ice)
   for(let k=1;k<=(low?1:4);k++){
    let t=.09+k*.17,tip=t+.16+rnd()*.21,w=(.32-.22*t)*s*l
    let z=h-.69*fall*t
    let o=rot(l*t,z+.029,0),b=rot(l*tip,z-.021-rnd()*.042,w),c=rot(l*(t+.24),z-.013,w*.19)
    tri(o,b,c,col)
    if(!low){
     let bright=new T.Color(0xd5e1ed).multiplyScalar(.54+.35*h+.13*Math.sin(j*.93+k))
     for(let v=0;v<3;v++){
      let f=.12+.24*v,z1=z-.023*f
      let dt=w*(.2+.26*v),x1=(t*.78+tip*.22+.08*v)*l
      let net=rot(x1,z1+.012,dt*.63)
      tri(net,rot(x1+.056*l,z1-.002,dt),rot(x1+.109*l,z1-.027-.018*Math.cos(k+j*4),dt+w*.43),v===2?col:bright)
      tri(net,rot(x1+.026*l,z1-.005,dt),rot(x1+.011*l,z1-.06,dt+w*.28),col)
     }
    }
    if(rnd()>.19)tri(rot(l*t,z+.035,0),rot(l*tip,z-.022,w*.9),rot(l*(t+.21),z+.003,w*.28),ice)
   }
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g
}
// 漏过的门:同一面旗,褪成灰
function greyBanner(){
 if(greyTex)return greyTex
 let src=banner().image,c=document.createElement('canvas');c.width=src.width;c.height=src.height
 let ctx=c.getContext('2d');ctx.drawImage(src,0,0)
 let img=ctx.getImageData(0,0,c.width,c.height),a=img.data
 for(let i=0;i<a.length;i+=4){let v=.45*a[i]+.4*a[i+1]+.15*a[i+2];a[i]=v*.62+42;a[i+1]=v*.66+48;a[i+2]=v*.7+56}
 ctx.putImageData(img,0,0);greyTex=new T.CanvasTexture(c);greyTex.colorSpace=T.SRGBColorSpace;return greyTex
}
// 跳台面:压实的雪,两道红边,三个向前的箭头
function deck(){
 if(deckTex)return deckTex
 let c=document.createElement('canvas');c.width=256;c.height=512
 let ctx=c.getContext('2d'),rnd=random(31);ctx.fillStyle='#f4f7fb';ctx.fillRect(0,0,256,512)
 for(let i=0;i<140;i++){ctx.fillStyle='rgba(120,150,185,'+(.05+rnd()*.12)+')';ctx.fillRect(rnd()*256,0,1+rnd()*2,512)}
 ctx.fillStyle='#e8341f';ctx.fillRect(0,0,17,512);ctx.fillRect(239,0,17,512);ctx.fillRect(0,0,256,30)
 ctx.strokeStyle='#e8341f';ctx.lineWidth=27;ctx.lineJoin='miter'
 for(let i=0;i<3;i++){let y=150+i*118;ctx.beginPath();ctx.moveTo(62,y+52);ctx.lineTo(128,y-14);ctx.lineTo(194,y+52);ctx.stroke()}
 deckTex=new T.CanvasTexture(c);deckTex.anisotropy=8;return deckTex
}
function flakeSkin(){
 if(flakeTex)return flakeTex
 let c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),g=ctx.createRadialGradient(64,64,4,64,64,64)
 g.addColorStop(0,'rgba(70,180,255,.8)');g.addColorStop(.42,'rgba(40,140,245,.3)');g.addColorStop(1,'rgba(30,110,230,0)')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128);ctx.translate(64,64);ctx.strokeStyle='#fff';ctx.lineCap='round';ctx.lineWidth=7
 for(let i=0;i<6;i++){ctx.rotate(Math.PI/3);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-43);ctx.moveTo(0,-25);ctx.lineTo(-12,-37);ctx.moveTo(0,-25);ctx.lineTo(12,-37);ctx.stroke()}
 flakeTex=new T.CanvasTexture(c);flakeTex.colorSpace=T.SRGBColorSpace;return flakeTex
}
// 正前方、反正会捡到的雪花画小一点,不在头盔后面叠成一柱;偏在一边、要转过去捡的照常大小
function ahead(p,f,far){
 let off=Math.abs(f.x-p.x-p.vx*far/Math.max(12,p.v))
 return Math.min(.6+.4*clamp((far-2)/9),.16+.84*Math.max(clamp((off-1)/3),clamp((15-far)/7)))
}
function kicker(m,r){
 // 台面贴着 m.ground,侧面和台口立面落到原来的雪坡
 let pos=[],uv=[],idx=[],n=16,w=r.w,c=14,top=(x,d)=>m.ground(x,d)+.05
 for(let j=0;j<=n;j++){let d=r.d-r.l*(1-j/n)
  for(let i=0;i<=c;i++){let x=r.x+(i/c*2-1)*w;pos.push(x,top(x,Math.min(d,r.d-.001)),-d);uv.push(i/c,j/n)}
 }
 for(let j=0;j<n;j++)for(let i=0;i<c;i++){let q=j*(c+1)+i;idx.push(q,q+1,q+c+1,q+1,q+c+2,q+c+1)}
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals()
 let p2=[],i2=[],quad=(a,b,e,f)=>{let k=p2.length/3;p2.push(...a,...b,...e,...f);i2.push(k,k+1,k+2,k,k+2,k+3)}
 for(let s of [-1,1])for(let j=0;j<n;j++){
  let a=r.d-r.l*(1-j/n),b=r.d-r.l*(1-(j+1)/n),x=r.x+s*w,o=x+s*1.1,A=Math.min(a,r.d-.001),B=Math.min(b,r.d-.001)
  quad([x,top(x,A),-a],[x,top(x,B),-b],[o,m.base(o,b)-.12,-b],[o,m.base(o,a)-.12,-a])
 }
 for(let i=0;i<c;i++){let x=r.x+(i/c*2-1)*w,y=r.x+((i+1)/c*2-1)*w,d=r.d
  quad([x,top(x,d-.001),-d],[y,top(y,d-.001),-d],[y,m.base(y,d+.5)-.12,-d-.5],[x,m.base(x,d+.5)-.12,-d-.5])}
 let s=new T.BufferGeometry();s.setAttribute('position',new T.Float32BufferAttribute(p2,3));s.setAttribute('uv',new T.Float32BufferAttribute(Array(p2.length/3).fill([.5,.96]).flat(),2));s.setIndex(i2);s.computeVertexNormals()
 return [g,s]
}
// 雪面上喷的弯线,指着下一道门
function dye(m,line=m.line,from=20,to=m.len-8){
 let pos=[],idx=[],at=(x,d)=>[x,m.ground(x,d)+.075,-d]
 for(let d=from;d<to;d+=4.4){
  if(m.ramps.some(r=>d>r.d-r.l-3&&d<r.d+14))continue
  let x=line(d),a=Math.atan2(line(d+2)-line(d-2),4),c=Math.cos(a),s=Math.sin(a)
  let p=(u,v)=>at(x+u*c+v*s,d-u*s+v*c)
  for(let e of [-1,1]){let k=pos.length/3;pos.push(...p(0,1.25),...p(0,.35),...p(e*.86,-.8),...p(e*.86,.1));e>0?idx.push(k,k+1,k+2,k,k+2,k+3):idx.push(k,k+2,k+1,k,k+3,k+2)}
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(idx);return g
}
let soft
export function puff(){
 if(soft)return soft
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let ctx=canvas.getContext('2d'),g=ctx.createRadialGradient(64,64,0,64,64,64)
 for(let [i,v] of [[0,1],[.3,.76],[.65,.25],[1,0]])g.addColorStop(i,'rgba(255,255,255,'+v+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,128,128)
 return soft=new T.CanvasTexture(canvas)
}
export function course(m,fly,race,low){
 let group=new T.Group(),rng=random(390+m.seed),rocks=[[],[],[],[]],trees=[[],[],[]],trunks=[],poles=[],flags=[],bands=[],contacts=[]
 let casts=[];let many=[1,4,7,9].includes(m.i)
 m.outside={};const woods=new Map()
 function place(x,d,r,tree,solid=false,spire=false){
  let y=m.ground(x,d),id=Math.floor(rng()*(tree?3:4))
  casts.push([x,d,r,tree])
  if(!solid){
   for(let j=Math.floor((d-r)/20);j<=Math.floor((d+r)/20);j++){
    ;(m.outside[j]??=[]).push({x,d,r:tree?r*.62:r*.9,height:tree?r*3.7:r*.64})
   }
  }
  if(tree){
   let h=solid?r*3.3:r*(4.06+.34*Math.cos(11*x))
   let angle=rng()*7,breadth=h*(1.01+.3*Math.cos(13*x))
   trees[id].push([x,y-h*.097,-d,breadth,h,breadth*(.95+.1*Math.sin(d)),angle,new T.Color().setScalar(.78+.18*Math.cos(d*31+x)),.067*Math.sin(x*12),.039*Math.sin(d*7)])
   woods.set(x+','+d,{p:trees[id].at(-1),n:trunks.length,y})
   trunks.push([x,y+h*.22,-d,h*.021,h*.87,h*.021])
  }else rocks[id].push([x,y-r*.34,-d,r,r*(spire?2.92:solid?1.26:.53+rng()*.91),r*(.7+rng()*.52),rng()*7])

 }
 for(let o of m.obs)place(o.x,o.d,o.r,o.tree,true,o.spire)
 for(let i=0;i<m.len*1.06;i++){
  let d=rng()*(m.len+112)-29,x=m.center(d)+(rng()<.5?-1:1)*(29+rng()*16)
  if(d>m.len+5)continue
  let tree=(many&&(m.i!==7||x<m.center(d)))||((m.i===0||m.i===3)&&d/m.len>.49&&Math.cos(.037*d+x*.088)>-.26)
  let r=tree?.54+rng()*2.42:.42+rng()**3*(m.i===2?6.5:4.3)
  if(d<40&&m.i===0)r*=.53
  if(Math.sin(d*.041)+.7*Math.cos(d*.1+x*.075)+rng()>.15)place(x,d,r,tree)
 }
 for(let g of m.stations||[]){
  for(let s of [-1,1]){
   let x=g.x+s*g.w,y=m.ground(x,g.d),z=-g.d,h=fly?14:5
   bands.push([x,y+h/2,z,.24,h,.24,0,0xffb10d])
   for(let j=0;j<3;j++)bands.push([x+s*.68,y+h-.38-j*.54,z,1.22,.43,.11,0,j===1?0x121a23:0xffc735])
   casts.push([x,g.d,.12,2,h])
  }
 }
 let gi=-1,owner=[]
 for(let g of m.gates){
  const last=g.d===m.len;gi++
  if(!race&&!last)continue
  if(g.fork)for(let s of [-1,1]){
   for(let lane of [1,-1]){
    let x=m.center(g.d)+lane*(g.x-m.center(g.d))+s*g.w
    let y=m.ground(x,g.d)
    bands.push([x,y+2.8,-g.d,.23,5.8,.23,0,lane===1?0xffaf0b:0x42647a])
    bands.push([x+s*.52,y+4.5,-g.d,1.03,1.81,.08,0,lane===1?0xffb518:0x50647c])
   }
  }
  if(g.fork)continue
  for(let s of [-1,1]){
   let x=g.x+s*g.w,y=m.ground(x,g.d),z=-g.d,h=fly?18:last?(g.big?10:8):g.big?7.4:5.9
   if(last)h+=Math.max(y,m.ground(g.x-s*g.w,g.d))-y   // 终点两根杆顶拉平,横幅不断成两截
   casts.push([x,y*0+g.d,.12,2,h]);poles.push([x,y+h*.48,z,.116,h*1.11,.116])
   let width=fly?1.64:g.big?1.95:1.08;owner.push(gi)
   flags.push([x+s*width*.51,y+h*.683,z,-s*width,h*.679,width,0,last?0xffeca1:0xffffff])

   for(let j=0;j<5;j++)bands.push([x,y+.52*j,z,.136,.27,.136,0,j%2?0xfb3513:0xffffff])
   if(last)bands.push([x-s*g.w*.5,y+h+.1,z,g.w+.24,.42,.18,0,0xff3915])
  }
 }
 let slate=rockMaterial(),mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide}),flat=new T.MeshStandardMaterial(),box=new T.BoxGeometry()
 mat.maskNode=nearby();let bark=new T.MeshStandardMaterial({color:0x312326});bark.maskNode=nearby()
 lift(group,m)
 group.userData.cells=[]
 rocks.forEach((l,i)=>sectors(group,stone(i,low?8:13),stone(i,4),slate,l,low?108:167))
 trees.forEach((l,i)=>sectors(group,spruce(i,low),spruce(i,true),mat,l,low?108:140))
 group.userData.focus=(d,time)=>{
  for(let j=0;j<pos.count;j++){
   const t=.5-pos.getX(j),y=pos.getY(j)
   pos.setZ(j,t*(.152*Math.sin(y*8+t*6-time*4.4)+.036*Math.cos(t*10-time*9.7)-.16))
  }
  pos.needsUpdate=true
  for(let {mid,a,b,threshold} of group.userData.cells){
   let r=Math.abs(mid-d)
   a.visible=r<threshold;b.visible=!a.visible&&r<836
  }
 }
 let stems=inst(group,new T.CylinderGeometry(.8,1,1,7),bark,trunks)
 inst(group,box,flat,poles);let bannerGeo=new T.PlaneGeometry(1,1,10,18),pos=bannerGeo.attributes.position
 for(let j=0;j<pos.count;j++){
  let t=.5-pos.getX(j),y=pos.getY(j)
  pos.setZ(j,.115*t*Math.sin(y*9+t*5)-.125*t)
  pos.setY(j,y+.033*t*Math.cos(t*5)-.091*Math.pow(Math.max(0,y*2),8)*t*t)
 }
 let cloth=inst(group,bannerGeo,new T.MeshBasicMaterial({map:banner(),side:T.DoubleSide}),flags);inst(group,box,new T.MeshBasicMaterial(),bands)
 extras(group,m,fly,race,cloth,flags,owner);if(m.sight)sights(group,m,fly,casts)
 // 撞到的树往外弯一下再弹回来:让开视线,也看得出撞了
 let bent=null,mat4=new T.Matrix4(),lean=new T.Matrix4(),root=new T.Matrix4()
 function tilt(w,a){
  root.makeTranslation(w.p[0],w.y,w.p[2]);lean.makeRotationZ(a);lean.premultiply(root);root.invert();lean.multiply(root)
  w.home.forEach(([mesh,i,home])=>{mesh.setMatrixAt(i,mat4.multiplyMatrices(lean,home));mesh.instanceMatrix.needsUpdate=true})
 }
 group.userData.bend=p=>{
  let w=p?.hit&&p.phase==='run'?woods.get(p.hit.x+','+p.hit.d):null,t=w?p.t-p.hit.t:9
  if(w&&t<1.7)w.home??=[...w.p.at,[stems,w.n]].map(([mesh,i])=>{let h=new T.Matrix4();mesh.getMatrixAt(i,h);return [mesh,i,h]})
  else w=null
  if(bent&&bent!==w)tilt(bent,0)
  if(w)tilt(w,p.hit.dir*(t<.7?1.1*Math.min(1,t/.07):1.1*Math.exp(-(t-.7)*4.5)*Math.cos((t-.7)*7)))
  bent=w
 }
 group.userData.shadow=()=>{
  caster(casts)
  cloth.material.color.set(m.contrast?0x22ffff:U.night.value?0xb9c4d9:0xfff7ed)
 }
 return group
}

// 漏门变灰、雪花、跳台、雪面弯线
function extras(group,m,fly,race,cloth,flags,owner){
 let data=group.userData,temp=new T.Object3D(),zero=new T.Matrix4().makeScale(0,0,0),keep=new T.Matrix4()
 let grey=race&&flags.length>2?new T.InstancedMesh(cloth.geometry,new T.MeshBasicMaterial({map:greyBanner(),side:T.DoubleSide}),flags.length):null
 if(grey){grey.frustumCulled=false;group.add(grey)}
 let list=m.flakes||[],mesh=null,spin=[]
 if(list.length){
  mesh=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:flakeSkin(),transparent:true,depthWrite:false,side:T.DoubleSide,fog:false}),list.length)
  mesh.frustumCulled=false;mesh.renderOrder=30;group.add(mesh)
 }
 data.reset=()=>{
  if(grey){for(let i=0;i<flags.length;i++){grey.getMatrixAt(i,keep);cloth.getMatrixAt(i,temp.matrix);if(temp.matrix.determinant()===0){cloth.setMatrixAt(i,keep)}grey.setMatrixAt(i,zero)}
   cloth.instanceMatrix.needsUpdate=grey.instanceMatrix.needsUpdate=true}
  spin.length=0;list.forEach((f,i)=>spin[i]=0)
 }
 data.miss=k=>{
  if(!grey)return
  owner.forEach((o,i)=>{if(o===k){cloth.getMatrixAt(i,keep);grey.setMatrixAt(i,keep);cloth.setMatrixAt(i,zero)}})
  cloth.instanceMatrix.needsUpdate=grey.instanceMatrix.needsUpdate=true
 }
 data.take=i=>{spin[i]=.001}
 let size=fly?2.4:.96
 data.sparkle=(cam,d,time,dt,p,px=p.x)=>{
  if(!mesh)return
  list.forEach((f,i)=>{
   let near=(f.d>d-.6||spin[i])&&f.d<d+(fly?210:62)
   if(spin[i])spin[i]+=dt*4
   if(!near||spin[i]>1)return mesh.setMatrixAt(i,zero)
   let grow=1+spin[i]*1.5,s=size*grow*(spin[i]?1-spin[i]:1)*clamp((d+(fly?210:62)-f.d)/20)*(fly?1:ahead(p,f,f.d-d))
   if(spin[i]){let t=spin[i];s=size*.62*(1-t);temp.position.set(px,m.ground(px,d)+p.h+1+t*1.5,-d-.9)}   // 捡到的跟着人往上飘,不会糊到镜头上
   else temp.position.set(f.x,(f.g??=m.ground(f.x,f.d))+f.y+.1*Math.sin(time*3+i),-f.d)
   temp.quaternion.copy(cam.quaternion);temp.rotateZ(Math.sin(time*1.4+i*.7)*.5);temp.scale.set(s,s,1);temp.updateMatrix();mesh.setMatrixAt(i,temp.matrix)
  })
  mesh.instanceMatrix.needsUpdate=true
 }
 if(m.ramps){
  let mat=deckMaterial(deck())
  for(let r of m.ramps)for(let g of kicker(m,r))group.add(new T.Mesh(g,mat))
  let posts=[]
  for(let r of m.ramps)for(let s of [-1,1])for(let j=0;j<4;j++){
   let x=r.x+s*(r.w+.55);posts.push([x,m.base(x,r.d)+r.rise+.2+j*.42,-r.d,.17,.42,.17,0,j%2?0xffffff:0xfb3513])
  }
  inst(group,new T.BoxGeometry(),new T.MeshBasicMaterial(),posts)
  if(!m.open&&!m.aim)return data.reset()
  let paint=new T.Mesh(m.open?dye(m):dye(m,m.aim,16,104),dyeMaterial())
  paint.renderOrder=2;group.add(paint)
 }
 data.reset()
}
