import {incursion} from './traffic.mjs'
import {departures,fly,waveOff,late} from './corridor.mjs'
import {rewind,init,lock,special,advance,before} from './duty.mjs'
// Flight deck simulation. Times in seconds. Only issue() accepts player orders.
export const dt=.05, stations=['E','F','A','H','R','C','D','M']
export const base={E:[-73,23],F:[-38,23],A:[22,23],H:[-51,-24],R:[-9,-6],C:[45,-14],D:[55,12],M:[-10,23]}
export const need=p=>p.hurt?'M':p.home?'E':!p.f?'F':!p.a?'A':'C'
export const name=i=>String(101+i)
export function schedule(l,w,m,seed){
 let n=11+2*w+(l>0?2:0)+(m===1?2:0), events=[],time=0
 for(let i=0;i<n;i++){
  let j=(i*17+w*7+l*11+seed)%23
  let air=i>0&&((i+w+l+seed)%5<2||i===n-1)
  if(m===1)air=i%4!==0
  if(m===2)air=!air
  if(!l&&!w&&!m)air=[1,4,6,9,10].includes(i)
  let home=air&&(m===1||j%3!==1||(!l&&!w))
  let f=!air&&j%4===0&&!!(l||w||i),a=j%3===2||(!l&&!w&&i<2)
  events.push({i,at:time,air,home,f,a,type:j%3,budget:air? (50-w*5-l*.55+j%5*2): (100-w*6-l+ j%4*4)})
  time+=(!l&&!w&&i<2?24: i%4===2?9: i===n-2?6: 21+j%6)-(m===2?2:0)
 }
 return events
}
export function start(l=0,w=0,m=0,seed=0,perk=0){
 const plan=schedule(l,w,m,seed)
 const s={relief:departures(l,w),contract:0,calls:0,offer:0,call:39,next:80,l,w,m,seed,perk,t:0,plan,total:plan.length,planes:[],fx:[],done:0,miss:0,score:0,chain:0,peak:0,perfect:0,spare:2+(perk===1?1:0),orders:0,end:'',crisis:0,layout:structuredClone(base),stats:{},reason:'',tip:0}
 init(s);spawn(s);return s
}
function spawn(s){
 while(s.plan.length&&s.plan[0].at<=s.t){
  let p=s.plan.shift()
  Object.assign(p,{at:s.t,loc:p.air?'air':'bay',due:s.t+p.budget,job:null,queue:'',bad:false})
  s.planes.push(p);event(s,p.air?'radio':'lift',p)
 }
}
export const by=(s,i)=>s.planes.find(p=>p.i===i)
export const at=(s,k,p)=>s.planes.find(q=>q!==p&&(q.loc===k||q.job?.to===k))
export const idle=p=>!p.job
export function event(s,msg,p,k=''){
 s.fx.push({msg,i:p?.i,k,t:s.t,loc:p?.loc})
 if(s.fx.length>24)s.fx.shift()
 s.stats[msg]=(s.stats[msg]||0)+1
}
function finish(s,p,miss=''){
 if(miss){
  event(s,miss,p);s.miss++;s.reason=miss;s.chain=0
  for(const q of s.planes)if(q.loc==='air')q.due-=4
  s.crisis=s.t+6
 }else{
  if(p.extra){
   s.spare++;s.score+=p.payout;event(s,'bonus',p,String(p.payout))
  }
  s.done++;s.chain++;s.peak=Math.max(s.chain,s.peak)
  s.score+=100+Math.min(s.chain,6)*20+Math.max(0,Math.floor(p.due-s.t))
  if(s.chain%6===0)s.spare++
  event(s,p.home?'safe':'away',p)
 }
 s.planes.splice(s.planes.indexOf(p),1)
 if(s.miss>=(s.m===2?1:3))s.end='lost'
 if(!s.end&&s.miss+s.done===s.total)s.end='won'
}
export function good(s,p){return ((s.t+p.i*.83)%4)<(s.perk===2?1.85:1.18)}
export function target(p){
 let k=p.job?.to||p.loc
 if(p.loc==='air'&&!p.job)return 'R'
 if(p.loc==='bay'&&!p.job)return 'E'
 if(p.job?.kind==='land')return need(p)
 if(k==='C'||k==='D')return 'go'
 return need(p)
}
export function track(s,from,to){
 if(from==='air')return [-112,1]
 if(from==='bay')return s.layout.E
 let a=s.layout[from],b=s.layout[to]
 return [Math.min(a[0],b[0])-9,Math.max(a[0],b[0])+9]
}
export function crossing(s,p,to){
 if(p.loc==='bay'||!s.layout[to])return
 const [x,y]=track(s,p.loc,to)
 let hold
 for(const q of s.planes)if(q!==p&&q.job?.path){
  const [a,b]=q.job.path
  if(x<b&&y>a&&(!hold||hold.job.left<q.job.left))hold=q
 }
 return hold
}
export function conflict(s,p,to){
 if(s.relief?.length&&s.layout[to]){
  const d=duration(s,p.loc,to),kind=p.loc==='air'?'land':p.loc==='bay'?'raise':'taxi'
  if(late(s,p,{kind,to,left:d,dur:d}))return 'passSoon'
 }
 if(s.clearAt>s.t&&s.layout[p.loc]&&incursion(s,{...p,job:{kind:'taxi',to,left:duration(s,p.loc,to),dur:duration(s,p.loc,to)}},0,s.clearAt-s.t))return 'lifelineBusy'
 if(at(s,to,p))return 'occupied'
 if(p.loc==='bay')return ''
 if(crossing(s,p,to))return 'traffic'
 if((p.loc==='air'||to==='R')&&s.t<s.crisis)return 'debris'
 return ''
}
const rules=lock
export function check(s,p,k){
 if(!p||s.end)return 'invalid'
 if(k==='aid'){
  if(!s.spare)return 'empty'
  if(s.clearAt>s.t&&p.job?.kind==='taxi'&&incursion(s,{...p,job:{...p.job,left:Math.min(1,p.job.left)}},0,s.clearAt-s.t))return 'lifelineBusy'
  return ''
 }
 if(k==='cancel')return ''
 if(p.job)return 'busy'
 let a=p.loc
 if(k==='go')return ['C','D'].includes(a)?rules(s,p,k):'cat'
 if(!stations.includes(k)||k===a)return 'invalid'
 if(a==='air'&&k!=='R'||a==='bay'&&k!=='E')return 'entry'
 if(k==='M'&&!p.hurt)return 'repair'
 if(p.hurt&&k==="E")return "repair"
 if(k==='E'&&!p.home&&a!=='bay')return 'home'
 if((k==='C'||k==='D')&&need(p)!=='C')return 'prep'
 return rules(s,p,k)||conflict(s,p,k)
}
export const duration=(s,a,k)=>a==='air'?6:a==='bay'?4:2+Math.abs(s.layout[a][0]-s.layout[k][0])/(s.perk===3?24:17)
function job(p,kind,to,dur,path=null){p.job={kind,to,left:dur,dur,path}}
const waitable=['winding','noWire','occupied','traffic','lifelineBusy','passSoon','busy','debris','wind','bridge','power','closed','wide','ice','blaze','silent','pair']
export function issue(s,i,k,auto=false){
 if(s.end)return 'end'
 if(k==='rewind'||k==='pump')return rewind(s,k==='pump',event)
 if(k==='waveOff')return waveOff(s,event)
 if(k==='accept'||k==='refuse'){
  if(!s.offer)return 'invalid'
  s.offer=0;s.call=s.t+63
  if(k==='accept'){
   let c=s.contract
   for(let j=0;j<(c===2?2:1);j++){
    s.total++;s.plan.unshift({i:s.next++,at:s.t,air:c!==1,home:c!==1,a:c!==1,f:c===1,type:c===1?1:2,budget:c===0?29:c===1?45:29+j*12,extra:true,payout:[320,480,350][c]})
   }
   spawn(s)
  }
  event(s,k);s.orders++;return ''
 }
 let p=by(s,i)
 if(k==='special'||k.startsWith('work'))return special(s,p,event,k==='special'?'':k.slice(4))
 let err=check(s,p,k)
 if(err){
  if(!auto&&k!=='aid'&&p&&waitable.includes(err)&&k!==p.loc&&k!==p.job?.to&&k!=='go'){
   p.queue=k;event(s,'queued',p,k);s.orders++
   return 'queued'
  }
  return err
 }
 if(!auto)s.orders++
 if(k==='cancel'){p.queue='';return ''}
 if(k==='aid'){
  s.spare--;p.due+=24;if(p.job)p.job.left=Math.min(p.job.left,1)
  event(s,'aid',p);return ''
 }
 p.queue=''
 if(p.loc==='air'&&k==='R')p.bank=s.wires==null?p.i%2:2-s.wires
 before(s,p,k,event)
 if(k==='go'){
  let hit=good(s,p)
  if(hit){s.score+=90;s.perfect++;if(s.perfect%3===0)s.spare++}
  event(s,hit?'perfect':'launch',p)
  job(p,'launch',p.loc,3.4)
 }else{
  let a=p.loc
  let dur=duration(s,a,k)
  job(p,a==='air'?'land':a==='bay'?'raise':'taxi',k,dur,a==='bay'?null:track(s,a,k))
  event(s,p.job.kind,p,k)
 }
 return ''
}
function arrive(s,p){
 const {kind,to}=p.job;p.job=null;p.loc=to
 switch(kind){
  case 'launch':case 'lower':return finish(s,p)
  case 'land':p.air=false;p.due=s.t+(p.home?46:91);event(s,'caught',p);break
  case 'fuel':p.f=true;event(s,'ready',p);break
  case 'arm':p.a=true;event(s,'ready',p);break
  case 'fold':p.wide=false;event(s,'ready',p);break
  case 'fix':p.hurt=false;event(s,'ready',p);break
  default:
   if(to==='F'&&!p.f&&!p.home)job(p,'fuel',to,8)
   if(to==='A'&&!p.a&&!p.home)job(p,'arm',to,7)
   if(to==='M'&&p.hurt)job(p,'fix',to,11)
   if(to==='E'&&p.home)job(p,'lower',to,5)
   if(!p.job)event(s,'ready',p)
 }
}
export function tick(s){
 if(s.end)return
 s.t=Math.round((s.t+dt)*20)/20
 spawn(s)
 fly(s,event)
 if(s.end)return
 advance(s,event)
 if(!s.offer&&s.t>=s.call&&s.planes.length<5&&s.plan.length){s.contract=(s.calls++ +s.w+s.l)%3;s.offer=s.t+14;event(s,'call')}
 if(s.offer&&s.offer<s.t){s.offer=0;s.call=s.t+61}
 for(let i=s.planes.length-1;i>=0&&!s.end;i--){
  let p=s.planes[i],j=p.job
  if(j){
   j.left-=dt
   if(j.left<1e-6){arrive(s,p);continue}
  }
  if(p.due<s.t&&!(j&&['launch','land','lower'].includes(j.kind))){
   finish(s,p,p.loc==='air'?'dry':'late');continue
  }
  if(!j&&p.queue){
   let err=issue(s,p.i,p.queue,true)
   if(err&&!waitable.includes(err)){event(s,'reject',p,err);p.queue=''}
  }
 }
}

// First shared station, based solely on visible assignments and the next arrivals.
export function contention(s){
 const cargo=s.contract===1,keys=cargo?['E','A']:['R','E']
 for(const k of keys){
  const q=at(s,k)||s.planes.find(p=>p.queue===k||(!p.job&&target(p)===k))
  if(q)return {k,i:q.i,at:0}
 }
 const q=s.plan.find(p=>p.at<=s.t+20&&(keys.includes(p.air?'R':'E')))
 if(q)return {k:q.air?'R':'E',i:q.i,at:q.at-s.t}
 return null
}
