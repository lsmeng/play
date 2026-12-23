// All models are assembled in local space from turned, folded and carved parts.
import * as T from './lib/three.core.js'
const {sin,cos,PI:P}=Math,Tau=P*2
let seed=1
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const tint=(c,f)=>new T.Color(c).multiplyScalar(f)
export function canvasMap(N,draw){
 let a=document.createElement('canvas');a.width=a.height=N
 draw(a.getContext('2d'),N)
 let tex=new T.CanvasTexture(a);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;return tex
}
export function ground(n){
 seed=81+n
 return canvasMap(2048,(c,N)=>{
 c.fillStyle='#0e181f';c.fillRect(0,0,N,N)
 let hue=[206,193,165,240,12,200,325,190,40,258][n]
 if(![1,5,7,8].includes(n))for(let j=-1;j<62;j++)for(let i=-1;i<50;i++){
 let w=68,h=34,x=i*w+(j%2)*w/2,y=j*h
 c.fillStyle='hsl('+hue+' 24% '+(28+rand()*9)+'%)'
 c.beginPath();c.roundRect(x+1,y+1,w-2,h-2,1+rand()*3);c.fill()
 c.fillStyle='#c3eef435';c.fillRect(x+3,y+1,w-6,1.5)
 c.fillStyle='#0007';c.fillRect(x+2,y+h-3,w-4,2)
 if(rand()<.18){c.strokeStyle='#10151f77';c.beginPath();c.moveTo(x+30,y);for(let a=1;a<5;a++)c.lineTo(x+rand()*30+16,y+a*8);c.stroke()}
 }
 if([1,5,7,8].includes(n)){
 c.fillStyle=['','#376071','','','','#7babb9','','#286675','#885947'][n];c.fillRect(0,0,N,N)
 for(let k=0;k<4800;k++){let x=rand()*N,y=rand()*N;c.beginPath();c.moveTo(x,y);c.strokeStyle=rand()>.55?'#a2dee520':'#11183329';c.lineWidth=rand()*3
 for(let j=1;j<=7;j++)c.lineTo(x+j*12,y+(n===5?rand()*14:4*sin(j*.94+k)));c.stroke()}
 }
 if(n===2||n===6||n===9){for(let k=0;k<260;k++){
 c.fillStyle=n===2?'#08170f29':'#1d07191a';c.save();c.translate(rand()*N,rand()*N);c.rotate(.72);c.fillRect(0,0,rand()*320,12);c.restore()}}
 for(let i=0;i<4300;i++){
 let x=rand()*N,y=rand()*N,r=rand()*80
 c.fillStyle=rand()<.6?'#06192710':'#afdddd0a';c.beginPath();c.ellipse(x,y,r,r*.3,rand()*.5,0,Tau);c.fill()
 }
 c.translate(N/2,N/2);c.scale(32,32)
 function ring(r,w,col){c.beginPath();c.arc(0,0,r,0,Tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
 for(let r of [3,3.3,5.9,6,6.4,12,18,24,24.2,25])ring(r,r==25?.18:.045,'#d4b78099')
 for(let i=0;i<48;i++){
 c.rotate(P/24);c.fillStyle='#c8aa7eaa';c.fillRect(0,5.96,.045,.35)
 c.fillRect(0,24.2,.07,.74);if(i%4===0){
 c.save();c.translate(0,4.5);c.rotate(P/4)
 c.strokeStyle='#ccad7f';c.lineWidth=.06;c.strokeRect(-.77,-.77,1.54,1.54);c.strokeRect(-.59,-.59,1.18,1.18);c.restore()
 }}
 c.font='1.16px serif';c.textAlign='center';c.fillStyle='#dab978ba';for(let g of '子丑寅卯辰巳午未申酉戌亥'){c.fillText(g,0,4.9);c.rotate(P/6)}
 // Block-print borders, plum petals and sumi fibres
 for(let k=0;k<24;k++){
 c.rotate(P/12);c.save();c.translate(0,17.98)
 c.strokeStyle='#ead49b80';c.lineWidth=.045
 for(let j=0;j<5;j++){
 c.rotate(Tau/5);c.beginPath();c.ellipse(0,1,.48,1,0,0,Tau);c.stroke()
 c.fillStyle=j%2?'#9e46212a':'#f5c99f23';c.fill()
 }
 c.restore()
 }
 for(let i=0;i<3900;i++){
 let x=rand()*60-30,y=rand()*60-30;c.save();c.translate(x,y);c.rotate(rand()*Tau)
 c.fillStyle=['#b55033aa','#e18339aa','#cab19388','#87312d99'][i%4];c.fillRect(0,0,rand()*.24,.07);c.restore()
 }
 let im=c.getImageData(0,0,N,N)
 for(let i=0;i<im.data.length;i+=4){let v=rand()*22-11;for(let k=0;k<3;k++)im.data[i+k]+=v}
 c.putImageData(im,0,0)
 })
}
export function grain(){
 return canvasMap(256,(c,N)=>{c.fillStyle='#eee6dd';c.fillRect(0,0,N,N);for(let i=0;i<26000;i++){c.fillStyle=rand()<.55?'#4f311420':'#ffffff99';c.fillRect(rand()*N,rand()*N,rand()*9,.7)}})
}
const primitives=new Map()
function prim(k,f){if(!primitives.has(k))primitives.set(k,f());return primitives.get(k)}
class Form{
 constructor(){this.v=[];this.n=[];this.c=[];this.u=[];this.i=[]}
 part(g,C,x,y,z,w,h,d,rx=0,ry=0,rz=0){
 let a=g.attributes,m=new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(w,h,d)),mat=new T.Matrix3().getNormalMatrix(m),p=new T.Vector3(),col=new T.Color(C),j=this.v.length/3
 for(let i=0;i<a.position.count;i++){
 p.fromBufferAttribute(a.position,i).applyMatrix4(m);this.v.push(p.x,p.y,p.z)
 this.u.push(p.x*.58+p.z*.25,p.y*.54+p.z*.39)
 p.fromBufferAttribute(a.normal,i).applyMatrix3(mat).normalize();this.n.push(p.x,p.y,p.z)
 let f=.93+.11*rand();this.c.push(col.r*f,col.g*f,col.b*f)
 }
 for(let i=0;i<(g.index?.count||a.position.count);i++)this.i.push(j+(g.index?g.index.getX(i):i))
 }
 box(...a){this.part(prim('b',()=>new T.BoxGeometry()),...a)}
 ball(c,x,y,z,w,h,d,rx=0,ry=0,rz=0,N=8){this.part(prim('s'+N,()=>new T.SphereGeometry(1,N,Math.ceil(N*.65))),c,x,y,z,w,h,d,rx,ry,rz)}
 cone(c,x,y,z,w,h,d,k=0,rx=0,rz=0,N=12){this.part(prim(k+'c'+N,()=>new T.CylinderGeometry(k,1,1,N)),c,x,y,z,w,h,d,rx,0,rz)}
 geo(){let g=new T.BufferGeometry();for(let [name,arr,size] of [['position',this.v,3],['normal',this.n,3],['color',this.c,3],['uv',this.u,2]])g.setAttribute(name,new T.Float32BufferAttribute(arr,size));g.setIndex(this.i);return g}
}
const white=0xf8eccb,red=0xc2291a,ink=0x201620,gold=0xde9d49,wood=0x5f2c24,flame=tint(0xff981e,3.2)
function lantern(b,x,y,z,w){
 b.ball(flame,x,y,z,w,w*1.22,w,0,0,0,12)
 for(let j=-2;j<=2;j++){let r=w*Math.sqrt(1-(j*.39)**2)
 b.cone(j===0?red:wood,x,y+j*.47*w,z,r*1.02,w*.055,r*1.02,1)}
 for(let j of [-1,1])b.cone(ink,x,y+j*w*1.18,z,w*.49,w*.25,w*.49,1)
 b.cone(red,x,y-w*1.93,z,w*.18,w*1.3,w*.18,.3)
}
export function keeper(){
 let b=new Form()
 for(let j of [-1,1]){
 b.box(ink,j*.19,.33,j*.11,.24,.61,.27,-.16*j);b.ball(wood,j*.19,.12,j*.11+.08,.16,.13,.27)
 b.cone(0x26555a,j*.34,1.21,.02,.22,.77,.25,.55,.28,j*.63)
 }
 b.cone(0x18454e,0,.98,0,.53,1.12,.44,.55)
 for(let i=-3;i<=3;i++)b.box(i%2?0x2d6263:0x325e68,i*.113,.78,-.26,.13,.81,.21,.21,0,i*.06)
 b.cone(gold,0,1.06,0,.416,.12,.354,1)
 b.ball(ink,0,1.67,0,.35,.44,.33)
 b.cone(red,0,1.48,0,.49,.24,.43,.69)
 for(let i=0;i<9;i++)b.box(i%3?red:0xf04822,-.23-i*.11,1.46-.026*i,-.3-i*.12,.26,.065,.25,.18,-.7,.1)
 b.cone(0xc78039,0,2,0,.86,.49,.86,.05,0,-.1,40)
 for(let j=0;j<9;j++){let r=.85-j*.09;b.cone(j%3?0xefbe71:wood,0,1.76+j*.051,0,r,.025,r,1,0,-.1,40)}
 for(let i=0;i<32;i++){
 let a=i*Tau/32;b.box(i%4?0x9e672e:gold,.445*sin(a),1.99-.045*sin(a),.445*cos(a),.016,.018,.92,.512,a)
 }
 b.cone(tint(0xffe69a,2),0,1.78,0,.877,.038,.877,1,0,-.1,48)
 b.box(wood,.85,1.55,.28,1.47,.065,.07,0,0,.3)
 b.box(ink,1.44,1.64,.28,.035,.42,.035)
 lantern(b,1.44,1.18,.28,.27)
 return b.geo()
}
export function spirit(i){
 let b=new Form(),paper=[white,0xff9949,0x75b9b4,0xf3bada,0x7ed0a2][i]
 if(i===4){
 b.ball(0x20615e,0,1,0,.45,.87,.4)
 for(let j of [-1,1])for(let k=-1;k<=1;k++){
 b.box(gold,j*.74,1.16+k*.4,0,.96,.135,.17,0,0,j*k*.34)
 b.cone(paper,j*1.25,1.45+k*.6,0,.21,.83,.12,0,0,-j*.45)
 }
 b.cone(ink,0,2.03,0,1.1,.49,1.1);b.ball(red,0,1.67,.49,.24,.26,.2)
 return b.geo()
 }
 // Facets meet along a central crease. All silhouettes read from above.
 function fold(col,...xyz){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.computeVertexNormals()
 b.part(g,col,0,0,0,1,1,1)
 }
 if(i===1){
 for(let j of [-1,1]){
 fold(paper,0,.6,.56,j*1.14,1.24,-.21,j*.37,.64,-.38)
 fold(red,j*1.14,1.24,-.21,j*.37,.64,-.38,j*.77,.83,-.8)
 fold(ink,j*.37,.64,-.38,0,.6,.56,0,.34,-1.32)
 }
 b.cone(gold,0,.57,.5,.14,.84,.15,0,1.7,0,4)
 }else if(i===2){
 b.cone(0x24505b,0,.64,0,.72,1.1,.72,.62,0,0,6)
 for(let j of [-1,1]){
 b.box(gold,j*.53,.64,.16,.15,1.1,.65,0,0,j*.2)
 b.cone(paper,j*.37,1.32,.1,.17,.96,.22,0,.5,-j*.51,4)
 b.box(ink,j*.28,.16,.32,.32,.26,.65)
 }
 b.box(red,0,.89,.45,.59,.23,.18)
 }else if(i===3){
 b.cone(paper,0,.49,0,.51,1.15,.5,.38)
 for(let j=0;j<12;j++){
 let a=j*P/6,d=(j+1)*P/6
 fold(j%2?red:0xea634c,0,1.61,0,.98*sin(a),1,.98*cos(a),.98*sin(d),1,.98*cos(d))
 if(j%3===0)b.box(gold,.86*sin(a),.74,.86*cos(a),.06,.61,.06)
 }
 b.cone(ink,0,.9,.42,.14,.4,.14,0,1.54,0,4)
 }else{
 // Fox mask, two swept ears, red pleated bib and a folded tail
 for(let j of [-1,1]){
 fold(white,0,1.22,-.23,j*.54,1.02,.22,0,.76,.68)
 fold(0xd2a980,j*.54,1.02,.22,j*.4,.61,-.32,0,.76,.68)
 fold(paper,0,1.22,-.23,j*.54,1.02,.22,j*.53,1.66,-.55)
 fold(red,j*.23,1.27,-.12,j*.46,1.14,.068,j*.49,1.54,-.405)
 fold(ink,j*.11,1.018,.26,j*.42,1.102,.146,j*.24,.99,.36)
 fold(red,0,.75,.39,j*.51,.12,-.25,j*.2,.16,.41)
 fold(0xe5be96,j*.51,.12,-.25,0,.8,.03,0,.07,-.72)
 fold(paper,0,.14,-.24,j*.24,.49,-.67,0,.81,-1.1)
 }
 b.box(ink,0,.79,.61,.115,.115,.147)
 }
 return b.geo()
}
export function beast(i){
 let b=new Form()
 if(i==1){b.ball(0x2a9c99,0,1.6,0,1.48,1.45,3,0,0,0,22)
 for(let j of [-1,1]){b.cone(gold,j*1.2,1.5,-2,.82,3,.23,0,-1.58,j*.52)
 b.ball(white,j*.72,2,2.3,.41,.41,.41);b.ball(ink,j*.72,2,2.59,.22,.22,.22)
 for(let k=-3;k<4;k++)b.ball(k%2?gold:0x45cfbd,j*1.26,1.5,k*.51,.27,.85,.48)}
 b.cone(red,0,1.6,2.88,.6,.5,.45,.84,1.57);return b.geo()}
 if(i==2){b.ball(0x4b5558,0,2,0,1.22,1.72,1)
 for(let j of [-1,1]){for(let k=0;k<8;k++)b.cone(k%2?white:0x438982,j*(1.3+k*.31),2.4+.19*k,-k*.18,.38,2.9,.21,0,-.55,j*.62)
 b.ball(gold,j*.61,2.85,.77,.72,.73,.48);b.ball(ink,j*.61,2.86,1.17,.42,.41,.2);b.ball(flame,j*.6,2.9,1.34,.14,.16,.12)}
 b.cone(red,0,2.17,1.31,.32,.94,.42,0,2.52);return b.geo()}
 if(i==3){for(let k=-4;k<=4;k++){let x=sin(k)*.65
 b.ball(k%2?gold:wood,x,1,k*.73,.88,.86,.85)
 for(let j of [-1,1])b.box(red,x+j, .65,k*.73,1.4,.18,.16,0,0,-j*.46)}
 b.cone(gold,0,2,2.73,1.29,2.4,1.29,.43)
 for(let j of [-1,1])b.ball(red,j*.56,1.3,3.84,.29,.36,.2);return b.geo()}
 if(i==4){
 for(let j=0;j<6;j++){
 let a=j*P/3
 for(let u=-2;u<=2;u++)b.ball(gold,3.36*sin(a)+u*.19*cos(a),2.46-.053*u*u,3.36*cos(a)-u*.19*sin(a),.12,.48,.14,.35,a,-u*.15)
 }
 b.cone(wood,0,1.7,0,1.84,3,1.84,.69);b.cone(ink,0,3.55,0,.92,.97,.92,.75)
 for(let k=0;k<6;k++){let a=k*P/3;b.box(gold,sin(a)*2,1.98,cos(a)*2,.42,.5,2.2,0,a);b.ball(red,sin(a)*3,2,cos(a)*3,.62,.62,.62)}
 for(let k=-2;k<=2;k++)b.box(flame,k*.41,1.72,1.57,.25,1,.25);return b.geo()}
 if(i==5){b.ball(0x588294,0,1.55,-.4,1.81,1.53,2.45);b.ball(0x80bdd4,0,1.45,1.65,1.35,1.25,1.45)
 b.cone(white,0,2.71,2.74,.53,2.03,.48,.01,.49);b.box(0x314957,0,3.44,-1,2.25,2.84,.65)
 for(let j of [-1,1]){b.ball(red,j*.91,1.92,2.55,.24,.19,.19)
 for(let k of [-1,1])b.cone(0x2d3c49,j*1.11,.64,k*1.3,.54,1.26,.58,.84)};return b.geo()}
 if(i==6){b.ball(0x4b162d,0,1.88,0,1.81,1.15,2.1)
 b.box(wood,0,2.91,0,1.7,.9,3.51);b.box(gold,0,3.43,0,1.91,.24,3.7)
 for(let j of [-1,1])for(let k=-2;k<2;k++){b.box(ink,j*2,2,k,2.81,.27,.29,0,0,j*.42);b.box(white,j*3.5,1.37,k,.23,2.87,.26,0,0,j*.26);b.ball(flame,j*(.35+k*.2),1.93,2,.18,.19,.16)};return b.geo()}
 if(i==7){for(let j of [-1,1]){b.ball(0x91c5ca,0,2+j,0,2.85,.48,2.08,j*-.4)
 for(let k=-4;k<=4;k++)b.box(white,k*.52,2+j*1.25,0,.12,.21,3.14,j*-.4,k*.12)}
 b.ball(flame,0,2,1,1.13,1.13,1.13,0,0,0,22);return b.geo()}
 if(i==8){for(let j of [-1,1]){for(let k=0;k<6;k++)b.cone(k%2?red:gold,j*(1+k*.61),2.4+k*.25,-k*.48,.53,4-k*.25,.27,0,1.5,j*.34,4)
 for(let k=0;k<10;k++)b.box(red,j*(1+.39*sin(k)),2,-2-k*.53,.43,.1,.6,0,sin(k)*.43)}
 b.cone(white,0,2.2,0,1,4.53,1,.02,1.57,0,4);b.ball(flame,0,2.29,1.72,.51,.51,.52);return b.geo()}
 if(i==9){for(let k=0;k<16;k++){
 let r=1.3-k*.047,x=1.43*sin(k*.63)
 b.ball(k%2?0x3aaba1:gold,x,2+.61*cos(k),2-k*.71,r,r,r);b.cone(red,x,2.87+.61*cos(k),2-k*.71,.34,.9,.21,0,-.58)}
 for(let j of [-1,1]){b.cone(gold,j*.83,3.87,1.62,.29,1.79,.27,.04,-.48,-j*.32);b.ball(flame,j*.7,2.98,2.93,.32,.23,.23);b.box(white,j*1.1,2.33,3.44,2.14,.1,.11,0,-j*.49)}
 b.ball(0x3a887c,0,2.36,3.05,.82,.52,.89);return b.geo()}
 // Lion with brocade curls, lashes, lower jaw, paper teeth and four paws.
 for(let j of [-1,1])for(let i=0;i<8;i++){
 b.ball(i%2?gold:0xe74a24,j*1.2,1.95+.18*sin(i),-i*.37,.39,.54,.37)
 b.cone(i%2?red:gold,j*1.38,1.49,-i*.37,.17,.89,.18,.44)
 }
 b.ball(gold,0,1.54,-2.94,.31,.87,.42,-.57)
 b.ball(white,0,2.37,-3.42,.48,.47,.48)
 b.ball(red,0,1.54,-.94,1.45,1.13,2.06,0,0,0,16)
 for(let j of [-1,1])for(let k of [-1,1]){
 b.cone(wood,j, .79,k*1.21-.52,.47,1.51,.57,.87)
 b.ball(gold,j,.32,k*1.21-.31,.55,.31,.67)
 }
 for(let k=0;k<20;k++){
 let a=k*P/10;b.ball(k%2?0xeb5425:gold,sin(a)*1.51,2+cos(a)*1.35,.86,.43,.42,.49)
 b.ball(white,sin(a)*1.53,2+cos(a)*1.38,1.15,.26,.25,.22)
 }
 b.ball(red,0,2,1,1.52,1.32,1,0,0,0,20)
 b.ball(ink,0,1.36,1.77,1.21,.62,.45)
 b.box(red,0,.89,1.93,1.86,.22,.72)
 for(let k=-3;k<=3;k++)b.cone(white,k*.24,1.45,2.15,.12,.36,.1,0,P)
 for(let j of [-1,1]){for(let [c,r,z] of [[gold,.67,1.63],[white,.54,1.84],[ink,.38,2.08],[flame,.2,2.34]])b.ball(c,j*.71,2.51,z,r,r,r*.64,0,0,0,14)
 b.box(ink,j*.76,3,1.94,1.19,.18,.2,0,0,j*.28)}
 b.ball(gold,0,1.97,2.1,.49,.27,.43);b.cone(gold,0,3.86,.76,.39,1.18,.37,.04,-.45)
 return b.geo()
}
export function street(n){
 seed=125+n;let b=new Form(),lights=[]
 let tile=[0x213847,0x294958,0x2d4548,0x27495b,0x433c49][n%5]
 for(let j of [-1,1]){
 for(let x=-5;x<=5;x++){
 b.box(wood,x,2.4,0,.16,4.8,.14)
 if(x%2)for(let y of [1.55,3.53]){
 b.box(tint(0xff9634,.44+rand()*1.11),x-j*.49,y,0,1.68,1.49,.07)
 for(let k=0;k<6;k++)b.box(wood,x-j*.49+(k-2.5)*.27,y,.08,.043,1.54,.05)
 for(let k of [-.65,-.42,.42,.65])b.box(wood,x-j*.49,y+k,.083,1.64,.047,.06)
 }
 }
 b.box(0x5b2122,j*3.91,2.74,.55,.29,5.5,.3)
 b.box(gold,j*3.91,4.42,.55,.34,.18,.35)
 for(let k=-5;k<=5;k++){let h=.05*k*k
 b.box(tile,k,5.28+h*.35,j*.85,1.1,.32,3.28,j*.47,0,k*.058)
 for(let f=0;f<4;f++)b.box(0x546671,k+f*.25-.4,5.47+h*.35,j*.85,.08,.11,3.31,j*.47,0,k*.058)
 b.box(wood,k,4.57+h*.38,j*1.86,1.12,.27,.36,0,0,k*.058)
 }
 lantern(b,j*3.2,3.4,1.68,.51);lights.push([j*3.2,3.4,1.68])
 }
 b.box(wood,0,2.39,-.19,10.2,4.9,.33)
 b.box(0x27212a,0,3.94,1,3.7,1.23,.27)
 for(let x of [-1,0,1])b.box(gold,x,3.96,1.17,.56,.56,.06,0,0,P/4)
 return [b.geo(),lights]
}
export function post(){
 let b=new Form()
 b.cone(0x665453,0,.3,0,.63,.6,.63,.76);b.cone(wood,0,2.56,0,.154,4.65,.154,.79)
 b.box(wood,0,4.66,0,2.72,.16,.2);b.box(gold,0,4.88,0,2.22,.12,.18)
 for(let j of [-1,1]){b.box(wood,j*.4,4.27,0,1.2,.12,.14,0,0,j*.72);lantern(b,j*1.04,3.63,0,.42)}
 return b.geo()
}
// The same objects guide the route in play and identify each district on the skyline.
export function shrine(n,large=false){
 let b=new Form(),jade=tint(0x53e8dd,1.44),snow=0xc0efff
 if(n===0){b.cone(ink,0,.45,0,.49,.9,.49,.7);b.cone(gold,0,.9,0,.62,.14,.62,.8);lantern(b,0,1.62,0,.5)}
 if(n===1){
 b.ball(wood,0,.17,0,.86,.38,2.1);b.box(wood,0,1.47,0,.084,3,.084)
 for(let i=0;i<8;i++){b.box(i%2?white:0xffd290,0,1.16+i*.21,.3*sin(i*.4),1.67-i*.13,.21,.075);b.box(wood,0,1.06+i*.21,.3*sin(i*.4),1.75-i*.13,.033,.071)}
 for(let j of [-1,1]){b.box(gold,j*.6,.54,0,.08,.14,3.13);b.box(wood,0,.62,j*1.67,.96,.18,.97,-j*.46)}
 lantern(b,0,1.21,-1,.29)
 }
 if(n===2){
 let h=large?4:1.95
 for(let i=0;i<11;i++){
 let a=i*Tau/11,x=.89*sin(a),z=.89*cos(a)
 for(let k=0;k<5;k++){b.cone(0x537a52,x,h*(k+.5)/5,z,.064,h/5,.064,.92);b.cone(0x213c29,x,h*k/5,z,.081,.077,.081,1)}
 for(let k=0;k<3;k++)b.ball(0x599661,x*1.2,h-.34*k,z*1.2,.09,.052,.49,.32,a)
 }
 b.cone(wood,0,h,0,1.02,.45,1.02,.06);lantern(b,0,1,0,.42)
 }
 if(n===3){
 b.cone(red,0,.65,0,1.08,.91,1.08,1,0,0,24)
 for(let k of [0,1])b.cone(k?white:gold,0,.2+k*.94,0,1.12,.15,1.12,1,0,0,24)
 for(let i=0;i<16;i++)b.ball(gold,sin(i*(P/8))*1.07,.95,cos(i*(P/8))*1.07,.08,.08,.08)
 b.cone(red,0,1.23,0,.44,.05,.44,1)
 }
 if(n===4){
 b.cone(0x6b3831,0,.71,0,1.21,1.42,1.21,.69)
 for(let k=0;k<7;k++)b.cone(k%2?wood:ink,0,.25+k*.24,0,1.21-k*.059,.081,1.21-k*.059,1)
 for(let j=-2;j<=2;j++)b.cone(flame,j*.22,1.74,0,.24,1.51-j*j*.22,.24,.04,0,-j*.17)
 }
 if(n===5){
 for(let j of [-1,1])for(let k=-1;k<=1;k++)b.cone(k?0x4aadc6:snow,j*(1.58+k*.23),1.02,k*.39,.43,2.76+k*.7,.47,.01,.19*k,j*.22,6)
 }
 if(n===6){
 b.box(wood,0,.61,0,1.46,1.18,2.71);b.box(ink,0,1.27,0,1.62,.25,2.87)
 for(let j of [-1,1]){b.box(gold,0,.76,j*.91,1.71,1.57,.12);b.cone(white,j*.96,.87,0,.13,1.78,.13,1);b.ball(flame,j*.96,1.88,0,.092,.21,.09)}
 }
 if(n===7){
 for(let i=0;i<14;i++){let a=i*P/7;b.ball(i%2?0xefa4bc:white,sin(a),.35,cos(a),.43,.12,.92,-.34,a)}
 b.ball(jade,0,1,0,.52,.52,.52,0,0,0,20)
 }
 if(n===8){
 for(let j of [-1,1]){b.box(red,j*.75,1.99,0,1.37,.081,1.37,.41,.78,j*.18);b.box(gold,j*.75,1.98,0,1.97,.11,.068,.41,0,j*.18)
 for(let i=0;i<7;i++)b.box(i%2?white:red,j*.75,1.89-i*.21,-.7-i*.32,.17,.061,.45,-.56)}
 }
 if(n===9){for(let i=0;i<12;i++)b.box(0x427076,1.22*sin(i*P/6),.43,1.22*cos(i*P/6),.67,.84,.43,0,i*P/6);b.cone(jade,0,.66,0,1.13,.26,1.13,1);lantern(b,0,1.76,0,.54)}
 return b.geo()
}
