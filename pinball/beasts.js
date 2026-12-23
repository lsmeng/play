export function carve(i,p,F,M){
 const {group,tube,cyl,hoop,oval,box,fuse,fox}=F,{ink,red,gold,ivory,jade,bronze,ember,lit,black}=M
 if(!i)return fox(p)
 let body=group(p,0,-18,46),wings=[]
 function eye(x,y,z,w,d=1){
  oval(body,ink,x,y,z,w*1.4,w*.7,5,-.34*d)
  oval(body,ember,x,y,z+4,w,w*.42,3,-.3*d)
  oval(body,black,x,y,z+7,w*.21,w*.52,1)
 }
 function horn(P,m,path,width){tube(P,m,path,k=>.4+width*(1-k)**.74)}
 function plumes(d,x,y,style){
  let u=group(p,x,y,38)
  for(let j=0;j<9;j++){
   let a=j*.182-.71,len=(110+61*Math.cos(j*.27))*Math.cos(a*.53)
   let X=d*len*Math.cos(a),Y=len*Math.sin(a)
   let pts=[[0,5,0],[X*.56,Y*.36-26,19-j*2],[X,Y-12,6-j*2]]
   tube(u,[jade,ivory,red,bronze][(style+j%2)%4],pts,v=>.5+14*Math.sin(Math.PI*v)**.72)
   tube(u,gold,pts.map(([x,y,z],n)=>[x,y,z+(n===1?14:2)]),1.6)
  }
  wings.push(fuse(u))
 }
 if(i===1){
  // bird beak and a bronze tortoise carapace
  oval(body,jade,0,-31,0,137,89,49)
  for(let j=0;j<12;j++){
   let a=j*Math.PI/6,x=106*Math.cos(a),y=-31+66*Math.sin(a)
   oval(body,bronze,x,y,22,32,23,17,a);oval(body,gold,x,y,26,28,18,16,a);oval(body,ink,x,y,29,25,15,15,a)
  }
  for(let d of [-1,1]){
   horn(body,jade,[[d*95,-13,0],[d*160,-42,9],[d*207,-5,17]],27)
   horn(body,gold,[[d*94,-13,24],[d*160,-42,24],[d*206,-5,17]],5)
  }
  oval(body,ivory,0,28,23,53,45,40)
  for(let d of [-1,1])eye(29*d,35,55,11,d)
  horn(body,gold,[[0,42,47],[0,69,36],[0,85,11]],20)
  for(let k of [18,29,44])hoop(body,gold,0,-42,51,k,3)
 }
 if(i===4){
  // Nine tiger masks mounted on a folding, striped fan.
  for(let j=-4;j<=4;j++){
   let a=j*.354,x=184*Math.sin(a),y=48-122*Math.cos(a)
   let u=group(body,x,y,0);u.rotation.y=-a
   if(!j)u.scale.setScalar(1.34)
   tube(u,bronze,[[0,0,0],[0,72,-12]],14,5)
   oval(u,gold,0,1,17,38,40,29)
   for(let d of [-1,1]){
    oval(u,black,d*23,-26,22,13,16,9)
    oval(u,ember,d*23,-25,27,7,11,6)
    oval(u,ink,d*14,0,45,10,5,4,-d*.41)
    oval(u,lit,d*13,1,49,4,3,2)
    oval(u,ivory,d*8,15,44,12,10,8)
    horn(u,ivory,[[d*11,18,44],[d*12,37,41]],4)
    for(let k=0;k<3;k++)horn(u,ink,[[d*32,k*11-11,31],[d*21,k*8-5,42]],4)
   }
   oval(u,ink,0,9,52,6,5,4)
   for(let k=0;k<3;k++)box(u,black,0,-19+k*5,42+k*1.5,20-k*4,2,4)
  }
  for(let d of [-1,1]){
   oval(body,gold,d*71,39,20,33,25,18)
   for(let j=-1;j<=1;j++)horn(body,ivory,[[d*71+j*16,46,24],[d*71+j*17,78,15]],7)
  }
 }
 if(i===2){
  cyl(body,bronze,0,51,-4,28,38)
  oval(body,ink,0,83,1,34,23,17)
  oval(body,i===4?gold:bronze,0,-2,12,77,71,51)
  for(let d of [-1,1]){
   horn(body,ivory,[[d*40,-20,18],[d*110,-25,29],[d*137,-80,37],[d*110,-112,47]],27)
   horn(body,gold,[[d*70,-19,36],[d*103,-24,45],[d*126,-51,51]],7)
   oval(body,red,d*73,5,6,43,16,14,-d*.3)
   eye(d*35,4,56,19,d)
   horn(body,ink,[[d*10,-12,62],[d*42,-27,63],[d*70,-56,56]],11)
  }
  oval(body,black,0,45,48,53,28,28)
  for(let d of [-1,1])oval(body,ink,21*d,44,74,9,6,4)
  hoop(body,gold,0,60,80,16,4)
  for(let k of [12,19])hoop(body,gold,0,-36,62,k,2)
 }
 if(i===6){
  // One-legged crane with a recurved neck and folded flight feathers.
  oval(body,ivory,-27,-29,18,76,42,31)
  for(let d of [-1,1]){
   for(let j=0;j<7;j++){
    let pts=[[-24,0,37],[d*(52+6*j),-28,46],[d*(116+10*j),-100+23*j,21]]
    tube(body,j%2?jade:ivory,pts,k=>1+11*Math.sin(k*Math.PI),14)
    horn(body,red,[[d*(85+j*7),-61+j*12,48],pts[2]],6)
   }
  }
  tube(body,ivory,[[35,-32,21],[68,-75,44],[39,-97,60],[-14,-56,73],[-6,-6,72]],15)
  oval(body,ivory,-5,-3,74,29,31,17)
  oval(body,red,-6,-16,90,19,18,5)
  for(let d of [-1,1])eye(-5+d*15,2,88,7,d)
  horn(body,ink,[[-5,14,78],[8,63,64],[10,101,45]],11)
  tube(body,bronze,[[-66,-11,3],[-45,19,6],[-66,75,8]],5)
  for(let j=-1;j<=1;j++)horn(body,gold,[[-66,75,8],[-66+j*18,98,3]],4)
 }
 if(i===3){
  for(let d of [-1,1])plumes(d,d*32,-37,i===3?2:0)
  let c=i===3?ink:ivory
  oval(body,c,0,-23,0,46,76,37)
  for(let j=-1;j<=1;j++){
   if(i===3||!j){
    tube(body,gold,[[j*16,-62,2],[j*29,-94,9],[j*36,-105,19]],4)
    for(let k of [-1,1])horn(body,gold,[[j*36,-105,19],[j*34+9*k,-114,15]],4)
   }
  }
  oval(body,c,0,13,37,42,42,32)
  for(let d of [-1,1]){
   eye(24*d,18,63,12,d)
   horn(body,red,[[d*12,-1,60],[d*26,-33,73],[d*18,-73,67]],12)
  }
  horn(body,gold,[[0,24,62],[0,48,57],[0,i===6?111:78,26]],17)
 }
 if(i===9){
  // The solar serpent coils around its own lantern.
  let coil=[]
  for(let j=0;j<46;j++){
   let a=.19*j-.85,r=1-j*.013
   coil.push([178*r*Math.cos(a),100*r*Math.sin(a)-16,6+j*.77])
   if(j%2===0){
    let [x,y,z]=coil[j]
    oval(body,gold,x,y,z+28,12,8,4,a)
   }
  }
  tube(body,red,coil,k=>8+30*Math.sin(k*1.87),68)
  for(let d of [-1,1]){
   horn(body,gold,[[d*24,-4,65],[d*42,-44,98],[d*25,-91,87]],12)
   for(let j=0;j<3;j++)horn(body,ember,[[d*41,19+j*15,58],[d*(105-j*16),-17+j*25,55]],12)
  }
  oval(body,red,0,23,65,58,56,38)
  for(let d of [-1,1])eye(d*26,33,96,14,d)
  oval(body,ivory,0,66,67,33,17,15)
  hoop(body,gold,0,2,106,21,5)
  oval(body,ember,0,2,108,17,17,12)
  oval(body,black,0,2,120,4,13,3)
 }
 if(i===5){
  for(let d of [-1,1]){
   let pts=[[0,-36,5],[d*105,-71,3],[d*169,-7,3],[d*205,-54,22],[d*193,-94,25]]
   horn(body,i===5?jade:red,pts,45)
   for(let k=0;k<12;k++){
    let y=k/12
    oval(body,gold,d*(65+y*114),-74-Math.sin(y*6.28)*33,20,5,13,6,-d*.45)
   }
  }
  oval(body,i===5?jade:red,0,1,30,63,65,50)
  oval(body,ivory,0,45,54,49,26,21)
  for(let d of [-1,1]){
   let a=d*38
   horn(body,gold,[[a,-22,56],[d*83,-58,60],[d*79,-112,80]],11)
   horn(body,gold,[[d*74,-46,63],[d*113,-77,73],[d*123,-100,77]],7)
   eye(a,5,71,17,d)
   oval(body,ink,d*21,47,73,7,5,5)
   horn(body,gold,[[d*22,50,78],[d*104,33,50],[d*132,69,47],[d*158,54,63]],4)
   if(i===5)for(let j=0;j<4;j++)horn(body,ivory,[[a,-19+12*j,30],[d*(104+j*6),-34+16*j,31]],14)
  }
  oval(body,ember,0,-27,83,16,19,9);hoop(body,gold,0,-28,83,20,3)
 }
 if(i===7){
  tube(body,ink,[[0,0,0],[11,-60,-6],[67,-96,1],[132,-90,10]],k=>67-54*k)
  for(let d of [-1,1])horn(body,jade,[[124,-87,12],[153,-91+26*d,18],[201,-83+58*d,22]],23)
  oval(body,ivory,0,10,11,117,69,38)
  oval(body,jade,0,-3,22,121,64,45)
  for(let d of [-1,1]){
   horn(body,jade,[[d*62,-30,0],[d*138,-55,2],[d*212,-4,28]],37)
   horn(body,gold,[[d*96,-39,30],[d*146,-53,22],[d*208,-5,28]],4)
   eye(75*d,19,54,15,d)
   for(let j=0;j<5;j++)tube(body,ivory,[[d*(15+j*14),26,56],[d*(13+j*14),56-j*3,39],[d*(16+j*14),69-j*4,17]],2,8)
  }
  for(let j=-3;j<=3;j++)oval(body,gold,j*14,-15-Math.abs(j)*6,68-Math.abs(j)*3,3,9,3)
 }
 if(i===8){
  for(let d of [-1,1]){
   tube(body,bronze,[[d*46,-33,16],[d*107,-13,7],[d*139,23,38]],24)
   oval(body,gold,d*74,-22,20,38,38,25);oval(body,red,d*74,-22,26,32,32,22)
   oval(body,bronze,d*134,24,25,27,29,30)
  }
  oval(body,black,0,-2,21,76,64,45)
  for(let d of [-1,1]){eye(31*d,1,59,22,d);oval(body,red,31*d,-17,57,28,6,6,-d*.4)}
  for(let j=0;j<8;j++)box(body,ivory,(j-3.5)*7,29,63,5,10,4)
  cyl(body,bronze,143,1,52,66,22);hoop(body,gold,143,1,66,58,5);oval(body,jade,143,1,66,32,32,20)
  tube(body,gold,[[-109,65,60],[-182,-83,60]],6)
  for(let d of [-1,1])horn(body,ivory,[[-168,-63,60],[-168+47*d,-63,60],[-168+68*d,-32,60]],24)
 }
 fuse(body)
 return (t,b)=>{body.position.y=46+Math.sin(t*2)*(b?13:5);body.rotation.y=Math.sin(t*1.3)*(b?.24:.075)
  wings.forEach((o,j)=>o.rotation.z=(j?1:-1)*(.15+.23*Math.sin(t*(b?7:2))))}
}
