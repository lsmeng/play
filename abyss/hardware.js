import * as T from './vendor/three.webgpu.js'

// Metres, Y up. Local frames let the same tooling work on a vertical mast,
// a horizontal inspection port and the inclined cylinders of the landing gear.
const PI = Math.PI, TAU = 2 * PI, {sin, cos, sqrt, abs, min, max} = Math
const V = (x=0,y=0,z=0) => new T.Vector3(x,y,z)
const up = V(0,1,0), front = V(0,0,1)
const both = [-1,1]
const clamp = v => min(1, max(0,v))
const number = id => String(id).padStart(2,'0')
const types = {
  hull: ['hull',0xffffff],
  oxide: ['enamel',0xed6123], ochre: ['enamel',0xffb32d], buoy: ['enamel',0xff4814],
  red: ['enamel',0xc63821], white: ['enamel',0xefe6cd], blue: ['enamel',0x258991],
  yellow: ['enamel',0xf5c637], fog: ['enamel',0x90a8a7], slate: ['enamel',0x415966],
  graphite: ['iron',0x37434b], iron: ['iron',0x65757a], gun: ['iron',0x26323a],
  steel: ['metal',0xbfced0], chrome: ['metal',0xe2e2d6], brass: ['metal',0xd29a54],
  rubber: ['seal',0x162129], hose: ['seal',0x28353b], cord: ['seal',0xc66922],
  glass: ['optics',0x104152], black: ['optics',0x081820],
  led: ['state',0xffffff], beacon: ['flash',0xffffff], whiteLed: ['work',0xffe0ac],
  blueLed: ['work',0x69dfff], orangeLed: ['work',0xff7129]
}

function randomSource(seed) {
  return () => ((seed = (Math.imul(1664525,seed) + 1013904223) >>> 0) / 4294967296)
}
function bitmap(bytes,w,h,repeat=true) {
  const t = new T.DataTexture(bytes,w,h)
  if (repeat) t.wrapS = t.wrapT = T.RepeatWrapping
  t.magFilter = T.LinearFilter
  t.minFilter = T.LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return t
}

// A tile of pitted enamel with sediment runs, exposed primer and fine tool
// scratches. The same height field drives normals and the gloss of the pits.
export function surfaceMaps() {
  const n = 512, size = n*n, rng = randomSource(7240)
  const data = () => new Uint8ClampedArray(4*size)
  const color=data(), orm=data(), normal=data(), heights=new Float32Array(size)
  const noise = Float32Array.from({length:size},rng)
  function field(x,y,s,sy=s) {
    const i=x/s|0, j=y/sy|0, a=(i+1) & (n/s-1), b=(j+1) & (n/sy-1)
    let u=x/s-i, v=y/sy-j
    u*=u*(3-2*u); v*=v*(3-2*v)
    return (1-v)*((1-u)*noise[i+j*n]+u*noise[a+j*n]) +
           v*((1-u)*noise[i+b*n]+u*noise[a+b*n])
  }
  const cuts = new Float32Array(size)
  for(let i=0;i<640;i++) {
    let x=rng()*n,y=rng()*n,dx=rng()-.5,dy=rng()-.5
    const length=3+140*rng()**4, strength=.25+.75*rng()
    for(let j=0;j<length;j++) {
      cuts[((y&511)*n)+(x&511)] = strength*(.25+.75*rng())
      x+=dx; y+=dy
    }
  }
  for(let y=0,p=0;y<n;y++) for(let x=0;x<n;x++,p++) {
    const fleck=rng()-.5, fine=field(x,y,2), patch=field(x,y,64)
    const scale=.24*patch+.29*field(x,y,16)+.27*field(x,y,4)+.2*fine
    const stain=clamp((field(x,y,8,128)*.6+field(x,y,2,32)*.22+patch*.18-.48)*2.9)
    const pit=clamp((scale-.678+fleck*.043)*18), rust=clamp((scale-.61)*9)
    const scratch=cuts[p], k=p*4
    const c=218+39*(patch-.5)+27*fleck-40*stain-100*pit+62*scratch
    color[k]=c-25*rust; color[k+1]=c-60*rust; color[k+2]=c-82*rust+6*stain; color[k+3]=255
    orm[k]=255; orm[k+1]=175+66*(scale-.35)+43*stain+34*fleck-94*scratch
    orm[k+2]=216-86*rust+50*scratch; orm[k+3]=255
    heights[p]=.18*fine+.09*fleck-.5*pit-.31*scratch+.095*rust
  }
  for(let y=0,p=0;y<n;y++) for(let x=0;x<n;x++,p++) {
    const dx=heights[y*n+(x-1&511)]-heights[y*n+(x+1&511)]
    const dy=heights[((y-1&511)*n)+x]-heights[((y+1&511)*n)+x]
    const k=p*4, l=127/sqrt(1+dx*dx+dy*dy)
    normal[k]=128+l*dx;normal[k+1]=128+l*dy;normal[k+2]=128+l;normal[k+3]=255
  }
  const tex = a => bitmap(new Uint8Array(a.buffer),n,n)
  const roughnessMap = tex(orm)
  return {map:tex(color),roughnessMap,metalnessMap:roughnessMap,normalMap:tex(normal)}
}

// Condensed, cut stencil alphabet. One shared alpha atlas, including shipping
// symbols and anti-slip markings. No DOM, font download or per-ID canvas.
const alphabet = {
  '0':'10 30 41 45 36 16 05 01 10','1':'02 20 26/06 46',
  '2':'01 10 30 41 42 04 06 46','3':'00 30 41 42 33 13/33 44 45 36 06',
  '4':'36 30 04 44','5':'40 00 03 33 44 45 36 06',
  '6':'40 10 01 05 16 36 45 44 33 03','7':'00 40 16',
  '8':'13 02 01 10 30 41 42 33 13 04 05 16 36 45 44 33',
  '9':'06 36 45 41 30 10 01 02 13 43',
  A:'06 10 30 46/14 34',B:'00 06 36 45 44 33 03/33 42 41 30 00',
  C:'41 30 10 01 05 16 36 45',D:'00 06 36 45 41 30 00',
  E:'40 00 06 46/03 33',F:'40 00 06/03 33',G:'41 30 10 01 05 16 36 45 43 23',
  H:'00 06/40 46/03 43',I:'00 40/20 26/06 46',J:'00 40/30 35 26 16 05',
  K:'00 06/40 03 46',L:'00 06 46',M:'06 00 23 40 46',N:'06 00 46 40',
  O:'10 30 41 45 36 16 05 01 10',P:'06 00 30 41 42 33 03',
  Q:'10 30 41 45 36 16 05 01 10/24 46',R:'06 00 30 41 42 33 03/23 46',
  S:'41 30 10 01 02 13 33 44 45 36 16 05',T:'00 40/20 26',
  U:'00 05 16 36 45 40',V:'00 26 40',W:'00 16 23 36 40',
  X:'00 46/40 06',Y:'00 23 40/23 26',Z:'00 40 06 46','-':'03 43',
  '!':'20 23/25 26','^':'02 20 42/20 26','~':'04 12 24 32 44',
  '#':'00 06/10 16/30 36/40 46','+':'03 43/21 25','>':'00 33 06'
}
const glyphs = Object.keys(alphabet)
function stencils() {
  const width=8*96,height=6*128
  const bytes = new Uint8Array(width*height*4).fill(255),rng=randomSource(38)
  for (let g=0;g<48;g++) {
    const paths=(alphabet[glyphs[g]]||'').split('/').flatMap(s=>{
      const pts=s.split(' ').map(str=>[+str[0],+str[1]])
      return pts.slice(1).map((b,j)=>[pts[j],b])
    })
    for(let y=0;y<128;y++) for(let x=0;x<96;x++) {
      const u=(x-48)/16+2,v=(64-y)/16+3
      let ink=false
      for (const [[ax,ay],[bx,by]] of paths) {
        const dx=bx-ax,dy=by-ay
        const t=clamp(((u-ax)*dx+(v-ay)*dy)/(dx*dx+dy*dy||1))
        if ((u-ax-t*dx)**2+(v-ay-t*dy)**2 < (g<10 ? .406 : .21)) { ink=true; break }
      }
      if(g<10 && abs(v-3.67)<.091) ink=false
      const p=4*((g>>3)*128*width+(g&7)*96+y*width+x)
      bytes[p+3]=ink && rng()>.019 ? 255 : 0
      bytes[p]=bytes[p+1]=bytes[p+2]=190+65*rng()
    }
  }
  return bitmap(bytes,width,height,false)
}
function falloff() {
  const bytes=new Uint8Array(128*128*4).fill(255)
  for(let i=0;i<128*128;i++) {
    const x=((i%128)-63.5)/64,y=((i>>7)-63.5)/64,r=sqrt(x*x+y*y)
    bytes[i*4+3]=255*clamp(1-r)**3*(.37+.63*Math.exp(-r*12))
  }
  return bitmap(bytes,128,128,false)
}

let library
function materials() {
  if (library) return library
  const maps=surfaceMaps()
  const pbr=(roughness,metalness,bump) => new T.MeshStandardMaterial({
    vertexColors:true,...maps,roughness,metalness,normalScale:new T.Vector2(bump,bump)
  })
  library={
    enamel:pbr(.58,.24,.54), iron:pbr(.75,.68,.83), metal:pbr(.38,.88,.34),
    seal:pbr(.95,.04,.57),optics:new T.MeshStandardMaterial({
      vertexColors:true,roughness:.105,metalness:.44,envMapIntensity:1.6
    }),
    ink:new T.MeshStandardMaterial({map:stencils(),vertexColors:true,alphaTest:.47,roughness:.62,metalness:.15}),
    work:new T.MeshBasicMaterial({vertexColors:true,color:new T.Color(3.7,3.7,3.7)}),
    glow:falloff()
  }
  return library
}

