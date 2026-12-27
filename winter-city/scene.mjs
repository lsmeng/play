import {works} from './works.mjs'
import {film} from './film.mjs'
import * as T from './three.core.js'
import {weather,day,rand} from './game.mjs'
import {stage} from './stage.mjs'
import {batch,town,paper,oak,wood,iron,slate,brick,copper} from './build.mjs'
const PI=Math.PI
function texture(size,fn,color=true){
 let el=document.createElement('canvas');el.width=el.height=size;fn(el.getContext('2d'),size)
 let t=new T.CanvasTexture(el);if(color)t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t
}
export async function setup(el,opt,par){
 const {WebGLRenderer}=await /*again*/__again(()=>import('./three.module.js')/*again*/),r=new WebGLRenderer({antialias:true,powerPreference:'high-performance'}),gpu=false
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(39,1,.55,650)
 el.append(r.domElement);r.shadowMap.enabled=!!opt.q;r.shadowMap.type=T.PCFShadowMap
 r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.15
 const skyColor=new T.Color(0xf8c6ab)
 scene.fog=new T.FogExp2(0xb2bdcd,.009)
 const hemi=new T.HemisphereLight(0xcce6ff,0x9893ae,1.32),sun=new T.DirectionalLight(0xffcd92,3.3)
 scene.add(hemi,sun,sun.target)
 sun.position.set(-40,39,-57)
 sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-65,right:65,top:65,bottom:-65,far:175,near:1});sun.shadow.mapSize.setScalar(2048);sun.shadow.bias=-.00038;sun.shadow.normalBias=.084
 const skyMap=texture(1024,(c,n)=>{
 const g=c.createLinearGradient(0,0,0,n);for(let [p,v]of [[0,'#415376'],[.25,'#5486b2'],[.5,'#e5a48c'],[.54,'#ffeacc'],[.8,'#ebc8b4'],[1,'#bed6ee']])g.addColorStop(p,v)
 c.fillStyle=g;c.fillRect(0,0,n,n)
 for(let i=0;i<1800;i++){let x=rand(i,8)*n,y=rand(i,3)*420+135;c.fillStyle='rgba(255,231,221,.045)';c.beginPath();c.ellipse(x,y,2+rand(i,7)*85,rand(i,9)*4,0,0,7);c.fill()}
 })
 const sky=new T.Mesh(new T.SphereGeometry(460,40,24),new T.MeshBasicMaterial({map:skyMap,side:T.BackSide,fog:false,toneMapped:false}));scene.add(sky)
 let seed=0,R=()=>rand(19,++seed)
 const grit=texture(512,(c,n)=>{
 c.fillStyle='#eeeeee';c.fillRect(0,0,n,n)
 for(let i=0;i<34;i++)for(let j=0;j<14;j++){
 let v=221+Math.floor(R()*34);c.fillStyle='rgb('+v+','+v+','+v+')';c.fillRect((j-i%2*.5)*40,i*16,39,15)
 }
 let v=c.getImageData(0,0,n,n);for(let k=0;k<v.data.length;k+=4){let d=(R()-.52)*58;for(let l=0;l<3;l++)v.data[k+l]+=d}c.putImageData(v,0,0)
 })
 grit.repeat.set(.27,.27);grit.anisotropy=4
 const mat=new T.MeshStandardMaterial({map:grit,bumpMap:grit,bumpScale:.18,roughness:.89,vertexColors:true})
 const glow=new T.MeshBasicMaterial({vertexColors:true,color:new T.Color().setScalar(2.7)})
 // Every pane knows its own centre, so the opening can light a street window by window.
 const north={value:new T.Vector4(0,0,0,1e6)},south={value:new T.Vector4(0,0,0,1e6)}
 function spread(m){
 m.onBeforeCompile=sh=>{
 sh.uniforms.north=north;sh.uniforms.south=south
 sh.vertexShader='attribute vec3 mid;uniform vec4 north,south;varying float wake;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 vec4 from=mid.z<8.?north:south;
 float gone=from.w-distance(mid,from.xyz)-4.*fract(sin(dot(mid,vec3(12.98,78.2,37.7)))*4375.85);
 wake=smoothstep(0.,1.2,gone)*(1.+1.1*exp(-max(0.,gone-1.)*.35));`)
 sh.fragmentShader='varying float wake;\n'+sh.fragmentShader.replace('#include <color_fragment>','diffuseColor.rgb=mix(vec3(.035,.05,.09),diffuseColor.rgb,wake);\n#include <color_fragment>')
 }
 return m
 }
 const awake=(p,rnd=0)=>{let v=(p.z<8?north:south).value;return Math.max(0,Math.min(1,(v.w-Math.hypot(p.x-v.x,p.y-v.y,p.z-v.z)-rnd)/1.5))}
 spread(glow)
 const aura=texture(128,(c,n)=>{
 let g=c.createRadialGradient(64,64,0,64,64,64)
 for(let [u,a] of [[0,1],[.1,.7],[.3,.24],[.6,.07],[1,0]])g.addColorStop(u,'rgba(255,255,255,'+a+')')
 c.fillStyle=g;c.fillRect(0,0,n,n)
 })
 const cloud=texture(128,(c,n)=>{
 for(let k=0;k<80;k++){let x=64+(R()-.5)*64,y=64+(R()-.5)*64,g=c.createRadialGradient(x,y,0,x,y,29)
 g.addColorStop(0,'#ffffff42');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(0,0,n,n)}
 })
 const watertex=texture(512,(c,n)=>{
 for(let i=0;i<24000;i++){let x=R()*n,y=R()*n,v=R()*110;c.fillStyle='rgba('+v+','+(v+54)+','+(v+66)+',.83)';c.fillRect(x,y,R()*38+1,1+R()*3)}
 })
 watertex.repeat.set(7,1)
 const watermat=new T.MeshStandardMaterial({map:watertex,roughness:.25,metalness:.23,bumpMap:watertex,bumpScale:.31})
 const water=new T.Mesh(new T.PlaneGeometry(310,15),watermat);water.rotation.x=-PI*.5;water.receiveShadow=true;scene.add(water)
 const iceMat=new T.MeshStandardMaterial({color:0x91bbca,map:grit,roughness:.44})
 let grade=!gpu&&opt.q?film(r,water,scene,cam):null
 const root=new T.Group();scene.add(root)
 const panes=[];let glints=[],smokes=[],wheels=[],windows=[],lamps=[],banks=[],people=[],ward=[],flash=[],flakes=[],crests=[],buried=[]
 function sprite(tex,x,y,z,w,h,c,add=true){
 let o=new T.Sprite(new T.SpriteMaterial({map:tex,color:c,fog:!add,transparent:true,depthWrite:false,blending:add?T.AdditiveBlending:T.NormalBlending}))
 o.scale.set(w,h,1);o.position.set(x,y,z);root.add(o);return o
 }
 function glint(x,y,z,w,id){let o=sprite(aura,x,y,z,w,w,0xff883c);glints.push({o,id})}
 function smoke(x,y,z,id){
 for(let k=0;k<(opt.q?7:3);k++)smokes.push({o:sprite(cloud,x,y,z,3,4,0xb3a9b1,false),x,y,z,id,u:R()})
 }
 const {A,W,house,fir,tower,lamp,mill}=town(root,mat,glow,R,glint,smoke,wheels,opt.q)
 const {box,cone,beam}=A
 // Glacial cirque, battlements and terraced outskirts
 for(let l=0;l<3;l++){
 const ridge=new T.PlaneGeometry(510,95,186,28),p=ridge.attributes.position,cols=[]
 for(let i=0;i<p.count;i++){
 let x=p.getX(i),u=p.getY(i)/95+.5
 let peak=38+16*Math.sin(x*.061+l*5)+11*Math.cos(x*.122+l*8)+4*Math.sin(x*.42+l)+25*l
 let y=peak*u-9+R()*3,z=-82-l*48-55*u+Math.sin(x*.24)*4+R()*6
 p.setXYZ(i,x,y,z);let c=new T.Color(y>peak*.63+R()*12?0xf1eeea:0x536281);cols.push(c.r,c.g,c.b)
 }
 ridge.setAttribute('color',new T.Float32BufferAttribute(cols,3));ridge.computeVertexNormals()
 root.add(new T.Mesh(ridge,new T.MeshLambertMaterial({vertexColors:true,flatShading:true,side:T.DoubleSide})))
 }
  box(0,-2,-94,380,6,80,paper);box(0,6,-74,320,13,4,slate);box(0,12.6,-74,320,.55,4.25,paper)
 for(let j=-75;j<76;j++)box(j*2,13.2,-72.4,1.25,1.5,1.23,0x75818d)
 for(let j=-6;j<=6;j++){let x=j*23;cone(x,9,-73,4.5,3.9,18,0x6c747c,12);cone(x,21,-73,5,0,7,j%2?brick:slate,12);cone(x,21.7,-73,4.4,0,6.6,paper,12)}
 for(let i=0;i<85;i++)fir((R()-.5)*260,2,-78-R()*28,8+R()*20,true)
 for(let sign of [-1,1]){
 box(0,-1.52,sign*45.5,310,5.8,76,paper)
 box(0,.55,sign*7.84,300,1.55,1.1,0x625d5c)
 box(0,1.44,sign*7.83,300,.24,1.3,paper)
 for(let i=-36;i<=36;i++){
 box(i*2,.52,sign*7.19,.25,2.18,.28,oak)
 box(i*2,1.65,sign*7.19,.29,.13,.32,paper)
 }
 for(let j=0;j<4;j++)for(let i=-14;i<=14;i++){
 let x=i*8.7+R()*1.5,z=sign*(15+j*10+R()*2)
 if(Math.abs(x)<38&&(j<2||sign===1))continue
 if(R()<.15)fir(x,1.4,z,7+R()*10,true)
 else house(x,1.39,z,5.5+R()*2.9,5+R()*10,7,Math.abs(x)<62&&sign<0?1:0)
 }
 }
 for(let j=-10;j<11;j++)house(j*9,2,-59-R()*4,7+R()*2,9+R()*11,8,1)
 tower(-16,1,-39,19,5.6,true);tower(-35,1,-53,22,4);tower(37,1,-36,22,5,true)
 for(let j=0;j<55;j++){
 let X=R()*96-48,Z=-26-R()*10
 if(j%4===0||Math.abs(X)>33)fir(X,1.38,Z,7+R()*9,j%2===0)
 }
 // The city closes around the river with twin floodgates and a ridge beyond.
 for(let side of [-1,1]){
 let X=side*91
 for(let z of [-6.7,6.7]){
 cone(X,9,z,4.7,3.8,20,0x787677,12)
 for(let k=0;k<8;k++){
 let a=k*Math.PI*.25
 box(X+3.65*Math.cos(a),18.9,z+3.65*Math.sin(a),1.08,1.25,1.25,slate,a)
 }
 cone(X,23,z,5.1,.1,8.5,copper,12)
 cone(X,24,z,4.38,.08,7.62,paper,12)
 cone(X,27.9,z,.08,.05,3,0xc89c53,5)
 box(X+1,28.6,z,2.5,1.2,.19,brick)
 for(let k of [7,11,15])W.box(X-side*4.15,k,z,.6,2,.65,0xffab45)
 }
 box(X,8.3,0,4.3,3.1,14,slate)
 box(X,10.04,0,4.66,.47,14.6,paper)
 for(let k=-7;k<=7;k++){
 box(X,3.35,k*.61,.39,7.1,.23,iron)
 if(!(k%2))W.box(X-side*2.2,8.62,k*.63,.32,.81,.43,0xffb162)
 }
 box(X+side*17,1,0,11,5,50,0x566777)
 for(let i=-6;i<=6;i++){
 let h=24+rand(i,11)*44
 cone(side*(138+rand(i,19)*57),h*.33,i*19,47,3,h,0x435a75,10,.27,i)
 cone(side*(138+rand(i,19)*57),h*.68,i*19,18,1,h*.36,paper,10,.27,i)
 }
 }
 A.finish();W.finish(false)
 const townParts=[]
 for(let j=0;j<6;j++){
 let X=(j%3-1)*23,Z=j<3?-16:15,sign=j<3?-1:1
 ward.push(new T.Vector3(X,1.6,Z+5.6))
 let win=spread(glow.clone()),b=batch(root,win);b.panes=panes[j]=[];windows.push(win)
 let h=[6.4,9,8.1,5,6.3,7][j],H=house(X,1.42,Z,8.3,h,7.9,2,j,b)
 for(let k of [-1,1]){
 let Y=Z+sign*(1+R()*3)
 house(X+7.78*k,1.42,Y,5.7+R(),3.4+R()*3.4,5.6,2,-1,b)
 fir(X+k*10.78,1.4,Z+(R()-.56)*11,5+R()*5.6)
 }
 if(j===2)mill(X,1.4+h,Z+5.2)
 if(j===1)tower(X-3.8,1.4,Z-2.3,12,2.56)
 if(j===0||j===5)for(let k=0;k<2;k++){
 let x=X-3+k*2,y=H+4-k*2
 cone(x,y*.5,Z-2,.83,.57,y,brick,12);cone(x,y,Z-2,.7,.72,.55,iron,12)
 smoke(x,y+.2,Z-2,j)
 }
 if(j===4)for(let l=0;l<4;l++){let x=X+5+l*.84;box(x,2.11,Z+4,.81,1.44,2.3,wood);box(x,2.9,Z+4,.89,.14,2.37,paper)}
 glint(X,h*.6+1.2,Z+4.48,11,j)
 for(let k of [-1,1])glint(X+k*2.85,3.1,Z+4.38,4,j)
 let light=new T.PointLight(0xff7724,0,15,1.55);light.position.set(X,4,Z+5.5);root.add(light);lamps.push(light)
 let snowRoof=new T.Group();root.add(snowRoof);snowRoof.position.set(X,H,Z);buried.push(snowRoof)
 let snow=batch(snowRoof,mat)
 for(let k=0;k<28;k++)snow.box((R()-.5)*1.5,.12,R()*8.4-4.2,1+R(),R()*.55+.21,.9,paper,(R()-.5)*.4)
 snow.finish()
 let parts=[A.finish(),b.finish(false)]
 townParts.push(parts)
 lamp(X-5,1.4,Z+4.6);lamp(X+8,1.4,sign*8.1)
 for(let i=0;i<52;i++)box(X-11+i*.43,1.397,Z+5.6+Math.sin(i*.4)*.15+(i%2?-.18:.18),.15,.024,.3,0x939fae,.03,1.5)
 for(let l=0;l<4;l++){
 let x=X-6+R()*12,z=sign*(8.6+R()*.6)
 if(Math.abs(x-X)>2){
 box(x,1.96,z,1.18,1.12,1.11,wood);box(x,2.56,z,1.25,.12,1.22,paper)
 for(let k of [-1,1])box(x+k*.43,1.94,z+.55,.11,1.09,.12,oak)
 }}
 }
 for(let j of [-1,1])for(let i=0;i<18;i++)fir(j*(30+R()*23),1.38,23+R()*16,7+R()*12)
 for(let i=-4;i<=4;i++)house(i*10,1.3,36+R()*6,7+R()*2,5+R()*4,7,2)
 let bridge=new T.Group();root.add(bridge)
 let bd=batch(bridge,mat)
 bd.box(0,1.01,0,4,.74,16,oak)
 for(let i=-18;i<=18;i++)bd.box(0,1.4,i*.42,4.3,.14,.39,i%3?0xc1bab0:0xdfdcd7)
 for(let j of [-1,1]){
 bd.box(j*2,2.33,0,.2,.18,15.45,wood)
 bd.box(j*2,2.45,0,.22,.07,15.45,paper)
 for(let k=-4;k<=4;k++)bd.box(j*2,.9,k*1.85,.27,3.4,.27,oak)
 }
 bd.finish()
 let ice=new T.Group();root.add(ice)
 let frost=batch(ice,mat)
 for(let k=0;k<320;k++){
 let x=(R()-.5)*130,z=(R()-.5)*14
 frost.box(x,.156,z,.15+R()*2,.09+R()*.06,.2+R()*.5,0xe0eff9,0,R()*3)
 if(k%4===0)frost.box(x,.15,z,.06,.04,R()*4,0x527086,0,R()*PI)
 }
 frost.finish(false)
 // Crossing, brass flags and charcoal trails
 let marker=new T.Group();root.add(marker)
 let staff=batch(marker,mat);staff.cone(0,5,0,.082,.056,10,iron);staff.box(1.21,8.8,0,2.47,1.53,.08,0xbd281e);staff.box(1.28,8.8,.05,.6,.63,.04,paper,.785);staff.finish()
 // Seven roads. Crossings detour around the houses on the near quay.
 const roads=[],lightRail=new T.MeshBasicMaterial({color:new T.Color(4.2,1.14,.18)})
 for(const [i,j] of [[0,1],[1,2],[3,4],[4,5],[0,3],[1,4],[2,5]]){
 const a=ward[i],b=ward[j],X=a.x,U=X+(i===2?11.5:-11.5)
 let stops=j===i+1?[a,b]:[a,new T.Vector3(X,1.65,7),new T.Vector3(X+(U-X)*.23,1.65,8.25),new T.Vector3(U,1.65,8.8),new T.Vector3(U,1.65,19.7),b]
 let curve=new T.CurvePath()
 for(let k=1;k<stops.length;k++)curve.add(new T.LineCurve3(stops[k-1],stops[k]))
 const tube=new T.Mesh(new T.TubeGeometry(curve,96,.115,5,false),lightRail)
 root.add(tube)
 let spark=sprite(aura,0,0,0,4.6,4.6,0xffbd67)
 roads.push({i,j,tube,spark,curve})
 }
 const stone=new T.Group();root.add(stone)
 const chunk=batch(stone,mat),coal=batch(stone,glow)
 chunk.emit(new T.DodecahedronGeometry(.63),0,0,0,1,1.22,.95,0x38272a)
 for(let i=0;i<8;i++)coal.box(Math.sin(i*4)*.54,.14*Math.sin(i*7),Math.cos(i*4)*.54,.1,.48,.12,0xff4716,i)
 chunk.finish();coal.finish(false)
 let plume=sprite(aura,0,0,0,3.4,3.4,0xff5313)
 function incoming(k,t){
 stone.visible=plume.visible=true
 stone.position.set(-4+(k-1)*4.4,6.7+8*(1-t)+Math.sin(t*Math.PI)*3,-32+26*t)
 stone.rotation.set(6*t,k*3,7*t)
 plume.position.copy(stone.position)
 }
 const ferry=new T.Group();root.add(ferry)
 const hull=batch(ferry,mat),deck=batch(ferry,glow)
 for(let i=-10;i<=10;i++){
 let w=1.62-.012*i*i
 hull.box(i*.44,.42,0,.45,.59,w*2,oak)
 for(let j of [-1,1]){
 hull.box(i*.44,.8+i*i*.003,w*j,.45,.68,.14,wood)
 hull.box(i*.44,1.18+i*i*.003,w*j,.46,.12,.17,0xeab968)
 }
 }
 for(let i=-1;i<=1;i++)hull.box(i*1.8,1.08,0,.6,.18,2.95,wood)
 hull.cone(-2.8,3,0,.1,.07,5,oak)
 hull.box(-1.83,4.62,0,1.94,1.3,.06,0xb12b27)
 hull.box(-1.79,4.61,.04,.55,.55,.02,paper,.785)
 for(let j of [-1,1]){deck.box(3,1.58,j*.84,.38,.65,.38,0xff9232);hull.cone(3,2,j*.84,.42,.03,.29,iron)}
 hull.finish();deck.finish(false)
 let dawn=sprite(aura,0,0,0,9,9,0xff9b55)
 box(0,-1.52,123.5,310,5.8,80,paper) // near bank, seen only from the tall portrait camera
 const ground=A.finish(),lights=W.finish(false)
 const districts=works(root,mat,glow,cloud,aura)
 for(let k=0;k<22;k++){
 let o=new T.Group();root.add(o);people.push(o)
 let b=batch(o,mat),c=[0x633733,0x273344,0x70352c,0x274552][k%4]
 b.cone(0,.94,0,.35,.21,.93,c,7);b.cone(0,1.55,0,.2,.16,.39,oak,7);b.cone(0,1.74,0,.245,.095,.18,c,8)
 for(let j of [-1,1]){b.box(j*.126,.36,0,.154,.67,.2,iron,j*.18,0,j*.36);b.box(j*.29,1,0,.14,.67,.19,c,j*.18)}
 b.finish()
 }
 const open=stage({root,mat,glow,aura,sprite,panes,batch,awake,lamps,north,south,people})
 const count=opt.q?4200:850,pts=new Float32Array(count*3)
 for(let i=0;i<count;i++)pts.set([R()*136-68,R()*68,R()*126-70],i*3)
 let geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pts,3))
 let snow=new T.Points(geo,new T.PointsMaterial({map:aura,color:0xffffff,size:.42,opacity:.95,transparent:true,depthWrite:false}));root.add(snow)
 let veil=0,shade=new T.Color();const deep=new T.Color(0x141c33),blue=new T.Color(0x7f9ad8)
 crisp.on(()=>{quality=-1});let weatherTick=0,quality=opt.q,state,mode,time=0,old=0,close=0,frame=0,hot=[0,0,0,0,0,0]
 let eye=new T.Vector3(),target=new T.Vector3(),aim=new T.Vector3(),dest=new T.Vector3()
 function draw(s,m){
 state=s;mode=m
 if(quality!==opt.q||innerWidth!==r.domElement.clientWidth||innerHeight!==r.domElement.clientHeight||!frame){
 quality=opt.q;r.shadowMap.enabled=!!quality
 if(quality&&!gpu&&!grade){water.material=watermat;grade=film(r,water,scene,cam);watermat.needsUpdate=true}
 r.setPixelRatio(opt.q/*ps+*/||self.__ps/*ps-*/?crisp.ratio(1/*ps+*/,...(self.__ps?[0,0,0.72]:[])/*ps-*/):.72);r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 }
 let w=weather(s)
 marker.position.copy(ward[w.flag]);marker.position.x-=4.5
 stone.visible=plume.visible=false
 for(let road of roads){
 let {i,j,tube}=road,k=s.path.indexOf(i),h=s.path.indexOf(j)
 tube.visible=!m&&s.status==='play'&&Math.min(k,h)>=0&&Math.abs(k-h)===1
 road.forward=k<h
 }
 bridge.position.x=(w.bridge-1)*23;ice.visible=w.ice
 water.material=w.ice?iceMat:watermat;water.position.y=w.ice?.1:0
 for(let j=0;j<6;j++)buried[j].scale.y=.28+(s.clear===j?0:s.snow[j])*.78
 }
 function loop(t){
 let dt=Math.min(.06,(t-old)*.001),slow=Math.min(.16,(t-old)*.001);old=t;frame++;if(mode!=='pause')time+=dt;else dt=0
 if(!state)return
 let s=state,show=mode==='open'?open.frame(slow,time,cam):null,home=mode==='home',task=mode==='task',street=!!show||home||close||task||['won','letter','end'].includes(s.status),osc=opt.still?0:Math.sin(time*.17)
 const a=cam.aspect
 const ending=s.status==='end'&&!home
 ferry.visible=dawn.visible=ending
 if(ending){
 ferry.position.set(11+osc*2,.73+Math.sin(time*1.7)*.07,0)
 ferry.rotation.x=Math.sin(time)*.04
 dawn.position.copy(ferry.position);dawn.position.add(new T.Vector3(3,1.55,.95))
 dest.set(24,5.15,7.5);aim.set(10,4.25,-6)
 }else if(show){
 dest.copy(show.eye);aim.copy(show.aim)
 }else if(task&&s.c>2){
 let presets=[
 null,null,null,
 [23,7,3,10,8,-8],[2,5,6,-20,4,-10],[16,6,11,20,8,-5],
 [2,5,8,1,10,-10],[26,8,7,10,15,-10],[30,6,5,-1,4,-6],
 [-6,6,5,-24,10,-16],[30,5,7,17,4,-5],[30,4,5,15,6,1]]
 let [x,y,z,u,v,w]=presets[s.c]
 dest.set(x+osc*1.2,y,z);aim.set(u,v,w)
 }else if(task&&s.c===1){
 dest.set(26+osc*1.8,5.6,4);aim.set(-14,1.5,-3)
 }else if(task&&s.c===2){
 dest.set(-9+osc,6,3);aim.set(3,10,-17)
 }else if(!home&&s.status==='won'){
 dest.set(30+osc*2,23,33);aim.set(0,12,-19)
 }else if(street){
 dest.set(home?23+osc*2:7,home?6.3:3.9,home?5:4);aim.set(home?1:-10,home?7:4,-16)
 }else{
 let zoom=Math.max(1,1.65/a)
 let offset=s.c?Math.sin(s.c*4)*6:0;dest.set(offset,50*zoom,64*zoom);aim.set(0,3,0)
 }
 let f=(!opt.still&&frame>1&&!show)?1-Math.exp(-dt*5):1
 eye.lerp(dest,f);target.lerp(aim,f);cam.position.copy(eye);cam.lookAt(target);sky.position.copy(cam.position);sky.position.y=0
 districts(s,time,home||!!show)
 let sunset=home?.85:.19+.8*((s.d+1)%4)/3
 if(!home){
 if(s.c===8)sunset=1.12
 if(s.c===11)sunset*=.48
 if(s.c===9||s.c===4)sunset=.96
 }
 hemi.intensity=1.69-sunset*1.24;sun.intensity=4-sunset*3.31
 sun.color.set(0xffedd5).lerp(skyColor,sunset)
 scene.fog.color.set(0xacccdf).lerp(new T.Color(0x64779b),sunset)
 marker.visible=!street;if(!home&&s.c===8){scene.fog.color.set(0x324058);sky.material.color.set(0x414074)}
 else if(!home&&s.c===9){scene.fog.color.set(0xc87151);sky.material.color.set(0xff8866)}
 else sky.material.color.set(0xffffff)
 if(!home&&s.c===11)water.position.y=1+Math.sin(time*.73)*.11
 if(ending){
 bridge.visible=ice.visible=snow.visible=false
 sky.material.color.set(0xffcfad);scene.fog.color.set(0xefaf88);sun.color.set(0xffc28c)
 sun.intensity=3.6;hemi.intensity=1.25
 }else bridge.visible=snow.visible=true
 // Night over the opening. It lifts off slowly, and the first two guided evenings keep some of it.
 veil=show?1:Math.max(home?0:s.guide?[.62,.35,0][Math.min(2,s.d)]:0,veil*Math.exp(-dt*1.6));if(!show)open.march(dt)
 if(veil>.01){
 const k=show?show.dark:.42,m=(a,b)=>a+(b-a)*veil
 hemi.intensity=m(hemi.intensity,.5*(1-k)+.1*k);sun.intensity=m(sun.intensity,.75*(1-k)+.13*k)
 sun.color.lerp(blue,.75*veil);scene.fog.color.lerp(deep,(.45+.5*k)*veil);sky.material.color.lerp(shade.set(0x8d8fb4).lerp(deep,k),veil)
 }
 cam.fov+=((show?.fov||39)-cam.fov)*(show?1:f);cam.updateProjectionMatrix()
 scene.fog.density=show?show.fog:street?.010:.0046/Math.max(1,1.65/cam.aspect/1.3)
 for(let i=0;i<6;i++){
 let ruin=s.ruins?.[i]&&!home
 for(let part of townParts[i]){
 let y=part.scale.y
 part.scale.y+=( (ruin?.5:1)-y )*Math.min(1,dt*8)
 part.position.y=1.42*(1-part.scale.y)
 }
 buried[i].position.y=townParts[i][0].scale.y*(i===1?14.96:[12.39,0,14.09,10.99,12.29,12.99][i])
 let on=show?show.hot[i]:home||ending||s.path.includes(i)||!s.path.length&&s.last?.path.includes(i)
 hot[i]+=((+on||0)-hot[i])*Math.min(1,dt*(show?4:6))
 windows[i].color.setRGB(.1+hot[i]*3,.15+hot[i]*1.64,.27+hot[i]*.66)
 if(!show||!show.held(i))lamps[i].intensity=hot[i]*(41+Math.sin(time*8+i)*4)*(show?1.5:1)
 }
 glints.forEach(({o,id})=>o.material.opacity=(id<0?.92*(show?awake(o.position):1):hot[id]*.66)*(.92+Math.sin(time*5+o.position.x)*.08))
 for(let p of smokes){
 let u=p.u=(p.u+dt*.105)%1
 p.o.position.set(p.x+u*u*8+Math.sin(u*6+p.z)*u,p.y+u*11,p.z)
 p.o.scale.setScalar(1.55+u*6);p.o.material.opacity=(1-u)*.445*(p.id<0?.8*(show?awake(p):1):hot[p.id])
 }
 for(let w of wheels)w.rotation.z-=dt*(.18+hot[2]*.55)
 people.forEach((o,k)=>{
 let u=(k*19+time*.93)%64;o.position.set(u-32,1.45+.04*Math.sin(time*10+k),k%2?-9-k%3*.56:20+k%4*.47);o.rotation.y=1.57;o.visible=street&&!show||hot[(k%2?0:3)+Math.floor(u/21.34)]>.5
 })
 for(let {tube,spark,curve,forward} of roads){
 spark.visible=tube.visible&&!opt.still
 if(spark.visible){let u=(time*.5)%1;curve.getPoint(forward?u:1-u,spark.position);spark.position.y+=.35}
 }
 weatherTick+=dt
 while(weatherTick>=1/30){
 weatherTick-=1/30
 for(let i=0;i<count;i++){
 pts[3*i+1]-=(1/30)*(1.4+i%7*.3);pts[3*i]+=(1/30)*(.83+Math.sin(time+i)*.6)
 if(pts[3*i+1]<0){pts[3*i+1]=64;pts[3*i]=Math.random()*136-68}
 }
 geo.attributes.position.needsUpdate=true
 }
 watertex.offset.x=time*.009
 if(grade&&quality)grade(frame,target);else r.render(scene,cam);if(api.onframe)api.onframe(dt)
 }
 let api={open,incoming,draw,crossing(){let p=new T.Vector3(bridge.position.x,3,0).project(cam);return [(p.x+1)*50,(1-p.y)*50]},spot(i){let p=open.spot(i).clone().project(cam);return [(p.x+1)*50,(1-p.y)*50]},point(i){let p=ward[i].clone().project(cam);return [(p.x+1)*50,(1-p.y)*50]},focus(k){close=k},stats:()=>[frame,r.info.render.calls,r.info.render.triangles,r.info.memory]}
 r.setAnimationLoop(loop);return api
}
