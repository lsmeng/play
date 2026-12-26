import {works} from './works.mjs'
import * as T from './three.module.js'
import {RoundedBoxGeometry} from './rounded.mjs'
import {grain,paint,dial,cloth,sky} from './finish.mjs'
import {optics} from './optics.mjs'
import {rng,rad,clip,dt,R,speed,period} from './sim.mjs'
const V=T.Vector3,pi=Math.PI,tau=2*pi
export async function atelier(){
 const lens=await optics(),scene=new T.Scene(),camera=new T.PerspectiveCamera(40,1,.1,120)
 scene.background=new T.Color(0x573222);scene.environment=sky();scene.environmentIntensity=1.06
 scene.fog=new T.FogExp2(0xe7ad72,.012)
 const light=new T.DirectionalLight(0xffe4b0,2.55)
 light.position.set(-6,15,-3);light.castShadow=true;scene.add(light)
 Object.assign(light.shadow.camera,{left:-14,right:14,top:12,bottom:-12,near:.5,far:43});light.shadow.mapSize.set(2048,2048)
 light.shadow.bias=-.00022;light.shadow.normalBias=.014;light.shadow.radius=2
 scene.add(new T.HemisphereLight(0xfff3ee,0x825565,1.12))
 let fill=new T.DirectionalLight(0xaddbff,1.1);fill.position.set(8,6,3);scene.add(fill)
 let shine=new T.PointLight(0xffb145,.37,4);scene.add(shine)
 let leaf1=mat(0x3d6727),leaf2=mat(0x80b635),wood=grain(1),metal=grain(2),enamel=grain(0),brass=mat(0xe3a048,.29,.8,metal),gold=mat(0xffd47c,.24,.86,metal),dark=mat(0x402620,.48,.76,metal),copper=mat(0xcb6135,.31,.76,metal),iron=mat(0x2b3539,.32,.8,metal),white=mat(0xffedc7,.25,.18,enamel),red=mat(0xba1f23,.22,.24,enamel),jade=mat(0x138980,.26,.3,enamel),oak=mat(0x803921,.39,.04,wood),nut=mat(0x4a241b,.42,.08,wood),pine=mat(0xb96c31,.44,.09,wood)
 let water=mat(0x1989bd,.21,.31);water.emissive.set(0x053347)
 let glass=new T.MeshPhysicalMaterial({color:0x79ebfa,transparent:true,opacity:.32,metalness:.24,roughness:.12,depthWrite:false,clearcoat:1})
 let windowGlass=glass.clone();windowGlass.opacity=.108;windowGlass.color.set(0x87bba7)
 let ruby=new T.MeshPhysicalMaterial({color:0xb20902,metalness:.18,roughness:.13,clearcoat:1,emissive:0x530000})
 let lamp=mat(0xffdd80);lamp.emissive.set(0xffa126);lamp.emissiveIntensity=2.4
 let clock=mat(0xffffff,.48,.2,dial('',true))
 let nums=Array.from({length:12},(_,i)=>mat(0xffffff,.33,.15,dial(i+1)))
 function mat(color,roughness=.5,metalness=.05,map=null){return new T.MeshStandardMaterial({color,roughness,metalness,map,bumpMap:map,bumpScale:map&&map===wood?.021:.006})}
 const cache=new Map()
 function geo(key,fn){if(!cache.has(key))cache.set(key,fn());return cache.get(key)}
 function group(par,x=0,y=0,z=0){let g=new T.Group();par.add(g);g.position.set(x,y,z);return g}
 function shape(par,g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=m!==glass&&m!==windowGlass&&m!==lamp;o.receiveShadow=true;par.add(o);return o}
 function box(g,m,x,y,z,w,h,d,a=0,rounded=false){
 let o=shape(g,rounded?geo('round',()=>new RoundedBoxGeometry(1,1,1,2,.09)):geo('box',()=>new T.BoxGeometry()),m,x,y,z);o.scale.set(w,h,d);o.rotation.y=-a;return o}
 function cyl(g,m,x,y,z,r,h,top=1,n=40){let o=shape(g,geo('c'+n+'_'+top,()=>new T.CylinderGeometry(top,1,1,n)),m,x,y,z);o.scale.set(r,h,r);return o}
 function sphere(g,m,x,y,z,r){let o=shape(g,geo('s',()=>new T.SphereGeometry(1,32,20)),m,x,y,z);o.scale.setScalar(r);return o}
 function ring(g,m,x,y,z,r,t){let ratio=Math.round(t/r*100)/100,o=shape(g,geo('r'+ratio,()=>new T.TorusGeometry(1,ratio,8,56)),m,x,y,z);o.rotation.x=-pi/2;o.scale.setScalar(r);return o}
 function disk(g,m,x,y,z,r){let o=shape(g,geo('d',()=>new T.CircleGeometry(1,64)),m,x,y,z);o.rotation.x=-pi/2;o.scale.setScalar(r);return o}
 let shade=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:paint(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#130606e0');g.addColorStop(.68,'#1107028a');g.addColorStop(1,'#00000000');c.fillStyle=g;c.fillRect(0,0,128,128)})})
 function shadow(g,x,z,r){let o=disk(g,shade,x,.013,z,r);o.castShadow=false;return o}
 function row(n,fn){for(let k=0;k<n;k++){let a=k*tau/n;fn(Math.cos(a),Math.sin(a),a,k)}}
 function batch(root){
 root.updateWorldMatrix(true,true)
 let inv=root.matrixWorld.clone().invert(),map=new Map()
 root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh){
 let id=o.geometry.id+','+o.material.id
 if(!map.has(id))map.set(id,[]);map.get(id).push(o)
 }})
 for(let os of map.values()){
 if(os.length<2)continue
 let o=os[0],inst=new T.InstancedMesh(o.geometry,o.material,os.length)
 inst.castShadow=o.castShadow;inst.receiveShadow=true
 os.forEach((v,i)=>{inst.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,v.matrixWorld));v.removeFromParent()})
 root.add(inst)
 }
 return root
 }
 // Fixed local parts of a rotor share its transform. Bucket across all
 // shafts so each material/mesh pair needs only one draw per pass.
 function combineShafts(root,shafts){
 const buckets=new Map(),tmp=new T.Matrix4(),running=[]
 for(const shaft of shafts){
 if(shaft.parent!==root)throw Error('Shaft on wrong frame')
 for(const o of shaft.children){
 const key=o.geometry.id+','+o.material.id
 o.updateMatrix()
 if(!buckets.has(key))buckets.set(key,[])
 buckets.get(key).push({shaft,part:o,local:o.matrix.clone()})
 }
 shaft.clear()
 }
 for(const list of buckets.values()){
 const {part}=list[0],mesh=new T.InstancedMesh(part.geometry,part.material,list.length)
 mesh.castShadow=part.castShadow;mesh.receiveShadow=part.receiveShadow
 mesh.frustumCulled=false;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 root.add(mesh);running.push([mesh,list])
 }
 return ()=>{
 for(const shaft of shafts)shaft.updateMatrix()
 for(const [mesh,list] of running){
 for(let i=0;i<list.length;i++){
 const {shaft,local}=list[i]
 mesh.setMatrixAt(i,tmp.multiplyMatrices(shaft.matrix,local))
 }
 mesh.instanceMatrix.needsUpdate=true
 }
 }
 }
 function clear(g){g.traverse(o=>{if(o.isInstancedMesh)o.dispose()});g.clear()}
 function gear(g,x,y,z,r,m=brass,n=24){
 let t=group(g,x,y,z);t.scale.setScalar(r)
 ring(t,m,0,0,0,.8,.093);ring(t,gold,0,.061,0,.84,.018)
 cyl(t,dark,0,0,0,.28,.19);cyl(t,m,0,.07,0,.23,.14);cyl(t,iron,0,.16,0,.114,.1,1,6)
 row(n,(u,v,a,k)=>{box(t,m,.906*u,0,.906*v,.177,.13,2.88/n,a)
 if(k%(n/6)===0)box(t,m,.5*u,0,.5*v,.52,.112,.12,a)})
 return t
 }
 function boll(g,x,y,z,r=.12){
 cyl(g,brass,x,y,z,r,.05);cyl(g,gold,x,y+.035,z,r*.88,.05);box(g,dark,x,y+.063,z,r*1.5,.008,r*.21,x)
 }
 function tower(g,x,z,h,m){
 let t=group(g,x,0,z)
 cyl(t,nut,0,h*.39,0,.95,h*.93,.79,8)
 for(let i=0;i<4;i++){
 let a=group(t);a.rotation.y=i*pi/2
 box(a,oak,0,h*.46,.72,1.26,h*.85,.19,0,true)
 for(let sx of [-1,1])box(a,brass,sx*.59,h*.46,.841,.077,h*.85,.07)
 for(let j=0;j<3;j++){box(a,dark,(j-1)*.32,h*.32,.84,.224,h*.38,.075);box(a,lamp,(j-1)*.32,h*.32,.89,.145,h*.34,.02)}
 let f=group(a,0,h*.7,.873);f.rotation.x=pi/2;cyl(f,brass,0,0,0,.65,.11);disk(f,clock,0,.063,0,.582);ring(f,gold,0,.066,0,.601,.036);sphere(f,gold,0,.074,0,.067)
 }
 for(let s of [.07,.53,.88,.92])cyl(t,brass,0,h*s,0,1.12,.097,1,8)
 cyl(t,m,0,h+.24,0,1.39,h*.31,.17,8)
 for(let i=0;i<4;i++)ring(t,gold,0,h*.87+i*.21,0,1.22-i*.185,.035)
 cyl(t,gold,0,h*1.22,0,.126,.86,.16);sphere(t,brass,0,h*1.22+.39,0,.135)
 }
 const base=group(scene),board=group(scene),moving=group(scene),objects=group(scene)
 let rand=rng(9)
 box(base,nut,0,-1.42,0,95,.6,80)
 for(let i=-9;i<10;i++)box(base,i%2?nut:oak,0,-1.06,i*2.1,70,.14,2.09)
 for(let i=-5;i<=5;i++){
 let x=i*4.6;box(base,oak,x,5,-16,4.5,15,1)
 for(let j=0;j<5;j++){
 box(base,pine,x,j*2.65,-15,4.55,.18,1.5)
 for(let k=0;k<8;k++){
 let h=rand()*1.2+.96;box(base,[nut,jade,red,pine,oak,iron][Math.floor(rand()*6)],x-1.9+k*.53,j*2.65+h*.5,-14.6,.47,h,1.1)
 box(base,brass,x-1.9+k*.53,j*2.65+h*.78,-14,.48,.08,.2)
 }}
 }
 for(let i=0;i<65;i++){let x=rand()*38-19,z=-8-rand()*6,h=rand()*4+.4;cyl(base,i%2?oak:dark,x,h/2-1,z,.48,h);cyl(base,brass,x,h-.93,z,.52,.22);sphere(base,lamp,x,h-.55,z,.21)}
 for(let s of [-1,1]){
 for(let j=0;j<13;j++){
 let x=s*(11+rand()*4),z=rand()*17-8
 if(j%2)gear(base,x,-.6+rand()*.4,z,.58+rand()*1.2,j%3?brass:copper)
 else {let h=.8+rand()*2;cyl(base,rand()<.5?jade:oak,x,h*.5-1,z,.61,h);for(let k of [-1,-.85,h-1])cyl(base,brass,x,k,z,.68,.1);cyl(base,gold,x,h-.95,z,.22,.39)}
 }
 }
 box(base,nut,0,-.61,0,20,.88,12.5,0,true);box(base,brass,0,-.26,0,19.88,.18,12.3,0,true)
 box(base,oak,0,-.14,0,19.78,.2,12.18,0,true)
 for(let s of [-1,1]){
 box(base,dark,0,.058,s*5.33,18.1,.28,.69);box(base,pine,0,.16,s*5.4,18.1,.2,.68)
 box(base,nut,s*9.1,.08,0,.85,.34,11.5)
 for(let j of [0,.29,.65]){
 box(base,j?brass:gold,0,.246,s*(5+j),18,.075,.066)
 box(base,gold,s*(8.73+j),.248,0,.06,.08,11.5)}
 for(let j=-8;j<=8;j+=2)boll(base,j,.28,5.37*s)
 for(let j=-4;j<=4;j++)boll(base,s*9.04,.27,j)
 for(let j=-85;j<=85;j++)box(base,brass,j/10,.27,s*5.14,.015,.013,j%5?.108:.21)
 for(let j of [-1,1]){cyl(base,iron,s*9.12,.18,j*5.37,.65,.55);gear(base,s*9.12,.5,j*5.37,.58);boll(base,s*9.12,.62,j*5.37,.15)}
 }
 batch(base)
  function horizon(g,k){
 const brasswork=[jade,copper,red,iron],rng1=rng(40+k)
 function roof(t,m,y,r){cyl(t,m,0,y,0,r,r*.66,.11,12);ring(t,gold,0,y-r*.314,0,r,.044)}
 function mill(t,h){
 for(let i of [-1,1]){box(t,pine,i*.96,h/2,0,.2,h,.23);box(t,gold,i*.96,h,0,.27,.24,.28)}
 for(let j=0;j<3;j++)for(let s of [-1,1])box(t,oak,0,h/3*(j+.5),0,2.24,.12,.18).rotation.z=s*.59
 box(t,brass,0,h,0,3.2,.18,.45);gear(t,0,h,.35,.78).rotation.x=1.57
 }
 function kiln(t,h){
 cyl(t,oak,0,h*.41,0,1,h*.82,.62);cyl(t,iron,0,h*.91,0,.55,h*.32,1.2)
 for(let j=0;j<6;j++)ring(t,j%2?brass:copper,0,.1+j*h*.14,0,1-j*.06,.06)
 cyl(t,lamp,0,h*1.07,0,.6,.05);box(t,iron,0,.65,.91,.95,1.27,.15);box(t,lamp,0,.69,1,.72,.85,.045)
 }
 function tree(t,r){
 cyl(t,nut,0,.66,0,r*.14,1.65,.63,8)
 for(let i=0;i<24;i++){
 let a=rng1()*tau,d=rng1()*r
 sphere(t,[jade,leaf1,leaf2][i%3],d*Math.sin(a),1.3+(r-d)*1.16+rng1()*.45,d*Math.cos(a),.21+rng1()*.34)
 }}
 function boat(t){
 cyl(t,oak,0,.29,0,1.08,.49,1.38,12).scale.z=.53
 box(t,pine,0,1.37,0,.09,2.69,.09);box(t,gold,0,2.36,0,2.03,.09,.08)
 for(let i=0;i<11;i++){let a=i/10;box(t,i%3?white:red,0,.83+a*1.46,.29*Math.sin(a*pi),2.12-a*.55,.155,.064)}
 }
 function armillary(t,r){
 cyl(t,brass,0,.57,0,r*.82,.96,.28)
 sphere(t,lamp,0,2.1,0,.33)
 for(let i=0;i<5;i++){
 let a=group(t,0,2.1,0);a.rotation.z=i*.67;a.rotation.x=i*.34
 ring(a,i%2?gold:copper,0,0,0,r+i*.094,.055);sphere(a,i%2?jade:red,r+i*.094,0,0,.163)
 }
 }
 function bridge(t){
 for(let s of [-1,1]){
 box(t,pine,s*3.8,1,0,.27,3.86,.27)
 for(let j=-10;j<=10;j++){
 let x=j*.38,y=1.3+x*x*.09
 box(t,brass,x,y,s*.47,.45,.07,.06).rotation.z=Math.atan(.18*x)
 box(t,gold,x,(y+.49)/2,s*.46,.04,y-.49,.04)
 if(s===1)box(t,oak,x,.46,0,.34,.12,1.25)
 }}
 }
 for(let j=0;j<20;j++){
 let x=j*.96-9,z=-8.45-rng1()*1.55,h=1+rng1()*2.2
 if([1,3,6,10].includes(k)){
 let a=cyl(g,k===10?white:k===3?leaf2:iron,x,h*.5-1,z,1.77,h*1.48,.05,7)
 a.rotation.z=rng1()*.43
 }else{
 box(g,oak,x,h/2-1,z,.87,h,1.25);cyl(g,brasswork[j%4],x,h-.67,z,.85,.76,.1,4).rotation.y=.785
 for(let m=0;m<3;m++)box(g,lamp,x+(m-1)*.22,h-1.5,z+.64,.12,.4,.04)
 }
 }
 if(k===0){tower(g,-6,-6.6,4,jade);tower(g,7,-6.85,2.9,red)}
 if(k===1){mill(group(g,-6,0,-6.8),3.9);mill(group(g,6,0,-6.7),2.55)
 for(let i=-3;i<=3;i++)box(g,nut,i,.85,-6.02,.14,.14,1.11)}
 if(k===2||k===10){
 box(g,k===10?white:jade,0,-.09,-7.05,19,.15,3)
 for(let i=-1;i<2;i++)boat(group(g,i*5,0,-6.54))
 let t=group(g,7.38,0,-6.58)
 for(let j=0;j<5;j++)cyl(t,j%2?red:white,0,j*.53+.25,0,.59-j*.05,.54,.92)
 cyl(t,lamp,0,2.91,0,.31,.56);roof(t,red,3.36,.7)
 }
 if(k===3||k===6){for(let j=-4;j<=4;j++){if(k===6&&Math.abs(j)<3)continue;tree(group(g,j*1.93,-.56,-6.83),.7+rng1()*.52)}
 if(k===6)bridge(group(g,0,.25,-6.64))}
 if(k===4||k===11){
 for(let i=-1;i<=1;i++)armillary(group(g,5.7*i,.04,-6.8),i===0?1.86:1.23)
 if(k===11)for(let s of [-1,1])tower(g,8.34*s,-6.37,3.2,jade)
 }
 if(k===5||k===7){
 for(let i=-3;i<=3;i++){
 let t=group(g,i*2.6,-.38,-6.7)
 if(k===5||i%2)kiln(t,2+rng1()*2)
 else{cyl(t,iron,0,1.7,0,.61,3.5);sphere(t,copper,0,3.42,0,.63);for(let j=0;j<6;j++)ring(t,brass,0,.5*j,0,.64,.056)}
 }}
 if(k===8)for(let i=-15;i<=15;i++){let h=3.9-Math.abs(i)*.17+.36*Math.sin(i*.87)
 cyl(g,i%2?brass:copper,i*.51,h/2,-6.66,.225,h);ring(g,gold,i*.51,h,-6.66,.228,.041);cyl(g,dark,i*.51,h+.01,-6.66,.19,.021)}
 if(k===9||k===0)for(let j=0;j<(k?7:3);j++){let x=(j-(k?3:1))*2.45,t=gear(g,x,1.57+(j%2)*.46,-7.45,1.36,j%2===0?brass:copper,36);t.rotation.x=1.41}
 }
 let shadowTick=0,trackMat=mat(0xffffff,.56,.16),ch=-1,rotors=[],turnShafts
 function world(index){
 if(ch===index)return
 ch=index;clear(board);clear(moving);rotors=[]
 trackMat.map?.dispose();trackMat.map=cloth(ch);trackMat.bumpMap=trackMat.map;trackMat.needsUpdate=true
 box(board,trackMat,0,-.03,0,17.51,.06,10.09)
 let distant=group(board,0,0,-2.53);horizon(distant,ch)
 box(board,nut,0,-.49,-6.27,20,.9,3,0,true);box(board,brass,0,-.15,-6.27,20,.09,3)
 if(ch===2||ch===10)box(board,water,0,.042,-5.87,18,.07,3.1)
 for(let i=0;i<11;i++){
 let x=i*1.09-5,z=-6.15-i%2*.26,r=i%2?.5:.64,y=.62+i%3*.105
 cyl(board,dark,x,0,z,r*.46,y*2);rotors.push(gear(moving,x,y,z,r,i%2?copper:brass))
 }
 
 for(let x of [-8.2,8.2])for(let j=0;j<6;j++){let h=1.4+Math.sin(j*.68)*1.08
 cyl(board,copper,x+j*.23-1,0,-6,.105,h*2);cyl(board,gold,x+j*.23-1,h,-6,.14,.15)}
 turnShafts=combineShafts(moving,rotors)
 batch(board)
 }
 let beacon=ring(scene,gold,0,.03,0,.91,.033),ghost=sphere(scene,gold,0,0,0,R),orb=group(scene),blob=shadow(scene,0,0,.41)
 sphere(orb,ruby,0,0,0,R)
 for(let i of [0,pi/2])ring(orb,gold,0,0,0,R,.012).rotation.y=i
 
 let engine,frame=group(scene),current
 let wires=[],items=[],halo=ring(scene,lamp,0,.04,0,.91,.025),dots=[]
 for(let i=0;i<19;i++)dots.push(sphere(scene,i%4?white:lamp,0,0,0,i%4?.036:.057))
 let chalk=new T.MeshBasicMaterial({color:0x76fff8}),tracer=new T.MeshBasicMaterial({color:0xfff3a6}),silk=new T.MeshBasicMaterial({color:0x083036})
 let outline=new T.MeshBasicMaterial({color:0x69fff7,transparent:true,opacity:.58,depthWrite:false})
 let stencil=group(scene),arrow=group(scene)
 box(arrow,outline,1.16,.47,0,2.2,.046,.104)
 for(let s of [-1,1])box(arrow,outline,2,.47,s*.16,.63,.05,.11,-.55*s)
 let cross=group(scene)
 for(let s of [-1,1])box(cross,red,0,.39,0,.73,.088,.16,s*.785,true)
 ring(cross,tracer,0,.38,0,.52,.032)
 let trail=new T.InstancedMesh(geo('dot',()=>new T.SphereGeometry(.047,7,5)),chalk,2200);scene.add(trail);trail.frustumCulled=false
 let edge=new T.InstancedMesh(geo('dot'),silk,2200);scene.add(edge);edge.frustumCulled=false
 let template=''
 const bone=geo('round',()=>new RoundedBoxGeometry(1,1,1,2,.09)),lay=new T.Object3D(),tip=new T.Object3D(),slab=new T.Object3D();lay.add(tip);tip.add(slab)
 function domino(g,p){
 const n=p.path.length,cols=[red,white,jade],parts=cols.map((m,c)=>[m,p.path.map((_,i)=>i).filter(i=>i%3===c),.41,.115,.82,.4])
 parts.push([brass,p.path.map((_,i)=>i),.5,.131,.05,.41])
 const list=parts.map(([m,ids,y,w,h,d])=>{let o=new T.InstancedMesh(bone,m,ids.length);o.castShadow=m!==brass;o.receiveShadow=true;o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);g.add(o);return {o,ids,y,w,h,d}})
 let last=-1
 return (tiles,fallen)=>{
 const sum=tiles?tiles.reduce((a,f)=>a+f.u,0):fallen?-3:-2
 if(sum===last)return
 last=sum
 for(const {o,ids,y,w,h,d} of list){
 ids.forEach((i,j)=>{
 const [x,z,a]=p.path[i],u=tiles?tiles[i].u:fallen?1.4:0
 lay.position.set(x-p.x,.01,z-p.z);lay.rotation.y=-a*rad;tip.position.set(.057,0,0);tip.rotation.z=-u;slab.position.set(-.057,y,0);slab.scale.set(w,h,d)
 lay.updateMatrixWorld(true);o.setMatrixAt(j,slab.matrixWorld)
 })
 o.instanceMatrix.needsUpdate=true
 }}
 }
 // Open places on the first machines, and the glow under a part that still lies loose.
 const wells=[0,1].map(()=>{let g=group(scene);disk(g,shade,0,.004,0,1);ring(g,lamp,0,.06,0,.94,.042);ring(g,gold,0,.05,0,1.13,.02);g.visible=false;return g})
 const calls=[0,1].map(()=>{let g=group(scene);ring(g,gold,0,.04,0,1.12,.03);g.visible=false;return g})
 const hemi=scene.children.find(o=>o.isHemisphereLight)
 function build(l){
 world(Math.floor(l.n/6));clear(objects)
 const signature=[l.n,l.book,l.free,l.arcade,l.concert,...(l.first?['first']:[])].join(':')
 if(current!==signature){
 clear(frame);current=signature
 engine=works(l,frame,{combineShafts,group,box,cyl,ring,sphere,gear,disk,row,mat,batch,oak,nut,pine,gold,brass,copper,red,jade,iron,white,lamp,dark,leaf1,leaf2,glass:windowGlass,clock,ruby,water})
 }
 wires=[]
 for(let [i,o] of (l.sockets||[]).entries()){
 let base=group(objects,o.x,0,o.z)
 disk(base,water,0,.073,0,.69);ring(base,chalk,0,.092,0,.68,.045)
 for(let j=0;j<=i;j++)box(base,white,j*.19-.1*i,.107,0,.097,.047,.48)
 let d=Math.hypot(o.x,o.z+4.99)
 let feed=group(base);feed.rotation.y=-Math.atan2(-4.99-o.z,-o.x)
 box(feed,water,d*.5,.017,0,d,.033,.22)
 for(let s of [-1,1])box(feed,brass,d*.5,.031,s*.137,d,.048,.046)
 batch(base)
 }
 // The road the ball should take through each gap, inlaid as studs: it bends where a rail belongs.
 for(const q of l.spots||[]){
 const ds=l.pieces.filter(p=>p.type==='dock'||p.type==='cup'),a=ds[q.leg],c=ds[q.leg+1],road=group(objects)
 for(const [p,o,r0,r1] of [[a,q,1.25,.35],[q,c,.35,1]]){
 const d=Math.hypot(o.x-p.x,o.z-p.z),n=Math.max(1,Math.round((d-r0-r1)/.42))
 for(let j=0;j<=n;j++){const u=(r0+(d-r0-r1)*j/n)/d,x=p.x+(o.x-p.x)*u,z=p.z+(o.z-p.z)*u;if(!l.pieces.some(k=>k.type==='pit'&&Math.hypot(k.x-x,k.z-z)<.85))cyl(road,lamp,x,.03,z,.062,.05,1,10)}
 }
 batch(road)
 }
 const used=new Set()
 for(let [i,q] of l.pieces.entries()){
 if(!q.need||!['line','wheel','mag','gear','leaf','jet','rope'].includes(q.need))continue
 let pad=q.need==='wheel'&&l.sockets?.[l.pieces.slice(0,i).filter(p=>p.need==='wheel').length]
 let machine=pad||l.pieces.find(o=>o.type===q.need&&!used.has(o))
 if(!machine)continue
 used.add(machine)
 let x=machine.x,z=machine.z,dx=q.x-x,dz=q.z-z
 const a=Math.atan2(dz,dx),d=Math.hypot(dx,dz)
 let bus=group(objects,x,.023,z);bus.rotation.y=-a
 for(let k of [-1,1]){box(bus,dark,d/2,0,.048*k,d,.036,.055);box(bus,copper,d/2,.022,.048*k,d,.019,.026)}
 for(let j=1;j<d-.8;j+=.51)box(bus,brass,j,.027,0,.065,.044,.174)
 batch(bus)
 let gate=group(objects,q.x,0,q.z),port=group(gate)
 port.rotation.y=-a;gate.rotation.y=0
 for(let k of [-1,1]){cyl(port,iron,-.63,.28,k*.442,.082,.52);boll(port,-.63,.54,k*.442,.089)}
 let arm=group(port,-.63,.41,-.442)
 box(arm,red,0,0,.442,.086,.105,.884)
 for(let j=0;j<4;j++)box(arm,gold,0,.003,.112+j*.217,.097,.113,.058)
 let runner=sphere(bus,lamp,0,.083,0,.077)
 wires.push({arm,runner,i,d,k:q.need,glide:0})
 }
 
 for(const [i,q] of l.pieces.entries())if(q.until)for(const w of l.pieces)if(w.type===q.until&&w.leg===q.leg-1){
 let dx=q.x-w.x,dz=q.z-w.z,a=Math.atan2(dz,dx),d=Math.hypot(dx,dz),bus=group(objects,w.x,.023,w.z);bus.rotation.y=-a
 for(let k of [-1,1]){box(bus,dark,d/2,0,.06*k,d,.036,.066);box(bus,copper,d/2,.022,.06*k,d,.019,.034)}
 for(let j=1;j<d-.8;j+=.51)box(bus,brass,j,.027,0,.065,.044,.2)
 batch(bus)
 const port=group(objects,q.x,0,q.z);port.rotation.y=-a
 for(let k of [-1,1]){cyl(port,iron,-.63,.28,k*.442,.082,.52);boll(port,-.63,.54,k*.442,.089)}
 const arm=group(port,-.63,.41,-.442);box(arm,red,0,0,.442,.086,.105,.884)
 wires.push({arm,runner:sphere(bus,lamp,0,.083,0,.1),i,d,mill:l.pieces.indexOf(w),glide:0})
 }
 items=l.pieces.map((p,i)=>{
 let extra={},g=group(objects,p.x,0,p.z),h=group(g),m=group(g)
 if(p.need==='boat'){cyl(h,oak,0,.084,0,1,.16,1.15,8).scale.z=.64;for(let i of [-1,1])box(h,brass,i*.831,.23,0,.14,.12,.65)}
 if(p.need==='beat'){extra.beat=ring(g,lamp,0,.22,0,.82,.063)}
 if(p.type==='dock'||p.type==='cup'){
 let cup=p.type==='cup'
 shadow(h,0,0,1)
 cyl(h,iron,0,.052,0,.73,.1);cyl(h,cup?red:jade,0,.118,0,.66,.112)
 ring(h,gold,0,.156,0,.647,.048);ring(h,brass,0,.164,0,.51,.029)
 disk(h,cup?clock:nums[i%12],0,.18,0,.45)
 row(24,(x,z,a,k)=>{box(h,k%3?brass:gold,x*.57,.18,z*.57,.09,.022,k%3?.026:.058,a)})
 if(!cup){
 for(let s of [-1,1]){box(m,brass,.68,.258,s*.304,.87,.16,.105,0,true);boll(m,.42,.33,s*.304,.081)}
 box(m,red,.92,.2,0,.44,.085,.53,0,true);cyl(m,gold,1.05,.278,0,.154,.055,1,3).rotation.y=-pi/2
 }else{
 for(let s of [-1,1]){cyl(h,brass,s*.58,.58,-.3,.062,1.12);sphere(h,gold,s*.58,1.14,-.3,.084)}
 box(h,brass,0,1.12,-.3,1.2,.08,.08);cyl(m,gold,0,.88,-.3,.33,.38,.42);ring(m,brass,0,.697,-.3,.33,.044);sphere(m,copper,0,.634,-.3,.085)
 }
 }else if(p.type==='star'){
 shadow(h,0,0,.47);ring(h,brass,0,.043,0,.37,.029)
 let sh=new T.Shape()
 row(10,(u,v,a,k)=>{let r=k%2?.168:.383;k?sh.lineTo(u*r,v*r):sh.moveTo(u*r,v*r)});sh.closePath()
 let star=shape(m,geo('star',()=>new T.ExtrudeGeometry(sh,{depth:.06,bevelSegments:3,bevelThickness:.035,bevelSize:.03})),gold,0,.42,0);star.rotation.set(-.83,0,pi/2);sphere(m,lamp,0,.49,.06,.081)
 }else if(p.type==='peg'){
 shadow(h,0,0,.61);cyl(h,iron,0,.23,0,.34,.46);cyl(h,red,0,.42,0,.381,.19);ring(h,gold,0,.52,0,.34,.042);boll(h,0,.53,0,.2)
 }else if(p.type==='pit'){
 shadow(h,0,0,.94);disk(h,silk,0,.013,0,.72)
 for(let j=0;j<5;j++){ring(h,[dark,iron,nut,copper,brass][j],0,.044+j*.048,0,.46+j*.063,.049)}
 ring(h,red,0,.11,0,.502,.024)
 row(14,(u,v,a)=>box(h,red,u*.635,.271,v*.635,.095,.023,.056,a+.45))
 }else if(p.type==='rail'){
 box(m,oak,0,.16,0,2.52,.32,.214,0,true)
 for(let s of [-1,1]){box(m,brass,0,.295,s*.098,2.52,.095,.065);cyl(m,gold,1.24*s,.158,0,.119,.316);boll(m,s*1.17,.34,0,.087)}
 }else if(p.type==='jump'){
 for(let k=0;k<7;k++)box(m,k%2?pine:gold,(k-3)*.155,.034*k,0,.154,.065*k+.05,1)
 }else if(p.type==='rope'){
 shadow(h,0,0,.46);cyl(h,iron,0,.28,0,.16,.56);boll(h,0,.62,0,.19)
 for(let i of [-1,1])box(m,pine,i*.032,.422,.84,.052,.064,1.68)
 sphere(m,copper,0,.379,1.74,.344);ring(m,gold,0,.379,1.74,.334,.03);boll(m,0,.71,1.74)
 }else if(p.type==='gear'){
 gear(m,0,.16,0,.64);box(m,copper,0,.274,0,2.5,.27,.211,0,true)
 for(let i of [-1,1])boll(m,i*1.18,.416,0,.113)
 let g2=group(g,0,.1,-1.21);batch(gear(g2,0,0,0,.68,gold))
 extra.gear=g2
 }else if(p.type==='wheel'){
 for(let i of [-1,1]){
 cyl(h,brass,i*.153,.41,0,.08,.84);ring(m,oak,0,0,i*.198,.63,.057).rotation.x=0
 ring(m,brass,0,0,i*.231,.55,.025).rotation.x=0}
 m.position.y=.716
 row(12,(u,v,a)=>{box(m,pine,.58*u,.58*v,0,.213,.055,.482).rotation.z=a;box(m,brass,.303*u,.303*v,0,.55,.04,.045).rotation.z=a})
 sphere(m,gold,0,0,0,.145);box(h,copper,-.86,.93,-.1,.18,1.86,.21);box(h,brass,-.68,1.84,0,.55,.159,.298)
 cyl(h,water,0,.063,0,.65,.091)
 extra.water=Array.from({length:26},(_,j)=>sphere(g,j%2?water:glass,-.51,1.8,0,.092))
 }else if(p.path){
 extra.run=domino(g,p)
 }else if(p.type==='line'){
 extra.line=Array.from({length:7},(_,j)=>{
 let a=group(g);a.rotation.y=-p.a*rad;let t=group(a,j*.367,.01,0)
 box(t,j%2?white:red,0,.363,0,.107,.726,.334,0,true);box(t,brass,0,.44,0,.123,.046,.34);return t})
 }else if(p.type==='leaf'){
 ring(h,gold,0,.042,0,.541,.035)
 for(let s of [-1,1]){let o=sphere(h,leaf2,.15*s,.21,.08*s,.28);o.scale.set(.16,.082,.396);o.rotation.y=.62*s}
 }else if(p.type==='jet'){
 cyl(m,copper,0,.127,0,.53,.23);ring(m,gold,0,.24,0,.51,.047)
 for(let j=-1;j<2;j++)cyl(m,iron,0,.31,j*.23,.088,.62,.78).rotation.z=-1.57
 extra.steam=Array.from({length:12},()=>sphere(g,glass,0,0,0,.1))
 }else if(p.type==='mag'){
 cyl(h,red,0,.2,0,.41,.4);for(let i=0;i<5;i++)ring(h,copper,0,i*.067+.083,0,.43,.032);boll(h,0,.43,0,.29)
 }
 batch(m);batch(h);return {g,h,m,...extra}
 })
 }
 let particles=[],winTime=0,target=new V(),eye=new V(),last='',started=false
 function emit(e){
 if(!['tap','ring','star','key','launch','win'].includes(e.k))return
 for(let i=0;i<(e.k==='win'?24:e.k==='tap'?3:7);i++){
 if(particles.length>=130)break
 let f=sphere(scene,e.k==='key'?chalk:e.k==='tap'?copper:e.k==='star'?gold:lamp,e.x,e.y??(e.z< -5?2.54:.38),e.z,.05);f.castShadow=false
 particles.push({f,v:new V(rand()*5-2.5,rand()*4+1,rand()*5-2.5),life:.31+rand()*.6})
 }
 }
 function resize(q){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();lens.resize(q)}
 function pointer(x,y){
 let ray=new T.Raycaster();ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera)
 return ray.ray.intersectPlane(new T.Plane(new V(0,1,0),0),new V())
 }
 function screen(p,h=.3){let v=new V(p.x,h,p.z).project(camera);return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]}
 function draw({l,b,sel,mode,t,delta,trace=[],zoom=1,cursorAt=-1,forecast,plan,lap,cleared=0,shot,open=[],call=[],wake=1}){
 let ps=b?b.pieces:l.pieces,source=b||ps[l.first?l.from:0],p=ps[sel]||ps[0],title=mode==='title',run=mode==='ride',edit=mode==='edit'
 engine.animate(t,delta,b,lap,cleared)
 for(let w of wires){
 const active=w.mill!=null?b&&(b.pieces[w.mill].open||b.index>w.i):b&&(b.index>=w.i||(b.index===w.i-1&&b.keys[w.k]))
 w.glide=active?Math.min(1,w.glide+delta*5.8):0
 w.runner.visible=w.glide>0&&w.glide<1
 w.runner.position.x=w.d*w.glide
 w.arm.rotation.x=-1.6*w.glide
 }
 items.forEach(({g,m},i)=>{
 let q=ps[i];g.position.set(q.x,q.off?.09+(q.held?.34:.05*Math.sin(t*3.4)):0,q.z);m.rotation.y=-q.a*rad
 let ex=items[i]
 // Only the receiving dock is raised. Retract other mechanisms flush
 // with the board as the ball approaches, keeping their numbers readable.
 if(q.type==='dock'||q.type==='cup'){
 let parked=b&&b.status==='run'&&q!==b.stops[b.index+1]&&!(b.wait>0&&q===b.stops[b.index])
 let lift=parked?clip((Math.hypot(b.x-q.x,b.z-q.z)-1.37)/.86,0,1):1
 g.scale.y=.055+.945*lift
 }
 if(ex.beat)ex.beat.visible=!b||Math.cos((b.t+(q.phase||0))*2*Math.PI/period)>=.34
 if(ex.gear){m.rotation.y-=q.u||0;ex.gear.rotation.y=q.u||0}
 if(q.type==='rope')m.rotation.y=q.u??.97
 if(ex.line)ex.line.forEach((o,j)=>o.rotation.z=-(q.tiles?.[j].u||0))
 if(ex.run)ex.run(q.tiles,q.leg<l.from)
 if(ex.water){m.rotation.z=q.u??(q.tile!=null?0:t*.67);ex.water.forEach((o,j)=>{let y=q.water?q.water[j]?.y:q.tile!=null?0:(j/26-t%1+1)%1*1.8;o.visible=y>0;if(o.visible){o.position.y=y;o.position.z=.093*Math.cos(j*4.76);o.scale.y=.15}})}
 if(ex.steam)ex.steam.forEach((o,j)=>{let f=(t*1.84+j/12)%1;o.position.set(Math.cos(q.a*rad)*f,.36+f*.63,Math.sin(q.a*rad)*f);o.scale.setScalar(.045+.116*f);o.visible=!b||b.power})
 if(q.type==='star'){g.visible=!q.on;m.rotation.y=.63*Math.sin(t*2);m.position.y=.084*Math.sin(t*3)}
 if(q.type==='cup')m.rotation.z=b?.status==='win'?Math.sin(t*12)*.31:0
 })
 winTime=b?.status==='win'?winTime+delta:0
 rotors.forEach((o,i)=>o.rotation.y=(t+winTime*2.8)*(i%2?-.68:.55))
 turnShafts()
 if(winTime>0&&winTime<4.25&&l.n%6===5&&delta>0&&rand()<delta*5)emit({k:'ring',x:rand()*12-6,z:-5.95})
 
 orb.position.set(source.x,(b&&b.wait<=0&&b.status!=='win'?.236:.41)+(source.y||0),source.z);blob.position.set(source.x,.021,source.z);shine.position.copy(orb.position);shine.position.y+=1.6
 if(b){orb.rotation.z-=delta*b.vx/R;orb.rotation.x+=delta*b.vz/R}
 let next=b?.stops[b.index+1]
 beacon.visible=!!next&&b.status==='run'&&!l.arcade
 if(next){beacon.position.set(next.x,.029,next.z);beacon.scale.setScalar(1+.092*Math.sin(t*5))}
 halo.visible=edit&&(!l.first||!!p.aim&&!p.aimed);halo.position.set(p.x,.052,p.z);halo.scale.setScalar(1+Math.sin(t*4)*.03)
 wells.forEach((g,i)=>{let q=open[i];g.visible=!!q;if(q){g.position.set(q.x,0,q.z);g.scale.setScalar(1+.05*Math.sin(t*4+i))}})
 calls.forEach((g,i)=>{let q=call[i];g.visible=!!q&&!q.held;if(q){g.position.set(q.x,0,q.z);g.scale.setScalar(1+.07*Math.sin(t*5))}})
 light.intensity=2.55*(.34+.66*wake);hemi.intensity=1.12*(.5+.5*wake);fill.intensity=1.1*(.62+.38*wake);scene.environmentIntensity=1.06*(.52+.48*wake)
 let a=p.a*rad,v=speed[p.p]
 dots.forEach((o,i)=>{
 let u=(i+1)/(l.first?26:40),x=p.x+Math.cos(a)*v*u,z=p.z+Math.sin(a)*v*u+1.3*u*u
 o.visible=edit&&p.type==='dock'&&(!l.first||!!p.aim)&&u*v>1.07&&Math.abs(x)<8.7&&Math.abs(z)<5
 o.position.set(x,.23,z)
 })
 ghost.visible=cursorAt>=0&&trace.length>0
 if(ghost.visible){let [x,z,y]=trace[Math.floor(cursorAt*(trace.length-1))];ghost.position.set(x,y+.27,z)}
 let list=b?.trail||trace
 trail.material=edit?chalk:tracer
 trail.count=edge.count=Math.min(list.length,2200)
 let matrix=new T.Matrix4()
 for(let i=0;i<trail.count;i++){
 let [x,z,y]=list[i],r=i%5?1:1.38
 trail.setMatrixAt(i,matrix.makeScale(r,r,r).setPosition(x,y+.257,z))
 edge.setMatrixAt(i,matrix.makeScale(r*1.52,r*.71,r*1.52).setPosition(x,y+.215,z))
 }
 trail.instanceMatrix.needsUpdate=edge.instanceMatrix.needsUpdate=true
 arrow.visible=!!plan?.p;stencil.visible=!!plan?.piece
 if(plan){
 if(plan.p){arrow.rotation.y=-plan.p.a*rad;arrow.position.set(plan.p.x,0,plan.p.z)}
 let q=plan.piece
 if(q){
 if(template!==q.type){
 template=q.type;clear(stencil)
 if(['rail','gear'].includes(template))box(stencil,outline,0,.261,0,2.5,.359,.224)
 else if(template==='line')for(let i=0;i<7;i++)box(stencil,outline,i*.367,.363,0,.11,.726,.334)
 else if(template==='jump')for(let i=0;i<7;i++)box(stencil,outline,(i-3)*.155,.034*i+.109,0,.153,.063*i+.075,1)
 else {ring(stencil,outline,0,.21,0,.47,.097);box(stencil,outline,.37,.193,0,.83,.126,.091)}
 }
 stencil.position.set(q.x,.085+Math.sin(t*4)*.038,q.z);stencil.rotation.y=-q.a*rad
 }}
 cross.visible=!!forecast&&forecast.status!=='win'
 if(cross.visible)cross.position.set(forecast.x,0,forecast.z)
 if(b?.status==='pit'){
 const pit=ps.find(q=>q.type==='pit'&&Math.hypot(q.x-b.x,q.z-b.z)<.67)
 if(pit){orb.position.set(pit.x,.16,pit.z);orb.scale.setScalar(.58)}
 }else orb.scale.setScalar(1)
  particles=particles.filter(o=>{o.life-=delta;if(o.life<=0){o.f.removeFromParent();return false}
 o.v.y-=8*delta;o.f.position.addScaledVector(o.v,delta);o.f.rotation.z+=delta*9;o.f.scale.setScalar(Math.min(.041,o.life*.16));o.f.scale.y*=1.56;return true})
 let to=new V(),from=new V(),amount=0,f=1,aspect=camera.aspect
 if(shot){
 to.fromArray(shot.to);from.fromArray(shot.from);amount=shot.amount;f=shot.f||1
 }else if(lap&&run){
 let {x,y,z}=engine.route.at(lap.u),u=lap.u
 f=Math.max(1,1.64/aspect)
 let mix=clip(Math.sin(u*pi)*1.8,0,1)
 to.set(x*.36,1.62+.21*y,z*.68-.8)
 from.set((x*.57+Math.sin(u*tau)*3.5)*f,(7.3+mix*4.6)*f,(9.1+mix*3.6)*f+z*.32)
 amount=7
 }else if(mode==='story'){
 to.set(engine.x+.86,2.1,-4.58)
 from.set(engine.x-3.58+Math.sin(t*.55)*1.16,5.82,3.87);amount=12
 if(aspect<1)from.z=8
 }else if(title){
 to.set(engine.x-2.19,2.27,-4);from.set(engine.x+4.4+Math.sin(t*.24)*.55,5.36,5.12);amount=13
 if(aspect<1){from.set(2.5,6.2,9);to.set(engine.x,2,-3)}
 }else if(run&&b.status==='run'){
 let x=source.x,z=source.z
 to.set(x*.76+clip(b.vx*.15,-1.2,1.2),.54+source.y*.45,z*.72-1.1+clip(b.vz*.14,-.7,.7))
 from.set(x*1.14+1.76-clip(b.vx*.18,-1,1),6.88/zoom+source.y,z*.76+8.24/zoom)
 amount=8
 }else{
 f=Math.max(1,1.68/aspect);from.set(0,15.55*f/zoom,12.75*f/zoom);to.set(0,0,-1.96)
 if(aspect<1)to.z=-.14
 amount=3.2
 }
 let k=(!started||last==='title'&&!title||title||mode==='story'&&last!=='story')?1:1-Math.exp(-delta*(shot?shot.k:run?winTime>0?3.6:6.5:11))
 started=true;last=mode;target.lerp(to,k);eye.lerp(from,k);camera.position.copy(eye);camera.lookAt(target);camera.updateMatrixWorld()
 const shadow=lens.renderer.shadowMap
 shadow.autoUpdate=false
 shadow.needsUpdate=run||l.arcade||++shadowTick%3===1||delta===0
 scene.fog.density=.009/Math.max(1,f);lens.draw(scene,camera,amount,eye.distanceTo(target))
 }
 return {build,draw,resize,pointer,screen,emit,lens}
}
