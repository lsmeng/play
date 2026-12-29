// The opening. Mural one's puzzle, laid on the floor of the hall: slide the lamp, drop the pin's shadow
// into the flower, and the light runs down two rows of bronze mirrors to the great wheel.
import * as T from './lib/three.module.js'
import {canvas,pen,wheel} from './paint.mjs'
import {make,clamp} from './logic.mjs'
const V=T.Vector3,PITCH=1.32,ZC=2.7,BIG=1.42,COUNT=12,STEP=.165,T0=.62
export const HIT=T0+(COUNT+1.6)*STEP,NAME=HIT+.45,OVER=NAME+2.9
const wx=x=>(x-3)*PITCH,wz=y=>ZC+(y-2)*PITCH
const ease=x=>{x=clamp(x,0,1);return x*x*(3-2*x)},mix=(a,b,k)=>a+(b-a)*k
const time=g=>g.first?g.first.t:99,front=t=>(t-T0)/STEP
export const begin=()=>({x:3,y:2,ax:3,ay:2,t:-1,idle:0,moved:false,held:0})
const pinOf=()=>make(0,0,0).layers[0].pins[0]
export const brightness=g=>ease((time(g)-.75)/(HIT-.6))
// Braziers and columns wake as the beam passes them.
export function wake(g,z){
 let t=time(g);if(t>90)return 1
 let k=front(t)-clamp((.4-z)/1.5,0,COUNT)
 return k<0?0:clamp(k/2.4,0,1)*(1+.9*Math.exp(-k*.35))
}
// Lamp in puzzle units. Returns true on the frame the shadow lands.
export function slide(f,dt){
 f.idle+=dt
 let k=1-Math.exp(-dt*15);f.x+=(f.ax-f.x)*k;f.y+=(f.ay-f.y)*k
 if(f.t>=0){f.t+=dt;return false}
 let p=pinOf(),d=Math.hypot(p.x+(p.x-f.x)*p.k-p.tx,p.y+(p.y-f.y)*p.k-p.ty)
 f.near=d;f.held=d<.3&&f.moved?f.held+dt:0
 if(f.held>.09){f.t=0;f.ax=p.x+(p.x-p.tx)/p.k;f.ay=p.y+(p.y-p.ty)/p.k;return true}
 return false
}
export function aim(f,x,y){f.ax=clamp(x,0,6);f.ay=clamp(y,0,4);f.moved=true;f.idle=0}
// Until somebody touches it the lamp shows the gesture by itself.
export function sway(f){
 if(f.t>=0||f.idle<(f.moved?5:.9))return 0
 let u=((f.idle-(f.moved?5:.9))%2.9)/2.9
 return u<.12?0:u<.5?ease((u-.12)/.38):u<.62?1:u<.86?1-ease((u-.62)/.24):0
}
// The hint slides the lamp the short way towards the answer, wherever it stands.
export function drift(f){
 let u=sway(f);if(!u)return [0,0]
 let p=pinOf(),x=p.x+(p.x-p.tx)/p.k-f.x,y=p.y+(p.y-p.ty)/p.k-f.y,s=u*Math.min(1,1.05/(Math.hypot(x,y)||1))
 return [x*s,y*s]
}
export function view(f,aspect,still){
 let tall=aspect<.8,t=f.t,k=ease((t-.45)/(HIT-.7)),e=ease((t-OVER+1.1)/1.1)
 let y=mix(tall?5.8:3.55,tall?6.4:5.7,k),z=mix(tall?12.8:8.9,tall?11.2:11,k),p=mix(tall?-.4:-.29,tall?.02:.015,k)
 return {y:mix(y,1.84,e),z:mix(z,8,e),p:mix(p,.08,e),x:((tall?.6:.25)+(still?0:Math.sin(f.idle*.4)*.05))*(1-k)}
}
const ray=new T.Raycaster(),flat=new T.Plane(new V(0,1,0),-1.2)
export function floorAt(cam,x,y){
 ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 let v=ray.ray.intersectPlane(flat,new V());return v&&[v.x/PITCH+3,(v.z-ZC)/PITCH+2]
}
export function onScreen(cam,f){
 let d=drift(f),v=new V(wx(f.x+d[0]),1.2,wz(f.y+d[1])).project(cam);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
}
export function stage({scene,anims,mesh,group,mat,basic,map,oil,tex}){
 const pin=pinOf(),B=new T.Vector2(wx(pin.x),wz(pin.y)),F=new T.Vector2(wx(pin.tx),wz(pin.ty))
 const bronze=mat(0xc8843c,5,.35,.36),brass=mat(0xffbf5e,5,.5,.33),lacquer=mat(0x1d120c,5,.2,.4),red=mat(0xa82c1b,4)
 // Dial painted on the pavement
 let g=canvas(1024),{dot,line,path,at}=pen(g)
 g.fillStyle='#4a3324';g.fillRect(0,0,1024,1024)
 wheel(g,512,512,500,36,1)
 let pale=g.createRadialGradient(512,512,60,512,512,372);pale.addColorStop(0,'#e2c493');pale.addColorStop(1,'#b98f5c');g.fillStyle=pale;g.beginPath();g.arc(512,512,372,0,7);g.fill()
 for(let r of [372,360,250,128])dot(512,512,r,null,'#7c4a22',r===360?2:4)
 for(let i=0;i<72;i++)at(512,512,i*Math.PI/36,1,()=>line([0,-(i%6?346:332),0,-358],'#7c4a22',i%6?2:5))
 for(let i=0;i<12;i++)at(512,512,i*Math.PI/6,1,()=>path('M0 -252 Q-15 -290 0 -326 Q15 -290 0 -252','#a8482a','#7c4a22',2))
 for(let i=0;i<5200;i++){g.globalAlpha=.1+Math.random()*.35;g.fillStyle=i%3?'#120a06':'#b08a62';g.fillRect(Math.random()*1024,Math.random()*1024,1+Math.random()*3,1+Math.random()*2)}
 g.globalAlpha=1
 let h=canvas(512);{let {dot,path,at}=pen(h)
 for(let j of [0,1])for(let i=0;i<12;i++)at(256,256,(i+j*.5)*Math.PI/6,1,()=>path(j?'M0 -92 Q-40 -150 0 -206 Q40 -150 0 -92':'M0 -92 Q-54 -168 0 -246 Q54 -168 0 -92',j?'#ffd98a':'#b8431f','#ffeab8',5))
 dot(256,256,104,'#f3dcae','#5b1f10',9);dot(256,256,86,null,'#b8431f',4)}
 let dial=map(g.canvas),bloom=map(h.canvas)
 let u={dial:{value:dial},bloom:{value:bloom},lamp:{value:new T.Vector2()},pin:{value:B},goal:{value:F},k:{value:pin.k},glow:{value:0},near:{value:0},day:{value:0},t:{value:0},power:{value:1}}
 let floor=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,
 vertexShader:'varying vec2 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}',
 fragmentShader:`varying vec2 w;uniform sampler2D dial,bloom;uniform vec2 lamp,pin,goal;uniform float k,glow,near,day,t,power;
 void main(){
 vec2 c=w-vec2(0.,${ZC.toFixed(2)});float r=length(c);
 vec3 base=pow(texture2D(dial,vec2(c.x,-c.y)/8.4+.5).rgb,vec3(1.1));
 vec2 q=(w-goal)/2.1+.5;vec4 f=texture2D(bloom,q)*step(abs(q.x-.5),.49)*step(abs(q.y-.5),.49);
 float d=distance(w,lamp);
 vec2 tip=pin+(pin-lamp)*k,ab=tip-pin;float h=clamp(dot(w-pin,ab)/max(dot(ab,ab),.0001),0.,1.);
 float wide=mix(.06,.12,h),soft=mix(.02,.07,h);
 float shade=.93*(1.-smoothstep(wide-soft*.4,wide+soft,distance(w,pin+ab*h)));
 shade=max(shade,.985*(1.-smoothstep(.3,.4,distance(w,tip))));
 float dark=(1.-shade)*smoothstep(.3,.95,d+.15);
 vec3 light=vec3(1.,.74,.42)*power*2.5/(1.+d*d*.34);
 vec3 col=base*(vec3(.035,.045,.07)+light*dark+vec3(.95,.72,.5)*day);
 float pulse=.62+.38*sin(t*3.2);
 vec3 petals=f.rgb*f.a;
 col=mix(col,petals*(vec3(.1)+light*dark*.8+vec3(.6)*day),f.a);
 col+=petals*vec3(1.,.66,.3)*((.16*pulse+near*.35)*(1.-shade)+glow*3.2);
 float ringD=abs(distance(w,goal)-.46);
 col+=vec3(1.,.62,.22)*(1.-smoothstep(.0,.045,ringD))*(.5*pulse+1.3*near+2.*glow);
 col+=vec3(1.,.85,.55)*glow*3.*(1.-smoothstep(.0,.44,distance(w,goal)));
 gl_FragColor=vec4(col,1.-smoothstep(3.75,4.1,r));
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`})
 let pave=mesh(new T.CircleGeometry(4.12,72),floor,scene,0,.034,ZC);pave.rotation.x=-Math.PI/2;pave.receiveShadow=false
 let trim=mesh(new T.TorusGeometry(4.1,.055,8,96),bronze,scene,0,.05,ZC);trim.rotation.x=Math.PI/2
 // The pin
 let nail=group(scene,B.x,0,B.y),cyl=(p,m,y,a,b,h,n=24)=>mesh(new T.CylinderGeometry(a,b,h,n),m,p,0,y,0)
 cyl(nail,bronze,.07,.13,.2,.08);cyl(nail,brass,.12,.08,.13,.05);cyl(nail,bronze,.36,.032,.055,.52,12);cyl(nail,brass,.56,.07,.045,.05)
 mesh(new T.SphereGeometry(.135,28,18),brass,nail,0,.7,0);nail.scale.setScalar(BIG)
 // The lamp on its stand
 let lamp=group(scene),glass=basic(0xffe0a0)
 cyl(lamp,lacquer,.06,.4,.46,.12,40);cyl(lamp,brass,.13,.37,.39,.03,40);cyl(lamp,red,.19,.27,.35,.1,40);cyl(lamp,brass,.25,.2,.26,.03,40)
 cyl(lamp,lacquer,.45,.07,.13,.4);cyl(lamp,brass,.5,.11,.11,.05);cyl(lamp,brass,.67,.27,.14,.07,32)
 cyl(lamp,glass,.96,.17,.17,.48,20)
 for(let y of [.73,1.2])cyl(lamp,brass,y,.24,.24,.045,32)
 for(let i=0;i<8;i++){let a=i*Math.PI/4;mesh(new T.CylinderGeometry(.014,.014,.48,6),brass,lamp,.2*Math.cos(a),.96,.2*Math.sin(a))}
 cyl(lamp,red,1.29,.1,.29,.14,32);cyl(lamp,brass,1.39,.06,.1,.07)
 mesh(new T.TorusGeometry(.12,.018,8,28),brass,lamp,0,1.53,0)
 let sprite=(color,size,p=scene)=>{let s=new T.Sprite(new T.SpriteMaterial({map:oil,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));s.scale.setScalar(size);p.add(s);return s}
 let halo=sprite(0xffa347,3.2,lamp);halo.position.y=.96;lamp.scale.setScalar(BIG)
 let bulb=new T.PointLight(0xffb25e,0,17,1.7);scene.add(bulb)
 let rail=mesh(new T.TorusGeometry(.84,.026,6,56),basic(0xffd58a,.75),scene);rail.rotation.x=Math.PI/2
 // Mirror rows
 let X=innerWidth/innerHeight<.8?2.75:3.95,Y=2.75,R=.74,spots=[]
 for(let i=0;i<COUNT;i++)spots.push(new V((i%2?1:-1)*X,Y,.4-1.5*i))
 let parts=[],sunk=Array(COUNT).fill(0),o=new T.Object3D(),many=(geo,m,fn)=>{let a=new T.InstancedMesh(geo,m,COUNT);spots.forEach((s,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);o.scale.set(1,1,1);fn(s,i);o.updateMatrix();a.setMatrixAt(i,o.matrix)});a.castShadow=true;scene.add(a);parts.push([a,fn]);return a}
 let turn=s=>Math.sign(-s.x)*.8,face=(s,d=0)=>{o.position.set(s.x+Math.sin(turn(s))*d,s.y,s.z+Math.cos(turn(s))*d);o.rotation.y=turn(s)}
 let plate=new T.CylinderGeometry(R+.05,R-.06,.12,48);plate.rotateX(Math.PI/2)
 many(plate,bronze,s=>face(s,-.075))
 many(new T.TorusGeometry(R+.05,.065,10,56),brass,s=>face(s))
 many(new T.TorusGeometry(R+.22,.022,8,56),bronze,s=>face(s,-.06))
 many(new T.CylinderGeometry(.045,.075,1.95,10),bronze,s=>o.position.set(s.x,.98,s.z))
 many(new T.CylinderGeometry(.2,.42,.16,28),lacquer,s=>o.position.set(s.x,.08,s.z))
 many(new T.TorusGeometry(.35,.035,8,32),brass,s=>{o.position.set(s.x,.12,s.z);o.rotation.x=Math.PI/2})
 let m=canvas(256),grad=m.createRadialGradient(108,92,6,128,128,128)
 for(let [p,c] of [[0,'#fff'],[.42,'#ffeec4'],[.78,'#ffc870'],[.92,'#d98b34'],[1,'#6d3c14']])grad.addColorStop(p,c)
 m.fillStyle=grad;m.fillRect(0,0,256,256)
 let shine=map(m.canvas),dull=new T.Color(0x33241a),hot=new T.Color(1.9,1.62,1.2),warm=new T.Color(1.12,.93,.66)
 let faces=spots.map(s=>{face(s,.012);let a=mesh(new T.CircleGeometry(R,48),new T.MeshBasicMaterial({map:shine,color:dull}),scene,o.position.x,o.position.y,o.position.z);a.rotation.y=o.rotation.y;return a})
 let flares=spots.map(s=>{face(s,.16);let a=sprite(0xffcf85,1);a.position.copy(o.position);return a})
 let pools=spots.map(s=>{let a=mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:oil,color:0xffb968,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}),scene,s.x*.62,.05,s.z);a.rotation.x=-Math.PI/2;a.scale.set(7,4.6,1);return a})
 // Beam
 let line3=[new V(F.x,.08,F.y),...spots.map(s=>s.clone()),new V(0,12.45,-19.55)],beams=[]
 for(let i=0;i<=COUNT;i++)for(let wide of [0,1]){
 let a=line3[i],b=line3[i+1],d=b.clone().sub(a),n=d.length(),un={head:{value:0},alpha:{value:1},col:{value:new T.Color(wide?0xffa94a:0xfff0c8)},t:u.t}
 let s=mesh(new T.CylinderGeometry(wide?.2:.045,wide?.2:.045,n,wide?20:10,1,true),new T.ShaderMaterial({uniforms:un,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:'varying vec2 v;varying vec3 n,w;void main(){v=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*p;}',
 fragmentShader:'varying vec2 v;varying vec3 n,w;uniform vec3 col;uniform float head,alpha,t;void main(){if(v.y>head)discard;float f=clamp(dot(normalize(n),-normalize(w)),0.,1.);gl_FragColor=vec4(col*(1.+2.*smoothstep(.12,0.,head-v.y)*step(head,.999)),pow(f,'+(wide?'2.6':'1.')+')*alpha*(.86+.14*sin(v.y*40.-t*9.)));}'}),scene)
 s.quaternion.setFromUnitVectors(new V(0,1,0),d.normalize());s.position.lerpVectors(a,b,.5);s.receiveShadow=false;beams.push([s,un,i,wide])}
 let sun=sprite(0xffc774,1);sun.position.set(0,12.45,-19)
 let ringM=basic(0xff9a3c,.9);ringM.blending=T.AdditiveBlending;let burst=mesh(new T.TorusGeometry(1,.035,8,96),ringM,scene,F.x,.09,F.y);burst.rotation.x=Math.PI/2
 let wave=mesh(new T.TorusGeometry(1,.022,8,120),basic(0xffe3a8,.9),scene,0,12.45,-19.2)
 anims.push((t,g)=>{
 let f=g.first,tt=time(g),k=front(tt),on=tt>=0
 u.t.value=t;lamp.visible=rail.visible=halo.visible=!!f&&tt<OVER-.3
 let d=f?drift(f):0,x=f?wx(f.x+d[0]):wx(5),z=f?wz(f.y+d[1]):wz(2)
 lamp.position.set(x,0,z);u.lamp.value.set(x,z);rail.position.set(x,.06,z)
 rail.material.opacity=on?0:.4+.35*Math.sin(t*3.4);rail.scale.setScalar(1+.06*Math.sin(t*3.4))
 let flick=1+.04*Math.sin(t*13)+.03*Math.sin(t*23);halo.scale.setScalar(3.1*flick)
 bulb.position.set(x,1.75,z);bulb.intensity=f?52*flick*(1-.6*brightness(g)):0
 u.power.value=f?flick*(1-.45*brightness(g)):0;u.day.value=.5*brightness(g)
 u.near.value=f&&!on?clamp(1-(f.near??9)/1.3,0,1):0
 u.glow.value=on?ease((tt-.24)/.3)*(f?1:.35)*(1+.5*Math.exp(-Math.abs(tt-.35)*5)):0
 burst.visible=on&&tt<1.1;burst.scale.setScalar(.4+tt*5);ringM.opacity=clamp(1-tt/1.1,0,.9)
 let moved=false
 for(let i=0;i<COUNT;i++){
 let s=spots[i],w=f?0:ease((5.2-Math.hypot(s.x-g.x,s.z-g.z))/2.2);if(Math.abs(w-sunk[i])<.002)continue
 sunk[i]=w;moved=true;s.y=Y-3.9*w;faces[i].position.y=flares[i].position.y=s.y}
 if(moved)for(let [a,fn] of parts){spots.forEach((s,i)=>{o.position.set(0,0,0);o.rotation.set(0,0,0);fn(s,i);if(o.position.y<1.2&&sunk[i])o.position.y+=s.y-Y;o.updateMatrix();a.setMatrixAt(i,o.matrix)});a.instanceMatrix.needsUpdate=true}
 for(let i=0;i<COUNT;i++){
 let q=k-i,lit=q>=0,fl=lit?Math.exp(-q*.42):0
 faces[i].material.color.copy(dull);if(lit)faces[i].material.color.copy(warm).lerp(hot,fl)
 flares[i].visible=lit||!!f;flares[i].scale.setScalar(lit?1.7+5.2*fl:.55+.12*Math.sin(t*2+i))
 flares[i].material.opacity=lit?.62+.38*fl:.35
 pools[i].material.opacity=lit?.2+.55*fl:0;pools[i].visible=lit
 }
 for(let [s,un,i,wide] of beams){
 let h=i===COUNT?clamp((k-COUNT+1)/2.4,0,1):clamp(k-i+1,0,1)
 s.visible=h>0;un.head.value=h>=1?2:h;un.alpha.value=(wide?.5:.95)*(f?1:.3*(1-(sunk[i]||0))*(1-(sunk[i-1]||0)))*(tt>90?1:1+.8*Math.exp(-Math.max(0,k-i)*.5))
 }
 let e=tt-HIT;sun.visible=e>0&&e<6;sun.scale.setScalar(9+30*Math.exp(-Math.max(0,e)*1.1)*ease(e/.25));sun.material.opacity=clamp(.85-e*.2,0,1)
 wave.visible=e>0&&e<1.6;wave.scale.setScalar(1+Math.max(0,e)*9);wave.material.opacity=clamp(1-e/1.6,0,1)
 })
 // A light that rides the head of the beam
 return {rider(g,pulse){
 let t=time(g);if(!g.first||t<0)return false
 let k=clamp(front(t),0,COUNT-1),a=spots[Math.floor(k)],b=spots[Math.min(COUNT-1,Math.floor(k)+1)]
 pulse.position.lerpVectors(a,b,k%1);pulse.color.set(0xffc27a);pulse.distance=15;pulse.intensity=t<HIT?150:150*Math.exp(-(t-HIT)*1.4)
 return true}}
}
