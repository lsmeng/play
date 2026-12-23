import {surfaceMaps} from './hardware.js'
import * as T from './vendor/three.webgpu.js'
import {nav,speed,wholePercent} from './sim.mjs'
const pi=Math.PI
const mint='#8af6cf',white='#c8e6df',red='#fa7052'
const material=(color,metalness=.48,roughness=.38)=>new T.MeshStandardMaterial({color,metalness,roughness})
const led=color=>new T.MeshBasicMaterial({color})
export class Cabin{
 constructor(maps){
 const scene=this.scene=new T.Scene(),cam=this.cam=new T.PerspectiveCamera(60,1,.02,4)
 let root=this.group=new T.Group();scene.add(root)
 let fill=new T.HemisphereLight(0xabbecd,0x183337,1.31),sun=new T.DirectionalLight(0xb1d8ff,2.6),blue=new T.PointLight(0x69ffda,.21,1)
 sun.position.set(-3,4,6);blue.position.set(0,-.27,-.72);scene.add(fill,sun,blue)
 const rubber=material(0x101416,.16),enamel=material(0x37484c),chrome=material(0x839296,.72,.28),black=material(0x121c21),teal=material(0x205448),bolt=material(0x647779),light=led(0xa8ffdf),amber=led(0xfe5b32)
 const coat=surfaceMaps()
 for(let m of [enamel,black,chrome,teal,bolt]){
  Object.assign(m,coat)
  m.normalScale.set(1.86,1.86)
 }
 const stud=material(0x9a7251,.73,.4),guard=material(0x9c3823,.42,.56)
 Object.assign(guard,coat);Object.assign(stud,coat)
 const marks=document.createElement('canvas');marks.width=1024;marks.height=126
 const pen=marks.getContext('2d');pen.fillStyle='#182b30';pen.fillRect(0,0,1024,126)
 pen.fillStyle='#b2c6bf';pen.font='bold 41px Arial';pen.textAlign='center'
 ;['O₂','PWR','LED','VHF','AUX','CO₂'].forEach((s,i)=>{pen.fillText(s,i*170+86,85);pen.fillRect(i*170+169,33,2,63)})
 const print=document.createElement('canvas');print.width=1024;print.height=126;print.getContext('2d').drawImage(marks,0,0)
 const signs=new T.CanvasTexture(print);signs.colorSpace=T.SRGBColorSpace
 const stencil=new T.MeshBasicMaterial({map:signs})
 this.leds=[];this.hands=[]
 const screw=(x,y,z,p)=>{cyl(bolt,x,y,z,.007,.006,6,p);box(rubber,x,y,z+.0035,.009,.002,.001,p).rotation.z=x*81}
 function bevel(w,h,d){
  let geo=new T.BoxGeometry(w,h,d,7,5,3),p=geo.attributes.position,edge=Math.min(d*.19,h*.11,.009)
  let a=new T.Vector3(),b=a.clone()
  for(let i=0;i<p.count;i++){
   a.fromBufferAttribute(p,i)
   for(let k=0;k<3;k++){
    let s=[w,h,d][k]*.5,u=a.getComponent(k)/s
    a.setComponent(k,s*Math.sin(u*pi*.5))
    b.setComponent(k,Math.min(s-edge,Math.max(-s+edge,a.getComponent(k))))
   }
   a.sub(b).normalize().multiplyScalar(edge).add(b);p.setXYZ(i,...a)
  }
  geo.computeVertexNormals();return geo
 }
 function add(m,geo,x,y,z,parent=root){
  let a=new T.Mesh(geo,m);a.position.set(x,y,z);parent.add(a);return a
 }
 const box=(m,x,y,z,w,h,d,parent)=>add(m,w>.2?bevel(w,h,d):new T.BoxGeometry(w,h,d),x,y,z,parent)
 function cyl(m,x,y,z,r,d,n=40,parent){
  return add(m,new T.CylinderGeometry(r,r,d,n).rotateX(pi/2),x,y,z,parent)
 }
 function arc(m,r,thick,z){
  let obj=add(m,new T.TorusGeometry(r,thick,12,126),0,.18,z)
  obj.scale.x=1.72;return obj
 }
 arc(rubber,.77,.095,-1.084);arc(enamel,.739,.061,-1.032)
 arc(chrome,.669,.01,-1.008);arc(black,.66,.007,-1.011)
 arc(teal,.701,.019,-.975);arc(chrome,.692,.005,-.952)
 for(let i=0;i<32;i++){
  let a=(i+.5)*pi/16
  if(Math.sin(a)>0)continue
  let x=1.19*Math.cos(a),y=.18+.692*Math.sin(a)
  cyl(black,x,y,-.95,.016,.011,12)
  cyl(bolt,x,y,-.943,.012,.009,6)
  cyl(rubber,x,y,-.937,.006,.006,6)
 }
 box(black,0,-.8,-1.08,4,.62,.04)
 for(let side of [-1,1])box(rubber,side*1.21,-.65,-1.16,1.32,.67,.035).rotation.z=side*.45
 for(let side of [-1,1]){
  let pod=new T.Group();root.add(pod);pod.position.set(side*.465,-.432,-.853);pod.scale.setScalar(.88);pod.rotation.z=side*.18;pod.rotation.y=-side*.18
  box(black,0,0,-.03,.57,.26,.1,pod)
  box(enamel,0,0,.007,.55,.204,.046,pod)
  box(rubber,0,0,.036,.534,.191,.019,pod)
  let strip=stencil
  if(side>0){
   pen.fillStyle='#152327';pen.fillRect(0,0,1024,126)
   pen.fillStyle='#bfccc6'
   ;['DIM','DC','BUS','RAD','SAS','TRIP'].forEach((s,i)=>{pen.fillText(s,i*170+86,85);pen.fillRect(i*170+169,33,2,63)})
   strip=new T.MeshBasicMaterial({map:new T.CanvasTexture(marks)})
   strip.map.colorSpace=T.SRGBColorSpace
  }
  add(strip,new T.PlaneGeometry(.284,.031),0,.089,.047,pod)
  for(let s of [-1,1])screw(s*.252,.077,.046,pod)
  box(bolt,0,.111,-.02,.443,.006,.041,pod)
  for(let j=0;j<9;j++)box(black,(j-4)*.029,.116,-.021,.018,.006,.039,pod)
  for(let i=0;i<6;i++){
   let x=(i-2.5)*.048
   box(rubber,x,.036,.048,.047,.071,.008,pod)
   if(side>0&&i<4){
    cyl(stud,x,.036,.056,.019,.014,12,pod)
    cyl(black,x,.036,.065,.014,.012,18,pod)
    const l=box(chrome,x,.036,.082,.007,.007,.031,pod)
    l.rotation.x=i===2?.61:-.49
    cyl(i===2?guard:bolt,x,.036+(i===2?-.01:.01),.097,.008,.016,16,pod)
   }else{
    box(i===5?stud:chrome,x,.04,.048,.038,.058,.011,pod)
    box(i===5&&side>0?guard:black,x,.04,.058,.031,.055,.016,pod).rotation.x=i%3?.23:-.17
    if(i===5&&side>0)for(let d of [-1,1])box(guard,x+d*.019,.034,.064,.004,.063,.027,pod)
   }
   this.leds.push(box((i===5?amber:light).clone(),x,.061,.069,.022,.004,.004,pod))
  }
  for(let i of [-1,1]){
   let x=i*.202
   cyl(rubber,x,.003,.049,.059,.016,32,pod)
   cyl(bolt,x,.007,.054,.053,.023,32,pod)
   cyl(black,x,.007,.068,.046,.015,32,pod)
   for(let j=-5;j<=5;j++){
    let a=j*.4
    box(j===5?amber:light,x+.035*Math.sin(a),.007+.035*Math.cos(a),.077,.002,.008,.002,pod).rotation.z=-a
   }
   let hand=new T.Group();hand.position.set(x,.007,.081);pod.add(hand);this.hands.push(hand)
   box(amber,0,.012,0,.004,.037,.004,hand)
   add(new T.MeshPhongMaterial({color:0x2f7874,specular:0xe2f9ff,transparent:true,opacity:.27,shininess:94}),new T.SphereGeometry(.045,32,16),x,.007,.088,pod).scale.z=.16
   cyl(bolt,x,.007,.084,.009,.008,16,pod)
  }
 }
 let panel=new T.Group();root.add(panel);panel.scale.setScalar(.861);panel.position.set(0,-.374,-.871)
 box(black,0,0,-.027,.765,.206,.13,panel)
 box(enamel,0,0,.025,.752,.193,.046,panel)
 box(chrome,0,0,.044,.715,.166,.01,panel)
 box(rubber,0,0,.049,.707,.159,.012,panel)
 for(let x of [-.364,.364])for(let y of [-.073,.073])screw(x,y,.048,panel)
 let canvas=document.createElement('canvas');canvas.width=1180;canvas.height=220
 this.ctx=canvas.getContext('2d')
 const tex=this.tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 add(new T.MeshBasicMaterial({map:tex}),new T.PlaneGeometry(.69,.139),0,.004,.056,panel)
 this.last=-1
 }
 draw(r,g,t,aspect,en){
 if(aspect<1.24)return
 this.cam.aspect=aspect;this.cam.updateProjectionMatrix()
 this.group.position.set(g.vx*.001,-.011+Math.sin(t*1.6)*.002,0)
 if(t-this.last>.075||this.last>t){
  this.last=t
  this.leds.forEach((m,i)=>m.material.color.setHex([g.air>20,g.cell>5,g.light,g.echo>5,g.lock,g.hull<25][i%6]?i%6===5?0xff6550:0x90ffd0:0x254645))
  this.hands.forEach((m,i)=>m.rotation.z=1.88-3.76*[g.air/100,speed(g)/5,g.cell/100,g.hull/100][i]-.032*Math.sin(t*6+i))
  let ctx=this.ctx
  ctx.fillStyle='#071c1f';ctx.fillRect(0,0,1180,220)
  function text(s,x,y,f=27,color=white,align='left'){
   ctx.fillStyle=color;ctx.font='600 '+f+'px Arial,sans-serif';ctx.textAlign=align;ctx.fillText(s,x,y)
  }
  for(let i=0;i<2;i++){
   let v=i?g.cell:g.air,x=i?941:23
   text(i?(en?'CELL':'电池'):g.bottle?'O₂ +34':(en?'OXYGEN':'氧气'),x,46)
   text(wholePercent(v)+'%',x+211,46,33,v<20?red:mint,'right')
   for(let j=0;j<20;j++){ctx.fillStyle=v/5>j?v<20?red:mint:'#163333';ctx.fillRect(x+j*11,63,8,25)}
   text(i?(en?'HULL':'艇体'):(en?'SPEED':'航速'),x,153)
   text(i?wholePercent(g.hull)+'%':speed(g).toFixed(1)+' m/s',x+211,154,30,i&&g.hull<20?red:white,'right')
  }
  let n=nav(g)
  text(g.depth.toFixed(1)+' m',480,77,g.depth>990?48:57,white,'right')
  text(g.pressure.toFixed(2)+' MPa',480,149,30,g.depth>g.limit?red:mint,'right')
  text((en?'MAX  ':'耐深  ')+Math.floor(g.limit)+' m',900,68,30,white,'right')
  text(g.blackout?(en?'OFFLINE':'断电'):g.light?(en?'LAMP ON':'探灯开'):(en?'CHARGING':'回充中'),900,145,30,mint,'right')
  ctx.save();ctx.translate(590,105)
  ctx.strokeStyle='#397c69';ctx.lineWidth=2
  for(let j=1;j<4;j++){ctx.beginPath();ctx.arc(0,0,j*31,0,2*pi);ctx.stroke()}
  for(let a=0;a<pi*2;a+=pi/6){ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(94*Math.cos(a),94*Math.sin(a));ctx.stroke()}
  ctx.fillStyle=mint;ctx.beginPath();ctx.moveTo(0,-12);ctx.lineTo(-7,8);ctx.lineTo(7,8);ctx.fill()
  if(g.hunter){
   let {delta,d}=nav(g,g.hunter),r=Math.min(d*1.46,86)
   if(d<66){ctx.fillStyle=g.hunter.mode==='hunt'?red:mint;ctx.beginPath();ctx.arc(Math.sin(delta)*r,-Math.cos(delta)*r,7,0,pi*2);ctx.fill()}
  }
  if(g.echo){ctx.strokeStyle=mint;ctx.beginPath();ctx.arc(0,0,(12-g.echo)*57%92,0,pi*2);ctx.stroke()}
  ctx.restore()
  let shine=ctx.createLinearGradient(0,0,52,205)
  shine.addColorStop(0,'#9aefff30');shine.addColorStop(.42,'#92ffc80a');shine.addColorStop(.44,'#9dfbff20');shine.addColorStop(1,'#10374605')
  ctx.fillStyle=shine;ctx.fillRect(0,0,1180,220)
  ctx.fillStyle='#00081019';for(let i=0;i<220;i+=4)ctx.fillRect(0,i,1180,1)
  this.tex.needsUpdate=true
 }
 r.autoClear=false;r.clearDepth();r.render(this.scene,this.cam);r.autoClear=true
 }
}
