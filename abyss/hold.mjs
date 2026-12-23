// Both branches share the entrance, the player must actually move into one bay.
export const bay=(g)=>g.id===4&&!g.rescue&&g.target===3&&g.points[1].done&&!g.cargo&&!g.points[2].done
export const airPump={x:4.35,y:5.1,z:-3}
export const locker={x:-3,y:1.55,z:0}
export function nearest(g){
 const d=p=>Math.hypot(g.x-p.x,g.y-p.y,g.z-p.z)
 if(d(locker)<4.15&&g.x< -1.2)return 'retrieve'
 if(d(airPump)<4&&g.x>1.2)return 'refill'
 return 'split'
}
export function take(g,side){
 g.cargo=side;g.work=0;g.lock=false
 if(side==='retrieve'){
  g.points[2].done=true;g.score+=2
  g.light=false;g.cell=Math.max(0,g.cell-34);g.lampAt=g.time+18
 }else{
  g.air=Math.min(100,g.air+25);g.cell=100
 }
}
