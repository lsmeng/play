import {bay,nearest,take} from './hold.mjs'
import {draft} from './draft.mjs'
import {wear} from './recovery.mjs'
import {init,local,watch,measure,swim,shutter} from './watch.mjs'
import {release} from './relay.js'
import {relief,ice} from './basins.mjs'
import {passages,condition,timed} from './voyage.mjs'
import {lines} from './lines.mjs'
export const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
export function rng(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export const sectors=[[36,78,110],[320,530,780],[1150,1520,1850],[2300,2810,3150],[4200,4830,5300],[6500,7300,8500]]
export const blend=z=>clamp((420-z)/840,0,1)
const flying=['follow','layer','photo','gate','rise','flee','edge','survey','safe']
export function expedition(id,mod=0,stars=0){
 const zone=id/3|0,base=sectors[zone][id%3],drop=id%3===2&&zone<5?sectors[zone+1][0]-base:0
 const radius=drop?600:340,random=rng(76582+id*91973),k=id*31
 function floor(X,Z){
  if(id===4&&Math.abs(X)<12&&Math.abs(Z)<51)return -1
  let x=X+k,z=Z-k*.5
  const ridge=Math.sin(x*.047+Math.sin(z*.053)*1.6)*Math.cos(z*.032)
  let a=[1,.85,1.38,1.12,.61,1.6][zone]*(ridge*5+2.3*Math.cos(.068*z+.056*x)+1.34*Math.sin(.141*x-.092*z)+.55*Math.cos(.23*z+.32*x)+.22*Math.sin(.74*x+.31*z)+.13*Math.sin(.95*z-.46*x))+(zone===5?Math.abs(Math.sin(X*.024+z*.013))*11-6:0)
  if(id===4)a=-1+(a+1)*clamp(Math.max(Math.abs(X)-12,Math.abs(Z)-51)/14,0,1)
  if(id===15)a=a*.45+clamp((-Z-166)/96,0,1)*32
  return relief(id,X,Z,a)-drop*blend(Z)
 }
 const points=[],rocks=[],vents=[],tasks=lines[id].tasks
 let sx=id%2?1:-1
 let route=drop?[[0,505],[sx*150,255],[-sx*110,100],[-sx*140,-180],[sx*24,-506],[0,40],[0,-317]]:
 [[0,212],[sx*231,55],[sx*64,-194],[-sx*205,-99],[-sx*168,181],[12,0],[-sx*82,-163]]
 // Sites trace different features: a pod track, zigzag migration, a cable run,
 // the flanks of a seep, a bent ridge, and the switches of the smoke maze.
 const tracks={
  1:[[100,125],[259,-86],[61,48],[-64,57],[114,-11],[77,-194]],
  3:[[-96,133],[94,-180],[38,-44],[108,114],[-36,20],[190,-62]],
  5:[[103,216],[268,112],[-49,-171],[-108,-483],[-48,17],[-145,-325]],
  6:[[-115,161],[-230,-153],[21,-55],[175,79],[52,18],[-59,-164]],
  7:[[67,-82],[230,-151],[-186,-157],[-222,134],[29,47],[-38,-211]],
  8:[[-163,292],[77,181],[34,-137],[174,-459],[-87,99],[162,-259]],
  9:[[152,-63],[-107,-246],[-199,7],[263,103],[24,107],[-179,-154]],
  10:[[-233,121],[-36,20],[-123,-204],[212,-103],[105,98],[-95,-77]],
  11:[[105,237],[-202,134],[-99,-181],[114,-477],[54,87],[31,-288]],
  14:[[-186,191],[94,57],[96,-202],[-162,-437],[117,93],[-88,-241]],
  17:[[215,141],[222,-148],[18,-243],[-241,101],[-130,-96],[126,-102]]
 }
 if(tracks[id])route.splice(1,6,...tracks[id])
 let x=0,z=route[0][1]+(id===0?20:62)
 if(id===0)route=[[0,212],[-143,144],[62,-147],[-40,46],[105,106],[-77,-20],[149,12]]
 if(id===4)route=[[0,167],[0,29],[-3,0],[0,-33],[115,-247],[70,57],[-92,-146]]
 if(id===12){route[0]=[-6,258];route[1]=[6,258];route[2]=[228,64];z=273}
 if(id===13)route=[[0,202],[0,75],[130,-176],[0,-110],[-182,183],[0,-16],[6,-219]]
 if(id===15)route=[[0,236],[185,135],[233,-51],[35,-48],[0,-252],[123,163],[-116,-192]]
 for(let [i,[X,Z]] of route.entries()){
  let kind=tasks[i]||'cache',model=kind.startsWith('obs')?'obs':kind==='station'||kind==='locate'?'station':['sample','core','sort'].includes(kind)?'sample':['box','dock','cable','trip','crank','last'].includes(kind)?'box':kind==='cache'?'cache':'hydro'
  let y=floor(X,Z)+(model==='station'?4:2)
  if(flying.includes(kind))y=floor(X,Z)+({follow:13,layer:21,photo:i?6:13,gate:6,rise:i?36:20,flee:17,safe:9,edge:10,survey:5}[kind])
  points.push({x:X,z:Z,y,X,Z,Y:y,kind,index:i,model,free:flying.includes(kind),scanned:false,done:false})
 }
 if(id===1||id===6)z=points[0].z+(id===6?13:21)
 const leg=passages[id],order=leg?.order||[0,1,3,4]
 for(const c of leg?.casts||[]){
  let {x:X,z:Z,kind,h,name}=c,Y=floor(X,Z)+h
  points.push({x:X,z:Z,y:Y,X,Z,Y,kind,name,index:points.length,model:'hydro',free:true,done:false,scanned:false})
 }
 const vent=(x,z,r,h)=>vents.push({x,z,y:floor(x,z),r,h})
 if(zone===3||id===8){
  if(zone===3)vent(8,z-16,3,11)
  if(id===9){vent(0,212,3,14);vent(-8,209,2,9)}
  for(let i=0;i<(id===10?118:42);i++){
   let X=random()*550-275,Z=id===8?-365-random()*202:id===11?random()*290+260:random()*540-270
   if(points.every(p=>Math.hypot(X-p.x,Z-p.z)>18)&&vents.every(p=>Math.hypot(X-p.x,Z-p.z)>11))vent(X,Z,1.6+random()*2,6+random()*(id===10?24:11))
  }
 }
 for(let i=0;i<(drop?1500:995);i++){
  let X=(random()-.5)*780,Z=(random()-.5)*(radius*2+100),r=(1.1+random()**3*7.5)*(zone===4?.65:1),h=r*(.6+random()**2*(zone===5?3:1.9))
  if(!id&&Math.abs(Z-216)<24&&Math.abs(X)<45||id===4&&Math.abs(X)<20&&Math.abs(Z)<64||id===13&&Math.abs(X)<24||id===15&&Z<165&&Math.abs(X)<200)continue
  if(points.every(p=>Math.hypot(X-p.x,Z-p.z)>r+(p.free?22:8))&&!(Math.abs(X)<r+9&&Z<=z+12&&Z>points[0].z-18)&&vents.every(p=>Math.hypot(X-p.x,Z-p.z)>r+4))
   rocks.push({x:X,y:floor(X,Z)-.45,z:Z,r,h})
 }
 // Split ridges framing the open water. The gap along the pilot line stays navigable.
 if([5,6,8,9,16].includes(id)){
  let R=rng(id*1295)
  for(let side of [-1,1]){
   for(let j=0;j<15;j++){
    let X=side*(16+R()*11+Math.abs(j-8)*1.1),Z=z-j*3-5,r=3+R()*6
    if(points.some(p=>Math.hypot(p.x-X,p.z-Z)<r+12)||vents.some(v=>Math.hypot(v.x-X,v.z-Z)<r+7))continue
    rocks.push({x:X,y:floor(X,Z)-1.2,z:Z,r,h:r*(1.7+R()*2.6)})
   }
  }
 }
 let y=Math.max(floor(x,z)+6.6,points[0].y+3.6)
 if(id===9||id===12)y=floor(x,z)+7
 if(id===6)y=points[0].y+1.5
 if(id===9){z+=6;y=vents[0].y+7.5}
 let g={id,launchZ:z,launchY:y,order,chain:0,casts:0,bonus:0,radius,zone,base,drop,mod,stars,floor,points,rocks,vents,x,y,z,yaw:id===9?.34:0,pitch:id===0?-.14:id===9?.048:-.1,vx:0,vy:0,vz:0,depth:base-y,pressure:.101325+.010055*(base-y),limit:base+drop+8+(mod===1?11:0)+Math.min(4,stars/6),time:0,air:100,cell:100,hull:100,light:true,echo:0,pings:0,target:0,work:0,hit:0,quake:0,next:68+random()*55,heat:0,state:'dive',score:0,lock:false,blackout:false,front:null,seen:false,miss:false}
 init(g);motion(g)
 return g
}
export function motion(g){
 for(let p of g.points){
  if(p.kind==='follow'||p.kind==='photo'){
   let a=g.time*(p.kind==='follow'?.056:.074)
   p.x=p.X+Math.sin(a)*18;p.z=p.Z+Math.cos(a)*6-6;p.y=p.Y+Math.sin(a*2)*2
   if(p.kind==='photo'&&p.index===g.target&&g.eye){
    p.x+=g.eye.offsetX;p.z+=g.eye.offsetZ;p.y=Math.max(p.y,g.floor(p.x,p.z)+4)
   }
   if(g.id===1&&!g.rescue&&p.kind==='follow'&&p.index===3){
    p.x=p.X;p.z=p.Z;p.y=clamp(p.Y+.3*Math.sin(g.time),g.floor(p.x,p.z)+4,ice(p.x,p.z)-4)
   }else if(p.kind==='follow'&&p.index===g.target&&g.pod){
    p.x+=g.pod.dx;p.z+=g.pod.dz
    p.y=clamp(p.y,g.floor(p.x,p.z)+4,ice(p.x,p.z)-4)
   }
  }else if(p.kind==='layer'){
   p.y=p.Y+6*Math.sin(g.time*(p.index?.245:.173))+(p.index?1.8*Math.sin(g.time*.48):0)
  }
 }
}
export function nav(g,p=g.points[g.target]){
 let x=p.x-g.x,z=p.z-g.z,y=p.y-g.y,d=Math.hypot(x,z,y),delta=wrap(Math.atan2(x,-z)-g.yaw)
 return {x,y,z,d,delta,ang:Math.atan2(y,Math.hypot(x,z))-g.pitch}
}
export const sonarCost=g=>g.mod===2?2:9
export const layerTolerance=p=>p.index?1.8:2.6
export const hasSupply=g=>[5,6].some(i=>!g.points[i].done)
export const wholePercent=value=>value>0?Math.max(1,Math.floor(value)):0
export function ping(g){
 if(g.blackout||g.cell<sonarCost(g)||g.echo>5)return false
 if(g.id===6&&g.target===9&&g.bait?.loop&&(g.bait.taken||g.time-g.bait.t<30))return false
 if(g.id===3&&g.band?.won&&g.band.rate>.5&&g.cell>=9&&!g.band.scattered){
  g.band.scattered=true;g.band.length=g.band.t+7;g.band.rate=0
 }
 measure(g)
 if(g.id===6&&g.target===9&&nav(g).d<=12)g.bait.loop=true
 g.echo=12;g.pings++;g.cell-=sonarCost(g)
 for(let p of g.points)if(nav(g,p).d<32)p.scanned=true
 return true
}
export const next=g=>g.order.find(i=>!g.points[i].done)??-1
export function select(g,i){g.tether=null;if(g.bait?.taken)g.bait=null;g.rings=[];g.pod=null;g.eye=null;g.target=i;g.lock=false;g.work=0}
// Reserve oxygen uses the same circuit as drift and hull assistance.
export function connect(g,device){
 g.upgrade=device
 g.bottle=device===4
}
export function complete(g){
 const short=[0,1,3].includes(g.id)&&!g.rescue
 let p=g.points[g.target]
 if(p.done)return
 p.done=true;g.work=0;g.arcs??={};delete g.arcs[p.index]
 if(p.kind==='cache'){if(g.rescue)g.payload=Math.min(100,g.payload+28);g.air=clamp(g.air+62,0,100);if(!g.blackout)g.cell=100;g.hull=clamp(g.hull+50,0,100)}
 else {
  g.score+=p.kind==='box'?2:1
  if(p.index<5&&p.kind!=='alarm'&&p.kind!=='flee'){
   g.air=Math.min(100,g.air+(p.kind==='box'?32:short?0:p.kind==='station'?52:g.storm?29:36))
   g.hull=Math.min(100,g.hull+6);if(!g.blackout)g.cell=Math.min(100,g.cell+16)
  }
 }
 if(p.index>=7){
  g.casts++;g.air=Math.min(100,g.air+(short?6:46));g.hull=Math.min(100,g.hull+9)
  if(!g.blackout)g.cell=Math.min(100,g.cell+33)
 }
 if(p.kind==='alarm'){g.front=g.z+53;g.air=Math.max(g.air,78);g.cell=100;g.quake=4}
 if(p.kind==='safe')g.front=null
 if(p.kind==='trip'){g.reserve=17;g.blackout=true;g.light=false;g.cell=0}
 if(p.kind==='crank'){g.blackout=false;g.light=true;g.cell=100}
 if(next(g)<0){g.state='won';return}
 select(g,next(g))
}
export const speed=g=>Math.hypot(g.vx,g.vz,g.vy)
export const automatic={...timed,follow:12,layer:8,gate:.25,rise:.5,drift:10,edge:10,orbit:7,survey:6,flee:.15,safe:.3,maze:.35}
export function need(g,n=nav(g)){
 let p=g.points[g.target],k=p.kind
 if(p.done)return 'done'
 if(p.index!==next(g)&&k!=='cache'&&k!=='box')return 'locked'
 const required=condition(g,p,n,speed(g));if(required)return required
 if(bay(g))return nearest(g)
 if(g.id===4&&k==='gate'){
  if(Math.abs(n.z)>4||Math.abs(n.x)>4)return 'out'
  if(Math.abs(n.y)>2.4)return 'level'
  return 'hold'
 }
 if(k.startsWith('obs')&&n.d<9&&(g.light||g.noise>15||g.quake>0))return 'isolate'
 if(g.id===6&&p.index===9){
  const b=g.bait
  if(b?.taken)return g.time-b.caughtAt<7?'observe':'hold'
  if(b?.loop&&g.time-b.t<30){
   if(g.light)return 'lightsOut'
   if(Math.hypot(g.x-b.x,g.z-b.z,g.y-b.y)<7)return 'breakAway'
   return 'ambush'
  }
  return n.d<=12?'recordCall':'out'
 }
 if(g.tether)return g.tether.slip>.1?'strain':'tow'
 if(k==='maze'&&!g.echo)return 'blind'
 if(k==='edge'||k==='orbit'){
  const r=Math.hypot(n.x,n.z)
  if(k==='edge'&&r<14&&g.burst)return 'scald'
  if(r<9)return 'back'
  if(r>16)return 'out'
  if(Math.abs(n.y)>6)return 'level'
  if(Math.abs(n.delta)>.61||Math.abs(n.ang)>.52)return 'aim'
  return 'arc'
 }
 if(k==='safe'&&n.d<22&&g.y<30)return 'climb'
 if(k==='layer'&&Math.hypot(n.x,n.z)<12&&Math.abs(n.y)>3)return 'trackDepth'
 if(n.d>({station:11,locate:11,follow:30,photo:30,drift:24,layer:14,flee:24,safe:22,maze:10}[k]||8.5))return 'out'
 if(['ping','trace','maze'].includes(k)&&!p.scanned)return 'ping'
 if(k==='follow'&&g.pod?.fear>.3)return 'fright'
 if(k==='follow'&&p.index===3&&n.d>20)return 'narrow'
 if(k==='follow'&&p.index===1&&Math.abs(n.z)>14)return 'flank'
 if(k==='follow'&&n.d<9)return 'back'
 if((k==='follow'||k==='dark'||k==='survey'||k==='drift')&&(g.light||g.echo>0))return 'quiet'
 if(k==='follow'&&(Math.abs(n.delta)>.65||Math.abs(n.ang)>.48))return 'aim'
 if(k==='follow'&&g.id===1&&p.index===3)return 'hook'
 if(k==='photo'){
  if(g.eye?.mode==='rush')return 'rush'
  if(g.eye?.mode!=='expose')return p.index?'lowLight':'lure'
  return 'photo'
 }
 if(k==='layer'&&Math.abs(n.y)>layerTolerance(p))return 'trackDepth'
 if(k==='drift'&&g.thrust)return 'coast'
 if(k==='survey'&&(speed(g)>.75||g.y<p.y-1))return 'steady'
 if(automatic[k])return 'hold'
 if(!g.light&&k==='sample')return 'dark'
 if(Math.abs(n.delta)>1.15&&n.d>3)return 'aim'
 if(speed(g)>1.5)return 'slow'
 return 'ready'
}
export function tick(g,k,dt,emit=()=>{}){
 if(g.state!=='dive')return
 g.time+=dt;motion(g);g.echo=Math.max(0,g.echo-dt);g.hit=Math.max(0,g.hit-dt);g.quake=Math.max(0,g.quake-dt)
 const n=nav(g),p=g.points[g.target],w=k.w||0,s=k.s||0,u=k.up||0
 if(k.turn||k.tilt||!local(g,n))g.lock=false
 if(g.lock){
  const focus=g.id===6&&g.target===9&&g.bait?.taken?nav(g,g.hunter):n
  g.yaw+=clamp(focus.delta,-2.4*dt,2.4*dt)
  g.pitch+=clamp((p.kind==='layer'?-g.pitch:focus.ang),-.86*dt,.86*dt)
 }
 g.yaw=wrap(g.yaw+(k.turn||0)*dt*1.65)
 g.pitch=clamp(g.pitch+(k.tilt||0)*dt,-1.37,1.37)
 g.thrust=!!(w||s||u)
 if(g.blackout)g.reserve=clamp(g.reserve+(g.thrust?-dt:dt*.64),0,17)
 const boost=k.boost&&g.cell>2&&(w||s||u),force=(g.blackout?(g.reserve>0?1.65:.62):boost?5.45:g.hush?1.26:2.32)*(g.mod===3?1.25:1),f=Math.sin(g.yaw),c=Math.cos(g.yaw),a=Math.cos(g.pitch)
 watch(g,n,boost,dt,emit,harm);swim(g,p,dt);shutter(g,p,dt,harm)
 draft(g,dt,n,boost,emit)
 if(g.daily)release(g,n,dt,emit)
 const v=force*(g.band?.scattered?3.12:1+(g.band?.rate||0)*1.22)*(g.flow&&n.d>26?1.68:1)/Math.max(1,Math.hypot(w,s,u))
 let drift=(.12+g.zone*.082)*(g.id%6===2?1.7:1)*(n.d<10?.18:1)
 if(g.storm)drift*=1.54
 if(g.upgrade===1)drift*=.5
 const current=g.blackout?clamp((g.z+110)*.16,-.57,1.48):0
 if(p.kind==='drift'&&n.d<28&&!g.blackout)drift=1.15
 if(g.time>g.next){g.next+=76-g.zone*4;g.quake=5;emit('quake')}
 const shake=Math.sin(g.time*5)*g.quake
 let smooth=1-Math.exp(-dt*(k.stop?9:2.25))
 g.vx+=((w*f*a+s*c)*v+Math.sin(g.time*.137+g.id)*drift+shake*.39-g.vx)*smooth
 g.vz+=((-w*c*a+s*f)*v+Math.cos(g.time*.1)*drift*.7-current-g.vz)*smooth
 g.vy+=((w*Math.sin(g.pitch)+u)*v+shake*.2-g.vy)*smooth
 g.x+=g.vx*dt;g.z+=g.vz*dt;g.y+=g.vy*dt
 if(g.id===4&&Math.abs(g.z)<46&&Math.abs(g.x)<9&&g.y<13){
  if(g.z<18&&g.z>10&&g.y>6.8){
   if(g.vz<0&&g.z>14){g.z=18;g.vz=0}
   if(g.vz>0&&g.z<=14){g.z=10;g.vz=0}
   if(g.hit===0)harm(4)
  }
  if(Math.abs(g.x)>6)g.x=Math.sign(g.x)*(Math.abs(g.x)<7?6:9)
  if(g.y>10)g.y=g.y<11?10:13
  g.y=Math.max(1.35,g.y)
 }
 const radius=g.radius
 let r=Math.hypot(g.x,g.z)
 if(r>radius){g.x*=radius/r;g.z*=radius/r}
 function harm(amount){g.hull-=amount*(g.storm?1.38:1)*(g.upgrade===3?.55:1);if(g.hit<=0){g.hit=.7;emit('hit')}}
 let ground=g.floor(g.x,g.z)+1.65
 if(g.y<ground){if(g.vy< -2.2&&g.hit===0)harm(6);g.y=ground;g.vy=Math.max(0,g.vy)}
 g.y=Math.min(g.base-4,Math.max(48,ground+50),g.y);g.heat=0
 if(g.id===1){
  let roof=ice(g.x,g.z)-1.2
  if(g.y>roof){if(g.vy>2.2&&!g.hit)harm(5);g.vy=Math.min(g.vy,0);g.y=roof}
 }
 function solid(o,R,H){
  const dx=g.x-o.x,dz=g.z-o.z,l=dx*dx+dz*dz
  if(l>R*R||g.y>o.y+H)return
  const d=Math.sqrt(l)||.001
  if(g.y>o.y+H-.48){g.y=o.y+H;return}
  g.x+=dx*(R-d)/d;g.z+=dz*(R-d)/d
  if(speed(g)>3&&g.hit===0){harm(8);if(g.band)g.band.rate=0}
 }
 if(!g.near||Math.abs(g.x-g.cx)>9||Math.abs(g.z-g.cz)>9){
  g.cx=g.x;g.cz=g.z;g.near=g.rocks.filter(o=>Math.abs(o.x-g.x)<25+o.r&&Math.abs(o.z-g.z)<25+o.r)
 }
 for(let o of g.near)solid(o,o.r*1.1+.75,o.h+.8)
 for(let o of g.vents){
  solid(o,o.r+1,o.h+.9)
  g.heat=Math.max(g.heat,clamp(1-Math.hypot(o.x-g.x,o.z-g.z)/9,0,1))
 }
 for(let o of g.points)if(!o.free)solid(o,o.model==='station'?4.7:1.65,o.model==='station'?6:2)
 g.depth=g.base-g.y;g.pressure=.101325+.010055*g.depth
 if(g.depth>g.limit)harm(dt*(g.depth-g.limit)*1.45)
 if(g.front!==null){
  g.front-=dt*(g.storm?4.3:3.84)
  if(g.z>g.front&&g.y<29)harm(dt*5.4)
  if(g.z< -88&&g.z> -132&&g.y<28){
   if(!g.hit)harm(5)
   g.vy+=dt*1.4
  }
 }
 if(g.id===9){
  const r=Math.hypot(g.x,g.z-212)
  g.burst=g.time%17>=11
  if(g.burst&&r<14)g.heat=Math.max(g.heat,.34*(14-r))
 }
 if(g.heat>.1&&g.y<g.floor(g.x,g.z)+31)harm(dt*10*g.heat)
 g.air-=dt*(g.blackout?.16:.196+(boost?.57:0)+speed(g)*.025+(g.light?.038:0))*(g.mod===0?.8:1)/(1+.005*g.stars)
 g.cell=g.blackout?0:clamp(g.cell+dt*((g.light?-.53:g.upgrade===2?1.7:g.upgrade===4?.44:.88)*(g.mod===2&&g.light?.55:1)-(boost?1.18:0)),0,100)
 // Opportunistic water-column casts. Skip one without penalty.
 let slot=g.daily?Math.floor(g.time/51):0
 g.windowOpen=slot&&g.time%51<13&&n.d>50&&!g.blackout&&g.front===null&&g.sampled!==slot&&p.kind!=='maze'?slot:0
 if(g.windowOpen&&[!g.thrust,!g.light&&w>0,u>0][slot%3]){
  g.sampleTime=(g.sampleTime||0)+dt
  if(g.sampleTime>=2){
   g.bonus++;g.sampled=slot;g.windowOpen=0;g.air=Math.min(100,g.air+4);g.cell=Math.min(100,g.cell+12);emit('cast')
  }
 }else g.sampleTime=0
 if(g.cell<=0&&g.light){g.light=false;emit('power')}
 wear(g,boost,dt)
 if(g.bottle&&g.air<30){g.bottle=false;g.air+=34;emit('bottle')}
 if(g.hull<=0||g.air<=0||g.payload===0){g.state='lost';emit('lost');return}
 let status=need(g)
 if(bay(g)){
  if(k.work&&(status==='retrieve'||status==='refill')&&speed(g)<1.3){
   g.work+=dt/1.6
   if(g.work>=1){take(g,status);emit(status)}
  }else g.work=0
  return
 }
 if(g.tether){
  const line=g.tether
  const draw=nav(g).d-line.at
  const pace=(draw-line.draw)/dt
  line.draw=draw
  line.slip=clamp(line.slip+dt*(pace>1.94||boost?1:-1.45),0,1)
  if(line.slip>.59||draw< -6){g.tether=null;emit('slip')}
  else if(draw>=6){
   g.tether=null;g.freedAt=g.time;g.state='task';emit('follow')
  }
  return
 }
 if(status==='hook'){
  g.work=k.work?g.work+dt/.88:0
  if(g.work>=1){
   g.work=0;g.tether={at:nav(g).d,slip:0,draw:0};emit('hooked')
  }
  return
 }
 if(status==='observe'){
  if(k.work&&g.time-g.bait.caughtAt>2.5){g.state='task';emit(p.kind)}
  return
 }
 if(status==='arc'){
  g.arcs??={}
  const a=g.arcs[g.target]??=Array(24).fill(0)
  let sector=Math.floor((Math.atan2(g.x-p.x,p.z-g.z)/Math.PI+1)*12)%24
  const previous=a[sector]
  a[sector]=Math.min(1,previous+dt*2.6)
  if(previous<1&&a[sector]===1)emit('slice')
  g.work=a.filter(x=>x>=1).length/(p.kind==='edge'?10:7)
  if(g.work>=1){g.work=0;g.state='task';emit(p.kind)}
 }else if(status==='hold'||k.work&&status==='ready'){
  g.work+=dt/(p.kind==='follow'&&p.index===1?3.4:automatic[p.kind]|| (p.kind==='cache'?1.1:2))
  if(g.work>=1){g.work=0;g.state='task';emit(p.kind)}
 }else g.work=Math.max(0,g.work-dt*(automatic[p.kind]?.22:.65))
}
