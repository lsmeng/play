// The two kings every player meets first, carved to the turnaround sheets: smooth blended bodies, jointed, posed by what they are about to do.
let coarse=1
export const setCoarse=k=>{coarse=k}
const {sin,cos,abs,min,max,PI,hypot,sqrt,exp,floor}=Math,clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,f)=>a+(b-a)*f
const lin=h=>[16,8,0].map(s=>(((h>>s)&255)/255)**2.2)
// ---- clay: a few soft solids melted together, then skinned once at load
// ball(centre, radii, colour, blend) · limb(a, b, ra, rb, colour, blend) · opts: cut = carve away, tilt = rotation about x
const ball=(c,r,h,k=.06,o={})=>({c,r,h:lin(h),k,...o}),limb=(a,b,ra,rb,h,k=.06,o={})=>({a,b,ra,rb,h:lin(h),k,...o})
function reach(s,x,y,z){
 if(s.a){
  const [a,b]=[s.a,s.b],X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],t=clamp(((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z))
  return hypot(x-a[0]-X*t,y-a[1]-Y*t,z-a[2]-Z*t)-mix(s.ra,s.rb,t)
 }
 let u=x-s.c[0],v=y-s.c[1],w=z-s.c[2]
 if(s.tilt){const c=cos(s.tilt),q=sin(s.tilt),V=v*c+w*q;w=w*c-v*q;v=V}
 if(s.roll){const c=cos(s.roll),q=sin(s.roll),U=u*c+v*q;v=v*c-u*q;u=U}
 const [a,b,c]=s.r,k=sqrt((u/a)**2+(v/b)**2+(w/c)**2),j=sqrt((u/a/a)**2+(v/b/b)**2+(w/c/c)**2)
 return j?k*(k-1)/j:-min(a,b,c)
}
function field(list,x,y,z){
 let d=9
 for(const s of list){
  const e=reach(s,x,y,z),k=s.k
  if(s.cut){const h=clamp(.5-.5*(d+e)/k);d=mix(d,-e,h)+k*h*(1-h)}
  else if(!s.paint){const h=clamp(.5+.5*(d-e)/k);d=mix(d,e,h)-k*h*(1-h)}
 }
 return d
}
class Shape{
 constructor(){this.p=[];this.n=[];this.c=[];this.i=[]}
 // Surface nets over the melted solids. mirror = left and right are the same carving.
 clay(list,h=.034,mirror=false){
  h*=coarse
  const lo=[9,9,9],hi=[-9,-9,-9]
  for(const s of list)if(!s.cut)for(const q of s.a?[[s.a,s.ra],[s.b,s.rb]]:[[s.c,max(...s.r)]])for(let j=0;j<3;j++){lo[j]=min(lo[j],q[0][j]-q[1]-.09);hi[j]=max(hi[j],q[0][j]+q[1]+.09)}
  if(mirror)lo[0]=-hi[0]
  const N=lo.map((a,j)=>Math.ceil((hi[j]-a)/h)+1),[A,B,C]=N,F=new Float32Array(A*B*C).fill(1),at=(i,j,k)=>i+A*(j+B*k),S=3
  const val=(x,y,z)=>field(list,mirror?abs(x):x,y,z)
  for(let k=0;k<C;k+=S)for(let j=0;j<B;j+=S)for(let i=0;i<A;i+=S){
   const d=val(lo[0]+(i+1)*h,lo[1]+(j+1)*h,lo[2]+(k+1)*h)
   if(abs(d)>h*S*1.35){if(d<0)for(let c=k;c<min(C,k+S);c++)for(let b=j;b<min(B,j+S);b++)for(let a=i;a<min(A,i+S);a++)F[at(a,b,c)]=-1;continue}
   for(let c=k;c<min(C,k+S);c++)for(let b=j;b<min(B,j+S);b++)for(let a=i;a<min(A,i+S);a++)F[at(a,b,c)]=val(lo[0]+a*h,lo[1]+b*h,lo[2]+c*h)
  }
  const ids=new Int32Array(A*B*C).fill(-1)
  for(let k=0;k<C-1;k++)for(let j=0;j<B-1;j++)for(let i=0;i<A-1;i++){
   let n=0,x=0,y=0,z=0,m=0;for(let q=0;q<8;q++)if(F[at(i+(q&1),j+(q>>1&1),k+(q>>2))]<0)m|=1<<q
   if(!m||m===255)continue
   for(const [a,b] of EDGES)if((m>>a&1)!==(m>>b&1)){
    const fa=F[at(i+(a&1),j+(a>>1&1),k+(a>>2))],fb=F[at(i+(b&1),j+(b>>1&1),k+(b>>2))],t=fa/(fa-fb)
    x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2,b>>2,t);n++
   }
   ids[at(i,j,k)]=this.p.length/3;this.skin(list,lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h,val,mirror)
  }
  const face=(a,b,c,d,f)=>{if(min(a,b,c,d)<0)return;f?this.i.push(a,b,c,a,c,d):this.i.push(a,c,b,a,d,c)}
  for(let k=1;k<C-1;k++)for(let j=1;j<B-1;j++)for(let i=1;i<A-1;i++){
   const s=F[at(i,j,k)]<0
   if(s!==F[at(i+1,j,k)]<0)face(ids[at(i,j-1,k-1)],ids[at(i,j,k-1)],ids[at(i,j,k)],ids[at(i,j-1,k)],s)
   if(s!==F[at(i,j+1,k)]<0)face(ids[at(i-1,j,k-1)],ids[at(i-1,j,k)],ids[at(i,j,k)],ids[at(i,j,k-1)],s)
   if(s!==F[at(i,j,k+1)]<0)face(ids[at(i-1,j-1,k)],ids[at(i,j-1,k)],ids[at(i,j,k)],ids[at(i-1,j,k)],s)
  }
  return this
 }
 // Colour is brushed on: nearest solid wins, creases go dark, undersides cool, a little grain.
 skin(list,x,y,z,val,mirror){
  const e=.012,X=val(x+e,y,z)-val(x-e,y,z),Y=val(x,y+e,z)-val(x,y-e,z),Z=val(x,y,z+e)-val(x,y,z-e),l=hypot(X,Y,Z)||1,n=[X/l,Y/l,Z/l]
  let w=0,c=[0,0,0]
  for(const s of list){if(s.cut&&!s.ink)continue;const d=reach(s,mirror?abs(x):x,y,z),v=s.ink?exp(-max(0,d+(s.lip??.004))*150)*60:s.paint?(d<0?80*min(1,-d*50):0):exp(-max(0,d)*(s.hard||42));w+=v;for(let j=0;j<3;j++)c[j]+=s.h[j]*(s.lit||1)*v}
  const ao=clamp(.34+.66*(val(x+n[0]*.09,y+n[1]*.09,z+n[2]*.09)/.09)),wash=.8+.24*n[1]+.07*sin(x*31+sin(y*23)*2)*sin(z*29+y*17)
  this.p.push(x,y,z);this.n.push(...n);for(let j=0;j<3;j++)this.c.push(c[j]/w*ao*wash*(j===2?1.06-.06*n[1]:1))
 }
 // A tapering tube along a bend. flat squeezes it into a ribbon or a blade; twist turns the flat side.
 tube(pts,rad,hue,{n=8,flat=1,twist=0,lit=1,tip=null,steps=0}={}){
  if(coarse>1){n=max(4,Math.round(n*.65));if(steps)steps=max(2,Math.round(steps*.6))}
  if(steps){const q=[],r=[];for(let i=0;i<=steps;i++){const f=i/steps*(pts.length-1),a=min(pts.length-2,floor(f)),t=f-a,g=k=>pts[clamp(k,0,pts.length-1)],[A,B,C,D]=[g(a-1),g(a),g(a+1),g(a+2)]
   q.push([0,1,2].map(j=>.5*(2*B[j]+(C[j]-A[j])*t+(2*A[j]-5*B[j]+4*C[j]-D[j])*t*t+(3*B[j]-A[j]-3*C[j]+D[j])*t**3)));r.push(mix(rad[a],rad[a+1],t))}pts=q;rad=r}
  const c0=lin(hue),c1=tip!=null?lin(tip):c0,b=this.p.length/3,m=pts.length;let N=null
  for(let i=0;i<m;i++){
   const a=pts[max(0,i-1)],d=pts[min(m-1,i+1)],T=norm([d[0]-a[0],d[1]-a[1],d[2]-a[2]]);N=norm(N?sub(N,T,dot(N,T)):cross(abs(T[1])>.9?[1,0,0]:[0,1,0],T));const Q=cross(T,N),f=i/(m-1)
   for(let j=0;j<=n;j++){const u=j/n*2*PI,x=cos(u),y=sin(u)*flat,cu=cos(twist),su=sin(twist),X=x*cu-y*su,Y=x*su+y*cu,nx=x*flat*cu-sin(u)*su,ny=x*flat*su+sin(u)*cu,l=hypot(nx,ny)||1
    for(let k=0;k<3;k++)this.p.push(pts[i][k]+(N[k]*X+Q[k]*Y)*rad[i])
    const o=[0,1,2].map(k=>(N[k]*nx+Q[k]*ny)/l);this.n.push(...o)
    for(let k=0;k<3;k++)this.c.push(mix(c0[k],c1[k],f)*lit*(.84+.2*o[1]))}
  }
  for(let i=0;i<m-1;i++)for(let j=0;j<n;j++){const a=b+i*(n+1)+j,c=a+n+1;this.i.push(a,a+1,c,a+1,c+1,c)}
  for(const [i,s] of [[0,0],[m-1,1]])if(rad[i]>.012){const o=b+i*(n+1);for(let j=1;j<n-1;j++)s?this.i.push(o,o+j,o+j+1):this.i.push(o,o+j+1,o+j)}
  return this
 }
 both(f){f(1);f(-1);return this}
 // Shift everything so the joint sits at the origin.
 joint(x,y,z){for(let i=0;i<this.p.length;i+=3){this.p[i]-=x;this.p[i+1]-=y;this.p[i+2]-=z}return this}
}
const EDGES=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]]
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)},sub=(a,b,k)=>a.map((x,i)=>x-b[i]*k)
const SKIN=0xa8301f,DEEP=0x6a1712,MASK=0xead2a0,HORN=0xd9bf8c,FLAME=0xff6a18,YOLK=0xffc552,INK=0x2a2230,GOLD=0xd99b35,RED=0xc22a1e,TEAL=0x2f8f8a,PAPER=0xf1dca6
const lantern=(m,x,y,z,r,lit=2.6)=>{
 m.clay([ball([x,y,z],[r,r*1.22,r],0xffa636,.02,{lit})],r*.17)
 for(let j=-2;j<=2;j++){const h=j*.42*r,R=r*sqrt(max(0,1-(j*.42/1.22)**2))*1.03,p=[];for(let i=0;i<=16;i++)p.push([x+R*cos(i*PI/8),y+h,z+R*sin(i*PI/8)]);m.tube(p,p.map(()=>r*.045),RED,{n:4})}
 for(const s of [-1,1])m.tube([[x,y+s*r*1.1,z],[x,y+s*r*1.34,z]],[r*.5,r*.42],INK,{n:10})
 m.tube([[x,y-r*1.3,z],[x,y-r*1.7,z],[x+.01,y-r*2.3,z]],[r*.06,r*.17,r*.05],RED,{n:6,tip:GOLD})
}
// ---- 赤角灯王
export const HORNED=[
 ['body',null,[0,.48,0],()=>{
  const m=new Shape().clay([
   ball([0,.72,.0],[.47,.4,.4],SKIN),ball([0,1.06,-.06],[.47,.32,.34],SKIN,.12),ball([.42,1.14,-.04],[.2,.19,.2],SKIN,.1),
   ball([.2,1.2,.16],[.2,.12,.14],SKIN,.08),limb([0,1.2,-.1],[0,1.36,.1],.25,.2,DEEP,.1),ball([.3,.62,-.14],[.24,.28,.26],SKIN,.09),
   ball([0,.74,.26],[.42,.33,.26],DEEP,.05,{cut:1,ink:1,lip:.03}),ball([0,.95,-.42],[.05,.4,.1],DEEP,.1)],.036,true)
  // Bronze hoop round the furnace in his belly, black lacquer above and below.
  const hoop=[];for(let i=0;i<=24;i++){const a=i*PI/12;hoop.push([.385*cos(a),.735+.3*sin(a),.3-.05*cos(a)**2+.02*sin(a)])}
  m.tube(hoop,hoop.map(()=>.042),GOLD,{n:7})
  m.both(i=>{m.tube([[i*.2,1.34,.14],[i*.42,1.38,.0],[i*.6,1.3,-.02],[i*.74,1.12,0],[i*.78,1.0,0]],[.09,.17,.19,.15,.05],INK,{flat:.5,twist:i*.2,n:12,steps:10,tip:0x3d3148})
   m.tube([[i*.3,1.42,.12],[i*.56,1.4,.12],[i*.76,1.14,.12]],[.018,.024,.014],GOLD,{n:5,steps:7});m.tube([[i*.3,1.4,-.16],[i*.56,1.38,-.17],[i*.77,1.14,-.13]],[.018,.024,.014],GOLD,{n:5,steps:7})
   for(let j=0;j<4;j++)m.tube([[i*(.4+j*.1),1.5-j*.045,-.02],[i*(.44+j*.12),1.64-j*.07,-.08]],[.045,.004],HORN,{n:6,tip:0xfff2d0})})
  // Plates down the back, shingled.
  for(let j=0;j<4;j++)for(let a=-3+j%2*.5;a<=3-j%2*.5;a++){const x=a*.13,z=-.33-.05*cos(a*.5)-(j<2?.04:.0)+abs(a)*.02;m.tube([[x*.92,1.34-j*.17,z+.05],[x,1.22-j*.17,z-.05],[x*1.05,1.07-j*.17,z-.09]],[.075,.085,.006],[FLAME,RED,DEEP,INK][j],{flat:.34,twist:PI/2,n:7})}
  const belt=[];for(let i=0;i<=22;i++){const a=i*PI/11;belt.push([.47*cos(a),.47-.03*sin(a),.41*sin(a)])}
  m.tube(belt,belt.map(()=>.05),INK,{n:7});m.tube(belt.map(p=>[p[0]*1.03,p[1]+.035,p[2]*1.03]),belt.map(()=>.02),GOLD,{n:5})
  m.clay([ball([0,.45,.44],[.13,.1,.05],GOLD),ball([0,.45,.49],[.06,.05,.03],RED,.01)],.022);return m}],
 ['belly','body',[0,.735,.2],()=>{
  const m=new Shape().clay([ball([0,.735,.2],[.36,.29,.27],0xff9c2c,.02,{lit:2.7})],.03)
  for(let j=-2;j<=2;j++){const p=[];for(let i=0;i<=12;i++){const a=PI*i/12,y=j*.095,R=sqrt(max(0,1-(y/.3)**2));p.push([.365*R*cos(a),.735+y,.2+.275*R*sin(a)])}m.tube(p,p.map(()=>.013),0x8f2a12,{n:4})}return m}],
 ['front','body',[0,.45,0],()=>skirt(1)],['rear','body',[0,.45,0],()=>skirt(-1)],
 ['head','body',[0,1.34,.1],()=>{
  const m=new Shape().clay([
   ball([0,1.5,.22],[.27,.25,.24],MASK),limb([0,1.6,.4],[.19,1.65,.3],.055,.05,MASK,.05),ball([.17,1.4,.34],[.1,.09,.1],MASK,.06),limb([0,1.54,.43],[0,1.44,.51],.04,.062,RED,.035,{hard:90}),ball([.05,1.43,.46],[.04,.03,.04],RED,.03,{hard:90}),
   ball([0,1.24,.3],[.17,.08,.15],MASK,.06),ball([.115,1.515,.45],[.068,.045,.08],0x1b0f12,.02,{cut:1,ink:1}),ball([0,1.315,.46],[.15,.045,.12],0x240d10,.02,{cut:1,ink:1}),
   ball([.17,1.655,.37],[.12,.035,.11],RED,.02,{paint:1,roll:.32}),ball([.22,1.34,.4],[.03,.1,.12],RED,.02,{paint:1})],.021,true)
  m.both(i=>{m.clay([ball([i*.115,1.512,.405],[.036,.034,.03],0xff4a12,.01,{lit:4})],.014)
   m.tube([[i*.13,1.27,.42],[i*.165,1.36,.475],[i*.15,1.45,.47]],[.034,.028,.004],0xfff4da,{n:7,steps:5})
   for(let j=0;j<3;j++)m.tube([[i*(.02+j*.04),1.345,.462-j*.006],[i*(.02+j*.042),1.29,.468-j*.008]],[.018,.004],0xfff4da,{n:5})
   m.tube([[i*.15,1.62,.22],[i*.36,1.69,.17],[i*.55,1.73,.07],[i*.68,1.87,.04],[i*.66,2.06,.14],[i*.52,2.2,.27]],[.105,.1,.085,.064,.043,.006],HORN,{n:12,steps:20,tip:0x5a1d14})
   for(const [x,y,z,r] of [[.27,1.665,.2,.118],[.44,1.71,.13,.104],[.6,1.775,.06,.09]])m.tube([[i*(x-.018),y-.008,z+.006],[i*(x+.018),y+.008,z-.006]],[r,r],GOLD,{n:12})
   m.tube([[i*.25,1.5,.16],[i*.4,1.52,.02],[i*.5,1.6,-.1]],[.06,.05,.004],SKIN,{flat:.45,n:7,steps:5})})
  return m}],
 ['mane','head',[0,1.6,.05],()=>{
  const m=new Shape()
  for(let j=0;j<3;j++)for(let a=-4+j;a<=4-j;a++){const x=a*.052,s=a*.05,h=(1-abs(a)*.09)*(1-j*.1),z=.2-j*.13;m.tube([[x,1.62-j*.05,z],[x+s*1.1,1.62+.21*h-j*.03,z-.13],[x+s*2.2+.02*(a%2),1.62+.36*h-j*.06,z-.27-j*.05]],[.062,.058,.003],(a+j)%2?FLAME:YOLK,{lit:(a+j)%2?1.9:2.2,flat:.6,n:6,steps:5,tip:0xff3a10})}
  for(let j=0;j<3;j++)for(let a=-2;a<=2;a++)m.tube([[a*.09,1.5-j*.09,-.03-j*.03],[a*.12,1.43-j*.1,-.24-j*.03],[a*.14,1.3-j*.12,-.42-j*.02]],[.08,.066,.003],(a+j)%2?FLAME:RED,{lit:1.7,flat:.55,n:6,steps:4,tip:YOLK});return m}],
 ['armL','body',[-.48,1.13,-.02],()=>arm(-1)],['foreL','armL',[-.79,.74,.04],()=>fore(-1)],
 ['armR','body',[.48,1.13,-.02],()=>arm(1)],['foreR','armR',[.79,.74,.04],()=>fore(1)],
 ['staff','foreR',[.72,.42,.3],()=>{const m=new Shape().tube([[.72,-.02,.3],[.72,1.0,.3],[.72,1.98,.3]],[.032,.03,.028],INK,{n:8});for(const y of [.12,.8,.9,1.9])m.tube([[.72,y,.3],[.72,y+.05,.3]],[.046,.046],GOLD,{n:9});return m}],
 ['hook','staff',[.72,1.98,.3],()=>new Shape().tube([[.72,1.94,.3],[.76,2.1,.3],[.9,2.15,.3],[1.0,2.04,.3]],[.034,.036,.026,.012],GOLD,{n:8,steps:9}),p=>p!==2],
 ['lamp','hook',[1.0,2.04,.3],()=>{const m=new Shape().tube([[1,2.04,.3],[1,1.93,.3]],[.01,.01],GOLD,{n:4});lantern(m,1,1.7,.3,.17);return m},p=>p!==2],
 // Second visit: the staff grows a jade scythe and quills rise behind him.
 ['scythe','staff',[.72,1.98,.3],()=>{const m=new Shape().tube([[.72,1.9,.3],[.62,2.12,.42],[.36,2.26,.62],[.02,2.22,.78],[-.26,2.02,.84]],[.05,.15,.15,.1,.004],0x66f0dc,{flat:.16,twist:0,n:10,steps:14,lit:1.5,tip:0xdffff6});m.tube([[.72,1.88,.3],[.72,2.1,.3]],[.07,.05],GOLD,{n:9});return m},p=>p===2],
 ['quills','body',[0,1.1,-.34],()=>{const m=new Shape();for(let j=-4;j<=4;j++){const a=j*.31,x=sin(a),y=cos(a);m.tube([[x*.1,1.06+y*.08,-.36],[x*.66,1.06+y*.68,-.5],[x*1.16,1.06+y*1.2,-.62]],[.03,.075,.006],j%2?GOLD:TEAL,{flat:.3,twist:PI/2,n:7,steps:6,tip:j%2?0xfff0b0:0x9afce8});m.clay([ball([x*.98,1.06+y*1.02,-.55],[.06,.06,.03],0xff7a22,.01,{lit:2.4})],.024)}return m},p=>p===2],
 // Third visit: he carries the sun on his back.
 ['wheel','body',[0,1.22,-.5],()=>{const m=new Shape(),r=[];for(let i=0;i<=40;i++)r.push([.98*cos(i*PI/20),1.22+.98*sin(i*PI/20),-.5]);m.tube(r,r.map(()=>.055),GOLD,{n:8});m.tube(r.map(p=>[p[0]*.8,1.22+(p[1]-1.22)*.8,-.5]),r.map(()=>.02),RED,{n:5})
  for(let i=0;i<16;i++){const a=i*PI/8,x=cos(a),y=sin(a),l=i%2?1.22:1.42,q=.12;m.tube([[x*.98,1.22+y*.98,-.5],[x*1.12-y*.05,1.22+y*1.12+x*.05,-.5],[x*l+y*q,1.22+y*l-x*q,-.5]],[.075,.07,.004],i%2?RED:FLAME,{flat:.4,twist:PI/2,n:6,steps:4,lit:1.8,tip:YOLK})}
  for(let i=0;i<8;i++){const a=i*PI/4;m.tube([[.2*cos(a),1.22+.2*sin(a),-.5],[.95*cos(a),1.22+.95*sin(a),-.5]],[.022,.022],GOLD,{n:5})}return m},p=>p===3],
 ['legL',null,[-.25,.5,0],()=>leg(-1)],['legR',null,[.25,.5,0],()=>leg(1)]]
