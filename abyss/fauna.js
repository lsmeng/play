import * as T from './vendor/three.webgpu.js'

// Metres. X runs towards the face, Y towards the dorsal surface.
// All contours, attachment points and weights are sampled in the same rest space.
const {sin, cos, sqrt, abs, exp, floor, min, max, pow, PI} = Math, TAU = PI * 2
const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
const X = V(1), Y = V(0,1), Z = V(0,0,1)
const sat = x => min(1,max(0,x))
const lerp = (a,b,t) => a+(b-a)*t
function fade(a,b,x) { const t=sat((x-a)/(b-a)); return t*t*(3-2*t) }
function gauss(x) { return exp(-x*x) }
const palette = new Map()
function col(c) {
  if (typeof c !== 'number') return c
  if (!palette.has(c)) {
    const k=new T.Color(c)
    palette.set(c,[k.r,k.g,k.b])
  }
  return palette.get(c)
}
function mix(a,b,f) {
  a=col(a); b=col(b); f=sat(f)
  return [lerp(a[0],b[0],f),lerp(a[1],b[1],f),lerp(a[2],b[2],f)]
}
function tint(c,k) { c=col(c); return [c[0]*k,c[1]*k,c[2]*k] }
function random(seed) {
  return () => {seed=(Math.imul(seed,1664525)+1013904223)>>>0; return seed/4294967296}
}
// Smooth, periodic value noise for both pigment fields and microrelief.
const rand=random(7361), lattice=Float32Array.from({length:65536},rand)
function noise(x,y,mask=255) {
  const i=floor(x), j=floor(y)
  x-=i; y-=j
  const u=x*x*(3-2*x), v=y*y*(3-2*y)
  const a=i&mask,b=(i+1)&mask,c=(j&mask)<<8,d=((j+1)&mask)<<8
  return lerp(lerp(lattice[a+c],lattice[b+c],u),lerp(lattice[a+d],lattice[b+d],u),v)
}
function pigment(x,y) {
  return noise(x,y)*.55+noise(3*x+2,3*y)*.3+noise(9*x,9*y+13)*.15
}
const tiles = new Map()
function membrane(type,low) {
  if(type==='snail'||type==='ray') type='whale'
  const key=type+low
  if (tiles.has(key)) return tiles.get(key)
  const n=low?128:512, count=n*n
  const rgb=new Uint8Array(count*4), normal=new Uint8Array(count*4), height=new Float32Array(count)
  const squid=type==='squid', gel=type==='jelly', rough=type==='angler'
  for(let j=0,i=0;j<n;j++) for(let k=0;k<n;k++,i++) {
    const u=k/n,v=j/n
    const a=noise(u*8,v*8,7),b=noise(u*32,v*32,31),d=noise(u*128,v*128,127)
    const grain=noise(u*256,v*256),fleck=fade(.67,.88,d+.22*(b-.5))
    const ridge=fade(.14,.015,abs(noise(64*u,64*v+.65*a,63)-.48))
    const f=.44*a+.31*b+.17*d+.08*grain
    let value=.56+.42*f+.2*fade(.55,.74,f)-.045*ridge
    if (type==='whale')value=.41+.48*f+.29*fade(.43,.74,f)+.19*fleck-.13*ridge
    if (squid) value=.39+.68*f-.52*fleck+.15*fade(.3,.08,d)+.11*ridge
    if (gel) value=.8+.22*f-.08*ridge
    if (rough) value=.45+.64*f-.23*fleck
    const l=4*i
    rgb[l]=255*sat(value)
    rgb[l+1]=255*sat(value-(squid?.12*fleck:0))
    rgb[l+2]=255*sat(value+(squid?.08*fleck:.018))
    rgb[l+3]=255
    height[i]=.26*b+.13*d+.06*grain+(rough?.45:squid?.12:.065)*fleck-.058*ridge
  }
  for (let j=0,i=0;j<n;j++) for(let k=0;k<n;k++,i++) {
    const x=height[j*n+(k+n-1)%n]-height[j*n+(k+1)%n]
    const y=height[((j+n-1)%n)*n+k]-height[((j+1)%n)*n+k]
    const s=127/sqrt(1+x*x+y*y)
    normal[i*4]=128+s*x; normal[i*4+1]=128+s*y; normal[i*4+2]=128+s; normal[i*4+3]=255
  }
  function texture(data) {
    const m=new T.DataTexture(data,n,n)
    m.wrapS=m.wrapT=T.RepeatWrapping
    m.generateMipmaps=true
    m.minFilter=T.LinearMipmapLinearFilter; m.magFilter=T.LinearFilter
    m.anisotropy=low?1:4; m.needsUpdate=true
    return m
  }
  const result={map:texture(rgb)};if(type==='whale'||squid)result.roughnessMap=result.map
  if (!low) {
    result.normalMap=texture(normal)
    const scale=gel?.42:rough?2.25:type==='whale'?1.64:squid?1.68:1.05
    result.normalScale=new T.Vector2(scale,scale)
  }
  tiles.set(key,result)
  return result
}

