import * as T from './lib/three.core.js'
import {ground,shrine,street,keeper,beast,spirit,grain,post,canvasMap} from './art.js'
import {clamp,pi,TAU,pt,sq,ready,knotReady} from './game.js'
let {sin,cos}=Math
export async function renderer(canvas){
 if(navigator.gpu&&!location.search.includes('gl=1'))try{
 let {WebGPURenderer}=await import('./lib/three.webgpu.js'),r=new WebGPURenderer({canvas,antialias:true})
 await r.init();return r
 }catch(e){console.warn(e)}
 let {WebGLRenderer}=await import('./lib/three.module.js')
 return new WebGLRenderer({canvas,antialias:!matchMedia('(pointer:coarse)').matches,powerPreference:'high-performance'})
}
export function scene(r){
 let world=new T.Scene(),cam=new T.PerspectiveCamera(46,1,.2,170),tmp=new T.Object3D(),v=new T.Vector3(),C=new T.Color()
 let fog=new T.FogExp2(0x183148,.023);world.fog=fog;world.background=fog.color
 let sky=new T.HemisphereLight(0xd5ebff,0x87675a,1.45),moon=new T.DirectionalLight(0xa5daff,2.16),torch=new T.PointLight(0xff9e40,72,10,1.72)
 moon.position.set(-6,12,-8);world.add(sky,moon,torch)
 let map=grain();map.wrapS=map.wrapT=T.RepeatWrapping
 let silk=new T.MeshStandardMaterial({vertexColors:true,map,roughness:.76,metalness:.03,side:T.DoubleSide})
 let mobMat=new T.MeshLambertMaterial({vertexColors:true,map,side:T.DoubleSide})
 let floor=new T.Mesh(new T.PlaneGeometry(64,64),new T.MeshStandardMaterial({roughness:.61,metalness:.095}))
 floor.rotation.x=-pi/2;world.add(floor)
 let actor=new T.Mesh(keeper(),silk),boss=new T.Mesh(beast(0),silk),double=actor.clone();double.material=new T.MeshBasicMaterial({color:0x7fdedb,transparent:true,opacity:.38})
 world.add(actor,boss,double)
 let rim=new T.Mesh(actor.geometry,new T.MeshBasicMaterial({color:0xffef94,side:T.BackSide,fog:false,depthWrite:false}))
 world.add(rim)
 let silkHero=silk.clone();silkHero.emissive.set(0x462310);actor.material=silkHero
 let contact=canvasMap(96,c=>{
 let g=c.createRadialGradient(48,48,3,48,48,48)
 g.addColorStop(0,'#000e');g.addColorStop(.53,'#000a');g.addColorStop(1,'#0000')
 c.fillStyle=g;c.fillRect(0,0,96,96)})
 let halo=canvasMap(128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);for(let [x,a] of [[0,1],[.12,.71],[.3,.29],[.61,.071],[1,0]])g.addColorStop(x,'rgba(255,255,255,'+a+')');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let pools=[]
 function pool(geo,max,opt){
 let obj=new T.InstancedMesh(geo,opt.isMaterial?opt:new T.MeshBasicMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,...opt}),max)
 obj.frustumCulled=false;obj.instanceMatrix.setUsage(T.DynamicDrawUsage);/*again+*/obj.instanceColor=new T.InstancedBufferAttribute(new Float32Array(max*3).fill(1),3);/*again-*/world.add(obj);pools.push(obj)
 obj.addOne=(x,y,z,w,h=w,d=w,c=0xffffff,ry=0,rx=0,rz=0)=>{
 if(obj.count>=max)return
 tmp.position.set(x,y,z);tmp.scale.set(w,h,d);tmp.rotation.set(rx,ry,rz,'YXZ');tmp.updateMatrix()
 obj.setMatrixAt(obj.count,tmp.matrix);obj.setColorAt(obj.count++,C.set(c))
 }
 return obj
 }
 let troops=Array.from({length:5},(_,i)=>pool(spirit(i),i?240:1600,mobMat))
 let sh=pool(new T.PlaneGeometry(1,1),2000,{color:0x000000,map:contact,opacity:.93,fog:false}),
 glow=pool(new T.PlaneGeometry(1,1),960,{map:halo,blending:T.AdditiveBlending,opacity:.78,fog:false}),
 ring=pool(new T.RingGeometry(.974,1,80),440,{opacity:.91}),
 disk=pool(new T.CircleGeometry(1,48),220,{opacity:.26}),
 line=pool(new T.BoxGeometry(),400,{opacity:.94}),
 wash=pool(new T.BoxGeometry(),110,{opacity:.22}),
 drop=pool(new T.OctahedronGeometry(),700,{transparent:false,depthWrite:true}),
 chip=pool(new T.BoxGeometry(),2500,{opacity:.96}),
 star=pool(new T.PlaneGeometry(1,1),1400,{map:halo,blending:T.AdditiveBlending,fog:false})
 // Curled strokes taper to different tips as the flame rises.
 let tongues=Array.from({length:5},(_,i)=>pool(new T.PlaneGeometry(),550,{map:canvasMap(128,c=>{
 let g=c.createLinearGradient(0,0,0,-124)
 for(let [h,col] of [[0,'#ff841100'],[.14,'#fff8b8'],[.4,'#ffbf31'],[.68,'#ff5513c0'],[1,'#ff410610']])g.addColorStop(h,col)
 c.fillStyle=g
 for(let j=-1;j<=1;j++){
 c.save();c.translate(64+j*23,128);c.scale(.9,j===0?1:.52+.26*sin(i+j))
 c.beginPath();c.moveTo(-23,-3);c.bezierCurveTo(-44,-47,17,-78,-11+sin(i*2+j)*33,-126)
 c.bezierCurveTo(46,-69,2,-72,11,-38);c.quadraticCurveTo(23,-51,24,-65)
 c.bezierCurveTo(45,-1,4,6,-23,-3);c.fill();c.restore()
 }
 }),fog:false}))
 function kindle(x,z,t,i,size=1){
 let k=(t*1.38+i*.618)%1,h=size*(1.4+.55*sin(t*9+i)+.5*sin(t*6.1+i*71)),w=.53*size*(1+sin(i)*.3)
 x+=.21*sin(i*71+t*4);z+=.21*cos(i*13+t*2)
 tongues[Math.floor(t*12+i)%5].addOne(x,h*.38+.08,z,w,h,1,0xffffff,0,cam.rotation.x,.22*sin(t*5+i))
 if(i%3===0)firelight(x,.38,z,2.4*size,0xff5519)
 chip.addOne(x+.42*sin(i+k*4),.32+k*1.67*size,z,.065*(1-k),.17*(1-k),.045,0xffb643,0,0,.66*sin(i))
 }
 let token=new T.Mesh(shrine(0),silk);world.add(token)
 let walls=new T.Group(),lights=[],night=-1
 world.add(walls)
 function build(n){
 night=n
 token.geometry.dispose();token.geometry=shrine(n);floor.material.roughness=[1,5,7].includes(n)?.485:.61
  for(let a of walls.children)a.geometry.dispose()
 walls.clear();lights=[];floor.material.map?.dispose();floor.material.map=ground(n);floor.material.needsUpdate=true
 boss.geometry.dispose();boss.geometry=beast(n)
 let [house,lamps]=street(n),pole=post()
 function place(g,a,d,y=0,k=1){
 let o=new T.Mesh(g,silk);o.userData.outer=d>=30;o.userData.post=d<30
 o.position.set(d*sin(a),y,d*cos(a));o.rotation.y=pi+a;o.scale.setScalar(k);walls.add(o);o.updateMatrixWorld()
 return o
 }
 if(n){
 let geo=shrine(n,true)
 for(let i=0;i<16;i++)place(geo,i*pi/8,22+.81*cos(i*4),0,1.17+.18*sin(i*3))
 }
 if(!n)for(let i=0;i<8;i++){
 let a=i*pi/4+.18,postPos=place(pole,a,17.8,-.58,.86)
 for(let j of [-1,1])lights.push(new T.Vector3(j*1.04,3.63,0).applyMatrix4(postPos.matrixWorld))
 }
 for(let i=0;i<18;i++){
 let a=TAU*i/18,o=place(house,a,31)
 for(let p of lamps)lights.push(new T.Vector3(...p).applyMatrix4(o.matrixWorld))
 if(i%2===0)place(house,a,34,5,1.04)
 for(let j=0;j<2;j++)place(house,a,43,10*j-1,1.65)
 let u=place(pole,a,25.9)
 for(let j of [-1,1])lights.push(new T.Vector3(j*1.04,3.63,0).applyMatrix4(u.matrixWorld))
 }
 }
 function beam(a,b,w,c,y=.21,pool=line,h=.04){
 pool.addOne((a.x+b.x)/2,y,(a.z+b.z)/2,w,h,Math.sqrt(sq(a,b))||.01,c,Math.atan2(b.x-a.x,b.z-a.z))
 }
 function shadow(e,w){sh.addOne(e.x+.14,.034,e.z+.12,w*1.04,w*.71,1,0xffffff,0,-pi/2)}
 function circle(p,r,c,y=.08,fill=false){
 ring.addOne(p.x,y,p.z,r,r,1,c,0,-pi/2)
 if(fill)disk.addOne(p.x,y-.01,p.z,r,r,1,c,0,-pi/2)
 }
 function firelight(x,y,z,w,c=0xff9032){glow.addOne(x,y,z,w,w,1,c,0,cam.rotation.x)}
 function resize(q){cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();r.setPixelRatio(q===0?.72:q===2?Math.min(1.6,devicePixelRatio):1);r.setSize(innerWidth,innerHeight,false)}
 function screen(p,y=0){
 v.set(p.x,y,p.z).project(cam)
 return [(1+v.x)*innerWidth/2,(1-v.y)*innerHeight/2]
 }
 function render(s,t,title,opt,alpha=1){
 if(night!==s.n)build(s.n)
 for(let pool of pools)pool.count=0
 let p={x:s.p.x-(1-alpha)*s.v.x*.05,z:s.p.z-(1-alpha)*s.v.z*.05},d=s.dark,f=s.face,jolt=opt.still?0:Math.max(0,s.hit+.22-s.t)*(s.hit?1:0)
 let tall=cam.aspect<1,w=title?0:1
 if(title){
 cam.position.set(-3.4+sin(t*.14)*.65,2.14,7.8);cam.lookAt(tall?-.3:-2.52,1.72,0)
 fog.density=.034
 }else{
 let h=(tall?25:17.3)*(s.boss?1.16:1)
 cam.position.set(p.x+jolt*sin(t*165),h,p.z+h*.72+jolt*cos(t*123));cam.lookAt(p.x,0,p.z-.94)
 fog.density=d?.021:.012
 }
 let palette=[0x1e3a51,0x144658,0x124137,0x352e52,0x53252b,0x46718c,0x391729,0x144154,0x533b40,0x221832]
 fog.color.set(palette[night])
 for(let o of walls.children)o.visible=title||o.position.z<p.z-(o.userData.outer?5:1.6)||(!o.userData.outer&&Math.abs(o.position.x-p.x)>6)
 sky.intensity=d?1.53:1.79;moon.intensity=d?1.83:2.25
 torch.intensity=d?15:title?82:59+sin(t*18)*4
 actor.position.set(p.x,.034+Math.abs(sin(t*11))*(s.v.x||s.v.z?.086:0),p.z);actor.rotation.set(.03,f+(title?pi+.54:0),jolt*sin(t*85)+sin(t*4)*.031)
 actor.scale.setScalar(title?1:1.16)
 rim.visible=!title;rim.position.copy(actor.position);rim.position.y-=.09;rim.rotation.copy(actor.rotation);rim.scale.setScalar(1.26)
 rim.material.color.set(d?0x94fffb:0xffef9c)
 actor.updateMatrixWorld()
 v.set(1.44,1.2,.28).applyMatrix4(actor.matrixWorld)
 torch.position.copy(v);torch.position.y+=.6
 firelight(v.x,v.y,v.z,d?1.4:4.7,d?0x67ddee:0xffad35)
 if(!d)firelight(v.x,v.y,v.z,1.6,0xffe585)
 shadow(p,3.1)
 double.visible=!title&&(s.dark||s.G[5]>0||s.n===7)
 double.position.set(s.n===7?-p.x:s.a.x,.1,s.n===7?p.z:s.a.z);double.rotation.y=f
 for(let l of lights)if(title||l.z<p.z-2)firelight(l.x,l.y,l.z,title?4.9:3.5)
 for(let i=0;i<(opt.q?310:90);i++){
 let u=t*(1+i%4)*.18,x=sin(i*854)*27+cos(u+i),z=cos(231*i)*27+sin(u),y=(i*2.731+u)%12
 star.addOne(x,y,z,.18,.22,1,i%4?0xffb650:0xfefaf0,0,cam.rotation.x)
 }
 token.visible=!title&&!!s.target
 if(token.visible){let m=s.target;token.position.set(m.x,.04+.065*sin(3*t),m.z);token.rotation.y=night==1?-t*(.18+s.stage*.055):.38*sin(t*.76)}
 if(title){
 for(let i=0;i<32;i++){
 let a=i*12.3,x=cos(a)*18,z=-7-i%7*2.7,y=6+sin(i+t*.46)*1.8+i%4
 drop.addOne(x,y,z,.22,.44,.22,0xffcd53,t)
 firelight(x,y,z,3.5)
 }
 for(let i=0;i<35;i++){let x=sin(i*45)*13,z=-7-((i*7)%13);troops[i%4].addOne(x,.37+sin(t+i)*.18,z,1.1,1.1,1.1,0xffffff,-x*.08)}
 }else{
 if([1,5,7,8].includes(night)){
 for(let i=0;i<142;i++){let a=night===8?t*.61:.13*Math.cos(i),x=sin(i*13)*24,z=cos(i*453)*23,u=((t*(night==8?7:1.67)+i*4)%12)-6
 chip.addOne(x+u*cos(a),night==8?1.6:.065,z+u*sin(a),.72+.51*cos(i),.02,.03,night===8?0xe99448:0x87bbce,-a)}
 }
 if(night===7)beam({x:0,z:-25},{x:0,z:25},3.2,0x4bddff,.18,wash)
 if(night===2)beam(pt(t*.29+pi/2,25),pt(t*.29-pi/2,25),2.8,0x9bca88,.11,wash)
 if(night===6)circle({x:0,z:0},12,0xffe7cb)
 if(night===3)circle({x:0,z:0},(t%4)*5,0xee9353)
 if(night===9&&s.shadow&&s.target){let a=s.shadow;troops[4].addOne(a.x,.73,a.z,1.4,1.4,1.4,0xff485a,t);beam(a,s.target,.16,0xff5134)}
 circle(p,1.11,0xffeb9e)
 if(!d)circle(p,4.2,0xc99258)
 function ribbon(path,color,strength,mirror=false){
 for(let i=1;i<path.length;i++){
 let a=path[i-1],b=path[i]
 if(mirror){a={x:-a.x,z:a.z};b={x:-b.x,z:b.z}}
 if(sq(a,b)<.001)continue
 let y=.4+.11*sin(i*.71+t*5)
 beam(a,b,.21*strength,0x8c3416,y-.075,line,.055)
 beam(a,b,.13*strength,color,y,line,.08)
 if(i%2===0)drop.addOne(a.x,y,a.z,.128*strength,.23*strength,.128*strength,color,t)
 if(i%4===0)firelight(a.x,y,a.z,1.85*strength,color)
 }}
 if(s.dark){
 let path=[...s.trail,p],c=ready(s)||knotReady(s)?0xa0fff3:s.fold?0xfff196:0xffac49
 ribbon(path,c,s.fold?1.45:1)
 if(night===7)ribbon(path,0x87fffb,1,true)
 circle(s.a,.81,c)
 if(s.loop>=0)ribbon([path[s.loop],path[s.loopEnd]],0xabffea,1)
 }
 if(s.knot){
 circle(s.knot,2.75,0x9cffee,.16,true)
 if(night===4||night===6)circle({x:0,z:0},3,0xffca8b,.17,true)
 for(let i=0;i<4;i++){
 let a=t+i*pi/2
 circle(pt(a,.6,s.knot),.72,0xfeffff,.24)
 }
 firelight(s.knot.x,.44,s.knot.z,4.5,0x20ffe8)
 }
 for(let e of s.m){
 if(e.hp<=0||e.boss)continue
 let k=e.swarm?.59:e.elite?1.35:e.type==2?1.2:.93,a=e.id*2.148,tick=t*(e.type==1?12:6)+a
 let y=e.type==1?.9:e.type===3?.65:.08
 let col=e.thief?0xff2f38:e.flash>s.t?0xff5020:e.freeze>s.t?0x52deff:e.poison>s.t?0x98e93d:e.burn>s.t?0xff7120:e.oil>s.t?0xd4b081:0xffffff
 if(e.pin){col=0xf88fff;circle(e,1.5,0xff6cf7);chip.addOne(e.x,1,e.z,.16,2.6,.16,0xff80ee)}
 troops[e.type].addOne(e.x,y+Math.abs(sin(tick))*.15,e.z,k,k,k,col,e.angle,.14*cos(tick),.11*sin(tick))
 shadow(e,k*1.84)
 if(e.burn>s.t&&!e.swarm)kindle(e.x,e.z,t,e.id,.87)
 if(e.elite)circle(e,1.9,0xff6446)
 if(e.crest&&e.plates){
 for(let i=0;i<e.plates;i++){
 let a=t*2.7+i*TAU/e.plates
 chip.addOne(e.x+1.75*cos(a),1.48,e.z+1.75*sin(a),.82,1.5,.14,[0,0xff572a,0x7cdafa,0xd62171][e.crest],-a,0,.15)
 }
 }
 }
 if(s.boss){let e=s.boss;boss.position.set(e.x,.21+sin(t*5)*.21,e.z);boss.rotation.set(.08*sin(t*7),e.angle,.1*sin(t*4));shadow(e,7);circle(e,2.8,e.shield?0xff5d39:0x86ffca)}
 for(let e of s.drops){drop.addOne(e.x,.43+sin(t*4+e.x)*.14,e.z,.114,.24,.11,e.val>1?0xff5650:0xffce5d,t*3);firelight(e.x,.5,e.z,.87)}
 for(let e of s.shots){drop.addOne(e.x,.67,e.z,e.r,e.r,e.r,0xff2535,t*5);firelight(e.x,.67,e.z,1.8,0xff3621)}
 for(let h of s.haz){
 let active=s.t>=h.start,c=opt.safe?(active?0xff3ac4:0xf6a4ff):active?0xff3b18:0xff6754
 if(h.q){beam(h,h.q,h.r*2,c,.13,wash);beam(h,h.q,.15,c);if(active)for(let i=0;i<16;i++)firelight(h.x+(h.q.x-h.x)*i/16,.43,h.z+(h.q.z-h.z)*i/16,2.6,c)}
 else{circle(h,h.r,c,.12,true);circle(h,active?h.r*.91:h.r*clamp(1-(h.start-s.t)/2,.1,1),c,.16)}
 }
 for(let e of s.fields){
 if(e.q){
 let steps=Math.max(1,Math.ceil(Math.sqrt(sq(e,e.q))*2.5))
 for(let j=0;j<steps;j++){
 let k=(j+.4)/steps
 kindle(e.x+(e.q.x-e.x)*k+.48*sin(j*22),e.z+(e.q.z-e.z)*k+.44*cos(j*23),t,j+Math.floor(Math.abs(e.x)*7),1+.23*cos(j*14))
 }
 }else{
 disk.addOne(e.x,.064,e.z,e.r,e.r,1,e.c,0,-pi/2)
 for(let i=0;i<14;i++){
 let k=i*8.73,r=e.r*(.7+.28*sin(i*11+t)),x=e.x+r*cos(k),z=e.z+r*sin(k)
 if(e.kind==='fire')kindle(x,z,t,i,.9)
 else if(e.kind=='rain')chip.addOne(x,(t*-5+i*2)%3+3,z,.034,.54,.035,e.c,0,0,-.17)
 else chip.addOne(x,.17+.13*sin(i+t*4),z,.077,.062,.34,e.c,-k)
 }
 }
 }
 let bursts=0
 for(let [e,c] of [[s.target,0x66ffed],[s.altar,0xff865c],[s.twin,0xffcf69]])if(e){
 circle(e,2.2,c,.14,true);circle(e,1.84,c,.15)
 if(e!==s.target)drop.addOne(e.x,1.56+.18*sin(t*4),e.z,.52,1.04,.52,c,t)
 firelight(e.x,1.59,e.z,4.7,c)
 for(let i=0;i<8;i++){let a=i*pi/4+t;chip.addOne(e.x+2*cos(a),.4+.32*sin(a*3),e.z+2*sin(a),.18,.38,.04,c,-a)}
 }
 for(let e of s.fx){
 let k=clamp((s.t-e.t)/e.d,0,1),a=1-k,c=e.c
 if(e.path){
 ribbon(e.path,c,2.8*a)
 if(night===7)ribbon(e.path,c,2*a,true)
 for(let j=0;j<e.path.length;j++){
 let q=e.path[j],ang=j*7.5
 chip.addOne(q.x+cos(ang)*k*2,.3+sin(pi*k)*1.18,q.z+sin(ang)*k*2,.34*a,.05,.52*a,j%2?c:0xf44821,k*9,ang+k)
 }
 continue}
 if(e.type=='gust'){for(let j=-1;j<=1;j++){
 let x=e.x+(e.q.x-e.x)*k,z=e.z+(e.q.z-e.z)*k
 chip.addOne(x+j,.61+sin(k*pi),z,2,.1,.21,e.c,t*15+j)
 }continue}
 if(e.type==='ice'||e.type==='blast'){
 for(let j=0;j<12;j++){
 let q=j*pi/6,ice=e.type==='ice',r=(1-a*a)*e.r,x=e.x+cos(q)*r,z=e.z+sin(q)*r
 if(ice)drop.addOne(x,.7*a,z,.21*a,1.42*a,.27*a,e.c,-q,.47,.11)
 else chip.addOne(x,.23+sin(pi*k)*.81,z,.16*a,.29*a,.66*a,e.c,-q,k*5)
 }
 if(e.type==='blast')firelight(e.x,.51,e.z,e.r*a,e.c)
 continue}
 if(e.type=='ring'){circle(e,e.r*(1-a*a),c,.26);continue}
 if(e.q){let w=e.r*.32
 beam(e,e.q,w*a,c,.55,wash);beam(e,e.q,.085*a,c,.61)
 
 continue}
 if(e.type=='death'){if(bursts>85)continue
 for(let j=0;j<(opt.q?8:3);j++){let ang=j*9+e.x,r=e.r*k*(1+j%4*.4);chip.addOne(e.x+cos(ang)*r,.35+sin(k*pi)*(1+j%3*.4),e.z+sin(ang)*r,.23*a,.04,.42*a,j%2?c:0xffdfb3,k*7,ang+k*7)}
 if(bursts++<28)firelight(e.x,.63,e.z,a*1.8,c)
 }}
 }
 boss.visible=!title&&!!s.boss
 for(let o of pools){o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true}
 r.render(world,cam)
 }
 return {resize,render,screen,world,cam,r}
}
