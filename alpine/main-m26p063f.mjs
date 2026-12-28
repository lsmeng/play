import {improves,mission,count,progress,reward,awards,span} from './tour-m26.mjs'
import {panel} from './book-m26.mjs'
import {controller} from './pad.mjs'
import {routes} from './physics-m26.mjs'
import * as T from './vendor/three.webgpu.js'
import {step,start,mountain,dt,clamp,lerp,shadow} from './physics-m26.mjs'
import {load,landscape,weather,U,bodyShade,foot,turn} from './world-m26.mjs'
import {rider} from './rider-m26.mjs'
import {course} from './course-m26.mjs'
import {effects} from './fx-m26.mjs'
import {ui,hud,paint} from './ui-m26.mjs'
import {music} from './sound-m26.mjs'
import {host,connect} from './platform.mjs'
import {gesture} from './touchp5e36.mjs'
import {kits,unlocked} from './kits.mjs'
import {turnOf,turnSetup,turnStep} from './turns-m26.mjs'
import {compare,edge,PARTS} from './splits-m26.mjs'
const query=new URLSearchParams(location.search),test=query.has('test'),mobile=matchMedia('(pointer:coarse)').matches||innerWidth<760
const saved=await Promise.resolve(host.save()).catch(()=>({}))||{}
const get=k=>{try{return JSON.parse(saved[k]??null)}catch{return null}}
const set=(k,x)=>{saved[k]=JSON.stringify(x);return host.save(saved,k)!==false}
// 没存过设置:浏览器语言列表里有一项中文就用中文,一项都没有才用英文
const chinese=(navigator.languages?.length?navigator.languages:[navigator.language||'']).some(l=>/^zh/i.test(l))
const bindings=()=>({left:'KeyA',right:'KeyD',up:'KeyW',down:'KeyS',jump:'Space',flip:'KeyF'})
let o={i:0,time:0,storm:false,en:!chinese,mute:false,fly:false,race:true,slot:1,volume:4,quality:0,captions:0,bind:bindings(),kit:0,pads:false,...get('settings'),pending:''}
const read=(k,n=o.slot)=>get((n===1?'':n+':')+k)
const write=(k,x)=>set((o.slot===1?'':o.slot+':')+k,x)
let stats=read('stats')||{},task=null,daily='',prevCourse='',anchor=0,original=null
const persist=()=>set('settings',{...o,pending:'',badges:undefined,ui:undefined,medal:undefined})
if(o.kit>=unlocked(stats.flakes||0))o.kit=0
if(query.has('mute'))o.mute=true
const resolution=()=>mobile?(o.quality===1?2:o.quality===2?.84:1.6):o.quality===1?1:o.quality===2?.63:1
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
let sound=music(),renderer=new T.WebGPURenderer({forceWebGL:query.get('gl')==='1',antialias:true})
await Promise.all([renderer.init(),load(),document.fonts.load('50px Slant'),document.fonts.load('50px LG')])
document.body.append(renderer.domElement)
let scene=new T.Scene(),camera=new T.PerspectiveCamera(60,innerWidth/innerHeight,.115,22000),scale=resolution()
let sun=new T.DirectionalLight(),ambient=new T.HemisphereLight(0xe2efff,0x99accc,1.85)
let bounce=new T.DirectionalLight(0xfff0e0,1)
bounce.position.set(3,.77,2)
scene.add(ambient,sun,bounce)
scene.fog=new T.FogExp2(0xc0cfe1,.00215)
let hero,copy,level,world,record,prevKey,m,p,page='menu',input={},fx=effects(scene,mobile),clock=0,best=false,camPitch=0,camYaw=0,rear=false,hidden=false
let whistled=false,warmup=null,ghost=null,fov=0,shake=0,warm=0,halted=false,quiet=false,warming=false,shownAt=0
const gest=gesture(()=>page,()=>p.h>0)
gest.state.kind=matchMedia('(pointer:coarse)').matches?'touch':'key'
const opening=()=>o.i===0&&!o.fly&&!task
const trail=()=>read('trail')||{crash:{},win:{},shown:{},been:{0:1}}
const key=()=>[o.i,+o.fly,+o.race].join('-')+(o.expert?'-x':'')+(task?'@'+task.n:'')
// 第一条道重排过,比旧道慢:新道另记纪录,旧道的纪录留着不动、照样显示
const rkey=()=>key()+(opening()?'~2':'')
// 每座山头两趟和第一条道一样宽容,第三趟收一半,第四趟起原来的规矩。滑雪、翼装分开数。
// 以前在这座山滑出过纪录的不再放宽;专家、今日挑战、远征、第一条道不归这里管
const SOFT=[2,2,1],spot=()=>o.i+'-'+(+o.fly)
const tries=()=>{
 let n=read('tries')?.[spot()]
 return n??([0,1].some(r=>read(spot()+'-'+r)||read(spot()+'-'+r+'-x'))?9:0)
}
const eased=()=>!task&&!daily&&!o.expert&&!opening()
function spent(){
 if(p.counted||!eased())return
 p.counted=true;let all=read('tries')||{};all[spot()]=Math.min(9,tries()+1);write('tries',all)
}
function dispose(obj){
 if(!obj)return
 scene.remove(obj)
 let geo=new Set(),mat=new Set()
 obj.traverse(c=>{if(c.geometry){geo.add(c.geometry);mat.add(c.material);if(c.isInstancedMesh)c.dispose()}})
 geo.forEach(a=>a.dispose());mat.forEach(a=>a.dispose())
}
function prepare(){
 let id=o.i+':'+(task?.leg??-1)+(opening()?'o':'')
 if(prevCourse!==id){prevCourse=id;dispose(world);m=task?.m||mountain(o.i,-1,o.fly);m.wing=o.fly;world=landscape(m,mobile);scene.add(world)}
 if(!task&&m.wing!==o.fly){m=mountain(o.i,-1,o.fly);m.wing=o.fly}   // 地形一样,只是雪花的高度不同
 if(prevKey!==key()+'/'+o.kit){
  dispose(level);dispose(hero?.root);dispose(copy?.root)
  level=course(m,o.fly,o.race,mobile);hero=rider(o.fly,false,o.kit);copy=null
  scene.add(level,hero.root);prevKey=key()+'/'+o.kit
 }
 m.contrast=!!o.contrast;weather(o.time,o.storm);level.userData.shadow()
 sun.position.copy(U.light.value);sun.color.set(o.time===2?0xaac8ff:o.time===1?0xfff9ed:0xffdfbe)
 sun.intensity=(o.storm?.55:1)*(o.time===2?1.42:3.4)
 ambient.intensity=o.time===2?.72:1.58;bounce.intensity=o.time===2?.39:1.25
 scene.fog.color.setRGB(...U.haze.value.toArray(),T.SRGBColorSpace);scene.fog.density=o.storm?.005:.0023
 record=task?null:unpack(read(rkey()));warmup=task?null:unpack(read('soft:'+key()));ghost=task?null:record||warmup||unpack(read('last:'+key()));o.medal=read('gates:'+key())||0;o.badges=read("badges:"+key())||[false,false,false]
 restart('menu')
}
// 试玩记录:没装 playlog.js 也不报错
const log=(...a)=>window.playlog?.(...a)
const place=()=>{let r=routes[o.i],f=o.fly;return r[0]+(f?'翼装':'滑雪')+(task?'远征'+task.n:'')+'|'+r[1]+(f?' wingsuit':' ski')+(task?' tour '+task.n:'')}
function show(name){
 if(name==='menu')log('at','标题|Title')
 page=name;hidden=false;ui.style.visibility=''
 if(page!=='keys')o.pending=''
 document.documentElement.style.setProperty('--captions',(1+o.captions*.25)+'em')
 document.documentElement.classList.toggle('contrast',!!o.contrast)
 o.steps=stats.steps||0;shownAt=performance.now();host.start(name==='run'?'play':'stop')
 o.ui={touch:gest.state.kind==='touch',kind:gest.state.kind,flakes:stats.flakes||0,runs:stats.runs||0,flips:stats.flip||0,ghost:!!ghost,soft:warmup&&!record?warmup:null,fresh:eased()&&tries()<SOFT.length,old:opening()&&!record?read(key()):null}
 document.documentElement.classList.toggle('touch',o.ui.touch);document.documentElement.classList.toggle('pads',!!o.pads)
 document.documentElement.lang=o.en?'en':'zh-CN';document.title=o.en?'Above the Snow':'雪线之上'
 if(!panel(ui,page,o,stats,read,task))paint(p,o,page,record,best)
 if(page==='pause')savePoint()
 if(page==='run'&&o.pending)o.pending=''
 if(page==='run')hud(p)
 if(page!=='run'){input={};rear=false}
 sound.volume(quiet||o.mute||page!=='run',quiet||o.mute?0:o.volume/4)
}
function restart(name='run'){
 if(p&&p.m===m&&p.phase==='run'&&p.t>10&&['run','pause'].includes(page))spent()   // 滑到一半重来也算一趟
 fx.reset();camPitch=-Math.atan(m.s);camYaw=0;rear=false;input={};best=false
 p=start(m,o.fly,o.race);p.mission=task;p.expert=!task&&o.expert;p.daily=daily;anchor=0
 if(name==='run'&&eased()){let n=tries();p.grace=SOFT[n]||0;p.notice=n<=SOFT.length?n:-1;p.left=SOFT.length-n}else p.notice=-1
 p.pens=[];p.part=0;p.ref=o.race&&!task&&!daily?(p.grace?warmup:record)||record||warmup||ghost:null
 // 玄岩岭每趟换一个目标
 if(name==='run'&&m.sight?.kind==='arch'&&!task&&!daily)turnSetup(p,turnOf(read('turns')?.[spot()]||0),ghost)
 whistled=false
 level.userData.reset();shake=0;warm=name==='run'?2:0;gest.release()
 if(ghost&&!copy){copy=rider(o.fly,true);scene.add(copy.root)}
 if(copy)copy.root.visible=false
 show(name)
 if(name==='run'){log('start',place());log('at',place())}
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
 let event=p.event,wasNear=p.near,gone=p.missed.length,pen=p.pen,got=p.got,fell=p.falls+p.bumps
 step(p,k)
 if(p.pen>pen){let miss=p.missed.length>gone;if(miss)p.pens.push([p.d,3,'miss']);if(p.falls+p.bumps>fell)p.pens.push([p.d,p.pen-pen-(miss?3:0),'fall'])}
 else if(p.falls+p.bumps>fell)p.pens.push([p.d,0,'fall'])
 if(p.turn?.mode&&p.event==='arch'){p.event=event;p.flash=0}   // 别的玩法不报「岩拱亮起」
 if(p.turn&&p.phase==='run'){let say=turnStep(p);if(say){p.event=say;p.flash=['beat','first','second','dark','fireball'].includes(say)?1.8:1.35;if(!o.mute&&!quiet)sound.event(say);event=say}}
 if(p.phase==='run'&&p.part<PARTS-1&&p.d>=edge(m,p.part+1)){
  p.part++;let c=p.ref&&compare(m,{trace:p.trace,end:p.t,d:p.d,pens:p.pens},p.ref),s=c?.segs[p.part-1]
  if(s)p.split={k:p.part,dt:s.dt,sum:c.sum,t:p.t}
 }
 for(let i of p.taken||[])level.userData.take(i)
 if(p.taken)p.taken=null
 if(p.missed.length>gone)level.userData.miss(p.missed.at(-1))
 if(p.shake>.98)shake=1
 if(!o.mute&&!quiet){if(p.got>got)sound.pick();if(p.near>wasNear)sound.whoosh()}
 if(task&&p.phase==='run'&&p.t-anchor>=10)savePoint()
 fx.advance(p,dt)
 if(!whistled&&p.t>.9){whistled=true;if(m.sight?.kind==='train'&&!o.mute&&!quiet)sound.whistle()}   // 开滑就听见火车
 if(!o.mute&&!quiet&&(p.flash===1.22||event!==p.event))sound.event(p.event)
 if(p.phase!=='run'){
  if(task&&p.phase==='win'&&!progress(p).passed)p.phase='incomplete'
  if(!task&&p.phase==='win'){
   o.badges=p.medals.map((v,i)=>v||o.badges[i])
   write('badges:'+key(),o.badges)
  }
  // 放宽的那几趟另存热身最佳,不进纪录
  let ref=p.grace?warmup:record
  if(p.ref&&p.phase!=='incomplete'){p.versus=compare(m,{trace:p.trace,end:p.t,d:p.d,pens:p.pens},p.ref);if(p.versus)p.versus.full=!!p.ref.total}
  p.warmed=!p.grace&&!!warmup;p.before=ref?{total:ref.total,score:ref.score}:null
  if(!task&&p.phase==='win'&&improves(p,ref)){
   let now={total:p.total,score:Math.floor(p.score),trace:p.trace,pens:p.pens.map(a=>[Math.round(a[0]*10)/10,a[1],a[2]])};best=write(p.grace?'soft:'+key():rkey(),pack(now))
   if(p.grace)warmup=now;else record=now
   if(!p.grace||!record)ghost=now
  }
  if(!task)ended()
  if(p.phase==='win'){
   let newAwards=awards.filter(a=>(stats[a[2]]||0)<a[3])
   reward(stats,p,o,best&&!p.grace)
   p.trophies=newAwards.filter(a=>stats[a[2]]>=a[3]).map(a=>a[+o.en])
   if(daily){if(stats.date!==daily||stats.time>p.total){stats.date=daily;stats.time=p.total}p.dailyBest=stats.time}
   p.unsaved=!write('stats',stats)
   if(task)write('resume',null)
  }
  log(p.phase==='win'?'win':'lose')
  show(p.phase);if(!o.mute&&!quiet)sound.event(p.phase)
 }
}
// 单场结束:撞停也留影子,记最远距离、旗门奖牌、雪花、该去哪座山
function ended(){
 let win=p.phase==='win',fkey='far:'+key()+(p.grace?'~s':''),far=read(fkey)||0
 spent()
 if(p.turn){let all=read('turns')||{},n=all[spot()]||0,best=read('turnbest')||{},b=spot()+'-'+p.turn.mode;all[spot()]=n+1;write('turns',all);p.turn.best=best[b]||0;if(p.turn.n>(best[b]||0)){best[b]=p.turn.n;write('turnbest',best)}p.nextTurn=turnOf(n+1)}
 p.far=far;p.newFar=!win&&!p.before&&p.d>far+1
 if(!win&&!record&&!warmup&&p.d>far){ghost={d:p.d,trace:p.trace,end:p.t,pens:p.pens};write('last:'+key(),pack(ghost))}
 if(p.d>far)write(fkey,Math.floor(p.d))
 if(o.race){
  let n=m.gates.length;p.tiers=[Math.ceil(n*.35),Math.ceil(n*.65),n]
  let tier=p.tiers.filter(t=>p.passed>=t).length
  p.medal=tier;p.medalNew=tier>o.medal;p.medalBest=Math.max(o.medal,tier)
  if(p.medalNew){o.medal=tier;write('gates:'+key(),tier)}
 }
 let had=unlocked(stats.flakes||0);stats.flakes=(stats.flakes||0)+p.got;stats.runs=(stats.runs||0)+1
 p.kits=unlocked(stats.flakes);p.newKit=p.kits>had?p.kits-1:0
 write('stats',stats)
 if(daily)return
 let t=trail(),i=o.i;t.been[i]=1
 if(win)t.win[i]=(t.win[i]||0)+1;else t.crash[i]=(t.crash[i]||0)+1
 if(t.win[i]||t.crash[i]>=2){
  let n=routes.length,list=Array.from({length:n-1},(_,k)=>(i+k+1)%n),fresh=list.filter(j=>!t.been[j])
  let j=fresh.find(j=>(t.shown[j]||0)<3)??fresh[0]??list[0]
  t.shown[j]=(t.shown[j]||0)+1;p.offer=j
 }
 write('trail',t)
}
function visit(j){
 let t=trail(),first=!t.been[j]
 o.i=j;if(first){o.time=j%3;o.storm=false}
 t.been[j]=1;write('trail',t);persist();prepare();restart()
}
// 停下来时换个不被树和石头挡住的角度
function clearView(x,d,r){
 let best=0,room=-1e9
 for(let a of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.7]){
  let s=Math.sin(camYaw+a),c=Math.cos(camYaw+a),free=9
  let test=o=>{for(let t of [.35,.6,.8,1,1.2])free=Math.min(free,Math.hypot(x-s*r*t-o.x,d-c*r*t-o.d)-o.r*(o.tree?1.25:1.2))}
  for(let o of m.obs)if(Math.abs(o.d-d)<16)test(o)
  for(let k=-1;k<2;k++)for(let o of m.outside[Math.floor(d/20)+k]||[])test({...o,r:o.r*1.5})
  free=Math.min(free,2)-Math.abs(a)*.6
  if(free>room){room=free;best=camYaw+a}
 }
 return best
}
function draw(){
 let menu=p.phase==='run'&&['menu','help','trial','settings','journal','keys','journey','credits'].includes(page),f=p.fly,x=p.x,d=p.d,y=m.ground(x,d)+p.h
 if(menu)p.t=clock
 hero.pose(p,menu);level.userData.focus(d,clock);level.userData.bend(menu?null:p);world.userData.focus(d);level.userData.travel?.(p.t,d)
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
  let over=p.phase!=='run',yaw=camYaw
  if(over){r*=1.75;yaw=p.view??=clearView(x,d,r)}
  let back=Math.cos(yaw)*r*behind,side=Math.sin(yaw)*r*behind
  let cy=y+extra-Math.tan(camPitch)*back+(rear?1.1:0)
  for(let i=1;i<=6;i++){
   let a=i/6
   cy=Math.max(cy,y+.69+(m.ground(x-side*a,d-back*a)+.39-y-.69)/a)
  }
  camera.fov=(portrait?72:54)+(o.steady?5:clamp(p.v/65)*10+fov)
  if(over){cy=Math.max(cy+1.5,m.ground(x-side,d-back)+1.7)}
  let jolt=o.steady?0:shake*.34
  camera.position.set(x-side+jolt*Math.sin(clock*71),cy+jolt*Math.sin(clock*93),back-d)
  let look=rear?1.38:f?.96:1.38
  camera.lookAt(x+(over?0:.38*(camYaw-p.vx/p.v)),y+look,-d)
  if(f&&!rear)camera.rotateX(-.075)
 }
 camera.updateProjectionMatrix();camera.updateMatrixWorld()
 let trace=page==='run'&&ghost&&!o.noGhost?shadow(ghost.trace,p.t):null
 if(copy){
  copy.root.visible=!!trace&&Math.hypot(trace[0]-x,trace[1]-d)>1.8
  // 影子落到镜头跟前会糊成一大团,太近就不画
  if(copy.root.visible&&Math.hypot(trace[0]-camera.position.x,trace[1]+camera.position.z)<6)copy.root.visible=false
  if(copy.root.visible){
   let [x,d,h,lean,rot,vx,v]=trace
   copy.pose({...p,x,d,h,lean,rot,vx,v,down:0,after:0,brk:0,phase:'run'})
  }
 }
 U.time.value=clock
 level.userData.sight?.(p,camera,clock,menu,o.storm)
 level.userData.sparkle(camera,menu?-1e4:d,clock,1/60,p)
 fx.draw(p,camera,o.storm,menu,clock,o.time===2)
 if(page==='run'&&!warming){hud(p,trace);sound.run(p)}
 renderer.render(scene,camera)
 window.state={grace:p.grace,down:p.down,kind:gest.state.kind,got:p.got,near:p.near,jumps:p.jumps,bumps:p.bumps,falls:p.falls,gate:p.gate,flips:p.flips,vx:p.vx,i:o.i,kit:o.kit,page,x,d,h:p.h,t:p.t,v:p.v,score:p.score,passed:p.passed,pen:p.pen,record:record?.total,ghost:copy?.root.visible,backend:renderer.backend.isWebGPUBackend?'gpu':'gl',scale}
}
function advance(sec,keys){
 sum+=sec
 while(sum>=dt-.000001){
  if(page==='run'){
   sim(keys?keys(p):live(p))
   if(page!=='run'){sum=0;break}
   shake=Math.max(0,shake-dt*2.6)
   fov=lerp(fov,(p.m.open?Math.min(p.chain,10)*.75:0)+(p.boost>0?3.4:0),dt*2.6)
   let s=p.fly?-m.s:(m.base(p.x+p.vx*.12,p.d+p.v*.12)-m.base(p.x,p.d))/(p.v*.12)
   camPitch=lerp(camPitch,o.steady?-Math.atan(m.s):Math.atan(clamp(.65*s-.35*m.s,-.72,-.16)),dt*4)
   camYaw=lerp(camYaw,Math.atan2(p.vx,p.v)*(o.steady?.28:.72),dt*5.1)
  }
  if(page==='run'||page==='menu')clock+=dt
  else if(OVER.includes(page))p.after=(p.after||0)+dt   // 停下来以后人还会倒下、起身、举手
  sum-=dt
 }
}
// 键盘 + 手指 + 鼠标。用手指或鼠标时自动加速
function live(p){
 let k=gest.read(p,dt),out={...input,...k};if(input.jump)out.jump=true
 if(gest.state.kind!=='key'&&!p.fly&&!out.down&&![8,12].includes(p.mission?.type)&&!(o.pads&&input.down))out.up=true
 return out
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
 if(k==='playlog')return window.playlog?.('open')
 if(k==='menu'){if(page==='pause')log('quit');return summit()}
 if(k==='nextpeak'&&p.offer!==undefined)return visit(p.offer)
 if(k==='wear'&&p.newKit){o.kit=p.newKit;persist();prepare();return restart()}
 if(page==='settings'||page==='keys'){
  if(k==='start')return summit()
  if(k.startsWith('slot')){o.slot=+k.slice(-1);stats=read('stats')||{};prepare();page='settings'}
  if(k==='volume'){o.volume=o.mute?1:o.volume+1;o.mute=o.volume===5;if(o.mute)o.volume=4;sound.unlock()}
  if(k==='captions'||k==='quality')o[k]=(o[k]+1)%3
  if(k==='quality'){scale=resolution();resize()}
  if(['steady','expert','contrast','pads'].includes(k))o[k]=!o[k]
  if(k==='language')o.en=!o.en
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
  if(k==='kit')o.kit=(o.kit+1)%unlocked(stats.flakes||0)
  if(k==='ghost')o.noGhost=!o.noGhost
  if(k==='time')o.time=(o.time+1)%3
  if(k==='storm')o.storm=!o.storm
  if(k==='next'||k==='prev')o.i=(o.i+(k==='next'?1:routes.length-1))%routes.length
  if(k==='ski'||k==='fly')o.fly=k==='fly'
  if(k==='free'||k==='race')o.race=k==='race'
  persist();prepare()
 }
}
const OVER=['crash','out','slide','win','impact','fall','incomplete']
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
 if(k){input[k]=pressed;if(pressed&&page==='run'&&gest.state.kind!=='key'){gest.state.kind='key';o.ui.kind='key';o.ui.touch=false;document.documentElement.classList.remove('touch')}}
 if(pressed&&!e.repeat){
  if(e.code==='Enter'||e.code==='Space'&&OVER.includes(page)&&performance.now()-shownAt>450)action('start')
  if(e.code==='KeyR'&&['run','pause','crash','out','slide','win','impact','fall','incomplete'].includes(page))action('retry')
  if(e.code==='Escape')action(page==='run'?'pause':page==='pause'?'start':'menu')
  if(e.code==='KeyG'&&page==='run')o.noGhost=!o.noGhost
  if(e.code==='KeyH'&&page==='run'){hidden=!hidden;ui.style.visibility=hidden?'hidden':''}
  if(page==='menu'&&k==='left')action('prev')
  if(page==='menu'&&k==='right')action('next')
 }
}
ui.onclick=e=>{let a=e.target.closest('button');if(a&&!a.closest('.pad')&&!(OVER.includes(page)&&performance.now()-shownAt<260))action(a.dataset.id)}
oncontextmenu=e=>e.preventDefault()
ui.onpointerdown=e=>{
 if(e.pointerType!=='mouse')gest.state.kind='touch'
 if(gest.press(e)){try{ui.setPointerCapture(e.pointerId)}catch{};o.ui.kind=gest.state.kind}
 let a=e.target.closest('.pad button');if(a){a.setPointerCapture(e.pointerId);input[a.dataset.id]=true}}