// One indexed buffer per material, including disconnected pieces like suckers.
// Closed rings have distinct UVs across the seam, but share the shading normal.
function batch(r,name,options={},basic=false,order=0) {
  const params={vertexColors:true,side:T.DoubleSide,...options}
  const mat=basic?new T.MeshBasicMaterial(params):new T.MeshStandardMaterial({roughness:.48,...params})
  mat.name=r.kind+' / '+name
  mat.forceSinglePass=true
  const b={mat,order,p:[],uv:[],c:[],idx:[],bones:[],w:[],seams:[],poles:[]}
  r.parts.push(b)
  return b
}
function patch(b,n,m,sample,reverse=false,closed=true) {
  const base=b.p.length/3
  let lastCollapsed=false
  for (let i=0;i<=n;i++) {
    const start=base+i*(m+1)
    let collapsed=true
    for (let j=0;j<=m;j++) {
      const u=i/n,v=j/m
      const [p,color,w=0,s=u,t=v,alpha=1]=sample(u,v*TAU,v,i,j)
      const c=col(color)
      b.p.push(p.x,p.y,p.z); b.c.push(c[0],c[1],c[2])
      if(b.mat.transparent) b.c.push(alpha)
      b.uv.push(s,t)
      if(typeof w==='number') { b.bones.push(w,0,0,0); b.w.push(1,0,0,0) }
      else { b.bones.push(w[0],w[1],0,0); b.w.push(1-w[2],w[2],0,0) }
      if(collapsed && (abs(p.x-b.p[3*start])+abs(p.y-b.p[3*start+1])+abs(p.z-b.p[3*start+2])>1e-8)) collapsed=false
    }
    if(collapsed) b.poles.push(start,m)
    else if(closed) b.seams.push(start,start+m)
    if(i) for(let j=1;j<=m;j++) {
      const d=start+j, a=d-m-2, h=d-m-1, k=d-1
      if(!lastCollapsed) reverse?b.idx.push(a,k,h):b.idx.push(a,h,k)
      if(!collapsed) reverse?b.idx.push(h,k,d):b.idx.push(h,d,k)
    }
    lastCollapsed=collapsed
  }
}
function finish(r) {
  const skeleton=new T.Skeleton(r.bones)
  const identity=new T.Matrix4()
  for (const b of r.parts) {
    if(!b.idx.length) continue
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
    geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
    geo.setAttribute('color',new T.Float32BufferAttribute(b.c,b.mat.transparent?4:3))
    geo.setAttribute('skinIndex',new T.Uint16BufferAttribute(b.bones,4))
    geo.setAttribute('skinWeight',new T.Float32BufferAttribute(b.w,4))
    geo.setIndex(b.idx)
    geo.computeVertexNormals()
    const normals=geo.attributes.normal
    const a=V(),c=V()
    for(let i=0;i<b.seams.length;i+=2) {
      const p=b.seams[i],q=b.seams[i+1]
      a.fromBufferAttribute(normals,p).add(c.fromBufferAttribute(normals,q)).normalize()
      normals.setXYZ(p,a.x,a.y,a.z); normals.setXYZ(q,a.x,a.y,a.z)
    }
    for(let i=0;i<b.poles.length;i+=2) {
      const start=b.poles[i],end=start+b.poles[i+1]
      a.set(0,0,0)
      for(let j=start;j<=end;j++) a.add(c.fromBufferAttribute(normals,j))
      a.normalize()
      for(let j=start;j<=end;j++) normals.setXYZ(j,a.x,a.y,a.z)
    }
    geo.computeBoundingSphere()
    const mesh=new T.SkinnedMesh(geo,b.mat)
    mesh.name=b.mat.name; mesh.renderOrder=b.order
    mesh.bind(skeleton,identity)
    mesh.boundingSphere=geo.boundingSphere.clone()
    mesh.boundingSphere.radius+=r.pad
    r.group.add(mesh)
    // The animation closures only need the material, never the staging buffers.
    b.p=b.c=b.uv=b.idx=b.bones=b.w=b.seams=b.poles=null
  }
  const updates=r.updates
  r.parts.length=0
  r.group.userData.tick=function(t) {
    for(let i=0;i<updates.length;i++) updates[i](t)
  }
  r.group.userData.tick(0)
  return r.group
}
function joint(r) {
  const b=new T.Bone()
  b.matrixAutoUpdate=false
  r.group.add(b)
  return r.bones.push(b)-1
}
// Integrate rotations along the neutral axis. Successive sections agree on
// their common pivot, so even a long, sharply bent filament keeps its length.
function chain(r,n,path,animate,anchor=0) {
  const keys=[],euler=new T.Euler(),scale=V(),tmp=V()
  for(let i=0;i<=n;i++) {
    const id=joint(r)
    keys.push({id,m:r.bones[id].matrix,p:path(max(0,(i-.5)/n)),u:i/n})
  }
  function pose(x=0,y=0,z=0,sx=1,sy=1,sz=1) {
    const key=keys[current],m=key.m
    m.makeRotationFromEuler(euler.set(x,y,z))
    if(sx!==1||sy!==1||sz!==1) m.scale(scale.set(sx,sy,sz))
    tmp.copy(key.p)
    if(current) tmp.applyMatrix4(keys[current-1].m)
    else if(anchor) tmp.applyMatrix4(r.bones[anchor].matrix)
    const v=key.p,d=m.elements
    d[12]=tmp.x-d[0]*v.x-d[4]*v.y-d[8]*v.z
    d[13]=tmp.y-d[1]*v.x-d[5]*v.y-d[9]*v.z
    d[14]=tmp.z-d[2]*v.x-d[6]*v.y-d[10]*v.z
    r.bones[key.id].matrixWorldNeedsUpdate=true
  }
  let current=0
  r.updates.push(t=>{
    for(current=0;current<=n;current++) animate(t,keys[current].u,pose)
  })
  return u=>{
    const f=sat(u)*n,i=min(n-1,floor(f))
    return [keys[i].id,keys[i+1].id,f-i]
  }
}
// Non-uniform, shape-preserving cubic interpolation of measured sections.
function profile(rows) {
  const last=rows.length-1
  const slope=(i,j)=>(rows[i+1][j]-rows[i][j])/(rows[i+1][0]-rows[i][0])
  const tangents=rows.map((row,i)=>row.map((_,j)=>{
    const a=slope(max(i-1,0),j), b=slope(min(i,last-1),j)
    return a*b<=0?0:2*a*b/(a+b)
  }))
  return x=>{
    let i=0
    while(i<last-1 && x>rows[i+1][0]) i++
    const a=rows[i],b=rows[i+1],h=b[0]-a[0],t=sat((x-a[0])/h),out=[]
    for(let j=1;j<a.length;j++) out.push(lerp(a[j],b[j],t*t*(3-2*t))+h*t*(1-t)*((1-t)*tangents[i][j]-t*tangents[i+1][j]))
    return out
  }
}
// Swept elliptic sections in a parallel transported frame.
function tube(b,n,m,path,radius,shade,weight=()=>0,up=Y,repeat=1) {
  const frames=[],p=[]
  for(let i=0;i<=n;i++) p.push(path(i/n))
  let a=up
  for(let i=0;i<=n;i++) {
    const tangent=p[min(i+1,n)].clone().sub(p[max(0,i-1)]).normalize()
    if(abs(tangent.dot(a))>.997) a=abs(tangent.x)<.9?X:Z
    const z=V().crossVectors(tangent,a).normalize()
    a=V().crossVectors(z,tangent).normalize()
    const rad=radius(i/n)
    frames.push([a,z,typeof rad==='number'?[rad,rad]:rad,weight(i/n)])
  }
  patch(b,n,m,(u,v,f,i)=>{
    const [a,z,rad,w]=frames[i]
    const pt=p[i].clone().addScaledVector(a,rad[0]*cos(v)).addScaledVector(z,rad[1]*sin(v))
    return [pt,typeof shade==='function'?shade(u,v,pt):shade,w,u*repeat,f]
  })
}
// A radial patch with arbitrary relief along its local normal.
function relief(b,p,normal,axis,width,height,rings,sides,depth,paint,skin=0) {
  const n=normal.clone().normalize(),y=V().crossVectors(n,axis).normalize(),x=V().crossVectors(y,n)
  patch(b,rings,sides,(u,v)=>{
    const pt=p.clone().addScaledVector(n,depth(u,v)).addScaledVector(x,width*u*cos(v)).addScaledVector(y,height*u*sin(v))
    return [pt,typeof paint==='function'?paint(u,v):paint,skin,.5+.5*u*cos(v),.5+.5*u*sin(v)]
  },true)
}
function eye(r,p,normal,w,h,iris,skin=0,pupil=.53) {
  const n=normal.clone().normalize(),horizontal=abs(n.x)>.9?Z:X
  const size=r.low?18:40
  relief(r.skin,p,n,horizontal,w*1.54,h*1.54,r.low?5:10,size,
    (u,a)=>w*(.19+.14*gauss((u-.7)*8)-.56*u**6+.04*u*cos(a*2)),
    (u,a)=>mix(0x0e1017,iris,.04+.21*gauss((u-.74)*10)*(.6+.4*sin(a))),skin)
  relief(r.eye,p,n,horizontal,w,h,r.low?10:22,size,
    u=>w*(.14+.5*sqrt(max(0,1-u*u))),
    (u,a)=>{
      const lines=.62+.21*sin(17*a+4*u)+.16*sin(11*a)
      const ring=fade(pupil-.03,pupil+.025,u)*fade(.97,.81,u)
      const c=mix(0x030713,iris,ring*lines)
      const glint=gauss((u*cos(a)+.26)*10)*gauss((u*sin(a)-.33)*16)
      const crescent=gauss((u-.64)*14)*fade(.18,.92,sin(a))
      return mix(c,0xc3ebf3,.12*gauss((u-.82)*13)+.8*glint+.21*crescent)
    },skin)
}

