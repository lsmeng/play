import * as T from 'three'
import {M,V,PI,tau,mesh,box,disc,lathe,ring,band,sphere,line,group,gear,around,bake,print,dial,screw,ticks,leaf,text,rng} from './shop.js'
import {ns,flow,clash,coupled} from './night.js'
const {sin,cos}=Math
export function buildArt(ctx){
 const {s,plate:p,frame,circle,starfield,sync,live,hit,proxy,bolt}=ctx
 const {w,h,v,i}=s,{brass,bronze,black,iron,gold,steel,patina,wood,walnut,elm,jade,red,dark,white,blue,glass,water,light}=M
 const u=Math.min(4.72/w,4.37/h),xy=j=>[(j%w-(w-1)/2)*u,((h-1)/2-Math.floor(j/w))*u]
 function cells(fn){
  for(let j=0;j<w*h;j++){
   let g=group(p,...xy(j),.05);g.scale.setScalar(u)
   fn(g,j)
  }
 }
 function target(g,j){return proxy(box(g,black,0,0,.16,.95,.95,.5,0),j)}
 switch(i){
 case 18:{
 frame(p,5.14,5.14,elm)
 cells((g,j)=>{
  target(g,j)
  box(g,(j%w+Math.floor(j/w))%2?walnut:dark,0,0,.035,.99,.99,.101)
  ring(g,brass,0,0,.092,.311,.022)
  disc(g,iron,0,0,.086,.274,.042,16)
  let pin=sphere(g,gold,0,0,.136,.142);pin.userData.live=true
  sync(()=>{let x=v.at(-1),ok=Math.abs((j%w-x%w)*(Math.floor(j/w)-Math.floor(x/w)))===2
   pin.visible=v.includes(j)||ok;pin.material=v.includes(j)?M.patina:M.lamp
   pin.scale.setScalar(v.includes(j)?1.42:.55)})
 })
 let horse=live(p),[x,y]=xy(v[0]);horse.scale.setScalar(u)
 disc(horse,gold,0,0,.21,.341,.163)
 disc(horse,jade,0,0,.324,.269,.152)
 let sh=new T.Shape()
 ;[[-.26,-.31],[.23,-.31],[.25,-.09],[.184,.24],[.072,.41],[.045,.29],[-.078,.41],[-.106,.243],[-.357,.039],[-.279,-.104],[-.054,-.032]].forEach(([x,y],j)=>j?sh.lineTo(x,y):sh.moveTo(x,y))
 sh.closePath()
 mesh(horse,new T.ExtrudeGeometry(sh,{depth:.192,bevelThickness:.034,bevelSize:.031,bevelSegments:3}),jade,0,0,.41)
 sphere(horse,jade,.036,-.096,.48,.201).scale.set(.98,1.32,1.02)
 sphere(horse,jade,-.061,.138,.54,.174).scale.set(1.03,1.11,.98)
 sphere(horse,jade,-.218,.028,.568,.136).scale.set(1.25,.96,.94)
 sphere(horse,black,-.071,.149,.715,.042)
 sphere(horse,gold,-.077,.158,.747,.018)
 sphere(horse,iron,-.293,.025,.683,.021)
 line(horse,gold,[-.245,.126,.69],[-.166,-.085,.69],.031,true)
 line(horse,brass,[-.177,-.051,.698],[.143,-.104,.669],.022,true)
 ring(horse,gold,-.156,-.062,.687,.037,.009)
 for(let j=0;j<6;j++)leaf(horse,gold,.154+.017*j,.253-j*.096,.631,.062,.167).rotation.z=.681
 bake(horse)
 sync(()=>{let [a,b]=xy(v.at(-1));x+=(a-x)*.24;y+=(b-y)*.24;horse.position.set(x,y,.063+Math.min(.5,Math.hypot(x-a,y-b)*.45))})

 break}
 case 17:{
 frame(p,5.32,5.05,patina)
 for(let k=0;k<w;k++){
  let [x]=xy(k)
  line(p,brass,[x,-2.22,.09],[x,2.22,.09],.061,true)
 }
 cells((g,j)=>{
  target(g,j)
  let b=live(g)
  let coil=disc(b,red,0,0,.19,.43,.24,26);coil.userData.live=true
  ring(b,gold,0,0,.308,.385,.025)
  let a=[0,1,2].map(k=>{
   let q=live(b)
   for(let m=0;m<=k;m++){
    let r=group(q);r.rotation.z=m*PI/(k+1)
    box(r,iron,0,0,.327,.097,.603,.051,.015)
    box(r,gold,0,0,.351,.037,.508,.012)
   }
   screw(q,0,0,.369,.056);bake(q);return q
  })
  bake(b)
  sync(d=>{b.visible=!!s.v[j];coil.material=[black,jade,red,white][s.v[j]];a.forEach((x,k)=>x.visible=k===s.v[j]-1)
   b.position.y=Math.min(.9,Math.abs(s.v[j]-d[j])*.44);b.rotation.z=.27*b.position.y})
 })

 break}
 case 16:{
 frame(p,5.08,5.08,wood)
 cells((g,j)=>{
  target(g,j)
  box(g,walnut,0,0,0,.984,.984,.127)
  disc(g,iron,0,0,.065,.37,.048,28)
  ring(g,j===(w*h-1)/2?gold:bronze,0,0,.098,.349,j===(w*h-1)/2?.054:.024)
  let man=live(g)
  lathe(man,brass,0,0,0,[[0,0],[.27,.05],[.289,.16],[.125,.247],[.097,.41],[.16,.49],[0,.52]],20)
  let top=sphere(man,jade,0,0,.524,.224);top.userData.live=true
  ring(man,gold,0,0,.49,.212,.028)
  bake(man)
  sync(d=>{man.visible=d[j]>.03;man.scale.setScalar(Math.max(.01,d[j]));man.position.z=.072+(s.sel===j?.31:0);top.material=s.sel===j?M.lamp:jade})
 })

 break}
 case 15:{
 frame(p,5.13,5.09,walnut)
 cells((g,j)=>{
  target(g,j);box(g,black,0,0,.004,.994,.994,.089)
  ring(g,brass,0,0,.052,.348,.018)
  if(!j)return
 })
 for(let n=1;n<=8;n++){
  let g=live(p),[X,Y]=xy(v.indexOf(n));g.scale.setScalar(u)
  box(g,bronze,0,0,.203,.968,.968,.257,.066)
  box(g,n%2?walnut:blue,0,0,.324,.92,.92,.148,.05)
  ring(g,brass,0,0,.394,.378,.016)
  for(let j of [-1,1])for(let k of [-1,1])screw(g,.363*j,.363*k,.397,.034)
  text(g,0,0,.407,n,.578)
  let mark=leaf(g,jade,0,-.357,.404,.071,.132,.01);mark.userData.live=true
  bake(g)
  sync(()=>{let [x,y]=xy(v.indexOf(n));X+=(x-X)*.24;Y+=(y-Y)*.24
   g.position.set(X,Y,.064);mark.visible=v[n-1]===n})
 }

 break}
 case 14:{
 let n=v.length,m=5.51/n
 frame(p,6.08,3.41,wood)
 for(let k of [-1,1]){
  line(p,brass,[-2.84,.63*k,.115],[2.84,.63*k,.115],.128,true)
  for(let j of [-1,1])bolt(p,2.57*j,k*1.121,.068,.171)
  for(let j=-6;j<=6;j++)leaf(p,k<0?white:jade,j*.337,k*1.156,.068,.099,.201).rotation.z=k*PI/2
 }
 v.forEach((_,j)=>{
  let x=m*(j-(n-1)/2)
  proxy(box(p,black,x,0,.18,m,1.16,.68,0),j)
  box(p,black,x,0,.06,m*.96,1.05,.15)
  ring(p,gold,x,0,.14,m*.27,.02)
 })
 for(let dir of [-1,1])for(let j=0;j<n>>1;j++){
  let g=live(p),x=dir===1?j:n/2+.5+j
  let c=Math.min(m*.93,.9)
  box(g,bronze,0,0,.224,c,1.24,.218,.071)
  box(g,dir===1?jade:white,0,0,.366,c*.868,1.08,.218,.086)
  leaf(g,iron,0,0,.485,.39,c*.693,.046).rotation.z=-dir*PI/2
  for(let k of [-1,1])screw(g,0,k*.428,.48,.054)
  bake(g);sync(()=>{
   let goal=s.v.flatMap((x,k)=>x===dir?[k]:[])[j]
   x+=(goal-x)*.18;g.position.set(m*(x-(n-1)/2),0,Math.sin(Math.min(1,Math.abs(goal-x)/2)*PI)*.65)
  })
 }

 break}
 case 13:{
 frame(p,5.64,5.23,elm)
 let a=live(p,0,1.63,.19)
 box(a,gold,0,0,0,4.67,.097,.153)
 const pans=[]
 for(let k of [-1,1]){
  // The hanger rotates freely about the beam end. Each weight rests on a flat seat.
  let pan=live(a,k*1.7,0,.075), tray=group(pan,0,-.736)
  pans.push(pan)
  for(let j of [-1,1])line(tray,brass,[0,.736,-.063],[j*.672,0,-.063],.037,true)
  bolt(pan,0,0,.006,.082)
  box(tray,bronze,0,0,0,1.43,.13,.45)
  box(tray,gold,0,.053,.218,1.42,.04,.056)
  for(let j=0;j<18;j++){
   let o=disc(tray,steel,(j%6-2.5)*.208,.169+Math.floor(j/6)*.207,.109,.103,.121,24)
   o.userData.live=true;sync(()=>o.visible=j<s.v.filter(x=>x===(k<0?1:2)).length)
  }
  bake(pan)
 }
 leaf(a,brass,0,.21,.06,.206,.85);bake(a)
 sync(()=>{
  let mass=s.v.reduce((n,x)=>n+(x===1?1:x===2?-1:0),0)
  let shown=mass?Math.sign(mass)*.156:s.v.some(Boolean)?0:s.tilt*.135
  a.rotation.z+=(shown-a.rotation.z)*.15
  for(let pan of pans)pan.rotation.z=-a.rotation.z
 })
 disc(p,bronze,0,1.45,.16,.541,.24)
 hit(disc(p,jade,0,1.45,.361,.401,.29),99)
 ring(p,gold,0,1.45,.484,.38,.041)
 ring(p,iron,0,1.45,.521,.211,.012);for(let q of [-1,1])box(p,iron,.054*q,1.45,.522,.023,.211,.016)
 for(let k of [-1,1])text(p,k*1.74,2.079,.053,k<0?'L':'R',.202)
 let cols=v.length>12?6:Math.ceil(v.length/2),rows=Math.ceil(v.length/cols)
 v.forEach((_,j)=>{
  let g=group(p,((j%cols)-(cols-1)/2)*4.84/cols,.46-(Math.floor(j/cols)+.5)*2.78/rows,.054)
  proxy(disc(g,iron,0,0,.18,.395,.44,16),j)
  disc(g,black,0,0,.045,.387,.1,24)
  let c=live(g)
  disc(c,steel,0,0,.176,.344,.188)
  ring(c,gold,0,0,.261,.294,.027)
  let m=ring(c,jade,0,0,.286,.246,.027);m.userData.live=true
  text(c,0,0,.304,j+1,.264,'#ffe8bb')
  bake(c)
  sync(d=>{m.scale.setScalar(s.sus[j]?1:.53);m.material=!s.sus[j]?iron:s.v[j]===1?M.white:s.v[j]===2?brass:jade
   c.position.x=(s.v[j]===1?-.09:s.v[j]===2?.09:0);c.position.z=s.sus[j]?Math.min(1,d[j])*.084:-.098
  })
 })

 break}
 case 12:{
 frame(p,5.11,5.11,iron)
 let stamp,lit
 sync(()=>{if(stamp!==s.moves){stamp=s.moves;lit=v.flatMap((x,j)=>x?[j]:[])}})
 cells((g,j)=>{
  box(g,(j%w+Math.floor(j/w))%2?blue:dark,0,0,.01,.982,.982,.066)
  if(s.ban.includes(j)){
   disc(g,red,0,0,.087,.317,.1,24);ring(g,bronze,0,0,.131,.25,.022)
   text(g,0,0,.143,'×',.36);return
  }
  target(g,j)
  disc(g,bronze,0,0,.068,.32,.074,20);ring(g,gold,0,0,.104,.272,.018)
  disc(g,black,0,0,.092,.247,.04,18)
  let lamp=live(g)
  let gem=sphere(lamp,M.lamp,0,0,.24,.194);gem.userData.live=true;gem.scale.z=1.32
  around(lamp,4,.201,.29,q=>disc(q,brass,0,0,0,.021,.42,8))
  disc(lamp,gold,0,0,.492,.12,.049,14)
  sphere(lamp,bronze,0,0,.541,.062)
  bake(lamp)
  sync((d,t)=>{
   lamp.scale.z=Math.max(.12,d[j]);lamp.visible=d[j]>.02
   let bad=lit.some(k=>k!==j&&clash(j,k,w))
   gem.material=bad?red:M.lamp;gem.scale.x=bad?.63:1;lamp.rotation.z=bad?Math.sin(t*8)*.24:0
  })
 })

 break}
 case 11:{
 frame(p,5.65,4.25)
 for(let j=0;j<3;j++){
  let g=group(p,(j-1)*1.68,0,.04)
  proxy(box(g,dark,0,0,.41,1.66,3.66,1.65,0),j)
  disc(g,bronze,0,0,.08,.804,.16);ring(g,j===s.to?jade:gold,0,0,.16,.775,.038)
  disc(g,steel,0,0,1,.122,2)
  bolt(g,0,0,1.98,.146)
  text(g,0,-1.36,.05,'ABC'[j],.42)
  if(s.extract&&j===2){
   let bell=group(g,0,1.36,.13)
   sphere(bell,M.lamp,0,-.22,0,.065)
   for(let k=0;k<9;k++)disc(bell,k?gold:brass,0,k*.047-.162,0,.104+.133*(1-k/10)**3,.055).rotation.x=PI/2
   ring(bell,gold,0,.243,0,.069,.019)
  }
  for(let d of [-1,1])screw(g,d*.49,1.39,.03)
 }
 v.forEach((x,j)=>{
  let g=live(p),r=.276+j*.49/(v.length-1)
  band(g,s.extract&&j===3?M.red:[jade,wood,brass,patina,elm,bronze][j],0,0,0,(r+.135)/2,r-.135,.237)
  ring(g,gold,0,0,.109,r-.032,.021)
  around(g,12,r*.79,.12,a=>leaf(a,gold,0,0,0,.05,.088,.009))
  bake(g)
  let X=x,Z=.34+v.slice(j+1).filter(q=>q===x).length*.255
  sync((d,t)=>{let to=s.v[j],lift=(s.sel===to&&s.v.indexOf(to)===j)||Math.abs(to-X)>.055
   Z+=((lift?2.23:.34+s.v.slice(j+1).filter(q=>q===to).length*.255)-Z)*.24
   if(Z>2.07)X+=(to-X)*.24
   g.position.set((X-1)*1.68,0,Z);g.rotation.z=t*.048+j
  })
 })

 break}
 case 10:{
 frame(p,5.47,5.07,patina)
 let wet,stamp
 sync(()=>{if(stamp!==s.moves){stamp=s.moves;wet=flow(s)}})
 cells((g,j)=>{
  target(g,j)
  box(g,iron,0,0,.002,.98,.98,.098)
  if(coupled(s,j))for(let y of [-.351,-.277])box(g,gold,.49,y,.196,.311,.039,.082)
  ring(g,bronze,0,0,.05,.425,.025)
  for(let k of [-1,1])screw(g,.415*k,.41,.052,.043)
  let b=live(g)
  disc(b,blue,0,0,.065,.401,.08,30)
  disc(b,bronze,0,0,.176,.236,.216,24)
  ring(b,gold,0,0,.28,.192,.022)
  let gem=sphere(b,water,0,0,.273,.144);gem.userData.live=true;gem.scale.z=.64
  for(let k=0;k<4;k++)if(s.pipes[j]>>k&1){
   let q=group(b);q.rotation.z=-k*PI/2
   line(q,brass,[0,0,.2],[0,.5,.2],.26,true)
   for(let y of [.26,.426])disc(q,bronze,0,y,.2,.151,.073,16).rotation.x=PI/2
   let fluid=box(q,dark,0,.34,.357,.064,.317,.028);fluid.userData.live=true
   sync(()=>fluid.material=wet.has(j)?jade:iron)
  }
  bake(b)
  sync(d=>{b.rotation.z=-d[j]*PI/2;gem.material=wet.has(j)?(j?jade:M.lamp):iron})
 })

 break}
 case 9:{
  frame(p,5.48,5.08,walnut)
  box(p,dark,0,0,.014,4.83,4.5,.037)
  starfield(group(p,0,0,.034))
  let bounce=new T.PointLight(0x42ffda,1.12,1.85,2)
  p.add(bounce);sync(()=>bounce.position.set(...xy(v.at(-1)),.61))
  if(s.watch||s.k===3||s.k===7){
   let back=group(p,0,0,-.88);back.rotation.y=PI
   box(back,iron,0,0,0,4.72,4.2,.14)
   for(let k of [-1,1])for(let m of [-1,1]){
    line(back,brass,[0,0,.1],[2.1*k,1.82*m,.1],.104,true)
    bolt(back,2.1*k,1.82*m,.14,.16)
   }
   for(let r of [1.32,1.46,1.67])ring(back,gold,0,0,.1,r,.027)
   ticks(back,1.57,.114,120,1)
   text(back,0,1,.15,'VII   /   013',.28)
   let barrel=live(back);gear(barrel,1.03,33,.19,brass,.13)
   disc(back,bronze,0,0,.19,.77,.32)
   ring(back,gold,0,0,.34,.63,.054)
   let seal=hit(disc(back,red,0,0,.37,.55,.23),99)
   text(back,0,0,.495,'XIII',.4)
   sync((d,t)=>{barrel.rotation.z=t*.17;seal.material=s.locked?red:jade})
  }
  cells((g,j)=>{
   if(!s.mask[j]){screw(g,0,0,0,.074);return}
   target(g,j)
   for(let a of ns(j,w,h))if(a>j&&s.mask[a]){
    let b=group(g);b.rotation.z=a===j+1?-PI/2:PI
    box(b,bronze,0,.5,.02,.081,.94,.05)
    let beam=box(b,brass,0,.5,.05,.036,.9,.024);beam.userData.live=true
    sync(()=>beam.material=v.includes(j)&&v.includes(a)&&Math.abs(v.indexOf(j)-v.indexOf(a))===1?light:brass)
   }
   disc(g,black,0,0,.06,.299,.13);ring(g,brass,0,0,.119,.26,.025)
   around(g,8,.177,.146,(q,k)=>leaf(q,gold,0,0,0,.056,k%2?.101:.217,.017))
   if(s.keys?.includes(j)){disc(g,black,0,.336,.147,.17,.05);text(g,0,.336,.187,['I','II','III'][s.keys.indexOf(j)],.199)}
   let gem=sphere(g,jade,0,0,.185,.134);gem.userData.live=true
   let halo=ring(g,jade,0,0,.154,.318,.014);halo.userData.live=true
   sync((d,t)=>{gem.material=v.at(-1)===j?jade:v.includes(j)?M.patina:iron;halo.visible=v.at(-1)===j;halo.scale.setScalar(1+.09*sin(t*4));gem.position.z=v.includes(j)?.234:.169})
  })
  break}
 }
}
