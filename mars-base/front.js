// A failed heat trace spreads through open junctions. Keep the active fronts
// on the actual edges so that cutting out a branch removes its fault too.
export const risk=s=>s.pipes.find(e=>e.failAt)
export function advance(s,note){
 if(s.l!==0&&s.mode!==1&&s.mode!==3)return
 if(s.t>=(s.nextFault??48)){
 let lines=s.pipes.filter(e=>!e.closed&&!e.broken&&s.nodes[e.a].live&&!e.reg)
 if(!lines.length)return
 let n=s.surges||0
 let e=lines[(n*3+1)%lines.length]
 s.surges=n+1
 s.nextFault=s.t+(s.stage?78:90)
 e.failAt=s.t+(s.mode==1?14:21)
 e.jumps=Math.min(2,s.stage)
 note(s,'伴热烧毁！关阀阻断，或用电除霜','Trace failed! Shut valve or de-ice','alarm')
 }
 for(let e of s.pipes){
 if(!e.failAt)continue
 if(e.broken){delete e.failAt;continue}
 if(s.t<e.failAt)continue
 delete e.failAt
 if(e.closed){e.temp=8;note(s,'隔离成功，可重新开阀','Isolated. Safe to reopen.','valve');continue}
 e.temp=-6;e.broken=true;s.rev++
 let next=e.jumps&&s.pipes.find(q=>!q.broken&&!q.closed&&!q.reg&&!q.failAt&&[q.a,q.b].some(i=>i==e.b||i==e.a))
 if(next){next.failAt=s.t+12;next.jumps=e.jumps-1}
 note(s,next?'冻裂蔓延！截断下一段':'冰塞撑破接头！',next?'Freeze spreading! Cut the next line':'Ice plug ruptured the line!','break')
 }
}
export function thaw(s,e,note){
 if(!e?.failAt)return false
 if(s.charge<270)return note(s,'除霜要270电，可关阀等冰塞消退','Need 270 charge. Shut and wait instead.','bad')
 s.charge-=270;e.temp=26;delete e.failAt
 return note(s,'电热除霜，管线保住了','De-iced. Line preserved.','valve')
}
