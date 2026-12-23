import {T,gpu} from './three.mjs'
import {vec,canvas,rng} from './models.mjs'
function noise(){
 let r=rng(363)
 return canvas(512,512,(c,w,h)=>{
  c.fillStyle='black';c.fillRect(0,0,w,h)
  for(let i=0;i<7;i++){
   let n=8<<i,a=document.createElement('canvas');a.width=a.height=n+2
   let q=a.getContext('2d'),im=q.createImageData(n+2,n+2)
   let table=new Float32Array(n*n).map(()=>r())
   for(let x=0;x<n+2;x++)for(let y=0;y<n+2;y++){
    let b=table[(y%n)*n+x%n]*255
    im.data.set([b,b,b,255],4*(x+y*(n+2)))
   }
   q.putImageData(im,0,0);c.globalAlpha=1/(1+i*1.85);c.drawImage(a,1,1,n,n,0,0,w,h)
  }
 })
}
function skymap(){
 let no=noise()
 let tex=canvas(2048,1024,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,580)
  for(let [u,col] of [[0,'#104268'],[.47,'#4292c3'],[.77,'#a7cada'],[.865,'#ffeacf'],[.89,'#89a2af'],[.96,'#36627a'],[1,'#254253']])g.addColorStop(u,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  let data=no.image.getContext('2d').getImageData(0,0,512,512).data,b=c.getImageData(0,0,w,512)
  for(let y=0;y<512;y++)for(let x=0;x<w;x++){
   let h=(512-y)/512,dist=90/(h+.08),a=x*Math.PI/1024,i=4*(y*w+x)
   let n=data[4*((Math.floor(244+dist*Math.sin(a))&511)*512+(Math.floor(dist*Math.cos(a))&511))]/255
   let u=Math.min(1,Math.max(0,(n-.48)*6))*Math.min(1,h*12)
   let d=Math.hypot(x-782,y-447),sun=Math.min(1,46/(d+1))
   for(let k=0;k<3;k++){
    let v=b.data[i+k]
    v+=([234,239,233][k]+(n-.6)*210-v)*u
    b.data[i+k]=d<12?255:v+([255,214,140][k]-v)*sun*.88+Math.pow(sun,3)*32
   }
  }
  c.putImageData(b,0,0)
 })
 tex.mapping=T.EquirectangularReflectionMapping
 return {tex,no}
}
const vertex=`
varying vec3 wp;
uniform float time;
void main(){
 vec4 p=modelMatrix*vec4(position,1.);
 p.y+=sin(p.x*.2+time*1.3+p.z*.09)*.46+cos(p.z*.25+time+.12*p.x)*.34;
 wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;
}`
const frag=`
varying vec3 wp;
uniform sampler2D noiseTex;
uniform float time,light;
uniform vec3 sun,tint;
float N(vec2 p){return texture2D(noiseTex,p).x;}
void main(){
 vec3 v=normalize(cameraPosition-wp);
 vec2 q=wp.xz,uv=q*vec2(.009,.022)+time*vec2(.021,.006);
 float dist=length(wp-cameraPosition);
 float f=N(uv)+.38*N(uv.yx*1.86+time*.033);
 vec2 grad=vec2(N(uv+.008)-N(uv-.008),N(uv.yx*.76+.022)-N(uv.yx*.76-.022));
 grad+=vec2(N(uv*3.4),N(uv.yx*2.7))*.4-.2;
 vec3 n=normalize(vec3(grad.x*.98,1.,grad.y));
 float glint=pow(max(0.,dot(n,normalize(sun+v))),160.);
 float edge=pow(1.-clamp(dot(v,n),0.,1.),3.);
 vec3 col=mix(vec3(.006,.046,.082),vec3(.04,.27,.32),smoothstep(.37,1.23,f));
 col=mix(col,vec3(.49,.68,.78),.78*edge);
 float side=abs(q.y)-max(17.,22.-.084*(q.x-60.));
 float wake=1.-smoothstep(.3,11.,abs(side+11.*(f-.72)));
 wake*=smoothstep(-175.,-60.,q.x)*(1.-smoothstep(81.,102.,q.x));
 wake+=smoothstep(90.,131.,-q.x)*(1.-smoothstep(17.,42.,abs(q.y)+20.*(f-.72)));
 col=mix(col,vec3(.74,.93,1.),clamp(wake*max(.0,(f-.34)*1.58+.43*(N(uv*2.9)-.5)),0.,.97));
 // Broken reflections stretch towards the viewer at grazing angles.
 float streak=pow(max(0.,dot(n,normalize(sun+v))),15.);
 col*=tint;
 col+=vec3(1.,.82,.54)*(glint*2.6+streak*.19);
 col+=max(tint.r-1.,0.)*vec3(.21,.092,.036)*(.35+streak);
 col=mix(col,vec3(.68,.79,.85),smoothstep(270.,1650.,dist));
 gl_FragColor=vec4(col*light,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}`
