import * as Mail from './post.js'
import {charts,task,commission,tally} from './voyage.js'
// metres, dispatch seconds, crowns
export const stations=[
 ['白浦','Shore',-273,67,1.05,-1],['椿岛','Camellia',-36,9,1.05,1],
 ['鹿湾','Stag',236,78,1.3,1],['风见','Gale',403,-112,6.8,-1],
 ['灯岬','Beacon',99,-194,1.1,-1],['青峦','Ridge',-171,-185,10.3,-1],['盐津','Salt',-421,-112,1.3,-1]
]
// title, opened stations, cash, deadline, passenger, cargo, served stations, port cities, first storm, sky
export const missions=[
 ['晨光首航','First light','012',480,135,64,0,2,0,0,0],
 ['鲜鱼早市','Fish market','0124',520,158,0,85,3,0,0,1],
 ['海滨假期','Summer holiday','01246',630,180,190,0,4,0,0,1],
 ['青峦山线','Mountain rail','0156',750,200,64,96,4,0,116,0],
 ['双向潮流','Rush hour','01234',820,214,230,145,4,0,126,2],
 ['风眼抢运','Storm freight','12345',880,206,65,180,5,0,34,3],
 ['万家灯火','Port lights','012456',795,253,140,170,5,3,94,2],
 ['群岛之环','Island chain','0123456',900,306,300,280,7,5,75,0],
 ['自由海域','Free waters','0123456',6000,0,0,0,0,0,122,1]
]
for(let c of charts)missions.push([c[0],c[1],c[2],630,0,0,0,0,0,c[3],c[4]])
const base=stations.map(n=>n.slice())
export function chart(level){
 stations.forEach((n,i)=>{n[3]=base[i][3]+(charts[level-9]?.[10][i]||0)})
}
export const links=['01','12','23','34','45','56','06','05','15','14','24']
export const dt=.05, phase=s=>s.time%72, tide=s=>.46+.52*Math.sin(s.time*Math.PI/36-.75)+(s.storm>0?.58:0)
export const stage=n=>n.traffic>=128?2:n.traffic>=42?1:0
export const open=(s,a)=>missions[s.level][2].includes(String(a))
export const key=(a,b)=>''+Math.min(a,b)+Math.max(a,b)
export function quote(s,id,high=false){
 let a=+id[0],b=+id[1],A=stations[a],B=stations[b]
 if(!links.includes(id)||!open(s,a)||!open(s,b))return {error:1}
 let len=Math.hypot(A[2]-B[2],A[3]-B[3]),grade=Math.abs(A[4]-B[4])/(len-52)*150
 let price=Math.round(70+len*.44+grade*9+(high?114:0))
 return {id,a,b,len,grade,price,high,error:!high&&grade>4?2:s.cash<price?3:0}
}
export function fresh(level,day=0,hard=false){
 let m=missions[level]
 return {level,v:level>=9?commission(level,day,hard):null,time:0,cash:m[3],pass:0,goods:0,lines:[],nodes:stations.map((_,i)=>({traffic:0,stock:[18+i,12+i]})),next:m[9],storm:0,result:0,notice:[],seq:0,repairs:0,bonus:0,contract:null}
}
export const emit=(s,k,id='',v=0)=>{s.notice.push([k,id,v,++s.seq]);if(s.notice.length>6)s.notice.shift()}
export const byId=(s,id)=>s.lines.find(l=>l.id===id)
export function build(s,id,high=false){
 let q=quote(s,id,high)
 if(q.error||byId(s,id))return false
 s.cash-=q.price
 s.lines.push({...q,signal:false,broken:false,interval:8,trains:[],last:-60})
 emit(s,'build',id,-q.price);return true
}
export function order(s,l,kind){
 if(!l||l.trains.length>=3||s.cash<95)return false
 s.cash-=95
 l.trains.push({kind,to:1,p:0,v:0,wait:1,run:false,load:0,red:false,trips:0})
 emit(s,'order',l.id,-95);return true
}
export const cost={signal:80,high:130,repair:48}
export function improve(s,l,k){
 if(!l||!(k in cost)||(s.cash<cost[k]&&k!=='repair')||(k==='repair'?!l.broken:l[k]))return false
 if(k!=='repair'&&!s.lines.some(q=>q.trains.length)&&s.cash<cost[k]+95)return false
 const charge=cost[k]+(s.cash<cost[k]?12:0);s.cash-=charge
 if(k==='repair'){l.broken=false;s.repairs++}else l[k]=true
 emit(s,k,l.id,-charge);return true
}
export const flooded=(s,l)=>!l.high&&tide(s)>.79
export function goals(s){
 let m=missions[s.level],n=s.nodes
 return [[s.pass,m[5]],[s.goods,m[6]],[n.filter(v=>v.traffic>0).length,m[7]],[n.filter(v=>stage(v)===2).length,m[8]]]
}
export function accept(s,l){
 if(!l||s.contract||!l.trains.length)return false
 let t=l.trains[s.bonus%l.trains.length],kind=t.kind
 s.contract={id:l.id,kind,until:s.time+Math.ceil(l.len/(kind?16:21)*3+14),need:kind?24:33,done:0}
 emit(s,'signed',l.id);return true
}
export function step(s){
 if(s.result)return
 s.time=Math.round((s.time+dt)*20)/20
 if(s.post&&s.post.due<s.time){Mail.stop(s);emit(s,'late')}
 let v=s.v
 if(v?.active&&s.time>v.deadline){
  if(v.fast){v.fast=0;v.deadline+=120;emit(s,'regular')}
  else {s.result=-1;return}
 }
 if(s.contract&&s.contract.until<s.time){emit(s,'miss',s.contract.id);s.contract=null}
 let m=missions[s.level]
 s.nodes.forEach((n,i)=>{
  for(let k=0;k<2;k++)n.stock[k]=Math.min(62+i*3+k*4+stage(n)*8,n.stock[k]+dt*(1+(v?.upgrade[2]||0)*.34)*(.78+.53*stage(n)+(k===i%2?.41:0)))
 })
 if(s.next&&s.time>=s.next){
  s.storm=21;s.next+=91
  let target=s.lines.filter(l=>!l.broken&&!l.high).sort((a,b)=>b.trains.length-a.trains.length)[0]
  if(target){target.broken=true;emit(s,'break',target.id)}
  else emit(s,'gale')
 }
 s.storm=Math.max(0,s.storm-dt)
 for(let l of s.lines){
  for(let t of l.trains){
   let start=s.nodes[t.to?l.a:l.b],end=s.nodes[t.to?l.b:l.a],dir=t.to?1:-1
   if(l.broken){t.v=0;t.red=true;continue}
   let ahead=Infinity,blocked=false
   for(let other of l.trains){
    if(!other.run||other===t)continue
    if(t.to!==other.to||!l.signal)blocked=true
    let gap=(other.p-t.p)*dir*(l.len-68)
    if(gap>0)ahead=Math.min(ahead,gap)
   }
   if(!t.run){
    t.wait-=dt;t.red=false;if(t.hold)continue
    if(t.wait>0)continue
    if(blocked||ahead<50||s.time-l.last<l.interval){t.red=blocked||ahead<50;continue}
    let load=Math.min((t.kind?14:20)+(v?.upgrade[1]||0)*3,Math.floor(start.stock[t.kind]))
    if(load<3)continue
    t.load=load;start.stock[t.kind]-=load
    Mail.load(s,l,t);t.run=true;l.last=s.time
   }
   let uphill=(stations[l.b][4]-stations[l.a][4])*dir>0
   let max=(1+(v?.upgrade[0]||0)*.12)*(t.kind?16:21)*(1-(uphill?l.grade*.048:0))*(flooded(s,l)?.47:1)*(s.storm?.74:1)
   let remain=Math.abs(t.to-t.p)*l.len
   let target=Math.min(max,Math.sqrt(11*remain)+1,Math.max(0,(ahead-34)*.65))
   t.red=ahead<45
   t.v+=Math.max(-6*dt,Math.min(5*dt,target-t.v))
   t.p+=dir*Math.min(t.v*dt,remain,Math.max(0,ahead-34)*l.len/(l.len-68))/l.len
   if(Math.abs(t.p-t.to)<.0001){
    let pay=Math.round(t.load*(t.kind?3.5:2.25)*(1+l.len/550))
    l.earned=(l.earned||0)+pay;s.cash+=pay;s[t.kind?'goods':'pass']+=t.load
    emit(s,t.kind?'c':'p',l.id,pay)
    for(let node of [start,end]){
     let last=stage(node);node.traffic+=t.load
     if(stage(node)>last)emit(s,'town',s.nodes.indexOf(node),stage(node))
    }
    let deal=s.contract
    if(deal&&deal.id===l.id&&deal.kind===t.kind){
     deal.done+=t.load
     if(deal.done>=deal.need){
      s.bonus++;s.contract=null;s.cash+=125;emit(s,'bonus',l.id,125)
     }
    }
    let post=Mail.drop(s,l,t)
    if(post)emit(s,'delivered',l.id,post)
    if(v)tally(s,l,t)
    t.trips++;t.p=t.to;t.to=1-t.to;t.v=0;t.wait=3;t.run=false;t.red=false;t.load=0
   }
  }
 }
 if(m[4]){
  if(goals(s).every(([v,n])=>v>=n))s.result=1
  else if(s.time>=m[4])s.result=-1
 }
}
