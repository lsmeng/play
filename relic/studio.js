import * as T from 'three'
import {M,V,PI,tau,canvasMap,box,disc,mesh,ring,lathe,sphere,group,line,print,screw,ticks,dial,gear,around,bake,rng} from './shop.js'
import {texture,uv,uniform,vec2,vec3,vec4,float,clamp,mix,smoothstep,abs,max,sin,dot,fract,screenCoordinate} from 'three/tsl'
const {sin:S,cos:C}=Math
function studio(){
 const N=512,H=N/2,data=new Uint16Array(N*H*4),f=T.DataUtils.toHalfFloat
 for(let j=0;j<H;j++)for(let i=0;i<N;i++){
  let u=(i/N-.5)*tau,v=j/H*PI,x=C(u)*S(v),y=-C(v),z=S(u)*S(v)
  let k=(j*N+i)*4,a=.09+.24*Math.max(y,0),c=[a*.81,a,a*1.15]
  function add(r,g,b,w){c[0]+=r*w;c[1]+=g*w;c[2]+=b*w}
  if(z>.1){
   if(x<-.33&&x>-.91&&y>-.44&&y<.78)add(9,6.8,4.3,x<-.75?.26:1)
   if(x>.45&&x<.75&&y>-.62&&y<.77)add(3,5.8,8,1)
   if(y>.48&&y<.78&&x>-.3&&x<.4)add(5,4.5,3,Math.abs(x)>.03?1:.1)
   if(x>-.15&&x<.19&&y<.15&&y>-.28)add(.37,.32,.25,1)
  }
  if(z<-.3&&Math.abs(x)>.5&&y>-.2)add(2,1.6,1,1)
  if(y<-.7)add(.65,.35,.14,1)
  data.set([f(c[0]),f(c[1]),f(c[2]),f(1)],k)
 }
 let tex=new T.DataTexture(data,N,H,T.RGBAFormat,T.HalfFloatType)
 tex.mapping=T.EquirectangularReflectionMapping;tex.needsUpdate=true;return tex
}
function chart(p){
 let a=group(p,-3.9,1.24,.11);a.rotation.z=.29
 for(let j=0;j<5;j++)box(a,M.paper,.017*j,0,-j*.017,5.3,6,.015,0).rotation.z=.008*j
 print(a,0,0,.012,5.25,5.95,(c,w,h)=>{
  let rand=rng();c.scale(w/800,h/950);c.strokeStyle='#291e18';c.fillStyle='#402922';c.lineWidth=3
  c.strokeRect(29,30,742,886);c.lineWidth=1;c.strokeRect(36,37,728,872)
  c.font='32px serif';c.fillText('NO. 013      /      VII',430,92)
  for(let i=0;i<22;i++){c.strokeRect(36,110+i*36,728,36)}
  c.translate(388,488);for(let i=0;i<64;i++){c.beginPath();c.moveTo(0,0);c.lineTo(330,0);c.stroke();c.rotate(tau/64)}
  for(let j=0;j<20;j++){c.beginPath();c.arc(0,0,93+j*12,0,tau);c.stroke()}
  c.beginPath();for(let i=0;i<120;i++){c.lineTo(40+66*Math.sin(i*.12)+rand()*23,i*6-310)}c.stroke()
  c.strokeStyle='#932f1e';c.lineWidth=9;c.strokeRect(-275,250,135,110)
 })
}
export function setScene(scene,r,low){
 scene.background=new T.Color(0x1f2019)
 scene.environment=studio();scene.environmentIntensity=.55
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
 const key=new T.DirectionalLight(0xffe6be,2.55)
 key.position.set(-4.5,5.5,6);key.castShadow=true;key.shadow.mapSize.setScalar(low?1024:2048)
 Object.assign(key.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:1,far:21})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.bias=-.00021;key.shadow.normalBias=.008;key.shadow.radius=3
 let rim=new T.DirectionalLight(0x95d8ff,1.86);rim.position.set(4,3,.8)
 let lamp=new T.PointLight(0xffa052,8.8,10,2);lamp.position.set(-3.95,3.4,1.54)
 scene.add(key,rim,lamp,new T.HemisphereLight(0xfff4df,0x594233,.42))
 let a=group(scene,0,0,-1.18)
 box(a,M.walnut,0,0,-.25,40,40,.4,0)
 let pad=group(a,.33,0,0);pad.rotation.z=-.105
 box(pad,M.velvet,0,0,0,8.32,7.42,.16,.09)
 for(let t of [-1,1])for(let j=0;j<2;j++){
  box(pad,M.bronze,t*(4-j*.06),0,.08,.014,7.1,.01,0)
  box(pad,M.bronze,0,t*(3.55-j*.06),.08,8,.014,.01,0)
 }
 chart(a)
 let lampbase=group(a,-3.89,3.8,.24)
 lathe(lampbase,M.bronze,0,0,0,[[0,0],[1,0],[1,.12],[.9,.16],[.84,.32],[.45,.39],[.2,.53],[0,.53]])
 ring(lampbase,M.gold,0,0,.21,.92,.026)
 ring(lampbase,M.brass,0,0,.39,.51,.059)
 disc(lampbase,M.black,0,0,.57,.18,.11)
 disc(lampbase,M.ink,0,0,.676,.075,.171)
 lathe(lampbase,M.glass,0,0,.414,[[.448,0],[.53,.12],[.56,.32],[.449,.66],[.353,.86],[.349,1.07]])
 around(lampbase,4,.587,.759,g=>disc(g,M.brass,0,0,0,.023,.9))
 ring(lampbase,M.gold,0,0,1.51,.349,.028)
 ring(lampbase,M.brass,0,0,1.45,.348,.017)
 const flame=group(lampbase,0,0,.739)
 flame.rotation.x=.65
 lathe(flame,M.lamp,0,0,0,[[0,0],[.115,.073],[.112,.21],[.052,.33],[0,.59]])
 sphere(flame,M.beam,0,-.079,.162,.104).scale.z=1.64
 const halo=canvasMap(128,128,c=>{
  const g=c.createRadialGradient(64,64,1,64,64,64)
  g.addColorStop(0,'#fff6af');g.addColorStop(.22,'#ffaf42bb');g.addColorStop(1,'#ff6b0800')
  c.fillStyle=g;c.fillRect(0,0,128,128)
 })
 const glow=mesh(lampbase,new T.PlaneGeometry(1.66,1.66),new T.MeshBasicMaterial({map:halo,color:new T.Color(3,2.1,1.3),transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,-.12,1.34)
 let compass=group(a,4.71,1.51,.03);compass.rotation.z=.38
 disc(compass,M.brass,0,0,.12,1.13,.31);ring(compass,M.gold,0,0,.28,1.06,.075)
 disc(compass,M.dark,0,0,.29,1,.07);ticks(compass,.95,.34,72,.85);dial(compass,.72,.35,8,.16,0,j=>['N','NE','E','SE','S','SW','W','NW'][j])
 box(compass,M.red,0,.36,.38,.09,.68,.08);box(compass,M.white,0,-.36,.38,.09,.68,.08)
 disc(compass,M.glass,0,0,.45,1,.05)
 ring(compass,M.brass,0,1.32,.25,.29,.054)
 let div=group(a,4.17,-.41,.23);div.rotation.z=-.55
 for(let j of [-1,1]){
  let arm=group(div);arm.rotation.z=j*.21
  box(arm,M.brass,0,-1.08,0,.15,2.25,.11)
  box(arm,M.black,0,-.97,.06,.05,1.51,.018,0)
  box(arm,M.steel,0,-2.55,0,.048,.85,.05)
 }
 disc(div,M.brass,0,0,.09,.22,.17);screw(div,0,0,.19,.13)
 let tech=group(a,-2.82,-2.56,.21);tech.rotation.z=.57
 for(let j=0;j<3;j++){let g=group(tech,j*.89,0,j*.08);gear(g,.56-j*.11,27,.08,M.bronze);ring(g,M.gold,0,0,.17,.39-j*.076,.02);disc(g,M.brass,0,0,.095,.118,.23);screw(g,0,0,.21);around(g,6,.22-j*.04,.078,b=>box(b,M.bronze,0,0,0,.066,.37-j*.06,.114))}
 for(let j=0;j<3;j++){let pen=group(a,-6.55+j*.27,-1.74,.25);pen.rotation.z=-.31
 box(pen,M.iron,0,0,0,.2,4,.16,.07);box(pen,M.gold,0,1.8,0,.23,.39,.2)}
 // soft contact occlusion against the blotter
 function shadow(x,y,z,w,h,angle,strength=.74,r=.6){
  let map=canvasMap(256,256,c=>{
   let g=c.createRadialGradient(128,128,0,128,128,128)
   g.addColorStop(0,'black');g.addColorStop(r,'rgba(0,0,0,.9)');g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(0,0,256,256)
  })
  let q=mesh(a,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,color:0x090704,transparent:true,opacity:strength,depthWrite:false}),x,y,z)
  q.rotation.z=angle;q.renderOrder=-2;return q
 }
 shadow(4.76,1.52,.096,3.33,3.33,0)
 shadow(4.25,-1.47,.093,.61,3.84,-.33,.9)
 shadow(3.67,-1.55,.093,.56,3.8,-.76,.9)
 shadow(-2.02,-2.41,.09,3.57,1.35,.33)
 shadow(-3.89,3.8,.16,2.8,2.8,0)
 shadow(.19,-.32,.154,7.34,7.29,0,.99,.74)
 shadow(.66,-.83,.151,7.91,7,0,.71,.46)
 bake(a);a.userData.shadow=key.shadow;const lampOn=M.lamp.color.clone(),beamOn=M.beam.color.clone();let was=1
 a.userData.flame=e=>{if(e===was)return;was=e;M.lamp.color.copy(lampOn).multiplyScalar(e);M.beam.color.copy(beamOn).multiplyScalar(e);glow.material.color.setRGB(3*e,2.1*e,1.3*e)}
 key.shadow.autoUpdate=false;key.shadow.needsUpdate=true;return a
}
export function lens(r,low){
 let out=new T.RenderTarget(4,4,{type:T.HalfFloatType,samples:low/*ps+*/&&!self.__ps/*ps-*/?0:4})
 out.depthTexture=new T.DepthTexture(4,4,T.UnsignedIntType)
 let px=uniform(new T.Vector2()),aspect=uniform(1)
 let u=uv(),rgb=a=>texture(out.texture,a).rgb,depth=a=>float(16).div(float(80).sub(texture(out.depthTexture,a).r.mul(79.8)))
 let d=depth(u).toVar(),col=rgb(u).toVar(),blur=vec3(0),occ=float(0)
 let n=low?5:10
 let focus=uniform(11.65)
 const coc=clamp(abs(d.sub(focus)).sub(.93).mul(2.85),0,5.2).toVar()
 for(let j=0;j<n;j++){
  let k=(j+.7)/n,v=vec2(C(j*2.39996),S(j*2.39996)).mul(px).mul(Math.sqrt(k))
  let sam=rgb(u.add(v.mul(coc))).toVar()
  blur=blur.add(sam)
  let diff=d.sub(depth(u.add(v.mul(low?10:17)))).toVar()
  occ=occ.add(smoothstep(.022,.12,diff).mul(float(1).sub(smoothstep(.23,.86,diff))))
 }
 let a=mix(col,blur.div(n),smoothstep(.5,3.8,coc)).mul(float(1).sub(occ.mul(1.06/n)))
 let q=u.sub(.5),vig=float(1).sub(dot(q,q).mul(1.17))
 let noise=fract(sin(dot(screenCoordinate.xy,vec2(12.9898,78.233))).mul(43758.5453)).sub(.5)
 let x=a.mul(vig).mul(.84).toVar()
 let mapped=clamp(x.mul(x.mul(2.51).add(.03)).div(x.mul(x.mul(2.43).add(.59)).add(.14)),0,1)
 let mat=new T.NodeMaterial();mat.fragmentNode=vec4(mapped.add(noise.mul(.009)),1);mat.depthTest=mat.depthWrite=false
 let quad=new T.QuadMesh(mat)
 return (scene,cam,f)=>{
  focus.value+=(f-focus.value)*.13
  let {width:w,height:h}=r.domElement
  if(w!==out.width||h!==out.height){out.setSize(w,h);px.value.set(1/w,1/h);aspect.value=w/h}
  r.setRenderTarget(out);r.render(scene,cam);r.setRenderTarget(null);quad.render(r)
 }
}
export function cabinet(scene){
 const wall=group(scene)
 let {black,brass,bronze,walnut,gold,wood,iron,velvet}=M
 box(wall,walnut,0,0,-6.85,38,25,.6,0)
 // oak specimen drawers beyond the work bench
 for(let i=-6;i<=6;i++)for(let j=-1;j<=3;j++){
  let g=group(wall,i*1.98,j*1.48,-5.83+sinSeed(8*j+i)*.27)
  box(g,black,0,0,-.17,1.977,1.476,.56,0)
  box(g,(i+j)%4?walnut:wood,0,0,.099,1.91,1.42,.21,.061)
  box(g,bronze,0,.13,.223,.858,.472,.09)
  box(g,M.paper,0,.13,.28,.71,.307,.025)
  box(g,black,0,.13,.299,.429,.057,.013,0)
  for(let k of [-1,1])box(g,brass,.25*k,-.3,.364,.089,.119,.33)
  box(g,brass,0,-.3,.48,.6,.091,.117)
 }
 box(wall,walnut,0,-2.642,-.4,56,.53,31,.03)
 box(wall,velvet,.2,-2.373,.61,9,.044,6.1).rotation.y=.21
 lightBox(-4.04,-1.6,1.8)
 let fill=new T.PointLight(0xf8883a,10,10,2);fill.position.set(-3.74,.9,1.28);wall.add(fill)
 let window=group(wall,6,1,-4.96)
 box(window,M.water,0,0,0,4.16,8,.05,0)
 for(let j=-2;j<=2;j++)box(window,walnut,.937*j,0,.136,.139,8,.266,0)
 for(let j=-2;j<=2;j++)box(window,black,0,j*2,.147,4.34,.19,.26,0)
 for(let i=0;i<5;i++){
  let g=group(wall,3.88,-2.213+i*.279,-.81);g.rotation.y=-.24+.18*sinSeed(i)
  box(g,M.paper,0,0,0,1.93,.241,2.39)
  for(let k of [-1,1])box(g,i%2?walnut:iron,0,k*.13,0,2.02,.041,2.44)
  box(g,walnut,.989,0,0,.112,.27,2.432)
 }
 let skylight=new T.PointLight(0x89d3ef,12,7);skylight.position.set(4.5,1,-3.72);wall.add(skylight);let jar=group(wall,4.18,-.876,-.84);jar.rotation.x=-PI/2
 lathe(jar,iron,0,0,0,[[0,0],[.6,0],[.72,.14],[.72,1.12],[.5,1.22],[.5,1.36],[0,1.36]])
 ring(jar,brass,0,0,1.29,.51,.056);ring(jar,bronze,0,0,.1,.69,.039)
 box(wall,wood,1.2,-2.26,2.19,3.51,.145,.14).rotation.y=.38
 sphere(wall,bronze,-.47,-2.175,2.82,.186)
 box(wall,M.paper,-2.3,-2.29,1.8,3.6,.055,1.83).rotation.y=-.42
 for(let x of [-2.38,2.38,0]){
  const map=canvasMap(256,256,c=>{
   let g=c.createRadialGradient(128,128,0,128,128,128)
   g.addColorStop(0,'black');g.addColorStop(.47,'rgba(0,0,0,.8)');g.addColorStop(1,'transparent')
   c.fillStyle=g;c.fillRect(0,0,256,256)
  })
  mesh(wall,new T.PlaneGeometry(x?2.47:7.91,3.45),new T.MeshBasicMaterial({map,color:0x0b0705,transparent:true,opacity:.93,depthWrite:false}),x,-2.337,.083).rotation.x=-PI/2
 }
 bake(wall);return wall
 function sinSeed(j){return Math.sin(4.67*j+.25)}
 function lightBox(x,y,z){
  let g=group(wall,x,y,z);g.rotation.x=-PI/2
  lathe(g,bronze,0,0,-.72,[[0,0],[.722,0],[.768,.168],[.48,.34],[.22,.5],[.22,2.446],[0,2.46]])
  lathe(g,M.lamp,0,0,1.47,[[0,0],[1.19,0],[.441,1.12],[0,1.12]])
  ring(g,gold,0,0,1.47,1.2,.041)
 }
}

