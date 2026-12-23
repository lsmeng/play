import {improves,mission,count,progress,reward,awards,span} from './tour.mjs'
import {panel} from './book.mjs'
import {controller} from './pad.mjs'
import {routes} from './physics.mjs'
import * as T from './vendor/three.webgpu.js'
import {step,start,mountain,dt,clamp,lerp,shadow} from './physics.mjs'
import {load,landscape,weather,U,bodyShade,foot,turn} from './world.mjs'
import {rider} from './rider.mjs'
import {course} from './course.mjs'
import {effects} from './fx.mjs'
import {ui,hud,paint} from './ui.mjs'
import {music} from './sound.mjs'
const query=new URLSearchParams(location.search),test=query.has('test'),mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
const get=k=>{try{return JSON.parse(localStorage.getItem('alpine1:'+k))}catch{return null}}
const set=(k,x)=>{try{localStorage.setItem('alpine1:'+k,JSON.stringify(x));return true}catch{return false}}
const bindings=()=>({left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',jump:'Space',flip:'KeyF'})
let o={i:0,time:0,storm:false,en:false,mute:false,fly:false,race:true,slot:1,volume:4,quality:0,captions:0,bind:bindings(),...get('settings'),pending:''}
const read=(k,n=o.slot)=>get((n===1?'':n+':')+k)
const write=(k,x)=>set((o.slot===1?'':o.slot+':')+k,x)
let stats=read('stats')||{},task=null,daily='',prevCourse='',anchor=0,original=null
const persist=()=>set('settings',{...o,pending:'',badges:undefined})
if(query.has('mute'))o.mute=true
const resolution=()=>o.quality===1?1:o.quality===2?.63:mobile?.84:1
function pack(record){
 let trace=''
 for(let i=0;i<record.trace.length;i+=2){
  let row=record.trace[i]
  for(let j=0;j<7;j++){
   let n=Math.round(row[j]*(j===1?20:j===3||j===4?1000:100))
   trace+=String.fromCharCode((n>>8)&255,n&255)
  }
 }
 return {...record,trace:btoa(trace)}
}
function unpack(record){
 if(!record||typeof record.trace!=='string')return record
 let a=atob(record.trace),rows=[],last
 for(let i=0;i<a.length;i+=14){
  let row=Array.from({length:7},(_,j)=>{
   let k=i+j*2,v=a.charCodeAt(k)*256+a.charCodeAt(k+1)
   return (v>32767&&j!==1?v-65536:v)/(j===1?20:j===3||j===4?1000:100)
  })
  if(last)rows.push(last.map((v,i)=>(v+row[i])*.5))
  rows.push(row);last=row
 }
 return {...record,trace:rows}
}
let sound=music(),renderer=new T.WebGPURenderer({forceWebGL:query.get('gl')==='1',antialias:!mobile})
await Promise.all([renderer.init(),load(),document.fonts.load('50px Slant'),document.fonts.load('50px LG')])
document.body.append(renderer.domElement)
let scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.115,22000),scale=resolution()
let sun=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xe2efff,0x99accc,1.85)
let bounce=new T.DirectionalLight(0xfff0e0,1)
bounce.position.set(3,.77,2)
scene.add(ambient,sun,bounce)
scene.fog=new T.FogExp2(0xc0cfe1,.00215)
let hero,copy,level,world,record,prevKey,m,p,page='menu',input={},fx=effects(scene,mobile),clock=0,best=false,camPitch=0,camYaw=0,rear=false,hidden=false
const key=()=>[o.i,+o.fly,+o.race].join('-')+(o.expert?'-x':'')+(task?'@'+task.n:'')
function dispose(obj){
 if(!obj)return
 scene.remove(obj)
 let geo=new Set(),mat=new Set()
 obj.traverse(c=>{if(c.geometry){geo.add(c.geometry);mat.add(c.material);if(c.isInstancedMesh)c.dispose()}})
 geo.forEach(a=>a.dispose());mat.forEach(a=>a.dispose())
}
function prepare(){
 let id=o.i+':'+(task?.leg??-1)
 if(prevCourse!==id){prevCourse=id;dispose(world);m=task?.m||mountain(o.i);world=landscape(m,mobile);scene.add(world)}
 if(prevKey!==key()){
  dispose(level);dispose(hero?.root);dispose(copy?.root)
  level=course(m,o.fly,o.race,mobile);hero=rider(o.fly);copy=null
  scene.add(level,hero.root);prevKey=key()
 }
 m.contrast=!!o.contrast;weather(o.time,o.storm);level.userData.shadow()
 sun.position.copy(U.light.value);sun.color.set(o.time===2?0xaac8ff:o.time===1?0xfff9ed:0xffdfbe)
 sun.intensity=(o.storm?.55:1)*(o.time===2?1.42:3.4)
 ambient.intensity=o.time===2?.72:1.58;bounce.intensity=o.time===2?.39:1.25
 scene.fog.color.setRGB(...U.haze.value.toArray(),T.SRGBColorSpace);scene.fog.density=o.storm?.005:.0023
 record=task?null:unpack(read(key()));o.badges=read("badges:"+key())||[false,false,false]
 restart('menu')
}
function show(name){
 page=name;hidden=false;ui.style.visibility=''
 if(page!=='keys')o.pending=''
 document.documentElement.style.setProperty('--captions',(1+o.captions*.25)+'em')
 document.documentElement.classList.toggle('contrast',!!o.contrast)
 o.steps=stats.steps||0
 if(!panel(ui,page,o,stats,read,task))paint(p,o,page,record,best)
 if(page==='pause')savePoint()
 if(page==='run'&&o.pending)o.pending=''
 if(page==='run')hud(p)
 if(page!=='run'){input={};rear=false}
 sound.volume(o.mute||page!=='run',o.mute?0:o.volume/4)
}
function restart(name='run'){
 fx.reset();camPitch=-Math.atan(m.s);camYaw=0;rear=false;input={};best=false
 p=start(m,o.fly,o.race);p.mission=task;p.expert=!task&&o.expert;p.daily=daily;anchor=0
 if(record&&!copy){copy=rider(o.fly,true);scene.add(copy.root)}
 if(copy)copy.root.visible=false
 show(name)
}
function savePoint(){
 if(!task||p.phase!=='run'||page==='menu'||p.t<.25)return
 let {m,mission,trace,...data}=p
 write('resume',{n:task.n,p:data});anchor=p.t
}
function depart(resume){
 let n=stats.steps||0
 if(n>=count)return show('journey')
 if(!original)original={...o}
 task=mission(n);daily=''
 let {i,fly,race,time,storm}=task
 Object.assign(o,{i,fly,race,time,storm})
 prepare();restart()
 let save=read('resume')
 if(resume&&save?.n===n){
  Object.assign(p,save.p);anchor=p.t;p.trace.length=Math.ceil(p.t*12)
  camYaw=Math.atan2(p.vx,p.v)*.72
 }else write('resume',null)
}
function summit(){
 if(task||daily){
  task=null;daily=''
  Object.assign(o,original);original=null;prepare()
 }else restart('menu')
}
function sim(k){
 let event=p.event
 step(p,k)
 if(task&&p.phase==='run'&&p.t-anchor>=10)savePoint()
 fx.advance(p,dt)
 if(!o.mute&&(p.flash>1.219||event!==p.event))sound.event(p.event)
 if(p.phase!=='run'){
  if(task&&p.phase==='win'&&!progress(p).passed)p.phase='incomplete'
  if(!task&&p.phase==='win'){
   o.badges=p.medals.map((v,i)=>v||o.badges[i])
   write('badges:'+key(),o.badges)
  }
  if(!task&&p.phase==='win'&&improves(p,record)){
   record={total:p.total,score:Math.floor(p.score),trace:p.trace};best=write(key(),pack(record))
  }
  if(p.phase==='win'){
   let newAwards=awards.filter(a=>(stats[a[2]]||0)<a[3])
   reward(stats,p,o,best)
   p.trophies=newAwards.filter(a=>stats[a[2]]>=a[3]).map(a=>a[+o.en])
   if(daily){if(stats.date!==daily||stats.time>p.total){stats.date=daily;stats.time=p.total}p.dailyBest=stats.time}
   p.unsaved=!write('stats',stats)
   if(task)write('resume',null)
  }
  show(p.phase);if(!o.mute)sound.event(p.phase)
 }
}
function draw(){
 let menu=p.phase==='run'&&['menu','help','trial','settings','journal','keys','journey','credits'].includes(page),f=p.fly,x=p.x,d=p.d,y=m.ground(x,d)+p.h
 if(menu)p.t=clock
 hero.pose(p,menu);level.userData.focus(d,clock);world.userData.focus(d);level.userData.travel?.(p.t,d)
 const portrait=camera.aspect<1
 foot.value.set(x,p.h,-d);turn.value=p.lean;hero.root.updateMatrixWorld();bodyShade(hero.bones,m,p.fly)
 if(menu){
  let ofs=portrait?.08:.94
  camera.fov=portrait?63:43
  camera.position.set(-.77+Math.sin(clock*.096)*(o.steady?0:.11),y+(f?1.56:1.64),portrait?(f?4.48:4.21):f?2.88:3.76)
  camera.lookAt(-ofs,y+(f?-.21:1.04)+(portrait?-.1:0),0)
 }else{
  let r=f?4.1:4.13
  let extra=f?1.73:1.26
  let behind=rear?-1:1
  let back=Math.cos(camYaw)*r*behind,side=Math.sin(camYaw)*r*behind
  let cy=y+extra-Math.tan(camPitch)*back+(rear?1.1:0)
  for(let i=1;i<=6;i++){
   let a=i/6
   cy=Math.max(cy,y+.69+(m.ground(x-side*a,d-back*a)+.39-y-.69)/a)
  }
  camera.fov=(portrait?72:54)+(o.steady?5:clamp(p.v/65)*10)
  camera.position.set(x-side,cy,back-d)
  let look=rear?1.38:f?.96:1.38
  camera.lookAt(x+.38*(camYaw-p.vx/p.v),y+look,-d)
  if(f&&!rear)camera.rotateX(-.075)
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 let trace=page==='run'&&record&&!o.noGhost?shadow(record.trace,p.t):null
 if(copy){
  copy.root.visible=!!trace&&Math.hypot(trace[0]-x,trace[1]-d)>1.8
  if(copy.root.visible){
   let [x,d,h,lean,rot,vx,v]=trace
   copy.pose({...p,x,d,h,lean,rot,vx,v})
  }
 }
 U.time.value=clock
 fx.draw(p,camera,o.storm,menu,clock,o.time===2)
 if(page==='run'){hud(p,trace);sound.run(p)}
 renderer.render(scene,camera)
 window.state={page,x,d,h:p.h,t:p.t,v:p.v,score:p.score,passed:p.passed,pen:p.pen,record:record?.total,ghost:copy?.root.visible,backend:renderer.backend.isWebGPUBackend?'gpu':'gl',scale}
}
function advance(sec,keys){
 sum+=sec
 while(sum>=dt-.000001){
  if(page==='run'){
   sim(keys?keys(p):input)
   let s=p.fly?-m.s:(m.ground(p.x+p.vx*.12,p.d+p.v*.12)-m.ground(p.x,p.d))/(p.v*.12)
   camPitch=lerp(camPitch,o.steady?-Math.atan(m.s):Math.atan(clamp(.65*s-.35*m.s,-.72,-.16)),dt*4)
   camYaw=lerp(camYaw,Math.atan2(p.vx,p.v)*(o.steady?.28:.72),dt*5.1)
  }
  if(page==='run'||page==='menu')clock+=dt
  sum-=dt
 }
}
function action(k){
 if(!o.mute&&!test)sound.unlock()
 if(['settings','keys','journal','journey','credits'].includes(k)){
  if(task&&page==='journey')summit()
  return show(k)
 }
 if(k==='depart'||k==='begin')return depart(k==='depart')
 if(k==='daily'){
  if(task)summit()
  original={...o};let date=new Date(),seed=Math.floor(Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000)
  daily=new Date(seed*86400000).toISOString().slice(0,10)
  Object.assign(o,{i:seed%routes.length,fly:!!(seed%5%2),time:Math.floor(seed/7)%3,storm:seed%7<3,race:true,expert:false})
  prepare();return restart()
 }
 if(k==='menu')return summit()
 if(page==='settings'||page==='keys'){
  if(k==='start')return summit()
  if(k.startsWith('slot')){o.slot=+k.slice(-1);stats=read('stats')||{};prepare();page='settings'}
  if(k==='volume'){o.volume=o.mute?1:o.volume+1;o.mute=o.volume===5;if(o.mute)o.volume=4;sound.unlock()}
  if(k==='captions'||k==='quality')o[k]=(o[k]+1)%3
  if(k==='quality'){scale=resolution();resize()}
  if(['steady','expert','contrast'].includes(k))o[k]=!o[k]
  if(['expert','contrast'].includes(k)){prepare();page='settings'}
  if(k.startsWith('bind'))o.pending=k.slice(4)
  if(k==='default'){o.bind=bindings();o.pending=''}
  persist();return show(page)
 }
 if(k==='start'){
  if(page==='pause')show('run')
  else if(page==='journey'){if(stats.steps>=count){summit();return show('credits')}return depart(true)}
  else if(['help','trial','credits','journal'].includes(page))show('menu')
  else if(task&&page==='win'){summit();return show('journey')}
  else if(page!=='run'){if(task)write('resume',null);restart()}
 }else if(k==='pause'&&page==='run')show('pause')
 else if(k==='help')show('help')
 else if(k==='retry'){if(task&&page==='win'){summit();return show('journey')};if(task)write('resume',null);restart()}
 else if(page==='menu'){
  if(k==='trial'){show('trial');return}
  if(k==='sound'){o.mute=!o.mute;if(!o.mute)sound.unlock()}
  if(k==='lang')o.en=!o.en
  if(k==='ghost')o.noGhost=!o.noGhost
  if(k==='time')o.time=(o.time+1)%3
  if(k==='storm')o.storm=!o.storm
  if(k==='next'||k==='prev')o.i=(o.i+(k==='next'?1:routes.length-1))%routes.length
  if(k==='ski'||k==='fly')o.fly=k==='fly'
  if(k==='free'||k==='race')o.race=k==='race'
  persist();prepare()
 }
}
const controls={ArrowLeft:'left',ArrowRight:'right',ArrowUp:'up',ArrowDown:'down'}
onkeydown=onkeyup=e=>{
 let pressed=e.type==='keydown',k=controls[e.code]||Object.keys(o.bind).find(k=>o.bind[k]===e.code)
 if(pressed&&o.pending){
  e.preventDefault()
  if(e.code==='Escape')o.pending=''
  else if(/^(Key[A-Z]|Space)$/.test(e.code)&&!/^Key[CGHR]$/.test(e.code)){
   if(k)o.bind[k]=o.bind[o.pending]
   o.bind[o.pending]=e.code;o.pending='';persist()
  }
  show('keys');return
 }
 if(k||['Enter','Escape'].includes(e.code))e.preventDefault()
 if(e.code==='KeyC')rear=pressed
 if(k)input[k]=pressed
 if(pressed&&!e.repeat){
  if(e.code==='Enter')action('start')
  if(e.code==='KeyR'&&['run','pause','crash','out','slide','win','impact','fall','incomplete'].includes(page))action('retry')
  if(e.code==='Escape')action(page==='run'?'pause':page==='pause'?'start':'menu')
  if(e.code==='KeyG'&&page==='run')o.noGhost=!o.noGhost
  if(e.code==='KeyH'&&page==='run'){hidden=!hidden;ui.style.visibility=hidden?'hidden':''}
  if(page==='menu'&&k==='left')action('prev')
  if(page==='menu'&&k==='right')action('next')
 }
}
ui.onclick=e=>{let a=e.target.closest('button');if(a&&!a.closest('.pad'))action(a.dataset.id)}
ui.onpointerdown=e=>{let a=e.target.closest('.pad button');if(a){a.setPointerCapture(e.pointerId);input[a.dataset.id]=true}}
ui.onpointerup=ui.onpointercancel=ui.onlostpointercapture=e=>{let a=e.target.closest('.pad button');if(a)input[a.dataset.id]=false}
window.addEventListener('pagehide',()=>{if(page==='run')savePoint()})
const pad=controller(ui,action)
onblur=()=>{if(page==='run'&&!test)show('pause')}
function resize(){
 camera.aspect=innerWidth/innerHeight
 renderer.setSize(Math.round(innerWidth*scale),Math.round(innerHeight*scale),false)
}
let last=0,sum=0,frames=0,minT=0
function frame(t){
 let elapsed=last?Math.min((t-last)*.001,.125):0
 last=t;let buttons=pad(page)
 advance(elapsed,buttons?()=>({...input,...buttons}):null);draw()
 if(++frames===100){
  if(!o.quality&&minT&&t-minT>(mobile?3500:2200)&&scale>.65){scale=Math.max(.62,scale*.85);resize()}
  minT=t;frames=0
 }
 requestAnimationFrame(frame)
}
onresize=resize;resize();prepare();draw()
if(test){
 window.api={get p(){return p},act:action,draw,advance,renderer,pad,configure(opts){Object.assign(o,opts);prepare()},get page(){return page}}
}else requestAnimationFrame(frame)
