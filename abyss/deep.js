import * as T from './vendor/three.webgpu.js'
import {rng} from './sim.mjs'
import {scatter} from './reef.js'
const V=(...p)=>new T.Vector3(...p),C=c=>new T.Color(c),{sin:S,cos:K,PI}=Math
// Geological outcrops and instruments around the deep staging points.
export function deep(scene,g,low,maps,update){
 let R=rng(g.id*281+766),id=g.id
 const mat=(color,coat=0x000000)=>new T.MeshStandardMaterial({color,roughness:.71,normalMap:maps.crags,emissive:coat})
 function area(p,radius=70){
  const o=new T.Group();scene.add(o)
  o.position.set(p.x,g.floor(p.x,p.z),p.z)
  update.push((t,c)=>o.visible=c.position.distanceToSquared(o.position)<radius**2)
  return [o,(x,z)=>g.floor(p.x+x,p.z+z)-o.position.y]
 }
 if(id===9){
  for(let p of [g.points[10],g.points[1],g.points[9],g.vents[0]]){
   let [o,y]=area(p),stones=[],magma=[]
   for(let i=0;i<134;i++){
    const z=i*.28-19,x=7+1.3*S(z*.51)+.24*S(z*2)+.14*R()
    const melt=.047+R()**2*.23
    magma.push([x,y(x,z)+.012,z,melt,.049,.24,.25,C(0xff7725).multiplyScalar(.34+R()*1.61)])
    for(let j of [-1,1])for(let k=0;k<3;k++){
     let h=.18+R()**2*.75,X=x+j*(k*.85+h*.95+melt*.52)
     stones.push([X,y(X,z)-.1,z,h,h*.77,h*1.4,R(),C(0x66594f).multiplyScalar(.65+R())])
    }
   }
   let glass=mat(0xffffff);glass.map=maps.basalt
   scatter(o,new T.SphereGeometry(1,11,7),glass,stones)
   scatter(o,new T.SphereGeometry(1,7,5),new T.MeshStandardMaterial({map:maps.basalt,emissiveMap:maps.ooze,emissive:0xff3806,emissiveIntensity:1.68,normalMap:maps.crags}),magma)
   // Orange rim on the pillows closest to the crack.
   for(let m of o.children)if(m.material===glass){
    for(let j=0;j<stones.length;j+=3)m.setColorAt(j,C(0x9e472b))
   }
  }
 }
 if(id===12||id===7){
  for(let p of id===7?[g.points[7],g.points[11]]:[{x:0,z:258},g.points[7],g.points[9]]){
   let [o,y]=area(p,48),crust=[],body=[],legs=[]
   for(let i=0;i<400;i++){
    let x=R()*12-6,z=(R()-.5)*6+S(x)
    crust.push([x,y(x,z),z,.06+R()*.16,.05+R()**2*.14,.14,R()*6,C(i%4?0x443135:0xd9cbad),R()])
   }
   for(let i=0;i<34;i++){
    const x=R()*11-5.5,z=R()*6-2.7,s=.65+R()**2*1.14,h=y(x,z)+.15*s
    const tone=C(i%2?0xef965b:0xcca482)
    body.push([x,h,z,.17*s,.081*s,.123*s,0,tone])
    for(let side of [-1,1]){
     body.push([x+.081*side*s,h+.066*s,z+.091*s,.019*s,.019*s,.019*s,0,C(0x050917)])
     for(let j=-2;j<=2;j++){
      let w=j===2?.047:.014
      legs.push([x+.181*s*side,h+.021*s,z+j*.067*s,.13*s,w*s,w*s,-side*j*.23,tone,side*.45])
      legs.push([x+.317*s*side,h-.044*s,z+j*.09*s,.138*s,w*s,.012*s,-side*j*.25,tone,-side*.97])
     }
    }
   }
   scatter(o,new T.SphereGeometry(1,7,5),mat(0xffffff),crust)
   scatter(o,new T.SphereGeometry(1,10,7),mat(0xffffff),body.concat(legs))
  }
 }
 if(id===13||id===14||id===17){
  const stations=id===13?[0,3,9,10]:id===14?[1,3,8,11]:[0,1,3,4]
  for(let index of stations){
   let p=g.points[index],[o,y]=area(p,93),steel=[],lamps=[],cores=[]
   const H=id===17?19:id===14?9:12
   for(let side of [-1,1]){
    const x=side*9,z=-7,d=y(x,z)
    for(let j=0;j<H;j++){
     let u=d+j
     for(let k of [-1,1]){
      steel.push([x+k*.77,u,z,.071,1.1,.071,0,C(0xa3794c)])
      steel.push([x,u,z,.044,1.85,.044,0,C(0xca8541),k*.99])
     }
     if(j%4===0)lamps.push([x,u,z+.18,.089,.089,.089,0,C(0x74e9fe)])
     if(id===14&&j%3===0)cores.push([x,u,z,.53,1.1,.53,0,C(0xf4cb52)])
    }
    if(id===13)for(let j=0;j<4;j++)cores.push([x+side*(1+j*1.13),d+2,z,.5,6,.5,.1,C(j%2?0xc49e54:0x789c9e)])
   }
   for(let k=0;k<3;k++){
    const nodes=Array.from({length:24},(_,i)=>{
     const u=i/23,x=u*18-9,z=-7-.86*S(PI*u)*(k+1)
     return V(x,H-1+y(-9,-7)*(1-u)+y(9,-7)*u-S(u*PI)*(3+k*1.16),z)
    })
    o.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(nodes),36,.063,6),mat(0x3e4239)))
    if(id===17)for(let v of nodes)lamps.push([...v,.048,.155,.048,0,C(k===1?0xff8b54:0xacebd9)])
   }
   const m=new T.MeshStandardMaterial({metalness:.28,roughness:.67,normalMap:maps.sand})
   scatter(o,new T.CylinderGeometry(1,1,1,8),m,steel.concat(cores))
   const light=new T.MeshBasicMaterial()
   scatter(o,new T.SphereGeometry(1,7,6),light,lamps)
   update.push(t=>light.color.setScalar(g.blackout?.017:1.6+.73*S(4*t+index)))
  }
 }
}
