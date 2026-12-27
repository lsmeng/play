import {elevationMap} from './terrain.mjs'
import * as T from './lib/three.core.js'
import {equipment,fieldwork,world,figure,surface,texture} from './sculpt.mjs'
import {x,y,cells,dist,rand,hazard} from './rules.mjs'
const V=(...a)=>new T.Vector3(...a), $=id=>document.getElementById(id)
const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,1,.1,78),sun=new T.DirectionalLight(0xffe4b3,3.8)
sun.position.set(-4,8,-4);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.5,far:24})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00024;sun.shadow.normalBias=.013
let sky=new T.HemisphereLight(0xfff7ee,0xbec7f5,1.76),rim=new T.DirectionalLight(0xffead4,1.25)
rim.position.set(2,4,4)
scene.add(sky,sun,rim);scene.fog=new T.FogExp2(0xe7bd90,.017)
let dirty=true,lastMotion=false,projKey="",adaptive=1,sample=0,ticks=0
let render,stage,stageKey,opts={},units=[],figs=new Map(),slots=[],points=[],title=true,last,game,shake=0,particles=[],hits=[],clock=0
const works=new Map(),gearMeshes=new Map()
const rng=rand(100)
const tileTex=Array.from({length:4},(_,i)=>surface(i)),tileGeo=new T.BoxGeometry(.98,.09,.98)
const shade=texture(64,(g,n)=>{
 let gr=g.createRadialGradient(32,32,12,32,32,32)
 gr.addColorStop(0,'#180908db');gr.addColorStop(1,'#18090800')
 g.fillStyle=gr;g.fillRect(0,0,n,n)
})
const shadowMat=new T.MeshBasicMaterial({transparent:true,map:shade,depthWrite:false})
const plane=new T.PlaneGeometry(.97,.97)
const arcGeo=new T.RingGeometry(.43,.502,24,1,-.8,1.6),waveGeo=new T.RingGeometry(.43,.49,32)
const fxGeo=new T.OctahedronGeometry(.024)
let leaves=new T.InstancedMesh(new T.PlaneGeometry(.073,.038),new T.MeshStandardMaterial({color:0xff9e40,side:T.DoubleSide}),120)
scene.add(leaves)
const leafPos=Array.from({length:120},()=>[rng()*16-8,rng()*8,rng()*13-8,rng()*4])
for(let p of cells){
 const m=new T.Mesh(tileGeo,new T.MeshStandardMaterial({map:tileTex[(p*13+Math.floor(p/7))%4],roughness:.72}))
 m.position.set(x(p)-3,-.045,y(p)-2.5);m.receiveShadow=true;scene.add(m);slots.push(m)
}
export async function boot(opt){
 if(navigator.gpu&&!location.search.includes('gl=1')){
  try{
   const {WebGPURenderer}=await /*again*/__again(()=>import('./lib/three.webgpu.js')/*again*/)
   render=new WebGPURenderer({antialias:true});await render.init()
  }catch(e){render?.dispose();render=null}
 }
 if(!render){
  const {WebGLRenderer}=await /*again*/__again(()=>import('./lib/three.module.js')/*again*/)
  render=new WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:false})
 }
 render.shadowMap.type=T.PCFShadowMap
 render.toneMapping=T.ACESFilmicToneMapping;render.toneMappingExposure=.96
 if(render.isWebGLRenderer)render.shadowMap.autoUpdate=false
 render.domElement.addEventListener('webglcontextrestored',()=>{dirty=true;settings({...opts,quality:0})})
 document.body.prepend(render.domElement)
 window.addEventListener('resize',resize);settings(opt);crisp.on(()=>{resize();dirty=true})
}
export function settings(opt){
 opts=opt;dirty=true;adaptive=1;sample=0;ticks=0
 render.shadowMap.enabled=opt.quality!==0
 leaves.count=opt.quality===0?28:120
 resize()
}
function resize(){
 const W=innerWidth,H=innerHeight
 render.setPixelRatio(opts.quality===0/*ps+*/&&!self.__ps/*ps-*/?Math.min(devicePixelRatio,.8):crisp.ratio(Math.min(devicePixelRatio,opts.quality===1?adaptive:1.7)/*ps+*/,...(self.__ps?[0,0,.8]:[])/*ps-*/))
 render.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()
}
const waterNormal=texture(256,(ctx,n)=>{
 let im=ctx.createImageData(n,n)
 for(let i=0;i<n*n;i++){
  let u=(i%n)*Math.PI/128,v=(i>>8)*Math.PI/128
  const wave=(p,q)=>Math.sin(u*p+v*q+1.3*Math.sin(u*5-v*2))
  im.data.set([128+23*wave(3,13)+9*wave(13,37),128+29*wave(1,9)+25*wave(4,20)+11*wave(11,53),243,255],4*i)
 }
 ctx.putImageData(im,0,0)
})
waterNormal.colorSpace=T.NoColorSpace
waterNormal.wrapS=waterNormal.wrapT=T.RepeatWrapping;waterNormal.repeat.set(3,3)
const water=new T.Mesh(new T.PlaneGeometry(26,22,112,96).rotateX(-Math.PI/2),
 new T.MeshStandardMaterial({color:0x187d91,normalMap:waterNormal,roughness:.24,metalness:.21}))
