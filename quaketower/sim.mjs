export const g=9.80665,dt=1/240,h=3.4, end=16,steps=end/dt, pi=Math.PI
export function rng(s){return ()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296)}
export const levels=[
 // name,type,stories,uniform period,M,R,site,dominant period,budget,drift%,equipment g,weak story
 ['山麓木屋|Cedar lodge','wood',2,.42,6.1,19,0,.43,6,1.25,0],
 ['红砖邮局|Brick post office','brick',3,.32,6.4,24,0,.31,8,.27,0],
 ['骑楼商街|Market flats','flat',5,.55,6.5,24,1,.78,9,.65,0,1],
 ['栖云古塔|Cloud pagoda','temple',5,1.05,6.6,28,1,1,12,1.6,0],
 ['河湾小学|River school','school',4,.58,6.8,27,1,.72,10,.52,0,2],
 ['急救中心|Trauma centre','hospital',6,.72,6.7,25,0,.58,14,1,.32],
 ['潮汐旅馆|Tide hotel','flat',8,.96,6.9,33,1,1.2,12,.85,0,1],
 ['地质档案馆|Core archive','brick',6,.68,6.9,30,1,.85,18,.20,.43],
 ['山顶电台|Hill station','glass',10,1.28,7.1,37,0,1.26,20,.39,.53],
 ['附属机房|Utility annex','hospital',9,1.12,7,32,1,1.35,22,.95,.45,4],
 ['盆地金融楼|Basin plaza','glass',16,1.95,7.4,51,2,2.02,26,.98,0],
 ['海峡之巅|Strait spire','spire',28,3.12,7.7,85,2,3.05,55,1.7,.65]
].map(([name,type,n,T,M,R,site,P,budget,limit,cap,weak],id)=>({name,type,n,T,M,R,site,P,budget,limit,cap,weak,id,seed:123+id*887,people:n*[3,8,16,6,48,33,19,9,12,8,24,36][id]}))
export const costs=[0,2,3,5,3,12]
export function blank(l){return {b:Array(l.n).fill(0),iso:false}}
export const cost=p=>p.b.reduce((a,b)=>a+costs[b],p.iso?12:0)
export function change(l,p,i,j){
 let q={...p,b:p.b.slice()}
 if(j===5) q.iso=!q.iso
 else q.b[i]=q.b[i]===j?0:j
 return cost(q)>l.budget?null:q
}
export function motion({seed,M,R,site,P}){
 const random=rng(seed),a=new Float64Array(steps+1),N=Math.floor((10+(M-6)*2.4)/dt)
 for(let k=0;k<72;k++){
  const f=k<9?(1+(random()-.5)*.24)/P: .22*40**random()
  const amp=(k<9?1.7:1)*Math.exp(-f*R*.0025)*f/(f+.6*10**(6-M))
  const phase=2*pi*random(),t0=random()*1.3
  for(let j=0;j<=N;j++)a[j]+=amp*Math.cos(2*pi*f*(j*dt-t0)+phase)
 }
 let peak=0,sv=0,sx=0,s=0,s2=0
 for(let j=0;j<=N;j++){
  const u=j/N,e=Math.sin(pi*u)**2*Math.exp(-3*u)
  a[j]=(a[j]+6*Math.sin(2*pi*j*dt/P))*e
  peak=Math.max(peak,Math.abs(a[j]));sv+=a[j];sx+=a[j]*(u-.5);s+=Math.sin(pi*u)**2;s2+=Math.sin(pi*u)**2*(u-.5)**2
 }
 // Remove zeroth and first moments smoothly. Site filter is applied to the rock record.
 const scale=g*.31*10**(.27*(M-6.5))*(27/Math.hypot(R,10))**1.2/peak
 let x=0,v=0,w=2*pi/(site===1?.85:2.7)
 for(let j=0;j<=steps;j++){
  let u=j/N,rock=j>N?0:(a[j]-(sv/s+sx*(u-.5)/s2)*Math.sin(pi*u)**2)*scale
  v+=dt*(rock-.62*w*v-w*w*x);x+=v*dt
  a[j]=rock+(site?.8:0)*w*w*x
 }
 return a
}
// K and C are assembled as inter-storey links. Equal floor masses (tonnes).
export function model(l,p){
 const m=[],k=[],c=[],w=2*pi/l.T,K=200*(w/(2*Math.sin(pi/(4*l.n+2))))**2
 if(p.iso){let isoT=p.isoT||3.8,kb=(l.n+1)*200*(2*pi/isoT)**2;m.push(200);k.push(kb);c.push(.44*kb*isoT/(2*pi))}
 for(let i=0;i<l.n;i++){
  const j=p.b[i],r=l.weak===i+1?.29:1
  m.push(200); k.push(K*(r+[0,.48,1.15,2.4,.035][j]))
  c.push(.06*k.at(-1)/w+(j===4?.45*K/w:0))
 }
 return {m,k,c}
}
export function period({m,k}){
 let q=m.map(()=>1),n=m.length,mx
 for(let z=0;z<24;z++){
  let f=0,x=0
  for(let i=n-1;i>=0;i--){f+=q[i]*m[i];q[i]=f/k[i]}
  for(let i=0;i<n;i++){x+=q[i];q[i]=x}
  mx=x;for(let i=0;i<n;i++)q[i]/=mx
 }
 return 2*pi*Math.sqrt(mx)
}
// Newmark average acceleration. Tridiagonal LDL equivalent elimination, no global matrix inverse.
export function integrate({m,k,c},ag,step,visit){
 const n=m.length,arr=()=>new Float64Array(n),x=arr(),v=arr(),a=arr(),f=arr(),diag=arr(),off=arr(),d=step/2
 a.fill(-ag[0]);visit(0,x,v,a)
 const eff=i=>i===n?0:d*(c[i]+d*k[i])
 for(let i=0;i<n;i++){
  off[i]=-eff(i)
  diag[i]=1/(m[i]+eff(i)+eff(i+1)-(i?off[i]**2*diag[i-1]:0))
 }
 for(let t=1;t<ag.length;t++){
  for(let i=0;i<n;i++){
   x[i]+=step*(v[i]+d*.5*a[i]);v[i]+=d*a[i]
   f[i]=k[i]*(x[i]-(x[i-1]||0))+c[i]*(v[i]-(v[i-1]||0))
  }
  for(let i=0;i<n;i++)a[i]=(-m[i]*ag[t]-f[i]+(f[i+1]||0)-off[i]*(a[i-1]||0))*diag[i]
  for(let i=n-1;i>=0;i--){
   if(i<n-1)a[i]-=off[i+1]*diag[i]*a[i+1]
   x[i]+=d*d*a[i];v[i]+=d*a[i]
  }
  visit(t,x,v,a)
 }
}
export function spectrum(ag){
 return Array.from({length:121},(_,i)=>{
  let T=.1*60**(i/120),w=2*pi/T,max=0,psa=new Float32Array(ag.length)
  integrate({m:[1],k:[w*w],c:[.1*w]},ag,dt,(t,x)=>{psa[t]=max=Math.max(max,Math.abs(x[0])*w*w/g)})
  return {T,psa,max}
 })
}
// Fixed illustrative drift capacities by prototype, independent of service requirements.
export const collapseLimit=l=>[3.3,.63,1.72,4.24,1.38,2.65,3,.7,1.03,2.6,2.3,3.6][l.id]??3
export function run(l,p,ag=motion(l),record=true){
 let b=+p.iso,n=l.n,dyn=model(l,p),T=period(dyn),failed=-1,hit=-1,base=0,crit=0,bad=0,acc=0,peak=0,roof=0,equip=0
 const station=l.mount?Math.min(l.n,Math.max(l.mount,p.station||l.n))-1:null
 let paths=record?new Float32Array(ag.length*n):null,worst=Array(n).fill(0),pfa=worst.slice(),frames=[],first=worst.map(()=>Infinity)
 integrate(dyn,ag,dt,(t,x,v,a)=>{
  if(hit>=0)return
  if(b)base=Math.max(base,Math.abs(x[0]))
  let drift=[],floorA=[]
  for(let i=0;i<n;i++){
   let j=i+b,d=Math.abs(x[j]-(x[j-1]||0))*100/h,ac=Math.abs(a[j]+ag[t])/g
   drift[i]=d;floorA[i]=ac;if(record)paths[t*n+i]=d
   if(d>l.limit)first[i]=Math.min(first[i],t)
   if(d>peak){peak=d;crit=i}
   if(ac>acc){acc=ac;bad=i}
   worst[i]=Math.max(worst[i],d);pfa[i]=Math.max(pfa[i],ac)
   if(d>collapseLimit(l)&&failed<0){failed=i;hit=t}
  }
  roof=Math.max(roof,Math.abs(x[n-1+b]-(b?x[0]:0)))
  equip=station==null?acc:pfa[station]
  if(record&&(!(t%4)||hit>=0))frames.push({t,x:x.slice(b),base:b?x[0]:0,drift,floorA,peak,acc,equip,roof,crit})
 })
 let ok=failed<0&&peak<=l.limit&&(!l.cap||equip<=l.cap)&&(!l.roofLimit||roof<=l.roofLimit)&&base<=(l.travel??.60)&&(l.mode!==6||p.iso)&&cost(p)<=l.budget
 return {T,frames,paths,ok,station,equip,roof,failed,hit,crit,acc,bad,peak,base,first,worst,pfa}
}
