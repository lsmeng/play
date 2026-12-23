// Static assemblies are baked by material. Dimensions in metres, Y up.
export function workshop(T,tex){
 let props={},g,pi=Math.PI,{sin,cos}=Math
 const mat=(color,metalness=.35,roughness=.54,o={})=>new T.MeshStandardMaterial({color,metalness,roughness,...o})
 let white=mat(0xffeee1,.25,.65,{map:tex('c5_512',2),normalMap:tex('n5_512',2,true),normalScale:new T.Vector2(.55,.55)}),
 dark=mat(0x424147,.41),steel=mat(0x948880,.65,.34),rubber=mat(0x323038,.1,.9),glass=mat(0x192b3b,.54,.19,{emissive:0x082031}),red=mat(0xffb183,.3,.49,{map:tex('c4_512',2)}),foil=mat(0xe49241,.56,.38,{normalMap:tex('n4_512',3,true)}),blue=mat(0x254374,.4,.28),ice=mat(0xb5e3e8,.18,.38,{normalMap:tex('n7_1024',2,true)}),lamp=new T.MeshBasicMaterial({color:0xe3ffff}),amber=new T.MeshBasicMaterial({color:0xff5d22})
 const v=(...a)=>new T.Vector3(...a)
 function add(geometry,m,x,y,z,rx=0,ry=0,rz=0){
 let o=new T.Mesh(geometry,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);g.add(o);return o
 }
 function box(m,x,y,z,w,h,d,...r){return add(new T.BoxGeometry(w,h,d),m,x,y,z,...r)}
 function cy(m,x,y,z,r,h,t=r,...a){return add(new T.CylinderGeometry(t,r,h,32),m,x,y,z,...a)}
 function ball(m,x,y,z,w,h=w,d=w){let o=add(new T.SphereGeometry(1,24,12),m,x,y,z);o.scale.set(w,h,d);return o}
 function rod(m,r,a,b){let A=v(...a),B=v(...b),d=B.clone().sub(A),o=cy(m,...A.lerp(B,.5).toArray(),r,d.length());o.quaternion.setFromUnitVectors(v(0,1,0),d.normalize());return o}
 function tube(m,r,...p){add(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(t=>v(...t))),24,r,10),m,0,0,0)}
 function label(str,x,y,z,w,h,ang=0){
 let c=document.createElement('canvas');c.width=512;c.height=128;let a=c.getContext('2d');a.fillStyle='#312626';a.font='900 110px Arial';a.fillText(str,8,106,496)
 let map=new T.CanvasTexture(c);add(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}),x,y,z,0,ang)
 }
 function bake(id,f){
 if(props[id])return props[id].clone()
 g=new T.Group();f()
 let batches=new Map(),o=new T.Group()
 for(let mesh of g.children){
 mesh.updateMatrix();let geo=mesh.geometry;geo.applyMatrix4(mesh.matrix)
 let batch=batches.get(mesh.material)||{position:[],normal:[],uv:[],index:[]},offset=batch.position.length/3
 for(let key of ['position','normal','uv'])batch[key].push(...geo.attributes[key].array)
 for(let i of geo.index.array)batch.index.push(offset+i)
 batches.set(mesh.material,batch);geo.dispose()
 }
 for(let [m,b] of batches){let a=new T.BufferGeometry();a.setIndex(b.index);for(let key of ['position','normal','uv'])a.setAttribute(key,new T.Float32BufferAttribute(b[key],key=='uv'?2:3));let mesh=new T.Mesh(a,m);mesh.castShadow=mesh.receiveShadow=true;o.add(mesh)}
 props[id]=o;return o.clone()
 }
 function dish(x,y,z,r){
 cy(dark,x,y+.42,z,.052,.95)
 cy(white,x,y+.92,z,r*.46,.22,r,-.88,0,.12)
 rod(steel,.027,[x,y+.95,z],[x,y+1.37,z-.55]);ball(foil,x,y+1.37,z-.55,.09)
 }
 function tank(x,z,h,r,m=white,base=.65){
 cy(m,x,base+h/2,z,r,h);for(let d of [0,1]){ball(m,x,base+h*d,z,r,r*.56,r);cy(steel,x,base+h*d,z,r+.02,.085)}
 for(let d of [.17,.73,.81])cy(d==.73?red:dark,x,base+h*d,z,r+.022,d==.73?.16:.055)
 cy(steel,x,base+h+r*.5,z,.09,.27)
 }
 function feet(r,num=4,y=1.64){
 for(let i=0;i<num;i++){
 let a=(i+.5)*pi*2/num,x=Math.cos(a)*r,z=Math.sin(a)*r
 cy(dark,x,.12,z,.35,.18,.26);cy(steel,x,.25,z,.18,.28)
 rod(white,.107,[x,.3,z],[x*.66,y,z*.66]);rod(steel,.068,[x,.48,z],[x*.36,.72,z*.36])
 rod(red,.133,[x*.9,.3+(y-.3)*.29,z*.9],[x*.78,.3+(y-.3)*.65,z*.78])
 }
 }
 function panel(x,y,z,w,h,a=0){
 function piece(m,u,b,d,s,t,l){box(m,x+u,y+b*Math.cos(a)-d*Math.sin(a),z+b*Math.sin(a)+d*Math.cos(a),s,t,l,a)}
 piece(steel,0,0,0,w,.1,h);piece(blue,0,.06,0,w-.08,.03,h-.08)
 for(let i=1;i<16;i++)piece(i%4==0?white:steel,(i/16-.5)*w,.08,0,i%4==0?.028:.011,.013,h)
 for(let i=1;i<8;i++)piece(steel,0,.08,(i/8-.5)*h,w,.01,.011)
 }
 function lander(){
 feet(4.25,6,2.3)
 cy(dark,0,1.02,0,2.17,.78,2.8);cy(white,0,2.77,0,2.82,2.9,2.65)
 for(let [y,r,h,m] of [[1.38,2.91,.21,steel],[1.6,2.86,.15,red],[3.32,2.77,.14,red],[3.78,2.74,.52,glass],[4.1,2.81,.15,dark],[4.42,2.8,.55,white],[4.75,1.97,.18,steel],[4.93,1.4,.23,white],[5.09,1.16,.12,red]])cy(m,0,y,0,r,h,y==4.42?1.98:r)
 for(let i=0;i<24;i++){
 let a=i*pi/12,x=Math.sin(a),z=Math.cos(a)
 box(i%3?steel:white,x*2.74,3.76,z*2.74,i%3?.065:.27,.64,.12,0,a)
 if(i%3==1){box(steel,x*2.77,2.5,z*2.77,.064,1.66,.11,0,a);box(lamp,x*2.84,3.14,z*2.84,.36,.067,.08,0,a)}
 if(i%3==2)box(foil,x*2.67,1.06,z*2.67,.9,.54,.44,0,a)
 }
 for(let d of [-1,1]){
 tank(d*2.68,1.16,1.5,.38,white,1.73);box(red,d*1.04,2.17,2.6,.17,2.08,.4)
 rod(steel,.052,[d*.94,.9,3.1],[d*.94,.08,4.6])
 tube(foil,.08,[d*1.8,2.9,2.25],[d*2,1.86,2.52],[d*1.6,.68,2.96],[d*1,.46,3.38])
 box(white,d*3,2.26,-.42,.72,1.55,1.84)
 for(let i=0;i<9;i++)box(dark,d*3.39,2.6-i*.089,-.4,.09,.04,1.29)
 }
 box(white,0,2.02,2.77,1.97,2.28,.47);box(dark,0,2.03,3.02,1.42,2.13,.12);box(steel,0,1.99,3.11,1.26,1.96,.11)
 cy(dark,0,2.36,3.22,.41,.13,.41,pi/2);cy(glass,0,2.36,3.31,.32,.12,.32,pi/2)
 box(lamp,0,3.13,3.1,1.22,.09,.12)
 for(let i=0;i<6;i++)box(steel,0,1-i*.16,3.23+i*.28,1.8,.085,.31)
 for(let i=0;i<12;i++){
 let a=i*pi/6
 box(dark,2.77*sin(a),4.09,2.77*cos(a),.14,.14,.13,0,a)
 if(i==0||i==1||i==11)continue
 label(i%2?'MR   01':'III  II',2.82*sin(a),2.41,2.82*cos(a),1.14,.41,a)
 }
 label('MRS  01',1.8,2.63,2.19,1.13,.34,.69)
 dish(-1.28,4.72,.56,1.04)
 cy(steel,1.42,5.8,-.36,.05,2.64);cy(red,1.42,6.73,-.36,.063,.4);ball(amber,1.42,7.15,-.36,.1)
 for(let i=0;i<5;i++)box(steel,1.42,5.72+i*.21,-.36,.63,.03,.04)
 }
 function rover(){
 for(let d of [-1,1]){
 rod(steel,.042,[d*1.24,1.75,.11],[d*1.26,2.37,.11])
 box(red,d*1.25,2.34,.11,.09,.28,.24)
 box(white,d*1.1,1.56,-1.4,.1,.48,.76)
 for(let j=0;j<5;j++)box(steel,d*1.17,1.35+j*.081,-1.4,.06,.028,.56)
 }
 box(dark,0,.85,0,2.15,.46,3.84);box(white,0,1.36,.1,2.37,.68,3.94);box(foil,0,1.74,-.68,2.19,.24,2.54)
 box(white,0,1.94,1.22,2.17,.97,1.68);box(glass,0,2.1,1.46,2.23,.67,1.34);box(white,0,2.5,1.39,2.38,.14,1.68)
 box(red,0,1.38,2.13,2.32,.28,.23)
 for(let i of [-1,1]){
 for(let j of [-1,0,1]){let x=i*1.4,z=j*1.53
 rod(steel,.108,[x+i*.39,.64,z],[x+i*.36,1.39,z-j*.74])
 }
 box(lamp,i*.84,1.47,2.26,.4,.13,.1);box(amber,i*.9,1.5,-1.92,.32,.15,.08)
 box(white,i*1.09,2.1,2.09,.095,.73,.12)
 tank(i*.71,-1.79,.66,.29,white,1.6)
 tube(steel,.044,[i*1.18,1.59,-1.87],[i*1.26,1.89,-1.55],[i*1.26,1.88,.3])
 }
 for(let d of [-1,1]){box(steel,d*.88,1.22,-1.99,.48,.18,.13);box(amber,d*.88,1.37,-2.04,.33,.06,.1);box(dark,d*.76,1.08,2.24,.38,.21,.12);for(let i=0;i<5;i++)box(dark,d*1.212,1.5,-1+i*.21,.055,.23,.057)}
 for(let i=0;i<9;i++)box(steel,-.52+i*.13,1.15,2.26,.068,.19,.1)
 panel(0,2,-.52,2.33,1.52);cy(steel,0,2.97,.92,.067,1.12);box(white,0,3.51,.92,.86,.35,.39);for(let d of [-1,1])ball(glass,d*.19,3.5,1.12,.12)
 dish(-.85,2.2,-.75,.49);label('R–04',0,1.4,-1.88,1.08,.3,pi)
 }
 function machine(k){
 if(k==0)return lander()
 if(k==9)return rover()
 if(k==16){let z=0; cy(rubber,.0,0,z,.61,.56,.61,0,0,pi/2)
 for(let u=0;u<24;u++){let a=u*pi/12;box(dark,.0,0+Math.sin(a)*.6,z+Math.cos(a)*.6,.58,.054,.091,-a,.17)}
 for(let i of [-1,1])for(let [m,d,r] of [[steel,.29,.43],[dark,.31,.34],[white,.35,.26],[red,.38,.135]])cy(m,i*d,0,z,r,.07,r,0,0,pi/2)
return}
  if(k==17){
 cy(steel,0,.32,0,2.35,.48,2.18);cy(rubber,0,.61,0,1.65,.16)
 for(let d of [-1,1]){
 box(dark,d*1.86,.92,0,.46,1.14,.68)
 box(red,d*1.86,1.4,0,.5,.36,.78)
 rod(steel,.094,[d*1.99,1.22,0],[d*2.93,.2,0])
 }
 return
 }
 if(k==10){
 cy(dark,0,1.53,0,.88,1.49,.47)
 cy(white,0,5.2,0,1.14,6.6);cy(red,0,2.49,0,1.165,.54)
 cy(white,0,9.82,0,1.14,2.71,.04)
 for(let h of [2.03,4,6.7,8.4])cy(dark,0,h,0,1.17,.14)
 for(let d of [-1,1]){tank(d*1.14,0,3.6,.39,red,1.52);cy(steel,d*.95,.8,0,.41,.83,.26)}
 for(let i=0;i<8;i++){
 let a=i*pi/4
 rod(steel,.039,[1.15*sin(a),2.11,1.15*cos(a)],[1.15*sin(a),6.52,1.15*cos(a)])
 if(i%2)box(red,1.15*sin(a),7.48,1.15*cos(a),.45,1.31,.034,0,a)
 if(i%2==0)label('RV  3',1.17*sin(a),5.31,1.17*cos(a),1.18,.56,a)
 }
 cy(foil,0,3,0,1.17,.27);cy(steel,0,8.06,0,1.16,.13)
 for(let i=0;i<6;i++)cy(steel,0,.78+i*.14,0,.93-i*.041,.06)
 return
 }
 if(k==11||k==18){
 let flag=k==11?blue:foil
 for(let i of [-1,1]){
 cy(dark,4*i,.28,0,.64,.58);cy(white,4*i,2.55,0,.12,4.77)
 for(let j=1;j<6;j++)cy(flag,4*i,j*.81,0,.14,.33)
 cy(lamp,4*i,4.96,0,.19,.37)
 box(flag,4*i+.51,4.21,0,1.16,.66,.05,-.26)
 }return
 }
 if(k==12){
 tank(0,0,.86,.53,red,.33);cy(steel,0,2,0,.06,2.2);dish(.02,1.04,0,.85)
 for(let j=0;j<3;j++){let a=j*pi*2/3;rod(white,.065,[0,1,0],[1.15*sin(a),.05,1.15*cos(a)])}
 return
 }
 if(k===20){
 cy(dark,0,0,0,.56,.71)
 for(let i=0;i<8;i++){
 let a=i*pi/4
 box(i%2?red:foil,sin(a)*.57,0,cos(a)*.57,.24,.48,.12,0,a)
 }
 for(let h of [-.37,.37])cy(steel,0,h,0,.64,.14)
 return
 }
 if(k==19){
 // Pressure suit with chest couplers, joint seals, gold visor and PLSS.
 box(white,0,1.22,0,.54,.6,.35);box(steel,0,1.22,-.24,.43,.65,.27)
 box(red,0,1.32,.187,.46,.128,.038);box(dark,0,1.15,.20,.23,.15,.07)
 cy(dark,0,1.55,0,.22,.10);ball(white,0,1.78,0,.267,.27,.26)
 ball(foil,0,1.79,.12,.239,.205,.177);box(lamp,.232,1.83,.084,.07,.098,.092)
 for(let d of [-1,1]){
 ball(white,d*.15,.93,0,.155);rod(white,.127,[d*.15,.95,0],[d*.22,.15,.03])
 cy(red,d*.196,.42,.02,.134,.084);box(rubber,d*.22,.115,.09,.26,.22,.39)
 ball(white,d*.30,1.4,0,.124)
 let h=d===1?1.63:1.08,b=d===1?2.04:.87
 rod(white,.112,[d*.29,1.42,0],[d*.54,h,.07]);ball(dark,d*.54,h,.07,.11)
 rod(white,.093,[d*.54,h,.07],[d*.57,b,.19]);ball(dark,d*.57,b,.19,.11)
 }
 return
 }
 if(k==13){
 cy(white,0,1.22,0,1.78,1.47,1.14);cy(red,0,.53,0,1.83,.5);ball(dark,0,2,0,.97,.5,.97)
 box(lamp,0,2.45,0,.5,.19,.22);feet(2.12,3,1.32);return
 }
 if(k==14){
 feet(2.1);cy(steel,0,1.74,0,.28,3.2);cy(red,0,2.27,0,.33,.55)
 cy(white,0,4.41,0,1.14,.71,3.1,-.75)
 for(let i of [-1,1])rod(steel,.05,[2*i,4.93,0],[0,6.48,-2.37]);ball(foil,0,6.48,-2.37,.22);return
 }
 if(k==15){
 for(let d of [-1,1]){tank(d*1.24,0,4,1.11,white,.8);tube(steel,.12,[d*1.2,1,.91],[d*1.2,2,1.65],[0,2,1.73],[0,.62,1.93])}
 box(steel,0,.35,0,5,.65,3);return
 }
 if(k==8){box(foil,0,.76,0,2.1,1.47,1.64);for(let d of [-1,1])box(dark,d*.68,.77,0,.14,1.56,1.78);cy(steel,0,2,0,.04,2);ball(lamp,0,3,0,.16);return}
 feet(2.44);cy(dark,0,.62,0,1.97,.53);cy(white,0,.88,0,2.12,.2)
 if(k==1){
 for(let i=0;i<3;i++){let a=i*pi*2/3,x=Math.sin(a)*1.63,z=Math.cos(a)*1.63
 rod(red,.18,[x,.9,z],[x*.23,5.3,z*.23]);rod(steel,.076,[x,1.17,z],[0,4.1,0])}
 cy(dark,0,3,0,.25,5);for(let i=0;i<10;i++)cy(steel,0,1.14+i*.29,0,.53,.17,.28)
 cy(foil,0,4.86,0,.76,1.17);cy(white,0,5.51,0,.81,.29);tank(1.38,-.78,1.37,.46);tube(steel,.13,[1.3,2.25,-.78],[1.54,3.46,-.22],[0,5.39,0])
 }else if(k==3){
 cy(steel,0,3,0,.33,4.7);cy(red,0,1.6,0,.4,.49);cy(dark,0,4.86,0,.54,.5)
 for(let i of [-1,1]){panel(i*2.01,5.72,0,3.91,4.8,.43);rod(white,.103,[0,3.92,0],[i*2,5.6,0])}
 }else if(k==5||k==7){
 cy(white,0,1.87,0,2.5,1.8);ball(white,0,2.63,0,2.55,1.59,2.55)
 for(let i=0;i<10;i++){let a=i*pi/5;box(glass,Math.sin(a)*2.45,2.18,Math.cos(a)*2.45,1.15,.66,.17,0,a)}
 for(let i=0;i<10;i++){
 let a=(i+.5)*pi/5
 tube(steel,.039,[2.51*sin(a),2.75,2.51*cos(a)],[2.19*sin(a),3.46,2.19*cos(a)],[1.2*sin(a),4.07,1.2*cos(a)],[0,4.26,0])
 }
 cy(red,0,1.51,0,2.59,.16);dish(0,4,0,.64)
 }else if(k==4){for(let i=-1;i<=1;i++){box(white,i,1.91,0,.93,1.89,2.48);for(let j=0;j<8;j++)box(dark,i,1.31+j*.16,1.25,.75,.07,.06);box(red,i,2.97,0,.9,.18,2.34)}}
 else{for(let i of [-1,1])tank(i*.86,.15,k==2?3.8:2,.77,k==2?white:foil,1.34)
 for(let i of [-1,1])tube(steel,.103,[i*.89,1.48,.8],[i*.79,3,1],[0,3.2,1],[0,.5,1.4])
 if(k==6){cy(steel,0,2.7,-1,.58,3.56);for(let j=0;j<9;j++)cy(dark,0,2.37+j*.22,-1,1,.11)}
 else label('O2',.86,3.06,.945,.88,.38)}
 box(lamp,0,.8,2.14,.76,.11,.1)
 }
 return {unit:k=>bake(k,()=>machine(k)),pipe:(l,closed)=>bake('p'+l+closed,()=>{
 for(let i of [-1,1]){
 cy(i==1?white:red,i*.19,0,0,.158,l,.158,pi/2)
 for(let j=0;j<l;j+=2.2)cy(dark,i*.19,0,j-l/2,.193,.135,.193,pi/2)}
 box(steel,0,.01,0,.94,.58,.72);box(closed?red:foil,0,.3,0,.64,.17,.55)
 for(let j=1.5;j<l;j+=3)box(dark,0,-.34,j-l/2,.8,.63,.14)
 }),ice}
}
