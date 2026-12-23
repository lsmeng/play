import * as T from './vendor/three.webgpu.js'
// Free-floating buoy line, knotted web and spring clip attached to the skiff.
export function net(scene,g,low,update){
 if(g.id!==1||g.rescue)return
 const root=new T.Group(),p=g.points[3]
 scene.add(root)
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const mat=(color,extras={})=>new T.MeshStandardMaterial({color,roughness:.72,...extras})
 const green=mat(0x7eaf8c),dark=mat(0x223137),line=mat(0xe3af59,{emissive:0x532702})
 const cork=mat(0xe57023,{emissive:0x8e280a}),stripe=mat(0xfff3c5,{emissive:0x695f34})
 const ball=new T.SphereGeometry(1,14,8),peg=new T.CylinderGeometry(1,1,1,9)
 const mesh=(model,m,x=0,y=0,z=0)=>{
  let o=new T.Mesh(model,m)
  o.position.set(x,y,z);root.add(o);return o
 }
 const curve=(pts,r,m)=>mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),low?10:18,r,5,false),m)
 const coord=(u,v)=>V(7.7*u-3.85,5.8*v-2.48-.43*Math.sin(Math.PI*u),2.34+.56*Math.sin(3.8*u+v*4)+.27*Math.sin(u*12))
 for(let d of [-1,1]){
  const count=low?14:23
  for(let n=1;n<count;n++){
   const a=2*n/count,l=Math.max(0,a-1),r=Math.min(1,a)
   curve(Array.from({length:7},(_,i)=>{
    let x=l+(r-l)*i/6
    return coord(d>0?x:1-x,a-x)
   }),.023,n%4?green:line)
  }
 }
 for(let side of [0,1]){
  curve(Array.from({length:9},(_,i)=>coord(i/8,side)),.068,side?line:green)
  curve(Array.from({length:9},(_,i)=>coord(side,i/8)),.054,green)
 }
 for(let j=0;j<8;j++){
  const a=coord(j/7,1),b=coord(j/7,0)
  mesh(ball,cork,a.x,a.y,a.z).scale.set(.29,.21,.21)
  mesh(peg,stripe,a.x,a.y,a.z).scale.set(.217,.08,.217)
  mesh(ball,dark,b.x,b.y,b.z).scale.set(.12,.19,.12)
 }
 const hook=V(.26,-.4,3.61)
 curve([coord(0,0),hook,coord(1,0)],.084,line)
 mesh(new T.TorusGeometry(.36,.078,8,24),line,...hook)
 const cable=new T.Mesh(peg,line),axis=V(0,1,0),end=V(),delta=V()
 scene.add(cable)
 update.push(t=>{
  const freed=p.done?Math.min(1,(g.time-(g.freedAt??-20))/6):0
  root.visible=freed<1
  const strain=Math.max(0,g.tether?.draw||0)
  root.position.set(p.x,p.y-.21*Math.sin(t*1.3)+7*freed,p.z+strain*.42+freed*4)
  root.rotation.set(.07*Math.sin(.6*t)-.07*strain,.12*Math.sin(t*.38),.07*Math.sin(.9*t)+freed*.53)
  cable.visible=!!g.tether
  if(!cable.visible)return
  end.copy(hook).applyQuaternion(root.quaternion).add(root.position)
  delta.set(g.x-.45,g.y-1.15,g.z).sub(end)
  cable.position.copy(end).addScaledVector(delta,.5)
  cable.scale.set(.048,delta.length(),.048)
  cable.quaternion.setFromUnitVectors(axis,delta.normalize())
 })
}