// Indexed batches are immutable after construction. Repeated deployments
// share their heavy geometry, while the lamps and moving heads stay local.
const parts = new Map()
const swatches = Object.fromEntries(Object.entries(types).map(([k,[,rgb]])=>[k,new T.Color(rgb)]))
function workshop(low) {
  const buffers = new Map(), rng=randomSource(98132)
  let model=new T.Matrix4(), group, tint, offsetU, offsetV
  function finish() {
    const batches=[]
    for (const [key,b] of buffers) {
      const geo=new T.BufferGeometry()
      geo.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
      geo.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
      geo.setAttribute('color',new T.Uint8BufferAttribute(b.c,3,true))
      geo.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
      geo.setIndex(b.i)
      geo.computeBoundingSphere()
      batches.push([key,geo])
    }
    return batches
  }
  function select(paint,asInk=false) {
    const name=asInk?'ink':types[paint][0]
    if(!buffers.has(name)) buffers.set(name,{p:[],n:[],c:[],uv:[],i:[]})
    group=buffers.get(name)
    tint=swatches[paint]
    offsetU=rng();offsetV=rng()
  }
  function vertex(x,y,z,nx,ny,nz,u,v,ao=1,wear=0) {
    const {p,n,c,uv}=group, i=p.length/3, e=model.elements
    const h=e[1]*x+e[5]*y+e[9]*z+e[13]
    p.push(e[0]*x+e[4]*y+e[8]*z+e[12],h,e[2]*x+e[6]*y+e[10]*z+e[14])
    const vertical=e[1]*nx+e[5]*ny+e[9]*nz
    n.push(e[0]*nx+e[4]*ny+e[8]*nz,vertical,e[2]*nx+e[6]*ny+e[10]*nz)
    uv.push(u,v)
    const a=ao*(.93+.07*vertical)*(.61+.39*clamp(h*1.75))*(1-wear)
    c.push(min(255,(tint.r*a+.52*wear)*255+.5)|0,
           min(255,(tint.g*a+.51*wear)*255+.5)|0,
           min(255,(tint.b*a+.45*wear)*255+.5)|0)
    return i
  }
  function quad(a,b,c,d) { group.i.push(a,b,d,b,c,d) }
  function frame(x,y,z,angle,fn) {
    const prev=model
    const local=typeof angle==='number' ? new T.Matrix4().makeRotationY(angle)
      : new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(up,angle))
    model=new T.Matrix4().multiplyMatrices(prev,local.setPosition(x,y,z))
    fn()
    model=prev
  }
  function around(count,r,y,fn,phase=0) {
    for(let i=0;i<count;i++) {
      const a=i*TAU/count+phase
      frame(r*sin(a),y,r*cos(a),a,()=>fn(i,a))
    }
  }

  // Turn a profile, given as [height, radius, optional occlusion]. A repeated
  // height is a real ledge, with a sharp normal break at its shoulders.
  function turn(paint,x,z,profile,steps=32) {
    select(paint)
    const n=low && steps>7 ? max(6,Math.round(steps*.53)):steps
    const path=profile.slice()
    if(path.at(-1)[1]!==path[0][1] || path.at(-1)[0]!==path[0][0]) {
      if(path[0][1]) path.unshift([path[0][0],0])
      if(path.at(-1)[1]) path.push([path.at(-1)[0],0])
    }
    let v=offsetV
    const dirs=[]
    for(let i=1;i<path.length;i++) {
      const dy=path[i][0]-path[i-1][0],dr=path[i][1]-path[i-1][1]
      const len=Math.hypot(dy,dr)
      dirs.push([dy/len,-dr/len,len])
    }
    const avg=(d,f)=>{
      if(!f || d[0]*f[0]+d[1]*f[1]<.69) return d
      const x=d[0]+f[0],y=d[1]+f[1],inv=1/Math.hypot(x,y)
      return [x*inv,y*inv]
    }
    const width=Math.max(...path.map(p=>p[1]))*TAU*.73
    for(let k=0;k<dirs.length;k++) {
      const [a,r,sh=1]=path[k], [b,s,light=1]=path[k+1]
      const d=dirs[k], na=avg(d,dirs[k-1]), nb=avg(d,dirs[k+1]), dv=d[2]*.73
      const first=group.p.length/3, flat=d[0]===0
      for(let j=0;j<=n;j++) {
        const t=j/n, sn=sin(TAU*t),cs=cos(TAU*t),u=offsetU+t*width
        vertex(x+sn*r,a,z+cs*r,sn*na[0],na[1],cs*na[0],
          flat?offsetU+r*sn*.73:u,flat?v+r*cs*.73:v,sh)
        vertex(x+sn*s,b,z+cs*s,sn*nb[0],nb[1],cs*nb[0],
          flat?offsetU+s*sn*.73:u,flat?v+s*cs*.73:v+dv,light)
        if(j>0) {
          const m=first+2*j
          if(r) group.i.push(m-2,m,m-1)
          if(s) group.i.push(m,m+1,m-1)
        }
      }
      v+=dv
    }
  }
  function drum(p,x,y,z,r,h,n=24,b=0) {
    const a=y-h/2,c=y+h/2
    if(b && !low) turn(p,x,z,[[a,r-b,.69],[a+b,r],[c-b,r],[c,r-b]],n)
    else turn(p,x,z,[[a,r],[c,r]],n)
  }
  function ball(p,x,y,z,r,h=r,n=24,m=10) {
    const count=low?max(4,m>>1):m
    turn(p,x,z,Array.from({length:count+1},(_,i)=>{
      const a=PI*(i/count-.5)
      return [y+h*sin(a), i===0||i===count?0:r*cos(a)]
    }),n)
  }
  function between(a,b,fn) {
    const delta=V(...b).sub(V(...a)), l=delta.length()
    frame(...a,delta.normalize(),()=>fn(l))
  }
  const rod=(paint,a,b,r,n=12)=>between(a,b,l=>drum(paint,0,l/2,0,r,l,n))
  function box(paint,x,y,z,w,h,d,b=0) {
    select(paint)
    const dim=[w/2,h/2,d/2]
    b=low?0:min(b,.85*min(...dim))
    function face(normal,pts,edge=false) {
      const dir=V(...normal).normalize()
      const a=V(...pts[0]),u=V(...pts[1]).sub(a),v=V(...pts.at(-1)).sub(a)
      if(u.clone().cross(v).dot(dir)<0) {
        pts.reverse()
        a.set(...pts[0]); u.set(...pts[1]).sub(a); v.set(...pts.at(-1)).sub(a)
      }
      u.normalize();v.normalize()
      const first=group.p.length/3
      for(const pt of pts) {
        const q=V(...pt)
        vertex(x+pt[0],y+pt[1],z+pt[2],dir.x,dir.y,dir.z,
          offsetU+q.dot(u)*.73,offsetV+q.dot(v)*.73,
          edge?1.03:.99,edge?rng()**3*.31:0)
      }
      if(pts.length===4) quad(first,first+1,first+2,first+3)
      else group.i.push(first,first+1,first+2)
    }
    const pt=(n,k)=>dim.map((l,j)=>n[j]*(j===k?l:l-b))
    for(let i=0;i<3;i++) {
      const j=(i+1)%3,k=(i+2)%3
      for(const s of both) {
        const n=[0,0,0];n[i]=s
        face(n,[[1,1],[1,-1],[-1,-1],[-1,1]].map(([p,q])=>{
          const dir=n.slice();dir[j]=p;dir[k]=q;return pt(dir,i)
        }))
        if(!b) continue
        for(const t of both) {
          const m=n.slice();m[j]=t
          const hi=m.slice(),lo=m.slice();hi[k]=1;lo[k]=-1
          face(m,[pt(hi,i),pt(lo,i),pt(lo,j),pt(hi,j)],true)
        }
      }
    }
    if(b) for(const a of both) for(const c of both) for(const e of both) {
      const v=[a,c,e]; face(v,[pt(v,0),pt(v,1),pt(v,2)],true)
    }
  }
  function cable(paint,r,points,segments=18,sides=8,closed=false) {
    select(paint)
    const path=new T.CatmullRomCurve3(points.map(p=>V(...p)),closed)
    path.arcLengthDivisions=64
    const count=low?max(points.length,segments>>1):segments, n=low?5:sides
    const f=path.computeFrenetFrames(count,closed), len=path.getLength()
    for(let i=0;i<=count;i++) {
      const p=path.getPointAt(i/count)
      for(let j=0;j<=n;j++) {
        const a=j*TAU/n
        const q=V().addScaledVector(f.normals[i],cos(a)).addScaledVector(f.binormals[i],sin(a))
        const idx=vertex(p.x+r*q.x,p.y+r*q.y,p.z+r*q.z,q.x,q.y,q.z,
          offsetU+r*a,offsetV+len*i/count)
        if(i && j) quad(idx-n-2,idx-n-1,idx,idx-1)
      }
    }
  }
  function hoop(p,x,y,z,r,t,n=40) {
    cable(p,t,Array.from({length:12},(_,i)=>[x+sin(i*PI/6)*r,y,z+cos(i*PI/6)*r]),n,7,true)
  }
  function text(label,x,y,z,w,h,color='white',radius=0) {
    select(color,true)
    const step=w/label.length
    for(let i=0;i<label.length;i++) {
      const g=glyphs.indexOf(label[i])
      if(g<0) continue
      const dx=step*(i-label.length*.5)
      const segments=radius?max(1,Math.ceil(10*step/radius)):1
      for(let j=0;j<=segments;j++) {
        const t=j/segments,u=dx+step*t,angle=radius?u/radius:0
        const xx=x+(radius?radius*sin(angle):u),zz=z+radius*(cos(angle)-1)
        for(let k=0;k<2;k++) {
          const idx=vertex(xx,y+(k-.5)*h,zz,sin(angle),0,cos(angle),
            ((g&7)+.01+t*.98)/8,((g>>3)+.01+k*.98)/6)
          if(k&&j) quad(idx-3,idx-1,idx,idx-2)
        }
      }
    }
  }
  // Flat painted markings share the enamel batch.
  function slash(p,x,y,z,w,h,skew=0) {
    select(p)
    const i=vertex(x-w/2-skew/2,y-h/2,z,0,0,1,0,0)
    vertex(x+w/2-skew/2,y-h/2,z,0,0,1,w,0)
    vertex(x+w/2+skew/2,y+h/2,z,0,0,1,w,h)
    vertex(x-w/2+skew/2,y+h/2,z,0,0,1,0,h)
    quad(i,i+1,i+2,i+3)
  }
  // Irregular paint loss clustered along exposed shoulders. Keep the
  // islands small so they follow the curvature of the parent surface.
  function chip(p,x,y,z,w,h) {
    select(p)
    const i=vertex(x,y,z,0,0,1,offsetU,offsetV)
    for(let j=0;j<8;j++) {
      const a=j*TAU/8,b=.36+.64*rng()
      const dx=w*sin(a)*b,dy=h*cos(a)*b
      vertex(x+dx,y+dy,z,0,0,1,offsetU+dx,offsetV+dy,.63+.37*rng())
      if(j) group.i.push(i,i+j+1,i+j)
    }
    group.i.push(i,i+1,i+8)
  }
  function bolts(count,r,y,size,paint='steel',phase=0) {
    if(low) return
    around(count,r,y,()=>drum(paint,0,0,0,size,size*1.18,6),phase)
  }
  const forward=(x,y,z,fn)=>frame(x,y,z,front,fn)
  return {low,finish,frame,forward,around,turn,drum,ball,box,rod,between,cable,hoop,text,slash,chip,bolts}
}

