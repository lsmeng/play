// The first three machines. Everything is already standing except one, two or
// three things, and the machine starts by itself once the next gap is filled.
import {part,dist,rad} from './sim.mjs'
// Dominoes along a smooth curve. Each entry is [x, z, angle, index of the tile that tips it].
export function course(knots,out=[],from=-1,step=.37){
 const pts=[],n=knots.length,at=i=>knots[Math.max(0,Math.min(n-1,i))]
 for(let i=0;i<n-1;i++){
  const [a,b,c,d]=[-1,0,1,2].map(k=>at(i+k))
  for(let j=0;j<60;j++){
   const f=j/60
   pts.push([0,1].map(k=>b[k]+.5*f*(c[k]-a[k]+f*(2*a[k]-5*b[k]+4*c[k]-d[k]+f*(3*(b[k]-c[k])+d[k]-a[k])))))
  }
 }
 pts.push(knots[n-1])
 let last=from<0?null:out[from],prev=from
 for(let i=0;i<pts.length;i++){
  const [x,z]=pts[i]
  if(last&&Math.hypot(x-last[0],z-last[1])<step)continue
  const q=pts[Math.min(i+5,pts.length-1)],o=pts[Math.max(0,i-5)]
  out.push([+x.toFixed(3),+z.toFixed(3),Math.round(Math.atan2(q[1]-o[1],q[0]-o[0])/rad),prev])
  prev=out.length-1;last=out[prev]
 }
 return out
}
const dock=(x,z,a,p,leg,more={})=>({...part('dock',x,z,a),p,leg,fixed:true,...more})
const fix=(type,x,z,leg,more={})=>({...part(type,x,z),leg,fixed:true,...more})
const loose=(type,x,z,a=0)=>({...part(type,x,z,a),loose:true,off:true,spot:-1,tray:[x,z,a]})
const run=(path,leg)=>({...part('line',path[0][0],path[0][1]),leg,fixed:true,path})
function one(){
 const path=course([[.75,.85],[.75,-.2],[-.7,-1],[-3,-.75],[-5.4,-.55],[-7,-1.35],[-6.6,-2.75],[-4.6,-2.95],[-1.5,-2.25],[1.5,-2.15],[3.95,-2.55]])
 return {limit:1,spots:[{type:'jump',x:-5.75,z:1.45,a:-6,leg:0}],pieces:[
  dock(-7.4,1.6,-7,2,0),dock(-.95,1.5,-14,2,1,{need:'jump'}),dock(3.9,2.7,-50,2,2,{until:'wheel'}),fix('cup',6.9,-.3,3),
  run(path,1),fix('wheel',5,-2.6,1,{tile:path.length-1}),
  fix('pit',-4.3,1.4,0),fix('pit',-3.05,1.45,0),fix('star',5.3,.95,2),
  loose('jump',-3.6,3.75,0)]}
}
function two(){
 const path=course([[-5,.7],[-5.35,2.1],[-4.1,3.05],[-2.8,2.2],[-2.3,.95],[-1.1,.7],[-.1,1.5]]),fork=path.length-1
 course([path[fork].slice(0,2),[1,.95],[2.75,.8]],path,fork);const a=path.length-1
 course([path[fork].slice(0,2),[.75,2.4],[2.4,2.85],[4.1,2.6]],path,fork);const b=path.length-1
 return {limit:2,spots:[{type:'rail',x:6,z:-2.6,a:-156,leg:0},{type:'jump',x:.95,z:-.95,a:180,leg:1}],pieces:[
  dock(7.3,3.2,-104,2,0),dock(2.6,-1,-176,2,1,{need:'rail'}),dock(-3.95,-.7,138,2,2,{need:'jump'}),dock(-7.2,2.9,-88,2,3,{until:'wheel'}),fix('cup',-6.9,-2.7,4),
  run(path,2),fix('wheel',3.75,.7,2,{tile:a}),fix('wheel',5.15,2.5,2,{tile:b}),
  fix('pit',-.4,-1,1),fix('pit',-1.75,-.95,1),fix('star',-7.05,.2,3),
  loose('jump',-1.2,4,0),loose('rail',1.8,4.05,0)]}
}
function three(){
 const path=course([[4.75,2],[3,1.15],[.2,1.45],[-2.5,.95],[-3.5,-.8],[-2.2,-2.45],[.4,-2.75]]),fork=path.length-1
 course([path[fork].slice(0,2),[1.8,-2.9],[3.25,-2.55]],path,fork);const a=path.length-1
 course([path[fork].slice(0,2),[1.9,-1.75],[1.75,-.35],[.3,.1],[-1.15,-.45]],path,fork);const b=path.length-1
 return {limit:1,spots:[{type:'jump',x:-1.8,z:3.1,a:0,leg:1}],pieces:[
  dock(-7.3,-2.8,-20,2,0,{aim:52}),dock(-3.4,3,0,2,1),dock(3.1,3.4,-150,2,2,{need:'jump',aim:-43}),dock(6.7,.4,-90,2,3,{until:'wheel'}),fix('cup',6.8,-3,4),
  run(path,2),fix('wheel',4.35,-2.5,2,{tile:a}),fix('wheel',-.1,-1.05,2,{tile:b}),
  fix('pit',-.35,3.1,1),fix('pit',.95,3.1,1),fix('peg',-5.1,-2.9,0),fix('peg',-7.4,1.4,0),fix('star',6.7,-1.2,3),
  loose('jump',-6,4.05,0)]}
}
export const makers=[one,two,three]
export function first(n){
 const l=makers[n]()
 return {n,book:0,first:n+1,revision:3,from:0,fails:0,live:false,...l}
}

