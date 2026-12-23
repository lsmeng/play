import * as T from 'three'
import {Carve,TAU,brass as G,bronze as B,ink as K,bone as I,red as R,jade as J,pearl as P,group,sheet,occlusion} from './sculpt.mjs'
const {sin,cos,PI}=Math
function rail(g,x,y,len,angle){
 let a=group(g,x,y);a.rotation.z=angle;let b=new Carve(a,x*.4+y*.1)
 let L=len*.5
 b.box('#4b2319',0,0,.086,len,.347,.313,.04)
 b.box('#934525',0,0,.233,len-.018,.309,.106,.034)
 b.box('#59231b',0,0,.28,len-.039,.227,.041,.019)
 for(let d of [-1,1]){
  b.box(B,0,.128*d,.28,len-.07,.016,.013)
  b.box(G,0,.098*d,.301,len-.079,.011,.011)
 }
 for(let j=-Math.floor((L-.19)/.312);j<=Math.floor((L-.19)/.312);j++){
  let x=j*.312
  for(let d of [-1,1]){
   let patt=[[.148,0],[.086,.062],[.015,.062],[.015,.005],[.057,.005],[.057,.028]]
   for(let k=1;k<patt.length;k++)b.line(j%3?B:G,.011,[patt[k-1],patt[k]].map(([u,v])=>[x+u*d,v*d,.304]))
  }
 }
 b.finish()
}
export function board(parent){
 let g=group(parent),b=new Carve(g)
 occlusion(g,0,0,-.379,5.64,6.97,.99)
 b.box('#361910',0,0,-.223,4.78,5.78,.345,.075)
 b.box(B,0,0,-.251,4.788,5.788,.049,.021)
 b.box('#723419',0,0,-.117,4.81,5.81,.106,.036)
 b.box('#391b17',0,0,-.045,4.74,5.74,.078,.03)
 b.box('!194141',0,0,-.028,4.15,5.15,.056,.01)
 for(let i=0;i<20;i++){
  let x=i%4-1.5,y=2-Math.floor(i/4)
  b.box('!23514d',x,y,0,.986,.986,.01)
  b.ring('@926d42',x,y,.008,.246,.009)
  b.ring('@856239',x,y,.008,.215,.005)
  b.box(B,x,y,.009,.155,.155,.008,.003,PI/4)
  b.box('194441',x,y,.015,.102,.102,.008,.003,PI/4)
 }
 rail(g,0,2.693,4.04,0)
 let doors=[]
 for(let d of [-1,1]){
  rail(g,d*2.193,0,5.055,PI/2);rail(g,d*1.528,-2.693,1.01,0)
  for(let e of [-1,1]){
   let x=d*2.19,y=e*2.69
   b.box(B,x,y,.104,.387,.387,.388,.052)
   b.box(G,x,y,.289,.352,.352,.068,.029)
   b.box('#522314',x,y,.316,.293,.293,.041,.021)
   for(let k=0;k<8;k++){
    let a=k*TAU/8
    b.orb(G,x+.078*cos(a),y+.078*sin(a),.34,.057,.028,.015,a,10)
   }
   b.ring(B,x,y,.359,.065,.017)
   b.orb('~32a997',x,y,.36,.053,.053,.035)
  }
  let door=group(g,d*.508,-2.693),t=new Carve(door)
  t.box('#9e2412',0,0,.137,1.011,.321,.304,.039)
  for(let e of [-1,1]){
   t.box(G,0,e*.126,.289,.986,.017,.02)
   t.box(B,e*.406,0,.204,.107,.342,.214,.016)
   for(let j=-1;j<2;j++)t.orb(G,e*.409,j*.097,.313,.028)
   t.line(G,.014,[[e*.062,.065,.29],[e*.165,-.036,.29],[e*.27,.065,.29]])
  }
  t.ring(G,0,0,.298,.088,.024);t.orb(J,0,0,.3,.067,.067,.028)
  t.finish();doors.push(door)
 }
 b.finish()
 return doors
}
function scroll(root,x,y,angle,war){
 let g=group(root,x,y,.006),b=new Carve(g)
 g.rotation.z=angle
 occlusion(g,0,0,.002,4.9,5.4,.65)
 b.box('!b49762',0,0,.017,4,4.7,.024,.011)
 sheet(g,0,0,.032,3.86,4.49,(c,w,h)=>{
  c.strokeStyle='#563322';c.strokeRect(4,4,w-8,h-8);c.strokeRect(11,11,w-22,h-22)
  c.fillStyle='#412816cd';c.font='27px Brush, Song';c.textAlign='center'
  let s='孫子曰兵者國之大事死生之地存亡之道不可不察也故經之以五事校之以計而索其情一曰道二曰天三曰地四曰將五曰法道者令民與上同意也故可與之死可與之生而不畏危天者陰陽寒暑時制也地者遠近險易廣狹死生也將者智信仁勇嚴也法者曲制官道主用也凡此五者將莫不聞知之者勝不知者不勝故校之以計而索其情曰主孰有道將孰有能天地孰得法令孰行兵衆孰強士卒孰練賞罰孰明吾以此知勝負矣'
  for(let i=0;i<12;i++)for(let j=0;j<(i===11?12:16);j++)c.fillText(s[i*16+j]||'',w-45-i*38,52+j*33)
  c.strokeStyle='#922919';c.lineWidth=5;c.strokeRect(29,h-87,54,54);c.font='46px Brush';c.fillStyle=c.strokeStyle;c.fillText('令',56,h-42)
 })
 for(let d of [-1,1]){
  b.disk('#592717',d*2,0,.19,.082,5.24,.082,24,PI/2)
  b.disk('!d1ad72',d*2,0,.19,.182,4.75,.182,32,PI/2)
  for(let e of [-1,1])b.disk(B,d*2,e*2.36,.19,.186,.047,.186,32,PI/2)
 }
 b.finish()
}
function tea(root,x,y){
 let g=group(root,x,y),b=new Carve(g)
 let glaze='~387773'
 occlusion(g,0,0,.004,2,2)
 b.lathe(glaze,0,0,0,[[.01,.03],[.49,.027],[.79,.105],[.89,.19],[.896,.213],[.84,.209],[.5,.115],[0,.084]])
 b.ring(G,0,0,.208,.873,.014)
 b.lathe('~75b4a1',0,0,.097,[[0,0],[.325,0],[.33,.065],[.295,.069],[.444,.182],[.522,.32],[.574,.589],[.565,.614],[.537,.605],[.505,.392],[.33,.228],[0,.13]])
 b.ring(G,0,0,.71,.556,.012)
 b.disk('~602407',0,0,.583,.523,.012)
 b.ring('ad5c17',0,0,.595,.493,.008)
 b.ring('803e0b',0,0,.596,.483,.005)
 sheet(g,0,0,.598,1.04,1.04,(c,w,h)=>{
  let col=c.createRadialGradient(195,190,4,256,256,255)
  col.addColorStop(0,'#30090096');col.addColorStop(.72,'#60170055');col.addColorStop(.969,'#c1771ea1');col.addColorStop(1,'#bd621b00')
  c.fillStyle=col;c.fillRect(0,0,w,h)
  c.beginPath();c.arc(256,256,237,3.69,5.01);c.lineWidth=4;c.strokeStyle='#ffeeadbf';c.stroke()
  c.save();c.clip();c.translate(76,75);c.rotate(-.34);c.fillStyle='#fff9dd59'
  for(let i=0;i<4;i++)c.fillRect(48*i,0,39,111)
  c.restore()
 },512,true)
 b.ring('@9b4817',0,0,.596,.509,.009)
 for(let i=0;i<5;i++){
  let x=.25*cos(i*5.06)+.106,y=.19*sin(i*4.8)-.046
  b.ridge(i%2?'4c3911':'808229',[[x-.078,y-.02,.6],[x,y+.028*sin(i),.601],[x+.048,y+.045,.601]],.019,.21,10)
 }
 for(let i=0;i<9;i++)b.ring('dfb45d',.451*cos(i*.086+5),.451*sin(i*.086+5),.601,.008+.005*sin(i*12),.002)
 b.finish()
}
function lantern(root,x,y){
 let a=group(root,x,y),b=new Carve(a)
 b.lathe('@8c5429',0,0,0,[[0,0],[.755,0],[.775,.09],[.662,.125],[.63,.219],[.693,.258],[.691,.301],[0,.306]])
 for(let z of [.06,.22,.311,1.39,1.45])b.ring(G,0,0,z,z<.1?.759:.654,.029)
 for(let k=0;k<12;k++){
  let v=k*TAU/12;b.line(B,.027,[[.64*cos(v),.64*sin(v),.256],[.64*cos(v),.64*sin(v),1.43]])
 }
 b.disk(B,0,0,1.49,.686,.079,.624)
 b.disk('#672f18',0,0,1.544,.586,.038)
 for(let i=0;i<4;i++)b.ring(G,0,0,1.57,.104+i*.147,.013)
 for(let i=0;i<12;i++){
  let a=i*TAU/12
  b.orb(K,.38*cos(a),.38*sin(a),1.569,.093,.045,.012,a)
  b.orb(B,.18*cos(a),.18*sin(a),1.58,.052,.026,.01,a)
 }
 b.orb(G,0,0,1.66,.132,.132,.137)
 b.finish()
 let paper=document.createElement('canvas');paper.width=1024;paper.height=512
 let ctx=paper.getContext('2d'),warm=ctx.createLinearGradient(0,0,0,512)
 warm.addColorStop(0,'#a03c15');warm.addColorStop(.36,'#ffc048');warm.addColorStop(.58,'#ffdb79');warm.addColorStop(1,'#b03b11')
 ctx.fillStyle=warm;ctx.fillRect(0,0,1024,512)
 for(let j=0;j<=32;j++){ctx.fillStyle='#823b1d77';ctx.fillRect(0,16*j,1024,2);ctx.fillStyle='#fffccc6e';ctx.fillRect(0,16*j+2,1024,2)}
 for(let j=0;j<49000;j++){ctx.fillStyle=j%2?'#64270021':'#ffecbc24';ctx.fillRect(Math.random()*1024,Math.random()*512,2,2)}
 let tex=new T.CanvasTexture(paper);tex.colorSpace=T.SRGBColorSpace
 let light=new T.Mesh(new T.CylinderGeometry(.623,.623,1.11,36),new T.MeshBasicMaterial({map:tex}));light.rotation.x=PI/2;light.position.z=.851;a.add(light)
 let l=new T.PointLight(0xff852d,8,5);l.position.set(x+.55,y-.55,.87);root.add(l)
 sheet(root,x+.22,y-.26,.061,3.95,3.95,(c,w,h)=>{
  let v=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  v.addColorStop(0,'#ffd66b99');v.addColorStop(.42,'#fb9a3555');v.addColorStop(1,'#ff903600')
  c.fillStyle=v;c.fillRect(0,0,w,h)
  c.globalCompositeOperation='destination-out'
  for(let j=0;j<12;j++){
   c.save();c.translate(w*.448,h*.424);c.rotate(TAU*j/12)
   c.beginPath();c.moveTo(0,0);c.lineTo(w,-26);c.lineTo(w,26);c.closePath()
   c.fillStyle='#0009';c.fill();c.restore()
  }
 },256,true)
 return l
}
function leaves(root,winter){
 let b=new Carve(root)
 let coords=winter?[[-3,-1],[-3.5,-1.5],[2.7,.5],[3.7,-2.3],[2.7,-2.79],[4.3,2.1]]:[[-3.18,2],[-2.88,-2.47],[-3.83,-1.67],[3.18,-1.83],[3.84,-2.35],[4.08,.82],[2.83,1.18],[2.8,1.75],[.47,3.64],[-1.44,-3.39]]
 coords.forEach(([x,y],i)=>{
  let a=i*3.79,s=.28+.127*sin(i*24+1),z=x< -2?.074:.045
  for(let j=-3;j<=3;j++){
   let r=a+.58*j,u=sin(r)*s,v=cos(r)*s
   let t=1-Math.abs(j)*.136
   let pts=[[x,y,z],[x+u*t*.39,y+v*t*.39,z+.044],[x+u*t,y+v*t,z+.04*(sin(j)+1)]]
   b.ridge(winter?'732329':['db3614','902215','c9560c'][i%3],pts,s*.172,.134,9)
   b.line(winter?'914427':'df691f',.004,pts.map(([x,y,z])=>[x,y,z+.012]))
  }
  b.line('9d3217',.009,[[x,y,z],[x-sin(a)*s*.53,y-cos(a)*s*.53,z-.034]])
 })
 b.finish()
}
function arrows(root){
 let g=group(root,4.1,0);g.rotation.z=-.26
 let b=new Carve(g)
 for(let i=0;i<4;i++){
  let x=(i-2)*.294,y=i*.24
  b.disk('#ac6426',x,y,.077,.056,5.2,.056,16,PI/2)
  b.disk('@9f9c90',x,y+2.723,.077,.117,.47,0,4,-PI/2)
  for(let j=0;j<5;j++)b.disk(R,x,y-1.48-j*.044,.077,.068,.027,.068,16,PI/2)
  for(let d of [-1,1])for(let j=0;j<13;j++)b.ridge(i%2?K:I,[[x,y-1.69-j*.049,.077],[x+d*.095,y-1.76-j*.049,.086],[x+d*.129,y-1.85-j*.049,.068]],.044,.22,5)
 }
 b.finish()
}
export function surroundings(parent,mode){
 let g=group(parent,0,0,-.39),b=new Carve(g)
 for(let j=-8;j<=8;j++)b.box(mode===1?'#67351c':'#583122',0,j*1.407,-.073,30,1.406,.14,.014)
 let silk=new T.PlaneGeometry(7.78,8,148,114),p=silk.attributes.position
 for(let k=0;k<p.count;k++){
  let x=p.getX(k),y=p.getY(k),edge=Math.max(0,Math.abs(x)-2.42,Math.abs(y)-2.94)
  let z=.018+(1-Math.exp(-edge*2))*(.009*sin(15*x+3*y+sin(2*y))+.006*cos(y*12+x*4)+.002*cos(26*x-y))
  p.setZ(k,z)
 }
 silk.computeVertexNormals();b.put(silk,mode===1?'!671f15':mode===2?'!24364b':'!113d3b')
 b.box('!24130e',0,0,.002,7.775,7.99,.004)

 for(let d of [-1,1])for(let j=0;j<3;j++)b.box(j===1?'!916431':B,d*(3.62+j*.055),0,.037, j===1?.036:.009,8,.006)
 b.finish()
 let desk=group(g)
 scroll(desk,-4.56,.13,.236);leaves(desk,mode===2)
 if(mode===1)arrows(desk)
 else{
  tea(desk,3.72,2.04)
  let pen=group(desk,4.53,-.173,.119);pen.rotation.z=-.38
  let a=new Carve(pen)
  a.disk('#ad6325',0,.6,0,.07,4.34,.074,30,PI/2)
  for(let k=0;k<4;k++)a.disk(k===1?G:K,0,-1.47+k*.053,0,.083,.055,.083,24,PI/2)
  for(let k=0;k<32;k++){
   let v=k*TAU/32
   a.ridge(k%2?'e7c794':'bfa477',[[.061*cos(v),-1.49,.058*sin(v)],[.058*cos(v),-1.71,.061*sin(v)],[.034*cos(v),-1.97,.028*sin(v)]],.037)
  }
  a.ridge(K,[[0,-1.82,0],[0,-1.97,0],[.044,-2.19,-.036]],.061)
  a.finish()
 }
 let lanternRig=group(g),light=lantern(lanternRig,-3.32,3.06)
 if(mode===2){
  let a=new Carve(g)
  for(let d of [-1,1]){
   let snow=new T.PlaneGeometry(8,2.56,124,30),attr=snow.attributes.position
   for(let k=0;k<attr.count;k++){
    let x=attr.getX(k),y=attr.getY(k),s=.5-d*y/2.56
    let edge=3.13+.20*sin(4*x)+.10*cos(9*x)+.036*sin(x*37)+.62*Math.max(0,-1.77-x)**2
    let elevation=Math.min(1,Math.sqrt(Math.max(0,1-s))*4)
    let z=-.017+elevation*(.171+.037*sin(x*7+y*3)+.012*sin(y*28+x*23)+.01*cos(x*33))-.14*(1-s)**4
    attr.setXYZ(k,x+4,d*(edge*s+5.84*(1-s)),z)
   }
   snow.computeVertexNormals();a.put(snow,'!d7e6ff')
   for(let i=0;i<108;i++)a.orb('b9cae1',3.62+sin(i*91)*1.64,d*(3.18+.33*cos(i*44)),.035,.013+.009*sin(i),.011,.007,0,8)
  }
  a.finish()
 }
 return {g,light,desk,lanternRig}
}