function whale(r) {
  const {skin,low}=r
  r.pad=2.4
  // x, dorsal contour, ventral contour, half breadth
  const section=profile([
    [-7.62,.026,.009,.013],[-7.28,.12,-.12,.31],[-6.64,.27,-.27,.41],
    [-6.18,.36,-.33,.3],[-5.37,.5,-.46,.32],[-4.4,.68,-.57,.46],
    [-3.45,.91,-.71,.62],[-2.72,1.12,-.88,.76],[-2.18,1.14,-.98,.88],
    [-1.2,1.23,-1.14,1.04],[.42,1.39,-1.33,1.23],[1.97,1.42,-1.43,1.33],
    [3.05,1.34,-1.4,1.37],[3.84,1.24,-1.33,1.32],[4.28,1.2,-1.27,1.26],
    [4.77,1.05,-1.18,1.21],[5.39,.8,-1.04,1.17],[6.23,.64,-.81,1.06],
    [7.15,.49,-.58,.82],[7.62,.35,-.43,.59],[7.9,.22,-.24,.34],[7.99,.068,-.11,.14],[8,.001,-.002,.001]
  ])
  const jaw=profile([[-8,1.8],[3.23,1.8],[3.78,1.64],[4.32,1.38],[5.08,1.27],[5.89,1.36],[7.03,1.47],[7.72,1.55],[8,1.62]])
  const spine=chain(r,low?10:19,u=>V(1.4-9.4*u), (t,u,pose)=>{
    const beat=1.38*t+.19*sin(t*.46)
    pose(.036*u*sin(beat-3*u),.092*u*sin(.79*t-2.8*u),
      -.035*sin(beat+.32)+.52*pow(u,1.54)*sin(beat-3.68*u)+.15*fade(.75,1,u)*sin(beat-5))
  })
  const bodyWeight=x=>spine((1.4-x)/9.4)
  const count=low?9:15
  function surface(x,a,side,extra=0) {
    const [hi,lo,width]=section(x), [line]=jaw(x)
    const head=fade(3.22,4.3,x), vent=fade(-1.65,1.66,x)*fade(8,7.65,x)
    const f=sat((a-line)/(PI-line))
    const crease=pow(.5+.5*cos(TAU*count*f),3)
    let d=extra-.023*vent*crease*fade(0,.06,f)-.038*head*gauss((a-line)*34)
    d+=.023*head*gauss((a-line-.109)*22)
    const ridge=gauss(a*6)*.082*fade(4.38,5.24,x)*fade(7.99,7.63,x)
    const bulb=.074*fade(3.2,4,x)*fade(8,7.7,x)*gauss((a-1.98)*2.3)
    return V(x,(hi+lo)*.5+((hi-lo)*.5+d)*cos(a)+ridge,(width+d+bulb)*sin(a)*side)
  }
  const topSteps=low?14:24, bottomSteps=4*count, steps=topSteps+bottomSteps
  patch(skin,low?78:135,steps*2,(u,v,f,i,j)=>{
    const x=.19-7.81*cos(PI*u),side=j<=steps?1:-1,k=min(j,2*steps-j)
    const [line]=jaw(x)
    const a=k<topSteps?line*k/topSteps:lerp(line,PI,(k-topSteps)/bottomSteps)
    const p=surface(x,a,side)
    const tone=pigment(x*1.7,(cos(a)+.46*side)*3.5)
    const pat=pigment(x*.81-3.1,side*a*2.2)
    const pleat=fade(-1.65,1.66,x)*fade(8,7.65,x)*fade(0,4,k-topSteps)
    const belly=fade(1.94,2.36,a+.87*(pat-.5)+.35*(tone-.5)+.16*sin(1.84*x))*fade(-5.15,-.62,x)
    const pale=fade(.61,.76,tone+.09*pat)
    let c=mix(0x192635,0x596770,.73*tone+.3*pat-.23*cos(a))
    c=mix(c,0x939995,.69*pale)
    let chalk=fade(.48,.79,pigment(x*7.8,a*13+side*3))
    c=mix(c,0xd7cead,.48*chalk*chalk)
    c=mix(c,0xdfded2,belly*(.64+.32*tone))
    c=mix(c,0x171f2b,pleat*pow(.5+.5*cos((k-topSteps)*PI/2),2)*.81)
    if(k===topSteps) c=mix(c,0x090e15,fade(3.12,3.65,x))
    return [p,c,bodyWeight(x),x*.56,f*5]
  })
  const rng=random(3265)
  function knob(x,a,side,size) {
    const p=surface(x,a,side,-.008)
    const normal=V(.07+.45*fade(7.12,8,x),cos(a),side*sin(a))
    const light=rng()>.67
    relief(skin,p,normal,X,size*1.31,size,low?3:6,low?6:10,
      (u,v)=>size*(.88*pow(1-u*u,2)-.26*u**5+.07*sin(v*3)*u),
      (u,v)=>mix(light?0xc2b397:0x869394,0x303e47,.35+.57*u+.12*sin(4*v)),bodyWeight(x))
  }
  for(let i=0;i<9;i++) knob(5.02+.326*i,0,1,.071+rng()*.047)
  for(const side of [-1,1]) {
    for(let i=0;i<(low?9:14);i++) {
      const x=lerp(4.72,7.86,i/(low?8:13))
      knob(x,jaw(x)[0]-.32-rng()*.17,side,.066+rng()*.063)
      if(!low||i%2===0) knob(x-.06,jaw(x)[0]+.23+rng()*.09,side,.056+rng()*.05)
    }
    for(let i=0;i<5;i++) knob(5.5+.51*i,.42+rng()*.22,side,.051+rng()*.038)
    if(!low)for(let j=0;j<17;j++){
      const cx=rng()*10-4.8,ca=.63+rng()*.97,extent=.16+rng()*.59,bias=rng()*.49-.21
      for(let h=0;h<(j%4===1?3:1);h++){
       const x=u=>cx+(u-.5)*extent
       tube(skin,13,4,u=>surface(x(u),ca+u*bias+.042*sin(3*u)+h*.056,side,.003),
        u=>.003+.012*sin(PI*u),u=>mix(0x566069,0xb2b3a8,.62*sin(PI*u)),u=>bodyWeight(x(u)))
      }
    }
    const lip=(u,delta,d)=>{
      const x=3.32+4.674*sin(.5*PI*u)
      return surface(x,jaw(x)[0]+delta,side,d)
    }
    tube(skin,low?36:66,low?5:8,u=>lip(u,0,.038),
      u=>.034*pow(sin(PI*u),.32)+.002,0x080e14,()=>spine(0),Y,3)
    tube(skin,low?36:66,low?5:8,u=>lip(u,.057,.008),
      u=>.047*pow(sin(PI*u),.42)+.002,(u,v)=>mix(0x434f59,0x9a9d95,.37+.26*cos(v)+.32*sin(22*u)),()=>spine(0),Y,3)
    const socket=surface(3.64,1.85,side,.002)
    eye(r,socket,V(.18,-.08,side),.116,.084,0xbb8646,spine(0))
    // Paired nares in the raised splash guard.
    const blow=surface(4.08,.114,side,.005)
    relief(skin,blow,V(.134,1,.09*side),V(1,0,-.24*side),.372,.134,low?6:13,low?14:26,
      (u,a)=>.018+.096*gauss((u-.65)*4)-.08*u**8+.02*sin(a)*u,
      u=>mix(0x050a0f,0x53616b,fade(.39,.64,u)),spine(0))
    // Scalloped pectorals with a thick cambered leading edge and thin trailing edge.
    const fin=profile([[0,2.19,.43,.235,-.35],[.13,2.06,.64,.225,-.48],[.36,1.42,.59,.155,-.85],
      [.63,.43,.445,.106,-1.18],[.86,-.39,.281,.064,-1.27],[.98,-.96,.096,.025,-1.21],[1,-1.04,.004,.003,-1.188]])
    const pivot=u=>V(fin(u)[0],fin(u)[3],side*(.96+3.88*u))
    const paddle=chain(r,low?4:8,pivot,(t,u,pose)=>{
      pose(side*(.19*sin(t*.79-1.35*u+side*.21)+.074*u*sin(t*1.56-u)),side*.07*sin(.56*t-u),.05*sin(t*1.38)+.14*u*sin(t*.77-u))
    })
    patch(skin,low?42:82,low?18:32,(u,v,f)=>{
      const [x,w,h,y]=fin(u), lead=cos(v),camber=sin(v)
      const bump=pow(.5+.5*cos(12.6*PI*u+10*u*u),2)*fade(.4,1,lead)*fade(0,.12,u)*fade(1,.83,u)
      const p=V(x+w*lead+.116*bump,y+h*camber*(1+.51*lead)+.063*w*lead,side*(.96+3.88*u))
      const spots=pigment(u*7.3+side,lead*3.6)
      const white=fade(.18,.39,u+.19*lead+.46*(spots-.47)+.16*fade(.12,-.4,camber))
      let c=mix(0x31414c,0xe7e6d9,white)
      c=mix(c,0x324551,fade(.73,.85,spots)*.95)
      return [p,tint(c,.75+.38*spots),paddle(u),u*3,f]
    },side<0)
    // Fluke lobes share the moving peduncle. The trailing edge has a V notch.
    const fluke=profile([[0,-6.18,-7.31,.16],[.13,-6.25,-7.92,.196],[.25,-6.32,-7.88,.188],
      [.56,-6.65,-7.73,.142],[.82,-7.05,-7.84,.089],[.956,-7.52,-7.96,.046],[1,-7.97,-7.98,.002]])
    patch(skin,low?32:58,low?14:30,(u,v,f)=>{
      const [front,back,h]=fluke(u), a=cos(v),s=sin(v)
      const serration=.041*sin(86*u+side)*fade(-.52,-1,a)*sin(u*PI)
      const x=lerp(back,front,.5+.5*a)+serration
      const p=V(x,.145*u*u-.065*sin(u*PI)+h*s*(1+.36*a),side*(u*2.55-.025))
      const patchy=pigment(3*x,2.13*p.z)
      const c=mix(0x283945,0xdfddd1,fade(.05,-.41,s)*fade(.27,.44,patchy+.11*a-.11*u))
      return [p,tint(c,.65+.64*patchy),bodyWeight(x),u*2,f*2]
    },side<0)
  }
  const dorsal=profile([[0,-2.69,.89,.248,.935],[.27,-2.76,.54,.175,1.18],[.67,-2.91,.235,.088,1.46],
    [.92,-3.24,.135,.047,1.622],[1,-3.47,.003,.003,1.675]])
  patch(skin,low?16:32,low?12:24,(u,v)=>{
    const [cx,w,h,y]=dorsal(u),x=cx+w*cos(v)
    return [V(x,y,h*sin(v)),mix(0x21313d,0x72818a,.41*pigment(x*4,u*3)),bodyWeight(x)]
  },true)
  if(!low) {
    // Small colonies of fluted acorn barnacles, concentrated on the chin.
    for(let j=0;j<9;j++) {
      const side=j%2?1:-1, x0=4.77+2.62*rng(), a0=1.98+.51*rng()
      for(let i=0;i<6;i++) {
        const x=x0+.174*sqrt(i)*cos(2.4*i)*.47
        const a=a0+.079*sqrt(i)*sin(2.4*i)
        const size=.022+.032*rng()
        const p=surface(x,a,side,-.004)
        const normal=V(.19,cos(a),side*sin(a))
        relief(skin,p,normal,X,size,size*.88,5,10,
          (u,v)=>size*(.58+.19*gauss((u-.52)*8)-1.07*u**3+.109*u*cos(5*v)),
          (u,v)=>mix(0x382a25,0xe3d3ab,fade(.19,.46,u)*(.68+.19*cos(5*v))*(1-.6*u**4)),bodyWeight(x))
      }
    }
    // Healed parallel rake marks across one shoulder and the opposite haunch.
    for(let j=0;j<7;j++) {
      const side=j<4?1:-1
      tube(skin,19,4,u=>{
        const x=(side>0?1.8:-2.46)+j*.098-.84*u
        return surface(x,(side>0?.93:1.24)+.53*u+.04*sin(4*u+j*.23),side,.002)
      },u=>.009*sqrt(sin(PI*u)),0x919e9f,u=>bodyWeight((side>0?1.8:-2.46)+j*.098-.84*u))
    }
  }
}

