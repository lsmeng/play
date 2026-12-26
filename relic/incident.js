import * as T from 'three'
import {mesh,M,V,rng} from './shop.js'
// The tabletop is in world space. Its flood, the visitor's lantern and
// the emergency light stay in place when a relic is turned over.
export function incidents(scene){
 const key=scene.children.find(o=>o.isDirectionalLight)
 const lamp=scene.children.find(o=>o.isPointLight)
 const pool=new T.Group();scene.add(pool)
 const flood=M.water.clone()
 flood.transparent=true;flood.opacity=.67;flood.depthWrite=false;flood.roughness=.27
 const g=new T.PlaneGeometry(24,14,132,83),v=g.attributes.position
 for(let i=0;i<v.count;i++)v.setZ(i,.029*Math.sin(v.getX(i)*6.18+v.getY(i)*7.12)+.043*Math.sin(v.getY(i)*11.13))
 g.computeVertexNormals()
 const water=mesh(pool,g,flood,0,0,0)
 water.receiveShadow=true
 const rings=[],rand=rng(461)
 for(let i=0;i<12;i++){
  let a=mesh(pool,new T.TorusGeometry(.41,.009,4,36),M.patina,(i%2?1:-1)*(2.33+rand()*4.146),rand()*8-4,.044)
  rings.push(a)
 }
 const light=new T.SpotLight(0xffb867,0,13,.39,.85)
 light.position.set(0,2,5);scene.add(light,light.target)
 let height=-2.5,energy=1
 return (s,t,cover,calm,dark=1)=>{
  let {i,k,won,v}=s
  let outage=!cover&&!!s.watch&&(i===9||i===30&&(k?!won:won))
  let target=outage?(i===9?.56:.24):!cover&&i===32&&!won?(s.spill?.37:v[4]===2?.89:.63):dark
  if(dark<1&&s.first&&!won&&energy>.9)energy=dark
 energy+=(target-energy)*(calm?1:.105)
  if(lamp)lamp.intensity=8.8*energy*energy
  key.intensity=2.55*energy;scene.environmentIntensity=.55*(s.first&&i===0?.2+.8*energy:.5+.5*energy)
  let wet=!cover&&(i===31||i===10&&s.watch)
  let level=wet&&!won?i===10?(s.primed?2:Math.min(6,s.moves*.32)):Math.max(...v.slice(0,3)):0
  height+=((wet&&!won?-1.47+.148*level:-2.5)-height)*(calm?1:.053)
  pool.visible=wet&&height>-1.78
  if(pool.visible){
   pool.position.z=height
   water.position.y=calm?0:.48*Math.sin(t*.46)
   rings.forEach((a,j)=>{
    let f=(t*.73+j*.357)%1
    a.visible=!calm&&f<.864
    a.scale.setScalar(f)
   })
  }
  const spying=!cover&&!won&&(i===32&&v[4]!==2||i===38)
  if(spying){
   light.position.x=s.spill?(v[0]-3)*.72:calm?0:3*Math.sin(.87*t)
   light.target.position.set(light.position.x,s.spill?(1-v[1])*.74:0,0)
   light.intensity=s.spill?145:i===32?66:22;light.color.setHex(s.spill?0xff3010:0xffb25d)
  }else if(wet){
   light.color.setHex(s.spill?0xff2403:0x78daff)
   light.position.x=1.14
   light.target.position.set(1,-1,0)
   light.intensity=level*4
  }else light.intensity=0
 }
}
