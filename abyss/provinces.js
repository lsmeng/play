import * as T from './vendor/three.webgpu.js'
import {rng} from './sim.mjs'
import {scatter} from './reef.js'
import {ice} from './basins.mjs'
const {sin:S,cos:C,PI,abs}=Math,tau=2*PI,col=c=>new T.Color(c)
export function provinces(scene,g,low,maps,update){
 const R=rng(8121+g.id),id=g.id
 if(id===1){
  const frost=new T.MeshStandardMaterial({normalMap:maps.crags,normalScale:new T.Vector2(.77,.45),roughness:.39,emissive:0x144852,vertexColors:true,side:T.DoubleSide})
  const leads=[]
  for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
   const x=i*110,z=j*110,G=new T.PlaneGeometry(110,110,low?34:70,low?34:70).rotateX(PI/2).translate(x,0,z)
   const p=G.attributes.position,uv=G.attributes.uv,colors=[]
   for(let m=0;m<p.count;m++){
    const X=p.getX(m),Z=p.getZ(m),h=ice(X,Z),edge=abs(S(X*.055+.78*C(Z*.069)+.08*C(X*.7+Z*.53)))
    const c=col(0x438fa9).lerp(col(0xe3ffff),Math.min(1,(h-23)/14+Math.exp(-edge*12)))
    p.setY(m,h+Math.exp(-edge*9)*4);uv.setXY(m,X/13,Z/12);colors.push(...c)
   }
   G.setAttribute('color',new T.Float32BufferAttribute(colors,3));G.computeVertexNormals()
   let m=new T.Mesh(G,frost);m.castShadow=false;scene.add(m);leads.push({x,z,m})
  }
  update.push((t,c)=>{for(let {m,x,z} of leads)m.visible=abs(c.position.x-x)<146&&abs(c.position.z-z)<146})
  const fins=[]
  for(let p of g.points)for(let j=0;j<65;j++){
   let x=p.X+R()*70-35,z=p.Z+R()*60-30
   fins.push([x,ice(x,z)+2.4,z,2+R()*4,3.4+R()*3.2,3+R()*5,R()*.8,col(0xcbf8ff),R()*.8-.4,R()*.55])
  }
  const shelf=new T.SphereGeometry(1,18,13),pts=shelf.attributes.position
  for(let j=0;j<pts.count;j++){
   let x=pts.getX(j),y=pts.getY(j),z=pts.getZ(j)
   let r=1+.12*S(6*x+3*y)+.08*S(z*13+x*14)
   pts.setXYZ(j,x*r*(1+.5*y),y+.16*S(5*z-2*x),z*r)
  }
  shelf.computeVertexNormals()
  scatter(scene,shelf,new T.MeshStandardMaterial({normalMap:maps.crags,emissive:0x0c3545,roughness:.45}),fins)
 }
}
