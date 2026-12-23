// The final three seals. Only simulation time drives the path, guard and counter.
import {HZ,emit} from './physics.js'
export function enter(s){
 s.hunt=true;s.age=s.progress=s.cooldown=s.magic=s.cycle=s.axe=s.charge=0
 s.guard=0;s.parries=s.misses=0;s.strike=false
 for(let b of s.balls)if(b.orbit){
  b.vx=740*Math.cos(b.orbit+1.571);b.vy=740*Math.sin(b.orbit+1.571);b.orbit=0
 }
 emit(s,'wake',0,240,3)
}
export const windup=[2.5,2.4,2.2,2,2.3,2.2,2,2.6,1.9,2]
export function warning(s){
 return s.hunt&&!s.magic&&s.guard>=Math.round((windup[s.level]-.78)*HZ)
}
export function duelStep(s,cast){
 if(s.magic){s.magic--;return}
 const l=s.level
 if(cast&&!s.cooldown){
  s.pulses++
  if(warning(s)){
   s.magic=s.duration=Math.round(((l===8?5:4.4)+(s.frost?2:0))*HZ)
   s.guard=0;s.parries++;s.strike=true
   if(l===6)s.heat=Math.max(0,s.heat-22)
   emit(s,'pulse',s.targets[0].x,s.targets[0].y)
   return
  }
  s.cooldown=s.full=HZ
  emit(s,'wood',0,355,660)
 }
 s.guard++
 if(s.guard===Math.round((windup[l]-.78)*HZ))emit(s,'warn',s.targets[0].x,s.targets[0].y)
 if(s.guard>=Math.round(windup[l]*HZ)){
  s.guard=0;s.misses++;s.strike=false
  emit(s,'push',s.targets[0].x,s.targets[0].y)
  if(l===6)s.heat+=27
  if(l===8&&!--s.integrity){s.end='loss';s.reason='axe'}
  for(let b of s.balls){
   if(b.rail)continue
   let d=Math.sign(b.x)||1
   if(l===0)b.vx-=600*d
   if(l===1){b.vx=-d*780;b.vy=-350}
   if(l===2)s.lock=84
   if(l===3)b.vy=Math.max(770,b.vy+320)
   if(l===4)b.vx+=d*620
   if(l===5)b.vy+=720
   if(l===7)b.vy=-980
   if(l===8)b.vx*= -1
  }
  if(l===9)s.reverse=!s.reverse
 }
}
export function duelBuild(s,add){
 let t=s.age/HZ,l=s.level,n=s.progress,d=n%2?-1:1
 let X=Math.sin(t*1.6),Y=Math.cos(t*1.6),open=s.magic>0
 const body=(x,y,r=69)=>add(s,x,y,r,0,open,'beast')
 const shield=(x,y,r=31,kind='moon')=>add(s,x,y,r,s.targets.length,false,kind)
 switch(l){
 case 0: // a figure-eight and a reflected pair of spirit flames
  body(155*X,298+136*X*Y)
  for(let i of [-1,1])shield(i*(156+63*Y),493+34*i*X)
  break
 case 1:
  body(184*X,362+184*Y)
  shield(0,362,83,'shell')
  if(!open)shield(-184*X,362-184*Y,48,'shell')
  break
 case 2:
  body(139*Math.sin(t*2.4),214+130*Math.abs(Math.sin(t*3)))
  for(let i of [-1,1])shield(i*(171+45*Y),447,36,'bell')
  break
 case 3:
  body(181*X,264+74*Math.sin(t*3.2))
  for(let i of [-1,1])shield(i*132,448+i*56*Y,37,'sun')
  break
 case 4:
  body(145*d,290+114*Y)
  shield(-d*145,296,73,'peak')
  if(!open)shield(d*145,510,57,'peak')
  break
 case 5:
  body(d*164,280+95*X,64)
  shield(0,493,40,'whirl')
  break
 case 6:
  body(157*Y,339+166*X)
  for(let i of [-1,1])shield(i*149*X,339-i*149*Y,43,open?'ash':'flame')
  break
 case 7:
  body(156*X,s.cycle?440+57*Y:208+53*Y)
  for(let i of [-1,1])shield(i*154,s.cycle?204:469,46,s.cycle?'whirl':'ice')
  break
 case 8:
  body(175*X,open?278:385+120*Y,76)
  if(!open)shield(175*X,527+120*Y,49,'shield')
  break
 case 9:
  body(126*Y,500+143*X)
  shield(-126*Y,500-143*X,40,s.reverse?'sun':'moon')
 }
}
export function duelGoal(s,en){
 if(s.magic)return s.strike?(en?'Hit the beast!':'破防 · 撞击兽身'):(en?'Flip to strike again':'挥板回击，再撞兽身')
 if(s.cooldown)return en?'Too soon · wait':'出手太早 · 稍候'
 return warning(s)?(en?'Spirit NOW!':'现在唤灵反击！'):(en?'Spirit when ring turns red':'环变红时按唤灵')
}
