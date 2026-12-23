import * as T from './vendor/three.webgpu.js'
import {airPump,locker} from './hold.mjs'
const V=(x,y,z)=>new T.Vector3(x,y,z)
const PI=Math.PI
export function equipment(scene,g,low,maps,update){
 if(g.id!==4||g.rescue)return
 const rack=new T.Group(),lights=[]
 scene.add(rack)
 const steel=color=>new T.MeshStandardMaterial({color,roughness:.51,metalness:.41,normalMap:maps.crags,normalScale:new T.Vector2(.15,.15)})
 const dark=steel(0x233d47),brass=steel(0xeca333),glass=steel(0x678982),ox=steel(0xb9c2ae)
 const box=new T.BoxGeometry(1,1,1),cyl=new T.CylinderGeometry(1,1,1,low?10:20),ball=new T.SphereGeometry(1,14,10)
 function part(group,geo,m,x,y,z,a=1,b=1,c=1){
  const p=new T.Mesh(geo,m);group.add(p);p.position.set(x,y,z);p.scale.set(a,b,c);return p
 }
 for(const [place,color] of [[airPump,0x48ffad],[locker,0xff8b21]]){
  const right=place===airPump,base=new T.Group()
  base.position.copy(place);base.rotation.y=right?-.78:.38;rack.add(base)
  const led=new T.MeshBasicMaterial({color})
  lights.push([led,base,new T.Color(color)])
  if(!right){
   // The orange station is a flooded open-reel recorder in a lifting frame.
   const tape=steel(0x391c1a),rim=steel(0xbcb8a5),spools=[]
   part(base,box,dark,0,0,-.41,3.15,2.13,.72)
   part(base,box,glass,0,.14,-.02,2.98,1.63,.17)
   part(base,box,brass,0,-1.24,-.31,3.67,.29,1.39)
   const disc=(set,m,x,y,z,r,d)=>{let o=part(set,cyl,m,x,y,z,r,d,r);o.rotation.x=PI/2;return o}
   for(let side of [-1,1]){
    const x=.782*side
    part(base,box,brass,side*1.66,-.18,-.31,.126,2.29,1.14)
    part(base,box,brass,side*1.31,1.21,-.4,.15,1.16,.25).rotation.z=.78*side
    part(base,box,led,side*1.67,.47,.29,.11,.8,.12)
    const reel=new T.Group();reel.position.set(x,.21,.24);base.add(reel);spools.push(reel)
    disc(reel,rim,0,0,-.1,.735,.054)
    disc(reel,tape,0,0,.038,side<0?.646:.422,.22)
    for(let j=0;j<4;j++){
     part(reel,new T.TorusGeometry(.35+j*.078,.008,5,34),dark,0,0,.16)
     part(reel,box,brass,0,0,.188,.094,1.426,.06).rotation.z=PI*j/4
    }
    part(reel,new T.TorusGeometry(.697,.056,8,48),brass,0,0,.19)
    part(reel,new T.TorusGeometry(.618,.015,6,48),led,0,0,.2)
    disc(reel,dark,0,0,.25,.228,.13);disc(reel,rim,0,0,.34,.11,.12)
    disc(base,rim,side*.93,-.76,.28,.11,.44)
    part(base,box,tape,side*(side<0?1.18:1.06),-.36,.282,.055,1.01,.19).rotation.z=(side<0?-.55:.32)
   }
   part(base,box,brass,0,1.58,-.39,1.93,.22,.28)
   part(base,box,led,0,1.59,-.224,1.34,.073,.08)
   part(base,box,tape,0,-.89,.29,1.94,.049,.202)
   part(base,box,dark,0,-.74,.285,.81,.45,.49)
   for(let i=-2;i<=2;i++)part(base,box,led,.118*i,-.74,.54,.064,.162,.02)
   base.userData.reels=spools
   continue
  }
  const r=.65
  for(let i=0;i<3;i++){
   const x=(i-1)*.68
   part(base,cyl,right?ox:brass,x,-.2,-.39,.296,1.93,.296)
   for(let s of [-1,1]){
    part(base,ball,glass,x,-.2+s*.97,-.39,.296,.265,.296)
    part(base,cyl,dark,x,-.2+s*.65,-.39,.31,.11,.31)
    part(base,cyl,led,x,.46+s*.04,-.39,.316,.046,.316)
   }
   part(base,cyl,brass,x,1.16,-.39,.11,.25,.11)
   part(base,cyl,dark,x,1.29,-.39,.24,.054,.24)
  }
  part(base,box,dark,0,-1.37,-.3,2.35,.18,1.1)
  for(let j of [-1,1])part(base,cyl,glass,j*1.03,-.2,-.7,.053,2.97,.053)
  const wheel=new T.Group();wheel.position.set(0,.18,.34);base.add(wheel)
  part(wheel,new T.TorusGeometry(r,.065,8,32),right?glass:brass,0,0,0)
  part(wheel,new T.TorusGeometry(r-.1,.022,7,32),led,0,0,.03)
  part(wheel,cyl,dark,0,0,0,.17,.32,.17).rotation.x=PI/2
  for(let i=0;i<3;i++)part(wheel,box,brass,0,0,0,.05,r*2,.057).rotation.z=PI*i/3
  {
   for(let j of [-1,1]){
    part(base,cyl,dark,j*.86,-3,-.61,.095,3.37,.095)
    const pipe=new T.CatmullRomCurve3([V(.72*j,1.28,-.39),V(.71*j,1.96,-.61),V(.21*j,2.16,-.87),V(.17*j,4.2,-1.4)])
    part(base,new T.TubeGeometry(pipe,21,.084,8,false),brass,0,0,0)
   }
   part(base,box,led,0,1.8,-.18,1,.125,.13)
   part(base,box,led,0,1.8,-.16,.125,1,.13)
  }
  base.userData.wheel=wheel
 }
 update.push((t,c)=>{
  rack.visible=Math.abs(c.position.z)<54&&Math.abs(c.position.x)<17
  for(let [led,b,tint] of lights){
   led.color.copy(tint).multiplyScalar(g.cargo?.1:1.3+.83*Math.sin(4.3*t))
   if(b.userData.reels){
    const [l,r]=b.userData.reels
    l.rotation.z=g.work*8;r.rotation.z=g.work*12
   }else b.userData.wheel.rotation.z=g.work*8
  }
 })
}