function squid(r) {
  const {low,skin}=r
  r.pad=1.85
  const cups=batch(r,'Sucker rims',{roughness:.34,...membrane('squid',low)})
  const sepia=(x,y,lower)=>{
    const p=pigment(x*4.36,y*3.07)
    const base=mix(0x661f2a,0xcb5540,.19+.91*p)
    return mix(base,0xf8bb91,.52*lower+.42*fade(.62,.8,p))
  }
  const mantle=profile([[-6,.005,.005,.08],[-5.92,.102,.085,.084],[-5.42,.323,.27,.08],[-4.34,.508,.44,.069],
    [-3.02,.628,.567,.018],[-2.36,.619,.55,.005],[-1.99,.57,.514,0],[-1.805,.605,.554,0],
    [-1.74,.587,.544,0],[-1.712,.485,.436,0]])
  const pump=chain(r,low?5:10,u=>V(-1.71-u*4.29),(t,u,pose)=>{
    const contraction=.043*sin(2.27*t-2*u)*sin(PI*u)
    pose(.016*u*sin(t),.117*u*sin(.92*t-2*u),.085*u*cos(1.17*t-u),1,1+contraction,1+contraction)
  })
  const mantleW=x=>pump((-x-1.71)/4.29)
  patch(skin,low?36:74,low?32:64,(u,a,v)=>{
    const x=-6+4.288*(.5-.5*cos(PI*u)), [h,w,cy]=mantle(x)
    const fineness=1+.016*cos(12*a)*fade(-6,-4,x)+.008*sin(25*a+3*x)
    const dorsal=cos(a),collar=fade(-2.02,-1.71,x)
    const p=V(x+collar*(.236*gauss((dorsal-1)*6)-.088*gauss((dorsal+.82)*6)),cy+h*dorsal*fineness,w*sin(a)*fineness)
    let c=sepia(x,dorsal+sin(a),fade(.32,-1,dorsal))
    const pale=pigment(x*2.8,sin(a)*5+cos(a)*4)
    const flecks=fade(.65,.78,pale+.11*sin(a*19+3*x))
    c=mix(c,0xf7b697,.59*flecks)
    c=mix(c,0xffc7a0,.53*gauss((x+1.765)*27))
    return [p,tint(c,.94+.09*cos(12*a)-.6*fade(-1.745,-1.71,x)),mantleW(x),x*1.3,v*4]
  })
  const head=profile([[-2.12,.3,.26,0],[-1.82,.447,.41,-.03],[-1.66,.413,.412,-.032],[-1.41,.494,.53,-.049],
    [-1.18,.51,.58,-.071],[-.934,.444,.493,-.08],[-.72,.45,.434,-.089],[-.52,.352,.345,-.094],[-.414,.025,.025,-.089]])
  patch(skin,low?24:43,low?28:56,(u,a,v)=>{
    const x=-2.12+1.706*u,[h,w,y]=head(x),d=1+.044*cos(8*a+PI)*fade(-1.2,-.64,x)
    const c=tint(sepia(x,cos(a)+sin(a)*.7,fade(.38,-1,cos(a))),(.68+.32*fade(-1.84,-1.36,x))*d)
    return [V(x,y+h*cos(a)*d,w*sin(a)*d),c,0,x*1.3,v*3]
  })
  for(const side of [-1,1]) {
    eye(r,V(-1.205,-.07,side*.498),V(.18,.035,side),.292,.273,0xd9b972,0,.73)
    const outline=profile([[0,-5.78,-3.98,.128],[.2,-5.81,-4,.114],[.57,-5.5,-4.06,.08],[.88,-5.23,-4.35,.049],
      [.975,-5.01,-4.65,.026],[1,-4.834,-4.823,.003]])
    const fin=chain(r,low?4:8,u=>V(-4.94,.118,side*(.03+u*1.19)),(t,u,pose)=>{
      pose(side*.59*u*sin(2.23*t-3.35*u),.106*sin(.92*t-1.7),.064*cos(1.17*t-.8))
    },pump(.77)[0])
    patch(skin,low?25:48,low?14:28,(u,a,v)=>{
      const [back,front,thick]=outline(u),x=lerp(back,front,.5+.5*cos(a))
      const p=V(x,.1+.07*u+.076*u*sin(4.13*x)+thick*sin(a),side*(.03+u*1.19))
      const c=mix(sepia(x,u*1.4,fade(.7,-.8,sin(a))),0xf1aa85,.58*pow(abs(cos(a)),6))
      return [p,tint(c,.94+.062*sin(41*x+8*u)),fin(u),u*1.6,v*2]
    },side<0)
    // Nuchal folds and ocular hood.
    tube(skin,low?15:32,low?6:10,u=>V(-1.216-.352*cos(u*PI),-.055+.286*sin(u*PI),side*(.486+.012*sin(PI*u))),
      u=>.008+.062*sin(PI*u),(u,v)=>mix(0x762737,0xed9677,.42+.31*cos(v)))
  }
  const funnel=u=>V(-1.97+.828*u,-.352-.284*sin(1.85*u),0)
  tube(skin,low?14:32,low?14:32,funnel,u=>[.215-.121*u+.015*gauss(28*(u-.95)),.248-.14*u],
    (u,a)=>mix(0x904335,0xffcf9d,.43+.22*sin(3*a)+.29*u))
  relief(skin,funnel(1),X,Z,.11,.098,6,low?12:26,u=>.018*u**4,u=>mix(0x2b0d1b,0xffc4a1,fade(.73,.97,u)))
  for(const sign of [-1,1]) {
    tube(skin,16,low?8:12,u=>V(-.56+.444*u,-.09+sign*(.097-.13*u**3),0),
      u=>[.115*(1-u)+.002,.15*(1-u*u)+.002],(u,a)=>mix(0x25101b,0xa97140,.48*pow(cos(a),4)+.27*u))
  }
  for(let j=0;j<10;j++) {
    const club=j>=8, side=j===8?1:-1
    const base=club?side*PI*.75:(j+.5)*PI/4
    const reach=club?(j===8?6.84:6.58):3.64+.8*(.5+.5*sin(j*3.97))
    const phase=j*2.399
    const length=club?6.84:reach
    function center(u) {
      const drift=sin(phase+5*u)
      const a=base+u*(.31*drift+.18*sin(phase+2*u))
      const dist=club?.331+.81*fade(0,.59,u)+.26*sin(7*u)*u:
        .366+.53*fade(0,.57,u)+u*(.28+.31*sin(2*phase+6*u))+.23*fade(.68,1,u)
      const hook=club?0:fade(.79,1,u)
      return V(-.835+reach*u-hook*.262,
        -.077+dist*cos(a)-.26*u+u*u*(.32*drift-.43*hook),
        dist*sin(a)+.22*u*u*sin(phase+8*u))
    }
    const arm=chain(r,low?7:club?18:13,center,(t,u,pose)=>{
      const beat=1.21*t-5.48*u+phase+.21*sin(.68*t+phase)
      const s=pow(u,1.42)*(club?.342:.63)
      pose(.48*u*sin(beat*.69),s*sin(beat)+.078*u*sin(2.4*t-u),s*.87*cos(beat*1.18)+.139*u*cos(t*1.19-3*u))
    })
    function frame(u) {
      const a=base+.68*u*sin(phase+4*u)+.36*u
      const x=center(min(1,u+.001)).sub(center(max(0,u-.001))).normalize()
      const z=V().crossVectors(x,V(0,cos(a),sin(a))).normalize(),y=V().crossVectors(z,x)
      const stalk=.071-.028*u+.012*sin(PI*u)
      const pad=fade(.695,.823,u)*fade(1,.936,u)
      const rad=club?stalk*fade(1,.955,u)+.002:.181*pow(1-u,.72)+.002
      return {center:center(u),x,y,z,h:rad+.046*pad,w:rad*.91+.103*pad}
    }
    const rings=low?(club?48:32):(club?94:55)
    const frames=Array.from({length:rings+1},(_,i)=>frame(i/rings))
    patch(skin,rings,low?9:16,(u,a,v,i)=>{
      const {center:p,y,z,h,w}=frames[i]
      const pt=p.clone().addScaledVector(y,h*cos(a)).addScaledVector(z,w*sin(a)*(1-.14*cos(a)))
      let c=sepia(u*length,j+sin(a),fade(.5,-1,cos(a)))
      c=mix(c,0xf4c3a4,.77*fade(-.39,-.82,cos(a)))
      c=tint(c,.92+.08*cos(6*a)+.053*sin(146*u))
      return [pt,c,arm(u),length*u*1.7,v]
    })
    if (club || !low) {
      // Narrow, rippled protective membranes along the oral surface.
      for(const sign of [-1,1]) patch(skin,low?22:48,3,(s,a,v)=>{
        const u=club?.677+.319*s:.04+.943*s
        const {center:p,y,z,h,w}=frame(u)
        p.addScaledVector(z,sign*w*(.762+v*(.41+.12*sin(s*39))*sin(PI*s)))
        p.addScaledVector(y,h*(-.45-.46*v+.12*v*sin(68*s)))
        return [p,mix(0x9e4337,0xf6b28b,.72*v),arm(u),s,v*.14]
      },sign===1,false)
    }
    const rows=club&&!low?4:2, count=low?(club?8:10):(club?15:22)
    for(let row=0;row<rows;row++) for(let i=0;i<count;i++) {
      const k=(i+.45*(row%2))/count
      const u=club?.74+.222*k:.09+.822*(1-(1-k)**1.26)
      const {center:p,x,y,z,h,w}=frame(u)
      const offset=(row-(rows-1)*.5)*(rows===2?.83:.44)
      const size=club?min(.034,w*.248)*(abs(offset)>.49?.69:1):w*.38
      const n=y.clone().multiplyScalar(-1).addScaledVector(z,offset*.77).normalize()
      p.addScaledVector(y,-h*sqrt(1-offset*offset)+size*.157).addScaledVector(z,w*offset)
      relief(cups,p,n,x,size*1.07,size,low?3:5,low?5:7,
        f=>size*(.19+.69*gauss((f-.65)*3.96)-.38*f**6),
        f=>mix(0x521d24,0xffd8ae,fade(.28,.59,f)*fade(1.26,.77,f)),arm(u))
    }
  }
}

