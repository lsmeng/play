import {patterns} from './brocade.mjs'
import {seals} from './marks.mjs'
import {troupe} from './kings-m26.mjs'
import {sin,cos,PI,clamp} from './core-m26.mjs'
const tau=PI*2
let T,seed
export function init(t){T=t}
function rand(){seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}
const col=new Map()
function tone(c){if(!col.has(c))col.set(c,new T.Color(c));return col.get(c)}
class Carve{
 constructor(){this.p=[];this.c=[]}
 tri(a,b,c,h,l=1){
 let k=tone(h)
 for(let p of [a,b,c]){
 this.p.push(p[0],p[1],p[2]);let f=(p[3]??1)*l
 this.c.push(k.r*f,k.g*f,k.b*f)
 }
 }
 quad(a,b,c,d,h,l){this.tri(a,b,c,h,l);this.tri(a,c,d,h,l)}
 // Profile along a vertical axis. Rings carry a wash on the underside.
 lat(x,y,z,rows,c,n=12,w=1,a=0){
 let prev
 for(let [h,r,f=1,dx=0,dz=0] of rows){
 let ring=[]
 for(let i=0;i<=n;i++){
 let u=i*tau/n+a
 ring.push([x+dx+r*sin(u),y+h,z+dz+r*cos(u)*w,f])
 if(i&&prev)this.quad(prev[i-1],prev[i],ring[i],ring[i-1],c,1-.055*(i%2))
 }prev=ring
 }
 }
 orb(x,y,z,r,h,w,c,n=10,f=1){
 let a=[],m=Math.ceil(n*.6)
 for(let i=0;i<=m;i++){let u=i*PI/m;a.push([-h*cos(u),r*sin(u),f*(.76-.32*cos(u))])}
 this.lat(x,y,z,a,c,n,w/r)
 }
 beam(a,b,r,c,n=6,s=r,f=1){
 let u=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize(),v=new T.Vector3(0,1,0)
 if(Math.abs(u.y)>.98)v.set(1,0,0)
 v.cross(u).normalize();let w=u.clone().cross(v),p,q
 for(let i=0;i<=n;i++){
 let k=v.clone().multiplyScalar(cos(tau*i/n)).addScaledVector(w,sin(tau*i/n)).toArray()
 let m=a.map((x,j)=>x+k[j]*r),o=b.map((x,j)=>x+k[j]*s)
 if(i)this.quad(p,m,o,q,c,f)
 p=m;q=o
 }
 }
 box(x,y,z,w,h,d,c,l=1){
 let p=[]
 for(let j of [-1,1])for(let i of [-1,1])for(let k of [-1,1])p.push([x+w*i/2,y+h*j/2,z+d*k/2,j===1?1:.68])
 for(let [a,b,e,f] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])this.quad(p[a],p[b],p[e],p[f],c,l)
 }
 geo(){
 let g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
 g.setAttribute('color',new T.Float32BufferAttribute(this.c,3))
 g.computeVertexNormals()
 return g
 }
}
const black=0x20172a,red=0xd33124,bone=0xffedc8,gold=0xf7b64e,wood=0x60252a
function fireLamp(m,x,y,z,r){
 m.lat(x,y,z,[[-1.36*r,0],[-1.2*r,.55*r],[-r,.6*r],[0,r],[r,.6*r],[1.2*r,.55*r],[1.36*r,0]],red,12)
 m.orb(x,y,z,1.02*r,1.09*r,r,0xff8b28,14,3.5)
 for(let j of [-1,1]){m.lat(x,y,z,[[j*r,0],[j*r,.68*r],[j*1.26*r,.6*r],[j*1.26*r,0]],black);m.lat(x,y,z,[[j*.84*r,.78*r],[j*.9*r,.78*r]],gold)}
 m.beam([x,y-r,z],[x,y-r*2.3,z],r*.085,red,6,r*.16)
}
function hero(){
 let m=new Carve()
 for(let i of [-1,1]){
 m.orb(i*.19,.27,i*.1,.115,.31,.14,black)
 m.orb(i*.19,.11,i*.1+.08,.15,.095,.22,wood)
 m.lat(0,0,0,[[.48,.22,.5,i*.64,.12],[.6,.22,.7,i*.64,.14],[1.27,.16,1,i*.29,0],[1.32,0]],0xc93224,12)
 m.beam([i*.29,1.19,0],[i*.68,.96,.26],.132,bone)
 m.orb(i*.68,.982,.291,.09,.09,.096,0xf4b573,12)
 for(let f=0;f<4;f++)m.orb(i*.70,.927+.034*f,.36,.046,.019,.035,0xffd8aa,8)
 m.orb(i*.621,1,.34,.046,.055,.039,0xffcf97,9)
 }
 m.lat(0,0,0,[[.12,.55,.6,0,-.1],[.19,.54,1,0,-.1],[.92,.27],[1.28,.43],[1.39,.15]],0x19404c,22,.77)
 for(let i=-6;i<=6;i++){
 let a=i*.47,c=sin(a),d=cos(a)
 m.beam([.54*c,.18,-.1+.42*d],[.26*c,.8,.23*d],.019,i%3===0?gold:0x406877,4,.008)
 }
 m.lat(0,0,0,[[.78,.34],[.95,.34]],gold)
 m.orb(0,1.46,0,.31,.34,.29,black,18)
 // A small porcelain mask, red cheek strokes, and gilt eye rims.
 m.orb(0,1.409,.2,.222,.185,.106,bone,22)
 for(let i of [-1,1]){
 m.beam([.04*i,1.44,.308],[.163*i,1.477,.276],.018,black,9,.008)
 m.beam([.092*i,1.38,.303],[.182*i,1.404,.259],.013,red,8,.022)
 m.orb(.085*i,1.446,.309,.016,.013,.009,gold,8)
 }
 m.beam([-.041,1.322,.294],[.041,1.322,.294],.01,red)
 for(let i of [-1,1]){m.beam([i*.36,1.26,.13],[i*.07,.83,.31],.063,red);m.beam([.19*i,1.41,.16],[.26*i,1.11,.29],.021,gold)}
 m.lat(0,0,0,[[1.52,0,.2],[1.53,.84,.35],[1.59,.84],[1.75,.45],[1.98,.11],[2,0]],bone,36)
 for(let i=0;i<36;i++)m.beam([.84*cos(tau*i/36),1.575,.84*sin(tau*i/36)],[0,1.94,0],.012,0xba8051,3)
 for(let j=0;j<3;j++){
 let a=1.6+j*.024,r=.81-j*.058
 m.lat(0,0,0,[[a,r],[a+.012,r-.016]],j===1?red:gold,44)
 }
 for(let i of [-1,1])for(let j=0;j<7;j++){
 let a=.57+j*.08
 m.orb(i*(.62-.037*j),a,.318-.014*j,.038,.039,.022,gold,6)
 }
 m.orb(0,1.98,0,.125,.076,.125,red)
 m.beam([.68,.31,.26],[.68,1.64,.26],.036,gold)
 m.beam([.68,1.64,.26],[1.05,1.57,.26],.035,black)
 fireLamp(m,1.05,1.14,.26,.3)
 return m.geo()
}
function regalia(m,n){
 const jade=0x3ba197,ice=0x90ebff,iron=0x424560
 const orb=(x,y,z,r,c)=>m.orb(x,y,z,r,r,r,c,10)
 function hammer(x,y){
 m.beam([x,.05,.28],[x,y,.28],.057,wood,9)
 m.box(x,y,.28,.57,.33,.35,iron)
 for(let i of [-1,1])m.box(x+i*.22,y,.28,.057,.38,.41,gold)
 }
 if(n===2){
 for(let i of [-1,1]){
 let x=i*.73
 m.orb(x,.95,-.31,.545,.552,.084,0x54cecd,21)
 for(let j=0;j<26;j++){
 let p=k=>[x+.55*cos(k/26*tau),.95+.55*sin(k/26*tau),-.246]
 m.beam(p(j),p(j+1),.056,gold)
 }
 m.beam([x-.17,.78,-.205],[x+.14,1.13,-.205],.021,bone)
 m.beam([i*.21,.64,.03],[i*.39,1.39,-.21],.14,0x82f1cf,8,.005)
 }
 m.lat(0,.82,0,[[0,.28],[.23,.19],[.38,0]],bone)
 }else if(n===3){
 hammer(.94,1.4)
 m.beam([.28,.6,0],[.94,.72,.3],.16,iron)
 m.box(-.72,.68,.46,.73,1.1,.25,iron)
 m.box(-.72,.68,.595,.61,1,.04,red)
 m.orb(-.72,.72,.66,.206,.206,.12,gold,12)
 for(let i of [-1,1]){
 m.box(.49*i,1,-.06,.56,.22,.6,0x564f73)
 for(let j=-1;j<=1;j++)m.lat(.49*i+j*.135,1.08,0,[[0,.078],[.25,0]],gold,8)
 }
 m.lat(0,1.13,0,[[0,.44],[.2,.22],[.23,.13],[.44,0]],iron,14)
 }else if(n===4){
 m.lat(0,0,0,[[0,.42],[.12,.59],[.27,.38],[.62,.16]],bone,21)
 m.lat(0,.68,0,[[0,1.07],[.13,.85],[.43,.34],[.49,0]],0x7cb9ed,26)
 for(let i=0;i<26;i++){
 let x=cos(i/26*tau),z=sin(i/26*tau)
 m.beam([x,.7,z],[0,1.25,0],.018,bone,5)
 m.lat(x,.69,z,[[0,.065],[-.18-.27*Math.abs(x),0]],ice,6)
 }
 orb(0,1.19,0,.17,red)
 }else if(n===5){
 for(let i=0;i<28;i++){
 let a=i/27*4.6+.85
 m.orb(.86*cos(a),1+.86*sin(a),-.46,.045+.17*sin(i/27*PI),.127,.084,0xf8db99,9,1.6)
 }
 for(let i of [-1,1])for(let j=0;j<5;j++)m.beam([.16*i,.43,-.09],[i*(.84+j*.075),.38+j*.17,-.48],.151,j%2?0x905190:0xcb85ac,8,.01)
 }else if(n===6){
 for(let j=0;j<8;j++){
 let x=sin(j*2.4)*.94,z=cos(j*2.4)*.67-.24,h=.36+.77*(1+sin(j*7.29))*.5
 m.beam([0,.2,-.2],[x,h,z],.089,0x3c8447,8,.033)
 for(let i=0;i<7;i++)m.orb(x+.19*cos(i*tau/7),h,z+.19*sin(i*tau/7),.14,.094,.135,j%2?0xfc8ab7:0xffb736,8)
 orb(x,h+.047,z,.124,0x5d3343)
 }
 }else if(n===7){
 for(let i=0;i<19;i++){
 let a=i*.278,r=.31-i*.01,x=.79*cos(a),z=.8*sin(a),y=.33+i*.037
 orb(x,y,z,r,i%2?0x157d9a:0x339aab)
 m.beam([x,y+r*.5,z],[x+.16*cos(a),y+2*r,z+.14*sin(a)],.092,ice,8,0)
 }
 m.orb(0,.65,.59,.33,.24,.3,jade,12)
 for(let i of [-1,1]){
 orb(.17*i,.77,.8,.084,gold)
 m.beam([i*.15,.78,.48],[i*.42,1.32,.34],.085,gold,8,.01)
 m.beam([i*.23,.56,.78],[i*.88,.74,.78],.025,bone,6,.01)
 }
 }else if(n===8){
 for(let j=0;j<3;j++)for(let i=0;i<26;i++){
 let a=i*tau/26
 orb(1.08*sin(a),.74+.63*cos(a),.7*cos(a+j),.039,j?gold:ice)
 }
 for(let i of [-1,1])orb(i*.93,1,.11,.25,i>0?gold:ice)
 for(let j=0;j<6;j++){
 let a=j*PI/3
 m.beam([0,.6,-.3],[.81*cos(a),.69+.94*sin(a),-.35],.096,j%2?0x9751b3:ice,6,0)
 }
 }else if(n===9){
 m.box(0,1.17,-.37,1.34,.69,.71,wood)
 roof(m,0,1.52,-.37,.89,.53)
 for(let i of [-1,1]){
 fireLamp(m,.84*i,1.23,0,.158)
 m.beam([i*.61,.11,.39],[i*.61,1.48,.39],.042,gold)
 }
 m.orb(0,.84,.67,.312,.376,.111,bone,14)
 for(let i of [-1,1])m.orb(i*.112,.92,.773,.062,.026,.02,black,8)
 }else if(n===10){
 for(let i of [-1,1]){
 hammer(.83*i,1.24+.32*i)
 m.beam([i*.23,.53,.04],[i*.84,.74,.16],.094,gold,8,.16)
 }
 for(let i=-3;i<=3;i++){
 let h=.99+.42*cos(i*1.75)
 m.lat(i*.153,.41,-.27,[[0,.132],[h*.65,.148,1.2,.13],[h,0,3,-.14]],i%2?0xffb439:0xf54615,8)
 }
 m.lat(0,0,0,[[0,.49],[.1,.51],[.28,.34],[.5,.25]],0xa42924)
 }else{
 for(let i of [-1,1]){
 m.beam([.24*i,.86,0],[.58*i,1.75,0],.061,bone,7,.014)
 for(let j=0;j<6;j++){
 m.beam([.19*i,.53,-.15],[i*(.49+j*.154),.38+j*.22,-.65],.18,j%2?0x142538:0x305979,9,.01)
 if(j%2===0)m.beam([i*(.29+.05*j),1+.11*j,0],[i*(.52+.086*j),1.22+.11*j,0],.041,bone,6,.005)
 }
 }
 m.orb(0,.86,.31,.274,.31,.12,bone,12)
 for(let i of [-1,1])m.orb(.098*i,.87,.42,.042,.082,.035,black,7)
 fireLamp(m,0,.41,.53,.212)
 }
}


