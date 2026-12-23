import {Batch,T,tau} from './geom.mjs'
import {rng} from './sim.mjs'
const crew=[]
export function yard(sc){
 const b=new Batch(),R=rng(8844),box=(...a)=>b.box(...a),iron=0x364047,steel=0x9da8ad,ochre=0xe29026
 // Safety observers on the exterior catwalk
 function observer(x,y,z,a){
  let c=R()>.44?ochre:0xd95622,arm=R()>.4
  function bone(p,q,w,d,t,m='paint'){b.link(m,t,p,q,w,d,'rod')}
  b.add('paint',iron,0,1.19,0,.53,.7,.38,'sphere')
  b.add(4,0xfee46d,0,1.23,0,.492,.39,.36,'rod')
  b.add('lit',0xffeb93,0,1.19,0,.51,.06,.39,'rod')
  b.add('paint',0x8f5740,0,1.587,0,.269,.33,.257,'sphere')
  b.add('paint',iron,0,1.6,.087,.247,.073,.103,'sphere')
  b.add('paint',0xffcb46,0,1.731,0,.341,.197,.344,'sphere')
  b.add('paint',0xffce43,0,1.698,.025,.346,.04,.385,'rod')
  for(let j of [-1,1]){
   let u=j*.15
   bone([u*.8,1,0],[u,.57,.06],.177,.21,iron)
   bone([u,.57,.06],[u*1.29,.12,-.03],.15,.16,iron)
   box('paint',0x1e272a,u*1.29,.075,.024,.177,.15,.312)
   bone([u*1.37,1.38,0],[u*1.84,1.12,.08],.14,.145,c)
   bone([u*1.84,1.12,.08],[u*1.79,arm?1.31:.88,arm?.32:.158],.12,.137,iron)
  }
  if(arm)box('m',iron,0,1.31,.33,.51,.27,.044,0,0,-.47)
  let g=b.finish();g.position.set(x,y,z);g.rotation.y=a;sc.add(g);crew.push({g,x,y,z,a})
 }
 for(let i=0;i<7;i++)observer(-9+i*2.55+R()*1.5,-.88,-16.2-R()*2.1,R()-.5)
 for(let i=0;i<3;i++)observer(-16,-.88,5.5+i*1.23,2.26)
 for(let i=0;i<36;i++){
  let a=tau*i/36,r=14.5,x=Math.sin(a),z=Math.cos(a)
  for(let j=0;j<10;j++)box('paint',i%3===0?ochre:0xc9c9bb,x*r+j*z*.12,-.876,z*r-j*x*.12,.048,.013,j===0?.93:.25,0,a)
 }
 for(let sign of [-1,1]){
  for(let j=0;j<4;j++){
   let x=sign*12.5,z=j*1.08-10
   box('m',iron,x,-.79,z,.58,.17,.58)
   b.add('paint',0xef5524,x,-.39,z,.26,.9,.26,'rod')
   b.add('lit',0xffebc0,x,-.16,z,.28,.16,.28,'rod')
  }
  for(let j=0;j<3;j++){
   let x=sign*(16.4+j*.83),z=-4.7
   box('paint',steel,x,.06,z,.82,1.88,1.11)
   box('paint',iron,x,.27,z+.569,.67,1.01,.08)
   for(let k=0;k<5;k++)box('lit',k%2?0x9bdcd3:0xffb76e,x,.14+k*.12,z+.63,.39,.04,.05)
  }
 }
 b.finish(sc)
}

export function moveCrew(t,clock,testing,scale){
 for(let [i,{g,x,y,z,a}] of crew.entries()){
  let d=Math.min(1,Math.max(0,(t-i*.019)/1.74)),w=d*Math.PI*10
  g.scale.setScalar(scale)
  g.visible=!testing||d<.99
  g.position.set(x-(x< -12?6:1.4)*d,y+.049*Math.abs(Math.sin(w)),z+(z<0?-6:6)*d)
  g.rotation.set(.017*Math.sin(w*2),a+Math.min(1,Math.sin(Math.PI*d)*3)*2.67+.17*Math.sin(clock*.69+i*8),.056*Math.sin(w))
 }
}
