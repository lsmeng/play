// The first minute. One shovel of embers, a dark street, then a second fire that only one side can have.
import * as T from './three.core.js'
import {oak,iron,wood,paper} from './build.mjs'
import {rand} from './game.mjs'
const V=(x,y,z)=>new T.Vector3(x,y,z),ease=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)},clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v))
const pots=[V(20.4,1.42,-9.5),V(-24.9,1.42,22.2),V(-1.9,1.42,22.2)] // mill quay, gardens, works
function paint2d(w,h,fn){let el=document.createElement('canvas');el.width=w;el.height=h;fn(el.getContext('2d'),w,h);let t=new T.CanvasTexture(el);t.colorSpace=T.SRGBColorSpace;return t}
export function stage({root,mat,glow,aura,sprite,panes,batch,awake,lamps,north,south}){
 const g=new T.Group();g.visible=false;root.add(g)
 const own=(tex,w,h,c,add)=>{let o=sprite(tex,0,0,0,w,h,c,add);g.add(o);return o}
 const tongue=paint2d(96,144,(c,w,h)=>{
 for(let k=0;k<34;k++){let u=k/33,y=h*(.8-.66*u),r=w*.33*Math.sin(Math.PI*Math.min(1,.42+u*.58))+1,q=c.createRadialGradient(w/2,y,0,w/2,y,r)
 q.addColorStop(0,'rgba(255,'+Math.round(236-90*u)+','+Math.round(170-130*u)+',.3)');q.addColorStop(1,'rgba(255,90,10,0)');c.fillStyle=q;c.fillRect(0,0,w,h)}
 })
 const fires=[]
 function flame(size){
 let list=[0,1,2].map(k=>own(tongue,1,1,[0xffffff,0xffb55c,0xff7a2c][k])),halo=own(aura,1,1,0xff7a28)
 let f={at:V(0,0,0),on:0,want:0,size,list,halo};fires.push(f);return f
 }
 // Iron baskets: cold logs on a tripod, the same shape everywhere, so one glance says what they are for.
 const b=batch(g,mat)
 for(const {x,y,z} of pots){
 for(let k=0;k<3;k++){let a=k*2.09+.5;b.beam(x+Math.cos(a)*.62,y,z+Math.sin(a)*.62,x+Math.cos(a)*.3,y+1.5,z+Math.sin(a)*.3,.1,iron)}
 b.cone(x,y+1.45,z,.46,.74,.62,iron,10);b.cone(x,y+1.78,z,.8,.8,.1,0x4c5561,10)
 for(let k=0;k<5;k++)b.box(x+(k%2-.5)*.24,y+1.86+k*.06,z+(k%3-1)*.2,1.02,.19,.2,k%2?wood:oak,.12*(k-2),k*1.27)
 b.cone(x,y+.03,z,.95,.8,.08,paper,9)
 }
 b.finish()
 const lit=pots.map(p=>{let f=flame(1.75);f.at.set(p.x,p.y+2.02,p.z);return f})
 // The shovel in your hand
 const hand=new T.Group();g.add(hand)
 const pan=batch(hand,mat),hot=batch(hand,new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(1.05)}))
 pan.box(0,-.14,0,.95,.07,.8,iron);for(let j of [-1,1])pan.box(j*.47,-.02,0,.06,.26,.8,iron);pan.box(0,-.02,-.4,.95,.26,.06,iron)
 pan.beam(0,-.1,.4,.5,-1.25,3.2,.09,wood)
 for(let k=0;k<9;k++)hot.box((k%3-1)*.25,.02+.1*(k%2),(Math.floor(k/3)-1)*.22,.25,.2,.23,[0xff5a1c,0xff8a2c,0xffb84e][k%3],k,k*2)
 pan.finish();hot.finish(false)
 const palm=flame(.8)
 // Breadcrumbs from the hand to the basket
 const trail=Array.from({length:10},()=>own(aura,.5,.5,0xffb765))
 const sparks=Array.from({length:46},()=>({o:own(aura,.2,.2,0xffa03c),v:V(0,0,0),life:0}))
 function burst(p){sparks.forEach((q,k)=>{q.o.position.copy(p);let a=rand(k,3)*6.28,r=.6+rand(k,5)*2.6;q.v.set(Math.cos(a)*r,3+rand(k,9)*5.5,Math.sin(a)*r);q.life=.7+rand(k,4)*1.1})}
 // People at the windows: they get up when the glass turns warm.
 const shapes=[(c)=>{head(c,32,30,12);body(c,32,96,21)},(c)=>{head(c,24,48,10);body(c,24,96,15);head(c,46,58,8);body(c,46,96,12)},(c)=>{head(c,28,28,11);body(c,28,96,19);head(c,43,50,8)},(c)=>{head(c,30,32,12);body(c,30,96,20);c.lineWidth=8;c.lineCap='round';c.beginPath();c.moveTo(42,56);c.lineTo(53,40);c.lineTo(50,22);c.stroke()}]
 function head(c,x,y,r){c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 function body(c,x,y,r){c.beginPath();c.moveTo(x-r,y);c.quadraticCurveTo(x-r,y-46*r/21,x,y-52*r/21);c.quadraticCurveTo(x+r,y-46*r/21,x+r,y);c.fill()}
 const folk=shapes.map((fn,kind)=>{
 let list=[]
 panes.forEach((row,ward)=>row.forEach(([x,y,z],k)=>{
 let q=rand(k+ward*41,77),want=q<.62?Math.floor(q/.62*4):-1
 if(ward===3&&want>=0)want=1
 if(want===kind)list.push({p:V(x,y,z),ward,k,up:0})
 }))
 let m=new T.InstancedMesh(new T.PlaneGeometry(.66,.99),new T.MeshBasicMaterial({map:paint2d(64,96,c=>{c.fillStyle=c.strokeStyle='#fff';fn(c)}),color:0x2a0f08,transparent:true,depthWrite:false,side:T.DoubleSide}),Math.max(1,list.length))
 m.frustumCulled=false;g.add(m);return {m,list}
 })
 // Those who lost the draw walk over the bridge with lanterns.
 const line=[];const walk=new T.Group();walk.visible=false;root.add(walk)
 for(let k=0;k<9;k++){
 let o=new T.Group();walk.add(o);let q=batch(o,mat),l=batch(o,glow),c=[0x7a4a3c,0x34486a,0x8a4438,0x3a5c66][k%4],s=k%3===1?.68:1
 q.cone(0,.94*s,0,.35*s,.21*s,.93*s,c,7);q.cone(0,1.55*s,0,.2*s,.16*s,.39*s,0xc99a7c,7);q.cone(0,1.74*s,0,.25*s,.1*s,.2*s,c,8)
 for(let j of [-1,1])q.box(j*.126*s,.36*s,0,.15*s,.67*s,.2*s,iron)
 l.box(.42,.95*s,.1,.26,.34,.26,0xffc060);q.finish();l.finish(false)
 let halo=sprite(aura,.42,1,.1,2.6,2.6,0xff9a3c);o.add(halo);line.push(o)
 }
 const m4=new T.Matrix4(),q4=new T.Quaternion(),home=lamps[5].position.clone(),eye=V(0,0,0),aim=V(0,0,0),ray=V(0,0,0),tmp=V(0,0,0),goal=V(0,0,0)
 let phase='',t=0,clock=0,still=false,ptr=null,fly=-1,at=[0,0],saved=-1,path=null,walked=0,say=()=>{},flicker=0,near=-1
 const out={eye,aim,hot:[0,0,0,0,0,0],dark:1,fog:.012,fov:39,held:i=>i===5&&hand.visible}
 function to(p){phase=p;t=0;say(p)}
 function rest(a){return a<1?[-.42,-.5]:[-.46,-.42]}
 function light(i){
 lit[i].want=1;burst(lit[i].at);hand.visible=false;ptr=null;fly=-1;palm.want=palm.on=0;lamps[5].position.copy(home)
 let v=(i?south:north).value,p=pots[i];v.set(p.x,p.y+2,p.z,0)
 if(!i)to('spread')
 else{
 saved=i+2;let left=7-saved
 // Out of the back door, along the quay, over the bridge, to the hospice.
 path=road(left)
 walked=left===3?12:-3.5;to('cross')
 }
 }
 function road(left){return [left===3?V(-23,1.45,8.75):V(-3.2,1.45,10.6),left===3?V(-3,1.45,8.9):V(-1.6,1.45,9),V(0,1.52,8),V(0,1.52,-8),V(.4,1.45,-9.4),V(1.04,1.45,-11.8)]}
 function route(d){
 if(d<0)return null
 for(let k=1;k<path.length;k++){let l=path[k-1].distanceTo(path[k]);if(d<l){tmp.copy(path[k]).sub(path[k-1]);return [V(0,0,0).lerpVectors(path[k-1],path[k],d/l),Math.atan2(tmp.x,tmp.z)]}d-=l}
 return null
 }
 function march(dt){
 if(!path)return
 walked+=dt*3.3;let any=false
 line.forEach((o,k)=>{let r=route(walked-k*1.75-(k%3)*.3);o.visible=!!r;if(r){any=true;o.position.copy(r[0]);o.position.y+=Math.abs(Math.sin(walked*2.1+k))*.07;o.position.x+=(k%2-.5)*.7;o.rotation.y=r[1]}})
 walk.visible=any;if(!any&&walked>40)path=null
 }
 const poses=a=>{
 let far=Math.max(1,1.65/a),tall=a<1.1
 return {
 first:tall?[V(24.5,4,6.5),V(20.4,4.2,-12),52]:[V(26.6,3.7,2.4),V(19,3.9,-12),39],
 street:tall?[V(23,6.6,9),V(6,8,-16),60]:[V(23,6.3,5),V(1,7,-16),39],
 pick:tall?[V(-13.4,46,60),V(-13.4,-2,13),60]:[V(-12.4,25,43),V(-12.4,2.6,15),39],
 cross:tall?[V(-26,15,4),V(1,1,-1),56]:[V(-21,9.5,3.4),V(2,2.4,-2.2),41],
 over:[V(0,50*far,64*far),V(0,3,0),39]}
 }
 function between(p,q,u,lift=0){eye.lerpVectors(p[0],q[0],u);aim.lerpVectors(p[1],q[1],u);eye.y+=Math.sin(u*Math.PI)*lift;out.fov=p[2]+(q[2]-p[2])*u}
 const screen=(p,cam)=>{ray.copy(p).project(cam);return [ray.x,ray.y]}
 const gap=(p,q,a)=>Math.hypot((p[0]-q[0])*a,p[1]-q[1])
 function frame(dt,time,cam){
 const a=cam.aspect,P=poses(a);t+=dt;clock+=dt
 let H=out.hot,sway=still?0:1
 if(phase==='first'){
 between(P.first,P.first,0);eye.x+=Math.sin(clock*.4)*.18*sway;out.dark=.97;out.fog=.012;H.fill(0)
 }else if(phase==='spread'){
 let v=north.value;v.w=still&&t>.3?200:t<.25?t*8:2+(t-.25)*9+(t-.25)**2*4.2
 H[2]=+(v.w>4);H[1]=+(v.w>25);H[0]=+(v.w>47)
 between(P.first,P.street,still?1:ease((t-.5)/3.6));eye.x-=Math.max(0,t-3.6)*.35*sway;eye.y+=Math.max(0,t-3.6)*.1*sway
 out.dark=.97-.5*ease((t-.3)/4);out.fog=.011
 if(t>6.4)to('pick')
 }else if(phase==='pick'){
 let u=still?1:ease(t/2.6)
 let from=[V(P.street[0].x-1,P.street[0].y+.3,P.street[0].z),P.street[1],P.street[2]];between(from,P.pick,u,17)
 north.value.w=220;H[0]=H[1]=H[2]=1;out.dark=.47+.2*u;out.fog=.011-.005*u
 flicker=.13+.05*Math.sin(clock*9)*Math.sin(clock*3.7)
 if(t>1.5&&!hand.visible&&!lit[1].want&&!lit[2].want){hand.visible=true;at=rest(a)}
 H[3]=flicker+(near===1?.22:0);H[4]=flicker+(near===2?.22:0)
 }else if(phase==='cross'){
 let u=still?1:ease((t-1.1)/2.2),left=7-saved
 between(P.pick,P.cross,u,9);south.value.w=t<.2?t*8:1.6+(t-.2)*8+t*t*2
 H[saved]=1;H[left]=t<.7?.13:t<1.9?.13*(Math.sin(clock*23)>.1?1-(t-.7)/1.2:.2):0
 out.dark=.67-.1*u;out.fog=.006;march(dt)
 if(t>5.6){let w=ease((t-5.6)/1.5);between(P.cross,P.over,still?1:w,6)}
 if(t>7.1){phase='';g.visible=false;hand.visible=false;north.value.w=south.value.w=1e6;lamps[5].position.copy(home);say('done')}
 }
 // Hand
 let aims=phase==='first'?[0]:phase==='pick'&&t>1.7?[1,2]:[]
 near=-1
 if(hand.visible&&aims.length){
 let spots=aims.map(i=>screen(lit[i].at,cam)),r=rest(a),want=fly>=0?screen(lit[fly].at,cam):ptr||[r[0]+Math.sin(clock*1.3)*.012*sway,r[1]+Math.sin(clock*2.1)*.014*sway]
 let k=1-Math.exp(-dt*(fly>=0?6:ptr?18:5));at=[at[0]+(want[0]-at[0])*k,at[1]+(want[1]-at[1])*k]
 let best=0;spots.forEach((s,j)=>{if(gap(at,s,a)<gap(at,spots[best],a))best=j})
 let d=gap(at,spots[best],a),span=gap(r,spots[best],a),goalDepth=lit[aims[best]].at.distanceTo(eye),restDepth=phase==='first'?7.5:15
 let depth=restDepth+(goalDepth-restDepth)*clamp(1-d/span)
 ray.set(at[0],at[1],.5).unproject(cam).sub(cam.position).normalize();hand.position.copy(cam.position).addScaledVector(ray,depth)
 hand.scale.setScalar(phase==='first'?1:depth/17);hand.rotation.set(.25,.35+Math.sin(clock*1.7)*.05,0)
 palm.at.copy(hand.position);palm.at.y+=.12*hand.scale.x;palm.want=1;palm.size=.95*hand.scale.x
 lamps[5].position.copy(hand.position);lamps[5].position.y+=phase==='first'?.7:1.9;lamps[5].intensity=(phase==='first'?34:48)*(1+.12*Math.sin(clock*11)+.08*Math.sin(clock*17));lamps[5].distance=phase==='first'?15:24
 if(d<.3)near=aims[best]
 if(phase==='first'?d<.13:fly>=0&&d<.07)light(aims[best])
 // crumbs
 let to3=lit[fly>=0?fly:aims[best]].at
 trail.forEach((o,j)=>{
 let many=aims.length>1,u=many?(j%5+1)/6:(j+1)/11,q=many?lit[aims[j<5?0:1]].at:to3
 o.position.lerpVectors(palm.at,q,u);o.position.y+=Math.sin(u*Math.PI)*(many?2.6:1.1)
 let beat=Math.max(0,1-Math.abs(((clock*.62+.02)%1)*1.35-u)*4.5),size=(many?.8:.34)
 o.scale.setScalar(size*(1+beat*1.5));o.material.opacity=ptr&&!many||fly>=0?.12:.34+.66*beat;o.visible=true
 })
 }else trail.forEach(o=>o.visible=false)
 if(!hand.visible)palm.want=palm.on=0
 for(const f of fires){
 f.on+=(f.want-f.on)*Math.min(1,dt*9);let s=f.size*f.on
 f.list.forEach((o,k)=>{o.visible=f.on>.02;let w=1+.16*Math.sin(clock*(11+k*4)+k*2+f.at.x);o.scale.set(s*(1.1-.2*k)*(1+.1*Math.sin(clock*13+k)),s*(1.75-.25*k)*w,1);o.position.set(f.at.x+(k-1)*.2*s*(k?1:0)+Math.sin(clock*8+k*2)*.05*s,f.at.y+.52*s*w,f.at.z+.02*k);o.material.opacity=.95-.2*k})
 f.halo.visible=f.on>.02;f.halo.position.copy(f.at);f.halo.position.y+=.5*s;f.halo.scale.setScalar(s*4.6);f.halo.material.opacity=.72+.08*Math.sin(clock*10)
 }
 for(const q of sparks){q.life-=dt;q.o.visible=q.life>0;if(q.life>0){q.v.y-=dt*4.2;q.o.position.addScaledVector(q.v,dt);q.o.material.opacity=Math.min(1,q.life*1.6)}}
 for(const {m,list} of folk){
 list.forEach((f,i)=>{
 let on=awake(f.p,3)*H[f.ward]>.5||f.ward>2&&phase==='pick'&&near===f.ward-2&&f.k%2===0
 f.up+=((on?1:0)-f.up)*Math.min(1,dt*3.2)
 let s=Math.max(.001,f.up);goal.set(f.p.x+Math.sin(clock*.9+f.k*2)*.05,f.p.y-.6+.495*s,f.p.z+.147)
 m4.compose(goal,q4,tmp.set(f.k%2?1:-1,1,1).multiplyScalar(1).setY(s));m.setMatrixAt(i,m4)
 })
 m.count=list.length;m.instanceMatrix.needsUpdate=true
 }
 return out
 }
 return {
 frame,march,get phase(){return phase},get saved(){return saved},get age(){return t},
 start(cb,calm){say=cb;still=calm;g.visible=true;walk.visible=false;path=null;saved=-1;fly=-1;ptr=null;clock=0;at=[-.46,-.42];lit.forEach(f=>f.want=f.on=0);north.value.set(0,0,0,0);south.value.set(0,0,0,0);hand.visible=true;to('first')},
 stop(){phase='';g.visible=walk.visible=hand.visible=false;path=null;north.value.w=south.value.w=1e6;lamps[5].position.copy(home);lamps[5].distance=15},
 point(x,y){if(hand.visible)ptr=[x,y]},
 drop(cam){ // let go: near a basket lights it, anywhere else the coals come back to you
 let n=near;ptr=null;if(phase==='pick'&&n>0)light(n);return n},
 give(i){if(phase==='first'&&i===0||phase==='pick'&&i>0)fly=i},
 homeward(left){path=road(left).reverse();walked=0},
 hurry(){if(phase==='spread'&&t>2.4&&t<6)t=6.4;if(phase==='cross'&&t>1.6&&t<5.6)t=5.6},
 spot(i){return lit[i].at},near(){return near}
 }
}