water.receiveShadow=true;scene.add(water)
function current(t){
 if(!water.visible)return
 waterNormal.offset.set(t*.026,t*-.016)
 const p=water.geometry.attributes.position
 for(let i=0;i<p.count;i++){
  const X=p.getX(i),Z=p.getZ(i)
  p.setY(i,.046*Math.sin(t*1.4+X*1.7+Z*2.7)+.025*Math.sin(t*2.1-X*2.6+Z*4.3))
 }
 p.needsUpdate=true
}
let heights=[]
const deck=texture(512,(ctx,n)=>{
 const r=rand(831)
 for(let k=0;k<6;k++){
  let z=k*n/6
  ctx.fillStyle=['#ae7241','#c68750','#c28a52'][k%3];ctx.fillRect(0,z,n,87)
  for(let j=0;j<95;j++){
   ctx.fillStyle=r()>.55?'#51251340':'#ffdeb440'
   ctx.fillRect(r()*n,z+r()*84,r()*197,r()*2)
  }
  ctx.fillStyle='#432115';ctx.fillRect(0,z,n,5)
  for(let x of [20,492]){
   ctx.beginPath();ctx.arc(x,z+41,6,0,Math.PI*2);ctx.fill()
  }
 }
})
function updateStage(cfg){
 heights=elevationMap(cfg.c,cfg.w)
 water.visible=[1,4,7].includes(cfg.c)
 water.position.y=cfg.c===4?-.29:cfg.c===1?-.24:-.324
 for(let p of cells){
  let tile=slots[p],boat=cfg.c===4,bridge=boat&&y(p)===2
  tile.position.y=heights[p]-.045
  tile.scale.set(bridge?.608:1,1,boat?bridge?1.16:.92:1)
  tile.material.map=boat?deck:tileTex[(p*13+y(p))%4]
  const ford=cfg.c===1&&y(p)===2&&cfg.site!==p
  if(cfg.c===1&&y(p)===2)tile.material.map=ford?waterNormal:deck
  tile.material.transparent=ford;tile.material.opacity=ford?.23:1;tile.material.depthWrite=!ford
 }

 for(const item of works.values())item.visible=false
 if(cfg.site!=null){
  if(!works.has(cfg.c)){
   const obj=fieldwork(cfg.c);scene.add(obj);works.set(cfg.c,obj)
  }
  const item=works.get(cfg.c)
  item.visible=true;item.position.copy(coords(cfg.site))
 }
 const walls=cfg.site==null?cfg.walls:cfg.walls.filter(p=>p!==cfg.site)
 let key=[cfg.c,cfg.w%2,...walls].join()
 if(stageKey===key)return
 if(stage){scene.remove(stage);stage.traverse(a=>a.geometry?.dispose())}
 const wet=[1,4,7].includes(cfg.c),night=[6,11].includes(cfg.c),hot=[2,9].includes(cfg.c)
 sun.color.setHex(night?0xbad1ff:wet?0xfff2cf:hot?0xffbc79:0xffe4b3)
 sky.color.setHex(night?0x7380cc:wet?0xccedff:0xfff7ee)
 rim.color.setHex(night?0xffbc7b:0xffead4)
 scene.fog.color.setHex(night?0x34345a:wet?0x8fbdc1:0xe7bd90)
 leaves.material.color.setHex(night?0xc4daff:wet?0xabcace:hot?0xff6423:0xff9e40)
 leaves.geometry.dispose();leaves.geometry=wet?new T.PlaneGeometry(.012,.16):new T.PlaneGeometry(.071,.036)
 stage=world(cfg.c,cfg.w,walls);scene.add(stage);stageKey=key
}
function coords(p){return V(x(p)-3,heights[p]+.018,y(p)-2.5)}
let schedule=[]
// Newcomer camera: the board sits centred while the side column is folded,
// and leans in on a decisive blow.
let open=false,rise=0,lean=0,leanTo=0,leanAt=V(0,0,0),leanFrom=V(0,0,0),orbiting=0,held=null,aside=0,asideTo=0
export function frame(on,up=0){if(open!==on||rise!==up){open=on;rise=up;projKey='';dirty=true}}
export function close(p,strong=1,from=p){leanAt=coords(p).lerp(coords(from),.42);leanTo=strong;if(lean<.05)leanFrom.copy(leanAt)}
export function wide(){leanTo=0;asideTo=0}
// Make room for the result beside the winner.
export function beside(p){if(!leanTo)return;asideTo=1;if(p!=null)leanAt=coords(p)}
export function plan(rows){schedule=rows;if(rows.length)arrows();else $('arrows').innerHTML=''}
// A jade ghost walks the suggested move, over and over, so no one has to read.
let lure=null
const ghostMat=new T.MeshStandardMaterial({color:0x62e8cc,emissive:0x0d5a50,roughness:.6,transparent:true,opacity:.5})
const beaconMat=new T.MeshBasicMaterial({color:0x5dffe0,transparent:true,opacity:.8,depthWrite:false,depthTest:false,side:T.DoubleSide})
const beaconGeo=new T.RingGeometry(.4,.485,40),beacons=[0,1].map(()=>{const m=new T.Mesh(beaconGeo,beaconMat);m.rotation.x=-Math.PI/2;m.visible=false;scene.add(m);return m})
// hint(0,tile) only taps a tile, for the volley.
export function hint(id,to){
 if(lure?.id===id&&lure?.to===to)return
 if(lure?.ghost)scene.remove(lure.ghost)
 lure=null;$('hand').style.display='none';for(const m of beacons)m.visible=false
 if(id==null)return
 lure={id,to,t:clock};beaconMat.color.setHex(id?0x5dffe0:0xff5a26)
}
function beckon(){
 if(!lure)return
 if(!lure.id){
  const z=coords(lure.to),k=((clock-lure.t)%1.1)/1.1,press=Math.sin(k*Math.PI),[X,Y]=project(z.clone().add(V(.06,.02,.12))),el=$('hand')
  beaconMat.opacity=1;beacons[1].visible=true;beacons[1].position.copy(z).setY(z.y+.03);beacons[1].scale.setScalar(1.25-.35*press)
  el.style.cssText='display:block;left:'+X+'px;top:'+(Y+14*(1-press))+'px;transform:scale('+(1.15-.15*press)+')';return
 }
 const u=units.find(a=>a.u.id===lure.id);if(!u)return
 if(!lure.ghost){lure.ghost=new T.Mesh(u.mesh.geometry,ghostMat);scene.add(lure.ghost)}
 const a=u.end,z=coords(lure.to),k=((clock-lure.t)%2.3)/2.3,q=Math.min(1,Math.max(0,(k-.2)/.5)),e=q*q*(3-2*q),fade=k>.86?(1-k)/.14:1
 const g=lure.ghost;g.position.lerpVectors(a,z,e);g.position.y+=.42*Math.sin(e*Math.PI)+.01;g.rotation.set(0,u.angle,0);g.scale.setScalar(1.03)
 g.visible=k>.2&&!held;ghostMat.opacity=.62*fade
 const beat=.5+.5*Math.sin(clock*5)
 beaconMat.opacity=.55+.42*beat
 beacons[0].visible=beacons[1].visible=true
 beacons[0].position.copy(a).setY(a.y+.012);beacons[1].position.copy(z).setY(z.y+.012)
 beacons[0].scale.setScalar(1.12+.1*beat);beacons[1].scale.setScalar(.9+.14*beat)
 const [X,Y]=project(g.position.clone().add(V(.16,.3,.1))),el=$('hand')
 el.style.cssText='display:'+(held?'none':'block')+';left:'+X+'px;top:'+Y+'px;opacity:'+(k<.06?k/.06:fade)+';transform:scale('+(k<.2?1.18-Math.min(1,k/.14)*.18:1)+')'
}
const ray=new T.Raycaster(),deckPlane=new T.Plane(V(0,1,0),-.05)
export function hold(id,X,Y){
 if(id==null){held=null;dirty=true;return}
 ray.setFromCamera(new T.Vector2(X/innerWidth*2-1,1-Y/innerHeight*2),cam)
 const at=ray.ray.intersectPlane(deckPlane,V());if(at)held={id,at};dirty=true
}
export function burst(p){
 const point=coords(p)
 for(let i=0;i<46;i++){
  const ob=new T.Mesh(fxGeo,new T.MeshBasicMaterial({color:[0xffca60,0xfc5627,0xfff1c4][i%3]}))
  const a=rng()*6.283,s=1.2+rng()*2.6
  scene.add(ob);particles.push({ob,point,v:V(Math.cos(a)*s,rng()*3.4+.8,Math.sin(a)*s),t:clock+.24})
 }
 for(let i=0;i<2;i++){
  const ring=new T.Mesh(waveGeo,new T.MeshBasicMaterial({color:i?0xffe9b0:0xff7233,transparent:true,depthWrite:false,side:T.DoubleSide}))
  scene.add(ring);particles.push({ob:ring,ring:true,point,angle:0,t:clock+.2+i*.09})
 }
}
export function show(b,home=false,anim=false,plan=[]){
 schedule=plan
 if(!plan.length)$('arrows').innerHTML=''
 dirty=true;projKey="";updateStage(b.cfg);title=home;game=b;const paths=b.paths||[];b.paths=[];if(home)tint(-1)
 for(let a of units){a.mesh.visible=false;a.shadow.visible=false}
 let old=units;units=[]
 for(let u of b.units){
  let key=[u.k,u.side,u.s,u.boss?b.cfg.c:-1].join('/')
  if(!figs.has(key))figs.set(key,[])
  let pool=figs.get(key),obj=pool.find(o=>!o.mesh.visible)
  if(!obj){
   const mesh=figure(u.k,u.side,u.boss,u.s,b.cfg.c),shadow=new T.Mesh(plane,shadowMat)
   shadow.rotation.x=-Math.PI/2
   scene.add(mesh,shadow);obj={mesh,shadow};pool.push(obj)
  }
  obj.mesh.visible=obj.shadow.visible=true
  if(obj.kit?.parent===obj.mesh)obj.mesh.remove(obj.kit)
  if(u.kit!=null){
   let id=u.kit*2+u.side
   if(!gearMeshes.has(id))gearMeshes.set(id,equipment(u.kit))
   obj.kit=gearMeshes.get(id)
   obj.mesh.add(obj.kit)
   obj.kit.position.set(-.29,u.boss||u.k%6===2?1.02:.814,-.19)
  }
  const prior=old.find(a=>a.u.id===u.id&&a.u.side===u.side)
  const end=coords(u.p),from=prior&&anim?prior.mesh.position.clone():end.clone()
  let e=b.events.find(e=>e.id===u.id)
  let target=e?coords(e.p):end
  let angle=e?Math.atan2(target.x-end.x,target.z-end.z):u.side?-.28:Math.PI-.31
  let via=anim?paths.filter(q=>q.id===u.id).flatMap(q=>q.tiles).slice(0,-1).map(coords):[]
  units.push({...obj,u,from,end,via,angle,target,moving:from.distanceTo(end)>.1,attack:!!e,hit:b.events.some(e=>e.to===u.id&&e.type!=='heal'),dead:!u.hp})
  // Those who fell on an earlier beat stay down.
  if(!u.hp&&prior?.dead)obj.mesh.visible=obj.shadow.visible=false
 }
 // Cap inactive carvings across chapter changes and long endless runs.
 let cached=0
 for(const [key,pool] of figs){
  for(let i=pool.length-1;i>=0;i--){
   const obj=pool[i]
   if(obj.mesh.visible||++cached<=18)continue
   scene.remove(obj.mesh,obj.shadow)
   obj.mesh.geometry.dispose();pool.splice(i,1)
  }
  if(!pool.length)figs.delete(key)
 }
 last=anim?clock:clock-2
 const totals=new Map()
 if(anim)for(let e of b.events){
  if(e.type==='order'||e.type==='blast'||e.type==='sweep'||e.type==='burn'||e.type==='flood'||e.type==='cut'){
   let arc=e.type==='cut'
   let ring=new T.Mesh(arc?arcGeo:waveGeo,new T.MeshBasicMaterial({color:arc?0xffe1a8:e.type==='flood'||e.k===1?0x63d9fc:e.k===2?0x7dffc2:0xff7233,transparent:true,depthWrite:false,side:T.DoubleSide}))
   scene.add(ring);particles.push({ob:ring,ring:true,arc,point:coords(e.p),angle:e.from==null?0:Math.atan2(y(e.from)-y(e.p),x(e.from)-x(e.p)),t:clock+.07})
  }
  if(!e.d)continue
  const point=coords(e.p),good=e.type==='heal'
  const key=e.to+'/'+good
  let group=totals.get(key)
  if(!group){
   const el=document.createElement('strong');el.className='float '+(good?'good':'')+(open&&!good&&e.d>=80?' heavy':'')
   $('effects').append(el)
   group={el,point,t:clock+.24,offset:good?.25:-.2,amount:0}
   totals.set(key,group);hits.push(group)
  }
  group.amount+=e.d
  group.el.textContent=(good?'+':'−')+group.amount
  if(e.d>=40&&!opts.calm)shake=.052
  for(let i=0;i<(opts.quality?11:3);i++){
   const ob=new T.Mesh(fxGeo,new T.MeshBasicMaterial({color:good?0x78ffce:i%2?0xffca60:0xfc5627}))
   scene.add(ob);particles.push({ob,point,v:V(rng()*2-1,rng()*1.9+.6,rng()*2-1),t:clock+.24})
  }
  if(e.type==='shot'||e.type==='fire'||e.type==='bolt'){
   let ob=new T.Mesh(fxGeo,new T.MeshBasicMaterial({color:0xffebaf}))
   scene.add(ob);particles.push({ob,point,start:e.type==='bolt'?coords(b.cfg.site):e.from!=null?coords(e.from):point.clone().add(V(-1,3,1)),t:clock})
  }
 }
}
export function tint(selected,targets=[],order=-1){
 if(!game)return
 const h=hazard(game)
 for(let p of cells){
  const slot=slots[p],wall=game.walls.includes(p)
  slot.visible=!wall||game.cfg.site===p
  let c=game.cfg.paint?.[p]||[0xffffff,0xc6d4aa,0xf8b875,0xffdeab,0xffdfbc,0xc9d998,0xc3c6df,0xe4e3cb,0xc4dfb5,0xffd3ab,0xd4cdbf,0xcebdfd][game.cfg.c]
  if(h.area.includes(p))c=game.cfg.c===7?0x4eaded:game.cfg.c===2||h.star===0?0xff7144:h.star===1?0x55eaaa:0xc087ef
  if(selected>=0&&p>=21&&!game.cfg.marks?.[p])c=0x79ffdf
  if(targets.includes(p))c=order===2?0x58ffd7:0xff744e
  if(selected===p)c=0x50ffe6
  slot.material.color.setHex(c)
 }
}
function project(p){
 let v=p.clone().project(cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
}
function arrows(){
 const r=Math.max(7,Math.min(innerWidth/110,innerHeight/61))
 let used=[]
 let html=''
 for(const {route,beat,hit} of schedule){
  if(route.length<2)continue
  const pts=route.map(p=>project(coords(p)))
  const stroke=hit?'#ff8057':'#92ffdc'
  const [x,y]=pts.at(-1),[u,v]=pts.at(-2),scale=Math.hypot(x-u,y-v)||1
  const dx=(x-u)/scale,dy=(y-v)/scale
  const offset=used.includes(route.at(-1))?3.55:1.38
  used.push(route.at(-1))
  const X=x-dx*r*offset,Y=y-dy*r*offset
  const path=pts.slice(0,-1).map(([x,y],i)=>(i?'L':'M')+x+','+y).join(' ')+'L'+X+','+Y
  html+='<path d="'+path+'" stroke="#24130f" stroke-width="'+r*.4+'"/><path d="'+path+'" stroke="'+stroke+'" stroke-width="'+r*.24+'" '+(beat===2?'stroke-dasharray="'+r*.47+' '+r*.28+'"':'')+'/>'
  if(lure)html+='<path d="M 0,-.8 L 1.3,0 L 0,.8 Z" transform="translate('+X+' '+Y+') rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') scale('+r*1.25+')" fill="'+stroke+'" stroke="#24130f" stroke-width=".22"/>'
  else html+='<g transform="translate('+X+' '+Y+')"><circle r="'+r+'" fill="#281712" stroke="'+stroke+'" stroke-width="'+r*.18+'"/><path d="M 0,-.55 L .82,0 L 0,.55 Z" transform="rotate('+(Math.atan2(dy,dx)*180/Math.PI)+') scale('+r+') translate(1 0)" fill="'+stroke+'"/><text y="'+r*.46+'" font-size="'+r*1.36+'" fill="white" text-anchor="middle">'+beat+'</text></g>'
 }
 $('arrows').innerHTML=html
}
export function draw(t,real=0){
 if(crisp.touch/*ps+*/&&!self.__ps/*ps-*/&&opts.quality===1&&adaptive>.72&&t-clock<.09&&t>clock){
  sample+=t-clock;ticks++
  if(sample>=4.5){
   if(ticks/sample<37){adaptive=Math.max(.72,adaptive-.14);resize();dirty=true}
   ticks=0;sample=0
  }
 }
 clock=t;current(t)
 const portrait=innerHeight>innerWidth,ratio=innerWidth/innerHeight
 let focus=V(0,0,0),a=title?.47:game.cfg.c===8?1.02:.924
 let distance=title?(portrait?11:8.15):open?Math.max(12.9+(portrait?0:rise*17),(portrait?14.2:18)/ratio):Math.max(portrait?15.8:13.63,(portrait?14.45:18.4)/ratio)
 let orbit=title?-.55+.09*Math.sin(t*.17):game.cfg.c%3===1?-.047:.04
 if(title)focus=V(-.2,.33,.46)
 if(open&&portrait)a=1.1
 lean+=(leanTo-lean)*(1-Math.exp(-real*(leanTo?5.5:3)));if(!leanTo&&lean<.002)lean=0
 aside+=(asideTo-aside)*(1-Math.exp(-real*4))
 leanFrom.lerp(leanAt,1-Math.exp(-real*6))
 if(lean){
  orbiting+=real*.16
  const near=(portrait?8.6:6.4)
  focus.lerp(leanFrom.clone().add(V(0,.35,0)),lean)
  distance+=(near-distance)*lean;a+=(.56-a)*lean;orbit+=(-.42+orbiting-orbit)*lean
 }else orbiting=0
 cam.position.set(Math.sin(orbit)*Math.cos(a),Math.sin(a),Math.cos(orbit)*Math.cos(a)).multiplyScalar(distance).add(focus)
 if(shake>.001){cam.position.x+=Math.sin(t*174)*shake;shake*=.8}else shake=0
 cam.lookAt(focus)
 cam.setViewOffset(innerWidth,innerHeight,Math.round(innerWidth*(open?(portrait?0:-.2*aside):portrait?0:title?-.18:.102)),Math.round(innerHeight*(open?((portrait?-.045:-.01)+rise)*(1-lean)+(portrait?.17*aside:0):portrait?(title?.18:.193):title?0:.062)),innerWidth,innerHeight)
 cam.updateMatrixWorld()
 const f=Math.min(1,(t-last)*2.55),j=Math.sin(f*Math.PI),swing=Math.sin(Math.max(0,f-.48)*Math.PI*1.92)
 const grow=open&&innerHeight>innerWidth?1.17:1
 for(let {u,mesh,shadow,end,from,via,angle,moving,attack,hit,target} of units){
  let size=grow*(u.boss?1.23:u.s===3?1.09:1)*(u.hp?1:1-f)
  const path=[from,...via,end], progress=f*f*(3-2*f)*(path.length-1),i=Math.min(path.length-2,Math.floor(progress))
  mesh.position.lerpVectors(path[i],path[i+1],progress-i)
  shadow.position.copy(mesh.position);shadow.position.y-=.009;shadow.scale.setScalar(size)
  if(attack)mesh.position.add(target.clone().sub(end).normalize().multiplyScalar(j*.15))
  mesh.position.y+=-.004+(moving?.17*j:0)+(hit?.09*swing:0)
  mesh.scale.setScalar(size)
  mesh.rotation.set(attack?.19*j:0,angle,hit?swing*.31:0,'YXZ')
  if(!u.hp)mesh.rotation.z+=f*1.36
  if(held?.id===u.id){mesh.position.set(held.at.x,held.at.y+.3,held.at.z);shadow.position.set(held.at.x,.03,held.at.z);mesh.scale.setScalar(size*1.12)}
 }
 for(let i=particles.length-1;i>=0;i--){
  let {ob,start,ring,arc,angle,point,v,t:st}=particles[i],d=t-st
  ob.visible=d>=0
  if(d>(start?.265:.58)){scene.remove(ob);ob.material.dispose();particles.splice(i,1);continue}
  if(ring){
   ob.position.copy(point);ob.position.y+=arc?.49:.035
   ob.rotation.set(Math.PI*.5,0,angle-1+Math.min(d*6,2.28))
   ob.material.opacity=Math.max(0,.97-d*(arc?2.9:1.87))
   ob.scale.setScalar(arc?1.1:Math.max(.01,d*4.5))
  }else if(start){
   ob.position.lerpVectors(start,point,d/.265);ob.position.y+=.45+.4*Math.sin(d*12)
   ob.lookAt(point);ob.scale.set(1.4,1.4,10)
  }else{ob.position.copy(point).addScaledVector(v,d);ob.position.y+=.48-d*d*4;ob.scale.setScalar(1.8-d*2)}
 }
 for(let i=hits.length-1;i>=0;i--){
  const {el,point,t:st,offset}=hits[i],d=t-st
  if(d>.52){el.remove();hits.splice(i,1);continue}
  let [X,Y]=project(point.clone().add(V(offset,.42+d,0)))
  el.style.cssText='left:'+X+'px;top:'+Y+'px;opacity:'+(d<0?0:Math.min(1,(.52-d)*5))
 }
 beckon()
 let tmp=new T.Object3D()
 for(let i=0;i<leaves.count;i++){
  let [X,Y,Z,A]=leafPos[i];tmp.position.set(X+.47*Math.sin(t+A),(Y+8000-t*.47)%8-.43,Z+Math.cos(t*.75+A))
  tmp.rotation.set(t+A,A+t*2,t*.61);tmp.updateMatrix();leaves.setMatrixAt(i,tmp.matrix)
 }
 leaves.instanceMatrix.needsUpdate=true
 const key=[innerWidth,innerHeight,orbit,open,rise,lean.toFixed(4),aside.toFixed(3),lean?leanFrom.x+leanFrom.z:0].join()
 if(!title&&(projKey!==key||shake>.0001)){
  projKey=shake>.0001?'':key
  if(schedule.length)arrows()
  for(let p of cells){
   let node=$('p'+p);if(!node)continue
   const [X,Y]=project(coords(p)),[L,U]=project(coords(p).add(V(.5,0,.5)))
   node.style.cssText='left:'+X+'px;top:'+Y+'px;width:'+Math.abs(L-X)*1.97+'px;height:'+Math.abs(U-Y)*1.86+'px'
  }
 }
 if(render.isWebGLRenderer)render.shadowMap.needsUpdate=dirty||f<1||lastMotion
 lastMotion=f<1;dirty=false
 render.render(scene,cam)
}
