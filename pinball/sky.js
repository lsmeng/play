import {layouts} from './layout.js'
// Zodiac constellations. Single skies and paired skies share the same collision hooks.
import {ball,bounce,emit,HZ,points,rand} from './physics.js'
export const skies=[
 ['罡风','Gale','横风每三秒换向','Side wind reverses every 3s'],
 ['星门','Portal','撞星门穿到对侧','Portals cross the table'],
 ['连理','Bond','双珠受弹力绳牵引','Twin balls on a spring'],
 ['冷月','Frost','每六秒冻结一侧挡板两秒','Alternating flipper freezes for 2s every 6s'],
 ['惊雷','Thunder','过度挥板会短暂锁板','Rapid flips lock both bats'],
 ['流火','Comet','赤星撞击将球向下砸','Red comets spike the ball'],
 ['浮山','Ridge','中场浮山来回挡路','A moving crag blocks midfield'],
 ['星蚀','Eclipse','机关周期缩小，击中窗口变窄','Targets shrink on a cycle'],
 ['吞天','Abyss','底洞加宽，适时推台救珠','Wider drain. Nudge to save'],
 ['赤潮','Surge','周期急坠，看潮位提前接球','Gravity surges with the tide'],
 ['斗转','Orbit','撞星斗沿切线弹射','Spinners redirect impacts'],
 ['追月','Moonrun','倒数 35 秒，触发机关加 9 秒','35s countdown. Each seal hit adds 9s']
]
export function weather(id,l){
 if(id<0)return []
 let a=id%12
 return id<12?[a]:[a,(a+[1,5,7,11,2,3,4,8,9,10][l])%12]
}
export const gateY=l=>l===9?500:590
export function skySetup(s,id){
 s.sky=id;s.mods=weather(id,s.level);s.stress=0
 if(s.mods.includes(11))s.clockLimit=35
 if(s.mods.includes(8))s.short=s.mods.length>1?5:s.level===9?6:9
}
export const gust=s=>Math.floor(s.clock/720)%2?-1:1
export const ice=s=>s.clock%1440<960?0:1<<(Math.floor(s.clock/1440)%2)
export const tide=s=>s.clock%960>612
export function skyInput(s,m){
 if(!s.balls.length)return m
 if(s.mods.includes(4)){
  s.stress=Math.max(0,s.stress-.74/HZ)
  if((m&~s.old)&3)s.stress+=.56
  if(s.stress>2){s.lock=195;s.stress=0;emit(s,'tilt')}
 }
 if(s.mods.includes(3))m&=~ice(s)
 return m
}
export function skyBefore(s){
 if(s.mods.includes(2)&&s.t===s.fire)s.balls.push(ball(115,516,-444,-418))
}
export function skyBuild(s){
 if(s.mods.includes(7))for(let a of s.targets)a.r*=.73+.27*Math.cos(s.clock/184)
}
export function anomalies(s){
 let t=s.clock/HZ,y=gateY(s.level)
 return s.mods.flatMap(i=>{
  switch(i){
   case 1:return [[i,-218,523,23],[i,218,523,23]]
   case 5:return [[i,151*Math.cos(t*1.7),150+t*183%556,22]]
   case 6:return [[i,132*Math.sin(t*2),y,39]]
   case 10:return [[i,-76,y,24],[i,76,y,24]]
   default:return []
  }
 })
}
export function skyForce(s,b){
 if(s.mods.includes(0)&&b.y>122)b.vx+=gust(s)*3.6
 if(s.mods.includes(9)&&tide(s))b.vy+=s.reverse?-6:6
 if(s.mods.includes(2)&&s.balls.length>1){
  let c=s.balls.find(o=>o!==b)
  if(c&&!c.rail){
   let dx=c.x-b.x,dy=c.y-b.y,f=Math.max(0,1-187/Math.hypot(dx,dy))*.022
   b.vx+=dx*f;b.vy+=dy*f
  }
 }
 if(b.guard)b.guard--
 for(let [id,x,y,r] of anomalies(s)){
  if(b.guard||Math.hypot(b.x-x,b.y-y)>=r+14)continue
  b.guard=55
  if(id===1){b.x=-x;b.y=y;b.guard=460;b.vx=Math.sign(x)*(430+rand(s)*510);b.vy=-630-rand(s)*470}
  if(id===5)b.vy=1320
  if(id===6)bounce(b,[x,y,x,y,r],.8,0,1,220)
  if(id===10){let vx=b.vx;b.vx=b.vy*Math.sign(x);b.vy=-vx*Math.sign(x)}
  emit(s,'bell',x,y,500);points(s,x,y,80)
 }
}
export function skyHud(g,s,at,u){
 function circle(x,y,r,c){g.strokeStyle=c;g.lineWidth=3*u;g.beginPath();g.arc(x,y,r*u,0,7);g.stroke()}
 function path(x,y,X,Y,col,w=3){g.lineWidth=w*u;g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 let gold='#fed086',danger='#ff663a',cold='#95eaff',t=s.clock/HZ
 for(let [i,x,y,r] of anomalies(s)){
  let [X,Y]=at(x,y,25)
  circle(X,Y,r,i===5?danger:cold);g.fillStyle='#071d2bd4';g.fill()
  for(let k=0;k<6;k++){
   let a=k*Math.PI/3+t*2
   path(X,Y,X+Math.cos(a)*r*u,Y+Math.sin(a)*r*u,i===5?danger:gold)
  }
  circle(X,Y,r*.7,cold)
 }
 for(let i of s.mods){
  if(i===0)for(let k=0;k<18;k++){
   let x=((k*176+t*260)%465-232)*gust(s),y=203+(k*71)%436
   path(...at(x,y),...at(x+32*gust(s),y),'#d7f1feb0',1.8)
  }
  if(i===2&&s.balls.length>=2)path(...at(s.balls[0].x,s.balls[0].y,12),...at(s.balls[1].x,s.balls[1].y,12),gold,2)
  if(i===3&&ice(s))circle(...at(ice(s)===1?-layouts[s.level].pivot:layouts[s.level].pivot,863,36),35,cold)
  if(i===4)path(...at(-95,933),...at(-95+s.stress*95,933),danger,6)
  if(i===9)for(let d of [-1,1])path(...at(d*253,615),...at(d*253,615-(s.clock%960)/3),tide(s)?danger:cold,5)
 }
}
