import {rigid} from './batch.mjs'
import * as T from './vendor/three.webgpu.js'
import {clamp,lerp,random} from './physics-m26.mjs'
import {kits} from './kits.mjs'
import {skier} from './moves-m26.mjs'
const V=(...p)=>new T.Vector3(...p),up=V(0,1,0),tau=2*Math.PI
function group(parent,x=0,y=0,z=0){
 let a=new T.Group();parent.add(a);a.position.set(x,y,z);return a
}
function mesh(parent,g,m,x=0,y=0,z=0){
 let a=new T.Mesh(g,m);a.position.set(x,y,z);parent.add(a);return a
}
function oval(p,m,x,y,z,rx,ry,rz){
 let o=mesh(p,new T.SphereGeometry(1,24,16),m,x,y,z);o.scale.set(rx,ry,rz);return o
}
function line(p,m,r,points){
 return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points.map(a=>V(...a))),Math.max(8,points.length*3),r,6,false),m)
}
// Elliptic garment sections. A pair of diagonal travelling folds and compressed seams.
function shell(p,m,rings,wrinkle=.0,seed=0){
 let a=[],b=[],uv=[],segments=36
 for(let i=0;i<rings.length;i++){
  let [y,w,d,z=0]=rings[i]
  for(let j=0;j<=segments;j++){
   let q=tau*j/segments,c=Math.cos(q),s=Math.sin(q),u=y*37+seed
   let fold=wrinkle*(.38*Math.cos(q*5+u*.4)+.62*Math.sin(1.8*u+s*3+c)*Math.pow(Math.abs(s),2)+.24*Math.sin(q*8+u))
   a.push(w*c*(1+fold),y+wrinkle*.051*Math.sin(q*4+u),z+d*s*(1+fold))
   uv.push(j/segments,y)
   if(i&&j){let k=i*(segments+1)+j;b.push(k-1,k,k-segments-2,k-segments-2,k,k-segments-1)}
  }
 }
 let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(a,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(b);g.computeVertexNormals()
 return mesh(p,g,m)
}
function section(p,m,profiles,lo,hi,f=.06){
 let rr=[]
 for(let i=1;i<profiles.length;i++){
  let [a,r]=profiles[i-1],[b,s]=profiles[i],n=Math.max(1,Math.ceil((b-a)*18))
  for(let k=0;k<n;k++)rr.push([lerp(a,b,k/n),lerp(r,s,k/n),lerp(r,s,k/n)*1.08])
 }
 rr.push([1,0,0]);let part=shell(p,m,rr,f,lo)
 const fn=(a,b)=>{let d=b.clone().sub(a);part.position.copy(a);part.scale.y=d.length();part.quaternion.setFromUnitVectors(up,d.normalize())};fn.node=part;return fn
}
function ski(p,base,red,white){
 let g=new T.BoxGeometry(1,.026,1.91,4,1,48),a=g.attributes.position
 for(let i=0;i<a.count;i++){
  let z=a.getZ(i),tip=clamp((-z-.69)/.265),tail=clamp((z-.8)/.155)
  a.setX(i,a.getX(i)*(.105+.043*z*z)*(1-.46*tip**6-.22*tail**3))
  a.setY(i,a.getY(i)+.118*tip**2+.045*tail**2+.009*Math.cos(z*4))
 }
 g.computeVertexNormals();mesh(p,g,base,0,.038,-.095)
 for(let z of [.52,.62,.69,-.64])mesh(p,new T.BoxGeometry(.111,.004,.048),z===.62?white:red,0,.051,z).rotation.y=-.28
 for(let s of [-1,1]){
  let z=s*.158
  oval(p,base,0,.087,z,.054,.052,.079)
  mesh(p,new T.BoxGeometry(.073,.029,.113),white,0,.119,z)
  mesh(p,new T.BoxGeometry(.045,.016,.111),red,0,.14,z)
  for(let side of [-1,1])line(p,base,.009,[[side*.036,.081,z],[side*.048,.13,z*.81],[side*.043,.156,z*.67]])
 }
 oval(p,base,0,.139,-.039,.087,.084,.19)
 shell(p,base,[[.135,.082,.09],[.167,.086,.1],[.26,.082,.091],[.29,.088,.1],[.292,0,0]])
 for(let side of [-1,1]){
  mesh(p,new T.BoxGeometry(.026,.082,.222),base,side*.063,.106,0)
  mesh(p,new T.BoxGeometry(.024,.055,.072),red,side*.068,.118,.043)
 }
 for(let y of [.177,.225,.26])shell(p,y===.225?white:red,[[y,.09,.104],[y+.014,.09,.104]])
}
function panel(parent,fabric,w,edge,trim){
 let g=new T.PlaneGeometry(1,1,48,26),a=g.attributes.position
 for(let j=0;j<=26;j++)for(let i=0;i<=48;i++){
  let t=i/48,u=j/26,x=w*(.104+t*.87),y=lerp(.425-.144*t,-.68+.92*t**1.25,u)
  if(!w){x=(t-.5)*(.21+.45*u);y=-u*.88}
  let lift=(w?.177:.073)*Math.sin(Math.PI*u)**.71*(w?Math.sin(Math.PI*t)**.5:1)
  let channel=.013*Math.pow(Math.abs(Math.sin((t-.13*u)*Math.PI*7)),.76)
  a.setXYZ(j*49+i,x,y+.04*Math.sin(Math.PI*u)*Math.sin(t*3.14),.016+lift+channel)
 }
 if(w){
  for(let k of [15,28,31,39,47]){
   let data=[]
   for(let j=0;j<=26;j+=2){
    let i=j*49+Math.min(48,k+Math.round(j*.16))
    data.push([a.getX(i),a.getY(i),a.getZ(i)+.002])
   }
   line(parent,(k===28||k===31)?trim:edge,k===28?.014:.004,data)
  }
  let hem=[]
  for(let i=0;i<=48;i+=3)hem.push([a.getX(1274+i),a.getY(1274+i),a.getZ(1274+i)+.001])
  line(parent,edge,.012,hem)
 }
 g.computeVertexNormals();return mesh(parent,g,fabric)
}
const fore=V(0,0,1),shaft=V()
// 两节骨头:从 a 到 b,长 p、q,弯向 pole
function bone(a,b,p,q,pole){
 let line=b.clone().sub(a),d=Math.max(.05,line.length());line.divideScalar(d)
 let far=Math.max(d,Math.abs(p-q)+.01),along=far>=p+q?p*d/(p+q):(p*p-q*q+far*far)/(2*far)*d/far,h=Math.sqrt(Math.max(0,p*p-along*along))
 if(far>=p+q)h=0
 pole.addScaledVector(line,-pole.dot(line)).normalize()
 return a.clone().addScaledVector(line,along).addScaledVector(pole,h)
}
export function rider(fly,ghost=false,kit=0){
 const look=kits[kit]||kits[0]
 const root=new T.Group(),pivot=group(root),body=group(pivot),head=group(body,0,.674,-.012),hips=fly?body:group(pivot),move=fly?null:skier(ghost)
 let cloth=makeCloth()
 function mat(color,roughness=.89,tex=true){
  return ghost?new T.MeshBasicMaterial({color:0x96fff8,transparent:true,opacity:.26,depthWrite:false}):new T.MeshStandardMaterial({color,roughness,side:T.DoubleSide,map:tex?cloth:null})
 }
 const red=mat(look.jacket),rust=mat(look.dark),black=mat(0x172433),pants=mat(look.pants),slate=mat(0x425563),snow=mat(0xfeeee1),shell1=mat(look.helmet),board=mat(look.board),tips=mat(look.tip),rubber=mat(0x0e131c,.52,false),metal=mat(0x90a3b3,.31,false),lens=mat(0xfa6c19,.16,false),lime=mat(0xffb62b)
 let torso=[]
 for(let j=0;j<=36;j++){
  let t=j/36,w=.193+.035*Math.sin(t*10)*.56+.066*Math.exp(-((t-.76)**2)*76)
  torso.push([.014+t*.589,w*(j===36?.49:1),.146+.016*Math.cos(t*8),-.016*t])
 }
 shell(body,red,torso,.056)
 shell(body,rust,[[.037,.212,.164],[.066,.226,.182],[.098,.221,.171]],.030)
 shell(hips,pants,[[-.149,0,0],[-.142,.149,.098,.01],[-.123,.193,.139,.01],[-.076,.212,.157,.004],[-.048,.217,.164],[.046,.191,.143],[.06,0,0]],.032)
 for(let s of [-1,1]){
  line(hips,black,.009,[[s*.185,-.043,.086],[s*.165,-.092,.088],[s*.113,-.147,.086]])
  line(hips,slate,.004,[[s*.179,-.047,.094],[s*.142,-.076,.124],[s*.095,-.102,.141]])
 }
 shell(hips,black,[[-.046,.215,.179],[.01,.229,.185],[.075,.227,.183]],.008)
 if(!fly){oval(body,red,0,.035,0,.2,.115,.158);oval(hips,pants,0,0,.004,.2,.1,.156)}   // 弯腰时接缝不露空
 for(let s of [-1,1]){
  line(body,rubber,.026,[[s*.165,.32,-.128],[s*.16,.559,-.092],[s*.14,.58,.044],[s*.13,.381,.161],[s*.188,.095,.1]])
  line(body,slate,.008,[[s*.156,.542,-.094],[s*.149,.592,.048],[s*.135,.398,.169]])
 }
 // High collar, gathered hood and pack with load straps
 oval(body,rust,0,.553,.058,.218,.102,.194)
 shell(body,red,[[.46,.119,.061,.154],[.51,.211,.139,.083],[.558,.216,.153,.073],[.615,.153,.129,.049],[.6,.121,.121,.02]],.079)
 shell(body,black,[[.582,.126,.12],[.697,.11,.1]])
 let pack=group(body,0,0,.173)
 for(let s of [-1,1]){
  line(body,rust,.007,[[s*.201,.154,.031],[s*.202,.233,.041],[s*.188,.308,.022],[s*.211,.41,.053]])
  line(body,slate,.006,[[s*.201,.061,.094],[s*.157,.06,.146],[s*.104,.06,.176]])
  for(let h of [.116,.131,.146,.161])line(body,black,.003,[[s*.228,h*.31,.025],[s*.214,h*.31,.079],[s*.19,h*.31,.115]])
  mesh(body,new T.BoxGeometry(.048,.063,.013),slate,s*.171,.046,.14).rotation.y=s*.85
  line(pack,rubber,.009,[[s*.153,.141,.014],[s*.153,.253,.048],[s*.15,.359,.049],[s*.113,.45,.058]])
  line(pack,rust,.004,[[s*.154,.235,.04],[s*.155,.201,.044],[s*.154,.166,.046]])
 }
 for(let j=0;j<4;j++)line(pack,slate,.003,[[.038,.206+j*.009,.112],[.071,.206+j*.009,.107],[.098,.206+j*.009,.094]])
 shell(pack,black,[[.077,0,0],[.069,.135,.079],[.11,.155,.098],[.37,.161,.095],[.473,.139,.077],[.489,.085,.061],[.49,0,0]],.031)
 shell(pack,pants,[[.145,.115,.061,.05],[.19,.142,.074,.039],[.367,.15,.066,.04],[.445,.111,.059,.031]],.04)
 for(let s of [-1,1]){
  line(pack,slate,.008,[[s*.118,.117,.065],[s*.128,.26,.084],[s*.124,.41,.072],[s*.073,.471,.046]])
  line(pack,black,.013,[[s*.163,.315,0],[s*.135,.317,.072],[s*.106,.317,.094]])
  line(pack,red,.006,[[s*.131,.184,.076],[s*.107,.122,.091],[s*.099,.094,.073]])
  mesh(pack,new T.BoxGeometry(.053,.01,.006),snow,s*.02,.362,.111).rotation.z=-s*.59
 }
 line(pack,metal,.004,[[-.089,.282,.106],[0,.284,.118],[.087,.282,.106]])
 line(pack,lime,.006,[[.071,.28,.11],[.075,.258,.124],[.072,.218,.118]])
 // Twin loops, zip welt and the retrieval handle
 line(pack,rubber,.009,[[-.07,.426,.058],[-.061,.49,.059],[0,.516,.064],[.061,.49,.059],[.07,.426,.058]])
 line(pack,lime,.006,[[-.048,.502,.064],[0,.519,.066],[.05,.501,.066]])
 for(let s of [-1,1]){
  for(let j=0;j<3;j++)mesh(pack,new T.BoxGeometry(.033,.013,.012),slate,s*.112,.181+j*.028,.083)
  line(pack,black,.006,[[s*.085,.18,.102],[s*.094,.274,.098],[s*.081,.403,.084]])
  line(pack,slate,.004,[[s*.086,.154,.085],[s*.072,.129,.098],[s*.048,.105,.092]])
  line(body,red,.006,[[s*.04,.501,.236],[s*.159,.546,.166],[s*.205,.569,.093]])
 }
 line(pack,slate,.006,[[-.114,.188,.086],[0,.158,.126],[.114,.188,.086]])
 line(pack,black,.005,[[-.073,.249,.106],[0,.227,.125],[.08,.249,.106]])
 for(let j=0;j<4;j++){
  let x=(j-1.5)*.013
  line(head,slate,.005,[[x,.166,.167],[x,.169,.165],[x,.188,.153]])
 }
 // Ski helmet with edge gasket, goggle band and paired vents
 oval(head,rubber,0,.071,-.011,.141,.159,.163)
 shell(head,fly?red:shell1,[[.047,.142,.171],[.083,.151,.177],[.147,.149,.17],[.192,.133,.154],[.224,.096,.12],[.244,.054,.065],[.25,0,0]])
 shell(head,black,[[.059,.154,.18],[.104,.156,.184]])
 oval(head,lens,0,.07,-.111,.155,.072,.093)
 line(head,snow,.003,[[-.113,.098,-.17],[-.043,.104,-.195],[.064,.099,-.189]])
 line(head,rubber,.005,[[-.114,.042,.117],[0,.04,.17],[.114,.042,.117]])
 for(let s of [-1,1]){
  line(head,slate,.004,[[s*.078,.187,.125],[s*.092,.159,.129],[s*.102,.123,.13]])
  line(head,rust,.007,[[s*.032,.179,.16],[s*.042,.149,.169],[s*.045,.121,.17]])
 }
 for(let s of [-1,1]){
  oval(head,black,.134*s,.009,.014,.023,.061,.067)
  line(head,rubber,.009,[[.06*s,.22,.079],[.055*s,.232,.054],[.051*s,.24,.016]])
  line(head,rubber,.007,[[.096*s,.182,.1],[.093*s,.2,.081],[.089*s,.209,.055]])
  line(head,red,.005,[[.137*s,.078,.082],[.116*s,.078,.123],[.099*s,.078,.139]])
 }
 mesh(head,new T.BoxGeometry(.043,.063,.015),rubber,0,.085,.18)
 let bones=[];bones.wings=[]
 function cast(node,min,max,r){bones.push([node,V(...min),V(...max),r])}
 if(!fly)cast(hips,[-.08,-.03,0],[.08,-.03,0],.4);cast(body,[0,0,0],[0,.483,0],.415);cast(head,[0,.048,0],[0,.139,0],.32)
 let animate=[]
 if(fly)bones.wings.push(panel(body,rust,0))
 for(let s of [-1,1]){
  const thigh=section(pivot,pants,[[0,.118],[.18,.129],[.62,.108],[.84,.099],[1,.095]],s,0,.083)
  const shin=section(pivot,pants,[[0,.096],[.14,.091],[.56,.079],[.81,.097],[.93,.096],[1,.091]],s*2,0,.09)
  const arm=section(pivot,red,[[0,.077],[.17,.111],[.58,.093],[.87,.087],[1,.073]],s,0,.088)
  const sleeve=section(pivot,red,[[0,.082],[.2,.093],[.61,.078],[.86,.079],[1,.062]],s*3,0,.081)
  const cuff=section(pivot,black,[[0,.071],[.5,.072],[1,.064]],s)
  const patch=section(pivot,rust,[[0,.12],[.5,.118],[1,.112]],s)
  const strap=section(pivot,slate,[[0,.071],[.5,.071],[1,.07]],s)
  const stripe=section(pivot,snow,[[0,.101],[.5,.101],[1,.099]],s)
  let hand=group(pivot),foot=group(pivot),kneecap=oval(pivot,pants,0,0,0,.099,.114,.107)
  let pocket=section(pivot,black,[[0,.126],[.27,.125],[.84,.121],[1,.118]],s)
  let piping=section(pivot,slate,[[0,.127],[.5,.128],[1,.126]],s)
  oval(hand,black,0,.008,0,.062,.091,.073);oval(hand,rubber,-s*.047,.014,-.023,.026,.046,.041)
  if(!fly){
   for(let j=0;j<4;j++){
    let y=.048-.023*j
    let finger=oval(hand,j%2?slate:pants,.032*s,y,-.038-.006*j,.037,.016,.033)
    finger.rotation.z=-s*.16
   }
   line(hand,slate,.008,[[.043*s,-.039,.023],[.056*s,-.009,.011],[.05*s,.034,-.018]])
   line(hand,red,.005,[[.046*s,-.042,.015],[.052*s,-.016,-.02],[.039*s,.009,-.052]])
   cast(hand,[0,0,0],[s*.094,-.637,1.053],.018)
   cast(foot,[0,0,-1],[0,0,.8],.105)
   ski(foot,rubber,board,tips)
   line(hand,metal,.009,[[0,.097,-.043],[s*.047,-.27,.505],[s*.094,-.637,1.053]])
   line(hand,black,.018,[[0,.084,-.059],[0,.012,.024],[0,-.078,.149]])
   let ring=group(hand,s*.088,-.589,.976)
   ring.rotation.x=.546
   mesh(ring,new T.TorusGeometry(.049,.006,6,20),black)
   for(let j=0;j<3;j++)mesh(ring,new T.BoxGeometry(.098,.006,.009),black).rotation.z=j*1.047
   oval(ring,black,0,0,0,.018,.018,.019)
   line(hand,rust,.011,[[s*.061,-.39,.686],[s*.072,-.458,.787],[s*.078,-.527,.888]])
  }else{
   shell(foot,black,[[-.121,0,0],[-.1,.073,.083],[-.052,.082,.09],[.078,.081,.086],[.117,.065,.07]])
   oval(foot,slate,0,-.035,-.083,.074,.081,.133)
   mesh(foot,new T.BoxGeometry(.131,.024,.248),rubber,0,-.123,-.041)
   for(let k=0;k<5;k++){
    for(let e of [-1,1])mesh(foot,new T.BoxGeometry(.059,.007,.033),k===4?slate:rubber,e*.033,-.137,.053-k*.047).rotation.y=e*.29
   }
   line(foot,snow,.009,[[-.063,-.026,.056],[0,-.021,.096],[.063,-.025,.056]])
   line(foot,red,.012,[[-.053,.041,.063],[0,.049,.095],[.053,.041,.063]])
   bones.wings.push(panel(body,red,s,black,snow))
   hand.scale.set(1.04,.69,.63)
   for(let j=0;j<4;j++){
    let len=[.101,.127,.121,.094][j]
    let finger=oval(hand,j===0?slate:black,s*(.021+.5*len),.047-.034*j,.026,.5*len,.019,.021)
    finger.rotation.z=s*(-.04-j*.056)
   }
   line(hand,rust,.012,[[s*.007,.059,.051],[s*.026,.004,.069],[s*.01,-.052,.056]])
   line(hand,slate,.01,[[-s*.034,.07,.044],[s*.002,.041,.069],[s*.058,.044,.053]])
  }
  rigid(foot);rigid(hand)
  for(let segment of [arm,sleeve,thigh,shin])cast(segment.node,[0,0,0],[0,1,0],.17)
  if(fly)animate.push((a,bob)=>{
   let knee=V(s*.237,-.41,.014+s*a*.034);foot.position.set(s*.39,-.86,.058)
   let hip=V(s*.099,-.04,.029).applyEuler(body.rotation).add(body.position)
   kneecap.position.copy(knee)
   pocket(hip.clone().lerp(knee,.393),hip.clone().lerp(knee,.576))
   piping(hip.clone().lerp(knee,.501),hip.clone().lerp(knee,.527))
   thigh(hip,knee);shin(knee,foot.position.clone().add(V(0,.04,0)))
   foot.rotation.set(-.18+s*a*.12,s*.15,-a*.21)
   let shoulder=V(s*.211,.462,0).applyEuler(body.rotation).add(body.position)
   let elbow=V(s*.581,.383,.026),wrist=V(.968*s,.29+s*a*.026,.037+bob+s*a*.013)
   arm(shoulder,elbow);sleeve(elbow,wrist)
   patch(shoulder.clone().lerp(elbow,.18),shoulder.clone().lerp(elbow,.395))
   strap(elbow.clone().lerp(wrist,.83),elbow.clone().lerp(wrist,.894))
   stripe(elbow.clone().lerp(wrist,.18),elbow.clone().lerp(wrist,.265))
   cuff(elbow.clone().lerp(wrist,.87),wrist);hand.position.copy(wrist).addScaledVector(wrist.clone().sub(elbow).normalize(),.066)
   hand.rotation.set(.08,0,0)
  })
  // 滑雪:脚踩在雪上,胯由弹簧给,膝和肘按骨头长度反解
  else animate.push(k=>{
   let f=k.fall,flail=f?f[5]:0,inner=s*k.lie>0?1:0,L=Math.min(1,Math.abs(k.lie)*1.6),edge=k.edge
   foot.position.set(s*(.165+.05*L+.05*k.air+.1*flail),-.84+k.lift+k.bed(s)+.045*Math.abs(Math.sin(edge)),(inner?-.13:.05)*L+s*.05*k.air*k.fold+s*.3*flail)
   if(k.hop&&s===-k.hopSide)foot.position.y+=k.hop
   if(k.curl>.01){foot.position.y+=.1*k.curl;foot.position.z-=.06*k.curl}
   foot.rotation.set(k.air*(.1-.3*k.fold)+(k.hop&&s===-k.hopSide?.5*k.hop:0)-s*.35*flail,-s*(.03+.5*flail)-edge*.2-k.brk*.95+s*.05*k.air,-edge*1.12-k.brk*.34-s*.3*flail,'YXZ')
   let hip=V(s*.1,-.05,.012).applyQuaternion(hips.quaternion).add(hips.position)
   let ankle=V(0,.2,-.01).applyQuaternion(foot.quaternion).add(foot.position)
   let knee=bone(hip,ankle,.4,.37,V(s*.17+Math.sin(edge)*.8-k.brk*.4,.12,-1))
   kneecap.position.copy(knee)
   pocket(hip.clone().lerp(knee,.393),hip.clone().lerp(knee,.576))
   piping(hip.clone().lerp(knee,.501),hip.clone().lerp(knee,.527))
   thigh(hip,knee);shin(knee,ankle)
   let shoulder=V(s*.211,.462,0).applyQuaternion(body.quaternion).add(body.position)
   let wrist=V(...k.hand(s));wrist.applyAxisAngle(up,k.twist*.5);wrist.applyAxisAngle(fore,-k.roll*.4);wrist.add(hips.position)
   let reach=wrist.clone().sub(shoulder),far=reach.length();if(far>.6)wrist.copy(shoulder).addScaledVector(reach,.6/far)
   let elbow=bone(shoulder,wrist,.33,.3,V(s*(.75-.35*k.fast*k.straight),-.75,.35))
   arm(shoulder,elbow);sleeve(elbow,wrist)
   patch(shoulder.clone().lerp(elbow,.18),shoulder.clone().lerp(elbow,.395))
   strap(elbow.clone().lerp(wrist,.83),elbow.clone().lerp(wrist,.894))
   stripe(elbow.clone().lerp(wrist,.18),elbow.clone().lerp(wrist,.265))
   cuff(elbow.clone().lerp(wrist,.87),wrist);hand.position.copy(wrist).addScaledVector(wrist.clone().sub(elbow).normalize(),.066)
   // 雪杖尖不插进雪里
   let dir=V(...k.pole(s)).normalize(),deep=-.82-hand.position.y
   if(!f&&dir.y*1.3<deep){let y=Math.max(-.98,deep/1.3),flat=Math.hypot(dir.x,dir.z)||1,q=Math.sqrt(1-y*y)/flat;dir.set(dir.x*q,y,dir.z*q)}
   hand.quaternion.setFromUnitVectors(shaft.set(s*.094,-.734,1.096).normalize(),dir)
  })
 }
 rigid(head);rigid(pack);if(!fly){rigid(body);rigid(hips)}
 function soar(p,menu){
  let {x,d,h,m,vx,v,lean:a,t}=p,floor=m.ground(x,d),end=+(!['win','run'].includes(p.phase)),bob=.014*Math.sin(t*8)+.009*Math.sin(d*.351)
  root.position.set(x,floor+h+.02,-d);root.rotation.y=-Math.atan2(vx,v)
  pivot.position.y=0;pivot.rotation.order='XZY'
  pivot.rotation.x=-Math.PI/2+Math.atan2(p.vy||-v*m.s,v)+p.rot+.6*end;pivot.rotation.z=-a*.88
  body.position.set(0,0,0);body.rotation.set(0,0,0);head.rotation.set(.62,-a*.34,0)
  for(let wing of bones.wings)wing.scale.z=.97+.17*Math.sin(t*8+wing.id*.1)+Math.abs(a)*.38
  for(let fn of animate)fn(a,bob)
 }
 function pose(p,menu=false){
  if(fly)return soar(p,menu)
  let {x,d,h,m}=p,k=move(p,p.t+(p.after||0),menu),f=k.fall,brk=k.brk
  root.position.set(x,m.ground(x,d)+h+.079,-d)
  root.rotation.y=-k.heading+(f?f[2]*1.1:0)
  pivot.position.y=f?f[4]:.84
  pivot.rotation.order='XZY'
  pivot.rotation.set(k.slope+(k.spun??(f?0:p.rot))+(f?f[1]:0),0,f?f[3]:0)
  // 胯:往弯里倒,蹲下去的时候往后坐
  let lie=f?0:k.lie,H=k.H,low=clamp((.92-H)/.42),z=.03+.2*low+.06*k.bend-.05*k.air+.04*brk*brk
  hips.position.set(Math.sin(lie)*H,-.84+k.lift+.05*Math.abs(lie)+Math.cos(lie)*H,z)
  hips.rotation.set(-.12-.42*k.bend,k.heading*.12+k.twist*.3-brk*.3,-lie*.62,'ZXY')
  // 上身:比胯更直、更朝坡下
  body.position.copy(V(0,.03,0).applyQuaternion(hips.quaternion)).add(hips.position)
  let face=k.heading*.42+(k.edge-k.roll)*.5+k.twist+(menu?.16:0)
  body.rotation.set(-k.bend,face,-k.roll*.4-(lie-k.roll)*.25,'ZXY')
  let look=clamp(-k.look*.42-face*.6,-.8,.8)
  head.rotation.set(Math.min(1.12,.86*k.bend-.02),menu?-.82+.087*Math.sin(p.t):look,k.roll*.3,'YXZ')
  if(f)head.rotation.set(.3+.3*f[5],.3*Math.sin((p.after||0)*1.6),.1)
  if(k.curl>.01)head.rotation.x-=.8*k.curl
  for(let fn of animate)fn(k)
 }
 return {root,pose,bones}
}
let cached
function makeCloth(){
 if(cached)return cached
 let a=new Uint8Array(256*256*4),rng=random(858)
 for(let i=0;i<256*256;i++){
  let x=i%256,y=i>>8
  let wave=x*.11+Math.sin(y*.087)
  let ridges=.67*Math.sin(y*.39+2.82*Math.sin(wave*.28)+Math.cos(x*.17))+.33*Math.sin(y*.57+Math.sin(wave*.41)*6)
  let f=Math.sin(wave*.54)+Math.cos(wave*.21+y*.059)
  let r=Math.min(255,174+46*rng()+((x+y)%3?0:23)+f*6+21*ridges-((x%23===0||y%23===0)?19:0))
  a.set([r,r,r,255],i*4)
 }
 let t=new T.DataTexture(a,256,256);t.wrapS=t.wrapT=T.RepeatWrapping;t.generateMipmaps=true;t.minFilter=T.LinearMipMapLinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true
 return cached=t
}
