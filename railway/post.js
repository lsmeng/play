// Postal bags use existing rolling stock. Dijkstra weights come from the live timetable.
export function path(s,from,to,passengerOnly=false){
 let queue=[[0,from,[]]],seen=new Set()
 while(queue.length){
  queue.sort((a,b)=>a[0]-b[0])
  let [cost,at,stops]=queue.shift()
  if(at===to)return stops
  if(seen.has(at))continue
  seen.add(at)
  for(let l of s.lines){
   if(l.broken||l.a!==at&&l.b!==at)continue
   let next=at===l.a?l.b:l.a
   for(let t of l.trains){
    if(t.hold||passengerOnly&&t.kind)continue
    let trip=l.len/(t.kind?16:21)+3
    let toward=(t.to?l.b:l.a)===at
    let wait=t.run?(Math.abs(t.to-t.p)+(toward?0:1))*trip:(toward?trip:0)+Math.max(0,t.wait)
    queue.push([cost+trip+wait,next,[...stops,{id:l.id,next}]])
   }
  }
 }
 return null
}
export function offers(s){
 let available=new Set(s.lines.filter(q=>q.trains.length).flatMap(q=>[q.a,q.b])),list=[]
 for(let a of available)for(let b of available)if(a<b){
  let route=path(s,a,b)
  if(route&&route.length>1)list.push({from:a,to:b,route})
 }
 if(!list.length)return []
 let {from,to,route}=list[(s.posted||0)%list.length],k=route.length
 if((s.posted||0)%2)[from,to]=[to,from]
 return [{from,to,limit:k*57+26,pay:115*k,urgent:false},{from:to,to:from,limit:k*33+9,pay:235*k,urgent:true}]
}
export function sign(s,i,o=offers(s)[i]){
 if(s.post)return
 if(o)s.post={...o,at:o.from,riding:'',due:s.time+o.limit,hops:0}
}
export function load(s,l,t){
 let m=s.post
 if(!m||m.riding||m.at!==(t.to?l.a:l.b))return
 if(path(s,m.at,m.to)?.[0].id!==l.id)return
 t.bag=true;m.riding=l.id
}
export function drop(s,l,t){
 let m=s.post
 if(!t.bag||!m)return false
 delete t.bag;m.hops++;m.at=t.to?l.b:l.a;m.riding=''
 if(m.at!==m.to)return false
 s.cash+=m.pay;s.posted=(s.posted||0)+1
 s.post=null;return m.pay
}
export function stop(s){
 for(let l of s.lines)for(let t of l.trains)delete t.bag
 s.post=null
}

export function itinerary(s){
 const m=s.post
 if(!m.riding)return path(s,m.at,m.to)
 const l=s.lines.find(q=>q.id===m.riding)
 const next=l.a===m.at?l.b:l.a,tail=path(s,next,m.to)
 return !l.broken&&tail?[{id:l.id,next},...tail]:null
}