function skirt(s){const m=new Shape();for(let j=0;j<8;j++){const a=(j+.5)*PI/8,x=cos(a),z=s*sin(a),w=j%2;m.tube([[.45*x,.5,.39*z],[.52*x,.34,.47*z],[.57*x,.15+.02*w,.52*z]],[.08,.092,.085],w?PAPER:RED,{flat:.12,twist:PI/2-a*s,n:6,steps:3});if(w)m.tube([[.5*x,.42,.45*z],[.565*x,.22,.525*z]],[.016,.012],RED,{n:4});else m.tube([[.55*x,.18,.5*z],[.575*x,.15,.525*z]],[.09,.088],GOLD,{flat:.14,twist:PI/2-a*s,n:6})}return m}
function arm(i){return new Shape().clay([limb([i*.5,1.12,-.02],[i*.7,.94,0],.17,.15,SKIN),limb([i*.7,.94,0],[i*.79,.74,.04],.15,.12,SKIN),ball([i*.62,1.06,.05],[.15,.14,.13],SKIN,.08)],.034)}
function fore(i){const m=new Shape().clay([limb([i*.79,.76,.04],[i*.79,.56,.16],.13,.165,DEEP),limb([i*.79,.56,.16],[i*.73,.42,.3],.15,.1,DEEP),ball([i*.72,.4,.33],[.11,.09,.1],SKIN,.05)],.032)
 for(const f of [0,.4]){const p=[];for(let j=0;j<=12;j++){const a=j*PI/6;p.push([i*.79+.168*cos(a),.69-f*.16+.05*sin(a),.08+f*.2+.15*sin(a)])}m.tube(p,p.map(()=>.026),GOLD,{n:5})}
 for(let j=0;j<4;j++)m.tube([[i*(.65+j*.045),.37,.38-abs(j-1.5)*.02],[i*(.645+j*.05),.31,.45-abs(j-1.5)*.02],[i*(.65+j*.05),.22,.44]],[.034,.03,.004],HORN,{n:6,steps:4,tip:0x3a1a14});return m}
