import {exhibit} from './evidence.js'
import {armillary,spin} from './first.js'
import {B,R,cell,rails} from './gravity.js'
import {buildArt} from './art.js'
import * as T from 'three'
import {blocks,mirrors,faces,force,trace} from './rules.js'
import {M,V,PI,tau,mesh,box,disc,lathe,ring,band,sphere,line,group,gear,around,bake,print,dial,screw,ticks,leaf,text,rng} from './shop.js'
export {V,PI,tau}
const {sin,cos}=Math
export const fq=faces.map(([n,u,v])=>new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(...u),V(...v),V(...n))))
export const G=.67
function rosette(p,r,z,n){
 around(p,n,r,z,(a,j)=>{
  leaf(a,M.gold,0,0,0,.085,.18,.016)
  if(j%2===0)sphere(a,M.jade,0,0,.02,.028)
 })
}
function circle(p,r=2.62){
 const {brass,black,bronze,gold,walnut,dark}=M
 lathe(p,walnut,0,0,0,[[0,-.83],[r-.11,-.83],[r,-.74],[r,-.27],[r-.06,-.18],[0,-.18]],128)
 for(let h of [-.71,-.61,-.32,-.27])ring(p,h===-.61?bronze:brass,0,0,h,r,.033)
 around(p,32,r,-.48,(a,j)=>{box(a,j%4?black:brass,0,0,0,j%4?.038:.28,.045,.23,0)})
 disc(p,dark,0,0,-.13,r-.04,.14)
 band(p,bronze,0,0,-.02,r-.13,.25,.19)
 ring(p,gold,0,0,.08,r-.045,.028)
 ring(p,black,0,0,.07,r-.18,.035)
 ring(p,brass,0,0,.1,r-.222,.022)
 ticks(p,r-.112,.081,192,.7)
 around(p,12,r-.11,.097,(a,j)=>screw(a,0,0,j/500,.056),PI/12)
}
function frame(p,w,h,m=M.walnut){
 box(p,m,0,0,-.46,w,h,.79,.14)
 box(p,M.bronze,0,0,-.63,w+.04,h+.04,.079,.036)
 box(p,M.dark,0,0,-.062,w-.32,h-.32,.089)
 for(let j of [-1,1]){
  box(p,M.gold,0,j*(h/2-.18),-.025,w-.32,.035,.043)
  box(p,M.gold,j*(w/2-.18),0,-.025,.035,h-.32,.043)
  for(let k of [-1,1]){
   let a=group(p,j*(w/2-.18),k*(h/2-.18),0)
   box(a,M.brass,-j*.23,0,0,.78,.26,.09)
   box(a,M.brass,0,-k*.23,0,.26,.78,.086)
   screw(a,0,0,.05,.088);screw(a,0,-k*.48,.05,.051);screw(a,-j*.48,0,.05,.051)
  }
 }
}
function bolt(p,x,y,z,r){
 disc(p,M.black,x,y,z,r,.1);disc(p,M.brass,x,y,z+.06,r*.87,.13)
 ring(p,M.gold,x,y,z+.13,r*.68,.018);screw(p,x,y,z+.13,r*.42)
}
function starfield(p){
 print(p,0,0,.002,4.78,4.78,(c,W)=>{
  let rand=rng();c.translate(W/2,W/2);c.strokeStyle='#d7b772';c.fillStyle='#f4d397';c.lineWidth=1.5
  for(let j=0;j<32;j++){let a=j*PI/16;c.beginPath();c.arc(115*sin(a),115*cos(a),W*.265,0,tau);c.stroke()}
  for(let j=0;j<1500;j++){
   let a=rand()*tau,r=rand()**.5*W*.493
   c.globalAlpha=.25+rand()*.75;c.beginPath();c.arc(r*sin(a),r*cos(a),rand()*2.3,0,tau);c.fill()
  }
 })
}
function badge(p,tick,i,s){
 let a=group(p,0,0,0);a.userData.live=true
 box(a,M.black,0,0,0,1.59,2.11,.18,.086);box(a,M.brass,0,0,.093,1.52,2.05,.08)
 box(a,M.dark,0,0,.132,1.43,1.96,.04)
 ring(a,M.gold,0,.29,.17,.498,.021)
 around(a,16,.4,.18,(b,j)=>box(b,M.brass,0,0,0,.022,j%4?.1:.2,.03,0))
 ring(a,M.gold,0,.29,.16,.2,.03)
 sphere(a,M.jade,0,.29,.165,.146)
 text(a,0,-.43,.174,i>=20?'VII':'013',.51);text(a,0,-.79,.174,s.first?'Nº 01   —   02':'Nº '+String(i+1).padStart(2,'0')+'   —   '+String(s.k+1).padStart(2,'0'),.139)
 for(let j of [-1,1])for(let k of [-1,1])screw(a,.63*j,.86*k,.157,.047)
 for(let child of a.children)if(child.isGroup)child.position.y+=.29
 bake(a)
 tick((d,t,l,u)=>{
  a.visible=u>.48
  let f=Math.min(1,Math.max(0,(u-.48)*1.2));a.scale.setScalar(.32+.9*(1-(1-f)**3))
  a.position.z=(i===7?2.04:1.06)+.36*f
  a.rotation.set(-.13,Math.sin(t*1.13)*.16,1.2*(1-f)-.09)
 })
}
export function model(root,s){
 const hits=[],steps=[],v=s.v,i=s.i
 const {brass,bronze,black,iron,gold,steel,patina,wood,walnut,elm,jade,red,dark,white,blue,glass,water,light}=M
 function hit(a,id,kind='tap',point=V(),priority=0){
  a.userData.live=true;hits.push({a,id,kind,point,priority});return a
 }
 function proxy(...a){let o=hit(...a);o.visible=false;return o}
 function sync(fn){steps.push(fn)}
 function live(p,...v){let g=group(p,...v);g.userData.live=true;return g}
 let plate=group(root)
 if(i>=20){
  const mount=group(plate,0,0,-1.68)
  circle(mount,2.647);ticks(mount,2.28,.033,120,.82)
  starfield(group(mount,0,0,-.037))
  for(let r of [1.85,1.92,2.1])ring(mount,brass,0,0,.058,r,.021)
  around(mount,4,2.12,.082,g=>{bolt(g,0,0,.076,.211);leaf(g,jade,0,-.24,.137,.122,.365)})
  let hoop=live(plate)
  for(let j=0;j<2;j++){
   let a=group(hoop);a.rotation.y=j*PI/2;a.rotation.z=j*.29
   ring(a,j?bronze:brass,0,0,0,1.958+j*.111,.032)
   if(!j)for(let z of [-.055,.055])ring(a,gold,0,0,z,1.958+j*.111,.011)
   around(a,20,1.962+j*.111,0,b=>sphere(b,jade,0,0,0,.053))
  }
  let unit=.679
  for(let [j,x] of s.v.entries()){
   let [X,Y,Z]=x.map(a=>a*unit)
   for(let k=0;k<j;k++){
    let y=s.v[k]
    if(y.reduce((a,n,l)=>a+Math.abs(n-x[l]),0)===1){
     line(hoop,brass,[X,Y,Z],y.map(n=>n*unit),.108,true)
     line(hoop,gold,[X+.041,Y+.041,Z+.035],y.map(n=>n*unit+.035),.026,true)
    }
   }
   let m=group(hoop,X,Y,Z)
   sphere(m,j?j%3?jade:blue:M.lamp,0,0,0,.226)
   ring(m,gold,0,0,0,.226,.024)
   ring(m,brass,0,0,0,.234,.016).rotation.x=PI/2
   for(let k of [-1,1])disc(m,brass,0,k*.218,0,.071,.066).rotation.x=PI/2
  }
  bake(hoop)
  let inv=new T.Matrix4().makeBasis(...s.orient.map(a=>V(...a))).invert(),rot=new T.Quaternion()
  sync(()=>{let m=new T.Matrix4().makeBasis(...s.orient.map(a=>V(...a))).multiply(inv);rot.setFromRotationMatrix(m);hoop.quaternion.slerp(rot,.177)})
 }else
 switch(i){
 default:buildArt({s,plate,frame,circle,starfield,sync,live,hit,proxy,bolt});break
 case 0:{
 circle(plate,2.68)
 let floor=group(plate,0,0,-.046);starfield(floor)
 const orrery=s.first&&armillary(plate)
 let halo=group(plate,0,2.59,.12)
 disc(halo,bronze,0,0,0,.24,.145);ring(halo,gold,0,0,.089,.185,.018)
 leaf(halo,gold,0,-.13,.114,.23,.42).rotation.z=PI
 leaf(halo,jade,0,-.13,.153,.12,.28).rotation.z=PI
 for(let j=0;j<3;j++){
  let a=live(plate,0,0,.061+j*.062),r=2.139-j*.609
  proxy(band(a,dark,0,0,.11,r,.605,.3),j,'turn',V(r,0,0))
  band(a,black,0,0,0,r,.567,.139)
  band(a,[blue,dark,blue][j],0,0,.062,r,.513,.085)
  for(let k of [-1,1]){
   ring(a,brass,0,0,.099,r+k*.271,.029)
   ring(a,gold,0,0,.109,r+k*.218,.012)
  }
  ticks(a,r+.151,.111,120-j*24,.74)
  around(a,12,r,.122,(b,k)=>{
   if(k){
    if(j===0){
     box(b,brass,0,-.047,0,.028,.17,.02,0).rotation.z=.69
     box(b,gold,0,-.047,0,.028,.17,.02,0).rotation.z=-.69
     sphere(b,gold,0,-.047,.02,.035)
    }else{
     box(b,brass,0,-.027,0,.009,.196,.013,0)
    }
   }
   b.rotation.z-=PI/12;b.position.set(r*sin((k+.5)*tau/12),r*cos((k+.5)*tau/12),.122)
   screw(b,0,-.034,.002,.033)
  })
  // etched constellation lines on the widest revolving band
  if(j===0)dial(a,r-.055,.124,12,.204,0,k=>['','XI','X','IX','VIII','VII','VI','V','IV','III','II','I'][k])
  if(j!==0)around(a,12,r,.127,(b,k)=>{if(!k)return
   if(j===1){
    let moon=new T.Shape()
    moon.absarc(0,0,.093,PI*.32,PI*1.68,false)
    moon.bezierCurveTo(-.057,-.069,-.057,.069,.093*cos(PI*.32),.093*sin(PI*.32))
    moon.closePath()
    let c=mesh(b,new T.ExtrudeGeometry(moon,{bevelSize:.006,bevelThickness:.006,bevelSegments:2,depth:.028,curveSegments:12}),gold,0,-.03,0)
    c.rotation.z=-.37
    sphere(b,white,.073,-.006,.014,.018)
   }
   else leaf(b,gold,0,-.025,0,.085,.184)
  })
  let star=group(a,0,r,.15)
  disc(star,black,0,0,0,.281,.097)
  ring(star,gold,0,0,.058,.24,.027)
  around(star,8,.167,.067,(b,k)=>leaf(b,gold,0,0,0,k%2?.053:.081,k%2?.135:.21,.023))
  sphere(star,jade,0,0,.109,.145).scale.z=.72
  ring(star,brass,0,0,.117,.15,.014)
  let cue=ring(star,light,0,0,.137,.281,.013);cue.userData.live=true
  sync((d,t)=>{cue.visible=s.k<2&&!s.won&&s.v.findIndex(n=>n!==0)===j;cue.scale.setScalar(1+.09*(1+sin(t*4)))})
  let spark=sphere(star,light,0,0,.195,.046);spark.userData.live=true
  bake(a)
  sync((d,t,l,u)=>{a.rotation.z=-tau*d[j]/12+Math.min(.85,u*u*1.3)*(j%2?-1:1);spark.visible=Math.abs(d[j]-12*Math.round(d[j]/12))<.058;a.position.z=.061+j*.062+Math.min(u,.5)*.33*j;if(s.first)orrery.ring(a,j,d,t,u)})
 }
 let sun=live(plate,0,0,.18)
 disc(sun,blue,0,0,0,.619,.31);ring(sun,gold,0,0,.16,.58,.024)
 around(sun,24,.376,.181,(a,j)=>leaf(a,j%2?brass:gold,0,0,0,.074,j%2?.208:.35,.044))
 sphere(sun,gold,0,0,.197,.257);ring(sun,bronze,0,0,.245,.256,.026)
 bake(sun);sync((d,t,l,u)=>{sun.rotation.z=t*.044+u*.7;sun.position.z=.18+Math.min(.4,u);if(s.first)orrery.sun(sun,t,u)})
 break}
 case 1:{
 frame(plate,5.35,4.56)
 for(let k of [-1,1]){
  box(plate,bronze,k*2.14,-2.249,-.161,.764,.204,1.535)
  box(plate,brass,k*2.14,-2.297,-.161,.804,.062,1.552)
 }
 for(let y of [-1.85,1.85]){
  line(plate,bronze,[-2.3,y,.19],[2.3,y,.19],.18,true)
  for(let j=-1;j<=1;j++)bolt(plate,1.64*j,y,.25,.169)
 }
 const cap=s.cap
 for(let j=0;j<3;j++){
  let a=group(plate,(j-1)*1.58,0,.396),h=3.13,b=-h/2
  proxy(box(a,black,0,0,0,1.34,3.65,1,0),j)
  let tube=group(a);tube.rotation.x=-PI/2
  let rad=.43; tube.scale.x=tube.scale.y=Math.sqrt(cap[j]/cap[0])
  lathe(tube,glass,0,0,0,[[rad,b],[rad,-b],[rad-.035,-b],[rad-.035,b]])
  for(let y of [b,-b]){
   lathe(tube,brass,0,0,y,[[0,-.12],[.47,-.12],[.52,-.08],[.52,.08],[.47,.12],[0,.12]])
   for(let k of [-1,1])ring(tube,gold,0,0,y+k*.084,.496,.024)
   ring(tube,black,0,0,y,.519,.028)
  }
  for(let x of [-.49,.49])line(a,brass,[x,b,0],[x,-b,0],.063,true)
  for(let k=0;k<=cap[j];k++){
   let y=b+.12+k*(h-.24)/cap[j]
   box(a,gold,-.34,y,.332,k%2?.18:.27,.026,.031,0)
   if(cap[j]<13||k%2===0)text(a,.58,y,.18,k,.15)
  }
  let liquid=live(a,0,b+.12,0),float=live(a)
  liquid.scale.x=liquid.scale.z=float.scale.x=float.scale.z=tube.scale.x
  disc(liquid,water,0,.5,0,.38,1).rotation.x=-PI/2
  disc(float,jade,0,0,0,.374,.065).rotation.x=-PI/2
  ring(float,gold,0,0,0,.381,.037).rotation.x=PI/2
  let select=live(a,0,-1.54,.51);disc(select,brass,0,0,0,.302,.092)
  ring(select,gold,0,0,.052,.263,.023)
  let fill=hit(disc(select,dark,0,0,.05,.24,.04),j)
  text(select,0,0,.077,cap[j],.214)
  let drops=[]
  for(let k=0;k<12;k++)drops.push(sphere(a,glass,.17*sin(k*15),0,.347,.013+.024*Math.abs(sin(k*34))))
  sync((d,t,l,u)=>{
   let height=(h-.24)*Math.max(.002,d[j])/cap[j]
   liquid.visible=d[j]>.01;float.visible=d[j]>.01;liquid.scale.y=height;float.position.y=liquid.position.y+height+.014*sin(t*3+j)
   float.rotation.z=.02*sin(t*4+j);fill.material=s.sel===j?jade:dark;select.position.z=.51+.11*(s.sel===j)
   drops.forEach((o,k)=>o.position.set(.17*sin(k*15)*tube.scale.x,liquid.position.y+((k*.13+t*.12)%1)*height,.347*tube.scale.x))
  })
 }
 break}
 case 2:{
 box(plate,walnut,0,0,-.477,4.74,4.74,.749,.143)
 for(let k of [-1,1]){
  box(plate,wood,0,2.205*k,.107,4.714,.323,.436,.048)
  box(plate,brass,0,2.21*k,.32,4.487,.04,.026)
  for(let j of [-1,1]){
   box(plate,bronze,j*2.174,k*2.181,.251,.375,.369,.179)
   ring(plate,brass,j*2.174,k*2.181,.348,.133,.018)
   screw(plate,j*2.174,k*2.181,.347,.089)
  }
 }
 for(let [x,y,h] of [[-2.205,0,4.137],[2.205,-1.027,2.055],[2.205,1.378,1.31]]){
  box(plate,wood,x,y,.102,.321,h,.424)
  box(plate,gold,x,y,.321,.036,h,.035)
 }
 for(let y of [-.04,.711])box(plate,brass,2.203,y,.127,.326,.106,.408)
 box(plate,iron,0,0,.01,4.14,4.14,.045)
 box(plate,iron,2.21,.335,-.031,.39,.67,.105)
 for(let x of [2.132,2.278])leaf(plate,jade,x,.335,.033,.155,.172,.014).rotation.z=-PI/2
 blocks.forEach(([x,y,len,h],j)=>{
  let a=live(plate),w=len*G-.037,b=G-.035
  if(h)a.rotation.z=PI/2
  let m=j?[wood,elm,walnut,wood][j%4]:jade
  let bar=hit(box(a,m,0,0,.245,w,b,.408,.072),j,h?'y':'x')
  let uv=bar.geometry.attributes.uv
  for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*w*.52+j*.183,uv.getY(q)*.39+j*.317)
  box(a,bronze,0,0,.081,w-.014,b-.015,.101)
  for(let k of [-1,1]){
   box(a,brass,k*(w/2-.149),0,.449,.036,b-.087,.021,0)
   box(a,black,k*(w/2-.18),0,.45,.017,b-.086,.018,0)
   screw(a,k*(w/2-.266),0,.448,.056)
   box(a,bronze,0,b*.354*k,.447,w-.4,.012,.015,0)
  }
  if(!j){ring(a,gold,0,0,.455,.181,.024);disc(a,dark,0,0,.456,.161,.028);leaf(a,gold,0,0,.48,.124,.233).rotation.z=-PI/2}
  else{leaf(a,brass,0,0,.45,.09,.27,.012).rotation.z=PI/2}
  bake(a)
  sync((d,t,l,u)=>a.position.set(((h?x:d[j]+(len-1)/2)-2.5)*G+(j?0:Math.min(.87,u*2)),((h?d[j]+(len-1)/2:y)-2.5)*G,j?0:Math.min(.43,u)))
 })
 break}
 case 3:{
 frame(plate,5.63,4.84,patina)
 for(let y=-2;y<=2;y++)for(let x=-2;x<=2;x++){
  let a=group(plate,x*.81,y*.81)
  box(a,blue,0,0,.006,.788,.788,.056)
  ring(a,brass,0,0,.036,.263,.009);screw(a,0,0,.037,.046)
  for(let j=0;j<4;j++)leaf(a,bronze,.277*sin(PI/2*j+PI/4),.277*cos(PI/2*j+PI/4),.04,.041,.109,.01).rotation.z=PI/4-PI/2*j
 }
 mirrors.forEach(([x,y],j)=>{
  let b=group(plate,x*.81,y*.81),a=live(b)
  hit(disc(b,bronze,0,0,.11,.409,.165),j)
  ring(b,gold,0,0,.2,.354,.031)
  ticks(b,.301,.203,28,.43)
  hit(box(a,steel,0,0,.41,.77,.116,.428),j)
  box(a,brass,0,0,.636,.82,.128,.07)
  box(a,white,0,0,.674,.7,.049,.012)
  for(let k of [-1,1]){disc(a,brass,k*.344,0,.41,.071,.47);screw(a,k*.344,0,.65,.04)}
  bake(a);sync(d=>a.rotation.z=PI*(.25-d[j]*.5))
 })
 const path=trace(v).line
 for(let j=1;j<path.length;j++){
  let a=path.slice(j-1,j+1).map(([x,y])=>[x*.81,y*.81,.465])
  line(plate,M.beam,...a,.039,true);line(plate,glass,...a,.117,true)
  if(j===path.length-1){let flare=new T.PointLight(0xffb451,1.63,1.6);flare.position.set(...a[1]);plate.add(flare);sphere(plate,M.lamp,...a[1],.074)}
 }
 for(let k of [-1,1]){
  let a=group(plate,k*2.435,(k<0?-1:2)*.81,.25)
  disc(a,bronze,0,0,0,.277,.404);ring(a,gold,0,0,.207,.25,.027)
  sphere(a,k<0?M.lamp:jade,0,0,.224,.181)
 }
 break}
 case 4:{
 circle(plate,2.69)
 band(plate,walnut,0,0,-.012,1.94,.939,.112)
 for(let r of [1.36,1.44,2.394])ring(plate,gold,0,0,.046,r,.026)
 ticks(plate,1.301,.047,96,.7)
 dial(plate,1.109,.057,8,.166,0,j=>['N','NE','E','SE','S','SW','W','NW'][j])
 around(plate,16,.53,.021,(a,j)=>leaf(a,j%2?patina:brass,0,0,0,.169,j%2?.419:.83))
 around(plate,6,1.95,.068,(a,j)=>{
  disc(a,black,0,0,0,.469,.103);ring(a,brass,0,0,.074,.451,.024)
  let b=live(a)
  proxy(disc(a,black,0,0,.27,.45,.35),j)
  for(let k of [-1,1]){
   box(b,k>0?red:white,0,k*.216,.157,.376,.416,.263,.072)
   box(b,gold,0,k*.321,.283,.34,.027,.023);if(s.contrast&&k>0)box(b,iron,0,k*.377,.289,.28,.034,.035)
  }
  box(b,brass,0,0,.164,.413,.18,.298)
  disc(a,black,0,0,.341,.197,.09)
  ring(a,gold,0,0,.396,.173,.018)
  text(a,0,0,.395,1+j*2,.238).rotation.z=j*tau/6
  bake(b)
  sync(d=>b.rotation.z=PI*d[j]+tau*j/6)
 })
 let needle=live(plate)
 for(let j of [-1,1]){
  let a=group(needle);if(j<0)a.rotation.z=PI
  leaf(a,j>0?gold:steel,0,.574,.246,.256,1.14,.1)
  leaf(a,j>0?jade:iron,0,.575,.36,.131,.839,.018)
 }
 bolt(needle,0,0,.31,.239);bake(needle)
 sync((d,t)=>needle.rotation.z=-force(d)*.071+.009*sin(t*4))
 break}
 case 5:{
 for(let y of [1.596,1.945]){
  box(plate,walnut,0,y,.214,5.52,.29,.579)
  box(plate,brass,0,y,.503,5.321,.049,.034)
 }
 for(let k of [-1,1]){
  box(plate,wood,k*2.51,-.039,.136,.31,4.235,.55)
  for(let y of [-1.543,1.395,1.839]){
   box(plate,brass,k*2.51,y,.169,.419,.168,.712)
   screw(plate,k*2.51,y,.521)
  }
  box(plate,walnut,k*2.51,-2.12,.151,.632,.32,1.624,.059)
  box(plate,brass,k*2.51,-2.219,.14,.73,.172,1.704)
  box(plate,bronze,k*2.51,-1.91,.137,.506,.153,.812)
 }
 box(plate,walnut,0,-1.812,.176,5.224,.301,.422)
 box(plate,bronze,0,-1.733,.384,5.224,.083,.112)
 box(plate,brass,0,-1.814,.411,1.154,.413,.111)
 box(plate,dark,0,-1.814,.469,1.026,.339,.038);text(plate,0,-1.817,.496,'VII  /  013',.167)
 for(let k=0;k<37;k++)leaf(plate,gold,(k-18)*.137,1.929,.513,.046,.155,.018).rotation.z=PI*.25
 box(plate,walnut,0,1.596,.37,5.51,.285,.45)
 box(plate,gold,0,1.596,.602,5.49,.038,.022,0)
 for(let k of [-1,1]){
  box(plate,bronze,k*2.51,.02,.264,.213,3.68,.502)
  for(let y of [-1.66,1.6])bolt(plate,k*2.51,y,.511,.186)
 }
 for(let j=0;j<5;j++){
  let x=(j-2)*.954
  disc(plate,bronze,x,1.612,.584,.119,.142)
  screw(plate,x,1.612,.66,.066)
  ring(plate,brass,x,1.372,.593,.178,.043)
  let hook=ring(plate,gold,x,1.197,.563,.131,.037);hook.rotation.y=PI*.415
  disc(plate,brass,x,1.09,.568,.068,.263).rotation.x=PI/2
  let a=live(plate,x,1.137,.571),b=group(a)
  a.scale.set(1-j*.057,1-j*.084,1-j*.057)
  b.rotation.x=PI/2
  let casting=lathe(b,[brass,bronze,brass,bronze,brass][j],0,0,0,[[0,.04],[.13,.04],[.14,.297],[.256,.382],[.322,.482],[.342,.601],[.372,1.79],[.404,2.17],[.47,2.34],[.47,2.426],[.426,2.426],[.335,2.29],[.28,.69],[0,.65]])
  let uv=casting.geometry.attributes.uv
  for(let q=0;q<uv.count;q++)uv.setXY(q,uv.getX(q)*1.35+j*.313,uv.getY(q)*.94+j*.161)
  for(let [y,r] of [[.254,.139],[.599,.348],[.696,.354],[1.068,.368],[1.782,.377],[1.859,.387],[2.213,.43],[2.411,.47]])ring(b,gold,0,0,y,r,.027)
  for(let y of [.84,1.404,2.048])around(b,10,y>2?.397:.36,y,g=>sphere(g,y===1.404?patina:brass,0,0,0,.064))
  band(b,dark,0,0,1.4,.359,.053,.592)
  around(b,12,.377,.972,(g,k)=>leaf(g,k%2?bronze:gold,0,0,0,.063,.102,.012).rotation.x=PI/2)
  around(b,16,.405,1.959,(g,k)=>leaf(g,k%2?bronze:gold,0,0,0,.053,.114,.012).rotation.x=PI/2)
  let stud=hit(sphere(a,jade,0,-1.411,.421,.149),j)
  ring(a,gold,0,-1.411,.42,.176,.028)
  text(a,0,-1.411,.589,j+1,.213,'#1e2616')
  proxy(box(a,black,0,-1.306,0,.887,2.32,1,0),j)
  let q=0;bake(a)
  sync((d,t,l,u)=>{q+=(Number(j===l)-q)*.21;a.rotation.x=-.248*q+.015*sin(t*1.2+j);a.rotation.z=.08*q*sin(t*26);stud.material=l===j?light:jade})
 }
 break}
 case 6:{
 circle(plate,2.67)
 ticks(plate,2.292,.035,144,.96);dial(plate,2.126,.052,12,.175)
 gear(plate,1.75,84,.001,bronze,.087)
 for(let j=0;j<3;j++){
  let [x,y]=[[-1.037,.585],[0,-1.166],[1.037,.585]][j],b=group(plate,x,y,.117)
  let a=live(b)
  disc(b,black,0,0,0,.891,.097)
  proxy(disc(a,black,0,0,.32,.894,.561),j,'turn',V(.53,0,0))
  gear(a,.881,36,.17,j===1?gold:brass,.21)
  for(let r of [.64,.801])ring(a,bronze,0,0,.288,r,.024)
  around(a,8,.39,.168,(g,k)=>{box(g,j===1?brass:bronze,0,0,0,.146,.561,.139);screw(g,0,.358,.132,.045)})
  disc(a,blue,0,0,.203,.51,.208)
  ring(a,brass,0,0,.31,.492,.031)
  ticks(a,.427,.312,48,.481)
  leaf(a,gold,0,.323,.344,.176,.711)
  leaf(a,jade,0,.323,.384,.092,.61)
  bolt(a,0,0,.362,.182)
  leaf(b,jade,0,.772,.373,.148,.18).rotation.z=PI
  bake(a);sync((d,t,l,u)=>a.rotation.z=-d[j]*tau/12+(s.first?spin(j,u):0))
 }
 if(s.first){const o=armillary(plate,true);sync((d,t,l,u)=>{o.sun(null,t,u);o.tips(d,t,s.won,u)})}
 for(let k of [-1,1])bolt(plate,k*1.45,-1.093,.046,.244)
 break}
 case 8:{
 circle(plate,2.64)
 ticks(plate,2.308,.087,108,1.21)
 around(plate,4,2.176,.09,g=>{
  leaf(g,brass,0,0,0,.19,.301)
  for(let k of [-1,1])screw(g,.258,0,.024,.055)
 })
 for(let j=0;j<9;j++){
  let x=(j%3-1)*1.127,y=(1-Math.floor(j/3))*1.127
  let g=group(plate,x,y,.019),a=live(g)
  if(x===0||y===0){
   if(!x)box(g,gold,0,0,.004,.052,1.446,.046)
   if(!y)box(g,gold,0,0,.005,1.446,.052,.046)
  }
  disc(g,black,0,0,.012,.573,.109)
  gear(g,.495,22,.08,bronze,.078)
  ring(g,gold,0,0,.137,.435,.019)
  proxy(disc(a,black,0,0,.275,.555,.56),j)
  disc(a,brass,0,0,.209,.406,.218)
  let lens=disc(a,jade,0,0,.317,.343,.071)
  lens.userData.live=true
  ring(a,gold,0,0,.361,.35,.026)
  around(a,8,.129,.366,(b,k)=>leaf(b,gold,0,0,0,.036,k%2?.124:.257,.008))
  sphere(a,brass,0,0,.397,.064)
  bake(a)
  sync((d,t,l,u)=>{
   lens.material=d[j]>.49?jade:iron
   a.position.z=d[j]*.094-(l===j?.081:0)
   a.rotation.z=d[j]*PI*.25+Math.min(u*3,PI)
  })
 }
 break}
 case 19:case 7:{
  if(i===19){
   frame(plate,5.07,5.07,elm)
   box(plate,blue,0,0,.001,4.55,4.55,.06)
   let u=4.5/s.size
   for(let j=0;j<s.size**2;j++){
    let [x,y]=cell(s,j)
    if(j===s.end){ring(plate,gold,x,y,.052,.188,.033);disc(plate,M.lamp,x,y,.048,.137,.028)}
    else{
     ring(plate,bronze,x,y,.038,u*.224,.009)
     sphere(plate,j===0?jade:brass,x,y,.037,.029)
    }
   }
   for(let [x,y,w,h] of s.walls){
    box(plate,bronze,x,y,.123,w,h,.21,.013)
    box(plate,gold,x,y,.222,w*.97,h*.97,.038,.007)
   }
  }else{
   box(plate,walnut,0,0,0,3.14,3.14,3.14,.094)
   for(let f=0;f<6;f++){
    let a=group(plate,...faces[s.faces[f]][0].map(n=>1.61*n));a.quaternion.copy(fq[s.faces[f]])
    box(a,f%2?dark:blue,0,0,-.034,3.21,3.21,.069,.028)
    for(let r of [1.19,1.33,.49])ring(a,brass,0,0,.006,r,.012)
    ticks(a,1.26,.014,120,.7)
    text(a,-.934,-1.268,.02,['I','II','III','IV','V','VI'][f],.229)
    for(let [x,y,w,h,bar] of rails(s,f)){
     box(a,bar?red:bronze,x,y,.102,w,h,.204,.023)
     box(a,bar?red:gold,x,y,.204,w*.95,h*.95,.021,.008)
     if(w===h)screw(a,x,y,.219,.083)
    }
    for(let [dir,m] of [[s.doors[f],jade],[s.entries[f],white]])if(dir){
     let [x,y]=dir
     for(let k of [-1,1])box(a,m,x*1.502+y*k*.359,y*1.502+x*k*.359,.038,x?.251:.06,y?.251:.06,.064)
     leaf(a,m,x*1.102,y*1.102,.025,.163,.343).rotation.z=-Math.atan2(x,y)
    }
    if(f===2||f===3){
     let j=f-2
     disc(a,brass,1.155,1.126,.073,.34,.134)
     hit(disc(a,v[j]?jade:red,1.155,1.126,.177,.27,.152),j)
     text(a,1.155,1.126,.263,j?'B':'A',.254)
    }
    if(f===1||f===3){
     let j=f===1?2:3,g=group(a,-.88,.89,.232),b=live(g)
     proxy(disc(b,black,0,0,.167,.435,.337),j,'turn',V(.23,0,0))
     gear(b,.369,17,.032,brass,.136)
     disc(b,black,0,0,.073,.296,.167)
     leaf(b,jade,0,.042,.176,.139,.457)
     bake(b);sync(d=>b.rotation.z=PI*d[j]/2)
    }
    if(f===5){ring(a,gold,0,0,.019,.212,.043);disc(a,M.lamp,0,0,.016,.155,.028)}
   }
  }
  let g=live(plate),c=group(g)
  sphere(c,jade,0,0,0,R)
  for(let k of [-1,1])ring(c,gold,0,0,.054*k,.127,.009)
  plate.userData.bead=g
  sync(()=>{
   let {x,y,q:rotation}=s.ball
   let edge=Math.max(Math.abs(x),Math.abs(y)),q=i===7?Math.max(0,(edge-B)/R):0
   if(q){
    let d=R*Math.sin(q)+B
    if(Math.abs(x)>B)x=Math.sign(x)*d
    else y=Math.sign(y)*d
   }
   g.position.set(x,y,(i===19?.036:B)+R*Math.cos(q))
   if(i===7){g.position.applyQuaternion(fq[s.faces[s.face]])}
   c.quaternion.fromArray(rotation)
  })
  break}

 }
 if(!(s.first&&i===0))for(let side of [-1,1]){
  let casing=live(plate,0,0,0)
  box(casing,black,0,0,0,.91,2.37,.176)
  box(casing,brass,0,0,.09,.86,2.28,.044)
  box(casing,patina,0,0,.112,.76,2.17,.026)
  for(let k of [-1,1])screw(casing,0,k*.961,.132)
  bake(casing)
  sync((d,t,l,u)=>{
   casing.visible=u>.035&&(!s.watch||u<1.32)
   let f=Math.min(1,u*2.35),q=Math.max(0,Math.min(1,(u-.39)*2.21))
   casing.position.set(side*(.458+q*.69),0,(i===7?1.79:.59)+.49*f-.28*q)
   casing.scale.setScalar((.3+.7*f)*(s.watch?Math.min(1,Math.max(0,(1.32-u)*2.8)):1))
   casing.rotation.y=side*q*1.2
  })
 }
 bake(plate)
 if(s.first&&i===0);
 else if(s.watch&&!s.first&&i<20&&i!==0&&i!==7)exhibit(root,sync,s)
 else badge(root,sync,i,s)
 return {hits,steps,plate,bead:plate.userData.bead}
}
