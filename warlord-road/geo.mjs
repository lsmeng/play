import * as T from './res/three.core.js'
export {T}
export const {sin,cos,PI,pow,abs,min,max}=Math,V=(...a)=>new T.Vector3(...a)
let seed=434
export function srand(s){seed=s}
export const rnd=(a=0,b=1)=>a+(b-a)*((seed=seed*16807%2147483647)/2147483647)
export function group(g,x=0,y=0,z=0){let o=new T.Group;o.position.set(x,y,z);g?.add(o);return o}
let cache={}
export function canvas(w,h,paint){
 let c=document.createElement('canvas');c.width=w;c.height=h;paint(c.getContext('2d'),w,h)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
export async function textures(){
 let loader=new T.TextureLoader
 await Promise.all([0,1,3,4,5,6,7].map(async i=>{
 let [a,b]=await Promise.all(['c','n'].map(async(k,j)=>{let t=await loader.loadAsync('res/'+k+i+'_1024.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;if(!j)t.colorSpace=T.SRGBColorSpace;return t}))
 // Shared material packs store XY in RG and roughness in B.
 let c=document.createElement('canvas');c.width=b.image.width;c.height=b.image.height
 let ctx=c.getContext('2d');ctx.drawImage(b.image,0,0)
 let image=ctx.getImageData(0,0,c.width,c.height),p=image.data
 let small=document.createElement('canvas');small.width=small.height=512
 let rough=small.getContext('2d'),r=rough.createImageData(512,512)
 for(let j=0;j<p.length;j+=4){
 let x=p[j]/127.5-1,y=p[j+1]/127.5-1
 if(!(j&4)&&!(j&4096)){let k=(j>>13)*2048+((j&4095)>>1);r.data[k+1]=Math.min(255,117+p[j+2]*.75);r.data[k+3]=255}
 p[j+2]=127.5*(1+Math.sqrt(Math.max(.04,1-x*x-y*y)))
 }
 ctx.putImageData(image,0,0);rough.putImageData(r,0,0)
 b.image=c;b.needsUpdate=true
 let q=new T.CanvasTexture(small);q.wrapS=q.wrapT=T.RepeatWrapping
 cache[i]={map:a,normalMap:b,roughnessMap:q}
 }))
}
export function mat(color,type='iron',extra={}){
 let metal=type==='iron'||type==='bronze',base=metal?cache[5]:cache[type]
 let m=new T.MeshStandardMaterial({color,...base,roughness:metal?.5:type===6?.87:.77,metalness:metal?.53:.04,normalScale:new T.Vector2(1,1).multiplyScalar(metal?.38:type===6?.73:.96),...extra})
 m.userData.key=type;return m
}
export function obj(g,geom,m,x=0,y=0,z=0){
 let o=new T.Mesh(geom,m);o.position.set(x,y,z);g.add(o);o.castShadow=o.receiveShadow=true;return o
}
let cube=new T.BoxGeometry,ball=new T.SphereGeometry(1,14,10)
export function box(g,m,x,y,z,w,h,d,r=0){let o=obj(g,cube,m,x,y,z);o.scale.set(w,h,d);o.rotation.z=r;return o}
export function ell(g,m,x,y,z,w,h,d,r=0){let o=obj(g,ball,m,x,y,z);o.scale.set(w,h,d);o.rotation.z=r;return o}
export function rod(g,m,a,b,r,q=r,n=10){
 let p=V(...a),d=V(...b).sub(p),o=obj(g,new T.CylinderGeometry(q,r,d.length(),n),m,...p.addScaledVector(d,.5).toArray())
 o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o
}
export function wire(g,m,pts,r,n=5){
 return obj(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),max(6,pts.length*2),r,n),m)
}
export function surface(g,m,u,v,fn,rep=1){
 let a=new T.PlaneGeometry(1,1,u,v),p=a.attributes.position,t=a.attributes.uv
 for(let i=0;i<p.count;i++){let x=t.getX(i),y=1-t.getY(i);p.setXYZ(i,...fn(x,y));t.setXY(i,x*rep,y*rep)}
 a.computeVertexNormals();return obj(g,a,m)
}
// horizontal elliptical sections: height, fore/aft, width, optional center offset
export function form(g,m,rings,fold=0,n=32){
 return surface(g,m,n,rings.length-1,(u,v)=>{
 let [y,x,z,f=0]=rings[Math.round(v*(rings.length-1))],a=2*PI*u,k=1+fold*(sin(a*9+v*2)+.5*cos(a*13-v*4))
 return [x*k*cos(a)+f,y,z*k*sin(a)]})
}
export function batch(g,shadow=true){
 g.updateWorldMatrix(true,true);let inv=g.matrixWorld.clone().invert(),batches=new Map
 g.traverse(o=>{
 if(!o.isMesh)return
 let m=o.material,key=m.userData.key??m.uuid
 if(!batches.has(key))batches.set(key,{m:m.clone(),p:[],n:[],uv:[],c:[],idx:[]})
 let b=batches.get(key),a=o.geometry.attributes,i0=b.p.length/3,trans=inv.clone().multiply(o.matrixWorld),norm=new T.Matrix3().getNormalMatrix(trans),v=V(),idx=o.geometry.index,c=m.color
 for(let i=0;i<a.position.count;i++){
 v.fromBufferAttribute(a.position,i).applyMatrix4(trans);b.p.push(v.x,v.y,v.z)
 v.fromBufferAttribute(a.normal,i).applyNormalMatrix(norm);b.n.push(v.x,v.y,v.z)
 b.uv.push(a.uv.getX(i),a.uv.getY(i));b.c.push(c.r,c.g,c.b)
 }
 for(let i=0;i<(idx?.count||a.position.count);i++)b.idx.push(i0+(idx?idx.getX(i):i))
 })
 g.clear()
 for(let b of batches.values()){
 let a=new T.BufferGeometry
 for(let [k,id] of [['position','p'],['normal','n'],['uv','uv'],['color','c']])a.setAttribute(k,new T.Float32BufferAttribute(b[id],k==='uv'?2:3))
 a.setIndex(b.idx);b.m.color.set(0xffffff);b.m.vertexColors=true;b.m.side=T.DoubleSide
 let o=obj(g,a,b.m);o.castShadow=shadow
 }
 return g
}
export function clean(g){g.traverse(o=>{if(o.isSprite){o.material.map?.dispose();o.material.dispose()}
 if(o.isMesh){if(o.material.map?.isCanvasTexture)o.material.map.dispose();if(![cube,ball].includes(o.geometry))o.geometry.dispose();o.material.dispose()}});g.removeFromParent()}
// Build grass, leaves and pine branches into one indexed buffer per texture.
// These all live in the same coordinate system and never move independently.
export function landscapeSheets(parent){
 const buffers=new Map()
 function put(m,w,h,fn){
 let k=m.userData.key
 let b=buffers.get(k)
 if(!b){b={m,p:[],uv:[],rgb:[],index:[]};buffers.set(k,b)}
 const base=b.p.length/3,col=m.color
 for(let y=0;y<=h;y++)for(let x=0;x<=w;x++){
 const u=x/w,v=y/h,[a,b1,c]=fn(u,v)
 b.p.push(a,b1,c);b.rgb.push(col.r,col.g,col.b);b.uv.push(u,1-v)
 if(x<w&&y<h){let i=base+y*(w+1)+x;b.index.push(i,i+w+1,i+1,i+w+1,i+w+2,i+1)}
 }
 }
 function finish(){
 for(let b of buffers.values()){
 const a=new T.BufferGeometry()
 a.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
 a.setAttribute('color',new T.Float32BufferAttribute(b.rgb,3))
 a.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
 a.setIndex(b.index);a.computeVertexNormals()
 let m=b.m.clone();m.vertexColors=true;m.side=T.DoubleSide;m.color.set(0xffffff)
 obj(parent,a,m).castShadow=false
 }
 buffers.clear()
 }
 return {put,finish}
}