function mount(root,mat,low,key,build) {
  const name=key+(low?'-lite':'')
  let batches=key&&parts.get(name)
  if(!batches) {
    const kit=workshop(low)
    build(kit)
    batches=kit.finish()
    if(key) parts.set(name,batches)
  }
  for(const [kind,geometry] of batches) {
    const mesh=new T.Mesh(geometry,mat[kind])
    mesh.name=(key||'serial')+'/'+kind
    mesh.receiveShadow=!low
    root.add(mesh)
  }
}

function lighting(root,xyz,scale) {
  const mat={...materials(),flash:new T.MeshBasicMaterial(),state:new T.MeshBasicMaterial()}
  const halo = new T.Sprite(new T.SpriteMaterial({
    map:mat.glow,transparent:true,blending:T.AdditiveBlending,depthWrite:false
  }))
  halo.name='Locator scatter'
  halo.position.set(...xyz)
  halo.scale.setScalar(scale)
  root.add(halo)
  return {mat,halo}
}

// Four mud mats, levelling rams and load paths up to the top hoop.
function foundation(k) {
  const {around,box,low,turn,rod,drum,between,cable,bolts,frame,slash}=k
  around(4,0,0,i=>{
    turn('graphite',0,3.04,[[0,.536],[.052,.558],[.117,.558],[.16,.50],[.18,.29]],12)
    drum('iron',0,.197,3.04,.29,.13,16)
    drum('ochre',0,.323,3.04,.22,.14,16,.018)
    drum('steel',0,.535,3.04,.148,.32,20)
    drum('rubber',0,.65,3.04,.198,.107,16)
    box('slate',0,.79,2.984,.536,.316,.65,.051)
    box('iron',0,.995,2.984,.464,.15,.51,.035)
    if(!low) {
      frame(0,0,3.04,0,()=>{
        bolts(8,.36,.175,.039)
        around(8,0,0,()=>box('iron',0,.14,.408,.056,.13,.213))
      })
      for(const x of [-.135,0,.135]) slash('yellow',x,.796,3.313,.076,.215,.095)
      drum('steel',0,.42,3.04,.168,.042,20)
    }
    between([0,1.03,2.99],[0,5.91,2.26],l=>{
      drum('iron',0,l*.5,0,.145,l,20)
      turn('oxide',0,0,[[.02,.178],[.13,.214],[.31,.214],[.38,.185],[1.03,.185],[1.08,.16]],20)
      drum('white',0,1.25,0,.154,.34,20)
      drum('ochre',0,l-.23,0,.185,.46,20,.03)
      box('slate',0,l*.62,.134,.136,l*.52,.088,.014)
      for(const f of [.22,.4,.64,.83]) {
        drum('steel',0,l*f,0,.192,.07,20)
        if(!low) {
          box('graphite',0,l*f,.181,.175,.096,.065,.009)
          rod('steel',[-.114,l*f,.18],[.114,l*f,.18],.029,6)
        }
      }
      box('graphite',0,l*.904,.168,.24,.317,.115,.033)
      box(i===0||i===3?'whiteLed':'led',0,l*.905,.232,.169,.206,.032,.009)
      if(!low) for(let j=-1;j<=1;j++) box('iron',0,l*.904+j*.065,.252,.19,.014,.017)
      rod('chrome',[.148,.8,-.108],[.148,l-.17,-.108],.036,10)
      rod('rubber',[-.138,.42,-.109],[-.138,l-.17,-.109],.055,10)
    })
    box('iron',0,5.89,2.256,.42,.326,.419,.045)
    box('ochre',0,5.91,2.484,.28,.18,.047,.014)
    // Diagonals feed into the lower pressure-vessel saddle, leaving room
    // between the skid and the underside for the seismic package.
    rod('slate',[0,.78,2.94],[0,1.71,1.25],.109,14)
    rod('iron',[0,2.48,2.77],[0,1.41,1.48],.072,12)
    rod('graphite',[0,4.95,2.4],[0,4.48,1.67],.083)
    rod('iron',[0,3.29,2.655],[0,4.47,1.67],.064)
    if(!low) {
      cable('rubber',.048,[[-.16,2.01,2.864],[-.36,1.19,3.04],[-.438,.57,3.066],[-.218,.33,3.04]],14)
      rod('brass',[-.298,.33,3.04],[-.182,.33,3.04],.066,8)
    }
  },PI/4)

  around(4,0,0,i=>{
    for(const y of [.71,.943]) box(y<.8?'graphite':'iron',0,y,2.12,4.22,.104,.18,.019)
    box('slate',0,.817,2.12,4.17,.16,.10)
    for(const s of both) {
      rod('iron',[.81*s,1.58,1.66],[1.98*s,.921,2.116],.071,12)
      box('ochre',1.62*s,.836,2.12,.145,.372,.226,.02)
      if(!low) {
        box('iron',.941*s,.831,2.12,.076,.345,.21)
        rod('steel',[s*1.62,.835,2.226],[s*1.62,.835,2.264],.047,6)
        for(let j=0;j<4;j++) box('graphite',s*(1.68-j*.357),.829,2.12,.062,.22,.16)
      }
    }
    if(i!==0) box('slate',0,1.42,1.54,2.31,.18,.618,.046)
  })
  drum('graphite',0,1.25,0,1.66,.25,48,.045)
  drum('iron',0,1.096,0,1.02,.14,32)
  drum('rubber',0,.919,0,.726,.31,28)
  drum('ochre',0,.72,0,.523,.171,24)
  turn('iron',0,0,[[.065,.278],[.15,.361],[.21,.361],[.28,.205],[.691,.205]],20)
  around(8,.708,.955,()=>rod('steel',[0,-.193,0],[0,.184,0],.053,8))
}

// The body is a welded drum with double dished ends. The equatorial white
// band carries curved, independently numbered registration marks.
function pressureHull(k) {
  const {low,turn,drum,bolts,around,rod,box,text,frame,slash}=k
  turn('hull',0,0,[
    [1.26,1.16,.51],[1.42,1.475,.74],[1.598,1.642],[1.75,1.704],
    [1.91,1.738,.75],[2.03,1.74,.48],[2.27,1.74,.77],[2.48,1.74],[3.03,1.74],
    [3.84,1.74],[4.18,1.74],[4.48,1.74,.57],[4.56,1.74,.42],[5.7,1.74,.72],
    [5.925,1.726],[6.16,1.626],[6.375,1.428],[6.56,1.087],
    [6.671,.732],[6.73,.34],[6.734,0]
  ],96)
  turn('white',0,0,[[4.649,1.756,.65],[4.754,1.756],[5.32,1.756],[5.57,1.756,.73]],96)
  for(const y of [1.935,4.576,5.656]) {
    frame(0,y,0,0,()=>{
      drum('gun',0,0,0,1.789,.216,80)
      for(const s of both) drum('iron',0,.061*s,0,1.849,.07,80,.012)
      drum('steel',0,.003,0,1.813,.031,80)
      bolts(32,1.797,.109,.033,'steel',PI/32)
      if(!low) around(16,1.819,0,()=>{
        box('graphite',0,0,0,.128,.241,.139,.019)
        rod('steel',[0,0,.056],[0,0,.109],.038,6)
      })
    })
  }
  drum('ochre',0,2.183,0,1.751,.105,96)
  drum('red',0,4.362,0,1.753,.085,96)
  drum('iron',0,6.384,0,1.449,.049,72)
  around(8,0,0,i=>{
    if(!low) {
      rod('oxide',[0,2.041,1.733],[0,4.463,1.733],.023,8)
      box('iron',0,5.116,1.765,.061,.909,.048,.007)
      for(const y of [4.81,5.416]) rod('chrome',[0,y,1.771],[0,y,1.812],.027,6)
      // Slab anodes on the structural band
      box('graphite',0,2.457,1.754,.226,.35,.054,.017)
      box('fog',0,2.457,1.804,.138,.293,.079,.023)
    }
    if(i%2===0) {
      box('slate',0,5.985,1.816,.11,.159,1.145,.023)
      rod('steel',[0,5.47,1.747],[0,5.946,2.187],.043,10)
    }
  },PI/8)
  around(4,0,0,i=>{
    if(i===2) return
    for(const s of both) frame(0,0,0,.755*s,()=>{
      for(let j=-1;j<=1;j++) frame(0,0,0,j*.067,()=>{
        slash('gun',0,4.865,1.77,.062,.154,.077)
      })
    })
    frame(0,0,0,-.697,()=>{
      text('OBS',0,5.235,1.77,.523,.249,'gun',1.77)
      text('LINK',0,5.034,1.77,.456,.126,'gun',1.77)
    })
    frame(0,0,0,.689,()=>{
      text('~',0,5.29,1.77,.413,.34,'blue',1.77)
      text('ABYSS',0,5.056,1.77,.456,.119,'gun',1.77)
    })
  })
}

