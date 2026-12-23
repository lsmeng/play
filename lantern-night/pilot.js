import {styles} from './data.js'
import {sq,pt,line,choose,OR} from './game.js'
export function pick(s,style=0){
 if(s.fate)return (s.stage+style)%3;let score=i=>i<0?(i==-1&&s.hp<65?6:i==-2?4:0):(styles[style].includes(i)?40-styles[style].indexOf(i)*2:1)+(s.G[i]?4-s.G[i]:6)
 let r=s.choices.map(score)
 return r.indexOf(Math.max(...r))
}
export function drive(s,style=0,blind=false){
 if(s.choices.length){choose(s,pick(s,style));return {}}
 let {p,t,target:m,boss:b,dark,n}=s,goal=b||m,sw=false
 let rival=s.m.find(e=>e.crest&&e.plates)
 if(!m&&rival&&!b)goal=rival
 if(!goal&&s.altar)goal=s.altar
 let dest=goal||pt(t*.56,10)
 let d=Math.sqrt(sq(p,dest))
 if(!dark)sw=(goal&&d<12&&d>2.5)||s.oil<57||t-s.hide>4.6
 else sw=t-s.hide>2.35||(goal&&line(goal,s.a,p)<3&&sq(s.a,p)>9)
 if(n==1&&m&&!b){if(d<4)sw=dark}
 if(n==2&&m&&!b){if(d<7)sw=!dark;if(d<2.1)dest=p}
 if(n==3&&m&&!b){if(d<2.35){dest=p;sw=!dark||s.bell<.23||s.bell>3.77-s.stage*.5}}
 if(n==4&&m&&!b){if(s.carry||d<4)sw=dark}
 if(n==5&&m&&!b){if(d<10)sw=!dark}
 if(n==6&&m&&!b){if(d<3.6){dest=pt(t,1.83);sw=dark&&s.oil>65}}
 if(n==7&&m&&!b){dest={x:-m.x,z:m.z};d=Math.sqrt(sq(p,dest));if(d<4)sw=dark}
 if(n==8&&m&&!b){if(d<9&&!dark)sw=true}
 if(n==9&&m&&!b){if(d<11&&!dark)sw=true}
 if(d<1&&goal&&(!m||!n||b))dest=pt(t,6,p)
 let x=dest.x-p.x,z=dest.z-p.z,l=Math.max(1,Math.hypot(x,z));x/=l;z/=l
 if(b&&(!b.shield||d<2.4)&&!dark){
 let a=Math.atan2(p.z-b.z,p.x-b.x),away=d<6?1:0
 x=away*Math.cos(a)-Math.sin(a)-p.x*.044;z=away*Math.sin(a)+Math.cos(a)-p.z*.044
 sw=s.oil<30||b.shield&&d<3
 }
 if(b&&dark&&d<3.1&&sq(s.a,p)>5)sw=true
 if(b&&!b.shield&&!dark&&s.oil>30)sw=false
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
 x+=Math.cos(a)*2;z+=Math.sin(a)*2;risk++
 }}
 for(let e of s.m)if(!e.swarm&&sq(e,p)<(e.boss?12:4)){risk++;if(!dark&&!b){x+=(p.x-e.x)*.55;z+=(p.z-e.z)*.55}}
 if(risk&&!goal&&dark&&sq(p,s.a)>7)sw=true
 return {x,z,toggle:!blind&&sw&&s.lock<=0}
}
