import * as T from './lib/three.module.min.js'
// Surface nets on a weathered spine. The tunnel and the small vents are real through holes.
const cache=new Map()
export function karst(level,variant){
 let key=level*4+variant
 if(cache.has(key))return cache.get(key)
 const cave=level>=2,h=[1.22,2.12,3.7,4.68][level],step=cave?.108:.091
 const nx=35,ny=Math.ceil(h/step)+12,nz=25,stride=nx*ny,count=stride*nz
 const sin=Math.sin,cos=Math.cos,hyp=Math.hypot,a=variant*2.3
 const field=new Float32Array(count),ids=new Int32Array(count).fill(-1)
 let p=[],c=[],f=[],axes=[1,nx,stride],corner=[0,1,nx,nx+1,stride,stride+1,stride+nx,stride+nx+1]
 for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  let x=(i-17)*step,y=(j-5)*step,z=(k-12)*step,t=y/h,
      u=x-.22*sin(t*6+a)-.084*sin(t*12),v=z-.084*sin(t*7),
      r=.64+.138*cos(t*11+.13)+.082*sin(t*18+a)
  let d=Math.max(hyp(u*.83,v)-r, y-h+.5*u*u+.17*sin(7*u+a),-y-.22)
  if(cave){
   let sides=hyp((Math.abs(x)-.96+.09*sin(5*t+a))*.94,v*.81)-(.32+.085*sin(8*y+x))
   d=Math.min(Math.max(d,2.12-y),Math.max(sides,y-2.75+.19*x,-.25-y),
   Math.max(hyp(x*.36,v*.81)-.47,2.1-y,y-2.76+.14*x))
   d=Math.max(d,.62-hyp(x,Math.max(0,y-1.5)))
  }
  let top=cave?2.13:0,H=h-top
  for(let m=0;m<3;m++){
   let cx=[-.26,.32,-.23][m]*(variant%2?1:-1),cy=top+H*[.31,.59,.84][m]
   d=Math.max(d,[.212,.18,.102][m]-hyp(x-cx+z*.22,(y-cy)*1.24-.21*x))
  }
  if(level)d=Math.max(d,.18-hyp(z-.07,(y-top-.47*H)*.62+x*.22))
  let n=.08*sin(9*x+1.27*sin(6*y)+a)*cos(9*z-2*y)+.062*sin(17*z+3*y+.8*sin(11*x))+.041*sin(25*x+7*z)*sin(13*y+5*z)+.026*sin(42*y+35*z-17*x)
  field[i+j*nx+k*stride]=d+n
 }
 for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
  let q=i+j*nx+k*stride,mask=0
  for(let l=0;l<8;l++)if(field[q+corner[l]]<0)mask|=1<<l
  if(mask===0||mask===255)continue
  let x=0,y=0,z=0,num=0
  for(let l=0;l<8;l++)for(let s=0;s<3;s++){
   if(l&(1<<s))continue
   let u=q+corner[l],a=field[u],b=field[u+axes[s]]
   if((a<0)==(b<0))continue
   let t=a/(a-b)
   x+=(l&1)+(s==0?t:0);y+=((l>>1)&1)+(s==1?t:0);z+=(l>>2)+(s==2?t:0);num++
  }
  let idx=ids[q]=p.length/3
  p.push((i+x/num-17)*step,(j+y/num-5)*step,(k+z/num-12)*step)
  for(let s=0;s<3;s++){
   if((field[q]<0)==(field[q+axes[s]]<0))continue
   let e=axes[(s+1)%3],b=axes[(s+2)%3]
   if(field[q]>0)[e,b]=[b,e]
   if(Math.min(ids[q-e],ids[q-b-e],ids[q-b])>=0)f.push(idx,ids[q-e],ids[q-e-b],idx,ids[q-e-b],ids[q-b])
  }
 }
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(f);geo.computeVertexNormals()
 for(let i=0;i<p.length;i+=3){
  let [x,y,z]=[p[i],p[i+1],p[i+2]],ny=geo.attributes.normal.getY(i/3)
  let b=.67+.19*ny+.11*cos(34*x+sin(7*y)+14*z)+.08*sin(17*y-21*z)
  let moss=ny>.5&&sin(x*4+y*3+a)+sin(z*7)>0
  c.push(b*(moss?.68:1),b*(moss?.89:1),b*(moss?.31:1.01))
 }
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3));geo.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2))
 cache.set(key,geo);return geo
}