function jelly(r) {
  const {low}=r
  r.pad=.81
  // Inner tissues first, then the luminous canals under a wet outer skin.
  // The underwater compositor reconstructs fog distance from the depth buffer.
  const soft={transparent:true,depthWrite:true}
  const tissue=batch(r,'Oral lace',{...soft,...membrane('jelly',low),roughness:.38,emissive:0x301d38},false,1)
  const guts=batch(r,'Gastric rosette',soft,true,2)
  const silk=low?guts:batch(r,'Fishing filaments',soft,true,3)
  const veins=low?guts:batch(r,'Radial canals',soft,true,4)
  const glass=batch(r,'Mesoglea',{...soft,...membrane('jelly',low),roughness:.23,emissive:0x174953},false,5)
  const sparks=low?guts:batch(r,'Marginal lights',soft,true,6)
  silk.mat.opacity=.54
  const base=.788, rng=random(9128)
  const bell=chain(r,low?5:10,u=>V(0,base+.798*cos(PI*u*.5)),(t,u,pose)=>{
    const systole=pow(.5+.5*sin(2.16*t-.96*u+.23*sin(2.16*t)),2.4)
    const diameter=1-(.031+.226*u**2)*systole
    pose(0,.023*sin(t-u),0,diameter,1+.18*systole,diameter)
  })
  const fringe=bell(1)[1]
  const crown=bell(.5)[0]
  const rim=profile([[0,0,.8],[.14,.265,.772],[.33,.562,.661],[.53,.782,.473],[.7,.885,.287],
    [.81,.9,.163],[.91,.861,.075],[1,.841,0]])
  const radial=(radius,y,a)=>V(radius*cos(a),y,radius*sin(a))
  function dome(u,a,lift=0) {
    const [radius,h]=rim(u)
    const lobe=cos(a*16+.38*sin(3*a)*u)
    const fan=fade(.58,1,u),ruffle=sin((low?16:48)*a+u*3)
    const d=radius+(.009*u+.028*fan)*lobe+.014*fan*ruffle+.011*u*sin(7*a+2*u)
    const y=base+h+.024*fan*lobe+.023*fan*ruffle+.007*u*sin(4*a)
    return radial(.97*d+lift*sin(u*PI*.57),y+lift*cos(u*PI*.57),a)
  }
  patch(glass,low?18:48,low?64:160,(u,a,v)=>{
    const rib=pow(.5+.5*cos(16*a+.38*sin(3*a)*u),4)
    const iridescence=.5+.5*sin(9*u+3*cos(4*a)+.48*sin(20*a))
    const fine=pigment(u*9,cos(a)*11+sin(a)*6)
    const c=mix(mix(0x48708b,0x74b3a8,iridescence),0xbebfdb,.35*rib+.29*fade(.69,1,u)+.34*fine)
    return [dome(u,a),c,bell(u),u*2,v*6,.48+.22*fine+.116*u**3+.07*rib*u+.245*fade(.94,1,u)]
  })
  // Inward return of the scalloped margin and its vaulted subumbrella.
  patch(glass,low?6:17,low?64:160,(u,a,v)=>{
    const edge=dome(1,a),q=1-u
    const p=V(edge.x*q,lerp(base+.438,edge.y,q**2.05),edge.z*q)
    return [p,mix(0x684fa4,0xa8f0ff,.53+.16*cos(16*a)),bell(1-.63*u),u,v*5,.12+.14*q]
  },true)
  for(let j=0;j<16;j++) {
    const a=TAU*j/16, major=j%2===0
    const track=u=>a+.036*u*sin(6*u+.5*PI*j)
    tube(veins,low?13:28,low?4:6,u=>dome(u,track(u),-.013),
      u=>(major?.011:.007)*(.36+sin(2.65*u)),
      (u,v)=>tint(mix(0xff97c5,0x69fff4,fade(.06,.87,u)),(.77+.27*cos(v)+.8*gauss(17*(u-.88)))*(major?1.65:1)),bell)
    if(!low) for(const sign of [-1,1]) {
      const lat=u=>.48+.492*u
      tube(veins,15,4,u=>dome(lat(u),track(lat(u))+sign*.154*sin(u*1.92),-.006),
        u=>.0045*(1-.67*u),u=>tint(mix(0xc5abff,0x92ffff,u),1.2),u=>bell(lat(u)))
    }
    const at=dome(1,a)
    relief(sparks,at,V(cos(a),-.64,sin(a)),Y,.024,.017,3,low?5:9,
      u=>.012*(1-u*u),u=>tint(0xc4fff3,3.4-2*u),bell(1))
  }
  // Luminous edge with a second, finely pleated hanging veil.
  const scallops=low?104:288
  patch(veins,scallops,low?4:7,(u,a)=>{
    const az=u*TAU,p=dome(1,az)
    p.add(radial(.018*cos(a),.018*sin(a),az))
    return [p,tint(mix(0x48faff,0xf5b7ff,.5+.5*sin(az*8)),1.22+.68*cos(16*az)+.4*cos(a)),bell(1)]
  })
  patch(tissue,scallops,low?4:7,(u,a,v)=>{
    const az=u*TAU,p=dome(1,az)
    const fold=.061*sin(48*az+v*2)+.034*cos(16*az)
    p.add(radial(v*fold,-v*(.104+.055*cos(16*az)+.021*cos(48*az)),az))
    return [p,mix(0x81dce6,0xdc83de,v),bell(1),u*12,v,.51-.32*v+.12*sin(48*az)]
  },false,false)
  if(!low) for(let j=0;j<246;j++) {
    const u=.086+.89*sqrt(rng()),a=TAU*rng(),p=dome(u,a,.003)
    const n=radial(sin(u*1.76),cos(u*1.76),a),s=.002+rng()**3*.009
    relief(sparks,p,n,V(-sin(a),0,cos(a)),s,s,1,5,()=>0,tint(0xaefff4,.6+1.93*rng()),bell(u))
  }
  const core=u=>V(0,1.379-.772*u)
  tube(tissue,low?16:30,low?14:28,core,u=>.032+.18*pow(sin(u*PI),.71)+.023*sin(14*u),
    (u,a)=>mix(0x933b86,0xffbf8f,.61+.26*cos(8*a+5*u)),u=>bell(.28+.72*u),X)
  for(let j=0;j<8;j++) {
    const a=j*PI/4
    tube(guts,low?16:44,low?4:9,u=>{
      const angle=a+.27*sin(u*TAU)
      return radial(.29-.201*cos(u*TAU),1.15+.086*cos(u*TAU)+.041*sin(4*PI*u),angle)
    },u=>.034+.019*sin(u*PI)+.006*sin(38*PI*u),
    (u,v)=>tint(mix(0xe45e9e,0xffcc79,.53+.34*cos(v)+.13*sin(58*u)),1.47+.42*cos(13*u)),()=>bell(.54))
  }
  // Oral arms are twisted sheets with a central cord and two fluted hems.
  for(let j=0;j<4;j++) {
    const a=j*PI*.5+.33, length=1.77+.28*sin(4.6*j)
    const center=u=>{
      const p=radial(.093+.22*sin(2.27*u),1.056-length*u,a+.59*sin(4*u)+u)
      p.x-=.39*u*u
      return p
    }
    const weight=chain(r,low?6:12,center,(t,u,pose)=>{
      const q=1.56*t-5*u+.78*j
      pose(.32*u*cos(q),.68*u*sin(q*.8),u*(.34*sin(q)+.093*cos(t*.89-u)))
    },crown)
    tube(guts,low?26:53,low?5:8,center,u=>.047*(1-u)+.003,
      (u,v)=>tint(mix(0xff987e,0xcc7bdb,u),1.32+.41*sin(v)),weight,X)
    for(const side of [-1,1]) {
      function lace(u,v) {
        const az=a+9.33*u+.55*sin(11*u)
        const pleat=49*u+side*1.34
        const w=(.092+.115*sin(PI*u)+.033*sin(29*u))*pow(1-u,.38)
        return center(u).add(radial(side*v*w*(1+.29*sin(pleat)),.037*v*sin(pleat),az))
          .add(radial(.091*v*v*sin(pleat*1.71)*sin(u*PI),.023*v*cos(pleat*2),az+PI*.5))
      }
      patch(tissue,low?26:72,low?3:7,(u,v,f)=>{
        const c=mix(mix(0xe87798,0x9564de,u),0xffdea0,f**2)
        return [lace(u,f),c,weight(u),u*3,f,.61+.14*cos(v)+.14*sin(38*u)]
      },side>0,false)
      tube(silk,low?25:74,low?3:5,u=>lace(u,1),u=>.009*(1-.74*u),
        u=>tint(mix(0xffbe8e,0xfd86df,u),1.24+.47*cos(38*u)),weight,X)
    }
  }
  // Different lengths and phases break up the curtain during recovery.
  const total=low?12:32
  for(let j=0;j<total;j++) {
    const a=TAU*(j+.5)/total, long=j%4===0,phase=rng()*TAU
    const len=long?2.3+.19*rng():.87+1.26*rng(), start=dome(1,a)
    const center=u=>{
      const p=start.clone().add(radial(.104*sin(4*u)+.063*u*sin(13*u+phase),-len*u,a))
      p.x+=-.46*u**1.6+.057*sin(15*u+phase)*u
      p.z+=.119*u*sin(8*u+phase)
      return p
    }
    const weight=chain(r,low?4:10,center,(t,u,pose)=>{
      const q=1.64*t-5.82*u
      const pulse=.29*cos(2.16*t-4*u-.61)*(1-u)
      pose(-pulse*sin(a)+u*.37*sin(q+phase),0,pulse*cos(a)+u*.35*cos(q+phase*.51)-.17*u)
    },fringe)
    tube(silk,low?20:55,low?3:5,center,
      u=>(long?.012:.007)*(.89-.58*u+.22*sin(u*34+phase)+.91*gauss((u-.962)*59)),
      (u,v)=>tint(mix(0x6afcfa,long?0xff9db5:0xbc89ff,fade(.12,.82,u)),
        .66+.22*sin(v)+.31*cos(24*u+phase)+1.3*gauss((u-.96)*48)),weight,X)
  }
  r.updates.push(t=>{
    if(!low) veins.mat.color.setScalar(.32+.11*sin(t*2.16-.24))
    guts.mat.color.setScalar(.55+.14*sin(t*2.16+.65))
    if(!low) sparks.mat.color.setScalar(.72+.27*sin(t*2.16-1.2))
  })
}