function steed(phase=1){
 let m=new Carve()
 m.orb(0,.79,0,.39,.38,.82,0x183557,18)
 for(let i of [-1,1]){
 for(let j of [-1,1]){
 let foot=[i*.28,.1,j*.79],elbow=[i*.25,.41,j*.49]
 m.beam([.24*i,.9,j*.45],elbow,.147,0x253852,9,.108)
 m.beam(elbow,foot,.091,0x7c9ba2,9,.074)
 m.orb(...foot,.098,.12,.132,gold)
 }
 if(phase===2){
 // Mounted archer, two outstretched bows.
 m.beam([i*.18,1.56,0],[i*.61,1.42,.02],.134,0xe46631)
 m.beam([i*.61,1.42,.02],[i*.74,1.55,.73],.043,gold)
 m.beam([i*.61,1.42,.02],[i*.74,1.55,-.73],.043,gold)
 m.beam([i*.74,1.55,.73],[i*.74,1.55,-.73],.016,bone)
 }else if(phase===3)for(let j=0;j<6;j++){
 let x=.45+j*.18,y=1.47-j*.08
 m.beam([i*.27,1,.26-j*.116],[i*x,y,-.52-j*.122],.16,j%2?0xb3fffb:0x307b9c,10,.006)
 }
 m.orb(i*.22,1.45,.87,.046,.052,.068,0xffbc36,7,3)
 m.beam([i*.14,1.57,.74],[i*.36,2,.48],.087,gold,9,.008)
 }
 if(phase===2){
 m.lat(0,0,0,[[1,.43],[1.62,.26],[1.71,.1]],0x943b24)
 m.orb(0,1.83,0,.23,.25,.22,black)
 m.lat(0,0,0,[[1.8,.38],[1.94,.24],[2.15,0]],gold)
 }
 m.beam([0,.86,.4],[0,1.5,.68],.34,0x215066,12,.224)
 m.orb(0,1.48,.79,.22,.225,.32,0x356475,12)
 m.orb(0,1.3,1.06,.162,.168,.245,bone,12)
 m.beam([-.17,1.34,1.06],[.17,1.34,1.06],.118,red)
 for(let j=0;j<9;j++)m.beam([0,1.53-j*.048,.62-j*.06],[.06*sin(j),1.83-j*.063,.24-j*.085],.104,0x91ffff,8,.023,1.8)
 m.lat(0,1.1,0,[[0,.31],[.21,.2],[.3,0]],red)
 for(let j=-2;j<=2;j++)m.beam([.037*j,.87,-.58],[j*.15,1.3,-1.48],.11,0x5fc7e4,7,.014)
 return m.geo()
}
function spirit(k,b,phase=1){
 if(k===1&&b===2)return steed(phase)
 let m=new Carve(),c=[0xf49638,0xebf4fb,0x22dfa4,0x7850a9,0xffde62,0x4268ef][k],mask=k===1||k===4?black:bone
 if(k===0){// horned round dumpling
 m.lat(0,0,0,[[.07,.32,.4],[.14,.46],[.25,.38],[.51,.235],[.66,.13]],0x8c451f,11)
 m.orb(0,.55,0,.394,.337,.336,c,14)
 for(let i of [-1,1]){
 m.beam([i*.24,.52,0],[i*.53,.32,.17],.116,wood,7,.071)
 m.orb(i*.52,.32,.17,.099,.093,.084,gold,7)
 m.beam([i*.08,.708,.38],[i*.24,.776,.32],.033,red,6)
 m.beam([i*.12,.458,.39],[i*.106,.37,.41],.046,bone,6,0)
 }
 m.lat(0,0,0,[[.225,.398],[.256,.386]],gold,13)
 m.orb(0,.56,.22,.32,.27,.19,black)
 }else if(k===1){
 for(let i of [-1,1])m.beam([0,.39,-.23],[.39*i,.55,-.85],.16,0xbacafd,7,.018)
 m.orb(0,.43,0,.26,.32,.25,c)
 m.orb(0,.68,.12,.33,.24,.26,c)
 m.orb(0,.68,.32,.27,.18,.11,black)
 for(let i of [-1,1])m.lat(i*.18,.76,.09,[[0,.14],[.64,0,1,i*.14]],c,7)
 m.beam([0,.28,-.1],[0,.68,-.64],.12,bone,7,.025)
 }else if(k===2){
 m.lat(0,0,0,[[.05,0],[.37,.18,.6,0,-.1],[.74,.29],[.92,.17],[1,0]],c,10)
 for(let i of [-1,1])m.lat(i*.24,.5,0,[[0,.06],[.21,.17,1,i*.22],[.58,0,1,i*.42,-.16]],c,6)
 }else if(k===3){
 for(let i of [-1,1])m.beam([i*.39,.88,0],[i*.87,1.1,-.29],.18,0xb498f2,6,.02)
 m.orb(0,.58,0,.59,.55,.52,c)
 m.orb(0,.82,.31,.45,.36,.33,0xc17ada)
 for(let i of [-1,1]){m.orb(i*.54,.49,.13,.19,.39,.21,gold);m.orb(i*.52,.31,.2,.22,.23,.2,black)}
 }else if(k===4){
 m.beam([0,.05,0],[0,1.06,0],.075,wood);m.orb(0,.53,0,.23,.26,.24,black)
 m.lat(0,0,0,[[.61,0],[.6,.63,.65],[.77,.45],[1.06,.12],[1.18,0]],c,14)
 for(let i=0;i<7;i++)m.beam([0,1.09,0],[.65*sin(i*.898),.59,.65*cos(i*.898)],.017,gold,3)
 }else{
 m.orb(0,.46,0,.32,.46,.33,c)
 for(let i of [-1,1])for(let j=0;j<3;j++)m.beam([.18*i,.55,0],[i*(.96-j*.15),1.01-j*.19,-.26],.13,0x92bfee,6,.005)
 }
 for(let i of [-1,1]){
 if(k===0||k===3)m.lat(i*.25,.72,0,[[0,.12],[.18,.09,1,i*.09],[.41,0,1,i*.07]],gold,7)
 let y=[.61,.71,.76,.91,.5,.62][k],z=[.405,.424,.251,.61,.22,.302][k]
 m.orb(i*.12,y,z,.052,.064,.035,k===1||k===4?0xff7341:mask,6,3.4)
 if(k!==2)m.orb(i*.17,.112,.09,.103,.105,.159,black,6)
 }
 if(b===4){
 m.lat(0,.73,0,[[0,.31],[.066,.38],[.18,.26],[.31,0]],0x253442,9)
 for(let i of [-1,1]){
 m.orb(.42*i,.53,0,.21,.13,.24,0xefe1ba,7)
 m.beam([.26*i,.85,0],[.61*i,1.22,-.28],.13,gold,8,.01)
 }
 m.beam([-.54,.26,.27],[-.52,1.34,.27],.041,wood)
 m.beam([-.52,1.26,.27],[-.52,1.66,.27],.125,bone,6,0)
 }else if(b===3||b===2&&k>1){
 regalia(m,b===3?6+k:k)
 }else if(b&&k===0){
 for(let i of [-1,1]){
 if(phase===2){
 for(let j=0;j<5;j++){
 let a=.36+j*.39
 m.beam([0,.7,-.2],[1.24*i*sin(a),.74+1.27*cos(a),-.52],.12,j%2?gold:0x61e3bf,8,.006)
 }
 m.beam([i*.65,.1,.1],[i*1.12,1.56,.1],.06,wood)
 m.beam([i*1.12,1.56,.1],[i*.75,1.99,.18],.16,0x7dfffe,9,.012)
 }else if(phase===3){
 for(let j=0;j<9;j++){
 let a=j*.349
 m.beam([i*1.09*sin(a),.91+1.09*cos(a),-.32],[i*1.09*sin(a+.349),.91+1.09*cos(a+.349),-.32],.055,gold)
 m.beam([i*.85*sin(a),.91+.85*cos(a),-.32],[i*1.27*sin(a),.91+1.27*cos(a),-.32],.12,0xee4132,6,.01)
 }
 }else{
 m.orb(i*.56,.52,.08,.28,.28,.35,red,12)
 m.orb(i*.63,.56,.24,.23,.18,.27,black)
 m.beam([.21*i,.68,0],[.63*i,1.1,-.14],.162,0xfeb32d,10,.092)
 m.beam([.63*i,1.1,-.14],[.59*i,1.58,-.24],.094,bone,10,.003)
 m.beam([.74*i,.12,.24],[.86*i,1.22,.24],.081,wood)
 fireLamp(m,.86*i,1.42,.24,.216)
 }
 for(let j=0;j<5;j++)m.beam([i*.34,.28,.02],[i*(.62-.07*j),.07,-.64-j*.083],.144,0xc5281e,8,.035)
 }
 m.lat(0,.69,0,[[0,.26],[.124,.25],[.16,.28],[.24,.2],[.29,0]],gold)
 m.orb(0,1,0,.127,.13,.116,red,10)
 }
 return m.geo()
}
// The foes that need an answer. Each silhouette says what it is before the banner does.
function oddity(k){
 let m=new Carve()
 const feet=(w,c=black)=>{for(let i of [-1,1])m.orb(i*w,.11,.09,.13,.11,.2,c,7)}
 const eyes=(w,y,z,r,c=0xffe27a)=>{for(let i of [-1,1])m.orb(i*w,y,z,r,r*1.25,r*.6,c,8,3.6)}
 if(k==='bomb'){
 // A paper lantern blown up tight: ribs, a stitched grin, a lit wick on top.
 m.orb(0,.72,0,.62,.56,.62,0xff7a2a,18,1.9)
 for(let j=-3;j<=3;j++){let r=.635*Math.sqrt(1-(j*.24)**2),y=.72+j*.135;m.lat(0,y,0,[[-.017,r],[.017,r]],0xb4281a,18)}
 for(let j of [-1,1])m.lat(0,.72+j*.55,0,[[-.07,.27],[.07,.27],[.071,0]],black,12)
 eyes(.2,.86,.53,.095,0xfff2b0);for(let i of [-1,1]){m.orb(i*.2,.85,.6,.035,.06,.03,black,6);m.beam([i*.08,1.0,.52],[i*.33,1.08,.42],.035,black,5,.02)}
 for(let j=-3;j<=3;j++)m.beam([j*.085,.56+.012*j*j,.6-.02*Math.abs(j)],[j*.085+.05,.5+.012*j*j+(j%2?.07:0),.6-.02*Math.abs(j)],.024,black,4)
 m.beam([0,1.3,0],[.1,1.58,.04],.035,bone,5);m.orb(.11,1.64,.04,.1,.14,.1,0xfff0a0,8,4)
 feet(.24)
 }
 if(k==='door'){
 // Someone tore a gate off its hinges and walks behind it.
 m.orb(0,.6,-.2,.42,.55,.36,0x5a3a86,10);feet(.26)
 m.box(0,.92,.36,1.5,1.7,.14,0x7a3c22)
 for(let j=-2;j<=2;j++)m.box(j*.29,.92,.44,.25,1.62,.04,j%2?0x93492a:0xa35a33)
 for(let y of [.28,1.55]){m.box(0,y,.47,1.56,.15,.07,0x39304a);for(let j=-3;j<=3;j++)m.orb(j*.21,y,.52,.05,.05,.04,gold,6)}
 for(let i of [-1,1]){m.box(i*.8,.92,.36,.13,1.84,.2,0x4a2418);m.orb(i*.34,.92,.5,.13,.13,.06,gold,10);m.orb(i*.34,.85,.55,.08,.1,.03,black,8)}
 m.box(0,1.08,.49,.34,.62,.02,0xf3dfae);m.box(0,1.14,.51,.2,.07,.015,red);m.box(0,1.02,.51,.07,.36,.015,red)
 for(let i of [-1,1]){m.beam([i*.5,.7,.1],[i*.74,.98,.42],.09,0x8b6ac0,6);eyes(.2,1.86,.2,.07)}
 m.orb(0,1.78,-.02,.33,.24,.26,0x5a3a86,10)
 }
 if(k==='thief'){
 // Lean, masked, all arms.
 m.lat(0,0,0,[[.1,.42,.5,0,-.3],[.3,.3,.7,0,-.12],[.8,.2],[1.02,.24],[1.06,0]],0x28406a,10)
 m.orb(0,1.16,.08,.25,.25,.24,0x1b2740,12);m.orb(0,1.14,.22,.18,.1,.12,bone,10);for(let i of [-1,1]){m.orb(i*.07,1.15,.34,.035,.028,.02,0xff3a2a,6,4);m.beam([i*.14,1.3,0],[i*.3,1.62,-.18],.08,0x28406a,6,.01)}
 for(let i of [-1,1]){m.beam([i*.2,.92,.05],[i*.5,.72,.35],.07,0x3b5c92,6);m.beam([i*.5,.72,.35],[i*.34,.86,.72],.055,0x3b5c92,6);for(let j=-1;j<=1;j++)m.beam([i*.34,.86,.72],[i*.34+j*.06,.9,.88],.022,bone,4,.006)}
 m.beam([-.2,1.02,-.1],[.35,.92,-.95],.09,0xd13a2c,5,.02);m.beam([.1,1.02,-.1],[-.3,.8,-.9],.09,0xd13a2c,5,.02)
 }
 if(k==='gong'){
 m.orb(0,.55,0,.5,.5,.44,0x2f8d74,14);m.orb(0,1.08,.05,.33,.28,.3,0x37a587,12);feet(.27);eyes(.13,1.12,.31,.06)
 for(let i of [-1,1])m.lat(i*.2,1.28,0,[[0,.1],[.34,0,1,i*.12]],bone,7)
 m.lat(0,.5,0,[[0,.515],[.1,.5]],red,14)
 // Gong and frame beside him, broad enough to spot from across the yard.
 for(let i of [-1,1])m.beam([.95+i*.5,.05,.1],[.95+i*.46,1.72,.1],.055,red,6)
 m.beam([.36,1.72,.1],[1.54,1.72,.1],.07,red,6)
 m.beam([.95,1.02,.05],[.95,1.02,.16],.5,gold,22,.5,1.7);m.beam([.95,1.02,.0],[.95,1.02,.2],.18,0xffe39a,16,.18,2)
 m.orb(.95,1.02,.17,.5,.5,.05,gold,22,1.6);m.orb(.95,1.02,.22,.17,.17,.06,0xfff0b8,14,2)
 m.beam([.45,.75,.2],[.72,1.15,.6],.05,wood,6);m.orb(.74,1.2,.63,.13,.13,.13,bone,9)
 }
 if(k==='head'){
 m.orb(0,.95,0,.52,.46,.62,0xd62f22,14);m.orb(0,.8,.62,.36,.22,.42,0xe8472a,12);m.orb(0,.62,.55,.3,.1,.4,bone,10)
 for(let j=-3;j<=3;j++)m.beam([j*.08,.72,.98-.03*j*j],[j*.08,.58,1-.03*j*j],.035,0xfff6dc,4,.005)
 for(let i of [-1,1]){
 m.orb(i*.3,1.16,.42,.15,.17,.13,0xfff0a8,10,3.4);m.orb(i*.33,1.17,.53,.06,.09,.05,black,8)
 m.beam([i*.2,1.3,0],[i*.42,1.85,-.35],.085,gold,7,.05);m.beam([i*.36,1.66,-.2],[i*.62,1.85,-.12],.05,gold,6,.01)
 m.orb(i*.16,.92,1,.07,.06,.06,black,7);m.beam([i*.26,.82,.9],[i*.95,1.1,.75],.03,gold,5,.004)
 for(let j=0;j<4;j++)m.beam([i*.42,.95-j*.1,-.2],[i*(.85-j*.05),1.12-j*.2,-.75],.11,j%2?gold:0x23a08a,5,.01)
 }
 for(let j=0;j<5;j++)m.beam([0,1.36-j*.05,.2-j*.18],[0,1.72-j*.06,-.05-j*.22],.09,j%2?0x23a08a:gold,5,.01)
 }
 if(k==='joint'){
 // A lantern hoop laid on its side. The burnable tail wears the same paper, lit from inside.
 for(let j=-2;j<=2;j++)m.beam([0,.72,j*.17-.03],[0,.72,j*.17+.03],.5-.03*Math.abs(j),j%2?gold:0x9c1e18,14)
 m.beam([0,.72,-.44],[0,.72,.44],.44,0xf0532c,14,.44,1.35)
 for(let i of [-1,1])m.beam([i*.36,.5,0],[i*.62,.12,.12],.07,gold,5,.02)
 m.beam([0,1.14,.3],[0,1.5,-.12],.15,0x23a08a,5,.01)
 }
 return m.geo()
}
function surface(n,biome){
 seed=442+n
 let a=document.createElement('canvas');a.width=2048;a.height=1280
 let q=a.getContext('2d'),W=2048,H=1280
 q.fillStyle='#191e2a';q.fillRect(0,0,W,H)
 const hue=[201,19,174,28,213,278,131,182,328,17,12,212][n]
 for(let y=-1;y<32;y++){
 for(let x=-1;x<32;x++){
 let w=64,h=40,l=x*w+(y%2)*32,j=y*h,light=22+rand()*10
 q.beginPath()
 q.moveTo(l+2,j);q.lineTo(l+61,j+1);q.lineTo(l+63,j+4);q.lineTo(l+62,j+38);q.lineTo(l+2,j+39);q.lineTo(l,j+34);q.closePath()
 q.fillStyle='hsl('+hue+' 23% '+light+'%)';q.fill()
 q.strokeStyle='#d8edf338';q.stroke()
 q.fillStyle='#0a161f66';q.fillRect(l+2,j+38,w-4,2)
 for(let k=0;k<7;k++){q.fillStyle=rand()<.55?'#bdd9ec11':'#09181924';q.fillRect(l+rand()*48,j+rand()*37,rand()*16,rand()*3)}
 }
 }
 function haze(x,y,r,c){let g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,c);g.addColorStop(1,'transparent');q.fillStyle=g;q.fillRect(x-r,y-r,r*2,r*2)}
 for(let i=0;i<350;i++)haze(rand()*W,rand()*H,rand()*210,rand()<.6?'#07152260':'#adc2b322')
 q.save();q.translate(W/2,H/2);q.strokeStyle='#dceebe82'
 for(let r of [209,219,262,265,337,345]){q.lineWidth=r===219?5:2;q.beginPath();q.arc(0,0,r,0,tau);q.stroke()}
 for(let i=0;i<32;i++){
 q.rotate(tau/32)
 q.lineWidth=1.8;q.strokeRect(-1,267,2,13)
 q.beginPath();q.moveTo(-20,282);q.quadraticCurveTo(0,290,0,334);q.quadraticCurveTo(0,290,20,282);q.stroke()
 if(i%4===0){q.fillStyle='#e9d7a17a';q.font='34px Brush';q.fillText('乾坎艮震巽离坤兑'[i/4],-16,252)}
 }
 q.restore()
 for(let j=0;j<2;j++)for(let k of [0,1,2,3]){
 q.lineWidth=k===1?7:2;q.strokeStyle=k===1?'#3c211e':'#deaf77aa'
 let c=30+k*7+j*13;q.strokeRect(c,c,W-2*c,H-2*c)
 }
 for(let i=0;i<12600;i++){
 let x=rand()*W,y=rand()*H
 if(Math.min(x,W-x,y,H-y)>rand()*295&&rand()<.96)continue
 q.save();q.translate(x,y);q.rotate(rand()*6)
 q.fillStyle=['#ffd4b7a0','#cb5341cb','#cfa67080','#23112d73'][i%4]
 q.beginPath();q.ellipse(0,0,rand()*7,rand()*3,0,0,tau);q.fill();q.restore()
 }
 for(let i=0;i<18;i++)haze(64+i*114,i%2?42:H-42,192,'#fc703b8c')
 haze(820,370,640,'#87c9de50')
 let data=q.getImageData(0,0,W,H)
 for(let i=0;i<data.data.length;i+=4){let v=(rand()-.5)*18;for(let j=0;j<3;j++)data.data[i+j]+=v}
 q.putImageData(data,0,0)
 if(n===4){
 q.fillStyle='#cde9ff80';q.fillRect(0,0,W,H)
 for(let i=0;i<130;i++){
 q.strokeStyle='#ffffff6b';q.lineWidth=rand()*2;let x=rand()*W,y=rand()*H
 q.beginPath();q.moveTo(x,y);for(let j=0;j<9;j++)q.lineTo(x+=rand()*60-20,y+=rand()*52-23);q.stroke()
 }
 }
 if(n===2){
 for(let i=0;i<400;i++){
 let x=rand()*W,y=rand()*H
 q.strokeStyle='#beffff26';q.lineWidth=rand()*3;q.beginPath();q.ellipse(x,y,rand()*140,rand()*16,0,0,tau);q.stroke()
 }
 }
 if(n===1){
 for(let j=0;j<40;j++){
 let h=H/40,y=j*h
 q.fillStyle='hsl(24 34% '+(18+rand()*16)+'%)';q.fillRect(0,y+1,W,h-2)
 for(let i=0;i<190;i++){q.fillStyle=i%3?'#d9ae7326':'#2613204d';q.fillRect(rand()*W,rand()*h+y,rand()*190,rand()*1.8)}
 for(let i=0;i<8;i++){
 let x=i*256+j%2*128;q.fillStyle='#100b1499';q.fillRect(x,y,3,h)
 for(let s of [-1,1]){q.beginPath();q.arc(x+12*s,y+h*.5,3,0,tau);q.fillStyle='#938068';q.fill()}
 }
 if(j%6===2){q.fillStyle='#f3d79388';q.fillRect(0,y,W,3)}
 if(j===1||j===37){q.fillStyle='#771d1cd1';q.fillRect(0,y,W,64)}
 if(j%7===0)for(let i=0;i<14;i++){let x=i*146;q.strokeStyle='#ccbc8f7a';q.lineWidth=4;q.beginPath();q.moveTo(x,y);q.lineTo(x+19,y+18);q.lineTo(x,y+36);q.stroke()}
 }
 }
 // Floor paintings and materials are part of each chapter, underneath the actors.
 if(n>=2){
 q.save();q.lineWidth=3
 function stroke(x,y,X,Y,c,w=2){
 q.strokeStyle=c;q.lineWidth=w;q.beginPath();q.moveTo(x,y);q.lineTo(X,Y);q.stroke()
 }
 function disc(x,y,r,c){
 q.beginPath();q.arc(x,y,r,0,tau);q.fillStyle=c;q.fill()
 }
 if(n===2||n===7){
 q.fillStyle=n===2?'#0931346b':'#07527088';q.fillRect(0,0,W,H)
 for(let i=0;i<1450;i++){
 let x=rand()*W,y=rand()*H,k=rand()*88
 q.beginPath();q.moveTo(x-k,y);q.quadraticCurveTo(x,y-14*rand(),x+k,y)
 q.strokeStyle=rand()<.5?'#a3fff638':'#0a162c44';q.lineWidth=rand()*3.3;q.stroke()
 }
 if(n===7)for(let i=0;i<190;i++){
 let j=i%20,x=j*118+sin(i*89)*27,y=(i%2?1:-1)*rand()*125+((j+i)%3===0?120:1100)
 q.strokeStyle='#b8e9e576'
 for(let r=8;r<65;r+=8){q.beginPath();q.arc(x,y,r,PI,tau);q.stroke()}
 }
 }
 if(n===3){
 q.fillStyle='#a8754585';q.fillRect(0,0,W,H)
 for(let i=0;i<380;i++){
 let x=rand()*W,y=rand()*H
 stroke(x,y,x+rand()*174,y-35*rand(),'#f8cc9131',rand()*3)
 }
 for(let x of [380,1024,1668]){
 for(let k of [-1,1]){
 stroke(x+k*106,0,x+k*106,H,'#421b2077',13)
 for(let i=0;i<14;i++)stroke(x,67+i*96,x+70*k,23+i*96,'#8f341c77',19)
 }
 }
 }
 if(n===4){
 for(let i=0;i<52;i++){let x=rand()*W,y=rand()*H,d=rand()*6
 for(let j=0;j<11;j++){
 let X=x+cos(d)*rand()*65,Y=y+sin(d)*rand()*90;stroke(x,y,X,Y,'#17436966',3);stroke(x-3,y-3,X-3,Y-3,'#cdffffc4')
 d+=rand()-.5;x=X;y=Y
 }}
 }
 if(n===5||n===11){
 q.fillStyle='#100d31a1';q.fillRect(0,0,W,H)
 let x=n===5?690:1024,y=n===5?420:640
 haze(x,y,700,'#adccfb78');disc(x,y,277,'#f1deaa94')
 if(n===5)disc(x+86,y-62,268,'#332748')
 for(let i=0;i<160;i++){
 let x=rand()*W,y=rand()*H
 stroke(x,y,x+rand()*420,y,'#d1f4fc3d',rand()*4)
 }
 }
 if(n===6){
 for(let i=0;i<820;i++){
 let x=rand()*W,y=rand()*H
 if(Math.abs(y-H*.5-220*sin(x*.007))<195)continue
 haze(x,y,rand()*116,'#3156286c')
 q.save();q.translate(x,y);q.rotate(rand()*6)
 for(let j=0;j<7;j++){
 q.rotate(tau/7);q.fillStyle=['#aacc7961','#7db16666','#4e7e62a8'][i%3]
 q.beginPath();q.ellipse(0,17,6,rand()*27,0,0,tau);q.fill()
 }
 if(i%6===0)disc(0,0,8,'#f1c376ba')
 q.restore()
 }
 }
 if(n===8||n===11){
 if(n===8){q.fillStyle='#281332b3';q.fillRect(0,0,W,H)}
 for(let j=0;j<35;j++){
 let x=rand()*W,y=rand()*H
 for(let k=0;k<8;k++){
 let X=x+rand()*252-120,Y=y+rand()*240-120
 stroke(x,y,X,Y,'#eed9e652');disc(x,y,rand()*5,'#f0ddefb8')
 x=X;y=Y
 }
 }
 }
 if(n===9){
 for(let j=0;j<3;j++){
 let y=j*392+246
 q.fillStyle='#7f221db3';q.fillRect(0,y-86,W,172)
 for(let k of [-1,1]){
 stroke(0,y+k*73,W,y+k*73,'#e8be7a78',5)
 for(let x=0;x<W;x+=80)stroke(x,y+57*k,x+31,y+24*k,'#e8be7a56',7)
 }
 }
 }
 if(n===10){
 q.fillStyle='#331012aa';q.fillRect(0,0,W,H)
 for(let j=0;j<16;j++){
 let x=W/2,y=H/2,a=j*PI/8
 for(let k=0;k<25;k++){
 let X=x+77*cos(a)+rand()*55-28,Y=y+77*sin(a)+rand()*47-24
 stroke(x,y,X,Y,'#8e241566',23);stroke(x,y,X,Y,'#ff5e188c',7);stroke(x,y,X,Y,'#efb95d9c',1.5)
 x=X;y=Y
 }
 }
 }
 q.restore()
 }
 let t=new T.CanvasTexture(a);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t
}
function roof(m,x,y,z,w,d){
 let tile=0x264057
 for(let s of [-1,1]){
 function pos(u,v){
 return [x+u*w*(.76+.24*v),y+w*(.43*(1-v)**2+.175*v*Math.pow(u,6)),z+v*s*d,1-.25*v]
 }
 for(let j=0;j<5;j++){
 for(let i=-12;i<12;i++){
 let a=i/12,b=(i+1)/12,p=j/5,q=p+.2
 m.quad(pos(a,p),pos(a,q),pos(b,q),pos(b,p),tile,.8+rand()*.45)
 if(j===4)m.beam(pos(a,q).slice(0,3),pos(b,q).slice(0,3),.095,0x539197,5)
 if(i%2===0)m.beam(pos(a,p).slice(0,3),pos(a,q).slice(0,3),.046,0x5e7682,4)
 }
 }
 m.beam([x-.83*w,y+.43*w,z],[x+.83*w,y+.43*w,z],.115,0x48646d)
 m.beam([x+.76*s*w,y+.43*w,z],[x+.95*s*w,y+.58*w,z],.12,gold,6,.012)
 }
}
function pavilion(m,x,y,z,w,n){
 for(let j=0;j<n;j++){
 let h=w*.68
 m.box(x,y+.5*h,z,w*1.24,h,w*.89,wood)
 for(let i=-2;i<=2;i++){
 m.box(x+i*w*.242,y+.52*h,z+w*.453,w*.2,h*.62,.06,0xff9a47,1.7)
 for(let k of [-1,0,1])m.box(x+i*w*.242+w*.054*k,y+.52*h,z+w*.48,.026,h*.63,.03,wood)
 }
 for(let i of [-1,1]){
 for(let k of [-1,1])m.beam([x+i*w*.7,y,z+k*w*.49],[x+i*w*.7,y+h,z+k*w*.49],w*.045,red)
 fireLamp(m,x+i*w*.74,y+h*.65,z+w*.6,w*.07)
 }
 m.box(x,y+h*.91,z,w*1.88,h*.22,w*1.22,wood)
 m.box(x,y+h*.92,z,w*1.91,.06,w*1.25,gold)
 roof(m,x,y+h,z,w,w*.7)
 y+=h+w*.24;w*=.83
 }
 m.lat(x,y,z,[[0,.24],[.6,.21],[1.5,0]],gold)
}
function tree(m,x,y,z,h,c){
 let a=x+rand()*1.7-1,b=z+rand()-.5
 m.beam([x,y,z],[a,y+h*.6,b],h*.079,0x36212b,9,h*.046)
 for(let i=0;i<7;i++){
 let t=i*2.4,d=h*(.17+rand()*.32),u=a+cos(t)*d,v=b+sin(t)*d,l=y+h*(.82+rand()*.31)
 let p=[a+cos(t)*d*.66,l-.15*h,b+sin(t)*d*.6]
 m.beam([a,y+h*.58,b],p,h*.046,0x38202a,6,h*.018)
 m.beam(p,[u,l,v],h*.023,0x38202a,6,.028)
 for(let j=0;j<9;j++){
 let f=h*(.065+rand()*.11)
 let X=u+(rand()-.5)*h*.42,Y=l+(rand()-.5)*h*.21,Z=v+(rand()-.5)*h*.38
 m.orb(X,Y,Z,f*1.24,f*.6,f,c,8,.42+.35*rand())
 for(let s=0;s<56;s++){
 let a=rand()*tau,b=rand()*3.1,r=f*(.87+rand()*.43),p=X+r*1.2*sin(a)*sin(b),q=Y+.62*r*cos(b),w=Z+r*cos(a)*sin(b),e=(.04+rand()*.19)*f
 m.tri([p-e,q,w],[p+e,q+e*.65,w-e],[p+rand()*e,q+e*1.1,w+e],rand()<.12?0xffccb5:c,.88+.67*cos(b)+rand()*.42)
 }
 }
 }
}
function bronzeMirror(m,x,y,z,r){
 m.orb(x,y,z,r,r,.14,0x5ad9d3,32)
 for(let i=0;i<48;i++){
 let p=k=>[x+r*cos(k*tau/48),y+r*sin(k*tau/48),z+.08]
 m.beam(p(i),p(i+1),.115,gold,7)
 if(i%4===0)m.orb(...p(i),.17,.17,.17,red,7)
 }
}
function world(n,lamps){
 seed=84+n
 let m=new Carve(),leaf=[0xde576f,0xd66624,0x42b0ad,0xc79745,0xe0f2ff,0xa972ae,0x83be5f,0x1d9595,0xef858f,0xeeb631,0xd84519,0xe1e0cb][n]
 for(let i=0;i<70;i++){
 let x=rand()*140-70,z=-26-rand()*34,h=6+rand()*22
 m.lat(x,-4,z,[[0,14],[h*.54,7,1,1],[h*.8,4.8,1,-1],[h,1,1,-2],[h+.1,0,1,-2]],0x2b5364,9)
 }
 for(let i=-5;i<=5;i++){
 let w=2.6+rand()*2
 pavilion(m,i*7,-1,-18-rand()*6,w,i===0?4:1+floorRand(3))
 if(i%2)tree(m,i*7+3,-1,-14,4+rand()*4,leaf)
 }
 for(let i of [-1,1]){
 m.box(i*16,-.42,0,.3,.94,20,wood)
 m.box(0,-.42,i*10,32,.94,.3,wood)
 for(let j=-8;j<=8;j++){
 let x=j*2,z=i*9.86
 if(n!==1){m.box(x,.38,z,.21,.86,.22,red);m.orb(x,.87,z,.16,.19,.16,gold,6)}
 if(j%2===0&&n!==1){
 m.beam([x,0,z],[x,2.12,z],.06,wood);fireLamp(m,x,1.77,z,.34);lamps.push([x,1.77,z])
 }
 if(j<8&&n!==1)for(let h of [.26,.61])m.box(x+1,h,z,2,.09,.13,wood)
 }
 for(let j=-4;j<=4;j++){
 let x=i*15.9,z=j*2
 m.box(x,.35,z,.27,.8,.27,red)
 m.box(x,.54,z,.12,.12,2,wood)
 if(j%2===0){fireLamp(m,x,1.22,z,.32);lamps.push([x,1.22,z])}
 }
 for(let j=-10;j<=10;j++){
 let x=i*(17+.48*rand()),z=j*1.18
 m.orb(x,-.43,z,1+rand(),.71+rand()*.51,1.47,0x293e48,10)
 for(let k=0;k<12;k++){
 let u=x+rand()-.5,v=z+.52-rand()
 m.beam([u,.24,v],[u+rand()-.5,1+rand()*1.6,v+rand()-.5],.094,k%2?leaf:0x257569,4,.003)
 }
 if(j%4===0)fireLamp(m,x,2.3,z,.48)
 }
 for(let j=-2;j<=2;j++){
 if(j%2===0)tree(m,i*(18+rand()),-1,j*5,4+rand()*3,leaf)
 else pavilion(m,i*21,-1,j*6,3.2,2)
 }
 tree(m,i*10,0,-12,4.6,leaf)
 }
 if(n===11){
 for(let i=-4;i<=4;i++){
 let x=i*4
 m.lat(x,0,-11,[[0,.97],[4,.68],[5,.91],[5.3,0]],0x203249,8)
 m.orb(x,5.5,-11,.49,.76,.49,0x97e9ff,12,3)
 }
 }
 if(n===10){
 for(let i=-4;i<=4;i++){
 let x=i*4,h=rand()*4+2
 m.lat(x,0,-11,[[0,1.6],[h,.9],[h+.12,1.1],[h+.42,1.1]],0x4a3439)
 m.orb(x,h,-11,.94,1.4,.94,0xff4412,10,4)
 }
 }
 if(n===9){
 for(let j of [-1,1])for(let i=-5;i<=5;i++){
 let x=i*3,z=j*10.35
 m.box(x,.55,z,2.6,1,1.15,wood)
 for(let k of [-1,1])m.beam([x+k,0,z],[x+k,2,z],.084,red)
 for(let k=0;k<9;k++)m.box(x-1.2+k*.3,2.2,z,.31,.1,1.7,k%2?bone:red)
 for(let k=0;k<10;k++)m.orb(x+rand()*2-1,1.2,z+rand()-.5,.18,.19,.18,k%3?gold:red)
 }
 }
 if(n===8){
 for(let i=0;i<19;i++){
 let x=-18+i*2,y=rand()*4+3
 m.lat(x,y,-13,[[-2,0],[0,1],[.35,1.5],[.37,0]],0x533450,8)
 tree(m,x,y+.37,-13,1.4+rand()*2,leaf)
 }
 }
 if(n===7){
 for(let i=0;i<40;i++){
 let h=1+rand()*3.9,x=rand()*38-19
 m.lat(x,-.4,-12,[[0,1.4],[h*.46,1],[h*.83,.64,1,.8],[h,0,1,1.5]],0x239caa,8)
 for(let k=0;k<10;k++)m.orb(x+1+rand(),h-rand()*.7,-12+rand(),.24,.16,.23,0xadebf4,5)
 }
 }
 if(n===6){
 for(let i=0;i<920;i++){
 let x=rand()*32-16,z=(rand()>.5?-1:1)*(9.1+rand()*2)
 m.beam([x,0,z],[x+rand()-.5,rand()*1.38,z+.3],.093,i%2?0x71ba61:0x244924,4,.004)
 }
 }
 if(n===5){
 m.orb(0,6,-16,5,5,1,0xffdfb1,40,3)
 for(let i of [-1,1])pavilion(m,i*11,-1,-13,3,5)
 }
 if(n===4){
 for(let i=0;i<96;i++){
 let u=rand()*34-17,v=rand()*5+1
 m.lat(u,-.5,-11-rand()*3,[[0,1],[v*.72,.69],[v,0,1,rand()-.5]],i%2?0x99d6e5:0xe7f9fa,5)
 }
 }
 if(n===3){
 for(let i=-8;i<=8;i++){
 m.box(i*2,1,-10.5,2,3,1,0x915948)
 m.box(i*2,2.8,-10.5,1.25,.6,1,0xb69368)
 if(i%4===0)pavilion(m,i*2,2,-11,2.8,2)
 }
 }
 if(n===2)for(let x of [-12,-6,0,6,12]){
 bronzeMirror(m,x,2,-10.7,x===0?3.9:2.3)
 m.box(x,.45,-10.5,4,1,.94,0x265758)
 }
 for(let j=0;j<60;j++){
 let x=rand()*50-25,z=-(10+rand()*12)
 m.orb(x,-.87,z,1+rand()*1.4,.9+rand(),1.32,0x273e48,7)
 }
 for(let i=-4;i<4;i++){
 for(let k=0;k<8;k++){
 let x=i*5+k*.625,h=j=>4.8-1.38*sin(j*PI/8)+.7*cos(i)
 m.beam([x,h(k),-11],[x+.625,h(k+1),-11],.021,wood,4)
 if(k%3===0){fireLamp(m,x,h(k)-.39,-11,.24);lamps.push([x,h(k)-.39,-11])}
 }
 }
 return m.geo()
}
function floorRand(n){return Math.floor(rand()*n)}
export async function renderer(canvas,gl){
 let type='module'
 let t=await /*again*/__again(()=>import('./lib/three.'+type+'.js')/*again*/)
 init(t)
 let r=gl?new T.WebGLRenderer({canvas,powerPreference:'high-performance',antialias:devicePixelRatio<2&&!matchMedia('(pointer:coarse)').matches,alpha:false}):new T.WebGPURenderer({canvas,antialias:true})
 if(!gl)await r.init()
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.25
 let scene=new T.Scene(),camera=new T.PerspectiveCamera(43,1,.14,112)
 let mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 let player=new T.Mesh(hero(),mat.clone());scene.add(player)
 // Preserve depth at crossings. Only an aqua ghost shows through the occluder.
 player.material.transparent=true;player.material.forceSinglePass=true;player.renderOrder=12
 let ghost=new T.Mesh(player.geometry,new T.MeshBasicMaterial({transparent:true,depthWrite:false,depthFunc:T.GreaterDepth,opacity:.26,color:0x5bfbea,toneMapped:false,fog:false}))
 ghost.renderOrder=10;player.add(ghost)
 let rim=new T.Mesh(player.geometry,new T.MeshBasicMaterial({transparent:true,depthTest:true,depthWrite:false,side:T.DoubleSide,toneMapped:false,fog:false,color:0x88fffa}))
 rim.material.forceSinglePass=true;rim.renderOrder=11;rim.scale.set(1.075,1.075,1.075);rim.position.y=-.083;player.add(rim)
 let crowd=[],shades=[]
 function batch(geo,m,n){let a=new T.InstancedMesh(geo,m,n);a.frustumCulled=false;a.count=0;scene.add(a);return a}
 const kings=troupe(T,scene,matchMedia('(pointer:coarse)').matches?1.6:1)
 for(let i=0;i<24;i++)crowd.push(batch(spirit(i%6,i>=18?4:i>=12?3:i>=6?2:0),mat,i<6?550:i<18?4:550))
 for(let k=0;k<2;k++)for(let phase=2;phase<=3;phase++)crowd.push(batch(spirit(k,2,phase),mat,3))
 // A spirit on fire swaps to an ember copy of itself: same carving, painted by its own light and dark from oxblood to flame.

 function ember(geo){
 const a=geo.clone(),c=a.attributes.color.array,y=a.attributes.position.array,o=new Float32Array(c.length)
 const ramp=[[.42,.03,.01],[1,.2,.02],[1,.52,.06],[1,.93,.55]].map(p=>p.map(x=>x**1.5))
 for(let i=0;i<c.length;i+=3){
 let f=Math.min(2.999,Math.max(0,(c[i]*.35+c[i+1]*.5+c[i+2]*.15)*2.1+y[i+1]*1.15)),k=Math.floor(f);f-=k
 for(let j=0;j<3;j++)o[i+j]=ramp[k][j]*(1-f)+ramp[k+1][j]*f
 }
 a.setAttribute('color',new T.BufferAttribute(o,3));return a
 }
 const blaze=new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,toneMapped:false,fog:false}),burning=[]
 for(let i=0;i<6;i++)burning.push(batch(ember(crowd[i].geometry),blaze,550))
 // One small batch each: a handful are ever on stage together.
 const odd={};for(const k of ['bomb','door','thief','gong','head','joint'])odd[k]=batch(oddity(k),mat,k==='joint'?24:40)
 const stolen=new Carve();fireLamp(stolen,0,0,0,.36);const loot=batch(stolen.geo(),mat,4)
 let satellite=new Carve();fireLamp(satellite,0,.96,0,.65)
 let moons=batch(satellite.geo(),mat,6)
 let plate=new T.Mesh(new T.PlaneGeometry(32,20),new T.MeshStandardMaterial({roughness:.56}))
 plate.rotation.x=-PI/2;scene.add(plate)
 let sky=new T.Mesh(new T.SphereGeometry(92,48,32),new T.MeshBasicMaterial({side:T.BackSide,fog:false}))
 scene.add(sky)
 let cloth=patterns(T)
 let base,season=-1
 const lampPole=new Carve()
 lampPole.beam([0,0,0],[0,2.12,0],.06,wood);fireLamp(lampPole,0,1.77,0,.34)
 for(let i=0;i<2;i++){
 lampPole.box(2*i,.38,0,.21,.86,.22,red);lampPole.orb(2*i,.87,0,.16,.19,.16,gold,6)
 for(let h of [.26,.61])lampPole.box(2*i+1,h,0,2,.09,.13,wood)
 }
 let roadside=batch(lampPole.geo(),mat,20),bobbing=[]
 let water=new T.Mesh(new T.PlaneGeometry(148,130),new T.MeshBasicMaterial({map:cloth.river,transparent:true,depthWrite:false,opacity:.88,toneMapped:false}))
 water.position.y=-.44;water.rotation.x=-PI/2;scene.add(water)
 // Night one, second ground: the river comes up over both long edges of the ferry.
 const shore=document.createElement('canvas');shore.width=2048;shore.height=372
 {const q=shore.getContext('2d'),W=2048,H=372,edge=x=>26+9*sin(x*.0123*4)+6*sin(x*tau*7/W)+4*sin(x*tau*19/W)
 const run=(o,w,c)=>{q.strokeStyle=c;q.lineWidth=w;q.beginPath();for(let x=0;x<=W;x+=6)q.lineTo(x,edge(x%W)+o);q.stroke()}
 const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#2f9fb4b0');g.addColorStop(.3,'#14607fd8');g.addColorStop(1,'#0b3550f2')
 q.fillStyle=g;q.beginPath();q.moveTo(0,H);for(let x=0;x<=W;x+=6)q.lineTo(x,edge(x%W));q.lineTo(W,H);q.fill()
 run(0,9,'#e9fffbd0');run(13,3,'#bff4f388');run(27,2,'#a5ebf055')
 seed=77;for(let i=0;i<300;i++){const x=rand()*W,y=60+rand()*(H-70),k=20+rand()*60;q.strokeStyle=i%4?'#7fd9e436':'#e2fff866';q.lineWidth=1+rand()*3;q.beginPath();q.moveTo(x-k,y);q.quadraticCurveTo(x,y-12*rand(),x+k,y);q.stroke()}}
 const tideMap=new T.CanvasTexture(shore);tideMap.colorSpace=T.SRGBColorSpace;tideMap.wrapS=T.RepeatWrapping
 const tide=[-1,1].map(i=>{let m=new T.Mesh(new T.PlaneGeometry(32,5.9),new T.MeshBasicMaterial({map:tideMap,transparent:true,depthWrite:false,opacity:0,side:T.DoubleSide,toneMapped:false}));m.rotation.x=-PI/2;m.scale.y=-i*-1;m.position.set(0,.016,i*7.05);m.visible=false;scene.add(m);return m})
 let light=new T.DirectionalLight(0xffdeaf,2.65);light.position.set(-12,14,-9);scene.add(light)
 scene.add(new T.HemisphereLight(0xb4d7ff,0x7b5988,1.29))
 let lantern=new T.PointLight(0xff7534,14,5.5);scene.add(lantern)
 let glow=new T.PointLight(0xff4e17,10,7);scene.add(glow)
 let shadow=document.createElement('canvas');shadow.width=shadow.height=64;let q=shadow.getContext('2d')
 let grad=q.createRadialGradient(32,32,0,32,32,32);grad.addColorStop(0,'#100a1bed');grad.addColorStop(.5,'#100e2278');grad.addColorStop(1,'#100b2100')
 q.fillStyle=grad;q.fillRect(0,0,64,64)
 let sm=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:new T.CanvasTexture(shadow)})
 let shade=batch(new T.PlaneGeometry(1,1).rotateX(-PI/2),sm,780)
 let props=new Carve();props.lat(0,0,0,[[0,.43],[.18,.43],[.32,.21],[1.28,.12]],wood)
 fireLamp(props,0,1.46,0,.41)
 let post=batch(props.geo(),mat,32)
 let obj=new T.Object3D(),v=new T.Vector3(),color=new T.Color()
 let last=-1,scenery,lamps=[],W,H
 // Repack the large static mesh spatially. A chase camera sees only one or two gallery walls.
 function chunks(source){
 let group=new T.Group(),bins=new Map(),a=source.attributes.position.array,c=source.attributes.color.array
 for(let i=0;i<a.length;i+=9){
 let x=a[i],z=a[i+2],key=z< -15?-1:Math.floor((z+24)/9)*24+Math.floor((x+40)/9)
 if(!bins.has(key))bins.set(key,new Carve())
 let bin=bins.get(key)
 for(let j=i;j<i+9;j++){bin.p.push(a[j]);bin.c.push(c[j])}
 }
 source.dispose()
 for(let b of bins.values()){let mesh=new T.Mesh(b.geo(),mat);group.add(mesh);mesh.userData.far=b.p[2]<-15}
 return group
 }
 function place(a,x,y,z,s,yaw=0,t=0,h=1,c=null){
 obj.position.set(x,y,z);obj.rotation.set(0,yaw,t,'YXZ');obj.scale.set(s,s*h,s)
 obj.updateMatrix();if(c)a.setColorAt(a.count,c);a.setMatrixAt(a.count++,obj.matrix)
 }
 function project(x,y,z){
 v.set(x,y,z).project(camera);return [(1+v.x)*W*.5,(1-v.y)*H*.5,v.z]
 }
 function setNight(n){
 if(last===n)return
 last=n;lamps=[]
 if(scenery){scene.remove(scenery);scenery.children.forEach(m=>m.geometry.dispose());plate.material.map.dispose()}
 scenery=chunks(world(n,lamps));scene.add(scenery)
 plate.material.map=surface(n);plate.material.needsUpdate=true
 base=n===0?plate.material.map.image:null;season=-1;bobbing=[]
 if(n===1)for(let i=0;i<18;i++){
 let p=[0,1.77,i%2?9.86:-9.86];lamps.push(p);bobbing.push(p)
 }
 let fog=[0x406880,0xd07c52,0x436f78,0xc89560,0x829fb0,0x675881,0x618067,0x296e85,0x815672,0xb25445,0x8b3f2b,0x405875][n]
 scene.fog=new T.FogExp2(fog,.025)
 sky.material.color.set(fog)
 }
 let silk=new Carve()
 for(let i=0;i<25;i++){
 let w=.44-.015*i
 silk.quad([-w,0,-i*.16],[w,0,-i*.16],[w,0,-(i+1)*.16],[-w,0,-(i+1)*.16],i%5===0?gold:red)
 }
 let sash=new T.Mesh(silk.geo(),mat);sash.frustumCulled=false;scene.add(sash)
 let cart=new Carve()
 cart.box(0,.63,0,2.6,.28,1.41,wood);cart.box(0,1.2,0,2,1.1,1.15,red)
 for(let i of [-1,1]){
 cart.box(0,1.35,.59*i,1.8,.62,.08,0xffc567,2)
 for(let j=-4;j<=4;j++)cart.box(j*.21,1.35,.65*i,.05,.8,.06,wood)
 for(let j of [-1,1]){cart.orb(j*.85,.42,i*.7,.45,.45,.12,black);cart.orb(j*.85,.42,i*.8,.2,.2,.09,gold)}
 cart.beam([1,.7,.54*i],[2.6,.9,.54*i],.056,wood)
 }
 roof(cart,0,1.81,0,1.36,.85)
 let wagon=batch(cart.geo(),mat,3),panel=new Carve()
 panel.box(0,.52,0,.38,.82,1,wood)
 for(let j of [-1,1])panel.beam([j*.19,.24,-.48],[j*.19,.88,.48],.055,bone)
 panel.lat(0,0,0,[[.9,.19],[1.55,0]],red)
 let fence=batch(panel.geo(),mat,30)
 let mirror=new Carve();bronzeMirror(mirror,0,.96,0,.92)
 let looking=batch(mirror.geo(),mat,4)
 let pot=new Carve()
 pot.lat(0,0,0,[[0,.76],[.54,1],[1.17,.67],[1.27,.75],[1.32,.63]],0x648578)
 pot.orb(0,1.24,0,.61,.06,.61,0x66ff9c,14,2)
 for(let i of [-1,1])pot.orb(i*.92,.81,0,.25,.21,.19,gold)
 let cauldron=batch(pot.geo(),mat,2)
 let reef=new Carve()
 reef.lat(0,0,0,[[0,1],[.04,.92],[.065,.8],[.07,0]],0x82afa6,13)
 let rocks=batch(reef.geo(),mat,4)
 let sphere=new Carve();sphere.orb(0,1.3,0,.83,.83,.83,0x54203e,16)
 for(let i=0;i<18;i++)sphere.orb(cos(i*.349)*1.13,1.3+.55*sin(i*.349),sin(i*.349),.1,.1,.1,gold,6,2)
 let stars=batch(sphere.geo(),mat,4)
 let soul=new Carve();soul.lat(0,0,0,[[.03,.23],[.62,.17],[.71,0]],0x80f3e1);soul.orb(0,.81,0,.28,.28,.28,bone,9,2)
 let train=batch(soul.geo(),mat,10)
 // Reject only complete offscreen instances. Controls and hit tests still see
 // the full crowd. Include raised weapons and projected foot shadows.
 const view=new T.Frustum(),projection=new T.Matrix4(),bounds=new T.Sphere()
 const widths=[.91,.95,1.1,1.25,1.02,1.08],heights=[.84,1,1.27,1.06,1.14,.89]
 const float=new Carve()
 float.lat(0,0,0,[[0,.15],[.18,.49],[.19,.2],[.22,0]],0x9f3545,8)
 float.lat(0,0,0,[[.19,.16],[.34,.15],[.67,.22],[.68,0]],0xff9a42,6,1)
 float.orb(0,.64,0,.12,.19,.12,0xffd988,7,4)
 let floats=batch(float.geo(),mat,150)
 // Festival procession: twin floating lotus gates and fire skiffs with silk sails.
 let lotus=new Carve(),skiff=new Carve()
 for(let i=0;i<12;i++){
 let u=i*tau/12,x=cos(u),z=sin(u)
 lotus.beam([0,.18,0],[x*.7,.31,z*.7],.16,0x129c98,8,.26)
 lotus.beam([x*.7,.31,z*.7],[x*1.12,.64,z*1.12],.26,0xacfff3,8,.025)
 lotus.beam([x*.34,.21,z*.34],[x*.59,1.02,z*.59],.17,0x58d9ec,8,.014)
 }
 lotus.orb(0,.86,0,.36,.46,.36,0xffe499,15,2)
 for(let j=-1;j<=1;j++){
 skiff.beam([j*.9,.42,.05],[j*1.56,.96,.05],.37,wood,8,.068)
 skiff.beam([j*.9,.53,0],[j*1.56,1.04,0],.12,gold,8,.035)
 }
 skiff.box(0,.39,0,1.95,.42,.75,red)
 skiff.beam([0,.49,0],[0,2.67,0],.054,gold)
 fireLamp(skiff,.94,.97,0,.34)
 for(let j=0;j<10;j++){
 let a=j*.13,b=a+.13
 let v=(t,k)=>[k*(.74-t*.21),.95+t,.14+.21*sin(t*2.45)]
 skiff.quad(v(a,1),v(a,-1),v(b,-1),v(b,1),j%4?0xd62d16:gold)
 }
 let boats=batch(skiff.geo(),mat,10),flowers=batch(lotus.geo(),mat,12)
 let marks=seals(T,batch)
 let all=[...Object.values(odd),loot,boats,flowers,roadside,floats,moons,...marks.meshes,shade,...crowd,...burning,post,wagon,fence,looking,cauldron,rocks,stars,train]
 function draw(g,time,title,shake,cb){
 ghost.visible=rim.visible=!title&&!(g.n===11&&g.stage)
 setNight(g.n)
 let t=title?time:g.t;scene.fog.density=title?.044:.021
 for(let m of scenery.children)if(m.userData.far)m.visible=title||g.z<0
 let zf=Math.min(1.78,Math.max(1,1.49/camera.aspect))
 if(title){
 camera.position.set(-4.3+sin(t*.19)*1.2,3.15+cos(t*.24)*.52,7.8)
 if(camera.aspect<1){camera.position.set(-4.5+sin(t*.14)*.6,3.85,10.3);camera.lookAt(-.38,1.13,0)}else camera.lookAt(-1.64,1.87,-1.24)
 }else{
 let a=g.x*.72,b=g.z*.54
 let bend=g.n<2?.74+.58*cos(t*.034):.3
 camera.position.set(a+shake,(14.84-bend)*zf,(12.3+bend*1.12)*zf+b)
 camera.lookAt(a,0,b-.25+shake)
 }
 camera.updateMatrixWorld()
 view.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 player.position.set(g.x,title?.04:.06+absSin(t*12)*.065,g.z)
 player.rotation.set(g.run?.2:0,title?-.68:Math.atan2(g.dx,g.dz),g.hit?sin(t*45)*.21:sin(t*7)*.036,'YXZ')
 player.scale.setScalar(title?1.12:1.25)
 let attr=sash.geometry.attributes.position
 for(let i=0;i<attr.count;i++){
 let f=-attr.getZ(i)/4,j=sin(t*4-f*7),s=(i%6===0||i%6===3||i%6===5?-1:1)
 attr.setX(i,s*(.19-.147*f)+f*(.49*j+.46));attr.setY(i,1.28+(.49*j-.32)*f+s*.04)
 }
 attr.needsUpdate=true;sash.geometry.computeVertexNormals()
 sash.position.copy(player.position);sash.position.z-=title?.45:0;sash.rotation.y=title?1.24:player.rotation.y
 sash.scale.z=title?1.36:.63+g.run*3
 
 lantern.position.set(g.x+.46,1.55,g.z+.42);lantern.intensity=g.dark?1:17+sin(11*t)*2+g.run*46+40*(g.dusk||0)
 glow.position.set(g.x-3,1.2,g.z-3);glow.intensity=title?26:4
 for(let a of all)a.count=0
 kings.clear(t)
 if(!title)marks.draw(g,cb)
 const lane=!title&&g.lane||0,ground=plate.material.map
 // The bridge: planks narrow to a strip and the river shows on both sides.
 plate.scale.y=lane?(lane+.65)/10:1;ground.repeat.y=plate.scale.y;ground.offset.y=(1-plate.scale.y)/2
 for(let m of tide){m.visible=!title&&g.flood>0;m.material.opacity=.9*(g.flood||0);m.position.z=Math.sign(m.position.z)*(7.05+(1-(g.flood||0))*4+.12*sin(t*1.3))}tideMap.offset.x=t*.006
 {const k=title?0:g.dusk||0;light.intensity=2.65-2*k;scene.fog.density+=.02*k}
 cloth.river.offset.x=t*.008;cloth.river.offset.y=.008*sin(t)
 if(g.n===0&&season!==g.phase){
 season=g.phase
 const a=document.createElement('canvas');a.width=base.width;a.height=base.height
 let q=a.getContext('2d');q.drawImage(base,0,0);q.drawImage(cloth.seasons[season].image,0,0,a.width,a.height)
 plate.material.map.image=a;plate.material.map.needsUpdate=true
 }
 if(!title){
 let phase=g.n===1?g.phase:0
 light.color.set(g.n===0?[0xffdeaf,0xb4dbff,0xffac7d][g.phase]:[0xffdeaf,0xbccaff,0xffb08b][phase])
 for(let i=0;i<100;i++){
 let x=((i*3.459+t*(g.n===1?-4:.22))%38+38)%38-19,z=10.48+(i*.617%1)*5.8
 bounds.center.set(x,0,z);bounds.radius=1.2;if(view.intersectsSphere(bounds))place(floats,x,-.39+.08*sin(i+t),z,.5+(i%7)*.13,t*.21+i)
 }
 }else light.color.set(0xffdeaf)
 if(g.n===11&&g.stage){
 let p=g.stage.body
 player.position.set(p.x,0,p.z);sash.position.copy(player.position)
 place(train,g.x,.21,g.z,1.45);lantern.intensity=g.stage.held?46:1
 }
 if(g.n===10&&g.targets.length){
 let p=g.targets[0];place(cauldron,p.x,0,p.z,1.64);glow.position.set(p.x,2.1,p.z);glow.intensity=94
 }
 if(g.n===9)for(let i=1;i<=g.stage?.line;i++){let p=g.trail[i*4];if(p)place(train,p.x,.13,p.z,1)}
 if(g.n===8)for(let p of g.targets)place(stars,p.x,0,p.z,1,t*2)
 if(g.n===7)for(let p of g.targets)place(rocks,p.x,.01,p.z,p.r)
 water.position.y=g.n===7&&g.stage?.high?.12:-.44
 if(g.n===6&&g.stage?.oven)place(cauldron,g.stage.oven.x,0,g.stage.oven.z,1)
 if(g.n===3)for(let p of g.targets)for(let i=-2;i<=2;i++)place(fence,p.x+i,0,8.6,1,PI/2)
 if(g.n===0&&g.phase&&!title){
 let spring=g.phase===1,mesh=spring?flowers:boats
 let a=g.ferry
 if(a&&!a.done){
 place(mesh,a.x,.11+sin(t*4)*.092,a.z,1.17,spring?t*.43:a.side>0?PI:0,sin(t*3)*.058)
 place(shade,a.x,.015,a.z,3.5)
 glow.position.set(a.x,1.54,a.z);glow.intensity=28
 }
 for(let i=0;i<8;i++){
 let x=(t*(spring?.65:1.38)+i*4.8)%38.4-19.2
 place(mesh,x,-.18+.11*sin(i+t*2),-11.3,1.28,spring?t*.25:0,sin(t*2+i)*.08)
 }
 }
 if(g.cart){
 let a=g.cart,t=plate.material.map;t.wrapS=T.RepeatWrapping;t.offset.x=(g.road??g.t)*.139
 for(let [i,p] of bobbing.entries()){
 p[0]=((Math.floor(i/2)*4-(g.road??g.t)*.139*32)%36+36)%36-20
 place(roadside,p[0],0,lane?Math.sign(p[2])*(lane+.5):p[2],1)
 }
 place(wagon,a.x,.04,a.z,1,0,0,1,color.setHex(0xffffff));place(shade,a.x,.017,a.z,3.7)
 if(a.rival)place(wagon,a.rival.x,.05,a.rival.z,1,PI,0,1,color.setRGB(1.5,.34,.3))
 for(let i=-9;i<=9;i++)if(Math.abs(i-a.gate)>1.87&&(!lane||Math.abs(i)<=lane))place(fence,a.wall,.03,i,1)
 }
 place(shade,g.x,.017,g.z,2.32)
 place(shade,g.x+.34,.012,g.z+.36,2.46,.82,0,1)
 for(let e of g.en){
 if(e.odd&&(e.odd!=='door'||e.door)){
 const o=e.odd,hot=e.fuse!=null?1-e.fuse/1.25:0,beat=e.st||o==='drake'?0:sin(t*7+e.id)
 let s={bomb:1.12+hot*.5+.05*hot*sin(t*40),door:e.armor?1.72:1.3,thief:1.5,gong:1.45,drake:e.seg==null?1.75:1.32}[o]
 color.setHex(e.st?0x9fe9ff:0xffffff).multiplyScalar(e.flash?1.9:1.1)
 if(o==='bomb'&&hot)color.setRGB(1.3+hot,1.1+(sin(t*(18+hot*22))>0?1.1:0),.9+(sin(t*(18+hot*22))>0?.9:0))
 if(e.armor)color.set(e.st?0x9fe9ff:0xffc23a).multiplyScalar(e.flash?2.6:1.75)
 if(o==='drake'&&e.seg!=null&&!e.guard)color.setRGB(2.5,1.7+.5*sin(t*9),.8)
 place(o==='drake'?e.seg==null?odd.head:odd.joint:odd[o],e.x,.04+Math.abs(beat)*.1+(o==='drake'?.12+.12*sin(t*4+(e.seg||0)*.8):0),e.z,s,e.a,beat*(o==='door'?.05:.12),1,color)
 if(e.lamp)place(loot,e.x+.75*sin(e.a),1.45,e.z+.75*cos(e.a),1.15)
 place(shade,e.x+.16,.019,e.z+.14,s*1.7)
 continue
 }
 let k=e.type,s=(e.boss?2.73:e.mini?2.9:e.gold?1.75:e.elite?1.27:e.siege?1.8:widths[k])*(.84+(e.id%9)*.043),m=e.st?0:sin(t*(6+k)+e.id*13)
 if(!e.boss){
 bounds.center.set(e.x,.73*s,e.z);bounds.radius=1.62*s
 if(!view.intersectsSphere(bounds))continue
 }
 let f=e.siege?0xffdc39:e.st?0x75ebff:e.wet?0x6ac7ff:0xffffff
 color.set(e.boss?(e.fire?0xffdcc2:0xffffff):f);if(f===0xffffff&&!e.boss)color.setHSL((e.id%7)/7,.39,.87);color.multiplyScalar(e.boss?(e.flash?1.57:1.15):e.flash?2.3:.98)
 if(e.moons)for(let p of e.moons)if(!p.cd)place(moons,p.x,.1,p.z,1)
 if(e.raider)color.set(0xff8fde).multiplyScalar(1.8)
 if(e.gold)color.set(0xffd23a).multiplyScalar(2.6)
 const lit=e.fire&&!e.boss&&!e.raider&&!e.siege&&!e.gold&&!e.mini
 if(lit)color.setScalar(e.flash?1.7:1+.14*sin(t*21+e.id*3))
 if(e.mini&&e.fire)color.set(0xff9a4a).multiplyScalar(1.9)
 if(!(e.boss&&g.n<2&&!title&&kings.king(g.n,e,e.x,.04,e.z,s,t,e.windup>0?9:3.6-e.boss*.5)))place(lit?burning[k]:crowd[e.boss>1&&g.n<2?24+k*2+e.boss-2:k+(e.boss?(g.n>5?12:6):e.elite||e.mini?18:0)],e.x,.04+Math.abs(m)*.135*s,e.z,s,e.a,m*.18,(e.boss?1:heights[k])*(1-m*.07),color)
 place(shade,e.x+.14*s,.019,e.z+.12*s,s*1.49)
 }
 if(!title&&g.n<2)kings.fall(t,g.n)
 for(let p of g.targets)if(!p.cd&&p.kind!=='gap'&&p.kind!=='hole'){
 place(g.n===2?looking:post,p.x,0,p.z,.93);place(shade,p.x,.018,p.z,2)
 }
 for(let a of all)if(a.count){
 for(let attr of [a.instanceMatrix,a.instanceColor])if(attr){
 if(gl){attr.clearUpdateRanges();attr.addUpdateRange(0,a.count*attr.itemSize)}
 attr.needsUpdate=true
 }
 }
 r.render(scene,camera)
 }
 function resize(w,h,k){W=w;H=h;camera.aspect=w/h;camera.updateProjectionMatrix();r.setPixelRatio(k);r.setSize(w,h,false)}
 return {draw,resize,project,kings,get lamps(){return lamps},r}
}
const absSin=a=>Math.abs(sin(a))
