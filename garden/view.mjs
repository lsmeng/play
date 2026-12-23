import {compose} from './borrow.mjs'
export function framing(){return compose(G,L,camera,grid)}
import {reflection} from './reflections.mjs'
import {contacts} from './patina.mjs'
import {square,at,affected} from './fold.mjs'
import {locate} from './cat.mjs'
import * as T from './lib/three.module.min.js'
import {Reflector} from './lib/Reflector.js'
import {V,U,xp,zp,outside,model,buildCell} from './models.mjs'
import {X,Z,K,cells,near,layout,height,sites,dist,send,ink} from './garden.mjs'
export const scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.065,240),renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'}),canvas=renderer.domElement
document.body.prepend(canvas)
const sun=new T.DirectionalLight(),sky=new T.HemisphereLight(),sea=new Reflector(new T.PlaneGeometry(360,360),{textureWidth:896,textureHeight:512,multisample:0}),clock={value:0}
sea.rotation.x=-Math.PI/2;sea.position.y=-.31
let mat=sea.material
mat.uniforms.clock=clock;mat.uniforms.tint={value:new T.Color()}
reflection(mat)
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.06
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-27,right:27,top:27,bottom:-27,far:110});sun.shadow.normalBias=.022;sun.shadow.bias=-.00024
// The projected texture is invariant while the lens is still. Keep water shading live,
// and refresh moving reflections independently. Every edit and camera change redraws.
const drawMirror=sea.onBeforeRender.bind(sea),oldPose=new T.Matrix4(),lens=new T.Matrix4()
let mirrorTime=-1,mirrorDirty=true
sea.onBeforeRender=(...args)=>{
 if(!mirrorDirty&&oldPose.equals(camera.matrixWorld)&&lens.equals(camera.projectionMatrix)&&clock.value-mirrorTime<.116)return
 oldPose.copy(camera.matrixWorld);lens.copy(camera.projectionMatrix)
 mirrorTime=clock.value;mirrorDirty=false
 drawMirror(...args)
}
scene.add(sun,sky,sea)
let points=Array.from({length:6},()=>new T.PointLight(0xff7521,0,6))
scene.add(...points)
let tiles=new T.Group()
scene.add(tiles)
for(let j=0;j<9;j++){
 let lines=new T.LineLoop(new T.BufferGeometry().setFromPoints([[-1,-1],[1,-1],[1,1],[-1,1]].map(([x,z])=>V(x*U*1.975,0,z*U*1.975))),new T.LineBasicMaterial({color:0xfff6dc,transparent:true,opacity:.65,depthTest:false}))
 lines.renderOrder=4;tiles.add(lines)
}
let previewKey='',prediction=new T.Group(),chain=[]
scene.add(prediction)
export function preview(i,brush){
 let k=i+' '+brush
 if(previewKey==k)return
 previewKey=k;prediction.clear()
 if(G.folded){
 tiles.children.forEach((o,j)=>{
 let k=at(j,5);o.position.set(xp(k)+U/2,height(G,k)+.38,zp(k)+U/2)
 let on=i>=0&&square(i)>=0&&affected(G.id,square(i)).includes(j)
 o.material.opacity=on?.99:.5;o.material.color.set(on?0xffbe44:0xfff6dc)
 })
 return
 }
 if(i<0||cam.walk||![1,2,3,4,7].includes(brush))return
 let probe={...G,a:G.a.slice()};probe.a[i]={...G.a[i]};ink(probe,i,brush)
 let next=layout(probe)
 let road=[...next.road].filter(j=>j!=i&&!L.road.has(j))
 for(let [n,j] of road.entries()){
 let o=chain[n]??=ring(0xffee97,.34);o.position.set(xp(j),height(G,j)+.35,zp(j));prediction.add(o)
 }
}
let fog=new T.FogExp2(0xffedce,.018);scene.fog=fog
const grid=new Map(),targets=new T.Group(),creatures=new T.Group(),rings=[],cat=model('cat'),guest=model('person'),moving=model('fish')
const boat=model('boat'),fx=new T.Group(),pattern=new T.Group()
scene.add(creatures,targets,cat,guest,moving,boat,fx,pattern)
let guide=ring(0xffef82,1.09);scene.add(guide)
const skyBall=new T.Mesh(new T.SphereGeometry(183,44,26),new T.ShaderMaterial({
 uniforms:{haze:{value:new T.Color()},blue:{value:new T.Color()},day:{value:1}},
 side:T.BackSide,depthWrite:false,
 vertexShader:`varying vec3 dir;void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec3 dir;uniform vec3 haze,blue;uniform float day;
 void main(){
 vec3 w=normalize(dir);float h=clamp(w.y*1.7,0.,1.);
 float f=distance(normalize(vec3(-.53,.42,-1.)),w);
 vec3 col=mix(haze,blue,pow(h,.75));
 col+=vec3(1.,.67,.31)*day*(.75*exp(-f*3.)+1.27*exp(-f*14.)+2.3*(1.-smoothstep(.039,.044,f)));
 gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`
}));skyBall.renderOrder=-5;scene.add(skyBall)

