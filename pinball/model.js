// Sculpt in table coordinates. Positive depth points toward the player.
export function workshop(T,mat){
 let {gold,bronze,jade,red,black,ivory,ink,ember}=mat
 const V=(x,y,z)=>new T.Vector3(x,z,y)
 function place(o,p,x=0,y=0,z=0){p.add(o);o.position.set(x,z,y);return o}
 function group(p,...a){return place(new T.Group(),p,...a)}
 function mesh(p,g,m,...a){return place(new T.Mesh(g,m),p,...a)}
 let tiny=new T.SphereGeometry(1,12,8),mid=new T.SphereGeometry(1,20,12),sphere=new T.SphereGeometry(1,28,18),boxGeo=new T.BoxGeometry(),smallCyl=new T.CylinderGeometry(1,1,1,20),cylGeo=new T.CylinderGeometry(1,1,1,48)
 function oval(p,m,x,y,z,a,b=a,c=a,ang=0){
  let r=Math.max(a,b,c),o=mesh(p,r<=10?tiny:r<=24?mid:sphere,m,x,y,z);o.scale.set(a,c,b);o.rotation.y=-ang;return o
 }
 function cyl(p,m,x,y,z,r,h,tr=1){
  return mesh(p,tr===1?(r<16?smallCyl:cylGeo):new T.CylinderGeometry(tr,1,1,48),m,x,y,z).scale.set(r,h,r)
 }
 function hoop(p,m,x,y,z,r,w){
  let o=mesh(p,new T.TorusGeometry(r,w,8,60),m,x,y,z);o.rotation.x=Math.PI/2;return o
 }
 function box(p,m,x,y,z,a,b,c,angle=0){
  let o=mesh(p,boxGeo,m,x,y,z);o.scale.set(a,c,b);o.rotation.y=-angle;return o
 }
 function tube(p,m,pts,width=3,n=24){
  let path=new T.CatmullRomCurve3(pts.map(a=>V(...a))),geo=new T.TubeGeometry(path,n,1,12,false)
  let pos=geo.attributes.position
  for(let i=0;i<=n;i++){
   let k=i/n,center=path.getPointAt(k),w=typeof width==='number'?width:width(k)
   for(let j=0;j<=12;j++){
    let ix=i*13+j,v=new T.Vector3().fromBufferAttribute(pos,ix).sub(center).multiplyScalar(w).add(center)
    pos.setXYZ(ix,v.x,v.y,v.z)
   }
  }
  geo.computeVertexNormals()
  return mesh(p,geo,m)
 }
 // Batch rigid engravings by finish
 function fuse(p){
  let by=new Map()
  p.updateWorldMatrix(true,true);let inv=p.matrixWorld.clone().invert()
  p.traverse(o=>{if(!o.isMesh)return
   if(!by.has(o.material))by.set(o.material,[])
   by.get(o.material).push([o.geometry,inv.clone().multiply(o.matrixWorld)])
  });p.clear()
  for(let [m,items] of by){
   let size=0,idx=[]
   for(let [g] of items)size+=g.attributes.position.count
   let geo=new T.BufferGeometry()
   for(let [k,n] of [['position',3],['normal',3],['uv',2]])geo.setAttribute(k,new T.BufferAttribute(new Float32Array(size*n),n))
   let base=0
   for(let [g,M] of items){
    let copy=g.clone().applyMatrix4(M)
    for(let k of Object.keys(geo.attributes))geo.attributes[k].array.set(copy.attributes[k].array,base*geo.attributes[k].itemSize)
    if(g.index)for(let i of g.index.array)idx.push(i+base)
    else for(let i=0;i<g.attributes.position.count;i++)idx.push(i+base)
    base+=g.attributes.position.count
   }
   geo.setIndex(idx);mesh(p,geo,m)
  }
  return p
 }
 function fox(p){
  let tails=[]
  for(let j=-4;j<=4;j++){
   let d=Math.sign(j)||1,k=Math.abs(j),u=j*44
   let t=group(p)
   let path=[[0,8,8],[u*.48+d*24,-32,36],[u*.95-d*12,-92+k*13,70-k*6],[u+d*22,-141+k*20,79-k*8],[u+d*12,-162+k*22,91-k*9]]
   tube(t,k%2?ivory:jade,path,a=>1+22*Math.sin(Math.PI*a)**.73)
   tube(t,gold,path.map(([x,y,z],j)=>[x+5*d,y,z+[2,15,22,12,1][j]]),a=>1+2*Math.sin(Math.PI*a))
   tube(t,red,path.slice(2).map(([x,y,z],i)=>[x-4*d,y,z+[20,11,0][i]]),a=>.1+7*Math.sin(Math.PI*a))
   tails.push(fuse(t))
  }
  let head=group(p,0,0,60)
  oval(head,ivory,0,-8,0,69,65,45)
  for(let d of [-1,1]){
   let path=[[d*35,-37,7],[d*69,-73,19],[d*74,-108,39]]
   tube(head,ivory,path,a=>34*(1-a)+1)
   tube(head,red,[[d*41,-45,38],[d*66,-69,37],[d*73,-102,40]],a=>1+19*(1-a))
   for(let j=0;j<3;j++)tube(head,ivory,[[d*30,3+j*10,0],[d*68,j*16-9,2],[d*(100-j*10),-25+24*j,10]],a=>24*(1-a)+.5)
   oval(head,red,d*36,0,36,28,10,6,-d*.45)
   oval(head,ink,d*33,5,40,23,7,5,-d*.42)
   oval(head,ember,d*31,6,44,13,3,3,-d*.42)
   for(let j=0;j<2;j++)tube(head,red,[[d*26,22+8*j,38],[d*49,19+9*j,31],[d*64,10+10*j,21]],a=>3.5*(1-a)+.2)
   tube(head,gold,[[d*8,-37,41],[d*25,-24,42],[d*41,-34,34]],a=>3*Math.sin(Math.PI*a)+.25)
  }
  oval(head,ivory,0,29,31,23,34,21)
  oval(head,ink,0,52,45,12,8,6)
  oval(head,red,0,-20,46,7,17,4)
  oval(head,gold,0,-18,50,3,7,2)
  fuse(head)
  return (t,b)=>{head.rotation.z=.1*Math.sin(t*1.4);head.position.y=60+(b?12:4)*Math.sin(t*2)
   tails.forEach((o,i)=>{o.rotation.y=Math.sin(t*1.3+i*.56)*.075;o.rotation.x=(b?.24:.04)*Math.cos(t*2+i*.6)})}
 }
 return {group,mesh,place,oval,cyl,hoop,tube,fuse,box,fox}
}
