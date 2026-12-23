import {T} from './three.mjs'
export const vec=(...a)=>new T.Vector3(...a)
export const rng=n=>()=>((n=Math.imul(1664525,n)+1013904223>>>0)/4294967296)
const PI=Math.PI,steel=0x89969b,dark=0x303c42,glass=0x15303c,rubber=0x192024,ivory=0xe8e4d5,safety=0xe5a429,red=0xbd3525
export function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=8;tex.wrapS=tex.wrapT=T.RepeatWrapping;return tex
}
let grit
export function grain(){
 if(!grit)grit=canvas(512,512,(c,w,h)=>{
  let r=rng(2),im=c.createImageData(w,h)
  for(let i=0;i<w*h;i++){let a=210+r()*45;im.data.set([a,a,a,255],4*i)}c.putImageData(im,0,0)
  for(let i=0;i<800;i++){c.fillStyle='#120d0516';c.fillRect(r()*512,r()*512,r()*35,r()*1.4)}
 })
 return grit
}
// Small parts are baked together with continuous world-space paint grain.
const mats={}
export function kit(){
 let attrs={}
 function part(geo,tint,x=0,y=0,z=0,rx=0,ry=0,rz=0,kind='metal'){
  let bucket=attrs[kind]??={v:[],n:[],c:[],u:[],ix:[]}
  let g=geo
  g.applyMatrix4(new T.Matrix4().makeRotationFromEuler(new T.Euler(rx,ry,rz)).setPosition(x,y,z))
  let {normal,position}=g.attributes,col=new T.Color(tint)
  if(!normal){g.computeVertexNormals();normal=g.attributes.normal}
  const base=bucket.v.length/3
  if(g.index){for(let i=0;i<g.index.count;i++)bucket.ix.push(base+g.index.getX(i))}
  else for(let i=0;i<position.count;i++)bucket.ix.push(base+i)
  for(let i=0;i<position.count;i++){
   let X=position.getX(i),Y=position.getY(i),Z=position.getZ(i)
   bucket.v.push(X,Y,Z);bucket.n.push(normal.getX(i),normal.getY(i),normal.getZ(i));bucket.c.push(col.r,col.g,col.b)
   bucket.u.push(X*.145+Z*.053,Y*.18+Z*.13)
  }
  return g
 }
 function bake(){
  let result=new T.Group()
  for(let [k,b] of Object.entries(attrs)){
   let g=new T.BufferGeometry().setIndex(b.ix)
   for(let [key,arr] of Object.entries({position:b.v,normal:b.n,color:b.c,uv:b.u}))g.setAttribute(key,new T.Float32BufferAttribute(arr,key==='uv'?2:3))
   let m=mats[k]??=(k==='light'?new T.MeshBasicMaterial({vertexColors:true,toneMapped:false}):new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,metalness:k==='glass'?.58:k==='rubber'?.03:.34,roughness:k==='glass'?.14:k==='rubber'?.83:.54,map:k==='metal'?grain():null}))
   let mesh=new T.Mesh(g,m);mesh.castShadow=k!=='light';mesh.receiveShadow=true;result.add(mesh)
  }
  return result
 }
 function box(x,y,z,w,h,d,c,rz=0,ry=0,rx=0,kind){part(new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz,kind)}
 function ball(x,y,z,w,h,d,c,k){
  const radius=Math.max(w,h,d)
  // Rivets and signal lamps occupy a few pixels even in the low camera.
  const sides=radius<.05?6:radius<.14?10:radius<.4?14:24
  part(new T.SphereGeometry(1,sides,Math.ceil(sides*.57)).scale(w,h,d),c,x,y,z,0,0,0,k)
 }
 function rod(a,b,r,c,r2=r,n=10,k){
  let u=vec(...a),v=vec(...b),mid=u.clone().lerp(v,.5)
  let geo=new T.CylinderGeometry(r2,r,u.distanceTo(v),n).applyQuaternion(new T.Quaternion().setFromUnitVectors(vec(0,1,0),v.sub(u).normalize()))
  part(geo,c,...mid.toArray(),0,0,0,k)
 }
 function slab(points,off,c){
  let v=[],pt=(i,j)=>points[i].map((x,n)=>x+j*off[n])
  for(let i=0;i<points.length;i++){
   let j=(i+1)%points.length
   if(i>0&&j)for(let h of [0,1])v.push(...pt(0,h),...pt(h?i:j,h),...pt(h?j:i,h))
   v.push(...pt(i,0),...pt(j,0),...pt(j,1),...pt(j,1),...pt(i,1),...pt(i,0))
  }
  part(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(v,3)),c)
 }
 // Cross sections along the longitudinal axis, allowing chines and a tapered nose.
 function loft(data,c,z=0,kind='metal',n=28){
  let pts=[],ix=[]
  data.forEach(([x,y,w,h,p=1],i)=>{
   for(let j=0;j<n;j++){
    let a=j*PI*2/n,curve=v=>Math.sign(v)*Math.pow(Math.abs(v),p)
    pts.push(x,y+h*curve(Math.sin(a)),z+w*curve(Math.cos(a)))
    let u=i*n+j,v=i*n+(j+1)%n
    if(i)ix.push(u-n,u,v,v,v-n,u-n)
   }
  })
  let g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)).setIndex(ix);g.computeVertexNormals();part(g,c,0,0,0,0,0,0,kind)
 }
 return {box,rod,ball,part,slab,loft,bake}
}
export function jet(type=0){
 let {loft,part,ball,rod,slab,box,bake}=kit()
 let top=[0xb9c6ca,0x889eaa,0xdad8c8][type],low=[0x74858d,0x5e747e,0xa1a399][type],trim=[0xcf3d24,0xf3bd38,0x187b89][type]
 let span=[6.8,6.15,8.6][type]
 let hull=[[-7.2,2.04,.22,.18],[-6.4,2.09,1.15,.53,.74],[-4.4,2.1,1.65,.86,.61],[-1,2.12,1.85,.94,.62],[1.5,2.2,1.52,.91,.73],[3.4,2.18,.99,.95],[5.6,2.04,.82,.78],[6.63,1.99,.67,.62]]
 loft(hull,top)
 loft([hull.at(-1),[7.6,1.91,.47,.44],[8.7,1.79,.15,.15],[9.1,1.76,.01,.01]],low)
 rod([9.06,1.76,0],[9.65,1.74,0],.035,dark,.013)
 loft([[1.4,2.77,.16,.15],[2.75,2.86,.54,.43],[4.4,2.76,.71,.48],[5.8,2.59,.39,.22],[6.2,2.5,.01,.01]],dark)
 loft([[2.2,2.92,.17,.09],[2.85,2.98,.5,.46],[3.63,2.96,.62,.73],[4.52,2.84,.65,.74],[5.15,2.77,.56,.54],[5.88,2.66,.06,.05]],0x1a3d4b,0,'glass')
 for(let [x,y,w,h] of [[2.86,2.98,.51,.47],[4.97,2.79,.61,.62]]){
  part(new T.TorusGeometry(1,.058,6,30,PI).scale(w,h,1),dark,x,y,0,0,-PI/2,0)
 }
 rod([3.03,3.43,0],[4.48,3.59,0],.026,steel);rod([4.48,3.59,0],[5.13,3.32,0],.023,steel)
 for(let side of [-1,1]){
  let z=side*1.07
  loft([[-6.33,2.03,.68,.65],[-5,2.05,.83,.78],[-2,2.09,.94,.85,.65],[1.7,1.96,.84,.69,.47],[2.6,1.93,.66,.59,.39]],low,z)
  loft([[2.6,1.93,.65,.58,.39],[2.62,1.93,.58,.51,.39],[2.63,1.93,.001,.001]],rubber,z)
  loft([[-7.76,2.05,.56,.56],[-7,2.05,.685,.685],[-6.25,2.05,.7,.7]],dark,z)
  rod([-7.75,2.05,z],[-7.78,2.05,z],.54,0x120e0c,.54,24)
  for(let i=0;i<16;i++){
   let a=i*PI/8
   rod([-7.75,2.05+.562*Math.cos(a),z+.562*Math.sin(a)],[-6.71,2.05+.69*Math.cos(a),z+.69*Math.sin(a)],.028,steel)
  }
  for(let r of [.35,.5])part(new T.TorusGeometry(r,.022,6,24),0x916a4e,-7.8,2.05,z,0,PI/2)
  let wing=(poly,y,d,c)=>slab(poly.map(([x,b])=>[x,y-.047*b,side*b]),[0,d,0],c)
  const leading=type===1?4.9:type===2?1.98:4
  wing([[leading,1],[type===2?.66:-2,span],[-3.98,span],[-4.95,1]],2.32,.2,top)
  if(type===2)wing([[.68,span],[1.78,2.7],[1.32,2.7],[.17,span]],2.53,.022,trim)
  if(type===1)wing([[4.67,1.1],[-1.96,span],[-4.45,span-.04],[-6.21,1.47]],2.26,.12,low)
  wing([[-3,span-.06],[-3.93,span-.06],[-4.79,1.85],[-3.41,1.85]],2.535,.018,low)
  wing([[-1.58,span-.47],[-2,span],[-4,span],[-4,span-.47]],2.54,.019,trim)
  wing([[-3.6,1.02],[-6.27,4.19],[-7.8,4.1],[-7.21,.87]],2.12,.145,low)
  wing([[4.7,.7],[.3,2.32],[-1.2,2.04],[0,.75]],2.54,.16,top)
  let fin=(arr,c,offset=0)=>slab(arr.map(([x,y])=>[x,y,side*(1.25+.32*(y-2)+offset)]),[0,0,side*.117],c)
  if(type===1){
   if(side===1){
    const tail=(a,c,z)=>slab(a.map(([u,v])=>[u,v,z]),[0,0,-2*z],c)
    tail([[-1.6,2.84],[-5.5,5.95],[-7.21,5.95],[-6.29,2.38]],low,.105)
    tail([[-4.99,5.56],[-5.5,5.96],[-7.21,5.96],[-7.11,5.56]],trim,.11)
    tail([[-3.91,4.6],[-4.71,5.21],[-6.54,3.01],[-6.01,2.96]],ivory,.114)
   }
  }else{
  fin([[-2.31,2.52],[-5.45,5.43],[-6.72,5.46],[-6.23,2.52]],low)
  fin([[-5.06,5.08],[-5.45,5.45],[-6.72,5.48],[-6.67,5.1]],trim,.012)
  fin([[-4.37,4.36],[-4.7,4.67],[-6.47,3.54],[-6.38,3.17]],ivory,.017)
  }
  for(let r of [0,.16,.32,.48,.64])box(4.51+r,2.11,side*(.958-r*.087),.07,.25,.033,dark,.23)
  for(let x of [-5.9,-5.72,-5.54,-5.36])box(x,2.96,side*1.61,.09,.32,.04,dark,-.1)
  rod([-4.3,2.15,side*span],[-1.25,2.15,side*span],.105,steel,.067)
  ball(-1.68,2.21,span*side,.103,.08,.079,side<0?0x38ffc1:0xff2610,'light')
  let z2=side*3.55
  box(-.98,1.93,z2,1.4,.6,.14,low)
  loft([[-3.7,1.57,.03,.03],[-2.81,1.57,.33,.33],[.67,1.57,.32,.32],[1.47,1.57,.23,.23],[1.95,1.57,.02,.02]],low,z2)
  for(let [x,b] of [[-1.92,1.67],[4.9,.17]]){
   let z=side*b,r=x<0?.429:.31
   rod([x,r,z],[x+.27,1.82,z*.78],.077,steel)
   rod([x,r+.16,z],[x-.69,1.6,z*.68],.041,dark)
   box(x+.23,1.13,z+.21*side,.76,.87,.06,top,0,0,.15*side)
   part(new T.TorusGeometry(r*.7,r*.3,9,22),rubber,x,r,z,0,0,0,'rubber')
   rod([x,r,z-.11],[x,r,z+.11],r*.49,steel,r*.49,14)
   rod([x,r,z-.12],[x,r,z+.12],r*.25,dark)
  }
  for(let [x,b] of [[-2.75,span-1.41],[-.91,2.81]]){
   let y=2.56-b*.047
   rod([x,y,side*b],[x,y+.013,side*b],.42,ivory,.42,28)
   rod([x,y+.014,side*b],[x,y+.025,side*b],.305,trim,.305,3)
  }
 }
 if(type===2){
  // Twin posts and an airborne surveillance radome.
  for(let z of [-.61,.61])rod([-1.9,2.84,z],[-2.6,4.36,z],.12,steel)
  ball(-2.58,4.45,0,2.48,.33,2.48,low)
  rod([-2.58,4.41,0],[-2.58,4.57,0],2.49,dark,2.49,48)
  box(-2.58,4.79,0,4.02,.042,.29,trim)
 }
 // Breaks in the skin, inspection hatches, flight surfaces and safety stripes.
 for(let b of [-1,1]){
  const ink=0x46555a
  for(let [x,z,X,Z] of [[1.8,2,-2.14,span-.3],[-1.9,2,-3.1,span-.1],[-1.4,3.21,-3.83,3.21],[-2.1,span-1.8,-3.6,span-1.8],[-5.18,1.85,-6.91,3.33]]){
   rod([x,2.538-z*.047,z*b],[X,2.538-Z*.047,Z*b],.019,ink,.019,5)
  }
  for(let z of [2.43,3.11,4.53])for(let i=0;i<6;i++)ball(-2.56-.13*i,2.552-z*.047,z*b,.022,.015,.02,ink)
  rod([5.9,2.47,.64*b],[6.57,2.32,.576*b],.037,trim)
  rod([6.61,1.99,0],[6.64,1.99,0],.638,dark,.638,26)
  for(let x of [-1.5,-1.12,-.74,-.36,.02,.4])box(x,2.97,.76*b,.18,.112,.31,dark,0,.2*b)
  box(3.12,1.72,b*.941,.75,.082,.049,safety,-.18)
  box(3.49,1.69,b*.923,.09,.35,.044,red,-.18)
  for(let i=0;i<4;i++)box(-3.22-i*.33,2.85,b*1.16,.22,.044,.54,ink)
  for(let x of [-5.9,1.61])box(x,2.46,b*1.81,.068,.43,.051,ink,.18)
  box(-3.44,2.55,b*4.96,.111,.126,.095,trim)
 }
 let model=bake()
 const plaque=canvas(256,80,c=>{
  c.fillStyle='#202e33';c.font='900 68px Arial';c.fillText(['27  6','27  3','27  9'][type],4,64)
  c.fillStyle='#b53221';c.fillRect(88,14,11,49)
  c.fillStyle='#c8c3b5';c.fillRect(91,27,5,23)
 })
 for(let b of [-1,1]){
  let num=new T.Mesh(new T.PlaneGeometry(1.37,.42),new T.MeshBasicMaterial({map:plaque,transparent:true,depthWrite:false}))
  num.position.set(5.65,1.927,.817*b);num.rotation.y=b===1?.15:Math.PI-.15;model.add(num)
 }

 if(type===2)model.scale.set(1.09,1.09,1.05)
 return model
}
export function tug(){
 let {box,rod,ball,bake}=kit()
 for(let b of [-1,1]){
  box(-1.05,.904,b*1.028,1.62,.18,.042,dark)
  for(let i=0;i<5;i++)box(-1.68+i*.302,.908,b*1.06,.125,.187,.025,ivory,-.42)
  for(let i=0;i<7;i++)box(.23+i*.143,.864,b*1.036,.081,.31,.034,railColor())
  rod([-.79,1.2,.57*b],[-.79,1.82,.57*b],.04,dark)
  rod([-.79,1.81,.57*b],[.04,1.81,.57*b],.034,steel)
 }
 function railColor(){return 0x554f40}
 box(0,.63,0,3.92,.84,2.04,safety);box(0,.32,0,4.11,.29,2.18,dark)
 box(.6,1.13,0,1.79,.23,1.9,steel);box(-.86,1.21,.14,.61,.65,.81,dark)
 box(.12,1.55,0,.09,.8,1.85,glass,-.18)
 for(let z of [-.91,.91]){
  rod([0,1,z],[.22,2,z],.046,safety)
  ball(1.99,.82,z,.068,.118,.107,ivory,'light')
  for(let x of [-1.27,1.18]){
   rod([x,.44,z],[x,.44,z*1.29],.44,rubber,.44,18)
   rod([x,.44,z],[x,.44,z*1.32],.24,steel,.24,12)
  }
 }
 for(let i=0;i<6;i++)box(1.97,.66,-.57+i*.214,.05,.37,.123,dark,0,0,-.36)
 rod([-1.02,1,0],[-1.02,2.22,0],.038,dark);ball(-1,2.26,0,.123,.15,.123,0xff9026,'light')
 return bake()
}
export function crew(color,pose){
 let {rod,ball,box,bake}=kit()
 ball(0,1.23,0,.19,.36,.264,color);ball(.045,1.697,0,.17,.193,.164,ivory)
 ball(.144,1.679,0,.106,.111,.17,rubber)
 box(-.17,1.29,0,.058,.09,.41,ivory)
 for(let s of [-1,1]){
  let x=pose*s*.17
  rod([0,1,.119*s],[x,.51,.122*s],.109,0x514e48,.089)
  rod([x,.51,.122*s],[x*1.26,.08,s*.21],.09,dark,.071)
  ball(x*1.26+.07,.079,s*.21,.16,.082,.094,rubber)
  rod([0,1.41,.208*s],[.17,1.22+pose*.43,.37*s],.094,color,.086)
  rod([.17,1.22+pose*.43,.37*s],[.41,1.12+pose*.77,.48*s],.075,color,.055)
  ball(.42,1.12+pose*.77,s*.48,.072,.092,.066,dark)
  ball(0,1.71,.155*s,.08,.096,.058,color)
 }
 return bake()
}

