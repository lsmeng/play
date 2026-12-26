import * as T from 'three/webgpu'
import {paint} from './light.js'
import {stations} from './sim.js'
export const V=T.Vector3,pi=Math.PI
export function random(i){return ()=>((i=Math.imul(i,1664525)+1013904223>>>0)/4294967296)}
const primitives={},tint={},axis=new V(0,1,0),q=new T.Quaternion(),p=new V(),r=new V(),n=new V(),euler=new T.Euler()
const box=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,14,9)
function bevel(k,l,m,b){
 let key=[k,l,m,b]+'b'
 if(primitives[key])return primitives[key]
 let g=new T.BoxGeometry(k,l,m,10,8,6),a=g.attributes.position,h=g.attributes.normal
 for(let i=0;i<a.count;i++){
  p.fromBufferAttribute(a,i)
  r.set(...[k,l,m].map((s,j)=>{
   let v=p.getComponent(j)*2/s
   return Math.sign(v)*Math.min(1,Math.abs(v)*1.45)*(s*.5-b)
  }))
  n.set(...[k,l,m].map((s,j)=>{let v=p.getComponent(j)*2/s;return Math.sign(v)*Math.max(0,Math.abs(v)-.7)})).normalize()
  r.addScaledVector(n,b);a.setXYZ(i,r.x,r.y,r.z);h.setXYZ(i,n.x,n.y,n.z)
 }
 return primitives[key]=g
}
export class Batch{
 xyz=[];norm=[];ink=[];ix=[]
 add(g,x,y,z,w,h,d,c,type=0,rot){
  let a=g.attributes.position,s=g.attributes.normal,b=this.xyz.length/3,col=typeof c==='number'?(tint[c]??=new T.Color(c)):c
  let indices=g.index?.array
  for(let i=0;i<a.count;i++){
   p.fromBufferAttribute(a,i);p.set(p.x*w,p.y*h,p.z*d)
   n.fromBufferAttribute(s,i);n.set(n.x/w,n.y/h,n.z/d).normalize()
   if(rot){p.applyQuaternion(rot);n.applyQuaternion(rot)}
   this.xyz.push(p.x+x,p.y+y,p.z+z);this.norm.push(n.x,n.y,n.z);this.ink.push(col.r,col.g,col.b,type)
  }
  if(indices)for(let i of indices)this.ix.push(b+i)
  else for(let i=0;i<a.count;i++)this.ix.push(b+i)
 }
 box(x,y,z,w,h,d,c,type=0,rx=0,ry=0,rz=0){this.add(box,x,y,z,w,h,d,c,type,(rx||ry||rz)?q.setFromEuler(euler.set(rx,ry,rz,'YXZ')):null)}
 round(x,y,z,w,h,d,b,c,type=0){this.add(bevel(w,h,d,b),x,y,z,1,1,1,c,type)}
 ball(x,y,z,w,h,d,c,type=0){this.add(sphere,x,y,z,w,h,d,c,type)}
 pole(x,y,z,r,h,c,type=0,rt=r,N=12){
  let k=N+':'+Math.round(rt/r*100)/100
  this.add(primitives[k]??=new T.CylinderGeometry(rt/r,1,1,N),x,y,z,r,h,r,c,type)
 }
 rod(a,b,w,c,type=0,sides=7){
  let [x,y,z]=a,[X,Y,Z]=b
  r.set(X-x,Y-y,Z-z);let h=r.length()
  if(h<.0001)return
  this.add(primitives[sides]??=new T.CylinderGeometry(1,1,1,sides),(x+X)/2,(y+Y)/2,(z+Z)/2,w,h,w,c,type,q.setFromUnitVectors(axis,r.normalize()))
 }
 mesh(){
  let g=new T.BufferGeometry()
  for(let [name,a,k] of [['position',this.xyz,3],['normal',this.norm,3],['ink',this.ink,4]])g.setAttribute(name,new T.Float32BufferAttribute(a,k))
  g.setIndex(this.ix);return new T.Mesh(g,paint)
 }
}
const black=0x17232a,steel=0x48545c,gold=0xecbd69,ivory=0xffedd0,red=0xb72719,glass=0x195167,wood=0x71402c
const sides=[1,-1]
export function train(kind,old){
 let b=new Batch(),color=kind?0x126a67:red
 if(old)engine(b,color)
 for(let j=+!!old;j<2;j++){
  let x=j?-6.05:6.05
  b.box(x,.79,0,11.8,.34,2.64,black)
  for(let z of sides){
   for(let a of [-4.7,-3.15,3.15,4.7]){
    let k=x+a
    b.rod([k,.41,z*.66],[k,.41,z*.89],.412,black,3,18)
    b.rod([k,.41,z*.9],[k,.41,z*1.23],.206,steel,3,16)
    b.box(k,.52,z*1.23,.35,.33,.26,black)
    for(let i=-1;i<=1;i++)b.pole(k+i*.23,.75,z*1.12,.08,.28,steel,3)
   }
   for(let a of [-3.94,3.94])b.box(x+a,.49,z*1.13,2.88,.29,.2,steel,3)
   b.box(x,.51,z*.82,3.7,.49,.8,steel)
   for(let k=-10;k<=10;k++)b.box(x+.15*k,.5,z*1.25,.07,.36,.06,black)
  }
  if(kind&&j){
   for(let k of [-1,1]){
    let X=x+k*2.81,C=k<0?0xb95521:0x375a69
    b.box(X,2.2,0,5.49,2.46,2.57,C)
    for(let z of sides){
     for(let i=-11;i<=11;i++)b.box(X+i*.226,2.2,z*1.3,.118,2.22,.064,C)
     b.box(X,2.52,z*1.344,2.3,.59,.018,ivory)
     for(let h of [2.39,2.51,2.63])b.box(X-.37,h,z*1.36,1.07,.041,.022,color)
     b.box(X+.61,2.51,z*1.36,.38,.38,.021,color)
     for(let u of [-1,1])b.box(X+u*2.68,2.22,z*1.327,.1,2.31,.091,steel)
     for(let h of [1.05,3.37])b.box(X,h,z*1.31,5.5,.1,.09,steel)
    }
   }continue
  }
  b.round(x,1.61,0,11.82,1.34,2.92,.194,ivory)
  b.round(x,3.49,0,11.82,.48,2.92,.169,ivory)
  for(let u of sides)b.round(x+u*5.03,2.65,0,1.751,1.674,2.92,.183,ivory)
  b.box(x,2.57,0,8.55,1.48,.04,0xb69465,4)
  b.box(x,3.26,0,8.55,.087,2.67,0xffd6a0,4)
  for(let a=-3;a<=4;a++)for(let u of sides)b.box(x+(a-.5)*1.188,2.72,1.39*u,.142,1.3,.14,ivory)
  b.round(x,1.36,0,11.85,1.16,2.95,.29,color,3)
  b.round(x,3.71,0,11.8,.48,2.93,.23,steel,3)
  b.round(x,3.88,0,11.56,.28,2.56,.139,0x8c928b,3)
  for(let a of [-3.9,-1.5,1.5,3.9]){
   b.round(x+a,4.06,0,1.43,.21,1.44,.09,steel)
   for(let i=-5;i<=5;i++)b.box(x+a+i*.106,4.175,0,.057,.03,1.22,black)
  }
  for(let z of sides){
   for(let h of [1.03,1.72,1.85,3.42])b.box(x,h,z*1.481,11.35,.043,.018,h===3.42?color:gold,3)
   for(let i=-3;i<=3;i++){
    let X=x+i*1.188
    b.box(X,2.68,z*.228,1.19,1.231,.051,0x315259,1)
    for(let k of sides){
     b.box(X+.511*k,2.73,z*1.47,.067,1.155,.09,steel,3)
     b.box(X,2.73+.542*k,z*1.47,1.10,.061,.09,steel,3)
    }
    b.box(X,3.156,z*1.436,1.02,.192,.063,glass,1)
    b.round(X-.31,2.231,z*.953,.19,.648,.606,.087,0x5a2c24)
    if(!kind&&(i+j+(z>0?2:1))%4!==0){
     let Y=2.647+.065*Math.sin(i+j+z),skin=0xb97c51,hair=[0x1b1514,0x342321,0x281d16][(i+3+j)%3]
     let clothes=[0x1d3740,0x833e32,0x384260,0xd4ac6c][(i+4+j)%4]
     b.ball(X-.04,Y-.332,z*.97,.193,.279,.246,clothes)
     b.ball(X+.012,Y-.014,z*.97,.139,.186,.134,skin)
     b.ball(X-.023,Y+.04,z*.977,.163,.158,.153,hair)
     b.ball(X-.105,Y-.048,z*.992,.074,.124,.121,hair)
     b.rod([X-.087,Y-.216,1.134*z],[X+.18,Y-.357,1.216*z],.072,clothes)
     if(i%2===0)b.pole(X-.02,Y+.08,z*.97,.188,.044,0x996538)
     if(i===1)b.ball(X-.178,Y+.048,z*.97,.088,.072,.085,hair)
    }
    for(let u of [-1,1]){
     b.box(X+.42*u,2.77,z*1.549,.095,.91,.011,0xe1ba82,4)
     b.box(X+.33*u,2.29,z*1.549,.243,.141,.014,0x462d24)
    }
    b.box(X,2.97,z*.296,.964,.13,.03,0xf3bc71,4)
    b.box(X,2.884,z*.33,.038,.14,.023,black)
    b.box(X,3.041,z*1.553,1.034,.038,.032,0xb3b5a4,3)
    b.box(X,3.17,z*1.554,.91,.041,.012,0xe2ae6d,4)
    b.box(X,2.145,z*1.55,1.13,.035,.062,gold,3)
   }
   for(let a of [-4.87,4.87]){
    b.box(x+a,2.22,z*1.482,1.07,2.38,.038,black)
    b.box(x+a,2.22,z*1.509,.983,2.32,.03,color,3)
    b.round(x+a,2.77,z*1.545,.69,1.02,.063,.03,glass,1)
    b.rod([x+a-.34,1.73,z*1.59],[x+a-.34,2.08,z*1.59],.028,gold,3)
    for(let h of [.72,.92])b.box(x+a,h,z*1.5,1.26,.063,.29,steel)
   }
   for(let u of [-1,1])for(let i=0;i<3;i++)b.box(x+u*(2.01+i*.41),1.453,z*1.478,.273,.042,.019,ivory)
   for(let i=-22;i<=22;i++)b.ball(x+i*.24,1.18,z*1.48,.018,.018,.012,gold,3)
  }
 }
 for(let z of sides){
  if(old)break
  b.box(5.18,4.1,z*.61,2.51,.16,.081,black)
  for(let k=0;k<4;k++)b.pole(4.36+k*.56,4.197,z*.58,.082,.266,0x592d22)
  b.rod([6,4.23,.56*z],[4.51,4.83,.36*z],.046,steel,3)
  b.rod([4.51,4.83,.36*z],[5.7,5.36,.51*z],.041,black,3)
  b.rod([5.7,5.36,.51*z],[5.7,5.43,1.04*z],.031,steel,3)
  b.rod([5.7,5.43,1.04*z],[5.7,5.22,1.27*z],.03,steel,3)
 }
 if(!old){
  b.rod([4.51,4.83,-.36],[4.51,4.83,.36],.042,black)
  b.rod([5.7,5.36,-1.05],[5.7,5.36,1.05],.033,black)
  b.box(0,2.11,0,.34,2.46,2.3,black)
 }
 for(let dir of old?[-1]:sides){
  let X=dir*11.98
  if(kind&&dir<0){
   b.box(X,.73,0,.28,.36,2.74,black)
   for(let z of sides){
    b.box(X+.25,2.18,z*.68,.083,2.25,1.29,0xac532a)
    b.box(X+.19,2.18,z*.68,.06,2.28,.077,steel)
    b.ball(X-.17,.78,z*1.046,.076,.09,.09,red,2)
   }
   continue
  }
  b.round(X,2.71,0,.27,1.52,2.68,.13,ivory)
  for(let z of sides){
   b.round(X+dir*.13,2.718,z*.637,.15,1.23,1.22,.07,black)
   b.round(X+dir*.2,2.718,z*.637,.08,1.12,1.09,.039,glass,1)
   b.rod([X+dir*.26,2.16,z*.31],[X+dir*.27,2.97,z*.69],.019,black)
   b.rod([X+dir*.25,3.03,z*1.26],[X+dir*.41,3.02,z*1.69],.026,steel)
   b.round(X+dir*.4,2.91,z*1.69,.104,.37,.21,.05,black)
   for(let i=0;i<3;i++)b.rod([X+dir*.31,1.5-i*.094,0],[X+dir*.215,1.72-i*.115,z*(1.25-i*.16)],.034,gold,3)
   for(let [a,w,c,t] of [[.24,.203,black,0],[.28,.165,gold,3],[.302,.13,dir>0?0xffd993:0xff391a,2]])b.rod([X+dir*.11,1.31,z*1.045],[X+dir*a,1.31,z*1.045],w,c,t,24)
   b.box(X,.81,z*.89,.54,.2,.53,black)
  }
  b.round(X,1.46,0,.413,1.09,2.814,.205,color,3)
  for(let z of sides){
   for(let i=0;i<7;i++)b.box(X+.209*dir,.989+i*.063,z*.608,.025,.031,.389,black)
   b.rod([X+.22*dir,.97,z*1.28],[X+.22*dir,1.79,z*1.28],.03,steel,3)
   b.box(X+.195*dir,3.399,z*.679,.105,.044,1.113,gold,3)
   b.rod([X+.2*dir,2.13,z*1.18],[X+.29*dir,2.13,z*1.18],.066,steel,3)
   b.rod([X+.427*dir,.944,z*.58],[X+.427*dir,.374,z*.38],.058,black)
   for(let i=0;i<10;i++)b.box(X+.21*dir,.503,z*(.37+i*.085),.069,.24,.039,black)
  }
  b.rod([X,1.44,0],[X+dir*.34,1.44,0],.339,gold,3,32)
  b.rod([X+dir*.34,1.44,0],[X+dir*.37,1.44,0],.283,0x0a4146,3,32)
  for(let z of sides)b.rod([X+dir*.39,1.4,0],[X+dir*.39,1.54,z*.19],.031,ivory,3)
  b.round(X-dir*.06,3.68,0,.596,.53,1.12,.226,color,3)
  for(let z of sides)b.rod([X,3.68,z*.20],[X+dir*.258,3.68,z*.20],.148,dir>0?0xffeecf:steel,dir>0?2:0,24)
  b.round(X,.49,0,.394,.49,2.62,.119,steel)
  b.box(X,.71,0,.97,.258,.32,black)
 }
 return b.mesh()
}
// The old steam engine of the opening. Same footprint as the railcar's front coach.
function engine(b,color){
 b.box(6.2,.82,0,11.4,.3,2,black)
 b.box(6.9,1.5,0,9.7,.09,2.72,black)
 for(let z of sides){
  b.box(6.9,1.41,z*1.36,9.7,.2,.05,color,3);b.box(6.9,1.53,z*1.37,9.7,.045,.05,gold,3)
  for(let x of [4.9,6.75,8.6]){
   b.rod([x,.8,z*.68],[x,.8,z*.86],.8,black,3,28);b.rod([x,.8,z*.86],[x,.8,z*.885],.7,color,3,28)
   for(let k=0;k<5;k++)b.box(x,.8,z*.9,.075,1.36,.03,gold,3,0,0,k*pi/5)
   b.rod([x,.8,z*.88],[x,.8,z*1.08],.15,steel,3,14)
  }
  for(let x of [1.7,10.75]){b.rod([x,.43,z*.68],[x,.43,z*.88],.43,black,3,22);b.rod([x,.43,z*.88],[x,.43,z*.9],.33,color,3,22)}
  b.box(6.75,.52,z*1.1,4,.17,.09,0xb9c2bd,3)
  b.rod([9.7,.95,z*1.12],[11.15,.95,z*1.12],.4,color,3,22);b.rod([9.62,.95,z*1.12],[9.72,.95,z*1.12],.43,gold,3,22);b.rod([11.13,.95,z*1.12],[11.24,.95,z*1.12],.43,gold,3,22)
  b.rod([7,.62,z*1.17],[9.7,.95,z*1.17],.06,0xb9c2bd,3)
  b.rod([3.9,3.05,z*.93],[11.1,3.05,z*.93],.03,gold,3)
  for(let x of [4.6,6.6,8.6,10.6])b.rod([x,2.95,z*.84],[x,3.05,z*.94],.035,gold,3)
 }
 b.rod([3.4,2.42,0],[10.2,2.42,0],1.02,color,3,36)
 b.rod([10.2,2.42,0],[11.62,2.42,0],1.06,black,3,36)
 for(let x of [3.8,5.5,7.2,8.9,10.2])b.rod([x-.045,2.42,0],[x+.045,2.42,0],1.05,gold,3,36)
 b.rod([11.6,2.42,0],[11.72,2.42,0],.88,0x2b3940,3,32);b.rod([11.7,2.42,0],[11.78,2.42,0],.6,steel,3,30);b.rod([11.76,2.42,0],[11.86,2.42,0],.2,gold,3,20)
 for(let z of sides)b.rod([11.82,2.42,0],[11.82,2.72,z*.3],.035,gold,3)
 b.box(11.3,1.75,0,.9,.5,1.5,black)
 b.rod([11.5,3.78,0],[11.95,3.78,0],.3,black,3,24);b.rod([11.9,3.78,0],[11.99,3.78,0],.25,0xffe2ac,2,24);b.rod([11.93,3.78,0],[11.97,3.78,0],.31,gold,3,24);b.box(11.6,3.42,0,.3,.22,.24,black)
 b.pole(10.85,3.98,0,.29,1.2,black,3,.33,24);b.pole(10.85,4.62,0,.36,.17,gold,3,.43,24);b.pole(10.85,3.45,0,.44,.16,black,3,.31,24)
 b.pole(8.9,3.5,0,.38,.5,color,3,.38,22);b.ball(8.9,3.75,0,.38,.26,.38,color,3)
 b.pole(6.6,3.52,0,.48,.56,gold,3,.46,26);b.ball(6.6,3.8,0,.46,.36,.46,gold,3)
 b.pole(4.6,3.62,.2,.07,.6,gold,3);b.ball(4.6,3.97,.2,.12,.14,.12,gold,3)
 b.round(2.2,1.98,0,2.6,1.1,2.8,.1,color,3);b.round(2.2,3.2,0,.001+2.6,.24,2.8,.06,color,3)
 for(let x of [1.05,2.2,3.38])for(let z of sides)b.box(x,2.75,z*1.32,.18,.95,.14,color,3)
 for(let z of sides){b.box(2.2,2.42,z*1.415,2.5,.05,.03,gold,3);b.box(2.2,1.62,z*1.415,2.5,.05,.03,gold,3);b.box(2.2,2.02,z*1.42,.95,.36,.02,ivory);b.box(1.62,2.8,z*1.3,.95,.86,.03,0xffcf8c,4)}
 for(let z of sides)b.rod([3.45,2.85,z*1.02],[3.49,2.85,z*1.02],.3,glass,1,20)
 b.round(2.15,3.5,0,3.5,.24,3.15,.11,0x2b3940,3);b.round(2.15,3.63,0,3.1,.16,2.2,.07,0x2b3940,3)
 b.box(.55,1.75,0,.75,1.5,2.5,black)
 for(let k=0;k<26;k++)b.ball(.55+.3*Math.sin(k*7),2.52+.12*Math.sin(k*3),1.1*Math.sin(k*2.3),.17,.15,.18,0x1a1c20,3)
 b.box(12.02,1.02,0,.2,.58,2.7,red,3);b.box(12.13,1.02,0,.03,.4,2.4,ivory)
 for(let z of sides){
  b.rod([12.1,1.02,z*.92],[12.5,1.02,z*.92],.1,steel,3);b.rod([12.46,1.02,z*.92],[12.54,1.02,z*.92],.25,steel,3,20)
  b.rod([12.02,1.62,z*1.02],[12.2,1.62,z*1.02],.17,gold,3,20);b.rod([12.18,1.62,z*1.02],[12.22,1.62,z*1.02],.13,0xffe2ac,2,20);b.box(11.98,1.4,z*1.02,.12,.2,.12,black)
 }
 for(let k=-6;k<=6;k++)b.rod([12.05,.72,k*.19],[12.6-Math.abs(k)*.045,.14,k*.17],.035,black)
}
export function cab(){
 let b=new Batch(),root=new T.Group(),trim=0x314542,polished=new T.SphereGeometry(1,40,28)
 root.userData.wipers=[]
 b.box(1.37,-1.055,0,1.67,.86,3.52,trim)
 b.box(1.45,-.615,0,1.65,.09,3.63,0x59311f,7)
 for(let i=0;i<9;i++)b.box(.73+i*.112,-.568,0,.003,.003,3.51,0x44281e)
 for(let z of sides){
  b.box(1.64,.67,z*.85,.22,.1,.912,black)
  b.box(1.594,.66,z*.85,.142,.071,.862,wood)
  b.rod([1.512,.657,z*.51],[1.512,.657,z*1.15],.007,gold)
  for(let j=0;j<4;j++)b.box(1.583,.51+j*.036,z*1.35,.03,.013,.14,steel)
 }
 b.box(.973,-.412,0,.062,.25,1.54,black)
 b.box(1.005,-.288,0,.059,.021,1.442,gold,3)
 b.box(.956,-.466,0,.027,.039,1.52,steel)
 b.box(.87,-.535,.84,.43,.102,.36,steel)
 for(let i=0;i<7;i++)b.box(.72+i*.04,-.466,.942,.018,.014,.229,black)
 for(let z of sides){
  b.box(1.76,0,z*1.34,.33,1.88,.146,0x5f563d)
  b.box(1.76,0,z*1.24,.14,1.55,.049,trim)
  b.box(1.72,0,z*1.209,.09,1.6,.021,gold,3)
  b.box(1,0,z*1.5,1.47,1.85,.18,0x573326,7)
  b.box(1.66,.82,0,.4,.18,3.64,wood)
  b.box(1,.98,0,1.6,.39,3.6,trim)
  b.box(1.747,.715,0,.14,.053,3.67,steel,3)
  b.box(1.747,-.493,0,.38,.066,3.68,black)
  let blade=new Batch()
  blade.rod([0,0,0],[0,.38,.173*z],.012,black,3,16)
  blade.rod([0,.28,.12*z],[0,.8,.38*z],.014,black,0,16)
  blade.rod([-.009,.16,.078*z],[-.009,.52,.24*z],.004,steel,3)
  blade.rod([.04,0,0],[-.02,0,0],.041,black,3,24)
  let arm=blade.mesh();arm.position.set(1.77,-.49,.31*z);root.userData.wipers.push(arm);root.add(arm)
  for(let side of sides)for(let top of sides){
   let base=top===1?.543:-.345,x=1.708,k=.653*z+side*.393
   for(let i=0;i<14;i++){
    let theta=i*pi/26,zz=k+Math.sin(theta)*side*.145,yy=base+top*Math.cos(theta)*.145
    b.rod([x,yy,zz],[x,base+.158*top,zz],.019,trim)
    b.rod([x-.022,yy,zz],[x-.022,base+top*Math.cos(theta+pi/26)*.145,k+side*Math.sin(theta+pi/26)*.145],.013,black)
   }
  }
  b.round(1.72,.098,z*1.177,.118,1.26,.17,.05,trim)
  b.round(1.625,.106,z*1.125,.031,1.191,.019,.006,steel,3)
  for(let i=-3;i<=4;i++){
   b.rod([1.629,i*.134,z*1.194],[1.651,i*.134,z*1.194],.014,gold,3,16)
   b.box(1.628,i*.134,z*1.194,.004,.0023,.019,black,0,i*.32)
  }
  b.rod([1.642,-.15,z*1.31],[1.642,.28,z*1.31],.019,gold,3)
  for(let i=-3;i<=4;i++)b.rod([1.585,.15*i,z*1.345],[1.59,.15*i,z*1.345],.0095,steel,3)
 }
 b.round(1.74,.11,0,.126,1.26,.163,.024,trim)
 for(let z of sides){
  b.rod([1.68,-.453,.089*z],[1.68,.711,.089*z],.013,steel,3,14)
  b.rod([1.68,-.481,.063*z],[1.68,-.481,1.231*z],.026,trim,3,18)
  b.rod([1.68,.69,.064*z],[1.68,.69,1.201*z],.024,trim,3,18)
 }
 b.round(1.671,.115,0,.019,1.145,.092,.008,wood,7)
 for(let i=-2;i<=3;i++)b.rod([1.645,.196*i,0],[1.671,.196*i,0],.012,gold,3,18)
 for(let i=0;i<13;i++){
  let z=-.96+i*.16
  b.round(1.57,-.518,z,.196,.047,.14,.014,steel,3)
  for(let j=-3;j<=3;j++)b.box(1.575,-.492,z+j*.017,.148,.004,.009,black)
 }
 for(let i=0;i<3;i++){
  let z=-.829+i*.056
  b.rod([.967,-.332,z],[.915,-.332,z],.023,steel,3,26)
  b.add(polished,.912,-.332,z,.014,.018,.018,[0xe67f35,0xa13927,0x77b25b][i],i===0?2:3)
 }
 
 b.round(1.19,-.51,0,.45,.456,1.57,.073,trim)
 b.round(.992,-.389,-.795,.121,.202,.231,.03,trim)
 b.round(.981,-.414,-.795,.088,.138,.243,.021,steel,3)
 for(let z of sides){
  b.round(1.03,.074,1.408*z,1.075,.946,.06,.029,steel)
  b.round(1.03,.074,1.392*z,1.039,.91,.06,.029,trim)
  for(let j=0;j<12;j++)b.round(1.18,.184+j*.024,1.344*z,.663,.012,.022,.005,black)
  b.round(1.17,-.195,1.33*z,.317,.043,.095,.021,steel,3)
  for(let j of sides)b.rod([1.17+j*.13,-.195,1.34*z],[1.17+j*.13,-.195,1.403*z],.018,gold,3)
 }
 b.round(1.155,-.437,0,.32,.396,1.48,.084,black)
 root.userData.pins=[]
 for(let i=-2;i<=2;i++){
  let z=i*.268,y=-.373,w=i===0?.159:Math.abs(i)===1?.108:.087
  for(let [x,z1,c] of [[.958,w+.018,steel],[.95,w+.012,black],[.941,w+.006,gold]])b.rod([1.01,y,z],[x,y,z],z1,c,3,36)
  let cv=document.createElement('canvas');cv.width=cv.height=384
  let g=cv.getContext('2d');g.translate(192,192)
  let grad=g.createRadialGradient(20,-23,10,0,0,192)
  grad.addColorStop(0,i===0?'#164444':'#fff4c7');grad.addColorStop(1,i===0?'#071414':'#ae976b')
  g.fillStyle=grad;g.fillRect(-192,-192,384,384)
  g.textAlign='center';g.fillStyle=i===0?'#f8daa1':'#122321'
  for(let k=0;k<=50;k++){
   let a=k*.09-2.25;g.save();g.rotate(a)
   if(k>41)g.fillStyle='#bd3a1c'
   g.fillRect(-2,-177,k%5?3:6,k%5?12:29);g.restore()
   if(k%5===0){g.font='bold 21px sans-serif';g.fillText(k*[30,20,2,3,10][i+2],119*Math.sin(a),-119*Math.cos(a)+7)}
  }
  g.font='bold 31px sans-serif';g.fillText(['V','kPa','km/h','°C','A'][i+2],0,74)
  let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  let disk=new T.Mesh(new T.CircleGeometry(w,48),new T.MeshBasicMaterial({map}))
  disk.rotation.y=-pi/2;disk.position.set(.937,y,z);root.add(disk)
  let pin=new Batch()
  pin.box(0,w*.32,0,.007,w*.96,.008,0xe23313)
  pin.ball(0,0,0,.015,.015,.015,gold,3)
  let needle=pin.mesh();needle.position.set(.927,y,z);root.add(needle);root.userData.pins.push(needle)
 }
 b.pole(.972,-.467,.813,.129,.14,black,3,.117,24)
 b.rod([.95,-.422,.813],[.85,-.202,.828],.023,gold,3)
 b.add(polished,.85,-.202,.828,.066,.066,.066,0x992115,3)
 b.rod([.89,-.277,.824],[.899,-.298,.822],.034,black,3,32)
 for(let i=0;i<7;i++){
  let t=i/6
  b.rod([.94-.035*t,-.4+.073*t,.813],[.95-.035*t,-.405+.073*t,.813],.072-.037*t,black,3,32)
 }
 for(let i=0;i<5;i++){
  let z=.78+i*.061
  b.rod([1.36,-.41,z],[1.32,-.41,z],.025,black,0,26)
  b.rod([1.33,-.41,z],[1.27,-.373,z],.007,steel,3,20)
  b.rod([1.27,-.373,z],[1.253,-.365,z],.011,ivory,3,22)
 }
 b.round(1.455,-.45,.917,.228,.269,.431,.04,trim)
 
 for(let i=0;i<6;i++){
  let z=(i-2.5)*.059
  b.rod([1.07,.626,z],[1.23,.626,z],.017,i===3?0x21cd69:0x745335,i===3?2:3,32)
 }
 for(let i=-4;i<=4;i++){
  b.pole(.879,-.495,-.764+i*.041,.017,.132,steel,3,.018,32)
  b.pole(.879,-.427,-.764+i*.041,.016,.025,i%3?black:red,3,.014,32)
 }
 b.box(.879,-.542,-.766,.138,.122,.462,black)
 b.box(1.274,.683,0,.32,.209,.47,trim)
 b.box(1.196,.626,0,.21,.126,.429,black)
 // Enamel identification plates
 function legend(x,y,z,w,h,text){
  let cv=document.createElement('canvas');cv.width=768;cv.height=144
  let g=cv.getContext('2d');g.fillStyle='#153031';g.fillRect(0,0,768,144)
  g.strokeStyle=g.fillStyle='#e6cca0';g.lineWidth=4;g.strokeRect(7,7,754,130)
  g.font='bold 68px sans-serif';g.textAlign='center';g.fillText(text,384,96)
  for(let a of [36,732]){g.beginPath();g.arc(a,72,9,0,pi*2);g.fill()}
  let map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
  let plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
  plate.rotation.y=-pi/2;plate.position.set(x,y,z);root.add(plate)
 }
 legend(1.337,-.351,.903,.323,.053,'0   1   2   3   4')
 legend(1.602,.584,-.716,.42,.086,'SE  •  1926')
 legend(.926,-.39,-.777,.148,.034,'V  •  SYS  •  A')
 root.add(b.mesh());return root
}
export function geom(l){
 let a=stations[l.a],b=stations[l.b],dx=(b[2]-a[2])/l.len,dz=(b[3]-a[3])/l.len,len=l.len-68
 let height=d=>{let u=Math.min(1,Math.max(0,(d-34)/len));return a[4]+(b[4]-a[4])*u*u*(3-2*u)+(l.high?5.5*Math.sin(pi*u)**2:0)}
 return {dx,dz,len,height,angle:-Math.atan2(dz,dx),point:d=>new V(a[2]+dx*d,height(d),a[3]+dz*d)}
}
export function track(l,preview=false){
 let {height:y,angle,point}=geom(l),b=new Batch(),end=l.len-18,spans=Math.round((end-18)/11),step=(end-18)/spans
 for(let i=0;i<spans;i++){
  let a=18+i*step,c=a+step,x=(a+c)/2,h=(y(a)+y(c))/2,A=Math.atan2(y(c)-y(a),step)
  if(l.broken&&i===Math.floor(spans/2)){
   for(let j of sides)b.box(x+j*4,h-1.6,0,4,.42,3.22,steel,3,0,0,j*.68)
   continue
  }
  let slab=(z,dy,w,d,col,type=0)=>b.box(x,h+dy,z,step+.022,w,d,col,type,0,0,A)
  if(l.gap&&i>=l.gap[0]&&i<l.gap[1]){
   b.box(a,(y(a)-3)/2,0,1.45,y(a)+2.37,2.36,0x858783);b.box(a,y(a)-.97,0,2.22,.51,3.61,0x596368);continue
  }
  slab(0,-.58,.52,3.28,preview?0x67efba:0x6b7774,preview?2:0)
  if(preview)continue
  b.box(a,(y(a)-3)/2,0,1.45,y(a)+2.37,2.36,0x858783)
  b.box(a,y(a)-.97,0,2.22,.51,3.61,0x596368)
  for(let j of sides){
   slab(.76*j,-.116,.17,.123,0x60514a,3);slab(.76*j,-.018,.045,.159,0xbac4b8,3)
   slab(1.57*j,-.38,.35,.21,steel,3)
   if(l.high){
    slab(j*1.81,-1.7,.26,.23,red,3);slab(j*1.81,-.42,.23,.28,red,3)
    for(let k=0;k<6;k++)b.rod([a+step*k/6,y(a+step*k/6)-.46-(k%2)*1.23,j*1.81],[a+step*(k+1)/6,y(a+step*(k+1)/6)-.46-((k+1)%2)*1.23,j*1.81],.109,red,3,4)
    slab(j*1.76,.53,.06,.064,ivory)
    for(let k=0;k<5;k++)b.box(a+step*k/5,h+.02,1.76*j,.072,1.03,.072,steel)
   }
  }
  for(let k=0;k<15;k++){let X=a+step*k/15;b.box(X,h+(X-x)*Math.tan(A)-.264,0,.236,.145,2.61,wood,0,0,0,A)}
  if(!l.old&&i%3===0&&a>50&&a<l.len-50){
   let Z=-2.32,Y=y(a)
   b.box(a,Y-.33,-1.95,.41,.32,1.7,steel)
   b.pole(a,Y+3.15,Z,.112,6.94,steel,3,.065)
   b.rod([a,Y+6.25,Z],[a,Y+6.25,.46],.049,steel)
   b.rod([a,Y+5,Z],[a,Y+6.25,-.57],.043,steel)
   b.pole(a,Y+5.87,0,.046,.74,steel)
   for(let i=0;i<4;i++)b.pole(a,Y+5.76+.083*i,0,.102,.046,ivory)
   let e=Math.min(end,a+step*3)
   for(let k=0;k<4;k++){
    let pos=i=>[a+(e-a)*i/4,Y+5.55+(y(e)-Y)*i/4-.32*Math.sin(i*pi/4),0]
    b.rod(pos(k),pos(k+1),.022,black,0,4)
   }
  }
 }
 if(!preview)for(let a of [34,l.len-34]){
  let Y=y(a)
  let footX=a===34?a-14:a+14
  b.box(footX,Y+1.019,-2.71,4.7,.23,6.5,wood)
  for(let u=0;u<8;u++)b.box(footX+(a===34?-1:1)*(.25+u*.646),Y+1.175+.061*u,-3.37,.67,.194,2.84,0xb89970)
  let index0=b.xyz.length
  b.box(a,Y+.44,3.47,28,1.22,3.62,0x93938a,5)
  b.box(a,Y+1.03,3.53,28,.04,3.41,0xac9986,5)
  for(let k=-13;k<14;k++)b.box(a+k,Y+1.052,3.53,.021,.018,3.42,0x625952)
  b.box(a,Y+1.06,1.96,28,.04,.19,0xf5c041)
  for(let i=-2;i<=2;i++){
   b.box(a+i*6,Y+2.72,4.29,.16,3.55,.16,0x1b514b)
   b.box(a+i*6,Y+4.34,3.64,.17,.16,4.28,ivory)
   b.box(a+i*6,Y+4.19,3.12,2.34,.054,.154,0xffcd84,4)
  }
  b.box(a,Y+4.55,3.74,27,.19,4.4,0x27615e,6,.095)
  for(let k=-13;k<=13;k++)b.box(a+k,Y+4.66,3.74,.046,.042,4.44,0x739490,3,.095)
  b.box(a,Y+4.78,1.54,27,.18,.14,ivory)
  b.box(a,Y+4.36,5.94,27,.17,.15,ivory)
  for(let k=-2;k<=2;k++){
   let x=a+6*k
   b.rod([x,Y+3.24,4.29],[x,Y+4.35,2.58],.054,ivory)
   b.rod([x,Y+3.24,4.29],[x,Y+4.26,5.35],.054,ivory)
   b.box(x+1.5,Y+1.53,4.55,2.3,.14,.59,wood)
   b.box(x+1.5,Y+1.85,4.86,2.32,.53,.096,wood)
   for(let j of sides)b.box(x+1.5+j*.88,Y+1.29,4.55,.074,.49,.51,steel)
   b.pole(x+.53,Y+1.31,2.91,.21,.55,0x813829)
   for(let j=0;j<7;j++)b.add(leaf,x+.53+.18*Math.cos(j),Y+1.57+.16*Math.sin(j*1.6),2.91+.14*Math.sin(j),.144,.165,.138,j%2?0xac3d47:0x4b7824)
  }
  for(let k of [-10,-7,-3,2,2.9,7,11])traveler(b,a+k,Y+1.061,2.4+.44*Math.sin(k*30),k+Math.round(l.len))
  for(let idx=index0+2;idx<b.xyz.length;idx+=3){b.xyz[idx]*=-1;b.norm[idx]*=-1}
  b.pole(a,Y+1.37,-1.95,.082,3.1,steel)
  b.round(a,Y+2.79,-1.95,.23,.88,.41,.101,black)
 }
 let mesh=b.mesh();mesh.position.copy(point(0));mesh.position.y=0;mesh.rotation.y=angle
 return mesh
}
// One short length of deck laid under the player's finger. n pieces fill the gap.
export const PIECES=12
export function gapSpan(l){let step=(l.len-36)/Math.round((l.len-36)/11);return [18+l.gap[0]*step,18+l.gap[1]*step]}
export function piece(l,i,ghost){
 let {height:y,angle,point}=geom(l),b=new Batch(),[from,to]=gapSpan(l),w=(to-from)/PIECES,x=from+(i+.5)*w,h=y(x)
 if(ghost){for(let j of sides){b.box(x,h-.05,.76*j,w*.7,.12,.26,0x7a5418,2);b.box(x,h-.3,1.58*j,w*.7,.1,.14,0x7a5418,2)}for(let k=0;k<2;k++)b.box(x+(k-.5)*w*.42,h-.26,0,.3,.08,2.7,0x5c3a10,2)}
 else{
  b.box(x,h-.58,0,w+.02,.52,3.28,0x6b7774)
  for(let j of sides){b.box(x,h-.116,.76*j,w+.02,.17,.123,0x60514a,3);b.box(x,h-.018,.76*j,w+.02,.045,.159,0xbac4b8,3);b.box(x,h-.38,1.57*j,w+.02,.35,.21,steel,3)}
  for(let k=0;k<4;k++)b.box(x+(k-1.5)*w/4,h-.264,0,.236,.145,2.61,wood)
 }
 let mesh=b.mesh();mesh.position.copy(point(0));mesh.position.y=0;mesh.rotation.y=angle;return mesh
}
// Semaphore for the opening. Arm level is stop, arm raised is go.
export function semaphore(l,d,go){
 let {height:y,angle,point}=geom(l),b=new Batch(),h=y(d),z=2.75,A=go?.75:0
 b.box(d,h-.5,2.2,.5,.26,1.7,steel,3);b.pole(d,h+2.6,z,.11,6.4,ivory,3,.08);b.pole(d,h+5.95,z,.1,.34,red,3,.02)
 for(let k=0;k<11;k++)b.box(d,h+.2+k*.45,z+.22,.05,.05,.34,steel)
 b.box(d-.16,h+5.2+Math.sin(A)*1.05,z-Math.cos(A)*1.05,.07,.42,1.75,red,0,-A);b.box(d-.2,h+5.2+Math.sin(A)*1.5,z-Math.cos(A)*1.5,.03,.42,.22,ivory,0,-A)
 b.round(d,h+4.25,z,.42,1.5,.72,.1,black)
 for(let [k,on,c] of [[0,!go,0xff2410],[1,go,0x13ff9a]]){
  b.rod([d-.2,h+4.6-k*.68,z],[d-.32,h+4.6-k*.68,z],.27,black,3,22);b.rod([d-.3,h+4.6-k*.68,z],[d-.35,h+4.6-k*.68,z],.22,on?c:k?0x0d3a30:0x431512,on?2:1,22)
  b.rod([d+.2,h+4.6-k*.68,z],[d+.32,h+4.6-k*.68,z],.27,black,3,22);b.rod([d+.3,h+4.6-k*.68,z],[d+.35,h+4.6-k*.68,z],.22,on?c:k?0x0d3a30:0x431512,on?2:1,22)
 }
 let mesh=b.mesh();mesh.position.copy(point(0));mesh.position.y=0;mesh.rotation.y=angle;return mesh
}
// Fresh fish on the platform, waiting for a freight train.
export function catchOfDay(l,d){
 let {height:y,angle,point}=geom(l),b=new Batch(),h=y(d)+1.05,rnd=random(91)
 for(let k=0;k<17;k++){
  let j=k<12?k%6:k-12+.5,x=d+(j-2.5)*1.36,z=k<12?-3.85-(k>5?1.02:0):-4.4,Y=h+.33+(k<12?0:.72)+.02*rnd()
  b.box(x,Y,z,1.12,.62,.86,k%3?0xb98350:0x2d7f86);b.box(x,Y+.26,z,1.02,.12,.76,0xdfeef0)
  for(let i=0;i<5;i++){b.ball(x-.4+i*.2,Y+.4,z+.1*Math.sin(i*2),.1,.13,.42,[0xc9d8de,0x9fb9c6,0xe08a72][(i+k)%3],3);b.box(x-.38+i*.19,Y+.38,z-.34,.03,.16,.12,0x9fb9c6,3)}
 }
 let mesh=b.mesh();mesh.position.copy(point(0));mesh.position.y=0;mesh.rotation.y=angle;return mesh
}
function traveler(b,x,y,z,seed){
 let rnd=random(76543+seed*1763),coat=[0x944830,0x176366,0x674336,0xd5bd8f,0x29333b][Math.floor(rnd()*5)]
 let size=.88+rnd()*.16,Y=y+size*1.1
 for(let j of sides){
  let X=x+j*.112
  b.rod([X,y+.1,z],[X,Y-.3,z+.03*j],.082,black)
  b.ball(X,y+.081,z-.038,.086,.082,.157,0x45281b)
  b.rod([x+j*.18,Y+.22,z],[x+j*.265,Y-.195,z-.034],.066,coat)
  b.ball(x+j*.265,Y-.23,z-.034,.058,.079,.064,0xbf8864)
 }
 b.pole(x,Y-.04,z,.218,.55,coat,0,.164,10)
 b.ball(x,Y+.19,z,.223,.124,.174,coat)
 b.ball(x,Y+.41,z,.14,.191,.151,0xcb9874)
 b.ball(x,Y+.497,z+.041,.153,.143,.154,0x38231c)
 if(seed%2)b.pole(x,Y+.509,z,.21,.059,0xe7cfa2)
 b.box(x+.31,Y-.464,z,.19,.33,.446,0x663318)
 b.box(x+.31,Y-.463,z,.198,.032,.45,gold)
}
function terrain(b,x,z,r,h,seed,far=false){
 let rnd=random(seed),N=far?25:60,M=far?11:22,g=new T.PlaneGeometry(1,1,N,M),pos=g.attributes.position
 let phi=rnd()*9
 for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){
  let u=j/M,a=i/N*pi*2,R=r*u*(1+.145*Math.sin((2+seed%4)*a+phi)+.091*Math.sin((7+seed%5)*a+phi)+.04*Math.sin(a*13+u*5)+.01*rnd())
  let y=far?h*(.58+.24*Math.cos(a*4+phi)+.27*rnd())*(1-u**1.25)-5:h*(1-Math.max(0,(u-.52)/.38))+.085*rnd()*u+.18*Math.cos(7*a+u*3)*u-3*u**12
  pos.setXYZ(j*(N+1)+i,x+Math.sin(a)*R,y,z+Math.cos(a)*R)
  if(i===N||i===0)pos.setXYZ(j*(N+1)+i,x,pos.getY(j*(N+1)),pos.getZ(j*(N+1)))
 }
 
 g.computeVertexNormals()
 let i0=b.ink.length;b.add(g,0,0,0,1,1,1,0xffffff)
 for(let i=0;i<pos.count;i++){
  let y=pos.getY(i),k=i*4+i0
  let c=new T.Color(far?(y>h*.61?0x83979a:0x365a67):y<1.2?0xe9ca95:y<h*.62?0x867765:0x789444).multiplyScalar(.65+.56*rnd())
  b.ink[k]=c.r;b.ink[k+1]=c.g;b.ink[k+2]=c.b
 }
}
const rock=new T.DodecahedronGeometry(1,0),leaf=new T.IcosahedronGeometry(1,0)
function tree(b,x,y,z,R,rnd,pink){
 b.pole(x,y+R*.41,z,R*.08,R*1.28,0x47382d,0,R*.02,5)
 let c=new T.Color(pink?0xfb9baf:[0x547e29,0x285935,0x87aa36,0x345644][~~(rnd()*4)])
 for(let l=0;l<6;l++){
  let a=l*2.4
  b.rod([x,y+R*.52,z],[x+Math.sin(a)*R*.54,y+R*(1.1+rnd()*.45),z+Math.cos(a)*R*.52],R*.032,wood,0,4)
 }
 for(let i=0;i<56;i++){
  let a=rnd()*6.28,k=rnd()**.5,s=R*(.16+rnd()*.156)
  let X=x+Math.sin(a)*k*R*.72,Y=y+R*(1.65-.76*k+rnd()*.46),Z=z+Math.cos(a)*k*R*.65
  b.add(leaf,X,Y,Z,s,s*.93,s,c.clone().multiplyScalar((1.46-k)*(.79+rnd()*.59)))
  for(let l=0;l<17;l++){
   let ang=l*2.4,h1=rnd()*1.3-.44,f=Math.sqrt(1-h1*h1),px=Math.cos(ang)*f,pz=Math.sin(ang)*f
   let col=c.clone().multiplyScalar((1.51-k+h1*.5)*(.7+rnd()*.83)),v0=b.xyz.length/3
   for(let m=0;m<3;m++){
    let v=m*2.094+ang
    b.xyz.push(X+s*(px+.24*Math.sin(v)),Y+s*(h1+Math.cos(v)*.2),Z+s*(pz+Math.cos(v+ang)*.22))
    b.norm.push(px,h1+.25,pz);b.ink.push(col.r,col.g,col.b,0)
   }
   b.ix.push(v0,v0+1,v0+2)
  }
 }
}
function house(b,x,y,z,w,h,d,rnd,tower=false){
 let roof=[0x9f4028,0x27656a,0x3a495b,0x647780,0xca6443,0x504338][~~(rnd()*6)]
 b.box(x,y+h/2,z,w,h,d,[0xebd3a4,0xebeadd,0xb57e56,0xe2a676,0xbfc6b8][~~(rnd()*5)])
 let style=Math.floor(Math.abs(x*31+z*7))%4
 b.box(x,y+.18,z,w+.32,.52,d+.36,0x545659)
 for(let j of sides){
  if(!tower)b.box(x,y+h+d*.117,z+j*d*.25,w+.75,.26,d*.586,roof,0,j*.45)
  for(let i=0;i<h-1.5;i+=2.65){
   b.box(x,y+i+1.43,z+j*(d/2+.023),w*.78,1.24,.075,0x142e39)
   for(let k=-1;k<=1;k++){
    b.box(x+k*w*.256,y+i+1.45,z+j*(d/2+.084),w*.207,1.06,.06,rnd()>.44?0xf9a251:0x17536c,rnd()>.48?4:1)
   }
   b.box(x+j*(w/2+.044),y+i+1.45,z,.11,1.13,d*.76,0x274655,1)
   for(let n of [-1,1]){
    b.box(x+j*(w*.5+.119),y+i+1.45,z+n*d*.13,.07,1.16,.073,ivory)
    b.box(x+w*.46*n,y+i+1.32,z+j*d*.5,.132,2.6,.137,style===1?wood:ivory)
   }
   b.box(x,y+i+.74,z+j*(d*.5+.14),w*.883,.129,.29,ivory)
   if(style===2||style===0&&i%5.3<.2){
    let Z=z+j*(d*.5+.427)
    b.box(x,y+i+.36,Z,w*.89,.21,.91,0xe9e7d9)
    b.box(x,y+i+1,Z+j*.44,w*.89,.065,.084,steel)
    for(let k=-3;k<=3;k++)b.box(x+k*w*.145,y+i+.68,Z+j*.44,.046,.72,.057,steel)
    if(i>1)b.box(x+w*.24,y+i+.58,Z+j*.29,1.2,.29,.36,0x37653d)
   }else if(style===3){
    b.box(x,y+i+2.18,z+j*(d*.5+.147),w*.93,.14,.46,roof)
   }
   if(i===0){
    for(let k=-4;k<=4;k++)b.box(x+w*.088*k,y+2.223,z+j*(d*.5+.41),w*.089,.13,.98,k%2?roof:ivory,0,.32*j)
    b.box(x,y+1.11,z+j*(d*.5+.138),1.23,2.17,.123,wood)
   }
  }
 }
 b.box(x,y+h,z,w+.49,.32,d+.31,roof)
 if(tower){
  let top=h+y+.26
  if(style===1){
   b.box(x,top+1.19,z,w*.76,2.39,d*.69,ivory)
   b.box(x,top+1.39,z,w*.78,1.14,d*.71,glass,1)
   b.box(x,top+2.43,z,w*.83,.268,d*.8,roof)
   b.pole(x,top+3.82,z,.084,3.6,steel)
   b.pole(x,top+5.62,z,.13,.288,red,2)
  }else if(style===0){
   b.pole(x,top+.94,z,1.2,1.98,0x6e7068,3)
   b.pole(x,top+2.16,z,1.36,.59,roof,3,.16)
  }else{
   b.box(x+w*.14,top+.772,z-.11,w*.56,1.55,d*.57,0xb0a786)
   for(let k=0;k<4;k++)b.box(x+w*.14,top+1.59,z-1+k*.55,w*.53,.092,.19,steel)
   for(let j of sides)b.box(x,top+.234,z+d*.481*j,w,.51,.24,0xf0ead5)
  }
 }else{
  b.box(x+w*.26,y+h+.84,z-d*.18,.82,2,.81,steel)
  b.box(x,y+h+d*.232,z,w+.91,.24,.34,0x594035)
 }
}
function beacon(b,x,y,z){
 b.pole(x,y+10,z,3.03,20,ivory,0,1.85,22)
 for(let i of [6,14])b.pole(x,y+i,z,3.19-i*.059,3.1,red,0,3.01-i*.059,22)
 b.pole(x,y+20,z,2.93,.66,steel,3,2.93,24)
 b.pole(x,y+22,z,1.76,3.5,0xffcd83,2,1.76,16)
 b.pole(x,y+24.45,z,2.66,2.18,red,3,.19,24)
 b.pole(x,y+26,z,.128,2.45,black)
 for(let i=0;i<12;i++){
  let a=i*pi/6;b.pole(x+Math.sin(a)*1.82,y+22,z+Math.cos(a)*1.82,.107,3.51,steel)
 }
}
function clockhouse(b,x,y,z,stage){
 let h=9+stage*4.5,cream=0xf2d9a6,roof=0x247169
 b.box(x,y+h/2,z,4.72,h,4.5,0xab5138)
 for(let d of sides)for(let e of sides)b.box(x+2.29*d,y+h*.5,z+2.21*e,.38,h,.37,cream)
 for(let j=0;j<h-3;j+=3){
  for(let d of sides)for(let k=-1;k<=1;k++){
   b.box(x+1.14*k,y+j+1.4,z+2.27*d,.68,1.58,.13,glass,1)
   b.box(x+2.36*d,y+j+1.4,z+k*1.14,.13,1.58,.68,glass,1)
  }
  b.box(x,y+j+.13,z,4.94,.24,4.79,cream)
 }
 b.box(x,y+h,z,5.51,.39,5.29,roof)
 b.box(x,y+h+2,z,4.8,4.1,4.8,cream)
 for(let side=0;side<4;side++){
  let a=pi*.5*side
  let point=(r,dy,du)=>[x+r*Math.cos(a)+du*Math.sin(a),y+h+2+dy,z+r*Math.sin(a)-du*Math.cos(a)]
  for(let [r,s,col,k] of [[2.5,1.87,steel,3],[2.55,1.65,ivory,4]])b.rod(point(2.29,0,0),point(r,0,0),s,col,k,40)
  for(let j=0;j<12;j++)b.rod(point(2.55,1.42*Math.cos(j*pi/6),1.42*Math.sin(j*pi/6)),point(2.574,1.42*Math.cos(j*pi/6),1.42*Math.sin(j*pi/6)),.084,black)
  b.rod(point(2.617,0,0),point(2.617,.938,.59),.091,black)
  b.rod(point(2.62,0,0),point(2.62,-.76,.47),.11,black)
  b.rod(point(2.623,0,0),point(2.65,0,0),.146,red,3)
 }
 for(let k=0;k<3;k++)b.box(x,y+h+4+k*.24,z,5.03+k*.37,.27,5.03+k*.37,roof)
 b.pole(x,y+h+6.4,z,3.53,3.8,roof,3,1.11,8)
 b.pole(x,y+h+8.96,z,.88,1.32,0xf5ce91,4,.88,8)
 b.pole(x,y+h+10,z,1.51,1.4,roof,3,.11,8)
 b.pole(x,y+h+11.29,z,.11,2.52,steel,3)
 b.ball(x,y+h+12.62,z,.36,.36,.36,gold,3)
}
function fair(b,x,y,z,stage){
 let r=6+stage*2.15,H=y+r+3
 for(let k of sides){
  for(let j of sides)b.rod([x+j*3.65,y,z+k*2.5],[x,H,z+k*1.71],.254,0x277674,3,12)
  let pattern=[red,ivory,0x334765,0xdb8628,0x267361]
  for(let i=0;i<32;i++){
   function pt(j,u=1){return [x+Math.cos(j*pi/16)*r*u,H+Math.sin(j*pi/16)*r*u,z+1.18*k]}
   b.rod(pt(i),pt(i+1),.123,ivory,3,8)
   b.rod(pt(i,.89),pt(i+1,.89),.079,red,3,8)
   b.rod(pt(i),pt(i+1,.89),.06,ivory)
   b.rod(pt(i,.89),pt(i,.13),.037,steel)
   let [X,Y,Z]=pt(i)
   b.ball(X,Y,Z,.156,.156,.156,0xffc05c,4)
   if(k>0&&!(i%2)){
    b.rod([X,Y,z-1.25],[X,Y,z+1.25],.088,steel)
    b.box(X,Y-.98,z,1.56,1.64,1.61,pattern[(i/2)%5])
    b.box(X,Y-.73,z,1.615,.78,1.645,glass,1)
    b.box(X,Y-.206,z,1.78,.135,1.74,ivory)
   }
  }
 }
 b.rod([x,H,z-2],[x,H,z+2],1.42,red,3,24)
 b.rod([x,H,z-2.1],[x,H,z+2.1],.97,gold,3,24)
}
function peak(b,x,y,z,stage){
 for(let i=0;i<3+stage;i++){
  let size=6.5-i*.71,h=y+i*3.33
  b.box(x,h+1.52,z,size*.66,3.07,size*.66,red)
  b.box(x,h+1.6,z,size*.68,1.62,size*.68,0xffc16b,4)
  for(let a of sides)for(let j=-2;j<=2;j++){
   b.box(x+j*size*.16,h+1.48,z+a*size*.34,.16,2.54,.26,wood)
   b.box(x+a*size*.34,h+1.48,z+j*size*.16,.26,2.54,.16,wood)
  }
  for(let j=0;j<6;j++)b.box(x,h+2.43+j*.21,z,size*(1.05-.091*j),.25,size*(1.05-.091*j),j===0?gold:0x315452,3)
 }
 b.pole(x,y+12+stage*3.33,z,.254,5.6,gold,3,.11)
 for(let j=0;j<5;j++)b.pole(x,y+11.1+stage*3.33+j*.66,z,.83-j*.14,.23,gold,3)
}