// Concentric titanium penetrators, a dark convex objective, sacrificial
// window, status arc, dog clamps and a small pair of range-finding diodes.
function objective(k) {
  const {low,forward,turn,drum,around,box,bolts,ball,rod,cable,text}=k
  forward(0,3.385,1.45,()=>{
    turn('oxide',0,0,[[0,.949],[.235,.949],[.333,.889],[.378,.83]],64)
    drum('gun',0,.419,0,.853,.124,64,.024)
    drum('steel',0,.49,0,.794,.065,64,.015)
    drum('rubber',0,.53,0,.681,.096,64)
    turn('iron',0,0,[[.56,.647],[.633,.647],[.67,.604],[.67,.539],[.642,.506],[.55,.506],[.56,.647]],64)
    drum('black',0,.594,0,.519,.041,56)
    turn('glass',0,0,[[.609,.448,.31],[.657,.424,.59],[.71,.366],[.751,.279],[.777,.162],[.79,0]],56)
    bolts(24,.729,.538,.038,'graphite',PI/24)
    around(8,.836,.468,()=>{
      box('graphite',0,0,0,.166,.211,.118,.025)
      drum('chrome',0,.121,0,.049,.058,6)
    },PI/8)
    if(!low) {
      around(40,.477,.619,i=>box(i%5?'steel':'led',0,0,0,.018,.017,i%5 ? .034 : .062))
      for(const i of [0,1]) {
        const curve=[]
        for(let j=0;j<7;j++) {
          const a=3.33+j*.085+i*.035,r=.365-i*.032
          curve.push([r*sin(a),.717+i*.017,r*cos(a)])
        }
        cable(i?'steel':'blueLed',i ? .006 : .01,curve,12,6)
      }
    }
  })
  for(const s of both) {
    forward(s*.716,3.983,1.632,()=>{
      drum('graphite',0,.114,0,.135,.275,20,.023)
      drum('brass',0,.265,0,.101,.052,20)
      ball(s>0?'led':'blueLed',0,.291,0,.07,.037,16,5)
    })
    forward(s*.769,2.755,1.61,()=>{
      drum('graphite',0,.12,0,.135,.32,16)
      drum('iron',0,.31,0,.108,.086,16)
      drum('rubber',0,.368,0,.079,.066,16)
    })
    cable('hose',.063,[[s*.769,2.755,1.993],[s*.813,2.747,2.107],[s*1.012,2.357,2.129],
      [s*.881,1.746,2.328],[s*.64,1.63,2.24],[s*.583,1.64,1.818]],23,10)
  }
  // ROV wet-mate interface, protected by grab rails and strain reliefs.
  box('slate',0,1.613,1.74,1.369,.631,.415,.064)
  box('graphite',0,1.609,1.972,1.256,.562,.102,.027)
  box('ochre',0,1.603,2.031,1.163,.489,.048,.019)
  box('gun',-.257,1.606,2.057,.528,.357,.032,.008)
  text('ROV',-.254,1.653,2.079,.399,.174)
  for(let j=0;j<4;j++) box(j<3?'led':'orangeLed',-.435+j*.116,1.496,2.082,.078,.044,.021)
  for(const x of [.136,.414]) forward(x,1.599,2.056,()=>{
    drum('iron',0,.057,0,.124,.129,8)
    drum('rubber',0,.132,0,.101,.065,16)
    drum('brass',0,.166,0,.071,.023,16)
    drum('gun',0,.181,0,.051,.017,16)
    if(!low) around(5,.029,.198,()=>drum('chrome',0,0,0,.008,.024,6))
  })
  for(const s of both) cable('yellow',.035,[[s*.582,1.409,2.03],[s*.631,1.409,2.27],
    [s*.631,1.798,2.27],[s*.582,1.798,2.03]],13)
  if(!low) {
    for(const s of both) {
      rod('chrome',[s*.46,1.324,1.84],[s*.46,1.002,1.84],.049,10)
      box('gun',s*.46,1.016,1.979,.166,.122,.37,.012)
    }
  }
}

// Service bays: accumulator bottles to port, a finned junction cabinet to
// starboard. The paired umbilicals actually terminate in the lower glands.
function serviceBays(k) {
  const {low,frame,box,rod,turn,around,drum,forward,hoop,cable,slash,text}=k
  for(const s of both) frame(0,0,0,s*PI/2,()=>{
    for(const y of [1.74,4.269]) {
      box('graphite',0,y,1.957,1.918,.127,.85,.021)
      box('steel',0,y,2.39,1.864,.074,.041)
    }
    for(const sign of both) {
      box('iron',sign*.899,3.006,2.232,.105,2.53,.132,.017)
      rod('iron',[sign*.89,1.817,1.74],[sign*.89,2.613,2.23],.059)
    }
    if(s<0) {
      for(let i=-1;i<=1;i++) frame(i*.572,0,2.04,0,()=>{
        turn(i===0?'ochre':'white',0,0,[[1.776,.122],[1.9,.231],[2.018,.265],
          [2.158,.265,.6],[2.274,.265],[3.617,.265],[3.752,.265,.75],
          [3.902,.263],[3.99,.23],[4.054,.162],[4.079,.092]],28)
        drum('blue',0,3.509,0,.27,.078,28)
        drum('iron',0,4.119,0,.106,.112,14)
        rod('brass',[-.154,4.161,0],[.154,4.161,0],.053,8)
        for(const y of [2.203,3.781]) {
          drum('rubber',0,y,0,.281,.129,28)
          drum('steel',0,y,0,.289,.07,28)
        }
        if(!low) {
          text('P'+(i+2),0,3.178,.272,.312,.186,'gun',.272)
          box('graphite',0,2.203,.288,.141,.115,.063,.012)
          rod('steel',[0,2.203,.317],[0,2.203,.352],.034,6)
        }
      })
      rod('brass',[-.814,4.161,2.04],[.814,4.161,2.04],.031,10)
    } else {
      box('slate',0,3.012,1.979,1.65,2.331,.598,.09)
      box('gun',0,3.021,2.283,1.518,2.181,.149,.053)
      box('fog',0,3.041,2.378,1.435,2.035,.091,.042)
      for(const j of both) {
        box('graphite',j*.326,3.309,2.443,.576,1.174,.043,.017)
        const fins=low?7:14
        for(let f=0;f<fins;f++) box('iron',j*.326,2.782+f*1.041/(fins-1),2.504,.515,.042,.179,.01)
        for(const y of [2.231,3.917]) rod('steel',[j*.647,y,2.406],[j*.647,y,2.471],.041,6)
      }
      box('gun',0,2.376,2.438,1.119,.407,.046,.015)
      text('HV',-.331,2.376,2.467,.311,.193,'yellow')
      for(let m=0;m<6;m++) slash('yellow',m*.088,2.376,2.467,.049,.205,.077)
    }
    // External guards and the inspection valve on the forward shoulder.
    for(const y of [2.172,4.038]) cable('ochre',.043,[[-.891,y,2.214],[-.97,y,2.563],
      [-.834,y,2.704],[.834,y,2.704],[.97,y,2.563],[.891,y,2.214]],21,9)
    forward(-s*1.094,3.37,1.293,()=>{
      drum('slate',0,.259,0,.215,.548,20,.037)
      drum('brass',0,.558,0,.161,.132,8)
      drum('steel',0,.669,0,.059,.16,16)
      drum('red',0,.757,0,.096,.114,16)
      hoop('red',0,.757,0,.238,.032,28)
      around(4,0,.757,()=>rod('red',[0,0,.068],[0,0,.229],.022,8))
      if(!low) drum('chrome',0,.836,0,.049,.054,6)
    })
    for(let j=0;j<(low?1:3);j++) {
      const x=s*(.47+j*.152)
      const path=[[x,1.683,2.224],[x,1.454,2.281],[x+s*.132,1.203+j*.064,2.402],
        [s*(1.37+j*.084),1.35+j*.089,2.342],[s*(1.683+j*.081),2.573,2.175],
        [s*(1.649+j*.04),3.361+j*.255,1.861],[s*1.206,4.034+j*.15,1.365]]
      cable(['hose','rubber','cord'][j],j===2 ? .043 : .068,path,32,9)
      drum('brass',x,1.616,2.224,.09,.15,8)
      if(!low) {
        drum('iron',x,1.504,2.25,.082,.063,12)
        rod('graphite',[s*1.201,4.034+j*.15,1.211],[s*1.201,4.034+j*.15,1.433],.101,10)
      }
    }
  })
  frame(0,0,0,PI,()=>{
    box('slate',0,3.298,1.711,1.797,2.168,.394,.109)
    box('rubber',0,3.312,1.893,1.637,2.022,.145,.041)
    box('white',0,3.311,1.995,1.546,1.935,.107,.039)
    for(const i of both) {
      for(const y of [2.613,3.894]) {
        box('iron',i*.766,y,2.06,.206,.105,.098,.02)
        drum('steel',i*.822,y,2.087,.056,.184,10)
      }
      cable('ochre',.049,[[i*.321,1.028,2.14],[i*.321,1.289,2.334],
        [i*.321,5.881,2.334],[i*.321,6.59,2.322],[i*.321,6.635,2.064],
        [i*.321,6.013,2.026]],34,9)
      for(const y of [1.539,3.876,5.795]) rod('iron',[i*.321,y,1.707],[i*.321,y,2.359],.052)
      if(!low) {
        for(let j=0;j<6;j++) slash('oxide',i*.605,2.68+j*.235,2.054,.051,.156,-.066)
        for(let j=0;j<2;j++) {
          const x=i*(1.016+j*.183)
          cable(j?'steel':'rubber',j ? .041 : .079,[[x,1.358,1.588],[x,1.61,1.868],
            [x,4.605,1.856],[x*.74,5.481,1.814],[x*.74,6.01,1.639]],25,9)
          for(const y of [2.383,3.819,4.593]) box('iron',x,y,1.631,.134,.084,.709,.012)
        }
      }
    }
    for(let j=0;j<16;j++) rod('steel',[-.324,1.36+j*.292,2.341],[.324,1.36+j*.292,2.341],.031,10)
  })
}

