import {linked} from './terrain.mjs'
import {filed,covered} from './works.mjs'
export const cols=7, size=42
export const x=p=>p%7,y=p=>Math.floor(p/7), dist=(a,b)=>Math.abs(x(a)-x(b))+Math.abs(y(a)-y(b))
export const cells=Array.from({length:size},(_,i)=>i)
export const near=cells.map(p=>cells.filter(q=>dist(p,q)==1))
export const rand=seed=>()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
export const pick=(rng,a)=>a[Math.floor(rng()*a.length)]
export const types=[ // health attack reach price
 [166,19,1,3],[105,25,3,3],[132,26,1,4],[123,23,2,3],[95,29,4,4],[115,17,3,4],
 [155,21,1,3],[103,22,3,3],[130,24,1,4],[120,22,2,3],[102,26,4,4],[104,19,3,4],
 [110,0,0,0]]
export function piece(k,p,id,s=1){return {k,p,id,s}}
export function deploy(a,side,scale=1){
 const [h,d,r]=types[a.k], f=scale*[0,1,1.48,2.08][a.s]
 const hp=Math.round(h*f)
 return {...a,side,hp,max:hp,d:Math.round(d*f),r,stun:0,hits:0,kills:0,dealt:0}
}
export function init(cfg,v=3){
 const units=[...cfg.team.map(a=>deploy(a,0)),...cfg.foes.map(a=>deploy(a,1,cfg.scale||1))]
 for(let a of units){
  if(a.leader&&!a.boss)a.hp=a.max=Math.round(a.hp*1.38)
  if(a.boss){a.max=a.hp=Math.round(a.hp*1.55);a.d=Math.round(a.d*1.15)}
  if(!a.side){
   if(cfg.oath&&cfg.c===0){a.max=a.hp=Math.round(a.hp*1.2);a.d=Math.round(a.d*1.2)}
   if(cfg.seal===1&&y(a.p)===3)a.max=a.hp+=20
   if(cfg.seal===2&&a.r>=3)a.d+=3
   if(cfg.perks.includes(0)&&a.k!==12)a.hp=a.max=Math.round(a.hp*(a.r>=3?.9:a.k%6===2?1:1.36))
   if(cfg.perks.includes(1)&&a.r>=3)a.d=Math.round(a.d*1.23)
  }
 }
 return {cfg,v,score:[0,0],t:0,units,events:[],walls:v===1?[]:cfg.walls||[],used:false,end:false}
}
export const alive=b=>b.units.filter(a=>a.hp>0)
function strike(b,a,q,d,type='cut'){
 if(q.hp<=0)return
 const direct=type==='cut'||type==='shot'
 if(q.kit===7&&!direct)return
 if(direct){
  if(a.kit===10&&dist(a.p,q.p)===1)d+=21
  if(alive(b).some(z=>z.side===q.side&&z.kit===0&&dist(q.p,z.p)===1))d-=12
 }
 const [shu,wei,wu,free]=b.cfg.bond
 if(a&&q.elite===1&&type!=='splash')d-=9
 if(a&&!q.side&&q.k===0&&alive(b).filter(z=>z.side&&dist(q.p,z.p)===1).length>=2)d-=8
 if(a&&b.cfg.command?.id===q.id&&b.cfg.command.k===2&&b.t<=4)d*=.6
 if(a&&!q.side&&shu>=2&&alive(b).some(z=>!z.side&&dist(z.p,q.p)===1))d*=shu===2?.82:.7
 if(a&&!a.side&&wei>=2&&q.mark===b.t)d*=wei===2?1.28:1.48
 if(a&&!a.side)q.mark=b.t
 d=Math.max(1,Math.round(d))
 let saved=!q.side&&!b.saved&&b.cfg.perks.includes(5)&&d>=q.hp
 if(saved)b.saved=true
 b.events.push({type,id:a?.id,to:q.id,d,p:q.p,from:a?.p})
 if(a){a.dealt+=Math.min(q.hp,d);if(type!=="splash")a.hits++;if(!saved&&q.hp<=d)a.kills++}
 let dealt=Math.min(q.hp,d)
 q.hp=Math.max(0,q.hp-d)
 if(saved)heal(b,q,50)
 if(!q.side&&q.hp&&q.hp<=q.max*.25&&shu===3&&!b.oathHeal){
  b.oathHeal=true;for(let z of alive(b))if(!z.side)heal(b,z,20)
 }
 if(!q.side&&!q.hp&&free===3)for(let z of alive(b))if(!z.side&&z.k!==12)z.d+=6
 if(!q.hp&&a&&!a.side&&wei===3){
  let z=alive(b).filter(u=>u.side).sort((l,r)=>dist(l.p,q.p)-dist(r.p,q.p))[0]
  if(z)strike(b,null,z,20,'split')
 }
 if(direct&&a.kit!=null){
  if(a.kit===1&&a.hits===1)q.stun=Math.max(q.stun,2)
  const rest=alive(b).filter(z=>z.side===q.side&&z!==q)
  if(a.kit===2)for(let z of rest)if(dist(z.p,q.p)===1)strike(b,null,z,15,'machine')
  if(a.kit===3){
   const next=rest.filter(z=>x(z.p)===x(q.p)).sort((l,r)=>dist(r.p,a.p)-dist(l.p,a.p))[0]
   if(next)strike(b,null,next,31,'machine')
  }
  if(a.kit===4)for(let z of rest)if(y(z.p)===y(q.p))strike(b,null,z,19,'machine')
 }
 if(a&&!a.side&&a.k===3&&!q.hp)heal(b,a,32)
 if(b.cfg.c===4&&!filed(b.cfg,q.p)&&(type==='shot'||type==='cut')){
  for(let z of alive(b))if(z.side===q.side&&!filed(b.cfg,z.p)&&y(z.p)===y(q.p)&&dist(z.p,q.p)===1)strike(b,null,z,d*.35,'chain')
 }
 if(a&&!a.side&&type!=='splash'){
  if(free>=2)heal(b,a,Math.round(dealt*(free===2?.22:.36)))
  if(wu>=2)for(const z of alive(b))if(z.side&&dist(z.p,q.p)===1)strike(b,a,z,d*(wu===2?.2:.35),'splash')
 }
}
export function route(b,a,goal,r){
 const seen=new Set([...b.walls,...alive(b).map(q=>q.p)])
 let queue=[[a.p,[]]],best=[],min=dist(a.p,goal)
 for(let i=0;i<queue.length;i++){
  let [p,path]=queue[i],m=dist(p,goal)
  if(m<=r&&(r!==1||linked(b.cfg,p,goal)))return path
  if(m<min){min=m;best=path}
  for(const n of near[p])if(!seen.has(n)&&linked(b.cfg,p,n)){
   seen.add(n);queue.push([n,[...path,n]])
  }
 }
 return best
}
export function inOrder(cfg,p,q){
 return cfg.order===0&&cfg.bond[2]===3?Math.abs(x(p)-x(q))<=1&&Math.abs(y(p)-y(q))<=1:dist(p,q)<=1
}
export function reachAt(b,a){
 let r=a.r+(a.kit===8&&!a.moved?2:0)
 if(!a.side&&r>=3&&b.t<2&&b.cfg.perks.includes(2))r++
 return b.cfg.c===6&&b.t<4&&!covered(b.cfg,a.p)?Math.min(b.cfg.oath?1:2,r):r
}
export function valid(b,o){
 if(b.cfg.order===-1||!o||b.used||b.end||!cells.includes(o.p)||b.walls.includes(o.p)||o.k!==b.cfg.order||b.t<(b.cfg.perks.includes(2)?0:2))return false
 if(o.k===3){
  let a=alive(b).find(u=>!u.side&&u.id===o.id&&u.k!==12)
  return !!a&&dist(a.p,o.p)<=3&&!alive(b).some(z=>z.p===o.p)&&!([1,10].includes(b.cfg.c)&&b.cfg.flag===o.p)&&!(b.cfg.c===8&&b.cfg.special.includes(o.p))
 }
 return alive(b).some(a=>inOrder(b.cfg,a.p,o.p)&&(o.k===2?!a.side&&(a.hp<a.max||a.stun&&b.cfg.perks.includes(7)):a.side))
}
export const volley=cfg=>Math.round((52+(cfg.perks.includes(4)?30:0))*(cfg.artillery||1))
function order(b,o){
 if(o.k===3)Object.assign(alive(b).find(a=>a.id===o.id),{p:o.p,moved:true})
 b.used=true
 b.events.push({type:'order',p:o.p,k:o.k})
 for(let q of alive(b))if(inOrder(b.cfg,q.p,o.p)){
  if(o.k===0&&q.side){
   strike(b,null,q,volley(b.cfg),'fire')
   if(b.cfg.perks.includes(4))q.stun=Math.max(q.stun,1)
  }
  if(o.k===1&&q.side)q.stun=q.boss?1:2
  if(o.k===2&&!q.side){heal(b,q,b.cfg.perks.includes(7)?122:61);if(b.cfg.perks.includes(7))q.stun=0}
 }
}
function heal(b,q,n){
 let d=Math.min(q.max-q.hp,n)
 if(d>0){q.hp+=d;b.events.push({type:'heal',p:q.p,to:q.id,d})}
}
export function hazard(b){
 const {c,w}=b.cfg
 let period=b.cfg.oath&&(c===2||c===11)?2:3,a=Math.floor(b.t/period),dir=w%2?-1:1,col=(w+1+a*dir+77)%7
 if(c===2&&b.cfg.site!=null){
  dir=-dir;col=(x(b.cfg.site)+a*dir+77)%7
 }
 let tide=(b.cfg.oath?3:5)-Math.floor((b.t+1)/4)
 let star=a%3
 return {period,col,dir,tide,star,area:cells.filter(p=>c===2?x(p)===col:c===7?y(p)>=tide&&!filed(b.cfg,p):c===11?(star===0?x(p)===col:star===1?Math.abs(x(p)-col)<=1:y(p)===(w+a)%6):false)}
}
function advance(b,a,p,r=0){
 if(b.cfg.oath&&b.cfg.c===11&&b.t<=3)return
 let path=route(b,a,p,r),n=Math.min(a.k%6===2&&a.k!==12?2:1,path.length)
 if(n){
  b.paths?.push({id:a.id,tiles:path.slice(0,n)})
  a.p=path[n-1];a.moved=true;a.run=(a.run||0)+n
  if(b.cfg.c===1&&!a.side&&y(a.p)===2&&a.p!==b.cfg.site)a.stun=1
 }
}
function general(b,a){
 let {c,flag}=b.cfg,all=alive(b),friends=all.filter(z=>z.side),foes=all.filter(z=>!z.side)
 let closest=foes.sort((l,r)=>dist(a.p,l.p)-dist(a.p,r.p))[0]
 const push=z=>{
  if(z&&z.p<35&&!b.walls.includes(z.p+7)&&!all.some(l=>l.p===z.p+7))z.p+=7
 }
 const swap=(z,u)=>{if(z&&u)[z.p,u.p]=[u.p,z.p]}
 if(b.t%4===0){
  if(c===0)for(let z of foes)if(dist(z.p,a.p)===1)strike(b,null,z,32,'sweep')
  if(c===1)push(closest)
  if(c===5)friends.forEach(z=>heal(b,z,22))
  if(c===6)swap(a,friends.sort((l,r)=>dist(a.p,r.p)-dist(a.p,l.p))[0])
  if(c===9&&foes.length)strike(b,null,foes.sort((l,r)=>l.hp-r.hp)[0],41,'burn')
 }
 if(b.t%3===0){
  if(c===3){let cart=foes.find(z=>z.k===12);if(cart)strike(b,null,cart,19,'sweep')}
  if(c===4&&foes.length){
   let count=z=>foes.filter(q=>x(q.p)===x(z.p)).length
   let col=x(foes.sort((l,r)=>count(r)-count(l))[0].p)
   for(let z of foes)if(x(z.p)===col)strike(b,null,z,23,'sweep')
  }
  if(c===7)foes.sort((l,r)=>r.p-l.p).forEach(push)
  if(c===8)b.score[0]=Math.max(0,b.score[0]-1)
  if(c===10)advance(b,a,flag)
  if(c===11){foes.sort((l,r)=>l.hp-r.hp);swap(foes[0],foes.at(-1))}
 }
}
function field(b){
 let {c,special,flag}=b.cfg
 const {area,star,period}=hazard({...b,t:b.t-1}),all=alive(b)
 if(b.t%period===0){
  if(c===2||c===11)for(let a of all)if(area.includes(a.p)){
   if(c===2&&a.boss)continue
   if(c===11&&star===1)heal(b,a,36)
   else if(c===11&&filed(b.cfg,a.p))heal(b,a,40)
   else if(c===11&&star===2)a.stun=2
   else strike(b,null,a,38,'burn')
  }
  if(c===5){
   let held=[0,1].map(side=>all.some(a=>a.side===side&&special.includes(a.p)))
   for(let a of all)held[a.side]?heal(b,a,18):strike(b,null,a,b.cfg.oath?33:20,'thirst')
  }
 }
 if(c===3&&!b.repaired){
  let cart=all.find(z=>z.k===12)
  if(cart&&cart.hp<cart.max&&covered(b.cfg,cart.p)){heal(b,cart,55);b.repaired=true}
 }
 if(c===10&&b.cfg.site!=null&&b.t%3===0){
  const foe=all.filter(z=>z.side&&filed(b.cfg,z.p)).sort((l,r)=>r.p-l.p)[0]
  if(foe)strike(b,null,foe,46,'bolt')
 }
 if(c===7)for(let a of all)if(area.includes(a.p))strike(b,null,a,12,'flood')
 if(c===8)for(let a of all)if(special.includes(a.p))b.score[a.side]+=a.p===b.cfg.site?2:1
 if(c===9||b.units.some(z=>z.kit===9&&!z.hp&&!z.blast)){
  let body
  while((body=b.units.find(a=>!a.hp&&!a.blast))){
   body.blast=true
   if(body.kit===9)for(let z of alive(b))if(z.side!==body.side&&Math.abs(x(z.p)-x(body.p))<=1&&Math.abs(y(z.p)-y(body.p))<=1)strike(b,null,z,58,'machine')
   if(c===9)for(let z of alive(b))if(!covered(b.cfg,z.p)&&Math.abs(x(z.p)-x(body.p))<=1&&Math.abs(y(z.p)-y(body.p))<=1)strike(b,null,z,b.cfg.oath?59:34,'blast')
  }
 }
 let friends=alive(b).filter(a=>!a.side),enemy=alive(b).filter(a=>a.side)
 let victory=why=>{b.end='win';b.why=why},fail=why=>{b.end='loss';b.why=why}
 if(c===3&&!friends.some(a=>a.k===12))return fail('粮车被毁|Cart lost')
 if(c===10&&enemy.some(a=>a.p===flag))return fail('南门失守|Gate breached')
 if(!friends.length)return fail('我军尽失|Army lost')
 if(b.cfg.oath&&c===10&&b.t%3===0&&b.t<=9){
  let p=cells.slice(0,14).find(p=>!alive(b).some(a=>a.p===p))
  if(p!=null){
   const z=deploy(piece(8,p,-50-b.t),1,b.cfg.scale)
   b.units.push(z);enemy.push(z);b.events.push({type:'rally',p})
  }
 }
 if(!enemy.length&&!(b.cfg.oath&&(c===3||c===10&&b.t<9)))return victory('歼敌|Wipeout')
 if(c===1&&friends.some(a=>a.p===flag))return victory('夺旗|Flag captured')
 if(c===3&&friends.some(a=>a.k===12&&a.p<7))return victory('车至北岸|Cart delivered')
 if(c===6&&!enemy.some(a=>a.leader))return victory('斩首|Commander down')
 if(c===8){
  if(b.score[0]>=(b.cfg.oath?4:6))return victory('占峰|Peak control')
  if(b.score[1]>=(b.cfg.oath?4:6))return fail('敌占山峰|Enemy held peaks')
 }
 if(c===10&&b.t>=12)return victory('守门|Gate held')
 if(b.cfg.oath&&((c===1&&b.t>=8)||(c===6&&b.t>=9)))return fail('逾期|Out of time')
 if(b.t>=24)return fail('超过24拍|Beat limit')
}
export function step(b,o){
 if(b.end)return
 if(b.paths)b.paths=[]
 const cast=valid(b,o);b.events=[];b.t++
 if(cast)order(b,o)
 const actors=alive(b).sort((a,c)=>a.side===c.side?0:b.t%2?a.side-c.side:c.side-a.side)
 for(const a of actors){
  if(a.hp<=0)continue
  if(a.stun>0){a.stun--;continue}
  const {c,w,flag,special}=b.cfg
  if(b.t%3===0&&(a.elite===3||!a.side&&a.k===11))for(let z of alive(b))if(z.side===a.side)heal(b,z,a.side?9:6)
  if(a.kit===5&&b.t%2===0)for(let u of alive(b))if(u.side===a.side&&dist(a.p,u.p)<=1)heal(b,u,21)
  if(a.kit===6&&b.t%3===0){
   let foe=alive(b).filter(u=>u.side!==a.side).sort((l,r)=>dist(a.p,r.p)-dist(a.p,l.p))[0]
   if(foe)strike(b,null,foe,39,'machine')
  }
  if(a.kit===11&&b.t%3===0)heal(b,alive(b).filter(u=>u.side===a.side).sort((l,r)=>l.hp/l.max-r.hp/r.max)[0],60)
  if(a.boss)general(b,a)
  const targets=alive(b).filter(q=>q.side!==a.side)
  if(a.k===12){
   if(b.cfg.oath||b.t%2===0){
    let goals=cells.slice(0,7).sort((l,r)=>dist(l,a.p)-dist(r,a.p))
    let dest=goals.find(p=>!alive(b).some(z=>z.p===p)&&route(b,a,p,0).at(-1)===p)
    if(y(a.p)>0)advance(b,a,dest??x(a.p))
   }
   continue
  }
  if(!targets.length)continue
  if(c===10&&a.side&&a.p===flag)continue
  const cmd=b.cfg.command?.id===a.id?b.cfg.command:null
  let cost=q=>(dist(a.p,q.p)+(a.r===1&&dist(a.p,q.p)===1&&!linked(b.cfg,a.p,q.p)?4:0))*1000+q.hp-(cmd?.k===1?q.r*50000:0)
  let q=targets.sort((l,r)=>cost(l)-cost(r))[0]
  const reach=reachAt({cfg:b.cfg,t:b.t-1},a)
  if(cmd?.k===3&&cmd.p>=0&&b.t<=2&&a.p!==cmd.p){
   advance(b,a,cmd.p);continue
  }
  let hold=c===1&&a.side&&a.p===flag&&b.t<=4||cmd?.k===2&&b.t<=4||cmd?.k===3&&b.t<=2&&cmd.p===a.p
  if(!hold&&cmd?.k!==1&&c===1&&!a.side&&a.k%6===2&&dist(a.p,flag)>0&&!alive(b).some(z=>z.p===flag)&&route(b,a,flag,0).length){advance(b,a,flag);continue}
  if(c===10&&a.side&&(a.k%6===2||dist(a.p,q.p)>reach)&&!alive(b).some(z=>z.p===flag)){
   const prev=a.p
   advance(b,a,flag);if(prev!==a.p)continue
  }
  if(!hold&&cmd?.k!==1&&(c===8||c===5)&&!special.includes(a.p)&&a.r<=2){
   let point=special.filter(p=>!alive(b).some(z=>z.p===p)).sort((l,r)=>dist(a.p,l)-dist(a.p,r))[0]
   if(point!=null&&dist(a.p,point)<=3){advance(b,a,point);continue}
  }
  if(dist(a.p,q.p)<=reach&&(reach!==1||linked(b.cfg,a.p,q.p))){
   let d=a.d
   if(!a.side){
    if(a.k===1&&!a.moved)d+=5
    if(a.k===4&&q.hp===q.max)d+=12
    if(a.k===6&&a.hp*2<a.max)d+=14
    if(a.k===9&&a.hits===0&&dist(a.p,q.p)===2)d+=24/1.3
    if(a.k===10&&!alive(b).some(z=>!z.side&&dist(z.p,a.p)===1))d+=7
    if(a.k%6===2&&a.run>=2&&!a.first&&!b.cfg.perks.includes(1)){
     a.first=true
     if(a.k===2)heal(b,a,26)
     if(a.k===8)q.stun=Math.max(q.stun,1)
    }
   }else if(a.elite===2)d+=9
   if(a.k%6===1&&a.hits%3===2)d*=2
   if(a.k%6===3&&dist(a.p,q.p)===2)d*=1.3
   if(a.k%6===2&&a.run>=2&&(a.side||!b.cfg.perks.includes(1)))d*=1.8
   if(!a.side&&a.r<3&&!a.hits&&b.cfg.perks.includes(6))d+=17
   if(q.k%6===0&&a.r>=3)d*=.65
   strike(b,a,q,d,a.r>=3?'shot':'cut')
   if(!a.side&&a.k===7){
    const extra=alive(b).find(z=>z.side&&dist(z.p,q.p)===1)
    if(extra)strike(b,null,extra,10,'split')
   }
   a.run=0
   if(a.k%6===5){
    let z=alive(b).filter(u=>u.side===a.side).sort((i,j)=>i.hp/i.max-j.hp/j.max)[0]
    if(z)heal(b,z,a.k===5&&!a.side?19:12)
   }
  }else{
   if(!hold)advance(b,a,q.p,reach)
  }
 }
 field(b)
}
export function sim(cfg,o,v=3,film){
 const b=init(cfg,v)
 do{
  if(film)film.push(structuredClone(b))
  step(b,b.t+1===o?.t?o:null)
 }while(!b.end)
 if(film)film.push(structuredClone(b))
 return b
}
