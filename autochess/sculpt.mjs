import {elevation} from './terrain.mjs'
import * as T from './lib/three.core.js'
import {rand,x,y} from './rules.mjs'
const {sin,cos,PI}=Math, V=(...a)=>new T.Vector3(...a)
export function texture(n,paint){
 let c=document.createElement('canvas');c.width=c.height=n
 paint(c.getContext('2d'),n)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8
 return t
}
const wood=texture(512,(ctx,n)=>{
 let r=rand(762),im=ctx.createImageData(n,n)
 for(let i=0;i<n*n;i++){
  let x=i%n,z=i>>9,m=z+8*sin(x*.023+z*.031)+3*sin(x*.053+z*.051)+.8*sin(x*.11+z*.04)
  let v=207+r()*43+14*sin(m*.8)+5*sin(m*3)-25*Math.pow(Math.abs(sin(m*.23)),23)-47*(r()<.023)-22*Math.pow(Math.abs(sin((m+.13*x)*.53)),37)
  im.data.set([v,v,v,255],4*i)
 }
 ctx.putImageData(im,0,0)
})
wood.wrapS=wood.wrapT=T.RepeatWrapping
const mat=new T.MeshStandardMaterial({map:wood,vertexColors:true,roughness:.57,metalness:.105,bumpMap:wood,bumpScale:.013,side:T.DoubleSide})
const cache=new Map()
function geo(key,make){if(!cache.has(key))cache.set(key,make());return cache.get(key)}
const boxGeo=new T.BoxGeometry(),orbGeo=new T.SphereGeometry(1,16,10)
const ink=0x28232a,bronze=0xf6c16c,steel=0xc2cec5,red=0xb1341b,leather=0x6c341e,black=0x261817,ivory=0xffe4b0,green=0x14716a
function build(){
 let vert=[],norm=[],color=[],uv=[],ind=[],part=[],rng=rand(211),m=new T.Matrix4()
 function put(g,c,X,Y,Z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  let q=ry?.isQuaternion?ry:new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz))
  m.compose(V(X,Y,Z),q,V(w,h,d))
  let nm=new T.Matrix3().getNormalMatrix(m),off=vert.length/3
  let {position:p,normal:n}=g.attributes,base=new T.Color(c),v=V(),u=V(),j=rng(),k=rng()
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(m);u.fromBufferAttribute(n,i).applyMatrix3(nm).normalize()
   vert.push(v.x,v.y,v.z);norm.push(u.x,u.y,u.z)
   let ao=.88+.12*u.y+.055*rng()
   color.push(base.r*ao,base.g*ao,base.b*ao)
   uv.push(v.x*.78+v.z*.29+j,v.y*.93+v.z*.56+k)
  }
  if(g.index)for(let i of g.index.array)ind.push(off+i)
  else for(let i=0;i<p.count;i++)ind.push(off+i)
 }
 function box(c,X,Y,Z,w,h,d,...r){put(boxGeo,c,X,Y,Z,w,h,d,...r)}
 function orb(c,X,Y,Z,w,h=w,d=w,...r){put(Math.max(w,h,d)<.058?geo("stud",()=>new T.SphereGeometry(1,8,5)):orbGeo,c,X,Y,Z,w,h,d,...r)}
 function tube(c,a,b,r=.02,e=r,n=10){
  const A=V(...a),B=V(...b),dir=B.clone().sub(A),p=A.lerp(B,.5)
  put(geo([e/r,n].join(),()=>new T.CylinderGeometry(e/r,1,1,n)),c,p.x,p.y,p.z,r,dir.length(),r,0,new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
 }
 function disk(c,Y,w,h,X=0,Z=0,n=32){tube(c,[X,Y,Z],[X,Y+h,Z],w,w,n)}
 function finish(){
  let g=new T.BufferGeometry()
  for(let [name,arr] of Object.entries({position:vert,normal:norm,color,uv}))g.setAttribute(name,new T.Float32BufferAttribute(arr,name==='uv'?2:3))
  g.setIndex(ind);let a=new T.Mesh(g,mat);a.castShadow=a.receiveShadow=true
  return a
 }
 return {box,orb,tube,disk,put,finish}
}
export function figure(k,enemy,boss,s,c=0){
 const {orb,box,tube,disk,put,finish}=build()
 let role=k%6,rider=role===2||boss
 let team=enemy?0xd03924:[0x188c77,0x297fa3,0x32a294,0x70558a][Math.floor(k/3)],coat=enemy?(boss?0x5e1c28:[0x84352d,0x96312a,0x502e34,0xb14b26,0x883335,0x682940][role]):[0x11685e,0x428360,0xece1b7,0x274f84,0x3b6aa3,0x86aacc,0x167f90,0x569e9c,0x307c73,0x885193,0x6a3c70,0xddc0a0][k]
 if(boss)coat=[0xa71a11,0x17708c,0x7d2b17,0x765424,0x163954,0x6e2838,0x483578,0x2f567c,0x285642,0x992a11,0x393441,0xcdbf93][c]
 const colors=[0x198253,0x9f530e,0x539aab,0x355cbd,0x282940,0x6dacc5,0x912519,0x237976,0x306557,0x654284,0xc6b09a,0x854432]
 if(!enemy&&k<12)team=colors[k]
 let trim=boss?bronze:s>1?0xf0b654:ivory,armor=enemy?0x493743:0x294551
 disk(enemy?0xff4524:0x20edcc,.008,enemy?.445:.408,.049,0,0,enemy?6:40)
 disk(enemy?0x97200f:0x075366,.054,enemy?.417:.389,.045,0,0,enemy?6:40)
 disk(black,0,.353,.065);disk(trim,.045,.36,.022);disk(team,.067,.346,.06);disk(black,.127,.33,.014)
 for(let a=0;a<12;a++)orb(trim,.346*sin(a*PI/6),.093,.346*cos(a*PI/6),.014)
 for(let i=0;i<s;i++)box(0xffec96,(i-(s-1)/2)*.088,.15,-.275,.06,.018,.06,0,.785)
 if(k===12){
  box(leather,0,.39,0,.48,.37,.66);for(let i of [-1,1]){tube(ink,[i*.22,.34,0],[i*.3,.34,0],.21,.21,20);orb(bronze,i*.3,.34,0,.06);tube(leather,[i*.21,.3,0],[i*.21,.3,.54])}
  for(let j=-2;j<3;j++)orb(ivory,0,.57,j*.13,.25,.12,.1)
  return finish()
 }
// Carriage, river junk and armoured command tower take the place of the
// horse on chapters with a mounted platform.
 if(boss&&[3,4,5,7,9,10,11].includes(c)){
  const boat=c===4||c===7
  if(boat){
   for(let i=-4;i<=4;i++){
    let u=Math.abs(i)*.25
    box(leather,0,.266+.082*u*u,i*.105,.55-.29*u*u,.208,.114)
    box(bronze,0,.37+.082*u*u,i*.105,.58-.28*u*u,.025,.116)
   }
   for(let j of [-1,1]){
    tube(bronze,[0,.36,.32*j],[0,.555,.51*j],.06,.022)
    for(let k=-1;k<=1;k++)tube(red,[.18*j,.406,k*.155],[.427*j,.149,k*.155-.12],.019,.029)
   }
   for(let k=0;k<5;k++)box(c===4?ivory:0x79becc,0,.634+.144*k,-.34-.039*sin(k),.69,.149,.044)
  }else{
   box(ink,0,.351,0,.57,.18,.633)
   for(let i of [-1,1])for(let j of [-1,1]){
    tube(black,[i*.255,.307,j*.198],[i*.352,.307,j*.198],.166,.166,16)
    tube(bronze,[i*.351,.307,j*.198],[i*.362,.307,j*.198],.134,.134,16)
    tube(red,[i*.363,.307,j*.198],[i*.378,.307,j*.198],.073,.073,12)
    tube(bronze,[i*.241,.34,j*.24],[i*.26,.723,j*.276],.026)
   }
   for(let j of [-1,1])box(coat,j*.264,.526,0,.037,.24,.582)
   if(c===3||c===10){
    for(let i=-2;i<=2;i++)tube(steel,[i*.106,.493,.236],[i*.128,.44,.524],.048,.003)
   }else for(let i of [-1,1])for(let j=0;j<6;j++){
    const H=.44+.115*j
    tube(j%2?coat:bronze,[i*.284,H,-.22],[i*(.5-.019*j),H+.16,-.29],.07,.008)
   }
  }
  box(coat,0,.525,0,.356,.23,.367)
 }else if(rider){

  let horse=boss?[0x3c2520,0xaa4821,0xf6ca92,0x462322,0xffe0b3,0x302227][c%6]:k===2&&!enemy?0xf8e0b1:0x914730
  orb(horse,0,.49,0,.161,.192,.365)
  for(let i of [-1,1])for(let j of [-1,1]){
   let a=[.098*i,.48,.21*j],b=[i*.112,.29+(i===1&&j===1?.1:0),j*.21+.06*i],c=[i*.11,b[1]-.134,b[2]-.055]
   tube(horse,a,b,.088,.047);tube(horse,b,c,.044,.032);orb(ink,...c,.043,.04,.06)
  }
  orb(horse,0,.67,.263,.135,.244,.133,.36)
  orb(horse,0,.844,.373,.106,.109,.18,.51)
  orb(0x462021,0,.78,.507,.086,.072,.075)
  for(let i of [-1,1]){
   tube(horse,[.065*i,.89,.31],[.09*i,1,.34],.037,.007)
   orb(black,i*.099,.862,.4,.015)
   tube(bronze,[i*.08,.74,.49],[i*.097,.91,.47],.011)
   tube(leather,[i*.08,.78,.472],[i*.144,.79,.01],.011)
  }
  for(let i=0;i<7;i++)orb(ink,0,.64+i*.046,.127+i*.021,.067,.08,.058)
  tube(ink,[0,.59,-.29],[0,.24,-.446],.082,.026)
  box(coat,0,.54,-.025,.353,.16,.33);box(trim,0,.48,-.025,.36,.027,.33)
 }
 const h=rider?.67:.43
 for(let j of [-1,1]){
  let X=j*(rider?.19:.105)
  tube(ink,[j*.066,h+.04,0],[X,h-.126,.035],.09,.064)
  tube(leather,[X,h-.112,.035],[X,h-.24,-.01],.067,.052)
  orb(black,X,h-.24,.018,.065,.05,.091)
 }
 // Layered skirt, cape, cuirass and lamellar rows
 for(let j=0;j<4;j++)tube(j===0?trim:coat,[0,h-.119+j*.042,0],[0,h-.071+j*.042,0],.213-j*.019,.18-j*.019,16)
 orb(coat,0,h+.128,0,.176,.202,.118)
 for(let j=0;j<5;j++){
  let w=.139+j*.009
  tube(j===0?bronze:armor,[0,h+.018+j*.04,0],[0,h+.057+j*.04,0],w,w-.009,14)
  for(let i=-2;i<=2;i++)orb(trim,.056*i,h+.033+j*.04,w-.012*i*i,.009)
 }
 for(let j=-2;j<=2;j++)orb(j%2?coat:team,j*.058,h+.046,-.154,.063,.258,.035,.41,0,j*.139)
 for(let j=-2;j<=2;j++)orb(bronze,j*.073,h-.105,-.243,.047,.019,.012,.33,0,j*.13)
 orb(armor,0,h+.164,-.141,.089,.094,.019)
 orb(trim,0,h+.164,-.162,.053,.055,.008)
 box(team,0,h+.164,-.176,.053,.053,.012,0,0,.78)
 if(!enemy&&k!==12){
  if(k===0||k===3||k===6)for(let j of [-1,1])tube(trim,[.1*j,h+.44,0],[.177*j,h+.56,-.02],.034,.004)
  if(k===5||k===11)tube(ivory,[0,h+.42,0],[0,h+.6,0],.139,.092,14)
 }
 let helmet=role===5?ivory:armor
 orb(0xc48350,0,h+.337,.01,.112,.131,.108)
 orb(k===1?ivory:black,0,h+.27,.088,.09,.104,.059,-.28)
 for(let i of [-1,1]){
  orb(black,.043*i,h+.344,.111,.025,.008,.008,0,0,-i*.2)
  box(helmet,i*.108,h+.328,-.012,.026,.13,.136,0,0,i*.17)
 }
 orb(helmet,0,h+.418,-.012,.14,.111,.139)
 disk(trim,h+.39,.147,.016,0,0,18)
 orb(bronze,0,h+.435,.117,.037,.056,.021)
 orb(trim,0,h+.527,0,.04)
 for(let j=0;j<(boss?2:1);j++){
  let plume=enemy?0xf8401a:k===1?bronze:k===5||k===11?ivory:team
  orb(plume,(j?1:-1)*.04,h+.583,-.069,.043,.056,boss?.27:.13,.42,j?.42:-.42)
 }
 if(boss){
  const n=2+c%3
  for(let i=0;i<n;i++){
   let theta=(i-(n-1)/2)*.44
   let X=.42*sin(theta),Y=h+.63+.17*cos(theta)
   tube(bronze,[0,h+.13,-.15],[X,Y,-.32],.015)
   orb(i%2?coat:0xd6391a,X,Y-.07,-.338,.08,.18,.019,.12,0,-theta)
   orb(bronze,X,Y,-.305,.034)
  }
  for(let j of [-1,1]){
   tube(bronze,[j*.09,h+.418,0],[j*.246,h+.53,-.042],.043,.009)
   tube(bronze,[j*.246,h+.53,-.042],[j*.254,h+.676,-.05],.02,.001)
   orb(bronze,j*.141,.59,.25,.048,.044,.053)
  }
 }
 let hand=[.225,h+.176,.17]
 for(let i of [-1,1]){
  let a=[.164*i,h+.206,0],b=[.225*i,h+.096,.048],c=[.225*i,h+.176,.17]
  tube(coat,a,b,.084,.066);tube(leather,b,c,.066,.046)
  orb(armor,...a,.096,.073,.093)
  orb(trim,.172*i,h+.238,.012,.083,.045,.073)
  orb(0xdb9561,...c,.048)
 }
 if(!enemy&&k<12){
  // Unique crests, shoulder pieces, banners and equipment, visible from the back.
  const band=(j,c=trim)=>tube(c,[.191*j,h+.057,-.125],[.191*j,h+.712,-.249],.014)
  if(k===0){
   for(let i of [-1,1])orb(black,.178*i,h+.25,-.031,.132,.088,.115)
   orb(black,0,h+.547,-.008,.087,.092,.096)
   tube(black,[0,h+.58,-.021],[0,h+.63,-.225],.062,.021)
   for(let i of [-1,1])tube(0xffab3c,[.2*i,h+.16,-.12],[.24*i,h+.289,-.101],.018,.041)
  }
  if(k===1||k===4){
   for(let i=-2;i<=2;i++){
    let a=[-.132+i*.032,h+.428,-.24]
    tube(leather,[-.066,h-.064,-.249],a,.012)
    orb(k===4?bronze:ivory,...a,.017,.062,.023)
   }
   tube(team,[-.1,h+.062,-.236],[-.12,h+.347,-.23],.072,.084)
   if(k===1)tube(0xd39b4d,[0,h+.418,0],[0,h+.59,0],.228,.027,24)
   else for(let j of [-1,1])band(j,bronze)
  }
  if(k===2||k===8){
   for(let i=-1;i<=1;i++)orb(k===2?ivory:0xb82c18,i*.046,h+.624,-.115,.046,.082,.2,.37,0,i*.42)
   for(let j of [-1,1])tube(trim,[.126*j,h+.207,-.1],[.275*j,h+.198,-.24],.048,.017)
  }
  if(k===3||k===6){
   for(let j of [-1,1]){
    band(j,black)
    box(team,.19*j,h+.548,-.23,.109,.32,.021,-.126,0,j*.16)
    box(bronze,.19*j,h+.6,-.251,.075,.075,.012,0,0,.785)
   }
   if(k===6)tube(0x603520,[0,h-.074,-.21],[0,h+.226,-.148],.121,.111)
  }
  if(k===5||k===11){
   box(team,0,h+.528,-.01,.201,.169,.182)
   box(trim,0,h+.564,-.01,.22,.023,.196)
   if(k===11)for(let j of [-1,1]){
    orb(0xda9e47,j*.103,h+.057,-.253,.066,.081,.065)
    orb(bronze,j*.103,h+.132,-.243,.041)
   }
   else for(let j=-2;j<=2;j++)orb(0xf8f1df,-.263+j*.042,h+.365,.173,.04,.129,.022,0,0,-j*.27)
  }
  if(k===7||k===9){
   for(let i of [-1,1])orb(k===7?0x642021:0x301b25,.103*i,h+.457,-.061,.065,.061,.064)
   for(let j of [-1,1])tube(team,[.086*j,h+.404,-.09],[.198*j,h+.102,-.33],.049,.017)
   if(k===9)tube(steel,[-.18,h-.03,-.24],[.22,h+.421,-.17],.024,.019)
  }
  if(k===10){
   for(let i=-2;i<=2;i++)orb(ivory,i*.061,h+.535,-.021,.06,.113,.052,0,0,-i*.391)
  }
 }
 if(role===0){
  tube(ink,[-.202,h+.132,.185],[-.23,h+.132,.25],.226,.21,24)
  tube(bronze,[-.23,h+.132,.25],[-.239,h+.132,.26],.207,.197,24)
  tube(team,[-.239,h+.132,.26],[-.25,h+.132,.27],.179,.172,20)
  orb(bronze,-.245,h+.132,.275,.067,.067,.038)
  tube(steel,hand,[.37,h+.55,.32],.037,.004)
 }else if(role===1||role===4){
  for(let i of [-1,1]){
   let p=[.184,h+.177+i*.303,.105]
   tube(bronze,hand,p,.027,.011);tube(ivory,p,[.18,h+.177,-.049],.005)
   tube(leather,[-.102,h+.08,-.176],[-.102+i*.039,h+.477,-.202],.015)
  }
  tube(steel,[.208,h+.177,-.072],[.208,h+.177,.465],.011)
 }else{
  let tip=[.346,h+.61,.396]
  tube(leather,[.076,h-.356,-.105],tip,.022)
  tube(team,[.316,h+.5,.341],tip,.046,.025)
  if(role===5)orb(bronze,...tip,.068)
  else{tube(steel,tip,[.408,h+.838,.515],.049,.002)
   if(role===3||boss)orb(bronze,.379,h+.593,.452,.04,.139,.065,.46,0,-.37)}
 }
 return finish()
}
export function surface(tile=0){
 return texture(512,(g,n)=>{
  g.scale(.5,.5);n=1024
  const r=rand(218+tile*155)
  g.fillStyle='#cc9e64';g.fillRect(0,0,n,n)
  for(let i=0;i<22000;i++){
   let X=r()*n,Y=r()*n
   g.fillStyle=r()<.5?'#63290922':'#fff2bf42';g.fillRect(X,Y,r()*3,r()*2)
  }
  for(let i=0;i<800;i++){
   g.strokeStyle=i%3?'#62270026':'#ffefcc36';g.beginPath()
   for(let j=0;j<66;j++)g.lineTo(j*16,i*1.3+6*sin(i*.03+j*.22)+r()*2)
   g.stroke()
  }
  g.lineWidth=5;g.strokeStyle='#65300968';g.strokeRect(20,20,984,984)
  for(let i=0;i<4;i++){
   g.beginPath();g.moveTo(30,120);g.lineTo(120,120);g.lineTo(120,30);g.stroke();g.translate(n,0);g.rotate(PI/2)
  }
  // Pyrographed cloud scroll, with rubbed-away sections
  g.save();g.translate(n/2,n/2);g.rotate(tile*Math.PI/2)
  g.strokeStyle='#77331b37';g.lineCap='round'
  for(let j=0;j<4;j++){
   g.beginPath();g.lineWidth=9
   g.moveTo(-56,-170);g.bezierCurveTo(-76,-243,83,-251,148,-170)
   g.bezierCurveTo(215,-95,103,-44,58,-96)
   g.bezierCurveTo(2,-158,122,-176,111,-121)
   g.stroke()
   g.beginPath();g.lineWidth=4;g.moveTo(-35,-158);g.bezierCurveTo(-27,-248,209,-181,142,-104);g.stroke()
   g.beginPath();g.moveTo(89,-211);g.bezierCurveTo(204,-236,230,-324,267,-340);g.stroke()
   g.rotate(PI/2)
  }
  g.restore()
  for(let j=0;j<1400;j++){
   g.fillStyle=r()<.5?'#ffdfb447':'#6a3c1630'
   g.fillRect(r()*n,r()*n,r()*21,r()*3)
  }
  let grad=g.createRadialGradient(512,512,280,512,512,720);grad.addColorStop(0,'#86522100');grad.addColorStop(1,'#37170769')
  g.fillStyle=grad;g.fillRect(0,0,n,n)
 })
}
export function world(c,w,walls){
 const group=new T.Group(),r=rand(36+c)
 const {box,orb,tube,disk,put,finish}=build()
 const lacquer=0x55231b,jade=0x95cbbd
 const wet=[1,4,7].includes(c),night=[6,11].includes(c)
 box(wet?0x216579:night?0x242744:0x4b2e22,0,-.81,0,80,.4,80)
 const mountain=(X,Z,scale)=>{
  for(let i=0;i<13;i++){
   let u=r(),a=X+(r()-.5)*scale,b=Z+(r()-.5)*scale,h=scale*(.5+u)
   tube([0x4a5659,0x695950,0x677069][i%3],[a,-.65,b],[a+.08,h,b+.07],.32*scale,.092*scale,7)
   orb(i%2?0xa49e75:0x465948,a+.08,h,b+.07,.117*scale,.07*scale,.136*scale)
  }
 }
 if(wet){
  for(let j=0;j<890;j++){
   const a=r()*20-10,h=r()*14-10
   box(j%3?0x549294:0x94bdbe,a,c===4?-.287:-.334,h,.13+r()*.32,.012,.029,0,r()*.31)
  }
  for(let j=-4;j<=4;j+=2){
   tube(leather,[j-.91,-.13,-4.91],[j+.91,-.13,-4.91],.29,.33,10)
   tube(black,[j,0,-4.92],[j,2.61,-4.92],.04)
   for(let k=0;k<6;k++)box(j===0?red:ivory,j,2.26-k*.288,-4.86+.17*sin(k*.56),1.07+.07*k,.306,.03)
   for(let k=0;k<4;k++)tube(black,[j-.82+k*.46,-.1,-4.93],[j-.7+k*.46,-.55,-4.01],.034,.059)
  }
 }else if(c!==0){
  for(let j=-5;j<=5;j++)mountain(j*1.28,-5.7,1+r()*1.62)
 }
 if(c===5||c===8||c===10)for(let j of [-1,1])for(let i=-2;i<=1;i++)mountain(j*5.89,i*2,1.71)
 if(c===3||c===9||c===2){
  for(let j=-3;j<=3;j++){
   tube(j%2?0xcd9758:0xf3cb81,[j*1.79,-.55,-4.71],[j*1.79,1.11,-4.71],.89,.02,10)
   tube(black,[j*1.79,1,-4.71],[j*1.79,1.72,-4.71],.027)
   box(red,j*1.79+.23,1.57,-4.71,.46,.27,.029)
  }
 }
 // Two deck barges. The lanes between them are actual water, bridged only
 // where the move graph has a boarding plank.
 if(c===4){
  for(const [Z,d,sign] of [[-2,1.89,-1],[1.5,2.88,1]]){
   box(black,0,-.26,Z,7.28,.36,d)
   for(const i of [-1,1]){
    for(let k=0;k<6;k++){
     const a=k*.144,X=i*(3.61+a),H=.39+a*.48,W=d*(1-a*.99)
     box(k%2?0x813723:0x993f23,X,H*.5-.43,Z,.15,H,W)
     box(0xc9894c,X,H-.42,Z,.143,.033,W)
     for(let j of [-1,1])box(red,X,H-.36,Z+W*.46*j,.172,.131,.071)
    }
    const A=i*4.35
    tube(bronze,[A,.22,Z],[i*4.58,.51,Z],.091,.054)
    orb(red,i*4.59,.53,Z,.116)
    const M=i*3.67
    tube(black,[M,-.1,Z],[M,2.56,Z],.054,.033)
    for(let j of [-1,1])tube(leather,[M,2.32,Z],[i*3.58,0,Z+j*d*.46],.013)
    for(let k=0;k<8;k++){
     const z=Z+.22*sin(k*.4),h=.8+k*.21
     box(sign===1?0xffdea1:0xac3421,M+i*.23,h,z,.86,.23,.045)
     tube(leather,[M+i*.23-.49,h-.096,z+.025],[M+i*.23+.49,h-.096,z+.025],.017)
    }
    for(let j=0;j<5;j++){
     let X=i*(.5+j*.66)
     tube(leather,[X,0,Z+sign*d*.42],[X+i*.28,-.255,Z+sign*(d*.52+.39)],.032,.047)
     tube(0xd6904f,[X+i*.28,-.255,Z+sign*(d*.52+.39)],[X+i*.38,-.32,Z+sign*(d*.52+.68)],.078,.063)
    }
   }
   for(const j of [-1,1]){
    let z=Z+j*d*.5
    for(let k=-7;k<=7;k++){
     if(j!==sign&&k%2===0&&!walls.includes(k/2+17))continue
     disk(black,-.07,.048,.27,k*.5,z)
     disk(bronze,.193,.051,.02,k*.5,z)
    }
    for(let k=-3;k<=3;k++)if(j===sign||walls.includes(k+17)){
     box(red,k,.104,z,1,.074,.064);box(bronze,k,.151,z,1,.024,.065)
    }
   }
  }
  for(let p=14;p<=20;p++)if(!walls.includes(p)){
   let X=x(p)-3
   for(let j of [-1,1]){
    box(leather,X+j*.251,-.19,-.5,.09,.1,1.27)
    for(let k=-1;k<=1;k++)disk(black,-.21,.032,.39,X+j*.321,-.5+k*.501)
    for(let k=0;k<10;k++)tube(bronze,[X+j*.32,.15-.09*sin(k*.628),-1+k*.1],[X+j*.32,.15-.09*sin((k+1)*.628),-.9+k*.1],.016)
   }
  }
 }else if(c!==0){
  for(let p=0;p<42;p++){
   const X=x(p)-3,Z=y(p)-2.5,H=elevation(c,w,p)
   if(c===1&&y(p)===2&&!walls.includes(p))continue
   let rock=[5,6,8,10].includes(c)
   box(rock?0x5b554e:0x68422d,X,H/2-.38,Z,.999,H+.64,.999)
   box(rock?0x847861:0x9a633a,X,H-.102,Z,1,.108,1)
   if(c===8&&!walls.includes(p)&&H>.41){
    for(let i of [-1,1]){
     for(let j=0;j<5;j++){
      let z=Z+(j-2)*.195,h=H-.11-r()*.14
      tube(j%2?0x756961:0x918979,[X+i*.504,-.25,z],[X+i*.493,h,z],.154,.1,6)
      orb(j%2?0x717440:0x8e8d4c,X+i*.5,h,z,.108,.055,.11)
     }
     for(let k=0;k<4;k++)box(0xc9ad7e,X,H-.067-k*.064,Z+i*(.49+k*.049),.53,.084,.085)
    }
   }
   if((Math.abs(X)===3||Math.abs(Z)===2.5)&&!wet){
    for(let j=0;j<6;j++){
     let a=Z===2.5||Z===-2.5
     let u=X+(a?r()-.5:Math.sign(X)*.56),v=Z+(a?Math.sign(Z)*.56:r()-.5)
     put(geo('rock',()=>new T.DodecahedronGeometry()),j%2?0x766a57:0x495844,u,H*.45-.39,v,.139+r()*.15,.29+H*.44,.18,0,r()*3,.18)
     if(j%3===0)orb(0x868242,u,H-.138,v,.168,.102,.144)
    }
   }
  }
  if(c===8)for(const X of [-1,0,1])mountain(X,-.5,X===0?.68:.53)
  if(c===11)for(let i=0;i<42;i++){
   let a=i*Math.PI/21
   disk(bronze,-.6,.079,.56,4.14*cos(a),3.55*sin(a),6)
  }
 }
 if(c===0){
 box(black,0,-.38,0,8.32,.41,7.31)
 box(lacquer,0,-.21,0,8.23,.23,7.23)
 box(0x57321a,0,-.135,0,7.23,.17,6.28)
 for(let j of [-1,1]){
  box(black,0,-.08,3.26*j,8.18,.18,.456)
  box(black,3.76*j,-.08,0,.456,.18,6.47)
  for(let i of [-1,1]){
   box(bronze,0,.018,(3.26+i*.164)*j,8.04,.02,.026)
   box(bronze,(3.76+i*.164)*j,.018,0,.022,.02,6.18)
   disk(bronze,.01,.236,.068,3.762*i,3.257*j)
   disk(lacquer,.08,.182,.026,3.762*i,3.257*j)
   disk(jade,.106,.07,.012,3.762*i,3.257*j)
  }
  for(let i=-17;i<=17;i++){
   const m=i%3===0?jade:i%2?0xc8bfdb:0xeed5be
   box(m,i*.206,.014,3.26*j,.123,.016,.123,0,.785)
   if(Math.abs(i)<=14)box(m,3.76*j,.014,i*.206,.123,.016,.123,0,.785)
  }
 }
 }
 const roof=(X,Y,Z,l)=>{
  for(let j of [-1,1])for(let i=-6;i<=6;i++){
   const a=i*l*.082,m=a*a/l
   tube(i%3?0x37434a:0x505c59,[X+a,Y+l*.23+m*.16,Z],[X+a,Y+m*.38,Z+j*l*.35],l*.055,l*.051,8)
   orb(bronze,X+a,Y+m*.38,Z+j*l*.35,l*.025)
  }
  tube(0x937244,[X-l*.57,Y+.272*l,Z],[X+l*.57,Y+.272*l,Z],.045*l)
 }
 const watch=(X,Z,h=1)=>{
  box(0x696463,X,.2,Z,.91,.42,.87)
  for(let i=0;i<3;i++)for(let j=0;j<4;j++)box([0x938779,0x837568,0x887564][(i+j)%3],X+(j-1.5)*.25,.09+i*.146,Z+.474,.24,.132,.046)
  for(let i of [-1,1])for(let j of [-1,1])tube(red,[X+i*.324,.4,Z+j*.298],[X+i*.324,h,Z+j*.298],.05)
  box(leather,X,h-.08,Z,.9,.123,.79)
  box(0xe48139,X,h-.29,Z,.52,.284,.46)
  for(let i=-2;i<=2;i++)box(ink,X+i*.113,h-.29,Z+.24,.02,.31,.026)
  roof(X,h,Z,h<1?.94:1.26)
 }
 if(c===0||c===10){
 for(let i=-5;i<=5;i++){
  let Z=-4.58
  if(i%4===0){watch(i,Z,1.8);roof(i,2.33,Z,.854)}
  else{
   for(let a=0;a<6;a++)for(let b=0;b<3;b++)box([0x85746d,0x93816f,0x695f5a][Math.floor(r()*3)],i+(b-1)*.332,-.36+a*.165,Z,.321,.155,.72)
   for(let j=-1;j<=1;j++)box(0x7a7166,i+.33*j,.637,Z+.25,.23,.265,.21)
  }
 }
 box(0x63271f,0,.81,-4.48,1.84,1.69,.93)
 for(let j=-6;j<=6;j++){
  box(j%2?red:0x77251a,j*.126,.66,-3.985,.116,1.27,.062)
  for(let a=0;a<4;a++)orb(bronze,j*.126,.17+a*.267,-3.94,.022)
 }
 for(let j of [-1,1]){
  box(0x745446,2.43*j,-.172,-4.47,3,.47,1.32)
  for(let i=-1;i<=1;i++)tube(red,[1.1*j,-.4,-4.4+i*.41],[1.1*j,1.73,-4.4+i*.41],.085)
  orb(0xff4d13,j*1.36,1.28,-3.59,.144,.22,.144)
  tube(bronze,[j*1.36,1.08,-3.59],[j*1.36,.92,-3.59],.014)
 }
 roof(0,1.62,-4.54,3.11)
 }
 for(let p of walls){
  if(c===4||c===8)continue
  const X=x(p)-3,Z=y(p)-2.5
  if(c===0||c===10)watch(X,Z,.59)
  else if(wet){
   box(leather,X,.123,Z,.91,.25,.87)
   for(let j of [-1,1])for(let k of [-1,1]){
    disk(black,0,.079,.57,X+j*.31,Z+k*.31,9)
    disk(bronze,.52,.083,.039,X+j*.31,Z+k*.31,9)
   }
   for(let j=-2;j<=2;j++)box(0x905133,X+j*.16,.39,Z,.085,.22,.32,-.45)
  }else if([2,3,9].includes(c)){
   for(let j=-2;j<=2;j++){
    tube(leather,[X+j*.178,.008,Z-.22],[X+j*.178,.69,Z+.13],.061,.046)
    tube(0xffda9f,[X+j*.178,.69,Z+.13],[X+j*.178,.79,Z+.19],.046,0)
    tube(black,[X+j*.178,.008,Z+.21],[X+j*.178,.53,Z-.14],.049)
   }
   box(red,X,.396,Z+.135,.915,.123,.092)
  }else mountain(X,Z,.515)
 }
 const colors=[[0xdf5923,0xf39832,0x942023],[0x57875b,0xa7ac54,0x376653],[0xc22f19,0xed7227,0x982029],[0xefb093,0xfecbae,0x98422f]]
 const palette=colors[c%4]
 for(let i=0;i<(wet?18:88);i++){
  const X=(r()<.5?1:-1)*((wet?6.12:4.42)+4*r()),Z=4-r()*13,h=.35+r()*1.54,l=.25+r()*.61
  let rock=r()<.38
  if(rock){put(geo('rock',()=>new T.DodecahedronGeometry()),[0x6a6157,0x585458,0x514745][i%3],X,-.38,Z,l,h*.57,l,0,r()*5,.23);continue}
  tube(black,[X,-.6,Z],[X,h-.46,Z+.12],.102,.042,7)
  for(let j=0;j<7;j++){
   let a=X+(r()-.5)*l*1.52,b=Z+(r()-.5)*l*1.36,d=h-.7+r()*.62
   tube(leather,[X,h-.94,Z],[a,d,b],.04,.013,6)
   put(geo('leaf',()=>new T.IcosahedronGeometry(1,1)),palette[Math.floor(r()*3)],a,d,b,l*.48,l*.301,l*.47,.13,r()*6,r()-.5)
   for(let t=0;t<6;t++)put(geo('bud',()=>new T.IcosahedronGeometry(1,0)),palette[Math.floor(r()*3)],a+(r()-.5)*l,d+.15*r(),b+(r()-.5)*l,.089,.073,.097)
  }
 }
 for(let i=0;i<14;i++){
  let X=(i%2===0?-1:1)*(4.14+r()*.32),Z=3-Math.floor(i/2)*1.37
  if(i<4||c===4)continue
  const h=1.92+r()*1.39
  tube(black,[X,-.6,Z],[X,h,Z],.043)
  orb(bronze,X,h,Z,.067)
  let silk=i%2?red:green
  box(silk,X+.31,h-.72,Z,.57,1.16,.034)
  for(let j of [-1,1]){
   box(bronze,X+.31+.239*j,h-.72,Z+.023,.019,1.12,.014)
   box(bronze,X+.31,h-.72+j*.51,Z+.023,.56,.024,.018)
  }
  box(ivory,X+.31,h-.72,Z+.036,.255,.255,.03,0,0,.78)
  box(silk,X+.31,h-.72,Z+.058,.178,.178,.024,0,0,.78)
  for(let j=-2;j<=2;j++)box(silk,X+.31+j*.114,h-1.371+.048*Math.abs(j),Z,.086,.235,.048)
 }
 for(let i=0;i<(wet?0:460);i++){
  const X=(r()-.5)*14,Z=(r()-.5)*10
  if(Math.abs(X)<4.15&&Math.abs(Z)<3.71)continue
  box(palette[i%3],X,-.588+r()*.02,Z,.097,.009,.053,0,r()*PI)
 }
 group.add(finish())
 return group
}

