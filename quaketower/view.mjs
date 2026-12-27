import {city,waterTime} from './cities.mjs'
import {yard,moveCrew} from './crew.mjs'
import {T,V,Batch,tau,materials,mat,dispose} from './geom.mjs'
import {floor,retrofit,dimensions,cracks} from './tower.mjs'
import {port,cranes} from './port.mjs'
import {levels,blank,h,rng,dt} from './sim.mjs'
import {debris} from './wreck.mjs'
import {landing} from './fracture.mjs'
const turntable=new T.Group()
let closing=-1,close=0,lit,ren,scene=new T.Scene(),cam=new T.PerspectiveCamera(36,1,.25,620),world=new T.Group(),sun,base,storeys=[],selected,rig=new T.Group()
let az=.53,el=.22,zoom=1,H,scale,focus=0,W,n,t0=-1,popping,phone,lastId,s,resetAt,light
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
let scaleFactor=1,seconds=0,rendered=0,headroom=0,lastWall=-1
crisp.on(()=>{if(s&&ren)resize()})
function regulation(delta){
 if(!crisp.touch/*ps+*/||self.__ps/*ps-*/||!s.save.adaptive||s.save.low||delta<=0||document.hidden||window.freeze)return
 seconds+=delta;rendered++
 if(seconds<1.35)return
 let rate=rendered/seconds,prior=scaleFactor
 seconds=rendered=0
 headroom=rate>54?headroom+1:0
 if(rate<36)scaleFactor=Math.max(.6,scaleFactor-.2)
 if(headroom>=3){scaleFactor=Math.min(1,scaleFactor+.2);headroom=0}
 if(prior!==scaleFactor)resize()
}
function resize(){
 phone=innerWidth<760||innerHeight<520
 cam.aspect=innerWidth/innerHeight
 const ref=Math.min(phone?1.25:1.5,devicePixelRatio)
 if(s.save.low||!s.save.adaptive){scaleFactor=1;seconds=rendered=headroom=0}
 const ratio=s.save.low/*ps+*/&&!self.__ps/*ps-*/?.72:crisp.touch?/*ps+*/(self.__ps?v=>__ps.ratio(v,0,0,0.75):Number)(/*ps-*/ref*scaleFactor/*ps+*/)/*ps-*/:crisp.ratio(ref)
 if(ren.getPixelRatio()!==ratio)ren.setPixelRatio(ratio)
 if(ren.domElement.width!==Math.floor(innerWidth*ratio)||ren.domElement.height!==Math.floor(innerHeight*ratio))ren.setSize(innerWidth,innerHeight,false)
}
function input(select){
 let ptr=new Map(),startX,startY,drag,first,last,vertical
 const floorAt=e=>{
  if(s.phase!=='edit')return -1
  let ray=new T.Raycaster()
  ray.setFromCamera({x:e.clientX/innerWidth*2-1,y:1-e.clientY/innerHeight*2},cam)
  let hit=ray.intersectObjects(storeys)[0]?.object
  if(!hit)return -1
  while(hit.parent!==world)hit=hit.parent
  return storeys.indexOf(hit)
 }
 const c=ren.domElement
 const dist=()=>{if(ptr.size<2)return 0;let [a,b]=ptr.values();return Math.hypot(a[0]-b[0],a[1]-b[1])}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);ptr.set(e.pointerId,[e.clientX,e.clientY]);startX=e.clientX;startY=e.clientY;drag=ptr.size>1;first=last=drag?-1:floorAt(e);vertical=false}
 c.onpointermove=e=>{
  if(!ptr.has(e.pointerId))return
  let d=dist(),[x,y]=ptr.get(e.pointerId)
  ptr.set(e.pointerId,[e.clientX,e.clientY])
  if(d){zoom=clamp(zoom*dist()/d,.76,2.7);drag=true;return}
  if(!drag&&Math.hypot(startX-e.clientX,startY-e.clientY)>(crisp.touch?10:4)){
   drag=true;vertical=first>=0&&Math.abs(e.clientY-startY)>Math.abs(e.clientX-startX)
  }
  if(vertical){
   let k=floorAt(e)
   if(k>=0&&last!==k){last=k;select(first,k)}
   return
  }
  if(drag){az-=(e.clientX-x)*.006;el=clamp(el+(e.clientY-y)*.005,-.06,1.14)}
 }
 c.onpointercancel=e=>ptr.delete(e.pointerId)
 c.onpointerup=e=>{
  ptr.delete(e.pointerId)
  if(drag)return
  if(s.pro){let hit=floorAt(e);if(hit<0&&s.phase==='edit'){
   // Fingers are wide. Take the nearest storey when a tap lands beside the building.
   const a=view.spot(0,1),b=view.spot(n,1);if(e.clientX>a.left-40&&e.clientX<a.right+40&&e.clientY<a.y+30&&e.clientY>b.y-20)hit=clamp(Math.floor((a.y-e.clientY)/(a.y-b.y)*n),0,n-1)}
   select(hit);return}
  if(s.phase!=='edit')return
  const hit=floorAt(e);if(hit>=0)select(hit)

 }
 c.onwheel=e=>{e.preventDefault();zoom=clamp(zoom*Math.exp(-e.deltaY*.001),.76,2.7)}
}
function marker(l,i,span=1){
 let b=new Batch(),[w,d]=dimensions(l,i)
 for(let t of [-1,1])for(let a of [-1,1]){
  for(let y of [.05,span*h-.05]){
   b.box('lit',0xffdc4d,t*(w-.26),y,a*(d+.88),2.22,.082,.085)
   b.box('lit',0xffdc4d,t*(w+.81),y,a*(d-.17),.08,.082,2.16)
  }
  b.box('lit',0xffdc4d,t*(w+.81),1.7*span,a*(d+.88),.073,span*h-.02,.073)
 }
 return b.finish()
}
function isolators(l){
 const set=retrofit(l,-1,5),b=new Batch(),[w,d]=dimensions(l,0)
 for(let j=0;j<7;j++){
  b.box(5,0xa7a4a2,0,-.475-.19*j,d+1.64+.221*j,3.12,.21,.32)
  for(let a of [-1,1])b.box('m',0x41545c,1.42*a,-.16-.19*j,d+1.64+.221*j,.042,.75,.042)
 }
 for(let a of [-1,1])b.link('m',0xffbd43,[1.42*a,.24,d+1.64],[1.42*a,-.93,d+2.96],.084,.084,'rod')
 b.finish(set);return set
}
let shadowDirty=true,lastShadow=-1,priorPhase,outline
function ghost(l){
 if(outline){world.remove(outline);outline.geometry.dispose();outline.material.dispose()}
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.BufferAttribute(new Float32Array(l.n*8*6),3))
 outline=new T.LineSegments(g,new T.LineBasicMaterial({color:0x75fff5,transparent:true,opacity:.83,depthTest:false,depthWrite:false,toneMapped:false}))
 outline.frustumCulled=false;outline.renderOrder=5;world.add(outline)
}
function trace(l,f){
 let attr=outline.geometry.attributes.position,j=0
 for(let i=0;i<l.n;i++){
  let [w,d]=dimensions(l,i),x=f.x[i]*view.mag,y=(i+1)*h,u=(f.x[i-1]||0)*view.mag
  for(let a of [-1,1])for(let b of [-1,1]){
   attr.setXYZ(j++,x+a*w,y,b*d);attr.setXYZ(j++,u+a*w,y-h,b*d)
   attr.setXYZ(j++,x+a*w,y,b*d);attr.setXYZ(j++,x+(a===b?-a:a)*w,y,(a!==b?-b:b)*d)
  }
 }
 attr.needsUpdate=true
}
function setup(l,p){
 turntable.visible=[0,7,9,11].includes(l.id);city(scene,l.id,sun,light);dispose(world);dispose(rig);storeys=[];n=l.n
 W=dimensions(l,0)[0];scale=Math.min(6.45/W,31/(h*n));H=h*n*scale
 world.scale.setScalar(scale);world.position.y=1.14+1.05*scale
 base=new Batch()
 base.box(5,0xb7b7b2,0,-.13,0,2*W+1.44,.26,1.58*W+1.44)
 base.box('m',0x3d4245,0,-.35,0,2*W+1.32,.26,1.58*W+1.32)
 base=base.finish();world.add(base)
 if(p.iso)rig.add(isolators(l))
 else{
  let b=new Batch()
  b.box('m',0x505759,0,-.8,0,2*W,.73,1.58*W);b.finish(rig)
 }
 rig.scale.setScalar(scale);rig.position.y=world.position.y
 let deck=new Batch()
 let footprint=dimensions(l,0)
 deck.box('m',0x414e50,0,.92,0,2*footprint[0]*scale+1.87,.43,2*footprint[1]*scale+1.85)
 deck.box('m',0x252d33,0,.714,0,2*footprint[0]*scale+2.12,.15,2*footprint[1]*scale+2.05)
 for(let j=1;j<=7;j++)deck.box(5,0xbdb4a2,0,1.15-j*.086,footprint[1]*scale+1.1+j*.265,3.42,.18,.37)
 if(view.deck){scene.remove(view.deck);dispose(view.deck)}
 view.deck=deck.finish();scene.add(view.deck)
 for(let i=0;i<n;i++){
  let a=floor(l,i);a.matrixAutoUpdate=false;world.add(a);storeys.push(a)
  a.brace=new T.Group();a.add(a.brace);a.part=0;a.cracks=cracks(l,i);a.add(a.cracks);a.cracks.visible=false
  if(l.topple&&i){
   // Underside of each slab. Seen only once the block has tipped over.
   const [w,d]=dimensions(l,i),u=new Batch();u.box(5,0x9b948b,0,.05,0,2*w+.3,.1,2*d+.3)
   for(let j=-1;j<=1;j++){u.box(5,0x7d766e,j*w*.62,-.09,0,.42,.3,2*d);u.box(5,0x7d766e,0,-.07,j*d*.62,2*w,.26,.36)}
   a.under=u.finish();a.under.visible=false;a.add(a.under)
  }
 }
 ghost(l);view.mag=(n<=6?5:3)*(n===2&&!s.save.expert?2.4:1)
 view.reset()
 debris.clear()
}
export const view={
 async init(state,select){
  s=state
  let canvas=document.querySelector('#world'),opts={canvas,antialias:true,powerPreference:'high-performance'}
  if(navigator.gpu&&!new URLSearchParams(location.search).has('gl')){
   try{let api=await /*again*/__again(()=>import('./vendor/three.webgpu.js')/*again*/);ren=new api.WebGPURenderer(opts);await ren.init()}catch(e){console.warn(e);ren=null}
  }
  if(!ren){let api=await /*again*/__again(()=>import('./vendor/three.module.js')/*again*/);ren=new api.WebGLRenderer(opts)}
  view.resize=resize;view.renderer=ren;resize();addEventListener('resize',resize);input(select)
  ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.08
  ren.shadowMap.enabled=true;ren.shadowMap.autoUpdate=false;ren.shadowMap.type=T.PCFShadowMap
  scene.fog=new T.FogExp2(0x768499,.0062)
  scene.add(world,rig,new T.HemisphereLight(0xabc7eb,0xa8a5a3,.58))
  sun=new T.DirectionalLight(0xffb673,3.65);sun.position.set(-30,23,-30);sun.target.position.y=8
  scene.add(sun,sun.target);sun.castShadow=true
  sun.shadow.mapSize.setScalar(phone?1024:1536)
  Object.assign(sun.shadow.camera,{left:-23,right:23,top:25,bottom:-25,near:.4,far:104});sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=.025;sun.shadow.bias=-.00019;sun.shadow.radius=2
  light=new T.DirectionalLight(0xffcf9d,1.97);light.position.set(-22,23,28);scene.add(light)
  await materials(scene);scene.add(turntable);port(turntable);yard(scene);debris.init(scene,phone)
 },
 title(){
  let l={...levels[11],n:18},p=blank(l)
  p.b=p.b.map((_,i)=>i%6<2?2:0)
  this.build({l,p,floor:0},true);az=.59;el=.052;resetAt=s.clock
 },
 build({l,p,floor:f},reset){
  shadowDirty=true;if(reset)setup(l,p)
  for(let i=0;i<n;i++){
   let a=storeys[i]
   if(a.part!==p.b[i]){
    dispose(a.brace);a.part=p.b[i]
    if(a.part)a.brace.add(retrofit(l,i,a.part))
   }
  }
  if(!reset){
   dispose(rig)
   if(p.iso)rig.add(isolators(l))
   else {let b=new Batch();b.box('m',0x505759,0,-.8,0,2*W,.73,1.58*W);b.finish(rig)}
  }
  this.choose(f);debris.clear()
 },
 choose(i){
  shadowDirty=true
  if(selected){selected.removeFromParent();dispose(selected)}
  selected=marker(s.l,i,Math.min(n-i,s.batch||1));storeys[i].add(selected)
 },
 stand(){az=.62;el=.1},
 near(i){closing=i},
 glow(i,a){
  if(!lit){lit=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({color:0xff4a26,transparent:true,depthWrite:false,toneMapped:false}));lit.renderOrder=4;lit.matrixAutoUpdate=false;lit.visible=false}
  lit.visible=a>0;if(!(a>0))return
  const [w,d]=dimensions(s.l,i);lit.material.opacity=a;lit.scale.set(2*w+.9,h-.1,2*d+.9);lit.position.set(0,h/2,0);lit.updateMatrix();lit.matrix.premultiply(storeys[i].matrix);lit.matrixWorldNeedsUpdate=true;if(lit.parent!==world)world.add(lit)
 },
 // Screen position of a storey line, with the building's left and right edges.
 // `front` measures on the near face, where fingers and labels go.
 spot(i,front){
  const r=front?W*scale*.86:0,y=world.position.y+i*h*scale,p=V(Math.sin(az)*r,y,Math.cos(az)*r).project(cam),half=W*scale*(Math.abs(Math.cos(az))+.79*Math.abs(Math.sin(az)))
  const side=V(Math.cos(az)*half,y,-Math.sin(az)*half).project(cam),x=(p.x+1)/2*innerWidth,w=Math.abs((side.x+1)/2*innerWidth-x)
  return {x,y:(1-p.y)/2*innerHeight,left:x-w,right:x+w}
 },
 reset(){zoom=1;az=.56;el=n>10?.14:n===2?.114:.204;focus=H*.46},
 pop(i){popping=i<0?rig:storeys[i].brace;t0=s.clock},
 orbit(a,e,z){az=a;el=e;zoom=z},
 paint(state,delta){
  regulation(delta);waterTime(s.clock);let title=s.phase==='title'||['list','help'].includes(s.phase)&&s.back==='title'
  let portrait=cam.aspect<.88,phase=['list','help'].includes(s.phase)?s.back:s.phase
  let {t,r}=s,f=r?.frames[Math.min(Math.floor(t*60),r.frames.length-1)],collapse=r?.hit>=0?t-r.hit*dt:-1
  outline.visible=phase==='edit'&&s.inspect
  if(outline.visible){
   let frame=q=>q.frames[Math.min(q.frames.length-1,Math.floor(s.pin*60))]
   f=frame(s.trial);trace(s.l,frame(s.baseline))
  }
  let camH=H+(n>10?5.1:n<=5?6.1:3),span=Math.max(camH*1.38+3,(W*scale*3.05+5)/(cam.aspect*(portrait?.94:.57)))
  if(phase==='visit'&&!portrait)span*=.92
  if(title)span=portrait?Math.max(53,span):camH*1.28+2
  if(!title&&s.l.type==='wood')span*=1.083;if(!title&&s.p?.iso)span*=1.079;if(portrait&&!title)span=Math.max(span,camH*2.46+4);let distance=span/(2*Math.tan(cam.fov*Math.PI/360))/zoom
  let aim=world.position.y+H*.5+(n<=5?1.58:0)
  if(title)aim=H*.55+2
  if(!title&&zoom>1)aim+=(world.position.y+(s.floor+.5)*h*scale-aim)*Math.min(1,(zoom-1)*1.3)
  if(collapse>0&&s.l.topple)aim-=H*.2*Math.min(1,collapse/2)
  else if(collapse>0)aim-=Math.min(H*.31,collapse*H*.145)*(n-r.failed)/n
  focus+=clamp(delta*8,0,1)*(aim-focus)
  if(delta===0||title||zoom===1&&collapse<0)focus=aim
  close+=((closing>=0?1:0)-close)*Math.min(1,delta*(closing>=0?9:2.5));if(close<.002)close=0
  if(closing>=0)view.last=closing
  let eye=focus
  if(close){distance*=1-.34*close;eye+=(world.position.y+(view.last+1)*h*scale-focus)*close*.6}
  if(s.pro&&phase==='edit'&&cam.aspect>1)distance*=.97
  let a=az+(s.pro&&!s.save.still?.05*Math.sin(s.clock*.3):0)+(phase==='visit'&&!s.save.still?.32*Math.sin((s.clock-s.visitedAt)*.31):0)+(title?.105*Math.sin((s.clock-resetAt)*.19):0),ce=Math.cos(el)
  cam.position.set(Math.sin(a)*ce*distance,Math.max(1.34,eye+Math.sin(el)*distance),Math.cos(a)*ce*distance)
  for(let crane of cranes)crane.visible=crane.position.x*Math.sin(a)+crane.position.z*Math.cos(a)<19
  cam.near=.5;cam.lookAt(0,eye,0);cam.setViewOffset(innerWidth,innerHeight,(title||phase==='visit'||phase==='field')&&!portrait?-innerWidth*.156:0,portrait?innerHeight*(title?-.08:-.014):s.pro&&innerHeight<520?innerHeight*.05:0,innerWidth,innerHeight)
  selected.visible=phase==='edit'&&!s.reverse&&!s.pro||phase==='field'&&(s.inquest||(s.i===3&&s.bell!=null))
  const shake=!s.save.still&&collapse>0?.082*Math.sin(66*t)*Math.exp(-collapse):0
  cam.position.y+=shake
  if(s.l.topple&&collapse>landing&&!s.save.still)cam.position.y+=.55*Math.sin(41*(collapse-landing))*Math.exp(-5*(collapse-landing))
  if((s.pro||!s.save.expert&&!s.lab&&!s.reverse)&&phase==='run'&&!s.pause&&collapse<0&&!s.save.still){
   const push=Math.min(1,Math.abs(s.ag[Math.min(s.ag.length-1,Math.floor(t/dt))])/6)
   cam.position.y+=.07*push*Math.sin(t*57);cam.position.x+=.06*push*Math.sin(t*43)
  }
  world.position.y=1.14+(s.p?.iso&&!title?1.82:1.05)*scale;rig.position.y=world.position.y;let x0=(f?.base||0)*2.6;base.position.x=x0
  if(popping){let u=clamp((s.clock-t0)*4,0,1);popping.scale.y=.08+.92*u+.21*Math.sin(Math.PI*u);if(u===1)popping=null}
  for(let i=0;i<n;i++){
   let obj=storeys[i],x=(i?f?.x[i-1]:f?.base)||0,x1=f?.x[i]||0
   const relax=collapse>0&&i>=r.failed?Math.max(0,1-collapse*.82):1
   const xx=(x-(f?.base||0))*view.mag*relax+x0
   obj.matrix.set(1,(x1-x)*view.mag*relax/h,0,xx, 0,1,0,i*h, 0,0,1,0, 0,0,0,1);obj.matrixWorldNeedsUpdate=true
   obj.cracks.visible=!!r&&t>=r.first[i]*dt&&collapse<0;obj.visible=true
   if(obj.under)obj.under.visible=collapse>0&&i===r.failed+1
  }
  moveCrew(r?t:0,s.clock,!!r,scale);debris.step(collapse,r,storeys,world,s.l,cam)
  // Directional shadow depth is independent of the camera orbit.
  // Refresh on edits, deformation, rewind, and once the installation tween settles.
  const frameGap=s.save.low||scaleFactor<.9?.125:collapse>=0?.08:.059
  if(shadowDirty||phase!==priorPhase||popping||t0>=0&&s.clock-t0<.4||outline.visible!==view.hadOutline||
    phase==='run'&&t!==lastShadow&&(delta===0||s.pause||t<lastShadow||s.clock-lastWall>=frameGap)){
   ren.shadowMap.needsUpdate=true;lastShadow=t;lastWall=s.clock;shadowDirty=false
  }
  view.hadOutline=outline.visible;priorPhase=phase
  ren.render(scene,cam)
 }
}
