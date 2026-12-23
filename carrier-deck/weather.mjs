import {T} from './three.mjs'
import {kit,rng,canvas,vec} from './models.mjs'
function escort(kind){
 let {rod,box,slab,ball,bake}=kit(),grey=0x8699a4,dark=0x3e5361
 let hull=[[-42,-7],[17,-7],[34,-5],[43,0],[34,5],[17,7],[-42,7]]
 slab(hull.map(([x,z])=>[x,5,z]),[0,-6,0],dark)
 box(-12,9,0,21,8,12,grey)
 for(let i=0;i<3;i++){
  box(-13,12+1.8*i,0,15,1.3,13,0x273541)
  box(-13,12.9+1.8*i,0,16,.6,14,0xbac2bf)
 }
 rod([-15,11,0],[-15,31,0],1.3,grey,.15)
 for(let i=0;i<6;i++)box(-15,18+2*i,0,1,.41,10-i,grey)
 ball(-15,31,0,.51,.43,.45,0xff5434,'light')
 for(let i=0;i<10;i++){
  if(kind===1)for(let j=0;j<4;j++)box(i*3,8,-4.5+j*3,2.8,6,2.87,[0x844431,0x996f32,0x496868,0x9faca6][(j+i*3)%4])
  else box(2+2*i,6.9,0,1.39,3.6,7,grey,.15)
  box(i*7-37,5.61,6.9,.63,.33,.3,0xffdb8e,0,0,0,'light')
 }
 return bake()
}
function beacon(){
 let {rod,box,ball,bake}=kit()
 rod([0,-2,0],[0,6,0],23,0x676767,15)
 for(let j=0;j<5;j++)rod([0,6+j*7,0],[0,13+j*7,0],6-j*.61,j%2?0x98351b:0xe5e5df,5.4-j*.61,24)
 rod([0,41,0],[0,42,0],5,0x45555d);rod([0,42,0],[0,46,0],3,0xffe0ae,3,16,'light')
 rod([0,46,0],[0,49,0],4,0x6d4233,.51)
 box(9,7,0,10,5,7,0x9e7f6c)
 return bake()
}
export function weather(scene){
 let rand=rng(481),units=[]
 for(let kind=0;kind<3;kind++){
  let m=kind===2?beacon():escort(kind)
  for(let j=0;j<(kind===2?2:5);j++){
   let n=m.clone();scene.add(n);units.push(n)
  }
 }
 let positions=[]
 for(let i=0;i<4400;i++){
  let x=rand()*280-140,y=rand()*90,z=rand()*205-95
  positions.push(x,y,z,x-.74,y-2.8,z+.17)
 }
 let rain=new T.LineSegments(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3)),new T.LineBasicMaterial({transparent:true,color:0xdae8ff,opacity:.29,depthWrite:false}))
 scene.add(rain)
 let g=new T.IcosahedronGeometry(1,0),mat=new T.MeshStandardMaterial({color:0xc7ebee,flatShading:true}),ice=new T.InstancedMesh(g,mat,147),a=new T.Object3D()
 for(let i=0;i<ice.count;i++){
  a.position.set(rand()*520-260,-10.81,(rand()*240+50)*(i%2?1:-1));a.scale.set(4+rand()*17,1+rand()*3,4+rand()*12);a.rotation.y=rand()*6;a.updateMatrix();ice.setMatrixAt(i,a.matrix)
 }
 scene.add(ice)
 let tex=canvas(128,128,c=>{
  let g=c.createRadialGradient(64,64,0,64,64,64)
  ;['#ffffffff','#ffffff9f','#ffffff28','#ffffff09','#ffffff00'].forEach((v,i)=>g.addColorStop([0,.08,.25,.64,1][i],v))
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 let lamps=Array.from({length:32},(_,i)=>{
  let m=new T.Sprite(new T.SpriteMaterial({map:tex,blending:T.AdditiveBlending,transparent:true,depthWrite:false,toneMapped:false,color:i%4===0?0xff4b27:0xffd591}))
  let x=i<20?i%10*11-105:52+(i%6)*10
  m.position.set(x,.45,i<20?-6-(x+9)*.112+(i<10?10.6:-10.6):(i<26?-14:12));scene.add(m)
  return m
 })
 let fx=Array.from({length:4},()=>{let m=new T.PointLight(0xff751b,0,38);scene.add(m);return m})
 let gate=kit()
 for(let j=0;j<5;j++)for(let k of [-1,1])gate.box(j*3,.17,k*1.2,3,.115,.49,0xf4c15a,0,-.66*k,0,'light')
 // Stop line faces traffic entering against the arrows.
 for(const z of [-3,0,3])gate.box(-2,.17,z,.65,.12,2.2,0xff9837,0,0,0,'light')
 let signal=gate.bake();scene.add(signal)
 let fog=canvas(64,64,c=>{let g=c.createRadialGradient(32,32,1,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(1,'#fff0');c.fillStyle=g;c.fillRect(0,0,64,64)})
 let smoke=Array.from({length:65},(_,i)=>{
  let obj=new T.Sprite(new T.SpriteMaterial({map:fog,transparent:true,depthWrite:false}))
  scene.add(obj);return obj
 })
 let prev=-1
 return (s,night,low)=>{
  let {l,t,fire}=s
  ice.visible=l===4
  rain.visible=!l&&s.w===2||l===7||l===11&&s.stage===2;rain.position.y=-t*33%56
  if(l*3+s.w!==prev){
   prev=l*3+s.w
   let r=rng(1821+l*67+s.w*13)
   for(let [i,m] of units.entries()){
    m.visible=i>=10?[0,2,6,8,11].includes(l):i<5?i<[1,2,0,4,1,1,3,2,2,1,2,4][l]:i-5<[0,0,2,0,1,3,0,3,1,1,5,4][l]
    m.position.set(r()*382-191,-11,((i+l)%2?1:-1)*(90+80*r()+(i%5)*48));m.rotation.y=(r()-.5)*.4
   }
  }
  if(l===0&&s.w>0){
   const tender=units[5];tender.visible=true
   tender.position.set((t*.24)%380-115,-11+Math.sin(t*.52)*.42,-65)
   tender.rotation.set(.021*Math.cos(t*.7),.04,.015*Math.sin(t*.45))
  }
  for(let [i,m] of lamps.entries()){m.visible=night||l===2||!l&&s.w>0;m.scale.setScalar(i%4===0?4+2*Math.sin(t*4+i):2.85)}
  signal.visible=l===1;signal.position.set(s.dir*6,0,5);signal.rotation.y=s.dir>0?Math.PI:0
  let y=0
  for(let i=0;i<4;i++){
   let light=fx[i],k=fire[i];light.intensity=0
   if(!k)continue
   let [x,z]=s.layout[k]
   light.position.set(x,3,z);light.intensity=600+Math.sin(t*35)*177
   for(let j=0;j<16;j++){
    let a=(t*(.65+j%3*.07)+j*.117)%1
    let o=smoke[y++];o.visible=true
    o.position.set(x-a*a*10+3*Math.sin(j*7.5+t*4),1+a*16,z+3*Math.cos(j*2.6))
    o.scale.set(6+a*7,10+a*9,1)
    o.material.opacity=1-a**3;o.material.color.set(a<.18?0xfff085:a<.37?0xff6b19:a<.52?0x672719:0x25262a)
   }
  }
  for(let i=y;i<smoke.length;i++)smoke[i].visible=false
 }
}
