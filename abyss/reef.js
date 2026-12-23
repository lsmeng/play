import * as T from './vendor/three.webgpu.js'
import {normalWorldGeometry,materialColor,mix,texture,positionWorld,smoothstep,uniform,positionGeometry,positionLocal,vec3,sin} from './vendor/three.tsl.js'
import {rng} from './sim.mjs'
import {smokers} from './smokers.js'
const {PI,cos,sqrt,abs}=Math, S=Math.sin, TAU=PI*2
const V=(...v)=>new T.Vector3(...v),C=c=>new T.Color(c),attr=(a,n)=>new T.Float32BufferAttribute(a,n)
export async function loadMaps(){
 const maps={}
 await Promise.all(['ocean','coast_Diffuse','coast_nor_gl','crags','basalt','ooze','sand'].map(async k=>{
  let m=maps[k]=await new T.TextureLoader().loadAsync(k+'.jpg')
  m.wrapS=m.wrapT=T.RepeatWrapping;m.anisotropy=k==='ocean'?1:4
  if(k==='ooze'||k==='basalt')m.colorSpace=T.SRGBColorSpace
 }))
 return maps
}
export function sprite(smoke=false){
 const c=document.createElement('canvas');c.width=c.height=128
 let ctx=c.getContext('2d'),img=ctx.createImageData(128,128)
 for(let i=0;i<16384;i++){
  let x=(i%128-64)/64,y=(i/128-64)/64,l=Math.sqrt(x*x+y*y)
  let n=smoke?.68+.2*S(x*8+cos(y*3))*S(y*5+x*3)+.11*S(x*16)*S(y*22)+.06*cos(x*36+y*54):1
  img.data.set([255,255,255,255*Math.max(0,1-l*l)**(smoke?2:4)*n],i*4)
 }
 ctx.putImageData(img,0,0);return new T.CanvasTexture(c)
}
export function scatter(root,geo,mat,transforms){
 const mesh=new T.InstancedMesh(geo,mat,transforms.length),o=new T.Object3D()
 transforms.forEach(([x,y,z,sx,sy,sz,yaw=0,tint,roll=0,tilt=0],i)=>{
  o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.rotation.set(tilt,yaw,roll);o.updateMatrix()
  mesh.setMatrixAt(i,o.matrix);if(tint)mesh.setColorAt(i,tint)
 })
 root.add(mesh);return mesh
}
function rock(seed,detail){
 let random=rng(seed),m=new T.SphereGeometry(1,detail,detail*.69|0),p=m.attributes.position,colors=[]
 let shape=.69+random()*.4
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i)
  let ridge=.074*S(x*7+z*2+seed)*cos(y*8+x*4)+.06*cos(x*9-y*19+z*4)+.059*S(x*16+y*24+z*8)*cos(z*15)+.098*S(y*6+seed+z*3)
  let r=.92+ridge+.07*S(x*33+z*13+y*26)
  let f=k=>Math.sign(k)*abs(k)**shape
  p.setXYZ(i,f(x)*r+y*.074,(f(y)+.09*S(x*5+z*4+seed))*(.91+ridge*.55),f(z)*r)
  let c=(.66+y*.38+ridge*.84)*(.91+.08*cos(y*40+x*4))
  colors.push(c*.92,c,c*.97)
 }
 m.setAttribute('color',attr(colors,3));m.computeVertexNormals()
 return m
}
// Single indexed mesh per plant. A swept tapered skeleton, with curved, double-sided blades.
function garden(type,seed,low){
 let R=rng(seed),pos=[],ind=[],colors=[],tex=[]
 function vert(v,c){pos.push(...v);colors.push(...c);tex.push(v.x*2,v.y*2);return pos.length/3-1}
 function stem(a,b,r,s,base,tip,n=5){
  let d=b.clone().sub(a).normalize(),u=d.clone().cross(abs(d.z)>.8?V(1,0,0):V(0,0,1)).normalize(),v=d.clone().cross(u),j=pos.length/3
  for(let i=0;i<n;i++){
   let f=TAU*i/n,o=u.clone().multiplyScalar(cos(f)).addScaledVector(v,S(f))
   vert(a.clone().addScaledVector(o,r),base);vert(b.clone().addScaledVector(o,s),tip)
   let l=j+2*i,k=j+2*((i+1)%n)
   ind.push(l,k,l+1,k,k+1,l+1)
  }
 }
 if(type==='kelp'){
  for(let k=0;k<4;k++){
   let h=(.31+R()*.58)*6,ox=R()-.5,oz=R()-.5
   let pt=u=>V(ox+u*(ox+S(u*6+k)*.42+.56),u*h,oz+u*(oz+.25*cos(k+u*9)))
   for(let i=0;i<14;i++){
    let u=i/14,a=pt(u),b=pt(u+1/14)
    stem(a,b,.019,.017,C(0x4d5d10),C(0x998929),4)
    for(let j=-1;j<=1;j+=2){
     let l=(.36+R()*.74)*(1-u*.55),dir=R()*6.28,tint=C([0xae9e2b,0x77a130,0x60811c,0xc29938][R()*4|0])
     const M=low?9:16,K=low?2:3
     for(let m=0;m<=M;m++){
      let t=m/M,w=.002+.074*S(t*3.14)**.65*(1+.108*cos(t*26+k)),phi=dir+t*1.48+.12*S(t*13+k)
      let p=a.clone().add(V(cos(dir)*j*t*l+t*t*.18,(1.32*t-.86*t*t+.031*S(t*10))*l,S(dir)*j*t*l))
      for(let h=0;h<=K;h++){
       let r=2*h/K-1
       let col=tint.clone().multiplyScalar((.19+u*.62+t*.42)*(h===K/2?1.39:.84+.08*S(h*3)))
       let edge=.61*r*r+.57*r*S(phi*1.7+t*5)+.23*r*r*S(t*21+k)
       let idx=vert(p.clone().add(V(-S(phi)*w*r,w*edge,cos(phi)*w*r)),col);tex[idx*2]=t;tex[idx*2+1]=r*.5+.5
       if(h&&m)ind.push(idx-K-2,idx-K-1,idx,idx-K-2,idx,idx-1)
      }
     }
    }
   }
  }
 }else if(type==='fan'){
  let base=C(0x8b1712),tip=C(seed%2?0xe05925:0xe82f45)
  function fork(a,ang,l,r,n){
   let b=a.clone().add(V(S(ang)*l,cos(ang)*l,(R()-.5)*l*.55))
   let shade=tip.clone().lerp(base,n/7)
   stem(a,b,r,r*.63,shade,shade.clone().multiplyScalar(1.36),4)
   if(n>0)for(let j of [-1,1])fork(b,ang*.86+j*(.13+R()*.69),l*(.62+.34*R()),r*.72,n-1)
  }
  for(let i=-1;i<=1;i++)fork(V(),i*.82,.59,.065,low?4:6)
 }else{
  for(let k=0;k<(low?12:30);k++){
   let x=R()-.5,z=R()-.5,h=(1-Math.hypot(x,z))*(.44+R()*1.5),p=V(x,0,z)
   let q=V(x*1.47,h*.65,z*1.37),b=V(x*1.65,h,z*1.7),s=.015+R()*.043
   let pale=C(0xb98777),color=C(seed%2?0x66ffdc:0x5cbbff)
   stem(p,q,s*1.12,s,pale.clone().multiplyScalar(.2),pale);stem(q,b,s,s,pale,pale)
   stem(b,b.clone().add(V(0,.14,0)),s*1.27,.003,color,color.clone().multiplyScalar(1.8))
  }
 }
 let m=new T.BufferGeometry()
 m.setAttribute('position',attr(pos,3));m.setAttribute('uv',attr(tex,2));m.setAttribute('color',attr(colors,3));m.setIndex(ind);m.computeVertexNormals()
 return m
}
export function seabed(root,g,low,maps,update){
 const {zone,floor}=g,R=rng(g.id*768+3321)
 // The outermost towers can be beyond the old 250 m terrain edge.
 const reach=g.radius??188,at=R=>(R()-.5)*(reach+38)*2
 function tile(ox,oz){
 let res=low?52:90,geo=new T.PlaneGeometry(150,150,res,res).rotateX(-PI/2).translate(ox,0,oz),p=geo.attributes.position,cols=[],uv=geo.attributes.uv
 const palettes=[[0x837954,0xc5ae7f,0x726741],[0x657877,0x99abb2,0xa28c80],[0x524659,0x998b86,0x71686b],[0x3f3938,0x87745d,0xb97833],[0x868483,0xb2ac99,0x8b786d],[0x52484a,0x847263,0x627071]]
 let [a,b,c]=palettes[zone].map(C)
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),z=p.getZ(i),h=floor(x,z),v=.5+.28*S(x*.45+cos(z))+.19*S(z*.85-x*.05)
  let tint=a.clone().lerp(b,v).lerp(c,.3+.28*cos(h+x*.35)).multiplyScalar(.82+.17*S(h)+.1*cos(x*1.6+z*.86))
  p.setY(i,h);cols.push(...tint);uv.setXY(i,(x+.42*h+.5*S(z*.21)+.21*cos(h))/7,(z-.45*h+.62*cos(x*.27)+.26*S(h*.9))/7)
 }
 geo.setAttribute('color',attr(cols,3));geo.computeVertexNormals()
 return geo
 }
 let mat=(opts)=>new T.MeshStandardMaterial(opts)
 const silt=new T.MeshStandardNodeMaterial({vertexColors:true,map:maps.ooze,normalMap:maps.coast_nor_gl,normalScale:new T.Vector2(.35,.35),roughness:.91})
 const ground=positionWorld.xz.add(positionWorld.yy.mul(vec3(.35,0,-.59).xz))
 const photometric=texture(maps.coast_Diffuse,ground.mul(.084)).rgb
 const patches=texture(maps.ocean,ground.mul(.037)).g
 const sediment=mix(vec3(1.10),photometric.mul(photometric).mul(7.6).add(.19),smoothstep(.11,.71,patches))
 if(zone>3 && !low){
  // Use orthogonal projections on exposed deep walls. Blending by geometric
  // normal keeps seams from appearing when the cut changes direction.
  const n=normalWorldGeometry.abs(),p=positionWorld.mul(.165)
  const faces=mix(texture(maps.coast_Diffuse,p.xy).rgb,texture(maps.coast_Diffuse,p.zy).rgb,smoothstep(.35,.72,n.x))
  const fault=faces.mul(faces).mul(1.65).add(.08).mul(vec3(.67,.71,.83))
  silt.colorNode=mix(fault,materialColor.rgb.mul(sediment),smoothstep(.42,.83,n.y))
 }else silt.colorNode=materialColor.rgb.mul(sediment)
 let tiles=[],limit=g.drop?4:3
 for(let i=-limit;i<=limit;i++)for(let j=-limit;j<=limit;j++){
  let x=i*150,z=j*150
  if(Math.hypot(x,z)>g.radius+235)continue
  let m=new T.Mesh(tile(x,z),silt);root.add(m);tiles.push({m,x,z})
 }
 update.push((t,c)=>{for(let {m,x,z} of tiles)m.visible=Math.abs(c.position.x-x)<220&&Math.abs(c.position.z-z)<220})
 let basalt=mat({vertexColors:true,map:maps.coast_Diffuse,normalMap:maps.crags,normalScale:new T.Vector2(.66,.66),roughness:.89}),rockPal=[0x668475,0x787288,0x716168,0x544842,0xa59f90,0x625e58]
 let shadows=[],places=[]
 for(let o of g.rocks){
  let {x,y,z,r,h}=o
  shadows.push([x,y+.48,z,r*4,.001,r*4,0])
  places.push([x,y,z,r,h,r*.9,R()*TAU,C(rockPal[zone]).multiplyScalar(.7+R()*1.65)])
 }
 // Low rubble gives an independent near scale to the silty bottom.
 for(let i=0;i<(low?950:3800);i++){
  let x=at(R),z=at(R),s=.07+R()**4*.83
  places.push([x,floor(x,z)-s*.08,z,s,s*(.4+R()),s*.84,R()*TAU,C(rockPal[zone]).multiplyScalar(.6+R()*1.68)])
 }
 let nr=g.rocks.length
 // Scour pockets alongside each line. Pebbles rest halfway in the sediment.
 for(let j=0;j<85;j++){
  let center=j<35?g.points[j%7]:{x:at(R),z:at(R)}
  let x=center.x+(R()-.5)*22,z=center.z+R()*27,s=.18+R()*.62
  for(let i=0;i<68;i++){
   let dx=x+(R()-.5)*14,dz=z+(R()-.5)*7
   let r=s*(.06+R()**4*.81)
   places.push([dx,floor(dx,dz)-.12*r,dz,r,r*(.57+R()*.4),r*.71,R()*TAU,C(rockPal[zone]).multiplyScalar(.6+R()*1.76)])
  }
 }
 // Local aprons of cobble and talus. Keep the final approach open.
 for(let p of g.points){
  for(let s of [-1,1]){
   let a=R()*2.5,bx=p.x+s*(6+R()*5),bz=p.z+R()*6-3
   for(let i=0;i<(low?21:65);i++){
    let x=bx+(R()-.5)*8,z=bz+(R()-.5)*8
    let r=.08+R()**5*1.26
    places.push([x,floor(x,z)-r*.28,z,r,r*(.52+R()*.45),r*.78,R()*TAU,C(rockPal[zone]).multiplyScalar(.58+R()*1.65)])
   }
  }
 }
 for(let i=0;i<7;i++){
  scatter(root,rock(i+33,low?13:27),basalt,places.slice(0,nr).filter((_,j)=>j%7===i))
  scatter(root,rock(i+36,8),basalt,places.slice(nr).filter((_,j)=>j%7===i))
 }
 let dark=new T.MeshBasicMaterial({map:sprite(),transparent:true,depthWrite:false,color:0x020508,opacity:.84})
 for(let p of g.points)shadows.push([p.x,floor(p.x,p.z)+.15,p.z,p.kind==='station'?15:6,1,p.kind==='station'?15:6])
 scatter(root,new T.PlaneGeometry().rotateX(-PI/2),dark,shadows)
 const time=uniform(0)
 update.push(t=>time.value=t)
 if(zone!==3 && zone!==5)for(let j=0;j<(zone===4?1:4);j++){
  let type=zone===0&&g.id<2&&j<2?'kelp':zone<3&&j<3?'fan':'polyp'
  let m=new T.MeshStandardNodeMaterial({vertexColors:true,side:T.DoubleSide,roughness:.71})
  let v=positionLocal
  m.positionNode=v.add(vec3(sin(time.mul(.75).add(v.y.mul(1.3))).mul(positionGeometry.y).mul(type==='kelp'?.101:.022),0,0))
  if(type==='polyp')m.emissive.set(j%2?0x0b2932:0x172036)
  if(type==='kelp'){
   m.emissive.set(0x080e01);m.map=maps.ooze;m.normalMap=maps.sand;m.normalScale.set(.21,.21)
  }
  let spots=[]
  function put(x,z){
   if(g.id===4&&Math.abs(x)<11&&Math.abs(z)<52)return
   let s=(.38+R()**2*.96)*(type==='polyp'?(zone===4?.31:.52):1)
   if(type==='fan'&&g.points.some(p=>Math.abs(x-p.x)<4.7&&z>p.z))s*=.23
   spots.push([x,floor(x,z)-.24,z,s,s*(.74+.51*R()),s,R()*TAU,C(0xffffff).multiplyScalar(.56+R()*.68)])
  }
  for(let k=0;k<(low?38:115);k++){
   let x=at(R),z=at(R)
   put(x,z)
  }
  for(let p of g.points)for(let k=0;k<(low?2:5);k++)put(p.x+(k%2?-1:1)*(2+R()*8),p.z+R()*9-3)
  scatter(root,garden(type,j+31,low),m,spots)
 }
 // Compact only instance transforms within the visible water column. No per-frame geometry uploads.
 const pool=[]
 root.traverse(m=>{
  if(!m.isInstancedMesh)return
  const pos=m.instanceMatrix.array.slice(),color=m.instanceColor?.array.slice()
  m.frustumCulled=false;pool.push({m,pos,color})
 })
 let lastX=1e6,lastZ=1e6,lastYaw=99
 update.push((t,cam)=>{
  let {x,z}=cam.position
  if((lastX-x)**2+(lastZ-z)**2<8&&Math.abs(g.yaw-lastYaw)<.15)return
  lastYaw=g.yaw
  const dir=cam.getWorldDirection(V())
  lastX=x;lastZ=z
  for(let {m,pos,color} of pool){
   let n=0,limit=m.geometry.type==='BufferGeometry'?(zone===0?57:45):zone===0?89:68
   for(let j=0;j<pos.length;j+=16){
    if((pos[j+12]-x)*dir.x+(pos[j+14]-z)*dir.z+(pos[j+13]-cam.position.y)*dir.y< -23)continue
    if((pos[j+12]-x)**2+(pos[j+14]-z)**2>limit*limit)continue
    for(let k=0;k<16;k++)m.instanceMatrix.array[n*16+k]=pos[j+k]
    if(color)for(let k=0;k<3;k++)m.instanceColor.array[n*3+k]=color[j/16*3+k]
    n++
   }
   m.count=n;m.visible=n>0;m.instanceMatrix.needsUpdate=true
   if(color)m.instanceColor.needsUpdate=true
  }
 })
 // Vent instances use local coordinates and their own distance limits.
 if(g.vents.length)smokers(root,g,low,maps,update)
}