function ray(r) {
  const {skin,low}=r
  r.pad=1.5
  // Each section goes all the way from trailing edge to leading edge.
  // Across the midline it becomes the torso, with no seam at the shoulders.
  const plan=profile([[0,-1.003,.928,.291],[.157,-.857,.925,.272],[.322,-.696,.941,.224],
    [.446,-.684,.844,.184],[.674,-.725,.693,.126],[1.07,-.811,.472,.087],
    [1.58,-.968,.189,.066],[2.08,-1.106,-.196,.044],[2.365,-1.176,-.59,.031],
    [2.468,-1.24,-.944,.016],[2.5,-1.262,-1.259,.001]])
  const wings=[]
  for(const side of [-1,1]) wings.push(chain(r,low?8:16,u=>V(0,0,side*2.5*u),(t,u,pose)=>{
    const s=fade(.086,.92,u), q=1.835*t-3.22*u+.18*sin(.57*t)
    pose(side*s*(.115+1.01*sin(q)+.094*sin(q*2)),side*s*.091*cos(q),s*.294*cos(q+.42))
  }))
  const weight=z=>wings[z>0?1:0](abs(z)/2.5)
  function disc(z,a) {
    const s=abs(z),[rear,front,h]=plan(s),q=cos(a),v=sin(a)
    const x=lerp(rear,front,(q+1)*.5),edge=fade(.21,.74,s)
    let y=v*h*(1+.43*q)+.029*q*edge-.048*(s/2.5)**3
    y+=.062*gauss(z/.169)*gauss((x+.45)*2)*fade(0,.6,v)
    y+=.044*gauss((s-.343)/.105)*gauss((x-.69)/.176)
    y+=edge*.004*sin(36*x+13*s)*sin(a)
    return V(x,y,z)
  }
  const rng=random(553)
  const spots=Array.from({length:29},()=>[-.519+.812*rng(),(rng()-.5)*1.23,.02+.046*rng()])
  patch(skin,low?98:210,low?40:92,(u,a,v)=>{
    const z=(u-.5)*5,p=disc(z,a),x=p.x,s=abs(z)
    const d=pigment(x*4,z*4),vibration=.075*(d-.5)
    const chevron=fade(.026,-.021,abs(x-.474+.44*s+vibration)-.137*fade(.13,.52,s)*fade(1.24,.5,s))*
      fade(.102,.277,s)*fade(1.17,.765,s)
    const light=mix(0xbfc1b2,0xf6f1dd,d)
    let back=mix(0x101a29,0x405364,.6*d+.4*gauss((x+.4)*3)*gauss((s-.37)*4))
    back=mix(back,light,.87*chevron+.44*fade(-.965,-.999,cos(a)))
    let belly=mix(light,0x344250,fade(1.74,2.48,s+.39*d-.16)+.63*fade(-.64,-1,cos(a)))
    if(s<.792&&sin(a)<0) {
      for(const [cx,cz,size] of spots) {
        const d2=((x-cx)**2+(z-cz)**2)/(size*size)
        if(d2<1.44) belly=mix(belly,0x172330,fade(1.44,.27,d2))
      }
    }
    const c=mix(belly,back,fade(-.114,.1,sin(a)+vibration))
    return [p,c,weight(z),z*2.2,v*4]
  })
  function ventral(x,z) {
    const [back,front]=plan(abs(z))
    return disc(z,-Math.acos(max(-1,min(1,2*(x-back)/(front-back)-1))))
  }
  for(const side of [-1,1]) {
    for(let i=0;i<5;i++) {
      const arc=u=>{
        const z=side*(.104+(.416-.034*i)*u+.012*i)
        const x=.545-.116*i-.127*u+.034*sin(PI*u)
        return ventral(x,z)
      }
      const w=u=>weight(arc(u).z)
      tube(skin,low?13:28,low?5:8,arc,u=>.003+.022*sin(PI*u),0x121a24,w,X)
      tube(skin,low?13:28,low?5:8,u=>arc(u).add(V(-.026,-.006)),u=>.003+.023*sin(PI*u),
        (u,a)=>mix(0x747f80,0xebe7d7,.54+.31*cos(a)),w,X)
    }
    const anchor=weight(.348*side)
    eye(r,V(.699,.079,.391*side),V(.48,.16,side),.074,.066,0x908961,anchor,.69)
    relief(skin,V(.554,.193,.368*side),V(0,1,.47*side),X,.128,.061,low?5:11,low?12:24,
      u=>.013+.033*gauss((u-.77)*6)-.043*u**5,u=>mix(0x060a11,0x495664,fade(.47,.71,u)),anchor)
    // Rolled cephalic fins, concave towards the feeding current.
    const horn=u=>V(.664+.81*u,.019-.176*sin(2.2*u),side*(.303+.185*u-.093*sin(3.39*u)))
    const hornW=chain(r,low?4:8,horn,(t,u,pose)=>{
      pose(side*.189*u*sin(t*1.55+side),side*.096*u*sin(t*1.17),.18*u*cos(1.8*t-.48*side))
    })
    patch(skin,low?28:54,low?22:48,(u,a,v)=>{
      const bend=.76+1.72*fade(.12,.87,u)
      const turn=cos(a)*bend+.17-.47*u
      const size=(.193-.071*u)*sqrt(1-u**5)+.001,h=size/bend
      const p=horn(u)
      const t=h+(.031-.019*u)*sin(a)*sqrt(1-u)
      p.z+=side*t*sin(turn)
      p.y+=h-.61*size-t*cos(turn)
      const c=mix(0x243442,0xe0dcce,fade(.46,-.36,sin(a)+.37*cos(a)))
      return [p,c,hornW(u),u,v]
    },side<0)
  }
  const smile=u=>V(.915+.015*sin(PI*u),-.012+.025*pow(2*u-1,2),.68*(u-.5))
  for(const sign of [-1,0,1]) {
    tube(skin,low?28:60,low?7:14,u=>smile(u).add(V(.008,sign*.048*pow(sin(PI*u),.47))),
      u=>[.004+(sign?.016:.049)*sqrt(sin(PI*u)),.003+(sign?.021:.012)*sin(PI*u)],
      sign===0?0x03060a:sign===1?0x455361:0xeee6d4,u=>weight(smile(u).z))
  }
  const tail=u=>V(-.641-2.26*u,.063-.11*u+.072*sin(3.48*u),.076*u*sin(5*u))
  const whip=chain(r,low?8:17,tail,(t,u,pose)=>pose(0,u*.31*sin(t*1.31-u*4.1),u*.226*cos(t*1.81-u*3.2)))
  tube(skin,low?38:84,low?10:18,tail,u=>.004+.024*(1-u)+.099*exp(-18*u),
    (u,a)=>mix(0x13222e,0x65717a,.5-.4*cos(a)),whip,Y,3)
  tube(skin,low?16:32,low?10:22,u=>V(-.754-.235*u*u,.069+.319*u),
    u=>[.256*(1-u)**1.16+.002,.076*(1-u)+.001],(u,a)=>mix(0x16242e,0x606b75,.32+.23*cos(a)),()=>whip(0),X)
}

