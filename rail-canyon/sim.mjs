// Surface coordinates x,z, height y. Velocities in board units per second.
export const dt=1/180,R=.235,speed=[4.8,6.5,8.5],rad=Math.PI/180
export const clip=(v,a,b)=>Math.max(a,Math.min(b,v))
export function rng(s){return ()=>((s=Math.imul(1664525,s)+1013904223>>>0)/4294967296)}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function part(type,x,z,a=0){return {type,x,z,a,p:1}}
export const tools=['rail','jump','wheel','leaf','mag','line','rope','jet','beat','gear','boat','flip']
export const period=2.15
export function sim(l){
 let pieces=l.pieces.map(p=>({...p,w:0,u:0,home:p.z,phase:p.phase||0})),s=pieces[0]
 for(let p of pieces){
 if(p.type==='rope')p.u=.97
 if(p.type==='line')p.tiles=Array.from({length:p.path?.length||7},()=>({u:p.leg<l.from?1.4:0,w:0}))
 if(p.type==='wheel'){
 p.water=[]
 if(l.sockets)p.socket=l.sockets.findIndex(q=>dist(q,p)<.48)
 }
 }
 const stops=pieces.filter(p=>p.type==='dock'||p.type==='cup'),from=l.from||0
 // The first machines pick up again from the dock where the chain broke.
 if(from){s=stops[from];for(let p of pieces)if(p.leg<from){if(p.type==='wheel')p.open=true;if(p.type==='star')p.on=true}}
 return {l,pieces,stops,t:0,x:s.x,z:s.z,y:0,vx:0,vz:0,vy:0,trail:[],index:from,wait:.25+(s.delay||0)*.2,status:'run',events:[],stars:0,tick:0,hits:0,keys:{},flight:0}
}
export function tick(b,held=false){
 if(b.status!=='run')return
 let {pieces,stops,l}=b,src=stops[b.index],goal=stops[b.index+1],need=goal.need
 b.t=++b.tick*dt
 function event(k,p=b,n=1){b.events.push({k,x:p.x,z:p.z,t:b.t,n})}
 function fail(s){b.status=s;event('fail')}
 function unlock(k,p=b){if(!b.keys[k])event('key',p);b.keys[k]=true}
 if(l.arcade){
 if(b.t>=45)return fail('time')
 b.wait=0
 b.vx+=(clip(b.dx||0,-1,1)*16-b.vx*1.46)*dt
 b.vz+=(clip(b.dz||0,-1,1)*16-b.vz*1.46-2.6)*dt
 }else if(b.t>60||b.flight>(l.first?1.9:5.2))return fail('time')
 const power=b.power=!!src.auto!==!!held
 for(let p of pieces){
 if(p.off)continue
 switch(p.type){
 case 'wheel':{
 // Water parcels accelerate in a sluice and transfer tangential momentum at the blade radius.
 if(p.socket===-1||p.tile!=null&&!p.open&&!pieces.some(o=>o.path&&o.leg===p.leg&&o.tiles[p.tile].u>1))break
 if((power||(!l.live&&!l.free))&&b.tick%4===0)p.water.push({y:1.82,v:0})
 for(let q of p.water){q.v+=14*dt;q.y-=q.v*dt
 if(q.y<.65&&!q.hit){p.w+=.039*Math.max(0,q.v-p.w*.58);q.hit=true}}
 if(p.water[0]?.y<0)p.water.shift()
 p.w*=.991;p.u+=p.w*dt
 if(p.tile!=null&&p.u>1.36&&!p.open){p.open=true;event('key',p)}
 if(p.u>1.36&&need==='wheel'&&(!l.sockets||p.socket===stops.slice(0,b.index+1).filter(q=>q.need==='wheel').length))unlock('wheel',p);break
 }
 case 'line':{
 if(p.path){
 p.tiles.forEach((f,i)=>{
 let [x,z,,j]=p.path[i]
 if(j>=0&&!f.u&&!f.w&&p.tiles[j].u>.42&&p.tiles[j].u<1.39){f.w=6;p.front=i;event('note',{x,z},i)}
 if(f.w>0||f.u>0){f.w+=23*Math.sin(f.u)*dt;f.u+=f.w*dt;if(f.u>1.4){f.u=1.4;f.w=0}}
 })
 break}
 let prev
 for(let f of p.tiles){
 if(prev&&prev.u>.46&&f.u<.01&&prev.w>0){f.w=prev.w*.78;prev.w*=.68;event('wood',p)}
 if(f.w>0||f.u>0){f.w+=23*Math.sin(f.u)*dt;f.u+=f.w*dt;if(f.u>1.4){f.u=1.4;f.w=0}}
 prev=f}
 if(prev.u>1.2&&need==='line')unlock('line',p)
 break}
 case 'rope':p.w+=(-9.4*Math.sin(p.u)-.06*p.w)*dt;p.u+=p.w*dt;break
 case 'gear':p.w*=.993;p.u+=dt*p.w;if(Math.abs(p.u)>.16)unlock('gear',p);break
 case 'cup':case 'dock':if(p.need==='boat')p.z=p.home+1.23*Math.sin(b.t*2.65+p.phase);break
 }
 }
 b.beat=Math.cos((b.t+goal.phase)*2*Math.PI/period)
 if(b.wait>0){
 b.x=src.x;b.z=src.z
 if(held&&need==='beat')return
 if(src.until&&pieces.some(o=>o.type===src.until&&o.leg===b.index-1&&!o.open))return
 b.wait-=dt
 if(b.wait>0)return
 let a=src.a*rad
 b.vx=Math.cos(a)*speed[src.p];b.vz=Math.sin(a)*speed[src.p]
 event('send',src,b.index)
 }
 b.flight+=dt
 let reverse=need==='flip'&&power
 if(reverse&&(b.inverted=(b.inverted||0)+dt)>=.36)unlock('flip')
 if(need==='leaf'&&power)b.vx+=dt*5.4
 b.vz+=(reverse?-3.7:2.6)*dt
 b.x+=b.vx*dt;b.z+=b.vz*dt
 if(b.y>0||b.vy>0){b.vy-=19*dt;b.y+=b.vy*dt;if(b.y<=0){b.y=b.vy=0;event('land')}}
 if(!(b.tick%5))b.trail.push([b.x,b.z,b.y])
 function collide(nx,nz,d,e=.78,p=null,arm=0){
 if(d>=0)return
 b.x-=nx*d;b.z-=nz*d
 const v=b.vx*nx+b.vz*nz-(p?p.w*arm:0)
 if(v>=0)return
 const j=-(1+e)*v/(1+(p?arm*arm/3:0))
 b.vx+=j*nx;b.vz+=j*nz
 if(p)p.w-=arm*j/3
 if(v<-.7){b.hits++;event('tap',b,Math.min(2,-v/5))}
 return true
 }
 const X=8.7-R,Z=5-R
 collide(1,0,b.x+X);collide(-1,0,X-b.x);collide(0,1,Z+b.z);collide(0,-1,Z-b.z,.42)
 for(let p of pieces){
 if(p.off)continue
 let x=b.x-p.x,z=b.z-p.z,d=Math.hypot(x,z)||1e-6,a=p.a*rad,c=Math.cos(a),s=Math.sin(a)
 switch(p.type){
 case 'dock':case 'cup':
 if(goal===p&&(!b.closest||d<b.closest.d)){
 // Track the actual closest approach for diagnostics, including moving docks.
 b.closest={d,x,z,y:b.y}
 }
 if(goal===p&&d<.64&&b.y<.34){
 if(l.arcade&&pieces.some(q=>q.type==='star'&&!q.on))break
 if(need==='beat'&&b.beat<.34)return fail('beat')
 if(need==='jet'&&Math.hypot(b.vx,b.vz)<8.85)return fail('slow')
 if(need&&need!=='beat'&&need!=='boat'&&!b.keys[need])return fail(need)
 if(p.until&&pieces.some(o=>o.path&&o.leg===p.leg-1&&!o.on))return fail('line')
 b.x=p.x;b.z=p.z;b.vx=b.vz=b.y=b.vy=0
 b.closest=null;b.index++;event('ring',p,b.index);b.keys={};b.flight=0;b.inverted=0
 if(p.type==='cup'){b.status='win';event('win',p);return}
 if(p.halt){b.status='gap';return}
 b.wait=.44+(p.delay||0)*.2;return
 }break
 case 'star':if(d<.56&&!p.on){p.on=true;b.stars++;event('star',p)}break
 case 'pit':if(d<.66&&b.y<.09)return fail('pit');break
 case 'peg':if(b.y<.55)collide(x/d,z/d,d-R-.36,1.03);break
 case 'gear':case 'rail':{
 if(b.y>.32)break
 let gear=p.type==='gear'
 if(gear){c=Math.cos(a+p.u);s=Math.sin(a+p.u)}
 let u=clip(c*x+s*z,-1.25,1.25),h=x-c*u,k=z-s*u,r=Math.hypot(h,k)||1e-6
 if(collide(h/r,k/r,r-R-.115,.85,gear?p:null,u*(c*k-s*h)/r)&&!gear)unlock('rail',p)
 break}
 case 'rope':{
 let dx=1.74*Math.sin(p.u),dz=1.74*Math.cos(p.u),r=Math.hypot(x-dx,z-dz)||.001
 if(b.y<.55&&collide((x-dx)/r,(z-dz)/r,r-R-.34,.94,p,(dz*x-dx*z)/r))unlock('rope',p)
 break}
 case 'jump':if(d<.59&&!p.on&&b.y===0&&c*b.vx+s*b.vz>=Math.hypot(b.vx,b.vz)*Math.cos(35*rad)){b.vy=4.65;event('launch');p.on=true;unlock('jump',p)}break
 case 'leaf':if(d<.57&&power)unlock('leaf',p);break
 case 'line':if(d<.61&&!p.on&&b.y<.34){p.on=true;p.tiles[0].w=Math.max(p.path?6:4,Math.hypot(b.vx,b.vz)*1.1);b.vx*=.95;b.vz*=.95;event('wood',p)}break
 case 'jet':if((power||(!l.live&&!l.free))&&d<.86){b.vx+=dt*24*c;b.vz+=dt*24*s;unlock('jet',p)}break
 case 'mag':if((power||(!l.live&&!l.free))&&d<3.5&&d>.01){let f=dt*18/((d*d+.36)*d);b.vx-=x*f;b.vz-=z*f;if(d<1.95)unlock('mag',p)}break
 }
 }
 if(!l.arcade&&b.z>4.74&&Math.abs(b.vz)<.13&&Math.abs(b.vx)<.12)return fail('stall')
}
export function run(l,key=()=>false,limit=60.1){let b=sim(l);while(b.status==='run'&&b.t<limit)tick(b,key(b));return b}
