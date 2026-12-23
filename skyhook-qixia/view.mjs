import * as T from './vendor/three.webgpu.js'
import {group,mesh,map,City,pi,V} from './city.mjs'
import {clamp,mix,target} from './sim.mjs'
import {loadAssets} from './assets.mjs'
import {actor} from './hero.mjs'
import {Qixia} from './qixia.mjs'
import {Air} from './air.mjs'
export async function view(canvas,gl,progress){
 const params=new URLSearchParams(location.search),low=params.has('soft')||params.has('low')||matchMedia('(pointer: coarse)').matches
 await Promise.all([loadAssets(low,progress),document.fonts?.load('40px brush','栖霞坊').catch(()=>0)])
 const mark=n=>globalThis.mark?.(n);mark('素材')
 let renderer=new T.WebGPURenderer({canvas,forceWebGL:gl||!navigator.gpu,antialias:true,alpha:false})
 await renderer.init();mark('显卡')
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFShadowMap
 const scene=new T.Scene(),c=new T.PerspectiveCamera(68,1,.14,980)
 const old=group(scene),city=new City(old),qixia=new Qixia(scene),air=new Air(renderer,scene,c),g=group(scene),draw=actor(scene),shade=actor(g,true)
 qixia.root.add(air.dome);mark('场景');await air.bake();mark('天空')
 draw.hero.traverse(o=>o.layers.enable(1));draw.cord.layers.enable(1)
 let prev,camY=0,camX=0,focus=0,shoulder=0
 const shadow=mesh(scene,new T.PlaneGeometry(1.45,1),0x1a0b12,0,0,0,{unlit:true,map:map('flare'),transparent:true,depthWrite:false,opacity:.95})
 shadow.rotation.x=-pi/2
 const light=new T.DirectionalLight(0xffdeb3,.63);light.position.set(-5,4,3);scene.add(light)
 
 const px=new Uint8Array(4),out={renderer,scene,c,qixia,air,hero:draw,cam:null,async flush(){const b=renderer.backend,gl=b.gl;if(gl){gl.bindFramebuffer(gl.READ_FRAMEBUFFER,null);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px)}else await b.device.queue.onSubmittedWorkDone()},resize(w,h,scale){
   c.aspect=w/h;renderer.setSize(Math.round(w*scale),Math.round(h*scale),false)
 },draw(p,dt,opt={},intro=false,ghost){
   const sel=p.anchor||target(p,opt.dir)
   const n=p.route.nodes[p.idx]
   const slow=opt.calm
   const k=1-Math.exp(-dt*(slow?4:7))
   let desired=p.y*.74+n.h*.26
   camY=prev!==p.route?desired:clamp(mix(camY,desired,k),p.y-1.14,p.y+.52)
   camX=prev!==p.route?p.x:clamp(mix(camX,p.x,k),p.x-2,p.x+2)
   focus=mix(focus,slow?0:clamp((p.v-14)*.24,0,6),k);prev=p.route
   let wide=c.aspect<1
   c.fov=(wide?81:66)+focus
   let bend=clamp((n.x-p.x)*.095+p.u*.037,-1,1)
   shoulder=mix(shoulder,slow||wide||intro?0:.74+clamp(bend,-.9,.9),1-Math.exp(-dt*3))
   c.position.set(camX+(intro?-2.2:shoulder),camY+(intro?2.26:3.21),-p.s+(intro?5.1:wide?8.6:6.64))
   c.lookAt(camX+(intro?-3.7:p.u*.22),camY+(intro?3.3:1.98),-p.s-17)
   if(out.cam)out.cam(c,p) // 测试用的固定机位
   c.updateProjectionMatrix();c.updateMatrixWorld()
   const home=p.route.z===0;old.visible=!home;qixia.root.visible=home
   if(home){qixia.draw(p,c,sel,intro);scene.fog=null;scene.fogNode=qixia.haze;scene.environment=air.env;scene.environmentIntensity=.58}else{city.draw(p,c,sel);scene.fog=old.fog;scene.fogNode=null;scene.environment=null}
   shadow.position.set(p.x,p.y+.03,-p.s);shadow.visible=p.ground
   draw(p,dt,opt.dye,slow,intro)
   g.visible=!!ghost;if(ghost)shade(ghost,dt)
   if(home)air.render(p.t,qixia.top);else renderer.render(scene,c)
   const project=a=>V(a.x,a.y,-a.s).project(c)
   return {sel:sel&&project(sel),a:sel,me:project({...p,y:p.y+1.6}),next:project(n)}
 }}
 return out
}
