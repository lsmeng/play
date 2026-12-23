import * as T from './vendor/three.core.js'
export {T}
export const V=(...a)=>new T.Vector3(...a),tau=2*Math.PI
const geo={bush:new T.IcosahedronGeometry(.5),pine:new T.ConeGeometry(.5,1,6),box:new T.BoxGeometry(),rod:new T.CylinderGeometry(.5,.5,1,12),sphere:new T.SphereGeometry(.5,9,7),pebble:new T.SphereGeometry(.5,6,4),nut:new T.CylinderGeometry(.5,.5,1,6)}
const up=V(0,1,0),q=new T.Quaternion(),v=V(),n=V(),col=new T.Color()
export const mat={}
export async function materials(sc){
 const loader=new T.TextureLoader()
 function std(i,metalness,roughness,other={}){mat[i]=new T.MeshStandardMaterial({vertexColors:true,metalness,roughness,...other})}
 std('m',.6,.43);std('g',.86,.095,{envMapIntensity:2.1});std('paint',.18,.52)
 let shade=document.createElement('canvas');shade.width=shade.height=128
 let brush=shade.getContext('2d'),gradient=brush.createLinearGradient(0,0,0,128)
 for(let [offset,c] of [[0,'#776650'],[.13,'#f8e8bf'],[.26,'#fff8eb'],[.57,'#f2dbb8'],[1,'#6d6a67']])gradient.addColorStop(offset,c)
 brush.fillStyle=gradient;brush.fillRect(0,0,128,128)
 for(let i=0;i<128;i+=4){brush.fillStyle='rgba(0,0,0,.11)';brush.fillRect(0,i,128,1)}
 for(let i=0;i<2;i++){brush.fillStyle='#3c373455';brush.fillRect(i?113:0,0,15,128)}
 let blind=new T.CanvasTexture(shade);blind.colorSpace=T.SRGBColorSpace
 mat.pane=new T.MeshBasicMaterial({vertexColors:true,map:blind,toneMapped:false})
 mat.lit=new T.MeshBasicMaterial({vertexColors:true,toneMapped:false})
 mat.haze=new T.MeshBasicMaterial({vertexColors:true})
 await Promise.all([0,3,4,5,7,'sky'].map(async i=>{
 if(i==='sky'){
  let t=await loader.loadAsync('sky_kloppenheim_06_4k.webp')
  let can=document.createElement('canvas');can.width=4096;can.height=2048
  let c=can.getContext('2d');c.drawImage(t.image,0,0,4096,1024)
  let grad=c.createLinearGradient(0,1024,0,2048)
  grad.addColorStop(0,'#ab8164');grad.addColorStop(.25,'#433c38');grad.addColorStop(1,'#1f2326');c.fillStyle=grad;c.fillRect(0,1024,4096,1024)
  let horizon=c.createLinearGradient(0,885,0,1050)
  horizon.addColorStop(0,'rgba(240,160,123,0)');horizon.addColorStop(.84,'#c59c81');horizon.addColorStop(1,'#ad8368')
  c.fillStyle=horizon;c.fillRect(0,885,4096,165)
  let env=new T.CanvasTexture(can);env.mapping=T.EquirectangularReflectionMapping;env.colorSpace=T.SRGBColorSpace
  sc.environment=env;sc.environmentIntensity=1.55
  sc.background=env;sc.backgroundIntensity=1.85;sc.backgroundRotation.y=sc.environmentRotation.y=2.96
  return
 }
 let map=await loader.loadAsync('c'+i+'_1024.webp')
 map.colorSpace=T.SRGBColorSpace
 for(let m of [map]){m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=4}
 std(i,i===4?.25:.04,i===7?.49:.77,{map,bumpMap:map,bumpScale:i===5?.055:.11})
 }))
}
export class Batch{
 data={}
 add(k,color,x,y,z,a,b,c,kind='box',rot=null){
  const g=geo[kind],d=this.data[k]??={p:[],n:[],uv:[],c:[],i:[],spans:[]},offset=d.p.length/3
  col.set(color)
  let {position,normal,uv}=g.attributes
  for(let i=0;i<position.count;i++){
   n.fromBufferAttribute(normal,i)
   let u=Math.abs(n.x)>.5?c:a,w=Math.abs(n.y)>.5?c:b,scale=k===0?4.3:k===3?3:k===7?10:5
   if(k==='pane')d.uv.push(uv.getX(i),uv.getY(i));else d.uv.push(uv.getX(i)*u/scale+x*.131+z*.07,uv.getY(i)*w/scale+y*.12)
   v.fromBufferAttribute(position,i);v.set(v.x*a,v.y*b,v.z*c)
   if(rot){v.applyQuaternion(rot);n.applyQuaternion(rot)}
   d.p.push(x+v.x,y+v.y,z+v.z);d.n.push(n.x,n.y,n.z)
   d.c.push(col.r,col.g,col.b)
  }
  d.spans.push([d.p.length,x,y,z,a,b,c]);if(g.index)for(let i of g.index.array)d.i.push(i+offset);else for(let i=0;i<position.count;i++)d.i.push(i+offset)
 }
 // One watertight triangular concrete prism. All three edge faces remain after fracture.
 wedge(k,color,A,B,C,y,t){
  const d=this.data[k]??={p:[],n:[],uv:[],c:[],i:[],spans:[]}
  const x=(A[0]+B[0]+C[0])/3,z=(A[1]+B[1]+C[1])/3
  const v=[A,B,C].map(([a,b])=>V(a,y-t/2,b))
  v.push(...v.map(p=>V(p.x,p.y+t,p.z)))
  col.set(color)
  for(let face of [[0,1,2],[3,5,4],[0,3,4,1],[1,4,5,2],[2,5,3,0]]){
   const [a,b,c]=face.map(j=>v[j]),dir=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),i=d.p.length/3
   for(let j of face){
    const p=v[j]
    d.p.push(p.x,p.y,p.z);d.n.push(dir.x,dir.y,dir.z)
    d.uv.push(dir.y?p.x/5:(p.x+p.z)/5,dir.y?p.z/5:p.y/5)
    d.c.push(col.r,col.g,col.b)
   }
   d.i.push(i,i+1,i+2);if(face.length===4)d.i.push(i,i+2,i+3)
  }
  d.spans.push([d.p.length,x,y,z,3,t,3])
 }
 box(k,color,x,y,z,a,b,c,rz=0,ry=0,rx=0){this.add(k,color,x,y,z,a,b,c,'box',rz||ry||rx?q.setFromEuler(new T.Euler(rx,ry,rz,'YXZ')):null)}
 link(k,color,p,r,a,b=a,kind='box'){
  let d=V(...r).sub(V(...p)),len=d.length()
  this.add(k,color,(p[0]+r[0])/2,(p[1]+r[1])/2,(p[2]+r[2])/2,a,len,b,kind,q.setFromUnitVectors(up,d.normalize()))
 }
 finish(parent=new T.Group(),cast=true){
  for(let [k,d] of Object.entries(this.data)){
   let g=new T.BufferGeometry()
   for(let a of ['position','normal','uv','color'])g.setAttribute(a,new T.Float32BufferAttribute(d[a==='uv'?a:a[0]],a==='uv'?2:3))
   g.setIndex(d.i);g.spans=d.spans
   let o=new T.Mesh(g,mat[k]);o.castShadow=cast&&k!=='lit'&&k!=='pane';o.receiveShadow=cast;parent.add(o)
  }
  this.data={};return parent
 }
}
export function dispose(group){group.traverse(x=>{if(x.geometry)x.geometry.dispose()});group.clear()}
