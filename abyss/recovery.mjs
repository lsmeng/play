// Recon and recovery are independent: the record of a recovery cannot open the campaign ending.
export function recovery(g){
 g.rescue=true
 const route=g.order=[5,2,6,0]
 // Launch beacons on the long incline and hot vent cannot occupy the survey instrument.
 const shift=(i,x,z)=>{
  let p=g.points[i]
  Object.assign(p,{x,z,X:x,Z:z,y:g.floor(x,z)+2,Y:g.floor(x,z)+2})
 }
 if(g.id===4){shift(5,0,68);shift(6,0,-68)}
 if(g.id===8)shift(0,85,298)
 if(g.id===9)shift(0,-45,192)
 g.target=route[0]
 const p=g.points[0]
 Object.assign(p,{kind:'dock',model:'hydro',free:false,y:g.floor(p.x,p.z)+2})
 p.Y=p.y
 g.payload=100
 g.rings=[]
}
export function wear(g,boost,dt){
 if(!g.rescue||!g.points[2].done)return
 const damage=g.hit>0?7:boost?1.6:g.light?.026:0
 g.payload=Math.max(0,g.payload-damage*dt)
}
export const assignment=(en)=>en?
 'Salvage • Choose the order on Chart. Recover both cooling pods and the tape, then return to the launch beacon. Each pod cools the tape. Light, boost and collisions degrade it.':
 '打捞航次　航图自选顺序。取两只冷却舱和录音匣，再回起潜标。冷却舱能修复磁带。携带时照明、加力和碰撞会损伤磁带。'
