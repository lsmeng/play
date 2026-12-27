import {foundry} from './cabinet.js'
import {layouts,chute,height} from './layout.js'
import {carve} from './beasts.js'
import {paint,grainMap,disk,forest,rng,stream} from './paint.js'
import {workshop} from './model.js'
import {names,gameLines,strata} from './game.js'
import {bat} from './physics.js'
export async function setup(canvas,gl){
 let gpu=!gl&&navigator.gpu&&await navigator.gpu.requestAdapter().catch(()=>null)
 let T=await /*again*/__again(()=>import(gpu?'./vendor/three.webgpu.js':'./vendor/three.module.js')/*again*/)
 let renderer=new (gpu?T.WebGPURenderer:T.WebGLRenderer)({canvas,antialias:!location.search.includes('noaa'),alpha:false,powerPreference:'high-performance'})
 if(gpu)await renderer.init()
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.13
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(31,16/9,5,6000),root
 let tex=(c,srgb=true)=>{let t=new T.CanvasTexture(c);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
 let env=paint(768,384)
 env.fillStyle='#30444e';env.fillRect(0,0,768,384)
 for(let [x,y,w,h,c] of [[0,0,768,122,'#ffe8c0'],[0,160,768,60,'#151619'],[40,0,120,159,'#fff'],[275,58,210,56,'#ffcf8a'],[620,15,112,193,'#dbffff'],[420,223,305,56,'#aa643b']]){env.fillStyle=c;env.fillRect(x,y,w,h)}
 scene.environment=tex(env.canvas);scene.environment.mapping=T.EquirectangularReflectionMapping
 scene.environmentIntensity=.63
 scene.add(new T.HemisphereLight(0xffefdd,0x738592,.89))
 function light(c,i,x,y,z){let l=new T.DirectionalLight(c,i);l.position.set(x,y,z);scene.add(l)}
 light(0xffe2b2,2.2,-500,780,180);light(0x98e5ff,1.73,300,320,-500)
 let wood=tex(grainMap());wood.wrapS=wood.wrapT=T.RepeatWrapping;wood.repeat.set(2,2)
 let std=(color,metalness=.32,roughness=.35,map=wood,emissive=0)=>new T.MeshStandardMaterial({map,color,roughness,metalness,emissive})
 let flat=(color,map=null)=>new T.MeshBasicMaterial({color,map,toneMapped:false})
 let m={gold:std(0xffc169,.77,.24),bronze:std(0xab5225,.7,.36),black:std(0x3c1916),ink:std(0x07131b,.4),ivory:std(0xffefd5,.13),red:std(0xdb2d16,.34),ember:std(0xff9944,.2,.22,null,0xff6313),jade:std(0x63cbac,.27,.21),lit:std(0x63ffff,.15,.2,null,0x06b9ad),silver:std(0xffffff,.81,.12,null,0x626462)}
 let {gold,bronze,black,ink,ivory,red,ember,jade,lit,silver}=m
 let factory=workshop(T,m),{group,mesh,place,oval,cyl,hoop,tube,fuse,box,fox}=factory
 function spot(shadow){
  let g=paint(128),a=g.createRadialGradient(64,64,1,64,64,64)
  a.addColorStop(0,shadow?'#000f':'#fff');a.addColorStop(.48,shadow?'#0009':'#fff5');a.addColorStop(1,'#0000')
  g.fillStyle=a;g.fillRect(0,0,128,128);return tex(g.canvas)
 }
 let shadowMat=flat(0xffffff,spot(true));shadowMat.transparent=true;shadowMat.depthWrite=false
 let glowMap=spot(false)
 function glow(c){let M=flat(c,glowMap);M.transparent=true;M.blending=T.AdditiveBlending;M.depthWrite=false;return M}
 let fire=glow(0xff6d0e),shine=glow(0x15efd3),moon=glow(0xffe7a9)
 function panel(p,mat,x,y,z,w,h){
  let plane=mesh(p,new T.PlaneGeometry(w,h),mat,x,y,z);plane.rotation.x=-Math.PI/2;return plane
 }
 let glacier=std(0x5fbbf6,.13,.22,null),white=flat(0xffffff)
 let current,top,device,idol,mirror
 let rapids=tex(stream());rapids.wrapT=T.RepeatWrapping
 let flow=std(0xbdf8ff,.14,.28,rapids)
 let aspect
 let trim=std(0xbe602d,.52,.31)
 let surface=std(0xffffff,.2,.48,null),bats,beast,orbs,targets,plunger,burns,halo,lanes,tag=-1,hit=[],trails=[],shake=0
 let {board,paddle,palettes,crag,wheel,sheet,ocean,steel,ice,rock}=foundry(T,factory,m,std)
 let wind,animate,view
 function shrine(p,x,y,h){
  let u=group(p,x,y,0)
  cyl(u,black,0,0,h*.5,18,h);cyl(u,gold,0,0,h,24,7)
  cyl(u,ember,0,0,h+22,16,34);panel(u,fire,0,0,h+45,112,112)
  for(let i=0;i<4;i++)box(u,black,Math.sin(i*1.57)*16,Math.cos(i*1.57)*16,h+22,3,3,36)
  for(let i=0;i<2;i++){
   let v=group(u,0,0,h+43+15*i);v.rotation.y=.785
   mesh(v,new T.CylinderGeometry(9,40-i*9,20,4),ink)
   mesh(v,new T.CylinderGeometry(40-i*9,41-i*9,3,4),gold,0,0,-10)
   for(let j=0;j<4;j++)oval(v,gold,Math.sin(j*1.57)*(37-i*9),Math.cos(j*1.57)*(37-i*9),-6,3,3,6)
  }
  oval(u,gold,0,0,h+74,6,6,14)
 }
 const stamp=new T.Object3D()
 // The waking of the fox: stone until three lanterns burn, then colour and foxfire.
 const stone=std(0x4c5f61,.12,.8),ghostfire=glow(0x35e8c4),cue={wake:-1,swoop:1}
 let petrified=false,warm=6
 const sparks=[[fire,150],[ghostfire,90]].map(([M,n])=>{
  let b=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),M,n)
  b.instanceMatrix.setUsage(T.DynamicDrawUsage);b.frustumCulled=false;b.visible=false;b.renderOrder=5;scene.add(b);return b
 })
 const smooth=v=>{v=Math.max(0,Math.min(1,v));return v*v*(3-2*v)}
 function petrify(on){
  if(petrified===on)return
  petrified=on;idol.traverse(o=>{if(o.isMesh){o.userData.own||=o.material;o.material=on?stone:o.userData.own}})
 }
 function blaze(s,w){
  let on=w>=0;for(let b of sparks)b.visible=on||warm>0;if(!on){warm--;return} // the first frames only compile the shaders
  let put=(b,i,x,y,z,r,sx=1)=>{stamp.position.set(x,y,z);stamp.rotation.set(0,0,0);stamp.scale.set(r*sx,1,r);stamp.updateMatrix();b.setMatrixAt(i,stamp.matrix)}
  let [a,b]=sparks,i=0,j=0
  for(let t of s.targets.slice(0,3))for(let k=0;k<14;k++){ // three streams into the statue
   let u=Math.max(0,Math.min(1,w/.42-k*.035)),e=u*u,r=w<.62?70-k*4:0
   put(a,i++,t.x*(1-e)+Math.sin(u*6+t.x)*24*(1-u),60+190*Math.sin(u*3.14),t.y*(1-e)+17*e,r)
  }
  let q=Math.max(0,w-.42)
  for(;i<150;i++){ // burst
   let f=i*2.39996,v=(i%9)/9,g=1-Math.exp(-q*(2.2+v*2)),r=(110+330*v)*g
   put(a,i,r*Math.cos(f+q*.8),70+150*Math.sin(g*2.4)*(1-v*.5),20+r*.62*Math.sin(f+q*.8),q>0?Math.max(0,(46-24*v)*(1-q/2.1)):0)
  }
  for(;j<90;j++){ // foxfire climbing off the nine tails
   let t=j%9-4,u=(q*.75+j*.137)%1,l=smooth(q/.4)*(1-smooth((w-2.1)/.6))
   put(b,j,t*46*(1+.35*u)+9*Math.sin(j+q*6),110+u*70,-70-120*u+Math.abs(t)*20,l*62*(1-u))
  }
  for(let c of sparks)c.instanceMatrix.needsUpdate=true
 }
 function instances(material,n){
  let batch=new T.InstancedMesh(new T.SphereGeometry(1,12,8),material,n)
  batch.instanceMatrix.setUsage(T.DynamicDrawUsage)
  batch.frustumCulled=false;batch.count=0;root.add(batch)
  return batch
 }
 function make(s){
  let l=s.level
  if(root){
   petrified=false;scene.remove(root);root.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose()});scene.background.dispose();surface.map.dispose()
  }
  trim.color.set(names[l][7]);tag=l;hit=[];trails=[];root=group(scene)
  scene.background=tex(forest(l));surface.map=tex(disk(l,names[l][6]))
  wind=board(root,l,surface,shrine,shadowMat,panel)
  animate=[]
  let mount=group(root,0,l===9?-5:22,0)
  if(l!==9){
   let foot=group(mount)
   for(let j=0;j<4;j++){
    let disk=group(foot)
    disk.scale.z=.59
    cyl(disk,j%2?palettes[l][1]:palettes[l][2],0,0,-8+j*10,96-j*8,11)
   }
   fuse(foot)
  }
  idol=group(root)
  // Offset the raised mask toward the player to center its projected face
  // over the corresponding collision disc in the tilted camera.
  let mask=group(idol)
  beast=carve(l,mask,factory,m)
  let crown=group(idol,0,4,-16)
  cyl(crown,palettes[l][0],0,0,-9,101,15)
  for(let r of [66,85,102])hoop(crown,gold,0,0,1,r,r===102?5:2)
  for(let d of [-1,1])tube(crown,palettes[l][1],[[d*72,-4,0],[d*40,40,2],[d*56,61,0]],6,10)
  for(let j=0;j<24;j++){
   let a=j*Math.PI/12
   box(crown,j%3?gold:red,94*Math.cos(a),94*Math.sin(a),2,14,5,4,a)
  }
  fuse(crown)
  animate.push(s=>{
   crown.visible=!!s.hunt
   mask.position.z=s.hunt?(l===9?24:l===0?35:52):0
   if(!s.hunt){
    idol.position.set(0,31,l===9?-10:17);idol.scale.setScalar(1);idol.rotation.y=0
   }else{
    let a=s.targets[0],q=a.r/103
    idol.scale.setScalar(q)
    idol.position.set(a.x,22+height(s,a.y),a.y+13)
    idol.rotation.y=.22*Math.sin(s.age/120)
   }
  })
  current=group(root)
  let [base,body,edge]=palettes[l]
  if(l===1){
   current.position.z=362
   cyl(current,ink,0,0,2,132,3)
   for(let k=0;k<3;k++)hoop(current,k===1?ocean:edge,0,0,5,128-k*7,3)
   for(let k=0;k<10;k++){
    let a=2*Math.PI*k/10
    let arm=group(current);arm.rotation.y=a
    tube(arm,k%2?jade:body,[[17,0,6],[61,6,10],[93,37,6],[81,77,4]],t=>2+12*Math.sin(t*3.14),14)
    tube(arm,edge,[[17,0,9],[61,6,22],[93,37,16],[81,77,6]],2,14)
   }
   cyl(current,gold,0,0,11,38,14);oval(current,body,0,0,19,34,34,22)
   hoop(current,edge,0,0,34,23,3);oval(current,ink,0,0,35,21,21,10)
   fuse(current)
  }
  if(l===2){
   for(let d of [-1,1]){
    box(current,black,d*64,534,24,65,21,24,-d*.54)
    oval(current,bronze,d*58,542,43,22,22,22)
    hoop(current,gold,d*58,542,47,21,3)
   }
   fuse(current)
  }
  if(l===3){
   for(let d of [-1,1]){
    let rotor=wheel(root,d*205,498,33,35,gold)
    animate.push(s=>rotor.rotation.y=d*s.clock*.009*s.balls.length)
   }
  }
  if(l===4){
   for(let j=0;j<6;j++)crag(current,0,210+33*j,18,19,j%2?42:26)
   fuse(current)
  }
  if(l===5){
   for(let d of [-1,1]){
    panel(current,flow,d*177,438,4,140,386)
    for(let j=0;j<13;j++){
     let x=d*177+(j-6)*10
     tube(current,j%3?ocean:ice,[[x,251,5],[x-3,364,7],[x+3,468,6],[x-3,624,5]],j%3?1.5:.8,21)
    }
    // Cascading steps over a suspended aqueduct.
    for(let j=0;j<7;j++){
     box(current,j%2?body:ocean,d*175,68+j*13,75-j*11,136,21,16)
     tube(current,ice,[[d*113,76+j*13,82-j*11],[d*168,80+j*13,83-j*11],[d*239,78+j*13,81-j*11]],4,8)
    }
    for(let x of [105,245])box(current,rock,d*x,106,40,12,101,80)
   }
   fuse(current)
   animate.push(s=>rapids.offset.y=(s.tideAngle||0)/386)
  }
  if(l===6){
   let rain=group(root)
   for(let j=0;j<42;j++){
    let x=(j*133)%476-237,y=j*211%574
    tube(rain,ice,[[x,y,45],[x-3,y+13,29]],1.4,2)
   }
   fuse(rain)
   animate.push(s=>{rain.visible=s.magic>0;rain.position.z=58+s.t*1.3%144})
  }
  if(l===7){
   let glass=glacier;glass.transparent=true;glass.opacity=.28;glass.depthWrite=false
   panel(current,glass,0,355,66,569,575)
   for(let d of [-1,1]){
    for(let y of [124,274,424,574]){
     cyl(current,body,d*277,y,33,14,66)
     for(let h of [12,62])cyl(current,edge,d*277,y,h,17,9)
    }
    box(current,ice,d*279,355,66,13,575,12)
    tube(current,edge,[[d*279,622,67],[d*243,664,40],[d*174,735,4]],7)
    for(let k=0;k<5;k++)tube(current,k%2?ice:ocean,[[d*275,630+k*8,65-k*5],[d*242,647+k*8,58-k*5],[d*202,667+k*8,37-k*5]],3,10)
   }
   for(let layer of [0,1]){
    let rails=group(root)
    for(let [x,y,X,Y,r] of strata[layer]){
     let z=layer?0:66
     for(let [mat,h,w] of [[body,12,10],[edge,22,4]])tube(rails,mat,[[x,y,z+h],[X,Y,z+h]],w,4)
     for(let [a,b] of [[x,y],[X,Y]]){
      cyl(rails,base,a,b,z+15,13,30);hoop(rails,edge,a,b,z+30,10,2);oval(rails,jade,a,b,z+30,8)
     }
    }
    fuse(rails)
    animate.push(s=>rails.visible=s.cycle===layer)
   }
   fuse(current)
   animate.push(s=>{
    glass.opacity=.04+.26*(1-(s.depth||0))
    current.position.y=-60*(s.depth||0)
   })
  }
  device=group(root)
  if(l===8){
   tube(device,bronze,[[0,-53,0],[0,53,0]],7)
   for(let d of [-1,1]){
    sheet(device,steel,[[0,-35],[d*31,-39],[d*45,-59],[d*52,-26],[d*46,14],[d*26,-7],[0,-10]],-6,11)
    tube(device,ivory,[[d*45,-59,6],[d*52,-26,6],[d*46,14,6]],3)
    rivetAxe(d)
   }
   function rivetAxe(d){cyl(device,gold,d*13,-22,9,6,5)}
   for(let j=0;j<6;j++)box(device,j%2?gold:ink,0,15+j*7,2,17,4,16)
   panel(device,fire,0,0,-7,175,175);fuse(device)
  }
  if(l===9){
   for(let d of [-1,1]){
    let hub=wheel(root,d*347,500,5,64,d===1?ivory:gold)
    animate.push(s=>hub.rotation.y=d*(s.reverse?-1:1)*s.t*.004)
    oval(device,d===1?ivory:gold,d*65,0,5,14,26,5,d*.6)
   }
  }
  mirror=group(root)
  if(l===7)for(let d of [-1,1]){
   let ledge=group(mirror,d*103,246,67)
   for(let j=0;j<3;j++)crag(ledge,(j-1)*24,0,0,19,j===1?45:23,true)
   ledge.scale.y=.55
  }
  plunger=group(root,0,0,0);oval(plunger,silver,0,0,0,14);hoop(plunger,gold,0,0,-5,16,2)
  bats=[]
  for(let i=0;i<(l===9?4:2);i++){
   let o=group(root),b=bat(i,0,0,l)
   o.position.set(b[0],0,b[1])
   bats.push(paddle(o,l,i%2?-1:1,i))
  }
  function bumper(){
   let o=group(root),rig=group(o),top=group(o)
   panel(rig,shadowMat,2,11,1,159,161)
   const sides=[-1,1],lug=(n,cb)=>{for(let j=0;j<n;j++){let h=group(rig);h.rotation.y=j*2*Math.PI/n;cb(h,j)}}
   cyl(rig,base,0,0,8,44,14)
   cyl(rig,edge,0,0,15,43,4)
   cyl(rig,body,0,0,23,39,15,.91)
   if(!l){
    lug(9,(h,j)=>{
     oval(h,j%2?ivory:gold,0,29,33,8,19,6,.32)
     oval(h,red,0,36,39,2,7,2,.32)
    })
    hoop(rig,gold,0,0,38,24,3)
    // A flame, shown once a newcomer's lantern is lit.
    tube(top,ember,[[0,2,46],[5,-6,70],[-3,-18,96],[4,-30,118]],k=>17*Math.sin(Math.PI*Math.min(1,k*.8+.2))+.5,14)
    for(let d of sides)tube(rig,ivory,[[d*19,2,37],[d*23,-14,48],[d*7,-27,57]],t=>9*(1-t)+.8)
   }
   if(l===1){
    mesh(rig,new T.CylinderGeometry(23,44,22,6),jade,0,0,29)
    lug(6,h=>{
     mesh(h,new T.CylinderGeometry(12,17,10,6),base,0,25,38).rotation.x=.48
     mesh(h,new T.CylinderGeometry(10,11,4,6),body,0,27,43).rotation.x=.48
    })
   }
   if(l===2){
    cyl(rig,bronze,0,0,47,41,46,.64)
    for(let [y,r] of [[30,41],[40,37],[62,30],[71,28]])hoop(rig,gold,0,0,y,r,2)
    lug(10,h=>{for(let z of [46,54])oval(h,gold,0,50-z*.32,z,3)})
    for(let d of sides)oval(rig,edge,d*23,0,72,7,11,9)
   }
   if(l===3||l===9){
    lug(l===9?8:13,(h,j)=>{
     let a=group(h)
     if(l===9) a=group(top),a.rotation.y=h.rotation.y
     tube(a,j%2?gold:ember,[[0,22,29],[6,34,34],[0,48,36]],t=>7-6*t,7)
    })
    hoop(rig,edge,0,0,35,24,4)
    if(l===9)oval(rig,ivory,0,0,29,36,36,9)
   }
   if(l===4){
    for(let j=-1;j<=1;j++)crag(top,23*j,4*j,26,23,j===0?87:53)
    for(let d of sides){
     box(rig,red,d*28,0,45,8,8,51)
     box(rig,gold,d*28,0,69,14,14,6)
    }
    box(rig,black,0,-6,72,73,16,7)
    tube(rig,body,[[-43,-9,85],[0,-9,77],[43,-9,85]],7)
    tube(rig,edge,[[-43,-9,91],[0,-9,83],[43,-9,91]],2)
   }
   if(l===5){
    for(let d of sides)for(let j=0;j<5;j++){
     let a=(j-2)*.55
     oval(rig,j%2?ice:ivory,28*Math.sin(a),d*29*Math.cos(a),33+3*j,8,19,7,-d*a)
    }
   }
   if(l===6){
    lug(8,(h,j)=>{
     cyl(h,j%2?bronze:black,0,32,31,10,29,.52)
     box(h,black,0,29,44,14,9,7)
    })
    for(let d of [-1,0,1])tube(top,ember,[[d*12,5,38],[d*17,-6,67],[d*24+9,-17,102-Math.abs(d)*21]],k=>13*(1-k)+1)
   }
   if(l===7){
    for(let j=0;j<5;j++){
     let a=j*1.257
     crag(top,24*Math.sin(a),24*Math.cos(a),24,16,38+j*5,true)
    }
    lug(6,h=>oval(h,ice,8,26,31,8,17,7,.8))
   }
   if(l===8){
    oval(rig,steel,0,0,30,43,43,14)
    hoop(rig,edge,0,0,37,34,3)
    lug(10,h=>oval(h,gold,0,36,40,3))
    for(let d of sides)tube(top,ivory,[[d*17,11,43],[d*31,0,56],[d*40,-29,57]],t=>9-8*t)
   }
   fuse(rig);fuse(top)
   let gem=oval(o,jade,0,0,l===2?75:44,l===5?27:19,l===5?27:19,l===5?25:12)
   let ring=hoop(o,jade,0,0,22,42,3),halo=panel(o,shine,0,0,54,147,147)
   return {o,gem,ring,halo,top}
  }
  targets=Array.from({length:6},bumper)
  orbs=Array.from({length:4},()=>{
   let o=group(root)
   oval(o,silver,0,0,0,14);oval(o,white,-3,-5,11,6,6,4)
   panel(o,moon,0,0,-2,60,60)
   return [o,panel(root,shadowMat,0,0,1,60,60)]
  })
  burns=[instances(ember,78),instances(lit,78)]
 }
 function effects(s){for(let [k,x,y,n] of s.events){
  if(['flare','push','wake','break','brass','jade','bell','pulse','drain'].includes(k)){
   let big=['flare','wake','break','pulse'].includes(k)
   if(big||k==='push')shake=big?5:9
   hit.push({k,x,y,n,t:s.t,big})
  }
 }}
 let proj=new T.Vector3()
 function at(x,y,z=0){
  proj.set(x,z,y).project(cam);return [(proj.x+1)*canvas.width/2,(1-proj.y)*canvas.height/2]
 }
 function draw(s,title,quality,reduce,now,ghost,glaze){
  if(quality>=1/*ps+*/||self.__ps/*ps-*/)quality=crisp.ratio(quality)
  silver.color.set(glaze[3]);silver.emissive.set(glaze[3]).multiplyScalar(.21);if(glaze[2]===240)silver.color.setHSL((now/3000)%1,1,.65)
  if(tag!==s.level){make(s);aspect=innerWidth/innerHeight}
  else if(Math.abs(innerWidth/innerHeight-aspect)>.05&&(innerWidth/innerHeight<1.26||aspect<1.26)){
   scene.background.dispose();scene.background=tex(forest(s.level));aspect=innerWidth/innerHeight
  }
  let w=canvas.width,h=canvas.height,small=w/h<1.26
  if(canvas.clientWidth&&Math.abs(w/h-innerWidth/innerHeight)>.002||w!==Math.round(innerWidth*quality)||h!==Math.round(innerHeight*quality)){
   renderer.setSize(Math.round(innerWidth*quality),Math.round(innerHeight*quality),false);w=canvas.width;h=canvas.height
  }
  cam.aspect=w/h
  let time=now*.001,t=s.t/240,sz=Math.max(1,.81/cam.aspect)
  cam.fov=title&&!small?26:35.4
  if(title&&!small){cam.position.set(578+60*Math.sin(time*.26),1070,1250);cam.lookAt(-245,0,451)}
  else {cam.position.set(0,1560*sz,500+765*sz);cam.lookAt(0,0,small?472:465)}
  let {wake,swoop}=view.cue,push=wake<0?0:smooth(wake/.42)*(1-smooth((wake-2.1)/.65))
  if(!small&&swoop<1&&!title){
   let k=smooth(swoop),a=cam.position.clone()
   cam.position.set(578,1070,1250).lerp(a,k);cam.fov=26+9.4*k;cam.lookAt(-245*(1-k),0,451+14*k)
  }
  if(push){
   let k=push,wide=Math.max(1,1.05/cam.aspect)
   cam.position.lerp(proj.set(0,900*wide,40+560*wide),k);cam.lookAt(0,30*k,(small?472:465)*(1-k)+12*k)
  }
  shake*=.84;if(!reduce){cam.position.x+=shake*Math.sin(t*166);cam.position.z+=shake*Math.cos(t*188)}
  cam.updateProjectionMatrix();cam.updateMatrixWorld()
  const asleep=!!s.first&&!s.stage&&!title||wake>=0&&wake<.42
  petrify(asleep);beast(asleep||reduce?0:time*(wake>=0?1.7:1),s.stage===2||wake>=0);blaze(s,wake)
  scene.environmentIntensity=s.hunt&&!s.magic?.34:.63
  bats.forEach((o,i)=>{o.rotation.y=(i%2?1:-1)*(i>1?-1:1)*s.flip[i];o.scale.x=(layouts[s.level].pivot-29-(s.short||0))/119})
  let upper=s.level===7?(1-(s.depth||0))*66:0
  if(s.level===1)current.rotation.y=-s.clock*.009
  wind(s);for(let f of animate)f(s)
  if(asleep)idol.scale.setScalar(.84)
  else if(wake>=0){
   let q=wake-.42,k=smooth((wake-2.1)/.65),up=1-Math.exp(-7*q)*Math.cos(10*q)
   idol.scale.setScalar((.84+.46*up)*(1-k)+k);idol.position.y+=70*up*(1-k)
   idol.scale.x*=1+.16*Math.exp(-3*q)*Math.sin(14*q)
  }
  if(s.level===7){mirror.visible=!s.hunt&&s.cycle===1;mirror.position.z=s.stage===2?92*Math.sin(t*1.7):0}
  if(s.level===8){device.visible=!s.hunt&&!s.magic;device.position.set(0,107,125+703*(s.axe||0));device.rotation.y=t*7}
  if(s.level===9)device.position.z=s.reverse?169:827

  targets.forEach(({o,gem,ring,halo,top},i)=>{
   let a=s.targets[i];o.visible=!!a&&a.kind!=='beast'
   if(!o.visible)return
   top.visible=['peak','flame','sun','ice','shield'].includes(a.kind)
   let active=a.lit,M=active?lit:a.kind==='core'||!s.level&&a.kind==='flame'?ember:s.level===2?gold:s.level===8?red:s.level===9?ivory:jade
   gem.material=M;ring.material=M;const alight=!s.level&&a.kind==='flame';halo.visible=active||alight;halo.material=alight?fire:shine
   halo.scale.setScalar(.92+Math.sin(time*7)*.17)
   o.position.set(a.x,upper,a.y);o.scale.setScalar(a.r/44)
   if(a.kind==='peak')o.scale.y=.38+.42*Math.min(1,(204-s.cooldown)/70)
   if(a.kind==='flame')o.scale.y=1+.2*Math.sin(time*10)
   o.rotation.y=[1,3,5,7].includes(s.level)?t*(active?.83:.17):0
   if(s.level===2)o.rotation.z=.13*Math.sin(Math.max(0,s.cooldown-16)*.17)
   if(s.level===8&&a.kind==='shield')top.rotation.y=s.magic?Math.PI/2:0
   let knock=hit.find(e=>Math.abs(a.x-e.x)<35&&Math.abs(a.y-e.y)<35)
   if(knock)o.scale.y*=1+.33*Math.sin(Math.min(Math.PI,(s.t-knock.t)*.1))
  })
  plunger.visible=!s.balls.length;plunger.position.set(layouts[s.level].width(784+s.charge*61)+26,38,784+s.charge*61)
  orbs.forEach(([o,shade],i)=>{
   let b=s.balls[i];o.visible=shade.visible=!!b
   if(!b)return
   let x=b.x,y=b.y
   if(b.rail){[x,y]=chute(s.level,b.rail/94)}
   o.position.set(x,b.rail?48:18+height(s,y),y);shade.position.set(x+4,1+height(s,y),y+5)
  })
  hit=hit.filter(e=>s.t-e.t<130&&s.t>=e.t)
  let cnt=0;for(let batch of burns)batch.count=0
  for(let e of hit.slice(-6)){
   let a=(s.t-e.t)/120
   if(a>=1)continue
   for(let i=0;i<(e.big?24:6)&&cnt<78;i++,cnt++){
    let b=stamp,batch=burns[i%3?0:1],f=i*2.4,r=(e.big?140:58)*a*(.55+(i%7)*.1)
    b.position.set(e.x+r*Math.cos(f),32+Math.sin(a*Math.PI)*54,e.y+r*Math.sin(f))
    b.scale.set(2,3,6).multiplyScalar(1-a);b.rotation.y=-f+1.57
    b.updateMatrix();batch.setMatrixAt(batch.count++,b.matrix)
   }
  }
  for(let batch of burns)batch.instanceMatrix.needsUpdate=true
  renderer.render(scene,cam)
  return {at,hit}
 }
 view={draw,effects,renderer,cue}
 return view
}
