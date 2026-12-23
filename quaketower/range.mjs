import {T,tau,Batch} from './geom.mjs'
import {rng} from './sim.mjs'
export function ridge(sc){
 district(sc);const R=rng(76545)
 for(let k=0;k<3;k++){
  let pos=[],color=[],ids=[],m=920,r=150+k*90,rows=13,phase=k*2.39
  for(let j=0;j<=rows;j++){
   for(let i=0;i<=m;i++){
    let a=i*tau/m,radius=r+j*3+(R()-.5)*2,
    profile=.09+.042*Math.sin(a*6+phase)+.033*Math.sin(a*(14+k*3)+phase)+.016*Math.sin((27-k*4)*a+phase)+.009*Math.sin(a*66+phase)
    let height=(profile*.59+.026*k)*r*(j/rows)+Math.sin(i*.11+j*.41)*1.32+Math.sin(i*.36-j*.34)*.84+R()*.75
    pos.push(radius*Math.sin(a),height-5,radius*Math.cos(a))
    let f=(j/rows)**2,t=new T.Color(0x4d5a69).lerp(new T.Color(0xeebc9e),k*.21+f*.09).multiplyScalar(.85+.05*Math.cos(i*.17+j*.39)+R()*.13)
    color.push(t.r,t.g,t.b)
    if(i*j){let b=i+j*(m+1);ids.push(b,b-1,b-m-2,b,b-m-2,b-m-1)}
   }
  }
  let g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(color,3));g.setIndex(ids);g.computeVertexNormals()
  sc.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})))
 }
 const b=new Batch()
 for(let j=0;j<336;j++){
  let a=R()*tau,r=52+R()*82,x=Math.sin(a)*r,z=Math.cos(a)*r,h=2+R()**4*13,w=3+R()*5
  b.box('paint',0x242b2c,x,-.896,z,w+2,.064,w+2)
  b.box('paint',new T.Color(0x334862).multiplyScalar(.38+R()),x,h/2-1,z,w,h,w)
  if(R()>.4){b.box('m',0x40484c,x,h-1,z,w*.74,1.6,w*.52);b.box('m',0x262d32,x,h,z,.11,3,.11)}
  for(let i=1;i<h-1;i+=1.1){
   b.box('m',0x29353d,x,i,z,w+.1,.45,w+.12)
   for(let t=0;t<4;t++)if(R()<.65){
    let side=t%2,v=t<2?1:-1,u=(R()-.5)*w*.76,D=v*(w*.5+.075)
    b.box('lit',R()>.52?0xffbb67:0xffe2a4,x+(side?D:u),i,z+(side?u:D),side?.04:1.07,.23,side?1.07:.04)
   }
  }
 }
 b.finish(sc,false)
}
export function halo(){
 let c=document.createElement('canvas');c.width=c.height=128
 let g=c.getContext('2d'),l=g.createRadialGradient(64,64,0,64,64,64)
 for(let [v,a] of [[0,1],[.09,.72],[.22,.25],[.6,.041],[1,0]])l.addColorStop(v,'rgba(255,255,255,'+a+')')
 g.fillStyle=l;g.fillRect(0,0,128,128)
 let map=new T.CanvasTexture(c)
 return (scene,x,y,z,d,color=0xffb05f,opacity=.62)=>{
  let o=new T.Sprite(new T.SpriteMaterial({color,map,depthWrite:false,transparent:true,blending:T.AdditiveBlending,opacity,fog:false}))
  o.position.set(x,y,z);o.scale.setScalar(d);scene.add(o)
 }
}
export function district(sc){
 const c=document.createElement('canvas');c.width=c.height=1024
 let ctx=c.getContext('2d'),R=rng(46)
 ctx.fillStyle='#39393b';ctx.fillRect(0,0,1024,1024)
 for(let j=0;j<64;j++){
  for(let i=0;i<64;i++){
   let h=40+R()*42
   ctx.fillStyle='rgb('+h+','+(h+5)+','+(h+6)+')'
   ctx.fillRect(i*16,j*16,15,15)
  }
 }
 for(let i=0;i<2;i++){
  for(let x=0;x<1024;x+=96){
   ctx.fillStyle='#232930';ctx.fillRect(x,0,29,1024)
   ctx.fillStyle='#c59959';ctx.fillRect(x+1,0,1,1024);ctx.fillRect(x+27,0,1,1024)
   for(let j=0;j<1024;j+=9){
    ctx.fillStyle=R()>.89?'#ffa444':'#6a7774'
    ctx.fillRect(x+14,j,1,4)
   }
  }
  ctx.translate(1024,0);ctx.rotate(Math.PI/2)
 }
 for(let x=0;x<6000;x++){
  ctx.fillStyle=R()>.42?'#303f3e':'#495142';ctx.beginPath()
  let a=tau*R(),d=135+364*R()
  ctx.arc(512+Math.cos(a)*d,512+Math.sin(a)*d,1+R()*5,0,tau);ctx.fill()
 }
 let map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=8
 let city=new T.Mesh(new T.PlaneGeometry(320,320),new T.MeshStandardMaterial({map,roughness:.93}))
 city.rotation.x=-Math.PI/2;city.position.y=-.904;sc.add(city)
}
