import {workshop} from './machines.js'
import {clamp,dist} from './sim.js'
const gl=new URLSearchParams(location.search).has('gl')||!navigator.gpu
const T=await /*again*/__again(()=>import(gl?'./lib/three.module.js':'./lib/three.webgpu.js')/*again*/)
const pi=Math.PI,{sin,cos,abs,floor,exp}=Math,V=(...a)=>new T.Vector3(...a),C=x=>new T.Color(x)
function rng(seed){return ()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)}
let random=rng(72),table=Float32Array.from({length:65536},random)
function N(x,y){
 let i=floor(x),j=floor(y),u=x-i,w=y-j;u*=u*(3-2*u);w*=w*(3-2*w)
 let a=(i+j*257)&65535,b=a+257
 return (table[a]*(1-u)+table[(a+1)&65535]*u)*(1-w)+(table[b&65535]*(1-u)+table[(b+1)&65535]*u)*w
}
const mix=(a,b,t)=>a+(b-a)*t,sm=t=>clamp(t,0,1)**2*(3-2*clamp(t,0,1))
export async function makeView(canvas,opt){
 let r=gl?new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:true}):new T.WebGPURenderer({canvas,antialias:true})
 if(!gl)await r.init()
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.19
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.12,1700),loader=new T.TextureLoader(),textures={}
 function tex(name,n=1,normal=false){
 let k=name+n;if(textures[k])return textures[k];let o=loader.load(name+'.webp',map=>{
 if(!normal)return
 let c=document.createElement('canvas');c.width=map.image.width;c.height=map.image.height
 let a=c.getContext('2d');a.drawImage(map.image,0,0);let pixels=a.getImageData(0,0,c.width,c.height),b=pixels.data
 for(let i=0;i<b.length;i+=4)b[i+2]=128+Math.sqrt(Math.max(800,16129-(b[i]-128)**2-(b[i+1]-128)**2))
 a.putImageData(pixels,0,0);map.image=c;map.needsUpdate=true
 })
 o.wrapS=o.wrapT=T.RepeatWrapping;o.repeat.set(n,n);o.anisotropy=4;if(!normal)o.colorSpace=T.SRGBColorSpace;return textures[k]=o
 }
 const kit=workshop(T,tex),sun=new T.DirectionalLight(0xffdfba,3.65),fill=new T.HemisphereLight(0xffeede,0xcc8370,1.27)
 sun.castShadow=true;let light=sun.shadow.camera;Object.assign(light,{left:-48,right:48,bottom:-48,top:48,near:1,far:245});light.updateProjectionMatrix()
 sun.shadow.mapSize.setScalar(opt.quality?2048:1024);sun.shadow.bias=-.00026;sun.shadow.normalBias=.028;sun.shadow.radius=2.6
 scene.add(sun,sun.target,fill)
  // An equirectangular irradiance source for enamel and bare metal.
 let skyData=new Float32Array(256*128*4)
 for(let j=0;j<128;j++)for(let i=0;i<256;i++){
 let a=(i/256-.5)*2*pi,b=(j/128-.5)*pi,y=sin(b)
 let rim=Math.exp(-abs(y)*8),glint=1.8*Math.exp(-abs(y-.24)*16)*(.55+.45*sin(a*12)),c=y>0?[.64,.68,.8]:[.39,.16,.087]
 for(let k=0;k<3;k++)skyData[(j*256+i)*4+k]=c[k]*.86+(.32*rim+glint)*(1-.18*k)
 skyData[(j*256+i)*4+3]=1
 }
 let env=new T.DataTexture(skyData,256,128,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true;scene.environment=env;scene.environmentIntensity=.56
 let horizon=C(0xfac097);scene.fog=new T.FogExp2(horizon,.004)
 let skyGeo=new T.SphereGeometry(1100,192,100),sky=new T.Mesh(skyGeo,new T.MeshBasicMaterial({side:T.BackSide,vertexColors:true,fog:false,toneMapped:false}))
 scene.add(sky)
 function fade(){
 let c=document.createElement('canvas');c.width=c.height=128;let a=c.getContext('2d'),f=a.createRadialGradient(64,64,0,64,64,64)
 f.addColorStop(0,'white');f.addColorStop(.4,'#ffffff88');f.addColorStop(1,'#ffffff00');a.fillStyle=f;a.fillRect(0,0,128,128);return new T.CanvasTexture(c)
 }
 let halo=fade(),disc=new T.Sprite(new T.SpriteMaterial({map:halo,color:0xffe3ac,blending:T.AdditiveBlending,depthWrite:false,fog:false}));disc.scale.setScalar(170);scene.add(disc)
 function sprite(color,size,x,y,z,parent,opacity=.8,add=true){
 let o=new T.Sprite(new T.SpriteMaterial({color,map:halo,blending:add?T.AdditiveBlending:T.NormalBlending,transparent:true,opacity,depthWrite:false}));o.position.set(x,y,z);o.scale.setScalar(size);parent.add(o);return o
 }
 let drills=[],rocks=[],land=new T.Group(),base=new T.Group(),rover=kit.unit(9),cargo=kit.unit(8),beacon=kit.unit(8),site=-1,ver=-1,dir,ground,terrain,links=[],units=[],fumes=[],flashes=[],bands=[]
 scene.add(land,base,rover,cargo,beacon)
 let lamp=new T.PointLight(0xffc383,27,9),front=new T.PointLight(0xbceeff,13,7);lamp.position.set(0,3.26,3.8);scene.add(lamp);front.position.set(0,1.85,2.6);rover.add(front)
 const blobMat=new T.MeshBasicMaterial({map:halo,color:0x240e10,transparent:true,opacity:.81,depthWrite:false}),plane=new T.PlaneGeometry(1,1)
 function shadow(parent,size){
 let o=new T.Mesh(plane,blobMat);o.rotation.x=-pi/2;o.scale.setScalar(size);o.position.y=.065;parent.add(o)
 }
 shadow(rover,7);shadow(cargo,4)
 for(let i=0;i<36;i++)fumes.push(sprite(0xeaf8ff,1,0,0,0,scene))
 for(let i=0;i<85;i++)bands.push(sprite(0xe7aa77,4,0,0,0,scene,.15,false))
  let rescue=kit.unit(13);scene.add(rescue)
 const pilot=kit.unit(19),capsule=kit.unit(13),burn=sprite(0xffc571,6,0,-.4,0,capsule)
 const fallout=Array.from({length:20},(_,i)=>sprite(i%3===0?0xffdaa0:0xac7256,1,0,0,0,scene,.5,false))
 const signal=sprite(0xff5711,2,0,2.66,0,capsule)
 scene.add(capsule,pilot)
 function landing(s,t){
 const pod=s.pod?.until?s.pod:s.touchdown
 const age=pod?s.t-pod.at:Infinity
 capsule.visible=s.l===0&&pod!=null&&(s.pod?.until||age<14)
 const land=pod?.at!=null
 let delta=land?Math.min(1,age/3):0
 const remaining=pod?clamp((pod.until-(land?pod.at:s.t))/36,0,1):0
 const x=pod?.x??12,z=pod?.z??-8,h=ground(x,z)
 if(capsule.visible){
 let height=(.35+remaining*13)*(1-delta*delta)
 if(land&&pod.hard)height=Math.max(0,1.4*Math.sin(age*5)*Math.exp(-age*1.3))
 capsule.position.set(x+sin(s.t*1.6)*height*.22,h+height,z-1.4*height)
 capsule.rotation.set(.12*height,1.3+height*.18,land&&pod.hard?1.31:.16*height)
 burn.visible=height>.1&&!pod.hard;burn.scale.set(3,5+sin(t*31),1)
 signal.material.opacity=.6+.4*sin(t*8)
 }
 const dust=age-(pod?.hard?0:3)
 for(let [i,o] of fallout.entries()){
 o.visible=capsule.visible&&dust>=0&&dust<5
 if(!o.visible)continue
 let r=(pod.hard?8:4)*Math.sqrt(dust+.01)*(1+i%4*.21)
 o.position.set(x+cos(i*2.4)*r+dust,h+.23+Math.sqrt(dust)*(i%4)*.3,z+sin(i*2.4)*r)
 o.scale.setScalar(2+r*.6);o.material.opacity=(1-dust/5)*(pod.hard?.9:.47)
 }
 }
 let field=new T.Group(),markers=[],rocket=kit.unit(10),fire=new T.PointLight(0xff8149,0,40),flame=sprite(0xffb576,5,0,0,0,rocket),jets=[],slides=[],wheels=[],smoke=[]
 scene.add(field,fire,rocket)
 const rockGeo=new T.DodecahedronGeometry(1,1),rockMat=new T.MeshStandardMaterial({color:0x9f5947,map:tex('c7_1024'),roughness:.95})
 for(let i=0;i<23;i++){let o=new T.Mesh(rockGeo,rockMat);o.castShadow=true;scene.add(o);slides.push(o)}
 for(let i=0;i<25;i++)smoke.push(sprite(0xffcc9b,5,0,0,0,scene,.62,false))
 for(let i=0;i<10;i++)jets.push(sprite(0xffbd7a,1,0,0,0,rocket))
 function landmarks(l){
 field.clear();markers=[]
 function put(k,x,z,turn=0){let o=kit.unit(k);o.position.set(x,ground(x,z),z);o.rotation.y=turn;field.add(o);markers.push(o);shadow(o,k==11?2:5);return o}
 if(l==1){put(11,0,0);put(18,0,0)}
 if(l==2)for(let [x,z] of [[-60,-40],[58,-43],[5,66]])put(12,x,z)
 if(l==3)for(let a of [.2,2.29,4.39])put(3,36*sin(a),36*cos(a),a)
 if(l==4)for(let i=0;i<8;i++)put(12,50*sin(i*1.1),50*cos(i*1.1))
 if(l==6)put(15,-18,-24)
 if(l==7)put(13,0,0)
 if(l==8)put(14,-10,-21)
 if(l==11){put(14,19,-22);put(17,-15,-16)}
 }
 function effects(s,t){
 landing(s,t)
 const deep=s.l===4&&s.bore&&s.power?s.nodes.find(n=>n.k===1&&n.live&&n.on&&!n.dead):null
 for(let [head,n] of drills){
 const digging=n===deep,running=n.on&&n.live&&!n.dead&&s.power
 const cycle=digging?s.drill*1.55:s.t*.8
 head.rotation.y=running?cycle*4:0
 head.position.y=running?2.85+(digging?1.05:.29)*sin(cycle):1.62
 head.position.x=digging?.07*sin(t*34):0
 }
 const sos=s.call&&!s.call.back?s.call:s.l===7&&!s.rider?s.target:null
 pilot.visible=!!sos
 if(sos){pilot.position.set(sos.x+2.72,ground(sos.x+2.72,sos.z),sos.z);pilot.rotation.y=Math.atan2(s.car.x-pilot.position.x,s.car.z-sos.z)}
 rescue.visible=!!s.call&&!s.call.back
 if(rescue.visible)rescue.position.set(s.call.x,ground(s.call.x,s.call.z),s.call.z)
 let lift=s.l==11&&s.fire!=null?s.t-s.fire:-1,at=lift>=0&&lift<11
 let X=-15,Z=-16,Y=ground(X,Z)
 rocket.visible=s.l==11&&lift<10;rocket.position.set(X,Y+(at?.77*lift*lift:0),Z)
 flame.visible=at;flame.scale.set(6,10,1);fire.intensity=at?760+sin(t*51)*122:0;fire.position.copy(rocket.position);fire.position.y+=1
 jets.forEach((o,i)=>{o.visible=at;if(at){o.position.y=-i*.82+.4;o.position.x=.18*sin(i+t*46);o.scale.setScalar(2.26+i*.17+sin(t*57+i)*.7);o.material.opacity=.91-i*.074}})
 smoke.forEach((o,i)=>{o.visible=at;if(at){
 let f=(lift*.31+i*.16)%1;o.position.set(X+sin(i*82)*f*14,Y+f*f*4,Z+cos(i*82)*f*14)
 o.scale.setScalar(f*16+.4);o.material.opacity=(1-f)*.7}})
 let fall=s.t-s.fall
 slides.forEach((o,i)=>{o.visible=s.l==10&&fall>=-3&&fall<7;if(o.visible){let f=clamp((fall+3-i%7*.32)*.33,0,1),q=s.lane+5*sin(i*17),w=-36+i*3.23,x=s.axis=='x'?q:w,z=s.axis=='x'?w:q;o.position.set(x,ground(x,z)+.8+29*(1-f*f)-Math.max(0,fall-4)*1.6,z);o.rotation.set(f*i,2*f,i);o.scale.setScalar(1.32+cos(i)*.61)}})
 if(s.l==1||s.l==7){beacon.visible=false;let o=markers[0];o.visible=!!s.target&&!s.rider;if(o.visible){let {x,z}=s.target;o.position.set(x,ground(x,z),z);o.rotation.y=Math.atan2(x,z)}}
 if(s.l==1){let o=markers[1];o.visible=!!s.fork;if(o.visible){let {x,z}=s.fork;o.position.set(x,ground(x,z),z);o.rotation.y=Math.atan2(x,z)}}
 if(s.l==8)markers[0].rotation.y=t*.12
 if(s.l==3)markers.forEach((o,i)=>{o.rotation.z=s.facing==i?0:.6;o.rotation.y=.2+i*2.09+.3*sin(s.t*.055)})
 if(s.l==2&&s.target)beacon.visible=false
 }
 function makeLand(l){
 site=l;let rand=rng(812+l*451),offset=l*39.7
 land.traverse(o=>{if(o.isInstancedMesh)o.dispose();if(o.isMesh){o.geometry.dispose();if(o.material!=kit.ice)o.material.dispose()}});land.clear()
 dir=V(-.95+.22*(l%5),[.42,.67,.36,.29,.65,.23,.34,.51,.3,.62,.48,.42][l],-.79).normalize()
 let p=skyGeo.attributes.position,colors=[],col=C(0),cold=l==6
 horizon=C(cold?0xffdac1:[0xffc397,0xf2b58a,0xf8ba88,0xffc599][l%4])
 for(let i=0;i<p.count;i++){
 let a=V().fromBufferAttribute(p,i).normalize(),u=Math.max(0,a.dot(dir)),m=sm(a.y*1.6)
 col.copy(horizon).lerp(C(cold?0x597796:0x93514a),m).lerp(C(0x452e43),sm(a.y-.3))
 col.lerp(C(0xffefe1),u**12*.62).multiplyScalar(1+u**108*.34+(N(a.x*17,a.y*73)*.14-.07)*m)
 colors.push(col.r,col.g,col.b)
 }
 if(skyGeo.attributes.color){skyGeo.attributes.color.array.set(colors);skyGeo.attributes.color.needsUpdate=true}else skyGeo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 ground=(x,z)=>{
 let d=Math.hypot(x,z),u=x+offset,w=z-offset,f=N(u*.042,w*.042),g=N(u*.124,w*.124),k=N(u*.011,w*.011)
 let road=(f-.5)*1.8+(g-.5)*.52+(N(u*.6,w*.6)-.5)*.18
 let floorY=road*(.18+.98*sm((d-16)/47))+(k-.5)*6*sm((d-39)/67)
 // Wind-rippled beds and eroded scarps beyond the landing pad.
 let ridge=sin(u*.14+w*.085+4*k+2*f)
 floorY+=sm((d-28)/40)*(2.6*(f-.43)+.55*ridge+.33*sin(12*ridge)*g+2.4*Math.max(0,k-.48))
 let edge=abs(.88*x-.47*z+42*sin(z*.018))+18*f,outer=sm((d-131)/56)
 let h=0
 switch(l){
 case 0:h=(sm((edge-111)/29)*66+sm((d-287)/52)*51)*(.47+k*.78);break
 case 1:h=35*abs(sin(u*.02+w*.013))*k+sm((d-260)/120)*78;break
 case 2:h=68*sm((abs(sin(x*.021+.65*k))-.4)*3)*(.52+f);break
 case 3:h=160*sm((d-115)/360)*(.4+k)+28*f;break
 case 4:h=24*k+30*sm((d-290)/150)+6*sin(u*.031)*cos(z*.03);break
 case 5:h=67*sm((d-170)/80)+40*g;break
 case 6:h=48+29*sin(.023*x+2*k)+17*k;break
 case 7:h=(z<-90?1:.27)*sm((d-130)/380)*260+23*f;break
 case 8:h=33*cos(.02*d)+90*k;break
 case 9:h=99*sm((abs(x+sin(z*.018)*34)-68)/48)*(.35+k);break
 case 10:h=130*k*f+42*sin(d*.048);break
 default:h=165*sm(1-abs(x+65)/195)*sm((-z-88)/125)+95*sm((d-223)/130)*k
 }
 let y=h+8*f+3*g+N(u*.003,w*.003)*20
 let relief=[3,9,12,14,5,8,6,14,5,11,13,7][l]
 floorY+=sm((d-54)/73)*(relief*(k-.32)+2.3*sin(.06*x+.08*z+k*5)+1.2*f)
 return floorY+outer*(y+sin(y*.41)*1.78+sin(y*1.8)*.28)
 }
 let m=opt.quality?456:242,geo=new T.PlaneGeometry(1,1,m,m);geo.rotateX(-pi/2);p=geo.attributes.position
 let uv=geo.attributes.uv;colors=[]
 function stretch(q){return q*217+Math.sign(q)*Math.pow(abs(q),5.3)*418}
 for(let i=0;i<p.count;i++){
 let x=stretch(2*p.getX(i)),z=stretch(2*p.getZ(i)),y=ground(x,z),u=x+offset
 p.setXYZ(i,x,y,z);uv.setXY(i,x/13,z/13)
 let a=N(u*.069,z*.069),b=N(u*.014,z*.014),d=abs(y-ground(x+1,z))+abs(y-ground(x,z+1))
 let rock=sm(d*.68),layer=sin(y*.9+b*4)*.14+sin(y*.25+2*b)*.18
 col.set([0xef9a66,0xcd6443,0xd9815d,0xd28867,0xf0ad80,0xe88852,0xd9b3a4,0xb15d4a,0xec9a6e,0xf6ad78,0xc07751,0xe1a172][l])
 col.lerp(C(0x883f31),sm((b-.18)*1.53)*.69).lerp(C(0x773829),rock*.7)
 if(cold)col.lerp(C(0xbed8ff),.28+.72*sm(a*2+b-.81)).multiplyScalar(1.4)
 if(d>1)col.lerp(C(0xce8051),.17+.13*sin(y*1.21))
 col.multiplyScalar((1.95+a*.94+layer)*(1-.21*rock))
 colors.push(col.r,col.g,col.b)
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 terrain=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,map:tex('c1_1024'),normalMap:tex('n1_1024',1,true),normalScale:new T.Vector2(.56,.56),roughness:.98}));terrain.receiveShadow=true;land.add(terrain)
  // Sample the actual triangulation for contact points, including steep canyon walls.
 let heights=p
 function locate(q,axis,stride){
 let lo=0,hi=m
 while(hi-lo>1){let j=lo+hi>>1;if(axis.call(heights,j*stride)<q)lo=j;else hi=j}
 let a=axis.call(heights,lo*stride),b=axis.call(heights,hi*stride)
 return [lo,clamp((q-a)/(b-a),0,1)]
 }
 ground=(x,z)=>{
 let [i,a]=locate(x,heights.getX,1),[j,b]=locate(z,heights.getZ,m+1),k=i+j*(m+1)
 let y=heights.getY(k),u=heights.getY(k+1),v=heights.getY(k+m+1),w=heights.getY(k+m+2)
 return a+b<1?y+(u-y)*a+(v-y)*b:w+(v-w)*(1-a)+(u-w)*(1-b)
 }
 for(let j=0;j<3;j++){
 let count=[opt.quality?7000:3300,1460,520,330,420][j],geo=new T.DodecahedronGeometry(1,j<2?0:1),p=geo.attributes.position
 for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=.7+N(x*5+j,y*7+z)*.57;p.setXYZ(i,x*f+y*.22,y*f,z*f)}
 geo.computeVertexNormals()
 let mesh=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map:tex('c7_1024'),flatShading:true,roughness:1}),count),o=new T.Object3D()
 for(let i=0;i<count;i++){
 let a=rand()*2*pi,rad=[65,130,78,290,400][j]*rand()+(j>=3?145:j==2?51:4)
 let x=rad*cos(a),z=rad*sin(a),size=(.15+rand()**3)*[.15,.46,1.74,4.6,6][j]*(.12+1.5*sm((N(x*.088,z*.088)-.32)*2))
 o.position.set(x,ground(x,z)-.2*size,z);o.scale.set(size*1.34,Math.min(rad<127? .24:2,size*(j>2?.68:.3+rand()*.55)),size);o.rotation.set(rand()*.3,rand()*6,rand()*.3);o.updateMatrix();mesh.setMatrixAt(i,o.matrix)
 mesh.setColorAt(i,C(cold?0xbca9ac:rand()>.45?0x9d6250:0xad5131).multiplyScalar(.38+rand()*1.31))
 }
 mesh.castShadow=j>0;mesh.receiveShadow=true;land.add(mesh)
 }
 }
 // Wind-cut ice lenses. A fine continuous mesh follows the terrain, with
 // oxidised scree at the edge and narrow bands of darker fractured ice.
 const lensMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.32,metalness:.23,normalMap:tex('n7_1024',2,true),normalScale:new T.Vector2(.36,.36)})
 let lenses=[],last
 function iceField(s){
 for(let o of lenses)o.geometry.dispose()
 lenses=[]
 for(let [j,n] of s.ice.entries()){
 let geo=new T.PlaneGeometry(1,1,52,30),p=geo.attributes.position,colors=[],tone=C(0)
 for(let i=0;i<p.count;i++){
 let x=2*p.getX(i),z=-2*p.getY(i),a=j*32.3+s.l*3
 let u=x*4.5,v=z*2.7+.51*sin(x*6+a)
 let X=n.x+u*cos(a)-v*sin(a),Z=n.z+v*cos(a)+u*sin(a)
 let grain=N(13*x+a,12*z),d=Math.hypot(x,z)+.25*N(x*6+a,z*7)+.08*grain
 let crack=sin(x*17+z*5+2.4*N(x*8,z*6))
 let core=sm((.86-d)*5),vein=N(x*4+z*2+a,z*4)
 let shelf=sm((.69-d+.24*vein)*20),y=.01+.04*grain+core*(.14+.13*vein)+shelf*(.16+.3*vein)-.13*sm((crack-.68)*6)*core
 p.setXYZ(i,X,ground(X,Z)+y-.32*sm((d-.81)*4),Z)
 tone.set(0x8a4428).lerp(C(0xbe7b50),grain).lerp(C(0x346375),core).lerp(C(0x92bec9),shelf*(.45+.45*vein))
 if(core>.4&&shelf<.2)tone.multiplyScalar(.52+.46*grain)
 if(crack>.86||grain<.31)tone.multiplyScalar(.29+.23*grain)
 colors.push(tone.r,tone.g,tone.b)
 }
 geo.computeVertexNormals();geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 let o=new T.Mesh(geo,lensMat);o.receiveShadow=true;lenses.push(o)
 }
 }
 // Two tyre imprints per sample. Split long steps and conform both sides to
 // the triangular ground surface. Rebuild only after the rover has moved.
 const treadCanvas=document.createElement('canvas');treadCanvas.width=64;treadCanvas.height=128
 let ink=treadCanvas.getContext('2d')
 ink.fillStyle='#ffffff87';ink.fillRect(0,0,64,128);ink.strokeStyle='#ffffff';ink.lineWidth=8
 for(let i=-1;i<6;i++){ink.beginPath();ink.moveTo(0,25.6*i);ink.lineTo(32,25.6*i+8);ink.lineTo(64,25.6*i);ink.stroke()}
 const stripes=new T.BufferGeometry(),rp=new T.BufferAttribute(new Float32Array(360*12*3),3),uvs=[]
 for(let j=0;j<720;j++)uvs.push(0,0,1,0,1,1,0,0,1,1,0,1)
 stripes.setAttribute('position',rp);stripes.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 let ruts=new T.Mesh(stripes,new T.MeshBasicMaterial({map:new T.CanvasTexture(treadCanvas),side:T.DoubleSide,color:0x3b1309,transparent:true,depthWrite:false,opacity:.52,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}))
 ruts.frustumCulled=false;ruts.renderOrder=1;scene.add(ruts)
 let tip
 function tracks(s){
 let trail=s.track||[]
 if(trail.at(-1)===tip)return
 tip=trail.at(-1);let k=0
 for(let i=1;i<trail.length;i++){
 let a=trail[i-1],b=trail[i]
 if(dist(a,b)>3.6)continue
 for(let sign of [-1,1])for(let j of [0,1,3,0,3,2]){
 let p=j>1?b:a,d=1.4*sign+(j%2?.225:-.225),x=p.x+cos(p.yaw)*d,z=p.z-sin(p.yaw)*d
 rp.setXYZ(k++,x,ground(x,z)+.031,z)
 }
 }
 rp.needsUpdate=true;stripes.setDrawRange(0,k)
 }
 // A rolling dust front advances across world space. Fractional noise cuts
 // scallops in the leading edge and lets the backlight through thin areas.
 const puff=document.createElement('canvas');puff.width=puff.height=192
 let a=puff.getContext('2d'),map=a.createImageData(192,192)
 for(let i=0;i<192*192;i++){
 let x=i%192/96-1,y=floor(i/192)/96-1
 let g=N(x*4,y*4)*.5+N(x*9,y*9)*.27+N(x*23,y*23)*.16+N(x*42,y*42)*.07
 let d=Math.hypot(x,y),f=sm((1-d+(g-.56)*.62)*3)*sm((1-d)*5)
 let c=(.54+.64*g-.23*y)*235
 map.data.set([c,c*.89,c*.77,245*f],i*4)
 }
 a.putImageData(map,0,0)
 const dustMap=new T.CanvasTexture(puff)
 let wall=Array.from({length:56},(_,i)=>{
 let o=new T.Sprite(new T.SpriteMaterial({map:dustMap,color:i%2?0xca7950:0xf7b77b,transparent:true,depthWrite:false,fog:false}))
 scene.add(o);return o
 })
 function sand(s,t,storm){
 let ts=s.t% (s.mode==1?74:s.mode==3?81:92)
 wall.forEach((o,i)=>{
 let k=i%28,u=k*15-199,y=sin(i*27),z=-159+ts*9+18*y+(i<28?0:-26)
 let dx=u-camera.position.x,dz=z-camera.position.z
 o.visible=storm>0&&ts<43
 if(!o.visible)return
 o.position.set(u+sin(t*.32+i)*5,(i<28?9:19)+y*6,z)
 o.scale.set(48+y*14,(i<28?39:69)+y*19,1)
 o.material.opacity=.92*sm((Math.hypot(dx,dz)-48)/52)*storm
 o.material.rotation=.08*t*(k%2?1:-1)+i
 })
 }

 function assemble(s){
 for(let f of flashes)f.material.dispose()
 if(last!==s)iceField(s)
 units=[];drills=[];links=[];flashes=[];base.clear();ver=s.rev;last=s
 for(let n of s.nodes){
 let o=kit.unit(n.k);o.position.set(n.x,ground(n.x,n.z),n.z);base.add(o);shadow(o,n.k?6.7:10);units.push(o)
 if(n.k===1){
 const head=kit.unit(20)
 o.add(head);drills.push([head,n])
 }
 flashes.push(sprite(0xc0faff,1.43,0,n.k?.86:3.13,n.k?2.23:3.23,o))
 }
 for(let e of s.pipes){
 let a=units[e.a].position,b=units[e.b].position,l=a.distanceTo(b),section=Math.max(8,Math.round(l/4)*4),o=kit.pipe(section,!!e.closed)
 o.scale.z=l/section
 o.position.lerpVectors(a,b,.5);o.position.y+=.62;o.lookAt(b.x,b.y+.62,b.z);base.add(o);links.push(o)
 }
 lenses.forEach((o,i)=>{if(!s.ice[i].gone)base.add(o)})
 }

 // Set for the opening only: handwheels, steam jets, a falling pod and its airbag.
 let stage=null
 function openStage(s){
 const g=new T.Group(),ink=(c,m=.3,r=.5,e=0)=>new T.MeshStandardMaterial({color:c,metalness:m,roughness:r,emissive:e})
 const steelM=ink(0x8d8078,.6,.4),darkM=ink(0x2c2629,.3,.7),rim=new T.TorusGeometry(1.02,.15,12,40),spoke=new T.BoxGeometry(1.95,.16,.13),post=new T.CylinderGeometry(.17,.3,2.4,14),hub=new T.CylinderGeometry(.27,.27,.5,18),foot=new T.BoxGeometry(1.5,.7,1.2)
 const M=(geo,m,parent)=>{let o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;parent.add(o);return o}
 const wheels=s.open.valves.map(v=>{
 const o=new T.Group(),paintM=ink([0xc8402a,0xc8402a,0x2f9ea0,0xe0a33a,0xc8402a,0xc8402a][v.i],.25,.42,0x000000),w=new T.Group()
 o.position.set(v.x,ground(v.x,v.z),v.z);M(post,steelM,o).position.y=1.35;M(foot,darkM,o).position.y=.62;o.rotation.y=.39
 w.position.set(0,2.55,.22);w.rotation.x=-.42;o.add(w);const spin=new T.Group();w.add(spin)
 M(rim,paintM,spin);for(let i=0;i<3;i++)M(spoke,paintM,spin).rotation.z=i*pi/3;M(hub,steelM,spin).rotation.x=pi/2
 g.add(o);return {spin,paintM}
 })
 const bagM=ink(0xfff1df,.02,.85,0x3a1d10),bandM=ink(0xf0803a,.05,.8,0x2a0c02),ballG=new T.SphereGeometry(1,36,20),bandG=new T.TorusGeometry(1,.045,8,48)
 const bag=new T.Group();for(let i=0;i<5;i++){const o=new T.Group(),a=i*pi*2/5;M(ballG,bagM,o);const b=M(bandG,bandM,o);b.rotation.x=pi/2;b.scale.setScalar(1.004);o.position.set(i<5?sin(a)*2.5:0,1.9,cos(a)*2.5);o.scale.setScalar(2.35);bag.add(o)}
 g.add(bag)
 const crew=[kit.unit(19),kit.unit(19)];crew.forEach(o=>g.add(o))
 const steam=Array.from({length:264},()=>{const o=new T.Sprite(new T.SpriteMaterial({map:dustMap,color:0xffffff,transparent:true,depthWrite:false,fog:false,opacity:0}));g.add(o);return o})
 const nozzle=Array.from({length:12},()=>sprite(0xe8fbff,1,0,0,0,g,.9)),frost=Array.from({length:4},()=>{const o=new T.Mesh(plane,new T.MeshBasicMaterial({map:halo,color:0xf2fbff,transparent:true,opacity:.8,depthWrite:false}));o.rotation.x=-pi/2;g.add(o);return o})
 const tail=Array.from({length:46},(_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:dustMap,color:i%2?0xe9b08a:0xfff0dc,transparent:true,depthWrite:false,fog:false}));g.add(o);return o})
 const ring=Array.from({length:44},(_,i)=>{const o=new T.Sprite(new T.SpriteMaterial({map:dustMap,color:i%2?0xe8a173:0xc97850,transparent:true,depthWrite:false}));g.add(o);return o})
 const windows=Array.from({length:9},(_,i)=>{const a=.39+(i-4)*.36;return sprite(0xffc27a,1.7,sin(a)*3,3.8,cos(a)*3,g,.9)})
 const lights=s.nodes.map((n,i)=>sprite(0xffd9a0,i?7:12,n.x,ground(n.x,n.z)+(i?3:4),n.z,g,0))
 const fireball=sprite(0xffa552,9,0,0,0,g),core=sprite(0xfff3cf,4,0,0,0,g)
 scene.add(g);stage={g,wheels,bag,crew,steam,nozzle,frost,tail,ring,windows,lights,fireball,core,own:[...wheels.map(w=>w.paintM),steelM,darkM,bagM,bandM],geos:[rim,spoke,post,hub,foot,ballG,bandG]}
 }
 function closeStage(){
 stage.g.traverse(o=>{if(o.isSprite)o.material.dispose()});for(const m of [...stage.own,...stage.frost.map(o=>o.material)])m.dispose();for(const m of stage.geos)m.dispose()
 scene.remove(stage.g);stage=null
 }
 const pad3={x:8*.925-25*.38,z:-8*.38-25*.925},path=u=>{const k=Math.max(0,u)/26;return [pad3.x+k*(50*.925-100*.38),3.9+k**.8*25,pad3.z+k*(-50*.38-100*.925)]}
 function opening(s,t){
 const o=s.open,S=stage,now=s.t
 for(const f of fumes)f.visible=false
 S.wheels.forEach((w,i)=>{const v=o.valves[i];w.spin.rotation.z=-v.turn*pi*1.75;const glow=v.on?.34+.3*sin(t*6):0;w.paintM.emissive.set([0xff3a18,0xff3a18,0x20d0cc,0xffb020,0xff3a18,0xff3a18][i]).multiplyScalar(glow)})
 // Every particle is a function of its own birth time, so a shut valve lets the
 // plume tear away from the pipe and drift off instead of blinking out.
 const n=o.leaks.length,per=Math.min(88,Math.floor(S.steam.length/Math.max(1,o.leaks.filter(l=>l.shut==null||now-l.shut<2.6).length)))
 let k=0
 o.leaks.forEach((l,j)=>{
 const alive=l.shut==null||now-l.shut<2.6,y0=ground(l.x,l.z)+.75,life=1.9,F=S.frost[j%4]
 F.visible=true;F.position.set(l.x,ground(l.x,l.z)+.09+j*.004,l.z);F.scale.setScalar(Math.min(8,1+(l.shut==null?now-l.from:Math.max(2,l.shut-l.from))*1.2));F.material.opacity=.72
 for(let q=0;q<3;q++){const c=S.nozzle[j*3+q];if(!c)break;c.visible=l.shut==null;const d=q*.75+.2;c.position.set(l.x+l.dir[0]*d,y0+l.dir[1]*d,l.z+l.dir[2]*d);c.scale.setScalar(1.5+q*.5+.35*sin(t*61+q*2));c.material.opacity=.85-q*.18}
 if(!alive)return
 for(let i=0;i<per&&k<S.steam.length;i++){
 const p=S.steam[k++],cycle=now/life+i/per,f=cycle%1,age=f*life,born=now-age
 if(born<l.from||l.shut!=null&&born>l.shut){p.visible=false;continue}
 const a=i*2.399+Math.floor(cycle)*1.7,push=13.5*(1-(1-f)**2.3),wide=.25+f*3.5*(.35+(i*.618%1)),rise=f*f*2.4
 p.visible=true;p.position.set(l.x+l.dir[0]*push+cos(a)*wide+f*f*3.2,y0+l.dir[1]*push*.86+sin(a*1.7)*wide*.5+rise,l.z+l.dir[2]*push+sin(a)*wide)
 p.scale.setScalar(.75+f*6.6);p.material.rotation=a+f*1.2;p.material.opacity=.8*Math.min(1,f*14)*(1-f)**1.15
 }
 })
 for(;k<S.steam.length;k++)S.steam[k].visible=false
 for(let j=n;j<4;j++){S.frost[j].visible=false;for(let q=0;q<3;q++)S.nozzle[j*3+q].visible=false}
 const cut=o.valves[2].shut&&!o.won,win=o.won?now-o.won:-1
 S.windows.forEach((w,i)=>{w.material.color.set(cut?0xff2a12:win>.3?0xc9fff6:0xffc27a);w.material.opacity=cut?(sin(t*9+i)>.2?.95:.12)*(1-.5*o.dark):.6;w.scale.setScalar(cut?2.6:win>.3?1.8:1.4)})
 // Lights sweep outwards from the pod once everyone is down.
 S.lights.forEach((w,i)=>{const nn=s.nodes[i],on=win<0?0:sm((win-.5-Math.hypot(nn.x,nn.z)*.045)*3);w.visible=on>0;w.material.color.set(0xa8fff0);w.material.opacity=.3*on})
 if(win>=0)s.nodes.forEach(nn=>{if(win>.5+Math.hypot(nn.x,nn.z)*.045)nn.live=true})
 const pad=s.nodes[4],py=ground(pad.x,pad.z),since=o.land!=null?now-o.land:-1,full=o.bag
 const squash=since>=0?.62*exp(-since*2.1)*cos(since*8.5):0,flap=full<1&&full>0?.09*sin(t*19):0
 S.bag.visible=full>.01;S.bag.position.set(pad.x,py+.6,pad.z);const size=.12+.88*(1-(1-full)**2)
 S.bag.scale.set(size*(1+squash*.34+flap),size*(1-squash*.6-flap),size*(1+squash*.34))
 const falling=o.beat==2
 capsule.visible=falling;S.fireball.visible=S.core.visible=falling&&since<0
 if(falling){
 burn.visible=false;signal.material.opacity=.6+.4*sin(t*8)
 if(since<0){
 const [x,y,z]=path(o.fall);capsule.position.set(x,py+y+(full>.1?0:-3),z);capsule.rotation.set(.35*sin(t*1.3),t*.9,.5*sin(t*1.1)*sm(o.fall/5));capsule.scale.setScalar(1.75)
 const e=S.fireball.position.set(x,py+y+1,z);S.core.position.copy(e);S.fireball.scale.setScalar(10+2*sin(t*37)+o.fall*.62);S.core.scale.setScalar(5+sin(t*53))
 }else if(full>=.8){
 const h=4.5*size*(1-squash*.62)+2.6*abs(sin(since*4.1))*exp(-since*1.5)
 capsule.position.set(pad.x,py+h,pad.z);capsule.rotation.set(.12*sin(since*5)*exp(-since),1.2,.1*cos(since*5)*exp(-since));capsule.scale.setScalar(1.75)
 }else{capsule.position.set(pad.x,py-.3,pad.z);capsule.rotation.set(.3,1.2,1.25);capsule.scale.setScalar(1.75)}
 }else capsule.scale.setScalar(1)
 S.tail.forEach((p,i)=>{
 const f=(i+t*7%1)/S.tail.length,back=o.fall+f*7.5;p.visible=falling&&back<26&&(since<0||since<2.4)
 if(!p.visible)return
 const [x,y,z]=path(back);p.position.set(x+sin(i*5)*f*2.4,py+y+f*2+1,z+cos(i*3)*f*2);p.scale.setScalar(2.4+f*11+o.fall*.12);p.material.rotation=i*2.4;p.material.opacity=.72*(1-f)**1.1*(since<0?1:1-since/2.4)
 })
 S.ring.forEach((p,i)=>{
 p.visible=since>=0&&since<4.5;if(!p.visible)return
 const a=i*2.399,u=since/4.5,r=3+19*(1-(1-u)**3)*(.6+i%5*.13);p.position.set(pad.x+cos(a)*r,py+.8+u*3.4*(i%3+.4),pad.z+sin(a)*r);p.scale.setScalar(3.4+u*9);p.material.rotation=a+u;p.material.opacity=.75*(1-u)**1.3
 })
 S.crew.forEach((c,i)=>{c.visible=win>1.7+i*.5;if(!c.visible)return
 const u=sm((win-1.7-i*.5)/.6),x=pad.x+7.2+i*2.5,z=pad.z+1.6-i*.9;c.position.set(x,ground(x,z)+(1-u)*2+abs(sin((win+i*.3)*5.2))*.34,z);c.rotation.y=.39+.16*sin(win*4+i);c.scale.setScalar(1.75)})
 if(cut)sun.intensity*=1-.35*o.dark
 }
 const cam={yaw:.39,pitch:.63,range:47,x:0,z:0},ray=new T.Raycaster(),mouse=new T.Vector2(),point=V(),target=V(),eye=V()
 function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setPixelRatio(opt.quality/*ps+*/||self.__ps/*ps-*/?crisp.ratio(Math.min(devicePixelRatio,1.5)/*ps+*/,...(self.__ps?[0,0,0.78]:[])/*ps-*/):.78);r.setSize(innerWidth,innerHeight,false)}
 resize();addEventListener('resize',resize);crisp.on(resize)
 function project(o,h=1){point.set(o.x,ground(o.x,o.z)+h,o.z).project(camera);return [(point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2,point.z<1]}
 function pick(x,z){mouse.set(x/innerWidth*2-1,1-z/innerHeight*2);ray.setFromCamera(mouse,camera);return ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())}
  let axles=[]
 for(let side of [-1,1])for(let z of [-1.53,0,1.53]){
 let wheel=kit.unit(16);wheel.position.set(side*1.4,.64,z);rover.add(wheel);axles.push(wheel)
 }
 let previousTime=0,travel=0,lastRide=null,visual={x:0,z:0,yaw:0}
 function smoothCar(s,t,snap){
 let a=s.car,elapsed=Math.min(.25,Math.max(0,t-previousTime));previousTime=t
 let f=lastRide!=a||snap||dist(a,visual)>12?1:1-Math.exp(-elapsed*12)
 visual.x=mix(visual.x,a.x,f);visual.z=mix(visual.z,a.z,f)
 let d=a.yaw-visual.yaw;visual.yaw+=f*Math.atan2(sin(d),cos(d));visual.speed=a.speed
 lastRide=a;travel+=a.speed*elapsed
 for(let o of axles)o.rotation.x=travel/.64
 return visual
 }
 function render(s,mode,t,snap=false,discrete=snap){
 if(s.l!=site){makeLand(s.l);landmarks(s.l)}
 if(!!stage!=!!s.open||stage&&last!==s){if(stage){closeStage();capsule.scale.setScalar(1)}if(s.open)openStage(s)}
 if(ver!=s.rev||last!==s)assemble(s)
 let v=smoothCar(s,t,discrete),home=mode=='title',car=mode=='car',q=car?v:cam,angle=home?.69+.16*sin(t*.08):car?v.yaw+pi+cam.orbit:cam.yaw
 let pitch=home?-.019:car?.051:cam.pitch,range=home?(camera.aspect<1?24:20.1):car?11.15:cam.range
 target.set(home?(camera.aspect<1?-1.3:-3.33):q.x,home?3.57:ground(q.x,q.z)+(car?2.17:cam.lift??1.37),home?1:q.z)
 eye.set(sin(angle)*cos(pitch),sin(pitch),cos(angle)*cos(pitch)).multiplyScalar(range).add(target)
 if(car)eye.y=Math.max(eye.y,ground(eye.x,eye.z)+1.8)
 // Raise the orbit on approach, before the near plane reaches an array.
 if(!home)for(let n of s.nodes){
 const gap=Math.hypot(n.x-eye.x,n.z-eye.z)
 const radius=n.k===3?6:4
 const ceiling=ground(n.x,n.z)+(n.k===3?8.4:6.5)
 eye.y=Math.max(eye.y,mix(eye.y,ceiling,sm((radius+5-gap)/5)))
 }
 if(s.shake&&!opt.still)eye.x+=.16*sin(t*63)
 if(s.open&&!opt.still){const k=s.open.shake*.55;eye.x+=k*sin(t*63);eye.y+=k*.8*sin(t*51)}
 camera.position.lerp(eye,snap?1:.18);camera.lookAt(target);camera.updateMatrixWorld()
 for(let i=0;i<units.length;i++){
 let n=s.nodes[i],dx=eye.x-v.x,dz=eye.z-v.z,f=((n.x-v.x)*dx+(n.z-v.z)*dz)/(dx*dx+dz*dz||1)
 let ready=n.born!=null?sm((s.t-n.born+.2)/1.8):1;units[i].position.y=ground(n.x,n.z)-3.6*(1-ready)
 units[i].rotation.z=n.dead?.31:0
 if(n.k==3)units[i].rotation.y=n.shade?1.9:.17*sin(s.t/90)
 units[i].visible=!car||f<.04||f>1.31||Math.hypot(n.x-v.x-dx*f,n.z-v.z-dz*f)>(n.k==3?6:4)
 }
 sky.rotation.y=s.l===3?s.t*.0105:0
 if(s.l===3)dir.set(-.29,.29,-.79).normalize().applyAxisAngle(V(0,1,0),sky.rotation.y)
 sky.position.copy(camera.position);disc.position.copy(camera.position).addScaledVector(dir,900)
 sun.target.position.copy(target);sun.position.copy(target).addScaledVector(dir,113)
 let storm=s.storm?Math.min(1,s.storm/5):0
 scene.fog.color.copy(horizon).lerp(C(0xc87544),storm)
 scene.fog.density=.0034+storm*.009
 tracks(s);sand(s,t,storm);ruts.visible=!home
 sun.intensity=(3.55+1.1*(s.sun??1))*(1-storm*.81)*(s.blackout?.15:1)
 const chill=sm(s.cold/4),dose=sm(s.rad/4)
 scene.fog.color.lerp(C(0xbbd9ea),chill*.64)
 sky.material.color.set(0xffffff).lerp(C(0xa5c8eb),chill*.8)
 sun.color.set(0xffdfba).lerp(C(0xb4e4ff),chill)
 scene.environmentIntensity=s.blackout?.16:.44;fill.color.set(s.blackout?0x88bcff:0xffeede).lerp(C(0x86b7ff),chill);fill.intensity=s.blackout?.81:1.15;lamp.intensity=24+storm*33
 rover.position.set(home?4.9:v.x,ground(v.x,v.z)+abs(sin(t*32)*v.speed)*.004,home?.35:v.z);rover.rotation.order='YXZ';rover.rotation.y=home?-.43:v.yaw
 rover.rotation.x=-Math.atan((ground(v.x+sin(v.yaw),v.z+cos(v.yaw))-ground(v.x-sin(v.yaw),v.z-cos(v.yaw)))/2)
 // Sample front and rear axle crossings against the actual pipe spans.
 if(!home&&Math.hypot(v.x,v.z)<67){
 function clearance(offset){
 let x=v.x+sin(v.yaw)*offset,z=v.z+cos(v.yaw)*offset,rise=0
 for(let e of s.pipes){
 let a=s.nodes[e.a],b=s.nodes[e.b],dx=b.x-a.x,dz=b.z-a.z
 let f=clamp(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz||1),0,1)
 let d=Math.hypot(x-a.x-f*dx,z-a.z-f*dz)
 if(d<2.45)rise=Math.max(rise,sm(1-d/2.45)*(.84+.21*sm(1-Math.abs(f-.5)*10)))
 }
 return rise
 }
 const fore=clearance(1.55),aft=clearance(-1.55)
 rover.position.y+=Math.max((fore+aft)*.5,clearance(0)*.7)
 rover.rotation.x-=Math.atan2(fore-aft,3.1)
 }
 let goal=s.target
 for(let [o,m] of [[cargo,s.drop],[beacon,goal]]){o.visible=!!m;if(m)o.position.set(m.x,ground(m.x,m.z),m.z)}
 effects(s,t)
 flashes.forEach((o,i)=>{let n=s.nodes[i];o.material.color.set(dose?0xc298ff:n.live&&n.on&&s.power!==false?0xb0ffff:0xff3117);o.scale.setScalar(1.43+dose*.5);o.material.opacity=n.live&&!dose?.68:.55+.45*sin(8*t)})
 let leaks=s.pipes.filter(e=>e.broken&&!e.closed)
 fumes.forEach((o,i)=>{let e=leaks[i%leaks.length];o.visible=!!e;if(!e)return
 let f=(t*1.13+i*.391)%1;o.position.set(e.x+f*f*2+f*sin(i)*.62,ground(e.x,e.z)+.91+f*3.56,e.z+f*cos(i));o.scale.setScalar(.56+f*2);o.material.opacity=.7*(1-f)})
 bands.forEach((o,i)=>{let trail=i<14&&abs(v.speed)>1,u=(i*.477+t*(trail?1:.07))%1;o.visible=trail||storm>0||home||car
 if(trail){
 let d=(i%2?1:-1)*(1.44+u*.95),z=-Math.sign(v.speed)*(1.7+u*4.4)
 o.position.set(v.x+cos(v.yaw)*d+sin(v.yaw)*z,rover.position.y+.19+u*.51,v.z-sin(v.yaw)*d+cos(v.yaw)*z)
 o.scale.setScalar(.6+u*1.72);o.material.opacity=.22*(1-u)}
 else{o.position.set(target.x+u*164-82,1+i%7*1.8,target.z-65+sin(i*87)*89);o.scale.set(36,6+i%5,1);o.material.opacity=storm?.16:.032}})
 if(stage)opening(s,t)
 r.render(scene,camera)
 }
 cam.orbit=0;return {cam,render,project,pick,resize,r}
}