function gantry(k) {
  const {low,around,rod,drum,frame,forward,box,hoop,turn,cable,ball,bolts}=k
  // Octagonal grab rail with a break for the rear ladder.
  around(8,0,0,i=>{
    const rad=2.313, l=rad*Math.tan(PI/8)
    box('graphite',0,5.953,rad,2*l,.154,.17,.024)
    box('iron',0,6.055,rad-.14,2*l-.109,.071,.489,.013)
    if(!low) for(let j=-5;j<=5;j++)
      box('slate',j*.161,6.1,rad-.141,.063,.025,.422)
    if(i!==4) {
      for(const y of [6.395,6.738]) rod('ochre',[-l,y,rad],[l,y,rad],y>6.5 ? .035 : .022,10)
    } else for(const s of both) {
      rod('ochre',[s*l,6.738,rad],[s*.323,6.738,rad],.035,10)
      rod('ochre',[s*.323,6.738,rad],[s*.323,6.563,rad],.035,10)
    }
    rod('iron',[l,5.934,rad],[l,6.762,rad],.041,12)
    drum('ochre',l,6.129,rad,.058,.166,12)
    box('slate',l,5.936,rad,.194,.211,.224,.028)
    if(i%2===0) {
      for(const s of both) {
        const x=s*.753
        rod('graphite',[x,5.956,rad],[x,5.867,rad+.417],.06,10)
        box('gun',x,5.82,rad+.479,.48,.209,.346,.039)
        box('steel',x,5.802,rad+.652,.421,.146,.034,.012)
        box('whiteLed',x,5.803,rad+.674,.39,.104,.027)
        box('whiteLed',x,5.71,rad+.462,.372,.035,.251)
        if(!low) for(const j of [-1,0,1]) box('iron',x+j*.099,5.811,rad+.689,.014,.148,.013)
      }
    } else if(!low) {
      box('gun',0,5.967,rad+.083,.606,.124,.076,.018)
      box('led',0,5.969,rad+.125,.521,.067,.026)
      for(let j=-3;j<=3;j++) box('iron',j*.069,5.969,rad+.143,.013,.081,.019)
    }
  })
  drum('graphite',0,6.645,0,.757,.203,48,.044)
  drum('steel',0,6.759,0,.68,.076,48,.013)
  drum('oxide',0,6.838,0,.563,.12,40,.028)
  bolts(16,.62,6.81,.038,'gun')
  for(const x of both) {
    forward(x*.359,7.004,0,()=>hoop('ochre',0,0,0,.154,.045,24))
    box('iron',x*.359,6.896,0,.207,.185,.157,.024)
  }
  // Triangular acoustic relay mast, stiffened to the rail hardpoints.
  frame(-1.126,0,-.626,0,()=>{
    drum('slate',0,6.431,0,.435,.431,20,.037)
    drum('ochre',0,6.698,0,.368,.144,20)
    drum('gun',0,7.833,0,.097,2.241,16)
    around(3,0,0,i=>{
      rod('iron',[0,6.757,.294],[0,8.942,.143],.043,10)
      for(let j=0;j<5;j++) {
        const y=6.764+.426*j, r=.294-j*.03, r2=r-.03
        const a=[0,y,r],b=[sin(TAU/3)*r2,y+.426,-.5*r2]
        if(j&1) {a[1]+=.426; a[2]=r2; b[1]-=.426;b[0]=sin(TAU/3)*r;b[2]=-.5*r}
        rod('steel',a,b,.026,8)
      }
    })
    drum('white',0,7.855,0,.23,.18,16)
    drum('red',0,8.55,0,.191,.119,16)
    turn('iron',0,0,[[8.87,.204],[8.963,.237],[9.043,.245],[9.124,.169],[9.222,.169]],24)
    drum('yellow',0,9.237,0,.248,.145,24,.022)
    drum('rubber',0,9.335,0,.216,.061,24)
    drum('beacon',0,9.515,0,.169,.364,32,.037)
    drum('iron',0,9.723,0,.236,.082,24,.015)
    ball('ochre',0,9.765,0,.198,.062,20,6)
    around(6,.202,9.519,()=>drum('steel',0,0,0,.013,.39,6))
    if(!low) {
      for(const h of [9.428,9.49,9.552,9.614]) drum('iron',0,h,0,.172,.012,28)
      cable('cord',.029,[[.417,6.359,.41],[.326,6.966,.183],[.168,7.783,.195],
        [.127,8.745,.11],[.094,9.122,.081]],24,7)
    }
  })
  for(const [x,z] of [[-2.313,.959],[.959,-2.313],[-.959,-2.313]]) {
    rod('steel',[x,6.056,z],[-1.126,8.549,-.626],.016,7)
    rod('iron',[x,6.014,z],[x,6.287,z],.061,8)
  }
  // Swivel plinth opposite the relay.
  turn('iron',1.272,.399,[[6.155,.398],[6.509,.398],[6.646,.257],[7.095,.257],[7.112,.304],[7.251,.304]],28)
  drum('white',1.272,6.85,.399,.263,.132,28)
  drum('gun',1.272,7.281,.399,.259,.076,28)
  for(const x of [-.579,.579]) {
    drum('slate',x,6.361,1.42,.131,.461,16)
    drum('brass',x,6.62,1.42,.115,.116,12)
    turn('white',x,1.42,[[6.645,.058],[7.364,.048],[7.683,.018]],12)
    ball('iron',x,7.69,1.42,.036,.039,10,5)
  }
}

function closeFittings(k) {
  const {low,around,frame,box,forward,drum,rod,cable,slash,chip,text,hoop}=k
  // A live gauge and a fibre patch panel flank the observation window.
  for(const s of both) frame(0,0,0,.782*s,()=>{
    box('gun',0,3.719,1.759,.468,.895,.161,.046)
    box('iron',0,3.716,1.856,.412,.826,.083,.022)
    if(s<0) {
      gauge(k,0,3.898,1.895,.171)
      box('graphite',0,3.528,1.914,.292,.246,.062,.014)
      text('MPA',0,3.557,1.953,.196,.092)
      for(let i=0;i<3;i++) box(i===0?'orangeLed':'led',(i-1)*.071,3.463,1.952,.05,.023,.021)
    } else {
      box('gun',0,3.97,1.909,.352,.242,.068,.017)
      text('TX',0,4.008,1.947,.186,.094)
      for(let j=0;j<5;j++) box(j<2?'led':'iron',(j-2)*.055,3.917,1.951,.031,.052,.024)
      for(let j=0;j<2;j++) for(const a of both) {
        const x=a*.096, y=3.478+j*.226
        forward(x,y,1.88,()=>{
          drum('gun',0,.069,0,.086,.111,12)
          drum('steel',0,.127,0,.073,.046,8)
          drum('rubber',0,.174,0,.048,.071,12)
        })
        if(!j) cable(a===1?'cord':'rubber',.029,[[x,y,2.068],[x*1.5,y,2.186],
          [x*1.71,y+.109,2.24],[x*1.5,y+.226,2.186],[x,y+.226,2.068]],15)
      }
    }
    if(!low) {
      for(const a of both) for(const b of both)
        rod('chrome',[a*.171,3.716+b*.362,1.893],[a*.171,3.716+b*.362,1.924],.021,6)
      for(const j of [0,1]) {
        const x=(j-.5)*.173
        drum('brass',x,3.225,1.804,.067,.135,8)
        cable(j?'rubber':'hose',.038,[[x,3.227,1.804],[x,3.025,1.91],[x+s*.241,2.672,1.927],
          [x+s*.28,2.406,1.824],[x+s*.261,2.32,1.596]],20)
      }
    }
  })
  // Two-stage load distribution on the upper frame and cable strain relief.
  around(4,0,0,i=>{
    for(const s of both) {
      rod('iron',[s*1.609,5.867,1.609],[s*.813,5.871,1.252],.064,10)
      rod('slate',[s*1.65,5.373,1.65],[s*.837,5.919,2.259],.056,12)
      if(!low) {
        rod('steel',[s*1.745,4.823,1.745],[s*1.636,5.984,1.16],.034,10)
        cable('rubber',.038,[[s*1.641,5.796,1.62],[s*1.217,5.736,1.932],
          [s*.807,5.801,2.01],[s*.753,5.879,2.641]],16)
        box('iron',s*.852,5.89,2.269,.167,.186,.211,.023)
      }
    }
    if(i===2) return
    box('gun',0,.833,2.23,1.086,.239,.039,.012)
    for(let j=-4;j<=4;j++) slash('ochre',j*.111,.833,2.253,.059,.159,.075)
  })
  if(low) return
  // Captive quarter-turn latch, hand grips and the external retainer.
  forward(0,3.385,1.45,()=>{
    around(4,.87,.521,()=>{
      box('iron',0,0,0,.313,.119,.139,.013)
      for(const s of both) drum('gun',s*.102,.074,0,.036,.058,6)
      rod('chrome',[-.161,.042,.069],[.161,.042,.069],.039,10)
      box('ochre',0,.111,.021,.091,.064,.226,.014)
    })
    hoop('brass',0,.673,0,.567,.011,68)
    // Index engravings just inboard of the flange bolts.
    around(72,.674,.566,i=>{
      box(i%6===0?'white':'steel',0,0,0,.01,.019,i%6===0 ? .039 : .021)
    })
  })
  for(const s of both) frame(0,0,0,s*.587,()=>{
    cable('ochre',.039,[[0,3.622,1.712],[0,3.597,1.969],[0,3.538,2.032],
      [0,3.039,2.032],[0,2.971,1.969],[0,2.971,1.703]],19,9)
    for(const y of [2.971,3.622]) forward(0,y,1.707,()=>{
      drum('iron',0,.069,0,.106,.106,18,.014)
      drum('steel',0,.135,0,.06,.063,8)
    })
  })
  // Copper bonding straps and captive fasteners over the gasket joints.
  around(8,0,0,i=>{
    const y=i%2===0?4.577:1.935
    box('graphite',0,y,1.792,.152,.486,.089,.012)
    box('brass',0,y,1.854,.097,.446,.048,.008)
    for(const s of both) rod('steel',[0,y+s*.18,1.872],[0,y+s*.18,1.911],.028,6)
  },.937)
  // Marine abrasion concentrates near the bolted sleeve and mud line.
  const random=randomSource(3671)
  for(let i=0;i<157;i++) frame(0,0,0,random()*TAU,()=>{
    const y=[2.082,2.241,4.28,4.748,5.51,2.977][i%6]
    const r=(i%6===3||i%6===4)?1.762:1.746
    const scale=.009+.035*random()**2
    for(let j=0;j<6;j++) {
      const x=(random()-.5)*.187,dy=(random()-.5)*.091
      chip(j===0?'iron':j===1?'brass':j===2?'slate':'graphite',x,y+dy,r+.0004*j,
        scale*(.23+random()),scale*(.13+random()*.42))
    }
    if(i%4===0) chip('iron',0,y-.036,r+.0022,.006,.127)
  })
  around(4,0,0,()=>{
    frame(0,0,0,-.275,()=>{
      box('gun',0,2.379,1.749,.388,.129,.025,.007)
      text('! HP',0,2.38,1.766,.303,.088,'yellow')
    })
  })
}

function surveyingHead(k,variant) {
  const {low,box,rod,drum,forward,turn,ball,around,hoop,cable,bolts}=k
  drum('ochre',0,.063,0,.335,.142,24,.023)
  box('graphite',0,.212,0,.481,.213,.422,.037)
  if(variant===0) {
    // Paired imaging sonar heads with a recessed transducer face.
    for(const s of both) {
      box('iron',s*.311,.366,0,.147,.224,.271,.026)
      forward(s*.324,.615,0,()=>{
        turn('white',0,0,[[-.428,.159],[-.32,.232],[-.122,.232],[.133,.232],[.312,.279]],28)
        drum('graphite',0,.341,0,.281,.098,28,.013)
        drum('black',0,.39,0,.226,.041,24)
        drum('glass',0,.414,0,.184,.032,24)
        bolts(8,.25,.391,.021)
        if(!low) hoop('steel',0,.437,0,.168,.009,24)
      })
    }
    box('gun',0,.881,0,1.185,.079,.58,.027)
    box('led',0,.887,.3,.291,.039,.025)
  } else if(variant===1) {
    // Open-path current meter with opposed acoustic elements.
    drum('white',0,.528,0,.14,.619,20,.021)
    drum('graphite',0,.84,0,.23,.133,24)
    around(4,0,0,()=>{
      rod('iron',[0,.837,.166],[0,1.042,.557],.049)
      rod('ochre',[0,1.009,.511],[0,1.32,.511],.049)
      rod('rubber',[0,1.29,.582],[0,1.29,.413],.086,14)
      rod('steel',[0,1.29,.427],[0,1.29,.404],.065,12)
    },PI/4)
    drum('led',0,.707,0,.149,.068,20)
  } else {
    box('white',0,.529,0,.645,.492,.507,.062)
    for(const x of [-.304,0,.304]) {
      forward(x,.583,.251,()=>{
        drum('graphite',0,.124,0,.138,.297,20,.025)
        drum('steel',0,.272,0,.147,.063,20)
        ball(x?'glass':'led',0,.303,0,.112,.047,20,6)
      })
    }
    for(const s of both) {
      rod('iron',[s*.213,.639,0],[s*.624,.97,0],.045,12)
      box('ochre',s*.582,.99,0,.237,.164,.371,.036)
      box('whiteLed',s*.582,.991,.188,.188,.118,.036,.012)
      cable('rubber',.031,[[s*.582,.99,-.169],[s*.509,.813,-.322],[s*.216,.416,-.203]],12)
    }
  }
}

