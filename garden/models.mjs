import {karst} from './karst.mjs'
import {finish} from './patina.mjs'
import * as T from './lib/three.module.min.js'
import {near,X,Z,K,dirs,height,cells} from './garden.mjs'
export const U=2.6,xp=i=>(X(i)-6)*U,zp=i=>(Z(i)-6)*U,V=(...a)=>new T.Vector3(...a)
let seed=1
export function rng(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const R=(a,b)=>a+(b-a)*rng(),pick=a=>a[Math.floor(rng()*a.length)],ta=Math.PI*2,cos=Math.cos,sin=Math.sin
function texture(leaves){
 const c=document.createElement('canvas');c.width=c.height=512;let g=c.getContext('2d')
 if(leaves){
 // Each folded spray follows the tip of one twig. Transparent space separates the leaflets.
 g.translate(248,438)
 function sprig(x,y,th,l,n){
  let u=x+cos(th)*l,v=y+sin(th)*l
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=n*.94+.88;g.strokeStyle='#756654';g.stroke()
  if(n){
   for(let k=1;k<=5;k++)sprig(x+(u-x)*k/5,y+(v-y)*k/5,th+(k==5?R(-.27,.27):(k%2?1:-1)*R(.42,1.14)),l*R(.4,.71),n-1)
  }else for(let j=0;j<11;j++){
   let k=R(.12,1.08),a=th+R(.21,1.29)*(j%2?-1:1),len=R(18,43),w=len*R(.18,.48)
   let light=R(50,90)+(-y/450-.5)*24
   g.save();g.translate(x+(u-x)*k,y+(v-y)*k);g.rotate(a)
   g.fillStyle='hsl(57 22% '+light+'% / .94)';g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(.44*len,w,len,0);g.quadraticCurveTo(.49*len,-w,0,0);g.fill()
   g.strokeStyle='#fff6d45e';g.lineWidth=1;g.beginPath();g.moveTo(0,0);g.lineTo(.82*len,0);g.stroke();g.restore()
  }
 }
 for(let a of [-2.24,-1.5,-.86])sprig(0,0,a,158,2)
 }else{
 g.fillStyle='#888';g.fillRect(0,0,512,512)
 for(let n=4;n<=512;n*=2){
 let k=document.createElement('canvas');k.width=k.height=n;let w=k.getContext('2d')
 for(let i=0;i<n*n;i++){w.fillStyle='hsl(45 6% '+R(0,100)+'%)';w.fillRect(i%n,i/n|0,1,1)}
 g.globalAlpha=.29;g.drawImage(k,0,0,512,512)
 }
 }
 let t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
const silk=new T.SphereGeometry(1,24,16)
const grain=texture(false),spray=texture(true)
export const mats=[new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),new T.MeshLambertMaterial({vertexColors:true,map:spray,alphaToCoverage:true,alphaTest:.33,side:T.DoubleSide}),new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})]
finish(mats[0],grain)
mats[1].alphaTest=.22
mats[1].onBeforeCompile=s=>{
 s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal *= faceDirection;').replace('#include <opaque_fragment>', 'outgoingLight+=diffuseColor.rgb*0.11;\n#include <opaque_fragment>')
}
let surface=0
let buffers,layer=0,base=V(),rot=0,root,thin=false
function start(s){seed=s;buffers=mats.map(()=>({p:[],c:[],u:[],i:[],n:[]}));base.set(0,0,0);rot=0;layer=0}
function end(){
 let group=new T.Group()
 buffers.forEach(({p,c,u,i,n},k)=>{
 if(!i.length)return
 let geo=new T.BufferGeometry()
 for(let [key,a,num] of [['position',p,3],['color',c,3],['uv',u,2],['normal',n,3]])geo.setAttribute(key,new T.Float32BufferAttribute(a,num))
 geo.setIndex(i)
 let mesh=new T.Mesh(geo,mats[k]);mesh.castShadow=mesh.receiveShadow=k!=2;group.add(mesh)
 })
 return group
}
let bud=new T.IcosahedronGeometry(1,0),cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,10,7),twig=new T.CylinderGeometry(.63,1,1,6),rod=new T.CylinderGeometry(1,1,1,10),flat=new T.PlaneGeometry(),stone=new T.IcosahedronGeometry(1,1),m=new T.Matrix4(),nm=new T.Matrix3(),q=new T.Quaternion(),e=new T.Euler(),up=V(0,1,0),v=V(),w=V(),color=new T.Color(),bq=new T.Quaternion(),pt=V()
function add(geo,x,y,z,a,b,c,t,ax=0,ay=0,az=0){
 let {p,n,u,i,c:cols}=buffers[layer],k=p.length/3,{position:P,normal:H,uv:D}=geo.attributes
 bq.setFromAxisAngle(up,rot);pt.set(x,y,z).applyQuaternion(bq).add(base)
 q.copy(ax.isQuaternion?ax:bq.setFromEuler(e.set(ax,ay,az,'YXZ'))).premultiply(bq.setFromAxisAngle(up,rot))
 m.compose(pt,q,w.set(a,b,c));nm.getNormalMatrix(m);color.set(t)
 for(let j=0;j<P.count;j++){
 v.fromBufferAttribute(P,j).applyMatrix4(m);p.push(v.x,v.y,v.z)
 v.fromBufferAttribute(H,j).applyMatrix3(nm).normalize()
 if(layer==1)v.set(v.x*.74,.85,v.z*.74).normalize()
 n.push(v.x,v.y,v.z);u.push(surface?-surface:D.getX(j),surface?P.getY(j)*b+y:D.getY(j))
 let shade=geo===silk?(1.26-.64*Math.abs(P.getY(j))**1.6)*(.86+.14*Math.cos(D.getX(j)*ta*12))*(.91+.09*Math.cos(D.getY(j)*ta*16)):1+Math.min(0,P.getY(j))*.21
 let C=geo.attributes.color
 if(C)cols.push(color.r*C.getX(j),color.g*C.getY(j),color.b*C.getZ(j))
 else cols.push(color.r*shade,color.g*shade,color.b*shade)
 if(!geo.index)i.push(k+j)
 }
 if(geo.index)for(let idx of geo.index.array)i.push(k+idx)
}
function box(...a){
 let old=surface
 if(a[6]==white&&a[5]==.27)surface=3
 add(cube,...a);surface=old
}
function ball(...a){add(orb,...a)}
function beam(a,b,r,t,taper=false){
 let d=b.clone().sub(a),h=a.clone().lerp(b,.5)
 add(taper?twig:rod,h.x,h.y,h.z,r,d.length(),r,t,new T.Quaternion().setFromUnitVectors(up,d.normalize()))
}
const frond=new T.PlaneGeometry(1,1,2,2)
for(let j=0;j<9;j++){
 let p=frond.attributes.position,x=p.getX(j),y=p.getY(j)
 p.setXYZ(j,x,y+.32,-x*x*.77-y*y*.58)
}
frond.computeVertexNormals()
const hue=new T.Color()
function leaves(x,y,z,r,t,count=thin?4:8){
 layer=1
 let a=R(0,ta)
 for(let i=0;i<count;i++){
  let angle=a+i*2.4,pitch=R(-1.93,-.37),len=R(.71,1.39)*r
  let col=hue.set(t).multiplyScalar(R(.64,1.32))
  add(frond,x+R(-.13,.13)*r,y+R(-.16,.27)*r,z+R(-.13,.13)*r,len*R(.8,1.45),len,1*r,col,pitch,angle,R(-.35,.35))
 }
 layer=0
}
const wood=0x693422,red=0x973a21,ebony=0x392621,tile=0x384049,stoneC=0x918775,white=0xfff1d7
let season,time,snow
function tree(x,y,z,h,type){
 let bloom=type==1,willow=type==2
 let palette=(season==3?[0x859187,0xc8d8d9,0xecf1ee]:season==2?(bloom?[0xdb4314,0xef7d15,0xab1d11]:[0xc56c18,0xfabb23,0x994026]):bloom?(season==0?[0xe58087,0xffc3b5,0xffddd3,0xf1949e]:[0xb83825,0xd35b1b,0x9b2716]):willow?[0x97b648,0xabc764,0x729343]:[0x426332,0x758e35,0x8ba54b,0x365339])
 let a=R(0,ta),o=V(x,y-.12,z),p=o,spine=[o],bark=pick([ebony,0x4c3529,0x574634])
 let crown=thin?8:14
 for(let j=1;j<=6;j++){
  let k=j/6,d=h*(.115*sin(k*4.55)+.085*k),q=V(x+cos(a)*d+.041*h*sin(k*8),y+k*h*.84,z+sin(a)*d)
  beam(p,q,h*(.044-j*.0056),bark,true);p=q;spine.push(p)
  if(!thin&&j<=4)beam(V(x+cos(a+j*1.61)*h*.13,y-.07,z+sin(a+j*1.61)*h*.13),spine[1],h*.036,bark,true)
 }
 for(let i=0;i<crown;i++){
  let th=a+2.4*i,k=i/crown,d=h*(.48-.31*k)*R(.73,1.18),root=spine[Math.round(2+k*4)]
  let elbow=root.clone().add(V(cos(th-.3)*d*.55,h*R(.028,.14),sin(th-.3)*d*.55))
  let tip=elbow.clone().add(V(cos(th+.29)*d*.42,h*R(.04,.16),sin(th+.29)*d*.42))
  beam(root,elbow,h*(.017-.007*k),bark,true);beam(elbow,tip,h*.012,bark,true)
  let first=pick(palette)
  for(let j=0;j<(thin?2:4);j++){
   let u=th+j*2.4,b=tip.clone().add(V(.115*cos(u),R(-.028,.108),.115*sin(u)).multiplyScalar(h))
   if(!thin)beam(tip,b,h*.0045,bark,true)
   leaves(b.x,b.y,b.z,h*R(.135,.247),j==1?pick(palette):first,thin?5:8)
   if(willow&&j<3){
    let w=b,l=R(.17,.43)*h
    for(let m=1;m<=5;m++){
     let v=b.clone().add(V(.07*sin(.7*m)*h*cos(u),-l*m/5,.07*sin(.7*m)*h*sin(u)))
     if(!thin)beam(w,v,.009,0x5d5e2f,true)
     layer=1;add(frond,w.x,w.y,w.z,h*.061,l*.34,.25,pick(palette),3.03,u+m*.94,.14);layer=0;w=v
    }
   }
  }
 }
}
function lamp(x,y,z,r=.24){
 beam(V(x,y+r*1.67,z),V(x,y-r*1.87,z),.026,ebony)
 layer=2;add(silk,x,y,z,r,r*1.29,r,time==2?0xffb443:0xff531c);layer=0
 for(let s of [-1,1])add(rod,x,y+s*r*1.2,z,r*.6,.072,r*.6,ebony)
 for(let i=0;i<12;i++){
 let a=i*ta/12,last
 for(let j=-4;j<=4;j++){let b=j*.33,f=V(x+cos(a)*r*1.009*cos(b),y+sin(b)*r*1.293,z+sin(a)*r*1.009*cos(b));if(last)beam(last,f,.006,0x9c481b,true);last=f}
 }
 add(twig,x,y-r*1.94,z,.041,.25,.041,red)
}
// Swept roofs with curved pans, raised seams, hip ridges and finials
function roof(y,r,h,sides=4,detail=1){
 let old=rot,tiles=snow?0xdde3ef:tile
 for(let s=0;s<sides;s++){
 rot=old+s*ta/sides
 let steps=detail?18:7,rows=detail?6:3
 function pos(i,j){
 let u=i/steps*2-1,k=j/rows,d=r*(1-k*.96)
 return V(u*d,y+h*(.25*k+.75*k*k)+r*.24*u**4*(1-k)**3,d)
 }
 for(let i=0;i<steps;i++)for(let j=0;j<rows;j++){
 let a=pos(i,j),b=pos(i+1,j),c=pos(i+1,j+1),d=pos(i,j+1)
 panel(a,b,c,d,tiles)
 if(detail)beam(a,d,.026,snow?0xf0f5ff:0x51535a,true)
 if(!j){beam(a,b,r*.042,ebony);if(detail)beam(a.clone().add(V(0,-.095,0)),b.clone().add(V(0,-.095,0)),.042,red)}
 if(!i)beam(a,d,.081,tiles)
 }
 let f=pos(0,0);beam(f,f.clone().add(V(-.14,.32,.14)),.085,tiles,true)
 }
 rot=old;ball(0,y+h+.09,0,.14,.24,.14,ebony);ball(0,y+h+.33,0,.075,.11,.075,0xbe8b47)
}
function panel(a,b,c,d,t){
 let geo=new T.BufferGeometry()
 geo.setFromPoints([a,b,c,d]);geo.setIndex([0,3,2,0,2,1]);geo.computeVertexNormals()
 geo.setAttribute('uv',flat.attributes.uv);add(geo,0,0,0,1,1,1,t)
}
function hall(type=0,detail=true){
 box(0,.13,0,3.35,.26,3.35,stoneC);box(0,.32,0,3.08,.14,3.08,wood)
 for(let i=0;i<4;i++){
 rot=i*ta/4
 add(rod,1.32,1.8,1.32,.114,2.97,.114,type==1?ebony:red)
 add(rod,1.32,.53,1.32,.166,.29,.166,stoneC)
 box(0,3.04,1.32,3.28,.26,.17,wood)
 box(0,2.82,1.32,2.68,.07,.1,red)
 for(let s of [-1,1]){
 beam(V(s*1.32,2.36,1.32),V(s*.74,3,1.32),.066,wood)
 box(s*.94,.82,1.32,.76,.08,.09,wood)
 box(s*.62,.58,1.32,.07,.46,.07,wood)
 if(detail)for(let j=0;j<7;j++)box(s*(.2+j*.154),2.91,1.32,.031,.19,.04,0xbb8242)
 }
 box(1.32,3.21,1.32,.58,.15,.54,red)
 if(detail)lamp(1.46,2.62,1.46,.217)
 }
 rot=0;roof(3.23,2.08,type==1?1.18:1.65,4,detail)
 if(type==2){box(0,4.53,0,1.45,.86,1.45,wood);roof(4.88,1.37,1.25,4,detail)}
}
function wall(len,window,style=0){
 let C=white
 if(!window)box(0,1.29,0,len,2.58,.27,C)
 if(window){
 let r=.85
 box(0,.33,0,len,.66,.27,C);box(0,2.46,0,len,.24,.27,C)
 for(let s of [-1,1]){box(s*(len/4+r/2),1.5,0,len/2-r,1.7,.27,C)
 for(let j=0;j<32;j++){
 let a=ta*j/32,l=ta*(j+1)/32,p=a=>V(cos(a)*r,1.5+sin(a)*r,s*.135),f=a=>V(cos(a),sin(a),0).multiplyScalar(r/Math.max(Math.abs(cos(a)),Math.abs(sin(a)))).add(V(0,1.5,s*.135))
 surface=3;panel(p(a),f(a),f(l),p(l),C);surface=0;beam(p(a),p(l),.059,tile)
 if(s>0)panel(p(a),p(l),p(l).add(V(0,0,-.27)),p(a).add(V(0,0,-.27)),tile)
 }}
 if(style==1){for(let j=0;j<4;j++)box(.56*cos(j*ta/4+.785),1.5+.56*sin(j*ta/4+.785),0,.042,1.15,.064,wood,0,0,j*ta/4+.785)}
 else if(style==2){for(let j of [-.33,.33]){box(j,1.5,0,.033,1.56,.063,wood);box(0,1.5+j,0,1.56,.033,.063,wood)}}
 else if(style>2){
 let n=style+2
 for(let k=0;k<n;k++){
 let a=ta*k/n,r=.48+.14*cos(style*1.43)
 beam(V(cos(a)*r,1.5+sin(a)*r,0),V(cos(a+.42)*.84,1.5+sin(a+.42)*.84,0),.022,wood)
 beam(V(cos(a)*r,1.5+sin(a)*r,0),V(cos(a+ta/n)*r,1.5+sin(a+ta/n)*r,0),.025,red)
 }
 }else for(let j of [-.57,.57]){box(j,1.5,0,.042,1.21,.06,wood);box(0,1.5+j,0,1.21,.042,.06,wood)}
 }
 box(0,.19,0,len,.38,.32,0x676762)
 box(0,2.63,0,len+.03,.115,.66,tile)
 box(0,2.74,0,len+.02,.15,.22,tile)
 for(let x=.06-len/2;x<len/2;x+=.17)beam(V(x,2.7,-.34),V(x,2.7,.34),.041,0x47484a)
}
function rock(x,y,z,r,h){
 add(stone,x,y,z,r,h,r*R(.62,1.1),pick([0x686663,0x928c7c,0x545458,0x767774]),R(-.35,.35),R(0,ta),R(-.34,.34))
}
function path(g,L,i){
 let c=g.a[i],wet=c.w,covered=!wet&&c.t!='p'&&c.t!='r',y=wet?.28:.08
 if(!wet)surface=2
 box(0,y-.078,0,1.31,.17,1.31,wet?wood:0xfff8ec)
 surface=0
 if(covered){box(0,2.62,0,1.8,.16,1.8,tile);box(0,2.46,0,1.6,.17,1.6,wood)}
 for(let j of L.links[i]){
 rot=Math.atan2(ZERO(i,j),zp(j)-zp(i))
 let dy=(height(g,j)-height(g,i)+(g.a[j].w?.28:.08)-y)*.5
 for(let n=0;n<7;n++){
 let z=(n+.5)*1.3/7,b=y+dy*z/1.3
 if(!wet)surface=2
 if(wet||z>.65)box(0,b-.075,z,1.32,.16,.181,wet?pick([wood,0x814630]):0xfff8ec)
 surface=0
 if(covered)for(let s of [-1,1])beam(V(0,2.84,z),V(s*.98,2.53,z),.11,tile)
 }
 for(let s of [-1,1]){
 if(wet||covered){
 if(wet){
  beam(V(s*.55,y-.18,0),V(s*.55,y-.18+dy,1.32),.097,ebony)
  box(s*.64,y-.44+dy,1.23,.13,.94,.13,ebony)
  add(rod,s*.64,y+.82+dy,1.26,.085,.067,.085,0xc89241)
  for(let l of [.35,.71,1.05])box(s*.64,y+.207+dy*l/1.3,l,.04,.48,.04,red)
 }
 box(s*.64,y+(wet?.37:1.17)+dy,1.26,.09,wet?.83:2.44,.09,red)
 for(let l of [.33,.64])beam(V(s*.64,y+l,0),V(s*.64,y+l+dy,1.31),.042,wood)
 }
 }
 }
 rot=0
}
const ZERO=(i,j)=>xp(j)-xp(i)
export function buildCell(g,L,i){
 start(1007+i*613+g.seed);thin=false;season=g.season;time=g.time;snow=season==3||g.weather==2
 let c=g.a[i],t=c.t,wet=c.w,v=c.v,h=height(g,i)
 if(g.id==2&&wet){
 box(0,-.26,0,U,.29,U,0x96c3cc)
 for(let j=0;j<4;j++)box(R(-.76,.76),-.109,R(-.76,.76),.014,.008,.87,0xc7e1e5,0,R(0,ta))
 }
 if(g.id==10&&!wet){
 for(let k=-5;k<=5;k++)box(0,0,k*.235,U,.023,.044,0xcbbd9e)
 }
 if(g.id==4&&i==84){
 add(rod,0,0,0,.86,.96,.86,0x527579);add(rod,0,.51,0,.98,.14,.98,ebony);add(rod,0,.59,0,.84,.03,.84,0x8fc7cb)
 }
 if(g.id==1&&wet&&h>0){
 box(0,-.39,0,U,.18,U,0x578e92)
 for(let j=0;j<6;j++)box(R(-.8,.8),-.292,R(-.85,.85),.024,.009,.74,0xc7ddd2,0,R(-.17,.17))
 if(g.a[i+13]?.w&&height(g,i+13)<h)for(let k=-5;k<=5;k++)box(k*.216,-.76,1.31,.22,1.09,.112,pick([0xadccd0,0x7bb7c4,0x72afbe]),-.14)
 }
 if(g.id==7&&[55,111,87].includes(i)){
 for(let k=0;k<12;k++)ball(.24*cos(k*2),.19,.24*sin(k*2),.12,.31,.16,0xff899f,.71,k*2)
 ball(0,.29,0,.15,.14,.15,0xffce50)
 }
 if(!wet){
 let col=snow?0xd4dce2:g.id==10?0xe4d3b3:g.id==4||g.id==5?0x928980:season==2?0x99904b:0x697735
 surface=snow||g.id==10?0:g.id==4||g.id==5?5:1
 box(0,-1.01-h/2,0,U,2+h,U,surface==1?(season==2?0xffda99:0xf2f2e6):col)
 surface=0
 for(let j of near(i))if(g.a[j].w||height(g,j)<h){
 rot=Math.atan2(ZERO(i,j),zp(j)-zp(i))
 for(let k=0;k<6;k++){
 let x=k*.46-1.15
 surface=4
 rock(x,R(-.43,-.26),R(1.2,1.49),R(.29,.54),R(.4,.64))
 rock(x,-.36,R(1.45,1.77),R(.13,.27),R(.13,.28))
 surface=0
 if(rng()<.58)leaves(k*.46-1.15,.11,1.04,.42,0x739132)
 }
 }
 rot=0
 if(!L.road.has(i)&&!snow&&g.id!=10&&g.id!=4&&g.id!=5){
 for(let j=0;j<24;j++){
 let x=R(-1.3,1.3),z=R(-1.3,1.3),h=R(.06,.21)
 for(let k=0;k<6;k++)add(flat,x,h*.29,z,.024,h,1,pick([0xa4ac49,0x97a748,0x536727]),.6,R(0,ta),R(-.8,.8))
 if(j==2&&rng()<.43)for(let k=0;k<8;k++){
  let q=x+R(-.24,.24),p=z+R(-.19,.19),a=R(.074,.23)
  add(flat,q,a*.5,p,.012,a,1,0x738732)
  add(bud,q,a,p,.047,.031,.048,pick([0xffe1e4,0xffe4ae,0xffffe3]))
 }
 }
 if(rng()<.55)leaves(R(-.99,.99),.11,R(-1,1),R(.45,.84),pick([0x607b32,0x879321]))
 for(let j=0;j<(season==2?51:14);j++){
  let x=R(-1.27,1.27),z=R(-1.27,1.27),l=R(.04,.16)
  add(flat,x,.006+R(0,.008),z,l,l*.46,1,pick(season==0?[0xffc2b7,0xeec4ae,0x9f8636]:[0xc28025,0xb04613,0xf5ac32]),-ta/4,R(0,ta))
 }
 }
 }else if(g.id!=2&&!L.road.has(i)&&rng()<.41){
 for(let j=0;j<7;j++){let x=R(-.75,.75),z=R(-.8,.8);add(rod,x,-.277+R(0,.015),z,.21,.018,.2,0x588035)
 if(j==0)for(let k=0;k<7;k++)ball(x+.066*cos(k),-.18,z+.066*sin(k),.045,.094,.05,0xffb6aa,.5,k)}
 }
 if(t=='h'){
 let packed=near(i).some(j=>g.a[j].t=='h')
 hall(v,!packed)
 // Two bank-side halls put out tea, benches and a book.
 if(!packed&&near(i).some(j=>g.a[j].w)){
 add(rod,-.68,.78,-.68,.49,.069,.49,0x9b552e);add(rod,-.68,.59,-.68,.073,.35,.073,ebony)
 for(let x of [-.86,-.54]){add(twig,x,.86,-.6,.054,.081,.054,white);add(rod,x,.91,-.6,.043,.009,.043,0x9a6424)}
 ball(-.8,.93,-.91,.105,.121,.114,0x467c76);box(-.42,.824,-.72,.21,.025,.29,0x345864)
 }
 
 if(wet)for(let x of [-1.34,1.34])for(let z of [-1.34,1.34])add(rod,x,-.38,z,.14,1.09,.14,ebony)
 }
 if(t=='b'){
 let adj=near(i).filter(j=>g.a[j].t=='b')
 if(adj.length&&!adj.some(j=>Z(i)==Z(j)))rot=ta/4
 wall(U,L.windows.includes(i),g.lattice)
 if(adj.some(j=>Z(j)!=Z(i))&&adj.some(j=>Z(j)==Z(i)))for(let j of adj)if(Z(j)!=Z(i)){
 base.z=(Z(j)-Z(i))*.65;rot=ta/4;wall(1.3,false)
 }
 }
 if(t=='r'){
 if(near(i).some(j=>g.a[j].w)&&!wet)for(let k=0;k<5;k++)leaves(R(-1,1),.39,R(-1,1),.67,0x536728)
 let cave=v>=2
 if(cave&&L.links[i].some(j=>Z(j)==Z(i)))rot=ta/4
 surface=4;add(karst(v,i%4),0,0,0,1,1,1,0xa9a9a2,0,cave?0:R(-.62,.62));surface=0
 for(let k=0;k<8;k++){
  let x=(k%2?1:-1)*R(.72,1.13),z=R(-.74,.73)
  rock(x,.04,z,R(.12,.42),R(.17,.46));if(k%2)leaves(x,.22,z,.45,0x6c873f)
 }
 leaves(.99,v*.64,.56,.6,0x648425);rot=0
 }
 if(t=='t'){
 if(g.id==6){
 for(let j=0;j<7;j++){
 let x=R(-.86,.86),z=R(-.7,.7),h=R(4,8.4)
 beam(V(x,0,z),V(x+.31,h,z),.063,0x687c32,true)
 for(let k=1;k<9;k++)add(rod,x+.031*k,h*.1*k,z,.066,.069,.066,0xa3ad56)
 leaves(x,h*.89,z,1.41,0x729636);leaves(x-.43,h*.72,z,.79,0x8ab142)
 }
 }else if(v==3){
 for(let j=0;j<12;j++){
 let a=R(0,ta),r=R(1,1.71),last=V(0,.2,0)
 for(let k=1;k<=7;k++){let d=r*k/7,f=V(cos(a)*d,.2+sin(k*.36)*r,sin(a)*d),b=V(-sin(a),0,cos(a)).multiplyScalar(.26*sin(k*.43))
 panel(last.clone().sub(b),last.clone().add(b),f.clone().add(b),f.clone().sub(b),j%2?0x59922a:0x417a29);beam(last,f,.014,0xadbd58);last=f}
 }
 }else{
 thin=near(i).filter(j=>g.a[j].t=='t').length>=3
 tree(0,0,0,R(4.6,6.5),v)
 thin=false
 }
 for(let k=0;k<3;k++){leaves(cos(k*2),.19,sin(k*2),.81,0x476623);rock(cos(k*2+.6),.1,sin(k*2+.6),.39,.45)}
 }
 if(t=='l'){
 if(near(i).some(j=>g.a[j].t=='l')){for(let j of near(i))if(j>i&&g.a[j].t=='l'){
 let d=V(xp(j)-xp(i),0,zp(j)-zp(i)),o=V(.48,2.2,0),f=o.clone().addScaledVector(d,.5);f.y-=.26
 beam(o,f,.018,ebony);beam(f,o.clone().add(d),.018,ebony);lamp(f.x,1.66,f.z,.15)}}
 box(.48,1.16,0,.098,2.32,.098,wood);box(.16,2.27,0,.91,.11,.11,wood);lamp(-.09,1.78,0,.28)}
 if(L.road.has(i)&&t!='h')path(g,L,i)
 let o=end();o.position.set(xp(i),h,zp(i));return o
}
export function model(kind){
 start(113)
 if(kind=='bird'){
 ball(0,.37,0,.12,.11,.25,white)
 beam(V(0,.34,0),V(.05,.071,.01),.013,ebony);beam(V(.05,.071,.01),V(.05,-.12,.06),.011,ebony)
 beam(V(0,.41,.15),V(0,.64,.17),.033,white);ball(0,.65,.23,.059,.059,.089,white)
 beam(V(0,.64,.29),V(0,.64,.51),.021,0xb68c32,true)
 }else if(kind=='boat'){
 for(let j=-5;j<=5;j++){
 let b=.69-j*j*.016,y=j*j*.01
 box(0,y,j*.25,b*2,.14,.26,j%2?wood:0x92472c)
 for(let h of [-1,1])box(b*h,y+.14,j*.25,.075,.32,.26,ebony)
 }
 box(0,.29,.3,1.43,.08,.4,wood);lamp(0,.86,-.73)
 }else if(kind=='fish'){
 ball(0,0,0,.12,.095,.35,0xfa601a);ball(0,.043,.13,.106,.071,.14,white)
 ball(0,0,-.32,.164,.033,.14,0xe45010);for(let s of [-1,1])ball(.09*s,.04,.21,.018,.018,.018,ebony)
 }else if(kind=='cat'){
 ball(0,.23,0,.165,.183,.32,0xd58432);ball(0,.43,.24,.18,.164,.163,0xe5994b)
 for(let s of [-1,1]){add(twig,s*.114,.586,.23,.065,.14,.066,wood);ball(s*.07,.451,.386,.018,.022,.016,ebony)}
 beam(V(0,.22,-.28),V(.16,.59,-.44),.046,wood,true)
 ball(0,.398,.366,.079,.062,.047,white);ball(0,.423,.406,.023,.014,.017,ebony)
 for(let s of [-1,1]){
 for(let k=0;k<3;k++)beam(V(.04*s,.387,.4),V(.25*s,.35+k*.043,.436),.003,white,true)
 for(let k of [-1,1])ball(.096*s,.083,.16*k,.066,.11,.075,white)
 }
 for(let k=-2;k<=2;k++)ball(k*.046,.51,.343,.013,.054,.012,wood)
 add(rod,0,.309,.204,.176,.035,.17,red);ball(0,.287,.37,.031,.031,.03,0xe6af2c)
 }else{
 add(twig,0,.67,0,.29,1.27,.26,0x302631);ball(0,1.48,0,.179,.22,.17,ebony)
 add(twig,0,1.67,0,.399,.17,.39,0xad8042)
 }
 return end()
}
// Three continuous ridgelines, weathered crests and mist filling the valleys.
function ridges(island){
 let old=layer
 layer=2
 for(let k=0;k<3;k++){
  let radius=[54,83,118][k],high=[12,20,29][k],f=R(0,6)
  let g=new T.BufferGeometry(),p=[],c=[],u=[],ix=[],steps=760
  let colorA=new T.Color(time==2?0x0f182b:time==0?0x35474b:0x234849)
  let colorB=new T.Color(time==2?0x485575:time==0?0xf7c297:0xe3ede6)
  for(let j=0;j<=steps;j++){
   let a=(j%steps)*ta/steps
   let rough=.21*sin(a*4+f)+.15*sin(a*9+f)+.11*cos(a*13+f)+.079*sin(a*19+f)+.047*cos(a*41+f)+.02*cos(a*82)+.011*sin(a*117+f)
   let h=high*(.78+rough)*(island?.58:1)
   let d=radius+(4+3*k)*sin(a*6-f)
   for(let l=0;l<=6;l++){
    let t=l/6,r=d-t*(9+k*3)+sin(a*21)*t*2
    p.push(r*sin(a),h*(1-t*t)-5*t,r*cos(a));u.push(0,0)
    let m=.11+k*.138+.61*t+.062*sin(a*22+2*t)+.033*sin(a*48+f)
    let col=colorA.clone().lerp(colorB,Math.max(0,Math.min(1,m)))
    c.push(col.r,col.g,col.b)
    if(j&&l){let b=j*7+l;ix.push(b,b-7,b-1,b-1,b-7,b-8)}
   }
  }
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals()
  add(g,0,0,0,1,1,1,0xffffff)
 }
 layer=old
}
export function outside(g){
 start(54321+g.id*313);season=g.season;time=g.time;snow=season==3||g.weather==2;thin=true
 let island=g.id==3||g.id==7,city=g.id==4||g.id==5
 ridges(island)
 for(let side=0;side<4;side++){
 let a=side*ta/4,loc=(x,y,z)=>{base.set(x,y,z).applyAxisAngle(up,a);rot=a}
 if(!island&&g.id!=4){
 for(let j=-8;j<=8;j++){
 loc(j*U,0,19.3);surface=1;box(0,-.52,0,U,1.02,5,0xf1f3ec);surface=0
 if(g.id!=4&&g.id!=1){if(side!=0||Math.abs(j)>4)wall(U,j%4==0)}
 if((side!=0||Math.abs(j)>4)&&rng()<.64)tree(R(-.6,.6),0,1,R(4,9),pick([0,0,1,2]))
 if(rng()<.5)for(let l=0;l<2;l++){rock(R(-1,1),.22,-1.7,R(.3,.65),R(.34,.79));leaves(0,.55,-1.36,1.55,0x668031)}
 }
 }
 for(let j=-6;j<=6;j++){
 loc(j*5.7+R(-1.7,1.7),g.id==4?-2.2:-.44,island?R(26,36):R(25,38));rot+=R(-.43,.43)
 if(island||g.id==1||g.id==8||g.id==6||rng()>(city?.54:.16)){
 surface=4;rock(0,-2,0,R(3.4,6.8),R(2,4));surface=0;tree(0,0,0,R(6,13),pick([0,0,2]));continue
 }
 let h=g.id==4?R(1,3.4):R(2.5,5.3)+(city?R(1,5):0)
 box(0,h*.5,0,5.65,h,5,white)
 for(let k=-2;k<=2;k++){
 box(k,h-1.45,-2.51,.82,1.5,.09,ebony)
 if(time==2){layer=2;box(k,h-1.45,-2.57,.65,1.23,.08,0xf7a548);layer=0}
 }
 for(let s of [-1,1]){box(0,h+.52,s*1.49,6.29,.26,3.31,tile,s*.38);box(s*2.72,h+.44,0,.21,1.86,5.11,white)}
 tree(1,0,-3,R(4,10),pick([0,1,2]))
 }
 loc(0,0,0)
 }
 base.set(-11,0,-32)
 for(let i=0;i<5;i++){base.y=4+i*2.86;rot=0;box(0,0,0,4.5-i*.57,3.4,4.5-i*.57,red)
 for(let k=0;k<4;k++){
 rot=k*ta/4
 for(let j=-1;j<=1;j++)box(j*.65,.39,2.26-i*.285,.42,1.17,.09,time==2?0xff9334:ebony)
 }
 roof(1.41,3.9-i*.5,1.71,4,0)}
 return end()
}