// A short-field courier, with separate propeller pivots.
export function courier(){
 const {loft,box,rod,slab,bake}=kit(),paint=0xf0e4c7,signal=0xe6551c
 loft([[-8,3.1,.28,.32],[-5,2.7,.7,.71],[-3,2.4,1.35,1.16],[3.1,2.4,1.34,1.2],[5.3,2.1,1.03,.95],[6.8,1.94,.5,.42],[7.11,1.9,.04,.05]],paint)
 loft([[2.6,3.23,.96,.45],[4.31,3.05,1.12,.47],[5.66,2.72,.67,.06]],0x143342)
 box(-6.9,3.9,0,2.16,2.43,.26,signal)
 box(-6.8,4.76,0,1.97,.2,6.2,paint)
 let pivots=[]
 for(let dir of [-1,1]){
  const z=dir*4
  box(-.5,3.33,z,3.1,.39,7.75,paint)
  box(-.8,3.32,dir*8.8,2.54,.34,1.87,signal)
  box(-1.1,3.57,dir*6.5,1.68,.07,1.62,signal)
  rod([-2.5,3,z],[2.4,3,z],.38,signal,.78,20)
  rod([2.4,3,z],[3.7,3,z],.78,dark,.11,20)
  for(let x of [-2,-.9,.2,1.3])box(x,2.54,dir*1.32,.59,.58,.11,dark)
  for(let [x,k] of [[-1,2.6],[4,.3]]){
   rod([x,.45,k*dir],[x,2.97,k*dir],.09,steel)
   rod([x,.45,k*dir-.19],[x,.45,k*dir+.19],.45,rubber,.45,14)
  }
  let blades=kit()
  for(let i=0;i<4;i++){
   let a=i*Math.PI/2
   blades.rod([0,0,0],[0,Math.cos(a)*2.3,Math.sin(a)*2.3],.13,dark,.09)
  }
  let m=blades.bake();m.position.set(2.97,3,z);pivots.push(m)
 }
 let model=bake();model.add(...pivots)
 return {model,pivots}
}
