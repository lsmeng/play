// Coordinates are fractions of the working plane visible at the sampling head.
export function deploy(){
 return {x:.63,y:.52,sx:.4,sy:.44,bx:.27,by:.63,grip:false,closed:0,age:0}
}
export function moveClaw(a,dx,dy,dt){
 a.age+=dt
 a.sx=.42+.092*Math.sin(a.age*.96)
 a.sy=.384+.06*Math.sin(2.05*a.age+.3)
 if(a.to){
  dx=(a.to[0]-a.x)*14;dy=(a.to[1]-a.y)*14
 }
 let f=Math.max(1,Math.hypot(dx,dy))
 a.x=Math.min(.84,Math.max(.14,a.x+dt*.35*dx/f))
 a.y=Math.min(.71,Math.max(.21,a.y+dt*.47*dy/f))
 a.closed+=((a.grip?1:0)-a.closed)*Math.min(1,dt*15)
}
export function onMark(a){
 return Math.hypot((a.x-(a.grip?a.bx:a.sx))*1.34,a.y-(a.grip?a.by:a.sy))<.067
}
export function guide(c,a,en){
 const w=innerWidth,h=innerHeight,l=Math.min(w,h*1.32),cx=w/2
 c.clearRect(0,0,w,h)
 const x=u=>cx+(u-.5)*l
 function aim(u,v,col,r){
  c.strokeStyle=col;c.lineWidth=2.2
  for(let i=0;i<4;i++){
   c.beginPath();c.arc(x(u),v*h,r,hyp(i)-.43,hyp(i)+.43);c.stroke()
  }
 }
 function hyp(i){return i*Math.PI*.5}
 aim(a.grip?a.bx:a.sx,a.grip?a.by:a.sy,onMark(a)?'#a0ffb3':'#fff6ce',l*.05)
 aim(a.x,a.y,'#dcfffa',l*.016)
}
