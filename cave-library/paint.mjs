import {rand,TAU,colors,symbols,key,shadow,match,types} from './logic.mjs'
export function canvas(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c.getContext('2d')}
export function pen(g){
 const fill=(f,s,w=2)=>{if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}}
 function dot(x,y,r,f,s,w){g.beginPath();g.arc(x,y,r,0,TAU);fill(f,s,w)}
 function line(a,s,w=2,f){g.beginPath();for(let i=0;i<a.length;i+=2)g.lineTo(a[i],a[i+1]);fill(f,s,w)}
 function path(d,f,s,w=2){let p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke(p)}}
 function at(x,y,a,k,fn){g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);fn();g.restore()}
 function text(x,y,t,r,c='#fff1c9'){g.fillStyle=c;g.font=/[0-9]/.test(t)?'bold '+r+'px Arial,sans-serif':r+'px brush,serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,x,y)}
 return {dot,line,path,at,text,fill}
}
const ink='#301b15',jade='#4f9d96',red='#ad3820',gold='#efbc68',cream='#ffe5a2',lake='#184443'
export function wheel(g,x,y,r,n=24,variant=0){
 let {dot,line,path,at}=pen(g)
 at(x,y,0,r/300,()=>{
 dot(0,0,300,lake,ink,7)
 for(let [k,c,w] of [[296,gold,5],[284,red,12],[274,cream,3],[240,gold,4],[231,red,10],[220,gold,2],[148,jade,5],[93,gold,4]])dot(0,0,k,null,c,w)
 for(let i=0;i<n;i++)at(0,0,i*TAU/n,1,()=>{
 let col=i%2===0?gold:jade
 path('M0 -65 Q-46 -150 0 -219 Q46 -150 0 -65',i%2===variant%2?red:lake,col,3)
 path('M0 -102 Q-21 -149 0 -198 Q21 -149 0 -102',col,ink,3)
 line([0,-110,0,-184],ink,2)
 dot(0,-256,10,col,ink,2);dot(0,-256,4,cream)
 line([-17,-233,0,-246,17,-233],gold,2)
 })
 dot(0,0,97,red,gold,7)
 for(let i=0;i<12;i++)at(0,0,i*TAU/12,1,()=>path('M0 0 Q-28 -60 0 -82 Q28 -60 0 0',gold,ink))
 dot(0,0,39,lake,gold,6)
 })
}
function bird(g,v){
 let {dot,line,path,at}=pen(g),body=v%3===0?cream:v%3===1?jade:'#fa9553'
 // Flying bird, two rows of pinions individually ruled, and the long eyes of its train
 for(let i=0;i<9;i++)at(-60,28,-.78+i*.17,1.1-i*.039,()=>{
 let f=i%2?red:lake
 path('M0 0 C-260 -150 -270 147 -490 46 C-264 220 -188 -48 0 38Z',f,gold,3)
 path('M-40 20 Q-180 -38 -348 84 Q-237 18 -40 20',null,cream,2)
 at(-391,81,.2,.85,()=>{path('M-80 0 Q-20 -31 48 0 Q-20 36 -80 0',gold,ink);dot(-9,0,16,jade,ink);dot(-7,1,9,ink)})
 })
 for(let n of [-1,1])at(0,-4,n===1?.02:1.12,n===1?1:.81,()=>{
 for(let j=0;j<2;j++)for(let i=0;i<16;i++)at(-82+i*6,-18+i*2,.12+i*.089-j*.08,(1.18-.029*i)*(j?.58:1),()=>{
 path('M0 0 Q-195 -35 -303 -231 Q-255 -103 -10 17Z',j?i%2?red:jade:i%3?body:gold,ink,3)
 path('M-16 1 Q-185 -58 -290 -211',null,j?cream:red,2)
 for(let h=0;h<6;h++)line([-120-h*13,-56-h*10,-148-h*13,-54-h*10],ink,1.5)
 })
 })
 path('M-161 3 Q-50 17 9 -24 C113 -110 84 -193 193 -175 Q228 -176 236 -146 C135 -164 191 24 45 65 Q-60 92 -161 3Z',body,ink,6)
 path('M-160 5 C68 74 137 -60 157 -148 C132 37 42 146 -160 5',red,ink,3)
 for(let i=0;i<7;i++)at(185,-174,-.43+i*.12,1,()=>path('M0 0 Q-90 -14 -110 -100 Q-64 -27 0 -7',i%2?red:gold,ink,2))
 path('M218 -160 L342 -117 L220 -140 Z',gold,ink,4)
 dot(201,-159,10,gold,ink,3);dot(203,-160,5,ink)
 path('M182 -135 Q160 -64 140 -33 Q163 -54 199 -132',lake,ink)
 for(let i=0;i<5;i++)for(let j=0;j<6-i;j++)at(-125+j*24+i*13,-11+i*10,-.12,.74,()=>path('M0 0 Q20 -32 35 -4 Q20 10 0 0',i%2?jade:red,gold,2))
}
export function fresco(v,small=false,secret=false,scene=0){
 const g=canvas(small?768:1792,small?548:1408),{dot,line,path,at,text}=pen(g),R=rand(37+v+103*scene)
 g.scale(g.canvas.width/1400,g.canvas.height/1100)
 g.fillStyle=secret?lake:[lake,'#762f1c','#285264','#694620'][(v+scene)%4];g.fillRect(0,0,1400,1100)
 for(let i=0;i<4;i++){
 let y=410+i*143
 g.beginPath();g.moveTo(0,1100)
 for(let x=0;x<=1450;x+=22)g.lineTo(x,y+Math.sin(x*.014+v+i)*80+R()*45)
 g.lineTo(1400,1100);g.closePath();g.fillStyle=[jade,lake,'#9d4f2e','#532c22'][i];g.fill();g.strokeStyle=gold;g.lineWidth=4;g.stroke()
 }
 if(!scene)wheel(g,720,505,447,36,v)
 else{
 // Landscape registers share a chapter crest. Change scale, horizon and subject across walls.
 let sun=290+R()*820,sky=174+R()*170
 for(let i=10;i>=0;i--)dot(sun,sky,74+i*9,i?null:cream,gold,i?2:7)
 for(let k=0;k<7;k++)at(89+k*209,678-R()*128,0,.55+R()*.92,()=>{
 path('M-198 92 L-57 -175 L-23 -164 L0 -251 L93 -45 L171 0 L233 92Z',k%2?lake:'#723427',gold,4)
 path('M-50 -156 L0 -251 L55 -121 L12 -148 L-3 -127 L-18 -178Z',cream,ink)
 for(let j=0;j<8;j++)line([0,-98+j*16,43+j*11,-64+j*16,112+j*12,-19+j*16],jade,4)
 })
 }

 for(let j of [-1,1]){
 at(700+j*526,529,0,.7,()=>wheel(g,0,0,190,16,v))
 for(let i=0;i<24;i++)at(700+j*(355+R()*300),98+R()*896,R()*.45-.22,.36+R()*.8,()=>{
 path('M-120 23 Q-41 23 -59 -6 Q-48 -56 0 -39 Q48 -39 41 -5 Q65 -21 85 0 Q99 19 158 14 Q42 56 -120 23',i%4?lake:red,gold,3)
 path('M-46 12 C-38 -55 54 -21 9 11 Q-13 24 -19 5 Q-17 -7 0 -3',null,jade,5)
 })
 }
 function crest(k,x,y,scale,a=0,mirror=false){
 at(x,y,a-.22,scale,()=>{if(mirror)g.scale(-1,1);tradition(g,k%12)})}
 if(!scene)crest(v,760,565,1.16,0,v%2&&v%12<3)
 if(scene===1){
 for(let k=0;k<7;k++)crest(6,110+190*k,808-Math.sin(k*.63)*85,.32)
 crest(v,714,416,.79,0,true)
 }else if(scene===2){
 for(let k=0;k<3;k++)crest(7,301+k*436,804-58*k,.56,-.14*k)
 for(let k=0;k<4;k++)crest((v+k)%2?3:0,394+k*243,227+89*Math.sin(k*3.9),.36,k*.11)
 }else if(scene===3){
 for(let k=0;k<6;k++)crest(4,173+207*k,645+99*Math.sin(k*.87),.36+.022*k,.04)
 crest(v,439,273,.48);crest(v,975,273,.48,0,true)
 }else if(scene===4){
 for(let k=0;k<3;k++)crest(11,298+k*411,k===1?489:655,k===1?1:.61)
 for(let k=0;k<5;k++)crest(1,275+k*218,847,.28,0,k>1)
 }else if(scene===5){
 for(let j of [-1,1])crest(v,726+j*301,507,.74,j*.25,j>0)
 for(let j=0;j<7;j++)crest(5,236+j*156,847-52*Math.cos(j),.22)
 }
 for(let i=0;i<5;i++)for(let j=0;j<20;j++)at(j*80-i%2*40,930+i*30,0,1,()=>{for(let k=0;k<5;k++)dot(0,0,46-k*8,lake,k%2?jade:gold,2)})
 for(let i of [0,1,2,3])at(700,550,i*TAU/4,1,()=>{
 let h=i%2?700:550,w=i%2?550:700
 g.fillStyle=red;g.fillRect(-w,-h,2*w,54);for(let d of [4,10,42,51,61])line([-w,-h+d,w,-h+d],gold,3)
 for(let j=-w;j<w;j+=41)at(j,-h+27,0,1,()=>path('M-20 0 L0 -14 L20 0 L0 14Z',lake,cream,2))
 })
 // missing flakes, hairline cracks, pigment variation
 for(let i=0;i<12000;i++){g.globalAlpha=.15+R()*.5;let x=R()*1400,y=R()*1100,k=1+Math.pow(R(),15)*19;g.fillStyle=i%3?ink:'#ceaa82';g.fillRect(x,y,k*.45,k*.7)}
 for(let i=0;i<42;i++){let x=R()*1400,y=R()*1100;g.globalAlpha=.6;for(let j=0;j<24;j++){let nx=x+R()*20-10,ny=y+R()*10;line([x,y,nx,ny],ink,R()*3);x=nx;y=ny}}
 g.globalAlpha=1;return g.canvas
}
export function drawBoard(g,s,lang){
 if(s.l===12)return reveal(g,s)
 const {dot,line,path,at,text}=pen(g)
 g.clearRect(0,0,840,600);g.save();g.translate(60,60)
 let wash=g.createRadialGradient(360,240,28,360,240,512)
 wash.addColorStop(0,'rgba(24,15,9,.49)');wash.addColorStop(.76,'rgba(32,16,7,.69)');wash.addColorStop(1,'rgba(19,11,6,.95)')
 g.fillStyle=wash;g.fillRect(-60,-60,840,600)
 for(let x=0;x<7;x++)for(let y=0;y<5;y++){
 let i=x+y*7;at(x*120,y*120,0,1,()=>{
 g.strokeStyle='#ddb7894a';g.lineWidth=1;g.strokeRect(-60,-60,120,120)
 dot(0,0,3,gold)
 if(s.rocks?.includes(i))path('M-38 -38H38V38H-38Z M-33 -33L33 33 M33 -33L-33 33','#533a2d',gold,3)
 if(s.stops?.includes(i))dot(0,0,18,jade,gold,3)
 })}
 g.shadowColor='#130a07';g.shadowOffsetY=4;g.shadowBlur=5
 if(!s.l){
 let {pins,c}=s.layers[s.at]
 for(let p of pins){
 let [x,y]=shadow(s,p),k=match(s,p)
 at(p.tx*120,p.ty*120,0,.17,()=>wheel(g,0,0,270,12,c))
 dot(p.tx*120,p.ty*120,29,k?jade:ink,colors[c],6)
 line([s.x*120,s.y*120,p.x*120,p.y*120],colors[s.c]+'99',4)
 line([p.x*120,p.y*120,x*120,y*120],k?'#6bffcf':'#ffeba7',24)
 line([p.x*120,p.y*120,x*120,y*120],'#090703',15)
 dot(x*120,y*120,21,'#080604',k?'#8effda':'#fff3c9',5)
 let q=g.createRadialGradient(p.x*120-5,p.y*120-7,1,p.x*120,p.y*120,18)
 q.addColorStop(0,'#fff9cc');q.addColorStop(.39,'#edaa51');q.addColorStop(1,'#58280f')
 dot(p.x*120,p.y*120,17,q,ink,4)
 }
 text(0,-33,symbols[c],33,colors[c])
 }else types[s.l].draw(g,s,{dot,line,at,path,text},lang)
 if(!types[s.l].free){
 g.shadowBlur=0;g.shadowOffsetY=0
 for(let i=0;i<4;i++)at(s.x*120,s.y*120,i*Math.PI/2,1,()=>path('M-7 -45 L0 -55 L7 -45 Z',colors[s.c],ink,2))
 dot(s.x*120,s.y*120,39,null,ink,10);dot(s.x*120,s.y*120,39,null,colors[s.c],5)
 if(!s.l)at(s.x*120,s.y*120,0,1,()=>{
 dot(0,0,27,'#351710',gold,3);path('M0 -21 Q5 -11 14 1 Q17 15 0 20 Q-24 15 0 -21Z',colors[s.c],cream,2)
 })
 }
 g.restore()
 textured(g);filigree(g)
}
function carp(g,v){
 let {path,at,line,dot}=pen(g)
 for(let i=0;i<2;i++)at(-70,-30,i*3.1416+.24,.97,()=>{
 path('M-100 -295 Q190 -490 285 -225 Q357 -86 193 36 Q293 -233 -100 -295',i?jade:red,ink,7)
 for(let j=0;j<12;j++)at(44,-177,.07*j,1,()=>{
 path('M-113 -110 C-239 -174 -275 -17 -376 -34 C-211 20 -189 -76 -113 -113',i?lake:red,gold,3)})
 for(let j=0;j<12;j++)at(58,-144,.127*j,.44+.046*j,()=>{for(let k=0;k<5;k++)path('M'+(-50+k*32)+' -196 q-42 28 1 50 q42 -24 5 -50',j%2?red:lake,gold,3)})
 path('M173 -162 Q265 -80 297 -151 Q333 -42 193 40 Q229 -46 173 -162',cream,ink,5)
 dot(259,-68,19,red,ink,4);dot(254,-62,10,ink)
 path('M200 28 Q310 97 375 -54 M207 12 Q146 149 86 53',null,gold,6)
 })
}
function stag(g){
 let {path,at,line,dot}=pen(g)
 for(let i of [-1,1]){
 at(0,0,i*.12,1,()=>{
 path('M-176 -11 Q-205 109 -303 118 L-407 248 L-391 257 L-284 154 L-95 55 M70 -20 L218 72 L320 192 L305 210 L179 110 L17 63',i===1?gold:jade,ink,5)})
 }
 path('M-175 -36 C-339 -145 -329 22 -383 -36 Q-313 56 -213 -2 Q-246 135 32 72 Q185 62 200 -123 L233 -167 Q320 -130 341 -167 L253 -221 Q167 -252 117 -122 Q57 -65 -175 -36',cream,ink,8)
 path('M151 -116 Q192 -180 236 -192 Q151 -72 171 -28 Q143 36 84 46 Q130 6 151 -116',red,ink,3)
 for(let i=0;i<22;i++)dot(-175+i%8*33+i*.7,-22+(i/8|0)*29,8,i%2?jade:gold,ink,2)
 dot(238,-199,9,ink);dot(240,-201,3,cream)
 for(let j=0;j<2;j++)at(212,-204,-.17+j*.5,1,()=>{
 path('M0 0 Q-69 -139 -221 -144 Q-296 -153 -315 -252 M-170 -138 Q-245 -191 -226 -244 M-98 -110 Q-150 -174 -145 -229 M-62 -72 Q-95 -124 -68 -202',null,ink,14)
 path('M0 0 Q-69 -139 -221 -144 Q-296 -153 -315 -252 M-170 -138 Q-245 -191 -226 -244 M-98 -110 Q-150 -174 -145 -229 M-62 -72 Q-95 -124 -68 -202',null,gold,9)})
}
let grain
function textured(g){
 if(!grain){
 let h=canvas(512),r=rand(233)
 for(let i=0;i<57000;i++){
 h.globalAlpha=.05+.36*r()
 h.fillStyle=i%2?'#1a100b':'#ffebbc'
 h.fillRect(r()*512,r()*512,.35+2*r(),1+r())}
 grain=h.canvas}
 g.save();g.globalAlpha=.38;g.globalCompositeOperation='soft-light'
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)g.drawImage(grain,i*512,j*512)
 g.restore()
}
function filigree(g){
 let {line,dot,path,at}=pen(g)
 for(let [x,y,a] of [[0,0,0],[840,600,Math.PI],[840,0,Math.PI/2],[0,600,-Math.PI/2]])at(x,y,a,1,()=>{
 path('M8 54 L8 8 L54 8 M15 46 V15 H46 L29 26 L26 29 Z',null,gold,2)
 dot(15,15,5,jade,gold)
 })
}
// Iconography for the upper registers of the painted shrines.
function tradition(g,v){
 let {path,at,dot,line}=pen(g),r=rand(178+v)
 if(v<3){[bird,stag,carp][v](g,v);return}
 at(-50,-35,.22,1,()=>{
 function zig(a,n,dx,dy){for(let i=0;i<n;i++)at(a[0]+i*dx,a[1]+i*dy,0,1,()=>path('M-12 0 L0 -14 L12 0 L0 14Z',gold,ink,2))}
 function roof(x,y,k){at(x,y,0,k,()=>{
 path('M-241 15 Q-95 11 0 -91 Q95 11 241 15 Q145 85 0 57 Q-145 85 -241 15',lake,ink,7)
 for(let i=-7;i<=7;i++)path('M'+i*7+' -48 Q'+i*18+' 32 '+i*29+' 32',null,jade,7)
 path('M-260 4 Q-160 57 0 42 Q160 57 260 4 Q175 94 0 82 Q-175 94 -260 4',gold,ink,5)
 zig([-166,60],14,25,0)})}
 if(v===3){
 for(let i=0;i<3;i++)at((i-1)*239,Math.abs(i-1)*102-84,(i-1)*.36,i===1?1:.42,()=>{
 for(let k of [-1,1])at(0,0,0,1,()=>{g.scale(k,1)
 path('M0 -211 L281 -39 Q120 20 0 291Z',k<0?cream:jade,ink,8)
 path('M0 0 L281 -39 L0 265 L72 39Z',red,ink,5)
 path('M0 -171 L199 -55 L0 -39Z',lake,ink,5)
 for(let j=0;j<7;j++)line([0,-175,36+j*27,-40],gold,3)
 path('M0 282 Q180 359 26 407 Q-66 420 41 476',null,gold,8)})
 wheel(g,0,-46,91,12,0)
 })
 }else if(v===4){
 path('M-294 7 Q-344 -43 -386 78 Q-350 51 -340 106 M-244 14 L-284 162 L-321 274 L-263 274 L-257 155 L-180 24 M84 37 L145 151 L131 268 L190 271 L179 139 L166 8',gold,ink,10)
 path('M-277 -51 C-212 -357 -139 -70 -79 -131 C23 -333 8 13 128 -77 C207 -124 156 -280 248 -286 L361 -261 Q383 -189 269 -204 Q256 -89 258 1 Q252 80 133 64 L119 214 L159 282 L83 279 L75 78 Q-59 122 -155 64 L-163 169 L-128 273 L-188 267 L-226 88 Q-324 41 -277 -51',cream,ink,8)
 path('M-216 -98 Q-67 -37 67 -97 L50 64 Q-98 21 -219 56Z',red,ink,7)
 wheel(g,-80,-24,83,12,1);dot(281,-257,11,ink);zig([-182,53],8,28,0)
 }else if(v===5){
 for(let i=-1;i<=1;i++)at(i*222,Math.abs(i)*-74,-i*.24,i?.66:1.17,()=>{
 path('M-44 -221 Q-56 -289 0 -288 Q56 -289 44 -221 M0 -288 V-370',null,gold,17)
 path('M-183 149 Q-100 66 -124 -156 Q-96 -255 0 -230 Q96 -255 124 -156 Q100 66 183 149 Q0 80 -183 149',lake,gold,11)
 for(let y of [-142,71]){line([-129,y,129,y],red,35);zig([-115,y],10,26,0)}
 wheel(g,0,-38,94,16,1);dot(0,163,39,gold,ink,5)
 path('M-10 197 L-47 303 H48 L12 197Z',red,ink,6)})
 }else if(v===6){
 for(let j of [-1,1])for(let i=0;i<3;i++){let y=111+i*69,x=j*(164+i*57)
 path('M'+(x-60)+' '+y+' v123h120v-123z',red,ink,7);roof(x,y,.42)}
 for(let i=0;i<4;i++)at(0,218-i*140,0,1-i*.11,()=>{
 path('M-140 -73 H140 V85 H-140Z',red,ink,7)
 for(let j=-3;j<=3;j++)line([j*35,-40,j*35,82],j%2?cream:lake,19)
 roof(0,-98,1)})
 }else if(v===7){
 path('M-377 64 Q-227 127 350 28 L247 213 Q-145 300 -377 64Z',red,ink,9)
 path('M-332 108 Q-72 172 294 82 M-256 176 Q-72 224 271 128',null,gold,13)
 for(let i=-1;i<=1;i++)at(i*186,-56,i*.07,i?.7:1,()=>{
 line([0,-313,0,207],gold,14)
 path('M-116 -258 Q35 -177 139 -239 L132 71 Q18 -7 -122 61 Q-32 -73 -116 -258Z',i?jade:cream,ink,9)
 for(let k=0;k<6;k++)path('M-91 '+(-224+k*49)+' q110 39 227 0',null,red,5)
 wheel(g,14,-90,82,12,1)})
 }else if(v===8){
 dot(0,0,338,'#173742',gold,12)
 for(let j=0;j<9;j++)dot(0,0,37+j*36,null,j%2?jade:gold,2)
 for(let i=0;i<39;i++)at(0,0,i*2.4,1,()=>{
 let h=104+r()*207;line([0,h,62,h-38,-41,h-71],gold,2)
 for(let p of [[0,h],[62,h-38],[-41,h-71]])dot(...p,r()*6+4,cream)})
 wheel(g,0,0,96,18,0)
 }else if(v===9){
 for(let y=-4;y<=4;y++)for(let x=-4;x<=4;x++)if(Math.abs(x)+Math.abs(y)<6)at(x*87,y*76,0,1,()=>{
 path('M0 -87 L76 0 L0 87 L-76 0 Z',Math.abs(x+y)%2?red:jade,ink,6)
 path('M0 -52 L47 0 L0 52 L-47 0 Z',lake,gold,6)
 dot(0,0,18,cream,ink,3)})
 }else if(v===10){
 for(let i of [-1,1])at(i*177,42,i*.12,.53,()=>{g.scale(-i,1);stag(g)})
 wheel(g,0,-235,105,24,0)
 }else{
 function branch(d){
 path('M-21 0 L-10 -156 H10 L21 0Z',gold,ink,5)
 if(!d){wheel(g,0,-167,58,12,1);return}
 for(let j of [-1,0,1])at(0,-137,j*.6,.75,()=>branch(d-1))}
 at(0,295,0,1.51,()=>branch(3));roof(0,313,1.24)
 }
 })
}
// Draw just the moving pool and exposed flakes over the fully lit wall.
function reveal(g,s){
 const {dot,line,path,at}=pen(g)
 let k=s.marks[s.at],tone=colors[s.c],x=s.x*120+60,y=s.y*120+60
 g.clearRect(0,0,840,600);g.save()
 if(reveal.wall!==s.hall){
 reveal.wall=s.hall;reveal.ink=fresco(s.hall,true,true)
 }
 let wash=g.createRadialGradient(x,y,30,x,y,500)
 let bright=s.pop!==undefined||s.gleam;wash.addColorStop(0,tone+(bright?'30':'1a'));wash.addColorStop(bright?.45:.3,bright?'#20100712':'#20100733');wash.addColorStop(1,bright?'#1007034a':'#10070380')
 g.fillStyle=wash;g.fillRect(0,0,840,600)
 for(let i=0;i<s.at;i++){
 let m=s.marks[i],xx=m.x*120+60,yy=m.y*120+60
 let grow=i===s.at-1&&s.pop>0?1-(s.pop/.7)**3:1
 g.save()
 g.beginPath()
 for(let j=0;j<=140;j++){
 let a=j*TAU/140,r=grow*((s.gleam?206:166)+Math.sin(a*7)*12+Math.cos(a*21)*6+Math.cos(a*51)*3)
 g.lineTo(xx+r*Math.sin(a),yy+r*Math.cos(a))}
 g.closePath();g.strokeStyle='#ffdf84';g.lineWidth=4;g.stroke();g.clip()
 g.drawImage(reveal.ink,0,0,840,600)
 if(grow<1){g.globalAlpha=1-grow;g.fillStyle='#fff3c8';g.fillRect(0,0,840,600)}
 g.restore()
 }
 for(let i=s.at;i<s.marks.length;i++){
 let m=s.marks[i],lit=m===k&&s.c===m.c
 at(60+m.x*120,60+m.y*120,0,1,()=>{
 g.globalAlpha=lit?1:.56
 dot(0,0,41,'#301607bf',lit?cream:gold,2)
 if(lit){g.shadowColor=tone;g.shadowBlur=18;dot(0,0,38,tone+'ca',cream,3)}
 for(let j=0;j<8;j++)at(0,0,j*TAU/8,1,()=>path('M0 -4 Q-14 -17 0 -34 Q14 -17 0 -4',lit?cream:lake,lit?red:gold,2))
 dot(0,0,8,lit?red:gold,cream,2)
 })
 }
 at(x,y,0,1,()=>{
 let c=s.flash>0?'#ff6f42':tone
 dot(0,0,49,null,'#230e07',8);dot(0,0,49,null,c,4)
 for(let j=0;j<4;j++)at(0,0,j*TAU/4,1,()=>path('M-7 -56 L0 -44 L7 -56 Z',c,ink,2))
 })
 g.restore()
}