/** Seafloor observatory, id 1–36. Call group.userData.tick(seconds, repaired). */
export function station(id,low=false) {
  const root=new T.Group(), swivel=new T.Group()
  root.name='OBS '+number(id)
  const {mat,halo}=lighting(root,[-1.126,9.515,-.626],2.95)
  const finishes=[0xed6723,0xf68e2b,0xeb4d22,0xed7622,0xd95126,0xff8124]
  mat.hull=mat.enamel.clone()
  mat.hull.color.setHex(finishes[Math.floor((id-1)/6)])
  mount(root,mat,low,'observatory',kit=>{
    foundation(kit)
    pressureHull(kit)
    objective(kit)
    serviceBays(kit)
    gantry(kit)
    closeFittings(kit)
  })
  mount(root,mat,low,null,({around,text,frame})=>{
    around(4,0,0,i=>{
      if(i!==2) text(number(id),0,5.107,1.772,1.127,.854,'gun',1.772)
    })
    frame(0,0,0,PI,()=>text(number(id),0,5.09,1.77,.48,.422,'gun',1.77))
  })
  swivel.position.set(1.272,7.313,.399)
  swivel.name='Pan unit'
  const type=(id-1)%3
  mount(swivel,mat,low,'survey-'+type,k=>surveyingHead(k,type))
  root.add(swivel)
  // One practical at the service face, set clear of the hull. On the mobile
  // tier the lights are entirely emissive and use the scene's own exposure.
  const light=low?null:new T.PointLight(0xffd6a0,9,7,2)
  if(light) {
    light.name='Service flood'
    light.position.set(-.41,5.474,3.036)
    root.add(light)
  }
  const phase=id*2.39996323
  let started=null
  root.userData.tick=(t,on=false)=>{
    const time=t+phase, cycle=time%2.55
    if(!on) started=null
    else if(started===null||started>t) started=t
    const pulse=on ? .5+.5*cos(time*2.85)
      : Math.exp(-188*(cycle-.21)**2)+.79*Math.exp(-188*(cycle-.54)**2)
    mat.flash.color.setHex(on?0x61ffdb:0xff5217).multiplyScalar((on?3.2:1.52)+pulse*8.3)
    mat.state.color.setHex(on?0x69ffe0:0xff7f31).multiplyScalar(on?3.3:1.2+pulse*2.7)
    halo.material.color.copy(mat.flash.color)
    halo.material.opacity=.46+.29*pulse
    if(light) {
      light.color.setHex(on?0xd1f5ff:0xffc08b)
      light.intensity=on?17:8.7+pulse*2
    }
    const run=on?t-started:0
    swivel.rotation.y=.69*sin(phase)+1.46*sin(run*.498)*clamp(run*1.3)
  }
  root.userData.tick(0,false)
  return root
}

// Bottom landers use the same acoustic release, low centre of gravity
// and interchangeable wet connectors. All lights on them are emissive.
function probeBase(k,paint) {
  const {low,drum,turn,around,rod,box,bolts,frame}=k
  drum('graphite',0,.351,0,.541,.128,12,.021)
  drum('iron',0,.425,0,.509,.057,24)
  drum('gun',0,.272,0,.346,.095,16)
  turn('iron',0,0,[[.025,.124],[.086,.164],[.136,.105],[.249,.105]],12)
  bolts(12,.467,.458,.022,'gun')
  around(4,0,0,()=>{
    turn('gun',0,.609,[[0,.152],[.031,.162],[.048,.162],[.086,.109]],10)
    drum('steel',0,.108,.609,.077,.093,10)
    box(paint,0,.18,.604,.177,.11,.172,.021)
    rod('iron',[0,.174,.611],[0,.366,.452],.069,10)
    rod('graphite',[0,.157,.575],[0,.284,.278],.042,8)
    if(!low) {
      rod('steel',[-.114,.179,.608],[.114,.179,.608],.033,6)
      frame(0,0,.609,0,()=>bolts(4,.123,.059,.017,'iron',PI/4))
    }
  },PI/4)
}
function beacon(k,y,x=0,z=0) {
  const {drum,ball,around,frame,low}=k
  frame(x,y,z,0,()=>{
    drum('graphite',0,-.133,0,.123,.114,20,.017)
    drum('steel',0,-.072,0,.138,.034,20)
    drum('beacon',0,0,0,.105,.145,24,.012)
    ball('iron',0,.083,0,.128,.046,20,6)
    if(!low) {
      around(4,.121,0,()=>drum('iron',0,0,0,.011,.151,7),PI/4)
      drum('steel',0,-.124,0,.128,.015,20)
    }
  })
}
function release(k,x,y,z,paint='ochre') {
  const {forward,hoop,box,rod}=k
  box('iron',x,y+.048,z,.25,.123,.129,.019)
  forward(x,y+.192,z,()=>hoop(paint,0,0,0,.137,.032,24))
  rod('chrome',[x,y+.082,z-.084],[x,y+.082,z+.084],.029,6)
}
function gauge(k,x,y,z,r) {
  const {forward,drum,around,box,rod,low}=k
  forward(x,y,z,()=>{
    drum('graphite',0,.018,0,r,.073,20)
    drum('steel',0,.061,0,r*.93,.037,24)
    drum('white',0,.082,0,r*.79,.012,24)
    if(!low) {
      around(16,r*.613,.092,i=>box(i>4&&i<8?'red':'gun',0,0,0,r*.067,.004,r*.154))
      rod('red',[-.013,.096,.007],[r*.465,.096,-r*.271],.008,6)
      drum('gun',0,.099,0,.014,.015,10)
    }
  })
}
function tag(k,label,y,z,paint='white') {
  const {box,rod,low,text,slash}=k
  box('iron',0,y,z-.045,.611,.389,.091,.031)
  box(paint,0,y,z+.01,.562,.341,.026,.012)
  text(label,0,y+.102,z+.028,.444,.088,'gun')
  if(!low) {
    for(const s of both) for(const t of both)
      rod('steel',[s*.256,y+t*.146,z+.021],[s*.256,y+t*.146,z+.033],.014,6)
    for(const s of both) for(let i=0;i<3;i++) slash('gun',s*(.166+i*.03),y-.047,z+.026,.019,.107,.026)
  }
}

// Six individual sample bottles, spring caps, closing lanyards, lower
// drain taps, conductivity cell and a trigger carousel above the cage.
function sampler(k) {
  const {low,around,box,turn,rod,hoop,drum,cable,bolts,frame,text}=k
  probeBase(k,'ochre')
  drum('blue',0,.58,0,.346,.284,24,.034)
  drum('graphite',0,1.551,0,.176,1.823,20)
  drum('iron',0,1.551,0,.18,.183,20)
  around(3,0,0,i=>{
    box('iron',0,.546,.508,.102,.109,.333,.013)
    rod('steel',[0,.519,.645],[0,2.355,.645],.039,12)
    rod('iron',[0,2.332,.642],[0,2.645,.295],.044,10)
    rod('ochre',[0,2.632,.309],[0,2.714,.134],.045,10)
    for(const y of [.609,2.304]) drum('ochre',0,y,.645,.064,.172,14,.009)
    if(!low) {
      for(const y of [.898,1.966]) box('iron',0,y,.645,.114,.078,.113,.012)
      if(i===1) cable('cord',.022,[[0,.519,.462],[0,.722,.599],[0,1.455,.68],[0,2.25,.608],[0,2.45,.251]],20,6)
    }
  },PI/3)
  for(const y of [.604,2.34]) {
    hoop('ochre',0,y,0,.646,.041,36)
    drum('iron',0,y,0,.318,.103,24)
  }
  around(6,0,0,i=>{
    for(const y of [.816,2.097]) {
      box('graphite',0,y,.279,.129,.092,.329,.012)
      drum('iron',0,y,.407,.157,.068,18)
    }
    turn(i%3?'white':'fog',0,.407,[[.75,.118],[.777,.146],[.852,.146,.73],
      [1.023,.146],[1.891,.146],[2.092,.146,.69],[2.15,.146],[2.166,.123]],20)
    for(const y of [.723,2.191]) {
      drum('gun',0,y,.407,.151,.093,18,.013)
      drum('blue',0,y,.407,.157,.039,18)
    }
    drum('ochre',0,1.971,.407,.149,.046,20)
    drum('steel',0,2.27,.407,.048,.117,10)
    rod('brass',[0,.964,.543],[0,.964,.604],.033,8)
    rod('gun',[0,.922,.606],[0,1.023,.606],.021,8)
    rod('rubber',[0,2.284,.408],[0,2.542,.174],.014,7)
    if(!low) {
      text('0'+(i+1),0,1.844,.558,.178,.122,'gun',.151)
      for(let j=0;j<10;j++) box('slate',-.024,1.104+j*.06,.554,j%5 ? .042 : .087,.009,.007)
      cable('rubber',.015,[[.124,.722,.492],[.15,.875,.481],[.164,1.563,.48],[.136,2.043,.476],[.111,2.204,.498]],15,6)
      box('iron',.134,2.181,.455,.061,.121,.089,.008)
    }
    rod('iron',[0,.592,.212],[0,.616,.639],.028,8)
    rod('chrome',[0,2.336,.231],[0,2.336,.647],.026,8)
  })
  drum('gun',0,2.496,0,.212,.191,20,.019)
  drum('ochre',0,2.601,0,.248,.062,20)
  bolts(8,.192,2.638,.021)
  drum('iron',0,2.69,0,.165,.154,20)
  beacon(k,2.868)
  tag(k,'REEF',1.567,.646)
  for(const s of both) rod('iron',[s*.213,1.566,.593],[s*.335,1.566,.337],.031,8)
  box('gun',0,.51,.463,.301,.14,.174,.023)
  box('led',0,.516,.558,.196,.047,.021)
  if(!low) {
    // The external conductivity cell and the pump share a vertical rail.
    frame(0,0,0,PI,()=>{
      drum('graphite',0,1.297,.635,.076,.967,16,.018)
      drum('iron',0,1.541,.635,.089,.409,16,.016)
      drum('yellow',0,1.679,.635,.092,.044,16)
      for(const y of [.873,1.803]) drum('brass',0,y,.635,.081,.099,10)
      cable('hose',.024,[[0,1.844,.635],[.035,2.009,.661],[.142,2.072,.551],
        [.226,2.106,.426],[.226,2.292,.334]],13,7)
      text('CT',0,1.538,.73,.116,.083,'gun',.095)
    })
    around(3,0,0,()=>{
      box('graphite',0,2.317,.658,.123,.173,.11,.016)
      box('led',0,2.317,.717,.062,.104,.019)
    },PI/3)
  }
}