// Lacquered miniatures that are placed separately from the terrain.
export function fieldwork(c){
 const {orb,box,tube,disk,finish}=build()
 const oak=0x9e5531,azure=0x4ddacc
 if(c===0){
  for(let a of [-1,1])for(let j of [-.33,-.11,.11,.33]){
   tube(oak,[j,.02,.26*a],[j,.34,-.19*a],.051,.039)
   tube(steel,[j,.34,-.19*a],[j,.44,-.33*a],.052,.004)
  }
  tube(leather,[-.44,.19,0],[.44,.19,0],.058)
 }else if(c===1||c===7){
  for(let i=-3;i<=3;i++)box(i%2?oak:leather,0,.08,i*.134,.81,.072,.127)
  for(let s of [-1,1]){
   box(c===7?steel:bronze,.37*s,.13,0,.039,.058,.92)
   for(let i of [-.36,0,.36])disk(red,.08,.047,.17,.37*s,i,8)
  }
 }else if(c===5){
  disk(ink,.02,.34,.071)
  for(let i=0;i<12;i++)box(i%2?steel:ivory,Math.sin(i*.524)*.32,.09,Math.cos(i*.524)*.32,.16,.14,.083,0,i*.524)
  disk(azure,.1,.28,.027)
 }else if(c===8||c===2||c===11){
  disk(black,0,.27,.04);disk(bronze,.04,.22,.03)
  tube(bronze,[0,0,0],[0,.75,0],.033)
  if(c===11){
   for(const j of [-1,1])tube(steel,[0,.48,0],[.16*j,.7,0],.027,.003)
   orb(azure,0,.76,0,.095)
  }else{
   for(let i=0;i<5;i++)box(c===8?bronze:red,.04+.082*i,.59,.04*Math.sin(i),.09,.27-i*.047,.018)
   orb(ivory,0,.76,0,.055)
  }
 }else if(c===6){
  for(let a of [-.15,.15])for(let b of [-.15,.15])tube(leather,[a,.02,b],[0,.38,0],.045)
  disk(bronze,.27,.18,.092);orb(0xff4c15,0,.43,0,.14,.17,.14);orb(0xffb641,0,.55,0,.083,.16,.083)
 }else if(c===9){
  for(let s of [-1,1])for(let j of [-1,0,1])orb(s===-1?ivory:oak,.22*j,.087,s*.21,.156,.095,.119)
  for(let j of [-1,1])orb(bronze,j*.2,.17,0,.196,.098,.129)
 }else if(c===10){
  disk(ink,.01,.22,.12);box(oak,0,.18,0,.16,.12,.85)
  for(let s of [-1,1]){
   tube(bronze,[0,.24,-.28],[s*.42,.25,-.11],.045,.019)
   tube(ivory,[s*.42,.25,-.11],[0,.25,.34],.009)
  }
  tube(leather,[0,.27,.36],[0,.27,-.39],.03);tube(steel,[0,.27,-.35],[0,.27,-.5],.06,.001)
 }else if(c===4){
  for(let s of [-1,1]){
   disk(black,0,.18,.12,s*.22);disk(steel,.12,.15,.023,s*.22)
   box(red,s*.22,.16,0,.27,.025,.066,0,-.75)
  }
 }else{
  box(oak,0,.15,0,.59,.29,.43)
  for(let a of [-1,1])box(bronze,a*.18,.17,0,.063,.31,.453)
  box(green,0,.31,0,.11,.022,.37);box(green,0,.31,0,.37,.022,.11)
 }
 return finish()
}

