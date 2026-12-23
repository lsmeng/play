// Echoes are snapshots in world coordinates. Never re-centre an old fix on a swimming animal.
export const series=[0,1,3,4,6,8,9,13,15,16,17]
export const number=id=>series.indexOf(id)+1
export const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const {sin,cos,hypot,atan2,PI}=Math
export function local(g,n){
 return n.d<=32||g.blackout||g.front!=null||g.id===4&&(g.rescue||[1,3,10].includes(g.target))&&Math.abs(g.z)<90
}
export function measure(g){
 const p=g.points[g.target]
 const ring={x:g.x,z:g.z,h:p.y,r:hypot(g.x-p.x,g.z-p.z),t:g.time}
 if(g.rings.length&&hypot(g.rings.at(-1).x-g.x,g.rings.at(-1).z-g.z)<9)g.rings.pop()
 g.rings.push(ring)
 if(g.rings.length>3)g.rings.shift()
 g.bait={x:g.x,y:g.y,z:g.z,t:g.time}
}
export function listen(g,n){
 // Hydrophone pair. The shadow of the hull makes fore/aft discrimination approximate.
 if(g.noise>45)return null
 return Math.round((g.yaw+n.delta)/(PI/3))*PI/3
}
export function watch(g,n,boost,dt,emit,harm){
 const p=g.points[g.target]
 const signal=boost?94:g.thrust?g.hush?13:43:4
 g.noise=Math.round(Math.max(signal,100*(g.echo-8)/4))
 if(!g.thrust)g.silent=(g.silent||0)+dt
 else g.silent=0
 if((g.silent>.35||g.hush)&&g.time>(g.nextEar||0)){
  g.nextEar=g.time+3.4;emit('ear')
 }
 if(g.id===6&&decoy(g,n,dt,boost,emit,harm))return
 const m=g.hunter
 if(!m||!g.id&&!g.rescue&&!g.points[0].done||g.blackout||g.front!=null)return
 let dx=g.x-m.x,dz=g.z-m.z,dy=g.y-m.y,d=hypot(dx,dz,dy)
 const angle=atan2(-dx,dz)-g.yaw
 const beam=g.light&&cos(angle)>.86&&Math.abs(atan2(-dy,hypot(dx,dz))-g.pitch)<.53
 const last=m.mode
 m.cool=Math.max(0,m.cool-dt)
 const bait=g.bait&&g.time-g.bait.t<11
 if(d>108&&g.thrust&&g.time>m.rejoin){
  // A new contact outside the visible water column, on the flank of the boat.
  let a=g.yaw+1.08*m.side
  m.side*=-1;m.x=g.x+sin(a)*62;m.z=g.z-cos(a)*62;m.y=g.y+1;m.rejoin=g.time+(g.storm?76:113)
  m.mode='drift';return
 }
 if(m.cool>0)m.mode='flee'
 else if(beam&&d<17&&g.cell>=9){
  m.mode='flee';m.cool=19;g.cell-=8;g.repels++;emit('repel')
 }else if(d<3.9){
  harm(15);g.air-=4;m.cool=19;m.mode='flee';g.strikes++
 }else if(bait&&!g.light&&!boost&&hypot(g.x-g.bait.x,g.z-g.bait.z)>4)m.mode='lure'
 else if(d<g.noise*.56+(g.light?36:0)||bait||g.light&&beam)m.mode='hunt'
 else m.mode='drift'
 if(last!=='hunt'&&m.mode==='hunt'&&d<52)emit('stalk')
 if(m.mode==='lure'){dx=g.bait.x-m.x;dz=g.bait.z-m.z;dy=g.bait.y-m.y}
 const heading=m.mode==='drift'?m.angle+.22*dt:atan2(dx,dz)+(m.mode==='flee'?PI:0)
 m.angle+=clamp(atan2(sin(heading-m.angle),cos(heading-m.angle)),-dt*2.4,dt*2.4)
 const v=m.mode==='drift'?.85:m.mode==='flee'?3.9:m.mode==='lure'?Math.min(hypot(dx,dz),4.5):g.storm?3.95:3.23
 m.x+=sin(m.angle)*dt*v;m.z+=cos(m.angle)*dt*v
 m.y=Math.max(g.floor(m.x,m.z)+2.3,m.y+dt*clamp(dy*.8,-2.2,2.2))
}
export function init(g){
 g.rings=[];g.noise=4;g.repels=g.strikes=0;g.hush=false
 if([0,4,8,9].includes(g.id)){
  g.hunter={x:g.x-44,y:g.y+2,z:g.z-38,angle:1,mode:'drift',cool:0,rejoin:0,side:1}
 }
}
// Alarmed pods initially accelerate away, but remain inside the ice lead.
// Subsequent passes require following abeam, then holding a tighter distance.
export function swim(g,p,dt){
 if(p.kind!=='follow')return
 const v=g.pod??={dx:0,dz:0,fear:0}
 const x=p.x-g.x,z=p.z-g.z,r=hypot(x,z)||.1
 if(r<36&&(g.light||g.noise>47)||r<9)v.fear=Math.min(1,v.fear+dt*1.4)
 else v.fear=Math.max(0,v.fear-dt*.28)
 for(let [key,a] of [['dx',x],['dz',z]])v[key]=clamp(v[key]+dt*(v.fear*4.8*a/r-.047*v[key]),-27,27)
}
// The subject of the photograph is the responding animal, not a separate hazard.
export function shutter(g,p,dt,harm){
 if(p.kind!=='photo')return
 let a=g.eye??={offsetX:0,offsetZ:0,lit:0,mode:'wait',cool:0}
 let dx=g.x-p.x,dz=g.z-p.z,r=hypot(dx,dz)||.01
 const lit=p.index===0?g.light:!g.light
 a.cool=Math.max(0,a.cool-dt)
 if(r<38&&lit&&a.cool===0)a.lit=Math.min(6,a.lit+dt)
 else a.lit=Math.max(0,a.lit-dt*1.8)
 if(r<4&&a.mode==='rush'){harm(21);a.cool=8;a.lit=0}
 a.mode=a.cool>0?'scatter':a.lit>4.8?'rush':a.lit>1?'expose':'wait'
 const v=a.mode==='scatter'?-3.6:a.mode==='rush'?5.4:a.mode==='expose'?1.6:r<25&&!lit?-1.7:0
 a.offsetX=clamp(a.offsetX+dt*(v*dx/r-a.offsetX*.045),-22,22)
 a.offsetZ=clamp(a.offsetZ+dt*(v*dz/r-a.offsetZ*.045),-22,22)
}

