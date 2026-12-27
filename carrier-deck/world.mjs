import {taxi,strip} from './traffic.mjs'
import {services} from './ground.mjs'
import {weather} from './weather.mjs'
import {roll} from './duty.mjs'
import {T,gpu} from './three.mjs'
import {jet,courier,crew,tug,vec,canvas,rng} from './models.mjs'
import {sea} from './sea.mjs'
import {carrier} from './ship.mjs'
import {by,base} from './sim.mjs'
import {approach,shot} from './first.mjs'
// Two banks of tensioned wires. The hook carries the centre of one
// wire forwards, then releases it for a damped return to the winch.
function arrestor(scene){
 const up=vec(0,1,0),v=vec(),a=vec(),b=vec()
 const geo=new T.CylinderGeometry(.086,.086,1,7)
 const mat=new T.MeshStandardMaterial({color:0x27363d,metalness:.55,roughness:.42})
 const mesh=new T.InstancedMesh(geo,mat,8),joint=new T.Object3D()
 scene.add(mesh);mesh.frustumCulled=false
 return (s,sub)=>{
  const p=s.planes.find(q=>q.job?.kind==='land')
  const bank=p?.bank??0
  let pull=0,x=-110,z=0
  if(p){
   const f=Math.max(0,p.job.left-sub)/p.job.dur
   x=-9-219*f**1.88-6;z=strip(x)
   pull=Math.min(1,Math.max(0,(p.job.left-sub)*4))
  }
  let count=0
  for(let i=0;i<4;i++){
   let X=-68+i*7,Z=.7-.78*i,engaged=p&&x>X&&i===bank*2+1
   const stocked=s.wires==null||i>=2*(2-s.wires)
   let tension=stocked?1:0
   if(s.windUntil>s.t&&!stocked)tension=Math.max(0,1-(s.windUntil-s.t)/(s.aux?4:9))
   if(p&&i===bank*2+1)tension=1
   if(!tension)continue
   b.set(engaged?X+(x-X)*pull:X,.14,engaged?Z+(z-Z)*pull:Z)
   for(const side of [-1,1]){
    a.set(X+side,.14,Z+side*9)
    v.subVectors(b,a);joint.position.copy(a).addScaledVector(v,.5*tension)
    joint.scale.set(1,v.length()*tension,1);joint.quaternion.setFromUnitVectors(up,v.normalize())
    joint.updateMatrix();mesh.setMatrixAt(count++,joint.matrix)
   }
  }
  mesh.count=count;mesh.instanceMatrix.needsUpdate=true
 }
}
export async function makeWorld(el){
 let opt={canvas:el,antialias:true,powerPreference:'high-performance'}
 let renderer=gpu?new T.WebGPURenderer(opt):new T.WebGLRenderer(opt)
 if(gpu)await renderer.init()
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 let scene=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.3,2900),projector=vec()
 scene.fog=new T.FogExp2(0xcad9dc,.00168)
 let sun=new T.DirectionalLight(0xffe6c6,3.2),sky=new T.HemisphereLight(0xd1e9ff,0xd5c5af,1.16)
 sun.castShadow=true;sun.shadow.mapSize.set(2048,2048)
 Object.assign(sun.shadow.camera,{left:-125,right:125,bottom:-108,top:108,near:1,far:480})
 sun.shadow.bias=-.00028;sun.shadow.normalBias=.043;sun.shadow.radius=2
 scene.add(sun,sky,sun.target)
 let arrest=arrestor(scene),climate=weather(scene),ocean=sea(scene),ship=carrier(base)
 scene.add(ship.group)
 let shapes=[0,1,2].map(jet),truck=tug(),men=[0xd6452c,0x4e96c5,0xffca29,0xeae3d3,0x5a9360].map((e,i)=>crew(e,i%2))
 const add=(src,x=0,y=0,z=0,ry=0)=>{
  let obj=src.clone();obj.position.set(x,y,z);obj.rotation.y=ry;scene.add(obj);return obj
 }
 let ground=services(scene,add,men)
 let folks=[]
 for(let [x,z,a] of [[-33,31,1.6],[-66,31,.9],[37,23,1.6],[24,13,-1.2],[37,-24,-1.6],[-34,-26,0],[-73,-31,1.4],[49,21,1.3],[60,-21,-1.6]]){
  for(let i=0;i<3;i++)folks.push(add(men[(folks.length+i)%5],x+i*1.26,0,z+.63*Math.sin(i*4),a+.33*(i-1)))
 }
 let pad=new T.Mesh(new T.BoxGeometry(21.6,.24,15.8),new T.MeshStandardMaterial({color:0x647176,map:ship.deck.material.map.clone()}))
 pad.material.map.repeat.set(21.6/224,15.8/84);pad.material.map.offset.set((112-73-10.8)/224,.5-(23+7.9)/84)
 pad.receiveShadow=true;scene.add(pad)
 let blob=canvas(128,128,c=>{let g=c.createRadialGradient(64,64,2,64,64,64);g.addColorStop(0,'#000e');g.addColorStop(.46,'#0009');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,128,128)})
 let shadow=new T.Mesh(new T.PlaneGeometry(20,13).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,map:blob,opacity:.65,depthWrite:false}))
 const reserve=[]
 for(let [i,x,z,a] of [[0,-95,18,1.12],[1,-81,-20,-1.25],[0,-98,-13,-.78],[0,7,26,1.48],[1,-21,-26,-1.95],[1,28,-24,-.45],[0,-36,-26,-1.73],[0,-56,23,1.37]]){
  const jet=add(shapes[i],x,.035,z,a),patch=add(shadow,x,.081,z,a)
  if(x===7||x===-56||x===-36||x===-21||x===28)reserve.push(jet,patch)
 }
 for(let [x,z,a] of [[-25,29,2.9],[34,30,3.5],[-66,-28,1.5],[39,-23,.2],[-87,26,.2],[-55,30,2.88]])add(truck,x,.064,z,a)
 add(truck,-37,.05,-28)
 let rng0=rng(33)
 let fog=canvas(128,128,c=>{
  for(let i=0;i<380;i++){
   const ra=36*Math.sqrt(rng0()),an=rng0()*6.284;let x=64+ra*Math.cos(an),y=64+ra*Math.sin(an),a=c.createRadialGradient(x,y,0,x,y,28)
   a.addColorStop(0,'#ffffff16');a.addColorStop(1,'#ffffff00');c.fillStyle=a;c.fillRect(0,0,128,128)
  }
 })
 let smoke=Array.from({length:46},()=>{let m=new T.Sprite(new T.SpriteMaterial({map:fog,transparent:true,depthWrite:false}));scene.add(m);return m})
 let lights=Array.from({length:3},()=>{let l=new T.PointLight(0xff973e,0,38,2);scene.add(l);return l})
 let relief=courier(),reliefShade=add(shadow);scene.add(relief.model)
 let pool=[]
 function slot(index){
  if(pool[index])return pool[index]
  let set={jets:shapes.map(a=>{let j=add(a);j.add(ground.pack.clone());return j}),tug:add(truck),shade:add(shadow)}
  for(const obj of [...set.jets,set.tug,set.shade])obj.visible=false
  pool.push(set);return set
 }
 const sunDir=vec(),look=vec(),eye=vec(),to=vec(),from=vec(),craneFrom=vec(43.5,4.4,32),craneTo=vec(150,14,8)
 let lastView='',time=0,shadowTime=-1,shadowState=null
 function draw(g,delta=.016,substep=0){
  let {s,cam:mode,cfg}=g,l=s.l,t=s.t,low=cfg.low,night=[6,7,9,11].includes(l),menu=g.menu==='title'||g.menu==='intro'
  for(let parked of reserve)parked.visible=menu||!!s.pro
  if(!menu)t+=substep
  if(menu)time+=delta;else time=t
  // Refresh the shadow atlas on simulation ticks. The colour pass runs at display rate.
  if(!gpu){
   sun.shadow.autoUpdate=false
   if(shadowState!==s||s.t!==shadowTime||menu||viewChanged()){
    sun.shadow.needsUpdate=true;shadowState=s;shadowTime=s.t
   }
  }
  function viewChanged(){return lastView!==(menu?'menu':mode)+'/'+g.sel}
  const sunset=l===0&&s.w===1&&!menu,squall=l===0&&s.w===2&&!menu
  const twilight=Math.min(1,t/220)
  let angle=sunset?-1.38+twilight*.24:squall?2.85:l===0?-.52:l*1.47
  sunDir.set(Math.cos(angle),sunset?.48-twilight*.26:squall?.37:night?.41:l%3?.59:.83,Math.sin(angle)).normalize()
  sun.position.copy(sunDir).multiplyScalar(235)
  sun.color.set(night?0x9eb8ff:l%3===1?0xffb273:0xffe5c5);sun.intensity=night?1.53:3.17
  sky.intensity=night?.76:1.24
  scene.environmentIntensity=night?.19:.51
  scene.fog.color.set(night?0x1b3049:l%3===1?0xebc8a6:0xbdced9)
  scene.fog.density=l===2?(mode===1?.005:.0021):.00135
  ship.deck.material.roughness=night?.46:.71
  climate(s,night,low)
  if(l===7&&!cfg.still&&t%19<.19){sky.intensity=2.75;sun.intensity=2}
  if(sunset){
   sun.color.set(0xffb362);sun.intensity=3.7
   sky.color.set(0x9bbbea);sky.intensity=1.13
   scene.fog.color.set(0xeab68e);ship.deck.material.roughness=.53
  }else if(squall){
   sky.color.set(0x96bcd4);sky.intensity=1.07
   sun.color.set(0xc9e5ff);sun.intensity=1.73
   scene.fog.color.set(0x64819c);scene.fog.density=.00265
   ship.deck.material.roughness=.32
  }else sky.color.set(0xd1e9ff)
  ocean(time,l,sunDir,night?.138:squall?.29:sunset?.77:1,sunset,squall)
  scene.environmentIntensity=night?.33:squall?.29:.48
  arrest(s,substep)
  let sc=low/*ps+*/&&!self.__ps/*ps-*/?.73:crisp.ratio(1/*ps+*/,...(self.__ps?[0,0,0.73]:[])/*ps-*/),w=Math.floor(el.clientWidth*sc),h=Math.floor(el.clientHeight*sc)
  if(el.width!==w||el.height!==h)renderer.setSize(w,h,false)
  cam.aspect=w/h
  g.airPos={};let sel=by(s,g.sel),focus=[-81,-20],focusY=0,dir=1,sm=0,lift=0
  for(let slot of pool){for(let m of slot.jets)m.visible=false;slot.shade.visible=slot.tug.visible=false}
  function puff(x,y,z,size,opacity,col=0xffffff){
   let m=smoke[sm++];if(!m)return
   m.visible=true;m.position.set(x,y,z);m.scale.setScalar(size);m.material.color.set(col);m.material.opacity=opacity
  }
  for(let [i,p] of s.planes.entries()){
   if(menu||p.loc==='bay'&&!p.job)continue
   let o=slot(i),m=o.jets[p.type],j=p.job,a=j?1-Math.max(0,j.left-substep)/j.dur:0
   let [x,z]=s.layout[p.loc]||s.layout.E,y=.035,ry=0,pitch=0,bank=0,sh=true
   if(p.loc==='air'){
    sh=false
    if(p.tt!=null){[x,y,z,pitch]=approach(p);ry=.112}
    else if(j){
     let d=(1-a)**1.88
     x=-9-219*d;z=strip(x);y=.06+Math.max(0,d-.31)*23;ry=.112;pitch=Math.min(.16,d*.3)
     if(d<.31){sh=true;for(let j=0;j<5;j++)puff(x-2-j,y+1,z,3+j*.5,(1-a)*.42)}
    }else{
     let b=t*.154+p.i*2.63
     x=Math.sin(b)*184;z=Math.cos(b)*114;y=37+i*6;ry=Math.atan2(114*Math.sin(b),184*Math.cos(b));bank=-.31
    }
   }else if(j?.kind==='taxi'){
    ;[x,z,ry]=taxi(s.layout,p.loc,j.to,a)
    o.tug.visible=true;o.tug.position.set(x+Math.cos(ry)*10.8,.09,z-Math.sin(ry)*10.8);o.tug.rotation.y=ry
   }else if(j?.kind==='raise'||j?.kind==='lower'){
    lift=-5.8*(j.kind==='raise'?1-a:a);y=lift+.06
   }else if(j?.kind==='launch'){
    x+=a*a*159;y+=Math.max(0,x-99)**1.37*.074;pitch=Math.min(.26,Math.max(0,x-82)*.018);sh=x<111
    for(let b=0;b<26;b++){
     let r=b/25,age=r*a
     puff(Math.min(110,x)-r*(Math.min(110,x)-s.layout[p.loc][0])+.6*Math.sin(t*2+b),.47+age*5+(b%7)*.16,z+Math.sin(b*1.2)*1.63,3+age*10+(b%5),.38*(1-a)+.095)
    }
   }
   if(p.hurt)for(let b=0;b<11;b++){
    let q=(t*.63+b*.09)%1;puff(x-7-q*9,y+2+q*7,z+Math.sin(b),5+q*6,1-q,0x382d24)
   }
   m.children.at(-1).visible=p.a&&!p.home&&p.loc!=='air'
   m.scale.z=p.wide?1.38:p.type===2?1.05:1
   m.visible=true;m.position.set(x,y,z);m.rotation.set(bank,ry,pitch,'YXZ')
   o.shade.visible=sh;o.shade.position.set(x,y+.093,z);o.shade.rotation.y=ry
   g.airPos[p.i]=[x,z,y+1];if(p===sel){focus=[x,z];focusY=y;dir=ry}
  }
  const pass=Math.max(s.clearAt||0,s.wave||0)-t
  relief.model.visible=pass>0&&!menu
  reliefShade.visible=false
  if(relief.model.visible){
   const u=8-pass,x=-183+u*45,z=strip(x)
   const y=(s.wave>t?19:.05)+Math.max(0,-74-x,x-31)**1.5*.017
   relief.model.position.set(x,y,z)
   relief.model.rotation.set(0,.112,Math.min(.18,.04+Math.max(0,x-30)*.004))
   for(let a of relief.pivots)a.rotation.x=t*52
   reliefShade.visible=x>-105&&x<92&&y<7;reliefShade.position.set(x,.1,z)
   if(y<.1)for(let i=0;i<6;i++)puff(x-i*2,1,z+.32*i,4+i,.17-i*.02)
  }
  ground.run(s,time,g.airPos)
  pad.position.set(-73,lift-.105,23)
  for(let i=0;i<9;i++){
   let d=(time*.59+i*.12)%1
   puff(49+i*2.1-4*d,.39+d*1.7,-14+.41*Math.sin(i),2+d*5,(1-d)*.2)
  }
  for(let i=sm;i<smoke.length;i++)smoke[i].visible=false
  for(let i=0;i<3;i++){
   let k=['C','F','E'][i],[x,z]=s.layout[k]
   lights[i].position.set(x,5,z);lights[i].intensity=night?380:squall?265:sunset?120:0
  }
  folks.forEach((f,i)=>{f.rotation.z=.07*Math.sin(time*3+i)})
  let close=mode===1||menu,view=(menu?'menu':mode)+'/'+g.sel
  let fov=close?37:27
  let [x,z]=focus
  if(menu){
   x=-55;z=23
   from.set(x+20+Math.cos(time*.14)*2,5.9,z+21);to.set(x-3,1.71,z+4)
   fov=36
  }else if(close){
   if(sel?.loc==='bay'&&!sel.job){x=-81;z=-20}
   let angle=g.angle||0
   from.set(x+Math.cos(angle+.91)*27,Math.max(1,focusY)+5.1,z+Math.sin(angle+.91)*27)
   to.set(x+1,Math.max(0,focusY)+1,z)
   if(!sel||sel.loc==='bay'&&!sel.job){
    from.set(-83+Math.sin(angle)*29,8,-20+Math.cos(angle)*29);to.set(-81,1.5,-20)
   }
   if(sel?.job?.kind==='launch'){
    from.set(x+Math.cos(angle+1.25)*26,Math.max(0,focusY)+4.7,z+Math.sin(angle+1.25)*24)
    to.set(x+3,Math.max(0,focusY)+1.3,z)
   }
   if(sel?.loc==='air'&&!sel.job){from.set(x+Math.cos(angle)*37,focusY+12,z+Math.sin(angle)*37);to.set(x,focusY,z)}
   if(sel?.loc==='air'&&sel.job){from.set(x+Math.cos(angle)*34,focusY+6.4,z+Math.sin(angle)*34);to.set(x,focusY+2,z)}

  }else{
   let d=Math.max(257/cam.aspect,136)/2/Math.tan(fov*Math.PI/360)
   from.set(0,d*.848,d*.53+8);to.set(0,0,8)
  }
  const film=s.pro&&!menu&&shot(s,g.airPos)
  if(film){from.set(...film.from);to.set(...film.to);fov=film.fov;view=film.id}
  else if(s.pro?.step==='over'&&!menu&&!cfg.still){
   // crane up from the catapult to the plan view
   const k=Math.min(1,(t-s.pro.at)/1.9),u=k*k*(3-2*k)
   from.lerpVectors(craneFrom,from,u);to.lerpVectors(craneTo,to,u);fov=42+(fov-42)*u
  }
  if(!cfg.still&&(close||film)&&!menu&&view===lastView&&cam.position.distanceTo(from)<48){let u=1-Math.exp(-delta*(sel?.job?.kind==="launch"||sel?.loc==="air"?32:10));eye.lerp(from,u);look.lerp(to,u)}
  else{eye.copy(from);look.copy(to)}
  lastView=view;cam.position.copy(eye);cam.lookAt(look);if((l===7||l===11&&s.stage)&&!cfg.still)cam.rotateZ(roll(s)*.005);cam.fov=fov;cam.updateProjectionMatrix()
  renderer.render(scene,cam)
 }
 return {draw,renderer,scene,project:([x,z,y=1],w,h)=>{let b=projector.set(x,y,z).project(cam);return [(b.x+1)*w/2,(1-b.y)*h/2]}}
}