export function island(i,stage){
 let b=new Batch(),rnd=random(17+i*926),[,,x,z,y]=stations[i],h=y+1.56
 terrain(b,x,z,23,h,i+2)
 harbor(b,i,x,z,h,random(i+477),stage)
 for(let j=0;j<64;j++){
  let a=rnd()*6.28,d=13+rnd()*9,s=.5+rnd()*2.1
  b.add(rock,x+Math.sin(a)*d,(h-.45)*Math.max(.06,1-(d-13)*.12),z+Math.cos(a)*d,s,s*.67,s*.91,new T.Color(0x8b8273).multiplyScalar(.41+rnd()*.83))
 }
 for(let j=0;j<32;j++){
  let a=rnd()*6.28,d=9+rnd()*5
  if(stage>0&&(Math.abs(Math.cos(a)*d)<2.2||Math.abs(Math.cos(a)*d-10*stations[i][5])<2.4))continue
  tree(b,x+Math.sin(a)*d,h-.94,z+Math.cos(a)*d,1.9+rnd()*2.25,rnd,(i+j*2)%7<2)
 }
 for(let j=0;j<6;j++){
  let X=x+j%3*6.3-6.3,Z=z-4.8+Math.floor(j/3)*9.6
  if(j===1&&(i===4||i===0))beacon(b,X,h,Z)
  else if(j===1&&i===1)clockhouse(b,X,h,Z,stage)
  else if(j===1&&i===5)peak(b,X,h,Z,stage)
  else house(b,X,h,Z,4.3+rnd(),3+rnd()*3+stage*(1+rnd()*6),4+rnd(),rnd,stage>0&&j%3!==0)
 }
 if(stage>0){
  let sign=stations[i][5]
  b.box(x,h*.5,z+sign*14,31,h,11.45,0x756655)
  for(let j=0;j<4;j++){
   let X=x+(j-1.5)*7.6,Z=z+sign*15.77
   if(j===i%4){
    b.pole(X,h+.52,Z,2,.66,ivory,0,1.96,20)
    b.pole(X,h+.89,Z,1.72,.23,0x288189,1,1.72,20)
    b.pole(X,h+2,Z,.26,3,0x99643b)
    b.ball(X,h+3.6,Z,.64,.64,.64,gold,3)
    tree(b,X-2.55,h,Z+2,2.1,rnd,true)
   }else house(b,X,h,Z,5.1,5+stage*rnd()*8,5.51,rnd,j%2===0||stage===2)
  }
  // Waterfront street and the paved lane between the old houses.
  for(let k of [0,1]){
   let Z=z+sign*10.23*k
   b.box(x,h+.383,Z,33,.2,3.54,0x675f59)
   for(let u of sides)b.box(x,h+.493,Z+u*1.61,33,.08,.289,0xc6bb97)
   for(let n=-6;n<=6;n++)b.box(x+n*2.51,h+.493,Z,1.11,.028,.089,ivory)
   for(let n=-2;n<=2;n++){
    let X=x+n*7.18
    b.pole(X,h+2.18,Z-1.31,.058,3.4,black)
    b.pole(X,h+3.93,Z-1.31,.183,.31,0xffbb66,4)
    b.pole(X,h+4.17,Z-1.31,.294,.18,black,0,.02)
   }
  }
 }
 if(stage>1)for(let j of sides){
  b.box(x+14*j,h/2,z,8.97,h,18.48,0x676454)
  for(let k of sides){
   let X=x+14*j,Z=z+5.36*k,H=7+rnd()*19
   if(k===j){
    house(b,X,h,Z,5.3,H*.68,5.6,rnd,true)
    house(b,X-.5,h+H*.68+.33,Z,4.1,H*.38,3.85,rnd,true)
   }else if((i+j+1)%3===0){
    b.pole(X,h+5.4,Z,2.5,11,ivory,0,2.53,20)
    for(let f=0;f<4;f++)b.pole(X,h+1.81+f*2.63,Z,2.61,1.39,glass,1,2.61,20)
    b.pole(X,h+11.84,Z,2.89,2,red,3,.4,20)
   }else house(b,X,h,Z,5.8,H,5.4,rnd,true)
  }
  b.box(x+j*17.81,h+.23,z,1.45,.51,18.65,wood)
  for(let k=-4;k<=4;k++)b.pole(x+j*18.42,h+.99,z+2.2*k,.06,1.07,ivory)
  b.box(x+j*18.42,h+1.51,z,.095,.096,17.78,ivory)
 }
 return b.mesh()
}
export function vistas(){
 let b=new Batch(),rnd=random(431)
 for(let j=0;j<3;j++){
  let N=600,M=18,g=new T.PlaneGeometry(1,1,N,M),pos=g.attributes.position
  for(let i=0;i<=N;i++)for(let k=0;k<=M;k++){
   let u=k/M,a=i/N*2*pi,q=a+j*2.8,base=780+j*430
   let h=57+54*j+36*Math.sin(q*5)+24*Math.cos(q*7)+17*Math.sin(q*15)+8*Math.sin(q*35)+4*Math.cos(q*77)
   let r=base+u*215+Math.sin(q*8)*52+18*Math.sin(q*38+u*3)+4*rnd()
   let y=(h+24*Math.sin(a*25+u*3)+5*rnd())*Math.pow(Math.sin(pi*u),1.35)-14
   pos.setXYZ(k*(N+1)+i,Math.sin(a)*r,y,Math.cos(a)*r)
  }
  g.computeVertexNormals()
  let first=b.ink.length
  b.add(g,0,0,0,1,1,1,[0x315450,0x3d5668,0x657286][j])
  for(let k=0;k<pos.count;k++){
   let y=pos.getY(k),x=pos.getX(k),z=pos.getZ(k)
   let f=.38+y*.007+.31*Math.sin(x*.055+z*.038)+.3*rnd()
   for(let u=0;u<3;u++)b.ink[first+k*4+u]*=Math.max(.15,f)
  }
 }
 for(let [x,z] of [[-127,167],[-15,-118],[306,-264],[-325,-276],[89,212]]){
  terrain(b,x,z,28,6,~~(x+901))
  terrain(b,x+(z>0?16:-14),z+18,13+Math.abs(x%15),3+Math.abs(x%6),~~(x+311))
  for(let j=0;j<17;j++)tree(b,x+rnd()*21-10,5,z+rnd()*17-9,2+rnd()*5,rnd,j%5===0)
  if(x===-127||x===306)beacon(b,x+6,6,z-7)
 }
 return b.mesh()
}
function harbor(b,i,x,z,h,rnd,stage){
 let [ox,oz]=[[9,24],[-7,26],[13,33],[24,-4],[-6,-28],[-14,-22],[-26,3]][i],X=x+ox,Z=z+oz
 let radius=[24,22,34,23,26,31,26][i],H=2.6+(i===5?9:0)
 terrain(b,X,Z,radius,H,77+i)
 if(i===2||i===5||i===4)terrain(b,X+ox*.92,Z+oz*.82,radius*.84,H+6+i*.47,162+i)
 for(let j=0;j<38;j++){
  let a=rnd()*6.28,d=radius*(.72+rnd()*.31),s=.47+rnd()*2.58
  b.add(rock,X+Math.sin(a)*d,1-rnd(),Z+Math.cos(a)*d,s,s*.77,s,new T.Color(0x978575).multiplyScalar(.54+rnd()*.79))
 }
 for(let j=0;j<12;j++){
  let a=rnd()*6.28,d=radius*(.34+rnd()*.21)
  tree(b,X+Math.sin(a)*d,H-.35,Z+Math.cos(a)*d,2.65+rnd()*3.63,rnd,i%2===1&&j<6)
 }
 if(i===2)fair(b,X,H,Z,stage)
 else if(i===6){
  for(let k of sides){
   let x0=X+k*3.24
   b.pole(x0,H+4+stage,Z,2.92,8+stage*2,0xcee4d9,3,2.92,22)
   b.pole(x0,H+9.43+stage*2,Z,3.11,3.1,0x358184,3,.54,22)
   for(let a=1;a<8+stage*2;a+=2)b.pole(x0,H+a,Z,2.967,.13,steel,3,2.967,24)
  }
 }else if(i===3){
  b.pole(X,H+10,Z,1.15,21,ivory,3,.46,18)
  b.rod([X,H+21,Z-2],[X,H+21,Z+1.86],.85,steel,3,20)
  for(let a=0;a<3;a++){
   let u=a*2*pi/3+.43
   b.rod([X,H+21,Z+1.87],[X+Math.cos(u)*12,H+21+Math.sin(u)*12,Z+1.87],.29,ivory,3)
   b.rod([X+Math.cos(u)*12,H+21+Math.sin(u)*12,Z+1.87],[X+Math.cos(u)*14,H+21+Math.sin(u)*14,Z+1.87],.23,red,3)
  }
  b.ball(X,H+21,Z+1.99,.81,.81,.88,ivory)
 }else for(let j=-1;j<=1;j++)house(b,X+j*6.2,H,Z,5,4+rnd()*5+stage,6,rnd,false)
 let sign=i%2?1:-1
 for(let j=0;j<2;j++){
  let u=X+sign*(radius*.88+j*6)
  b.box(u,1.64,Z,6.2,.58,21,0x975f39)
  for(let k=-2;k<=2;k++)for(let v of sides)b.pole(u+v*2.7,.65,Z+4.8*k,.25,3.47,0x4e3e2d)
  for(let k=0;k<=3+stage*4;k++)b.box(u+rnd()*3-1.5,2.56,Z+8-1.58*k,1.43,1.22,1.24,0xb8824f)
 }
 if(stage){
  let u=X+sign*(radius*.88+5.3)
  b.box(u,10,Z,1.67,18,1.67,0xeb9137)
  b.box(u+sign*4,18,Z,22,.46,1.23,0xe5a737)
  for(let k=-6;k<=14;k++){
   b.rod([u+k*sign,18,Z],[u+(k+.5)*sign,19,Z],.076,0xd89b36)
   b.rod([u+(k+.5)*sign,19,Z],[u+(k+1)*sign,18,Z],.076,0xd89b36)
  }
  b.box(u+sign*4.5,19,Z,21,.121,.67,0xeb9137)
  for(let k=0;k<8;k++)b.box(u,2+k*2,Z,1.86,.124,1.98,steel)
  b.box(u-sign*5.75,17.4,Z,2.66,1.7,2.31,black)
  b.rod([u,22,Z],[u+sign*13,18,Z],.14,black)
  b.rod([u+sign*11,18,Z],[u+sign*11,7,Z],.086,black)
  b.box(u,20,Z,1.48,5,1.48,0xd98b2c)
  b.box(u+sign*1.9,16,Z,3.33,1.92,2.22,ivory)
 }
}
export function boat(i){
 let b=new Batch(),color=[red,0x057578,0x125463,0xc68031][i%4]
 b.ball(0,.44,0,5.75,.99,1.74,color)
 b.ball(0,.865,0,5.67,.68,1.765,ivory)
 b.box(0,1.46,0,7,.25,2.39,wood)
 b.box(-1,2.28,0,2.22,1.61,2.07,ivory)
 b.box(-1,2.59,0,2.32,.61,2.12,glass,1)
 b.box(-1,3.15,0,2.63,.14,2.45,color)
 b.pole(1,3.48,0,.072,5.87,black)
 b.rod([1,5.95,0],[4.14,1.48,0],.029,steel)
 b.box(1.67,5.92,0,1.36,.72,.031,red)
 for(let z of sides)for(let k=-1;k<=1;k++)b.rod([k*1.48,1.11,z*1.74],[k*1.48,1.02,z*1.84],.29,black)
 return b.mesh()
}
export function spray(){
 let b=new Batch(),rnd=random(72)
 for(let i=0;i<860;i++){
  let a=rnd(),s=.006+rnd()*.029
  b.add(leaf,11.1-a*15,Math.sin(pi*a)*rnd()**3*1.13,((i%2)*2-1)*(1.24+rnd()*a*3.23),s*1.25,s*.94,s,0xc4e5eb)
 }
 return b.mesh()
}
export function flight(){
 let b=new Batch(),rnd=random(781)
 for(let i=0;i<11;i++){
  let x=(rnd()-.5)*41,y=rnd()*7,z=rnd()*27,tilt=Math.sin(i*1.68)*.39
  b.ball(x,y,z,.35,.092,.117,ivory)
  b.ball(x+.25,y+.054,z,.118,.114,.112,ivory)
  b.box(x+.38,y+.046,z,.148,.044,.058,gold)
  for(let j of sides){
   let last=[x,y,z]
   for(let k=0;k<5;k++){
    let u=(k+1)/5,X=x+.136*Math.sin(u*4),Y=y+.213*Math.sin(u*3.4)+tilt*u,Z=z+u*j
    let m=b.xyz.length/3
    let a=[last[0]-.24*(1-u+.15),last[1],last[2]],d=[X-.24*(1-u),Y,Z]
    for(let pt of [last,[X,Y,Z],a,d]){
     b.xyz.push(...pt);b.norm.push(0,1,.14*j)
     b.ink.push(...(k===4?[.031,.033,.045,0]:[.88,.86,.8,0]))
    }
    b.ix.push(m,m+1,m+2,m+2,m+1,m+3)
    last=[X,Y,Z]
   }
  }
 }
 return b.mesh()
}
