import {Reflector} from './lib/Reflector.js'
import {patrol} from './night.mjs'
import * as T from './lib/three.module.js'
import {mergeGeometries} from './lib/buffer.js'
import {fresco,canvas,pen,wheel,drawBoard} from './paint.mjs'
import {stage,view,wake,brightness} from './first.mjs?v=o1'
import {spans,beacon as lightState,floorY,types,rand,TAU,place,colors,open,clamp} from './logic.mjs'
const V=T.Vector3,PI=Math.PI,loader=new T.TextureLoader(),tex={}
for(let i of [1,3,4,5,7])for(let p of ['c','n']){
 let t=tex[p+i]=loader.load('./art/'+p+i+'_1024.webp');if(p==='c')t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4}
function map(c){let m=new T.CanvasTexture(c);m.colorSpace=T.SRGBColorSpace;m.anisotropy=4;return m}
let gl=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:false})
document.body.prepend(gl.domElement)
gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFShadowMap;gl.shadowMap.autoUpdate=false;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.14
export const cam=new T.PerspectiveCamera(59,1,.055,160),renderer=gl
cam.rotation.order='YXZ'
let nKey,scene,batch,level,R,boxes,anims,boards,oil,lamp,light,cloths,board,grid,targets,look,prev='',scale=1,novice=false,sky=null,opening=null,dims=[],now={}
export function size(q=1){
 scale=q;gl.setPixelRatio(q===1/*ps+*/||self.__ps/*ps-*/?crisp.ratio(1/*ps+*/,...(self.__ps?[0,0,0.59]:[])/*ps-*/):q);gl.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
}
function mat(c,i,metalness=0,roughness=.84){
 return new T.MeshStandardMaterial({color:c,map:i?tex['c'+i]:null,normalMap:i?tex['n'+i]:null,normalScale:new T.Vector2(.76,.76),roughness,metalness})}
