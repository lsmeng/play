// 披风:粗网格布料(21×17)+ 细网格显示(49×41,双层有厚度,竖褶只加在细网格上)。
// 坐标 = 随主角平移、不随主角转;风就是主角自己的速度。
import * as T from './vendor/three.webgpu.js'
import {texture,attribute,uv,vec2,vec3,float,mix as mixn,smoothstep,bumpMap,positionViewDirection,normalView,uniform} from './vendor/three.tsl.js'
import {clamp,mix} from './sim.mjs'
const W=20,H=16,M=W+1,NP=M*(H+1),FU=48,FV=40
const lut=(v,k,y)=>{let i=0;while(i<k.length-2&&v>k[i+1])i++;const t=clamp((v-k[i])/(k[i+1]-k[i]),0,1);return y[i]+(y[i+1]-y[i])*t}
const vk=[0,.06,.14,.28,.5,.75,1]
/** 静止形状:上沿从两肩前绕到背后。u −1..1,v 0..1 → 主角坐标 */
function still(u,v){
 const rx=lut(v,vk,[.170,.226,.268,.310,.358,.402,.432]),rz=lut(v,vk,[.140,.170,.190,.212,.240,.268,.296]),an=u*lut(v,vk,[2.18,2.06,1.78,1.52,1.44,1.42,1.42]),c=Math.cos(an)
 return [Math.sin(an)*rx,1.478-1.095*v-.03*Math.exp(-((v/.05)**2))*Math.max(0,Math.abs(u)-.55)*2,c*(c>0?rz:.10+.06*(1-v))+.012]
}
const pleat=(u,v)=>(Math.sin(u*25+1.5*Math.sin(u*5+.7))*.75+.35*Math.sin(u*43+1)+.25*Math.sin(u*11+2))*(1-.3*Math.abs(u)**3)
// 粗 → 细的 Catmull-Rom 权重
function taps(n,m){const r=[];for(let i=0;i<=m;i++){const x=i/m*n,k=Math.min(n-1,Math.floor(x)),t=x-k,a=t*t,b=a*t;r.push({k:[-1,0,1,2].map(d=>clamp(k+d,0,n)),w:[-.5*b+a-.5*t,1.5*b-2.5*a+1,-1.5*b+2*a+.5*t,.5*b-.5*a]})}return r}
const tu=taps(W,FU),tv=taps(H,FV)
// 约束:[a,b,长度,是否横向,强度]
const rest=new Float32Array(NP*3),links=[],reach=new Float32Array(NP)
for(let j=0;j<=H;j++)for(let i=0;i<=W;i++)rest.set(still(2*i/W-1,j/H),(j*M+i)*3)
const gap=(a,b)=>Math.hypot(rest[a*3]-rest[b*3],rest[a*3+1]-rest[b*3+1],rest[a*3+2]-rest[b*3+2])
for(let j=1;j<=H;j++)for(let i=0;i<=W;i++){const k=j*M+i;reach[k]=reach[k-M]*(j>1)+gap(k,k-M)
 if(j>1&&i<W)links.push([k,k+1,gap(k,k+1),1,.9]);links.push([k,k-M,gap(k,k-M),0,.95])
 if(i<W)links.push([k,k-M+1,gap(k,k-M+1),2,.35],[k+1,k-M,gap(k+1,k-M),2,.35])
 if(j>1)links.push([k,k-2*M,gap(k,k-2*M),0,.22]);if(i<W-1&&j>1)links.push([k,k+2,gap(k,k+2),1,.12])}
