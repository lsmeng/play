import {T,canvas,V,max,min,sin,cos,PI} from './geo.mjs'
// 青龙坠:一条皮影青龙从身后腾起,越过头顶压在对手身上。龙画在一张长图上,贴着弯的带子走。
const W=2048,H=320,M=176
function art(c){
 c.lineJoin=c.lineCap='round'
 const half=x=>x<150?7+x*.14:x<1500?28+34*Math.sin((x-150)/1350*Math.PI*.62)**.8:62-(x-1500)*.05
 // 脊鳍
 for(let x=150;x<1640;x+=38){const h=half(x),k=26+22*Math.sin(x/1640*PI);c.fillStyle='#d9502a';c.beginPath();c.moveTo(x+34,M-h+6);c.quadraticCurveTo(x+4,M-h-k*.5,x-20,M-h-k);c.quadraticCurveTo(x-10,M-h-6,x-8,M-h+6);c.fill()}
 // 尾
 c.fillStyle='#e8a63c';for(const [a,b] of [[-62,20],[-20,0],[26,4],[66,26]]){c.beginPath();c.moveTo(170,M-10);c.quadraticCurveTo(90,M+a*.6,4+b,M+a);c.quadraticCurveTo(100,M+a*.1+14,170,M+12);c.fill()}
 // 四只爪
 for(const [x,d] of [[560,1],[700,1],[1230,1],[1370,1]]){const y=M+half(x)-12;c.strokeStyle='#0f5a48';c.lineWidth=30;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x-34,y+46,x+22,y+62);c.stroke();c.strokeStyle='#f4d68a';c.lineWidth=8;for(let i=-1;i<3;i++){c.beginPath();c.moveTo(x+22,y+62);c.quadraticCurveTo(x+52,y+44+i*17,x+66+i*3,y+62+i*20);c.stroke()}}
 // 身
 const body=()=>{c.beginPath();c.moveTo(110,M);for(let x=150;x<=1660;x+=20)c.lineTo(x,M-half(x));for(let x=1660;x>=150;x-=20)c.lineTo(x,M+half(x));c.closePath()}
 body();let g=c.createLinearGradient(0,M-64,0,M+64);g.addColorStop(0,'#0c4a3f');g.addColorStop(.35,'#1f9a78');g.addColorStop(.68,'#7fe0b4');g.addColorStop(.7,'#f7e2a0');g.addColorStop(1,'#e0963a');c.fillStyle=g;c.fill()
 c.save();body();c.clip();c.lineWidth=3.4;c.strokeStyle='#073a33'
 for(let r=0;r<5;r++)for(let x=130+(r%2)*15;x<1680;x+=30){const y=M-58+r*22;c.beginPath();c.arc(x,y,17,-1.25,1.25);c.stroke()}
 c.strokeStyle='#a85a1c';for(let x=140;x<1680;x+=22){c.beginPath();c.moveTo(x,M+24);c.quadraticCurveTo(x+9,M+44,x-3,M+70);c.stroke()}c.restore()
 // 鬃
 for(let i=0;i<13;i++){const a=-1.25+i*.21,x=1690+Math.cos(a+PI)*20,y=M-6+Math.sin(a)*58;c.fillStyle=i%2?'#d9502a':'#f0b04a';c.beginPath();c.moveTo(x+44,y-10);c.quadraticCurveTo(x-60,y+Math.sin(a)*40-10,x-138+Math.abs(a)*44,y+Math.sin(a)*66);c.quadraticCurveTo(x-40,y+Math.sin(a)*20+14,x+44,y+12);c.fill()}
 // 角
 c.strokeStyle='#f7e2a0';c.lineWidth=15;for(const k of [0,1]){c.beginPath();c.moveTo(1742-k*26,M-54);c.quadraticCurveTo(1690-k*30,M-118,1600-k*26,M-132+k*12);c.stroke();c.lineWidth=9;c.beginPath();c.moveTo(1690-k*28,M-100);c.quadraticCurveTo(1668-k*28,M-136,1634-k*22,M-160+k*14);c.stroke();c.lineWidth=13}
 // 头:上颌、下颌
 c.fillStyle='#8f1c12';c.beginPath();c.moveTo(1760,M+2);c.lineTo(1960,M-14);c.lineTo(1900,M+58);c.lineTo(1760,M+46);c.fill()
 g=c.createLinearGradient(0,M-80,0,M+60);g.addColorStop(0,'#0f5a48');g.addColorStop(.6,'#35b78c');g.addColorStop(1,'#a5ebc4');c.fillStyle=g;c.strokeStyle='#073a33';c.lineWidth=5
 c.beginPath();c.moveTo(1650,M-58);c.quadraticCurveTo(1730,M-92,1800,M-66);c.quadraticCurveTo(1860,M-36,1924,M-50);c.quadraticCurveTo(1984,M-70,2010,M-34);c.quadraticCurveTo(2020,M+2,1968,M+4);c.quadraticCurveTo(1880,M-6,1808,M+16);c.quadraticCurveTo(1772,M+40,1700,M+50);c.lineTo(1650,M+54);c.closePath();c.fill();c.stroke()
 c.beginPath();c.moveTo(1700,M+34);c.quadraticCurveTo(1790,M+34,1850,M+62);c.quadraticCurveTo(1910,M+80,1934,M+64);c.quadraticCurveTo(1916,M+106,1840,M+98);c.quadraticCurveTo(1740,M+92,1690,M+60);c.closePath();c.fill();c.stroke()
 c.fillStyle='#fff6dc';for(let i=0;i<7;i++){const x=1828+i*22,y=M+8-i*1.4;c.beginPath();c.moveTo(x,y);c.lineTo(x+16,y-2);c.lineTo(x+9,y+22+(i>4?12:0));c.fill()}for(let i=0;i<4;i++){const x=1838+i*22,y=M+58+i*5;c.beginPath();c.moveTo(x,y);c.lineTo(x+15,y+3);c.lineTo(x+9,y-18);c.fill()}
 c.fillStyle='#f0b04a';c.beginPath();c.moveTo(1716,M-52);c.quadraticCurveTo(1780,M-90,1836,M-44);c.quadraticCurveTo(1786,M-58,1716,M-40);c.fill()
 c.fillStyle='#fff3b8';c.beginPath();c.ellipse(1786,M-32,20,14,.2,0,7);c.fill();c.fillStyle='#b01e10';c.beginPath();c.arc(1791,M-32,8,0,7);c.fill()
 c.fillStyle='#073a33';c.beginPath();c.ellipse(1978,M-36,9,6,-.3,0,7);c.fill()
 // 须
 c.strokeStyle='#f7e2a0';c.lineWidth=7;c.beginPath();c.moveTo(1984,M-14);c.bezierCurveTo(2040,M+40,1960,M+130,1880,M+134);c.stroke();c.beginPath();c.moveTo(1960,M-52);c.bezierCurveTo(2010,M-130,1920,M-150,1850,M-146);c.stroke()
 c.fillStyle='#d9502a';for(let i=0;i<5;i++){c.beginPath();c.moveTo(1730+i*28,M+84);c.lineTo(1756+i*28,M+90);c.lineTo(1712+i*24,M+136);c.fill()}
}
export function dragon(scene){
 const N=96,map=canvas(W,H,art);map.anisotropy=4
 const mk=(mat)=>{const o=new T.Mesh(new T.PlaneGeometry(1,1,N-1,1),mat);o.frustumCulled=false;o.visible=false;scene.add(o);return o}
 const body=mk(new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false,toneMapped:false}))
 const glow=mk(new T.MeshBasicMaterial({map:canvas(8,64,(c,w,h)=>{const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#0000');g.addColorStop(.5,'#8dffce');g.addColorStop(1,'#0000');c.fillStyle=g;c.fillRect(0,0,w,h)}),blending:T.AdditiveBlending,transparent:true,side:T.DoubleSide,depthWrite:false,fog:false,toneMapped:false}))
 body.renderOrder=4;glow.renderOrder=3
 const road=new T.CatmullRomCurve3([V(-7.5,.2,-2.4),V(-5,1.7,-2.2),V(-3.3,3,-1.7),V(-1.3,3.12,-1),V(.35,2.55,-.2),V(1.5,1.5,.5),V(2.25,.75,.9),V(3.6,.7,1.2),V(5.4,1.9,1),V(8,3.6,.4)])
 function run(dt,x,strong=1){
 const on=dt>-.45&&dt<.62;body.visible=glow.visible=on;if(!on)return
 // 龙头在命中那一刻正好咬到人,之后穿过去
 const head=dt<0?.655*(1-Math.pow(-dt/.45,1.5)):.655+.42*Math.pow(dt/.62,1.1),len=.56
 const fade=min(1,(dt+.45)/.1)*(1-max(0,(dt-.36)/.26))
 for(const [o,wide] of [[body,.5],[glow,.95]]){
 const p=o.geometry.attributes.position
 for(let j=0;j<N;j++){
 const f=j/(N-1),u=head-len*(1-f),k=min(1,max(0,u)),c=road.getPoint(k),d=road.getTangent(k),l=Math.hypot(d.x,d.y)||1
 const wave=.13*sin(f*13-dt*9)*(1-f*.72);c.x+=(k>.4?(k-.4)/.255*(x-2.1)*.9:0)
 const nx=-d.y/l,ny=d.x/l,w=wide*(u<0||u>1?0:1)*(o===glow?max(0,sin(PI*f))**.6:1)
 // 贴图下缘 v=0
 p.setXYZ(j,c.x+nx*(w+wave),c.y+ny*(w+wave),c.z);p.setXYZ(j+N,c.x+nx*(wave-w),c.y+ny*(wave-w),c.z)
 }
 p.needsUpdate=true;o.material.opacity=fade*(o===glow?.5*strong:1)
 }
 }
 return {run}
}
