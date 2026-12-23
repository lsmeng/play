export const dt=1/120, clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), mix=(a,b,k)=>a+(b-a)*k
export const tunes=[
 {top:21,pull:18,gravity:19,boost:3,win:8,reel:16},
 {top:39,pull:34,gravity:31,boost:9,win:3,reel:28},
 {top:35,pull:9,gravity:29,boost:8,win:7,reel:22}
]
export function state(route,tune=2){
 return {route,tune,s:0,x:0,y:0,v:9,u:0,w:0,t:0,idx:0,anchor:null,last:-1,hold:false,ground:true,glide:false,chain:0,best:0,stars:0,score:0,falls:0,reason:'',wait:0,cp:0,win:false,peak:0,hits:0,casts:0,events:[],charge:0,dash:0,dashes:0,saveScore:0,taken:{},bonus:0,boost:0,branch:0,flash:0,passed:-1,sector:0,fire:0,ride:0,trigger:-1,kicks:0,ridden:0,auto:0}
}
export function gray(){
 let nodes=Array.from({length:14},(_,i)=>({i,s:19+39*i,x:i<2?0:Math.sin(i*1.7)*6,y:15,h:0,roof:i%3==0}))
 return {nodes,end:nodes.at(-1).s+20}
}
export function pos(n,t,side=0){
 if(n.lift)n={...n,y:n.y+Math.sin(t*1.68+n.i)*n.lift}
 if(n.wheel){
  let a=t*n.wheel+n.i
  n={...n,x:n.x+5*Math.cos(a),y:n.y+5*Math.sin(a),rise:n.wheel*Math.cos(a)}
 }
 if(n.watch)n={...n,x:n.white}
 if(side)return {...n,x:n.x+side*11,y:n.y+2,branch:side}
 return n
}
export function course(p){
 const n=p.route.nodes[p.idx-1]
 if(n?.drift&&p.s<n.drift.at(-1).s+8)return n
}
export function nextRing(p,stream=course(p)){
 return stream?.drift.find(h=>h.s>(p.ring||0))
}
export function target(p,dir=0){
 for(let i=Math.max(0,p.idx-1);i<p.route.nodes.length;i++){
  let n=p.route.nodes[i],a=pos(n,p.t),d=a.s-p.s
  if(d>40)break
  if(d<2||n.i<=p.last||p.ride>p.s)continue
  if(n.side&&(dir*n.side>.4||(p.x-n.x)*n.side>6)&&Math.abs(p.x-n.x-11*n.side)<16)a=pos(n,p.t,n.side)
  if(Math.abs(p.x-a.x)<(n.watch?26:21)&&a.y-p.y<34&&a.y-p.y>-3)return a
 }
}
export function sweet(p){let d=p.s-p.anchor.s;return d>=2&&d<=2+tunes[p.tune].win}
function event(p,name){p.events.push(name)}
export function fail(p,why){
 if(p.wait)return
 p.wait=.72;p.falls++;p.chain=0;p.reason=why;p.anchor=null;p.score=p.saveScore;p.charge=0;p.dash=0;event(p,'fail')
}
function respawn(p){
 let n=p.route.nodes[p.cp]
 Object.assign(p,{s:n.s-19,x:n.x,y:n.h,u:0,w:0,v:10,idx:n.i,last:n.i-1,fire:0,ride:0,trigger:n.i-1,ring:0,bell:0,gulf:0,duck:-1,slack:0,pump:0,sector:p.t,passed:n.i-1,boost:0,ground:true,glide:false,hold:false})
}
export function step(p,k){
 if(p.win)return
 p.t+=dt;p.dash=Math.max(0,p.dash-dt);p.boost=Math.max(0,p.boost-dt);p.flash=Math.max(0,p.flash-dt)
 if(p.wait>0){if((p.wait-=dt)<=0){p.wait=0;respawn(p)}return}
 const b=tunes[p.tune],ns=p.route.nodes,n=ns[p.idx]||ns.at(-1),dir=k.dir||0
 let h=n.h
 // A fresh push can lead the gold release by up to 120 ms.
 p.pump=k.push?((p.slack||0)>=.35?.12:Math.max(0,(p.pump||0)-dt)):0
 p.slack=k.push?0:Math.min(1,(p.slack||0)+dt)
 if(k.reset)return fail(p,'reset')
 if(k.hook&&!p.hold&&!p.anchor){
  let a=target(p,dir)
  if(a){
   p.anchor=a;p.branch=a.branch||0;p.last=a.i;p.casts++;p.ground=false
   p.len=Math.hypot(a.x-p.x,a.s-p.s,a.y-p.y)
   p.w=Math.max(p.w,p.y<h+2?4:-6)
   event(p,'hook')
  }
 }
 p.hold=!!(k.hook&&(p.hold||p.anchor))
 if(p.anchor?.zap&&p.anchor.s-p.s<8&&k.hook)return fail(p,'zap')
 if(p.anchor){
  let a=p.anchor=pos(ns[p.last],p.t,p.branch),d=p.s-a.s
  if(!k.hook||d>13){
   p.released=p.t;p.turn=p.u>2?-1:p.u< -2?1:p.last%2?1:-1
   p.roll=sweet(p)&&!a.span&&!a.kite&&(p.hits%4===0||!!p.branch)
   if(sweet(p)){
    p.v=Math.min(a.gale&&p.boost?44:b.top,p.v+b.boost);p.w=clamp(p.w+(p.tune===2?9:5),p.tune===2?15:9,19)
    p.chain++;p.best=Math.max(p.best,p.chain);p.hits++;p.score+=100*Math.min(8,p.chain)
    p.flash=.46;p.fire++;p.charge=Math.min(3,p.charge+1)
    if(a.rise>0){p.boost=1.7;p.v=41;p.w=19}
    if(a.wind&&k.dive){p.boost=1.3;p.v=41}
    if(p.branch){
     p.boost=2.7;p.v=42
     if(!p.taken[a.i]){p.stars++;p.taken[a.i]=true;p.score+=350}
    }
    if(p.pump>0&&!p.branch){
     p.boost=Math.max(p.boost,1.35);p.v=Math.max(p.v,40);p.pump=0
     p.pumped=p.t;event(p,'pump')
    }
    if(a.lift&&p.branch&&a.clock&&!p.bell){p.bell=2;event(p,'chime')}
    event(p,p.branch?'star':'perfect')
   }else{
    p.chain=0;p.v=Math.max(7,p.v*(d<2?.66:.32));p.w=clamp(p.w+2,3,11)
    if(a.zap&&d<=-8||a.ceiling&&k.dive){p.v=Math.max(27,p.v);p.w=a.zap?11:-7;p.score+=75};event(p,'loose')
   }
   p.anchor=null
  }
 }
 if(k.dash&&!p.pressed&&p.charge>=3&&!p.anchor){
  p.charge=0;p.dash=.78;p.boost=1.9;p.dashes++;p.v=44;p.w=8;event(p,'dash')
 }
 p.pressed=k.dash
 p.glide=!!(k.glide&&!p.anchor&&!p.ground&&!k.dive)
 let ax=dir*19,ay=-b.gravity,av=(k.push?15:8)-p.v
 av*=p.ground?2:.39
 if(p.anchor){
  const a=p.anchor,x=a.x-p.x,y=a.y-p.y,z=a.s-p.s,r=Math.hypot(x,y,z)||.01
  p.len=Math.max(p.tune===2?14:12,p.len-b.reel*dt)
  const pull=clamp((r-p.len)*65-(p.w*y+p.u*x+p.v*z)/r*9,0,125)
  ax+=x*1.65;ay+=pull*y/r;av+=pull*z/r+b.pull*(z>0?(k.push?1:.61):.26)
 }else if(p.glide){ay=Math.max(ay,(-3-p.w)*8);av-=2}
 const offset=p.s-n.s
 const prev=ns[n.i-1],grade=prev?.grade||0
 // Exchange speed for height. A downhill run carries through the release.
 let limit=p.boost?44:b.top
 if(grade&&offset<0&&!p.ground&&!p.ride){
  av-=grade*(p.boost?.55:2.55)
  if(grade<0)limit=Math.max(limit,Math.min(44,35-grade*1.1))
 }
 const stream=course(p)
 if(stream){
  let hoops=stream.drift
  // Tuck in for speed or flare the cloak for a tight bank. Keep the last
  // turn's inertia so the rider has to anticipate the reversal.
  ax=dir*(k.push?8:21)
  const aim=nextRing(p,stream)
  for(const hoop of hoops){
   if(p.s>=hoop.s&&(!p.ring||p.ring<hoop.s)){
    const miss=Math.abs(p.x-hoop.x)-1e-9
    const stance=hoop.low?k.dive:p.glide
    if(!p.dash&&(!stance||miss>6.25||stream.chute&&Math.abs(p.y-hoop.y)>5.5))
     return fail(p,hoop.low?'diveRing':'hoop')
    p.ring=hoop.s
    if(miss<=2.7&&stance){p.v=44;p.score+=300;event(p,'bullseye')}
    else event(p,'thread')
   }
  }
  if(stream.chute&&aim&&(p.glide||k.dive)){
   const line=aim.y+(aim.low?9:0)
   ay=(line-(k.dive?9:0)-p.y)*21-p.w*8
   av+=k.push?23:12;limit=44
  }else if(p.glide){
   ay=(stream.h+6-(p.s-stream.s)/18-p.y)*14-p.w*6
   av+=k.push?22:13;limit=44
  }
 }
 if(n.snow&&offset>=-27&&offset<6&&k.dive)p.duck=n.i
 if(p.gulf){
  if(p.glide||p.dash>0){p.gulf=0;event(p,'catch')}
  else if(p.s>=p.gulf)return fail(p,'gap')
 }
 if(n.wind&&offset>-29&&offset<5&&!k.dive){
  ax+=n.wind*1.32;av-=26;ay-=7
 }
 if(n.ceiling&&k.dive&&offset>-9&&offset<11){p.w=Math.min(p.w,-19);if(p.y<h-3)p.w=1}
 if(k.dive&&!p.ground&&!(stream?.chute&&nextRing(p,stream))){ay-=n.wind?14:39;av+=9}
 if(n.kite&&offset>0&&offset<13&&p.glide&&p.ride<p.s){
  p.ride=ns[n.i+1].s-31;p.ridden++;event(p,'ride')
 }
 if(p.ride&&p.s>p.ride)p.ride=0
 if(p.s<p.ride){
  if(!k.glide)p.ride=0
  else{ay=(n.h+6-p.y)*14-p.w*6;av+=25;p.boost=.7}
 }
 if(n.span&&offset>-10&&offset<12&&p.trigger<n.i){
  // Take the lip with the leading foot before the kick.
  let floor=n.h+1.51+Math.min(0,offset)*.68
  if(p.y<floor){p.y=floor;p.w=Math.max(0,p.w)}
  if(k.dive&&!p.anchor&&offset>0)p.w=Math.min(p.w,-12)
 }
 if(n.span&&offset>1&&offset<12&&k.dive&&!p.anchor&&p.trigger<n.i&&(p.y<n.h+2||offset>8)){
  p.y=Math.max(n.h+1.55,p.y)
  p.trigger=n.i;p.stamp=p.t;p.kicks++;p.w=23;p.boost=1.6;p.v=42;event(p,'kick')
 }
 if(offset>=11&&p.trigger<n.i){
  if(n.kite&&!p.ride)return fail(p,'kite')
  if(n.leap&&!(p.flash&&p.last===n.i)&&!p.dash&&!p.glide)p.gulf=n.s+25
  if(n.snow&&p.duck!==n.i&&!p.dash){
   if((p.x-n.x)*n.snow<4)return fail(p,'snow')
   p.boost=1.6;p.v=41;event(p,'slip')
  }
  if(n.gale){
   if(p.v<n.gale)return fail(p,'gale')
   event(p,'windgate')
  }
  if(n.lock){
   if(p.dash>0){p.score+=500;p.boost=2.2;p.v=44;event(p,'break')}
   else if((p.x-n.x)*n.lock<1.45)return fail(p,'cord')
  }
  if(n.span)return fail(p,'span')
  if(n.ceiling){
   if(p.y>n.h+n.ceiling)return fail(p,'tower')
   p.w=Math.max(17,p.w);event(p,'under')
  }
  if(n.watch&&(p.x-n.x)*n.watch<1)return fail(p,'watch')
  if(n.race&&p.t-p.sector>n.clock+(p.bell||0))return fail(p,'race')
  if(n.seal&&p.fire<n.quota)return fail(p,'seal')
  p.trigger=n.i
  if(n.race||n.seal){p.fire=p.bell=0;p.sector=p.t;event(p,'seal')}
 }
 p.u+=dt*(ax-p.u)*(dir?3:4)
 if(p.dash&&!p.anchor&&!k.dive){ay=(h+6-p.y)*13-p.w*6;av+=22}
 if(p.boost)av+=12;p.w=clamp(p.w+dt*ay,-34,24)
 p.v=clamp(p.v+dt*av,p.pumped===p.t?40:7,limit)
 p.peak=Math.max(p.peak,p.v)
 p.s+=p.v*dt;p.y+=p.w*dt;p.x+=p.u*dt
 p.ground=false
 let r=n.s-19
 if(n.roof&&p.s>=r-15&&p.s<r-7&&Math.abs(p.x-n.x)<8&&(p.w>0||p.anchor)&&p.y<h){
  p.y=Math.max(p.y,h-(r-7-p.s)*1.3);p.w=Math.max(p.w,4)
 }
 if(n.roof&&p.s>=r-7&&p.s<r+10&&Math.abs(p.x-n.x)<8&&p.y<h-9&&p.w<0&&!p.anchor)return fail(p,'drop')
 if(n.roof&&p.s>=r-7&&p.s<r+10&&Math.abs(p.x-n.x)<8&&p.y<=h){
  if(!p.anchor&&p.y<h-1.1&&p.w<-12)return fail(p,'drop')
  if(p.w<-2){p.stamp=p.t;event(p,'land')}
  p.ground=!p.anchor;p.y=h;p.w=Math.max(0,p.w)
 }
 // A mid-seal landing is safe to stand on, but replay needs all six lights.
 if(p.s>=r&&n.roof&&(!n.quota||n.i%6===0)&&p.y>h-5&&Math.abs(p.x-n.x)<16&&p.cp<n.i){p.cp=n.i;p.saveScore=p.score;event(p,"save")}
 if(p.s>=n.s&&p.passed<n.i){
  if(n.gate&&Math.abs(p.x-n.x)>n.width)return fail(p,'gate')
  p.passed=n.i
  if(n.gate){event(p,'gate');p.score+=50}
 }
 if(p.s>=n.s+13&&p.idx<ns.length-1)p.idx++
 if(p.y<h-17||Math.abs(p.x-n.x)>36)return fail(p,'drop')
 if(p.s>=p.route.end){p.win=true;event(p,'win')}
}
