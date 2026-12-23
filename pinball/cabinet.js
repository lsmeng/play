import {layouts,chute} from './layout.js'
import {rng} from './paint.js'

// Cross sections run from a recessed plinth up to the rolled playing edge.
export function foundry(T,f,m,std){
 const {mesh,group,cyl,tube,box,oval,hoop,fuse}=f
 const {bronze,gold,ink,ivory,red,jade,black,ember}=m
 const palettes=[
  [0x5e140f,0xca3015,0xffce73],[0x0b3546,0x1c8e86,0xb2f9dc],
  [0x281824,0x8b4826,0xffbf60],[0x72240b,0xec6814,0xffda79],
  [0x28342f,0x5f8068,0xe6dfb1],[0x153d58,0x3785ae,0xb6ebff],
  [0x341a1c,0x842d20,0xff8b34],[0x153265,0x568bc6,0xe6f9ff],
  [0x30181a,0x8a4631,0xf7bb72],[0x321431,0x704279,0xf1c776]
 ].map(([a,b,c],i)=>[std(a,.22,.45),std(b,[2,3,8].includes(i)?.76:.25,i===4?.73:.29),std(c,i===7?.28:.68,.23)])
 const rock=std(0x46665b,.08,.9),ice=std(0x90e8ff,.13,.18),ocean=std(0x137297,.22,.13),steel=std(0x879899,.8,.24)
 const sides=[-1,1],pi=Math.PI
 function sheet(p,M,points,z,height=0){
  let shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,-y)))
  let g=height?new T.ExtrudeGeometry(shape,{depth:height,bevelThickness:2,bevelSize:2,bevelSegments:2}):new T.ShapeGeometry(shape)
  let {position:v,uv}=g.attributes
  for(let i=0;i<v.count;i++)uv.setXY(i,.5+v.getX(i)/760,1+v.getY(i)/1024)
  let o=mesh(p,g,M,0,0,z);o.rotation.x=-pi/2;return o
 }
 function beam(p,M,a,b,w,z,h){
  let [x,y]=a,[X,Y]=b
  box(p,M,(x+X)/2,(y+Y)/2,z,Math.hypot(X-x,Y-y)+1,w,h,Math.atan2(Y-y,X-x))
 }
 function rivet(p,M,x,y,z,r){
  cyl(p,M,x,y,z,r,6);cyl(p,ink,x,y,z+4,r*.69,3);box(p,M,x,y,z+6,r*.96,2,2,.7)
 }
 function crag(p,x,y,z,r,h,glacier=false){
  let u=group(p,x,y,z)
  u.rotation.y=x*.3
  let lean=Math.cos(x*13+y)*.33
  mesh(u,new T.CylinderGeometry(.23*r,r,h,glacier?6:8),glacier?ice:rock,0,0,h/2)
  mesh(u,new T.CylinderGeometry(.03*r,.48*r,.4*h,glacier?6:7),ivory,0,0,h*.93)
  if(!glacier)mesh(u,new T.CylinderGeometry(.09*r,.68*r,.7*h,7),palettes[4][1],r*.42,r*.25,h*.34)
  u.rotation.x=lean+.21
  return u
 }
 function wheel(p,x,y,z,r,M){
  let g=group(p,x,y,z)
  for(let j=0;j<12;j++){
   let a=pi*j/6
   box(g,M,r*.68*Math.sin(a),r*.68*Math.cos(a),0,r*.19,r*.84,15,-a+.21)
   oval(g,gold,r*.86*Math.sin(a),r*.86*Math.cos(a),10,3)
  }
  hoop(g,bronze,0,0,5,r*.83,5);cyl(g,black,0,0,0,r*.37,25)
  rivet(g,gold,0,0,14,r*.25);return fuse(g)
 }
 function board(root,l,surface,shrine,shadowMat,panel){
  const {wall,side,pivot,reverse,sling,extras,width}=layouts[l]
  const [base,body,edge]=palettes[l],p=group(root),random=rng(451+l),rotors=[]
  let path=side.slice()
  if(reverse)path.unshift([98,88],[70,69])
  // Separate cheek profiles taper into a recessed drain.
  let ends=[
   [[182,895],[173,959],[74,959],[74,934]],[[117,904],[59,923]],
   [[164,904],[164,942],[63,942]],[[111,942],[66,922]],
   [[172,911],[115,911],[115,947],[61,947]],[[132,945],[51,958]],
   [[173,912],[97,884],[68,949]],[[239,917],[106,931],[69,912]],
   [[104,917],[45,949]],[[98,912],[70,931]]
  ][l]
  path.push(...ends)
  let outline=path.concat(path.slice(reverse?0:1).reverse().map(([x,y])=>[-x,y]))
  const scale=(X,Y)=>outline.map(([x,y])=>[x*X,490+(y-490)*Y])
  // Side profiles do not share a rectangular mesh or a printed border.
  let fat=[1.12,1.11,1.14,1.08,1.12,1.17,1.09,1.11,1.09,1.1][l]
  sheet(p,base,scale(fat,1.042),-70,55)
  sheet(p,edge,scale(fat+.007,1.046),-25,6)
  sheet(p,body,scale(fat-.008,1.034),-17,12)
  sheet(p,surface,outline,0)
  for(let d of sides){
   let rim=side.map(([x,y])=>[d*x,y])
   for(let j=1;j<rim.length;j++){
    let a=rim[j-1],b=rim[j]
    beam(p,base,a,b,21,10,23)
    beam(p,body,a,b,18,24,10)
    beam(p,edge,a,b,4,30,3)
    cyl(p,body,...a,13,10,30)
    if(l!==1||j%2)rivet(p,edge,...b,31,j===rim.length-1?14:9)
   }
   let outer=path.map(([x,y])=>[d*x*(fat-.02),490+(y-490)*1.021])
   for(let j=1;j<outer.length;j++)beam(p,edge,outer[j-1],outer[j],l===2?7:3,3,9)
   if(!reverse){
    let [x,y]=ends[ends.length-1]
    let pad=group(p,d*(x+5),y-10,0)
    rivet(pad,edge,0,0,3,6)
   }
   for(let h of reverse?[1,-1]:[1]){
    let nodes=sling.map(([x,y])=>[d*x,h===1?y:1000-y])
    let [x,y]=nodes[1]
    for(let j=1;j<nodes.length;j++){
     let [a,b]=nodes[j-1],[c,e]=nodes[j]
     let sh=panel(p,shadowMat,(a+c)/2+4,(b+e)/2+6,1,Math.hypot(a-c,b-e)+44,52)
     sh.rotation.z=-Math.atan2(e-b,c-a)
    }
    if(nodes.length>=3&&l!==5&&l!==6){
     sheet(p,base,nodes.slice(0,3),1,19)
     sheet(p,body,nodes.slice(0,3),22,3)
    }
    for(let j=1;j<nodes.length;j++){
     beam(p,j===1?body:base,nodes[j-1],nodes[j],19,15,27)
     beam(p,j===1?edge:bronze,nodes[j-1],nodes[j],7,29,4)
     cyl(p,body,...nodes[j-1],15,12,29)
     rivet(p,edge,...nodes[j-1],30,10)
    }
    let X=d*pivot,Y=h===1?863:137
    cyl(p,base,X,Y,3,27,11);hoop(p,edge,X,Y,9,25,2)
    if(l===9){
     let a=h===1?gold:ivory
     oval(p,a,d*174,Y-202*h,32,17,11,7)
     for(let j=0;j<4;j++)oval(p,a,d*(231+j*21),Y-(27+j*34)*h,3,12,43-j*4,8,d*h*.55)
    }
   }
   if(l===0){
    for(let y of [130,485,743])shrine(p,(width(y)+25)*d,y,y===130?75:39)
    for(let k=0;k<3;k++)oval(p,k%2?ivory:jade,d*(102+20*k),914,12,13,33,8,-d*(.15+.32*k))
    oval(p,jade,d*190,707,31,10,16,8)
   }
   if(l===1){
    for(let i=0;i<12;i++){
     let a=-1.37+i*.194,x=d*356*Math.cos(a),y=354+355*Math.sin(a)
     box(p,body,x,y,4,47,58,26,d*a)
     box(p,edge,x,y,19,22,26,4,d*(a+.785))
     box(p,base,x,y,23,15,17,4,d*(a+.785))
    }
    for(let k=0;k<3;k++)oval(p,k===1?jade:body,d*(218+16*k),720-k*22,8,17,83,17,d*.48)
   }
   if(l===2){
    for(let y of [184,462,700]){
     let x=d*(width(y)+23)
     box(p,black,x,y,22,76,112,66);box(p,bronze,x,y,57,68,96,6)
     for(let n of [-1,1])box(p,gold,x,y+42*n,63,77,7,8)
     rotors.push(wheel(root,x,y,79,41,bronze))
    }
    for(let k=0;k<7;k++)box(p,k%2?bronze:edge,d*(76+k*13),906,7,9,48,19)
   }
   if(l===3){
    for(let k=0;k<9;k++){
     let y=205+k*58,x=width(y)+6
     let span=48+68*Math.sin(k*.34)
     tube(p,k%3?body:gold,[[x*d,y,0],[(x+span*.6)*d,y-34,20],[(x+span)*d,y-109,51]],t=>24*(1-t**2)+1,12)
    }
    for(let j=0;j<4;j++)oval(p,j%2?gold:body,(165+24*j)*d,884-12*j,7,16,65,12,d*.86)
   }
   if(l===4){
    for(let k=0;k<22;k++){
     let y=177+k*31,x=width(y)+19
     crag(p,d*(x+random()*49),y,-29,23+31*random(),61+128*random())
    }
    for(let k=0;k<4;k++)box(p,k%2?rock:body,d*120,875+k*18,3-k*2,123-9*k,18,12)
   }
   if(l===5){
    for(let k=0;k<14;k++){
     let y=141+k*48,x=width(y)+28
     oval(p,rock,d*x,y,0,27+random()*19,41,12+random()*27)
    }
    for(let y of [329,659])rotors.push(wheel(root,d*(width(y)+43),y,47,61,body))
    for(let j=0;j<6;j++)cyl(p,ocean,d*(61+j*12),912,1,8,13)
   }
   if(l===6){
    for(let k=0;k<5;k++){
     let y=228+105*k,x=d*width(y)
     tube(p,black,[[x,y+110,0],[x+d*53,y,22],[x+d*21,y-104,66]],t=>35*(1-t)+3)
     for(let j=0;j<4;j++)tube(p,j===1?ember:body,[[x+d*42,y,25],[x+d*(62+j*9),y-j*13,61],[x+d*(37+j*19),y-67-j*17,88]],t=>11*(1-t)+1,10)
    }
    for(let j=0;j<4;j++)oval(p,ember,d*(111+j*24),877-j*9,4,7,19,6,d*.72)
   }
   if(l===7){
    for(let k=0;k<17;k++)crag(p,d*(width(128+k*44)+17),128+k*44,-5,22+random()*18,46+random()*90,true).rotation.z=-d*.36
    for(let k=0;k<4;k++)crag(p,d*(105+28*k),901,1,20,36+random()*26,true)
   }
   if(l===8){
    for(let k=0;k<11;k++){
     let y=168+61*k,x=d*(width(y)+18)
     box(p,k%2?steel:bronze,x,y,7,66,56,33,d*.23)
     for(let n of sides)rivet(p,edge,x+15*n,y,24,7)
    }
    for(let k=0;k<4;k++)box(p,steel,d*(87+k*15),905-k*10,6,10,51,18,d*.62)
   }
  }
  for(let [x,y,X,Y,r,spring] of extras){
   beam(p,base,[x,y],[X,Y],r*2,14,27)
   beam(p,spring?gold:edge,[x,y],[X,Y],r,29,5)
   for(let [a,b] of [[x,y],[X,Y]])rivet(p,edge,a,b,32,11)
  }
  // Recessed lacquer launch bed with saddles carrying the brass lips.
  for(let j=0;j<46;j++){
   let a=chute(l,j/46),b=chute(l,(j+1)/46)
   beam(p,base,a,b,35,11,11)
   if(j%5===1){
    beam(p,edge,[a[0]-20,a[1]],[a[0]+20,a[1]],6,19,7)
    for(let d of sides)cyl(p,body,a[0]+16*d,a[1],18,6,18)
   }
  }
  for(let d of sides){
   let pts=Array.from({length:40},(_,j)=>{let [x,y]=chute(l,j/39);return [x+14*d,y,25]})
   tube(p,edge,pts,3,65)
  }
  fuse(p)
  return s=>rotors.forEach((o,i)=>o.rotation.y=(i<rotors.length/2?1:-1)*(l===2?s.cycle*1.57:s.tideAngle||0))
 }
 function paddle(o,l,d,i){
  let [base,body,edge]=palettes[l],M=[jade,ivory,bronze,gold,rock,ocean,red,ice,steel,i>1?ivory:gold][l]
  let fat=[13,11,14,10,13,12,10,13,14,10][l]
  let points=[[0,-14],[86,-fat],[119,-10],[119,10],[86,fat],[0,14]].map(([x,y])=>[d*x,y])
  sheet(o,body,points,5,20);sheet(o,edge,points,25,3)
  box(o,base,58*d,0,30,108,17,3)
  if(l===1||l===5||l===9){
   for(let j of [-1,1])tube(o,M,[[d*10,0,33],[d*48,j*6,35],[d*118,0,33]],t=>5-3*t,10)
  }else if(l===0||l===3||l===6){
   for(let j=0;j<(l?6:1);j++)oval(o,j%2?edge:M,(l?23+j*15:60)*d,0,34,l?14:47,6,5,l?d*.31:0)
  }else for(let j=0;j<7;j++)box(o,j%2?edge:M,d*(21+j*14),0,34,11,16,6,l===7?.5:0)
  for(let x of [0,119*d]){
   cyl(o,body,x,0,16,x?12:16,26)
   rivet(o,edge,x,0,31,x?11:16)
  }
  return fuse(o)
 }
 return {board,paddle,palettes,crag,wheel,sheet,ocean,steel,ice,rock}
}
