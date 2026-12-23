import * as T from './vendor/three.webgpu.js'
import {attribute,positionWorld,texture,vec2,vec3,float,mix,abs,fract,smoothstep,sin,uniform} from './vendor/three.tsl.js'
import {rng} from './sim.mjs'

const {PI,sin:S,cos:C,hypot}=Math, tau=PI*2, sides=[-1,1]
const V=(...v)=>new T.Vector3(...v), tint=(hex,k=1)=>new T.Color(hex).multiplyScalar(k)
const iron=0x495354, dark=0x202c30, voids=0x0c181d, green=0x668481, cream=0xd7c7a2
const oxide=0xaf5129, scale=0x713520, brass=0xe29b43, red=0xb43419, rubber=0x152024

// The paint layer sits over a narrow bright primer edge, then rough ferric scale.
// Use metres for both projections so the streaks run through adjoining strakes.
function plating(maps,low,clock){
 const mat=new T.MeshStandardNodeMaterial({normalMap:maps.coast_nor_gl,side:T.DoubleSide})
 mat.normalScale.set(.46,.46)
 const p=positionWorld, panel=attribute('panel','vec4')
 const u=vec2(p.z.add(p.x.mul(.83)),p.y.sub(p.x.mul(.66)).add(p.z.mul(.23)))
 const grit=texture(maps.coast_Diffuse,u.mul(.72)).r
 const chips=texture(maps.basalt,u.mul(.29)).g
 const stain=texture(maps.ocean,vec2(u.x.mul(.19),p.y.mul(.033).add(u.y.mul(.009)))).g
 const patch=texture(maps.ocean,u.mul(.068)).b
 const pit=chips.mul(.31).add(grit.mul(.63)).add(patch.mul(.41)).add(stain.mul(.24)).add(panel.w)
 const rust=smoothstep(.585,.72,pit), flake=smoothstep(.56,.584,pit).sub(rust)
 const paint=panel.rgb.mul(float(.53).add(grit.mul(1.5))).add(vec3(.15,.096,.042).mul(flake))
 const metal=mix(vec3(.56,.142,.033),vec3(.073,.021,.011),smoothstep(.69,.95,pit))
 const base=mix(paint,metal,rust).mul(chips.mul(.64).add(.76))
 // Occlusion behind web frames, bilges and deck beams. Baked lamp falloff on
 // the plating avoids a point light (and a shader light loop) per fixture.
 const x=abs(p.x), y=p.y, z=p.z
 const frame=abs(fract(z.div(6)).sub(.5)).mul(6)
 const ao=smoothstep(.05,.94,frame).mul(.73).add(.27)
   .mul(smoothstep(.03,1.28,y).add(abs(x.sub(7))).clamp(.32,1))
 const lane=x.sub(4.66).pow2().add(y.sub(.18).pow2()).add(frame.pow2().mul(.56))
 const cool=vec3(.018,.5,.49).div(lane.mul(2.9).add(1))
 const lampZ=abs(fract(z.sub(3).div(12).add(.5)).sub(.5)).mul(12)
 const lamp=x.sub(5.9).pow2().add(y.sub(5.4).pow2()).add(lampZ.pow2())
 const warm=vec3(1,.31,.068).mul(sin(clock.mul(1.38)).mul(.08).add(.92)).div(lamp.mul(1.7).add(1))
 let bounce=warm.add(cool).add(vec3(.023,.035,.041))
 if(!low){
  // Reflected skylight below the missing hatch covers.
  const gap=abs(fract(z.div(30)).sub(.5)).mul(30)
  const pool=x.sub(y.mul(.25)).pow2().mul(.14).add(gap.sub(3).pow2().mul(.26))
  bounce=bounce.add(vec3(.11,.41,.54).div(pool.add(1)))
 }
 mat.colorNode=base.mul(ao)
 mat.emissiveNode=base.mul(ao).mul(bounce)
 mat.roughnessNode=mix(float(.48),float(.97),rust).add(grit.mul(.09))
 mat.metalnessNode=mix(float(.38),float(.045),rust)
 return mat
}

// Contiguous batches of hand-cut plates. Each face has its own tangent basis,
// including the thin exposed edges of the torn steel.
function skin(){
 const pos=[],uv=[],paint=[],idx=[]
 function face(a,b,c,d,col,wear=0){
  const k=pos.length/3, w=a.distanceTo(b)/2.3,h=a.distanceTo(d||c)/2.3
  const rgb=col.isColor?col:tint(col)
  for(const p of d?[a,b,c,d]:[a,b,c]){
   pos.push(...p);paint.push(...rgb,wear)
  }
  uv.push(0,0,w,0,d?w:0,h);idx.push(k,k+1,k+2)
  if(d){uv.push(0,h);idx.push(k,k+2,k+3)}
 }
 function finish(){
  const geo=new T.BufferGeometry()
  for(const [name,values,n] of [['position',pos,3],['uv',uv,2],['panel',paint,4]])
   geo.setAttribute(name,new T.Float32BufferAttribute(values,n))
  geo.setIndex(idx);geo.computeVertexNormals()
  return geo
 }
 return {face,finish}
}

