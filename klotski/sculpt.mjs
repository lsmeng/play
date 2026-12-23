import * as T from 'three'
import {RoundedBoxGeometry} from './vendor/RoundedBoxGeometry.js'
const {cos,sin,PI}=Math
export const TAU=2*PI,V=(...a)=>new T.Vector3(...a),group=(parent,x=0,y=0,z=0)=>{let g=new T.Group();parent?.add(g);g.position.set(x,y,z);return g}
export const brass='@e3ad55',bronze='@aa642e',o='281613',ink='17131a',bone='ffe5ae',red='ab2114',jade='198980',pearl='bde9d5'
export const mats={},tex={}
export function init(){
 for(let k of ['wood','ore','silk','stone']){
  let t=tex[k]=new T.TextureLoader().load(k+'.jpg')
  t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.colorSpace=T.SRGBColorSpace
 }
 for(let [k,t,metalness,roughness,bumpScale] of [['@','ore',.79,.33,.013],['#','wood',.06,.42,.011],['','wood',.035,.56,.005],['!','silk',0,.83,.018],['~','stone',.13,.29,.009]]){
  mats[k]=new T.MeshStandardMaterial({vertexColors:true,map:tex[t],bumpMap:tex[t],metalness,roughness,bumpScale,side:T.DoubleSide})
 }
}
// Batch into a small set of indexed buffers. Project grain in sculpture space.
export class Carve{
 constructor(parent,offset=0){this.g=parent;this.offset=offset;this.data={}}
 put(geo,c,x=0,y=0,z=0,rx=0,ry=0,rz=0){
  let k=c.length===7?c[0]:'',rgb=new T.Color('#'+c.slice(-6)),d=this.data[k]??={p:[],n:[],u:[],c:[],i:[]}
  if(rx||ry||rz)geo.rotateX(rx).rotateY(ry).rotateZ(rz)
  let {position:p,normal:n}=geo.attributes,N=d.p.length/3,scale=k==='#'?.27:k==='!'?.24:k===''?.61:.56
  for(let i=0;i<p.count;i++){
   let a=p.getX(i)+x,b=p.getY(i)+y,h=p.getZ(i)+z,nx=n.getX(i),ny=n.getY(i),nz=n.getZ(i)
   d.p.push(a,b,h);d.n.push(nx,ny,nz)
   d.u.push((a+h*.39)*scale+this.offset,(b+h*.81)*scale+this.offset*.4)
   let v=(.76+nz*.24)*(geo.attributes.shade?.getX(i)??1)
   d.c.push(rgb.r*v,rgb.g*v,rgb.b*v)
  }
  if(geo.index)for(let j of geo.index.array)d.i.push(j+N)
  else for(let j=0;j<p.count;j++)d.i.push(j+N)
 }
 finish(shadow=true){
  for(let [k,d] of Object.entries(this.data)){
   let g=new T.BufferGeometry()
   for(let [name,a,s] of [['position',d.p,3],['color',d.c,3],['normal',d.n,3],['uv',d.u,2]])g.setAttribute(name,new T.Float32BufferAttribute(a,s))
   g.setIndex(d.i);let mesh=new T.Mesh(g,mats[k]);mesh.castShadow=shadow;mesh.receiveShadow=true;mesh.userData.kind=k;this.g.add(mesh)
  }
  this.data={};return this.g
 }
 box(c,x,y,z,w,l,h,r=0,angle=0,rx=0,ry=0){this.put(r?new RoundedBoxGeometry(w,l,h,1,r):new T.BoxGeometry(w,l,h),c,x,y,z,rx,ry,angle)}
 orb(c,x,y,z,w,l=w,h=w,angle=0,n=16){this.put(new T.SphereGeometry(1,n,Math.max(6,n/2)).scale(w,l,h),c,x,y,z,0,0,angle)}
 ring(c,x,y,z,r,t,s=1,a=0){this.put(new T.TorusGeometry(r,t,6,r<.08?18:36).scale(1,s,1),c,x,y,z,0,0,a)}
 disk(c,x,y,z,r,h,t=r,n=36,rx=0,ry=0){this.put(new T.CylinderGeometry(t,r,h,n).rotateX(PI/2),c,x,y,z,rx,ry)}
 lathe(c,x,y,z,arr,n=48){this.put(new T.LatheGeometry(arr.map(([r,h])=>new T.Vector2(r,h)),n).rotateX(PI/2),c,x,y,z)}
 line(c,t,pts,n=0){
  if(pts.length===2){let [a,b]=pts.map(p=>V(...p)),dir=b.clone().sub(a)
   this.put(new T.CylinderGeometry(t,t,dir.length(),8).applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize())).translate(...a.lerp(b,.5).toArray()),c);return}
  this.put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),n||pts.length*3,t,6,false),c)
 }
 // A tapered carved ridge swept along a spine.
 ridge(c,pts,r,depth=.6,n=16){
  let path=new T.CatmullRomCurve3(pts.map(p=>V(...p))),g=new T.PlaneGeometry(1,1,8,n)
  for(let i=0;i<=n;i++){
   let t=i/n,a=path.getPoint(t),v=path.getTangent(t),k=(Array.isArray(r)?r[0]*(1-t)+r[1]*t:r)*(.035+sin(PI*t)**.63)
   for(let j=0;j<=8;j++){
    let b=j*TAU/8
    g.attributes.position.setXYZ(i*9+j,a.x-v.y*k*cos(b),a.y+v.x*k*cos(b),a.z+depth*k*sin(b))
   }
  }
  g.computeVertexNormals();this.put(g,c)
 }
}
export function sheet(g,x,y,z,w,h,draw,size=512,unlit=false){
 let c=document.createElement('canvas');c.width=size;c.height=Math.round(size*h/w)
 draw(c.getContext('2d'),c.width,c.height)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4
 let m=new (unlit?T.MeshBasicMaterial:T.MeshStandardMaterial)({map:t,transparent:true,depthWrite:false})
 let mesh=new T.Mesh(new T.PlaneGeometry(w,h),m);mesh.position.set(x,y,z);g.add(mesh);mesh.receiveShadow=!unlit;return mesh
}
export function occlusion(g,x,y,z,w,h,str=.85){
 return sheet(g,x,y,z,w,h,(ctx,a,b)=>{ctx.filter='blur(7px)';ctx.fillStyle='rgba(13,4,0,'+str+')';ctx.fillRect(12,12,a-24,b-24)},160,true)
}