// ---- state of a half finished machine ----
const legs=l=>l.pieces.filter(p=>p.type==='dock')
export const spotOf=(l,leg)=>l.spots.findIndex(s=>s.leg===leg)
export const inSpot=(l,i)=>l.pieces.find(p=>p.loose&&p.spot===i)
export const lacks=(l,leg)=>{
 const i=spotOf(l,leg),d=legs(l)[leg]
 if(i>=0&&!inSpot(l,i))return 'place'
 if(d?.aim!=null&&!d.aimed)return 'aim'
 return ''
}
// The dock where the machine waits for the player.
export const waiting=l=>legs(l)[l.from]
export const openSpots=l=>l.spots.filter((s,i)=>s.leg>=l.from&&!inSpot(l,i))
export const looseParts=l=>l.pieces.filter(p=>p.loose&&p.spot<0)
export const todo=l=>legs(l).filter((_,k)=>lacks(l,k)).length
export const bones=l=>l.pieces.reduce((n,p)=>n+(p.path?.length||0),0)
export function arm(l){legs(l).forEach((d,k)=>d.halt=k>l.from&&!!lacks(l,k))}
export function reachOf(l){return l.first===1?3.6:2.2}
export function nearest(l,q,r=reachOf(l)){
 return l.spots.map((s,i)=>[dist(s,q),i,s]).filter(([d,i,s])=>s.leg>=l.from&&d<r).sort((a,b)=>a[0]-b[0])[0]?.[1]??-1
}
export function putBack(p){[p.x,p.z,p.a]=p.tray;p.off=true;p.spot=-1;p.held=false}
export function seat(l,p,i){
 const s=l.spots[i],old=inSpot(l,i);if(old&&old!==p)putBack(old)
 Object.assign(p,{x:s.x,z:s.z,a:s.a,off:false,spot:i,held:false})
}
const turn=a=>((a%360)+540)%360-180
export const AIM=17
export function pull(l,q){
 const d=waiting(l),a=Math.atan2(q.z-d.z,q.x-d.x)/rad
 d.a=Math.abs(turn(a-d.aim))<AIM?d.aim:Math.round(turn(a))
 return d.a===d.aim
}
// ---- camera ----
const T20=Math.tan(20*rad)
const fit=(w,h,aspect)=>Math.max(h/2/T20,w/2/(T20*aspect))
const look=(x,y,z,dist,yaw,pitch)=>({to:[x,y,z],from:[x+dist*Math.sin(yaw)*Math.cos(pitch),y+dist*Math.sin(pitch),z+dist*Math.cos(yaw)*Math.cos(pitch)]})
export function shot(l,b,mode,aspect,won){
 const tall=aspect<1
 if(mode==='edit'||!b){
  if(!tall){const f=Math.max(1,1.68/aspect)*.96;return {to:[0,0,-1.55],from:[0,15.2*f,12.4*f],amount:3.2,k:4.2,f}}
  const xs=[],d=legs(l)[l.from],g=l.pieces.filter(p=>p.type==='dock'||p.type==='cup')[l.from+1]
  xs.push(d.x,g.x)
  if(lacks(l,l.from)==='place'){looseParts(l).forEach(p=>xs.push(p.tray[0]));openSpots(l).forEach(s=>xs.push(s.x))}
  const lo=Math.max(-8.6,Math.min(...xs)-1.1),hi=Math.min(8.6,Math.max(...xs)+1.1),dist=fit(hi-lo,9,aspect)
  return {...look((lo+hi)/2,0,-.6,dist,0,.93),amount:2,k:4.2,f:dist/20}
 }
 const wide=fit(17.6,8.4,aspect)
 if(won){const s=look(0,1.5,-2.7,Math.max(17.5,Math.min(wide,tall?33:99)),Math.sin(won*.5)*.13,.5);return {...s,amount:2.2,k:1.9,f:tall?1.5:1}}
 const line=b.pieces.find(p=>p.path&&p.on&&(p.leg===b.index-1&&b.wait>0||p.leg===b.index)),w=tall?6.1:10.4
 let x=b.x,y=b.y,z=b.z,pitch=.6,yaw=.2,size=w
 if(line){
  const live=line.tiles.flatMap((f,i)=>f.u>0&&f.u<1.2?[line.path[line.path[i+7]?.[3]===i+6?i+7:i]]:[])
  const mills=b.pieces.filter(p=>p.type==='wheel'&&p.tile!=null&&p.leg===line.leg&&!p.open)
  const at=live.length?live.map(([x,z])=>({x,z})):mills
  if(at.length){x=at.reduce((s,p)=>s+p.x,0)/at.length;z=at.reduce((s,p)=>s+p.z,0)/at.length
   const spread=Math.max(...at.map(p=>Math.abs(p.x-x)));size=Math.max(w,spread*2+4);pitch=.66;yaw=live.length?-.16:.1;y=.3}
 }else if(b.index===b.stops.length-2){const g=b.stops.at(-1);x=(x+g.x)/2;z=(z+g.z)/2;pitch=.52;y=.6}
 return {...look(x*.93,.25+y*.5,z*.9-.5,fit(size,tall?7:6.4,aspect),yaw,pitch),amount:4,k:4.4,f:1}
}
// A plan of a machine, drawn from its parts. Used on the button to the next one.
export function sketch(l){
 const o=[]
 for(const p of l.pieces){
  if(p.loose)continue
  if(p.path)for(const [x,z,a] of p.path)o.push(`<rect x="-.07" y="-.24" width=".14" height=".48" fill="#a9322a" transform="translate(${x} ${z}) rotate(${a})"/>`)
  if(p.type==='pit')o.push(`<circle cx="${p.x}" cy="${p.z}" r=".52" fill="#391f32"/>`)
  if(p.type==='wheel')o.push(`<circle cx="${p.x}" cy="${p.z}" r=".6" fill="none" stroke="#1d6f94" stroke-width=".26" stroke-dasharray=".3 .17"/>`)
  if(p.type==='dock')o.push(`<circle cx="${p.x}" cy="${p.z}" r=".62" fill="#138072"/>`)
  if(p.type==='cup')o.push(`<path d="M${p.x-.75} ${p.z+.5}q.35-.2.35-.75a.4.4 0 0 1 .8 0q0 .55.35.75z" fill="#8a4a10"/>`)
  if(p.aim!=null)o.push(`<circle cx="${p.x}" cy="${p.z}" r="1.02" fill="none" stroke="#a9322a" stroke-width=".2" stroke-dasharray=".42 .3"/>`)
 }
 for(const s of l.spots||[])o.push(`<circle cx="${s.x}" cy="${s.z}" r=".95" fill="#fff4df" stroke="#a9322a" stroke-width=".2" stroke-dasharray=".42 .3"/><text x="${s.x}" y="${s.z+.52}" font-size="1.5" text-anchor="middle" fill="#a9322a" font-weight="bold">?</text>`)
 return `<svg viewBox="-8.7 -5 17.4 10" aria-hidden="true">${o.join('')}</svg>`
}
