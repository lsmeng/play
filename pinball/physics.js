import {layouts} from './layout.js'
export const HZ=240, R=14, feels=[
 // gravity, flip time, power, rails, damping
 [920,.105,.70,.65,.19],[1320,.052,.94,.83,.095],[1720,.032,1.2,.96,.036]]
export const rails=[]
for(let side of [-1,1]){
 let wall=[[0,18],[125,18],[205,42],[264,98],[289,180],[289,717],[263,779],[149,863]]
 for(let i=1;i<wall.length;i++)rails.push([side*wall[i-1][0],wall[i-1][1],side*wall[i][0],wall[i][1],9])
 rails.push([side*210,633,side*151,754,11,1],[side*151,754,side*213,720,10],[side*213,720,side*210,633,10])
}
export function fresh(seed=73,feel=1){
 return {seed,feel,t:0,score:0,left:5,balls:[],flip:[.45,.45,.45,.45],old:0,tilt:0,lock:0,charge:0,buff:0,combo:0,hot:0,hits:0,saves:0,pulses:0,nudges:0,out:0,fire:0,end:'',events:[],record:[]}
}
export function rand(s){s.seed=(Math.imul(1664525,s.seed)+1013904223)>>>0;return s.seed/4294967296}
export function ball(x,y,vx,vy){return {x,y,vx,vy,cool:0,still:0,touch:0}}
export function emit(s,k,x=0,y=400,n=1){s.events.push([k,x,y,n])}
export function points(s,x,y,n=100){
 // Farm protection. Four ordinary rebounds per objective, then only goals and skill shots.
 if(s.targets&&n<500){
  if((s.spent||0)>=4)return
  s.spent=(s.spent||0)+1
 }
 s.combo=s.hot?Math.min(12,s.combo+1):1;s.hot=HZ*2;n*=s.relics?.includes(3)?2:1;s.maxCombo=Math.max(s.maxCombo||0,s.combo);s.score+=n*s.combo
 emit(s,'pts',x,y,n*s.combo)
}
export function bat(i,a,short=0,l=0){
 let d=i%2?1:-1,up=i>1?-1:1,x=d*layouts[l].pivot,y=up===1?863:137
 return [x,y,x-d*(Math.abs(x)-29-short)*Math.cos(a),y+up*(Math.abs(x)-29-short)*Math.sin(a),13]
}
export function bounce(b,line,loss,omega=0,pow=1,boost=0){
 let [x,y,X,Y,r]=line,dx=X-x,dy=Y-y
 let t=Math.max(0,Math.min(1,((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy||1)))
 let u=b.x-x-t*dx,v=b.y-y-t*dy,z=u*u+v*v
 if(z>=(R+r)**2)return 0
 z=Math.sqrt(z)||.001;u/=z;v/=z
 b.x+=u*(R+r-z+.01);b.y+=v*(R+r-z+.01)
 let rel=b.vx*u+b.vy*v,imp=Math.min(1450,Math.max(-800,omega*t*(dx*v-dy*u)))
 if(rel>=imp)return 0
 let j=-rel*(1+loss)+Math.max(0,imp)*(1+loss)*pow+boost
 j=Math.max(j,imp-rel)
 b.vx+=j*u;b.vy+=j*v
 return imp-rel
}
export function step(s,m,game){
 if(s.end)return
 s.events.length=0
 const layout=layouts[s.level??0]
 const [grav,duration,power,rest,drag]=feels[s.feel],d=1/HZ,edge=m&~s.old
 if(m!==s.old)s.record.push(s.t,m)
 s.t++
 for(let k of ['hot','lock','buff'])if(s[k]>0)s[k]--
 s.tilt=Math.max(0,s.tilt-.28*d)
 if(!s.balls.length){
  // The newcomer's table fires on any press. A saved ball fires itself.
  const f=s.first
  if(f&&(edge&~24||f.auto&&s.t>=f.auto)){
   let b=ball(layout.launch,layout.start,0,0)
   b.vx=-540-440*(f.t0?.55:f.charge);b.vy=-720-270*(f.t0?.55:f.charge)-rand(s)*55
   if(f.t0){b.aim=HZ*4;b.sure=1}
   f.t0||=s.t;f.auto=0;b.rail=1;s.balls.push(b);s.fire=s.t;s.charge=0;emit(s,'launch',268,850,.6)
   m&=~3
  }
  else if(f);
  else if(m&4)s.charge=Math.min(1,s.charge+1.45*d)
  else if(s.old&4){
   let b=ball(layout.launch,layout.start,-540-440*s.charge,-720-270*s.charge-rand(s)*55)
   if(s.level===9){b.y=330;b.vy=340}b.rail=1;s.balls.push(b);s.fire=s.t;emit(s,'launch',268,850,s.charge);s.charge=0
  }
 }
 s.old=m
 if(s.lock)m=0
 else if((edge&24)&&s.balls.length){
  let f=edge&8?-1:1
  for(let b of s.balls){b.vx+=f*300;b.vy-=195}
  s.nudges++;s.tilt+=s.relics?.includes(2)?.5:1;emit(s,'push',f*250,650)
  if(s.tilt>2.55){s.lock=384;s.tilt=0;emit(s,'tilt')}
 }
 let count=s.level===9?4:2,geom=[]
 for(let i=0;i<count;i++){
  let a=s.flip[i],up=i>=2,sign=i%2?-1:1
  let next=m&(1<<(i%2))?Math.max(-.53,a-.98*d/duration):Math.min(.45,a+10*d)
  if(next<a&&a===.45)emit(s,'flip',-sign*layout.pivot,up?137:863)
  s.flip[i]=next;geom.push([bat(i,next,s.short,s.level),sign*(up?-1:1)*(next-a)*HZ])
 }
 if(!s.balls.length)return
 game?.before(s,edge&32&&!s.lock)
 let lines=game?game.lines(s):rails
 for(let b of s.balls){
  if(b.burnt)continue
  if(b.rail){ // follow the curved launch chute
   b.rail++;if(b.rail<94)continue
   delete b.rail
  }
  if(b.cool)b.cool--
  if(b.touch)b.touch--
  if(game?.force(s,b))continue
  b.vy+=(s.reverse?-1:1)*grav*d
  let damp=Math.min(1-d*drag,2110/(Math.hypot(b.vx,b.vy)||1))
  b.vx*=damp;b.vy*=damp;b.x+=b.vx*d;b.y+=b.vy*d
  for(let line of lines){
   let sling=line[5]&&!b.cool
   let j=bounce(b,line,rest,0,1,sling?340:0)
   if(j>95){
    if(sling){b.cool=40;points(s,b.x,b.y,30)}
    emit(s,sling?'rubber':'wood',b.x,b.y,j)
   }
  }
  // Arm a single precision shot only while a ball is actually cradled.
  const side=(b.x<0?0:1)+(s.reverse?2:0)
  const y=s.reverse?1000-b.y:b.y
  if(s.flip[side]<-.48&&y>792&&y<848&&Math.abs(Math.abs(b.x)-layout.pivot)<30&&Math.hypot(b.vx,b.vy)<72){
   b.held=(b.held||0)+1
   if(b.held>=43)b.ready=s.t+150
  }else b.held=0
  for(let [line,w] of geom){
   let j=bounce(b,line,w?.62:.28,w,power)
   if(j>65&&!b.touch){
    b.touch=13;emit(s,'brass',b.x,b.y,j)
    if(Math.abs(w)>8){if(s.first){b.aim=HZ*2;b.sure=0}s.hits++;s.buff=HZ*3;s.strike=true
     if(w*(line[2]-line[0])*(line[1]<500?-1:1)<0){
      b.precise=b.ready>=s.t?s.t+360:0;b.ready=0
      if(b.precise)emit(s,'draw',b.x,b.y)
     }}
   }
   if(j&&w===0&&Math.abs(b.vy)<80)b.vx*=(line[1]>500?line[3]<line[1]:line[3]>line[1])?.96:.999
  }
  if(game)game.contact(s,b)
  else for(let [x,y] of [[0,230],[-130,400],[130,400]]){
   if(bounce(b,[x,y,x,y,41],.92,0,1,390)){
    points(s,x,y);if(s.score>=4000)s.end='win'
   }
  }
  let cap=2110/Math.hypot(b.vx,b.vy);if(cap<1){b.vx*=cap;b.vy*=cap}
  if(Math.hypot(b.vx,b.vy)<32){if(++b.still>HZ*2&&!(m&3)){b.vx+=b.x>0?-200:200;b.vy=-300;b.still=0}}else b.still=0
  // Behind a flipper is the drain. A late gravity change cannot pull the ball behind a side rail.
  let endY=count===4?Math.max(1000-b.y,b.y):b.y
  if(endY>863&&Math.abs(b.x)>layout.pivot)b.y=990
  // A moving target, portal or sudden rise can place a centre outside a rail.
  if(endY<=863){
   let limit=Math.max(0,layout.width(b.y)-21)
   if(Math.abs(b.x)>limit){b.x=Math.sign(b.x)*limit;if(b.vx*b.x>0)b.vx*=-rest}
  }
  if(count===2&&b.y<36){b.y=36;b.vy=Math.abs(b.vy)}
 }
 if(s.level===3)s.balls=s.balls.filter(b=>!b.burnt)
 for(let i=0;i<s.balls.length;i++)for(let j=0;j<i;j++){
  let a=s.balls[i],b=s.balls[j],x=b.x-a.x,y=b.y-a.y,r=Math.hypot(x,y)
  if(!r||r>2*R||a.rail||b.rail)continue
  x/=r;y/=r;let f=Math.max(0,(a.vx-b.vx)*x+(a.vy-b.vy)*y)
  a.vx-=x*f;a.vy-=y*f;b.vx+=x*f;b.vy+=y*f
  a.x-=x*(R-r/2);b.x+=x*(R-r/2);a.y-=y*(R-r/2);b.y+=y*(R-r/2)
 }
 s.balls=s.balls.filter(b=>b.y<935&&b.y>65||s.level!==9&&b.y<=65)
 if(!s.balls.length&&!s.end){
  s.strike=false
  const gift=s.first&&s.t-s.first.t0<HZ*30
  if(gift||s.t-s.fire<HZ*5||s.ward){
   if(s.first)s.first.auto=s.t+110
   if(gift)s.first.gifts++
   if(!gift&&s.t-s.fire>=HZ*5)s.ward=false
   s.saves++;emit(s,'save')}
  else {s.out++;s.left--;emit(s,'drain');if(!s.left)s.end='loss'}
  s.hot=0
 }
}
export function pilot(s,skill=1){
 if(!s.balls.length)return s.charge<.48+(s.seed%47)*.01?4:0
 let mask=0
 for(let b of s.balls){
  if(b.rail)continue
  let y=s.reverse?1000-b.y:b.y,vy=s.reverse?-b.vy:b.vy
  let x=b.x+b.vx*.034
  if(y>764&&y<930&&vy>-100&&Math.abs(x)<183){
   if(y+vy*.034>879-Math.abs(x)*.32+(s.seed+s.hits*19)%21)mask|=x<0?1:2
   if(skill&&Math.abs(x)<24&&y>822&&s.tilt<1.35&&!(s.old&24))mask|=x<0?8:16
  }
 }
 return mask
}
