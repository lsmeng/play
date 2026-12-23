import {T,Batch,tau,dispose,mat} from './geom.mjs'
import {rng} from './sim.mjs'
const root=new T.Group()
let last=-1,waters=[]
export function waterTime(t){for(let m of waters){m.normalMap.offset.x=t*.008;m.normalMap.offset.y=t*.003}}
export function city(scene,id,sun,light){
 if(last===id)return
 last=id
 dispose(root)
 waters.forEach(m=>{m.normalMap.dispose();m.dispose()});waters=[]
 scene.add(root)
 const R=rng(3944+id*192),b=new Batch(),box=(...a)=>b.box(...a),rod=(...a)=>b.link(...a)
 const ice=id===8,lake=[4,5,6,7,9,11].includes(id),woods=!id||id===3||ice
 let yaw=[3.32,1.9,4.25,2.74,3.45,3.02,2.46,4.8,1.4,3.62,5.4,2.96][id]
 const night=id===10||id===9
 if(scene.background!==scene.environment)scene.background.dispose()
 scene.background=scene.environment
 if(ice||night||[2,4,6].includes(id)){
  const sky=document.createElement('canvas');sky.width=2048;sky.height=1024
  const c=sky.getContext('2d'),grad=c.createLinearGradient(0,232,0,548)
  c.drawImage(scene.environment.image,0,0,2048,1024)
  ;(night?['#06122a','#132449','#573751']:ice?['#34526a','#a6bbc6','#e1edf1']:id===2?['#1d3c67','#4a647b','#b2c5cd']:['#1d597f','#5798c3','#d2eaf4']).forEach((v,j)=>grad.addColorStop(j*.5,v))
  c.globalCompositeOperation=night?'multiply':'source-over';c.globalAlpha=night?1:ice?.77:.62;c.fillStyle=grad;c.fillRect(0,0,2048,1024)
  if(night){
   c.globalCompositeOperation='source-over'
   const rr=rng(131)
   for(let j=0;j<1200;j++){c.globalAlpha=.16+.78*rr();c.fillStyle='#fff3eb';c.fillRect(rr()*2048,rr()*445,.58+rr(),.85)}
  }
  let tex=new T.CanvasTexture(sky);tex.mapping=T.EquirectangularReflectionMapping;tex.colorSpace=T.SRGBColorSpace;scene.background=tex
 }
 scene.environmentIntensity=night?.92:1.55
 scene.backgroundRotation.y=scene.environmentRotation.y=yaw
 scene.backgroundIntensity=[2.1,1.05,2.5,1.72,2.3,1.15,1.34,1.6,2.5,1.22,1.48,1.95][id]
 sun.position.set(-35*Math.sin(yaw-2.25),[22,13,41,17,36,11,31,28,40,19,14,23][id],35*Math.cos(yaw-2.25)*-1)
 sun.color.set(ice?0xfff0db:id===5?0xff9a62:0xffc387)
 light.color.set(ice?0xcfe5ff:0xffd7af)
 scene.fog.color.set(ice?0xa9b3c2:lake?0x798da2:id===3?0xb59c89:0x888991)
 scene.fog.density=woods?.0065:.0057
 if(night){
  scene.fog.color.set(0x252e48);scene.fog.density=.0056
  sun.color.set(0x91b5ff);light.color.set(0xffbe80)
 }else if([2,4,6].includes(id)){sun.color.set(0xfff8eb);light.color.set(0xdeeaff)}
 if(![0,7,9,11].includes(id)){
  // The test bed sits inside the actual site plinth.
  let stone=id===3,school=id===4,wide=school?12:9.6,depth=school?7.8:9
  const rock=ice?0xe1e5e3:stone?0xa29276:id===1?0x975943:0x82878b
  box(id===1?0:5,rock,0,-.41,0,wide*2,1,depth*2)
  for(let a of [-1,1]){
   for(let k=-5;k<=5;k++)box(5,rock,wide*k/5.55,.18,a*depth,wide/5.6,.43,1.03)
   for(let k=-5;k<=5;k++)box(5,rock,wide*a,.18,depth*k/5.55,1.06,.43,depth/5.6)
   for(let j=0;j<5;j++)box(5,rock,0,.24-.233*j,(depth+.9+j*.5)*a,5.5,.32,.58)
   if(a===1)for(let j=-4;j<=4;j++)for(let k=-4;k<=4;k++){
    let x=wide*j*.203,z=depth*k*.202
    box(stone?3:5,ice?0xf5f7f7:stone?0x796353:0x96999c,x,.281,z,wide*.202,.53,depth*.2)
   }
   if(stone){
    for(let j=-4;j<=4;j++){
     box(4,0x872617,wide*a,1.12,j*2,.23,1.84,.23)
     box('m',0xf9ab39,wide*a,2.05,j*2,.29,.17,.29)
    }
    for(let y of [.82,1.6])box(3,0xac4125,wide*a,y,0,.22,.17,17)
   }else{
    for(let j=-2;j<=2;j++)box('lit',night?0x99dcff:0xffd880,wide*a,.407,3*j,.19,.02,1.82)
   }
  }
  if(school)for(let a of [-1,1]){
   box('paint',0x387467,0,-.839,14*a,27,.08,10.3)
   for(let j=0;j<7;j++)box('paint',0xffedcc,0,-.792,a*(11+j),26,.035,.06)
   for(let j=-12;j<=12;j+=6)box('paint',0xffedcc,j,-.79,a*14,.08,.03,6)
  }
 }
 function terrain(){
  const g=new T.PlaneGeometry(800,800,116,116);g.rotateX(-Math.PI/2)
  let p=g.attributes.position,col=[]
  for(let i=0;i<p.count;i++){
   let x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z),a=Math.atan2(z,x),v=(x+id*82)/54,u=z/54
   const rough=Math.sin(v*3)*Math.cos(u*2)*.16+Math.sin(v*7.4+4*Math.cos(u*5.1))*.046+Math.sin(v*13+u*4)*.025+R()*.04
   let t=(r-52)/145,tt=Math.min(1,Math.max(0,(r-68)/72))
   let y=-2+Math.max(0,Math.min(1,t))*(woods?61:52)*(.47+.17*Math.sin(a*5+id+t*3)+.14*Math.cos(8*a+t*5)+rough)
   if(lake&&z<12&&[5,6,9,11].includes(id))y=-5
   if(id===2)y+=Math.max(0,-x-24)*.38
   if(id===7)y+=Math.max(0,Math.abs(x)-46)*.29
   if(ice)y*=1.6
   p.setY(i,y);let c=new T.Color(y>(ice?38:90)+R()*12?0xf6faff:woods?0x52645b:0x645e5a).lerp(new T.Color(0x647080),tt*.47).multiplyScalar(.6+.45*R());col.push(c.r,c.g,c.b)
  }
  const uv=g.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*38,uv.getY(j)*38)
  g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals()
  root.add(new T.Mesh(g,mat[5]))
 }
 terrain()
 const palette=ice?0xe6e8ea:woods?0x8b805d:0x89898a
 if(!lake)box(5,woods?0x494738:palette,0,-1.33,0,183,.8,181)
 for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
  if(Math.hypot(i,j)>4.85)continue
  box(ice?5:woods?3:5,new T.Color(palette).multiplyScalar(.82+.24*R()),i*4.8,-1.32,j*4.8,4.78,.86,4.78)
 }
 function pine(x,z,H,y=-1){
  const c=new T.Color(ice?0x44656c:0x375240).multiplyScalar(.45+R()*.88)
  box(3,0x78503c,x,y+H*.38,z,.038*H,.76*H,.034*H)
  for(let i=0;i<5;i++){
   const r=(1-i*.148)*H*.22
   b.add('paint',ice&&i>1?0xdfdfdd:c,x,y+H*(.35+i*.133),z,r*1.9,H*.35,r*2,'pine')
   for(let k=0;k<4;k++){
    let a=k*1.57+R();b.add(5,ice&&i>1?0xf8f9f9:c,x+r*.57*Math.sin(a),y+H*(.27+i*.132)+.34*R(),z+r*.57*Math.cos(a),r*1.11,H*.245,r*1.22,'bush')
   }
  }
 }
 function cabin(x,z,H=5,y=-1,a=0){
  let c=[0x804a36,0x5f6765,0x774635,0x6a4443][~~(R()*4)]
  box(woods?3:0,woods?0xaf7146:[0xc58569,0xa59b85,0x8c5143,0xf3d5ad][~~(R()*4)],x,y+H/2,z,8,H,6)
  for(let side of [-1,1]){
   box(4,ice?0xdcdcd9:c,x+side*2,y+H+.8,z,4.94,.3,6.96,-side*.42)
   for(let f=0;f<H-1;f+=3)for(let j=-1;j<=1;j++)box(R()>.52?'pane':'g',0xffcb82,x+j*2.4,y+f+1.75,z+3.03*side,1.24,1.35,.18)
   for(let q of [-1,1])box(3,0x5a4334,x+q*3.67,y+H*.5,z+side*3.03,.21,H,.17)
   for(let j=3;j<H;j+=3)box(5,0x805c4e,x,y+j,z,8.23,.19,6.26)
  }
  box(0,0xa1775c,x-2,y+H+1,z-1,1,3,1)
 }
 function hamlet(){
  for(let i=0;i<27;i++)cabin((i%9-4)*12,-42-~~(i/9)*14,3+3*~~(R()*2))
  for(let j=0;j<135;j++){
   let a=R()*tau,r=25+R()*54,x=r*Math.sin(a),z=r*Math.cos(a)
   if(z< -36&&Math.abs(x)<54)continue
   pine(x,z,ice&&z>0&&r<63?1.5+R()*1.8:(r>40?6:3)+R()*8)
  }
  for(let i=0;i<11;i++)pine(-23+i*4.4,-27-R()*6,4+R()*7)
  for(let t of [-1,1])for(let i=-7;i<=7;i++){
   let x=i*2.75
   box(3,0x764728,x,-.04,t*18,.23,1.9,.21)
   for(let j of [0,1])box(3,0x9c7445,x+.99,.52-j*.75,t*18,3,.19,.15)
  }
 }
 if(lake){
  let c=document.createElement('canvas');c.width=c.height=512;let ctx=c.getContext('2d'),im=ctx.createImageData(512,512)
  for(let z=0;z<512;z++)for(let x=0;x<512;x++){
   let a=(x+z*512)*4,s=Math.sin(x*tau/128+Math.cos(z*tau/256)*3),t=Math.cos(x*tau/512*7+z*tau/64)+.46*Math.sin(x*tau/16+z*tau/32)
   im.data.set([121+3*s+2*t+R()*14,117+Math.sin(z*tau/512*44+4*t+5*s+R()*1.6)*6+R()*22,251,255],a)
  }
  ctx.putImageData(im,0,0);let map=new T.CanvasTexture(c)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(9,14)
  let m=new T.MeshStandardMaterial({normalMap:map,color:id===7?0x367779:0x30647b,metalness:.64,roughness:.295,envMapIntensity:1.42})
  waters.push(m);let sea=new T.Mesh(new T.PlaneGeometry(860,860,104,104),m);let pos=sea.geometry.attributes.position
  for(let j=0;j<pos.count;j++){
   let x=pos.getX(j),y=pos.getY(j)
   pos.setZ(j,.125*Math.sin(.43*y+.56*Math.sin(x*.7))+.08*Math.sin(x*.72+y*.22))
  }
  sea.geometry.computeVertexNormals();sea.rotation.x=-Math.PI/2;sea.position.y=-1.54;root.add(sea)
  for(let a=0;a<48;a++){
   let x=21*Math.cos(tau*a/48),z=21*Math.sin(tau*a/48)
   b.add(5,0x727781,x,-2,z,1,2.4,1,'rod')
   box('m',0x295459,x,-.46,z,.116,1,.116)
  }
 }
 function bridge(z,h,col=0xcb583c){
  box(5,0x83807f,0,h,z,290,1.5,7)
  for(let t of [-1,1]){
   let x=t*37
   for(let a of [-1,1]){
    let Z=z+a*3.42
    box(4,col,x,h+7,Z,1.36,43,1.39)
    box('lit',0xff5131,x,h+28.6,Z,.38,.39,.39)
    for(let k=-12;k<=12;k++){
     rod('paint',0xf7dfba,[x,h+28-Math.abs(k)*.78,Z],[x+k*3,h+.72,Z],.074)
     box('lit',0xffce77,x+k*3,h+1,Z,.33,.29,.37)
    }
    box('m',0x354450,0,h+1,Z,290,.15,.12)
    for(let j=-36;j<36;j++)box('m',0x4a5451,j*4,h+.84,Z,.095,.67,.11)
    for(let u=0;u<17;u++)box('paint',0x794b3b,x,h-10+u*2.19,Z,1.51,.17,1.53)
   }
   for(let j=0;j<4;j++)box(4,col,x,h+3+j*8,z,1.3,1,7.1)
   for(let j=0;j<5;j++)box(5,0x858685,x+t*j*23,h*.5-1,z,2,h+3,6.91)
  }
 }
 if(id===0)hamlet()
 if(id===1){
  for(let i=-6;i<=6;i++)for(let j=0;j<4;j++){
   let x=i*10,z=-28-j*12,h=3+~~(R()*3)*3
   cabin(x,z,h)
   for(let y=0;y<=h;y+=3)box(5,0xb59f85,x,y-.72,z,8.5,.27,6.45)
   for(let a of [-1,1]){box(3,0x573524,x+3*a,.58,z+4.23,.15,3,.13);box('lit',0xff8230,x+2.81*a,1.74,z+4.2,.5,.65,.5)}
   for(let a=-6;a<=6;a++)box(4,a%2?0x9a3923:0xcead91,x+a*.61,1.98,z+3.68,.61,.12,2,.0,0,.29)
  }
  for(let x of [-31,34,-47]){
   let z=-13
   b.add(0,0xb36143,x,11,z,3,24,3,'rod')
   for(let j=0;j<8;j++)b.add('m',0x403939,x,2+j*2.85,z,3.12,.18,3.12,'rod')
   b.add(5,0x807166,x,23,z,3.28,.68,3.28,'rod')
  }

 }
 if(id===2){
  for(let t=-7;t<7;t++){
   let x=t*10,z=-33-Math.abs(t)*1.3,h=5+Math.max(0,-t)*3
   for(let j=0;j<3;j++){
    let y=h+j*6;box(5,0x85776a,x,y/2-1,z-j*10,10,y,10)
    cabin(x,z-j*10,4+R()*4,y-1)
    for(let k=-4;k<=4;k+=2)box(5,0x645f54,x+k,y/2-1,z-j*10+5,.35,y,.4)
   }
  }
  for(let t=0;t<21;t++){
   box(5,0xb49075,-22-t*.82,.38*t-1,-14,.9,.47,10)
   for(let a of [-1,1])box('m',0x605148,-22-t*.82,.38*t,-14+4*a,.1,2,.1)
  }
  for(let y of [1,2])rod('m',0x423339,[-22,y,-10],[-39,8.94+y,-10],.12)

 }
 if(id===3){
  for(let i=-3;i<=3;i++){
   let z=-37-Math.abs(i)*4,x=i*15
   for(let u=-2;u<=2;u++)b.add(4,0x983520,x+u*3,2.5,z,.62,7,.62,'rod')
   for(let f=0;f<2;f++){
    box(3,0xb2492f,x,5+f*2.5,z,13-f*4,2.4,6-f*3)
    for(let a of [-1,1])for(let q=-17+f*5;q<=17-f*5;q++){
     let u=x+q*.47
     rod(4,0x44555c,[u,5+f*2.5+(q/17)**6,z+a*5],[u,7.8+f*2.5,z],.49,.57)
    }
   }
   for(let k=-2;k<=2;k++){b.add('lit',0xff8631,x+2*k,4,z+3.53,.75,1.24,.75,'sphere');box(4,0xa7362c,x+2*k,3.17,z+3.53,.18,.49,.18)}
   pine(x+6,-29,9+R()*6)
  }
  for(let x of [-25,24])for(let z=-17;z<19;z+=6){
   box(5,0x73695f,x,.6,z,.4,3,.4);box('lit',0xffbd63,x,2,z,.88,1.06,.88)
   b.add(4,0x51494a,x,2.95,z,2,1,2,'pine')
  }

 }
 if(id===4){
  for(let t of [-1,1]){
   box(5,0xa69a84,t*33,-1.3,0,21,1,135)
   for(let k=0;k<14;k++){let z=k*6-51;pine(t*(26+R()*4),z,4+R()*6)}
   for(let j=-4;j<=4;j++)cabin(t*42,j*11,7)
  }
  for(let k=-6;k<=6;k++){box(5,0x81776d,k*8,-.65,-49,1,8,6);box(5,0xada394,k*8,3,-49,8,.78,6);box('m',0xcd7938,k*8,4,-46,.14,2,.14);box('m',0xb86939,k*8,4,-46,8,.13,.13)}
  for(let t of [-1,1])for(let j=0;j<3;j++){
   box('paint',0xb9c2c1,t*(22+j*2),5,-17,.1,12,.1)
   box(4,[0xff6732,0x539e93,0xe6923a][j],t*(22+j*2)+1,9.5,-17,2,1.26,.04)
  }

 }
 if(id===5){
  bridge(-84,6,0x8da2a3)
  for(let t of [-1,1]){
   box(5,0x939598,t*39,-.9,0,41,.9,53)
   box(5,0xd2d3d2,t*38,5,2,19,11,33)
   for(let k=0;k<4;k++){
    box('m',0x326268,t*38,1+k*2.74,2,19.2,1.43,33.23)
    for(let j=0;j<16;j++)box(R()<.5?'pane':'g',0xffdaaf,t*28.31,k*2.74+1,j*2-13, .09,1.16,1.76)
   }
   for(let k=0;k<3;k++){
    b.add('paint',0xe9e4d2,t*32,12.2,k*3,2.1,4,2.1,'rod')
    box('m',0x386477,t*32,14,k*3,2.2,.28,2.28)
   }
   for(let j=0;j<8;j++){
    box('paint',0xeae2d6,t*25,.14,3*j-11,4.92,2,2.3)
    box('g',0x425a6b,t*23,.39,3*j-11,1.1,.91,2.37)
    box('paint',0xd26828,t*25,-.27,3*j-11,4.94,.22,2.4)
    box('lit',0x87d9ff,t*24,1.21,3*j-11,.46,.21,1.47)
   }
  }

 }
 if(id===6){
  for(let a=-6;a<7;a++){
   let x=a*15,z=-68-R()*42
   box(4,0x74382e,x,-.8,z,11,2.8,4)
   box(4,0xf7e3c8,x-2,1,z,4,1.9,3.7)
   rod('m',0xcfc1a4,[x,0,z],[x,9,z],.14)
   box('lit',0xe9a761,x,9,z,.3,.3,.3)
  }
  for(let t of [-1,1]){
   box(5,0xd5b074,t*56,-1.4,12,64,.84,94)
   for(let j=0;j<30;j++){
    let x=t*(25+R()*34),z=R()*67-28,H=5+R()*6
    rod(3,0x805334,[x,-1,z],[x+2,H,z],.3,.34,'rod')
    for(let a=0;a<11;a++)box('paint',a%3?0x649549:0x99ab45,x+2+1.47*Math.sin(a*2.4),H+.43*Math.cos(a*3),z+1.47*Math.cos(a*2.4),.67,.09,3.55,0,a*2.4,a%2?.51:-.41)
    b.add(4,[0xb34e34,0xe6c996,0x41737c][j%3],x,1,z+2,4,1.22,4,'pine');box(3,0x53371d,x,0,z+2,.11,2,.12)
   }
   for(let a=0;a<7;a++)cabin(t*63,-24+a*11,5)
  }

 }
 if(id===7){
  for(let j=-10;j<=10;j++){
   let a=j*.094,x=73*Math.sin(a),z=-116+73*Math.cos(a)
   box(5,0xa29e96,x,8,z,7.1,24,8,0,a)
   box(5,0x827869,x,7,z+3,2,23,8,0,a)
   box(5,0xc8bba7,x,20,z,7.3,.82,10,0,a)
   box('m',0xe09647,x,21,z+4.48,7.36,.12,.15,0,a)
   box('lit',0xffbe76,x,21,z+4.69,.45,.21,.32)
   if(Math.abs(j)<5){
    box('m',0x696b6d,x,12,z+5.63,4.9,9,.82,0,a)
    for(let t=0;t<6;t++)box(4,0xaed3dc,x+R()*2,4,z+8+t*.54,2.4,13,.6,0,a,-.34)
   }
   if(j%3===0)cabin(x,z,3,20.45)
  }

 }
 if(id===8){
  hamlet()
  for(let x of [-39,31,48]){
   let z=x===31?-32:-7
   for(let t of [-1,1]){
    rod('m',0x854743,[x+t*3,0,z],[x,37,z],.43)
    rod('m',0x57575a,[x+t*10,0,z+9],[x,28,z],.109)
    for(let i=0;i<13;i++)rod(4,i%2?0xf0e4d1:0xc04e36,[x+t*(3-i*.21),i*2.5,z],[x-t*(3-i*.21),i*2.5+2.5,z],.18)
    for(let j=0;j<4;j++){b.add(5,0xd4d5d7,x+t*1.2,23+3*j,z+.61,2.76,2.76,.82,'sphere')}
   }
   box('lit',0xff4022,x,37,z,.37,.37,.37)
  }

 }
 if(id===9){
  box(5,0x7c7876,0,-1.5,-68,186,1,90)
  for(let t of [-1,1]){
   b.add(5,0xc1b6a8,t*43,5,-58,26,14,26,'rod')
   b.add(5,0xc3beb6,t*43,12,-58,26,23,26,'sphere')
   for(let j=0;j<4;j++){
    box(5,0xaca298,t*(18+14*j),4,-37,13.8,10,19)
    for(let u=0;u<16;u++)box('m',0x596f77,t*(11.5+14*j+u*.86),4,-27,.3,10,1)
    for(let v=0;v<4;v++)box(4,0x47829a,t*(18+14*j),10,-31-v*2,14,1,1)
    box('lit',0xffdfae,t*(18+14*j),7,-26,12,.42,.31)
   }
   for(let j=0;j<12;j++)b.add(4,j%2?0xc84226:0xf0dece,t*29,1.5+j*2.95,-63,3,3,3,'rod')
   box('lit',0xff4431,t*29,36,-63,.37,.4,.39)
  }

 }
 if(id===10){
  for(let k=0;k<44;k++){
   let a=k*2.4,r=64+R()*37,x=r*Math.sin(a),z=r*Math.cos(a),h=4+R()**2*(z>0?4:16)
   box(5,0x242c3a,x,h/2-1,z,8,h,10)
   for(let f=0;f<h-1;f+=1.6){
    box('g',0x414c61,x,f,z,8.12,.91,10.12)
    for(let j=0;j<4;j++)if(R()<.6)box('lit',R()>.6?0xffc883:0x92abc7,x-3+j*2,f,z-Math.sign(z)*5.13,1.47,.52,.1)
   }
   box('lit',k%2?0xdf6349:0x58bdef,x,h-.97,z,8.19,.087,10.18)
   box('m',0x354152,x,h,z,4,2.6,4)
  }
  for(let a=0;a<120;a++){
   let angle=a*2.39996,r=94+~~(a/24)*14,x=r*Math.sin(angle),z=r*Math.cos(angle),h=5+R()**2*29
   box(5,0x435861,x,h/2-1,z,7,h,7)
   let c=[0x587980,0x766962,0x3e524e][a%3]
   for(let f=0;f<h-1;f+=1.54){
    box('g',c,x,f,z,7.2,.97,7.2)
    for(let j=0;j<3;j++)if(R()<.5)box('lit',R()<.5?0xffce8f:0xcbe5e6,x+j*2-2,f,z+3.65,1.62,.59,.1)
   }
   box('m',0x6d7279,x,h,z,4.5,2,5.4);box('lit',0xff674b,x,h+1.19,z,.34,.33,.34)
  }
  for(let a of [-1,1]){
   box(5,0x454c51,a*26,.66,0,8,.93,168)
   for(let j=-14;j<15;j++){box(5,0x717273,a*26,-.4,j*6,1.2,3,1.2);let x=a*(25+1.48*Math.sin(j*.76)),z=j*6
    box('paint',j%3?0xadb6c5:0x872716,x,1.53,z,1.59,.6,3.32)
    box('g',0x334058,x,1.99,z,1.44,.55,1.93)
    for(let v of [-1,1])for(let q of [-1,1])box('lit',a===v?0xff5225:0xffdfa1,x+.54*q,1.61,z+v*1.68,.35,.17,.06)}
  }

 }
 if(id===11){
  bridge(-62,6)
  bridge(82,10,0xa9b0b0)
  for(let t of [-1,1]){
   box(5,0x838585,t*44,.1,0,46,1,10)
   for(let j=0;j<5;j++){
    let x=t*(24+8*j)
    b.add(5,0x969498,x,-1,0,2,4,2,'rod')
    box(4,0xca6634,x,.81,0,8,.44,1)
    box('m',0x554d44,x,1.22,-4,.16,1.32,.16)
    box('paint',0xd08428,x,.77,-4,.43,.39,.43)
    box('lit',0xffd574,x,1.96,-4,.25,.27,.25)
   }
  }

 }
 if([5,6,9,11].includes(id)){
  // Layered island silhouettes beyond the bay, with low quays and beacon lights.
  for(let k=0;k<4;k++){
   let z=-148-k*48,span=k===0?80:184,x0=(k%2?1:-1)*(100+R()*42),h=(k+1)*7
   for(let j=-15;j<=15;j++){
    let x=x0+j*span/15,y=(1-Math.abs(j/16))*(.68+.29*Math.cos(j*.62)+.26*R())*h
    b.add(5,0x3d4948,x,-5,z,span*.45,2*y+7,53,'pebble')
   }
  }
  if(id!==6)for(let t of [-1,1]){
   let z=-148
   box(5,0x625e54,104*t,-2,z,133,4,35)
   for(let i=0;i<40;i++){
    let x=t*(37+i*3.7),y=4+R()**2*20
    box('paint',0x25323a,x,y*.5,z,4+R()*3,y,5)
    box('m',0x636059,x,y,z,2,.8,2)
    for(let j=1;j<y;j+=1.7){
     box('g',0x495762,x,j,z+2.58,4.6,.53,.14)
     if(R()<.58)box('lit',0xf6b77a,x-1+R()*2,j,z+2.69,R()*2+.4,.28,.16)
    }
    if(i%6===0){box('m',0x41322f,x,y+2,z,.14,4,.14);box('lit',0xff734c,x,y+4,z,.36,.32,.44)}
   }
  }
  for(let x of [-78,-10,69]){
   let z=id===11?(x===-78?-93:x===-10?-34:-47):-91
   box('paint',0x702e21,x,-1,z,17,1.26,3.6)
   box('m',0x202929,x,-.22,z,16.9,.71,3.7)
   box('paint',0xe7dcc8,x-6,1.47,z,3.77,3.15,3.28)
   box('g',0x373a39,x-6,2.44,z,3.93,.56,3.42)
   box('m',0x793823,x-6,4.84,z,.16,3.93,.17)
   box('lit',0xffca83,x-6,6.81,z,.4,.3,.3)
   for(let j=0;j<5;j++)for(let a=0;a<2;a++)box(4,[0x975038,0x395352,0x727575,0x723d25][~~(R()*4)],x-3+j*2.49,.74+a*1.12,z,2.38,1.09,3.2)
  }
 }
 if(woods||id===2||id===1){
  for(let q=0;q<144;q++){
   let a=R()*tau,r=22+R()*12,x=r*Math.sin(a),z=r*Math.cos(a),h=.55+R()*1.62
   for(let j=0;j<3;j++){
    b.add(5,ice?0xcbccce:[0x454738,0x55543e,0x565849,0x633b24][~~(R()*4)],x+R()*2,-.98+R()*.37,z+R(),1.3+R(),h*R()+.93,1.1+R(),'bush')
   }
  }
 }
 if(woods||id===1||id===2||id===10)for(let t of [-1,1]){
  let z=-21
  for(let q=0;q<5;q++){
   let x=t*(19+q*7)
   box('m',0x3d4545,x,1.98,z,.13,6,.12)
   box('m',0x423933,x,4.91,z,.24,.16,1.46)
   box('lit',0xffca81,x,4.77,z+.5,.28,.19,.67)
   for(let a of [0,1])box(3,0x85583a,x+a*2,.02,z+2,1.73,1.75,1.7)
   for(let u=-1;u<=1;u++){
    box('m',0x454a41,x,.14,z+2+u*.64,1.79,1.94,.083)
    box('m',0x454a41,x+2,.14,z+2+u*.64,1.79,1.94,.083)
   }
  }
 }
 b.finish(root,false)
}
