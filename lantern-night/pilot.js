import {styles} from './data.js'
import {sq,pt,line,choose,OR,aim,touches,ready,knotAim,knotReady} from './game.js'
export function pick(s,style=0){
 if(s.fate)return (s.stage+style)%3;let score=i=>i<0?(i==-1&&s.hp<65?6:i==-2?4:0):(styles[style].includes(i)?40-styles[style].indexOf(i)*2:1)+(s.G[i]?4-s.G[i]:6)
 let r=s.choices.map(score)
 return r.indexOf(Math.max(...r))
}
export function drive(s,style=0,blind=false){
 if(s.choices.length){choose(s,pick(s,style));return {}}
 let {p,t,target:m,boss:b,dark,n}=s,goal=knotAim(s)||aim(s),sw=false
 let rival=s.m.find(e=>e.pin||e.crest&&e.plates)
 if(!goal&&rival&&!b)goal=rival
 if(!goal&&s.altar&&!b)goal=s.altar
 let dest=goal||pt(t*.56,b?7:10)
 let d=Math.sqrt(sq(p,dest)),turn=false
 if(!dark)sw=s.oil<38||goal&&b&&(![2,9].includes(n)||d<10)|| (goal?(goal===s.altar&&s.hp<80?false:d<(n===4&&m?5:16)):s.oil<54||t-s.hide>3.75)
 else if(goal){
 let crossed=touches(s,goal,1.9),wait=m&&((n===1&&s.hold<.55+.18*s.stage)||(n===2&&s.hold<.85+s.stage*.32))
 sw=m?ready(s):s.knot?knotReady(s):s.fold&&crossed
 if(s.length>=3&&crossed&&!wait&&!s.fold&&!(n==5&&m&&!s.hold))turn=true
 if(b&&crossed&&s.fold&&n===3)dest=p
 else if(b&&crossed&&[4,6].includes(n)&&!touches(s,OR,2.5)){dest=OR;turn=false}
 else if(b&&crossed&&s.fold&&[1,5,8].includes(n))dest=pt(t,6,p)
 else if(wait&&d<1.9||n===3&&m&&s.fold&&crossed)dest=p
 else if(d<1.35&&!turn)dest=pt(Math.atan2(s.v.z,s.v.x),4,p)
 if(n===4&&m&&!s.carry&&d>4&&t-s.hide>1)sw=true
 if(t-s.hide>3.85||b&&[2,9].includes(n)&&s.length>15)sw=true
 }else sw=t-s.hide>2.5
 let x=dest.x-p.x,z=dest.z-p.z,l=Math.max(1,Math.hypot(x,z));x/=l;z/=l
 if(b&&!s.knot){
 let a=Math.atan2(p.z-b.z,p.x-b.x),away=sq(p,b)<35?1:0
 x=away*Math.cos(a)-Math.sin(a)-p.x*.044;z=away*Math.sin(a)+Math.cos(a)-p.z*.044
 sw=dark?t-s.hide>1.4:s.oil<35
 }
 for(let q of s.shots){
 let dx=p.x-q.x-q.vx*.24,dz=p.z-q.z-q.vz*.24
 if(dx*dx+dz*dz<1.38){x+=dx*1.8;z+=dz*1.8}
 }
 let risk=0
 for(let h of s.haz){
 if(h.start>t+1.2)continue
 let d=h.q?line(p,h,h.q):sq(p,h)
 if(d<(h.r+1.6)**2){
 let a=h.q?Math.atan2(h.q.z-h.z,h.q.x-h.x)+Math.PI/2:Math.atan2(p.z-h.z,p.x-h.x)
 if(h.q&&Math.cos(a)*(p.x-h.x)+Math.sin(a)*(p.z-h.z)<0)a+=Math.PI
 let wt=b?.66:1.5;x+=Math.cos(a)*wt;z+=Math.sin(a)*wt;risk++
 }}
 for(let e of s.m)if(!e.swarm&&sq(e,p)<(e.boss?12:4)){risk++;if(!dark&&!b){x+=(p.x-e.x)*.55;z+=(p.z-e.z)*.55}}
 if(b&&s.knot&&[4,6].includes(n)&&dark&&touches(s,goal,1.9)&&!touches(s,OR,2.5)){
 x=-p.x;z=-p.z;turn=false
 }
 if(turn){
 let q=s.trail.at(-3)||s.a;x=q.x-p.x;z=q.z-p.z
 if(n===5){x*=3;z*=3}
 }
 if(!goal&&s.n===6){x-=p.x*.13;z-=p.z*.13}
 if(risk&&!goal&&dark&&sq(p,s.a)>7)sw=true
 return {x,z,toggle:!blind&&sw&&s.lock<=0}
}