// A web suspended between tapered fin rays. Edge scallops and folds are
// evaluated in the same parameter space as the rays to keep them attached.
function web(r,sheet,root,tip,normal,count,thick,color,weight) {
  const k=r.low?3:6
  function point(u,v) {
    const ray=cos(TAU*count*u)
    const p=root(u).lerp(tip(u),v*(1-.029*(1-ray)*v**4))
    return p.addScaledVector(normal,thick*v*(.54*sin(12*u+2*v)+.38*ray))
  }
  patch(sheet,count*k,r.low?6:14,(u,a,v)=>{
    const ray=pow(.5+.5*cos(u*TAU*count),3)
    const p=point(u,v)
    return [p,tint(color(u,v),.84+.31*ray),weight(u,v,p),u*2,v,.85-.41*v+.21*ray]
  },false,false)
  for(let i=0;i<=count;i+=r.low?2:1) {
    const u=i/count, path=v=>point(u,v)
    tube(r.skin,r.low?5:12,r.low?4:6,path,v=>thick*(.17-.136*v),v=>color(u,v),v=>weight(u,v,path(v)),normal)
  }
}
function angler(r) {
  const {skin,low}=r
  r.pad=.28
  const rune=random(12851)
  const sail=batch(r,'Fin membrane',{transparent:true,depthWrite:true,roughness:.43,...membrane('angler',low)})
  const enamel=batch(r,'Enamel',{roughness:.26,...membrane('snail',low)})
  const light=batch(r,'Esca',{},true)
  const halo=batch(r,'Esca filaments',{transparent:true,opacity:.48,depthWrite:true},true,1)
  const tailW=chain(r,low?6:13,u=>V(.064-.572*u),(t,u,pose)=>{
    const f=u*u
    pose(.15*f*cos(2.2*t-2*u),.74*f*sin(2.31*t-4*u)+.21*f*sin(3.43*t-1.72*u),.145*f*cos(1.2*t-2*u))
  })
  const wt=x=>tailW((.064-x)/.572)
  const gape=chain(r,1,u=>V(.216,-.006,0),(t,u,pose)=>pose(0,0,-u*(.117+.076*sin(1.66*t)+.036*cos(t*2.97))))
  const skinW=(u,a,p)=>u<.55?wt(p.x):gape(fade(.572,.94,u)*fade(.27,-.52,cos(a)))
  const section=profile([[0,-.362,.009,.014,.008],[.143,-.286,.047,.034,.022],[.267,-.176,.072,.069,.051],
    [.372,-.088,.068,.127,.092],[.531,.042,.012,.212,.169],[.654,.131,0,.254,.214],
    [.788,.237,.005,.244,.209],[.881,.312,.012,.209,.191],[.96,.373,.009,.171,.175],[1,.393,.01,.164,.17]])
  function hide(u,a) {
    const [x,y,h,w]=section(u)
    const d=cos(a),e=sin(a),face=fade(.71,1,u)
    const lump=(pigment(u*8+e,d*8+e*3)-.5)*.057*fade(.31,.64,u)*fade(1,.94,u)
    const ridge=.027*gauss((d-.74)*9)*gauss((u-.837)*14)
    return V(x+face*(.044*d*d-.056*d-.031),
      y+(h+lump)*d+ridge,e*(w+lump)*(1-.11*d*face))
  }
  function shade(u,a) {
    const d=cos(a),e=sin(a)
    const spot=pigment(14*u+e*2,6*d+e*4)
    return mix(mix(0x160f19,0x584044,spot),0x936154,fade(.32,-1,d)*spot*.59)
  }
  patch(skin,low?64:104,low?48:88,(u,a,v)=>{
    const p=hide(u,a)
    const c=mix(shade(u,a),0x8c574e,fade(.942,1,u)*.66)
    return [p,c,skinW(u,a,p),u*2,v*3]
  })
  // Deep buccal cavity. The rim folds back into the pharynx.
  patch(skin,low?16:25,low?48:88,(u,a,v)=>{
    const p=hide(1,a).lerp(V(.196,-.043),1-(1-u)**1.25)
    p.x+=.012*sin(17*a+u*2)*sin(PI*u)+.007*sin(u*38)*sin(PI*u)
    p.y+=.027*fade(.21,-1,cos(a))*sin(PI*u)
    const c=mix(0x120615,0x893433,(1-u)**2*(.81+.16*cos(17*a+u*2)))
    return [p,c,gape(fade(.27,-.52,cos(a))*(1-u)),u,v*3]
  })
  const lip=u=>hide(1,u*TAU)
  tube(skin,low?66:145,low?9:18,lip,u=>.014+.004*cos(2*TAU*u)+.0014*sin(27*TAU*u),
    (u,a)=>mix(0x452024,0xb5705a,.53+.21*cos(a)+.21*sin(12*TAU*u)),
    u=>skinW(1,u*TAU,lip(u)),X,4)
  for(let row=0;row<(low?1:2);row++) {
    const teeth=row?28:39
    for(let i=0;i<teeth;i++) {
      const a=(i+.12+.35*rune())*TAU/teeth
      const p=hide(1,a)
      const size=(.037+.075*abs(cos(a)))*(.51+.71*rune())*(row?.63:1)
      const w=.0043+size*.038
      const aim=V(.016,-cos(a),-sin(a)*.65).normalize()
      p.addScaledVector(aim,.007+.024*row); p.x-=row*.022
      const sweep=.14*(rune()-.5)
      const tooth=u=>{
        const pt=p.clone().addScaledVector(aim,u*size)
        pt.x+=size*(.18*sin(u*PI)-.35*u*u)
        pt.z+=size*u*u*sweep
        return pt
      }
      tube(enamel,low?7:11,low?5:8,tooth,
        u=>.00012+w*(1-u)**1.36,
        (u,a)=>tint(mix(0x9b6747,0xfff6dc,fade(0,.56,u)),.93+.064*sin(3*a)),()=>gape(fade(.27,-.52,cos(a))),X)
    }
  }
  for(const side of [-1,1]) {
    const socket=hide(.862,.864*side)
    eye(r,socket,V(.51,.44,side),.04,.039,0xb08f52,0,.71)
    const brow=u=>hide(.804+.109*u,side*(1.154-.686*u)).add(V(0,.008+.034*sin(PI*u),0))
    tube(skin,low?16:26,low?8:15,brow,u=>.007+.023*sin(PI*u),u=>mix(0x3f292a,0x896057,u*.68),()=>0,X)
    const slit=u=>hide(.609+.046*sin(PI*u),side*(1.54+.657*u))
    tube(skin,low?12:26,low?6:9,slit,u=>.009*sin(PI*u),0x1b0c16,()=>0,X)
    const flap=chain(r,low?4:8,u=>V(.102-.19*u,-.027-.13*u,side*(.185+.114*u)),(t,u,pose)=>{
      pose(side*.326*u*sin(t*2.7-2*u),side*.59*u*cos(2.68*t-u),.23*u*sin(1.98*t))
    })
    web(r,sail,u=>V(.11,-.013-.086*u,side*.18),
      u=>V(-.146+.156*u*u,-.029-.218*u,side*(.237+.067*sin(PI*u))),V(0,0,side),11,.018,
      (u,v)=>mix(0x6e4133,0xb58767,v*.74),(_,v)=>flap(v))
    // Trailing cutaneous filaments on the jaw.
    for(let j=0;j<(low?3:9);j++) {
      const a=side*(2.13+.98*rune()),s=.654+.337*rune()
      const p=hide(s,a),len=.025+.048*rune(),f=rune()*TAU
      tube(skin,low?6:13,low?4:7,u=>p.clone().add(V(-.48*u*len,-u*len,.009*sin(6*u+f)*u)),
        u=>.006*(1-u)+.0005,0x784a3c,()=>skinW(s,a,p),X)
    }
  }
  for(const side of [-1,1]) {
    const thick=side===1?.147:.121
    web(r,sail,u=>V(-.29+.196*u,.06+side*(.021+.05*u)),
      u=>V(-.391+.319*u,.06+side*(.05+.041*u+thick*sin(u*PI)**.58)),Z,
      13,.016,(u,v)=>mix(0x472b28,0xb68a65,v*.72),(_,v,p)=>wt(p.x))
  }
  web(r,sail,u=>V(-.303,.053+.041*(u-.5)),
    u=>V(-.485+.049*(2*u-1)**2,-.058+.254*u),Z,16,.019,
    (u,v)=>mix(0x43202a,0xa0735e,v),(_,v,p)=>wt(p.x))
  for(let i=0;i<(low?30:114);i++) {
    const u=.442+.479*rune(),a=rune()*TAU,p=hide(u,a)
    const radius=.003+.012*rune()**2
    relief(skin,p,V(.38,cos(a),sin(a)),X,radius*1.32,radius,low?3:5,low?5:8,
      s=>radius*(.65-.95*s*s),s=>mix(0x9e775a,shade(u,a),.12+.81*s),skinW(u,a,p))
  }
  const lure=u=>V(.149+.327*u**1.48,.193+.251*sin(2.63*u),.009*sin(4*u))
  const rod=chain(r,low?6:13,lure,(t,u,pose)=>{
    pose(u*.242*sin(1.48*t-1.5*u),.193*u*cos(2.18*t-u),u*(.21*sin(t*2.13-1.85*u)+.14*sin(.85*t)))
  })
  tube(skin,low?27:62,low?8:14,lure,u=>.005+.016*(1-u)**3+.006*u**7,
    (u,a)=>mix(0x40281f,0x9f9e78,.57*u+.21*cos(a)),rod,Z)
  const bulb=lure(1).add(V(.009,-.018))
  tube(light,low?17:30,low?14:26,u=>bulb.clone().add(V(0,(u-.5)*.069,0)),
    u=>.00015+.031*sqrt(1-(u*2-1)**2)*(1.19-.54*u),
    (u,a)=>tint(mix(0x3de7ce,0xe9ffff,.46+.32*cos(a)+.18*sin(9*u)),2.1+2*sin(u*PI)),()=>rod(1),X)
  for(let j=0;j<9;j++) {
    const a=j*TAU/9
    tube(halo,low?8:15,low?4:6,u=>bulb.clone().add(V(.027*u*cos(a+u),-.014-.043*u,.027*u*sin(a+u))),
      u=>.0028*(1-u)+.0003,tint(0x7beeee,1.9),()=>rod(1),X)
  }
  r.updates.push(t=>light.mat.color.setScalar(1+.21*sin(3.42*t)+.05*cos(7*t)))
}

