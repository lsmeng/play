import {caseOf,cavalry} from './relics.mjs'
import * as T from 'three'
import {Carve,brass as G,bronze as B,ink as K,bone as I,red as R,jade as J,group,TAU} from './sculpt.mjs'
const {sin,cos,PI}=Math
function flame(g,x,y,z,r){
 const f=group(g,x,y,z),b=new Carve(f,x+y)
 for(let k=0;k<6;k++){
  let a=k*2.4,d=.20*r
  b.ridge(k%2?'d6310a':'ffaf17',[[0,0,0],[d*cos(a),.18*r,d*sin(a)],[d*cos(a)*1.7,.66*r,d*sin(a)],[.21*r+.31*r*cos(a),r*(1+.31*sin(k)),.27*r*sin(a)]],.144*r,1)
 }
 b.ridge('fff19a',[[0,0,.056],[.051*r,.235*r,.13],[.016*r,.446*r,.12],[.196*r,.77*r,.136]],.095*r,1)
 b.finish(false).children[0].material=fire??=new T.MeshBasicMaterial({vertexColors:true})
 return f
}
let fire
// Chip a few facets out of a fieldstone. Consistent position-based offsets
// keep the duplicated vertices along each icosahedron seam coincident.
function stone(b,col,x,y,z,w,h,d,seed=0,n=1){
 let geo=new T.IcosahedronGeometry(1,n),a=geo.attributes.position
 for(let k=0;k<a.count;k++){
  let u=a.getX(k),v=a.getY(k),t=a.getZ(k)
  let r=1+.119*sin(u*3+v*4+t*5+seed)+.074*cos(u*9-v*4+t*3+seed)
  a.setXYZ(k,w*(u*r+.21*t),h*(v*r+.093*u),d*Math.max(-.64,Math.min(.85,t*r-.09*v)))
 }
 geo.computeVertexNormals();b.put(geo,col,x,y,z,0,0,seed)
}
function captain(A,c,g){
 let i=[0,6,5,0,3,7,4,2,8,1][c]
 let stand=group(g,3.24,-1.54,1.04),b=new Carve(stand)
 stand.rotation.z=-.068
 b.disk('#37231b',0,0,-.21,.798,.216,.783,48)
 b.disk(B,0,0,-.113,.804,.068,.811,48)
 b.disk('#681d16',0,0,-.019,.777,.139,.756,48)
 b.disk('#381d19',0,0,.053,.69,.034,.692)
 b.ring(G,0,0,.066,.709,.016)
 for(let k=0;k<32;k++){
  let a=TAU*k/32
  b.box(k%4===0?G:B,.637*cos(a),.637*sin(a),.078,.079,.056,.026,.011,a+.785)
 }
 b.finish()
 let actor=A.all[i].pivot.clone();actor.scale.setScalar(.77);actor.position.set(0,0,.395)
 actor.rotation.set(0,-.17,.048);stand.add(actor)
 return actor
}

