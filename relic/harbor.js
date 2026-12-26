import * as T from 'three'
import {M,V,PI,tau,mesh,box,disc,lathe,ring,band,sphere,line,group,gear,around,bake,print,screw,ticks,leaf,text,rng} from './shop.js'
import {beacon} from './first.js'
import {sites,N,tideSide,overflow,bearing,remaining,buoyCell,sinkAfter} from './watch.js'
const draw=[]
export function harbor(root,s){
 const p=group(root),hits=[],steps=[],sync=f=>steps.push((d,t,l,u)=>f(s.v,t,u,l))
 const live=(a,...v)=>{let b=group(a,...v);b.userData.live=true;return b}
 function hit(a,id,x,y,z,w,h=w){
  const m=box(a,M.black,x,y,z,w,h,.15,0)
  m.visible=false;m.userData.live=true;hits.push({id,a:m,kind:'tap',point:V(),priority:0})
 }
 function key(id,x,y,label,color=M.jade,r=.31,z=.1){
  let g=live(p,x,y,z)
  disc(g,M.black,0,0,0,r+.045,.114)
  disc(g,M.gold,0,0,.05,r,.123)
  disc(g,M.dark,0,0,.117,r-.036,.067)
  let lamp=ring(g,color,0,0,.16,r-.065,.021);lamp.userData.live=true
  if(label)text(g,0,0,.166,label,r*.96,'#fff4cd',r*1.4)
  hit(g,id,0,0,.18,2*r+.055)
  sync((v,t,u,f)=>g.position.z+=(z-(f===id?.068:0)-g.position.z)*.25)
  return {g,lamp}
 }
 function hull(x,y,z,m=M.wood){
  let a=live(p,x,y,z)
  for(let j=0;j<7;j++){
   let b=disc(a,j===6?M.gold:j===5?M.dark:m,0,0,.021*j,.112+.009*j,.027,26)
   b.scale.y=1.82
  }
  box(a,M.elm,0,-.026,.133,.22,.31,.08)
  box(a,M.white,0,-.026,.208,.193,.18,.12)
  for(let k of [-1,1]){
   box(a,M.ink,k*.099,-.032,.216,.014,.103,.054,0)
   sphere(a,k>0?M.jade:M.red,k*.135,0,.15,.029)
  }
  box(a,M.walnut,0,-.031,.278,.246,.235,.05)
  disc(a,M.black,0,-.079,.345,.054,.134)
  disc(a,M.brass,0,-.079,.395,.062,.024)
  sphere(a,M.lamp,0,.175,.194,.045)
  line(a,M.brass,[0,.117,.119],[0,.117,.49],.022,true)
  line(a,M.gold,[0,.22,.135],[0,.117,.49],.009,true)
  box(a,M.red,.061,.117,.446,.12,.017,.065,0)
  bake(a);return a
 }
 function pond(w,h,z=-.01){
  let r=rng(321)
  box(p,M.blue,0,0,z-.099,w,h,.125)
  // Three crossing swells, dark under the lip, jade over the reef shelves.
  const water=new T.PlaneGeometry(w,h,144,144),pos=water.attributes.position
  const crests=[],tint=[],reefs=(s.rocks||[]).map(id=>[(id%6-2.5)*.749,(2.5-Math.floor(id/6))*.749])
  for(let j=0;j<pos.count;j++){
   const x=pos.getX(j),y=pos.getY(j)
   const edge=Math.min(w/2-Math.abs(x),h/2-Math.abs(y))
   let d=1
   for(const [u,v] of reefs)d=Math.min(d,Math.hypot(x-u,y-v))
   const chop=Math.sin(17*x-7*y+2*Math.cos(5*y))*.005+Math.sin(8*x+32*y+Math.cos(9*x))*.003
   const a=Math.sin(x*4+y*9+Math.sin(x*3)),b=Math.cos(x*11-y*3+2*Math.sin(y*4))
   pos.setZ(j,.007*a+.005*b+chop)
   const surf=Math.max(0,1-Math.abs(d-.291+chop*4)/.156)
   const light=Math.min(1,.27+edge*2.8)*(.74+.17*a+.09*b)
   tint.push(light*(.003+.05*surf),light*(.083+.295*surf),light*(.143+.144*surf))
   if(surf>.19&&r()<.44*surf)crests.push(x,y,surf)
  }
  water.setAttribute('color',new T.Float32BufferAttribute(tint,3))
  water.computeVertexNormals()
  const swell=mesh(p,water,new T.MeshStandardMaterial({vertexColors:true,metalness:.25,roughness:.29}),0,0,z)
  const froth=live(p,0,0,z+.035)
  for(let i=0;i<crests.length;i+=3){
   const [x,y,v]=crests.slice(i,i+3)
   if(Math.abs(x)>w*.5-.04||Math.abs(y)>h*.5-.04)continue
   const q=mesh(froth,new T.CircleGeometry(.005+r()*.017*v,6),r()>.54?M.white:M.jade,x,y,r()*.011)
   q.scale.x=1+r()*1.42;q.rotation.z=r()*PI
  }
  bake(froth)
  sync((v,t)=>{
   swell.scale.z=.77+.18*Math.sin(t*1.54)
   froth.position.x=.018*Math.sin(t*2)
   froth.position.y=.012*Math.cos(t*2.43)
  })
  for(const k of [-1,1]){
   box(p,M.bronze,0,h/2*k,z+.02,w+.066,.072,.104)
   box(p,M.bronze,w/2*k,0,z+.02,.072,h,.104)
   box(p,M.gold,0,(h/2-.029)*k,z+.073,w,.016,.014,0)
   box(p,M.gold,(w/2-.029)*k,0,z+.073,.016,h,.014,0)
  }
 }
 function chest(w,h,m=M.walnut){
  box(p,m,0,0,-.44,w,h,.79,.13)
  box(p,M.bronze,0,0,-.61,w+.07,h+.07,.091)
  box(p,M.dark,0,0,-.052,w-.34,h-.34,.113)
  for(let j of [-1,1])for(let k of [-1,1]){
   const x=(w/2-.13)*k,y=(h/2-.13)*j
   line(p,M.gold,[x,y,0],[-x,y,0],.035)
   line(p,M.brass,[x,y,0],[x,-y,0],.057)
   box(p,M.brass,x-.19*k,y,0,.556,.19,.072)
   box(p,M.brass,x,y-.19*j,0,.19,.556,.072)
   screw(p,x,y,.04,.069)
  }
 }
 draw[s.i-30]({p,s,sync,live,hit,key,chest,hull,pond})
 bake(p)
 return {hits,steps,plate:p}
}
draw[0]=({p,s,sync,live,key,chest,hull,pond})=>{
 const {black,iron,brass,gold,light,red,elm,steel,jade}=M
 const point=j=>[(j%6-2.5)*.749,(2.5-Math.floor(j/6))*.749],r=rng(34)
 chest(5.37,5.37,M.wood);pond(4.5,4.5,.022)
 for(let j of [-1,1])for(let k=0;k<6;k++){
  let a=.749*(k-2.5)
  box(p,gold,j*2.317,a,.031,.12,.026,.044)
  box(p,gold,a,j*2.317,.031,.026,.12,.044)
 }
 for(let id of s.rocks){
  let [x,y]=point(id)

  for(let j=0;j<8;j++){
   const b=mesh(p,new T.DodecahedronGeometry(j?.112:.224,j?0:1),j%3?iron:M.dark,x+(j?r()*.44-.22:0),y+(j?r()*.44-.22:0),.072)
   b.rotation.set(r(),r(),r());b.scale.z=1.41
   if(!j){
    const pos=b.geometry.attributes.position
    for(let k=0;k<pos.count;k++){
     let x=pos.getX(k),y=pos.getY(k),z=pos.getZ(k),f=1+.17*Math.sin(59*x+13*z)*Math.cos(31*y)
     pos.setXYZ(k,x*f,y*f,z*f)
    }
    b.geometry.computeVertexNormals()
    disc(p,M.red,x,y,.363,.075,.034)
    disc(p,M.brass,x,y,.39,.046,.033)
    for(let n=0;n<7;n++){
     let a=r()*tau
     box(p,n%3?M.patina:steel,x+.274*Math.sin(a),y+.267*Math.cos(a),.06,.035+r()*.097,.022,.009,0).rotation.z=-a
    }
   }
  }
 }
 let [dx,dy]=point(s.dock)
 ring(p,M.beam,dx,dy,.087,.268,.024)
 for(let k of [-1,1]){
  for(let j=0;j<6;j++)box(p,elm,dx+.305*k,dy-.23+j*.091,.107,.119,.083,.089,.012)
  for(let j of [-1,1]){
   disc(p,black,dx+k*.31,dy+j*.226,.186,.064,.31)
   sphere(p,M.lamp,dx+k*.31,dy+j*.226,.342,.05)
  }
 }
 s.buoys.forEach((j,n)=>{
  let [x,y]=point(j),g=live(p,x,y,.058)
  disc(g,red,0,0,.041,.254,.09);disc(g,brass,0,0,.091,.213,.03)
  disc(g,black,0,0,.119,.174,.076)
  text(g,0,0,.167,['I','II','III'][n],.241)
  let lamp=ring(g,gold,0,0,.16,.208,.034)
  if(s.first)sync(beacon(p,x,y,n,s.v[1],s))
  sync(([pos,k],t)=>{
   lamp.material=k===n?M.lamp:k>n?light:steel
   g.position.z+=(pos===j?-.084-g.position.z:.066+Math.sin(t*3+n)*.019-g.position.z)*.16
   lamp.scale.setScalar(k===n?1+.16*Math.sin(t*5):1)
  })
 })
 if(!s.k){
  const bottle=live(p,...point(12),.145)
  let mark=ring(bottle,M.light,0,0,0,.226,.017)
  const o=group(bottle,0,0,.026)
  o.rotation.set(1.24,.49,-.56)
  lathe(o,M.jade,0,0,0,[[0,-.171],[.079,-.17],[.083,.063],[.046,.127],[.041,.236],[0,.24]],24)
  disc(o,M.elm,0,0,.252,.047,.044);disc(o,M.paper,0,0,-.031,.086,.116)
  sync(([pos,k,saved],t)=>{
   bottle.visible=!saved;bottle.position.z=.146+Math.sin(3*t)*.027
   mark.scale.setScalar(1+.19*Math.sin(t*4))
  })
 }
 // Cork, canvas bands and a cast wheel. Each brass rivet is one move
 // of buoyancy. When recovered, the wheel travels on the boat.
 let salvage
 if(s.k){
  let [x,y]=point(buoyCell),g=live(p,x,y,.16)
  ring(g,red,0,0,0,.212,.076)
  around(g,4,.212,0,a=>box(a,M.white,0,0,.006,.115,.158,.139,.023))
  ring(g,brass,0,0,.058,.119,.021)
  around(g,6,.065,.06,a=>box(a,brass,0,0,0,.018,.121,.032))
  screw(g,0,0,.074,.043)
  const rivets=N(sinkAfter,j=>{let a=j*tau/sinkAfter;return sphere(g,M.lamp,.327*Math.sin(a),.327*Math.cos(a),0,.023)})
  let halo=ring(g,M.lamp,0,0,0,.301,.009)
  sync((v,t)=>{
   const left=remaining(s)
   g.position.z+=((left?.149+.022*Math.sin(4*t):-.52)-g.position.z)*.085
   g.rotation.x=.149*Math.cos(3*t);g.rotation.z=.17*Math.sin(2*t)
   halo.scale.setScalar(1+.12*Math.sin(t*(left<4?8:4)))
   rivets.forEach((o,j)=>o.visible=j<left)
   g.visible=!!left||g.position.z>-.11
  })
 }
 const ship=hull(...point(s.v[0]),.073)
 if(s.k){
  salvage=live(ship,0,-.107,.45)
  ring(salvage,red,0,0,0,.109,.029)
  around(salvage,6,.055,0,a=>box(a,brass,0,0,0,.014,.112,.027))
  screw(salvage,0,0,.011,.03)
  sync(()=>salvage.visible=!!s.salvaged)
 }
 const glow=new T.PointLight(0xffaf56,1.7,2)
 ship.add(glow);glow.position.set(0,.17,.47)
 let aim=0
 const foam=N(10,k=>{
  let m=live(p,...point(s.v[0]),.064)
  for(let z of [-1,1])box(m,k%2?M.steel:M.jade,z*.108,0,0,.052,.023,.015,0).rotation.z=z*.518
  return m
 })
 sync(([j,k],t)=>{
  let [x,y]=point(j),a=ship.position,u=x-a.x,v=y-a.y
  if(Math.hypot(u,v)>.016)aim=Math.atan2(-u,v)
  ship.rotation.z+=.24*Math.atan2(Math.sin(aim-ship.rotation.z),Math.cos(aim-ship.rotation.z))
  ship.rotation.y=Math.sin(t*2.8)*.078
  foam.forEach((m,k)=>{
   const last=k?foam[k-1]:ship
   m.position.x+=(last.position.x-m.position.x)*.3
   m.position.y+=(last.position.y-m.position.y)*.3
   m.rotation.z=aim
   m.visible=m.position.distanceTo(ship.position)>.436
   m.scale.setScalar(1+k*.08)
  })
  a.lerp(V(x,y,.08+.022*Math.cos(t*2.3)),.146)
 })
 for(let j=0;j<4;j++){
  let a=j*PI/2,x=Math.sin(a),y=Math.cos(a)
  let {g,lamp}=key(j,x*2.535,y*2.535,'',jade,.344)
  leaf(g,M.beam,0,0,.169,.233,.355).rotation.z=-a
  const beam=live(p),wake=box(beam,light,0,0,0,.022,1,.017,0)
  for(let k of [-1,1])box(beam,M.patina,k*.071,0,-.017,.012,1,.017,0)
  sync(([pos],t)=>{
   let path=bearing(s,j),[x0,y0]=point(pos),length=path.length*.749
   lamp.material=path.length?light:iron;beam.visible=!!path.length&&!s.won
   beam.position.set(x0+x*length/2,y0+y*length/2,.097);beam.rotation.z=-a;beam.scale.y=length||1
   wake.scale.x=.64+.33*Math.sin(t*5)
  })
 }
}
// Raise the cross above handles, cargo and glass, even on a tilted board.
function warning(live,p,x,y,z,r){
 const g=live(p,x,y,z)
 disc(g,M.red,0,0,0,r,.042)
 ring(g,M.beam,0,0,.021,r*.96,.012)
 for(let k of [-1,1])box(g,M.beam,0,0,.035,r*1.4,r*.24,.018,0).rotation.z=k*.785
 return g
}
draw[1]=({p,s,sync,live,hit,key,chest})=>{
 const {black,brass,bronze,iron,gold,jade,red,water,glass,steel}=M
 chest(5.29,5.32,iron)
 if(s.watch?.valve){
  let g=live(p,2.35,0,.057);g.scale.setScalar(.81)
  disc(g,M.black,0,0,0,.481,.184)
  ring(g,brass,0,0,.126,.426,.032)
  ring(g,red,0,0,.206,.322,.066)
  around(g,6,.163,.212,a=>box(a,red,0,0,0,.056,.32,.056))
  screw(g,0,0,.226,.112)
  let halo=ring(g,M.lamp,0,0,.138,.4,.016)
  sync((v,t)=>{g.rotation.z+=((s.valve?0:-2.56)-g.rotation.z)*.104;halo.visible=!!s.valve;g.position.z=s.valve?.057:-.14})
  if(s.valve)hit(g,99,0,0,.259,.84)
 }
 for(let side of [-1,1]){
  line(p,bronze,[-2.41,side*1.51,.12],[2.41,side*1.51,.12],.214,true)
  for(let x of [-2.27,-.755,.755,2.27]){
   disc(p,brass,x,side*1.51,.14,.171,.276)
   screw(p,x,side*1.51,.287)
  }
 }
 for(let j=0;j<3;j++){
  let x=(j-1)*1.51
  for(let k of [-1,1]){
   line(p,brass,[x+.418*k,-1.42,.239],[x+.418*k,1.39,.239],.076,true)
   box(p,black,x,k*1.354,.252,.974,.217,.54)
   box(p,brass,x,k*1.301,.252,.988,.091,.549)
   screw(p,x-.33,k*1.35,.542);screw(p,x+.33,k*1.35,.542)
  }
  // Separate curved shells and a shallow concave meniscus inside the sight glass.
  const h=live(p,x,-1.23,.212)
  const liquid=new T.MeshStandardMaterial({color:0x008ea8,roughness:.19,metalness:.22,emissive:0x00343b})
  mesh(h,new T.CylinderGeometry(.319,.319,1,44),liquid,0,.5,0).scale.z=.69
  const shell=new T.MeshStandardMaterial({color:0xb8f9ff,metalness:.51,roughness:.12,transparent:true,opacity:.25,depthWrite:false})
  mesh(p,new T.CylinderGeometry(.365,.365,2.56,48,1,true),shell,x,0,.212).scale.z=.77
  const cap=live(p,x,0,.212)
  disc(cap,M.jade,0,0,0,.318,.036).rotation.x=-PI/2
  ring(cap,M.light,0,.01,0,.309,.015).rotation.x=-PI/2
  cap.scale.z=.69
  const bubbles=N(9,n=>{
   let b=live(p,x+.17*Math.sin(n*5),0,.437)
   ring(b,n%3?M.steel:M.jade,0,0,0,.009+.007*(n%4),.004,12)
   return b
  })
  for(let side of [-1,1]){
   box(p,M.steel,x+.345*side,0,.314,.014,2.456,.013,0)
   box(p,M.gold,x+.351*side,0,.26,.019,2.456,.013,0)
   for(let y of [-1,1])box(p,M.white,x+side*.291,y*.725,.393,.011,.731,.011,0)
  }
  for(let k=0;k<=6;k++){
   box(p,k===6?red:gold,x-.237,k*.391-1.227,.551,.221,.022,.021,0)
   if(k)text(p,x+.212,k*.391-1.394,.56,k,.163)
  }
  let {lamp,g}=key(j,x,-2.029,'',jade,.409,.233)
  let wheel=live(g,0,0,.18)
  around(wheel,6,.139,0,(b,k)=>box(b,brass,0,0,0,.046,.28,.043))
  ring(wheel,red,0,0,0,.244,.042);screw(wheel,0,0,.044,.088)
  hit(p,j,x,0,.539,.96,2.64)
  disc(p,black,x,1.992,.134,.382,.288);ring(p,brass,x,1.992,.293,.347,.033)
  let digits=N(4,j=>text(p,x,1.992,.312,'+'+j,.348))
  let small=N(4,j=>text(p,x+.557,1.991,.312,'+'+j,.204,'#aadfd5'))
  const danger=warning(live,g,0,0,.33,.286)
  let arrow=live(p,0,-2.021,.271)
  if(s.k)leaf(arrow,M.light,0,0,0,.181,.29)
  sync((v,t,u,f)=>{
   h.scale.y+=(Math.max(.008,Math.min(6.2,v[j])*.391)-h.scale.y)*.125
   cap.position.y=-1.23+h.scale.y+.006*Math.sin(t*7+j)
   cap.rotation.z=.027*Math.sin(t*5+j)
   bubbles.forEach((b,n)=>{
    const y=(t*(.161+.021*n)+n*.31)%1
    b.position.y=-1.23+y*h.scale.y
    b.visible=h.scale.y>.12
    b.scale.setScalar(Math.sin(PI*y))
   })
   digits.forEach((a,n)=>a.visible=n===s.rain[v[3]]?.[j]&&!s.won)
   small.forEach((a,n)=>a.visible=n===s.rain[v[3]+1]?.[j]&&!s.won&&!s.spill)
   danger.visible=!s.won&&!s.spill&&overflow(s,j)
   lamp.material=danger.visible?red:gold
   arrow.position.x=x+.534*tideSide(s)
   arrow.rotation.z=-PI/2*tideSide(s)
   if(f===j)wheel.rotation.z-=.094
  })
 }
}
import {watchman} from './watch.js'
draw[2]=({p,s,sync,live,chest,key})=>{
 const {walnut,brass,black,iron,red,jade,steel,gold}=M
 chest(5.63,4.94,M.wood)
 for(let j=-4;j<=4;j++)box(p,walnut,j*.56,.21,.031,.552,3.67,.066)
 const x=j=>(j-3)*.72,y=j=>(1-j)*.74+.17
 let peephole=group(p,0,1.71,.123)
 box(peephole,iron,0,0,0,3.14,.679,.15)
 box(peephole,black,0,0,.08,2.68,.481,.05)
 for(let side of [-1,1])for(let j of [-1,1])screw(peephole,1.446*side,.227*j,.072,.053)
 for(let j=-5;j<=5;j++)line(peephole,brass,[j*.242,-.296,.207],[j*.242,.296,.207],.055,true)
 // A glint behind the grille moves independently of the advance warning lamps.
 const glance=live(peephole,0,0,.122)
 const slit=print(glance,0,0,.019,1.24,.437,(c,w,h)=>{
  c.scale(w/560,h/200)
  c.beginPath();c.moveTo(5,115);c.bezierCurveTo(177,-38,373,-13,555,91)
  c.bezierCurveTo(425,190,245,260,5,115);c.closePath();c.clip()
  const glow=c.createRadialGradient(276,95,56,276,101,285)
  glow.addColorStop(0,'#ffe1ab');glow.addColorStop(.7,'#ad6136');glow.addColorStop(1,'#260f0b')
  c.fillStyle=glow;c.fillRect(0,0,560,200)
  c.translate(278,92)
  const rand=rng(632)
  for(let [r,m] of [[119,'#271416'],[105,'#8e5021'],[63,'#100c09']]){
   c.fillStyle=m;c.beginPath();c.arc(0,0,r,0,tau);c.fill()
   if(r===105)for(let j=0;j<127;j++){
    c.rotate(tau/127);c.fillStyle=j%2?'#ffd98299':'#33180099';c.fillRect(0,56,3,24+rand()*25)
   }
  }
  for(let [x,y,r] of [[-47,-35,23],[-70,1,7],[51,38,9]]){
   c.fillStyle='#fffde0';c.beginPath();c.arc(x,y,r,0,tau);c.fill()
  }
 },410)
 slit.material.emissiveMap=slit.material.map;slit.material.emissive.setHex(0xffba7c)
 sync((v,t)=>{
  glance.visible=v[4]!==2&&!s.won
  glance.position.x=s.spill?(v[0]-3)*.18:.66*Math.tanh(2.9*Math.sin(.87*t))
  glance.scale.y=s.spill?1:1-.91*Math.max(0,Math.cos(t*1.41))**114
  slit.material.emissive.setHex(s.spill?0xff2607:0xffc582)
  slit.material.emissiveIntensity=s.spill?2.2:.64
 })
 for(let j=0;j<3;j++){
  box(p,black,0,y(j),.083,4.94,.625,.05)
  for(let k of [-1,1])box(p,brass,0,y(j)+k*.323,.111,4.94,.049,.065)
  for(let n=0;n<7;n++){
   let g=group(p,x(n),y(j),.114)
   disc(g,iron,0,0,.029,.25,.058)
   let b=disc(g,red,0,0,.081,.174,.055);b.userData.live=true
   let h=s.hatches.findIndex(([a,u])=>a===n&&u===j)
   if(h>=0){
    const hoop=ring(g,gold,0,0,.097,.26,.042);hoop.userData.live=true
    sync(v=>hoop.material=v[3]>h?jade:M.beam)
   }
   const cross=live(g)
   for(let k of [-1,1])box(cross,M.beam,0,0,.121,.242,.036,.013,0).rotation.z=k*.78
   sync(()=>{cross.visible=watchman(s)[n]===j&&!s.won;b.material=cross.visible?red:n===6?jade:iron})
  }
 }
 let a=live(p,x(0),y(1),.283)
 if(!s.k){box(a,M.elm,0,0,0,.61,.381,.28);for(let k of [-1,1])box(a,gold,k*.184,0,0,.063,.4,.317)}
 else{disc(a,brass,0,0,0,.294,.164);ring(a,gold,0,0,.1,.235,.025)}
 sphere(a,M.light,0,0,.143,.119)
 sync(([i,j],t)=>{a.position.lerp(V(x(i),y(j),.283),.22);a.rotation.y=.106*Math.sin(t*2.49)})
 const atFeet=warning(live,a,0,0,.321,.214)
 for(let j=0;j<4;j++){
  const {g,lamp}=key(j,(j-1.5)*1.07,-1.78,['↑','→','↓','⌛'][j],j===3?gold:jade,.407)
  if(j===3){
   const danger=warning(live,g,.215,.209,.226,.139)
   sync(([col,row])=>{
    atFeet.visible=danger.visible=!s.won&&watchman(s)[col]===row
    lamp.material=danger.visible?red:gold
   })
  }
 }
}
import {masks,printMask} from './watch.js'
draw[3]=({p,s,chest,hit,live,sync})=>{
 chest(5.93,4.79,M.iron)
 const screen=group(p,0,0,.115)
 box(screen,M.black,0,0,0,3.41,3.41,.181)
 for(let j of [-1,1]){
  box(screen,M.brass,0,j*1.676,.082,3.45,.052,.081)
  box(screen,M.brass,j*1.676,0,.082,.052,3.45,.081)
  for(let x=-3;x<=3;x++)disc(p,M.red,x*.435,j*1.954,.116,.092,.176)
 }
 function pane(g,h,f){
  for(let j=0;j<16;j++)f(j,(j%4-1.5)*h,(1.5-Math.floor(j/4))*h)
 }
 pane(screen,.785,(j,x,y)=>{
  disc(screen,M.bronze,x,y,.129,.34,.105)
  let a=disc(screen,M.lamp,x,y,.193,.237,.04);a.userData.live=true
  if(s.pattern>>j&1)ring(screen,M.beam,x,y,.227,.291,.024)
  sync(()=>a.material=printMask(s)>>j&1?M.iron:s.k?M.light:M.lamp)
 })
 s.v.forEach((_,id)=>{
  let x=id%2?2.261:-2.261,y=((s.v.length/2-1)/2-(id>>1))*1.013
  let g=live(p,x,y,.082)
  box(g,M.brass,0,0,0,.935,.926,.196)
  box(g,M.iron,0,0,.11,.878,.87,.045)
  pane(g,.187,(j,x,y)=>box(g,masks[id]>>j&1?M.white:M.dark,x,y,.141,.143,.143,.025,0))
  hit(g,id,0,0,.171,.959,.958);bake(g)
  sync(v=>{g.position.x+=(x*(v[id]?.927:1)-g.position.x)*.23;g.position.z+=((v[id]?.239:.082)-g.position.z)*.21})
 })
}
draw[4]=({p,s,sync,chest,hull,hit,live,pond})=>{
 chest(5.66,5.18);pond(4.82,4.71,.074)
 for(let a of [-1,1]){
  for(let j=-9;j<=9;j++)box(p,j%3?M.elm:M.wood,1.93*a,j*.241,.133,1.2,.232,.218,.017)
  for(let j=-2;j<=2;j++){
   disc(p,M.walnut,a*1.422,j*1.009,.205,.099,.482)
   ring(p,M.gold,a*1.422,j*1.009,.395,.103,.015)
  }
  for(let j=0;j<3;j++)leaf(p,M.white,a*(.191+j*.317),a*1.6,.124,.19,.276).rotation.z=-a*PI/2
 }
 let boat=hull(-.7,0,.13)
 boat.scale.setScalar(2.65);hit(boat,9,0,0,.496,.423,.719)
 sync(([bank,crew,side],t)=>{
  boat.position.lerp(V(side?.714:-.714,0,.131+.014*Math.sin(t*3.77)),.127)
  boat.rotation.y=.067*Math.cos(t*2.3)
 })
 s.weights.forEach((w,j)=>{
  const y=((s.weights.length-1)/2-j)*.867,g=live(p,-2,y,.342)
  const ingot=s.k&&w===1
  disc(g,ingot?M.steel:M.brass,0,0,0,.367,.167)
  disc(g,ingot?M.iron:M.black,0,0,.099,.297,.082)
  text(g,0,0,.151,w,.38)
  let a=ring(g,M.gold,0,0,.14,.301,.025)
  hit(g,j,0,0,.184,.797)
  sync(([bank,crew,side])=>{
   let pos=bank>>j&1,sel=crew>>j&1
   g.position.lerp(V((pos?1:-1)*(sel?1.616:1.989),y,sel?.492:.342),.19)
   a.material=sel?M.light:side===pos?M.gold:M.patina
  })
 })
}
draw[5]=({p,s,sync,hit,live,chest})=>{
 chest(5.71,4.8,M.wood)
 const n=s.score.length,w=4.69/n
 const x=j=>(j-(n-1)/2)*w
 for(let j=0;j<3;j++){
  let y=1.577-j*.838
  text(p,-2.474,y,.239,["I","II","III"][j],.16)
  box(p,M.black,0,y,.061,4.99,.777,.202)
  for(let side of [-1,1])box(p,M.gold,0,y+side*.351,.171,4.98,.028,.033)
  for(let m=0;m<n;m++){
   let is=s.score[m]===j
   disc(p,M.bronze,x(m),y,.178,.13,.083)
   if(!is){if(m%2===j%2)sphere(p,M.gold,x(m),y,.194,.083);continue}
   let hole=ring(p,M.jade,x(m),y,.235,.162,.041),note=sphere(p,M.light,x(m),y,.228,.104)
   hole.userData.live=note.userData.live=true
   sync(([k])=>{let a=s.k?n-1-m:m;note.visible=k>a;hole.material=k===a?M.light:M.jade})
  }
  let b=live(p,(j-1)*1.526,-1.257,.067)
  lathe(b,j===1?M.patina:M.brass,0,0,0,[[0,0],[.563,0],[.622,.082],[.608,.176],[.549,.176],[.366,.476],[.229,.573],[0,.575]])
  for(let k of [0,1,2])ring(b,M.gold,0,0,.17+k*.087,.55-k*.052,.019)
  disc(b,M.black,0,0,.595,.23,.069);text(b,0,0,.644,['I','II','III'][j],.246)
  hit(b,j,0,0,.554,1.28,1.123);bake(b)
  sync((v,t,u,f)=>b.rotation.y=f===j?.131*Math.sin(t*36):0)
 }
 let hand=live(p)
 box(hand,M.lamp,0,.739,.322,.039,2.467,.045)
 for(let y of [-.521,1.996])sphere(hand,M.beam,0,y,.322,.087)
 sync(()=>{let pos=s.beat+Math.min(.96,s.clock/s.period)-.5;hand.position.x=x(s.k?n-1-pos:pos)})
}
draw[6]=({p,s,sync,live,key})=>{
 const {gold,jade,iron,brass}=M
 disc(p,M.walnut,0,0,-.399,2.68,.787)
 disc(p,M.dark,0,0,.005,2.53,.097)
 band(p,brass,0,0,.034,2.56,.229,.169);ticks(p,2.556,.129,160,.814)
 for(let j=0;j<2;j++){
  let y=1.18-1.088*j,c=j?jade:gold
  box(p,M.black,0,y,.103,4.11,.669,.127)
  for(let a of [-1,1])line(p,c,[-2.03,y+a*.319,.17],[2.03,y+a*.319,.17],.048,true)
  for(let k=-2;k<=2;k++)disc(p,iron,k*.776,y,.161,.265,.084)
  let mark=live(p,0,y,.214)
  ring(mark,j?M.light:M.beam,0,0,0,.286,.032)
  const ball=live(p,0,y,.324)
  sphere(ball,c,0,0,0,.202)
  ring(ball,M.bronze,0,0,.079,.188,.019)
  sync(v=>{
   mark.position.x=(s.pins[Math.min(2,v[2])][j]-2)*.776
   ball.position.x+=((v[j]-2)*.776-ball.position.x)*.193
  })
 }
 const tape=live(p,0,-.678,.146)
 // The left slot will run next. Highlight its destination on the jade rail.
 const next=live(p,0,.092,.298)
 for(let k of [-1,1])leaf(next,M.light,0,k*.263,0,.108,.116).rotation.z=k>0?PI:0
 sync(v=>next.position.x=(((v[1]+(v[3]-1)*(s.k?-1:1)+5)%5)-2)*.776)
 box(tape,M.iron,0,0,0,2.518,.435,.055)
 s.v.slice(3).forEach((_,j)=>{
  let a=N(3,k=>text(tape,(j-(s.v.length-4)*.5)*.81,0,.046,['←','•','→'][k],.377))
  sync(v=>a.forEach((o,k)=>o.visible=v[j+3]===k))
 })
 for(let j=0;j<3;j++){
  let a=disc(p,M.red,(j-1)*.458,1.938,.112,.117,.149)
  a.userData.live=true;sync(v=>a.material=j<v[2]?M.light:M.red)
  key(j,(j-1)*1.018,-1.539,['←','•','→'][j],gold,.401)
 }
}
draw[7]=({p,s,chest,hull,sync,key,live})=>{
 chest(5.84,5.19)
 box(p,M.water,0,-1.941,.079,5.399,.604,.129)
 for(let k of [0,1]){
  const x=(k-.5)*2.609
  let ship=hull(x,.806,.136,k?M.red:M.wood)
  ship.scale.setScalar(1.67);ship.rotation.z=PI/2
  for(let j=0;j<=s.depth;j++)box(p,j===s.depth?M.light:M.gold,x-(k?-1:1)*1.094,.84-j*.265,.113,j%3?.131:.225,.021,.043,0)
  sync((v,t)=>{
   ship.position.y+=(.84-v[k]*.265-ship.position.y)*.152
   ship.rotation.z=PI*.5+.043*(v[1]-v[0])+(s.spill?.43:0)
  })
  for(let j=0;j<4;j++){
   let id=2*j+k,z=x+(j-1.5)*.595
   let {g,lamp}=key(id,z,1.835,s.lines[id],M.jade,.267)
   const rope=live(p,z,1.584,.179)
   box(rope,M.elm,0,-.5,0,.046,1,.044,0)
   sync(v=>{
    let cut=!!(v[2]>>id&1)
    rope.scale.y+=((cut?.043:Math.max(.05,1.56-ship.position.y))-rope.scale.y)*.244
    lamp.material=cut?M.iron:s.k&&v[3]===k?M.beam:M.light
    g.rotation.x=cut?1.18:0
   })
  }
 }
}
draw[8]=({p,s,chest,sync,hit,key})=>{
 chest(5.28,5.17,M.walnut)
 for(let j=0;j<4;j++){
  let x=(j%2-.5)*2.308,y=j<2?1.31:-.54
  const g=group(p,x,y,.102)
  box(g,M.wood,0,0,.018,2.21,1.76,.146)
  disc(g,M.brass,0,0,.112,.768,.246)
  disc(g,M.iron,0,0,.231,.682,.084)
  for(let n=-4;n<=4;n++){
   let h=Math.sqrt(.62**2-(n*.132)**2)
   line(g,M.bronze,[-h,n*.132,.292],[h,n*.132,.292],.064,true)
  }
  around(g,8,.721,.232,o=>screw(o,0,0,0,.036))
  let halo=ring(g,M.gold,0,0,.281,.664,.024)
  halo.userData.live=true
  let core=disc(g,M.black,0,0,.381,.28,.158)
  core.userData.live=true
  text(g,0,0,.475,['I','II','III','IV'][j],.262)
  hit(g,j,0,0,.472,1.6,1.6)
  sync(([a,b],t,u,f)=>{halo.material=a===j?M.light:b>>j&1?M.jade:M.gold;core.position.z=.381+(f===j?.043*Math.sin(t*57):0)})
 }
 key(4,0,-1.848,'!',M.red,.411)
}
import {sensor,angleOf} from './watch.js'
draw[9]=({p,s,sync,live,key,chest})=>{
 chest(5.24,5.52,M.iron)
 const g=group(p,0,.187,.118)
 box(g,M.blue,0,.31,0,4.42,3.65,.087)
 for(let k of [-1,1]){
  box(g,M.gold,k*2.22,.27,.109,.072,3.8,.223)
  for(let j=-5;j<=7;j++)screw(g,k*2.339,j*.29,.072,.054)
 }
 for(let r of [.671,.828,1.49])ring(g,M.brass,0,.106,.078,r,.012)
 ticks(g,1.389,.076,96,.765)
 around(g,8,.593,.078,(a,j)=>leaf(a,j%2?M.patina:M.gold,0,0,0,.153,j%2?.336:.73,.014))
 for(let j=0;j<5;j++){
  let x=sensor(j)
  disc(g,M.black,x,1.912,.076,.324,.114)
  let a=ring(g,M.gold,x,1.912,.142,.27,.042)
  a.userData.live=true
  text(g,x,1.912,.152,j+1,.31)
  const {lamp}=key(j,(j-2)*.884,-1.994,j+1,M.jade,.378)
  const dir=(s.k?2-j:j-2)
  const aim=group(g,(j-2)*.884,-1.729,.148)
  aim.rotation.z=-dir*.43
  leaf(aim,M.beam,0,0,0,.105,.214)
  if(Math.abs(dir)===2)leaf(aim,M.beam,0,.117,0,.105,.214)
  box(g,M.brass,x,-1.44,.081,.022,.224,.026,0)
  sync(v=>{
   a.material=s.seq[v[1]]===j?M.beam:s.seq.slice(0,v[1]).includes(j)?M.light:M.bronze
   lamp.material=s.air?M.iron:M.jade
   if(a.material===M.beam)a.scale.setScalar(1.15);else a.scale.setScalar(1)
  })
 }
 let bat=live(g,0,-1.464,.167)
 box(bat,M.red,0,0,0,1.137,.119,.198)
 box(bat,M.brass,0,-.046,0,1.248,.139,.136)
 for(let j of [-1,1])screw(bat,j*.44,-.021,.101)
 const pearl=live(g)
 sphere(pearl,M.jade,0,0,0,.136);ring(pearl,M.gold,0,0,0,.137,.014)
 const light=new T.PointLight(0x77ffde,1.61,1.91)
 g.add(light)
 sync(v=>{
  let a=angleOf(v[0],s.k),b=s.shot
  bat.position.x=s.base||0;bat.rotation.z=-a;bat.position.y=-1.464+s.lift
  pearl.position.set(b.x,b.y,.235);pearl.quaternion.fromArray(b.q);light.position.copy(pearl.position);light.position.z+=.2
 })
}
