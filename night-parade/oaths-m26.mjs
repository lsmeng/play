// Seven short optional rites. Score, rewards and timing live in the save.
import {plan} from './core-m26.mjs'
export const rites=[
 ['穿三印 · 结火网','Touch three seals to weave fire'],
 ['守青莲 · 圈中停留六秒','Guard the lotus for six seconds'],
 ['逐流萤 · 连捉三只','Chase three fireflies'],
 ['破咒 · 朱圈将落时踏纸','Parry a curse with a late dash'],
 ['百鬼筹 · 斩尽百妖','Hunt one hundred spirits'],
 ['封井 · 逆风穿入井心','Dash into the eye of the gale'],
 ['留白 · 六秒不受伤','Go six seconds without damage']
]
export function ritual(g,api){

 if(g.v===4)return vow(g,api)
 const T=plan(g),short=!!T.brisk,s=g.t%300,id=short?0:Math.floor(g.t/300)*3+(s>=172?2:s>=99?1:0)
 const time=short?g.t-T.events.find(e=>e.k==='rite').at:s-[32,99,172][id%3],span=short?25:38
 if(time<0||time>span||g.t>=T.end){g.rite=null;return}
 chase(g,api,id,time,span,T.fresh&&short?T.rites:(id+g.n*3+(g.mode===1?4:0))%7)
}
// Nights two to five name their own rites in the running order.
function vow(g,api){
 const list=plan(g).events,i=list.findLastIndex(e=>e.k==='rite'&&g.t>=e.at)
 if(i<0||g.t-list[i].at>30||g.dawn){g.rite=null;return}
 chase(g,api,i,g.t-list[i].at,30,list[i].note)
}
function chase(g,api,id,time,span,kind){
 const {dt,hurt,hit,heal,fx,dist,clamp}=api
 let a=g.rite
 if(!a||a.id!==id){
 let k=kind
 g.rite=a={k,id,count:0,need:[3,6,3,1,100,1,6][k],base:g.kills,parry:g.parries||0,points:[],done:0}
 for(let j=0;j<(k===0?3:1);j++){
 let b=j*2.094+id*3.51
 a.points.push({x:k===1?0:Math.cos(b)*6,z:k===1?0:Math.sin(b)*5})
 }
 }
 a.left=span-time
 if(a.done)return
 let p=a.points[0]
 if(a.k===0){
 for(let b of a.points)if(!b.on&&dist(g,b)<1.66){b.on=true;a.count++;fx(g,'bell',b,2)}
 }else if(a.k===1){
 if(dist(g,p)<3.55)a.count+=dt
 }else if(a.k===2){
 p.x=9*Math.cos(g.t*.45+a.count*2);p.z=5*Math.sin(g.t*.74+a.count*2)
 if(dist(g,p)<1.53){a.count++;fx(g,'bell',p,2)}
 }else if(a.k===3){
 a.count=(g.parries||0)-a.parry
 }else if(a.k===4){a.count=g.kills-a.base}
 else if(a.k===5){
 let d=dist(g,p)
 if(d<1.98&&g.run)a.count=1
 if(!g.run&&d<5){g.x+=(g.x-p.x)*dt*.51;g.z+=(g.z-p.z)*dt*.51}
 }else if(a.k===6){a.count=Math.min(a.count+dt,(g.f-(g.lastHurt??-Infinity))*dt)}
 if(a.count+1e-9>=a.need){
 a.count=Math.max(a.need,a.count)
 g.rites=(g.rites||0)+1;g.score+=550;g.fury=10;heal(g,7);a.done=g.t
 fx(g,'bell',g,15,1)
 for(let e of g.en){
 if(a.k===0&&e.id%12===0)fx(g,'arc',p,1,.33,e.x,e.z)
 e.st=1.1;hit(g,e,23)
 }
 }
}
