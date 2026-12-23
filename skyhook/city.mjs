import * as T from './vendor/three.webgpu.js'
import {uniform,positionWorld,cameraPosition,smoothstep,interleavedGradientNoise,screenCoordinate} from './vendor/three.tsl.js'
import {random} from './route.mjs'
import {clamp,pos} from './sim.mjs'
export const pi=Math.PI, tau=pi*2, V=(...p)=>new T.Vector3(...p),group=parent=>{let o=new T.Group;parent.add(o);return o}
let loader=new T.TextureLoader
const maps=new Map()
export function map(key,x=1,y=1){
 const id=key+x+':'+y
 if(!maps.has(id)){
  let t=loader.load(new URL(key+'.webp',import.meta.url).href)
  t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(x,y);t.anisotropy=4;maps.set(id,t)
 }
 return maps.get(id)
}
export function mesh(parent,geo,col,x,y,z,extra={}){
 let C=extra.unlit?T.MeshBasicMaterial:T.MeshStandardMaterial
 let {unlit,...opts}=extra
 let o=new T.Mesh(geo,new C({color:col,...opts}))
 o.position.set(x,y,z);parent.add(o);return o
}
export function grid(w,h,fn){
 let vert=[],uv=[],ix=[]
 for(let j=0;j<=h;j++)for(let i=0;i<=w;i++){
  let k=i+j*(w+1);vert.push(...fn(i/w,j/h));uv.push(i/w,1-j/h)
  if(i<w&&j<h)ix.push(k,k+1,k+w+1,k+1,k+w+2,k+w+1)
 }
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(vert,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g
}
const roofGeo=grid(10,8,(u,v)=>{
 let x=2*u-1,z=2*v-1
 return [x*.5,.75*(1-Math.max(Math.abs(x)*.75,Math.abs(z)))**2+.38*(x*z)**4,z*.5]
})
const plank=new T.BoxGeometry(),rail=new T.CylinderGeometry(.5,.5,1,8)
const spire=new T.CylinderGeometry(.04,.5,1,12),plane=new T.PlaneGeometry()
const glow={map:map('flare'),transparent:true,depthWrite:false,blending:T.AdditiveBlending}
const gold=0xfacc72,red=0x9c3426,wood=0x592f27
const dummy=new T.Object3D(),color=new T.Color()
export class City{
 constructor(scene){
  this.scene=scene;this.batches={}
  // Dither only scenery between the follow camera and the courier.
  // World-space depth keeps the same aperture in landscape and portrait.
  const eye=this.eye=uniform(V())
  const approach=this.approach=uniform(0)
  const off=positionWorld.sub(eye)
  const axis=cameraPosition.sub(eye)
  const radius=off.xy.sub(axis.xy.mul(off.z.max(0).div(axis.z))).length()
  const cut=smoothstep(-1.8,-.35,off.z.add(approach.mul(18))).mul(smoothstep(-1.1,-.76,off.y.add(approach.mul(3))))
   .mul(smoothstep(2.35,4.6,radius.sub(approach.mul(2.4))).oneMinus())
  const visible=cut.lessThanEqual(interleavedGradientNoise(screenCoordinate.xy))
  let add=(name,geo,max,opt={},basic=false)=>{
   const mask=!opt.transparent&&!['feather','paper','strand','wire'].includes(name)
   let m=mask?new (basic?T.MeshBasicNodeMaterial:T.MeshLambertNodeMaterial)(opt):
    new (basic?T.MeshBasicMaterial:T.MeshLambertMaterial)(opt)
   if(mask)m.maskNode=visible
   let o=new T.InstancedMesh(geo,m,max);o.frustumCulled=false;o.count=0
   scene.add(o);this.batches[name]=o
  }
  add('rock',grid(24,10,(u,v)=>{
   let a=u*tau,r=.51-.18*v+.054*Math.sin(9*a+v)+.036*Math.cos(17*a+v*4)+.071*Math.cos(7*a)+.02*Math.sin(a*8+v*20)
   return [Math.cos(a)*r,.5-v,Math.sin(a)*r]
  }),210,{map:map('c0_512',3,12),side:T.DoubleSide})
  add('brick',plank,250,{map:map('c0_512',3,10)})
  add('roof',roofGeo,960,{map:map('tile',4,2),side:T.DoubleSide})
  add('beam',plank,4600,{map:map('c3_512',1,1)})
  add('flat',plank,2000)
  add('pole',rail,4700)
  add('tip',spire,680)
  add('water',plank,300,{map:map('water',1,4)})
  add('glass',plank,960,{map:map('window',3)},true)
  add('walk',plank,20,{map:map('c3_512',3,3),normalMap:map('n3_512',3,3)})
  add('flag',plane,520,{map:map('silk'),side:T.DoubleSide})
  add('leaf',plane,350,{map:map('tree'),alphaTest:.42,side:T.DoubleSide})
  for(let i=0;i<4;i++)add('mist'+i,plane,100,{map:map('cloud'+i),transparent:true,depthWrite:false},true)
  add('wire',rail,360)
  add('lamp',new T.SphereGeometry(.5,12,9),480,{},true)
  add('halo',plane,600,glow,true)
  add('spar',rail,640)
  add('ice',grid(16,10,(u,v)=>{
   let a=u*tau,r=(.32+.34*v+.09*Math.cos(a*7+v*2)+.05*Math.sin(12*a))
   return [r*Math.cos(a),.5-v-.052*Math.sin(a*6),r*Math.sin(a)]
  }),360,{map:map('c0_512',4,12),side:T.DoubleSide})
  add('paper',new T.SphereGeometry(.5,8,6),350,{},true)
  add('strand',rail,560)
  add('feather',plane,80,{side:T.DoubleSide})
  // Cotton folds and flared cuffs. Two silhouettes share the same washing line.
  for(let shirt of [0,1])add('wash'+shirt,grid(14,12,(u,v)=>{
   let w=shirt?(v<=.42?1:.56):1
   return [(u-.5)*w,-v,.055*Math.sin(u*19+v*2)+.2*v*v]
  }),100,{side:T.DoubleSide})
  add('robe',new T.CylinderGeometry(.28,.54,1,10),90)
  add('mill',new T.TorusGeometry(5,.27,6,48),24)
  add('sail',plane,110,{map:map('silk'),side:T.DoubleSide})
  add('kite',grid(8,6,(u,v)=>[(u-.5)*(1-.85*Math.abs(v*2-1)),.15*Math.sin(u*2*pi)+.18*Math.sin(u*pi),v-.5]),32,{map:map('silk'),side:T.DoubleSide})
  add('ring',new T.TorusGeometry(1,.019,6,40),90,{},true)
  add('light',plank,470,{},true)
  this.sky=mesh(scene,grid(80,24,(u,v)=>{
   let a=(u-.5)*3.8,b=(.535-v)*2.5
   return [680*Math.sin(a)*Math.cos(b),680*Math.sin(b),-680*Math.cos(a)*Math.cos(b)]
  }),0xffffff,0,0,0,{unlit:true,map:map('sky0'),side:T.DoubleSide,fog:false,depthWrite:false})
  // Draw the distant unlit sky last among opaque draws to take advantage of early depth testing.
  this.sky.renderOrder=99
  this.sun=new T.DirectionalLight(0xffdfac,3.2);this.sun.position.set(60,70,-45)
  this.ambient=new T.HemisphereLight(0xfff8ee,0x948092,1.8);scene.add(this.sun,this.ambient)
  this.sea=mesh(scene,new T.PlaneGeometry(1800,1800),0xffebda,0,-145,0,{unlit:true});this.sea.rotation.x=-pi/2
  this.scraps=group(scene)
  this.mark=mesh(scene,new T.TorusGeometry(1.7,.065,6,48),0xffeb8f,0,0,0,{unlit:true})
 }
 put(key,c,x,y,z,w,h=w,d=w,rx=0,ry=0,rz=0){
  let m=this.batches[key]
  if(rx===0&&ry===0&&rz===0)dummy.matrix.set(w,0,0,x,0,h,0,y,0,0,d,z,0,0,0,1)
  else{dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.set(w,h,d);dummy.updateMatrix()}
  if(m.count>=m.instanceMatrix.count)throw Error(key+' overflow')
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.set(c))
 }
 line(c,a,b,r,key='pole'){
  let m=this.batches[key],v=b.clone().sub(a)
  if(m.count>=m.instanceMatrix.count)throw Error(key+' overflow')
  dummy.position.lerpVectors(a,b,.5);dummy.scale.set(r,v.length(),r);dummy.quaternion.setFromUnitVectors(V(0,1,0),v.normalize());dummy.updateMatrix()
  m.setMatrixAt(m.count,dummy.matrix);m.setColorAt(m.count++,color.set(c))
 }
 tower(x,y,z,w,levels,r,near,inv=false){
  const P=this.put.bind(this),dir=inv?-1:1,pal=[0x597e7a,0x405776,0x8a5341,0x727682,0x447478,0x504958]
  const tile=[0,0xe5eef4,0x885846,0x418582,0xa34a36,0x384e62,0x453659,0x5f9575,0x635361,0xdb9253][this.zone]||pal[Math.floor(r()*pal.length)],body=r()<.4?0xeab98a:0xc86d42
  let H=w*.4
  P('rock',0x827d89,x,y-76*dir,z,w*1.21,148,w*1.21,inv?pi:0)
  P('brick',0x948585,x,y-4*dir,z,w*.78,8,w*.78)
  if(near){
   for(let i=0;i<3;i++){
    let f=1-i*.09,b=y-dir*(6+12*i)
    P('roof',tile,x,b-dir*3,z,1.39*w*f,5,w*1.33*f,inv?pi:0)
    P('glass',0xcc6d39,x,b-dir*5,z,w*f,4,w*f)
    P('beam',0xad5a3c,x,b-dir*7,z,w*f*1.1,.59,w*f*1.1)
    for(let j of [-1,1]){
     P('flag',0xb53d28,x+j*w*.37,b-dir*12,z+w*.61*f,1.4,17)
     for(let l of [-1,1])this.line(wood,V(x+j*w*f*.49,b-dir*7,z+l*w*f*.49),V(x+j*w*f*.29,b-dir*12,z+l*w*f*.29),.53)
    }
   }
  }
  for(let j=0;j<levels;j++){
   let a=w*(1-j*.074),h=y+dir*H*j,top=h+H*dir
   P('beam',body,x,h+H*.43*dir,z,a*.73,H*.9,a*.73)
   P('glass',this.night?0xffd798:0xd29e76,x,h+H*.5*dir,z,a*.745,H*.59,a*.745)
   P('flat',wood,x,top-.16*H*dir,z,a*.89,.19*H,a*.89)
   P('roof',tile,x,top-.09*H*dir,z,a*1.23,H*1.27,a*1.16,inv?pi:0)
   P('beam',0xad452d,x,h,z,a*.91,.34,a*.91)
   if(near){
    for(let s of [-1,1]){
     P('flat',red,x,h+dir*1.1,z+s*a*.44,a*.89,.14,.14)
     P('flat',red,x+s*a*.44,h+dir*1.1,z,.14,.14,a*.89)
     for(let t=-2;t<=2;t+=2){
      let k=t*a*.19
      P('pole',0xaa3221,x+k,h+dir*.41*H,z+s*a*.38,.38,H*.87,.38)
      P('pole',0x982b20,x+s*a*.38,h+dir*.41*H,z+k,.38,H*.87,.38)
      P('beam',0xc56b39,x+k,h+dir*.63,z+s*a*.44,.14,1.25,.14)
      P('beam',0xc56b39,x+s*a*.44,h+dir*.63,z+k,.14,1.25,.14)
     }
     for(let t of [-1,1]){
      let X=x+s*a*.59,Z=z+t*a*.56,Y=top+.3*dir*H
      this.line(gold,V(x+s*a*.34,top,Z-t*a*.22),V(X,Y,Z),.19)
      P('tip',gold,X,Y+dir*.7,Z,.41,1.7,.41,inv?pi:0)
      if(j%2===0&&t===1){
       P('lamp',0xff531e,X,Y-1.6,Z,1.14,1.5);P('halo',0xff4c0b,X,Y-1.6,Z+.4,6)
       P('pole',wood,X,Y-1,Z,.06,3)
       P('flag',r()<.4?0xff984c:0xe84939,X,Y-4,Z,.57,3)
      }
     }
    }
   }
  }
  let t=y+dir*H*(levels+.8)
  P('tip',gold,x,t+dir*2,z,1.03,7,1.03,inv?pi:0)
  P('beam',wood,x,t,z,w*.49,.41,.42)
  if(near)P('flag',0xffffff,x+w*.46,y,z+w*.51,2.1,17)
 }
 tree(x,y,z,r){
  let P=this.put.bind(this)
  for(let i=0;i<6;i++){
   let a=x+(r()-.5)*9,b=y+3+r()*7,c=z+r()*4
   this.line(wood,V(x,y,z),V(a,b,c),.39)
   P('leaf',this.zone===1?0xefeeee:[0xffb8b0,0xf57b73,0xffdcc3,0xe98790][i%4],a,b,c,4+r()*3,4+r()*3,1,0,r()-.5,r()-.5)
  }
 }
 // Sheltered walkway along one side of a checkpoint roof.
 gallery(x,h,z,side,id){
  const P=this.put.bind(this),X=x+side*13.4,Z=z-(id?5.9:9.4)
  P('beam',0x672e24,X,h-3.46,Z,10.3,6.5,6.3)
  P('beam',0xa65133,X,h-.17,Z+1,10.8,.48,9)
  P('glass',this.night?0xfff5bd:0xffcf94,X,h+1.93,Z,9.98,3.85,4.1)
  P('beam',wood,X,h+3.76,Z,10.35,.59,6.7)
  P('roof',0x476065,X,h+4.14,Z,12.37,2.55,9.5)
  for(let k=-2;k<=2;k++){
   P('pole',red,X+2.43*k,h+1.97,Z+2.17,.25,3.94)
   P('beam',wood,X+2.43*k,h+.53,Z+5,.15,1,.15)
  }
  P('beam',wood,X,h+1.01,Z+5,10.1,.13,.13)
  for(let k of [-1,1]){
   let a=X+4.84*k
   P('pole',wood,a,h+1.85,Z+4.45,.16,3.83)
   this.line(wood,V(a,h,Z+5),V(a,h-5,Z+1),.44)
   P('pole',wood,a,h+2.55,Z+4.45,.72,.92)
   P('lamp',0xff7428,a,h+2.55,Z+4.45,.88,1.04)
   P('halo',0xff7626,a,h+2.55,Z+4.93,4.7)
   P('pole',gold,a,h+1.76,Z+4.45,.09,.69)
  }
  this.homes.push({X,Y:h+.08,Z:Z+3.1,id,side})
 }
 street(t,s){
  const P=this.put.bind(this),ink=0x241c2b
  for(let {X,Y,Z,id,side} of this.homes){
   if(Z+s>11||Z+s< -123)continue
   const tick=t+id*13.91
   // Sleeves, bun, skirts and stepping feet in silhouette against lit paper.
   for(let j=0;j<=id%2;j++){
    const phase=tick*.46+j*pi,step=Math.sin(tick*5.2+j)
    let x=X+Math.sin(phase)*3.09,y=Y+Math.abs(step)*.064,z=Z+.64*j
    const cloth=j?0x501e24:ink
    for(let k of [-1,1]){
     this.line(ink,V(x,y+.67,z+k*.095),V(x+k*.29*step,Y+.065,z+k*.095),.146,'spar')
     this.line(cloth,V(x,y+1.23,z+k*.19),V(x-k*.26*step,y+.74,z+k*.22),.235,'spar')
    }
    P('robe',cloth,x,y+.78,z,.78,.81,.81)
    P('robe',cloth,x,y+1.18,z,.66,.54,.91,pi)
    P('lamp',ink,x,y+1.62,z,.39,.45,.38)
    if(j||id%3)P('lamp',ink,x-.06,y+1.88,z,.21,.19,.19)
    else P('tip',0x41251b,x,y+1.88,z,.83,.26)
   }
   if(this.zone===6)continue
   const T=u=>V(X+9.68*(u-.5),Y+3.53-.42*Math.sin(pi*u),Z+1.35)
   for(let i=0;i<8;i++)this.line(wood,T(i/8),T((i+1)/8),.039,'spar')
   for(let i=0;i<4;i++){
    const {x,y,z}=T(.5+side*(.39-i*.146)),shirt=(i+id)%2
    P('wash'+shirt,[0xffe4b0,0x76afb0,0xce6354,0x414a6d,0xffbc60][(i+id)%5],x,y,z,shirt?1.31:.94,shirt?1.09:1.39,.83,-.16-.22*Math.sin(t*2+i+id),0,.048*Math.sin(tick*3+i))
   }
  }
 }
 roof(n,r){
  const P=this.put.bind(this),x=n.x,y=n.h,z=19-n.s
  P('brick',0xc8b7a7,x,y-15,z,13,22,13)
  P('rock',0x777079,x,y-85,z,18,129,18)
  for(let i of [0,1]){
   P('roof',0x475970,x,y-13-i*8,z,21-i*2,4,20)
   P('glass',0xc37742,x,y-14-i*8,z,15,3,15)
   P('beam',red,x,y-16-i*8,z,16,.52,16)
  }
  P('glass',0xd69d70,x,y-4,z,14,4,14)
  P('roof',0x526679,x,y-4.1,z,23,4,23)
  P('walk',0xc48558,x,y-.26,z-1.5,16,.52,17)
  for(let t of [-1,1]){
   P('beam',red,x+7.95*t,y,z-1, .35,.42,18)
   P('flat',gold,x+6.6*t,y+.015,z-1.5,.1,.035,17)
   for(let i=0;i<9;i++){
    P('pole',red,x+7.8*t,y+.7,z-9+i*2,.25,1.4)
    P('tip',gold,x+7.8*t,y+1.6,z-9+i*2,.32,.5)
   }
   P('flat',red,x+7.8*t,y+1.25,z-1,.22,.21,16.7)
  }
  this.gallery(x,y,z,n.i%2?-1:1,n.i)
  this.tree(x+(n.i%2?1:-1)*8,y,z-3,r)
 }
 height(s,route){
  let n=route.nodes.find(n=>n.s>s)||route.nodes.at(-1);return n.h
 }
 rebuild(p){
  let P=this.put.bind(this),z=this.zone=p.route.z
  let theme=[0,1,2,0,0,1,2,0,1,0][z]
  this.homes=[]
  this.night=theme===2
  this.sky.material.map=map('sky'+theme)
  this.sky.material.color.set([0xffffff,0xd2eeee,0xffdda8,0xffeace,0xffdeaa,0x999cc6,0x8791be,0xdcffff,0xffebf5,0xffc697][z])
  if(this.fogZone!==z)this.scene.fog=new T.FogExp2([0xfadfc8,0xb8d1d9,0x453956,0xffeac6,0xffdbac,0x697699,0x191c38,0xd4f0f8,0xc4b6c5,0xffc595][z],z===6?.017:.0046)
  this.fogZone=z;this.sun.intensity=this.night?.46:z===5?1.2:3.3
  this.ambient.intensity=z===6?.26:this.night?.73:1.32
  this.sea.material.color.copy(this.scene.fog.color)
  let r=random(234+z)
  for(let o of Object.values(this.batches))o.count=0
  for(let i=Math.floor(p.s/45)-1;i<Math.floor(p.s/45)+9;i++){
   r=random(7749+z*556+i*88271)
   for(let side of [-1,1]){
    let Z=-i*45+r()*18
    let X=side*(29+24*r()),H=-49+r()*61+this.height(i*45,p.route)
    let near=i*45-Math.floor(p.s/45)*45<165
    let lv=2+Math.floor(r()*5)
    const bell=z===0&&p.route.j>=1&&(i+side+p.route.j)%4===0
    if(bell){
     const h=this.height(i*45,p.route)+5,R=8+2*p.route.j
     P('rock',0x817678,X,h-R-68,Z,R*2,136,R*2)
     for(let face of [-1,1]){
      P('ring',0xf8c680,X,h,Z+face*1.3,R+.45)
      for(let f=0;f<22;f++){
       const a=f*pi/11
       P('beam',0x951f12,X+R*Math.cos(a),h+R*Math.sin(a),Z+face*.62,2.1,R*.30,1.4,0,0,a)
      }
     }
     P('roof',0x34536a,X,h+R,Z,1.8*R,6,10)
     P('beam',red,X,h+R-.12,Z,1.64*R,1.2,9)
     P('lamp',0xffad44,X,h+.9,Z,5.6,7.5)
     P('halo',0xff740f,X,h+.9,Z+3.3,18)
     P('wire',wood,X,h+R*.5,Z,.17,R)
     for(let j of [-1,1]){
      P('flag',0xdc4322,X+j*R*.75,h+R-11,Z,2.3,22)
      P('pole',gold,X,h+.9+j*3.55,Z,3.2,.64)
     }
    }else if(z!==1||i%3===0)this.tower(X,H,Z,11+r()*9,lv,r,near,z===8&&i%2===0)
    if(!bell&&near&&z!==1&&z!==6)this.tree(X-side*9,H,Z+7,r)
    let Y=this.height(i*45,p.route)
    if(z===1){
     for(let k=0;k<3;k++){
      let h=Y+36*r()+k*15
      P('ice',0x7b8a97,X+side*(9+k*19),h-62,Z+11*k,29+k*9,124,36)
      P('ice',0xfaebdb,X+side*(9+k*19),h-2,Z+11*k,23+k*6,15,29)
      P('ice',0xbac2c6,X+side*(6+k*17),h+1,Z+11*k,15,14,22)
     }
    }
    if(z===2)for(let k=0;k<13;k++){
     let x=side*(24+r()*61),h=Y-44+r()*96,d=Z-39*r()
     P('paper',k%3===0?0xec4827:0xff7042,x,h,d,1.45,2.1)
     P('halo',0xfc361b,x,h,d+.7,6)
    }
    if(z===3){
     let h=Y-16
     for(let j of [-1,1]){
      P('brick',0xa29b82,side*24+j*5,h-3,Z,1.5,7,49)
      P('beam',red,side*24+j*5,h+1,Z,.59,1,49)
     }
     P('water',0xa3dae2,side*24,h-1.9,Z,10,.7,48)
     for(let j=0;j<8;j++)P('water',0xb2d4dc,side*(19+j*.23),h-43,Z-j*.51,.26,84,.42)
    }
    if(z===4){
     for(let a=0;a<2;a++){
      let h=Y-28+i%4*9
      P('beam',0x964933,side*37,h,Z+a*3,39,.87,2.7,0,.15,side*(.24+i%3*.13))
      this.line(wood,V(side*46,h+23,Z+a*3),V(side*18,h-9,Z+a*3),.4,'strand')
      this.line(wood,V(side*46,h+23,Z+a*3),V(side*54,h-5,Z+a*3),.4,'strand')
     }
    }
    if(z===5){
     for(let j=0;j<4;j++)P('mist'+j,0x665e85,side*(45+j*46),Y+64+r()*32,Z,170,92)
     if(i%3===0)for(let j=0;j<7;j++){
      let pt=k=>V(side*(53+Math.cos(k*61+i)*8),Y+55-k*12,Z)
      this.line(0xc5afff,pt(j),pt(j+1),.7,'strand')
     }
    }
    if(z===6&&i%2===0){
     P('brick',0x282535,side*32,Y-18,Z,15,109,49)
     P('roof',0x41414a,side*31,Y+37,Z,28,11,54)
     for(let j=0;j<10;j++){
      P('paper',0xff3212,side*23,Y+12,Z+j*4,1.54,2.58)
      P('halo',0xff3622,side*23,Y+12,Z+j*4+.9,7)
     }
    }
    if(z===7&&i%2===0){
     let h=Y+21+18*r()
     P('kite',side===1?0xffde76:0x91fce9,side*29,h,Z,36,25,26,-.6,.24,side*.38)
     for(let j=0;j<10;j++){
      let pt=k=>V(side*(31+Math.sin(k+i)*5),h-2.5*k,Z+3*k)
      this.line(0xb32d19,pt(j),pt(j+1),.72,'strand')
     }
    }
    if(z===9&&i%2===0){
     for(let j=0;j<3;j++)P('ring',0xffc05a,0,Y+5,Z-j*4,31+4*j)
     for(let j=0;j<12;j++){
      let a=j*pi/12
      P('beam',gold,side*36*Math.sin(a),Y+5+36*Math.cos(a),Z-4,1,9,1.4,0,0,-side*a)
     }
     P('beam',0xbc2018,side*22,Y+9,Z,2.37,86,2.37)
     P('flag',0xfff4b2,side*19,Y+8,Z,5.5,61)
    }
    for(let j=0;j<(z===1||z===6||i%2?1:2);j++){
     let x=side*(72+j*68+r()*33),y=-88+r()*90
     this.tower(x,y,Z-22*j,14+r()*15,2+Math.floor(r()*7),r,false,z===8)
    }
    for(let j=0;j<4;j++)P('mist'+(j+i+500)%4,this.night?0x574779:z===5?0x9597be:0xfff6ec,side*(j*46+r()*31),this.height(i*45,p.route)-47-r()*37,Z-r()*56,100+r()*65,70+r()*52)
    if(near&&i%3===1){
     for(let j=0;j<9;j++){
      let a=j/9,b=a+1/9
      let at=t=>V(X*(1-t)+side*85*t,H+6-13*Math.sin(t*pi),Z-50*t)
      this.line(wood,at(a),at(b),.13,'wire')
      let v=at(b);P('lamp',0xff591b,v.x,v.y-1,v.z,1.3,2)
     }
    }
   }
  }
  for(let n of p.route.nodes.slice(Math.max(0,p.idx-2),p.idx+10)){
   r=random(98+n.i)
   if(n.roof)this.roof(n,r)
   const X=n.x,Y=n.h,Z=-n.s
   if(n.wind)for(let t of [-1,1]){
    P('wire',wood,X+t*8,Y+4,Z+9,.16,29)
    for(let j=0;j<4;j++)P('light',0xe1ffff,X+t*(7.7+j*.27),Y+11-j,Z+10+j*1.3,.33,.24,9,0,.23*t)
   }
   if(n.snow){
    const t=n.snow
    for(let k=0;k<16;k++){
     let size=5+r()*8
     const x=X+t*(3-k*1.14)
     P('ice',k%2?0xa4c6e4:0xd8faff,x,Y+16-size*.5,Z-11-r(),1.25,size,1.4,0,0,.09*Math.sin(k))
     if(k%3===0)P('light',0xcdfaff,x,Y+15-size,Z-10.2,.09,1.6,.1)
    }
    P('beam',0x255171,X-t*5,Y+16,Z-11,18.9,.7,2.2)
    P('light',0xceffff,X-t*5,Y+16.52,Z-11,19.2,.42,2.46)
    P('ring',0x21fff5,X+t*7,Y+3,Z-11,3)
    P('beam',0x426079,X+t*4,Y+10,Z-11,.29,10,.28)
   }
   if(n.drift)for(const {x,y,s,low} of n.drift){
    const color=low?0xff6023:0x4bffec
    P('ring',color,x,y,-s,6.25)
    P('ring',0x00505f,x,y,-s-.2,6.55)
    P('ring',0xffcb59,x,y,-s,2.7)
    for(let j of [-1,1]){
     P('lamp',0xffb04b,x+j*6.4,y,-s,1.1,1.5)
     P('halo',color,x+j*6.4,y,-s+.6,5.2)
     P('flag',low?0xad2108:0x167776,x+j*6.4,y-5,-s,1.1,7.9)
     for(let k=0;k<5;k++)P('light',k%2?color:0xfeffff,x+j*(7+k*.6),y+k*.55,-s,2.3-k*.38,.27,.3,0,0,j*.64)
     if(low)for(let l=0;l<2;l++)P('light',0xffad42,x+j*1.52,y+7.7+l*1.7,-s,4,.62,.43,0,0,j*.54)
    }
   }
   if(n.span){
    for(let j of [-1,1])this.line(wood,V(X+j*7,Y-3,Z+5),V(X+j*9,Y-11,Z-21),.59)
   }
   if(n.gale){
    // An amber disc at the speed check, with two swept wings.
    P('ring',0xffd66b,X,Y+5,Z-11,10)
    P('ring',0xffa33e,X,Y+5,Z-11,10.6)
    for(const j of [-1,1])for(let k=0;k<5;k++){
     const w=7-k
     P('light',k%2?0xffcd6c:0xfff6c2,X+(9+w*.45)*j,Y+6-k*1.38,Z-11,w,.56,.32,0,0,j*.39)
    }
   }
   if(n.lock){
    const j=n.lock
    P('pole',gold,X+1.45*j,Y-6,Z-11,.3,42)
    for(let i=0;i<9;i++)P('light',0xfd3615,X-5*j,Y-5+i*2.1,Z-11,13,.12,.12)
    P('flag',0xffbc84,X-4*j,Y+4,Z-11,3,19)
    P('ring',0x67ffec,X+6*j,Y+4,Z-11,4)
   }
   if(n.watch){
    for(let i=0;i<7;i++){
     P('lamp',0xff1409,X-n.watch*(2+i*2.5),Y+3,Z-11,1.41,3)
     P('halo',0xfe290b,X-n.watch*(2+i*2.5),Y+3,Z-10,9)
     P('wire',wood,X-n.watch*(2+i*2.5),Y+20,Z-11,.12,45)
    }
    P('light',0xff3121,X,Y+3,Z-11,.25,34)
   }
   if(n.ceiling){
    let H=Y+n.ceiling+2,Z1=Z-11
    P('tip',gold,X,H+2,Z1,2,5,2,pi)
    for(let i=0;i<5;i++){
     P('roof',0x564259,X,H+5+i*7,Z1,19+i*4,6,15+i*3,pi)
     P('glass',0xffba6f,X,H+9+i*7,Z1,13+i*4,5,13+i*3)
     P('beam',red,X,H+11+i*7,Z1,17+i*4,.9,15+i*3)
    }
    P('light',0xff5237,X,H,Z1,44,.17,.24)
   }
   if(n.seal||n.race||n.i===p.route.nodes.length-1){
    for(let i=0;i<3;i++)P('ring',i?gold:0xff6224,X,Y+6,Z-i*5,10+i*3)
   }
   if(n.i%6===4&&z===3){
    for(let t of [-1,1])for(let j=0;j<13;j++)P('water',0xa3c1d2,X+t*(18+j*.45),Y-49,Z+j*.27,.45,100,.41)
   }
   if(n.gate||n.i===p.route.nodes.length-1){
    let w=n.width
    for(let j of [-1,1]){
     let x=n.x+j*w
     P('pole',red,x,n.h-17,-n.s,1,69)
     P('flag',0xffffff,x+j*1.6,n.h+5,-n.s,2.4,19)
     for(let h of [-3,11,15])P('pole',gold,x,n.h+h,-n.s,1.2,.53)
    }
    P('beam',red,n.x,n.h+16,-n.s,w*2+5,1.1,1.4)
    P('roof',0x588080,n.x,n.h+16.8,-n.s,w*2+8,3.3,6)
   }
  }
  this.static={}
  for(let [k,o] of Object.entries(this.batches)){
   this.static[k]=o.count;this.upload(o,0)
  }
 }
 upload(o,from){
  if(!o.instanceColor||o.count<=from)return
  for(let attr of [o.instanceMatrix,o.instanceColor]){
   // Static architecture is overwritten only at chunk boundaries.
   attr.clearUpdateRanges()
   attr.addUpdateRange(from*attr.itemSize,(o.count-from)*attr.itemSize)
   attr.needsUpdate=true
  }
 }
 draw(p,c,selected){
  // If the courier is climbing up through a roof lip, also open a
  // window in the facade ahead until the feet reach the walkway.
  const roof=p.route.nodes[p.idx]
  this.approach.value=roof?.roof?clamp((roof.h-p.y)/2,0,1)*clamp((43-roof.s+p.s)/10,0,1):0
  this.eye.value.set(p.x,p.y+1.1,-p.s)
  this.sky.position.copy(c.position);this.sea.position.z=-p.s
  let id=Math.floor(p.s/45)
  let rebuilt=id!==this.key||this.route!==p.route
  if(rebuilt){this.key=id;this.route=p.route;this.rebuild(p)}
  for(let [k,v] of Object.entries(this.static))this.batches[k].count=v
  let P=this.put.bind(this)
  this.street(p.t,p.s)
  if(this.zone!==6){
   for(let i=0;i<19;i++){
    let t=p.t*5+i*199,X=13*Math.sin(t*.03)+i*1.8-13,Y=12+Math.sin(t*.38)*1.4+i%4+this.height(p.s,p.route),Z=-p.s-88+Math.sin(t*.1)*17
    for(let j of [-1,1])P('feather',0x372023,X+j*.53,Y,Z,1.31,.24,.1,0,0,j*.73*Math.sin(t*1.6))
   }
  }
  if(p.ride>p.s){
   P('kite',0xfccc79,p.x,p.y+3.65,-p.s-1.7,8,3,4,-.12,0,.09*Math.sin(p.t*4))
   for(let j of [-1,1])this.line(gold,V(p.x+j*.87,p.y+1,-p.s-.55),V(p.x+j*2.47,p.y+3.63,-p.s-1.7),.035,'spar')
  }
  for(let n of p.route.nodes.slice(Math.max(0,p.idx-1),p.idx+8)){
   for(let side of n.side?[0,n.side]:[0]){
    let a=pos(n,p.t,side),x=a.x,y=a.y,z=-a.s,active=selected&&selected.i===n.i&&side===(selected.branch||0)
    let col=active&&!side&&n.lift?0xfff6a5:n.zap?0xc18cff:n.watch?0xfaffff:side?0x5cfff4:0xffb523
    if(n.span){
     for(let i=0;i<11;i++){
      let dz=p.trigger>=n.i?Math.min(95,Math.max(0,p.s-n.s-i)*1.4):0
      P('beam',0xe4a352,x,n.h+1-dz,z-1.5*i,16,.55,1.29,0,0,.08*Math.sin(i))
     }
    }
    if(n.wheel){
     let angle=p.t*n.wheel
     P('mill',wood,n.x,n.y,z-.5,1)
     P('mill',gold,n.x,n.y,z-.6,.83)
     for(let i=0;i<12;i++){
      let b=angle+i*pi/6,X=n.x+5*Math.cos(b),Y=n.y+5*Math.sin(b)
      this.line(red,V(n.x,n.y,z-.5),V(X,Y,z-.5),.22,'spar')
      P('beam',wood,X,Y,z-.4,1.33,.28,1.47,0,0,b+pi*.5)
     }
    }
    if(n.zap){
     for(let j of [-1,1])for(let i=0;i<5;i++)this.line(0x9a6fff,V(x+j*(i%2+1),y+i*4,z),V(x+j*(2-i%2),y+(i+1)*4,z),.24,'spar')
     P('ring',0xbb95ff,x,y,z,2.3)
    }
    if(n.kite&&!(p.ride>p.s&&p.s>=n.s)){
     let S=clamp(p.s-n.s,0,90),Y=n.h+7+Math.sin(p.t*3)
     P('kite',0xfdbc56,x,Y,z-17-S,18,12,8,-.14,0,.05*Math.sin(p.t*3))
     for(let j of [-1,1])for(let i=0;i<7;i++)P('sail',0xff9636,x+j*(5-i*.31),Y-i*.91,z-16-S+i*.4,.66,1.38,1,-.46,0,j*-.35)
    }
    if(n.lift){
     P('lamp',0xb3351b,x,y+5,z,3.75,4.9)
     P('halo',0xff7833,x,y+5,z+2,10)
     for(let j of [-1,1])P('spar',red,x+j,y+2,z,.09,4,.09,0,0,-j*.25)
    }
    if(!n.lift)P('wire',0x47211a,x,y+55,z,.09,107)
    if(n.i%4===1&&side===0){
     this.line(wood,V(x-37,y+7,z-3),V(x,y+2.2,z),.13,'wire')
     this.line(wood,V(x,y+2.2,z),V(x+37,y+7,z-3),.13,'wire')
     for(let j of [-1,1])for(let k=0;k<7;k++)
      P('flag',k%2?0xfac33e:0xef765e,x+j*(4+2*k),y+2+k*.26,z-k*.15,1.15,1.73)
    }
    if(n.lift)for(const j of [-1,1])for(const t of [-1,1])
     P('light',side?0x59ffff:0xfffcd8,x+j*2.5,y+t*.53,z,.93,.17,.19,0,0,t*j*.83)
    P('lamp',col,x,y,z,2.23,2.87)
    for(let j=-2;j<=2;j++)P('pole',0xb53818,x+j*.4,y,z+1.103-j*j*.079,.042,2.21,.042)
    P('pole',0xed5526,x,y,z,2.25,.037)
    P('pole',0xed5526,x,y-.38,z,2.17,.037)
    for(let j of [-1,1]){
     P('pole',wood,x,y+j*1.38,z,1.44,.31)
     P('pole',gold,x,y+j*1.2,z,1.54,.12)
     P('pole',red,x,y+j*.75,z,2,.068)
    }
    P('halo',col,x,y,z+1.13,active?14:9)
    for(let i=-1;i<2;i++)P('light',col,x+i*.26,y-2.35,z,.09,1.43+Math.sin(i+p.t)*.44,.1,0,0,.12*Math.cos(p.t+i))
    if(n.leap)P('ring',gold,x,y-9,z-11,5)
   }
  }
  if(selected)this.mark.position.set(selected.x,selected.y,-selected.s)
  this.mark.material.color.set(selected?.branch?0x74fffc:this.night?0xfffbd3:0xffeb8f)
  this.mark.visible=!!selected;this.mark.scale.setScalar(1.24+.09*Math.sin(6*p.t))
  for(let [k,o] of Object.entries(this.batches)){
   if(o.count>this.static[k])this.upload(o,rebuilt?0:this.static[k])
  }
 }
}