// A small detachable carving, shared across all ranks of a unit.
export function equipment(k){
 const {box,orb,tube,disk,finish}=build()
 const gold=0xffca6e,jade=0x20bbac,lac=0xbd3524
 const rod=(x,y,z,X,Y,Z,w=.021)=>tube(gold,[x,y,z],[X,Y,Z],w)
 rod(0,-.36,0,0,.09,0)
 if(k===0||k===7){
  for(let i=-2;i<=2;i++)box(k?jade:0x28546b,i*.078,0,0,.076,.44-i*i*.032,.084)
  box(gold,0,0,.047,.19,.19,.033,0,0,Math.PI/4)
  orb(lac,0,0,.083,.065)
 }else if(k===2||k===5||k===9){
  for(let j of k===9?[-1,0,1]:[0]){
   const X=j*.112,W=k===9?.059:.167
   disk(lac,-.146,W,.26,X);disk(gold,-.146,W+.012,.035,X);disk(gold,.099,W+.012,.03,X)
   if(k!==5)orb(0xff7a1b,X,.163,0,W*.43,.11,W*.35)
   else disk(ivory,.126,W,.009,X)
  }
 }else if(k===1||k===4){
  for(let j of [-1,1]){
   rod(0,.14,0,j*.184,-.03,0)
   rod(j*.184,-.03,0,j*.155,.122,0)
   orb(k===1?ink:steel,j*.162,.107,0,.059)
  }
 }else if(k===3||k===10){
  box(leather,0,0,0,.335,.163,.187)
  for(let j=-1;j<=1;j++){
   tube(steel,[j*.11,0,-.14],[j*.11,0,.273],.047)
   tube(gold,[j*.11,0,.274],[j*.11,0,.39],.065,.002)
  }
  if(k===3)rod(-.3,0,.107,.3,0,.107)
 }else if(k===11){
  for(let j=0;j<7;j++){
   let X=.173*sin(j*.898),Y=.173*cos(j*.898)
   rod(0,0,0,X,Y,0,.013);orb(gold,X,Y,0,.049)
  }
 }else{
  for(let j of [-1,1])for(let a=0;a<5;a++)tube(k===6?0x343f63:ivory,[0,-.074,0],[j*(.29-a*.031),.026+a*.046,0],.068,.014)
  orb(gold,0,.073,.03,.079)
 }
 return finish()
}