function leg(i){const m=new Shape().clay([limb([i*.25,.52,0],[i*.29,.3,.05],.18,.13,DEEP),limb([i*.29,.3,.05],[i*.3,.12,.02],.13,.1,DEEP),ball([i*.31,.085,.13],[.16,.085,.2],SKIN,.07)],.034);for(const j of [-1,0,1])m.tube([[i*.31+j*.09,.08,.27],[i*.31+j*.1,.07,.35],[i*.31+j*.1,.015,.38]],[.04,.032,.004],HORN,{n:6,steps:3,tip:0x3a1a14});return m}

// ---- 踏云驹
const COAT=0x27507c,PALE=0x86b8bf,NIGHT=0x17304f,CLOUD=0xb4f7f0,WHITE=0xeafffb
export const FOAL=[
 ['body',null,[0,.95,-.3],()=>{
  const m=new Shape().clay([ball([0,1.0,-.52],[.32,.35,.35],COAT),ball([0,.97,-.05],[.32,.33,.42],COAT,.14),ball([0,1.02,.4],[.31,.37,.31],COAT,.13),ball([.2,.96,.5],[.13,.2,.16],COAT,.09),ball([.19,1.04,-.56],[.18,.27,.26],COAT,.09),
   ball([0,1.28,.3],[.1,.13,.22],COAT,.1),ball([0,.7,-.05],[.24,.12,.4],PALE,.1),ball([0,1.18,-.84],[.09,.09,.1],NIGHT,.06)],.036,true)
  // Red saddle cloth, gold hem, black saddle.
  const row=(z,k)=>{const p=[];for(let i=0;i<=14;i++){const a=(i/14-.5)*3.5;p.push([sin(a)*(.345+k)*(abs(a)>1.4?1.03:1),.98+cos(a)*(.365+k)-max(0,abs(a)-1.35)*.5,z])}return p}
  for(let j=0;j<9;j++){const z=-.36+j*.066;m.tube(row(z,.012+.004*sin(j*2)),Array(15).fill(.04),RED,{flat:.9,n:6})}
  for(const z of [-.4,.21])m.tube(row(z,.026),Array(15).fill(.026),GOLD,{n:6})
  m.both(i=>{const e=row(0,.03).at(i>0?-1:0);m.tube([[e[0],e[1],-.4],[e[0]*1.02,e[1]-.02,-.1],[e[0],e[1],.21]],[.026,.03,.026],GOLD,{n:6});for(let j=0;j<5;j++)m.tube([[e[0],e[1],-.34+j*.12],[e[0]*1.02,e[1]-.09,-.34+j*.12]],[.018,.03],RED,{n:5,tip:GOLD})})
  m.clay([ball([0,1.4,-.08],[.19,.07,.26],INK),limb([0,1.44,.12],[0,1.52,.17],.08,.04,INK,.06),limb([-.1,1.44,-.3],[.1,1.44,-.3],.07,.07,INK,.05)],.03)
  // Breast strap with a bell.
  const chest=[ball([0,.97,-.05],[.32,.33,.42],COAT),ball([0,1.02,.4],[.31,.37,.31],COAT,.13),ball([.2,.96,.5],[.13,.2,.16],COAT,.09),limb([.2,.94,.4],[.22,.7,.43],.17,.11,COAT,.03)],st=[]
  for(let i=0;i<=20;i++){const a=i*PI/20,y=1.12-.2*sin(a);let d=.75;while(d>.1&&field(chest,abs(d*cos(a)),y,.28+d*sin(a))>.012)d-=.006;st.push([d*cos(a),y,.28+d*sin(a)])}
  m.tube(st,st.map(()=>.028),GOLD,{n:6});m.clay([ball([0,st[10][1]-.03,st[10][2]+.02],[.06,.07,.05],GOLD)],.022)
  for(const i of [2,4,6,8,12,14,16,18]){const q=st[i];m.tube([q,[q[0]*1.05,q[1]-.1,q[2]+.025]],[.014,.028],RED,{n:5})}return m}],
 ['neck','body',[0,1.18,.46],()=>new Shape().clay([limb([0,1.12,.5],[0,1.42,.72],.25,.18,COAT,.1),limb([0,1.42,.72],[0,1.68,.86],.175,.135,COAT,.08),limb([0,1.36,.52],[0,1.74,.76],.1,.07,NIGHT,.08)],.034)],
 ['head','neck',[0,1.7,.86],()=>{
  const m=new Shape().clay([ball([0,1.68,.94],[.145,.15,.17],COAT),limb([0,1.62,1.04],[0,1.4,1.28],.115,.082,COAT,.08),ball([0,1.37,1.32],[.085,.075,.09],PALE,.05),ball([.07,1.58,.94],[.075,.12,.13],COAT,.06),limb([0,1.46,1.08],[0,1.33,1.24],.07,.05,COAT,.05),ball([.09,1.665,1.05],[.05,.035,.045],NIGHT,.03),
   ball([.055,1.375,1.385],[.022,.02,.03],0x10131c,.015,{cut:1,ink:1}),limb([.0,1.325,1.36],[.09,1.36,1.25],.012,.012,0x10131c,.01,{cut:1,ink:1})],.022,true)
  // Gilt chamfron with a horn stub and jade.
  m.tube([[0,1.83,.98],[0,1.76,1.08],[0,1.6,1.21],[0,1.47,1.33]],[.05,.09,.075,.035],GOLD,{flat:.32,twist:0,n:10,steps:9});m.tube([[0,1.78,1.07],[0,1.92,1.15],[0,2.05,1.17]],[.04,.026,.003],HORN,{n:8,steps:5,tip:WHITE});m.clay([ball([0,1.68,1.17],[.035,.045,.025],0x5cf0d8,.01,{lit:1.7})],.016)
  m.both(i=>{m.clay([ball([i*.115,1.65,1.06],[.026,.026,.034],0xffc23a,.01,{lit:3.4})],.012);m.tube([[i*.085,1.78,.88],[i*.135,1.92,.85],[i*.1,2.05,.9]],[.055,.05,.004],COAT,{flat:.55,n:8,steps:6});m.tube([[i*.12,1.5,1.13],[i*.13,1.58,1.0],[i*.12,1.76,.92]],[.014,.016,.014],RED,{n:5,steps:5})});return m}],
 ['mane','neck',[0,1.45,.6],()=>{const m=new Shape();for(let i=0;i<8;i++){const f=i/7,y=1.84-.56*f,z=.84-.5*f,s=i%2?1:-1,c=.075+.03*sin(f*PI);m.tube([[0,y-.04,z+.05],[s*.05,y+.09,z-.07],[s*.1,y+.05,z-.22],[s*.12,y-.08,z-.24],[s*.1,y-.1,z-.15],[s*.08,y-.04,z-.14]],[c,c*1.15,c*.9,c*.6,c*.4,.008],i%2?CLOUD:WHITE,{n:8,steps:11,lit:1.35,tip:0x5fc7e4})}m.tube([[0,1.82,.98],[.03,1.9,1.04],[-.02,1.84,1.13],[.03,1.74,1.14]],[.06,.055,.04,.004],WHITE,{n:7,steps:6,lit:1.3});return m}],
 ['tail','body',[0,1.18,-.86],()=>{const m=new Shape();for(let j=-1;j<=1;j++)m.tube([[0,1.18,-.84],[j*.04,1.25,-1.02],[j*.07,1.14,-1.2]],[.06,.1,.12],j?CLOUD:WHITE,{n:8,steps:6,lit:1.25});return m}],
 ['tail2','tail',[0,1.16,-1.18],()=>{const m=new Shape();for(let j=-2;j<=2;j++)m.tube([[j*.035,1.18,-1.16],[j*.07,1.0,-1.3],[j*.1,.76,-1.36+abs(j)*.03],[j*.13,.62,-1.5+abs(j)*.05]],[.09,.1,.07,.004],j%2?CLOUD:WHITE,{n:7,steps:9,lit:1.25,tip:0x5fc7e4});return m}],
 ...[['FL',-.2,.4,1],['FR',.2,.4,1],['BL',-.2,-.52,0],['BR',.2,-.52,0]].flatMap(([k,x,z,f])=>[
  ['up'+k,'body',[x,.9,z],()=>new Shape().clay(f?[limb([x,.94,z],[x*1.1,.7,z+.03],.17,.11,COAT),limb([x*1.1,.7,z+.03],[x*1.15,.5,z+.05],.105,.075,COAT),ball([x*1.15,.5,z+.06],[.078,.08,.078],NIGHT,.03)]:[limb([x*.9,1.0,z],[x*1.12,.74,z+.1],.23,.14,COAT),limb([x*1.12,.74,z+.1],[x*1.15,.52,z-.12],.12,.075,COAT),ball([x*1.15,.52,z-.13],[.075,.08,.085],NIGHT,.03)],.034)],
  ['lo'+k,'up'+k,f?[x*1.15,.5,z+.05]:[x*1.15,.52,z-.12],()=>{const X=x*1.15,Z=f?z+.05:z-.12,E=f?z+.03:z-.16,m=new Shape().clay([limb([X,.5,Z],[X,.26,E],.07,.048,COAT),limb([X,.26,E],[X,.13,E],.05,.066,PALE,.05),ball([X,.17,E-.03],[.075,.05,.085],WHITE,.04)],.026)
   m.tube([[X,.125,E],[X,.05,E+.025],[X,.0,E+.04]],[.074,.095,.108],GOLD,{n:12});m.tube([[X,.13,E],[X,.118,E]],[.085,.085],RED,{n:12})
   for(const [u,y,v,r,c] of [[0,.075,-.14,.082,1],[-.1,.05,-.07,.062,0],[.1,.05,-.07,.062,0],[-.075,.1,-.2,.05,0],[.075,.1,-.2,.05,0]])m.clay([ball([X+u,y,E+v],[r,r*.86,r],c?WHITE:CLOUD,.01,{lit:1.3})],.026)
   m.tube([[X,.1,E-.18],[X,.13,E-.33],[X,.25,E-.41],[X,.33,E-.33],[X,.27,E-.27],[X,.23,E-.32]],[.055,.055,.045,.035,.024,.008],WHITE,{n:7,steps:12,lit:1.3,tip:0x5fc7e4});return m}]]),
 // Second visit: an archer in the saddle.
 ['rider','body',[0,1.42,-.08],()=>{const m=new Shape().clay([ball([0,1.56,-.08],[.2,.18,.18],0x8f2a1c),ball([0,1.78,-.06],[.21,.18,.16],0x8f2a1c,.08),limb([.14,1.5,0],[.33,1.24,.12],.12,.09,INK,.06),limb([.33,1.24,.12],[.36,1.0,.02],.08,.065,INK,.04),ball([0,2.02,-.02],[.13,.14,.13],INK,.04),ball([0,2.0,.08],[.09,.1,.06],MASK,.02),ball([.04,2.02,.13],[.022,.014,.03],0x1b0f12,.01,{cut:1,ink:1}),ball([.23,1.86,-.06],[.1,.08,.12],INK,.05)],.026,true)
  m.tube([[0,2.07,0],[0,2.09,0],[0,2.2,-.02],[0,2.32,-.03]],[.27,.25,.12,.03],GOLD,{n:18});m.tube([[0,2.3,-.03],[.0,2.5,-.12],[.03,2.46,-.36],[0,2.26,-.5]],[.03,.06,.07,.004],RED,{flat:.5,n:7,steps:8,lit:1.3});for(let j=-1;j<=1;j++)m.tube([[j*.1,1.86,-.2],[j*.16,1.7,-.4],[j*.2,1.44,-.62]],[.09,.11,.05],RED,{flat:.25,twist:PI/2,n:7,steps:5});return m},p=>p===2],
 ['bow','rider',[0,1.86,.02],()=>{const m=new Shape().clay([limb([-.22,1.84,-.02],[-.36,1.8,.3],.075,.06,0x8f2a1c),limb([-.36,1.8,.3],[-.2,1.86,.62],.055,.045,INK),limb([.22,1.84,-.02],[.34,1.86,.1],.075,.06,0x8f2a1c),limb([.34,1.86,.1],[.02,1.88,.24],.055,.045,INK)],.028)
  m.tube([[-.18,2.5,.36],[-.2,2.3,.62],[-.19,2.06,.64],[-.19,1.86,.72],[-.19,1.66,.64],[-.2,1.42,.62],[-.18,1.22,.36]],[.012,.03,.03,.036,.03,.03,.012],GOLD,{n:7,steps:18});m.tube([[-.18,2.48,.36],[.0,1.88,.24],[-.18,1.24,.36]],[.007,.007,.007],WHITE,{n:4,lit:1.4});m.tube([[0,1.88,.22],[-.26,1.86,1.0]],[.013,.013],HORN,{n:5});m.tube([[-.25,1.86,.96],[-.3,1.86,1.12]],[.045,.003],0x66f0dc,{n:6,lit:2});return m},p=>p===2],
 // Third visit: the clouds become wings.
 ...[-1,1].flatMap(i=>[['wing'+(i>0?'R':'L'),'body',[i*.24,1.24,.08],()=>feathers(i,0),p=>p===3],['tipw'+(i>0?'R':'L'),'wing'+(i>0?'R':'L'),[i*.82,1.46,-.0],()=>feathers(i,1),p=>p===3]])]