function snail(r) {
  const {skin,low}=r
  r.pad=.14
  const sail=batch(r,'Pearly fin web',{transparent:true,depthWrite:true,...membrane('snail',low),roughness:.31,emissive:0x190e12})
  const veil=batch(r,'Gelatinous skin',{transparent:true,depthWrite:true,...membrane('snail',low),roughness:.24},false,1)
  const section=profile([[-.248,.0009,.0005,.008],[-.221,.007,.0034,.008],[-.158,.013,.0054,.008],
    [-.083,.019,.009,.006],[-.021,.024,.015,.002],[.057,.034,.025,-.002],[.12,.044,.039,-.007],
    [.164,.047,.045,-.004],[.196,.041,.041,.002],[.219,.031,.032,.003],[.239,.021,.023,.001],
    [.248,.012,.011,0],[.25,.0003,.0003,0]])
  const spine=chain(r,low?12:23,u=>V(.149-.4*u),(t,u,pose)=>{
    const q=4.27*t-6.24*u+.29*sin(1.41*t)
    pose(u*.133*cos(2.52*t-4*u),(.058+.92*u**1.65)*sin(q)+.123*u*sin(t*1.57-1.6*u),.083*u*cos(q*1.19))
  })
  const wt=x=>spine((.149-x)/.4)
  function body(x,a,d=0) {
    const [h,w,y]=section(x)
    const crease=gauss((x-.143+.011*cos(a))/.0028)*gauss((cos(a)+.072)/.58)
    const pectoral=.004*gauss((x-.129)/.026)*gauss((cos(a)+.46)/.43)
    const pulse=1+.012*fade(.1,-.05,x)*sin(211*x+3*cos(a))
    return V(x,y+cos(a)*(h+d)*pulse,sin(a)*(w+d+pectoral-.002*crease)*pulse)
  }
  function pearl(x,a) {
    const d=cos(a),f=sin(a),p=pigment(x*27+d*1.17,f*2.6+d)
    let c=mix(0xb5919f,0xffebda,.47+.57*p-.18*d)
    const red=gauss((x-.122)/.038)*gauss((d+.17)/.52)
    const skull=gauss((x-.194)/.033)*gauss((d-.62)/.5)
    c=mix(c,0xac4a51,red*(.58+.38*p))
    c=mix(c,0x96899d,skull*.49)
    const segments=pow(.5+.5*sin(244*x+3.78*abs(d)),4)
    return mix(c,0xfff7e8,fade(.112,-.06,x)*(.35*segments+.38*gauss(d*9)))
  }
  patch(skin,low?67:132,low?28:64,(u,a,v)=>{
    const x=.001-.249*cos(PI*u)
    return [body(x,a),pearl(x,a),wt(x),x*9,v*2]
  })
  // A clear layer over the flanks, with a blush over the gill chamber.
  patch(veil,low?34:73,low?18:40,(u,a,v)=>{
    const x=lerp(-.151,.227,u),depth=.00015+.0029*sin(u*PI)**.82
    const blush=gauss((x-.131)/.035)
    return [body(x,a,depth),mix(0xf7dddf,0xff957e,blush),wt(x),x*7,v*2,(.14+.08*cos(a))*sin(PI*u)]
  })
  for(const side of [-1,1]) {
    const socket=body(.208,1.138*side,.0011)
    eye(r,socket,V(.34,.18,side),.0091,.0086,0xa58f75,wt(.208),.695)
    const nostril=body(.231,side*.758)
    tube(skin,low?5:11,low?6:11,u=>nostril.clone().add(V(.0038*u,.0045*u,.0008*side*u)),
      u=>.0026-.0013*sin(PI*u),0xd7ac9c,()=>wt(.231),Z)
    relief(skin,nostril.clone().add(V(.0038,.0045,.0008*side)),V(.81,1),Z,.00161,.00148,3,9,
      u=>.0004*u*u,u=>mix(0x552635,0xc77779,fade(.66,1,u)),wt(.231))
    const chin=u=>body(.196+.054*sin(PI*u*.5),side*(1.666+.312*sin(2.41*u)),.00035*(1-u))
    tube(skin,low?18:42,low?6:9,chin,u=>.00037+.0012*sqrt(sin(PI*u)),0x652d3c,()=>wt(.206))
    tube(skin,low?18:42,low?6:9,u=>chin(u).add(V(0,-.0021)),
      u=>.00025+.0023*sqrt(sin(PI*u)),0xf7c6b5,()=>wt(.206))
    const slit=u=>body(.146+.012*cos(u*PI),side*(1.199+.919*u),.0006)
    tube(skin,low?15:30,low?5:8,slit,u=>.00018+.00157*sin(PI*u),
      (u,a)=>mix(0x853539,0xe9968f,.34+.36*cos(a)),u=>wt(slit(u).x),X)
    // Enlarged, almost circular pectorals with a distinct lower lobe.
    const stroke=chain(r,low?5:10,u=>V(.128-.099*u,-.016-.012*u,side*(.039+.051*u)),(t,u,pose)=>{
      pose(side*.4*u*sin(4*t-1.64*u),side*u*.63*cos(4.03*t-1.5*u),u*.31*sin(4*t-1.33*u))
    })
    const root=u=>V(.134+.014*u,-.002-.037*u,side*(.039-.008*u))
    const edge=u=>{
      const a=lerp(-1.244,1.35,u)
      const notch=.017*gauss((u-.715)*23)
      return V(.11-.089*cos(a)+notch,-.021-.065*sin(a),side*(.055+.029*cos(a)-notch*.6))
    }
    web(r,sail,root,edge,V(0,0,side),low?16:27,.0062,
      (u,v)=>mix(0xd7988b,0xffebdb,.4+.6*v),(_,v)=>stroke(v))
    if(!low) for(let j=0;j<6;j++) {
      const path=u=>body(.16-.076*u+.004*sin(u*5+j),side*(1.28+.096*j+.33*u+.057*sin(u*9+j*3)),.00052)
      tube(skin,17,4,path,u=>.00053*(1-u*.86),0xb96e75,u=>wt(path(u).x),X)
    }
  }
  for(const side of [-1,1]) {
    const start=side>0?.106:.043
    const root=u=>{
      const x=lerp(start,-.245,u)
      return body(x,side>0?0:PI,-.0012)
    }
    const edge=u=>{
      const p=root(u)
      p.y+=side*(.016+.009*sin(2.36*u))*fade(0,.15,u)*fade(1,.78,u)
      p.x-=.018*sin(PI*u)+.002
      return p
    }
    web(r,sail,root,edge,Z,low?21:45,.0038,
      (u,v)=>mix(0xc08d8f,0xffe9e2,.52+v*.45),(_,v,p)=>wt(p.x))
  }
  web(r,sail,u=>V(-.208,.008+.01*(u-.5)),u=>V(-.246+.027*(2*u-1)**2,.008+.028*sin(PI*(u-.5))),Z,
    low?7:12,.003,(u,v)=>mix(0xe8aeac,0xfff1e1,v),(_,v,p)=>wt(p.x))
}

const builders = new Map(Object.entries({whale,squid,jelly,ray,angler,snail}))

/**
 * Build one independently animated animal in local metres. Advance with
 * group.userData.tick(absoluteSeconds) before the scene matrix update.
 * The caller owns the group transform. Skinning stays local to this instance.
 */
export function animal(kind,low=false) {
  const build=builders.get(kind)
  if(!build) throw new RangeError('Unknown animal '+kind)
  const r={kind,low:!!low,group:new T.Group(),bones:[],updates:[],parts:[],pad:1}
  r.group.name=kind
  joint(r)
  if(kind!=='jelly') {
    const roughness=kind==='whale'?.44:kind==='angler'?.56:.39
    r.skin=batch(r,'Integument',{...membrane(kind,r.low),roughness})
    r.eye=batch(r,'Cornea',{roughness:.168,metalness:.13})
  }
  build(r)
  return finish(r)
}