function setting(parent,c,A){
 let g=group(parent,0,0,-.34),b=new Carve(g),wave=[]
 const sides=[-1,1]
 if(c===0){
  for(let d of sides){
   let h=group(g,d*3.36,.11,.19);h.rotation.z=-d*.171
   let t=new Carve(h)
   for(let k=-4;k<=4;k++)t.box(k%2?'#75402c':'#562817',k*.129,0,.039,.127,5.15-.052*k*k,.18,.025)
   for(let j of sides){
    t.box(B,.536*j,0,.17,.06,4.23,.22,.021)
    for(let k=0;k<10;k++)t.ring(k%2?G:B,.54*j,1.84-k*.195,.34,.139,.037,k%2?.87:.46,k%2?0:1.57)
   }
   for(let y of [-1.72,.69,1.64]){t.box('#351b18',0,y,.187,1.23,.177,.108,.023);for(let j=-1;j<=1;j++)wave.push(flame(h,j*.239,y+.127*j,.318,.58+.17*cos(j*2+y)))}
   t.finish()
  }
 }
 if(c===1||c===2){
  for(let d of sides)for(let k=0;k<17;k++){
   let x=d*(2.71+.67*(sin(k*31)+1)),y=2.7*cos(k*17)
   if(c===1){
    b.orb('~195d56',x,y,.12,.35,.277,.035,k)
    for(let j=0;j<8;j++){
     let t=TAU*j/8
     if(k%4===0)b.orb('eab194',x+.136*sin(t),y+.136*cos(t),.193,.136,.059,.064,PI/2-t)
     else b.line('549065',.007,[[x,y,.158],[x+.176*cos(t),y+.176*sin(t),.152]])
    }
    b.orb(G,x,y,.217,.046)
   }else{
    for(let j=-1;j<=1;j++){
     b.ridge(j?'78804a':'9a9f57',[[x,y,.091],[x+.15*j,y+.358,.23],[x+.36*j,y+.86,.21]],.055)
    }
    b.orb('bb7950',x,y+.774,.225,.055,.197,.051)
   }
  }
 }

 if(c===3){
  for(let d of sides)for(let j=0;j<27;j++){
   let x=d*(2.86+1.06*(1+sin(j*7))),y=2.97*cos(2*j),r=.149+.19*(1+sin(j))
   stone(b,j%3?'~827261':'~424f4d',x,y,.107,r,r*.67,r*.53,j)
   for(let a=0;a<4;a++)b.orb('~465d35',x+r*sin(a*1.22)*.54,y+r*cos(a)*.45,.125+r*.4,.113,.067,.039,a,8)
  }
 }

 if(c===4){
  for(let d of sides)for(let j=0;j<4;j++){
   let x=d*(2.91+j*.51+.127*sin(j*73))
   for(let k=-3;k<=3;k++){
    b.disk('#48613c',x+.089*k,k,.21,.121,.989,.105,16,PI/2,-.089)
    b.disk('#8b9153',x+.089*k+.081,k+.48,.209,.127,.068,.126,16,PI/2,-.089)
    for(let e of sides)b.ridge('649058',[[x+.089*k,k+.48,.273],[x+.089*k+e*.19,k+.374+.141*sin(k*2+j),.398],[x+.089*k+e*(.352+.15*cos(j*k)),k+.039+.278*cos(k*6.92+e+j),.351]],.091)
   }
  }
 }

 if(c===5){
  for(let d of sides)for(let j=0;j<7;j++){
   let x=d*(3.26+.19*cos(j)),y=j*.899-2.73
   for(let k of sides)b.disk('#543324',x+.441*k,y,.18,.083,.926,.083,15,PI/2)
   for(let k=-1;k<=1;k++){
    b.box(k===0?'#8f5a34':'#905232',x,y+.29*k,.275,1.21,.256,.125,.016,.087*sin(j*2))
    for(let e of sides)b.orb(B,x+.443*e,y+.29*k,.349,.046)
   }
   if(j%2)b.ring(B,x,y,.432,.254,.036)
  }
 }

 if(c===6){
  for(let d of sides)for(let i=0;i<37;i++){
   let x=d*(3.18+.37*sin(i*16)+.074*(i%16)),y=3.54*cos(i*2.42),r=.25+.178*(1+sin(i*16))
   stone(b,'~6689a1',x,y,.081,r,r*.84,r*.93,i)
   stone(b,'!deebef',x,y+.025,.087+r*.44,r*.857,r*.784,r*.558,i,2)
   if(i%3===1)for(let j=-1;j<=1;j++)b.disk('~9cd4ed',x+.11*j,y-.23,.33,.05,.45+.19*sin(i+j),.001,6,PI/2)
  }
 }

 if(c===7){
  for(let d of sides)for(let y of [-2.11,0,2.11]){
   let x=d*(3.34+.32*sin(y))
   b.disk('#682218',x,y,.339,.631,.764,.493,20)
   for(let z of [.122,.611,.736])b.ring(G,x,y,z,.553-.1*z,.032)
   b.disk(K,x,y,.76,.697,.464,.106,8)
   b.orb(G,x,y,1.022,.092)
   for(let i=0;i<8;i++){
    let a=i*PI/4;b.line(B,.023,[[x+.68*cos(a),y+.68*sin(a),.529],[x+.096*cos(a),y+.096*sin(a),1]])
   }
   wave.push(flame(g,x,y,1.04,.48))
  }
 }

 if(c===8){
  for(let d of sides)for(let j=0;j<3;j++){
   let x=d*(3.45+.33*sin(j*2.5+d)),y=1.95*j-1.94
   b.ring('#59321d',x,y,.227,.782,.086);b.ring(B,x,y,.268,.825,.03)
   b.disk('#704925',x,y,.271,.211,.34,.132)
   for(let k=0;k<14;k++){
    let t=k*TAU/14
    b.line('#cf8953',.033,[[x,y,.283],[x+.782*cos(t),y+.782*sin(t),.245]])
   }
  }
 }

 if(c===9){
  for(let d of sides){
   let x=d*3.281
   b.disk('#882717',x,0,.211,.171,6.8,.17,32,PI/2)
   for(let k of [-2.53,1.65]){
    for(let j=0;j<3;j++)b.box(j===2?G:B,x,k+j*.12,.36,1.58-.144*j,.102,.093,.021)
    for(let j=-4;j<=4;j++){
     b.disk('~365146',x+.181*j,k+.424,.44,.106,.739,.091,20,PI/2)
     b.disk(B,x+.181*j,k+.042,.449,.084,.052,.071,16,PI/2)
    }
   }
   for(let j=0;j<4;j++){
    b.box('#7c2618',x,-1.789+j*.076,.241,.939,.048,.086,.017)
   }
   b.orb('ad2016',x,-1.137,.239,.348,.436,.291)
   for(let j=-3;j<=3;j++)b.box(B,x+.082*j,-1.137,.516-.011*j*j,.018,.576,.018,.008)
  }
 }

 b.finish()
 let light=new T.PointLight(0xff5512,c===0?9:0,6);light.position.set(3.3,.5,1.4);g.add(light)
 const lamp=caseOf(c,g)
 let actor=c===5||c===7?captain(A,c,g):null
 return {g,tick(t){
  const time=A.win<0?0:t-A.win
  lamp.visible=A.mode==='play'&&A.finale&&time>1.7
  if(lamp.visible){
   const r=Math.min(1,(time-1.7)/.65),v=A.calm?1:r*r*(3-2*r)
   lamp.position.set(A.low?1.31:1.85,A.calm||A.sidePiece?-1.75:-3.65,1.68)
   lamp.scale.setScalar(v*(A.low?.62:.89))
   lamp.rotation.set(.18,.48*(1-v),-.21+(1-v)*1.26)
  }
  if(actor){
   actor.parent.visible=A.mode==='play'&&A.sidePiece&&!A.mounted&&!A.low&&innerWidth/innerHeight>=1.54
   let win=A.win<0?0:Math.max(0,t-A.win)
   actor.rotation.y=-.18+.12*sin(t*.82)-.24*sin(Math.min(1,win)*PI)
   actor.position.z=.395+.038*sin(t*1.4)+.41*sin(Math.min(1,win)*PI)
   actor.rotation.x=-.28*sin(Math.min(1,win)*PI)
  }
  wave.forEach((f,i)=>{f.scale.y=.94+.16*sin(t*9+i*3)+.081*sin(t*21+i);f.rotation.z=.11*sin(t*7+i)});if(!c)light.intensity=10+1.7*sin(t*7.11)+1.2*sin(t*13)}}
}
const ground=['','!205767','!664529','#66463b','!18413f','!1a5059','~79b6c6','#552821','#775039','!413640']
export function rider(type,c){
 if(type.startsWith('pawn'))return +type.slice(4)
 if(type==='boat')return 0
 if(type==='bow')return 5
 if(type==='active'&&c===7)return 2
 return -1
}
function token(A,type,c){
 let g=group(),b=new Carve(g)
 function mark(x,y,z,r,mat=G){
  b.disk(K,x,y,z,r,.043);b.ring(G,x,y,z+.024,r,.014);b.orb(mat,x,y,z+.023,.73*r,.73*r,.43*r)
 }
 if(type==='floor'){
  for(let k=0;k<20;k++){
   let x=k%4-1.5,y=2-(k>>2)
   b.box(ground[c],x,y,.031,.989,.989,.036,.02)
   for(let e of [-1,1])for(let d of [-1,1])b.box(B,x+.408*d,y+.412*e,.052,.039,.039,.014,0,.78)
   if(c===1||c===5||c===6)for(let j=0;j<4;j++){
    let u=x+.23*sin(j*87+k),v=y+.24*cos(j*26+k)
    b.line(c===6?'d4fbff':'428990',.008,[[u-.186,v,.051],[u-.08,v+.037,.051],[u+.036,v-.012,.051],[u+.16,v+.017,.051]])
   }
  }
 }
 if(type==='flow'){
  for(let j of [-1,1])b.line('9cded2',.029,[[.098*j-.083,.227,.069],[.098*j+.091,0,.069],[.098*j-.083,-.227,.069]])
 }
 if(type==='ring'){
  b.ring(B,0,0,.147,.27,.065);b.ring(G,0,0,.183,.27,.042)
  for(let i=0;i<4;i++)b.orb(I,.27*cos(i*1.57),.27*sin(i*1.57),.194,.056)
 }
 if(type==='flag'){
  b.disk('~346745',0,0,.082,.407,.043,.394,8);b.ring(G,0,0,.112,.346,.014)
  b.line(G,.025,[[-.147,-.254,.16],[-.147,.28,.16]])
  b.orb(G,-.147,.274,.16,.043)
  b.box(R,.036,.115,.16,.36,.238,.029,.012);b.box(G,.018,.119,.18,.108,.108,.022,0,.78)
 }
 if(type==='boat'){
  b.orb('#522a18',0,0,.182,.235,.489,.156,0,24)
  for(let i=-2;i<=2;i++)b.box('#c88444',0,i*.147,.29,.428-i*i*.043,.137,.041,.018)
  b.line(B,.035,[[-.337,-.287,.34],[.334,.284,.34]])
  for(let d of [-1,1])b.orb(G,d*.328,d*.298,.335,.079,.165,.028,-.86)
  for(let d of [-1,1]){
   b.line(G,.023,[[d*.255,-.34,.37],[d*.28,0,.386],[d*.255,.34,.37]])
   b.line('addddd',.011,[[d*.34,.1,.075],[d*.38,-.16,.078],[d*.47,-.42,.076]])
  }
 }
 if(type==='timber'){
  for(let i=-1;i<=1;i++){
   b.box('#ca8642',0,.148*i,.23,.694,.143,.17,.05)
   b.line('#80431a',.008,[[-.31,.148*i,.32],[.303,.148*i,.32]])
  }
  for(let d of [-1,1])b.box('~efd89e',d*.205,0,.255,.063,.513,.164,.022)
 }
 if(type==='active'){
  b.ring('b9ffb8',0,0,.31,.444,.037)
  for(let d of [-1,1])for(let j of [-1,1])b.box('fff6c9',d*.35,j*.35,.345,.125,.125,.043,.02,.785)
 }
 if(type==='rock'){
  stone(b,'~695d54',-.073,.045,.155,.297,.342,.31,3)
  stone(b,'~4b5051',.185,-.183,.129,.204,.169,.18,-.615)
  for(let i=0;i<5;i++)stone(b,i%2?'~797b58':'~8c8074',-.228+.057*i,-.264-.047*cos(i*2),.106,.057,.046,.053,i,0)
 }
 if(type==='bow'){
  b.disk('#8c2817',0,0,.133,.403,.133,.384,8)
  // Laminated stave and drawn string sit over the lower half of the archer.
  for(let d of [-1,1]){
   b.line(B,.035,[[0,-.155,.77],[d*.19,-.108,.75],[d*.38,-.2,.72],[d*.45,-.175,.71]])
   b.line(G,.018,[[0,-.138,.80],[d*.19,-.091,.78],[d*.38,-.183,.75],[d*.45,-.158,.74]])
   b.line(I,.009,[[0,-.38,.8],[d*.45,-.175,.71]])
  }
  b.line(B,.024,[[0,-.405,.82],[0,.016,.82]])
  b.ridge(I,[[0,-.09,.83],[0,-.042,.83],[0,.05,.83]],.061)
 }
 if(type==='foe'||type==='heavy')cavalry(b,type==='heavy')
 if(type.startsWith('pawn')){
  const i=+type.slice(4)
  b.disk(i===0?'#aa2318':'#0f614c',0,0,.126,.409,.154,.38,12)
  b.ring(G,0,0,.211,.352,.019)
 }
 const who=rider(type,c)
 if(who>=0){
  let man=A.all[who].pivot.clone()
  man.name='rider'
  const scale=type==='boat'?.491:type==='bow'?.528:type==='active'?.46:who>=6&&c===3?.36:.543
  man.position.set(0,type==='bow'?.02:-.042,type==='boat'?.59:type==='active'?.68:.451)
  man.scale.setScalar(scale);man.rotation.set(0,0,0);g.add(man)
 }
 if(type==='cross'){
  b.box('#9e2112',.264,.259,.357,.286,.286,.062,.043,.784)
  for(let d of [-1,1])b.box('ffe7ad',.264,.259,.402,.201,.047,.027,.012,d*.785)
  for(let d of [-1,1])b.line(R,.021,[[-.416,-.414*d,.104],[.415,-.414*d,.104]])
 }
 if(type==='beam'){b.box('#7d5828',0,0,.068,.856,.856,.028,.054);b.ring('ffdf82',0,0,.091,.349,.014)}
 if(type==='seal'){mark(0,0,.198,.221,'~72cec8');b.box(G,0,0,.293,.163,.163,.057,.014,.785)}

 if(type==='pin'){mark(0,.467,.252,.121,'ffe262')}
 if(/^(lit|dim)[IL]$/.test(type)){
  b.disk('#48271b',0,0,.105,.429,.103,.402,24)
  b.ring(B,0,0,.161,.364,.018)
  for(let j=0;j<2;j++){
   let a=j===0?0:type.endsWith('I')?PI:-PI/2
   b.box(type.startsWith('lit')?'~7ce3b0':'#d79254',.233*cos(a),.233*sin(a),.194,.506,.242,.056,.018,a)
   for(let d of [-1,1])b.line(G,.015,[[0,0,.228],[.06*cos(a)-d*.091*sin(a),.06*sin(a)+d*.091*cos(a),.228],[.475*cos(a)-d*.091*sin(a),.475*sin(a)+d*.091*cos(a),.228]])
  }
  mark(0,0,.238,.106)
 }

 if(type==='pit'){b.disk(K,0,0,.079,.411,.045,.38,9);b.ring('~a5d4dc',0,0,.114,.396,.025)}
 if(type==='crack'||type==='thin'){
  let col=type==='thin'?'ff3419':'ffd477'
  for(let pts of [[[-.42,.37],[-.074,.18],[-.22,-.06],[.125,-.12],[.35,-.44]],[[.125,-.12],[.27,.051],[.437,.11]]]){
   b.line('452120',.044,pts.map(([x,y])=>[x,y,.067]))
   b.line(col,.024,pts.map(([x,y])=>[x,y,.107]))
  }
  for(let d of [-1,1])b.box(col,.36*d,.34*d,.123,.107,.107,.028,0,.785)
 }
 if(type==='sack'){
  b.orb('!e7a446',0,-.049,.193,.245,.252,.171)
  b.orb('!ac7541',0,.19,.172,.127,.115,.089)
  b.line(R,.028,[[-.119,.136,.291],[.123,.136,.291]])
  mark(0,-.054,.355,.116,R)
 }

 if(type.endsWith('Lamp')){
  b.disk('#381c14',0,0,.118,.332,.098,.323,12)
  for(let i=0;i<4;i++){
   let a=i*PI*.5
   b.line(B,.026,[[.3*cos(a),.3*sin(a),.128],[.471*cos(a),.471*sin(a),.078]])
  }
  b.ring(G,0,0,.18,.304,.026)
  b.disk(K,0,0,.196,.252,.046)
  if(type==='litLamp'){b.orb('ed7e12',0,0,.216,.226,.216,.086);flame(g,0,-.114,.269,.387)}
  else b.ring('@99825b',0,0,.228,.149,.016)
 }

 if(type.startsWith('cart')){
  b.box('#714423',0,0,.189,.572,.631,.245,.046)
  for(let d of [-1,1])b.box(B,d*.322,0,.181,.099,.428,.322,.049)
  for(let j=-4;j<=4;j++)b.line(j%2?'b38c3d':'e5c475',.029,[[j*.058,-.329,.321],[j*.064,.293,.346]])
  for(let d of [-1,1])b.box(K,0,d*.18,.372,.541,.046,.046,.018)
  if(type==='cartDone')mark(0,0,.391,.169,'~3eddb2')
 }

 b.finish();return g
}
export function field(A){
 let env=[],c=-1,board=group(A.scene),pool=new Map(),models=new Map(),live=[]
 let blast=group(board),shaft=group(board),spark=group(board),glow=new T.PointLight(0xffc45d,0,2.5)
 board.add(glow)
 let arrow=new Carve(shaft),ring=new Carve(blast)
 arrow.line('#7c401c',.025,[[0,-.26,0],[0,.23,0]])
 arrow.disk('@efe4c2',0,.219,0,.089,.18,.01,4,-PI/2)
 for(let d of [-1,1])arrow.line(R,.036,[[0,-.131,0],[d*.064,-.263,0]])
 arrow.finish(false)
 ring.ring('ffe5a6',0,0,0,.27,.014);ring.finish(false)
 for(let j=0;j<9;j++){
  let shard=new Carve(group(spark))
  shard.box(j%3?'@efa246':'ffe2a3',0,0,0,.038,.119,.022,.011,-j*TAU/9)
  shard.finish(false)
 }
 // Gold leaf cut from one shared sheet. Launch from the cleared square,
 // sweep across the board, then settle toward the opened gate.
 const leaf=group(board), foil=new Carve(leaf)
 foil.box('ffda73',0,0,0,.058,.122,.008,.003)
 foil.finish(false)
 const gala=group(A.scene),shower=Array.from({length:42},()=>{const g=leaf.clone();gala.add(g);return g})
 leaf.visible=false
 let flash=null,finishAt=0
 function fanfare(){
  let t=A.win<0?-1:A.time-A.win
  gala.visible=board.visible||A.chapter===0&&!A.sidePiece&&A.mode==='play'
  if(!gala.visible)return
  const gate=!board.visible,x=gate?0:finishAt%4-1.5,y=gate?-3:2-(finishAt>>2)
  if(gate)t-=.55
  for(let [i,g] of shower.entries()){
   let v=(t-.17-(i%7)*.049)/1.04
   g.visible=!A.calm&&v>0&&v<1
   if(!g.visible)continue
   let a=i*2.4,u=1-(1-v)**2
   g.position.set(x*(1-u)+u*(1.95*sin(a)+.18*sin(v*6+i)),gate?y+u*1.7*cos(a)-1.3*v*v:y*(1-u)+u*2.3*cos(a)-1.1*v*v,.49+v*(4.4-4.74*v))
   g.rotation.set(a+8*v,7*v+i,4*v+a)
   g.scale.setScalar(Math.min(1,(1-v)*6)*(.72+.26*cos(a))*(gate?1.7:1))
  }
  if(t>.27&&t<1.24&&!A.calm){
   glow.position.set(x*(1-t),gate?y:y*(1-t),1.45)
   glow.intensity=3.1*sin((t-.27)*PI/.97)
  }
 }
 function impact(game){
  let k=game.history.at(-1)
  if(k==null)return
  let x=k%4-1.5,y=2-(k>>2)
  flash={x,y,t:A.time,bolt:c===2&&k<16}
 }
 function flecks(){
  if(!flash||!board.visible){blast.visible=spark.visible=shaft.visible=false;glow.intensity=0;return}
  let {x,y,t,bolt}=flash,dt=A.time-t,u=(dt-(bolt?.141:0))/.351
  shaft.visible=bolt&&u<0
  shaft.position.set(x,-2+(y+2)*Math.min(1,dt/.141),.875)
  glow.position.set(x,y,.92)
  let v=Math.min(1,Math.max(0,u))
  glow.intensity=.98*Math.sin(v*PI);spark.visible=!A.calm&&u>0&&u<1
  blast.visible=u>0&&u<.75
  blast.position.set(x,y,.692)
  blast.scale.setScalar(.46+v*1.57)
  for(let j=0;j<9;j++){
   let p=spark.children[j],a=j*TAU/9,h=.13+(.39+.17*sin(4*j))*v
   p.position.set(x+sin(a)*h,y+cos(a)*h,.612+.37*sin(PI*v))
   p.scale.setScalar((1-v)*1.24)
  }
 }
 function paint(game,animate){
  if(!animate)flash=null
  A.finale=game.story>=50
  A.section=game.story>=0?A.finale?5:game.story%5:0
  A.sidePiece=board.visible=!!game.l
  if(!game.l){finishAt=17.5;return}
  A.mounted=game.s.p!=null
  if(animate)impact(game)
  A.landing=finishAt=game.s.p??game.history.at(-1)??9
  let counts={},keys=new Set(),now=[]
  for(let [k,type,turn=0,code] of [[9,'floor'],...game.l.paint(game.s)]){
   let v=c+':'+type
   if(!models.has(v))models.set(v,token(A,type,c))
   if(['ring','sack','seal'].includes(type))code=k
   let id=v+':'+(code??(counts[v]=(counts[v]||0)+1));keys.add(id)
   let item=pool.get(id)
   if(!item){
    let g=models.get(v).clone();g.visible=false;board.add(g);item={g,rider:g.getObjectByName("rider")};pool.set(id,item)
   }
   let g=item.g
   item.type=type
   item.x=type==='floor'?0:k%4-1.5;item.y=type==='floor'?0:2-(k>>2);item.a=-turn*PI*.5
   if(!animate||!g.visible){g.position.set(item.x,item.y,0);g.rotation.z=item.a}
   if(type==='boat'&&animate){
    let tap=game.history.at(-1)
    item.route=tap==null?null:{x:tap%4-1.5,y:2-(tap>>2),time:A.time}
   }else item.route=null
   item.bounce=animate&&(!g.visible||Math.hypot(g.position.x-item.x,g.position.y-item.y)>.2)?A.time:-10
   g.visible=true;now.push(item)
  }
  for(let [id,{g}] of pool)if(!keys.has(id))g.visible=false
  live=now
 }
 return {
 paint,
 set(ch){
  flash=null;A.sidePiece=board.visible=false
  if(c>=0)env[c].g.visible=false
  A.chapter=c=ch
  if(ch>=0){env[ch]??=setting(A.scene,ch,A);env[ch].g.visible=true}
 },
 tick(){
  board.visible=A.sidePiece&&A.mode==='play'
  flecks();fanfare()
  if(c>=0)env[c].tick(A.time)
  if(board.visible)for(let {g,x,y,a,bounce,route,type,rider} of live){
   if(route&&A.time-route.time<.185){x=route.x;y=route.y}
   g.position.x+=(x-g.position.x)*.238;g.position.y+=(y-g.position.y)*.238
   g.rotation.z+=Math.atan2(sin(a-g.rotation.z),cos(a-g.rotation.z))*.24
   let won=A.win<0?0:A.time-A.win
   let lead=!!rider
   if(rider){
    const t=A.time
    const recoil=type==='bow'&&flash?.bolt?Math.min(1,(t-flash.t)*3.5):0
    rider.rotation.x=A.calm?0:.29*sin(recoil*PI)+(type==='boat'?.063*sin(t*3):0)
    rider.rotation.y=A.calm?0:.039*sin(t*2+x)+.18*Math.max(-1,Math.min(1,x-g.position.x))
    rider.children[0].rotation.z=A.calm?0:.047*sin(t*1.64+y)
   }
   let rise=lead?Math.min(1,Math.max(0,(won-.17)*1.15)):0
   g.position.z=A.calm?0:.14*sin(PI*Math.min(1,(A.time-bounce)*4))+.48*sin(PI*rise)
   if(!A.calm&&lead)g.rotation.x=-.24*sin(PI*2*rise)
   if(!A.calm&&type==='active'&&!won)g.position.z+=.044*(1+sin(A.time*5))
   if(type==='flow'&&!A.calm)g.position.x+=.006*cos(A.time*4+y)*cos(a)
  }
 }
 }
}
