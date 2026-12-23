import {ridge,halo} from './range.mjs'
import {Batch,V,tau,T} from './geom.mjs'
import {rng} from './sim.mjs'
const steel=0x474c51,edge=0x9caba9,dark=0x252a2d,yellow=0xffab24,orange=0xbf4526
export const cranes=[]
export function port(scene){
 const glow=halo(),R=rng(788),b=new Batch(),box=(...args)=>b.box(...args),link=(...args)=>b.link(...args)
 for(let s of [-1,1]){ for(let i=0;i<6;i++){
   box('m',steel,14*s,-.88,i*.38-1,13,.19,.19)
   box(4,yellow,13*s,-.8,i*.38-1,.12,.23,.23)
  }
 }
 // Ring drive, guide rails and tie-downs
 for(let [r,y,h,c] of [[11.8,-.63,.58,dark],[11.64,-.26,.18,steel],[11.4,-.1,.16,edge],[11.22,.02,.16,dark],[10.95,.14,.12,steel],[10.65,.24,.13,yellow],[10.52,.32,.14,dark],[10.26,.41,.16,0x686868]]){
  let o=new T.Mesh(new T.CylinderGeometry(r,r,h,128),new T.MeshStandardMaterial({color:c,metalness:.62,roughness:.46}));o.position.y=y;o.receiveShadow=true;scene.add(o)
 }
 for(let i=0;i<160;i++){
  let a=tau*i/160,x=Math.sin(a),z=Math.cos(a)
  box('paint',i%10===0?yellow:0xabab9f,x*9.86,.505,z*9.86,i%5?.036:.084,.012,i%5?.28:.67,0,a)
  if(i%2===0)b.add('m',edge,x*10.78,.26,z*10.78,.15,.14,.15,'nut')
  if(i%4===0){glow(scene,x*11.45,.45,z*11.45,1.8);
   box('m',steel,x*11.36,-.18,z*11.36,.86,1,1,0,a)
   box('lit',0xffb33b,x*11.42,.335,z*11.42,.57,.045,.14,0,a)
  }
 }
 for(let i=-4;i<=4;i++){
  let w=2*Math.sqrt(85-4*i*i)
  box(5,0x757a7e,0,.53,i*1.87,w,.09,1.85)
  for(let j=-Math.floor(w/2);j<=w/2;j++)b.add('m',dark,j,.58,i*1.87,.092,.02,.092,'nut')
 }
 for(let i of [-1,1])for(let j of [-1,1]){
  for(let y of [.6,.71,.82])box('m',y===.71?steel:edge,4*i,y,j*3.7,7.7,.11,1)
  box('m',dark,i*6,.85,j*4.6,1.3,.68,1.15)
  for(let k=-2;k<3;k++)box('paint',yellow,i*6+k*.235,.86,j*5.19,.12,.61,.03,-.4)
 }
 b.finish(scene)
}