ui.onpointermove=e=>gest.move(e)
ui.onpointerup=ui.onpointercancel=ui.onlostpointercapture=e=>{gest.release(e);let a=e.target.closest('.pad button');if(a)input[a.dataset.id]=false}
window.addEventListener('pagehide',()=>{if(page==='run')savePoint()})
const pad=controller(ui,action)
connect(on=>{halted=on;sound.sleep(on);if(on&&page==='run')show('pause');if(!on)last=0},on=>{quiet=on;sound.volume(on||o.mute||page!=='run',on||o.mute?0:o.volume/4)})
onblur=()=>{gest.release();if(page==='run'&&!test)show('pause')}
function resize(){
 camera.aspect=innerWidth/innerHeight
 const k=/*auto27+*/self.__pa?__pa.ratio(1):/*auto27-*/scale===1&&!mobile?crisp.ratio(1):scale
 renderer.setSize(Math.round(innerWidth*k),Math.round(innerHeight*k),false)
}
crisp.on(resize)
let last=0,sum=0,frames=0,minT=0,roomy=0,tried=0,hold=0,before=null
function frame(t){
 if(halted)return requestAnimationFrame(frame)
 let elapsed=last?Math.min((t-last)*.001,.125):0
 last=t;let buttons=pad(page)
 // 刚开滑的头两帧只画不走:着色器还在编译时,计时不能先跑
 if(warm>0&&page==='run'){warm--;elapsed=0}
 advance(elapsed,buttons?p=>({...live(p),...buttons}):null);draw()
 if(++frames===100){
  if(mobile&&/*auto27+*/!self.__pa&&/*auto27-*/!o.quality&&minT&&page==='run'){let ms=(t-minT)/100,b=before;before=null;hold--
   window.__ms=ms
   if(b&&ms>b.ms*.93){scale=b.s;hold=14;resize()}   // 降了也没变快,说明不是画面太大,退回去
   else if(ms>24&&scale>.65&&hold<0){before={ms,s:scale};scale=Math.max(.62,scale*(ms>32?.72:.85));roomy=0;tried++;resize()}
   else if(ms<18.5&&scale<1.6&&++roomy>(tried>2?12:3)){scale=Math.min(1.6,scale/.85);roomy=0;resize()}
  }
  minT=t;frames=0
 }
 requestAnimationFrame(frame)
}
onresize=resize;resize();prepare()
// 先把滑行时才出现的东西(雪浪、雪花、灰旗)画一遍,免得开滑那一刻才编译,出现一秒空屏
{let real=p;warming=true;p={...start(m,o.fly,o.race),d:30,gap:20,t:1,safe:0};page='run';draw();p=real;page='menu';warming=false;fx.reset()}
show('menu');draw();host.start('ready')
if(test){
 window.api={get p(){return p},act:action,draw,advance,renderer,pad,configure(opts){Object.assign(o,opts);prepare()},gest,set p(v){p=v},get page(){return page}}
}else requestAnimationFrame(frame)