const basic=(c,o=1)=>new T.MeshBasicMaterial({color:c,opacity:o,transparent:o<1,depthWrite:o===1})
function mesh(geo,m,parent=scene,x=0,y=0,z=0){let a=new T.Mesh(geo,m);parent.add(a);a.position.set(x,y,z);a.receiveShadow=true;return a}
function group(parent=scene,x=0,y=0,z=0,a=0){let g=new T.Group();parent.add(g);g.position.set(x,y,z);g.rotation.y=a;return g}
function put(geo,m,p,x,y,z,ax=0,ay=0,az=0){
 if(!geo.index){geo.setIndex(Array.from({length:geo.attributes.position.count},(_,i)=>i))}
 p.updateWorldMatrix(true,false);geo.rotateX(ax);geo.rotateY(ay);geo.rotateZ(az);geo.translate(x,y,z);geo.applyMatrix4(p.matrixWorld)
 if(!batch.has(m))batch.set(m,[]);batch.get(m).push(geo)
}
function box(p,m,x,y,z,w,h,d,a=0,b=0,c=0){
 let g=new T.BoxGeometry(w,h,d),uv=g.attributes.uv
 for(let i=0;i<24;i++){let k=i>>3;uv.setXY(i,uv.getX(i)*(k===0?d:w)*.44,uv.getY(i)*(k===1?d:h)*.44)}
 put(g,m,p,x,y,z,a,b,c)
}
function cyl(p,m,x,y,z,r,h,r2=r,n=20,a=0,b=0,c=0){put(new T.CylinderGeometry(r,r2,h,n),m,p,x,y,z,a,b,c)}
function ring(p,m,x,y,z,r,d,n=72){put(new T.TorusGeometry(r,d,8,n),m,p,x,y,z)}
function tile(p,m,x,y,z,w,h){return mesh(new T.PlaneGeometry(w,h),m,p,x,y,z)}
function fire(p,x,y,z,h){
 let m=new T.SpriteMaterial({map:oil,color:0xff9134,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 let s=new T.Sprite(m);s.position.set(x,y,z);p.add(s);let a=R()*7,far=s.getWorldPosition(new V()).z
 anims.push(t=>{let k=(novice?wake(now,far):1)*h*(1+.08*Math.sin(t*14+a)+.046*Math.sin(25*t));s.scale.set(k,k*1.14,1)})
}
function crag(p,x,y,z,w,h,d,m){
 let g=new T.SphereGeometry(1,20,18),a=g.attributes.position,b=g.attributes.uv
 for(let i=0;i<a.count;i++){
 let u=a.getX(i),v=a.getY(i),t=a.getZ(i),l=.88+.087*Math.sin(v*17)+.03*Math.sin(t*16+u*14)+R()*.067
 let f=q=>Math.sign(q)*Math.pow(Math.abs(q),.73)
 a.setXYZ(i,w*(l*f(u)+v*.12),h*(f(v)+.05*Math.sin(u*6)),d*l*f(t));b.setXY(i,b.getX(i)*w*1.6,b.getY(i)*h*.57)
 }g.computeVertexNormals();put(g,m,p,x,y,z)
}
function shaft(x,y,z,dx,dz,r,color,alpha){
 let a=new V(x,y,z),b=new V(x+dx,-.15,z+dz),d=b.clone().sub(a)
 let geo=new T.CylinderGeometry(r*.56,r,d.length(),48,1,true)
 let m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{col:{value:new T.Color(color)},alpha:{value:alpha}},vertexShader:`
 varying vec2 v; varying vec3 n,w;
 void main(){v=uv;n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*p;}`,
 fragmentShader:`varying vec2 v;varying vec3 n,w;uniform vec3 col;uniform float alpha;
 void main(){float f=clamp(dot(normalize(n),-normalize(w)),0.,1.);float k=sin(v.x*119.)*.05+sin(v.x*62.)*.08+.85;
 gl_FragColor=vec4(col,k*pow(f,1.9)*alpha*smoothstep(0.,.32,v.y)*smoothstep(0.,4.,length(w))*(.55+v.y));}`})
 dims.push(k=>m.uniforms.alpha.value=alpha*k)
 let s=mesh(geo,m);s.quaternion.setFromUnitVectors(new V(0,-1,0),d.normalize());s.position.lerpVectors(a,b,.5)
}
let isNight=false,atlasLevel=-1,paintings=new Map()
function muralSheet(l,i){
 if(l!==atlasLevel){paintings.clear();atlasLevel=l}
 if(!paintings.has(i))paintings.set(i,fresco(l,i!==0,i===-1,Math.max(0,i)))
 return paintings.get(i)
}
export function build(l=0,night=null,first=false){
 novice=first;opening=null;dims=[];nKey=night;isNight=!!night
 if(scene){
 let all=new Set();scene.traverse(o=>{o.geometry&&all.add(o.geometry);if(o.material){all.add(o.material);for(let k of [o.material.map,o.material.normalMap])if(k&&!Object.values(tex).includes(k))all.add(k)}o.shadow?.dispose();if(o.isReflector)o.getRenderTarget().dispose()});all.forEach(a=>a.dispose());gl.renderLists.dispose()
 }
 scene=new T.Scene();scene.add(cam);cam.clear();level=l;prev='';R=rand(123+l*731);anims=[];batch=new Map();boards=[];cloths=[]
 let water=[2,7,10].includes(l),outdoor=[2,3,6,8].includes(l),cold=[1,5,6,8,10].includes(l)
 let W=Math.abs(place(1,l).x),N=place(0,l).z,S=place(5,l).z
 let stone=mat(cold?0xa89580:0xdcb48a,1),rock=mat(cold?0x938881:0xba8159,7),dark=mat(0x966c50,1),wood=mat(0xd18d5c,3),red=mat(0xad321f,4),green=mat(0x22655f,4),gold=mat(0xe99636,5,.42,.39),bronze=mat(0xbd7432,5,.28),black=mat(0x281911,5),sand=mat(0xe5bc84,1),shine=basic(0xffd794),coals=basic(0xff8a2b)
 scene.background=new T.Color(cold?0x487080:0xffe6bd);scene.fog=new T.FogExp2(cold?0x27404a:0x866551,outdoor?.018:.025)
 let amb=new T.HemisphereLight(cold?0xbcdfff:0xffe5d6,0xe39363,cold?.95:1.17);scene.add(amb)
 let sun=new T.DirectionalLight(cold?0xc2edff:0xffde9e,cold?3:4.4);sun.position.set(10,25,5);sun.target.position.set(-3,0,-7);scene.add(sun,sun.target);sun.castShadow=true;sun.shadow.autoUpdate=false;sun.shadow.needsUpdate=true
 Object.assign(sun.shadow.camera,{left:-26,right:26,top:25,bottom:-25,near:.5,far:71});sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(2048,2048);sun.shadow.normalBias=.026;sun.shadow.bias=-.00015
 if(first){let sky=scene.background.clone(),fog=scene.fog.color.clone(),night=new T.Color(0x16202c),dusk=new T.Color(0x170e0a)
 dims.push(k=>{amb.intensity=1.17*(.1+.9*k);sun.intensity=4.4*(.05+.95*k);scene.background.copy(night).lerp(sky,k);scene.fog.color.copy(dusk).lerp(fog,k)})}
 let c=canvas(128),gr=c.createRadialGradient(64,64,1,64,64,64)
 for(let [p,v] of [[0,1],[.046,1],[.12,.65],[.3,.21],[.6,.068],[1,0]])gr.addColorStop(p,'rgba(255,249,213,'+v+')')
 c.fillStyle=gr;c.fillRect(0,0,128,128);oil=map(c.canvas)
 // Translucent tongues share a feathered mask, with independent sway per bowl.
 let flame=canvas(128)
 for(let i=0;i<24;i++){
 let w=1-i/25
 flame.fillStyle=i<10?'rgba(243,74,7,.13)':i<17?'rgba(255,163,26,.21)':'rgba(255,244,164,.46)'
 flame.save();flame.translate(64,119);flame.scale(w,Math.sqrt(w))
 flame.fill(new Path2D('M-2 0 C-55 -10 -13 -49 -25 -72 Q-8 -61 -12 -34 Q15 -62 6 -117 C40 -74 -3 -58 26 -38 Q35 -50 35 -59 Q58 -3 -2 0'))
 flame.restore()
 }
 let ember=map(flame.canvas)
 function beacon(p,x,y,z,k=1){
 cyl(p,bronze,x,y+.46*k,z,.11*k,.95*k,.25*k)
 for(let i=0;i<4;i++)cyl(p,gold,x,y+(.75+i*.08)*k,z,(.23+.046*i)*k,.05*k)
 cyl(p,coals,x,y+1.02*k,z,.33*k,.035*k)
 let m=new T.SpriteMaterial({map:ember,transparent:true,depthWrite:false,toneMapped:false})
 let flicker=new T.Sprite(m),phase=R()*7;p.add(flicker);flicker.center.set(.5,.08)
 flicker.position.set(x,y+1.025*k,z);let far=flicker.getWorldPosition(new V()).z
 anims.push(t=>{
 let pulse=.11*Math.sin(17*t+phase)+.08*Math.sin(11*t-phase)
 let up=novice?wake(now,far):1
 flicker.scale.set(up*k*(.69-pulse*.6),up*k*(.79+pulse),1)
 m.rotation=.105*Math.sin(7*t+phase)+pulse*.53
 })
 fire(p,x,y+1.2*k,z,4*k)
 }
 function post(p,x,z,h,r=1){
 cyl(p,l%3?green:red,x,h/2,z,.4*r,h,.49*r,24)
 for(let j of [0,h-1.6])for(let i=0;i<7;i++)cyl(p,[dark,stone,gold,wood,green,gold,bronze][i],x,j+.13+i*.21,z,r*[.89,.8,.74,.66,.57,.6,.56][i],.23)
 for(let i=0;i<3;i++)box(p,i%2?green:wood,x,h-1+i*.39,z,(1.6+i*.7)*r,.33,(1.45+i*.5)*r)
 for(let i=0;i<12;i++){let q=i*PI/6;cyl(p,gold,x+Math.cos(q)*.455*r,2.1,z+Math.sin(q)*.455*r,.012,.92,.037,5)}
 }
 function roof(p,x,y,z,w,d){
 for(let i=0;i<4;i++)box(p,[wood,green,gold,red][i],x,y+.22*i,z,w+i*.34,.21,d+i*.33)
 for(let j=-1;j<2;j+=2)for(let i=0;i<13;i++){
 let u=i/12-.5
 box(p,green,x+u*(w+1.4),y+1.05+Math.pow(u*2,6)*.48,z+j*(d+.8)*.25,(w+1.8)/12,.23,(d+1.3)*.6,j*.29,0,u**5*14)
 cyl(p,bronze,x+u*(w+1.4),y+.85+Math.pow(u*2,6)*.48,z+j*(d+1.1)/2,.088,.17,.088,10,PI/2)}
 box(p,gold,x,y+1.55,z,w,.19,.22)
 }
 // scored pavers, stepped curbs and eroded dunes
 let gorge=l===3&&!night
 box(scene,gorge?black:dark,0,gorge?-15:-2.04,-1,2*W+10,.52,50)
 for(let i=-9;i<=9;i++)for(let j=-14;j<=12;j++){
 let x=i*1.83+(j%2)*.91,z=j*1.64
 if(Math.abs(x)>W+1||gorge&&j>=-5&&j<=-1)continue
 let slab=new T.BoxGeometry(1.829,.47,1.639,2,1,2),a=slab.attributes.position
 for(let k=0;k<a.count;k++)a.setY(k,a.getY(k)+([2,7].includes(l)?0:floorY(l,x+a.getX(k),z+a.getZ(k))))
 slab.computeVertexNormals()
 put(slab,l===4?sand:l===3?wood:l===1?dark:Math.abs(x)<3?stone:R()<.55?dark:stone,scene,x,-.245+R()*.014,z)
 }
 if(![1,3,4,8,10].includes(l))for(let j of [-1,1])for(let x of [2.48,2.62])box(scene,bronze,x*j,.014,-1,.06,.03,S-N+3)
 for(let i=0;i<650;i++){
 let x=(R()>.5?1:-1)*(3+R()*W),z=N+R()*(S-N),k=.02+.28*R()**5
 if(gorge&&z> -9.5&&z<-.52)continue
 put(new T.DodecahedronGeometry(k),i%3?rock:dark,scene,x,.02+floorY(l,x,z),z,R(),R(),R())}
 for(let j of [-1,1]){
 for(let i=0;i<12;i++){let z=N-2+i*4
 crag(scene,j*(W+8.65+R()*2),6,z,4+R()*2,8+R()*13,4+R()*4,i%2?rock:dark)
 crag(scene,j*(W+5.8),-.6,z,1+R()*3,.5+R(),3.7,sand)}
 for(let i=-3;i<=3;i++)crag(scene,i*5,5,(j===1?S:N)+j*7.65,6+R()*2,10+R()*12,4+R()*2,i%2?dark:rock)
 if(!outdoor)for(let i=0;i<6;i++)crag(scene,13*j,20,N+i*7,9+R()*5,3.4+R()*3,10,dark)
 if(![1,4,7,8].includes(l))for(let i=0;i<4;i++){
 let z=[N+2,-3.7,9,S-1][i]
 post(scene,j*(W-1.4),z,10.5,1.18);beacon(scene,j*(W-2.4),0,z,1.18)
 }
 box(scene,red,j*(W-4),10.8,-2,1,.8,S-N+3)
 if(![1,3,4,5,7,8,10].includes(l))for(let h of [5.9,11.4]){box(scene,wood,j*(W-1),h,-2,5,.4,S-N+1)
 for(let i=0;i<40;i++)box(scene,red,j*(W-3.42),h+.67,N+i,.12,1.4,.13)
 for(let dh of [.49,1.22])box(scene,gold,j*(W-3.45),h+dh,-2,.1,.1,S-N+2)}
 }
 let silk=mat(l%2?0x34908b:0xb42415,4);silk.side=T.DoubleSide
 function veil(x,z,y,h,w){
 let geo=new T.PlaneGeometry(w,h,16,32),pos=geo.attributes.position,uv=geo.attributes.uv
 // Keep the mirror rows clear of hanging silk
 if(novice&&Math.abs(x)<7.4&&y-h<6.4)x=Math.sign(x)*7.4
 for(let i=0;i<pos.count;i++){let a=uv.getX(i),b=uv.getY(i)
 pos.setXYZ(i,(a-.5)*w+Math.sin(b*5)*w*.13,(b-.5)*h+.15*Math.sin(a*9),Math.sin(a*15+b)*.17+.55*Math.cos(b*6))}
 geo.computeVertexNormals();let v=mesh(geo,silk,scene,x,y-h/2,z);v.castShadow=true;cloths.push([pos,pos.array.slice(),R()*8])
 }
 if(![1,3,4,5,6,7,8,11].includes(l))for(let i=0;i<14;i++){let j=i%2?1:-1;veil(j*(4.6+R()*4),N+1+R()*(S-N),11+R()*4,5+R()*5,1+R()*1.25)}
 let mural=map(muralSheet(l,0)),main=mat(0xffffff);main.map=mural;main.emissiveMap=mural;main.emissive.setScalar(.25)
 let fragments=map(muralSheet(l,-1))
 let panels=[main]
 for(let i=1;i<=5;i++){
 let panel=mat(0xfff1db)
 panel.map=panel.emissiveMap=map(muralSheet(l,i));panel.emissive.setScalar(.22)
 panels.push(panel)
 }
 if(first)dims.push((k,late)=>panels.forEach((m,i)=>m.emissive.setScalar((i?.22:.25)*(.06+.94*k)+(i?0:late))))
 for(let i=0;i<6;i++){
 let {x,z,a}=place(i,l),p=group(scene,x,floorY(l,x,z),z,a),center=i===0||i===5
 box(p,dark,0,3.1,-.53,10,6.5,1)
 tile(p,panels[i],0,2.94,.04,7,5)
 for(let j of [-1,1]){
 post(p,4.04*j,.2,6.3,.79)
 for(let k=0;k<3;k++){
 let m=[red,gold,green][k]
 box(p,m,j*(3.55+.08*k),2.9,.12,.09,5.4,.13)
 box(p,m,0,2.94+j*(2.55+.08*k),.14,7.22,.09,.15)}
 beacon(p,j*3.47,0,1.12,.9)
 }
 roof(p,0,5.92,0,9.4,1.7)
 if(center&&![1,3,4,5,7,8,10,11].includes(l)){
 box(p,stone,0,12,-1.35,16,13,.95)
 tile(p,i===0?main:panels[3],0,12.45,-.83,13.6,10.65)
 for(let j of [-1,1]){post(p,j*7.3,-.52,18.7,1.4);veil(x+j*5.95,z+(i?-1:1),18,9,1.21)}
 for(let k of [4.72,4.84,5.13])ring(p,k<4.8?gold:bronze,0,12.6,-.72,k,.055)
 for(let k=0;k<56;k++){
 let b=TAU*k/56
 box(p,gold,5*Math.cos(b),12.6+5*Math.sin(b),-.64,.21,.21,.12,0,0,b+.7)}
 roof(p,0,18.1,-1.2,16,2.5)
 }
 let emblem=group(p,0,5.85,.56)
 let seal=mesh(new T.TorusGeometry(.34,.06,10,36),basic(0xffcc78),emblem)
 let core=mesh(new T.OctahedronGeometry(.21),basic(0xffedb5),emblem)
 let wipe=tile(p,new T.MeshBasicMaterial({map:fragments,transparent:true,opacity:0}),0,2.94,.061,7,5),spread={value:0}
 let uv=wipe.geometry.attributes.uv
 for(let k=0;k<uv.count;k++)uv.setXY(k,(i%3+uv.getX(k))/3,(1-(i/3|0)+uv.getY(k))/2)
 let u={value:new V()}
 wipe.material.onBeforeCompile=shader=>{
 shader.uniforms.beam=u;shader.uniforms.spread=spread
 shader.vertexShader='varying vec3 worldP;\n'+shader.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nworldP=(modelMatrix*vec4(position,1.)).xyz;')
 shader.fragmentShader='varying vec3 worldP; uniform vec3 beam;uniform float spread;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','if(opacity<0.9||spread>0.&&spread<1.) diffuseColor.a*=smoothstep(.921-spread*2.2,.985-spread*2.,dot(normalize(worldP-cameraPosition),beam));\n#include <opaque_fragment>')
 }
 boards.push({p,seal,core,wipe,u,spread})
 }
 for(let i=0;i<6;i++){let j=i%2?1:-1
 for(let k=0;k<5;k++){
 let p=group(scene,j*(W+4.65+i*1.3),k*3.8,N+5+i*5)
 box(p,stone,0,1.55,0,4,3.8,4);roof(p,0,2.8,0,4.9,4.9)
 for(let u of [-1,1])box(p,black,-j*2.01,2,u,.12,1.35,.57)
 }}
 // Each hall has a different working installation above the walkable floor
 function rotor(x,y,z){let a=group(scene,x,y,z)
 return {a,hoop:(r,d,m=gold)=>mesh(new T.TorusGeometry(r,d,9,96),m,a),
 spoke:(r,len,m,b,w=.15,h=.19)=>{
 let o=mesh(new T.BoxGeometry(w,len,h),m,a,r*Math.sin(b),r*Math.cos(b),0);o.rotation.z=-b;return o}}}
 function giantWheel(x,y,z,r){
 let o=rotor(x,y,z)
 for(let q of [1,.85,.2])o.hoop(r*q,.13,wood)
 for(let q of [.96,.89,.25])o.hoop(r*q,.05,gold)
 for(let i=0;i<16;i++){let a=i*PI/8;o.spoke(r*.55,r*.75,wood,a,.2,.36);o.spoke(r*.99,.46,bronze,a,.43,.84)}
 anims.push((t,g)=>{o.a.rotation.z=t*.11+g.done*.06})
 }
 function pendulum(x,y,z,k){
 let g=group(scene,x,y,z)
 let body=mesh(new T.LatheGeometry([[0,.05],[.4,0],[.63,-.3],[.7,-1.32],[.92,-1.66],[1,-1.82],[.94,-1.92],[.8,-1.88],[.58,-.43],[.32,-.21],[0,-.21]].map(([x,y])=>new T.Vector2(x,y)),48),bronze,g)
 body.material.side=T.DoubleSide;body.castShadow=true
 for(let [r,y] of [[.7,-.68],[.73,-1.24],[.94,-1.71],[.96,-1.9]])mesh(new T.TorusGeometry(r,.044,6,40),gold,g,0,y,0).rotation.x=PI/2
 for(let i=0;i<10;i++)mesh(new T.SphereGeometry(.083,8,8),gold,g,.68*Math.sin(i*PI/5),-.96,.68*Math.cos(i*PI/5))
 mesh(new T.CylinderGeometry(.065,.065,2.24),wood,g,0,-1.1,0)
 mesh(new T.SphereGeometry(.18),gold,g,0,-2.4,0)
 g.scale.setScalar(k);anims.push(t=>g.rotation.x=Math.sin(t*1.5+z)*.17)
 cyl(scene,bronze,x,y+4,z,.055,8)
 }
 function archive(p,x,y,z,w){
 for(let i of [-1,1])box(p,wood,x+i*w/2,y+2,z,.2,4,.75)
 for(let j=0;j<=5;j++){
 box(p,j%2?red:wood,x,y+j*.8,z,w,.13,.8)
 if(j<5)for(let k=0;k<w*2.1;k++){
 let h=.41+R()*.21,xx=x-w/2+.26+k*.44
 cyl(p,k%4===1?green:k%3?stone:gold,xx,y+j*.8+h/2+.08,z,.195,h,.195,9)
 cyl(p,red,xx,y+j*.8+.34,z,.204,.051,.204,9)
 }}
 }
 if(l===1){
 // Suspended array of convex mirrors and narrow reflected shafts
 for(let j of [-1,1])for(let i=0;i<5;i++){
 let z=N+3+i*6,x=j*(3.7+i%2*2),y=6.2+i%3*1.65,r=1.22+i%3*.27
 let o=rotor(x,y,z)
 o.hoop(r,.11);o.hoop(r+.26,.046)
 let mirror=mesh(new T.SphereGeometry(r,48,24),new T.MeshPhongMaterial({color:0x769b94,shininess:44,specular:0xffffff,emissive:0x105267}),o.a);mirror.scale.z=.17
 for(let k=0;k<10;k++)o.spoke(r+.13,.28,bronze,k*TAU/10)
 cyl(scene,bronze,x,y+4,z,.048,8)
 o.a.rotation.y=-j*.63;anims.push(t=>o.a.rotation.y=-j*(.63+.32*Math.sin(t*.27+z)))
 shaft(x,y,z,-x*1.25,-6,.39,0x99faff,.27)
 }}
 if(l===2||l===7){
 for(let j of [-1,1]){
 giantWheel(j*(l===2?6:8),4,N+3,l===2?3.8:2.4)
 for(let k=0;k<5;k++){
 let p=group(scene,j*(W-1),9.45,N+6+k*7,PI/2)
 box(p,stone,0,0,0,8,.56,1.1)
 for(let a=0;a<18;a++){let b=PI*a/17;box(p,dark,3.7*Math.cos(b),-3.62+3.7*Math.sin(b),0,.84,.47,1.14,0,0,b+PI/2)}
 }
 }
 if(l===7)for(let j of [-1,1])for(let i=0;i<3;i++){
 let p=group(scene,j*6,6.1+i%2*3,N+8+i*9,j*.5)
 for(let k=0;k<7;k++)box(p,k%2?wood:dark,0,k*.19,0,1.3+.19*k,.21,4+k*.53)
 cyl(p,wood,0,3.7,0,.088,6);box(p,bronze,0,6.32,0,3.9,.13,.14)
 for(let k=0;k<6;k++)box(p,k%3?red:stone,0,6-k*.63,Math.sin(k*.54)*.54,3.4,.63,.12)
 for(let q of [-1,1])cyl(p,bronze,0,5,q*2,.026,9)
 }}
 if(l===3){
 if(gorge){
 // A counterweighted bridge at each pair of pylons. Keep the pin in on occupied spans.
 let near=-.82,far=-9.02
 for(let z of [near,far]){
 let j=z===near?1:-1
 box(scene,dark,0,-8,z+1.25*j,37,15.36,2.5)
 for(let i=-11;i<=11;i++){
 let h=5+R()*8
 crag(scene,i*1.55+R()*.6,-h-1.55-R()*4,z+.8*j,1.1+R()*2.2,h,1+R()*1.45,i%3?rock:dark)
 if(i%5===0){
 let p=group(scene,i*1.55,-.27,z,j>0?PI:0)
 box(p,wood,0,-3.3,.31,.59,7,.53)
 for(let dy of [-.22,-.7,-2.3,-5.4])box(p,bronze,0,dy,.32,.72,.14,.65)
 for(let d of [-1,1])box(p,wood,d*.93,-1.43,.25,.33,2.93,.48,0,0,-d*.69)
 }
 box(scene,bronze,i*1.55,-.093,z+.08*j,1.52,.17,.16)
 }
 }
 for(let i=0;i<68;i++){
 let a=R()*TAU
 put(new T.OctahedronGeometry(.042+R()*.12),i%3?coals:shine,scene,15*Math.sin(a),-4-R()*10,far+R()*8)
 }
 for(let [k,x] of spans.entries()){
 let ink=basic(colors[k]),tint=mat(colors[k],4),active=basic(colors[k]),c=new T.Color(colors[k])
 let deck=group(scene,x,0,near),beams=new T.InstancedMesh(new T.BoxGeometry(3.22,.19,.427),wood,18)
 deck.add(beams);beams.castShadow=true;beams.receiveShadow=true
 for(let i=0;i<18;i++){
 let z=-(i+.5)*8.2/18,y=floorY(3,x,near+z)
 let a=new T.Object3D();a.position.set(0,y-.093,z);a.rotation.x=-.255*Math.cos((i+.5)*PI/18);a.updateMatrix();beams.setMatrixAt(i,a.matrix)
 }
 for(let dx of [-1,1]){
 for(let h of [0,.79]){
 let curve=new T.CatmullRomCurve3(Array.from({length:19},(_,i)=>new V(dx*1.51,h+floorY(3,x,near-i*8.2/18),-i*8.2/18)))
 mesh(new T.TubeGeometry(curve,32,h?.028:.054,7,false),h?active:bronze,deck)
 }
 for(let i=1;i<=5;i++)mesh(new T.CylinderGeometry(.028,.039,.79,6),bronze,deck,dx*1.51,.39+floorY(3,x,near-i*8.2/6),-i*8.2/6)
 }
 for(let z of [near,far]){
 let j=z===near?1:-1
 for(let dx of [-1,1]){
 let p=group(scene,x+dx*1.83,0,z+.42*j)
 cyl(p,black,0,1.58,0,.12,3.4,.22)
 for(let i=0;i<5;i++)cyl(p,i%2?bronze:tint,0,.1+i*.15,0,.33-i*.036,.15)
 cyl(p,ink,0,2.6,0,.24,.73,.24,8)
 for(let h of [2.19,3.03]){cyl(p,gold,0,h,0,.3,.086);cyl(p,wood,0,h+.08,0,.19,.12,.31)}
 put(new T.OctahedronGeometry(.18),gold,p,0,3.43,0)
 fire(p,0,2.62,0,2.7)
 for(let i=0;i<=k;i++)cyl(p,black,0,2.48+i*.12,0,.25,.049)
 }
 for(let i=0;i<=k;i++)box(scene,ink,x+(i-k*.5)*.44,.013,z+.55*j,.27,.026,.27,0,PI/4)
 }
 let lift,then
 anims.push((t,g)=>{
 let on=(g.span??g.c)===k
 lift=lift==null||g.span===k?+on:lift+(+on-lift)*(1-Math.exp(-15*Math.abs(t-then)))
 then=t
 deck.position.y=-5.5*(1-lift)
 active.color.copy(c).multiplyScalar(on?1.5+.35*Math.sin(t*3):.09)
 })
 }
 }
 for(let i=0;i<18;i++){
 let z=N+4+R()*29,x=R()*21-10,y=5+R()*10
 let p=group(scene,x,y,z,R()*.56-.28),k=.55+R()*1.18
 for(let j of [-1,1]){let a=mesh(new T.OctahedronGeometry(k*.77),i%2?red:green,p,j*k*.49,0,0);a.rotation.z=j*.51;a.scale.set(.8,1.2,.12);mesh(new T.BoxGeometry(.06,1.26*k,.06),gold,p,0,0,0)}
 for(let j=0;j<8;j++)mesh(new T.BoxGeometry(.15,.37,.06),j%2?gold:wood,p,Math.sin(j*.55)*.42,-k*.4-j*.37,0)
 anims.push(t=>{p.rotation.z=.28*Math.sin(t+x);p.position.y=y+.45*Math.sin(t*.83+z)})
 }
 for(let i=0;i<5;i++)for(let j of [-1,1]){
 let p=group(scene,j*8,8,N+7*i)
 for(let h=0;h<4;h++)box(p,wood,0,h*.35,0,6,.21,.23,0,0,j*.22)}
 }
 if(l===4){
 for(let j of [-1,1])for(let i=0;i<8;i++){
 let x=j*(6+R()*6),z=N+2+R()*30
 if([1,2,3,4].some(i=>Math.abs(place(i,l).z-z)<4.6))x=j*(W+4.3)
 crag(scene,x,-1,z,3.1,1.3+R()*1.4,3.6,sand)
 let geo=new T.CylinderGeometry(.13,.52,13,24,1,true)
 let m=mat(0xf3bf74,1);m.transparent=true;m.opacity=.49
 mesh(geo,m,scene,x,6.5,z)
 }
 for(let j of [-1,1]){let p=group(scene,5*j,8,-5)
 for(let i of [-1,1]){
 cyl(p,bronze,0,i*2.9,0,2.5,.18,2.5,40);cyl(p,gold,0,i*2.71,0,2.32,.12,2.32,40)
 cyl(p,sand,0,i*1.3,0,i>0?2:.09,2.6,i>0?.09:2,48)}
 for(let j=0;j<8;j++)cyl(p,wood,2.32*Math.cos(PI*j/4),0,2.32*Math.sin(PI*j/4),.087,6.2)
 cyl(p,bronze,0,6,0,.09,6)}
 }
 if(l===5){pendulum(0,11,N+6,2.86)
 for(let j of [-1,1])for(let i=0;i<7;i++){let x=j*(4+i%2*2),z=N+4+i*4.6
 pendulum(x,9.7+Math.sin(i)*1.15,z,1.1+i*.11);box(scene,wood,0,11.2,z,W*2,.5,.64)}
 }
 if(l===6){
 for(let i=0;i<7;i++){
 let z=N+2+i*5;box(scene,black,0,9.5,z,W*2,.38,.48)
 for(let j=0;j<12;j++){
 let x=j*2-11,y=7.4+Math.sin(j*.64+i*.89)*1.36
 cyl(scene,black,x,(y+9.5)/2,z,.019,9.5-y)
 put(new T.SphereGeometry(.41,12,10),coals,scene,x,y,z)
 for(let h of [-1,1])cyl(scene,black,x,y+h*.35,z,.28,.09)
 cyl(scene,red,x,y-.66,z,.062,.48)
 fire(scene,x,y,z,3)}
 let spot=new T.SpotLight(0xff7c29,300,19,.33,.46,1.36);spot.position.set(i%2?4:-4,8,z);scene.add(spot,spot.target)
 anims.push(t=>spot.target.position.set(Math.sin(t+i)*6,0,z+Math.cos(t)*3))
 }}
 if(l===8||l===10){
 for(let i=0;i<(l===10?2:1);i++){
 let x=l===10?i?5:-5:0,y=l===10?7:9.6,z=N+7,r=l===10?3.1:5.7
 let core=mesh(new T.SphereGeometry(r*.19,40,30),i?coals:shine,scene,x,y,z)
 fire(scene,x,y,z,8)
 for(let j=0;j<6;j++){let o=rotor(x,y,z)
 o.hoop(r-j*.32,.085,j%2?gold:bronze)
 for(let k=0;k<24;k++)o.spoke(r-j*.32,k%6?.17:.54,j%6===3?shine:gold,k*PI/12,.043,.11)
 anims.push(t=>{o.a.rotation.set(j*.64+t*.034,j*2+t*.17,t*.1+j*.66)})}}
 }
 if(l===9){
 for(let i=0;i<24;i++){
 let z=N+1+R()*29,x=(i%2?1:-1)*(2+R()*7)
 veil(x,z,15,8+R()*4,1.5)
 for(let j=0;j<10;j++)cyl(scene,j%3?gold:red,x+j*.14-1,9,z,.012,11)
 }
 for(let j of [-1,1])giantWheel(j*5,6.8,N+4,3.4)
 }
 if(l===11){
 for(let i=0;i<3;i++)for(let j of [-1,1]){
 let p=group(scene,j*(W-2),6+i*4,0,j===1?-PI/2:PI/2)
 for(let k=-2;k<=2;k++)archive(p,k*6,0,0,5.94)
 }
 for(let i=0;i<14;i++)for(let j of [-1,1]){
 let p=group(scene,5*j,night?.mode===10?11.6:8,N+3+i*2)
 box(p,i%3?red:gold,-j*1.65,0,0,.33,11,.36,0,0,-j*.89)}
 }
 if(water){
 let base=Reflector.ReflectorShader
 let shader={...base,uniforms:{...base.uniforms,ripple:{value:0},grain:{value:null}},
 vertexShader:'varying vec2 river; '+base.vertexShader.replace('void main() {','void main(){ river=uv;'),
 fragmentShader:'uniform float ripple; uniform sampler2D grain; varying vec2 river; '+base.fragmentShader.replace('vec4 base = texture2DProj( tDiffuse, vUv );',`
 vec2 n=texture2D(grain,river*vec2(4.,18.)+ripple*vec2(.013,.084)).rg-.5;
 n+=texture2D(grain,river*vec2(9.,31.)-ripple*vec2(.08,.027)).gr-.5;
 vec4 base=texture2D(tDiffuse,vUv.xy/vUv.w+vec2(.015,.035)*n);
 base.rgb=base.rgb*vec3(.31,.42,.45)+vec3(.015,.062,.067)+vec3(.4,.6,.65)*max(0.,n.y-.24);
 `).replace('blendOverlay( base.rgb, color )','base.rgb')}
 let a=new Reflector(new T.PlaneGeometry(W*2+1,47),{textureWidth:640,textureHeight:360,clipBias:.002,multisample:0,shader})
 a.material.uniforms.grain.value=tex.n7
 a.rotation.x=-PI/2;a.position.y=.062;scene.add(a)
 let reflect=a.onBeforeRender
 a.onBeforeRender=function(r,s,c,...args){
 let on=lamp.visible,visible=board.visible;lamp.visible=false;board.visible=false
 reflect.call(this,r,s,c,...args);lamp.visible=on;board.visible=visible}
 anims.push(t=>{a.material.uniforms.ripple.value=t})
 for(let i=-9;i<=9;i++)for(let j of [-1,0,1])box(scene,stone,j*1.8,night?.mode===5?-.64:.01,i*2,1.76,.26,1.95)
 }
 // Late shafts through the broken roof, aligned with primary sun
 for(let i=0;i<4;i++){
 let z=N+9+8*i
 shaft(13,23,z,-12,-10,4.5,cold?0x91dbff:0xffe3ab,.134)
 for(let j=0;j<6;j++)shaft(12+R()*3,23,z+R()*4-2,-12,-10,.35+R()*.96,cold?0xacdfff:0xffdfa6,.047)
 }
 if(night){
 let n=night
 function beam(){
 let o=mesh(new T.CylinderGeometry(.04,.04,1,8),shine)
 return (a,b,h,k=h)=>{
 if(!a||!b){o.visible=false;return}
 o.visible=true
 let u=new V(a.x,h,a.z),v=new V(b.x,k,b.z)
 o.position.lerpVectors(u,v,.5);o.scale.y=v.distanceTo(u)
 o.quaternion.setFromUnitVectors(new V(0,1,0),v.sub(u).normalize())
 }}
 function base(p,r){
 for(let k=0;k<4;k++)mesh(new T.CylinderGeometry(r-.06*k,r-.06*k,.13,24),[wood,gold,green,gold][k],p,0,.09+k*.13,0)
 }
 const enamel=[0xffcf55,0x30efd9,0xff583d].map(c=>basic(c))
 const cord=(p,m,x,y,z,r,h,b=r)=>mesh(new T.CylinderGeometry(r,b,h,24),m,p,x,y,z)
 const band=(p,m,x,y,z,r,d)=>mesh(new T.TorusGeometry(r,d,7,48),m,p,x,y,z)
 const timber=(p,m,x,y,z,w,h,d)=>mesh(new T.BoxGeometry(w,h,d),m,p,x,y,z)
 // Paper, sprung ribs, copper caps and tassels are movable, unlike the baked wall trim.
 function lantern(p,x,y,z,k,skin=shine){
 let q=group(p,x,y,z);q.scale.setScalar(k)
 let bulb=mesh(new T.SphereGeometry(.45,20,14),skin,q);bulb.scale.y=1.36
 for(let a of [-1,1]){
 cord(q,black,0,a*.51,0,.35,.13);cord(q,gold,0,a*.46,0,.38,.046)
 cord(q,red,0,a*.66,0,.067,.22)
 }
 for(let i=0;i<4;i++){let b=band(q,bronze,0,0,0,.46,.017);b.scale.y=1.35;b.rotation.y=i*PI/4}
 cord(q,red,0,-.91,0,.045,.48,.126)
 return q
 }
 function badge(q,index,r){
 let k=group(q)
 k.scale.setScalar(r)
 band(k,bronze,0,0,0,1,.103)
 cord(k,enamel[index],0,0,0,.96,.078).rotation.x=PI/2
 let w=canvas(192),{dot,path,line}=pen(w)
 if(!index){dot(96,96,31,'#3a1e0e');for(let j=0;j<8;j++){let x=Math.sin(j*PI/4),y=Math.cos(j*PI/4);line([96+x*43,96+y*43,96+x*67,96+y*67],'#3a1e0e',10)}}
 if(index===1)path('M127 31 C27 32 19 157 114 162 Q163 157 169 106 Q64 134 127 31','#103236')
 if(index===2)path('M96 23 L149 96 L96 169 L43 96Z M96 68 L79 96 L96 124 L113 96Z','#3c1109')
 tile(k,new T.MeshBasicMaterial({map:map(w.canvas),transparent:true}),0,0,.07,2,2)
 return k
 }
 function field(){
 let m=n.mode
 if(m===5){
 let q=group(),p=group(q),wind=group(q)
 let {x,z}=n.port
 for(let r of [1.46,1.62])band(scene,enamel[0],x,.45,z,r,.047).rotation.x=PI/2
 for(let i of [-1,1])beacon(scene,x+i*1.83,.12,z,.73)
 for(let j of [-1,1]){
 timber(p,wood,j*.41,.15,0,.19,.24,2.24)
 timber(p,gold,j*.42,.29,0,.17,.09,2.23)
 for(let d of [-1,1])timber(p,red,j*.37,.3,d*1.16,.15,.26,.61).rotation.x=-d*.47
 }
 for(let i=0;i<8;i++)timber(p,bronze,0,.18,i*.26-.89,.89,.1,.23)
 cord(p,wood,0,1.1,0,.059,1.91)
 let sail=new T.PlaneGeometry(1.32,1.38,14,12),a=sail.attributes.position
 for(let i=0;i<a.count;i++)a.setZ(i,.27*Math.cos(a.getY(i)*2.27))
 sail.computeVertexNormals();let cloth=mat(0xbf3517,4);cloth.side=T.DoubleSide
 mesh(sail,cloth,p,0,1.21,0)
 for(let i=0;i<6;i++)timber(p,gold,0,.52+i*.27,.27*Math.cos((-.69+i*.27)*2.27),1.5,.056,.056)
 let stem=timber(wind,enamel[0],0,.54,-1.84,.074,.08,1.13)
 for(let j of [-1,1])timber(wind,enamel[0],j*.17,.54,-2.25,.1,.09,.56).rotation.y=j*.68
 anims.push((t,g)=>{
 let a=n.boat;q.position.set(a.x,l===2?.064:.21+floorY(l,a.x,a.z),a.z);p.rotation.z=.05*Math.sin(t*2);q.rotation.y=-g.a
 stem.material=enamel[g.c];wind.rotation.y=g.c===2?PI:0;wind.visible=g.c!==1
 })
 }
 if(m===8){
 let q=group(scene,0,4,0),disk=mesh(new T.CylinderGeometry(3,3,.27,80),green,q);disk.rotation.x=PI/2
 for(let r of [.57,.72,2.36,2.79,2.96])band(q,gold,0,0,.17,r,.05)
 for(let i=0;i<48;i++)timber(q,i%4?bronze:shine,2.58*Math.cos(i*PI/24),2.58*Math.sin(i*PI/24),.23,i%4?.17:.38,.04,.06).rotation.z=i*PI/24
 let arc=mesh(new T.RingGeometry(1.45,2.32,36,1,-n.width,n.width*2),shine,q,0,0,.22)
 let hand=group(q,0,0,.32),flame=mesh(new T.SphereGeometry(.159),shine,hand,2.17,0,0)
 timber(hand,gold,1,0,0,2.7,.126,.16);fire(hand,2.17,0,.1,1.7)
 cord(q,bronze,0,0,.42,.51,.29).rotation.x=PI/2
 anims.push(()=>{arc.rotation.z=n.arc;arc.material=enamel[n.color];hand.rotation.z=n.angle;flame.scale.setScalar(1+n.pulse*4)})
 }
 if(m===10){
 n.pair.forEach((v,i)=>{
 let q=lantern(scene,0,0,-1,1.04,enamel[i]),goal=group()
 band(goal,enamel[i],0,0,0,.92,.08);band(goal,gold,0,0,0,1.07,.033)
 anims.push((t,g)=>{
 let b=n.items[Math.min(n.score,2)*2+i];q.position.set(v.x,v.y,-1);goal.position.set(b.x,b.y,-1.5)
 q.rotation.z=Math.sin(t*2+i)*.074
 goal.scale.setScalar(1-n.hold*.4)
 })
 })
 }
 if(m===9){
 for(let i=1;i<n.items.length;i++){
 let ray=beam()
 anims.push(()=>{let a=n.items[n.chain[i-1]],b=n.items[n.chain[i]];ray(a,b,a?.y,b?.y)})}
 }
 if(m===7)box(scene,wood,0,6.92,-1,12.8,.42,.54)
 for(let [i,o] of n.items.entries()){
 if(m===10)continue
 let p=group(scene,o.x,o.y,o.z)
 if(m===4){
 // Broad bamboo ribs bend along the silk. Two streaming tails show the crosswind.
 for(let j of [-1,1]){
 let wing=mesh(new T.OctahedronGeometry(1),j<0?red:green,p,j*.73,0,0)
 wing.scale.set(1.16,.76,.15);wing.rotation.z=j*.28
 timber(p,gold,j*.76,.05,.16,2.02,.05,.052).rotation.z=j*.28
 for(let k=0;k<6;k++)timber(p,k%2?gold:red,j*(.37+.17*Math.sin(k)),-.5-k*.259,0,.12,.32,.071).rotation.z=j*Math.cos(k)*.48
 }
 let eye=badge(group(p,0,0,.22),o.c,.53),flash=new T.Sprite(new T.SpriteMaterial({map:oil,color:colors[o.c],transparent:true,blending:T.AdditiveBlending,depthWrite:false})),gone=o.done?9:0,was=0
 flash.position.z=.4;p.add(flash)
 anims.push(t=>{
 let dt=Math.min(.1,Math.max(0,t-was));was=t;if(o.done)gone+=dt
 let e=gone;flash.visible=!!o.done;flash.scale.setScalar(2.4+9*Math.exp(-e*4)+e*1.2);flash.material.opacity=Math.max(0,1-e/1.7)
 p.visible=e<1.7;p.position.set(o.x,o.y+4.2*e*e,o.z-2*e);p.rotation.z=.19*Math.sin(t*2+i)*(1+e*2);eye.scale.setScalar(.53*(1+.5*Math.exp(-e*5)*(e>0)))})
 }
 if(m===6){
 badge(p,o.c,.64)
 fire(p,0,0,-.08,4)
 for(let j=1;j<=8;j++){
 let tail=mesh(new T.SphereGeometry(.48-j*.051,10,7),j%2?coals:enamel[o.c],p,.28*Math.sin(j*2),.11*j,-j*.42);tail.scale.z=1.7}
 anims.push(()=>{p.visible=n.time>=o.start&&!o.done;p.position.z=o.z;p.rotation.z=Math.sin(n.time*3)*.35})
 }
 if(m===7){
 pendulum(o.x,5.45,o.z,1.28)
 badge(group(p,0,.2,1.12),o.c,.49)
 let bright=band(p,enamel[o.c],0,.3,.4,1.77,.16)
 let glow=new T.PointLight(0xffc978,0,5);p.add(glow);glow.position.z=2
 anims.push(()=>{bright.visible=n.lit===i;glow.intensity=bright.visible?180:0})
 }
 if(m===9||m===11){
 badge(p,o.c,.61)
 let rim=band(p,shine,0,0,0,.79,.055)
 if(m===9)cord(p,bronze,0,4.6,-.13,.017,9.2)
 anims.push(t=>{
 if(m===11){p.visible=!o.done&&n.lock===i;rim.scale.setScalar(1+.1*Math.cos(t*6))}
 else rim.visible=n.chain.includes(i)
 })
 }
 }
 }
 if(n.mode===2&&l===1){
 for(let i=0;i<68;i++){
 let x=(i%2?1:-1)*(3.4+R()*3.4),z=5-R()*20,d=R()*3
 let o=mesh(new T.IcosahedronGeometry(.18+R()*.68,0),i%2?rock:stone,scene,x,9,z);o.scale.set(.36+R()*.75,.38+R()*.35,1.48);o.castShadow=true
 anims.push(()=>{let t=(n.time+d)%3;o.position.y=11-2.95*t*t;o.position.x=x*(1-t*.074);o.rotation.set(t*x,t+z,d)})
 }
 }
 if(n.mode>=4)field()
 let h=2.32
 if(!n.mode){
 for(let [i,a] of [n.source,n.end].entries()){
 let p=group(scene,a.x,0,a.z);base(p,.93)
 mesh(new T.CylinderGeometry(.23,.42,h),bronze,p,0,h/2,0)
 mesh(new T.OctahedronGeometry(.58),i?basic(0x6cffe4):shine,p,0,h,0)
 mesh(new T.TorusGeometry(.91,.067,10,40),gold,p,0,h,0)
 fire(p,0,h,0,2.4)
 }
 for(let i=0;i<22;i++){
 let ray=beam();anims.push((t,g)=>ray(g.night.trace[i],g.night.trace[i+1],h))}
 }
 if(n.mode<4)n.items.forEach((v,i)=>{
 let p=group(scene,v.x,0,v.z)
 if(n.mode===0){
 base(p,.83);mesh(new T.CylinderGeometry(.13,.2,h),gold,p,0,h/2,0)
 let m=mesh(new T.CylinderGeometry(1.04,1.04,.14,48),v.linked?basic(0xf07049):mat(0xb1e7da,5,.3,.32),p,0,h,0)
 m.rotation.x=PI/2
 mesh(new T.TorusGeometry(1.05,.094,9,48),gold,p,0,h,0)
 mesh(new T.TorusGeometry(.88,.028,8,48),bronze,p,0,h,.08)
 anims.push((t,g)=>{p.rotation.y=g.night.items[i].flip?-PI/4:PI/4})
 }else if(n.mode===1){
 base(p,1.56)
 let pool=canvas(256)
 let wet=pool.createLinearGradient(0,0,0,256)
 for(let [d,c] of [[0,'#83f2db'],[.24,'#1e9293'],[1,'#103339']])wet.addColorStop(d,c)
 pool.fillStyle=wet;pool.fillRect(0,0,256,256)
 for(let i=0;i<700;i++){pool.fillStyle=i%3?'#88efdc4d':'#0343567f';pool.fillRect(R()*256,R()*256,R()*24,1+R()*2)}
 let waterMap=map(pool.canvas);waterMap.wrapS=T.RepeatWrapping;waterMap.repeat.x=4
 let column=mesh(new T.CylinderGeometry(1.25,1.25,1,48),new T.MeshStandardMaterial({map:waterMap,roughness:.46,emissive:0x083234}),p)
 for(let j=0;j<8;j++)mesh(new T.CylinderGeometry(.043,.065,4.3,8),bronze,p,1.29*Math.sin(j*PI/4),2.42,1.29*Math.cos(j*PI/4))
 for(let j=0;j<=v.c;j++)mesh(new T.TorusGeometry(1.34,j===v.goal?.067:.02,6,48),j===v.goal?shine:bronze,p,0,.58+4*j/v.c,0).rotation.x=PI/2
 let cap=mesh(new T.TorusGeometry(1.43,.1,8,48),gold,p,0,4.6,0);cap.rotation.x=PI/2
 let ray=beam()
 anims.push((t,g)=>{let u=g.night,w=4*u.amounts[i]/v.c;waterMap.offset.x=t*.073;column.scale.y=w+.01;column.position.y=.58+w/2
 cap.material=u.selected===i?shine:gold
 if(u.flow?.[0]===i)ray(v,u.items[u.flow[1]],4.66,4.66);else ray()})
 }else if(n.mode===2){
 p.position.y=v.y
 let m=mesh(new T.TorusGeometry(v.radius,.084,12,60),basic(0xffcf78),p)
 mesh(new T.TorusGeometry(v.radius+.22,.034,8,48),gold,p)
 for(let j=0;j<12;j++)mesh(new T.OctahedronGeometry(.122),j%2?gold:red,p,(v.radius+.15)*Math.cos(j*PI/6),(v.radius+.15)*Math.sin(j*PI/6),0)
 anims.push((t,g)=>{p.visible=i>=g.night.score;p.rotation.z=t*.27;m.material.color.set(i===g.night.score?0x98ffda:0xd57832)})
 }else{
 p.position.y=1.46
 lantern(p,0,0,0,.94,enamel[1])
 fire(p,0,0,0,3.5)
 anims.push((t,g)=>{p.visible=g.night.score===i;p.rotation.y=t;p.position.y=1.6+Math.sin(t+i)*.32})
 }
 })
 if(n.mode===3)patrol(n).forEach((v,i)=>{
 let p=group(scene,0,.06,v.z)
 let cone=mesh(new T.CylinderGeometry(.15,v.r,2.81,48,1,true),basic(0xff4921,.14),p,0,1.41,0)
 band(p,basic(0xff663e,.68),0,0,0,v.r,.036).rotation.x=PI/2
 let glow=new T.PointLight(0xff390e,39,5);glow.position.y=1.84;p.add(glow)
 let watch=group(p,-.83,0,-.25)
 let hat=cord(watch,black,0,2,0,.084,.4,.53)
 cord(watch,gold,0,1.82,0,.534,.038)
 mesh(new T.SphereGeometry(.22,20,14),black,watch,0,1.73,0)
 cord(watch,red,0,1.54,0,.23,.19,.31)
 cord(watch,black,0,1.24,0,.314,.67,.235)
 cord(watch,bronze,0,1,0,.27,.106)
 cord(watch,green,0,.76,0,.243,.59,.46)
 cord(watch,gold,0,.49,0,.447,.04)
 let feet=[]
 for(let k of [-1,1]){
 let leg=group(watch,.158*k,.65,0);feet.push(leg)
 cord(leg,black,0,-.26,0,.113,.51,.082)
 timber(leg,black,0,-.55,.04,.185,.16,.32)
 cord(watch,green,k*.412,1.31,.04,.146,.53,.196).rotation.z=k*.8
 mesh(new T.SphereGeometry(.096),bronze,watch,k*.622,1.13,.084)
 }
 cord(watch,wood,.716,1.88,.16,.036,2.93).rotation.z=-.15
 timber(watch,bronze,.98,3.29,.16,.62,.067,.06)
 let lamp=lantern(p,.18,2.85,-.08,.59,enamel[2])
 anims.push(t=>{
 p.position.x=patrol(n)[i].x
 let stride=Math.sin(n.time*10+i);feet[0].rotation.x=.66*stride;feet[1].rotation.x=-.66*stride
 lamp.rotation.z=stride*.12;watch.position.y=.04*Math.abs(stride)
 watch.rotation.y=.42*Math.cos(n.time*(1+i*.08)+i*2)
 })
 })
 }
 let relic=group(),mark=group(),halo=group(),rmat=basic(0xffcc77)
 for(let [a,r] of [[relic,1],[mark,1.34],[halo,.76]]){
 mesh(new T.TorusGeometry(r,.046,8,60),rmat,a)
 mesh(new T.TorusGeometry(r*.85,.022,8,60),rmat,a)
 for(let j=0;j<12;j++)mesh(new T.OctahedronGeometry(.099),rmat,a,r*Math.sin(j*PI/6),r*Math.cos(j*PI/6),0)
 }
 let ruby=mesh(new T.OctahedronGeometry(.39),rmat,relic)
 fire(relic,0,0,.11,4);mark.rotation.x=-PI/2
 if(first)opening=stage({scene,anims,mesh,group,mat,basic,map,oil,tex})
 let pulse=new T.PointLight(0xffffff,0,6);scene.add(pulse)
 anims.push((t,g)=>{
 relic.visible=!!g.trial;mark.visible=halo.visible=false;pulse.intensity=0;pulse.distance=6;if(opening?.rider(g,pulse))return
 if(g.trial){
 let b=lightState(g)
 let eye=cam.position
 relic.position.set(b.x,b.y,b.z);relic.lookAt(eye);relic.rotateZ(t*.52)
 ruby.rotation.set(t,t*.6,t*.4);ruby.scale.setScalar(b.on?.61+g.energy:.12)
 rmat.color.set(b.on?colors[b.c]:0x715441)
 pulse.color.copy(rmat.color)
 pulse.intensity=b.on?24+g.energy*80:1
 pulse.position.copy(relic.position)
 mark.position.set(b.ax,.16+floorY(l,b.ax,b.az),b.az);mark.visible=!b.pos
 if(l===0||l===10){halo.visible=true;halo.position.lerpVectors(relic.position,new V(b.ax,1.84+floorY(l,b.ax,b.az),b.az),.32);halo.lookAt(eye)}
 }})
 let pts=[],pgeo=new T.BufferGeometry()
 for(let i=0;i<2300;i++)pts.push(R()*30-15,R()*17,N+R()*(S-N))
 pgeo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 let motes=new T.Points(pgeo,new T.PointsMaterial({size:.125,map:oil,transparent:true,color:0xffecaf,opacity:.74,depthWrite:false,blending:T.AdditiveBlending}))
 scene.add(motes);anims.push(t=>{motes.position.set(Math.sin(t*.26),Math.sin(t*.35),Math.cos(t*.13))})
 for(let [m,gs] of batch){
 let geo=mergeGeometries(gs),o=mesh(geo,m);o.castShadow=true;gs.forEach(g=>g.dispose())}
 batch.clear();gl.shadowMap.needsUpdate=true
 light=new T.SpotLight(0xffd697,118,23,.36,.82,1.62);scene.add(light,light.target)
 light.castShadow=scale>.75;light.shadow.mapSize.set(768,768);light.shadow.camera.near=.12;light.shadow.camera.far=24;light.shadow.normalBias=.012;light.shadow.bias=-.00014
 let glow=new T.PointLight(0xffb25b,3,5);cam.add(glow);glow.position.set(.32,-.35,-.61)
 for(let i of [-1,1]){
 let a=new T.PointLight(0xff9146,22,8);a.position.set(i*3.4,1.56,N+1.63);scene.add(a)
 }
 // travelling bronze lantern
 lamp=group(cam,.39,-.285,-.68);batch=new Map()
 let brass=mat(0xffbb56,5,.5,.33);brass.emissive.setHex(0x572708)
 let glass=basic(0xffda87)
 for(let i of [-1,1]){
 for(let j=0;j<4;j++)cyl(lamp,j%2?brass:black,0,i*(.088+j*.012),0,.069-j*.01,.014,.072-j*.01,24)
 }
 cyl(lamp,glass,0,0,0,.049,.177,.049,12)
 for(let b of [-1,1])for(let i=0;i<3;i++)cyl(lamp,brass,0,b*(.055+i*.009),0,.057,.003,.057)
 ring(lamp,brass,0,.131,0,.05,.005,36)
 for(let i=0;i<8;i++){
 let b=i*PI/4
 cyl(lamp,brass,Math.cos(b)*.055,0,Math.sin(b)*.055,.003,.189,.004,8)
 put(new T.OctahedronGeometry(.013),brass,lamp,Math.cos(b)*.054,0,Math.sin(b)*.054)}
 // Camera transform may have moved between chapters; undo world bake
 cam.updateMatrixWorld(true)
 for(let [m,gs] of batch){let geo=mergeGeometries(gs);geo.applyMatrix4(lamp.matrixWorld.clone().invert());mesh(geo,m,lamp)}
 batch.clear();fire(lamp,0,0,.058,.36);anims.push((t,g)=>glass.color.set(colors[g.c]))
 grid=canvas(840,600);let pm=new T.MeshBasicMaterial({map:map(grid.canvas),transparent:true,depthWrite:false,toneMapped:false})
 pm.map.generateMipmaps=false;pm.map.minFilter=T.LinearFilter
 board=tile(scene,pm,0,0,0,7,5);board.renderOrder=200;board.material.depthTest=false;board.visible=false
}
export function coords(x,y){
 let ray=new T.Raycaster();ray.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam)
 let hit=ray.intersectObject(board)[0];if(hit)return [Math.floor(hit.uv.x*7),Math.floor((1-hit.uv.y)*5)]
}
export function render(g,mode,t,dt,settings){
 now=g;if(level!==g.level||nKey!==(g.night??null)||!g.night&&novice!==!!g.novice)build(g.level,g.night,!!g.novice&&!g.night&&!g.level)
 let day=novice?brightness(g):1,late=novice&&g.first?Math.max(0,day-.6)*.75:0;dims.forEach(f=>f(day,late))
 // Tall screens look past the wall while a mural is open. Keep that gap dark.
 if(sky!==scene.background){sky=scene.background;sky.day=sky.clone()}
 if(g.b&&cam.aspect<.8)sky.set(0x24140d);else if(!dims.length||!novice)sky.copy(sky.day)
 let title=mode==='title'||mode==='slots',s=g.b
 let pos=new V(g.x,1.84+floorY(level,g.x,g.z)+(settings.still?0:.034*Math.sin(g.steps*2)),g.z),a=g.a,p=g.p
 if(g.night?.mode===2){pos.y=g.night.alt;a=0;p=.08}
 if(g.night?.mode===5){pos.set(0,10.5,11.5);a=0;p=-.73}
 if(g.night&&[7,8,10].includes(g.night.mode)){a=0;p=.18}
 if(title){pos.set(-3.3,2.36,-2.6);a=-.11+.075*Math.sin(t*.12);p=.34}
 let intro=g.first&&mode!=='title'&&mode!=='slots'?view(g.first,cam.aspect,settings.still):null
 if(intro){pos.set(intro.x,intro.y,intro.z);a=0;p=intro.p}
 // Clip the nave and hanging banners in front of the wall during close inspection.
 let clip=s?Math.max(6.55,7.1/cam.aspect)-.46:.055
 if(cam.near!==clip){cam.near=clip;cam.updateProjectionMatrix()}
 if(s){
 let station=place(g.j,level),d=clip+.46
 pos.set(station.x+d*Math.sin(station.a),2.94+floorY(level,station.x,station.z),station.z+d*Math.cos(station.a));a=-station.a;p=0
 board.position.set(station.x+.09*Math.sin(station.a),2.94+floorY(level,station.x,station.z),station.z+.09*Math.cos(station.a));board.rotation.y=station.a
 let hash=[g.level,g.j,s.m,s.c,s.x,s.y,s.fail,s.win,(s.l===12?s.flash>0||s.pop>0:s.l===4?s.live:s.l===2?s.stream>0:s.l===3?s.active:s.l===5?s.show<s.seq.length+1||s.flash>0:false)?Math.floor(t*24):0,s.l===12?!!s.flash:s.l===2?s.vol.join():0,s.l===5?s.bell+':'+!!s.flash:0,settings.en].join()
 if(hash!==prev){drawBoard(grid,s,settings.en);board.material.map.needsUpdate=true;prev=hash}
 }else prev=''
 let f=s||settings.still||g.night?.mode>=4||dt>.3?1:1-Math.exp(-dt*11)
 cam.position.lerp(pos,f);cam.rotation.x+=(p-cam.rotation.x)*f
 cam.rotation.y+=Math.atan2(Math.sin(-a-cam.rotation.y),Math.cos(-a-cam.rotation.y))*f
 board.visible=!!s;lamp.visible=!(s||title||intro||g.night?.dark||g.night?.mode===5);lamp.rotation.y=.3+Math.sin(t)*.07;lamp.position.x=cam.aspect*.236;lamp.scale.setScalar(cam.aspect<.8?.66:1);lamp.position.y=(cam.aspect<.8?-.33:-.275)+.006*Math.sin(t*2)
 for(let i=0;i<6;i++){
 let {core,seal,wipe,u,spread}=boards[i];cam.getWorldDirection(u.value);let active=open(g,i)
 core.visible=active&&!g.night&&!g.first;core.rotation.y=t*1.8;seal.material.color.setHex(active?0xffd885:g.done>>i&1?0x91ffd0:0x493021)
 wipe.material.opacity=s&&g.j===i?0:g.done>>i&1?.94:g.c===(i+1)%3&&!g.novice?.87:0
 }
 if(g.novice&&!g.night&&!g.b)for(let i=1;i<6;i++){let v=boards[i].spread;if(!(g.done>>i&1))v.value=0;else if(v.value<1)v.value=Math.min(1,v.value+Math.min(dt,.1)*(v.value?.75:.01/Math.max(.001,Math.min(dt,.1))))}
 for(let [a,orig,k] of cloths){
 for(let i=0;i<a.count;i++){let h=(i/17|0)/32;a.array[i*3+2]=orig[i*3+2]+h*Math.sin(h*6-t*1.5+k)*.56}a.needsUpdate=true}
 anims.forEach(fn=>fn(t,g))
 if(light.castShadow&&!s&&!title)gl.shadowMap.needsUpdate=true
 light.position.copy(cam.position).add(new V(.24,-.15,-.19).applyQuaternion(cam.quaternion));light.color.set(colors[g.c]);light.intensity=s?18:title||intro||g.night?.dark?0:g.night?.mode===1?11:g.night?.mode===5?0:g.night?.pulse>0?149:76
 light.target.position.copy(cam.position).add(cam.getWorldDirection(new V()).multiplyScalar(5))
 gl.render(scene,cam)
}