function feathers(i,far){const m=new Shape()
 if(!far){m.tube([[i*.22,1.22,.1],[i*.5,1.42,.1],[i*.84,1.47,.0]],[.1,.085,.06],COAT,{n:9,steps:7});for(let r=0;r<2;r++)for(let j=0;j<6;j++){const f=j/5,x=.3+f*.52;m.tube([[i*x,1.32+f*.13-r*.02,.05-f*.05],[i*(x+.05),1.28+f*.1-r*.05,-.2-f*.05],[i*(x+.1),1.2+f*.08-r*.05,-(.42+r*.2)-f*.08]],[.055,.075,.006],r?CLOUD:TEAL,{flat:.16,twist:.2*i,n:7,steps:5,lit:r?1.25:1.1,tip:r?WHITE:CLOUD})}}
 else{m.tube([[i*.82,1.46,0],[i*1.1,1.44,-.06],[i*1.36,1.34,-.2]],[.062,.05,.02],COAT,{n:8,steps:6});for(let r=0;r<2;r++)for(let j=0;j<7;j++){const f=j/6,x=.84+f*.5,a=f*.9;m.tube([[i*x,1.46-f*.1-r*.02,-.02-f*.16],[i*(x+.1+sin(a)*.2),1.42-f*.1-r*.04,-.3-cos(a)*.1],[i*(x+.14+sin(a)*(.5+r*.16)),1.34-f*.12-r*.04,-.38-cos(a)*(.34+r*.18)]],[.05,.078,.005],r?CLOUD:TEAL,{flat:.15,twist:.2*i,n:7,steps:6,lit:r?1.25:1.1,tip:r?WHITE:CLOUD})}}
 return m}