// Suspended acoustic elements on a three-level staggered array. Leads
// return to the rear of the oil-filled preamplifier below the mast.
function hydrophones(k) {
  const {low,frame,turn,rod,box,drum,cable,bolts,ball,around,forward,text}=k
  probeBase(k,'yellow')
  turn('yellow',0,0,[[.421,.334],[.453,.413],[.534,.413],[.596,.368],[1.073,.368],
    [1.156,.335],[1.218,.227]],32)
  for(const y of [.516,1.036,1.114]) drum('gun',0,y,0,y<=.6 ? .422 : .376,.058,32)
  bolts(12,.385,.556,.026)
  tag(k,'HYDRO',.791,.431)
  for(const s of both) frame(0,0,0,s*1.546,()=>{
    text('RX',0,.84,.376,.286,.193,'gun',.376)
    if(!low) {
      for(let j=-3;j<=3;j++) frame(0,0,0,j*.105,()=>{
        box('gun',0,.678,.37,.023,.047+.077*cos(j*.89)**2,.011)
      })
    }
  })
  drum('graphite',0,2.166,0,.102,1.962,18)
  rod('rubber',[0,1.161,-.139],[0,3.182,-.139],.029)
  frame(0,0,0,PI,()=>{
    forward(0,.883,.346,()=>{
      drum('iron',0,.081,0,.107,.192,12)
      drum('brass',0,.189,0,.068,.078,8)
    })
    cable('hose',.036,[[0,.883,.559],[0,.959,.616],[0,1.171,.614],[0,1.299,.25],[0,1.524,.141]],16,8)
  })
  around(3,0,0,()=>{
    rod('iron',[0,1.083,.341],[0,1.532,.114],.032,9)
    drum('steel',0,1.117,.338,.059,.077,10)
  })
  for(let j=0;j<3;j++) frame(0,1.834+j*.568,0,[0,.716,-.716][j],()=>{
    drum('yellow',0,0,0,.158,.164,20,.018)
    drum('steel',0,.117,0,.125,.069,16)
    for(const s of both) {
      rod('iron',[s*.104,0,0],[s*.634,0,0],.046,12)
      rod('graphite',[s*.117,-.171,0],[s*.418,-.019,0],.024,8)
      if(!low) {
        rod('steel',[s*.214,0,0],[s*.274,0,0],.059,10)
        rod('yellow',[s*.426,0,0],[s*.483,0,0],.056,10)
        rod('brass',[s*.048,.046,-.035],[s*.07,.046,-.148],.033,8)
      }
      frame(s*.563,0,0,0,()=>{
        drum('slate',0,-.016,0,.087,.122,14)
        drum('brass',0,-.106,0,.059,.065,12)
        turn('rubber',0,0,[[-.426,.02],[-.411,.076],[-.369,.113],[-.323,.125],[-.216,.125],[-.163,.102],[-.13,.062]],20)
        drum('steel',0,-.222,0,.128,.027,20)
        drum('yellow',0,-.34,0,.126,.024,20)
        if(!low) {
          drum('gun',0,.069,0,.056,.062,8)
          drum('iron',0,-.182,0,.118,.021,18)
          around(4,.121,-.286,()=>box('hose',0,0,0,.047,.087,.013,.004))
        }
      })
      cable('hose',.018,[[s*.563,.081,0],[s*.529,.159,0],[s*.318,.076,-.046],
        [s*.195,.011,-.097],[s*.053,.054,-.139]],16,7)
    }
  })
  drum('iron',0,3.165,0,.116,.198,16)
  ball('yellow',0,3.388,0,.268,.267,28,12)
  drum('gun',0,3.381,0,.273,.083,28)
  drum('led',0,3.386,0,.277,.032,28)
  drum('iron',0,3.616,0,.155,.094,16)
  beacon(k,3.808)
}

// Clamped supply cases between twin regulator bottles.
function supplies(k) {
  const {low,frame,turn,box,drum,cable,rod,slash,text,forward}=k
  probeBase(k,'blue')
  box('iron',0,.474,0,1.077,.143,.831,.044)
  for(const s of both) {
    frame(s*.511,0,0,0,()=>{
      box('graphite',0,.564,0,.244,.111,.527,.027)
      turn('white',0,0,[[.548,.115],[.62,.154],[.772,.154,.79],[1.061,.154],
        [1.867,.154],[2.029,.154,.67],[2.156,.154],[2.23,.113],[2.27,.061]],24)
      drum('blue',0,1.763,0,.159,.294,24)
      drum('yellow',0,2.088,0,.158,.055,24)
      drum('brass',0,2.312,0,.075,.118,10)
      rod('iron',[0,2.339,-.17],[0,2.339,.189],.044,10)
      forward(0,2.339,.184,()=>{
        drum('red',0,.019,0,.096,.052,12,.011)
        drum('steel',0,.058,0,.029,.039,6)
      })
      for(const y of [.793,1.99]) {
        drum('gun',0,y,0,.167,.11,20)
        drum('steel',0,y,0,.174,.056,20)
        box('slate',-s*.117,y,0,.196,.135,.374,.023)
      }
      cable('hose',.035,[[0,2.339,-.149],[0,2.35,-.329],[-s*.146,2.282,-.49],
        [-s*.344,1.928,-.446],[-s*.35,1.653,-.319]],19,8)
    })
    for(const f of both) box('iron',s*.409,1.378,f*.352,.071,1.714,.093,.016)
  }
  for(let j=0;j<2;j++) frame(0,.527+j*.827,0,0,()=>{
    const paint=j?'white':'blue'
    box(paint,0,.39,0,.749,.744,.72,.067)
    box('graphite',0,.64,0,.791,.079,.751,.025)
    box(paint,0,.747,0,.783,.132,.744,.032)
    for(const s of both) {
      const x=.256*s
      box('iron',x,.596,.382,.104,.289,.046,.015)
      box('gun',x,.563,.413,.087,.154,.036,.013)
      box('chrome',x,.592,.441,.061,.12,.019,.008)
      box('ochre',x,.671,.436,.079,.045,.036,.008)
      if(!low) {
        rod('steel',[x,.484,.406],[x,.484,.423],.019,6)
        for(const y of [.159,.354,.572]) {
          box(paint,s*.347,y,-.179,.091,.087,.242,.014)
          box(paint,s*.347,y,.179,.091,.087,.242,.014)
        }
        box('iron',x,.731,-.387,.149,.122,.076,.016)
        rod('chrome',[x-.091,.728,-.414],[x+.091,.728,-.414],.025,8)
      }
    }
    if(j) {
      box('blue',0,.32,.371,.39,.389,.043,.019)
      slash('white',0,.32,.395,.24,.086)
      slash('white',0,.32,.396,.086,.241)
    } else {
      box('gun',0,.265,.359,.591,.281,.036,.014)
      text('SUPPLY',0,.32,.382,.407,.084)
      for(const s of both) text('^',s*.237,.224,.382,.083,.131,'yellow')
    }
    for(let i=-2;i<=2;i++) box(paint,i*.131,.324,-.377,.065,.449,.068,.019)
    if(!low) frame(0,.324,-.412,PI,()=>{
      box('gun',0,0,0,.424,.231,.042,.011)
      text(j?'MED':'AIR',0,.033,.027,.244,.111)
      for(let i=0;i<16;i++) slash('white',i*.02-.15,-.057,.027,i%3 ? .006 : .015,.041)
    })
  })
  box('graphite',0,2.211,0,.926,.113,.774,.032)
  box('ochre',0,2.283,0,.753,.063,.58,.022)
  gauge(k,0,2.304,.353,.135)
  for(const f of both) cable('blue',.036,[[-.417,2.147,.332*f],[-.391,2.416,.332*f],
    [-.311,2.481,.332*f],[.311,2.481,.332*f],[.391,2.416,.332*f],[.417,2.147,.332*f]],18,9)
  for(const f of both) frame(0,0,0,f*PI/2,()=>{
    text('AIR',0,1.768,.677,.274,.141,'white',.166)
    if(!low) {
      for(const y of [.975,1.469]) drum('graphite',0,y,.511,.157,.026,24)
      cable('ochre',.025,[[-.121,1.347,.602],[-.106,1.347,.683],
        [.106,1.347,.683],[.121,1.347,.602]],12,8)
      for(const s of both) box('iron',s*.121,1.347,.599,.061,.083,.074,.01)
    }
  })
  drum('iron',0,2.432,0,.158,.241,16,.023)
  beacon(k,2.681)
  for(const s of both) box('led',s*.276,2.211,.396,.156,.046,.032)
}