export function wreck(scene,g,low,maps,update){
 const root=new T.Group(), clock=uniform(0), R=rng(63107)
 root.name='Wreck / cargo hold'
 scene.add(root)
 const hull=plating(maps,low,clock)
 const fittings=new T.MeshStandardNodeMaterial({roughness:.69,metalness:.24})
 const p=positionWorld, st=vec2(p.x.add(p.z.mul(.81)),p.y.sub(p.z.mul(.44)))
 const fleck=texture(maps.coast_Diffuse,st.mul(.86)).r
 const wash=texture(maps.ocean,st.mul(.14)).b
 fittings.colorNode=mix(vec3(1.1,1.13,1.18),vec3(1.03,.46,.21),smoothstep(.56,.88,wash))
   .mul(fleck.mul(2.32).add(.38))
 const marine=new T.MeshStandardMaterial({vertexColors:true,roughness:.89,side:T.DoubleSide})
 const cable=new T.MeshStandardMaterial({vertexColors:true,roughness:.58,metalness:.12})
 const silt=new T.MeshStandardMaterial({map:maps.ooze,normalMap:maps.sand,
  normalScale:new T.Vector2(.54,.54),vertexColors:true,roughness:.96})
 const guides=new T.MeshBasicNodeMaterial()
 const pulse=sin(clock.mul(1.73).add(positionWorld.z.mul(.31))).mul(.5).add(.5)
 guides.colorNode=vec3(pulse.pow2().pow2().mul(.56).add(.72))
 const amber=new T.MeshBasicMaterial({color:0xffffff})
 const cube=new T.BoxGeometry(), cyl=new T.CylinderGeometry(1,1,1,low?8:14)
 const pin=new T.CylinderGeometry(1,1,1,6), hoop=new T.TorusGeometry(1,.111,low?4:7,low?14:24)
 const rivet=new T.IcosahedronGeometry(1,0), up=V(0,1,0), front=V(0,0,1)
 const forms=new Map([[cube,'plates'],[cyl,'mains'],[pin,'fasteners'],[hoop,'rings'],[rivet,'concretions']])
 const obj=new T.Object3D(), rot=new T.Quaternion(), euler=new T.Euler()
 const banks=new Map(), arcs=[], growth=[]
 let sectionIndex=0
 let shell=skin()
 function put(geo,col,x,y,z,w,h,d,q,mat=fittings){
  const key=mat===fittings?geo:mat
  let batch=banks.get(key)
  if(!batch){batch={geo,mat,items:[]};banks.set(key,batch)}
  obj.position.set(x,y,z);obj.scale.set(w,h,d)
  if(q)obj.quaternion.copy(q)
  else obj.quaternion.identity()
  obj.updateMatrix()
  batch.items.push([obj.matrix.clone(),col.isColor?col:tint(col)])
 }
 function box(col,x,y,z,w,h,d,rz=0,rx=0,ry=0,mat){
  put(cube,col,x,y,z,w,h,d,rot.setFromEuler(euler.set(rx,ry,rz)),mat)
 }
 function span(geo,col,a,b,r,d=r){
  const dir=b.clone().sub(a),len=dir.length()
  if(len<.0001)return
  const m=a.clone().lerp(b,.5)
  put(geo,col,...m,r,len,d,rot.setFromUnitVectors(up,dir.normalize()))
 }
 const rod=(col,a,b,r,small=false)=>span(small?pin:cyl,col,a,b,r)
 const bar=(col,a,b,w,d)=>span(cube,col,a,b,w,d)
 function ring(col,x,y,z,r,axis=front){
  put(hoop,col,x,y,z,r,r,r,rot.setFromUnitVectors(front,axis))
 }
 function gem(col,x,y,z,w,h=w,d=w){put(rivet,col,x,y,z,w,h,d)}
 // Sweep all different curved hoses into a single indexed mesh per section.
 function hose(col,r,pts,n=low?10:19){
  const line=new T.CatmullRomCurve3(pts)
  const geo=new T.TubeGeometry(line,n,r,low?5:8,false)
  arcs.push([geo,col])
 }
 function flush(){
  const section=new T.Group()
  section.name='Hold section '+(++sectionIndex)
  root.add(section)
  function add(geo,mat,name){
   const mesh=new T.Mesh(geo,mat)
   mesh.name=name;section.add(mesh)
  }
  for(const {geo,mat,items} of banks.values()){
   const mesh=new T.InstancedMesh(geo,mat,items.length)
   mesh.name=mat===guides?'Pilot lights':mat===amber?'Work lamps':forms.get(geo)
   items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,c)})
   section.add(mesh)
  }
  banks.clear()
  function combine(parts,mat,name){
   if(!parts.length)return
   let vertices=0,indices=0
   for(const [g] of parts){
    vertices+=g.attributes.position.count
    indices+=g.index.count
   }
   const pos=new Float32Array(vertices*3),normal=new Float32Array(pos.length),color=new Float32Array(pos.length)
   const idx=vertices>=65535?new Uint32Array(indices):new Uint16Array(indices)
   let k=0,next=0
   for(const [geometry,hex] of parts){
    const a=geometry.attributes
    pos.set(a.position.array,k*3)
    normal.set(a.normal.array,k*3)
    if(a.color)color.set(a.color.array,k*3)
    else {
     const c=tint(hex)
     for(let i=0;i<a.position.count;i++)c.toArray(color,(k+i)*3)
    }
    for(const j of geometry.index.array)idx[next++]=k+j
    k+=a.position.count
    geometry.dispose()
   }
   const geo=new T.BufferGeometry()
   for(const [key,data] of [['position',pos],['normal',normal],['color',color]])
    geo.setAttribute(key,new T.BufferAttribute(data,3))
   geo.setIndex(new T.BufferAttribute(idx,1));add(geo,mat,name);parts.length=0
  }
  combine(arcs,cable,'Umbilicals')
  combine(growth,marine,'Colonies')
  add(shell.finish(),hull,'Weathered shell')
  add(drift(60-30*sectionIndex),silt,'Bilge deposits')
  shell=skin()
 }

 // A continuous, partly buried bed. Cross ripples only emerge in the lee
 // of frames, under collapsed plating and where silt banks against the shell.
 function drift(z0){
  const geo=new T.PlaneGeometry(13.96,30,low?28:62,low?52:116).rotateX(-PI/2)
  const {position,uv}=geo.attributes,colors=[]
  for(let i=0;i<position.count;i++){
   const x=position.getX(i),z=position.getZ(i)+z0
   const bank=Math.max(0,(Math.abs(x)-3.65)*.33)
   const swell=S(x*1.31+z*.82)+.51*C(x*.76-z*2.15)
   const ripple=.023*S(z*7.8+S(x*3.1)+x*2.3)
   const h=bank*(.25+.17*swell)+ripple+.059*C(z*1.0472+S(x))-.093
   position.setXYZ(i,x,h,z)
   uv.setXY(i,x*.26,z*.26)
   colors.push(...tint(0x897a60,.76+Math.min(.5,h*1.43)+ripple*4))
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.computeVertexNormals()
  return geo
 }

 // Fifteen six-metre bays, with the hold bounded by x=±7, y=0 and y=11.
 // Leave dark steel behind the joints, but no backboard under a missing hatch.
 function bay(i,z){
  const hole=i%5===0, a=z-3,b=z+3
  const face=shell.face
  const shade=(col)=>tint(col,.77+R()*.4)
  box(dark,0,-.58,z,14.1,1.12,6)
  for(let j=0;j<6;j++){
   const l=-7+j*14/6+.012,r=l+14/6-.024
   for(const h of [a,z]){
    const c=h+.014,d=h+2.986
    face(V(l,0,c),V(l,0,d),V(r,0,d),V(r,0,c),shade(j===2||j===3?0x77786b:iron),.038)
   }
   if(!hole||j===0||j===5){
    box(dark,(l+r)/2,11.19,z,14/6,.33,6)
    face(V(l,11,a+.016),V(r,11,a+.016),V(r,11,b-.016),V(l,11,b-.016),shade(green),.014)
   }
  }
  for(const s of sides){
   const x=7*s
   box(dark,x+s*.079,5.5,z,.125,11,6)
   for(let j=0;j<5;j++){
    const y=j*2.2+.012,t=y+2.176
    face(V(x,y,a+.01),V(x,y,b-.01),V(x,t,b-.01),V(x,t,a+.01),
     shade([scale,0x425e62,0x73908a,0xa0a28b,iron][j]),j===0?.094:-.026)
    if(j){
     box(iron,s*6.96,y,z,.095,.092,5.96)
     if(!low)for(let k=-4;k<=4;k++)gem(k%4?0x9a6846:oxide,s*6.897,y,z+k*.58,.042,.052,.052)
    }
   }
   // Bilge chines, sheer strake, rubbing rail and the faded waterline.
   const profile=[[6.94,-1.13],[8.13,-.87],[9.72,1.36],[10.05,3.71],[10.1,4.08],
    [10.12,6.63],[10.08,8.82],[9.98,11.71],[9.92,12.38]]
   const colors=[dark,scale,0x9e3f27,cream,0x264448,0x3c5555,0x536765,0x9d9b7e]
   for(let j=0;j<profile.length-1;j++){
    const [u,v]=profile[j],[w,t]=profile[j+1]
    const pt=(x,y,h)=>V(s*x,y,h)
    face(pt(u,v,a),pt(w,t,a),pt(w,t,b),pt(u,v,b),shade(colors[j]),j<3?.06:0)
    box(j===6?dark:scale,s*u,v,z,j===6?.23:.075,j===6?.22:.055,6)
   }
   box(iron,s*9.97,12.39,z,.35,.14,6)
   box(dark,s*8.54,11.44,z,3.12,.33,6)
   const edge=hole?4.64:0
   face(V(s*edge,11.63,a),V(s*edge,11.63,b),V(s*10,11.63,b),V(s*10,11.63,a),shade(iron),.07)
   // Portlights with a recessed centre and a projecting rain brow.
   for(const off of [-1.5,1.5]){
    if(i%7===3&&off>0)continue
    const v=z+off
    rod(scale,V(s*9.94,9.98,v),V(s*10.17,9.98,v),.55)
    rod(voids,V(s*10.17,9.98,v),V(s*10.19,9.98,v),.426)
    ring(0x9b8061,s*10.216,9.98,v,.438,V(s,0,0))
    box(iron,s*10.19,10.56,v,.28,.072,1.13)
   }
   if((i+(s+1))%6!==2){
    const slope=(i%4===1?.34:.049)*s
    for(let k=-1;k<=1;k++){
     const v=z+k*2.75
     rod(iron,V(s*9.82,12.37,v),V(s*9.82+slope,13.49,v),.055,true)
    }
    for(const h of [.46,1.09]){
     const u=s*9.82+slope*h/1.12
     rod(h<1?scale:iron,V(u,h+12.37,a),V(u,h+12.37,b),.045,true)
    }
   }
   if(hole){
    box(scale,s*4.66,11.87,z,.22,.66,6)
    box(iron,s*4.66,12.22,z,.44,.095,6)
    // Folded edges along an actual opening through both skins.
    let last
    for(let j=0;j<=13;j++){
     const v=a+6*j/13
     const current=V(s*(4.4-R()**2*1.96),10.94-R()**2*1.05,v)
     if(last){
      const u=V(s*4.7,11.19,last.z),w=V(s*4.7,11.19,v)
      face(u,w,current,last,iron,.05)
      face(last,current,current.clone().add(V(0,.105,0)),last.clone().add(V(0,.105,0)),oxide,.16)
     }
     last=current
    }
   }
   // Slotted scuppers, lapped deck margins and a broken ochre safety stripe.
   box(voids,s*5.24,.012,z,.68,.044,6)
   for(let k=-8;k<=8;k++)box(iron,s*5.24,.056,z+k*.34,.66,.069,.14)
   for(const dx of [-.35,.35])box(iron,s*(5.24+dx),.09,z,.074,.15,6)
   for(let k=-2;k<=2;k++)if(R()>.17){
    const v=z+k*1.05
    face(V(s*3.84,.013,v-.45),V(s*3.84,.013,v+.44),V(s*3.96,.013,v+.44),V(s*3.96,.013,v-.45),brass,-.063)
   }
  }
  if(hole)for(const h of [a,Math.min(44.77,b)]){
   box(dark,0,11.43,h,9.44,1.11,.26)
   box(oxide,0,12.04,h,9.67,.19,.43)
  }
 }

 function frame(i,z){
  const main=i%5===0, d=main?.67:.37, inner=main?5.98:6.38
  const face=shell.face
  box(iron,0,10.75,z,14,.48,d*.46)
  box(main?scale:green,0,10.48,z,13.1,.12,d)
  box(dark,0,10.95,z,14,.1,d+.14)
  for(const s of sides){
   const x=s*inner, plate=main?0x76513a:0x506366
   box(iron,s*(inner+7)/2,5.47,z,7-inner,10.94,d*.41)
   box(plate,x,5.5,z,.135,10.97,d)
   box(dark,s*6.91,5.5,z,.13,11,d+.21)
   box(iron,x,.34,z,.41,.68,d+.18)
   // Riveted knees carry the beam load out to the side webs.
   for(const dir of sides){
    const y=dir>0?10.5:.13, dy=dir>0?2.16:1.53
    const dx=dir>0?(main?2.34:1.67):1.29
    const A=V(x,y-dir*dy,z),B=V(x-s*dx,y,z)
    for(const f of sides){
     const k=V(0,0,f*d*.26)
     face(A.clone().add(k),B.clone().add(k),V(x,y,z+k.z),null,plate,.015)
     if(!low||main)for(let n=1;n<7;n++){
      const P=A.clone().lerp(B,n/7)
      gem(n%3?0x99704a:iron,P.x+s*.17,P.y+dir*.113,z+k.z,.066,.066,.057)
     }
    }
    bar(main?0x99704a:iron,A,B,.175,d)
   }
   for(let j=0;j<5;j++){
    const y=1.31+j*2.02
    box(dark,x,y,z,.165,.19,d+.035)
    if(!low)for(const k of sides)gem(oxide,x-s*.1,y,z+k*d*.3,.047)
   }
   if(main){
    for(const f of sides){
     const v=z+f*(d*.5+.012)
     box(dark,s*5.79,5.3,v,.37,3.54,.079)
     for(let j=-3;j<=3;j++)box(0xd69b44,s*5.79,5.3+j*.49,v+f*.048,.411,.19,.035,s*.47)
    }
   }
   // Shielded amber inspection lamps, alternating with the heavier ribs.
   if(i%2===1){
    const x=s*5.87
    box(dark,s*6.13,5.41,z,.65,1.45,.44)
    box(iron,x-s*.05,5.4,z,.39,1.18,.56)
    box(tint(0xff943c,((i+2*s+16)%7<3?.016:3.25)),x-s*.252,5.4,z,.25,.92,.32,0,0,0,amber)
    for(let j=-2;j<=2;j++)box(dark,x-s*.27,5.4+j*.257,z,.31,.039,.405)
    for(const f of sides)box(scale,x-s*.411,5.4,z+f*.17,.036,1.03,.036)
   }
   // Recessed pilot strips and downward-facing corner markers.
   box(dark,s*4.66,.085,z,.39,.17,1.97)
   box(green,s*4.66,.166,z,.28,.083,1.78)
   box(tint(0x56ffea,(i+2*s+14)%4===1?.012:1.34),s*4.66,.217,z,.149,.047,1.47,0,0,0,guides)
   for(const k of sides)box(dark,s*4.66,.212,z+k*.58,.32,.079,.063)
   const ax=main?4.61:5.42
   box(dark,s*ax,9.44,z,.95,.275,d+.15,-s*.8)
   box(tint(0x73f8ff,(i+3*s+15)%5>1?.015:.91),s*(ax-.092),9.35,z,.73,.089,d+.182,-s*.8,0,0,guides)
  }
 }

 // Outer transverse webs, exposed cut pipe bores and a frayed shell at the
 // fracture. All torn leaves fold back, away from the navigable aperture.
 function fracture(f){
  const z=f*44.78,face=shell.face
  for(const s of sides){
   const pt=(x,y,h=z)=>V(s*x,y,h)
   for(const y of [.48,3.48,6.55,8.81,11.45]){
    const w=y<1?2:3
    box(dark,s*(7+w/2),y,z,w,.26,.36)
    box(scale,s*(7+w/2),y,z+f*.14,w,.41,.13)
   }
   for(const x of [7.22,8.58]){
    box(iron,s*x,5.46,z-f*.11,.24,11.8,.48)
    box(oxide,s*x,5.46,z+f*.127,.46,11.8,.105)
   }
   for(const [y,r] of [[1.69,.53],[2.78,.28],[4.5,.38],[5.62,.45],[7.55,.64],[9.92,.46]]){
    const x=s*(y<3?7.94:9.29)
    rod(iron,V(x,y,z-f*4),V(x,y,z),r)
    ring(oxide,x,y,z,r)
    rod(voids,V(x,y,z),V(x,y,z+f*.022),r*.89)
   }
   for(const y of [1,4,7,9]){
    const base=y===1?9.32:9.98
    let A=pt(base,y),B=pt(base-.39,y,z+f*.14)
    for(let k=1;k<=9;k++){
     const h=y+k*.31, P=pt(base,h,z-f*R()*.32)
     const Q=pt(base-.32-R()**2*2.05,h,z+f*(.17-R()**2*1.8))
     face(A,P,Q,B,0x775441,.07)
     face(B,Q,Q.clone().add(V(0,0,-f*.093)),B.clone().add(V(0,0,-f*.093)),oxide,.16)
     A=P;B=Q
    }
   }
   // A scalloped and buckled deck edge, including dangling rusticles.
   let last=pt(0,10.94)
   for(let j=1;j<=24;j++){
    const h=j*.391,tip=pt(h,10.96-R()**2*(h>5?2.13:1.24),z+f*(.16-R()*.43))
    face(pt(h-.391,11.73),pt(h,11.73),tip,last,iron,.054)
    if(R()>.55)gem(scale,tip.x,tip.y,tip.z-f*.05,.089,.28+R()*.24,.093)
    last=tip
   }
   for(const h of [1,2.61,7.67,10.42]){
    const k=s*6.47
    for(let j=-2;j<=2;j++)gem(brass,k,h+j*.15,z+f*.16,.058,.056,.057)
   }
   box(iron,s*6.81,5.47,z,.46,10.92,.33)
   box(oxide,s*6.51,5.47,z,.25,10.92,.32)
  }
 }

 function wheel(s,x,y,z,r){
  const axis=V(s,0,0)
  ring(red,x,y,z,r,axis)
  rod(0x997749,V(x+s*.31,y,z),V(x-s*.105,y,z),r*.23,true)
  for(let k=0;k<5;k++){
   const a=k*tau/5+.31
   rod(oxide,V(x,y,z),V(x,y+r*C(a),z+r*S(a)),r*.062,true)
  }
 }
 function hatch(s,z){
  // Welded coaming, inset door, hinge straps, dogs and a handwheel.
  const face=(x,y,v,w,h,d,c)=>box(c,s*x,y,z+v,w,h,d)
  face(6.94,4.42,0,.14,4.62,2.89,dark)
  face(6.81,4.42,0,.19,4.34,2.59,green)
  face(6.69,4.42,0,.08,4.02,2.29,voids)
  face(6.59,4.42,0,.16,3.85,2.12,0x829688)
  for(const f of sides){
   face(6.47,4.42,f*.94,.09,3.75,.088,iron)
   face(6.47,4.42+f*1.79,0,.09,.091,1.92,iron)
   face(6.389,4.42+f*1.2,-.96,.18,.25,.87,scale)
   rod(iron,V(s*6.34,4.06+f*1.2,z-1.27),V(s*6.34,4.78+f*1.2,z-1.27),.126)
   for(let j=-1;j<=1;j++){
    const y=4.42+j*1.54,v=z+1.067*f
    gem(brass,s*6.334,y,v,.09,.107,.107)
    box(iron,s*6.39,y,v,.13,.112,.54,0,.39)
   }
  }
  const x=s*6.32
  rod(voids,V(s*6.5,5.39,z),V(x,5.39,z),.365)
  ring(0xae8053,x,5.39,z,.404,V(s,0,0))
  wheel(s,s*6.13,4.05,z,.529)
  face(6.08,2.02,0,1.84,.21,3.48,iron)
  for(let j=0;j<3;j++)face(5.37,.4+.54*j,0,1.06,.14,1.49,green)
  for(const k of sides)bar(iron,V(s*5.04,.07,z+k*.74),V(s*5.88,1.93,z+k*.74),.13,.16)
 }
 function pump(s,z){
  const x=s*5.8
  box(dark,x,.38,z,2.15,.73,3.76)
  box(scale,x,.78,z,2.22,.16,3.94)
  for(const f of sides){
   const v=z+f*.79,h=f>0?4.47:3.53
   const a=V(x,.85,v),b=V(x,h,v)
   rod(f>0?green:oxide,a,b,.644)
   for(const y of [1.06,1.34,h-.75,h-.46,h]){
    rod(y===h?scale:iron,V(x,y-.057,v),V(x,y+.057,v),.746)
    if(!low&&y===h)for(let k=0;k<10;k++){
     const q=k*tau/10
     gem(0x9b744a,x+.681*S(q),y+.071,v+.681*C(q),.069)
    }
   }
   rod(iron,b,V(x,h+.45,v),.254)
   hose(0xaf7842,.185,[V(x,h+.39,v),V(x,h+.74,v),V(x+s*.26,h+.99,v),V(s*6.99,h+1.05,v)])
   rod(dark,V(x,2.51,v),V(s*4.97,2.51,v),.375)
   wheel(s,s*4.74,2.51,v,.404)
   if(!low)for(let j=-3;j<=3;j++){
    const q=j*.36
    box(iron,x-s*.642*C(q),1.77,v+.642*S(q),.075,.75,.069)
   }
  }
  rod(iron,V(s*5.06,2.51,z-1.79),V(s*5.06,2.51,z+1.79),.146)
 }
 function pipes(s,i,z){
  const a=z-3,b=z+3,x=s*5.89
  // Independent levels of supply lines on the two sides. The sheared main
  // exposes its bore above the tank bay instead of passing through the bend.
  const y=s<0?7.53:7.15, broken=i===(s>0?5:11)
  for(let j=0;j<3;j++){
   const h=y+[0,.66,1.08][j], r=[.313,.149,.083][j]
   const col=[s>0?0xc78346:0x739488,scale,cream][j]
   if(j===0&&broken){
    for(const f of sides){
     const v=z+f*1.23
     hose(oxide,r,[V(x,h,z+f*3),V(x,h,z+f*2.21),V(x-s*.24,h-.07,v),V(x-s*.51,h-.6,v-f*.4)])
     const end=V(x-s*.51,h-.6,v-f*.4),dir=V(-s*.27,-.53,-f*.4).normalize()
     ring(oxide,...end,r,dir)
     rod(voids,end,end.clone().addScaledVector(dir,.023),r*.92)
    }
    continue
   }
   rod(col,V(x,h,a),V(x,h,b),r)
   for(const k of [-2.45,1.26]){
    const v=z+k
    rod(j?dark:iron,V(x,h,v-.089),V(x,h,v+.089),r*1.31)
    if(j===0){
     for(const f of sides)rod(scale,V(x,h,v+f*.14-.025),V(x,h,v+f*.14+.025),.36)
     if(!low)for(let k=0;k<8;k++){
      const q=tau*k/8
      rod(0xaf8556,V(x+.37*C(q),h+.37*S(q),v-.122),V(x+.37*C(q),h+.37*S(q),v+.122),.037,true)
     }
    }
   }
  }
  for(const k of [-2.45,1.26]){
   box(dark,s*6.32,y-.45,z+k,1.34,.159,.22)
   box(iron,s*6.34,y+.38,z+k,.093,2.04,.22)
  }
  if(i%4===(s>0?3:0)&&!broken){
   const v=z-.97
   rod(scale,V(x,y,v),V(s*5.24,y,v),.229)
   wheel(s,s*5.065,y,v,.473)
   hose(iron,.122,[V(x,y-.1,v),V(x,y-1.26,v),V(x,3.88,v+.3),V(x,1.5,v+.33),V(s*6.33,1.14,v+.54),V(s*7,1.19,v+.54)])
  }
  // Service tray and a loose bundle. Only the side runs descend below 9 m.
  const loose=(i+(s>0?2:0))%4===1
  const sag=loose?3.64:.35+R()*.65
  for(let j=0;j<(low?2:4);j++){
   const u=s*(5.21+j*.112),v=z+j*.078
   hose([rubber,dark,0x865332,rubber][j],j===0?.065:.037,[
    V(u,9.68,Math.max(-44.91,a)),V(u-s*.09,9.56-sag*.75,v-1.69),
    V(u-s*(loose?.49:.12),9.58-sag-j*.105,v+.18),V(u,9.42-sag*.65,v+1.84),V(u,9.68,Math.min(44.91,b))])
  }
  box(scale,s*5.43,9.69,a+.15,.86,.29,.16)
  if(loose){
   const end=V(s*4.92,3.34,z-.73)
   hose(rubber,.073,[V(s*5.48,9.68,a),V(s*4.86,7.87,z-2),V(s*5.11,5.76,z-.43),end])
   for(let k=0;k<4;k++)rod(k%2?brass:rubber,end,V(s*(4.92+R()*.24),2.84+R()*.3,z-1+R()*.45),.015,true)
  }
 }
 function ladder(s,z){
  const x=s*5.43
  for(const f of sides){
   rod(scale,V(x,.2,z+f*.48),V(x,9.45,z+f*.48),.061)
   for(let j=1;j<=4;j++)box(dark,s*6.21,2*j,z+f*.48,1.58,.089,.095)
  }
  for(let j=0;j<23;j++)rod(j%6?iron:brass,V(x,.35+j*.39,z-.48),V(x,.35+j*.39,z+.48),.053,true)
  // Short sections of collapsed catwalk with skew railings.
  for(const f of sides){
   const v=z+1.72*f
   box(iron,s*5.83,3.98,v,2.17,.186,2.18)
   for(const k of sides)
    rod(scale,V(s*4.79,4,v+k),V(s*4.67,5.17,v+k),.049,true)
   rod(0xad743a,V(s*4.67,5.17,v-1),V(s*4.67,5.17,v+1),.055,true)
  }
 }
 // Faded, interrupted stencils on the broad forward faces of deep frames.
 function number(n,z){
  const masks=[63,6,91,79,102,109,125,7,127,111]
  for(const s of sides){
   const x=5.01*s, v=z+.384
   box(dark,s*5.65,8.83,v,1.33,.16,.14)
   box(iron,x,8.07,v,1.54,1.83,.145)
   box(0x345053,x,8.07,v+.08,1.39,1.66,.049)
   for(const [j,digit] of [Math.floor(n/10),n%10].entries()){
    const u=x+(j-.5)*.634
    const segs=[[0,1],[1,.5],[1,-.5],[0,-1],[-1,-.5],[-1,.5],[0,0]]
    segs.forEach(([dx,dy],k)=>{
     if(masks[digit]&(1<<k))box(cream,u+dx*.233,8.07+dy*.562,v+.112,dx?.107:.421,dx?.464:.104,.023)
    })
   }
   for(const f of sides)box(scale,x,8.07+f*.768,v+.122,1.49,.065,.053)
  }
 }
 function overhead(i,z){
  for(const s of sides){
   const x=s*2.57
   if(i%5!==0){
    box(iron,x,10.44,z,.94,.53,6)
    for(const k of [-2.31,.88])box(scale,x,10.42,z+k,1.076,.662,.133)
    if(!low)for(let j=-3;j<=3;j++)box(dark,x,10.161,z+j*.158,.62,.036,.077)
   }
   rod(iron,V(s*3.67,10.19,z-3),V(s*3.67,10.19,z+3),.136)
  }
  if(i%3===0){
   for(let j=0;j<(low?1:3);j++){
    const v=z-1+j*.13
    hose(j===1?scale:rubber,.044,[V(-5.44,9.79,z-2.92),V(-3.65,10.19,v),
     V(-.6,9.66-j*.105,v+.6),V(3.65,10.19,v+1.26),V(5.44,9.79,z+2.94)])
   }
  }
 }

 // Irregular fluted cones share three rings with a recessed dark mouth.
 // A local frame lets a colony settle on a sill, a wall or a broken beam.
 function colony(origin,normal,size,sponges){
  const U=normal.clone().cross(front).normalize(),W=normal.clone().cross(U)
  const pos=[],colors=[],idx=[],n=low?5:8
  const N=sponges?(low?5:10):(low?8:17)
  const color=sponges?(R()<.55?0xce5a26:0xb27652):0xb2a785
  const rim=tint(sponges?0xffb452:0xf4e2b6),body=tint(color),inside=tint(0x2c1b19)
  for(let j=0;j<N;j++){
   const a=j*2.4,t=Math.sqrt(j/N),k=pos.length/3
   const r=size*(sponges?.153:.132)*(1.16-.56*t)*(.64+.63*R())
   const h=r*(sponges?2.38+R()*4:.66+R())
   const base=origin.clone().addScaledVector(U,C(a)*t*size*.71).addScaledVector(W,S(a)*t*size*.78)
   const axis=normal.clone().addScaledVector(U,.36*t*C(a)).addScaledVector(W,.4*t*S(a))
   const rings=sponges?[[1,-.13],[.82,.8],[1,1],[.65,.97],[.47,.37]]:[[1.21,-.21],[.57,.89],[.44,1],[.3,.95],[.15,.45]]
   for(const [l,[width,height]] of rings.entries()){
    for(let m=0;m<n;m++){
     const phi=m*tau/n,rr=r*width*(1+.125*C(m*2.66+j))
     const v=base.clone().addScaledVector(axis,h*(height+.045*S(phi*3+j)))
       .addScaledVector(U,rr*C(phi)).addScaledVector(W,rr*S(phi))
     pos.push(...v)
     const c=[body,body,rim,rim,inside][l], light=(l===0?.29:1)*(.75+.43*R())
     colors.push(c.r*light,c.g*light,c.b*light)
     if(l){
      const u=k+l*n+m,w=k+l*n+(m+1)%n
      idx.push(u-n,w-n,u,u,w-n,w)
     }
    }
   }
   for(let m=1;m<n-1;m++)idx.push(k+4*n,k+4*n+m,k+4*n+m+1)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  geo.setIndex(idx);geo.computeVertexNormals();growth.push([geo,color])
 }
 function fan(s,z,h){
  const base=V(s*5.54,.06,z),c=R()<.5?0xcd5234:0xe49647
  function branch(a,angle,l,depth){
   const b=a.clone().add(V(S(angle)*l*.65,C(angle)*l,(R()-.48)*l*.75+S(angle)*l*.45))
   rod(depth>1?scale:c,a,b,.013+.011*depth,true)
   if(depth>0){
    for(const f of sides)branch(b,angle*.83+f*(.26+R()*.62),l*(.62+R()*.21),depth-1)
   }else gem(0xffb578,...b,.032,.071,.033)
  }
  for(const j of [-1,0,1])branch(base,j*.68,.54*h,low?2:3)
 }
 function fouling(i,z){
  for(const s of sides){
   const x=V(-s,0,0)
   colony(V(s*6.985,5.3+R()*.68,z-2.04),x,.48+R()*.61,false)
   colony(V(s*5.82,.048,z+1.96),up,.67+R()*.51,true)
   if(!low){
    colony(V(s*6.976,8.65,z+1.53),x,.84,true)
    colony(V(s*10.06,6.88,z-1.77),V(s,0,0),1.42,false)
   }
   if((i+(s>0?1:0))%3===1)fan(s,z-1.91,.78+R()*.54)
   // Rusticles are widest at the weld, narrowing into small pendant tufts.
   const v=(i===0?43.97:z+3)-.16,u=s*(1.05+R()*3.16)
   for(let k=0;k<(low?8:23);k++){
    const X=u+s*(R()-.5)*1.86,Z=v+R()*.24
    const h=.11+R()**2*.94,w=.034+R()*.089
    gem(R()<.27?oxide:scale,X,10.44-h*.41,Z,w,h*.64,w)
    if(k%3===0)gem(0x9c4827,X,10.44-h*.91,Z,w*.46,h*.23,w*.4)
   }
   // Breakaway paint curls, with a still-attached lip and a lifted free edge.
   for(let k=0;k<(low?5:16);k++){
    const y=1.25+R()*8.24,v=z+R()*5.48-2.74,l=.082+R()**2*.48
    const a=V(s*6.99,y,v),b=V(s*6.99,y+.086,v+l)
    const c=V(s*(6.94-l*.24),y-l*.72,v+l*.83),d=V(s*6.94,y-l*.41,v+.04)
    shell.face(a,b,c,d,k%3===0?cream:green,-.067)
    shell.face(c,d,d.clone().add(V(-s*l*.24,-l*.27,0)),null,oxide,.1)
   }
   for(let j=0;j<(low?8:23);j++){
    const r=.039+R()**3*.325
    gem(j%3?0x78634c:scale,s*(4.1+R()*2.6),.03,z-2.82+R()*5.64,r*1.52,r*.61,r)
   }
  }
  if(i%3!==1){
   const s=i%2?1:-1
   // Slumped panels, splinters and separated lengths of channel on the deck.
   for(let j=0;j<5;j++){
    const d=.43+R()*1.68,x=s*(2.65+R()*2.33),v=z+R()*2.87-1.46
    box(j%2?iron:scale,x,.087+R()*.21,v,.15+R()*.87,.092,d,(R()-.5)*.5,R()*.21,R()-.5)
   }
   const k=s*4.83
   shell.face(V(k,.045,z-2),V(k,.043,z+1.7),V(k-s*1.9,.46,z+1.23),V(k-s*1.33,.87,z-.75),green,.132)
  }
 }

 function topsides(){
  // Canted wheelhouse, broken bridge glazing and a corroded exhaust uptake.
  const z=25.7
  box(iron,-1.18,12.59,z,12.92,2.05,7.62)
  box(scale,-1.18,13.61,z,13.74,.26,8.03)
  box(0x738782,-1.18,14.39,z,11.63,1.43,6.71)
  box(voids,-1.18,15.87,z,11.34,1.82,6.33)
  box(iron,-1.18,16.87,z,12.55,.26,7.54)
  for(const f of sides){
   const v=z+f*3.45
   for(let k=-5;k<=5;k++){
    const x=-1.18+k*1.137
    box(0x80877b,x,15.86,v,.127,1.99,.19,0,.199*f)
    if(k!==5&&R()>.49)box(0x2e5358,x+.57,15.86,v-.058*f,.999,1.63,.075,0,.199*f)
   }
   for(let k=-2;k<=2;k++)box(green,-1.18+f*5.72,15.86,z+k*1.49,.175,1.96,.156)
   box(oxide,-1.18,16.86,z+f*3.82,12.61,.29,.16)
   for(const x of [-6.24,-3.51,2.62]){
    rod(dark,V(x,12.72,z+3.79*f),V(x,12.72,z+3.87*f),.36)
    ring(scale,x,12.72,z+3.92*f,.39)
   }
   // Paired mooring bitts close to the break.
   for(const s of sides){
    const x=s*7.66
    box(dark,x,11.79,f*40.37,1.63,.3,3.48)
    for(const j of sides){
     const v=f*40.37+j*.91
     rod(iron,V(x,11.88,v),V(x,13.19,v),.46)
     rod(scale,V(x,13.16,v),V(x,13.37,v),.65)
    }
    hose(rubber,.112,[V(x,12.86,f*41.03),V(s*9.6,12.59,f*41.69),V(s*10.51,11.05,f*40.74),V(s*10.86,7.34,f*37.69),V(s*10.21,5.14,f*35.3)])
   }
  }
  const heel=V(-2.83,16.91,z),truck=V(-6.89,24.1,z-1.56)
  rod(scale,heel,truck,.165)
  for(let j=0;j<3;j++){
   const P=heel.clone().lerp(truck,.47+j*.23)
   const A=P.clone().add(V(-3.62+j,.15-j*.32,0)),B=P.clone().add(V(3.62-j,1.42-j*.32,0))
   rod(iron,A,B,.104-j*.018)
   if(j===0)for(const Q of [A,B])rod(dark,Q,heel,.054)
  }
  for(const s of sides){
   hose(dark,.029,[truck,V(s*2-4,16.77,z-4),V(s*8.86,12,z-10)])
   hose(scale,.036,[truck,V(-5.34,16.18,z+8.27),V(s*8.45,12.12,z+15.38)])
  }
  const foot=V(1.66,11.58,18.12),top=V(3.98,18.73,17.58)
  rod(scale,foot,top,2.04)
  for(const [h,c] of [[.38,iron],[.64,cream],[.9,dark]])
   rod(c,foot.clone().lerp(top,h),foot.clone().lerp(top,h+.097),2.088)
  const axis=top.clone().sub(foot).normalize()
  ring(iron,...top,1.96,axis)
  rod(voids,top,top.clone().addScaledVector(axis,.022),1.82)
  // Collapsed cargo derrick and a pair of deck winches aft.
  const pivot=V(-6.54,12,-24),end=V(8.24,15.89,-35.73)
  for(const s of sides){
   const off=V(.41*s,0,.57*s)
   rod(scale,pivot.clone().add(off),end.clone().add(off),.17)
   for(let j=0;j<12;j++){
    const a=pivot.clone().lerp(end,j/12),b=pivot.clone().lerp(end,(j+1)/12)
    rod(iron,a.add(off),b.sub(off),.069,true)
   }
   const v=-36.89,x=s*5.76
   box(iron,x,12.11,v,3.21,1.03,2.4)
   rod(iron,V(x-1.49,13.34,v),V(x+1.49,13.34,v),.77)
   for(let k=-6;k<=6;k++){
    const u=x+k*.203,r=Math.abs(k)===6?1.245:.91
    rod(r>1?scale:dark,V(u-.096,13.34,v),V(u+.096,13.34,v),r)
   }
  }
  hose(rubber,.066,[pivot,V(-3.32,12.16,-29.43),end])
 }

 for(let i=0;i<15;i++){
  const z=42-6*i
  bay(i,z)
  frame(i,i===0?43.97:z+3)
  if(i%5===0)number(15-i,i===0?43.97:z+3)
  for(const s of sides){
   pipes(s,i,z)
   const type=(i+(s===1?0:3))%6
   if(type===1)hatch(s,z)
   if(type===2)pump(s,z)
   if(type===4)ladder(s,z)
  }
  // Broken crane trusses resting against the port wall. Keep a two-way lane.
  if([1,4,6,10,11].includes(i)){
   const side=i%3?1:-1,dx=side*(4.4+R()*.62)
   for(let j=0;j<4;j++){
    const A=V(side*6.62,8.7+R(),z+R()*2-2),B=V(dx,.16+R()*2.4,z+R()*2+1)
    bar(j%2?scale:iron,A,B,.18+R()*.22,.27)
    if(j%2===0)hose(rubber,.049,[A,V(dx,4,z+.2),V(dx*.93,2,z-1),V(side*5.4,.44,z+1.3)])
   }
   for(let j=0;j<9;j++){
    const x=side*(4.7+R()*1.85),y=.03+R()*.72
    box(j%3?scale:green,x,y,z+R()*3-1.5,.72+R(),.12,1.4+R()*2.1,side*(R()*.85),R()*.82,R()*.39)
   }
  }
  if(i%3===1){
   for(let j=0;j<6;j++){
    const x=R()*6-3,v=z+R()
    hose(j%3?rubber:scale,.016+.026*R(),[V(x-1.5,10.8,v),V(x,9.74+R()*.36,v+.1),V(x+.3,9.29+R()*.5,v+.5),V(x+2,10.7,v+1.25)])
   }
  }
  overhead(i,z)
  fouling(i,z)
  if(i===0){fracture(1);topsides()}
  if(i===14){frame(15,-43.97);fracture(-1)}
  if(i%5===4)flush()
 }
 update.push(t=>{
  clock.value=t
  // Successive pairs brighten towards -Z. No light list changes or buffer uploads.
  amber.color.setScalar(.92+.068*S(t*1.38)+.022*S(t*8.6))
 })
 return root
}
