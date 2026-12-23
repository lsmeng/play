import * as T from './three.module.js'
import {rng} from './sim.mjs'
export function paint(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t
}
export function grain(kind){
 return paint(1024,1024,(c,w,h)=>{
 let rand=rng(75),img=c.createImageData(w,h)
 let rows=Array.from({length:1100},()=>rand()),f=y=>rows[Math.floor(y)%1024]
 for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++){
 let u=x/w*6.283,v=y/h*6.283,r=Math.hypot(x-630,(y-400)*4)
 let a=y+9*Math.sin(u+8*Math.sin(v))+4*Math.cos(3*u-5*v)+22*Math.exp(-r*r/23000)
 let g=kind===1?178+35*Math.sin(1.8*a+1.2*Math.sin(a*.63))+23*Math.cos(a*.23)+40*f(a+1024)-35*f(a*.6+500)+20*Math.cos(v*3+Math.sin(u)):kind===2?195+38*f(y)+9*Math.sin(u*23+v):218+6*Math.sin(v*100+u)+8*Math.sin(u*110)
 g+=rand()*38-20
 img.data[i++]=g;img.data[i++]=g;img.data[i++]=g;img.data[i++]=255
 }
 c.putImageData(img,0,0)
 for(let j=0;j<2600;j++){let x=rand()*w,y=rand()*h;c.strokeStyle=j%2?'#1a080219':'#fff6e220';c.lineWidth=rand()*1.6;c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*38,y+rand()*(kind===1?2:17));c.stroke()}
 })
}
export function sky(){
 let t=paint(1024,512,(c,w,h)=>{
 let g=c.createLinearGradient(0,0,0,h)
 ;['#886954','#332030','#b08462','#362220','#986844'].forEach((s,i)=>g.addColorStop(i/4,s));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let i=0;i<4;i++)for(let j=0;j<4;j++)for(let k=0;k<3;k++){c.fillStyle=['#fff7cb','#ffdd99','#d8faff','#ffffff'][i];c.fillRect(35+i*268+j*32,65+k*60,28,55)}
 });t.mapping=T.EquirectangularReflectionMapping;return t
}
function ring(c,r,width=1){c.lineWidth=width;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.stroke()}
export function dial(label,clock=false){
 return paint(512,512,c=>{
 c.fillStyle=clock?'#fce7b7':'#6a1424';c.fillRect(0,0,512,512);c.translate(256,256);c.fillStyle=c.strokeStyle=clock?'#361619':'#ffebbb'
 ring(c,241,5);ring(c,212,2);ring(c,134,2)
 for(let i=0;i<60;i++){c.rotate(Math.PI/30);c.fillRect(-2,-236,i%5===0?6:3,i%5===0?23:12)}
 c.textAlign='center';c.textBaseline='middle'
 if(clock){
 c.font='bold 53px Baskerville,serif'
 for(let i=1;i<=12;i++){c.rotate(Math.PI/6);c.fillText('I II III IV V VI VII VIII IX X XI XII'.split(' ')[i-1],0,-170)}
 c.rotate(-1);c.fillRect(-10,-135,20,160);c.rotate(2.4);c.fillRect(-6,-201,12,236)
 }else{c.font='bold 254px Baskerville,serif';c.fillText(label,0,15)}
 })
}
export function cloth(ch){
 return paint(3072,1792,(c,w,h)=>{
 let r=rng(19+ch),color=['#14675f','#8b492e','#195470','#457144','#283a66','#934139','#336a68','#60483d','#62344f','#74522b','#286578','#254461'][ch]
 c.fillStyle=color;c.fillRect(0,0,w,h)
 let img=c.getImageData(0,0,w,h)
 for(let i=0;i<img.data.length;i+=4){let x=i/4%w,y=Math.floor(i/(4*w)),n=r()*22-11+(x%3===0?3:0)+(y%4===0?-6:0)+3*Math.cos(y/17+Math.sin(x*.01)+2*Math.cos(y*.07))
 for(let j=i;j<i+3;j++)img.data[j]+=n}
 c.putImageData(img,0,0)
 let grad=c.createRadialGradient(w/2,h/2,100,w/2,h/2,1720);grad.addColorStop(0,'#ffd78912');grad.addColorStop(1,'#0307139e');c.fillStyle=grad;c.fillRect(0,0,w,h)
 c.translate(w/2,h/2);c.strokeStyle=c.fillStyle='#fcd58c'
 c.globalAlpha=.63
 for(let s of [22,37,45,64]){c.lineWidth=s===37?6:2;c.strokeRect(-w/2+s,-h/2+s,w-2*s,h-2*s)}
 for(let i=-8;i<=8;i++)for(let j=-4;j<=4;j++){c.fillRect(174*i-7,174*j-1,14,2);c.fillRect(174*i-1,174*j-7,2,14)}
 c.globalAlpha=.34
 for(let i of ch===0?[0,-1060,1060]:[]){
 c.save();c.translate(i,0);if(i)c.scale(.51,.51)
 for(let a of [83,94,140,359,368,540,551,613,658,663])ring(c,a,a===551?4:2)
 for(let j=0;j<120;j++){
 c.rotate(Math.PI/60);c.fillRect(-1,-609,j%5?2:6,j%5?21:47)
 if(j%5===0){
 c.beginPath();c.moveTo(0,-90);c.lineTo(-23,-265);c.lineTo(0,-(j%15?356:480));c.lineTo(23,-265);c.closePath();c.stroke()
 c.beginPath();c.arc(0,-510,9,0,7);c.fill()
 }
 if(j%10===0){c.beginPath();c.ellipse(0,-298,88,227,0,0,7);c.stroke()}
 }
 c.restore()
 }
 if(ch!==0){
 c.save()
 c.beginPath();c.rect(-1450,-807,2900,1614);c.clip();c.lineWidth=4
 const curve=(fn,y,w=2)=>{c.lineWidth=w;c.beginPath();for(let x=-1480;x<1480;x+=9)c.lineTo(x,y+fn(x));c.stroke()}
 if(ch===1||ch===6){
 for(let j=0;j<7;j++){
 let profile=x=>-Math.abs(Math.sin(x/300+j*2.4))*360+Math.cos(x/82+j*2)*49+Math.cos(x/38)*12+Math.sin(.4*x)*8
 c.globalAlpha=.28
 curve(profile,-320+j*254,6)
 for(let i=0;i<14;i++){c.globalAlpha=.15-i*.009;curve(profile,-301+j*254+i*13)}
 }
 if(ch===6)for(let k=-1;k<=1;k++){for(let i=0;i<3;i++)curve(x=>Math.cos(x/470)*325,k*645+i*18,5)}
 }else if(ch===2||ch===10){
 c.globalAlpha=ch===2?.22:.16
 for(let j=-5;j<=6;j++)for(let k=-5;k<=5;k++){
 let x=k*319+j%2*161,y=j*179
 for(let a=0;a<7;a++){
 c.beginPath();c.arc(x,y,30+a*20,Math.PI,2*Math.PI);c.stroke()
 }}
 if(ch===10){for(let x of [-830,830]){c.save();c.translate(x,0);for(let i=0;i<12;i++){c.rotate(Math.PI/6);c.fillRect(-4,0,8,490);for(let j=0;j<4;j++){c.beginPath();c.moveTo(-85,175+j*56);c.lineTo(0,100+j*56);c.lineTo(85,175+j*56);c.stroke()}}c.restore()}}
 }else if(ch===3){
 for(let i=0;i<80;i++){let x=r()*2800-1400,y=r()*1510-755;c.save();c.translate(x,y);c.rotate(r()*6.28);c.globalAlpha=.24
 for(let k=0;k<3;k++){c.rotate(.69);c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-80,-80,0,-198);c.quadraticCurveTo(80,-80,0,0);c.stroke();c.fillRect(-1,-180,3,190)}
 c.restore()}
 }else if(ch===4||ch===11){
 for(let i=0;i<540;i++){let x=r()*2840-1420,y=r()*1600-800;c.globalAlpha=.12+r()*.48;c.beginPath();c.arc(x,y,1+r()*6,0,7);c.fill()}
 for(let i=0;i<10;i++){c.beginPath();c.ellipse(0,0,391+123*i,157+80*i,ch===4?.34:i*.392,0,7);c.stroke();c.save();c.translate((391+123*i)*Math.cos(i*.67),(157+80*i)*Math.sin(i*.67));ring(c,i*7+14,4);ring(c,i*7+21,2);c.restore()}
 }else if(ch===5){
 for(let i=-5;i<6;i++)for(let j=-3;j<4;j++){
 c.save();c.translate(i*305,j*305);c.globalAlpha=.29;ring(c,149,2)
 for(let q=0;q<8;q++){c.rotate(Math.PI*.25);c.beginPath();c.ellipse(0,-69,32,67,0,0,7);c.stroke()}
 c.restore()}
 }else if(ch===8){
 for(let j=-2;j<=2;j++)for(let i=0;i<5;i++)curve(x=>Math.sin(x/495+j)*153,j*390+i*31-70,3)
 for(let i=0;i<72;i++){let x=r()*2800-1400,y=r()*1480-740;c.beginPath();c.ellipse(x,y,21,14,-.4,0,7);c.fill();c.fillRect(x+17,y-108,4,109)}
 }else{
 for(let j=0;j<12;j++){c.save();c.translate(j%4*762-1140,Math.floor(j/4)*610-610);let n=ch===7?14:24
 for(let i of [38,65,120,212,253,282])ring(c,i,3)
 for(let i=0;i<n;i++){c.rotate(Math.PI*2/n);c.strokeRect(-16,255,32,38);c.fillRect(-3,120,6,92)}
 c.restore()}
 }
 c.restore()
 }
 c.globalAlpha=.7
 for(let sx of [-1,1])for(let sy of [-1,1]){
 c.save();c.scale(sx,sy);c.translate(-w/2+75,-h/2+75)
 for(let i=0;i<5;i++){c.beginPath();c.arc(0,0,85+i*14,0,1.57);c.stroke()}
 for(let i=0;i<2;i++){c.beginPath();c.moveTo(20,225);c.bezierCurveTo(15,340,170,212,122,186);c.bezierCurveTo(50,134,27,316,35,505);c.stroke();c.transform(0,1,1,0,0,0)}
 c.restore()
 }
 for(let i=0;i<4600;i++){c.globalAlpha=r()*.3;c.fillRect(r()*w-w/2,r()*h-h/2,r()*4,2)}
 })
}
