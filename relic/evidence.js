// Physical exhibits found inside each relay. Build only when the housing opens.
import * as T from 'three'
import {M,V,PI,tau,mesh,box,disc,ring,band,sphere,line,group,gear,around,bake,print,screw,ticks,leaf,text,rng} from './shop.js'
export function exhibit(parent,sync,s){
 const i=s.i
 let a,turn
 function make(){
  a=group(parent);a.userData.live=true
  const {gold,bronze,brass,black,dark,steel,red,light,white,wood,walnut,jade,lamp}=M
  const r=rng(77+i)
  // Raised cords have a real cross section so a strand casts its own shadow.
  function cord(m,pts,w=.025){
   const curve=new T.CatmullRomCurve3(pts.map(x=>V(...x)))
   mesh(a,new T.TubeGeometry(curve,Math.max(48,pts.length*2),w,8,false),m)
  }
  function stamp(x,y,z){
   let seal=group(a,x,y,z);seal.rotation.z=-.35
   for(let j=0;j<18;j++)disc(seal,red,.11*Math.cos(j*.35),.11*Math.sin(j*.35),0,.08+r()*.027,.038)
   disc(seal,red,0,0,.013,.166,.047);ring(seal,bronze,0,0,.039,.135,.01)
   text(seal,0,0,.048,'VII',.115)
  }
  function paper(w,h,paint){
   box(a,M.paper,0,0,0,w,h,.046,.02)
   print(a,0,0,.026,w,h,(c,W,H)=>{
    c.scale(W/600,H/600)
    let g=c.createLinearGradient(0,10,110,590)
    g.addColorStop(0,'#f8e8bd');g.addColorStop(.52,'#e8d29e');g.addColorStop(1,'#b79b6a')
    c.fillStyle=g;c.fillRect(0,0,600,600)
    for(let j=0;j<13500;j++){c.fillStyle=j%2?'#582d111a':'#fffae834';c.fillRect(r()*600,r()*600,r()*4,r()*3)}
    c.strokeStyle='#614320';c.lineWidth=2;c.strokeRect(18,18,564,564)
    c.strokeRect(25,25,550,550)
    c.fillStyle='#24201b';c.textAlign='center';c.textBaseline='middle'
    paint(c)
   },320)
  }
  function ink(c,t,x,y,n){
   c.save();c.translate(x,y)
   const {a,d}=c.getTransform()
   c.scale(d/a,1)
   c.font=n+'px kai,serif';c.fillText(t,0,0,Math.max(1,Math.min(x-36,564-x)*2*a/d));c.restore()
  }
  function finger(c,x,y,angle){
   c.save();c.translate(x,y)
   let {a,d}=c.getTransform()
   c.scale(Math.min(1,d/a),Math.min(1,a/d))
   c.rotate(angle);c.strokeStyle='#822611e8';c.lineWidth=3.1;c.lineCap='round'
   for(let j=0;j<16;j++){
    c.beginPath()
    for(let k=0;k<=96;k++){
     let u=tau*k/96+.7*Math.sin(j*.45)
     let v=Math.sin(u),x=(6+j*4.9)*Math.cos(u)*(1+.14*v),y=(10+j*6.39)*v
     let gap=(k===0||k===25+j||k===67+j&&j>8)
     c[gap?'moveTo':'lineTo'](x+Math.sin(y*.042)*9,y+5*Math.sin(x*.05))
    }
    c.stroke()
   }
   c.restore()
  }
  function docket(c){
   c.strokeStyle='#82533899'
   const lines={
    1:['一 更　　　照常交接','二 更　　　海面无风','三 更　　　未见回船','四 更　　　水漫七层','值班号　　　〇一三','全 员 撤 离','签 收'],
    11:['致 观 测 局','自明夜起，请另派人','接替我守第七层。','柜底的那件旧外套','留给孩子。','谢谢诸位。'],
    16:['末 班 艇','上 岸　　七 人','失 踪　　零 人','岸 边　　〇 一 三'],
    18:['一 号码头　　客艇','二 号码头　　救生艇','三 号码头　　无人','四 号码头　　回潮','签 收']
   }[i]
   for(let [j,t] of lines.entries()){
    let y=149+j*(i===16?76:46)
    c.beginPath();c.moveTo(54,y+21);c.lineTo(546,y+21);c.stroke()
    c.fillStyle='#30251e';ink(c,t,300,y,i===16?58:30)
   }
  }
  if(i===9){
   box(a,black,0,0,0,2.61,1.55,.13)
   box(a,brass,0,0,.074,2.54,1.48,.08)
   box(a,dark,0,0,.121,2.46,1.41,.04)
   print(a,0,0,.149,2.31,1.31,(c,w,h)=>{
    c.scale(w/700,h/400)
    for(let j=0;j<2;j++){
     c.save();c.translate(190+j*313,170)
     c.strokeStyle=j?'#a0ffe6':'#ffe1a4';c.lineWidth=12;c.lineJoin='round'
     c.strokeRect(-89,-89,178,178);c.strokeRect(-36,-36,72,72)
     // The nib skips on the same stroke of both signatures.
     c.fillStyle='#102c26';c.fillRect(11,-98,26,20)
     c.strokeStyle='#ff6239';c.lineWidth=5;c.beginPath();c.arc(23,-89,38,0,tau);c.stroke()
     c.fillStyle='#f3e4c7';c.textAlign='center';c.font='38px Georgia';c.fillText(j?'013   /   00':'013   /   −3',0,171);c.restore()
    }
   })
   for(let j of [-1,1])for(let k of [-1,1])screw(a,j*1.176,k*.618,.145,.052)
  }else if(i===10){
   gear(a,.936,21,-.08,bronze,.149)
   ring(a,red,0,0,.1,.748,.1)
   around(a,6,.41,.084,b=>box(b,brass,0,0,0,.127,.652,.109))
   disc(a,black,0,0,.13,.248,.26,6);screw(a,0,0,.267,.128)
   let pts=[[-1.09,-.66,.16],[-.73,-.58,.19],[-.43,-.3,.25],[-.348,.065,.21],[-.18,.238,.255],[.18,.279,.33],[.33,.055,.3],[.19,-.242,.268],[-.18,-.328,.26],[-.24,-.086,.344],[.04,.227,.369],[.585,.342,.281],[.699,.773,.217],[1.13,.918,.14]]
   cord(red,pts,.047);cord(M.wood,pts.map(([x,y,z])=>[x,y+.023,z+.032]),.013)
   for(let j=0;j<5;j++)cord(red,[pts.at(-2),pts.at(-1),[1.31,.838+r()*.22,.097+r()*.115]],.009)
  }else if(i===2){
   box(a,walnut,0,0,0,2.56,1.61,.152)
   for(let j=0;j<8;j++){
    box(a,j===7?red:gold,(j-3.5)*.244,.214,.077,.036,.639,.016,0).rotation.z=-.12+r()*.3
   }
   print(a,0,-.415,.083,1.98,.425,(c,w,h)=>{c.fillStyle='#ffe7aa';c.textAlign='center';c.font=.85*h+'px kai,serif';c.fillText('还 有 一 个',w*.5,h*.83)})
   for(let k of [-1,1]){box(a,bronze,k*1.149,0,.08,.123,1.63,.052);screw(a,k*1.149,.665,.114)}
  }else if(i===12){
   box(a,brass,0,0,0,2.33,2.016,.094)
   print(a,0,0,.052,2.26,1.945,(c,w,h)=>{
    c.scale(w/600,h/540)
    let g=c.createRadialGradient(300,240,17,300,230,354)
    g.addColorStop(0,'#ffe3a4');g.addColorStop(.7,'#698477');g.addColorStop(1,'#142325')
    c.fillStyle=g;c.fillRect(0,0,600,540)
    for(let j of [0,1]){
     c.save();c.translate(182+232*j,251-20*j);c.scale(j?-1:1,1)
     c.fillStyle='#18272a'
     c.fill(new Path2D('M-160 292 L-134 110 Q-107 78 -44 57 L-39 37 Q-87 -3 -63 -106 L-104 -114 L-68 -171 L22 -182 L88 -139 L118 -114 L55 -106 L55 -65 L76 -30 L60 -25 L49 14 L15 14 L13 46 L74 81 L133 284Z'))
     c.strokeStyle='#d99758';c.lineWidth=6;c.beginPath();c.moveTo(-44,57);c.lineTo(52,113);c.lineTo(41,292);c.stroke()
     c.fillStyle='#9b432a';c.fillRect(-140,153,60,28)
     c.fillStyle='#e8b071';c.fillRect(28,-76,26,3);c.restore()
    }
    for(let j=0;j<18000;j++){c.fillStyle=j%2?'#fffbd021':'#00000018';c.fillRect(r()*600,r()*540,2,2)}
   })
  }else if(i===4||i===17){
   if(i===17){disc(a,black,0,0,-.23,.811,.17);disc(a,bronze,0,0,.02,.363,.38);disc(a,brass,0,0,.273,.492,.175)}
   let pts=Array.from({length:82},(_,j)=>{
    let u=j/81*tau*1.8
    return [1.04*Math.cos(u),.81*Math.sin(u*2),.16+.15*Math.sin(u)]
   })
   for(let k=0;k<3;k++)cord(k===0?wood:M.elm,pts.map(([x,y,z],j)=>[x+.065*Math.sin(j+k*2.09),y+.065*Math.cos(j+k*2.09),z+.051*Math.cos(j+k*2.09)]),.052)
  }else if(i===6||i===15||i===19){
   disc(a,bronze,0,0,0,1.063,.196);disc(a,dark,0,0,.1,.987,.044)
   ticks(a,.916,.139,60,1.48);ring(a,gold,0,0,.152,.987,.025)
   text(a,0,-.475,.18,i===19?'II':'− III',.235)
   turn=group(a);turn.userData.live=true
   for(let j of [-1,1]){
    let g=group(turn);g.rotation.z=j*(i===15?.12:.784)
    leaf(g,j===1?jade:gold,0,.351,.227+j*.035,.122,.84)
   }
   sphere(a,i===19?steel:lamp,0,0,.286,.124)
  }else{
   let horizontal=[3,8,13,14,16].includes(i)
   paper(horizontal?2.61:1.904,horizontal?1.36:2.327,c=>{
    if([3,8,14].includes(i)){
     for(let j=0;j<32;j++)for(let k of [56,545]){c.beginPath();c.arc(48+j*16,k,5,0,tau);c.fill()}
     for(let j=0;j<33;j++)for(let k=0;k<4;k++)if(r()<.46){c.beginPath();c.arc(44+j*16,359+k*39,8,0,tau);c.fill()}
     ink(c,i===3?'拨 回 北  听 钟':i===8?'艇 已 靠 岸':'早 一 分 钟',300,206,91)
    }else if(i===13){
     ink(c,'VII    →    I',251,171,109);ink(c,'013      /      1',244,388,86)
     finger(c,469,389,.3)
    }else if(i===5){
     ink(c,'VII     /     VII',300,112,52);finger(c,173,295,-.12);finger(c,414,295,-.12)
     ink(c,'−3            0',300,483,59)
    }else{
     ink(c,({1:'交 班 簿',11:'辞   呈',16:'第 七 层',18:'靠 岸 录'})[i],300,78,58)
     docket(c)
     if(i===1){
      for(let j=0;j<247;j++){
       let x=266+r()*209,y=425+Math.sin(x*.035)*19
       c.fillStyle='#19353213';c.beginPath();c.arc(x,y+r()*32,1+r()**2*43,0,tau);c.fill()
      }
      c.fillStyle='#30251edb';ink(c,'水 位　　七',270,529,28)
     }else if(i===18)finger(c,226,413,.47)
     if(i===11||i===18)ink(c,'林灯',349,492,66)
    }
   })
   if(i===11||i===13||i===16)stamp(i===16?.735:.607,i===11?-.779:.12,.063)
  }
  bake(a)
 }
 sync((d,t,l,u)=>{
  if(u<.42)return
  if(!a)make()
  let f=Math.min(1,(u-.42)*1.63),ease=1-(1-f)**3
  a.scale.setScalar(.34+.88*ease)
  a.position.z=(i===11?2.52:1.32)+.371*ease
  a.rotation.set(i===1||i===5?-.22:.148,.145*Math.sin(t*.99),.52*(1-ease)-.078)
  if(turn)turn.rotation.z=Math.PI*2*(1-f)
 })
}
