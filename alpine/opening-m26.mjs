// 霞冠第一条道(只用于滑雪单场)。先跳、再过门、再贴着石头走,都排在同一条弯线上。
import {random,clamp} from './physics-m26.mjs'
// 台口距离, 半宽, 台长, 台高, 起跳速度
const KICKERS=[[56,6,11,1.5,7.6],[212,6.2,11,1.7,8.8],[392,6.2,12,1.9,9.4],[610,6,12,1.9,9.6],[836,6.4,14,2.4,11.6],[1060,6,12,2,9.8],[1290,6.2,14,2.4,11.2]]
// 穿林子的几段:两边的树挤成一条巷子
const WOODS=[[255,372],[640,815],[1085,1245]]
export function opening(center,base,len){
 const rand=random(2217),smooth=t=>t*t*(3-2*t),pts=[[0,0],[56,0]],gates=[],ramps=[]
 const lane=d=>center(d)*clamp((d-90)/150)
 let side=1
 for(let k=0;k<KICKERS.length;k++){
  let [d,w,l,rise,kick]=KICKERS[k],x=k?lane(d):0,next=KICKERS[k+1]?.[0]??len+30
  if(k)pts.push([d-8,x])
  ramps.push({d,x,w,l,rise,kick});pts.push([d+24,x]);gates.push({d:d+24,x,w:7.4,big:true})
  let from=d+24,room=next-20-from,n=Math.round(room/56)
  for(let j=1;j<=n;j++){
   let gd=from+room*j/(n+.35)
   if(gd>len-34)break
   let gx=lane(gd)+side*(4.6+rand()*2.2);side=-side
   gates.push({d:gd,x:gx,w:7.2-.05*gates.length*.4,big:true});pts.push([gd,gx])
  }
 }
 gates.push({d:len,x:center(len),w:15,big:true});pts.push([len,center(len)])
 pts.sort((a,b)=>a[0]-b[0])
 function line(d){
  for(let i=1;i<pts.length;i++)if(d<=pts[i][0]){
   let [a,x]=pts[i-1],[b,y]=pts[i]
   return x+(y-x)*smooth(clamp((d-a)/(b-a)))
  }
  return pts.at(-1)[1]
 }
 function rampAt(x,d){
  for(let r of ramps)if(d<=r.d&&d>r.d-r.l){
   let off=Math.abs(x-r.x)
   if(off<r.w+1)return r.rise*((d-r.d+r.l)/r.l)**1.55*clamp(r.w+1-off)
  }
  return 0
 }
 const obs=[],near=d=>ramps.some(r=>d>r.d-26&&d<r.d+9)
 const clear=(d,x,r)=>gates.every(g=>Math.abs(d-g.d)>r+5||Math.abs(x-g.x)>g.w+r+1.2)
 // 贴着弯线内侧的石头和小树:顺着线走,正好擦过去
 for(let i=1;i<gates.length-1;i++){
  let a=gates[i],b=gates[i+1],d=a.d+(b.d-a.d)*.5
  if(near(d)||b.d-a.d>62&&near(b.d-20)&&near(d+6))continue
  let s=Math.sign(b.x-a.x)||1,dir=i%2?s:-s,tree=i%3===2,r=tree?1.7+rand()*.5:1.15+rand()*.75,R=tree?r*.51:r*.94
  let x=line(d)+dir*(R+2.9)
  if(clear(d,x,r))obs.push({d,x,r,tree,hug:true})
 }
 // 两侧成排的树和石头,越往下越密
 for(let d=14;d<len-14;d+=3.6+rand()*3){
  let wood=WOODS.some(([a,b])=>d>a&&d<b)
  for(let s of [-1,1]){
   if(rand()<(wood?.05:.16))continue
   let deep=rand(),tree=rand()<(wood?.94:.55),r=tree?(wood?1.9:1.35)+rand()*1.9:.7+rand()**2*2.3
   let x=line(d)+s*(11.4+deep*(wood?9:15)+(d<130?1.5:0)),dd=d+rand()*3
   if(clear(dd,x,r)&&obs.every(o=>Math.hypot(o.x-x,o.d-dd)>o.r+r*.9))obs.push({d:dd,x,r,tree})
  }
 }
 obs.sort((a,b)=>a.d-b.d)
 for(let o of obs)o.R=o.r*(o.tree?.46:.82)
 return {gates,obs,ramps,line,rampAt,ground:(x,d)=>base(x,d)+rampAt(x,d)}
}
// 雪花:沿着弯线一串一串摆,跳台后面摆成弧线
export function flakes(m,fly){
 const out=[],path=m.line||pathOf(m),up=fly?5:.95
 const step=m.gates.length>20&&m.line?5.3:6.4
 for(let d=30,n=0;d<m.len-20;d+=step,n++){
  if(n%9>5)continue
  if(m.line&&m.gates.some(g=>Math.abs(g.d-d)<8))continue   // 旗门跟前不摆雪花
  if(m.ramps?.some(r=>d>r.d-13&&d<r.d+46))continue
  out.push({d,x:path(d),y:up})
 }
 if(m.sight?.kind!=='arch')for(let r of m.ramps||[])for(let j=1;j<=6;j++){
  let t=j*.17,h=r.rise+r.kick*t-8.2*t*t+.9
  out.push({d:r.d+t*(r.over?39:33),x:r.x,y:Math.max(.9,h)})
 }
 return out.sort((a,b)=>a.d-b.d)
}
function pathOf(m){
 const p=[{d:0,x:0},...m.gates]
 return d=>{
  let i=p.findIndex(g=>g.d>=d);if(i<1)return p[Math.max(0,i)].x
  let a=p[i-1],b=p[i],t=(d-a.d)/(b.d-a.d)
  return a.x+(b.x-a.x)*t*t*(3-2*t)
 }
}
