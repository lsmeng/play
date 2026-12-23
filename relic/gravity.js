// Distances in board units, time in seconds. Tangent basis is defined by each
// face. A quarter cylinder of radius R joins the planes at each open lip.
import {faces} from './rules.js'
export const B=1.61,R=.136,arc=R*Math.PI/4
const dot=(a,b)=>a.reduce((x,n,j)=>x+n*b[j],0)
export function fit(s){
 s.faces=[[0,1,2,3,4,5],[0,4,3,1,5,2],[0,3,4,2,1,5]][s.k]
 function edge(f,k){
  let [n,u,v]=faces[f],to=faces[k]?.[0]
  return to?[dot(u,to),dot(v,to)]:null
 }
 s.doors=s.faces.map((f,j)=>edge(f,s.faces[j+1]))
 s.entries=s.faces.map((f,j)=>edge(f,s.faces[j-1]))
 s.ball=ball()
 for(let [j,f] of [[2,1],[3,3]])s.v[j]=(dial(s,f)+[2,1,3][(s.k+j+2)%3])%4
}
export function dial(s,f){let [x,y]=s.doors[f];return x<0?1:x>0?3:y>0?0:2}
export function maze(s,r,k){
 let n=4+k,w=4.5/n,open=new Set([0]),todo=[0],links=[],walls=[]
 s.v=[];s.size=n
 while(todo.length){
  let j=todo.at(-1),opts=[j-n,j+n,j%n?j-1:-1,j%n<n-1?j+1:-1].filter(x=>x>=0&&x<n*n&&!open.has(x))
  if(!opts.length){todo.pop();continue}
  let m=opts[Math.floor(r()*opts.length)]
  links.push([j,m]);open.add(m);todo.push(m)
 }
 s.links=links
 let gap=(a,b)=>links.some(([m,n])=>m===a&&n===b||n===a&&m===b)
 for(let j=0;j<n*n;j++){
  let [x,y]=cell(s,j)
  if(!gap(j,j+n))walls.push([x,y-w/2,w+.05,.054])
  if(!gap(j,j+1))walls.push([x+w/2,y,.054,w+.05])
 }
 walls.push([0,2.25,4.55,.054],[-2.25,0,.054,4.55])
 s.walls=walls
 let a=[0]
 for(let j of a)for(let pair of links)if(pair.includes(j)){
  let k=pair[0]+pair[1]-j;if(!a.includes(k))a.push(k)
 }
 s.end=a.at(-1);s.ball=ball(...cell(s,0))
}
export const cell=(s,j)=>[(j%s.size-(s.size-1)/2)*4.5/s.size,((s.size-1)/2-Math.floor(j/s.size))*4.5/s.size]
export function route(s){
 let [x,y]=[s.ball.x,s.ball.y],n=s.size
 let from=Math.floor((2.25-y)*n/4.5)*n+Math.floor((x+2.25)*n/4.5)
 let q=[[from,[]]],seen=new Set([from])
 for(let [a,p] of q){
  if(a===s.end)return p
  for(let pair of s.links)if(pair.includes(a)){
   let b=pair[0]+pair[1]-a
   if(!seen.has(b)){seen.add(b);q.push([b,[...p,b]])}
  }
 }
 return []
}
export function ball(x=0,y=0){return {x,y,u:0,v:0,ax:0,ay:0,wx:0,wy:0,wz:0,q:[0,0,0,1],bumps:0}}
export const gate=(s,f)=>f===1?s.v[2]===dial(s,f):f===3?s.v[3]===dial(s,f):true
export function rails(s,f){
 let walls=[]
 for(let [x,y] of [[1,0],[0,1],[-1,0],[0,-1]]){
  let is=d=>d&&d[0]===x&&d[1]===y
  let pass=is(s.entries[f])||is(s.doors[f])
  let cut=pass?.401:0,l=B-cut
  for(let a of [-1,1]){
   let m=a*(B+cut)*.5
   walls.push(x?[x*B,m,.069,l+.04]:[m,y*B,l+.04,.069])
  }
  if(is(s.doors[f])&&!gate(s,f))walls.push([x*1.46,y*1.46,x?.093:.84,x?.84:.093,1])
 }
 for(let x of [-1,1])for(let y of [-1,1])walls.push([x*.83,y*.83,.19,.19])
 return walls
}
export function collide(b,[x,y,w,h]){
 let dx=b.x-Math.max(x-w/2,Math.min(x+w/2,b.x)),dy=b.y-Math.max(y-h/2,Math.min(y+h/2,b.y))
 let d=Math.hypot(dx,dy)
 if(d>=R||d<1e-9)return
 let nx=dx/d,ny=dy/d,imp=b.u*nx+b.v*ny
 b.x+=nx*(R-d);b.y+=ny*(R-d)
 if(imp<0){
  // Impulses per unit mass. For a solid ball I = 2 m R² / 5.
  let normal=-(imp<-.21?1.44:1)*imp
  let slip=-ny*b.u+nx*b.v-R*b.wz
  let friction=Math.max(-.23*normal,Math.min(.23*normal,-slip/3.5))
  b.u+=normal*nx-friction*ny;b.v+=normal*ny+friction*nx
  b.wz-=2.5*friction/R
  if(imp<-.24)b.bumps++
 }
}
function seam(s,out,to){
 let f=s.face,b=s.ball,into=to>f?s.entries[to]:s.doors[to]
 let dot=(a,b)=>a.reduce((sum,x,j)=>sum+x*b[j],0)
 let tangent=faces[s.faces[f]][out[0]?2:1],newAxis=faces[s.faces[to]][into[0]?2:1],sign=dot(tangent,newAxis)
 let p=(out[0]?b.y:b.x)*sign,v=(out[0]?b.v:b.u)*sign
 let d=2*(B+arc)-(out[0]*b.x+out[1]*b.y),speed=out[0]*b.u+out[1]*b.v
 b.x=into[0]?into[0]*d:p;b.y=into[1]?into[1]*d:p
 b.u=into[0]?-into[0]*speed:v;b.v=into[1]?-into[1]*speed:v
 // Parallel transport the rolling axis around the curved edge.
 let side=(out[0]?b.wx:b.wy)*sign,along=out[0]*b.wy-out[1]*b.wx
 if(into[0]){b.wx=side;b.wy=-into[0]*along}
 else{b.wy=side;b.wx=into[1]*along}
 b.ax=b.ay=0;s.face=to
}
export function roll(s,x,y,dt=1/120){
 let b=s.ball
 if(s.won||s.i===7&&(!s.v[0]||!s.v[1]))return
 let m=Math.max(1,Math.hypot(x,y))
 b.ax+=(x/m-b.ax)*.135;b.ay+=(y/m-b.ay)*.135
 // Project gravity, then resolve the no-slip constraint at the contact.
 // Sliding at high slip is limited by Coulomb friction, even after impacts.
 let tilt=Math.hypot(b.ax,b.ay),theta=.45*tilt
 let a=49*(tilt?Math.sin(theta)/tilt:0),drag=Math.exp(-dt*(x||y?3.04:4.9))
 b.u+=b.ax*a*dt;b.v+=b.ay*a*dt
 let sx=b.u-R*b.wy,sy=b.v+R*b.wx
 let k=Math.min(1/3.5,.32*49*Math.cos(theta)*dt/Math.max(.000001,Math.hypot(sx,sy)))
 b.u-=sx*k;b.v-=sy*k
 b.wx-=2.5*sy*k/R;b.wy+=2.5*sx*k/R
 let resist=drag*Math.max(0,1-.39*dt/Math.max(.00001,Math.hypot(b.u,b.v)))
 b.u*=resist;b.v*=resist;b.wx*=resist;b.wy*=resist;b.wz*=Math.exp(-4*dt)
 b.x+=b.u*dt;b.y+=b.v*dt
 spin(b,dt,s.i===7?faces[s.faces[s.face]]:null)
 for(let w of s.i===19?s.walls:rails(s,s.face))collide(b,w)
 if(s.i===7){
  for(let [dir,to] of [[s.entries[s.face],s.face-1],[s.doors[s.face],s.face+1]]){
   if(dir&&dir[0]*b.x+dir[1]*b.y>B+arc){seam(s,dir,to);return 'face'}
  }
  if(s.face!==5)return
 }
 let [tx,ty]=s.i===7?[0,0]:cell(s,s.end)
 if(Math.hypot(tx-b.x,ty-b.y)<.175&&Math.hypot(b.u,b.v)<1.25){s.won=true;return 'win'}
}

