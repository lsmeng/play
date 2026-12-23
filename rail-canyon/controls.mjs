import {part,clip,dist} from './sim.mjs'
import {answer} from './map.mjs'
export const kit=['rail','jump','mag','peg','gear','rope','line','jet','wheel','star','pit','dock']
export const directional=p=>['dock','rail','jump','gear','jet'].includes(p.type)
const bearing=a=>Math.round(a+5400+180)%360-180
export function place(l,type,x,z){
 if(!kit.includes(type)||l.pieces.filter(p=>p.user&&p.type!=='cup').length>=l.limit||type==='dock'&&l.pieces.filter(p=>p.type==='dock').length>=11)return -1
 let i=type==='dock'?l.pieces.findIndex(p=>p.type==='cup'):l.pieces.length
 l.pieces.splice(i,0,{...part(type,x,z),user:true})
 return i
}
export function adjust(p,field,v){
 if(p.locked)return
 if(field==='a')p.a=bearing(v)
 if(field==='x'||field==='z'){let s=field==='x'?8:4.45;p[field]=Math.round(clip(v,-s,s)*100)/100}
 if(p.type!=='dock')return
 if(field==='p')p.p=((v%3)+3)%3
 if(field==='delay')p.delay=((v%11)+11)%11
 if(field==='auto')p.auto=!!v
}
export function hint(l,leg){
 if(l.free)return
 let ref=answer(l),p=ref.pieces[leg],goal=ref.pieces[leg+1],parts=ref.pieces.filter(q=>q.loose)
 let piece=parts.filter(q=>q.type===goal.need)[ref.pieces.slice(0,leg+1).filter(q=>q.need===goal.need).length]
 if(!piece)piece=parts.find(q=>q.type===goal.need)
 return {p:{...p,a:bearing(p.a)},piece:piece&&{...piece,a:bearing(piece.a)}}
}
export function parsePlan(txt){
 let data=JSON.parse(txt)
 if(data.format!=='hourwright1'||!Array.isArray(data.parts)||data.parts.length>50||data.parts[0]?.type!=='dock'||data.parts.filter(p=>p.type==='cup').length!==1||data.parts.filter(p=>p.type==='dock').length>11)throw Error()
 let l={n:clip(Math.trunc(+data.n||0),0,71),free:true,book:0,limit:48,pieces:[]}
 for(let [i,q] of data.parts.entries()){
 if(q.delay!=null&&(!Number.isInteger(q.delay)||q.delay<0||q.delay>10))throw Error()
 if(![...kit,'cup'].includes(q.type)||!['x','z','p','a'].every(k=>Number.isFinite(q[k])&&Math.abs(q[k])<1000))throw Error()
 let p=part(q.type,0,0);for(let f of ['x','z','p','a','delay'])adjust(p,f,f==='x'||f==='z'?q[f]:Math.round(+q[f]||0))
 if(p.type==='dock')adjust(p,'auto',q.auto===true)
 p.user=i>0;l.pieces.push(p)
 }
 l.pieces.sort((a,b)=>(a.type==='dock'?0:a.type==='cup'?1:2)-(b.type==='dock'?0:b.type==='cup'?1:2))
 return l
}
