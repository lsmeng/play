import {fracture,restore,landing} from './fracture.mjs'
import {T,V,Batch,tau,mat} from './geom.mjs'
import {rng,h} from './sim.mjs'
import {dimensions} from './tower.mjs'
function aggregate(){
 const g=new T.IcosahedronGeometry(.51),p=g.attributes.position
 for(let j=0;j<p.count;j++){
  let x=p.getX(j),y=p.getY(j),z=p.getZ(j),r=1+.23*Math.sin(13*x+27*y+14*z)
  p.setXYZ(j,x*r,y*r,z*r)
 }
 g.computeVertexNormals();return g
}
let chips,glass,dust=[],random,particles=[],count,active=false
function dustMap(){
 let c=document.createElement('canvas');c.width=c.height=128
 let ct=c.getContext('2d'),r=rng(89)
 for(let j=0;j<170;j++){
  let a=tau*r(),l=38*r(),x=64+Math.cos(a)*l,y=64+Math.sin(a)*l
  let g=ct.createRadialGradient(x,y,0,x,y,10+r()*20),v=Math.floor(150+r()*100)
  g.addColorStop(0,'rgba('+v+','+v+','+v+',.21)');g.addColorStop(1,'rgba(245,235,220,0)');ct.fillStyle=g;ct.fillRect(0,0,128,128)
 }
 return new T.CanvasTexture(c)
}
const tmp=new T.Object3D()
export const debris={
 init(scene,low){
  count=low?290:760
  chips=new T.InstancedMesh(aggregate(),new T.MeshStandardMaterial({roughness:.89,flatShading:true,map:mat[5].map}),count)
  glass=new T.InstancedMesh(new T.TetrahedronGeometry(.86),new T.MeshStandardMaterial({metalness:.81,roughness:.09,color:0xb0e5fc,envMapIntensity:2.4}),count)
  for(let o of [chips,glass]){scene.add(o);o.frustumCulled=false;o.visible=false;o.castShadow=false}
  let map=dustMap()
  for(let i=0;i<(low?30:68);i++){
   let o=new T.Sprite(new T.SpriteMaterial({map,transparent:true,depthWrite:false,color:i%4?0xdcc9b2:0xada696}))
   o.visible=false;scene.add(o);dust.push(o)
  }
 },
 clear(){restore();particles=[];active=false;for(let o of [chips,glass,...dust])o.visible=false},
 step(t,r,objs,world,l,cam){
  if(!(t>=0)){for(let o of objs)for(let m of o.children)if(m.material?.map&&m.material.isMeshBasicMaterial)m.visible=true;if(active)this.clear();return}
  for(let o of objs)for(let m of o.children)if(m.material?.map&&m.material.isMeshBasicMaterial)m.visible=t<.09;let k=r.failed,N=l.n,sc=world.scale.x,Y=world.position.y,ground=Y+h*k*sc
  if(!active){
   active=true;let R=rng(l.seed);const end=r.frames.at(-1),way=Math.sign(end.x[k]-(end.x[k-1]??end.base))||1
   for(let j=0;j<count*2+dust.length;j++){
    let i=k+Math.floor(R()*(l.weak===k+1?1:N-k)),a=tau*R(),[w,d]=dimensions(l,i),x=Math.sin(a),z=Math.cos(a),v=R()*5+1
    let y=(i+R())*h*sc,delay=Math.sqrt((i-k)*.54)+R()*.27
    if(j>=count&&j<count*2)delay*=.56
    if(l.topple&&j%5>1){
     // Second burst, along the line where the block lands.
     const u=R(),side=R()*2-1,smoke=j>=count*2
     particles.push({x:way*(w+u*(N-k-1)*h)*sc,y:-.8+R()*2.2,lift:-ground-.6,z:side*d*sc,vx:way*(R()*3-.6),vz:side*(3+R()*7),vy:2+R()*7,w:sc*(.09+R()**3*(j<count?.7:.42)),d:R()*1.9+(smoke?.9:.37),a,delay:landing+u*.07-.03})
     if(j<count)chips.setColorAt(j,new T.Color([0xa99f94,0xe6dbc9,0xd6c5ae,0x6b625c,0x666975,0xba8f68][j%6]))
     continue
    }
    particles.push({x:x*w*sc,y:y+Y-(i-k)*(h-.8)*sc,lift:(i-k)*.64*sc,z:z*d*sc,vx:x*v*1.33,vz:z*v*1.29,vy:R()*4,w:sc*(.09+R()**3*(j<count?.74:.47)),d:R()*1.9+.37,a,delay})
    if(j<count)chips.setColorAt(j,new T.Color((l.type==="brick"?[0xd26031,0x992e13,0xd45620,0xd69a6a,0x843f31,0xb95c39]:l.type==="temple"||l.type==="wood"?[0x804926,0x7f4528,0x372d28,0x60412f,0x4c5257,0xad5627]:[0xa99f94,0xe6dbc9,0xd6c5ae,0x6b625c,0x666975,0xba8f68])[j%6]))
   }
   chips.instanceColor.needsUpdate=true
  }
  const frame=r.frames.at(-1)
  fracture(t,objs,k,Math.sign(frame.x[k]-(frame.x[k-1]??frame.base))||1,l)
  chips.visible=glass.visible=true
  for(let [j,p] of particles.entries()){
   let u=t-p.delay,smoke=j>=count*2
   if(smoke){
    let o=dust[j-count*2];o.visible=u>0
    if(u>0){o.position.set(p.x+p.vx*u*1.09,ground+p.lift+u*p.d*1.05,p.z+p.vz*u*1.09);o.scale.setScalar((.6+Math.min(u,1.42)*3.8*p.d)*(l.topple?2.1:1));o.material.opacity=(l.topple?.8:.29)*Math.min(1,4*u)*Math.exp(-u*.49-Math.max(0,u-1.15)*1.4);o.material.rotation=p.a+.27*u}
    continue
   }
   let g=j>=count,o=g?glass:chips,time=Math.max(0,u),land=Math.hypot(p.x+p.vx*.65,p.z+p.vz*.65)<6.3?ground:Math.hypot(p.x+p.vx*.65,p.z+p.vz*.65)<10?.68:-.82,y0=land+p.w*.24
   let impact=(p.vy+Math.sqrt(p.vy**2+36*Math.max(0,p.y-y0)))/18
   let v=Math.min(time,impact),b=Math.max(0,time-impact),dy=p.vy*v-9*v*v+Math.max(0,b*(3-8*b))
   tmp.position.set(p.x+p.vx*(v+.3*Math.min(.48,b)),Math.max(y0,p.y+dy),p.z+p.vz*(v+.3*Math.min(.48,b)))
   tmp.rotation.set(p.a+v*4,v*(7+p.d)+p.d,v*(3+p.a))
   tmp.scale.set(u<0?0:p.w*p.d,u<0?0:p.w*(g?.021:.82),u<0?0:p.w)
   tmp.updateMatrix();o.setMatrixAt(j%count,tmp.matrix)
  }
  chips.instanceMatrix.needsUpdate=glass.instanceMatrix.needsUpdate=true
 }
}