export function guideAt(i){
 guide.visible=i>=0
 if(i>=0)guide.position.set(xp(i),height(G,i)+.58,zp(i))
}
const soft=(()=>{
 let c=document.createElement('canvas');c.width=c.height=96;let g=c.getContext('2d'),r=g.createRadialGradient(48,48,1,48,48,48)
 for(let [t,v] of [[0,1],[.17,.43],[.55,.11],[1,0]])r.addColorStop(t,'rgba(255,245,195,'+v+')')
 g.fillStyle=r;g.fillRect(0,0,96,96);return new T.CanvasTexture(c)
})()
let amber=new T.SpriteMaterial({map:soft,color:0xff8c27,blending:T.AdditiveBlending,opacity:.71,depthWrite:false}),lights=new T.Group()
scene.add(lights)
const pool=[],trail=new T.Group();scene.add(trail)
function drape(path){
 trail.clear()
 for(let [k,i] of path.entries()){
 let r=pool[k]??=ring(0xffc342,.53)
 r.position.set(xp(i),height(G,i)+.49,zp(i));r.visible=false;trail.add(r)
 }
}
let particle=new T.SpriteMaterial({map:soft,color:0xffb22c,depthWrite:false,blending:T.AdditiveBlending})
let sparks=Array.from({length:136},()=>new T.Sprite(particle));fx.add(...sparks)

