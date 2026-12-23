import {T} from './three.mjs'
import {kit,rng,canvas,vec} from './models.mjs'
const outline=[[-111,-24],[-85,-35],[-5,-35],[41,-31],[67,-24],[108,-21],[112,-15],[112,15],[101,21],[55,24],[39,35],[-84,35],[-110,24]]
const ivory=0xb8c3c3,wall=0x798a90,dark=0x293439,rail=0x616f72,grey=0x97a5a6,white=0xe2e4d8
function paint(layout){
 return canvas(4096,1536,(c,w,h)=>{
  let r=rng(370),im=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){
   let a=99+r()*28+(r()<.02?-29:0)+3*Math.sin(i%w*.37)
   let n=i*4;im.data[n]=a;im.data[n+1]=a+8;im.data[n+2]=a+11;im.data[n+3]=255
  }
  c.putImageData(im,0,0)
  c.scale(w/224,h/84);c.translate(112,42)
  const cream='#eeeacd',yellow='#f2bc4d',black='#162128',red='#c9392c'
  function rect(x,z,l,d,col){c.fillStyle=col;c.fillRect(x,z,l,d)}
  function line(x,z,a,b,d,col,dash=[]){c.strokeStyle=col;c.lineWidth=d;c.setLineDash(dash);c.beginPath();c.moveTo(x,z);c.lineTo(a,b);c.stroke();c.setLineDash([])}
  function txt(v,x,z,size,angle,col=cream){c.save();c.translate(x,z);c.rotate(angle);c.fillStyle=col;c.font='900 '+size+'px Arial';c.textBaseline='middle';c.textAlign='center';c.fillText(v,0,0);c.restore()}
  for(let x=-112;x<=112;x+=7)for(let z=-40;z<40;z+=5){
   rect(x,z,7,5,'rgba(0,19,32,'+r()*.15+')')
   rect(x,z,7,.048,'#07111180');rect(x,z,.045,5,'#080e0e80')
   rect(x+.054,z,.054,5,'#dde8e926')
  }
  for(let i=0;i<7200;i++){
   let x=r()*224-112,z=r()*74-37,a=r()*4
   c.fillStyle=r()<.64?'#1c21290a':'#dde0dd0a'
   c.beginPath();c.ellipse(x,z,a,a*r()*.5,r()*.2,0,7);c.fill()
  }
  for(let i=0;i<outline.length;i++){
   let a=outline[i],b=outline[(i+1)%outline.length]
   line(...a,...b,2,black);line(a[0]*.97,a[1]*.93,b[0]*.97,b[1]*.93,.3,cream)
   line(a[0]*.962,a[1]*.907,b[0]*.962,b[1]*.907,.12,yellow,[1,.48])
  }
  c.save();c.translate(-9,-6);c.rotate(-.112)
  rect(-106,-10.7,146,21.4,'#0b161f4c')
  for(let s of [-1,1]){
   for(let i=0;i<9;i++)rect(-93,s*(.95+i*.92)-.28,10,.52,cream)
   line(-100,s*10.6,40,s*10.6,1.22,black)
   line(-100,s*10.6,40,s*10.6,.64,cream)
   line(-100,s*11.75,40,s*11.75,.3,red,[3,1])
   for(let j=0;j<5;j++)rect(-60+j*16,s*7.85-.7,6,1.39,cream)
   for(let i=0;i<109;i++){
    let x=-80+r()*38,z=s*(1+r()*2)
    line(x,z,x+9+r()*58,z+r()-.5,r()*.25,'#0e12151c')
   }
  }
  line(-99,0,45,0,.85,black);line(-99,0,45,0,.45,yellow);line(-99,0,45,0,.31,cream,[4,3])
  txt('27',-72,0,11,Math.PI/2)
  c.restore()
  for(let k of ['C','D']){
   let [x,z]=layout[k]
   for(let s of [-1,1]){
    line(x-9,z+s*6.4,110,z+s*6.4,.18,cream)
    line(x-8,z+s*1.16,110,z+s*1.16,.23,yellow)
    for(let i=0;i<11;i++)line(103-i*5,z+.45*s,101-i*5,z+2.4*s,.3,cream)
   }
   rect(x-10,z-.73,125-x,1.46,black)
   rect(x-10,z-.16,125-x,.32,'#868885')
   rect(x-14,z-6,5,12,black)
   for(let i=0;i<8;i++)line(x-13.9,z-5.5+i*1.36,x-9.2,z-5.25+i*1.36,.83,'#696d69')
   line(x-13.9,z-6,x-13.9,z+6,.45,red,[.8,.6])
  }
  txt('27',94,-1,15,Math.PI/2);txt('II',60,7,3,0);txt('I',51,-18,3,0)
  for(let k of ['H','E','F','A','M']){
   let [x,z]=layout[k]
   rect(x-10,z-7,20,14,'#26304043')
   if(k==='E')rect(x-11,z-8,22,16,'#1c282b')
   for(let s of [-1,1]){
    line(x-10,z+7*s,x+10,z+7*s,.29,cream)
    line(x+10*s,z-7,x+10*s,z+7,.25,yellow,[1,.3])
    line(x-10,z+7.55*s,x+10,z+7.55*s,.33,k==='F'?red:yellow,[.8,.5])
    line(x+s*7,z-3,x+s*7,z+3,.22,cream)
   }
   line(x-10,z,x+10,z,.14,yellow)
   txt(k,x-7,z-4.6,3.7,0)
  }
  for(let x=-108;x<=108;x+=3.8)for(let z=-33;z<35;z+=3.8){
   c.beginPath();c.arc(x,z,.126,0,7);c.fillStyle='#10181cc9';c.fill()
   line(x-.083,z,x+.084,z,.058,'#98a1a0')
  }
  for(let i=0;i<62000;i++){
   let x=r()*224-112,z=r()*77-38
   rect(x,z,.08+r()**5*1.5,.02+r()*.083,i%5?'#13141433':'#eeeada40')
  }
 })
}
export function carrier(layout){
 let {box,rod,slab,ball,bake}=kit(),r=rng(3)
 let hull=outline.map(([x,z])=>[x,-.08,z])
 slab(hull,[0,-2.34,0],wall)
 slab(hull.map(([x,y,z])=>[x*.982,-2.35,z*.76]),[0,-10.8,0],0x555f62)
 box(0,-10.24,0,202,8,34,0x38444a)
 for(let i=0;i<hull.length;i++){
  let a=hull[i],b=hull[(i+1)%hull.length],n=Math.ceil(vec(...a).distanceTo(vec(...b))/2)
  let last
  for(let j=0;j<=n;j++){
   let v=vec(...a).lerp(vec(...b),j/n),u=[v.x*1.008,-.49,v.z*1.04]
   if(last){rod(last,u,.061,rail);rod([v.x,-1.61,v.z],u,.08,grey)}
   if(j%2===0)ball(v.x,.044,v.z,.164,.083,.124,j%6?0xffe4a5:0xff411a,'light')
   last=u
  }
 }
 for(let side of [-1,1]){
  for(let i=0;i<13;i++){
   let x=-88+i*14,z=side*(i>9?25:34)
   box(x,-2.51,z,9,.32,3,wall)
   for(let j=0;j<6;j++)box(x-4+j*1.49,-1.91,z,1.37,1.03,1.6,j%3===0?ivory:grey)
  }
  for(let i=0;i<24;i++)box(-104+i*5,.057,4.64-i*.564+10.46*side,.55,.084,.138,i%3?0xffefad:0x75ffd3,0,.111,0,'light')
 }
 for(let i=0;i<4;i++){
  let x=-68+7*i,z=.7-.78*i
  // Dynamic cables are drawn between these anchor blocks by arrestor().
  for(let s of [-1,1])box(x+s,.118,z+9*s,.82,.221,.99,rail)
 }
 // Island: galleries, angled observation windows, exhaust stacks, radar and lattice mast.
 let X=7,Z=-28
 function tower(x,y,z,w,h,d,col){box(X+x,y,Z+z,w,h,d,col)}
 tower(0,4,0,23,8,9,wall);tower(1,9,0,18,5,7,grey)
 for(let y of [5,9,12]){
  let w=y===12?18:24
  tower(0,y,0,w,.44,10.5,ivory);tower(0,y+.85,0,w-.75,1.49,9.61,0x24353b)
  tower(0,y+1.71,0,w+.2,.26,10.47,grey)
  for(let i=-w/2+.4;i<w/2;i+=1.48)for(let s of [-1,1]){
   box(X+i,y+.9,Z+4.84*s,.112,1.53,.14,ivory,0,0,.19*s)
   rod([X+i,y,Z+5.2*s],[X+i,y+1.07,Z+5.2*s],.03,white)
   if(r()<.24)tower(i+.43,y+.87,4.824*s,.72,.68,.048,0xffce84)
  }
  for(let s of [-1,1])for(let j=0;j<3;j++)tower(0,y+.42*j+.25,5.2*s,w,.038,.04,grey)
 }
 for(let i=0;i<19;i++){
  tower(-10.5+i*1.15,2,4.6,1,1.6,.18,i%4?rail:ivory)
  tower(-10.5+i*1.15,3.34,4.6,.68,.48,.16,dark)
 }
 for(let x of [-6,-2,3,7]){
  let h=x===3?31:17+r()*5
  rod([X+x,12,Z],[X+x,h,Z],1.3,wall,.33)
  rod([X+x,h,Z],[X+x,h+4,Z],.081,grey,.038)
  for(let y=14;y<h-1;y+=2.35){
   for(let s of [-1,1]){
    rod([X+x+1.79*s,y,Z-1],[X+x-1.79*s,y+2.35,Z-1],.068,grey)
    rod([X+x+1.79*s,y,Z-1],[X+x+1.79*s,y+2.35,Z-1],.09,ivory)
    tower(x,y,s*1.11,4.8,.15,.46,rail)
   }
  }
  if(x!==3)ball(X+x,h,Z,1.69,1.88,1.69,white)
  else{tower(x,h-4,0,7,2.6,1.03,grey);tower(x,h-4,.6,6.45,2.19,.42,dark)}
  ball(X+x,h+4,Z,.15,.21,.15,0xff3e1c,'light')
 }
 for(let i=0;i<24;i++){
  let x=-82+i*5
  rod([x-1,.57,32.6],[x+1,.57,32.6],.48,i%4?ivory:0xd6a23d,.48,18)
  for(let j of [-.73,.73])rod([x+j,.57,32.6],[x+j+.142,.57,32.6],.502,dark,.502,18)
  box(x,.14,32.6,2.2,.28,1.22,rail)
  rod([x-2.5,.86,34],[x+2.5,.86,34],.042,grey);rod([x,0,34],[x,.86,34],.053,grey)
 }
 let group=bake()
 let pos=[],uv=[]
 for(let i=0;i<hull.length;i++)for(let [x,,z] of [hull[(i+1)%hull.length],hull[i],[0,0,0]]){
  pos.push(x,0,z);uv.push(x/224+.5,.5-z/84)
 }
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 let map=paint(layout)
 let deck=new T.Mesh(geo,new T.MeshStandardMaterial({map,roughness:.76,metalness:.17,bumpMap:map,bumpScale:.077,side:T.DoubleSide}))
 deck.receiveShadow=true;group.add(deck)
 return {group,deck}
}