const LA=new Uint16Array(links.map(l=>l[0])),LB=new Uint16Array(links.map(l=>l[1])),LL=new Float32Array(links.map(l=>l[2])),LH=new Uint8Array(links.map(l=>l[3])),LK=new Float32Array(links.map(l=>l[4]))
// 羊毛织纹:256² 灰度,拿来调亮度和做凹凸
let wool
function weave(){
 if(wool)return wool
 const n=256,d=new Uint8Array(n*n*4);let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647,fz=Array.from({length:n*n},r)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const a=x/8*Math.PI,b=y/8*Math.PI,o=(Math.floor(x/8)+Math.floor(y/8))%2;const th=o?Math.abs(Math.sin(a))*(.82+.18*Math.sin(b*4+a)):Math.abs(Math.sin(b))*(.82+.18*Math.sin(a*4+b));const f=(fz[y*n+x]+fz[y*n+(x+1)%n]+fz[((y+1)%n)*n+x])/3,g=clamp(.30+.52*th+.36*(f-.5),0,1)*255,k=(y*n+x)*4;d[k]=d[k+1]=d[k+2]=g;d[k+3]=255}
 wool=new T.DataTexture(d,n,n);wool.wrapS=wool.wrapT=T.RepeatWrapping;wool.generateMipmaps=true;wool.minFilter=T.LinearMipmapLinearFilter;wool.magFilter=T.LinearFilter;wool.anisotropy=4;wool.needsUpdate=true;return wool
}
export class Cloak{
 constructor(root,ghost,dye){
  this.x=rest.slice();this.o=rest.slice();this.t=0;this.pin=new Float32Array(M*2*3)
  const n=(FU+1)*(FV+1),P=this.P=new Float32Array(n*6),Q=this.Q=new Float32Array(n*6),U=new Float32Array(n*4),S=new Float32Array(n*4),ix=[]
  this.mid=new Float32Array((H+1)*(FU+1)*3);this.f=new Float32Array(n*3);this.pl=new Float32Array(n)
  for(let j=0;j<=FV;j++)for(let i=0;i<=FU;i++){
   const k=j*(FU+1)+i,u=2*i/FU-1,v=j/FV,p=pleat(u,v);this.pl[k]=(.0045+.034*v**.75)*p*.82
   for(const s of [0,n]){U[(k+s)*2]=(u+1)/2;U[(k+s)*2+1]=1-v;S[(k+s)*2]=clamp(.80+.24*(s?-p:p),.45,1)*(.55+.45*clamp(v*9,0,1));S[(k+s)*2+1]=s?0:1}
   if(i<FU&&j<FV){const a=k,b=k+1,c=k+FU+1,d=c+1;ix.push(a,c,b,b,c,d, a+n,b+n,c+n,b+n,d+n,c+n)}
  }
  const rim=(a,b)=>ix.push(a,b,a+n,b,b+n,a+n)
  for(let i=0;i<FU;i++){rim(i,i+1);rim(FV*(FU+1)+i+1,FV*(FU+1)+i)}
  for(let j=0;j<FV;j++){rim((j+1)*(FU+1),j*(FU+1));rim(j*(FU+1)+FU,(j+1)*(FU+1)+FU)}
  const g=this.geo=new T.BufferGeometry
  g.setAttribute('position',new T.BufferAttribute(P,3).setUsage(T.DynamicDrawUsage));g.setAttribute('normal',new T.BufferAttribute(Q,3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('uv',new T.BufferAttribute(U,2));g.setAttribute('side',new T.BufferAttribute(S,2));g.setIndex(ix)
  let m
  if(ghost)m=new T.MeshBasicMaterial({color:0x77fff5,transparent:true,opacity:.295,depthWrite:false,side:T.DoubleSide})
  else{
   m=new T.MeshStandardNodeMaterial({roughness:.92,metalness:0,side:T.DoubleSide})
   this.dye=texture(dye);const s=attribute('side','vec2'),v=float(1).sub(uv().y),wv=texture(weave(),uv().mul(vec2(16,17)))
   const band=(a,b)=>smoothstep(a-.003,a,v).mul(smoothstep(b,b+.003,v).oneMinus()),gold=band(.905,.933).add(band(.958,.968)).clamp(0,1)
   // 染色图当底,压暗成羊毛色;卷纹原样保留
   const base=mixn(this.dye.rgb.mul(.95),vec3(.62,.34,.09),gold.mul(.85))
   const edge=float(1).sub(normalView.dot(positionViewDirection).abs()).pow(3)
   m.colorNode=base.mul(mixn(.62,1.14,wv.r)).mul(mixn(.55,1,s.y)).mul(mixn(.40,1,s.x)).add(base.mul(edge).mul(.55))
   m.emissiveNode=base.mul(mixn(.6,1.1,wv.r)).mul(mixn(.5,1,s.x)).mul(.26) // 逆光透红,远看也认得出人
   m.normalNode=bumpMap(wv.r,float(.35));m.roughnessNode=mixn(.94,.52,gold);m.aoNode=s.x
  }
  const o=this.mesh=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=!ghost;o.receiveShadow=!ghost;root.add(o)
 }
 color(t){if(this.dye)this.dye.value=t}
 /** pins(k,out) 给出第 0、1 行每点的位置;caps = 胶囊 [ax,ay,az,bx,by,bz,r];wind = 相对风;push = 惯性;wing = {w,ax,bk,up,c} 滑翔程度、翼面的横向/向后/向上轴和肩心 */
 step(dt,pins,caps,wind,push,wing,cut,calm,back){
  const {x,o,pin}=this,steps=cut?60:2,h=cut?1/90:dt/2,w3=wing.w
  for(let i=0;i<M*2;i++)pins(i,rest[i*3],rest[i*3+1],rest[i*3+2],pin)
  if(cut){ // 整块搬到新位置再放一会儿
   const dx=pin[M*3+30]-rest[M*3+30],dy=pin[M*3+31]-rest[M*3+31],dz=pin[M*3+32]-rest[M*3+32]
   for(let k=0;k<NP;k++){x[k*3]=rest[k*3]+dx;x[k*3+1]=rest[k*3+1]+dy;x[k*3+2]=rest[k*3+2]+dz}o.set(x)
  }
  const sp=Math.hypot(...wind),gust=calm?.35:1
  for(let s=0;s<steps;s++){
   this.t+=h;const t=this.t,f=(s+1)/steps
   for(let i=0;i<M*2*3;i++){const a=cut?pin[i]:mix(x[i],pin[i],f);o[i]=x[i];x[i]=a}
   for(let j=2;j<=H;j++)for(let i=0;i<=W;i++){
    const k=j*M+i,q=k*3,l=(i?k-1:k)*3,r=(i<W?k+1:k)*3,a=(k-M)*3,b=(j<H?k+M:k)*3
    const e0=x[r]-x[l],e1=x[r+1]-x[l+1],e2=x[r+2]-x[l+2],g0=x[b]-x[a],g1=x[b+1]-x[a+1],g2=x[b+2]-x[a+2]
    let n0=g1*e2-g2*e1,n1=g2*e0-g0*e2,n2=g0*e1-g1*e0;const nl=1/(Math.hypot(n0,n1,n2)||1);n0*=nl;n1*=nl;n2*=nl
    let v0=(x[q]-o[q])/h,v1=(x[q+1]-o[q+1])/h,v2=(x[q+2]-o[q+2])/h
    // 沿布面往下走的阵风:越往下摆越大
    const fr=j/H,ph=fr*5.2-t*(5+sp*.42),amp=sp*gust*(.10+.30*fr)
    const w0=wind[0]+amp*(.62*Math.sin(ph+i*.17+1.7*Math.sin(t*1.3))+.38*Math.sin(ph*1.7+i*.42+t*2.1)),w1=wind[1]+amp*(.70*Math.sin(ph*1.15+i*.23+2.1)+.45*Math.sin(t*2.7+i*.31)),w2=wind[2]
    const d=(w0-v0)*n0+(w1-v1)*n1+(w2-v2)*n2,F=clamp(.052*d*Math.abs(d),-130,130),ct=.34
    const ax=F*n0+ct*(w0-v0)+push[0],ay=F*n1+ct*(w1-v1)-6.4+push[1],az=F*n2+ct*(w2-v2)+push[2]
    o[q]=x[q];o[q+1]=x[q+1];o[q+2]=x[q+2]
    x[q]+=v0*h*.985+ax*h*h;x[q+1]+=v1*h*.985+ay*h*h;x[q+2]+=v2*h*.985+az*h*h
   }
   const wide=1.10+.95*w3
   for(let it=0;it<5;it++){
    for(let c=0;c<LA.length;c++){
     const a=LA[c]*3,b=LB[c]*3,d0=x[b]-x[a],d1=x[b+1]-x[a+1],d2=x[b+2]-x[a+2],len=Math.hypot(d0,d1,d2)||1e-6
     let L=LL[c]*(LH[c]===1?wide:LH[c]===2?1+(wide-1)*.6:1),k=LK[c]
     if(LH[c]===1&&len<L)k*=.34 // 横向可以挤出褶,不能拉长
     const m=(len-L)/len*k,pa=a<M*2*3,pb=b<M*2*3;if(pa&&pb)continue
     const wa=pa?0:pb?1:.5,wb=pb?0:pa?1:.5
     x[a]+=d0*m*wa;x[a+1]+=d1*m*wa;x[a+2]+=d2*m*wa;x[b]-=d0*m*wb;x[b+1]-=d1*m*wb;x[b+2]-=d2*m*wb
    }
   }
   // 展衣:布被两臂撑成一面翼,前缘过手,下摆外张;风只管抖
   if(w3>.02){const {ax,bk,up,c}=wing;for(let j=2;j<=H;j++){const v=j/H,e=Math.min(1,v/.5),half=.24+.70*e*(2-e)+.30*v*v,row=w3*.20*Math.min(1,(j-1)/3);for(let i=0;i<=W;i++){
    const q=(j*M+i)*3,u=2*i/W-1,a=u*u,l=u*half,b=v*(1.12-.20*a)-.02,y=.13+.15*Math.sin(Math.PI*Math.min(1,v*.9))*(1-a)-.10*a*v,k=row*(.55+.45*a)
    for(let d=0;d<3;d++)x[q+d]+=(c[d]+ax[d]*l+bk[d]*b+up[d]*y-x[q+d])*k}}}
   for(let k=2*M;k<NP;k++){
    const q=k*3
    for(const c of caps){
     const bx=c[3]-c[0],by=c[4]-c[1],bz=c[5]-c[2],px=x[q]-c[0],py=x[q+1]-c[1],pz=x[q+2]-c[2],e=clamp((px*bx+py*by+pz*bz)/(bx*bx+by*by+bz*bz+1e-9),0,1)
     const rx=px-bx*e,ry=py-by*e,rz=pz-bz*e,l=Math.hypot(rx,ry,rz);if(l<c[6]&&l>1e-5){const m=(c[6]-l)/l;x[q]+=rx*m;x[q+1]+=ry*m;x[q+2]+=rz*m;o[q]=mix(o[q],x[q],.25);o[q+1]=mix(o[q+1],x[q+1],.25);o[q+2]=mix(o[q+2],x[q+2],.25)}
    }
    // 布只待在背后半边,翻身时不会从胯下钻到前面
    {const j=(k/M)|0,u=Math.abs(k%M-W/2)/(W/2),lo=-.02-.20*u*u+.05*Math.min(1,(j-1)/6),s=(x[q]-back[3])*back[0]+(x[q+1]-back[4])*back[1]+(x[q+2]-back[5])*back[2];if(s<lo){const m=(lo-s)*.30;x[q]+=back[0]*m;x[q+1]+=back[1]*m;x[q+2]+=back[2]*m}}
    // 布不许翻过肩头盖住斗笠:越往后飘,允许抬得越高
    if(w3<.98){const d0=x[q]-back[3],d1=x[q+1]-back[4],d2=x[q+2]-back[5],hi=d0*back[6]+d1*back[7]+d2*back[8]-.24-.30*Math.max(0,d0*back[0]+d1*back[1]+d2*back[2]);if(hi>0){const m=hi*.22*(1-w3);x[q]-=back[6]*m;x[q+1]-=back[7]*m;x[q+2]-=back[8]*m}}
    // 每列离固定边不能比布还长
    const a=(M+k%M)*3,d0=x[q]-x[a],d1=x[q+1]-x[a+1],d2=x[q+2]-x[a+2],l=Math.hypot(d0,d1,d2),R=reach[k]*1.03+w3*.75;if(l>R){const m=R/l;x[q]=x[a]+d0*m;x[q+1]=x[a+1]+d1*m;x[q+2]=x[a+2]+d2*m}
   }
  }
  this.show(w3)
 }
 show(w3){
  const {x,mid,f,P,Q,pl}=this,F=FU+1,n=F*(FV+1),am=1-.72*w3
  for(let j=0;j<=H;j++)for(let i=0;i<F;i++){const {k,w}=tu[i],q=(j*F+i)*3;for(let c=0;c<3;c++)mid[q+c]=x[(j*M+k[0])*3+c]*w[0]+x[(j*M+k[1])*3+c]*w[1]+x[(j*M+k[2])*3+c]*w[2]+x[(j*M+k[3])*3+c]*w[3]}
  for(let j=0;j<=FV;j++){const {k,w}=tv[j];for(let i=0;i<F;i++){const q=(j*F+i)*3;for(let c=0;c<3;c++)f[q+c]=mid[(k[0]*F+i)*3+c]*w[0]+mid[(k[1]*F+i)*3+c]*w[1]+mid[(k[2]*F+i)*3+c]*w[2]+mid[(k[3]*F+i)*3+c]*w[3]}}
  const norm=(src,out)=>{for(let j=0;j<=FV;j++)for(let i=0;i<F;i++){
   const k=j*F+i,l=(i?k-1:k)*3,r=(i<FU?k+1:k)*3,a=(j?k-F:k)*3,b=(j<FV?k+F:k)*3
   const e0=src[r]-src[l],e1=src[r+1]-src[l+1],e2=src[r+2]-src[l+2],g0=src[b]-src[a],g1=src[b+1]-src[a+1],g2=src[b+2]-src[a+2]
   const n0=g1*e2-g2*e1,n1=g2*e0-g0*e2,n2=g0*e1-g1*e0,L=1/(Math.hypot(n0,n1,n2)||1);out[k*3]=n0*L;out[k*3+1]=n1*L;out[k*3+2]=n2*L}}
  norm(f,Q);for(let k=0;k<n;k++){const a=pl[k]*am;f[k*3]+=Q[k*3]*a;f[k*3+1]+=Q[k*3+1]*a;f[k*3+2]+=Q[k*3+2]*a}
  norm(f,Q);for(let k=0;k<n;k++)for(let c=0;c<3;c++){const q=k*3+c,b=q+n*3;P[q]=f[q]+Q[q]*.006;P[b]=f[q]-Q[q]*.006;Q[b]=-Q[q]}
  this.geo.attributes.position.needsUpdate=this.geo.attributes.normal.needsUpdate=true
 }
}
