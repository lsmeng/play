export function rng(n){return ()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296)}
export function paint(w,h=w){
 let c=document.createElement('canvas');c.width=w;c.height=h
 return c.getContext('2d')
}
function grain(g,r,amt){
 let {width:w,height:h}=g.canvas,d=g.getImageData(0,0,w,h)
 for(let i=0;i<d.data.length;i+=4){let n=(r()-.5)*amt
 for(let j=0;j<3;j++)d.data[i+j]+=n}
 g.putImageData(d,0,0)
}
export function grainMap(){
 let g=paint(512),r=rng(61)
 g.fillStyle='#dbd8cd';g.fillRect(0,0,512,512)
 for(let i=0;i<3800;i++){
  g.strokeStyle=r()<.5?'#59341713':'#fff6ca1f'
  let x=r()*580-100,y=r()*512
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+63,y+2*r(),x+r()*110,y);g.stroke()
 }
 grain(g,r,38);return g.canvas
}
export function forest(i){
 const g=paint(1920,1080),r=rng(532+i*47),night=[2,6,8,9].includes(i),warm=[3,4,6,8].includes(i)
 let sky=g.createLinearGradient(0,0,0,1080)
 sky.addColorStop(0,night?'#101e30':warm?'#60302b':'#16414a');sky.addColorStop(.46,night?'#70696c':warm?'#ecab72':'#a4c4b5');sky.addColorStop(1,'#193a3b')
 g.fillStyle=sky;g.fillRect(0,0,1920,1080)
 const sun=i%2?501:1419
 g.fillStyle=night?'#fff1bf':'#ffb45f';g.shadowBlur=76;g.shadowColor='#ffb052';g.beginPath();g.ellipse(sun,232,innerWidth/innerHeight<1.26?176:102,innerWidth/innerHeight<1.26?176*(innerWidth/innerHeight)*1080/1920:102,0,0,7);g.fill();g.shadowBlur=0
 function pine(x,y,size,d){
  g.save();g.translate(x,y);g.scale(size*d,size);g.fillStyle=g.strokeStyle='#0a1b1c'
  g.beginPath();g.moveTo(0,0);g.bezierCurveTo(23,-80,-12,-60,92,-124);g.lineWidth=9;g.stroke()
  for(let j=0;j<9;j++){
   let X=19+j*8,Y=-67-j*7,D=j%2?1:-1,end=X+D*(90-j*5)
   g.lineWidth=3;g.beginPath();g.moveTo(X,Y);g.lineTo(end,Y-24);g.stroke()
   for(let k=0;k<180;k++){let dx=(r()+r()-1)*49;g.beginPath();g.ellipse(end+dx,Y-21-r()*16+dx*dx*.008,2+r()*7,1+r()*3,r()-.5,0,7);g.fill()}
  }
  g.restore()
 }
 for(let j=0;j<7;j++){
  let base=400+j*108,shade=warm?'78,41,36':'16,54,58',h=g.createLinearGradient(0,base-230,0,base+85)
  h.addColorStop(0,'rgba('+shade+','+(.45+j*.08)+')');h.addColorStop(1,j>3?'#0a1d20':'rgba('+shade+',0)')
  g.fillStyle=h;g.beginPath();g.moveTo(0,1080)
  let noise=0,k=r()*9
  for(let x=0;x<=1920;x++){
   noise=noise*.97+r()*8-4
   let y=base-(128+40*j)*Math.pow(Math.abs(Math.sin(x*.006+k)),5)-54*Math.sin(x*.025+j)-28*Math.sin(x*.047+k)+noise
   g.lineTo(x,y)
  }
  g.lineTo(1920,1080);g.fill()
  for(let k=0;k<22;k++){
   let x=r()*1920,y=base-90+r()*130
   g.fillStyle='#fff5d60b';g.beginPath();g.ellipse(x,y,r()*430,1+r()*8,-.05,0,7);g.fill()
  }
 }
 for(let d of [-1,1]){pine(960+905*d,948,2.1,-d);pine(960+740*d,1063,1.4,-d)}
 g.strokeStyle='#222727';g.lineWidth=2
 for(let k=0;k<16;k++){
  let x=sun+r()*390-227,y=270+(x-sun)*.32+r()*45
  g.beginPath();g.moveTo(x-8,y-6);g.lineTo(x,y);g.lineTo(x+10,y-3);g.stroke()
 }
 grain(g,r,20);return g.canvas
}
export function disk(i,col){
 let g=paint(1280,2048),r=rng(357+i);g.scale(2,2);g.translate(320,0)
 let a=g.createRadialGradient(0,470,30,0,450,540)
 a.addColorStop(0,col+'65');a.addColorStop(1,'#03091779')
 g.fillStyle=['#081619','#082139','#2d1626','#4f170a','#29342e','#102946','#300e0b','#0c2353','#351618','#17142c'][i];g.fillRect(-320,0,640,1024);g.fillStyle=a;g.fillRect(-320,0,640,1024)
 const gold='#f7c074'
 function line(x,y,X,Y){g.beginPath();g.moveTo(x,y);g.lineTo(X,Y);g.stroke()}
 function ring(x,y,r,w=1,c=gold+'88',a=0,b=7){
  g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.arc(x,y,r,a,b);g.stroke()
 }
 // engraving of water over overlapping ridges
 if([0,4,6].includes(i))for(let j=0;j<10;j++){
  let y=100+60*j,p=r()*5,n=0
  g.fillStyle='#03091332';g.beginPath()
  for(let x=-320;x<321;x+=2){
   n=.92*n+r()*7-3.5
   g.lineTo(x,y+n+33*Math.sin(.04*x+p)+68*Math.sin(x*.013+p))
  }
  g.strokeStyle=col+'55';g.lineWidth=.9;g.stroke();g.lineTo(320,1024);g.lineTo(-320,1024);g.fill()
 }
 if([0,1,5].includes(i))for(let j=0;j<15;j++)for(let k=-6;k<=6;k++){
  let x=k*66+j%2*33,y=538+j*28
  g.beginPath();g.arc(x,y,33,Math.PI,6.29);g.fillStyle='#041b23a0';g.fill()
  for(let h=33;h>0;h-=5)ring(x,y,h,.7,j%3?col+'50':gold+'55',Math.PI,Math.PI*2)
 }
 for(let j=0;j<300;j++){let x=r()*600-300,y=r()*880
  g.fillStyle=gold+'7a';g.fillRect(x,y,r()*2,1)}
 function compass(y,r,N){
  g.save();g.translate(0,y)
  for(let n of [r,r*.98,r*.88,r*.85,r*.62,r*.59])ring(0,0,n,n===r?2:1)
  for(let j=0;j<N;j++){
   g.rotate(Math.PI*2/N);g.strokeStyle=gold+'96';g.lineWidth=.85
   line(0,r*.98,0,r*(j%5?.94:.88))
   if(j%5===0){g.beginPath();g.moveTo(0,r*.85);g.quadraticCurveTo(r*.12,r*.65,0,r*.61);g.quadraticCurveTo(-r*.12,r*.65,0,r*.85);g.stroke()}
  }
  g.restore()
 }
 if(!i)compass(414,251,160)
 if(i===1)compass(362,258,80)
 if(i===2||i===8){
  for(let j=0;j<19;j++){
   let y=25+j*49
   g.fillStyle=j%2?'#29060622':'#070c0d39';g.fillRect(-320,y,640,49)
   g.lineWidth=2;g.strokeStyle='#160c0fad';line(-320,y,320,y)
   g.lineWidth=.8;g.strokeStyle=gold+'55';line(-320,y+1,320,y+1)
   for(let k=0;k<140;k++){
    g.strokeStyle=r()<.5?'#ffdb9133':'#09060a40'
    let x=r()*620-310,v=y+49*r();line(x,v,x+25+r()*92,v+.9)
   }
  }
 }
 if(i===7){
  for(let k=0;k<52;k++){
   g.save();g.translate(r()*650-325,r()*962);g.rotate(r()*6.28)
   g.beginPath();g.moveTo(0,0);g.lineTo(87,-201);g.lineTo(112,-24);g.closePath()
   g.strokeStyle='#a5ebfc40';g.stroke();g.fillStyle='#6cdbff13';g.fill();g.restore()
  }
 }
 if(i===9){
  g.fillStyle='#cf581331';g.fillRect(-320,0,640,500)
  g.fillStyle='#2357aa54';g.fillRect(-320,500,640,524)
  compass(500,243,60)
 }
 // Table-specific inlay
 g.save();g.translate(0,[397,362,309,348,331,398,357,373,306,500][i])
 let ink=col+'ad'
 g.strokeStyle=ink
 if(i===1||i===7){
  for(let j=0;j<28;j++){
   g.lineWidth=j%6?1:2;g.strokeStyle=j%7?ink:gold+'bd'
   g.beginPath()
   for(let k=0;k<87;k++){
    let a=j*.225+k*.017,R=20+k*3
    if(i===7)R+=19*Math.cos(6*a)
    g.lineTo(R*Math.cos(a),R*Math.sin(a))
   }
   g.stroke()
  }
 }else if(i===8){
  for(let d of [-1,1])for(let k=0;k<6;k++){
   g.save();g.scale(d,1);g.strokeStyle=k%2?gold+'ae':ink;g.lineWidth=2
   for(let j=0;j<2;j++){
    g.beginPath();g.moveTo(0,-220+45*j);g.lineTo(77+12*k,-130+j*14);g.lineTo(81+k*13,-20);g.lineTo(218,-170+k*36);g.lineTo(187,95+k*17);g.lineTo(64,142+k*14);g.lineTo(0,74+j*70);g.stroke()
   }
   g.restore()
  }
 }else if(i===3||i===6){
  for(let j=0;j<30;j++){
   g.rotate(Math.PI/15);g.strokeStyle=j%2?ink:gold+'aa'
   g.beginPath();g.moveTo(0,86);g.bezierCurveTo(71,160,-30,187,-13,253);g.quadraticCurveTo(-8,202,0,166);g.closePath();g.fillStyle=col+'27';g.fill();g.stroke()
  }
  for(let j=0;j<7;j++)ring(0,0,42+6*j,2,ink)
 }else if(i===9){
  ring(0,90,90,4,ink,1.57,4.71);ring(0,-90,90,4,gold+'be',-1.57,1.57)
  for(let d of [-1,1])for(let k=0;k<13;k++)ring(0,90*d,k*2,1,d===1?ink:gold+'dd')
 }
 g.restore()

 if(i===0){compass(705,96,80)
  g.font='92px Brush,serif';g.textAlign='center';g.fillStyle=gold+'c7';g.fillText('狐',0,735)
 }
 if(i===2){
  for(let x of [-155,0,155])compassAt(x,x?421:212,102)
  for(let j=0;j<5;j++){
   g.strokeStyle=gold+'80';g.lineWidth=1
   g.beginPath();g.moveTo(-275,520+10*j);g.bezierCurveTo(-95,550+10*j,-80,800+10*j,275,570+10*j);g.stroke()
  }
 }
 function compassAt(x,y,r){g.save();g.translate(x,y);compass(0,r,50);g.restore()}
 if(i===4){
  for(let j=0;j<12;j++){
   g.strokeStyle=gold+'80';g.lineWidth=1
   for(let d of [-1,1]){
    let x=(16+j*9)*d;line(x,94,x,340);line(x,340,x+d*97,491)
    line(x+d*97,491,x,710)
   }
  }
 }
 if(i===5){
  for(let j=1;j<13;j++)ring(0,408,j*8,1.4,j%2?gold+'80':'#59a7ba')
  for(let j=0;j<25;j++){
   g.strokeStyle='#80ecff45';g.lineWidth=1;g.beginPath()
   g.moveTo(-213,615+j*6);g.bezierCurveTo(-42,635+j*7,45,825+j*3,227,637+j*5);g.stroke()
  }
 }
 if(i===6||i===3){
  for(let j=-9;j<=9;j++){
   g.strokeStyle=gold+'68';g.lineWidth=j%2?1:2
   let a=j*.16;line(227*Math.sin(a),350+227*Math.cos(a),638*Math.sin(a),350+505*Math.cos(a))
  }
 }
 if(i===8)compass(620,121,32)
 grain(g,r,20);return g.canvas
}

// Seamless vertical water ribbons with capillary ripples. Scroll in UV space.
export function stream(){
 let g=paint(256,512),r=rng(801),a=g.createLinearGradient(0,0,256,0)
 for(let [p,c] of [[0,'#163e53'],[.08,'#42acbc'],[.29,'#136485'],[.6,'#1895a7'],[.9,'#17678e'],[1,'#87e2e4']])a.addColorStop(p,c)
 g.fillStyle=a;g.fillRect(0,0,256,512)
 for(let n=0;n<410;n++){
  let x=r()*256,y=r()*512,h=6+r()**3*191
  g.strokeStyle=n%4?'#ceffff3b':'#04304935'
  g.lineWidth=.6+3*r()
  for(let v of [y,y-512]){
   g.beginPath();g.moveTo(x,v)
   g.bezierCurveTo(x+12,v+h*.27,x-8,v+h*.44,x-4,v+h)
   g.stroke()
  }
 }
 grain(g,r,16)
 return g.canvas
}
