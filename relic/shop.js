import * as T from 'three'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
import {mergeGeometries} from './vendor/BufferGeometryUtils.js'
export const V=(...a)=>new T.Vector3(...a),PI=Math.PI,tau=2*PI
const {sin,cos}=Math
export const M={}
export function rng(seed=84271){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
export async function palette(){
 const loader=new T.TextureLoader(),tex={}
 await Promise.all(['alloy','stone','wood','cloth'].map(async k=>{
  tex[k]=await Promise.all(['','N','R'].map(async suf=>{
   let t=await loader.loadAsync('maps/'+k+suf+'.webp')
   t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4
   if(!suf)t.colorSpace=T.SRGBColorSpace;return t
  }))
 }))
 function make(k,c,m,r,u='alloy',b=.6,o={}){
  let [map,normalMap,roughnessMap]=tex[u]
  let mat=new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,map,normalMap,roughnessMap,normalScale:new T.Vector2(b,b),...o})
  mat.shared=true;return M[k]=mat
 }
 make('brass',0xffc574,.87,.51,'alloy',.39)
 make('gold',0xffd594,.82,.39,'alloy',.31)
 make('bronze',0xac6633,.8,.72)
 make('black',0x3c2a20,.75,.67)
 make('steel',0xdbdfdd,.78,.33,'alloy',.23)
 make('iron',0x293233,.74,.78)
 make('patina',0x478981,.64,.73)
 make('wood',0xab5131,.06,.58,'wood',.56)
 make('walnut',0x612f20,.08,.65,'wood',.7)
 make('elm',0xc38952,.07,.64,'wood')
 make('dark',0x123939,.46,.57,'alloy',.36)
 make('blue',0x123350,.31,.68,'stone')
 make('jade',0x63dabb,.17,.31,'stone',.18,{emissive:0x157768,emissiveIntensity:.34})
 make('red',0xd13618,.19,.31,'stone',.17,{emissive:0x380900})
 make('white',0xffecc4,.12,.52,'stone')
 make('velvet',0x17403e,.07,1,'cloth')
 make('paper',0xb39d72,.07,.98,'cloth',.27)
 make('glass',0xa4e4e1,.58,.24,'stone',.13,{transparent:true,opacity:.17,depthWrite:false})
 make('water',0x006e88,.14,.37,'stone',.13,{emissive:0x016674,emissiveIntensity:.18})
 for(let [k,c,e] of [['light',0x78ffdc,2],['lamp',0xffb257,4],['beam',0xffe9a1,3],['ink',0x0b0b08,.42]]){
  M[k]=new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(e)});M[k].shared=true
 }
}
export function group(p,x=0,y=0,z=0){let a=new T.Group();p.add(a);a.position.set(x,y,z);return a}
export function mesh(p,g,m,x=0,y=0,z=0){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.castShadow=a.receiveShadow=!m.transparent&& !m.isMeshBasicMaterial;return a}
export function box(p,m,x,y,z,w,h,d,r=.035){
 return mesh(p,r?new RoundedBoxGeometry(w,h,d,1,r):new T.BoxGeometry(w,h,d),m,x,y,z)
}
export function lathe(p,m,x,y,z,arr,N=72){
 let g=new T.LatheGeometry(arr.map(t=>new T.Vector2(...t)),N)
 g.rotateX(PI/2);return mesh(p,g,m,x,y,z)
}
export function disc(p,m,x,y,z,r,h,N=r>.9?112:r>.22?52:22){
 let k=Math.min(h*.3,r*.14,.035),b=h/2
 let a=lathe(p,m,x,y,z,[[0,-b],[r-k,-b],[r-k,-b],[r,-b+k],[r,b-k],[r-k,b],[r-k,b],[0,b]],N)
 let g=a.geometry.attributes,po=g.position
 for(let j=0;j<po.count;j++)if(Math.abs(g.normal.getZ(j))>.92)g.uv.setXY(j,po.getX(j)/r*.5+.5,po.getY(j)/r*.5+.5)
 return a
}
export function sphere(p,m,x,y,z,r){return mesh(p,new T.SphereGeometry(r,r>.16?40:16,r>.16?28:10),m,x,y,z)}
export function ring(p,m,x,y,z,r,t,n=r>.85?120:r>.22?56:24){return mesh(p,new T.TorusGeometry(r,t,8,n),m,x,y,z)}
export function band(p,m,x,y,z,r,w,h){
 let l=r-w*.5,b=r+w*.5,k=Math.min(.02,w*.18,h*.22)
 return lathe(p,m,x,y,z,[[l,-h/2],[b,-h/2],[b,h/2-k],[b-k,h/2],[b-k,h/2],[l+k,h/2],[l+k,h/2],[l,h/2-k],[l,-h/2]],120)
}
export function line(p,m,a,b,w,round=false){
 let v=V(...b).sub(V(...a)),o=round?mesh(p,new T.CylinderGeometry(w/2,w/2,v.length(),10).rotateX(PI/2),m):box(p,m,0,0,0,w,w,v.length(),0)
 o.position.copy(V(...a).lerp(V(...b),.5));o.quaternion.setFromUnitVectors(V(0,0,1),v.normalize());return o
}
export function around(p,n,r,z,fn,offset=0){
 for(let j=0;j<n;j++){
  let a=j*tau/n+offset,g=group(p,r*sin(a),r*cos(a),z);g.rotation.z=-a;fn(g,j)
 }
}
export function screw(p,x,y,z,r=.068){
 disc(p,M.black,x,y,z,r*1.24,.018,16);disc(p,M.gold,x,y,z+.014,r,.037,16)
 box(p,M.iron,x,y,z+.033,r*1.43,r*.24,.009,0).rotation.z=Math.sin((x+z+4*y)*14)*3
}
export function ticks(p,r,z,n=120,scale=1){
 around(p,n,r,z,(a,j)=>box(a,j%5?M.brass:M.gold,0,0,0,(j%5?.012:.025)*scale,(j%5?.06:.13)*scale,.018,0))
}
export function canvasMap(w,h,paint){
 let a=document.createElement('canvas');a.width=w;a.height=h
 let c=a.getContext('2d');paint(c,w,h)
 let map=new T.CanvasTexture(a);map.anisotropy=8;map.colorSpace=T.SRGBColorSpace
 return map
}
export function print(p,x,y,z,w,h,paint,density=240){
 let map=canvasMap(Math.ceil(w*density),Math.ceil(h*density),paint)
 let m=new T.MeshStandardMaterial({map,metalness:.3,roughness:.65,transparent:true,depthWrite:false})
 let o=mesh(p,new T.PlaneGeometry(w,h),m,x,y,z);o.renderOrder=2;return o
}
export function text(p,x,y,z,word,h,color='#ffe2a1',w=h*(String(word).length*.69+.4)){
 return print(p,x,y,z,w,h,(c,W,H)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold '+H*.86+'px Georgia,serif';c.fillStyle=color;c.fillText(word,W/2,H*.56,W)
 },380)
}
export function dial(p,r,z,n=12,size=.2,offset=0,word=j=>j||n){
 return print(p,0,0,z,2*(r+size),2*(r+size),(c,W,H)=>{
  c.translate(W/2,H/2);c.rotate(offset);c.scale(W/2/(r+size),W/2/(r+size));c.fillStyle='#ffe4a4'
  c.textAlign='center';c.textBaseline='middle';c.font='bold 60px Georgia,serif'
  for(let j=0;j<n;j++){c.save();c.translate(0,-r);c.scale(size/60,size/60);c.fillText(word(j),0,0);c.restore();c.rotate(tau/n)}
 })
}
export function gear(p,r,n,z,m=M.brass,h=.18){
 const shape=new T.Shape(),a=tau/n,dep=r*1.68/n
 for(let j=0;j<n;j++)for(let [f,k] of [[0,-1],[.19,-1],[.31,1],[.63,1],[.76,-1]]){
  let b=(j+f)*a,R=r+k*dep;shape[j+f?'lineTo':'moveTo'](R*sin(b),R*cos(b))
 }
 shape.closePath()
 let hole=new T.Path();hole.absarc(0,0,r*.68,0,tau,true);shape.holes.push(hole)
 let g=new T.ExtrudeGeometry(shape,{depth:h,bevelSegments:2,bevelSize:.012,bevelThickness:.013,curveSegments:36})
 return mesh(p,g,m,0,0,z-h/2)
}
export function leaf(p,m,x,y,z,w,h,d=.032){
 let s=new T.Shape();s.moveTo(0,h/2);s.lineTo(w/2,-h*.22);s.lineTo(0,-h*.5);s.lineTo(-w/2,-h*.22);s.closePath()
 return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelThickness:.009,bevelSize:.008,bevelSegments:1}),m,x,y,z)
}
export function bake(p,skip=[]){
 p.updateWorldMatrix(true,true)
 let m=new T.Matrix4().copy(p.matrixWorld).invert(),map=new Map()
 function visit(a){
  if(a!==p&&(skip.includes(a)||a.userData.live))return
  if(a.isMesh&&a.material.shared&&!a.material.transparent){
   let key=a.material;if(!map.has(key))map.set(key,[]);map.get(key).push(a)
  }
  a.children.forEach(visit)
 }
 visit(p)
 for(let [mat,list] of map){
  if(list.length<2)continue
  let geos=list.map(a=>{
   let g=a.geometry;g.applyMatrix4(new T.Matrix4().multiplyMatrices(m,a.matrixWorld))
   if(!g.index)g.setIndex(new T.BufferAttribute(Uint32Array.from({length:g.attributes.position.count},(_,i)=>i),1))
   a.removeFromParent();return g
  })
  mesh(p,mergeGeometries(geos),mat)
  geos.forEach(g=>g.dispose())
 }
 function clean(a){for(let o of [...a.children])if(o.isGroup&&!o.userData.live&&!skip.includes(o)){clean(o);if(!o.children.length)o.removeFromParent()}}
 clean(p)
}
