import * as T from './vendor/three.webgpu.js'
import {puff} from './course-m26.mjs'
import {random,clamp} from './physics-m26.mjs'
const v=(...p)=>new T.Vector3(...p)
const white=new T.Color(0xffffff)
function cloudSkin(){
 let r=random(7911),table=Float32Array.from({length:65536},()=>r()),data=new Uint8Array(256*256*4)
 let n=(x,y)=>{
  let i=x|0,j=y|0,u=x-i,v=y-j
  u=u*u*(3-2*u);v=v*v*(3-2*v)
  let a=(i&255)+(j&255)*256
  return (table[a]*(1-u)+table[(a+1)&65535]*u)*(1-v)+(table[(a+256)&65535]*(1-u)+table[(a+257)&65535]*u)*v
 }
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  let x=i/128-1,y=j/128-1,b=0
  for(let k=2;k<160;k*=2)b+=(n((x+2)*k,(y+2)*k)-.5)*1.5/k**.74
  let a=clamp((1-Math.sqrt(x*x+y*y))*1.12+b*.57-.16)*clamp(4-4*Math.sqrt(x*x+y*y))
  let c=clamp(.83-.16*y+.24*b)*255
  data.set([c*.94,c*.97,c,255*a],4*(j*256+i))
 }
 let tex=new T.DataTexture(data,256,256)
 tex.flipY=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipMapLinearFilter;tex.generateMipmaps=true;tex.needsUpdate=true
 return tex
}
function cloud(parent,max,opacity=1,map=puff()){
 let mesh=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map,transparent:true,opacity,depthWrite:false}),max)
 mesh.frustumCulled=false;mesh.setColorAt(0,white);mesh.count=0;parent.add(mesh)
 let temp=new T.Object3D()
 return {mesh,add(x,y,z,w,h,cam,c=white){
  if(mesh.count>=max)return
  temp.position.set(x,y,z);temp.quaternion.copy(cam.quaternion);temp.scale.set(w,h,1);temp.updateMatrix()
  mesh.setColorAt(mesh.count,c);mesh.setMatrixAt(mesh.count++,temp.matrix)
 },done(){mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true}}
}
export function effects(scene,low){
 const root=new T.Group();scene.add(root)
 const chips=cloud(root,520,.94),skin=cloudSkin(),spray=cloud(root,760,.81,skin),snow=cloud(root,low?520:1370,.84),slide=cloud(root,194,.81,skin),steam=cloud(root,110,.28,skin)
 const mass=new T.PlaneGeometry(62,12,low?96:198,low?22:44).rotateX(-Math.PI/2)
 const ice=mass.attributes.position,original=ice.clone()
 const wall=new T.Mesh(mass,new T.MeshStandardMaterial({color:0xa7c6eb,roughness:1,side:T.DoubleSide}))
 root.add(wall);wall.frustumCulled=false
 const chunks=new T.InstancedMesh(new T.DodecahedronGeometry(.48,0),new T.MeshStandardMaterial({roughness:.99,flatShading:true}),low?100:360)
 chunks.frustumCulled=false;root.add(chunks)
 const block=new T.Object3D()
 let rng=random(8585),seeds=Array.from({length:1400},()=>[rng(),rng(),rng(),rng(),rng()])
 const spots=[],paths=[],hue=new T.Color()
 let track=[],acc=0
 const cut=[[-.123,-.002,1,0],[-.08,.011,.63,.26],[-.056,.018,.72,.44],[-.048,.001,.08,.61],[-.03,0,.125,.42],[.021,.001,.22,.28],[.043,.003,.22,.29],[.053,.018,.65,.29],[.076,.008,.58,.23],[.126,0,1,0]]
 for(let s of [-1,1]){
  let g=new T.PlaneGeometry(1,1,9,192),a=g.attributes.position,c=[]
  for(let i=0;i<a.count;i++){
   let [,,q,o]=cut[i%10]
   c.push(q*.75,q*.84,q,o)
  }
  g.setAttribute('color',new T.Float32BufferAttribute(c,4))
  let b=new T.Mesh(g,new T.MeshBasicMaterial({transparent:true,vertexColors:true,side:T.DoubleSide,depthWrite:false}))
  scene.add(b);b.frustumCulled=false;paths.push({s,b,a})
 }
 function reset(){track=[];spots.length=0;acc=0}
 function advance(p,dt){
  let {x,d,h,v,vx,t,m}=p
  acc+=dt
  if(acc<.016)return
  acc=0
  let yaw=Math.atan2(vx,v)
  let tail=track[0]
  if(tail)for(let f=1;f>=.25;f-=.25){
   let q=[x,d,h,yaw].map((t,i)=>t*(1-f)+tail[i]*f)
   if(f!==1)track.unshift(q)
  }
  track.unshift([x,d,h,yaw]);if(track.length>193)track.length=193
  if(!p.fly&&h<.08){
   let size=.88+Math.abs(p.lean)*.96+p.land*1.13+(p.down>.35?.35:0)+(p.brk?.8:0)
   for(let s of [-1,1])for(let j=0;j<17;j++){
    let q=rng()*size,u=.26+rng()*.29
    spots.push([x+s*.215-vx/v*u,m.ground(x,d)+.16+.11*rng(),d-u,t,s*(q*6.8+.84)-p.lean*3.4,q*5.47+.94,rng()*.19+.24,j<12?0:1])
   }
  }
  while(spots.length&&t-spots[0][3]>.46)spots.shift()
 }
 function draw(p,cam,storm,menu,clock,night){
  let {x,d,t,m}=p
  for(let q of [spray,snow,slide,steam,chips])q.mesh.count=0
  for(let {s,a,b} of paths){
   b.visible=track.length>1&&!p.fly&&!menu
   if(!b.visible)continue
   for(let j=0;j<track.length;j++){
    let [px,pd,h,yaw]=track[j]
    for(let i=0;i<10;i++){
     let [w,rise]=cut[i],offset=s*.21+w*(1+.14*Math.sin(pd*46)+.07*Math.cos(pd*11)+.32*Math.abs(yaw)),xx=px+Math.cos(yaw)*offset,dd=pd-Math.sin(yaw)*offset
     a.setXYZ(j*10+i,xx,m.ground(xx,dd)+.018+rise*(1+.32*Math.sin(pd*39+i))-(h>.08?.23:0),-dd)
    }
   }
   b.material.color.set(night?0x415c7b:0xeaf2fe);a.needsUpdate=true;b.geometry.setDrawRange(0,54*(track.length-1))
  }
  let base=night?0x8baecf:0xffffff
  if(!menu)for(let [px,y,pd,birth,vx,vy,age,big] of spots){
   let l=t-birth,f=1-l/age
   if(f<=0||l*p.v>4.6)continue
   let sz=big?(.18+4.46*l)*f:(.017+vy*.011)*f
   if(big){
    let fade=clamp(1-l*p.v*.239)
    spray.add(px+vx*l*.63,y+vy*l*.86-5*l*l,-pd+2*l,sz*1.66*fade,sz*fade,cam,hue.set(base))
   }
   else {
    let r=.005+.0036*vy
    chips.add(px+vx*l,y+vy*l-9*l*l,-pd+2*l,r,r*(1+vy*.175),cam,hue.set(night?0xbfd6ea:base))
    if(l<.12)chips.add(px-vx*l*.28,y+vy*l*.47-7*l*l,-pd+l,.017,.026,cam,hue.set(base))
   }
  }
  if(storm||menu){
   for(let j=0;j<(storm?snow.mesh.instanceMatrix.count:190);j++){
    let [a,b,c,u]=seeds[j],r=.013+u**4*.075
    snow.add(x+(a*30+clock*2.9)%30-15,cam.position.y+(b*19-clock*(2.05+u)+19e4)%19-10,cam.position.z-1-c*21,r,r*(storm?2:1),cam,hue.set(base))
   }
  }
  // 迎面飞过的雪粒,钉在雪坡上不动,越快越觉得快
  if(!storm&&!menu)for(let j=0;j<Math.min(260,seeds.length);j++){
   let [a,b,c,u]=seeds[j],span=46,pd=d-3+((c*span-d)%span+span)%span,r=.011+u**3*.03,px=x+(a-.5)*26
   snow.add(px,m.ground(px,pd)+.4+b*6.5,-pd,r*(1+p.v*.012),r,cam,hue.set(base))
  }
  wall.visible=chunks.visible=p.race&&!menu&&p.gap<46&&cam.position.z<-p.d
  if(chunks.visible){
   let z=d-p.gap
   for(let j=0;j<ice.count;j++){
    let x=m.center(z)+original.getX(j),u=original.getZ(j)+6
    let pd=z+3-u+1.24*Math.sin(x*.67+t*2.4)+.42*Math.sin(x*2.7+t*4.7)+.22*Math.cos(u*7+x)
    let crag=Math.sin(x*1.4+u*2+t*6)*Math.sin(u*2.4+t*8)+.38*Math.cos(x*8.5-u*5)+.69*Math.sin(x*.54+t*3)
    ice.setXYZ(j,x,m.ground(x,pd)-.56+clamp(u*.5)*(.55+crag*.64+4.1*(1-Math.exp(-u*.37))),-pd)
   }
   ice.needsUpdate=true;mass.computeVertexNormals()
   for(let j=0;j<chunks.count;j++){
    let [a,b,c,u,k]=seeds[j+240],px=m.center(d-p.gap)+(a-.5)*37+Math.sin(t*4+u*12)
    let pd=d-p.gap+3.1+Math.cos(px*.63)*1.7-b*5.1+Math.sin(k*21+t*3)
    let r=.026+u**4*.38
    block.position.set(px,m.ground(px,pd)+r*.46+c*.51+Math.abs(Math.sin(j+t*3.2))*.42,-pd)
    block.rotation.set(k*9-t*4.2,j+3*t,a)
    block.scale.set(r*.68,r*.95,r*1.33)
    block.updateMatrix();chunks.setMatrixAt(j,block.matrix)
    chunks.setColorAt(j,hue.set(0xc9e0ee).multiplyScalar(.49+b*.4))
   }
   chunks.instanceMatrix.needsUpdate=chunks.instanceColor.needsUpdate=true
  }
  if(p.race&&!menu){
   let front=d-p.gap
   for(let j=0;j<174;j++){
    let [a,b,c,u,k]=seeds[j],pd=front-b*10+1.8*Math.sin(t*2+u*7),px=m.center(pd)+71*(a-.5),r=5+u*12
    slide.add(px,m.ground(px,pd)+c*6.6+2.7*Math.cos(k*9+t*2),-pd,r,r,cam,hue.set(0xd2e2f2).multiplyScalar((night?.43:.83)*(.67+.57*c)))
   }
  }
  for(let j=0;j<96;j++){
   let [a,b,c,u]=seeds[j],px=(a-.5)*3800+clock*1.78,z=-m.len-740-b*1480
   let size=180+u*840
   steam.add(px,-m.s*m.len-15-c*140,z,size,size*.31,cam,hue.set(base).multiplyScalar(.73+.33*u))
  }
  for(let q of [spray,snow,slide,steam,chips])q.done()
 }
 return {advance,draw,reset}
}
