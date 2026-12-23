import * as T from './vendor/three.webgpu.js'
import {grid,group,mesh,map,City,pi,tau,V} from './city.mjs'
import {clamp,mix,sweet,target} from './sim.mjs'
const brass=0xe79e46,boot=0x261d20,cloth=0x243045
const cyl=(g,c,r,b,h,x,y,z,o)=>mesh(g,new T.CylinderGeometry(r,b,h,24),c,x,y,z,o)
const silk=map('c6_512'),mat={map:silk},sph=new T.SphereGeometry(1,20,14)
function ball(g,c,x,y,z,w,h,d,opts){
 const o=mesh(g,sph,c,x,y,z,opts);o.scale.set(w,h,d);return o
}
function actor(root,ghost=false){
 const hero=group(root),body=group(hero);body.position.y=.92
 const torso=group(body),legs=[],arms=[]
 cyl(torso,cloth,.285,.19,.51,0,.31,0,mat)
 const tunic=cyl(torso,0x363954,.205,.334,.46,0,-.105,0,mat)
 cyl(torso,boot,.245,.24,.16,0,.078,0)
 cyl(torso,brass,.25,.244,.032,0,.1,0)
 ball(torso,0xb91b14,0,.58,0,.34,.112,.244,mat)
 ball(torso,boot,0,.77,0,.205,.25,.193)
 let hat=group(torso);hat.position.y=.83;hat.rotation.x=.09
 cyl(hat,0xffe4b5,.088,.631,.298,0,.142,0,{map:map('straw',3),side:T.DoubleSide})
 cyl(hat,0x301f1b,.64,.61,.042,0,-.012,0)
 cyl(hat,brass,.606,.634,.02,0,.014,0)
 cyl(hat,0x763720,.07,.18,.073,0,.294,0)
 ball(hat,brass,0,.34,0,.057,.05,.057)
 for(let j of [-1,1]){
  let a=group(body);legs.push(a);a.position.set(j*.14,-.03,0)
  ball(a,cloth,0,-.21,0,.144,.31,.16,mat)
  let shin=group(a);shin.position.y=-.392;a.knee=shin
  cyl(shin,0x5e5146,.109,.081,.3,0,-.17,0,mat)
  for(let i=0;i<4;i++)cyl(shin,i===0?brass:0x392e2c,.12-i*.008,.12-i*.008,.031,0,-.07*i,0)
  ball(shin,boot,0,-.39,-.06,.11,.118,.21)
  let arm=group(torso);arm.position.set(j*.278,.49,0);arms.push(arm)
  cyl(arm,cloth,.124,.148,.44,0,-.18,0,mat)
  ball(arm,0x963520,0,0,0,.155,.149,.17)
  cyl(arm,brass,.154,.154,.034,0,-.38,0)
  const elbow=arm.elbow=group(arm);elbow.position.y=-.38
  cyl(elbow,0x442927,.089,.07,.31,0,-.15,0)
  ball(elbow,boot,0,-.34,0,.087,.12,.088)
  cyl(elbow,brass,.095,.09,.059,0,-.24,0)
 }
 let W=20,H=18
 let cape=mesh(torso,grid(W,H,(u,v)=>[u-.5,-v,0]),0xffffff,0,.58,.266,{map:map('silk'),side:T.DoubleSide,roughness:.83})
 cape.frustumCulled=false
 let rows=Array.from({length:H+1},(_,i)=>V(0,-i*.09,i*.041)),last=rows.map(v=>v.clone())
 let cord=mesh(root,new T.CylinderGeometry(.021,.026,1,7,24,true),0xffedb4,0,0,0,{unlit:true})
 cord.frustumCulled=false
 let rest=cord.geometry.attributes.position.array.slice()
 if(ghost)hero.traverse(o=>{if(o.material){o.material=new T.MeshBasicMaterial({color:0x77fff5,transparent:true,opacity:.295,depthWrite:false,side:T.DoubleSide})}})
 const down=V(0,-1,0),aim=new T.Quaternion()
 let air=0,spread=0,cast=0,lastA,pull=0,bank=0,oldRoute,previous=0
 let dye=0
 return function(p,dt,fabric=0,calm=false){
  if(!ghost&&dye!==fabric){dye=fabric;cape.material.map=map("silk"+(dye||""));cape.material.needsUpdate=true}
  let t=p.t,tilt=clamp(p.u/19,-1,1),a=p.anchor
  const cut=p.route!==oldRoute||t<previous||t-previous>.15
  previous=t;oldRoute=p.route
  const k=cut?1:1-Math.exp(-18*dt)
  air=mix(air,p.ground?0:1,k);spread=mix(spread,p.glide?1:0,k)
  pull=mix(pull,a?1:0,k)
  // Roll about the line of flight. Neither camera nor aiming reticle rolls.
  const f=clamp((t-(p.released??-2))/.47,0,1),sign=p.turn||1
  const tuck=Math.sin(f*pi)*(1-spread)*(1-pull),roll=p.roll&&!calm?tau*f*f*(3-2*f):0
  const impact=clamp((t-(p.stamp??-2))/.34,0,1)
  const plant=Math.min(1,impact*6)*(1-impact*impact)*(1-.23*pull)
  const reach=a?clamp((p.s-a.s+18)/24,0,1):0
  bank=mix(bank,clamp(-tilt*.53+pull*(.41+.22*reach),-.78,.84),k)
  hero.position.set(p.x,p.y,-p.s)
  hero.rotation.set(0,-tilt*.48-pull*.77-sign*tuck*.85+plant*.72,0)
  body.position.y=.94+.035*Math.sin(2*p.s)*(1-air)-.405*plant+.165*tuck
  body.rotation.set(0,0,sign*roll+bank-sign*tuck*(p.roll&&!calm?.16:1.18)-plant*.29)
  torso.rotation.x=mix(torso.rotation.x,-.14+air*clamp(-.32+p.w*.013,-.63,.12)+pull*.58-spread*.8-.52*tuck-.69*plant,k)
  torso.rotation.y=-pull*.27-tuck*sign*.3
  hat.rotation.x=.09+.29*spread
  tunic.rotation.x=-.65*torso.rotation.x
  for(let i=0;i<2;i++){
   let j=i*2-1,run=Math.sin(p.s*1.15)*j
   // Extended trailing leg and high leading knee, then fold to absorb contact.
   let thigh=mix(.78*run,-.23+j*.39,air)
   thigh=mix(thigh,i?1.24+.45*reach:-.3+.36*reach,pull)
   thigh=mix(thigh,-1.21+j*.14,spread)
   thigh=mix(thigh,i?1.96:1.12,tuck)
   thigh=mix(thigh,i?1.31:-.35,plant)
   legs[i].rotation.set(thigh,0,j*(.1+.57*pull+.32*spread+.31*plant+.45*tuck))
   let knee=mix(-.12-Math.max(0,run)*.9,i?-1.29:-.47,air)
   knee=mix(knee,-.22,spread)
   legs[i].knee.rotation.x=mix(mix(knee,-1.83,tuck),i?-1.91:-1.24,plant)
   let pitch=mix(-.79*run,-.48,air),angle=mix(.18,.81,air)
   pitch=mix(pitch,-.18,spread);angle=mix(angle,1.71,spread)
   angle=mix(angle,i?1.86:1.21,pull);pitch=mix(pitch,i?1.6:-.89,pull)
   pitch=mix(pitch,.92,tuck);angle=mix(angle,i?1.27:.39,tuck)
   pitch=mix(pitch,i?.61:-.63,plant);angle=mix(angle,i?.21:1.52,plant)
   let arm=arms[i]
   arm.elbow.rotation.x=(.65*(1-air)+.27+.85*tuck)*(1-spread)*(i?1-pull:1)
   arm.rotation.set(pitch,0,j*angle,'ZXY')
   if(i&&a){
    const end=torso.worldToLocal(V(a.x,a.y,-a.s)).sub(arm.position).normalize()
    // Keep the wrist clear of the hat brim when the rope goes vertical.
    end.x=Math.max(.70,end.x)
    aim.setFromUnitVectors(down,end.normalize())
    arm.quaternion.slerp(aim,pull)
   }
  }
  const flow=clamp((p.v-8)/25,.05,1)*air
  const step=Math.min(1,dt*60)
  for(let i=1;i<=H;i++){
   let row=rows[i],old=last[i],q=row.clone()
   row.addScaledVector(row.clone().sub(old),.86*step)
   row.y-=.008*step;row.z+=flow*.016*step
   row.x+=(-tilt*.013+Math.sin(i*.68-t*8)*.004)*step
   row.lerp(V(-tilt*.017*i,-i*(.074-.044*flow),i*(.032+.085*flow)),.068*step)
   old.copy(q)
  }
  for(let l=0;l<5;l++)for(let i=1;i<=H;i++){
   const delta=rows[i].clone().sub(rows[i-1])
   delta.multiplyScalar(1-(.076+.028*air)/(delta.length()||1))
   rows[i].addScaledVector(delta,i===1?-1:-.58)
   if(i>1)rows[i-1].addScaledVector(delta,.42)
  }
  // Sweep the hem away from the bent knee. Glide spreads the upper edge to both wrists.
  cape.rotation.set(-torso.rotation.x-.37*pull+.07*air-.21*plant,-.34*pull-.18*plant,0)
  let attr=cape.geometry.attributes.position
  for(let j=0;j<=H;j++)for(let i=0;i<=W;i++){
   let f=j/H,u=2*i/W-1,v=rows[j],fold=.048*Math.sin(14*u+f*5+t*3)+.098*Math.sin(t*11-8*f+u*5)*f
   attr.setXYZ(j*(W+1)+i,v.x+u*(.265+f*(.46-.16*pull)+spread*(.76*Math.sin(f*pi)+f*.92)),
    v.y*(1-.71*spread-.47*pull)+fold*flow+u*u*.09+plant*f*.89,
    v.z+fold-.103*u*u+.22*plant*f)
  }
  attr.needsUpdate=true;cape.geometry.computeVertexNormals()
  if(ghost)return
  cord.visible=!!a
  if(a){
   cast=a.i===lastA?cast+dt:0
   let from=arms[1].elbow.localToWorld(V(0,-.34,0)),end=V(a.x,a.y,-a.s)
   let p0=cord.geometry.attributes.position
   let d=Math.max(0,p.len-from.distanceTo(end))
   for(let i=0;i<p0.count;i++){
    let j=i*3,f=rest[j+1]+.5,g=f*clamp((cast+.025)*16,0,1)
    let sag=Math.sin(f*pi)*Math.min(3,d*.43+.12)
    p0.setXYZ(i,mix(from.x,end.x,g)+rest[j]+.18*sag*Math.cos(f*6+t*9),mix(from.y,end.y,g)-sag,mix(from.z,end.z,g)+rest[j+2])
   }
   p0.needsUpdate=true;cord.material.color.set(sweet(p)?0xffcf12:0xfff8cd)
  }
  lastA=a?.i
 }
}
export async function view(canvas,gl){
 let renderer=new T.WebGPURenderer({canvas,forceWebGL:gl||!navigator.gpu,antialias:true,alpha:false})
 await renderer.init()
 const scene=new T.Scene(),c=new T.PerspectiveCamera(68,1,.14,980)
 const city=new City(scene),g=group(scene),draw=actor(scene),shade=actor(g,true)
 let prev,camY=0,camX=0,focus=0,shoulder=0
 const shadow=mesh(scene,new T.PlaneGeometry(1.45,1),0x1a0b12,0,0,0,{unlit:true,map:map('flare'),transparent:true,depthWrite:false,opacity:.95})
 shadow.rotation.x=-pi/2
 const light=new T.DirectionalLight(0xffdeb3,.63);light.position.set(-5,4,3);scene.add(light)
 
 return {renderer,c,resize(w,h,scale){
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
   c.updateProjectionMatrix();c.updateMatrixWorld()
   city.draw(p,c,sel)
   shadow.position.set(p.x,p.y+.03,-p.s);shadow.visible=p.ground
   draw(p,dt,opt.dye,slow)
   g.visible=!!ghost;if(ghost)shade(ghost,dt)
   renderer.render(scene,c)
   const project=a=>V(a.x,a.y,-a.s).project(c)
   return {sel:sel&&project(sel),a:sel,me:project({...p,y:p.y+1.6}),next:project(n)}
 }}
}
