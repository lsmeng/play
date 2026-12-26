import {T,mat} from './geom.mjs'
import {rng,h} from './sim.mjs'
let pieces=[],previous=-1
const e=new T.Euler(),rot=new T.Matrix3(),m=new T.Matrix4()
export function restore(){
 for(let {obj,pos,norm} of pieces){
  obj.geometry.attributes.position.array.set(pos);obj.geometry.attributes.normal.array.set(norm)
  obj.geometry.attributes.position.needsUpdate=obj.geometry.attributes.normal.needsUpdate=true
 }
 pieces=[];previous=-1
}
// Opening only: the block above the crushed storey tips over its toe, like the soft-storey
// blocks that lay down whole in past earthquakes. Analytic in time, so it rewinds.
export const landing=2.15
function topple(t,storeys,k,dir,l,W){
 const swing=.045*(Math.exp(1.62*Math.max(0,t-.12))-1),hit=t-landing,flat=1.5
 const theta=hit<0?Math.min(flat,swing/(.045*(Math.exp(1.62*(landing-.12))-1))*flat):flat-.085*Math.abs(Math.sin(hit*7.5))*Math.exp(-hit*3.4)
 const drop=Math.min(1,t*t*3.4),low=Math.min(1,theta/flat),crush=Math.min(1,Math.max(0,hit)*5)
 let x=dir*(W+1.1*low*low),y=k*h+h-2.5*drop-(k*h+3.1)*low*low
 for(let i=k+1;i<storeys.length;i++){
  const j=i-k-1,a0=theta-.05*j*Math.sin(Math.min(1,low*1.02)*Math.PI)*(hit<0?1:0)+crush*.055*Math.sin(j*2.4+.6),T=dir*a0,c=Math.cos(T),a=Math.sin(T)
  const s=1-crush*(.1+.07*Math.sin(j*1.9)),side=crush*.42*Math.sin(j*2.7)
  storeys[i].matrix.set(c*s,a,0,x-c*s*dir*W, -a*s,c,0,y+a*s*dir*W, 0,0,1,side, 0,0,0,1)
  x+=a*h;y+=c*h
 }
}
export function fracture(t,storeys,k,dir,l){
 // Local soft-storey failure leaves the upper block bearing on the crushed level.
 const local=l.topple||l.weak===k+1
 if(l.topple)topple(t,storeys,k,dir,l,7)
 else if(local){
  let drop=Math.min(1,t*t*2.1),tilt=dir*(.059*drop+.018*Math.sin(t*10)*drop*Math.exp(-t))
  let rebound=Math.max(0,t-.69)*Math.max(0,1.9-6*(t-.69))
  for(let i=k+1;i<storeys.length;i++){
   const o=storeys[i],y=(i-k-1)*h,c=Math.cos(tilt),a=Math.sin(tilt)
   o.matrix.set(c,a,0,dir*drop*1.62+a*y, -a,c,0,k*h+h-2.37*drop+rebound+c*y, 0,0,1,.29*drop,0,0,0,1)
  }
 }
 if(!pieces.length){
  const R=rng(l.seed+99)
  for(let i=k;i<(local?k+1:storeys.length);i++){
   let o=storeys[i]
   o.traverse(obj=>{
    let g=obj.geometry
    if(!g?.spans||!obj.visible||!obj.parent.visible)return
    let pos=g.attributes.position.array.slice(),norm=g.attributes.normal.array.slice()
    let parts=[],j=0
    for(let [end,x,y,z,w,b,d] of g.spans){
     const layer=i-k,dist=Math.hypot(x,z)||1,big=Math.max(w,b,d)>7
     // Separate release fronts through the frame. Eaves travel with their floor.
     let slab=(b===.36||b===.21)&&w===3&&obj.material===mat[5],glass=obj.material===mat.g
     const masonry=l.type==='brick'&&obj.material===mat[0],core=w>3&&d>3&&b>2
     const fade=glass||obj.material===mat.pane||core
     let ledge=y>2.78,group=(l.type==="temple"||l.type==="wood")&&(ledge||big)&&!slab,sector=Math.round(Math.atan2(z,x)*2/Math.PI),sign=Math.sin(1.8*sector+i)
     let drift=slab?.3+R()*2:glass?3+R()*5:group?.38+.14*sign:masonry?.65+R()*4:.75+R()*2.9
     let cx=group?0:x,cy=group?h:y,cz=group?0:z
     const high=l.n>8
     // Stacked debris at the core; outward-moving fragments land lower.
     let fill=local?.4:high?.74:.79,rank=group?.8:slab?.74+R()*.26:glass?R()*.33:.35+R()*.63
     let bed=layer*fill*rank+(group?.48:slab?.25+R()*.68:.12+R()*.53)
     let fall=Math.max(.03,layer*h+cy-bed)
     let time=Math.sqrt(fall/4.905)
     let start=.006*layer
     let contact=layer?time*(group?.90:glass?.33+.18*R():.51+.28*R()):0
     let shear=high?Math.sin(layer*.19)*.19:0
     parts.push({j,start,shear,end,fade,bed,group,slab,x:cx,y:cy,z:cz,time,delay:contact,vx:group?.58+sign*.41:x/dist*drift+.72,vz:group?-.23+sign*.37:z/dist*drift,spin:slab?(R()-.5)*.53:group?.08*sign:(R()-.5)*1.75,ry:group?.055*sign:R()-.5,rz:slab?(R()-.5)*.63:group?.044*sign-.063:(R()-.5)*2.4})
     j=end
    }
    pieces.push({obj,pos,norm,parts,i})
    obj.frustumCulled=false
   })
  }
 }
 for(let {obj,pos,norm,parts,i} of pieces){
  let {position,normal}=obj.geometry.attributes,P=position.array,N=normal.array
  for(let p of parts){
   if(previous>=p.start+p.time+.61&&t>=p.start+p.time+.61)continue
   let sec=Math.max(0,t-p.start),u=Math.min(sec,p.time),b=Math.max(0,sec-p.time),v=Math.min(1.46,Math.max(0,u-p.delay)+.43*Math.min(.6,b))
   // During free fall, rotate around the first failed storey. Motion is analytic for rewind.
   let lean=(dir+p.shear)*Math.min(.18,u*u*.082),a0=(i-k)*h+p.y
   let dx=p.x+dir*Math.min(3.4,u*u*.46+Math.min(1.2,a0*.089)*Math.min(1,u*u))+p.shear*Math.min(3,u*u)+p.vx*v,dz=p.z+p.vz*v-p.shear*Math.min(2,u*u*.59),dy=p.y-4.905*u*u+Math.max(0,b*(1.46-b*5))
   if(p.delay>0){
    let tilt=lean*Math.max(0,1-v*1.2)*Math.max(0,1-b*4)
    dx+=Math.sin(tilt)*Math.min(11,Math.max(0,a0-4.905*u*u))
    dy+=-Math.sin(tilt)*p.x+.5*Math.abs(tilt)
   }
   rot.setFromMatrix4(m.makeRotationFromEuler(e.set(p.spin*v,p.ry*v,p.rz*v-lean*Math.max(.18,1-v))))
   const a=rot.elements
   // End large window and interior proxies at shattering. Smaller glass shards
   // continue independently in wreck.mjs. Each piece settles against a tapered
   // debris bed, using its actual lowest rotated vertex rather than its origin.
   const shrink=p.fade?Math.max(0,1-Math.max(0,sec-p.delay-.05)*5):1
   const settle=Math.min(1,Math.max(0,(sec/p.time-.62)/.38))
   if(settle>0&&!p.group){
    let bottom=Infinity
    for(let j=p.j;j<p.end;j+=3)
     bottom=Math.min(bottom,a[1]*(pos[j]-p.x)+a[4]*(pos[j+1]-p.y)+a[7]*(pos[j+2]-p.z))
    const radius=Math.hypot(dx,dz*1.17),slope=Math.max(0,1-Math.max(0,radius-3.4)/7.6)
    const surface=Math.max(0,p.bed-(p.slab?.23:.48))*slope
    const target=surface-bottom*shrink-(i-k)*h
    dy+=(target-(p.y-4.905*p.time*p.time))*settle*settle*(3-2*settle)
   }
   for(let j=p.j;j<p.end;j+=3){
    let x=(pos[j]-p.x)*shrink,y=(pos[j+1]-p.y)*shrink,z=(pos[j+2]-p.z)*shrink
    P[j]=a[0]*x+a[3]*y+a[6]*z+dx
    P[j+1]=a[1]*x+a[4]*y+a[7]*z+dy
    P[j+2]=a[2]*x+a[5]*y+a[8]*z+dz
    x=norm[j];y=norm[j+1];z=norm[j+2]
    N[j]=a[0]*x+a[3]*y+a[6]*z;N[j+1]=a[1]*x+a[4]*y+a[7]*z;N[j+2]=a[2]*x+a[5]*y+a[8]*z
   }
  }
  position.needsUpdate=normal.needsUpdate=true
 }
 previous=t
}