// Impact-protected event recorder. Recessed orange pressure case, isolation
// bushes, wear shoes and a separate cylindrical acoustic locator.
function recorder(k) {
  const {low,box,rod,frame,drum,turn,forward,slash,text,cable,around,chip}=k
  probeBase(k,'buoy')
  for(const y of [.489,2.129]) {
    box('graphite',0,y,0,1.056,.169,.853,.042)
    box('iron',0,y+.071,0,.926,.071,.788,.027)
    for(const s of both) for(const t of both) {
      box('gun',s*.459,y,t*.366,.201,.237,.185,.027)
      drum('steel',s*.459,y+.138,t*.366,.053,.057,6)
    }
  }
  for(const s of both) for(const t of both) {
    rod('iron',[s*.46,.538,t*.376],[s*.46,2.059,t*.376],.051,12)
    drum('gun',s*.46,1.305,t*.376,.074,.793,12)
    for(const y of [.843,1.772]) drum('ochre',s*.46,y,t*.376,.087,.155,12,.013)
  }
  box('buoy',0,1.307,0,.837,1.407,.684,.102)
  for(const y of [.695,1.914]) {
    box('rubber',0,y,0,.89,.124,.718,.047)
    box('steel',0,y,0,.916,.055,.738,.02)
  }
  for(const s of both) {
    frame(0,0,s*.335,s<0?PI:0,()=>{
      box('gun',0,1.338,.011,.738,.951,.044,.024)
      box('buoy',0,1.346,.044,.679,.893,.033,.012)
      for(const y of [1.014,1.697]) {
        slash('white',0,y,.065,.566,.093)
        for(let j=-2;j<=2;j++) slash('gun',j*.107,y,.068,.062,.094,.043)
      }
      text('DATA',0,1.539,.067,.487,.167)
      text('RECORDER',0,1.399,.067,.498,.084)
      box('gun',0,1.215,.067,.441,.201,.02,.01)
      for(const a of both) for(const b of both)
        rod('chrome',[a*.297,1.34+b*.387,.058],[a*.297,1.34+b*.387,.08],.019,6)
      if(!low) {
        const random=randomSource(s+15)
        for(let j=0;j<40;j++) chip(j%2?'graphite':'steel',
          (j%3 ? .304 : -.304)+(random()-.5)*.047,.971+random()*.758,.064,
          .006+random()*.012,.014+random()*.021)
        for(const a of both) {
          box('graphite',a*.382,1.323,.014,.078,.422,.051,.014)
          box('iron',a*.382,1.318,.063,.058,.269,.074,.012)
          for(const b of both) rod('chrome',[a*.382,1.319+b*.083,.096],[a*.382,1.319+b*.083,.118],.018,6)
        }
      }
    })
    frame(s*.42,0,0,s*PI/2,()=>{
      for(let j=0;j<6;j++) box('buoy',0,.893+j*.159,0,.464,.081,.071,.018)
      box('gun',0,1.304,.042,.214,.711,.072,.011)
      for(const y of [1.033,1.572]) forward(0,y,.075,()=>{
        drum('brass',0,.029,0,.082,.071,10)
        drum('rubber',0,.08,0,.056,.058,10)
      })
      cable('hose',.036,[[0,1.033,.173],[0,1.146,.255],[0,1.474,.255],[0,1.572,.173]],14,8)
    })
    box('led',s*.3,2.111,.431,.176,.061,.021)
  }
  release(k,-.212,2.227,0,'buoy')
  turn('yellow',.224,0,[[2.207,.144],[2.508,.144],[2.562,.114]],20)
  drum('rubber',.224,2.364,0,.152,.049,20)
  if(!low) {
    frame(.224,0,0,0,()=>{
      around(6,.15,2.387,()=>box('iron',0,0,0,.023,.296,.018))
    })
    text('PING',.224,2.452,.156,.24,.084,'gun',.156)
    for(let i=-3;i<=3;i++) slash('white',i*.054,.493,.431,.029,.077,.031)
    for(const f of both) frame(0,0,0,f*PI/2,()=>{
      box('gun',0,2.127,.536,.388,.144,.035,.009)
      text('ULB',0,2.131,.558,.211,.092,'yellow')
      // Gasketed relief plugs beneath the upper and lower impact guards.
      for(const y of [.852,1.782]) for(const s of both) forward(s*.168,y,.419,()=>{
        drum('rubber',0,.034,0,.066,.046,16)
        drum('iron',0,.068,0,.053,.035,8)
        drum('brass',0,.092,0,.032,.028,8)
        drum('gun',0,.107,0,.017,.007,6)
      })
    })
  }
  beacon(k,2.699,.224)
}

// Cabled OBS. Short ground-coupled transducer at centre, protected by an open frame.
function seismometer(k){
 const {drum,ball,box,rod,cable,bolts,around,hoop,frame,text}=k
 drum('gun',0,.06,0,.64,.115,12)
 drum('iron',0,.154,0,.53,.098)
 drum('slate',0,.39,0,.44,.42,32,.04)
 drum('steel',0,.62,0,.46,.086)
 bolts(12,.396,.68,.024)
 ball('yellow',0,.682,0,.375,.26,32,10)
 for(let i of [0,1,2,3])frame(0,0,0,i*PI/2,()=>{
  box('iron',0,.108,.76,1.7,.144,.142,.029)
  box('yellow',0,1.53,.76,1.7,.104,.121,.016)
  rod('yellow',[-.75,.08,.76],[-.75,1.62,.76],.056)
  rod('steel',[-.75,1.48,.76],[-.32,.17,.76],.038)
  drum('graphite',-.75,.045,.76,.172,.083,18)
  ball('ochre',-.56,1.25,.55,.227,.216)
  hoop('gun',-.56,1.25,.55,.23,.024,24)
  if(i%2)box('slate',0,1.22,.52,.57,.4,.25,.039)
  if(!(i%2))tag(k,'OBS',1.343,.83)
 })
 cable('hose',.037,[[0,.942,0],[.17,1.06,.11],[.39,1.09,.1],[.49,1.24,.08],[.62,1.28,0]])
 rod('iron',[0,1.51,0],[0,2.25,0],.064)
 rod('steel',[-.75,1.55,0],[.75,1.55,0],.055)
 around(3,.17,1.71,()=>drum('brass',0,0,0,.038,.177))
 release(k,.4,1.57,0)
 beacon(k,2.39)
}
const instruments={
  obs:{build:seismometer,light:[0,2.39,0],color:0x6ee6fe,mark:[1.292,.86]},
  sample:{build:sampler, light:[0,2.868,0], color:0x49eeff, mark:[1.519,.675]},
  hydro:{build:hydrophones, light:[0,3.808,0], color:0x8fb9ff, mark:[.743,.46]},
  cache:{build:supplies, light:[0,2.681,0], color:0x60ffc0, mark:[.742,.383]},
  box:{build:recorder, light:[.224,2.699,0], color:0xff6126, mark:[1.215,.419]}
}

/** Recovery instrument, kind 'sample', 'hydro', 'cache' or 'box'. Same tick API. */
export function probe(kind,id,low=false) {
  const spec=instruments[kind],root=new T.Group()
  root.name=kind+' '+number(id)
  const {mat,halo}=lighting(root,spec.light,1.31)
  mount(root,mat,low,kind,spec.build)
  mount(root,mat,low,null,({text,frame})=>{
    const [y,z]=spec.mark, digits=number(id)
    const w=min(.1*digits.length,kind==='cache' ? .341 : .278)
    text(digits,0,y,z,w,.151,kind==='cache'||kind==='box'?'white':'gun')
    if(kind==='box') frame(0,0,0,PI,()=>text(digits,0,y,z,w,.151))
  })
  root.userData.tick=(t,on=false)=>{
    const a=t*3.461+id*1.687
    const flash=on ? .26+.12*sin(a*.5) : (.5+.5*cos(a))**7
    const rgb=on?0x63ffca:spec.color
    mat.flash.color.setHex(rgb).multiplyScalar(2.2+flash*6)
    mat.state.color.setHex(rgb).multiplyScalar(on?1.36:2.47+flash*1.46)
    halo.material.color.copy(mat.flash.color)
    halo.material.opacity=.49+flash*.26
  }
  root.userData.tick(0,false)
  return root
}

// Recoverable survey boat. Stern faces +Z. Length including fairing 3.8 m.
export function boat(low){
 const root=new T.Group(),mat={...materials()}
 for(const key of ['enamel','iron','seal','metal']){mat[key]=mat[key].clone();mat[key].color.setScalar(.48)}
 mount(root,mat,low,'jinghai',k=>{
  const {forward,drum,box,ball,hoop,rod,bolts,cable,around,text,frame,turn}=k
  forward(0,0,0,()=>{
   turn('white',0,0,[[-1.8,.29],[-1.66,.47],[-1.31,.697],[-.89,.775],[.63,.795],[.89,.748],[1.3,.595],[1.52,.38],[1.53,.02]],48)
   for(let z of [-1.23,-.68,.48,.78,1.19]){
    let r=z< -1?.75:z>1?.675:.819
    drum('slate',0,z,0,r,.058,48)
    hoop('steel',0,z+.027,0,r,.016)
   }
   drum('yellow',0,1.35,0,.569,.17,44,.025)
   bolts(16,.523,1.45,.028)
   ball('black',0,-1.56,0,.465,.46)
  })
  drum('ochre',0,.81,-.22,.381,.208,36,.027)
  drum('iron',0,.933,-.22,.353,.05)
  hoop('chrome',0,.952,-.22,.327,.022)
  box('yellow',0,.57,.816,.685,.612,.587,.083)
  text('JH-07',0,.69,1.114,.5,.113,'gun')
  rod('steel',[0,.88,.88],[0,1.16,.88],.041)
  drum('orangeLed',0,1.167,.88,.061,.09)
  for(let s of both){
   const x=s*.791
   box('gun',x,-.736,.12,.093,.08,3.15,.016)
   for(let z of [-1.11,.14,1.3])rod('iron',[s*.39,-.48,z],[x,-.74,z],.048)
   box('ochre',x,.13,.24,.43,.58,2.15,.102)
   for(let z of [-.57,.58,1.07])box('slate',x,.127,z,.446,.59,.088,.033)
   forward(x,.1,.9,()=>{
    drum('slate',0,.5,0,.342,.62,32,.04)
    drum('black',0,.82,0,.301,.034,32)
    hoop('yellow',0,.79,0,.344,.038)
    hoop('graphite',0,.847,0,.288,.012)
    drum('steel',0,.881,0,.085,.107,20)
   })
   rod('iron',[x,.246,-.41],[s*.45,.73,-.77],.043)
   cable('cord',.028,[[x,.33,1.25],[x,.58,.88],[s*.37,.81,.71],[s*.24,.81,.43]])
   box(s===1?'blueLed':'orangeLed',x,.43,.95,.226,.046,.066)
   ball('whiteLed',x,.25,-.94,.124)
  }
  forward(0,-.076,1.427,()=>{
   drum('gun',0,.091,0,.328,.16,40)
   hoop('blueLed',0,.165,0,.263,.016)
   drum('iron',0,.186,0,.207,.09,24)
   bolts(8,.177,.236,.019)
  })
 })
 const spinners=both.map(s=>{
  const o=new T.Group()
  o.position.set(s*.791,.1,1.753)
  mount(o,mat,low,'rotor',({forward,around,box})=>forward(0,0,0,()=>around(7,.176,0,()=>box('steel',0,0,0,.061,.029,.204,.012))))
  root.add(o)
  return o
 })
 root.userData.spin=t=>spinners.forEach((o,i)=>o.rotation.z=t*(i?1:-1))
 return root
}
