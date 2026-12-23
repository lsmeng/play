import * as T from './three.core.js'
import {batch,wood,oak,iron,brick,paper,slate,copper} from './build.mjs'
import {rand,weather} from './game.mjs'
const pi=Math.PI
const brass=0xbf8246,canvas=0xd9c8aa,red=0xb32021
export function works(root,mat,glow,cloud,aura){
 let hubs=[],list=[],motions=[],last=-1,now=0
 const dyn=(group,m,f)=>{
 let g=new T.Group();group.add(g)
 let a=batch(g,m);f(a);a.finish()
 return g
 }
 for(let c=0;c<12;c++){
 let g=new T.Group();root.add(g);hubs.push(g)
 let a=batch(g,mat),b=batch(g,glow),{box,cone,beam}=a
 let anim=f=>motions.push({c,f}),center=(c%3-1)*23
 function banner(x,z,y,h,white=false){
 cone(x,y+h/2,z,.093,.065,h,oak,8)
 cone(x,y+h+.27,z,.21,.018,.44,brass,8)
 box(x,y+h-.3,z,2.4,.09,.11,brass)
 box(x,y+h-2.08,z,1.96,3.5,.097,white?paper:red)
 for(let j of [-1,1]){
 box(x+j*.8,y+h-2.06,z+.07,.054,3.51,.065,brass)
 box(x+j*.48,y+h-4,z,.95,.71,.08,white?paper:red,j*.26)
 }
 box(x,y+h-1.89,z+.096,.89,.89,.08,white?red:canvas,.785)
 }
 function crate(A,x,y,z,w){
 A.box(x,y,z,w,w*.96,w,wood)
 for(let k of [-1,1]){
 A.box(x+k*w*.39,y,z,.08,w,w+.06,iron)
 A.box(x,y+k*w*.38,z,w+.02,.1,w+.04,oak)
 }
 A.box(x,y+w*.5,z,w+.03,.11,w+.02,paper)
 }
 function jetty(x,z,w,d){
 box(x,1.06,z,w,.54,d,oak)
 for(let j=0;j<w/.5;j++)box(x-w*.5+j*.5+.23,1.37,z,.47,.08,d,.5>rand(j,c)?wood:0x9a765c)
 for(let j of [-1,1])for(let k of [-1,1]){
 let X=x+j*(w/2-.18),Z=z+k*(d/2-.18)
 cone(X,.86,Z,.18,.18,2.55,oak);cone(X,2.18,Z,.19,.19,.16,paper)
 }}
 function lantern(x,y,z){
 b.cone(x,y,z,.23,.28,.68,0xffb044,6);cone(x,y+.5,z,.44,.035,.39,iron,6)
 }
 function truss(x,z,h,w=2){
 for(let j of [-1,1])box(x+j*w,1+h*.5,z,.44,h,.55,oak)
 for(let k=0;k<4;k++){
 for(let j of [-1,1])beam(x+j*w,1+k*h/4,z,x-j*w,1+(k+1)*h/4,z,.25,wood)
 box(x,1+h*(k+1)/4,z,w*2+.7,.22,.72,iron)
 }
 box(x,h+1.22,z,w*2+1,.19,1,paper)
 }
 function cart(x,y,z){
 let g2=dyn(g,mat,A=>{
 for(let j of [-1,1]){
 A.box(0,.18,j*.72,4.3,.2,.16,iron)
 A.box(2.2,.36,j*.72,.83,.18,.16,iron,.51)
 for(let k of [-1,1])A.box(k*1.27,.36,j*.72,.2,.54,.16,oak)
 }
 A.box(0,.56,0,3.58,.22,1.76,wood)
 for(let j=-1;j<2;j++)crate(A,j*1.11,1.22,0,1.06)
 crate(A,.44,2.3,0,1.07)
 })
 g2.position.set(x,y,z);return g2
 }
 if(c===0){
 for(let j of [-1,1]){banner(j*2.63,-7.86,1.4,5.4);lantern(j*2,2.97,-6)}
 }
 if(c===1){
 let sled=cart(14,.18,1);cart(-17,.18,-2)
 for(let j=0;j<15;j++){
 let x=rand(j,77)*70-35,z=rand(j,42)*9-5
 box(x,.31,z,2+rand(1,j)*4,.5,1.4,paper,.15,rand(j,19)*3,.1)
 }
 for(let x of [-29,20]){jetty(x,-5,5,7);banner(x,-5,1.4,5.6)}
 anim((s,t)=>{let v=s.task;sled.position.x=21-(v?.picks.length||1)*1.08+Math.sin(t*.25)*.45})
 }
 if(c===2){
 for(let x of [-24,-3,19]){
 for(let k of [-1,1]){box(x+k*1.94,4.24,-8.1,.18,6.1,.2,oak);lantern(x+k*1.94,7.5,-8.1)}
 box(x,6,-8.1,4,2.4,.11,paper)
 box(x,6,-8,1.7,.53,.14,red);box(x,6,-8,.53,1.8,.14,red)
 for(let k of [-1,1])box(x+k*.86,2.6,-8.1,.28,3.48,.24,wood,k*.93)
 }
 }
 if(c===3){
 for(let x of [-14,14]){
 jetty(x,-5.4,9,7);truss(x-1,-6.7,12)
 beam(x-2,10,-6.7,x+4,16,-5,.49,oak)
 beam(x-3,13,-6.7,x+4,16,-5,.48,wood)
 beam(x+4,16,-5,x+4,5,-5,.083,iron)
 crate(a,x+4,4.1,-5,1.94)
 for(let k=0;k<3;k++)crate(a,x-2+k*1.69,2.26,-4,1.5)
 }}
 if(c===4){
 for(let x of [-28,-17,8,20]){
 banner(x,-7.83,1.45,10)
 for(let j=0;j<3;j++){
 let X=x+j*1.37,Z=-9
 box(X,2.74,Z,1.2,2.6,1,0x552b29)
 box(X,4.15,Z,1.39,.23,1.11,paper)
 box(X,3.12,Z+.51,.82,.16,.05,iron)
 box(X,2.57,Z+.52,.62,.44,.05,brass)
 }}
 }
 if(c===5){
 for(let x of [-15,15]){
 jetty(x,-5.4,11,6)
 for(let j of [-1,1])truss(x+j*4.72,-5,10,.66)
 box(x,11,-5,12,.56,1.66,wood);box(x,11.4,-5,12,.29,2,paper)
 for(let k=-1;k<=1;k++){
 let bell=dyn(g,mat,A=>{
 A.cone(0,-.4,0,.2,.2,.82,iron)
 const profile=[[.81,.24],[1.01,.6],[1.29,.74],[1.92,.8],[2.33,.86],[2.57,.99],[2.81,1.23],[2.94,1.3],[3.06,1.25]]
 for(let h=1;h<profile.length;h++){
 const [top,r]=profile[h-1],[low,b]=profile[h]
 A.cone(0,-(top+low)/2,0,b,r,low-top,h===7?0xe5a851:brass,32)
 }
 for(let y of [1.31,2.25,2.36])A.cone(0,-y,0,y<2?.77:.9,y<2?.77:.9,.063,0xe8b166,32)
 A.cone(0,-3.08,0,1.1,1.1,.04,0x291a18,32)
 A.cone(0,-3.21,0,.12,.12,.42,iron)
 A.cone(0,-3.47,0,.22,.26,.27,iron)
 })
 bell.scale.setScalar(1-k*.12)
 bell.position.set(x+k*2.97,10.92,-5)
 anim((s,t)=>bell.rotation.z=Math.sin(t*2.6+k)*(.09+(s.task?.picks.at(-1)===k+1?.45:0)))
 }
 }}
 if(c===6){
 for(let j of [-1,1]){
 for(let i=0;i<9;i++){
 let x=j*(5+i*3.1)
 box(x,3.16,-8.7,3.04,4.47,2,slate)
 box(x,5.83,-8.7,1.6,1.1,2.07,slate);box(x,6.47,-8.7,1.7,.23,2.27,paper)
 if(i%3===0){cone(x,5,-9,2.2,2,10,0x69696b,10);cone(x,12,-9,2.72,.07,4.55,brick,10);banner(x+1,-6.8,3,8)}
 }}
 for(let k=0;k<3;k++){
 let rock=dyn(g,glow,A=>A.cone(0,0,0,.61,.36,.98,0xff6222,9))
 anim((s,t)=>{let u=(t*.24+k/3)%1;rock.position.set(-14+k*14+5*u,5+Math.sin(u*pi)*17,-47+42*u)})
 }
 }
 if(c===7){
 for(let j of [-1,1]){
 truss(j*29,-9.8,19);truss(j*28,8.5,11)
 for(let k of [-1,1])beam(-29,19+k,-9,29,19+k,-9,.093,iron)
 let lift=dyn(g,mat,A=>{
 for(let k of [-1,1]){A.box(k*1.75,-2,0,.09,4,.15,iron);crate(A,k*.78,-3,0,1.55)}
 A.box(0,-4,0,4,.35,2.6,wood)
 })
 anim((s,t)=>lift.position.set(j*(12+Math.sin(t*.18)*8),18,-9))
 }}
 if(c===8){
 for(let j of [-1,1]){
 let spot=new T.SpotLight(0xffcf89,1100,42,.24,.56,1.45)
 spot.position.set(j*20,16,-16);g.add(spot,spot.target);spot.castShadow=false
 anim((s,t)=>spot.target.position.set(12*Math.sin(t*.62)+j*14,0,3))
 }}
 if(c===9){
 for(let j=0;j<14;j++){
 let x=(j<7?-22:19)+rand(31,j)*9-5,z=-14-rand(j,55)*5
 let f=new T.Sprite(new T.SpriteMaterial({map:aura,color:0xff5408,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));g.add(f)
 let soot=new T.Sprite(new T.SpriteMaterial({map:cloud,color:0x3e393e,transparent:true,depthWrite:false}));g.add(soot)
 anim((s,t)=>{f.position.set(x,10+Math.sin(6*t+j),z+4);f.scale.set(7,16+Math.sin(j+4*t)*5,1)
 let u=(t*.18+j/14)%1;soot.scale.setScalar(4+u*15);soot.position.set(x+u*9,11+u*18,z);soot.material.opacity=(1-u)*.7})
 }}
 if(c===10){
 for(let x of [-23,21]){
 jetty(x,-4.5,13,9)
 for(let j of [-1,1]){
 box(x+1.82*j,3.65,-5,6,.25,6,canvas,-j*.91)
 banner(x+j*4.52,-1.7,1.48,7,true)
 }
 box(x,2.54,-2,5,.22,1.36,oak);lantern(x,3,-2)
 }}
 if(c===11){
 for(let x of [-19,19]){
 for(let k of [-1,1])truss(x+k*3,0,9,.73)
 box(x,10,0,9,.5,1,oak)
 for(let j=0;j<8;j++)box(x,1+j*.49,0,5.3,.44,.3,wood)
 for(let j of [-1,1]){
 cone(x+j*1.5,6,0,.09,.09,8,iron);lantern(x+j*3,10.7,0)
 }
 }}
 a.finish();b.finish(false)
 }
 return (s,t,home)=>{
 let i=home?0:s.c
 if(last!==i){hubs.forEach((h,k)=>h.visible=i===k);last=i}
 for(let m of motions)if(m.c===i)m.f(s,t)
 }
}
