import {landscapeSheets,T,V,group,box,ell,rod,wire,surface,batch,mat,rnd,srand,PI,sin,cos,pow,abs,min,max,canvas,obj} from './geo.mjs'
export function glow(){
 return canvas(128,128,(c)=>{let g=c.createRadialGradient(64,64,0,64,64,63)
 ;[1,.41,.15,.06,.02,0].forEach((v,i)=>g.addColorStop(i/5,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
}
export function sky(i){
 let night=i>=2,colors=[['#266064','#91bcb2','#ffedb4'],['#465564','#df8961','#ffdf93'],['#0a1428','#204776','#86b9d3'],['#230f21','#a23d28','#ffc58b']][i]
 let map=canvas(2048,1024,(c,w,h)=>{
 let g=c.createLinearGradient(0,160,0,565);colors.forEach((x,j)=>g.addColorStop([0,.58,1][j],x));c.fillStyle=g;c.fillRect(0,0,w,h)
 for(let j=0;j<450;j++){
 let x=rnd(0,w),y=rnd(230,538)
 c.fillStyle=rnd()>.4?'#fdfde907':'#1d1e3909';c.beginPath();c.ellipse(x,y,rnd(25,220),rnd(2,15),-.07,0,PI*2);c.fill()
 }
 if(i===2)for(let j=0;j<1450;j++){c.fillStyle='#fdfdeb99';c.fillRect(rnd(0,w),rnd(170,490),rnd(.4,2),1)}
 })
 map.mapping=T.EquirectangularReflectionMapping
 return map
}
export function land(parent,idx,low,title,book=0){
 srand(930+idx*131+book*45)
 const g=group(parent),stat=group(g),flora=group(g),far=group(g),snow=idx===2,fire=idx===3,grove=!idx
 const foliage=landscapeSheets(parent)
 const stone=mat(snow?'#778498':'#81776a',0),rock=mat(grove?'#535842':'#685449',5,{roughness:.92}),plank=mat('#7b4731',3),dark=mat('#44302b',3),roof=mat(snow?'#eff5fe':'#373a40',7),edge=mat('#887453',5),red=mat('#a02917',4),gold=mat('#e4a15f'),white=mat('#edeeef',5)
 const lamps=[],flags=[],gm=glow()
 const floor=mat(snow?'#dcefff':grove?'#b6a680':'#c49570',snow?5:1,{roughness:snow?.72:.62})
 let ground=surface(stat,floor,68,66,(u,v)=>[(u-.5)*38,(grove||fire||snow?-.009:-.05)+rnd(-.004,.004),v*40-20],9)
 if(book!==1&&!grove&&!fire&&!snow)for(let r=0;r<13;r++){
 let z=3-r*.57,x=-8-rnd()
 while(x<8){
 let w=rnd(.68,1.5),y=rnd(-.033,-.022)
 let m=mat(new T.Color(snow?'#c6cbd1':grove?'#6d7060':'#897d71').multiplyScalar(rnd(.68,1.13)),5,{roughness:.46})
 let o=box(stat,m,x+w/2,y,z,w-.018,.056,.55);o.rotation.x=rnd(-.014,.014);o.rotation.y=rnd(-.01,.01);x+=w
 }
 }
 const chip=new T.IcosahedronGeometry(1,0)
 if(book!==1)for(let i=0;i<310;i++){
 let x=rnd(-9,9),z=rnd(-7,3),r=rnd(.016,.095)
 if(abs(x)<3.4&&z> -2.6)r*=.14
 let a=obj(stat,chip,rock,x,0,z);a.scale.set(r,r*.63,r*.76);a.rotation.y=x
 }
 function light(x,y,z,size=1){
 let s=new T.Sprite(new T.SpriteMaterial({map:gm,color:'#ff782d',transparent:true,opacity:.7,blending:T.AdditiveBlending,depthWrite:false}))
 s.position.set(x,y,z+.19);g.add(s);lamps.push([s,size])
 }
 let lit=new T.MeshBasicMaterial({color:'#ffce6f'}),scarlet=new T.MeshBasicMaterial({color:'#ff4822'})
 function lantern(x,y,z,r=.23){
 let p=group(stat,x,y,z)
 if(!snow||book===10||y>1.3)rod(p,dark,[0,.18,0],[0,book===10?.62:.61,0],.012)
 ell(p,new T.MeshBasicMaterial({color:'#ff8033'}),0,0,0,r,r*1.24,r)
 
 for(let k=-4;k<=4;k++){
 let v=k*.21,w=r*Math.sqrt(1-v*v/1.54)
 rod(p,red,[0,v*r,0],[0,v*r+.009,0],w+.009)
 }
 for(let j of [-1,1])rod(p,dark,[0,j*r,0],[0,j*r*1.28,0],r*.69,r*.65)
 for(let k=0;k<8;k++){
 let a=k*PI/4
 wire(p,red,[[.54*r*cos(a),r,.54*r*sin(a)],[r*cos(a),0,r*sin(a)],[.54*r*cos(a),-r,.54*r*sin(a)]],.009)
 }
 rod(p,red,[0,-r,0],[0,-r-.25,0],.022,.046)
 light(x,y,z,1.46)
 }
 function tower(x,z,w,h,floors=1){
 let p=group(stat,x,0,z),d=w*.52
 box(p,stone,0,h/2,0,w,h,d)
 for(let y of [.2,h-.28,h])box(p,rock,0,y,0,w+.3,.16,d+.3)
 for(let f=0;f<floors;f++){
 let y=h+f*2.54,k=1-f*.25,a=w*k*.6,b=d*k*.68
 box(p,dark,0,y+1,0,a*1.3,2,b*1.24)
 for(let j=-3;j<=3;j++){
 let t=a*j*.244
 box(p,red,t,y+1,b*.74,.17,2.27,.17)
 box(p,plank,t,y+1.88,b*.78,.38,.13,.44)
 if(j!==3){
 let q=t+a*.122
 box(p,lit,q,y+1.16,b*.64,a*.2,.94,.08)
 for(let l=-2;l<3;l++)box(p,dark,q+l*.039*a,y+1.16,b*.68,.052,1,.047)
 for(let l=-1;l<=1;l++)box(p,red,q,y+1.16+.34*l,b*.69,a*.22,.052,.047)
 }
 }
 for(let side of [-1,1]){
 for(let hh of [0,.45,1.73,2])box(p,hh===.45?red:plank,0,y+hh,side*b*.81,a*1.65,.144,.16)
 const pt=(u,v)=>[(u-.5)*2*a*(1-v*.31),y+2.06+v*v*.96+v*.34+pow(abs(2*u-1),5)*(.54-v*.29),side*b*(1-v)]
 surface(p,roof,36,12,pt,3)
 for(let j=0;j<=42;j++)wire(p,j%5?roof:rock,[0,.22,.5,.8,1].map(v=>pt(j/42,v)),.046)
 for(let j of [0,1])wire(p,edge,Array.from({length:15},(_,l)=>pt(l/14,j)),.054)
 for(let j of [0,1]){
 let t=pt(j,0);rod(p,gold,t,[t[0]*1.04,t[1]+.4,t[2]],.073,.009)
 }
 }
 if(f===0)for(let j of [-1,1])lantern(x+j*a*.58,y+1.2,z+b*.94,.31)
 }
 }
 if(book!==1&&!grove){
 if(title){tower(8,-15,6.6,2.8,2);tower(-10,-19,5.3,4.6,3)}
 else if(snow){tower(-7,-16,6,3.2,2);tower(10,-23,8,4.5,2)}
 else if(fire){tower(-5,-9,5.3,2.5,1);tower(6,-12,6,3.5,2)}
 else{
 tower(0,-12,9,3.1,snow?1:2)
 box(stat,dark,0,1.54,-9.55,3.6,3.12,.26)
 for(let j=-4;j<=4;j++){
 box(stat,plank,j*.37,1.5,-9.37,.356,3,.12)
 for(let k=0;k<5;k++)ell(stat,gold,j*.37,.5+k*.51,-9.29,.039,.039,.027)
 }
 for(let j of [-1,1]){tower(j*10,-10,4.5,3,1);lantern(j*2,2.12,-9.21,.29)}
 }
 if(!snow&&!title)for(let j=-18;j<=18;j++){
 box(stat,stone,j*1.1,1,-12,1.1,2,2)
 box(stat,rock,j*1.1,2.25,-11,.78,.55,.54)
 }
 }else if(book!==1){
 tower(-6,-14,4,2,2)
 for(let x of [-2.35,2.35]){
 rod(stat,dark,[x,0,-9],[x,4.1,-9],.16,.12);lantern(x*.83,2.68,-9,.32)
 }
 for(let y of [3.41,3.96])box(stat,plank,0,y,-9,6.86,.19,.21)
 box(stat,red,0,3.68,-8.95,4.86,.54,.32)
 for(let k=-3;k<=3;k++){box(stat,dark,k*.74,4.13,-9,.18,.4,.68);box(stat,plank,k*.74,4.28,-9,.58,.12,1)}
 for(let side of [-1,1])surface(stat,roof,30,8,(u,v)=>[(u-.5)*7.26,4.34+.64*v*v+.36*Math.pow(abs(u-.5)*2,5),-9+side*(1-v)*.96],3)
 }
 let leafM=(snow?['#a8c0cd','#536575','#2b3940']:grove?['#839635','#314623','#748238','#b5bc50']:['#ba421c','#ca6b26','#651b18','#ee8d28']).map(x=>mat(x,6))
 let reed=mat('#414c28',4)
 function leaf(x,y,z,r,a,b,m){
 let u=r*cos(a),v=r*sin(a)
 foliage.put(m,2,2,(j,l)=>[x+u*j+(l-.5)*v*.22*sin(j*PI),y+b*j+sin(j*PI)*r*.144,z+v*j-(l-.5)*u*.22*sin(j*PI)])
 }
 if(book!==1)for(let j=0;j<(low?600:1100);j++){
 let x=rnd(-10,10),z=rnd(-6,2)
 if(abs(x)<3.54&&z>-5.6){
 if(j%2===1&&!snow)leaf(x,.015,z,rnd(.049,.142),rnd(0,7),.001,leafM[j%3])
 continue
 }
 let r=rnd(.05,.23)
 for(let k=0;k<4;k++)leaf(x,0,z,r*rnd(.2,.8),rnd(0,7),r*rnd(.4,1.1),leafM[k%3])
 }
 if(grove&&book!==10&&book!==1){
 for(let j=0;j<201;j++){
 let s=j%2?1:-1,x=s*rnd(j>150?0:3.8,14),z=j>150?rnd(-20,-12):rnd(-16,1),u=rnd(-.14,.14),w=rnd(.042,.118)
 rod(flora,reed,[x,0,z],[x+u*11,11,z],w,w*.78)
 for(let k=0;k<11;k++){
 let y=.6*k+j%6*.08
 rod(flora,leafM[0],[x+y*u,y,z],[x+y*u,y+.04,z],w*1.06,w)
 if(k<3||rnd()>.38)continue
 let ax=x+y*u-s*rnd(.4,1.7)
 rod(flora,reed,[x+y*u,y,z],[ax,y+.44,z],.018,.007)
 for(let l=0;l<12;l++)leaf(ax+rnd(-.35,.35),y+.4+rnd(-.11,.11),z+rnd(-.2,.2),rnd(.14,.56),rnd(0,7),rnd(-.35,.24),leafM[l%4])
 }
 }
 }
 if(book!==1)for(let s of [-1,1]){
 for(let j=0;j<34;j++){
 let x=s*rnd(title?5.6:3.65,12),z=rnd(-12,.46),r=rnd(.13,1.06)
 let a=obj(stat,new T.IcosahedronGeometry(r,3),rock,x,-.14,z);a.scale.set(1,rnd(.57,1.62),1);a.rotation.y=x
 let pos=a.geometry.attributes.position
 for(let k=0;k<pos.count;k++){
 const u=pos.getX(k)/r,v=pos.getY(k)/r,w=pos.getZ(k)/r,d=1+.083*cos(u*6.8+z)*sin(v*10+x)+.062*sin(w*11+1.4)*cos(9*v)
 pos.setXYZ(k,r*(u*d+v*.18),r*min(.74+.16*u+.12*w,v*d),r*w*d)
 }
 a.geometry.computeVertexNormals()
 a.scale.y*=.77
 if(snow){
 let cap=a.clone();cap.geometry=a.geometry.clone();cap.material=white;stat.add(cap)
 let p=cap.geometry.attributes.position
 for(let k=0;k<p.count;k++){
 let y=p.getY(k)
 if(y<.19*r)p.setY(k,y*.67-.11*r)
 else p.setXYZ(k,p.getX(k)*1.035,y*1.046,p.getZ(k)*1.035)
 }
 }
 }
 for(let j=0;j<(grove||book===8?1:4);j++){
 let x=s*((title?7:5.52)+j*.97),z=-4-j*2.36
 let pt=[x-s*1.14,4.7,z]
 rod(stat,dark,[x,-.4,z],[x-s*.37,2.82,z],.37,.203)
 for(let k=0;k<13;k++){
 let a=[x-s*rnd(-1.8,title?2.2:3.42),rnd(3,6.7),z+rnd(-1,1)],b=[(a[0]+x)/2-s*.45,a[1]*.74,z]
 wire(stat,dark,[[x-s*.27,2.22,z],b,a],.058)
 for(let l=0;l<(low?34:70);l++){
 let x1=a[0]+rnd(-1,1),y=a[1]+rnd(-.48,.54),z1=a[2]+rnd(-.76,.65)
 leaf(x1,y,z1,rnd(.19,.58),rnd(0,7),rnd(-.37,.35),leafM[l%leafM.length])
 }
 }
 }
 for(let j=0;j<7;j++){
 let x=s*((title?5.4:2.9)+j*1.75),z=-3.17-j*.3
 box(stat,dark,x,.41,z,.14,.94,.14)
 for(let y of [.31,.74])box(stat,plank,x+s*.9,y,z-.154,1.85,.098,.09)
 }
 }
 function banner(x,z,h,cn){
 let w=h*.23,bannerMap=canvas(256,512,(c,w,h)=>{
 c.fillStyle=grove?'#94391a':'#9e2213';c.fillRect(0,0,w,h)
 c.strokeStyle='#e6ba76';c.lineWidth=4;c.strokeRect(12,15,232,484);c.strokeRect(21,23,214,466)
 c.font='162px brush';c.fillStyle='#f5d79c';c.textAlign='center';c.fillText(cn,128,247)
 for(let i=0;i<2300;i++){c.fillStyle='#25180e33';c.fillRect(rnd(0,w),rnd(0,h),1,rnd(1,38))}
 for(let j=0;j<5;j++){c.beginPath();c.arc(128,370,13+j*8,j*.4,j*.4+5.3);c.stroke()}
 })
 rod(stat,dark,[x,0,z],[x,h+.24,z],.047,.035)
 rod(stat,gold,[x,h+.19,z],[x,h+.52,z],.074,.001)
 box(stat,dark,x,h,z,w*1.36,.048,.05)
 let m=mat('#ffffff',6,{map:bannerMap,side:T.DoubleSide})
 let o=surface(g,m,12,22,()=>[x,h,z]);o.frustumCulled=false;flags.push({o,x,h,z,w})
 }
 if(!grove&&!snow&&!book)for(let s of [-1,1]){
 banner((title?5.65:3.98)*s,-2.83,s===-1?3.7:4.14,snow?'魏':'汉')
 banner((title?8:5.5)*s,-6.3,4.4,'军')
 }
 for(let j=0;j<4;j++){
 let s=j%2?1:-1,x=s*(title?(j<2?5.8:4.8):(j<2?3.15:2.16)),z=j<2?-1.76:-5.6
 if(grove){
 rod(stat,dark,[x,0,z],[x,2.23,z],.062,.046)
 box(stat,plank,x-s*.234,2.01,z,.75,.067,.093)
 rod(stat,gold,[x,2.15,z],[x,2.38,z],.06,.002)
 rod(stat,dark,[x,1.72,z],[x-s*.29,2.01,z],.037)
 lantern(x-s*.49,1.45,z,.188)
 }else if(snow){
 box(stat,rock,x,.39,z,.33,.81,.33)
 box(stat,dark,x,.82,z,.54,.13,.54);lantern(x,1.16,z,.241)
 box(stat,rock,x,1.52,z,.58,.1,.6);ell(stat,rock,x,1.61,z,.217,.15,.21)
 }else{
 for(let side of [-1,1])rod(stat,dark,[x+side*.262,0,z],[x-side*.13,1.15,z],.051)
 rod(stat,armorM(),[x,.88,z],[x,1.15,z],.137,.36)
 for(let k=0;k<6;k++){let a=k*PI/3;rod(stat,edge,[x+.29*sin(a),1.1,z+.29*cos(a)],[x+.34*sin(a),1.34,z+.34*cos(a)],.019)}
 for(let k=0;k<6;k++){let a=k*PI/3;rod(stat,dark,[x+.22*cos(a),1.12,z+.22*sin(a)],[x-.09*cos(a),1.33,z-.09*sin(a)],.054,.028)}
 light(x,1.33,z,2.7)
 }
 }
 function armorM(){return mat('#2c2420')}
 if(snow||title||grove){
 for(let k=0;k<2;k++)surface(stat,snow?white:rock,84,24,(u,v)=>{
 let x=(u-.5)*60
 return [x,-.16+v*(1.87+k*2+sin(u*23+k)*1.22+sin(u*39+v*.6)*.69)+v*rnd(-.06,.06),-6-v*16-k*6]
 },7)
 for(let j=0;j<(low?21:47);j++){
 let x=rnd(-25,25),z=rnd(-27,-13),h=rnd(1.5,6.4)
 if(title&&abs(x)<9)continue
 if(abs(x)<4)h*=.35
 rod(stat,dark,[x,-1,z],[x,h,z],h*.028,.02)
 for(let k=0;k<12;k++){
 let y=h*(.21+.065*k),r=h*(.207-.014*k)
 for(let j=0;j<6;j++){
 let t=j*1.047+k*.48,u=r*rnd(.63,1.29),v=rnd(.03,.18)*h
 for(let side of [0,1]){
 if(side&&!snow)continue
 foliage.put(side?white:reed,4,3,(a,b)=>{
 let offset=(a-.5)*u*(1.13-b)*.96,length=b*u
 return [x+cos(t)*length+sin(t)*offset,y+v*(1-b)+rnd(-.022,.013)*h+side*h*.024,z+sin(t)*length-cos(t)*offset]
 })
 }
 }
 }
 }
 }
 for(let k=0;k<4;k++){
 let heights=Array.from({length:80},()=>rnd(-1,1))
 surface(far,mat(['#303d39','#444749','#6e6259','#726755'][k],5,{roughness:.94}),224,27,(u,v)=>{
 let j=Math.min(78,Math.floor(u*79)),y=heights[j],h=2.4+1.9*k+3.8*sin(22*u+k*2)+2*cos(65*u+k)+.49*y+rnd(-.11,.11)-2.45*Math.exp(-((u-.5)**2)*153)
 return [(u-.5)*170,-4+v*(h+4),-24-10*k+rnd(-.21,.21)+3*sin(22*u)+.83*cos(68*u+v)]
 },8)
 }
 // Landmarks behind the duel line. The wheel stays separate so it can turn.
 let wheel
 if(book){
 const oak=mat('#673e27',3),bar=mat('#392627',3),clay=mat('#a65738',5),canvasM=mat('#dcc18a',6),iron=mat('#464045'),ink=mat('#26292b',6)
 const moon=mat('#c3c7bc',0),lightM=new T.MeshBasicMaterial({color:0xffa446})
 const pole=(x,h,z)=>rod(stat,oak,[x,0,z],[x,h,z],.078)
 if(book===1){
 let canal=mat('#36777a',7,{roughness:.31,metalness:.23})
 surface(stat,canal,100,48,(u,v)=>[u*48-24,.095+.055*sin(102*v+29*u)*sin(81*v-52*u),-2.4-v*24],12)
 // Hull planks, mooring cleats and a distant fleet below the cliffs.
 for(let i=0;i<18;i++)box(stat,i%4?oak:plank,0,-.092,2.64-.302*i,16,.184,.296)
 for(let side of [-1,1]){
 for(let k=0;k<5;k++){
 const x=side*(.55+k*1.85),z=-11-k*2.4,h=(fire?3.2:4.2)+1.5*cos(k*4+side)
 box(stat,bar,x,.29,z,3.1,.48,1.03)
 pole(x,h+.5,z)
 surface(stat,fire?iron:canvasM,9,5,(u,v)=>[x+side*(u-.27)*(2.4-.99*v),.6+h*v-.5*u,z+.62*sin(PI*u)])
 for(let j=0;j<5;j++)rod(stat,bar,[x-side*.58,.65+j*h/5,z],[x+side*(1.7-.14*j),.15+j*h/5,z],.035)
 }
 for(let k=0;k<3;k++){
 const x=side*(2.48+1.1*k)
 box(stat,oak,x,.32,-2.4,.22,.68,.22)
 for(let j=0;j<3;j++)wire(stat,edge,[[x,.35+j*.05,-2.4],[x+side*.55,.21+j*.05,-2.4],[x+side*1.1,.35+j*.05,-2.4]],.022)
 }
 }
 for(let i=0;i<127;i++)box(stat,i%3?moon:lightM,rnd(-10,10),.152,rnd(-15,-2.75),rnd(.08,.74),.004,.02)
 if(grove){
 for(let s of [-1,1]){pole(s*1.43,1.86,-4.8);box(stat,bar,s*1.43,1.64,-4.8,.31,.22,.32)}
 wheel=group(g,0,1.67,-4.61)
 for(let z of [-.2,.2])for(let r of [1.37,1.54])wire(wheel,bar,Array.from({length:37},(_,i)=>[r*sin(i*PI/18),r*cos(i*PI/18),z]),.047)
 for(let j=0;j<20;j++){
 let a=j*PI*.1
 rod(wheel,oak,[0,0,0],[1.5*sin(a),1.5*cos(a),0],.042)
 box(wheel,plank,1.51*sin(a),1.51*cos(a),0,.14,.32,.48,-a)
 }
 rod(wheel,iron,[0,0,-.42],[0,0,.38],.165,.14);batch(wheel)
  }else{
 // Junk rigs and battened sails, fire ship or flagship.
 for(let side of [-1,1]){
 let x=side*(fire?2.6:2),z=side===1?-4.4:-5.9,H=side===1?3.5:2.7
 pole(x,H+.38,z)
 const sail=fire?red:canvasM
 const panel=(u,v)=>[x+side*(u-.14)*(1.91-.67*v),.54+v*H-.28*u, z+.37*sin(u*PI)-.31*u]
 surface(stat,sail,12,8,panel,5)
 for(let j=0;j<=6;j++)wire(stat,bar,Array.from({length:9},(_,i)=>{let p=panel(i/8,j/6);p[2]+=.03;return p}),.02)
 for(let j=0;j<4;j++)box(stat,bar,x+side*.65,.21+j*.108,z,3.4+j*.32,.125,.58)
 wire(stat,oak,[[x,3.52,z],[x-side*1.4,.4,z+.3]],.023)
 }
 if(!fire)for(let j=-12;j<=12;j++)wire(stat,iron,Array.from({length:13},(_,k)=>[j*.31+.205*cos(k*PI/6),1.1+j*j*.009+.076*sin(k*PI/6),-3.7+.06*(j%2)]),.025)
 }
 for(let j=-4;j<=4;j++)if(j)box(stat,oak,j,.14,-2.45,.96,.12,.42)
 }else if(book===2){
 for(let i=-26;i<=26;i++){
 let x=i*.245,y=1.51+.31*cos(i*.8)+.65*abs(sin(i*.23))
 if(abs(x)<1.04)continue
 rod(stat,oak,[x,0,-4.8],[x,y,-4.8],.125,.115,8)
 rod(stat,canvasM,[x,y,-4.8],[x,y+.34,-4.8],.115,.001,8)
 }
 for(let s of [-1,1]){
 for(let y of [.47,1.27])box(stat,bar,s*3.67,y,-4.58,5.23,.13,.19)
 for(let j=0;j<5;j++)for(let d of [-1,1])rod(stat,oak,[s*(1.3+j*.95),0,-3.84+d*.44],[s*(1.3+j*.95),1.33,-3.84-d*.72],.073,.018)
 }
 }else if(book===3){
 for(let x of [-5,0,5]){
 let p=group(stat,x,1.58,-5),r=x?.74:1.07
 for(let d of [-1,1]){
 box(p,bar,d*.81,-.59,0,.16,2.06,.19,-d*.145)
 rod(p,red,[0,0,0],[0,0,d*.44],r*1.09,r,32)
 rod(p,canvasM,[0,0,d*.43],[0,0,d*.46],r*.97,r*.97,32)
 for(let j=0;j<32;j++){
 let a=j*PI/16
 ell(p,gold,r*.903*sin(a),r*.903*cos(a),d*.47,.027,.027,.018)
 }
 }
 box(p,oak,0,-1.07,0,2.3,.16,.32)
 for(let j=0;j<3;j++)wire(p,red,Array.from({length:33},(_,i)=>[(.17+j*.057)*sin(i*PI/16),(.17+j*.057)*cos(i*PI/16),.465]),.014)
 }
 }else if(book===4){
 for(let j=-3;j<=3;j++){
 let x=j*1.64,z=-4.1-.71*abs(j),h=2.82-abs(j)*.52
 for(let i=0;i<4;i++){
 let y=h*i/4,w=.64-.08*i
 box(stat,rock,x,y+h/8,z,w,h/4,w)
 box(stat,moon,x,y+.08,z,w+.29,.147,w+.29)
 box(stat,lightM,x,y+h/8,z+w*.51,w*.32,h/9,.04)
 rod(stat,stone,[x,y+h/4,z],[x,y+h/4+.17,z],w*.98,w*.48,4)
 }
 rod(stat,moon,[x,h,z],[x,h+.56,z],.14,.019)
 }
 }else if(book===5){
 for(let j of [-1,1,0]){
 let x=j*4.3,z=-5.8-abs(j)*2
 pole(x,4.61,z)
 for(let s of [-1,1]){
 surface(stat,j?red:canvasM,14,18,(u,v)=>[x+s*(.09+u*(1.87-.81*v)),.63+v*3.5,z+.31*sin(u*PI)+.06*cos(v*24)],2)
 for(let i=0;i<7;i++)box(stat,bar,x+s*(.88-.067*i),.73+i*.55,z+.09,1.82-.13*i,.064,.049)
 }
 box(stat,oak,x,.31,z,4.56,.78,1.49)
 }
 }else if(book===6){
 for(let i=-2;i<=2;i++){
 let x=i*2.19,z=-4.9+.41*abs(i),y=2.84-.44*abs(i)
 pole(x-.79,3.44,z);pole(x+.79,3.44,z)
 box(stat,red,x,3.11,z,2.02,.18,.36)
 rod(stat,bar,[x,y,z],[x,3.07,z],.046)
 let bronze=mat('#8d6840','bronze')
 rod(stat,bronze,[x,y-1.32,z],[x,y,z],.61,.331,32)
 ell(stat,bronze,x,y,z,.33,.17,.33)
 for(let j=0;j<3;j++)rod(stat,gold,[x,y-1.34+j*.49,z],[x,y-1.28+j*.49,z],.669-j*.113,.663-j*.113,32)
 }
 }else if(book===7){
 for(let j=-7;j<=7;j++){
 let h=Math.floor(3+6*abs(sin(j*.51)))
 for(let k=0;k<h;k++)box(stat,k%3?stone:rock,j*.86+rnd(-.03,.04),k*.36,-5.6,.817,.343,.68,rnd(-.033,.033))
 }
 for(let s of [-1,1]){
 box(stat,clay,1.32*s,1.46,-4.94,.41,3.52,.49,-s*.49)
 box(stat,bar,2.46*s,2.97,-4.71,2.92,.38,.64,s*.37)
 }
 }else if(book===8){
 for(let s of [-1,1])for(let j=0;j<3;j++){
 let x=s*(1.13+2.35*j),z=-5-j,h=2.4+j*.32
 rod(stat,clay,[x,0,z],[x,h,z],1.07,.67,8)
 for(let k=0;k<3;k++)rod(stat,stone,[x,h-.29*k,z],[x,h+.15-.29*k,z],.93,.91,8)
 for(let k=0;k<7;k++)ell(stat,k%2?lightM:scarlet,x+.22*sin(k),h+.46,z+.19*cos(k),.145,rnd(.35,1.08),.133,rnd(-.27,.27))
 light(x,h+.42,z,3)
 }
 }else if(book===9){
 for(let x of [-3.74,0,3.74]){
 let z=-5.31
 rod(stat,rock,[x,0,z],[x,2.44,z],1.3,.84,12)
 rod(stat,stone,[x,2.44,z],[x,4.96,z],.84,.34,12)
 for(let y of [.27,1.97,2.27,3.43])rod(stat,iron,[x,y,z],[x,y+.124,z],1.4-y*.2,1.4-y*.2,12)
 ell(stat,lightM,x,.73,z+1.11,.54,.74,.21)
 for(let j=-2;j<=2;j++)box(stat,iron,x+.19*j,.81,z+1.33,.056,1.5,.14)
 light(x,.69,z+1.12,2.59)
 }
 }else if(book===10){
 for(let sign of [-1,1])for(let n=0;n<2;n++){
 let x=sign*(1.63+n*3.61),z=-5.42-.8*n
 box(stat,oak,x,.43,z,3.08,.86,1.39)
 box(stat,canvasM,x,.86,z,3.19,.09,1.51)
 for(let side of [-1,1])pole(x+side*1.41,2.06,z)
 for(let i=0;i<9;i++){
 let u=x-1.44+.36*i
 let top=box(stat,i%2?red:canvasM,u,2.11,z,.366,.13,1.94);top.rotation.x=.19
 box(stat,i%2?red:canvasM,u,1.84,z+.91,.35,.27,.044)
 box(stat,bar,u,.41,z+.71,.072,.81,.033)
 ell(stat,i%2?gold:clay,u,1.02,z+.41,.101,.164,.11)
 }
 lantern(x,1.53,z+.07,.19)
 }
 for(let sign of [-1,1]){
 pole(sign*2.71,4.3,-7.8)
 box(stat,red,0,3.44,-7.8,6.35,.48,.29)
 box(stat,roof,0,3.8,-7.8,6.77,.25,.71)
 }
 for(let k=0;k<3;k++){
 let z=-3.7-k*1.5
 for(let s of [-1,1])pole(s*5.3,4.52,z)
 wire(stat,bar,Array.from({length:21},(_,i)=>[(i-10)*.53,2.38+k*.91+.0105*(i-10)**2,z]),.02)
 for(let j=-6;j<=6;j++)lantern(j*.77+.29*(k%2),1.77+k*.91+.022*j*j,z,.196)
 }
 }else{
 for(let j=-4;j<=4;j++){
 let x=j*1.52,z=-4.52+.071*j*j,h=2.21+.87*cos(j*.88)
 box(stat,stone,x,h/2,z,.42,h,.42);box(stat,moon,x,h,z,.63,.19,.66)
 ell(stat,gold,x,h+.24,z,.16,.19,.16)
 if(j===4)continue
 wire(stat,iron,Array.from({length:12},(_,i)=>[x+i*.138,h-.44*sin(i*PI/11)+.87*i/11*(cos((j+1)*.88)-cos(j*.88)),z]),.039)
 }
 for(let j=-2;j<=2;j++)box(stat,moon,j*1.12,.21,-3.72,1.1,.42,.73)
 }
 }
 batch(stat);batch(flora,false);foliage.finish();batch(far,false)
 return (t)=>{
 if(wheel)wheel.rotation.z=t*.34
 for(let {x,h,z,w,o} of flags){
 let p=o.geometry.attributes.position
 for(let i=0;i<p.count;i++){
 let u=(i%13)/12,v=Math.floor(i/13)/22
 p.setXYZ(i,x+w*(u-.5)+v*.54*(1+.3*sin(3*t+v*8)),h-.04-v*w*2.31+v*.068*sin(t*4+u*7+v*3),z+.18*v*sin(10*u-6*v+t*4))
 }
 p.needsUpdate=true;o.geometry.computeVertexNormals()
 }
 for(let [s,r] of lamps){s.scale.setScalar(r*(1+.09*sin(t*12+r)+.038*sin(t*29)))}
 }
}
