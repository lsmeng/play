import {opening,flakes} from './opening-m26.mjs'
import {sight} from './sight-m26.mjs'
export const routes=[
 ['霞冠','CORONA',4160,1440,.35,12,112,0],
 ['杉影谷','FIR VALE',3070,1620,.31,24,104,1],
 ['玄岩岭','BASALT',4650,1810,.42,31,117,2],
 ['双刃峰','TWIN FANG',5220,1950,.46,24,84,3],
 ['风弧','WIND BOW',3800,2270,.34,44,143,4],
 ['白渊','THE ABYSS',6010,2490,.52,31,94,5],
 ['冰阶','ICE STEPS',3920,2270,.36,24,133,6],
 ['雁渡','WILD PASS',4390,2450,.38,32,148,7],
 ['石针阵','PINNACLES',4960,2510,.41,25,102,8],
 ['霜河','FROST RIVER',3270,2410,.29,35,120,9],
 ['雷隘','THUNDER CUT',5600,2640,.47,30,109,10],
 ['极光垭','POLAR COL',6290,2850,.5,38,139,11]]
export const dt=1/120,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lerp=(a,b,f)=>a+(b-a)*f
export function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296}
const {sin,cos,abs,exp}=Math
export function mountain(i,leg=-1,fly=false){
 const [cn,en,alt,length,s,a,l]=routes[i],seed=i+500+(leg+1)*1009,rand=random(seed)
 const sector=leg%6,stage=Math.floor(leg/6),tour=leg>=0
 const len=tour?(i===0&&leg<6?1450+leg*152:2250+Math.floor(rand()*640)):length
 const phase=tour?rand()*6.28:0,side=tour&&rand()<.5?-1:1,curve=tour?.89+rand()*.3:1
 const bends=[0,0,0,0,0,0,9,-10,5,8,4,10][i],grade=Math.min(i,5)
 const threshold=[.48,.52,.55,.47,.35,.51,.2,.27,.31,.45,.63,.64][i]
 const zone=len*threshold
 const center=d=>side*(a*(sin(d/l*curve)+.38*sin(d*.019+i+phase)*sin(d/143))+
  bends*sin(d/(i===9?54:72)+phase)*sin(d/104)+(tour?5.5*sin(phase+d*.017)*sin(d*.011):0))
 function ground(x,d){
  const q=x-center(d),r=abs(q),edge=Math.max(0,r-26)
  const b=d*(.033+grade*.0015)+phase
  const relief=i===6?1.15*sin(d*.079):i===7?.05*q*sin(.024*d):i===8?Math.max(0,r-16)*.45:i===9?.013*Math.min(q*q,710):i===10?.58*edge:i===11?1.91*cos(d*.029)+edge*-.38:0
  return relief-s*d+2.15*sin(b)+1.28*sin(d*.061+i)+.85*sin(x*.073+d*.021)+.41*cos(x*.13-d*.091)
   +.155*sin(x*.32+d*.211)*cos(.14*d)+(.36+.05*grade)*sin(.039*d+.1*x)*Math.min(5,r*.058)
   +edge*(i===1||i===3?.29:-.22)+edge*(.23*sin(x*.06+d*.018)+.17*sin(.053*d-.016*x+i))
 }
 let gates=[],obs=[]
 for(let k=0,d=112;d<len-48;k++,d+=(i===3&&d>zone?78:i===8?86:105-grade*3)+(tour?Math.floor(17*rand())-4:0)){
  let offset=(6+grade*.33)*(tour?.6+rand()*.4:1),narrow=(i===8||i===3)&&d>zone
  gates.push({d,x:center(d)+(k%2?1:-1)*offset,w:narrow?7.7:10.8-grade*.34})
 }
 gates.push({d:len,x:center(len),w:17})
 for(let d=67;d<len-30;d+=14+rand()*24){
  const x=center(d)+(rand()<.5?-1:1)*(15+rand()*24),r=1.25+rand()*2.7
  if(gates.every(g=>Math.abs(d-g.d)>14||abs(x-g.x)>g.w+r+1))obs.push({d,x,r,tree:(i===1||i===4||i===7||i===9)&&rand()<.82,spire:i===8||i===10})
 }
 // Lone sentinels on the inside of wide bends. The center line stays open.
 let sentinel=[850,0,282,404,0,176][i]
 if(sentinel&&(!tour||abs(center(sentinel))>16)){
  let side=Math.sign(center(sentinel)),tree=i===0||i===3
  obs.push({d:sentinel,x:0,r:tree?4.28:5.1,tree,spire:!tree})
  for(let j=0;j<5;j++)obs.push({d:sentinel-11+j*6,x:-side*(4+rand()*5),r:1+rand()*2.3,tree})
 }
 if(i===8||i===10)for(let d=145;d<len;d+=i===8?75:115){
  for(let dir of [-1,1])obs.push({x:center(d)+dir*(24+rand()*8),d,r:4+rand()*3,spire:true})
 }
 let m={i,cn,en,s,alt,len,center,ground,base:ground,gates,obs,leg,stage,sector,zone,seed}
 if(i===0&&!tour&&!fly)Object.assign(m,opening(center,ground,len),{open:true})
 if(!tour)sight(m,fly)   // 杉影谷、玄岩岭开头的看点。只在单场,m.base 的地形不动
 m.flakes=tour?[]:flakes(m,fly)
 return m
}
export function start(m,fly,race){
 return {m,fly,race,station:0,samples:0,airtime:0,care:0,high:0,correct:0,d:0,x:0,t:0,h:fly?14:0,v:fly?31:12,vx:0,vy:-m.s*25,lean:0,rot:0,spin:0,land:0,score:0,low:0,best:0,passed:0,gate:0,pen:0,gap:49,phase:'run',event:'',flash:0,trace:[],peak:0,air:0,boost:0,flips:0,skim:0,chain:0,streak:0,carve:0,near:0,jumps:0,bumps:0,falls:0,down:0,safe:0,shake:0,slip:null,obs:0,pick:0,got:0,grace:0,leap:0,seen:0,missed:[],goal:Math.ceil(m.len/(fly?47:35))}
}
export function sample(p){return [p.x,p.d,p.h,p.lean,p.rot,p.vx,p.v]}
export function shadow(trace,t){
 let f=t*12,j=Math.floor(f),a=trace[j],b=trace[j+1]
 return b?a.map((v,i)=>lerp(v,b[i],f-j)):null
}
const SAFE=20
const wide=o=>o.R||o.r*(o.tree?.51:.94),tall=o=>o.r*(o.tree?3:o.spire?2.3:.94)
// 第一条道和每座山的头两趟(p.grace 2):头 20 秒只弹开,之后第一次摔倒能爬起来,第二次才结束。
// 第三趟(p.grace 1):不弹开,能摔一次。p.grace 0 是原来的规矩
function hurt(p,why,dir=0,gap=0){
 if(!(p.m.open||p.grace)||p.expert)return end(p,why)
 if(p.safe>0)return
 let early=p.t<SAFE&&(p.m.open||p.grace>1)
 if(!early&&p.falls)return end(p,why)
 p.chain=0;p.boost=0;p.h=p.rot=p.spin=p.air=0;p.vy=0;p.shake=1;p.leap=0
 if(p.fly){p.h=Math.max(p.h,7);p.vy=8-p.m.s*p.v;p.low=0}   // 翼装弹回空中,不落地
 if(dir)p.slip={dir,t:(gap+.7)/13}
 if(p.race){p.pen+=early?2:3;p.gap=Math.max(p.gap,early?26:34)}
 if(early){p.safe=1.5;p.v=Math.min(p.v,p.fly?26:15);p.bumps++;ping(p,'bump')}
 else{p.falls++;p.down=p.fly?0:1.15;p.safe=2.6;p.v=p.fly?22:8;ping(p,'tumble')}
}
function ping(p,id){p.flash=1.22;p.event=id}
function end(p,why){p.phase=why;p.total=p.t+p.pen}
export function step(p,k){
 if(p.phase!=='run')return
 const {m,fly}=p,g=m.ground
 if(p.t*12+1e-6>=p.trace.length)p.trace.push(sample(p).map(x=>Math.round(x*1000)/1000))
 p.t+=dt;p.flash-=dt;p.boost-=dt;p.land=Math.max(0,p.land-dt*2.8)
 let turn=k.turn||(+!!k.right)-(+!!k.left),push=+!!k.up,brake=p.brk=+!!k.down,open=m.open,soft=open||p.grace>0
 if(p.leap){if(p.h>0&&p.d<p.leap+6)push=brake=0;else p.leap=0}   // 飞越途中刹不住,免得掉在火车上
 if(soft){
  p.safe-=dt;p.shake=Math.max(0,p.shake-dt*2.2)
  if(p.down>0){p.down-=dt;turn=push=0}
 }
 const floor=g(p.x,p.d),slope=(floor-g(p.x,p.d+1))
 p.lean=lerp(p.lean,turn,dt*(fly?5.6:7))
 let j=m.i,active=p.d>m.zone&&(m.leg>=0||j>=6)
 let wind=active?(j===4?4.6*sin(p.d*.014):j===7?5.3*sin(p.d*.027):j===11?4.2*sin(p.d*.019):0):0
 let target=(fly?46:30)+m.s*11+(fly?16:10)*push-(fly?12:23)*brake-5*abs(p.lean)+(p.boost>0?6:0)
 if(open){target+=Math.min(p.chain,10)*.7-6-3*push;if(p.down>0)target=7}
 if(active){
  if(j===1&&abs(p.x-m.center(p.d))>10)target-=4
  if(j===2&&abs(p.lean)>.6)target-=4.5
  if(j===5&&p.h<4)target+=4
  if(j===6)target+=5*sin(.079*p.d)
  if(j===9)target+=4
  if(j===11&&p.chain>=3)target+=5
 }
 p.v+=dt*((target-p.v)*(brake?2.4:fly?.69:.54)+(fly?0:(slope-m.s)*10))
 p.v=clamp(p.v,7,78)
 p.vx=lerp(p.vx,wind+p.lean*p.v*(fly?.72:open?.6:.76),dt*(active&&j===9?3.8:fly?5.2:p.h>0?2.6:6.8))
 if(p.slip){p.slip.t-=dt;p.vx=p.slip.dir*13;p.v=fly?18:5;if(p.slip.t<=0){p.slip=null;p.v=fly?24:p.down>0?8:15;p.vx*=.3}}
 if(open){
  let q=p.x-m.center(p.d),edge=abs(q)-19
  if(edge>0)p.vx=lerp(p.vx,-Math.sign(q)*7,Math.min(1,dt*edge*7))
 }
 const kicker=m.ramps&&!p.h?m.rampAt(p.x,p.d):0
 if(kicker&&k.jump&&!p.held)p.pop=true
 if(!fly&&!p.h&&!kicker&&!(p.down>0)&&k.jump&&!p.held){p.jumps++;p.vy=9.3-(g(p.x-.02*p.vx,p.d-.02*p.v)-floor)*50;p.h=.001;ping(p,'jump')}
 p.held=k.jump
 p.x+=dt*p.vx;p.d+=dt*p.v
 let next=g(p.x,p.d)
 if(kicker)for(let r of m.ramps)if(p.d>=r.d&&p.d-dt*p.v<r.d&&abs(p.x-r.x)<r.w+.5){
  p.h=.001;p.vy=r.kick+(p.pop?2.6:0)-m.s*p.v;p.pop=false;p.jumps++;ping(p,'air')
  // 大跳:按此刻的速度算好起跳劲,保证到桥上时比车顶高 3 米多
  if(r.over){p.v=Math.max(p.v,30);let T=(r.over.d-r.d)/p.v;p.vy=(r.over.top+3.4-g(p.x,r.d-.001))/T+8.2*T;p.leap=r.over.d}
 }
 if(fly){
  let lift=brake*19-push*12+clamp((7-p.h)*1.45,-6,7)
  if(active&&j===7)lift+=2.7*sin(.027*p.d)
  p.vy=lerp(p.vy,-m.s*p.v+lift,dt*3.3)
  p.h+=floor-next+p.vy*dt
  if(p.h<=.25){if(!soft||p.expert||!(p.safe>0)){p.h=0;hurt(p,'impact');if(p.phase!=='run')return}else{p.h=.3;p.vy=Math.max(p.vy,5-m.s*p.v)}}
  if(p.h<5){p.low+=dt;p.skim+=dt;p.best=Math.max(p.best,p.low);p.score+=dt*(6-p.h)*34}else p.low=0
 }else if(p.h>0){
  p.air+=dt
  if(k.flip&&!p.spin&&p.rot===0)p.spin=1
  if(p.spin)p.rot=Math.min(2*Math.PI,p.rot+dt*(open?spinRate(p):6.05))
  p.vy-=16.4*dt;p.h+=floor-next+p.vy*dt
  if(p.h<=0){
   p.h=0;p.land=1
   if(p.rot>.74&&p.rot<5.48)return hurt(p,'fall')
   p.score+=Math.round(p.air*90)+(p.rot>5?500:0)
   ping(p,p.rot>5?'flip':'land');if(p.rot>5){p.boost=2;p.flips++}
   p.rot=p.spin=p.air=0
  }
 }else if(abs(p.lean)>.37){p.score+=dt*39;p.carve+=dt}
 p.peak=Math.max(p.peak,p.v)
 if(abs(p.x-m.center(p.d))>(p.expert?24:44)){let q=p.x-m.center(p.d);hurt(p,'out',-Math.sign(q),abs(q)-34);if(p.phase!=='run')return}
 if(!(p.safe>0))for(let o of m.obs){
  if(abs(o.d-p.d)<o.r&&p.h<tall(o)&&Math.hypot(p.x-o.x,p.d-o.d)<wide(o)){
   p.hit={x:o.x,d:o.d,t:p.t,dir:Math.sign(p.x-o.x)||1}
   hurt(p,'crash',Math.sign(p.x-o.x)||1,wide(o)-abs(p.x-o.x))
   if(p.phase!=='run')return
   break
  }
 }
 if(open)while(p.obs<m.obs.length&&m.obs[p.obs].d<=p.d){
  let o=m.obs[p.obs++],gap=abs(p.x-o.x)-wide(o),over=gap<0&&p.h>=tall(o)
  if(!(p.safe>0)&&(over||gap>0&&gap<(o.hug?3.6:2)&&p.h<tall(o))){
   p.near++;p.score+=120;p.boost=Math.max(p.boost,.7);ping(p,over?'over':'near')
  }
 }
 while(p.pick<m.flakes.length&&m.flakes[p.pick].d<=p.d){
  let f=m.flakes[p.pick++],r=fly?5.5:2.3
  if(abs(p.x-f.x)<r&&abs(p.h+.9-f.y)<r+.3){p.got++;p.score+=10;(p.taken??=[]).push(p.pick-1)}
 }
 if(fly&&(m.i===1||m.i===4)){
  for(let j=0;j<4;j++){
   let a=cable(m,p.t,j)
   if(abs(a.d-a.z-p.d)<1.56&&abs(a.x-p.x)<2.22&&abs(next+p.h-a.y+3.76)<1.69)return end(p,'crash')
  }
 }
 if(m.outside&&abs(p.x-m.center(p.d))>21){
  for(let o of m.outside[Math.floor(p.d/20)]||[]){
   if(!(p.safe>0)&&p.h<o.height&&Math.hypot(p.x-o.x,p.d-o.d)<o.r){
    p.hit={x:o.x,d:o.d,t:p.t,dir:Math.sign(m.center(p.d)-p.x)||1}
    hurt(p,'crash',Math.sign(m.center(p.d)-p.x),1.5);if(p.phase!=='run')return
   }
  }
 }
 if(m.sight&&p.seen<m.sight.marks.length&&p.d>=m.sight.marks[p.seen]){
  p.seen++
  if(m.sight.kind==='arch')ping(p,'arch');else if(!fly&&m.ground(p.x,p.d)+p.h>m.sight.top)ping(p,'train')
 }
 if(p.race){
  let front=fly?40+Math.min(j,5)*1.15:25+Math.min(j,5)*1.35
  if(active&&(j===10||j===11))front+=fly?4:3
  if(p.expert)front+=3
  p.gap+=dt*(p.v-front-Math.max(0,p.gap-39)*.38)

  if((open||p.grace>1)&&!p.expert&&p.t<SAFE)p.gap=Math.max(p.gap,14)
  if(p.gap<=0)return end(p,'slide')
 }
 if(p.mission){
  if(!fly&&p.h>.25)p.airtime+=dt
  if(fly&&p.h>=12)p.high+=dt
  if(p.v*3.6>=70&&p.v*3.6<=100)p.care+=dt
  let st=m.stations?.[p.station]
  if(st&&p.d>=st.d){
   p.station++
   if(abs(p.x-st.x)<st.w&&(m.stop?p.v*3.6<60&&p.h<.4:p.h<14)){
    p.samples++;p.score+=350;ping(p,'sample')
   }else ping(p,'empty')
  }
 }
 let gate=m.gates[p.gate]
 if(p.d>=gate.d){
  if(gate.fork&&abs(p.x-gate.x)<gate.w)p.correct++
  if(p.race&&(abs(p.x-gate.x)<gate.w||gate.fork&&abs(p.x-(2*m.center(gate.d)-gate.x))<gate.w)&&(!fly||p.h<(active&&j===5?13:19))){p.passed++;p.chain++;p.streak=Math.max(p.streak,p.chain);p.score+=150;ping(p,'hit');p.boost=active&&j===0?1.62:1.15}
  else if(p.race){p.pen+=3;p.chain=0;p.missed.push(p.gate);ping(p,'miss')}
  p.gate++
  if(p.d>=m.len){
   end(p,'win')
   p.medals=[true,p.race?(open?p.passed===m.gates.length:p.pen===0):p.fly?p.skim>=5:p.flips>=3,
    p.race?p.total<=p.goal:p.fly?p.best>=1.4:p.carve>=7]
  }
 }
}
// 离地时间不够转完一圈时转快一点,不让新手因为起手晚就摔
function spinRate(p){
 let v=p.vy+p.m.s*p.v,left=(v+Math.sqrt(Math.max(0,v*v+32.8*p.h)))/16.4
 return clamp((2*Math.PI+.1-p.rot)/Math.max(.05,left-.1),6.05,13)
}
export function cable(m,t,j=0){
 if(m.i!==1&&m.i!==4)return null
 const d=m.i===1?977:1158,cx=m.center(d),base=m.ground(cx,d)+23
 let q=t*.074+j*Math.PI*.5-(m.i===1?1.09:2.46)
 let x=Math.sin(q)*58,z=-Math.tanh(12*Math.cos(q))*3.5
 return {d,cx,base,x:x+cx,z,y:base+.00114*x*x}
}