// Exponential map: compose world-space rotations, preserving orientation over seams.
export function spin(b,dt,frame){
 let {wx,wy,wz}=b
 if(frame){
  let [n,u,v]=frame
  let angle=Math.max(0,(Math.max(Math.abs(b.x),Math.abs(b.y))-B)/R)
  let a=(Math.abs(b.x)>B?Math.sign(b.x):0)*angle,c=(Math.abs(b.y)>B?Math.sign(b.y):0)*angle
  let x=wx*Math.cos(a)+wz*Math.sin(a),y=wy*Math.cos(c)+wz*Math.sin(c),z=wz*Math.cos(angle)-wx*Math.sin(a)-wy*Math.sin(c)
  ;[wx,wy,wz]=[0,1,2].map(j=>x*u[j]+y*v[j]+z*n[j])
 }
 let speed=Math.hypot(wx,wy,wz)
 if(speed<1e-9)return
 let k=Math.sin(speed*dt*.5)/speed,w=Math.cos(speed*dt*.5),x=wx*k,y=wy*k,z=wz*k
 let [a,c,d,e]=b.q
 let q=[w*a+x*e+y*d-z*c,w*c+y*e+z*a-x*d,w*d+z*e+x*c-y*a,w*e-x*a-y*c-z*d]
 let len=Math.hypot(...q)
 b.q=q.map(v=>v/len)
}
