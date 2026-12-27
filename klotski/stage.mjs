import * as T from 'three'
import {V,init,group,mats,tex} from './sculpt.mjs'
import {board,surroundings} from './table.mjs'
import {pieces} from './masks.mjs'
import {w,h,start} from './rules.mjs'
export const pos=(i,k)=>V(k%4-2+w[i]/2,2.5-Math.floor(k/4)-h[i]/2,0)
const {sin,cos,PI,min,max}=Math
const clamp=x=>min(max(x,0),1),smooth=x=>clamp(x)**2*(3-2*clamp(x))
export async function stage(){
 const canvas=document.querySelector('canvas'),low=innerWidth<820||matchMedia('(pointer:coarse)').matches
 let renderer,webgpu=false,post
 let opt={canvas,antialias:true,alpha:false,powerPreference:low?'low-power':'high-performance'}
 if(!location.search.includes('gl=1')&&navigator.gpu){
  try{
   let {WebGPURenderer}=await /*again*/__again(()=>import('./vendor/three.webgpu.js')/*again*/)
   renderer=new WebGPURenderer(opt);await renderer.init();webgpu=renderer.backend.isWebGPUBackend
  }catch(e){console.warn(e);renderer=null}
 }
 if(!renderer){let {WebGLRenderer}=await /*again*/__again(()=>import('./vendor/three.module.js')/*again*/);renderer=new WebGLRenderer(opt)}
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.17
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(28,1,1,45)
 if(!low&&renderer.isWebGLRenderer)post=(await /*again*/__again(()=>import("./lens.mjs")/*again*/)).lens(renderer,camera,scene)
 camera.up.set(0,1,0)
 scene.background=new T.Color(0x211910)
 let hdr=new Float32Array(256*128*4)
 for(let i=0;i<256*128;i++){
  let x=i%256,y=~~(i/256),v=.14+(x>19&&x<45&&y>45&&y<115?3:0)+(x>139&&x<184&&y>52&&y<95?2:0)+(x>205&&x<239&&y>90&&y<120?5:0)
  hdr.set([v*1.05,v,v*.89,1],i*4)
 }
 let env=new T.DataTexture(hdr,256,128,T.RGBAFormat,T.FloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 scene.environment=env;scene.environmentIntensity=.49
 let sun=new T.DirectionalLight(0xffdda8,3.5),rim=new T.DirectionalLight(0xc5e5ff,1.3)
 sun.position.set(-4,3,7);rim.position.set(4,5,3)
 scene.add(sun,rim);sun.castShadow=true
 sun.shadow.mapSize.setScalar(low?1024:2048);sun.shadow.normalBias=.006;sun.shadow.bias=-.00026;sun.shadow.radius=3
 Object.assign(sun.shadow.camera,{left:-4,right:4,bottom:-4,top:4,near:.5,far:18});sun.shadow.camera.updateProjectionMatrix()
 init()
 let room=group(scene),doors=board(room),all=pieces(scene)
 let sets=[],dust=new T.BufferGeometry(),dots=[]
 for(let i=0;i<354;i++)dots.push(Math.random()*14-7,Math.random()*11-5.5,Math.random()*5-.25)
 dust.setAttribute('position',new T.Float32BufferAttribute(dots,3))
 let fx=new T.Points(dust,new T.PointsMaterial({color:0xffdb91,size:.013,transparent:true,opacity:.54,depthWrite:false}));scene.add(fx)
 let shadowTime=-10,shadowUntil=0,prevSel=-1,prevMode=''
 let targets=start.map(posFrom),ray=new T.Raycaster(),plane=new T.Plane(V(0,0,1),-.31)
 function posFrom(k,i){return pos(i,k)}
 function baseHidden(root,i,hidden){
  all[i].base.visible=all[i].tag.visible=!hidden
 }
 let quality=0
 let A={quality(v){if(quality!==v){quality=v;resize()}},mode:'home',sel:-1,inspect:0,yaw:0,tilt:0,zoom:1,spin:0,pitch:0,theme:0,env:0,drag:null,hit:null,win:-1,time:0,low,renderer,webgpu,frames:0,cam:[],scene,camera,all,
  layout(p,immediate=false){
   A.win=-1;shadowUntil=A.time+.6
   let next=p.map(posFrom)
   let fly=next.findIndex((v,i)=>i>=6&&targets[i].distanceTo(v)>1.88)
   A.jump=fly>=0&&!immediate?{i:fly,start:A.time,old:targets,next}:null
   targets=next
   all.forEach(({root},i)=>{root.visible=p[i]>=0;if(immediate)root.position.copy(targets[i])})
  },
  room(i){
   A.env=i;shadowUntil=A.time+.35
   if(!sets[i])sets[i]=surroundings(room,i)
   sets.forEach(({g},j)=>g.visible=i===j)
   sun.color.set([0xffd8a5,0xffb57c,0xb5d6ff][i]);rim.color.set([0xc2e4ff,0xffd59d,0x8edbff][i])
   sun.intensity=[3.45,3.14,2.25][i];rim.intensity=[1.3,.93,1.32][i];fx.material.color.set(i===2?0xe3faff:0xffd38a)
   fx.material.size=i===2?.038:.013
  },
  finish(i){
   A.theme=i
   all.forEach(({base},j)=>base.traverse(m=>{
    if(m.userData.kind!=='#')return
    m.material=[mats['#'],mats['~'],mats['@']][i]
    let a=m.geometry.attributes.color
    m.userData.orig??=a.array.slice()
    let col=new T.Color(i===1?(j===0?0xf1b783:j<6?0x7cdec0:0xe0ecce):(j===0?0xed873b:j<6?0xb8a476:0x648b78))
    for(let k=0;k<a.count;k++){
     let f=m.userData.orig[k*3]+.15
     if(i)a.setXYZ(k,col.r*f*2,col.g*f*2,col.b*f*2)
    }
    if(!i)a.array.set(m.userData.orig)
    a.needsUpdate=true
   }))
  },
  screen(x,y,z=.32){let p=V(x,y,z).project(camera);return [(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2]},
  world(x,y){ray.setFromCamera({x:x*2/innerWidth-1,y:1-y*2/innerHeight},camera);return ray.ray.intersectPlane(plane,V())},
  tick(dt,snap=false){
   let t=A.time+=dt,e=snap?1:1-Math.exp(-dt*19),win=A.win<0?0:t-A.win,home=A.mode==='home',show=A.mode==='inspect'
   let ar=camera.aspect,small=ar<1.12,off=small?0:ar<1.45?.1:.131
   let size=max(small?8.53:6.91,5.17/(ar*(small?1:.715)))/A.zoom
   let cam=A.prologue&&small&&!show?[0,innerHeight<700?.08:.62,.22,size*(innerHeight<700?1.09:1),A.yaw,.2+A.tilt]:home?(small?[0,.1,0,max(7.5,5.55/ar),.15,.4]:[-1.59,-.23,.24,6.15,-.32+(A.calm?0:.035*sin(t*.22)),.56]):[-off*ar*size,0,.22,size,A.yaw,.17+A.tilt]
   if(!show&&!home&&A.chapter>0&&A.sidePiece&&!small&&!A.calm){
    cam[4]+=.052*sin(A.chapter*4.74)+[0,.088,-.12,.124,-.071,-.064][A.section]
    cam[5]+=.037*cos(A.chapter*2.3)+[0,.073,.124,.031,.136,.13][A.section]
   }
   if(show)cam=small?[0,.07,2.43,max(3.8,2.39/ar),0,.09]:[-.71,0,2.43,2.94,0,.09]
   // Clear of the last playable frame, follow the landing or the escaping lord.
   // Keep the full view for calm mode and the narrow-screen bottom sheet.
   if(win>0&&!small&&!A.calm&&A.chapter>=0){
    const c=A.chapter,u=smooth((win-(A.special?.18:.53))/(A.special?1.09:1.65))
    const side=(c+A.section)%2?1:-1
    const k=A.landing,tilt=[.47,.46,.62,.39,.52,.32,.43,.33,.47,.45][c]
    let x=0,y=-3.78,z=.41,height=3.43,angle=side*.22
    if(A.special){
     x=k%4-1.5;y=2-(k>>2);z=A.mounted?.59:.32
     height=A.mounted?2.67:3.72
     angle=side*(A.mounted?.33:.21)
    }
    if(A.finale){
     if(A.special){x=.57;y=-.97;z=.65;height=4.97}
     else{x=.36;height=4.24}
     angle=-.14
    }
    const close=[x-off*ar*height,y,z,height,angle,tilt]
    cam=cam.map((v,i)=>v+u*(close[i]-v))
   }else if(win>0&&small&&!A.special&&!A.calm&&A.chapter===0){
    // Portrait: come down to the gate and let the lord fill the width of the screen.
    const u=smooth((win-.45)/1.5),short=innerHeight<700,close=[0,-4.02-.05/ar-(short?.86:0),.5,(short?3.7:3.05)/ar,.13,.5]
    cam=cam.map((v,i)=>v+u*(close[i]-v))
   }else if(win>0&&!A.special&&!A.calm){let a=smooth(win/1.5);cam[1]-=a*(small?3.68:2.62);cam[3]*=1-a*(small?.04:.16);cam[5]+=.15*a}
   if(show)cam[3]/=A.zoom;let coef=snap?1:1-Math.exp(-dt*6)
   if(!A.cam.length)A.cam=cam;else A.cam=A.cam.map((v,j)=>v+(cam[j]-v)*coef)
   let [x,y,z,H,az,el]=A.cam,dist=H/(2*Math.tan(camera.fov*PI/360))
   camera.position.set(x+dist*sin(az),y-dist*sin(el)*cos(az),z+dist*cos(az)*cos(el))
   camera.lookAt(x,y,z);camera.updateMatrixWorld()
   for(let i=0;i<10;i++){
    let {root,pivot,size,seat,head}=all[i],a=targets[i].clone(),pick=A.sel===i
    if(A.sidePiece){
     root.visible=show&&A.inspect===i
     root.userData.inField=true
     baseHidden(root,i,true)
    }else if(root.userData.inField){
     baseHidden(root,i,false);root.userData.inField=false
    }
    if(show&&A.inspect===i){
     a.copy(targets[i])
     root.rotation.set(0,0,0)
    }else{
     root.rotation.x*=1-e;root.rotation.y*=1-e;root.rotation.z*=1-e
     if(pick)a.z+=.095
     if(A.drag?.i===i)a.add(A.drag.v)
     else if(A.lean?.i===i&&!A.calm)a.addScaledVector(A.lean.v,A.lean.k)
     if(!A.calm&&A.hit?.i===i){let u=clamp((t-A.hit.t)*5);a.addScaledVector(A.hit.v,.051*sin(u*TAU2)*(1-u))}
     if(!i&&win>0){a.y-=2.47*smooth((win-.69)/1.4);a.z+=.09*sin(PI*smooth((win-.69)/1.4))-.27*smooth((win-1.77)/.46)}
    }
    let jump=A.jump
    if(jump&&!show&&t-jump.start<.39&&!snap&&jump.old[i].distanceTo(jump.next[i])>.1){
     let u=clamp((t-jump.start)/.39)
     root.position.lerpVectors(jump.old[i],jump.next[i],smooth((u-.19)/.62))
     if(i===jump.i){
      root.position.z=.89*smooth(u/.22)*smooth((1-u)/.22)+.065*sin(PI*u)
      root.rotation.y=.15*sin(u*PI*2)
     }
    }else root.position.lerp(a,e)
    let pulse=sin(t*(1+i*.145)+i*4),breath=sin(t*1.2+i)
    let gesture=max(0,sin(t*(.74+i*.026)+i*2.45))**21
    head.rotation.x=(i===1||i===5||i===7?-.085:.026)*gesture
    head.rotation.z=pulse*(pick?.039:.009)+(i===2?.053*sin(t*15):i%2?.02:-.022)*gesture
    pivot.rotation.y=breath*.021+gesture*(i===0?-.072:i===3?.075:i>=6?.06:.013)
    let lift=show&&A.inspect===i
    let scale=lift?1.08:size
    pivot.scale.setScalar(pivot.scale.x+(scale-pivot.scale.x)*e)
    pivot.position.lerp(lift?V(-a.x,-a.y,2.43):V(0,seat,.332+.34*size),e)
    pivot.rotation.set(lift?A.pitch+.09:0,lift?A.spin+sin(t*.47)*.095:0,0,'YXZ')
    head.rotation.y=.049*pulse+.066*gesture
    head.rotation.x=-.08*gesture
   }
   doors.forEach((g,i)=>{g.position.z=-.34*smooth((win-.48)/.47);g.position.x=(i?1:-1)*(.508+1.02*smooth((win-.1)/.69))})
   const {desk,light,lanternRig}=sets[A.env],c=A.chapter
   desk.visible=!(c>=0)
   // Move the paper shade, the rays cast on the wood and the emitter together.
   const bank=!(c>=0)?0:[0,1,2,1,3,2,3,3,2,0][c]
   lanternRig.visible=bank!==3
   lanternRig.position.set(bank===1?6.91:bank===2?-.32:0,bank===2?-5.73:0,0)
   light.position.x=c>=0?(bank===1? -3.05:-3.83):-2.77
   light.intensity=(A.env===2?12:9)+.28*sin(t*4)+.18*sin(t*7)
   fx.position.y=0
   let p=dust.attributes.position
   for(let i=0;i<p.count;i++){p.setY(i,p.getY(i)-(A.env===2?.53:.052)*dt*(1+i%7*.12));if(p.getY(i)<-5.5)p.setY(i,5.5)}
   p.needsUpdate=true
  },
  draw(){
   // Moving the camera does not move the directional light's shadow frustum.
   // Keep live shadows through every action. Only idle mask motion can share a map.
   if(renderer.isWebGLRenderer){
    if(A.sel!==prevSel||A.mode!==prevMode)shadowUntil=A.time+.55
    prevSel=A.sel;prevMode=A.mode
    let live=A.mode==='inspect'||A.drag||A.time<shadowUntil||
     (A.win>=0&&A.time-A.win<2.75)||(A.hit&&A.time-A.hit.t<.35)
    renderer.shadowMap.autoUpdate=false
    renderer.shadowMap.needsUpdate=!!live||A.time-shadowTime>.088
    if(renderer.shadowMap.needsUpdate)shadowTime=A.time
   }
   post&&quality!==1?post(A):renderer.render(scene,camera);A.frames++
  }
 }
 function resize(){
  camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
  renderer.setPixelRatio(quality===1/*ps+*/&&!self.__ps/*ps-*/?.82:crisp.ratio(quality===2?min(devicePixelRatio,2):min(devicePixelRatio,low?1.55:1.4)));renderer.setSize(innerWidth,innerHeight)
 }
 resize();addEventListener('resize',resize);crisp.on(resize);A.room(0);A.layout(start,true);A.tick(0,true)
 await Promise.all(Object.values(tex).map(t=>t.image?null:new Promise(r=>{let id=setInterval(()=>{if(t.image){clearInterval(id);r()}},25)})))
 return A
}
const TAU2=Math.PI*4