// ---- Poses. Everything is read from the fight: how fast he walks, how soon he strikes, whether he is hurt.
const ease=x=>x*x*(3-2*x)
export function poseHorned(J,e,t,period){
 const slow=e.st>0?.12:1,w=t*(e.rage?7.4:5.2)+e.id,s=sin(w)*slow,c=cos(w)*slow,up=ease(clamp((.8-e.cd)/.7)),hit=ease(clamp(1-(period-e.cd)/.5)),limp=e.st>0?1:0,hurt=e.flash>0?1:0,reel=limp*sin(t*9)*.05
 J.root.position.y=abs(c)*.06*slow
 J.legL.rotation.x=s*.62;J.legR.rotation.x=-s*.62;J.legL.position.y=J.base.legL[1]+max(0,-c)*.09;J.legR.position.y=J.base.legR[1]+max(0,c)*.09
 J.body.rotation.set(.1-.26*up+.5*hit-.16*hurt+limp*.12,s*.13-.35*up+.3*hit,c*.075+reel);J.body.position.y=J.base.body[1]-.05*hit
 J.head.rotation.set(-.06+.2*up-.2*hit+limp*.42+.05*sin(t*2.3),-s*.12+.2*up,-c*.05+reel*2);J.mane.scale.set(1,1+.1*sin(t*11+e.id)+(e.rage?.35:0)+.3*up,1+.07*sin(t*13));J.mane.rotation.z=.05*sin(t*8)
 J.armL.rotation.set(s*.5-1.2*hit*.4-.5*up,0,-.08-.45*up);J.foreL.rotation.x=-.25-.6*up+.2*s
 J.armR.rotation.set(-s*.32-2.1*up+.35*hit,0,.05+.3*up);J.foreR.rotation.x=-.12-.45*up+.3*hit;J.staff.rotation.x=.32*s*.6+.9*up-.5*hit+.12;J.staff.rotation.z=-.05
 J.lamp.rotation.set(-J.staff.rotation.x-J.armR.rotation.x*.8+.16*sin(w-.7),0,.22*sin(w*.5))
 const g=1+.035*sin(t*6)+.1*up+(e.rage?.05*sin(t*17):0);J.belly.scale.set(g,g,g+.05*up)
 J.front.rotation.x=-.08-.16*max(0,s)-.1*up;J.rear.rotation.x=.1+.16*max(0,-s)+.12*hit
 J.wheel.rotation.z=-t*(.7+1.6*up);J.quills.rotation.set(.12*sin(t*2.6)-.3*up,0,0);J.quills.scale.setScalar(1+.08*up)
}
export function poseFoal(J,e,t,period){
 const run=e.gallop?1:0,rear=e.windup>0?ease(clamp(min((1.55-e.windup)/.35,e.windup/.12))):0,slow=e.st>0?.1:1,w=t*(run?17:e.rage?10:7.6)+e.id,A=(run?1:.52)*slow*(1-rear*.8),hurt=e.flash>0?1:0
 J.root.position.y=(run?.1*sin(w*1)+.1:abs(sin(w))*.05*slow)
 J.body.rotation.set(-.72*rear+(run?.13*sin(w+.6):.03*sin(w*2)*slow)-.06*hurt,0,.035*sin(w)*slow);J.body.position.y=J.base.body[1]+.1*rear
 const legs=run?{FL:0,FR:.55,BL:2.9,BR:3.4}:{FL:0,FR:PI,BL:PI,BR:0}
 for(const k in legs){const p=w+legs[k],front=k[0]==='F',a=sin(p),lift=max(0,cos(p));J['up'+k].rotation.x=-a*.62*A+(front?-1.0*rear+(k==='FL'?.25*sin(t*14):-.2*sin(t*14))*rear:.62*rear)+(front?-.05:.05);J['lo'+k].rotation.x=lift*(front?1.15:.95)*A+(front?1.35*rear:.1*rear)}
 J.neck.rotation.x=.1*sin(w+.8)*slow+(run?.38:0)-.18*rear+(e.st>0?.55:0)+.12*hurt;J.neck.rotation.y=.12*sin(t*1.3)*(1-run);J.head.rotation.x=.08*sin(w+1.6)*slow-(run?.3:0)+.32*rear+(e.st>0?.2:0)
 J.mane.rotation.x=.1*sin(t*7)-(run?.3:0);J.mane.scale.set(1+.1*sin(t*5),1,1+.12*sin(t*6+1)+run*.35)
 J.tail.rotation.set((run?.55:.1)+.12*sin(t*5),.28*sin(t*3.1),0);J.tail2.rotation.set((run?.6:0)+.2*sin(t*5-1),.34*sin(t*3.1-1),0)
 const draw=ease(clamp((.9-e.cd)/.9));J.rider.rotation.set(.06*sin(w*2)-.1*rear,-.25*draw,0);J.bow.rotation.set(-.2*draw+.05*sin(w*2),0,0)
 const flap=sin(t*(run?11:4.6));for(const [k,i] of [['L',-1],['R',1]]){J['wing'+k].rotation.set(0,i*.15*run,i*(.32+.42*flap+.35*rear));J['tipw'+k].rotation.set(0,i*.1,i*(.2+.38*sin(t*(run?11:4.6)-.9)))}
}