// Per-site foreground hardware. Reuse the lighting rig but replace the working
// surface and tools around the perimeter, including the spaces outside the crop.
export function site(a,j){
 if(a.userData.site===j)return
 a.userData.site=j
 for(let x of a.children)x.visible=!j
 let old=a.userData.dressing
 if(old){
  old.traverse(o=>{o.dispatchEvent({type:'dispose'});o.geometry?.dispose();if(o.material&&!o.material.shared){o.material.map?.dispose();o.material.dispose()}})
  old.removeFromParent()
 }
 if(!j){a.userData.dressing=null;return}
 const {black,brass,bronze,walnut,wood,iron,gold,blue,dark,velvet,paper,jade,glass}=M
 let p=a.userData.dressing=group(a)
 let key=a.userData.key
 const floor=[walnut,iron,wood,black,walnut,dark,blue,wood,velvet,dark][j]
 for(let n=-6;n<=6;n++){
  let tile=box(p,floor,n*1.66,0,-.184,1.655,19,.368,.03)
  let uv=tile.geometry.attributes.uv
  for(let i=0;i<uv.count;i++){
   let u=uv.getX(i),v=uv.getY(i)
   if(floor===wood||floor===walnut)uv.setXY(i,v*1.72+n*.27,(1-u)*.51+n*.381)
   else uv.setXY(i,u*.7+n*.177,v*3+n*.224)
  }
 }
 for(let n of [-1,1]){
  box(p,bronze,0,n*3.01,.029,22,.135,.064)
  for(let k=-7;k<=7;k++)screw(p,k*1.66,n*3.01,.074,.069)
 }
 function piping(){
  for(let [x,m,r] of [[3.49,bronze,.179],[4.21,brass,.288],[-3.86,brass,.253]]){
   line(p,m,[x,-6,.27],[x,6,.27],r*2,true)
   for(let y of [-2.24,-1.91,.67,2.74])disc(p,iron,x,y,.27,r+.07,.162).rotation.x=PI/2
  }
  let g=group(p,3.89,1.12,.64)
  disc(g,bronze,0,0,.1,.798,.258);disc(g,paper,0,0,.24,.665,.072)
  ring(g,brass,0,0,.33,.719,.074);ticks(g,.539,.298,60,.85)
  box(g,M.red,.174,.186,.321,.036,.66,.031).rotation.z=-.752
  screw(g,0,0,.373,.07);disc(g,glass,0,0,.393,.62,.035)
 }
 function tools(){
  for(let j=0;j<4;j++){
   let g=group(p,3.28+j*.427,-.7+j*.48,.22);g.rotation.z=-.36+j*.059
   disc(g,iron,0,.965,0,.085,2.35).rotation.x=PI/2
   lathe(g,j%2?walnut:M.elm,0,0,0,[[0,0],[.118,0],[.13,.18],[.191,.24],[.193,1.24],[.105,1.39],[0,1.41]],20).rotation.x=PI/2
   for(let y of [-.23,-1.24])disc(g,brass,0,y,0,.202,.092).rotation.x=PI/2
  }
  for(let j=0;j<7;j++)box(p,M.elm,-3.11-j*.21,1,.145,.134,6,.15).rotation.z=-.23+j*.074
 }
 function negatives(){
  for(let n of [-1,1]){
   let g=group(p,3.8*n,.078,.106);g.rotation.z=.147*n
   box(g,iron,0,0,0,1.51,10,.055)
   for(let y=-24;y<=24;y++){
    for(let k of [-1,1])box(g,paper,k*.655,y*.226,.04,.098,.122,.018,0)
    if(y%6===0){box(g,blue,0,y*.226,.061,1.163,1.274,.04);ring(g,brass,0,y*.226,.088,.441,.018);ticks(group(g,0,y*.226),.312,.092,16,.64)}
   }
  }
  let g=group(p,3.54,-1.177,.364)
  ring(g,brass,0,0,0,.83,.098);disc(g,glass,0,0,0,.816,.147)
  line(g,bronze,[.623,-.627,0],[2.5,-2.5,0],.222,true)
 }
 function mooring(){
  for(let n of [-1,1]){
   let g=group(p,4.04*n,1.62*n,.078)
   disc(g,iron,0,0,.264,.64,.553)
   for(let r=0;r<8;r++)ring(g,M.elm,0,0,.056+r*.058,.686+.067*r,.066)
   for(let k=0;k<20;k++){
    let o=ring(p,brass,3.35*n+.42*S(k*.252),k*.327-3,.233,.197,.043,18)
    o.rotation.z=.2;o.scale.x=.65;o.rotation.y=k%2?.88:-.88
   }
  }
 }
 function wheels(){
  for(let n of [-1,1]){
   let g=group(p,4.5*n,-1.41*n,.217)
   gear(g,1.796,56,0,bronze,.29);disc(g,iron,0,0,.01,.51,.275)
   around(g,10,.791,.02,q=>box(q,brass,0,0,0,.082,1.97,.18))
   ring(g,gold,0,0,.163,1.39,.028)
   for(let y of [-2.969,2.969])gear(group(g,0,y),1.148,36,0,brass,.243)
  }
 }
 ;[null,piping,tools,negatives,mooring,tools,wheels,mooring,negatives,piping][j]()
 if(j===7||j===8||j===5)chart(p)
 if(j===9){
  for(let k=0;k<104;k++){
   let x=S(k*28.72)*5,y=C(k*20.75)*4
   sphere(p,glass,x,y,.061,.022+.091*Math.abs(S(k))).scale.z=.61
  }
 }
 bake(p)
}