export function sea(scene){
 let {tex,no}=skymap()
 scene.environment=tex;scene.environmentIntensity=.43
 let sky=new T.Mesh(new T.SphereGeometry(2100,72,40),new T.MeshBasicMaterial({map:tex,side:T.BackSide,fog:false,toneMapped:false}))
 scene.add(sky);no.colorSpace=T.NoColorSpace
 let uni={tint:{value:vec(1,1,1)},noiseTex:{value:no},time:{value:0},light:{value:1},sun:{value:vec(-.69,.38,-.6).normalize()}}
 let mat=gpu?new T.MeshStandardMaterial({color:0x307698,roughness:.28,metalness:.48,bumpMap:no,bumpScale:1.55}):new T.ShaderMaterial({uniforms:uni,vertexShader:vertex,fragmentShader:frag})
 if(gpu)no.repeat.set(53,101)
 let water=new T.Mesh(new T.PlaneGeometry(3600,3600,230,230).rotateX(-Math.PI/2),mat)
 water.position.y=-11;scene.add(water)
 let geo=new T.PlaneGeometry(1,1,100,24).rotateX(-Math.PI/2),pts=geo.attributes.position,r=rng(354)
 for(let i=0;i<pts.count;i++){
  let x=pts.getX(i)*8,z=pts.getZ(i)*3,edge=Math.max(0,1-(x/4)**2-(z/1.5)**2)
  pts.setY(i,Math.pow(edge,1.55)*(.41+.08*Math.sin(6*x)+.109*Math.sin(3*x+z)+.052*Math.sin(11*x+z*7)+r()*.091))
 }
 geo.computeVertexNormals()
 if(!gpu)no.repeat.set(5,4);let stone=new T.MeshStandardMaterial({color:0x526360,roughness:.95,map:no,bumpMap:no,bumpScale:1.7})
 let cliffs=Array.from({length:17},(_,i)=>{
  let m=new T.Mesh(geo,stone);scene.add(m);return m
 })
 let prev=-1
 return (t,l,sun,illum,sunset,squall)=>{
  if(prev!==l){
   prev=l
   let r=rng(l+32)
   cliffs.forEach((m,i)=>{
    let a=i*2.4,dist=370+r()*740
    m.position.set(Math.cos(a)*dist,-13,Math.sin(a)*dist)
    m.rotation.y=a*.5;m.scale.set(210+260*r(),(l===4?240:100)*r()+45,320+r()*176)
   })
   stone.color.set(l===4?0xe1ebec:l===5?0x7e4c30:0x4f645e)
  }
  uni.time.value=t;uni.sun.value.copy(sun);uni.light.value=illum
  if(gpu)no.offset.x=t*.043
  const tint=uni.tint.value
  if(sunset){
   tint.set(2.1,.57,.55);sky.material.color.setRGB(1,.61,.38)
  }else if(squall){
   tint.set(.62,.82,1.2);sky.material.color.setRGB(.14,.23,.35)
  }else{
   tint.set(1,1,1);sky.material.color.setRGB(illum,illum,illum**.76)
  }
  if(gpu)mat.color.set(0x307698).multiplyScalar(illum)
  sky.rotation.y=.002*t
 }
}