// ---- On stage. Carving happens off the main thread; until it is done the caller keeps its old figures.
const pack=make=>{const s=make[3]().joint(...make[2]);return [new Float32Array(s.p),new Float32Array(s.n),new Float32Array(s.c),new Uint32Array(s.i)]}
const sets=[HORNED,FOAL]
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope)self.onmessage=e=>{
 coarse=e.data;sets.forEach((defs,k)=>defs.forEach((d,i)=>{const a=pack(d);self.postMessage([k,i,a],a.map(x=>x.buffer))}))
}
export function troupe(T,scene,k=1){
 const parts=[[],[]],rigs=[[],[]],ready=n=>parts[n].filter(Boolean).length===sets[n].length
 const take=(n,i,[p,o,c,x])=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(o,3));g.setAttribute('color',new T.BufferAttribute(c,3));g.setIndex(new T.BufferAttribute(x,1));g.computeBoundingSphere();parts[n][i]=g}
 function here(){coarse=k;const todo=sets.flatMap((d,n)=>d.map((_,i)=>[n,i])).filter(([n,i])=>!parts[n][i]);const go=()=>{const j=todo.shift();if(!j)return;if(!parts[j[0]][j[1]])take(...j,pack(sets[j[0]][j[1]]));setTimeout(go,40)};go()}
 let fell=false;const fall=()=>{if(!fell){fell=true;here()}}
 setTimeout(()=>{try{const w=new Worker(new URL(import.meta.url),{type:'module'});let n=0;w.onmessage=e=>{take(...e.data);if(++n===HORNED.length+FOAL.length)w.terminate()};w.onerror=e=>{e.preventDefault?.();w.terminate();fall()};w.postMessage(k)}catch{fall()}},300)
 function rig(n){
  // Glow above 1 shines by itself; a cool rim lifts the outline off dark boards.
  const mat=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:34,specular:0x3a3430})
  mat.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>','float peak=max(1.,max(vColor.r,max(vColor.g,vColor.b)));vec3 paint=vColor.rgb/peak;diffuseColor.rgb*=paint;').replace('#include <emissivemap_fragment>','float edge=pow(1.-saturate(abs(dot(normal,normalize(vViewPosition)))),4.);totalEmissiveRadiance+=paint*.17+paint*paint*(peak-1.)*.42+edge*vec3(.1,.17,.22);')}
  mat.customProgramCacheKey=()=>'king'
  const J={base:{},root:new T.Group(),mat,shows:[],id:-1};J.root.rotation.order='YXZ'
  sets[n].forEach(([name,parent,at,,show],i)=>{const m=new T.Mesh(parts[n][i],mat),pa=parent?sets[n].find(d=>d[0]===parent)[2]:[0,0,0];m.position.set(at[0]-pa[0],at[1]-pa[1],at[2]-pa[2]);J.base[name]=m.position.toArray();(parent?J[parent]:J.root).add(m);J[name]=m;if(show)J.shows.push([m,show])})
  scene.add(J.root);return J
 }
 let now=0,on=0
 return {get ready(){return ready(0)&&ready(1)},rigs,
  // Called once a frame before the kings are placed.
  clear(t){now=t;on++;for(const s of rigs)for(const J of s)J.root.visible=false},
  king(n,e,x,y,z,size,t,period){
   if(!ready(n))return false
   let J=rigs[n].find(J=>J.id===e.id)||rigs[n].find(J=>J.seen<on-1&&Math.abs(now-J.left)>=1)
   if(!J){if(rigs[n].length>3)return false;J=rig(n);rigs[n].push(J)}
   const R=J.root;J.id=e.id;J.seen=on;J.left=now;J.size=size;R.visible=true
   for(const [m,show] of J.shows)m.visible=show(e.boss)
   ;(n?poseFoal:poseHorned)(J,e,t,period)
   R.position.set(x,y+R.position.y*size,z);R.rotation.set(0,e.a,0);R.scale.setScalar(size)
   J.mat.color.setHex(e.st>0?0xb8e6ff:e.fire?0xffdcc2:0xffffff);if(e.flash>.05)J.mat.color.multiplyScalar(1.35);J.mat.emissive.setRGB(...(e.flash>.05?[.055,.035,.02]:e.fire?[.14+.05*sin(t*19),.04,0]:e.rage?[.05,.01,0]:[0,0,0]));return true
  },
  // A beaten king goes down where he stood instead of blinking out.
  fall(t,n){for(const J of rigs[n])if(J.seen===on-1||J.down===on-1){const f=(t-J.left)/.95;if(f<0||f>=1)continue;J.down=on;J.root.visible=true;const u=min(1,f*2.1),v=clamp((f-.5)*2);J.root.rotation.x=1.35*u*u;J.root.rotation.z=.16*sin(f*20)*(1-f);J.root.position.y=.04-J.size*.9*v*v;J.mat.color.setScalar(1-.75*f);J.mat.emissive.setRGB(.5*(1-f),.16*(1-f),0)}}
 }
}