let fish=Array.from({length:14},()=>model('fish'));creatures.add(...fish)
function ring(col,r=.87){
 let o=new T.Mesh(new T.RingGeometry(r-.087,r,48),new T.MeshBasicMaterial({color:col,side:T.DoubleSide,depthWrite:false,transparent:true}))
 o.rotation.x=-Math.PI/2;return o
}
export let cursor=ring(0xfff4c1,1.17);scene.add(cursor)
const flakes=new T.BufferGeometry(),flakeMat=new T.PointsMaterial({size:.09,color:0xffaf61,transparent:true,opacity:.8}),flakesPos=new T.BufferAttribute(Float32Array.from({length:3900},()=>Math.random()*42-21),3)
flakes.setAttribute('position',flakesPos);let falling=new T.Points(flakes,flakeMat);falling.frustumCulled=false;scene.add(falling)
const bird=model('bird');scene.add(bird)
export let catCell=-1
export function catHint(){
 let d=cat.position.clone().sub(camera.position),range=d.length()
 let screen=cat.position.clone();screen.y+=.3;screen.project(camera)
 let centered=screen.z<1&&screen.z>0&&Math.abs(screen.x)<.5&&Math.abs(screen.y)<.58
 let delta=Math.atan2(-d.x,-d.z)-cam.yaw,side=Math.sin(delta)
 let sight=false
 if(cam.walk&&centered&&range<5.9&&range>1){
 let point=cat.position.clone();point.y+=.33;point.sub(camera.position)
 ray.set(camera.position,point.clone().normalize());ray.far=point.length()-.22
 sight=!ray.intersectObjects([...grid.values()].map(v=>v.o),true).length
 ray.far=Infinity
 }
 return {sight,range,dir:Math.cos(delta)<-.7?'↶':Math.abs(side)<.2?'↑':side<0?'→':'←',centered}
}
let back,last='',G,L,wet=[],low=false,arrive=[],ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0)
export let cam={yaw:.41,tilt:.87,zoom:43,x:0,z:0,walk:false,pitch:0,fov:60},trip=null
export function resize(l=low){
 low=l;renderer.setPixelRatio(low?.67:Math.min(devicePixelRatio,1.4));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
 sea.getRenderTarget().setSize(low?384:1280,low?240:720);sun.castShadow=!low;mirrorDirty=true;renderer.shadowMap.needsUpdate=true
}
window.addEventListener('resize',()=>resize())
function remove(obj){scene.remove(obj);obj.traverse(m=>m.geometry?.dispose())}
export function update(g,changed=[],motion=true){
 G=g;L=layout(g);contacts(g,L);catCell=locate(g,L);trip=null;trail.clear();previewKey='';prediction.clear()
 let {id,season,time,weather}=g,stamp=[id,season,time,weather,g.seed].join('/'),night=time==2
 if(stamp!=last){
 if(back)remove(back)
 back=outside(g);scene.add(back)
 let c=night?0x344a68:weather==1||weather==3?0x9dbec7:time==0?0xffd6ac:0xe6efe8
 scene.background=new T.Color(c);fog.color.set(c);fog.density=weather==3?.022:weather==1?.014:night?.014:.010
 let u=skyBall.material.uniforms
 u.haze.value.set(c);u.blue.value.set(night?0x0d1633:time==0?0xd87a56:weather?0x819eaa:0x558fc4);u.day.value=weather?.16:night?.32:1
 sky.color.set(night?0x95b8ff:0xd4e7fb);sky.groundColor.set(night?0x645369:0xc2b6a0);sky.intensity=night?1.14:1.18
 sun.color.set(night?0x95c1ff:time==0?0xffbc74:0xffdfad)
 sun.intensity=night?.89:weather==1||weather==3?1.24:3.85;sun.position.set(-26,time==0?12:29,-16)
 mat.uniforms.rain.value=Number(weather==1)
 mat.uniforms.tint.value.set(night?0x092934:season==3?0x5393a6:0x25524c)
 flakeMat.color.set(weather==2?0xffffff:weather==1?0xbfe5ff:season==0?0xffc2ba:0xff9e27)
 flakeMat.size=weather==1?.048:weather==2?.108:.073
 flakes.setDrawRange(0,weather==1||weather==2?1300:128)
 }
 for(let i of cells){
 let key=[stamp,g.lattice,JSON.stringify(g.a[i]),...L.links[i],L.road.has(i),...near(i).map(j=>g.a[j].t+g.a[j].w)].join(':')
 let old=grid.get(i);if(old?.key==key)continue
 if(old)remove(old.o)
 let o=buildCell(g,L,i);grid.set(i,{o,key});scene.add(o)
 if(changed.includes(i)&&motion&&g.a[i].t)arrive.push({o,t:clock.value})
 }
 last=stamp
 wet=cells.filter(i=>g.a[i].w)
 let list=[...L.of('l'),...L.halls]
 points.forEach((p,n)=>{let i=list[n];p.visible=night;p.intensity=i!=null&&night?29:0;if(i!=null)p.position.set(xp(i)+.3,1.65+height(g,i),zp(i)+.57)})
 lights.clear()
 if(night)for(let i of list.slice(0,60)){
 let offsets=g.a[i].t=='h'?[[1.46,1.46],[-1.46,1.46],[1.46,-1.46],[-1.46,-1.46]]:[[-.09,0]]
 for(let [x,z] of offsets){
 let o=new T.Sprite(amber);o.position.set(xp(i)+x,height(g,i)+(offsets.length>1?2.62:1.78),zp(i)+z);o.scale.setScalar(3.4);lights.add(o)
 }
 }
 for(let r of pattern.children){r.geometry.dispose();r.material.dispose()}pattern.clear()
 if(id==10){
 for(let i of L.of('r')){
 let w=(g.a[i].v+2)*U
 for(let d of [-.11,0,.11]){
 let r=ring(0xab9264,w+d);r.position.set(xp(i),.038,zp(i));pattern.add(r)
 }
 }
 for(let i of send(g,L).path){let r=ring(0xa14e22,.55);r.position.set(xp(i),.11,zp(i));pattern.add(r)}
 }
 targets.clear()
 sites[g.id][4].forEach((i,n)=>{let r=rings[n]??=ring(n==0?0xffffff:n==1?0xffba14:0xff7740);r.material.depthTest=false;r.renderOrder=6;r.position.set(xp(i),height(g,i)+.49,zp(i));targets.add(r)})
 mirrorDirty=true;renderer.shadowMap.needsUpdate=true
 return L
}
export function pick(x,y){
 ray.setFromCamera({x:2*x/innerWidth-1,y:1-2*y/innerHeight},camera)
 for(let h of G.id==1?[3,2,1,0]:[0]){
 plane.constant=-h;let p=ray.ray.intersectPlane(plane,V())
 if(p&&Math.abs(p.x)<16.9&&Math.abs(p.z)<16.9){
 let i=K(6+Math.round(p.x/U),6+Math.round(p.z/U))
 if(height(G,i)==h)return i
 }
 }
 return -1
}
export function show(i){cursor.visible=i>=0&&!cam.walk;if(cursor.visible)cursor.position.set(xp(i),height(G,i)+.46,zp(i))}
export function startTrip(p,win=false){trip={p,t:clock.value,win};drape(p)}
export function view(){
 let {x,z,yaw:a,zoom:r,walk,tilt:b,pitch,fov}=cam,cs=Math.cos,sn=Math.sin
 let i=K(Math.round(x/U)+6,Math.round(z/U)+6)
 if(!walk){
 camera.position.set(x+r*sn(a)*cs(b),1+r*sn(b),z+r*cs(a)*cs(b));camera.lookAt(x,1,z)
 }else{
 camera.position.set(x,1.56+height(G,i)+(L.road.has(i)&&G.a[i]?.w?.28:0),z)
 camera.rotation.order='YXZ';camera.rotation.set(pitch,a,0)
 }
 skyBall.position.copy(camera.position);camera.fov=walk?fov:43;camera.updateProjectionMatrix();camera.updateMatrixWorld()
}
export function frame(t,hide=false){
 if(hide&&clock.value===t)mirrorDirty=true;clock.value=t;view();tiles.visible=!!G.folded&&!hide&&!cam.walk&&!G.boat;prediction.visible=!hide&&!cam.walk
 fog.density=(G.weather==3?.024:G.weather==1?.019:G.time==2?.014:G.time==0?.016:.013)*Math.min(1,49/cam.zoom)
 trail.visible=!hide;targets.visible=!hide&&!cam.walk;cursor.visible=cursor.visible&&!hide&&!cam.walk
 guide.visible=guide.visible&&!hide&&!cam.walk;guide.scale.setScalar(.94+Math.sin(t*4)*.16);for(let r of rings)r.scale.setScalar(1+.094*Math.sin(t*3))
 arrive=arrive.filter(({o,t:b})=>{let d=Math.min(1,(t-b)*3.6);o.scale.y=1-(1-d)**3;mirrorDirty=true;renderer.shadowMap.needsUpdate=true;return d<1})
 for(let j=0;j<fish.length;j++){
 let i=wet[(j*37)%wet.length],f=fish[j];f.visible=G.id!=2&&i!=null&&j<wet.length;if(!f.visible)continue
 let a=t*.63+j*43;f.position.set(xp(i)+.83*Math.sin(a),-.337+Math.sin(t*2+j)*.026,zp(i)+.7*Math.cos(a));f.rotation.y=a+1.57+.19*Math.sin(t*6)
 }
 boat.visible=!!G.boat
 if(boat.visible){let b=G.boat,i=b.i,j=b.trail.at(-2)??i;boat.position.set(xp(i),-.16+.04*Math.sin(t*2),zp(i));boat.rotation.y=Math.atan2(xp(i)-xp(j),zp(i)-zp(j))}
 moving.visible=false;fx.visible=false
 if(trip){
 let {p,t:b,win}=trip,k=(t-b)*Math.max(2.8,p.length/6),n=Math.floor(k)
 trail.children.forEach((r,j)=>{r.visible=j<=n;r.material.opacity=.81})
 if(n>=p.length){if(t-b>9){trip=null;trail.clear()}}
 else{
 let i=p[n],j=p[n+1]??i
 moving.visible=G.id==0;moving.scale.setScalar(1.64);moving.position.set(xp(i),height(G,i),zp(i)).lerp(V(xp(j),height(G,j),zp(j)),k-n);moving.position.y+=G.a[i].w?-.14:.37
 moving.rotation.y=Math.atan2(xp(j)-xp(i),zp(j)-zp(i))
 }
 fx.visible=win||!!p.length
 for(let [j,o] of sparks.entries()){
 let i=p[j%p.length]??84,h=(t-b)*1.1+j*.381,q=(h%4),r=.19+q*.47
 o.position.set(xp(i)+r*Math.cos(j*7+t),height(G,i)+q*(win?2:.38),zp(i)+r*Math.sin(j*7+t))
 o.scale.setScalar((win?.87:.42)*(1-q/4))
 o.visible=j%p.length<=n
 }
 }
 let c=G.hunt?catCell:L.halls[0]??84;cat.visible=c>=0
 if(cat.visible){
 let b=G.a[c],hall=b.t=='h',tree=b.t=='t',cave=b.t=='r'&&b.v>=2,stone=b.t=='r'&&!cave
 let along=cave&&L.links[c].some(j=>Z(j)==Z(c))
 cat.position.set(xp(c)+(hall?.8:tree?.69:along?.93:0),height(G,c)+(hall?.42:stone?1.16+b.v*.69:L.bridges.includes(c)?.29:b.w?-.09:.03),zp(c)+(hall?.93:along?0:cave?.92:tree?.68:.31))
 cat.rotation.y=(G.hunt?Math.atan2(camera.position.x-cat.position.x,camera.position.z-cat.position.z):0)+.36*Math.sin(t)
 cat.position.y+=.016*Math.sin(t*3)
 }
 bird.visible=wet.length>5&&G.id!=2
 if(bird.visible){let i=wet[3];bird.position.set(xp(i)+.81,height(G,i)-.21,zp(i)+.64);bird.rotation.y=t*.24}
 let a=L.chains[0];guest.visible=!!a
 if(a){
 let k=(.5+.499*Math.sin(t*.32))*(a.length-1),n=Math.floor(k),i=a[n],j=a[n+1];guest.position.set(xp(i),height(G,i)+(G.a[i].w?.29:.12),zp(i)).lerp(V(xp(j),height(G,j)+(G.a[j].w?.29:.12),zp(j)),k-n)
 if(guest.position.distanceTo(camera.position)<3)guest.visible=false
 }
 for(let j=0;j<flakes.drawRange.count;j++){
 let y=flakesPos.getY(j)-(G.weather==1?.23:G.weather==2?.032:.014)
 flakesPos.setY(j,y<-.35?18:y)
 }
 flakesPos.needsUpdate=true;falling.position.x=Math.sin(t*.42)*2
 renderer.render(scene,camera)
}