// The animal photographed in The Watch follows the sub to the listening buoy.
// A ping within 12 m is recorded by its repeater and loops there for 30 s.
export function decoy(g,n,dt,boost,emit,harm){
 const p=g.points[0]
 if(g.rescue||![1,9].includes(g.target)){
  if(g.hunter)g.hunter=null
  return true
 }
 const m=g.hunter??={x:p.x,y:p.y,z:p.z,angle:0,mode:'drift',cool:7,rejoin:0,side:-1}
 if(g.target===1)return false
 const b=g.bait
 if(b?.taken){
  // Coil around the signal once, then jet out of the light cone.
  const age=g.time-b.caughtAt,t=Math.min(5.1,age)
  const a=b.phase+.88*t,v=clamp((age-5.1)*.8,0,1)
  const radius=2.8+.65*cos(1.22*t),run=Math.max(0,age-5.1)*5.2*v
  const x=b.x+sin(a)*radius+cos(a)*run
  const z=b.z+cos(a)*radius-sin(a)*run
  const y=Math.max(g.floor(x,z)+2,b.y+1.3*sin(.97*t)+.42*run)
  m.mode='lure'
  const heading=atan2(x-m.x,z-m.z)
  m.angle+=clamp(atan2(sin(heading-m.angle),cos(heading-m.angle)),-dt*2.8,dt*2.8)
  m.x+=clamp((x-m.x)*3,-6,6)*dt;m.z+=clamp((z-m.z)*3,-6,6)*dt
  m.y+=clamp((y-m.y)*2,-3,3)*dt
  return true
 }
 const recording=b?.loop&&g.time-b.t<30
 if(!recording&&n.d>=30)return false
 const dx=g.x-m.x,dz=g.z-m.z,dy=g.y-m.y
 if(Math.hypot(dx,dz)>(recording?80:48)){
  // Keep a distant animal trailing upstream. It has to swim into acoustic range.
  const a=Math.atan2(dx,dz)
  m.x=g.x-45*sin(a);m.z=g.z-45*cos(a);m.y=g.y+.6
 }
 if(!recording)return false
 const off=Math.hypot(g.x-b.x,g.z-b.z,g.y-b.y)
 const luring=!g.light&&!boost&&off>=7
 const q=luring?b:g
 const x=q.x-m.x,z=q.z-m.z,y=q.y-m.y
 const d=hypot(x,z,y)
 m.mode=luring?'lure':'hunt'
 m.angle+=clamp(atan2(sin(atan2(x,z)-m.angle),cos(atan2(x,z)-m.angle)),-dt*2.5,dt*2.5)
 const speed=Math.min(d,4.3)
 m.x+=sin(m.angle)*speed*dt;m.z+=cos(m.angle)*speed*dt
 m.y+=clamp(y,-2,2)*dt
 if(d<4.5&&luring&&!b.taken){b.taken=true;b.caughtAt=g.time;b.phase=atan2(m.x-b.x,m.z-b.z);emit('took')}
 if(!luring&&d<3&&m.cool<=0&&!b.taken){m.cool=9;g.strikes++;harm(12);g.air-=2}
 m.cool=Math.max(0,m.cool-dt)
 return true
}
