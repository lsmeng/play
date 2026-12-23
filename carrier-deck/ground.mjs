import {T} from './three.mjs'
import {kit,vec,canvas} from './models.mjs'
import {at} from './sim.mjs'
function cart(tanker){
 let {rod,ball,box,bake}=kit()
 box(0,.71,0,5.6,.44,2.25,tanker?0xd7ae43:0x83877e)
 if(tanker){
  rod([-2,1.67,0],[2,1.67,0],.89,0xb5c3bd,.89,24)
  for(let x of [-2,2])ball(x,1.67,0,.42,.87,.87,0x9ca9a5)
  for(let x of [-1.6,0,1.6])rod([x,1.67,0],[x+.15,1.67,0],.934,x?0x59686e:0xd84324,.934,24)
  box(.4,2.57,0,.77,.16,.77,0x42524c)
 }else{
  for(let z of [-.77,0,.77]){
   rod([-1.96,1.35,z],[1.48,1.35,z],.22,0xb8b8a5,.22)
   rod([1.48,1.35,z],[2.43,1.35,z],.22,0x546165,.02)
   rod([.66,1.35,z],[.83,1.35,z],.236,0xe8ae21)
   box(-1.66,1.31,z,.34,.65,.61,0x9aa3a4)
  }
 }
 for(let x of [-1.9,1.9])for(let z of [-1,1]){
  rod([x,.4,z*.83],[x,.4,z*1.24],.39,0x212b31,.39,18)
  rod([x,.4,z],[x,.4,z*1.26],.21,0xa6adb1,.21,14)
 }
 return bake()
}
function fence(){
 let {box,rod,bake}=kit()
 box(-2.7,0,0,5.3,.12,12.5,0x59606a)
 for(let j=-4;j<=4;j++)box(-2.57,.079,j*1.37,4.98,.042,1.22,j%2?0x777b78:0x888781)
 for(let z of [-5,-2,2,5])rod([-4.94,-.14,z],[-.21,-.14,z],.092,0x35424a)
 for(let j=-7;j<=7;j++)box(-5.2,.105,j*.81,.26,.088,.62,j%2?0xffd664:0x262e2e)
 return bake()
}
function load(){
 let {rod,box,bake}=kit()
 for(let z of [-4.83,4.83]){
  box(-1,1.85,z,.72,.52,.1,0x8c9792)
  rod([-3.2,1.59,z],[.95,1.59,z],.155,0xb6b5aa,.155,14)
  rod([.95,1.59,z],[1.61,1.59,z],.155,0x414240,.01,14)
  box(-2.94,1.59,z,.39,.59,.64,0x5d695e)
  rod([.54,1.59,z],[.69,1.59,z],.17,0xf2bc32)
 }
 return bake()
}
export function services(scene,add,men){
 let equip=[cart(true),cart(false)],fuel=add(equip[0],-38,.04,31.3),arms=add(equip[1],22,.03,31.5)
 let leads=[]
 for(let i=0;i<2;i++){
  let points=[[-3,1.7,8],[-4,.13,6],[-3,.12,4],[.2,.1,3.2],[2,.25,2],[2,1.87,1.32]].map(p=>vec(...p))
  let hose=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),32,.109,7,false),new T.MeshStandardMaterial({color:i?0x9f4726:0x171e23}))
  hose.castShadow=true;scene.add(hose);leads.push(hose)
 }
 let guards=['C','D'].map(()=>add(fence())),hands=[add(men[2]),add(men[0])],pack=load()
 let radar=kit()
 radar.box(0,0,0,7.8,1.7,.27,0x809197)
 for(let j=0;j<9;j++)radar.box(-3.2+j*.8,0,.16,.14,1.85,.16,0x344950)
 let mast=add(radar.bake(),10,32,-28)
 let steam=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff');g.addColorStop(.21,'#ffc076bf');g.addColorStop(1,'#f93a0700');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let glow=Array.from({length:6},()=>{let m=new T.Sprite(new T.SpriteMaterial({map:steam,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));scene.add(m);return m})
 let hot=new T.PointLight(0xff923a,0,22);scene.add(hot)
 return {pack,run(s,t,pos){
  mast.rotation.y=t*.94
  for(let [i,key] of ['F','A'].entries()){
   let [x,z]=s.layout[key],q=s.planes.find(p=>p.loc===key&&['fuel','arm'].includes(p.job?.kind))
   let cart=i?arms:fuel
   cart.position.x=x;cart.position.z=z+8-(q?Math.min(1,q.job.left,q.job.dur-q.job.left)*2:0)
   let h=leads[i];h.visible=!!q;h.position.set(x,.12,z)
   let m=hands[i];m.position.set(x+3.62+.5*Math.sin(t),.13,z+(q?3.7:7));m.rotation.y=2.5;m.rotation.z=q?.18*Math.sin(t*4):0
  }
  hot.intensity=0
  for(let m of glow)m.visible=false
  for(let [i,key] of ['C','D'].entries()){
   let [x,z]=s.layout[key],q=at(s,key),j=q?.job
   let guard=guards[i];guard.position.set(x-9,.18,z)
   let open=!q?0:!j?1:j.kind==='launch'?Math.max(0,(j.left-1.4)/2):j.kind==='taxi'?Math.max(0,1-j.left*.68):0
   guard.rotation.z=-open*.94
   if(j?.kind==='launch'&&pos[q.i]){
    let [X,Z,Y]=pos[q.i]
    hot.position.set(X-8,Y+.8,Z);hot.intensity=116+30*Math.sin(t*23)
    for(let [b,m] of glow.entries()){
     m.visible=true;m.scale.setScalar(2.35-b*.21+Math.cos(t*6+b)*.29);m.position.set(X-7.93-Math.floor(b/2)*1.14,Y+1,Z+(b%2?1:-1))
    }
   }
  }
 }}
}
