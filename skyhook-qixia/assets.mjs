// 第二版素材:读 .skb 模型和贴图,带进度。缺的文件跳过(返回 null),游戏照样能开。
import * as T from './vendor/three.webgpu.js'
const here=f=>new URL('a/'+f,import.meta.url).href
export const A={geo:{},tex:{},meta:{}}
async function inflate(url){
 const r=await fetch(url);if(!r.ok)throw Error(r.status+' '+url)
 return new Response(r.body.pipeThrough(new DecompressionStream('deflate'))).arrayBuffer()
}
function read(buf){
 const v=new DataView(buf),n=v.getUint32(4,true),head=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,8,n))),geo={}
 for(const [name,m] of Object.entries(head.meshes)){
  let o=8+n+m.off;const N=m.nv
  const take=(C,c)=>{const a=new C(buf,o,N*c);o+=a.byteLength;o+=-a.byteLength&3;return a}
  const p=take(Uint16Array,3),u=take(Uint16Array,2),q=take(Int8Array,3),c=take(Uint8Array,4),j=m.skin&&take(Uint8Array,4),w=m.skin&&take(Uint8Array,4)
  const ix=m.i32?new Uint32Array(buf,o,m.ni):new Uint16Array(buf,o,m.ni)
  const P=new Float32Array(N*3),U=new Float32Array(N*2),Q=new Int8Array(N*4),C=new Uint8Array(N*4)
  for(let k=0;k<3;k++){const lo=m.lo[k],s=Math.max(m.hi[k]-lo,1e-6)/65535;for(let i=0;i<N;i++){P[i*3+k]=lo+p[k*N+i]*s;Q[i*4+k]=q[k*N+i]}}
  for(let k=0;k<2;k++){const lo=m.u0[k],s=Math.max(m.u1[k]-lo,1e-6)/65535;for(let i=0;i<N;i++)U[i*2+k]=lo+u[k*N+i]*s}
  for(let k=0;k<4;k++)for(let i=0;i<N;i++)C[i*4+k]=c[k*N+i]
  const g=new T.BufferGeometry
  g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2))
  g.setAttribute('normal',new T.BufferAttribute(Q,4,true));g.setAttribute('col',new T.BufferAttribute(C,4,true))
  if(m.skin){
   const J=new Uint16Array(N*4),W=new Float32Array(N*4)
   for(let k=0;k<4;k++)for(let i=0;i<N;i++){J[i*4+k]=j[k*N+i];W[i*4+k]=w[k*N+i]/255}
   g.setAttribute('skinIndex',new T.BufferAttribute(J,4));g.setAttribute('skinWeight',new T.BufferAttribute(W,4))
  }
  g.setIndex(new T.BufferAttribute(new (m.i32?Uint32Array:Uint16Array)(ix),1))
  const lo=new T.Vector3(...m.lo),hi=new T.Vector3(...m.hi);g.boundingBox=new T.Box3(lo,hi);g.boundingSphere=g.boundingBox.getBoundingSphere(new T.Sphere)
  geo[name]=g
 }
 return {geo,meta:head.meta}
}
const img=new T.TextureLoader
async function tex(name,srgb,max,wrap=true){
 let t=await img.loadAsync(here(name+'.webp'))
 if(t.image.width>max){const c=document.createElement('canvas');c.width=max;c.height=Math.round(t.image.height*max/t.image.width);const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(t.image,0,0,c.width,c.height);t=new T.CanvasTexture(c)}
 t.colorSpace=srgb?T.SRGBColorSpace:T.NoColorSpace;if(wrap)t.wrapS=t.wrapT=T.RepeatWrapping
 t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.needsUpdate=true;return t
}
const models=['hero','arch','rock','tree','life']
// 名字 → [是否颜色图, 大图上限]
const pics={hero_c:1,hero_n:0,hero_m:0,arch_c:1,arch_n:0,arch_m:0,rock_c:1,rock_n:0,rockd_c:1,rockd_n:0,peak_c:1,peak_n:0,tree_c:1,tree_n:0,life_c:1,life_n:0,life_m:0}
export async function loadAssets(low,progress=()=>{}){
 // 贴图上限:平时原尺寸;手机、软件渲染、或显卡放不下 4096 的才缩小
 const cap=k=>low?(k==='arch_c'||k==='arch_n'?2048:1024):4096
 let done=0;const jobs=[],total=models.length+Object.keys(pics).length+1,tick=()=>progress(++done/total),miss=[]
 for(const m of models)jobs.push(inflate(here(m+'.skb')).then(b=>{const r=read(b);Object.assign(A.geo,r.geo);A.meta[m]=r.meta}).catch(e=>miss.push(m+':'+e.message)).then(tick))
 for(const [k,srgb] of Object.entries(pics))jobs.push(tex(k,srgb,cap(k)).then(t=>{A.tex[k]=t}).catch(()=>miss.push(k)).then(tick))
 jobs.push(inflate(here('fog.bin')).then(b=>{const s=64,t=new T.Data3DTexture(new Uint8Array(b),s,s,s);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.minFilter=t.magFilter=T.LinearFilter;t.unpackAlignment=1;t.needsUpdate=true;A.tex.fog=t}).catch(e=>miss.push('fog:'+e.message)).then(tick))
 await Promise.all(jobs);if(miss.length)console.log('素材缺:'+miss.join(' '));return A
}
